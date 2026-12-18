"use client";
import { useEffect, useRef, useState } from "react";
import { TEAMS, type Team } from "@/lib/data";
import { FAN_LINES, randomLook, randomName, type Fan, type Gender } from "@/lib/fans";
import { Face } from "./Face";

const GENDERS: (Gender | undefined)[] = [undefined, "여성", "남성"];

export function ProfileDialog({ open, me, first, onSave, onClose }: { open: boolean; me: Fan; first: boolean; onSave: (f: Fan) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [look, setLook] = useState(me.look);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender | undefined>();
  const [line, setLine] = useState("");
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setTeam(first ? null : me.team);
      setLook(first ? randomLook() : me.look);
      setName(me.name ?? "");
      setGender(me.gender);
      setLine(me.line ?? "");
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open, first, me]);
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="profile-title">
      <form
        className="inner profile"
        onSubmit={(e) => {
          e.preventDefault();
          if (team) onSave({ ...me, team, look, gender, name: name.trim() || undefined, line: line.trim() || undefined });
        }}
      >
        <div className="head"><h2 id="profile-title">{first ? "응원 팀만 고르면 참여할 수 있어요" : "내 프로필"}</h2><button type="button" className="x" onClick={onClose}>닫기</button></div>
        <div className="me">
          <Face look={look} team={team ?? TEAMS[0]} size={84} />
          <div><button type="button" className="ghost" onClick={() => setLook(randomLook())}>얼굴 바꾸기</button><p>적은 내용은 같은 이벤트에 있는 모두에게 보여요. 본명 대신 별명을 추천해요. 체험 기록은 7일 뒤 지워요.</p></div>
        </div>
        <fieldset>
          <legend>응원 팀 <b>필수</b></legend>
          <div className="chips">{TEAMS.map((t) => <label key={t}><input type="radio" name="team" required checked={team === t} onChange={() => setTeam(t)} /><span>{t}</span></label>)}</div>
        </fieldset>
        <div className="field">
          <label htmlFor="nick">이름 <i>선택</i></label>
          <div className="row"><input id="nick" value={name} maxLength={10} onChange={(e) => setName(e.target.value)} placeholder="비우면 팀 이름으로 보여요" autoComplete="off" /><button type="button" className="ghost" onClick={() => setName(randomName())}>추천</button></div>
        </div>
        <fieldset>
          <legend>성별 <i>선택</i></legend>
          <div className="chips">{GENDERS.map((g) => <label key={g ?? "none"}><input type="radio" name="gender" checked={gender === g} onChange={() => setGender(g)} /><span>{g ?? "보이지 않기"}</span></label>)}</div>
        </fieldset>
        <div className="field">
          <label htmlFor="say">한마디 <i>선택</i></label>
          <div className="row"><input id="say" value={line} maxLength={24} onChange={(e) => setLine(e.target.value)} placeholder="예: 퇴근하고 바로 왔어요" autoComplete="off" /><button type="button" className="ghost" onClick={() => setLine(FAN_LINES[Math.floor(Math.random() * FAN_LINES.length)])}>추천</button></div>
        </div>
        <button className="go" disabled={!team}>{first ? "이 프로필로 참여하기" : "저장하기"}</button>
      </form>
    </dialog>
  );
}
