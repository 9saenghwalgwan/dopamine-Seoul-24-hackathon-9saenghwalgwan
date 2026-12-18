"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { createMap, type Engine } from "@/lib/jd/mapEngine";
import { COND, inningText, progressOf, pxToLatLng } from "@/lib/jd/model";
import { useJd, type EvView } from "@/lib/jd/store";
import { LightUp } from "./Brand";
import { Ic, Marker } from "./parts";

/** 실제 지도(카카오맵, 안 되면 OpenStreetMap) 위에 가게 포스터 마커를 React로 그린다. 지도 종류는 mapEngine.ts가 고른다. */
/** 돔 본루출입구(도보 경로 시작점) */
const GATE: [number, number] = [1325, 665];

export function MapView({ views, sc0, c0, labels, route, onPick, toast = true }: {
  views: EvView[]; sc0: number; c0: [number, number]; labels?: boolean; route?: boolean; onPick: (id: string) => void; toast?: boolean;
}) {
  const { s, t, alerts, act } = useJd();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Engine | null>(null);
  const [, setTick] = useState(0);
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
      <div ref={box} className="j-lmap" role="application" aria-label="고척스카이돔 주변 골목 실제 지도. 끌어서 움직이고 확대할 수 있어요" />
      <div className="j-ovl">
        {path}
        {ready && views.map((v) => {
          const p = P(v.ev.at)!;
          return (
            <button
              key={v.ev.id}
              type="button"
              className={`j-mk${s.selected === v.ev.id ? " on" : ""}${v.stage === "full" || v.stage === "closed" ? " full" : ""}`}
              style={{ left: p[0], top: p[1] }}
              onClick={() => onPick(v.ev.id)}
              aria-label={`${v.ev.shop} 이벤트: ${COND[v.ev.cond].label} ${v.ev.perk}${v.stage === "full" ? ", 정원 마감" : v.stage === "closed" ? ", 응모 마감" : v.ev.late ? ", 늦참 환영" : ""}`}
            >
              <Marker p={v.ev.poster} w={labels ? 40 : 38} label={labels ? v.ev.shop : undefined} line={v.ev.id === "me" ? s.my.line : undefined} cond={v.ev.cond} />
            </button>
          );
        })}
      </div>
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
