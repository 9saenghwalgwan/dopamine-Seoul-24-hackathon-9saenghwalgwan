"use client";
import { useState } from "react";
import { FORECAST, NIGHT_SHARE } from "@/lib/data";
import {
  CAP_MAX, CAP_MIN, COND, GAME_LEN, ARRIVE_SEC, MY_SHOP, PAST, ODDS, ODDS_SRC, PROFIT0, VISIT, breakEven, clampCap, crowd, oddsText, oddsTip, progressOf, won, type Cond,
} from "@/lib/jd/model";
import { useJd } from "@/lib/jd/store";
import { CrowdCard } from "./Crowd";
import { Mascot } from "./Brand";
import { LiveGame } from "./Live";
import { Demo, Face, Poster } from "./parts";

const TAGS = { s: "예시값 · 검증 필요" };

/* ① 오늘 준비: 사전 분석 후 연장 영업을 미리 고른다 */
export function PrepScreen({ web }: { web?: boolean }) {
  const { s, act } = useJd();
  const max = Math.max(...FORECAST.predicted, ...FORECAST.actual);
  const avg = Math.round(PAST.reduce((a, p) => a + p.joined, 0) / PAST.length);
  return (
    <div className={web ? "j-cols" : ""}>
      <div>
        <section className="j-card j-hero-o">
          <small>다음 홈경기 · 시연용 일정</small>
          <b>토요일 19:00 · 고척스카이돔</b>
          <div className="big">평소보다 약 <em>6,300명</em> 더</div>
          <p>경기 날 22시, 고척1동에 평소보다 더 있는 사람 수(생활인구 증가분 예측). 식당 손님 수가 아니에요. 예측 범위 3,400~9,200명, 2026년 67경기 시험 오차 중앙값 1,563명.</p>
          <small className="j-srcl">서울특별시 공공데이터(열린데이터광장) OA-23016 행정동별 생활인구 · 지난 경기 날(2026-10-07) 기준</small>
        </section>
        <CrowdCard />
        <section className="j-card">
          <h3>지난 경기 날 시간대별 인구 증가</h3>
          <div className="j-bars" role="img" aria-label="19시부터 23시까지 예측과 실제 증가 인구 막대">
            {FORECAST.hours.map((h, i) => (
              <div key={h} className="col">
                <div className="pair"><i className="p" style={{ height: `${FORECAST.predicted[i] / max * 100}%` }} title={`예측 ${FORECAST.predicted[i]}`} /><i className="a" style={{ height: `${FORECAST.actual[i] / max * 100}%` }} title={`실제 ${FORECAST.actual[i]}`} /></div>
                <small>{h}시</small>
              </div>
            ))}
          </div>
          <div className="j-legend"><span><i className="p" />예측</span><span><i className="a" />실제</span></div>
          <p className="j-muted">경기가 끝나는 21~22시에도 사람이 남아 있어요. 그런데 이 골목 식당은 저녁 결제 100건당 밤(21~24시) 결제가 <b>{NIGHT_SHARE.find((x) => x.name.startsWith("고척"))?.value}건</b>으로 서울 평균 {NIGHT_SHARE.find((x) => x.name === "서울 평균")?.value}건의 절반이에요. <small>(OA-22175 추정매출, 2025년, 팀 분석)</small></p>
        </section>
      </div>
      <div>
        <section className="j-card">
          <h3>지난 경기 날 이 골목 이벤트 기록 <Demo /></h3>
          <table className="j-tbl">
            <thead><tr><th>날짜</th><th>응모</th><th>확정</th><th>QR 방문</th><th>조건</th></tr></thead>
            <tbody>{PAST.map((p) => <tr key={p.day}><td>{p.day}</td><td>{p.joined}</td><td>{p.confirmed}</td><td>{p.visited}</td><td>{p.hit ? "달성" : "미달"}</td></tr>)}</tbody>
          </table>
          <p className="j-muted">이벤트당 평균 응모 {avg}명. 기록이 쌓일수록 예상 손님 수가 정확해지고, 사장님의 신뢰가 쌓여요.</p>
        </section>
        <section className="j-card j-decide">
          <h3>연장 영업 미리 정하기</h3>
          <p className="j-muted">당일이 아니라 <b>경기 며칠 전</b>에 통계를 보고 정해요. 정한 뒤에는 응모·방문 확정 인원이 예상 손님 수로 쌓여요.</p>
          <div className="j-seg">
            <button type="button" className={s.plan.open ? "on" : ""} onClick={() => act.setPlan({ open: true, decided: false })}>연장 영업 함</button>
            <button type="button" className={!s.plan.open ? "on" : ""} onClick={() => act.setPlan({ open: false, decided: false })}>이번엔 쉼</button>
          </div>
          {s.plan.open && (
            <label className="j-field">마감 시각 <small>(평소 {MY_SHOP.usual})</small>
              <select value={s.plan.until} onChange={(e) => act.setPlan({ until: e.target.value, decided: false })}>{["22:00", "22:30", "23:00", "23:30", "24:00"].map((x) => <option key={x}>{x}</option>)}</select>
            </label>
          )}
          <button type="button" className="j-btn org big" onClick={() => { act.setPlan({ decided: true }); if (s.plan.open) act.setOTab("make"); }}>{s.plan.decided ? "✓ 정했어요" : "이대로 미리 정하기"}</button>
          {s.plan.decided && <p className="j-okmsg">{s.plan.open ? `평소 ${MY_SHOP.usual} → ${s.plan.until}까지 연장 영업. 다음은 ② 이벤트 걸기예요.` : "이번 경기는 쉬어요."}</p>}
        </section>
      </div>
    </div>
  );
}

/* ② 이벤트 걸기: 추천, 프로모션 분석, 포스터, 손익 */
const PRESETS: { title: string; why: string; cond: Cond; promo: "service" | "discount"; lottery: boolean; perk: string; cost: number; discount: number }[] = [
  { title: "처음이라면", why: "자주 이뤄지고 비용이 적어요", cond: "k5", promo: "service", lottery: false, perk: "어묵 두 꼬치", cost: 1200, discount: 10 },
  { title: "경기가 더 재밌게", why: "모두가 기다리는 장면이에요", cond: "hr", promo: "service", lottery: false, perk: "떡볶이 1인분 서비스", cost: 4000, discount: 10 },
  { title: "크게 한 번", why: "추첨으로 기대를 키워요", cond: "win", promo: "discount", lottery: true, perk: "", cost: 0, discount: 10 },
];
const LINES = ["경기 끝나도 불 켜 둘게요", "한 방 나오면 저희 집입니다", "이기고 오세요, 불 켜 둘게요", "뛰는 만큼 배고프잖아요"];

export function MakeScreen({ web }: { web?: boolean }) {
  const { s, act } = useJd();
  const m = s.my;
  const [inp, setInp] = useState({ spend: PROFIT0.spend, margin: PROFIT0.margin, labor: PROFIT0.labor });
  const perkCost = m.promo === "discount" ? Math.round(inp.spend * m.discount / 100) : m.perkCost;
  const lotteryCost = m.lottery ? Math.round(inp.spend * 0.9) : 0;
  const past = Math.round(PAST.reduce((a, p) => a + p.joined, 0) / PAST.length);
  // 정원보다 많이 올 것으로 예상돼도 정원까지만 받는다
  const cap = clampCap(m.cap), avg = Math.min(past, cap);
  const payHit = Math.round(avg * VISIT.hit), payMiss = Math.round(avg * VISIT.miss);
  const base = { spend: inp.spend, margin: inp.margin, labor: inp.labor, basic: PROFIT0.basic };
  // 조건 혜택은 조건이 이뤄진 날만 나간다
  const leftOn = (pays: number, hit: boolean, fee: number) => {
    const b = breakEven({ ...base, perk: hit ? perkCost : 0, lottery: lotteryCost, fee });
    return pays * b.per - b.fixed;
  };
  const be = (fee: number) => breakEven({ ...base, perk: perkCost, lottery: lotteryCost, fee }).be;
  const ex = [
    { n: "①", name: "기본만", perk: 0, lot: 0 },
    { n: "②", name: "조건 달성", perk: 4000, lot: 0 },
    { n: "③", name: "추첨", perk: 0, lot: 36000 },
    { n: "④", name: "조건+추첨", perk: 4000, lot: 36000 },
  ];
  return (
    <div className={web ? "j-cols" : ""}>
      <div>
        {!s.plan.decided && <div className="j-note">① 오늘 준비에서 연장 영업을 먼저 정하면 좋아요. (지금은 {s.plan.until}까지로 가정)</div>}
        <section className="j-card">
          <h3>추천 세 가지</h3>
          <div className="j-presets">
            {PRESETS.map((p) => (
              <button type="button" key={p.title} className={m.cond === p.cond && m.promo === p.promo && m.lottery === p.lottery ? "on" : ""}
                onClick={() => act.setMy({ cond: p.cond, promo: p.promo, lottery: p.lottery, ...(p.perk ? { perkLabel: p.perk, perkCost: p.cost } : {}), discount: p.discount, published: false })}>
                <b>{p.title}</b><small>{COND[p.cond].short} · {p.promo === "service" ? p.perk : `${p.discount}% 할인`}{p.lottery ? " + 추첨" : ""}</small><small className="j-muted">{p.why} · {oddsText(p.cond)}</small>
              </button>
            ))}
          </div>
        </section>
        <section className="j-card">
          <h3>조건과 혜택</h3>
          <div className="j-chips">{(Object.keys(COND) as Cond[]).map((c) => <button type="button" key={c} className={m.cond === c ? "on" : ""} onClick={() => act.setMy({ cond: c, published: false })}>{COND[c].short} <small>{Math.round(ODDS[c] * 100)}%</small></button>)}</div>
          <p className="j-odds">⚾ {COND[m.cond].label} · <b>{oddsText(m.cond)} 이뤄져요</b><br />{oddsTip(m.cond)}<small>{ODDS_SRC}. 상대 팀과 선발 투수에 따라 달라져요.</small></p>
          <div className="j-seg">
            <button type="button" className={m.promo === "service" ? "on" : ""} onClick={() => act.setMy({ promo: "service", published: false })}>서비스 메뉴</button>
            <button type="button" className={m.promo === "discount" ? "on" : ""} onClick={() => act.setMy({ promo: "discount", published: false })}>할인</button>
          </div>
          {m.promo === "service" ? (
            <div className="j-row2">
              <label className="j-field">메뉴<input value={m.perkLabel} onChange={(e) => act.setMy({ perkLabel: e.target.value, published: false })} /></label>
              <label className="j-field">결제 1건당 원가<input type="number" step={500} value={m.perkCost} onChange={(e) => act.setMy({ perkCost: +e.target.value || 0, published: false })} /></label>
            </div>
          ) : (
            <label className="j-field">할인율 <b>{m.discount}%</b> <small>(결제 1건 {won(inp.spend)} 기준 {won(perkCost)})</small>
              <input type="range" min={5} max={30} step={5} value={m.discount} onChange={(e) => act.setMy({ discount: +e.target.value, published: false })} />
            </label>
          )}
          <label className="j-field">응모 정원 (선착순)
            <input type="number" min={CAP_MIN} max={CAP_MAX} value={m.cap || ""} onChange={(e) => act.setMy({ cap: +e.target.value || 0, published: false })} onBlur={() => m.cap !== cap && act.setMy({ cap })} />
            <small>이벤트 손님에게 내줄 좌석 수만큼 {CAP_MIN}~{CAP_MAX}명으로 정해요. 자리가 차면 응모가 바로 마감돼요.</small>
          </label>
          <label className="j-check"><input type="checkbox" checked={m.lottery} onChange={(e) => act.setMy({ lottery: e.target.checked, published: false })} /> 추첨 병행: 응모자 중 1명, 방문하면 음식 90% 할인 (최대 5만 원) <small>(비용 약 {won(Math.round(inp.spend * 0.9))}, 손님 수와 관계없이 나가는 고정비)</small></label>
          <small className="j-muted">기본 혜택 ‘어묵 국물 한 컵’(건당 1,000원 예시)은 방문 인증하면 항상 나가요. 혜택은 모두 주문한 테이블(결제 1건)마다 1번이에요.</small>
        </section>
        <section className="j-card j-postermake">
          <h3>AI 포스터</h3>
          <div className="j-pm">
            <Poster p="me" w={120} line={m.line} cond={m.cond} />
            <div>
              <label className="j-field">한마디<input value={m.line} maxLength={16} onChange={(e) => act.setMy({ line: e.target.value, published: false })} /></label>
              <div className="j-chips">{LINES.map((l) => <button type="button" key={l} className={m.line === l ? "on" : ""} onClick={() => act.setMy({ line: l, published: false })}>{l}</button>)}</div>
              <small className="j-muted">가상의 사장님 ‘연장순’ 그림으로 만든 시연용 포스터예요.</small>
            </div>
          </div>
        </section>
      </div>
      <div>
        <section className="j-card j-analysis">
          <h3>프로모션 분석 <Demo>{TAGS.s}</Demo></h3>
          <div className="j-row3">
            <label className="j-field">결제 1건<input type="number" step={1000} value={inp.spend} onChange={(e) => setInp({ ...inp, spend: +e.target.value || 0 })} /></label>
            <label className="j-field">마진율 %<input type="number" step={5} value={Math.round(inp.margin * 100)} onChange={(e) => setInp({ ...inp, margin: (+e.target.value || 0) / 100 })} /></label>
            <label className="j-field">인건비<input type="number" step={1000} value={inp.labor} onChange={(e) => setInp({ ...inp, labor: +e.target.value || 0 })} /></label>
          </div>
          <small className="j-muted">결제 1건 4만 원은 고척1동 밤 결제 1건 평균(OA-22175), 인건비는 2026 최저시급 10,320원 × 2.5시간. 마진 30%는 보수적인 가정이에요. 사장님 가게 값으로 바꿔 보세요.</small>
          <div className="j-kpis">
            <div><small>예상 응모</small><b>{avg}명</b><small>{past > cap ? `지난 평균 ${past}명 · 정원에서 마감` : "지난 경기 평균"}</small></div>
            <div><small>예상 결제</small><b>{payHit}건 / {payMiss}건</b><small>조건 달성 / 미달 날</small></div>
            <div><small>추첨 비용</small><b>{won(lotteryCost)}</b><small>{m.lottery ? "당첨 1건" : "추첨 없음"}</small></div>
          </div>
          <div className="j-be">
            <div><small>손익분기 (시범 · 사장님 수수료 0원)</small><b>결제 {be(0) ?? "—"}건</b></div>
            <div><small>손익분기 (확산 · 인증 1건 1,000원)</small><b>결제 {be(PROFIT0.fee) ?? "—"}건</b></div>
          </div>
          <table className="j-tbl">
            <thead><tr><th></th><th>달성한 날</th><th>미달한 날</th></tr></thead>
            <tbody>
              <tr><td>시범 단계 남는 돈</td><td>{won(leftOn(payHit, true, 0))}</td><td>{won(leftOn(payMiss, false, 0))}</td></tr>
              <tr><td>확산 단계 남는 돈</td><td>{won(leftOn(payHit, true, PROFIT0.fee))}</td><td>{won(leftOn(payMiss, false, PROFIT0.fee))}</td></tr>
              <tr className="sum"><td>시범 단계 하루 평균 ({COND[m.cond].short} {Math.round(ODDS[m.cond] * 100)}% 반영)</td><td colSpan={2}>{won(ODDS[m.cond] * leftOn(payHit, true, 0) + (1 - ODDS[m.cond]) * leftOn(payMiss, false, 0))}</td></tr>
            </tbody>
          </table>
          <p className="j-muted">방문율(달성 1/3, 미달 1/6)은 <b>가정</b>이에요. 시범에서 QR 기록으로 바꿔요. 매출이 아니라 남는 돈(마진 − 혜택 − 인건비)이에요.</p>
          <h4>혜택 수준별 손익분기 예시 <small>(결제 4만 원·마진 30% 기준)</small></h4>
          <table className="j-tbl">
            <thead><tr><th>예시</th><th>건당 남는 돈</th><th>고정 부담</th><th>손익분기 (시범/확산)</th></tr></thead>
            <tbody>
              {ex.map((x) => {
                const b0 = breakEven({ ...PROFIT0, perk: x.perk, lottery: x.lot, fee: 0 }), b1 = breakEven({ ...PROFIT0, perk: x.perk, lottery: x.lot, fee: PROFIT0.fee });
                return <tr key={x.n}><td>{x.n} {x.name}</td><td>{b0.per.toLocaleString()} / {b1.per.toLocaleString()}</td><td>{b0.fixed.toLocaleString()}</td><td><b>{b0.be}건 / {b1.be}건</b></td></tr>;
              })}
            </tbody>
          </table>
          <p className="j-muted">혜택을 세게 걸수록 손익분기가 올라가요. 가게 값과 혜택을 넣으면 몇 건부터 남는지 <b>미리</b> 보고 결정해요.</p>
        </section>
        <section className="j-card">
          <button type="button" className="j-btn org big" onClick={() => act.setMy({ published: true })} disabled={m.published}>{m.published ? "✓ 이벤트를 올렸어요 · 참여자 지도에 보여요" : "이벤트 올리기"}</button>
          {m.published && <button type="button" className="j-link" onClick={() => act.setOTab("guests")}>③ 손님 확인으로</button>}
        </section>
      </div>
    </div>
  );
}

/* ③ 손님 확인 */
function useMyStats() {
  const { s, t, events, view } = useJd();
  const v = events.map(view).find((x) => x.ev.id === "me");
  if (!v) return null;
  const others = v.count - (v.mine ? 1 : 0);
  const over = t !== null && t >= GAME_LEN;
  const prog = t === null ? 0.15 : Math.min(1, 0.3 + (t / GAME_LEN) * 0.7);
  const confOthers = Math.round(others * VISIT.confirm * prog);
  const confirmed = confOthers + (v.confirmed ? 1 : 0);
  const arriveProg = over ? Math.min(1, (t! - GAME_LEN) / (ARRIVE_SEC * 0.6)) : 0;
  const visitOthers = Math.round(others * (v.result === "hit" ? VISIT.hit : VISIT.miss) * arriveProg);
  const visited = visitOthers + (v.visited ? 1 : 0);
  return { v, others, confirmed, confOthers, visited, over, s };
}

export function GuestsScreen({ web }: { web?: boolean }) {
  const { act, t } = useJd();
  const st = useMyStats();
  if (!st) return <div className="j-empty"><Mascot mood="off" size={110} /><span>아직 이벤트를 올리지 않았어요.</span><button type="button" className="j-btn org" onClick={() => act.setOTab("make")}>② 이벤트 걸기</button></div>;
  const { v, confirmed, confOthers, visited, others, s } = st;
  const people = crowd("me", Math.min(16, others));
  return (
    <div className={web ? "j-cols" : ""}>
      <div>
        <LiveGame compact />
        <div className="j-kpis three">
          <div><small>응모 / 정원</small><b>{v.count}/{v.ev.cap}명</b></div>
          <div className="hl"><small>방문 확정 = 예상 손님</small><b>{confirmed}명</b></div>
          <div><small>QR 방문 인증</small><b>{visited}건</b></div>
        </div>
        <section className="j-card">
          <h3>준비할 것</h3>
          <ul className="j-rules">
            <li>{s.plan.until}까지 연장 영업{s.plan.decided ? " (미리 정함)" : ""}</li>
            <li>기본 혜택 ‘어묵 국물 한 컵’ 약 {Math.max(confirmed, 5)}컵</li>
            <li>조건 혜택 ‘{v.ev.perk}’: {v.result === "hit" ? `조건 달성! 테이블마다 1번, 많아야 ${confirmed}개` : v.result === "miss" ? "조건 미달 · 준비 안 해도 돼요" : progressOf(v.ev.cond, t).text}</li>
            {v.ev.lottery && <li>추첨 당첨 1건: 90% 할인</li>}
            <li>카운터에 가게 QR(PC 손님용 코드 <b>{MY_SHOP.code}</b>)</li>
          </ul>
        </section>
      </div>
      <div>
        <section className="j-card">
          <h3>참여자 <small>공개: 아이디·응원 팀만</small> <Demo /></h3>
          <ul className="j-plist2">
            {v.mine && <li><Face id="고척잠메기" team={s.team} /><span>고척잠메기<small>{s.team}</small></span><em className={v.visited ? "ok" : v.confirmed ? "c" : ""}>{v.visited ? "방문" : v.confirmed ? "확정" : "응모"}</em></li>}
            {people.map((p, i) => <li key={i}><Face id={p.id} team={p.team} /><span>{p.id}<small>{p.team}</small></span><em className={i < confOthers ? "c" : ""}>{i < confOthers ? "확정" : "응모"}</em></li>)}
          </ul>
          {others > 16 && <small className="j-muted">외 {others - 16}명</small>}
        </section>
      </div>
    </div>
  );
}

/* ④ 결과 보기 */
export function ResultScreen({ web }: { web?: boolean }) {
  const { act } = useJd();
  const st = useMyStats();
  if (!st) return <div className="j-empty"><Mascot mood="off" size={110} /><span>이벤트를 올리고 경기가 끝나면 결과가 나와요.</span><button type="button" className="j-btn org" onClick={() => act.setOTab("make")}>② 이벤트 걸기</button></div>;
  const { v, confirmed, visited, over, s } = st;
  const perkCost = s.my.promo === "discount" ? Math.round(PROFIT0.spend * s.my.discount / 100) : s.my.perkCost;
  const perkN = v.result === "hit" ? Math.min(visited, confirmed) : 0;
  const sales = visited * PROFIT0.spend;
  const kept = Math.round(sales * PROFIT0.margin);
  const benefit = visited * PROFIT0.basic + perkN * perkCost;
  const lot = v.ev.lottery && over ? Math.round(PROFIT0.spend * 0.9) : 0;
  const left = kept - benefit - lot - PROFIT0.labor;
  return (
    <div className={web ? "j-cols" : ""}>
      <div>
        {!over && <div className="j-note">경기가 끝나면 결과가 확정돼요. 지금은 진행 중인 값이에요.</div>}
        <LiveGame compact />
        <section className="j-card">
          <h3>오늘 결과 <Demo>{TAGS.s}</Demo></h3>
          <div className="j-kpis">
            <div><small>응모 / 정원</small><b>{v.count}/{v.ev.cap}명</b></div>
            <div><small>방문 확정</small><b>{confirmed}명</b></div>
            <div className="hl"><small>QR 인증 방문</small><b>{visited}건</b></div>
          </div>
          <table className="j-tbl">
            <tbody>
              <tr><td>조건 ({COND[v.ev.cond].short})</td><td>{v.result === "hit" ? "달성" : v.result === "miss" ? "미달" : "진행 중"}</td></tr>
              <tr><td>밤 매출 (결제 {visited}건 × 4만 원)</td><td>{won(sales)}</td></tr>
              <tr><td>마진 30%</td><td>{won(kept)}</td></tr>
              <tr><td>혜택 비용 (기본 {visited}건 + 조건 {perkN}건)</td><td>−{won(benefit)}</td></tr>
              <tr><td>추첨 비용</td><td>−{won(lot)}</td></tr>
              <tr><td>연장 인건비</td><td>−{won(PROFIT0.labor)}</td></tr>
              <tr className="sum"><td>남는 돈 (시범, 수수료 0원)</td><td>{won(left)}</td></tr>
              <tr><td>확산 단계라면 수수료 (인증 {visited}건 × 1,000원)</td><td>−{won(visited * PROFIT0.fee)}</td></tr>
            </tbody>
          </table>
          <p className="j-muted">시범 단계는 QR 인증 건당 비용을 자치구·서울시가 내요(사장님 0원). 효과가 입증되면 확산 단계에서 인증된 방문에만 수수료를 받아요.</p>
        </section>
      </div>
      <div>
        <section className="j-card">
          <h3>기록이 쌓여요</h3>
          <table className="j-tbl">
            <thead><tr><th>날짜</th><th>응모</th><th>확정</th><th>QR 방문</th></tr></thead>
            <tbody>
              <tr className="sum"><td>오늘</td><td>{v.count}</td><td>{confirmed}</td><td>{visited}</td></tr>
              {PAST.map((p) => <tr key={p.day}><td>{p.day}</td><td>{p.joined}</td><td>{p.confirmed}</td><td>{p.visited}</td></tr>)}
            </tbody>
          </table>
          <p className="j-muted">지난 경기의 응모·확정·방문 기록은 다음 이벤트의 예상 손님 수에 쓰여요. <Demo /></p>
        </section>
      </div>
    </div>
  );
}
