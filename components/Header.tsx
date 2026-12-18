import Link from "next/link";
import { Logo } from "./jd/Brand";

export function Header({ at }: { at?: "owner" | "fan" }) {
  return (
    <header className="top">
      <Link href="/about/" className="logo">
        <Logo size={30} />
        골목점등
      </Link>
      <nav aria-label="화면 바꾸기">
        <Link href="/owner/" aria-current={at === "owner" ? "page" : undefined}>사장님</Link>
        <Link href="/fan/" aria-current={at === "fan" ? "page" : undefined}>손님</Link>
      </nav>
    </header>
  );
}
