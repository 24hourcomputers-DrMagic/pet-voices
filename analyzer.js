/* Pet Voices – on-device audio analysis, phrase matching, similarity scoring
   and reference-sound synthesis. Pure JS; works in browsers and Node. */
(function (root) {
  'use strict';

  /* ---------- small DSP helpers ---------- */
  function fft(re, im) { // in-place radix-2
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = a + len / 2;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }
  const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function melFilters(nfft, sr, nb, fmax) {
    const mel = f => 2595 * Math.log10(1 + f / 700), inv = m => 700 * (Math.pow(10, m / 2595) - 1);
    const lo = mel(80), hi = mel(fmax), pts = [];
    for (let i = 0; i < nb + 2; i++) pts.push(Math.floor((nfft / 2) * inv(lo + (hi - lo) * i / (nb + 1)) / (sr / 2)));
    const bank = [];
    for (let b = 1; b <= nb; b++) {
      const f = new Float32Array(nfft / 2 + 1);
      for (let k = pts[b - 1]; k < pts[b]; k++) f[k] = (k - pts[b - 1]) / Math.max(1, pts[b] - pts[b - 1]);
      for (let k = pts[b]; k < pts[b + 1]; k++) f[k] = (pts[b + 1] - k) / Math.max(1, pts[b + 1] - pts[b]);
      bank.push(f);
    }
    return bank;
  }

  /* ---------- feature extraction ---------- */
  function extractFeatures(samples, sr, opts) {
    opts = opts || {};
    const N = 2048, HOP = Math.round(sr * 0.0107) || 512, NF = 4096, NMEL = 26, NCEP = 13;
    const hann = new Float32Array(N); for (let i = 0; i < N; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    const bank = melFilters(NF, sr, NMEL, Math.min(8000, sr / 2 - 100));
    const minLag = Math.max(2, Math.floor(sr / Math.min(5000, sr / 4))), maxLag = Math.min(N - 1, Math.floor(sr / 50));
    const frames = [];
    const re = new Float64Array(NF), im = new Float64Array(NF), re2 = new Float64Array(NF), im2 = new Float64Array(NF);
    for (let start = 0; start + N <= samples.length || (start === 0 && samples.length > 0); start += HOP) {
      let sum = 0, esum = 0;
      const ew = Math.min(N, HOP * 2), eo = Math.floor((N - ew) / 2);
      for (let i = eo; i < eo + ew; i++) { const x = samples[start + i] || 0; esum += x * x; }
      re.fill(0); im.fill(0); re2.fill(0); im2.fill(0);
      for (let i = 0; i < N; i++) { const x = samples[start + i] || 0; sum += x * x; re[i] = x * hann[i]; re2[i] = x; }
      const rms = Math.sqrt(sum / N), erms = Math.sqrt(esum / ew);
      fft(re, im);
      const mag = new Float64Array(NF / 2 + 1); let msum = 0, csum = 0, lsum = 0, cnt = 0;
      for (let k = 1; k <= NF / 2; k++) {
        const m = Math.hypot(re[k], im[k]); mag[k] = m; msum += m; csum += m * k * sr / NF;
        if (k * sr / NF < 10000) { lsum += Math.log(m + 1e-10); cnt++; }
      }
      const centroid = msum > 0 ? csum / msum : 0;
      const am = mean(Array.from(mag.subarray(1, Math.floor(10000 * NF / sr))));
      const flatness = am > 0 ? Math.exp(lsum / cnt) / am : 1;
      // MFCC-like
      const logmel = bank.map(f => { let e = 0; for (let k = 0; k < f.length; k++) if (f[k]) e += f[k] * mag[k] * mag[k]; return Math.log(e + 1e-10); });
      const mfcc = new Float32Array(NCEP);
      for (let c = 0; c < NCEP; c++) { let s = 0; for (let b = 0; b < NMEL; b++) s += logmel[b] * Math.cos(Math.PI * c * (b + 0.5) / NMEL); mfcc[c] = s; }
      // pitch: autocorrelation via FFT (unwindowed frame, zero padded)
      fft(re2, im2);
      for (let k = 0; k < NF; k++) { re2[k] = re2[k] * re2[k] + im2[k] * im2[k]; im2[k] = 0; }
      fft(re2, im2); // real & even => forward FFT == inverse up to scale
      const r0 = re2[0] || 1e-12;
      let best = 0, bestLag = 0, passedZero = false;
      const nacf = lag => (re2[lag] / r0) * (N / (N - lag));
      let gmax = 0;
      for (let lag = minLag; lag <= maxLag; lag++) { const v = nacf(lag); if (v > gmax) gmax = v; }
      for (let lag = minLag; lag <= maxLag; lag++) {
        const v = nacf(lag);
        if (v < 0) passedZero = true;
        if (!passedZero && lag > minLag + 2 && v < nacf(minLag)) passedZero = true;
        if (passedZero && v > nacf(lag - 1) && v >= nacf(lag + 1) && v > 0.85 * gmax) { best = v; bestLag = lag; break; }
      }
      let f0 = 0;
      if (bestLag) { // parabolic refinement
        const a = nacf(bestLag - 1), b = nacf(bestLag), c = nacf(bestLag + 1), d = a - 2 * b + c;
        const off = d ? 0.5 * (a - c) / d : 0; f0 = sr / (bestLag + clamp(off, -1, 1));
      }
      frames.push({ t: start / sr, rms: erms, lrms: rms, db: 20 * Math.log10(erms + 1e-9), centroid, flatness, mfcc, f0, clarity: clamp(best, 0, 1) });
      if (samples.length < N) break;
    }
    const hopT = HOP / sr;
    // activity detection
    const dbs = frames.map(f => f.db), peakDb = Math.max(...dbs), floor = pct(dbs, 0.1);
    const thr = Math.max(floor + 8, peakDb - 28, -70);
    const act = frames.map(f => f.db > thr);
    let bursts = [], cur = null, gap = 0;
    const maxGap = Math.round(0.05 / hopT), minLen = Math.round(0.03 / hopT);
    act.forEach((a, i) => {
      if (a) { if (!cur) cur = { s: i, e: i }; cur.e = i; gap = 0; }
      else if (cur) { gap++; if (gap > maxGap) { bursts.push(cur); cur = null; gap = 0; } }
    });
    if (cur) bursts.push(cur);
    bursts = bursts.filter(b => b.e - b.s + 1 >= minLen);
    if (!bursts.length && frames.length) bursts = [{ s: 0, e: frames.length - 1 }];
    const first = bursts.length ? bursts[0].s : 0, last = bursts.length ? bursts[bursts.length - 1].e : 0;
    const activeIdx = []; bursts.forEach(b => { for (let i = b.s; i <= b.e; i++) activeIdx.push(i); });
    const active = activeIdx.map(i => frames[i]);
    const span = (last - first + 1) * hopT + (N / sr) * 0.5;
    const voiced = active.filter(f => f.clarity > 0.55 && f.f0 > 0);
    const pitch = median(voiced.map(f => f.f0));
    // contour within the longest burst
    const lb = bursts.reduce((m, b) => (b.e - b.s) > (m.e - m.s) ? b : m, bursts[0] || { s: 0, e: 0 });
    const lv = frames.slice(lb.s, lb.e + 1).filter(f => f.clarity > 0.55 && f.f0 > 0 && Math.abs(12 * Math.log2(f.f0 / (pitch || f.f0))) < 12);
    let contour = 0;
    if (lv.length >= 4) {
      const third = Math.max(1, Math.floor(lv.length / 3));
      const st = x => 12 * Math.log2(x);
      contour = st(median(lv.slice(-third).map(f => f.f0))) - st(median(lv.slice(0, third).map(f => f.f0)));
    }
    const lin = active.map(f => f.lrms), m = mean(lin);
    const cv = m ? Math.sqrt(mean(lin.map(x => (x - m) * (x - m)))) / m : 1;
    // envelope over full span, for compare mode
    const env = frames.slice(first, last + 1).map(f => f.db);
    return {
      sr, hopT,
      duration: Math.round(span * 100) / 100,
      bursts: bursts.length,
      burstTimes: bursts.map(b => [b.s * hopT, (b.e + 1) * hopT]),
      peakDb: Math.round(peakDb * 10) / 10,
      rmsDb: Math.round(20 * Math.log10(Math.sqrt(mean(active.map(f => f.rms * f.rms))) + 1e-9) * 10) / 10,
      pitch: Math.round(pitch),
      voicedRatio: active.length ? voiced.length / active.length : 0,
      clarity: mean(active.map(f => f.clarity)),
      contour: Math.round(contour * 10) / 10,
      centroid: Math.round(mean(active.map(f => f.centroid))),
      flatness: mean(active.map(f => f.flatness)),
      steadiness: 1 - clamp(cv, 0, 1),
      silent: peakDb < -60,
      mfccSeq: active.map(f => f.mfcc),
      pitchSeq: active.map(f => (f.clarity > 0.55 ? f.f0 : 0)),
      env
    };
  }

  /* ---------- feature -> categories ---------- */
  function categorize(f, animal) {
    const base = (animal && animal.pitch) || 600;
    let rel;
    if (f.voicedRatio >= 0.2 && f.pitch) rel = f.pitch / base;
    else rel = (f.centroid || base * 3) / (base * 3.5);
    return {
      p: rel < 0.7 ? 'l' : rel > 1.45 ? 'h' : 'm',
      d: f.duration < 0.6 ? 's' : f.duration > 1.4 ? 'l' : 'm',
      b: f.bursts <= 1 ? '1' : f.bursts <= 3 ? 'f' : 'm',
      c: f.contour > 1.5 ? 'r' : f.contour < -1.5 ? 'f' : 'x',
      v: f.peakDb < -30 ? 'q' : f.peakDb > -14 ? 'L' : 'm',
      t: (f.clarity > 0.6 && f.flatness < 0.3) ? 'o' : (f.clarity < 0.45 || f.flatness > 0.35) ? 'n' : 'm',
      s: (f.steadiness > 0.65 && f.duration > 1) ? 'y' : 'n'
    };
  }
  function parseProfile(s) { const o = {}; (s || '').split(/\s+/).filter(Boolean).forEach(kv => { const [k, v] = kv.split(':'); o[k] = v; }); return o; }

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }

  function translate(features, animal, ctx, data) {
    ctx = ctx || {};
    data = data || root.PV_DATA;
    const bank = data.PHRASES[animal.group] || data.PHRASES.generic;
    const cat = categorize(features, animal);
    const seed = [features.duration, features.pitch, features.bursts, features.centroid].join('|');
    const scored = bank.map((ph, i) => {
      const prof = parseProfile(ph[2]); let score = 0.5, hit = 0, miss = 0, keys = 0;
      for (const k in prof) {
        keys++;
        const val = cat[k];
        if (val === prof[k]) { score += 2; hit++; }
        else if (val === 'm' || val === 'x' || (k === 's' && val === 'n')) score -= 0.25;
        else { score -= 1.4; miss++; }
      }
      if (ph[3]) score += (ctx.age === ph[3]) ? 1.8 : -2.5;
      score += hash(seed + i) * 0.6; // gentle variety between near-ties
      return { text: ph[0], emotion: ph[1], score, hit, miss, keys };
    }).sort((a, b) => b.score - a.score);
    const top = scored[0], second = scored[1] || { score: top.score - 2 };
    const exps = scored.map(s => Math.exp((s.score - top.score) / 1.2)), z = exps.reduce((a, b) => a + b, 0);
    const prob = exps[0] / z;
    const matchFrac = top.keys ? top.hit / top.keys : 0.5;
    let confidence = Math.round(clamp(30 + prob * 45 + matchFrac * 20 + clamp(top.score - second.score, 0, 3) * 2, 25, 94));
    if (features.silent) confidence = 12;
    return { phrase: features.silent ? "Hmm, I couldn't hear anything. Try again closer to your pet!" : top.text,
             emotion: features.silent ? 'curious' : top.emotion, confidence, categories: cat,
             alternatives: scored.slice(1, 3).map(s => s.text), why: describe(features, cat) };
  }

  function describe(f, cat) {
    const parts = [];
    parts.push(f.duration.toFixed(1) + 's');
    parts.push(f.bursts === 1 ? '1 sound' : f.bursts + ' bursts');
    if (f.pitch && f.voicedRatio >= 0.2) parts.push('~' + f.pitch + ' Hz' + (cat.c === 'r' ? ' rising ↗' : cat.c === 'f' ? ' falling ↘' : ' steady'));
    else parts.push('mostly breathy/noisy');
    parts.push({ q: 'quiet', L: 'loud', m: 'medium volume' }[cat.v]);
    parts.push(f.centroid > 3000 ? 'bright tone' : f.centroid < 900 ? 'deep tone' : 'warm tone');
    if (cat.s === 'y') parts.push('very steady');
    return parts.join(' · ');
  }

  /* ---------- similarity (compare mode) ---------- */
  function normSeq(seq) {
    if (!seq.length) return [];
    const d = seq[0].length, mu = new Float32Array(d);
    seq.forEach(v => { for (let i = 1; i < d; i++) mu[i] += v[i] / seq.length; });
    return seq.map(v => { const o = new Float32Array(d - 1); for (let i = 1; i < d; i++) o[i - 1] = v[i] - mu[i]; return o; });
  }
  function decimate(seq, max) { if (seq.length <= max) return seq; const out = []; for (let i = 0; i < max; i++) out.push(seq[Math.floor(i * seq.length / max)]); return out; }
  function dtw(a, b) {
    const n = a.length, m = b.length; if (!n || !m) return Infinity;
    const dist = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) { const d = x[i] - y[i]; s += d * d; } return Math.sqrt(s); };
    let prev = new Float64Array(m + 1).fill(Infinity), cur = new Float64Array(m + 1);
    prev[0] = 0;
    for (let i = 1; i <= n; i++) {
      cur.fill(Infinity);
      for (let j = 1; j <= m; j++) cur[j] = dist(a[i - 1], b[j - 1]) + Math.min(prev[j], cur[j - 1], prev[j - 1]);
      [prev, cur] = [cur, prev];
    }
    return prev[m] / (n + m);
  }
  function resample(arr, n) { if (!arr.length) return new Array(n).fill(0); return Array.from({ length: n }, (_, i) => arr[Math.min(arr.length - 1, Math.floor(i * arr.length / n))]); }
  function pearson(a, b) { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return sa && sb ? s / Math.sqrt(sa * sb) : 0; }

  let TIMBRE_D0 = 2.5, TIMBRE_K = 6;
  function compare(fa, fb) {
    const parts = {};
    const d = dtw(decimate(normSeq(fa.mfccSeq), 250), decimate(normSeq(fb.mfccSeq), 250));
    parts.timbre = isFinite(d) ? Math.exp(-Math.max(0, d - TIMBRE_D0) / TIMBRE_K) : 0;
    const pa = fa.voicedRatio >= 0.2 ? fa.pitch : fa.centroid / 3, pb = fb.voicedRatio >= 0.2 ? fb.pitch : fb.centroid / 3;
    parts.pitch = pa && pb ? Math.exp(-Math.abs(Math.log2(pa / pb)) * 1.6) : 0.3;
    parts.duration = Math.pow(Math.min(fa.duration, fb.duration) / Math.max(fa.duration, fb.duration, 0.01), 0.7);
    parts.rhythm = (pearson(resample(fa.env, 60), resample(fb.env, 60)) + 1) / 2 * (1 - Math.min(1, Math.abs(fa.bursts - fb.bursts) / Math.max(fa.bursts, fb.bursts, 1)) * 0.6);
    parts.brightness = Math.exp(-Math.abs(Math.log2((fa.centroid || 1) / (fb.centroid || 1))) * 1.8);
    parts.tone = 1 - Math.min(1, Math.abs(fa.clarity - fb.clarity) * 1.5);
    const w = { timbre: 0.3, pitch: 0.2, rhythm: 0.17, duration: 0.11, brightness: 0.12, tone: 0.1 };
    let s = 0; for (const k in w) s += w[k] * clamp(parts[k], 0, 1);
    const score = Math.round(Math.pow(clamp(s, 0, 1), 1.4) * 100);
    delete parts._dd; Object.keys(parts).forEach(k => parts[k] = Math.round(clamp(parts[k], 0, 1) * 100));
    return { score, parts };
  }

  /* ---------- reference sound synthesis (fully original, generated on-device) ---------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967295) * 2 - 1; }; }
  function synth(segs, sr, seed) {
    sr = sr || 44100;
    const total = Math.max(...segs.map(s => s.t + s.d)) + 0.25;
    const out = new Float32Array(Math.ceil(total * sr)); const rnd = rng(seed || 7);
    segs.forEach(s => {
      const n = Math.floor(s.d * sr), off = Math.floor(s.t * sr), f = s.f, H = s.h || 8, roll = s.r || 1.2;
      const noise = s.n || 0, att = s.a || 0.02, rel = s.rel || 0.05, am = s.am, g = s.g || 0.5;
      const cut = s.cut || 6000, alpha = 1 - Math.exp(-2 * Math.PI * cut / sr), hp = s.hp ? 1 - Math.exp(-2 * Math.PI * s.hp / sr) : 0;
      let phase = 0, lp = 0, lp2 = 0, hpState = 0;
      for (let i = 0; i < n; i++) {
        const x = i / n, t = i / sr;
        const f0 = x < 0.5 ? f[0] + (f[1] - f[0]) * (x / 0.5) : f[1] + (f[2] - f[1]) * ((x - 0.5) / 0.5);
        const vib = s.vib ? 1 + 0.02 * Math.sin(2 * Math.PI * s.vib * t) : 1;
        phase += 2 * Math.PI * f0 * vib / sr;
        let v = 0;
        for (let h = 1; h <= H; h++) { if (f0 * h > sr / 2.2) break; v += Math.sin(phase * h) / Math.pow(h, roll); }
        v = v * (1 - noise) + rnd() * noise * 1.5;
        lp += alpha * (v - lp); lp2 += alpha * (lp - lp2); let y = lp2;
        if (hp) { hpState += hp * (y - hpState); y = y - hpState; }
        let env = Math.min(1, t / att, (s.d - t) / rel);
        if (am) env *= 1 - am[1] * (0.5 + 0.5 * Math.sin(2 * Math.PI * am[0] * t));
        if (off + i < out.length) out[off + i] += y * env * g;
      }
    });
    let pk = 0; for (const v of out) pk = Math.max(pk, Math.abs(v));
    if (pk > 0) for (let i = 0; i < out.length; i++) out[i] = out[i] / pk * 0.8;
    return out;
  }
  const rep = (n, d, gap, seg) => Array.from({ length: n }, (_, i) => Object.assign({}, seg, { t: (seg.t || 0) + i * (d + gap), d }));
  const REFS = {
    dog: [
      { id: 'bark', name: 'Playful barks', segs: rep(3, 0.13, 0.17, { f: [650, 820, 600], h: 12, n: 0.45, cut: 3500, a: 0.005 }) },
      { id: 'growl', name: 'Low growl', segs: [{ t: 0, d: 1.8, f: [110, 125, 105], h: 30, r: 0.8, n: 0.55, cut: 1200, am: [28, 0.5], a: 0.2, rel: 0.3 }] },
      { id: 'whine', name: 'Whine', segs: [{ t: 0, d: 1.2, f: [850, 1250, 1100], h: 4, r: 2, n: 0.03, cut: 5000, a: 0.08, rel: 0.2, vib: 6 }] },
      { id: 'howl', name: 'Howl', segs: [{ t: 0, d: 2.2, f: [450, 700, 620], h: 6, r: 1.6, n: 0.05, cut: 4000, a: 0.3, rel: 0.5, vib: 5 }] }
    ],
    cat: [
      { id: 'meow', name: 'Hungry meow', segs: [{ t: 0, d: 0.8, f: [520, 820, 600], h: 14, r: 1.3, n: 0.06, cut: 3500, a: 0.05, rel: 0.15 }] },
      { id: 'purr', name: 'Purr', segs: [{ t: 0, d: 2.5, f: [26, 26, 26], h: 60, r: 0.6, n: 0.35, cut: 700, a: 0.2, rel: 0.3, am: [2, 0.25] }] },
      { id: 'yowl', name: 'Upset yowl', segs: [{ t: 0, d: 1.8, f: [480, 700, 420], h: 16, r: 1.1, n: 0.35, cut: 4000, am: [7, 0.35], a: 0.1, rel: 0.3 }] },
      { id: 'hiss', name: 'Hiss', segs: [{ t: 0, d: 1, f: [100, 100, 100], h: 1, n: 1, cut: 9000, hp: 2500, a: 0.01, rel: 0.2 }] },
      { id: 'chirp', name: 'Chirp / trill', segs: rep(2, 0.12, 0.1, { f: [600, 900, 800], h: 8, n: 0.1, cut: 4000 }) }
    ],
    bird: [
      { id: 'chirps', name: 'Happy chirps', segs: rep(6, 0.07, 0.07, { f: [2800, 3800, 3200], h: 3, r: 2, n: 0.02, cut: 9000, a: 0.005 }) },
      { id: 'squawk', name: 'Squawk', segs: [{ t: 0, d: 0.5, f: [1400, 1800, 1300], h: 10, n: 0.55, cut: 6000, a: 0.01 }] },
      { id: 'whistle', name: 'Whistle', segs: [{ t: 0, d: 0.9, f: [1800, 2600, 2200], h: 2, r: 3, n: 0.01, cut: 9000, a: 0.05 }] }
    ],
    rooster: [{ id: 'crow', name: 'Morning crow', segs: [{ t: 0, d: 0.18, f: [550, 600, 600], h: 12, n: 0.3, cut: 3500 }, { t: 0.22, d: 0.22, f: [700, 760, 740], h: 12, n: 0.3, cut: 3500 }, { t: 0.5, d: 1.0, f: [780, 860, 560], h: 12, n: 0.3, cut: 3500, rel: 0.3, vib: 7 }] }],
    hen: [
      { id: 'cluck', name: 'Content clucks', segs: rep(5, 0.08, 0.22, { f: [380, 420, 360], h: 10, n: 0.4, cut: 2500, g: 0.4 }) },
      { id: 'eggsong', name: 'Egg song', segs: rep(4, 0.1, 0.12, { f: [500, 560, 520], h: 10, n: 0.35, cut: 3000 }).concat([{ t: 0.95, d: 0.6, f: [600, 750, 650], h: 10, n: 0.3, cut: 3200 }]) }
    ],
    cow: [{ id: 'moo', name: 'Moo', segs: [{ t: 0, d: 1.6, f: [140, 190, 130], h: 24, r: 1, n: 0.1, cut: 1100, a: 0.15, rel: 0.4 }] }],
    goat: [{ id: 'maa', name: 'Maaa', segs: [{ t: 0, d: 0.9, f: [420, 470, 400], h: 14, n: 0.15, cut: 3000, am: [22, 0.6] }] }],
    sheep: [{ id: 'baa', name: 'Baa', segs: [{ t: 0, d: 1.0, f: [320, 360, 300], h: 14, n: 0.15, cut: 2500, am: [18, 0.5] }] }],
    pig: [
      { id: 'oink', name: 'Oinks', segs: rep(3, 0.2, 0.15, { f: [220, 260, 200], h: 20, n: 0.5, cut: 1500 }) },
      { id: 'squeal', name: 'Squeal', segs: [{ t: 0, d: 1.2, f: [1000, 1450, 1100], h: 8, n: 0.25, cut: 6000 }] }
    ],
    horse: [
      { id: 'whinny', name: 'Whinny', segs: [{ t: 0, d: 1.4, f: [950, 1100, 450], h: 10, n: 0.2, cut: 4500, am: [12, 0.45], rel: 0.3 }] },
      { id: 'snort', name: 'Snort', segs: [{ t: 0, d: 0.45, f: [100, 100, 100], h: 1, n: 1, cut: 2500, a: 0.01, rel: 0.2 }] }
    ],
    donkey: [{ id: 'heehaw', name: 'Hee-haw', segs: [0, 1, 2, 3].map(i => ({ t: i * 0.5, d: 0.42, f: i % 2 ? [260, 240, 230] : [850, 900, 820], h: 14, n: 0.3, cut: 3500 })) }],
    duck: [{ id: 'quack', name: 'Quacks', segs: rep(3, 0.18, 0.14, { f: [480, 520, 440], h: 20, n: 0.45, cut: 2500, am: [55, 0.4] }) }],
    goose: [{ id: 'honk', name: 'Honks', segs: rep(2, 0.3, 0.2, { f: [420, 470, 400], h: 18, n: 0.35, cut: 2800 }) }],
    turkey: [{ id: 'gobble', name: 'Gobble', segs: [{ t: 0, d: 1.0, f: [480, 560, 420], h: 14, n: 0.3, cut: 3000, am: [16, 0.85] }] }],
    guinea: [{ id: 'wheek', name: 'Wheek wheek', segs: rep(4, 0.22, 0.12, { f: [1100, 1700, 1500], h: 5, r: 1.6, n: 0.05, cut: 7000 }) }],
    frog: [{ id: 'ribbit', name: 'Ribbit', segs: rep(2, 0.25, 0.25, { f: [480, 520, 460], h: 18, n: 0.2, cut: 2200, am: [40, 0.8] }) }],
    peacock: [{ id: 'call', name: 'Loud call', segs: rep(2, 0.5, 0.25, { f: [700, 950, 800], h: 12, n: 0.2, cut: 4000 }) }],
    pigeon: [{ id: 'coo', name: 'Coo', segs: [{ t: 0, d: 0.9, f: [300, 380, 320], h: 4, r: 2, n: 0.05, cut: 1500, am: [3, 0.5] }] }]
  };
  function refsFor(animal) {
    if (REFS[animal.group]) return REFS[animal.group];
    const p = animal.pitch || 600;
    return [
      { id: 'short', name: 'Short calls', segs: rep(3, 0.15, 0.15, { f: [p, p * 1.15, p * 0.95], h: 8, n: 0.2, cut: Math.min(9000, p * 6) }) },
      { id: 'long', name: 'Long call', segs: [{ t: 0, d: 1.2, f: [p * 0.9, p * 1.2, p], h: 8, n: 0.15, cut: Math.min(9000, p * 6), rel: 0.25 }] }
    ];
  }

  /* ---------- WAV encode (for playback/downloads) ---------- */
  function toWav(samples, sr) {
    const buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, clamp(samples[i], -1, 1) * 32767, true);
    return buf;
  }

  function _dtwDist(fa, fb) { return dtw(decimate(normSeq(fa.mfccSeq), 250), decimate(normSeq(fb.mfccSeq), 250)); }
  const api = { _dtwDist, extractFeatures, categorize, translate, compare, synth, refsFor, REFS, toWav, fft };
  root.PVAnalyzer = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
