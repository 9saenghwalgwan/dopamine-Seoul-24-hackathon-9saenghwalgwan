// 1분 연출. render(t, A)는 시각 t의 그림을 그린다. 앞뒤 상태를 기억하지 않아 되감기와 건너뛰기가 정확하다.
import { g, C, SKIN, TAU, CAST, E, clamp, mix, seg, span, kf, blend, rnd, tint, at, alpha, shape, rr, circ, ell, line, poly, txt, glow, grad, POSE, head, person, walk, extra, ball, stick, mitt, bat, fry, plate, lantern, bubble, tag, burst, confetti, rays } from "./art.js";
import { V, cam, NM, poster, cover, zoomTo, field, stood, BOARD, board, kcard, stand, rail, phone, face, uiEvent, uiHit, uiPrize, grip, SHOPS, GY, shopFront, bulbs, alleyBack, alleyGround, shutter, room, lamps, table, iso, isoGround, isoTown, isoDome, plazaDome, plazaBall, nightSky, BLOCKS } from "./world.js";

import { forecast, system } from "./plan.js";

/** 8번 장면 도중 사장님이 예측을 보는 동안 골목 그림은 멈춘다. 장면 안의 시각은 이 멈춤을 뺀 값으로 적는다 */
export const HOLD = { at: 47.88, len: 2.8 };
export const inner = (t) => (t < HOLD.at ? t : Math.max(HOLD.at, t - HOLD.len));
export const END = 57 + HOLD.len;
/** 열 번째 삼진의 시각: 화면 시작, 공을 놓는 때, 글러브에 꽂히는 때, 방망이가 도는 동안. 소리도 이 값을 쓴다 */
export const PITCH = { at: 17.6, out: 18.02, hit: 18.36, swing: [18.16, 18.56] };
/** 승리의 여운: 이긴 순간, 아쉬워지는 때, 폰을 보는 때, 가기로 하는 때, 골목으로 넘어가는 때 */
export const AFTER = { at: 23, sad: 24, look: 24.95, go: 25.95, end: 26.5 };
export const CHAPTERS = [[0, "관중석에서 폰을 본다"], [4, "폰 화면 속으로"], [10, "삼진 9개, 하나 남았다"], [PITCH.at, "열 번째 삼진, 그리고 승리"], [AFTER.end, "유니폼 골목"], [29, "뒤풀이"], [35, "열자니 겁난다"], [43, "골목에 불 켜기"], [50 + HOLD.len, "QR로 인증"]];
const flash = (a, c = "#fff8e0") => { if (a > 0.003) { g.save(); g.globalAlpha = Math.min(1, a); cover(c); g.restore(); } };
const vig = (a) => { g.save(); const r = g.createRadialGradient(800, 450, 380, 800, 450, 1080); r.addColorStop(0, "rgba(4,10,16,0)"); r.addColorStop(1, `rgba(4,10,16,${a})`); g.fillStyle = r; g.fillRect(V.L - 60, V.T - 60, V.R - V.L + 120, V.B - V.T + 120); g.restore(); };
const shake = (t, t0, d, k) => { const p = clamp((t - t0) / d); return p <= 0 || p >= 1 ? [0, 0] : [(rnd(Math.floor(t * 40)) - 0.5) * k * (1 - p), (rnd(Math.floor(t * 40) + 7) - 0.5) * k * (1 - p)]; };
/** 세로 화면처럼 좁을 때는 조금 물러나 양옆이 잘리지 않게 한다 */
const tall = (wide, narrow) => (V.R - V.L < 1080 ? narrow : wide);
const beat = (t, bpm) => Math.max(0, Math.sin(t * (bpm / 60) * Math.PI)) ** 2;
const heart = (t, marks) => marks.reduce((m, b) => { const d = t - b; return d < 0 ? m : Math.max(m, Math.exp(-d * 9), d > 0.17 ? 0.7 * Math.exp(-(d - 0.17) * 10) : 0); }, 0);

/* ===== 1·2. 관중석에서 폰 속으로 (0~10) ===== */
const PX = 800, PY = 612, PK = 0.29, PR = 0.07;
function s12(t, A) {
  const p = seg(t, 2.7, 4.3), q = seg(t, 9.25, 10, E.in), near = p * (1 - q);
  const wide = [800 + Math.sin(t * 0.5) * 8, 452 - t * 3, 1.02 + t * 0.012], zt = Math.sin(t) * 0.03;
  // 가로 화면은 자막 위로 폰이 통째로 보이게, 세로 화면은 자막이 그림 밖에 있으니 크게
  const tight = V.B - V.T > 1100 ? [PX + Math.sin(PR) * 8, PY - 5.8, 4.72 + zt] : [PX - 1, PY + 15.9, 3.54 + zt];
  const [x, y, z] = zoomTo(p * (1 - q * 0.75), wide, tight);
  cam(x, y - q * 320, z, -PR * near, () => {
    field(A, { en: 0.75 });
    board(...BOARD, { inn: "1회초", k: 1, b: 1, s: t > 1.95 ? 2 : 1, o: 1 });
    // 멀리서 던지고 치는 선수
    const th = seg(t, 1.35, 1.75), sw = seg(t, 1.85, 2.05);
    const on = (q, o2) => person({ ...q, shadow: 0.7, ...o2 }), mate = { ...CAST.pitcher, num: "7", name: "" }, M = stood(0, 18.6), H = stood(-1.3, 0.1);
    // 수비: 3루수, 유격수, 2루수, 좌익수, 중견수, 1루수
    for (const [k, [x, y]] of [[-20, 25], [-11, 37], [4, 47], [-48, 82], [-4, 104], [18, 31]].entries()) on(stood(x, y), { who: mate, A: A + k, flip: k !== 5, back: k === 5, turn: 0.8, fl: [-10, -2], fr: [10, -2], hop: -4, hl: [-12, -32], hr: [13, -32], il: mitt(), face: "smile" });
    on(stood(-2.6, -3.6), { who: UMP, A, turn: 0.8, hl: [-12, -32], hr: [12, -32] });
    on(stood(0.2, -1.9, 0.95), { who: "catcher", A, hop: -9, fl: [-13, -1], fr: [13, -1], hl: [-8, -36], hr: [22, -44], turn: 0.9, ir: () => ell(2, -1, 9, 10, "#8a4a24", 2.4), arms: "front" });
    on(M, { who: "pitcher", A, flip: true, hr: kf(t, [[1.2, [8, -54]], [1.42, [-14, -84]], [1.7, [30, -66]], [2, [18, -30]]]), hl: [-14, -44], il: mitt(false, true), turn: 0.9, arms: "front" });
    on(H, { who: "batter", A, hr: mixA([-14, -74], [24, -50], sw), hl: mixA([-18, -70], [20, -48], sw), ir: bat, rr: mix(-0.5, 2.2, sw), arms: "front", turn: 0.8 });
    if (t > 1.6 && t < 1.95) { const b = seg(t, 1.6, 1.95, E.lin); ball(mix(M.x - 30, H.x + 12, b), mix(M.y - 62, H.y - 44, b), 6.5); }
    const dim = near * 0.62;
    // 앞줄 손님 (뒷모습)
    const b = beat(A, 126);
    person({ who: "beard", x: 372, y: 1075, s: 4.1, A, back: true, hl: [-25, -66 - b * 14], hr: [24, -70 - b * 14], il: stick(), ir: stick(), rl: 0.35 - b * 0.5, rr: -0.35 + b * 0.5, shadow: 0 });
    person({ who: extra(0), x: 150, y: 1090, s: 4.2, A, back: true, hl: [-22, -60 - b * 16], hr: [22, -60 - b * 16], shadow: 0 });
    person({ who: "freckle", x: 1212, y: 1080, s: 4.05, A: A + 2, back: true, hl: [-22, -62 - b * 14], hr: [24, -66 - b * 14], il: stick(C.cream), ir: stick(C.cream), rl: 0.4 - b * 0.5, rr: -0.4 + b * 0.5, shadow: 0 });
    person({ who: "fairy", x: 1440, y: 1078, s: 4.1, A, back: true, hl: [-24, -84 - b * 8], hr: [24, -84 - b * 8], wind: Math.sin(A * 5) * 2, shadow: 0 });
    person({ who: "glasses", x: 1005, y: 1092, s: 4.75, A, back: true, tilt: -0.14 * seg(t, 1.9, 2.5), hl: [-20, -30], hr: [20, -30], shadow: 0 });
    person({ who: "curl", x: 618, y: 1090, s: 4.75, A, back: true, tilt: 0.12 * seg(t, 1.4, 2), hl: [-20, -30], hr: [20, -30], shadow: 0 });
    if (dim > 0) { g.save(); g.globalAlpha = dim; g.fillStyle = "#08131c"; g.fillRect(x - 900, y - 900, 1800, 1800); g.restore(); for (let i = 0; i < 16; i++) circ(x + (rnd(i) - 0.5) * 430 + Math.sin(A * 0.6 + i) * 4, y + (rnd(i + 30) - 0.5) * 250, 3 + rnd(i + 60) * 7, [C.gold, C.or, C.teal, C.cream][i % 4] + "2b"); }
    // 앞줄 의자 등받이(세로로 긴 화면에서만 보인다)
    for (let i = -2; i < 12; i++) rr(i * 170 - 40, 968 + (i % 2) * 4, 158, 420, 34, "#27506a", 9);
    // 폰을 든 손
    const lift = seg(t, 0.5, 1.5, E.back), py = PY + (1 - lift) * 420 + Math.sin(A * 1.7) * 1.6 * (1 - near) + q * 60;
    if (lift < 1.3) { g.beginPath(); g.moveTo(696, 862); g.quadraticCurveTo(770, 880, PX - 4, py + 130); g.strokeStyle = C.ink; g.lineWidth = 50; g.stroke(); g.strokeStyle = C.or; g.lineWidth = 34; g.stroke(); }
    glow(PX, py, 240, 0.4 * lift * (1 - near * 0.7), C.gold);
    grip(PX, py, PK, PR, SKIN[0], C.or, true);
    const tap = span(t, 6.4, 6.77, 0.14, 0.2), done = seg(t, 6.6, 6.8);
    phone(PX, py, PK, PR, () => uiEvent({ A, l0: seg(t, 3.4, 3.75, E.lin), l1: seg(t, 4.5, 4.95, E.lin), l2: seg(t, 5.5, 5.85, E.lin), pulse: span(t, 4.95, 5.5, 0.15, 0.15) * (0.6 + 0.4 * Math.sin(t * 9)), press: tap, done, count: Math.round(mix(14, 17, seg(t, 6.95, 8.5, E.lin))), faces: [seg(t, 7.05, 7.45, E.lin), seg(t, 7.55, 7.95, E.lin), seg(t, 8.05, 8.45, E.lin)], mood: t > 8.65 ? "grin" : "smile" }));
    grip(PX, py, PK, PR, SKIN[0], C.or, false);
    // 응모하기를 누르는 손가락
    const f = span(t, 5.7, 7.5, 0.7, 0.6);
    if (f > 0.01) at(PX, py, PK, PR, () => {
      const fx = mix(330, 62, f), fy = mix(560, 190, f) - tap * 12 + 14;
      if (done > 0 && t < 7.3) { const rp = seg(t, 6.6, 7.25, E.out); circ(0, 165, 40 + rp * 260, null, 12 * (1 - rp), C.gold); burst(20, 165, 70 + rp * 60, 110 + rp * 130, 12, C.gold, 9 * (1 - rp)); }
      g.save(); g.lineCap = "round"; line([fx, fy, fx + 330, fy + 330], C.ink, 92); line([fx, fy, fx + 330, fy + 330], SKIN[0], 70); line([fx + 190, fy + 190, fx + 600, fy + 600], C.ink, 138); line([fx + 200, fy + 200, fx + 600, fy + 600], C.or, 114); ell(fx - 3, fy - 3, 18, 24, "#fbe3cb", 4, "#d9a67c", -0.78); g.restore();
    });
    bubble(`오늘 ${NM.ace} 삼진 10개 나오려나?`, tall(470, 704), 288, { p: clamp((t - 0.35) / 0.4) * (1 - seg(t, 2.9, 3.2)), tail: [544, 652], size: tall(58, 46), A });
  });
  vig(0.45);
  flash(seg(t, 9.8, 10, E.in), "#0b1822");
}
const mixA = (a, b, p) => a.map((v, i) => mix(v, b[i], p));

/* ===== 3. 삼진 9개, 하나 남았다 (10~18) ===== */
const HERO = [["freckle", 452], ["curl", 630], ["glasses", 806], ["beard", 982], ["fairy", 1160]];
function fans(t, A, mode) {
  for (const [i, [who, x]] of HERO.entries()) {
    const b = beat(A + i * 0.05, 126), base = { who, x, y: 812, s: 3.75, A: A + i * 0.7, shadow: 0, turn: (x < 800 ? 1 : -1) * 0.35 };
    if (mode === "drum") person({ ...base, hl: [-19, -60 - b * 18], hr: [19, -60 - b * 18], il: stick(i % 2 ? C.gold : C.cream), ir: stick(i % 2 ? C.gold : C.cream), rl: 0.5 - b * 0.7, rr: -0.5 + b * 0.7, arms: "front", face: i % 2 ? "wow" : "talk", up: b * 3 });
    if (mode === "clasp") person({ ...base, ...POSE.clasp, face: ["tense", "closed", "tense", "closed", "shock"][i], dx: Math.sin(A * 24 + i) * 0.35, sweat: 1 });
    if (mode === "foul") { const p = seg(t, 14.95 + i * 0.05, 15.3 + i * 0.05, E.back); person({ ...base, ...blend({ ...POSE.clasp }, POSE.head, clamp(p)), face: p > 0.4 ? "aww" : "tense", arms: "top", sq: 0.05 * Math.sin(p * Math.PI), lean: Math.sin(A * 3 + i) * 0.03 }); }
    if (mode === "jump") { const u = Math.abs(Math.sin((t - 19 + i * 0.09) * 6.6)), p = seg(t, 19 + i * 0.04, 19.25 + i * 0.04, E.back); person({ ...base, ...blend(POSE.clasp, POSE.cheer, clamp(p)), up: u * 24 * p, sq: (0.5 - u) * 0.07, face: i % 2 ? "happy" : "wow", il: t > 19.3 ? stick(i % 2 ? C.gold : C.cream) : null, ir: t > 19.3 ? stick(i % 2 ? C.gold : C.cream) : null, rl: -0.3 + Math.sin(A * 14) * 0.2, rr: 0.3 - Math.sin(A * 14) * 0.2, lift: 1 - u, wind: Math.cos(t * 13) * 4, lean: Math.sin(t * 6 + i * 2) * 0.05 }); }
  }
}
function cards(t, A, n, o = {}) {
  for (let i = 0; i < 10; i++) {
    const x = 366 + i * 87.5, y = 668, gold = o.gold ? o.gold(i) : 0, hop = o.hop ? o.hop(i) : 0;
    if (i < n) kcard(x, y - hop, 78, 98, { gold, glow: gold * 0.35, flip: i === 9 && o.flip !== undefined ? o.flip : undefined });
    else kcard(x, y, 78, 98, { blank: true, blink: 0.35 + 0.65 * beat(A, 100), glow: 0.5 * beat(A, 100) });
  }
}
/* 투수 뒤에서 홈을 본 야구장. 실제 치수(m)를 원근으로 옮긴다. 홈이 (0, 0), 투수판이 (0, 18.4) */
const pv = (x, y, z = 0) => { const d = 31.9 - y; return [1148 - (7934 + 3525 * x) / d, 294 + (3525 * (2.34 - z)) / d, d]; };
const pvp = (ps, close = true) => { const p = new Path2D(); ps.forEach((q, i) => { const [x, y] = pv(...q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); if (close) p.closePath(); return p; };
const pring = (x, y, r) => pvp(Array.from({ length: 48 }, (_, i) => [x + Math.cos((i / 48) * TAU) * r, y + Math.sin((i / 48) * TAU) * r]));
const BACK = (() => { const k = [[-44, 24], [-36, 12], [-26, -1], [-14, -13], [0, -18], [14, -13], [26, -1], [36, 12], [44, 24]], out = []; for (let i = 0; i < k.length - 1; i++) { const p = [k[Math.max(0, i - 1)], k[i], k[i + 1], k[Math.min(k.length - 1, i + 2)]]; for (let u = 0; u < 1; u += 0.1) out.push([0, 1].map((a) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * u + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * u * u + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * u ** 3))); } return out.map(([x, y]) => { const l = Math.hypot(x, y - 26); return { x, y, nx: x / l, ny: (y - 26) / l }; }); })();
const bo = (w, d, z) => [w.x + w.nx * d, w.y + w.ny * d, z], bband = (a, z0, b, z1) => pvp([...BACK.map((w) => bo(w, a, z0)), ...[...BACK].reverse().map((w) => bo(w, b, z1))]);
const HOMEV = {
  seats: bband(0.4, 1.3, 14, 9.6), wall: bband(0, 0, 0, 1.3), rim: pvp(BACK.map((w) => bo(w, 0, 1.3)), false), track: bband(-4.2, 0, 0, 0),
  ground: pvp([...BACK.map((w) => [w.x, w.y]), [60, 30.4], [-60, 30.4]]), home: pring(0, 0.3, 4.2), hill: pring(0, 18, 2.9), rubber: pvp([[-0.32, 18.35], [0.32, 18.35], [0.32, 18.52], [-0.32, 18.52]]),
  paths: [1, -1].map((s) => pvp([[s * 2, 0.6], [s * 25, 23.6], [s * 23.4, 25.2], [s * 0.6, 2]])), chalk: [1, -1].map((s) => pvp([[s * 1.5, 1.5], [s * 27, 27]], false)),
  box: [1, -1].map((s) => pvp([[s * 0.45, -0.95], [s * 1.7, -0.95], [s * 1.7, 0.95], [s * 0.45, 0.95]])), plate: pvp([[-0.3, 0.28], [0.3, 0.28], [0.3, 0], [0, -0.3], [-0.3, 0]]),
  mow: Array.from({ length: 8 }, (_, i) => pvp([[-60, -14 + i * 5.4], [60, -14 + i * 5.4], [60, -11.3 + i * 5.4], [-60, -11.3 + i * 5.4]])), dug: [1, -1].map((s) => pvp([[s * 15, -12.2, 0.15], [s * 25, -2, 0.15], [s * 25, -2, 1.1], [s * 15, -12.2, 1.1]])),
};
const homeFans = (() => { const out = []; BACK.forEach((w, i) => { const n = BACK[i + 1]; if (!n) return; const len = Math.hypot(n.x - w.x, n.y - w.y), m = Math.max(1, Math.round(len / 0.95)); for (let j = 9; j >= 0; j--) for (let u = 0; u < m; u++) { const k = rnd(i * 37 + u * 11 + j * 5), f = (u + 0.5 * (j % 2) + (k - 0.5) * 0.5) / m, v = { x: mix(w.x, n.x, f), y: mix(w.y, n.y, f), nx: w.nx, ny: w.ny }, [x, y, d] = pv(...bo(v, 1.4 + j * 1.15, 2 + j * 0.74)); if (d < 14 || x < -220 || x > 1820 || y < -140) continue; const e = extra(Math.floor(k * 60)); out.push({ x, y, r: 990 / d, k, j, b: tint(e.c, "#0e1c27", 0.42), s: tint(SKIN[Math.floor(rnd(k * 900) * 3)], "#0e1c27", 0.38), h: tint(e.c, "#0e1c27", 0.24) }); } }); return out.sort((a, b) => b.j - a.j); })();
function mound(t, A, o = {}) {
  cover(grad(0, -200, 0, 460, [[0, "#0a141d"], [1, "#1c3341"]]));
  g.fillStyle = "#172a36"; g.fill(HOMEV.seats);
  const en = o.en ?? 0.4; for (const p of homeFans) { const y = p.y - Math.max(0, Math.sin(A * 6 + p.k * 30)) * p.r * 0.6 * en; g.beginPath(); g.ellipse(p.x, y + p.r * 2.1, p.r * 1.35, p.r * 1.5, 0, 0, TAU); g.fillStyle = p.b; g.fill(); g.beginPath(); g.arc(p.x, y, p.r, 0, TAU); g.fillStyle = p.s; g.fill(); g.beginPath(); g.arc(p.x, y - p.r * 0.12, p.r * 1.05, Math.PI, 0); g.fillStyle = p.h; g.fill(); }
  // 그물과 기둥
  g.lineWidth = 1.6; g.strokeStyle = "rgba(225,240,245,.13)"; g.beginPath(); for (let x = -600; x < 2300; x += 34) { g.moveTo(x, -300); g.lineTo(x, 372); } for (let y = -290; y < 372; y += 34) { g.moveTo(-600, y); g.lineTo(2300, y); } g.stroke(); for (const x of [505, 1235]) line([x, -300, x, 440], "#0d1b25", 9);
  // 그라운드
  g.fillStyle = grad(0, 440, 0, 1000, [[0, "#3f8c56"], [1, "#2f7446"]]); g.fill(HOMEV.ground); g.fillRect(-600, 905, 2900, 500);
  g.save(); g.clip(HOMEV.ground); g.fillStyle = "rgba(255,255,255,.06)"; for (const m of HOMEV.mow) g.fill(m); g.restore();
  g.fillStyle = "#a9683f"; g.fill(HOMEV.track); g.fillStyle = "#bd7d4b"; for (const p of HOMEV.paths) g.fill(p); g.fill(HOMEV.home); g.fillStyle = "#c58652"; g.fill(HOMEV.hill);
  g.fillStyle = "#1f2f57"; g.fill(HOMEV.wall); g.fillStyle = "#0a151d"; for (const p of HOMEV.dug) g.fill(p); g.strokeStyle = C.gold; g.lineWidth = 7; g.stroke(HOMEV.rim);
  g.strokeStyle = "rgba(255,255,255,.92)"; g.lineWidth = 8; for (const p of HOMEV.chalk) g.stroke(p); g.lineWidth = 3.4; for (const p of HOMEV.box) g.stroke(p); g.fillStyle = C.white; g.fill(HOMEV.plate); g.fill(HOMEV.rubber);
}
const UMP = { c: "#1b2229", skin: 1, kit: "c", num: "", hair: "#1f1a1c", pants: "#4a525a", helmet: true, mask: true, seed: 31 };
/** 포수 뒤가 아니라 투수 뒤에서 본 승부 */
function duel(t, A, o) {
  mound(t, A, o);
  person({ who: UMP, x: 858, y: 520, s: 1.78, A, hop: -6, hl: [-13, -34], hr: [13, -34], turn: 0, face: "closed", shadow: 0.6 }); // 심판
  person({ who: "catcher", x: 872, y: 548, s: 1.75, A, hop: -9, fl: [-13, -1], fr: [13, -1], hl: [-14, -34], hr: [-2, -46], turn: 0, ir: () => ell(0, -2, 9, 10, "#8a4a24", 2.4), arms: "front", face: "closed" });
  const bs = o.swing || 0;
  person({ who: "batter", x: 976, y: 560, s: 2.15, A, flip: true, turn: 0.95, fl: [-11, -2], fr: [12, -2], hl: mixA([-15, -70], [24, -54], bs), hr: mixA([-10, -74], [27, -56], bs), ir: bat, rr: mix(-0.55 + Math.sin(A * 7) * 0.08, 2.3, bs), arms: "front", lean: bs * 0.08, face: "tense" });
  ell(742, 872, 17, 8, "#f4f1e6", 3.4); ell(738, 867, 8, 5, "#fffdf6"); // 로진백
  person({ who: "pitcher", x: 560, y: 905, s: 4.7, A, back: true, il: mitt(false, true), ...o.pose });
}
const WIND = [[0, { hl: [-3, -44], hr: [4, -44] }], [0.35, { hl: [-4, -62], hr: [4, -60], fl: [-12, -26], up: 2, lean: -0.05 }], [0.7, { hl: [-30, -62], hr: [26, -60], fl: [-22, -8], lean: 0.08 }], [0.9, { hl: [-22, -40], hr: [26, -92], fl: [-18, -2], lean: -0.06 }], [1, { hl: [-16, -36], hr: [-8, -78], fl: [-18, -2], lean: -0.2 }], [1.25, { hl: [-18, -34], hr: [-18, -34], fl: [-17, -2], fr: [12, -10], lean: -0.24 }]];
const wind = (p) => kf(p, WIND.map(([a, b]) => [a, b, E.sine]));
function panel(i, n, pts, f) { g.save(); g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.save(); g.clip(); f(); g.restore(); g.strokeStyle = C.ink; g.lineWidth = 16; g.stroke(); g.restore(); }
function s3(t, A) {
  if (t < 11.35) { // 전광판이 1회에서 7회로
    const r = seg(t, 10.2, 11, E.out), z = 2.28 + (t - 10) * 0.11, cy = 178;
    cam(1055, cy + (1 - seg(t, 10, 10.35, E.out)) * 118, z, 0, () => { field(A, { en: 0.8 }); board(...BOARD, { inn: ["1회초", "2회초", "3회초", "4회초", "5회초", "6회초", "7회초"][Math.min(6, Math.floor(r * 6.99))], k: mix(1, 9, r), o: 2, hit: 0 }); });
    if (t > 10.95) { const p = seg(t, 10.95, 11.3, E.out); cam(1055, cy, z, 0, () => circ(1047, 186, 27 + p * 118, null, 6.4 * (1 - p), "#ff8a4c")); }
  } else if (t < 12.65) { // 관중석, 아홉 장과 빈칸
    const p = seg(t, 11.35, 12.5, E.io), [x, y, z] = zoomTo(p, [740, 520, 1.12], [1010, 600, 1.55]);
    cam(x, y, z, 0.012 * Math.sin(A), () => { stand(A, 0.8); fans(t, A, "drum"); rail(); cards(t, A, 9); });
  } else if (t < 14.9) { // 풀카운트, 그리고 파울
    const L = [12.8, 13.0, 13.2, 13.4, 13.6], on = L.map((v) => seg(t, v, v + 0.08, E.out)), pitch = clamp((t - 13.62) / 0.78 * 1.05, 0, 1.25), fly = seg(t, 14.42, 14.62, E.lin), crack = t - 14.62, sw = seg(t, 14.5, 14.66);
    const [dx, dy] = shake(t, 14.62, 0.3, 26), z = 1.03 + seg(t, 12.65, 14.4, E.lin) * 0.1;
    cam(800 + dx, 462 + dy, z, 0, () => {
      duel(t, A, { swing: sw, pose: wind(pitch), en: 0.35 });
      if (t > 14.36 && crack < 0) { const bx = mix(640, 918, fly), by = mix(470, 468, fly) - Math.sin(fly * Math.PI) * 16; line([mix(640, 918, Math.max(0, fly - 0.3)), by + 4, bx, by], "rgba(255,255,255,.5)", 8); ball(bx, by, mix(15, 8, fly), A * 30); }
      if (crack >= 0) { const p = clamp(crack / 0.5); burst(930, 462, 20 + p * 40, 60 + p * 90, 9, C.gold, 10 * (1 - p)); ball(930 + p * 560, 462 - p * 900, 8 + p * 40, A * 20); }
      // 피치클록: 던지는 동작에 들어가면 멈춘다
      { const c = Math.ceil(8 - Math.min(t, 13.7) + 12.65); rr(262, 375, 104, 66, 8, "#0a1219", 5); txt(String(c), 314, 411, 52, "#ffb02e"); }
      // 볼 카운트
      at(800, 176, 1 + 0.02 * Math.sin(A * 3), 0, () => { rr(-190, -92, 380, 184, 22, "#0b1822ee", 7); [["B", 3, "#59c26b", [0, 2, 4]], ["S", 2, C.gold, [1, 3]], ["O", 2, "#ff6a55", null]].forEach(([l, n, c, idx], j) => { const y = -54 + j * 54; txt(l, -140, y + 2, 46, "#dfeaec"); for (let i = 0; i < n; i++) { const v = idx ? on[idx[i]] : 1, pop = idx ? 1 + 0.6 * span(t, L[idx[i]], L[idx[i]] + 0.22, 0.05, 0.17) : 1; if (v) glow(-78 + i * 54, y, 52, 0.6 * v, c); circ(-78 + i * 54, y, 18 * pop, tint("#1a2b36", c, v), 4); } }); if (t > 13.62) tag("풀카운트", 96, 26, { p: (t - 13.62) / 0.25, size: 38 }); });
    });
  } else if (t < 16) { // 아아…
    const p = seg(t, 14.9, 16, E.lin);
    cam(800, 540, tall(1.16, 0.96) + p * 0.05, -0.02, () => { stand(A, 0.12, 0.36); fans(t, A, "foul"); rail(); cards(t, A, 9); });
    bubble("아아…", 1040, 190, { p: clamp((t - 15.1) / 0.25) * (1 - seg(t, 15.8, 16)), size: 66, tail: [990, 300], kind: "ghost", A });
  } else { // 심장 소리와 세 칸
    const M = [16.1, 16.65, 17.2], h = heart(t, [...M, 17.6]);
    cover("#070d13");
    const W0 = V.L - 40, W1 = V.R + 40, T0 = V.T - 20, B0 = V.B + 20, H = (B0 - T0) / 3, sl = 46;
    const row = (i, f, bg) => { const p = seg(t, M[i] - 0.06, M[i] + 0.16, E.out); if (p <= 0) return; const off = (1 - p) * (i % 2 ? 1 : -1) * (W1 - W0), y0 = T0 + i * H, y1 = y0 + H; g.save(); g.translate(off, 0); panel(i, 3, [[W0, y0 + (i ? sl : 0)], [W1, y0 - (i ? sl : 0)], [W1, y1 - (i < 2 ? sl : 0)], [W0, y1 + (i < 2 ? sl : 0)]], () => { g.fillStyle = bg; g.fillRect(W0 - 50, y0 - 60, W1 - W0 + 100, H + 120); for (let k = 0; k < 16; k++) { const yy = y0 - 30 + rnd(k + i * 20) * (H + 60), xx = W0 + ((rnd(k + 4) * 2400 + A * (300 + k * 40) * (i % 2 ? -1 : 1)) % 2400 + 2400) % 2400 - 400; line([xx, yy, xx + 220 + k * 16, yy], "rgba(255,255,255,.07)", 5 + (k % 3) * 4); } f(y0 + H / 2); }); g.restore(); };
    const zz = 1 + h * 0.035 + (t - 16) * 0.03;
    row(0, (cy) => { person({ who: "pitcher", x: 640, y: cy + 71.5 * 5.3 * zz, s: 5.3 * zz, A: 1, shadow: 0, turn: 0.55, face: "glare", sweat: 1, hl: [15, -45], hr: [7, -41], il: mitt(true, true), ml: "top", mr: "front" }); }, "#b98a3a");
    row(1, (cy) => { person({ who: "batter", x: 960, y: cy + 71 * 5.3 * zz, s: 5.3 * zz, A: 1, shadow: 0, turn: -0.6, face: "tense", sweat: 1, hl: [17, -51], hr: [20, -56], ir: bat, rr: 0.62 + h * 0.05, arms: "front" }); }, "#2c4150");
    row(2, (cy) => HERO.forEach(([who], i) => at(800 + (i - 2) * 182, cy + 30 + Math.sin(A * 26 + i) * 1.4, 4.1 * zz, 0, () => { g.translate(0, 74); head(CAST[who], { A: 1 + i, face: ["tense", "closed", "shock", "closed", "tense"][i], turn: (2 - i) * 0.25, sweat: i % 2 }); })), "#12505c");
    vig(0.35 + h * 0.5);
  }
}

/* ===== 4. 열 번째 삼진! (17.6~23) ===== */
/** 중계 화면처럼 투수 뒤에서 본다. 공은 실제 거리(18.4m)를 원근으로 옮겨 멀어질수록 작아지고 느려 보인다 */
function strike(t, A) {
  const { at: T0, out, hit, swing } = PITCH, thr = kf(t, [[T0, 0.3], [T0 + 0.2, 0.62, E.sine], [out - 0.06, 0.92, E.in], [out, 1, E.lin], [out + 0.16, 1.25, E.out]]);
  const u = clamp((t - out) / (hit - out)), sw = seg(t, ...swing, E.io), done = t - hit, [dx, dy] = shake(t, hit, 0.26, 20);
  const fly = (v) => { const p = (1 / 13.9 - 1 / (13.9 + 18.1 * v)) / (1 / 13.9 - 1 / 32); return [mix(tall(676, 656), 866, p), mix(tall(584, 600), 489, p) - Math.sin(v * Math.PI) * 12, mix(19, 8.5, p)]; };
  const push = seg(t, T0, 18.78, E.lin) * 0.05;
  cam(tall(892, 792) + dx, tall(566, 590) + dy, tall(1.5, 1.14) + push, 0, () => {
    mound(t, A, { en: done > 0 ? 1.4 : 0.25 });
    const call = seg(t, hit + 0.1, hit + 0.24, E.back);
    person({ who: UMP, x: 846, y: 516, s: 2, A, hop: -6 * (1 - call), hl: mixA([-13, -34], [-25, -86], call), hr: mixA([13, -34], [17, -40], call), turn: 0, face: call > 0.5 ? "wow" : "closed", shadow: 0.6 });
    person({ who: "catcher", x: 866, y: 548, s: 2, A, hop: -9, fl: [-13, -1], fr: [13, -1], hl: [-14, -32], hr: [0, -38], turn: 0, ir: () => { ell(0, -2, 10, 11, "#8a4a24", 2.4); if (done >= 0) ball(0, -2, 5, 0.5); }, arms: "front", face: done > 0 ? "grin" : "closed", dx: done > 0 ? 2.4 * Math.exp(-done * 14) * Math.sin(done * 60) : 0 });
    // 큰 스윙: 방망이가 공 위를 지나 몸을 한 바퀴 감는다
    const bx = 992, by = 566, bs = 2.65, after = seg(t, swing[1] - 0.12, swing[1] + 0.14, E.out), load = seg(t, T0 + 0.1, swing[0], E.sine);
    const hands = [[0, [-11, -70]], [0.22, [-2, -58]], [0.45, [25, -52]], [0.7, [4, -44]], [1, [-18, -70]]];
    const front = sw > 0.12 && sw < 0.9, grip2 = hands.map(([p, h]) => [p, h, E.lin]), turnAt = (q) => mix(-0.6 - load * 0.25, 5.35, q);
    // 방망이 길이: 뒤로 눕힐 때는 짧게, 카메라 쪽으로 돌아 나올 때는 길게 보인다
    const len = (q) => kf(q, [[0, 1], [0.24, 0.78], [0.4, 1.12], [0.6, 1.3], [0.85, 1.05], [1, 1]]), onBat = (q, d) => { const h = kf(q, grip2), r = turnAt(q), l = d * len(q); return [bx - (h[0] + Math.sin(r) * l) * bs, by + (h[1] - Math.cos(r) * l) * bs]; };
    const trail = sw > 0.14 ? 1 - seg(t, swing[1] - 0.08, swing[1] + 0.08) : 0;
    const sweep = (q0, d0, d1, c) => { const n = 18, q = Array.from({ length: n + 1 }, (_, m) => mix(q0, sw, m / n)); g.beginPath(); q.forEach((v) => g.lineTo(...onBat(v, d1))); q.reverse().forEach((v, m) => g.lineTo(...onBat(v, mix(d0, d1, m / n)))); g.closePath(); g.fillStyle = c; g.fill(); };
    if (trail > 0) alpha(trail, () => { sweep(Math.max(0.12, sw - 0.42), 22, 58, "rgba(255,250,230,.34)"); sweep(Math.max(0.12, sw - 0.28), 40, 58, "rgba(255,255,255,.72)"); });
    person({ who: "batter", x: bx, y: by, s: bs, A, flip: true, turn: mix(0.95, -0.75, after), fl: mixA([-11, -2], [-15, -2], sw), fr: kf(sw, [[0, [12 + load * 3, -2 - Math.sin(load * Math.PI) * 9]], [0.3, [19, -2]], [1, [15, -2]]]), hl: kf(sw, hands.map(([p, [x, y]]) => [p, [x - 3, y + 3], E.lin])), hr: kf(sw, grip2), ir: () => { g.scale(1, len(sw)); bat(); }, rr: turnAt(sw), arms: front ? "top" : "front", lean: -0.05 * load * (1 - sw) + 0.2 * Math.sin(sw * Math.PI * 0.8) - after * 0.12, hop: -4 * Math.sin(sw * Math.PI), face: after > 0.4 ? "dizzy" : "tense" });
    ell(742, 876, 14, 7, "#f4f1e6", 3);
    // 공은 투수 앞으로 날아가므로 투수보다 먼저 그린다
    if (t >= out && done < 0) { const [x, y, r] = fly(u), ps = Array.from({ length: 9 }, (_, i) => fly(Math.max(0, u - i * 0.055))); glow(x, y, r * 4.5, 0.55, "#fff6d8"); g.beginPath(); ps.forEach(([px, py, pr], i) => g.lineTo(px, py - pr * 0.8 * (1 - i / 9))); [...ps].reverse().forEach(([px, py, pr], i) => g.lineTo(px, py + pr * 0.8 * (i / 8))); g.closePath(); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(); ball(x, y, r, A * 30); }
    person({ who: "pitcher", x: tall(640, 624), y: tall(918, 896), s: tall(4.1, 3.6), A, back: true, il: mitt(false, true), ...(t < out ? { ir: () => ball(1, -6, 5.4) } : {}), ...wind(thr) });
    if (done >= 0) { const p = clamp(done / 0.26); burst(866, 490, 26 + p * 22, 52 + p * 62, 12, C.gold, 9 * (1 - p)); at(738, 432, [1, 1], -0.12, () => txt("팡!", 0, 0, 92 * E.back(clamp(done / 0.1)), C.red, { sw: 15, st: C.white })); }
  });
  // 중계 화면의 기록 칸. 공이 꽂히면 9가 10이 된다
  const won = done > 0.06, pop = 1 + 0.5 * span(t, hit + 0.06, hit + 0.3, 0.06, 0.18);
  at(tall(V.L + 46, V.T < -150 ? 600 : V.L + 24), tall(V.T + 40, V.T + (V.T > -50 ? 24 : 122)), 1, 0, () => {
    rr(0, 0, 400, 112, 16, "#0b1822ee", 6); rr(0, 0, 116, 112, [16, 0, 0, 16], C.gold, 6); txt("7회초", 58, 58, 38, C.ink);
    txt("안우진 삼진", 136, 35, 31, C.white, { al: "left" }); at(346, 36, pop, 0, () => txt(won ? "10" : "9", 0, 0, 42, won ? C.gold : C.white));
    [["B", 3, 3, "#59c26b"], ["S", 2, won ? 3 : 2, C.gold], ["O", 2, 2, "#ff6a55"]].reduce((x, [l, n, m, c]) => { txt(l, x, 81, 25, "#dfeaec"); for (let i = 0; i < n; i++) circ(x + 22 + i * 21, 79, 8, c, 2.4); return x + 30 + n * 21 + 8; }, 146);
  });
  flash(0.08 * (1 - seg(t, hit, hit + 0.1)) * (done > 0 ? 1 : 0), "#fff");
}
function s4(t, A) {
  if (t < 18.78) { strike(t, A);
  } else if (t < 19.12) { // K
    const p = seg(t, 18.78, 18.94, E.in), [dx, dy] = shake(t, 18.94, 0.2, 60);
    cover(C.red); g.save(); g.translate(dx, dy); rays(800, 450, 330, 46, "#b52d27", A, 0.035); rays(800, 450, 520, 30, C.gold, A + 1, 0.02); at(800, 462, mix(5, 1, p), mix(-0.5, -0.08, p), () => { txt("K", 14, 18, 760, "rgba(90,12,10,.55)"); txt("K", 0, 0, 760, C.white, { sw: 44, st: C.ink }); }); g.restore();
    flash((1 - seg(t, 18.78, 18.84)) * 0.8, "#fff");
  } else if (t < 21) { // 관중석 폭발
    const [dx, dy] = shake(t, 19.12, 0.7, 34), [x, y, z] = zoomTo(seg(t, 19.12, 20.4, E.out), [1120, 620, 1.7], [800, 468, tall(1.06, 0.97)]);
    cam(x + dx, y + dy, z, Math.sin(t * 3) * 0.01, () => {
      stand(A, 1.5, 0.14); glow(800, 420, 900, 0.22); fans(t, A, "jump"); rail();
      const wave = (i) => seg(t, 19.4 + (9 - i) * 0.045, 19.6 + (9 - i) * 0.045); cards(t, A, 10, { gold: (i) => (i === 9 ? 1 : wave(i)), flip: seg(t, 19.12, 19.4), hop: (i) => Math.sin(wave(i) * Math.PI) * 34 });
      const p = clamp((t - 19.3) / 0.6); if (p < 1) burst(1192, 717, 70 + p * 60, 110 + p * 190, 14, C.gold, 16 * (1 - p));
      confetti(t - 19.1, 120, 300, 1300, 800, 3); confetti(t - 19.6, 60, 500, 1100, 780, 60);
    });
    bubble("잡았다!!!", 800, 176, { p: clamp((t - 19.5) / 0.3) * (1 - seg(t, 20.8, 21)), size: 100, tail: [700, 318], A: A * 6 });
    flash((1 - seg(t, 19.12, 19.22)) * 0.9, "#fff");
  } else { // 폰이 달성으로 바뀐다
    const inn = seg(t, 21, 21.3, E.back), tap = span(t, 22.12, 22.46, 0.13, 0.18), done = seg(t, 22.28, 22.42), go = seg(t, 22.6, 23, E.in);
    const K = tall(1.04, 1.28), [x, y, z] = zoomTo(go, [800, 450, 1.03], [800, tall(590, 640), 5]);
    cam(x, y, z, 0, () => {
      stand(A, 1.1, 0.3); g.save(); g.globalAlpha = 0.45; cover("#08131c"); g.restore(); rays(800, 450, 560, 24, "rgba(255,207,77,.16)", A * 0.3, 0.03); confetti(t - 19.6, 110, 200, 1400, 900, 9); confetti(t - 20.9, 80, 200, 1400, 900, 33);
      const py = tall(396, 402) + (1 - inn) * 1000; glow(800, py, 760, 0.5);
      grip(800, py, K, 0.03, SKIN[0], C.or, true); phone(800, py, K, 0.03, () => uiHit({ A, p: clamp((t - 21.2) / 0.35), press: tap, done })); grip(800, py, K, 0.03, SKIN[0], C.or, false);
      const f = span(t, 21.7, 22.75, 0.42, 0.28); if (f > 0.01) at(800, py, K, 0.03, () => { const fx = mix(330, 66, f), fy = mix(560, 206, f) - tap * 12 + 10; if (done > 0) { const rp = seg(t, 22.28, 22.7, E.out); circ(0, 190, 40 + rp * 260, null, 12 * (1 - rp), C.white); } line([fx, fy, fx + 330, fy + 330], C.ink, 92); line([fx, fy, fx + 330, fy + 330], SKIN[0], 70); line([fx + 190, fy + 190, fx + 600, fy + 600], C.ink, 138); line([fx + 200, fy + 200, fx + 600, fy + 600], C.or, 114); ell(fx - 3, fy - 3, 18, 24, "#fbe3cb", 4, "#d9a67c", -0.78); });
    });
    flash(seg(t, 22.72, 23, E.in), "#ffe9a8");
  }
  vig(0.3);
}

/* ===== 4-2. 승리의 여운: 이대로 집에 가긴 아쉽다 (23~26.5) ===== */
const LEAVE = Array.from({ length: 17 }, (_, i) => ({ who: extra(i + 3), x: -60 + i * 108 + rnd(i + 2) * 40, v: 130 + rnd(i + 6) * 110, y: i % 2 ? 792 : 752, s: i % 2 ? 2.55 : 2.3, st: i % 3 === 0, f: i })).sort((a, b) => a.y - b.y);
function after(t, A) {
  const { at: T0, sad, look: L, go, end } = AFTER, show = seg(t, L + 0.06, L + 0.3, E.back) * (1 - seg(t, go - 0.08, go + 0.12)), aside = clamp(show) * tall(112, 138), joy = 1 - seg(t, sad - 0.1, sad + 0.35), up = seg(t, go, go + 0.22, E.back), on = t >= L + 0.15, far = Math.max(0, t - sad);
  const [x, y, z] = zoomTo(seg(t, sad - 0.15, sad + 0.6), tall([800, 520, 1.1], [800, 540, 1]), tall([822, 606, 1.42], [806, 590, 1.14]));
  cam(x, y, z + seg(t, sad + 0.6, end, E.lin) * 0.03, 0, () => {
    nightSky(800, A); plazaDome(800, 560, 1.62, A);
    g.fillStyle = grad(0, 640, 0, 1100, [[0, "#4d6069"], [0.3, "#3c4d57"], [1, "#22313a"]]); g.fillRect(-900, 640, 3500, 900); line([-900, 640, 2600, 640], C.ink, 8);
    for (let i = -8; i < 26; i++) line([800 + (i - 8) * 120, 644, 800 + (i - 8) * 330, 1200], "rgba(255,255,255,.05)", 3);
    plazaBall(330, 662, 1.9);
    // 역으로 가는 표지판. 다들 집으로 간다
    at(tall(1225, 1112), 800, tall(1, 0.7), 0, () => { line([0, 0, 0, -240], C.ink, 15); line([0, 0, 0, -240], "#8ba3ad", 6); rr(-127, -318, 254, 78, 14, "#2c62b4", 7); txt("지하철역", -31, -276, 44, C.white); line([71, -279, 105, -279], C.white, 7); line([92, -292, 106, -279, 92, -266], C.white, 7); });
    for (const w of LEAVE) { const d = w.x < 800 ? -1 : 1, px = w.x + d * w.v * far, b = Math.abs(Math.sin(A * 6.5 + w.f)) * 9 * joy; person({ who: w.who, x: px, y: w.y, s: w.s, A: A + w.f, flip: joy <= 0.5 && d < 0, turn: mix(0.2, 0.85, 1 - joy), ...(joy > 0.5 ? { ...POSE.cheer, up: b, ...(w.st ? { ir: stick(), rr: 0.2 } : {}) } : walk(A * 7 + w.f, 1)), face: joy > 0.5 ? (w.f % 2 ? "happy" : "wow") : "smile" }); }
    // 다들 집으로 가는데 두 사람은 발이 떨어지지 않는다
    g.save(); g.globalAlpha = 0.26 * (1 - joy) * (1 - 0.7 * up); cover("#0a1a2a"); g.restore();
    glow(810, 700, 420, 0.22 * (1 - joy) + 0.3 * up, on ? "#ffcf6d" : "#ffe6b8");
    const hop = (k) => Math.abs(Math.sin(A * 7 + k)) * 15 * joy + Math.sin(up * Math.PI) * 10, sigh = seg(t, sad + 0.35, sad + 0.8) * (1 - seg(t, L, L + 0.2)), J = joy > 0.5;
    person({ who: "curl", x: mix(716, 690, 1 - joy) - aside, y: 866, s: 3.4, A, up: hop(0), sq: sigh * 0.035, tilt: -0.02 + sigh * 0.13, turn: J ? 0.5 : on ? 0.8 : mix(0.2, -0.45, seg(t, sad + 0.3, sad + 0.7)), hl: mixA(mixA([-16, -21], [-25, -92], joy), [-20, -84], up), hr: mixA(mixA([14, -22], [24, -90], joy), [25, -88], up), ir: () => ball(1, -8, 10, 0.4), mr: "front", face: J ? "wow" : on ? "wow" : "miss" });
    const look = seg(t, L - 0.12, L + 0.08); // 폰을 꺼내 본다
    person({ who: "glasses", x: mix(894, 926, 1 - joy) + aside, y: 870, s: 3.4, A: A + 1, up: hop(1.6), sq: sigh * 0.03, tilt: sigh * 0.1 * (1 - look), turn: J ? -0.5 : mix(0.25, -0.6, look), hl: mixA(mixA([-15, -21], [-25, -92], joy), [-14, -34], look), hr: mixA(mixA([16, -21], [24, -90], joy), [27, -66 - up * 14], look), ...(look > 0.15 && show < 0.12 ? { ir: () => { glow(0, -18, 46, 0.7 * look, C.gold); rr(-12, -38, 24, 38, 5, "#16222b", 2.2); rr(-9.5, -35, 19, 32, 3, C.gold); at(-3, -19, 0.62, -0.15, () => fry(0)); at(4, -18, 0.62, 0.2, () => fry(2)); }, rr: 0.08, mr: "front" } : {}), face: J ? "happy" : look > 0.5 ? "wow" : "miss" });
    const puff = clamp((t - sad - 0.5) / 0.9); if (puff > 0 && puff < 1 && !on) alpha(0.6 * (1 - puff), () => { for (const [a, b, r] of [[0, 0, 13], [17, -7, 17], [36, 1, 12]]) circ(606 - puff * 46 - a * (0.6 + puff * 0.5), 654 - puff * 22 + b, r * (0.6 + puff * 0.6), "#dfeaf0"); });
    if (t < sad + 0.9) { confetti(t - T0 + 0.25, 110, 200, 1400, 800, 14); }
    bubble("이겼다!!!", 805, 420, { p: clamp((t - T0 - 0.12) / 0.22) * (1 - seg(t, sad - 0.12, sad + 0.02)), size: 92, kind: "gold", tail: [805, 520], A: A * 6 });
    bubble("이대로 집에 가긴 아쉬운데…", tall(760, 790), 436, { p: clamp((t - sad - 0.18) / 0.24) * (1 - seg(t, L - 0.02, L + 0.08)), size: 58, tail: [694, 530], A });
    // 폰 화면이 두 사람 사이로 커진다: 달성한 튀김 한 접시 혜택
    if (show > 0.02) { const k = mix(0.07, tall(0.76, 0.92), show), px = mix(1010, 808, clamp(show)), py = mix(580, tall(596, 590), clamp(show)); alpha(clamp(show * 3), () => { glow(px, py, 560 * k, 0.3, C.gold); phone(px, py, k, mix(0.1, -0.03, clamp(show)), () => uiPrize(A, (t - L - 0.14) / 0.3)); }); }
    bubble("가자!", 815, 424, { p: clamp((t - go - 0.02) / 0.2), size: 96, kind: "gold", tail: [888, 530], A: A * 4 });
  });
  vig(0.3 + 0.18 * (1 - joy) * (1 - up)); flash(1 - seg(t, T0, T0 + 0.35, E.out), "#ffe9a8"); flash(seg(t, end - 0.2, end, E.in), "#ffe9a8");
}

/* ===== 5. 유니폼 골목 (26.5~29) ===== */
const WALKERS = Array.from({ length: 18 }, (_, i) => ({ who: extra(i), x0: -300 + i * 175 + rnd(i) * 90, dir: i % 3 === 0 ? -1 : 1, v: 46 + rnd(i + 4) * 50, y: 800 + rnd(i + 8) * 26, s: 2.25 + rnd(i + 2) * 0.2, st: i % 4 === 1, f: i }));
function alley(t, A, cx, o = {}) {
  alleyBack(cx, A); alleyGround();
  for (const s of SHOPS) if (Math.abs(s.x + s.w / 2 - cx) < 1500) shopFront(s, A, o.on ?? 1);
  bulbs(-900, 3600, 196, A); for (const x of [-350, 560, 1500, 2170, 3080]) { lantern(x, 420, 1.7, 1, A + x); }
  for (const w of WALKERS) { const T = t - 23, x = ((((w.x0 + w.dir * w.v * T + 400) % 3500) + 3500) % 3500) - 400; if (Math.abs(x - cx) > 1100) continue; const still = w.f % 5 === 0, ph = A * 6.4 + w.f; person({ who: w.who, x, y: w.y, s: w.s, A: A + w.f, flip: w.dir < 0, turn: 0.7, ...(still ? { ...POSE.cheer, up: Math.abs(Math.sin(A * 5 + w.f)) * 5 } : walk(ph, 0.9)), ...(w.st ? { hr: [22, -84 + Math.sin(A * 8 + w.f) * 4], ir: stick(), rr: 0.2 } : {}), face: ["happy", "wow", "smile", "talk"][w.f % 4] }); }
}
function s5(t, A) {
  const T = t - AFTER.end, p = seg(t, AFTER.end - 0.4, 27.8, E.sine), fx = mix(1150, 1700, p), arrive = seg(t, 27.4, 27.9), into = seg(t, 28.05, 29, E.in);
  const [x, y, z] = zoomTo(into, [fx + 90 + arrive * 60, 520, 1.16 - 0.06 * seg(t, AFTER.end, 27.4)], [1850, 660, 4.2]);
  cam(x, y, z, 0, () => {
    alley(t, A, x);
    const mv = t < 27.75 ? 1 : 0, ph = A * 7.4, sit = seg(t, 27.6, 27.85);
    const c1 = { who: "curl", x: fx, y: 862, s: 3.3, A, turn: 0.75, face: "talk" }, c2 = { who: "glasses", x: fx + 205, y: 874, s: 3.3, A: A + 1, turn: -0.1 - 0.5 * Math.sin(T * 1.6), face: "happy" };
    // 마주 걸어오는 세 사람. 공을 든 손을 가리지 않게 두 주인공보다 뒤에 둔다
    for (const [who, x0, v, s, yy, d] of [["freckle", 980, 86, 3.2, 846, -1], ["fairy", 1005, 62, 3.15, 842, -1], ["beard", 770, 60, 3.2, 848, -1]]) { const px = x0 + d * v * T * 1.0 + 60; person({ who, x: px, y: yy, s, A: A + px * 0.001, flip: true, turn: 0.75, ...walk(A * 6.2 + x0, 1), face: "grin", ...(who === "freckle" ? { hr: [22, -86 + Math.sin(A * 9) * 5], ir: stick(), rr: 0.1 } : {}) }); }
    person({ ...c2, ...(mv ? walk(ph + 1.2, 1 - sit) : {}), ...(sit > 0.4 ? { hl: [-16, -30], hr: [30, -84], turn: 0.5, face: "wow" } : {}) });
    const pump = span(t, 26.5, 27.6, 0.25, 0.3); person({ ...c1, ...(mv ? walk(ph, 1 - sit) : {}), ...(pump > 0.05 ? { hr: mixA([18, -30], [33 + Math.sin(A * 11) * 3, -88], pump), ir: () => ball(1, -9, 10.5, A * 2) } : {}) });
    if (T < 1.6) confetti(T + 0.9, 46, fx - 500, fx + 700, 760, 90);
  });
  vig(0.42); flash(1 - seg(t, AFTER.end, AFTER.end + 0.35, E.out), "#ffe9a8"); flash(seg(t, 28.65, 29, E.in), "#ffd98a");
}

/* ===== 6. 뒤풀이 (29~35) ===== */
const SEAT = [["curl", 496], ["fairy", 656], ["glasses", 816], ["beard", 976], ["freckle", 1136]];
// 대사는 실제 경기에서 가져왔다: 2026-06-30 고척, 6타자 연속 삼진(마지막은 박해민 헛스윙), 최고 156km
function outside(A) { for (let i = 0; i < 4; i++) { const x = ((i * 170 + A * 52) % 620) - 60; person({ who: extra(i + 2), x, y: 800, s: 1.9, A: A + i, turn: 0.8, ...walk(A * 6 + i, 0.8), shadow: 0 }); } }
function party(t, A) {
  if (t > 33.08 && t < 33.5) burst(816, 470, 130, 230, 14, C.gold, 10 * (1 - seg(t, 33.1, 33.5)), 0.2);
  for (const [i, [who, x]] of SEAT.entries()) {
    const b = { who, x, y: 862, s: 3.55, A: A + i * 0.8, shadow: 0, turn: (800 - x) / 420 };
    const act = span(t, 31.15, 33, 0.22, 0.2), T = t - 31.15, jjan = seg(t, 32.95, 33.15, E.back) * (1 - seg(t, 33.75, 34)), laugh = Math.abs(Math.sin(A * 7 + i * 1.3));
    let o = { hl: [-14, -34], hr: [14, -34], face: i % 2 ? "happy" : "grin", nod: laugh * 0.5, up: laugh * 2.5 };
    if (who === "curl") { const m = t * 2.4; o = { ...o, turn: 0.95, face: t > 29.45 && t < 31 ? (Math.sin(A * 17) > -0.2 ? "wow" : "smile") : "happy", hl: kf(t, [[29.35, [-14, -34]], [29.6, [-30, -64]], [31, [-30, -64]], [31.2, [-14, -36]]]), hr: kf(t, [[29.35, [14, -34]], [29.6, [31 + Math.sin(m * 3) * 4, -66 + Math.cos(m * 3) * 6]], [31, [31 + Math.sin(m * 3) * 4, -66 + Math.cos(m * 3) * 6]], [31.2, [14, -36]]]), lean: 0.05 * span(t, 29.5, 31, 0.2, 0.2) }; }
    if (who === "fairy" && t > 29.9 && t < 31.15) o = { ...o, turn: -0.9, face: "wow", hl: [-22, -84], hr: [22, -84], up: laugh * 6 }; // 나도 봤어!
    if (who === "freckle" && t > 30.2 && t < 31.15) o = { ...o, face: "wow", hl: [-20, -86], up: laugh * 5 };
    if (act > 0) { // 다 같이 그 장면을 흉내 낸다
      const loop = (T * 1.75) % 1, pit = who === "curl", sw = who === "beard" || who === "glasses";
      if (pit) o = { ...o, ...blend(o, kf(loop, [[0, { hl: [-6, -58], hr: [6, -58] }], [0.4, { hl: [-24, -60], hr: [-20, -88] }], [0.62, { hl: [-18, -40], hr: [32, -62] }], [1, { hl: [-6, -58], hr: [6, -58] }]]), act), face: "wow", ir: () => ball(0, -6, 7), turn: 0.9 };
      else if (sw) o = { ...o, ...blend(o, kf((loop + 0.5) % 1, [[0, { hl: [-18, -70], hr: [-14, -74] }], [0.35, { hl: [20, -52], hr: [26, -56] }], [0.6, { hl: [-16, -70], hr: [-20, -74] }], [1, { hl: [-18, -70], hr: [-14, -74] }]]), act), face: who === "beard" ? "dizzy" : "happy", ir: () => fry(1), rr: ((loop + 0.5) % 1) * TAU, lean: Math.sin(loop * TAU) * 0.08 };
      else o = { ...o, ...blend(o, POSE.cheer, act), face: t % 0.5 < 0.25 ? "wow" : "happy", up: Math.abs(Math.sin(T * 9)) * 5, il: () => fry(i), ir: () => fry(i + 1), rl: -0.2, rr: 0.2 };
    }
    if (jjan > 0.01) { const d = Math.sign(816 - x), hit = Math.sin(clamp((t - 33.1) / 0.16) * Math.PI) * 3; o = { ...o, ...blend({ hl: o.hl, hr: o.hr }, d < 0 ? { hl: [-27 + hit, -90], hr: [14, -36] } : { hl: [-14, -36], hr: [(d ? 27 : 4) - hit, d ? -90 : -97] }, clamp(jjan)), face: "happy", turn: d * 0.6, lean: d * 0.05, ir: d < 0 ? null : () => fry(i), il: d < 0 ? () => fry(i) : null, rr: 0.25, rl: -0.25, ml: d < 0 ? "front" : null, mr: d < 0 ? null : "front", up: laugh * 4 }; }
    person({ ...b, ...o });
  }
}
function s6(t, A) {
  const inn = 1 - seg(t, 29, 29.9, E.out), up = seg(t, 33.75, 34.35), push = seg(t, 29.5, 30.1) * (1 - seg(t, 30.95, 31.4));
  const [x, y, z] = zoomTo(up, [mix(812, 640, push * 0.7) + inn * 60, 505 + push * 24, 1.07 + push * 0.22 + inn * 0.3], [1262, 588, 2.5]);
  const hand = seg(t, 33.25, 33.7), ox = mix(1640, 1352, seg(t, 32.9, 33.45, E.out));
  cam(x, y, z, 0, () => {
    room(A, { light: 1, street: 1, passers: () => outside(A), clock: 22.6 }); lamps(A, 1);
    party(t, A); table(398, 1236, 724, A);
    plate(560, 712, 1.5, A); plate(880, 712, 1.5, A + 2); for (const gx of [700, 1030]) { rr(gx - 17, 682, 34, 44, 6, "#dff0ee", 5); rr(gx - 13, 696, 26, 26, 4, "#9fd0d6"); }
    const hx = mix(-30, -33, hand), hy = mix(-58, -44, hand);
    if (t > 32.9) { person({ who: "owner", x: ox, y: 872, s: 4.1, A, turn: mix(-0.7, -0.25, up), hl: [hx, hy], hr: [18, -32], arms: "front", face: up > 0.5 ? "grin" : "happy" }); plate(ox - 150, mix(626, 712, hand) - 6, 1.5, A + 1); }
    bubble(["안우진이 박해민", "삼진 잡는 거 봤어?!"], tall(610, 630), 352, { p: clamp((t - 29.5) / 0.25) * (1 - seg(t, 30.95, 31.1)), size: 62, tail: [520, 506], A });
    bubble("6타자 연속!", 640, 384, { p: clamp((t - 31.15) / 0.22) * (1 - seg(t, 32.75, 32.9)), size: 62, kind: "gold", tail: [656, 502], A: A * 3 });
    bubble("156km!!!", tall(1062, 1036), 360, { p: clamp((t - 31.7) / 0.22) * (1 - seg(t, 32.75, 32.9)), size: 66, kind: "gold", tail: [1130, 502], A: A * 3 + 1 });
    bubble("짠!", 816, 360, { p: clamp((t - 33.05) / 0.18) * (1 - seg(t, 33.7, 33.85)), size: 84, kind: "gold", A: A * 4 });
  });
  vig(0.36); flash(1 - seg(t, 29, 29.4, E.out), "#ffd98a");
}

/* ===== 7. 열자니 겁난다 (35~43) ===== */
function s7(t, A) {
  const shut = kf(t, [[35.2, 0.28], [35.95, 0.9, E.io], [36.02, 0.872, E.out], [36.1, 0.885]]);
  if (t < 37.5) {
    const z = 1.2 + (t - 35) * 0.02;
    cam(466 + (t - 35) * 4, 486, z, 0, () => {
      room(A, { light: 0, street: 0.12, shut, day: "일주일 전", clock: 21 });
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.8; g.fillStyle = "#4a5e78"; g.fillRect(-900, -500, 3600, 2000); g.restore();
      // 셔터 밑으로 새는 빛과 지나가는 그림자
      const sy = 168 + 606 * shut; g.save(); g.beginPath(); g.rect(76, sy + 4, 340, 776 - sy); g.clip(); g.fillStyle = "#ffdf9a"; g.fillRect(76, sy, 340, 700);
      for (let i = 0; i < 3; i++) { const px = 20 + (t - 35.2) * 150 + i * 62 - (i === 2 ? 130 : 0); person({ who: extra(i + 1), x: px, y: 776, s: 2.6, A, ...walk(A * 6.4 + i, 1), shadow: 0 }); } g.restore();
      g.save(); g.globalCompositeOperation = "lighter"; poly([[80, 778], [412, 778], [640, 1000], [-40, 1000]], grad(0, 778, 0, 1000, [[0, "rgba(255,196,96,.42)"], [1, "rgba(255,170,60,0)"]])); g.restore();
      const pull = 1 - seg(t, 35.2, 35.95), tn = kf(t, [[36.1, -0.9], [36.6, -0.9], [36.9, -0.4]]);
      person({ who: "owner", x: 560, y: 868, s: 4, A, turn: tn, hl: mixA([-20, -30], [-30, -84], pull), hr: mixA([20, -28], [-16, -80], pull), face: "sad", nod: 0.4, arms: pull > 0.3 ? "front" : undefined, sq: 0.02 });
      glow(330, 780, 360, 0.16, "#ffb84d");
    });
    bubble("여기도 닫았네…", 620, 250, { p: clamp((t - 35.75) / 0.35) * (1 - seg(t, 37.25, 37.5)), size: 70, tail: [360, 420], kind: "ghost", A });
  } else {
    const ph = seg(t, 42.3, 42.55), go = seg(t, 42.5, 43, E.in), [x, y, z] = zoomTo(go, [872 + Math.sin(t * 0.4) * 5, 470, 1.16 + (t - 37.5) * 0.012], [716, 668, 8]);
    cam(x, y, z, 0, () => {
      room(A, { light: 0, street: 0.12, shut: 0.9, day: "일주일 전", clock: 21.1 + (t - 37.5) * 0.02 });
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.82; g.fillStyle = "#46597a"; g.fillRect(-900, -500, 3600, 2000); g.restore();
      lamps(A, 0, [600, 1330]); line([880, -400, 880, 20], C.ink, 5); const fl = 0.62 + 0.05 * Math.sin(A * 23) * Math.sin(A * 3.1); at(880, 20, 1, Math.sin(A) * 0.01, () => { shape("M-16 0H16L56 46H-56Z", "#7c3424", 6); ell(0, 48, 40, 9, "#ffe9b0", 4); });
      g.save(); g.globalCompositeOperation = "lighter"; poly([[845, 70], [915, 70], [1330, 900], [430, 900]], grad(0, 70, 0, 900, [[0, `rgba(255,205,120,${fl * 0.55})`], [1, "rgba(255,180,80,.02)"]])); g.restore(); glow(880, 70, 150, fl, "#fff1c4");
      const slump = seg(t, 40.45, 41), look = 1 - seg(t, 38.75, 39), sigh = span(t, 41.1, 42, 0.3, 0.4), b = { who: "owner", x: 700, y: 872, s: 4.15, A, shadow: 0 };
      const work = t > 38.9 && t < 40.45;
      person({ ...b, turn: mix(mix(0.8, 0.2, slump), -0.75, look) * (1 - ph) + 0.05 * ph, nod: mix(0.3, 0.9, slump) * (1 - ph), hl: ph > 0.3 ? [-6, -42] : mixA([-12, -34], [-15, -66], slump), hr: ph > 0.3 ? [8, -42] : work ? [26, -34 + Math.max(0, Math.sin(A * 12)) * -4] : mixA([20, -36], [16, -66], slump), face: ph > 0.4 ? "smile" : slump > 0.4 ? "worry" : "sad", tilt: 0.07 * slump * (1 - ph), sq: sigh * 0.025, sweat: slump > 0.3 && ph < 0.2 ? 1 : 0, arms: "front" });
      table(398, 1236, 724, A); g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.55; g.fillStyle = "#7c86a0"; g.fillRect(390, 720, 856, 600); g.restore();
      // 계산기에서 나오는 영수증
      const pr = kf(t, [[38.9, 0], [39.25, 0.4], [39.6, 0.4], [39.85, 0.68], [40.1, 0.68], [40.35, 1]]), H = 420, top = 716 - H * pr;
      at(1010, 0, 1, 0.012 * Math.sin(A * 2), () => { g.save(); g.beginPath(); g.rect(-260, -400, 520, 1112); g.clip(); g.beginPath(); g.moveTo(-178, 1200); g.lineTo(-178, top + 10); for (let i = 0; i <= 12; i++) g.lineTo(-178 + i * 29.7, top + (i % 2 ? 14 : 0)); g.lineTo(178, 1200); g.closePath(); g.fillStyle = C.white; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6; g.stroke();
        txt("3시간 더 열면 (예시)", 0, top + 52, 27, "#7d715b", { f: "b" }); line([-146, top + 82, 146, top + 82], "#d8cdb2", 4);
        const row = (y, a, b2, c, w) => { txt(a, -148, top + y, 46, C.ink, { al: "left" }); at(148 + (w ? Math.sin(A * 13 + y) * 2.4 : 0), top + y, 1 + (w ? 0.05 * Math.sin(A * 6 + y) : 0), 0, () => txt(b2, 0, 0, w ? 62 : 46, c, { al: "right" })); };
        row(134, "연장비", "6만 원", C.ink); g.save(); g.setLineDash([9, 9]); line([-146, top + 176, 146, top + 176], "#cfc3a5", 4); line([-146, top + 272, 146, top + 272], "#cfc3a5", 4); g.restore(); row(226, "밤 손님", "?", C.red, 1); row(322, "남는 돈", "?", C.red, 1); g.restore(); });
      rr(806 + 18, 704, 372, 34, 12, "#33454f", 6); rr(836, 698, 348, 12, 6, "#1b2a33");
      at(596, 726, 1, 0, () => { rr(-52, -26, 104, 24, 5, "#33454f", 5); rr(-44, -22, 60, 12, 3, "#b8d4b0", 2); });
      // 켜지는 폰
      if (ph > 0) { glow(716, 690, 360 * ph, 0.34 * ph, "#ffd98a"); at(716, 676, 1, 0, () => { rr(-34, -60, 68, 112, 12, "#16222b", 6); rr(-26, -51, 52, 94, 7, "#1d3a47"); glow(0, 0, 46, 0.7, C.gold); lantern(0, -6, 1.5, 1, A); }); for (const sx of [-1, 1]) circ(716 + sx * 36, 694, 15, SKIN[1], 6); }
      if (sigh > 0) for (let i = 0; i < 3; i++) circ(800 + i * 30 + (t - 41.1) * 70, 590 - i * 8, (13 + i * 5) * sigh, `rgba(235,243,245,${0.5 * sigh})`);
    });
    bubble("경기 날엔 더 늦게까지 열고 싶은데…", 800, 196, { p: clamp((t - 37.6) / 0.3) * (1 - seg(t, 39, 39.2)), size: 54, tail: [616, 372], A });
    alone(t, A);
  }
  vig(0.62); flash(seg(t, 42.75, 43, E.in), "#ffe9a8");
}

/** 사장님의 걱정: 다 닫은 골목에 우리 가게만 켜져 있고 손님은 없다 */
const DARK = [{ x: -470, w: 400, n: "국수", wall: "#3a4d5e", aw: [C.yel, C.cream] }, { x: 470, w: 400, n: "카페", wall: "#2d4757", aw: [C.pur, C.cream] }], ALONE = { x: -30, w: 460, n: "우리 가게", wall: "#2f5f6b", aw: ["#ff5b3a", C.cream], me: true, empty: true };
function alone(t, A) {
  const p = clamp((t - 40.6) / 0.35) * (1 - seg(t, 42.2, 42.38)); if (p <= 0.01) return;
  for (const [x, y, r, d] of [[664, 452, 11, 0], [690, 424, 17, 0.08]]) circ(x, y, r * clamp((t - 40.55 - d) / 0.15) * (1 - seg(t, 42.2, 42.3)), C.white, 6);
  at(942, 262 + Math.sin(A * 1.5) * 4, Math.max(0.01, p < 1 ? E.back(p) : 1), 0, () => {
    const c = new Path2D(), ring = (x, y, r) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };
    c.roundRect(-262, -138, 524, 276, 110); for (const [x, y, r] of [[-196, -84, 78], [-76, -112, 82], [62, -116, 84], [190, -80, 80], [232, 28, 70], [148, 96, 72], [10, 108, 74], [-130, 100, 74], [-232, 26, 70]]) ring(x, y, r);
    g.lineJoin = "round"; for (const [w, col] of [[30, C.ink], [17, C.white]]) { g.lineWidth = w; g.strokeStyle = col; g.stroke(c); }
    g.save(); g.clip(c); g.fillStyle = grad(0, -200, 0, 120, [[0, "#0a1420"], [1, "#1d3543"]]); g.fillRect(-340, -240, 680, 480);
    const k = 0.56; g.translate(-200 * k, 104 - GY * k); g.scale(k, k);
    g.fillStyle = "#2b393d"; g.fillRect(-900, GY, 2400, 400); line([-900, GY, 1500, GY], C.ink, 8);
    for (const s of DARK) shopFront(s, A, 0); shopFront(ALONE, A, 0.96);
    for (const s of DARK) tag("닫음", s.x + s.w / 2 + (s.x < 0 ? 46 : -46), GY - 112, { size: 58, on: false });
    person({ who: "owner", x: 120, y: GY + 44, s: 1.75, A, turn: Math.sin((t - 40.6) * 3.4) * 0.9, face: "worry" });
    const lx = 620 - (t - 40.6) * 420; at(lx, GY + 70 - Math.abs(Math.sin(t * 6)) * 34, 1.5, t * 7, () => shape("M-12 0Q0 -12 13 0Q0 10 -12 0Z", "#b9793a", 3)); // 빈 길에 구르는 낙엽
    g.restore();
  });
}

/* ===== 8. 골목에 불 켜기 (43~50) ===== */
const ON = { a: 46.2, b: 46.65, c: 47.1, me: 48.5 }, NO = { x: 46.42, y: 46.88, z: 47.3 };
const PATH = [[[-3.7, -1.2], [-3.4, 0.1], [0, 0.1], [0.1, 6]], [[-1.2, -3.7], [0.1, -3.4], [0.1, 0], [8, -0.1]], [[-3.7, -1.2], [-3.4, -0.2], [8, 0.1]], [[-1.2, -3.7], [-0.1, -3.3], [-0.2, 8]], [[-3.7, -1.2], [-3.5, 0.2], [-9, 0.1]], [[-1.2, -3.7], [0.2, -3.5], [0.1, -9]]];
// 이웃 가게의 이벤트 포스터(예시). at은 가로 화면, nat은 세로 화면의 자리
const ADS = { a: { name: "만두집", cond: "홈런 나오면", perk: "군만두 서비스", food: "dump", col: "#3d7a4a", at: [985, 203], nat: [856, 162] }, b: { name: "국수집", cond: "역전승이면", perk: "곱빼기 무료", food: "bowl", col: "#b8741a", at: [345, 336], nat: [532, 640] }, c: { name: "카페", cond: "도루 2개면", perk: "음료 한 잔", food: "cup", col: "#6a4d94", at: [1264, 262], nat: [1082, 166] } };
const GOAL = [[0.1, 0.1], [0.2, 2], [0.8, 2.2]];
function along(ps, d) { for (let i = 1; i < ps.length; i++) { const [ax, ay] = ps[i - 1], [bx, by] = ps[i], l = Math.hypot(bx - ax, by - ay); if (d <= l) return [mix(ax, bx, d / l), mix(ay, by, d / l)]; d -= l; } return ps.at(-1); }
function s8(t, A) {
  const T = t - 43, me = kf(t, [[48.5, 0], [48.56, 1, E.lin], [48.62, 0.45], [48.72, 1.0]]), into = seg(t, 49.25, 50, E.in), B = BLOCKS.at(-1), c = iso(B.x + B.w / 2, B.y + B.d / 2, 0.7);
  const pre = seg(t, 47.3, 48.3), [dx, dy] = shake(t, 48.5, 0.35, 22), base = zoomTo(seg(t, 43, 44.2, E.out), [800, 190, 1.9], [800, 452, 1.0]), mid = zoomTo(pre, base, [810, 500, 1.22]), [x, y, z] = zoomTo(into, mid, [c[0], c[1] + 10, 6]);
  cam(x + dx, y + dy, z, 0, () => {
    isoGround(A);
    const n = Math.floor(150 * seg(t, 43.5, 45.8, E.lin)), lit = (b) => (b.me ? me : b.id in ON ? seg(t, ON[b.id], ON[b.id] + 0.12, E.out) : 0);
    isoDome(A, 1 - seg(t, 46, 47.1)); isoTown(A, lit);
    const dots = []; for (let i = 0; i < n; i++) { const d = (T - 0.5 - (i / 150) * 2.3) * (1.5 + rnd(i) * 0.8); if (d < 0) continue; let q = along(PATH[i % 6], d); const j = (rnd(i + 70) - 0.5) * 0.75; if (t > 48.6 && i % 3) { const w = seg(t, 48.6 + rnd(i) * 0.5, 49.5 + rnd(i) * 0.4), go = along(GOAL, 2.1 * w + 0.01); q = [mix(q[0], go[0], w), mix(q[1], go[1], w)]; } dots.push([...iso(q[0] + j, q[1] + (rnd(i + 90) - 0.5) * 0.75), i]); }
    // 경기를 보고 나온 사람들
    dots.sort((a, b) => a[1] - b[1]); for (const [px, py, i] of dots) { const h = Math.abs(Math.sin(A * 7 + i)) * 4, col = [C.or, C.gold, C.teal, C.red, C.cream, C.pur][Math.floor(rnd(i + 200) * 6)]; ell(px, py + 2, 10, 4, "rgba(0,0,0,.3)"); rr(px - 8, py - 19 - h, 16, 19, 6, i % 3 ? col : C.white, 2.6); circ(px, py - 26 - h, 9, SKIN[i % 3], 2.6); g.beginPath(); g.arc(px, py - 27.5 - h, 9.4, Math.PI, 0); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.2; g.stroke(); }
    // 열림·닫음
    for (const b of BLOCKS) { const at0 = ON[b.id] ?? NO[b.id]; if (b.me) continue; const [tx, ty] = iso(b.x + b.w / 2, b.y + b.d / 2, b.h); tag(b.id in ON ? "열림" : "닫음", tx, ty - 46, { p: clamp((t - at0 - 0.04) / 0.22) * (1 - into), size: 34, on: b.id in ON, stem: 44 }); if (b.id in ON) { const p = clamp((t - at0) / 0.4); if (p > 0 && p < 1) burst(tx, ty + 16, 60 + p * 40, 90 + p * 80, 10, C.gold, 8 * (1 - p)); } }
    for (const b of BLOCKS) { const ad = ADS[b.id]; if (!ad) continue; const [tx, ty] = iso(b.x + b.w / 2, b.y + b.d / 2, b.h), [ax, ay] = tall(ad.at, ad.nat), p = clamp((t - ON[b.id] - 0.1) / 0.3) * (1 - into); if (p > 0) { line([ax, ay, tx, ty - 46], C.ink, 7); line([ax, ay, tx, ty - 46], C.gold, 3); tag("열림", tx, ty - 46, { size: 34, p: 1 - into }); poster(ax, ay, 0.84, p, ad, A); } }
    // 우리 가게
    const [mx, my] = iso(B.x + B.w / 2, B.y + B.d / 2, B.h);
    if (me > 0) { const p = clamp((t - 48.5) / 0.9); glow(mx, my + 60, 700, 0.5 * me, C.gold, 460); burst(mx, my + 50, 190 + p * 30, 250 + p * 110 + Math.sin(A * 6) * 8, 18, C.gold, 13 * (1 - p * 0.35), A * 0.12); circ(mx, my + 50, 120 + p * 900, null, 26 * (1 - p), "#fff1c4"); }
    const q = span(t, 47.4, 48.5, 0.25, 0.05); if (q) { alpha(q, () => circ(mx, my + 56, 150 + 8 * Math.sin(A * 9), null, 7, "rgba(255,207,77,.75)")); }
    if (me <= 0.5) tag(NM.shop, mx, my - 64, { p: clamp((t - 47.4) / 0.25), size: 46, on: false, stem: 60 });
    else { line([mx, my - 60, mx, my + 10], C.ink, 9); poster(mx, my - 104, 1.02, clamp((t - 48.52) / 0.3) * (1 - into), { name: NM.shop, cond: `${NM.ace} 삼진 10개면`, perk: "튀김 한 접시 무료", food: "fry", col: C.red, w: 264 }, A); }
    if (me > 0) confetti(t - 48.55, 50, mx - 160, mx + 160, my + 30, 40);
  });
  // 돔에서 나온 사람 수
  const lab = span(t, 43.8, 46.05, 0.3, 0.25); if (lab > 0.01) at(800, 634, lab, 0, () => { rr(-330, -98, 660, 196, 34, "#09141c", 7, C.gold); txt("밤 10시, 동네에 평소보다", 0, -50, 46, "#e6f0f2"); txt(`약 ${(Math.round(mix(0, 63, seg(t, 44, 45, E.out))) * 100).toLocaleString("ko-KR")}명 더`, 0, 30, 96, C.gold); });
  bubble("배고픈데…", tall(330, 520), tall(190, 90), { p: clamp((t - 44.5) / 0.28) * (1 - seg(t, 45.9, 46.1)), size: 58, tail: tall([500, 330], [610, 300]), A });
  bubble("문 연 데 없나?", tall(1290, 1060), tall(200, 10), { p: clamp((t - 44.95) / 0.28) * (1 - seg(t, 45.9, 46.1)), size: 58, tail: tall([1110, 330], [1000, 290]), A });
  // 결심하는 사장님
  const sl = span(t, 47.3, 49.35, 0.4, 0.3); if (sl > 0.01) { const tap = seg(t, 48.3, 48.5, E.in); person({ who: "owner", x: 1120, y: 1030 + (1 - sl) * 520, s: 4.3, A, turn: -0.7, hl: mixA([-16, -40], [-31, -70], tap), hr: [18, -32], arms: "front", face: t > 48 ? "wow" : "smile", shadow: 0, up: me > 0.5 ? Math.abs(Math.sin((t - 48.5) * 8)) * 7 : 0 }); if (me > 0) glow(1000, 720, 420, 0.22 * sl); }
  bubble("나도 열자!", 1092, 566, { p: clamp((t - 47.95) / 0.28) * (1 - seg(t, 49.1, 49.3)), size: 64, tail: [1104, 640], A });
  vig(0.5); flash(1 - seg(t, 43, 43.5, E.out), "#ffe9a8"); flash((t >= 48.5 ? 1 - seg(t, 48.5, 48.75) : 0) * 0.6, "#fff1c4"); flash(seg(t, 49.6, 50, E.in), "#ffd98a");
}

/* ===== 9. QR로 인증 (50~57) ===== */
const LINE = [["curl", 830], ["glasses", 690], ["fairy", 562], ["beard", 440], ["freckle", 322]];
function s9in(t, A) {
  const z = 1.06 + seg(t, 51.3, 51.9) * 0.2 * (1 - seg(t, 52.5, 53)), px = mix(tall(800, 896), 940, seg(t, 51.3, 51.9) * (1 - seg(t, 52.5, 53)));
  cam(px, 516, z, 0, () => {
    room(A, { light: 1, street: 1, noren: span(t, 50, 51.8, 0.3, 0.8), clock: 22.2 }); lamps(A, 1);
    const joy = seg(t, 52.75, 53);
    for (const [i, [who, x]] of [...LINE.entries()].reverse()) {
      const a = 50.05 + i * 0.16, p = seg(t, a, a + 1.15, E.out), mv = p < 0.98, X = mix(x - 620, x, p), scan = who === "curl" ? span(t, 51.45, 52.5, 0.25, 0.25) : 0, get = who === "curl" ? seg(t, 52.5, 52.75) : 0;
      let o = { who, x: X, y: 876 - i * 3, s: 3.75 - i * 0.07, A: A + i, turn: 0.8, face: i % 2 ? "smile" : "wow", ...(mv ? walk(A * 8 + i, 1 - p * 0.6) : {}) };
      if (scan > 0.01) o = { ...o, hr: mixA([18, -30], [27, -65], scan), arms: "front", ir: () => { rr(-8, -25, 16, 29, 4, "#16222b", 2.2); rr(-5.6, -22.5, 11.2, 24, 2, C.gold); }, rr: 0.15, face: "smile" };
      if (joy > 0) o = { ...o, ...blend({ hl: [-20, -27], hr: [20, -27] }, POSE.cheer, who === "curl" ? 0 : joy), up: Math.abs(Math.sin((t - 52.8) * 7 + i)) * 10 * joy, face: i % 2 ? "happy" : "wow" };
      if (get > 0.01) o = { ...o, hl: [4, -44], hr: [24, -44], arms: "front", face: "happy" };
      person(o);
      if (t >= 52.62 && get > 0) plate(X + 58, 876 - 48 * 3.75 - Math.abs(Math.sin((t - 52.8) * 7)) * 36 * joy, 1.35, A);
    }
    const gv = span(t, 52.1, 52.62, 0.3, 0.1);
    person({ who: "owner", x: 1196, y: 860, s: 4.1, A, turn: -0.75, shadow: 0, face: t < 52 ? "talk" : "happy", hl: gv > 0 ? mixA([-20, -34], [-34, -58], gv) : t < 51.4 ? [-26, -84 + Math.sin(A * 12) * 5] : [-18, -34], hr: [18, -32], arms: "front", up: joy * Math.abs(Math.sin((t - 52.8) * 7)) * 4 });
    // 계산대와 QR
    rr(952, 640, 620, 30, 10, "#c98446", 7); g.fillStyle = "#a5672f"; g.fillRect(970, 670, 1000, 700); line([970, 672, 970, 1500], C.ink, 7); for (let x = 1080; x < 1900; x += 130) line([x, 672, x, 1500], "rgba(60,30,10,.28)", 4);
    const sl = seg(t, 52.12, 52.5);
    const ok = seg(t, 52, 52.12, E.lin);
    at(1012, 566, 1, -0.03, () => { if (ok) glow(0, 0, 190, 0.7 * (1 - seg(t, 52.5, 53)), C.gold); rr(-48, -56, 96, 126, 8, C.white, 6); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const fin = (i < 3 && j < 3) || (i > 3 && j < 3) || (i < 3 && j > 3); if (fin ? !((i === 1 || i === 5) && (j === 1 || j === 5)) || true : rnd(i * 9 + j) > 0.45) { g.fillStyle = C.ink; g.fillRect(-36 + i * 10.4, -45 + j * 10.4, 10, 10); } } for (const [a, b] of [[0, 0], [4, 0], [0, 4]]) { g.fillStyle = C.white; g.fillRect(-36 + a * 10.4 + 8, -45 + b * 10.4 + 8, 15, 15); g.fillStyle = C.ink; g.fillRect(-36 + a * 10.4 + 12, -45 + b * 10.4 + 12, 7, 7); } txt("QR 인증", 0, 50, 21, C.deep); });
    if (t < 52.62) { const up = seg(t, 52.48, 52.62); plate(mix(mix(1310, 972, sl), 888, up), mix(636, 690, up) - Math.sin(up * Math.PI) * 40, 1.35, A); }
    const sc = span(t, 51.62, 52.05, 0.12, 0.1); if (sc > 0) { const yy = 540 + Math.sin((t - 51.6) * 16) * 34; g.save(); g.globalAlpha = 0.5 * sc; poly([[946, 590], [968, 516], [1058, 516], [1058, 616]], "rgba(255,207,77,.45)"); g.restore(); line([966, yy + 20, 1058, yy + 20], C.gold, 6); }
    if (ok) { const q = clamp((t - 52) / 0.22), o = 1 - seg(t, 53.3, 53.6); if (o > 0) alpha(o, () => at(960, 352, mix(2.2, 1, E.back(q)), -0.07, () => { rr(-190, -56, 380, 112, 24, C.gold, 10); rr(-176, -43, 352, 86, 16, null, 4, C.red); txt("방문 인증!", 0, 4, 76, C.red); })); const b = clamp((t - 52) / 0.5); if (b < 1) burst(960, 352, 210 + b * 50, 260 + b * 130, 16, C.gold, 13 * (1 - b)); }
    confetti(t - 52.05, 60, 700, 1200, 700, 77);
    bubble("기다렸어요!", 1090, 372, { p: clamp((t - 50.4) / 0.3) * (1 - seg(t, 51.8, 52)), size: 70, tail: [1160, 474], A });
  });
  vig(0.36); flash(1 - seg(t, 50, 50.4, E.out), "#ffd98a"); flash(seg(t, 53.5, 53.8, E.in), "#ffe2a0");
}
const LOGO = [..."골목점등"];
function s9out(t, A) {
  const p = seg(t, 53.8, 55.2, E.out), [x, y, z] = zoomTo(p, [1850, 640, 2.2], [1850, 638, 0.85]);
  cam(x, y, z, 0, () => {
    alley(25.5 + (t - 53.8) * 0.6, A, x);
    const w = [["freckle", 1500], ["beard", 1620], ["curl", 1740], ["owner", 1858], ["glasses", 1976], ["fairy", 2100]];
    w.forEach(([who, X], i) => { const j = Math.abs(Math.sin(A * 3.2 + i * 0.9)); person({ who, x: X, y: 884 + (i % 2) * 8, s: 3, A: A + i, turn: (1800 - X) / 500, ...blend(POSE.stand, POSE.cheer, who === "owner" ? 0 : 0.5 + 0.5 * Math.sin(A * 1.3 + i * 1.7)), up: j * 6, face: ["happy", "wow", "grin"][i % 3] }); if (who === "owner") plate(X, 884 - 44 * 3, 1.15, A); });
  });
  const dim = seg(t, 54, 55); g.save(); g.globalAlpha = 0.5 * dim; cover(grad(0, V.T, 0, 620, [[0, "#07111a"], [1, "rgba(7,17,26,0)"]])); g.restore();
  // 이야기가 끝나면 서비스가 어떻게 움직이는지 보여 준다
  const sys = t - 57; if (sys > 0) { g.save(); g.globalAlpha = 0.9 * seg(sys, 0, 0.45); cover("#08131c"); g.restore(); }
  // 한 글자씩 켜지는 이름
  const ly = 142;
  LOGO.forEach((ch, i) => {
    const t0 = 54.6 + i * 0.24, on = t < t0 ? 0 : kf(t - t0, [[0, 1], [0.05, 0.25, E.lin], [0.1, 1, E.lin], [0.15, 0.5, E.lin], [0.22, 1, E.lin]]), X = (i - 1.5) * 190, ap = seg(t, 54.35, 54.6);
    alpha(ap, () => at(800, ly, 0.84, 0, () => { const ly = 0; if (on > 0) glow(X, ly, 210, 0.62 * on * (0.94 + 0.06 * Math.sin(A * 5 + i)), C.gold); line([X - 40, ly - 400, X - 40, ly - 78], C.ink, 6); line([X + 40, ly - 400, X + 40, ly - 78], C.ink, 6); rr(X - 82, ly - 82, 164, 164, 26, tint("#33444e", C.gold, on), 9); rr(X - 70, ly - 70, 140, 140, 18, null, 3.5, `rgba(255,255,255,${0.15 + 0.45 * on})`); txt(ch, X, ly + 6, 126, tint("#5b6d77", "#3a1d08", on)); }));
  });
  if (sys > 0) system(sys, A); else vig(0.4);
  flash(1 - seg(t, 53.8, 54.25, E.out), "#ffe2a0");
}

/* ===== 되감기 ===== */
function vhs(t, a) {
  g.save(); g.globalAlpha = 0.16 * a; g.fillStyle = "#7fd0e8"; cover("#7fd0e8"); g.restore();
  g.save(); g.globalAlpha = 0.2 * a; g.fillStyle = "#000"; for (let y = V.T; y < V.B; y += 9) g.fillRect(V.L - 20, y, V.R - V.L + 40, 3.6); g.restore();
  for (let i = 0; i < 4; i++) { const y = V.T + ((rnd(Math.floor(t * 22) + i) * (V.B - V.T))); g.fillStyle = `rgba(255,255,255,${0.2 * a})`; g.fillRect(V.L - 20, y, V.R - V.L + 40, 6 + rnd(i) * 22); }
  alpha(a, () => { for (const d of [0, 74]) poly([[740 + d, 300], [676 + d, 345], [740 + d, 390]], C.white, 8); txt("일주일 전", 800, 480, 108, C.white, { sw: 18, st: C.ink }); });
}
function scene(t, A) {
  if (t < 10) s12(t, A); else if (t < PITCH.at) s3(t, A); else if (t < AFTER.at) s4(t, A); else if (t < AFTER.end) after(t, A); else if (t < 29) s5(t, A); else if (t < 34.5) s6(t, A); else if (t < 43) s7(Math.max(35, t), A); else if (t < 50) s8(t, A); else if (t < 53.8) s9in(t, A); else s9out(t, A);
}
export function render(time, A = time) {
  const t = inner(time), e = time - HOLD.at;
  if (t >= 34.5 && t < 35.15) { const p = (t - 34.5) / 0.65, rt = mix(34.4, 1, E.sine(p)); scene(rt, A - p * 30); vhs(t, 1); }
  else { scene(t, A); if (t >= 35.15 && t < 35.6) vhs(t, 1 - seg(t, 35.15, 35.6)); if (e > 0 && e < HOLD.len) { forecast(e, HOLD.len, A, V.R - V.L < 1080); } }
}
