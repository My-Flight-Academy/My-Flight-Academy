// My Career · sistema de audio (Web Audio API, sin librerías).
// Categorías independientes, cada una con volumen y silencio propios + un volumen general:
//   ambient  → ambiente aeroportuario (bucle)     music → música cinematográfica (bucle)
//   ui       → efectos de interfaz (hover, select, confirm, back, open)
// Autoplay: el AudioContext se activa con el primer gesto del usuario (clic o tecla) y no antes.
// Si falta un archivo, esa categoría queda en silencio y se marca "sin archivo". Los efectos de interfaz
// usan un sonido sintetizado muy suave hasta que coloques los tuyos.
(function () {
  'use strict';
  var MC = window.MyCareer, A = MC.audio = {};
  var P = 'career/assets/audio/';
  var FILES = A.FILES = {
    ambient: P + 'ambient/airport_ambience.mp3',
    music: P + 'music/menu_theme.mp3',
    ui: { hover: P + 'ui/hover.mp3', select: P + 'ui/select.mp3', confirm: P + 'ui/confirm.mp3', back: P + 'ui/back.mp3', open: P + 'ui/open.mp3' }
  };
  var CATS = A.CATS = ['ambient', 'music', 'ui'];
  var st = MC.load(MC.KEY.audio, { master: 0.8, ambient: 0.6, music: 0.5, ui: 0.7, mute: {} });
  if (!st.mute) st.mute = {};
  A.status = { ambient: 'unknown', music: 'unknown', ui: 'unknown' }; // unknown | ok | missing | synth
  A.onchange = null;

  var ctx = null, master = null, cat = {}, loops = {}, buffers = {}, want = {}, fadeIn = {}, lastHover = 0, uiLoaded = false, bound = false;
  function notify() { if (A.onchange) A.onchange(); }
  function level(c) { return st.mute[c] ? 0 : st[c]; }
  function persist() { MC.save(MC.KEY.audio, st); }
  A.get = function () { return st; };

  function ensureCtx() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = level('master'); master.connect(ctx.destination);
    CATS.forEach(function (c) { var g = ctx.createGain(); g.gain.value = level(c); g.connect(master); cat[c] = g; });
    ctx.onstatechange = function () { if (ctx.state === 'running') flush(); };
    return ctx;
  }
  function ramp(param, to, secs) {
    var t = ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(to, t + secs);
  }
  function loop(c) {
    if (loops[c]) return loops[c];
    var el = new Audio(); el.loop = true; el.preload = 'auto'; el.src = FILES[c];
    var fade = ctx.createGain(); fade.gain.value = 0;
    ctx.createMediaElementSource(el).connect(fade); fade.connect(cat[c]);
    el.addEventListener('error', function () { A.status[c] = 'missing'; notify(); });
    el.addEventListener('canplay', function () { A.status[c] = 'ok'; notify(); });
    return (loops[c] = { el: el, fade: fade });
  }
  function flush() {
    if (!ctx || ctx.state !== 'running') return;
    if (!uiLoaded) loadUi();
    CATS.forEach(function (c) {
      if (c === 'ui' || !want[c]) return;
      var l = loop(c);
      if (A.status[c] === 'missing') return;
      var p = l.el.play(); if (p && p.catch) p.catch(function () {});
      ramp(l.fade.gain, 1, fadeIn[c] || 2);
    });
  }

  // Activa el audio con el primer gesto. Llamar una vez al entrar a My Career.
  A.unlock = function () { if (!ensureCtx()) return; if (ctx.state === 'suspended') ctx.resume().then(flush).catch(function () {}); else flush(); };
  A.init = function () {
    if (bound) return; bound = true;
    var once = function () { A.unlock(); };
    A._h = once;
    document.addEventListener('pointerdown', once, true);
    document.addEventListener('keydown', once, true);
    document.addEventListener('visibilitychange', A._vis = function () {
      if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume();
    });
    A.unlock(); // si el navegador ya permite audio (gesto previo, p. ej. el clic de entrada), suena ya
  };
  A.destroy = function () {
    if (!bound) return; bound = false;
    document.removeEventListener('pointerdown', A._h, true); document.removeEventListener('keydown', A._h, true);
    document.removeEventListener('visibilitychange', A._vis);
    CATS.forEach(function (c) { if (c !== 'ui') A.stop(c, 0.5); });
  };

  A.start = function (c, secs) { want[c] = true; if (secs) fadeIn[c] = secs; flush(); };
  A.stop = function (c, secs) {
    want[c] = false; var l = loops[c]; if (!l || !ctx) return; secs = secs == null ? 1 : secs;
    ramp(l.fade.gain, 0, secs);
    setTimeout(function () { if (!want[c]) l.el.pause(); }, secs * 1000 + 80);
  };

  // ── Efectos de interfaz ───────────────────────────────────────────────────
  function loadUi() {
    uiLoaded = true; var names = Object.keys(FILES.ui), left = names.length, any = false;
    names.forEach(function (n) {
      fetch(FILES.ui[n]).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (b) { return ctx.decodeAudioData(b); })
        .then(function (buf) { buffers[n] = buf; any = true; })
        .catch(function () { buffers[n] = false; })
        .then(function () { if (--left === 0) { A.status.ui = any ? 'ok' : 'synth'; notify(); } });
    });
  }
  function tone(f, t, d, v, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(cat.ui); o.start(t); o.stop(t + d + 0.03);
  }
  function whoosh(t, d, v) {
    var n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0);
    for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(3000, t + d);
    g.gain.value = v; s.connect(f); f.connect(g); g.connect(cat.ui); s.start(t);
  }
  var SYN = {
    hover: function (t) { tone(2300, t, 0.03, 0.035); },
    select: function (t) { tone(880, t, 0.06, 0.08); tone(1320, t + 0.045, 0.08, 0.06); },
    confirm: function (t) { tone(660, t, 0.08, 0.08); tone(990, t + 0.07, 0.08, 0.08); tone(1480, t + 0.14, 0.16, 0.07); },
    back: function (t) { tone(700, t, 0.06, 0.07); tone(480, t + 0.05, 0.09, 0.06); },
    open: function (t) { whoosh(t, 0.3, 0.07); }
  };
  A.sfx = function (n) {
    if (!ctx || ctx.state !== 'running' || level('ui') === 0 || level('master') === 0) return;
    if (n === 'hover') { var now = performance.now(); if (now - lastHover < 90) return; lastHover = now; }
    var b = buffers[n];
    if (b) { var s = ctx.createBufferSource(); s.buffer = b; s.connect(cat.ui); s.start(); }
    else if (b === false && SYN[n]) SYN[n](ctx.currentTime);
  };

  // ── Volumen y silencio (cada categoría por separado) ──────────────────────
  function apply(c) {
    if (!ctx) return; var g = c === 'master' ? master : cat[c];
    g.gain.setTargetAtTime(level(c), ctx.currentTime, 0.03);
  }
  A.setVolume = function (c, v) { st[c] = Math.max(0, Math.min(1, v)); persist(); apply(c); };
  A.setMute = function (c, m) { st.mute[c] = !!m; persist(); apply(c); };
})();
