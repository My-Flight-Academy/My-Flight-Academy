// My Career · Mercado laboral · modales, acciones y montaje (transición cinematográfica de entrada y salida).
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, U = MC.util, AL = M.byId, esc = U.esc, G = M._x, UI = M._ui, ico = UI.ico;
  var root = null, map = null, X = null, st = null, H = {}, modalStack = [], mounted = false;
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var KIND_CAT = { delivery: 'Incorporación de aeronaves', hiring: 'Empleo y contratación', pause: 'Empleo y contratación', route: 'Cambios de bases y rutas', expansion: 'Expansiones empresariales', reduction: 'Expansiones empresariales', prestige: 'Acontecimientos simulados' };
  var CATS = ['Todas', 'Actualidad de la industria', 'Comunicados de aerolíneas', 'Expansiones empresariales', 'Incorporación de aeronaves', 'Cambios de bases y rutas', 'Empleo y contratación', 'Acontecimientos simulados'];
  var sfx = function (n) { try { MC.audio.sfx(n); } catch (e) {} };

  // ── Modal con pila (conserva el contexto: «Atrás» vuelve al anterior) ──────
  function openModal(kind, id, extra) { modalStack.push({ kind: kind, id: id, extra: extra || {} }); drawModal(); sfx('open'); }
  function closeModal(all) { if (all) modalStack = []; else modalStack.pop(); drawModal(); }
  function drawModal() {
    var M_ = $('.mk-modal'), sheet = $('.mk-sheet'), top = modalStack[modalStack.length - 1];
    $$('.mk-pop').forEach(function (p) { p.hidden = true; });
    if (!top) { M_.hidden = true; sheet.innerHTML = ''; return; }
    var fn = { vacancy: vacancyHtml, profile: profileHtml, filters: filtersHtml, msgs: msgsHtml, news: newsHtml }[top.kind];
    M_.hidden = false; M_.dataset.k = top.kind;
    sheet.innerHTML = '<div class="mk-sh-bar">' + (modalStack.length > 1 ? '<button type="button" class="mk-iconbtn" data-act="mback" aria-label="Atrás">' + ico('back') + '</button>' : '') + '<span></span><button type="button" class="mk-iconbtn" data-act="mclose" aria-label="Cerrar">' + ico('x') + '</button></div><div class="mk-sh-body">' + fn(top) + '</div>';
  }
  var reqRow = function (i) { return '<li class="is-' + i.status + '"><span class="mk-ri">' + ico(i.status === 'met' ? 'check' : i.status === 'miss' ? 'x' : 'help') + '</span><span><b>' + esc(i.label) + '</b><small>' + esc(i.detail) + '</small></span></li>'; };

  // ── Vacante: detalle completo ─────────────────────────────────────────────
  function vacancyHtml(t) {
    var v = st.vacancies.find(function (x) { return x.id === t.id; }); if (!v) return UI.empty('Vacante no encontrada');
    var a = AL[v.airlineId], c = M.compat(v), ap = M.AIRPORTS[v.base], applied = st.applications.some(function (x) { return x.vacancyId === v.id; }), left = v.deadlineDay - st.day;
    var can = v.open && c.state !== 'NO COMPATIBLE' && !applied, why = !v.open ? 'Esta vacante ya está cerrada.' : applied ? 'Ya registraste una postulación.' : c.state === 'NO COMPATIBLE' ? 'No cumples un requisito obligatorio.' : c.state === 'POSIBLE' ? 'Faltan datos de tu perfil para confirmar todos los requisitos obligatorios.' : 'Cumples los requisitos obligatorios.';
    return '<div class="mk-vh">' + UI.logo(a, 1) + '<div><small>' + esc(a.name) + ' · ' + esc(UI.cname(a.c)) + '</small><h2>' + esc(v.role) + '</h2></div></div>' +
      '<div class="mk-row">' + UI.chipCompat(c) + (v.open ? '<span class="mk-chip is-hire">ABIERTA</span>' : '<span class="mk-chip">CERRADA</span>') + UI.chipFollow(a.id) + UI.SRC.sim + '</div>' +
      '<div class="mk-prog mk-cs"><span class="mk-pl">Compatibilidad del piloto</span>' + UI.bar(c.score) + '<b>' + c.score + '%</b></div>' +
      '<p class="mk-p">' + esc(v.desc) + '</p>' +
      '<dl class="mk-dl"><div><dt>Aeronave</dt><dd>' + esc(v.aircraft) + '</dd></div><div><dt>Base</dt><dd>' + v.base + ' · ' + esc(ap[1]) + '</dd></div><div><dt>Publicada</dt><dd>' + UI.dayLbl(v.createdDay) + '</dd></div><div><dt>Fecha límite</dt><dd>' + UI.dayLbl(v.deadlineDay) + (v.open ? ' · ' + (left > 0 ? 'faltan ' + left + ' días' : 'cierra hoy') : '') + '</dd></div>' +
      '<div><dt>Salario y condiciones</dt><dd class="is-muted">No disponible (sin fuente verificable)</dd></div><div><dt>Modalidad contractual</dt><dd class="is-muted">No disponible</dd></div></dl>' +
      '<h3>Requisitos obligatorios</h3><ul class="mk-reqs">' + c.items.filter(function (i) { return i.mand; }).map(reqRow).join('') + '</ul>' +
      '<h3>Requisitos competitivos</h3><ul class="mk-reqs">' + c.items.filter(function (i) { return !i.mand; }).map(reqRow).join('') + '</ul>' +
      '<h3>Compatibilidad del piloto</h3><div class="mk-prog">' + UI.bar(c.score) + '<b>' + c.score + '%</b></div><p class="mk-muted">La compatibilidad indica si cumples los requisitos; no es la probabilidad de ser contratado.' +
      (c.tips.length ? ' <b>Para mejorar:</b> ' + esc(c.tips.join(' ')) : '') + '</p>' +
      '<div class="mk-row"><button type="button" class="mk-btn" data-act="apply" data-id="' + v.id + '"' + (can ? '' : ' disabled') + '>POSTULARME</button><button type="button" class="mk-btn is-ghost" data-act="airline" data-id="' + a.id + '" data-close="1">Ver en el mapa</button><button type="button" class="mk-btn is-ghost" data-act="profile" data-id="' + a.id + '">Perfil de la aerolínea</button></div>' +
      '<p class="mk-muted">' + esc(why) + ' La postulación solo se registra: entrevistas y selección llegarán en una fase posterior.</p>';
  }

  // ── Perfil completo de la aerolínea (6 apartados) ─────────────────────────
  var PTABS = [['general', 'General'], ['fleet', 'Flota'], ['ops', 'Operaciones'], ['jobs', 'Empleo'], ['dev', 'Desarrollo profesional'], ['mine', 'Mi relación']];
  function profileHtml(t) {
    var a = AL[t.id], tab = t.extra.tab || 'general', p = M.prestige(a.id), h = '';
    var head = '<div class="mk-vh">' + UI.logo(a, 1) + '<div><small>' + esc(UI.cname(a.c)) + ' · fundación/origen ' + a.since + '</small><h2>' + esc(a.name) + '</h2></div></div>' +
      '<div class="mk-row">' + UI.chipHire(a.id) + UI.chipFollow(a.id) + '</div><div class="mk-ptabs">' + PTABS.map(function (x) { return '<button type="button" data-act="ptab" data-v="' + x[0] + '" aria-pressed="' + (x[0] === tab) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'general') {
      var hist = st.events.filter(function (e) { return e.airlineId === a.id && e.consequences.some(function (c) { return c.indexOf('Prestigio') === 0; }); }).slice(-4).reverse();
      h = '<dl class="mk-dl"><div><dt>País ' + UI.SRC.real + '</dt><dd>' + esc(UI.cname(a.c)) + '</dd></div><div><dt>Código IATA / OACI ' + UI.SRC.real + '</dt><dd>' + a.id + ' / ' + a.icao + '</dd></div><div><dt>Origen ' + UI.SRC.real + '</dt><dd>' + a.since + '</dd></div>' +
        '<div><dt>Categoría en el juego ' + UI.SRC.sim + '</dt><dd>' + M.catStr(p) + '</dd></div></dl><h3>Prestigio en My Career ' + UI.SRC.sim + '</h3><div class="mk-prog">' + UI.bar(p) + '<b>' + p + '/100</b></div>' +
        '<p class="mk-muted">Atributo interno del juego (Regional 0–29, Nacional 30–49, Internacional 50–69, Elite 70–100). No es un ranking oficial ni implica mejores salarios. Valor inicial de referencia: ' + a.p + '.</p>' +
        '<h3>Cambios de prestigio</h3>' + (hist.length ? '<ul class="mk-reqs">' + hist.map(function (e) { return '<li><span class="mk-ri">' + ico('info') + '</span><span><b>' + UI.dayLbl(e.day) + ' · ' + esc(e.title) + '</b><small>' + esc(e.consequences.filter(function (c) { return c.indexOf('Prestigio') === 0; })[0]) + '</small></span></li>'; }).join('') + '</ul>' : '<p class="mk-muted">Sin cambios todavía: el prestigio solo cambia por sucesos con causa identificable.</p>');
    } else if (tab === 'fleet') {
      h = '<h3>Flota por familias ' + UI.SRC.real + '</h3><p class="mk-muted">Referencial: no incluye cantidades ni configuraciones. Verifica en fuentes oficiales.</p><div class="mk-chips is-static">' + a.fleet.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>' +
        ((st.fleetExtra[a.id] || []).length ? '<h3>Incorporaciones del juego ' + UI.SRC.sim + '</h3><div class="mk-chips is-static">' + st.fleetExtra[a.id].map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>' : '');
    } else if (tab === 'ops') {
      var hubs = M.hubs(a.id);
      h = '<h3>Bases ' + UI.SRC.real + ' / ' + UI.SRC.sim + '</h3><ul class="mk-reqs">' + hubs.map(function (k, i) { var ap = M.AIRPORTS[k], sim = a.hubs.indexOf(k) < 0; return '<li><span class="mk-ri">' + ico('plane') + '</span><span><b>' + k + ' · ' + esc(ap[1]) + (i === 0 && !sim ? ' (principal)' : '') + '</b><small>' + esc(ap[0]) + (sim ? ' · base simulada' : '') + '</small></span></li>'; }).join('') + '</ul>' +
        '<h3>Rutas</h3>' + (a.routes.length || (st.simRoutes[a.id] || []).length ? '<p class="mk-muted">Rutas emblemáticas referenciales (' + UI.SRC.real + '), sin verificar contra el calendario oficial. Las rutas del juego se dibujan punteadas (' + UI.SRC.sim + ').</p><div class="mk-chips is-static">' +
          a.routes.map(function (r) { return '<span>' + r[0] + '–' + r[1] + '</span>'; }).join('') + (st.simRoutes[a.id] || []).map(function (r) { return '<span class="is-sim">' + r[0] + '–' + r[1] + ' · sim.</span>'; }).join('') + '</div><button type="button" class="mk-btn is-ghost" data-act="cmp" data-id="' + a.id + '">' + ico('scale') + (X.cmp.indexOf(a.id) > -1 ? 'Quitar de la comparación' : 'Ver rutas en el mapa') + '</button>' : UI.empty('Sin rutas cargadas', 'Esta aerolínea todavía no tiene rutas verificadas en el catálogo.'));
    } else if (tab === 'jobs') {
      var o = M.openVacancies(a.id), cl = st.vacancies.filter(function (v) { return v.airlineId === a.id && !v.open; }).slice(-3).reverse();
      h = '<h3>Vacantes abiertas ' + UI.SRC.sim + '</h3>' + (o.length ? o.map(UI.vcard).join('') : UI.empty('Sin vacantes activas', 'Puedes seguir a la compañía y recibir un aviso cuando publique.')) + (cl.length ? '<h3>Cerradas recientemente</h3><ul class="mk-reqs">' + cl.map(function (v) { return '<li><span class="mk-ri">' + ico('x') + '</span><span><b>' + esc(v.role) + ' · ' + esc(v.aircraft) + '</b><small>Cerrada el ' + UI.dayLbl(v.closedDay || v.deadlineDay) + '</small></span></li>'; }).join('') + '</ul>' : '');
    } else if (tab === 'dev') {
      var er = M.entryReq(a.id), gp = M.goalProgress(a.id);
      h = '<h3>Atributos del juego ' + UI.SRC.sim + '</h3>' + [['Dificultad de acceso', a.d], ['Competitividad', a.cm], ['Oportunidades de desarrollo', a.dv], ['Posibilidad de recibir invitaciones', a.inv]].map(function (r) { return '<div class="mk-prog"><span class="mk-pl">' + r[0] + '</span>' + UI.bar(r[1]) + '<b>' + r[1] + '</b></div>'; }).join('') +
        '<h3>Requisito de entrada</h3><p class="mk-p">' + er.role + ' con ' + er.hours + ' h verificadas e inglés ICAO 4 (requisitos del juego, no publicados por la compañía).</p><h3>Tu ruta hacia esta aerolínea</h3><ol class="mk-path is-big">' + gp.steps.map(function (s) { return '<li class="is-' + s.st + '"><i></i><span>' + s.k + '<small>' + esc(s.d) + '</small></span></li>'; }).join('') + '</ol>' +
        (M.intermediates(a.id).length ? '<p class="mk-muted"><b>Compañías intermedias que permiten ganar experiencia:</b> ' + M.intermediates(a.id).map(function (m) { return esc(m.name); }).join(', ') + '.</p>' : '');
    } else {
      var goal = st.goals.find(function (g) { return g.id === a.id; }), apps = st.applications.filter(function (x) { var v = st.vacancies.find(function (y) { return y.id === x.vacancyId; }); return v && v.airlineId === a.id; }), ms = st.messages.filter(function (m) { return m.airlineId === a.id; }), bc = M.openVacancies(a.id).map(M.compat).sort(function (x, y) { return M.stateOrder[x.state] - M.stateOrder[y.state] || y.score - x.score; })[0];
      h = '<dl class="mk-dl"><div><dt>Seguimiento</dt><dd>' + (M.isFollowed(a.id) ? 'La sigues' : 'No la sigues') + '</dd></div><div><dt>Objetivo profesional</dt><dd>' + (goal ? (goal.primary ? 'Objetivo principal' : 'Objetivo') : 'No es objetivo') + '</dd></div><div><dt>Postulaciones</dt><dd>' + apps.length + '</dd></div><div><dt>Mensajes</dt><dd>' + ms.length + '</dd></div><div><dt>Mejor compatibilidad actual</dt><dd>' + (bc ? bc.state : 'Sin vacantes') + '</dd></div></dl>' +
        '<div class="mk-row"><button type="button" class="mk-btn" data-act="follow" data-id="' + a.id + '" data-rd="1">' + (M.isFollowed(a.id) ? 'DEJAR DE SEGUIR' : 'SEGUIR AEROLÍNEA') + '</button><button type="button" class="mk-btn is-ghost" data-act="goal" data-id="' + a.id + '" data-rd="1">' + (goal ? 'Quitar objetivo' : 'Fijar como objetivo') + '</button></div>';
    }
    return head + '<div class="mk-ptab-b">' + h + '</div>';
  }

  // ── Filtros avanzados y búsquedas guardadas ───────────────────────────────
  function filtersHtml() {
    var f = X.f, sel = function (id, opts, v) { return '<select data-f="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var countries = Array.from(new Set(M.AIRLINES.map(function (a) { return a.c; }))).sort(function (a, b) { return UI.cname(a).localeCompare(UI.cname(b), 'es'); });
    var bases = Array.from(new Set([].concat.apply([], M.AIRLINES.map(function (a) { return M.hubs(a.id); })))).sort(), fams = Array.from(new Set([].concat.apply([], M.AIRLINES.map(function (a) { return M.fleet(a.id); })))).sort();
    var fld = function (l, c) { return '<label class="mk-f"><span>' + l + '</span>' + c + '</label>'; };
    return '<h2>Filtros avanzados</h2><div class="mk-fgrid">' +
      fld('Continente / región', sel('region', [['', 'Todas']].concat(Object.keys(M.REGIONS).map(function (k) { return [k, M.REGIONS[k].n]; })), f.region)) + fld('País', sel('country', [['', 'Todos']].concat(countries.map(function (c) { return [c, UI.cname(c)]; })), f.country)) +
      fld('Ciudad', '<input type="text" data-f="city" value="' + esc(f.city) + '" placeholder="Ej.: Bogotá">') + fld('Base', sel('base', [['', 'Todas']].concat(bases.map(function (k) { return [k, k + ' · ' + M.AIRPORTS[k][1]]; })), f.base)) +
      fld('Aerolínea', '<input type="text" data-f="airline" value="' + esc(f.airline) + '" placeholder="Nombre o código">') + fld('Categoría', sel('category', [['', 'Todas'], ['Regional', 'Regional'], ['Nacional', 'Nacional'], ['Internacional', 'Internacional'], ['Elite', 'Elite']], f.category)) +
      fld('Prestigio mínimo: <b data-pv>' + f.prestigeMin + '</b>', '<input type="range" min="0" max="100" step="5" data-f="prestigeMin" value="' + f.prestigeMin + '">') + fld('Cargo', sel('role', [['', 'Todos'], ['Cadete de vuelo', 'Cadete de vuelo'], ['Primer Oficial', 'Primer Oficial'], ['Capitán', 'Capitán']], f.role)) +
      fld('Aeronave', sel('aircraft', [['', 'Todas']].concat(fams.map(function (x) { return [x, x]; })), f.aircraft)) + fld('Horas exigidas hasta', '<input type="number" min="0" step="100" data-f="hoursMax" value="' + esc(f.hoursMax) + '" placeholder="Sin límite">') +
      fld('Compatibilidad', sel('compat', [['', 'Cualquiera'], ['COMPATIBLE', 'Compatible'], ['POSIBLE', 'Posible'], ['NO COMPATIBLE', 'No compatible']], f.compat)) + fld('Ordenar por', sel('sort', [['compat', 'Mayor compatibilidad'], ['prestige', 'Mayor prestigio'], ['recent', 'Vacantes recientes'], ['salary', 'Mejor salario (sin datos: usa prestigio)']], f.sort)) + '</div>' +
      '<div class="mk-row"><button type="button" class="mk-chk" data-act="fchk" data-v="onlyNew" aria-pressed="' + f.onlyNew + '">Mostrar solo vacantes nuevas</button><button type="button" class="mk-chk" data-act="fchk" data-v="onlyFollowed" aria-pressed="' + f.onlyFollowed + '">Solo aerolíneas seguidas</button></div>' +
      '<p class="mk-muted">Salario y modalidad contractual: aún sin datos verificables, por eso no se pueden filtrar.</p>' +
      '<div class="mk-row"><button type="button" class="mk-btn" data-act="fapply">APLICAR</button><button type="button" class="mk-btn is-ghost" data-act="freset" data-close="1">Restablecer</button></div>' +
      '<h3>Guardar esta búsqueda</h3><div class="mk-row"><input type="text" class="mk-sname" placeholder="Nombre de la búsqueda" maxlength="40"><button type="button" class="mk-btn is-ghost" data-act="fsave">Guardar</button></div>' +
      '<h3>Búsquedas guardadas</h3>' + (st.savedSearches.length ? '<ul class="mk-reqs">' + st.savedSearches.map(function (s) { return '<li><span class="mk-ri">' + ico('search') + '</span><span><b>' + esc(s.name) + '</b></span><span class="mk-sp"></span><button type="button" class="mk-btn is-sm" data-act="fload" data-id="' + s.id + '">Aplicar</button><button type="button" class="mk-btn is-sm is-ghost" data-act="fdel" data-id="' + s.id + '">Borrar</button></li>'; }).join('') + '</ul>' : '<p class="mk-muted">Aún no guardas búsquedas.</p>');
  }
  function readFilters() {
    $$('.mk-sheet [data-f]').forEach(function (e) { var k = e.dataset.f; X.f[k] = k === 'prestigeMin' ? +e.value : e.value; });
  }

  // ── Comunicaciones ────────────────────────────────────────────────────────
  function msgsHtml(t) {
    var L = st.messages.slice().reverse(), sel = L.find(function (m) { return m.id === (t.extra.sel || X.msgSel); }) || L[0];
    if (sel) { M.markRead('messages', sel.id); }
    var list = L.length ? L.map(function (m) { var a = m.airlineId ? AL[m.airlineId] : null; return '<button type="button" class="mk-mrow' + (sel && sel.id === m.id ? ' is-on' : '') + (m.read ? '' : ' is-unread') + '" data-act="msg" data-id="' + m.id + '" data-in="1">' + (a ? UI.logo(a) : '') + '<span><b>' + esc(a ? a.name : 'My Career') + '</b><small>' + esc(m.subject) + '</small></span><em>' + UI.dayLbl(m.day) + '</em></button>'; }).join('') : UI.empty('Bandeja vacía', 'Aquí llegarán confirmaciones, invitaciones y mensajes de Recursos Humanos (simulados).');
    var body = '';
    if (sel) { var a2 = sel.airlineId ? AL[sel.airlineId] : null;
      body = '<div class="mk-mh">' + (a2 ? UI.logo(a2, 1) : '') + '<div><h2>' + esc(sel.subject) + '</h2><small>' + esc(a2 ? a2.name : '') + ' · ' + esc(sel.dept) + ' · ' + UI.dayLbl(sel.day) + '</small></div></div><div class="mk-row">' + UI.SRC.sim + (sel.auto ? '<span class="mk-chip">MENSAJE AUTOMÁTICO</span>' : '') + '</div><div class="mk-mbody">' + esc(sel.body) + '</div>' +
        sel.thread.map(function (r) { return '<div class="mk-reply"><small>Tú · ' + UI.dayLbl(r.day) + '</small>' + esc(r.text) + '</div>'; }).join('') +
        (sel.cat === 'invitation' ? '<div class="mk-row"><textarea class="mk-rt" rows="3" maxlength="500" placeholder="Escribe tu respuesta"></textarea></div><div class="mk-row"><button type="button" class="mk-btn" data-act="reply" data-id="' + sel.id + '">' + ico('send') + 'ENVIAR RESPUESTA</button></div><p class="mk-muted">Tu respuesta queda registrada; la aerolínea no responde todavía (los procesos de selección llegarán después).</p>' : '<p class="mk-muted">Este mensaje no admite respuesta.</p>') + '<p class="mk-muted">Comunicación del universo simulado de My Career: no la envió ninguna compañía real.</p>';
    } else body = UI.empty('Selecciona un mensaje');
    return '<h2>Centro de comunicaciones</h2><div class="mk-mail"><div class="mk-mlist">' + list + '</div><div class="mk-mview">' + body + '</div></div>';
  }

  // ── Centro de noticias (editorial) ────────────────────────────────────────
  function newsHtml(t) {
    var nf = X.nf, ev = st.events.slice().reverse().filter(function (e) {
      if (nf.cat === 'Actualidad de la industria' || nf.cat === 'Comunicados de aerolíneas') return false;
      if (nf.cat !== 'Todas' && nf.cat !== 'Acontecimientos simulados' && KIND_CAT[e.kind] !== nf.cat) return false;
      if (nf.airline && e.airlineId !== nf.airline) return false; if (nf.country && e.country !== nf.country) return false; if (nf.region && e.region !== nf.region) return false;
      if (nf.impact && e.impact !== nf.impact) return false; if (nf.range && st.day - e.day > +nf.range) return false; return true;
    });
    var sel = ev.find(function (e) { return e.id === (t.extra.ev || X.evSel); }), opt = function (v, l, cur) { return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; };
    var cover = function (e, big) { var a = AL[e.airlineId]; return '<button type="button" class="mk-cover is-' + e.impact + (big ? ' is-big' : '') + '" data-act="ev" data-id="' + e.id + '" data-in="1"><div class="mk-cv-art">' + UI.logo(a, 1) + '<span>Imagen real pendiente</span></div><div class="mk-cv-t"><div><span class="mk-src is-sim">SIMULADO</span><em>' + KIND_CAT[e.kind] + '</em></div><b>' + esc(e.title) + '</b><small>' + esc(e.summary) + '</small><small>' + UI.dayLbl(e.day) + ' · ' + esc(UI.cname(a.c)) + ' · impacto ' + ({ low: 'bajo', med: 'medio', high: 'alto' }[e.impact]) + '</small></div></button>'; };
    var days = {}; ev.forEach(function (e) { (days[e.day] = days[e.day] || []).push(e); });
    var detail = sel ? '<div class="mk-evd"><button type="button" class="mk-x" data-act="evx" aria-label="Cerrar">' + ico('x') + '</button><span class="mk-src is-sim">SIMULADO</span><h3>' + esc(sel.title) + '</h3><small>' + UI.dayLbl(sel.day) + ' · ' + esc(AL[sel.airlineId].name) + ' · ' + KIND_CAT[sel.kind] + '</small><p class="mk-p">' + esc(sel.summary) + '</p><h4>Causa</h4><p class="mk-p">' + esc(sel.reason) + '</p><h4>Consecuencias</h4><ul class="mk-reqs">' + sel.consequences.map(function (c) { return '<li><span class="mk-ri">' + ico('check') + '</span><span>' + esc(c) + '</span></li>'; }).join('') + '</ul><div class="mk-row"><button type="button" class="mk-btn is-sm" data-act="airline" data-id="' + sel.airlineId + '" data-close="1">Ver en el mapa</button><button type="button" class="mk-btn is-sm is-ghost" data-act="profile" data-id="' + sel.airlineId + '">Perfil</button></div></div>' : '';
    return '<h2>Centro de noticias aeronáuticas</h2><div class="mk-cats">' + CATS.map(function (c) { return '<button type="button" data-act="ncat" data-v="' + esc(c) + '" aria-pressed="' + (nf.cat === c) + '">' + c + '</button>'; }).join('') + '</div>' +
      '<div class="mk-nfil"><select data-nf="range">' + opt('', 'Toda la fecha', nf.range) + opt(7, 'Últimos 7 días', nf.range) + opt(30, 'Últimos 30 días', nf.range) + '</select><select data-nf="airline">' + opt('', 'Todas las aerolíneas', nf.airline) + M.AIRLINES.map(function (a) { return opt(a.id, a.name, nf.airline); }).join('') + '</select>' +
      '<select data-nf="country">' + opt('', 'Todos los países', nf.country) + Array.from(new Set(M.AIRLINES.map(function (a) { return a.c; }))).map(function (c) { return opt(c, UI.cname(c), nf.country); }).join('') + '</select><select data-nf="region">' + opt('', 'Todas las regiones', nf.region) + Object.keys(M.REGIONS).map(function (k) { return opt(k, M.REGIONS[k].n, nf.region); }).join('') + '</select>' +
      '<select data-nf="impact">' + opt('', 'Cualquier impacto', nf.impact) + opt('low', 'Impacto bajo', nf.impact) + opt('med', 'Impacto medio', nf.impact) + opt('high', 'Impacto alto', nf.impact) + '</select></div>' +
      '<div class="mk-ngrid"><div class="mk-nmain"><div class="mk-realbox"><div>' + UI.SRC.real + '<b>Noticias reales</b></div><p class="mk-muted" data-real>' + (M.news.sources.length ? 'Cargando fuentes verificadas…' : 'Sin fuente conectada todavía. Esta sección mostrará titular, fuente, fecha y enlace original cuando se registre una fuente verificable con MyCareer.market.news.register(). No se muestran noticias inventadas.') + '</p></div>' +
      (ev.length ? cover(ev[0], 1) + '<div class="mk-cgrid">' + ev.slice(1, 7).map(function (e) { return cover(e); }).join('') + '</div>' : UI.empty(nf.cat === 'Actualidad de la industria' || nf.cat === 'Comunicados de aerolíneas' ? 'Sin noticias reales conectadas' : 'Sin acontecimientos con estos filtros', 'Avanza el calendario de My Career para que el mercado evolucione.')) +
      '<h3>Historial cronológico</h3><div class="mk-tl">' + (Object.keys(days).sort(function (a, b) { return b - a; }).map(function (d) { return '<div class="mk-tl-d"><b>' + UI.dayLbl(+d) + '</b>' + days[d].map(function (e) { return '<button type="button" class="mk-tl-e is-' + e.impact + '" data-act="ev" data-id="' + e.id + '" data-in="1"><i></i>' + esc(e.title) + '</button>'; }).join('') + '</div>'; }).join('') || '<p class="mk-muted">Sin historial todavía.</p>') + '</div></div>' + (sel ? '<div class="mk-nside">' + detail + '</div>' : '') + '</div>';
  }

  // ── Ventanas emergentes (notificaciones, calendario, resultados de búsqueda) ──
  function popNotif() {
    var P = $('.mk-pop'), cat = X.ncat, tabs = [['jobs', 'Oportunidades'], ['comms', 'Comunicaciones'], ['market', 'Mercado']];
    var L = st.notifications.filter(function (n) { return n.cat === cat; }).slice().reverse().slice(0, 30);
    P.className = 'mk-pop is-notif'; P.hidden = false; P.dataset.k = 'notif';
    P.innerHTML = '<div class="mk-ptabs">' + tabs.map(function (t) { var n = M.unread('notifications', t[0]); return '<button type="button" data-act="ncatp" data-v="' + t[0] + '" aria-pressed="' + (t[0] === cat) + '">' + t[1] + (n ? ' <i>' + n + '</i>' : '') + '</button>'; }).join('') + '</div><div class="mk-nl">' +
      (L.length ? L.map(function (n) { return '<button type="button" class="mk-n' + (n.read ? '' : ' is-unread') + ' is-' + n.prio + '" data-act="nopen" data-id="' + n.id + '"><b>' + esc(n.title) + '</b><small>' + esc(n.text) + '</small><em>' + (n.prio === 'high' ? 'Prioridad alta · ' : '') + UI.dayLbl(n.day) + '</em></button>'; }).join('') : UI.empty('Sin notificaciones', 'Te avisaremos de forma discreta.')) + '</div><button type="button" class="mk-link" data-act="nall">Marcar todas como leídas</button>';
  }
  function popCal() {
    var P = $('.mk-pop'); P.className = 'mk-pop is-cal'; P.hidden = false; P.dataset.k = 'cal';
    P.innerHTML = '<b>Calendario ficticio de My Career</b><p class="mk-muted">Fecha actual: <b>' + M.fmtDate() + '</b> · Día ' + st.day + '. El mercado solo avanza cuando avanzas el calendario: cerrar la página o recargar no genera sucesos.</p>' +
      '<div class="mk-row"><button type="button" class="mk-btn is-sm" data-act="adv" data-n="1">+1 día</button><button type="button" class="mk-btn is-sm" data-act="adv" data-n="7">+7 días</button><button type="button" class="mk-btn is-sm" data-act="adv" data-n="30">+30 días</button></div>' +
      '<p class="mk-muted">Herramienta temporal hasta que exista el Calendario de My Career, que llamará a <code>MyCareer.market.advanceDays(n)</code>.</p><p class="mk-muted">' + esc(M.sync.msg) + '</p><button type="button" class="mk-link" data-act="reset">Reiniciar el mercado simulado</button>';
  }
  function showSR() {
    var q = $('.mk-q').value, R = M.search(q), P = $('.mk-sr'); P.hidden = !q || q.length < 2;
    P.innerHTML = R.length ? R.map(function (r) { return '<button type="button" data-act="sr" data-t="' + r.t + '" data-id="' + esc(r.id) + '"><b>' + esc(r.label) + '</b><small>' + esc(r.sub) + '</small></button>'; }).join('') : '<p class="mk-muted">Sin resultados para «' + esc(q) + '»</p>';
  }

  // ── Acciones ──────────────────────────────────────────────────────────────
  function navigate(l) {
    if (!l) return; $$('.mk-pop').forEach(function (p) { p.hidden = true; });
    if (l.t === 'vacancy') openModal('vacancy', l.id); else if (l.t === 'airline') { closeModal(true); G.selectAirline(l.id); } else if (l.t === 'message') { X.msgSel = l.id; openModal('msgs', null, { sel: l.id }); } else if (l.t === 'event') { X.evSel = l.id; openModal('news', null, { ev: l.id }); }
  }
  function applyFilters(close) { X.hire = false; G.renderAll(); if (close) closeModal(true); }
  function act(t) {
    var a = t.dataset.act, id = t.dataset.id, v = t.dataset.v, top = modalStack[modalStack.length - 1];
    if (a === 'exit') M.unmount(); else if (a === 'mclose') { closeModal(true); } else if (a === 'mback') closeModal();
    else if (a === 'tab') { X.tab = v; sfx('select'); G.renderLeft(); }
    else if (a === 'togL' || a === 'togR') { var p = $(a === 'togL' ? '.mk-left' : '.mk-right'); p.dataset.open = p.dataset.open === '1' ? '0' : '1'; if (root.clientWidth < 900 && p.dataset.open === '1') $(a === 'togL' ? '.mk-right' : '.mk-left').dataset.open = '0'; insets(); sfx('select'); }
    else if (a === 'vac') { openModal('vacancy', id); }
    else if (a === 'airline') { if (t.dataset.close) closeModal(true); else $$('.mk-pop').forEach(function (p) { p.hidden = true; }); G.selectAirline(id); sfx('select'); }
    else if (a === 'profile') { if (top && top.kind === 'profile' && top.id === id) return; openModal('profile', id, { tab: 'general' }); }
    else if (a === 'ptab') { top.extra.tab = v; drawModal(); }
    else if (a === 'follow') { var on = M.toggleFollow(id); if (M.lastError) { G.toast(M.lastError, false); sfx('back'); return; }   sfx('confirm'); G.toast(on ? AL[id].name + ' en seguimiento' : 'Dejaste de seguir ' + AL[id].name); G.renderAll(); if (t.dataset.rd) drawModal(); }
    else if (a === 'goal') { var g = M.toggleGoal(id); if (M.lastError) { G.toast(M.lastError, false); sfx('back'); return; }sfx('confirm'); G.toast(g ? 'Objetivo guardado: ' + AL[id].name : 'Objetivo eliminado'); G.renderAll(); if (t.dataset.rd) drawModal(); }
    else if (a === 'primary') { M.setPrimary(id); G.renderLeft(); }
    else if (a === 'cmp') { var i = X.cmp.indexOf(id); if (i > -1) X.cmp.splice(i, 1); else if (X.cmp.length >= 3) { G.toast('Puedes comparar hasta 3 aerolíneas', false); return; } else X.cmp.push(id); sfx('select'); G.renderBottom(); G.renderFloat(); G.pushLayers(); if (top && top.kind === 'profile') drawModal(); }
    else if (a === 'uncmp') { X.cmp.splice(X.cmp.indexOf(id), 1); G.renderBottom(); G.renderFloat(); G.pushLayers(); }
    else if (a === 'apply') { var r = M.apply(id); G.toast(r.msg, r.ok); sfx(r.ok ? 'confirm' : 'back'); G.renderAll(); drawModal(); }
    else if (a === 'clr') G.clearSel();
    else if (a === 'mode') { X.mode = v; map.setMode(v); sfx('select'); G.renderBottom(); }
    else if (a === 'zin') map.zoomBy(1.6); else if (a === 'zout') map.zoomBy(1 / 1.6);
    else if (a === 'world') { G.clearSel(); X.f.region = ''; G.renderAll(); map.reset(); }
    else if (a === 'filters') { openModal('filters'); }
    else if (a === 'fapply') { readFilters(); applyFilters(true); sfx('confirm'); }
    else if (a === 'freset') { X.f = M.defaultFilters(); X.hire = false; G.renderAll(); if (t.dataset.close) drawModal(); }
    else if (a === 'fchk') { readFilters(); X.f[v] = !X.f[v]; drawModal(); }
    else if (a === 'fsave') { readFilters(); var nm = $('.mk-sname').value.trim(); if (!nm) { G.toast('Escribe un nombre para la búsqueda', false); return; } M.saveSearch(nm, X.f); drawModal(); G.toast('Búsqueda guardada'); }
    else if (a === 'fload') { var s = st.savedSearches.find(function (x) { return x.id === id; }); if (s) { X.f = Object.assign(M.defaultFilters(), s.filters); applyFilters(true); } }
    else if (a === 'fdel') { M.deleteSearch(id); readFilters(); drawModal(); }
    else if (a === 'quick') { if (v === 'hire') { X.hire = !X.hire; X.f.onlyFollowed = X.f.onlyFollowed; } else if (v === 'ok') X.f.compat = X.f.compat === 'COMPATIBLE' ? '' : 'COMPATIBLE'; else X.f.onlyFollowed = !X.f.onlyFollowed; G.renderAll(); }
    else if (a === 'newonly') { X.f.onlyNew = !X.f.onlyNew; X.tab = 'offers'; G.renderAll(); }
    else if (a === 'pref') { var rg = st.prefs.regions, k = rg.indexOf(v); if (k > -1) rg.splice(k, 1); else rg.push(v); M.save(); G.renderAll(); }
    else if (a === 'avail') { st.prefs.available = !st.prefs.available; M.save(); G.renderAll(); }
    else if (a === 'notif') { var P = $('.mk-pop'); if (!P.hidden && P.dataset.k === 'notif') P.hidden = true; else popNotif(); }
    else if (a === 'ncatp') { X.ncat = v; popNotif(); }
    else if (a === 'nopen') { var n = st.notifications.find(function (x) { return x.id === id; }); M.markRead('notifications', id); G.renderTop(); navigate(n.link); }
    else if (a === 'nall') { st.notifications.forEach(function (n) { n.read = true; }); M.save(); G.renderTop(); popNotif(); }
    else if (a === 'msgs') openModal('msgs'); else if (a === 'msg') { X.msgSel = id; if (t.dataset.in && top && top.kind === 'msgs') { top.extra.sel = id; drawModal(); } else openModal('msgs', null, { sel: id }); G.renderTop(); G.renderLeft(); }
    else if (a === 'reply') { var tx = $('.mk-rt').value.trim(); if (!tx) { G.toast('Escribe tu respuesta', false); return; } var m = st.messages.find(function (x) { return x.id === id; }); m.thread.push({ text: tx, day: st.day }); M.save(); sfx('confirm'); drawModal(); }
    else if (a === 'news') openModal('news'); else if (a === 'ncat') { X.nf.cat = v; drawModal(); }
    else if (a === 'ev') { X.evSel = id; if (t.dataset.in && top && top.kind === 'news') { top.extra.ev = id; drawModal(); } else openModal('news', null, { ev: id }); }
    else if (a === 'evx') { X.evSel = null; top.extra.ev = null; drawModal(); }
    else if (a === 'cal') { var P2 = $('.mk-pop'); if (!P2.hidden && P2.dataset.k === 'cal') P2.hidden = true; else popCal(); }
    else if (a === 'adv') { var res = M.advanceDays(+t.dataset.n); G.renderAll(); popCal(); sfx('confirm'); G.toast(res.events ? res.events + ' suceso(s) del mercado en ' + (res.to - res.from) + ' día(s)' : 'Sin sucesos relevantes en este intervalo'); }
    else if (a === 'reset') { if (confirm('¿Reiniciar el mercado simulado? Se borrarán seguimientos, objetivos, mensajes y notificaciones del Mercado Laboral.')) { try { localStorage.removeItem('mfa_market_v1:' + (window._authSession && window._authSession.user ? window._authSession.user.id : 'anon')); } catch (e) {} M.load(); st = M.state(); G.set(root, map, X); X.cmp = []; X.f = M.defaultFilters(); G.clearSel(); G.renderAll(); $('.mk-pop').hidden = true; M.save(true); G.toast('Mercado reiniciado'); } }
    else if (a === 'sr') {
      $('.mk-sr').hidden = true; $('.mk-q').value = '';
      if (t.dataset.t === 'airline') G.selectAirline(id); else if (t.dataset.t === 'country') G.selectCountry(id); else if (t.dataset.t === 'vacancy') openModal('vacancy', id);
      else { var ap = M.AIRPORTS[id]; G.clearSel(); X.selAp = id; map.flyTo({ lon: ap[4], lat: ap[3], k: 4, ms: 1400 }); G.renderFloat(); }
    }
    if (a === 'airline' || a === 'profile' || a === 'vac') sfx('select');
  }
  function insets() {
    var w = root.clientWidth, l = $('.mk-left').dataset.open === '1' ? 400 : 0, r = $('.mk-right').dataset.open === '1' ? 360 : 0;
    if (w < 900) { l = 0; r = 0; } if (map) map.setInsets(l, r, 64, 66);
    root.style.setProperty('--fl', (w < 900 ? 16 : (l ? l + 20 : 20)) + 'px');
  }
  function tip(h, x, y) {
    var T = $('.mk-tip'); if (!h) { T.hidden = true; return; }
    var txt = h.type === 'marker' ? (function () { var k = h.id.slice(3), ap = M.AIRPORTS[k], n = M.AIRLINES.filter(function (a) { return M.hubs(a.id).indexOf(k) > -1; }).length; return k + ' · ' + ap[1] + (n ? ' · ' + n + ' aerolínea(s)' : ' · destino'); })() : h.type === 'cluster' ? h.ids.length + ' bases · clic para acercar' : (G.NUM2ISO[h.numeric] ? UI.cname(G.NUM2ISO[h.numeric]) : h.name);
    T.textContent = txt; T.hidden = false; T.style.left = Math.min(x + 14, root.clientWidth - 220) + 'px'; T.style.top = (y + 14) + 'px';
  }

  // ── Montaje / desmontaje con transiciones cinematográficas ────────────────
  M.mount = function () {
    if (mounted) return; mounted = true; st = M.load();
    X = M.saved || { tab: 'offers', f: M.defaultFilters(), hire: false, cmp: [], mode: 'globe', selAirline: null, selCountry: null, selOther: null, selAp: null, view: null, ncat: 'jobs', nf: { cat: 'Todas', range: '', airline: '', country: '', region: '', impact: '' }, msgSel: null, evSel: null };
    root = document.createElement('div'); root.className = 'mk-root'; root.dataset.phase = 'enter'; root.dataset.q = U.quality(); root.innerHTML = G.html(); document.body.appendChild(root);
    if (root.clientWidth < 900) { $('.mk-left').dataset.open = '0'; $('.mk-right').dataset.open = '0'; }
    map = new M.MapView($('.mk-map'), { onPick: onPick, onHover: tip, onMode: function (m) { X.mode = m; G.renderBottom(); } });
    G.set(root, map, X); insets(); G.renderAll(); map.setMode(X.mode);
    M.profile.loaded || null;
    M.pull().then(function (changed) { st = M.state(); G.set(root, map, X); if (changed) G.renderAll(); });
    M.loadProfile().then(function () { M.checkCompat(); M.save(); if (root) G.renderAll(); });
    M.onSync = function () { };
    M.loadWorld().then(function (w) {
      if (!root) return; map.setWorld(w); $('.mk-loading').classList.add('is-off'); G.pushLayers();
      if (X.view) map.setView(X.view); else map.intro();
      if (X.selAirline) { G.selectAirline(X.selAirline, false); }
    }).catch(function () { var l = $('.mk-loading'); if (l) l.innerHTML = '<div><b>No se pudo cargar el mapa mundial</b><span>Descarga <code>countries-110m.json</code> (paquete npm world-atlas) y colócalo en <code>career/market/assets/data/</code>. El resto del Mercado Laboral sigue funcionando.</span></div>'; });
    H.click = function (e) { var t = e.target.closest('[data-act]'); if (t && root.contains(t)) { act(t); return; } if (!e.target.closest('.mk-pop') && !e.target.closest('.mk-search')) { $$('.mk-pop').forEach(function (p) { p.hidden = true; }); $('.mk-sr').hidden = true; } if (e.target.classList.contains('mk-modal')) closeModal(true); };
    H.input = function (e) {
      if (e.target.classList.contains('mk-q')) showSR();
      else if (e.target.dataset.f === 'prestigeMin') $('[data-pv]').textContent = e.target.value;
    };
    H.change = function (e) {
      var t = e.target;
      if (t.classList.contains('mk-region')) { X.f.region = t.value; G.renderAll(); var r = M.REGIONS[t.value]; if (r) map.flyTo({ lon: r.lon, lat: r.lat, k: r.k, ms: 1600 }); else map.reset(); G.clearSel(); }
      else if (t.dataset.nf != null) { X.nf[t.dataset.nf] = t.value; drawModal(); }
    };
    H.key = function (e) { if (e.key === 'Escape') { var P = $('.mk-pop'); if (!$('.mk-sr').hidden) $('.mk-sr').hidden = true; else if (!P.hidden) P.hidden = true; else if (modalStack.length) closeModal(); e.stopPropagation(); } };
    H.err = function (e) { var i = e.target; if (i && i.classList && i.classList.contains('mk-logo-img')) i.remove(); };
    H.res = function () { if (root) insets(); };
    root.addEventListener('click', H.click); root.addEventListener('input', H.input); root.addEventListener('change', H.change); root.addEventListener('error', H.err, true);
    document.addEventListener('keydown', H.key, true); window.addEventListener('resize', H.res);
    // El título del mapa se ve primero; luego entran los paneles (transición de entrada).
    H.t1 = setTimeout(function () { if (root) root.dataset.phase = 'ready'; }, 900);
    sfx('open');
  };
  function onPick(h) {
    $$('.mk-pop').forEach(function (p) { p.hidden = true; });
    if (h.type === 'marker') { var k = h.id.slice(3), ids = M.AIRLINES.filter(function (a) { return M.hubs(a.id).indexOf(k) > -1; }); if (ids.length === 1) G.selectAirline(ids[0].id, false); else { G.clearSel(); X.selAp = k; G.renderFloat(); } var ap = M.AIRPORTS[k]; map.flyTo({ lon: ap[4], lat: ap[3], zoomMul: 1.5, ms: 1100 }); sfx('select'); }
    else if (h.type === 'cluster') { map.flyTo({ lon: h.lon, lat: h.lat, zoomMul: 2.4, ms: 1100 }); sfx('select'); }
    else if (h.type === 'country') { var c = G.NUM2ISO[h.numeric]; G.selectCountry(c, h.name, h.lon, h.lat); sfx('select'); }
    else G.clearSel();
  }
    // Accesos desde la sección Aerolíneas (no crean sistemas nuevos: abren los existentes).
  M.openProfile = function (id, tab) { if (!mounted) M.mount(); modalStack = []; openModal('profile', id, { tab: tab || 'general' }); };
  M.openNotifications = function () { if (!mounted) M.mount(); modalStack = []; drawModal(); popNotif(); };
  M.openMessages = function (airlineId) { if (!mounted) M.mount(); var m = st.messages.filter(function (x) { return x.airlineId === airlineId; }).pop(); modalStack = []; openModal('msgs', null, { sel: m && m.id }); };
  M.unmount = function () {
    if (!mounted) return; mounted = false; var r = root; sfx('back');
    X.view = map.view(); M.saved = X; M.save(true); modalStack = [];
    document.removeEventListener('keydown', H.key, true); window.removeEventListener('resize', H.res); clearTimeout(H.t1); H.toast && clearTimeout(H.toast);
    r.dataset.phase = 'leaving'; var m = map; map = null; root = null;
    setTimeout(function () { m.destroy(); if (r.parentNode) r.parentNode.removeChild(r); }, 650);
  };
})();