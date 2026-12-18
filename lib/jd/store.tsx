"use client";
/** /app/ 화면 상태. 이 기기 안(localStorage)에만 저장한다. 로그인한 시연 프로필로 시작한다. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  ARRIVE_SEC, COND, EVENTS, GAME_LEN, HIT_AT, MY_SHOP, TEMP0, applicants, chancesFor, clampCap, confirmUntil, drawWin, joinUntil, nextSceneAt, resultOf,
  type Cond, type Ev, type OwnerCond, type Result,
} from "./model.ts";

export type Tab = "map" | "mine" | "me";
export type OTab = "prep" | "make" | "guests" | "result";
export type View = "app" | "web";

export interface MyEvent { cond: OwnerCond; promo: "service" | "discount"; perkLabel: string; perkCost: number; discount: number; lottery: boolean; cap: number; line: string; published: boolean }
export interface Plan { decided: boolean; open: boolean; until: string }
interface Entry { at: number | null; confirmedAt?: number; visitedAt?: number }
interface S {
  v: 2;
  seed: number;
  owner: boolean;
  tab: Tab;
  otab: OTab;
  team: string;
  phone: string;
  tickets: string[];
  entries: Record<string, Entry>;
  startedAt: number | null;
  offset: number;
  plan: Plan;
  my: MyEvent;
  selected: string | null;
  /** 사장님이 ‘드렸어요’를 누른 손님 */
  served: string[];
}

const fresh = (): S => ({
  v: 2,
  seed: Math.floor(Math.random() * 1e9),
  owner: false,
  tab: "map",
  otab: "prep",
  team: "고척 라이트닝",
  phone: "",
  tickets: [],
  entries: {},
  startedAt: null,
  offset: 0,
  plan: { decided: false, open: true, until: "23:30" },
  my: { cond: "hr", promo: "service", perkLabel: "떡볶이 1인분 서비스", perkCost: 4000, discount: 10, lottery: false, cap: 30, line: "경기 끝나도 불 켜 둘게요", published: false },
  selected: "88",
  served: [],
});

export type Stage = "open" | "full" | "closed" | "waiting" | "confirm" | "confirmed" | "late" | "arrive" | "visited" | "noshow" | "ended";
export interface EvView {
  ev: Ev;
  mine: boolean;
  count: number;
  /** 선착순으로 남은 자리 */
  seats: number;
  result: Result;
  hitAt?: number;
  confirmed: boolean;
  inTime: boolean;
  visited: boolean;
  stage: Stage;
  left?: number;
  lotteryWin: boolean | null;
  perkOk: boolean;
  /** 조건은 이뤄졌지만 시간 안에 확정하지 않아 조건 혜택을 놓쳤다 */
  missed: boolean;
}

/** 같이 보는 밤은 응모권을 쓰지 않는다 */
const WATCH = new Set(EVENTS.filter((e) => e.watch).map((e) => e.id));
const usedOf = (entries: Record<string, Entry>) => Object.keys(entries).filter((id) => !WATCH.has(id)).length;

function myEv(m: MyEvent, until: string): Ev {
  const perk = m.promo === "discount" ? `${m.discount}% 할인` : m.perkLabel;
  return { id: MY_SHOP.id, shop: MY_SHOP.shop, cat: MY_SHOP.cat, poster: "me", cond: m.cond, perk, basic: "어묵 국물 한 컵", until, base: MY_SHOP.base, cap: clampCap(m.cap), lottery: m.lottery ? { label: "응모자 중 1명, 방문하면 음식 90% 할인 (최대 5만 원)", short: "음식 90% 할인 (최대 5만 원)", winners: 1 } : null, code: MY_SHOP.code, at: MY_SHOP.at, walk: MY_SHOP.walk };
}

function useStore() {
  const [s, setS] = useState<S>(fresh);
  const [now, setNow] = useState(() => Date.now());
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("jd-state");
      if (raw) {
        const p = JSON.parse(raw);
        if (p?.v === 2) {
          const f = fresh();
          // 지난번 경기가 방문 인증 시간까지 다 끝났으면 새 경기로 시작한다. 다시 왔을 때 모두 마감된 화면이 나오지 않게
          const done = typeof p.startedAt === "number" && (Date.now() - p.startedAt) / 1000 + (p.offset || 0) > GAME_LEN + ARRIVE_SEC;
          setS({ ...f, ...p, my: { ...f.my, ...p.my }, ...(done ? { startedAt: null, offset: 0, entries: {}, served: [] } : {}) });
        }
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem("jd-state", JSON.stringify(s)); } catch {}
  }, [s, loaded]);

  const t = s.startedAt === null ? null : Math.max(0, (now - s.startedAt) / 1000 + s.offset);
  const end = GAME_LEN + ARRIVE_SEC + 2;
  useEffect(() => {
    if (s.startedAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [s.startedAt]);
  const tt = t === null ? null : Math.min(t, end);

  const temp = useMemo(() => {
    let v = TEMP0;
    for (const [id, e] of Object.entries(s.entries)) {
      if (e.visitedAt !== undefined) v += 0.5;
      else if (e.confirmedAt !== undefined && tt !== null && tt > (WATCH.has(id) ? GAME_LEN : GAME_LEN + ARRIVE_SEC)) v -= 2;
    }
    return Math.round(v * 10) / 10;
  }, [s.entries, tt]);

  const events = useMemo(() => (s.my.published ? [...EVENTS, myEv(s.my, s.plan.until)] : EVENTS), [s.my, s.plan.until]);
  const total = chancesFor(s.tickets.length, temp);
  const perTicket = chancesFor(1, temp);
  const used = usedOf(s.entries);
  const left = Math.max(0, total - used);

  const view = useCallback((ev: Ev): EvView => {
    const e = s.entries[ev.id];
    const mine = !!e;
    const result = resultOf(ev.cond, tt);
    const hitAt = result === "hit" ? HIT_AT[ev.cond] : undefined;
    const confirmed = e?.confirmedAt !== undefined;
    const inTime = confirmed && hitAt !== undefined && e.confirmedAt! <= confirmUntil(ev);
    const visited = e?.visitedAt !== undefined;
    const count = applicants(ev.base, tt, mine, ev.cap, joinUntil(ev)), cend = confirmUntil(ev);
    const seats = ev.cap - count;
    const over = tt !== null && tt >= GAME_LEN;
    const lotteryWin = ev.lottery && over && mine ? drawWin(s.seed, ev.id, ev.lottery.winners, count) : null;
    const missed = mine && hitAt !== undefined && !inTime && tt! >= cend;
    let stage: Stage;
    let left: number | undefined;
    if (!mine) stage = seats <= 0 ? "full" : tt === null || tt < joinUntil(ev) ? "open" : "closed";
    else if (visited) stage = "visited";
    // 같이 보는 밤은 신청할 때 방문까지 확정하고, 경기가 시작되면 끝날 때까지 가게에서 인증한다
    else if (ev.watch) { stage = tt === null ? "confirmed" : tt <= GAME_LEN ? "arrive" : "noshow"; if (stage === "arrive") left = Math.ceil(GAME_LEN - tt!); }
    else if (!over) {
      if (hitAt !== undefined && !confirmed) { stage = "confirm"; left = Math.ceil(cend - tt!); }
      else if (confirmed) stage = "confirmed";
      else stage = "waiting";
    } else if (tt! > GAME_LEN + ARRIVE_SEC) stage = confirmed ? "noshow" : "ended";
    else if (!confirmed && hitAt !== undefined && tt! < cend) { stage = "confirm"; left = Math.ceil(cend - tt!); }
    else { stage = confirmed ? "arrive" : "late"; left = Math.ceil(GAME_LEN + ARRIVE_SEC - tt!); }
    return { ev, mine, count, seats, result, hitAt, confirmed, inTime, visited, stage, left, lotteryWin, perkOk: inTime && result === "hit", missed };
  }, [s.entries, s.seed, tt]);

  const patch = (p: Partial<S>) => setS((o) => ({ ...o, ...p }));
  const act = {
    join(id: string) {
      setS((o) => {
        if (o.entries[id] || (!WATCH.has(id) && usedOf(o.entries) >= total)) return o;
        const ev = events.find((x) => x.id === id);
        if (!ev || (tt !== null && tt >= joinUntil(ev)) || applicants(ev.base, tt, false, ev.cap, joinUntil(ev)) >= ev.cap) return o;
        return { ...o, entries: { ...o.entries, [id]: ev.watch ? { at: tt, confirmedAt: tt ?? -1 } : { at: tt } } };
      });
    },
    confirm(id: string) {
      setS((o) => (o.entries[id] && o.entries[id].confirmedAt === undefined ? { ...o, entries: { ...o.entries, [id]: { ...o.entries[id], confirmedAt: tt ?? -1 } } } : o));
    },
    visit(id: string) {
      setS((o) => (o.entries[id] ? { ...o, entries: { ...o.entries, [id]: { ...o.entries[id], visitedAt: tt ?? 0 } } } : o));
    },
    addTicket(no: string): string | null {
      const n = no.replace(/\s/g, "").toUpperCase();
      if (n.length < 6) return "예매번호를 6자리 이상 넣어 주세요";
      if (s.tickets.includes(n)) return "이미 등록한 표예요. 같은 표는 한 번만 등록돼요";
      setS((o) => ({ ...o, tickets: [...o.tickets, n] }));
      return null;
    },
    start() { setNow(Date.now()); setS((o) => ({ ...o, startedAt: Date.now(), offset: 0 })); },
    skip() {
      if (tt === null) return;
      const to = tt < GAME_LEN ? nextSceneAt(tt) : Math.min(end, tt + 60);
      setS((o) => ({ ...o, offset: o.offset + (to - tt) }));
    },
    toEnd() { if (tt !== null && tt < GAME_LEN) setS((o) => ({ ...o, offset: o.offset + (GAME_LEN - tt) })); },
    restartGame() { setS((o) => ({ ...o, startedAt: null, offset: 0, entries: {}, served: [] })); },
    reset() { try { localStorage.removeItem("jd-state"); } catch {} setS(fresh()); },
    setOwner(owner: boolean) { patch({ owner }); },
    setTab(tab: Tab) { patch({ tab }); },
    setOTab(otab: OTab) { patch({ otab }); },
    select(selected: string | null) { patch({ selected }); },
    setTeam(team: string) { patch({ team }); },
    setPhone(phone: string) { patch({ phone }); },
    setPlan(p: Partial<Plan>) { setS((o) => ({ ...o, plan: { ...o.plan, ...p } })); },
    serve(id: string) { setS((o) => ({ ...o, served: o.served.includes(id) ? o.served.filter((x) => x !== id) : [...o.served, id] })); },
    /** 이벤트를 내린다. 경기가 시작되면 손님과 한 약속이라 내리지 못한다 */
    takeDown() {
      if (tt !== null && tt <= GAME_LEN + ARRIVE_SEC) return;
      setS((o) => { const entries = { ...o.entries }; delete entries[MY_SHOP.id]; return { ...o, entries, my: { ...o.my, published: false } }; });
    },
    setMy(p: Partial<MyEvent>) { setS((o) => ({ ...o, my: { ...o.my, ...p } })); },
  };

  const alerts = events.map(view).filter((v) => v.stage === "confirm");
  return { s, t: tt, temp, events, view, total, perTicket, used, left, act, alerts, loaded, condLabel: (c: Cond) => COND[c].label };
}

export type Store = ReturnType<typeof useStore>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const st = useStore();
  return <Ctx.Provider value={st}>{children}</Ctx.Provider>;
}
export const useJd = () => useContext(Ctx)!;
