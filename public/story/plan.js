// 사장님이 미리 보는 예측 화면과, 마지막의 서비스 구성 그림
import { g, C, SKIN, E, clamp, mix, seg, at, alpha, rr, circ, line, txt, glow, person, plate, lantern } from "./art.js";
import { V, NM, cover, phone, grip } from "./world.js";

/**
 * 예측값은 앱의 사장님 화면(이벤트 걸기 > 프로모션 분석)과 같은 식으로 계산한 예시다.
 * 지난 경기 응모 평균 34명, 정원 30명에서 마감 → 방문율 1/6(조건 미달)~1/3(달성) → 결제 1건 4만 원
 */
const PAST = [28, 33, 41], CAP = 30, SPEND = 4;
const JOIN = Math.min(CAP, Math.round(PAST.reduce((a, b) => a + b) / PAST.length)), LOW = Math.round(JOIN / 6), HIGH = Math.round(JOIN / 3);
const ink = "#2b2418", soft = "#6b5d46";

function uiForecast(e, A) {
  g.fillStyle = "#fbf5e6"; g.fillRect(0, 0, 360, 700);
  lantern(34, 62, 0.95, 1, A); txt("골목점등", 56, 63, 25, ink, { al: "left" }); rr(252, 46, 88, 33, 16, C.deep); txt("사장님", 296, 63, 16, C.white, { f: "b" });
  // 짧은 순간에 읽히게 두 가지만 크게: 손님 몇 팀, 매출 얼마. 계산 근거는 앱의 프로모션 분석 화면에 있다
  txt("오늘 늦게 열면?", 180, 132, 46, ink);
  const box = (y, h, t0, f) => { const p = seg(e, t0, t0 + 0.28), k = 1 + 0.05 * Math.sin(clamp((e - t0) / 0.45) * Math.PI); if (p > 0) alpha(p, () => at(180, y + (1 - p) * 24, k, 0, () => { rr(-164, -h / 2, 328, h, 22, "#ffeecb", 3.4, ink); f(); })); };
  box(276, 190, 0.3, () => { txt("예상 손님", 0, -58, 28, soft, { f: "b" }); txt(`${LOW}~${HIGH}팀`, 0, 24, 100, C.deep); });
  box(486, 190, 0.95, () => { txt("예상 매출", 0, -58, 28, soft, { f: "b" }); txt(`${LOW * SPEND}~${HIGH * SPEND}만 원`, 0, 22, 65, C.red); });
  txt("시연용 예시", 180, 618, 19, soft, { f: "b" });
}
/** e는 화면이 열린 뒤 지난 시간, d는 전체 길이 */
export function forecast(e, d, A, nar) {
  const a = seg(e, 0, 0.3) * (1 - seg(e, d - 0.28, d)), y = mix(1500, nar ? 462 : 398, seg(e, 0, 0.42, E.out) * (1 - seg(e, d - 0.3, d, E.in))), x = nar ? 655 : 660, k = nar ? 1.24 : 1.02;
  g.save(); g.globalAlpha = 0.72 * a; cover("#07111a"); g.restore();
  glow(x, y, 640, 0.3 * a, "#ffd98a");
  // 앞 장면과 같은 자리의 사장님. 숫자를 보고 표정이 바뀐다
  const joy = seg(e, 1.05, 1.3); person({ who: "owner", x: 1120, y: 1030, s: 4.3, A, turn: -0.8, hl: [mix(-16, -14, joy), mix(-40, -58, joy)], hr: [mix(18, 12, joy), mix(-32, -58, joy)], arms: "front", face: joy > 0.4 ? "wow" : "smile", shadow: 0, up: Math.sin(joy * Math.PI) * 8 });
  grip(x, y, k, 0, SKIN[1], "#2f6f78", true); phone(x, y, k, 0, () => uiForecast(e, A)); grip(x, y, k, 0, SKIN[1], "#2f6f78");
}

/* ---------- 서비스 구성 ---------- */
const SOFT = "#8ba3ad";
/** 화살표. q는 그려진 정도, on은 강조, 강조 중에는 빛이 따라 흐른다 */
function arrow(pts, q, on, A) {
  if (q <= 0.01) return;
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = L.reduce((a, b) => a + b), col = on > 0.5 ? C.gold : SOFT;
  const pos = (d) => { for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = Math.min(1, d / L[i]), [a, b] = [pts[i], pts[i + 1]]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0]), i]; } d -= L[i]; } };
  const [ex, ey, r, n] = pos(all * q), path = [...pts.slice(0, n + 1).flat(), ex - Math.cos(r) * 12, ey - Math.sin(r) * 12];
  line(path, C.ink, 16); line(path, col, on > 0.5 ? 9 : 7);
  at(ex, ey, 1, r, () => { g.beginPath(); g.moveTo(2, 0); g.lineTo(-24, -16); g.lineTo(-24, 16); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); });
  if (on > 0.5 && q >= 1) { const [dx, dy] = pos(((A * 0.9) % 1) * all); glow(dx, dy, 46, 0.9, C.gold); circ(dx, dy, 10, C.white, 3); }
}
function label(x, y, n, s, size, p, on) {
  alpha(p, () => { g.font = `400 ${size}px "Do Hyeon"`; const w = g.measureText(s).width, r = size * 0.56, all = w + r * 2 + 10, l = x - all / 2; rr(l - 12, y - size * 0.78, all + 26, size * 1.56, size * 0.5, "rgba(8,18,26,.94)"); circ(l + r, y, r, on > 0.5 ? C.gold : "#d5dfe2", 3); txt(n, l + r, y + 2, size * 0.8, C.ink); txt(s, l + r * 2 + 10, y + 2, size, on > 0.5 ? C.gold : C.white, { al: "left" }); });
}
function node(x, y, w, h, p, on, f) { if (p <= 0.01) return; alpha(Math.min(1, p * 1.5), () => at(x, y, 0.8 + 0.2 * E.back(clamp(p)), 0, () => { if (on > 0) glow(0, 0, w * 0.85, 0.34 * on, C.gold, h * 0.95); rr(-w / 2, -h / 2, w, h, 26, "#1f3a48", 7, on > 0.5 ? C.gold : "#4f6c7a"); f(); })); }
const guest = (A) => person({ who: "curl", x: 0, y: 30, s: 1.5, A, shadow: 0.6, face: "happy", hr: [20, -58], arms: "front", ir: () => { rr(-8, -25, 16, 29, 4, "#16222b", 2.2); rr(-5.6, -22.5, 11.2, 24, 2, C.gold); } });
const owner = (A) => { person({ who: "owner", x: 0, y: 30, s: 1.5, A, shadow: 0.6, face: "grin", hl: [-9, -40], hr: [13, -40], arms: "front", turn: -0.2 }); plate(4, -34, 0.72, A); };
/** 마지막 그림이 나타나는 때. 번호 1을 보여 줄 때 2~5는 아직 그리지 않는다 */
export const SHOW = { server: 0.15, data: 0.4, owner: 0.75, guest: 3.3, steps: [1.1, 2.3, 3.5, 4.7, 5.9], loop: 7.3 };
const PART = [SHOW.server, SHOW.guest, SHOW.owner, SHOW.data, SHOW.data + 0.2, ...SHOW.steps];
/** e는 마지막 화면이 뜬 뒤 지난 시간 */
export function system(e, A) {
  if (e <= 0) return;
  const W = V.R - V.L, nar = W < 1080, p = (i) => seg(e, PART[i], PART[i] + 0.4), step = e < SHOW.loop ? SHOW.steps.findLastIndex((s) => e >= s) : Math.floor((e - SHOW.loop) / 1.5) % 5, on = (n) => (step === n - 1 ? 1 : 0);
  const pill = (x, y, w, a, b, q) => node(x, y, w, 88, q, 0, () => { txt(a, 0, -17, nar ? 40 : 33, C.white); txt(b, 0, 21, nar ? 30 : 25, "#c5d4da", { f: "b" }); });
  if (!nar) {
    const k = Math.min(1, (W - 50) / 1500);
    at(800, 470, k, 0, () => { g.translate(-800, -470);
      arrow([[640, 322], [710, 360]], p(4), 0, A); arrow([[960, 322], [890, 360]], p(4), 0, A);
      arrow([[970, 450], [1218, 450]], p(5), on(1), A); arrow([[1218, 552], [970, 552]], p(6), on(2), A); arrow([[382, 450], [630, 450]], p(7), on(3), A); arrow([[630, 552], [382, 552]], p(8), on(4), A);
      arrow([[225, 616], [225, 672], [1375, 672], [1375, 620]], p(9), on(5), A);
      pill(600, 278, 330, "야구 경기 기록", "삼진·홈런·승패", p(3)); pill(1000, 278, 330, "서울시 공공데이터", "생활인구·추정매출", p(3));
      node(800, 478, 340, 232, p(0), on(1) || on(2) || on(3) || on(4), () => { lantern(0, -66, 2.3, 1, A); txt("골목점등 서버", 0, 8, 47, C.gold); txt("조건 달성 판정", 0, 50, 26, C.white, { f: "b" }); txt("손님 수·매출 예측", 0, 85, 26, C.white, { f: "b" }); });
      node(225, 486, 296, 250, p(1), on(3) || on(4) || on(5), () => { guest(A); txt("손님", 0, 60, 44, C.white); txt("경기를 보며 기다린다", 0, 96, 26, "#c5d4da", { f: "b" }); });
      node(1375, 486, 296, 250, p(2), on(1) || on(2) || on(5), () => { owner(A); txt("사장님", 0, 60, 44, C.white); txt("이벤트를 걸고 늦게 연다", 0, 96, 26, "#c5d4da", { f: "b" }); });
      label(1094, 412, "1", "예상 손님·매출", 29, p(5), on(1)); label(1094, 514, "2", "이벤트 걸기", 31, p(6), on(2)); label(506, 412, "3", "응모하기", 31, p(7), on(3)); label(506, 514, "4", "조건 달성 알림", 29, p(8), on(4)); label(800, 672, "5", "방문 확정하고, 가게에서 QR 인증", 36, p(9), on(5));
    });
  } else {
    const top = 236, room = V.B - 14 - top - (innerWidth / innerHeight > 0.8 ? 200 : 0), k = Math.min(1, room / 880, (W - 24) / 880);
    at(800, top, k, 0, () => {
      arrow([[-215, 92], [-215, 128]], p(4), 0, A); arrow([[215, 92], [215, 128]], p(4), 0, A);
      arrow([[120, 318], [120, 498]], p(5), on(1), A); arrow([[336, 498], [336, 318]], p(6), on(2), A); arrow([[-336, 498], [-336, 318]], p(7), on(3), A); arrow([[-120, 318], [-120, 498]], p(8), on(4), A);
      arrow([[-230, 762], [-230, 830], [230, 830], [230, 768]], p(9), on(5), A);
      pill(-215, 46, 400, "야구 경기 기록", "삼진·홈런·승패", p(3)); pill(215, 46, 400, "서울시 공공데이터", "생활인구·추정매출", p(3));
      node(0, 222, 830, 180, p(0), on(1) || on(2) || on(3) || on(4), () => { lantern(-300, 0, 3.4, 1, A); txt("골목점등 서버", 60, -40, 60, C.gold); txt("조건 달성 판정", 60, 18, 35, C.white, { f: "b" }); txt("손님 수·매출 예측", 60, 60, 35, C.white, { f: "b" }); });
      node(-230, 630, 380, 256, p(1), on(3) || on(4) || on(5), () => { guest(A); txt("손님", 0, 58, 48, C.white); txt("경기를 보며 기다린다", 0, 97, 31, "#c5d4da", { f: "b" }); });
      node(230, 630, 380, 256, p(2), on(1) || on(2) || on(5), () => { owner(A); txt("사장님", 0, 58, 48, C.white); txt("이벤트를 걸고 늦게 연다", 0, 97, 31, "#c5d4da", { f: "b" }); });
      label(-336, 372, "3", "응모", 37, p(7), on(3)); label(-125, 440, "4", "조건 달성 알림", 37, p(8), on(4)); label(142, 372, "1", "예상 손님·매출", 37, p(5), on(1)); label(318, 440, "2", "이벤트 걸기", 37, p(6), on(2)); label(0, 830, "5", "방문 확정하고, 가게에서 QR 인증", 43, p(9), on(5));
    });
  }
}
