// 두 번째 이야기 '공 하나'의 공용 소품. 그림체는 1분 이야기(art.js, world.js)를 그대로 쓴다
import { g, C, SKIN, TAU, CAST, E, clamp, mix, seg, span, kf, rnd, tint, at, alpha, shape, rr, circ, ell, line, poly, txt, textW, glow, grad, person, walk, extra, ball, plate, burst } from "../art.js";
import { V, GY, cover, shopFront, bulbs, alleyBack, alleyGround, kcard, lantern2 } from "./world2.js";
export const mixA = (a, b, p) => a.map((v, i) => mix(v, b[i], p));
export const flash = (a, c = "#fff8e0") => { if (a > 0.003) { g.save(); g.globalAlpha = Math.min(1, a); cover(c); g.restore(); } };
export const vig = (a) => { g.save(); const r = g.createRadialGradient(800, 450, 380, 800, 450, 1080); r.addColorStop(0, "rgba(4,10,16,0)"); r.addColorStop(1, `rgba(4,10,16,${a})`); g.fillStyle = r; g.fillRect(V.L - 60, V.T - 60, V.R - V.L + 120, V.B - V.T + 120); g.restore(); };
export const dim = (a, c = "#08131c") => { g.save(); g.globalAlpha = a; cover(c); g.restore(); };
/** 화면 아래 자막. list는 [시작, 끝, 글] */
export function caps() {}
export function sub(t, list) { for (const [a, b, s] of list) { const p = span(t, a, b, 0.2, 0.2); if (p > 0.01) alpha(p, () => { const z = 50, w = textW(s, z) + 64; rr(800 - w / 2, 800, w, 80, 16, "rgba(7,14,20,.9)", 4, C.cream); txt(s, 800, 843, z, C.cream); }); } }
/** 작은 글씨 근거. 화면 오른쪽 위 */
export const note = (s, p = 1) => alpha(p, () => { const w = textW(s, 25, "b") + 36; rr(1576 - w, 836, w, 44, 10, "rgba(7,14,20,.82)"); txt(s, 1576 - w / 2, 859, 24, "#dfe9ec", { f: "b" }); });
/** 공과 꼬리 빛. pts는 최근 자리부터 */
export function comet(pts, r, A, c = "#fff1c4") { const n = pts.length; for (let i = n - 1; i > 0; i--) { const q = 1 - i / n; g.save(); g.globalAlpha *= 0.55 * q; line([pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]], c, r * 1.7 * q); g.restore(); } glow(pts[0][0], pts[0][1], r * 5, 0.7, C.gold); ball(pts[0][0], pts[0][1], r, A * 12); }
export const trail = (f, u, n = 16, d = 0.018) => Array.from({ length: n }, (_, i) => f(Math.max(0, u - i * d)));
/** 튀김 쿠폰. cond가 있으면 위에 조건, k는 켜진 K 수 */
export function coupon(x, y, k, r, o = {}) {
  const gold = o.gold || 0, W = 560, w = W / 2, h = 122;
  at(x, y, k, r, () => {
    if (gold) glow(0, 0, 620, 0.75 * gold);
    const p = new Path2D(`M${-w + 18} ${-h}H${w - 18}Q${w} ${-h} ${w} ${-h + 18}V-32A32 32 0 0 0 ${w} 32V${h - 18}Q${w} ${h} ${w - 18} ${h}H${-w + 18}Q${-w} ${h} ${-w} ${h - 18}V32A32 32 0 0 0 ${-w} -32V${-h + 18}Q${-w} ${-h} ${-w + 18} ${-h}Z`);
    if (o.cond) { rr(-w + 26, -h - 84, W - 52, 104, 18, C.red, 8); txt(o.cond, 0, -h - 34, 60, C.white); }
    shape(p, tint("#fffaf0", "#ffd45c", gold), 9); g.save(); g.setLineDash([13, 11]); line([-62, -h + 20, -62, h - 20], "rgba(43,36,24,.4)", 5); g.restore();
    plate(-170, 14, 2, 0, 0); txt("튀김 한 접시", 108, -34, 62, "#2b2418"); txt(o.word || "무료 쿠폰", 108, 38, 62, C.red);
    if (o.lock) { g.save(); g.globalAlpha = 0.5 * o.lock; shape(p, "#5f6d75"); g.restore(); shape(p, null, 9); }
    if (o.k !== undefined) for (let i = 0; i < 5; i++) { const on = clamp(o.k - i); on > 0 ? kcard(-w + 22 + i * 106, h + 22, 92, 110, { gold }) : kcard(-w + 22 + i * 106, h + 22, 92, 110, { blank: 1, blink: 0.8 }); }
  });
}
/** 구겨진 쿠폰 */
export function crumpled(x, y, k, r) { at(x, y, k, r, () => { ell(6, 96, 250, 26, "rgba(0,0,0,.35)"); const p = new Path2D("M-240 -64L-168 -104L-92 -78L-20 -110L66 -82L150 -108L238 -58L214 8L244 62L160 100L84 74L0 104L-88 80L-170 102L-246 48L-216 -6Z"); shape(p, "#e9e0cb", 9); g.save(); g.clip(p); for (const q of [[-168, -104, -110, 10, -170, 102], [-20, -110, 20, -10, 0, 104], [150, -108, 110, 0, 160, 100], [-246, 48, -110, 10, 20, -10, 110, 0, 244, 62]]) line(q, "rgba(90,74,44,.35)", 6); g.globalAlpha = 0.16; poly([[-168, -104], [-110, 10], [-170, 102], [-246, 48], [-240, -64]], "#5a4a2c"); poly([[-20, -110], [20, -10], [0, 104], [110, 0], [150, -108]], "#5a4a2c"); g.restore(); at(-128, 6, 1, -0.1, () => plate(0, 12, 1.3, 0, 0)); at(56, -18, 1, 0.07, () => txt("튀김 한 접시", 0, 0, 46, "#8c7f66")); at(60, 38, 1, -0.05, () => txt("무료 쿠폰", 0, 0, 46, "#b98a7e")); }); }
/** 가게 앞 거리 */
export const ST = [
  { x: -890, w: 430, n: "우동", wall: "#2a5561", aw: [C.teal, C.cream] }, { x: -420, w: 430, n: "김밥", wall: "#27505c", aw: ["#4a8a5a", C.cream] },
  { x: 60, w: 430, n: "국숫집", wall: "#3a4d5e", aw: [C.yel, C.cream] }, { x: 540, w: 430, n: "고깃집", wall: "#50424a", aw: [C.red, C.cream] },
  { x: 1020, w: 430, n: "카페", wall: "#2d4757", aw: [C.pur, C.cream] }, { x: 1500, w: 430, n: "분식집", wall: "#463f55", aw: [C.or, C.cream] },
  { x: 1980, w: 560, n: "같이 보는 집", wall: "#2f5f6b", aw: ["#23666a", C.cream], me: true }, { x: 2590, w: 430, n: "호떡", wall: "#3a4d5e", aw: [C.yel, C.cream] },
];
export function street(cx, A, on, list = ST, bl) {
  alleyBack(cx, A); alleyGround(); const v = list.map((s, i) => on(i, s)); list.forEach((s, i) => { if (Math.abs(s.x + s.w / 2 - cx) < 1600) shopFront(s, A, v[i]); }); bulbs(-900, 3600, 196, A, bl ?? Math.max(...v));
}
/** 지나가는 사람들 */
export function strollers(t, A, cx, n = 14, o = {}) { for (let i = 0; i < n; i++) { const d = i % 3 ? 1 : -1, v = 46 + rnd(i + 4) * 50, x = ((((-300 + i * 190 + rnd(i) * 90 + d * v * t + 400) % 3300) + 3300) % 3300) - 400; if (Math.abs(x - cx) > 1100 || (o.skip && Math.abs(x - o.skip[0]) < o.skip[1])) continue; person({ who: extra(i), x, y: 796 + rnd(i + 8) * 22, s: 2.2 + rnd(i + 2) * 0.2, A: A + i, flip: d < 0, turn: 0.7, ...walk(A * 6.4 + i, 0.9), face: ["happy", "wow", "smile", "talk"][i % 4] }); } }
/** 이벤트 포스터. draw는 음식 그림 */
export function ad(x, y, k, p, o, A = 0) {
  if (p <= 0.01) return; const w = o.w || 300, h = 250;
  at(x, y, k * Math.max(0.01, E.back(clamp(p))), Math.sin(A * 1.5 + x) * 0.014 + (o.r || 0), () => {
    rr(-w / 2 + 6, -h / 2 + 9, w, h, 16, "rgba(6,14,20,.4)"); rr(-w / 2, -h / 2, w, h, 16, "#fffaf0", 7); g.save(); g.beginPath(); g.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 13); g.clip(); g.fillStyle = o.col; g.fillRect(-w / 2, -h / 2, w, 54); g.restore(); txt(o.name, 0, -h / 2 + 30, 34, C.white);
    at(0, -24, 1.12, 0, () => FOOD[o.food]?.()); txt(o.cond, 0, 44, o.z || 38, "#2b2418"); txt(o.perk, 0, 92, o.z2 || 46, C.deep);
  });
}
export const FOOD = {
  fry: () => plate(0, 8, 0.9, 0, 0),
  dump: () => { ell(0, 20, 46, 9, "#d9e4e6", 2.8); for (const [dx, dy] of [[-21, 10], [21, 10], [0, 0]]) { shape(`M${dx - 22} ${dy + 9}Q${dx} ${dy - 28} ${dx + 22} ${dy + 9}Z`, "#f0c98a", 2.8); for (const k of [-8, 0, 8]) line([dx + k, dy - 6 + Math.abs(k) * 0.3, dx + k * 1.1, dy + 1], "#b9803c", 2); } },
  bowl: () => { for (let i = -2; i < 3; i++) shape(`M${i * 11 - 8} 0Q${i * 11} -18 ${i * 11 + 8} 0`, null, 4.5, "#f3d48a"); shape("M-42 0H42Q38 26 16 27H-16Q-38 26 -42 0Z", "#2f7f8c", 2.8); },
  stew: () => { ell(0, 0, 44, 11, "#c98a3a", 3); for (const [a, b] of [[-18, -3], [4, -5], [20, 0]]) rr(a - 8, b - 6, 15, 11, 2, "#fff4d8", 2); circ(-4, 2, 4, "#4a8a5a"); shape("M-46 0Q-44 30 -18 31H18Q44 30 46 0Q0 18 -46 0Z", "#3a3230", 3); rr(-62, 4, 18, 9, 4, "#3a3230", 2.6); rr(44, 4, 18, 9, 4, "#3a3230", 2.6); },
  waffle: () => { rr(-34, -22, 68, 50, 13, "#e0a04a", 3); for (let i = -1; i < 2; i++) { line([i * 17, -20, i * 17, 26], "#a8682a", 3); line([-32, 3 + i * 14, 32, 3 + i * 14], "#a8682a", 3); } rr(-13, -18, 26, 17, 4, "#fff3c0", 2.4); },
  pop: () => popcorn(0, 10, 0.62, 1),
};
export function popcorn(x, y, k, full = 1, A = 0) { at(x, y, k, 0, () => { if (full) for (let i = 0; i < 13; i++) circ(-40 + (i % 5) * 20 + (i > 9 ? 20 : i > 4 ? 10 : 0), -44 - (i > 9 ? 34 : i > 4 ? 18 : 0) + rnd(i) * 6, 14, i % 3 ? "#fff6d8" : "#ffe08a", 3); g.save(); const p = new Path2D("M-52 -42H52L40 44H-40Z"); shape(p, C.white); g.clip(p); for (let i = -2; i < 3; i++) poly([[i * 26 - 7, -44], [i * 26 + 7, -44], [i * 21 + 5, 46], [i * 21 - 5, 46]], C.red); g.restore(); shape(p, null, 5); }); }
/** 국밥 */
export function gukbap(x, y, k, A = 0) { at(x, y, k, 0, () => { for (let i = 0; i < 3; i++) { const p = (A * 0.45 + i / 3) % 1; alpha(0.5 * Math.sin(p * Math.PI), () => line([(i - 1) * 18, -20 - p * 50, (i - 1) * 18 + 8, -36 - p * 50], C.white, 6)); } ell(0, 0, 52, 13, "#f6ecd2", 3.4); for (const [a, b] of [[-20, -2], [2, 3], [22, -1]]) ell(a, b, 12, 5, "#c98f7a", 2); circ(-4, -5, 3.4, "#4a8a5a"); circ(12, -4, 3.4, "#4a8a5a"); circ(34, 1, 3, "#4a8a5a"); shape("M-54 0Q-50 38 -20 40H20Q50 38 54 0Q0 22 -54 0Z", "#3a3230", 3.6); }); }
/** 눈 */
export function snow(A, n = 90, a = 0.9) { for (let i = 0; i < n; i++) { const y = ((rnd(i) * 1000 + A * (46 + rnd(i + 5) * 60)) % 1000) - 50, x = rnd(i + 20) * 1700 - 50 + Math.sin(A + i) * 18; circ(x, y, 3 + rnd(i + 40) * 6, `rgba(255,255,255,${a * (0.5 + rnd(i + 60) * 0.5)})`); } }
export function petals(A, n = 70) { for (let i = 0; i < n; i++) { const y = ((rnd(i) * 1000 + A * (60 + rnd(i + 5) * 60)) % 1000) - 50, x = ((rnd(i + 20) * 1800 + A * 40) % 1800) - 100; at(x, y, 0.7 + rnd(i + 3) * 0.6, A * 1.4 + i, () => ell(0, 0, 12, 7, i % 3 ? "#ffc4d3" : "#ffdfe7", 1.6, "#c97a92")); } }
export function scarf(x, y, s, c) { at(x, y, s, 0, () => { rr(-13, -60, 26, 8, 4, c, 2.4); rr(5, -56, 8, 17, 3, c, 2.2); }); }
export const won = (s, x, y, k = 1) => at(x, y, k, 0, () => { circ(0, 0, 30, "#ffd45c", 6); circ(0, 0, 21, null, 3, "#b8741a"); txt(s || "₩", 0, 3, 30, "#8a5310"); });
