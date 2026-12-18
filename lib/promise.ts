import type { ConditionId } from "./data.ts";
import { GAME_LENGTH, hitTime, resultOf } from "./game.ts";

/**
 * 방문 확정 규칙
 * 1. 공약이 이뤄지면 30분 안에 방문을 확정한 손님만 혜택을 받는다.
 * 2. 경기가 끝나고 1시간 안에 가게 QR로 방문을 인증한다.
 * 3. 확정하고 오지 않으면 단골 온도가 내려간다.
 */
export const CONFIRM_MINUTES = 30;
export const ARRIVE_MINUTES = 60;
/** 체험에서는 30분을 60초로 줄여서 보여 준다. */
export const CONFIRM_DEMO_SECONDS = 60;

export const TEMP = { start: 36.5, visit: 0.5, noshow: -2, low: 35 };
export const chancesFor = (temp: number) => (temp < TEMP.low ? 2 : 3);
export const addTemp = (temp: number, d: number) => Math.round((temp + d) * 10) / 10;

export type Mine = "joined" | "confirmed" | "visited" | "noshow";
export type Stage =
  | "none" // 참여 전
  | "waiting" // 참여하고 결과를 기다림
  | "closed" // 참여하지 않았는데 결과가 나옴
  | "confirm" // 이뤄졌고 확정할 수 있음
  | "expired" // 30분이 지남
  | "basic" // 안 이뤄져서 기본 혜택
  | "confirmed"
  | "visited"
  | "noshow";

export function stageOf(condition: ConditionId, elapsed: number | null, mine?: Mine): Stage {
  const result = resultOf(condition, elapsed);
  if (!mine) return result === "waiting" ? "none" : "closed";
  if (mine !== "joined") return mine;
  if (result === "waiting") return "waiting";
  if (result === "miss") return "basic";
  return confirmLeft(condition, elapsed) > 0 ? "confirm" : "expired";
}

/** 확정할 수 있는 남은 시간(분). 이뤄지지 않았으면 0 */
export function confirmLeft(condition: ConditionId, elapsed: number | null): number {
  const at = hitTime(condition);
  if (elapsed === null || at === undefined || elapsed < at) return 0;
  return Math.max(0, CONFIRM_MINUTES * (1 - (elapsed - at) / CONFIRM_DEMO_SECONDS));
}

/** 경기가 끝나야 도착할 수 있다. */
export const canArrive = (elapsed: number | null) => elapsed !== null && elapsed >= GAME_LENGTH;
