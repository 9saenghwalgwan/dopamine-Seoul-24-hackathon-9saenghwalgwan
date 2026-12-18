/**
 * 시범 골목(경인로47길)의 실제 음식점 이름·주소·위치를 서울 열린데이터광장에서 받아 lib/jd/alley.json으로 저장한다.
 * 쓰는 법: node --env-file=.env.local scripts/alley.mjs  (SEOUL_API_KEY 필요. 키는 출력하거나 저장하지 않는다)
 * 자료: 서울시 구로구 일반음식점 인허가 정보(OA-18668, LOCALDATA_072404_GR). 좌표는 EPSG:5174라 위도·경도로 바꾼다.
 */
import { writeFileSync } from "node:fs";

const KEY = process.env.SEOUL_API_KEY, SVC = "LOCALDATA_072404_GR", ROAD = "경인로47길";
if (!KEY) throw new Error("SEOUL_API_KEY가 없습니다");
const get = async (a, b) => {
  const j = await (await fetch(`http://openapi.seoul.go.kr:8088/${KEY}/json/${SVC}/${a}/${b}/`)).json();
  if (!j[SVC]) throw new Error(`${a}~${b}를 받지 못했습니다: ${j.RESULT?.CODE ?? "알 수 없음"}`);
  return j[SVC];
};

/** EPSG:5174(베셀 타원체, 중부원점 TM) → WGS84 위도·경도 */
export function toLatLng(X, Y) {
  const rad = Math.PI / 180, a = 6377397.155, f = 1 / 299.1528128, e2 = f * (2 - f), ep = e2 / (1 - e2);
  const arc = (p) => a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - (35 * e2 ** 3 / 3072) * Math.sin(6 * p));
  const M = arc(38 * rad) + (Y - 500000), mu = M / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256));
  let p = mu;
  for (let i = 0; i < 8; i++) p += (M - arc(p)) / (a * (1 - e2));
  const s = Math.sin(p), c = Math.cos(p), T = Math.tan(p) ** 2, C = ep * c * c, N = a / Math.sqrt(1 - e2 * s * s), R = a * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = (X - 200000) / N;
  const lat = p - (N * Math.tan(p) / R) * (D ** 2 / 2 - (5 + 3 * T + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24);
  const lon = 127.0028902777778 * rad + (D - (1 + 2 * T + C) * D ** 3 / 6) / c;
  // 베셀 → WGS84 (7변수 변환)
  const n = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2), v = [n * Math.cos(lat) * Math.cos(lon), n * Math.cos(lat) * Math.sin(lon), n * (1 - e2) * Math.sin(lat)];
  const sec = rad / 3600, [rx, ry, rz] = [1.16 * sec, -2.31 * sec, -1.63 * sec], k = 1 + 6.43e-6;
  const x = -115.8 + k * (v[0] - rz * v[1] + ry * v[2]), y = 474.99 + k * (rz * v[0] + v[1] - rx * v[2]), z = 674.11 + k * (-ry * v[0] + rx * v[1] + v[2]);
  const A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F), h = Math.hypot(x, y);
  let q = Math.atan2(z, h * (1 - E2));
  for (let i = 0; i < 6; i++) q = Math.atan2(z + E2 * A / Math.sqrt(1 - E2 * Math.sin(q) ** 2) * Math.sin(q), h);
  return [q / rad, Math.atan2(y, x) / rad];
}

// 이 API는 페이지마다 순서가 달라져 같은 행이 겹치거나 빠진다. 관리번호로 모아 전체 건수가 찰 때까지 되풀이해 받는다
const total = (await get(1, 1)).list_total_count, byId = new Map();
for (let pass = 0; pass < 12 && byId.size < total; pass++) {
  const size = 1000 - pass * 37, starts = [];
  for (let a = 1; a <= total; a += size) starts.push(a);
  for (let i = 0; i < starts.length; i += 4) {
    const part = await Promise.all(starts.slice(i, i + 4).map((x) => get(x, Math.min(total, x + size - 1))));
    for (const r of part.flatMap((x) => x.row)) byId.set(r.MGTNO, r);
  }
  console.log(`${pass + 1}번째: ${byId.size}/${total}`);
}
if (byId.size < total) throw new Error(`${total}건 중 ${byId.size}건만 받았습니다`);
const rows = [...byId.values()];
const at = new Map();
for (const r of rows) {
  const no = (r.RDNWHLADDR ?? "").match(new RegExp(`구로구\\s+${ROAD}\\s+(\\d+(?:-\\d+)?)`))?.[1];
  if (!no || !/^영업/.test(r.TRDSTATENM) || !(+r.X)) continue;
  const b = at.get(no) ?? { no, at: toLatLng(+r.X, +r.Y).map((x) => +x.toFixed(6)), shops: [] };
  const name = r.BPLCNM.replace(/\s+/g, " ").trim();
  if (!b.shops.includes(name)) b.shops.push(name);
  at.set(no, b);
}
const spots = [...at.values()].sort((a, b) => parseFloat(a.no.replace("-", ".")) - parseFloat(b.no.replace("-", ".")));
for (const s of spots) s.shops.sort((a, b) => a.localeCompare(b, "ko"));
const got = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
writeFileSync(new URL("../lib/jd/alley.json", import.meta.url), `{\n"road": "${ROAD}", "got": "${got}",\n"spots": [\n${spots.map((s) => JSON.stringify(s)).join(",\n")}\n]\n}\n`);
console.log(`${ROAD}: 건물 ${spots.length}곳, 음식점 ${spots.reduce((n, s) => n + s.shops.length, 0)}곳 (${got})`);
