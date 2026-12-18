"use client";
import { useEffect, useState } from "react";
import { EventDetail, EventList, MineScreen, ProfileScreen, TicketBar, TicketForm } from "@/components/jd/Guest";
import { LiveBar } from "@/components/jd/Live";
import { MapView } from "@/components/jd/MapView";
import { GuestsScreen, MakeScreen, PrepScreen, ResultScreen } from "@/components/jd/Owner";
import { OwnerTour, TourButton } from "@/components/jd/OwnerTour";
import { Logo, Mascot } from "@/components/jd/Brand";
import { Avatar, Ic, Modal } from "@/components/jd/parts";
import { ARRIVE_SEC, DEADLINE, GAME_LEN, MY_SHOP } from "@/lib/jd/model";
import { StoreProvider, useJd, type OTab, type Tab, type View } from "@/lib/jd/store";

export default function Page() {
  return <StoreProvider><Root /></StoreProvider>;
}

/** 웹/앱 화면 모드. 주소 ?view=web|app 이 먼저, 다음은 저장한 값, 없으면 화면 너비로 정한다. */
function useView(): [View | null, (v: View) => void] {
  const [view, setView] = useState<View | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("view");
    let saved: string | null = null;
    try { saved = localStorage.getItem("jd-view"); } catch {}
    const v = q === "web" || q === "app" ? q : saved === "web" || saved === "app" ? saved : matchMedia("(max-width: 767px)").matches ? "app" : "web";
    setView(v as View);
  }, []);
  const set = (v: View) => {
    setView(v);
    try { localStorage.setItem("jd-view", v); } catch {}
    const u = new URL(location.href);
    u.searchParams.set("view", v);
    history.replaceState(null, "", u);
  };
  return [view, set];
}

function Root() {
  const [view, setView] = useView();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width: 600px)");
    const f = () => setNarrow(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  if (!view) return <div className="jd jd-loading"><Mascot mood="off" size={96} /></div>;
  return (
    <div className={`jd ${view === "app" ? "jd-app" : "jd-web"}${narrow ? " narrow" : ""}`}>
      {!(view === "app" && narrow) && <ViewSwitch view={view} setView={setView} floating />}
      {view === "app"
        ? <div className="j-stage"><div className="j-device"><div className="j-screen"><div className="j-island" aria-hidden="true" /><div className="j-status" aria-hidden="true"><span>9:41</span><span>●●● ▮</span></div><AppShell view={view} setView={setView} /></div></div><p className="j-cap">골목점등 · 앱 화면 <span>모든 가게·참여자·경기는 시연용 가상 정보예요</span></p></div>
        : <div className="j-screen web"><WebShell view={view} setView={setView} /></div>}
    </div>
  );
}

function ViewSwitch({ view, setView, floating }: { view: View; setView: (v: View) => void; floating?: boolean }) {
  return (
    <div className={`j-viewsw${floating ? " fl" : ""}`} role="group" aria-label="화면 모드">
      <button type="button" className={view === "app" ? "on" : ""} onClick={() => setView("app")} aria-pressed={view === "app"}>{Ic.phone()} 앱</button>
      <button type="button" className={view === "web" ? "on" : ""} onClick={() => setView("web")} aria-pressed={view === "web"}>{Ic.laptop()} 웹</button>
    </div>
  );
}

function GameChip() {
  const { t } = useJd();
  return <span className="j-chip">{t === null ? "오늘 19:00 홈경기 · 응모 가능" : t < DEADLINE ? "1회 진행 중 · 곧 응모 마감" : t < GAME_LEN ? "경기 중 · 늦참 환영 응모 가능" : t < GAME_LEN + ARRIVE_SEC ? "경기 끝 · 늦참 환영 응모 가능" : "오늘 이벤트 끝"}</span>;
}

function OwnerToggle() {
  const { s, act } = useJd();
  return (
    <button type="button" className={`j-tg${s.owner ? " on" : ""}`} onClick={() => act.setOwner(!s.owner)} aria-pressed={s.owner}>
      사장님 모드 <i />
    </button>
  );
}

function useDetail() {
  const { events, view, act } = useJd();
  const [open, setOpen] = useState<string | null>(null);
  const ev = events.find((e) => e.id === open);
  const pick = (id: string) => { act.select(id); setOpen(id); };
  return { pick, detail: ev ? view(ev) : null, close: () => setOpen(null) };
}

const OTABS: { id: OTab; label: string; icon: (on?: boolean) => React.ReactNode }[] = [
  { id: "prep", label: "오늘 준비", icon: Ic.prep },
  { id: "make", label: "이벤트 걸기", icon: Ic.make },
  { id: "guests", label: "손님 확인", icon: Ic.people },
  { id: "result", label: "결과 보기", icon: Ic.chart },
];
const TABS: { id: Tab; label: string; web: string; icon: (on?: boolean) => React.ReactNode }[] = [
  { id: "map", label: "지도", web: "지도 (이벤트 찾기)", icon: Ic.map },
  { id: "mine", label: "내 이벤트", web: "내 이벤트", icon: Ic.cal },
  { id: "me", label: "프로필", web: "프로필", icon: Ic.user },
];

/* ================= 앱 화면 ================= */
function AppShell({ view, setView }: { view: View; setView: (v: View) => void }) {
  const { s, events, view: vw, act, alerts } = useJd();
  const { pick, detail, close } = useDetail();
  const [ticket, setTicket] = useState(false);
  const views = events.map(vw);
  const mineCount = views.filter((v) => v.mine && v.stage !== "visited").length;

  if (s.owner) {
    const Scr = { prep: PrepScreen, make: MakeScreen, guests: GuestsScreen, result: ResultScreen }[s.otab];
    return (
      <div className="j-app owner">
        <header className="j-oband"><span>{Ic.store()} 사장님 화면 · <b>{MY_SHOP.shop}</b></span><button type="button" className="j-toguest" onClick={() => act.setOwner(false)}>손님 화면 보기</button></header>
        <div className="j-trow"><h1 className="j-title">{OTABS.find((x) => x.id === s.otab)!.label}</h1><TourButton /></div>
        <main className="j-scroll"><Scr key={s.tour ? "tour" : "own"} /></main>
        <nav className="j-tabs four">
          {OTABS.map((x) => <button type="button" key={x.id} className={s.otab === x.id ? "on" : ""} onClick={() => act.setOTab(x.id)}>{x.icon(s.otab === x.id)}{x.label}</button>)}
        </nav>
        <OwnerTour />
      </div>
    );
  }
  return (
    <div className="j-app">
      {s.tab === "map" ? (
        <>
          <header className="j-hd">
            <span className="j-sel">고척돔 앞 · 경인로47길</span>
            <span className="j-hr"><Avatar /><button type="button" className="j-bell" onClick={() => act.setTab("mine")} aria-label={`알림 ${alerts.length}개`}>{Ic.bell()}{alerts.length > 0 && <u>{alerts.length}</u>}</button></span>
          </header>
          <div className="j-row2"><GameChip /><OwnerToggle /></div>
          <LiveBar />
          <div className="j-mapbox"><MapView views={views} sc0={0.48} c0={[1010, 240]} onPick={pick} /></div>
          <section className="j-sheet">
            <span className="j-grab" />
            <div className="j-sht"><span>연장전 이벤트 예시 ({views.length})</span></div>
            <EventList views={views} onOpen={pick} />
          </section>
          <TicketBar onTicket={() => setTicket(true)} />
        </>
      ) : (
        <>
          <header className="j-hd plain"><h1>{s.tab === "mine" ? "내 이벤트" : "프로필"}</h1><OwnerToggle /></header>
          <main className="j-scroll">{s.tab === "mine" ? <MineScreen onOpen={pick} /> : <ProfileScreen view={view} setView={setView} />}</main>
        </>
      )}
      <nav className="j-tabs">
        {TABS.map((x) => (
          <button type="button" key={x.id} className={s.tab === x.id ? "on" : ""} onClick={() => act.setTab(x.id)}>
            {x.icon(s.tab === x.id)}{x.label}{x.id === "mine" && mineCount > 0 && <u>{mineCount}</u>}
          </button>
        ))}
      </nav>
      <EventDetail v={detail} onClose={close} />
      <Modal open={ticket} onClose={() => setTicket(false)} title="직관 티켓 등록"><TicketForm /></Modal>
    </div>
  );
}

/* ================= 웹 화면 ================= */
function WebShell({ view, setView }: { view: View; setView: (v: View) => void }) {
  const { s, temp, events, view: vw, act, alerts } = useJd();
  const { pick, detail, close } = useDetail();
  const views = events.map(vw);
  const owner = s.owner;
  const Scr = { prep: PrepScreen, make: MakeScreen, guests: GuestsScreen, result: ResultScreen }[s.otab];
  return (
    <div className={`j-webapp${owner ? " owner" : ""}`}>
      <aside className="j-side">
        <div className="j-logo"><Logo size={40} /><b>골목점등</b></div>
        {owner && <div className="j-oside">{Ic.store()} 사장님 모드<br /><b>{MY_SHOP.shop}</b></div>}
        <nav>
          {owner
            ? OTABS.map((x, i) => <button type="button" key={x.id} className={`j-ni${s.otab === x.id ? " on" : ""}`} onClick={() => act.setOTab(x.id)}>{x.icon(s.otab === x.id)}{i + 1}. {x.label}</button>)
            : TABS.map((x) => <button type="button" key={x.id} className={`j-ni${s.tab === x.id ? " on" : ""}`} onClick={() => act.setTab(x.id)}>{x.icon(s.tab === x.id)}{x.web}{x.id === "mine" && alerts.length > 0 && <u>{alerts.length}</u>}</button>)}
        </nav>
        <div className="j-sbot">
          <ViewSwitch view={view} setView={setView} />
          <button type="button" className={`j-omode${owner ? " back" : ""}`} onClick={() => act.setOwner(!owner)}>{Ic.store()} {owner ? "손님 화면 보기" : "사장님 모드 전환"}</button>
          {!owner && <div className="j-me"><Avatar size={26} /><div><b>고척잠메기</b><small>단골 온도 <em>{temp.toFixed(1)}°C</em></small></div></div>}
        </div>
      </aside>
      {owner ? (
        <main className="j-wmain"><div className="j-trow"><h1 className="j-wtitle">{OTABS.find((x) => x.id === s.otab)!.label}</h1><TourButton /></div><Scr key={s.tour ? "tour" : "own"} web /></main>
      ) : s.tab === "map" ? (
        <>
          <section className="j-lst">
            <div className="j-lh"><h1>경인로47길 이벤트 예시</h1><span className="j-chip sm">오늘 경기 19:00</span></div>
            <LiveBar />
            <EventList views={views} onOpen={pick} web />
            <TicketForm />
          </section>
          <div className="j-wmap"><MapView views={views} sc0={0.75} c0={[1040, 330]} labels route onPick={pick} /></div>
        </>
      ) : (
        <main className="j-wmain"><h1 className="j-wtitle">{s.tab === "mine" ? "내 이벤트" : "프로필"}</h1>{s.tab === "mine" ? <MineScreen web onOpen={pick} /> : <ProfileScreen web view={view} setView={setView} />}</main>
      )}
      <EventDetail v={detail} web onClose={close} />
      {owner && <OwnerTour web />}
    </div>
  );
}
