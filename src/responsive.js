(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage');
  if (!stage) return;
  const framed = window.parent !== window;
  document.documentElement.classList.add(framed ? 'framed' : 'solo');

  const rw = document.createElement('div'); rw.id = 'rw'; rw.className = 'rw';
  rw.innerHTML = '<div id="rL"><div id="rPic"></div><div id="rBar"></div></div>'
    + '<div id="rR"><div id="rHead"></div><div id="rPanel"><div id="rIn"></div></div></div><div id="rOver"></div>';
  stage.parentNode.insertBefore(rw, stage);
  const pic = $('#rPic'), panel = $('#rPanel'), inner = $('#rIn');
  pic.appendChild(stage);

  const ORIG = [...stage.children];
  const PLACE = [
    ['#top', '#rHead'],
    ['#obj', '#rIn'], ['#say', '#rIn'], ['#bubbles', '#rIn'], ['#toast', '#rIn'], ['#dock', '#rIn'], ['#next', '#rIn'],
    ['#paused', '#rPic'],
    ['#ctrl', '#rBar'],
    ['#overlays', '#rOver'], ['#menuLayer', '#rOver'],
  ].map(([a, b]) => [$(a), $(b)]).filter(([a, b]) => a && b);
  const nextBtn = $('#next');
  const keepWhoByNext = () => document.querySelectorAll('.who-group').forEach((g) => nextBtn.parentNode.insertBefore(g, nextBtn));
  function barTo(m) { const bar = $('#rBar'); if (m === 'side') $('#rL').appendChild(bar); else rw.insertBefore(bar, $('#rOver')); }
  function toNarrow() { PLACE.forEach(([n, host]) => host.appendChild(n)); keepWhoByNext(); }
  function toWide() {
    PLACE.forEach(([n]) => {
      const after = ORIG.slice(ORIG.indexOf(n) + 1).find((x) => x.parentNode === stage);
      stage.insertBefore(n, after || null);
    });
    keepWhoByNext();
  }

  const sync = () => ['film', 'noplayer', 'is-paused'].forEach((c) => rw.classList.toggle('s-' + c, stage.classList.contains(c)));
  new MutationObserver(sync).observe(stage, { attributes: true, attributeFilter: ['class'] }); sync();

  function sideways() {
    const sw = screen.width || 0, sh = screen.height || 0;
    if (Math.min(sw, sh) >= 600) return false;
    const t = screen.orientation && screen.orientation.type;
    if (t) return t.indexOf('landscape') === 0;
    if (typeof window.orientation === 'number') return Math.abs(window.orientation) === 90;
    return sw > sh;
  }

  const small = document.createElement('div'); small.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.body.appendChild(small);
  const screenH = () => Math.min(small.offsetHeight || innerHeight, innerHeight);

  const S_MIN = 0.7;
  const FORCE = (/[?&]layout=(wide|stack|side)\b/.exec(location.search) || [])[1];
  let mode = null, lastW = 0;
  function resetGrowth() { inner.style.minHeight = ''; rw.style.minHeight = ''; }
  window.ACT_FIT = function () {
    const W = document.documentElement.clientWidth || innerWidth;
    const capH = framed ? Math.max(380, (screen.availHeight || 900) - 190) : innerHeight;
    const sWide = Math.min(W / 1280, capH / 720);
    const want = FORCE || (sWide >= S_MIN ? 'wide' : ((sideways() && W >= 560) || (!framed && W >= 640 && W / innerHeight > 1.5) ? 'side' : 'stack'));
    if (want !== mode) {
      const was = mode; mode = want;
      rw.classList.remove('wide', 'narrow', 'stack', 'side');
      rw.classList.add(want); if (want !== 'wide') rw.classList.add('narrow');
      if (want === 'wide') { if (was) toWide(); } else if (was === 'wide' || was === null) toNarrow();
      barTo(want); resetGrowth();
    }
    if (W !== lastW) { lastW = W; resetGrowth(); }
    let s;
    if (mode === 'wide') {
      s = sWide;
      const w = Math.round(1280 * s);
      pic.style.width = w + 'px'; pic.style.marginLeft = Math.floor((W - w) / 2) + 'px';
    } else {
      pic.style.width = ''; pic.style.marginLeft = '';
      s = pic.clientWidth / 1280;
      rw.style.setProperty('--k', Math.max(1, Math.min(2.4, 0.64 / s)).toFixed(3));
    }
    pic.style.height = Math.round(720 * s) + 'px';
    stage.style.left = '0px'; stage.style.top = '0px';
    stage.style.transform = `scale(${s})`; stage.dataset.s = s;
    fitOver();
    return true;
  };

  window.ACT_KEEP_ASK = () => mode !== 'wide';

  if (window.ResizeObserver) {
    const grow = () => {
      if (mode === 'wide') return;
      const now = parseFloat(inner.style.minHeight) || 0; let h = inner.offsetHeight;
      if (!framed) h = Math.min(h, screenH() - (rw.scrollHeight - h));
      if (h > now + 0.5) inner.style.minHeight = h + 'px';
    };
    new ResizeObserver(() => requestAnimationFrame(grow)).observe(inner);
    if (!framed) new ResizeObserver(() => requestAnimationFrame(() => document.documentElement.classList.toggle('tall', mode !== 'wide' && rw.offsetHeight > screenH() + 1))).observe(rw);
  }

  function needOf(ov) {
    const cs = getComputedStyle(ov), gap = parseFloat(cs.rowGap) || 0, col = cs.flexDirection.indexOf('column') === 0;
    const kids = [...ov.children].filter((c) => { const p = getComputedStyle(c).position; return p !== 'absolute' && p !== 'fixed' && c.offsetParent !== null; });
    const hs = kids.map((c) => c.offsetHeight);
    const body = col ? hs.reduce((a, h) => a + h, 0) + gap * Math.max(0, kids.length - 1) : Math.max(0, ...hs);
    return parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + body - 4;
  }
  function fitOver() {
    if (mode === 'wide') { rw.style.minHeight = ''; return; }
    let need = 0;
    rw.querySelectorAll('#rOver .overlay').forEach((ov) => { need = Math.max(need, needOf(ov)); });
    if (need > rw.offsetHeight + 1) rw.style.minHeight = Math.ceil(need) + 'px';
  }
  const overLater = () => { requestAnimationFrame(fitOver); setTimeout(fitOver, 450); };
  ['#overlays', '#menuLayer'].forEach((id) => { const n = $(id); if (n) new MutationObserver(overLater).observe(n, { childList: true, subtree: true }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (window.ACT_FIT) window.ACT_FIT(); });
})();
