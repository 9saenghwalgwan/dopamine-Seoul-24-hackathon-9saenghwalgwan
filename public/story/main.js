// 재생기: 시간, 화면 크기, 자막, 버튼, 체험으로 넘기기
// 순서: 1분 이야기(scenes.js) → 공 하나(ball/) → 켜진 간판으로 돌아와 체험 버튼
import { use } from "./art.js";
import { V } from "./world.js";
import { render as renderOne, END as ONE, CHAPTERS as CH1 } from "./scenes.js";
import { createSound as soundOne } from "./sound.js";
import { render as renderBall, END as BALL, CHAPTERS as CH2, OPT, textAt } from "./ball/scenes2.js";
import { createSound as soundBall } from "./ball/sound2.js";
import { CHARS } from "./ball/chars.js";

/* ---------- 두 이야기를 잇는 시간표 ---------- */
const CODA = 3.2, BACK = ONE + BALL, END = BACK + CODA; // CODA: 마지막에 다시 보는 켜진 간판
const CHAPTERS = [...CH1, ...CH2.map(([a, n]) => [a + ONE, n]), [BACK, "이제, 당신이 켜 볼 차례"]];
/** 전체 시각을 [공 하나인지, 그 이야기 안의 시각]으로 바꾼다 */
const local = (t) => (t < ONE ? [false, t] : t < BACK ? [true, t - ONE] : [false, t - BACK + ONE - CODA]);
/** 이야기가 바뀌는 순간의 어두움. 0이면 그대로, 1이면 깜깜하다 */
const dark = (t) => Math.max(t < ONE ? 1 - (ONE - t) / 0.5 : 0, t >= BACK - 0.35 && t < BACK ? 1 - (BACK - t) / 0.35 : 0, t >= BACK && t < BACK + 0.5 ? 1 - (t - BACK) / 0.5 : 0);

const $ = (s) => document.querySelector(s), app = $("#app"), cv = $("#cv"), g = cv.getContext("2d", { alpha: false });
use(g);

// 화면 아래 자막. 인물의 말은 그림 속 말풍선으로 나오므로 여기서는 화면 낭독기에만 전한다(q)
const CAPS = [
  [0.4, 3.4, "오늘 안우진 삼진 10개 나오려나?", 1], [3.5, 4.5, "튀김전문집 고척점 이벤트"], [4.6, 5.5, "안우진이 삼진 10개 잡으면"], [5.55, 7.5, "튀김 한 접시 무료!"], [7.6, 9.7, "17명이 같은 장면을 기다린다"], [10.4, 12.4, "7회초, 삼진 9개. 하나 남았다"], [13.6, 14.6, "풀카운트"], [19.2, 20.8, "잡았다!!!", 1], [21.2, 22.8, "10개 달성!"],
  [23.1, 23.95, "이겼다!!!", 1], [24.1, 24.95, "이대로 집에 가긴 아쉬운데…", 1], [25.1, 25.9, "튀김 한 접시 무료!", 1], [25.95, 26.45, "가자!", 1], [26.6, 28.5, "경기가 끝나도, 골목은 켜져 있다"], [29.5, 31, "안우진이 박해민 삼진 잡는 거 봤어?!", 1], [31.15, 33.7, "처음 만나도, 야구\u00a0얘기면 금방 친구"], [35.4, 37.2, "일주일 전"], [37.6, 39.05, "경기 날엔 더 늦게까지 열고 싶은데…", 1], [39.1, 40.6, "3시간 더 열면, 비용만 약 6만 원"], [40.7, 42.4, "나만 열면, 이 골목에 손님이 올까?"],
  [43.4, 45.8, "경기가 끝나면, 동네에 사람이 넘친다"], [46.2, 47.8, "이벤트를 열고 손님을 맞는 이웃들"], [48, 50.6, "손님과 매출을 미리 보고 정한다"], [50.8, 52.5, "나도 열자!", 1], [52.85, 54.5, "다시, 경기 날"], [55.2, 59.4, "이제, 당신이 켜 볼 차례"],
];
const at = (list, t) => list.find(([a, b]) => t >= a && t < b);

let state = "start", t = 0, A = 0, last = 0, dirty = true, sound = null, q = 1, slow = 0, tall = false, idle = 0;
const pref = (k, d) => { try { return localStorage.getItem("story-" + k) ?? d; } catch { return d; } }, keep = (k, v) => { try { localStorage.setItem("story-" + k, v); } catch {} };
let muted = pref("mute", "0") === "1", caps = pref("cap", "1") === "1";

/* ---------- 화면 크기 ---------- */
function fit() {
  const r = $("#stage").getBoundingClientRect(); if (!r.width || !r.height) return;
  const d = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.4e6 / (r.width * r.height))) * q, w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const s = Math.min(w / 900, h / 900);
  Object.assign(V, { s, L: 800 - w / 2 / s, R: 800 + w / 2 / s, T: 450 - h / 2 / s, B: 450 + h / 2 / s });
  tall = matchMedia("(max-aspect-ratio: 4/5)").matches;
  app.style.setProperty("--u", Math.min(r.width / 900, r.height / 900)); dirty = true;
}
function draw() {
  g.setTransform(V.s, 0, 0, V.s, cv.width / 2 - 800 * V.s, cv.height / 2 - 450 * V.s);
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.lineCap = g.lineJoin = "round";
  const [ball, x] = local(t), k = dark(t);
  if (!ball) renderOne(x, state === "start" ? A : x);
  else { // 공 하나는 16:9 한 화면이라 잘라 내지 않고 통째로 맞춘다
    const s = Math.min(cv.width / 1600, cv.height / 900); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#0a131b"; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(s, 0, 0, s, cv.width / 2 - 800 * s, cv.height / 2 - 450 * s); g.save(); g.beginPath(); g.rect(0, 0, 1600, 900); g.clip(); OPT.sub = caps && !tall; renderBall(x, x); g.restore();
  }
  if (k > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.globalCompositeOperation = "source-over"; g.fillStyle = "#0a131b"; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; }
}

/* ---------- 자막과 진행 막대 ---------- */
const put = (el, s) => { if (el.dataset.s !== s) { el.dataset.s = s; el.textContent = s; el.classList.toggle("on", !!s); } };
const segs = CHAPTERS.map(([a, name], i) => {
  const b = document.createElement("button"), end = CHAPTERS[i + 1]?.[0] ?? END; b.type = "button"; b.style.flexGrow = end - a; b.title = name; b.setAttribute("aria-label", `${i + 1}번 장면: ${name}`); b.append(document.createElement("i"));
  b.onclick = () => { jump(a + 0.01); play(); }; if (a === ONE || a === BACK) b.className = "part"; $("#bar").append(b); return [a, end, b.firstChild, b];
});
function ui() {
  const [ball, x] = local(t), c = state === "start" || ball || (t < ONE && x >= 55.2) ? null : at(CAPS, x), b = ball && state !== "start" ? textAt(x) : null;
  put($("#sub"), b ? (tall && !b.card ? b.s : "") : c && !c[3] ? c[2] : ""); put($("#say"), b ? (tall && !b.card ? "" : b.s) : c && c[3] ? c[2] : "");
  app.dataset.part = ball ? "ball" : "one"; app.classList.toggle("still", ball && state === "play" && performance.now() > idle);
  for (const [a, b, i, btn] of segs) { i.style.transform = `scaleX(${Math.min(1, Math.max(0, (t - a) / (b - a)))})`; btn.classList.toggle("now", state !== "start" && t >= a && t < b); }
}

/* ---------- 재생 ---------- */
function set(s) { state = s; app.dataset.state = s; $("#hit").setAttribute("aria-label", s === "play" ? "일시정지" : "재생"); $("#intro").inert = s !== "start"; $("#outro").inert = s !== "end"; dirty = true; }
function tune() { const X = window.AudioContext || window.webkitAudioContext; if (!sound && X) try { sound = join(new X()); sound.seek(t); } catch {} }
/** 두 이야기의 소리를 하나처럼 다룬다. 넘어갈 때 앞 이야기의 여운은 끊지 않는다 */
function join(ctx) {
  const one = soundOne(ctx), two = soundBall(ctx); let now = one, part = 0;
  const partAt = (t) => (t < ONE ? 0 : t < BACK ? 1 : 2), go = (t, early = 0) => { part = partAt(t); now = part === 1 ? two : one; now.seek(Math.max(0, local(t)[1] - early)); };
  return { ctx, one, two, tick(t) { if (partAt(t) !== part) { now.quiet(); go(t, 0.1); } now.tick(local(t)[1]); }, seek(t) { for (const s of [one, two]) { s.quiet(); s.seek(1e4); } go(t); }, mute(m) { one.mute(m); two.mute(m); } };
}
async function wake() { tune(); if (!sound) return; sound.mute(muted); if (sound.ctx.state !== "running") try { await sound.ctx.resume(); } catch {} }
function play() { wake(); last = performance.now(); set(t >= END ? "end" : "play"); }
function pause() { if (state !== "play") return; set("pause"); sound?.ctx.suspend(); }
function jump(x) { t = A = Math.max(0, x); sound?.seek(t); dirty = true; }
function finish() { set("end"); if (!matchMedia("(pointer: coarse)").matches) $("#asOwner").focus({ preventScroll: true }); }
function skip() { jump(END); wake(); last = performance.now(); finish(); }
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(1, (now - last) / 1000 || 0); last = now;
  if (state === "start") A += dt; else if (state === "play" || state === "end") { t += dt; A = t; sound?.tick(t); if (state === "play" && t >= END) finish(); } else if (!dirty) return;
  dirty = false; draw(); ui();
  // 느린 기기에서는 해상도를 낮춰 움직임을 지킨다
  if (state === "play") { slow += dt > 0.026 ? 1 : -0.6; if (slow < 0) slow = 0; if (slow > 26 && q > 0.5) { q *= 0.82; slow = 0; fit(); } }
}

/* ---------- 체험으로 넘기기: 앱이 읽는 저장값(jd-state)을 미리 써 둔다 ---------- */
function enter(role) {
  let s = {}; try { const p = JSON.parse(localStorage.getItem("jd-state") || "null"); if (p?.v === 2) s = p; } catch {}
  const now = { v: 2, startedAt: null, offset: 0, entries: {} };
  const my = { cond: "k5", promo: "service", perkLabel: "튀김 한 접시", perkCost: 4000, discount: 10, lottery: false, line: "경기 끝나도 불 켜 둘게요" };
  Object.assign(s, now, role === "owner" ? { owner: true, otab: "prep" } : { owner: false, tab: "map", selected: "me", my: { ...my, published: true } });
  try { localStorage.setItem("jd-state", JSON.stringify(s)); } catch {}
  location.href = new URL("../app/", location.href);
}

$("#start").onclick = () => { jump(0); play(); };
$("#direct").onclick = $("#skip").onclick = skip;
$("#again").onclick = () => { jump(0); play(); };
$("#asGuest").onclick = () => enter("guest"); $("#asOwner").onclick = () => enter("owner");
$("#hit").onclick = () => (state === "play" ? pause() : state === "pause" && play());
const btn = (id, on, l) => { const b = $(id); b.setAttribute("aria-pressed", on); b.querySelector("span").textContent = l; };
const toggles = () => { btn("#mute", !muted, muted ? "소리 끔" : "소리 켬"); btn("#cc", caps, caps ? "자막 켬" : "자막 끔"); app.classList.toggle("nocap", !caps); };
$("#mute").onclick = () => { muted = !muted; keep("mute", muted ? "1" : "0"); sound?.mute(muted); toggles(); }; $("#cc").onclick = () => { caps = !caps; keep("cap", caps ? "1" : "0"); toggles(); }; toggles();
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const i = CHAPTERS.findLastIndex(([a]) => a <= t);
  if (e.code === "Space" && !["BUTTON", "A"].includes(document.activeElement?.tagName)) { e.preventDefault(); state === "start" ? $("#start").click() : $("#hit").click(); }
  else if (state !== "start" && e.key === "ArrowRight") CHAPTERS[i + 1] ? (jump(CHAPTERS[i + 1][0] + 0.01), play()) : skip();
  else if (state !== "start" && e.key === "ArrowLeft") { jump(Math.max(0, (t - CHAPTERS[i][0] < 1.2 && i ? CHAPTERS[i - 1][0] : CHAPTERS[i][0]) + 0.01)); play(); }
  else if (e.key === "Escape" && state !== "end") skip(); else if (e.key === "m") $("#mute").click(); else if (e.key === "c") $("#cc").click();
});
for (const e of ["pointermove", "pointerdown", "keydown", "focusin"]) addEventListener(e, () => { idle = performance.now() + 1800; });
document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(); if (state === "end") sound?.ctx.suspend(); } else if (state === "end") sound?.ctx.resume(); });
new ResizeObserver(fit).observe($("#stage"));

// 글꼴이 준비되면 시작한다. 늦어도 3초 뒤에는 시작한다
const words = "박거속km짠처얘금겼긴쉬철경기날엔더늦게까지열고싶은데나만이골목에손님올까우리가비용만앱에서봤었던그있미리보고정한다예상매출팀지난세기록안뤄날결제준시연서버손님과율계산울공공데이터생활구추조건판수걸림배고픈데문연없나만두집홈런나오군서비스국수역전승이곱빼카도루음료잔투타자평소보약더넘친맞웃들튀김전문집고척점안우진이오늘선발투수잡으면무료로드려요나오려나김상혁한규원이지민말까지골목점등연장순분식삼진개면튀김한접시테이블당응모하기했어요함께기다리는사람명직관요정돔뒤산책야장러지도내이벤트프로필달성받으러가방문확정회초풀카운트아잡았다팡국수만두치킨카페곱창우동호떡김밥볶이묵순대경기날일주전혹시님여닫네더예비원밤손님남돈해어쩌열림음나자렸인증QRKBSO0123456789+,/:!?…중 끝에서";
Promise.race([Promise.all([document.fonts.load('40px "Do Hyeon"', words), document.fonts.load('700 20px "IBM Plex Sans KR"', words)]).catch(() => {}), new Promise((r) => setTimeout(r, 3000))]).then(() => {
  fit(); const p = new URLSearchParams(location.search).get("t"); set("start"); if (p !== null) { jump(+p); set("pause"); } app.classList.add("ready"); requestAnimationFrame(frame); setTimeout(tune, 250); // 소리 재료는 누르기 전에 만들어 둔다
  for (const f of ['40px "Do Hyeon"', '700 40px "IBM Plex Sans KR"', '500 40px "IBM Plex Sans KR"']) document.fonts.load(f, CHARS).catch(() => {}); // 공 하나의 글꼴은 첫 이야기가 나오는 동안 받는다
});
window.__story = { seek(x) { jump(x); if (state === "start" || state === "end") set("pause"); }, play, pause, get t() { return t; }, get state() { return state; }, get q() { return q; }, get sound() { return sound; }, ONE, BACK, END };
