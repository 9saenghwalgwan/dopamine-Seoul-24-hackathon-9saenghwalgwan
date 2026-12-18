export type DayId = "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type ShopId = "me" | "guksu" | "mandu" | "gimbap" | "baekban";
export type ConditionId = "sb" | "hr" | "win" | "run5" | "k10" | "k5";
export type Food = "tteok" | "bowl" | "steamer" | "gimbap" | "rice";

export interface Shop {
  id: ShopId;
  name: string;
  sign: string;
  food: Food;
  /** 방문하면 항상 주는 기본 혜택 */
  basic: string;
  pledge?: { condition: ConditionId; benefit: string; line: string };
  /** 평소 마감 시각(시연용 가정). 고척돔 앞 골목 식당이 대개 20:30~21:30에 닫는다는 조사를 바탕으로 잡은 값 */
  usual?: string;
}

/**
 * 시연용 가상 가게. 실제 가게와 관계없다(대회 규칙: 실제 가게·선수·구단 이름 사용 금지).
 * 평소 마감 시각만 2026-12-05~16일 주변 가게 조사(영업시간 표본)의 범위를 참고한 가정값이다.
 */
export const SHOPS: Shop[] = [
  { id: "guksu", name: "한그릇국수", sign: "국수", food: "bowl", basic: "삶은 달걀 한 개", pledge: { condition: "k5", benefit: "식혜 한 잔", line: "시원하게 잡으면 시원하게 드립니다" }, usual: "21:00" },
  { id: "mandu", name: "둥근만두", sign: "만두", food: "steamer", basic: "단무지와 국물", pledge: { condition: "win", benefit: "찐만두 두 개", line: "이긴 날 만두는 더 맛있습니다" }, usual: "20:30" },
  { id: "me", name: "연장순 분식", sign: "분식", food: "tteok", basic: "어묵 국물 한 컵" },
  { id: "gimbap", name: "새벽김밥", sign: "김밥", food: "gimbap", basic: "보리차와 장국", pledge: { condition: "run5", benefit: "꼬마김밥 한 줄", line: "점수 나는 만큼 저도 맙니다" }, usual: "21:00" },
  { id: "baekban", name: "돔앞백반", sign: "백반", food: "rice", basic: "달걀프라이 한 장", pledge: { condition: "sb", benefit: "제육 반 접시", line: "뛰면 배고프잖아요" }, usual: "21:30" },
];
export const shopOf = (id: ShopId) => SHOPS.find((s) => s.id === id)!;

export const NEED = 5;

export const DAYS: { id: DayId; label: string; short: string }[] = [
  { id: "tue", label: "화요일", short: "화" },
  { id: "wed", label: "수요일", short: "수" },
  { id: "thu", label: "목요일", short: "목" },
  { id: "fri", label: "금요일", short: "금" },
  { id: "sat", label: "토요일", short: "토" },
  { id: "sun", label: "일요일", short: "일" },
];
export const dayLabel = (id: DayId) => DAYS.find((d) => d.id === id)!.label;

/** pledge: 공약을 걸고 엶, basic: 기본 혜택만 주고 엶, off: 쉼 */
export type Plan = "pledge" | "basic" | "off";
export const WEEK: Record<Exclude<ShopId, "me">, Record<DayId, Plan>> = {
  guksu: { tue: "basic", wed: "pledge", thu: "basic", fri: "pledge", sat: "basic", sun: "off" },
  mandu: { tue: "pledge", wed: "pledge", thu: "off", fri: "basic", sat: "pledge", sun: "basic" },
  gimbap: { tue: "off", wed: "pledge", thu: "basic", fri: "off", sat: "pledge", sun: "basic" },
  baekban: { tue: "basic", wed: "basic", thu: "pledge", fri: "off", sat: "off", sun: "pledge" },
};
export const planOf = (shop: ShopId, day: DayId): Plan => (shop === "me" ? "off" : WEEK[shop][day]);
export const othersOpen = (day: DayId) => SHOPS.filter((s) => planOf(s.id, day) !== "off").length;

export const CONDITIONS: Record<ConditionId, { label: string; short: string; waiting: string; level: "쉬움" | "보통" | "어려움" }> = {
  sb: { label: "우리 팀 도루가 나오면", short: "도루", waiting: "도루를 기다리는 중", level: "쉬움" },
  win: { label: "우리 팀이 이기면", short: "승리", waiting: "승리를 기다리는 중", level: "보통" },
  hr: { label: "4번 타자가 홈런을 치면", short: "홈런", waiting: "홈런을 기다리는 중", level: "보통" },
  run5: { label: "우리 팀이 5점을 내면", short: "5득점", waiting: "5득점을 기다리는 중", level: "보통" },
  k5: { label: "우리 투수가 삼진 5개를 잡으면", short: "삼진 5개", waiting: "삼진 5개를 기다리는 중", level: "쉬움" },
  k10: { label: "우리 투수가 삼진 10개를 잡으면", short: "삼진 10개", waiting: "삼진 10개를 기다리는 중", level: "어려움" },
};
export const MY_CONDITIONS: ConditionId[] = ["sb", "win", "hr", "run5", "k10"];

/** 포스터 한마디. 혜택이 무엇이든 어울리는 문장만 둔다. */
export const LINES: Record<ConditionId, string[]> = {
  hr: ["담장 넘어가면 저도 쏩니다", "한 방 나오면 저희 집입니다", "4번 타자만 믿고 준비했습니다"],
  sb: ["뛰면 나옵니다", "도루 하나면 충분합니다", "뛰는 만큼 배고프잖아요"],
  win: ["이긴 날은 제가 기분 냅니다", "승리 뒤풀이는 여기서", "이기고 오세요, 불 켜 둘게요"],
  run5: ["다섯 점이면 저도 신납니다", "점수가 터지면 인심도 터집니다", "홈 밟은 만큼 준비했습니다"],
  k10: ["열 번 잡으면 크게 쏩니다", "삼진 열 개, 저도 손이 커집니다", "에이스가 던지는 날 보세요"],
  k5: ["다섯 번 잡으면 나옵니다"],
};

/** 처음 쓰는 사장님을 위한 추천 조합 */
export const PRESETS: { title: string; why: string; condition: ConditionId; benefit: BenefitId; limit: number }[] = [
  { title: "처음이라면", why: "자주 나오고 비용이 적습니다", condition: "sb", benefit: "eomuk", limit: 30 },
  { title: "경기가 더 재밌게", why: "모두가 기다리는 장면입니다", condition: "hr", benefit: "tteok", limit: 20 },
  { title: "크게 한 번", why: "드물게 나와서 크게 걸 수 있습니다", condition: "k10", benefit: "half", limit: 10 },
];

export type BenefitId = "tteok" | "drink" | "eomuk" | "half";
export const BENEFITS: Record<BenefitId, { label: string; cost: number; unit: string; adult?: boolean }> = {
  tteok: { label: "떡볶이 1,000원", cost: 2000, unit: "접시" },
  drink: { label: "음료 한 캔", cost: 800, unit: "캔" },
  eomuk: { label: "어묵 두 꼬치", cost: 1200, unit: "접시" },
  half: { label: "떡볶이 반값", cost: 2500, unit: "접시" },
};

/** 2026-10-07(수) 고척 홈경기. 전날까지의 자료로 예측한 값과 실제 값 (고척1동, 평소보다 늘어난 인구) */
export const FORECAST = {
  hours: [19, 20, 21, 22, 23],
  predicted: [14400, 14700, 12600, 6300, 2100],
  actual: [12200, 12900, 12300, 6800, 1700],
  range22: [3400, 9200],
};

/** 저녁(17~21시) 결제 100건당 밤(21~24시) 결제 건수, 식당 */
export const NIGHT_SHARE = [
  { name: "잠실본동", value: 37, note: "골목이 늦게까지 여는 곳" },
  { name: "서울 평균", value: 26, note: "" },
  { name: "회현동·명동", value: 16, note: "다음 후보" },
  { name: "고척1·2동", value: 13, note: "첫 골목" },
  { name: "잠실2동", value: 1, note: "1건 미만" },
];

export const SOURCES = [
  { id: "OA-23016", name: "행정동별 생활인구(내국인)", use: "경기 날 밤, 동네에 평소보다 몇 명 더 있는지", period: "2026년 3월~10월" },
  { id: "OA-22175", name: "상권분석서비스 추정매출(행정동)", use: "저녁 손님이 밤까지 이어지지 않는 골목 찾기", period: "2025년 1~4분기" },
  { id: "OA-12914", name: "지하철 호선별 역별 승하차", use: "경기 날 구일역 이용객으로 예측 점검", period: "2026년 8월 1일~10월 14일" },
  { id: "OA-23041", name: "문화행사 정보", use: "골목 근처 다른 행사 함께 보여 주기", period: "2026년 12월 17일 수집" },
  { id: "OA-18668", name: "구로구 일반음식점 인허가 정보", use: "골목 지도의 건물 자리와 영업 중인 가게 수", period: "2026년 12월 15일 갱신분" },
  { id: "OA-21285", name: "실시간 도시데이터(인구)", use: "지금 고척돔 주변이 얼마나 붐비는지, 방문 확정 뒤 언제 나설지", period: "실시간, 5분마다 갱신" },
];

/** OA-23041에서 고른 고척돔 주변 행사. 모두 지난 행사다. */
export const CITY_EVENTS = [
  { title: "고척스카이돔 영화상영회 '한여름 밤의 돔'", when: "8월 14일", place: "고척스카이돔" },
  { title: "서울아트책보고 재즈 나이트", when: "9월 18일", place: "서울아트책보고" },
  { title: "구로G페스티벌", when: "9월 19~20일", place: "안양천, 돔에서 약 0.7km" },
  { title: "고척근린시장 고고야시장", when: "10월 31일", place: "고척근린시장, 약 1.6km" },
];

/** 가상 팀 이름. 실제 구단 이름을 쓰지 않는다. */
export const TEAMS = ["고척 라이트닝", "한강 웨이브", "남산 러너스", "관악 스타즈", "성수 로켓츠"] as const;
export type Team = (typeof TEAMS)[number];
