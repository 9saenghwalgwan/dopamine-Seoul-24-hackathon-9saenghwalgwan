// B2B 연계 사례 세 가지: 야구 게임, 응원 굿즈, 치킨 브랜드. 기업 이름과 로고는 쓰지 않는다
import { g, C, E, clamp, mix, seg, at, rr, circ, ell, line, poly, shape, txt, glow, burst, confetti, person } from "../art.js";
import { cam, shopFront, bulbs, alleyBack, alleyGround } from "./world2.js";
import { dim, flash, vig, note, ad, FOOD, comet, trail } from "./kit.js";

const cap = (c) => { shape("M-62 14C-62 -52 62 -52 62 14Z", c, 7); shape("M40 2C82 2 104 12 108 24C84 30 40 26 20 14Z", c, 7); circ(0, -38, 7, c, 5); };
const jersey = (c, n) => { shape("M-34 -84L-92 -58L-76 -8L-52 -18V86H52V-18L76 -8L92 -58L34 -84Q0 -58 -34 -84Z", c, 8); line([0, -66, 0, 84], "rgba(43,36,24,.35)", 4); txt(n, 0, 24, 62, C.ink); };
const towel = (A) => { rr(-120, -26, 240, 52, 8, C.red, 7); for (const s of [-1, 1]) line([s * 100, -22, s * 100, 22], C.gold, 7); txt("승리!", 0, 3, 40, C.white); };
const leg = (x, y, r) => at(x, y, 1, r, () => { rr(-10, 18, 20, 62, 9, "#fff4dc", 6); circ(-9, 82, 12, "#fff4dc", 6); circ(9, 82, 12, "#fff4dc", 6); shape("M-46 -22C-46 -78 46 -78 46 -22C46 16 20 36 0 36C-20 36 -46 16 -46 -22Z", "#d9822b", 7); line([-20, -44, -6, -52], "#f6b565", 7); });
const bucket = () => { leg(-58, -54, -0.5 + Math.PI); leg(58, -54, 0.5 + Math.PI); leg(0, -86, Math.PI); shape("M-124 -40H124L98 130H-98Z", C.white, 9); g.save(); g.clip(new Path2D("M-124 -40H124L98 130H-98Z")); for (let i = -2; i < 3; i++) poly([[i * 54 - 14, -40], [i * 54 + 14, -40], [i * 43 + 11, 130], [i * 43 - 11, 130]], C.red, 0); g.restore(); shape("M-124 -40H124L98 130H-98Z", null, 9); rr(-78, 14, 156, 62, 12, "#fffaf0", 6); txt("신메뉴", 0, 47, 46, C.red); };
/** 가로로 든 폰 속 야구 게임. u는 홈런 공이 날아간 정도 */
function game(u, A) {
  rr(-290, -170, 580, 340, 40, "#16222b", 10); g.save(); g.beginPath(); g.roundRect(-262, -146, 524, 292, 20); g.clip();
  g.fillStyle = "#234a78"; g.fillRect(-262, -146, 524, 130); g.fillStyle = "#3d8f53"; g.fillRect(-262, -30, 524, 180); poly([[0, 134], [130, 46], [0, -18], [-130, 46]], "#b9703f", 4); poly([[0, 100], [70, 46], [0, 6], [-70, 46]], "#3d8f53", 3);
  const x = mix(0, 205, u), y = mix(110, -96, u) - Math.sin(u * Math.PI) * 40; line([0, 110, x, y], "rgba(255,255,255,.6)", 6); circ(x, y, mix(18, 10, u), C.white, 4);
  g.restore(); if (u > 0.85) { at(-40, -66, 1 + Math.sin(A * 9) * 0.03, -0.05, () => txt("홈런!", 0, 0, 92, C.gold, { sw: 16, st: C.ink })); rr(60, 66, 190, 62, 14, C.gold, 6); txt("아이템 +1", 155, 99, 38, "#2b2418"); }
}
Object.assign(FOOD, { b2bGame: () => at(0, 0, 0.19, 0, () => game(1, 0)), b2bGoods: () => at(0, 8, 0.6, 0, () => cap(C.red)), b2bChick: () => at(0, 10, 0.21, 0, bucket) });

// 사례마다: 포스터(0초) → 상품(SHOW) → 손님 반응(JOY)
export const STOP = [0.35, 3.75, 7.15], SHOW = 0.95, JOY = 1.7;
const GAP = 1640, SPOT = [
  { shop: { n: "국숫집", wall: "#3a4d5e", aw: [C.yel, C.cream] }, ad: { name: "야구 게임 회사", cond: "홈런 나오면", perk: "게임 아이템", food: "b2bGame", col: "#2f6ea8" }, who: ["beard", "freckle"] },
  { shop: { n: "카페", wall: "#2d4757", aw: [C.pur, C.cream] }, ad: { name: "굿즈 회사", cond: "이긴 날엔", perk: "굿즈 할인", food: "b2bGoods", col: "#96304c" }, who: ["fairy", "curl"] },
  { shop: { n: "튀김", wall: "#50424a", aw: [C.red, C.cream] }, ad: { name: "치킨 브랜드", cond: "도루 하나면", perk: "신메뉴 시식", food: "b2bChick", col: "#c2452c" }, who: ["glasses", "freckle"] }];
/** 'B2B 연계' 카드. 가운데 크게 떴다가 위로 올라가 세 사례 내내 남는다 */
const INTRO = 1.15, WITH = ["야구 게임 회사와 함께", "굿즈 회사와 함께", "치킨 브랜드와 함께"];
function badge(real, t) {
  const m = seg(real, 0.85, INTRO + 0.15, E.io), i = STOP.filter((v) => t >= v - 0.2).length - 1, pop = i >= 0 ? 1 + Math.exp(-Math.max(0, t - STOP[i] + 0.2) * 9) * 0.06 : 1;
  at(mix(800, 1150, m), mix(430, 66, m), mix(1.9, 1, m) * E.back(clamp(real / 0.28)) * pop + 0.001, 0, () => {
    rr(-385, -46, 770, 92, 22, "#09141c", 7, "#7fd0c4"); rr(-385, -46, 262, 92, [22, 0, 0, 22], "#7fd0c4", 7); txt("B2B 연계", -254, 4, 58, "#2b2418"); txt(i < 0 ? "기업과 함께 여는 이벤트" : WITH[i], 131, 4, 48, C.cream); });
}
export function b2b(real, A) {
  const t = real - INTRO;
  const pan = seg(t, STOP[1] - 0.45, STOP[1], E.io) + seg(t, STOP[2] - 0.45, STOP[2], E.io), cx = 800 + pan * GAP, px = (i) => i * GAP + 400;
  cam(cx, 450, 1, 0, () => {
    alleyBack(cx, A); alleyGround();
    SPOT.forEach((s, i) => { const d = t - STOP[i], on = seg(d, 0, 0.18); if (Math.abs(i - pan) > 1.05) return; shopFront({ x: i * GAP + 90, w: 620, empty: d < 0, ...s.shop }, A, 0.06 + on * 0.94); });
    bulbs(-200, GAP * 2 + 1800, 250, A, 1);
    SPOT.forEach((s, i) => { const d = t - STOP[i], X = i * GAP; if (d < 0 || Math.abs(i - pan) > 1.05) return;
      const p = E.back(clamp((d - SHOW) / 0.25)) + 0.001, joy = seg(d, JOY, JOY + 0.2), hop = (k) => Math.abs(Math.sin(A * 7 + k)) * 8;
      ad(px(i), 180, 1.3, clamp(d / 0.22), s.ad, A); if (d < 0.4) burst(px(i), 205, 190, 280 + d * 260, 14, C.gold, 12 * (1 - d / 0.4));
      glow(X + 1150, 320, 620, 0.35 * clamp((d - SHOW) * 4), C.gold);
      if (i === 0) at(X + 1150, 345, p, -0.03, () => game(seg(d, SHOW + 0.35, SHOW + 1), A));
      if (i === 1) at(X + 1150, 350, p, 0, () => { line([-330, 190, -330, -190], C.ink, 16); line([330, 190, 330, -190], C.ink, 16); line([-350, -180, 350, -180], "#c98a3a", 18); [[-205, "#fffaf0", "7"], [0, C.teal, "1"], [205, C.or, "24"]].forEach(([x, c, n], k) => at(x, -50, 1.12, Math.sin(A * 2 + k) * 0.03, () => { line([0, -116, 0, -84], C.ink, 6); jersey(c, n); })); at(-120, 130, 1.05, 0, () => cap(C.red)); at(150, 132, 1.05, 0.04, () => towel(A)); });
      if (i === 2) at(X + 1150, 385, p * 1.3, Math.sin(A * 3) * 0.025, bucket);
      s.who.forEach((w, k) => person({ who: w, x: X + (k ? 1400 : 900), y: 890, s: 3.3, A: A + k, flip: !!k, turn: 0.5, hl: [mix(-18, -25, joy), mix(-28, -88, joy)], hr: [mix(18, 25, joy), mix(-28, -88, joy)], face: joy > 0.5 ? "happy" : d > SHOW ? "wow" : "smile", up: joy * hop(k) }));
      if (d > JOY) at(X, 0, 1, 0, () => confetti(d - JOY, 44, 840, 1460, 620, 5 + i)); });
    // 공은 포스터에서 포스터로 튄다
    const f = (v) => { const pts = [[-200, 420, 0], [px(0), 205, STOP[0]], [px(1), 205, STOP[1]], [px(2), 205, STOP[2]], [px(2) + 1700, -200, STOP[2] + 1.15]], i = v < STOP[0] ? 0 : v < STOP[1] ? 1 : v < STOP[2] ? 2 : 3, a = pts[i], b = pts[i + 1], s0 = i === 1 || i === 2 ? b[2] - 0.6 : a[2], u = clamp((v - s0) / (b[2] - s0)), up = i === 1 || i === 2 ? seg(v, a[2], a[2] + 0.35) : 1; if (u <= 0 && i) return [a[0] + up * 110, a[1] - up * 420]; return [mix(i === 1 || i === 2 ? a[0] + 110 : a[0], b[0], u), mix(i === 1 || i === 2 ? a[1] - 420 : a[1], b[1], u) - (i === 3 ? 0 : Math.sin(u * Math.PI) * 60)]; };
    if (t < STOP[2] + 0.95) comet(trail(f, t, 12, 0.014), 34, A);
  });
  const dk = 0.6 * (1 - seg(real, 0.85, INTRO + 0.1)); if (dk > 0.01) dim(dk); badge(real, t);
  note("협업 예시 · 제휴 협의 전"); flash(1 - seg(real, 0, 0.12), "#fff1c4"); vig(0.28);
}
