import { getDb, type Db } from "@/lib/server/db";
import { Refused, isId, readRoom, runRoom, type Body, type Snapshot } from "@/lib/server/rooms";

type Ctx = { params: Promise<{ id: string }> };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

async function handle(ctx: Ctx, work: (db: Db, id: string) => Promise<Snapshot>) {
  const { id } = await ctx.params;
  if (!isId(id)) return reply({ error: "없는 방이에요" }, 404);
  try {
    const db = await getDb();
    // 화면은 503을 받으면 브라우저에만 저장하는 방식으로 계속 작동한다
    if (!db) return reply({ error: "저장소가 아직 없어요" }, 503);
    return reply(await work(db, id));
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message }, e.status);
    console.error("rooms", e instanceof Error ? e.message : e);
    return reply({ error: "잠시 뒤에 다시 시도해 주세요" }, 500);
  }
}

export async function GET(req: Request, ctx: Ctx) {
  const fan = new URL(req.url).searchParams.get("fan");
  return handle(ctx, (db, id) => readRoom(db, id, isId(fan) ? fan : undefined));
}

export async function POST(req: Request, ctx: Ctx) {
  const raw = await req.text();
  if (raw.length > 20_000) return reply({ error: "요청이 너무 커요" }, 413);
  let body: Body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ error: "요청을 이해하지 못했어요" }, 400);
  }
  if (typeof body !== "object" || body === null) return reply({ error: "요청을 이해하지 못했어요" }, 400);
  return handle(ctx, (db, id) => runRoom(db, id, body));
}
