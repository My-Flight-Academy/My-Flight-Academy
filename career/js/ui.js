// My Career · interfaz: introducción, menú principal, barra lateral, paneles y controles.
// Se monta encima de la app (position:fixed) cuando la vista activa es 'career' y se desmonta al salir.
(function () {
  'use strict';
  var MC = window.MyCareer, U = MC.util, Stage = MC.stage, Au = MC.audio, esc = U.esc;
  var UI = MC.ui = { mounted: false };
  var root = null, phase = '', timers = [], toastT = null, lastHover = null, handlers = {}, introMs = 0;

  // ── Iconos (trazo lineal, mismo estilo que el resto de la app) ────────────
  var IC = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    award: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    file: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    vol: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    volx: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    sliders: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    chevl: '<path d="m15 18-6-6 6-6"/>', chevr: '<path d="m9 18 6-6-6-6"/>', menu: '<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>',
    skip: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    sunrise: '<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    sunset: '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    rain: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
    fog: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7"/><path d="M17 21H9"/>',
    wave: '<path d="M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    click: '<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
  };
  var ico = function (n, c) { return '<svg class="mc-ic' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };

  var NAV = [['home', 'Inicio', 'home'], ['career', 'Mi carrera', 'route'], ['airlines', 'Aerolíneas', 'plane'], ['jobs', 'Mercado laboral', 'briefcase'],
    ['ratings', 'Habilitaciones', 'award'], ['calendar', 'Calendario', 'calendar'], ['crew', 'Tripulación', 'users'], ['finance', 'Finanzas', 'wallet'],
    ['contracts', 'Contratos', 'file'], ['alerts', 'Notificaciones', 'bell']];
  var TIME_IC = { auto: 'clock', dawn: 'sunrise', day: 'sun', dusk: 'sunset', night: 'moon' };
  var WX_IC = { clear: 'sun', cloudy: 'cloud', rain: 'rain', fog: 'fog' };
  var CAT = { ambient: ['Ambiente aeroportuario', 'Motores, anuncios y operaciones', 'wave'], music: ['Música cinematográfica', 'Tema principal del menú', 'music'], ui: ['Efectos de interfaz', 'Navegación, selección y confirmación', 'click'] };

  // ── Piezas de HTML ────────────────────────────────────────────────────────
  function seg(name, items, icons) {
    return '<div class="mc-seg" role="group" data-seg="' + name + '">' + items.map(function (i) {
      return '<button type="button" data-act="' + name + '" data-v="' + i[0] + '" aria-pressed="false">' + (icons ? ico(icons[i[0]]) : '') + '<span>' + i[1] + '</span></button>';
    }).join('') + '</div>';
  }
    function title() {
    return 'MY CAREER'.split('').map(function (ch, i) {
      return ch === ' ' ? '<span class="mc-l mc-sp"></span>' : '<span class="mc-l" style="--i:' + i + ';--k:' + Math.abs(i - 4) + '">' + ch + '</span>';
    }).join('');
  }
  function sidebar() {
    return '<aside class="mc-side" aria-label="Menú de My Career">' +
      '<div class="mc-brand"><span class="mc-brand-mark">' + ico('plane') + '</span><span class="mc-brand-name mc-lb">My Career</span></div>' +
      '<div class="mc-navlist" role="navigation" aria-label="Secciones">' + NAV.map(function (n, i) {
        return '<button type="button" class="mc-nav-i' + (i === 0 ? ' is-on' : '') + '" data-act="nav" data-v="' + n[0] + '" data-label="' + n[1] + '" data-tip="' + n[1] + '" style="--d:' + (i * 45) + 'ms"' + (i === 0 ? ' aria-current="page"' : '') + '>' +
          ico(n[2]) + '<span class="mc-lb">' + n[1] + '</span></button>';
      }).join('') + '</div>' +
      '<div class="mc-side-foot"><div class="mc-pilot"><span class="mc-av"></span><span class="mc-pilot-t mc-lb"><b></b><small></small></span></div>' +
      '<button type="button" class="mc-nav-i mc-exit" data-act="exit" data-tip="Volver a la academia">' + ico('back') + '<span class="mc-lb">Volver a la academia</span></button>' +
      '<button type="button" class="mc-collapse" data-act="collapse" aria-label="Contraer menú" data-tip="Contraer menú">' + ico('chevl') + '</button></div></aside>';
  }
  function tools() {
    var t = function (id, label, ic) { return '<button type="button" class="mc-tool" data-act="tool" data-v="' + id + '" aria-haspopup="dialog" aria-expanded="false">' + ico(ic) + '<span>' + label + '</span></button>'; };
    return '<div class="mc-top"><button type="button" class="mc-menu-btn" data-act="menu" aria-label="Abrir menú">' + ico('menu') + '</button><div class="mc-tools">' +
      t('scene', 'Escenario', 'layers') + t('sound', 'Sonido', 'vol') + t('settings', 'Ajustes', 'sliders') + '</div></div>';
  }
  function popScene() {
    return '<div class="mc-pop" data-pop="scene" role="dialog" aria-label="Escenario" hidden><h3>Escenario</h3>' +
      '<div class="mc-grp"><span class="mc-gl">Hora del día</span>' + seg('time', [['auto', 'Auto'], ['dawn', 'Amanecer'], ['day', 'Día'], ['dusk', 'Atardecer'], ['night', 'Noche']], TIME_IC) + '</div>' +
      '<div class="mc-grp"><span class="mc-gl">Clima</span>' + seg('weather', [['clear', 'Despejado'], ['cloudy', 'Nublado'], ['rain', 'Lluvia'], ['fog', 'Niebla']], WX_IC) + '</div>' +
      '<button type="button" class="mc-switch" role="switch" aria-checked="false" data-act="rotate"><span>Cambiar de escenario cada pocos minutos<small>Solo en rendimiento alto y con varias escenas disponibles</small></span><i></i></button>' +
      '<div class="mc-res"><div class="mc-res-h"><span class="mc-gl">Recursos del escenario</span><button type="button" class="mc-link" data-act="check">Comprobar</button></div><div class="mc-res-list" aria-live="polite"><p class="mc-muted">Pulsa «Comprobar» para ver qué videos y fotos faltan por colocar.</p></div></div></div>';
  }
  function popSound() {
    var row = function (c, name, sub, ic) {
      return '<div class="mc-vrow" data-cat="' + c + '"><div class="mc-vtop"><span class="mc-vic">' + ico(ic) + '</span><span class="mc-vname"><b>' + name + '</b><small>' + sub + '</small></span>' +
        '<span class="mc-vst" data-st="' + c + '"></span><button type="button" class="mc-mute" data-act="mute" data-v="' + c + '" aria-pressed="false" aria-label="Silenciar: ' + name + '">' + ico('vol') + '</button></div>' +
        '<input class="mc-range" type="range" min="0" max="100" step="1" data-vol="' + c + '" aria-label="Volumen: ' + name + '"></div>';
    };
    return '<div class="mc-pop" data-pop="sound" role="dialog" aria-label="Sonido" hidden><h3>Sonido</h3>' + row('master', 'Volumen general', 'Controla todas las categorías', 'vol') +
      '<div class="mc-sep"></div>' + Object.keys(CAT).map(function (c) { return row(c, CAT[c][0], CAT[c][1], CAT[c][2]); }).join('') +
      '<p class="mc-muted">El navegador activa el audio con tu primer clic o tecla.</p></div>';
  }
  function popSettings() {
    return '<div class="mc-pop" data-pop="settings" role="dialog" aria-label="Ajustes" hidden><h3>Ajustes</h3>' +
      '<div class="mc-grp"><span class="mc-gl">Introducción cinematográfica</span>' + seg('intro', [['once', 'Solo la primera vez'], ['session', 'Cada sesión'], ['always', 'Siempre'], ['never', 'Nunca']]) +
      '<button type="button" class="mc-link" data-act="replay">Ver la introducción ahora</button></div>' +
      '<div class="mc-grp"><span class="mc-gl">Rendimiento gráfico <em class="mc-q-now"></em></span>' + seg('quality', [['auto', 'Automático'], ['high', 'Alto'], ['mid', 'Equilibrado'], ['low', 'Ligero']]) +
      '<p class="mc-muted">Ligero usa foto fija y sin efectos animados: pensado para gráficos integrados.</p></div>' +
      '<div class="mc-grp"><span class="mc-gl">Vista de prueba</span>' + seg('state', [['none', 'Sin carrera'], ['started', 'Carrera iniciada']]) +
      '<p class="mc-muted">Solo cambia el botón principal para que puedas verlo. No crea datos de carrera.</p></div></div>';
  }
  function slots(c) {
    var m = c.flightMinutes, hrs = m == null ? null : Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2);
    var base = c.baseIcao ? c.baseIcao + (c.baseName ? ' · ' + c.baseName : '') : null;
    var rat = Array.isArray(c.ratings) && c.ratings.length ? c.ratings.join(', ') : null;
    return [['Rango profesional', c.rank, 'Sin rango'], ['Aerolínea', c.airline, 'Sin aerolínea'], ['Aeropuerto base', base, 'Sin base'], ['Aeronave', c.aircraft, 'Sin asignar'],
      ['Horas de vuelo', hrs, 'Sin horas en carrera'], ['Habilitaciones', rat, 'Ninguna registrada'], ['Situación contractual', c.contract, 'Sin contrato']];
  }
  function proHtml() {
    var c = MC.state.get(), S = slots(c), empty = S.every(function (s) { return !s[1]; });
    return '<div class="mc-pro-grid">' + S.map(function (s, i) {
      return '<div class="mc-slot' + (s[1] ? '' : ' is-empty') + '" style="--d:' + (i * 70) + 'ms"><dt>' + s[0] + '</dt><dd>' + (s[1] ? esc(s[1]) : '—') + '</dd><span class="mc-slot-sub">' + (s[1] ? '&nbsp;' : s[2]) + '</span></div>';
    }).join('') + '</div>' + (empty ? '<p class="mc-pro-hint">Tu información profesional aparecerá aquí cuando empieces tu carrera.</p>' : '');
  }
  function welcomeHtml() {
    var c = MC.state.get(), name = U.pilotName(), has = !!c.started;
    return '<p class="mc-hello">' + U.greeting() + ', ' + esc(name || 'piloto') + '.</p>' +
      '<h1 class="mc-h1">' + (has ? 'Tu carrera<br>te espera' : 'Bienvenido a<br>My Career') + '</h1>' +
      '<p class="mc-lead">' + (has ? 'Retoma donde lo dejaste: tu aerolínea, tu base y tus próximos vuelos.' : 'Aquí empieza tu vida como piloto: consigue tu primer empleo, suma habilitaciones y construye tu historial vuelo a vuelo.') + '</p>' +
      '<div class="mc-cta-wrap"><button type="button" class="mc-cta" data-act="cta"><span>' + (has ? 'CONTINUAR CARRERA' : 'COMENZAR CARRERA') + '</span>' + ico('play') + '</button></div>';
  }
  function html() {
    return '<div class="mc-stagewrap"></div><div class="mc-intro" aria-hidden="true"></div><div class="mc-bars" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="mc-title" aria-hidden="true"><div class="mc-t-word">' + title() + '</div><i class="mc-t-line"></i><p class="mc-t-sub">Modo carrera de pilotos</p></div>' +
      '<div class="mc-scrim" data-act="scrim"></div>' + sidebar() + tools() +
      '<div class="mc-content" role="main"><div class="mc-mid"><section class="mc-welcome" aria-label="Bienvenida"></section>' +
      '<button type="button" class="mc-tag" data-act="tool" data-v="scene" aria-label="Escenario actual"></button></div>' +
      '<section class="mc-pro" aria-label="Información profesional"><dl class="mc-pro-dl"></dl></section></div>' +
      '<div class="mc-pops">' + popScene() + popSound() + popSettings() + '</div>' +
      '<div class="mc-toast" role="status" aria-live="polite"></div>' +
      '<button type="button" class="mc-skip" data-act="skip">Omitir<kbd>Espacio</kbd></button>';
  }

  // ── Actualización de partes ───────────────────────────────────────────────
  function q(s) { return root.querySelector(s); }
  function qa(s) { return [].slice.call(root.querySelectorAll(s)); }
  function renderWelcome() { q('.mc-welcome').innerHTML = welcomeHtml(); }
  function renderPro() { q('.mc-pro-dl').innerHTML = proHtml(); }
  function renderPilot() {
    var c = MC.state.get(), n = U.pilotName();
    q('.mc-av').textContent = (n || 'P').charAt(0).toUpperCase();
    q('.mc-pilot-t b').textContent = n || 'Piloto';
    q('.mc-pilot-t small').textContent = c.started ? 'Carrera activa' : 'Sin carrera activa';
  }
  function renderTag() {
    var i = Stage.info(), t = q('.mc-tag'), on = i.media === 'on' && i.scene;
    t.dataset.prov = on ? '0' : '1';
    t.innerHTML = '<span class="mc-tag-dot"></span><span class="mc-tag-t"><b>' + MC.TIMES[i.time] + ' · ' + MC.WEATHER[i.weather] + '</b><small>' + (on ? esc(i.scene.airport) : 'Escenario provisional · ver recursos') + '</small></span>';
  }
  function setPressed(sel, val) { qa(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === val)); }); }
  function syncControls() {
    var s = MC.settings.get(), a = Au.get(), c = MC.state.get();
    setPressed('[data-seg="time"] button', s.time); setPressed('[data-seg="weather"] button', s.weather);
    setPressed('[data-seg="intro"] button', s.intro); setPressed('[data-seg="quality"] button', s.quality);
    setPressed('[data-seg="state"] button', c.started ? 'started' : 'none');
    q('.mc-q-now').textContent = '· ahora: ' + { high: 'alto', mid: 'equilibrado', low: 'ligero' }[U.quality()];
    q('[data-act="rotate"]').setAttribute('aria-checked', String(!!s.rotate));
    ['master'].concat(Au.CATS).forEach(function (k) {
      var muted = !!a.mute[k], r = q('[data-vol="' + k + '"]'), m = q('.mc-vrow[data-cat="' + k + '"] .mc-mute');
      r.value = Math.round(a[k] * 100); r.style.setProperty('--p', r.value + '%'); r.disabled = false;
      m.setAttribute('aria-pressed', String(muted)); m.innerHTML = ico(muted ? 'volx' : 'vol');
      m.closest('.mc-vrow').classList.toggle('is-muted', muted);
    });
    var st = Au.status;
    qa('[data-st]').forEach(function (e) {
      var v = st[e.dataset.st]; e.textContent = v === 'missing' ? 'Sin archivo' : v === 'synth' ? 'Sonido provisional' : '';
    });
    root.dataset.collapsed = s.collapsed ? '1' : '0'; root.dataset.q = U.quality();
    var cb = q('.mc-collapse'); cb.setAttribute('aria-label', s.collapsed ? 'Expandir menú' : 'Contraer menú'); cb.dataset.tip = cb.getAttribute('aria-label');
  }
  UI.sceneChanged = function () { if (root) { renderTag(); syncControls(); } };
  UI.refresh = function (full) {
    if (!root) return;
    renderWelcome(); renderPro(); renderPilot(); renderTag(); syncControls();
    if (full) Stage.refresh();
  };

  function toast(t, x) {
    var e = q('.mc-toast'); e.innerHTML = '<b>' + esc(t) + '</b><span>' + esc(x) + '</span>'; e.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('is-on'); }, 3800);
  }
  function closePops() {
    qa('.mc-pop').forEach(function (p) { p.hidden = true; });
    qa('.mc-tool').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function openPop(id) {
    var p = q('.mc-pop[data-pop="' + id + '"]'), was = !p.hidden;
    closePops(); if (was) return;
    p.hidden = false; syncControls();
    var b = q('.mc-tool[data-v="' + id + '"]'); if (b) b.setAttribute('aria-expanded', 'true');
    Au.sfx('open');
  }
  function renderResources(list) {
    var ok = list.filter(function (r) { return r.ok; }).length;
    q('.mc-res-list').innerHTML = '<p class="mc-res-sum"><b>' + ok + '</b> de ' + list.length + ' archivos encontrados</p><ul>' + list.map(function (r) {
      return '<li class="' + (r.ok ? 'is-ok' : 'is-no') + '"><span class="mc-res-st">' + ico(r.ok ? 'check' : 'x') + '</span><span class="mc-res-t">' + esc(r.k) + '<code>' + esc(r.url) + '</code></span><em>' + (r.ok ? 'listo' : r.need) + '</em></li>';
    }).join('') + '</ul>';
  }

  // ── Introducción cinematográfica ──────────────────────────────────────────
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function setPhase(p) {
    phase = p; if (!root) return; root.dataset.phase = p;
    if (p === 'menu') timers.push(setTimeout(function () { if (root) q('.mc-intro').innerHTML = ''; }, 2600));
  }
    function introMedia() {
    var box = q('.mc-intro'), low = U.quality() === 'low' || (U.reducedMotion() && MC.settings.get().quality === 'auto');
    return Promise.all([MC.exists(MC.INTRO.photo), MC.exists(MC.INTRO.video)]).then(function (a) {
      if (!root) return;
      var wait = Promise.resolve();
      if (a[0]) { var im = new Image(); im.className = 'mc-img'; im.alt = ''; im.src = MC.INTRO.photo; box.appendChild(im); }
      if (a[1] && !low) {
        var v = document.createElement('video'); v.className = 'mc-vid'; v.muted = v.defaultMuted = true; v.loop = false; v.playsInline = true; v.preload = 'auto';
        introMs = 0;
        v.addEventListener('loadedmetadata', function () { if (isFinite(v.duration)) introMs = v.duration * 1000; });
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('autoplay', ''); v.setAttribute('aria-hidden', 'true');
        v.src = MC.INTRO.video; box.appendChild(v);
        wait = new Promise(function (res) { v.addEventListener('playing', res, { once: true }); v.addEventListener('error', res, { once: true }); setTimeout(res, 4000); });
        var kick = function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };
        kick(); v.addEventListener('canplay', kick, { once: true }); setTimeout(kick, 600);
      }
      root.dataset.intromedia = a[0] || a[1] ? 'on' : 'none';
      return wait;
    });
  }
  function runIntro() {
    var T = U.reducedMotion() ? { intro: 600, title: 1500 } : { intro: 3000, title: 2000 };
    U.markIntroSeen(); setPhase('intro');
    Au.start('ambient', 2.5);
    introMedia().then(function () {
      if (!root || phase !== 'intro') return;
      if (introMs) T.intro = Math.max(T.intro, Math.min(introMs - T.title, 12000));
      timers.push(setTimeout(function () { setPhase('title'); Au.start('music', 3); Au.sfx('open'); }, T.intro));
      timers.push(setTimeout(function () { setPhase('menu'); }, T.intro + T.title));
    });
  }
  function skipIntro() {
    if (phase === 'menu') return;
    clearTimers(); root.classList.add('mc-fast'); setPhase('menu');
    Au.start('ambient', 1); Au.start('music', 1.5); Au.sfx('select');
    timers.push(setTimeout(function () { if (root) root.classList.remove('mc-fast'); }, 800));
  }

  // ── Eventos ───────────────────────────────────────────────────────────────
  var SOON = 'Esta sección llegará en una próxima entrega.';
  function act(t) {
    var a = t.dataset.act, v = t.dataset.v, s = MC.settings;
    if (a === 'nav') {
      Au.sfx('select');
      if (v === 'jobs' && MC.openMarket) { MC.openMarket(); return; }
      if (v === 'airlines' && MC.openAirlines) { MC.openAirlines(); return; }
      if (v !== 'home') toast(t.dataset.label, SOON);
      qa('.mc-side').forEach(function (x) { x.classList.remove('is-open'); }); root.classList.remove('is-menu');
    } else if (a === 'collapse') { s.set({ collapsed: !s.get().collapsed }); Au.sfx('select'); syncControls(); }
    else if (a === 'exit') { Au.sfx('back'); setTimeout(function () { if (typeof go === 'function') go('home'); }, 140); }
    else if (a === 'cta') { Au.sfx('confirm'); toast(MC.state.get().started ? 'Continuar carrera' : 'Comenzar carrera', MC.state.get().started ? 'La pantalla de tu carrera llegará en la siguiente entrega.' : 'La creación de carrera llegará en la siguiente entrega.'); }
    else if (a === 'tool') openPop(v);
    else if (a === 'time') { s.set({ time: v }); Au.sfx('select'); syncControls(); Stage.refresh(); }
    else if (a === 'weather') { s.set({ weather: v }); Au.sfx('select'); Stage.setCondition(); syncControls(); renderTag(); }
    else if (a === 'rotate') { s.set({ rotate: !s.get().rotate }); Au.sfx('select'); syncControls(); Stage.refresh(); }
    else if (a === 'intro') { s.set({ intro: v }); Au.sfx('select'); syncControls(); }
    else if (a === 'quality') { s.set({ quality: v }); Au.sfx('select'); syncControls(); Stage.refresh(); }
    else if (a === 'state') { MC.state.set({ started: v === 'started' }); Au.sfx('select'); }
    else if (a === 'replay') { closePops(); U.resetIntroSeen(); restartIntro(); }
    else if (a === 'check') { Au.sfx('select'); q('.mc-res-list').innerHTML = '<p class="mc-muted">Comprobando…</p>'; MC.checkResources().then(renderResources); }
    else if (a === 'mute') { var m = Au.get().mute[v]; Au.setMute(v, !m); Au.sfx('select'); syncControls(); }
    else if (a === 'skip') skipIntro();
    else if (a === 'menu') { root.classList.add('is-menu'); }
    else if (a === 'scrim') { root.classList.remove('is-menu'); }
  }
  function restartIntro() {
    clearTimers(); root.classList.remove('mc-fast'); q('.mc-intro').innerHTML = ''; delete root.dataset.intromedia;
    var t = q('.mc-t-word'); t.outerHTML = '<div class="mc-t-word">' + title() + '</div>';
    runIntro();
  }
  function bind() {
    handlers.click = function (e) { Stage.resume(); var t = e.target.closest('[data-act]'); if (t && root.contains(t)) act(t); };
    handlers.over = function (e) {
      var t = e.target.closest('.mc-nav-i,.mc-cta,.mc-tool,.mc-seg button,.mc-tag,.mc-link'); if (t === lastHover) return;
      lastHover = t; if (t && phase === 'menu') Au.sfx('hover');
    };
    handlers.input = function (e) {
      var r = e.target; if (!r.dataset || !r.dataset.vol) return;
      var k = r.dataset.vol; r.style.setProperty('--p', r.value + '%');
      if (Au.get().mute[k] && +r.value > 0) Au.setMute(k, false);
      Au.setVolume(k, r.value / 100); if (!Au.get().mute[k]) { var b = q('.mc-vrow[data-cat="' + k + '"] .mc-mute'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = ico('vol'); }
    };
    handlers.change = function (e) { if (e.target.dataset && e.target.dataset.vol && e.target.dataset.vol !== 'ambient' && e.target.dataset.vol !== 'music') Au.sfx('select'); };
    handlers.key = function (e) {
      if (phase !== 'menu' && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) { e.preventDefault(); skipIntro(); return; }
      if (e.key === 'Escape') { closePops(); root.classList.remove('is-menu'); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.closest && e.target.closest('.mc-navlist')) {
        var items = qa('.mc-navlist .mc-nav-i'), i = items.indexOf(e.target.closest('.mc-nav-i')); if (i < 0) return;
        e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
      }
    };
    handlers.out = function (e) {
      if (!root || !qa('.mc-pop').some(function (p) { return !p.hidden; })) return;
      if (!e.target.closest('.mc-pop') && !e.target.closest('[data-act="tool"]')) closePops();
    };
    root.addEventListener('click', handlers.click); root.addEventListener('mouseover', handlers.over);
    root.addEventListener('input', handlers.input); root.addEventListener('change', handlers.change);
    document.addEventListener('keydown', handlers.key); document.addEventListener('pointerdown', handlers.out, true);
    Au.onchange = function () { if (root) syncControls(); };
  }

  // ── Montaje / desmontaje ──────────────────────────────────────────────────
  UI.mount = function () {
    if (UI.mounted) return;
    UI.mounted = true;
    root = document.createElement('div'); root.className = 'mc-root'; root.dataset.phase = 'intro'; root.innerHTML = html();
    document.body.appendChild(root); document.documentElement.classList.add('mc-lock');
    bind(); UI.refresh();
    Au.init();
    Stage.mount(q('.mc-stagewrap'));
    if (U.shouldPlayIntro()) { var sk = q('.mc-skip'); runIntro(); if (sk) sk.focus({ preventScroll: true }); }
    else { root.classList.add('mc-quick'); setPhase('menu'); Au.start('ambient', 2.5); Au.start('music', 3); timers.push(setTimeout(function () { if (root) root.classList.remove('mc-quick'); }, 1800)); }
  };
  UI.unmount = function () {
    if (!UI.mounted) return;
    UI.mounted = false; var r = root; root = null;
    clearTimers(); clearTimeout(toastT);
    r.removeEventListener('click', handlers.click); r.removeEventListener('mouseover', handlers.over);
    r.removeEventListener('input', handlers.input); r.removeEventListener('change', handlers.change);
    document.removeEventListener('keydown', handlers.key); document.removeEventListener('pointerdown', handlers.out, true);
    Au.onchange = null; Au.destroy(); Stage.unmount();
    document.documentElement.classList.remove('mc-lock');
    r.classList.add('is-leaving'); setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 320);
  };

  // API de apoyo para pruebas desde la consola: MyCareer.state.set({ started: true, baseIcao: 'SKBG' })
})();
