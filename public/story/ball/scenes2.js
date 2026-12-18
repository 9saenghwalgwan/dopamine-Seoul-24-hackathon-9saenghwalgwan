// 이어 붙이기: 섹션마다 타이핑 메시지 하나, 그다음 그 말을 보여 주는 장면
import { part1 } from "./part1.js";
import { part2 } from "./part2.js";
import { typeCard, typeEnd } from "./part3.js";
import { meter, steps } from "./part4.js";
import { b2b } from "./part5.js";
import { mlb, MLB, hundred, HUNDRED } from "./part7.js";
import { winter, WINTER } from "./part8.js";
import { drop } from "./part6.js";
import { sub, flash } from "./kit.js";
const msg = (id, lines, hold = 1.05, o) => ({ id, card: 1, dur: +(typeEnd(lines) + hold).toFixed(2), lines, draw: (t, A, dur) => typeCard(t, dur, lines, o) });
const old = (id, f, a, b, speed = 1, caps = []) => ({ id, dur: (b - a) / speed, caps, draw: (t, A) => { f(Math.min(a + t * speed, b - 0.001), A); } });
const own = (id, f, dur, caps = []) => ({ id, dur, caps, draw: f });
/** 자막 시각은 그 장면이 시작하고 나서의 초 */
export const SECTIONS = [
  ["쿠폰의 문제", [msg("m0", [["우리는 쿠폰이 아니라"], ["기대감을 팝니다", 1]]), old("give", part1, 0.6, 2.95), own("drop", drop, 2.75), old("step", part1, 6.1, 8.95), msg("m1", [["쉽게 얻은 쿠폰은"], ["잊혀진다", 1]])]],
  ["기대감의 힘", [msg("m2", [["하지만 기다리게 하면"], ["찾아간다", 1]]), old("fly", part1, 20, 22, 0.74, [[0.15, 2.65, "지구 반대편에선 이미 이런 이벤트가 있었다"]]), own("mlb", mlb, MLB, [[1.55, 3.7, "삼진 하나만 더 나오면, 관중 모두 피자"]]), own("boxes", hundred, HUNDRED, [[1.85, 3.65, "그냥 받은 쿠폰은, 거의 쓰이지 않는다"], [4.2, 7.75, "기다린 쿠폰은, 찾아가서 쓴다"]])]],
  ["사업성", [msg("m3", [["사업이 되는"], ["구조", 1]]), own("meter", meter, 6.9, [[3.5, 6.75, "온 손님만큼만 낸다"]]), own("steps", steps, 4.6, [[2.4, 4.45, "방문이 쌓이면, 수익원도 늘어난다"]]), own("b2b", b2b, 11.6, [[2.85, 4.4, "게임 회사는, 새 이용자를 만난다"], [6.25, 7.8, "굿즈 회사는, 팬에게 바로 판다"], [9.65, 11.45, "치킨 브랜드는, 신메뉴를 알린다"]])]],
  ["동네의 매출", [msg("m4", [["점등된 골목으로"], ["동네 상권이 살아난다", 1]]), old("towns", part2, 57.5, 60.7), old("seven", part2, 61, 63.95)]],
  ["겨울에도", [msg("m6", [["야구 비시즌에도"], ["모일 이유는 있다", 1]]), own("winter", winter, WINTER, [[0.5, 7.2, "한 달에 한 번, 예상을 적고 맞춰 본다"]])]],
  ["마지막 한마디", [old("catch", part2, 87, 89.2), msg("m7", [["우리는 쿠폰이 아니라"], ["기대감을 팝니다", 1]], 2.4, { brand: 1, last: 1 })]],
];
let z = 0; export const SEGS = [], CHAPTERS = [];
SECTIONS.forEach(([name, list], s) => { CHAPTERS.push([z, name]); for (const q of list) { SEGS.push({ ...q, at: z, sec: s }); z += q.dur; } });
export const END = z;
/** 자막을 그림 안에 그릴지. 세로 화면에서는 재생기가 그림 아래에 크게 보여 준다 */
export const OPT = { sub: true };
export function textAt(time) {
  const s = SEGS.findLast((q) => time >= q.at) || SEGS[0], t = time - s.at;
  return s.card ? { card: 1, s: s.lines.map((l) => l[0]).join(" ") } : { s: s.caps?.find(([a, b]) => t >= a && t < b)?.[2] || "" };
}
export function render(time, A = time) {
  const s = SEGS.findLast((q) => time >= q.at) || SEGS[0], t = Math.min(time - s.at, s.dur); s.draw(t, A, s.dur);
  if (OPT.sub && s.caps?.length) sub(t, s.caps);
  if (!s.card && t < 0.12) flash(1 - t / 0.12, "#0a131b");
}
