"use client";
import { useEffect, useState } from "react";
import { AlleyMap, walkMinutes } from "@/components/AlleyMap";
import { Face, TEAM_COLOR, TeamTag } from "@/components/Face";
import { GameBar } from "@/components/GameBar";
import { GuestDialog, GuestStack, Temp } from "@/components/Guests";
import { Header } from "@/components/Header";
import { Poster } from "@/components/Poster";
import { ProfileDialog } from "@/components/ProfileDialog";
import { Qr } from "@/components/Qr";
import { Relay } from "@/components/Relay";
import { Toasts } from "@/components/Toasts";
import { Street, type Walker } from "@/components/Street";
import { CITY_EVENTS, CONDITIONS, SHOPS, TEAMS, type ShopId } from "@/lib/data";
import { displayName } from "@/lib/fans";
import { josa } from "@/lib/josa";
import { chaseText, resultOf } from "@/lib/game";
import { ARRIVE_MINUTES, CONFIRM_MINUTES, TEMP, canArrive, chancesFor, confirmLeft } from "@/lib/promise";
import type { EventShop } from "@/lib/room";
import { act, enterShared, useNight, type EventView } from "@/lib/store";

const ALL: ShopId[] = SHOPS.map((s) => s.id);
const mmss = (min: number) => `${Math.floor(min)}:${String(Math.floor((min % 1) * 60)).padStart(2, "0")}`;

export default function FanPage() {
  const { s, elapsed, game, events, stage, host } = useNight();
  const [open, setOpen] = useState<EventShop | null>(null);
  const [editing, setEditing] = useState(false);
  const [want, setWant] = useState<EventShop | null>(null);
  useEffect(() => {
    if (!location.search) return;
    enterShared(location.search);
    history.replaceState(null, "", location.pathname);
  }, []);

  const total = chancesFor(s.me.temp);
  const used = Object.keys(s.mine).length;
  const left = Math.max(0, total - used);
  // 참여할 때의 온도로 횟수를 세야 하므로, 경기 중 온도가 내려가도 이미 한 참여는 그대로 둔다
  const join = (id: EventShop) => {
    if (left <= 0) return;
    if (!s.profiled) {
      setWant(id);
      setEditing(true);
    } else act({ type: "join", shop: id });
  };
  const ready = events.filter((e) => stage(e) === "confirm");
  const walkers: Walker[] = events.flatMap((e) => e.guests.filter((g) => g.status === "visited").map((g) => ({ shop: e.shop, look: g.look, shirt: TEAM_COLOR[g.team] })));
  const cheer = events.filter((e) => resultOf(e.condition, elapsed) === "hit").map((e) => e.shop);
  const finished = game.over && used > 0 && events.every((e) => !["waiting", "confirm", "confirmed"].includes(stage(e)));

  return (
    <main className="fan">
      <Header at="fan" />
      <div className="sticky"><GameBar game={game} host={host} /></div>
      <Street lit={ALL} cheer={cheer} walkers={walkers} label="다섯 가게에 모두 불이 켜진 오늘 밤 골목" />

      <section className="ticket" aria-label="내 티켓">
        <button type="button" className="who" onClick={() => setEditing(true)}>
          <Face look={s.me.look} team={s.profiled ? s.me.team : TEAMS[0]} size={52} />
          <span>{s.profiled ? <><b>{displayName(s.me)}</b><TeamTag team={s.me.team} /></> : <b>프로필 만들기</b>}<small>단골 온도 <Temp t={s.me.temp} /></small></span>
        </button>
        <div className="chances">
          <span className="balls" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < total - left ? "used" : undefined} />)}</span>
          <p><b>{left > 0 ? `${left}번 더 참여할 수 있어요` : "오늘 참여를 모두 썼어요"}</b><small>체험용 티켓 1장에 {total}번{total < 3 && ", 단골 온도가 35도보다 낮아요"}</small></p>
        </div>
      </section>

      <div className="columns">
        <section>
          <h1>오늘 밤, 어느 장면을 기다릴까요?</h1>
          <ol className="how"><li><i>1</i>기다릴 장면에 참여</li><li><i>2</i>나오면 30분 안에 방문 확정</li><li><i>3</i>경기 끝나고 가게로</li></ol>
          <div className="events">{events.map(card)}</div>
          <p className="also">가게와 사장님, 이벤트와 혜택은 모두 시연용 가상 정보입니다. 실제 가게와 관계없습니다.</p>
          {finished && <div className="next"><p><b>다음 경기에도 만나요</b>단골 온도 {s.me.temp.toFixed(1)}도로 {chancesFor(s.me.temp)}번 참여할 수 있어요.</p>{host ? <button type="button" className="go" onClick={() => { act({ type: "next" }); scrollTo({ top: 0, behavior: "smooth" }); }}>새 티켓 받기</button> : <span>사장님이 다음 경기를 열면 새 티켓이 생겨요.</span>}</div>}
        </section>
        <div className="relaywrap"><Relay game={game} /></div>
        <aside>
          <h2>돔에서 걸어서 {walkMinutes("guksu")}~{walkMinutes("baekban")}분</h2>
          <AlleyMap lit={ALL} stars={Object.keys(s.mine) as ShopId[]} />
          <p className="note">건물 자리는 서울특별시 공공데이터(열린데이터광장) OA-18668, 길과 돔은 OpenStreetMap 기여자의 자료입니다. 다섯 가게는 체험용 가상 가게입니다.</p>
          <h2>골목 근처에서 열린 행사</h2>
          <ul className="city">{CITY_EVENTS.map((c) => <li key={c.title}><b>{c.title}</b><span>{c.when}, {c.place}</span></li>)}</ul>
          <p className="note">서울시 문화행사 정보(OA-23041)에서 고른 2026년 지난 행사입니다. 경기 날에 열리는 행사를 같은 자리에 보여 줍니다.</p>
        </aside>
      </div>

      {ready.length > 0 && (
        <div className="alert" role="status">
          <p><b>{CONDITIONS[ready[0].condition].short}, 이뤄졌어요!</b><span>{ready[0].name} {ready[0].benefit}. {mmss(confirmLeft(ready[0].condition, elapsed))} 안에 확정해 주세요.</span></p>
          <button type="button" className="go" onClick={() => act({ type: "confirm", shop: ready[0].shop })}>방문 확정</button>
        </div>
      )}

      <Toasts />
      <GuestDialog e={events.find((e) => e.shop === open) ?? null} onClose={() => setOpen(null)} />
      <ProfileDialog
        open={editing}
        me={s.me}
        first={!s.profiled}
        onClose={() => { setEditing(false); setWant(null); }}
        onSave={(me) => {
          const { team, look, name, gender, line } = me;
          act({ type: "profile", profile: { team, look, name, gender, line } }, ...(want ? [{ type: "join" as const, shop: want }] : []));
          setWant(null);
          setEditing(false);
        }}
      />
    </main>
  );

  // 경기 중에는 계속 다시 그리므로, 컴포넌트가 아니라 함수로 두어 버튼이 새로 만들어지지 않게 한다
  function card(e: EventView) {
    const st = stage(e);
    const min = confirmLeft(e.condition, elapsed);
    return (
      <article key={e.shop} className={`event ${st}`}>
        <Poster p={e} />
        <div className="body">
          <h2>{e.name}</h2>
          <p className="deal">{e.when} <b>{e.benefit}</b>{e.adult && <small>성인만</small>}</p>
          <GuestStack e={e} onOpen={() => setOpen(e.shop)} />
          {st === "none" && <button type="button" className="go" disabled={left <= 0} onClick={() => join(e.shop)}>{left > 0 ? "참여하기" : "참여를 모두 썼어요"}</button>}
          {st === "waiting" && <p className="state wait"><i aria-hidden="true" /><span>{game.started ? <>{CONDITIONS[e.condition].waiting}<small>{chaseText(e.condition, game.frame)}</small></> : "참여했어요. 경기 시작을 기다리는 중"}</span></p>}
          {st === "closed" && <p className="state">{resultOf(e.condition, elapsed) === "hit" ? "이미 이뤄져서 참여가 끝났어요" : "경기가 끝나 참여를 닫았어요"}</p>}
          {st === "confirm" && (
            <div className="confirm">
              <p><b>이뤄졌어요! 오늘 들를 수 있나요?</b>확정한 손님만 혜택을 받아요. 확정하고 안 오면 단골 온도가 {-TEMP.noshow}도 내려가요. (체험에서는 {CONFIRM_MINUTES}분을 1분으로 줄였어요)</p>
              <div className="timer"><i style={{ width: `${(min / CONFIRM_MINUTES) * 100}%` }} /><span>{mmss(min)} 남음</span></div>
              <button type="button" className="go" onClick={() => act({ type: "confirm", shop: e.shop })}>방문 확정하기</button>
            </div>
          )}
          {st === "expired" && <p className="state">{CONFIRM_MINUTES}분이 지나 이벤트 혜택은 닫혔어요. 그래도 들르면 <b>{e.basic}</b>{josa(e.basic, "을", "를").slice(e.basic.length)} 드려요.</p>}
          {st === "basic" && <p className="state">이번에는 나오지 않았어요. 그래도 들르면 <b>{e.basic}</b>{josa(e.basic, "을", "를").slice(e.basic.length)} 드려요. 23:30까지 열어요.</p>}
          {st === "confirmed" && (
            <div className="coupon">
              <Qr value={`golmok:${e.shop}:${s.me.id}`} size={96} label="가게에서 보여 줄 방문 인증 QR" />
              <div>
                <b>{e.benefit}</b>
                {canArrive(elapsed) ? (
                  <>
                    <p>{ARRIVE_MINUTES}분 안에 가게에서 QR을 보여 주세요.</p>
                    <button type="button" className="go" onClick={() => act({ type: "arrive", shop: e.shop })}>가게에 도착했어요</button>
                    <button type="button" className="link" onClick={() => act({ type: "noshow", shop: e.shop })}>안 가면 어떻게 되나요?</button>
                  </>
                ) : (
                  <>
                    <p>방문을 확정했어요. 경기가 끝나면 {ARRIVE_MINUTES}분 안에 오세요. 걸어서 {walkMinutes(e.shop)}분이에요.</p>
                    {min > 0 && <button type="button" className="link" onClick={() => act({ type: "cancel", shop: e.shop })}>확정 취소 (온도는 그대로)</button>}
                  </>
                )}
              </div>
            </div>
          )}
          {st === "visited" && <p className="state good"><b>도착! {e.benefit} 받았어요.</b> 약속을 지켜서 단골 온도가 {TEMP.visit}도 올랐어요.</p>}
          {st === "noshow" && <p className="state bad"><b>확정하고 가지 않았어요.</b> 단골 온도가 {-TEMP.noshow}도 내려갔어요. {TEMP.low}도보다 낮으면 다음 경기에는 2번만 참여할 수 있어요.</p>}
        </div>
      </article>
    );
  }
}
