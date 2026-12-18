import { crowdReader } from "@/lib/server/crowd";

export const dynamic = "force-dynamic";
const read = crowdReader(process.env.SEOUL_API_KEY?.trim());

/** 고척돔 주변 실시간 혼잡도. 값이 없으면 503이고, 화면은 이 칸 없이 계속 작동한다 */
export async function GET() {
  const crowd = await read();
  if (!crowd) return Response.json({ error: "지금은 실시간 값을 받을 수 없어요" }, { status: 503, headers: { "cache-control": "no-store" } });
  return Response.json(crowd, { headers: { "cache-control": "public, max-age=0, s-maxage=60, stale-while-revalidate=600" } });
}
