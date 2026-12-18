// 1 받은 쿠폰, 2 하나만 더!, 3 지구 반대편, 4 공이 간판을 때린다
import { g, C, SKIN, TAU, CAST, E, clamp, mix, seg, span, kf, rnd, tint, POSE, at, alpha, shape, rr, circ, ell, line, poly, txt, textW, glow, grad, head, person, walk, extra, ball, plate, bubble, tag, burst, confetti, rays, stick, blend } from "../art.js";
import { V, GY, cam, cover, zoomTo, field, board, kcard, stand, rail, room, lamps, table, plazaDome, nightSky, shopFront } from "./world2.js";
import { mixA, flash, vig, dim, caps, note, comet, trail, coupon, crumpled, ST, street, strollers, ad, popcorn } from "./kit.js";

/* ===== 1. 그냥 받은 쿠폰 (0~9) ===== */
function subwayCar(A, sway) {
  cover("#c9d6d6"); g.fillStyle = "#b4c6c8"; g.fillRect(-400, 120, 2400, 480);
  // 창밖으로 지나가는 터널 불빛
  for (const x of [120, 620, 1120]) { rr(x, 160, 400, 250, 26, "#16242e", 9); g.save(); g.beginPath(); g.roundRect(x, 160, 400, 250, 26); g.clip(); for (let i = 0; i < 4; i++) { const lx = ((i * 310 - A * 1500) % 1240 + 1240) % 1240 - 200 + x; g.fillStyle = "rgba(255,225,150,.5)"; g.fillRect(lx, 230, 150, 12); } g.restore(); rr(x + 12, 172, 376, 226, 18, null, 4, "rgba(255,255,255,.22)"); }
  g.fillStyle = "#e8efee"; g.fillRect(-400, -200, 2400, 290); line([-400, 92, 2000, 92], C.ink, 7); for (let i = 0; i < 4; i++) rr(60 + i * 400, 22, 330, 44, 10, ["#ffd9a8", "#bfe0e4", "#f3c7c0", "#d7cdea"][i], 5);
  line([-400, 118, 2000, 118], "#8ba3ad", 9); for (let i = 0; i < 9; i++) { const x = 90 + i * 180; at(x, 118, 1, sway * 1.6 + Math.sin(A * 2 + i) * 0.04, () => { line([0, 0, 0, 66], C.ink, 9); line([0, 0, 0, 66], "#dfe8ea", 4); circ(0, 88, 22, null, 11, C.ink); circ(0, 88, 22, null, 5, "#f5e7bd"); }); }
  rr(-300, 470, 2300, 150, 26, "#3f7f86", 8); rr(-300, 600, 2300, 74, 18, "#346a70", 8); for (let i = 0; i < 12; i++) line([40 + i * 170, 482, 40 + i * 170, 606], "rgba(10,30,36,.35)", 5);
  g.fillStyle = "#6d8085"; g.fillRect(-400, 700, 2400, 400); line([-400, 700, 2000, 700], C.ink, 8); for (let i = 0; i < 9; i++) line([i * 220 - 40, 704, i * 260 - 220, 1000], "rgba(255,255,255,.1)", 6);
}
const sit = { fl: [-12, -1], fr: [12, -1], hop: -7, shadow: 0 };
function s1(t, A) {
  if (t < 3.1) { // 전단처럼 건네받는다
    const p = seg(t, 0, 3.1, E.lin), give = seg(t, 0.7, 1.15, E.back), keep = seg(t, 2.05, 2.5);
    cam(800 + p * 30, 470, 1.12 + p * 0.05, 0, () => {
      cover(grad(0, 0, 0, 800, [[0, "#9fd0da"], [1, "#e9efdc"]])); g.save(); g.globalAlpha = 0.55; for (let i = 0; i < 9; i++) rr(-120 + i * 210, 250 + rnd(i) * 160, 180, 700, 6, i % 2 ? "#a8c3c4" : "#97b6ba"); g.restore();
      shopFront({ x: 60, w: 460, n: "튀김", wall: "#8c6a4c", aw: [C.red, C.cream], empty: 1 }, A, 0.75); shopFront({ x: 1120, w: 430, n: "옷", wall: "#6f8d90", aw: [C.teal, C.cream], empty: 1 }, A, 0.5);
      g.fillStyle = "#c9c2ab"; g.fillRect(-900, GY, 3600, 500); line([-900, GY, 2700, GY], C.ink, 8);
      for (let i = 0; i < 5; i++) { const d = i % 2 ? 1 : -1, x = ((i * 390 + d * t * 120 + 2300) % 2300) - 300; person({ who: extra(i + 2), x, y: 776, s: 2, A: A + i, flip: d < 0, turn: 0.7, ...walk(A * 6 + i, 0.9), face: "calm" }); }
      person({ who: "owner", x: 560, y: 866, s: 3.7, A, turn: 0.7, hl: [-18, -30], hr: mixA([18, -30], [32, -58], give * (1 - keep)), face: "smile", arms: "front" });
      person({ who: "glasses", x: 930, y: 872, s: 3.7, A: A + 1, turn: mix(-0.6, 0.1, keep), hl: mixA(mixA([-18, -28], [-31, -58], give), [-9, -27], keep), hr: [18, -28], face: keep > 0.5 ? "calm" : "smile", arms: "front" });
      const x = mix(mix(690, 760, give), 905, keep), y = mix(mix(690, 650, give), 762, keep); coupon(x, y, mix(0.36, 0.07, keep), -0.06 + keep * 0.5);
    });
    bubble("쿠폰이네. 나중에 써야지.", 1060, 250, { p: clamp((t - 1.25) / 0.25) * (1 - seg(t, 2.85, 3.05)), size: 58, tail: [950, 420], A });
  } else if (t < 6.1) { // 지하철에서 졸고, 쿠폰은 주머니에서 빠져나온다
    const p = seg(t, 3.1, 6.1, E.lin), sway = Math.sin(t * 3.1) * 0.02, slip = seg(t, 4.5, 5.4, E.in), fall = seg(t, 5.3, 5.95, E.in);
    const [cx, cy, z] = zoomTo(seg(t, 4.2, 6, E.io), [800, 470, 1.02], [900, 600, 1.45]);
    cam(cx, cy, z, sway, () => {
      subwayCar(A, sway);
      person({ who: extra(3), x: 420, y: 700, s: 3.5, A, ...sit, hl: [-10, -34], hr: [12, -36], turn: 0.2, face: "calm", ir: () => rr(-8, -24, 16, 28, 4, "#16222b", 2.2), arms: "front" });
      person({ who: "glasses", x: 800, y: 702, s: 3.8, A, ...sit, hl: [-9, -29], hr: [9, -29], turn: 0.15, tilt: 0.16 + Math.sin(t * 3.1 - 0.5) * 0.09, nod: 3 + Math.sin(t * 3.1) * 2, face: "closed", arms: "front" });
      person({ who: extra(8), x: 1210, y: 700, s: 3.5, A: A + 2, ...sit, hl: [-10, -30], hr: [10, -30], turn: -0.2, face: "calm" });
      const x = mix(858, 905, slip) + fall * 46 + Math.sin(fall * 7) * 22, y = mix(612, 622, slip) + fall * 214; coupon(x, y, mix(0.14, 0.17, slip), 0.5 + slip * 0.35 + fall * 1.6);
      const zz = (t * 0.7) % 1; for (let i = 0; i < 3; i++) { const q = (zz + i / 3) % 1; alpha(Math.sin(q * Math.PI), () => txt("z", 880 + q * 70 + Math.sin(q * 6) * 10, 400 - q * 130, 34 + q * 50, C.white, { sw: 10, st: C.ink })); }
    });
    if (p < 0.06) flash(1 - p / 0.06, "#e8efee");
  } else { // 바닥의 구겨진 쿠폰. 야구공 하나가 굴러온다
    const p = seg(t, 6.1, 9, E.lin), foot = seg(t, 6.35, 6.75, E.in), roll = seg(t, 7.5, 8.7, E.out), sq = span(t, 6.68, 7.05, 0.08, 0.2);
    cam(800, 470, 1.04 + p * 0.06, 0, () => {
      cover("#c9c2ab"); for (let i = -3; i < 14; i++) line([i * 170, -200, i * 240 - 400, 1100], "rgba(43,36,24,.1)", 8); g.fillStyle = "#8c6a4c"; g.fillRect(-300, -300, 2300, 400); line([-300, 100, 2000, 100], C.ink, 12);
      g.fillStyle = grad(0, 100, 0, 330, [[0, "rgba(43,36,24,.32)"], [1, "rgba(6,14,20,0)"]]); g.fillRect(-300, 100, 2300, 260);
      if (t < 6.7) coupon(800, 520, 0.95, 0.12); else crumpled(800, 530, 1.06 * (1 - sq * 0.1), 0.1);
      // 지나가는 신발
      const fx = kf(t, [[6.1, 100], [6.68, 800, E.io], [6.85, 800], [7.4, 1900, E.in]]), fy = kf(t, [[6.1, 120], [6.4, 60], [6.68, 400, E.in], [6.85, 400], [7.15, 130], [7.4, 160]]);
      if (t < 7.45) at(fx, fy, 1, t < 6.68 ? -0.18 : t > 6.85 ? 0.22 : 0, () => { rr(-95, -700, 170, 690, 30, "#2c3f4d", 11); shape("M-120 -30Q-118 -92 -50 -86L78 -84Q100 -30 200 -14Q236 -4 234 34H-120Z", "#e2ddd0", 11); line([-118, 22, 232, 22], "#a24a2c", 14); line([40, -72, 70, -34], C.ink, 7); line([76, -62, 104, -26], C.ink, 7); });
      if (sq > 0) burst(800, 530, 330, 420, 12, "rgba(43,36,24,.6)", 10);
      const bx = mix(1780, 1128, roll); ell(bx, 640, 78, 16, "rgba(0,0,0,.3)"); glow(bx, 560, 260, 0.5 * roll, C.gold); ball(bx, 562, 76, -roll * 8.6);
    });
    if (t > 8.72) flash(seg(t, 8.72, 9) * 0.95, "#ffe9a8");
  }
  vig(0.28);
  caps(t, [[7.2, 8.8, "쓸 이유가 없으니, 그냥 잊는다"]]);
}

/* ===== 2. 하나만 더! (9~20) ===== */
const KS = [11.3, 12.35, 13.4, 14.45, 17.35];
const kAt = (t) => KS.reduce((n, v) => n + seg(t, v, v + 0.16, E.out), 0);
const FANS = [["beard", 330], ["glasses", 660], ["curl", 950], ["fairy", 1270]];
function fans2(t, A, n, mood) {
  for (const [i, [who, x0]] of FANS.entries()) { const x = mood === "win" ? [180, 420, 1180, 1420][i] : x0;
    const up = clamp(n - i * 0.75), hop = Math.abs(Math.sin(A * (mood === "win" ? 8 : 5) + i * 1.3));
    let o = { hl: [-16, -30], hr: [16, -30], face: up > 0.5 ? "wow" : "smile", up: up * hop * 4 };
    if (mood === "wait") o = { hl: [-3, -50], hr: [4, -50], tilt: 0.05, face: ["closed", "tense", "tense", "closed"][i], dx: Math.sin(A * 30 + i) * 0.5, sweat: i % 2 };
    if (mood === "win") o = { ...POSE.cheer, face: i % 2 ? "happy" : "wow", up: hop * 13, ...(i % 3 === 0 ? { ir: stick(), rr: 0.2 } : {}) };
    else if (mood !== "wait" && up > 0.4) o = { ...o, ...blend({ hl: o.hl, hr: o.hr }, { hl: [-23, -80], hr: [20, -66] }, clamp(up * 1.4 - 0.4)) };
    person({ who, x, y: 946 - up * 46, s: 4, A: A + i, shadow: 0, turn: (800 - x) / 900, ...o });
  }
}
function s2(t, A) {
  if (t < 11) { // 되감기: 구겨진 쿠폰이 펴지고, 조건이 붙는다
    const back = seg(t, 9, 9.7, E.io), cl = seg(t, 10.05, 10.3, E.in), sh = t > 10.3 ? Math.exp(-(t - 10.3) * 9) * Math.sin(t * 70) * 14 : 0;
    cover(grad(0, 0, 0, 900, [[0, "#16303d"], [1, "#0b1822"]])); for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, r = ((1 - ((t * 0.9 + rnd(i + 4)) % 1)) * 1100); line([800 + Math.cos(a) * r, 450 + Math.sin(a) * r, 800 + Math.cos(a) * (r + 130), 450 + Math.sin(a) * (r + 130)], `rgba(255,230,160,${0.35 * (1 - back * 0.5)})`, 6); }
    glow(800, 470, 700, 0.28, C.gold);
    if (back < 0.5) crumpled(800, 470, 1.06 + back * 0.5, 0.1 - back * 1.2); else at(0, 0, 1, 0, () => coupon(800 + sh, 440, mix(0.9, 1.16, seg(t, 9.35, 9.8, E.back)), mix(-0.4, 0, seg(t, 9.35, 9.8)), { lock: seg(t, 10.2, 10.4), k: t > 10.3 ? 0 : undefined }));
    if (t > 9.95) at(800 + sh, mix(-260, 250, cl), 1, mix(0.2, 0, cl), () => { rr(-330, -66, 660, 132, 24, C.red, 11); txt("오늘 삼진 5개 잡으면", 0, 4, 68, C.white); });
    if (t > 10.3 && t < 10.7) for (const d of [-1, 1]) burst(800 + d * 345, 250, 30, 130, 9, C.gold, 12 * (1 - (t - 10.3) / 0.4));
    flash(1 - seg(t, 9, 9.35), "#ffe9a8");
  } else if (t < 15.4) { // K가 쌓일 때마다 한 줄씩 일어선다
    const n = kAt(t), z = 1 + seg(t, 11, 15.4, E.lin) * 0.1, hit = KS.slice(0, 4).find((v) => t >= v && t < v + 0.4);
    const sh = hit ? Math.sin((t - hit) * 60) * 12 * Math.exp(-(t - hit) * 10) : 0;
    cam(800 + sh, 450, z, 0, () => { stand(A, 0.2 + n * 0.28, 0.22); fans2(t, A, n); rail(700); for (let i = 0; i < 5; i++) { const on = clamp(n - i), x = 305 + i * 200; if (on > 0) { const y = 716 - Math.sin(on * Math.PI) * 70; kcard(x, y, 170, 200, { glow: 0.4 * (1 - seg(t, KS[i] + 0.1, KS[i] + 0.6)) }); } else kcard(x, 716, 170, 200, { blank: 1, blink: 0.5 + 0.5 * Math.sin(A * 6) }); } });
    const c = Math.round(n); at(800, 118, 1 + (hit ? 0.35 * Math.exp(-(t - hit) * 9) : 0), 0, () => { rr(-250, -62, 500, 124, 24, "rgba(9,20,28,.92)", 6, C.gold); txt("삼진", -120, 3, 62, C.cream); txt(`${c}`, 28, 3, 96, C.gold); txt("/ 5", 140, 5, 62, "#9db4bd"); });
    flash(1 - seg(t, 11, 11.2), "#fff1c4");
  } else if (t < 17.35) { // 하나만 더!
    const b = [15.55, 16.1, 16.6, 17.05], h = b.reduce((m, v) => Math.max(m, t >= v ? Math.exp(-(t - v) * 8) : 0), 0);
    cam(840, 500, 1.36 + (t - 15.4) * 0.07 + h * 0.035, -0.015, () => { stand(A, 0.1, 0.45); fans2(t, A, 4, "wait"); rail(760); });
    dim(0.22); bubble("하나만 더!", 800, 168, { p: clamp((t - 15.6) / 0.25), size: 118, kind: "gold", tail: [840, 330], A: A * 3 });
    vig(0.4 + h * 0.5);
  } else { // 다섯 번째
    const d = t - 17.35;
    if (d < 0.4) { cover(C.red); rays(800, 450, 300, 40, C.gold, A, 0.03); at(800, 460, mix(3.4, 1, seg(d, 0, 0.18, E.in)), -0.08, () => txt("K", 0, 0, 700, C.white, { sw: 44, st: C.ink })); flash(1 - seg(d, 0, 0.1), "#fff"); return; }
    const [x, y, z] = zoomTo(seg(t, 17.75, 18.6, E.out), [800, 560, 1.5], [800, 470, 1.02]);
    cam(x, y, z, Math.sin(t * 3) * 0.012, () => { stand(A, 1.5, 0.14); fans2(t, A, 4, "win"); rail(820); confetti(t - 17.7, 130, 200, 1400, 860, 3); });
    const p = seg(t, 18, 18.4, E.back), go = seg(t, 19.35, 19.95, E.in);
    if (p > 0) { rays(800, 340, 420, 18, `rgba(255,220,120,${0.2 * (1 - go)})`, A * 0.4, 0.03); alpha(1 - go * 0.8, () => coupon(800, mix(900, 360, p), 1, Math.sin(A * 3) * 0.03, { gold: 1, k: 5, word: "받으러 가자!" })); }
    // 공이 쿠폰 뒤에서 솟아 하늘로 날아간다
    if (t > 19.05) { const f = (u) => [mix(800, 1500, u), 330 - Math.sin(u * 2.1) * 520 + u * 60], u = seg(t, 19.05, 20, E.in); comet(trail(f, u), mix(46, 22, u), A); }
    flash(1 - seg(t, 17.75, 17.95), "#fff8e0"); vig(0.25);
  }
  caps(t, [[9.75, 10.95, "그런데, 조건이 하나 붙으면?"], [18.55, 19.9, "기다린 튀김은, 먹으러 간다"]]);
}

/* ===== 3. 지구 반대편 (20~27) ===== */
export function pizzaBox(x, y, s, op, i) {
  at(x, y, s, 0, () => {
    rr(-27, -18, 54, 36, 4, op > 0.3 ? "#d9a35f" : "#e9c48c", 4);
    if (op > 0.01) { const h = op * 34; poly([[-27, -18], [27, -18], [22, -18 - h], [-22, -18 - h]], "#f0d3a2", 4); if (op > 0.4) { ell(0, 0, 21, 13, "#f3b23c", 3); for (const [a, b] of [[-9, -3], [7, -5], [2, 5], [-12, 5], [13, 3]]) ell(a, b, 4, 2.8, "#c9382e"); } }
    else { circ(0, 0, 9, C.red, 2.6); line([-27, -10, 27, -10], "rgba(90,50,20,.3)", 2.4); }
  });
}
function s3(t, A) {
  if (t < 22) { // 밤하늘을 가로지르는 공
    const u = seg(t, 20, 22, E.io), rot = u * 1.15;
    cover(grad(0, 0, 0, 900, [[0, "#070f1a"], [1, "#12304a"]])); for (let i = 0; i < 90; i++) circ((rnd(i) * 1900 - u * 180 * (0.4 + rnd(i + 3))) % 1800 - 60, rnd(i + 50) * 700, 1.4 + rnd(i + 9) * 2.4, `rgba(255,246,220,${0.4 + 0.4 * Math.sin(A * 3 + i)})`);
    glow(800, 1500, 1500, 0.4, "#6fc3d6"); circ(800, 1540, 1010, "#1c5a78", 12);
    g.save(); g.beginPath(); g.arc(800, 1540, 1004, 0, TAU); g.clip(); at(800, 1540, 1, -rot + 0.12, () => {
      const land = (a, pts, c) => at(0, 0, 1, a, () => shape(`M${pts.map((p) => p.join(" ")).join("Q")}Z`, c, 8));
      land(-0.36, [[-150, -1010], [-210, -900, -120, -850], [-40, -800, 20, -870], [90, -920, 60, -1020]], "#4a8a5a"); land(-0.2, [[-30, -990], [-42, -930, -10, -900], [26, -920, 16, -990]], "#69a86d");
      land(1.02, [[-330, -1020], [-360, -880, -220, -820], [-60, -740, 60, -850], [240, -880, 300, -1030]], "#4a8a5a"); land(1.1, [[60, -860], [20, -760, 90, -700], [140, -760, 120, -850]], "#69a86d");
      for (let i = 0; i < 16; i++) { const a = (i < 5 ? -0.28 : 1.02) + (rnd(i) - 0.5) * 0.28, r = 880 + rnd(i + 7) * 100; glow(Math.sin(a) * r, -Math.cos(a) * r, 34, 0.9, C.gold); circ(Math.sin(a) * r, -Math.cos(a) * r, 5, "#ffe9a8"); }
    }); g.restore();
    const f = (v) => [mix(250, 1370, v), 620 - Math.sin(v * Math.PI) * 380]; comet(trail(f, u, 22, 0.02), 34, A);
    caps(t, [[20.25, 21.9, "지구 반대편에선, 이미"]]);
    flash(1 - seg(t, 20, 20.25), "#fff1c4"); flash(seg(t, 21.8, 22), "#fff1c4");
  } else if (t < 24.3) { // 피자! 피자!
    const p = seg(t, 22, 24.3, E.lin), beat = Math.abs(Math.sin((t - 22) * Math.PI * 1.9));
    cam(800, 480, 1.04 + p * 0.06, Math.sin(t * 3) * 0.012, () => {
      stand(A, 1.1, 0.16);
      [4, 9, 1, 12, 6].forEach((e, i) => person({ who: { ...extra(e), num: "" }, x: 210 + i * 300, y: 968, s: 4, A: A + i, shadow: 0, turn: (2 - i) * 0.22, hl: [-25, -88], hr: [25, -88], up: Math.abs(Math.sin((t - 22) * Math.PI * 1.9 + i * 0.3)) * 11, face: i % 2 ? "happy" : "wow" }));
      rail(800);
    });
    bubble("Pizza!", 470, 320, { p: clamp((t - 22.15) / 0.18), size: 112 + beat * 14, kind: "gold", tail: [520, 510], A: A * 4 }); bubble("Pizza!", 1120, 350, { p: clamp((t - 22.65) / 0.18), size: 112 + beat * 14, kind: "red", tail: [1090, 530], A: A * 4 + 1 });
    
    flash(1 - seg(t, 22, 22.25), "#fff1c4"); vig(0.3);
  } else { // 상자 백 개 가운데 일흔아홉 개가 열린다
    const n = 79 * seg(t, 24.7, 26, E.io);
    cover(grad(0, 0, 0, 900, [[0, "#2b4c5b"], [1, "#14252f"]])); g.fillStyle = "#8a5a33"; g.fillRect(-300, 120, 2300, 900); line([-300, 120, 2000, 120], C.ink, 10); for (let r = 0; r < 5; r++) { rr(-300, 290 + r * 104, 2300, 15, 2, "#5c361c", 5); }
    for (let i = 0; i < 100; i++) { const c = i % 20, r = Math.floor(i / 20), ord = (i * 37) % 100; pizzaBox(92 + c * 74.6, 268 + r * 104, 1.2, clamp((n - ord) * 0.6), i); }
    at(800, 96, 1, 0, () => { rr(-420, -80, 840, 160, 28, "#09141c", 8, C.gold); txt("쿠폰 100장 중", -165, 4, 60, C.cream); txt(String(Math.round(n)), 112, 4, 132, C.gold); txt("장 사용", 296, 4, 60, C.cream); });
    alpha(seg(t, 25.2, 25.6), () => { const s = "2025년 시즌 · 피자 체인 마케팅 대행사 발표 · 업계 평균은 1~2%", w = textW(s, 28, "b") + 44; rr(800 - w / 2, 742, w, 50, 12, "rgba(7,14,20,.85)"); txt(s, 800, 768, 28, "#dfe9ec", { f: "b" }); });
    if (t > 26.1) { const f = (v) => [mix(780, 860, v), mix(560, -80, v)]; comet(trail(f, seg(t, 26.1, 27, E.in)), 40, A); }
    flash(1 - seg(t, 24.3, 24.5), "#fff8e0"); vig(0.25);
    caps(t, [[24.9, 26.9, "기다린 피자는, 먹으러 갔다"]]);
  }
}

/* ===== 4. 공이 간판을 때린다 (27~39) ===== */
export const HITS = [[28.1, 2], [29.9, 3], [31.7, 4], [33.5, 5], [35.3, 6]];
const ADS = { 2: [{ name: "국숫집", cond: "이기면", perk: "군만두", food: "dump", col: "#b8741a", x: -118, w: 226 }, { name: "국숫집", cond: "지면", perk: "곱빼기", food: "bowl", col: "#4b6a78", x: 118, w: 226 }], 3: [{ name: "고깃집", cond: "안타 10개면", perk: "된장찌개", food: "stew", col: "#a5372f", x: 0, w: 330 }], 4: [{ name: "카페", cond: "도루 하나면", perk: "와플", food: "waffle", col: "#6a4d94", x: 0, w: 330 }], 5: [{ name: "분식집", cond: "삼진 하나에", perk: "튀김 하나", food: "fry", col: "#c0551c", x: 0, w: 330 }] };
const mid = (i) => ST[i].x + ST[i].w / 2, SIGN = [0, 0, 400, 396, 392, 404, 398];
export function bounce(t) { // 공의 자리
  if (t < HITS[0][0]) { const u = clamp((t - 27.2) / (HITS[0][0] - 27.2)); return [mix(mid(2) - 420, mid(2), u), mix(-160, SIGN[2], u * u)]; }
  for (let k = 0; k < HITS.length - 1; k++) { const [a, i] = HITS[k], [b, j] = HITS[k + 1]; if (t < b) { const u = (t - a) / (b - a); return [mix(mid(i), mid(j), u), mix(SIGN[i], SIGN[j], u) - 4 * u * (1 - u) * 270]; } }
  return [mid(6), 520];
}
function tv(x, y, w, h, A, sc) { rr(x - 14, y - 14, w + 28, h + 28, 16, "#10181e", 8); rr(x, y, w, h, 6, "#2c7a45"); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = "#1f5f7d"; g.fillRect(x, y, w, h * 0.34); poly([[x + w * 0.5, y + h * 0.42], [x + w * 0.86, y + h * 0.72], [x + w * 0.5, y + h * 1.02], [x + w * 0.14, y + h * 0.72]], "#bd7d4b", 4); ell(x + w * 0.5, y + h * 0.72, w * 0.13, h * 0.11, "#459259", 0); sc(); g.restore(); }
function s4(t, A) {
  if (t < 35.75) {
    const [bx, by] = bounce(t), on = (i) => { const h = HITS.find(([, j]) => j === i); if (!h) return i < 2 ? 0.0 : t > 35 ? seg(t, 35.45, 35.6) : 0; return kf(t, [[h[0], 0], [h[0] + 0.05, 1, E.lin], [h[0] + 0.1, 0.35], [h[0] + 0.2, 1]]); };
    const last = HITS.reduce((m, h) => (t >= h[0] ? h : m), null), d = last ? t - last[0] : 9, sh = Math.exp(-d * 9) * Math.sin(d * 60) * 12;
    const into = seg(t, 35.35, 35.75, E.in), [x, y, z] = zoomTo(into, [clamp(bx, 300, 2240) + 40, 452 + sh, 1.1], [mid(6), 590, 5]);
    cam(x, y, z, 0, () => {
      street(x, A, on, ST, 0.15 + 0.17 * HITS.filter((h) => t > h[0]).length);
      strollers(t, A, x, 10);
      for (const [h, i] of HITS) { if (t > h) { if (t - h < 0.5) burst(mid(i), SIGN[i], 70 + (t - h) * 200, 150 + (t - h) * 420, 14, C.gold, 14 * (1 - (t - h) / 0.5)); } }
      if (t < 35.4) { const f = (k) => bounce(Math.max(27.2, t - k * 0.024)); comet(Array.from({ length: 15 }, (_, k) => f(k)), 25, A); }
      for (const [h, i] of HITS) { const p = clamp((t - h - 0.34) / 0.3); if (p > 0) for (const o of ADS[i] || []) { line([mid(i) + o.x, 300, mid(i) + o.x, 170], C.ink, 5); ad(mid(i) + o.x, 208, 0.98, p, o, A); } }
      // 간판 소리에 고개를 드는 손님
      HITS.slice(0, 4).forEach(([h, i], k) => { const look = seg(t, h, h + 0.2, E.back); person({ who: [extra(3), "freckle", extra(7), "fairy"][k], x: mid(i) + 170, y: 872, s: 3, A: A + k, turn: -0.5, hl: mixA([-18, -28], [-24, -84], look), hr: [18, -28], up: look * Math.abs(Math.sin(A * 6 + k)) * 4, face: look > 0.5 ? "wow" : "calm" }); });
    });
    vig(0.35); flash(1 - seg(t, 27, 27.25), "#fff1c4"); flash(seg(t, 35.55, 35.75), "#ffe9a8");
  } else { // 같이 보는 밤
    const goal = 37, w = t - goal, won = w > 0, z = 1.08 + seg(t, 35.75, 39, E.lin) * 0.05, jump = won ? Math.exp(-w * 0.7) : 0;
    cam(800, 486, z, won ? Math.sin(t * 5) * 0.008 * jump : 0, () => {
      cover("#6a4226"); for (let x = -80; x < 1700; x += 92) line([x, -200, x, 900], "rgba(40,20,8,.26)", 4); g.fillStyle = "#4e2e18"; g.fillRect(-300, 620, 2300, 500); line([-300, 620, 2000, 620], C.ink, 8);
      for (const x of [170, 1430]) { glow(x, 170, 420, 0.4, "#ffb84d"); at(x, 120, 1, 0, () => { line([0, -400, 0, 0], C.ink, 5); shape("M-16 0H16L56 46H-56Z", "#c2452c", 6); ell(0, 48, 40, 9, "#fff3c9", 4); }); }
      glow(800, 240, 620, 0.35 + jump * 0.3, "#9fdcea");
      tv(520, 60, 560, 320, A, () => { const u = seg(t, 36.2, 37, E.lin); if (!won) { const x = mix(800, 1000, u), y = mix(300, 90, u); line([mix(800, 1000, Math.max(0, u - 0.2)), mix(300, 90, Math.max(0, u - 0.2)), x, y], "rgba(255,255,255,.7)", 6); ball(x, y, mix(13, 8, u), A * 8); } else { rr(540, 130, 520, 150, 20, C.red, 7); txt("득점!", 800, 208, 118, C.white); } rr(536, 76, 220, 46, 8, "#0b1822"); txt(won ? "홈 3 : 2" : "홈 2 : 2", 646, 101, 32, C.gold); });
      const who = [extra(5), "beard", "glasses", "curl", "freckle", extra(9)];
      who.forEach((c, i) => { const x = 170 + i * 252, h = Math.abs(Math.sin(A * 8 + i * 1.1)); person({ who: c, x, y: 936, s: 3.7, A: A + i, shadow: 0, back: !won, turn: won ? (i - 2.5) * 0.16 : (i - 2.5) * -0.12, ...(won ? { ...POSE.cheer, up: h * 12 * jump + 1, face: i % 2 ? "happy" : "wow" } : { hl: [-14, -42], hr: [14, -42], face: "tense", up: 0 }) }); });
      table(60, 1540, 800, A);
      for (const [i, x] of [290, 800, 1310].entries()) { const f = won ? seg(t, 37.35 + i * 0.28, 37.6 + i * 0.28, E.back) : 1; popcorn(x, 762, 1.05, won && f < 0.5 ? 0 : 1); if (won && f > 0 && t < 38.4 + i * 0.28) for (let k = 0; k < 10; k++) { const q = clamp((t - 37.3 - i * 0.28 - k * 0.035) / 0.4); if (q > 0 && q < 1) circ(x + (rnd(k + i * 9) - 0.5) * 130 * (1 - q), 470 + q * 240, 15, k % 3 ? "#fff6d8" : "#ffe08a", 3); } }
      if (won) confetti(w, 80, 200, 1400, 700, 21);
    });
    bubble("팝콘 리필이요!", 1240, 420, { p: clamp((t - 37.45) / 0.25), size: 66, kind: "gold", tail: [1180, 560], A: A * 3 });
    flash(1 - seg(t, 35.75, 36), "#ffe9a8"); if (won) flash(1 - seg(w, 0, 0.15), "#fff"); vig(0.34);
  }
  caps(t, [[28.6, 31.2, "우리 골목도, 가게마다 약속을 내건다"], [33.9, 35.4, "공 하나를, 다 같이 기다린다"], [36, 36.95, "표가 없어도, 같이 기다린다"]]);
}
export const part1 = (t, A) => (t < 9 ? s1(t, A) : t < 20 ? s2(t, A) : t < 27 ? s3(t, A) : s4(t, A));
