import type { ConditionId } from "./data.ts";

/**
 * 가상 경기 한 판의 기록. 타석마다 투구를 적어 두면 볼카운트, 아웃, 주자, 점수는 아래 규칙이 계산한다.
 *
 * 투구: B 볼, C 루킹 스트라이크, W 헛스윙, F 파울, X 타격, > 그 투구에 1루 주자가 도루
 * 결과: K 삼진, BB 볼넷, G 땅볼, F 뜬공, S 안타(S2는 주자가 두 베이스), D 2루타(D3은 주자가 세 베이스), HR 홈런
 * 앞에 *가 붙은 타석은 투구 하나씩, 나머지는 빨리 감아서 보여 준다.
 */
const SCRIPT: [string, string][] = [
  ["*CBFW:K BX:G CFBW:K", "BCX:F CX:G BBCBB:BB CBX:F"],
  ["CBX:D X:G *BCX:S CFBW:K BX:F", "BX:S CX:G CBFFW:K BCX:F"],
  ["X:F CBX:G BX:G", "CBX:S *BC>FX:S2 BX:G CFX:F BBCBFB:BB CX:G"],
  ["BX:S CCBW:K BX:F CBX:G", "X:F CFBBW:K BX:G"],
  ["CX:G BBCBB:BB *CBFBW:K BCX:F", "CX:G BX:S CBX:F X:F"],
  ["BCBFBB:BB CX:S *BCX:D3 CFW:K BX:F CBX:G", "BX:S CX:G BBBCB:BB CFBW:K BX:F"],
  ["BX:G CX:F CBFBFW:K", "CX:G BCX:F CBX:S BBCFBB:BB *BCFBBFX:HR CCW:K"],
  ["BX:S BCBBFB:BB CX:F X:G *CBBFW:K", "CX:G BX:F CBX:G"],
  ["BX:G CBX:S CFX:F *CBFBW:K", ""],
];

/** 중요한 장면의 문구. '이닝+초말-타순' 또는 그 뒤에 상황을 붙여 찾는다. */
const SCENES: Record<string, { text: string; big?: boolean }> = {
  "1T-3": { text: "우리 투수, 삼진 두 개로 출발합니다" },
  "2T-6": { text: "적시타! 원정 팀이 먼저 한 점을 냅니다" },
  "3B-1>": { text: "1루 주자가 뜁니다. 도루 성공!" },
  "3B-1": { text: "바로 적시타, 동점입니다" },
  "5T-9": { text: "헛스윙! 다섯 번째 삼진을 잡습니다" },
  "6T-4": { text: "2루타! 원정 팀이 두 점 달아납니다" },
  "7B-4^": { text: "2아웃 1, 2루, 4번 타자가 들어섭니다" },
  "7B-4": { text: "넘어갔습니다! 4번 타자의 역전 홈런!", big: true },
  "8T-6": { text: "위기를 여덟 번째 삼진으로 넘깁니다" },
  "9T-1^": { text: "마지막 아웃카운트 하나가 남았습니다" },
};

/** 화면에 머무는 시간(초) */
const HOLD = { start: 1.2, up: 0.9, pitch: 0.85, result: 1.5, scene: 2, fast: 0.22, change: 0.35 };

export type Call = "B" | "C" | "W" | "F" | "X";
export interface Pitch { call: Call; type: string; speed: number; x: number; y: number }
export type Out = "K" | "G" | "F";
export type Outcome = Out | "BB" | "S" | "D" | "HR";
export interface AtBat { order: number; outcome: Outcome; label: string; runs: number }
export interface Totals { r: number; h: number; b: number }
export interface Frame {
  t: number;
  kind: "start" | "up" | "pitch" | "result" | "fast" | "change" | "end";
  inning: number;
  top: boolean;
  balls: number;
  strikes: number;
  outs: number;
  /** 1, 2, 3루에 주자가 있는지 */
  bases: [boolean, boolean, boolean];
  home: number;
  away: number;
  order: number;
  text: string;
  scene?: boolean;
  big?: boolean;
  /** 이 순간 이뤄진 공약 조건 */
  hit: ConditionId[];
  pitches: Pitch[];
  /** 이번 공격에서 끝난 타석들 */
  half: AtBat[];
  /** 우리 투수가 잡은 삼진 */
  ourK: number;
  /** 우리 팀에서 지금 치고 있거나 다음에 칠 타순 */
  homeUp: number;
  /** 이닝별 점수. 아직 안 한 이닝은 없음 */
  line: { away: number[]; home: number[] };
  total: { away: Totals; home: Totals };
}

const TYPES: [string, number, number][] = [["직구", 144, 8], ["슬라이더", 131, 7], ["커브", 118, 6], ["체인지업", 128, 6]];
const CALLS: Record<Call, string> = { B: "볼", C: "스트라이크", W: "헛스윙", F: "파울", X: "쳤습니다" };
const OUTCOMES: Record<Outcome, string> = { K: "삼진", BB: "볼넷", G: "땅볼 아웃", F: "뜬공 아웃", S: "안타", D: "2루타", HR: "홈런" };
export const callLabel = (c: Call) => CALLS[c];

/** 같은 투구 번호면 언제나 같은 구종, 구속, 위치가 나온다 */
function pitchOf(n: number, call: Call): Pitch {
  const r = (k: number) => {
    const v = Math.sin((n + 1) * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const [type, base, range] = TYPES[r(1) < 0.5 ? 0 : 1 + Math.floor(r(2) * 3)];
  // x, y는 스트라이크존의 가운데가 0, 가장자리가 ±1
  const side = r(3) < 0.5 ? -1 : 1;
  const ball = r(4) < 0.5 ? { x: side * (1.25 + r(5) * 0.4), y: (r(6) - 0.5) * 2 } : { x: (r(5) - 0.5) * 1.8, y: (r(6) < 0.7 ? 1 : -1) * (1.2 + r(7) * 0.3) };
  const at = call === "B" ? ball : { x: side * r(5) * 0.85, y: (r(6) - 0.5) * 1.7 };
  return { call, type, speed: base + Math.floor(r(8) * range), x: Math.round(at.x * 100) / 100, y: Math.round(at.y * 100) / 100 };
}

function play(): Frame[] {
  const frames: Frame[] = [];
  const score = { home: 0, away: 0 };
  const line = { away: [] as number[], home: [] as number[] };
  const total = { away: { r: 0, h: 0, b: 0 }, home: { r: 0, h: 0, b: 0 } };
  const next = { away: 1, home: 1 };
  const reached = new Set<ConditionId>();
  let ourK = 0;
  let thrown = 0;
  let t = 0;
  const now = { inning: 1, top: true, balls: 0, strikes: 0, outs: 0, bases: [false, false, false] as Frame["bases"], order: 1, pitches: [] as Pitch[], half: [] as AtBat[] };

  /** 지금까지의 기록으로 이뤄진 조건 중 새로 생긴 것 */
  const fresh = (also: ConditionId[] = []): ConditionId[] => {
    const all: ConditionId[] = [...also, ...(ourK >= 5 ? (["k5"] as const) : []), ...(ourK >= 10 ? (["k10"] as const) : []), ...(score.home >= 5 ? (["run5"] as const) : [])];
    return all.filter((c) => !reached.has(c) && reached.add(c));
  };
  const push = (kind: Frame["kind"], text: string, scene?: { text: string; big?: boolean }, hit: ConditionId[] = []) => {
    frames.push({
      t: Math.round(t * 10) / 10, kind, ...now, bases: [...now.bases], pitches: [...now.pitches], half: [...now.half], ...score, ourK,
      homeUp: !now.top && kind !== "change" ? now.order : next.home,
      text: scene?.text ?? text, scene: !!scene || hit.length > 0 || undefined, big: scene?.big, hit,
      line: { away: [...line.away], home: [...line.home] },
      total: { away: { ...total.away, r: score.away }, home: { ...total.home, r: score.home } },
    });
    t += scene ? HOLD.scene : HOLD[kind === "end" ? "start" : kind];
  };
  const bad = (why: string) => new Error(`가상 경기 대본 오류: ${now.inning}회${now.top ? "초" : "말"} ${now.order}번, ${why}`);

  push("start", "경기가 시작됐습니다", { text: "경기가 시작됐습니다" });
  SCRIPT.forEach((halves, i) => halves.forEach((raw, h) => {
    if (!raw) return;
    const top = h === 0;
    const side = top ? "away" : "home";
    Object.assign(now, { inning: i + 1, top, outs: 0, balls: 0, strikes: 0, bases: [false, false, false], pitches: [], half: [], order: next[side] });
    line[side].push(0);
    if (i + h > 0) push("change", `${i + 1}회${top ? "초, 원정 팀" : "말, 우리 팀"} 공격`);

    for (const pa of raw.split(" ")) {
      if (now.outs >= 3) throw bad("3아웃 뒤에 타석이 있음");
      const live = pa.startsWith("*");
      const [pitches, code] = pa.replace("*", "").split(":");
      const outcome = code.replace(/\d$/, "") as Outcome;
      const key = `${i + 1}${top ? "T" : "B"}-${next[side]}`;
      Object.assign(now, { order: next[side], balls: 0, strikes: 0, pitches: [] });
      next[side] = (next[side] % 9) + 1;
      if (live) push("up", `${now.order}번 타자가 들어섭니다`, SCENES[`${key}^`]);

      const list = [...pitches.matchAll(/([BCWFX])(>?)/g)];
      let ended: "K" | "BB" | "X" | null = null;
      list.forEach(([, c, steal]) => {
        if (ended) throw bad("타석이 끝난 뒤에 투구가 있음");
        const call = c as Call;
        const p = pitchOf(thrown++, call);
        now.pitches = [...now.pitches, p];
        if (call === "X") ended = "X";
        else if (call === "B") {
          if (now.balls === 3) ended = "BB";
          else now.balls++;
        } else if (call === "F") now.strikes = Math.min(2, now.strikes + 1);
        else if (now.strikes === 2) ended = "K";
        else now.strikes++;
        if (steal) {
          if (!now.bases[0] || now.bases[1]) throw bad("도루할 수 없는 상황");
          now.bases = [false, true, now.bases[2]];
        }
        if (live && !ended) push("pitch", `${now.pitches.length}구 ${p.type} ${p.speed}km, ${CALLS[call]}`, steal ? SCENES[`${key}>`] : undefined, steal && !top ? fresh(["sb"]) : []);
      });
      if (ended !== (outcome === "K" || outcome === "BB" ? outcome : "X")) throw bad("투구와 결과가 맞지 않음");

      // 주자를 움직이고 점수를 더한다
      const step = Number(code.match(/\d$/)?.[0] ?? (outcome === "D" ? 2 : 1));
      const on = now.bases.flatMap((b, n) => (b ? [n + 1] : []));
      let after = on;
      if (outcome === "K" || outcome === "F") now.outs++;
      else if (outcome === "G") {
        now.outs++;
        if (now.outs < 3) after = on.map((b) => b + 1);
      } else if (outcome === "BB") {
        // 1루부터 이어서 차 있는 주자만 밀려 간다
        const pushed = !on.includes(1) ? 0 : !on.includes(2) ? 1 : !on.includes(3) ? 2 : 3;
        after = [1, ...on.map((b) => (b <= pushed ? b + 1 : b))];
      } else if (outcome === "HR") after = [4, ...on.map(() => 4)];
      else after = [outcome === "D" ? 2 : 1, ...on.map((b) => b + step)];
      const runs = after.filter((b) => b >= 4).length;
      now.bases = [1, 2, 3].map((b) => after.includes(b)) as Frame["bases"];
      score[side] += runs;
      line[side][i] += runs;
      if (outcome === "S" || outcome === "D" || outcome === "HR") total[side].h++;
      if (outcome === "BB") total[side].b++;
      if (outcome === "K" && top) ourK++;
      const lastCall = now.pitches.at(-1)!;
      const label = outcome === "K" ? (lastCall.call === "W" ? "헛스윙 삼진" : "루킹 삼진") : OUTCOMES[outcome];
      now.half = [...now.half, { order: now.order, outcome, label, runs }];
      const hit = fresh(outcome === "HR" && !top && now.order === 4 ? ["hr"] : []);
      push(live ? "result" : "fast", `${now.order}번 타자, ${label}`, SCENES[key], hit);
    }
    if (now.outs !== 3) throw bad("3아웃이 아닌데 공격이 끝남");
  }));
  push("end", "경기가 끝났습니다", { text: score.home > score.away ? "우리 팀이 이겼습니다!" : "아쉽게 졌습니다", big: true }, score.home > score.away ? ["win"] : []);
  return frames;
}

export const FRAMES = play();
