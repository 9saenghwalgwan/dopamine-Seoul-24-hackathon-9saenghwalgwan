import assert from "node:assert/strict";
import { test } from "node:test";
import { ageMin, hourOf, leaveTip, LEVELS, parseCrowd, peakOf, people } from "./crowd.ts";
import { crowdReader } from "./server/crowd.ts";

const row = {
  AREA_NM: "고척돔", AREA_CD: "POI086", AREA_CONGEST_LVL: "여유", AREA_PPLTN_MIN: "3500", AREA_PPLTN_MAX: "4000", PPLTN_TIME: "2026-12-19 02:40",
  FCST_PPLTN: [
    { FCST_TIME: "2026-12-19 04:00", FCST_CONGEST_LVL: "여유", FCST_PPLTN_MIN: "3000", FCST_PPLTN_MAX: "3500" },
    { FCST_TIME: "2026-12-19 14:00", FCST_CONGEST_LVL: "보통", FCST_PPLTN_MIN: "28000", FCST_PPLTN_MAX: "30000" },
    { FCST_TIME: "2026-12-19 15:00", FCST_CONGEST_LVL: "보통", FCST_PPLTN_MIN: "26000", FCST_PPLTN_MAX: "28000" },
  ],
};
const body = (p: object = {}) => ({ "SeoulRtd.citydata_ppltn": [{ ...row, ...p }], RESULT: { "RESULT.CODE": "INFO-000" } });

test("응답에서 혼잡도와 예측을 꺼낸다", () => {
  const c = parseCrowd(body())!;
  assert.equal(c.level, "여유");
  assert.equal(people(c), "3,500~4,000명");
  assert.equal(c.next.length, 3);
  assert.equal(hourOf(peakOf(c)!.at), 14);
  assert.equal(ageMin(c.at, Date.parse("2026-12-18T18:00:00Z")), 20);
});

test("다른 장소, 오류 응답, 빠진 값은 쓰지 않는다", () => {
  assert.equal(parseCrowd(body({ AREA_CD: "POI009", AREA_NM: "광화문·덕수궁" })), null);
  assert.equal(parseCrowd({ RESULT: { CODE: "INFO-200" } }), null);
  assert.equal(parseCrowd(null), null);
  assert.equal(parseCrowd(body({ AREA_PPLTN_MAX: "" })), null);
  assert.equal(parseCrowd(body({ AREA_CONGEST_LVL: "모름" })), null);
});

test("예측이 없어도 지금 값은 보여 준다", () => {
  const c = parseCrowd(body({ FCST_PPLTN: "" }))!;
  assert.deepEqual(c.next, []);
  assert.equal(peakOf(c), null);
});

test("단계마다 안내가 있고, 붐비면 서두르지 않게 한다", () => {
  for (const l of LEVELS) assert.ok(leaveTip(l).length > 0);
  assert.match(leaveTip("붐빔"), /서두르지 말고/);
});

test("5분 동안 다시 부르지 않고, 실패하면 마지막 값을 준다", async (t) => {
  t.mock.method(console, "error", () => {});
  let clock = 0, calls = 0, fail = false;
  const read = crowdReader("k", async () => { calls++; if (fail) throw new Error("끊김"); return Response.json(body()); }, () => clock);
  const [a, b] = await Promise.all([read(), read()]);
  assert.equal(a!.level, "여유");
  assert.equal(b, a);
  assert.equal(calls, 1);
  clock = 4 * 60_000; await read();
  assert.equal(calls, 1);
  clock = 6 * 60_000; fail = true;
  assert.equal((await read())!.at, "2026-12-19 02:40");
  assert.equal(calls, 2);
  await read();
  assert.equal(calls, 2);
});

test("키가 없으면 부르지 않고, 키를 기록에 남기지 않는다", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  let calls = 0;
  assert.equal(await crowdReader(undefined, async () => { calls++; return Response.json({}); })(), null);
  assert.equal(calls, 0);
  assert.equal(await crowdReader("secret-key", async (url) => { throw new Error(url); })(), null);
  assert.ok(!JSON.stringify(log.mock.calls.map((c) => c.arguments)).includes("secret-key"));
});
