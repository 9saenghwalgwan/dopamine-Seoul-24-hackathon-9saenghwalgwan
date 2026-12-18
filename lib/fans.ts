import { TEAMS, type ConditionId, type ShopId, type Team } from "./data.ts";
import { GAME_LENGTH, hitTime } from "./game.ts";
import { CONFIRM_RATE } from "./profit.ts";

export interface Look { skin: number; hair: number; tone: number; bg: number }
export type Gender = "여성" | "남성";
/** 응원 팀만 필수. 나머지는 적은 사람만 보인다. */
export interface Fan { id: string; team: Team; look: Look; name?: string; gender?: Gender; line?: string; temp: number; mine?: boolean; live?: boolean }
/** 경기가 끝나고 예시 손님이 모두 도착하는 데 걸리는 시간 (체험 초) */
export const ARRIVING = 7;
export interface Guest extends Fan { status: "joined" | "confirmed" | "visited" }

/** 같은 입력이면 늘 같은 사람이 나오게 하는 작은 난수 */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const A = ["고척", "직관", "외야", "3루", "불펜", "치맥", "연장", "만루", "응원", "역전", "주말", "퇴근", "막차", "떡볶이"];
const B = ["요정", "단골", "지킴이", "메이트", "탐험가", "수집가", "초보", "대장", "이웃", "러버", "일기", "삼촌"];
export const FAN_LINES = [
  "이기든 지든 떡볶이는 먹고 갑니다",
  "올해 첫 직관이에요",
  "퇴근하고 바로 왔어요",
  "친구 셋이 같이 왔어요",
  "막차 전까지 있을 수 있어요",
  "원정 응원 왔습니다",
  "혼자 왔는데 같이 앉아도 좋아요",
  "홈런 볼 때까지 안 가요",
  "술 대신 국물파입니다",
  "친구 따라 처음 와 봤어요",
];
// 홈 팀 팬이 많고 나머지는 골고루 섞는다 (예시)
const TEAM_POOL: Team[] = [...Array<Team>(11).fill(TEAMS[0]), ...Array<Team>(5).fill(TEAMS[1]), ...TEAMS];

export const LOOKS = { skin: 4, hair: 6, tone: 4, bg: 5 };
export const randomLook = (r: () => number = Math.random): Look => ({
  skin: Math.floor(r() * LOOKS.skin), hair: Math.floor(r() * LOOKS.hair), tone: Math.floor(r() * LOOKS.tone), bg: Math.floor(r() * LOOKS.bg),
});
export const randomName = (r: () => number = Math.random) => A[Math.floor(r() * A.length)] + B[Math.floor(r() * B.length)];
export const displayName = (f: Fan) => f.name?.trim() || `${f.team} 팬`;

const SEEDS: Record<ShopId, number> = { me: 5, guksu: 2, mandu: 9, gimbap: 14, baekban: 21 };
export const seedOf = (shop: ShopId) => SEEDS[shop];

interface Example extends Fan { confirmAfter: number | null; arriveAfter: number | null }
const cache = new Map<ShopId, Example[]>();

/** 시연용 가상 참가자. 실제 사람이 아니다. */
function examples(shop: ShopId): Example[] {
  let all = cache.get(shop);
  if (!all) {
    const r = rng(SEEDS[shop] * 7919);
    const names = A.flatMap((a) => B.map((b) => a + b)).map((n) => [r(), n] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    all = names.map((name, i) => {
      const named = r() < 0.82;
      const confirms = r() < CONFIRM_RATE;
      const arrives = r() < 5 / 6;
      return {
        id: `${shop}-${i}`,
        team: TEAM_POOL[Math.floor(r() * TEAM_POOL.length)],
        look: randomLook(r),
        name: named ? name : undefined,
        gender: r() < 0.45 ? (r() < 0.5 ? "여성" : "남성") : undefined,
        line: named && r() < 0.7 ? FAN_LINES[Math.floor(r() * FAN_LINES.length)] : undefined,
        temp: Math.round((36.5 + (r() - 0.25) * 6) * 10) / 10,
        confirmAfter: confirms ? 1 + r() * 14 : null,
        arriveAfter: confirms && arrives ? 1 + r() * (ARRIVING - 1) : null,
      };
    });
    cache.set(shop, all);
  }
  return all;
}

/** 지금 이 이벤트에 있는 사람들. 방문 확정은 공약이 이뤄진 뒤부터, 방문은 경기가 끝난 뒤부터 는다. */
export function guestsOf(shop: ShopId, condition: ConditionId, count: number, elapsed: number | null): Guest[] {
  const hit = hitTime(condition);
  return examples(shop).slice(0, count).map(({ confirmAfter, arriveAfter, ...fan }) => {
    const confirmed = elapsed !== null && hit !== undefined && confirmAfter !== null && elapsed >= hit + confirmAfter;
    const visited = confirmed && arriveAfter !== null && elapsed >= Math.max(GAME_LENGTH, hit! + confirmAfter!) + arriveAfter;
    return { ...fan, status: visited ? "visited" : confirmed ? "confirmed" : "joined" };
  });
}

export function teamCounts(fans: Fan[]): { team: Team; n: number }[] {
  const m = new Map<Team, number>();
  for (const f of fans) m.set(f.team, (m.get(f.team) ?? 0) + 1);
  return [...m].map(([team, n]) => ({ team, n })).sort((a, b) => b.n - a.n);
}
