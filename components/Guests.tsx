"use client";
import { useEffect, useRef, useState } from "react";
import type { Team } from "@/lib/data";
import { displayName, teamCounts, type Guest } from "@/lib/fans";
import type { EventView } from "@/lib/room";
import { Face, TEAM_COLOR, TeamTag } from "./Face";

const LABEL = { joined: "", confirmed: "방문 확정", visited: "가게 도착" };
export const confirmedOf = (gs: Guest[]) => gs.filter((g) => g.status !== "joined");

/** 겹친 얼굴과 요약. 누르면 전체 목록이 열린다. */
export function GuestStack({ e, onOpen }: { e: EventView; onOpen: () => void }) {
  const c = confirmedOf(e.guests).length;
  const named = e.guests.filter((g) => g.name || g.mine).slice(0, 2);
  return (
    <button type="button" className="stack" onClick={onOpen} aria-label={`${e.name} 참여한 사람 ${e.guests.length}명 보기`}>
      <span className="faces">{e.guests.slice(0, 6).map((g) => <Face key={g.id} look={g.look} team={g.team} size={34} />)}</span>
      <span>
        {named.map((g) => (g.mine ? "나" : displayName(g))).join(", ")} 외 <b>{e.guests.length - named.length}명</b> 참여
        {c > 0 && <em>방문 확정 {c}명</em>}
      </span>
    </button>
  );
}

export function GuestRow({ g }: { g: Guest }) {
  return (
    <li className={g.mine ? "guest you" : "guest"}>
      <Face look={g.look} team={g.team} size={46} />
      <div>
        <p><b>{displayName(g)}</b>{g.mine ? <i>나</i> : g.live && <i>함께 체험 중</i>}<TeamTag team={g.team} />{g.gender && <small>{g.gender}</small>}</p>
        {g.line && <p className="say">{g.line}</p>}
      </div>
      <div className="right">
        <Temp t={g.temp} />
        {LABEL[g.status] && <span className={`badge ${g.status}`}>{LABEL[g.status]}</span>}
      </div>
    </li>
  );
}

export function Temp({ t }: { t: number }) {
  return <span className={t < 35 ? "temp cold" : t >= 38 ? "temp hot" : "temp"} title="단골 온도. 방문 약속을 지키면 올라갑니다">{t.toFixed(1)}도</span>;
}

export function TeamMix({ guests }: { guests: Guest[] }) {
  const all = teamCounts(guests);
  const top = all.slice(0, 3);
  const rest = guests.length - top.reduce((a, b) => a + b.n, 0);
  return (
    <p className="mix">
      {top.map((t) => <span key={t.team}><i style={{ background: TEAM_COLOR[t.team] }} />{t.team} {t.n}명</span>)}
      {rest > 0 && <span>다른 팀 {rest}명</span>}
    </p>
  );
}

export function GuestList({ guests }: { guests: Guest[] }) {
  const [tab, setTab] = useState<"all" | "sure">("all");
  const [team, setTeam] = useState<Team | null>(null);
  const sure = confirmedOf(guests);
  const base = tab === "all" ? guests : sure;
  const teams = teamCounts(base);
  const shown = base.filter((g) => !team || g.team === team);
  return (
    <div className="guests">
      <div className="tabs small" role="group" aria-label="참여자 나누어 보기">
        <button type="button" aria-pressed={tab === "all"} onClick={() => setTab("all")}>참여 {guests.length}명</button>
        <button type="button" aria-pressed={tab === "sure"} onClick={() => setTab("sure")}>방문 확정 {sure.length}명</button>
      </div>
      {teams.length > 0 && (
        <div className="filter" role="group" aria-label="응원 팀으로 보기">
          <button type="button" aria-pressed={!team} onClick={() => setTeam(null)}>전체</button>
          {teams.map((t) => <button type="button" key={t.team} aria-pressed={team === t.team} onClick={() => setTeam(team === t.team ? null : t.team)}>{t.team} {t.n}</button>)}
        </div>
      )}
      {shown.length ? <ul>{shown.map((g) => <GuestRow key={g.id} g={g} />)}</ul> : <p className="empty">{tab === "sure" ? "이벤트가 이뤄지면 30분 동안 방문 확정을 받아요." : "이 팀 팬은 아직 없어요."}</p>}
    </div>
  );
}

export function GuestDialog({ e, onClose }: { e: EventView | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = !!e;
  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(ev) => ev.target === ref.current && onClose()} aria-labelledby="guests-title">
      {e && (
        <div className="inner">
          <div className="head"><h2 id="guests-title">{e.name}에 가는 사람들</h2><button type="button" className="x" onClick={onClose} aria-label="닫기">닫기</button></div>
          <GuestList guests={e.guests} />
          <p className="note">'함께 체험 중' 표시가 없는 사람은 예시 참가자입니다. 이름, 성별, 한마디는 본인이 적은 경우에만 보입니다.</p>
        </div>
      )}
    </dialog>
  );
}
