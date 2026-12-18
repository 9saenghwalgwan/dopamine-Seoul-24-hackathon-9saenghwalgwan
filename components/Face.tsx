import type { Look } from "@/lib/fans";
import type { Team } from "@/lib/data";

const SKIN = ["#f8d3aa", "#eeb184", "#d9935f", "#a9683f"];
const HAIR = ["#2b2024", "#5b3a2b", "#8a5a34", "#3b3f5c"];
const BG = ["#ffd970", "#7fd3d8", "#ff9478", "#a9cfae", "#f0bccb"];
export const TEAM_COLOR: Record<Team, string> = {
  "고척 라이트닝": "#1d5560", "한강 웨이브": "#2f5a97", "남산 러너스": "#2f6b3f", "관악 스타즈": "#5b3f8c", "성수 로켓츠": "#b5432a",
};
const INK = "#061a1f";

/** 64×64 안에 그린 얼굴과 어깨. 다른 SVG 안에 넣을 수 있다. */
export function FaceArt({ look, shirt, bg = true, cap }: { look: Look; shirt: string; bg?: boolean; cap?: string }) {
  const hair = HAIR[look.tone];
  const skin = SKIN[look.skin];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {bg && <rect width="64" height="64" fill={BG[look.bg]} />}
      {look.hair === 1 && <path d="M15 44V28C15 15 24 11 32 11s17 4 17 17v16z" fill={hair} stroke={INK} strokeWidth="2" />}
      {look.hair === 2 && <path d="M13 58V28C13 13 24 10 32 10s19 3 19 18v30z" fill={hair} stroke={INK} strokeWidth="2" />}
      {look.hair === 3 && (
        <g fill={hair} stroke={INK} strokeWidth="2">
          <path d="M15 36a7 7 0 0 1-1-12 7 7 0 0 1 7-11 8 8 0 0 1 13-3 8 8 0 0 1 11 5 7 7 0 0 1 5 11 7 7 0 0 1-1 10z" />
        </g>
      )}
      {look.hair === 5 && <circle cx="32" cy="10" r="6" fill={hair} stroke={INK} strokeWidth="2" />}
      <path d="M8 66c0-12 9-17 24-17s24 5 24 17z" fill={shirt} stroke={INK} strokeWidth="2" />
      <path d="M27 42h10v8a5 5 0 0 1-10 0z" fill={skin} stroke={INK} strokeWidth="2" />
      <path d="M18.5 28c0-9 6-14 13.5-14s13.5 5 13.5 14c0 10-6 17-13.5 17S18.5 38 18.5 28z" fill={skin} stroke={INK} strokeWidth="2" />
      <circle cx="26.5" cy="30" r="1.7" fill={INK} />
      <circle cx="37.5" cy="30" r="1.7" fill={INK} />
      <path d="M28 36.5c2 2.6 6 2.6 8 0" fill="none" stroke={INK} strokeWidth="2" />
      {(look.hair === 0 || look.hair === 5) && <path d="M17.5 28C16 15 24 11 32 11s16 4 14.5 17c-2-5-4-8-8-9-5 2-13 1-17 2-2 2-3 4-4 7z" fill={hair} stroke={INK} strokeWidth="2" />}
      {look.hair === 1 && <path d="M18 29c1-9 7-13 14-13s13 4 14 13c-8-5-20-5-28 0z" fill={hair} stroke={INK} strokeWidth="2" />}
      {look.hair === 2 && <path d="M17.5 31C18 18 25 15 34 15c-3 8-9 13-16.5 16zM34 15c7 0 12 5 12.5 15C40 28 36 23 34 15z" fill={hair} stroke={INK} strokeWidth="2" />}
      {look.hair === 3 && <path d="M18 27a6 6 0 0 1 5-8 7 7 0 0 1 9-2 7 7 0 0 1 9 2 6 6 0 0 1 5 8c-7-5-21-5-28 0z" fill={hair} stroke={INK} strokeWidth="2" />}
      {look.hair === 4 && (
        <>
          <path d="M17.5 27C17 15 24 10.5 32 10.5S47 15 46.5 27z" fill={cap ?? shirt} stroke={INK} strokeWidth="2" />
          <path d="M16 26.5h35a2.5 2.5 0 0 1 0 4.5H33c-6-2-11-2-17 0a2.3 2.3 0 0 1 0-4.5z" fill={cap ?? shirt} stroke={INK} strokeWidth="2" />
        </>
      )}
    </g>
  );
}

export function Face({ look, team, size = 40 }: { look: Look; team: Team; size?: number }) {
  return (
    <svg className="face" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <FaceArt look={look} shirt={TEAM_COLOR[team]} />
    </svg>
  );
}

export function TeamTag({ team }: { team: Team }) {
  return <span className="team" style={{ background: TEAM_COLOR[team] }}>{team}</span>;
}
