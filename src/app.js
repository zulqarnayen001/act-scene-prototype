(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.parent !== window) document.documentElement.classList.add('framed');

  const D = window.ACT_DATA;
  const IMG = window.ACT_IMG || {}, VO = window.ACT_VO || {}, SFX = window.ACT_SFX || {};
  const img = (id) => IMG[id] || `assets/img/${id}.webp?v=79`;
  const stage = $('#stage'), camBox = $('#cam'), spots = $('#spots'), bubbles = $('#bubbles'), sayBox = $('#say'), dock = $('#dock'),
    toastBox = $('#toast'), objChip = $('#obj'), nextBtn = $('#next'), overlays = $('#overlays'), menuLayer = $('#menuLayer'),
    live = $('#live'), alertBox = $('#alert'), panoBox = $('#pano'), track = $('#pano .track'), panoImg = $('#pano .track img'), panoSpots = $('#pano .pspots');
  const ACTWORD = { A: 'Assess', C: 'Call', T: 'Treat' };
  const ORDER = { A: 0, C: 1, T: 2 };

  function fit() {
    if (window.ACT_FIT && window.ACT_FIT()) return;
    const s = Math.min(innerWidth / 1280, innerHeight / 720), dpr = window.devicePixelRatio || 1;
    const snap = (v) => Math.round(v * dpr) / dpr;
    stage.style.left = snap((innerWidth - 1280 * s) / 2) + 'px'; stage.style.top = snap((innerHeight - 720 * s) / 2) + 'px';
    stage.style.transform = `scale(${s})`; stage.dataset.s = s;
  }
  addEventListener('resize', fit); fit();
  const scale = () => parseFloat(stage.dataset.s || '1');
  stage.addEventListener('scroll', () => { if (stage.scrollTop || stage.scrollLeft) { stage.scrollTop = 0; stage.scrollLeft = 0; } });

  let PAUSED = false; const timers = new Set(); let lastT = performance.now(), CLOCK = 0;
  setInterval(() => {
    const now = performance.now(), dt = Math.min(now - lastT, 1500); lastT = now;
    if (PAUSED) return;
    CLOCK += dt;
    for (const t of [...timers]) { t.left -= dt; if (t.left <= 0) { timers.delete(t); t.fn(); } }
  }, 40);
  const FAST = /[?&]fast=1/.test(location.search) ? 0.25 : 1;
  const after = (ms, fn) => { const t = { left: ms * FAST, fn }; timers.add(t); return t; };
  const cancel = (t) => { if (t) timers.delete(t); };
  const wait = (ms) => new Promise((r) => after(ms, r));

  const NS = D.scenes.length;
  const fresh = (v) => D.scenes.map(() => v);
  const RUN = { scene: 0, step: 0, done: fresh(false), reach: fresh(0), sound: true, cc: true, vol: 1, started: null, phase: null, film: false };
  window.__act = RUN;
  const REVIEW = window.ACT_REVIEW === true || /[?&]review=1(&|$)/.test(location.search);
  const seekMax = () => REVIEW ? D.scenes[RUN.scene].steps.length - 1 : RUN.reach[RUN.scene];
  let token = 0;
  const alive = (t) => t === token;
  let hintT = null, nudgeT = null;

  const layers = $$('#cam img');
  let cur = null, curId = null;
  function camMove(node, c, dur) {
    node.getAnimations().forEach((a) => a.cancel());
    node.style.transform = '';
    if (!c || REDUCED) { node.style.transformOrigin = '50% 50%'; return; }
    const [ox, oy] = c.o || [50, 50], [s0, s1] = c.s || [1, 1];
    node.style.transformOrigin = `${ox}% ${oy}%`;
    node.animate([{ transform: `scale(${s0})` }, { transform: `scale(${s1})` }], { duration: dur || 8000, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'forwards' });
  }
  function show(id, opt = {}) {
    panoHide(true);
    if (opt.keep && curId === id && cur) { if (opt.cam) camMove(cur, opt.cam, opt.dur); return; }
    if (curId === id && !opt.cam && !opt.again) return;
    const prev = layers.find((l) => l.classList.contains('on')) || null, next = prev === layers[0] ? layers[1] : layers[0];
    next.alt = (D.alt && D.alt[id]) || '';
    camMove(next, opt.cam, opt.dur);
    next.style.zIndex = 2; if (prev) prev.style.zIndex = 1;
    const fade = opt.instant || REDUCED ? 0 : (opt.fade != null ? opt.fade : 600);
    next.style.transition = `opacity ${fade}ms ease`;
    next.classList.remove('on');
    const go = () => {
      if (cur !== next) return;
      next.classList.add('on'); if (!PANO.on) panoBox.classList.remove('on');
      if (prev && prev !== next) {
        prev.classList.remove('on'); prev.alt = '';
        setTimeout(() => { if (prev !== cur) { prev.getAnimations().forEach((a) => a.cancel()); prev.style.transform = ''; prev.style.transformOrigin = '50% 50%'; } }, fade + 80);
      }
    };
    ready(next, id, go);
    cur = next; curId = id; layout(id);
  }
  const onItsWay = new Set();
  function ready(node, id, fn) {
    let tries = 0; const want = node.__want = {}; const mine = () => node.__want === want;
    const src = img(id), done = () => { node.onload = node.onerror = null; onItsWay.delete(node); morePics(); requestAnimationFrame(() => { if (mine()) fn(); }); };
    if (node.src.endsWith(src) && node.complete && node.naturalWidth) { done(); return; }
    node.onload = done; onItsWay.add(node); node.fetchPriority = 'high';
    node.onerror = () => { if (tries++ >= 3) { onItsWay.delete(node); morePics(); if (mine() && node !== panoImg) curId = null;  } else setTimeout(() => { if (mine()) { node.removeAttribute('src'); node.src = src; } }, 700 * tries); };
    node.src = src;
  }
  function rest(ms = 650) {
    if (!cur) return;
    const m = getComputedStyle(cur).transform;
    cur.getAnimations().forEach((a) => a.cancel());
    cur.style.transform = '';
    if (m && m !== 'none' && !REDUCED) cur.animate([{ transform: m }, { transform: 'none' }], { duration: ms, easing: 'ease-out' });
  }
  function fx(kind) {
    if (REDUCED) return;
    if (kind === 'shake') {
      camBox.animate([{ transform: 'none' }, { transform: 'translate(-10px,6px)' }, { transform: 'translate(9px,-7px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(4px,-2px)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
      $('#flash').animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
    }
  }
  function layout(id) {
    const L = (D.layout && D.layout[id]) || {};
    toastBox.dataset.at = L.toast || 'tc';
  }

  const PANO = { on: false, x: 0, w: 0, id: null, interactive: false };
  function panoShow(id, opt = {}) {
    const P = (D.panos && D.panos[id]) || {}, ratio = P.ratio || 21 / 9, z = P.zoom || 1;
    const H = Math.round(720 * z), W = Math.round(H * ratio);
    PANO.w = W; PANO.id = id; PANO.on = true; panoZoom(null);
    track.style.width = W + 'px'; track.style.height = H + 'px';
    track.style.top = -Math.round((H - 720) * (P.y != null ? P.y : 0.5)) + 'px';
    panoImg.alt = (D.alt && D.alt[id]) || '';
    const min = 1280 - W, startX = Math.round(min * (opt.at != null ? opt.at : (P.start != null ? P.start : 0.5)));
    const reveal = () => { if (PANO.on && PANO.id === id) { panoBox.classList.add('on'); if (!cur) layers.forEach((l) => { l.classList.remove('on'); l.alt = ''; }); } };
    cur = null; curId = id; layout(id); ready(panoImg, id, reveal);
    if (panoImg.complete && panoImg.naturalWidth) reveal(); else setTimeout(reveal, 4000);
    if (opt.reveal && !REDUCED) { setX(0, 0); requestAnimationFrame(() => setX(startX, 2600)); }
    else setX(opt.keepX ? PANO.x : startX, 0);
    panoInteractive(!!opt.interactive);
  }
  function panoHide(keep) {
    if (!keep) panoBox.classList.remove('on');
    if (!PANO.on) return; PANO.on = false; panoBox.classList.remove('live'); panoSpots.innerHTML = ''; panoImg.alt = '';
  }
  panoBox.addEventListener('transitionend', (e) => { if (e.target === panoBox && !PANO.on && !panoBox.classList.contains('on')) panoZoom(null); });
  function setX(x, ms) {
    const min = 1280 - PANO.w; PANO.x = Math.max(min, Math.min(0, x));
    const from = getComputedStyle(track).transform;
    track.getAnimations().forEach((a) => a.cancel());
    if (ms && !REDUCED) track.animate([{ transform: from }, { transform: `translateX(${PANO.x}px)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = asideCheck;
    track.style.transform = `translateX(${PANO.x}px)`;
    $('#panL').classList.toggle('hide', PANO.x >= -2); $('#panR').classList.toggle('hide', PANO.x <= min + 2);
    if (!(ms && !REDUCED)) asideCheck();
  }
  function panoInteractive(on, hint) { PANO.interactive = on; panoBox.classList.toggle('live', on); const h = $('#panHint'); if (on && hint) { h.classList.add('show'); after(5200, () => h.classList.remove('show')); } else h.classList.remove('show'); }
  function panoZoom(z, ms) {
    panoBox.getAnimations().forEach((a) => a.cancel());
    if (!z) { panoBox.style.transform = ''; panoBox.style.transformOrigin = ''; return; }
    panoBox.style.transformOrigin = `${z.o[0]}% ${z.o[1]}%`;
    if (!REDUCED) panoBox.animate([{ transform: 'scale(1)' }, { transform: `scale(${z.s})` }], { duration: ms || 1400, easing: 'cubic-bezier(.4,0,.2,1)' });
    panoBox.style.transform = `scale(${z.s})`;
  }
  $('#panL').addEventListener('click', () => { if (carryOn()) setX(PANO.x + 360, 600); });
  $('#panR').addEventListener('click', () => { if (carryOn()) setX(PANO.x - 360, 600); });
  (() => {
    let down = false, sx = 0, x0 = 0, moved = false;
    track.addEventListener('pointerdown', (e) => { if (!PANO.interactive || PAUSED) return; down = true; moved = false; sx = e.clientX; x0 = PANO.x; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = (e.clientX - sx) / scale(); if (moved || Math.abs(e.clientX - sx) > 10) { moved = true; panoBox.classList.add('dragging'); setX(x0 + dx, 0); } });
    addEventListener('pointerup', () => { if (!down) return; down = false; panoBox.classList.remove('dragging'); if (moved) { track.dataset.dragged = '1'; setTimeout(() => delete track.dataset.dragged, 50); } });
    addEventListener('pointercancel', () => { down = false; panoBox.classList.remove('dragging'); });
  track.addEventListener('click', (e) => { if (track.dataset.dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  })();

  const SND = window.ACT_SOUND, Clip = SND.Clip;
  let amb = null;
  const V = (base) => base * RUN.vol;
  function ambience(id) {
    if (amb) { amb.pause(); amb = null; }
    if (!id || !SFX[id]) return;
    amb = new Clip(SFX[id]); amb.loop = true; amb.volume = V(0.2);
    if (RUN.sound && !PAUSED) amb.play().catch(() => {});
  }
  const duck = (on) => { if (amb) amb.volume = V(on ? 0.07 : 0.2); if (loopA) loopA.volume = V(on ? loopA.__v * 0.45 : loopA.__v); };
  const fxOn = new Set();
  function sfx(id, vol = 0.7, late = 800) {
    if (!RUN.sound || !SFX[id]) return null;
    const a = new Clip(SFX[id]); a.volume = V(vol); a.__v = vol; a.late = late; fxOn.add(a); a.onended = () => fxOn.delete(a);
    a.play().catch(() => fxOn.delete(a)); return a;
  }
  const stopOne = (a) => { if (a) { a.pause(); fxOn.delete(a); } };
  const stopFx = () => { fxOn.forEach((a) => a.pause()); fxOn.clear(); };
  let loopA = null;
  function loopSfx(id, vol = 0.5) {
    stopLoop(); if (!SFX[id]) return;
    loopA = new Clip(SFX[id]); loopA.loop = true; loopA.__v = vol; loopA.volume = V(vol);
    if (RUN.sound && !PAUSED) loopA.play().catch(() => {});
  }
  function stopLoop() { if (loopA) { loopA.pause(); loopA = null; } }
  function chime(kind) {
    if (!RUN.sound || !RUN.vol) return;
    const actx = SND.context(); if (!SND.running()) return;
    try {
      const t0 = actx.currentTime, notes = kind === 'end' ? [523, 659, 784, 1047, 1319] : kind === 'phase' ? [659, 880, 1319] : [988];
      const gapS = kind === 'end' ? 0.09 : 0.1;
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
        const last = kind === 'end' && i === notes.length - 1, tail = last ? 1.3 : 0.7;
        const s = t0 + i * gapS; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime((last ? 0.16 : 0.13) * RUN.vol, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + tail);
        o.connect(g); g.connect(actx.destination); o.start(s); o.stop(s + tail + 0.05);
      });
    } catch (e) {  }
  }
  const norm = (t) => String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const readMs = (text) => 900 + text.split(/\s+/).length * 300;
  const READ = (text) => Math.max(2200, 700 + String(text).split(/\s+/).length * 280);
  let skipped = false, endHold = null;
  const readHold = (text, shownAt) => {
    const left = READ(text) - (CLOCK - shownAt) / FAST; if (skipped || left <= 40) return null;
    return new Promise((r) => { const end = () => { cancel(tm); if (endHold === end) endHold = null; r(); }, tm = after(left, end); endHold = end; });
  };
  let speaking = null, speakFin = null;
  let lastVoice = { who: null, end: -1e9 };
  const GAP_NAR = 1100, GAP_TALK = 600;
  function gap(who) {
    if (!lastVoice.who || lastVoice.who === who) return null;
    const need = (who === 'nar' || lastVoice.who === 'nar') ? GAP_NAR : GAP_TALK;
    const left = need - (CLOCK - lastVoice.end);
    return left > 40 ? wait(left) : null;
  }
  function stopVoice() {
    if (speaking) { speaking.pause(); speaking = null; duck(false); }
    if (speakFin) { const f = speakFin; speakFin = null; f(); lastVoice.end = CLOCK - (GAP_NAR - 350); }
  }
  function clip(role, text) {
    stopVoice(); skipped = false;
    const key = role + '|' + norm(text);
    const est = Math.max(1300, (text.split(/\s+/).length / 2.7) * 1000);
    let setDur; const dur = new Promise((r) => (setDur = r));
    if (!RUN.sound || !VO[key]) {
      const ms = Math.max(readMs(text), RUN.sound ? est : 0); setDur(ms);
      return { done: new Promise((res) => { let fin = false; const f = () => { if (fin) return; fin = true; if (speakFin === f) speakFin = null; lastVoice = { who: role, end: CLOCK }; res(); }; speakFin = f; after(ms, f); }), dur };
    }
    const done = new Promise((res) => {
      let fin = false, guard = null, waits = 0;
      const a = new Clip(VO[key]); a.volume = RUN.vol;
      const finish = () => { if (fin) return; fin = true; cancel(guard); a.pause(); setDur(est); if (speakFin === finish) speakFin = null; if (speaking === a) speaking = null; duck(false); lastVoice = { who: role, end: CLOCK }; res(); };
      speaking = a; speakFin = finish; duck(true);
      const watch = () => { if (a.active && waits++ < 4) guard = after(a.left * 1000 + 1500, watch); else finish(); };
      guard = after(est * 1.8 + 3000, watch);
      a.onloadedmetadata = () => { setDur(a.duration * 1000); cancel(guard); guard = after(a.duration * 1000 + 1500, watch); };
      a.onended = finish;
      const left = () => (isFinite(a.duration) ? Math.max(1300, (a.duration - a.currentTime) * 1000) : est);
      a.go = () => { if (fin) return; a.lost = false; waits = 0; duck(true); cancel(guard); guard = after(left() * 1.8 + 3000, watch); a.play().catch(() => { if (fin || a.active) return; a.lost = true; duck(false); setDur(est); cancel(guard); guard = after(left(), finish); }); };
      if (!PAUSED) a.go();
    });
    return { done, dur };
  }

  const voiced = (who, text) => RUN.sound && RUN.vol > 0 && SND.running() && !!VO[who + '|' + norm(text)];
  function say(text, kind, label, who = 'nar') {
    live.textContent = voiced(who, text) ? '' : (label ? label + ': ' : '') + text;
    if (!RUN.cc && kind !== 'ask') { hideSay(); return; }
    sayBox.className = 'on ' + (kind || '') + ' ' + (RUN.phase || '');
    sayBox.innerHTML = `${label ? `<span class="who">${esc(label)}</span>` : ''}<p>${esc(text)}</p>`;
    const L = (D.layout && D.layout[curId]) || {}; if (L.say) sayBox.classList.add(L.say);
  }
  const hideSay = () => { sayBox.className = ''; sayBox.innerHTML = ''; };
  const keepAsk = () => !!(window.ACT_KEEP_ASK && window.ACT_KEEP_ASK());
  const hideAsk = () => { if (!keepAsk()) hideSay(); };
  function bubble(line) {
    const p = D.people[line.who] || { name: line.who };
    const name = line.name || p.name;
    live.textContent = voiced(line.who, line.text) ? '' : `${name}: ${line.text}`;
    if (!RUN.cc) return null;
    const b = el('div', 'bubble' + (line.who === 'aed' ? ' device' : ''));
    b.innerHTML = `<span class="who">${esc(name)}</span>${esc(line.text)}`;
    const [x, y, tail] = line.at || [50, 16, 'b'];
    b.classList.add('tail-' + (tail || 'b'));
    if (tail === 'r' || tail === 'br') b.style.right = (100 - x) + '%'; else b.style.left = x + '%';
    if (line.w) b.style.maxWidth = line.w + 'px';
    b.style.top = y + '%';
    bubbles.appendChild(b);
    return b;
  }
  const clearBubbles = () => { bubbles.innerHTML = ''; };

  let redraw = null;
  async function speak(line, t, opt = {}) {
    if (!alive(t)) return false;
    const who = line.who || 'nar';
    if (line.img) { show(line.img, { cam: line.cam || { o: [50, 50], s: [1, 1.05] }, dur: 9000 }); if (line.hold) { await wait(line.hold); if (!alive(t)) return false; } }
    const g = gap(who); if (g) { await g; if (!alive(t)) return false; }
    if (line.sfx) { sfx(line.sfx, 0.6); if (line.sfxWait) { hideSay(); await wait(line.sfxWait); if (!alive(t)) return false; } }
    let bub = null;
    const draw = () => {
    if (who === 'nar') { clearBubbles(); say(line.text, opt.kind || 'nar'); }
    else if (who.startsWith('you')) { clearBubbles(); say(line.text, 'you', (D.people[who] && D.people[who].label) || 'You', who); if (line.sayTop && sayBox.classList.contains('on')) sayBox.classList.add('top'); if (line.sayRight && sayBox.classList.contains('on')) sayBox.classList.add('right'); }
    if (!(who === 'nar' || who.startsWith('you'))) { hideSay(); clearBubbles(); bub = bubble(line); }
    };
    draw(); const mine = redraw = () => { if (alive(t)) draw(); };
    const shownAt = CLOCK;
    const onScreen = () => (bub ? bub.isConnected : sayBox.classList.contains('on') && sayBox.textContent.includes(line.text));
    const c = clip(who, line.text);
    let over = false; const later = []; c.done.then(() => { over = true; later.forEach(cancel); if (redraw === mine) redraw = null; });
    if (opt.shots) {
      const ms = await Promise.race([c.dur, wait(2500).then(() => 4000)]);
      if (!over) opt.shots.forEach((s) => { if (s.at) later.push(after(s.at * ms, () => { if (alive(t)) shot(s); })); });
    }
    await c.done;
    if (!alive(t)) return false;
    if (onScreen()) { const h = readHold(line.text, shownAt); if (h) { await h; if (!alive(t)) return false; } }
    const p = opt.pause != null ? opt.pause : (line.after || 450); await wait(skipped ? Math.min(p, 250) : p);
    return alive(t);
  }
  async function lines(ls, t) { for (const l of ls || []) { if (!(await speak(l, t))) return false; } return true; }
  const narrate = (text, t, opt) => speak({ who: 'nar', text }, t, opt);
  function shot(s) { show(s.img, { cam: s.cam, keep: s.keep, dur: s.dur || 9000 }); if (s.sfx) sfx(s.sfx, 0.6); if (s.fx) fx(s.fx); }

  function setObj(text, count) {
    if (!text) { objChip.className = ''; objChip.innerHTML = ''; return; }
    objChip.className = 'on ' + (RUN.phase || '');
    objChip.innerHTML = `<span class="dot" aria-hidden="true"></span><span>${esc(text)}</span>${count ? `<span class="ct">· ${esc(count)}</span>` : ''}`;
  }
  const TITLE = { ok: 'Good call', near: 'Good thought, but…', try: 'Not quite', hint: 'Hint' };
  const ICON = { ok: '&#10003;', near: '!', try: 'i', hint: '?' };
  function toast(tone, text, title) {
    toastBox.className = 'on ' + tone;
    toastBox.innerHTML = `<span class="badge" aria-hidden="true">${ICON[tone]}</span><div><b>${esc(title || TITLE[tone])}</b><p>${esc(text)}</p></div>`;
    (tone === 'try' ? alertBox : live).textContent = `${title || TITLE[tone]}. ${voiced('nar', text) ? '' : text}`;
    insetsAside(); setTimeout(() => { if (toastBox.classList.contains('on')) intoView(toastBox); }, 80);
  }
  const hideToast = () => { toastBox.className = ''; toastBox.innerHTML = ''; insetsAside(); };
  function insetsAside() { asideCheck(); clearTimeout(insetsAside.t); insetsAside.t = setTimeout(asideCheck, 480); }
  function asideCheck() {
    const on = toastBox.classList.contains('on'), sr = stage.getBoundingClientRect(), k = scale(), tr = toastBox.getBoundingClientRect();
    const T = { l: (tr.left - sr.left) / k - 12, t: (tr.top - sr.top) / k - 12, r: (tr.right - sr.left) / k + 12, b: (tr.bottom - sr.top) / k + 12 };
    stage.querySelectorAll('.inset').forEach((n) => {
      if (!on) { n.classList.remove('aside'); return; }
      const r = n.getBoundingClientRect(), L = (r.left - sr.left) / k, Tp = (r.top - sr.top) / k, R = (r.right - sr.left) / k, B = (r.bottom - sr.top) / k;
      n.classList.toggle('aside', L < T.r && R > T.l && Tp < T.b && B > T.t);
    });
  }
  async function feedback(tone, text, t, title, keepSay) {
    if (!alive(t)) return false;
    const g = gap('nar'); if (g) { await g; if (!alive(t)) return false; }
    if (!keepSay) hideSay(); clearBubbles(); toast(tone, text, title); const shownAt = CLOCK; const c = clip('nar', text); await c.done;
    if (!alive(t)) return false;
    if (toastBox.classList.contains('on') && toastBox.textContent.includes(text)) { const h = readHold((title || TITLE[tone]) + ' ' + text, shownAt); if (h) await h; }
    return alive(t);
  }

  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  let nextFn = null;
  const SOLO = window.parent === window, EDGE = window.matchMedia && matchMedia('(pointer: coarse)').matches ? 76 : 0;
  const intoView = (n) => { if (SOLO && n.isConnected && n.getBoundingClientRect().bottom > innerHeight - EDGE) n.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); };
  function showNext(label, fn) {
    hideDock(); clearTimeout(nudgeT);
    nextBtn.innerHTML = `<span>${esc(label || 'Next')}</span> ${ARROW}`; nextFn = fn;
    nextBtn.className = 'btn';
    void nextBtn.offsetWidth; nextBtn.className = 'btn on';
    nudgeT = setTimeout(() => nextBtn.classList.add('nudge'), 1400);
    setTimeout(() => { nextBtn.focus({ preventScroll: true }); intoView(nextBtn); }, 80);
  }
  const hideNext = () => { nextBtn.className = 'btn'; nextFn = null; clearTimeout(nudgeT); };
  const carryOn = () => { if (menuMode) return false; if (PAUSED) resumeAll(); return true; };
  nextBtn.addEventListener('click', () => { if (!nextFn || !carryOn()) return; const f = nextFn; hideNext(); f(); });

  function openDock(label, count, bare) {
    dock.className = 'on' + (bare ? ' bare' : '');
    dock.innerHTML = `<div class="head" tabindex="-1"><span class="lbl">${esc(label)}</span>${count ? `<span class="ct">${esc(count)}</span>` : ''}</div><div class="cards" role="group" aria-label="${esc(label)}"></div>`;
    setTimeout(() => { const h = dock.querySelector('.head'); if (h) h.focus({ preventScroll: true }); }, 80);
    return dock.querySelector('.cards');
  }
  const dockCount = (txt) => { const c = dock.querySelector('.ct'); if (c) c.textContent = txt; };
  const hideDock = () => { dock.className = ''; dock.innerHTML = ''; };

  function setPhase(act) {
    RUN.phase = act;
    $$('#act .st').forEach((s) => {
      const k = s.dataset.k, i = ORDER[k], j = act ? ORDER[act] : -1;
      s.classList.toggle('on', k === act); s.classList.toggle('done', act != null && i < j);
      s.setAttribute('aria-current', k === act ? 'step' : 'false');
    });
  }
  const PHASE_DONE = { A: ['Assess the scene', 'Assess the person'], C: ['Help is on the way'], T: ['Provide Care'] };
  async function celebrate(k, t) {
    const chev = $(`#act .st[data-k="${k}"]`);
    const b = el('div', `medal ${k} s${RUN.scene + 1}`, `<div class="m-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>${ACTWORD[k]}</span></div><div class="m-sub">${PHASE_DONE[k].map(esc).join('<br>')}</div>`);
    b.setAttribute('role', 'status'); stage.appendChild(b); chime('phase');
    live.textContent = `${ACTWORD[k]} complete. ${PHASE_DONE[k].join('. ')}.`;
    await wait(Math.max(2600, READ(ACTWORD[k] + ' ' + PHASE_DONE[k].join(' ')))); if (!alive(t)) { b.remove(); return false; }
    if (chev && !REDUCED) {
      const sr = stage.getBoundingClientRect(), cr = chev.getBoundingClientRect(), br = b.getBoundingClientRect(), s = scale();
      const dx = ((cr.left + cr.width / 2) - (br.left + br.width / 2)) / s, dy = ((cr.top + cr.height / 2) - (br.top + br.height / 2)) / s;
      b.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.25)`, opacity: 0.2 }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
      await wait(600);
    }
    b.remove(); if (!alive(t)) return false;
    if (chev) { chev.classList.add('done'); chev.classList.remove('won'); void chev.offsetWidth; chev.classList.add('won'); }
    return alive(t);
  }
  function setTop(scene) {
    $('#sceneTitle').textContent = scene ? `Scenario ${scene.n} of ${NS}` : '';
    $('#act').style.visibility = scene ? 'visible' : 'hidden';
    $('#top').style.visibility = scene ? 'visible' : 'hidden';
    stage.classList.toggle('noplayer', !scene);
  }

  function clearStage() {
    cancel(hintT); stopVoice(); stopLoop(); stopFx(); clearBubbles(); spots.innerHTML = ''; panoSpots.innerHTML = ''; panoSpots.classList.remove('settled'); hideSay(); hideToast(); hideDock(); hideNext(); setObj(null);
    document.querySelectorAll('.ring,.tag,.who-tag,.who-group,.inset,.counter,.phone,.tbc,.scene-card,.medal').forEach((n) => n.remove());
    panoInteractive(false);
  }
  const pct = (r) => ({ left: r[0] + '%', top: r[1] + '%', width: r[2] + '%', height: r[3] + '%' });
  function ring(host, r, cls) {
    const g = el('div', 'ring' + (cls ? ' ' + cls : ''));
    Object.assign(g.style, { left: `calc(${r[0]}% - 6px)`, top: `calc(${r[1]}% - 6px)`, width: `calc(${r[2]}% + 12px)`, height: `calc(${r[3]}% + 12px)` });
    host.appendChild(g); return g;
  }
  const grown = (n) => parseFloat(getComputedStyle(n).scale) || 1;
  function tag(host, at, text, kind) {
    const g = el('div', 'tag' + (kind ? ' ' + kind : ''), `<i aria-hidden="true">${kind === 'no' ? '&#215;' : '&#10003;'}</i>${esc(text)}`);
    g.style.left = at[0] + '%'; g.style.top = at[1] + '%'; host.appendChild(g);
    const W = host.offsetWidth, half = g.offsetWidth * grown(g) / 2 + 12, onPano = host === panoSpots && kind === 'no';
    const lo = (onPano ? -PANO.x : 0) + half, hi = (onPano ? 1280 - PANO.x : W) - half, x = at[0] / 100 * W;
    if (x < lo || x > hi) g.style.left = Math.max(lo, Math.min(hi, x)) + 'px';
    if (kind === 'no') after(READ(text), () => g.remove());
    return g;
  }

  const scene = () => D.scenes[RUN.scene];
  async function go(si, step, opt = {}) {
    const prevPhase = RUN.phase, sameScene = si === RUN.scene;
    RUN.scene = si; RUN.step = step; token++;
    const t = token;
    clearStage(); overlays.innerHTML = ''; if (SOLO) scrollTo(0, 0);
    const sc = scene(), st = sc.steps[step];
    if (!st) return endScene(t);
    RUN.reach[si] = Math.max(RUN.reach[si], step);
    setTop(sc); paintSeek();
    if (step === 0 && !opt.keepAmb) ambience(sc.ambience);
    else if (!amb && sc.ambience) ambience(sc.ambience);
    preloadScene(si);
    if (sameScene && prevPhase && st.act && ORDER[st.act] > ORDER[prevPhase] && !opt.jump) { if (!(await celebrate(prevPhase, t))) return; }
    if (step === 0 && !opt.noFilm && sc.cold) return film(sc, t);
    filmMode(false);
    setPhase(st.act);
    if (st.pano) panoShow(st.pano, { reveal: !opt.keepPano, keepX: opt.keepPano, at: st.panoAt });
    else if (st.img) show(st.img, { instant: !!opt.instant });
    STEP[st.type](st, sc, t, opt);
  }
  const next = (opt) => go(RUN.scene, RUN.step + 1, opt);
  function preloadScene(si) {
    const list = [], pics = [], roles = ['nar', ...Object.keys(D.people)];
    const walk = (v) => {
      if (typeof v === 'string') { if (/^s\d_\w+$/.test(v) && !pics.includes(v)) pics.push(v); if (SFX[v]) list.push(SFX[v]); const n = norm(v); roles.forEach((r) => { if (VO[r + '|' + n]) list.push(VO[r + '|' + n]); }); }
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(D.scenes[si]); if (D.scenes[si + 1]) walk(D.scenes[si + 1]);
    loadPics(pics);
    soundsNext = [...new Set(list)]; morePics();
  }
  let soundsNext = null;

  const PIC = new Map(); let picQ = [], picBusy = 0, picFirst = null;
  function loadPics(ids) {
    picQ = ids.filter((id) => !PIC.has(id) && !IMG[id]); picFirst = picQ[0] || null;
    morePics();
  }
  function morePics() {
    if (!onItsWay.size && !picFirst && soundsNext) { const l = soundsNext; soundsNext = null; SND.preload(l); }
    while (!onItsWay.size && picBusy < 2 && picQ.length) { const id = picQ.shift(), i = new Image(); picBusy++; PIC.set(id, i); const got = () => { picBusy--; if (picFirst === id) picFirst = null; morePics(); }; i.onload = got; i.onerror = () => { PIC.delete(id); got(); }; i.src = img(id); }
  }

  function filmMode(on) { RUN.film = on; stage.classList.toggle('film', on); }
  async function film(sc, t) {
    filmMode(true); setPhase(null);
    const first = sc.cold[0].shots[0];
    show(first.img, { cam: first.cam, instant: true, dur: 11000 });
    const card = el('div', 'scene-card', `<div class="n">Scenario ${sc.n}</div><h2>${esc(sc.title)}</h2><div class="k">${esc(sc.kind)}</div>`);
    stage.appendChild(card); live.textContent = `Scenario ${sc.n}. ${sc.title}. ${sc.kind}.`;
    await wait(2600);
    for (let i = 0; i < 40 && alive(t) && !layers.some((l) => l.classList.contains('on')); i++) await wait(200);
    if (!alive(t)) return;
    card.remove();
    for (const [i, beat] of sc.cold.entries()) {
      const lead = beat.shots[0];
      if (i > 0 && lead && !lead.at) shot(lead);
      else if (i === 0 && lead.sfx) sfx(lead.sfx, 0.6);
      if (!(await narrate(beat.n, t, { kind: 'film', shots: beat.shots, pause: beat.lines ? 250 : 700 }))) return;
      if (beat.lines) { if (!(await lines(beat.lines, t))) return; clearBubbles(); await wait(300); if (!alive(t)) return; }
    }
    endFilm(t);
  }
  function endFilm(t) {
    if (!alive(t)) return;
    filmMode(false); hideSay();
    const sc = scene(), st = sc.steps[0];
    setPhase(st.act);
    if (st.pano) panoShow(st.pano, { reveal: false, at: st.panoAt }); else show(st.img, {});
    STEP[st.type](st, sc, t, {});
  }

  function markHazard(host, s, quiet) {
    if (!quiet) host.querySelectorAll('.inset').forEach((n) => n.classList.add('past'));
    const g = ring(host, s.r), tg = tag(host, s.tagAt || [s.r[0] + s.r[2] / 2, s.r[1] + s.r[3] + 1], s.label);
    const ins = s.inset ? insetPic(s, host, quiet) : null;
    if (quiet) { g.classList.add('still'); tg.classList.add('still'); return; }
    if (host !== panoSpots || !PANO.on) return;
    let x0 = g.offsetLeft, x1 = g.offsetLeft + g.offsetWidth;
    const tw = tg.offsetWidth * grown(tg) / 2; x0 = Math.min(x0, tg.offsetLeft - tw); x1 = Math.max(x1, tg.offsetLeft + tw);
    if (ins) {
      const nt = ins.querySelector('.inote'), nx = nt ? ins.offsetLeft + ins.clientLeft + nt.offsetLeft : ins.offsetLeft;
      x0 = Math.min(x0, ins.offsetLeft, nx); x1 = Math.max(x1, ins.offsetLeft + ins.offsetWidth, nt ? nx + nt.offsetWidth : 0);
    }
    showSpan(x0, x1, 700);
  }
  function showSpan(x0, x1, ms) {
    const m = 86, L = -PANO.x, R = L + 1280;
    if (x1 - x0 > 1280 - 2 * m) { setX(640 - (x0 + x1) / 2, ms); return; }
    if (x0 - m < L) setX(-(x0 - m), ms); else if (x1 + m > R) setX(-(x1 + m - 1280), ms);
  }
  function hazardSpots(hst, host, onHit, foundSet) {
    hst.spots.slice().sort((p, q) => p.r[0] - q.r[0]).forEach((s) => {
      const b = el('button', 'spot'); b.type = 'button'; Object.assign(b.style, pct(s.r));
      b.dataset.h = s.hazard ? '1' : '0'; b.dataset.label = s.label; b.setAttribute('aria-label', s.label);
      if (foundSet && foundSet.has(s.label)) { b.classList.add('found'); b.setAttribute('aria-label', s.label + ', found'); }
      b.addEventListener('click', () => { if (carryOn()) onHit(s, b); });
      b.addEventListener('focus', () => { if (host === panoSpots && PANO.interactive && b.matches(':focus-visible')) showSpan(s.r[0] / 100 * PANO.w, (s.r[0] + s.r[2]) / 100 * PANO.w, 400); });
      host.appendChild(b);
    });
  }

  const STEP = {
    async choice(st, sc, t) {
      rest(); setObj(null);
      if (st.pano) panoInteractive(true);
      for (const x of st.n || []) { if (!(await narrate(x, t))) return; }
      const g = gap('nar'); if (g) { await g; if (!alive(t)) return; }
      say(st.ask, 'ask');
      const cards = openDock('Choose one');
      const narration = clip('nar', st.ask);
      const L = 'ABCD';
      let settled = false;
      const right = async (b, o, fbText) => {
        if (settled) return; settled = true;
        cards.querySelectorAll('.card-btn').forEach((x) => (x.disabled = true));
        if (b) b.classList.add('right');
        stopVoice();
        if (fbText) { if (!(await feedback('ok', fbText, t, null, keepAsk()))) return; } else await wait(450);
        if (!alive(t)) return;
        if (st.auto) { hideToast(); await wait(900); if (!alive(t)) return; return next({ keepPano: true, found: right.found }); }
        if (!(st.lines && st.lines.length)) return showNext('Next', next);
        hideToast(); hideDock(); hideSay();
        if (st.okImg) { show(st.okImg, { cam: st.okCam || { o: [50, 45], s: [1, 1.06] }, dur: 10000, again: true }); await wait(700); }
        if (!(await lines(st.lines, t))) return;
        if (st.phone) {
          show(st.phone.img, { cam: { o: [50, 50], s: [1, 1.05] } });
          await wait(600); phoneCard();
          if (!(await narrate(st.phone.note, t, { pause: 1200 }))) return;
        }
        if (st.ok) { clearBubbles(); if (!(await feedback('ok', st.ok, t, 'What you know now'))) return; }
        showNext('Next', next);
      };
      st.options.forEach((o, i) => {
        const b = el('button', 'card-btn'); b.type = 'button';
        b.innerHTML = `<span class="ic" aria-hidden="true">${L[i]}</span><span class="lbl">${esc(o.label)}</span>`;
        b.addEventListener('click', async () => {
          if (b.disabled || settled || !carryOn()) return;
          if (!o.ok) {
            const had = document.activeElement === b; b.classList.add('picked-' + (o.tone || 'try')); b.disabled = true; b.setAttribute('aria-disabled', 'true');
            if (had) { cards.tabIndex = -1; cards.focus({ preventScroll: true }); }
            stopVoice(); await feedback(o.tone || 'try', o.fb, t, null, true); return;
          }
          right(b, o, o.fb);
        });
        cards.appendChild(b);
      });
      if (st.lookAround != null) {
        const hst = sc.steps[st.lookAround]; const okIdx = st.options.findIndex((o) => o.ok);
        hazardSpots(hst, panoSpots, (s, sb) => {
          if (settled) return;
          if (!s.hazard) { tag(panoSpots, s.tagAt || [s.r[0] + s.r[2] / 2, s.r[1] + s.r[3] / 2], 'Not a hazard', 'no'); return; }
          sb.classList.add('found'); sb.disabled = true; chime('find'); hideDock(); markHazard(panoSpots, s);
          right.found = [s.label];
          right(cards.querySelectorAll('.card-btn')[okIdx], st.options[okIdx], st.lookFb);
        });
      }
      await narration.done;
    },

    async hazards(st, sc, t, opt) {
      rest();
      const host = st.pano ? panoSpots : spots;
      if (st.pano) panoInteractive(true, true);
      host.tabIndex = -1; host.focus({ preventScroll: true });
      const total = st.spots.filter((s) => s.hazard).length;
      let told = false;
      const foundSet = new Set(opt.found || []); let found = foundSet.size;
      setObj(st.obj, `${found} of ${total}`);
      const hint = () => {
        const left = [...host.querySelectorAll('.spot[data-h="1"]:not(.found)')];
        if (!left.length || !alive(t)) return;
        if (speaking) { hintT = after(1500, hint); return; }
        const sp = st.spots.find((s) => s.label === left[0].dataset.label);
        if (st.pano) showSpan(sp.r[0] / 100 * PANO.w, (sp.r[0] + sp.r[2]) / 100 * PANO.w, 900);
        left[0].classList.add('hint');
        feedback('hint', left.length > 1 ? st.hint : (sp.hint || st.hint), t);
      };
      const arm = () => { cancel(hintT); hintT = after(10000, hint); };
      const finish = async (justFound) => {
        cancel(hintT); stopVoice(); hideSay(); hideToast(); setObj(null);
        host.querySelectorAll('.spot').forEach((x) => (x.disabled = true));
        panoInteractive(false);
        if (justFound) { await wait(1700); if (!alive(t)) return; }
        if (st.foundFb) { if (!(await feedback('ok', st.foundFb, t, 'Hazards found'))) return; hideToast(); await wait(350); if (!alive(t)) return; }
        if (st.pano && st.afterPan != null) { host.classList.add('settled'); setX(640 - st.afterPan * PANO.w, 900); }
        await wait(1100); if (!alive(t)) return;
        if (st.pano && st.afterZoom) { panoZoom(st.afterZoom, 1400); await wait(REDUCED ? 200 : 1500); if (!alive(t)) return; }
        if (st.after) { if (!(await lines(st.after, t))) return; }
        if (st.afterImg) {
          await wait(st.after ? 300 : 800);
          if (!alive(t)) return;
          stage.querySelectorAll('.inset').forEach((n) => n.remove());
          show(st.afterImg, { cam: { o: [45, 60], s: [1.06, 1] }, dur: 3000 });
          await wait(900); if (!alive(t)) return;
        }
        clearBubbles();
        if (!(await feedback('ok', st.ok, t, 'The scene is safe'))) return;
        showNext('Next', next);
      };
      st.spots.filter((s) => foundSet.has(s.label)).forEach((s) => markHazard(host, s, true));
      hazardSpots(st, host, async (s, b) => {
        if (b.classList.contains('found')) return;
        if (told) arm();
        if (!s.hazard) { tag(host, s.tagAt || [s.r[0] + s.r[2] / 2, s.r[1] + s.r[3] / 2], 'Not a hazard', 'no'); live.textContent = `${s.label}: not a hazard.`; return; }
        b.classList.add('found'); b.classList.remove('hint'); b.setAttribute('aria-label', s.label + ', found');
        if (toastBox.classList.contains('hint')) stopVoice();
        found++; setObj(st.obj, `${found} of ${total}`); hideToast(); chime('find'); markHazard(host, s);
        live.textContent = `Found: ${s.label}.${s.insetNote ? " " + s.insetNote + "." : ""} ${found} of ${total}.`;
        if (found === total && alive(t)) finish(true);
      }, foundSet);
      if (found === total) return finish();
      for (const x of st.n || []) { if (!(await narrate(x, t))) return; }
      if (found < total) { if (!(await narrate(st.ask, t, { kind: 'ask' }))) return; }
      told = true; if (found < total) { hideAsk(); arm(); }
    },

    async approach(st, sc, t) {
      rest(); setObj(st.obj);
      const b = el('button', 'spot'); b.type = 'button'; Object.assign(b.style, pct(st.target));
      b.setAttribute('aria-label', st.targetLabel);
      const cueT = after(3400, () => b.classList.add('cue'));
      b.addEventListener('click', async () => {
        if (!carryOn()) return;
        cancel(cueT); b.remove(); stopVoice(); hideSay(); setObj(null);
        if (cur && !REDUCED) {
          const [x, y, w, h] = st.target; cur.getAnimations().forEach((a) => a.cancel());
          cur.style.transformOrigin = `${x + w / 2}% ${y + h / 2}%`;
          cur.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }], { duration: 750, easing: 'ease-in', fill: 'forwards' });
          await wait(500);
        }
        if (!alive(t)) return;
        show(st.pov, { cam: st.povCam, dur: 10000, fade: 450 });
        await wait(REDUCED ? 0 : 900);
        if (!(await lines(st.lines, t))) return;
        if (st.note) { clearBubbles(); if (!(await narrate(st.note, t, { pause: 900 }))) return; }
        if (st.ok) { clearBubbles(); if (!(await feedback('ok', st.ok, t, st.okTitle))) return; }
        showNext('Next', next);
      });
      spots.appendChild(b); b.focus({ preventScroll: true });
      for (const x of st.n || []) { if (!(await narrate(x, t))) return; }
      if (!b.isConnected) return;
      if (!(await narrate(st.ask, t, { kind: 'ask' }))) return;
      if (b.isConnected) hideAsk();
    },

    async assign(st, sc, t) {
      rest();
      const done = new Set(); let busy = false;
      const total = st.people.length;
      const chip = (n) => { if (st.numbered) setObj(null); else setObj(st.obj, `${n} of ${total}`); };
      const nextUp = () => (st.numbered ? st.people.find((q) => !done.has(q.id)) : null);
      chip(0);
      const group = el('div', 'who-group'); group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'Who will help?');
      nextBtn.parentNode.insertBefore(group, nextBtn);
      const TALK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/></svg>';
      let cueT = null;
      const baseImg = () => {
        let best = st.img, n = -1;
        for (const [k, id] of Object.entries(st.base || {})) {
          const ids = k ? k.split(',') : [];
          if (ids.every((x) => done.has(x)) && ids.length > n) { best = id; n = ids.length; }
        }
        return best;
      };
      const paint = () => {
        spots.innerHTML = ''; group.innerHTML = '';
        const bi = baseImg();
        st.people.forEach((p) => {
          const asked = done.has(p.id);
          if (asked && p.leaves) return;
          const up = nextUp(), wait4 = !asked && up && up !== p;
          if (!asked && !wait4) {
            const s = el('button', 'spot' + (up ? ' cue' : '')); s.type = 'button'; s.tabIndex = -1; s.setAttribute('aria-hidden', 'true');
            Object.assign(s.style, pct((p.rAt && p.rAt[bi]) || p.r)); s.addEventListener('click', () => pick(p));
            spots.appendChild(s);
          }
          const at = (p.btnAtImg && p.btnAtImg[bi]) || p.btnAt;
          const b = el('button', `who-btn at-${at[2] || 'l'}${asked ? ' done' : ''}${wait4 ? ' later' : ''}`);
          b.type = 'button'; b.dataset.id = p.id; b.style.left = at[0] + '%'; b.style.top = at[1] + '%';
          const num = st.numbered ? st.people.indexOf(p) + 1 : 0;
          b.innerHTML = `<span class="ic${num && !asked ? ' num' : ''}" aria-hidden="true">${asked ? CHECK : (num || TALK)}</span><span class="tx"><span class="nm">${esc(p.name)}</span>${asked || p.sub ? `<span class="sub">${esc(asked ? 'Asked' : p.sub)}</span>` : ''}</span>`;
          if (asked) { b.disabled = true; b.setAttribute('aria-label', `${p.name}. Asked.`); }
          else if (wait4) { b.disabled = true; b.setAttribute('aria-label', `${num}. ${p.name}. Ask ${up.name} first.`); }
          else { b.setAttribute('aria-label', `${num ? num + '. ' : ''}${p.name}.${p.sub ? ' ' + p.sub + '.' : ''} Give a task.`); b.addEventListener('click', () => pick(p)); }
          group.appendChild(b);
        });
        const f = group.querySelector('.who-btn:not(:disabled)'); if (f) f.focus({ preventScroll: true });
        cancel(cueT); cueT = after(9000, () => { if (!busy) group.querySelectorAll('.who-btn:not(.done)').forEach((b) => b.classList.add('cue')); });
      };
      async function pick(p) {
        if (busy || done.has(p.id)) return;
        const up = nextUp(); if ((up && up !== p) || !carryOn()) return;
        busy = true; cancel(cueT); stopVoice(); hideSay(); hideToast();
        done.add(p.id);
        const n = done.size; if (n === total) setObj(null); else chip(n);
        const r = (p.rAt && p.rAt[curId]) || p.r;
        spots.innerHTML = ''; group.innerHTML = '';
        live.textContent = `${p.name}: asked. ${n} of ${total}.`;
        const rg = ring(stage, r, 'ok');
        if (!(await lines(p.lines, t))) return;
        rg.remove(); clearBubbles(); hideSay();
        if (p.then) { show(p.then, { cam: p.thenCam || { o: [50, 40], s: [1.06, 1] }, dur: 4000 });  await wait(3200); if (!alive(t)) return; }
        busy = false;
        if (done.size === total) {
          group.remove();
          if (!(await feedback('ok', st.ok, t, 'Help is on the way'))) return;
          return showNext('Next', next);
        }
        show(baseImg(), { cam: { o: [50, 50], s: [1.05, 1] }, dur: 1000 });
        await wait(900); if (!alive(t)) return;
        paint();
      }
      paint();
      for (const x of st.n || []) { if (!(await narrate(x, t))) return; }
      if (done.size === 0) { if (!(await narrate(st.ask, t, { kind: 'ask' }))) return; }
      if (!busy) hideAsk();
    },

    async treat(st, sc, t) {
      rest();
      const total = st.actions.length; let n = 0, busy = false, cueT = null, asked = false, tapped = false;
      const cueNext = (ms) => { cancel(cueT); cueT = after(ms, () => { if (busy || !alive(t)) return; const i = st.actions.findIndex((x) => !x.doneFlag); const c = cards.querySelectorAll('.card-btn')[i]; if (c) c.classList.add('cue'); }); };
      const isDone = (id) => st.actions.find((x) => x.id === id).doneFlag;
      setObj(null);
      const cards = openDock(st.obj, null, true);
      const HAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg>';
      const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      st.actions.forEach((a, i) => {
        a.doneFlag = false;
        const c = el('button', 'card-btn'); c.type = 'button';
        c.innerHTML = `<span class="ic num" aria-hidden="true">${i + 1}</span><span class="lbl">${esc(a.label)}</span>`; c.setAttribute('aria-label', `${i + 1}. ${a.label}`);
        c.addEventListener('click', async () => {
          if (busy || a.doneFlag || !carryOn()) return;
          tapped = true; stopVoice(); const early = a.needs && !isDone(a.needs);
          if (early && keepAsk()) say(st.ask, 'ask'); else hideSay();
          if (early) { if (await feedback('try', a.early, t, 'Not yet', keepAsk()) && !asked && !busy && n === 0) { asked = true; say(st.ask, 'ask'); cueNext(1200); } return; }
          busy = true; dock.classList.add('wait'); hideToast(); cancel(cueT); cards.querySelectorAll('.cue').forEach((x) => x.classList.remove('cue'));
          a.doneFlag = true; c.classList.add('done'); c.querySelector('.ic').innerHTML = CHECK; c.setAttribute('aria-label', `${a.label}. Done.`);
          n++;
          if (a.pre) { show(a.pre, { cam: a.preCam || { o: [50, 50], s: [1, 1.06] }, dur: (a.preHold || 2800) + 400 }); await wait(a.preHold || 2800); if (!alive(t)) return; }
          if (a.img && (!a.imgNeeds || isDone(a.imgNeeds))) show(a.img, { cam: a.cam || { o: [50, 50], s: [1, 1.05] }, dur: 9000, again: true });
          if (a.sfx) sfx(a.sfx, 0.55);
          if (a.loop) loopSfx(a.loop, 0.5);
          await wait(700); if (!alive(t)) return;
          if (a.counter) { const cs = a.counterSfx ? sfx(a.counterSfx, 0.8, 3000) : null; await countdown(a.counter, t); stopOne(cs); if (!alive(t)) return; }
          if (!(await lines(a.lines, t))) return;
          if (a.note) { if (!(await narrate(a.note, t, { pause: a.hold || 900 }))) return; }
          else if (!a.lines) await wait(1800);
          if (!alive(t)) return;
          clearBubbles(); hideSay();
          busy = false; dock.classList.remove('wait');
          if (n < total) { say(st.ask, 'ask'); cueNext(1200); }
          if (n === total) {
            hideDock();
            if (st.then) { if (!(await lines(st.then, t))) return; }
            stopLoop(); clearBubbles(); hideSay();
            if (st.tbc) { await toBeContinued(st.tbc, t); if (!alive(t)) return; }
            if (!(await feedback('ok', st.ok, t, st.okTitle || 'Care given'))) return;
            showNext('Finish this scenario', next);
          }
        });
        cards.appendChild(c);
      });
      for (const x of st.n || []) { if (tapped) return; if (!(await narrate(x, t))) return; }
      if (tapped) return;
      asked = true; if (!(await narrate(st.ask, t, { kind: 'ask' }))) return;
      if (!busy && n === 0) cueNext(600);
    },
  };

  function insetPic(s, host, quiet) {
    const i = el('div', 'inset' + (quiet ? ' still' : ''), `<img src="${img(s.inset)}" alt="${esc(s.insetAlt || '')}"><span class="ok" aria-hidden="true">&#10003;</span>${s.insetNote ? `<span class="inote${s.insetAt && s.insetAt[0] > 60 ? ' left' : ''}">${esc(s.insetNote)}</span>` : ''}`);
    i.style.left = s.insetAt[0] + '%'; i.style.top = s.insetAt[1] + '%'; (host || stage).appendChild(i);
    return i;
  }
  function phoneCard() {
    stage.querySelectorAll('.phone').forEach((n) => n.remove());
    const ph = el('div', 'phone', `<div class="scr"><div class="av" aria-hidden="true">A</div><div class="nm">Ana</div><div class="rel">Sister</div>
      <div class="call" aria-hidden="true"><svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></div></div>`);
    ph.setAttribute('role', 'img'); ph.setAttribute('aria-label', 'Phone screen: Ana, Sister');
    const L = (D.layout && D.layout[curId]) || {};
    const at = L.phone || [74, 12]; ph.style.left = at[0] + '%'; ph.style.top = at[1] + '%'; stage.appendChild(ph);
  }
  async function countdown(n, t) {
    const L = (D.layout && D.layout[curId]) || {};
    if (!alive(t)) return;
    stage.querySelectorAll('.counter').forEach((x) => x.remove());
    const c = el('div', 'counter', `<span>${n}</span><small>seconds</small>`);
    const at = L.counter || [4, 16]; c.style.left = at[0] + '%'; c.style.top = at[1] + '%'; if (at[0] > 50) c.style.transformOrigin = '100% 0'; stage.appendChild(c);
    live.textContent = `Checking breathing for ${n} seconds`;
    for (let i = n; i > 0; i--) { if (!alive(t)) { c.remove(); return; } c.querySelector('span').textContent = i; await wait(1000); }
    c.remove();
  }
  async function toBeContinued(text, t) {
    const o = el('div', 'tbc', `<span>${esc(text)}</span>`); stage.appendChild(o);
    live.textContent = text; await wait(REDUCED ? 600 : 2800);
  }

  const ICONS = {
    A: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" aria-hidden="true"><circle cx="28" cy="18" r="11"/><path d="M20 26 8 40"/><path d="M23 14a6 6 0 0 1 6-3" stroke-width="3"/></svg>',
    C: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" aria-hidden="true"><rect x="12" y="3" width="24" height="42" rx="5"/><path d="M21 39h6" stroke-linecap="round"/><text x="24" y="27" text-anchor="middle" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" font-size="11" fill="currentColor" stroke="none">911</text></svg>',
    T: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="13" width="40" height="29" rx="5"/><path d="M17 13V8h14v5"/><path d="M24 20v15M16.5 27.5h15" stroke-width="5" stroke-linecap="round"/></svg>',
  };
  const ACT_SUB = { A: ['Assess the scene', 'Assess the person'], C: ['Call 911 or other', 'help if needed'], T: ['Treat ABCs first', null] };
  const ACT_ALT = 'A: Assess the scene. Assess the person. C: Call 911 or other help if needed. T: Treat ABCs first: airway, breathing, circulation.';
  function actGraphic(cls) {
    return `<div class="actg ${cls || ''}" role="img" aria-label="${esc(ACT_ALT)}">${['A', 'C', 'T'].map((k) => `
      <div class="col ${k}"><div class="chev"><span class="L">${k}</span><span class="ico">${ICONS[k]}</span><span class="w">${ACTWORD[k]}</span></div>
      <div class="sub">${esc(ACT_SUB[k][0])}${ACT_SUB[k][1] ? `<br>${esc(ACT_SUB[k][1])}` : '<small><b>A</b>irway <b>B</b>reathing <b>C</b>irculation</small>'}</div></div>`).join('')}</div>`;
  }

  const actArrows = () => `<div class="actg arrows" role="img" aria-label="Assess, Call, Treat">${['A', 'C', 'T'].map((k) => `<div class="col ${k}"><div class="chev"><span class="L">${k}</span><span class="ico">${ICONS[k]}</span><span class="w">${ACTWORD[k]}</span></div></div>`).join('')}</div>`;

  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  function home() {
    token++; clearStage(); setTop(null); setPhase(null); filmMode(false); ambience(null); panoHide();
    layers.forEach((i) => i.classList.remove('on')); cur = null; curId = null;
    overlays.innerHTML = `
      <div class="overlay title" role="dialog" aria-labelledby="t1">
        <div class="montage n${NS}" aria-hidden="true">${D.scenes.map((s) => `<img src="${img(s.thumb)}" alt="" style="object-position:${s.thumbPos || '50% 50%'}">`).join('')}</div>
        <div class="t-copy solo">
          <div class="eyebrow">How to ACT</div>
          <h1 id="t1">Putting First Aid into <span class="act">ACT</span>ion</h1>
          <div class="row"><button class="btn big nudge" type="button" id="start">Start ${ARROW}</button><span class="meta">${esc(D.minutes)} · Sound on</span></div>
        </div>
      </div>`;
    $('#start').addEventListener('click', intro);
    if (SOLO || RUN.started) setTimeout(() => { const f = $('#start'); if (f) f.focus({ preventScroll: true }); }, 60);
  }

  async function intro() {
    if (PAUSED) resumeAll();
    RUN.started = Date.now(); token++; const t = token; preloadScene(0);
    overlays.innerHTML = `<div class="overlay intro" role="dialog" aria-label="Introduction">
        <div class="intro-g">${actGraphic('stage')}</div>
        <div class="intro-cap" aria-hidden="true"></div></div>`;
    const c = clip('nar', D.intro);
    const ms = await Promise.race([c.dur, wait(2500).then(() => 10000)]);
    if (!alive(t)) return;
    const cap = overlays.querySelector('.intro-cap'); if (RUN.cc) { cap.textContent = D.intro; cap.classList.add('on'); }
    live.textContent = D.intro;
    const low = D.intro.toLowerCase();
    ['A', 'C', 'T'].forEach((k, i) => {
      const word = { A: 'assess', C: 'call', T: 'treat' }[k];
      const at = Math.max(300 + i * 500, (low.indexOf(word) / low.length) * ms - 150);
      after(at, () => { const col = overlays.querySelector(`.intro-g .col.${k}`); if (col) { col.classList.add('show'); chime('find'); } });
    });
    await c.done; if (!alive(t)) return;
    await wait(1200); if (!alive(t)) return;
    go(0, 0);
  }

  const REPLAY_IC = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
  async function endScene(t) {
    const sc = scene();
    if (RUN.phase) { await celebrate(RUN.phase, t); if (!alive(t)) return; }
    clearStage(); RUN.done[RUN.scene] = true;
    setTop(sc); setPhase(null); $$('#act .st').forEach((s) => s.classList.add('done')); paintSeek(true);
    const last = RUN.scene === NS - 1;
    overlays.innerHTML = `
      <div class="overlay end"><div class="card" role="dialog" aria-labelledby="e1">
        <div class="eyebrow">Scenario ${sc.n} of ${NS} · Complete</div>
        <h2 id="e1"><span class="cheer">${esc(sc.endTitle)}</span></h2>
        ${actArrows()}
        ${last ? `<p class="next-lesson">${esc(sc.endNote || 'Continue to the next lesson.')}</p>`
          : `<div class="row end"><button class="btn nudge" type="button" id="toNext">Next Scenario ${ARROW}</button></div>`}
      </div></div>`;
    live.textContent = `Scenario ${sc.n} of ${NS} complete. ${sc.endTitle} Assess, Call, Treat.${last ? ' ' + (sc.endNote || 'Continue to the next lesson.') : ''}`;
    chime('end');
    if (last) {
      if (RUN.done.every(Boolean)) {
        window.ACT_COMPLETE = true;
      }
      return;
    }
    $('#toNext').addEventListener('click', () => { if (PAUSED) resumeAll(); go(RUN.scene + 1, 0); });
    setTimeout(() => { const f = $('#toNext'); if (f) f.focus({ preventScroll: true }); }, 60);
  }

  function pauseAll() {
    PAUSED = true; if (speaking) speaking.pause(); if (amb) amb.pause(); if (loopA) loopA.pause(); fxOn.forEach((a) => { if (a.sounding) a.pause(); else stopOne(a); });
    stage.getAnimations({ subtree: true }).forEach((a) => { if (a.playState === 'running') { a.pause(); a.__held = true; } });
    paintPlay();
  }
  function resumeAll() {
    PAUSED = false; held = false; clearTimeout(tapT); const hg = overlays.querySelector('.held-go'); if (hg) hg.remove(); lastT = performance.now(); fxOn.forEach((a) => a.play().catch(() => fxOn.delete(a)));
    if (speaking) speaking.go(); if (amb && RUN.sound) amb.play().catch(() => {}); if (loopA && RUN.sound) loopA.play().catch(() => {});
    stage.getAnimations({ subtree: true }).forEach((a) => { if (a.__held) { a.__held = false; a.play(); } });
    paintPlay();
  }
  let held = false, backT = null, tapT = null;
  const letGo = (sure) => { if (held && PAUSED && !menuMode && !document.hidden && (sure || !SND.opened() || SND.running())) resumeAll(); };
  SND.onHold(() => {
    clearTimeout(backT); clearTimeout(tapT);
    const ov = overlays.querySelector('.overlay'); if (PAUSED || !RUN.started || (ov && !ov.classList.contains('intro'))) return;
    pauseAll(); held = true;
    if (ov) ov.appendChild(el('button', 'btn held-go', 'Continue')).type = 'button';
  });
  SND.onBack(() => { if (!PAUSED && speaking && speaking.lost) speaking.go(); clearTimeout(backT); backT = setTimeout(letGo, 350); });
  addEventListener('click', () => { if (held) { clearTimeout(tapT); tapT = setTimeout(() => letGo(true), 1500); } }, true);
  let menuMode = null, menuReturn = null, pausedByMenu = false;
  function menu(mode = 'pause') {
    if (menuMode) return closeMenu();
    menuMode = mode; menuReturn = document.activeElement;
    pausedByMenu = mode === 'pause' && (!PAUSED || held); held = false; if (!PAUSED && pausedByMenu) pauseAll();
    const here = RUN.scene;
    menuLayer.innerHTML = `
      <div class="overlay menu"><div class="card" role="dialog" aria-modal="true" aria-labelledby="m1">
        <button class="x" type="button" id="mClose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="eyebrow">${mode === 'pause' ? 'Paused' : 'All scenarios'}</div>
        <h2 id="m1" style="margin-top:8px">${mode === 'pause' ? 'Take a break, or pick a scenario' : 'Pick a scenario'}</h2>
        <div class="scenes">${D.scenes.map((s, i) => {
          const isHere = mode === 'pause' && i === here, locked = !REVIEW && i > 0 && !RUN.done[i - 1] && !RUN.done[i] && !isHere;
          return `<button class="sc${RUN.done[i] ? ' done' : ''}${isHere ? ' here' : ''}${locked ? ' locked' : ''}" type="button" data-i="${i}"${locked ? ` disabled aria-label="Scenario ${s.n}, ${esc(s.title)}. Locked: finish Scenario ${s.n - 1} first."` : ''}>
            <img src="${img(s.thumb)}" alt="" style="object-position:${s.thumbPos || '50% 50%'}">
            <span class="tx"><span class="n">Scenario ${s.n}${isHere ? ' · You’re here' : ''}</span><span class="t">${esc(s.title)}</span>
            <span class="s">${RUN.done[i] ? CHECK + 'Done' : locked ? LOCK + `Finish Scenario ${s.n - 1} first` : esc(s.kind)}</span></span></button>`;
        }).join('')}</div>
        <div class="row end">
          <button class="btn ghost" type="button" id="mHome">Back to start</button>
          <button class="btn" type="button" id="mResume">${mode === 'pause' ? 'Resume' : 'Close'} ${ARROW}</button>
        </div>
      </div></div>`;
    $('#mClose').addEventListener('click', closeMenu);
    $('#mResume').addEventListener('click', () => { closeMenu(); if (mode === 'pause' && PAUSED) resumeAll(); });
    $('#mHome').addEventListener('click', () => { shutMenu(true); home(); });
    menuLayer.querySelectorAll('.sc:not(.locked)').forEach((b) => b.addEventListener('click', () => { shutMenu(true); RUN.started = RUN.started || Date.now(); go(+b.dataset.i, 0); }));
    setTimeout(() => { const f = $('#mResume'); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function shutMenu(leaving) { menuMode = null; menuLayer.innerHTML = ''; if (pausedByMenu || (leaving && PAUSED)) resumeAll(); pausedByMenu = false; }
  function closeMenu() { const back = menuReturn; shutMenu(); if (back && back.isConnected) back.focus({ preventScroll: true }); }
  $('#menuBtn').addEventListener('click', () => menu('pause'));

  const cPlay = $('#cPlay'), cSeek = $('#cSeek'), cCC = $('#cCC'), cMute = $('#cMute'), cVol = $('#cVol'), pausedPill = $('#paused');
  function paintPlay() {
    cPlay.classList.toggle('paused', PAUSED);
    cPlay.setAttribute('aria-label', PAUSED ? 'Play' : 'Pause');
    pausedPill.classList.toggle('on', PAUSED && !menuMode);
    stage.classList.toggle('is-paused', PAUSED && !menuMode);
  }
  let pressed = null;
  cPlay.addEventListener('pointerdown', () => { pressed = PAUSED; });
  cPlay.addEventListener('click', (e) => { const was = e.detail && pressed != null ? pressed : PAUSED; pressed = null; if (menuMode) return; if (was) { if (PAUSED) resumeAll(); } else if (!PAUSED) pauseAll(); });
  pausedPill.addEventListener('click', () => { if (PAUSED && !menuMode) resumeAll(); });
  $('#cReplay').addEventListener('click', () => { if (menuMode) return; if (PAUSED) resumeAll(); go(RUN.scene, Math.min(RUN.step, scene().steps.length - 1), { noFilm: false, jump: true }); });
  $('#cSkip').addEventListener('click', () => { if (!carryOn()) return; skipped = true; stopVoice(); if (endHold) endHold(); });
  function paintSeek(done) {
    const sc = scene(); if (!sc) return;
    const N = sc.steps.length, k = Math.min(RUN.step, N - 1), reach = RUN.reach[RUN.scene];
    const p = done ? 1 : (k + 0.5) / N, r = done || REVIEW ? 1 : (reach + 1) / N;
    cSeek.style.setProperty('--p', p); cSeek.style.setProperty('--r', r);
    cSeek.querySelector('.ticks').innerHTML = sc.steps.map((s, i) => `<i style="left:${(i / N) * 100}%" class="${i <= reach || REVIEW ? 'seen' : ''}"></i>`).join('');
    cSeek.setAttribute('aria-valuemax', N); cSeek.setAttribute('aria-valuenow', k + 1);
    cSeek.setAttribute('aria-valuetext', `Step ${k + 1} of ${N}: ${sc.steps[k].obj || ACTWORD[sc.steps[k].act]}`);
    $('#cWhere').textContent = done ? 'Scenario complete' : `Step ${k + 1} of ${N}`;
  }
  (() => {
    let dragging = false;
    const stepAt = (clientX) => { const r = cSeek.getBoundingClientRect(), N = scene().steps.length; return Math.max(0, Math.min(N - 1, Math.floor(((clientX - r.left) / r.width) * N))); };
    const tip = cSeek.querySelector('.seek-tip');
    const showTip = (k) => { const s = scene().steps[k]; const ok = k <= seekMax(); tip.textContent = ok ? `Step ${k + 1}: ${s.obj || ACTWORD[s.act]}` : 'Not reached yet'; tip.style.left = ((k + 0.5) / scene().steps.length) * 100 + '%'; tip.classList.add('on'); };
    const jump = (k) => { if (!menuMode && k <= seekMax() && k !== RUN.step) { if (PAUSED) resumeAll(); go(RUN.scene, k, { noFilm: k > 0, jump: true }); } };
    cSeek.addEventListener('pointerdown', (e) => { if (overlays.innerHTML && !overlays.querySelector('.overlay.end')) return; dragging = true; cSeek.classList.add('drag'); const k = stepAt(e.clientX); showTip(k); cSeek.style.setProperty('--p', (Math.min(k, seekMax()) + 0.5) / scene().steps.length); });
    cSeek.addEventListener('pointermove', (e) => { const k = stepAt(e.clientX); showTip(k); if (dragging) cSeek.style.setProperty('--p', (Math.min(k, seekMax()) + 0.5) / scene().steps.length); });
    cSeek.addEventListener('pointerleave', () => { if (!dragging) tip.classList.remove('on'); });
    addEventListener('pointercancel', () => { if (!dragging) return; dragging = false; cSeek.classList.remove('drag'); tip.classList.remove('on'); paintSeek(!!overlays.querySelector('.overlay.end')); });
    addEventListener('pointerup', (e) => { if (!dragging) return; dragging = false; cSeek.classList.remove('drag'); tip.classList.remove('on'); jump(Math.min(stepAt(e.clientX), seekMax())); });
    cSeek.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); jump(Math.max(0, RUN.step - 1)); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); jump(Math.min(seekMax(), RUN.step + 1)); }
      if (e.key === 'Home') { e.preventDefault(); jump(0); }
    });
  })();
  function paintCC() { cCC.setAttribute('aria-pressed', String(RUN.cc)); cCC.setAttribute('aria-label', 'Captions'); }
  cCC.addEventListener('click', () => { RUN.cc = !RUN.cc; paintCC(); if (!RUN.cc) { if (!sayBox.classList.contains('ask')) hideSay(); clearBubbles(); } else if (redraw && !menuMode) redraw(); });
  const SND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
  const SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';
  function paintSnd() { const on = RUN.sound && RUN.vol > 0; cMute.innerHTML = on ? SND_ON : SND_OFF; cMute.setAttribute('aria-label', 'Mute'); cMute.setAttribute('aria-pressed', String(!on)); }
  function applyVol() { if (speaking) speaking.volume = RUN.vol; fxOn.forEach((a) => { a.volume = V(a.__v); }); duck(!!speaking); paintSnd(); }
  cMute.addEventListener('click', () => {
    RUN.sound = !(RUN.sound && RUN.vol > 0); if (RUN.sound && RUN.vol === 0) { RUN.vol = 0.8; cVol.value = 80; }
    if (!RUN.sound) { stopVoice(); stopFx(); if (amb) amb.pause(); if (loopA) loopA.pause(); }
    else if (!PAUSED) { if (amb) amb.play().catch(() => {}); if (loopA) loopA.play().catch(() => {}); }
    applyVol();
  });
  cVol.addEventListener('input', () => { RUN.vol = cVol.value / 100; if (RUN.vol > 0 && !RUN.sound) { RUN.sound = true; if (!PAUSED) { if (amb) amb.play().catch(() => {}); if (loopA) loopA.play().catch(() => {}); } } applyVol(); });
  paintSnd(); paintCC(); paintPlay();
  const rot = $('#rotateOk'); if (rot) rot.addEventListener('click', () => $('#rotate').remove());

  addEventListener('keydown', (e) => {
    const at = document.activeElement || document.body, typing = /INPUT|TEXTAREA|SELECT/.test(at.tagName) || at === cSeek;
    if (menuMode && e.key === 'Tab') {
      const f = [...menuLayer.querySelectorAll('button:not(:disabled)')], i = f.indexOf(at);
      if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); if (menuMode) closeMenu(); else if (!RUN.film && $('#top').style.visibility !== 'hidden') menu('pause'); return; }
    if (menuMode || typing) return;
    if (e.key === ' ' && !/BUTTON|^A$/.test(at.tagName)) { e.preventDefault(); if (!overlays.querySelector('.title')) cPlay.click(); return; }
    if (PAUSED) return;
    if (PANO.interactive && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); setX(PANO.x + (e.key === 'ArrowLeft' ? 300 : -300), 450); return; }
    if (/^[1-5]$/.test(e.key) && at.closest('#dock, .who-group')) {
      const list = [...(dock.classList.contains('on') ? dock.querySelectorAll('.card-btn') : document.querySelectorAll('.who-group .who-btn'))];
      const c = list.find((b) => { const n = b.querySelector('.ic.num'); return n && n.textContent === e.key; }) || (list.some((b) => b.querySelector('.ic.num')) ? null : list[+e.key - 1]); if (c && !c.disabled) { e.preventDefault(); c.focus(); c.click(); }
    }
  });

  const q = new URLSearchParams(location.search);
  window.__actGo = go; window.__actMenu = menu;
  if (q.has('scene')) { RUN.started = Date.now(); const st = +(q.get('step') || 0), si = +q.get('scene') - 1; RUN.reach[si] = st; go(si, st, { noFilm: q.get('film') === '0', jump: true }); }
  else home();
})();
