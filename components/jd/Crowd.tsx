"use client";
import { useEffect, useState } from "react";
import { FRESH_MIN, LEVELS, ageMin, hourOf, leaveTip, peakOf, people, type Crowd } from "@/lib/crowd";

type Load = { state: "loading" | "none" } | { state: "ok"; crowd: Crowd; now: number };

/** 고척돔 실시간 혼잡도. 5분마다 다시 받고, 실패하면 받아 둔 값을 그대로 둔다 */
function useCrowd(): Load {
  const [v, setV] = useState<Load>({ state: "loading" });
  useEffect(() => {
    let on = true;
    const load = async () => {
      try {
        const res = await fetch("/api/crowd/", { signal: AbortSignal.timeout(9000) });
        if (!res.ok) throw new Error("none");
        const crowd: Crowd = await res.json();
        if (on) setV({ state: "ok", crowd, now: Date.now() });
      } catch {
        if (on) setV((o) => (o.state === "ok" ? { ...o, now: Date.now() } : { state: "none" }));
      }
    };
    load();
    const id = setInterval(load, 5 * 60_000);
    return () => { on = false; clearInterval(id); };
  }, []);
  return v;
}

const Badge = ({ c }: { c: Crowd }) => <span className={`j-lv l${LEVELS.indexOf(c.level)}`}>{c.level}</span>;
const Source = ({ c }: { c: Crowd }) => <small className="j-srcl">서울특별시 공공데이터(열린데이터광장) OA-21285 실시간 도시데이터 · {c.at} 측정</small>;
const isNow = (v: { crowd: Crowd; now: number }) => ageMin(v.crowd.at, v.now) <= FRESH_MIN;

/** 사장님: 지금 혼잡도와 앞으로 12시간 */
export function CrowdCard() {
  const v = useCrowd();
  if (v.state !== "ok") {
    return (
      <section className="j-card">
        <h3>고척돔 주변 실시간 혼잡도</h3>
        <p className="j-muted" role="status">{v.state === "loading" ? "서울시 실시간 값을 불러오는 중이에요." : "지금은 서울시 실시간 값을 받을 수 없어요. 지난 경기 날 예측은 그대로 볼 수 있어요."}</p>
      </section>
    );
  }
  const c = v.crowd, peak = peakOf(c), top = Math.max(1, ...c.next.map((h) => h.max));
  return (
    <section className="j-card">
      <h3>{isNow(v) ? "지금 고척돔 주변" : "고척돔 주변 (마지막으로 받은 값)"} <Badge c={c} /></h3>
      <p className="j-crowd"><b>{people(c)}</b> 이 장소에 있는 사람 수 추정</p>
      {c.next.length > 0 && (
        <>
          <div className="j-bars j-fc" role="img" aria-label={`앞으로 ${c.next.length}시간 예측 인구 막대. ${peak ? `${hourOf(peak.at)}시에 ${people(peak)}으로 가장 많음` : ""}`}>
            {c.next.map((h, i) => (
              <div key={h.at} className="col">
                <div className="pair"><i className={h === peak ? "a" : "p"} style={{ height: `${h.max / top * 100}%` }} title={`${hourOf(h.at)}시 ${people(h)} · ${h.level}`} /></div>
                <small>{i % 2 === 0 ? `${hourOf(h.at)}시` : "\u00a0"}</small>
              </div>
            ))}
          </div>
          {peak && <p className="j-muted">앞으로 {c.next.length}시간 중 <b>{hourOf(peak.at)}시</b>에 가장 많을 것으로 예측돼요({people(peak)}, {peak.level}).</p>}
        </>
      )}
      <p className="j-muted">실제 지금 값이라 시연용 가상 경기와는 관계없어요. 가게 손님 수가 아니고, 예상 결제 계산에도 넣지 않아요.</p>
      <Source c={c} />
    </section>
  );
}

/** 손님: 방문 확정 뒤 언제 나서면 좋은지. 오래된 값으로는 안내하지 않는다 */
export function CrowdTip() {
  const v = useCrowd();
  if (v.state !== "ok" || !isNow(v)) return null;
  return (
    <section className="j-card">
      <h3>지금 고척돔 주변 <Badge c={v.crowd} /></h3>
      <p className="j-crowd">{leaveTip(v.crowd.level)}</p>
      <p className="j-muted">실제 지금 값이라 시연용 가상 경기와는 관계없어요.</p>
      <Source c={v.crowd} />
    </section>
  );
}
