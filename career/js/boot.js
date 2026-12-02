// My Career · arranque. Es lo único de My Career que se carga con la página.
// - Registra la vista 'career' (go('career')) sin modificar app.js.
// - Añade la entrada "My Career" en la pantalla de Inicio.
// - Carga CSS y JS de My Career solo la primera vez que se entra.
// JS clásico (sin módulos). Se carga después de app.js.
(function () {
  'use strict';
  if (typeof V === 'undefined' || typeof window.render !== 'function') {
    console.warn('[career] app.js no está disponible; My Career no se activa.');
    return;
  }
  var MC = window.MyCareer = window.MyCareer || {};
  var BASE = 'career/';
  var FILES = ['js/core.js', 'js/scenes.config.js', 'js/audio.js', 'js/stage.js', 'js/ui.js'];
  var FONT = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;1,600;1,700&display=swap';
  var loading = null;

  function loadCss(href, timeout) {
    return new Promise(function (res) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href;
      l.onload = l.onerror = function () { res(); };
      document.head.appendChild(l);
      if (timeout) setTimeout(res, timeout); // sin conexión: no bloquea la entrada
    });
  }
  function loadJs(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('No se pudo cargar ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ensure() {
    if (MC.ready) return Promise.resolve();
    if (!loading) {
      loading = Promise.all([loadCss(BASE + 'career.css'), loadCss(FONT, 1800)])
        .then(function () {
          return FILES.reduce(function (p, f) { return p.then(function () { return loadJs(BASE + f); }); }, Promise.resolve());
        })
        .then(function () { MC.ready = true; })
        .catch(function (e) { loading = null; throw e; });
    }
    return loading;
  }
  MC.ensure = ensure;
      // ── Mercado laboral y Aerolíneas: se cargan solo la primera vez que se abren (cada archivo, una sola vez) ──
  var once = {};
  function loadOnce(src) { return once[src] || (once[src] = loadJs(src).catch(function (e) { delete once[src]; throw e; })); }
  function loadAll(files) { return files.reduce(function (p, f) { return p.then(function () { return loadOnce(BASE + f); }); }, Promise.resolve()); }
  var cssOnce = {};
  function cssLoad(f) { return cssOnce[f] || (cssOnce[f] = loadCss(BASE + f)); }
  var MK_CORE = ['market/data.js', 'market/core.js', 'market/map.js'], MK_UI = ['market/ui.js', 'market/app.js'], AIR = ['airlines/data.js', 'airlines/catalog.js', 'airlines/core.js', 'airlines/app.js', 'airlines/views2.js'];
  MC.openMarket = function () {
    if (MC.market && MC.market.mount) { MC.market.mount(); return Promise.resolve(); }
    return ensure().then(function () { return cssLoad('market/market.css'); }).then(function () { return loadAll(MK_CORE.concat(MK_UI)); }).then(function () { MC.market.mount(); })
      .catch(function (e) { console.error('[career]', e); alert('No se pudo cargar el Mercado Laboral. Revisa que exista la carpeta career/market.'); });
  };
  MC.openAirlines = function (screen, p) {
    if (MC.airlines && MC.airlines.mount) { MC.airlines.mount(screen, p); return Promise.resolve(); }
    return ensure().then(function () { return cssLoad('airlines/airlines.css'); }).then(function () { return loadAll(MK_CORE.concat(AIR)); }).then(function () { MC.airlines.mount(screen, p); })
      .catch(function (e) { console.error('[career]', e); alert('No se pudo cargar Aerolíneas. Revisa que exista la carpeta career/airlines.'); });
  };

  // ── Vista 'career': el contenido lo monta career/js/ui.js encima de la app ──
  V.career = function () { return ''; };

  // ── Entrada en Inicio (envuelve V.home; no se edita app.js) ───────────────
  var css = '.mc-entry{position:relative;isolation:isolate;overflow:hidden;margin:18px 0 0;padding:26px 28px;border-radius:12px;border:1px solid #233450;' +
    'background:linear-gradient(100deg,#050b16 0%,#0b1a36 46%,#173a6e 78%,#2a5da8 100%);display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}' +
    '.mc-entry::before{content:"";position:absolute;inset:auto 0 0 0;height:2px;background:linear-gradient(90deg,transparent,#2f8cff 40%,#6fb4ff 60%,transparent);opacity:.9}' +
    '.mc-entry::after{content:"";position:absolute;z-index:-1;right:-6%;bottom:-70%;width:60%;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,rgba(111,180,255,.35),transparent)}' +
    '.mc-entry h2{margin:0 0 4px;font:italic 700 clamp(30px,4vw,44px)/1 "Barlow Condensed","Arial Narrow",sans-serif;letter-spacing:.02em}' +
    '.mc-entry p{margin:0;max-width:56ch;color:#c4d3ea}' +
    '.mc-entry-go{display:inline-flex;align-items:center;gap:8px;background:#2f8cff;color:#04101f;border:0;padding:12px 20px;border-radius:5px;font:800 14px Manrope,system-ui,sans-serif;cursor:pointer;transition:background .15s,transform .15s}' +
    '.mc-entry-go:hover{background:#6fb4ff;transform:translateY(-1px)}.mc-entry-go:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '@media(max-width:760px){.mc-entry{padding:22px}}';
  document.head.insertAdjacentHTML('beforeend', '<style id="mc-entry-css">' + css + '</style>');

  var entry = '<section class="mc-entry" aria-label="My Career"><div><h2>My Career</h2>' +
    '<p>Modo carrera de pilotos: primer empleo, aerolíneas, habilitaciones y horas de vuelo en un solo lugar.</p></div>' +
    '<button class="mc-entry-go" onclick="go(\'career\')">Entrar a My Career' +
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></section>';
  var prevHome = V.home;
  V.home = function () {
    var h = prevHome.apply(this, arguments), mark = '<figure class="zh-pilot">', i = h.indexOf(mark);
    return i > -1 ? h.slice(0, i) + entry + h.slice(i) : h + entry;
  };

  // ── Hook de render: monta/desmonta My Career según la vista activa ─────────
  var prevRender = window.render, entering = false;
  window.render = function () {
    var r = prevRender.apply(this, arguments);
    try { sync(); } catch (e) { console.error('[career]', e); }
    return r;
  };
  function sync() {
    var on = typeof view !== 'undefined' && view === 'career';
    if (on) {
      if (MC.ui && MC.ui.mounted) { MC.ui.refresh(); return; }
      if (entering) return;
      entering = true;
      ensure().then(function () {
        entering = false;
        if (typeof view !== 'undefined' && view === 'career') MC.ui.mount();
      }).catch(function (e) {
        entering = false;
        console.error('[career]', e);
        alert('No se pudo cargar My Career. Comprueba que la carpeta "career" está junto a index.html y que usas un servidor local.');
        go('home');
      });
    } else if (MC.ui && MC.ui.mounted) {
      MC.ui.unmount();
    }
  }
})();
