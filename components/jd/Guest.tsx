"use client";
import { useState } from "react";
import { SOURCES } from "@/lib/data";
import { Mascot } from "./Brand";
import { CrowdTip } from "./Crowd";
import { LiveGame } from "./Live";
import {
  ARRIVE_SEC, CATS, COND, CONFIRM_SEC, DEADLINE, FEW, GAME_LEN, HOME, ME_ID, PLAYER, TEAMS, crowd, progressOf, type Cat, type Cond,
} from "@/lib/jd/model";
import { mapKind } from "@/lib/jd/mapEngine";
import { useJd, type EvView, type Stage } from "@/lib/jd/store";
import { readTicket } from "@/lib/jd/ticketPhoto";
import { myPast, PastStats, PersonDialog, type Person } from "./Person";
import { Avatar, Demo, Face, Fold, Ic, Modal, Poster, Thumb } from "./parts";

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
  const { t } = useJd();
  if (v.ev.watch) {
    const more = v.ev.watch.min - v.count, sure = more <= 0 ? "모임 확정" : `${more}명 더 모이면 열려요`;
    if (v.stage === "open") return <span className={`j-tag ${more <= 0 ? "ok" : "hot"}`}>{sure}{more <= 0 && ` · ${v.seats}자리 남음`}</span>;
    if (v.stage === "confirmed") return <span className={`j-tag${more <= 0 ? " ok" : ""}`}>{more <= 0 ? "참여 확정 · 19:00 시작" : `신청 완료 · ${sure}`}</span>;
    if (v.stage === "arrive") return <span className="j-tag hot">경기 시작! 가게에서 QR 인증 · {v.left}초</span>;
    if (v.stage === "visited") return <span className="j-tag ok">{t !== null && t < GAME_LEN ? "가게에서 같이 보는 중" : "끝까지 함께 봤어요"}</span>;
    if (v.stage === "noshow") return <span className="j-tag off">신청 후 미방문 · 단골 온도 −2.0</span>;
  }
  if (v.stage === "open") return <span className={`j-tag${v.seats <= FEW ? " hot" : v.ev.late ? " ok" : ""}`}>{v.ev.late ? "늦참 환영" : "응모 선착순"} · {v.seats <= FEW ? `${v.seats}자리뿐!` : `${v.seats}자리 남음`}</span>;
  if (v.missed && v.stage === "late") return <span className="j-tag off">{MISSED}</span>;
  if (v.ev.late && v.stage === "closed") return <span className="j-tag off">오늘 응모 마감</span>;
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

/** 같이 보는 밤에 모인 사람. 최소 인원이 차면 열린다 */
function Gather({ v }: { v: EvView }) {
  const min = v.ev.watch!.min, ok = v.count >= min;
  return (
    <div className={`j-prog${ok ? " done" : ""}`}>
      <span>{ok ? `${v.count}명 모임 · 열기 확정!` : `${v.count}/${min}명 · ${min - v.count}명 더 모이면 열려요`}</span>
      <i role="progressbar" aria-label="모인 사람" aria-valuemin={0} aria-valuemax={min} aria-valuenow={Math.min(v.count, min)}><b style={{ width: `${Math.min(1, v.count / min) * 100}%` }} /></i>
    </div>
  );
}

/** 조건이 이뤄졌는데 확정하지 않아 혜택을 놓쳤을 때, 무엇을 놓쳤고 무엇이 남았는지 알린다 */
function MissedNote({ v }: { v: EvView }) {
  if (!v.missed || (v.stage !== "late" && v.stage !== "arrive" && v.stage !== "ended")) return null;
  return <div className="j-note bad j-pal"><Mascot mood="hug" size={56} /><span>방문 확정 시간(경기 뒤 {v.ev.late ? "1시간" : "30분"})이 지나 조건 혜택({v.ev.perk})은 받을 수 없어요.{v.stage !== "ended" && <> 경기 뒤 1시간 안에 가면 기본 혜택({v.ev.basic})은 받아요.</>}</span></div>;
}

/* ---------- 이벤트 카드: 포스터를 크게, 글자는 가게·조건·상태만 ---------- */
export function EventCard({ v, onOpen, web, selected }: { v: EvView; onOpen: () => void; web?: boolean; selected?: boolean }) {
  const { s } = useJd();
  return (
    <button type="button" className={`j-ecard${v.ev.watch ? " watch" : ""}${web ? " web" : ""}${selected ? " sel" : ""}`} onClick={onOpen}>
      <Thumb p={v.ev.poster} w={92} line={v.ev.id === "me" ? s.my.line : undefined} cond={v.ev.cond} />
      <div className="txt">
        <b>{v.ev.shop}{v.ev.id === "me" && <small className="j-mine-shop"> 내 가게</small>}</b>
        {v.ev.watch && <small className="j-watch">📺 같이 보는 밤</small>}
        <div className="d">{COND[v.ev.cond].when}<em>{v.ev.perk}</em></div>
        <StageTag v={v} />
        {v.mine && (!v.visited || v.ev.watch) && <CondProgress cond={v.ev.cond} missed={v.missed} />}
      </div>
    </button>
  );
}

/* ---------- 이벤트 상세 ---------- */
export function EventDetail({ v, web, onClose }: { v: EvView | null; web?: boolean; onClose: () => void }) {
  const { s, t, left, act } = useJd();
  const [scan, setScan] = useState(false);
  const [who, setWho] = useState<Person | null>(null);
  if (!v) return null;
  const others = crowd(v.ev.id, Math.min(12, v.count - (v.mine ? 1 : 0)));
  const w = v.ev.watch, pl = PLAYER[v.ev.cond];
  const ppl = v.mine ? [{ id: ME_ID, team: s.team }, ...others] : others;
  const facts = (
    <Fold title="혜택·가격·영업 시간 보기"><dl className="j-facts">
      <dt>기본 혜택</dt><dd>{v.ev.basic} (방문 인증하면 항상)</dd>
      <dt>받는 법</dt><dd>{w ? <><b>경기 중 조건이 이뤄지면 그 자리에서</b> 테이블마다 드려요</> : <><b>주문한 테이블마다 1번.</b> 일행 중 한 명만 응모해도 돼요</>}</dd>
      <dt>가격</dt><dd>{v.ev.full ? "실제 가게의 가격은 넣지 않았어요" : "떡볶이 5,000원 · 김밥 4,000원"}{!v.ev.full && <> <Demo>예시 가격</Demo></>}</dd>
      {v.ev.lottery && <><dt>추가 추첨</dt><dd>{v.ev.lottery.label}. 조건과 관계없이 뽑고, 방문 인증하면 결과가 보여요</dd></>}
      <dt>영업</dt><dd>{v.ev.until}까지 연장 영업 · 돔에서 도보 약 {v.ev.walk}분</dd>
      {w && <><dt>모임</dt><dd>{v.count}/{v.ev.cap}명 · 최소 {w.min}명이 모이면 열려요 · 표 없이 참여</dd></>}
      {!w && <><dt>응모</dt><dd>{v.count}/{v.ev.cap}명 · 선착순, {v.ev.late ? <b>경기가 끝나고 1시간까지 응모 가능</b> : "늦어도 1회말 종료에 응모 마감"}</dd></>}
    </dl></Fold>
  );
  return (
    <Modal open onClose={onClose} title={v.ev.shop} wide={web}>
      <div className="j-detail">
        <div className="j-dposter"><Poster p={v.ev.poster} w={web ? 150 : 120} line={v.ev.id === "me" ? s.my.line : undefined} cond={v.ev.cond} /></div>
        <div className="j-dinfo">
          <StageTag v={v} />
          {w && <small className="j-watch">📺 같이 보는 밤 · 가게에서 처음부터 함께</small>}
          <h3>⚾ {COND[v.ev.cond].label}<br /><em>{v.ev.perk}</em>{v.ev.perkMore && <small> ({v.ev.perkMore})</small>}</h3>
          <CondProgress cond={v.ev.cond} missed={v.missed} />
        </div>
      </div>
      {v.ev.full && <div className="j-note ex"><b>예시로 만든 이벤트예요.</b> {v.ev.full}(경인로47길 {v.ev.no})은 실제 가게지만 <b>아직 참여하지 않았어요.</b> 혜택·영업 시간·{w ? "모임과 참여" : "응모"} 수는 모두 지어낸 값이라, 지금 가게에 가도 {w ? "모임은 없어요" : "받을 수 없어요"}.{pl && ` ${pl.name} 선수의 이름도 예시로 썼어요. 경기와 기록은 지어낸 것이고, 선수·구단과 제휴하지 않았어요.`}</div>}
      {w && <div className="j-gather"><b>경기장에 안 가도, 가게에서 다 같이</b><p>{w.note}</p><Gather v={v} /></div>}
      {facts}
      <MissedNote v={v} />
      <Action v={v} web={web} left={left} onScan={() => setScan(true)} />
      {v.stage === "visited" && <Benefits v={v} />}
      <div className="j-sec">
        <b>{w ? "함께 볼 사람" : "함께 응모한 사람"} <small>누르면 프로필을 볼 수 있어요</small></b>
        <div className="j-faces">{ppl.slice(0, 10).map((p, i) => <button type="button" key={i} className="j-person" onClick={() => setWho(p)} aria-label={`${p.id}님 프로필 보기`}><Face id={p.id} team={p.team} /><span>{p.id}<small>{p.team}</small></span></button>)}</div>
        {v.count > 10 && <small className="j-muted">외 {v.count - 10}명 <Demo /></small>}
      </div>
      {w ? <Fold title="참여 규칙 보기"><ul className="j-rules">
        <li><b>직관 표도 응모권도 필요 없어요.</b> 혼자 신청해도 돼요.</li>
        <li><b>{w.min}명</b>이 모이면 열리고, <b>{v.ev.cap}명</b>까지 받아요. 실제로는 전날 저녁 8시까지 모이지 않으면 자동으로 취소돼요. 시연에서는 오늘 바로 신청해요.</li>
        <li>경기가 시작되면 가게에 가서 QR로 인증해요. 기본 혜택은 바로, 조건 혜택은 이뤄지는 순간 그 자리에서 받아요.</li>
        <li>신청하면 자리를 잡아 두는 거예요. 오지 않으면 단골 온도가 2.0도 내려가요.</li>
        <li>가게에서 경기 중계를 트는 이용 조건은 실제로 운영하기 전에 확인할 거예요.</li>
      </ul></Fold> : <Fold title="응모 규칙 보기"><ul className="j-rules">
        <li>이벤트 조건은 <b>홈팀({HOME})</b> 기준이에요. 다른 팀을 응원해도 똑같이 참여할 수 있어요.</li>
        {pl && <li><b>{pl.name} 선수가 {pl.instead}.</b></li>}
        <li>가게 좌석에 맞춰 <b>선착순 {v.ev.cap}명</b>까지 받아요. 자리가 차면 바로 마감되고, 남아 있어도 {v.ev.late ? <><b>경기가 끝나고 1시간</b>(시연 {ARRIVE_SEC / 60}분)에</> : <><b>1회말 종료</b>에</>} 마감돼요. 같은 이벤트에는 한 번만 응모할 수 있어요.</li>
        <li>여러 곳에 응모해도 <b>방문 확정은 실제로 갈 곳만</b> 누르세요. 확정하지 않은 응모는 패널티가 없어요.</li>
        {v.ev.late && <li><b>늦참 환영</b> 가게예요. 조건이 이미 이뤄진 뒤에 응모해도 바로 방문을 확정할 수 있어요.</li>}
        <li>조건이 이뤄지면 {v.ev.late ? <><b>경기가 끝나고 1시간</b>(시연 {ARRIVE_SEC / 60}분)까지</> : <><b>경기가 끝나고 30분</b>(시연 {CONFIRM_SEC}초)까지</>} 확정할 수 있어요. 그 안에 확정하면 조건 혜택 대상이에요. 경기 뒤 <b>1시간 안</b>(시연 {ARRIVE_SEC / 60}분)에 가게 QR로 인증해요.</li>
        <li>확정하고 오지 않으면 단골 온도가 2.0도 내려가요.</li>
      </ul></Fold>}
      {t === null && <p className="j-muted">경기가 아직 시작하지 않았어요. ‘경기 모의 시작’을 누르면 가상 경기가 중계돼요.</p>}
      <PersonDialog p={who} onClose={() => setWho(null)} />
      <QrDialog open={scan} v={v} web={web} onClose={() => setScan(false)} />
    </Modal>
  );
}

function Action({ v, web, left, onScan }: { v: EvView; web?: boolean; left: number; onScan: () => void }) {
  const { act, s, t, perTicket } = useJd();
  if (v.ev.watch) {
    if (v.stage === "open") return <button type="button" className="j-btn big" onClick={() => act.join(v.ev.id)}>같이 보러 갈게요 (응모권 안 써요)</button>;
    if (v.stage === "confirmed") return <div className="j-note ok">자리를 잡아 뒀어요. 경기가 시작되면 가게에서 QR로 인증하고 같이 봐요.</div>;
    if (v.stage === "closed") return <div className="j-note">1회말이 끝나 신청이 마감됐어요.</div>;
    if (v.stage === "noshow") return <div className="j-note bad">신청하고 오지 않아 단골 온도가 2.0도 내려갔어요.</div>;
  }
  switch (v.stage) {
    case "open":
      return left > 0
        ? <button type="button" className="j-btn big" onClick={() => act.join(v.ev.id)}>{Ic.ticket()} 응모하기 (응모권 1장 사용, 남은 {left}장)</button>
        : <div className="j-note">응모권을 다 썼어요. {s.tickets.length ? `표를 더 등록하면 1장당 응모권 ${perTicket}장을 더 받아요.` : `직관 티켓을 등록하면 기본 1장 대신 표 1장당 ${perTicket}장이 돼요.`}</div>;
    case "full": return <div className="j-note">선착순 {v.ev.cap}명이 모두 찼어요. 자리가 남은 다른 가게를 골라 보세요.</div>;
    case "closed": return <div className="j-note">{v.ev.late ? "오늘 이벤트가 끝났어요. 지도 화면의 ‘새 경기 열기’를 누르면 다시 응모할 수 있어요." : "1회말이 끝나 응모가 마감됐어요. 목록 앞쪽의 ‘늦참 환영’ 가게는 경기가 끝난 뒤에도 응모할 수 있어요."}</div>;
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
      <Mascot mood={v.perkOk || v.lotteryWin ? "hit" : "hug"} size={68} />
      <b>{v.result === "waiting" ? "가게에서 같이 보는 중" : "받은 혜택"}</b>
      <ul>
        <li className="ok">✓ 기본 혜택: {v.ev.basic}</li>
        <li className={v.perkOk ? "ok" : v.result === "waiting" ? "" : "no"}>{v.perkOk ? "✓" : v.result === "waiting" ? "⏳" : "✗"} 조건 혜택: {v.ev.perk} {v.result === "waiting" ? "(이뤄지면 그 자리에서)" : v.result !== "hit" ? "(조건 미달)" : !v.inTime ? "(확정 시간 지남)" : ""}</li>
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
  const [reading, setReading] = useState<number | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const add = (n: string, how: string) => {
    const err = act.addTicket(n);
    // 첫 표는 기본 1장을 대신하므로 "+3장"이라고 적지 않는다
    const got = s.tickets.length ? `응모권 +${perTicket}장 (남은 ${left + perTicket}장)` : `기본 1장 대신 응모권 ${perTicket}장 (남은 ${perTicket - used}장)`;
    setMsg(err ? { ok: false, text: err } : { ok: true, text: `${how} 표 1장 등록 · ${got}` });
    if (!err) { setNo(""); setFromPhoto(false); onDone?.(); }
  };
  /** 사진에서 읽은 번호는 칸에 넣기만 하고, 등록은 손님이 맞는지 보고 누른다 */
  const readPhoto = async (file: File) => {
    setMsg(null); setReading(0);
    try {
      const found = await readTicket(file, setReading);
      if (found) { setNo(found); setFromPhoto(true); }
      setMsg(found ? { ok: true, text: "사진에서 번호를 읽어 칸에 넣었어요. 표와 같은지 보고 ‘등록’을 눌러 주세요." } : { ok: false, text: "예매번호를 찾지 못했어요. 번호가 크고 또렷하게 나오게 다시 찍거나 직접 적어 주세요." });
    } catch {
      setMsg({ ok: false, text: "사진을 읽지 못했어요. 예매번호를 직접 적어 주세요." });
    }
    setReading(null);
  };
  return (
    <div className="j-reg">
      <b>{Ic.ticket(14)} 직관 티켓을 등록하면 표 1장당 응모권 {perTicket}장</b>
      <small>표가 없으면 기본 1장이에요.</small>
      <form className="j-in" onSubmit={(e) => { e.preventDefault(); add(no, fromPhoto ? "사진에서 읽은 번호로" : "예매번호로"); }}>
        <input value={no} onChange={(e) => { setNo(e.target.value); setFromPhoto(false); }} placeholder="예매번호 입력 (시연용)" aria-label="예매번호" />
        <button type="submit" className="j-btn dark">등록</button>
      </form>
      <div className="j-reg-alt">
        <label className="j-btn ghost sm">
          {reading === null ? "표 사진으로 번호 읽기 (AI)" : `읽는 중… ${Math.round(reading * 100)}%`}
          <input type="file" accept="image/*" hidden disabled={reading !== null} onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void readPhoto(file);
          }} />
        </label>
        <button type="button" className="j-btn ghost sm" onClick={() => add(`DEMO${String(Date.now()).slice(-6)}`, "가상 티켓으로")}>가상 티켓 받기</button>
      </div>
      {reading !== null && <small role="status">AI가 표 번호를 읽고 있어요. 처음에는 조금 더 걸려요.</small>}
      <small>사진은 이 기기 안에서만 읽고 어디에도 보내거나 저장하지 않아요.</small>
      {msg && <small className={msg.ok ? "j-okmsg" : "j-err"}>{msg.text}</small>}
      <small>내 남은 응모권: {left} / {total}장 · 등록한 표 {s.tickets.length}장</small>
    </div>
  );
}

/* ---------- 지도 탭: 목록 ---------- */
export function EventList({ views, onOpen, web }: { views: EvView[]; onOpen: (id: string) => void; web?: boolean }) {
  const { s, t } = useJd();
  const [cat, setCat] = useState<Cat | "전체" | "같이 보기">("전체");
  const [mineOnly, setMineOnly] = useState(false);
  // 1회말이 지나면 내가 응모한 곳, 지금 응모할 수 있는 곳을 먼저 보여 준다
  const rank = (v: EvView) => (t === null || t < DEADLINE ? 0 : v.mine ? 0 : v.stage === "open" ? 1 : 2);
  const list = views.filter((v) => (cat === "전체" || (cat === "같이 보기" ? !!v.ev.watch : v.ev.cat === cat)) && (!mineOnly || v.mine)).sort((a, b) => rank(a) - rank(b));
  return (
    <>
      <div className="j-fl">
        {(["전체", "같이 보기", ...CATS] as const).map((c) => <button type="button" key={c} className={cat === c ? "on" : ""} aria-pressed={cat === c} onClick={() => setCat(c)}>{c === "같이 보기" ? `📺 ${c}` : c}</button>)}
        <hr />
        <button type="button" className={mineOnly ? "on" : ""} onClick={() => setMineOnly((x) => !x)}>응모 완료만</button>
      </div>
      <div className={web ? "j-plist" : "j-hlist"}>
        {list.map((v) => <EventCard key={v.ev.id} v={v} web={web} selected={s.selected === v.ev.id} onOpen={() => onOpen(v.ev.id)} />)}
        {!list.length && <div className="j-empty"><Mascot mood="off" size={72} />{mineOnly ? "아직 응모한 이벤트가 없어요." : "이 조건의 이벤트가 아직 없어요."}</div>}
      </div>
    </>
  );
}

/* ---------- 내 이벤트 ---------- */
export function MineScreen({ onOpen, web }: { onOpen: (id: string) => void; web?: boolean }) {
  const { events, view, act } = useJd();
  const mine = events.map(view).filter((v) => v.mine);
  return (
    <div className={web ? "j-cols" : ""}>
      <div><LiveGame /><CrowdTip /></div>
      <div>
        <h2 className="j-h2">내 응모 ({mine.length})</h2>
        {mine.length === 0 && (
          <div className="j-empty">
            <Mascot mood="off" size={110} />
            <b>아직 켜진 가게가 없어요</b>
            <span>이벤트에 응모하면 여기에 모여요.</span>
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
          <h3>내 응모 기록</h3>
          <PastStats past={myPast(events.map(vw))} />
        </section>

        <section className="j-card">
          <h3>공개 정보</h3>
          <p className="j-muted">다른 참여자에게는 <b>아이디, 응원 팀, 단골 온도, 참여 이력</b>이 보여요. 전화번호와 티켓은 보이지 않아요.</p>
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
          <p className="j-muted">예매처 연동 전 임시 방법이라, 번호가 실제 예매한 표인지는 아직 확인하지 못해요. 같은 표는 한 번만 등록돼요.</p>
        </section>
      </div>
      <div>
        <section className="j-card">
          <h3>혜택 보관함 ({got.length})</h3>
          {got.length === 0 && <div className="j-empty"><Mascot mood="off" size={72} />방문 인증하면 받은 혜택이 여기에 모여요.</div>}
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
          <p className="j-muted">이벤트·참여자·팀·경기 기록은 모두 시연용으로 지어낸 예시예요. 안우진, 박해민 선수의 이름도 예시로 썼고, 선수·구단과 제휴하지 않았어요. 가게 이름은 경인로47길의 실제 가게지만 아직 참여하지 않았고, 협의하거나 제휴하지 않았어요.</p>
          <button type="button" className="j-link" onClick={() => { if (confirm("체험 기록을 지우고 처음부터 할까요?")) act.reset(); }}>체험 기록 지우고 처음부터</button>
        </section>
      </div>
    </div>
  );
}
