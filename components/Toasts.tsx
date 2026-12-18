"use client";
import { useLink, useNotices } from "@/lib/store";
import { Face } from "./Face";

export function Toasts() {
  const list = useNotices();
  const link = useLink();
  return (
    <div className="toasts" aria-live="polite">
      {list.map((n) => <p key={n.id}>{n.who && <Face look={n.who.look} team={n.who.team} size={34} />}{n.text}</p>)}
      {link === "off" && <p className="offline">연결이 끊겨 이 기기에 먼저 저장하고 있어요</p>}
    </div>
  );
}
