// 겨울 여섯 달을 한 화면에: 공이 튈 때마다 달력 한 칸에 불이 켜진다
import { g, C, E, clamp, mix, seg, rnd, at, alpha, rr, line, txt, grad, glow, burst, tint } from "../art.js";
import { GY, cam, cover, shopFront, bulbs, alleyBack } from "./world2.js";
import { flash, vig, dim, note, comet, trail, snow } from "./kit.js";
import { MO, ICON } from "./part2.js";
const HEAD = ["#b8741a", "#a5372f", "#8a6a16", "#3d7a4a", "#4b6a78", C.red], W = 480, H = 344, ON = (i) => 0.55 + i * 0.75, POS = MO.map((_, i) => [290 + (i % 3) * 510, 204 + Math.floor(i / 3) * 372]);
const LAND = POS.map(([x, y]) => [x + 168, y - H / 2 - 22]);
export const WINTER = 7.4;
export function winter(t, A) {
  cam(800, 470, 1.02, 0, () => {
    alleyBack(800, A); for (const s of [{ x: -120, w: 470, n: "국숫집", wall: "#3a4d5e", aw: [C.yel, C.cream], empty: 1 }, { x: 565, w: 470, n: "고깃집", wall: "#50424a", aw: [C.red, C.cream], empty: 1 }, { x: 1250, w: 470, n: "만둣집", wall: "#2a5561", aw: [C.teal, C.cream], empty: 1 }]) shopFront(s, A, 0.8);
    g.fillStyle = grad(0, GY, 0, 1100, [[0, "#dfeaef"], [1, "#93aebb"]]); g.fillRect(-900, GY, 3500, 500); line([-900, GY, 2600, GY], C.ink, 8);
  });
  dim(0.62, "#0b1822"); snow(A, 80, 0.8);
  MO.forEach(([mon, name, ic], i) => {
    const [x, y] = POS[i], inn = seg(t, 0.02 + i * 0.04, 0.3 + i * 0.04, E.back), on = clamp((t - ON(i)) / 0.16), d = t - ON(i), pop = d > 0 ? 1 + Math.exp(-d * 7) * 0.09 : 1; if (inn <= 0) return;
    if (on) glow(x, y, 380, 0.42 * on, C.gold);
    at(x, y, inn * pop, 0, () => {
      rr(-W / 2 + 6, -H / 2 + 10, W, H, 24, "rgba(4,10,16,.45)"); rr(-W / 2, -H / 2, W, H, 24, tint("#2a3c48", "#fffaf0", on), 8); rr(-W / 2, -H / 2, W, 88, [24, 24, 0, 0], tint("#1b2a34", HEAD[i], on), 8);
      txt(mon, 0, -H / 2 + 48, 64, tint("#7f97a3", C.white, on));
      if (on) alpha(on, () => { at(0, 0, 1.75, Math.sin(A * 1.6 + i) * 0.03, () => ICON[ic]()); txt(name, 0, 124, 54, "#2b2418"); }); else txt("?", 0, 44, 120, "#48606d");
    });
    if (d > 0 && d < 0.35) burst(LAND[i][0], LAND[i][1] + 14, 24, 96, 10, C.gold, 10 * (1 - d / 0.35));
  });
  // 공: 왼쪽 위에서 들어와 여섯 칸을 튀고, 오른쪽 위로 나간다
  const pts = [[-90, 60], ...LAND, [1720, -120]], ts = [0.12, ...MO.map((_, i) => ON(i)), ON(5) + 0.6], where = (s) => { let k = 0; while (k < 6 && s >= ts[k + 1]) k++; const u = clamp((s - ts[k]) / (ts[k + 1] - ts[k])), a = pts[k], b = pts[k + 1]; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - Math.sin(u * Math.PI) * (k === 0 || k === 6 ? 30 : 92)]; };
  if (t > ts[0] && t < ts[7]) comet(trail((v) => where(v * ts[7]), t / ts[7], 12, 0.006), 26, A);
  note("본선 이후 계획 · 예측은 무료"); flash(1 - seg(t, 0, 0.2), "#e6f2f6"); vig(0.25);
}
