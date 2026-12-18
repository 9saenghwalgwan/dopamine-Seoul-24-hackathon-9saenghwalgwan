import { BENEFITS, CONDITIONS, LINES, SHOPS, TEAMS, type BenefitId, type ConditionId, type ShopId, type Team } from "./data.ts";
import { LOOKS, guestsOf, seedOf, type Fan, type Guest, type Look } from "./fans.ts";
import { GAME_LENGTH, crowdAt, nextPlayAt, resultOf } from "./game.ts";
import { TEMP, addTemp, canArrive, chancesFor, confirmLeft, stageOf, type Mine } from "./promise.ts";

/**
 * 방 하나가 체험 한 벌이다. 사장님 한 명과 QR로 들어온 손님들이 같은 공약과 경기를 본다.
 * 이 파일의 규칙은 브라우저와 서버가 함께 쓴다. 브라우저는 바로 보여 주려고, 서버는 확정하려고 쓴다.
 */
export interface Pledge { condition: ConditionId; benefit: BenefitId; limit: number; line: string }
export interface Past { game: number; condition: ConditionId; benefit: BenefitId; hit: boolean; joined: number; confirmed: number; visited: number }
export interface Room {
  promised: boolean;
  pledge: Pledge;
  registered: boolean;
  startedAt: number | null;
  game: number;
  again: boolean;
  history: Past[];
}
export type MineMap = Partial<Record<ShopId, Mine>>;
export type Profile = Pick<Fan, "team" | "look" | "name" | "gender" | "line">;
export interface Person extends Fan { entries: MineMap }

export const EVENT_SHOPS = ["me", "guksu", "mandu", "gimbap"] as const satisfies readonly ShopId[];
export type EventShop = (typeof EVENT_SHOPS)[number];

export const NEW_ROOM: Room = {
  promised: false,
  pledge: { condition: "hr", benefit: "tteok", limit: 20, line: LINES.hr[0] },
  registered: false,
  startedAt: null,
  game: 1,
  again: false,
  history: [],
};

export type HostAction =
  | { type: "promise"; on: boolean }
  | { type: "pledge"; pledge: Pledge; registered: boolean }
  | { type: "start" }
  | { type: "skip" }
  | { type: "next" }
  | { type: "again" };
export type FanAction = { type: "profile"; profile: Profile } | { type: "join" | "confirm" | "cancel" | "arrive" | "noshow"; shop: EventShop };
export type Action = HostAction | FanAction;

export const elapsedOf = (room: Pick<Room, "startedAt">, now: number) => (room.startedAt === null ? null : Math.max(0, (now - room.startedAt) / 1000));
export const conditionOf = (shop: EventShop, pledge: Pledge): ConditionId => (shop === "me" ? pledge.condition : SHOPS.find((s) => s.id === shop)!.pledge!.condition);

export interface EventView {
  shop: EventShop;
  name: string;
  condition: ConditionId;
  when: string;
  benefit: string;
  basic: string;
  line: string;
  adult: boolean;
  limit?: string;
  guests: Guest[];
}

/** 오늘 밤 공약을 건 가게들과 참여자. 실제로 참여한 사람이 앞에, 예시 참가자가 뒤에 온다. */
export function eventsOf(room: Pick<Room, "pledge">, people: Person[], elapsed: number | null): EventView[] {
  return EVENT_SHOPS.map((id) => {
    const shop = SHOPS.find((x) => x.id === id)!;
    const b = BENEFITS[room.pledge.benefit];
    const condition = conditionOf(id, room.pledge);
    const real: Guest[] = people.flatMap(({ entries, ...p }) => {
      const st = entries[id];
      return st ? [{ ...p, live: true, status: st === "noshow" ? ("confirmed" as const) : st }] : [];
    });
    return {
      shop: id,
      name: shop.name,
      condition,
      when: CONDITIONS[condition].label,
      benefit: id === "me" ? b.label : shop.pledge!.benefit,
      basic: shop.basic,
      line: id === "me" ? room.pledge.line : shop.pledge!.line,
      adult: id === "me" && !!b.adult,
      limit: id === "me" ? `선착순 ${room.pledge.limit}${b.unit}` : undefined,
      guests: [...real, ...guestsOf(id, condition, crowdAt(seedOf(id), elapsed), elapsed)],
    };
  });
}

/** 끝난 경기를 다음 계획의 근거로 남긴다 */
export function pastOf(room: Room, people: Person[], now: number): Past {
  // 바로 다음 경기로 넘어가도 예시 손님들이 도착을 마친 뒤의 값으로 남긴다
  const elapsed = Math.max(elapsedOf(room, now) ?? 0, GAME_LENGTH + 40);
  const { guests, condition } = eventsOf(room, people, elapsed)[0];
  return {
    game: room.game,
    condition,
    benefit: room.pledge.benefit,
    hit: resultOf(condition, elapsed) === "hit",
    joined: guests.length,
    confirmed: guests.filter((g) => g.status !== "joined").length,
    visited: guests.filter((g) => g.status === "visited").length,
  };
}

type Fail = { error: string };
export const failed = <T extends object>(r: T | Fail): r is Fail => "error" in r;

export function hostAct(room: Room, a: HostAction, people: Person[], now: number): Room | Fail {
  const elapsed = elapsedOf(room, now);
  switch (a.type) {
    case "promise":
      return { ...room, promised: a.on, registered: a.on && room.registered };
    case "pledge":
      if (elapsed !== null && elapsed > 0 && a.pledge.condition !== room.pledge.condition) return { error: "경기가 시작된 뒤에는 이벤트 조건을 바꿀 수 없어요" };
      return { ...room, pledge: a.pledge, registered: a.registered, promised: room.promised || a.registered };
    case "start":
      return elapsed === null ? { ...room, startedAt: now } : room;
    case "skip":
      return elapsed === null ? room : { ...room, startedAt: room.startedAt! - Math.max(0, nextPlayAt(elapsed) - elapsed) * 1000 };
    case "next":
      if (!canArrive(elapsed)) return { error: "경기가 끝난 뒤에 다음 경기로 갈 수 있어요" };
      return { ...room, startedAt: null, game: room.game + 1, promised: room.again, registered: false, again: false, history: [...room.history, pastOf(room, people, now)].slice(-5) };
    case "again":
      return { ...room, again: true };
  }
}

/** 손님의 참여, 확정, 도착. 시간과 횟수 규칙을 어기면 이유를 돌려준다. */
export function fanAct(me: { temp: number; entries: MineMap }, a: Exclude<FanAction, { type: "profile" }>, room: Room, now: number): { temp: number; entries: MineMap } | Fail {
  const elapsed = elapsedOf(room, now);
  const condition = conditionOf(a.shop, room.pledge);
  const was = me.entries[a.shop];
  const stage = stageOf(condition, elapsed, was);
  const to = (m: Mine, d = 0) => ({ temp: d ? addTemp(me.temp, d) : me.temp, entries: { ...me.entries, [a.shop]: m } });
  switch (a.type) {
    case "join":
      if (was) return me;
      if (stage !== "none") return { error: "결과가 나와서 참여가 끝났어요" };
      if (Object.keys(me.entries).length >= chancesFor(me.temp)) return { error: "오늘 참여를 모두 썼어요" };
      return to("joined");
    case "confirm":
      if (was === "confirmed") return me;
      return stage === "confirm" ? to("confirmed") : { error: stage === "expired" ? "30분이 지나 확정할 수 없어요" : "아직 확정할 수 없어요" };
    case "cancel":
      return was === "confirmed" && confirmLeft(condition, elapsed) > 0 ? to("joined") : { error: "지금은 취소할 수 없어요" };
    case "arrive":
      if (was === "visited") return me;
      return was === "confirmed" && canArrive(elapsed) ? to("visited", TEMP.visit) : { error: "방문을 확정하고 경기가 끝난 뒤에 인증할 수 있어요" };
    case "noshow":
      return was === "confirmed" && canArrive(elapsed) ? to("noshow", TEMP.noshow) : { error: "방문을 확정한 이벤트가 아니에요" };
  }
}

/** 다음 경기로 넘어갈 때, 확정만 하고 오지 않은 약속은 노쇼가 된다 */
export function closeNight(me: { temp: number; entries: MineMap }) {
  const missed = Object.values(me.entries).filter((m) => m === "confirmed").length;
  return addTemp(me.temp, missed * TEMP.noshow);
}

// ---- 바깥에서 들어온 값 확인 ----

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number) => {
  if (typeof v !== "string") return undefined;
  // 제어 문자와 줄바꿈, 글자 방향을 바꾸는 문자를 없앤다
  const t = v.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ").replace(/\s+/g, " ").trim();
  return t ? [...t].slice(0, max).join("") : undefined;
};
const int = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? (v as number) : 0);

export function cleanPledge(v: unknown): Pledge | null {
  if (!isObj(v) || typeof v.condition !== "string" || typeof v.benefit !== "string") return null;
  if (!Object.hasOwn(CONDITIONS, v.condition) || !Object.hasOwn(BENEFITS, v.benefit)) return null;
  const limit = Number(v.limit);
  return {
    condition: v.condition as ConditionId,
    benefit: v.benefit as BenefitId,
    limit: Number.isFinite(limit) ? Math.min(50, Math.max(5, Math.round(limit))) : 20,
    line: text(v.line, 22) ?? "",
  };
}
export function cleanProfile(v: unknown): Profile | null {
  if (!isObj(v) || !TEAMS.includes(v.team as Team)) return null;
  const l = isObj(v.look) ? v.look : {};
  const look: Look = { skin: int(l.skin, LOOKS.skin), hair: int(l.hair, LOOKS.hair), tone: int(l.tone, LOOKS.tone), bg: int(l.bg, LOOKS.bg) };
  return { team: v.team as Team, look, name: text(v.name, 10), gender: v.gender === "여성" || v.gender === "남성" ? v.gender : undefined, line: text(v.line, 24) };
}
export function cleanAction(v: unknown): Action | null {
  if (!isObj(v)) return null;
  switch (v.type) {
    case "promise":
      return { type: "promise", on: v.on === true };
    case "pledge": {
      const pledge = cleanPledge(v.pledge);
      return pledge && { type: "pledge", pledge, registered: v.registered === true };
    }
    case "start": case "skip": case "next": case "again":
      return { type: v.type };
    case "profile": {
      const profile = cleanProfile(v.profile);
      return profile && { type: "profile", profile };
    }
    case "join": case "confirm": case "cancel": case "arrive": case "noshow":
      return EVENT_SHOPS.includes(v.shop as EventShop) ? { type: v.type, shop: v.shop as EventShop } : null;
  }
  return null;
}
export const isHostAction = (a: Action): a is HostAction => ["promise", "pledge", "start", "skip", "next", "again"].includes(a.type);
