// My Career · Aerolíneas · interfaz (parte 2): Mi relación, aeropuerto, modelo, aeronave, fabricantes de aeronaves y de motores, recursos.
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, A = MC.airlines, AL = M.byId, UI = A.ui, esc = UI.esc, cname = UI.cname, fmt = UI.fmt, ico = UI.ico, na = UI.na, val = UI.val, kv = UI.kv, vfc = UI.vfc, ph = UI.ph, logo = UI.logo, mlogo = UI.mlogo, chip = UI.chip, empty = UI.empty, seg = UI.seg, opts = UI.opts;
  UI.ACT = {};
  var S = function () { return UI.state(); }, st = function () { return M.state(); };
  var STATE_CLS = { 'COMPATIBLE': 'ok', 'POSIBLE': 'maybe', 'NO COMPATIBLE': 'no' };

  // ── Mi relación: seguimiento (máx. 5) y objetivos (máx. 3) sobre el sistema de Mercado Laboral ──
  function goalCard(g) {
    var a = AL[g.id], gi = A.goalInfo(g.id), pr = gi.pr, met = pr.steps.filter(function (s) { return s.st === 'met'; }), pend = pr.steps.filter(function (s) { return s.st !== 'met'; });
    return '<div class="al-goal' + (g.primary ? ' is-primary' : '') + '"><div class="al-goal-h">' + logo(a) + '<div><b>' + esc(a.name) + '</b><small>' + (g.primary ? 'Objetivo principal' : 'Objetivo') + (g.sinceDate ? ' · desde ' + g.sinceDate : '') + '</small></div>' + (gi.best ? '<span class="al-chip is-' + STATE_CLS[gi.best.state] + '">' + gi.best.state + '</span>' : chip('SIN VACANTES')) + '</div>' +
      '<div class="al-prog">' + (pr.pct == null ? '<span class="al-muted">Progreso sin datos suficientes</span>' : '<span class="al-bar"><i style="width:' + pr.pct + '%"></i></span><b><span class="al-count" data-to="' + pr.pct + '">0</span>%</b>') + '</div><p class="al-muted">Avance hacia los requisitos. <b>No es la probabilidad de contratación.</b></p>' +
      '<div class="al-two"><div><h4>Requisitos cumplidos</h4>' + (met.length ? '<ul class="al-ul is-ok">' + met.map(function (s) { return '<li>' + esc(s.k) + ': ' + esc(s.d) + '</li>'; }).join('') + '</ul>' : '<p class="al-muted">Ninguno confirmado todavía.</p>') + '</div><div><h4>Requisitos pendientes</h4><ul class="al-ul">' + pend.map(function (s) { return '<li>' + esc(s.k) + ': ' + esc(s.d) + '</li>'; }).join('') + '</ul></div></div>' +
      '<dl class="al-grid is-3">' + kv('Horas de vuelo necesarias', gi.hours + ' h verificadas') + kv('Habilitaciones necesarias', gi.ratings.length ? esc(gi.ratings.join(', ')) + ' (según vacantes abiertas)' : na('Se definen por vacante')) + kv('Experiencia requerida', gi.exp.length ? esc(gi.exp.join(', ')) : na('Se define por vacante')) + kv('Vacantes disponibles', gi.open.length) + '</dl>' +
      '<div class="al-row2">' + (g.primary ? '' : '<button type="button" class="al-btn is-sm" data-act="gprimary" data-id="' + g.id + '">Hacer principal</button>') + '<button type="button" class="al-btn is-ghost is-sm" data-act="open" data-id="' + g.id + '">Ver expediente</button><button type="button" class="al-btn is-ghost is-sm" data-act="jobs" data-id="' + g.id + '">Oportunidades en Mercado Laboral</button><button type="button" class="al-btn is-ghost is-sm" data-act="goal" data-id="' + g.id + '">Quitar objetivo</button></div></div>';
  }
  UI.TABS.mine = function (id) {
    var s = st(), a = AL[id], f = M.isFollowed(id), isG = s.goals.some(function (g) { return g.id === id; }), L = M.LIMITS || { follows: 5, goals: 3 };
    var msgs = s.messages.filter(function (m) { return m.airlineId === id; }).slice().reverse(), evs = s.events.filter(function (e) { return e.airlineId === id; }).slice(-3).reverse(), hist = (s.goalHistory || []).slice().reverse();
    return '<h3 class="al-h3">Seguimiento de aerolíneas <small>' + s.follows.length + ' de ' + L.follows + ' seguidas</small></h3>' +
      '<div class="al-sec"><div class="al-row2"><button type="button" class="al-btn' + (f ? ' is-on' : '') + '" data-act="follow" data-id="' + id + '">' + ico('star') + (f ? 'DEJAR DE SEGUIR' : 'SEGUIR AEROLÍNEA') + '</button><span class="al-muted">Puedes seguir hasta ' + L.follows + ' aerolíneas a la vez; seguir no implica tenerla como objetivo.</span></div>' +
      (s.follows.length ? '<div class="al-chips">' + s.follows.map(function (x) { return '<button type="button" class="al-chip is-btn" data-act="open" data-id="' + x + '">' + esc(AL[x].name) + '</button>'; }).join('') + '</div>' : '<p class="al-muted">No sigues ninguna aerolínea.</p>') + '</div>' +
      '<h3 class="al-h3">Anuncios y comunicaciones <small>mediante el centro de notificaciones existente</small></h3><div class="al-sec">' +
      '<p class="al-muted">Las vacantes, invitaciones, mensajes y sucesos de esta aerolínea llegan al <b>único</b> centro de notificaciones y comunicaciones del Mercado Laboral; aquí no hay un sistema paralelo.</p>' +
      (msgs.length ? '<ul class="al-ul">' + msgs.slice(0, 3).map(function (m) { return '<li>' + esc(m.subject) + ' <small class="al-muted">' + M.fmtDate(m.day) + ' · simulado</small></li>'; }).join('') + '</ul>' : '<p class="al-muted">Sin mensajes de esta aerolínea.</p>') +
      (evs.length ? '<ul class="al-ul">' + evs.map(function (e) { return '<li>' + esc(e.title) + ' <small class="al-muted">' + M.fmtDate(e.day) + ' · suceso simulado</small></li>'; }).join('') + '</ul>' : '') +
      '<div class="al-row2"><button type="button" class="al-btn is-ghost is-sm" data-act="notif">Abrir centro de notificaciones</button><button type="button" class="al-btn is-ghost is-sm" data-act="msgs" data-id="' + id + '">Abrir comunicaciones</button></div></div>' +
      '<h3 class="al-h3">Objetivos profesionales <small>' + s.goals.length + ' de ' + L.goals + '</small></h3>' +
      '<div class="al-row2"><button type="button" class="al-btn' + (isG ? ' is-on' : '') + '" data-act="goal" data-id="' + id + '">' + ico('target') + (isG ? 'QUITAR COMO OBJETIVO' : 'FIJAR COMO OBJETIVO') + '</button><span class="al-muted">Hasta ' + L.goals + ' objetivos (uno principal). Puedes tener como objetivo una aerolínea que no sigues.</span></div>' +
      (s.goals.length ? s.goals.map(goalCard).join('') : empty('Sin objetivos', 'Fija hasta 3 aerolíneas. El progreso, la compatibilidad y las vacantes se calculan con el sistema existente de Mercado Laboral.')) +
      '<h3 class="al-h3">Historial de objetivos</h3>' + (hist.length ? '<div class="al-hist">' + hist.map(function (h) {
        return '<div class="al-hist-i"><b>' + esc(AL[h.id].name) + '</b> ' + chip(h.reason === 'sustituido' ? 'Sustituido' : 'Eliminado') + '<dl class="al-grid is-3">' + kv('Inicio', h.startDate || na('No registrado')) + kv('Fin', h.endDate) + kv('Porcentaje alcanzado', h.pct == null ? na('Sin datos') : h.pct + '%') + '</dl><p class="al-muted"><b>Cumplidos:</b> ' + esc((h.met || []).join(', ') || 'Ninguno') + ' · <b>Pendientes:</b> ' + esc((h.pending || []).join(', ') || 'Ninguno') + (h.newId ? ' · <b>Objetivo nuevo:</b> ' + esc(AL[h.newId].name) : '') + '</p></div>';
      }).join('') + '</div>' : empty('Aún no hay objetivos anteriores', 'Cuando sustituyas o elimines un objetivo, se conservará aquí con su evolución.'));
  };
  UI.ACT.goal = function (t, cur) {
    var id = t.dataset.id, s = st(); M.toggleGoal(id);
    if (M.lastError) { // límite alcanzado: elegir cuál sustituir
      var d = '<h3>Ya tienes ' + (M.LIMITS || { goals: 3 }).goals + ' objetivos</h3><p class="al-muted">Elige cuál sustituir por <b>' + esc(AL[id].name) + '</b>. El anterior se conserva en el historial.</p>' + s.goals.map(function (g) { return '<button type="button" class="al-btn is-ghost" data-act="greplace" data-old="' + g.id + '" data-id="' + id + '">Sustituir ' + esc(AL[g.id].name) + (g.primary ? ' (principal)' : '') + '</button>'; }).join('') + '<button type="button" class="al-link" data-act="dlgx">Cancelar</button>';
      UI.dialog(d); return;
    }
    UI.toast(s.goals.some(function (g) { return g.id === id; }) ? 'Objetivo guardado: ' + AL[id].name : 'Objetivo eliminado (queda en el historial)'); UI.render(true);
  };
  UI.ACT.greplace = function (t) { M.replaceGoal(t.dataset.old, t.dataset.id); UI.dialog(''); UI.toast('Objetivo sustituido; el anterior quedó en el historial'); UI.render(true); };
  UI.ACT.dlgx = function () { UI.dialog(''); };
  UI.ACT.gprimary = function (t) { M.setPrimary(t.dataset.id); UI.render(true); };
  UI.ACT.notif = function () { var go = function () { return MC.openMarket().then(function () { if (M.openNotifications) M.openNotifications(); }); }; UI.close(); go(); };
  UI.ACT.msgs = function (t) { var id = t.dataset.id, go = function () { return MC.openMarket().then(function () { if (M.openMessages) M.openMessages(id); }); }; UI.close(); go(); };

  // ── Aeropuerto ────────────────────────────────────────────────────────────
  UI.VIEWS.airport = function (p) {
    var x = A.airport(p.id), al = p.al ? AL[p.al] : null, T = { principal: 'Hub principal', secondary: 'Hub secundario', operating: 'Base operativa', airports: 'Aeropuerto de operación' };
    var cat = al ? (p.t ? T[p.t] : (function () { var b = A.bases(al.id); return b.principal.indexOf(x.iata) > -1 ? T.principal : b.secondary.indexOf(x.iata) > -1 ? T.secondary : T.airports; })()) : null;
    var rs = al ? A.routes(al.id).filter(function (r) { return r.from.iata === x.iata || r.to.iata === x.iata; }) : [], users = M.AIRLINES.filter(function (a) { return a.hubs.indexOf(x.iata) > -1; });
    return '<div class="al-title"><h1>' + esc(x.name || x.short) + '</h1><p>' + x.iata + ' · ' + (x.icao || 'OACI pendiente') + ' · ' + esc(x.city) + ', ' + esc(cname(x.c)) + '</p></div>' + ph('career/airlines/assets/photos/airports/' + x.iata + '.jpg', 'Fotografía real pendiente · ' + x.iata + '.jpg', 'is-wide') +
      '<dl class="al-grid">' + kv('Nombre oficial', x.name ? esc(x.name) + ' ' + vfc : na()) + kv('OACI', x.icao ? x.icao + ' ' + vfc : na()) + kv('IATA', x.iata) + kv('Ciudad', esc(x.city)) + kv('País', esc(cname(x.c))) + kv('Categoría dentro de ' + (al ? esc(al.name) : 'la aerolínea'), cat ? cat + ' <small class="al-muted">(según catálogo)</small>' : na('Selecciona una aerolínea')) + kv('Designación como base o hub', na()) + '</dl>' +
      (al ? '<h3 class="al-h3">Operaciones y destinos de ' + esc(al.name) + '</h3>' + (rs.length ? '<div class="al-chips">' + rs.map(function (r) { var o = r.from.iata === x.iata ? r.to : r.from; return '<button type="button" class="al-chip is-btn" data-act="apt" data-id="' + o.iata + '" data-al="' + al.id + '">' + x.iata + ' ⇄ ' + o.iata + ' · ' + fmt(r.dist) + ' km (calc.)</button>'; }).join('') + '</div>' : empty('Sin rutas documentadas desde/hacia este aeropuerto', 'Pendiente de información.')) : '') +
      (users.length ? '<h3 class="al-h3">Aerolíneas con este aeropuerto como hub en el catálogo</h3><div class="al-chips">' + users.map(function (a) { return '<button type="button" class="al-chip is-btn" data-act="open" data-id="' + a.id + '">' + esc(a.name) + '</button>'; }).join('') + '</div>' : '') +
      '<h3 class="al-h3">Aeronaves asignadas</h3>' + empty('Pendiente de información', 'Se distinguirá entre aeronaves permanentemente basadas y aeronaves que solo visitan el aeropuerto (modelos, cantidades confirmadas o estimadas, matrículas conocidas y fecha de referencia). Una aeronave que aterriza aquí no se asume basada aquí.') + UI.srcBlock('ap:' + x.iata, 'Nombre oficial y OACI: conocimiento general ' + vfc + '. Coordenadas y nombre corto: catálogo del Mercado Laboral.');
  };

  // ── Modelo (expediente técnico central) ───────────────────────────────────
  var specRows = function (v) {
    var eng = v.eng.map(function (x) { var e = A.eng[x[0]], m = A.emfr[e.mfr]; return '<button type="button" class="al-lnk" data-act="engine" data-id="' + esc(e.id) + '">' + esc(e.id) + '</button> <small class="al-muted">(' + (x[1] === 'only' ? 'único motor ofrecido' : 'opción ofrecida') + ')</small>'; });
    return [['Primer vuelo', v.ff ? v.ff : null], ['Entrada en servicio', v.eis ? v.eis : null], ['Longitud', v.len != null ? fmt(v.len) + ' m' : null], ['Altura', v.h != null ? fmt(v.h) + ' m' : null], ['Envergadura', v.span != null ? fmt(v.span) + ' m' : null], ['MTOW', v.mtow != null ? fmt(v.mtow) + ' kg' : null],
      ['Alcance', v.range != null ? fmt(v.range) + ' km (según configuración)' : null], ['Velocidad de crucero', v.cruise], ['Techo de servicio', v.ceil != null ? fmt(v.ceil) + ' ft' : null], ['Capacidad de combustible', v.fuel != null ? fmt(v.fuel) + ' L' : null], ['Capacidad máxima certificada', v.pax != null ? fmt(v.pax) + ' pasajeros' : null]]
      .map(function (r) { return kv(r[0], r[1] == null ? na() : esc(r[1])); }).join('') + kv('Motores', eng.length ? eng.join('<br>') : na('Varias opciones: pendiente de información')) + kv('Fabricante de motores', v.eng.length ? Array.from(new Set(v.eng.map(function (x) { return A.emfr[A.eng[x[0]].mfr].name; }))).map(esc).join(', ') : na());
  };
  UI.VIEWS.model = function (p) {
    var f = A.fam[p.id], m = A.mfr[f.mfr], vs = A.famVars(f.id), al = p.from ? AL[p.from] : null, ops = A.operators(f.id);
    return '<div class="al-title"><small class="al-muted"><button type="button" class="al-lnk" data-act="mfr" data-id="' + m.id + '">' + esc(m.name) + '</button> · ' + esc(f.role) + '</small><h1>' + esc(f.name) + '</h1><p>' + chip(f.status || 'Estado de producción: pendiente', f.status === 'En producción' ? 'ok' : '') + ' ' + vfc + '</p></div>' +
      '<div class="al-gal">' + ph('career/airlines/assets/photos/models/' + A.imgKey(vs[0] ? vs[0].id : f.id) + '.jpg', 'Exterior real pendiente', '') + ph('career/airlines/assets/photos/models/' + A.imgKey(vs[0] ? vs[0].id : f.id) + '-cabina.jpg', 'Cabina de pasajeros: pendiente', '') + ph('career/airlines/assets/photos/models/' + A.imgKey(vs[0] ? vs[0].id : f.id) + '-cockpit.jpg', 'Cabina de pilotos: pendiente', '') + '</div>' +
      (al ? '<div class="al-banner">Estás viendo este modelo desde <b>' + esc(al.name) + '</b>. Configuración de cabina, clases y distribución de asientos de la aerolínea: <b>Pendiente de información</b> (aquí se muestran solo especificaciones generales del fabricante).</div>' : '') +
      '<h3 class="al-h3">Variantes documentadas <small>' + vs.length + '</small></h3>' + (vs.map(function (v) { return '<section class="al-sec"><div class="al-vh"><h3>' + esc(v.name) + '</h3><small class="al-muted">Designación: ' + esc(f.name) + ' · variante ' + esc(v.name) + '</small></div><h4>Especificaciones generales del fabricante ' + vfc + '</h4><dl class="al-grid is-3">' + specRows(v) + '</dl></section>'; }).join('') || empty('Sin variantes documentadas', A.pending)) +
      '<h3 class="al-h3">Uso dentro de aerolíneas</h3><dl class="al-grid is-3">' + kv('Unidades por aerolínea', na()) + kv('Matrículas', na()) + kv('Fecha de referencia', na()) + '</dl>' +
      '<h3 class="al-h3">Aerolíneas que lo operan <small>según el catálogo del Mercado Laboral</small></h3>' + (ops.length ? '<div class="al-chips">' + ops.map(function (a) { return '<button type="button" class="al-chip is-btn" data-act="open" data-id="' + a.id + '">' + esc(a.name) + '</button>'; }).join('') + '</div>' : empty('Ninguna del catálogo', 'Ninguna aerolínea registrada opera este modelo.')) + UI.srcBlock('model:' + f.id);
  };
  UI.ACT.engine = function (t) { UI.go('engine', { id: t.dataset.id }); };
  UI.VIEWS.aircraft = function (p) {
    var x = (A.AIRCRAFT || []).find(function (a) { return a.reg === p.id; });
    if (!x) return empty('Aeronave no encontrada', 'No hay aeronaves individuales cargadas. No se inventan matrículas ni números MSN.');
    return '<div class="al-title"><h1>' + esc(x.reg) + '</h1><p>MSN ' + val(x.msn) + ' · ' + val(x.model) + '</p></div><dl class="al-grid">' + kv('Fecha de fabricación', val(x.built)) + kv('Entrega a la aerolínea', val(x.delivered)) + kv('Estado', val(x.status)) + kv('Operadores anteriores', val(x.prev)) + kv('Motores instalados', val(x.engines)) + '</dl>' + UI.srcBlock('ac:' + x.reg);
  };

  // ── Directorio de fabricantes de aeronaves ────────────────────────────────
  var mf = function () { return S().mdir; };
  function mfrFiltered() {
    var d = mf(), q = (d.q || '').trim().toLowerCase(), f = d.f;
    return A.MFR.filter(function (m) {
      var fams = A.mfrFamilies(m.id), names = fams.map(function (x) { return x.name; }).concat(fams.reduce(function (a, x) { return a.concat(A.famVars(x.id).map(function (v) { return v.name; })); }, []), m.hist).join(' ').toLowerCase();
      if (q && (m.name + ' ' + names).toLowerCase().indexOf(q) < 0) return false;
      if (f.era === 'actual' && m.status.indexOf('Histórica') === 0) return false; if (f.era === 'hist' && m.status.indexOf('Histórica') !== 0) return false;
      if (f.kind && m.kind !== f.kind) return false; if (f.fam && !fams.some(function (x) { return x.id === f.fam; })) return false;
      if (f.model && !fams.some(function (x) { return A.famVars(x.id).some(function (v) { return v.id === f.model; }); })) return false;
      if (f.prod && !fams.some(function (x) { return x.status === f.prod; })) return false; if (f.engine && A.mfrEngineTypes(m.id).indexOf(f.engine) < 0) return false;
      return true;
    });
  }
  UI.VIEWS['dir-mfr'] = function () {
    var d = mf();
    return '<div class="al-title"><h1>Fabricantes de aeronaves</h1><p>Aviones de ala fija: comerciales, regionales, de carga y ejecutivos. Sin helicópteros ni aeronaves militares.</p></div><div class="al-stats"></div>' +
      '<div class="al-ctl"><label class="al-search">' + ico('search') + '<input type="text" data-k="mq" value="' + esc(d.q) + '" placeholder="Fabricante, familia o modelo" aria-label="Buscar fabricante"></label>' +
      '<select data-mf="era">' + opts([['actual', 'Actual'], ['hist', 'Histórico']], d.f.era, 'Toda época') + '</select><select data-mf="kind">' + opts([['Comercial', 'Comercial'], ['Regional', 'Regional'], ['Negocios', 'Aviación de negocios']], d.f.kind, 'Toda categoría') + '</select>' +
      '<select data-mf="fam">' + opts(A.FAM.map(function (x) { return [x.id, x.name]; }), d.f.fam, 'Toda familia') + '</select><select data-mf="model">' + opts(A.VAR.map(function (x) { return [x.id, x.name]; }), d.f.model, 'Todo modelo') + '</select>' +
      '<select data-mf="prod">' + opts([['En producción', 'En producción'], ['Producción finalizada', 'Producción finalizada']], d.f.prod, 'Todo estado de producción') + '</select><select data-mf="engine">' + opts([['Turbofán', 'Turbofán'], ['Turbohélice', 'Turbohélice']], d.f.engine, 'Todo tipo de motor') + '</select><button type="button" class="al-btn is-ghost" data-act="mclear">Limpiar filtros</button></div><div class="al-res"></div>';
  };
  function mfrResults() {
    var L = mfrFiltered(), fam = L.reduce(function (n, m) { return n + A.mfrFamilies(m.id).length; }, 0), mod = L.reduce(function (n, m) { return n + A.mfrFamilies(m.id).reduce(function (k, f) { return k + A.famVars(f.id).length; }, 0); }, 0);
    UI.part('.al-stats', [['Fabricantes', L.length], ['Activos', L.filter(function (m) { return m.status.indexOf('Histórica') !== 0; }).length], ['Familias con expediente', fam], ['Modelos con ficha técnica', mod]].map(function (x) { return '<div class="al-stat"><b class="al-count" data-to="' + x[1] + '">0</b><span>' + x[0] + '</span></div>'; }).join(''));
    UI.part('.al-res', L.length ? '<div class="al-cards is-sm">' + L.map(function (m) {
      var fs = A.mfrFamilies(m.id), ms = fs.reduce(function (a, f) { return a.concat(A.famVars(f.id).map(function (v) { return v.name; })); }, []).slice(0, 4).concat(m.hist.slice(0, 2));
      return '<button type="button" class="al-card" data-act="mfr" data-id="' + m.id + '">' + ph('career/airlines/assets/photos/sections/' + m.id + '.jpg', 'Fotografía real pendiente') + '<div class="al-card-b"><div class="al-card-h">' + mlogo(m.id, m.name, 'logos-mfr') + '<span><b>' + esc(m.name) + '</b><small>' + esc(m.country) + (m.hq ? ' · ' + esc(m.hq) : '') + '</small></span></div><div class="al-chips">' + chip(m.status, m.status.indexOf('Histórica') === 0 ? 'muted' : 'ok') + chip(m.kind, 'blue') + '</div><div class="al-card-m"><span>Especialización</span><b>' + esc(m.spec) + '</b></div><div class="al-card-m"><span>Familias</span><b>' + esc(fs.map(function (f) { return f.name; }).join(', ') || 'Sin expediente aún') + '</b></div><div class="al-card-m"><span>Modelos principales</span><b>' + esc(ms.join(', ') || A.pending) + '</b></div></div></button>';
    }).join('') + '</div>' : empty('Ningún fabricante coincide', 'Prueba a limpiar los filtros.'));
  }
  UI.POST['dir-mfr'] = mfrResults;
  UI.ACT.mclear = function () { S().mdir.q = ''; S().mdir.f = {}; UI.render(true); };
  UI.VIEWS.mfr = function (p) {
    var m = A.mfr[p.id], fs = A.mfrFamilies(m.id), ops = A.operatorsOfMfr(m.id), dev = A.DEV[m.id] || [], hasV = A.VF['mfr:' + m.id];
    return '<div class="al-dh">' + mlogo(m.id, m.name, 'logos-mfr') + '<div class="al-dh-t"><h1>' + esc(m.name) + '</h1><p>' + esc(m.spec) + '</p></div></div>' + ph('career/airlines/assets/photos/sections/' + m.id + '.jpg', 'Fotografía real pendiente · ' + m.id + '.jpg', 'is-wide') +
      '<div class="al-banner">' + vfc + ' ' + (hasV ? 'El estado operacional está <b>verificado</b> con la fuente indicada abajo; el resto de campos, ' : 'Estos datos ') + 'provienen de conocimiento general sin cita documental.</div>' +
      '<dl class="al-grid">' + kv('País', esc(m.country)) + kv('Sede', val(m.hq)) + kv('Año de fundación', val(m.founded)) + kv('Estado operacional', esc(m.status) + (hasV ? ' <span class="al-ok">✓ verificado</span>' : '')) + kv('Especialización', esc(m.spec)) + kv('Identidad corporativa', na()) + '</dl>' +
      '<h3 class="al-h3">Historia</h3><p class="al-p">' + na('Historia resumida: pendiente de información') + '</p>' +
      '<h3 class="al-h3">Familias y modelos actuales con expediente</h3>' + (fs.length ? '<div class="al-models">' + fs.map(function (f) { var vs = A.famVars(f.id); return '<button type="button" class="al-model" data-act="model" data-id="' + f.id + '">' + ph('career/airlines/assets/photos/models/' + A.imgKey(vs[0] ? vs[0].id : f.id) + '.jpg', 'Foto pendiente', 'is-mini') + '<div class="al-model-b"><small>' + esc(f.role) + ' · ' + esc(f.status || 'Producción: pendiente') + '</small><b>' + esc(f.name) + '</b><div class="al-model-m"><span>Variantes</span><i>' + esc(vs.map(function (v) { return v.name; }).join(', ') || A.pending) + '</i></div></div></button>'; }).join('') + '</div>' : empty('Sin familias con expediente todavía', 'Pendiente de información.')) +
      '<h3 class="al-h3">Modelos históricos o de otras líneas <small>sin expediente técnico aún</small></h3>' + (m.hist.length ? '<div class="al-chips">' + m.hist.map(function (h) { return chip(h); }).join('') + '</div>' : '<p class="al-muted">' + A.pending + '</p>') +
      '<h3 class="al-h3">Programas en desarrollo</h3>' + (dev.length ? '<div class="al-chips">' + dev.map(function (h) { return chip(h, 'blue'); }).join('') + ' ' + vfc + '</div>' : '<p class="al-muted">' + A.pending + '</p>') +
      '<h3 class="al-h3">Aerolíneas que operan sus aeronaves <small>según el catálogo</small></h3>' + (ops.length ? '<div class="al-chips">' + ops.map(function (a) { return '<button type="button" class="al-chip is-btn" data-act="open" data-id="' + a.id + '">' + esc(a.name) + '</button>'; }).join('') + '</div>' : '<p class="al-muted">Ninguna del catálogo.</p>') + UI.srcBlock('mfr:' + m.id);
  };

  // ── Directorio de fabricantes de motores ──────────────────────────────────
  var ef = function () { return S().edir; };
  function emFiltered() {
    var d = ef(), q = (d.q || '').trim().toLowerCase(), f = d.f;
    return A.EMFR.filter(function (m) {
      var es = A.ENG.filter(function (e) { return e.mfr === m.id; });
      if (q && (m.name + ' ' + es.map(function (e) { return e.id + ' ' + e.fam; }).join(' ')).toLowerCase().indexOf(q) < 0) return false;
      if (f.status && m.status !== f.status) return false; if (f.type && !es.some(function (e) { return e.type === f.type; })) return false; return true;
    });
  }
  UI.VIEWS['dir-eng'] = function () {
    var d = ef();
    return '<div class="al-title"><h1>Fabricantes de motores</h1><p>Motores de la aviación civil de ala fija. La compatibilidad distingue entre opción ofrecida, motor instalado en la variante y motor usado por una aerolínea.</p></div><div class="al-stats"></div>' +
      '<div class="al-ctl"><label class="al-search">' + ico('search') + '<input type="text" data-k="eq" value="' + esc(d.q) + '" placeholder="Fabricante, familia o motor" aria-label="Buscar motor"></label><select data-ef="status">' + opts([['Activa', 'Activo']], d.f.status, 'Todo estado') + '</select><select data-ef="type">' + opts([['Turbofán', 'Turbofán'], ['Turbohélice', 'Turbohélice']], d.f.type, 'Todo tipo de motor') + '</select><button type="button" class="al-btn is-ghost" data-act="eclear">Limpiar filtros</button></div><div class="al-res"></div>';
  };
  function emResults() {
    var L = emFiltered(), n = L.reduce(function (k, m) { return k + A.ENG.filter(function (e) { return e.mfr === m.id; }).length; }, 0);
    UI.part('.al-stats', [['Fabricantes', L.length], ['Modelos de motor', n], ['Familias', Array.from(new Set([].concat.apply([], L.map(function (m) { return A.ENG.filter(function (e) { return e.mfr === m.id; }).map(function (e) { return e.fam; }); })))).length]].map(function (x) { return '<div class="al-stat"><b class="al-count" data-to="' + x[1] + '">0</b><span>' + x[0] + '</span></div>'; }).join(''));
    UI.part('.al-res', L.length ? '<div class="al-cards is-sm">' + L.map(function (m) {
      var es = A.ENG.filter(function (e) { return e.mfr === m.id; }), fam = Array.from(new Set(es.map(function (e) { return e.fam; })));
      return '<button type="button" class="al-card" data-act="emfr" data-id="' + m.id + '">' + ph('career/airlines/assets/photos/sections/engines.jpg', 'Fotografía real pendiente') + '<div class="al-card-b"><div class="al-card-h">' + mlogo(m.id, m.name, 'logos-engine') + '<span><b>' + esc(m.name) + '</b><small>' + esc(m.country) + '</small></span></div><div class="al-chips">' + chip(m.status, 'ok') + '</div><div class="al-card-m"><span>Actividad</span><b>' + esc(m.spec) + '</b></div><div class="al-card-m"><span>Familias de motores</span><b>' + esc(fam.join(', ') || A.pending) + '</b></div><div class="al-card-m"><span>Modelos con ficha</span><b>' + es.length + '</b></div></div></button>';
    }).join('') + '</div>' : empty('Ningún fabricante coincide', 'Prueba a limpiar los filtros.'));
  }
  UI.POST['dir-eng'] = emResults;
  UI.ACT.eclear = function () { S().edir.q = ''; S().edir.f = {}; UI.render(true); };
  UI.ACT.emfr = function (t) { UI.go('emfr', { id: t.dataset.id }); };
  UI.VIEWS.emfr = function (p) {
    var m = A.emfr[p.id], es = A.ENG.filter(function (e) { return e.mfr === m.id; }), fams = Array.from(new Set(es.map(function (e) { return e.fam; }))), hasV = A.VF['emfr:' + m.id];
    return '<div class="al-dh">' + mlogo(m.id, m.name, 'logos-engine') + '<div class="al-dh-t"><h1>' + esc(m.name) + '</h1><p>' + esc(m.spec) + '</p></div></div>' + ph('career/airlines/assets/photos/sections/engines.jpg', 'Fotografía real pendiente', 'is-wide') +
      '<div class="al-banner">' + vfc + ' ' + (hasV ? 'El estado actual y los propietarios están <b>verificados</b> con la fuente indicada abajo; el resto, ' : 'Estos datos ') + 'provienen de conocimiento general sin cita documental.</div>' +
      '<dl class="al-grid">' + kv('País', esc(m.country)) + kv('Sede', val(m.hq)) + kv('Año de fundación', val(m.founded)) + kv('Estado', esc(m.status) + (hasV ? ' <span class="al-ok">✓ verificado</span>' : '')) + kv('Actividad', esc(m.spec)) + kv('Evolución tecnológica', na()) + '</dl><h3 class="al-h3">Historia</h3><p class="al-p">' + na('Historia resumida: pendiente de información') + '</p>' +
      '<h3 class="al-h3">Familias y modelos</h3>' + (fams.map(function (f) { return '<section class="al-sec"><h3>' + esc(f) + '</h3><div class="al-chips">' + es.filter(function (e) { return e.fam === f; }).map(function (e) { return '<button type="button" class="al-chip is-btn" data-act="engine" data-id="' + esc(e.id) + '">' + esc(e.id) + '</button>'; }).join('') + '</div></section>'; }).join('') || empty('Sin modelos con ficha todavía', A.pending)) +
      (m.hist.length ? '<h3 class="al-h3">Modelos históricos <small>sin ficha técnica aún</small></h3><div class="al-chips">' + m.hist.map(function (h) { return chip(h); }).join('') + '</div>' : '') + UI.srcBlock('emfr:' + m.id);
  };
  UI.TITLE.engine = function (p) { return p.id; };
  UI.VIEWS.engine = function (p) {
    var e = A.eng[p.id], m = A.emfr[e.mfr], vs = A.engineVars(e.id), users = A.engineUsers(e.id);
    return '<div class="al-title"><small class="al-muted"><button type="button" class="al-lnk" data-act="emfr" data-id="' + m.id + '">' + esc(m.name) + '</button> · ' + esc(e.fam) + '</small><h1>' + esc(e.id) + '</h1><p>' + chip(e.status, e.status === 'En producción' ? 'ok' : '') + ' ' + vfc + '</p></div>' +
      ph('career/airlines/assets/photos/engines/' + A.imgKey(e.id) + '.jpg', 'Fotografía real pendiente · ' + A.imgKey(e.id) + '.jpg', 'is-wide') +
      '<dl class="al-grid">' + kv('Designación exacta', esc(e.id)) + kv('Fabricante', esc(m.name)) + kv('Familia', esc(e.fam)) + kv('Tipo de motor', esc(e.type)) + kv(e.type === 'Turbohélice' ? 'Potencia' : 'Empuje', val(e.thrust)) + kv('Diámetro del fan', val(e.fan)) + kv('Longitud', na()) + kv('Peso', na()) + kv('Consumo específico publicado', na()) + kv('Estado', esc(e.status)) + '</dl>' +
      '<h3 class="al-h3">Aeronaves compatibles <small>relación declarada por variante</small></h3>' + (vs.length ? '<div class="al-chips">' + vs.map(function (x) { return '<button type="button" class="al-chip is-btn" data-act="model" data-id="' + x.v.fam + '">' + esc(x.v.name) + ' · ' + (x.rel === 'only' ? 'único motor ofrecido' : 'opción ofrecida') + '</button>'; }).join('') + '</div><p class="al-muted">«Opción ofrecida» no significa que una aerolínea concreta lo haya instalado.</p>' : empty('Sin aeronaves relacionadas', A.pending)) +
      '<h3 class="al-h3">Aerolíneas que lo utilizan</h3>' + (users.length ? '<p class="al-muted">Solo se listan aerolíneas que operan una variante para la que este es el <b>único</b> motor ofrecido (no es una suposición por compatibilidad).</p><div class="al-chips">' + users.map(function (a) { return '<button type="button" class="al-chip is-btn" data-act="open" data-id="' + a.id + '">' + esc(a.name) + '</button>'; }).join('') + '</div>' : empty('Pendiente de información', 'Hay varias opciones de motor para las variantes compatibles: no se afirma qué aerolínea usa este motor sin documentación.')) + UI.srcBlock('eng:' + e.id);
  };

  // ── Lista exacta de recursos visuales ─────────────────────────────────────
  UI.VIEWS.res = function () {
    var R = A.resources(), g = {}; R.forEach(function (r) { (g[r.g] = g[r.g] || []).push(r); });
    return '<div class="al-title"><h1>Recursos visuales por conseguir</h1><p>No hay imágenes generadas por IA ni logotipos inventados: cada archivo que falta muestra un espacio reservado. Total: <b>' + R.length + '</b> archivos.</p></div><div class="al-row2"><button type="button" class="al-btn" data-act="rescopy">Copiar lista (CSV)</button></div>' +
      Object.keys(g).map(function (k) { return '<section class="al-sec"><h3>' + esc(k) + ' <small>' + g[k].length + '</small></h3><div class="al-tw"><table class="al-table"><thead><tr><th>Archivo</th><th>Carpeta</th><th>Qué debe mostrar</th><th>Proporción</th></tr></thead><tbody>' + g[k].map(function (r) { return '<tr><td><code>' + esc(r.file) + '</code></td><td><code>' + esc(r.dir) + '</code></td><td>' + esc(r.what) + '</td><td>' + esc(r.ratio) + '</td></tr>'; }).join('') + '</tbody></table></div></section>'; }).join('');
  };
  UI.ACT.rescopy = function () { var csv = 'grupo,archivo,carpeta,descripcion,proporcion\n' + A.resources().map(function (r) { return [r.g, r.file, r.dir, r.what, r.ratio].map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); try { navigator.clipboard.writeText(csv).then(function () { UI.toast('Lista copiada'); }); } catch (e) { UI.toast('No se pudo copiar', false); } };

  UI.onInput = function (t) { if (t.dataset.k === 'mq') { mf().q = t.value; mfrResults(); } else if (t.dataset.k === 'eq') { ef().q = t.value; emResults(); } };
  UI.onChange = function (t) { if (t.dataset.mf != null) { mf().f[t.dataset.mf] = t.value; mfrResults(); } else if (t.dataset.ef != null) { ef().f[t.dataset.ef] = t.value; emResults(); } };
})();