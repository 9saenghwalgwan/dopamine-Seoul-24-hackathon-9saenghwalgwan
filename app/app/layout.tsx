import type { Metadata, Viewport } from "next";
import "./jd.css";

export const metadata: Metadata = {
  title: "골목점등 | 경기 날 밤, 불 켜진 골목",
  description: "야구 경기 날 밤, 골목 식당이 이벤트를 걸고 늦게까지 엽니다. 응모하고, 방문을 확정하고, QR로 인증해 혜택을 받으세요.",
  appleWebApp: { capable: true, title: "골목점등", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#fbf5e6", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
