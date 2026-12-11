/* ============================================================
   For Shraddha — Thank You Card
   app.js  ·  navigation, gallery, motion, sound
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- helpers ---------------- */
  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- elements ---------------- */
  const pages       = $$('.page');
  const btnNext     = $('#btn-next');
  const btnBack     = $('#btn-back');
  const stepsWrap   = $('#steps');
  const hudLabel    = $('#hud-label');
  const hudCurrent  = $('#hud-current');
  const hudTotal    = $('#hud-total');
  const hudFill     = $('#hud-fill');
  const hintBar     = $('#hint-bar');

  let current = 0;
  let visited = new Set([0]);

  /* ============================================================
     PROGRESS STEPS
     ============================================================ */
  function buildSteps() {
    if (!stepsWrap) return;
    stepsWrap.innerHTML = '';
    pages.forEach((page, i) => {
      const dot = document.createElement('button');
      dot.className = 'step';
      dot.type = 'button';
      dot.title = page.dataset.label || ('Step ' + (i + 1));
      dot.setAttribute('aria-label', 'Go to ' + (page.dataset.label || 'step ' + (i + 1)));
      dot.addEventListener('click', () => goTo(i));
      stepsWrap.appendChild(dot);
    });
    hudTotal.textContent = pages.length;
  }

  function paintSteps() {
    const dots = $$('.step', stepsWrap);
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-current', i === current);
      dot.classList.toggle('is-done', visited.has(i) && i !== current);
    });
    hudFill.style.width = ((current + 1) / pages.length * 100).toFixed(2) + '%';
    hudCurrent.textContent = current + 1;
    hudLabel.textContent = pages[current].dataset.label || '';
  }

  /* ============================================================
     REVEAL DELAYS
     ============================================================ */
  function paintReveals(page) {
    $$('.reveal', page).forEach((el) => {
      const d = el.dataset.delay || 0;
      el.style.setProperty('--d', d + 'ms');
    });
  }
  pages.forEach(paintReveals);

  /* ============================================================
     NAVIGATION
     ============================================================ */
  function goTo(index, opts) {
    const dir = (opts && opts.dir) || (index > current ? 1 : -1);
    index = clamp(index, 0, pages.length - 1);
    if (index === current && !(opts && opts.force)) return;

    const outgoing = pages[current];
    const incoming = pages[index];

    // prepare incoming position
    incoming.style.setProperty('--enter-y', dir > 0 ? '26px' : '-26px');

    // send the outgoing page off in the travel direction
    outgoing.style.setProperty('--enter-y', dir > 0 ? '-26px' : '26px');
    outgoing.classList.remove('is-active');

    // bring the new one in
    incoming.classList.add('is-active');

    current = index;
    visited.add(index);

    incoming.scrollTop = 0;
    paintSteps();
    updateButtons();
    onEnter(index);

    chime();
  }

  function next() {
    if (current >= pages.length - 1) { restart(); return; }
    goTo(current + 1, { dir: 1 });
  }
  function back() {
    if (current <= 0) return;
    goTo(current - 1, { dir: -1 });
  }
  function restart() {
    goTo(0, { dir: -1, force: true });
    resetInteractive();
  }

  function updateButtons() {
    btnBack.disabled = current === 0;
    const last = current === pages.length - 1;
    btnNext.classList.toggle('is-final', last);
    btnNext.querySelector('span').textContent = last ? 'Start again' : 'Next';
    btnNext.querySelector('.nav-btn__arrow').textContent = last ? '↺' : '→';
  }

  function hideHint() {
    if (!hintBar || hintBar.classList.contains('is-hidden')) return;
    hintBar.classList.add('is-hidden');
  }

  /* ---------------- wiring ---------------- */
  btnNext.addEventListener('click', next);
  btnBack.addEventListener('click', back);

  $$('[data-next]').forEach((b) => b.addEventListener('click', next));

  const replayBtn = $('#replay');
  if (replayBtn) replayBtn.addEventListener('click', restart);
  const replayTop = $('#replay-btn');
  if (replayTop) replayTop.addEventListener('click', restart);

  /* ---------------- keyboard ---------------- */
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('is-open')) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;

    switch (e.key) {
      case 'ArrowRight': case 'PageDown': e.preventDefault(); next(); break;
      case 'ArrowLeft':  case 'PageUp':   e.preventDefault(); back(); break;
      case 'Home': e.preventDefault(); goTo(0, { dir: -1 }); break;
      case 'End':  e.preventDefault(); goTo(pages.length - 1, { dir: 1 }); break;
      case 'Enter': case ' ':
        if (e.target === document.body) { e.preventDefault(); next(); }
        break;
      default: break;
    }
  });

  /* ---------------- touch swipe ---------------- */
  let touchX = null, touchY = null, touchStart = 0;
  document.addEventListener('touchstart', (e) => {
    if (lightbox.classList.contains('is-open')) return;
    const t = e.changedTouches[0];
    touchX = t.clientX; touchY = t.clientY; touchStart = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchX;
    const dy = t.clientY - touchY;
    const dt = Date.now() - touchStart;
    touchX = null;
    if (dt > 700) return;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next(); else back();
    }
  }, { passive: true });

  /* ============================================================
     ENVELOPE
     ============================================================ */
  const envelope = $('#envelope');
  const seal = $('#seal');
  function openEnvelope() {
    if (!envelope) return;
    envelope.classList.add('is-open');
    setTimeout(() => {
      if (current === 0) goTo(1, { dir: 1 });
    }, 1150);
  }
  if (envelope) {
    envelope.addEventListener('click', openEnvelope);
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
    });
  }
  const envAlt = $('#open-envelope-alt');
  if (envAlt) envAlt.addEventListener('click', openEnvelope);
  if (seal) seal.addEventListener('click', (e) => { e.stopPropagation(); openEnvelope(); });

  /* ============================================================
     COUNTERS (chapter one stats)
     ============================================================ */
  function runCounters(page) {
    $$('[data-count]', page).forEach((el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      if (reducedMotion) { el.textContent = target; return; }
      const dur = 1200;
      const start = performance.now();
      function tick(now) {
        const p = clamp((now - start) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ============================================================
     KINDNESS CARDS (flip)
     ============================================================ */
  $$('.tcard').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
      chime(660, 0.05);
    });
  });

  /* ============================================================
     COMPLIMENT DECK
     ============================================================ */
  const ccards = $$('[data-ccard]');
  const ccCurrent = $('#cc-current');
  const ccTotal = $('#cc-total');
  let ccIndex = 0;

  function paintCompliments() {
    ccards.forEach((c, i) => c.classList.toggle('is-front', i === ccIndex));
    if (ccCurrent) ccCurrent.textContent = ccIndex + 1;
    if (ccTotal) ccTotal.textContent = ccards.length;
  }
  function ccGo(i) {
    ccIndex = (i + ccards.length) % ccards.length;
    paintCompliments();
    chime(520, 0.04);
  }
  ccards.forEach((c, i) => c.addEventListener('click', () => ccGo(i + 1)));
  const ccPrev = $('#cc-prev');
  const ccNext = $('#cc-next');
  if (ccPrev) ccPrev.addEventListener('click', () => ccGo(ccIndex - 1));
  if (ccNext) ccNext.addEventListener('click', () => ccGo(ccIndex + 1));

  /* ============================================================
     NOTES
     ============================================================ */
  $$('.note').forEach((note, i) => {
    note.style.setProperty('--tilt', ((i % 3) - 1) * 1.1 + 'deg');
    const paper = $('.note__paper', note);
    const teaser = paper.textContent;
    paper.textContent = teaser;
    note.addEventListener('click', () => {
      const open = note.classList.toggle('is-open');
      paper.textContent = open ? (note.dataset.note || teaser) : teaser;
      chime(open ? 700 : 430, 0.05);
    });
  });

  /* ============================================================
     LIGHTBOX
     ============================================================ */
  const lightbox = $('#lightbox');
  const lbImg = $('#lightbox-img');
  const lbCap = $('#lightbox-caption');
  const shots = $$('.shot');
  let lbIndex = 0;

  function shotSrc(i) { return 'assets/photos/photo-' + (i + 1) + '.jpg'; }
  function shotCaption(i) {
    const fig = shots[i];
    const cap = fig ? fig.querySelector('figcaption') : null;
    return cap ? cap.textContent : '';
  }

  function openLightbox(i) {
    lbIndex = clamp(i, 0, shots.length - 1);
    lbImg.src = shotSrc(lbIndex);
    lbImg.alt = shotCaption(lbIndex);
    lbCap.textContent = shotCaption(lbIndex);
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    chime(600, 0.05);
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { if (!lightbox.classList.contains('is-open')) lightbox.hidden = true; }, 350);
  }
  function lbGo(step) {
    lbIndex = (lbIndex + step + shots.length) % shots.length;
    lbImg.src = shotSrc(lbIndex);
    lbImg.alt = shotCaption(lbIndex);
    lbCap.textContent = shotCaption(lbIndex);
  }

  shots.forEach((fig, i) => {
    fig.addEventListener('click', () => openLightbox(i));
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
    });
  });

  $('#lightbox-close').addEventListener('click', closeLightbox);
  $('#lightbox-prev').addEventListener('click', () => lbGo(-1));
  $('#lightbox-next').addEventListener('click', () => lbGo(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lbGo(-1);
    if (e.key === 'ArrowRight') lbGo(1);
  });

  /* ============================================================
     SOUND (WebAudio — no external files, works offline)
     ============================================================ */
  const soundBtn = $('#sound-toggle');
  let audioCtx = null;
  let soundOn = false;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function chime(freq, vol) {
    if (!soundOn) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol || 0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq || 660, now);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 1.2);

    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime((freq || 660) * 1.5, now + 0.04);
    g2.gain.setValueAtTime(0.0001, now + 0.04);
    g2.gain.exponentialRampToValueAtTime((vol || 0.06) * 0.4, now + 0.08);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc2.connect(g2); g2.connect(ctx.destination);
    osc2.start(now + 0.04);
    osc2.stop(now + 1.0);
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
      if (soundOn) chime(740, 0.07);
    });
  }

  /* ============================================================
     PETALS (background canvas)
     ============================================================ */
  (function petals() {
    const canvas = $('#petal-canvas');
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    const COLORS = ['rgba(231,159,180,', 'rgba(233,193,132,', 'rgba(255,214,224,', 'rgba(180,90,120,'];
    let flakes = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(clamp(w / 46, 14, 40));
      flakes = [];
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 3 + Math.random() * 6,
          sp: 0.25 + Math.random() * 0.65,
          drift: (Math.random() - 0.5) * 0.5,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.02,
          sway: Math.random() * Math.PI * 2,
          a: 0.25 + Math.random() * 0.5,
          c: COLORS[Math.floor(Math.random() * COLORS.length)]
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.sp;
        f.sway += 0.012;
        f.x += Math.sin(f.sway) * 0.5 + f.drift * 0.15;
        f.rot += f.vr;
        if (f.y > h + 20) { f.y = -20; f.x = Math.random() * w; }
        if (f.x < -20) f.x = w + 20;
        if (f.x > w + 20) f.x = -20;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, f.r, f.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fillStyle = f.c + f.a + ')';
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
  })();

  /* ============================================================
     CONFETTI / HEART BURST (final page)
     ============================================================ */
  function burst() {
    if (reducedMotion) return;
    const layer = document.createElement('div');
    layer.className = 'burst';
    const glyphs = ['❤', '✦', '❦', '✿', '♥'];
    const colors = ['#e79fb4', '#e9c184', '#ffd7e2', '#fff3e9', '#c9738c'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('span');
      p.className = 'burst__p';
      p.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      p.style.color = colors[Math.floor(Math.random() * colors.length)];
      p.style.left = (8 + Math.random() * 84) + '%';
      p.style.fontSize = (12 + Math.random() * 18) + 'px';
      p.style.setProperty('--dx', (Math.random() - 0.5) * 220 + 'px');
      p.style.setProperty('--dy', (-160 - Math.random() * 320) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 3600);
  }

  /* ============================================================
     PAGE ENTER HOOKS
     ============================================================ */
  function onEnter(i) {
    const page = pages[i];
    if (!page) return;
    if (hintBar) hintBar.classList.toggle('is-hidden', i < 1 || i > 2);
    if (page.id === 'page-hello') runCounters(page);
    if (page.id === 'page-finale') setTimeout(burst, 260);
    if (page.id === 'page-welcome') {
      const env = $('#envelope');
      if (env) env.classList.remove('is-open');
    }
  }

  function resetInteractive() {
    $$('.tcard').forEach((c) => c.classList.remove('is-flipped'));
    $$('.note').forEach((n) => {
      n.classList.remove('is-open');
      const paper = $('.note__paper', n);
      if (paper && n.dataset.note) paper.textContent = paper.dataset.teaser || paper.textContent;
    });
    ccIndex = 0;
    paintCompliments();
  }

  /* ============================================================
     BOOT
     ============================================================ */
  buildSteps();
  paintSteps();
  paintCompliments();
  updateButtons();
  pages[0].classList.add('is-active');
  onEnter(0);

  // keep teasers for the notes so they can be restored on reset
  $$('.note').forEach((n) => {
    const paper = $('.note__paper', n);
    if (paper) n.dataset.teaser = paper.textContent;
  });
})();
