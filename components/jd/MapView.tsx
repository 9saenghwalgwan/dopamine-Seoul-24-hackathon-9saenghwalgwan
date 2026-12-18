"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createMap, type Engine } from "@/lib/jd/mapEngine";
import ALLEY from "@/lib/jd/alley.json";
import { ALLEY_LINE, COND, inningText, progressOf, pxToLatLng } from "@/lib/jd/model";
import { useJd, type EvView } from "@/lib/jd/store";
import { LightUp } from "./Brand";
import { Ic, Marker, Modal } from "./parts";

/** 실제 지도(카카오맵, 안 되면 OpenStreetMap) 위에 가게 포스터 마커를 React로 그린다. 지도 종류는 mapEngine.ts가 고른다. */
const SHOPS = ALLEY.spots.reduce((n, x) => n + x.shops.length, 0);
/** 돔 본루출입구(도보 경로 시작점) */
const GATE: [number, number] = [1325, 665];

export function MapView({ views, sc0, c0, labels, route, onPick, toast = true }: {
  views: EvView[]; sc0: number; c0: [number, number]; labels?: boolean; route?: boolean; onPick: (id: string) => void; toast?: boolean;
}) {
  const { s, t, alerts, act } = useJd();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Engine | null>(null);
  const [, setTick] = useState(0);
  // 실제 가게 목록. 건물을 누르면 그 건물을 맨 위에 보여 준다
  const [real, setReal] = useState<string | null>(null);
  const [hideToast, setHideToast] = useState<string | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let dead = false;
    const tick = () => { if (!dead) setTick((x) => x + 1); };
    createMap(el, pxToLatLng(c0), sc0, tick, () => dead).then((e) => {
      if (!e) return;
      if (dead) return e.destroy();
      map.current = e;
      tick();
    });
    return () => { dead = true; map.current?.destroy(); map.current = null; };
    // 처음 한 번만 만든다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const P = (p: [number, number]) => {
    return map.current?.project(pxToLatLng(p)) ?? null;
  };
  const ready = !!map.current;
  const size = map.current?.size();

  const sel = views.find((v) => v.ev.id === s.selected);
  const alert = alerts[0];
  const latest = alert
    ? { key: `a${alert.ev.id}`, head: "경기 상황", body: `${inningText(alert.hitAt ?? null)} ${progressOf(alert.ev.cond, alert.hitAt ?? null).text}`, sub: `${alert.ev.shop} 조건 만족 · ${alert.left}초 안에 방문 확정`, id: alert.ev.id }
    : null;

  let path: React.ReactNode = null;
  if (ready && route && sel && size) {
    const A = P(GATE)!, B = P(sel.ev.at)!;
    const B2: [number, number] = [B[0], B[1] + 6];
    const J: [number, number] = [B2[0], A[1]];
    path = (
      <svg className="j-route" width={size.x} height={size.y}>
        <path d={`M${A[0]} ${A[1]} L${J[0]} ${J[1]} L${B2[0]} ${B2[1]}`} stroke="#2f3b3d" strokeWidth="1.8" strokeDasharray="4 3.5" fill="none" />
        <circle cx={A[0]} cy={A[1]} r="3.6" fill="#2b2b2b" />
        <g transform={`translate(${(A[0] + J[0]) / 2 - 5},${A[1] - 26})`}><circle cx="5" cy="3" r="2.6" fill="#2b3a3d" /><path d="M5 6l-3 6-2 6M5 6l4 4 3 1M2 12l3 3 2 5" stroke="#2b3a3d" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
        <text x={(A[0] + J[0]) / 2 + 12} y={A[1] - 8} className="j-walk">도보 약 {sel.ev.walk}분</text>
      </svg>
    );
  }

  return (
    <div className="j-map">
      <div ref={box} className="j-lmap" role="application" aria-label="고척스카이돔 앞 경인로47길 실제 지도. 끌어서 움직이고 확대할 수 있어요" />
      <div className="j-ovl">
        {ready && size && (
          <svg className="j-alley" width={size.x} height={size.y} aria-hidden="true">
            <polyline points={ALLEY_LINE.map((p) => P(p)!.join(",")).join(" ")} />
          </svg>
        )}
        {ready && size && (
          <svg className="j-alley lead" width={size.x} height={size.y} aria-hidden="true">
            {views.map((v) => { const b = ALLEY.spots.find((x) => x.no === v.ev.no); if (!b) return null; const a = P(v.ev.at)!, c = map.current!.project(b.at as [number, number]); return <line key={v.ev.id} x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} />; })}
          </svg>
        )}
        {path}
        {ready && ALLEY.spots.map((x) => {
          const p = map.current!.project(x.at as [number, number]);
          return <button key={x.no} type="button" className="j-real" style={{ left: p[0], top: p[1] }} onClick={() => setReal(x.no)} aria-label={`실제 가게(참여 전): ${x.shops.join(", ")}`} title={x.shops.join(", ")}><i /></button>;
        })}
        {ready && views.map((v) => {
          const p = P(v.ev.at)!;
          return (
            <button
              key={v.ev.id}
              type="button"
              className={`j-mk${v.ev.watch ? " watch" : ""}${s.selected === v.ev.id ? " on" : ""}${v.stage === "full" || v.stage === "closed" ? " full" : ""}`}
              style={{ left: p[0], top: p[1] }}
              onClick={() => onPick(v.ev.id)}
              aria-label={`${v.ev.shop} ${v.ev.full ? "예시 이벤트(참여 전)" : "이벤트"}:${v.ev.watch ? " 같이 보는 밤," : ""} ${COND[v.ev.cond].label} ${v.ev.perk}${v.stage === "full" ? ", 정원 마감" : v.stage === "closed" ? ", 응모 마감" : v.ev.late ? ", 늦참 환영" : ""}`}
            >
              <Marker p={v.ev.poster} w={labels ? 40 : 38} label={labels ? v.ev.shop : undefined} line={v.ev.id === "me" ? s.my.line : undefined} cond={v.ev.cond} />
            </button>
          );
        })}
      </div>
      <button type="button" className="j-legend" onClick={() => setReal("")}>
        <span><i />실제 가게 {SHOPS}곳 · <b>참여 전</b> ›</span>
        <small>이벤트는 모두 지어낸 예시예요</small>
      </button>
      {real !== null && box.current && createPortal(
        <Modal open onClose={() => setReal(null)} title={`${ALLEY.road}의 실제 가게`}>
          <div className="j-note">모두 <b>아직 참여하지 않은</b> 가게예요. 협의하거나 제휴하지 않았어요. 지도에 걸린 이벤트와 혜택은 서비스를 보여 드리려고 지어낸 예시예요.</div>
          <ul className="j-reals">
            {[...ALLEY.spots].sort((a, b) => +(b.no === real) - +(a.no === real)).map((x) => <li key={x.no} className={x.no === real ? "on" : ""}><small>{ALLEY.road} {x.no}</small>{x.shops.map((n) => <span key={n}>{n}</span>)}</li>)}
          </ul>
          <small className="j-srcl">서울특별시 공공데이터(열린데이터광장) OA-18668 구로구 일반음식점 인허가 정보 · {ALLEY.got} 받음. 이미 문을 닫은 가게가 섞여 있을 수 있어요.</small>
        </Modal>, box.current.closest(".j-app, .j-webapp") ?? document.body)}
      <div className="j-zoom">
        <button type="button" onClick={() => map.current?.zoom(1)} aria-label="확대">+</button>
        <button type="button" onClick={() => map.current?.zoom(-1)} aria-label="축소">−</button>
        <button type="button" onClick={() => map.current?.home()} aria-label="처음 위치로" title="처음 위치로">◎</button>
      </div>
      {toast && latest && hideToast !== latest.key && (
        <div className="j-toast" key={latest.key}>
          <LightUp size={54} fresh />
          <div><b>{latest.head}</b>{latest.body}<br /><span className="sub">({latest.sub})</span>
            <button type="button" className="j-btn sm" onClick={() => act.confirm(latest.id)}>방문 확정</button>
          </div>
          <button type="button" className="j-x" onClick={() => setHideToast(latest.key)} aria-label="닫기">{Ic.close()}</button>
        </div>
      )}
      {toast && !latest && t !== null && <div className="j-live">● {inningText(t)}</div>}
      {map.current?.kind === "osm" && <a className="j-attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>}
    </div>
  );
}
