/**
 * 고척돔 주변이 지금 얼마나 붐비는지. 서울 열린데이터광장 OA-21285 실시간 도시데이터(인구).
 * 이 장소에 있는 사람 수의 추정 범위이고, 우리 가게 손님 수가 아니다.
 */
export const PLACE = { code: "POI086", name: "고척돔" };
export const LEVELS = ["여유", "보통", "약간 붐빔", "붐빔"] as const;
export type Level = (typeof LEVELS)[number];
export interface Hour { at: string; level: Level; min: number; max: number }
export interface Crowd {
  place: string;
  level: Level;
  min: number;
  max: number;
  /** 측정 시각, 한국 시각 "2026-12-19 02:40" */
  at: string;
  /** 앞으로 12시간 예측. 비어 있을 수 있다 */
  next: Hour[];
}

const level = (x: unknown) => LEVELS.find((l) => l === x);
const isTime = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(x);
function range(lo: unknown, hi: unknown): [number, number] | null {
  const [min, max] = [lo, hi].map((x) => (typeof x === "string" && x !== "" ? Number(x) : NaN));
  return min >= 0 && max >= min && Number.isFinite(max) ? [min, max] : null;
}

/** 응답에서 필요한 값만 꺼낸다. 샘플 키는 어떤 장소를 물어도 광화문을 돌려주므로 장소 코드가 다르면 버린다 */
export function parseCrowd(json: unknown): Crowd | null {
  const list = (json as Record<string, unknown> | null)?.["SeoulRtd.citydata_ppltn"];
  const d = Array.isArray(list) ? list[0] : null;
  if (!d || d.AREA_CD !== PLACE.code) return null;
  const lv = level(d.AREA_CONGEST_LVL), r = range(d.AREA_PPLTN_MIN, d.AREA_PPLTN_MAX);
  if (!lv || !r || !isTime(d.PPLTN_TIME)) return null;
  const next: Hour[] = [];
  for (const f of Array.isArray(d.FCST_PPLTN) ? d.FCST_PPLTN : []) {
    const l = level(f?.FCST_CONGEST_LVL), q = range(f?.FCST_PPLTN_MIN, f?.FCST_PPLTN_MAX);
    if (l && q && isTime(f.FCST_TIME)) next.push({ at: f.FCST_TIME, level: l, min: q[0], max: q[1] });
  }
  return { place: PLACE.name, level: lv, min: r[0], max: r[1], at: d.PPLTN_TIME, next };
}

export const hourOf = (at: string) => Number(at.slice(11, 13));
export const people = (x: { min: number; max: number }) => `${x.min.toLocaleString("ko-KR")}~${x.max.toLocaleString("ko-KR")}명`;
/** 측정한 지 몇 분 지났는지 */
export const ageMin = (at: string, now: number) => Math.max(0, Math.floor((now - Date.parse(`${at.replace(" ", "T")}:00+09:00`)) / 60_000));
/** 이보다 오래된 값은 '지금'이라고 하지 않는다. 서울시 값은 측정하고 30분쯤 뒤에 나온다(2026-12-19 확인) */
export const FRESH_MIN = 60;

/** 앞으로 가장 붐빌 시각. 같으면 먼저 오는 시각 */
export const peakOf = (c: Crowd): Hour | null => c.next.reduce<Hour | null>((a, h) => (!a || h.max > a.max ? h : a), null);

/** 손님에게: 방문 확정 뒤 언제 나서면 좋은지 */
export const leaveTip = (l: Level) =>
  l === "여유" || l === "보통"
    ? "방문을 확정하면 바로 걸어가도 괜찮아요."
    : l === "약간 붐빔"
      ? "방문 확정을 먼저 누르고, 사람이 조금 빠진 뒤에 나서면 편해요."
      : "방문 확정을 먼저 누르세요. 출구가 붐비니 서두르지 말고 사람이 빠진 뒤에 나서세요.";
