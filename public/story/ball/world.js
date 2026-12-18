// 무대: 야구장, 골목, 가게 안, 골목 지도, 폰 화면
import { g, C, SKIN, TAU, CAST, clamp, mix, E, seg, rnd, tint, P, at, alpha, shape, rr, circ, ell, line, poly, txt, textW, glow, grad, head, person, walk, extra, ball, plate, lantern, steam, fry } from "../art.js";
import { farDome, isoRiver, isoBridge, isoTower } from "./dome.js";
export { isoDome, plazaDome, plazaBall } from "./dome.js";

/** 지금 보이는 범위(카메라를 움직이지 않았을 때). 화면 비율이 바뀌면 main.js가 고친다 */
export const V = { L: 0, R: 1600, T: 0, B: 900 };
export function cam(x, y, z, r, f) { g.save(); g.translate(800, 450); if (r) g.rotate(r); g.scale(z, z); g.translate(-x, -y); f(); g.restore(); }
export const cover = (c) => { g.fillStyle = c; g.fillRect(-6000, -4000, 14000, 9000); };
/** 초점을 붙잡고 다가가는 카메라 값 */
export function zoomTo(p, a, b) {
  const z = a[2] * (b[2] / a[2]) ** p, w = Math.abs(a[2] - b[2]) < 1e-4 ? p : (1 / z - 1 / a[2]) / (1 / b[2] - 1 / a[2]);
  return [mix(a[0], b[0], w), mix(a[1], b[1], w), z];
}

/* ---------- 야구장 ---------- */
const SHIRT = ["#b5562a", "#34717d", "#7c5f9a", "#b98d2c", "#a83a34", "#41694c", "#c9bfa6", "#5a6a78"];
function makeCrowd(rows, x0, x1, step, yAt, r, seed) {
  const by = SHIRT.map(() => []), skin = [[], [], []];
  for (let j = 0; j < rows; j++) for (let x = x0 + (j % 2) * step * 0.5; x < x1; x += step) {
    const k = rnd(x * 0.7 + j * 91 + seed), p = { x: x + (k - 0.5) * step * 0.3, y: yAt(x, j), r: r * (0.9 + k * 0.2) * (1 + j * 0.05), k, j };
    by[Math.floor(rnd(x + j * 13 + seed * 3) * 8)].push(p); skin[Math.floor(k * 3)].push(p);
  }
  return { by, skin };
}
const farCrowd = makeCrowd(8, -420, 2020, 27, (x, j) => 168 + j * 24 + ((x - 800) / 1000) ** 2 * 62, 9, 1);
const nearCrowd = makeCrowd(9, -420, 2020, 74, (x, j) => -198 + j * 86, 25, 4);
function drawCrowd(cr, A, en, dim = 0) {
  const oy = (p) => -Math.max(0, Math.sin(A * (5 + p.k * 4) + p.k * 40 + p.x * 0.004)) * en * p.r * (0.5 + p.k);
  cr.by.forEach((ps, i) => { g.beginPath(); for (const p of ps) { const y = p.y + oy(p); g.moveTo(p.x + p.r * 1.25, y + p.r * 2.2); g.ellipse(p.x, y + p.r * 2.1, p.r * 1.25, p.r * 1.5, 0, 0, TAU); } g.fillStyle = tint(SHIRT[i], "#0d1a24", 0.2 + dim); g.fill(); });
  cr.skin.forEach((ps, i) => { g.beginPath(); for (const p of ps) { const y = p.y + oy(p); g.moveTo(p.x + p.r, y); g.arc(p.x, y, p.r, 0, TAU); } g.fillStyle = tint(SKIN[i], "#0d1a24", 0.22 + dim); g.fill(); });
  cr.by.forEach((ps, i) => { g.beginPath(); for (const p of ps) { const y = p.y + oy(p); g.moveTo(p.x + p.r, y - p.r * 0.15); g.arc(p.x, y - p.r * 0.15, p.r * 1.04, 0, Math.PI, true); } g.fillStyle = tint(SHIRT[(i + 3) % 8], "#0d1a24", 0.12 + dim); g.fill(); });
}
function lights(A, on = 1) {
  for (const [x, y] of [[170, 46], [520, 4], [1080, 4], [1430, 46]]) {
    glow(x, y, 330, 0.34 * on, "#fff1c4");
    rr(x - 70, y - 30, 140, 60, 8, "#101d27", 5);
    for (let i = 0; i < 10; i++) circ(x - 52 + (i % 5) * 26, y - 13 + Math.floor(i / 5) * 26, 9.5, on ? "#fff6d8" : "#39505c");
    glow(x, y, 120, 0.5 * on, "#fff1c4");
  }
}
export function roof() {
  cover(grad(0, -200, 0, 480, [[0, "#0a141d"], [1, "#1c3b4b"]]));
  g.strokeStyle = "rgba(160,210,220,.08)"; g.lineWidth = 5;
  for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(800, -900); g.quadraticCurveTo(800 + i * 120, -200, 800 + i * 330, 260); g.stroke(); }
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(800, 330, 1500 - i * 190, 420 - i * 70 + 60, 0, Math.PI, TAU); g.stroke(); }
}
/* 1루 홈 관중석에서 본 야구장. 실제 치수(m)를 원근으로 옮긴다. 홈플레이트가 (0, 0), 외야가 +y, 1루가 +x 쪽 */
const EYE = [45, 10, 15], LOOK = (156 * Math.PI) / 180, FOC = 860, HZ = 230, DX = Math.cos(LOOK), DY = Math.sin(LOOK);
export function pj(x, y, z = 0) { const a = x - EYE[0], b = y - EYE[1], d = Math.max(2, a * DX + b * DY); return [800 + (FOC * (a * DY - b * DX)) / d, HZ + (FOC * (EYE[2] - z)) / d, d]; }
const road = (ps, close = true) => { const p = new Path2D(); ps.forEach((q, i) => { const [x, y] = pj(...q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); if (close) p.closePath(); return p; };
const ring = (x, y, r, n = 40) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
// 담장: 홈 뒤에서 3루 쪽을 지나 왼쪽 폴대, 그다음 외야
const WALL = (() => {
  const k = [[26, -8], [14, -15], [0, -18], [-14, -13], [-26, -1], [-40, 18], [-56, 42], [-70, 68]], out = [];
  for (let i = 0; i < k.length - 1; i++) { const p = [k[Math.max(0, i - 1)], k[i], k[i + 1], k[Math.min(k.length - 1, i + 2)]]; for (let u = 0; u < 1; u += 0.1) out.push([0, 1].map((a) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * u + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * u * u + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * u ** 3))); }
  const inf = out.length; for (let a = 135; a >= 66; a -= 1.5) { const r = 99 + 23 * Math.sin(((a - 45) * 2 * Math.PI) / 180), t = (a * Math.PI) / 180; out.push([Math.cos(t) * r, Math.sin(t) * r]); }
  return out.map(([x, y], i) => { const l = Math.hypot(x, y - 45); return { x, y, nx: x / l, ny: (y - 45) / l, of: clamp((i - inf + 4) / 8) }; });
})();
const off = (w, d, z) => [w.x + w.nx * d, w.y + w.ny * d, z], band = (d0, z0, d1, z1) => road([...WALL.map((w) => off(w, d0(w), z0(w))), ...[...WALL].reverse().map((w) => off(w, d1(w), z1(w)))]);
const of = (a, b) => (w) => mix(a, b, w.of), fh = of(1.6, 3.8);
const PARK = {
  back: band(of(30, 20), of(8, 6), of(34, 26), of(33, 30)), top: band(of(13, 12), of(13.5, 9), of(29, 13), of(27, 9.5)), mid: band(of(12.6, 11.6), of(10.5, 8.6), of(12.6, 11.6), of(13.6, 10.2)), low: band(of(1, 1.5), fh, of(12.5, 11.5), of(10.5, 8.8)),
  wall: band(() => 0, () => 0, () => 0, fh), rim: road(WALL.map((w) => off(w, 0, fh(w))), false), led: road(WALL.map((w) => off(w, 12.4, mix(12.1, 9.5, w.of))), false), eave: road(WALL.map((w) => off(w, mix(34, 26, w.of), mix(33, 30, w.of))), false),
  track: band(() => -4.6, () => 0, () => 0, () => 0), lawn: road([...WALL.map((w) => [w.x, w.y]), [44, 60], [40, 8], [34, -8]]),
  diamond: road([[0, 5], [14.6, 19.4], [0, 33.8], [-14.6, 19.4]]), home: road(ring(0, 0.3, 4.4)), hill: road(ring(0, 18.4, 2.9)), rubber: road([[-0.7, 18.2], [0.7, 18.2], [0.7, 18.9], [-0.7, 18.9]]),
  dirt: (() => { let t = 0; while (Math.hypot(t + 3.4, t - 0.6 - 18.4) < 29) t += 0.1; const a = Math.atan2(t - 19, t + 3.4), p = [[0, -2], [3.4, -0.6]]; for (let i = 0; i <= 36; i++) { const b = a + ((Math.PI - 2 * a) * i) / 36; p.push([Math.cos(b) * 29, 18.4 + Math.sin(b) * 29]); } return road([...p, [-3.4, -0.6]]); })(),
  lines: [road([[-1.6, 1.6], [-69, 69]], false), road([[1.6, 1.6], [42, 42]], false)], boxes: [1, -1].map((s) => road([[s * 0.5, -0.9], [s * 1.9, -0.9], [s * 1.9, 1], [s * 0.5, 1]])), coach: road([[-25, 12], [-29, 16], [-33, 20]], false),
  bases: [[19.4, 19.4], [0, 38.8], [-19.4, 19.4]].map(([x, y]) => road([[x - 0.8, y], [x, y - 0.8], [x + 0.8, y], [x, y + 0.8]])), plate: road([[-0.5, 0.4], [0.5, 0.4], [0.5, 0], [0, -0.5], [-0.5, 0]]),
  mow: Array.from({ length: 5 }, (_, i) => road([[-100, 32 + i * 20], [41, 32 + i * 20], [41, 42 + i * 20], [-100, 42 + i * 20]])),
};
// 돔 지붕 뼈대: 동심원과 방사선
const DOME = (() => { const p = new Path2D(), q = new Path2D(), at3 = (r, a) => [Math.cos(a) * r * 112, 45 + Math.sin(a) * r * 112, 31 + 34 * Math.sqrt(Math.max(0, 1 - r * r))];
  const seg3 = (path, a, b) => { const u = pj(...a), v = pj(...b); if (u[2] < 14 || v[2] < 14) return; path.moveTo(u[0], u[1]); path.lineTo(v[0], v[1]); };
  for (let k = 0; k < 60; k++) { const a = (k / 60) * TAU, b = ((k + 1) / 60) * TAU; for (let i = 1; i < 8; i++) { const r = i / 8, r2 = (i + 1) / 8; seg3(i % 2 ? q : p, at3(r, a), at3(r, b)); if (k % 2 === 0) seg3(p, at3(r, a), at3(r2, a)); seg3(q, at3(r, a), at3(r2, i % 2 ? b : a - TAU / 60)); } }
  return { p, q }; })();
const parkCrowd = (() => { const by = SHIRT.map(() => []), skin = [[], [], []];
  WALL.forEach((w, i) => { const n = WALL[i + 1]; if (!n) return; const len = Math.hypot(n.x - w.x, n.y - w.y), m = Math.max(1, Math.round(len / 1.5));
    for (let u = 0; u < m; u++) for (const [d0, z0, dd, dz, rows] of [[2.2, fh(w) + 0.5, 1.25, mix(0.78, 0.6, w.of), 8], [14, 14.6, 1.5, 1.2, w.of > 0.2 ? 0 : 10]]) for (let j = 0; j < rows; j++) {
      const k = rnd(i * 31 + u * 7 + j * 17 + d0), f = (u + 0.5 * (j % 2) + (rnd(i * 13 + u * 5 + j * 29) - 0.5) * 1.5) / m, v = { x: mix(w.x, n.x, f), y: mix(w.y, n.y, f), nx: w.nx, ny: w.ny }, [x, y, d] = pj(...off(v, d0 + j * dd, z0 + j * dz)); if (x < -260 || x > 1860 || d < 16) continue;
      const p = { x, y, r: (FOC * 0.62 * (0.92 + k * 0.16)) / d, k, j }; by[Math.floor(rnd(x + j * 13) * 8)].push(p); skin[Math.floor(k * 3)].push(p); } });
  return { by, skin }; })();
const BAN = ["#c4592a", "#2f7f8c", "#7a5aa0", "#c99a2e", "#b23e38"];
export function field(A, o = {}) {
  cover(grad(0, -260, 0, 330, [[0, "#14232e"], [0.55, "#2a4351"], [1, "#4a6570"]]));
  g.strokeStyle = "rgba(12,24,33,.55)"; g.lineWidth = 2; g.stroke(DOME.q); g.strokeStyle = "rgba(10,21,29,.85)"; g.lineWidth = 4.5; g.stroke(DOME.p); g.strokeStyle = "rgba(190,215,220,.16)"; g.lineWidth = 1.4; g.stroke(DOME.p);
  g.fillStyle = "#172a36"; g.fill(PARK.back); g.strokeStyle = "#0d1b25"; g.lineWidth = 7; g.stroke(PARK.eave);
  // 외야 왼쪽 벽에 걸린 긴 천(글자 없음)
  [72, 75, 89, 92, 95, 98, 101].forEach((n, i) => { const c = BAN[i % 5], w = WALL[n], v = WALL[n + 2], q = [off(w, 19, 24), off(v, 19, 24), off(v, 19, 12), off(w, 19, 12)].map((a) => pj(...a)); poly(q, tint(c, "#0d1a24", 0.25), 4); const mx = (q[0][0] + q[2][0]) / 2, my = (q[0][1] + q[2][1]) / 2; ball(mx, my, 8, i); });
  // 천장 조명
  for (const [a, r] of [[104, 92], [146, 94], [164, 92], [184, 84], [204, 74]]) { const t = (a * Math.PI) / 180, e = 0.045, [x0, y0] = pj(Math.cos(t - e) * r, 45 + Math.sin(t - e) * r, 37), [x1, y1] = pj(Math.cos(t + e) * r, 45 + Math.sin(t + e) * r, 37); glow((x0 + x1) / 2, (y0 + y1) / 2, 210, 0.42, "#fff1c4"); line([x0, y0, x1, y1], "#101d27", 20); line([x0, y0, x1, y1], "#fff6d8", 11); }
  g.fillStyle = "#20333f"; g.fill(PARK.top); g.fillStyle = "#22363f"; g.fill(PARK.low); g.fillStyle = "#0e1b25"; g.fill(PARK.mid);
  drawCrowd(parkCrowd, A, o.en ?? 0.6);
  g.strokeStyle = "#0b1822"; g.lineWidth = 11; g.stroke(PARK.led); g.strokeStyle = "#ffb55a"; g.lineWidth = 4; g.stroke(PARK.led);
  // 그라운드
  g.fillStyle = grad(0, 330, 0, 755, [[0, "#3d8a55"], [0.5, "#459259"], [1, "#3a8250"]]); g.fill(PARK.lawn); g.fillStyle = "#3a8250"; g.fillRect(-1200, 755, 4200, 1200);
  g.save(); g.clip(PARK.lawn); g.fillStyle = "rgba(255,255,255,.07)"; for (const m of PARK.mow) g.fill(m); g.restore();
  g.fillStyle = "#a9683f"; g.fill(PARK.track); g.fillStyle = "#bd7d4b"; g.fill(PARK.dirt); g.fillStyle = "#459259"; g.fill(PARK.diamond); g.fillStyle = "#bd7d4b"; g.fill(PARK.home); g.fillStyle = "#c98a57"; g.fill(PARK.hill);
  g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 4; PARK.lines.forEach((l) => g.stroke(l)); g.lineWidth = 2.4; PARK.boxes.forEach((l) => g.stroke(l)); g.stroke(PARK.coach);
  g.fillStyle = C.white; for (const b of [...PARK.bases, PARK.plate, PARK.rubber]) { g.fill(b); }
  g.fillStyle = "#1f2f57"; g.fill(PARK.wall); g.strokeStyle = C.gold; g.lineWidth = 4.5; g.stroke(PARK.rim);
}
/** 그라운드 위 (x, y)m에 선 사람의 화면 자리와 크기 */
export const stood = (x, y, k = 1) => { const [X, Y, d] = pj(x, y); return { x: X, y: Y, s: (46 / d) * k }; };
export const BOARD = [905, 92, 300, 152];
/** 전광판 */
export function board(x, y, w, h, o) {
  const k = w / 620;
  at(x, y, k, 0, () => {
    const hh = h / k;
    glow(310, hh / 2, 560, 0.16 + (o.hit || 0) * 0.5, o.hit ? C.gold : "#6fc3d6");
    for (const lx of [110, 510]) { line([lx, -1200, lx, 0], "#0c161e", 12); line([lx, -1200, lx, 0], "#3a5462", 4); }
    rr(-10, -10, 640, hh + 20, 22, "#22343f", 8); rr(8, 8, 604, hh - 16, 14, "#081118");
    const rows = [[o.innPrev, 1 - clamp((o.roll ?? 1) * 1)], [o.inn, 0]];
    txt(o.inn, 42, 62, 52, "#a9cdd6", { al: "left" });
    txt(o.score || "0 : 0", 578, 62, 46, "#a9cdd6", { al: "right" });
    line([34, 106, 586, 106], "#1d3340", 4);
    txt("삼진", 112, 178, 68, C.cream);
    g.save(); g.beginPath(); g.rect(200, 114, 170, 124); g.clip();
    const kv = o.k, f = Math.floor(kv), p = kv - f;
    for (const [n, dy] of [[f, -p * 124], [f + 1, (1 - p) * 124]]) txt(String(n), 290, 179 + dy, 122, o.hit ? C.gold : "#ff8a4c");
    g.restore();
    txt("/ 10", 472, 186, 78, "#7f9aa5");
    const n = [["B", o.b ?? 0, 3, "#59c26b"], ["S", o.s ?? 0, 2, C.gold], ["O", o.o ?? 0, 2, "#ff6a55"]];
    let xx = 46;
    for (const [l, v, m, c] of n) { txt(l, xx, hh - 44, 42, "#cfe0e4"); xx += 46; for (let i = 0; i < m; i++) { const on = clamp(v - i); if (on) glow(xx, hh - 46, 54, 0.55 * on, c); circ(xx, hh - 46, 18, tint("#1a2b36", c, on), 3); xx += 47; } xx += 26; }
  });
}
export function kcard(x, y, w, h, o = {}) {
  const fl = o.flip === undefined ? 1 : Math.cos(Math.PI * o.flip), gold = o.gold || 0;
  if (o.glow) glow(x + w / 2, y + h / 2, h * 1.2, o.glow);
  if (o.blank) { rr(x, y, w, h, 10, "#0d1a22", 4); g.save(); g.setLineDash([12, 9]); rr(x + 5, y + 5, w - 10, h - 10, 8, null, 5, tint("#7a6530", C.gold, o.blink ?? 1)); g.restore(); txt("?", x + w / 2, y + h / 2 + 2, h * 0.52, tint("#4b4326", C.gold, o.blink ?? 1)); return; }
  at(x + w / 2, y + h / 2, [Math.max(0.04, Math.abs(fl)), 1], 0, () => { rr(-w / 2, -h / 2, w, h, 10, tint(C.white, C.gold, gold), 5); txt("K", 0, 4, h * 0.88, C.red); });
}
/** 난간 앞에서 본 관중석. 앞줄에 주인공들이 선다 */
export function stand(A, en, dim = 0.28) {
  cover("#0e1b25"); drawCrowd(nearCrowd, A, en, dim);
  cover(grad(0, 0, 0, 900, [[0, "rgba(8,16,24,.62)"], [0.55, "rgba(8,16,24,.25)"], [1, "rgba(8,16,24,.5)"]]));
}
export function rail(y = 640) {
  g.fillStyle = "#20323e"; g.fillRect(V.L - 600, y, 3600, 900); line([V.L - 600, y, 3200, y], C.ink, 10); rr(V.L - 600, y - 22, 3800, 24, 10, "#8fa5ad", 6); line([V.L - 600, y - 15, 3200, y - 15], "rgba(255,255,255,.4)", 4);
}

/* ---------- 폰 ---------- */
/** 화면은 360 × 700. (x, y)는 화면 가운데, k는 배율 */
export function phone(x, y, k, r, ui) {
  at(x, y, k, r, () => {
    rr(-194, -364, 388, 728, 56, "#16222b", 9); rr(-188, -358, 376, 716, 51, null, 3, "rgba(255,255,255,.16)");
    g.save(); g.beginPath(); g.roundRect(-180, -350, 360, 700, 42); g.clip(); g.translate(-180, -350); ui(); g.restore();
  });
}
export function face(who, x, y, s, o = {}) { at(x, y, s, 0, () => { g.translate(0, 74); head(CAST[who], o); }); }
/** 이야기에 나오는 이름. 여기만 고치면 모든 화면이 바뀐다 */
export const NM = { shop: "튀김전문집 고척점", ace: "안우진", fairy: "김상혁", beard: "한규원", freckle: "이지민" };
/** 가게 이벤트 포스터: 무엇을 하면 무엇을 준다 */
export function poster(x, y, k, p, o, A) {
  if (p <= 0.01) return; const w = o.w || 200, h = 190;
  at(x, y, k * Math.max(0.01, E.back(clamp(p))), Math.sin(A * 1.5 + x) * 0.012, () => {
    rr(-w / 2 + 5, -h / 2 + 7, w, h, 14, "rgba(6,14,20,.4)"); rr(-w / 2, -h / 2, w, h, 14, "#fffaf0", 6, C.ink);
    g.save(); g.beginPath(); g.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 11); g.clip(); g.fillStyle = o.col; g.fillRect(-w / 2, -h / 2, w, 44); g.restore(); txt(o.name, 0, -h / 2 + 24, 29, C.white);
    at(0, -19, 1, 0, () => {
      if (o.food === "fry") plate(0, 4, 0.82, A, 0);
      if (o.food === "dump") { ell(0, 16, 40, 8, "#d9e4e6", 2.6); for (const [dx, dy] of [[-18, 8], [18, 8], [0, 0]]) shape(`M${dx - 19} ${dy + 8}Q${dx} ${dy - 24} ${dx + 19} ${dy + 8}Z`, "#f0c98a", 2.6); }
      if (o.food === "bowl") { for (let i = -2; i < 3; i++) shape(`M${i * 11 - 8} 0Q${i * 11} -18 ${i * 11 + 8} 0`, null, 4.5, "#f3d48a"); shape("M-38 0H38Q34 24 14 25H-14Q-34 24 -38 0Z", "#2f7f8c", 2.8); }
      if (o.food === "cup") { line([6, -16, 14, -34], C.red, 5); shape("M-20 -18H20L14 25H-14Z", "#c98a57", 2.8); shape("M-18 -6H18L14 25H-14Z", "#8a5230"); rr(-23, -22, 46, 8, 4, C.white, 2.6); }
    });
    txt(o.cond, 0, 28, 28, "#2b2418"); txt(o.perk, 0, 64, 34, C.deep);
  });
}
/** 이벤트 화면 */
export function uiEvent(o) {
  const A = o.A, d = o.done || 0;
  g.fillStyle = "#fbf5e6"; g.fillRect(0, 0, 360, 700);
  lantern(34, 62, 0.95, 1, A); txt("골목점등", 56, 63, 25, "#2b2418", { al: "left" });
  rr(238, 46, 102, 33, 16, "#fbe3a6"); txt("1회말까지 응모", 289, 63, 12.5, "#6e5200", { f: "b" });
  rr(16, 94, 328, 222, 20, C.white, 3.4, "#2b2418");
  g.save(); g.beginPath(); g.roundRect(16, 94, 328, 222, 20); g.clip();
  // 가게 이벤트, 조건, 혜택을 하나씩 보여 준다. 가게 이름이 카드를 꽉 채웠다가 조건이 나올 때 위로 올라간다
  const l0 = o.l0 ?? 1, rise = E.io(clamp((o.l1 ?? 1) * 1.8)), hb = mix(226, 70, rise), hy = 94 + hb;
  g.fillStyle = C.deep; g.fillRect(16, 94, 328, hb);
  if (rise < 1) { alpha(1 - rise, () => at(180, 205, 1 - 0.75 * clamp(l0 * 2), 0, () => { if (l0 < 0.5) lantern(0, 0, 2.6, 1, A); })); if (l0 > 0) alpha(1 - rise * 1.6, () => at(180, 242, Math.max(0.01, E.back(clamp(l0))), 0, () => txt("이벤트", 0, 0, 46, C.gold))); }
  for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(16 + i * 30, hy); g.arc(31 + i * 30, hy, 15, Math.PI, 0, true); g.fillStyle = i % 2 ? C.white : "#ff6a4d"; g.fill(); }
  g.restore(); rr(16, 94, 328, 222, 20, null, 3.4, "#2b2418");
  if (l0 > 0) at(180, mix(186, 130, rise), Math.max(0.01, E.back(clamp(l0))) * mix(1.06, 1, rise), 0, () => txt(NM.shop, 0, 0, 36, C.white));
  // 조건은 가운데에 크게 떴다가 혜택이 나올 때 위로 올라간다
  const w = o.pulse || 0, a1 = clamp(((o.l1 ?? 1) - 0.4) / 0.6), a2 = clamp(((o.l2 ?? 1) - 0.35) / 0.65), up = E.io(clamp((o.l2 ?? 1) * 2.2));
  if (a1 > 0) at(mix(200, 180, up), mix(249, 213, up), mix(1.1, 1, up) * Math.max(0.01, E.back(clamp(a1))), 0, () => { ball(-130, 2, 18 * (1 + w * 0.1), A * 0.6); txt(`오늘 선발투수 ${NM.ace}이`, -102, -14, 18.5, "#6b5d46", { f: "b", al: "left" }); txt("삼진 10개 잡으면", -102, 15, 32, "#2b2418", { al: "left" }); });
  if (a2 > 0) at(180, 280, Math.max(0.01, E.back(clamp(a2))), 0, () => { rr(-152, -30, 304, 60, 14, "#ffeecb"); plate(-124, 4, 0.5, A, 0); txt("튀김 한 접시", -96, -11, 29, C.deep, { al: "left" }); txt("무료로 드려요!", -96, 15, 19, C.deep, { f: "b", al: "left" }); rr(80, -15, 64, 29, 14, C.deep); txt("테이블당", 112, 0, 13, C.white, { f: "b" }); });
  txt("함께 기다리는 사람", 20, 345, 17, "#2b2418", { f: "b", al: "left" }); txt(`${o.count}명`, 340, 345, 25, C.deep, { al: "right" });
  ["fairy", "beard", "freckle"].map((k) => [k, NM[k]]).forEach(([id, n], i) => {
    const p = o.faces?.[i] ?? 0, x = 70 + i * 110;
    rr(x - 48, 362, 96, 106, 16, p > 0.01 ? "#fff0cb" : "#f1e7cf");
    if (p <= 0.01) { circ(x, 404, 24, "#e3d7ba"); return; }
    const s = E.back(clamp(p));
    if (p < 1) circ(x, 402, 46 * p, null, 3 * (1 - p) + 0.4, C.gold);
    face(id, x, 405, 1.28 * Math.max(0.01, s), { A: A + i, face: o.mood || "smile", card: 1 }); txt(n, x, 453, 20, "#2b2418", { f: "b" });
  });
  const pr = o.press || 0;
  at(180, 515, 1 - pr * 0.05, 0, () => { rr(-164, -30 + 5, 328, 60, 18, "#6b2f08"); rr(-164, -31 + pr * 5, 328, 60, 18, tint(C.deep, "#3d7a4a", d), 3.4, "#2b2418"); txt(d > 0.5 ? "✓ 응모했어요" : "응모하기", 0, 1 + pr * 5, 27, C.white); });
  g.fillStyle = C.white; g.fillRect(0, 600, 360, 100); line([0, 600, 360, 600], "#eadfc4", 2);
  ["지도", "내 이벤트", "프로필"].forEach((s, i) => txt(s, 60 + i * 120, 640, 16, i ? "#a59a82" : C.deep, { f: "b" }));
}
/** 달성 화면 */
export function uiHit(o) {
  const A = o.A, p = E.back(clamp(o.p)), d = o.done || 0;
  g.fillStyle = grad(0, 0, 0, 700, [[0, "#ffdf7a"], [1, "#ffb938"]]); g.fillRect(0, 0, 360, 700);
  g.save(); g.globalAlpha = 0.5; burst2(180, 250, A); g.restore();
  txt(NM.shop, 180, 78, 27, "#6e3a06");
  at(180, 178, Math.max(0.01, p), -0.04, () => { txt("10개 달성!", 0, 0, 68, C.red, { sw: 12, st: C.white }); });
  for (let i = 0; i < 10; i++) { const q = clamp(o.p * 2.4 - i * 0.12); kcard(37 + (i % 5) * 59, 232 + Math.floor(i / 5) * 66 - Math.sin(q * Math.PI) * 14, 50, 58, { gold: 0 }); }
  plate(180, 422, 1.15, A, 0.8); txt("튀김 한 접시 받으러 가요", 180, 472, 24, "#4a2706");
  const pr = o.press || 0;
  at(180, 540, 1 - pr * 0.05, 0, () => { rr(-160, -27, 320, 64, 20, "#6b1a10"); rr(-160, -34 + pr * 6, 320, 64, 20, tint(C.red, "#3d7a4a", d), 3.6, "#2b2418"); txt(d > 0.5 ? "✓ 방문 확정!" : "방문 확정", 0, -1 + pr * 6, 31, C.white); });
  txt("경기가 끝나고 30분까지", 180, 597, 15, "#6e3a06", { f: "b" });
}
/** 경기 뒤에 다시 꺼내 보는 혜택 화면. 튀김 한 접시를 가장 크게 */
export function uiPrize(A, p) {
  g.fillStyle = grad(0, 0, 0, 700, [[0, "#ffdf7a"], [1, "#ffb938"]]); g.fillRect(0, 0, 360, 700);
  g.save(); g.globalAlpha = 0.6; burst2(180, 300, A); g.restore();
  txt(NM.shop, 180, 70, 29, "#6e3a06");
  rr(42, 104, 276, 56, 28, C.red, 3.6, "#2b2418"); txt("삼진 10개 달성!", 180, 133, 33, C.white);
  plate(180, 322, 2.9 * Math.max(0.01, E.back(clamp(p))), A, 0);
  txt("튀김 한 접시", 180, 434, 60, "#4a2706", { sw: 10, st: C.white });
  at(180, 512, 1 + Math.sin(A * 9) * 0.03, -0.04, () => txt("무료!", 0, 0, 84, C.red, { sw: 13, st: C.white }));
  rr(20, 582, 320, 66, 20, "#3d7a4a", 3.6, "#2b2418"); txt("✓ 방문 확정!", 180, 616, 32, C.white);
}
function burst2(x, y, A) { g.fillStyle = "rgba(255,250,220,.8)"; g.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + A * 0.25; g.moveTo(x, y); g.lineTo(x + Math.cos(a - 0.1) * 600, y + Math.sin(a - 0.1) * 600); g.lineTo(x + Math.cos(a + 0.1) * 600, y + Math.sin(a + 0.1) * 600); } g.fill(); }
/** 폰을 쥔 손(왼쪽 네 손가락과 손바닥) */
export function grip(x, y, k, r, skin, sleeve, back) {
  at(x, y, k, r, () => {
    if (back) { shape("M-150 250C-260 300 -250 520 -190 800L120 800C150 600 120 420 60 300Z", skin, 11); shape("M-215 560L-240 900H190L150 540Q-30 620 -215 560Z", sleeve, 11); return; }
    for (let i = 0; i < 4; i++) rr(-246, 20 + i * 78, 80, 66, 33, skin, 10);
  });
}

/* ---------- 골목 ---------- */
export const SHOPS = [
  { x: -760, w: 400, n: "김밥", wall: "#27505c", aw: [C.teal, C.cream] }, { x: -330, w: 430, n: "국수", wall: "#3a4d5e", aw: [C.yel, C.cream] },
  { x: 130, w: 420, n: "만두", wall: "#2a5561", aw: ["#4a8a5a", C.cream] }, { x: 580, w: 460, n: "88치킨", wall: "#463f55", aw: [C.or, C.cream] },
  { x: 1070, w: 430, n: "카페", wall: "#2d4757", aw: [C.pur, C.cream] }, { x: 1530, w: 620, n: NM.shop, wall: "#2f5f6b", aw: ["#ff5b3a", C.cream], me: true },
  { x: 2180, w: 430, n: "곱창", wall: "#50424a", aw: [C.red, C.cream] }, { x: 2640, w: 430, n: "우동", wall: "#2a5561", aw: [C.teal, C.cream] }, { x: 3100, w: 430, n: "호떡", wall: "#3a4d5e", aw: [C.yel, C.cream] },
];
export const GY = 742;
export function shopFront(s, A, on = 1) {
  const { x, w } = s, h = 430 + rnd(x) * 70, y = GY - h, sg = s.me ? 92 : 76;
  rr(x, y, w, h + 6, [10, 10, 0, 0], tint(s.wall, "#0d1a22", 0.25), 7);
  for (let i = 0; i < Math.floor(w / 130); i++) { const wx = x + 42 + i * 128, l = rnd(x + i) > 0.45 ? 1 : 0; rr(wx, y + 26, 74, 62, 6, l ? tint("#31424c", "#ffdf94", 0.75) : "#1c2c36", 5); line([wx + 37, y + 26, wx + 37, y + 88], C.ink, 4); }
  rr(x - 8, y - 14, w + 16, 22, 6, tint(s.wall, "#0d1a22", 0.5), 6);
  const sy = y + 112;
  if (on > 0) glow(x + w / 2, sy + sg / 2, w * 0.72, 0.42 * on, C.gold, 190);
  // 창과 문
  const wy = sy + sg + 52, wh = GY - wy;
  rr(x + 16, wy - 20, w - 32, wh + 20, 4, tint("#14212a", "#ffd98a", on), 6);
  g.save(); g.beginPath(); g.rect(x + 16, wy - 20, w - 32, wh + 20); g.clip();
  if (on > 0) {
    g.fillStyle = grad(0, wy, 0, GY, [[0, `rgba(255,236,178,${on})`], [1, `rgba(240,158,72,${on * 0.75})`]]); g.fillRect(x + 16, wy - 20, w - 32, wh + 20);
    for (let i = 0; i < Math.floor(w / 92); i++) { const px = x + 62 + i * 92, e = extra(i + Math.floor(x / 90)); if (!s.empty && px < x + w - 130) person({ who: e, x: px, y: GY + 72 + Math.sin(A * 3 + i) * 3, s: 1.5, A: A + i, shadow: 0, face: i % 2 ? "happy" : "wow", turn: i % 2 ? -0.6 : 0.6 }); }
    g.fillStyle = `rgba(255,190,90,.18)`; g.fillRect(x + 16, wy - 20, w - 32, wh + 20);
  }
  g.restore();
  line([x + w - 118, wy - 20, x + w - 118, GY], C.ink, 7); rr(x + w - 106, wy + 6, 78, wh - 6, 5, tint("#1d2f3a", "#f6c478", on * 0.85), 5); circ(x + w - 96, wy + wh * 0.58, 5, C.ink);
  line([x + 16, GY - 52, x + w - 118, GY - 52], C.ink, 6);
  // 차양
  const n = Math.round(w / 44), sw = (w + 20) / n;
  for (let i = 0; i < n; i++) { g.beginPath(); const ax = x - 10 + i * sw, ay = sy + sg + 4; g.moveTo(ax, ay); g.lineTo(ax + sw, ay); g.lineTo(ax + sw, ay + 30); g.arc(ax + sw / 2, ay + 30, sw / 2, 0, Math.PI); g.closePath(); g.fillStyle = tint(tint(s.aw[i % 2], "#0d1a22", 0.55), s.aw[i % 2], on); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 5; g.stroke(); }
  // 간판
  const sx = s.me ? x + 46 : x + w * 0.16, sww = s.me ? w - 92 : w * 0.68;
  rr(sx, sy, sww, sg, 12, tint("#4b5a62", C.gold, on), 7); rr(sx + 7, sy + 7, sww - 14, sg - 14, 8, null, 2.5, `rgba(255,255,255,${0.5 * on})`);
  txt(s.n, x + w / 2, sy + sg / 2 + 3, s.me ? 60 : 52, tint("#93a3aa", "#3a1d08", on));
  if (on > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.34 * on; g.fillStyle = grad(0, GY, 0, GY + 130, [[0, "#ffb84d"], [1, "rgba(255,150,50,0)"]]); poly([[x + 20, GY], [x + w - 20, GY], [x + w + 40, GY + 130], [x - 40, GY + 130]], g.fillStyle); g.restore(); }
}
export function bulbs(x0, x1, y, A, on = 1) {
  g.beginPath(); for (let x = x0; x <= x1; x += 20) { const yy = y + Math.abs(Math.sin((x / 300) * Math.PI)) * 44; x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke();
  for (let x = x0, i = 0; x <= x1; x += 50, i++) { const yy = y + Math.abs(Math.sin((x / 300) * Math.PI)) * 44 + 12, t = 0.8 + 0.2 * Math.sin(A * 3 + i * 1.7); glow(x, yy, 54, 0.5 * t * on); circ(x, yy, 9, tint("#56636a", "#fff0bd", on), 3); }
}
export function nightSky(cx, A) {
  cover(grad(0, -100, 0, 760, [[0, "#0b1622"], [0.6, "#1a3444"], [1, "#31505a"]]));
  for (let i = 0; i < 46; i++) { const x = ((rnd(i) * 2400 - cx * 0.04) % 2400) - 300, y = rnd(i + 50) * 330 - 130; circ(x, y, 1.2 + rnd(i + 9) * 1.8, `rgba(255,246,220,${0.3 + 0.35 * Math.sin(A * 2 + i)})`); }
}
export function alleyBack(cx, A) {
  nightSky(cx, A);
  g.save(); g.translate(-(cx - 800) * 0.12, 0); farDome(560, 372, 0.95); g.restore(); // 돔은 멀리 있어 천천히 움직인다
  g.save(); g.translate(-(cx - 800) * 0.35, 0);
  for (let i = -6; i < 22; i++) { const x = i * 170, h = 190 + rnd(i + 3) * 190; rr(x, 640 - h, 160, h + 200, 4, "#16293a"); for (let j = 0; j < 10; j++) if (rnd(i * 17 + j) > 0.52) rr(x + 22 + (j % 3) * 44, 640 - h + 24 + Math.floor(j / 3) * 46, 22, 26, 3, "rgba(255,221,148,.5)"); }
  g.restore();
}
export function alleyGround() {
  g.fillStyle = grad(0, GY, 0, 1100, [[0, "#4a5a58"], [0.25, "#3a4a4b"], [1, "#22313a"]]); g.fillRect(-2000, GY, 7000, 800); line([-2000, GY, 5000, GY], C.ink, 8); line([-2000, GY + 26, 5000, GY + 26], "rgba(0,0,0,.25)", 5);
}

/* ---------- 가게 안 ---------- */
export function shutter(x, y, w, h, p) {
  if (p <= 0) return;
  const b = y + h * p;
  g.save(); g.beginPath(); g.rect(x, y, w, h * p); g.clip(); g.fillStyle = "#54707c"; g.fillRect(x, y, w, h);
  for (let yy = b - 24; yy > y - 30; yy -= 30) { g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x, yy - 14, w, 8); line([x, yy, x + w, yy], "#2c414b", 4); }
  g.restore(); rr(x - 4, b - 14, w + 8, 18, 5, "#3a525d", 5);
}
/** 가게 안. light 1은 영업 중, 0은 불 꺼짐. shut은 셔터가 내려온 정도 */
export function room(A, o) {
  const L = o.light;
  cover("#7d4f2b");
  g.fillStyle = grad(0, -100, 0, 780, [[0, "#8a5a33"], [1, "#6e4425"]]); g.fillRect(-900, -400, 3400, 1200);
  for (let x = -880; x < 2400; x += 92) line([x, -400, x, 776], "rgba(50,26,10,.24)", 4);
  g.fillStyle = "#5c361c"; g.fillRect(-900, 560, 3400, 220); line([-900, 560, 2500, 560], "#3b200f", 8); for (let x = -860; x < 2400; x += 150) rr(x, 584, 122, 168, 6, null, 5, "rgba(40,20,8,.4)");
  g.fillStyle = grad(0, 776, 0, 1250, [[0, "#4a3020"], [1, "#2b1a10"]]); g.fillRect(-900, 776, 3400, 700); line([-900, 776, 2500, 776], C.ink, 8);
  for (let i = -8; i < 20; i++) line([i * 130 + 200, 778, i * 130 + 200 + (i - 5) * 60, 1250], "rgba(0,0,0,.2)", 4);
  // 바깥이 보이는 앞문
  const ox = 76, oy = 168, ow = 340, oh = 606;
  rr(ox - 22, oy - 22, ow + 44, oh + 26, 8, "#3b2212", 8);
  g.save(); g.beginPath(); g.rect(ox, oy, ow, oh); g.clip(); g.fillStyle = grad(0, oy, 0, oy + oh, [[0, "#12222f"], [1, "#3a565c"]]); g.fillRect(ox, oy, ow, oh);
  const sl = o.street ?? L;
  g.save(); g.translate(ox - 60 - 30, 300); g.scale(0.62, 0.62); shopFront({ x: 60, w: 330, n: "만두", wall: "#2a5561", aw: ["#4a8a5a", C.cream] }, A, sl); shopFront({ x: 410, w: 340, n: "국수", wall: "#3a4d5e", aw: [C.yel, C.cream] }, A, sl); g.fillStyle = "#3f4f50"; g.fillRect(-200, GY, 1400, 300); g.restore();
  if (o.passers) o.passers();
  g.restore();
  shutter(ox, oy, ow, oh, o.shut || 0);
  if (!o.shut) { for (let i = 0; i < 4; i++) { const nx = ox + i * 85, s = Math.sin(A * 1.8 + i * 0.8) * 5 + (o.noren || 0) * (i < 2 ? -26 : 26); g.beginPath(); g.moveTo(nx + 2, oy - 4); g.lineTo(nx + 83, oy - 4); g.lineTo(nx + 81 + s, oy + 104); g.quadraticCurveTo(nx + 42 + s, oy + 112, nx + 4 + s, oy + 104); g.closePath(); g.fillStyle = C.red; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 5; g.stroke(); txt("튀김전문"[i], nx + 42 + s * 0.6, oy + 54, 46, C.cream); } }
  rr(ox - 22, oy - 34, ow + 44, 26, 6, "#5c361c", 6);
  // 차림표
  ["떡볶이", "튀김", "어묵", "김밥", "순대"].forEach((s, i) => at(610 + i * 112, 92, 1, Math.sin(A * 1.3 + i) * 0.012, () => { rr(-34, 0, 68, 200, 4, s === "튀김" ? "#ffe08a" : C.cream, 5); circ(0, 12, 4, C.red); [...s].forEach((ch, j) => txt(ch, 0, 102 + (j - (s.length - 1) / 2) * 50, 46, s === "튀김" ? C.red : "#3a2412")); }));
  // 달력과 시계
  at(1222, 108, 1, 0, () => { rr(-56, 0, 112, 132, 8, C.white, 5); rr(-56, 0, 112, 34, [8, 8, 0, 0], C.red, 5); txt(o.day || "경기 날", 0, 88, o.day ? 30 : 31, C.ink); });
  at(1378, 172, 1, 0, () => { circ(0, 0, 60, C.white, 8); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line([Math.cos(a) * 45, Math.sin(a) * 45, Math.cos(a) * 51, Math.sin(a) * 51], C.ink, 4); } const m = (o.clock ?? 22.4) * TAU, hh = ((o.clock ?? 22.4) / 12) * TAU; line([0, 0, Math.sin(hh) * 28, -Math.cos(hh) * 28], C.ink, 8); line([0, 0, Math.sin(m) * 42, -Math.cos(m) * 42], C.ink, 5); circ(0, 0, 6, C.red); });
  // 주방 선반
  rr(1190, 330, 700, 18, 4, "#3b2212", 5); for (let i = 0; i < 6; i++) { const x = 1228 + i * 74; i % 2 ? rr(x - 24, 282, 48, 48, 8, "#c9d4d2", 5) : (rr(x - 30, 306, 60, 24, [4, 4, 14, 14], C.cream, 5), rr(x - 27, 288, 54, 20, [4, 4, 12, 12], "#e9d7a8", 5)); }
}
export function lamps(A, L, xs = [600, 980, 1330]) {
  for (const x of xs) { const s = Math.sin(A * 1.1 + x) * 4; line([x, -400, x + s, 20], C.ink, 5); if (L > 0) { glow(x + s, 70, 460, 0.36 * L, "#ffb84d"); } at(x + s, 20, 1, s * 0.01, () => { shape("M-16 0H16L56 46H-56Z", "#c2452c", 6); ell(0, 48, 40, 9, tint("#4a4a44", "#fff3c9", L), 4); }); if (L > 0) glow(x + s, 70, 110, 0.6 * L, "#fff1c4"); }
}
export function table(x0, x1, y, A) {
  rr(x0, y, x1 - x0, 30, 10, "#c98446", 7); line([x0 + 16, y + 9, x1 - 16, y + 9], "rgba(255,255,255,.3)", 4);
  g.fillStyle = "#a5672f"; g.fillRect(x0 + 20, y + 30, x1 - x0 - 40, 600); line([x0 + 20, y + 32, x0 + 20, 1500], C.ink, 7); line([x1 - 20, y + 32, x1 - 20, 1500], C.ink, 7);
  for (let x = x0 + 110; x < x1 - 40; x += 130) line([x, y + 34, x, 1500], "rgba(60,30,10,.28)", 4);
}

/* ---------- 골목 지도 ---------- */
const U = 64;
export const iso = (x, y, z = 0) => [800 + (x - y) * 0.866 * U, 452 + (x + y) * 0.5 * U - z * U];
const quad = (a, b, c, d, col, lw = 0) => poly([a, b, c, d], col, lw);
export function block(b, on, A) {
  const { x, y, w, d, h } = b, me = b.me, k = me ? 1 : 0.85;
  const W1 = tint("#243a47", me ? "#c9682c" : "#a5622f", on), W2 = tint("#1c2f3a", me ? "#a34c1e" : "#7f4822", on), R = tint("#31505f", me ? "#e98a3f" : "#c98446", on);
  const [cx, cy] = iso(x + w / 2, y + d / 2);
  if (on > 0) { glow(cx, cy + 10, (w + d) * U * (me ? 1.1 : 0.72), 0.62 * on * k, C.gold, (w + d) * U * (me ? 0.66 : 0.42)); }
  const p = (a, c, z) => iso(x + a * w, y + c * d, z);
  quad(p(0, 1, 0), p(1, 1, 0), p(1, 1, h), p(0, 1, h), W1, 5); quad(p(1, 0, 0), p(1, 1, 0), p(1, 1, h), p(1, 0, h), W2, 5); quad(p(0, 0, h), p(1, 0, h), p(1, 1, h), p(0, 1, h), R, 5);
  quad(p(0.1, 0.1, h), p(0.9, 0.1, h), p(0.9, 0.9, h), p(0.1, 0.9, h), tint(me ? "#2a4452" : "#2a4452", me ? "#d97a33" : "#b87539", on));
  const win = tint("#14242e", "#ffeeb8", on), n = me ? 3 : 2;
  for (let i = 0; i < n; i++) { const a = (i + 0.18) / n, b2 = (i + 0.82) / n; quad(p(a, 1, h * 0.14), p(b2, 1, h * 0.14), p(b2, 1, h * 0.58), p(a, 1, h * 0.58), win, 4); quad(p(1, a, h * 0.14), p(1, b2, h * 0.14), p(1, b2, h * 0.58), p(1, a, h * 0.58), win, 4); }
  const m = me ? 8 : 5, aw = me ? ["#ff5b3a", C.cream] : ["#d9a62e", C.cream];
  for (let i = 0; i < m; i++) { const c = tint("#3c5461", aw[i % 2], on); quad(p(i / m, 1, h * 0.82), p((i + 1) / m, 1, h * 0.82), p((i + 1) / m, 1.12, h * 0.6), p(i / m, 1.12, h * 0.6), c, 3); quad(p(1, i / m, h * 0.82), p(1, (i + 1) / m, h * 0.82), p(1.12, (i + 1) / m, h * 0.6), p(1.12, i / m, h * 0.6), c, 3); }
  if (on > 0) glow(cx, cy - h * U * 0.4, (w + d) * U * 0.55, 0.3 * on, "#ffd98a");
}
export const BLOCKS = [
  { id: "a", x: 1, y: -2.7, w: 1.6, d: 1.6, h: 1.05, at: 0 }, { id: "b", x: -2.7, y: 3.2, w: 1.6, d: 1.7, h: 1.1, at: 1 }, { id: "c", x: 1, y: -5, w: 1.6, d: 1.6, h: 1.15, at: 2 },
  { id: "x", x: -2.7, y: 1, w: 1.6, d: 1.6, h: 1.1 }, { id: "y", x: 3.3, y: -2.7, w: 1.7, d: 1.6, h: 1.15 }, { id: "z", x: -5, y: 1, w: 1.6, d: 1.6, h: 1 },
  { id: "me", x: 1, y: 1, w: 2.5, d: 2.5, h: 1.35, me: true },
];
const FILL = [];
for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) {
  const x = i * 2.3 + (i >= 0 ? 1 : 0.6) - (i < 0 ? 0 : 0), y = j * 2.3 + (j >= 0 ? 1 : 0.6);
  if (x < 1 && x > -1.7) continue; if (y < 1 && y > -1.7) continue;
  if (x > 0 && x < 5 && y > -5.5 && y < 5) continue; if (y > 0 && y < 5 && x > -5.5 && x < 5) continue; if (x < 0 && y < 0 && x > -8.6 && y > -8.6) continue; if (x < -8 && x > -9) continue; // 돔과 안양천 자리
  const k = rnd(i * 31 + j); FILL.push({ x, y, w: 1.5, d: 1.5, h: 0.5 + k * 0.7, f: true, n: FILL.length });
}
export function isoGround(A = 0) {
  cover(grad(0, -100, 0, 1000, [[0, "#14252f"], [1, "#1d343f"]]));
  isoRiver(A);
  const road = (a, b, c, d) => quad(iso(a, b), iso(c, b), iso(c, d), iso(a, d), "#3d5563");
  road(-30, -0.62, 30, 0.62); road(-0.62, -30, 0.62, 30);
  g.save(); g.setLineDash([16, 16]); line([...iso(-30, 0), ...iso(30, 0)], "#7f97a2", 3); line([...iso(0, -30), ...iso(0, 30)], "#7f97a2", 3); g.restore();
  isoBridge();
}
export function isoTown(A, lit) {
  const all = [...FILL.map((b) => [b, lit(b) || 0]), ...BLOCKS.map((b) => [b, lit(b)])].sort((p, q) => p[0].x + p[0].y + (p[0].w + p[0].d) / 2 - (q[0].x + q[0].y + (q[0].w + q[0].d) / 2));
  for (const [b, on] of all) {
    const [sx, sy] = iso(b.x, b.y); if (sx < V.L - 260 || sx > V.R + 260 || sy < V.T - 200 || sy > V.B + 300) continue;
    if (b.f && !on) { const { x, y, w, d, h } = b, p = (a, c, z) => iso(x + a * w, y + c * d, z); quad(p(0, 1, 0), p(1, 1, 0), p(1, 1, h), p(0, 1, h), "#1b2e39"); quad(p(1, 0, 0), p(1, 1, 0), p(1, 1, h), p(1, 0, h), "#162631"); quad(p(0, 0, h), p(1, 0, h), p(1, 1, h), p(0, 1, h), "#223945"); }
    else block(b, on, A);
  }
  isoTower();
}
