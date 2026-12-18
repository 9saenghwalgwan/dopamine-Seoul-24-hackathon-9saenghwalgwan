"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { ALLEY } from "@/lib/alley";
import { SPOT } from "@/components/AlleyMap";
import { SHOPS, type ShopId } from "@/lib/data";

// 고척스카이돔 중심. alley.ts의 미터 좌표를 위도·경도로 바꿀 때 기준으로 쓴다.
const DOME: [number, number] = [37.49822, 126.86703];
const ll = ([x, y]: [number, number]): [number, number] => [DOME[0] + y / 111320, DOME[1] + x / (111320 * Math.cos((DOME[0] * Math.PI) / 180))];
const PATH = [[14, 102], ...ALLEY].map((p) => ll(p as [number, number]));

/** 실제 지도 위에 돔과 가게 다섯 곳을 올린 지도. 바탕은 어두운 단색 지도(CARTO)로 깔끔하게 */
export function RealMap({ lit, stars }: { lit: ShopId[]; stars: ShopId[] }) {
  const box = useRef<HTMLDivElement>(null);
  const layer = useRef<{ L: typeof import("leaflet"); group: import("leaflet").LayerGroup } | null>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !box.current) return;
      map = L.map(box.current, { zoomControl: false, attributionControl: false, zoomSnap: 0.25 }).fitBounds(PATH, { padding: [36, 36], maxZoom: 18 });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(map);
      L.control.attribution({ prefix: false, position: "bottomleft" }).addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>').addTo(map);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      layer.current = { L, group: L.layerGroup().addTo(map) };
      draw();
    })();
    return () => {
      dead = true;
      layer.current = null;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(draw);

  function draw() {
    const cur = layer.current;
    if (!cur) return;
    const { L, group } = cur;
    group.clearLayers();
    L.polyline(PATH, { color: "#ffd970", weight: 3, opacity: 0.9, dashArray: "1 9", lineCap: "round" }).addTo(group);
    L.marker(DOME, { icon: L.divIcon({ className: "rm-dome", html: "<b>고척스카이돔</b>", iconSize: [0, 0] }), interactive: false }).addTo(group);
    for (const s of SHOPS) {
      const html = `<div class="rm-pin${lit.includes(s.id) ? " on" : ""}${stars.includes(s.id) ? " star" : ""}">${s.sign}</div>`;
      L.marker(ll(ALLEY[SPOT[s.id]] as [number, number]), { icon: L.divIcon({ className: "rm-wrap", html, iconSize: [0, 0] }), title: s.name }).addTo(group);
    }
  }

  return <div ref={box} className="realmap" role="application" aria-label="고척스카이돔 앞 골목 지도. 가게 자리는 골목 안의 대략적인 위치입니다" />;
}
