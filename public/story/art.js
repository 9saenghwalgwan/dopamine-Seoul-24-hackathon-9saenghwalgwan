// 그리기 도구, 인물, 소품. 모든 그림은 캔버스에 코드로 그린다.
export let g;
export const use = (c) => { g = c; };
export const C = {
  ink: "#0b151c", night: "#15242e", gold: "#ffcf4d", warm: "#ffe6a3", cream: "#fff6df", white: "#fffdf7",
  or: "#e2702a", teal: "#3f9aa6", red: "#d8413a", pur: "#8d6bb0", grn: "#4a8a5a", yel: "#d9a62e", deep: "#b4500f",
};
export const SKIN = ["#f6cfa4", "#e9b083", "#d9935f"];
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, p) => a + (b - a) * p;
export const E = {
  lin: (p) => p,
  in: (p) => p * p * p,
  out: (p) => 1 - (1 - p) ** 3,
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  sine: (p) => 0.5 - 0.5 * Math.cos(Math.PI * p),
  back: (p) => 1 + 2.9 * (p - 1) ** 3 + 1.9 * (p - 1) ** 2,
};
/** t가 a에서 b로 가는 동안 0에서 1 */
export const seg = (t, a, b, e = E.io) => e(clamp((t - a) / (b - a)));
/** a에서 켜지고 b에서 꺼지는 0..1 */
export const span = (t, a, b, i = 0.25, o = 0.25) => Math.min(seg(t, a, a + i, E.out), 1 - seg(t, b - o, b, E.in));
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function kf(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [t0, a] = ks[i - 1], [t1, b, e] = ks[i], p = (e || E.io)((t - t0) / (t1 - t0));
    return blend(a, b, p);
  }
  return ks.at(-1)[1];
}
export function blend(a, b, p) {
  if (typeof a === "number" && typeof b === "number") return mix(a, b, p);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mix(v, b[i], p));
  if (a && b && typeof a === "object" && typeof b === "object") {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const va = a[k] ?? DEF[k], vb = b[k] ?? DEF[k];
      o[k] = va === undefined || vb === undefined ? (p < 0.5 ? va : vb) : blend(va, vb, p);
    }
    return o;
  }
  return p < 0.5 ? a : b;
}
const HEX = new Map();
const hex = (c) => { let v = HEX.get(c); if (!v) { const n = parseInt(c.slice(1), 16); HEX.set(c, (v = [n >> 16, (n >> 8) & 255, n & 255])); } return v; };
export const tint = (a, b, p) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], p))).join(",")})`; };

/* ---------- 기본 도형 ---------- */
const PC = new Map();
export const P = (d) => { let p = PC.get(d); if (!p) PC.set(d, (p = new Path2D(d))); return p; };
export function at(x, y, s, r, f) { g.save(); g.translate(x, y); if (r) g.rotate(r); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); f(); g.restore(); }
export function alpha(a, f) { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); f(); g.globalAlpha = o; }
export function shape(d, c, w = 0, sc = C.ink) { const p = typeof d === "string" ? P(d) : d; if (c) { g.fillStyle = c; g.fill(p); } if (w) { g.strokeStyle = sc; g.lineWidth = w; g.stroke(p); } }
const paint = (c, w, sc) => { if (c) { g.fillStyle = c; g.fill(); } if (w) { g.strokeStyle = sc; g.lineWidth = w; g.stroke(); } };
export function rr(x, y, w, h, r, c, lw = 0, sc = C.ink) { g.beginPath(); g.roundRect(x, y, w, h, r); paint(c, lw, sc); }
export function circ(x, y, r, c, lw = 0, sc = C.ink) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); paint(c, lw, sc); }
export function ell(x, y, rx, ry, c, lw = 0, sc = C.ink, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); paint(c, lw, sc); }
export function line(pts, c, w) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
export function poly(pts, c, lw = 0, sc = C.ink) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); paint(c, lw, sc); }
const FONT = { d: '"Do Hyeon"', b: '"IBM Plex Sans KR"' };
export function txt(s, x, y, size, c, { f = "d", al = "center", w = 700, st, sw = 0 } = {}) {
  g.font = `${f === "b" ? w : 400} ${size}px ${FONT[f]}, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
  g.textAlign = al; g.textBaseline = "middle";
  if (sw) { g.strokeStyle = st || C.ink; g.lineWidth = sw; g.strokeText(s, x, y); }
  if (c) { g.fillStyle = c; g.fillText(s, x, y); }
}
export const textW = (s, size, f = "d", w = 700) => { g.font = `${f === "b" ? w : 400} ${size}px ${FONT[f]}, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`; return g.measureText(s).width; };

/* ---------- 빛 ---------- */
const GL = new Map();
function glowSprite(color) {
  let s = GL.get(color);
  if (s) return s;
  s = document.createElement("canvas"); s.width = s.height = 256;
  const c = s.getContext("2d"), [r, gg, b] = hex(color), gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 1], [0.15, 0.72], [0.35, 0.36], [0.6, 0.12], [1, 0]].forEach(([o, a]) => gr.addColorStop(o, `rgba(${r},${gg},${b},${a})`));
  c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  GL.set(color, s);
  return s;
}
export function glow(x, y, r, a = 1, color = C.gold, ry = r) {
  if (a <= 0.004 || r <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= Math.min(1, a);
  g.drawImage(glowSprite(color), x - r, y - ry, r * 2, ry * 2); g.restore();
}
export function grad(x0, y0, x1, y1, stops) { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; }

/* ---------- 인물 ---------- */
export const WINE = "#7d1b36";
export const CAST = {
  curl: { c: C.or, skin: 0, kit: "c", num: "7", hair: "#8a3f1c", seed: 1 },
  glasses: { c: C.teal, skin: 1, kit: "c", num: "4", hair: "#1f1a1c", seed: 2 },
  fairy: { c: C.grn, skin: 0, kit: "w", num: "0", hair: "#6b3f22", seed: 3 },
  beard: { c: C.pur, skin: 2, kit: "w", num: "1", hair: "#2a1c18", seed: 4 },
  freckle: { c: C.red, skin: 1, kit: "c", num: "3", hair: "#74402a", seed: 5 },
  owner: { c: "#25636e", skin: 1, hair: "#3b2a24", apron: true, bun: true, seed: 6 },
  // 홈 팀: 흰 상의에 버건디 모자와 등번호, 안에는 짙은 긴소매. 구단 로고와 글자, 광고는 넣지 않는다
  pitcher: { c: WINE, skin: 1, kit: "w", num: "41", name: "안우진", pro: true, under: "#232a3d", belt: "#4a1323", hair: "#1f1a1c", pants: "#fbf8f0", seed: 7 },
  batter: { c: "#7d8894", skin: 2, kit: "c", num: "8", pro: true, hair: "#1f1a1c", pants: "#aab4bb", helmet: true, seed: 8 },
  catcher: { c: WINE, skin: 0, kit: "w", num: "2", pro: true, under: "#232a3d", belt: "#4a1323", gear: "#9a2c47", hair: "#1f1a1c", pants: "#fbf8f0", helmet: true, mask: true, seed: 9 },
};
for (const k of Object.keys(CAST)) CAST[k].id = k;
/** 배경에 서는 이름 없는 손님 */
export const extra = (i) => ({ c: [C.yel, "#7d8894", "#96304c", "#5f8f7a", "#c9798c", "#6f86b5"][i % 6], skin: i % 3, kit: i % 2 ? "w" : "c", num: String((i * 7) % 10), hair: ["#2a1c18", "#5a3520", "#1f1a1c"][i % 3], seed: 20 + i });

export const DEF = { hl: [-20, -27], hr: [20, -27], fl: [-6, -2], fr: [6, -2], turn: 0.4, tilt: 0, lean: 0, sq: 0, up: 0, nod: 0, dx: 0, hop: 0 };
export const POSE = {
  stand: {},
  cheer: { hl: [-25, -92], hr: [25, -92], fl: [-9, -2], fr: [9, -2] },
  clasp: { hl: [-3, -50], hr: [4, -50], tilt: 0.06 },
  head: { hl: [-17, -86], hr: [17, -86], tilt: -0.05 },
  point: { hl: [-17, -30], hr: [32, -56] },
  hips: { hl: [-17, -32], hr: [17, -32] },
  table: { hl: [-15, -34], hr: [15, -34] },
};
const L1 = 16, L2 = 16;
function joint(ax, ay, bx, by, l1, l2, dir) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 0.01;
  const m = l1 + l2 - 0.05;
  if (d > m) { bx = ax + (dx / d) * m; by = ay + (dy / d) * m; d = m; }
  const th = Math.atan2(by - ay, bx - ax) + dir * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [ax + Math.cos(th) * l1, ay + Math.sin(th) * l1, bx, by];
}
function hose(ax, ay, j, c, wOut, wIn) {
  g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(j[0] * 1.35 - (ax + j[2]) * 0.175, j[1] * 1.35 - (ay + j[3]) * 0.175, j[2], j[3]);
  g.strokeStyle = C.ink; g.lineWidth = wOut; g.stroke(); g.strokeStyle = c; g.lineWidth = wIn; g.stroke();
}
function arm(side, h, c, skin, item, ir, k) {
  const ax = side * 12.5, ay = -50, j = joint(ax, ay, h[0], h[1], L1, L2, h[1] > -50 ? -side : side);
  hose(ax, ay, j, k?.under || c, 11, 6.6);
  if (k?.under) { // 짙은 긴소매 위에 흰 반소매, 끝에는 버건디 띠
    const u = 0.46, cx = j[0] * 1.35 - (ax + j[2]) * 0.175, cy = j[1] * 1.35 - (ay + j[3]) * 0.175, mx = mix(ax, cx, u), my = mix(ay, cy, u), ex = mix(mx, mix(cx, j[2], u), u), ey = mix(my, mix(cy, j[3], u), u), l = Math.hypot(ex - mx, ey - my) || 1, bx = (ex - mx) / l, by = (ey - my) / l;
    for (const [w, col, d] of [[13, C.ink, 1.2], [8.8, k.c, 0], [8.8, C.white, -3]]) { g.lineCap = "butt"; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx, my, ex + bx * d, ey + by * d); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
    g.lineCap = "round"; circ(ax, ay, 4.4, C.white);
  }
  if (item) at(j[2], j[3], 1, ir || 0, item);
  circ(j[2], j[3], 4.7, skin, 2.2);
}
const FACES = {
  smile: ["dot", "smile"], wow: ["dot", "open"], happy: ["happy", "open"], grin: ["happy", "smile"], closed: ["closed", "flat"], tense: ["dot", "wobble"],
  sad: ["dot", "sad"], aww: ["tight", "cry"], shock: ["wide", "o"], glare: ["glare", "flat"], calm: ["closed", "smile"], talk: ["dot", "talk"], dizzy: ["dizzy", "wobble"], worry: ["dot", "wobble"], miss: ["miss", "sad"],
};
/** 머리. 중심은 (0, -74), 반지름 18 */
export function head(c, o = {}) {
  const A = o.A || 0, tn = o.turn ?? 0.4, fx = tn * 5, skin = SKIN[c.skin], sway = Math.sin(A * 2.6 + c.seed * 2) * 0.8 + (o.wind || 0);
  if (c.id === "fairy") for (const sx of [-1, 1]) at(sx * 15 - tn * 2, -71, [sx, 1], (sway * 0.07 - (o.lift || 0) * 0.5) * 1, () => shape("M0 -4C12 -2 14 12 6 21C0 17 -3 8 -3 2Z", c.hair, 2.4));
  if (c.id === "freckle") for (const sx of [-1, 1]) at(sx * 14 - tn * 2, -80, [sx, o.card ? 0.74 : 1], sway * 0.03 - (o.lift || 0) * 0.15, () => shape("M-4 0C6 -2 9 8 9.5 18C10 26 11 31 14 35Q5 39 -1 33C-3 24 -4 12 -4 0Z", c.hair, 2.4)); // 어깨까지 오는 긴 머리. 턱 아래는 비운다
  if (c.bun) circ(-tn * 2, -97, 7.5, c.hair, 2.4);
  if (o.back) {
    circ(0, -74, 18, c.hair, 2.6);
    if (!c.bun) { shape("M-18.5 -74C-20 -99 20 -99 18.5 -74Q0 -69 -18.5 -74Z", c.c, 2.6); if (!c.pro) shape("M-6.5 -73Q0 -82 6.5 -73", c.hair, 2.2); circ(0, -92.5, 2, c.c, 1.8); }
    return;
  }
  circ(-17.5 * Math.sign(tn || 1), -70, 4, skin, 2.2);
  circ(0, -74, 18, skin, 2.6);
  g.beginPath(); g.arc(0, -74, 16.7, -0.5, 1.9); g.quadraticCurveTo(11, -62, 14.6, -82); g.fillStyle = "rgba(150,60,20,.13)"; g.fill();
  const fl = tn < 0 ? -1 : 1;
  at(0, 0, [fl, 1], 0, () => {
    if (c.id === "curl") shape("M-18 -77C-22 -72 -20 -66 -15 -65C-11 -67 -12 -73 -9 -78Z", c.hair, 2);
    else if (c.id === "glasses" || (!c.bun && !["fairy", "beard", "freckle"].includes(c.id))) shape("M-18 -78V-67L-12.5 -71V-78Z", c.hair);
    if (c.id === "fairy") shape("M-17 -78Q-10 -69 -1 -78Z", c.hair, 2);
    if (c.id === "beard") { shape("M-17.5 -72C-17 -50 17 -50 17.5 -72C13 -67 9 -69 2 -69C-5 -69 -12 -67 -17.5 -72Z", c.hair); ell(2, -63, 8, 5, "#d9935f"); }
    if (c.id === "freckle") { shape("M-18.5 -79C-22 -70 -21.5 -62 -18.5 -55C-14.5 -58 -14 -64 -13.5 -69Q-13 -75 -10 -79Z", c.hair, 2.2); shape("M-12 -79Q2 -69 14 -79Z", c.hair, 2); }
    if (c.id === "freckle") { g.fillStyle = "#a8532f"; [[-9, -66], [-6, -64], [-10, -62.5], [12, -66], [14, -63.5]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }); }
  });
  if (c.bun) { shape("M-18 -73C-21 -99 21 -99 18 -73C10 -85 -8 -86 -18 -73Z", c.hair, 2.6); shape("M-9 -90Q0 -94 8 -90", null, 1.6, "rgba(255,255,255,.18)"); }
  else {
    shape("M-18.3 -77.5C-19 -99 19 -99 18.3 -77.5Q0 -81 -18.3 -77.5Z", c.c, 2.6);
    shape("M-10 -90Q-3 -95 5 -94", null, 2, "rgba(255,255,255,.4)");
    if (!c.helmet) circ(0, -94, 1.9, c.c, 1.6);
    const bx = tn * 12, sag = (1 - Math.abs(tn)) * 5 + 1;
    for (const [w, col] of [[8.4, C.ink], [4.2, c.c]]) { g.beginPath(); g.moveTo(bx - 14, -79.5); g.quadraticCurveTo(bx, -79.5 + sag, bx + 14, -79.5); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
  }
  // 타자와 포수 헬멧: 귀를 덮는 보호대
  if (c.helmet) at(0, 0, [fl, 1], 0, () => { shape("M-18.6 -79Q-20.5 -62 -13.5 -59.5Q-7.5 -60.5 -8.6 -70Q-9 -77 -5 -79.6Z", c.c, 2.4); circ(-13.4, -67.5, 2, "rgba(11,21,28,.55)"); });
  const [ek, mk0] = FACES[o.face || "smile"] || FACES.smile;
  const blink = (A * 0.31 + c.seed * 0.37) % 1 < 0.035 ? 0.12 : 1, dx = 6.2 * (1 - 0.12 * Math.abs(tn)), ey = -71 + (o.nod || 0) * 3 + (ek === "miss" ? 2.6 : 0);
  g.strokeStyle = C.ink;
  for (const sx of [-1, 1]) {
    const x = fx + sx * dx;
    g.lineWidth = 2.3;
    if (ek === "happy") { g.beginPath(); g.moveTo(x - 3.3, ey + 1.4); g.quadraticCurveTo(x, ey - 4.4, x + 3.3, ey + 1.4); g.stroke(); }
    else if (ek === "closed") { g.beginPath(); g.moveTo(x - 3.3, ey - 0.4); g.quadraticCurveTo(x, ey + 2.4, x + 3.3, ey - 0.4); g.stroke(); }
    else if (ek === "tight") { g.beginPath(); g.moveTo(x - 2.8 * sx * -1, ey - 2.8); g.lineTo(x - 2.4 * sx, ey); g.lineTo(x + 2.8 * sx, ey + 2.8); g.stroke(); }
    else if (ek === "wide") { circ(x, ey, 4.6, "#fff", 1.9); circ(x + tn * 0.8, ey, 1.9, C.ink); }
    else if (ek === "dizzy") { g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * 0.62 + A * 9, r = i * 0.22; g.lineTo(x + Math.cos(a) * r, ey + Math.sin(a) * r); } g.stroke(); }
    else if (ek === "miss") { ell(x, ey + 0.6, 2.9, 3.3 * blink, C.ink); if (blink === 1) { circ(x + 1, ey - 0.7, 1.15, "#fff"); circ(x - 1, ey + 2, 0.6, "#fff"); } line([x - 3 * sx, ey - 5.6, x + 4.6 * sx, ey - 2.6], C.ink, 2.1); } // 눈썹 바깥쪽이 처진 아쉬운 눈
    else if (ek === "glare") { ell(x, ey + 0.6, 2.7, 2.3, C.ink); line([x - 4.2 * sx, ey - 1.6, x + 4 * sx, ey - 4.4], C.ink, 2.6); circ(x + 0.9, ey, 0.75, "#fff"); }
    else { ell(x, ey, 2.5, 3 * blink, C.ink); if (blink === 1) circ(x + 0.9, ey - 1.1, 0.85, "#fff"); }
  }
  if (c.id === "freckle" && (ek === "dot" || ek === "happy")) for (const sx of [-1, 1]) { const x = fx + sx * dx; if (ek === "dot") line([x + sx * 1.8, ey - 0.9, x + sx * 4.6, ey - 1.3], C.ink, 1.5); else line([x + sx * 3.2, ey + 1.2, x + sx * 5.6, ey + 0.6], C.ink, 1.7); } // 속눈썹
  if (c.id === "glasses") {
    g.save(); g.globalAlpha *= 0.4; for (const sx of [-1, 1]) circ(fx + sx * (dx + 0.6), ey, 6, "#fff"); g.restore();
    for (const sx of [-1, 1]) circ(fx + sx * (dx + 0.6), ey, 6, null, 2.1);
    line([fx - 0.9, ey - 0.6, fx + 0.9, ey - 0.6], C.ink, 2); line([fx - Math.sign(tn || 1) * (dx + 6.5), ey - 1, -17 * Math.sign(tn || 1), ey - 2.5], C.ink, 2);
    const gl = (A * 0.4) % 3; if (gl < 0.25) line([fx + dx - 2, ey + 3, fx + dx + 3, ey - 3], "rgba(255,255,255,.9)", 1.6);
  }
  if (c.bun && (o.face === "sad" || o.face === "worry")) for (const sx of [-1, 1]) line([fx + sx * 3, ey - 7.4, fx + sx * 9, ey - 5], C.ink, 2);
  const my = -63 + (o.nod || 0) * 2.4 + (ek === "miss" ? 2.4 : 0), mk = mk0 === "talk" ? (Math.sin(A * 17) > -0.1 ? "open" : "smile") : mk0;
  g.lineWidth = 2.3; g.strokeStyle = C.ink; g.beginPath();
  if (mk === "smile") { g.moveTo(fx - 4.6, my - 1.5); g.quadraticCurveTo(fx, my + 3.4, fx + 4.6, my - 1.5); g.stroke(); }
  else if (mk === "sad") { g.moveTo(fx - 4.4, my + 2); g.quadraticCurveTo(fx, my - 3, fx + 4.4, my + 2); g.stroke(); }
  else if (mk === "flat") { g.moveTo(fx - 4, my + 0.5); g.lineTo(fx + 4, my + 0.5); g.stroke(); }
  else if (mk === "wobble") { g.moveTo(fx - 5, my + 1); g.quadraticCurveTo(fx - 3, my - 2.5, fx - 1, my + 0.6); g.quadraticCurveTo(fx + 1, my + 3, fx + 3, my); g.lineTo(fx + 5, my - 1); g.stroke(); }
  else if (mk === "o") { ell(fx, my + 1, 3.2, 4.2, "#8c2f24", 2); }
  else if (mk === "cry") { ell(fx, my + 1, 5.4, 4, "#8c2f24", 2); }
  else { g.moveTo(fx - 6.2, my - 2.6); g.quadraticCurveTo(fx, my - 0.6, fx + 6.2, my - 2.6); g.quadraticCurveTo(fx + 5.4, my + 6.2, fx, my + 6.4); g.quadraticCurveTo(fx - 5.4, my + 6.2, fx - 6.2, my - 2.6); g.closePath(); g.fillStyle = "#8c2f24"; g.fill(); g.save(); g.clip(); ell(fx, my + 6, 4, 3, "#e8705a"); g.restore(); g.stroke(); }
  if (o.face === "wow" || o.face === "happy" || o.face === "grin" || o.blush) { g.save(); g.globalAlpha *= 0.65; for (const sx of [-1, 1]) ell(fx + sx * 11.5, -64.5, 3.2, 2.4, "#ef7f5e"); g.restore(); }
  if (c.mask) { // 포수 마스크
    for (const [w, col] of [[4.2, C.ink], [1.9, "#c3ced3"]]) { g.beginPath(); g.roundRect(fx - 13, -78.5, 26, 23, 9); for (const y of [-66.4, -61]) { g.moveTo(fx - 12.4, y); g.lineTo(fx + 12.4, y); } g.moveTo(fx, -66.4); g.lineTo(fx, -56); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
  }
  if (o.sweat) { const p = o.sweat; g.save(); g.globalAlpha *= clamp(p < 1 ? p * 3 : 1); shape(P("M0 -5Q4.5 1 0 4Q-4.5 1 0 -5Z"), null); at(-13 * fl, -78 + ((A * 7) % 9), 1, 0, () => shape("M0 -5Q4.8 1.4 0 4.4Q-4.8 1.4 0 -5Z", "#9fdcea", 1.6)); g.restore(); }
}
/** 발끝 가운데가 (x, y)인 사람. 키는 약 100 × s */
export function person(o) {
  const c = typeof o.who === "string" ? CAST[o.who] : o.who, A = o.A || 0, skin = SKIN[c.skin], v = (k) => o[k] ?? DEF[k];
  const body = c.kit === "w" ? C.white : c.c, trim = c.kit === "w" ? c.c : C.white, sleeve = c.c;
  g.save(); g.translate(o.x, o.y);
  if (o.shadow !== 0) ell(0, 0, 21 * o.s * (1 - v("up") * 0.006), 4.6 * o.s, `rgba(6,14,20,${0.34 * (o.shadow ?? 1)})`);
  g.translate(0, -v("up") * o.s); g.rotate(v("lean"));
  const q = v("sq") + Math.sin(A * 2.3 + c.seed) * 0.006;
  g.scale((o.flip ? -1 : 1) * o.s * (1 + q), o.s * (1 - q));
  const hip = v("hop");
  for (const [sx, f] of [[-1, v("fl")], [1, v("fr")]]) {
    const j = joint(sx * 6, -25 - hip, f[0], f[1], 13, 13, -0.9);
    hose(sx * 6, -25 - hip, j, c.pants || "#2c3f4d", 11.5, 7);
    if (c.gear) { const m = [mix(j[0], j[2], 0.1), mix(j[1], j[3], 0.1)], e = [mix(j[0], j[2], 0.86), mix(j[1], j[3], 0.86)]; line([...m, ...e], C.ink, 12.5); line([...m, ...e], c.gear, 8); circ(m[0], m[1], 3.4, tint(c.gear, "#ffffff", 0.25)); } // 정강이 보호대
    g.save(); g.translate(j[2], j[3]); ell(1.5, 0, 6.4, 3.6, c.pants ? "#2a2a2e" : "#f3ecda", 2.2); g.restore();
  }
  g.translate(v("dx"), -hip);
  const hl = v("hl"), hr = v("hr"), lo = [], hi = [], top = [];
  const put = (side, h, item, ir, mode) => (mode === "top" ? top : mode === "back" || (mode !== "front" && h[1] < -60) || (o.back && side * h[0] < 13) ? lo : hi).push([side, h, sleeve, skin, item, ir, c]);
  put(-1, hl, o.il, o.rl, o.ml ?? o.arms); put(1, hr, o.ir, o.rr, o.mr ?? o.arms);
  for (const a of lo) arm(...a);
  rr(-16, -58, 32, 38, 11, body, 2.6);
  rr(5.5, -56, 9, 34, [2, 8.5, 8.5, 2], "rgba(11,21,28,.11)");
  if (c.kit) {
    if (o.back && c.name) { txt(c.name, 0, -50.6, 8.6, trim); txt(c.num, 0, -37, 22, trim); }
    else if (o.back) txt(c.num, 0, -38, c.num.length > 1 ? 20 : 25, trim);
    else { const k = v("turn") * 3; g.beginPath(); g.moveTo(k, -55); g.quadraticCurveTo(k * 1.5, -40, k, -22); g.strokeStyle = trim; g.lineWidth = 2.2; g.stroke(); line([k - 11, -43, k - 5, -43], trim, 3.2); line([k + 5, -43, k + 11, -43], trim, 3.2); }
  }
  if (c.apron) { shape("M-10 -47H10V-21Q0 -18 -10 -21Z", C.cream, 2.4); shape("M-5 -34H5V-27H-5Z", "#efe0bb", 1.5); line([-10, -47, -13, -56], C.cream, 2.4); line([10, -47, 13, -56], C.cream, 2.4); }
  if (c.pants) { rr(-15, -26.5, 30, 4.6, 2, c.belt || "#23211f", 1.8); if (!o.back) rr(-3 + v("turn") * 3, -26.8, 6, 5.2, 1.4, "#cfd6da", 1.4); else if (c.pro) for (const x of [-9, 8]) rr(x, -27.4, 2.6, 6, 0.6, c.pants, 1);  } // 허리띠
  if (c.mask && !o.back) { shape("M-12 -55Q0 -50 12 -55L13 -33Q0 -24 -13 -33Z", c.gear || "#4d6377", 2.2); for (const y of [-47, -40, -34]) line([-11, y, 11, y], "rgba(11,21,28,.45)", 1.6); } // 가슴 보호대
  for (const a of hi) arm(...a);
  g.save(); g.translate(0, -58); g.rotate(v("tilt")); g.translate(0, 58);
  head(c, { ...o, turn: v("turn"), nod: v("nod") });
  g.restore();
  for (const a of top) arm(...a);
  g.restore();
}
/** 걷는 다리와 팔. ph는 걸음 위상 */
export function walk(ph, k = 1) {
  const a = Math.cos(ph), b = Math.sin(ph);
  return { fl: [-3 + a * 11 * k, -2 - Math.max(0, -b) * 7 * k], fr: [3 - a * 11 * k, -2 - Math.max(0, b) * 7 * k], hl: [-16 - a * 9 * k, -29 - Math.abs(a) * 3], hr: [16 - a * 9 * k, -29 - Math.abs(a) * 3], hop: Math.abs(b) * 2.4 * k, lean: 0.03 * k };
}

/* ---------- 소품 ---------- */
export const ball = (x, y, r, rot = 0) => at(x, y, r / 12, rot, () => { circ(0, 0, 12, C.white, 2.4); g.beginPath(); g.arc(-15, 0, 10.5, -0.85, 0.85); g.moveTo(15 - 10.5 * Math.cos(0.85), 10.5 * Math.sin(-0.85)); g.arc(15, 0, 10.5, Math.PI + 0.85, Math.PI - 0.85, true); g.strokeStyle = C.red; g.lineWidth = 1.7; g.stroke(); });
/** 야구 글러브 */
export const mitt = (full, blk) => () => { const [a, b, d] = blk ? ["#3a4050", "#4b5264", "#1c202b"] : ["#8a4a24", "#a05a2c", "#5e2f14"]; for (const [x, y, r] of [[-6.5, -9.5, 4.4], [-1, -12.5, 4.8], [5, -11.5, 4.6], [10, -7, 4.2]]) circ(x, y, r, a, 2.2); ell(1.5, -1.5, 11.5, 9.6, b, 2.2); shape("M-9 2Q-15 -5 -12.5 -11Q-7 -11.5 -5.5 -3Z", a, 2); if (full) ball(2, -3, 6); else shape("M-3 -7Q3 -2 9 -5", null, 1.6, d); };
export const stick = (c = C.gold) => () => { rr(-5, -44, 10, 46, 5, c, 2.2); line([-1.8, -38, -1.8, -14], "rgba(255,255,255,.55)", 2); };
export const bat = () => { shape("M-2 8L-2.4 -10L-4.8 -52Q0 -60 4.8 -52L2.4 -10L2 8Z", "#c98a4b", 2.2); rr(-3.6, 6, 7.2, 3.6, 1.6, "#a06a34", 1.8); };
export function fry(i = 0) {
  const c = ["#e9a13b", "#d98a2b", "#f0b048"][i % 3];
  if (i % 3 === 1) shape("M-4 -14L-9 -22M4 -14L9 -22", null, 4.2, C.red);
  rr(-6.5, -15, 13, 30, 6.3, c, 2.4);
  line([-2.5, -7, 1, -5], "#b86e1c", 1.9); line([-2, 3, 2.5, 5], "#b86e1c", 1.9); line([-3.4, -10, -3.4, 6], "rgba(255,255,255,.35)", 1.6);
}
export function steam(x, y, k, A, a = 0.5) {
  for (let i = 0; i < 3; i++) { const p = (A * 0.45 + i / 3) % 1, xx = x + (i - 1) * 16 * k; alpha(a * Math.sin(p * Math.PI), () => { g.beginPath(); g.moveTo(xx, y - p * 60 * k); g.bezierCurveTo(xx + 12 * k, y - (p * 60 + 12) * k, xx - 12 * k, y - (p * 60 + 26) * k, xx + 4 * k, y - (p * 60 + 40) * k); g.strokeStyle = C.white; g.lineWidth = 5 * k; g.stroke(); }); }
}
/** 튀김 한 접시 */
export function plate(x, y, k, A = 0, st = 1) {
  if (st) steam(x, y - 34 * k, k, A, 0.45 * st);
  at(x, y, k, 0, () => {
    ell(0, 17, 30, 5, "rgba(6,14,20,.25)");
    [[-19, -11, -0.5], [-6, -17, -0.16], [8, -17, 0.2], [21, -11, 0.52], [-11, -6, -0.28], [4, -8, 0.1], [16, -5, 0.34]].forEach(([px, py, r], i) => at(px, py, 0.86, r, () => fry(i)));
    shape("M-36 0H36Q32 15 22 16H-22Q-32 15 -36 0Z", C.cream, 2.6); line([-28, 6.5, 28, 6.5], C.or, 2.8);
  });
}
export function lantern(x, y, k, on = 1, A = 0) {
  if (on > 0) glow(x, y, 46 * k, 0.5 * on);
  at(x, y, k, Math.sin(A * 1.7) * 0.04, () => { line([0, -20, 0, -14], C.ink, 2.6); rr(-7, -16, 14, 5, 2, C.or, 2); ell(0, 0, 12.5, 12.5, tint("#6b5a3a", C.gold, on), 2.4); shape("M-8.2 -8.6Q-1.8 0 -8.2 8.6M8.2 -8.6Q1.8 0 8.2 8.6", null, 1.9, tint("#6b4038", C.red, on)); rr(-6, 11, 12, 4, 2, C.or, 2); });
}
/** 말풍선. p는 나타난 정도, tail은 꼬리 끝 */
export function bubble(s, x, y, { p = 1, tail, size = 50, kind = "white", A = 0 } = {}) {
  if (p <= 0.01) return;
  const ls = [].concat(s), w = Math.max(...ls.map((l) => textW(l, size))) + size * 1.15, h = size * (1.62 + (ls.length - 1) * 1.16), col = { white: C.white, ghost: "#eaf3f3", gold: C.gold, red: C.red }[kind], k = p < 1 ? E.back(p) : 1;
  g.save(); g.translate(tail ? mix(tail[0], x, 0.5) : x, tail ? mix(tail[1], y, 0.5) : y); g.scale(Math.max(0, k), Math.max(0, k)); g.rotate(Math.sin(A * 1.6) * 0.008); g.translate(tail ? -mix(tail[0], x, 0.5) : -x, tail ? -mix(tail[1], y, 0.5) : -y);
  const pth = new Path2D();
  pth.roundRect(x - w / 2, y - h / 2, w, h, Math.min(h * 0.42, size * 0.8));
  g.lineWidth = 9; g.strokeStyle = C.ink;
  let tp;
  if (tail) { const bx = clamp(tail[0], x - w / 2 + h * 0.6, x + w / 2 - h * 0.6), by = tail[1] > y ? y + h / 2 - 5 : y - h / 2 + 5; tp = new Path2D(); tp.moveTo(bx - 17, by); tp.quadraticCurveTo(bx - 4, (by + tail[1]) / 2, tail[0], tail[1]); tp.quadraticCurveTo(bx + 13, (by + tail[1]) / 2, bx + 19, by); g.stroke(tp); }
  g.stroke(pth); g.fillStyle = col; g.fill(pth); if (tp) g.fill(tp);
  ls.forEach((l, i) => txt(l, x, y + size * (0.05 + (i - (ls.length - 1) / 2) * 1.16), size, kind === "red" ? C.white : kind === "ghost" ? "#173642" : C.ink));
  g.restore();
}
export function tag(s, x, y, { p = 1, size = 34, on = true, stem = 0 } = {}) {
  if (p <= 0.01) return;
  const w = textW(s, size) + size * 0.9, h = size * 1.5;
  at(x, y, Math.max(0.001, E.back(clamp(p))), 0, () => { if (stem) line([0, 0, 0, stem], C.ink, 6); rr(-w / 2, -h / 2, w, h, h * 0.28, on ? C.gold : "#55656e", 5); txt(s, 0, size * 0.05, size, on ? C.ink : "#e6ecee"); });
}
export function burst(x, y, r0, r1, n, c, w, rot = 0, odd = 0.72) { g.beginPath(); for (let i = 0; i < n; i++) { const a = rot + (i / n) * TAU, k = i % 2 ? odd : 1; g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1 * k, y + Math.sin(a) * r1 * k); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
export function confetti(dt, n, x0, x1, y0, seed = 0) {
  if (dt <= 0) return;
  const cs = [C.gold, C.or, C.red, C.teal, C.cream, C.pur];
  for (let i = 0; i < n; i++) {
    const a = rnd(i + seed), b = rnd(i * 3.1 + seed), c = rnd(i * 7.7 + seed), life = dt - b * 0.5;
    if (life < 0) continue;
    const v = 760 + c * 620, x = mix(x0, x1, a) + (a - 0.5) * 380 * (1 - Math.exp(-life * 1.5)) + Math.sin(life * 3 + i) * 24, y = y0 - (v * (1 - Math.exp(-life * 2.1))) / 1.3 + 190 * life * life * 0.62 + 40 * life;
    if (y > 1300) continue;
    at(x, y, [Math.cos(life * (5 + c * 7) + i), 1], life * (b - 0.5) * 7 + i, () => { g.fillStyle = cs[i % 6]; if (i % 4 === 0) { g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); } else g.fillRect(-7, -11, 14, 22); });
  }
}
/** 초점으로 모이는 속도선 */
export function rays(x, y, r0, n, c, A, w = 0.02) {
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i < n; i++) { const s = Math.floor(A * 14) * 3.3 + i, a = ((i + rnd(s) * 0.8) / n) * TAU, r = r0 * (1 + rnd(s + 9) * 0.5), ww = w * (0.4 + rnd(s + 5)); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a - ww) * 2200, y + Math.sin(a - ww) * 2200); g.lineTo(x + Math.cos(a + ww) * 2200, y + Math.sin(a + ww) * 2200); g.closePath(); }
  g.fill();
}
