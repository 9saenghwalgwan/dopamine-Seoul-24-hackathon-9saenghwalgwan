"use client";
import { useEffect, useRef, useState } from "react";
import { walkMinutes } from "@/components/AlleyMap";
import { Face, TeamTag } from "@/components/Face";
import { GameBar } from "@/components/GameBar";
import { GuestDialog, GuestStack, Temp } from "@/components/Guests";
import { Poster } from "@/components/Poster";
import { ProfileDialog } from "@/components/ProfileDialog";
import { Qr } from "@/components/Qr";
import { RealMap } from "@/components/RealMap";
import { Relay } from "@/components/Relay";
import { Toasts } from "@/components/Toasts";
import { CITY_EVENTS, CONDITIONS, SHOPS, TEAMS, type ShopId } from "@/lib/data";
import { displayName } from "@/lib/fans";
import { josa } from "@/lib/josa";
import { chaseText, resultOf } from "@/lib/game";
import { ARRIVE_MINUTES, CONFIRM_MINUTES, TEMP, canArrive, chancesFor, confirmLeft } from "@/lib/promise";
import type { EventShop } from "@/lib/room";
import { act, enterShared, resetAll, useNight, type EventView } from "@/lib/store";

type Tab = "today" | "relay" | "map" | "me";
const ALL: ShopId[] = SHOPS.map((s) => s.id);
const mmss = (min: number) => `${Math.floor(min)}:${String(Math.floor((min % 1) * 60)).padStart(2, "0")}`;

const ICON: Record<Tab, React.ReactNode> = {
  today: <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  relay: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M7 15l3-4 3 3 4-6" /></>,
  map: <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  me: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4-6 8-6s7 1.5 8 6" /></>,
};
const LABEL: Record<Tab, string> = { today: "오늘", relay: "중계", map: "골목", me: "내 티켓" };
const TITLE: Record<Tab, string> = { today: "오늘 밤", relay: "문자 중계", map: "골목 지도", me: "내 티켓" };
const SHOP_COLOR: Record<ShopId, [string, string]> = {
  me: ["#1d5560", "#ffd970"], guksu: ["#ffd970", "#123740"], mandu: ["#ff5b3a", "#fff3d9"], gimbap: ["#fff3d9", "#123740"], baekban: ["#2c3f8f", "#fff3d9"],
};
const STATUS: Record<string, string> = { none: "참여 가능", waiting: "기다리는 중", closed: "마감", confirm: "확정 필요", expired: "혜택 종료", basic: "기본 혜택", confirmed: "방문 확정", visited: "도착 완료", noshow: "노쇼" };

function PosterSheet({ e, onClose }: { e: EventView | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (e && !d.open) d.showModal();
    if (!e && d.open) d.close();
  }, [e]);
  return (
    <dialog ref={ref} className="msheet" onClose={onClose} onClick={(ev) => ev.target === ref.current && onClose()} aria-label="이벤트 포스터">
      {e && <><span className="grab" aria-hidden="true" /><Poster p={e} /><button type="button" className="go" onClick={onClose}>닫기</button></>}
    </dialog>
  );
}

export default function MobileApp() {
  const { s, elapsed, game, events, stage, host } = useNight();
  const [tab, setTab] = useState<Tab>("today");
  const [open, setOpen] = useState<EventShop | null>(null);
  const [poster, setPoster] = useState<EventShop | null>(null);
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
  const join = (id: EventShop) => {
    if (left <= 0) return;
    if (!s.profiled) {
      setWant(id);
      setEditing(true);
    } else act({ type: "join", shop: id });
  };
  const ready = events.filter((e) => stage(e) === "confirm");
  const mine = events.filter((e) => ["confirmed", "visited"].includes(stage(e)));
  const clock = game.started ? game.clock : "18:30";

  return (
    <div className="mstage">
      <div className="mphone">
        <div className="status" aria-hidden="true">
          <b>{clock}</b>
          <span className="island" />
          <span className="sys">
            <svg viewBox="0 0 18 12" width="18" height="12"><path d="M1 9h2v2H1zm4-2h2v4H5zm4-2h2v6H9zm4-3h2v9h-2z" fill="currentColor" /></svg>
            <svg viewBox="0 0 26 12" width="26" height="12"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5" /><rect x="2" y="2" width="16" height="8" rx="1.6" fill="currentColor" /><rect x="23" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".5" /></svg>
          </span>
        </div>

        <header className="appbar">
          <div>
            <small>고척스카이돔 · 골목점등</small>
            <h1>{TITLE[tab]}</h1>
          </div>
          <button type="button" className="me" onClick={() => setTab("me")} aria-label="내 티켓 보기">
            <Face look={s.me.look} team={s.profiled ? s.me.team : TEAMS[0]} size={36} />
          </button>
        </header>

        <main className="mscroll" key={tab}>
          {tab === "today" && (
            <>
              <div className="mgame"><GameBar game={game} host={host} /></div>
              <div className="sechead"><h2>기다릴 장면</h2><span>{left > 0 ? `참여 ${left}번 남음` : "참여를 모두 썼어요"}</span></div>
              <div className="mevents">{events.map(card)}</div>
              <p className="foot">가게와 사장님, 이벤트와 혜택은 모두 시연용 가상 정보예요. 실제 가게와 관계없어요.</p>
            </>
          )}
          {tab === "relay" && <div className="mrelay"><Relay game={game} /></div>}
          {tab === "map" && (
            <>
              <RealMap lit={ALL} stars={Object.keys(s.mine) as ShopId[]} />
              <div className="sechead"><h2>돔에서 걸어서</h2><span>{walkMinutes("guksu")}~{walkMinutes("baekban")}분</span></div>
              <ul className="mlist">
                {SHOPS.map((x) => (
                  <li key={x.id}>
                    <i className="ico" style={{ background: SHOP_COLOR[x.id][0], color: SHOP_COLOR[x.id][1] }}>{x.sign}</i>
                    <span><b>{x.name}</b><small>{x.usual ? `가상 가게 · 평소 ${x.usual} 마감` : "가상 사장님 · 시연 주인공"}</small></span>
                    <em>{walkMinutes(x.id)}분</em>
                  </li>
                ))}
              </ul>
              <div className="sechead"><h2>근처 행사</h2></div>
              <ul className="mlist city">{CITY_EVENTS.map((c) => <li key={c.title}><span><b>{c.title}</b><small>{c.when}, {c.place}</small></span></li>)}</ul>
              <p className="foot">지도 © OpenStreetMap 기여자. 가게 다섯 곳은 모두 가상이고, 평소 마감 시간과 지도 위 자리는 체험용 예시예요. 행사는 서울시 문화행사 정보(OA-23041)입니다.</p>
            </>
          )}
          {tab === "me" && (
            <>
              <button type="button" className="mcard who" onClick={() => setEditing(true)}>
                <Face look={s.me.look} team={s.profiled ? s.me.team : TEAMS[0]} size={60} />
                <span>{s.profiled ? <><b>{displayName(s.me)}</b><TeamTag team={s.me.team} /></> : <b>프로필 만들기</b>}<small>단골 온도 <Temp t={s.me.temp} /></small></span>
                <i aria-hidden="true">›</i>
              </button>
              <div className="mcard chances">
                <span className="balls" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < total - left ? "used" : undefined} />)}</span>
                <p><b>{left > 0 ? `${left}번 더 참여할 수 있어요` : "오늘 참여를 모두 썼어요"}</b><small>티켓 1장에 {total}번{total < 3 && ", 단골 온도가 35도보다 낮아요"}</small></p>
              </div>
              <div className="sechead"><h2>내 쿠폰</h2></div>
              {mine.length === 0 && <p className="empty">방문을 확정하면 여기에 QR 쿠폰이 생겨요.</p>}
              {mine.map((e) => (
                <div key={e.shop} className="mcard coupon">
                  <Qr value={`golmok:${e.shop}:${s.me.id}`} size={104} label="가게에서 보여 줄 방문 인증 QR" />
                  <p><b>{e.name}</b>{e.benefit}<small>{stage(e) === "visited" ? "도착 완료" : `경기 뒤 ${ARRIVE_MINUTES}분 안에, 걸어서 ${walkMinutes(e.shop)}분`}</small></p>
                </div>
              ))}
              <button type="button" className="link" onClick={resetAll}>체험 기록 지우고 처음부터</button>
            </>
          )}
        </main>

        {ready.length > 0 && (
          <div className="malert" role="status">
            <p><b>{CONDITIONS[ready[0].condition].short}, 이뤄졌어요!</b><span>{ready[0].name} · {mmss(confirmLeft(ready[0].condition, elapsed))} 안에 확정</span></p>
            <button type="button" className="go" onClick={() => act({ type: "confirm", shop: ready[0].shop })}>방문 확정</button>
          </div>
        )}

        <nav className="tabbar" aria-label="앱 메뉴">
          {(Object.keys(LABEL) as Tab[]).map((t) => (
            <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[t]}</svg>
              <span>{LABEL[t]}</span>
              {t === "today" && ready.length > 0 && <i className="dot" />}
            </button>
          ))}
        </nav>
        <span className="home" aria-hidden="true" />

        <Toasts />
      </div>

      <PosterSheet e={events.find((e) => e.shop === poster) ?? null} onClose={() => setPoster(null)} />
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
    </div>
  );

  function card(e: EventView) {
    const st = stage(e);
    const min = confirmLeft(e.condition, elapsed);
    const { sign, usual } = SHOPS.find((x) => x.id === e.shop)!;
    const [bg, fg] = SHOP_COLOR[e.shop];
    return (
      <article key={e.shop} className={`mev ${st}`}>
        <header>
          <i className="ico" style={{ background: bg, color: fg }}>{sign}</i>
          <div><h3>{e.name}</h3><p>{e.adult ? "성인만 · " : ""}{usual ? `평소 ${usual} 마감 → 23:30까지` : "가상 사장님 · 23:30까지"}</p></div>
          <span className={`pill ${st}`}>{STATUS[st]}</span>
        </header>
        <div className="deal">
          <p className="cond">{e.when}</p>
          <p className="benefit">{e.benefit}</p>
        </div>
        <GuestStack e={e} onOpen={() => setOpen(e.shop)} />
        {st === "none" && <button type="button" className="go" disabled={left <= 0} onClick={() => join(e.shop)}>{left > 0 ? "참여하기" : "참여를 모두 썼어요"}</button>}
        {st === "waiting" && <p className="state wait"><i aria-hidden="true" /><span>{game.started ? <>{CONDITIONS[e.condition].waiting}<small>{chaseText(e.condition, game.frame)}</small></> : "참여했어요. 경기 시작을 기다리는 중"}</span></p>}
        {st === "closed" && <p className="state">{resultOf(e.condition, elapsed) === "hit" ? "이미 이뤄져서 참여가 끝났어요" : "경기가 끝나 참여를 닫았어요"}</p>}
        {st === "confirm" && (
          <div className="confirm">
            <p><b>이뤄졌어요! 오늘 들를 수 있나요?</b>확정하고 안 오면 단골 온도가 {-TEMP.noshow}도 내려가요.</p>
            <div className="timer"><i style={{ width: `${(min / CONFIRM_MINUTES) * 100}%` }} /><span>{mmss(min)} 남음</span></div>
            <button type="button" className="go" onClick={() => act({ type: "confirm", shop: e.shop })}>방문 확정하기</button>
          </div>
        )}
        {st === "expired" && <p className="state">{CONFIRM_MINUTES}분이 지나 혜택은 닫혔어요. 그래도 들르면 <b>{e.basic}</b>{josa(e.basic, "을", "를").slice(e.basic.length)} 드려요.</p>}
        {st === "basic" && <p className="state">이번에는 나오지 않았어요. 그래도 들르면 <b>{e.basic}</b>{josa(e.basic, "을", "를").slice(e.basic.length)} 드려요.</p>}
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
                  <p>경기가 끝나면 {ARRIVE_MINUTES}분 안에 오세요. 걸어서 {walkMinutes(e.shop)}분이에요.</p>
                  {min > 0 && <button type="button" className="link" onClick={() => act({ type: "cancel", shop: e.shop })}>확정 취소</button>}
                </>
              )}
            </div>
          </div>
        )}
        {st === "visited" && <p className="state good"><b>도착! {e.benefit} 받았어요.</b> 단골 온도가 {TEMP.visit}도 올랐어요.</p>}
        {st === "noshow" && <p className="state bad"><b>확정하고 가지 않았어요.</b> 단골 온도가 {-TEMP.noshow}도 내려갔어요.</p>}
        <button type="button" className="link poster-link" onClick={() => setPoster(e.shop)}>포스터 보기</button>
      </article>
    );
  }
}
