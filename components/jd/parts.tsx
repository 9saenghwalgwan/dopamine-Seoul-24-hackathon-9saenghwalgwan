"use client";
import type { PosterId } from "@/lib/jd/model";
import { COND, type Cond } from "@/lib/jd/model";

/* ---------- 아이콘 (얇은 선, 둥근 끝) ---------- */
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const Ic = {
  map: (on?: boolean) => (on
    ? <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="currentColor" /><path d="M9 4v14M15 6v14" stroke="var(--bg)" strokeWidth="1.3" /></svg>
    : <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" {...P} /></svg>),
  cal: (on?: boolean) => <svg viewBox="0 0 24 24" width="22" height="22"><rect x="3.5" y="5" width="17" height="15" rx="3" {...P} fill={on ? "currentColor" : "none"} /><path d="M3.5 10h17M8 3v4M16 3v4" {...P} stroke={on ? "var(--bg)" : "currentColor"} /></svg>,
  user: (on?: boolean) => <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="8" r="4" {...P} fill={on ? "currentColor" : "none"} /><path d="M4 21c.6-4.5 4-6.5 8-6.5s7.4 2 8 6.5" {...P} fill={on ? "currentColor" : "none"} /></svg>,
  store: () => <svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 9l2-5h14l2 5v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7M10 20v-4h4v4" {...P} /></svg>,
  bell: () => <svg viewBox="0 0 17 18" width="18" height="18"><path d="M8.5 1.5a4.8 4.8 0 0 0-4.8 4.8v3.2L2 12.8h13l-1.7-3.3V6.3A4.8 4.8 0 0 0 8.5 1.5zM6.7 14.3a1.9 1.9 0 0 0 3.6 0" {...P} strokeWidth={1.4} /></svg>,
  close: () => <svg viewBox="0 0 11 11" width="11" height="11"><path d="M1 1l9 9M10 1l-9 9" {...P} strokeWidth={1.5} /></svg>,
  down: () => <svg width="9" height="6" viewBox="0 0 9 6"><path d="M1 1l3.5 3.5L8 1" {...P} strokeWidth={1.5} /></svg>,
  ticket: (w = 16) => <svg width={w} height={w * 0.625} viewBox="0 0 16 10"><path d="M1 0h14v3a1.8 1.8 0 0 0 0 4v3H1V7a1.8 1.8 0 0 0 0-4z" fill="#d8413a" /><path d="M10 1v8" stroke="#fff" strokeDasharray="1.2 1.2" strokeWidth=".8" /></svg>,
  prep: (on?: boolean) => <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" {...P} strokeWidth={on ? 2.6 : 1.7} /></svg>,
  make: (on?: boolean) => <svg viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="3" width="14" height="18" rx="2" {...P} fill={on ? "currentColor" : "none"} /><path d="M9 8h6M9 12h6M9 16h3" {...P} stroke={on ? "var(--bg)" : "currentColor"} /></svg>,
  people: (on?: boolean) => <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="9" cy="8" r="3.3" {...P} fill={on ? "currentColor" : "none"} /><path d="M2.5 20c.5-3.8 3-5.5 6.5-5.5s6 1.7 6.5 5.5" {...P} fill={on ? "currentColor" : "none"} /><path d="M16 5a3 3 0 0 1 0 6M18 14.5c2 .6 3.2 2.3 3.5 5.5" {...P} /></svg>,
  chart: (on?: boolean) => <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 20h18M5 16l5-5 4 3 6-7" {...P} strokeWidth={on ? 2.6 : 1.7} /></svg>,
  phone: () => <svg viewBox="0 0 24 24" width="15" height="15"><rect x="6" y="2" width="12" height="20" rx="3" {...P} /><path d="M10.5 18.5h3" {...P} /></svg>,
  laptop: () => <svg viewBox="0 0 24 24" width="15" height="15"><rect x="4" y="5" width="16" height="11" rx="1.5" {...P} /><path d="M2 19h20" {...P} /></svg>,
  bat: () => <svg width="20" height="26" viewBox="0 0 20 26"><rect x="8" y="1" width="5" height="8" rx="1" fill="#e9c27a" transform="rotate(35 10 12)" /><path d="M3 22l6-13 4 3-7 12z" fill="#f2cf8a" stroke="#c9a15a" strokeWidth=".8" /></svg>,
  qr: () => <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" {...P} /></svg>,
};

export function Lantern({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.36} viewBox="0 0 22 30" aria-hidden="true">
      <defs><radialGradient id="jdg" cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#ffe27a" /><stop offset="1" stopColor="#f0a92a" /></radialGradient></defs>
      <circle cx="11" cy="15" r="13" fill="#ffd25a" opacity=".35" /><rect x="8" y="1" width="6" height="4" fill="#8a5a12" />
      <rect x="3" y="5" width="16" height="20" rx="7" fill="url(#jdg)" stroke="#c98a1c" /><path d="M7 5v20M15 5v20M3 15h16" stroke="#c98a1c" strokeWidth=".7" opacity=".7" />
      <rect x="8" y="25" width="6" height="3" fill="#8a5a12" />
    </svg>
  );
}

export function Avatar({ size = 26, badge = true }: { size?: number; badge?: boolean }) {
  return (
    <span className="j-av" style={{ width: size, height: size }}>
      <svg viewBox="0 0 26 26"><rect width="26" height="26" fill="#d9e2e8" /><circle cx="13" cy="11" r="5" fill="#f1c9a5" /><path d="M7.5 9.5c0-4.5 11-4.5 11 0 0-3-2-5-5.5-5s-5.5 2-5.5 5z" fill="#2a2a2a" /><path d="M3 26c1-6 5-8 10-8s9 2 10 8z" fill="#2c3e5c" /></svg>
      {badge && <i>팀</i>}
    </span>
  );
}

/** 다른 참여자 얼굴(아이디 첫 글자) */
export function Face({ id, team }: { id: string; team: string }) {
  const h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const colors = ["#f3d9a4", "#d9e2e8", "#f6c9b5", "#d7e8c9", "#e7d3f0"];
  return <span className="j-face" style={{ background: colors[h % colors.length] }} title={`${id} · ${team}`}>{id[0]}</span>;
}

/* ---------- 포스터 (100×128 기준) ---------- */
/** 그림과 글만 바꿔 쓰는 포스터. 글은 model.ts의 조건·혜택과 맞춘다. */
const GEN: Record<4 | 5 | 6 | 7 | 8, { shop: string; when: string; perk: string; art: string; bg: string; fg: string; pop: string }> = {
  4: { shop: "삼진닭강정", when: "삼진 5개면", perk: "닭강정 한 컵", art: "🍗", bg: "#c8372b", fg: "#fff6e0", pop: "#ffd84d" },
  5: { shop: "늦은밤 국수", when: "이기면", perk: "군만두 한 접시", art: "🍜", bg: "#23463c", fg: "#f4ecd6", pop: "#ffcf6b" },
  6: { shop: "토닥국밥", when: "지면", perk: "수육 한 접시", art: "🍲", bg: "#4a4f63", fg: "#f1ede4", pop: "#ffc79a" },
  7: { shop: "9회말 커피", when: "삼진 5개면", perk: "쿠키 2개", art: "🍪", bg: "#efe0c6", fg: "#4a2f1d", pop: "#a8481f" },
  8: { shop: "도루와플", when: "도루 나오면", perk: "아이스크림 와플", art: "🧇", bg: "#f8d66d", fg: "#3d2a12", pop: "#b5321f" },
};
export function PosterArt({ p, line, cond }: { p: PosterId; line?: string; cond?: Cond }) {
  if (p === 1) return <div className="j-art j-p1"><div className="s">고척 88치킨</div><div className="h">홈런 나오면<br /><b>음료 서비스!</b></div><div className="e1">🍗</div><div className="e2">🥤</div></div>;
  if (p === 2) return <div className="j-art j-p2"><div className="h">안타 10개 이상<br />감자튀김 서비스</div><div className="bu">만루<br />홈런</div><div className="e1">🍟</div></div>;
  if (p === 3) return <div className="j-art j-p3"><div className="h">대박곱창</div><div className="s">홈런 치면 사이드 서비스</div><div className="e1">🥘</div></div>;
  if (p !== "me") {
    const g = GEN[p];
    return <div className="j-art j-pg" style={{ background: g.bg, color: g.fg }}><div className="s">{g.shop}</div><div className="h">{g.when}<br /><b style={{ color: g.pop }}>{g.perk}</b></div><div className="e1">{g.art}</div></div>;
  }
  return (
    <div className="j-art j-pme">
      <img src="/yeonjangsun.jpg" alt="" />
      <div className="s">연장순 분식</div>
      <div className="h">{COND[cond ?? "hr"].when}<br /><b>{line ?? "불 켜 둘게요"}</b></div>
    </div>
  );
}

export function Poster({ p, w, line, cond }: { p: PosterId; w: number; line?: string; cond?: Cond }) {
  return (
    <div style={{ width: w, height: Math.round(w * 1.28), position: "relative", overflow: "hidden" }}>
      <div style={{ transform: `scale(${w / 100})`, transformOrigin: "0 0", width: 100, height: 128, position: "absolute", left: 0, top: 0 }}><PosterArt p={p} line={line} cond={cond} /></div>
    </div>
  );
}

/** 테이프로 붙인 썸네일 */
export function Thumb({ p, w = 52, line, cond }: { p: PosterId; w?: number; line?: string; cond?: Cond }) {
  return (
    <div className="j-tw" style={{ width: w, height: Math.round(w * 1.28) }}>
      <div className="box"><Poster p={p} w={w - 3} line={line} cond={cond} /></div>
      <i className="tape a" /><i className="tape b" /><i className="tape c" /><i className="tape d" />
    </div>
  );
}

/** 금테 포스터 마커 */
export function Marker({ p, w = 38, label, dim, line, cond }: { p: PosterId; w?: number; label?: string; dim?: boolean; line?: string; cond?: Cond }) {
  const h = Math.round(w * 1.28);
  return (
    <>
      <div className={`j-fr${dim ? " dim" : ""}`} style={{ width: w + 5, height: h + 5 }}><div style={{ width: "100%", height: "100%" }}><Poster p={p} w={w} line={line} cond={cond} /></div></div>
      <div className="j-pt" />
      {label && <span className="j-nm">{label}</span>}
    </>
  );
}

export function Demo({ children = "시연용 예시" }: { children?: React.ReactNode }) {
  return <span className="j-demo">{children}</span>;
}

export function Modal({ open, onClose, children, title, wide }: { open: boolean; onClose: () => void; children: React.ReactNode; title?: string; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="j-ov" onClick={onClose} role="presentation">
      <div className={`j-modal${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <span className="j-grab" aria-hidden="true" />
        <div className="j-mh">{title && <b>{title}</b>}<button type="button" className="j-x" onClick={onClose} aria-label="닫기">{Ic.close()}</button></div>
        <div className="j-mb">{children}</div>
      </div>
    </div>
  );
}
