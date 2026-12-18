"use client";
import { useState } from "react";
import { FORECAST, NIGHT_SHARE } from "@/lib/data";

const n = (v: number) => v.toLocaleString("ko-KR");

/** 경기 날 밤, 평소보다 늘어난 동네 인구. 예측은 막대, 실제는 점 */
export function ForecastChart() {
  const [at, setAt] = useState<number | null>(null);
  const W = 560, H = 250, L = 52, B = 30, T = 16;
  const max = 15000;
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const step = (W - L) / FORECAST.hours.length;
  return (
    <figure className="chart">
      <figcaption>
        <span><i className="bar" />예측</span><span><i className="dot" />실제</span><small>고척1동에 평소보다 더 있던 사람 (명)</small>
      </figcaption>
      <div className="plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="시간대별로 평소보다 늘어난 인구의 예측과 실제. 밤 10시대 예측 6,300명, 실제 6,800명" onPointerLeave={() => setAt(null)}>
          {[0, 5000, 10000, 15000].map((v) => (
            <g key={v}><path d={`M${L} ${y(v)}H${W}`} className="grid" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{n(v)}</text></g>
          ))}
          {FORECAST.hours.map((h, i) => {
            const cx = L + step * (i + 0.5);
            const v = FORECAST.predicted[i];
            return (
              <g key={h} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}>
                <rect x={L + step * i} y={T} width={step} height={H - T - B} fill="transparent" />
                <path d={`M${cx - 12} ${y(0)}V${y(v) + 4}q0-4 4-4h16q4 0 4 4V${y(0)}z`} className="col" opacity={h === 22 || at === i ? 1 : 0.55} />
                <circle cx={cx} cy={y(FORECAST.actual[i])} r="5.5" className="act" />
                {h === 22 && <text x={cx + 18} y={y(v) + 2} className="val">{n(v)}</text>}
                <text x={cx} y={H - 8} textAnchor="middle" className={h === 22 ? "on" : undefined}>{h}시대</text>
              </g>
            );
          })}
        </svg>
        {at !== null && (
          <div className="tip" style={{ left: `${((L + step * (at + 0.5)) / W) * 100}%` }}>
            <b>밤 {FORECAST.hours[at]}시대</b>예측 {n(FORECAST.predicted[at])}명<br />실제 {n(FORECAST.actual[at])}명
          </div>
        )}
      </div>
      <details>
        <summary>표로 보기</summary>
        <table><thead><tr><th>시간</th><th>예측</th><th>실제</th></tr></thead><tbody>{FORECAST.hours.map((h, i) => <tr key={h}><td>{h}시대</td><td>{n(FORECAST.predicted[i])}명</td><td>{n(FORECAST.actual[i])}명</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}

/** 저녁 결제가 밤까지 얼마나 이어지는지 */
export function NightShareChart() {
  return (
    <ul className="share" aria-label="저녁 결제 100건당 밤 결제 건수">
      {NIGHT_SHARE.map((r) => (
        <li key={r.name} className={r.note === "첫 골목" ? "on" : undefined}>
          <span>{r.name}{r.note && <small>{r.note}</small>}</span>
          <i><b style={{ width: `${(r.value / 40) * 100}%` }} /></i>
          <em>{r.value === 1 ? "1건 미만" : `${r.value}건`}</em>
        </li>
      ))}
    </ul>
  );
}
