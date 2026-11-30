/* Pet Voices – UI controller */
(function () {
  'use strict';
  const { EMOTIONS, ANIMALS } = window.PV_DATA;
  const A = window.PVAnalyzer, M = window.PVMascot;
  const $ = id => document.getElementById(id);
  const MAX_SEC = 10, HIST_KEY = 'pv.history.v1', PREF_KEY = 'pv.prefs.v1';
  let actx = null;
  const ctx = () => (actx = actx || new (window.AudioContext || window.webkitAudioContext)());
  const state = { animal: ANIMALS[0], selectedRef: null, refCache: {}, lastUrl: null, lastUrl2: null };

  /* ---------- IndexedDB (recordings for history replay) ---------- */
  const idb = (() => {
    let dbp = null;
    const open = () => dbp = dbp || new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('no idb'));
      const r = indexedDB.open('pet-voices', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('clips');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('clips', mode); const st = t.objectStore('clips'); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
    return {
      put: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => {}),
      get: k => tx('readonly', s => s.get(k)).catch(() => null),
      del: k => tx('readwrite', s => s.delete(k)).catch(() => {}),
      clear: () => tx('readwrite', s => s.clear()).catch(() => {})
    };
  })();

  /* ---------- setup form ---------- */
  function buildSelect() {
    const sel = $('animal'); const groups = {};
    ANIMALS.forEach(a => { (groups[a.cat] = groups[a.cat] || []).push(a); });
    Object.entries(groups).forEach(([g, list]) => {
      const og = document.createElement('optgroup'); og.label = g;
      list.forEach(a => { const o = document.createElement('option'); o.value = a.id; o.textContent = a.emoji + '  ' + a.name; og.appendChild(o); });
      sel.appendChild(og);
    });
    const prefs = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    if (prefs.animal && ANIMALS.find(a => a.id === prefs.animal)) sel.value = prefs.animal;
    ['petName', 'petType', 'petAge', 'petSex'].forEach(k => { if (prefs[k]) $(k).value = prefs[k]; });
    sel.addEventListener('change', () => { $('petType').value = ''; onAnimal(); savePrefs(); });
    ['petName', 'petType', 'petAge', 'petSex'].forEach(k => $(k).addEventListener('change', savePrefs));
    onAnimal(true);
  }
  function savePrefs() {
    const p = { animal: $('animal').value }; ['petName', 'petType', 'petAge', 'petSex'].forEach(k => p[k] = $(k).value);
    try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function onAnimal(first) {
    const a = state.animal = ANIMALS.find(x => x.id === $('animal').value) || ANIMALS[0];
    $('typeLabel').textContent = a.typeLabel;
    $('petType').placeholder = a.types.length ? 'Choose or type' : 'e.g. Parrot';
    $('typeList').innerHTML = a.types.map(t => `<option value="${t}"></option>`).join('');
    drawMascot(!first);
    if (!first) hideBubble();
    buildRefs();
  }
  function drawMascot(animate) {
    const el = $('mascot'); el.innerHTML = M.build(state.animal.mascot, state.animal.name + ' mascot');
    if (animate) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
  }

  /* ---------- mood ---------- */
  function setMood(em) {
    const e = EMOTIONS[em] || EMOTIONS.content, r = document.documentElement.style;
    r.setProperty('--mood', e.color); r.setProperty('--mood-glow', e.glow);
  }
  function buildLegend() {
    $('legendList').innerHTML = Object.values(EMOTIONS).map(e => `<li style="--c:${e.color}"><i></i>${e.icon} ${e.label}</li>`).join('');
  }

  /* ---------- recording ---------- */
  function makeRecorder(btn, canvas, timerEl, labelEl, onDone) {
    let rec = null, stream = null, raf = 0, t0 = 0, chunks = [], to = 0, analyser = null;
    const idleText = timerEl.textContent;
    function draw() {
      const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height, data = new Uint8Array(analyser.fftSize);
      const loop = () => {
        analyser.getByteTimeDomainData(data);
        c.clearRect(0, 0, W, H);
        const bars = 40, step = Math.floor(data.length / bars);
        let lvl = 0;
        for (let i = 0; i < bars; i++) {
          let m = 0; for (let j = 0; j < step; j++) m = Math.max(m, Math.abs(data[i * step + j] - 128));
          lvl = Math.max(lvl, m);
          const h = Math.max(6, (m / 128) * H * 1.6), x = i * (W / bars) + 3, w = W / bars - 6;
          c.fillStyle = `hsl(${(i * 7 + Date.now() / 20) % 360},80%,75%)`;
          c.beginPath(); (c.roundRect ? c.roundRect(x, (H - Math.min(H, h)) / 2, w, Math.min(H, h), 6) : c.rect(x, (H - Math.min(H, h)) / 2, w, Math.min(H, h))); c.fill();
        }
        const el = (Date.now() - t0) / 1000;
        timerEl.textContent = `Listening… ${el.toFixed(1)}s / ${MAX_SEC}s`;
        btn.querySelector('.rec-face').style.transform = `scale(${1 + Math.min(.12, lvl / 600)})`;
        raf = requestAnimationFrame(loop);
      };
      loop();
    }
    async function start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new Error('Microphone recording is not supported here. Try uploading a sound file instead.');
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ac = ctx(); if (ac.state === 'suspended') await ac.resume();
      const src = ac.createMediaStreamSource(stream); analyser = ac.createAnalyser(); analyser.fftSize = 2048; src.connect(analyser);
      chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); clearTimeout(to);
        btn.classList.remove('recording'); btn.querySelector('.rec-face').style.transform = '';
        canvas.classList.remove('on'); timerEl.textContent = idleText;
        btn.setAttribute('aria-label', 'Start recording your pet');
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); rec = null;
        onDone(blob);
      };
      rec.start(); t0 = Date.now();
      btn.classList.add('recording'); canvas.classList.add('on'); btn.setAttribute('aria-label', 'Stop recording');
      if (labelEl) labelEl.textContent = 'Listening… tap to stop';
      draw(); to = setTimeout(stop, MAX_SEC * 1000);
    }
    function stop() { if (rec && rec.state !== 'inactive') rec.stop(); }
    btn.addEventListener('click', async () => {
      if (rec) return stop();
      try { setStatus(''); await start(); }
      catch (e) { setStatus((e && e.name === 'NotAllowedError') ? 'Microphone permission was blocked. Allow it in your browser settings, or upload a sound file.' : (e.message || 'Could not start the microphone.')); }
    });
    return { stop };
  }
  function setStatus(t) { $('status').textContent = t; }

  async function blobToSamples(blob) {
    const buf = await blob.arrayBuffer();
    const ab = await new Promise((res, rej) => { const p = ctx().decodeAudioData(buf.slice(0), res, rej); if (p && p.then) p.then(res, rej); });
    const n = Math.min(ab.length, Math.floor(ab.sampleRate * 15)), out = new Float32Array(n);
    for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / ab.numberOfChannels; }
    return { samples: out, sr: ab.sampleRate };
  }
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));

  /* ---------- translate flow ---------- */
  async function handleTranslate(blob, opts) {
    opts = opts || {};
    const btn = $('recBtn'); btn.classList.add('busy'); $('recLabel').textContent = 'Translating…';
    $('mascot').classList.add('listening'); hideBubble();
    try {
      await nextFrame();
      const { samples, sr } = opts.samples ? opts : await blobToSamples(blob);
      const f = A.extractFeatures(samples, sr);
      const res = A.translate(f, state.animal, { age: $('petAge').value, sex: $('petSex').value });
      await new Promise(r => setTimeout(r, 450));
      showPlayer($('player'), blob, 'lastUrl');
      showResult(res);
      const item = { id: Date.now().toString(36), t: Date.now(), animal: state.animal.id, name: $('petName').value.trim(), type: $('petType').value.trim(), phrase: res.phrase, emotion: res.emotion, confidence: res.confidence, why: res.why };
      addHistory(item); if (blob && !f.silent) idb.put(item.id, blob);
      window.__pvLast = { features: Object.assign({}, f, { mfccSeq: undefined, pitchSeq: undefined, env: undefined }), result: res };
    } catch (e) {
      console.error(e); setStatus("Sorry, I couldn't read that audio. Try another recording or file.");
    } finally {
      btn.classList.remove('busy'); $('recLabel').textContent = 'Tap to listen'; $('mascot').classList.remove('listening');
    }
  }
  function showPlayer(el, blob, key) {
    if (!blob) return el.classList.add('hidden');
    if (state[key]) URL.revokeObjectURL(state[key]);
    state[key] = URL.createObjectURL(blob); el.src = state[key]; el.classList.remove('hidden');
  }
  function hideBubble() { $('bubble').classList.add('hidden'); $('bubble').classList.remove('pop'); }
  function showResult(res, quiet) {
    setMood(res.emotion);
    const e = EMOTIONS[res.emotion] || EMOTIONS.content, name = $('petName').value.trim();
    $('phrase').textContent = '“' + res.phrase + '”';
    $('moodChip').textContent = e.icon + ' ' + e.label;
    $('confidence').textContent = (res.confidence != null ? res.confidence + '% sure' : '');
    $('why').textContent = (name ? name + ': ' : 'Why: ') + (res.why || '');
    const b = $('bubble'); b.classList.remove('hidden', 'pop'); void b.offsetWidth; b.classList.add('pop');
    const m = $('mascot'); m.classList.remove('talk'); void m.offsetWidth; m.classList.add('talk');
    if (!quiet) burst(res.emotion);
  }
  function burst(em) {
    const sets = { affectionate: '💖💕❤️', playful: '🎾✨💗', excited: '🎉⭐✨', content: '🌸💚✨', hungry: '🍖🐟🥕', curious: '❓✨🔍', anxious: '💙🫧', scared: '💜🫧', angry: '💢🔥', alert: '❗👀' };
    const chars = [...(sets[em] || '✨💖')], box = $('confetti');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('span'); s.textContent = chars[i % chars.length];
      s.style.left = Math.random() * 100 + 'vw'; s.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      s.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; s.style.animationDelay = Math.random() * 0.4 + 's'; s.style.fontSize = (16 + Math.random() * 16) + 'px';
      box.appendChild(s); setTimeout(() => s.remove(), 4200);
    }
  }

  /* ---------- history ---------- */
  const loadHist = () => { try { return JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch (e) { return []; } };
  function addHistory(item) {
    const h = loadHist(); h.unshift(item);
    h.splice(10).forEach(old => idb.del(old.id));
    try { localStorage.setItem(HIST_KEY, JSON.stringify(h)); } catch (e) {}
    renderHist();
  }
  function renderHist() {
    const h = loadHist(), ul = $('histList');
    $('histEmpty').style.display = h.length ? 'none' : ''; $('clearHist').style.visibility = h.length ? '' : 'hidden';
    ul.innerHTML = '';
    h.forEach((it, i) => {
      const a = ANIMALS.find(x => x.id === it.animal) || ANIMALS[ANIMALS.length - 1], e = EMOTIONS[it.emotion] || EMOTIONS.content;
      const li = document.createElement('li'); li.style.setProperty('--c', e.color); li.style.animationDelay = i * 40 + 'ms';
      li.tabIndex = 0; li.setAttribute('role', 'button'); li.setAttribute('aria-label', `Replay: ${it.phrase}`);
      const when = new Date(it.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      li.innerHTML = `<span class="h-ic">${a.emoji}</span><span class="h-tx"><div class="h-ph"></div><div class="h-sub"></div></span><span aria-hidden="true">▶︎</span>`;
      li.querySelector('.h-ph').textContent = it.phrase;
      li.querySelector('.h-sub').textContent = `${it.name || a.name}${it.type ? ' · ' + it.type : ''} · ${e.label} · ${when}`;
      const go = async () => {
        if ($('animal').value !== it.animal) { $('animal').value = it.animal; onAnimal(); }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showResult({ phrase: it.phrase, emotion: it.emotion, confidence: it.confidence, why: it.why });
        const blob = await idb.get(it.id); showPlayer($('player'), blob, 'lastUrl');
      };
      li.addEventListener('click', go); li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
      ul.appendChild(li);
    });
  }

  /* ---------- compare mode ---------- */
  function buildRefs() {
    const refs = A.refsFor(state.animal), box = $('refList'); box.innerHTML = '';
    state.selectedRef = null;
    refs.forEach((r, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ref'; b.setAttribute('role', 'listitem'); b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<span class="play" aria-hidden="true">▶</span><span></span>`; b.lastChild.textContent = r.name;
      b.setAttribute('aria-label', `Play and select reference: ${r.name}`);
      b.addEventListener('click', () => { selectRef(r, b); playRef(r, b); });
      box.appendChild(b);
      if (i === 0) selectRef(r, b);
    });
    resetMeter();
  }
  function refSamples(r) {
    const key = state.animal.id + '/' + r.id;
    if (!state.refCache[key]) { const sr = 44100, s = A.synth(r.segs, sr, 7); state.refCache[key] = { s, sr, f: A.extractFeatures(s, sr) }; }
    return state.refCache[key];
  }
  function selectRef(r, b) {
    state.selectedRef = r;
    document.querySelectorAll('.ref').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    resetMeter();
  }
  function playRef(r, b) {
    const ac = ctx(); ac.resume && ac.resume();
    const { s, sr } = refSamples(r), buf = ac.createBuffer(1, s.length, sr); buf.copyToChannel ? buf.copyToChannel(s, 0) : buf.getChannelData(0).set(s);
    const src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start();
    b.classList.add('playing'); src.onended = () => b.classList.remove('playing');
  }
  function resetMeter() { setMeter(null); $('meterMsg').textContent = 'Pick a reference, then record your pet.'; $('meterParts').innerHTML = ''; }
  function setMeter(v) {
    $('meterArc').setAttribute('stroke-dasharray', `${v || 0} 100`);
    $('needle').setAttribute('transform', `rotate(${-90 + (v || 0) * 1.8} 110 115)`);
    $('meter').setAttribute('aria-valuenow', v || 0);
    if (v == null) { $('meterNum').textContent = '–'; return; }
    const el = $('meterNum'), t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(v * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  async function handleCompare(blob, opts) {
    opts = opts || {};
    if (!state.selectedRef) return;
    $('meterMsg').textContent = 'Comparing…';
    try {
      await nextFrame();
      const { samples, sr } = opts.samples ? opts : await blobToSamples(blob);
      const fp = A.extractFeatures(samples, sr), fr = refSamples(state.selectedRef).f;
      const res = fp.silent ? { score: 0, parts: {} } : A.compare(fr, fp);
      showPlayer($('player2'), blob, 'lastUrl2');
      setMeter(res.score);
      const s = res.score, name = $('petName').value.trim() || 'Your pet';
      $('meterMsg').textContent = fp.silent ? "I couldn't hear anything – try again closer." : s >= 80 ? `🏆 Spot on! ${name} nailed the “${state.selectedRef.name}”!` : s >= 60 ? `🎉 Very close! ${name} sounds a lot like it.` : s >= 40 ? `🙂 Some resemblance – similar in places.` : `🤔 Quite different – ${name} has their own style!`;
      const labels = { timbre: 'Timbre (MFCC + DTW)', pitch: 'Pitch', rhythm: 'Rhythm & loudness', duration: 'Length', brightness: 'Brightness', tone: 'Clear vs breathy' };
      $('meterParts').innerHTML = Object.entries(res.parts).map(([k, v]) => `<li>${labels[k] || k} · ${v}%<div class="bar"><i data-w="${v}"></i></div></li>`).join('');
      requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('#meterParts i').forEach(i => i.style.width = i.dataset.w + '%')));
      if (s >= 60) burst(s >= 80 ? 'excited' : 'playful');
      window.__pvLastCompare = res;
    } catch (e) { console.error(e); $('meterMsg').textContent = "Sorry, I couldn't read that audio."; }
  }

  /* ---------- tabs ---------- */
  function setupTabs() {
    document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
      const name = t.dataset.tab;
      document.querySelector('.tabs').dataset.active = name;
      document.querySelectorAll('.tab').forEach(x => { const on = x === t; x.classList.toggle('active', on); x.setAttribute('aria-selected', String(on)); });
      $('panel-translate').hidden = name !== 'translate'; $('panel-compare').hidden = name !== 'compare';
    }));
  }

  /* ---------- offline ---------- */
  function setupNet() {
    const upd = () => { const on = navigator.onLine, p = $('netPill'); p.className = 'pill ' + (on ? 'online' : 'offline'); p.textContent = on ? (state.swReady ? '✓ Offline ready' : '● Online') : '✈︎ Offline mode'; };
    addEventListener('online', upd); addEventListener('offline', upd); upd();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { state.swReady = true; upd(); }).catch(() => {});
    }
  }

  /* ---------- init ---------- */
  function init() {
    buildSelect(); buildLegend(); setupTabs(); setupNet(); renderHist(); setMood('content');
    makeRecorder($('recBtn'), $('wave'), $('timer'), $('recLabel'), blob => handleTranslate(blob));
    makeRecorder($('recBtn2'), $('wave2'), $('timer2'), null, blob => handleCompare(blob));
    $('fileIn').addEventListener('change', e => { const f = e.target.files[0]; if (f) handleTranslate(f); e.target.value = ''; });
    $('fileIn2').addEventListener('change', e => { const f = e.target.files[0]; if (f) handleCompare(f); e.target.value = ''; });
    $('demoBtn').addEventListener('click', () => {
      const refs = A.refsFor(state.animal), r = refs[Math.floor(Math.random() * refs.length)], sr = 44100;
      const s = A.synth(r.segs, sr, Math.floor(Math.random() * 1e6)), blob = new Blob([A.toWav(s, sr)], { type: 'audio/wav' });
      handleTranslate(blob, { samples: s, sr });
    });
    $('selfTest').addEventListener('click', () => {
      if (!state.selectedRef) return;
      const sr = 44100, shift = 0.85 + Math.random() * 0.3; // a "pet" doing a similar sound, slightly different pitch
      const segs = state.selectedRef.segs.map(sg => Object.assign({}, sg, { f: sg.f.map(x => x * shift), d: sg.d * (0.85 + Math.random() * 0.3) }));
      const s = A.synth(segs, sr, Math.floor(Math.random() * 1e6)); handleCompare(new Blob([A.toWav(s, sr)], { type: 'audio/wav' }), { samples: s, sr });
    });
    $('clearHist').addEventListener('click', () => { if (confirm('Clear all recent translations?')) { localStorage.removeItem(HIST_KEY); idb.clear(); renderHist(); } });
    window.PVApp = { handleTranslate, handleCompare, state };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
