"use client";
/** 참여자 프로필. 다른 사람의 이력과 온도는 아이디로 만든 시연용 예시이고, 내 것은 이 기기의 실제 기록이다 */
import { COND, ME_ID, profileOf, statsOf, type Past } from "@/lib/jd/model";
import { useJd, type EvView } from "@/lib/jd/store";
import { Avatar, Demo, Face, Modal } from "./parts";

export interface Person { id: string; team: string }

const LABEL: Record<Past["state"], string> = { visited: "방문 완료", joined: "응모만 함", noshow: "확정하고 못 감" };

/** 내 응모를 참여 이력으로 */
export const myPast = (views: EvView[]): Past[] => views.filter((v) => v.mine).map((v) => ({
  day: "오늘", shop: v.ev.shop, cond: v.ev.cond, state: v.visited ? "visited" : v.stage === "noshow" ? "noshow" : "joined", hit: v.result === "hit", perk: v.visited && v.perkOk,
}));

/** 응모, 조건 달성, 방문 횟수 */
export function PastStats({ past }: { past: Past[] }) {
  const n = statsOf(past);
  return (
    <>
      <div className="j-kpis">
        <div><small>응모</small><b>{n.joined}번</b></div>
        <div className="hl"><small>조건 달성</small><b>{n.hit}번</b></div>
        <div><small>가게 방문</small><b>{n.visits}번</b></div>
      </div>
      {n.hit > 0 && <p className="j-muted">{n.perks === n.hit ? "조건이 이뤄질 때마다 가게에 가서 조건 혜택까지 받았어요." : n.perks ? `조건이 이뤄진 ${n.hit}번 중 ${n.perks}번은 가게에 가서 조건 혜택까지 받았어요.` : "조건이 이뤄졌지만 아직 받은 조건 혜택은 없어요."}</p>}
    </>
  );
}

export function PersonDialog({ p, onClose }: { p: Person | null; onClose: () => void }) {
  const { temp, events, view } = useJd();
  if (!p) return null;
  const me = p.id === ME_ID, other = profileOf(p.id);
  const past: Past[] = me
    ? myPast(events.map(view))
    : other.past;
  return (
    <Modal open onClose={onClose} title={me ? "내 프로필" : `${p.id}님 프로필`}>
      <section className="j-card j-prof">
        {me ? <Avatar size={52} badge={false} /> : <Face id={p.id} team={p.team} />}
        <div><b>{p.id}</b><small>응원 팀 · {p.team}</small></div>
        <div className="j-temp"><small>단골 온도</small><strong>{(me ? temp : other.temp).toFixed(1)}°C</strong></div>
      </section>
      <PastStats past={past} />
      <div className="j-sec">
        <b>참여 이력 {!me && <Demo />}</b>
        {past.length === 0 && <p className="j-muted">아직 참여한 이벤트가 없어요.</p>}
        <ul className="j-hist">
          {past.map((x, i) => (
            <li key={i}><div><b>{x.shop}</b><small>{x.day} · {COND[x.cond].short}{x.hit && <i> 달성</i>}</small></div><em className={x.state}>{LABEL[x.state]}</em></li>
          ))}
        </ul>
      </div>
      <p className="j-muted">온도는 36.5도에서 시작해 방문하면 0.5도 오르고, 확정하고 오지 않으면 2.0도 내려가요. 전화번호와 티켓은 다른 사람에게 보이지 않아요.</p>
    </Modal>
  );
}
