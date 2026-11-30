// My Career · Mercado laboral · interfaz. Se monta encima del menú de My Career (no lo modifica).
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, U = MC.util, AL = M.byId, esc = U.esc;
  var root = null, map = null, X = null, saved = null, timers = [], H = {}, DN = null, st = null;
  try { DN = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) {}
  var cname = function (c) { return DN ? DN.of(c) : c; };
  var COLORS = ['#2f8cff', '#ffb020', '#2ed3a0'], NUM2ISO = {};
  Object.keys(M.COUNTRIES).forEach(function (c) { NUM2ISO[M.COUNTRIES[c][0]] = c; });
  var $ = function (s, r) { return (r || root).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || root).querySelectorAll(s)); };

  var IC = {
    back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    news: '<path d="M15 18h-5"/><path d="M18 14h-8"/><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="10" y="6" rx="1"/>',
    filter: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', chevl: '<path d="m15 18-6-6 6-6"/>', chevr: '<path d="m9 18 6-6-6-6"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    scale: '<path d="M12 3v18"/><path d="m19 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1"/><path d="m5 8 3 8a5 5 0 0 1-6 0zV7"/>',
    cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>', plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>', brief: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>'
  };
  var ico = function (n, c) { return '<svg class="mk-ic' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };

  // ── Piezas reutilizables ──────────────────────────────────────────────────
  function logo(a, big) {
    return '<span class="mk-logo' + (big ? ' is-big' : '') + '" title="Logotipo pendiente: coloca career/market/assets/logos/' + a.id + '.svg"><span class="mk-mono">' + a.id + '</span>' +
      '<img class="mk-logo-img" src="career/market/assets/logos/' + a.id + '.svg" alt="' + esc(a.name) + '" loading="lazy"></span>';
  }
  var chipHire = function (id) { var n = M.openVacancies(id).length; return n ? '<span class="mk-chip is-hire">CONTRATANDO · ' + n + '</span>' : '<span class="mk-chip">SIN VACANTES</span>'; };
  var chipFollow = function (id) { return M.isFollowed(id) ? '<span class="mk-chip is-follow">EN SEGUIMIENTO</span>' : ''; };
  var chipCompat = function (c) { return '<span class="mk-chip is-' + ({ 'COMPATIBLE': 'ok', 'POSIBLE': 'maybe', 'NO COMPATIBLE': 'no' }[c.state]) + '">' + c.state + '</span>'; };
  var SRC = { real: '<span class="mk-src is-real">REAL · referencial</span>', sim: '<span class="mk-src is-sim">SIMULADO</span>' };
  var bar = function (p, cls) { return '<span class="mk-bar ' + (cls || '') + '"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></span>'; };
  var empty = function (t, s) { return '<div class="mk-empty"><b>' + t + '</b><span>' + (s || '') + '</span></div>'; };
  var dayLbl = function (d) { return M.fmtDate(d); };
  function vcard(v) {
    var a = AL[v.airlineId], c = M.compat(v), isNew = v.createdDay > 0 && st.day - v.createdDay <= 7;
    return '<button type="button" class="mk-vc" data-act="vac" data-id="' + v.id + '"><div class="mk-vc-h">' + logo(a) + '<span class="mk-vc-t"><b>' + esc(a.name) + '</b><small>' + esc(cname(a.c)) + '</small></span>' + chipCompat(c) + '</div>' +
      '<div class="mk-vc-r">' + esc(v.role) + '<em>' + esc(v.aircraft) + ' · ' + v.base + '</em></div><div class="mk-vc-f">' + chipHire(a.id).replace(/ · \d+/, '') + chipFollow(a.id) + (isNew ? '<span class="mk-chip is-new">NUEVA</span>' : '') + '<span class="mk-vc-sc">' + c.score + '% perfil</span></div></button>';
  }
  function acard(a) {
    return '<button type="button" class="mk-vc" data-act="airline" data-id="' + a.id + '"><div class="mk-vc-h">' + logo(a) + '<span class="mk-vc-t"><b>' + esc(a.name) + '</b><small>' + esc(cname(a.c)) + ' · ' + M.catStr(M.prestige(a.id)) + '</small></span></div>' +
      '<div class="mk-vc-f">' + chipHire(a.id) + chipFollow(a.id) + '<span class="mk-vc-sc">Prestigio ' + M.prestige(a.id) + '</span></div></button>';
  }

  // ── Estructura ────────────────────────────────────────────────────────────
  function html() {
    var tab = function (k, l) { return '<button type="button" class="mk-tab" data-act="tab" data-v="' + k + '" aria-pressed="false">' + l + '</button>'; };
    return '<div class="mk-map"></div><div class="mk-vig"></div>' +
      '<div class="mk-top"><button type="button" class="mk-iconbtn" data-act="exit" aria-label="Volver a My Career">' + ico('back') + '</button>' +
      '<div class="mk-brand"><b>MERCADO LABORAL</b><small>My Career · <span class="mk-pilot"></span></small></div>' +
      '<div class="mk-search">' + ico('search') + '<input type="text" class="mk-q" placeholder="Buscar aerolíneas, aeropuertos, países o vacantes" autocomplete="off" aria-label="Buscador internacional"><div class="mk-sr" hidden></div></div>' +
      '<div class="mk-quick"><button type="button" data-act="quick" data-v="hire" aria-pressed="false">Contratando</button><button type="button" data-act="quick" data-v="ok" aria-pressed="false">Compatibles</button><button type="button" data-act="quick" data-v="fol" aria-pressed="false">Seguidas</button>' +
      '<button type="button" data-act="filters" class="is-ico" aria-label="Filtros avanzados">' + ico('filter') + '<span>Filtros</span><i class="mk-dot" hidden></i></button></div>' +
      '<div class="mk-new" hidden></div><div class="mk-tools"><button type="button" class="mk-iconbtn" data-act="notif" aria-label="Notificaciones">' + ico('bell') + '<i class="mk-badge" data-b="n" hidden></i></button>' +
      '<button type="button" class="mk-iconbtn" data-act="msgs" aria-label="Centro de comunicaciones">' + ico('mail') + '<i class="mk-badge" data-b="m" hidden></i></button>' +
      '<button type="button" class="mk-iconbtn" data-act="news" aria-label="Centro de noticias">' + ico('news') + '</button>' +
      '<button type="button" class="mk-date" data-act="cal">' + ico('cal') + '<span></span></button></div></div>' +
      '<div class="mk-left" data-open="1"><div class="mk-tabs">' + tab('offers', 'Ofertas') + tab('recs', 'Recomendadas') + tab('apps', 'Solicitudes') + tab('inv', 'Invitaciones') + tab('follows', 'Seguidas') + tab('goals', 'Objetivos') + '</div><div class="mk-list"></div>' +
      '<button type="button" class="mk-handle is-l" data-act="togL" aria-label="Contraer panel de oportunidades">' + ico('chevl') + '</button></div>' +
      '<div class="mk-right" data-open="1"><div class="mk-rh"><b>Actualidad aeronáutica</b><span>Noticias y sucesos del mercado</span></div><div class="mk-rlist"></div>' +
      '<button type="button" class="mk-btn is-ghost" data-act="news">VER TODAS LAS NOTICIAS</button><button type="button" class="mk-handle is-r" data-act="togR" aria-label="Contraer panel de actualidad">' + ico('chevr') + '</button></div>' +
      '<div class="mk-float"></div><div class="mk-tip" hidden></div>' +
      '<div class="mk-bottom"><button type="button" class="mk-pbtn" data-act="togL">Ofertas</button><div class="mk-seg"><button type="button" data-act="mode" data-v="globe" aria-pressed="true">' + ico('globe') + 'Globo</button><button type="button" data-act="mode" data-v="flat" aria-pressed="false">' + ico('map') + 'Mapa plano</button></div>' +
      '<div class="mk-zoom"><button type="button" data-act="zout" aria-label="Alejar">' + ico('minus') + '</button><button type="button" data-act="zin" aria-label="Acercar">' + ico('plus') + '</button><button type="button" data-act="world" class="is-txt">Vista mundial</button></div>' +
      '<select class="mk-region" aria-label="Región"><option value="">Todo el mundo</option>' + Object.keys(M.REGIONS).map(function (k) { return '<option value="' + k + '">' + M.REGIONS[k].n + '</option>'; }).join('') + '</select>' +
      '<div class="mk-cmp"></div><button type="button" class="mk-pbtn" data-act="togR">Noticias</button><div class="mk-hint">Arrastra para explorar · rueda para acercar · clic para seleccionar</div></div>' +
      '<div class="mk-pop" hidden></div><div class="mk-modal" hidden><div class="mk-sheet"></div></div><div class="mk-toast" role="status" aria-live="polite"></div><div class="mk-loading"><span></span>Cargando el mapa mundial…</div>';
  }

  // ── Capas del mapa (marcadores, rutas, resaltado) ─────────────────────────
  function buildLayers() {
    var f = X.f, mk = [], rt = [], hi = {}, byAp = {}, cmp = X.cmp, cmpSet = {};
    cmp.forEach(function (id, i) { cmpSet[id] = COLORS[i]; });
    M.AIRLINES.forEach(function (a) {
      if (!M.airlineMatches(a, f)) return; var c = M.COUNTRIES[a.c][0]; hi[c] = 1;
      M.hubs(a.id).forEach(function (h) { (byAp[h] = byAp[h] || []).push(a.id); });
    });
    Object.keys(byAp).forEach(function (k) {
      var ids = byAp[k], ap = M.AIRPORTS[k], hiring = ids.some(function (i) { return M.openVacancies(i).length; });
      var inCmp = ids.filter(function (i) { return cmpSet[i]; });
      if (cmp.length && !inCmp.length) { mk.push({ id: 'ap:' + k, lon: ap[4], lat: ap[3], kind: 'dim' }); return; }
      mk.push({ id: 'ap:' + k, lon: ap[4], lat: ap[3], kind: 'hub', r: 4 + Math.min(4, ids.length), color: inCmp.length ? cmpSet[inCmp[0]] : hiring ? '#2f8cff' : '#8896ab', label: k, hiring: hiring, followed: ids.some(M.isFollowed), sel: !!inCmp.length, z: inCmp.length ? 2 : 1 });
    });
    cmp.forEach(function (id) {
      var a = AL[id], col = cmpSet[id], hubs = M.hubs(id), seen = {};
      (a.routes.map(function (r) { return { r: r, sim: false }; }).concat((st.simRoutes[id] || []).map(function (r) { return { r: r, sim: true }; }))).forEach(function (o) {
        var A = M.AIRPORTS[o.r[0]], B = M.AIRPORTS[o.r[1]]; if (!A || !B) return;
        if (X.f.region && M.COUNTRIES[B[2]] && M.COUNTRIES[A[2]][1] !== X.f.region && M.COUNTRIES[B[2]][1] !== X.f.region) return;
        rt.push({ a: [A[4], A[3]], b: [B[4], B[3]], color: col, sim: o.sim, airline: id });
        [o.r[0], o.r[1]].forEach(function (k) { if (hubs.indexOf(k) < 0 && !seen[k]) { seen[k] = 1; var p = M.AIRPORTS[k]; mk.push({ id: 'ap:' + k, lon: p[4], lat: p[3], kind: 'dest', color: col, label: k, z: 0 }); } });
      });
    });
    return { markers: mk, routes: rt, hi: hi, sel: X.selCountry ? M.COUNTRIES[X.selCountry][0] : 0, freeze: !!X.selAirline || cmp.length > 0 };
  }
  function pushLayers() { if (map) map.setLayers(buildLayers()); }

  // ── Render de paneles ─────────────────────────────────────────────────────
  function renderTop() {
    var p = M.profile, rk = MC.state.get().rank;
    $('.mk-pilot').textContent = (U.pilotName() || 'Piloto') + (rk ? ' · ' + rk : ' · Sin rango');
    var nn = M.unread('notifications'), nm = M.unread('messages');
    [['n', nn], ['m', nm]].forEach(function (b) { var e = $('[data-b="' + b[0] + '"]'); e.hidden = !b[1]; e.textContent = b[1] > 9 ? '9+' : b[1]; });
    var fresh = M.openVacancies().filter(function (v) { return st.day - v.createdDay <= 7 && v.createdDay > 0; }).length, nw = $('.mk-new');
    nw.hidden = !fresh; nw.innerHTML = '<i></i>' + fresh + ' nueva' + (fresh === 1 ? '' : 's'); nw.setAttribute('data-act', 'newonly');
    $('.mk-date span').textContent = M.fmtDate() + ' · Día ' + st.day;
    var q = X.f; $$('.mk-quick [data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === 'hire' ? X.hire : b.dataset.v === 'ok' ? q.compat === 'COMPATIBLE' : q.onlyFollowed)); });
    $('.mk-dot').hidden = !activeFilters();
  }
  function activeFilters() { var d = M.defaultFilters(), n = 0; Object.keys(d).forEach(function (k) { if (k !== 'sort' && X.f[k] !== d[k]) n++; }); return n; }
  function renderLeft() {
    $$('.mk-tab').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === X.tab)); });
    var L = $('.mk-list'), h = '';
    if (X.tab === 'offers') {
      var l = M.vacancyList(X.f, X.hire ? null : null); var nf = activeFilters();
      h += '<div class="mk-lh"><b>' + l.length + ' ofertas activas</b><span>' + (nf ? nf + ' filtro(s) activos · ' : '') + '<button type="button" class="mk-link" data-act="filters">Filtros</button>' + (nf ? ' · <button type="button" class="mk-link" data-act="freset">Restablecer</button>' : '') + '</span></div>';
      h += l.length ? l.map(vcard).join('') : empty('Sin ofertas con estos filtros', 'Prueba a restablecer los filtros o a explorar otra región.');
      h += '<div class="mk-note">' + SRC.sim + ' Las vacantes son del universo simulado de My Career, no ofertas reales de las compañías.</div>';
    } else if (X.tab === 'recs') {
      var R = M.recommend(); h += '<div class="mk-lh"><b>RECOMENDADAS PARA TI</b><span>Según tu expediente real y tus preferencias</span></div>';
      h += R.length ? R.map(function (x) { return '<div class="mk-rec">' + vcard(x.v) + '<p class="mk-why"><b>¿Por qué aparece?</b> ' + esc(x.why) + (x.followed ? '' : ' <em>Aún no sigues esta aerolínea.</em>') + '</p></div>'; }).join('') : empty('Sin recomendaciones por ahora', 'Revisa tus preferencias en Objetivos o espera nuevas vacantes.');
    } else if (X.tab === 'apps') {
      h += '<div class="mk-lh"><b>Solicitudes pendientes</b><span>Postulaciones registradas (simuladas)</span></div>';
      h += st.applications.length ? st.applications.map(function (a) { var v = st.vacancies.find(function (x) { return x.id === a.vacancyId; }); return v ? '<div class="mk-rec">' + vcard(v) + '<p class="mk-why"><b>Estado:</b> pendiente · registrada el ' + dayLbl(a.day) + '. El proceso de selección llegará en una fase posterior.</p></div>' : ''; }).join('') : empty('No tienes solicitudes', 'Abre una vacante y pulsa POSTULARME si cumples sus requisitos obligatorios.');
    } else if (X.tab === 'inv') {
      var iv = st.messages.filter(function (m) { return m.cat === 'invitation'; }).slice().reverse(); h += '<div class="mk-lh"><b>Invitaciones recibidas</b><span>Mensajes simulados de aerolíneas</span></div>';
      h += iv.length ? iv.map(function (m) { var a = AL[m.airlineId]; return '<button type="button" class="mk-vc" data-act="msg" data-id="' + m.id + '"><div class="mk-vc-h">' + logo(a) + '<span class="mk-vc-t"><b>' + esc(a.name) + '</b><small>' + esc(m.subject) + '</small></span>' + (m.read ? '' : '<i class="mk-dot"></i>') + '</div></button>'; }).join('') : empty('Aún no tienes invitaciones', 'Sigue aerolíneas y mejora tu perfil: pueden invitarte cuando abran vacantes compatibles.');
    } else if (X.tab === 'follows') {
      h += '<div class="mk-lh"><b>Aerolíneas seguidas</b><span>Sigue una compañía aunque no tenga vacantes</span></div>';
      h += st.follows.length ? st.follows.map(function (id) { return acard(AL[id]); }).join('') : empty('No sigues ninguna aerolínea', 'Selecciona una aerolínea en el mapa y pulsa SEGUIR AEROLÍNEA.');
    } else h += goalsHtml();
    L.innerHTML = h;
  }
  function goalsHtml() {
    var h = '<div class="mk-lh"><b>Objetivos profesionales</b><span>Progreso ≠ probabilidad de contratación</span></div>';
    h += '<div class="mk-prefs"><b>Mis preferencias</b><div class="mk-chips">' + Object.keys(M.REGIONS).map(function (k) { return '<button type="button" data-act="pref" data-v="' + k + '" aria-pressed="' + (st.prefs.regions.indexOf(k) > -1) + '">' + M.REGIONS[k].n + '</button>'; }).join('') +
      '</div><button type="button" class="mk-switch" role="switch" aria-checked="' + st.prefs.available + '" data-act="avail"><span>Disponible para trabajar</span><i></i></button></div>';
    if (!st.goals.length) return h + empty('Sin objetivos', 'Abre el perfil de una aerolínea y pulsa «Fijar como objetivo».');
    return h + st.goals.map(function (g) {
      var a = AL[g.id], pr = M.goalProgress(g.id), mid = M.intermediates(g.id);
      return '<div class="mk-goal' + (g.primary ? ' is-primary' : '') + '"><div class="mk-vc-h">' + logo(a) + '<span class="mk-vc-t"><b>' + esc(a.name) + '</b><small>' + (g.primary ? 'Objetivo principal' : 'Objetivo') + ' · ' + esc(pr.req.role) + ' · ' + pr.req.hours + ' h</small></span></div>' +
        '<div class="mk-prog">' + (pr.pct == null ? '<span class="mk-muted">Progreso sin datos suficientes</span>' : bar(pr.pct) + '<b>' + pr.pct + '%</b>') + '</div>' +
        '<ol class="mk-path">' + pr.steps.map(function (s) { return '<li class="is-' + s.st + '" title="' + esc(s.d) + '"><i></i><span>' + s.k + '</span></li>'; }).join('') + '</ol>' +
        '<p class="mk-muted">' + pr.steps.filter(function (s) { return s.st !== 'met'; }).slice(0, 2).map(function (s) { return esc(s.k + ': ' + s.d); }).join(' · ') + '</p>' +
        (mid.length ? '<p class="mk-muted"><b>Compañías intermedias:</b> ' + mid.map(function (m) { return '<button type="button" class="mk-link" data-act="airline" data-id="' + m.id + '">' + esc(m.name) + '</button>'; }).join(', ') + '</p>' : '') +
        '<div class="mk-row">' + (g.primary ? '' : '<button type="button" class="mk-btn is-sm" data-act="primary" data-id="' + g.id + '">Hacer principal</button>') + '<button type="button" class="mk-btn is-sm is-ghost" data-act="airline" data-id="' + g.id + '">Ver en el mapa</button><button type="button" class="mk-btn is-sm is-ghost" data-act="goal" data-id="' + g.id + '">Eliminar</button></div></div>';
    }).join('');
  }
  function renderRight() {
    var ev = st.events.slice().reverse().slice(0, 6), h = '';
    h += ev.length ? ev.map(function (e) { var a = AL[e.airlineId]; return '<button type="button" class="mk-ev is-' + e.impact + '" data-act="ev" data-id="' + e.id + '"><div><span class="mk-src is-sim">SIMULADO</span><em>' + dayLbl(e.day) + '</em></div><b>' + esc(e.title) + '</b><small>' + esc(cname(a.c)) + ' · impacto ' + ({ low: 'bajo', med: 'medio', high: 'alto' }[e.impact]) + '</small></button>'; }).join('') : empty('El mercado está tranquilo', 'Los sucesos aparecerán cuando avance el calendario de My Career.');
    h += '<div class="mk-note">' + SRC.real + ' Noticias reales: sin fuente conectada todavía (ver «Todas las noticias»).</div>';
    $('.mk-rlist').innerHTML = h;
  }
  function renderBottom() {
    $$('.mk-seg [data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === X.mode)); });
    $('.mk-region').value = X.f.region || '';
    $('.mk-cmp').innerHTML = '<span class="mk-cmp-l">' + ico('scale') + 'Comparar ' + X.cmp.length + '/3</span>' + X.cmp.map(function (id, i) { return '<button type="button" class="mk-cc" style="--c:' + COLORS[i] + '" data-act="uncmp" data-id="' + id + '" title="Quitar de la comparación">' + id + ' ' + ico('x') + '</button>'; }).join('');
  }
  function renderAll() { renderTop(); renderLeft(); renderRight(); renderBottom(); renderFloat(); pushLayers(); }

  // ── Tarjeta flotante (aerolínea / país / aeropuerto) ──────────────────────
  function bestCompat(id) { var l = M.openVacancies(id).map(M.compat).sort(function (a, b) { return M.stateOrder[a.state] - M.stateOrder[b.state] || b.score - a.score; }); return l[0] || null; }
  function renderFloat() {
    var F = $('.mk-float'), h = '';
    if (X.selAirline) {
      var a = AL[X.selAirline], bc = bestCompat(a.id), er = M.entryReq(a.id), inC = X.cmp.indexOf(a.id) > -1, goal = st.goals.some(function (g) { return g.id === a.id; });
      h = '<div class="mk-fc"><button type="button" class="mk-x" data-act="clr" aria-label="Cerrar">' + ico('x') + '</button><div class="mk-fc-h">' + logo(a, 1) + '<div><b>' + esc(a.name) + '</b><small>' + esc(cname(a.c)) + ' · ' + M.catStr(M.prestige(a.id)) + '</small></div></div>' +
        '<div class="mk-fc-g"><div><span>Prestigio</span><b>' + M.prestige(a.id) + '</b></div><div><span>Vacantes</span><b>' + M.openVacancies(a.id).length + '</b></div><div><span>Compatibilidad</span><b class="is-s">' + (bc ? bc.state : '—') + '</b></div></div>' +
        '<div class="mk-row">' + chipHire(a.id) + chipFollow(a.id) + SRC.sim + '</div><p class="mk-muted">Requisito de entrada (simulado): ' + er.role + ' · ' + er.hours + ' h verificadas · inglés ICAO 4.</p>' +
        '<div class="mk-row"><button type="button" class="mk-btn" data-act="profile" data-id="' + a.id + '">VER PERFIL COMPLETO</button><button type="button" class="mk-btn is-ghost" data-act="follow" data-id="' + a.id + '">' + (M.isFollowed(a.id) ? 'DEJAR DE SEGUIR' : 'SEGUIR AEROLÍNEA') + '</button></div>' +
        '<div class="mk-row"><button type="button" class="mk-btn is-sm is-ghost" data-act="cmp" data-id="' + a.id + '">' + ico('scale') + (inC ? 'Quitar de la comparación' : 'Comparar rutas') + '</button><button type="button" class="mk-btn is-sm is-ghost" data-act="goal" data-id="' + a.id + '">' + ico('target') + (goal ? 'Quitar objetivo' : 'Fijar objetivo') + '</button></div></div>';
    } else if (X.selCountry || X.selOther) {
      var c = X.selCountry, al = c ? M.AIRLINES.filter(function (a) { return a.c === c; }) : [], vac = al.reduce(function (n, a) { return n + M.openVacancies(a.id).length; }, 0), bases = {};
      al.forEach(function (a) { M.hubs(a.id).forEach(function (k) { bases[k] = 1; }); });
      var evs = st.events.filter(function (e) { return e.country === c; }).slice(-3).reverse();
      h = '<div class="mk-fc"><button type="button" class="mk-x" data-act="clr" aria-label="Cerrar">' + ico('x') + '</button><div class="mk-fc-h"><span class="mk-flag">' + ico('pin') + '</span><div><b>' + esc(c ? cname(c) : X.selOther) + '</b><small>' + (c ? M.REGIONS[M.COUNTRIES[c][1]].n : 'Sin aerolíneas registradas en el catálogo inicial') + '</small></div></div>' +
        (c ? '<div class="mk-fc-g"><div><span>Aerolíneas</span><b>' + al.length + '</b></div><div><span>Bases</span><b>' + Object.keys(bases).length + '</b></div><div><span>Vacantes</span><b>' + vac + '</b></div></div>' +
          (al.length ? '<div class="mk-mini">' + al.map(function (a) { return '<button type="button" class="mk-mi" data-act="airline" data-id="' + a.id + '">' + logo(a) + '<span>' + esc(a.name) + '</span>' + chipHire(a.id).replace(/ · \d+/, '') + '</button>'; }).join('') + '</div>' : '') +
          '<p class="mk-muted"><b>Bases:</b> ' + (Object.keys(bases).map(function (k) { return k + ' (' + M.AIRPORTS[k][1] + ')'; }).join(', ') || '—') + '</p>' +
          (evs.length ? '<div class="mk-mini">' + evs.map(function (e) { return '<button type="button" class="mk-mi is-ev" data-act="ev" data-id="' + e.id + '"><span>' + esc(e.title) + '</span></button>'; }).join('') + '</div>' : '<p class="mk-muted">Sin noticias de este país todavía.</p>') : '<p class="mk-muted">Aún no hay compañías de este país en el catálogo. El catálogo es ampliable.</p>') + '</div>';
    } else if (X.selAp) {
      var k = X.selAp, ap = M.AIRPORTS[k], ids = M.AIRLINES.filter(function (a) { return M.hubs(a.id).indexOf(k) > -1; });
      h = '<div class="mk-fc"><button type="button" class="mk-x" data-act="clr" aria-label="Cerrar">' + ico('x') + '</button><div class="mk-fc-h"><span class="mk-flag">' + ico('plane') + '</span><div><b>' + k + ' · ' + esc(ap[1]) + '</b><small>' + esc(ap[0]) + ' · ' + esc(cname(ap[2])) + '</small></div></div>' +
        (ids.length ? '<p class="mk-muted">Base de ' + ids.length + ' aerolínea(s) del catálogo:</p><div class="mk-mini">' + ids.map(function (a) { return '<button type="button" class="mk-mi" data-act="airline" data-id="' + a.id + '">' + logo(a) + '<span>' + esc(a.name) + '</span>' + chipHire(a.id).replace(/ · \d+/, '') + '</button>'; }).join('') + '</div>' : '<p class="mk-muted">Destino de las rutas visibles. No es base de ninguna aerolínea del catálogo.</p>') + '</div>';
    }
    F.innerHTML = h; F.classList.toggle('is-on', !!h);
  }
  function clearSel() { X.selAirline = null; X.selCountry = null; X.selOther = null; X.selAp = null; renderFloat(); pushLayers(); }
  function selectAirline(id, fly) {
    clearSel(); X.selAirline = id; var a = AL[id], h = M.hubs(id)[0], ap = M.AIRPORTS[h];
    if (fly !== false && map) map.flyTo({ lon: ap[4], lat: ap[3], k: X.mode === 'globe' ? 2.4 : 2, ms: 1500 });
    renderFloat(); pushLayers(); renderLeft();
  }
  function selectCountry(c, name, lon, lat) {
    clearSel(); if (c) X.selCountry = c; else X.selOther = name || 'País';
    var p = c ? M.COUNTRIES[c] : null; map.flyTo({ lon: p ? p[3] : lon, lat: p ? p[2] : lat, k: X.mode === 'globe' ? 3.2 : 3, ms: 1500 });
    renderFloat(); pushLayers();
  }
  function toast(t, ok) { var e = $('.mk-toast'); e.textContent = t; e.className = 'mk-toast is-on' + (ok === false ? ' is-err' : ''); clearTimeout(H.toast); H.toast = setTimeout(function () { e.classList.remove('is-on'); }, 3600); }
  M._ui = { logo: logo, vcard: vcard, acard: acard, chipHire: chipHire, chipFollow: chipFollow, chipCompat: chipCompat, SRC: SRC, bar: bar, empty: empty, cname: cname, dayLbl: dayLbl, ico: ico };
  M._x = { html: html, get X() { return X; }, get root() { return root; }, set: function (r, m, x) { root = r; map = m; X = x; st = M.state(); }, renderAll: function () { renderAll(); }, renderTop: renderTop, renderLeft: renderLeft, renderRight: renderRight, renderBottom: renderBottom, renderFloat: renderFloat,
    pushLayers: pushLayers, clearSel: clearSel, selectAirline: selectAirline, selectCountry: selectCountry, toast: toast, activeFilters: activeFilters, COLORS: COLORS, NUM2ISO: NUM2ISO, $: $, $$: $$, goalsHtml: goalsHtml };
})();