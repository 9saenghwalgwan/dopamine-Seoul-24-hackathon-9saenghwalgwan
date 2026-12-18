"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { BENEFITS, CONDITIONS, LINES, SHOPS, TEAMS, type BenefitId, type ConditionId } from "./data.ts";
import { displayName, type Fan } from "./fans.ts";
import { GAME_LENGTH, gameAt } from "./game.ts";
import { TEMP, stageOf } from "./promise.ts";
import { EVENT_SHOPS, NEW_ROOM, closeNight, eventsOf, failed, fanAct, hostAct, isHostAction, type Action, type EventView, type MineMap, type Person, type Room } from "./room.ts";

export type { EventView, Pledge } from "./room.ts";

/** on: 서버와 연결됨, off: 잠시 끊겨 다시 시도하는 중, local: 저장소가 없어 이 기기에서만 저장 */
type Link = "on" | "off" | "local";

export interface State extends Room {
  me: Fan;
  fanKey: string | null;
  profiled: boolean;
  mine: MineMap;
  /** 같은 방에 있는 다른 사람들 */
  people: Person[];
  roomId: string | null;
  /** 이 브라우저가 연 방이면 값이 있다. QR로 들어온 손님은 null */
  hostKey: string | null;
  /** 아직 서버에 만들지 못한 방의 처음 상태 */
  openWith: Pick<Room, "promised" | "registered" | "pledge" | "startedAt"> | null;
  /** 서버 시계와 이 기기 시계의 차이(ms) */
  offset: number;
  touchedAt: number;
}

export const INITIAL: State = {
  ...NEW_ROOM,
  me: { id: "you", team: TEAMS[0], look: { skin: 1, hair: 1, tone: 0, bg: 0 }, temp: TEMP.start, mine: true },
  fanKey: null,
  profiled: false,
  mine: {},
  people: [],
  roomId: null,
  hostKey: null,
  openWith: null,
  offset: 0,
  touchedAt: 0,
};

// ---- 브라우저 저장 ----

const KEY = "golmok-v2";
let state = INITIAL;
let loaded = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((fn) => fn());

function read(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return INITIAL;
    const saved: State = { ...INITIAL, ...JSON.parse(raw) };
    // 예전에 저장한 팀 이름이 지금 목록에 없으면 홈 팀으로 바꾼다
    return TEAMS.includes(saved.me.team) ? saved : { ...saved, me: { ...saved.me, team: TEAMS[0] } };
  } catch {
    return INITIAL;
  }
}
function snapshot() {
  if (!loaded) {
    state = read();
    loaded = true;
  }
  return state;
}
function set(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장이 막힌 브라우저에서도 화면은 계속 쓸 수 있다
  }
  tell();
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    state = read();
    fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}
export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => INITIAL);

// ---- 잠깐 뜨는 알림 ----

export interface Notice { id: number; text: string; who?: Fan }
let notices: Notice[] = [];
const NONE: Notice[] = [];
export function notify(text: string, who?: Fan) {
  const n = { id: Date.now() + Math.random(), text, who };
  notices = [...notices, n].slice(-3);
  tell();
  setTimeout(() => {
    notices = notices.filter((x) => x !== n);
    tell();
  }, 5000);
}
export const useNotices = () => useSyncExternalStore(subscribe, () => notices, () => NONE);

let link: Link = "on";
const setLink = (l: Link) => {
  if (l !== link) {
    link = l;
    tell();
  }
};
export const useLink = () => useSyncExternalStore(subscribe, () => link, () => "on" as Link);

// ---- 행동 ----

const random = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "0123456789abcdefghjkmnpqrstvwxyz"[b % 32]).join("");
export const isHost = (s: State) => s.roomId === null || s.hostKey !== null;
const self = (s: State): Person => ({ ...s.me, entries: s.mine });
const everyone = (s: State): Person[] => [...(s.profiled ? [self(s)] : []), ...s.people];

/** 화면을 먼저 바꾸고 서버에 보낸다. 서버의 답이 오면 그 값으로 맞춘다. */
export function act(...actions: Action[]) {
  let s = ensureRoom(snapshot());
  const now = Date.now() + s.offset;
  const send: Action[] = [];
  for (const a of actions) {
    if (isHostAction(a)) {
      if (!isHost(s)) {
        notify("이 경기를 연 사람만 할 수 있어요");
        continue;
      }
      const r = hostAct(s, a, everyone(s), now);
      if (failed(r)) {
        notify(r.error);
        continue;
      }
      s = { ...s, ...r };
      if (a.type === "next") s = { ...s, me: { ...s.me, temp: closeNight(self(s)) }, mine: {}, people: [] };
    } else if (a.type === "profile") {
      s = { ...s, me: { ...s.me, id: s.fanKey ? s.me.id : random(12), ...a.profile }, fanKey: s.fanKey ?? random(32), profiled: true };
    } else {
      const r = fanAct({ temp: s.me.temp, entries: s.mine }, a, s, now);
      if (failed(r)) {
        notify(r.error);
        continue;
      }
      s = { ...s, me: { ...s.me, temp: r.temp }, mine: r.entries };
    }
    send.push(a);
  }
  set({ ...s, touchedAt: Date.now() });
  for (const a of send) {
    // 문구를 고치는 동안에는 마지막 값만 보낸다
    if (a.type === "pledge" && queue.length > sending && queue.at(-1)?.type === "pledge") queue[queue.length - 1] = a;
    else queue.push(a);
  }
  schedule(send.every((a) => a.type === "pledge" && !a.registered) ? 600 : 0);
}

function ensureRoom(s: State): State {
  if (s.roomId !== null) return s;
  const { promised, registered, pledge, startedAt } = s;
  return { ...s, roomId: random(10), hostKey: random(32), openWith: { promised, registered, pledge, startedAt } };
}
/** QR을 보여 주기 전에 방을 만든다 */
export function openRoom() {
  const s = snapshot();
  if (s.roomId !== null) return;
  set(ensureRoom(s));
  schedule(0);
}
const solo = (s: State): State => ({ ...INITIAL, me: s.me, fanKey: s.fanKey, profiled: s.profiled, offset: s.offset });
/** 함께 보던 방에서 나와 혼자 체험한다 */
export function leaveRoom() {
  queue.length = 0;
  set(solo(snapshot()));
}
export function resetAll() {
  queue.length = 0;
  set(INITIAL);
}

// ---- 서버와 맞추기 ----

interface Reply { now: number; room: Room; people: Person[]; errors: string[] }
const queue: Action[] = [];
let sending = 0;
let busy = false;
let timer: ReturnType<typeof setTimeout> | undefined;
function schedule(ms: number) {
  if (link === "local") return void (queue.length = 0);
  clearTimeout(timer);
  timer = setTimeout(flush, ms);
}
const api = (id: string) => `/api/rooms/${id}/`;

async function flush() {
  const s = snapshot();
  if (busy || s.roomId === null || (!queue.length && !s.openWith)) return;
  busy = true;
  const batch = queue.slice(0, 20);
  sending = batch.length;
  const t0 = Date.now();
  try {
    const o = s.openWith;
    const res = await fetch(api(s.roomId), {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(9000),
      body: JSON.stringify({
        host: s.hostKey ?? undefined,
        fan: s.fanKey ? { id: s.me.id, key: s.fanKey } : undefined,
        open: o ? { ...o, startedAt: undefined, elapsed: o.startedAt === null ? null : (Date.now() + s.offset - o.startedAt) / 1000 } : undefined,
        // 프로필이 서버에 없을 수도 있어서 참여할 때마다 함께 보낸다. 여러 번 보내도 결과는 같다.
        actions: s.profiled && batch.some((a) => !isHostAction(a) && a.type !== "profile") ? [{ type: "profile", profile: s.me }, ...batch] : batch,
      }),
    });
    // 보내는 사이에 다른 방으로 옮겼으면 이 답은 버린다
    if (snapshot().roomId !== s.roomId) return;
    if (res.status === 503) {
      queue.length = 0;
      return setLink("local");
    }
    if (res.status === 404) return gone();
    if (res.status >= 500) throw new Error(String(res.status));
    queue.splice(0, batch.length);
    setLink("on");
    if (!res.ok) return notify(((await res.json()) as { error?: string }).error ?? "요청을 처리하지 못했어요");
    const reply = (await res.json()) as Reply;
    if (snapshot().openWith) set({ ...snapshot(), openWith: null });
    reply.errors.forEach((e) => notify(e));
    if (!queue.length) accept(reply, t0);
  } catch {
    setLink("off");
    setTimeout(flush, 4000);
  } finally {
    busy = false;
    sending = 0;
    if (queue.length && link === "on") schedule(0);
  }
}

/** 서버에 방이 없을 때. 내 방이면 지금 상태로 다시 만들고, 남의 방이면 혼자 체험으로 돌아간다. */
function gone() {
  const s = snapshot();
  if (s.hostKey) {
    const { promised, registered, pledge, startedAt } = s;
    if (s.openWith) return;
    set({ ...s, openWith: { promised, registered, pledge, startedAt } });
    if (s.profiled) queue.unshift({ type: "profile", profile: s.me });
    schedule(500);
  } else {
    queue.length = 0;
    notify("끝난 체험이에요. 새 경기로 시작할게요");
    set({ ...solo(s), pledge: s.pledge });
  }
}

const DONE = { joined: "에 참여했어요", confirmed: " 방문을 확정했어요", visited: "에 도착했어요", noshow: "" };

function accept(r: Reply, t0: number) {
  const s = snapshot();
  const t1 = Date.now();
  const measured = r.now - (t0 + t1) / 2;
  const offset = Math.abs(measured - s.offset) > 400 ? Math.round(measured) : s.offset;
  const mine = r.people.find((p) => p.id === s.me.id);
  const people = r.people.filter((p) => p.id !== s.me.id);
  // 공약은 사장님 브라우저의 값이 원본이다. 고치는 중에 되돌아가지 않게 한다.
  const { promised, registered, pledge, ...rest } = r.room;
  const next: State = {
    ...s,
    ...rest,
    ...(s.hostKey ? {} : { promised, registered, pledge }),
    people,
    offset,
    me: mine ? { ...s.me, temp: mine.temp } : s.me,
    mine: mine ? mine.entries : r.room.game === s.game ? s.mine : {},
  };
  if (r.room.game === s.game)
    for (const p of people) {
      const old = s.people.find((x) => x.id === p.id)?.entries ?? {};
      for (const shop of EVENT_SHOPS) {
        const st = p.entries[shop];
        if (st && st !== old[shop] && DONE[st] && !(old[shop] === "confirmed" && st === "joined")) notify(`${displayName(p)} 님이 ${SHOPS.find((x) => x.id === shop)!.name}${DONE[st]}`, p);
      }
    }
  else if (s.roomId && !s.hostKey) notify("새 경기가 시작돼요. 티켓도 새로 받았어요");
  if (JSON.stringify(next) !== JSON.stringify(s)) set(next);
}

async function pull() {
  const s = snapshot();
  if (s.roomId === null || busy || link === "local" || document.visibilityState !== "visible") return;
  // 새로고침 등으로 보내지 못한 것이 남아 있으면 먼저 보낸다
  if (s.openWith || queue.length) return flush();
  const t0 = Date.now();
  try {
    const res = await fetch(`${api(s.roomId)}${s.fanKey ? `?fan=${s.me.id}` : ""}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (res.status === 503) return setLink("local");
    if (res.status === 404) return snapshot().roomId === s.roomId ? gone() : undefined;
    if (!res.ok) throw new Error(String(res.status));
    const reply = (await res.json()) as Reply;
    setLink("on");
    const n = snapshot();
    // 요청하는 사이에 이 기기에서 바꾼 것이 있으면, 그보다 오래된 답은 버린다
    if (n.roomId !== s.roomId || queue.length || busy || n.touchedAt + 1500 > t0) return;
    accept(reply, t0);
  } catch {
    setLink("off");
  }
}

/** 같은 방의 변화를 받아 온다. 화면이 보일 때만, 오래 손대지 않으면 천천히 */
export function useSync() {
  useEffect(() => {
    let last = Date.now();
    let id: ReturnType<typeof setTimeout>;
    const awake = () => void (last = Date.now());
    const loop = async () => {
      await pull();
      const idle = Date.now() - last;
      id = setTimeout(loop, idle > 15 * 60_000 ? 30_000 : idle > 3 * 60_000 ? 5000 : 2000);
    };
    loop();
    const events = ["pointerdown", "keydown", "scroll", "visibilitychange"];
    events.forEach((e) => addEventListener(e, awake, { passive: true }));
    return () => {
      clearTimeout(id);
      events.forEach((e) => removeEventListener(e, awake));
    };
  }, []);
}

// ---- 화면에서 쓰는 값 ----

/** 경기가 시작된 뒤 흐른 초. 시작 전이면 null */
function useElapsed(startedAt: number | null, offset: number): number | null {
  const [, tick] = useState(0);
  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(id);
  }, [startedAt]);
  return startedAt === null ? null : Math.max(0, (Date.now() + offset - startedAt) / 1000);
}

export function useNight() {
  const s = useStore();
  useSync();
  const elapsed = useElapsed(s.startedAt, s.offset);
  const events = eventsOf(s, everyone(s), elapsed);
  return { s, elapsed, host: isHost(s), game: gameAt(elapsed), events, stage: (e: EventView) => stageOf(e.condition, elapsed, s.mine[e.shop]) };
}

/** 같은 방으로 들어오는 주소. 서버에 닿지 않을 때를 위해 공약과 경기 시각도 함께 담는다. */
export function shareUrl(s: State): string {
  const q = new URLSearchParams();
  if (s.roomId) q.set("r", s.roomId);
  q.set("c", s.pledge.condition);
  q.set("b", s.pledge.benefit);
  q.set("n", String(s.pledge.limit));
  if (s.startedAt !== null) q.set("t", String(Math.round(s.startedAt)));
  return `${location.origin}/fan/?${q}`;
}
export function enterShared(search: string) {
  const q = new URLSearchParams(search);
  const s = snapshot();
  const r = q.get("r");
  if (r && r === s.roomId) return;
  const c = q.get("c") as ConditionId | null;
  const b = q.get("b") as BenefitId | null;
  if (!c || !b || !Object.hasOwn(CONDITIONS, c) || !Object.hasOwn(BENEFITS, b)) return;
  const n = Number(q.get("n"));
  const t = Number(q.get("t"));
  const fresh = t > 0 && Math.abs(Date.now() - t) < (GAME_LENGTH + 120) * 1000;
  queue.length = 0;
  set({
    ...solo(s),
    roomId: r && /^[a-z0-9]{8,32}$/.test(r) ? r : null,
    pledge: { condition: c, benefit: b, limit: n >= 5 && n <= 50 ? Math.round(n) : 20, line: LINES[c][0] },
    promised: true,
    registered: true,
    startedAt: fresh ? t : null,
  });
  // 전에 만든 프로필이 있으면 이 방의 서버에도 알린다
  if (r && s.profiled) {
    queue.push({ type: "profile", profile: s.me });
    schedule(0);
  }
}
