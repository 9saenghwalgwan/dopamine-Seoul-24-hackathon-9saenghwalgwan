// 소리는 모두 이 파일에서 합성한다. 외부 음원, 중계 음성, 응원가를 쓰지 않는다. 악기는 1분 이야기와 같고 악보만 새로 썼다.
import { seg, mix, rnd } from "../art.js";
import { SEGS } from "./scenes2.js";
import { strokes } from "./part3.js";
import { STOP, SHOW, JOY } from "./part5.js";

const M = (n) => 440 * 2 ** ((n - 69) / 12);
/** 깔리는 소리의 크기: [관중, 식당 말소리, 밤] */
const BED = { give: () => [0, 0.16, 0], drop: (t) => [0, t < 1.1 ? 0.16 : 0.05, 0], step: (t) => [0, t < 0.6 ? 0.1 : 0.03, 0], fly: (t) => [0.1 * seg(t, 1.8, 2.7), 0, 0.12], mlb: (t) => [t < 1.3 ? 0.34 : t < 3.8 ? mix(0.3, 0.5, seg(t, 1.3, 3.8)) : t < 4.8 ? 0.05 : t < 6.2 ? 0.55 : mix(0.5, 0.25, seg(t, 6.6, 8.3)), 0, 0], boxes: (t) => [t > 7.05 ? 0.16 : 0, 0, 0], meter: (t) => [0, t > 4 ? 0.14 : 0, t < 3.2 ? 0.18 : 0.08], steps: () => [0, 0.06, 0.05], b2b: (t) => [t > 6.5 && t < 8 ? 0.2 : 0.05, t > 8.3 ? 0.16 : 0.06, 0], towns: () => [0, 0, 0.12], seven: () => [0, 0, 0.1], winter: () => [0, 0, 0.1], catch: (t) => [t < 1.5 ? 0.14 : 0, 0, 0] };
function bed(t) { const s = SEGS.findLast((q) => t >= q.at); return (s && t < s.at + s.dur && BED[s.id]?.(t - s.at)) || [0, 0, 0]; }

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

  /* --- 시각표: 장면이 시작하고 나서의 초로 적는다 --- */
  const ev = [], in_ = (id) => { const z = SEGS.find((q) => q.id === id).at; return (t, f) => ev.push([z + t, f]); };
  const CM = [48, 60, 64, 67], AM = [45, 60, 64, 69], FM = [41, 60, 65, 69], GM = [43, 59, 62, 67];
  const coin = (w, k = 0, v = 0.13) => { tone(w, M(88 + k), 0.07, { type: "square", v: v * 0.45, lp: 5200 }); tone(w + 0.065, M(93 + k), 0.42, { type: "square", v: v * 0.45, lp: 5200, wet: 0.25 }); bell(w + 0.065, 93 + k, v * 0.6, 0.6); };
  const beep = (w, v = 0.17) => { tone(w, M(88), 0.11, { v, wet: 0.2 }); tone(w, M(88), 0.11, { type: "square", v: v * 0.18, lp: 3000 }); };
  const thud = (w, v = 0.5) => { tone(w, 110, 0.32, { to: 40, v }); noise(w, 0.12, { type: "lowpass", f: 900, to: 160, v: v * 0.7, wet: 0.25 }); };
  const mittPop = (w, v = 0.9) => { noise(w, 0.16, { type: "lowpass", f: 5200, to: 500, v, wet: 0.7 }); noise(w, 0.035, { f: 2600, q: 0.6, v: v * 0.85 }); tone(w, 190, 0.22, { to: 58, v: v * 0.8 }); };
  /** 여러 사람이 한 음절을 외친다. 모음은 포먼트로 만든다 */
  const syll = (w, d, forms, f0, v, n) => { const inn = ctx.createGain(), e = ctx.createGain(); e.gain.setValueAtTime(0.0001, w); e.gain.exponentialRampToValueAtTime(v, w + 0.035); e.gain.setValueAtTime(v, w + d * 0.55); e.gain.exponentialRampToValueAtTime(0.0004, w + d);
    for (const [f, q, k] of forms) { const x = ctx.createGain(); x.gain.value = k; chain(inn, bp(f, q), x, e); } e.connect(bus); const x = ctx.createGain(); x.gain.value = 0.45; e.connect(x); x.connect(wet);
    for (let i = 0; i < n; i++) { const s = ctx.createOscillator(), r = 0.62 + rnd(i + 3) * 1.1, t0 = w + rnd(i + 21) * 0.035; s.type = "sawtooth"; s.frequency.setValueAtTime(f0 * r * 1.05, t0); s.frequency.exponentialRampToValueAtTime(f0 * r * 0.9, w + d); s.connect(inn); s.start(t0); s.stop(w + d + 0.03); } };
  const pizza = (w, v, n = 16) => { noise(w - 0.02, 0.03, { f: 1200, q: 0.8, v: v * 0.5 }); syll(w, 0.2, [[320, 5, 1], [2250, 8, 0.75], [3000, 9, 0.35]], 215, v, n); noise(w + 0.17, 0.085, { f: 5600, q: 1.1, v: v * 0.4, a: 0.02, wet: 0.2 }); syll(w + 0.245, 0.3, [[780, 4, 1.1], [1250, 6, 0.7], [2600, 8, 0.2]], 200, v * 1.15, n); };
  /** 화음 하나에 네 박. vol은 0~1 */
  const groove = (on, t0, chords, vol, o = {}) => chords.forEach((c, b) => { for (let k = 0; k < (o.beats || 4); k++) { const t = t0 + b * (o.beats || 4) * 0.5 + k * 0.5; if (o.until && t > o.until) return;
    on(t, (w) => { bass(w, k === 2 ? c[0] + 7 - (c[0] > 43 ? 12 : 0) : c[0], 0.36, 0.22 * vol); if (o.drum !== 0) { k % 2 ? snare(w, 0.09 * vol) : kick(w, 0.36 * vol); hat(w, 0.03 * vol); } });
    on(t + 0.27, (w) => { if (o.drum !== 0) hat(w, 0.045 * vol); [1, 2, 3].forEach((j) => pluck(w + j * 0.009, c[j], 0.075 * vol, 0.2, (j - 2) * 0.4)); }); } });
  const tune = (on, t0, list, v) => list.forEach(([p, n, d]) => on(t0 + p * 0.5, (w) => { pluck(w, n, 0.19 * v, 0.2 + d * 0.5, 0.1); tone(w, M(n), d * 0.5, { type: "square", v: 0.026 * v, lp: 1900, hold: 1, a: 0.015, rel: 0.05, wet: 0.2 }); }));

  /* 타이핑 카드: 자판 소리, 줄마다 화음 하나, 마지막에 떨어지는 공 */
  const key = (w, i, v = 0.2) => { v *= 1.7; const r = rnd(i * 3.7 + 1); noise(w, 0.022, { f: 2300 + r * 1500, q: 1.3, v: v * (0.7 + r * 0.5), pan: (r - 0.5) * 0.3, wet: 0.08 }); tone(w, 210 + r * 60, 0.045, { to: 120, v: v * 0.55, type: "triangle" }); noise(w + 0.034, 0.014, { f: 4200, q: 2, v: v * 0.22 }); };
  const card = (id, pads, hit) => { const on = in_(id), q = SEGS.find((s) => s.id === id); let t = 0.22, n = 0;
    q.lines.forEach(([s], l) => { const k = strokes(s).length; for (let i = 1; i < k; i += 2) on(t + i * 0.042, (w) => key(w, ++n + l * 31, (i >= k - 2 ? 0.26 : 0.2) * (pads ? 1 : 1.6))); if (pads?.[l]) on(Math.max(0, t - 0.08), (w) => { pad(w, pads[l].slice(1), k * 0.042 + 0.5, 0.034); bass(w, pads[l][0], k * 0.042 + 0.2, 0.13); }); t += k * 0.042 + 0.12; });
    on(t + 0.15, (w) => { tap(w, 0.3); tone(w, 170, 0.14, { to: 80, v: 0.3 }); hit(w); }); on(t + 0.44, (w) => tap(w, 0.13)); on(t + 0.73, (w) => tap(w, 0.06)); return [on, t]; };
  const win = (w, v = 1, ns = [60, 64, 67, 72]) => { bass(w, ns[0] - 12, 0.75, 0.22 * v); ns.forEach((n, i) => { bell(w + i * 0.03, n + 12, 0.1 * v, 1.3); pluck(w + i * 0.012, n, 0.09 * v, 0.6); }); };
  card("m0", [[41, 53, 60, 69], [43, 55, 62, 71]], (w) => win(w, 1));
  card("m1", [[45, 57, 60, 64], [38, 53, 57, 62]], (w) => { bell(w, 69, 0.1, 1.5); bell(w + 0.02, 64, 0.08, 1.5); bass(w, 45, 0.8, 0.16); });
  { const [on, t] = card("m2", [[41, 53, 60, 69], [43, 55, 62, 71]], (w) => win(w, 1.1)); on(t + 0.45, (w) => whoosh(w, 0.62, 0.2, 300, 3800)); }
  { const [on] = card("m3", [[48, 55, 60, 64], [43, 55, 59, 67]], (w) => { win(w, 1); kick(w, 0.5); [60, 64, 67].forEach((n) => brass(w, n, 0.35, 0.034)); }); on(0.02, (w) => kick(w, 0.35)); }
  card("m4", [[45, 57, 60, 69], [43, 55, 62, 71]], (w) => win(w, 1.1, [60, 64, 67, 76]));
  card("m6", [[41, 53, 57, 65], [43, 55, 59, 67]], (w) => { win(w, 0.9); for (let k = 0; k < 3; k++) noise(w + k * 0.12, 0.05, { type: "highpass", f: 7000, v: 0.05, wet: 0.3 }); });

  /* 1 쿠폰의 문제: 가벼운 낮 산책이 쿠폰을 밟는 순간 멈춘다 */
  { const on = in_("give"); groove(on, 0, [CM, FM], 0.6, { until: 2.3 }); tune(on, 0, [[0, 67, 0.6], [0.64, 69, 0.3], [1, 72, 0.9], [2, 69, 0.6], [2.64, 72, 0.3], [3, 74, 0.9], [4, 72, 0.6]], 0.75); for (let i = 0; i < 8; i++) on(0.1 + i * 0.29, (w) => step(w, 0.06, -0.3 + i * 0.07)); on(0.14, (w) => whoosh(w, 0.26, 0.15, 700, 2600)); on(0.45, (w) => noise(w, 0.06, { f: 3800, q: 1, v: 0.15 })); on(0.66, (w) => pop(w, 0.22, 380)); on(1.6, (w) => noise(w, 0.22, { f: 2600, to: 1200, q: 1, v: 0.1, a: 0.05 })); }
  { const on = in_("drop"); for (let i = 0; i < 8; i++) on(0.05 + i * 0.349, (w) => step(w, 0.085 * (i < 4 ? 1 : 1 - (i - 3) * 0.17), -0.1 + i * 0.1)); for (let k = 0; k < 2; k++) on(k * 0.5, (w) => { bass(w, [48, 43][k], 0.34, 0.14); });
    [[0.27, 76, 0.16], [0.45, 79, 0.16], [0.63, 84, 0.34]].forEach(([t, n, d]) => on(t, (w) => { tone(w, M(n), d, { v: 0.1, a: 0.03, hold: 1, rel: 0.06, wet: 0.35, to: M(n) * 1.012 }); noise(w, d, { f: M(n), q: 12, v: 0.07, a: 0.03 }); }));
    on(1.1, (w) => { tone(w, M(79), 1.25, { to: M(60), v: 0.12, a: 0.04, wet: 0.35 }); pluck(w, 72, 0.12, 0.3); }); for (let i = 0; i < 9; i++) on(1.14 + i * 0.14, (w) => noise(w, 0.12, { f: 1500 - i * 80, to: 3000 - i * 170, q: 1.4, v: 0.62 - i * 0.04, a: 0.05, pan: Math.sin(i * 1.9) * 0.5, wet: 0.25 })); on(2.43, (w) => { noise(w, 0.08, { f: 1700, q: 1, v: 0.5 }); tone(w, 200, 0.09, { to: 110, v: 0.3 }); }); }
  { const on = in_("step"); on(0.3, (w) => whoosh(w, 0.3, 0.2, 900, 250)); on(0.61, (w) => { thud(w, 0.95); tone(w, 70, 0.4, { to: 34, v: 0.5 }); for (let i = 0; i < 7; i++) noise(w + 0.03 + i * 0.036, 0.04, { f: 2400 + rnd(i) * 2600, q: 1.8, v: 0.22 * (1 - i / 9) }); });
    [[0.95, 64, 0.22], [1.2, 63, 0.22], [1.45, 62, 0.22], [1.7, 57, 0.8]].forEach(([t, n, d]) => on(t, (w) => { tone(w, M(n - 12), d, { type: "sawtooth", v: 0.06, lp: 900, a: 0.03, hold: 1, wet: 0.3, to: M(n - 12) * 0.975 }); pluck(w, n, 0.08, 0.4); })); for (let i = 0; i < 14; i++) on(1.4 + 1.2 * (1 - (1 - i / 14) ** 0.55), (w) => { noise(w, 0.035, { f: 500 + (i % 2) * 160, q: 2, v: 0.3 * (1 - i / 18), pan: -0.5 + i * 0.04 }); tone(w, 150, 0.04, { to: 110, v: 0.2 * (1 - i / 18) }); }); }

  /* 2 기대감의 힘 */
  { const on = in_("fly"); on(0, (w) => { pad(w, [57, 60, 64, 69], 1.5, 0.03); bass(w, 45, 1.2, 0.18); noise(w, 2.6, { type: "lowpass", f: 420, v: 0.1, a: 0.5 }); whoosh(w, 1.3, 0.22, 260, 2400); }); on(1.3, (w) => { pad(w, [55, 59, 62, 67], 1.5, 0.03); bass(w, 43, 1.2, 0.18); noise(w, 1.3, { f: 2400, to: 500, q: 1.6, v: 0.2, a: 0.1, wet: 0.2 }); });
    [69, 72, 76, 81, 79, 76, 72, 76, 67, 71, 74, 79, 83, 79, 86, 91].forEach((n, i) => on(0.08 + i * 0.163, (w) => bell(w, n, 0.055 + i * 0.002, 0.8))); on(2.1, (w) => whoosh(w, 0.6, 0.24, 400, 4200)); }
  { const on = in_("mlb"), P = 1 / 1.9, T1 = 1.3, T2 = 3.8, T3 = 6.22; // part7의 순서와 같다
    on(0, (w) => { noise(w, 0.6, { f: 800, q: 0.6, v: 0.2, a: 0.05, wet: 0.3 }); kick(w, 0.4); }); [[0.02, [60, 65, 69]], [0.28, [60, 65, 69]], [0.42, [62, 67, 71]], [0.7, [64, 67, 72]]].forEach(([t, ns], i) => on(t, (w) => ns.forEach((n) => { tone(w, M(n), i === 3 ? 0.42 : 0.12, { type: "square", v: 0.032, lp: 2600, hold: 1, a: 0.008, wet: 0.35 }); tone(w, M(n + 12), i === 3 ? 0.42 : 0.12, { v: 0.04, hold: 1, wet: 0.35 }); }))); on(0.14, (w) => snap(w, 0.25));
    for (let k = 0; k < 5; k++) { const t = T1 + k * P, v = 0.7 + k * 0.13; on(t, (w) => { for (let i = 0; i < 3; i++) clap(w + rnd(k * 5 + i) * 0.022, 0.15 * v); tom(w, 0.3 * v, 84); }); on(t + P / 2, (w) => hat(w, 0.05 * v)); }
    [[0.3, 0.2, 10], [0.82, 0.25, 14], [1.36, 0.31, 18], [1.88, 0.38, 22]].forEach(([t, v, n]) => on(T1 + t, (w) => pizza(w, v, n)));
    on(T2, (w) => { tone(w, M(81), 0.95, { v: 0.022, a: 0.6, hold: 1 }); tone(w, M(82), 0.95, { v: 0.02, a: 0.6, hold: 1 }); }); on(T2 + 0.06, (w) => beatHeart(w, 0.7)); on(T2 + 0.46, (w) => beatHeart(w, 0.8)); on(T2 + 0.7, (w) => whoosh(w, 0.3, 0.4, 4200, 900)); on(T2 + 0.82, (w) => whoosh(w, 0.24, 0.34, 260, 1700)); on(T2 + 1, (w) => mittPop(w, 0.9));
    on(T2 + 1.2, (w) => { snap(w, 0.6); thud(w, 0.6); [48, 55, 60, 64].forEach((n) => brass(w, n, 0.3, 0.05)); bell(w + 0.03, 84, 0.16, 1.4); bell(w + 0.09, 88, 0.14, 1.4); }); on(T2 + 1.24, (w) => roar(w, 2.6, 0.55));
    [[T3, [60, 64, 67], 0.18], [T3 + 0.25, [60, 64, 67], 0.1], [T3 + 0.375, [64, 67, 72], 0.18], [T3 + 0.625, [67, 72, 76], 0.18], [T3 + 0.875, [65, 69, 74], 0.18], [T3 + 1.125, [67, 72, 76], 0.7]].forEach(([t, ns, d]) => on(t, (w) => { ns.forEach((n) => brass(w, n, d + 0.04, 0.052)); bass(w, ns[0] - 24, d, 0.24); })); for (let i = 0; i < 8; i++) on(T3 + i * 0.25, (w) => { i % 2 ? snare(w, 0.2) : kick(w, 0.5); hat(w + 0.125, 0.06); }); on(T3 + 0.15, (w) => { pop(w, 0.26); roar(w, 1.7, 0.34); for (let i = 0; i < 8; i++) bell(w + i * 0.05, 72 + [0, 2, 4, 7, 9, 12, 14, 16][i], 0.06, 0.6); }); on(T3 + 1.75, (w) => whoosh(w, 0.36, 0.18, 2600, 400)); }
  { const on = in_("boxes"); for (let i = 0; i < 24; i++) on(0.1 + i * 0.034, (w) => noise(w, 0.03, { f: 2100 + rnd(i) * 1700, q: 2, v: 0.4 + rnd(i + 4) * 0.16, pan: -0.6 + i * 0.05 })); [1.25, 1.85].forEach((t, i) => on(t, (w) => { pop(w, 0.26, 420 + i * 60); bell(w + 0.03, 76 + i * 3, 0.13, 0.9); }));
    on(2.08, (w) => { tone(w, 330, 0.75, { type: "sawtooth", to: 62, v: 0.075, lp: 1300, lpTo: 200, wet: 0.3 }); noise(w, 0.6, { type: "lowpass", f: 1800, to: 160, v: 0.16, a: 0.04 }); }); on(2.62, (w) => { tone(w, 62, 0.8, { v: 0.16, a: 0.05 }); bell(w, 57, 0.05, 1.2); }); on(3.35, (w) => whoosh(w, 0.36, 0.2, 400, 4200));
    const SW = 3.7, PENT = [0, 2, 4, 7, 9]; on(SW, (w) => { kick(w, 0.5); pad(w, [60, 65, 69], 1.7, 0.03); bass(w, 41, 1.5, 0.18); for (let i = 0; i < 12; i++) noise(w + i * 0.03, 0.03, { f: 2800, q: 2, v: 0.08 }); }); on(SW + 1.65, (w) => { pad(w, [59, 62, 67, 71], 1.7, 0.034); bass(w, 43, 1.5, 0.2); });
    for (let j = 0; j < 79; j++) { if (j > 24 && j % 2) continue; on(SW + 0.85 + 2.5 * (j / 78) ** 0.55, (w) => { const k = Math.floor(j / 4.4), n = 60 + PENT[k % 5] + 12 * Math.floor(k / 5); pluck(w, Math.min(n, 98), j < 25 ? 0.13 : 0.07, 0.22, rnd(j) - 0.5); if (j < 25) pop(w, 0.1, 380 + j * 14); else tick(w, 1300 + j * 14, 0.045); }); } for (let i = 0; i < 15; i++) on(SW + 1.9 + i * 0.095, (w) => snare(w, 0.02 + i * 0.008));
    on(SW + 3.36, (w) => { kick(w, 0.6); win(w, 1.3, [60, 64, 67, 72, 76]); [60, 64, 67, 72].forEach((n) => brass(w, n, 0.5, 0.04)); roar(w, 1, 0.22); }); }

  /* 3 사업성: 조용한 밤에서 손님이 올 때마다 음이 쌓인다 */
  { const on = in_("meter"), COME = [3.2, 4, 4.7, 5.3]; for (let i = 0; i < 5; i++) on(0.15 + i * 0.5, (w) => tick(w, i % 2 ? 1250 : 1600, 0.05)); [[0.1, 69], [0.6, 64], [1.6, 72], [2.1, 71]].forEach(([t, n]) => on(t, (w) => bell(w, n, 0.06, 1.5))); on(1, (w) => { pop(w, 0.2, 340); bell(w + 0.1, 76, 0.08, 0.8); }); on(0.05, (w) => pad(w, [45, 57, 60, 64], 2.9, 0.026));
    COME.forEach((v, i) => { for (let k = 0; k < 4; k++) on(v - 0.68 + k * 0.17, (w) => step(w, 0.08, -0.7 + k * 0.12)); on(v, (w) => { beep(w, 0.2); thud(w + 0.02, 0.3); }); on(v + 0.43, (w) => { coin(w, [0, 2, 4, 7][i], 0.17); bass(w, [48, 45, 41, 43][i], 0.45, 0.2); [CM, AM, FM, GM][i].slice(1).forEach((n, j) => pluck(w + j * 0.012, n, 0.07 + i * 0.012, 0.5, (j - 1) * 0.3)); }); }); on(6.1, (w) => win(w, 0.9)); on(6.15, (w) => choir(w, 0.5, 290, 390, 0.07, 6)); on(6.6, (w) => whoosh(w, 0.34, 0.14, 400, 2600)); }
  { const on = in_("steps"); on(0.02, (w) => { whoosh(w, 0.46, 0.3, 2400, 700); bass(w, 43, 0.45, 0.18); }); [0.5, 1.4, 2.3].forEach((t, i) => on(t, (w) => { pop(w, 0.26, 320 + i * 70); thud(w + 0.02, 0.6); const r = [48, 53, 55][i]; [r, r + 4, r + 7].forEach((n) => brass(w + 0.04, n + 12, 0.42, 0.038)); bass(w, r - 12, 0.6, 0.24); [0, 4, 7].forEach((n, j) => bell(w + 0.1 + j * 0.06, r + 24 + n, 0.09, 0.8)); })); [0.95, 1.85].forEach((t) => on(t, (w) => { kick(w, 0.3); hat(w + 0.22, 0.05); })); on(2.95, (w) => { pop(w, 0.18, 560); win(w, 1.15, [60, 64, 67, 72, 76]); kick(w, 0.45); }); on(4.2, (w) => whoosh(w, 0.38, 0.16, 400, 3000)); }
  { const on = in_("b2b"), S = STOP.map((v) => v + 1.15); on(0, (w) => { thud(w, 0.85); [48, 55, 60].forEach((n) => brass(w, n, 0.5, 0.045)); bell(w + 0.05, 84, 0.1, 1); }); on(0.82, (w) => whoosh(w, 0.5, 0.3, 400, 2800)); [0.5, 0.75, 1, 1.25].forEach((t, i) => on(t, (w) => { hat(w, 0.1); pluck(w, [48, 55, 60, 64][i], 0.13, 0.3); if (i % 2) kick(w, 0.28); })); groove(on, 1.5, [CM, FM, AM, GM, CM], 0.68, { until: 11.2 });
    S.forEach((t, i) => { on(t, (w) => { snap(w, 0.6); pop(w, 0.2, 360 + i * 60); bell(w + 0.04, 76 + i * 2, 0.11, 1); }); on(t + SHOW, (w) => { pop(w, 0.26, 460 + i * 50); whoosh(w - 0.02, 0.2, 0.14, 600, 2600); bell(w + 0.05, 79 + i * 2, 0.1, 0.8); }); if (i) on(t - 0.46, (w) => whoosh(w, 0.44, 0.18, 500, 2600)); });
    // 1 게임: 딱, 홈런 멜로디, 아이템
    on(S[0] + SHOW + 0.35, (w) => { snap(w, 0.9); tone(w, 980, 0.08, { to: 420, v: 0.3, type: "square", lp: 3000 }); }); [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => on(S[0] + SHOW + 0.85 + i * 0.06, (w) => tone(w, M(n + 12), 0.07, { type: "square", v: 0.06, lp: 4200, wet: 0.15 }))); on(S[0] + SHOW + 1.32, (w) => coin(w, 0, 0.16));
    // 2 굿즈: 이긴 날의 환호와 계산대 종
    on(S[1] + JOY, (w) => { roar(w, 1.2, 0.28); [65, 69, 72].forEach((n) => brass(w, n, 0.4, 0.04)); }); on(S[1] + JOY + 0.45, (w) => { tick(w, 2100, 0.12); bell(w + 0.06, 91, 0.16, 1); bell(w + 0.1, 96, 0.1, 1); });
    // 3 신메뉴: 바삭, 감탄
    on(S[2] + SHOW + 0.25, (w) => { for (let i = 0; i < 9; i++) noise(w + i * 0.027, 0.03, { f: 3000 + rnd(i) * 3400, q: 1.4, v: 0.34 * (1 - i / 12) }); noise(w, 1.1, { type: "highpass", f: 5200, v: 0.04, a: 0.08 }); }); on(S[2] + JOY, (w) => { choir(w, 0.6, 300, 420, 0.14, 9); [67, 71, 74, 79].forEach((n, i) => pluck(w + i * 0.06, n, 0.17, 0.4)); }); }

  /* 4 동네의 매출 */
  { const on = in_("towns"); on(0, (w) => { pad(w, [53, 60, 65, 69], 1.8, 0.03); bass(w, 41, 1.5, 0.18); }); on(1.6, (w) => { pad(w, [55, 62, 67, 71], 1.7, 0.034); bass(w, 43, 1.5, 0.2); }); for (let i = 0; i < 12; i++) on(0.2 + i * 0.068, (w) => bell(w, [65, 69, 72, 77, 81, 84][i % 6] + (i > 5 ? 2 : 0), 0.04, 0.5)); [[1, 72, 440], [1.4, 76, 540]].forEach(([t, n, f]) => on(t, (w) => { pop(w, 0.24, f); thud(w, 0.3); bell(w + 0.04, n, 0.13, 1); bell(w + 0.09, n + 7, 0.1, 1); })); for (let i = 0; i < 20; i++) on(1.05 + 1.5 * (1 - (1 - i / 20) ** 0.5), (w) => { tick(w, 950 + i * 55, 0.065); if (i % 3 === 0) pluck(w, 67 + [0, 2, 4, 5, 7, 9, 12][i / 3], 0.08, 0.25); }); }
  { const on = in_("seven"); for (let i = 0; i < 30; i++) on(0.04 + i * 0.039, (w) => { snap(w, 0.1 + i * 0.005); if (i % 2 === 0) bell(w, 60 + [0, 4, 7, 12, 16, 19, 24][Math.floor(i / 2) % 7] + (i > 13 ? 5 : 0), 0.04, 0.4); }); on(0.1, (w) => { noise(w, 1.1, { f: 400, to: 3200, q: 1, v: 0.13, a: 0.9 }); for (let i = 0; i < 10; i++) snare(w + 0.15 + i * 0.094, 0.02 + i * 0.01); });
    on(1.22, (w) => { thud(w, 0.8); snap(w, 0.8); [48, 55, 60, 64, 67].forEach((n) => brass(w, n, 1, 0.04)); [72, 76, 79, 84, 88].forEach((n, i) => bell(w + i * 0.05, n, 0.12, 1.8)); bass(w, 36, 1.1, 0.3); roar(w, 1.3, 0.14); }); }

  /* 5 겨울: 오르골. 공이 튈 때마다 한 음씩 올라간다 */
  { const on = in_("winter"), G = [CM, AM, FM, GM, AM, CM]; [0.55, 1.3, 2.05, 2.8, 3.55, 4.3].forEach((t, i) => { on(t, (w) => { pop(w, 0.22, 360 + i * 45); tap(w, 0.22); kick(w, 0.32); const n = [72, 74, 76, 77, 79, 84][i]; bell(w + 0.03, n, 0.16, 1.2); bell(w + 0.1, n + 7, 0.08, 1); bass(w, G[i][0], 0.55, 0.2); G[i].slice(1).forEach((m, j) => pluck(w + 0.02 + j * 0.012, m, 0.07, 0.4, (j - 1) * 0.35)); }); [0.1875, 0.375, 0.5625].forEach((d, k) => on(t + d, (w) => { noise(w, 0.06, { type: "highpass", f: 7200, v: k === 1 ? 0.05 : 0.03, wet: 0.3 }); bell(w, G[i][1 + k] + 12, 0.04, 0.5); })); });
    on(4.42, (w) => { whoosh(w, 0.55, 0.22, 500, 4200); win(w + 0.02, 1, [60, 64, 67, 72, 76]); }); [[5.05, 79], [5.425, 76], [5.8, 72], [6.175, 74], [6.55, 76]].forEach(([t, n]) => on(t, (w) => { bell(w, n, 0.085, 1.3); noise(w, 0.05, { type: "highpass", f: 7200, v: 0.035, wet: 0.3 }); })); on(4.8, (w) => { pad(w, [53, 60, 65, 69], 1.3, 0.024); bass(w, 41, 1.1, 0.13); }); on(5.95, (w) => { pad(w, [55, 62, 67, 71], 1.4, 0.026); bass(w, 43, 1.2, 0.14); }); }

  /* 6 마지막: 공을 잡고, 모든 소리가 멈추고, 글자만 찍힌다 */
  { const on = in_("catch"); on(0, (w) => { tone(w, 300, 1.46, { type: "sawtooth", to: 900, v: 0.035, lp: 1800, a: 1 }); noise(w, 1.49, { f: 400, to: 3600, q: 1.4, v: 0.34, a: 1.3 }); pad(w, [55, 59, 62, 65], 1.5, 0.034); }); for (let i = 0; i < 9; i++) on(0.1 + i * 0.155, (w) => tom(w, 0.1 + i * 0.035, 90 + i * 5)); on(1.5, (w) => mittPop(w, 1.05)); }
  { const [on, t] = card("m7", null, (w) => { bell(w, 72, 0.12, 1.4); bass(w, 48, 0.4, 0.14); }); on(t + 0.5, (w) => { snap(w, 0.55); tone(w, 1900, 0.3, { v: 0.012 }); [48, 55, 60, 64, 67].forEach((n) => brass(w, n, 1.7, 0.024)); [72, 76, 79, 84, 88].forEach((n, i) => bell(w + i * 0.075, n, 0.13, 2.6)); bass(w, 36, 1.7, 0.24); pad(w, [60, 64, 67, 72], 2.1, 0.022); }); }
  ev.sort((a, b) => a[0] - b[0]);

  let ptr = 0;
  const setBed = (t, w, k = 0.12) => bed(t).forEach((v, i) => beds[i].gain.setTargetAtTime(v, w, k));
  return {
    ctx, master,
    /** 재생 중 매 프레임 부른다. 조금 앞의 소리까지 미리 예약한다 */
    tick(t) { const now = ctx.currentTime; setBed(t, now); while (ptr < ev.length && ev[ptr][0] < t + 0.13) { const [et, f] = ev[ptr++]; if (et > t - 0.12) f(Math.max(now + 0.002, now + et - t)); } },
    seek(t) { const old = [bus, wet], now = ctx.currentTime; for (const n of old) { n.gain.setTargetAtTime(0, now, 0.02); setTimeout(() => n.disconnect(), 250); } fresh(); ptr = ev.findIndex((e) => e[0] >= t - 0.02); if (ptr < 0) ptr = ev.length; },
    quiet() { const now = ctx.currentTime; beds.forEach((b) => b.gain.setTargetAtTime(0, now, 0.1)); },
    mute(m) { master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.03); },
    /** 점검용: 처음부터 끝까지 한 번에 예약한다(OfflineAudioContext) */
    all(end) { for (const [et, f] of ev) f(et + 0.01); for (let t = 0; t < end; t += 0.05) setBed(t, t); },
  };
}
