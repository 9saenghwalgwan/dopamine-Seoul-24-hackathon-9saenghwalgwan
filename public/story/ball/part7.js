// MLB 중계 화면처럼 보여 주는 삼진 11개, 쿠폰 100장이 하나둘씩 피자로 바뀌는 비교
import { g, C, TAU, E, clamp, mix, seg, rnd, at, alpha, shape, rr, circ, ell, line, poly, txt, textW, glow, grad, person, extra, bubble, burst, confetti, bat, ball } from "../art.js";
import { cam, cover, kcard, stand, rail } from "./world2.js";
import { mixA, flash, vig, comet, trail } from "./kit.js";

/* ---------- 중계 자막판: 로고 없이 글자로만 ---------- */
function bug(p, k, hot, y = 706) {
  if (p <= 0) return; const x = mix(-900, 56, p), f = Math.floor(k), q = k - f;
  rr(x, y, 800, 138, 18, "#0b1a2c", 7); g.save(); g.beginPath(); g.roundRect(x, y, 800, 138, 18); g.clip(); g.fillStyle = "#b3262e"; g.fillRect(x, y, 232, 138); g.fillStyle = hot ? C.gold : "#173152"; g.fillRect(x + 560, y, 240, 138);
  txt("삼진", x + 622, y + 72, 44, hot ? C.ink : C.cream); for (const [n, dy] of [[f, -q * 138], [f + 1, (1 - q) * 138]]) txt(String(n), x + 728, y + 74 + dy, 104, hot ? C.ink : "#ffb55a"); g.restore();
  rr(x, y, 800, 138, 18, null, 7, C.ink); txt("MLB", x + 116, y + 74, 96, C.white);
  txt("메이저리그", x + 258, y + 46, 40, "#a9cdd6", { al: "left" }); txt("신시내티 홈경기", x + 258, y + 96, 44, C.white, { al: "left" });
}
const PIT = { c: "#b3262e", skin: 1, kit: "w", num: "27", hair: "#1f1a1c", pants: "#fbf8f0", belt: "#7a1a20", seed: 31 }, HIT = { c: "#4b6a86", skin: 2, kit: "c", num: "8", hair: "#1f1a1c", pants: "#c3ccd2", helmet: true, seed: 32 },
  CAT = { c: "#b3262e", skin: 0, kit: "w", num: "", hair: "#1f1a1c", pants: "#fbf8f0", helmet: true, mask: true, gear: "#7a1a20", seed: 33 }, UMP = { c: "#26313b", skin: 1, kit: "c", num: "", hair: "#2a1c18", pants: "#55616b", seed: 34 };
// 순서: 삼진 10개 → 관중이 기대하며 외친다 → 마지막 공 → 피자 쿠폰
const GAME = 2.7, HOLD = 0.28, T1 = 1.3, T2 = T1 + 2.5, T3 = T2 + GAME - HOLD; export const MLB = T3 + 2.1;
const FANS = [4, 9, 1, 12, 6];
/** 기대: 박자에 맞춰 손뼉을 치며 점점 크게 외친다 */
function hope(t, A) {
  const p = seg(t, 0, 2.5, E.lin), ph = t * Math.PI * 1.9, beat = Math.abs(Math.sin(ph)), grow = mix(84, 128, p);
  cam(800, 480, 1.03 + p * 0.1, Math.sin(t * 3) * 0.008, () => {
    stand(A, 0.6 + p * 0.5, 0.2);
    FANS.forEach((e, i) => { const x = 210 + i * 300, up = Math.abs(Math.sin(ph + i * 0.25)) * (4 + p * 9), clap = 4 + beat * 13;
      person({ who: { ...extra(e), num: "" }, x, y: 968, s: 4, A: A + i, shadow: 0, turn: (2 - i) * 0.2, up, hl: i === 2 ? [-15, -88] : [-clap, -56], hr: i === 2 ? [15, -88] : [clap, -56], arms: "front", face: i === 2 ? "wow" : i % 2 ? "wow" : "smile" });
      if (i === 2) at(x, 520 - up * 4, 1 + beat * 0.05, Math.sin(t * 5) * 0.05, () => kcard(-62, -84, 124, 168, { blank: 1, blink: 0.45 + 0.55 * beat })); });
    rail(800);
  });
  bubble("Pizza!", 440, 330, { p: clamp((t - 0.3) / 0.18), size: grow + beat * 12, kind: "gold", tail: [500, 520], A: A * 4 }); bubble("Pizza!", 1180, 320, { p: clamp((t - 0.82) / 0.18), size: grow + (1 - beat) * 12, kind: "red", tail: [1110, 520], A: A * 4 + 1 });
  bug(1, 10, 0, 40); vig(0.3);
}
/** 환호: 받은 피자 쿠폰을 흔든다 */
function joy(t, A) {
  const p = seg(t, 0, 2.1, E.lin);
  cam(800, 480, 1.1 - p * 0.05, Math.sin(t * 3) * 0.012, () => {
    stand(A, 1.2, 0.12);
    FANS.forEach((e, i) => person({ who: { ...extra(e), num: "" }, x: 210 + i * 300, y: 968, s: 4, A: A + i, shadow: 0, turn: (2 - i) * 0.22, hl: [-25, -88], hr: [25, -88], up: Math.abs(Math.sin(t * 7.4 + i * 0.6)) * 14, face: "happy", rr: Math.sin(A * 9 + i) * 0.25, ir: t > 0.12 + i * 0.07 ? () => { g.translate(0, -8); g.scale(0.62, 0.62); ticket("#ffdf8a"); } : undefined }));
    rail(800);
  });
  confetti(t, 90, 100, 1500, 780, 5); bubble("피자다!", 1010, 300, { p: clamp((t - 0.15) / 0.18), size: 128, kind: "gold", tail: [880, 500], A: A * 4 });
  bug(1, 11, 1, 40); flash(1 - seg(t, 0, 0.2), "#fff1c4"); vig(0.25);
}
export function mlb(t, A) {
  if (t < T1) { game((t / T1) * HOLD, A, seg(t, 0.12, 0.45, E.out)); flash(1 - seg(t, 0, 0.25), "#fff1c4"); }
  else if (t < T2) hope(t - T1, A); else if (t < T3) game(HOLD + t - T2, A, 1); else joy(t - T3, A);
}
function game(t, A, show) {
  const REL = 0.98, GOT = 1.28, K = 1.5, up = seg(t, 0.3, 0.75, E.io), th = seg(t, 0.86, REL + 0.06, E.in), sw = seg(t, 1.12, 1.36, E.io), hot = t > K, push = seg(t, 0, GAME, E.lin);
  cam(800 + push * 10, 455, 1.02 + push * 0.05 + (t > GOT ? Math.exp(-(t - GOT) * 9) * 0.03 : 0), 0, () => {
    g.save(); g.translate(0, -130); stand(A, hot ? 1.1 : 0.55, 0.1); g.restore();
    // 관중석 난간에 걸린 K 카드
    g.fillStyle = "#13283a"; g.fillRect(-300, 84, 2300, 150); line([-300, 84, 2000, 84], C.ink, 8); line([-300, 234, 2000, 234], C.ink, 8);
    for (let i = 0; i < 11; i++) { const x = 212 + i * 108, on = i < 10, pop = i === 10 && hot ? 1 + Math.exp(-(t - K) * 8) * 0.5 : 1; at(x + 44, 159, pop, on ? Math.sin(A * 3 + i) * 0.02 : 0, () => kcard(-42, -56, 84, 112, on ? {} : hot ? { gold: 1, glow: 0.8 } : { blank: 1, blink: 0.5 + 0.5 * Math.sin(A * 9) })); }
    // 백스톱 벽과 흙, 잔디
    g.fillStyle = "#1c4436"; g.fillRect(-300, 420, 2300, 110); line([-300, 420, 2000, 420], C.gold, 8); line([-300, 530, 2000, 530], C.ink, 8);
    g.fillStyle = "#bd7d4b"; g.fillRect(-300, 534, 2300, 70); g.fillStyle = "#459259"; g.fillRect(-300, 604, 2300, 700); for (let i = -4; i < 9; i += 2) poly([[800 + i * 90, 604], [800 + (i + 1) * 90, 604], [800 + (i + 1) * 330, 1100], [800 + i * 330, 1100]], "rgba(255,255,255,.07)", 0);
    ell(800, 640, 470, 74, "#bd7d4b", 5, "rgba(80,44,20,.5)"); line([560, 618, 520, 676, 700, 676, 712, 618, 560, 618], "rgba(255,255,255,.85)", 5); line([888, 618, 900, 676, 1080, 676, 1040, 618, 888, 618], "rgba(255,255,255,.85)", 5); poly([[772, 640], [828, 640], [836, 652], [800, 666], [764, 652]], C.white, 4);
    person({ who: UMP, x: 806, y: 596, s: 2.9, A, turn: 0, hl: hot ? [-20, -40] : [-9, -30], hr: hot ? [30, -74] : [9, -30], face: hot ? "wow" : "calm", arms: "front" });
    person({ who: CAT, x: 800, y: 634, s: 2.8, A, hop: -8, fl: [-13, -1], fr: [13, -1], turn: 0, hl: [-5, -32], hr: [12, -28], face: "calm", arms: "front", il: () => { circ(0, 0, 9, "#8a4a24", 2.4); if (t > GOT) ball(0, 0, 5); } });
    const b0 = [-13, -56], b1 = [24, -44], tw = mix(0.5, -0.5, sw);
    person({ who: HIT, x: 610, y: 660, s: 3.4, A, turn: mix(0.7, 0.2, sw), lean: sw * 0.08, fl: [-11, -1], fr: [mix(9, 13, sw), -1], hl: mixA([-17, -55], [17, -42], sw), hr: mixA(b0, b1, sw), rr: mix(-0.55, 2.35, sw), ir: bat, face: t > GOT + 0.05 ? "sad" : "calm", arms: "front" });
    if (sw > 0.05 && sw < 1) { g.beginPath(); g.arc(660, 500, 150, -2.4, -2.4 + sw * 3); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 16; g.stroke(); }
    if (t > GOT && t < GOT + 0.35) burst(786, 545, 34, 120, 12, "rgba(255,255,255,.9)", 9 * (1 - (t - GOT) / 0.35));
    const u = seg(t, REL, GOT, E.lin); if (u > 0 && u < 1) { const f = (v) => [mix(1330, 806, v), mix(470, 556, v) - Math.sin(v * Math.PI) * 40]; comet(trail(f, u, 14, 0.03), mix(30, 15, u), A); }
    // 투수: 중계 카메라처럼 등 뒤에서
    ell(1250, 905, 330, 70, "#c98a57", 5, "rgba(80,44,20,.5)"); const hr = t < 0.86 ? mixA([4, -50], [26, -78], up) : mixA([26, -78], [-12, -38], th);
    person({ who: PIT, x: 1250 - th * 40, y: 905, s: 5.2, A, back: true, turn: -0.3, lean: up * 0.06 - th * 0.22, fl: mixA([-7, -2], mixA([-15, -22], [-18, -3], th), up), fr: [7, -2], hl: mixA([-4, -50], [-24, -52], up), hr, arms: "front", ir: t < REL ? () => ball(0, -2, 5) : undefined });
  });
  bubble("스트라이크 아웃!", 1200, 318, { p: clamp((t - K + 0.05) / 0.18), size: 78, kind: "red", tail: [880, 420], A: A * 3 });
  bug(show, 10 + seg(t, K, K + 0.25, E.io), hot); vig(0.25);
}

/* ---------- 쿠폰 100장 ---------- */
const ticket = (c, dark) => { shape("M-32 -29H32V-7A7 7 0 0 0 32 7V29H-32V7A7 7 0 0 0 -32 -7Z", c, 3.6); line([-9, -23, -9, 23], dark ? "#59646a" : "#b79a62", 2); rr(-25, -14, 11, 28, 2, dark ? "#7b868b" : C.red, 0); line([-1, -9, 23, -9], dark ? "#59646a" : "#5a4630", 4); line([-1, 8, 17, 8], dark ? "#7b868b" : C.red, 4); };
const pizza = () => { circ(0, 0, 33, "#c98032", 4); circ(0, 0, 26, "#f6bd45"); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.3; line([Math.cos(a) * 31, Math.sin(a) * 31, -Math.cos(a) * 31, -Math.sin(a) * 31], "rgba(120,60,15,.35)", 2.4); } for (const [x, y] of [[-12, -11], [9, -14], [15, 5], [-3, 3], [-15, 9], [4, 17]]) circ(x, y, 5.2, "#c9382e", 1.6); };
const ORD = Array.from({ length: 100 }, (_, i) => (i * 37 + 46) % 100), SW = 3.7, ONE = [1.15, 1.75], at79 = (j) => SW + 0.75 + 2.5 * Math.pow(j / 78, 0.55);
export const HUNDRED = 7.8;
export function hundred(t, A) {
  const after = t >= SW, when = (j) => (after ? (j < 79 ? at79(j) : 99) : ONE[j] ?? 99); let n = 0; for (let j = 0; j < 79; j++) if (t >= when(j) + 0.1) n++;
  const gone = after ? 0 : seg(t, 2.05, 2.45), done = after && n === 79 ? t - at79(78) - 0.1 : -1;
  cover(after ? grad(0, 0, 0, 900, [[0, "#3b2a12"], [1, "#1a1208"]]) : grad(0, 0, 0, 900, [[0, "#24343d"], [1, "#101a21"]])); if (after) glow(800, 520, 900, 0.1 + (n / 79) * 0.22, C.gold);
  for (let i = 0; i < 100; i++) {
    const c = i % 20, r = Math.floor(i / 20), j = ORD[i], x = 89 + c * 75, y = 262 + r * 98, born = after ? SW + 0.05 + c * 0.018 : 0.1 + c * 0.03 + r * 0.05, inn = clamp((t - born) / 0.22); if (inn <= 0) continue;
    const f = clamp((t - when(j)) / 0.2), dt = t - when(j) - 0.2, pop = dt > 0 ? 1 + Math.exp(-dt * 9) * (after ? 0.35 : 0.8) : 1, big = !after && j < 2 ? 1 + 0.25 * gone : 1, wave = done > 0 && j < 79 ? Math.max(0, Math.sin(clamp(done * 2.4 - c * 0.05) * Math.PI)) * 14 : 0;
    if (f > 0.5 && (dt < 0.5 || (!after && gone))) glow(x, y, 90, after ? 0.4 * (1 - clamp(dt * 2)) : 0.75, C.gold);
    at(x, y - (1 - E.out(inn)) * 60 - wave + (f < 0.5 ? gone * 5 : 0), [Math.max(0.05, Math.abs(Math.cos(f * Math.PI))) * pop * big, pop * big], f < 0.5 ? gone * (rnd(i) - 0.5) * 0.5 : 0, () => { g.globalAlpha *= inn; if (f > 0.5) pizza(); else ticket(gone > 0.5 ? "#8d979b" : after ? "#ffdf8a" : "#f6ecd0", gone > 0.5); });
  }
  const last = after ? n && t - at79(n - 1) - 0.1 : n && t - ONE[n - 1] - 0.1, kick = n ? 1 + Math.exp(-last * 10) * (after ? 0.1 : 0.25) : 1;
  rr(180, 26, 1240, 168, 28, "#09141c", 8, after ? C.gold : "#7f949d"); txt(after ? "기다린 쿠폰" : "그냥 받은 쿠폰", 232, 112, 62, C.cream, { al: "left" }); txt("100장 중", 985, 114, 50, "#b9c7cc", { al: "right" }); at(1100, 114, kick, 0, () => txt(String(n), 0, 2, 142, after ? C.gold : "#ff8a6a")); txt("장 사용", 1204, 114, 54, C.cream, { al: "left" });
  const s = after ? "MLB 피자 이벤트 · 2025년 시즌 사용률 79% · 마케팅 대행사 발표" : "보통 쿠폰의 사용률 · 업계 평균 1~2% · 미국 마케팅 대행사 발표", w = textW(s, 28, "b") + 44; rr(800 - w / 2, 712, w, 50, 12, "rgba(7,14,20,.85)"); txt(s, 800, 738, 28, "#dfe9ec", { f: "b" });
  if (t < 0.2) flash(1 - t / 0.2, "#fff1c4"); if (after) flash(0.8 * (1 - seg(t, SW, SW + 0.25)), "#fff1c4"); vig(after ? 0.15 : 0.35);
}
