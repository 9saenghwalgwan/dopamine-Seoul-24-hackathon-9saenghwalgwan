import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "골목점등",
    short_name: "골목점등",
    description: "경기가 끝나도 불 켜진 골목",
    start_url: "/m/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0c2a31",
    theme_color: "#0c2a31",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
