import type { Metadata, Viewport } from "next";
import "./m.css";

export const metadata: Metadata = {
  title: "골목점등 앱",
  description: "휴대폰 앱처럼 보는 골목점등 손님 화면",
  appleWebApp: { capable: true, title: "골목점등", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#0c2a31", width: "device-width", initialScale: 1, viewportFit: "cover", userScalable: false };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
