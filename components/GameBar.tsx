"use client";
import { GAME_LENGTH, type GameView } from "@/lib/game";
import type { Frame } from "@/lib/gameScript";
import { act, leaveRoom } from "@/lib/store";

const COUNTS = [["B", "볼", 3], ["S", "스트라이크", 2], ["O", "아웃", 2]] as const;

/** TV 중계 화면 모서리의 작은 점수판 */
function ScoreBug({ game }: { game: GameView }) {
  const f = game.frame;
  const live = game.started && !game.over;
  const n = { B: f.balls, S: f.strikes, O: f.outs };
  const on = f.bases.flatMap((b, i) => (b ? [`${i + 1}루`] : []));
  return (
    <div className={live ? "bug" : "bug idle"} role="img" aria-label={`${game.inning}, 원정 팀 ${f.away}점, 우리 팀 ${f.home}점${live ? `, ${f.balls}볼 ${f.strikes}스트라이크 ${f.outs}아웃, ${on.length ? `주자 ${on.join(", ")}` : "주자 없음"}` : ""}`}>
      <div className="teams">
        <p className={live && f.top ? "bat" : undefined}><span>원정</span><b key={f.away}>{f.away}</b></p>
        <p className={live && !f.top ? "bat" : undefined}><span>우리</span><b key={f.home}>{f.home}</b></p>
      </div>
      <p className="inn">{live ? <><i>{f.top ? "▲" : "▼"}</i>{f.inning}<small>회{f.top ? "초" : "말"}</small></> : <small>{game.inning}</small>}</p>
      <svg className="diamond" viewBox="0 0 52 38" aria-hidden="true">
        {([[40, 25], [26, 11], [12, 25]] as const).map(([x, y], i) => <rect key={i} className={live && f.bases[i] ? "on" : undefined} x={x - 7} y={y - 7} width="14" height="14" rx="1.5" transform={`rotate(45 ${x} ${y})`} />)}
      </svg>
      <div className="bso">
        {COUNTS.map(([k, , max]) => <p key={k} className={k}><span>{k}</span>{Array.from({ length: max }, (_, i) => <i key={i} className={live && i < n[k] ? "on" : undefined} />)}</p>)}
      </div>
    </div>
  );
}

/** 빨리 감는 동안에는 문구를 하나로 두어 글자가 깜빡이지 않게 한다 */
const isFast = (f: Frame) => !f.scene && (f.kind === "fast" || f.kind === "change");

export function GameBar({ game, host, onNext }: { game: GameView; host: boolean; onNext?: () => void }) {
  const f = game.frame;
  const fast = isFast(f);
  const before = host ? `3시간을 ${Math.round(GAME_LENGTH)}초로 줄인 가상 경기예요` : "사장님이 시작하면 함께 시작돼요";
  const text = !game.started ? before : fast ? `${f.top ? "원정 팀" : "우리 팀"} 공격, 빨리 감는 중` : f.text;
  return (
    <section className="game" aria-label="가상 경기">
      <ScoreBug game={game} />
      <p className="now">
        <small>{!game.started ? "18:30 시작" : game.clock}{game.started && !game.over && !fast && <i>, {f.top ? "원정" : "우리"} {f.order}번 타자</i>}</small>
        <span key={!game.started ? "before" : fast ? `${f.inning}${f.top}` : f.t} className={f.big && game.started ? "big" : fast ? "fast" : undefined}>{text}</span>
      </p>
      <p className="sr" aria-live="polite">{game.scene}</p>
      {!host ? (
        (!game.started || game.over) && <button type="button" className="ghost" onClick={leaveRoom}>혼자 해 보기</button>
      ) : !game.started ? (
        <button type="button" className="go" data-guide="play" onClick={() => act({ type: "start" })}>경기 시작</button>
      ) : game.over ? (
        <button type="button" className="ghost" onClick={() => { act({ type: "next" }); onNext?.(); }}>다음 경기로</button>
      ) : (
        <button type="button" className="ghost" onClick={() => act({ type: "skip" })}>다음 장면</button>
      )}
    </section>
  );
}
