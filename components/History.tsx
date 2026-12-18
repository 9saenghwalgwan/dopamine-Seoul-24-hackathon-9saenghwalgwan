import { BENEFITS, CONDITIONS } from "@/lib/data";
import type { Past } from "@/lib/room";

/** 지난 경기의 참여와 방문. 다음 주에 열지, 무엇을 걸지 정하는 근거 */
export function History({ list }: { list: Past[] }) {
  const last = list.at(-1)!;
  return (
    <section>
      <h2>지난번에는 {last.joined}명이 참여하고 {last.hit ? <>{last.visited}명이 왔습니다</> : <>그 장면이 나오지 않았습니다</>}</h2>
      <p>{last.hit ? `참여한 손님 100명 중 ${Math.round((last.visited / last.joined) * 100)}명꼴로 가게에 왔습니다. 이벤트를 걸 때 이 비율로 계산합니다.` : "더 자주 나오는 장면으로 바꾸면 손님이 혜택을 받을 기회가 늘어납니다."}</p>
      <div className="weekwrap">
        <table className="past">
          <thead><tr><th>지난 경기</th><th>이벤트</th><th>결과</th><th>참여</th><th>온다고 함</th><th>실제로 옴</th></tr></thead>
          <tbody>
            {[...list].reverse().map((p) => (
              <tr key={p.game}><td>{p.game}번째</td><td>{CONDITIONS[p.condition].short}, {BENEFITS[p.benefit].label}</td><td>{p.hit ? "나옴" : "안 나옴"}</td><td>{p.joined}명</td><td>{p.hit ? `${p.confirmed}명` : "-"}</td><td>{p.hit ? `${p.visited}명` : "-"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">예시 참가자와 실제로 참여한 사람을 합한 값입니다.</p>
    </section>
  );
}
