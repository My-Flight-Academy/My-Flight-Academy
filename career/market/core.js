// My Career · Mercado laboral · núcleo: estado persistente, simulación del mercado, compatibilidad, filtros,
// notificaciones y comunicaciones. Sin DOM. El tiempo del mercado SOLO avanza con M.advanceDays(n)
// (punto de integración con el futuro calendario de My Career); cerrar la página o recargar no genera eventos.
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, AL = M.byId = {};
  M.AIRLINES.forEach(function (a) { AL[a.id] = a; });
  var st = null, saveT = null, syncT = null;

  // ── Utilidades deterministas ──────────────────────────────────────────────
  function hash(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  M.rng = rng; M.hash = hash;

  // ── Persistencia: localStorage por usuario + sincronización opcional con Supabase ──
  function uid() { var s = window._authSession; return s && s.user ? s.user.id : null; }
  function lsKey() { return 'mfa_market_v1:' + (uid() || 'anon'); }
  function blank() {
    return { v: 1, seed: Math.random().toString(36).slice(2, 10), startDate: new Date().toISOString().slice(0, 10), day: 0, prestige: {}, fleetExtra: {}, hubsExtra: {}, hubsClosed: {},
      simRoutes: {}, vacancies: [], vseq: 0, events: [], notifications: [], messages: [], follows: [], goals: [], applications: [], savedSearches: [], compatSeen: {},
      prefs: { regions: [], available: true }, goalHistory: [], updatedAt: 0 };
  }
  M.load = function () {
    var raw = null; try { raw = JSON.parse(localStorage.getItem(lsKey())); } catch (e) {}
    st = raw && raw.v === 1 ? raw : blank();
    if (!st.goalHistory) st.goalHistory = [];
    if (!raw) { init(); save(true); }
    return st;
  };
  M.state = function () { return st || M.load(); };
  function save(now) {
    if (!st) return; st.updatedAt = Date.now();
    clearTimeout(saveT);
    var go = function () {
      st.events = st.events.slice(-300); st.notifications = st.notifications.slice(-200); st.messages = st.messages.slice(-120);
      try { localStorage.setItem(lsKey(), JSON.stringify(st)); } catch (e) {}
      push();
    };
    if (now) go(); else saveT = setTimeout(go, 400);
  }
  M.save = save;
  // Supabase: una sola tabla career_market_state (RLS por usuario). Si no existe o no hay sesión, todo sigue funcionando en local.
  M.sync = { status: 'local', msg: 'Guardado en este navegador' };
  function sb() { return window._sbClient && uid() ? window._sbClient : null; }
  function push() {
    var c = sb(); if (!c) return; clearTimeout(syncT);
    syncT = setTimeout(function () {
      c.from('career_market_state').upsert({ user_id: uid(), state: st, updated_at: new Date().toISOString() }).then(function (r) {
        M.sync = r.error ? { status: 'error', msg: 'Sin sincronizar con la nube (' + (r.error.code || 'error') + ')' } : { status: 'cloud', msg: 'Sincronizado con tu cuenta' };
        if (M.onSync) M.onSync();
      });
    }, 1500);
  }
  M.pull = function () {
    var c = sb(); if (!c) return Promise.resolve(false);
    return c.from('career_market_state').select('state,updated_at').eq('user_id', uid()).maybeSingle().then(function (r) {
      if (r.error) { M.sync = { status: 'error', msg: 'Nube no disponible: se usa el guardado local' }; return false; }
      if (r.data && r.data.state && r.data.state.v === 1 && (r.data.state.updatedAt || 0) > (st.updatedAt || 0)) {
        st = r.data.state; try { localStorage.setItem(lsKey(), JSON.stringify(st)); } catch (e) {}
        M.sync = { status: 'cloud', msg: 'Sincronizado con tu cuenta' }; return true;
      }
      M.sync = { status: 'cloud', msg: 'Sincronizado con tu cuenta' }; push(); return false;
    }).catch(function () { return false; });
  };

  // ── Calendario ficticio (integración futura: el calendario de My Career llamará a advanceDays) ──
  M.gameDate = function (day) { var d = new Date(st.startDate + 'T12:00:00'); d.setDate(d.getDate() + (day == null ? st.day : day)); return d; };
  M.fmtDate = function (day) { return M.gameDate(day).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }); };

  // ── Aerolíneas: estado derivado ───────────────────────────────────────────
  M.prestige = function (id) { var p = st.prestige[id]; return p == null ? AL[id].p : p; };
  M.hubs = function (id) { return AL[id].hubs.filter(function (h) { return !(st.hubsClosed[id] || []).includes(h); }).concat(st.hubsExtra[id] || []); };
  M.fleet = function (id) { return AL[id].fleet.concat(st.fleetExtra[id] || []); };
  M.openVacancies = function (id) { return st.vacancies.filter(function (v) { return v.open && (!id || v.airlineId === id); }); };
  M.isFollowed = function (id) { return st.follows.indexOf(id) > -1; };
  M.hiringState = function (id) { return M.openVacancies(id).length ? 'CONTRATANDO' : 'SIN VACANTES'; };
  M.region = function (id) { return M.COUNTRIES[AL[id].c][1]; };

  // ── Vacantes (SIMULADAS) ──────────────────────────────────────────────────
  var MINH = { fo: { Regional: 250, Nacional: 500, Internacional: 1000, Elite: 1500 }, cpt: { Regional: 1500, Nacional: 2500, Internacional: 3500, Elite: 4500 } };
  M.family = function (s) {
    s = String(s || '').toUpperCase();
    var m = [[/A\s?-?220|BD-500/, 'A220'], [/A\s?-?32|\b32[01]/, 'A320'], [/A\s?-?33|\b33\d/, 'A330'], [/A\s?-?35|\b35\d/, 'A350'], [/A\s?-?38/, 'A380'], [/737|B73/, '737'], [/747|B74/, '747'],
      [/757|B75/, '757'], [/767|B76/, '767'], [/777|B77/, '777'], [/787|B78/, '787'], [/E\s?-?(17|19|JET)|EMB|ERJ/, 'E-JET'], [/ATR/, 'ATR'], [/DASH|DH8|Q400/, 'DASH8'], [/CRJ/, 'CRJ']];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(s)) return m[i][1];
    return null;
  };
  function makeVacancy(a, day, r, forceRole) {
    var cat = M.catStr(M.prestige(a.id)), x = r(), role = forceRole || (x < 0.25 ? 'Cadete de vuelo' : x < 0.75 ? 'Primer Oficial' : 'Capitán');
    var ac = pick(r, M.fleet(a.id)), base = pick(r, M.hubs(a.id)), fam = M.family(ac);
    var minH = role === 'Cadete de vuelo' ? 0 : (role === 'Capitán' ? MINH.cpt : MINH.fo)[cat];
    st.vseq++;
    return { id: 'V' + st.vseq, airlineId: a.id, role: role, aircraft: ac, base: base, createdDay: day, deadlineDay: day + 14 + Math.floor(r() * 30), open: true, sim: true,
      desc: role === 'Cadete de vuelo' ? 'Programa de formación y acceso a línea (vacante simulada del juego).' : role + ' en ' + ac + ' con base en ' + base + ' (vacante simulada del juego).',
      req: { hours: minH, rating: role === 'Cadete de vuelo' ? null : fam, english: 4, englishMandatory: role !== 'Cadete de vuelo', preferHours: Math.round(minH * 1.5), pref: fam } };
  }
  function init() {
    st.day = 0;
    M.AIRLINES.forEach(function (a) {
      var r = rng(st.seed + ':init:' + a.id), n = r() < 0.5 ? 0 : 1 + Math.floor(r() * 3);
      for (var i = 0; i < n; i++) st.vacancies.push(makeVacancy(a, 0, r));
    });
  }

  // ── Perfil real del piloto ────────────────────────────────────────────────
  // hours = horas VERIFICADAS (tabla flights, lectura con la RLS existente). declared = horas del diario (no verificadas).
  // ratings e idiomas no existen todavía en la app: quedan en null ("sin datos"), nunca se inventan.
  M.profile = { loaded: false, hours: null, declared: null, fams: null, ratings: null, languages: null, loggedIn: false };
  M.loadProfile = function () {
    var p = M.profile = { loaded: true, hours: null, declared: null, fams: null, ratings: null, languages: null, loggedIn: !!uid() };
    try {
      if (typeof S !== 'undefined' && S && Array.isArray(S.logs) && typeof lgMin === 'function') {
        var mins = 0, fams = {}; S.logs.forEach(function (l) { mins += lgMin(l) || 0; var f = M.family(l.ac); if (f) fams[f] = 1; });
        p.declared = mins / 60; p.declFams = fams;
      }
    } catch (e) {}
    var c = sb(); if (!c) return Promise.resolve(p);
    return c.from('flights').select('aircraft,duration_seconds,flight_status,verification_status').eq('user_id', uid()).then(function (r) {
      if (r.error || !r.data) return p;
      var sec = 0, fams = {}; r.data.forEach(function (f) { if (f.flight_status === 'completed' && f.verification_status === 'verified' && f.duration_seconds) { sec += f.duration_seconds; var fm = M.family(f.aircraft); if (fm) fams[fm] = 1; } });
      p.hours = sec / 3600; p.fams = fams; return p;
    }).catch(function () { return p; });
  };

  // ── Compatibilidad (NO es probabilidad de contratación) ───────────────────
  // Devuelve estado, puntaje, requisitos cumplidos / faltantes / sin datos y consejos.
  M.compat = function (v) {
    var p = M.profile, items = [], rq = v.req, pr = st.prefs;
    function add(key, label, mand, status, detail) { items.push({ key: key, label: label, mand: mand, status: status, detail: detail }); }
    var h = p.hours;
    add('hours', rq.hours > 0 ? 'Horas verificadas: ' + rq.hours + ' h' : 'Cuenta activa en My Flight Academy', true,
      rq.hours === 0 ? 'met' : h == null ? 'unk' : h >= rq.hours ? 'met' : 'miss',
      rq.hours === 0 ? 'Sin mínimo de horas' : h == null ? (p.loggedIn ? 'No se pudieron leer tus horas verificadas' : 'Inicia sesión para verificar tus horas') : 'Tienes ' + Math.floor(h) + ' h verificadas' + (h < rq.hours ? ' (faltan ' + Math.ceil(rq.hours - h) + ' h)' : ''));
    if (rq.rating) add('rating', 'Habilitación de tipo ' + rq.rating, true, 'unk', 'Tus habilitaciones aún no están registradas en la app');
    add('english', 'Inglés ICAO nivel ' + rq.english, !!rq.englishMandatory, 'unk', 'Tus idiomas aún no están registrados en la app');
    if (rq.pref) { var f = p.fams; add('exp', 'Experiencia en ' + rq.pref, false, f == null ? 'unk' : f[rq.pref] ? 'met' : 'miss', f == null ? 'Sin vuelos verificados para comparar' : f[rq.pref] ? 'Tienes vuelos verificados en esta familia' : 'No tienes vuelos verificados en esta familia'); }
    if (rq.hours > 0) add('pref', 'Horas recomendadas: ' + rq.preferHours + ' h', false, h == null ? 'unk' : h >= rq.preferHours ? 'met' : 'miss', h == null ? 'Sin datos de horas' : 'Tienes ' + Math.floor(h) + ' h verificadas');
    var reg = M.region(v.airlineId);
    add('loc', 'Región preferida: ' + M.REGIONS[reg].n, false, pr.regions.length ? (pr.regions.indexOf(reg) > -1 ? 'met' : 'miss') : 'unk', pr.regions.length ? 'Según tus preferencias de ubicación' : 'No has indicado regiones preferidas');
    add('avail', 'Disponibilidad laboral', false, pr.available ? 'met' : 'miss', pr.available ? 'Marcaste que estás disponible' : 'Marcaste que no estás disponible');
    var mand = items.filter(function (i) { return i.mand; }), comp = items.filter(function (i) { return !i.mand; });
    var w = mand.length + comp.length * 0.5, got = mand.filter(function (i) { return i.status === 'met'; }).length + comp.filter(function (i) { return i.status === 'met'; }).length * 0.5;
    var state = mand.some(function (i) { return i.status === 'miss'; }) ? 'NO COMPATIBLE' : mand.some(function (i) { return i.status === 'unk'; }) ? 'POSIBLE' : 'COMPATIBLE';
    var miss = items.filter(function (i) { return i.status === 'miss'; }), unk = items.filter(function (i) { return i.status === 'unk'; }), met = items.filter(function (i) { return i.status === 'met'; });
    var tips = []; miss.forEach(function (i) { if (i.key === 'hours') tips.push('Acumula y verifica más horas de vuelo.'); if (i.key === 'exp') tips.push('Suma vuelos verificados en ' + rq.pref + '.'); if (i.key === 'loc') tips.push('Esta región no coincide con tus preferencias.'); });
    unk.forEach(function (i) { if (i.mand) tips.push('Faltan datos para evaluar: ' + i.label.toLowerCase() + '.'); });
    return { state: state, score: Math.round(100 * got / (w || 1)), items: items, met: met, miss: miss, unk: unk, tips: tips };
  };
  M.stateOrder = { 'COMPATIBLE': 0, 'POSIBLE': 1, 'NO COMPATIBLE': 2 };

  // ── Filtros y ordenamiento (compartidos por el panel de ofertas y el mapa) ──
  M.defaultFilters = function () { return { region: '', country: '', city: '', base: '', airline: '', category: '', prestigeMin: 0, role: '', aircraft: '', hoursMax: '', compat: '', onlyNew: false, onlyFollowed: false, sort: 'compat' }; };
  M.vacancyMatches = function (v, f) {
    var a = AL[v.airlineId], ap = M.AIRPORTS[v.base];
    if (f.region && M.region(a.id) !== f.region) return false;
    if (f.country && a.c !== f.country) return false;
    if (f.city && !(ap && ap[1].toLowerCase().indexOf(f.city.toLowerCase()) > -1)) return false;
    if (f.base && v.base !== f.base) return false;
    if (f.airline && a.name.toLowerCase().indexOf(f.airline.toLowerCase()) < 0 && a.id !== f.airline.toUpperCase()) return false;
    if (f.category && M.catStr(M.prestige(a.id)) !== f.category) return false;
    if (M.prestige(a.id) < f.prestigeMin) return false;
    if (f.role && v.role !== f.role) return false;
    if (f.aircraft && v.aircraft !== f.aircraft) return false;
    if (f.hoursMax !== '' && v.req.hours > +f.hoursMax) return false;
    if (f.onlyNew && st.day - v.createdDay > 7) return false;
    if (f.onlyFollowed && !M.isFollowed(a.id)) return false;
    if (f.compat && M.compat(v).state !== f.compat) return false;
    return true;
  };
  M.vacancyList = function (f, extra) {
    var L = M.openVacancies().filter(function (v) { return M.vacancyMatches(v, f) && (!extra || extra(v)); });
    var cmp = { compat: function (a, b) { var ca = M.compat(a), cb = M.compat(b); return M.stateOrder[ca.state] - M.stateOrder[cb.state] || cb.score - ca.score; },
      prestige: function (a, b) { return M.prestige(b.airlineId) - M.prestige(a.airlineId); }, recent: function (a, b) { return b.createdDay - a.createdDay; },
      salary: function (a, b) { return M.prestige(b.airlineId) - M.prestige(a.airlineId); } };
    return L.sort(cmp[f.sort] || cmp.compat);
  };
  M.airlineMatches = function (a, f) {
    if (f.region && M.region(a.id) !== f.region) return false;
    if (f.country && a.c !== f.country) return false;
    if (f.category && M.catStr(M.prestige(a.id)) !== f.category) return false;
    if (M.prestige(a.id) < f.prestigeMin) return false;
    if (f.airline && a.name.toLowerCase().indexOf(f.airline.toLowerCase()) < 0 && a.id !== f.airline.toUpperCase()) return false;
    if (f.onlyFollowed && !M.isFollowed(a.id)) return false;
    if (f.base && M.hubs(a.id).indexOf(f.base) < 0) return false;
    if (f.city && !M.hubs(a.id).some(function (h) { return M.AIRPORTS[h][1].toLowerCase().indexOf(f.city.toLowerCase()) > -1; })) return false;
    return true;
  };

  // ── Recomendaciones (explicadas) ──────────────────────────────────────────
  M.recommend = function () {
    var L = M.openVacancies().map(function (v) { return { v: v, c: M.compat(v) }; }).filter(function (x) { return x.c.state !== 'NO COMPATIBLE'; });
    L.sort(function (a, b) { return M.stateOrder[a.c.state] - M.stateOrder[b.c.state] || b.c.score - a.c.score; });
    var seen = {}, out = [];
    L.forEach(function (x) { if (!seen[x.v.airlineId] && out.length < 8) { seen[x.v.airlineId] = 1; out.push(x); } });
    out.forEach(function (x) {
      x.why = (x.c.met.length ? 'Cumples: ' + x.c.met.slice(0, 2).map(function (i) { return i.label; }).join('; ') + '. ' : '') +
        (x.c.unk.length ? 'Faltan datos: ' + x.c.unk.slice(0, 2).map(function (i) { return i.label; }).join('; ') + '. ' : '') + (x.c.tips[0] ? 'Para mejorar: ' + x.c.tips[0] : '');
      x.followed = M.isFollowed(x.v.airlineId);
    });
    return out;
  };

  // ── Objetivos profesionales ───────────────────────────────────────────────
  M.entryReq = function (id) { var cat = M.catStr(M.prestige(id)); return { hours: MINH.fo[cat], role: 'Primer Oficial' }; };
  M.goalProgress = function (id) {
    var rq = M.entryReq(id), h = M.profile.hours, steps = [
      { k: 'Experiencia', st: h == null ? 'unk' : h >= rq.hours ? 'met' : 'miss', ratio: h == null ? null : Math.min(1, h / rq.hours), d: h == null ? 'Sin horas verificadas' : Math.floor(h) + ' / ' + rq.hours + ' h verificadas' },
      { k: 'Habilitación', st: 'unk', ratio: null, d: 'Sin datos de habilitaciones' }, { k: 'Idioma', st: 'unk', ratio: null, d: 'Sin datos de idiomas' },
      { k: 'Requisitos adicionales', st: 'unk', ratio: null, d: 'Se definirán con cada vacante' }];
    var known = steps.filter(function (s) { return s.ratio != null; });
    var elig = steps.every(function (s) { return s.st === 'met'; });
    steps.push({ k: 'Elegibilidad', st: elig ? 'met' : 'unk', ratio: elig ? 1 : null, d: elig ? 'Cumples lo necesario' : 'Pendiente de datos y requisitos' });
    return { pct: known.length ? Math.round(100 * known.reduce(function (a, s) { return a + s.ratio; }, 0) / known.length) : null, steps: steps, req: rq };
  };
  M.intermediates = function (id) {
    var g = M.entryReq(id).hours, ra = M.region(id);
    return M.AIRLINES.filter(function (a) { return a.id !== id && M.hiringState(a.id) === 'CONTRATANDO' && M.prestige(a.id) < M.prestige(id) && M.entryReq(a.id).hours < g; })
      .sort(function (a, b) { return (M.region(b.id) === ra) - (M.region(a.id) === ra) || M.prestige(b.id) - M.prestige(a.id); }).slice(0, 3);
  };
  // Límites del juego: 5 aerolíneas seguidas y 3 objetivos. Si se alcanza el límite, la función devuelve false y deja el motivo en M.lastError.
  M.LIMITS = { follows: 5, goals: 3 }; M.lastError = null;
  M.toggleFollow = function (id) {
    M.lastError = null; var i = st.follows.indexOf(id);
    if (i > -1) { st.follows.splice(i, 1); save(); return false; }
    if (st.follows.length >= M.LIMITS.follows) { M.lastError = 'Solo puedes seguir ' + M.LIMITS.follows + ' aerolíneas a la vez. Deja de seguir una para añadir otra.'; return false; }
    st.follows.push(id); save(); return true;
  };
  // Historial de objetivos: nunca se borra al eliminar o sustituir un objetivo.
  function endGoal(g, reason, newId) {
    var p = M.goalProgress(g.id); (st.goalHistory = st.goalHistory || []).push({ id: g.id, startDay: g.since == null ? null : g.since, startDate: g.sinceDate || null, endDay: st.day, endDate: new Date().toISOString().slice(0, 10), pct: p.pct,
      met: p.steps.filter(function (x) { return x.st === 'met'; }).map(function (x) { return x.k; }), pending: p.steps.filter(function (x) { return x.st !== 'met'; }).map(function (x) { return x.k; }), reason: reason, newId: newId || null });
  }
  M.toggleGoal = function (id) {
    M.lastError = null; var i = st.goals.findIndex(function (g) { return g.id === id; });
    if (i > -1) { var g = st.goals[i]; endGoal(g, 'eliminado'); st.goals.splice(i, 1); if (g.primary && st.goals[0]) st.goals[0].primary = true; save(); return false; }
    if (st.goals.length >= M.LIMITS.goals) { M.lastError = 'Solo puedes tener ' + M.LIMITS.goals + ' objetivos. Sustituye uno para añadir otro.'; return false; }
    st.goals.push({ id: id, primary: !st.goals.length, since: st.day, sinceDate: new Date().toISOString().slice(0, 10) }); save(); return true;
  };
  M.replaceGoal = function (oldId, newId) {
    var i = st.goals.findIndex(function (g) { return g.id === oldId; }); if (i < 0 || st.goals.some(function (g) { return g.id === newId; })) return false;
    var g = st.goals[i]; endGoal(g, 'sustituido', newId); st.goals[i] = { id: newId, primary: g.primary, since: st.day, sinceDate: new Date().toISOString().slice(0, 10) }; save(); return true;
  };
  M.setPrimary = function (id) { st.goals.forEach(function (g) { g.primary = g.id === id; }); save(); };

  // ── Notificaciones y comunicaciones (sin duplicados: id estable por causa) ──
  M.notify = function (n) { if (st.notifications.some(function (x) { return x.id === n.id; })) return false; n.read = false; n.day = n.day == null ? st.day : n.day; st.notifications.push(n); return true; };
  M.message = function (m) { if (st.messages.some(function (x) { return x.id === m.id; })) return false; m.read = false; m.day = m.day == null ? st.day : m.day; m.thread = m.thread || []; st.messages.push(m); return true; };
  M.markRead = function (list, id) { var x = st[list].find(function (y) { return y.id === id; }); if (x && !x.read) { x.read = true; save(); } };
  M.unread = function (list, cat) { return st[list].filter(function (x) { return !x.read && (!cat || x.cat === cat); }).length; };
  M.apply = function (vid) {
    var v = st.vacancies.find(function (x) { return x.id === vid; }); if (!v || !v.open) return { ok: false, msg: 'La vacante ya no está disponible.' };
    var c = M.compat(v); if (c.state === 'NO COMPATIBLE') return { ok: false, msg: 'No cumples un requisito obligatorio de esta vacante.' };
    if (st.applications.some(function (a) { return a.vacancyId === vid; })) return { ok: false, msg: 'Ya registraste una postulación a esta vacante.' };
    st.applications.push({ vacancyId: vid, day: st.day, status: 'pendiente' });
    M.message({ id: 'm:ack:' + vid, airlineId: v.airlineId, dept: 'Recursos Humanos (mensaje automático simulado)', cat: 'rrhh', auto: true, sim: true,
      subject: 'Recibimos tu postulación: ' + v.role, body: 'Hemos registrado tu postulación a «' + v.role + '» (' + AL[v.airlineId].name + ').\n\nEste mensaje es una confirmación automática del universo simulado de My Career. El proceso de selección todavía no está disponible en esta versión y no representa una comunicación real de la aerolínea.' });
    M.notify({ id: 'n:app:' + vid, cat: 'comms', prio: 'normal', title: 'Postulación registrada', text: AL[v.airlineId].name + ' · ' + v.role, link: { t: 'message', id: 'm:ack:' + vid } });
    save(); return { ok: true, msg: 'Postulación registrada (simulada). El proceso de selección llegará en una fase posterior.' };
  };

  // ── Búsquedas guardadas ───────────────────────────────────────────────────
  M.saveSearch = function (name, f) { st.savedSearches.push({ id: 's' + Date.now().toString(36), name: name, filters: JSON.parse(JSON.stringify(f)) }); save(); };
  M.deleteSearch = function (id) { st.savedSearches = st.savedSearches.filter(function (s) { return s.id !== id; }); save(); };

  // ── Simulación del mercado ────────────────────────────────────────────────
  var T = {
    delivery: function (a, r, d) { var t = pick(r, ['Airbus A320', 'Airbus A220', 'Boeing 737', 'Boeing 787', 'Airbus A350', 'Embraer E-Jet', 'ATR 42/72']), x = (st.fleetExtra[a.id] = st.fleetExtra[a.id] || []);
      var cons = ['Flota: se añade «' + t + '» (incorporación simulada).']; if (x.indexOf(t) < 0 && a.fleet.indexOf(t) < 0) x.push(t);
      if (r() < 0.45) { var v = makeVacancy(a, d, r); v.aircraft = t; v.req.rating = v.role === 'Cadete de vuelo' ? null : M.family(t); v.req.pref = M.family(t); st.vacancies.push(v); cons.push('Se abre la vacante «' + v.role + '» para la nueva aeronave.'); }
      return { impact: 'low', title: a.name + ' incorpora un ' + t, summary: 'Suceso simulado: la compañía suma una aeronave a su flota.', reason: 'Plan de renovación de flota del universo simulado.', cons: cons }; },
    hiring: function (a, r, d) { var n = 1 + Math.floor(r() * 2), cons = []; for (var i = 0; i < n; i++) { var v = makeVacancy(a, d, r); st.vacancies.push(v); cons.push('Nueva vacante: ' + v.role + ' · ' + v.aircraft + ' · base ' + v.base + '.'); }
      return { impact: 'med', title: a.name + ' abre un proceso de contratación', summary: 'Suceso simulado: la aerolínea publica ' + n + ' vacante(s).', reason: 'Necesidad de tripulación por demanda estacional simulada.', cons: cons, opened: true }; },
    pause: function (a, r, d) { var o = M.openVacancies(a.id); if (!o.length) return null; o.forEach(function (v) { v.open = false; v.closedDay = d; });
      var cons = [o.length + ' vacante(s) cerradas.'], p = bump(a, -1, d, 'revisión de costos'); if (p) cons.push(p);
      return { impact: 'med', title: a.name + ' pausa su contratación', summary: 'Suceso simulado: la compañía detiene temporalmente la incorporación de pilotos.', reason: 'Revisión de costos operativos simulada.', cons: cons }; },
    route: function (a, r, d) { var hubs = M.hubs(a.id), h = pick(r, hubs), all = Object.keys(M.AIRPORTS), t = pick(r, all), ex = (st.simRoutes[a.id] = st.simRoutes[a.id] || []);
      if (t === h || ex.some(function (x) { return x[1] === t; }) || a.routes.some(function (x) { return x[0] === h && x[1] === t; })) return null; ex.push([h, t]);
      return { impact: 'low', title: a.name + ' anuncia la ruta ' + h + '–' + t, summary: 'Suceso simulado: nueva ruta (se muestra como ruta simulada en el mapa).', reason: 'Expansión de red del universo simulado.', cons: ['Ruta simulada añadida: ' + h + ' → ' + t + '.'] }; },
    prestige: function (a, r, d) { var up = r() < 0.6, p = bump(a, up ? 1 + Math.floor(r() * 2) : -1, d, up ? 'buen desempeño operativo simulado' : 'incidencias operativas simuladas'); if (!p) return null;
      return { impact: 'low', title: up ? a.name + ' mejora su reputación' : a.name + ' sufre un revés de imagen', summary: 'Suceso simulado que afecta el prestigio dentro de My Career.', reason: up ? 'Buen desempeño operativo simulado.' : 'Incidencias operativas simuladas.', cons: [p] }; },
    expansion: function (a, r, d) { var reg = M.region(a.id), cand = Object.keys(M.AIRPORTS).filter(function (k) { return M.hubs(a.id).indexOf(k) < 0 && M.COUNTRIES[M.AIRPORTS[k][2]][1] === reg; });
      var cons = [], nb = cand.length ? pick(r, cand) : null; if (nb) { (st.hubsExtra[a.id] = st.hubsExtra[a.id] || []).push(nb); cons.push('Nueva base simulada: ' + nb + ' (' + M.AIRPORTS[nb][1] + ').'); }
      for (var i = 0; i < 2 + Math.floor(r() * 2); i++) { var v = makeVacancy(a, d, r); if (nb && i === 0) v.base = nb; st.vacancies.push(v); }
      cons.push('Se publican varias vacantes nuevas.'); var p = bump(a, 3, d, 'expansión de operaciones'); if (p) cons.push(p);
      return { impact: 'high', title: a.name + ' anuncia una expansión', summary: 'Suceso simulado: la compañía amplía su operación y contrata tripulación.', reason: 'Crecimiento de demanda simulado en ' + M.REGIONS[reg].n + '.', cons: cons, opened: true }; },
    reduction: function (a, r, d) { var hubs = M.hubs(a.id), cons = [], o = M.openVacancies(a.id); o.forEach(function (v) { v.open = false; v.closedDay = d; }); if (o.length) cons.push(o.length + ' vacante(s) cerradas.');
      if (hubs.length > 1) { var h = hubs[hubs.length - 1]; (st.hubsClosed[a.id] = st.hubsClosed[a.id] || []).push(h); st.hubsExtra[a.id] = (st.hubsExtra[a.id] || []).filter(function (x) { return x !== h; }); cons.push('Cierre de la base simulada ' + h + '.'); }
      var p = bump(a, -4, d, 'reducción de operaciones'); if (p) cons.push(p); if (!cons.length) return null;
      return { impact: 'high', title: a.name + ' reduce operaciones', summary: 'Suceso simulado: recorte de actividad y de contratación.', reason: 'Caída de demanda simulada.', cons: cons }; }
  };
  function bump(a, delta, day, why) {
    var last = st.prestigeDay && st.prestigeDay[a.id]; if (last != null && day - last < 7) return null;
    var old = M.prestige(a.id), nv = Math.max(5, Math.min(98, old + delta)); if (nv === old) return null;
    st.prestige[a.id] = nv; (st.prestigeDay = st.prestigeDay || {})[a.id] = day; return 'Prestigio ' + old + ' → ' + nv + ' (' + why + ').';
  }
  function processDay(d) {
    var r = rng(st.seed + ':d:' + d), k = 0;
    st.vacancies.forEach(function (v) {
      if (v.open && v.deadlineDay < d) { v.open = false; v.closedDay = d; }
      else if (v.open && v.deadlineDay - d === 3 && !v.warned) { v.warned = true; if (M.isFollowed(v.airlineId) || st.goals.some(function (g) { return g.id === v.airlineId; })) M.notify({ id: 'n:close:' + v.id, cat: 'jobs', prio: 'high', day: d, title: 'Vacante próxima a cerrar', text: AL[v.airlineId].name + ' · ' + v.role + ' · cierra en 3 días', link: { t: 'vacancy', id: v.id } }); }
    });
    function fire(kind, impactMin) {
      var a = pick(r, M.AIRLINES), fn = T[kind], res = fn(a, r, d); if (!res) return;
      var ev = { id: 'e' + d + '-' + (k++), day: d, kind: kind, airlineId: a.id, country: a.c, region: M.region(a.id), impact: res.impact, title: res.title, summary: res.summary, reason: res.reason, consequences: res.cons, sim: true };
      st.events.push(ev);
      if (res.impact !== 'low' || M.isFollowed(a.id)) M.notify({ id: 'n:' + ev.id, cat: 'market', prio: res.impact === 'high' ? 'high' : 'normal', day: d, title: ev.title, text: ev.summary, link: { t: 'event', id: ev.id } });
      if (res.opened) {
        var fol = M.isFollowed(a.id) || st.goals.some(function (g) { return g.id === a.id; }), nv = M.openVacancies(a.id).filter(function (v) { return v.createdDay === d; });
        if (fol) M.notify({ id: 'n:jobs:' + ev.id, cat: 'jobs', prio: 'high', day: d, title: 'Nuevas vacantes en ' + a.name, text: nv.length + ' vacante(s) publicadas', link: { t: 'airline', id: a.id } });
        if (fol && nv.some(function (v) { return M.compat(v).state === 'COMPATIBLE'; }) && r() < 0.6) M.message({ id: 'm:inv:' + ev.id, airlineId: a.id, dept: 'Atracción de talento (simulado)', cat: 'invitation', auto: true, sim: true, day: d,
          subject: 'Invitación a conocer nuestras vacantes', body: 'Tu perfil ha llamado la atención de ' + a.name + ' en el universo simulado de My Career. Te invitamos a revisar nuestras nuevas vacantes.\n\nMensaje simulado: no es una comunicación real de la compañía.' }),
          M.notify({ id: 'n:inv:' + ev.id, cat: 'comms', prio: 'high', day: d, title: 'Invitación de ' + a.name, text: 'Revisa tu bandeja de comunicaciones', link: { t: 'message', id: 'm:inv:' + ev.id } });
      }
    }
    if (r() < 0.6) fire(pick(r, ['delivery', 'hiring', 'hiring', 'pause', 'route', 'prestige', 'prestige']));
    if (r() < 0.035) fire(pick(r, ['expansion', 'reduction']));
  }
  // Avanza el calendario ficticio. Procesa cada día pendiente exactamente una vez (máx. 365 por llamada).
  M.advanceDays = function (n) {
    n = Math.max(0, Math.min(365, Math.floor(n) || 0)); var from = st.day;
    for (var i = 0; i < n; i++) processDay(++st.day);
    M.profile.loaded && M.checkCompat(); save(true);
    return { from: from, to: st.day, events: st.events.filter(function (e) { return e.day > from; }).length };
  };
  // Aviso cuando mejora la compatibilidad de una vacante (sin duplicar).
  M.checkCompat = function () {
    M.openVacancies().forEach(function (v) {
      var c = M.compat(v), prev = st.compatSeen[v.id], rank = M.stateOrder[c.state]; st.compatSeen[v.id] = rank;
      if (prev != null && rank < prev && (M.isFollowed(v.airlineId) || st.goals.some(function (g) { return g.id === v.airlineId; })))
        M.notify({ id: 'n:up:' + v.id + ':' + c.state, cat: 'jobs', prio: 'normal', title: 'Mejoró tu compatibilidad', text: AL[v.airlineId].name + ' · ' + v.role + ' ahora es ' + c.state, link: { t: 'vacancy', id: v.id } });
    });
  };

  // ── Noticias: reales (arquitectura preparada) y simuladas ─────────────────
  // Para conectar noticias REALES registra una fuente verificable que devuelva
  // [{ title, summary, url, source, publishedAt, image?, airlineId?, country?, category? }].
  M.news = { sources: [], register: function (fn) { M.news.sources.push(fn); }, fetchReal: function () {
    if (!M.news.sources.length) return Promise.resolve({ items: [], connected: false });
    return Promise.all(M.news.sources.map(function (f) { return Promise.resolve().then(f).catch(function () { return []; }); })).then(function (a) {
      return { items: [].concat.apply([], a).sort(function (x, y) { return new Date(y.publishedAt) - new Date(x.publishedAt); }), connected: true }; });
  } };
  M.search = function (q) {
    q = String(q || '').trim().toLowerCase(); if (q.length < 2) return [];
    var out = [], dn; try { dn = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) {}
    M.AIRLINES.forEach(function (a) { if (a.name.toLowerCase().indexOf(q) > -1 || a.id.toLowerCase() === q || a.icao.toLowerCase() === q) out.push({ t: 'airline', id: a.id, label: a.name, sub: 'Aerolínea · ' + (dn ? dn.of(a.c) : a.c) }); });
    Object.keys(M.AIRPORTS).forEach(function (k) { var p = M.AIRPORTS[k]; if (k.toLowerCase() === q || p[1].toLowerCase().indexOf(q) > -1 || p[0].toLowerCase().indexOf(q) > -1) out.push({ t: 'airport', id: k, label: k + ' · ' + p[1], sub: 'Aeropuerto · ' + p[0] }); });
    Object.keys(M.COUNTRIES).forEach(function (c) { var n = dn ? dn.of(c) : c; if (n.toLowerCase().indexOf(q) > -1) out.push({ t: 'country', id: c, label: n, sub: 'País' }); });
    M.openVacancies().forEach(function (v) { if ((v.role + ' ' + v.aircraft).toLowerCase().indexOf(q) > -1 && out.length < 40) out.push({ t: 'vacancy', id: v.id, label: v.role + ' · ' + AL[v.airlineId].name, sub: 'Vacante · ' + v.aircraft }); });
    return out.slice(0, 12);
  };
})();