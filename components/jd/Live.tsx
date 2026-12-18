"use client";
/** 가상 경기의 실시간 문자 중계. 장면은 모두 lib/gameScript.ts의 기록에서 나온다. */
import { useState } from "react";
import { callLabel, type Call, type Frame } from "@/lib/gameScript";
import {
  ARRIVE_SEC, AWAY, COND, DEADLINE, GAME_LEN, HIT_AT, HOME, PITCHER, atBat, batterOf, batterToday, chaseOf, clockAt, frameAt, inningText, playText, playsUntil, progressOf, sceneFor, scenesUntil, type Cond,
} from "@/lib/jd/model";
import { useJd, type EvView } from "@/lib/jd/store";
import { LightUp, Mascot } from "./Brand";
import { Demo } from "./parts";

const INNINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const TONE: Record<Call, string> = { B: "ball", C: "strike", W: "strike", F: "strike", X: "hit" };
const basesText = (f: Frame) => { const on = f.bases.flatMap((b, i) => (b ? [i + 1] : [])); return on.length ? `주자 ${on.join(", ")}루` : "주자 없음"; };

function Diamond({ f, live }: { f: Frame; live: boolean }) {
  return (
    <svg className="j-dia" viewBox="0 0 52 38" role="img" aria-label={live ? basesText(f) : "주자 없음"}>
      {([[40, 25], [26, 11], [12, 25]] as const).map(([x, y], i) => <rect key={i} className={live && f.bases[i] ? "on" : ""} x={x - 7} y={y - 7} width="14" height="14" rx="1.5" transform={`rotate(45 ${x} ${y})`} />)}
    </svg>
  );
}

function Bso({ f, live }: { f: Frame; live: boolean }) {
  return (
    <div className="j-bso" role="img" aria-label={`${f.balls}볼 ${f.strikes}스트라이크 ${f.outs}아웃`}>
      {([["B", f.balls, 3], ["S", f.strikes, 2], ["O", f.outs, 2]] as const).map(([k, n, max]) => (
        <p key={k} className={k}><span>{k}</span>{Array.from({ length: max }, (_, i) => <i key={i} className={live && i < n ? "on" : ""} />)}</p>
      ))}
    </div>
  );
}

/** 포수 뒤에서 본 스트라이크존과 이번 타석의 투구 */
function Zone({ f }: { f: Frame }) {
  return (
    <svg className="j-zone" viewBox="0 0 120 132" role="img" aria-label={`이번 타석 투구 ${f.pitches.length}개의 위치`}>
      <path className="plate" d="M38 120h44v5l-22 6-22-6z" />
      <rect className="box" x="30" y="20" width="60" height="78" />
      <path className="grid" d="M50 20v78M70 20v78M30 46h60M30 72h60" />
      {f.pitches.map((p, i) => (
        <g key={i} className={`${TONE[p.call]}${i === f.pitches.length - 1 ? " last" : ""}`} transform={`translate(${60 + p.x * 30} ${59 + p.y * 39})`}>
          <circle r="8.5" /><text textAnchor="middle" dy="4">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

function LineScore({ f, over }: { f: Frame; over: boolean }) {
  return (
    <table className="j-line">
      <thead><tr><th scope="col">팀</th>{INNINGS.map((i) => <th scope="col" key={i} className={!over && i === f.inning ? "at" : ""}>{i}</th>)}<th scope="col">R</th><th scope="col">H</th><th scope="col">B</th></tr></thead>
      <tbody>
        {([["원정", "away"], ["홈", "home"]] as const).map(([label, side]) => (
          <tr key={side}>
            <th scope="row">{label}</th>
            {/* 이기고 있어서 하지 않은 9회말은 X로 적는다 */}
            {INNINGS.map((i) => <td key={i} className={f.line[side][i - 1] ? "run" : ""}>{f.line[side][i - 1] ?? (over && side === "home" && i === 9 ? "X" : "")}</td>)}
            <td className="sum">{f.total[side].r}</td><td>{f.total[side].h}</td><td>{f.total[side].b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 지금 타석: 타자, 투수, 투구 위치와 순서 */
function AtBat({ f }: { f: Frame }) {
  if (!atBat(f)) return <div className="j-ab wait">{f.kind === "change" ? `공수 교대 · ${f.inning}회${f.top ? "초 원정팀" : "말 홈팀"} 공격` : "곧 첫 타자가 들어섭니다"}</div>;
  const b = batterOf(f), done = f.kind === "result" || f.kind === "fast";
  return (
    <div className="j-ab">
      <Zone f={f} />
      <div className="j-abr">
        <div className="j-bat"><i>{f.order}</i><div><small>{f.top ? "원정" : "홈"} {f.order}번 타자 · {b.pos}</small><b>{b.name}</b><small>{batterToday(f)}</small></div></div>
        <small className="j-pit">투수 {f.top ? `${PITCHER.home} (홈) · 삼진 ${f.ourK}개` : `${PITCHER.away} (원정)`}</small>
        <ol>
          {f.pitches.slice(-4).map((p, i, a) => {
            const n = f.pitches.length - a.length + i + 1, last = i === a.length - 1;
            return <li key={n} className={TONE[p.call]}><i>{n}</i><b>{last && done ? f.half.at(-1)!.label : callLabel(p.call)}</b><span>{p.type} {p.speed}km</span></li>;
          })}
          {!f.pitches.length && <li className="j-muted">첫 공을 기다리는 중</li>}
        </ol>
      </div>
    </div>
  );
}

/** 조건별 진행도 한 줄. 응모한 이벤트면 여기서 바로 방문 확정까지 한다 */
function CondRow({ cond, title, v }: { cond: Cond; title: string; v?: EvView }) {
  const { t, act } = useJd();
  const p = progressOf(cond, t), chase = chaseOf(cond, t), at = HIT_AT[cond];
  const done = p.now >= p.goal, fresh = done && at !== undefined && t !== null && t - at < 5;
  // 조건은 못 이뤘지만 아직 가게에 갈 수 있을 때
  const basic = v?.result === "miss" && (v.stage === "late" || v.stage === "arrive");
  return (
    <li className={`${done ? "done" : ""}${fresh ? " fresh" : ""}${v && (done || basic) ? " pal" : ""}`}>
      {v && done && <LightUp fresh={fresh} />}
      {basic && <Mascot mood="hug" size={64} />}
      <div className="h"><b>{COND[cond].when}</b><small>{title}</small></div>
      <div className="p"><span>{v && done ? p.text.replace("달성!", "점등!") : p.text}</span>{chase && <em>{chase}</em>}</div>
      <i role="progressbar" aria-label={`${COND[cond].short} 진행도`} aria-valuemin={0} aria-valuemax={p.goal} aria-valuenow={p.now}><b style={{ width: `${(p.now / p.goal) * 100}%` }} /></i>
      {v?.stage === "confirm" && <button type="button" className="j-btn hot sm" onClick={() => act.confirm(v.ev.id)}>방문 확정 ({v.left}초)</button>}
      {basic && <small>괜찮아요. 방문하면 기본 혜택({v.ev.basic})은 받아요.</small>}
      {v?.confirmed && !v.visited && <small className="ok">✓ 방문 확정함</small>}
    </li>
  );
}

function CondBoard() {
  const { events, view } = useJd();
  const mine = events.map(view).filter((v) => v.mine);
  const conds = [...new Set(events.map((e) => e.cond))];
  return (
    <div className="j-conds">
      <h3>{mine.length ? "내가 응모한 조건" : "오늘 골목에 걸린 조건"}</h3>
      <ul>
        {mine.length
          ? mine.map((v) => <CondRow key={v.ev.id} cond={v.ev.cond} title={`${v.ev.shop} · ${v.ev.perk}`} v={v} />)
          : conds.map((c) => <CondRow key={c} cond={c} title={events.filter((e) => e.cond === c).map((e) => e.shop).join(", ")} />)}
      </ul>
    </div>
  );
}

/** 손님 화면의 경기 중계 카드 */
export function LiveGame() {
  const { s, t, act } = useJd();
  const [detail, setDetail] = useState(false);
  const f = frameAt(t), over = t !== null && t >= GAME_LEN, live = t !== null && !over;
  // 고른 응원 팀에 맞춰 말한다
  const say = (x: Frame) => sceneFor(playText(x), s.team);
  const mark = (team: string) => (s.team === team ? " · 응원" : "");
  const scenes = scenesUntil(t);
  const log = (detail ? playsUntil(t).slice(-14) : scenes.slice(-5)).slice().reverse();
  return (
    <section className="j-game" aria-label="가상 경기 중계">
      <div className="j-gh"><b className={live ? "live" : ""}>{live ? "● 실시간 중계" : "경기 중계"}</b><Demo>가상 경기 · 시연용</Demo><span className="j-clock">{clockAt(t)}</span></div>
      <div className="j-board">
        <div className={live && f.top ? "tm bat" : "tm"}><small>원정{mark(AWAY)}</small><b>{AWAY}</b><strong key={f.away}>{f.away}</strong></div>
        <div className="mid"><span>{live && (f.top ? "▲ " : "▼ ")}{inningText(t)}</span><Diamond f={f} live={live} /><Bso f={f} live={live} /></div>
        <div className={live && !f.top ? "tm bat" : "tm"}><small>홈{mark(HOME)}</small><b>{HOME}</b><strong key={f.home}>{f.home}</strong></div>
      </div>
      {t !== null && <p className={`j-now${f.big ? " big" : ""}`}>{say(f)}</p>}
      <p className="j-sr" aria-live="polite">{scenes.length > 0 && say(scenes.at(-1)!)}</p>
      <div className="j-gbtn">
        {t === null && <button type="button" className="j-btn big" onClick={act.start}>▶ 경기 모의 시작</button>}
        {live && <><button type="button" className="j-btn" onClick={act.skip}>다음 장면 ⏭</button><button type="button" className="j-btn ghost" onClick={act.toEnd}>경기 끝으로</button></>}
        {over && <><button type="button" className="j-btn ghost" onClick={act.skip}>시간 1분 빨리 감기</button><button type="button" className="j-btn ghost" onClick={act.restartGame}>경기·응모 다시 하기</button></>}
      </div>
      {t === null && <p className="j-muted">3시간 경기를 약 {Math.round(GAME_LEN / 10) * 10}초로 줄여 보여 줘요. 팀과 선수는 모두 가상이에요.</p>}
      {t !== null && t < DEADLINE && <div className="j-note">1회말이 끝나면 응모가 마감돼요. ‘늦참 환영’ 가게는 경기가 끝난 뒤에도 받아요.</div>}
      <>
          {live && <AtBat f={f} />}
          <CondBoard />
          {t !== null && (
            <>
              <LineScore f={f} over={over} />
              <ul className={`j-log${detail ? " small" : ""}`}>{log.map((x) => <li key={x.t} className={x.big ? "big" : ""}><span>{x.inning}회{x.top ? "초" : "말"}</span>{say(x)}</li>)}</ul>
              <button type="button" className="j-link" onClick={() => setDetail((d) => !d)}>{detail ? "주요 장면만 보기" : "타석별 문자 중계 보기"}</button>
            </>
          )}
      </>
    </section>
  );
}

/** 지도 화면 위의 한 줄 중계. 누르면 '내 이벤트'의 전체 중계로 간다 */
export function LiveBar() {
  const { s, t, events, view, act } = useJd();
  const f = frameAt(t), over = t !== null && t >= GAME_LEN, live = t !== null && !over;
  if (t === null) {
    return (
      <div className="j-lbar">
        <div className="tx"><b>{AWAY} : {HOME}</b><small>19:00 가상 경기 · 시작하면 실시간으로 중계해요</small></div>
        <button type="button" className="j-btn sm" onClick={act.start}>▶ 경기 모의 시작</button>
      </div>
    );
  }
  // 방문 인증 시간까지 끝나면 응모할 곳이 없으므로 새 경기를 권한다
  if (t >= GAME_LEN + ARRIVE_SEC) {
    return (
      <div className="j-lbar">
        <div className="tx"><b>오늘 경기와 이벤트가 끝났어요</b><small>새 경기를 열면 다시 응모할 수 있어요</small></div>
        <button type="button" className="j-btn sm" onClick={act.restartGame}>새 경기 열기</button>
      </div>
    );
  }
  const mine = events.map(view).filter((v) => v.mine && !v.visited);
  // 응모한 조건 중 아직 기다리는 것을 먼저 보여 준다
  const v = mine.find((x) => x.result === "waiting") ?? mine[0];
  const b = batterOf(f);
  return (
    <button type="button" className="j-lbar on" onClick={() => act.setTab("mine")} aria-label="전체 중계 보기">
      <span className="sc"><small>원정</small><b>{f.away}</b><i>:</i><b>{f.home}</b><small>홈</small></span>
      <Diamond f={f} live={live} />
      <span className="tx">
        <b>{inningText(t)}{live && ` · ${f.outs}아웃 ${f.balls}B ${f.strikes}S`}</b>
        <small>{over ? "중계와 방문 인증 보기" : atBat(f) ? `타석 ${f.top ? "원정" : "홈"} ${f.order}번 ${b.name}` : sceneFor(f.text, s.team)}</small>
        {v && <em className={v.result === "hit" ? "ok" : ""}>🎯 {progressOf(v.ev.cond, t).text}</em>}
      </span>
      <span className="more">중계 ›</span>
    </button>
  );
}
