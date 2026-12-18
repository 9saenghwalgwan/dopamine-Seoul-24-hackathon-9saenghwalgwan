import type { NextConfig } from "next";

const config: NextConfig = {
  trailingSlash: true,
  devIndicators: false,
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // 개발 중에 localhost와 127.0.0.1을 서로 다른 기기처럼 열어 보려고
  allowedDevOrigins: ["127.0.0.1"],
  // 첫 화면은 1분 이야기(public/story). 서비스 소개와 데이터 출처는 /about/에 있다
  redirects: async () => [{ source: "/", destination: "/story/", permanent: false }],
  rewrites: async () => [{ source: "/story/", destination: "/story/index.html" }],
};
export default config;
