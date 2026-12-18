// 고척스카이돔. 공중 사진과 야경 사진의 특징만 남겼다:
// 한쪽으로 치켜든 납작한 은색 타원, 골이 진 흰 막 지붕, 몸통을 휘감는 빛줄기 셋, 물결처럼 들린 밑단, 파란 철탑, 광장의 야구공 조형물
import { g, C, TAU, at, alpha, shape, rr, circ, ell, line, glow } from "../art.js";
import { iso } from "./world.js"; // 서로 불러오므로 함수 안에서만 쓴다

/* ---------- 미리 만드는 길 ---------- */
/** 점들을 부드럽게 잇는 SVG 경로(앞머리 M은 뺀다) */
function through(p) {
  let d = "";
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; }
  return d;
}
const M = (p) => `M${p[0][0]} ${p[0][1]}` + through(p), P2 = (d) => new Path2D(d);

// 은색 껍데기: 윗선, 그리고 양쪽 입구 위로 들리고 가운데는 땅까지 내려오는 밑단
const TOP = [[-236, 34], [-246, 4], [-234, -24], [-200, -46], [-152, -60], [-60, -88], [60, -108], [150, -110], [200, -97], [234, -72], [246, -42], [241, -10], [226, 22]];
const HEMR = [[226, 22], [178, 29], [118, 42], [62, 74], [26, 112]], HEML = [[-76, 115], [-104, 84], [-148, 58], [-196, 42], [-236, 34]];
const SHELL = P2(M(TOP) + through(HEMR) + "Q-24 121 -76 115" + through(HEML) + "Z");
// 빛을 받는 윗면과 그늘진 아랫면의 경계
const LIT = P2(M([[-260, 6], [-205, 22], [-120, 36], [-10, 26], [130, -6], [215, -42], [262, -76]]) + "L262 -200L-260 -200Z");
const SHINE = P2(M([[-226, -14], [-150, 4], [-40, 4], [90, -18], [176, -60], [206, -92]]) + through([[206, -92], [160, -74], [76, -36], [-40, -14], [-150, -20], [-226, -14]]));
// 몸통을 휘감는 빛줄기 셋(야경 사진)
const LED = [[[-178, -44], [-104, -20], [-10, -12], [86, -27], [146, -64], [163, -98]], [[-222, -20], [-140, 12], [-30, 19], [90, -1], [176, -42], [210, -82]], [[4, 106], [34, 66], [92, 34], [172, 12], [244, -22]]].map((p) => P2(M(p)));
// 금속판 이음매
const PANEL = P2(Array.from({ length: 43 }, (_, i) => { const x = -240 + i * 11.4; return `M${x} -70Q${x * 1.05} 20 ${x * 0.9} 124`; }).join(""));
// 밑단 아래 흰 콘크리트와 유리 입구
const BASE = P2(M([[-234, 36], [-206, 70], [-152, 98], [-88, 114], [-24, 118], [44, 114], [116, 99], [180, 69], [224, 26]]) + "L120 0H-120Z");
const GLASS = P2(M([[-226, 30], [-200, 56], [-150, 82], [-88, 98], [-24, 102], [44, 98], [114, 83], [174, 54], [218, 16]]) + "L120 0H-120Z");
const MULL = P2(Array.from({ length: 34 }, (_, i) => `M${-220 + i * 13} 20V104`).join(""));
// 막 지붕: 기울어진 타원. 앞뒤를 가로지르는 골 때문에 윗선이 물결친다
const RA = 156, RB = 41, RN = 15, RX = 0, RY = -83, RR = -0.165;
const rib = (i) => { const s = -1 + (2 * i) / RN, k = Math.sqrt(Math.max(0, 1 - s * s)); return [s * RA, k]; };
const RIM = Array.from({ length: RN + 1 }, (_, i) => { const [x, k] = rib(i); return [x, RB * k]; });
const ROOF = (() => {
  let d = `M${-RA} 0`;
  for (let i = 1; i <= RN; i++) { const [x0, k0] = rib(i - 1), [x, k] = rib(i); d += `Q${(x0 + x) / 2} ${-RB * (k0 + k) / 2 - 6 * Math.min(k0 + k, 1)} ${x} ${-RB * k}`; }
  return P2(d + `A${RA} ${RB} 0 0 1 ${-RA} 0Z`);
})();
const RIMP = P2(`M${RA} 0A${RA} ${RB} 0 0 1 ${-RA} 0`);
const RIBS = P2(RIM.slice(1, -1).map(([x, y], i) => `M${x} ${y}Q${x + 5} ${-8} ${x} ${-RB * rib(i + 1)[1]}`).join(""));
const FOLD = P2(RIM.slice(1, -1).map(([x, y], i) => { const k = rib(i + 1)[1]; return `M${x + 1} ${y}Q${x + 6} -8 ${x + 1} ${-RB * k}L${x + 9} ${-RB * k + 2}Q${x + 13} -8 ${x + 8} ${y - 1}Z`; }).join(""));
// 파란 철탑
const TW = 11, TH = 176, TOWER = P2(Array.from({ length: 8 }, (_, i) => { const a = -i * 22, b = a - 22; return `M${-TW} ${a}L${TW} ${b}M${TW} ${a}L${-TW} ${b}`; }).join("") + `M${-TW} 0V${-TH}M${TW} 0V${-TH}`);
// 야구공 조형물의 가는 살
const WIRE = P2(Array.from({ length: 9 }, (_, i) => { const u = -0.86 + i * 0.215, h = Math.sqrt(1 - u * u) * 19; return `M${u * 19 - h * 0.35} ${-h * 0.94}Q${u * 19 + 5} 0 ${u * 19 + h * 0.35} ${h * 0.94}`; }).join(""));

// 실밥 두 줄과 바늘땀
const DISC = P2("M-19 0A19 19 0 1 0 19 0A19 19 0 1 0 -19 0Z");
const SEAM = P2("M-12 -13.5Q-1.5 0 -12 13.5M12 -13.5Q1.5 0 12 13.5");
const STITCH = P2([-9, -4.5, 0, 4.5, 9].map((y) => { const x = 6.8 + (y * y) / 34; return `M${-x - 3.6} ${y - 1.6}L${-x + 3.6} ${y + 1.6}M${x - 3.6} ${y + 1.6}L${x + 3.6} ${y - 1.6}`; }).join(""));

/* ---------- 그리기 ---------- */
let river;
/** 돔 옆을 흐르는 안양천. 길보다 먼저 그려서 길이 다리가 된다 */
export function isoRiver(A) {
  const q = (a, b) => { const p = [iso(a, -30), iso(b, -30), iso(b, 30), iso(a, 30)]; return P2(`M${p.map((v) => v.join(" ")).join("L")}Z`); };
  river ||= [q(-9.5, -6.75), q(-9.1, -7.2)];
  shape(river[0], "#1f3d3a"); shape(river[1], "#1d4a5c");
  for (let i = 0; i < 26; i++) { const y = -13 + i * 1.02, x = -8.8 + ((i * 0.61) % 1) * 1.3, k = 0.3 + 0.18 * Math.sin(A * 1.6 + i * 2); const [a, b] = iso(x, y), w = 12 + (i % 3) * 7; g.beginPath(); g.moveTo(a - w, b); g.quadraticCurveTo(a - w / 2, b - 5, a, b); g.quadraticCurveTo(a + w / 2, b + 5, a + w, b); g.strokeStyle = `rgba(150,208,220,${k * 0.8})`; g.lineWidth = 3; g.stroke(); }
}
/** 다리 난간 */
export function isoBridge() { for (const y of [-0.66, 0.66]) { line([...iso(-9.6, y), ...iso(-6.7, y)], C.ink, 9); line([...iso(-9.6, y, 0.05), ...iso(-6.7, y, 0.05)], "#8ba3ad", 4); } }
/** 파란 철탑. 뒤쪽 건물에 가리지 않게 동네 다음에 그린다 */
export function isoTower() {
  const [x, y] = iso(-3.7, -3.7);
  at(x + 284, y + 18, 1, 0, () => {
    ell(2, 2, 22, 7, "rgba(6,14,20,.4)");
    rr(-4, -TH + 4, 8, TH - 4, 2, "#7f97a8"); shape(TOWER, null, 7.5); shape(TOWER, null, 3.4, "#3f78d6"); rr(-TW - 4, -TH - 5, TW * 2 + 8, 8, 2, "#3f78d6", 3);
  });
}
function ballArt(x, y) {
  glow(x, y + 8, 66, 0.4, "#ffb04d", 46);
  at(x, y, 1.12, 0, () => {
    ell(0, 19, 27, 9, "#2d5a43", 3); circ(0, 0, 19, "#69706c", 4.5); g.save(); g.clip(DISC); shape(WIRE, null, 1.5, "#e6dcc0");
    for (const [c, w] of [[C.ink, 7.5], ["#e09a48", 4.4]]) shape(SEAM, null, w, c);
    shape(STITCH, null, 1.8, "#e09a48"); g.restore(); circ(0, 0, 19, null, 3.2);
  });
}
/** 위에서 비스듬히 본 돔과 광장. lit 1은 환하고, 0이면 한 톤 가라앉아 가게 불빛에 시선을 넘긴다 */
export function isoDome(A, lit = 1) {
  const [x, y] = iso(-3.7, -3.7), breathe = 0.9 + 0.1 * Math.sin(A * 1.3);
  const p = [iso(-6.7, -6.7), iso(-0.78, -6.7), iso(-0.78, -0.78), iso(-6.7, -0.78)];
  shape(`M${p.map((v) => v.join(" ")).join("L")}Z`, "#2b434f");
  glow(x, y + 10, 400, 0.34, "#9fdcea", 230);
  for (let i = 0; i < 8; i++) { const [a, b] = iso(-6.35, -6.5 + i * 0.78); ell(a, b + 3, 13, 5, "rgba(6,14,20,.35)"); rr(a - 2, b - 10, 4, 12, 1, C.ink); circ(a, b - 18, 12 + (i % 3), "#2f5c4c", 3.5); circ(a - 4, b - 22, 4, "#417560"); }
  at(x, y, 1, 0, () => {
    ell(0, 52, 236, 78, "rgba(6,14,20,.38)");
    // 입구
    shape(BASE, "#c9d5d8", 6);
    g.save(); g.clip(GLASS); g.fillStyle = "#e8cf93"; g.fillRect(-240, 0, 480, 130); shape(MULL, null, 3, "#33474f"); g.restore();
    shape(GLASS, null, 3);
    // 껍데기
    shape(SHELL, "#75858f");
    g.save(); g.clip(SHELL); shape(LIT, "#a3b7c3"); shape(SHINE, "#c3d3da"); shape(PANEL, null, 1.3, "rgba(20,38,48,.2)");
    for (const l of LED) shape(l, null, 7, "#2f4a59");
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.22 * breathe; for (const l of LED) shape(l, null, 15, "#8fdcff"); g.restore();
    LED.forEach((l, i) => shape(l, null, i < 2 ? 3.6 : 2.6, "#d3f1fb"));
    g.save(); g.setLineDash([70, 460]); g.lineDashOffset = -A * 130; for (const l of LED) shape(l, null, 4.6, "#ffffff"); g.restore();
    g.restore(); alpha(0.36 * (1 - lit), () => shape(SHELL, "#17303d")); shape(SHELL, null, 6);
    // 막 지붕
    at(RX, RY, 1, RR, () => {
      shape(RIMP, null, 13); shape(ROOF, "#e2ebed"); g.save(); g.clip(ROOF); shape(FOLD, "#c8d7dc"); shape(RIBS, null, 2, "#8aa1ab"); g.restore(); shape(ROOF, null, 4.5); shape(RIMP, null, 4.5);
      for (let i = 1; i < RN; i++) circ(RIM[i][0], RIM[i][1] + 5, 2.6, "#f2fdff");
      alpha(0.36 * (1 - lit), () => shape(ROOF, "#17303d"));
    });
  });
  ballArt(x, y + 160);
}
// 멀리서 옆으로 본 돔: 왼쪽은 길게 눕고 오른쪽이 높다
const FAR = P2(M([[-338, 50], [-344, 10], [-322, -34], [-240, -80], [-110, -128], [40, -156], [170, -150], [270, -112], [332, -52], [346, 8], [334, 50]]) + "Z");
const FARROOF = P2(M([[-214, -90], [-120, -134], [20, -172], [130, -172], [196, -142]]) + "Q20 -128 -214 -90Z");
const FARLED = [[[-250, -66], [-150, -62], [0, -98], [120, -128], [222, -128]], [[-318, -32], [-200, -22], [-40, -50], [130, -92], [280, -98]], [[-30, 48], [20, 14], [110, -18], [230, -46], [326, -48]]].map((p) => P2(M(p)));
const FARGATE = [P2("M-290 52C-270 2 -130 2 -90 52Z"), P2("M30 52C70 6 250 -2 310 52Z")];
/** 골목 너머로 멀리 보이는 돔. 가운데 아래쯤이 (x, y) */
export function farDome(x, y, k) {
  at(x, y, k, 0, () => {
    glow(0, -60, 420, 0.3, "#9fdcea", 220);
    at(382, 50, 1.5, 0, () => { shape(TOWER, null, 7); shape(TOWER, null, 3, "#34587f"); });
    shape(FARROOF, "#5d808d", 7); shape(FAR, "#2b4c5b", 7);
    for (const d of FARGATE) shape(d, "#d9bd7c", 5);
    for (const l of FARLED) shape(l, null, 5, "rgba(190,232,242,.62)");
  });
}
/** 광장에서 올려다본 돔. 경기가 막 끝난 밤이라 환하다 */
export function plazaDome(x, y, k, A) {
  at(x, y, k, 0, () => {
    glow(0, -50, 560, 0.5, "#9fdcea", 300);
    at(392, 50, 1.5, 0, () => { rr(-4, -TH + 4, 8, TH - 4, 2, "#5f7788"); shape(TOWER, null, 6); shape(TOWER, null, 2.8, "#3f78d6"); });
    shape(FARROOF, "#d5e2e6", 5); g.save(); g.clip(FARROOF); for (let i = 0; i < 17; i++) line([-200 + i * 25, -70, -176 + i * 25, -180], "#9db2bb", 2.4); g.restore();
    const l = g.createLinearGradient(0, -150, 0, 52); l.addColorStop(0, "#a9bdc8"); l.addColorStop(0.5, "#84979f"); l.addColorStop(1, "#5b6d78"); shape(FAR, l);
    g.save(); g.clip(FAR); for (let i = 0; i < 46; i++) line([-345 + i * 15.4, -160, -330 + i * 14.6, 56], "rgba(20,38,48,.16)", 1.2);
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.26 + 0.06 * Math.sin(A * 2); for (const d of FARLED) shape(d, null, 15, "#8fdcff"); g.restore(); for (const d of FARLED) shape(d, null, 4, "#e0f6fd"); g.restore();
    for (const d of FARGATE) { shape(d, "#ffe3a3"); g.save(); g.clip(d); for (let i = 0; i < 48; i++) line([-330 + i * 14, 0, -330 + i * 14, 54], "#5a4a2c", 1.8); g.restore(); shape(d, null, 4); }
    shape(FAR, null, 5);
  });
}
export const plazaBall = (x, y, k) => at(x, y, k, 0, () => ballArt(0, 0));
