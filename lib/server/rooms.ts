import { createHash } from "node:crypto";
import type { ShopId } from "../data.ts";
import { TEMP, type Mine } from "../promise.ts";
import { NEW_ROOM, cleanAction, cleanPledge, closeNight, failed, fanAct, hostAct, isHostAction, type MineMap, type Person, type Room } from "../room.ts";
import type { Db, Tx } from "./db.ts";

const KEEP_DAYS = 7;
const MAX_PEOPLE = 300;
const hash = (key: string) => createHash("sha256").update(key).digest("hex");
export const isId = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9]{8,32}$/.test(v);
const isKey = (v: unknown): v is string => typeof v === "string" && v.length >= 16 && v.length <= 64;

export interface Snapshot { id: string; now: number; room: Room; people: Person[]; errors: string[] }
/** 요청이 잘못됐을 때 화면에 보낼 상태 코드와 이유 */
export class Refused extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface RoomRow { host_hash: string; promised: boolean; registered: boolean; pledge: Room["pledge"]; started_at: number | null; game: number; again: boolean; history: Room["history"] }
interface FanRow { id: string; key_hash: string; team: Person["team"]; look: Person["look"]; name: string | null; gender: Person["gender"] | null; line: string | null; temp: number }

const toRoom = (r: RoomRow): Room => ({ promised: r.promised, registered: r.registered, pledge: r.pledge, startedAt: r.started_at, game: r.game, again: r.again, history: r.history });
const toPerson = (f: FanRow, entries: MineMap): Person => ({ id: f.id, team: f.team, look: f.look, name: f.name ?? undefined, gender: f.gender ?? undefined, line: f.line ?? undefined, temp: f.temp, entries });

async function peopleOf(t: Tx, id: string, game: number, also?: string): Promise<Person[]> {
  const { rows } = await t.query<{ fan_id: string; shop: ShopId; status: Mine }>("select fan_id, shop, status from entries where room_id = $1 and game = $2 order by joined_at desc", [id, game]);
  const map = new Map<string, MineMap>();
  for (const r of rows) map.set(r.fan_id, { ...map.get(r.fan_id), [r.shop]: r.status });
  if (also && !map.has(also)) map.set(also, {});
  if (!map.size) return [];
  const fans = await t.query<FanRow>("select * from fans where id = any($1::text[])", [[...map.keys()]]);
  const by = new Map(fans.rows.map((f) => [f.id, f]));
  return [...map].flatMap(([fid, entries]) => (by.has(fid) ? [toPerson(by.get(fid)!, entries)] : []));
}

export async function readRoom(db: Db, id: string, fanId?: string): Promise<Snapshot> {
  const { rows } = await db.query<RoomRow>("select * from rooms where id = $1", [id]);
  if (!rows[0]) throw new Refused(404, "없는 방이에요");
  const room = toRoom(rows[0]);
  return { id, now: Date.now(), room, people: await peopleOf(db, id, room.game, fanId), errors: [] };
}

export interface Body { host?: unknown; fan?: unknown; open?: unknown; actions?: unknown }

/** 행동을 차례대로 적용한다. 규칙에 어긋난 행동은 건너뛰고 이유를 함께 돌려준다. */
export async function runRoom(db: Db, id: string, body: Body, now = Date.now()): Promise<Snapshot> {
  const host = isKey(body.host) ? hash(body.host) : null;
  const f = body.fan as { id?: unknown; key?: unknown } | undefined;
  const fan = f && isId(f.id) && isKey(f.key) ? { id: f.id, hash: hash(f.key) } : null;
  if (!Array.isArray(body.actions) || body.actions.length > 30) throw new Refused(400, "요청을 이해하지 못했어요");
  const actions = body.actions.map(cleanAction);

  if (body.open && host) await openRoom(db, id, host, body.open as Record<string, unknown>, now);

  const errors: string[] = [];
  await db.tx(async (t) => {
    // 방을 먼저 잠가서, 같은 방의 행동이 한 번에 하나씩 처리되게 한다
    const { rows } = await t.query<RoomRow>("select * from rooms where id = $1 for update", [id]);
    if (!rows[0]) throw new Refused(404, "없는 방이에요");
    let room = toRoom(rows[0]);
    const isHost = host !== null && rows[0].host_hash === host;

    for (const a of actions) {
      if (!a) {
        errors.push("요청을 이해하지 못했어요");
        continue;
      }
      if (isHostAction(a)) {
        if (!isHost) {
          errors.push("이 경기를 연 사람만 할 수 있어요");
          continue;
        }
        const people = a.type === "next" ? await peopleOf(t, id, room.game) : [];
        const next = hostAct(room, a, people, now);
        if (failed(next)) {
          errors.push(next.error);
          continue;
        }
        if (next.game !== room.game) {
          for (const p of people) {
            const temp = closeNight(p);
            if (temp !== p.temp) await t.query("update fans set temp = $2, updated_at = now() where id = $1", [p.id, temp]);
          }
          await t.query("update entries set status = 'noshow' where room_id = $1 and game = $2 and status = 'confirmed'", [id, room.game]);
        }
        room = next;
        await t.query(
          "update rooms set promised = $2, registered = $3, pledge = $4::jsonb, started_at = $5, game = $6, again = $7, history = $8::jsonb, updated_at = now() where id = $1",
          [id, room.promised, room.registered, JSON.stringify(room.pledge), room.startedAt, room.game, room.again, JSON.stringify(room.history)],
        );
        continue;
      }
      if (!fan) {
        errors.push("프로필을 먼저 만들어 주세요");
        continue;
      }
      const row = (await t.query<FanRow>("select * from fans where id = $1 for update", [fan.id])).rows[0];
      if (row && row.key_hash !== fan.hash) throw new Refused(403, "다른 사람의 프로필이에요");
      if (a.type === "profile") {
        const p = a.profile;
        await t.query(
          `insert into fans (id, key_hash, team, look, name, gender, line, temp) values ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
           on conflict (id) do update set team = $3, look = $4::jsonb, name = $5, gender = $6, line = $7, updated_at = now()`,
          [fan.id, fan.hash, p.team, JSON.stringify(p.look), p.name ?? null, p.gender ?? null, p.line ?? null, TEMP.start],
        );
        continue;
      }
      if (!row) {
        errors.push("프로필을 먼저 만들어 주세요");
        continue;
      }
      const all = await peopleOf(t, id, room.game, fan.id);
      const me = all.find((p) => p.id === fan.id)!;
      if (a.type === "join" && all.length > MAX_PEOPLE) {
        errors.push("이 경기는 자리가 가득 찼어요");
        continue;
      }
      const next = fanAct(me, a, room, now);
      if (failed(next)) {
        errors.push(next.error);
        continue;
      }
      const status = next.entries[a.shop]!;
      if (status !== me.entries[a.shop])
        await t.query(
          `insert into entries (room_id, game, fan_id, shop, status) values ($1, $2, $3, $4, $5)
           on conflict (room_id, game, fan_id, shop) do update set status = $5,
             confirmed_at = case when $5 = 'confirmed' then now() when $5 = 'joined' then null else entries.confirmed_at end,
             visited_at = case when $5 = 'visited' then now() else entries.visited_at end`,
          [id, room.game, fan.id, a.shop, status],
        );
      if (next.temp !== me.temp) await t.query("update fans set temp = $2, updated_at = now() where id = $1", [fan.id, next.temp]);
    }
  });
  return { ...(await readRoom(db, id, fan?.id)), errors };
}

/** 브라우저에서 혼자 하던 체험을 방으로 옮긴다. 같은 요청이 두 번 와도 한 번만 만든다. */
async function openRoom(db: Db, id: string, host: string, open: Record<string, unknown>, now: number) {
  const elapsed = typeof open.elapsed === "number" && open.elapsed >= 0 ? Math.min(open.elapsed, 600) : null;
  const made = await db.query(
    `insert into rooms (id, host_hash, promised, registered, pledge, started_at) values ($1, $2, $3, $4, $5::jsonb, $6)
     on conflict (id) do nothing returning id`,
    [id, host, open.promised === true, open.registered === true, JSON.stringify(cleanPledge(open.pledge) ?? NEW_ROOM.pledge), elapsed === null ? null : now - elapsed * 1000],
  );
  if (!made.rows.length) return;
  // 오래된 체험 기록을 지운다
  await db.query(`delete from rooms where updated_at < now() - interval '${KEEP_DAYS} days'`);
  await db.query(`delete from fans f where updated_at < now() - interval '${KEEP_DAYS} days' and not exists (select 1 from entries e where e.fan_id = f.id)`);
}
