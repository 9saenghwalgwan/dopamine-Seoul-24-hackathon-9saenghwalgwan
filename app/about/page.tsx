"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NightShareChart } from "@/components/Charts";
import { Header } from "@/components/Header";
import { Qr } from "@/components/Qr";
import { Street } from "@/components/Street";
import { SHOPS, SOURCES, type ShopId } from "@/lib/data";
import { resetAll } from "@/lib/store";

const ORDER: ShopId[] = ["guksu", "baekban", "mandu", "gimbap", "me"];

export default function Home() {
  const [n, setN] = useState(0);
  const [fan, setFan] = useState("");
  useEffect(() => {
    setFan(`${location.origin}/fan/`);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(5);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= SHOPS.length) clearInterval(id);
    }, 650);
    return () => clearInterval(id);
  }, []);
  return (
    <main className="home">
      <section className="hero">
        <Header />
        <div className="copy">
          <h1>홈런 치면 떡볶이 1,000원.<br />경기가 끝나도 골목은 켜져 있습니다.</h1>
          <p>사장님은 야구 이벤트를 걸고, 손님은 그 장면을 함께 기다립니다. 다섯 가게가 약속하면 밤 9시에 닫던 골목이 밤 11시 30분까지 불을 켭니다.</p>
          <div className="roles"><Link className="go" href="/fan/">손님으로 참여하기</Link><Link className="ghost" href="/owner/">사장님으로 시작하기</Link></div>
        </div>
        <Street lit={ORDER.slice(0, n)} label="닫혀 있던 다섯 가게의 셔터가 차례로 올라가며 불이 켜지는 골목" />
      </section>
      <div className="paper">
        <section className="flow">
          <h2>일주일 전의 약속이 경기 날 밤 손님이 됩니다</h2>
          <ol>
            <li><h3>일주일 전</h3><p>사장님이 예상 인구를 보고 열 날을 고릅니다. 다섯 가게가 약속하면 함께 늦게 열기로 정해지고, 저마다 이벤트를 겁니다.</p></li>
            <li><h3>경기 날</h3><p>손님은 티켓 한 장으로 세 번까지 참여합니다. 누가 함께 기다리는지 응원 팀과 프로필로 볼 수 있습니다.</p></li>
            <li><h3>경기 뒤</h3><p>그 장면이 나오면 30분 안에 방문을 확정한 손님만 혜택을 받습니다. 약속을 지키면 단골 온도가 오릅니다.</p></li>
          </ol>
        </section>
        <section className="split">
          <div>
            <h2>고척돔 옆 골목은 저녁 손님이 밤까지 이어지지 않습니다</h2>
            <p>저녁에 식당 결제가 100건 있으면 밤 9시 뒤에는 13건만 남습니다. 서울 평균은 26건입니다. 사람이 없어서가 아니라 문을 연 가게가 없어서라고 보고, 여기서 시작합니다.</p>
            <p className="note">저녁(17~21시) 결제 100건당 밤(21~24시) 결제 건수. 서울특별시 공공데이터(열린데이터광장) OA-22175, 2025년, 팀 분석.</p>
          </div>
          <NightShareChart />
        </section>
        <section className="split">
          <div>
            <h2>서울 열린데이터를 이렇게 씁니다</h2>
            <table className="src"><thead><tr><th>자료</th><th>쓰는 곳</th><th>기간</th></tr></thead><tbody>{SOURCES.map((x) => <tr key={x.id}><td><b>{x.name}</b><small>{x.id}</small></td><td>{x.use}</td><td>{x.period}</td></tr>)}</tbody></table>
          </div>
          <div className="phone tall">{fan && <Qr value={fan} size={168} label="손님 화면으로 가는 QR 코드" />}<p><b>휴대폰으로 열기</b>손님 화면은 관중석에서 한 손으로 쓰도록 만들었습니다.</p></div>
        </section>
        <footer>
          <p>가게, 참가자, 경기는 체험용 가상 정보입니다. 인구와 결제 숫자는 실제 공공데이터를 분석한 값입니다.</p>
          <button type="button" className="link" onClick={resetAll}>체험 기록 지우고 처음부터</button>
        </footer>
      </div>
    </main>
  );
}
