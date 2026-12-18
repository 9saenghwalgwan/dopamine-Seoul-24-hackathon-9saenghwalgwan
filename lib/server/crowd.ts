import { PLACE, parseCrowd, type Crowd } from "../crowd.ts";

/** 서울시가 5분마다 갱신한다 */
const TTL = 5 * 60_000;
/** 실패했을 때 바로 다시 부르지 않고 기다리는 시간 */
const RETRY = 30_000;

export type Getter = (url: string, init: RequestInit) => Promise<Response>;

/**
 * 실시간 도시데이터를 받아 5분 동안 기억한다. 실패하면 마지막으로 받은 값을 준다(측정 시각이 함께 간다).
 * 주소 안에 인증키가 들어가므로 주소나 원래 오류를 기록하지 않는다.
 */
export function crowdReader(key: string | undefined, get: Getter = fetch, now: () => number = Date.now) {
  let last: Crowd | null = null, until = 0, running: Promise<Crowd | null> | null = null;
  async function load(): Promise<Crowd | null> {
    let got: Crowd | null = null;
    try {
      // 서울 열린데이터광장 API는 http 8088 포트만 연다
      const res = await get(`http://openapi.seoul.go.kr:8088/${encodeURIComponent(key!)}/json/citydata_ppltn/1/5/${PLACE.code}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      got = res.ok ? parseCrowd(await res.json()) : null;
      if (!got) console.error("crowd: 고척돔 값을 받지 못함", res.status);
    } catch (e) {
      console.error("crowd: 요청 실패", e instanceof Error ? e.name : "");
    }
    if (got) last = got;
    until = now() + (got ? TTL : RETRY);
    return last;
  }
  return async (): Promise<Crowd | null> => {
    if (!key) return null;
    if (now() < until) return last;
    running ??= load().finally(() => { running = null; });
    return running;
  };
}
