// 소리는 모두 이 파일에서 합성한다. 외부 음원, 중계 음성, 응원가를 쓰지 않는다.
import { E, seg, mix, rnd } from "./art.js";
import { HOLD, PITCH, AFTER, inner } from "./scenes.js";
import { SHOW } from "./plan.js";

const M = (n) => 440 * 2 ** ((n - 69) / 12);
const TAU2 = Math.PI * 2;
const when = (f, v, a, b) => { for (let t = a; t <= b; t += 0.005) if (f(t) >= v) return t; return b; };

/** 깔리는 소리의 크기: [관중, 식당 말소리, 밤] */
function bed(t) {
  const c = t < 2.8 ? 0.34 : t < 4.2 ? mix(0.34, 0.13, seg(t, 2.8, 4.2)) : t < 9.4 ? 0.13 : t < 12.6 ? 0.36 : t < 14.6 ? mix(0.3, 0.16, seg(t, 12.6, 14.4)) : t < 15.9 ? 0.2 : t < PITCH.hit ? 0.015 : t < 19.1 ? 0.03 : t < 21 ? 0.62 : t < 23 ? mix(0.42, 0.2, seg(t, 21, 23)) : t < AFTER.sad ? 0.55 : t < 27.4 ? mix(0.34, 0, seg(t, AFTER.sad, 27.4)) : 0;
  const r = t < AFTER.end ? 0 : t < 28.6 ? 0.16 : t < 34.5 ? 0.3 : t < 50 ? 0 : t < 53.8 ? 0.24 : 0.16 * (1 - 0.6 * seg(t, 58, 66));
  const n = t >= 35 && t < 43 ? 0.16 : t >= 53.8 ? 0.05 : 0;
  return [c, r, n];
}

export function createSound(ctx) {
  const master = ctx.createGain(), comp = ctx.createDynamicsCompressor(), pre = ctx.createGain();
  comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2; pre.gain.value = 0.85;
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -7; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.09; const trim = ctx.createGain(); trim.gain.value = 0.74;
  pre.connect(comp); comp.connect(lim); lim.connect(trim); trim.connect(master); master.connect(ctx.destination);
  const len = ctx.sampleRate * 3, nb = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
  const ib = ctx.createBuffer(2, ctx.sampleRate * 1.9, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const k = i / d.length; lp += (Math.random() * 2 - 1 - lp) * mix(0.7, 0.12, k); d[i] = lp * (1 - k) ** 3.2; } }
  const conv = ctx.createConvolver(); conv.buffer = ib; const ret = ctx.createGain(); ret.gain.value = 0.9; conv.connect(ret); ret.connect(pre);
  let bus, wet;
  const fresh = () => { bus = ctx.createGain(); wet = ctx.createGain(); bus.connect(pre); wet.connect(conv); };
  fresh();

  /* --- 깔리는 소리 --- */
  const beds = [0, 1, 2].map(() => { const g = ctx.createGain(); g.gain.value = 0; g.connect(pre); return g; });
  const loop = (rate, off) => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; s.start(0, off); return s; };
  const bp = (f, q, type = "bandpass") => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const lfo = (f, depth, param) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); };
  const chain = (...n) => n.reduce((a, b) => (a.connect(b), b));
  for (const [f, q, v, r] of [[420, 0.8, 1.1, 0.9], [980, 1.2, 0.55, 1], [2300, 1, 0.16, 1.07]]) { const g = ctx.createGain(); g.gain.value = v; lfo(0.23 * r, v * 0.22, g.gain); lfo(0.61 * r, v * 0.14, g.gain); chain(loop(r, r), bp(f, q), g, beds[0]); }
  for (const [f, q, a, b, v] of [[340, 5, 3.1, 0.7, 1.3], [520, 6, 4.3, 1.1, 1], [760, 6, 5.2, 0.9, 0.75], [1250, 7, 3.7, 1.3, 0.4]]) { const g = ctx.createGain(); g.gain.value = v * 0.5; lfo(a, v * 0.34, g.gain); lfo(b, v * 0.3, g.gain); chain(loop(0.8 + f / 4000, f / 900), bp(f, q), g, beds[1]); }
  { const g = ctx.createGain(); g.gain.value = 0.5; chain(loop(0.5, 1), bp(240, 0.5, "lowpass"), g, beds[2]); }

  /* --- 악기 --- */
  const tone = (w, f, d, o = {}) => {
    const s = ctx.createOscillator(), e = ctx.createGain(), a = o.a ?? 0.004, v = o.v ?? 0.2;
    s.type = o.type || "sine"; s.frequency.setValueAtTime(f, w); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, w + (o.glide ?? d)); if (o.det) s.detune.value = o.det;
    e.gain.setValueAtTime(0, w); e.gain.linearRampToValueAtTime(v, w + a); if (o.hold) e.gain.setValueAtTime(v, w + Math.max(a, d - (o.rel ?? 0.12))); e.gain.exponentialRampToValueAtTime(0.0004, w + d);
    let n = s; if (o.lp) { const fl = bp(o.lp, o.q ?? 0.8, "lowpass"); if (o.lpTo) { fl.frequency.setValueAtTime(o.lp, w); fl.frequency.exponentialRampToValueAtTime(o.lpTo, w + d); } n = chain(s, fl); }
    n.connect(e); let out = e; if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; e.connect(p); out = p; }
    out.connect(bus); if (o.wet) { const x = ctx.createGain(); x.gain.value = o.wet; out.connect(x); x.connect(wet); }
    s.start(w); s.stop(w + d + 0.03);
  };
  const noise = (w, d, o = {}) => {
    const s = ctx.createBufferSource(), e = ctx.createGain(), f = bp(o.f ?? 1500, o.q ?? 1, o.type || "bandpass"), v = o.v ?? 0.2, a = o.a ?? 0.002;
    s.buffer = nb; s.loop = true; f.frequency.setValueAtTime(o.f ?? 1500, w); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, w + d);
    e.gain.setValueAtTime(0, w); e.gain.linearRampToValueAtTime(v, w + a); e.gain.exponentialRampToValueAtTime(0.0004, w + d);
    chain(s, f, e); let out = e; if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; e.connect(p); out = p; }
    out.connect(bus); if (o.wet) { const x = ctx.createGain(); x.gain.value = o.wet; out.connect(x); x.connect(wet); }
    s.start(w, (w * 7.3) % 2.5); s.stop(w + d + 0.03);
  };
  /** 여러 사람이 함께 내는 '아' 소리. f0에서 f1로 미끄러진다 */
  const choir = (w, d, f0, f1, v, n = 14) => {
    const mixIn = ctx.createGain(), e = ctx.createGain(); e.gain.setValueAtTime(0.0001, w); e.gain.exponentialRampToValueAtTime(v, w + d * 0.14); e.gain.setValueAtTime(v, w + d * 0.45); e.gain.exponentialRampToValueAtTime(0.0004, w + d);
    for (const [f, q, k] of [[720, 5, 1], [1150, 7, 0.6], [2500, 8, 0.2]]) { const g = ctx.createGain(); g.gain.value = k; chain(mixIn, bp(f, q), g, e); }
    e.connect(bus); const x = ctx.createGain(); x.gain.value = 0.5; e.connect(x); x.connect(wet);
    for (let i = 0; i < n; i++) { const s = ctx.createOscillator(), r = 0.72 + rnd(i + 3) * 0.95, t0 = w + rnd(i + 11) * 0.12; s.type = "sawtooth"; s.frequency.setValueAtTime(f0 * r, t0); s.frequency.exponentialRampToValueAtTime(f1 * r * (0.95 + rnd(i) * 0.1), w + d * 0.8); s.connect(mixIn); s.start(t0); s.stop(w + d + 0.05); }
  };
  const roar = (w, d, v) => { noise(w, d, { f: 700, to: 1100, q: 0.5, v: v * 0.9, a: 0.09, wet: 0.4 }); noise(w, d * 0.8, { f: 2400, q: 0.7, v: v * 0.3, a: 0.05 }); choir(w, d, 230, 330, v * 0.5, 18); };
  const kick = (w, v = 0.5) => { tone(w, 135, 0.2, { to: 46, v, glide: 0.11 }); tone(w, 270, 0.05, { to: 90, v: v * 0.3, type: "triangle" }); };
  const clap = (w, v = 0.2) => { for (const d of [0, 0.011, 0.023]) noise(w + d, d === 0.023 ? 0.13 : 0.02, { f: 1700, q: 1.1, v, wet: 0.2 }); };
  const snare = (w, v = 0.16) => { noise(w, 0.13, { f: 2300, q: 0.6, v, wet: 0.1 }); tone(w, 200, 0.08, { to: 140, v: v * 0.7, type: "triangle" }); };
  const hat = (w, v = 0.05) => noise(w, 0.035, { type: "highpass", f: 8000, q: 0.5, v });
  const tom = (w, v = 0.4, f = 110) => { tone(w, f * 1.6, 0.3, { to: f * 0.75, v, glide: 0.14 }); noise(w, 0.05, { f: 500, v: v * 0.3 }); };
  const pluck = (w, n, v = 0.12, d = 0.42, pan = 0) => { tone(w, M(n), d, { type: "triangle", v, wet: 0.16, pan }); tone(w, M(n + 12), d * 0.4, { v: v * 0.32, pan }); };
  const bell = (w, n, v = 0.12, d = 1.3) => { for (const [k, a] of [[1, 1], [2.01, 0.42], [3.02, 0.2], [5.1, 0.08]]) tone(w, M(n) * k, d / (0.7 + k * 0.35), { v: v * a, wet: 0.4 }); };
  const bass = (w, n, d, v = 0.26) => { tone(w, M(n), d, { type: "triangle", v, lp: 620, hold: 1, rel: 0.06 }); tone(w, M(n), d, { type: "sawtooth", v: v * 0.16, lp: 420 }); };
  const brass = (w, n, d, v = 0.1) => { for (const x of [-9, 8]) tone(w, M(n), d, { type: "sawtooth", v, det: x, lp: 700 + v * 12000, lpTo: 900, a: 0.02, hold: 1, rel: 0.1, wet: 0.25 }); };
  const pad = (w, ns, d, v = 0.035) => ns.forEach((n, i) => tone(w, M(n), d, { type: "sawtooth", v, lp: 900, a: d * 0.25, hold: 1, rel: d * 0.35, wet: 0.5, det: i * 5 - 6, pan: (i - 1) * 0.4 }));
  const whoosh = (w, d, v = 0.2, f = 400, to = 3200) => noise(w, d, { f, to, q: 1.6, v, a: d * 0.6, wet: 0.2 });
  const pop = (w, v = 0.16, f = 420) => tone(w, f, 0.11, { to: f * 2.1, v, glide: 0.06, wet: 0.15 });
  const tap = (w, v = 0.2) => { noise(w, 0.03, { f: 2600, q: 1.5, v }); tone(w, 620, 0.06, { to: 380, v: v * 0.8 }); };
  const snap = (w, v = 0.4) => { noise(w, 0.028, { f: 3200, q: 1, v }); noise(w + 0.02, 0.05, { f: 1300, q: 2.4, v: v * 0.6 }); tone(w, 240, 0.09, { to: 120, v: v * 0.8, type: "triangle" }); };
  const tick = (w, f = 1500, v = 0.07) => { noise(w, 0.018, { f: f * 1.6, q: 4, v: v * 1.4 }); tone(w, f, 0.03, { v }); };
  const beatHeart = (w, v = 0.75) => { for (const [d, k] of [[0, 1], [0.17, 0.72]]) { tone(w + d, 92, 0.2, { to: 44, v: v * k, glide: 0.12 }); tone(w + d, 180, 0.1, { to: 84, v: v * k * 0.42, type: "triangle" }); } };
  const step = (w, v = 0.06, pan = 0) => { noise(w, 0.05, { f: 340, q: 1.2, v: v * 1.6, pan }); tone(w, 130, 0.05, { to: 75, v, pan }); };

  /* --- 시각표 --- */
  // 장면 안의 시각으로 적고, 예측 화면 뒤의 소리는 그 길이만큼 늦춘다
  const ev = [], on = (t, f) => ev.push([t >= HOLD.at ? t + HOLD.len : t, f]), hold = (e, f) => ev.push([HOLD.at + e, f]);
  // 1·2 관중석과 폰
  const b126 = 60 / 126;
  for (let i = 0; i < 20; i++) { const t = 0.238 + i * b126, v = t < 3 ? 1 : 0.45; on(t, (w) => { i % 2 ? clap(w, 0.15 * v) : kick(w, 0.42 * v); }); if (i % 4 === 3) on(t + b126 / 2, (w) => clap(w, 0.12 * v)); on(t + b126 / 2, (w) => hat(w, 0.04 * v)); }
  [[48, 60, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67], [48, 60, 64, 67]].forEach((c, i) => { const t = 0.238 + i * 4 * b126; for (let k = 0; k < 4; k++) { const tt = t + k * b126; if (tt > 9.5) break; on(tt, (w) => bass(w, c[0] - (k === 3 ? 5 : 0), b126 * 0.8, 0.2)); on(tt + b126 / 2, (w) => [1, 2, 3].forEach((j) => pluck(w + j * 0.012, c[j], 0.055, 0.24, (j - 2) * 0.3))); } });
  on(0.36, (w) => pop(w, 0.2)); on(0.5, (w) => whoosh(w, 0.7, 0.08)); on(1.6, (w) => whoosh(w, 0.3, 0.06, 900, 2400)); on(1.94, (w) => noise(w, 0.07, { f: 900, v: 0.2, wet: 0.5 })); on(2.7, (w) => whoosh(w, 1.5, 0.16, 300, 1600));
  on(3.5, (w) => { pop(w, 0.18, 340); bell(w + 0.04, 72, 0.08); }); on(4.65, (w) => { pop(w, 0.2, 420); bell(w + 0.04, 76, 0.09); }); on(5.6, (w) => { pop(w, 0.24, 560); bell(w + 0.04, 79, 0.1); bell(w + 0.14, 84, 0.1); }); on(6.6, (w) => { tap(w, 0.3); bell(w + 0.06, 72, 0.12); bell(w + 0.15, 76, 0.12); bell(w + 0.24, 79, 0.14); });
  [7.05, 7.55, 8.05].forEach((t, i) => on(t, (w) => { pop(w, 0.22, 430 + i * 90); bell(w + 0.05, 79 + i * 2, 0.06, 0.7); })); for (let i = 0; i < 3; i++) on(7.2 + i * 0.5, (w) => tick(w, 1300, 0.05)); on(9.2, (w) => whoosh(w, 0.8, 0.26, 300, 2800));
  // 3 전광판, 승부, 파울, 심장
  for (let k = 2; k <= 9; k++) on(when((t) => mix(1, 9, seg(t, 10.2, 11, E.out)), k - 0.1, 10.2, 11), (w) => { snap(w, 0.16); tone(w, M(60 + k * 2), 0.14, { type: "square", v: 0.05, lp: 2400 }); });
  on(11.0, (w) => { tom(w, 0.5, 80); brass(w, 58, 0.4, 0.05); brass(w, 64, 0.4, 0.05); });
  for (let i = 0; i < 26; i++) { const t = 11.36 + i * 0.119; if (t > 14.35) break; on(t, (w) => { const k = i / 25; if (i % 4 === 0) tom(w, 0.3 + k * 0.22, 92); else if (i % 4 === 2) { tom(w, 0.18 + k * 0.18, 130); if (t < 12.65) clap(w, 0.2); } else hat(w, 0.03 + k * 0.04); }); }
  for (let i = 0; i < 4; i++) on(11.4 + i * 0.3, (w) => noise(w, 0.06, { f: 1100, q: 2, v: 0.16, wet: 0.2 }));
  [12.8, 13.0, 13.2, 13.4, 13.6].forEach((t, i) => on(t, (w) => { tone(w, M(64 + [0, 2, 3, 5, 8][i]), 0.16, { type: "square", v: 0.085, lp: 2600, wet: 0.2 }); tick(w, 1800, 0.06); }));
  on(13.62, (w) => { tom(w, 0.6, 74); pad(w, [57, 60, 63], 1, 0.05); tone(w, 220, 0.8, { type: "sawtooth", to: 620, v: 0.045, lp: 1600, a: 0.4 }); }); on(14.34, (w) => whoosh(w, 0.3, 0.3, 700, 3600));
  on(14.62, (w) => { noise(w, 0.05, { f: 2100, q: 0.7, v: 0.75, wet: 0.5 }); tone(w, 980, 0.07, { to: 420, v: 0.35, type: "square", lp: 3000 }); tone(w + 0.02, 900, 0.75, { to: 2100, v: 0.035, a: 0.1 }); });
  on(14.96, (w) => { choir(w, 1.15, 330, 170, 0.26, 18); noise(w, 1, { f: 900, to: 350, q: 0.6, v: 0.2, a: 0.08 }); }); on(15.05, (w) => { brass(w, 58, 0.28, 0.035); brass(w + 0.3, 57, 0.28, 0.035); brass(w + 0.6, 56, 0.42, 0.035); });
  on(16, (w) => { tone(w, M(81), 1.8, { v: 0.02, a: 1.3, hold: 1 }); tone(w, M(82), 1.8, { v: 0.018, a: 1.4, hold: 1 }); }); [16.1, 16.65, 17.2, 17.6].forEach((t, i) => on(t, (w) => { beatHeart(w, 0.62 + i * 0.08); if (i < 3) whoosh(w - 0.02, 0.16, 0.12, 500, 2400); })); on(PITCH.at + 0.06, (w) => noise(w, 0.24, { f: 480, to: 900, q: 6, v: 0.12 }));
  // 4 열 번째 삼진
  on(PITCH.out, (w) => whoosh(w, PITCH.hit - PITCH.out, 0.42, 4200, 900)); on(PITCH.swing[0] + 0.06, (w) => whoosh(w, 0.26, 0.4, 260, 1700));
  on(PITCH.hit, (w) => { noise(w, 0.16, { type: "lowpass", f: 5200, to: 500, v: 0.95, wet: 0.7 }); noise(w, 0.035, { f: 2600, q: 0.6, v: 0.8 }); tone(w, 190, 0.22, { to: 58, v: 0.75 }); });
  on(18.93, (w) => { tone(w, 120, 0.5, { to: 38, v: 0.85 }); noise(w, 0.3, { type: "lowpass", f: 2200, to: 200, v: 0.5, wet: 0.5 }); [48, 55, 60, 64].forEach((n) => brass(w, n, 0.32, 0.06)); });
  on(19.12, (w) => roar(w, 2.5, 0.62)); on(19.75, (w) => roar(w, 1.7, 0.36));
  [[19.15, [60, 64, 67], 0.18], [19.36, [60, 64, 67], 0.1], [19.5, [64, 67, 72], 0.2], [19.74, [67, 72, 76], 0.2], [19.98, [65, 69, 74], 0.2], [20.22, [67, 72, 76], 0.75]].forEach(([t, ns, d]) => on(t, (w) => { ns.forEach((n) => brass(w, n, d + 0.04, 0.062)); bass(w, ns[0] - 24, d, 0.26); }));
  for (let i = 0; i < 8; i++) on(19.15 + i * 0.24, (w) => { i % 2 ? snare(w, 0.26) : kick(w, 0.62); hat(w + 0.12, 0.08); }); for (let i = 0; i < 10; i++) on(19.42 + i * 0.045, (w) => bell(w, 72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i], 0.06, 0.6)); on(19.5, (w) => pop(w, 0.25));
  on(21, (w) => whoosh(w, 0.3, 0.2)); on(21.22, (w) => { [72, 76, 79, 84].forEach((n, i) => bell(w + i * 0.07, n, 0.13)); kick(w, 0.5); }); for (let i = 0; i < 10; i++) on(21.28 + i * 0.05, (w) => tick(w, 1100 + i * 90, 0.06)); on(22.28, (w) => { tap(w, 0.32); [76, 79, 84].forEach((n, i) => bell(w + 0.05 + i * 0.08, n, 0.13)); }); on(22.55, (w) => { whoosh(w, 0.5, 0.24, 400, 5000); for (let i = 0; i < 8; i++) bell(w + i * 0.05, 72 + [0, 2, 4, 7, 9, 12, 14, 16][i], 0.05, 0.5); });
  // 5·6 골목과 뒤풀이, 9 되풀이: 같은 노래
  const song = (t0, bars, vol, melody) => bars.forEach((c, b) => { for (let k = 0; k < 4; k++) { const t = t0 + b * 2 + k * 0.5, v = typeof vol === "function" ? vol(t) : vol; if (v <= 0) continue;
    on(t, (w) => { bass(w, k === 2 ? c[0] + 7 - (c[0] > 43 ? 12 : 0) : c[0], 0.36, 0.25 * v); k % 2 ? snare(w, 0.11 * v) : kick(w, 0.42 * v); hat(w, 0.035 * v); }); on(t + 0.32, (w) => { hat(w, 0.05 * v); [1, 2, 3].forEach((j) => pluck(w + j * 0.009, c[j], 0.075 * v, 0.2, (j - 2) * 0.4)); }); }
    (melody[b] || []).forEach(([p, n, d]) => { const t = t0 + b * 2 + p * 0.5, v = typeof vol === "function" ? vol(t) : vol; if (v > 0) on(t, (w) => { pluck(w, n, 0.2 * v, 0.2 + d * 0.5, 0.1); tone(w, M(n), d * 0.5, { type: "square", v: 0.028 * v, lp: 1900, hold: 1, a: 0.015, rel: 0.05, wet: 0.2 }); }); }); });
  const CM = [48, 60, 64, 67], AM = [45, 60, 64, 69], FM = [41, 60, 65, 69], GM = [43, 59, 62, 67];
  song(23, [CM, AM, FM, CM, FM, GM], (t) => (t < AFTER.end - 0.12 ? 0 : t < 28.6 ? 1 : t < 34.45 ? 0.62 : 0), [[[0, 67, 0.64], [0.64, 69, 0.36], [1, 72, 1], [2, 76, 0.64], [2.64, 74, 0.36], [3, 72, 1]], [[0, 74, 0.64], [0.64, 72, 0.36], [1, 69, 1.4], [3, 67, 0.64], [3.64, 69, 0.36]], [[0, 72, 0.64], [0.64, 72, 0.36], [1, 74, 0.64], [1.64, 76, 0.36], [2, 77, 1], [3, 76, 1]], [[0, 79, 1.4], [2, 76, 0.64], [2.64, 74, 0.36], [3, 72, 1]], [[0, 69, 0.64], [0.64, 72, 0.36], [1, 77, 1.4], [3, 76, 0.64], [3.64, 74, 0.36]], [[0, 74, 1], [1, 71, 0.64], [1.64, 72, 0.36], [2, 74, 1.4]]]);
  // 이긴 순간의 함성, 아쉬워지면 느린 가락만 남고, 가기로 하면 다시 밝아진다
  on(AFTER.at + 0.04, (w) => { roar(w, 1.5, 0.42); choir(w, 1.1, 300, 380, 0.12, 14); }); [[0.08, [60, 64, 67], 0.16], [0.3, [60, 64, 67], 0.1], [0.46, [64, 67, 72], 0.5]].forEach(([d, ns, l]) => on(AFTER.at + d, (w) => { ns.forEach((n) => brass(w, n, l, 0.045)); kick(w, 0.45); }));
  on(AFTER.sad + 0.1, (w) => pad(w, [57, 60, 64], 1.2, 0.05)); [[0.2, 76], [0.52, 74], [0.84, 72]].forEach(([d, n]) => on(AFTER.sad + d, (w) => { pluck(w, n, 0.17, 0.9, 0.1); bell(w, n, 0.03, 0.9); })); on(AFTER.sad + 0.5, (w) => noise(w, 0.5, { f: 700, to: 320, q: 0.8, v: 0.1, a: 0.12 }));
  on(AFTER.look + 0.06, (w) => { whoosh(w, 0.24, 0.14, 500, 2600); [72, 76, 79, 84].forEach((n, i) => bell(w + 0.08 + i * 0.06, n, 0.11)); }); on(AFTER.look + 0.36, (w) => bell(w, 88, 0.1, 0.8)); on(AFTER.go, (w) => { pop(w, 0.26); choir(w, 0.45, 300, 420, 0.14, 8); [67, 72, 76, 79].forEach((n, i) => pluck(w + i * 0.06, n, 0.2, 0.4)); }); on(AFTER.end - 0.28, (w) => whoosh(w, 0.36, 0.22, 400, 4200));
  on(AFTER.end, (w) => choir(w, 1.6, 250, 300, 0.07, 10)); for (let i = 0; i < 22; i++) on(23.2 + i * 0.235 + rnd(i) * 0.04, (w) => step(w, 0.05, rnd(i + 5) - 0.5)); on(28.05, (w) => whoosh(w, 0.9, 0.16, 300, 1400));
  const door = (w, v = 0.12) => { bell(w, 88, v, 0.9); bell(w + 0.11, 84, v, 1.1); bell(w + 0.2, 88, v * 0.5, 0.8); };
  on(29.02, (w) => door(w)); on(29.52, (w) => pop(w, 0.22)); on(30.0, (w) => choir(w, 0.5, 280, 380, 0.09, 7)); [31.16, 31.71].forEach((t, i) => on(t, (w) => { pop(w, 0.24, 460 + i * 120); bell(w + 0.04, 79 + i * 5, 0.1, 0.6); })); [31.25, 31.95, 32.5].forEach((t, i) => on(t, (w) => choir(w, 0.55, 270 + i * 20, 370 + i * 20, 0.1, 9)));
  [31.45, 32.02, 32.59].forEach((t) => on(t, (w) => whoosh(w, 0.22, 0.14, 500, 2200))); on(33.1, (w) => { tap(w, 0.28); bell(w, 88, 0.14, 0.9); bell(w + 0.05, 91, 0.12, 0.9); choir(w, 0.6, 300, 420, 0.13, 10); }); on(33.68, (w) => { tap(w, 0.3); tone(w, 180, 0.1, { to: 110, v: 0.25 }); noise(w, 0.75, { type: "highpass", f: 5200, v: 0.045, a: 0.05 }); bell(w + 0.05, 84, 0.09, 0.8); });
  // 되감기
  on(34.5, (w) => { tone(w, 240, 0.62, { type: "sawtooth", to: 1500, v: 0.07, lp: 2600 }); noise(w, 0.62, { f: 900, to: 4200, q: 3, v: 0.22, a: 0.05 }); for (let i = 0; i < 15; i++) tone(w + i * 0.041, 500 + rnd(i) * 1700, 0.035, { type: "square", v: 0.05, to: 300 + rnd(i + 9) * 2200, lp: 3000 }); noise(w + 0.62, 0.05, { f: 700, v: 0.5 }); });
  // 7 사장님의 고민
  for (let i = 0; i < 24; i++) on(35.22 + i * 0.031, (w) => noise(w, 0.05, { f: 1500 + rnd(i) * 1500, q: 2.5, v: 0.1 + rnd(i + 4) * 0.09, wet: 0.15 })); on(35.95, (w) => { noise(w, 0.3, { f: 900, to: 300, q: 0.8, v: 0.55, wet: 0.6 }); for (const f of [212, 331, 497]) tone(w, f, 0.5, { v: 0.09, wet: 0.5, type: "triangle" }); });
  for (let i = 0; i < 9; i++) on(35.35 + i * 0.245, (w) => step(w, 0.07 * (1 - i / 12), -0.6 + i * 0.1)); on(35.78, (w) => pop(w, 0.09, 260));
  for (let i = 0; i < 10; i++) on(37.6 + i * 0.5, (w) => tick(w, i % 2 ? 1250 : 1600, 0.045)); for (let n = 0; n < 8; n++) { const t = (Math.PI / 2 + TAU2 * n) / 12 + Math.ceil((37.5 * 12 - Math.PI / 2) / TAU2) * TAU2 / 12; if (t > 38.9 && t < 40.45) on(t, (w) => tap(w, 0.1)); }
  [[38.9, 0.35], [39.6, 0.25], [40.1, 0.25]].forEach(([t, d]) => on(t, (w) => { for (let i = 0; i < d / 0.026; i++) noise(w + i * 0.026, 0.017, { f: 2100 + (i % 3) * 260, q: 5, v: 0.17 }); }));
  [[37.6, 69], [38.1, 72], [38.6, 76], [39.35, 74], [39.85, 71], [40.6, 72], [41.1, 69], [41.6, 64]].forEach(([t, n]) => on(t, (w) => bell(w, n, 0.085, 1.7))); on(37.6, (w) => pad(w, [45, 52, 60], 2.6, 0.02)); on(40.1, (w) => pad(w, [41, 48, 57], 2.2, 0.022)); on(37.62, (w) => pop(w, 0.12, 300)); on(40.6, (w) => { pop(w, 0.16, 240); noise(w + 0.2, 1.5, { f: 420, to: 260, q: 0.8, v: 0.09, a: 0.5 }); }); on(41.12, (w) => noise(w, 0.85, { f: 900, to: 380, q: 0.9, v: 0.07, a: 0.2 }));
  on(42.3, (w) => { bell(w, 84, 0.13); bell(w + 0.12, 88, 0.13); bell(w + 0.24, 91, 0.12); }); on(42.45, (w) => whoosh(w, 0.7, 0.24, 300, 3600));
  // 8 골목에 불 켜기
  [[43.1, [48, 60, 64, 67]], [45, [45, 60, 64, 69]]].forEach(([t, c], b) => { on(t, (w) => pad(w, c.slice(1), 2, 0.026)); for (let i = 0; i < 12; i++) { const tt = t + i * 0.16; on(tt, (w) => pluck(w, c[1 + (i % 3)] + (Math.floor(i / 3) % 2) * 12, 0.06 + i * 0.002, 0.3, (i % 3) * 0.4 - 0.4)); } on(t, (w) => bass(w, c[0], 1.5, 0.16)); });
  for (let i = 0; i < 12; i++) on(44.1 + 1.2 * (1 - (1 - i / 12) ** 0.5), (w) => tick(w, 900 + i * 70, 0.055)); on(45.32, (w) => bell(w, 84, 0.13)); for (let i = 0; i < 16; i++) on(43.8 + i * 0.17, (w) => step(w, 0.035, rnd(i) - 0.5));
  [[46.2, 72], [46.65, 76], [47.1, 79]].forEach(([t, n]) => on(t, (w) => { snap(w, 0.6); bell(w + 0.03, n, 0.15, 1.1); })); [46.42, 46.88, 47.3].forEach((t) => on(t, (w) => { tone(w, 150, 0.12, { to: 80, v: 0.2, type: "triangle" }); noise(w, 0.04, { f: 400, v: 0.12 }); }));
  // 사장님이 예측을 본다: 폰이 올라오고, 손님, 매출
  hold(0.02, (w) => whoosh(w, 0.4, 0.14, 400, 2200)); hold(0.1, (w) => pad(w, [53, 60, 64], 2.6, 0.026));
  hold(0.32, (w) => { pop(w, 0.2, 440); bell(w + 0.04, 77, 0.11); }); hold(0.97, (w) => { pop(w, 0.22, 560); [79, 84].forEach((n, i) => bell(w + 0.04 + i * 0.09, n, 0.12)); }); hold(2.5, (w) => whoosh(w, 0.28, 0.1, 1800, 500));
  on(47.96, (w) => pop(w, 0.24)); on(48.5, (w) => { snap(w, 1); tone(w, 110, 0.5, { to: 44, v: 0.65 }); [60, 64, 67, 72, 76].forEach((n, i) => { brass(w + 0.03, n, 1.1, 0.034); bell(w + 0.05 + i * 0.05, n + 12, 0.1, 1.6); }); bass(w, 36, 1, 0.3); }); on(48.62, (w) => roar(w, 1.4, 0.16)); on(49.2, (w) => whoosh(w, 0.8, 0.26, 300, 3600));
  // 9 QR 인증
  song(50, [CM, FM], (t) => (t < 53.45 ? 0.62 : 0), [[[0, 67, 0.64], [0.64, 69, 0.36], [1, 72, 1], [2, 76, 0.64], [2.64, 74, 0.36]], [[1, 77, 0.64], [1.64, 76, 0.36], [2, 74, 1], [3, 71, 1]]]);
  on(50.02, (w) => door(w, 0.15)); for (let i = 0; i < 14; i++) on(50.1 + i * 0.13, (w) => step(w, 0.07, -0.5 + i * 0.05)); on(50.42, (w) => pop(w, 0.22)); on(51.66, (w) => tone(w, 1400, 0.06, { v: 0.1 })); on(51.82, (w) => tone(w, 1400, 0.06, { v: 0.1 }));
  on(52, (w) => { tone(w, M(88), 0.16, { v: 0.17, wet: 0.3 }); bell(w + 0.12, 93, 0.2, 1.4); tone(w + 0.02, 150, 0.18, { to: 60, v: 0.5 }); noise(w, 0.08, { f: 800, v: 0.35 }); }); on(52.14, (w) => noise(w, 0.35, { f: 1500, to: 2300, q: 2, v: 0.07, a: 0.1 })); on(52.62, (w) => { pop(w, 0.2); roar(w + 0.1, 1.2, 0.17); }); on(53.45, (w) => whoosh(w, 0.7, 0.24, 300, 3000));
  on(53.9, (w) => { pad(w, [53, 60, 69], 1.1, 0.035); bass(w, 41, 0.8, 0.2); }); on(54.5, (w) => { pad(w, [55, 62, 71], 1, 0.035); bass(w, 43, 0.9, 0.2); });
  [72, 76, 79, 84].forEach((n, i) => on(54.6 + i * 0.24, (w) => { snap(w, 0.5); for (let k = 0; k < 3; k++) noise(w + k * 0.06, 0.03, { f: 5200, q: 3, v: 0.1 }); bell(w + 0.02, n, 0.2, 1.9); }));
  on(55.62, (w) => { [48, 55, 60, 64, 67].forEach((n) => brass(w, n, 1.5, 0.036)); [72, 76, 79, 84, 88].forEach((n, i) => bell(w + i * 0.055, n, 0.12, 2.6)); bass(w, 36, 1.6, 0.3); kick(w, 0.6); roar(w, 2, 0.24); });
  // 마지막 화면: 구성 요소가 하나씩 놓인다
  [SHOW.server, SHOW.data, SHOW.owner, SHOW.guest].forEach((s, i) => on(57 + s, (w) => { pop(w, 0.08, 380 + i * 35); pluck(w, 60 + [0, 4, 7, 7][i], 0.05, 0.4); }));
  SHOW.steps.forEach((s, i) => on(57 + s, (w) => { pop(w, 0.1, 460 + i * 45); bell(w + 0.04, [72, 74, 76, 79, 84][i], 0.07, 0.9); }));
  ev.sort((a, b) => a[0] - b[0]);

  let ptr = 0;
  const setBed = (t, w, k = 0.12) => bed(t).forEach((v, i) => beds[i].gain.setTargetAtTime(v, w, k));
  return {
    ctx, master,
    /** 재생 중 매 프레임 부른다. 조금 앞의 소리까지 미리 예약한다 */
    tick(t) { const now = ctx.currentTime; setBed(inner(t), now); while (ptr < ev.length && ev[ptr][0] < t + 0.13) { const [et, f] = ev[ptr++]; if (et > t - 0.12) f(Math.max(now + 0.002, now + et - t)); } },
    seek(t) { const old = [bus, wet], now = ctx.currentTime; for (const n of old) { n.gain.setTargetAtTime(0, now, 0.02); setTimeout(() => n.disconnect(), 250); } fresh(); ptr = ev.findIndex((e) => e[0] >= t - 0.02); if (ptr < 0) ptr = ev.length; },
    quiet() { const now = ctx.currentTime; beds.forEach((b) => b.gain.setTargetAtTime(0, now, 0.1)); },
    mute(m) { master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.03); },
    /** 점검용: 처음부터 끝까지 한 번에 예약한다(OfflineAudioContext) */
    all(end) { for (const [et, f] of ev) f(et + 0.01); for (let t = 0; t < end; t += 0.05) setBed(inner(t), t); },
  };
}
