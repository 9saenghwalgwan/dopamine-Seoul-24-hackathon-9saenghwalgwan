import type { GameView } from "@/lib/game";
import { callLabel, type Call, type Frame, type Pitch } from "@/lib/gameScript";

const TONE: Record<Call, "ball" | "strike" | "hit"> = { B: "ball", C: "strike", W: "strike", F: "strike", X: "hit" };
const INNINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** 문자 중계. 이닝별 점수, 스트라이크존의 투구 위치, 이번 타석의 투구를 보여 준다. */
export function Relay({ game }: { game: GameView }) {
  const f = game.frame;
  const live = game.started && !game.over;
  const fast = f.kind === "fast" || f.kind === "change";
  const showPitches = live && !fast && f.kind !== "start";
  const on = f.bases.flatMap((b, i) => (b ? [i + 1] : []));
  return (
    <section className={game.started ? "relay" : "relay idle"} aria-label="문자 중계">
      <LineScore f={f} game={game} />
      <div className="atbat">
        <Zone pitches={showPitches ? f.pitches : []} />
        <div className="log">
          <h3>{!game.started ? "18:30에 시작해요" : game.over ? "경기 끝" : showPitches ? `${f.top ? "원정" : "우리"} ${f.order}번 타자` : `${f.inning}회${f.top ? "초" : "말"} ${f.top ? "원정" : "우리"} 공격`}</h3>
          <p>{!game.started ? "투구 하나하나를 여기에서 중계해요." : game.over ? `${f.home}대 ${f.away}, ${f.home > f.away ? "우리 팀 승리" : "원정 팀 승리"}` : `${f.outs}아웃, ${on.length ? `주자 ${on.join(", ")}루` : "주자 없음"}`}</p>
          {showPitches ? (
            <ol key={`${f.inning}${f.top}${f.order}`}>
              {f.pitches.map((p, i) => <li key={i} className={TONE[p.call]}><i>{i + 1}</i><b>{i === f.pitches.length - 1 && f.kind === "result" ? f.half.at(-1)!.label : callLabel(p.call)}</b><span>{p.type} {p.speed}km</span></li>)}
            </ol>
          ) : game.started && (
            <ol>{f.half.map((h, i) => <li key={i} className={h.outcome === "K" || h.outcome === "G" || h.outcome === "F" ? undefined : "hit"}><i>{h.order}</i><b>{h.label}</b>{h.runs > 0 && <span>{h.runs}점</span>}</li>)}</ol>
          )}
        </div>
      </div>
      <p className="note">체험용 가상 경기입니다. 실제 구단이나 선수의 기록이 아닙니다.</p>
    </section>
  );
}

function LineScore({ f, game }: { f: Frame; game: GameView }) {
  const rows = [["원정", "away"], ["우리", "home"]] as const;
  return (
    <table className="line">
      <thead><tr><th scope="col"><span className="sr">팀</span></th>{INNINGS.map((i) => <th scope="col" key={i} className={game.started && !game.over && i === f.inning ? "at" : undefined}>{i}</th>)}<th scope="col" className="sum">R</th><th scope="col">H</th><th scope="col">B</th></tr></thead>
      <tbody>
        {rows.map(([label, side]) => (
          <tr key={side}>
            <th scope="row">{label}</th>
            {INNINGS.map((i) => {
              const v = game.started ? f.line[side][i - 1] : undefined;
              // 이기고 있어서 하지 않은 9회말은 X로 적는다
              return <td key={i} className={v ? "run" : undefined}>{v ?? (game.over && side === "home" && i === 9 ? "X" : "")}</td>;
            })}
            <td className="sum">{f.total[side].r}</td><td>{f.total[side].h}</td><td>{f.total[side].b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 투수 쪽에서 본 것이 아니라 TV 화면처럼 포수 뒤에서 본 스트라이크존 */
function Zone({ pitches }: { pitches: Pitch[] }) {
  return (
    <svg className="zone" viewBox="0 0 120 132" role="img" aria-label={pitches.length ? `투구 ${pitches.length}개의 위치` : "스트라이크존"}>
      <path className="plate" d="M38 120h44v5l-22 6-22-6z" />
      <rect className="box" x="30" y="20" width="60" height="78" />
      <path className="grid" d="M50 20v78M70 20v78M30 46h60M30 72h60" />
      {pitches.map((p, i) => (
        <g key={i} className={`${TONE[p.call]}${i === pitches.length - 1 ? " last" : ""}`} transform={`translate(${60 + p.x * 30} ${59 + p.y * 39})`}>
          <g><circle r="8.5" /><text textAnchor="middle" dy="4">{i + 1}</text></g>
        </g>
      ))}
    </svg>
  );
}
