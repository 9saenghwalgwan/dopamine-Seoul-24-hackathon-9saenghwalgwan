import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRAMES } from "../gameScript.ts";
import { BIZ0, fixedOf, giftOf, expectTables, isAlcohol, maxPerk, moreAt, needTables, NO_GIFT, nightLeft, untilsFor, USUALS, verdictOf, ALLEY_LINE, pxToLatLng, LINEUP, atBat, batterOf, batterToday, chaseOf, frameAt, playText, applicants, ARRIVE_SEC, confirmUntil, joinUntil, CATS, clampCap, COND, CONFIRM_UNTIL, DEADLINE, EVENTS, GAME_LEN, MY_SHOP, HIT_AT, AWAY, HOME, ODDS, OWNER_CONDS, PLAYER, PITCHER, SERIES_K, chancesFor, oddsText, playsUntil, crowd, profileOf, statsOf, TEMP0, sceneFor, scenesUntil, progressOf, resultOf, type Cond } from "./model.ts";

const ALL = Object.keys(COND) as Cond[];

test("진행도는 조건 판정과 어긋나지 않는다", () => {
  for (const c of ALL) for (let t = 0; t <= GAME_LEN + 1; t += 0.1) {
    const p = progressOf(c, t);
    assert.equal(p.now >= p.goal, resultOf(c, t) === "hit", `${c} ${t.toFixed(1)}초: ${p.text}`);
  }
});

test("쌓이는 조건은 남은 개수를 보여 준다", () => {
  assert.equal(progressOf("k5", null).text, "삼진 0/5 · 5개 남음");
  assert.equal(progressOf("k5", 20).text, "삼진 3/5 · 2개 남음");
  assert.equal(progressOf("k5", HIT_AT.k5!).text, "삼진 5/5 달성!");
  assert.equal(progressOf("hits10", GAME_LEN).text, "안타 7/10에서 경기 끝");
});

test("확정 시간은 어느 조건이든 경기가 끝난 뒤까지 열려 있다", () => {
  for (const c of ALL) if (HIT_AT[c] !== undefined) assert.ok(CONFIRM_UNTIL > GAME_LEN && CONFIRM_UNTIL > HIT_AT[c]!);
});

test("확률은 0과 1 사이이고, 처음 추천하는 삼진이 가장 높다", () => {
  for (const c of OWNER_CONDS) assert.ok(ODDS[c] > 0 && ODDS[c] < 1);
  assert.equal(Math.max(...OWNER_CONDS.map((c) => ODDS[c])), ODDS.k5);
  assert.equal(oddsText("sb"), "10경기 중 약 1번");
});

test("예시 이벤트: 업종과 조건이 빠짐없이 있고, 코드는 겹치지 않고, 주류가 없다", () => {
  for (const c of CATS) assert.ok(EVENTS.filter((e) => e.cat === c).length >= 2, c);
  // 예시가 비슷비슷하지 않게, 사장님 기본 조건 말고 다른 조건도 모두 보여 준다
  for (const c of ALL.filter((x) => !(OWNER_CONDS as Cond[]).includes(x))) assert.ok(EVENTS.some((e) => e.cond === c), c);
  assert.ok(new Set(EVENTS.map((e) => e.cond)).size >= 12);
  const codes = [...EVENTS.map((e) => e.code), MY_SHOP.code], ids = [...EVENTS.map((e) => e.id), MY_SHOP.id];
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(new Set(ids).size, ids.length);
  for (const e of EVENTS) {
    assert.doesNotMatch(`${e.perk} ${e.basic} ${e.lottery?.label ?? ""}`, /맥주|소주|막걸리|하이볼|와인/);
    if (e.lottery) assert.match(e.lottery.label, /최대 5만 원/);
  }
});

test("선착순 정원: 넘치지 않고 줄지 않으며, 시작 전에도 마감된 곳과 남은 곳이 함께 있다", () => {
  for (const e of EVENTS) for (const mine of [false, true]) {
    let prev = applicants(e.base, null, mine, e.cap);
    for (let t = 0; t <= GAME_LEN; t += 0.5) {
      const n = applicants(e.base, t, mine, e.cap);
      assert.ok(n <= e.cap && n >= prev, `${e.shop} ${t}초 ${n}/${e.cap}`);
      prev = n;
    }
  }
  const full = (t: number | null) => EVENTS.filter((e) => applicants(e.base, t, false, e.cap) >= e.cap).length;
  assert.ok(full(null) >= 1 && full(null) < full(DEADLINE) && full(DEADLINE) < EVENTS.length);
  assert.deepEqual([0, -3, 4, 30, 999, NaN].map(clampCap), [5, 5, 5, 30, 100, 5]);
});

test("늦참 환영: 업종마다 하나 이상 있고, 경기가 끝난 뒤에도 자리가 남아 응모하고 혜택을 받을 수 있다", () => {
  const late = EVENTS.filter((e) => e.late), end = GAME_LEN + ARRIVE_SEC;
  for (const c of CATS) assert.ok(late.some((e) => e.cat === c), c);
  for (const e of late) {
    assert.equal(joinUntil(e), end);
    assert.equal(confirmUntil(e), end);
    for (let t = 0; t < end; t += 1) assert.ok(applicants(e.base, t, false, e.cap, joinUntil(e)) < e.cap, `${e.shop} ${t}초`);
    // 시연 경기에서 조건이 이뤄져야 늦게 온 손님도 조건 혜택까지 체험한다
    assert.equal(resultOf(e.cond, GAME_LEN), "hit", e.shop);
  }
  for (const e of EVENTS.filter((x) => !x.late)) assert.equal(joinUntil(e), DEADLINE);
});

test("조건 문구는 홈팀 기준이고, 다른 팀 팬에게는 '우리 팀'이라고 하지 않는다", () => {
  for (const c of ALL) { assert.doesNotMatch(COND[c].label, /우리/); if (!PLAYER[c] && c !== "hrany") assert.match(COND[c].label, /^홈팀/); }
  const texts = [...scenesUntil(GAME_LEN), ...playsUntil(GAME_LEN)].map((f) => f.text);
  assert.ok(texts.some((x) => x.includes("우리 팀")));
  for (const x of texts) {
    assert.doesNotMatch(sceneFor(x, AWAY), /우리 (팀|투수)/);
    assert.equal(sceneFor(x, HOME), x);
  }
  assert.equal(sceneFor("우리 팀이 이겼습니다!", AWAY), "홈팀이 이겼습니다!");
});

test("추가 추첨은 당첨 인원과 상한을 카드에도 적는다", () => {
  for (const e of EVENTS) {
    if (e.lottery) { assert.match(e.lottery.short, /최대 5만 원/); assert.ok(e.lottery.label.includes(`${e.lottery.winners}명`)); }
  }
});

test("응모권: 기본 1장, 첫 표는 기본을 대신해 3장, 다음 표부터 3장씩 는다", () => {
  assert.deepEqual([0, 1, 2].map((n) => chancesFor(n, 36.5)), [1, 3, 6]);
  assert.equal(chancesFor(1, 34.5), 2);
});

test("중계: 타자는 팀마다 아홉 명이고 이름이 겹치지 않으며, 글에는 이름이 나온다", () => {
  const all = [...LINEUP.home, ...LINEUP.away];
  assert.equal(LINEUP.home.length, 9);
  assert.equal(LINEUP.away.length, 9);
  assert.equal(new Set(all.map((b) => b.name)).size, 18);
  for (const f of FRAMES.filter(atBat)) {
    assert.ok(batterOf(f).name);
    if (!f.scene) assert.doesNotMatch(playText(f), /번 타자/);
    if (f.kind === "up" && !f.scene) assert.ok(playText(f).includes(batterOf(f).name));
  }
});

test("중계: 타자의 오늘 안타를 더하면 팀 안타와 같다", () => {
  const last = new Map<string, string>();
  for (const f of FRAMES) if (f.kind === "result" || f.kind === "fast") last.set(`${f.top}${f.order}`, batterToday(f));
  const sum = (top: boolean) => [...last].filter(([k]) => k.startsWith(String(top))).reduce((a, [, v]) => a + Number(v.match(/(\d+)안타/)![1]), 0);
  assert.equal(sum(true), FRAMES.at(-1)!.total.away.h);
  assert.equal(sum(false), FRAMES.at(-1)!.total.home.h);
});

test("중계: 조건 안내는 경기 중에 아직 안 이뤄졌을 때만 나온다", () => {
  for (const c of ALL) {
    assert.equal(chaseOf(c, null), "");
    for (const f of FRAMES) assert.equal(chaseOf(c, f.t) !== "", resultOf(c, f.t) === "waiting", `${c} ${f.t}`);
  }
  const hr = FRAMES.find((f) => f.hit.includes("hr"))!;
  assert.match(chaseOf("hr", frameAt(hr.t - 0.5).t), /지금 4번 한방만 타석/);
});

test("중계: 어떤 타석도 화면 갱신(0.25초)보다 빨리 지나가지 않는다", () => {
  FRAMES.slice(1).forEach((f, i) => assert.ok(f.t - FRAMES[i].t >= 0.4, `${FRAMES[i].t}초`));
});

test("프로필: 통계와 온도가 참여 이력과 맞고, 같은 날 같은 조건의 결과는 누구에게나 같다", () => {
  const seen = new Map<string, boolean>();
  for (const { id } of crowd("88", 20)) {
    const { past, temp } = profileOf(id), n = statsOf(past);
    assert.ok(n.perks <= n.hit && n.perks <= n.visits && n.hit <= n.joined && n.visits <= n.joined, id);
    assert.equal(temp, TEMP0 + n.visits * 0.5 - past.filter((x) => x.state === "noshow").length * 2, id);
    for (const x of past) {
      const k = `${x.day} ${x.cond}`;
      assert.equal(seen.get(k) ?? x.hit, x.hit, k);
      seen.set(k, x.hit);
    }
  }
  for (const k of seen.keys()) if (k.endsWith(" win")) assert.notEqual(seen.get(k), seen.get(k.replace(" win", " lose")), k);
});

test("시범 골목: 예시 이벤트의 가게는 공공데이터에 있는 실제 가게이고, 모두 골목 근처에 있다", () => {
  const alley = JSON.parse(readFileSync(new URL("./alley.json", import.meta.url), "utf8")) as { spots: { no: string; at: [number, number]; shops: string[] }[] };
  const names = alley.spots.flatMap((x) => x.shops);
  assert.ok(names.length >= 50);
  for (const e of EVENTS) { assert.ok(alley.spots.find((x) => x.no === e.no)?.shops.includes(e.full!), e.shop); assert.ok(e.full!.startsWith(e.shop), e.shop); }
  assert.ok(!names.includes(MY_SHOP.shop));
  const far = ([la, lo]: number[], [lb, lp]: number[]) => Math.hypot((la - lb) * 111000, (lo - lp) * 88200);
  const line = ALLEY_LINE.flatMap((p, i) => { const q = ALLEY_LINE[i + 1] ?? p; return [0, 0.25, 0.5, 0.75].map((k) => pxToLatLng([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k])); });
  for (const x of [...alley.spots.map((s) => s.at), ...[...EVENTS, MY_SHOP].map((e) => pxToLatLng(e.at))]) assert.ok(Math.min(...line.map((p) => far(p, x))) < 60, String(x));
});

test("선수 공약: 중계에 같은 선수가 나오고, 기록이 조건과 맞고, 나오지 않는 날의 조건이 있다", () => {
  assert.equal(PITCHER.home, PLAYER.k10!.name);
  assert.equal(LINEUP.home[8].name, PLAYER.steal!.name);
  const k = FRAMES.find((f) => f.t === HIT_AT.k10)!, s = FRAMES.find((f) => f.t === HIT_AT.steal)!;
  assert.equal(k.ourK, 10);
  assert.match(playText(k), /안우진의 열 번째 삼진/);
  // 도루한 1루 주자는 바로 앞 타석에 안타로 나간 9번이다
  assert.ok(!s.top && s.order === 1);
  assert.equal(FRAMES.filter((f) => f.t < s.t && !f.top && (f.kind === "result" || f.kind === "fast")).at(-1)!.order, 9);
  assert.match(playText(s), /박해민/);
  for (const c of Object.keys(PLAYER) as Cond[]) assert.match(PLAYER[c]!.instead, /홈팀/);
});

test("새 조건의 판정이 경기 기록과 맞는다", () => {
  const at = (c: Cond) => FRAMES.find((f) => f.t === HIT_AT[c])!;
  assert.equal(at("kper").ourK, 1);
  assert.equal(at("runper").home, 1);
  assert.equal(at("hrinn").t, HIT_AT.hr);
  assert.match(progressOf("hrinn", GAME_LEN).text, /7회 홈런 · 14% 할인/);
  assert.equal(SERIES_K + at("k20").ourK, 20);
  assert.ok(at("comeback").home > at("comeback").away);
  assert.ok(at("behind7").inning === 7 && at("behind7").home < at("behind7").away);
  assert.equal(HIT_AT.winlose, GAME_LEN);
  assert.match(progressOf("winlose", GAME_LEN).text, /이긴 날/);
});

test("같이 보는 밤: 세 곳이 있고, 한 명만 더 오면 열리는 곳과 이미 열린 곳이 함께 있다", () => {
  const w = EVENTS.filter((e) => e.watch);
  assert.equal(w.length, 3);
  for (const e of w) {
    assert.ok(e.watch!.min < e.cap && !e.late && !e.lottery, e.shop);
    assert.ok(applicants(e.base, 0, false, e.cap) >= e.watch!.min, `${e.shop}: 경기가 시작되면 열려 있다`);
    assert.ok(HIT_AT[e.cond]! < GAME_LEN, `${e.shop}: 경기 중에 결판난다`);
  }
  assert.ok(w.some((e) => applicants(e.base, null, false, e.cap) === e.watch!.min - 1));
  assert.ok(w.some((e) => applicants(e.base, null, false, e.cap) >= e.watch!.min));
});

test("사장님 계산: 본전 테이블 수에서 처음으로 손해를 벗어난다", () => {
  for (const usual of USUALS) for (const staff of [0, 1, 2]) for (const margin of [0.3, 0.5, 0.65]) {
    const b = { ...BIZ0, usual, staff, margin };
    assert.ok(untilsFor(usual).length > 0);
    for (const until of untilsFor(usual)) for (const m of [{ promo: "service", perkCost: 4000, discount: 10, lottery: false }, { promo: "discount", perkCost: 0, discount: 10, lottery: true }] as const) {
      const g = giftOf(b, m), n = needTables(b, until, g)!;
      assert.ok(nightLeft(b, until, g, n, true) >= 0);
      if (n > 1) assert.ok(nightLeft(b, until, g, n - 1, true) < 0);
      assert.ok(nightLeft(b, until, g, n, false) >= nightLeft(b, until, g, n, true));
      assert.equal(nightLeft(b, until, g, 0, false) + fixedOf(b, until), 0);
    }
  }
  assert.equal(fixedOf(BIZ0, "23:30"), 25800);
  assert.equal(needTables(BIZ0, "23:30"), 3);
  assert.equal(needTables({ ...BIZ0, margin: 0.05 }, "23:30", { perk: 5000, lottery: 0 }), null);
});

test("사장님 계산: 드릴 수 있는 혜택 한도 안에서는 남고, 한도를 넘으면 손해다", () => {
  for (const tables of [3, 5, 9, 20]) {
    const top = maxPerk(BIZ0, "23:30", 0, tables);
    if (top > 0) assert.ok(nightLeft(BIZ0, "23:30", { perk: top, lottery: 0 }, tables, true) >= 0);
    assert.ok(nightLeft(BIZ0, "23:30", { perk: top + 100, lottery: 0 }, tables, true) < 0);
  }
  assert.equal(maxPerk(BIZ0, "23:30", 0, 0), 0);
  assert.equal(giftOf({ ...BIZ0, spend: 200000 }, { promo: "service", perkCost: 0, discount: 5, lottery: true }).lottery, 50000);
});

test("열지 말지: 판단과 예상 테이블 수, 동네 인구, 술 거르기", () => {
  assert.deepEqual([verdictOf(null, 9), verdictOf(3, 2), verdictOf(3, 3), verdictOf(3, 5)], ["rest", "rest", "close", "go"]);
  assert.deepEqual(["22:00", "22:30", "23:00", "23:30", "24:00"].map((x) => expectTables([], "21:00", x)), [6, 7, 9, 9, 10]);
  assert.ok(expectTables([], "20:30", "23:00") > expectTables([], "21:00", "23:00"));
  // 우리 가게 기록이 있으면 같은 조건에서 그 평균이 나온다
  assert.equal(expectTables([{ visited: 5, usual: "20:30", until: "23:00" }, { visited: 8, usual: "20:30", until: "23:00" }], "20:30", "23:00"), 7);
  assert.equal(expectTables([{ visited: 0 }], "21:00", "23:30"), 1);
  for (const u of USUALS) { const n = untilsFor(u).map((x) => expectTables([], u, x)); assert.ok(n.every((x, i) => x >= 1 && (i === 0 || x >= n[i - 1])), u); }
  assert.deepEqual(["22:00", "22:30", "23:30", "24:00"].map(moreAt), [12600, 6300, 2100, 2100]);
  assert.ok(nightLeft(BIZ0, "22:00", NO_GIFT, 9, false) > nightLeft(BIZ0, "24:00", NO_GIFT, 9, false));
  assert.ok(isAlcohol("생맥주 한 잔") && !BIZ0.menu.some((x) => isAlcohol(x.name)));
});
