"use client";
/** 사장님 화면. 화면마다 ‘지금 할 일’ 하나를 크게 보여 주고, 근거와 계산은 눌러서 펼친다 */
import { useEffect, useRef, useState } from "react";
import { Qr } from "@/components/Qr";
import { FORECAST, NIGHT_SHARE } from "@/lib/data";
import {
  ARRIVE_SEC, CAP_MAX, CAP_MIN, COND, GAME_LEN, ME_ID, MY_SHOP, ODDS, ODDS_SRC, OWNER_CONDS, PAST, PROFIT0, VISIT, breakEven, clampCap, crowd, frameAt, inningText, oddsText, oddsTip, progressOf, won, type OwnerCond,
} from "@/lib/jd/model";
import { useJd } from "@/lib/jd/store";
import { Mascot } from "./Brand";
import { CrowdCard } from "./Crowd";
import { PersonDialog, type Person } from "./Person";
import { Demo, Face, Fold, Ic, Modal, Poster } from "./parts";

const BASIC = "어묵 국물 한 컵";
/** 조건이 어떻게 됐는지 사장님께 하는 말 */
const SAY: Record<OwnerCond, { wait: string; hit: string; miss: string }> = {
  hr: { wait: "홈런 아직이에요", hit: "홈런 나왔어요!", miss: "홈런 없이 끝났어요" },
  hits10: { wait: "안타 10개 아직이에요", hit: "안타 10개 나왔어요!", miss: "안타 10개가 안 됐어요" },
  win: { wait: "아직 경기 중이에요", hit: "홈팀이 이겼어요!", miss: "홈팀이 못 이겼어요" },
  lose: { wait: "아직 경기 중이에요", hit: "홈팀이 졌어요", miss: "홈팀이 지지 않았어요" },
  sb: { wait: "도루 아직이에요", hit: "도루 나왔어요!", miss: "도루 없이 끝났어요" },
  k5: { wait: "삼진 5개 아직이에요", hit: "삼진 5개 나왔어요!", miss: "삼진 5개가 안 됐어요" },
};
const clock = (hm: string) => { const [h, m] = hm.split(":").map(Number); return `밤 ${h > 12 ? h - 12 : h}시${m ? " 반" : ""}`; };

/** 시연용 경기 조작. 사장님이 할 일과 헷갈리지 않게 따로 둔다 */
function DemoGame() {
  const { t, act } = useJd();
  const f = frameAt(t), over = t !== null && t >= GAME_LEN;
  return (
    <section className="j-demo-game" aria-label="시연용 경기">
      <p><b>시연용 경기</b> {t === null ? "아직 시작 전" : `${inningText(t)} · 원정 ${f.away} : ${f.home} 홈`}</p>
      <div>
        {t === null && <button type="button" className="j-btn ghost" onClick={act.start}>▶ 경기 시작해 보기</button>}
        {t !== null && !over && <><button type="button" className="j-btn ghost" onClick={act.skip}>다음 장면</button><button type="button" className="j-btn ghost" onClick={act.toEnd}>경기 끝으로</button></>}
        {over && <><button type="button" className="j-btn ghost" onClick={act.skip}>1분 빨리 감기</button><button type="button" className="j-btn ghost" onClick={act.restartGame}>새 경기로 다시 하기</button></>}
      </div>
      <small>체험할 때만 쓰는 단추예요. 실제로는 경기가 저절로 따라와요.</small>
    </section>
  );
}

/* ---------- ① 오늘 준비 ---------- */
export function PrepScreen({ web }: { web?: boolean }) {
  const { s, act } = useJd();
  const { open, until, decided } = s.plan;
  const max = Math.max(...FORECAST.predicted, ...FORECAST.actual);
  return (
    <div className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        <section className="j-card j-ask">
          <small>이번 수요일 저녁 6시 30분 · 고척돔 야구 경기 <Demo>예시 일정</Demo></small>
          {decided ? (
            <>
              <h2>{open ? <>{clock(until)}까지<br />열기로 했어요</> : "이번에는 쉬기로 했어요"}</h2>
              {open && <button type="button" className="j-btn org big" onClick={() => act.setOTab("make")}>다음: 이벤트 걸기</button>}
              <button type="button" className="j-btn ghost big" onClick={() => act.setPlan({ decided: false })}>다시 정하기</button>
            </>
          ) : (
            <>
              <h2>늦게까지 여실래요?</h2>
              <p>밤 10시에도 동네에 사람이 평소보다 <b>약 6,300명</b> 더 있을 거예요.<br /><small>동네 전체를 어림한 수예요. 우리 가게 손님 수는 아니에요.</small></p>
              <div className="j-pick two">
                <button type="button" className={open ? "on" : ""} aria-pressed={open} onClick={() => act.setPlan({ open: true })}>늦게 열게요</button>
                <button type="button" className={!open ? "on" : ""} aria-pressed={!open} onClick={() => act.setPlan({ open: false })}>이번엔 쉴게요</button>
              </div>
              {open && (
                <>
                  <h3>몇 시까지 열까요? <small>평소 {clock(MY_SHOP.usual)}</small></h3>
                  <div className="j-pick three">
                    {["22:00", "22:30", "23:00", "23:30", "24:00"].map((x) => <button type="button" key={x} className={until === x ? "on" : ""} aria-pressed={until === x} onClick={() => act.setPlan({ until: x })}>{clock(x)}</button>)}
                  </div>
                </>
              )}
              <button type="button" className="j-btn org big" onClick={() => act.setPlan({ decided: true })}>{open ? `${clock(until)}까지 열기` : "이번엔 쉬기"}</button>
              <small className="c">나중에 다시 바꿀 수 있어요</small>
            </>
          )}
        </section>
      </div>
      <div>
        <Fold title="사람이 더 많다는 근거 보기">
          <p>서울시가 공개하는 동네 인구로 예측했어요. <b>우리 가게 손님 수가 아니라 고척1동에 있는 사람 수</b>예요. 적으면 3,400명, 많으면 9,200명으로 봐요.</p>
          <h4>지난 경기 날 시간대별로 늘어난 사람</h4>
          <div className="j-bars" role="img" aria-label="19시부터 23시까지 예측과 실제 증가 인구 막대">
            {FORECAST.hours.map((h, i) => (
              <div key={h} className="col">
                <div className="pair"><i className="p" style={{ height: `${FORECAST.predicted[i] / max * 100}%` }} title={`예측 ${FORECAST.predicted[i]}`} /><i className="a" style={{ height: `${FORECAST.actual[i] / max * 100}%` }} title={`실제 ${FORECAST.actual[i]}`} /></div>
                <small>{h}시</small>
              </div>
            ))}
          </div>
          <div className="j-legend"><span><i className="p" />예측</span><span><i className="a" />실제</span></div>
          <p>그런데 이 골목 식당은 저녁에 100번 결제할 때 밤에는 <b>{NIGHT_SHARE.find((x) => x.name.startsWith("고척"))?.value}번</b>뿐이에요. 서울 평균은 {NIGHT_SHARE.find((x) => x.name === "서울 평균")?.value}번이에요.</p>
          <small className="j-srcl">서울특별시 공공데이터(열린데이터광장) OA-23016 행정동별 생활인구(2026-10-07 경기 날), OA-22175 추정매출(2025년, 팀 분석). 2026년 67경기로 시험한 오차 중앙값 1,563명</small>
        </Fold>
        <Fold title="지금 고척돔에 사람이 얼마나 있나"><CrowdCard /></Fold>
        <Fold title="지난 경기 날 우리 골목 기록"><PastTable /></Fold>
      </div>
    </div>
  );
}

function PastTable({ today }: { today?: { joined: number; confirmed: number; visited: number } }) {
  return (
    <>
      <table className="j-tbl">
        <thead><tr><th>날짜</th><th>신청</th><th>온다고 함</th><th>실제로 옴</th></tr></thead>
        <tbody>
          {today && <tr className="sum"><td>오늘</td><td>{today.joined}명</td><td>{today.confirmed}명</td><td>{today.visited}팀</td></tr>}
          {PAST.map((p) => <tr key={p.day}><td>{p.day}</td><td>{p.joined}명</td><td>{p.confirmed}명</td><td>{p.visited}팀</td></tr>)}
        </tbody>
      </table>
      <p>기록이 쌓일수록 몇 분이 오실지 더 잘 맞힐 수 있어요. <Demo /></p>
    </>
  );
}

/* ---------- ② 이벤트 걸기 ---------- */
const PRESETS: { title: string; cond: OwnerCond; promo: "service" | "discount"; lottery: boolean; perk: string; cost: number; discount: number; icon: string }[] = [
  { title: "작은 선물을 자주", cond: "k5", promo: "service", lottery: false, perk: "어묵 두 꼬치", cost: 1200, discount: 10, icon: "🍢" },
  { title: "다 같이 기다리는 홈런", cond: "hr", promo: "service", lottery: false, perk: "떡볶이 1인분 서비스", cost: 4000, discount: 10, icon: "🥘" },
  { title: "이기는 날 크게", cond: "win", promo: "discount", lottery: true, perk: "", cost: 0, discount: 10, icon: "🎁" },
];
const LINES = ["경기 끝나도 불 켜 둘게요", "한 방 나오면 저희 집입니다", "이기고 오세요, 불 켜 둘게요", "뛰는 만큼 배고프잖아요"];

export function MakeScreen({ web }: { web?: boolean }) {
  const { s, t, act } = useJd();
  const m = s.my;
  const [inp, setInp] = useState({ spend: PROFIT0.spend, margin: PROFIT0.margin, labor: PROFIT0.labor });
  const [ask, setAsk] = useState(false);
  // 1번부터 차례로 보여 준다. 올린 것을 고칠 때는 모두 펼친 채로 시작한다
  const [step, setStep] = useState(1);
  const steps = useRef<HTMLDivElement>(null), moved = useRef(false);
  const next = (n: number) => { moved.current = true; setStep((x) => Math.max(x, n)); };
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    steps.current?.querySelector(`[data-step="${step}"]`)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }, [step]);
  const perk = m.promo === "discount" ? `음식값 ${m.discount}% 할인` : m.perkLabel || "서비스 메뉴";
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
  const { per, be } = breakEven({ ...base, perk: perkCost, lottery: lotteryCost, fee: 0 });
  const beMiss = breakEven({ ...base, perk: 0, lottery: lotteryCost, fee: 0 }).be;
  const later = breakEven({ ...base, perk: perkCost, lottery: lotteryCost, fee: PROFIT0.fee });
  const when = COND[m.cond].when;
  const locked = t !== null && t <= GAME_LEN + ARRIVE_SEC;

  if (m.published) {
    return (
      <div className={`j-own${web ? " j-cols" : ""}`}>
        <div>
          <section className="j-card j-ask ok">
            <h2>이벤트가 걸려 있어요</h2>
            <div className="j-sum"><Poster p="me" w={104} line={m.line} cond={m.cond} /><p><b>{when}<br />{perk}</b>{m.lottery && <span>한 분 뽑아 90% 할인</span>}<span>먼저 신청한 {cap}명까지</span><span>{clock(s.plan.until)}까지 영업</span></p></div>
            <button type="button" className="j-btn org big" onClick={() => act.setOTab("guests")}>다음: 손님 확인</button>
            {locked
              ? <p className="j-note">경기가 시작돼서 지금은 바꿀 수 없어요. 손님과 한 약속이에요.</p>
              : <div className="j-pick two"><button type="button" onClick={() => { setStep(3); act.setMy({ published: false }); }}>고치기</button><button type="button" onClick={() => setAsk(true)}>내리기</button></div>}
          </section>
        </div>
        <Modal open={ask} onClose={() => setAsk(false)} title="이벤트를 내릴까요?">
          <div className="j-own"><p>손님 지도에서 사라져요. 나중에 다시 올릴 수 있어요.</p>
            <button type="button" className="j-btn hot big" onClick={() => { act.takeDown(); setAsk(false); setStep(1); }}>이벤트 내리기</button>
            <button type="button" className="j-btn ghost big" onClick={() => setAsk(false)}>그대로 두기</button></div>
        </Modal>
      </div>
    );
  }
  return (
    <div ref={steps} className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        <section className="j-card">
          <h3><i className="n">1</i>무엇을 걸까요?</h3>
          {step === 1 && <p>하나만 고르세요. 나중에 바꿀 수 있어요.</p>}
          <div className="j-presets">
            {PRESETS.map((p) => {
              const on = step > 1 && m.cond === p.cond && m.promo === p.promo && m.lottery === p.lottery && (p.promo === "discount" ? m.discount === p.discount : m.perkLabel === p.perk);
              return (
                <button type="button" key={p.title} className={on ? "on" : ""} aria-pressed={on}
                  onClick={() => { act.setMy({ cond: p.cond, promo: p.promo, lottery: p.lottery, ...(p.perk ? { perkLabel: p.perk, perkCost: p.cost } : {}), discount: p.discount }); next(2); }}>
                  <i aria-hidden="true">{p.icon}</i>
                  <span><small>{p.title}</small><b>{COND[p.cond].when}<br />{p.promo === "service" ? p.perk : `음식값 ${p.discount}% 할인`}</b><small>{oddsText(p.cond)} 이뤄져요{p.lottery ? " · 한 분 뽑아 90% 할인" : ""}</small></span>
                  <em>{on ? "✓ 골랐어요" : "고르기"}</em>
                </button>
              );
            })}
          </div>
        </section>
        {step > 1 && <section className="j-card j-rise" data-step="2">
          <h3><i className="n">2</i>몇 명까지 받을까요?</h3>
          <div className="j-step">
            <button type="button" aria-label="5명 줄이기" disabled={cap <= CAP_MIN} onClick={() => act.setMy({ cap: clampCap(cap - 5) })}>−</button>
            <output aria-live="polite">{cap}명</output>
            <button type="button" aria-label="5명 늘리기" disabled={cap >= CAP_MAX} onClick={() => act.setMy({ cap: clampCap(cap + 5) })}>+</button>
          </div>
          <p>이만큼 신청하면 저절로 마감돼요.</p>
          {step === 2 && <button type="button" className="j-btn org big" onClick={() => next(3)}>{cap}명까지 받을게요</button>}
        </section>}
      </div>
      {step > 2 && <><div className="j-rise" data-step="3">
        <section className="j-card">
          <h3><i className="n">3</i>확인하고 올리기</h3>
          <div className="j-sum"><Poster p="me" w={104} line={m.line} cond={m.cond} /><p><b>{when}<br />{perk}</b>{m.lottery && <span>한 분 뽑아 90% 할인</span>}<span>먼저 신청한 {cap}명까지</span><span>{clock(s.plan.until)}까지 영업</span></p></div>
          <ul className="j-money">
            <li><b>앱에 내는 돈 0원</b><span>카드 등록도 없어요</span><span>나중에는 실제로 온 테이블마다 {won(PROFIT0.fee)}을 받을 계획이에요</span></li>
            <li><b>내가 드리는 것</b><span>오신 테이블마다 {BASIC} <i>(약 {won(PROFIT0.basic)})</i></span><span>{when} {perk}도 <i>(약 {won(perkCost)})</i></span>{m.lottery && <span>뽑힌 한 분께 90% 할인 (약 {won(lotteryCost)})</span>}</li>
            {be === null
              ? <li className="bad"><b>지금 혜택이면 팔수록 손해예요</b><span>혜택을 줄여 주세요</span></li>
              : <li><b>{be}테이블부터 남아요 <Demo>예시 계산</Demo></b>{beMiss !== null && beMiss < be && <span>{perk} 안 나가는 날은 {beMiss}테이블부터 남아요</span>}<span>그보다 적으면 손해예요. 손님이 없으면 늦게 연 인건비 {won(inp.labor)}이 나가요</span></li>}
          </ul>
        </section>
        <Fold title="내 마음대로 바꾸기 (안 해도 돼요)">
          <h4>언제 드릴까요?</h4>
          <div className="j-pick">{OWNER_CONDS.map((c) => <button type="button" key={c} className={m.cond === c ? "on" : ""} aria-pressed={m.cond === c} onClick={() => act.setMy({ cond: c })}><b>{COND[c].when}</b><small>{oddsText(c)}</small></button>)}</div>
          <p>{oddsTip(m.cond)} <small>{ODDS_SRC}. 상대 팀과 선발 투수에 따라 달라져요.</small></p>
          <h4>무엇을 드릴까요?</h4>
          <div className="j-pick two">
            <button type="button" className={m.promo === "service" ? "on" : ""} aria-pressed={m.promo === "service"} onClick={() => act.setMy({ promo: "service" })}>메뉴를 드려요</button>
            <button type="button" className={m.promo === "discount" ? "on" : ""} aria-pressed={m.promo === "discount"} onClick={() => act.setMy({ promo: "discount" })}>깎아 드려요</button>
          </div>
          {m.promo === "service" ? (
            <>
              <label className="j-field">드릴 메뉴<input value={m.perkLabel} maxLength={20} onChange={(e) => act.setMy({ perkLabel: e.target.value })} /></label>
              <label className="j-field">한 테이블에 드는 재료값 (원)<input type="number" inputMode="numeric" min={0} step={500} value={m.perkCost} onChange={(e) => act.setMy({ perkCost: Math.max(0, +e.target.value || 0) })} /></label>
            </>
          ) : (
            <label className="j-field">{m.discount}% 깎아 드려요<input type="range" min={5} max={30} step={5} value={m.discount} onChange={(e) => act.setMy({ discount: +e.target.value })} /></label>
          )}
          <label className="j-check"><input type="checkbox" checked={m.lottery} onChange={(e) => act.setMy({ lottery: e.target.checked })} /> <span>한 분을 뽑아 크게 깎아 드리기<small>음식값 90% 할인, 최대 5만 원. 약 {won(Math.round(inp.spend * 0.9))}이 나가요</small></span></label>
          <label className="j-field">포스터에 넣을 한마디<input value={m.line} maxLength={16} onChange={(e) => act.setMy({ line: e.target.value })} /></label>
          <div className="j-pick">{LINES.map((l) => <button type="button" key={l} className={m.line === l ? "on" : ""} aria-pressed={m.line === l} onClick={() => act.setMy({ line: l })}>{l}</button>)}</div>
        </Fold>
        <Fold title="얼마 남을지 자세히 보기">
          <p>지난 경기처럼 신청하면 이렇게 돼요. <Demo>예시 계산</Demo></p>
          <table className="j-tbl">
            <thead><tr><th></th><th>오는 테이블</th><th>남는 돈</th></tr></thead>
            <tbody>
              <tr><td>{SAY[m.cond].hit.replace("!", "")}</td><td>약 {payHit}</td><td>{won(leftOn(payHit, true, 0))}</td></tr>
              <tr><td>{SAY[m.cond].miss}</td><td>약 {payMiss}</td><td>{won(leftOn(payMiss, false, 0))}</td></tr>
              <tr className="sum"><td colSpan={2}>하루 평균으로 치면</td><td>{won(ODDS[m.cond] * leftOn(payHit, true, 0) + (1 - ODDS[m.cond]) * leftOn(payMiss, false, 0))}</td></tr>
            </tbody>
          </table>
          <h4>우리 가게 숫자로 바꿔 보기</h4>
          <label className="j-field">한 테이블이 쓰는 돈 (원)<input type="number" inputMode="numeric" step={1000} value={inp.spend} onChange={(e) => setInp({ ...inp, spend: +e.target.value || 0 })} /></label>
          <label className="j-field">만 원 팔면 남는 돈 (원)<input type="number" inputMode="numeric" step={500} value={Math.round(inp.margin * 10000)} onChange={(e) => setInp({ ...inp, margin: (+e.target.value || 0) / 10000 })} /></label>
          <label className="j-field">늦게 여는 인건비 (원)<input type="number" inputMode="numeric" step={1000} value={inp.labor} onChange={(e) => setInp({ ...inp, labor: +e.target.value || 0 })} /></label>
          <p>{when} 한 테이블에 <b>{won(per)}</b>이 남아요.</p>
          <p><b>나중에는요?</b> 효과가 확인되면 실제로 온 테이블마다 {won(PROFIT0.fee)}씩 받을 계획이에요. 그때는 {later.be === null ? "지금 혜택으로는 남지 않아요" : `${later.be}테이블부터 남아요`}. 지금은 0원이에요.</p>
          <small className="j-srcl">한 테이블 4만 원은 고척1동 밤 결제 1건 평균(OA-22175), 인건비는 2026 최저시급 10,320원 × 2.5시간. 만 원에 3,000원 남는 것과 신청한 손님 가운데 실제로 오는 비율(이뤄진 날 3명 중 1명, 아닌 날 6명 중 1명)은 가정이에요.</small>
        </Fold>
      </div>
      <div className="j-cta">
        <button type="button" className="j-btn org big" onClick={() => act.setMy({ published: true, cap })}>이 이벤트 올리기</button>
        <small><b>{when} {perk} · {cap}명까지</b><br />앱에 내는 돈 0원 · 손님이 없으면 인건비 {won(inp.labor)}은 나가요<br />경기 전까지 고치거나 내릴 수 있어요</small>
      </div>
      </>}
    </div>
  );
}

/* ---------- ③ 손님 확인 ---------- */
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
  return { v, others, confirmed, confOthers, visitOthers, visited, over, done: arriveProg === 1, s };
}

function NoEvent() {
  const { act } = useJd();
  return <div className="j-own"><div className="j-empty"><Mascot mood="off" size={110} /><b>아직 올린 이벤트가 없어요</b><span>이벤트를 올리면 오실 손님이 여기에 보여요.</span><button type="button" className="j-btn org big" onClick={() => act.setOTab("make")}>이벤트 걸러 가기</button></div></div>;
}

export function GuestsScreen({ web }: { web?: boolean }) {
  const { act, t } = useJd();
  const [qr, setQr] = useState(false);
  const [who, setWho] = useState<Person | null>(null);
  const st = useMyStats();
  if (!st) return <NoEvent />;
  const { v, confirmed, confOthers, visitOthers, others, over, s } = st;
  const people = crowd("me", others), hit = v.result === "hit", perk = v.ev.perk;
  const say = SAY[s.my.cond][hit ? "hit" : v.result === "miss" ? "miss" : "wait"];
  // 조건 혜택은 시간 안에 온다고 한 손님만, 추첨은 온 손님 가운데 한 분
  const come = [
    ...(v.visited ? [{ id: ME_ID, team: s.team, perk: v.perkOk, win: !!v.lotteryWin }] : []),
    ...people.slice(0, visitOthers).map((p, i) => ({ ...p, perk: hit && i < confOthers, win: !!v.ev.lottery && !v.lotteryWin && i === 0 })),
  ];
  const all = [...(v.mine ? [{ id: ME_ID, team: s.team, st: v.visited ? 2 : v.confirmed ? 1 : 0 }] : []), ...people.map((p, i) => ({ ...p, st: i < visitOthers ? 2 : i < confOthers ? 1 : 0 }))];
  const num = progressOf(v.ev.cond, t);
  return (
    <div className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        <section className={`j-card j-today${hit ? " hit" : ""}`}>
          <small>오늘 온다고 한 손님</small>
          <strong>{confirmed}명</strong>
          <span>신청한 손님은 {v.count}명이에요 (최대 {v.ev.cap}명)</span>
          <div className="give" role="status">
            <b>{t === null ? "아직 경기 전이에요" : say}</b>
            <p>{hit ? <>온다고 한 손님이 도착하면 테이블마다 <em>{perk}</em>도 드리세요</> : v.result === "miss" ? <>오신 손님께 <em>{BASIC}</em>만 드리면 돼요</> : <>{COND[v.ev.cond].when} {perk}도 드려요{num.bar && t !== null && <small>{num.text}</small>}</>}</p>
          </div>
        </section>
        {(over || come.length > 0) && (
          <section className="j-card">
            <h3>도착한 손님 <Demo /></h3>
            <button type="button" className="j-btn dark big" onClick={() => setQr(true)}>{Ic.qr()} 손님께 QR 보여 주기</button>
            <ul className="j-come">
              {come.map((p) => {
                const ok = s.served.includes(p.id);
                return (
                  <li key={p.id} className={ok ? "ok" : ""}>
                    <div><b>{p.id}님</b><span>{BASIC}{p.perk && <><br />+ {perk}</>}{p.win && <><br />+ 뽑혔어요! 음식값 90% 할인 (최대 5만 원)</>}</span></div>
                    <button type="button" className={`j-btn ${ok ? "ghost" : "org"}`} aria-pressed={ok} onClick={() => act.serve(p.id)}>{ok ? "✓ 끝" : "드렸어요"}</button>
                  </li>
                );
              })}
            </ul>
            <p>{come.length ? "잘못 눌렀으면 한 번 더 누르면 돼요. " : "아직 도착한 손님이 없어요. "}소리는 나지 않으니 이 화면을 가끔 봐 주세요.</p>
          </section>
        )}
        <section className="j-card">
          <h3>미리 준비할 것</h3>
          <ul className="j-ready">
            <li><span>어묵 국물</span><b>{confirmed ? `${confirmed}컵쯤` : "아직 없어요"}</b></li>
            <li className={v.result === "miss" ? "no" : ""}><span>{perk}</span><b>{v.result === "miss" ? "안 해도 돼요" : !confirmed ? "아직 없어요" : hit ? `많으면 ${confirmed}개` : `${COND[v.ev.cond].when} ${confirmed}개`}</b></li>
            <li><span>문 닫는 시간</span><b>{clock(s.plan.until)}</b></li>
          </ul>
          <p>{!over && "온다고 하는 손님이 더 늘 수 있어요. "}테이블마다 한 번씩이라 함께 온 손님이 있으면 덜 나가요.</p>
        </section>
      </div>
      <div>
        <section className="j-card">
          <h3>손님이 오면 이렇게 하세요</h3>
          <ol className="j-how">
            <li>손님이 휴대폰으로 <b>우리 가게 QR</b>(네모난 무늬)을 찍어요</li>
            <li>이 화면에 <b>손님 이름과 드릴 것</b>이 떠요</li>
            <li>드리고 나서 <b>‘드렸어요’</b>를 눌러요</li>
          </ol>
          {!over && <button type="button" className="j-btn dark big" onClick={() => setQr(true)}>{Ic.qr()} 우리 가게 QR 크게 보기</button>}
        </section>
        {over && <button type="button" className="j-btn org big" onClick={() => act.setOTab("result")}>다음: 결과 보기</button>}
        <Fold title={`신청한 손님 ${v.count}명 모두 보기`}>
          <ul className="j-plist2">
            {all.map((p) => <li key={p.id}><button type="button" onClick={() => setWho(p)} aria-label={`${p.id}님 프로필 보기`}><Face id={p.id} team={p.team} /><span>{p.id}<small>{p.team}</small></span><em className={["", "c", "ok"][p.st]}>{["신청", "온다고 함", "왔어요"][p.st]}</em></button></li>)}
          </ul>
        </Fold>
        <DemoGame />
      </div>
      <PersonDialog p={who} onClose={() => setWho(null)} />
      <Modal open={qr} onClose={() => setQr(false)} title={`${MY_SHOP.shop} QR`}>
        <div className="j-own j-qrbig">
          <Qr value={`${typeof location === "undefined" ? "" : location.origin}/app/`} size={240} label="우리 가게 QR" />
          <p>이 화면을 손님께 보여 주세요. 안 찍히면 아래 코드를 알려 주세요.</p>
          <strong>{MY_SHOP.code}</strong>
          <small>시연용 QR이라 찍으면 손님 화면이 열려요.</small>
        </div>
      </Modal>
    </div>
  );
}

/* ---------- ④ 결과 보기 ---------- */
export function ResultScreen({ web }: { web?: boolean }) {
  const { act, t } = useJd();
  const st = useMyStats();
  if (!st) return <NoEvent />;
  const { v, confirmed, visited, over, done, s } = st;
  const perkCost = s.my.promo === "discount" ? Math.round(PROFIT0.spend * s.my.discount / 100) : s.my.perkCost;
  const perkN = v.result === "hit" ? Math.min(visited, confirmed) : 0;
  const sales = visited * PROFIT0.spend;
  const kept = Math.round(sales * PROFIT0.margin);
  const benefit = visited * PROFIT0.basic + perkN * perkCost;
  const lot = v.ev.lottery && over ? Math.round(PROFIT0.spend * 0.9) : 0;
  const left = kept - benefit - lot - PROFIT0.labor;
  return (
    <div className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        <section className={`j-card j-today${done && left >= 0 ? " hit" : ""}`}>
          {!over ? (
            <><small>{t === null ? "아직 경기 전이에요" : "아직 경기 중이에요"}</small><h2>경기가 끝나면 여기에<br />오늘 남은 돈이 나와요</h2></>
          ) : !done ? (
            <><small>손님이 오고 있어요</small><strong>{visited}테이블</strong><span>다 오시면 남은 돈을 계산해 드릴게요</span></>
          ) : (
            <><small>오늘 {visited}테이블이 왔고</small><strong>{won(Math.abs(left))}</strong><span className="big">{left >= 0 ? "남았어요" : "손해예요"} <Demo>예시 계산</Demo></span><span>재료값, 드린 혜택, 늦게 연 인건비를 뺀 돈이에요</span><p className="fee">오늘 앱에 낸 돈은 <b>0원</b>이에요</p></>
          )}
          {done && <button type="button" className="j-btn org big" onClick={() => { act.setPlan({ decided: false }); act.setOTab("prep"); }}>다음 경기도 준비하기</button>}
          {!over && <button type="button" className="j-btn org big" onClick={() => act.setOTab("guests")}>지금 오실 손님 보기</button>}
        </section>
      </div>
      <div>
        {done && (
          <Fold title="어떻게 계산했나요?">
            <table className="j-tbl">
              <tbody>
                <tr><td>손님이 쓴 돈 ({visited}테이블 × 4만 원으로 어림)</td><td>{won(sales)}</td></tr>
                <tr><td>재료비 등을 빼고 남은 돈 (30%로 어림)</td><td>{won(kept)}</td></tr>
                <tr><td>드린 혜택 (국물 {visited}개{perkN > 0 && `, ${v.ev.perk} ${perkN}개`})</td><td>−{won(benefit)}</td></tr>
                {lot > 0 && <tr><td>뽑힌 한 분 할인</td><td>−{won(lot)}</td></tr>}
                <tr><td>늦게 연 인건비</td><td>−{won(PROFIT0.labor)}</td></tr>
                <tr className="sum"><td>{left >= 0 ? "남은 돈" : "손해"}</td><td>{won(left)}</td></tr>
              </tbody>
            </table>
            <p>지금은 시범 기간이라 앱 비용을 자치구와 서울시가 내는 방식으로 계획하고 있어요. 나중에 효과가 확인되면 실제로 온 테이블마다 {won(PROFIT0.fee)}씩 받을 계획이에요.</p>
          </Fold>
        )}
        <Fold title="지난 경기 기록 보기"><PastTable today={over ? { joined: v.count, confirmed, visited } : undefined} /></Fold>
        <DemoGame />
      </div>
    </div>
  );
}
