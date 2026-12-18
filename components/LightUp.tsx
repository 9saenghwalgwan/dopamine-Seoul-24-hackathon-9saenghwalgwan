"use client";
import { useEffect, useRef, useState } from "react";
import { SHOPS, type ShopId } from "@/lib/data";
import { Street } from "./Street";

const ALL: ShopId[] = SHOPS.map((s) => s.id);

/** 다섯 번째 가게가 약속하는 순간. 마지막 셔터가 올라가고 전구가 모두 켜진다. */
export function LightUp({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!open) {
      if (d?.open) d.close();
      return setOn(false);
    }
    if (d && !d.open) d.showModal();
    const id = setTimeout(() => setOn(true), 500);
    return () => clearTimeout(id);
  }, [open]);
  return (
    <dialog ref={ref} className="lightup" onClose={onClose} aria-labelledby="lightup-title">
      {open && <Street lit={on ? ALL : ALL.filter((i) => i !== "me")} label="연장순 분식의 셔터가 올라가며 다섯 가게에 모두 불이 켜진다" />}
      <div>
        <h2 id="lightup-title">다섯 번째 불이 켜졌습니다</h2>
        <p>수요일에는 다섯 가게가 모두 밤 11시 30분까지 엽니다.</p>
        <button type="button" className="go" onClick={onClose}>다음: 이벤트 걸기</button>
      </div>
    </dialog>
  );
}
