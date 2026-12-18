/**
 * 지도 엔진. 카카오맵을 먼저 쓰고, 키가 없거나 불러오지 못하면 OpenStreetMap(Leaflet)으로 대신한다.
 * 화면(MapView)은 어느 지도인지 몰라도 되게 좌표 변환과 확대만 내보낸다.
 */
export type LatLng = [number, number];
export type MapKind = "kakao" | "osm";
export interface Engine {
  kind: MapKind;
  /** 위도·경도를 지도 상자 왼쪽 위 기준 화면 좌표로 바꾼다 */
  project(p: LatLng): [number, number];
  size(): { x: number; y: number };
  zoom(step: 1 | -1): void;
  home(): void;
  destroy(): void;
}

/* ---------- 카카오맵 SDK ---------- */
interface KPoint { x: number; y: number }
interface KMap {
  getLevel(): number;
  setLevel(level: number, o?: { animate: boolean }): void;
  setCenter(p: unknown): void;
  relayout(): void;
  setCopyrightPosition(p: unknown, reversed?: boolean): void;
  getProjection(): { containerPointFromCoords(p: unknown): KPoint };
}
interface KMaps {
  load(cb: () => void): void;
  Map: new (el: HTMLElement, o: { center: unknown; level: number }) => KMap;
  LatLng: new (lat: number, lng: number) => unknown;
  CopyrightPosition: { BOTTOMRIGHT: unknown };
  event: { addListener(t: unknown, type: string, f: () => void): void };
}
declare global { interface Window { kakao?: { maps: KMaps } } }

/** 카카오디벨로퍼스의 JavaScript 키. 브라우저에 보이는 것이 정상이고, 등록한 도메인에서만 작동한다 */
const KEY = (process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? "").trim();
const WAIT_MS = 5000;

let sdk: Promise<KMaps> | undefined;
/** 한 번만 시도한다. 실패하면 그 결과를 기억해 다음 화면에서 다시 기다리지 않는다 */
function loadKakao(): Promise<KMaps> {
  return (sdk ??= new Promise<KMaps>((resolve, reject) => {
    if (!KEY) return reject(new Error("카카오맵 키 없음"));
    const timer = setTimeout(() => reject(new Error("카카오맵 응답 없음")), WAIT_MS);
    const fail = (why: string) => { clearTimeout(timer); reject(new Error(why)); };
    const el = document.createElement("script");
    el.async = true;
    el.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(KEY)}&autoload=false`;
    el.onerror = () => fail("카카오맵을 불러오지 못함(키, 도메인 등록, 사용 설정 확인)");
    el.onload = () => {
      const maps = window.kakao?.maps;
      if (!maps) return fail("카카오맵 SDK가 비어 있음");
      maps.load(() => { clearTimeout(timer); resolve(maps); });
    };
    document.head.appendChild(el);
  }));
}

let used: MapKind = KEY ? "kakao" : "osm";
/** 지금 쓰는 지도. 출처 표시에 쓴다 */
export const mapKind = () => used;

function pane(box: HTMLElement) {
  const el = document.createElement("div");
  el.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  box.replaceChildren(el);
  return el;
}

/** 상자 크기가 바뀌면 다시 맞춘다. 사용자가 움직이기 전까지는 처음 자리를 지킨다 */
function follow(box: HTMLElement, resize: () => void, home: () => void) {
  let touched = false;
  const touch = () => { touched = true; };
  const ro = new ResizeObserver(() => { resize(); if (!touched) home(); });
  ro.observe(box);
  box.addEventListener("wheel", touch, { passive: true });
  return { touch, stop() { ro.disconnect(); box.removeEventListener("wheel", touch); } };
}

/** 카카오 지도 단계. 숫자가 작을수록 크게 보인다. 넉넉한 상자는 2, 휴대폰이나 낮은 창은 3에서 가게가 모두 보인다 */
export const kakaoLevel = (width: number, height: number) => (width >= 660 && height >= 760 ? 2 : 3);
const LEVEL_MIN = 1, LEVEL_MAX = 5;

function kakaoEngine(maps: KMaps, box: HTMLElement, center: LatLng, onMove: () => void): Engine {
  const at = (p: LatLng) => new maps.LatLng(p[0], p[1]);
  box.dataset.map = "kakao";
  const m = new maps.Map(pane(box), { center: at(center), level: kakaoLevel(box.clientWidth, box.clientHeight) });
  // 왼쪽 아래에는 확대 단추가 있어 로고와 저작권 표시를 오른쪽 아래로 옮긴다(가리거나 지우지 않는다)
  m.setCopyrightPosition(maps.CopyrightPosition.BOTTOMRIGHT, true);
  const home = () => { m.setLevel(kakaoLevel(box.clientWidth, box.clientHeight), { animate: false }); m.setCenter(at(center)); onMove(); };
  const f = follow(box, () => m.relayout(), home);
  for (const e of ["center_changed", "zoom_changed", "bounds_changed", "drag", "idle"]) maps.event.addListener(m, e, onMove);
  maps.event.addListener(m, "dragstart", f.touch);
  return {
    kind: "kakao",
    project(p) { const q = m.getProjection().containerPointFromCoords(at(p)); return [q.x, q.y]; },
    size: () => ({ x: box.clientWidth, y: box.clientHeight }),
    zoom(step) { f.touch(); m.setLevel(Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, m.getLevel() - step)), { animate: false }); onMove(); },
    home,
    destroy() { f.stop(); box.replaceChildren(); },
  };
}

async function osmEngine(box: HTMLElement, center: LatLng, scale: number, onMove: () => void, gone: () => boolean): Promise<Engine | null> {
  const L = (await import("leaflet")).default;
  if (gone()) return null;
  box.dataset.map = "osm";
  const z = 18 + Math.log2(scale);
  const m = L.map(pane(box), { zoomControl: false, attributionControl: false, zoomSnap: 0.25, zoomDelta: 0.5, zoomAnimation: false, minZoom: 15, maxZoom: 19 }).setView(center, z);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, className: "j-tiles" }).addTo(m);
  const home = () => { m.setView(center, z, { animate: false }); };
  const f = follow(box, () => m.invalidateSize({ pan: false }), home);
  m.on("move zoom resize", onMove);
  m.on("dragstart", f.touch);
  return {
    kind: "osm",
    project(p) { const q = m.latLngToContainerPoint(p); return [q.x, q.y]; },
    size: () => m.getSize(),
    zoom(step) { f.touch(); if (step > 0) m.zoomIn(); else m.zoomOut(); },
    home,
    destroy() { f.stop(); m.remove(); box.replaceChildren(); },
  };
}

/** 지도를 만든다. 기다리는 사이 화면을 떠났으면(gone) null */
export async function createMap(box: HTMLElement, center: LatLng, scale: number, onMove: () => void, gone: () => boolean): Promise<Engine | null> {
  try {
    const maps = await loadKakao();
    if (gone()) return null;
    const e = kakaoEngine(maps, box, center, onMove);
    used = "kakao";
    return e;
  } catch (err) {
    if (gone()) return null;
    if (KEY) console.warn("[지도] OpenStreetMap으로 대신합니다:", err instanceof Error ? err.message : err);
    used = "osm";
    return osmEngine(box, center, scale, onMove, gone);
  }
}
