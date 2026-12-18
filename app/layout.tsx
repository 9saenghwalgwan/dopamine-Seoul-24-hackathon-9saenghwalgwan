import type { Metadata, Viewport } from "next";
import { Do_Hyeon, IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";

const title = Do_Hyeon({ weight: "400", preload: false, variable: "--font-title", display: "swap" });
const body = IBM_Plex_Sans_KR({ weight: ["400", "600"], preload: false, variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  icons: { icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
  title: "골목점등 | 경기가 끝나도 불 켜진 골목",
  description: "사장님은 야구 이벤트를 걸고, 손님은 함께 참여합니다. 다섯 가게가 약속하면 경기 날 골목이 밤 11시 30분까지 불을 켭니다.",
};
export const viewport: Viewport = { themeColor: "#0c2a31", width: "device-width", initialScale: 1 };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${title.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
