import { ALLEY, BUILDINGS, DOME, ROADS } from "@/lib/alley";
import { SHOPS, type ShopId } from "@/lib/data";

/** 가게가 골목 어디쯤인지(대략적인 자리). 골목을 따라 이은 점의 순서 */
export const SPOT: Record<ShopId, number> = { guksu: 1, mandu: 2, me: 4, gimbap: 6, baekban: 8 };
const X = (x: number) => x + 300;
const Y = (y: number) => 500 - y;
const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${X(x)} ${Y(y)}`).join("");
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** 돔 출입구 근처에서 가게까지 걷는 시간(분). 분당 67m로 어림한다. */
export function walkMinutes(shop: ShopId) {
  const path: [number, number][] = [[14, 102], ...ALLEY.slice(0, SPOT[shop] + 1)];
  const m = path.slice(1).reduce((sum, p, i) => sum + dist(p, path[i]), 0);
  return Math.max(1, Math.round((m * 1.2) / 67));
}

export function AlleyMap({ lit, stars }: { lit: ShopId[]; stars: ShopId[] }) {
  return (
    <svg className="map" viewBox="0 0 500 640" role="img" aria-label="고척스카이돔에서 골목 가게까지 걸어가는 지도">
      <defs><radialGradient id="mapglow"><stop stopColor="#ffd970" stopOpacity=".75" /><stop offset="1" stopColor="#ffd970" stopOpacity="0" /></radialGradient></defs>
      <g fill="none" stroke="#235560" strokeLinecap="round" strokeLinejoin="round">{ROADS.map((r, i) => <path key={i} d={line(r.p)} strokeWidth={r.w * 5} />)}</g>
      {BUILDINGS.map(([x, y, n], i) => <rect key={i} x={X(x) - 6 - n} y={Y(y) - 6 - n} width={12 + n * 2} height={12 + n * 2} rx="2" fill="#31707c" />)}
      <path d={`${line([[14, 102]])}${line(ALLEY).replace("M", "L")}`} fill="none" stroke="#ffd970" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
      <path d={`${line(DOME)}z`} fill="#dfe9e4" stroke="#061a1f" strokeWidth="3" />
      <text x={X(0)} y={Y(-8)} textAnchor="middle" className="domename">고척스카이돔</text>
      {SHOPS.map((s) => {
        const [x, y] = ALLEY[SPOT[s.id]];
        const right = s.id === "guksu" || s.id === "me" || s.id === "baekban";
        const on = lit.includes(s.id);
        return (
          <g key={s.id} transform={`translate(${X(x)} ${Y(y)})`}>
            {on && <circle r="58" fill="url(#mapglow)" />}
            <path d={right ? "M0 0H26" : "M0 0H-26"} stroke="#061a1f" strokeWidth="4" />
            <circle r="9" fill={on ? "#ffd970" : "#47727a"} stroke="#061a1f" strokeWidth="4" />
            <g transform={`translate(${right ? 26 : -126} -24)`}>
              <rect width="100" height="48" rx="4" fill={stars.includes(s.id) ? "#ffd970" : "#fff3d9"} stroke="#061a1f" strokeWidth="4" />
              <text x="50" y="21" textAnchor="middle" className="pin">{s.sign}</text>
              <text x="50" y="39" textAnchor="middle" className="walk">걸어서 {walkMinutes(s.id)}분</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
