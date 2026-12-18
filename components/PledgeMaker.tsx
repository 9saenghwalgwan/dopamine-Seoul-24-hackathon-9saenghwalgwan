"use client";
import { useState } from "react";
import { BENEFITS, CONDITIONS, LINES, MY_CONDITIONS, PRESETS, type BenefitId } from "@/lib/data";
import { josa } from "@/lib/josa";
import { DEFAULTS, breakEven, expectedVisitors, profit, visitRate, won } from "@/lib/profit";
import type { Past } from "@/lib/room";
import { act, type Pledge } from "@/lib/store";
import { Poster, savePoster, type PosterText } from "./Poster";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
type Profit = ReturnType<typeof profit>;

function Case({ title, n, r }: { title: string; n: number; r: Profit }) {
  return (
    <div className={r.left < 0 ? "case loss" : "case"}>
      <h4>{title}</h4>
      <strong>{r.left >= 0 ? "+" : ""}{won(r.left)}</strong>
      <p>손님 {n}명쯤 올 때</p>
    </div>
  );
}

export function PledgeMaker({ pledge, registered, history, onPick, onDone }: { pledge: Pledge; registered: boolean; history: Past[]; onPick: () => void; onDone: () => void }) {
  const [money, setMoney] = useState(DEFAULTS);
  const last = history.at(-1);
  const [chosen, setJoined] = useState<number | null>(null);
  const joined = chosen ?? (last ? Math.min(120, Math.round(last.joined / 5) * 5) : 30);
  const rate = visitRate(history);
  const set = (p: Partial<Pledge>) => act({ type: "pledge", pledge: { ...pledge, ...p }, registered: false });
  const b = BENEFITS[pledge.benefit];
  const base = { ...money, limit: pledge.limit };
  const hitN = expectedVisitors(joined, true, rate);
  const missN = expectedVisitors(joined, false);
  const hit = profit({ ...base, pledgeCost: b.cost, visitors: hitN });
  const miss = profit({ ...base, pledgeCost: 0, visitors: missN });
  const even = breakEven({ ...base, pledgeCost: b.cost });
  const poster: PosterText = { shop: "me", name: "연장순 분식", when: CONDITIONS[pledge.condition].label, benefit: b.label, line: pledge.line, limit: `선착순 ${pledge.limit}${b.unit}`, adult: !!b.adult };
  const rows: [string, (r: Profit) => number][] = [["재료비를 뺀 매출", (r) => r.kept], ["손님에게 드린 것", (r) => -r.benefit], ["늦게 여는 인건비", (r) => -r.labor], ["남는 돈", (r) => r.left]];
  return (
    <div className="maker">
      <div className="pick">
        <div className="presets" data-guide="preset">
          {PRESETS.map((p) => {
            const on = p.condition === pledge.condition && p.benefit === pledge.benefit && p.limit === pledge.limit;
            return (
              <button type="button" key={p.title} aria-pressed={on} onClick={() => { set({ condition: p.condition, benefit: p.benefit, limit: p.limit, line: LINES[p.condition][0] }); onPick(); }}>
                <small>{p.title}</small><span>{josa(CONDITIONS[p.condition].short, "이", "가")} 나오면</span><b>{BENEFITS[p.benefit].label}</b><small>{p.why}</small>
              </button>
            );
          })}
        </div>
        <details className="custom"><summary>다른 조건으로 직접 고르기</summary>
          <fieldset><legend>어떤 장면이 나오면</legend>
            <div className="chips">{MY_CONDITIONS.map((c) => <label key={c}><input type="radio" name="cond" checked={pledge.condition === c} onChange={() => set({ condition: c, line: LINES[c][0] })} /><span>{CONDITIONS[c].label}<small>{{ 쉬움: "자주 나옴", 보통: "가끔 나옴", 어려움: "드물게 나옴" }[CONDITIONS[c].level]}</small></span></label>)}</div>
          </fieldset>
          <fieldset><legend>무엇을 드릴까요</legend>
            <div className="chips">{(Object.keys(BENEFITS) as BenefitId[]).map((id) => <label key={id}><input type="radio" name="benefit" checked={pledge.benefit === id} onChange={() => set({ benefit: id })} /><span>{BENEFITS[id].label}{BENEFITS[id].adult && <small>성인만</small>}</span></label>)}</div>
          </fieldset>
          <div className="two">
            <div className="field"><label htmlFor="limit">몇 분까지 드릴까요</label>
              <div className="stepper"><button type="button" onClick={() => set({ limit: clamp(pledge.limit - 5, 5, 50) })} aria-label="5개 줄이기">-</button><output id="limit">{pledge.limit}{b.unit}</output><button type="button" onClick={() => set({ limit: clamp(pledge.limit + 5, 5, 50) })} aria-label="5개 늘리기">+</button></div>
            </div>
            <div className="field grow"><label htmlFor="line">포스터에 쓸 한마디</label>
              <div className="row"><input id="line" value={pledge.line} maxLength={22} onChange={(e) => set({ line: e.target.value })} /><button type="button" className="ghost" onClick={() => { const l = LINES[pledge.condition]; set({ line: l[(l.indexOf(pledge.line) + 1) % l.length] }); }}>다른 문구</button></div>
            </div>
          </div>
        </details>
      </div>
      <aside>
        <Poster p={poster} />
        <button type="button" className="go big" data-guide="register" onClick={() => { act({ type: "pledge", pledge, registered: true }); onDone(); }} disabled={registered}>{registered ? "등록했습니다" : "이 이벤트로 등록"}</button>
        <button type="button" className="ghost" onClick={() => savePoster(poster)}>포스터 그림 저장</button>
      </aside>
      <div className="money">
        <h3>{even === null ? "지금 값으로는 남기 어렵습니다" : <>손님 <b>{even}명</b>부터 남습니다</>}</h3>
        <div className="cases"><Case title="그 장면이 나온 날" n={hitN} r={hit} /><Case title="안 나온 날" n={missN} r={miss} /></div>
        <details><summary>어떻게 계산했나요</summary>
          <label className="range"><span>휴대폰으로 참여한 손님이 <b>{joined}명</b>일 때</span><input type="range" min="5" max="120" step="5" value={joined} onChange={(e) => setJoined(Number(e.target.value))} /></label>
          <table className="sums"><thead><tr><th /><th>나온 날</th><th>안 나온 날</th></tr></thead><tbody>{rows.map(([label, of]) => <tr key={label}><th>{label}</th><td>{won(of(hit))}</td><td>{won(of(miss))}</td></tr>)}</tbody></table>
          <div className="inputs">
            <label>손님 한 번 결제 (원)<input type="number" min="1000" max="300000" step="1000" value={money.spend} onChange={(e) => setMoney({ ...money, spend: clamp(+e.target.value, 0, 300000) })} /></label>
            <label>재료비 빼고 남는 비율 (%)<input type="number" min="0" max="100" value={Math.round(money.margin * 100)} onChange={(e) => setMoney({ ...money, margin: clamp(+e.target.value, 0, 100) / 100 })} /></label>
            <label>기본 서비스 비용 (원)<input type="number" min="0" max="20000" step="100" value={money.basicCost} onChange={(e) => setMoney({ ...money, basicCost: clamp(+e.target.value, 0, 20000) })} /></label>
            <label>늦게 여는 인건비 (원)<input type="number" min="0" max="300000" step="1000" value={money.labor} onChange={(e) => setMoney({ ...money, labor: clamp(+e.target.value, 0, 300000) })} /></label>
          </div>
          <p className="note">결제 4만 원은 고척1동 밤 결제 한 건의 평균(OA-22175), 인건비는 2026년 최저시급으로 2.5시간입니다. 남는 비율과 서비스 비용은 가정입니다. {rate === undefined ? "참여한 손님의 3분의 1(나온 날) 또는 6분의 1이 온다고 보았고, 방문 기록이 생기면 우리 가게의 비율로 바뀝니다." : `나온 날의 방문은 지난 기록대로 참여한 손님의 ${Math.round(rate * 100)}%, 안 나온 날은 6분의 1로 보았습니다.`}</p>
        </details>
      </div>
    </div>
  );
}
