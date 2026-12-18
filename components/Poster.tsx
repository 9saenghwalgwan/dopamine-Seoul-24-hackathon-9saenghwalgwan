import { SHOPS, type ShopId } from "@/lib/data";

export interface PosterText { shop: ShopId; name: string; when: string; benefit: string; line: string; limit?: string; adult: boolean }

const TONE: Record<ShopId, [string, string]> = {
  me: ["#1d5560", "#ffd970"], guksu: ["#ffd970", "#123740"], mandu: ["#ff5b3a", "#fff3d9"], gimbap: ["#fff3d9", "#123740"], baekban: ["#1d2d66", "#fff3d9"],
};

/** 다른 가게 포스터에 쓰는 큰 음식 그림 */
function Art({ shop }: { shop: ShopId }) {
  const s = { stroke: "#061a1f", strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (shop === "guksu")
    return (
      <g {...s}>
        <path d="M196 40 262-50M220 48 284-38" stroke="#b9702f" strokeWidth="12" />
        <path d="M30 70h240c0 70-50 110-120 110S30 140 30 70z" fill="#ff5b3a" />
        <ellipse cx="150" cy="70" rx="120" ry="28" fill="#fff3d9" />
        <path d="M60 66c20-16 30 16 50 0s30 16 50 0 30 16 50 0 20 8 34 2M84 80c20-12 30 12 50 0s30 12 50 0 24 6 34 0" fill="none" strokeWidth="4" />
        <circle cx="118" cy="62" r="17" fill="#fff" /><circle cx="118" cy="62" r="8" fill="#ffb52e" strokeWidth="3" />
      </g>
    );
  if (shop === "mandu")
    return (
      <g {...s}>
        <rect x="30" y="126" width="240" height="54" rx="8" fill="#b9702f" /><rect x="30" y="76" width="240" height="50" rx="8" fill="#dba664" />
        <path d="M48 76c0-44 62-44 62 0zM116 76c0-52 70-52 70 0zM192 76c0-44 62-44 62 0z" fill="#fff9ec" />
        <path d="M79 46v12M72 49l4 10M86 49l-4 10M151 40v14M143 43l5 11M159 43l-5 11M223 46v12M216 49l4 10M230 49l-4 10" strokeWidth="3" />
        <path d="M84 22c-12-14 12-22 0-36M150 14c-12-14 12-22 0-36M218 22c-12-14 12-22 0-36" fill="none" stroke="#fff3d9" strokeWidth="8" />
      </g>
    );
  return (
    <g {...s}>
      <rect x="10" y="164" width="280" height="18" rx="6" fill="#dba664" />
      {[[70, 116], [150, 116], [230, 116], [110, 48], [190, 48]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="42" fill="#1d3a2e" /><circle cx={x} cy={y} r="29" fill="#fff9ec" strokeWidth="0" />
          <circle cx={x - 10} cy={y - 7} r="9" fill="#ff8a3a" strokeWidth="0" /><circle cx={x + 11} cy={y - 5} r="9" fill="#ffd24a" strokeWidth="0" /><circle cx={x + 1} cy={y + 12} r="9" fill="#5e9b4a" strokeWidth="0" />
        </g>
      ))}
    </g>
  );
}

export function Poster({ p }: { p: PosterText }) {
  const [bg, fg] = TONE[p.shop];
  const me = p.shop === "me";
  return (
    <figure className={me ? "poster mine" : "poster"} style={{ background: bg, color: fg }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {me ? <img src="/yeonjangsun.jpg" alt="" width="720" height="960" /> : <svg viewBox="-10 -60 320 250" aria-hidden="true"><Art shop={p.shop} /></svg>}
      <figcaption>
        <span className="when">{p.when}</span>
        <strong>{p.benefit}</strong>
        <span className="line">{p.line}</span>
      </figcaption>
      <div className="foot">
        <b>{p.name}</b>
        <span>수요일 23:30까지{p.limit ? `, ${p.limit}` : ""}{p.adult ? ", 성인만" : ""}</span>
      </div>
    </figure>
  );
}
export const signOf = (shop: ShopId) => SHOPS.find((s) => s.id === shop)!.sign;

/** 화면의 포스터와 같은 구성으로 1080×1440 PNG를 만든다 */
export async function savePoster(p: PosterText) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1440;
  const g = c.getContext("2d")!;
  const img = new Image();
  img.src = "/yeonjangsun.jpg";
  await img.decode();
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-title") || "sans-serif";
  await document.fonts.load(`100px ${font}`, p.when + p.benefit + p.line + p.name);
  g.drawImage(img, 0, 0, 1080, 1440);
  g.textAlign = "center";
  const text = (t: string, y: number, size: number, color: string) => {
    let s = size;
    do g.font = `${s}px ${font}`;
    while (g.measureText(t).width > 960 && (s -= 4) > 20);
    g.fillStyle = color;
    g.fillText(t, 540, y);
  };
  text(p.when, 130, 74, "#fff3d9");
  text(p.benefit, 300, 168, "#ffd970");
  text(p.line, 392, 52, "#fff3d9");
  g.fillStyle = "#061a1f";
  g.fillRect(0, 1270, 1080, 170);
  text(p.name, 1346, 66, "#ffd970");
  text(`수요일 23:30까지${p.limit ? `, ${p.limit}` : ""}${p.adult ? ", 성인만" : ""}`, 1406, 40, "#fff3d9");
  const a = document.createElement("a");
  a.download = `골목점등_${p.name}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}
