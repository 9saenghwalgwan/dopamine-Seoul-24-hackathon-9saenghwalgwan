"use client";
import { useState } from "react";
import { SOURCES } from "@/lib/data";
import { CrowdTip } from "./Crowd";
import {
  ARRIVE_SEC, AWAY, CATS, COND, CONFIRM_SEC, DEADLINE, FEW, GAME_LEN, HOME, ME_ID, TEAMS, clockAt, crowd, frameAt, inningText, playsUntil, progressOf, sceneFor, scenesUntil, type Cat, type Cond,
} from "@/lib/jd/model";
import { mapKind } from "@/lib/jd/mapEngine";
import { useJd, type EvView, type Stage } from "@/lib/jd/store";
import { Avatar, Demo, Face, Ic, Modal, Poster, Thumb } from "./parts";

export const STAGE: Record<Stage, string> = {
  open: "선착순 응모 중",
  full: "정원이 차서 마감",
  closed: "응모 마감 (1회말 종료)",
  waiting: "응모 완료 · 조건 기다리는 중",
  confirm: "조건 달성! 방문 확정하세요",
  confirmed: "방문 확정 · 경기 뒤 QR 인증",
  late: "조건 미달 · 방문하면 기본 혜택",
  arrive: "가게에서 QR 인증하세요",
  visited: "방문 인증 완료",
  noshow: "확정 후 미방문 · 단골 온도 −2.0",
  ended: "이벤트 종료",
};
const MISSED = "조건 혜택은 놓쳤어요 · 기본 혜택만";
const tone = (st: Stage) => (st === "confirm" || st === "arrive" ? "hot" : st === "visited" ? "ok" : st === "noshow" || st === "full" || st === "closed" || st === "ended" ? "off" : "");

export function StageTag({ v }: { v: EvView }) {
  if (v.stage === "open") return <span className={`j-tag${v.seats <= FEW ? " hot" : ""}`}>응모 선착순 · {v.seats <= FEW ? `${v.seats}자리뿐!` : `${v.seats}자리 남음`}</span>;
  if (v.missed && v.stage === "late") return <span className="j-tag off">{MISSED}</span>;
  const extra = v.stage === "confirm" || v.stage === "arrive" ? ` · ${v.left}초` : "";
  return <span className={`j-tag ${tone(v.stage)}`}>{v.stage === "waiting" ? `응모 완료 · ${COND[v.ev.cond].when} 알림` : STAGE[v.stage] + extra}</span>;
}

/** 조건 진행도. 하나씩 쌓이는 조건은 막대로, 한 번에 이뤄지는 조건은 글로 보여 준다. */
export function CondProgress({ cond, missed }: { cond: Cond; missed?: boolean }) {
  const { t } = useJd();
  const p = progressOf(cond, t);
  return (
    <div className={`j-prog${missed ? " missed" : p.now >= p.goal ? " done" : ""}`}>
      <span>{p.text}{missed && " 하지만 방문 확정 시간이 지났어요"}</span>
      {p.bar && !missed && <i role="progressbar" aria-label={p.text} aria-valuemin={0} aria-valuemax={p.goal} aria-valuenow={p.now}><b style={{ width: `${p.now / p.goal * 100}%` }} /></i>}
    </div>
  );
}

/** 조건이 이뤄졌는데 확정하지 않아 혜택을 놓쳤을 때, 무엇을 놓쳤고 무엇이 남았는지 알린다 */
function MissedNote({ v }: { v: EvView }) {
  if (!v.missed || (v.stage !== "late" && v.stage !== "arrive" && v.stage !== "ended")) return null;
  return <div className="j-note bad">방문 확정 시간(경기 뒤 30분)이 지나 조건 혜택({v.ev.perk})은 받을 수 없어요.{v.stage !== "ended" && <> 경기 뒤 1시간 안에 가면 기본 혜택({v.ev.basic})은 받아요.</>}</div>;
}

/* ---------- 이벤트 카드 ---------- */
export function EventCard({ v, onOpen, web, selected }: { v: EvView; onOpen: () => void; web?: boolean; selected?: boolean }) {
  const { s } = useJd();
  return (
    <button type="button" className={`j-ecard${web ? " web" : ""}${selected ? " sel" : ""}`} onClick={onOpen}>
      <Thumb p={v.ev.poster} w={web ? 56 : 52} line={v.ev.id === "me" ? s.my.line : undefined} cond={v.ev.cond} />
      <div className="txt">
        <b>{v.ev.shop}{v.ev.id === "me" && <small className="j-mine-shop"> 내 가게</small>}</b>
        <div className="d">⚾ {COND[v.ev.cond].when} {v.ev.perk}<br />{v.ev.until}까지 영업 · 응모 {v.count}/{v.ev.cap}명</div>
        <StageTag v={v} />
        {v.ev.lottery && !v.visited && <div className="j-lot">🎁 추가 추첨 {v.ev.lottery.winners}명 · {v.ev.lottery.short}</div>}
        {v.mine && !v.visited && <CondProgress cond={v.ev.cond} missed={v.missed} />}
      </div>
    </button>
  );
}

/* ---------- 이벤트 상세 ---------- */
export function EventDetail({ v, web, onClose }: { v: EvView | null; web?: boolean; onClose: () => void }) {
  const { s, t, left, act } = useJd();
  const [scan, setScan] = useState(false);
  if (!v) return null;
  const others = crowd(v.ev.id, Math.min(12, v.count - (v.mine ? 1 : 0)));
  const ppl = v.mine ? [{ id: ME_ID, team: s.team }, ...others] : others;
  // 휴대폰에서는 포스터 옆이 좁아 아래에 넓게 펼친다
  const facts = (
    <dl className="j-facts">
      <dt>기본 혜택</dt><dd>{v.ev.basic} (방문 인증하면 항상)</dd>
      <dt>받는 법</dt><dd><b>주문한 테이블마다 1번.</b> 일행 중 한 명만 응모해도 돼요</dd>
      <dt>가격</dt><dd>{v.ev.menu} <Demo>예시 가격</Demo></dd>
      {v.ev.lottery && <><dt>추가 추첨</dt><dd>{v.ev.lottery.label}. 조건과 관계없이 뽑고, 방문 인증하면 결과가 보여요</dd></>}
      <dt>영업</dt><dd>{v.ev.until}까지 연장 영업 · 돔에서 도보 약 {v.ev.walk}분</dd>
      <dt>응모</dt><dd>{v.count}/{v.ev.cap}명 · 선착순, 늦어도 1회말 종료에 응모 마감</dd>
    </dl>
  );
  return (
    <Modal open onClose={onClose} title={v.ev.shop} wide={web}>
      <div className="j-detail">
        <div className="j-dposter"><Poster p={v.ev.poster} w={web ? 150 : 120} line={v.ev.id === "me" ? s.my.line : undefined} cond={v.ev.cond} /></div>
        <div className="j-dinfo">
          <StageTag v={v} />
          <h3>⚾ {COND[v.ev.cond].label}<br /><em>{v.ev.perk}</em>{v.ev.perkMore && <small> ({v.ev.perkMore})</small>}</h3>
          <CondProgress cond={v.ev.cond} missed={v.missed} />
          {v.ev.say && <p className="j-say">“{v.ev.say}”</p>}
          {web && facts}
        </div>
      </div>
      {!web && facts}
      <MissedNote v={v} />
      <Action v={v} web={web} left={left} onScan={() => setScan(true)} />
      {v.stage === "visited" && <Benefits v={v} />}
      <div className="j-sec">
        <b>함께 응모한 사람 <small>공개: 아이디·응원 팀만</small></b>
        <div className="j-faces">{ppl.slice(0, 10).map((p, i) => <span key={i} className="j-person"><Face id={p.id} team={p.team} /><span>{p.id}<small>{p.team}</small></span></span>)}</div>
        {v.count > 10 && <small className="j-muted">외 {v.count - 10}명 <Demo /></small>}
      </div>
      <ul className="j-rules">
        <li>이벤트 조건은 <b>홈팀({HOME})</b> 기준이에요. 다른 팀을 응원해도 똑같이 참여할 수 있어요.</li>
        <li>가게 좌석에 맞춰 <b>선착순 {v.ev.cap}명</b>까지 받아요. 자리가 차면 바로 마감되고, 남아 있어도 <b>1회말 종료</b>에 마감돼요. 같은 이벤트에는 한 번만 응모할 수 있어요.</li>
        <li>여러 곳에 응모해도 <b>방문 확정은 실제로 갈 곳만</b> 누르세요. 확정하지 않은 응모는 패널티가 없어요.</li>
        <li>조건이 이뤄지면 <b>경기가 끝나고 30분</b>(시연 {CONFIRM_SEC}초)까지 확정할 수 있어요. 그 안에 확정하면 조건 혜택 대상이에요. 경기 뒤 <b>1시간 안</b>(시연 {ARRIVE_SEC / 60}분)에 가게 QR로 인증해요.</li>
        <li>확정하고 오지 않으면 단골 온도가 2.0도 내려가요.</li>
      </ul>
      {t === null && <p className="j-muted">경기가 아직 시작하지 않았어요. ‘내 이벤트’에서 가상 경기를 시작할 수 있어요.</p>}
      <QrDialog open={scan} v={v} web={web} onClose={() => setScan(false)} />
    </Modal>
  );
}

function Action({ v, web, left, onScan }: { v: EvView; web?: boolean; left: number; onScan: () => void }) {
  const { act, s, t, perTicket } = useJd();
  switch (v.stage) {
    case "open":
      return left > 0
        ? <button type="button" className="j-btn big" onClick={() => act.join(v.ev.id)}>{Ic.ticket()} 응모하기 (응모권 1장 사용, 남은 {left}장)</button>
        : <div className="j-note">응모권을 다 썼어요. {s.tickets.length ? `표를 더 등록하면 1장당 응모권 ${perTicket}장을 더 받아요.` : `직관 티켓을 등록하면 기본 1장 대신 표 1장당 ${perTicket}장이 돼요.`}</div>;
    case "full": return <div className="j-note">선착순 {v.ev.cap}명이 모두 찼어요. 자리가 남은 다른 가게를 골라 보세요.</div>;
    case "closed": return <div className="j-note">1회말이 끝나 응모가 마감됐어요.</div>;
    case "waiting":
    case "late":
      return <button type="button" className="j-btn big ghost" onClick={() => act.confirm(v.ev.id)}>{v.stage === "late" ? "기본 혜택 받으러 갈게요 · 방문 확정" : "이 가게로 갈게요 · 방문 확정"}</button>;
    case "confirm":
      return <button type="button" className="j-btn big hot" onClick={() => act.confirm(v.ev.id)}>조건 달성! 지금 방문 확정 ({v.left}초 남음)</button>;
    case "confirmed":
      return <div className="j-note ok">방문을 확정했어요{v.inTime ? " · 조건 혜택 대상" : ""}. 경기가 끝나면 가게에서 QR로 인증하세요{t !== null && t < GAME_LEN ? "" : ""}.</div>;
    case "arrive":
      return <button type="button" className="j-btn big hot" onClick={onScan}>{Ic.qr()} {web ? "가게 코드 입력하고 인증" : "가게 QR 스캔하고 인증"} ({v.left}초 남음)</button>;
    case "noshow": return <div className="j-note bad">방문 확정 후 인증 시간이 지났어요. 단골 온도 −2.0도.</div>;
    case "ended": return <div className="j-note">이벤트가 끝났어요.</div>;
    default: return null;
  }
}

function Benefits({ v }: { v: EvView }) {
  return (
    <div className="j-benefit">
      <b>받은 혜택</b>
      <ul>
        <li className="ok">✓ 기본 혜택: {v.ev.basic}</li>
        <li className={v.perkOk ? "ok" : "no"}>{v.perkOk ? "✓" : "✗"} 조건 혜택: {v.ev.perk} {v.result !== "hit" ? "(조건 미달)" : !v.inTime ? "(확정 시간 지남)" : ""}</li>
        {v.ev.lottery && <li className={v.lotteryWin ? "ok win" : "no"}>{v.lotteryWin ? "🎉 추가 추첨 당첨!" : "추가 추첨 미당첨"} · {v.ev.lottery.label}</li>}
      </ul>
      <small>단골 온도 +0.5도</small>
    </div>
  );
}

function QrDialog({ open, v, web, onClose }: { open: boolean; v: EvView; web?: boolean; onClose: () => void }) {
  const { act } = useJd();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const done = () => { act.visit(v.ev.id); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={web ? "가게 코드로 방문 인증" : "가게 QR 스캔"}>
      {web ? (
        <form className="j-form" onSubmit={(e) => { e.preventDefault(); if (code.trim().toUpperCase() === v.ev.code) done(); else setErr("코드가 맞지 않아요. 카운터의 코드를 확인해 주세요"); }}>
          <p>PC에서는 가게 카운터에 붙은 <b>가게 코드</b>를 넣어요.</p>
          <div className="j-in"><input value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} placeholder="가게 코드 4자리" aria-label="가게 코드" /><button className="j-btn dark" type="submit">인증</button></div>
          {err && <small className="j-err">{err}</small>}
          <small className="j-muted">시연용 가게 코드: <b>{v.ev.code}</b></small>
        </form>
      ) : (
        <div className="j-scan">
          <div className="vf"><i /><i /><i /><i /><span>{v.ev.shop} 카운터의 QR을 비춰 주세요</span></div>
          <button type="button" className="j-btn big" onClick={done}>시연: {v.ev.shop} QR 인식하기</button>
          <small className="j-muted">시연에서는 카메라 대신 버튼으로 인식해요. 실제로는 가게마다 다른 QR을 둬요.</small>
        </div>
      )}
    </Modal>
  );
}

/* ---------- 응모권 바, 티켓 등록 ---------- */
export function TicketBar({ onTicket }: { onTicket: () => void }) {
  const { s, left, perTicket } = useJd();
  return (
    <div className="j-bar">
      <span>내 응모권: {left}장 {Ic.ticket()}</span>
      <button type="button" className="bt" onClick={onTicket}>{s.tickets.length ? `티켓 더 등록 +${perTicket}장` : `티켓 등록하면 ${perTicket}장`}</button>
    </div>
  );
}

export function TicketForm({ onDone }: { onDone?: () => void }) {
  const { act, s, left, total, used, perTicket } = useJd();
  const [no, setNo] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reading, setReading] = useState(false);
  const add = (n: string, how: string) => {
    const err = act.addTicket(n);
    // 첫 표는 기본 1장을 대신하므로 "+3장"이라고 적지 않는다
    const got = s.tickets.length ? `응모권 +${perTicket}장 (남은 ${left + perTicket}장)` : `기본 1장 대신 응모권 ${perTicket}장 (남은 ${perTicket - used}장)`;
    setMsg(err ? { ok: false, text: err } : { ok: true, text: `${how} 표 1장 등록 · ${got}` });
    if (!err) { setNo(""); onDone?.(); }
  };
  return (
    <div className="j-reg">
      <b>{Ic.ticket(14)} 직관 티켓을 등록하면 표 1장당 응모권 {perTicket}장</b>
      <small>표가 없으면 기본 1장이에요.</small>
      <form className="j-in" onSubmit={(e) => { e.preventDefault(); add(no, "예매번호로"); }}>
        <input value={no} onChange={(e) => setNo(e.target.value)} placeholder="예매번호 입력 (시연용)" aria-label="예매번호" />
        <button type="submit" className="j-btn dark">등록</button>
      </form>
      <div className="j-reg-alt">
        <label className="j-btn ghost sm">
          표 사진 올리기 (AI 확인)
          <input type="file" accept="image/*" hidden onChange={(e) => {
            if (!e.target.files?.length) return;
            setReading(true);
            e.target.value = "";
            setTimeout(() => { setReading(false); add(`PH${Date.now().toString().slice(-7)}`, "사진에서 번호를 읽고 사진은 바로 폐기했어요."); }, 1200);
          }} />
        </label>
        <button type="button" className="j-btn ghost sm" onClick={() => add(`DEMO${String(Date.now()).slice(-6)}`, "가상 티켓으로")}>가상 티켓 받기</button>
      </div>
      {reading && <small>AI가 표 번호를 읽는 중…</small>}
      {msg && <small className={msg.ok ? "j-okmsg" : "j-err"}>{msg.text}</small>}
      <small>내 남은 응모권: {left} / {total}장 · 등록한 표 {s.tickets.length}장</small>
    </div>
  );
}

/* ---------- 지도 탭: 목록 ---------- */
export function EventList({ views, onOpen, web }: { views: EvView[]; onOpen: (id: string) => void; web?: boolean }) {
  const { s } = useJd();
  const [cat, setCat] = useState<Cat | "전체">("전체");
  const [mineOnly, setMineOnly] = useState(false);
  const list = views.filter((v) => (cat === "전체" || v.ev.cat === cat) && (!mineOnly || v.mine));
  return (
    <>
      <div className="j-fl">
        {(["전체", ...CATS] as const).map((c) => <button type="button" key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
        <hr />
        <button type="button" className={mineOnly ? "on" : ""} onClick={() => setMineOnly((x) => !x)}>응모 완료만</button>
      </div>
      <div className={web ? "j-plist" : "j-hlist"}>
        {list.map((v) => <EventCard key={v.ev.id} v={v} web={web} selected={s.selected === v.ev.id} onOpen={() => onOpen(v.ev.id)} />)}
        {!list.length && <p className="j-empty">이 조건의 이벤트가 아직 없어요.</p>}
      </div>
    </>
  );
}

/* ---------- 경기 카드 ---------- */
export function GameCard({ compact }: { compact?: boolean }) {
  const { s, t, act } = useJd();
  const [detail, setDetail] = useState(false);
  const f = frameAt(t);
  const over = t !== null && t >= GAME_LEN;
  const scenes = scenesUntil(t).slice().reverse();
  // 사장님 화면은 홈팀 기준 그대로, 손님 화면은 고른 응원 팀에 맞춘다
  const say = (text: string) => (s.owner ? text : sceneFor(text, s.team));
  const mark = (team: string) => (!s.owner && s.team === team ? " (응원)" : "");
  return (
    <section className="j-game">
      <div className="j-gh"><b>가상 경기</b><Demo>지난 경기 날 · 시연용</Demo><span className="j-clock">{clockAt(t)}</span></div>
      <div className="j-score">
        <div><small>원정{mark(AWAY)}</small><b>{AWAY}</b><strong>{t === null ? 0 : f.away}</strong></div>
        <div className="mid"><span className={t !== null && !over ? "live" : ""}>{inningText(t)}</span>{t !== null && !over && <small>{f.outs}아웃 · {f.balls}B {f.strikes}S</small>}</div>
        <div><small>홈{mark(HOME)}</small><b>{HOME}</b><strong>{t === null ? 0 : f.home}</strong></div>
      </div>
      <div className="j-gbtn">
        {t === null && <button type="button" className="j-btn big" onClick={act.start}>▶ 경기 시작 (19:00)</button>}
        {t !== null && !over && <><button type="button" className="j-btn" onClick={act.skip}>다음 장면 ⏭</button><button type="button" className="j-btn ghost" onClick={act.toEnd}>경기 끝으로</button></>}
        {over && <><button type="button" className="j-btn ghost" onClick={act.skip}>시간 1분 빨리 감기</button><button type="button" className="j-btn ghost" onClick={act.restartGame}>경기·응모 다시 하기</button></>}
      </div>
      {t !== null && t < DEADLINE && <p className="j-note">1회말이 끝나면 응모가 마감돼요.</p>}
      {!compact && (
        <>
          <ul className="j-log">
            {scenes.length === 0 && <li className="j-muted">경기가 시작하면 주요 장면이 여기에 쌓여요.</li>}
            {scenes.slice(0, 6).map((x) => <li key={x.t} className={x.big ? "big" : ""}><span>{x.inning}회{x.top ? "초" : "말"}</span>{say(x.text)}</li>)}
          </ul>
          {t !== null && (
            <button type="button" className="j-link" onClick={() => setDetail((d) => !d)}>{detail ? "중계 접기" : "타석별 문자 중계 보기"}</button>
          )}
          {detail && <ul className="j-log small">{playsUntil(t).slice(-14).reverse().map((x) => <li key={x.t}><span>{x.inning}회{x.top ? "초" : "말"}</span>{say(x.text)}</li>)}</ul>}
        </>
      )}
    </section>
  );
}

/* ---------- 내 이벤트 ---------- */
export function MineScreen({ onOpen, web }: { onOpen: (id: string) => void; web?: boolean }) {
  const { events, view, act } = useJd();
  const mine = events.map(view).filter((v) => v.mine);
  return (
    <div className={web ? "j-cols" : ""}>
      <div><GameCard /><CrowdTip /></div>
      <div>
        <h2 className="j-h2">내 응모 ({mine.length})</h2>
        {mine.length === 0 && (
          <div className="j-empty">
            아직 응모한 이벤트가 없어요.<br />
            <button type="button" className="j-btn" onClick={() => act.setTab("map")}>지도에서 이벤트 찾기</button>
          </div>
        )}
        {mine.map((v) => (
          <div key={v.ev.id} className={`j-mcard ${tone(v.stage)}`}>
            <EventCard v={v} web onOpen={() => onOpen(v.ev.id)} />
            {v.stage === "visited" && <Benefits v={v} />}
            <MissedNote v={v} />
            {(v.stage === "confirm" || v.stage === "waiting" || v.stage === "late") && <button type="button" className={`j-btn ${v.stage === "confirm" ? "hot" : "ghost"}`} onClick={() => act.confirm(v.ev.id)}>{v.stage === "late" ? "기본 혜택 받으러 갈게요 · " : ""}방문 확정{v.stage === "confirm" ? ` (${v.left}초)` : ""}</button>}
            {v.stage === "arrive" && <button type="button" className="j-btn hot" onClick={() => onOpen(v.ev.id)}>{Ic.qr()} 방문 인증하러 가기</button>}
          </div>
        ))}
        <p className="j-muted">방문 확정은 실제로 갈 곳만 누르세요. 확정 인원은 사장님 화면에 예상 손님 수로 보여요.</p>
      </div>
    </div>
  );
}

/* ---------- 프로필 ---------- */
export function ProfileScreen({ web, view, setView }: { web?: boolean; view: "app" | "web"; setView: (v: "app" | "web") => void }) {
  const { s, temp, perTicket, events, view: vw, act } = useJd();
  const got = events.map(vw).filter((v) => v.visited);
  return (
    <div className={web ? "j-cols" : ""}>
      <div>
        <section className="j-card j-prof">
          <Avatar size={52} />
          <div><b>{ME_ID}</b><small>응원 팀 · {s.team}</small></div>
          <div className="j-temp"><small>단골 온도</small><strong>{temp.toFixed(1)}°C</strong></div>
        </section>
        <div className="j-tempbar"><i style={{ width: `${Math.min(100, Math.max(0, (temp - 30) / 12 * 100))}%` }} /><span style={{ left: `${(35 - 30) / 12 * 100}%` }}>35°</span></div>
        <p className="j-muted">방문 인증 +0.5도, 방문 확정 후 오지 않으면 −2.0도. 35도 아래로 내려가면 표 1장당 응모권이 3장에서 2장으로 줄어요. <Demo>시연용 값</Demo></p>

        <section className="j-card">
          <h3>공개 정보</h3>
          <p className="j-muted">다른 참여자에게는 <b>아이디와 응원 팀만</b> 보여요.</p>
          <label className="j-field">응원 팀 (가상 팀)
            <select value={s.team} onChange={(e) => act.setTeam(e.target.value)}>{TEAMS.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label className="j-field">전화번호 <small>(선택 · 공개 안 함 · 다계정 방지 인증용 설계, 시연에서는 이 기기에만 저장)</small>
            <input value={s.phone} onChange={(e) => act.setPhone(e.target.value)} placeholder="010-0000-0000" inputMode="tel" />
          </label>
        </section>

        <section className="j-card">
          <h3>내 티켓 ({s.tickets.length})</h3>
          {s.tickets.map((x) => <div key={x} className="j-tk">{Ic.ticket()} <span>{x}</span><small>오늘 19:00 홈경기 · 응모권 {perTicket}장</small></div>)}
          <TicketForm />
          <p className="j-muted">예매처 연동 전 임시 방법이에요. 표 사진은 AI가 번호만 읽고 바로 폐기해요. 같은 표는 한 번만 등록돼요.</p>
        </section>
      </div>
      <div>
        <section className="j-card">
          <h3>혜택 보관함 ({got.length})</h3>
          {got.length === 0 && <p className="j-muted">방문 인증하면 받은 혜택이 여기에 모여요.</p>}
          {got.map((v) => <div key={v.ev.id} className="j-box"><b>{v.ev.shop}</b><Benefits v={v} /></div>)}
        </section>

        <section className="j-card">
          <h3>화면 모드</h3>
          <div className="j-seg">
            <button type="button" className={view === "app" ? "on" : ""} onClick={() => setView("app")}>{Ic.phone()} 앱 화면</button>
            <button type="button" className={view === "web" ? "on" : ""} onClick={() => setView("web")}>{Ic.laptop()} 웹 화면</button>
          </div>
          <button type="button" className="j-btn org big" onClick={() => act.setOwner(true)}>{Ic.store()} 사장님 모드 전환</button>
        </section>

        <section className="j-card">
          <h3>데이터 출처</h3>
          <ul className="j-src">
            {SOURCES.filter((x) => x.id.startsWith("OA")).map((x) => <li key={x.id}><b>{x.name}</b> <small>서울특별시 공공데이터(열린데이터광장) {x.id} · {x.period}</small></li>)}
            <li><b>지도</b> <small>{mapKind() === "kakao" ? "카카오맵 (© Kakao)" : "© OpenStreetMap contributors (ODbL)"}</small></li>
          </ul>
          <p className="j-muted">가게·참여자·팀·경기는 모두 시연용 가상 정보예요. 실제 가게·선수·구단과 관계없어요.</p>
          <button type="button" className="j-link" onClick={() => { if (confirm("체험 기록을 지우고 처음부터 할까요?")) act.reset(); }}>체험 기록 지우고 처음부터</button>
        </section>
      </div>
    </div>
  );
}
