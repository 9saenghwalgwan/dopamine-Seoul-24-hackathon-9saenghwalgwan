/**
 * 골목점등 앱 화면(/app/)의 규칙과 시연용 데이터.
 * 가게·팀·참여자는 모두 가상(시연용)이다. 실제 가게·선수·구단과 관계없다.
 */
import { FRAMES, type Frame } from "../gameScript.ts";

export type Cond = "hr" | "hits10" | "win" | "lose" | "sb" | "k5";
/** label 상세 문장, short 이름표, when 카드·포스터에 쓰는 짧은 조건. 누가 봐도 같은 뜻이 되게 모두 홈팀 기준으로 적는다 */
export const COND: Record<Cond, { label: string; short: string; when: string }> = {
  hr: { label: "홈팀 홈런이 나오면", short: "홈런", when: "홈런 나오면" },
  hits10: { label: "홈팀 안타 10개 이상이면", short: "안타 10개", when: "안타 10개면" },
  win: { label: "홈팀이 이기면", short: "승리", when: "홈팀이 이기면" },
  lose: { label: "홈팀이 지면", short: "진 날 위로", when: "홈팀이 지면" },
  sb: { label: "홈팀 도루가 나오면", short: "도루", when: "도루 나오면" },
  k5: { label: "홈팀 투수가 삼진 5개를 잡으면", short: "삼진 5개", when: "삼진 5개면" },
};

export type Cat = "치킨/호프" | "고기/식사" | "카페";
export const CATS: Cat[] = ["치킨/호프", "고기/식사", "카페"];

export type PosterId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | "me";
export interface Ev {
  id: string;
  shop: string;
  cat: Cat;
  poster: PosterId;
  cond: Cond;
  /** 조건이 이뤄지면 하나 더 주는 혜택 */
  perk: string;
  /** 이름만으로 무엇인지 모를 때 덧붙이는 설명 */
  perkMore?: string;
  /** 방문 인증하면 항상 주는 기본 혜택 */
  basic: string;
  /** 대표 메뉴와 가격(시연용 예시) */
  menu: string;
  /** 사장님 한마디 */
  say?: string;
  until: string;
  /** 시연 시작 때 이미 응모한 인원(예시) */
  base: number;
  /** 응모 정원(선착순). 이 이벤트 손님에게 내줄 수 있는 좌석 수로 정한다 */
  cap: number;
  /** 조건 혜택과 따로 하는 추가 추첨. short 카드용, label 상세용 */
  lottery: { label: string; short: string; winners: number } | null;
  /** 늦참 환영: 1회말에 마감하지 않고 경기가 끝난 뒤 방문 인증 시간까지 응모와 확정을 받는다 */
  late?: true;
  /** PC에서 QR 대신 넣는 가게 코드 */
  code: string;
  /** 지도 원본(2304×1792) 좌표 */
  at: [number, number];
  walk: number;
}

export const EVENTS: Ev[] = [
  { id: "88", shop: "고척 88치킨", cat: "치킨/호프", poster: 1, cond: "hr", perk: "음료 서비스", perkMore: "콜라 큰 병 1개", basic: "치킨무 추가", menu: "후라이드 18,000원 · 반반 19,000원", say: "홈런 나오면 가게에서도 같이 소리 질러요.", until: "23:30", base: 34, cap: 44, lottery: { label: "응모자 중 1명, 방문하면 음식 90% 할인 (최대 5만 원)", short: "음식 90% 할인 (최대 5만 원)", winners: 1 }, code: "88CK", at: [990, 625], walk: 3 },
  { id: "manru", shop: "만루홈런 포차", cat: "치킨/호프", poster: 2, cond: "hits10", perk: "감자튀김 서비스", basic: "마른안주 한 접시", menu: "어묵탕 15,000원 · 골뱅이무침 18,000원", say: "안타가 나올 때마다 칠판에 하나씩 적어 둘게요.", until: "24:00", base: 19, cap: 36, lottery: null, code: "MRPC", at: [1290, 575], walk: 2 },
  { id: "daebak", shop: "대박곱창", cat: "고기/식사", poster: 3, cond: "hr", perk: "사이드 서비스", perkMore: "계란찜 1개", basic: "볶음밥 반 공기", menu: "곱창 1인분 17,000원 · 볶음밥 3,000원", say: "혼자 오셔도 1인분부터 구워 드려요.", until: "23:00", base: 27, cap: 40, lottery: { label: "응모자 중 3명, 방문하면 음식 50% 할인 (최대 5만 원)", short: "음식 50% 할인 (최대 5만 원)", winners: 3 }, code: "DBGC", at: [780, 1180], walk: 7 },
  { id: "kang", shop: "삼진닭강정", cat: "치킨/호프", poster: 4, cond: "k5", perk: "닭강정 한 컵", basic: "떡사리 추가", menu: "닭강정 중 12,000원 · 떡볶이 5,000원", say: "삼진 하나에 K 하나, 유리창에 다섯 장 붙으면 튀기기 시작합니다.", until: "24:00", base: 31, cap: 50, lottery: null, code: "SJKK", at: [1085, 545], walk: 3 },
  { id: "guksu", shop: "늦은밤 국수", cat: "고기/식사", poster: 5, cond: "win", perk: "군만두 한 접시", basic: "국수 곱빼기", menu: "잔치국수 7,000원 · 비빔국수 8,000원", say: "오늘은 누구 덕분에 이겼어요? 국수 나올 동안 들려주세요.", until: "23:30", base: 22, cap: 28, lottery: null, code: "NGKS", at: [780, 630], walk: 4 },
  { id: "gukbap", shop: "토닥국밥", cat: "고기/식사", poster: 6, cond: "lose", perk: "수육 한 접시", basic: "공깃밥 추가", menu: "돼지국밥 9,500원 · 순대국밥 9,500원", say: "진 날은 국물이 필요하죠. 내일 이기면 됩니다.", until: "24:00", base: 16, cap: 32, lottery: null, code: "TDGB", at: [735, 950], walk: 6 },
  { id: "coffee", shop: "9회말 커피", cat: "카페", poster: 7, cond: "k5", perk: "갓 구운 쿠키 2개", basic: "음료 사이즈업", menu: "아메리카노 4,000원 · 라떼 4,500원", say: "막차 기다리는 동안 오늘 경기 이야기 나누고 가세요.", until: "23:00", base: 18, cap: 18, lottery: null, code: "9HMC", at: [1190, 520], walk: 2 },
  { id: "waffle", shop: "도루와플", cat: "카페", poster: 8, cond: "sb", perk: "아이스크림 와플", basic: "시럽·토핑 추가", menu: "플레인 와플 6,500원 · 커피 4,000원", say: "도루는 귀하니까 혜택도 크게 걸었어요.", until: "23:30", base: 14, cap: 24, lottery: null, code: "DRWF", at: [885, 515], walk: 4 },
  { id: "udon", shop: "막차전 우동", cat: "고기/식사", poster: 9, cond: "win", perk: "유부초밥 2개", basic: "어묵 한 꼬치", menu: "가락우동 7,000원 · 김밥 4,000원", say: "경기 다 보고 천천히 오세요. 막차 전까지 국물 끓여 둘게요.", until: "24:00", base: 9, cap: 40, late: true, lottery: null, code: "MCUD", at: [885, 745], walk: 4 },
  { id: "kkochi", shop: "불펜 닭꼬치", cat: "치킨/호프", poster: 10, cond: "k5", perk: "닭꼬치 1개", basic: "떡꼬치 1개", menu: "닭꼬치 4,000원 · 모둠 5개 18,000원", say: "불펜은 늦게 나와도 주인공이잖아요. 늦은 손님도 환영합니다.", until: "24:00", base: 11, cap: 36, late: true, lottery: null, code: "BPKC", at: [1003, 930], walk: 4 },
  { id: "hotteok", shop: "연장 12회 호떡", cat: "카페", poster: 11, cond: "hr", perk: "씨앗호떡 1개", basic: "식혜 한 컵", menu: "꿀호떡 2,000원 · 식혜 3,000원", say: "연장 12회까지 간다는 마음으로 구워요.", until: "23:30", base: 7, cap: 30, late: true, lottery: null, code: "YJHT", at: [760, 770], walk: 5 },
];

/**
 * 가게 자리는 설계 때 쓴 지도 이미지(OSM 줌 18 타일 9×7장, 2304×1792) 좌표로 적었다.
 * 가게는 모두 가상이고, 학교·병원·차도를 피해 돔 북쪽과 서쪽 상가 골목에 놓았다. 도보 시간은 돔 본루출입구부터 길을 따라 걷는 거리로 어림했다(분속 67m).
 * 그 이미지의 왼쪽 위는 줌 18 타일 (223449, 101575)이므로 바로 위도·경도로 바꿀 수 있다. 돔 (1216, 912) = 37.49822, 126.86703
 */
export function pxToLatLng([fx, fy]: [number, number]): [number, number] {
  const n = 2 ** 18 * 256;
  const gx = 223449 * 256 + fx, gy = 101575 * 256 + fy;
  const lon = (gx / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * gy) / n))) * 180) / Math.PI;
  return [lat, lon];
}

/** 사장님 모드의 가게. 가상의 식당 사장님 '연장순'. */
export const MY_SHOP = { id: "me", shop: "연장순 분식", cat: "고기/식사" as Cat, usual: "21:00", code: "YJSN", at: [735, 800] as [number, number], walk: 5, base: 12 };

/** 가상 팀 이름. 실제 구단 이름을 쓰지 않는다. */
export const TEAMS = ["고척 라이트닝", "한강 웨이브", "남산 러너스", "관악 스타즈", "성수 로켓츠"] as const;
export const HOME = TEAMS[0];
export const AWAY = TEAMS[1];

/** 경기 중계 글은 홈팀 팬의 말투다. 다른 팀을 응원하면 홈팀이라고 바꿔 보여 준다 */
export const sceneFor = (text: string, team: string) => (team === HOME ? text : text.replaceAll("우리 팀", "홈팀").replaceAll("우리 투수", "홈팀 투수").replace("아쉽게 졌습니다", "홈팀이 졌습니다"));

export const ME_ID = "고척잠메기";
const NAMES = ["구일역막차", "돔뒤산책", "치맥러버", "9회말2아웃", "고척토박이", "야장러", "홈런볼줍기", "외야석지정", "응원단장", "개봉동주민", "막차사수", "직관요정", "더블헤더", "번트장인", "치킨은반반", "오늘도직관", "볼넷골라", "고척야행", "불펜포수", "8회의기적"];
const hash = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** 같은 사람은 어느 가게에서 봐도 같은 팀을 응원한다 */
const teamOf = (id: string): string => { const h = hash(id); return h % 3 === 2 ? TEAMS[1 + (h % 4)] : TEAMS[0]; };
/** 참여 이력 한 줄. visited 방문 인증, joined 응모만, noshow 방문 확정 뒤 오지 않음 */
export interface Past { day: string; shop: string; cond: Cond; state: "visited" | "joined" | "noshow" }
const DAYS = ["10월 7일(수)", "9월 26일(토)", "9월 13일(일)", "8월 29일(토)", "8월 16일(일)", "8월 5일(수)"];
/** 다른 참여자의 프로필(예시). 아이디마다 늘 같은 이력이 나오고, 온도는 이력으로 계산한다 */
export function profileOf(id: string): { temp: number; past: Past[] } {
  const h = hash(id);
  const past = DAYS.slice(0, 2 + (h % 5)).map((day, i): Past => {
    const ev = EVENTS[(h + i * 3) % 8], k = (h >>> (i * 2 + 3)) % 9;
    return { day, shop: ev.shop, cond: ev.cond, state: k === 0 ? "noshow" : k < 6 ? "visited" : "joined" };
  });
  return { past, temp: past.reduce((t, x) => t + (x.state === "visited" ? 0.5 : x.state === "noshow" ? -2 : 0), TEMP0) };
}
/** 이벤트별 다른 참여자(예시). 공개 항목은 아이디, 응원 팀, 단골 온도, 참여 이력 */
export function crowd(seed: string, n: number) {
  const h = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  return Array.from({ length: n }, (_, i) => { const id = NAMES[(h + i * 7) % NAMES.length] + (i >= NAMES.length ? i : ""); return { id, team: teamOf(id) }; });
}

/* ---------- 가상 경기 ---------- */
export const GAME_LEN = FRAMES.at(-1)!.t;
/** 응모 마감: 1회말 종료 */
export const DEADLINE = FRAMES.find((f) => f.inning === 2)!.t;
/** 경기가 끝난 뒤 방문 확정을 더 받는 시간. 실제 30분, 시연은 60초 */
export const CONFIRM_SEC = 60;
/** 조건이 이뤄지면 이때까지 확정할 수 있다. 경기 초반에 이뤄져도 경기 중에 닫히지 않는다 */
export const CONFIRM_UNTIL = GAME_LEN + CONFIRM_SEC;
/** 경기 뒤 QR 인증 시간. 실제 1시간, 시연은 3분 */
export const ARRIVE_SEC = 180;
/** 이 이벤트의 응모 마감과 방문 확정 마감. 늦참 환영 이벤트는 둘 다 방문 인증이 끝날 때까지 열어 둔다 */
export const joinUntil = (e: Pick<Ev, "late">) => (e.late ? GAME_LEN + ARRIVE_SEC : DEADLINE);
export const confirmUntil = (e: Pick<Ev, "late">) => (e.late ? GAME_LEN + ARRIVE_SEC : CONFIRM_UNTIL);

const met = (c: Cond, f: Frame) => (c === "hits10" ? f.total.home.h >= 10 : c === "lose" ? f.t >= GAME_LEN && f.home < f.away : f.hit.includes(c));
export const HIT_AT: Record<Cond, number | undefined> = Object.fromEntries(
  (Object.keys(COND) as Cond[]).map((c) => [c, FRAMES.find((f) => met(c, f))?.t]),
) as Record<Cond, number | undefined>;

export const frameAt = (t: number | null) => (t === null ? FRAMES[0] : (FRAMES.filter((f) => f.t <= t).at(-1) ?? FRAMES[0]));
export const scenesUntil = (t: number | null) => (t === null ? [] : FRAMES.filter((f) => f.t <= t && f.scene));
export const playsUntil = (t: number | null) => (t === null ? [] : FRAMES.filter((f) => f.t <= t && (f.kind === "result" || f.kind === "fast" || f.scene)));
export const nextSceneAt = (t: number) => FRAMES.find((f) => f.scene && f.t > t + 0.01)?.t ?? GAME_LEN;
export const inningText = (t: number | null) => {
  if (t === null) return "경기 전";
  if (t >= GAME_LEN) return "경기 끝";
  const f = frameAt(t);
  return `${f.inning}회${f.top ? "초" : "말"}`;
};
/** 경기 시각(시연은 19:00 시작, 3시간 압축) */
export const clockAt = (t: number | null) => {
  const m = 19 * 60 + Math.round(Math.min(1, (t ?? 0) / GAME_LEN) * 180);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};
export type Result = "waiting" | "hit" | "miss";
export function resultOf(c: Cond, t: number | null): Result {
  if (t === null) return "waiting";
  const at = HIT_AT[c];
  if (at !== undefined && t >= at) return "hit";
  return t >= GAME_LEN ? "miss" : "waiting";
}
/* ---------- 조건 진행도 ---------- */
export interface Progress { text: string; now: number; goal: number; /** 하나씩 쌓이는 조건이면 막대를 그린다 */ bar: boolean }
export function progressOf(c: Cond, t: number | null): Progress {
  const f = frameAt(t), r = resultOf(c, t), on = t !== null;
  if (c === "k5" || c === "hits10") {
    const [unit, goal, raw] = c === "k5" ? ["삼진", 5, f.ourK] as const : ["안타", 10, f.total.home.h] as const;
    const now = on ? Math.min(raw, goal) : 0;
    return { now, goal, bar: true, text: r === "hit" ? `${unit} ${goal}/${goal} 달성!` : r === "miss" ? `${unit} ${now}/${goal}에서 경기 끝` : `${unit} ${now}/${goal} · ${goal - now}개 남음` };
  }
  const now = r === "hit" ? 1 : 0;
  if (c === "win") {
    const s = `홈팀 ${f.home}:${f.away}`;
    return { now, goal: 1, bar: false, text: !on ? "경기 전" : r === "hit" ? `${s} 승리!` : r === "miss" ? `${s} 경기 끝` : f.home > f.away ? `${s} 앞서는 중` : f.home < f.away ? `${s} 따라가는 중` : `${s} 동점` };
  }
  if (c === "lose") return { now, goal: 1, bar: false, text: !on ? "경기 전" : r === "hit" ? `홈팀 ${f.home}:${f.away} 패배` : r === "miss" ? "홈팀이 지지 않았어요 · 기본 혜택으로 만나요" : `홈팀 ${f.home}:${f.away} 경기 중` };
  const name = COND[c].short;
  return { now, goal: 1, bar: false, text: r === "hit" ? `${name} 달성!` : r === "miss" ? `${name} 없이 경기 끝` : `${name} 1개면 달성` };
}

/* ---------- 문자 중계 ---------- */
/** 가상 선수. 실제 선수와 겹치지 않게 빛(홈)과 물가(원정)에서 따온 이름만 쓴다 */
export interface Batter { name: string; pos: string }
const lineup = (s: string): Batter[] => s.split(", ").map((x) => { const [name, pos] = x.split(" "); return { name, pos }; });
export const LINEUP = {
  home: lineup("번개발 중견수, 천둥이 2루수, 불빛나 좌익수, 한방만 지명타자, 등불이 1루수, 전등대 3루수, 반짝임 우익수, 별밤지 포수, 달빛찬 유격수"),
  away: lineup("물결찬 중견수, 조약돌 2루수, 노을빛 좌익수, 큰파도 1루수, 강바람 지명타자, 나루터 우익수, 다리건 3루수, 갈대숲 포수, 오리배 유격수"),
};
export const PITCHER = { home: "번쩍투", away: "물수제" };
export const batterOf = (f: Frame): Batter => LINEUP[f.top ? "away" : "home"][f.order - 1];
/** 투구와 타석을 보여 줄 수 있는 장면인지(공격 교대, 시작, 끝은 아니다) */
export const atBat = (f: Frame) => f.kind === "up" || f.kind === "pitch" || f.kind === "result" || f.kind === "fast";
/** 중계 글의 '4번 타자'를 타자 이름으로 바꾼다 */
export const playText = (f: Frame) => {
  const who = `${f.order}번 ${batterOf(f).name}`;
  return f.text === `${f.order}번 타자가 들어섭니다` ? `${who}, 타석에 들어섭니다` : f.text.replace(`${f.order}번 타자,`, `${who},`);
};
/** 지금 타자의 오늘 성적. 볼넷은 타수에 넣지 않는다 */
export function batterToday(f: Frame): string {
  const done = FRAMES.filter((x) => x.t <= f.t && (x.kind === "result" || x.kind === "fast") && x.top === f.top && x.order === f.order).map((x) => x.half.at(-1)!.outcome);
  if (!done.length) return "오늘 첫 타석";
  const hits = done.filter((o) => o === "S" || o === "D" || o === "HR").length, walks = done.filter((o) => o === "BB").length;
  return `오늘 ${done.length - walks}타수 ${hits}안타${walks ? ` ${walks}볼넷` : ""}`;
}
/** 지금 경기 상황이 조건에 얼마나 가까운지. 아직 이뤄지지 않았고 경기 중일 때만 나온다 */
export function chaseOf(c: Cond, t: number | null): string {
  if (t === null || resultOf(c, t) !== "waiting") return "";
  const f = frameAt(t), ours = !f.top;
  if (c === "k5") return ours ? "홈팀 공격 중 · 다음 수비 때 이어져요" : f.kind === "pitch" && f.strikes === 2 ? "2스트라이크! 하나만 더 잡으면 삼진" : "홈팀 수비 중 · 지금이 기회예요";
  if (c === "hits10") return ours ? "홈팀 공격 중 · 지금이 기회예요" : "홈팀 수비 중 · 다음 공격 때 이어져요";
  if (c === "hr") {
    const left = (4 - f.homeUp + 9) % 9, who = `4번 ${LINEUP.home[3].name}`;
    return left > 0 ? `${who} 타석까지 ${left}명` : ours ? `지금 ${who} 타석이에요!` : `다음 공격은 ${who}부터예요`;
  }
  if (c === "sb") return ours && f.bases[0] && !f.bases[1] ? "지금 1루에 주자가 있어요!" : "1루에 주자가 나가면 기회예요";
  return "경기가 끝나면 정해져요";
}

/* ---------- 조건별 달성 확률 (사장님 기획 참고) ---------- */
/**
 * 고척 홈팀의 2026 정규시즌 기록(KBO 홈페이지, 2026-12-18 확인)으로 어림한 값.
 * 144경기: 삼진 1,048, 안타 1,185, 홈런 115, 도루 23. 승리와 패배는 홈경기 28승 2무 43패 그대로,
 * 나머지는 경기당 평균을 푸아송 분포에 넣은 추정이다. 상대 팀, 선발 투수는 반영하지 않는다.
 */
export const ODDS: Record<Cond, number> = { k5: 0.851, hr: 0.55, win: 0.384, lose: 0.589, hits10: 0.312, sb: 0.148 };
export const ODDS_SRC = "KBO 2026 정규시즌 고척 홈팀 기록으로 어림한 추정치";
export const oddsText = (c: Cond) => `10경기 중 약 ${Math.round(ODDS[c] * 10)}번`;
export const oddsTip = (c: Cond) => {
  const p = ODDS[c];
  return p >= 0.7 ? "자주 이뤄져요. 원가가 작은 혜택이 어울려요." : p >= 0.45 ? "두 번에 한 번쯤이에요. 서비스 메뉴 하나가 어울려요." : p >= 0.25 ? "가끔 이뤄져요. 조금 큰 혜택을 걸어 볼 만해요." : "드물어요. 큰 혜택을 걸 수 있지만, 손님이 기대를 놓기 쉬워요.";
};

/** 응모 인원(예시): 경기 전부터 늘다가 응모 마감(until)이나 정원에서 멈춘다. 내 자리는 먼저 잡아 둔다 */
export const applicants = (base: number, t: number | null, mine: boolean, cap: number, until = DEADLINE) => {
  const others = base + Math.round(Math.min(1, Math.max(0, (t ?? -8) + 8) / (until + 8)) * Math.round(base * 0.35));
  return Math.min(others, cap - (mine ? 1 : 0)) + (mine ? 1 : 0);
};
/** 남은 자리가 이 수 이하면 서두르라고 알린다 */
export const FEW = 5;
export const CAP_MIN = 5, CAP_MAX = 100;
export const clampCap = (n: number) => Math.min(CAP_MAX, Math.max(CAP_MIN, Math.round(n) || CAP_MIN));

/* ---------- 응모권 ---------- */
export const TEMP0 = 36.5;
/** 표가 없으면 기본 1장. 표를 등록하면 기본 1장 대신 표 1장당 3장(온도 35도 아래면 2장) */
export const chancesFor = (tickets: number, temp: number) => (tickets === 0 ? 1 : tickets * (temp < 35 ? 2 : 3));

/** 같은 시드면 언제나 같은 추첨 결과 */
export function drawWin(seed: number, evId: string, winners: number, total: number) {
  let h = seed;
  for (const c of evId) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return ((h % 1000) / 1000) < winners / Math.max(1, total);
}

/* ---------- 사장님 손익 (4절, 모두 예시값·검증 필요) ---------- */
export interface ProfitIn { spend: number; margin: number; labor: number; basic: number; perk: number; lottery: number; fee: number }
export const PROFIT0 = { spend: 40000, margin: 0.3, labor: 26000, basic: 1000, fee: 1000 };
/** 결제 1건당 남는 돈, 고정 부담, 손익분기 결제 건수 */
export function breakEven(p: ProfitIn) {
  const per = Math.round(p.spend * p.margin) - p.basic - p.perk - p.fee;
  const fixed = p.labor + p.lottery;
  return { per, fixed, be: per > 0 ? Math.ceil(fixed / per) : null };
}
/** 가정: 응모→방문 비율. 조건이 이뤄진 날 1/3, 아닌 날 1/6. 확정률 40% */
export const VISIT = { hit: 1 / 3, miss: 1 / 6, confirm: 0.4 };
export const won = (n: number) => `${n < 0 ? "-" : ""}${Math.abs(Math.round(n)).toLocaleString("ko-KR")}원`;

/** 지난 경기 날 이 골목 이벤트 기록(시연용 예시) */
export const PAST = [
  { day: "10월 7일(수)", joined: 41, confirmed: 17, visited: 12, hit: true },
  { day: "9월 26일(토)", joined: 33, confirmed: 12, visited: 7, hit: false },
  { day: "9월 13일(일)", joined: 28, confirmed: 11, visited: 9, hit: true },
];
