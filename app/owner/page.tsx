"use client";
import { useEffect, useState } from "react";
import { ForecastChart } from "@/components/Charts";
import { GameBar } from "@/components/GameBar";
import { GuestList, TeamMix, confirmedOf } from "@/components/Guests";
import { Guide, Welcome, type Step } from "@/components/Guide";
import { Header } from "@/components/Header";
import { History } from "@/components/History";
import { LightUp } from "@/components/LightUp";
import { PledgeMaker } from "@/components/PledgeMaker";
import { Qr } from "@/components/Qr";
import { Relay } from "@/components/Relay";
import { Toasts } from "@/components/Toasts";
import { Street, type Walker } from "@/components/Street";
import { TEAM_COLOR } from "@/components/Face";
import { BENEFITS, CONDITIONS, DAYS, NEED, SHOPS, othersOpen, planOf, type ShopId } from "@/lib/data";
import { ARRIVING } from "@/lib/fans";
import { josa } from "@/lib/josa";
import { GAME_LENGTH, nextPlayAt, resultOf } from "@/lib/game";
import { DEFAULTS, expectedVisitors, profit, visitRate, won } from "@/lib/profit";
import { act, leaveRoom, notify, openRoom, shareUrl, useNight } from "@/lib/store";

/** 사장님이 할 일의 순서가 곧 메뉴 */
const TABS = [["plan", "함께 열기", "일주일 전"], ["event", "이벤트 걸기", "일주일 전"], ["day", "손님 확인", "경기 날"], ["after", "결과 보기", "경기 뒤"]] as const;
type Tab = (typeof TABS)[number][0];
const tabName = (id: string) => TABS.find((t) => t[0] === id)![1];
const OTHERS: ShopId[] = ["guksu", "mandu", "gimbap", "baekban"];
const SEEN = "golmok-guide";

export default function Owner() {
  const { s, elapsed, game, events, host } = useNight();
  const [tab, setTab] = useState<Tab>("plan");
  const [party, setParty] = useState(false);
  const [welcome, setWelcome] = useState(false);
  /** 따라 하기의 지금 단계. 하지 않는 중이면 null */
  const [at, setAt] = useState<number | null>(null);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (TABS.some((t) => t[0] === h)) setTab(h as Tab);
    };
    read();
    addEventListener("hashchange", read);
    // 특정 메뉴로 바로 들어온 경우에는 소개를 띄우지 않는다
    if (!location.hash && !localStorage.getItem(SEEN)) setWelcome(true);
    return () => removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    if (tab === "day") openRoom();
  }, [tab]);

  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
    // 첫 단계는 골목 그림부터, 나머지는 할 일부터 보이게 한다
    scrollTo({ top: t === "plan" ? 0 : (document.querySelector<HTMLElement>(".scene")?.offsetHeight ?? 0), behavior: "smooth" });
  };
  const promise = () => {
    act({ type: "promise", on: true });
    setParty(true);
  };
  const seen = () => {
    localStorage.setItem(SEEN, "1");
    setWelcome(false);
  };
  const startGuide = () => {
    seen();
    // 경기 중에는 들어온 손님이 있으니 되돌리지 않고 지금 단계부터 알려 준다
    if (game.started && !game.over) {
      setAt(4);
      return go("day");
    }
    // 이미 해 본 뒤에 다시 보면 처음부터 새로 한다
    if (s.promised || game.over) act(...(game.over ? [{ type: "next" as const }] : []), { type: "promise", on: false });
    setPicked(false);
    setAt(0);
    go("plan");
  };
  /** 장면을 여러 번 넘겨 원하는 때까지 간다 */
  const jump = (until: (sec: number) => boolean) => {
    let t = elapsed ?? 0;
    const skips = [];
    while (t < GAME_LENGTH && !until(t) && skips.length < 20) {
      t = nextPlayAt(t);
      skips.push({ type: "skip" as const });
    }
    act(...skips);
  };

  const lit: ShopId[] = s.promised ? ["me", ...OTHERS] : OTHERS;
  const mine = events[0];
  const sure = confirmedOf(mine.guests);
  const visited = mine.guests.filter((g) => g.status === "visited");
  const result = resultOf(mine.condition, elapsed);
  const b = BENEFITS[s.pledge.benefit];
  const scene = CONDITIONS[mine.condition].short;
  const joined = mine.guests.length;
  /** 경기가 막 끝나 손님이 들어오는 중. 이때는 남은 돈을 아직 말하지 않는다 */
  const coming = result === "hit" && elapsed !== null && elapsed < GAME_LENGTH + ARRIVING;
  const early = tab === "plan" || tab === "event";
  const walkers: Walker[] = early ? [] : events.flatMap((e) => e.guests.filter((g) => g.status === "visited").map((g) => ({ shop: e.shop, look: g.look, shirt: TEAM_COLOR[g.team] })));
  const cheer = early ? [] : events.filter((e) => resultOf(e.condition, elapsed) === "hit").map((e) => e.shop);
  const finished: Record<Tab, boolean> = { plan: s.promised, event: s.registered, day: game.over, after: s.again };

  const steps: Step[] = [
    { tab: "plan", target: "open", done: s.promised, title: "‘함께 열기’를 눌러 주세요", body: "옆 가게 네 곳은 벌써 늦게 열기로 했습니다. 사장님이 누르시면 다섯 곳이 다 모입니다." },
    { tab: "event", target: "preset", done: picked || s.registered, title: "셋 중 하나를 골라 주세요", body: "야구에서 그 장면이 나오면 손님에게 드릴 서비스입니다. 나중에 바꿔도 됩니다." },
    { tab: "event", target: "register", done: s.registered, title: "‘이 이벤트로 등록’을 누르세요", body: "포스터는 저절로 만들어졌습니다. 등록하면 손님 휴대폰에 보입니다." },
    { tab: "day", target: "play", done: game.started, title: "‘경기 시작’을 누르세요", body: `이제 경기 날입니다. 진짜 경기 대신 ${Math.round(GAME_LENGTH)}초짜리 연습 경기를 틀어 봅니다.` },
    { tab: "day", target: "count", done: result !== "waiting", title: "손님이 참여하면 숫자가 올라갑니다", body: `손님들이 휴대폰으로 ${josa(scene, "을", "를")} 함께 기다리고 있습니다. 결과가 나올 때까지 빨리 넘겨 보겠습니다.`, cta: { label: "결과까지 넘기기", run: () => jump((t) => resultOf(mine.condition, t) !== "waiting") } },
    result === "miss"
      ? { tab: "day", target: "prep", done: false, title: "안 나와도 괜찮습니다", body: "크게 나가는 서비스가 없는 날입니다. 들르는 손님에게는 기본 서비스만 드리면 됩니다.", cta: { label: "알겠습니다", run: () => setAt(6) } }
      : { tab: "day", target: "prep", done: false, title: "이만큼만 준비하시면 됩니다", body: "오겠다고 약속한 손님 수입니다. 음식과 자리를 미리 준비할 수 있습니다.", cta: { label: game.over ? "알겠습니다" : "경기 끝까지 넘기기", run: () => { if (!game.over) jump(() => false); setAt(6); } } },
    { tab: "day", target: "tab-after", done: tab === "after", title: "‘결과 보기’를 누르세요", body: "경기가 끝났습니다. 몇 명이 왔고 얼마가 남았는지 보겠습니다." },
    coming ? { tab: "after", target: "result", done: false, title: "손님이 들어오고 있습니다", body: "온다고 약속한 손님이 차례로 도착합니다.", wait: "잠시만 기다려 주세요" }
      : { tab: "after", target: "result", done: false, title: result === "hit" ? "오늘 밤 남은 돈입니다" : "오늘 밤 남을 돈입니다", body: "재료비, 손님에게 드린 것, 인건비를 뺀 금액입니다. 이 기록을 보고 다음 주에도 열지 정하시면 됩니다.", cta: { label: "다 봤습니다", run: () => finishGuide(true) } },
  ];
  const finishGuide = (all: boolean) => {
    setAt(null);
    notify(all ? "이제 다 하실 수 있습니다. 다시 보려면 ‘사용법’을 누르세요" : "다시 보려면 아래 ‘사용법’을 누르세요");
  };

  return (
    <main className="owner">
      <div className="scene">
        <Header at="owner" />
        <Street lit={lit} cheer={cheer} walkers={walkers} label={s.promised ? "다섯 가게에 모두 불이 켜진 골목" : "네 가게에 불이 켜지고 연장순 분식만 셔터가 내려간 골목"} />
      </div>
      <div className="tabs steps" role="tablist" aria-label="사장님이 할 일">
        {TABS.map(([id, label, when], i) => (
          <button key={id} type="button" role="tab" data-guide={`tab-${id}`} aria-selected={tab === id} onClick={() => go(id)}>
            <i className={finished[id] ? "ok" : undefined}>{finished[id] ? "✓" : i + 1}</i><span>{label}<small>{when}</small></span>
          </button>
        ))}
      </div>

      {!host && <div className="paper"><p className="warn">지금은 다른 사람이 연 경기에 손님으로 들어와 있습니다. <button type="button" className="go" onClick={leaveRoom}>내 가게로 따로 해 보기</button></p></div>}

      <LightUp open={party} onClose={() => { setParty(false); go("event"); }} />

      {tab === "plan" && (
        <div className="paper">
          <section className="split ask">
            <div>
              <h1>{s.promised ? <>수요일 밤,<br />다섯 가게가 함께 엽니다</> : <>다음 주 수요일 밤,<br />함께 늦게 열까요?</>}</h1>
              <p className="lead">{s.promised ? "밤 11시 30분까지 엽니다. 이제 손님을 부를 이벤트를 하나 거세요." : <>야구가 끝나는 밤 10시, 동네에 사람이 평소보다 <b>6,300명쯤</b> 더 있을 것으로 봅니다. 다섯 가게가 모이면 밤 11시 30분까지 함께 엽니다.</>}</p>
              {s.promised
                ? <p className="acts"><button type="button" className="go big" onClick={() => go("event")}>다음: 이벤트 걸기</button><button type="button" className="link" onClick={() => act({ type: "promise", on: false })}>약속 취소하기</button></p>
                : <p className="acts"><button type="button" className="go big" data-guide="open" onClick={promise}>함께 열기</button></p>}
            </div>
            <ul className="five" aria-label="수요일에 여는 가게">
              {(["guksu", "mandu", "gimbap", "baekban", "me"] as ShopId[]).map((id) => {
                const on = id !== "me" || s.promised;
                return <li key={id} className={on ? "on" : undefined}><i aria-hidden="true" /><b>{SHOPS.find((x) => x.id === id)!.name}{id === "me" && <small>우리 가게</small>}</b><span>{on ? "엽니다" : "아직 안 정함"}</span></li>;
              })}
            </ul>
          </section>

          {s.history.length > 0 && <History list={s.history} />}

          <section>
            <h2>다음 주, 옆 가게는 무엇을 하나요</h2>
            <p>가게마다 여는 날과 거는 이벤트입니다. 겹치지 않게 고르세요.</p>
            <div className="weekwrap">
              <table className="week">
                <thead><tr><th scope="col">가게</th>{DAYS.map((d) => <th scope="col" key={d.id} className={d.id === "wed" ? "pick" : undefined}>{d.label}</th>)}</tr></thead>
                <tbody>
                  {SHOPS.map((shop) => (
                    <tr key={shop.id} className={shop.id === "me" ? "mine" : undefined}>
                      <th scope="row">{shop.name}{shop.id === "me" && <small>우리 가게</small>}</th>
                      {DAYS.map((d) => {
                        const p = planOf(shop.id, d.id);
                        const meWed = shop.id === "me" && d.id === "wed";
                        return (
                          <td key={d.id} className={d.id === "wed" ? "pick" : undefined}>
                            {meWed ? (
                              !s.promised ? <span className="ask">열까요?</span> : s.registered ? <span className="pl">{scene}<small>{b.label}</small></span> : <span className="ba">엽니다</span>
                            ) : p === "pledge" ? (
                              <span className="pl">{CONDITIONS[shop.pledge!.condition].short}<small>{shop.pledge!.benefit}</small></span>
                            ) : p === "basic" ? <span className="ba">엽니다</span> : <span className="of">쉼</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><th scope="row">여는 가게</th>{DAYS.map((d) => {
                    const c = othersOpen(d.id) + (d.id === "wed" && s.promised ? 1 : 0);
                    return <td key={d.id} className={d.id === "wed" ? "pick" : undefined}><span className="bulbs" aria-hidden="true">{Array.from({ length: NEED }, (_, i) => <i key={i} className={i < c ? "on" : undefined} />)}</span><b>{NEED}곳 중 {c}곳</b></td>;
                  })}</tr>
                </tfoot>
              </table>
            </div>
            <p className="note"><span className="pl key">빨간 점은 이벤트를 거는 날입니다.</span> 연장순 분식을 포함한 다섯 가게와 일정은 체험용 예시입니다.</p>
          </section>

          <section className="split">
            <div>
              <h2>왜 수요일 밤인가요</h2>
              <p>경기가 끝나는 밤 10시에 평소보다 3,400명에서 9,200명이 더 있을 것으로 예상합니다. 지하철역으로 빠지기 전에 골목에 불이 켜져 있으면 만날 수 있는 손님입니다.</p>
              <p className="note">2026년 10월 7일(수) 고척 홈경기를 전날까지의 자료만으로 예측한 값입니다. 실제로는 약 6,800명이 더 있었습니다. 우리 가게 손님 수가 아니라 고척1동에 있던 사람 수입니다. 서울특별시 공공데이터(열린데이터광장) 생활인구 OA-23016.</p>
            </div>
            <ForecastChart />
          </section>
        </div>
      )}

      {tab === "event" && (
        <div className="paper">
          <section>
            <h1>그 장면이 나오면, 무엇을 드릴까요?</h1>
            <p className="lead">하나만 고르시면 됩니다. 야구에서 그 장면이 나온 날에만, 온다고 약속한 손님에게 드립니다.</p>
            <PledgeMaker pledge={s.pledge} registered={s.registered} history={s.history} onPick={() => setPicked(true)} onDone={() => go("day")} />
          </section>
        </div>
      )}

      {tab === "day" && (
        <div className="paper">
          <GameBar game={game} host={host} onNext={() => go("plan")} />
          {!s.promised && <p className="warn">아직 ‘함께 열기’를 누르지 않았습니다. <button type="button" className="go" onClick={promise}>함께 열기</button></p>}
          <section className="split day">
            <div>
              <h1>{result === "hit" ? sure.length ? <>{josa(scene, "이", "가")} 나왔습니다! <em>{sure.length}명</em>이 온다고 했습니다</> : <>{josa(scene, "이", "가")} 나왔습니다! 손님들이 답하고 있습니다</> : result === "miss" ? <>오늘은 {josa(scene, "이", "가")} 나오지 않았습니다</> : <>손님 <em>{joined}명</em>이 {josa(scene, "을", "를")} 기다립니다</>}</h1>
              <p>{mine.when} {mine.benefit}, 선착순 {s.pledge.limit}{b.unit}</p>
              <div className="stats" data-guide="count">
                <div><span>기다리는 손님</span><strong>{joined}명</strong></div>
                <div><span>온다고 한 손님</span><strong>{sure.length}명</strong></div>
                <div><span>도착한 손님</span><strong>{visited.length}명</strong></div>
              </div>
              <div className="prep" data-guide="prep">
                <h3>지금 준비할 것</h3>
                {result === "hit" ? sure.length ? <p>{b.label.replace(" 1,000원", "").replace(" 반값", "")} <b>{Math.min(sure.length, s.pledge.limit)}{b.unit}</b>, 그리고 <b>{sure.length}명</b>이 앉을 자리. {sure.length > s.pledge.limit && `선착순 ${s.pledge.limit}${b.unit}이 넘은 ${sure.length - s.pledge.limit}명에게는 기본 서비스를 드립니다.`}</p> : <p>온다고 한 손님 수가 곧 여기에 나옵니다.</p>
                  : result === "miss" ? <p>약 <b>{expectedVisitors(joined, false)}명</b>이 들를 것으로 봅니다. {josa(mine.basic, "을", "를")} 준비하세요.</p>
                  : <p>{josa(scene, "이", "가")} 나오면 약 <b>{expectedVisitors(joined, true, visitRate(s.history))}명</b>, 안 나오면 약 <b>{expectedVisitors(joined, false)}명</b>이 올 것으로 봅니다.</p>}
              </div>
              {game.over && <p className="acts"><button type="button" className="go big" onClick={() => go("after")}>다음: 결과 보기</button></p>}
              <TeamMix guests={mine.guests} />
              <div className="phone"><ShareQr url={() => shareUrl(s)} k={`${s.roomId}${s.pledge.condition}${s.pledge.benefit}${s.pledge.limit}${s.startedAt}`} /><p><b>휴대폰으로 손님이 되어 보세요</b>QR을 찍고 참여하면 이 화면에 바로 나타납니다. 여러 명이 함께 들어와도 됩니다.</p></div>
              <p className="note">QR로 들어온 사람은 실제 참여자이고, 나머지 손님은 체험용 예시입니다. 실제 운영에서는 사장님이 ‘나왔어요’를 눌러 결과를 알립니다.</p>
            </div>
            <div><h2>우리 가게에 오려는 손님</h2><GuestList guests={mine.guests} /></div>
          </section>
          <section className="relaywrap"><h2>경기 중계</h2><Relay game={game} /></section>
        </div>
      )}

      {tab === "after" && (
        <div className="paper">
          {!game.over ? (
            <section className="notyet"><h1>경기가 끝나면 결과가 나옵니다</h1><p>먼저 ‘손님 확인’에서 연습 경기를 틀어 주세요. {Math.round(GAME_LENGTH)}초면 끝납니다.</p><button type="button" className="go big" onClick={() => go("day")}>손님 확인으로 가기</button></section>
          ) : (
            after()
          )}
        </div>
      )}
      {at === null && host && <button type="button" className="help" onClick={startGuide}><i aria-hidden="true">?</i>사용법</button>}
      {at !== null && <Guide steps={steps} at={at} onAt={setAt} tab={tab} tabName={tabName} paused={party || welcome} onClose={finishGuide} />}
      <Welcome open={welcome && host} onStart={startGuide} onSkip={() => { seen(); notify("도움이 필요하면 아래 ‘사용법’을 누르세요"); }} />
      <Toasts />
    </main>
  );

  function after() {
    const hit = result === "hit";
    const came = hit ? visited.length : expectedVisitors(joined, false);
    const r = profit({ ...DEFAULTS, limit: s.pledge.limit, pledgeCost: hit ? b.cost : 0, visitors: came });
    const late = sure.length - visited.length;
    const rows: [string, number][] = hit ? [["기다린 손님", joined], ["온다고 한 손님", sure.length], ["도착한 손님", came]] : [["기다린 손님", joined], ["들를 손님 (예상)", came]];
    return (
      <>
        <section className="split">
          <div>
            <div data-guide="result">
              <h1>{coming ? <>손님이 들어오고 있습니다<br />지금까지 <em>{came}명</em></> : <>{hit ? `${came}명이 왔고, ` : `약 ${came}명이 오면 `}<em>{won(Math.abs(r.left))}</em>이 {r.left >= 0 ? (hit ? "남았습니다" : "남습니다") : hit ? "모자랐습니다" : "모자랍니다"}</>}</h1>
              <p>{hit ? `온다고 약속한 손님 ${sure.length}명 가운데 ${came}명이 도착했습니다.` : `오늘은 ${josa(scene, "이", "가")} 나오지 않았습니다. 그래도 밤 11시 30분까지 열고, 오는 손님 모두에게 기본 서비스를 드립니다.`}</p>
            </div>
            <ul className="funnel">{rows.map(([label, v]) => <li key={label}><span>{label}</span><i><b style={{ width: `${(v / joined) * 100}%` }} /></i><em>{v}명</em></li>)}</ul>
            {hit && !coming && late > 0 && <p>온다고 하고 아직 오지 않은 손님은 <b>{late}명</b>입니다. 1시간 안에 오지 않으면 그 손님의 단골 온도가 2도 내려갑니다.</p>}
          </div>
          <table className="bill"><tbody>
            <tr><th>재료비를 뺀 매출</th><td>{won(r.kept)}</td></tr><tr><th>손님에게 드린 것</th><td>-{won(r.benefit)}</td></tr><tr><th>늦게 여는 인건비</th><td>-{won(r.labor)}</td></tr><tr className="sum"><th>{coming ? "지금까지" : "남은 돈"}</th><td>{won(r.left)}</td></tr>
          </tbody><caption>한 번 결제 4만 원, 남는 비율 30%로 본 체험용 계산입니다.</caption></table>
        </section>
        <section>
          <h2>다음 주에도 함께 열까요?</h2>
          <p>큰 이벤트는 다섯 가게가 돌아가며 겁니다. 매일 혼자 걸 때보다 부담이 5분의 1입니다.</p>
          <ol className="turns">{(["me", "baekban", "guksu", "mandu", "gimbap"] as ShopId[]).map((id, i) => <li key={id} className={i === 1 ? "next" : undefined}><b>{SHOPS.find((x) => x.id === id)!.name}</b><span>{i === 0 ? "오늘 걸었음" : i === 1 ? "다음 주 차례" : `${i}주 뒤`}</span></li>)}</ol>
          <p className="acts"><button type="button" className="go big" disabled={s.again} onClick={() => act({ type: "again" })}>{s.again ? "다음 주 수요일에도 약속했습니다" : "다음 주 수요일에도 함께 열기"}</button></p>
        </section>
      </>
    );
  }
}

function ShareQr({ url, k }: { url: () => string; k: string }) {
  const [v, setV] = useState("");
  // 주소는 브라우저에서만 알 수 있고, 공약이나 경기 시각이 바뀔 때만 다시 만든다
  useEffect(() => setV(url()), [k]);
  return v ? <Qr value={v} size={148} label="손님 화면으로 가는 QR 코드" /> : null;
}
