window.ACT_SOUND = (() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, opened = false, tapAt = -1e9;
  const running = () => !!ctx && ctx.state === 'running';
  const waiters = new Set();
  const onHold = [], onBack = [];
  const tell = (list) => list.forEach((f) => f());

  function context() {
    if (ctx && ctx.state === 'closed') ctx = null;
    if (ctx || !AC) return ctx;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {  }
    try { ctx = new AC(); } catch (e) { return null; }
    const mine = ctx;
    ctx.onstatechange = () => {
      if (ctx !== mine) return;
      if (running()) { opened = true; [...waiters].forEach((f) => f(true)); waiters.clear(); if (!document.hidden) tell(onBack); }
      else if (opened) tell(onHold);
    };
    return ctx;
  }
  function wake() {
    const c = context();
    if (!c || c.state === 'running') return;
    try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {  }
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach((k) => addEventListener(k, () => { tapAt = performance.now(); wake(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { tell(onHold); return; }
    if (!opened) { tell(onBack); return; }
    if (!running()) { wake(); return; }
    const was = ctx.currentTime;
    setTimeout(() => { if (running() && ctx.currentTime === was) ctx.suspend().then(wake, wake); else if (running()) tell(onBack); }, 250);
  });
  addEventListener('pageshow', () => { if (opened) wake(); });
  function open(ms, clip) {
    if (running()) return Promise.resolve(true);
    wake();
    return new Promise((res) => {
      const f = (ok) => { waiters.delete(f); res(ok); };
      waiters.add(f); clip._giveUp = () => f(false);
      if (isFinite(ms)) setTimeout(() => f(running()), ms);
    });
  }

  const files = new Map(), decoded = new Map(), KEEP = 16;
  const fromBase64 = (s) => { const b = atob(s.slice(s.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  let packP = null;
  const pack = () => packP || (packP = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'assets/audio-pack.js';
    const no = () => { packP = null; s.remove(); rej(new Error('no pack')); }, t = setTimeout(no, 30000);
    s.onload = () => { clearTimeout(t); if (window.ACT_PACK) res(window.ACT_PACK); else no(); };
    s.onerror = () => { clearTimeout(t); no(); };
    document.head.appendChild(s);
  }));
  const fromPack = (k, src) => { if (!k[src]) throw new Error('not in pack'); return fromBase64(k[src]); };
  function get(src) {
    const c = window.AbortController ? new AbortController() : null; let slow = false;
    const got = fetch(src, c ? { signal: c.signal } : {}).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
    return inTime(got, 10000, () => { slow = true; if (c) c.abort(); }).catch((e) => { if (slow) throw e; return pack().then((k) => fromPack(k, src)); });
  }
  const inTime = (p, ms, late) => new Promise((res, rej) => { const t = setTimeout(() => { if (late) late(); rej(new Error('too slow')); }, ms); p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });
  function file(src) {
    if (src.startsWith('data:')) return Promise.resolve().then(() => fromBase64(src));
    if (files.has(src)) return files.get(src);
    const p = window.ACT_PACK ? Promise.resolve().then(() => fromPack(window.ACT_PACK, src)) : get(src);
    files.set(src, p);
    p.catch(() => { if (files.get(src) === p) files.delete(src); });
    return p;
  }
  function load(src) {
    if (decoded.has(src)) { const p = decoded.get(src); decoded.delete(src); decoded.set(src, p); return p; }
    const p = file(src).then((buf) => inTime(new Promise((res, rej) => {
      const c = context(); if (!c) { rej(new Error('no audio')); return; }
      const q = c.decodeAudioData(buf.slice(0), res, rej); if (q && q.catch) q.catch(rej);
    }), 8000));
    decoded.set(src, p);
    p.catch(() => { if (decoded.get(src) === p) decoded.delete(src); files.delete(src); });
    if (decoded.size > KEEP) decoded.delete(decoded.keys().next().value);
    return p;
  }
  let queue = [], busy = 0;
  function preload(list) {
    queue = list.filter((s) => s && !s.startsWith('data:') && !files.has(s));
    const next = () => { while (busy < 3 && queue.length) { busy++; const done = () => { busy--; next(); }; file(queue.shift()).then(done, done); } };
    next();
  }

  class Clip {
    constructor(src) { this.src = src; this.loop = false; this.duration = NaN; this.late = Infinity; this.onloadedmetadata = null; this.onended = null; this._vol = 1; this._pos = 0; this._run = 0; this._on = false; this._node = null; }
    get volume() { return this._vol; }
    set volume(v) { this._vol = v; if (this._node) this._gain.gain.setTargetAtTime(v, ctx.currentTime, 0.03); }
    get currentTime() { if (!this._node) return this._pos; const t = ctx.currentTime - this._t0; return this.loop ? t % this.duration : Math.min(t, this.duration); }
    get sounding() { return !!this._node; }
    get active() { return this._on; }
    get left() { return this._node ? Math.max(0, this.duration - this.currentTime) : 3; }
    async play() {
      if (this._on) return;
      this._on = true; const run = ++this._run, asked = performance.now();
      try {
        const ms = this.loop ? Infinity : asked - tapAt < 5000 ? 3000 : 700;
        let [buf, ok] = await Promise.all([load(this.src), open(ms, this)]);
        if (run !== this._run) return;
        ok = ok || running();
        if (!isFinite(this.duration)) { this.duration = buf.duration; if (this.onloadedmetadata) this.onloadedmetadata(); }
        if (!ok) throw new Error('the channel is shut until the next tap');
        if (performance.now() - asked > this.late) { this._on = false; if (this.onended) this.onended(); return; }
        this._begin(buf);
      } catch (e) { if (run === this._run) { this._on = false; throw e; } }
    }
    _begin(buf) {
      const n = ctx.createBufferSource(), g = ctx.createGain();
      n.buffer = buf; n.loop = this.loop; g.gain.value = this._vol; n.connect(g); g.connect(ctx.destination);
      n.onended = () => { if (this._node !== n) return; this._node = null; this._on = false; this._pos = 0; g.disconnect(); if (this.onended) this.onended(); };
      this._node = n; this._gain = g; this._t0 = ctx.currentTime - this._pos;
      n.start(0, this._pos);
    }
    pause() {
      this._run++; this._on = false; if (this._giveUp) { this._giveUp(); this._giveUp = null; }
      const n = this._node; if (!n) return;
      this._pos = this.currentTime; this._node = null; const g = this._gain; n.onended = () => { n.disconnect(); g.disconnect(); };
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
      try { n.stop(ctx.currentTime + 0.05); } catch (e) {  }
    }
  }
  return { Clip, preload, context, running, opened: () => opened, onHold: (f) => onHold.push(f), onBack: (f) => onBack.push(f) };
})();
