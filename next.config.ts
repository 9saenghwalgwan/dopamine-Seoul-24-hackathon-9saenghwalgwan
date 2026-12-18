import type { NextConfig } from "next";

const config: NextConfig = {
  trailingSlash: true,
  devIndicators: false,
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // 개발 중에 localhost와 127.0.0.1을 서로 다른 기기처럼 열어 보려고
  allowedDevOrigins: ["127.0.0.1"],
};
export default config;
