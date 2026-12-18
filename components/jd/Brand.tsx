/** 골목점등 로고(야구공 등불)와 캐릭터 점등이. 모두 직접 그린 그림이다. */
const INK = "#0b1720";

/** 야구공 실밥. 세로 곡선을 따라 V자 바늘땀을 놓는다 */
function seam(x0: number, cx: number, y0: number, y1: number, dir: 1 | -1, len: number, n: number) {
  let d = "";
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1), x = (1 - k) ** 2 * x0 + 2 * k * (1 - k) * cx + k * k * x0, y = y0 + (y1 - y0) * k, up = y - len * 0.7;
    d += `M${(x - len * dir).toFixed(1)} ${up.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}L${(x + len * dir).toFixed(1)} ${up.toFixed(1)}`;
  }
  return d;
}
const LOGO_SEAM = seam(27, 46, 31, 79, 1, 4.2, 5) + seam(73, 54, 31, 79, -1, 4.2, 5);
const BODY_SEAM = seam(61, 82, 78, 150, 1, 4.8, 6) + seam(139, 118, 78, 150, -1, 4.8, 6);

function Gold({ id, off }: { id: string; off?: boolean }) {
  const [a, b, c] = off ? ["#d8d2c2", "#b8b09c", "#989080"] : ["#fff3b8", "#ffd75e", "#ffb52e"];
  return <radialGradient id={id} cx=".45" cy=".4" r=".65"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>;
}

/** 로고 그림. 작은 크기(28px 아래)에서는 바늘땀을 빼고 실밥을 굵게 그린다 */
export function Logo({ size = 30 }: { size?: number }) {
  const small = size < 28;
  return (
    <svg className="j-logo-mark" width={(size * 100) / 104} height={size} viewBox="0 0 100 104" aria-hidden="true">
      <defs><Gold id="jd-logo" /></defs>
      <path d="M50 4v9" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <rect x="33" y="10" width="34" height="13" rx="5" fill="#e2702a" stroke={INK} strokeWidth="4.5" />
      <circle cx="50" cy="55" r="35" fill="url(#jd-logo)" stroke={INK} strokeWidth="5" />
      <path d="M27 31Q46 55 27 79M73 31Q54 55 73 79" fill="none" stroke="#d8413a" strokeWidth={small ? 6 : 3.4} strokeLinecap="round" />
      {!small && <path d={LOGO_SEAM} fill="none" stroke="#d8413a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
      <rect x="37" y="87" width="26" height="10" rx="4" fill="#e2702a" stroke={INK} strokeWidth="4.5" />
    </svg>
  );
}

/** 꺼짐(경기 전·빈 화면), 켜짐(안내), 점등(조건 달성), 다독임(조건 미달) */
export type Mood = "off" | "on" | "hit" | "hug";
const ARMS: Record<Mood, { d: [string, string]; hands: [number, number][] }> = {
  off: { d: ["M50 126Q38 138 42 154", "M150 126Q162 138 158 154"], hands: [[42, 156], [158, 156]] },
  on: { d: ["M50 124Q34 134 37 150", "M150 124Q172 116 170 96"], hands: [[37, 152], [170, 94]] },
  hit: { d: ["M50 112Q30 100 28 74", "M150 112Q170 100 172 74"], hands: [[28, 72], [172, 72]] },
  hug: { d: ["M48 130Q50 160 74 166", "M152 130Q150 160 126 166"], hands: [[76, 167], [124, 167]] },
};
const LINE = { fill: "none", stroke: INK, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Arms({ mood, fill }: { mood: Mood; fill: string }) {
  const { d, hands } = ARMS[mood];
  return (
    <>
      {d.map((x) => <g key={x}><path d={x} {...LINE} strokeWidth="15" /><path d={x} {...LINE} stroke={fill} strokeWidth="6.5" /></g>)}
      {hands.map(([x, y]) => <circle key={x} cx={x} cy={y} r="9.5" fill="#fff8ea" stroke={INK} strokeWidth="4.5" />)}
    </>
  );
}

function Eyes({ y, ry }: { y: number; ry: number }) {
  return <>{[85, 115].map((x) => <g key={x}><ellipse cx={x} cy={y} rx="6" ry={ry} fill={INK} /><circle cx={x + 2} cy={y - 3.3} r="2.3" fill="#fff" /></g>)}</>;
}

function FaceOf({ mood }: { mood: Mood }) {
  if (mood === "off") return <><path d="M78 113Q85 119 92 113M108 113Q115 119 122 113" {...LINE} strokeWidth="4.5" /><ellipse cx="100" cy="129" rx="4" ry="5" fill={INK} /></>;
  if (mood === "hit") return (
    <>
      <path d="M77 115L85 106L93 115M107 115L115 106L123 115" {...LINE} strokeWidth="5" />
      <path d="M85 123H115Q114 143 100 143Q86 143 85 123Z" fill="#7d1b36" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M92 138Q100 132 108 138Q100 144 92 138Z" fill="#ff8b7a" />
    </>
  );
  if (mood === "hug") return <><Eyes y={113} ry={7.5} /><path d="M76 101L89 97M124 101L111 97" {...LINE} strokeWidth="3.6" /><path d="M94 125Q100 130 106 125" {...LINE} strokeWidth="4.5" /></>;
  return <><Eyes y={112} ry={8.5} /><path d="M91 126Q100 137 109 126" {...LINE} strokeWidth="4.5" /></>;
}

/** 캐릭터 점등이 */
export function Mascot({ mood = "on", size = 80 }: { mood?: Mood; size?: number }) {
  const off = mood === "off", body = off ? "#b8b09c" : "#ffd75e", cap = off ? "#a8623a" : "#e2702a", red = off ? "#8f5b50" : "#d8413a";
  const id = off ? "jd-body-off" : "jd-body";
  return (
    <svg className={`j-mascot ${mood}`} width={(size * 220) / 222} height={size} viewBox="-10 0 220 222" aria-hidden="true">
      <defs>
        <Gold id={id} off={off} />
        {!off && <radialGradient id="jd-halo"><stop offset=".45" stopColor="#ffcf4d" stopOpacity=".55" /><stop offset="1" stopColor="#ffcf4d" stopOpacity="0" /></radialGradient>}
      </defs>
      {!off && <circle cx="100" cy="112" r="105" fill="url(#jd-halo)" />}
      <path d="M84 172V198M116 172V198" {...LINE} strokeWidth="15" />
      <path d="M84 172V196M116 172V196" {...LINE} stroke={body} strokeWidth="6.5" />
      <path d="M66 208Q66 195 82 195Q94 195 94 208ZM106 208Q106 195 118 195Q134 195 134 208Z" fill={cap} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      {mood !== "hug" && <Arms mood={mood} fill={body} />}
      <rect x="76" y="162" width="48" height="16" rx="6" fill={cap} stroke={INK} strokeWidth="5" />
      <circle cx="100" cy="112" r="56" fill={`url(#${id})`} stroke={INK} strokeWidth="6" />
      <path d="M60 76Q82 114 62 152M140 76Q118 114 138 152" {...LINE} stroke={red} strokeWidth="3.4" />
      <path d={BODY_SEAM} {...LINE} stroke={red} strokeWidth="2.8" />
      {!off && <g fill="#ff8b5e" opacity=".75"><ellipse cx="80" cy="125" rx="7" ry="4.5" /><ellipse cx="120" cy="125" rx="7" ry="4.5" /></g>}
      <path d="M100 36V24" {...LINE} strokeWidth="6" />
      <path d="M44 90Q44 38 100 38Q156 38 156 90Q128 78 100 78Q72 78 44 90Z" fill={cap} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M62 85Q100 66 138 85Q152 92 146 97Q100 82 54 97Q48 92 62 85Z" fill="#fff8ea" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="100" cy="37" r="5.5" fill="#fff8ea" stroke={INK} strokeWidth="4" />
      <path d="M100 48Q110 57 106 65Q103 70 100 70Q97 70 94 65Q90 57 100 48Z" fill={off ? "#b8b09c" : "#ffcf4d"} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <FaceOf mood={mood} />
      {off && <path className="zz" d="M158 46h13l-13 15h13M178 26h9l-9 11h9" {...LINE} stroke="#9c937d" strokeWidth="4" />}
      {mood === "hit" && <path className="ray" d="M14 40L4 30M8 100H-6M186 40L196 30M192 100H206M50 16L44 4M150 16L156 4" {...LINE} stroke="#ff9f1c" strokeWidth="6" />}
      {mood === "hug" && (
        <>
          <path d="M80 150H120L115 184H85Z" fill="#fff8ea" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M83 166H117" stroke="#e2702a" strokeWidth="7" />
          <path d="M93 145Q89 140 93 135M107 145Q103 140 107 135" {...LINE} stroke="#fff" strokeWidth="4" />
          <Arms mood={mood} fill={body} />
        </>
      )}
    </svg>
  );
}

/** 조건이 이뤄진 순간(fresh) 꺼져 있던 점등이가 켜진다 */
export function LightUp({ size = 64, fresh }: { size?: number; fresh?: boolean }) {
  return <span className={`j-lit${fresh ? " fresh" : ""}`}>{fresh && <Mascot mood="off" size={size} />}<Mascot mood="hit" size={size} /></span>;
}
