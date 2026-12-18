import Link from "next/link";

export function Header({ at }: { at?: "owner" | "fan" }) {
  return (
    <header className="top">
      <Link href="/about/" className="logo">
        <svg viewBox="0 0 24 30" width="20" height="25" aria-hidden="true"><path d="M8 2h8v5H8z" fill="currentColor" /><circle cx="12" cy="17" r="10" fill="#ffd970" stroke="currentColor" strokeWidth="2.4" /></svg>
        골목점등
      </Link>
      <nav aria-label="화면 바꾸기">
        <Link href="/owner/" aria-current={at === "owner" ? "page" : undefined}>사장님</Link>
        <Link href="/fan/" aria-current={at === "fan" ? "page" : undefined}>손님</Link>
      </nav>
    </header>
  );
}
