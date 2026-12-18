// 5 이긴 밤, 진 밤  6 창문이 켜진다  7 플러그를 뽑아도  8 경기가 없는 겨울  9 공이 돌아온다
import { g, C, SKIN, TAU, CAST, E, clamp, mix, seg, span, kf, rnd, tint, POSE, at, alpha, shape, rr, circ, ell, line, poly, txt, textW, glow, grad, head, person, walk, extra, ball, plate, bubble, tag, burst, confetti, rays, stick, blend, mitt, lantern } from "../art.js";
import { V, GY, cam, cover, zoomTo, stand, rail, table, plazaDome, nightSky, shopFront, bulbs, alleyBack, alleyGround, isoGround, isoTown, isoDome, iso, BLOCKS } from "./world2.js";
import { mixA, flash, vig, dim, caps, note, comet, trail, coupon, ad, FOOD, popcorn, gukbap, snow, petals, won, strollers } from "./kit.js";

/* ===== 5. 이긴 밤, 진 밤 (39~54) ===== */
function digit(v, x, y, size, c) { const f = Math.floor(v + 1e-6), p = v - f; g.save(); g.beginPath(); g.rect(x - size * 0.5, y - size * 0.62, size, size * 1.2); g.clip(); txt(String(f), x, y - p * size * 1.2, size, c); if (p > 0.001) txt(String(f + 1), x, y + (1 - p) * size * 1.2, size, c); g.restore(); }
function score(x, y, k, a, b, inn, lose) { at(x, y, k, 0, () => { glow(0, 0, 620, 0.28, lose ? "#6fa3d6" : C.gold); for (const lx of [-260, 260]) line([lx, -900, lx, -150], "#0c161e", 14); rr(-420, -160, 840, 320, 30, "#22343f", 11); rr(-398, -138, 796, 276, 20, "#081118"); txt(inn, 0, -96, 46, "#a9cdd6"); txt("우리", -250, -84, 52, C.cream); txt("상대", 250, -84, 52, C.cream); digit(a, -250, 50, 190, lose ? "#ff8a4c" : C.gold); txt(":", 0, 36, 150, "#7f9aa5"); digit(b, 250, 50, 190, lose ? C.gold : "#9db4bd"); }); }
function diner(A) { // 국밥집
  cover("#7d4f2b"); for (let x = -80; x < 1700; x += 92) line([x, -200, x, 900], "rgba(50,26,10,.24)", 4); g.fillStyle = "#5c361c"; g.fillRect(-300, 560, 2300, 600); line([-300, 560, 2000, 560], "#3b200f", 8);
  rr(90, 150, 400, 330, 10, "#14222d", 10); g.save(); g.beginPath(); g.rect(96, 156, 388, 318); g.clip(); g.fillStyle = grad(0, 150, 0, 480, [[0, "#12222f"], [1, "#3a565c"]]); g.fillRect(96, 156, 388, 318); for (let i = 0; i < 5; i++) { glow(130 + i * 84, 250 + (i % 2) * 40, 60, 0.6, "#ffd98a"); circ(130 + i * 84, 250 + (i % 2) * 40, 8, "#fff0bd"); } g.restore(); line([290, 150, 290, 480], C.ink, 8); txt("국밥", 290, 106, 62, C.cream, { sw: 12, st: "#3b200f" });
  ["국밥", "튀김", "순대", "국수", "만두"].forEach((s, i) => at(610 + i * 104, 92, 1, Math.sin(A * 1.3 + i) * 0.012, () => { rr(-34, 0, 68, 170, 4, s === "튀김" ? "#ffe08a" : C.cream, 5); circ(0, 12, 4, C.red); [...s].forEach((ch, j) => txt(ch, 0, 92 + (j - 0.5) * 54, 46, s === "튀김" ? C.red : "#3a2412")); }));
  at(1250, 180, 1.15, 0, () => { circ(0, 0, 60, C.white, 8); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line([Math.cos(a) * 45, Math.sin(a) * 45, Math.cos(a) * 51, Math.sin(a) * 51], C.ink, 4); } const h = (10.1 / 12) * TAU, m = 0.1 * TAU; line([0, 0, Math.sin(h) * 28, -Math.cos(h) * 28], C.ink, 8); line([0, 0, Math.sin(m) * 42, -Math.cos(m) * 42], C.ink, 5); circ(0, 0, 6, C.red); });
  at(1450, 108, 1, 0.02, () => { rr(-92, 0, 184, 176, 8, "#fffaf0", 6); rr(-92, 0, 184, 44, [8, 8, 0, 0], "#4b6a78", 6); txt("오늘의 약속", 0, 24, 28, C.white); txt("우리 팀이", 0, 76, 34, "#2b2418"); txt("지면 튀김!", 0, 124, 40, C.red); });
  for (const x of [420, 1120]) { glow(x, 60, 460, 0.34, "#ffb84d"); at(x, 10, 1, 0, () => { line([0, -400, 0, 0], C.ink, 5); shape("M-16 0H16L56 46H-56Z", "#c2452c", 6); ell(0, 48, 40, 9, "#fff3c9", 4); }); }
}
function s5(t, A) {
  if (t < 42) { // 6 대 1이 6 대 9가 된다
    const b = kf(t, [[40.35, 1], [41.35, 9, E.io]]), lose = b > 6, en = lose ? 0.06 : 1.2, z = 1.02 + seg(t, 39, 42, E.lin) * 0.05;
    cam(800, 470, z, 0, () => { stand(A, en, lose ? 0.42 : 0.16); [["beard", 250], ["curl", 600], ["glasses", 990], ["freckle", 1350]].forEach(([who, x], i) => person({ who, x, y: 950, s: 3.9, A: A + i, shadow: 0, turn: (800 - x) / 900, ...(lose ? { hl: [-20, -84], hr: [20, -84], tilt: i % 2 ? 0.06 : -0.06, face: ["aww", "shock", "sad", "aww"][i], arms: "front" } : { ...POSE.cheer, up: Math.abs(Math.sin(A * 8 + i)) * 11, face: i % 2 ? "happy" : "wow" }) })); rail(790); if (!lose) confetti(t - 38.7, 90, 200, 1400, 800, 5); });
    if (lose) dim(0.2); score(800, 250, 0.98, 6, b, ["5회", "6회", "7회", "8회", "9회"][Math.min(4, Math.floor(((b - 1) / 8) * 4.99))], lose);
    flash(1 - seg(t, 39, 39.25), "#ffe9a8"); vig(lose ? 0.5 : 0.25);
  } else if (t < 45.5) { // 진 밤의 광장
    const ph = seg(t, 43.7, 44.05, E.back), d = t - 42, [x, y, z] = zoomTo(seg(t, 43.5, 45, E.io), [800, 540, 1.04], [880, 600, 1.4]);
    cam(x, y, z, 0, () => {
      nightSky(800, A); plazaDome(800, 560, 1.5, A); dim(0.28, "#0a1a2a"); g.fillStyle = grad(0, 640, 0, 1100, [[0, "#43545e"], [1, "#1e2c35"]]); g.fillRect(-900, 640, 3500, 900); line([-900, 640, 2600, 640], C.ink, 8);
      at(1330, 800, 1, 0, () => { line([0, 0, 0, -240], C.ink, 15); line([0, 0, 0, -240], "#8ba3ad", 6); rr(-127, -318, 254, 78, 14, "#2c62b4", 7); txt("지하철역", -31, -276, 44, C.white); line([71, -279, 105, -279], C.white, 7); line([92, -292, 106, -279, 92, -266], C.white, 7); });
      for (let i = 0; i < 11; i++) person({ who: extra(i + 3), x: -240 + i * 165 + d * (70 + rnd(i) * 50), y: i % 2 ? 790 : 752, s: i % 2 ? 2.5 : 2.25, A: A + i, turn: 0.85, ...walk(A * 5 + i, 0.8), tilt: 0.12, face: i % 2 ? "sad" : "miss" });
      glow(840, 690, 420, 0.1 + 0.4 * ph, C.gold);
      const s = 1 - ph; person({ who: "curl", x: mix(690, 662, ph), y: 872, s: 3.5, A, turn: mix(-0.3, 0.7, ph), tilt: 0.12 * s, sq: 0.03 * s, hl: [-16, -23], hr: mixA([15, -23], [20, -40], ph), face: ph > 0.5 ? "wow" : "sad" });
      person({ who: "glasses", x: mix(985, 1034, ph), y: 876, s: 3.5, A: A + 1, turn: mix(0.5, -0.6, ph), tilt: 0.1 * s, sq: 0.03 * s, hl: mixA([-16, -23], [-25, -58], ph), hr: [15, -23], face: ph > 0.5 ? "wow" : "sad", arms: "front" });
      if (ph > 0.05) { glow(846, 640, 300 * ph, 0.6, C.gold); at(846, 640, ph * 0.92, -0.08, () => { rr(-96, -150, 192, 300, 26, "#16222b", 9); rr(-84, -138, 168, 276, 18, "#ffdf7a"); rr(-84, -138, 168, 48, [18, 18, 0, 0], C.deep); txt("국밥집", 0, -113, 30, C.white); txt("우리 팀이 지면", 0, -56, 27, "#4a2706"); plate(0, 34, 1.1, A, 0); txt("튀김 한 접시", 0, 76, 29, C.red); txt("와서 풀고 가요", 0, 112, 21, "#4a2706"); }); }
    });
    bubble("…집에 가자.", 600, 250, { p: clamp((t - 42.35) / 0.25) * (1 - seg(t, 43.45, 43.65)), size: 62, kind: "ghost", tail: [670, 480], A });
    bubble("어? 져도 준대!", 1130, 170, { p: clamp((t - 44.15) / 0.25) * (1 - seg(t, 45.3, 45.5)), size: 64, kind: "gold", tail: [1050, 330], A: A * 3 });
    flash(1 - seg(t, 42, 42.2), "#0b1822"); vig(0.5);
  } else if (t < 52) { // 밤 10시, 국밥집
    const turnP = seg(t, 47.75, 48.25, E.back), join = seg(t, 49.4, 50, E.io), laugh = Math.abs(Math.sin(A * 7)), rant = span(t, 46.2, 47.8, 0.2, 0.2);
    const [x, y, z] = t < 47.6 ? [mix(560, 600, seg(t, 45.5, 47.6, E.lin)), 520, 1.24] : zoomTo(seg(t, 47.6, 48.1, E.io), [600, 520, 1.24], [800, 500, 1.04]);
    cam(x, y, z, 0, () => {
      diner(A);
      const J = join > 0.5, talk = t > 50.2;
      person({ who: "curl", x: 330, y: 880, s: 3.7, A, shadow: 0, turn: t < 47.7 ? 0.7 : 0.9, hl: rant > 0 ? mixA([-14, -34], [-30, -76 + Math.sin(A * 14) * 6], rant) : [-14, -34], hr: rant > 0 ? mixA([14, -34], [30, -70 - Math.sin(A * 14) * 6], rant) : [14, -36], face: rant > 0.3 ? (Math.sin(A * 16) > -0.2 ? "wow" : "glare") : t > 47.8 ? "happy" : "aww", up: talk ? laugh * 3 : 0 });
      person({ who: "glasses", x: 590, y: 880, s: 3.7, A: A + 1, shadow: 0, turn: t < 47.7 ? -0.6 : 0.8, hl: [-14, -34], hr: [14, -34], nod: rant * Math.abs(Math.sin(A * 6)) * 4, face: t < 47.7 ? "aww" : "happy", up: talk ? Math.abs(Math.sin(A * 7 + 1)) * 3 : 0 });
      // 옆 테이블: 등을 돌리고 있다가 의자를 돌린다
      const bx = mix(mix(1060, 1010, turnP), 880, join), fx = mix(mix(1330, 1300, turnP), 1170, join), back = turnP < 0.45;
      for (const [who, X, k] of [["beard", bx, 0], ["freckle", fx, 1]]) { if (!J) { rr(X - 62, 700, 124, 90, 12, "#8a4f25", 7); } person({ who, x: X, y: 880, s: 3.7, A: A + 2 + k, shadow: 0, back, turn: back ? 0.2 : -0.85, hl: turnP > 0.5 && !J ? [-28, -78 + Math.sin(A * 12 + k) * 5] : [-14, -34], hr: [14, -34], face: turnP > 0.5 ? (k ? "wow" : "happy") : "calm", up: turnP > 0.5 ? Math.abs(Math.sin(A * 7 + k + 2)) * 3 : 0, sq: Math.sin(turnP * Math.PI) * 0.06 }); }
      const gap = mix(70, 0, join); table(130, 760, 760, A); table(770 + gap, 1440, 760, A); gukbap(300, 728, 1, A); gukbap(610, 728, 1, A + 1); plate(455, 752, 1.5, A); gukbap(mix(1080, 960, join), 728, 1, A + 2); gukbap(mix(1330, 1220, join), 728, 1, A + 3);
    });
    bubble("아니, 투수를 왜 바꿔?!", 560, 170, { p: clamp((t - 46.1) / 0.22) * (1 - seg(t, 47.5, 47.65)), size: 70, tail: [470, 340], A: A * 3 });
    bubble("그러니까요!", 1090, 250, { p: clamp((t - 48.0) / 0.22) * (1 - seg(t, 49.4, 49.55)), size: 84, kind: "gold", tail: [1060, 430], A: A * 3 });
    bubble("내일은 이기겠지!", 830, 240, { p: clamp((t - 50.15) / 0.25) * (1 - seg(t, 51.7, 51.9)), size: 80, kind: "gold", tail: [1180, 440], A: A * 2 });
    flash(1 - seg(t, 45.5, 45.75), "#ffd98a"); vig(0.36);
  } else { // 밖에서 본 창문. 문 앞의 공이 떠오른다
    const u = seg(t, 52.5, 54, E.in), [x, y, z] = zoomTo(seg(t, 52, 54, E.io), [800, 600, 1.75], [800, 440, 0.98]);
    cam(x, y, z, 0, () => {
      alleyBack(800, A); alleyGround(); for (const s of [{ x: -320, w: 420, n: "김밥", wall: "#27505c", aw: [C.teal, C.cream], empty: 1 }, { x: 1130, w: 420, n: "카페", wall: "#2d4757", aw: [C.pur, C.cream], empty: 1 }]) shopFront(s, A, 0);
      shopFront({ x: 500, w: 590, n: "국밥집", wall: "#6b3f2a", aw: [C.red, C.cream], me: true, empty: 1 }, A, 1); g.save(); g.beginPath(); g.rect(520, 560, 448, 130); g.clip(); ["curl", "glasses", "beard", "freckle"].forEach((who, i) => person({ who, x: 584 + i * 106, y: 788 + Math.abs(Math.sin(A * 6 + i)) * -5, s: 2, A: A + i, shadow: 0, turn: i < 2 ? 0.6 : -0.6, face: i % 2 ? "happy" : "wow" })); g.restore();
      const f = (v) => [mix(1190, 1040, v), mix(800, -120, v * v)]; if (u < 0.02) { glow(1190, 800, 160, 0.5, C.gold); ball(1190, 800, 24, 0.5); } else comet(trail(f, u), mix(24, 40, u), A);
    });
    flash(1 - seg(t, 52, 52.2), "#ffe9a8"); vig(0.4);
  }
  caps(t, [[39.5, 40.5, "이긴 밤은, 신나서 모인다"], [44.1, 45.4, "진 밤은, 이대로 못 가서 모인다"], [52.2, 53.9, "새 사람까지 만나고 간다"]]);
}

/* ===== 6. 창문이 켜진다 (54~64) ===== */
const MON = ["3월", "4월", "5월", "6월", "7월", "8월", "9월"];
function calendar(x, y, k, label, sub, flip = 0, snowy) { at(x, y, k, -0.03, () => { rr(-150, -165, 310, 350, 18, "rgba(6,14,20,.4)"); rr(-160, -175, 320, 350, 18, "#e9dfc8", 8); rr(-160, -175, 320, 340, 18, "#fffaf0", 8); rr(-160, -175, 320, 84, [18, 18, 0, 0], snowy ? "#4b6a78" : C.red, 8); for (const q of [-80, 80]) { circ(q, -175, 13, "#dfe8ea", 6); } txt(label, 0, -130, 58, C.white); sub(); if (flip > 0 && flip < 1) { const h = Math.cos(flip * Math.PI); g.save(); g.translate(0, -90); g.scale(1, h); g.fillStyle = h > 0 ? "#fffaf0" : "#e0d4b8"; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(-160, 0, 320, 255, 12); g.fill(); g.stroke(); g.restore(); } }); }
let seven; function sevenGrid() { if (seven) return seven; const W = 44, H = 20, c = document.createElement("canvas"); c.width = W * 8; c.height = H * 8; const q = c.getContext("2d", { willReadFrequently: true }); q.fillStyle = "#fff"; q.font = `400 ${H * 8 * 0.98}px "Do Hyeon"`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("7억", W * 4, H * 4 + 6); const d = q.getImageData(0, 0, W * 8, H * 8).data; const out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let j = 0; j < 8; j += 2) for (let i = 0; i < 8; i += 2) s += d[((y * 8 + j) * W * 8 + x * 8 + i) * 4 + 3]; out.push(s / 16 > 118); } return (seven = { W, H, out }); }
function towns(t, A) { // 강 건너까지 보이는 서울의 밤
  cover(grad(0, 0, 0, 760, [[0, "#0a1522"], [0.6, "#1b3a4c"], [1, "#3a5a62"]])); for (let i = 0; i < 60; i++) circ(rnd(i) * 1700 - 50, rnd(i + 50) * 300, 1.2 + rnd(i + 9) * 1.8, `rgba(255,246,220,${0.3 + 0.35 * Math.sin(A * 2 + i)})`);
  shape("M-100 420Q200 250 480 380Q760 270 1000 390Q1300 250 1700 420V700H-100Z", "#15303c");
  const pulse = (x0) => clamp((t - 57.7 - Math.abs(x0) / 520) * 1.2);
  for (let l = 0; l < 3; l++) for (let i = 0; i < 26; i++) { const x = -90 + i * 70 + (l % 2) * 34, near = Math.min(Math.abs(x - 400), Math.abs(x - 1180)), h = (110 + rnd(i * 7 + l * 31) * 150) * (near < 190 ? 0.62 : 1), y = 600 + l * 34; rr(x, y - h, 62, h + 60, 4, ["#1a3442", "#1d3b49", "#234452"][l], 4); for (let r = 0; r < Math.floor(h / 30); r++) for (let c = 0; c < 2; c++) { const k = rnd(i * 13 + l * 7 + r * 3 + c), on = near < 330 ? pulse(near) > k * 0.9 : k > 0.86; rr(x + 10 + c * 24, y - h + 12 + r * 30, 16, 16, 2, on ? (k > 0.5 ? "#ffe08a" : "#ffcf6d") : "#122530"); } }
  const la = pulse(0); for (const x of [400, 1180]) glow(x, 560, 420, 0.5 * la, C.gold, 240);
  at(400, 590, 0.52, 0, () => { plazaDome(0, 0, 1, A); }); // 고척
  at(1180, 596, 1, 0, () => { ell(0, 8, 190, 40, "rgba(6,14,20,.4)"); shape("M-180 -30Q-176 -92 -120 -100Q0 -62 120 -100Q176 -92 180 -30Q170 22 0 30Q-170 22 -180 -30Z", "#8fa5ad", 7); shape("M-150 -52Q0 -14 150 -52Q140 -8 0 0Q-140 -8 -150 -52Z", "#459259", 5); for (const x of [-170, -70, 70, 170]) { line([x, -60, x, -168], C.ink, 9); rr(x - 26, -196, 52, 34, 5, "#fff6d8", 5); glow(x, -178, 90, 0.7, "#fff1c4"); } }); // 잠실
  g.fillStyle = grad(0, 668, 0, 900, [[0, "#1d4a5c"], [1, "#0d2430"]]); g.fillRect(-100, 668, 1900, 300); line([-100, 668, 1800, 668], C.ink, 8); for (let i = 0; i < 40; i++) { const x = rnd(i) * 1600, n = Math.min(Math.abs(x - 400), Math.abs(x - 1180)) < 300; line([x - 26, 690 + rnd(i + 5) * 190, x + 26, 690 + rnd(i + 5) * 190], n ? `rgba(255,214,120,${0.55 * la})` : "rgba(150,208,220,.3)", 5); }
}
function s6(t, A) {
  if (t < 57.5) { // 경기가 있는 날마다 창문이 하나씩
    const k = seg(t, 54.3, 57.2, E.lin), m = Math.min(6, Math.floor(k * 7)), fl = clamp(((k * 7) % 1) * 3.4);
    const lit = (b) => { const a = b.f ? 0.12 + rnd(b.n * 3 + 1) * 1.5 : 0.04 + BLOCKS.indexOf(b) * 0.1; return clamp((k - a) * 14); };
    cam(mix(780, 820, k), mix(420, 470, k), mix(1.18, 0.9, E.io(k)), 0, () => { isoGround(A); isoDome(A, 1); isoTown(A, lit); const u = (k * 14) % 1, j = Math.floor(k * 14), P = (n) => { const b = BLOCKS[(n * 3) % 7]; return iso(b.x + b.w / 2, b.y + b.d / 2, b.h); }, a = P(j), b = P(j + 1), f = (v) => [mix(a[0], b[0], v), mix(a[1], b[1], v) - Math.sin(v * Math.PI) * 170]; if (t < 57.1) comet(trail(f, u, 10, 0.05), 22, A); });
    calendar(1330, 250, 1, MON[m], () => { for (let i = 0; i < 28; i++) { const x = -123 + (i % 7) * 41, y = -62 + Math.floor(i / 7) * 56, game = rnd(i + m * 40) > 0.42; rr(x - 16, y - 16, 32, 32, 7, game ? "#ffe3a0" : "#f1e7cf"); if (game) ball(x, y, 12, i); } }, fl);
    flash(1 - seg(t, 54, 54.3), "#ffe9a8"); vig(0.45);
  } else if (t < 61) { // 두 상권
    cam(800, 470, 1.02 + seg(t, 57.5, 61, E.lin) * 0.05, 0, () => { towns(t, A); for (const [x, n, v, a] of [[400, "고척", 1.57, 58.5], [1180, "잠실새내", 5.32, 58.9]]) { const p = seg(t, a, a + 0.3, E.back), c = seg(t, a, a + 1.2, E.out); if (p > 0) at(x, 310, p, 0, () => { line([0, 60, 0, 150], C.ink, 8); rr(-185, -92, 370, 156, 24, "#09141c", 8, C.gold); txt(n, 0, -48, 48, C.cream); txt(`+${(v * c).toFixed(1)}억 원`, 0, 18, 76, C.gold); }); } });
    flash(1 - seg(t, 57.5, 57.75), "#ffe9a8"); vig(0.35);
  } else { // 빌딩 창문이 글자가 된다
    const { W, H, out } = sevenGrid(), p = seg(t, 61, 62.2, E.lin), z = 1.28 - seg(t, 61, 62.8, E.out) * 0.28;
    cam(800, 440, z, 0, () => { cover(grad(0, 0, 0, 900, [[0, "#0a1522"], [1, "#1b3a4c"]])); glow(800, 400, 900, 0.3 * p, C.gold); rr(110, 60, 1380, 900, 14, "#1d3b49", 11); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, on = out[i] && p * 1.25 > rnd(i) + (x / W) * 0.25; const X = 140 + x * 30.1, Y = 88 + y * 33; rr(X, Y, 23, 25, 3, on ? (rnd(i + 3) > 0.4 ? "#ffd45c" : "#ffe9a8") : rnd(i + 8) > 0.97 ? "#4f6a70" : "#122530"); } g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.12 * p; g.fillStyle = "#ffb84d"; g.fillRect(110, 60, 1380, 900); g.restore(); });
    alpha(seg(t, 62.2, 62.5), () => { const a = "두 상권이 한 시즌에 더 벌 수 있는 매출 (전망)", w = textW(a, 46) + 60; rr(800 - w / 2, 690, w, 76, 16, "rgba(7,14,20,.94)", 5, C.gold); txt(a, 800, 731, 46, C.cream); });
    alpha(seg(t, 62.4, 62.7), () => { const s = "2026 정규시즌 217경기 기준 · 가정에 따라 2.6억~15.8억 원", w = textW(s, 28, "b") + 44; rr(800 - w / 2, 782, w, 50, 12, "rgba(7,14,20,.94)"); txt(s, 800, 808, 28, "#dfe9ec", { f: "b" }); });
    flash(1 - seg(t, 61, 61.2), "#ffe9a8"); vig(0.35);
  }
  caps(t, [[54.5, 57.2, "경기가 있는 밤마다, 창문이 켜진다"], [57.9, 60.8, "두 동네의 밤이, 같이 밝아진다"]]);
}

/* ===== 7. 플러그를 뽑아도 (64~74) ===== */
const RW = [["국수", "#3a4d5e", [C.yel, C.cream]], ["고기", "#50424a", [C.red, C.cream]], ["카페", "#2d4757", [C.pur, C.cream]], ["분식", "#463f55", [C.or, C.cream]], ["국밥", "#6b3f2a", ["#4a8a5a", C.cream]], ["만두", "#2a5561", [C.teal, C.cream]]].map(([n, wall, aw], i) => ({ x: 430 + i * 345, w: 328, n, wall, aw }));
const PULL = 71.6, STAMP = [67.2, 68, 68.8, 69.6, PULL + 1.3], LBL = ["방문 기록", "수수료", "광고", "B2B 연계", "새 가게"];
function generator(x, y, k, run, A) { at(x + (run ? Math.sin(A * 70) * 1.6 : 0), y, k, 0, () => { ell(0, 4, 150, 20, "rgba(6,14,20,.4)"); rr(-130, -130, 260, 120, 18, "#d8a12e", 9); rr(-130, -130, 260, 34, [18, 18, 0, 0], "#b4801c", 9); for (let i = 0; i < 4; i++) line([46 + i * 18, -80, 46 + i * 18, -34], C.ink, 6); circ(-64, -54, 29, run ? "#ffe9a8" : "#5b6d77", 7); txt("₩", -64, -51, 34, C.ink); rr(-96, -156, 70, 28, 6, "#5b6d77", 7); for (const q of [-84, 84]) circ(q, -6, 19, "#2c3f4d", 8); if (run) for (let i = 0; i < 4; i++) { const p = (A * 1.1 + i / 4) % 1; alpha(0.5 * (1 - p), () => circ(118 + p * 60, -140 - p * 110, 12 + p * 24, "#b9c7cc")); } }); }
const cable = (x0, y0, x1, y1, sag, c, w) => { for (const [cc, ww] of [[C.ink, w + 7], [c, w]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); g.strokeStyle = cc; g.lineWidth = ww; g.stroke(); } };
const onCable = (x0, y0, x1, y1, sag, u) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, a = 1 - u; return [a * a * x0 + 2 * a * u * mx + u * u * x1, a * a * y0 + 2 * a * u * my + u * u * y1]; };
export function stampQR(x, y, k, p) { if (p <= 0) return; at(x, y, k * mix(2.2, 1, E.back(clamp(p))), -0.12, () => { rr(-62, -62, 124, 124, 16, C.gold, 8); rr(-50, -50, 100, 100, 10, null, 4, C.red); for (const [a, b] of [[-34, -34], [10, -34], [-34, 10]]) { rr(a, b, 25, 25, 4, null, 6, C.red); g.fillStyle = C.red; g.fillRect(a + 9, b + 9, 7, 7); } g.fillStyle = C.red; for (const [a, b] of [[12, 12], [26, 12], [19, 24], [33, 28], [12, 30]]) g.fillRect(a - 2, b - 2, 8, 8); }); }
function s7(real, A) {
  if (real >= 66.8 && real < 69.6) return station(real, A);
  const t = real < 66.8 ? real : real - 3; // 통로 장면만큼 미룬다
  const start = 65.1, off = t >= PULL, links = STAMP.map((v) => seg(t, v + 0.15, v + 0.55, E.out));
  const flick = kf(t, [[PULL, 1], [PULL + 0.06, 0.12, E.lin], [PULL + 0.55, 0.12], [PULL + 0.62, 0.8, E.lin], [PULL + 0.7, 0.35, E.lin], [PULL + 0.85, 1, E.lin]]);
  const lit = (i) => { const base = i === 0 ? kf(t, [[start, 0], [start + 0.08, 0.8, E.lin], [start + 0.16, 0.2], [start + 0.3, 0.75]]) : 0.0, l = i === 0 ? links[0] * 0.25 : links[i - 1]; return clamp((base + l) * (t >= PULL ? flick : 1)); };
  const p1 = seg(t, 66.5, 67.4, E.io), p2 = seg(t, 70.6, 71.3, E.io), p3 = seg(t, 72.4, 73.6, E.io);
  const v0 = [470, 560, 1.22], v1 = [1260, 440, 0.66], v2 = [420, 640, 1.3], v3 = [1235, 430, 0.64];
  const [x, y, z] = t < 66.5 ? v0 : t < 70.6 ? zoomTo(p1, v0, v1) : t < 72.4 ? zoomTo(p2, v1, v2) : zoomTo(p3, v2, v3);
  cam(x, y, z, 0, () => {
    alleyBack(x * 0.6, A); alleyGround(); RW.forEach((s, i) => shopFront(s, A, lit(i)));
    // 발전기에서 첫 가게로 가는 전선. 뽑으면 바닥에 떨어진다
    const run = t > start - 0.1 && !off, px = 330, py = 786; cable(220, 800, off ? mix(330, 300, seg(t, PULL, PULL + 0.3)) : 445, off ? 856 : 690, 60, "#e2702a", 8);
    if (!off) { rr(432, 664, 30, 44, 6, "#dfe8ea", 5); } else { at(mix(330, 300, seg(t, PULL, PULL + 0.3)), 856, 1, 0.3, () => { rr(0, -14, 40, 28, 6, "#e2702a", 6); line([40, -7, 58, -7], "#dfe8ea", 5); line([40, 7, 58, 7], "#dfe8ea", 5); }); }
    generator(130, 850, 1.12, run, A); tag("지원금", 120, 644, { size: 50, on: true, stem: 40, p: clamp((t - 64.3) / 0.25) });
    // 가게끼리 잇는 전선
    links.forEach((l, i) => { if (l <= 0) return; const a = RW[i], b = RW[i + 1], X0 = a.x + a.w / 2, X1 = b.x + b.w / 2, Y = 262; cable(X0, Y, mix(X0, X1, l), mix(Y, Y, l), -90 * l, C.gold, 9 * (off ? 0.6 + flick * 0.6 : 1)); for (let k = 0; k < 3; k++) { const u = (A * 0.7 + k / 3) % 1; if (u < l) { const [qx, qy] = onCable(X0, Y, X1, Y, -90, u); won("₩", qx, qy, 0.72); } } tag(LBL[i], (X0 + X1) / 2, 120, { size: 64,  p: clamp((t - STAMP[i] - 0.45) / 0.22) }); });
    // 손님과 QR 도장
    RW.slice(1, 5).forEach((s, i) => { const v = STAMP[i], X = s.x + s.w / 2, p = seg(t, v - 0.7, v, E.out); if (p <= 0) return; const gst = ["glasses", "freckle", "fairy", "beard"][i]; person({ who: gst, x: mix(X - 250, X - 30, p), y: 876, s: 3.5, A: A + i, turn: 0.6, ...(p < 0.98 ? walk(A * 8 + i, 1) : { hl: [-18, -28], hr: [24, -74] }), ir: () => rr(-8, -25, 16, 28, 4, "#16222b", 2.2), face: p > 0.98 ? "happy" : "smile", up: p > 0.98 ? Math.abs(Math.sin(A * 6 + i)) * 4 : 0 }); stampQR(X + 96, 600, 1, (t - v) / 0.2); if (t - v > 0 && t - v < 0.4) burst(X + 96, 600, 70, 150 + (t - v) * 200, 12, C.gold, 10 * (1 - (t - v) / 0.4)); });
    // 전류처럼 전선을 타는 공
    { const q = links.reduce((a, b) => a + b, 0); if (q > 0) { const i = Math.min(4, Math.floor(Math.min(q, 4.999))), a = RW[i], b = RW[i + 1], u = q >= 4 && q < 4.001 ? 0 : q - i, [bx, by] = onCable(a.x + a.w / 2, 262, b.x + b.w / 2, 262, -90, q === 5 ? 1 : u); glow(bx, by - 26, 190, 0.8, C.gold); ball(bx, by - 26, 34, A * 5); } }
    tag("사장님 부담 0원", 925, 590, { size: 52, p: clamp((t - 65.6) / 0.25) * (1 - seg(t, 66.7, 66.8)) });
    const yank = seg(t, PULL - 0.25, PULL, E.in), amazed = t > PULL + 0.85;
    person({ who: "owner", x: 330, y: 876, s: 3.5, A, turn: t < 66.6 ? (t < start ? -0.7 : 0.6) : amazed ? 0.9 : -0.3, hl: t < start ? [-30, -40 - Math.abs(Math.sin(t * 9)) * 20] : yank > 0 && !amazed ? mixA([-14, -30], [-28, -22], yank) : amazed ? [-25, -90] : [-18, -28], hr: amazed ? [25, -90] : t > 70.6 && t < PULL ? [26, -46] : [18, -28], face: t < start ? "tense" : t < 70.8 ? "happy" : amazed ? "wow" : "closed", up: amazed ? Math.abs(Math.sin(A * 7)) * 8 : 0, lean: t < start ? -0.08 : 0 });
    if (off && flick < 0.6) dim(0.3);
    if (amazed) confetti(t - PULL - 0.85, 80, 300, 2300, 700, 8);
  });
  bubble("뽑았는데… 안 꺼지네?!", 520, 340, { p: clamp((t - PULL - 0.95) / 0.22) * (1 - seg(t, 73.75, 73.95)), size: 62, kind: "gold", tail: [236, 560], A: A * 3 });
  alpha(seg(t, 67.6, 68) * (1 - seg(t, 70.5, 70.7)), () => note("본선 이후 계획 · 제휴는 협의 전")); if (real < 66.8) note("지원 기관과 금액은 협의 전"); flash(1 - seg(t, 64, 64.25), "#ffe9a8"); if (real >= 69.6) flash(1 - seg(real, 69.6, 69.8), "#ffe9a8"); vig(0.4);
  caps(t, [[64.4, 66.7, "첫 불은, 지원금으로 켠다"], [67.4, 70.4, "손님이 인증할 때마다, 가게끼리 이어진다"], [72.5, 73.9, "지원금이 끝나도, 켜져 있다"]]);
}

/* 역 통로(개념 시안). 나가는 길에 이벤트를 먼저 만난다 */
function station(t, A) {
  const W = (d, s, y) => [800 + d * 1000 * s, 400 + y * s], Q = (d, s0, s1, y0, y1, c, lw = 0) => poly([W(d, s0, y0), W(d, s1, y0), W(d, s1, y1), W(d, s0, y1)], c, lw), p = seg(t, 66.8, 69.6, E.lin), F = 0.17;
  cam(800, 452, 1.02 + p * 0.1, 0, () => {
    cover("#24364f"); const n = [[-1000, -560], [1000, -560], [1000, 560], [-1000, 560]], at2 = (s) => n.map(([x, y]) => [800 + x * s, 400 + y * s]), a = at2(1.3), b = at2(F);
    poly([a[0], a[1], b[1], b[0]], "#16233a"); poly([a[0], b[0], b[3], a[3]], "#2a3f63"); poly([a[1], b[1], b[2], a[2]], "#2a3f63"); poly([a[3], a[2], b[2], b[3]], "#3a8250");
    for (let i = 0; i < 7; i++) { const s = F + 0.06 + ((i / 7 + p * 0.28) % 1) ** 2 * 1.05; poly([[800 - 330 * s, 400 - 556 * s], [800 + 330 * s, 400 - 556 * s], [800 + 330 * s * 1.1, 400 - 556 * s * 1.1], [800 - 330 * s * 1.1, 400 - 556 * s * 1.1]], "#fff6d8"); }
    for (const d of [-1, 1]) { line([800 + d * 1000 * F, 400 + 560 * F, 800 + d * 1300, 400 + 728], C.ink, 7); line([800 + d * 1000 * F, 400 - 560 * F, 800 + d * 1300, 400 - 728], C.ink, 7); poly([[800 + d * 300 * F, 400 + 560 * F], [800 + d * 330 * F, 400 + 560 * F], [800 + d * 430 * 1.3, 400 + 728], [800 + d * 390 * 1.3, 400 + 728]], "rgba(255,255,255,.85)"); }
    glow(800, 400, 420, 0.8, C.gold); rr(800 - 1000 * F, 400 - 560 * F, 2000 * F, 1120 * F, 4, "#ffd45c", 7); txt("골목 가는 길", 800, 388, 50, "#4a2706"); line([740, 436, 856, 436], "#4a2706", 8); line([838, 420, 858, 436, 838, 452], "#4a2706", 8);
    // 왼쪽 벽: 굿즈 진열
    Q(-1, 1.02, 0.42, -330, 330, "#8a5a33", 9); for (let j = 0; j < 3; j++) { const y = -316 + j * 216; Q(-1, 1.0, 0.43, y, y + 190, "#4e2e18", 4); for (let i = 0; i < 4; i++) { const s = 0.92 - i * 0.135, [x, yy] = W(-1, s, y + 150), c = [C.or, C.teal, C.red, C.grn, C.pur, C.gold][(i + j * 2) % 6]; if (j === 1) ball(x, yy - 34 * s, 40 * s, i); else at(x, yy, s * 1.5, 0, () => { shape("M-34 10Q-36 -36 0 -38Q36 -36 34 10Z", c, 5); shape("M-36 8Q0 -6 56 14Q50 26 -34 18Z", tint(c, "#0d1a22", 0.25), 5); }); } }
    // 오른쪽 벽: 응모 QR
    Q(1, 0.75, 0.39, -330, 300, C.white, 10); const cell = (i, j, c) => { const N = 9, s = (v) => 1 / mix(1 / 0.715, 1 / 0.41, v / N), y = (v) => -285 + v * 60; poly([W(1, s(i), y(j)), W(1, s(i + 1), y(j)), W(1, s(i + 1), y(j + 1)), W(1, s(i), y(j + 1))], c, 1, c); };
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const f = [[0, 0], [6, 0], [0, 6]].find(([x, y]) => i >= x && i < x + 3 && j >= y && j < y + 3); if (f ? !(i === f[0] + 1 && j === f[1] + 1) : rnd(i * 11 + j * 3) > 0.5) cell(i, j, C.ink); }
    const sc = (Math.sin(t * 5) + 1) / 2; Q(1, 0.725, 0.405, -290 + sc * 520, -264 + sc * 520, "rgba(255,180,40,.75)");
    // 머리 위 전광판
    at(800, 196, 1, 0, () => { for (const x of [-300, 300]) line([x, -400, x, -70], C.ink, 11); glow(0, 0, 520, 0.4, C.gold); rr(-400, -84, 800, 168, 20, "#10181e", 10); rr(-384, -68, 768, 136, 10, "#0a1219"); txt("오늘 밤 골목", 0, -34, 42, "#a9cdd6"); g.save(); g.beginPath(); g.rect(-380, -6, 760, 70); g.clip(); const L = ["국밥집  지면 튀김", "고깃집  안타 10개면 찌개", "카페  도루 하나면 와플"], q = (t - 66.8) / 0.95, i = Math.floor(q), f = E.io(clamp((q - i - 0.7) / 0.3)); txt(L[i % 3], 0, 28 - f * 84, 56, C.gold); txt(L[(i + 1) % 3], 0, 112 - f * 84, 56, C.gold); g.restore(); });
    // 나가는 사람들과 바닥을 구르는 공
    const ps = Array.from({ length: 9 }, (_, i) => ({ i, s: 0.3 + (((i * 0.117 + (1 - p) * 0.2) % 1)) * 0.75, d: (i % 2 ? 1 : -1) * (430 + rnd(i) * 260) })).sort((m, o) => m.s - o.s);
    for (const q of ps) if (q.s < 0.82) person({ who: extra(q.i + 2), x: 800 + q.d * q.s, y: 400 + 560 * q.s, s: 3.5 * q.s, A: A + q.i, back: true, turn: 0, ...walk(A * 7 + q.i, 0.8) });
    const f = (v) => { const s = 1 / mix(1 / 1.15, 1 / 0.2, v); return [800 + Math.sin(v * 5) * 60 * s, 400 + 530 * s]; }, u = seg(t, 67, 69.6, E.sine), bs = 1 / mix(1 / 1.15, 1 / 0.2, u); comet(trail(f, u, 14, 0.02), 62 * bs, A);
    person({ who: "curl", x: 470, y: 900, s: 4, A, turn: 0.55, hl: [-18, -30], hr: [27, -84], face: "wow", up: Math.abs(Math.sin(A * 5)) * 2 });
    person({ who: "glasses", x: 1130, y: 905, s: 4, A: A + 1, turn: 0.85, hl: [-16, -30], hr: [28, -62], arms: "front", ir: () => { rr(-8, -25, 16, 29, 4, "#16222b", 2.2); rr(-5.6, -22.5, 11.2, 24, 2, C.gold); }, face: "happy" });
  });
  note("개념 시안 · 장소는 협의 전"); flash(1 - seg(t, 66.8, 67), "#ffe9a8"); flash(seg(t, 69.4, 69.6), "#ffe9a8"); vig(0.35);
  caps(t, [[67.1, 69.4, "역으로 가는 길에서, 먼저 만난다"]]);
}

/* ===== 8. 경기가 없는 겨울 (74~84) ===== */
export const MO = [["10월", "우승팀 예측", "cup"], ["11월", "FA 행선지 예측", "bag"], ["12월", "시상식 예측", "glove"], ["1월", "스프링캠프 응원", "palm"], ["2월", "FA 결과 확인", "mail"], ["3월", "새 시즌 순위 예측", "rank"]];
export const ICON = {
  cup: () => { shape("M-24 -26H24Q24 8 0 12Q-24 8 -24 -26Z", C.gold, 3.4); shape("M-24 -20Q-42 -18 -36 -2Q-30 8 -18 2M24 -20Q42 -18 36 -2Q30 8 18 2", null, 4.5); rr(-5, 11, 10, 12, 2, C.gold, 3); rr(-18, 22, 36, 9, 3, "#8a5230", 3); },
  bag: () => { rr(-32, -14, 64, 44, 8, "#c2702f", 3.4); rr(-12, -26, 24, 14, 5, null, 5); line([-32, 4, 32, 4], "#7c431a", 4); circ(0, 5, 6, C.gold, 2.6); },
  glove: () => { at(0, 22, 1.5, 0, () => shape("M-18 -2Q-24 -20 -18 -28Q-12 -34 -9 -22Q-8 -36 0 -35Q6 -34 6 -22Q12 -32 17 -25Q20 -14 16 -2Q0 8 -18 -2Z", C.gold, 2.6)); ball(4, -2, 12, 0.4); },
  palm: () => { shape("M-4 30Q2 4 -4 -8L4 -8Q10 6 8 30Z", "#a5672f", 3); for (const r of [-1.3, -0.6, 0.2, 0.9, 1.5]) at(0, -10, 1, r, () => shape("M0 0Q-10 -18 -2 -36Q12 -18 0 0Z", "#4a8a5a", 3)); ball(26, 22, 10, 0.2); },
  mail: () => { rr(-36, -20, 72, 48, 5, C.white, 3.4); line([-36, -18, 0, 10, 36, -18], C.ink, 3.4); circ(24, 22, 14, "#3d7a4a", 3); line([17, 22, 22, 28, 31, 16], C.white, 4.5); },
  rank: () => { [[-30, 18, "#c9d4d2", "2"], [0, 34, C.gold, "1"], [30, 10, "#c98a57", "3"]].forEach(([x, h, c, n]) => { rr(x - 15, 30 - h, 30, h, 3, c, 3); }); ball(0, -18, 12, 0.3); },
};
const WS = MO.map((m, i) => ({ x: 120 + i * 560, w: 470, n: ["국숫집", "고깃집", "카페", "분식집", "국밥집", "만둣집"][i], wall: ["#3a4d5e", "#50424a", "#2d4757", "#463f55", "#6b3f2a", "#2a5561"][i], aw: [[C.yel, C.cream], [C.red, C.cream], [C.pur, C.cream], [C.or, C.cream], ["#4a8a5a", C.cream], [C.teal, C.cream]][i] }));
const GANG = ["freckle", "beard", "curl", "fairy", extra(3), extra(8), extra(5), extra(10), extra(13), extra(1), extra(6)];
function snowRoof(s) { const h = 430 + rnd(s.x) * 70, y = GY - h; g.beginPath(); g.moveTo(s.x - 12, y); g.quadraticCurveTo(s.x + s.w / 2, y - 46, s.x + s.w + 12, y); for (let i = 6; i >= 0; i--) g.quadraticCurveTo(s.x + ((i + 0.5) / 7) * s.w, y + 26, s.x + (i / 7) * s.w, y + 4); g.closePath(); g.fillStyle = "#f2f8fa"; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6; g.stroke(); }
function ticket(x, y, k, r) { at(x, y, k, r, () => { glow(0, 0, 420, 0.6, C.gold); rr(-190, -82, 380, 164, 18, "#ffd45c", 8); g.save(); g.setLineDash([11, 9]); line([96, -70, 96, 70], "rgba(60,36,4,.5)", 5); g.restore(); txt("개막전 밤", -48, -32, 44, "#4a2706"); txt("응모권", -48, 28, 66, C.red); ball(144, 0, 32, 0.4); }); }
function s8(t, A) {
  const base = (cx) => { alleyBack(cx, A); dim(0.16, "#27445a"); g.fillStyle = grad(0, GY, 0, 1100, [[0, "#dfeaef"], [1, "#93aebb"]]); g.fillRect(-2000, GY, 8000, 800); line([-2000, GY, 6000, GY], C.ink, 8); };
  if (t < 76.2) { // 불 꺼진 돔, 눈 오는 골목
    const p = seg(t, 74, 76.2, E.lin);
    cam(800 + p * 30, 500, 1.1, 0, () => { base(800); for (const s of [{ x: -260, w: 430, n: "우동", wall: "#2a5561", aw: [C.teal, C.cream], empty: 1 }, { x: 1180, w: 470, n: "국숫집", wall: "#3a4d5e", aw: [C.yel, C.cream], empty: 1 }]) { shopFront(s, A, 0); snowRoof(s); } person({ who: "glasses", x: mix(560, 720, p), y: 868, s: 3.5, A, turn: 0.6, ...walk(A * 4.6, 0.6), tilt: 0.1, face: "miss" }); });
    snow(A); calendar(1150, 300, 0.95, "10월", () => { txt("경기 없음", 0, 0, 62, "#4b6a78"); txt("다음 경기 5달 뒤", 0, 78, 34, "#8a7a5c"); }, 0, 1);
    bubble("이제 뭐 하지…", 520, 220, { p: clamp((t - 74.7) / 0.25) * (1 - seg(t, 76, 76.2)), size: 60, kind: "ghost", tail: [660, 440], A }); flash(1 - seg(t, 74, 74.3), "#e6f2f6");
  } else if (t < 81.3) { // 한 달에 한 번, 가게 하나. 걸을수록 일행이 는다
    const u = kf(t, [[76.2, -0.25], [81.1, 5.12, E.lin]]), i0 = clamp(Math.round(u), 0, 5), cx = WS[0].x + WS[0].w / 2 + u * 560, n = Math.min(12, 1 + Math.floor(clamp((u + 0.2) / 4.6) * 11.2));
    cam(cx, 486, 0.98, 0, () => {
      base(cx); WS.forEach((s, i) => { if (Math.abs(s.x + s.w / 2 - cx) > 1200) return; const on = clamp((u - i + 0.62) * 5); shopFront(s, A, on); snowRoof(s); const p = clamp((u - i + 0.5) * 3.2); if (p > 0) { const X = s.x + s.w / 2; line([X, 60, X, 330], C.ink, 6); at(X, 170, E.back(p), Math.sin(A * 1.5 + i) * 0.012, () => { rr(-206, -134, 412, 268, 20, "rgba(6,14,20,.35)"); rr(-212, -140, 424, 268, 20, "#fffaf0", 8); rr(-212, -140, 424, 72, [20, 20, 0, 0], ["#b8741a", "#a5372f", "#8a6a16", "#3d7a4a", "#4b6a78", C.red][i], 8); txt(MO[i][0], 0, -101, 54, C.white); at(0, -8, 1.35, 0, () => ICON[MO[i][2]]()); txt(MO[i][1], 0, 84, 48, "#2b2418"); }); } });
      bulbs(-700, 4400, 296, A, 1);
      GANG.slice(0, n - 1).forEach((who, k) => { const born = k / 11.2 * 4.6 - 0.2 + 0.2, a = clamp((u - born) * 3), X = cx - 130 - (k % 6) * 92 - (k > 5 ? 46 : 0); person({ who, x: mix(X - 900, X, E.out(a)), y: k > 5 ? 826 : 880, s: k > 5 ? 2.7 : 3, A: A + k, turn: 0.8, ...walk(A * 7.4 + k, 1), face: k % 2 ? "happy" : "smile" }); });
      person({ who: "glasses", x: cx + 20, y: 886, s: 3.3, A, turn: 0.8, ...walk(A * 7.4, 1), hr: [26, -70 + Math.sin(A * 7) * 4], ir: () => at(0, -14, 1, -0.1, () => { rr(-13, -20, 26, 34, 3, C.white, 2.4); for (let q = 0; q < 3; q++) { line([-8, -12 + q * 8, -5, -9 + q * 8, -1, -15 + q * 8], C.red, 2); line([2, -12 + q * 8, 9, -12 + q * 8], "#8a7a5c", 2); } }), mr: "front", face: "happy" });
    });
    snow(A, 80, 0.8); at(1390, 700, 1, 0, () => { const full = n >= 12, b = full ? 1 + Math.sin(A * 9) * 0.03 : 1; at(0, 0, b, 0, () => { rr(-170, -62, 340, 124, 24, full ? C.gold : "#09141c", 7, full ? C.ink : C.gold); txt(full ? "12명! 열려요" : `${n} / 12명`, 0, 4, full ? 52 : 62, full ? C.ink : C.gold); }); });
    flash(1 - seg(t, 76.2, 76.45), "#e6f2f6");
  } else { // 같이 맞춰 본다. 눈이 꽃잎으로 바뀐다
    const sp = seg(t, 82.4, 83.2, E.io), open = seg(t, 81.6, 81.9, E.back), tk = seg(t, 82.5, 82.9, E.back);
    cam(800, 480, 1.04 + seg(t, 81.3, 84, E.lin) * 0.05, 0, () => {
      cover("#7d4f2b"); for (let x = -80; x < 1700; x += 92) line([x, -200, x, 900], "rgba(50,26,10,.24)", 4); rr(330, 60, 940, 420, 16, "#14222d", 12); g.save(); g.beginPath(); g.rect(338, 68, 924, 404); g.clip(); g.fillStyle = tint("#27445a", "#f6c9b0", sp); g.fillRect(338, 68, 924, 404); g.save(); g.globalAlpha = 1; shape("M300 420Q500 330 760 400Q1000 320 1300 420V520H300Z", tint("#dfeaef", "#8fbf7a", sp)); g.restore(); if (sp < 1) alpha(1 - sp, () => snow(A, 70)); if (sp > 0) { alpha(sp, () => { for (const [a, b, r] of [[430, 190, 90], [540, 150, 80], [1150, 170, 100], [1060, 130, 70]]) circ(a, b, r, "#ffc4d3", 6, "#c97a92"); petals(A); }); } g.restore(); line([800, 60, 800, 480], C.ink, 9); g.fillStyle = "#5c361c"; g.fillRect(-300, 560, 2300, 600); line([-300, 560, 2000, 560], "#3b200f", 8);
      for (const x of [170, 1430]) { glow(x, 120, 420, 0.36, "#ffb84d"); at(x, 70, 1, 0, () => { line([0, -400, 0, 0], C.ink, 5); shape("M-16 0H16L56 46H-56Z", "#c2452c", 6); ell(0, 48, 40, 9, "#fff3c9", 4); }); }
      ["beard", "curl", "glasses", "fairy", "freckle"].forEach((who, i) => { const x = 240 + i * 280, y = 930, hit = i === 1 || i === 3; person({ who, x, y, s: 3.8, A: A + i, shadow: 0, turn: (800 - x) / 600, hl: hit && open > 0.5 ? [-25, -90] : [-13, -46], hr: open > 0.5 ? (hit ? [25, -90] : [13, -46]) : [13, -46], face: open > 0.5 ? (hit ? "wow" : ["happy", "", "happy", "", "aww"][i]) : "tense", up: hit ? Math.abs(Math.sin(A * 8 + i)) * 10 * open : 0 }); if (!hit || open < 0.5) at(x, 742, 1, Math.sin(A * 2 + i) * 0.04, () => { rr(-46, -54, 92, 104, 6, C.white, 6); for (let q = 0; q < 3; q++) { circ(-26, -30 + q * 27, 8, null, 4, open > 0.5 && rnd(i * 3 + q) > 0.5 ? C.red : "#b9ad92"); line([-8, -30 + q * 27, 34, -30 + q * 27], "#b9ad92", 5); } }); });
      table(60, 1540, 800, A);
    });
    if (tk > 0) ticket(800, mix(1000, 300, tk), 1.15, Math.sin(A * 2.4) * 0.04 - 0.04);
    bubble("맞았다!", 520, 230, { p: clamp((t - 81.7) / 0.2) * (1 - seg(t, 82.5, 82.65)), size: 88, kind: "gold", tail: [520, 440], A: A * 4 });
    flash(1 - seg(t, 81.3, 81.5), "#ffe9a8"); flash(seg(t, 83.75, 84), "#fff1c4");
  }
  note("본선 이후 계획 · 예측은 무료"); vig(0.32);
  caps(t, [[76.6, 79, "겨울엔, 한 달에 한 번 모인다"], [79.2, 81.2, "예상을 적고, 맞춰 보러 다시 온다"], [82.7, 83.9, "그리고 개막, 다시 골목으로"]]);
}

/* ===== 9. 공이 돌아온다 (84~90) ===== */
const LAST = ST9(); function ST9() { return [["국숫집", "#3a4d5e", [C.yel, C.cream]], ["고깃집", "#50424a", [C.red, C.cream]], ["튀김", "#2f5f6b", ["#ff5b3a", C.cream]], ["카페", "#2d4757", [C.pur, C.cream]], ["분식집", "#463f55", [C.or, C.cream]]].map(([n, wall, aw], i) => ({ x: -320 + i * 460, w: 430, n, wall, aw })); }
function s9(t, A) {
  const c = 85.5;
  if (t < 86.4) { // 다시 글러브로
    const u = seg(t, 84, c, E.in), got = t >= c, d = t - c, z = mix(1.1, 1.75, seg(t, 84.2, c, E.io)) + (got ? Math.exp(-d * 10) * 0.07 : 0);
    cam(mix(800, 830, seg(t, 84, c)), mix(430, 480, seg(t, 84, c, E.io)), z, 0, () => {
      alleyBack(800, A); alleyGround(); LAST.forEach((s) => shopFront(s, A, 0.9)); bulbs(-600, 2200, 196, A); strollers(t, A, 800, 9, { skip: [800, 190] });
      person({ who: "glasses", x: 800, y: 878, s: 4, A, turn: 0.4, tilt: got ? 0 : -0.08, hl: [-18, -30], hr: mixA([20, -34], [24, -90], seg(t, 84.5, 85.2)), ir: () => { at(0, 0, 1.25, 0, () => mitt(got, false)()); }, mr: "front", face: got ? "happy" : "wow", up: got ? Math.abs(Math.sin(d * 8)) * 6 : 0 });
      const f = (v) => [mix(1480, 905, v), mix(-260, 488, v) - Math.sin(v * Math.PI) * 60]; if (!got) comet(trail(f, u, 18, 0.016), mix(34, 24, u), A); else burst(905, 480, 60 + d * 220, 150 + d * 420, 16, C.gold, 14 * Math.max(0, 1 - d / 0.45));
    });
    if (got) bubble("팡!", 1260, 190, { p: clamp(d / 0.12) * (1 - seg(t, 86.1, 86.3)), size: 120, kind: "red", tail: [985, 470], A: A * 4 });
    flash(1 - seg(t, 84, 84.25), "#fff1c4"); if (got) flash(0.7 * (1 - seg(d, 0, 0.18)), "#fff"); vig(0.35);
  } else {
    const p = seg(t, 86.4, 88, E.out), z = mix(1.5, 0.9, p);
    cam(800, mix(640, 560, p), z, 0, () => {
      alleyBack(800, A); alleyGround(); LAST.forEach((s) => shopFront(s, A, 1)); bulbs(-600, 2200, 196, A); strollers(t, A, 800, 12, {});
      [["freckle", 330], ["beard", 480], ["curl", 630], ["glasses", 800], ["owner", 970], ["fairy", 1120], [extra(4), 1270]].forEach(([who, X], i) => { const hold = who === "glasses"; person({ who, x: X, y: 892 + (i % 2) * 8, s: 3.1, A: A + i, turn: (800 - X) / 700, ...(hold ? { hl: [-20, -27], hr: [27, -82], ir: () => { glow(0, -8, 60, 0.9, C.gold); ball(0, -8, 12, 0.4 + A * 0.4); }, mr: "front" } : blend(POSE.stand, POSE.cheer, who === "owner" ? 0 : 0.5 + 0.5 * Math.sin(A * 1.3 + i * 1.7))), up: Math.abs(Math.sin(A * 3.2 + i * 0.9)) * 6, face: ["happy", "wow", "grin"][i % 3] }); if (who === "owner") plate(X, 892 - 44 * 3.1, 1.2, A); });
      confetti(t - 86.4, 80, 200, 1400, 900, 12);
    });
    g.save(); g.globalAlpha = 0.86 * seg(t, 86.7, 87.4); cover(grad(0, 0, 0, 500, [[0, "#07111a"], [0.6, "rgba(7,17,26,.82)"], [1, "rgba(7,17,26,0)"]])); g.restore();
    alpha(seg(t, 87, 87.4), () => txt("우리는 쿠폰이 아니라", 800, 118, 78, C.cream, { sw: 14, st: C.ink }));
    [..."기대감을 팝니다"].reduce((x, ch, i) => { const w = textW(ch, 158), t0 = 87.7 + i * 0.11, on = t < t0 ? 0 : kf(t - t0, [[0, 1], [0.05, 0.25, E.lin], [0.1, 1, E.lin]]); if (on > 0) glow(x + w / 2, 262, 170, 0.45 * on, C.gold); if (t > 87.35) txt(ch, x + w / 2, 262, 158, tint("#3b4c56", C.gold, on), { sw: 18, st: C.ink }); return x + w; }, 800 - textW("기대감을 팝니다", 158) / 2);
    alpha(seg(t, 88.8, 89.2), () => { rr(660, 356, 280, 76, 38, "rgba(7,14,20,.92)", 5, C.gold); lantern(704, 394, 1.05, 1, A); txt("골목점등", 730, 397, 50, C.cream, { al: "left" }); });
    flash(1 - seg(t, 86.4, 86.6), "#ffe9a8"); vig(0.3);
  }
}
export const part2 = (t, A) => (t < 54 ? s5(t, A) : t < 64 ? s6(t, A) : t < 77 ? s7(t, A) : t < 87 ? s8(t - 3, A) : s9(Math.min(t, 93) - 3, A));
