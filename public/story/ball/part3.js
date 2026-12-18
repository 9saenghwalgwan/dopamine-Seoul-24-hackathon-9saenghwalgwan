// 검수에서 새로 그린 순간: 타이핑 메시지, 홈런 쿠폰, 피자 상자 비교
import { g, C, TAU, E, clamp, mix, seg, rnd, at, alpha, rr, line, txt, textW, glow, grad, ball, bubble, burst, confetti, rays, lantern } from "../art.js";
import { V, cam, cover } from "./world2.js";
import { flash, vig, comet, trail, coupon, crumpled } from "./kit.js";
import { pizzaBox } from "./part1.js";

/* ---------- 타이핑 메시지: 한글 자모 순서대로 친다 ---------- */
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], KEY = 0.042, START = 0.22;
/** 글을 치는 동안 보이는 모양들. 쿠 → ㅋ, 쿠 */
export function strokes(s) { const out = [""]; let done = ""; for (const ch of s) { const c = ch.charCodeAt(0) - 0xac00; if (c >= 0 && c < 11172) { out.push(done + CHO[Math.floor(c / 588)]); if (c % 28) out.push(done + String.fromCharCode(0xac00 + c - (c % 28))); } done += ch; out.push(done); } return out; }
/** lines: [글, 금색 여부]. 다 치면 야구공이 마침표로 떨어진다 */
export function typeEnd(lines) { return START + lines.reduce((n, [s]) => n + strokes(s).length * KEY + 0.12, 0); }
export function typeCard(t, dur, lines, o = {}) {
  cover("#0a131b"); glow(800, 450, 760, 0.12, C.gold);
  const size = Math.min(o.size || 136, ...lines.map(([s]) => (1330 / textW(s, 100)) * 100)), lh = size * 1.32, y0 = 450 - ((lines.length - 1) * lh) / 2 - (o.brand ? 40 : 0), end = typeEnd(lines);
  let at0 = START, cur = null;
  lines.forEach(([s, gold], i) => {
    const st = strokes(s), n = clamp(Math.floor((t - at0) / KEY), 0, st.length - 1), now = st[n], x = 800 - textW(s, size) / 2, y = y0 + i * lh;
    if (t >= at0 || i === 0) { txt(now, x, y, size, gold ? C.gold : C.cream, { al: "left" }); cur = [x + textW(now, size), y]; }
    at0 += st.length * KEY + 0.12;
  });
  const [cx, cy] = cur, typing = t < end;
  if (typing) { if (t > START || (t * 3) % 1 < 0.6) rr(cx + 12, cy - size * 0.48, 10, size * 0.9, 3, C.gold); }
  else { // 마침표가 된 공
    const d = t - end, r = size * 0.15, gy = cy + size * 0.28, y = d < 0.16 ? mix(-80, gy, (d / 0.16) ** 2) : gy - Math.abs(Math.sin((d - 0.16) * 11)) * 46 * Math.exp(-(d - 0.16) * 6);
    glow(cx + r * 1.9, y, 120, 0.6, C.gold); ball(cx + r * 1.9, y, r, Math.min(d, 0.6) * 5);
  }
  if (o.brand) alpha(seg(t, end + 0.5, end + 0.9), () => { rr(630, 660, 340, 92, 46, "rgba(7,14,20,.92)", 5, C.gold); lantern(684, 706, 1.25, 1, t); txt("골목점등", 716, 710, 60, C.cream, { al: "left" }); });
  if (o.last) return; flash(seg(t, dur - 0.14, dur), "#0a131b");
}

/* ---------- 쿠폰에 조건을 붙이면 (0~4.4) ---------- */
export function homerCoupon(t, A) {
  const HIT = 2.35, back = seg(t, 0, 0.5, E.io), clunk = seg(t, 0.85, 1.1, E.in), sh = (t > 1.1 ? Math.exp(-(t - 1.1) * 9) * Math.sin(t * 70) * 14 : 0) + (t > HIT ? Math.exp(-(t - HIT) * 8) * Math.sin(t * 80) * 16 : 0), got = t >= HIT, d = t - HIT;
  cover(grad(0, 0, 0, 900, got ? [[0, "#7a4a12"], [1, "#2a1806"]] : [[0, "#16303d"], [1, "#0b1822"]]));
  if (got) rays(800, 450, 440, 26, "rgba(255,214,110,.22)", A * 0.5, 0.03); else for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, r = (1 - ((t * 0.9 + rnd(i + 4)) % 1)) * 1100; line([800 + Math.cos(a) * r, 450 + Math.sin(a) * r, 800 + Math.cos(a) * (r + 130), 450 + Math.sin(a) * (r + 130)], `rgba(255,230,160,${0.32 * (1 - clunk)})`, 6); }
  const wait = t > 1.2 && !got ? Math.exp(-((t - 1.2) % 0.55) * 8) * 0.03 : 0, z = 1 + wait + (got ? Math.exp(-d * 7) * 0.12 : 0);
  cam(800, 450, z, 0, () => {
    if (back < 0.5) crumpled(800, 500, 1.06 + back * 0.5, 0.1 - back * 1.2); else coupon(800 + sh, 500, mix(0.9, 1.3, seg(t, 0.25, 0.6, E.back)), mix(-0.4, 0, seg(t, 0.25, 0.6)), { lock: got ? 0 : seg(t, 1, 1.2), gold: got ? 1 : 0, word: got ? "받으러 가자!" : undefined });
    if (t > 0.7) { const y = mix(-260, 280, clunk); rr(425 + sh, y - 74, 750, 148, 26, C.red, 11); txt("오늘 홈런이 나오면", 800 + sh, y + 5, 82, C.white); }
    if (t > 1.1 && t < 1.5) for (const s of [-1, 1]) burst(800 + s * 395, 280, 30, 130, 9, C.gold, 12 * (1 - (t - 1.1) / 0.4));
  });
  if (got) { confetti(d, 90, 200, 1400, 820, 4); bubble("넘어갔다!", 800, 108, { p: clamp((d - 0.1) / 0.2), size: 92, kind: "gold", A: A * 3 }); }
  const u = seg(t, HIT - 0.35, HIT + 0.75, E.lin); if (u > 0 && u < 1) { const f = (v) => [mix(-120, 1720, v), mix(860, -60, v) - Math.sin(v * Math.PI) * 130]; comet(trail(f, u, 18, 0.02), mix(70, 34, u), A); }
  if (got) flash(0.7 * (1 - seg(d, 0, 0.16)), "#fff"); vig(0.3);
}

/* ---------- 보통 쿠폰 1~2장, 기다린 쿠폰 79장 (0~4.2) ---------- */
export function boxes(t, A) {
  const SW = 1.45, after = t >= SW, n = after ? 2 + 77 * seg(t, SW + 0.15, 2.7, E.io) : 2 * seg(t, 0.35, 0.75);
  cover(grad(0, 0, 0, 900, [[0, "#2b4c5b"], [1, "#14252f"]])); g.fillStyle = after ? "#8a5a33" : "#5b5048"; g.fillRect(-300, 190, 2300, 900); line([-300, 190, 2000, 190], C.ink, 10);
  for (let r = 0; r < 5; r++) rr(-300, 328 + r * 104, 2300, 15, 2, "#4a2c17", 5);
  for (let i = 0; i < 100; i++) pizzaBox(92 + (i % 20) * 74.6, 306 + Math.floor(i / 20) * 104, 1.2, clamp((n - ((i * 37) % 100)) * 0.6 + (n >= 79 ? 0.4 : 0) * ((i * 37) % 100 < 79 ? 1 : 0)), i);
  const pop = after ? 1 + Math.exp(-(t - SW) * 8) * 0.1 : 1;
  at(800, 100, pop, 0, () => { rr(-560, -82, 1120, 164, 28, "#09141c", 8, after ? C.gold : "#7f949d"); txt(after ? "기다린 쿠폰" : "보통 쿠폰", -500, 4, 62, C.cream, { al: "left" }); txt(after ? String(Math.round(n)) : "1~2", 135, 6, 138, after ? C.gold : "#b9c7cc"); txt("/ 100장 사용", 510, 10, 50, "#b9c7cc", { al: "right" }); });
  const s = "2025년 시즌 · 피자 체인 마케팅 대행사 발표 · 보통은 업계 평균", w = textW(s, 28, "b") + 44; rr(800 - w / 2, 826, w, 50, 12, "rgba(7,14,20,.85)"); txt(s, 800, 852, 28, "#dfe9ec", { f: "b" });
  flash(1 - seg(t, 0, 0.15), "#fff1c4"); vig(after ? 0.2 : 0.45);
}
