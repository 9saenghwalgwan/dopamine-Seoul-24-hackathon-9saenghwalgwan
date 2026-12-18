"use client";
/** 사장님 화면. 화면마다 ‘지금 할 일’ 하나를 크게 보여 주고, 근거와 계산은 눌러서 펼친다 */
import { useEffect, useRef, useState } from "react";
import { Qr } from "@/components/Qr";
import { FORECAST, NIGHT_SHARE } from "@/lib/data";
import {
  ARRIVE_SEC, BIZ0, CAP_MAX, CAP_MIN, COND, EVENTS, GAME_LEN, ME_ID, MY_SHOP, NO_GIFT, ODDS, ODDS_SRC, OWNER_CONDS, PAST, PROFIT0, USUALS, VISIT, clampCap, crowd, fixedOf, frameAt, giftOf, expectTables, inningText, isAlcohol, lateHours, maxPerk, moreAt, needTables, nightLeft, oddsText, oddsTip, progressOf, untilsFor, verdictOf, won, type Menu, type OwnerCond,
} from "@/lib/jd/model";
import { useJd, type MyEvent } from "@/lib/jd/store";
import { Mascot } from "./Brand";
import { CrowdCard } from "./Crowd";
import { PersonDialog, type Person } from "./Person";
import { Demo, Face, Fold, Ic, Modal, Poster } from "./parts";

/** 조건이 어떻게 됐는지 사장님께 하는 말 */
const SAY: Record<OwnerCond, { wait: string; hit: string; miss: string }> = {
  hr: { wait: "홈런 아직이에요", hit: "홈런 나왔어요!", miss: "홈런 없이 끝났어요" },
  hits10: { wait: "안타 10개 아직이에요", hit: "안타 10개 나왔어요!", miss: "안타 10개가 안 됐어요" },
  win: { wait: "아직 경기 중이에요", hit: "홈팀이 이겼어요!", miss: "홈팀이 못 이겼어요" },
  lose: { wait: "아직 경기 중이에요", hit: "홈팀이 졌어요", miss: "홈팀이 지지 않았어요" },
  sb: { wait: "도루 아직이에요", hit: "도루 나왔어요!", miss: "도루 없이 끝났어요" },
  k5: { wait: "삼진 5개 아직이에요", hit: "삼진 5개 나왔어요!", miss: "삼진 5개가 안 됐어요" },
};
const clock = (hm: string) => { const [h, m] = hm.split(":").map(Number); return `${h < 21 ? "저녁" : "밤"} ${h > 12 ? h - 12 : h}시${m ? " 반" : ""}`; };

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

/* ---------- 우리 가게 숫자 ---------- */
const man = (n: number) => `${n / 10000}만 원`;
/** 숫자 칸. 지우는 동안에는 비워 두고, 벗어나면 범위 안으로 맞춘다 */
function Num({ label, hint, value, min = 0, max, step = 100, unit = "원", onChange }: { label: string; hint?: string; value: number; min?: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  const [raw, setRaw] = useState<string | null>(null);
  return (
    <label className="j-field">{label}{hint && <small>{hint}</small>}
      <span className="j-num"><input type="number" inputMode="numeric" min={min} max={max} step={step} value={raw ?? value}
        onChange={(e) => { setRaw(e.target.value); if (e.target.value !== "") onChange(Math.min(max, Math.max(min, Math.round(+e.target.value) || 0))); }}
        onBlur={() => setRaw(null)} /><i>{unit}</i></span>
    </label>
  );
}

function ShopNumbers({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, act } = useJd();
  const b = s.biz;
  const kept = Math.round(b.margin * 10000);
  return (
    <Modal open={open} onClose={onClose} title="우리 가게 숫자">
      <div className="j-own j-nums">
        <p>대충 넣어도 괜찮아요. 이 기기에만 저장되고 손님에게는 보이지 않아요.</p>
        <h4>평소 몇 시에 닫으세요?</h4>
        <div className="j-pick three">{USUALS.map((x) => <button type="button" key={x} className={b.usual === x ? "on" : ""} aria-pressed={b.usual === x} onClick={() => act.setBiz({ usual: x })}>{clock(x)}</button>)}</div>
        <h4>늦게까지 함께 일할 직원은요?</h4>
        <div className="j-pick three">{[0, 1, 2].map((n) => <button type="button" key={n} className={b.staff === n ? "on" : ""} aria-pressed={b.staff === n} onClick={() => act.setBiz({ staff: n })}>{n ? `${n}명` : "저 혼자"}</button>)}</div>
        {b.staff > 0 ? <Num label="직원 시급" hint="2026년 최저시급은 10,320원이에요. 직원이 5명 이상인 가게는 밤 10시부터 1.5배예요" value={b.wage} min={10320} max={50000} onChange={(wage) => act.setBiz({ wage })} /> : <p>사장님이 일한 값은 계산에 넣지 않아요.</p>}
        <h4>한 테이블이 보통 얼마를 쓰나요?</h4>
        <div className="j-pick three">{[20000, 30000, 40000].map((n) => <button type="button" key={n} className={b.spend === n ? "on" : ""} aria-pressed={b.spend === n} onClick={() => act.setBiz({ spend: n })}>{man(n)}</button>)}</div>
        <Num label="직접 넣기" value={b.spend} min={1000} max={500000} step={1000} onChange={(spend) => act.setBiz({ spend })} />
        <h4>만 원어치 팔면 재료값 빼고 얼마 남나요?</h4>
        <div className="j-pick three">{[3000, 5000, 6500].map((n) => <button type="button" key={n} className={kept === n ? "on" : ""} aria-pressed={kept === n} onClick={() => act.setBiz({ margin: n / 10000 })}>{won(n)}</button>)}</div>
        <Num label="직접 넣기" hint="재료값이 4,000원이면 6,000원이에요" value={kept} min={500} max={9500} onChange={(n) => act.setBiz({ margin: n / 10000 })} />
        <h4>그 밖에</h4>
        <Num label="하룻밤 더 열 때 드는 전기·가스값" value={b.extra} max={300000} step={1000} onChange={(extra) => act.setBiz({ extra })} />
        <label className="j-field">오신 손님 모두에게 드릴 것<input value={b.basic} maxLength={14} onChange={(e) => act.setBiz({ basic: e.target.value })} onBlur={() => { if (!b.basic.trim() || isAlcohol(b.basic)) act.setBiz({ basic: BIZ0.basic }); }} /></label>
        {isAlcohol(b.basic) && <p className="j-warn">이 앱에서는 술을 혜택으로 걸 수 없어요.</p>}
        <Num label="그 재료값 (테이블마다)" value={b.basicCost} max={30000} onChange={(basicCost) => act.setBiz({ basicCost })} />
        <button type="button" className="j-btn org big" onClick={() => { act.setBiz({ saved: true, ...(!b.basic.trim() || isAlcohol(b.basic) ? { basic: BIZ0.basic } : {}) }); onClose(); }}>이 숫자로 계산하기</button>
      </div>
    </Modal>
  );
}

function ShopLine({ onEdit }: { onEdit: () => void }) {
  const { s } = useJd();
  const b = s.biz;
  return (
    <section className={`j-card j-shopline${b.saved ? "" : " new"}`}>
      <p><b>{b.saved ? "우리 가게 숫자" : "지금은 예시 가게 숫자예요"}</b><span>평소 {clock(b.usual)} 마감 · {b.staff ? `직원 ${b.staff}명` : "사장님 혼자"} · 한 테이블 {won(b.spend)} · 만 원 팔면 {won(b.margin * 10000)} 남음</span></p>
      <button type="button" className={`j-btn ${b.saved ? "ghost" : "dark"}`} onClick={onEdit}>{b.saved ? "고치기" : "우리 가게 숫자 넣기"}</button>
    </section>
  );
}

/* ---------- ① 오늘 준비 ---------- */
const VERDICT = {
  go: { t: "열어 볼 만해요", c: "v-go" },
  close: { t: "아슬아슬해요", c: "v-close" },
  rest: { t: "쉬는 게 나아요", c: "v-rest" },
} as const;

export function PrepScreen({ web }: { web?: boolean }) {
  const { s, t, guess, act } = useJd();
  const { open, until, decided } = s.plan;
  const [edit, setEdit] = useState(false);
  const b = s.biz, times = untilsFor(b.usual);
  const need = needTables(b, until), left = nightLeft(b, until, NO_GIFT, guess, false), fixed = fixedOf(b, until);
  const v = VERDICT[verdictOf(need, guess)];
  const max = Math.max(...FORECAST.predicted, ...FORECAST.actual);
  // 이벤트를 올린 채 경기가 시작되면 손님과 한 약속이라 바꿀 수 없다
  const locked = s.my.published && t !== null && t < GAME_LEN;
  return (
    <div className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        {decided ? (
          <section className="j-card j-ask">
            <small>이번 수요일 저녁 6시 30분 · 고척돔 야구 경기 <Demo>예시 일정</Demo></small>
            <h2>{open ? <>{clock(until)}까지<br />열기로 했어요</> : "이번에는 쉬기로 했어요"}</h2>
            {open && <p>{need === null ? "지금 숫자로는 팔수록 손해예요." : <><b>{need}테이블</b>부터 남아요. 예상은 {guess}테이블이에요.</>}</p>}
            {open && <button type="button" className="j-btn org big" onClick={() => act.setOTab("make")}>다음: 이벤트 걸기</button>}
            {locked ? <p className="j-note">경기가 시작돼서 지금은 바꿀 수 없어요. 손님과 한 약속이에요.</p> : <button type="button" className="j-btn ghost big" onClick={() => act.setPlan({ decided: false })}>다시 정하기</button>}
          </section>
        ) : (
          <>
            {!b.saved && <ShopLine onEdit={() => setEdit(true)} />}
            <section className="j-card j-ask">
              <small>이번 수요일 저녁 6시 30분 · 고척돔 야구 경기 <Demo>예시 일정</Demo></small>
              <h2>늦게까지 여실래요?</h2>
              <h3>몇 시까지 열까요? <small>평소 {clock(b.usual)}</small></h3>
              <div className="j-times" role="group" aria-label="닫는 시각 고르기">
                <p aria-hidden="true"><span>닫는 시각</span><span>예상 손님</span><span>본전</span></p>
                {times.map((x) => {
                  const n = needTables(b, x);
                  return <button type="button" key={x} className={until === x ? "on" : ""} aria-pressed={until === x} onClick={() => act.setPlan({ until: x, open: true })}><b>{clock(x)}</b><span>약 {expectTables(s.log, b.usual, x)}테이블</span><span>{n === null ? "안 남아요" : `${n}테이블`}</span></button>;
                })}
              </div>
              <small className="c">{s.log.length ? `우리 가게가 열어 본 ${s.log.length}번의 기록으로 예상했어요.` : <>지난 경기 날 이 골목에 온 손님으로 예상했어요. <Demo>예시 기록</Demo></>} 함께 온 손님 한 팀이 1테이블이에요.</small>
              <div className={`j-judge ${v.c}`} role="status">
                <em>{v.t}</em>
                <span>{guess}테이블쯤 올 것 같아요. 그러면</span>
                <strong>{left >= 0 ? `약 ${won(left)} 남아요` : `약 ${won(-left)} 손해예요`}</strong>
                <span>{need === null ? "한 테이블에 남는 돈이 없어요. 가게 숫자를 확인해 주세요." : `${need}테이블은 와야 본전이에요.`} 한 분도 안 오면 {fixed ? <>{won(fixed)} 손해예요.</> : "나가는 돈은 없어요."}</span>
                <small>이벤트 혜택은 아직 넣지 않았어요. 다음 화면에서 함께 계산해요.</small>
              </div>
            </section>
          </>
        )}
      </div>
      <div>
        {(b.saved || decided) && <ShopLine onEdit={() => setEdit(true)} />}
        <Fold title="남는 돈은 이렇게 계산했어요">
          <table className="j-tbl"><tbody>
            <tr><td>{guess}테이블 × {won(b.spend)}</td><td>{won(guess * b.spend)}</td></tr>
            <tr><td>재료값을 빼고 남는 돈 (만 원에 {won(b.margin * 10000)})</td><td>{won(guess * Math.round(b.spend * b.margin))}</td></tr>
            <tr><td>{b.basic} {guess}번</td><td>−{won(guess * b.basicCost)}</td></tr>
            <tr><td>{b.staff ? `인건비 (${b.staff}명 × ${lateHours(b.usual, until)}시간 × ${won(b.wage)})` : "인건비 (사장님 혼자)"}</td><td>−{won(fixed - b.extra)}</td></tr>
            {b.extra > 0 && <tr><td>전기·가스</td><td>−{won(b.extra)}</td></tr>}
            <tr className="sum"><td>{left >= 0 ? "남는 돈" : "손해"}</td><td>{won(left)}</td></tr>
          </tbody></table>
          <p>임대료처럼 쉬어도 나가는 돈은 넣지 않았어요. {!b.saved && "지금은 예시 가게 숫자라 우리 가게와 달라요."}</p>
        </Fold>
        <Fold title="손님 수는 이렇게 예상했어요">
          <p>{s.log.length ? `우리 가게가 ${s.log.length}번 열었을 때 온 손님 수를 보고 예상해요.` : "지난 경기 날 이 골목 가게에는 평균 9테이블이 왔어요."} 그때 동네에 더 있던 사람 수와 비교해, 다음에도 비슷한 비율로 온다고 보고 계산했어요.</p>
          <table className="j-tbl">
            <thead><tr><th>닫는 시각</th><th>그 직전 한 시간에 동네에 더 있을 사람</th><th>예상 손님</th></tr></thead>
            <tbody>{times.map((x) => <tr key={x} className={x === until ? "sum" : ""}><td>{clock(x)}</td><td>약 {moreAt(x).toLocaleString("ko-KR")}명</td><td>{expectTables(s.log, b.usual, x)}테이블</td></tr>)}</tbody>
          </table>
          <p>어림한 값이라 실제와 다를 수 있어요. 열어 본 날을 기록하면 우리 가게에 맞게 바뀌어요. {!s.log.length && <Demo>예시 기록</Demo>}</p>
        </Fold>
        <Fold title="그날 이웃 가게는 몇 시까지 여나">
          <ul className="j-near">{[...EVENTS].sort((x, y) => y.until.localeCompare(x.until)).map((e) => <li key={e.id}><b>{e.shop}</b><span>{COND[e.cond].when} {e.perk}</span><em>{clock(e.until)}</em></li>)}</ul>
          <p>겹치지 않는 조건을 걸면 손님이 골라 오기 좋아요. <Demo>모두 예시 · 참여 전</Demo></p>
        </Fold>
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
      {!decided && (
        <div className="j-cta j-decide">
          <p className={v.c}>{v.t} · {guess}테이블이면 약 {left >= 0 ? `${won(left)} 남아요` : `${won(-left)} 손해`}</p>
          <div>
            <button type="button" className="j-btn org big" onClick={() => act.setPlan({ decided: true, open: true })}>{clock(until)}까지 열기</button>
            <button type="button" className="j-btn ghost big" onClick={() => { act.takeDown(); act.setPlan({ decided: true, open: false }); }}>이번엔 쉬기</button>
          </div>
          <small>{s.my.published ? "쉬기를 누르면 걸어 둔 이벤트도 내려가요" : "나중에 다시 바꿀 수 있어요"}</small>
        </div>
      )}
      <ShopNumbers open={edit} onClose={() => setEdit(false)} />
    </div>
  );
}

/** 우리 가게가 열어 본 날. 예상과 실제를 나란히 본다 */
function MyNights() {
  const { s } = useJd();
  if (!s.log.length) return null;
  return (
    <>
      <h4>우리 가게 기록</h4>
      <table className="j-tbl">
        <thead><tr><th>이벤트</th><th>예상</th><th>실제</th><th>남은 돈</th></tr></thead>
        <tbody>{s.log.map((n) => <tr key={n.id}><td>{n.what}</td><td>{n.guess}</td><td>{n.visited}</td><td>{won(n.left)}</td></tr>)}</tbody>
      </table>
      <h4>이 골목 기록</h4>
    </>
  );
}

function PastTable({ today }: { today?: { joined: number; confirmed: number; visited: number } }) {
  return (
    <>
      <MyNights />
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
const LINES = ["경기 끝나도 불 켜 둘게요", "한 방 나오면 저희 집입니다", "이기고 오세요, 불 켜 둘게요", "뛰는 만큼 배고프잖아요"];
type Draft = Pick<MyEvent, "cond" | "promo" | "perkLabel" | "perkCost" | "discount" | "lottery">;
const perkOf = (m: Draft) => (m.promo === "discount" ? `음식값 ${m.discount}% 할인` : m.perkLabel || "서비스 메뉴");

/** 새 메뉴 넣기 */
function AddMenu({ onAdd }: { onAdd: (m: Menu) => void }) {
  const { s } = useJd();
  const [name, setName] = useState(""), [cost, setCost] = useState(2000);
  const bad = isAlcohol(name), dup = s.biz.menu.some((x) => x.name === name.trim());
  return (
    <div className="j-addmenu">
      <label className="j-field">메뉴 이름<input value={name} maxLength={14} placeholder="예: 김밥 한 줄" onChange={(e) => setName(e.target.value)} /></label>
      <Num label="드는 재료값 (한 테이블)" hint="파는 값이 아니라 재료값이에요" value={cost} max={100000} onChange={setCost} />
      {bad && <p className="j-warn">이 앱에서는 술을 혜택으로 걸 수 없어요.</p>}
      {dup && <p className="j-warn">이미 있는 메뉴예요.</p>}
      <button type="button" className="j-btn dark big" disabled={!name.trim() || bad || dup} onClick={() => { onAdd({ name: name.trim(), cost }); setName(""); }}>이 메뉴 넣기</button>
    </div>
  );
}

/** 손님께 알리기: 문구 복사와 포스터 인쇄 */
function Share({ when, perk, cap }: { when: string; perk: string; cap: number }) {
  const { s } = useJd();
  const [done, setDone] = useState(false);
  const url = `${typeof location === "undefined" ? "" : location.origin}/app/`;
  const text = `[${MY_SHOP.shop}] 이번 수요일 야구 경기 날, ${clock(s.plan.until)}까지 문 열어요.\n${when} ${perk}! 먼저 신청한 ${cap}명까지예요.${s.my.lottery ? "\n오신 분 중 한 분은 음식값 90% 할인(최대 5만 원)." : ""}\n오시기만 해도 ${s.biz.basic} 드려요.\n신청: ${url}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { return; }
    setDone(true);
    setTimeout(() => setDone(false), 2500);
  };
  return (
    <>
      <section className="j-card j-share">
        <h3>손님께 알리기</h3>
        <p className="j-sharetxt">{text}</p>
        <button type="button" className="j-btn dark big" onClick={copy}>{done ? "✓ 복사했어요. 붙여넣어 보내세요" : "문구 복사하기"}</button>
        <button type="button" className="j-btn ghost big" onClick={() => window.print()}>가게에 붙일 포스터 인쇄하기</button>
        <p>단골 단체방이나 가게 SNS에 붙여넣으면 돼요.</p>
      </section>
      <div className="j-print" aria-hidden="true">
        <Poster p="me" w={440} line={s.my.line} cond={s.my.cond} />
        <b>{when} {perk}</b>
        <span>먼저 신청한 {cap}명까지 · {clock(s.plan.until)}까지 영업</span>
        <Qr value={url} size={130} label="신청 QR" />
        <span>휴대폰으로 찍고 신청하세요</span>
      </div>
    </>
  );
}

export function MakeScreen({ web }: { web?: boolean }) {
  const { s, t, guess, act } = useJd();
  const m = s.my, b = s.biz, until = s.plan.until;
  const [ask, setAsk] = useState(false), [edit, setEdit] = useState(false), [add, setAdd] = useState(false);
  // 추천을 고르면 인원과 확인만, 직접 만들면 언제·무엇을까지 차례로 보여 준다
  const [own, setOwn] = useState(false);
  // 1 고르기, 2 언제, 3 무엇을, 4 몇 명, 5 확인
  const [step, setStep] = useState(1);
  const steps = useRef<HTMLDivElement>(null), moved = useRef<number | null>(null);
  const go = (n: number) => { moved.current = n; setStep((x) => Math.max(x, n)); };
  useEffect(() => {
    if (moved.current === null) return;
    const to = moved.current;
    moved.current = null;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    steps.current?.querySelector(`[data-step="${to}"]`)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }, [step, own]);

  const perk = perkOf(m), gift = giftOf(b, m), cap = clampCap(m.cap), when = COND[m.cond].when;
  const fixed = fixedOf(b, until), need = needTables(b, until, gift), needMiss = needTables(b, until, { ...gift, perk: 0 });
  const per = Math.round(b.spend * b.margin) - b.basicCost - gift.perk;
  const tables = Math.min(guess, cap);
  const leftOf = (d: Draft, hit: boolean, till = until) => nightLeft(b, till, giftOf(b, d), tables, hit);
  const avgOf = (d: Draft, till = until) => Math.round((ODDS[d.cond] * leftOf(d, true, till) + (1 - ODDS[d.cond]) * leftOf(d, false, till)) / 100) * 100;
  const room = maxPerk(b, until, gift.lottery, tables);
  const locked = t !== null && t <= GAME_LEN + ARRIVE_SEC;

  // 우리 메뉴에서 고른 추천. 가장 싼 것은 자주, 남는 돈 안에서 가장 큰 것은 홈런에
  const menu = [...b.menu].sort((x, y) => x.cost - y.cost);
  const small = menu[0], big = menu.filter((x) => x.cost <= maxPerk(b, until, 0, tables)).at(-1) ?? small;
  const picks: { title: string; icon: string; d: Draft }[] = [
    { title: "작은 선물을 자주", icon: "🎈", d: { cond: "k5", promo: "service", perkLabel: small.name, perkCost: small.cost, discount: m.discount, lottery: false } },
    { title: "다 같이 기다리는 홈런", icon: "⚾️", d: { cond: "hr", promo: "service", perkLabel: big.name, perkCost: big.cost, discount: m.discount, lottery: false } },
    { title: "이기는 날 크게", icon: "🎁", d: { cond: "win", promo: "discount", perkLabel: m.perkLabel, perkCost: m.perkCost, discount: 10, lottery: false } },
  ];
  // 추첨은 손님 수와 관계없이 나가는 돈이라, 예상대로 왔을 때 남는 경우에만 함께 권한다
  if (leftOf({ ...picks[2].d, lottery: true }, true) >= 0) picks[2].d.lottery = true;
  const same = (d: Draft) => m.cond === d.cond && m.promo === d.promo && m.lottery === d.lottery && (d.promo === "discount" ? m.discount === d.discount : m.perkLabel === d.perkLabel && m.perkCost === d.perkCost);

  // 예상대로 와도 손해면, 바꾸면 얼마나 나아지는지 함께 보여 준다
  const now = avgOf(m), risky = need === null || tables < need;
  const earlier = untilsFor(b.usual).filter((x) => x < until).at(-1);
  const cheaper = m.promo === "service" ? menu.filter((x) => x.cost < m.perkCost).at(-1) : undefined;
  const fixes = [
    m.lottery && { t: "추첨 빼기", up: avgOf({ ...m, lottery: false }) - now, f: () => act.setMy({ lottery: false }) },
    m.promo === "discount" && m.discount > 5 && { t: `할인을 ${m.discount - 5}%로`, up: avgOf({ ...m, discount: m.discount - 5 }) - now, f: () => act.setMy({ discount: m.discount - 5 }) },
    cheaper && { t: `${cheaper.name}로 바꾸기`, up: avgOf({ ...m, perkLabel: cheaper.name, perkCost: cheaper.cost }) - now, f: () => act.setMy({ perkLabel: cheaper.name, perkCost: cheaper.cost }) },
    earlier && fixed > fixedOf(b, earlier) && { t: `${clock(earlier)}까지만 열기`, up: avgOf(m, earlier) - now, f: () => act.setPlan({ until: earlier }) },
  ].filter((x): x is { t: string; up: number; f: () => void } => !!x && x.up > 0).sort((x, y) => y.up - x.up);

  const sum = <div className="j-sum"><Poster p="me" w={104} line={m.line} cond={m.cond} /><p><b>{when}<br />{perk}</b>{m.lottery && <span>한 분 뽑아 90% 할인</span>}<span>먼저 신청한 {cap}명까지</span><span>{clock(until)}까지 영업</span></p></div>;

  if (m.published) {
    return (
      <div className={`j-own${web ? " j-cols" : ""}`}>
        <div>
          <section className="j-card j-ask ok">
            <h2>이벤트가 걸려 있어요</h2>
            {sum}
            <button type="button" className="j-btn org big" onClick={() => act.setOTab("guests")}>다음: 손님 확인</button>
            {locked
              ? <p className="j-note">경기가 시작돼서 지금은 바꿀 수 없어요. 손님과 한 약속이에요.</p>
              : <div className="j-pick two"><button type="button" onClick={() => { setOwn(true); setStep(5); act.setMy({ published: false }); }}>고치기</button><button type="button" onClick={() => setAsk(true)}>내리기</button></div>}
          </section>
        </div>
        <div><Share when={when} perk={perk} cap={cap} /></div>
        <Modal open={ask} onClose={() => setAsk(false)} title="이벤트를 내릴까요?">
          <div className="j-own"><p>손님 지도에서 사라져요. 나중에 다시 올릴 수 있어요.</p>
            <button type="button" className="j-btn hot big" onClick={() => { act.takeDown(); setAsk(false); setOwn(false); setStep(1); }}>이벤트 내리기</button>
            <button type="button" className="j-btn ghost big" onClick={() => setAsk(false)}>그대로 두기</button></div>
        </Modal>
      </div>
    );
  }
  if (s.plan.decided && !s.plan.open) {
    return <div className="j-own"><div className="j-empty"><Mascot mood="off" size={110} /><b>이번에는 쉬기로 했어요</b><span>문을 열기로 하면 이벤트를 걸 수 있어요.</span><button type="button" className="j-btn org big" onClick={() => { act.setPlan({ decided: false }); act.setOTab("prep"); }}>다시 정하러 가기</button></div></div>;
  }
  return (
    <div ref={steps} className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        <section className="j-card">
          <h3><i className="n">1</i>무엇을 걸까요?</h3>
          <p>남는 돈은 {clock(until)}까지 열고 {tables}테이블이 온 날로 계산했어요. <Demo>{b.saved ? "우리 가게 숫자" : "예시 가게 숫자"}</Demo></p>
          <div className="j-presets">
            {s.my.made && step === 1 && (
              <button type="button" onClick={() => { setOwn(true); go(5); }}><i aria-hidden="true">🔁</i><span><small>지난번 그대로</small><b>{when}<br />{perk}</b></span><em>고르기</em></button>
            )}
            {picks.map((p) => {
              const on = step > 1 && !own && same(p.d), l = leftOf(p.d, true);
              return (
                <button type="button" key={p.title} className={on ? "on" : ""} aria-pressed={on} onClick={() => { act.setMy(p.d); setOwn(false); go(4); }}>
                  <i aria-hidden="true">{p.icon}</i>
                  <span><small>{p.title}</small><b>{COND[p.d.cond].when}<br />{perkOf(p.d)}</b><small>{oddsText(p.d.cond)} 이뤄져요{p.d.lottery ? " · 한 분 뽑아 90% 할인" : ""}</small><small className={l < 0 ? "bad" : "good"}>이뤄진 날 {l < 0 ? `${won(-l)} 손해` : `${won(l)} 남아요`}</small></span>
                  <em>{on ? "✓ 골랐어요" : "고르기"}</em>
                </button>
              );
            })}
            <button type="button" className={own ? "on" : ""} aria-pressed={own} onClick={() => { setOwn(true); go(2); }}><i aria-hidden="true">✏️</i><span><b>내가 직접 만들기</b><small>조건과 혜택을 하나씩 골라요</small></span><em>{own ? "✓ 골랐어요" : "고르기"}</em></button>
          </div>
        </section>
        {own && step > 1 && <section className="j-card j-rise" data-step="2">
          <h3><i className="n">2</i>언제 드릴까요?</h3>
          <div className="j-odds">
            {[...OWNER_CONDS].sort((x, y) => ODDS[y] - ODDS[x]).map((c) => (
              <button type="button" key={c} className={m.cond === c ? "on" : ""} aria-pressed={m.cond === c} onClick={() => act.setMy({ cond: c })}>
                <b>{COND[c].when}</b><small>{oddsText(c)}</small><i aria-hidden="true"><u style={{ width: `${ODDS[c] * 100}%` }} /></i>
              </button>
            ))}
          </div>
          <p>{oddsTip(m.cond)}</p>
          <small className="j-srcl">{ODDS_SRC}. 상대 팀과 선발 투수에 따라 달라져요.</small>
          {step === 2 && <button type="button" className="j-btn org big" onClick={() => go(3)}>{COND[m.cond].when} 드릴게요</button>}
        </section>}
        {own && step > 2 && <section className="j-card j-rise" data-step="3">
          <h3><i className="n">3</i>무엇을 드릴까요?</h3>
          <div className="j-pick two">
            <button type="button" className={m.promo === "service" ? "on" : ""} aria-pressed={m.promo === "service"} onClick={() => act.setMy(m.perkLabel ? { promo: "service" } : { promo: "service", perkLabel: small.name, perkCost: small.cost })}>메뉴를 드려요</button>
            <button type="button" className={m.promo === "discount" ? "on" : ""} aria-pressed={m.promo === "discount"} onClick={() => act.setMy({ promo: "discount" })}>깎아 드려요</button>
          </div>
          <p className="j-room">{tables}테이블이 오면 한 테이블에 <b>{won(room)}</b>까지 드려도 남아요.</p>
          {m.promo === "service" ? (
            <>
              <ul className="j-menu">
                {menu.map((x) => {
                  const on = m.perkLabel === x.name;
                  return (
                    <li key={x.name}>
                      <button type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => act.setMy({ perkLabel: x.name, perkCost: x.cost })}><b>{x.name}</b><small>재료값 {won(x.cost)}{x.cost > room && " · 손해일 수 있어요"}</small></button>
                      {b.menu.length > 1 && !on && <button type="button" className="del" aria-label={`${x.name} 지우기`} onClick={() => act.setBiz({ menu: b.menu.filter((y) => y.name !== x.name) })}>지우기</button>}
                    </li>
                  );
                })}
              </ul>
              {b.menu.length < 8 && (add ? <AddMenu onAdd={(x) => { act.setBiz({ menu: [...b.menu, x] }); act.setMy({ perkLabel: x.name, perkCost: x.cost }); setAdd(false); }} /> : <button type="button" className="j-btn ghost big" onClick={() => setAdd(true)}>+ 우리 메뉴 넣기</button>)}
            </>
          ) : (
            <div className="j-pick three">{[5, 10, 15, 20, 25, 30].map((d) => <button type="button" key={d} className={m.discount === d ? "on" : ""} aria-pressed={m.discount === d} onClick={() => act.setMy({ discount: d })}>{d}%<small>약 {won(b.spend * d / 100)}</small></button>)}</div>
          )}
          <label className="j-check"><input type="checkbox" checked={m.lottery} onChange={(e) => act.setMy({ lottery: e.target.checked })} /> <span>한 분을 뽑아 크게 깎아 드리기<small>음식값 90% 할인, 최대 5만 원. 약 {won(giftOf(b, { ...m, lottery: true }).lottery)}이 나가요</small></span></label>
          {step === 3 && <button type="button" className="j-btn org big" onClick={() => go(4)}>{perk}, 이걸로 할게요</button>}
        </section>}
        {step > 3 && <section className="j-card j-rise" data-step="4">
          <h3><i className="n">{own ? 4 : 2}</i>몇 명까지 받을까요?</h3>
          <div className="j-step">
            <button type="button" aria-label="5명 줄이기" disabled={cap <= CAP_MIN} onClick={() => act.setMy({ cap: clampCap(cap - 5) })}>−</button>
            <output aria-live="polite">{cap}명</output>
            <button type="button" aria-label="5명 늘리기" disabled={cap >= CAP_MAX} onClick={() => act.setMy({ cap: clampCap(cap + 5) })}>+</button>
          </div>
          <p>이만큼 신청하면 저절로 마감돼요. 모두 따로 와도 {perk}에 드는 돈은 <b>{won(cap * gift.perk)}</b>을 넘지 않아요.</p>
          {step === 4 && <button type="button" className="j-btn org big" onClick={() => go(5)}>{cap}명까지 받을게요</button>}
        </section>}
      </div>
      {step > 4 && <><div className="j-rise" data-step="5">
        <section className="j-card">
          <h3><i className="n">{own ? 5 : 3}</i>확인하고 올리기</h3>
          {sum}
          <table className="j-tbl j-nightly">
            <thead><tr><th>{tables}테이블이 오면</th><th>남는 돈</th></tr></thead>
            <tbody>
              <tr><td>{SAY[m.cond].hit.replace("!", "")}<small>{oddsText(m.cond)}</small></td><td className={leftOf(m, true) < 0 ? "bad" : ""}>{won(leftOf(m, true))}</td></tr>
              <tr><td>{SAY[m.cond].miss}</td><td className={leftOf(m, false) < 0 ? "bad" : ""}>{won(leftOf(m, false))}</td></tr>
              <tr className="sum"><td>여러 번 열면 하루 평균</td><td className={now < 0 ? "bad" : ""}>약 {won(now)}</td></tr>
            </tbody>
          </table>
          {risky && (
            <div className="j-fix" role="status">
              <b>{need === null ? "지금 혜택이면 팔수록 손해예요" : `이뤄진 날은 ${need}테이블이 와야 본전이에요`}</b>
              {fixes.length > 0 && <><span>이렇게 바꾸면 하루 평균이 나아져요</span>{fixes.slice(0, 3).map((f) => <button type="button" key={f.t} onClick={f.f}><span>{f.t}</span><em>약 +{won(f.up)}</em></button>)}</>}
            </div>
          )}
          <ul className="j-money">
            {need !== null && <li><b>{need}테이블부터 남아요</b>{needMiss !== null && needMiss < need && <span>{perk} 안 나가는 날은 {needMiss}테이블부터 남아요</span>}<span>{fixed ? `한 분도 안 오면 ${won(fixed)}이 나가요` : "한 분도 안 오면 나가는 돈은 없어요"}</span></li>}
            <li><b>내가 드리는 것</b><span>오신 테이블마다 {b.basic} <i>(약 {won(b.basicCost)})</i></span><span>{when} {perk}도 <i>(약 {won(gift.perk)})</i></span>{m.lottery && <span>뽑힌 한 분께 90% 할인 (약 {won(gift.lottery)})</span>}</li>
            <li><b>앱에 내는 돈 0원</b><span>카드 등록도 없어요</span><span>나중에는 실제로 온 테이블마다 {won(PROFIT0.fee)}을 받을 계획이에요</span></li>
          </ul>
          {!own && <button type="button" className="j-btn ghost big" onClick={() => { setOwn(true); moved.current = 2; }}>조건과 혜택 바꾸기</button>}
        </section>
        <ShopLine onEdit={() => setEdit(true)} />
        <Fold title="포스터에 넣을 한마디 바꾸기">
          <label className="j-field">한마디<input value={m.line} maxLength={16} onChange={(e) => act.setMy({ line: e.target.value })} /></label>
          <div className="j-pick">{LINES.map((l) => <button type="button" key={l} className={m.line === l ? "on" : ""} aria-pressed={m.line === l} onClick={() => act.setMy({ line: l })}>{l}</button>)}</div>
        </Fold>
        <Fold title="계산에 쓴 숫자 보기">
          <p>{when} 한 테이블에 <b>{won(per)}</b>이 남아요. 늦게 여는 값은 {won(fixed)}이에요.</p>
          <p>예상 손님 수는 앱이 어림한 값이에요. ‘오늘 준비’에서 어떻게 예상했는지 볼 수 있어요. 손님이 올지는 열어 봐야 알 수 있어서, 예상보다 적게 올 수도 있어요.</p>
          <small className="j-srcl">처음 들어 있는 한 테이블 4만 원은 고척1동 밤 결제 1건 평균(OA-22175), 시급은 2026 최저시급이에요. 만 원에 3,000원 남는 것과 메뉴 재료값은 가정이에요.</small>
        </Fold>
      </div>
      <div className="j-cta">
        <button type="button" className="j-btn org big" onClick={() => act.setMy({ published: true, made: true, cap })}>이 이벤트 올리기</button>
        <small><b>{when} {perk} · {cap}명까지</b><br />경기 전까지 고치거나 내릴 수 있어요</small>
      </div>
      </>}
      <ShopNumbers open={edit} onClose={() => setEdit(false)} />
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
            <p>{hit ? <>온다고 한 손님이 도착하면 테이블마다 <em>{perk}</em>도 드리세요</> : v.result === "miss" ? <>오신 손님께 <em>{s.biz.basic}</em>만 드리면 돼요</> : <>{COND[v.ev.cond].when} {perk}도 드려요{num.bar && t !== null && <small>{num.text}</small>}</>}</p>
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
                    <div><b>{p.id}님</b><span>{s.biz.basic}{p.perk && <><br />+ {perk}</>}{p.win && <><br />+ 뽑혔어요! 음식값 90% 할인 (최대 5만 원)</>}</span></div>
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
            <li><span>{s.biz.basic}</span><b>{confirmed ? `${confirmed}번쯤` : "아직 없어요"}</b></li>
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
  const { act, t, guess } = useJd();
  const st = useMyStats();
  if (!st) return <NoEvent />;
  const { v, confirmed, visited, over, done, s } = st;
  const b = s.biz, gift = giftOf(b, s.my), fixed = fixedOf(b, s.plan.until);
  const perkN = v.result === "hit" ? Math.min(visited, confirmed) : 0;
  const sales = visited * b.spend;
  const kept = Math.round(sales * b.margin);
  const benefit = visited * b.basicCost + perkN * gift.perk;
  const lot = v.ev.lottery && over && visited > 0 ? gift.lottery : 0;
  const left = kept - benefit - lot - fixed;
  const logged = s.log.find((x) => x.id === s.startedAt), thought = logged?.guess ?? guess;
  return (
    <div className={`j-own${web ? " j-cols" : ""}`}>
      <div>
        <section className={`j-card j-today${done && left >= 0 ? " hit" : ""}`}>
          {!over ? (
            <><small>{t === null ? "아직 경기 전이에요" : "아직 경기 중이에요"}</small><h2>경기가 끝나면 여기에<br />오늘 남은 돈이 나와요</h2></>
          ) : !done ? (
            <><small>손님이 오고 있어요</small><strong>{visited}테이블</strong><span>다 오시면 남은 돈을 계산해 드릴게요</span></>
          ) : (
            <><small>오늘 {visited}테이블이 왔고</small><strong>{won(Math.abs(left))}</strong><span className="big">{left >= 0 ? "남았어요" : "손해예요"} <Demo>{b.saved ? "우리 가게 숫자" : "예시 계산"}</Demo></span><span>예상은 {thought}테이블이었어요. {visited < thought ? "기록해 두면 다음 예상에 반영돼요." : "예상만큼 왔어요."}</span><span>재료값, 드린 혜택, 늦게 연 인건비를 뺀 돈이에요</span><p className="fee">오늘 앱에 낸 돈은 <b>0원</b>이에요</p></>
          )}
          {done && <button type="button" className="j-btn org big" onClick={() => { act.logNight({ what: `${COND[s.my.cond].when} ${v.ev.perk}`, joined: v.count, guess: thought, visited, left, usual: b.usual, until: s.plan.until }); act.setPlan({ decided: false }); act.setOTab("prep"); }}>기록하고 다음 경기 준비하기</button>}
          {!over && <button type="button" className="j-btn org big" onClick={() => act.setOTab("guests")}>지금 오실 손님 보기</button>}
        </section>
      </div>
      <div>
        {done && (
          <Fold title="어떻게 계산했나요?">
            <table className="j-tbl">
              <tbody>
                <tr><td>손님이 쓴 돈 ({visited}테이블 × {won(b.spend)}으로 어림)</td><td>{won(sales)}</td></tr>
                <tr><td>재료비 등을 빼고 남은 돈 (만 원에 {won(b.margin * 10000)})</td><td>{won(kept)}</td></tr>
                <tr><td>드린 혜택 ({b.basic} {visited}번{perkN > 0 && `, ${v.ev.perk} ${perkN}번`})</td><td>−{won(benefit)}</td></tr>
                {lot > 0 && <tr><td>뽑힌 한 분 할인</td><td>−{won(lot)}</td></tr>}
                <tr><td>늦게 연 인건비{b.extra > 0 && "와 전기·가스"}</td><td>−{won(fixed)}</td></tr>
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
