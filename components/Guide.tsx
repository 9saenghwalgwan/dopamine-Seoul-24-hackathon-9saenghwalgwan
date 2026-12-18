"use client";
import { useEffect, useRef, useState } from "react";

export interface Step {
  /** 이 단계를 하는 메뉴 */
  tab: string;
  /** 밝게 짚을 곳의 data-guide 값 */
  target: string;
  title: string;
  body: string;
  /** 사장님이 실제로 해내면 참이 되고, 다음 단계로 넘어간다 */
  done: boolean;
  /** 누를 것이 화면에 없는 단계에서 쓰는 버튼 */
  cta?: { label: string; run: () => void };
  /** 사장님이 할 일 없이 기다리는 동안 보일 말 */
  wait?: string;
}

const GAP = 18;
const find = (name: string) => document.querySelector<HTMLElement>(`[data-guide="${name}"]`);

/** 위에 붙어 있는 메뉴와 경기 막대가 가리는 높이 */
function covered(el: HTMLElement) {
  if (el.closest(".owner > .tabs")) return 0;
  const h = (q: string) => document.querySelector<HTMLElement>(q)?.offsetHeight ?? 0;
  return h(".owner > .tabs") + (el.closest(".game") ? 0 : h(".paper > .game")) + 14;
}

/**
 * 따라 하기. 지금 누를 곳만 밝게 두고 나머지를 어둡게 한 뒤, 옆에 한두 문장으로 알려 준다.
 * 어두운 곳도 누를 수 있어서, 안내를 무시하고 써도 막히지 않는다.
 */
export function Guide({ steps, at, onAt, tab, tabName, paused, onClose }: { steps: Step[]; at: number; onAt: (n: number) => void; tab: string; tabName: (id: string) => string; paused: boolean; onClose: (finished: boolean) => void }) {
  const ring = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [lost, setLost] = useState(false);
  const was = useRef(tab);
  const step = steps[at];
  const away = step.tab !== tab && !step.done;
  const target = away ? `tab-${step.tab}` : step.target;

  useEffect(() => {
    if (paused || !step.done) return;
    if (at + 1 < steps.length) onAt(at + 1);
    else onClose(true);
  });

  const bring = (smooth = true) => {
    const el = find(target);
    if (!el || !box.current) return;
    const r = el.getBoundingClientRect();
    const top = covered(el);
    // 위에 붙어 있는 것은 화면을 움직여도 자리가 그대로다
    if (el.closest(".game, .owner > .tabs") && r.top >= 0 && r.bottom <= innerHeight) return;
    const room = innerHeight - top - box.current.offsetHeight - GAP * 2;
    if (r.top >= top - 2 && r.bottom <= top + room + 2) return;
    // 짚을 곳이 크면 윗부분을, 작으면 빈 자리의 가운데를 보여 준다
    const calm = !smooth || matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollBy({ top: r.top - top - Math.max(0, (room - r.height) / 2), behavior: calm ? "auto" : "smooth" });
  };

  useEffect(() => {
    if (paused) return;
    let raf = 0;
    const follow = () => {
      raf = requestAnimationFrame(follow);
      const el = find(target);
      const a = ring.current;
      const b = box.current;
      if (!a || !b) return;
      if (!el) return void (a.style.opacity = "0");
      const r = el.getBoundingClientRect();
      const pad = 8;
      a.style.opacity = "1";
      a.style.transform = `translate(${r.left - pad}px, ${r.top - pad}px)`;
      a.style.width = `${r.width + pad * 2}px`;
      a.style.height = `${r.height + pad * 2}px`;
      const w = b.offsetWidth;
      const h = b.offsetHeight;
      const top = covered(el);
      const out = r.bottom < top || r.top > innerHeight;
      setLost((v) => (v === out ? v : out));
      const mid = Math.min(innerWidth - w - 12, Math.max(12, r.left + r.width / 2 - w / 2));
      const side = Math.min(innerHeight - h - 12, Math.max(top, r.top + Math.min(r.height / 2, 120) - h / 2));
      let x = (innerWidth - w) / 2;
      let y = innerHeight - h - 12;
      let from = "none";
      if (!out) {
        if (r.bottom + GAP + h + 8 <= innerHeight) [x, y, from] = [mid, r.bottom + GAP, "up"];
        else if (r.top - GAP - h >= top - 8) [x, y, from] = [mid, r.top - GAP - h, "down"];
        else if (r.left - GAP - w >= 12) [x, y, from] = [r.left - GAP - w, side, "right"];
        else if (r.right + GAP + w + 12 <= innerWidth) [x, y, from] = [r.right + GAP, side, "left"];
      }
      b.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      b.dataset.from = from;
      b.style.setProperty("--tip", `${Math.round(from === "up" || from === "down" ? Math.min(w - 30, Math.max(30, r.left + r.width / 2 - x)) : Math.min(h - 30, Math.max(30, r.top + r.height / 2 - y)))}px`);
    };
    raf = requestAnimationFrame(follow);
    // 메뉴가 바뀌며 화면이 움직인 뒤에도 짚을 곳이 보이게 한다
    const moved = was.current !== tab;
    was.current = tab;
    const ids = (moved ? [700, 1300] : [60, 700]).map((ms) => setTimeout(bring, ms));
    return () => {
      cancelAnimationFrame(raf);
      ids.forEach(clearTimeout);
    };
  }, [target, at, paused, tab]);

  if (paused) return null;
  return (
    <>
      <div className="g-ring" ref={ring} aria-hidden="true"><i /></div>
      <div className="g-box" ref={box} role="region" aria-label="따라 하기 안내">
        <Mascot />
        <div aria-live="polite">
          <small>{at + 1} / {steps.length}</small>
          <h2>{away ? `‘${tabName(step.tab)}’를 눌러 주세요` : step.title}</h2>
          <p>{away ? "누르시면 이어서 알려 드립니다." : step.body}</p>
        </div>
        <div className="g-act">
          {lost ? <button type="button" className="go" onClick={() => bring()}>밝은 곳 보기</button>
            : step.cta && !away ? <button type="button" className="go" onClick={step.cta.run}>{step.cta.label}</button>
            : <b>{(!away && step.wait) || "밝은 곳을 누르세요"}</b>}
          <button type="button" className="link" onClick={() => onClose(false)}>그만 보기</button>
        </div>
      </div>
    </>
  );
}

export const Mascot = () => <span className="mascot" role="img" aria-label="연장순 사장님" />;

const WHAT = [
  ["함께 열기", "옆 가게들과 같은 날 늦게까지 엽니다."],
  ["이벤트 걸기", "“홈런이 나오면 떡볶이 1,000원”처럼 드릴 것을 정합니다."],
  ["손님 확인", "오겠다고 약속한 손님이 몇 명인지 미리 봅니다."],
  ["결과 보기", "몇 명이 왔고 얼마가 남았는지 봅니다."],
];

/** 처음 들어온 사장님에게 한 번만 보이는 소개 */
export function Welcome({ open, onStart, onSkip }: { open: boolean; onStart: () => void; onSkip: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="welcome" onCancel={(e) => { e.preventDefault(); onSkip(); }} aria-labelledby="welcome-title">
      <div className="hi"><Mascot /><h2 id="welcome-title">야구 끝난 밤, 옆 가게들과 함께 늦게 열고 손님을 부르세요</h2></div>
      <p>사장님이 하실 일은 네 가지입니다.</p>
      <ol>{WHAT.map(([t, d], i) => <li key={t}><i>{i + 1}</i><b>{t}</b><span>{d}</span></li>)}</ol>
      <button type="button" className="go" onClick={onStart}>1분 동안 따라 해 보기</button>
      <button type="button" className="link" onClick={onSkip}>혼자 둘러볼게요</button>
    </dialog>
  );
}
