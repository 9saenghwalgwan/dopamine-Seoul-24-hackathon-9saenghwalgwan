// 걸어가는 사이, 쿠폰이 주머니에서 휘리릭 떨어진다
import { g, C, TAU, E, clamp, mix, seg, rnd, at, alpha, rr, line, txt, grad, person, walk, extra, bubble } from "../art.js";
import { GY, cam, cover, zoomTo, shopFront } from "./world2.js";
import { vig, coupon } from "./kit.js";
const OUT = 1.1, DOWN = 2.45, V0 = 300, gx = (t) => 640 + t * V0, PX = gx(OUT) - 66, PY = 742, LX = PX + 30, LY = 862;
const SHOPS = [["튀김", "#8c6a4c", C.red], ["옷", "#6f8d90", C.teal], ["꽃", "#8a7a5c", C.yel], ["책", "#6d7f8c", C.pur]].map(([n, wall, c], i) => ({ x: -160 + i * 560, w: 450, n, wall, aw: [c, C.cream], empty: 1 }));
/** 쿠폰의 자리: 위로 튀었다가 좌우로 흔들리며 내려온다 */
const path = (u) => [mix(PX, LX, u) + Math.sin(u * TAU * 1.5) * 120 * Math.sin(Math.min(1, u * 1.15) * Math.PI) - Math.sin(u * Math.PI) * 60, u < 0.3 ? mix(PY, 500, E.out(u / 0.3)) : mix(500, LY, E.io((u - 0.3) / 0.7))];
export function drop(t, A) {
  const u = seg(t, OUT, DOWN, E.lin), [x, y] = path(u), slip = seg(t, 0.35, OUT, E.in), X = gx(t);
  const [cx, cy, z] = zoomTo(seg(t, OUT + 0.1, DOWN + 0.05, E.io), [X + 60 * (1 - seg(t, OUT, DOWN)) - (t > OUT ? (t - OUT) * V0 : 0), 500, 1.18], [LX, LY - 37, 1.9]);
  cam(cx, cy, z, 0, () => {
    cover(grad(0, 0, 0, 800, [[0, "#9fd0da"], [1, "#e9efdc"]])); g.save(); g.globalAlpha = 0.55; for (let i = 0; i < 14; i++) rr(-420 + i * 210, 250 + rnd(i) * 160, 180, 700, 6, i % 2 ? "#a8c3c4" : "#97b6ba"); g.restore();
    SHOPS.forEach((s, i) => shopFront(s, A, i % 2 ? 0.5 : 0.75)); g.fillStyle = "#c9c2ab"; g.fillRect(-1200, GY, 4400, 600); line([-1200, GY, 3200, GY], C.ink, 8); for (let i = 0; i < 16; i++) line([-600 + i * 190, GY + 6, -760 + i * 210, 1100], "rgba(43,36,24,.08)", 6);
    for (let i = 0; i < 3; i++) person({ who: extra(i + 4), x: 1500 - i * 520 - t * 110, y: 780, s: 2, A: A + i, flip: true, turn: 0.7, ...walk(A * 6 + i, 0.9), face: "calm" });
    const bob = Math.abs(Math.sin(t * 9)) * 8;
    if (t < OUT) coupon(X - mix(40, 66, slip), mix(764, PY, slip) - bob, 0.25, -1.25 + slip * 0.35 + Math.sin(t * 18) * 0.1 * slip); // 뒷주머니에서 삐져나온다
    person({ who: "glasses", x: X, y: 872, s: 4, A, turn: 0.75, ...walk(t * 9, 1), face: "smile" });
    if (u > 0 && u < 1) { for (let k = 1; k < 15; k++) { const a = u - k * 0.022, b = a - 0.018; if (b < 0) break; const p = path(a), q = path(b); line([p[0], p[1], q[0], q[1]], `rgba(255,255,255,${0.85 * (1 - k / 15)})`, 9 * (1 - k / 18)); } }
    if (t >= OUT) { rr(x - 70, LY + 34, 140, 14, 7, `rgba(43,36,24,${0.22 * u})`); const turn = u < 1 ? Math.cos(u * TAU * 2) : 1; at(x, y, 1, u < 1 ? Math.sin(u * TAU * 1.5) * 0.5 + 0.12 * u : 0.12, () => { const k = mix(0.25, 0.5, seg(u, 0, 0.8)); g.scale(Math.max(0.18, Math.abs(turn)), 1); coupon(0, 0, k, 0); if (turn < 0) rr(-244 * k, -108 * k, 488 * k, 216 * k, 14 * k, "#f3e4bf"); /* 뒷면 */ }); }
  });
  bubble("룰루~", 1060, 250, { p: clamp((t - 0.25) / 0.2) * (1 - seg(t, 1.05, 1.2)), size: 60, tail: [905, 455], A: A * 3 });
  alpha(clamp((u - 0.12) / 0.12) * (1 - seg(u, 0.82, 1)), () => at(270, 640 - u * 40, 1, -0.12 + Math.sin(A * 14) * 0.03, () => txt("휘리릭", 0, 0, 120, C.white, { sw: 22, st: C.ink })));
  vig(0.28);
}
