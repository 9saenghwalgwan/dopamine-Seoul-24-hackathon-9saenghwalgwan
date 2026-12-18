/** 하룻밤 더 열었을 때 남는 돈. 임대료처럼 열지 않아도 나가는 돈은 넣지 않는다. */
export interface ProfitInput {
  visitors: number;
  /** 손님 한 명이 쓰는 돈 */
  spend: number;
  /** 매출에서 재료비를 뺀 비율 (0~1) */
  margin: number;
  /** 기본 혜택 1명당 비용 */
  basicCost: number;
  /** 공약 혜택 1명당 비용. 기본 혜택 대신 준다. 안 이뤄졌으면 0 */
  pledgeCost: number;
  /** 공약 혜택 수량 한도 */
  limit: number;
  labor: number;
}
export interface Profit { sales: number; kept: number; benefit: number; labor: number; left: number }

export function profit(i: ProfitInput): Profit {
  const sales = i.visitors * i.spend;
  const kept = Math.round(sales * i.margin);
  const pledged = i.pledgeCost > 0 ? Math.min(i.visitors, i.limit) : 0;
  const benefit = pledged * i.pledgeCost + (i.visitors - pledged) * i.basicCost;
  return { sales, kept, benefit, labor: i.labor, left: kept - benefit - i.labor };
}

/** 남기 시작하는 손님 수. 한도 안에서 몇 명이 와도 남지 않으면 null */
export function breakEven(i: Omit<ProfitInput, "visitors">): number | null {
  for (let n = 0; n <= 200; n++) if (profit({ ...i, visitors: n }).left >= 0) return n;
  return null;
}

/**
 * 시연 기본값. 사장님이 자기 가게 값으로 바꾼다.
 * 4만 원: 고척1동 밤(21~24시) 결제 한 건 평균, OA-22175. 나머지는 가정.
 * 인건비: 2026년 최저시급 10,320원으로 2.5시간, 약 26,000원.
 */
export const DEFAULTS = { spend: 40000, margin: 0.3, basicCost: 1000, labor: 26000 };
/** 참여가 방문으로 이어지는 비율의 첫 가정. QR 기록이 쌓이면 가게별 값으로 바꾼다. */
export const CONFIRM_RATE = 0.4;
export const VISIT_RATE = { hit: 1 / 3, miss: 1 / 6 };
export const expectedVisitors = (joined: number, hit: boolean, hitRate: number = VISIT_RATE.hit) => Math.round(joined * (hit ? hitRate : VISIT_RATE.miss));
/** 지난 경기들의 QR 방문 기록으로 구한 비율. 이뤄진 날의 기록이 없으면 undefined */
export function visitRate(history: { hit: boolean; joined: number; visited: number }[]): number | undefined {
  const hits = history.filter((h) => h.hit);
  const joined = hits.reduce((a, h) => a + h.joined, 0);
  return joined ? hits.reduce((a, h) => a + h.visited, 0) / joined : undefined;
}
export const won = (n: number) => `${n < 0 ? "-" : ""}${Math.abs(Math.round(n)).toLocaleString("ko-KR")}원`;
