import type { ConditionId } from "./data.ts";
import { FRAMES, type Frame } from "./gameScript.ts";

/** 시연용 가상 경기. 시작한 시각에서 흐른 초만 알면 언제든 같은 장면이 나온다. */
export const GAME_LENGTH = FRAMES.at(-1)!.t;
const HIT_AT = new Map<ConditionId, number>(FRAMES.flatMap((f) => f.hit.map((c) => [c, f.t] as const)));

export type Result = "waiting" | "hit" | "miss";
export interface GameView { started: boolean; over: boolean; frame: Frame; inning: string; clock: string; /** 마지막 중요한 장면 */ scene: string }

export function gameAt(elapsed: number | null): GameView {
  const past = elapsed === null ? [] : FRAMES.filter((f) => f.t <= elapsed);
  const frame = past.at(-1) ?? FRAMES[0];
  const over = elapsed !== null && elapsed >= GAME_LENGTH;
  const m = 18 * 60 + 30 + Math.round(Math.min(1, (elapsed ?? 0) / GAME_LENGTH) * 180);
  return {
    started: elapsed !== null,
    over,
    frame,
    inning: elapsed === null ? "경기 전" : over ? "경기 끝" : `${frame.inning}회${frame.top ? "초" : "말"}`,
    clock: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`,
    scene: past.findLast((f) => f.scene)?.text ?? "",
  };
}

/** 가상 경기에서 조건이 이뤄지는 시각(초). 이뤄지지 않으면 undefined */
export const hitTime = (condition: ConditionId) => HIT_AT.get(condition);

/** 조건이 이뤄졌는지. 경기가 끝날 때까지 안 나오면 miss */
export function resultOf(condition: ConditionId, elapsed: number | null): Result {
  if (elapsed === null) return "waiting";
  const at = hitTime(condition);
  if (at !== undefined && elapsed >= at) return "hit";
  return elapsed >= GAME_LENGTH ? "miss" : "waiting";
}

/** '다음 장면'을 누르면 갈 시각 */
export const nextPlayAt = (elapsed: number) => FRAMES.find((f) => f.scene && f.t > elapsed)?.t ?? GAME_LENGTH;

/** 이벤트 참여 인원 (예시). 경기 초반에 빠르게 늘고 7회쯤 멈춘다. */
export function crowdAt(seed: number, elapsed: number | null): number {
  const base = 18 + ((seed * 13) % 17);
  const more = 40 + ((seed * 29) % 61);
  const k = Math.min(1, Math.max(0, elapsed ?? 0) / (GAME_LENGTH * 0.64));
  return base + Math.round(more * (1 - (1 - k) ** 2));
}

/** 공약까지 얼마나 남았는지. 지금 경기 상황에서 바로 읽어 낸다. */
export function chaseText(condition: ConditionId, f: Frame): string {
  const ours = !f.top;
  switch (condition) {
    case "hr": {
      const left = (4 - f.homeUp + 9) % 9;
      return left === 0 ? (ours ? "지금 4번 타자 타석이에요" : "다음 공격은 4번 타자부터예요") : `4번 타자까지 ${left}명`;
    }
    case "sb":
      return ours && f.bases[0] && !f.bases[1] ? "지금 1루에 주자가 있어요" : "1루에 주자가 나가면 기회예요";
    case "k5":
    case "k10":
      return `지금 ${f.ourK}개, ${(condition === "k5" ? 5 : 10) - f.ourK}개 남았어요`;
    case "run5":
      return `지금 ${f.home}점, ${5 - f.home}점 남았어요`;
    case "win":
      return f.home === f.away ? `${f.home}대 ${f.away} 동점` : `${f.home}대 ${f.away}, ${f.home > f.away ? "이기는" : "지는"} 중`;
  }
}
