import assert from "node:assert/strict";
import test from "node:test";
import { DAYS, SHOPS, othersOpen } from "./data.ts";
import { guestsOf, seedOf, teamCounts } from "./fans.ts";
import { GAME_LENGTH, chaseText, crowdAt, gameAt, hitTime, nextPlayAt, resultOf } from "./game.ts";
import { FRAMES } from "./gameScript.ts";
import { DEFAULTS, breakEven, expectedVisitors, profit, visitRate } from "./profit.ts";
import { josa } from "./josa.ts";
import { TEMP, addTemp, chancesFor, confirmLeft, stageOf } from "./promise.ts";

const base = { ...DEFAULTS, pledgeCost: 2000, limit: 20 };

test("남는 돈: 이뤄진 날 10명, 안 이뤄진 날 5명", () => {
  assert.equal(profit({ ...base, visitors: 10 }).left, 74000);
  assert.equal(profit({ ...base, pledgeCost: 0, visitors: 5 }).left, 29000);
});
test("공약 혜택은 한도까지만, 그 뒤는 기본 혜택", () => {
  assert.equal(profit({ ...base, visitors: 50 }).benefit, 20 * 2000 + 30 * 1000);
});
test("남기 시작하는 손님 수", () => {
  assert.equal(breakEven(base), 3);
  assert.equal(breakEven({ ...base, pledgeCost: 0 }), 3);
  assert.equal(breakEven({ ...base, margin: 0.01 }), null);
});
test("참여 30명이면 10명과 5명이 온다고 본다", () => {
  assert.equal(expectedVisitors(30, true), 10);
  assert.equal(expectedVisitors(30, false), 5);
});
test("가상 경기: 홈런과 삼진 10개는 이뤄지고 5득점은 안 이뤄진다", () => {
  const hr = hitTime("hr")!;
  assert.equal(resultOf("hr", null), "waiting");
  assert.equal(resultOf("hr", hr - 0.1), "waiting");
  assert.equal(resultOf("hr", hr), "hit");
  assert.equal(resultOf("run5", GAME_LENGTH - 1), "waiting");
  assert.equal(resultOf("run5", GAME_LENGTH), "miss");
  assert.equal(resultOf("k10", 999), "hit");
  assert.equal(resultOf("win", GAME_LENGTH), "hit");
  assert.equal(gameAt(GAME_LENGTH).clock, "21:30");
  assert.equal(nextPlayAt(GAME_LENGTH), GAME_LENGTH);
});
test("방문 확정은 이뤄진 뒤 30분 안에만 된다", () => {
  assert.equal(stageOf("hr", 20), "none");
  const hr = hitTime("hr")!;
  assert.equal(stageOf("hr", hr), "closed");
  assert.equal(stageOf("hr", 20, "joined"), "waiting");
  assert.equal(stageOf("hr", hr, "joined"), "confirm");
  assert.equal(confirmLeft("hr", hr), 30);
  assert.ok(Math.abs(confirmLeft("hr", hr + 30) - 15) < 0.001);
  assert.equal(stageOf("hr", hr + 60.1, "joined"), "expired");
  assert.equal(stageOf("hr", 500, "confirmed"), "confirmed");
  assert.equal(stageOf("run5", GAME_LENGTH, "joined"), "basic");
  assert.equal(confirmLeft("run5", 500), 0);
});
test("단골 온도: 한 번 안 오면 다음 경기는 2번", () => {
  assert.equal(chancesFor(TEMP.start), 3);
  assert.equal(addTemp(TEMP.start, TEMP.visit), 37);
  assert.equal(addTemp(TEMP.start, TEMP.noshow), 34.5);
  assert.equal(chancesFor(34.5), 2);
  assert.equal(chancesFor(35), 3);
});
test("수요일만 한 곳이 모자라다", () => {
  assert.deepEqual(DAYS.filter((d) => othersOpen(d.id) === 4).map((d) => d.id), ["wed"]);
});
test("참여 인원은 줄지 않고, 확정은 이뤄진 뒤에, 방문은 경기 뒤에 생긴다", () => {
  for (const s of SHOPS) {
    let before = 0;
    for (let t = 0; t <= GAME_LENGTH; t++) {
      const n = crowdAt(seedOf(s.id), t);
      assert.ok(n >= before);
      assert.equal(guestsOf(s.id, "hr", n, t).length, n);
      before = n;
    }
  }
  const n = crowdAt(seedOf("me"), 100);
  const count = (t: number, c: "hr" | "run5" = "hr") => guestsOf("me", c, n, t).filter((g) => g.status !== "joined").length;
  const hr = hitTime("hr")!;
  assert.equal(count(hr), 0);
  assert.ok(count(hr + 28) > n * 0.25 && count(hr + 28) < n * 0.55);
  assert.equal(count(500, "run5"), 0);
  assert.equal(guestsOf("me", "hr", n, GAME_LENGTH).filter((g) => g.status === "visited").length, 0);
  assert.ok(guestsOf("me", "hr", n, GAME_LENGTH + 40).some((g) => g.status === "visited"));
  assert.equal(teamCounts(guestsOf("me", "hr", n, 0)).reduce((a, b) => a + b.n, 0), n);
});
test("조사", () => {
  assert.equal(josa("홈런", "을", "를"), "홈런을");
  assert.equal(josa("도루", "을", "를"), "도루를");
  assert.equal(josa("삼진 10개", "이면", "면"), "삼진 10개면");
});
test("방문 비율은 이뤄진 날의 기록으로만 구한다", () => {
  assert.equal(visitRate([]), undefined);
  assert.equal(visitRate([{ hit: false, joined: 90, visited: 0 }]), undefined);
  assert.equal(visitRate([{ hit: false, joined: 90, visited: 0 }, { hit: true, joined: 60, visited: 30 }, { hit: true, joined: 40, visited: 10 }]), 0.4);
  assert.equal(expectedVisitors(50, true, 0.4), 20);
});
test("중계: 볼카운트, 아웃, 주자, 점수가 야구 규칙에 맞는다", () => {
  for (const [i, f] of FRAMES.entries()) {
    const where = `${f.t}초 ${f.inning}회 ${f.text}`;
    assert.ok(f.balls <= 3 && f.strikes <= 2 && f.outs <= 3, where);
    const p = FRAMES[i - 1];
    if (!p) continue;
    assert.ok(f.t > p.t, where);
    assert.ok(f.home >= p.home && f.away >= p.away, where);
    const same = p.inning === f.inning && p.top === f.top;
    if (f.home !== p.home) assert.ok(!f.top, `${where}: 우리 점수는 말 공격에만`);
    if (f.away !== p.away) assert.ok(f.top, `${where}: 원정 점수는 초 공격에만`);
    if (same) assert.ok(f.outs >= p.outs, where);
    else if (f.kind !== "end") assert.deepEqual([p.outs, f.outs, f.bases.some(Boolean)], [3, 0, false], `${where}: 3아웃 뒤에만 공수가 바뀐다`);
    // 이닝별 점수의 합이 총점과 같고, 공격 중인 이닝은 0이라도 적혀 있다
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
    assert.deepEqual([sum(f.line.away), sum(f.line.home)], [f.away, f.home], where);
    assert.deepEqual([f.line.away.length, f.line.home.length], [f.inning, f.top ? f.inning - 1 : f.inning], where);
    // 볼은 존 밖, 스트라이크는 존 안에 찍힌다
    for (const q of f.pitches) assert.equal(q.call === "B", Math.abs(q.x) > 1 || Math.abs(q.y) > 1, where);
  }
  // 타순이 이닝이 바뀌어도 이어진다
  for (const top of [true, false]) {
    const order = FRAMES.filter((f) => f.top === top && (f.kind === "fast" || f.kind === "result")).map((f) => f.order);
    order.forEach((o, i) => assert.equal(o, (i % 9) + 1));
  }
});
test("중계: 홈런은 풀카운트 2아웃 1, 2루에서 4번 타자가 친다", () => {
  const i = FRAMES.findIndex((f) => f.hit.includes("hr"));
  const p = FRAMES[i - 1];
  assert.deepEqual([p.order, p.balls, p.strikes, p.outs, p.bases, p.home, p.away], [4, 3, 2, 2, [true, true, false], 1, 3]);
  assert.deepEqual([FRAMES[i].home, FRAMES[i].away, FRAMES[i].bases], [4, 3, [false, false, false]]);
  assert.equal(FRAMES.at(-1)!.ourK, 10);
  assert.equal(GAME_LENGTH > 90 && GAME_LENGTH < 100, true);
});
test("'다음 장면'은 열 번 남짓이면 끝까지 간다", () => {
  let t = 0;
  let n = 0;
  while (t < GAME_LENGTH && n < 50) {
    t = nextPlayAt(t);
    n++;
  }
  assert.ok(n >= 8 && n <= 12, `${n}번`);
});
test("공약까지 남은 정도를 경기 상황에서 읽는다", () => {
  const at = (pick: (f: (typeof FRAMES)[number]) => boolean) => FRAMES.find(pick)!;
  assert.equal(chaseText("hr", at((f) => f.inning === 7 && !f.top && f.order === 3)), "4번 타자까지 1명");
  assert.equal(chaseText("hr", at((f) => f.inning === 7 && !f.top && f.order === 4)), "지금 4번 타자 타석이에요");
  assert.equal(chaseText("k5", at((f) => f.inning === 3)), "지금 3개, 2개 남았어요");
  assert.equal(chaseText("win", at((f) => f.inning === 7)), "1대 3, 지는 중");
});
