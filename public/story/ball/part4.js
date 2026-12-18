// 사업성: 손님이 와야 버는 미터기, 방문이 쌓여 만든 계단
import { g, C, E, clamp, mix, seg, at, alpha, rr, line, txt, glow, ball, bubble, burst, person, walk } from "../art.js";
import { cam, shopFront, bulbs, alleyBack, alleyGround } from "./world2.js";
import { flash, vig, note, won, comet, trail, dim } from "./kit.js";
import { stampQR } from "./part2.js";

/* ---------- 미터기: 안 오면 0원, 온 만큼만 (0~7) ---------- */
const COME = [3.2, 4.0, 4.7, 5.3], WHO = ["glasses", "freckle", "fairy", "beard"], PX = [935, 695, 455, 215];
const ROW = [{ x: -60, w: 420, n: "우동", wall: "#2a5561", aw: [C.teal, C.cream] }, { x: 390, w: 820, n: "튀김", wall: "#3a4d5e", aw: [C.red, C.cream] }, { x: 1240, w: 420, n: "카페", wall: "#2d4757", aw: [C.pur, C.cream] }].map((s) => ({ ...s, empty: true }));
function meterBox(t, n) {
  const last = n ? t - COME[n - 1] : 9, pop = 1 + Math.exp(-last * 9) * 0.07;
  at(800, 128, pop, 0, () => {
    glow(0, 0, 900, n ? 0.4 : 0.15, C.gold); rr(-640, -92, 1280, 184, 30, "#09141c", 10, C.gold); line([0, -62, 0, 62], "rgba(255,255,255,.25)", 5);
    txt("QR 인증", -580, 4, 64, C.cream, { al: "left" }); txt(String(n), -190, 6, 150, n ? C.gold : "#b9c7cc"); txt("건", -80, 12, 64, C.cream);
    txt("수수료", 60, 4, 64, C.cream, { al: "left" });
    if (t < COME[0] + 0.42) txt("0원", 450, 6, 130, C.gold); else for (let i = 0; i < n; i++) won("₩", 330 + i * 82, 0, 1.25 * E.back(clamp((t - COME[i] - 0.42) / 0.2)) + 0.001);
  });
}
export function meter(t, A) {
  const n = COME.filter((v) => t >= v).length, calm = t < COME[0] - 0.7;
  cam(800, 450, 1 + seg(t, 0, 7, E.lin) * 0.03, 0, () => {
    alleyBack(700, A); alleyGround(); ROW.forEach((s, i) => shopFront(s, A, i === 1 ? 1 : 0.06)); bulbs(390, 1210, 250, A, 1);
    const sure = t > 1.1;
    person({ who: "owner", x: 1290, y: 880, s: 3.7, A, flip: true, turn: 0.5, hl: n ? [-25, -86] : [-18, -28], hr: n ? [25, -86] : sure ? [22, -56] : [18, -28], face: n ? "happy" : sure ? "wow" : "sad", up: n ? Math.abs(Math.sin(A * 7)) * 8 : 0 });
    COME.forEach((v, i) => { const p = seg(t, v - 0.75, v, E.out); if (p <= 0) return; const X = PX[i], there = p > 0.98; person({ who: WHO[i], x: mix(X - 520, X, p), y: 880, s: 3.5, A: A + i, turn: 0.6, ...(there ? { hl: [-18, -28], hr: [24, -74] } : walk(A * 9 + i, 1)), ir: () => rr(-8, -25, 16, 28, 4, "#16222b", 2.2), face: there ? "happy" : "smile", up: there ? Math.abs(Math.sin(A * 6 + i)) * 4 : 0 }); });
    COME.forEach((v, i) => { const d = t - v; if (d < 0) return; stampQR(PX[i] + 112, 610, 0.95, d / 0.2); if (d < 0.4) burst(PX[i] + 112, 610, 70, 150 + d * 200, 12, C.gold, 10 * (1 - d / 0.4)); });
  });
  meterBox(t, n);
  COME.forEach((v, i) => { const u = seg(t, v + 0.08, v + 0.44, E.io); if (u > 0 && u < 1) won("₩", mix(PX[i] + 112, 1130 + i * 82, u), mix(610, 128, u) - Math.sin(u * Math.PI) * 60, 1.4); });
  if (calm) dim(0.12);
  bubble("손님이 없으면, 0원?", 1130, 400, { p: clamp((t - 1.0) / 0.22) * (1 - seg(t, 2.45, 2.65)), size: 66, tail: [1270, 575], A: A * 3 });
  if (t > 2.7)  vig(0.35);
}

/* ---------- 방문이 쌓인 계단 (0~5) ---------- */
const LAND = [0.5, 1.4, 2.3], STEP = [{ n: "수수료", s: "온 손님만큼, 가게가", c: "#ffcf4d", top: 575, who: "owner" }, { n: "광고", s: "알리고 싶은 가게가", c: "#ffab5c", top: 435, who: "fairy" }, { n: "B2B 연계", s: "함께하는 기업이", c: "#7fd0c4", top: 295, who: "glasses" }];
const SX = (i) => 110 + i * 466, SW = 448;
export function steps(t, A) {
  const path = (v) => { // 공: 왼쪽 밖 → 계단마다 튄다
    const pts = [[-160, 300, 0], ...STEP.map((s, i) => [SX(i) + 92, s.top - 36, LAND[i]]), [SX(2) + 92, STEP[2].top - 36, 2.95]]; let i = 0; while (i < pts.length - 2 && v > pts[i + 1][2]) i++; const a = pts[i], b = pts[i + 1], u = clamp((v - a[2]) / (b[2] - a[2])); return [mix(a[0], b[0], u), mix(a[1], b[1], u) - Math.sin(u * Math.PI) * (i === 3 ? 90 : i ? 190 : 120)]; };
  cam(800, 450, 1 + seg(t, 0, 5, E.lin) * 0.02, 0, () => {
    alleyBack(900, A); alleyGround(); dim(0.35);
    STEP.forEach((s, i) => { const d = t - LAND[i], up = d < 0 ? 0 : E.back(clamp(d / 0.32)); if (up <= 0.01) return; const x = SX(i), top = mix(960, s.top, up);
      rr(x, top, SW, 700, 20, s.c, 10); g.save(); g.beginPath(); g.roundRect(x + 5, top + 5, SW - 10, 690, 16); g.clip(); for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) { const X = x + 24 + k * 84, Y = top + 222 + r * 84; g.globalAlpha = 0.2; rr(X, Y, 66, 66, 8, null, 7, C.ink); g.fillStyle = C.ink; g.fillRect(X + 20, Y + 20, 26, 26); } g.restore();
      txt(s.n, x + SW / 2, top + 76, 88, "#2b2418"); txt(s.s, x + SW / 2, top + 158, 46, "#4a3a1c");
      if (d > 0.2) person({ who: s.who, x: x + 310, y: top + 4, s: 2.5 * E.back(clamp((d - 0.2) / 0.25)) + 0.001, A: A + i, hl: [-25, -88], hr: [25, -88], face: "happy", up: Math.abs(Math.sin(A * 7 + i)) * 8 });
      if (d < 0.4) burst(x + 92, s.top - 10, 40, 130 + d * 220, 11, C.gold, 10 * (1 - d / 0.4)); });
    if (t < 2.95) comet(trail(path, t, 14, 0.02), 36, A); else { const [x, y] = path(2.95); glow(x, y, 190, 0.8, C.gold); ball(x, y, 36, 4); }
  });
   flash(1 - seg(t, 0, 0.15), "#fff1c4"); vig(0.3);
}
