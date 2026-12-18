import assert from "node:assert/strict";
import test, { before } from "node:test";
import { openLocal, type Db } from "./db.ts";
import { GAME_LENGTH, hitTime } from "../game.ts";
import { Refused, readRoom, runRoom } from "./rooms.ts";

let db: Db;
before(async () => {
  db = await openLocal();
});

const HOST = "host-key-0123456789";
const open = { promised: true, registered: true, pledge: { condition: "hr", benefit: "tteok", limit: 20, line: "쏩니다" } };
const fan = (n: number) => ({ id: `fan0000${n}`, key: `fan-key-0123456789-${n}` });
const profile = (team = "고척 라이트닝", more = {}) => ({ type: "profile", profile: { team, look: { skin: 1, hair: 2, tone: 0, bg: 3 }, ...more } });
const T0 = 1_800_000_000_000;
const at = (sec: number) => T0 + sec * 1000;
const HR = hitTime("hr")!;
const END = GAME_LENGTH;
let n = 0;
async function started() {
  const id = `room0000${n++}`;
  await runRoom(db, id, { host: HOST, open, actions: [{ type: "start" }] }, T0);
  return id;
}
const mine = (s: Awaited<ReturnType<typeof readRoom>>, f: { id: string }) => s.people.find((p) => p.id === f.id)!;

test("손님이 참여하면 같은 방의 사장님에게 프로필과 함께 보인다", async () => {
  const id = await started();
  await runRoom(db, id, { fan: fan(1), actions: [profile("한강 웨이브", { name: "  외야\n요정  ", gender: "비밀", line: "" }), { type: "join", shop: "me" }] }, at(5));
  const s = await readRoom(db, id);
  assert.equal(s.people.length, 1);
  const p = s.people[0];
  assert.deepEqual([p.team, p.name, p.gender, p.line, p.temp], ["한강 웨이브", "외야 요정", undefined, undefined, 36.5]);
  assert.deepEqual(p.entries, { me: "joined" });
  assert.ok(!JSON.stringify(s).includes("hash") && !JSON.stringify(s).includes("fan-key"), "열쇠 값은 내보내지 않는다");
});

test("확정은 이뤄진 뒤 30분(체험 60초) 안에만, 도착은 경기 뒤에만 된다", async () => {
  const id = await started();
  const f = fan(2);
  const go = (a: object[], sec: number) => runRoom(db, id, { fan: f, actions: a }, at(sec));
  await go([profile(), { type: "join", shop: "me" }, { type: "join", shop: "guksu" }], 5);
  assert.equal((await go([{ type: "confirm", shop: "me" }], HR - 1)).errors.length, 1, "홈런 전");
  assert.equal(mine(await go([{ type: "confirm", shop: "me" }], HR + 1), f).entries.me, "confirmed");
  assert.equal((await go([{ type: "arrive", shop: "me" }], END - 1)).errors.length, 1, "경기 중");
  const done = await go([{ type: "arrive", shop: "me" }, { type: "arrive", shop: "me" }], END + 3);
  assert.equal(mine(done, f).entries.me, "visited");
  assert.equal(mine(done, f).temp, 37, "두 번 눌러도 온도는 한 번만 오른다");
  assert.equal((await go([{ type: "confirm", shop: "guksu" }], hitTime("k5")! + 61)).errors.length, 1, "삼진 5개 뒤 60초가 지남");
});

test("티켓당 3번까지만. 동시에 눌러도 넘지 않는다", async () => {
  const id = await started();
  const f = fan(3);
  await runRoom(db, id, { fan: f, actions: [profile()] }, at(1));
  const all = await Promise.all(["me", "guksu", "mandu", "gimbap"].map((shop) => runRoom(db, id, { fan: f, actions: [{ type: "join", shop }] }, at(2))));
  assert.equal(all.flatMap((s) => s.errors).length, 1);
  assert.equal(Object.keys(mine(await readRoom(db, id, f.id), f).entries).length, 3);
});

test("확정하고 오지 않은 채 다음 경기로 가면 온도가 내려가고 참여가 2번이 된다", async () => {
  const id = await started();
  const f = fan(4);
  await runRoom(db, id, { fan: f, actions: [profile(), { type: "join", shop: "me" }, { type: "join", shop: "mandu" }] }, at(5));
  await runRoom(db, id, { fan: f, actions: [{ type: "confirm", shop: "me" }] }, at(HR + 3));
  assert.equal((await runRoom(db, id, { host: HOST, actions: [{ type: "next" }] }, at(END - 1))).errors.length, 1, "경기 중에는 못 넘긴다");
  const s = await runRoom(db, id, { host: HOST, actions: [{ type: "again" }, { type: "next" }] }, at(END + 13));
  assert.deepEqual([s.room.game, s.room.startedAt, s.room.promised, s.room.registered], [2, null, true, false]);
  const past = s.room.history[0];
  assert.equal(past.hit, true);
  assert.equal(past.joined, 96, "예시 95명과 실제 1명");
  assert.ok(past.visited > 0 && past.visited < past.confirmed);
  const after = await runRoom(db, id, { fan: f, actions: ["me", "guksu", "mandu"].map((shop) => ({ type: "join", shop })) }, at(END + 14));
  assert.equal(mine(after, f).temp, 34.5);
  assert.equal(after.errors.length, 1);
});

test("남의 방과 남의 프로필은 바꿀 수 없다", async () => {
  const id = await started();
  const f = fan(5);
  await runRoom(db, id, { fan: f, actions: [profile("남산 러너스")] }, at(1));
  const s = await runRoom(db, id, { host: "someone-else-0123456789", actions: [{ type: "promise", on: false }, { type: "skip" }] }, at(2));
  assert.equal(s.errors.length, 2);
  assert.equal(s.room.promised, true);
  await assert.rejects(runRoom(db, id, { fan: { ...f, key: "stolen-key-0123456789" }, actions: [profile("성수 로켓츠")] }, at(3)), (e) => e instanceof Refused && e.status === 403);
  const again = await runRoom(db, id, { host: "someone-else-0123456789", open: { ...open, promised: false }, actions: [] }, at(4));
  assert.equal(again.room.promised, true, "이미 있는 방을 새로 열 수 없다");
});

test("이상한 값은 거절하고 방은 그대로 둔다", async () => {
  const id = await started();
  const bad = [null, { type: "drop" }, { type: "join", shop: "baekban" }, { type: "pledge", pledge: { condition: "toString", benefit: "tteok" } }, { type: "profile", profile: { team: "없는팀" } }];
  const s = await runRoom(db, id, { host: HOST, fan: fan(6), actions: bad }, at(1));
  assert.equal(s.errors.length, bad.length);
  await assert.rejects(runRoom(db, "nothere00", { host: HOST, actions: [] }, at(1)), (e) => e instanceof Refused && e.status === 404);
  await assert.rejects(runRoom(db, id, { actions: "x" }, at(1)), (e) => e instanceof Refused && e.status === 400);
  const big = await runRoom(db, id, { host: HOST, actions: [{ type: "pledge", registered: true, pledge: { condition: "hr", benefit: "drink", limit: 9999, line: "가".repeat(99) } }] }, at(0));
  assert.deepEqual([big.room.pledge.limit, big.room.pledge.line.length], [50, 22]);
});

test("진행 중이던 혼자 체험을 방으로 옮기면 같은 장면에서 이어진다", async () => {
  const s = await runRoom(db, "solo00001", { host: HOST, open: { ...open, elapsed: 30 }, actions: [] }, T0);
  assert.equal(s.room.startedAt, T0 - 30_000);
});
