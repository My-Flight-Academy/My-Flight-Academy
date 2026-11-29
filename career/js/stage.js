// My Career · escenario dinámico.
// Capas (de atrás hacia delante): atmósfera provisional → video/foto real (2 búferes con fundido)
// → ajuste de hora → clima → viñeta → grano.
// La atmósfera provisional solo dibuja cielo, horizonte y luces de pista: NUNCA un avión.
(function () {
  'use strict';
  var MC = window.MyCareer, U = MC.util, Stage = MC.stage = { el: null };
  var host = null, bufs = [], cur = 0, token = 0, rotTimer = null, visH = null;
  var info = { media: 'none', scene: null, exact: true, time: 'day', weather: 'clear' };
  var cache = {};
  function noop() {}

  // ── ¿Existe el archivo? (HEAD, con caché). Un servidor que devuelve HTML para rutas inexistentes cuenta como "no".
  function exists(url) {
    if (!cache[url]) {
      cache[url] = fetch(url, { method: 'HEAD', cache: 'no-cache' })
        .then(function (r) { return r.ok && !/text\/html/.test(r.headers.get('content-type') || ''); })
        .catch(function () { return false; });
    }
    return cache[url];
  }
  MC.exists = exists;
  MC.forgetProbes = function () { cache = {}; };
  function avail(s) { return Promise.all([exists(s.photo), exists(s.video)]).then(function (a) { return { photo: a[0], video: a[1] }; }); }

  // Lista de recursos esperados con su estado (para el panel "Escenario → Comprobar recursos").
  MC.checkResources = function () {
    MC.forgetProbes();
    var L = [{ k: 'Introducción · video', url: MC.INTRO.video, need: 'recomendado' }, { k: 'Introducción · foto (póster)', url: MC.INTRO.photo, need: 'recomendado' }];
    MC.scenes.forEach(function (s) {
      var need = s.n === 1 ? 'recomendado' : 'opcional', k = s.airport + ' · ' + MC.TIMES[s.time] + ' ' + s.n;
      L.push({ k: k + ' · video', url: s.video, need: need }); L.push({ k: k + ' · foto', url: s.photo, need: need });
    });
    return Promise.all(L.map(function (r) { return exists(r.url).then(function (ok) { r.ok = ok; return r; }); }));
  };

  // ── Elección de escena según hora, clima y contexto de carrera ────────────
  // Sin empleo: aeropuertos internacionales variados. Con empleo (baseIcao): 70 % base, 20 % relacionados, 10 % otros.
  var RING = { dawn: ['dawn', 'day', 'night', 'dusk'], day: ['day', 'dawn', 'dusk', 'night'], dusk: ['dusk', 'day', 'night', 'dawn'], night: ['night', 'dusk', 'dawn', 'day'] };
  function pools() {
    var c = MC.state.get(), base = [], rel = [], intl = [];
    MC.scenes.forEach(function (s) {
      if (s.pool === 'intl') intl.push(s);
      else if (c.baseIcao && s.icao === c.baseIcao) base.push(s);
      else if (c.relatedIcaos && c.relatedIcaos.indexOf(s.icao) > -1) rel.push(s);
    });
    if (!c.started || !c.baseIcao) return [intl];
    var r = Math.random();
    return r < 0.7 ? [base, rel, intl] : r < 0.9 ? [rel, base, intl] : [intl, base, rel];
  }
  function pick(time, excludeId) {
    var P = pools(), order = RING[time];
    function tryList(list, i) {
      if (i >= list.length) return Promise.resolve(null);
      return avail(list[i]).then(function (av) {
        if (av.photo || av.video) return { scene: list[i], av: av };
        return null; // numeración contigua: si falta el _01, no se buscan los siguientes
      });
    }
    function step(p, o) {
      if (p >= P.length) return Promise.resolve(null);
      if (o >= order.length) return step(p + 1, 0);
      var list = P[p].filter(function (s) { return s.time === order[o] && s.id !== excludeId; });
      return (list.length ? tryList(list, 0) : Promise.resolve(null)).then(function (r) {
        if (r) { r.exact = order[o] === time; return r; }
        return step(p, o + 1);
      });
    }
    return step(0, 0);
  }

  // ── DOM ───────────────────────────────────────────────────────────────────
  // Luces de pista en perspectiva (borde de calle de rodaje azul, eje verde, umbral blanco). Sin siluetas.
  function lights() {
    var VX = 1000, N = 46, s = '';
    function line(ex, ey, cls, rmax) {
      var o = '';
      for (var i = 1; i <= N; i++) {
        var u = Math.pow(i / N, 1.8);
        o += '<circle class="' + cls + '" cx="' + (VX + (ex - VX) * u).toFixed(1) + '" cy="' + (ey * u).toFixed(1) + '" r="' + (0.9 + u * rmax).toFixed(2) + '" style="--i:' + i + '"/>';
      }
      return o;
    }
    s += line(-250, 430, 'l-b', 6.5) + line(2250, 430, 'l-b', 6.5) + line(1000, 430, 'l-g', 5.5);
    for (var k = 0; k < 14; k++) s += '<circle class="l-w" cx="' + (760 + k * 38) + '" cy="' + (5 + (k % 2)) + '" r="1.3"/>';
    return s;
  }
  function build() {
    return '<div class="mc-stage" data-time="day" data-weather="clear" data-media="none" data-match="1" data-q="mid">' +
      '<div class="mc-atmos"><div class="mc-sun"></div><svg class="mc-lights" viewBox="0 0 1600 342" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + lights() + '</svg></div>' +
      '<div class="mc-buf"></div><div class="mc-buf"></div><div class="mc-grade"></div>' +
      '<div class="mc-wx" aria-hidden="true"><i class="mc-cl c1"></i><i class="mc-cl c2"></i><i class="mc-cl c3"></i><i class="mc-rain r1"></i><i class="mc-rain r2"></i><i class="mc-fog"></i></div>' +
      '<div class="mc-vig"></div><div class="mc-grain"></div></div>';
  }
  function noiseTile() {
    try {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d'), d = x.createImageData(128, 128);
      for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); return c.toDataURL('image/png');
    } catch (e) { return ''; }
  }
  function rainTile() {
    var L = '', i, x, y;
    for (i = 0; i < 24; i++) { x = 6 + Math.random() * 244; y = 4 + Math.random() * 224; L += '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (x - 3).toFixed(1) + '" y2="' + (y + 24).toFixed(1) + '"/>'; }
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><g stroke='rgba(205,225,255,.55)' stroke-width='1.2' stroke-linecap='round'>" + L + '</g></svg>';
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
  }
  function clearBuf(b) {
    [].forEach.call(b.querySelectorAll('video'), function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} });
    b.innerHTML = '';
  }
  function once(el, ev, ms) {
    return new Promise(function (res) {
      var done = false;
      function fin(v) { if (!done) { done = true; res(v); } }
      el.addEventListener(ev, function () { fin(true); }, { once: true });
      el.addEventListener('error', function () { fin(false); }, { once: true });
      setTimeout(function () { fin(false); }, ms);
    });
  }
  function activeVideo() { var b = bufs[cur]; return b && b.querySelector('video'); }

  // ── Mostrar una escena (fundido cruzado entre los dos búferes) ────────────
  function none() {
    clearBuf(bufs[0]); clearBuf(bufs[1]); bufs[0].classList.remove('is-on'); bufs[1].classList.remove('is-on');
    info.media = 'none'; info.scene = null; Stage.el.dataset.media = 'none';
  }
    function kick(v) {
    if (!v) return;
    var go = function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(noop); } };
    go();
    v.addEventListener('loadeddata', go, { once: true });
    v.addEventListener('canplay', go, { once: true });
    setTimeout(go, 700); setTimeout(go, 1800);
  }
  Stage.resume = function () { var v = activeVideo(); if (v && v.paused) { var p = v.play(); if (p && p.catch) p.catch(noop); } };
  function show(pk, my) {
    if (!pk) { none(); return Promise.resolve(); }
    var q = U.quality(), rm = U.reducedMotion() && MC.settings.get().quality === 'auto', next = 1 - cur, buf = bufs[next];
    var play = pk.av.video && q !== 'low' && !rm, frame = pk.av.video && !play && !pk.av.photo;
    var img = null, vid = null, ready = Promise.resolve(true);
    clearBuf(buf);
    if (pk.av.photo) {
      img = new Image(); img.className = 'mc-img' + (play ? '' : ' kb'); img.alt = ''; img.decoding = 'async'; img.src = pk.scene.photo;
      buf.appendChild(img); ready = once(img, 'load', 3000);
    }
    if (play || frame) {
      vid = document.createElement('video'); vid.className = 'mc-vid'; vid.muted = vid.defaultMuted = true; vid.loop = true; vid.playsInline = true;
      vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); if (play) vid.setAttribute('autoplay', '');
      vid.setAttribute('aria-hidden', 'true'); vid.disablePictureInPicture = true; vid.preload = play ? 'auto' : 'metadata'; vid.src = pk.scene.video;
      buf.appendChild(vid);
      var vr = once(vid, play ? 'canplay' : 'loadeddata', 4000);
      ready = img ? vr.then(function () { return true; }) : vr;
      if (play) kick(vid);
      if (frame) vid.addEventListener('loadeddata', function () { try { vid.currentTime = 0.1; } catch (e) {} }, { once: true });
    }
    return ready.then(function (ok) {
      if (my !== token) { clearBuf(buf); return; }
      if (!ok && !img) { none(); return; }
      var old = bufs[cur];
      buf.classList.add('is-on'); old.classList.remove('is-on'); cur = next;
      setTimeout(function () { if (!old.classList.contains('is-on')) clearBuf(old); }, 1600);
      info.media = 'on'; info.scene = pk.scene; info.exact = pk.exact;
      Stage.el.dataset.media = 'on'; Stage.el.dataset.match = pk.exact ? '1' : '0';
    });
  }

  function effTime() { var t = MC.settings.get().time; return t === 'auto' ? U.timeOfDay() : t; }
  function conditions() {
    info.time = effTime(); info.weather = MC.settings.get().weather;
    Stage.el.dataset.time = info.time; Stage.el.dataset.weather = info.weather; Stage.el.dataset.q = U.quality();
  }
  function changed() { if (MC.ui && MC.ui.sceneChanged) MC.ui.sceneChanged(); }
  function schedule() {
    clearTimeout(rotTimer);
    if (U.quality() !== 'high' || !MC.settings.get().rotate) return;
    rotTimer = setTimeout(function () { Stage.refresh(info.scene && info.scene.id, true); }, 75000);
  }

  // ── API ───────────────────────────────────────────────────────────────────
  Stage.info = function () { return info; };
  Stage.mount = function (h) {
    host = h; h.innerHTML = build(); Stage.el = h.firstChild; bufs = [].slice.call(h.querySelectorAll('.mc-buf')); cur = 0;
    if (U.quality() !== 'low') Stage.el.style.setProperty('--mc-rain-tile', rainTile());
    if (U.quality() === 'high') { var n = noiseTile(); if (n) Stage.el.style.setProperty('--mc-noise', 'url(' + n + ')'); }
    visH = function () { var v = activeVideo(); if (!v) return; if (document.hidden) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(noop); } };
    document.addEventListener('visibilitychange', visH);
    return Stage.refresh();
  };
  // excludeId: no repetir esa escena · rotating: si no hay otra escena disponible, conservar la actual.
  Stage.refresh = function (excludeId, rotating) {
    if (!Stage.el) return Promise.resolve();
    var my = ++token; conditions();
    return pick(info.time, excludeId).then(function (pk) {
      if (my !== token) return;
      if (!pk && rotating) return;
      return show(pk, my);
    }).then(function () { if (my === token) { schedule(); changed(); } });
  };
  // Solo cambia el clima: son capas encima, no hace falta recargar el video.
  Stage.setCondition = function () { conditions(); };
  Stage.unmount = function () {
    token++; clearTimeout(rotTimer); document.removeEventListener('visibilitychange', visH);
    bufs.forEach(clearBuf); if (host) host.innerHTML = ''; Stage.el = null; host = null; bufs = [];
  };
})();
