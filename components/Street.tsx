"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { SHOPS, type Food, type ShopId } from "@/lib/data";
import type { Look } from "@/lib/fans";
import { FaceArt } from "./Face";

const INK = "#061a1f";
const W = 1200;
const GROUND = 350;
const SHOP_W = 206;
const WALL = ["#235a65", "#1b4853", "#27626d", "#1a434d", "#22555f"];
const HEIGHT = [250, 284, 264, 238, 274];
const OWNER: Look[] = [
  { skin: 1, hair: 0, tone: 0, bg: 0 },
  { skin: 2, hair: 5, tone: 1, bg: 0 },
  { skin: 1, hair: 3, tone: 0, bg: 0 },
  { skin: 0, hair: 1, tone: 1, bg: 0 },
  { skin: 2, hair: 0, tone: 3, bg: 0 },
];
/** 전구 줄의 높이. 전구가 줄에 정확히 매달리게 같은 식을 쓴다. */
const wireY = (x: number) => Math.round((66 + Math.sin(x / 95) * 14) * 10) / 10;
const WIRE = Array.from({ length: 131 }, (_, i) => -900 + i * 23.1).map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${wireY(x)}`).join("");
const APRON = ["#25636e", "#8a5a34", "#1d2d66", "#4a6b3a", "#7a2f3f"];

function FoodArt({ kind }: { kind: Food }) {
  const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === "tteok")
    return (
      <g {...s}>
        <path d="M2 24h66l-6 16H8z" fill="#c9d4d2" />
        <ellipse cx="35" cy="24" rx="33" ry="9" fill="#e2452a" />
        {[[14, 22, -12], [27, 27, 10], [38, 20, -8], [51, 26, 14], [44, 29, 4]].map(([x, y, r], i) => (
          <rect key={i} x={x - 7} y={y - 3} width="14" height="6" rx="3" fill="#fff3d9" strokeWidth="2" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
    );
  if (kind === "bowl")
    return (
      <g {...s}>
        <path d="M44 20 62-6M50 22 68-2" stroke="#c98a4b" strokeWidth="4" />
        <path d="M6 20h58c0 14-11 22-29 22S6 34 6 20z" fill="#fff3d9" />
        <ellipse cx="35" cy="20" rx="29" ry="7" fill="#f6c667" />
        <path d="M16 19c6-4 8 4 14 0s8 4 14 0 8 3 10 0" fill="none" strokeWidth="2" />
      </g>
    );
  if (kind === "steamer")
    return (
      <g {...s}>
        <rect x="6" y="26" width="58" height="16" rx="3" fill="#c98a4b" />
        <rect x="6" y="12" width="58" height="14" rx="3" fill="#dba664" />
        <path d="M12 12c0-9 14-9 14 0zM27 12c0-10 16-10 16 0zM44 12c0-9 14-9 14 0z" fill="#fff3d9" />
      </g>
    );
  if (kind === "gimbap")
    return (
      <g {...s}>
        <rect x="0" y="36" width="70" height="7" rx="3" fill="#dba664" />
        {[12, 35, 58].map((x) => (
          <g key={x}>
            <circle cx={x} cy="25" r="11.5" fill="#1d3a2e" />
            <circle cx={x} cy="25" r="7.5" fill="#fff3d9" strokeWidth="0" />
            <circle cx={x - 2.5} cy="23.5" r="2.5" fill="#ff8a3a" strokeWidth="0" />
            <circle cx={x + 3} cy="24" r="2.4" fill="#ffd24a" strokeWidth="0" />
            <circle cx={x} cy="28.5" r="2.3" fill="#5e9b4a" strokeWidth="0" />
          </g>
        ))}
      </g>
    );
  return (
    <g {...s}>
      <path d="M8 22c2-14 34-14 36 0z" fill="#fffaf0" />
      <path d="M4 22h44c0 13-8 20-22 20S4 35 4 22z" fill="#8fb7ba" />
      <ellipse cx="60" cy="36" rx="12" ry="6" fill="#fff3d9" />
      <ellipse cx="60" cy="34.5" rx="6" ry="2.6" fill="#e2452a" strokeWidth="2" />
    </g>
  );
}

export interface Walker { shop: ShopId; look: Look; shirt: string }

/** 우리 골목 다섯 가게의 밤. lit에 든 가게는 셔터가 올라가고 불이 켜진다. */
export function Street({ lit, cheer = [], walkers = [], label }: { lit: ShopId[]; cheer?: ShopId[]; walkers?: Walker[]; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const all = lit.length === SHOPS.length;
  return (
    <div className="street" ref={box}>
      <svg viewBox={`0 0 ${W} 420`} role="img" aria-label={label} className={all ? "all" : undefined}>
        <defs>
          <radialGradient id="pool"><stop offset="0" stopColor="#ffd970" stopOpacity=".6" /><stop offset="1" stopColor="#ffd970" stopOpacity="0" /></radialGradient>
          <radialGradient id="halo"><stop offset="0" stopColor="#ffe9a6" stopOpacity=".7" /><stop offset="1" stopColor="#ffd970" stopOpacity="0" /></radialGradient>
        </defs>
        <g className="dome">
          <path d="M300 250C330 90 470 34 600 34s270 56 300 216z" fill="#2c6873" />
          <path d="M600 34v216M410 66c-34 60-50 120-54 184M790 66c34 60 50 120 54 184M330 168c180-44 360-44 540 0" fill="none" stroke="#6fd0d6" strokeWidth="3" opacity=".28" />
          <path d="M300 250C330 90 470 34 600 34s270 56 300 216" fill="none" stroke="#6fd0d6" strokeWidth="4" opacity=".5" />
        </g>
        <path d="M-900 350v-120h120v-40h110v60h90v-80h100v50h130v-30h120v60h130v-40h100v40h60v-46h70v30h60v-60h80v40h60v36h520v-50h60v26h80v-56h70v40h80v-22h120v40h100v-60h140v50h120v-70h90v60h130v-30h150v150z" fill="#14404a" />
        <rect x="-900" y={GROUND} width={W + 1800} height={420 - GROUND} fill="#1b464f" />
        <path d={`M-900 ${GROUND + 3}H${W + 900}`} stroke={INK} strokeWidth="6" />
        {SHOPS.map((shop, i) => {
          const x = 26 + i * 235;
          const h = HEIGHT[i];
          const top = GROUND - h;
          const on = lit.includes(shop.id);
          const front = GROUND - 92;
          return (
            <g key={shop.id} className={on ? "shop on" : "shop"} style={{ "--i": i } as CSSProperties}>
              <ellipse className="light" cx={x + SHOP_W / 2} cy={GROUND + 24} rx="140" ry="40" fill="url(#pool)" />
              <rect x={x} y={top} width={SHOP_W} height={h} fill={WALL[i]} stroke={INK} strokeWidth="5" />
              <path d={`M${x - 7} ${top}h${SHOP_W + 14}`} stroke={INK} strokeWidth="10" strokeLinecap="round" />
              {[0, 1, 2].map((k) => (
                <g key={k}>
                  <rect x={x + 24 + k * 56} y={top + 22} width="46" height={h - 226} rx="3" fill="#123740" stroke={INK} strokeWidth="4" />
                  <rect className={(i + k) % 3 === 1 ? undefined : "light"} x={x + 24 + k * 56} y={top + 22} width="46" height={h - 226} rx="3" fill={(i + k) % 3 === 1 ? "none" : "#ffd970"} stroke={INK} strokeWidth="4" />
                </g>
              ))}
              <clipPath id={`front-${shop.id}`}><rect x={x + 16} y={front} width={SHOP_W - 32} height="92" /></clipPath>
              <g clipPath={`url(#front-${shop.id})`}>
                <rect x={x + 16} y={front} width={SHOP_W - 32} height="92" fill="#ffe08a" />
                <path d={`M${x + 16} ${front + 22}h${SHOP_W - 32}`} stroke="#c98a2e" strokeWidth="4" opacity=".45" />
                <svg x={x + 26} y={front + 6} width="70" height="70" viewBox="0 0 64 64" overflow="visible">
                  <FaceArt look={OWNER[i]} shirt={APRON[i]} bg={false} />
                </svg>
                <g transform={`translate(${x + 106} ${front + 26})`}>
                  <g className="steam" fill="none" stroke="#fffdf2" strokeWidth="4" strokeLinecap="round"><path d="M20 2c-5-6 5-9 0-15" /><path d="M36 0c-5-6 5-9 0-15" /><path d="M52 2c-5-6 5-9 0-15" /></g>
                  <FoodArt kind={shop.food} />
                </g>
                <rect x={x + 16} y={GROUND - 24} width={SHOP_W - 32} height="26" fill="#a9692f" stroke={INK} strokeWidth="4" />
                <g className="shutter">
                  <rect x={x + 16} y={front} width={SHOP_W - 32} height="92" fill="#3b6b74" />
                  {Array.from({ length: 8 }, (_, k) => <path key={k} d={`M${x + 16} ${front + 8 + k * 12}h${SHOP_W - 32}`} stroke="#2a545d" strokeWidth="3" />)}
                  <rect x={x + SHOP_W / 2 - 46} y={front + 34} width="92" height="28" rx="4" fill="#fff3d9" stroke={INK} strokeWidth="3" />
                  <text x={x + SHOP_W / 2} y={front + 54} textAnchor="middle" className="plate">9시에 닫음</text>
                </g>
              </g>
              <rect x={x + 16} y={front} width={SHOP_W - 32} height="92" fill="none" stroke={INK} strokeWidth="5" />
              {Array.from({ length: 9 }, (_, k) => {
                const w = (SHOP_W + 12) / 9;
                const ax = x - 6 + k * w;
                return <path key={k} d={`M${ax} ${front - 26}h${w}v24a${w / 2} ${w / 2} 0 0 1-${w} 0z`} fill={k % 2 ? "#fff3d9" : "#ff5b3a"} stroke={INK} strokeWidth="3" />;
              })}
              <rect x={x + 42} y={front - 80} width={SHOP_W - 84} height="46" rx="4" fill="#0a2329" stroke={INK} strokeWidth="5" />
              <rect x={x + 47} y={front - 75} width={SHOP_W - 94} height="36" rx="2" fill="none" stroke="#ffd970" strokeWidth="2.5" className="sign" />
              <text x={x + SHOP_W / 2} y={front - 46} textAnchor="middle" className="signtext">{shop.sign}</text>
            </g>
          );
        })}
        <g className="wire">
          <path d={WIRE} fill="none" stroke={INK} strokeWidth="4" />
          {Array.from({ length: 15 }, (_, k) => {
            const bx = 30 + k * 81;
            const by = wireY(bx);
            return (
              <g key={k} style={{ "--i": k } as CSSProperties} className="bulb">
                <circle cx={bx} cy={by + 12} r="30" fill="url(#halo)" />
                <rect x={bx - 4} y={by - 4} width="8" height="10" fill={INK} />
                <circle cx={bx} cy={by + 13} r="8" stroke={INK} strokeWidth="2.5" className="glass" />
              </g>
            );
          })}
        </g>
        {SHOPS.map((shop, i) => {
          if (!cheer.includes(shop.id)) return null;
          const x = 26 + i * 235;
          const top = GROUND - HEIGHT[i];
          return (
            <g key={shop.id} className="cheer">
              <path d={`M${x + 33} ${top - 34}h140a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10h-58l-12 14-12-14h-58a10 10 0 0 1-10-10v-28a10 10 0 0 1 10-10z`} fill="#fff3d9" stroke={INK} strokeWidth="4" />
              <text x={x + 103} y={top} textAnchor="middle">이뤄졌어요!</text>
            </g>
          );
        })}
        {walkers.map((w, n) => {
          const i = SHOPS.findIndex((s) => s.id === w.shop);
          const k = walkers.slice(0, n).filter((o) => o.shop === w.shop).length;
          if (k > 3) return null;
          return (
            <g key={n} transform={`translate(${26 + i * 235 + 4 + k * 52} ${GROUND - 46 + (k % 2) * 12})`}>
              <g className="walker" style={{ "--i": n % 9 } as CSSProperties}>
                <path d="M16 74v20M32 74v20" stroke={INK} strokeWidth="9" strokeLinecap="round" />
                <rect x="6" y="42" width="36" height="38" rx="9" fill={w.shirt} stroke={INK} strokeWidth="3" />
                <svg x="0" y="0" width="48" height="48" viewBox="0 0 64 64" overflow="hidden"><FaceArt look={w.look} shirt={w.shirt} bg={false} /></svg>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
