"use client";
/**
 * 사장님 따라 하기. 점등이가 화면을 돌아다니며 예시 이벤트 하나를 끝까지 만들어 보인다.
 * 화면의 진짜 단추를 대신 누르고, 끝나면 사장님이 넣어 둔 내용으로 되돌린다.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useJd, type OTab } from "@/lib/jd/store";
import { Mascot, type Mood } from "./Brand";

interface Step { tab: OTab; at: string; say: string; more: string; press?: string; mood?: Mood }
const STEPS: Step[] = [
  { tab: "prep", at: ".j-shopline", say: "먼저 우리 가게 숫자를 넣어요", more: "평소 닫는 시각, 직원 수, 재료값만 있으면 돼요. 지금은 예시 숫자로 해 볼게요." },
  { tab: "prep", at: ".j-times", press: ".j-times button:nth-of-type(4)", say: "몇 시까지 열지 골라요", more: "시각마다 몇 테이블이 와야 본전인지 나와요. 밤 11시 반을 골라 볼게요." },
  { tab: "prep", at: ".j-ask .j-step", say: "몇 테이블쯤 더 올까요?", more: "빼기와 더하기로 정해요. 처음에는 지난 경기 날 평균이 들어 있어요." },
  { tab: "prep", at: ".j-judge", say: "열지 말지 알려 드려요", more: "초록색이면 열어 볼 만하고, 붉은색이면 쉬는 게 나아요. 남는 돈도 함께 나와요." },
  { tab: "prep", at: ".j-decide .org", press: ".j-decide .org", say: "정했으면 이 단추를 눌러요", more: "나중에 다시 바꿀 수 있어요. 제가 눌러 볼게요." },
  { tab: "prep", at: ".j-ask .org", press: ".j-ask .org", say: "이제 이벤트를 걸러 가요", more: "열기로 했으니 손님을 부를 차례예요." },
  { tab: "make", at: ".j-presets button:nth-of-type(2)", press: ".j-presets button:nth-of-type(2)", say: "추천에서 하나만 골라요", more: "홈런이 나오면 떡볶이를 드리는 이벤트로 해 볼게요. 직접 만들 수도 있어요." },
  { tab: "make", at: "[data-step='4']", press: "[data-step='4'] .org", say: "몇 명까지 받을지 정해요", more: "이만큼 신청하면 저절로 마감돼요. 30명으로 둘게요." },
  { tab: "make", at: ".j-nightly", say: "남는 돈을 확인해요", more: "홈런이 나온 날과 안 나온 날이 따로 나와요. 손해면 바꿀 방법도 알려 드려요." },
  { tab: "make", at: ".j-cta .org", press: ".j-cta .org", say: "마음에 들면 올려요", more: "앱에 내는 돈은 없어요. 경기 전까지 고치거나 내릴 수 있어요." },
  { tab: "make", at: ".j-sharetxt", say: "이벤트가 걸렸어요! 손님께 알려요", more: "문구를 복사해 단골 단체방에 붙여넣거나, 포스터를 인쇄해 가게에 붙여요.", mood: "hit" },
  { tab: "guests", at: ".j-today", say: "오실 손님은 여기서 봐요", more: "경기 날 이 화면만 보면 몇 분이 오고 무엇을 드릴지 알 수 있어요." },
];
const LAST = STEPS.length + 1;

interface Box { x: number; y: number; w: number; h: number }
const PAD = 7, MASCOT = 78, MAX_H = 330;

export function OwnerTour({ web }: { web?: boolean }) {
  const { s, act, loaded } = useJd();
  const n = s.tour?.step ?? 0;
  const show = loaded && s.owner && (!!s.tour || !s.toured);
  const step = n > 0 && n < LAST ? STEPS[n - 1] : null;
  const root = useRef<HTMLDivElement>(null), bub = useRef<HTMLDivElement>(null), main = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState<Box | null>(null), [size, setSize] = useState({ w: 0, h: 0, b: 190 }), [poke, setPoke] = useState(false);
  const busy = useRef(false);

  const find = useCallback((q: string) => root.current?.parentElement?.querySelector<HTMLElement>(`.j-own ${q}`) ?? null, []);
  // 짚을 곳을 찾아 화면 안으로 옮기고, 움직이는 동안 따라간다
  useLayoutEffect(() => {
    if (!show) return;
    setPoke(false);
    busy.current = false;
    if (!step) setBox(null);
    const measure = () => {
      const r = root.current;
      if (!r) return;
      const R = r.getBoundingClientRect(), k = R.width / r.offsetWidth || 1;
      setSize((o) => { const v = { w: r.offsetWidth, h: r.offsetHeight, b: bub.current?.offsetHeight ?? 190 }; return o.w === v.w && o.h === v.h && o.b === v.b ? o : v; });
      const el = step && find(step.at);
      if (!el) return;
      const T = el.getBoundingClientRect();
      const b = { x: (T.left - R.left) / k - PAD, y: (T.top - R.top) / k - PAD, w: T.width / k + PAD * 2, h: Math.min(MAX_H, T.height / k + PAD * 2) };
      setBox((o) => (o && Math.abs(o.x - b.x) + Math.abs(o.y - b.y) + Math.abs(o.w - b.w) + Math.abs(o.h - b.h) < 1 ? o : b));
    };
    const reveal = () => {
      const el = step && find(step.at), box = el?.closest<HTMLElement>(".j-scroll, .j-wmain");
      if (!el || !box || el.closest(".j-cta")) return;
      const k = box.getBoundingClientRect().width / box.offsetWidth || 1;
      box.scrollTop += (el.getBoundingClientRect().top - box.getBoundingClientRect().top) / k - 24;
    };
    reveal(); measure();
    let i = 0;
    const id = setInterval(() => { i++; if (i === 1 || i === 8) reveal(); measure(); }, 100);
    return () => clearInterval(id);
  }, [show, step, find, web]);
  useEffect(() => { if (show) main.current?.focus({ preventScroll: true }); }, [show, n]);

  if (!show) return null;
  const next = () => {
    if (busy.current) return;
    if (!step) return act.tourStart();
    busy.current = true;
    const move = () => { if (STEPS[n] && STEPS[n].tab !== step.tab && !step.press) act.setOTab(STEPS[n].tab); act.tourStep(n + 1); };
    if (!step.press) return move();
    // 점등이가 그 자리로 가서 대신 누른다
    setPoke(true);
    setTimeout(() => { find(step.press!)?.click(); move(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650);
  };

  const { w, h } = size, right = n % 2 === 0, bh = size.b;
  let bx = 12, by = Math.max(20, (h - bh) / 2 + 30), bw = Math.min(w - 24, 400), mx = w / 2 - 55, my = by - 112, mw = 110;
  let hole = box?.h ?? 0;
  if (!step) bx = (w - bw) / 2;
  if (step && box) {
    mw = MASCOT;
    const beside = web && (w - box.x - box.w > 400 ? "r" : box.x > 620 ? "l" : "");
    if (beside) {
      bw = 310;
      by = Math.min(h - bh - 16, Math.max(16, box.y));
      mx = beside === "r" ? box.x + box.w + 10 : box.x - MASCOT - 10;
      bx = beside === "r" ? mx + MASCOT + 8 : mx - bw - 8;
      my = by + 6;
    } else {
      bw = Math.min(w - 24 - MASCOT - 6, 330);
      // 위아래 어디에도 말풍선이 들어가지 않는 작은 화면에서는 밝은 칸을 줄인다
      if (box.y + hole + 12 + bh >= h - 8 && box.y - bh - 12 < 8) hole = Math.max(90, h - bh - 22 - box.y);
      const below = box.y + hole + 12;
      by = below + bh < h - 8 ? below : Math.max(8, box.y - bh - 12);
      const left = web ? Math.max(12, Math.min(w - bw - MASCOT - 18, box.x)) : 12;
      mx = right ? left + bw + 6 : left;
      bx = right ? left : left + MASCOT + 6;
      my = by + bh - MASCOT * 1.15;
    }
    if (poke) {
      const p = find(step.press!)?.getBoundingClientRect(), R = root.current!.getBoundingClientRect(), k = R.width / root.current!.offsetWidth || 1;
      if (p) { mx = (p.left + p.width / 2 - R.left) / k - MASCOT / 2; my = (p.top + p.height / 2 - R.top) / k - MASCOT * 0.75; }
    }
  }
  const last = n === LAST;
  return (
    <div ref={root} className="j-tour" onKeyDown={(e) => {
      if (e.key === "Escape") act.tourEnd();
      if (e.key !== "Tab") return;
      const b = [...(bub.current?.querySelectorAll("button") ?? [])], i = b.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault();
      b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length]?.focus();
    }}>
      {step && box ? <button type="button" tabIndex={-1} aria-hidden="true" className={`hole${poke ? " poke" : ""}`} style={{ left: box.x, top: box.y, width: box.w, height: hole }} onClick={next} /> : <div className="dim" />}
      <div className={`who${poke ? " poke" : ""}`} style={{ width: mw, transform: `translate(${mx}px, ${my}px)` }} aria-hidden="true"><div key={n}><Mascot mood={last ? "hit" : step?.mood ?? "on"} size={mw} /></div></div>
      <div ref={bub} key={n} role="dialog" aria-modal="true" aria-labelledby="j-tour-t" aria-describedby="j-tour-d" className={`say${poke ? " poke" : ""}`} style={{ left: bx, top: by, width: bw }}>
        {step && <small>{n} / {STEPS.length} · 연습이에요</small>}
        <b id="j-tour-t">{last ? "사장님, 다 만들었어요!" : step ? step.say : "안녕하세요, 점등이예요!"}</b>
        <p id="j-tour-d">{last ? "방금 것은 연습이라 손님에게 보이지 않고, 넣어 둔 내용도 그대로예요. 이제 사장님 이벤트를 만들어 보세요." : step ? step.more : "예시 이벤트 하나를 같이 만들어 볼게요. ‘다음’만 누르시면 제가 대신 눌러 보여 드려요. 1분이면 돼요."}</p>
        <div>
          {last ? (
            <><button type="button" className="sub" onClick={act.tourStart}>다시 보기</button><button ref={main} type="button" className="main" onClick={() => act.tourEnd()}>내가 해 볼게요</button></>
          ) : (
            <><button type="button" className="sub" onClick={() => act.tourEnd()}>{step ? "그만 보기" : "건너뛰기"}</button><button ref={main} type="button" className="main" onClick={next}>{step ? "다음" : "같이 해 보기"}</button></>
          )}
        </div>
      </div>
    </div>
  );
}

/** 언제든 다시 볼 수 있는 단추 */
export function TourButton() {
  const { act } = useJd();
  return <button type="button" className="j-tourbtn" onClick={act.tourStart}><Mascot mood="on" size={26} />사용법 보기</button>;
}
