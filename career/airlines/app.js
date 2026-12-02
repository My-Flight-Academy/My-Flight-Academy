// My Career · Aerolíneas · interfaz (parte 1): marco de navegación, pantalla principal, directorio y expediente de aerolínea.
// Sin sonido ni introducciones. Animaciones solo con CSS/rAF ligeros. Todo dato muestra su origen; lo que falta dice «Pendiente de información».
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, A = MC.airlines, U = MC.util, AL = M.byId, esc = U.esc;
  var root = null, S = null, map = null, H = {}, DN = null;
  try { DN = new Intl.DisplayNames(['es'], { type: 'region' }); } catch (e) {}
  var UI = A.ui = { VIEWS: {}, POST: {}, TITLE: {} };
  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var cname = function (c) { return c ? (DN ? DN.of(c) : c) : A.pending; };
  var fmt = function (n) { return n == null ? null : Number(n).toLocaleString('es-CO'); };
  var ICO = { back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>', list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>', star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>', target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', link: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', chev: '<path d="m9 18 6-6-6-6"/>', plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>', check: '<path d="M20 6 9 17l-5-5"/>' };
  var ico = function (n, c) { return '<svg class="al-ic' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>'; };
  UI.esc = esc; UI.cname = cname; UI.fmt = fmt; UI.ico = ico; UI.ICO = ICO;

  // ── Piezas comunes ────────────────────────────────────────────────────────
  var na = function (t) { return '<span class="al-na">' + esc(t || A.pending) + '</span>'; };
  var val = function (v, unit) { return v == null || v === '' ? na() : esc(typeof v === 'number' ? (Number.isInteger(v) && v >= 1800 && v <= 2100 ? String(v) : fmt(v)) : v) + (unit ? ' ' + unit : ''); };
  var kv = function (l, v) { return '<div class="al-kv"><dt>' + l + '</dt><dd>' + v + '</dd></div>'; };
  var vfc = '<span class="al-vf" title="Dato de conocimiento general, sin cita documental">POR VERIFICAR</span>';
  var ph = function (src, label, cls) { return '<div class="al-ph ' + (cls || '') + '"><span class="al-ph-t">' + esc(label || 'Fotografía real pendiente') + '</span><img src="' + src + '" alt="" loading="lazy"></div>'; };
  var logo = function (a, big) { return '<span class="al-logo' + (big ? ' is-big' : '') + '"><span class="al-mono">' + a.id + '</span><img class="al-logo-img" src="career/market/assets/logos/' + a.id + '.svg" alt="' + esc(a.name) + '" loading="lazy"></span>'; };
  var mlogo = function (id, name, dir) { return '<span class="al-logo is-sq"><span class="al-mono">' + esc(name.split(/[ (]/)[0].slice(0, 3).toUpperCase()) + '</span><img class="al-logo-img" src="career/airlines/assets/' + dir + '/' + id + '.svg" alt="' + esc(name) + '" loading="lazy"></span>'; };
  var chip = function (t, c) { return '<span class="al-chip' + (c ? ' is-' + c : '') + '">' + esc(t) + '</span>'; };
  var empty = function (t, s) { return '<div class="al-empty"><b>' + t + '</b><span>' + (s || '') + '</span></div>'; };
  var seg = function (act, items, cur) { return '<div class="al-seg">' + items.map(function (i) { return '<button type="button" data-act="' + act + '" data-v="' + i[0] + '" aria-pressed="' + (String(cur) === String(i[0])) + '">' + i[1] + '</button>'; }).join('') + '</div>'; };
  var opts = function (items, cur, all) { return (all ? '<option value="">' + all + '</option>' : '') + items.map(function (i) { return '<option value="' + esc(i[0]) + '"' + (String(cur) === String(i[0]) ? ' selected' : '') + '>' + esc(i[1]) + '</option>'; }).join(''); };
  UI.na = na; UI.val = val; UI.kv = kv; UI.vfc = vfc; UI.ph = ph; UI.logo = logo; UI.mlogo = mlogo; UI.chip = chip; UI.empty = empty; UI.seg = seg; UI.opts = opts;
  UI.srcBlock = function (vfKey, note) {
    var L = (A.VF[vfKey] || []), h = '<div class="al-src"><b>Fuentes y estado de verificación</b>';
    h += L.length ? L.map(function (x) { return '<div class="al-src-i"><span class="al-ok">✓ VERIFICADO · ' + esc(x.f) + '</span><p>' + esc(x.note) + '</p><ul>' + x.src.map(function (k) { var s = A.SRC[k]; return '<li>' + esc(s.t) + ' · <a href="' + s.url + '" target="_blank" rel="noopener noreferrer">' + esc(s.url) + '</a> · consultado el ' + s.consulted + (s.asOf ? ' · fecha del dato: ' + s.asOf : '') + '</li>'; }).join('') + '</ul></div>'; }).join('') : '';
    h += '<p>' + (note || 'El resto de datos de esta ficha proviene de conocimiento general del asistente, sin cita documental: ' + vfc + '. Contrástalos con fuentes oficiales (fabricante, aerolínea, autoridad aeronáutica) antes de darlos por definitivos. No hay actualizaciones automáticas.') + '</p></div>';
    return h;
  };
  UI.fleetCounters = function () { return ''; };

  // ── Navegación (pila) ─────────────────────────────────────────────────────
  var top = function () { return S.stack[S.stack.length - 1]; };
  // Si el destino ya está en la ruta (misma pantalla y mismo registro), se vuelve a él en lugar de apilarlo: evita migas de pan interminables.
  UI.go = function (s, p) {
    p = p || {}; var i = -1; S.stack.forEach(function (x, k) { if (x.s === s && x.p.id === p.id && (s !== 'model' || x.p.from === p.from) && (s !== 'airport' || x.p.al === p.al)) i = k; });
    if (i > -1) { S.stack.length = i + 1; S.stack[i].p = p; } else S.stack.push({ s: s, p: p });
    render();
  };
  UI.back = function () { if (S.stack.length > 1) { S.stack.pop(); render(); } else UI.close(); };
  var crumbs = function () {
    return S.stack.map(function (x, i) { var t = (UI.TITLE[x.s] || function () { return x.s; })(x.p); return i === S.stack.length - 1 ? '<b>' + esc(t) + '</b>' : '<button type="button" data-act="jump" data-i="' + i + '">' + esc(t) + '</button>'; }).join('<span class="al-sep">›</span>');
  };
  function destroyMap() { if (map) { map.destroy(); map = null; } }
  function render(keep) {
    var cur = top(), m = $('.al-main'), sc = keep ? m.scrollTop : 0; destroyMap();
    m.innerHTML = '<div class="al-view">' + UI.VIEWS[cur.s](cur.p) + '</div>'; m.scrollTop = sc; $('.al-crumbs').innerHTML = crumbs();
    $('.al-back').disabled = false; if (UI.POST[cur.s]) UI.POST[cur.s](cur.p); counters(m);
  }
  UI.render = render;
  UI.part = function (sel, html) { var e = $(sel); if (e) { e.innerHTML = html; e.classList.remove('al-in'); void e.offsetWidth; e.classList.add('al-in'); counters(e); } };
  function counters(scope) {
    [].slice.call(scope.querySelectorAll('.al-count')).forEach(function (el) {
      var to = +el.dataset.to, from = +(el.dataset.from || 0); el.dataset.from = to;
      if (U.reducedMotion() || from === to) { el.textContent = fmt(to); return; }
      var t0 = performance.now(), d = 650; (function f(now) { var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(f); })(t0);
    });
  }
  UI.toast = function (t, ok) { var e = $('.al-toast'); e.textContent = t; e.className = 'al-toast is-on' + (ok === false ? ' is-err' : ''); clearTimeout(H.t); H.t = setTimeout(function () { e.classList.remove('is-on'); }, 3600); };
  UI.dialog = function (html) { var d = $('.al-dlg'); d.hidden = !html; d.innerHTML = html ? '<div class="al-dlg-b">' + html + '</div>' : ''; };

  // ── Pantalla principal: tres directorios independientes ───────────────────
  UI.TITLE.home = function () { return 'Aerolíneas'; };
  UI.VIEWS.home = function () {
    var card = function (act, key, t, d, n, l) { return '<button type="button" class="al-home-c" data-act="' + act + '">' + ph('career/airlines/assets/photos/sections/' + key + '.jpg', 'Fotografía real pendiente · ' + key + '.jpg') + '<div class="al-home-b"><h2>' + t + '</h2><p>' + d + '</p><span class="al-home-n"><b class="al-count" data-to="' + n + '">0</b> ' + l + '</span><span class="al-go">Abrir directorio ' + ico('chev') + '</span></div></button>'; };
    return '<div class="al-hero"><h1>AEROLÍNEAS</h1><p>Directorios de aerolíneas, fabricantes de aeronaves y fabricantes de motores de My Career. Cada registro muestra su fuente y su estado de verificación.</p></div>' +
      '<div class="al-home">' + card('dir-air', 'airlines', 'Aerolíneas', 'Expedientes de las compañías del Mercado Laboral: flota, bases, rutas, historia y tu relación con ellas.', M.AIRLINES.length, 'aerolíneas registradas') +
      card('dir-mfr', 'manufacturers', 'Fabricantes de aeronaves', 'Fabricantes actuales e históricos de aviones de ala fija, sus familias, modelos y expedientes técnicos.', A.MFR.length, 'fabricantes') +
      card('dir-eng', 'engines', 'Fabricantes de motores', 'Fabricantes de motores de la aviación civil, sus modelos, empuje y las aeronaves compatibles.', A.EMFR.length, 'fabricantes') + '</div>' +
      '<div class="al-foot"><button type="button" class="al-link" data-act="res">Lista exacta de recursos visuales por conseguir</button></div>';
  };

  // ── Directorio de aerolíneas ──────────────────────────────────────────────
  UI.TITLE['dir-air'] = function () { return 'Directorio de aerolíneas'; };
  function airCard(a) {
    var c = A.corp(a.id), ms = A.mfrsOf(a.id).map(function (m) { return A.mfr[m].name; });
    return '<button type="button" class="al-card" data-act="open" data-id="' + a.id + '">' + ph('career/airlines/assets/photos/airlines/' + a.id + '.jpg', 'Fotografía real pendiente') + '<div class="al-card-b"><div class="al-card-h">' + logo(a) + '<span><b>' + esc(a.name) + '</b><small>' + esc(cname(a.c)) + '</small></span></div>' +
      '<div class="al-chips">' + chip('IATA ' + a.id) + chip('OACI ' + a.icao) + chip(A.category(a.id), 'blue') + (c.op ? chip(A.OP[c.op]) : chip('Operación: pendiente', 'muted')) + '</div><div class="al-card-m"><span>Fabricantes</span><b>' + esc(ms.join(', ') || A.pending) + '</b></div><div class="al-card-m"><span>Flota</span><b>' + A.pending + '</b></div></div></button>';
  }
  function airRow(a) {
    var c = A.corp(a.id), ms = A.mfrsOf(a.id).map(function (m) { return A.mfr[m].name; });
    return '<button type="button" class="al-row" data-act="open" data-id="' + a.id + '">' + logo(a) + '<b class="al-r-n">' + esc(a.name) + '</b><span>' + esc(cname(a.c)) + '</span><span>' + a.id + '</span><span>' + a.icao + '</span><span>' + A.category(a.id) + '</span><span>' + (c.op ? A.OP[c.op] : 'Pendiente') + '</span><span class="al-r-m">' + esc(ms.join(', ')) + '</span><span>' + A.pending + '</span></button>';
  }
  function dirResults() {
    var d = S.dir, L = A.filter(d.f, d.q), st = A.stats(L);
    var stats = [['Aerolíneas registradas', st.airlines], ['Países representados', st.countries], ['Fabricantes utilizados', st.mfrs], ['Familias de aeronaves en flotas', st.models]].map(function (x) { return '<div class="al-stat"><b class="al-count" data-to="' + x[1] + '" data-from="' + ((S.lastStats || {})[x[0]] || 0) + '">0</b><span>' + x[0] + '</span></div>'; }).join('');
    S.lastStats = {}; [['Aerolíneas registradas', st.airlines], ['Países representados', st.countries], ['Fabricantes utilizados', st.mfrs], ['Familias de aeronaves en flotas', st.models]].forEach(function (x) { S.lastStats[x[0]] = x[1]; });
    UI.part('.al-stats', stats);
    var body = L.length ? (d.view === 'cards' ? '<div class="al-cards">' + L.map(airCard).join('') + '</div>' : '<div class="al-rows"><div class="al-row is-h"><span></span><span>Aerolínea</span><span>País</span><span>IATA</span><span>OACI</span><span>Categoría</span><span>Operación</span><span>Fabricantes</span><span>Flota</span></div>' + L.map(airRow).join('') + '</div>') : empty('Ninguna aerolínea coincide', 'Prueba a limpiar los filtros.');
    UI.part('.al-res', '<div class="al-resh"><b>' + L.length + ' aerolínea' + (L.length === 1 ? '' : 's') + '</b></div>' + body);
  }
  UI.VIEWS['dir-air'] = function () {
    var d = S.dir, all = M.AIRLINES, countries = Array.from(new Set(all.map(function (a) { return a.c; }))).sort(function (a, b) { return cname(a).localeCompare(cname(b), 'es'); });
    var mf = Array.from(new Set([].concat.apply([], all.map(function (a) { return A.mfrsOf(a.id); }))));
    var feat = A.featured(all).map(function (a) { return '<button type="button" class="al-feat" data-act="open" data-id="' + a.id + '">' + ph('career/airlines/assets/photos/airlines/' + a.id + '.jpg', 'Foto pendiente') + '<div>' + logo(a) + '<span><b>' + esc(a.name) + '</b><small>' + esc(cname(a.c)) + ' · ' + A.category(a.id) + ' · prestigio ' + M.prestige(a.id) + '</small></span></div></button>'; }).join('');
    return '<div class="al-title"><h1>Directorio de aerolíneas</h1><p>Misma fuente que el Mercado Laboral: si una aerolínea se agrega allí, aparece aquí.</p></div><div class="al-stats"></div>' +
      '<h3 class="al-h3">Aerolíneas destacadas <small>prestigio, alcance en el catálogo, diversidad geográfica y de categoría</small></h3><div class="al-feats">' + feat + '</div>' +
      '<div class="al-ctl"><label class="al-search">' + ico('search') + '<input type="text" data-k="q" value="' + esc(d.q) + '" placeholder="Buscar por nombre, código IATA u OACI" aria-label="Buscar aerolínea"></label>' +
      '<select data-f="region">' + opts(Object.keys(M.REGIONS).map(function (k) { return [k, M.REGIONS[k].n]; }), d.f.region, 'Todos los continentes') + '</select><select data-f="country">' + opts(countries.map(function (c) { return [c, cname(c)]; }), d.f.country, 'Todos los países') + '</select>' +
      '<select data-f="cat">' + opts([['Regional', 'Regional'], ['Nacional', 'Nacional'], ['Internacional', 'Internacional']], d.f.cat, 'Toda categoría') + '</select><select data-f="mfr">' + opts(mf.map(function (m) { return [m, A.mfr[m].name]; }), d.f.mfr, 'Todo fabricante') + '</select>' +
      '<select data-f="status">' + opts([['op', 'En operación']], d.f.status, 'Todo estado operacional') + '</select><select data-f="op">' + opts([['pax', 'Pasajeros'], ['both', 'Pasajeros y carga'], ['cargo', 'Carga']], d.f.op, 'Todo tipo de operación') + '</select>' +
      '<button type="button" class="al-btn is-ghost" data-act="clear">Limpiar filtros</button>' + seg('view', [['cards', ico('grid') + 'Tarjetas'], ['list', ico('list') + 'Lista']], d.view) + '</div><div class="al-res"></div>';
  };
  UI.POST['dir-air'] = dirResults;

  // ── Expediente de aerolínea (pantalla completa, 7 pestañas) ───────────────
  var TABS = [['general', 'General'], ['fleet', 'Flota'], ['mfrs', 'Fabricantes'], ['bases', 'Bases y hubs'], ['routes', 'Rutas'], ['history', 'Historia'], ['mine', 'Mi relación']];
  UI.TITLE.airline = function (p) { return AL[p.id].name; };
  var tabOf = function (id) { return S.tab[id] || 'general'; };
  function dhead(id) {
    var a = AL[id], c = A.corp(id), f = M.isFollowed(id), co = A.category(id);
    return '<div class="al-dh">' + logo(a, 1) + '<div class="al-dh-t"><h1>' + esc(c.full || a.name) + '</h1><p>' + esc(c.comm || a.name) + '</p></div>' +
      '<div class="al-dh-a"><button type="button" class="al-btn' + (f ? ' is-on' : '') + '" data-act="follow" data-id="' + id + '">' + ico('star') + (f ? 'EN SEGUIMIENTO' : 'SEGUIR AEROLÍNEA') + '</button><button type="button" class="al-btn is-ghost" data-act="jobs" data-id="' + id + '">' + ico('target') + 'Empleo en Mercado Laboral</button></div>' +
      '<dl class="al-dh-m">' + kv('País', esc(cname(a.c))) + kv('Sede principal', val(c.hq)) + kv('IATA / OACI', a.id + ' / ' + a.icao) + kv('Fundación', val(a.since) + ' ' + vfc) + kv('Tipo', esc(co) + (c.op ? ' · ' + A.OP[c.op] : ' · ' + na('Operación pendiente'))) +
      kv('Sitio web oficial', c.web ? '<a href="' + c.web + '" target="_blank" rel="noopener noreferrer">' + esc(c.web.replace(/^https?:\/\//, '')) + ' ' + ico('link') + '</a>' : na()) + kv('Seguimiento', f ? 'Seguida' : 'No seguida') + '</dl></div>';
  }
  UI.VIEWS.airline = function (p) {
    return dhead(p.id) + '<div class="al-tabs" role="tablist">' + TABS.map(function (t) { return '<button type="button" role="tab" data-act="tab" data-v="' + t[0] + '" aria-selected="' + (t[0] === tabOf(p.id)) + '">' + t[1] + '</button>'; }).join('') + '</div><div class="al-tabbody al-in"></div>';
  };
  UI.POST.airline = function (p) { tabBody(p.id); };
  function tabBody(id, keepScroll) {
    destroyMap(); var t = tabOf(id), b = $('.al-tabbody'); b.classList.remove('al-in'); void b.offsetWidth; b.classList.add('al-in');
    b.innerHTML = UI.TABS[t](id); $$('.al-tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x.dataset.v === t)); }); counters(b);
    if (UI.TABPOST[t]) UI.TABPOST[t](id);
  }
  UI.tabBody = tabBody; UI.TABS = {}; UI.TABPOST = {};

  // General
  UI.TABS.general = function (id) {
    var a = AL[id], c = A.corp(id), ff = A.fleetFams(id), ms = A.mfrsOf(id), b = A.bases(id);
    var g = c.grp ? A.GROUPS[c.grp] : null;
    return '<div class="al-pan">' + ph('career/airlines/assets/photos/airlines/' + id + '.jpg', 'Fotografía panorámica real pendiente · ' + id + '.jpg', 'is-wide') + '</div>' +
      '<div class="al-banner">' + vfc + ' Los datos de esta ficha provienen de conocimiento general sin cita documental. Las cifras estimadas se identifican como tales; lo que falta aparece como «Pendiente de información».</div>' +
      '<dl class="al-grid">' + kv('Nombre completo', val(c.full)) + kv('Nombre comercial', val(c.comm)) + kv('País', esc(cname(a.c))) + kv('Sede principal', val(c.hq)) + kv('Código IATA', a.id) + kv('Código OACI', a.icao) + kv('Fundación / origen', val(a.since)) +
      kv('Categoría', A.category(id) + (M.prestige(id) >= 70 ? ' <small class="al-muted">(Elite en el juego)</small>' : '')) + kv('Tipo de operación', c.op ? A.OP[c.op] : na()) + kv('Tamaño de flota', na('Pendiente de información (sin cifra fiable cargada)')) +
      kv('Fabricantes utilizados', ms.length ? ms.map(function (m) { return '<button type="button" class="al-lnk" data-act="mfr" data-id="' + m + '">' + esc(A.mfr[m].name) + '</button>'; }).join(', ') : na()) +
      kv('Modelos (familias)', ff.fams.length ? ff.fams.map(function (f) { return '<button type="button" class="al-lnk" data-act="model" data-id="' + f + '" data-from="' + id + '">' + esc(A.fam[f].name) + '</button>'; }).join(', ') : na()) +
      kv('Bases y hubs', b.principal.length + b.secondary.length + ' (según catálogo)') + kv('Destinos', b.airports.length + ' (según rutas del catálogo)') + '</dl>' +
      '<div class="al-two"><section class="al-sec"><h3>Historia resumida</h3><p>' + (c.sum ? esc(c.sum) + ' ' + vfc : na()) + '</p><button type="button" class="al-link" data-act="tab" data-v="history">Ver la historia completa ' + ico('chev') + '</button></section>' +
      '<section class="al-sec"><h3>Operaciones e información corporativa</h3><p>' + na('Descripción de operaciones: pendiente de información') + '</p><dl class="al-grid is-2">' + kv('Alianza', val(c.alliance) + (c.alliance ? ' ' + vfc : '')) + kv('Grupo empresarial', g ? esc(g.n) : na('Ninguno registrado')) + '</dl></section></div>' +
      '<div class="al-row2"><button type="button" class="al-btn" data-act="jobs" data-id="' + id + '">' + ico('target') + 'Ver esta aerolínea en Mercado Laboral</button></div>' + UI.srcBlock('al:' + id);
  };

  // Flota (catálogo por familias; cantidades y matrículas solo cuando existan datos documentados)
  UI.TABS.fleet = function (id) {
    var ff = A.fleetFams(id), ms = A.mfrsOf(id), sel = S.fleetMfr[id] || '', sub = S.fleetSub[id] || 'actual';
    var fams = ff.fams.filter(function (f) { return !sel || A.fam[f].mfr === sel; });
    var sum = ['Total de aeronaves', 'Aeronaves operativas', 'Almacenadas temporalmente', 'Retiradas', 'Pedidos confirmados'].map(function (l) { return '<div class="al-stat is-na"><b>—</b><span>' + l + '</span><small>Pendiente de información</small></div>'; }).join('');
    var mcards = ms.map(function (m) { var mm = A.mfr[m], n = ff.fams.filter(function (f) { return A.fam[f].mfr === m; }).length; return '<button type="button" class="al-mcard" data-act="fmfr" data-id="' + id + '" data-v="' + m + '" aria-pressed="' + (sel === m) + '">' + mlogo(m, mm.name, 'logos-mfr') + '<span><b>' + esc(mm.name) + '</b><small>' + n + ' familia' + (n === 1 ? '' : 's') + ' en la flota</small></span></button>'; }).join('');
    var cards = fams.map(function (f) {
      var fm = A.fam[f], vs = A.famVars(f), v0 = vs[0];
      return '<button type="button" class="al-model" data-act="model" data-id="' + f + '" data-from="' + id + '">' + ph('career/airlines/assets/photos/models/' + A.imgKey(v0 ? v0.id : f) + '.jpg', 'Fotografía real pendiente', 'is-mini') + '<div class="al-model-b"><small>' + esc(A.mfr[fm.mfr].name) + ' · ' + esc(fm.role) + '</small><b>' + esc(fm.name) + '</b>' +
        '<div class="al-model-m"><span>Variante exacta en la flota</span><i>' + A.pending + '</i></div><div class="al-model-m"><span>Unidades</span><i>' + A.pending + '</i></div><div class="al-model-m"><span>Estado / función</span><i>' + A.pending + '</i></div>' +
        '<div class="al-model-m"><span>Ficha técnica</span><i>' + vs.length + ' variante' + (vs.length === 1 ? '' : 's') + ' documentada' + (vs.length === 1 ? '' : 's') + (v0 && v0.len ? ' · ' + fmt(v0.len) + ' m de longitud (ref.)' : '') + '</i></div></div></button>';
    }).join('');
    return '<div class="al-banner">' + vfc + ' La flota se muestra por <b>familias</b> según el catálogo del Mercado Laboral. Cantidades, variantes exactas, matrículas y estados quedan «Pendiente de información»: no se inventan.</div>' +
      '<h3 class="al-h3">Resumen de flota</h3><div class="al-stats is-5">' + sum + '</div>' +
      '<h3 class="al-h3">Fabricantes utilizados <small>selecciona uno para ver sus modelos</small></h3><div class="al-mcards">' + (mcards || empty('Sin fabricantes registrados')) + '</div>' +
      '<div class="al-subtabs">' + seg('fsub', [['actual', 'Flota actual'], ['hist', 'Flota histórica'], ['fut', 'Flota futura']], sub) + '</div>' +
      (sub === 'actual' ? '<h3 class="al-h3">Modelos y variantes de la flota actual</h3><div class="al-models">' + (cards || empty('Sin modelos para este fabricante')) + '</div>' + (ff.unmapped.length ? '<p class="al-muted">Sin expediente aún: ' + esc(ff.unmapped.join(', ')) + '.</p>' : '') +
        '<h3 class="al-h3">Aeronaves individuales y matrículas</h3>' + empty('Sin aeronaves individuales cargadas', 'No se inventan matrículas ni números MSN. Cada aeronave tendrá su expediente (matrícula, MSN, fechas, operadores anteriores, motores) cuando exista información pública documentada.')
        : sub === 'hist' ? '<h3 class="al-h3">Flota histórica</h3>' + empty('Sin modelos históricos documentados', 'Se mostrará cada modelo con su periodo de operación y fecha de retiro cuando existan datos fiables.')
          : '<h3 class="al-h3">Flota futura</h3>' + empty('Sin pedidos documentados', 'Se diferenciará entre pedido firme, opción de compra y acuerdo preliminar. Los pedidos no reciben matrículas ficticias.')) +
      '<h3 class="al-h3">Línea de tiempo de la flota</h3>' + (A.FLEETEVENTS && A.FLEETEVENTS[id] ? '' : empty('Sin eventos de flota documentados', 'Aquí se podrán consultar por año las incorporaciones, retiradas, cambios de modelo y nuevos pedidos.')) + UI.srcBlock('al:' + id + ':fleet', 'Familias de flota: catálogo del Mercado Laboral (referencial). ' + vfc);
  };

  // Fabricantes de la aerolínea
  UI.TABS.mfrs = function (id) {
    var ms = A.mfrsOf(id), ff = A.fleetFams(id).fams;
    return '<div class="al-banner">' + vfc + ' Navegación cruzada: aerolínea → fabricante → modelo → motor. La información técnica vive en un único registro por modelo.</div>' + (ms.length ? ms.map(function (m) {
      var mm = A.mfr[m], fs = ff.filter(function (f) { return A.fam[f].mfr === m; });
      return '<section class="al-sec al-mf"><div class="al-mf-h">' + mlogo(m, mm.name, 'logos-mfr') + '<div><h3>' + esc(mm.name) + '</h3><small>' + esc(mm.country) + ' · ' + (mm.founded || 'Fundación pendiente') + ' · ' + esc(mm.status) + '</small></div><button type="button" class="al-btn is-ghost is-sm" data-act="mfr" data-id="' + m + '">Perfil del fabricante</button></div>' +
        '<p class="al-muted">Modelos operados (familias): ' + fs.length + ' · Unidades: ' + A.pending + ' · Periodos de operación: ' + A.pending + '</p><div class="al-chips">' + fs.map(function (f) { return '<button type="button" class="al-chip is-btn" data-act="model" data-id="' + f + '" data-from="' + id + '">' + esc(A.fam[f].name) + ' · ' + A.famVars(f).length + ' variantes</button>'; }).join('') + '</div></section>';
    }).join('') : empty('Sin fabricantes registrados')) + UI.srcBlock('al:' + id + ':mfrs');
  };

  // Bases y hubs (categorías separadas; mapa + listado)
  var BT = [['principal', 'Hub principal', '#6fb4ff'], ['secondary', 'Hubs secundarios', '#2ed3a0'], ['operating', 'Bases operativas', '#ffb020'], ['airports', 'Aeropuertos de operación', '#8896ab']];
  UI.TABS.bases = function (id) {
    var b = A.bases(id), f = S.baf[id] || (S.baf[id] = { q: '', region: '', country: '' }), cs = A.countries(id);
    return '<div class="al-banner">' + vfc + ' Una <b>base operativa</b> (personal y recursos) no es un <b>hub</b> (centro de conexiones) ni un <b>aeropuerto de operación</b> (recibe vuelos). La clasificación hub principal/secundario sigue el catálogo del Mercado Laboral; las bases operativas están pendientes.</div>' +
      '<div class="al-stats is-4"><div class="al-stat"><b>' + (b.principal[0] || '—') + '</b><span>Hub principal</span></div><div class="al-stat"><b class="al-count" data-to="' + b.secondary.length + '">0</b><span>Hubs secundarios</span></div><div class="al-stat is-na"><b>—</b><span>Bases operativas</span><small>Pendiente de información</small></div><div class="al-stat"><b class="al-count" data-to="' + cs.length + '">0</b><span>Países donde opera</span></div></div>' +
      '<div class="al-legend">' + BT.map(function (t) { return '<span><i style="background:' + t[2] + '"></i>' + t[1] + '</span>'; }).join('') + '</div><div class="al-map"></div>' +
      '<div class="al-ctl"><label class="al-search">' + ico('search') + '<input type="text" data-k="bq" value="' + esc(f.q) + '" placeholder="Aeropuerto, ciudad, código OACI o IATA" aria-label="Buscar aeropuerto"></label><select data-bf="region">' + opts(Object.keys(M.REGIONS).map(function (k) { return [k, M.REGIONS[k].n]; }), f.region, 'Todos los continentes') + '</select><select data-bf="country">' + opts(cs.map(function (c) { return [c, cname(c)]; }), f.country, 'Todos los países') + '</select></div><div class="al-baseres"></div>';
  };
  function baseList(id) {
    var b = A.bases(id), f = S.baf[id], q = f.q.trim().toLowerCase(), h = '';
    BT.forEach(function (t) {
      var L = (b[t[0]] || []).map(A.airport).filter(function (x) { return (!q || (x.iata + x.city + (x.icao || '') + (x.name || '') + x.short).toLowerCase().indexOf(q) > -1) && (!f.region || x.region === f.region) && (!f.country || x.c === f.country); });
      h += '<section class="al-sec"><h3><i class="al-dot" style="background:' + t[2] + '"></i>' + t[1] + ' <small>' + L.length + '</small></h3>' + (L.length ? '<div class="al-aps">' + L.map(function (x) { return '<button type="button" class="al-ap" data-act="apt" data-id="' + x.iata + '" data-al="' + id + '" data-t="' + t[0] + '"><b>' + x.iata + ' · ' + esc(x.city) + '</b><small>' + (x.icao || '—') + ' · ' + esc(cname(x.c)) + '</small></button>'; }).join('') + '</div>' : (t[0] === 'operating' ? empty('Sin bases operativas documentadas', 'Pendiente de información.') : '<p class="al-muted">Ninguno con estos filtros.</p>')) + '</section>';
    });
    UI.part('.al-baseres', h);
  }
  UI.TABPOST.bases = function (id) {
    baseList(id); var b = A.bases(id), mk = [];
    BT.forEach(function (t) { (b[t[0]] || []).forEach(function (k) { var x = A.airport(k); mk.push({ id: 'ap:' + k, lon: x.lon, lat: x.lat, kind: t[0] === 'airports' ? 'dest' : 'hub', r: t[0] === 'principal' ? 8 : 6, color: t[2], label: k, hiring: true, sel: t[0] !== 'airports', z: t[0] === 'principal' ? 3 : 2 }); }); });
    M.loadWorld().then(function (w) {
      if (!root || tabOf(id) !== 'bases' || !$('.al-map')) return; var h = A.airport(b.principal[0]);
      map = new M.MapView($('.al-map'), { onPick: function (x) { if (x.type === 'marker') UI.go('airport', { id: x.id.slice(3), al: id, t: BT.filter(function (t) { return (b[t[0]] || []).indexOf(x.id.slice(3)) > -1; }).map(function (t) { return t[0]; })[0] }); else if (x.type === 'cluster') map.flyTo({ lon: x.lon, lat: x.lat, zoomMul: 2.4, ms: 900 }); } });
      map.setWorld(w); map.setLayers({ markers: mk, routes: [], hi: {}, sel: 0, freeze: true }); map.setMode('flat'); map.flyTo({ lon: h.lon, lat: h.lat, k: 1.6, ms: 900, bump: 0 });
    }).catch(function () { var e = $('.al-map'); if (e) e.innerHTML = '<div class="al-empty"><b>No se pudo cargar el mapa mundial</b><span>Coloca countries-110m.json en career/market/assets/data/. El listado sigue disponible.</span></div>'; });
  };

  // Rutas (tabla completa; reutiliza M.AIRLINES[].routes, sin segunda base de rutas)
  UI.TABS.routes = function (id) {
    var f = S.rf[id] || (S.rf[id] = { q: '', region: '', country: '', status: '', page: 0 }), R = A.routes(id);
    var cs = Array.from(new Set([].concat.apply([], R.map(function (r) { return [r.from.c, r.to.c]; }))));
    return '<div class="al-banner">' + vfc + ' Rutas emblemáticas del catálogo del Mercado Laboral (<b>la misma fuente</b> que dibuja el mapa de esa sección). No incluye carga, chárter, militares ni vuelos especiales. Distancia: <b>calculada</b> (círculo máximo) entre aeropuertos. Aeronave y frecuencia: pendientes de información.</div>' +
      '<div class="al-ctl"><label class="al-search">' + ico('search') + '<input type="text" data-k="rq" value="' + esc(f.q) + '" placeholder="Aeropuerto, ciudad o código" aria-label="Buscar ruta"></label><select data-rf="region">' + opts(Object.keys(M.REGIONS).map(function (k) { return [k, M.REGIONS[k].n]; }), f.region, 'Todos los continentes') + '</select><select data-rf="country">' + opts(cs.map(function (c) { return [c, cname(c)]; }), f.country, 'Todos los países') + '</select>' +
      '<select data-rf="aircraft" disabled title="Sin aeronaves documentadas por ruta"><option>Aeronave (pendiente)</option></select><select data-rf="status">' + opts([['Activa', 'Activa'], ['Suspendida', 'Suspendida'], ['Histórica', 'Histórica']], f.status, 'Todo estado') + '</select></div><div class="al-routes"></div>' +
      '<h3 class="al-h3">Rutas suspendidas o históricas</h3>' + empty('Sin rutas suspendidas o históricas documentadas', 'Se mostrarán separadas de las activas cuando existan datos fiables.') + UI.srcBlock('al:' + id + ':routes', 'Rutas: catálogo del Mercado Laboral (referencial) ' + vfc + '. Distancias calculadas por el sistema, no publicadas por la aerolínea.');
  };
  function routeTable(id) {
    var f = S.rf[id], q = f.q.trim().toLowerCase(), R = A.routes(id).filter(function (r) {
      var txt = [r.from.iata, r.from.icao, r.from.city, r.from.name, r.to.iata, r.to.icao, r.to.city, r.to.name].join(' ').toLowerCase();
      return (!q || txt.indexOf(q) > -1) && (!f.region || r.from.region === f.region || r.to.region === f.region) && (!f.country || r.from.c === f.country || r.to.c === f.country) && (!f.status || r.status === f.status);
    }), per = 25, pages = Math.max(1, Math.ceil(R.length / per)); f.page = Math.min(f.page, pages - 1);
    var rows = R.slice(f.page * per, f.page * per + per).map(function (r) {
      var ap = function (x) { return '<td><button type="button" class="al-lnk" data-act="apt" data-id="' + x.iata + '" data-al="' + id + '">' + x.iata + ' · ' + esc(x.city) + '</button></td><td>' + (x.icao || '—') + '</td><td class="al-t-n">' + (x.name ? esc(x.name) : na()) + '</td><td>' + esc(cname(x.c)) + '</td>'; };
      return '<tr>' + ap(r.from) + ap(r.to) + '<td>' + fmt(r.dist) + ' km <small class="al-muted">calc.</small></td><td>' + na() + '</td><td>' + na() + '</td><td>' + chip(r.status, 'ok') + '</td></tr>';
    }).join('');
    UI.part('.al-routes', '<div class="al-resh"><b>' + R.length + ' ruta' + (R.length === 1 ? '' : 's') + '</b><span class="al-muted">Rutas activas · se muestra cada par una vez (bidireccional)</span></div>' + (R.length ? '<div class="al-tw"><table class="al-table"><thead><tr><th>Origen</th><th>OACI</th><th>Aeropuerto de origen</th><th>País</th><th>Destino</th><th>OACI</th><th>Aeropuerto de destino</th><th>País</th><th>Distancia</th><th>Aeronave</th><th>Frecuencia</th><th>Estado</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (pages > 1 ? '<div class="al-pager"><button type="button" class="al-btn is-ghost is-sm" data-act="rpage" data-id="' + id + '" data-v="-1"' + (f.page ? '' : ' disabled') + '>Anterior</button><span>Página ' + (f.page + 1) + ' de ' + pages + '</span><button type="button" class="al-btn is-ghost is-sm" data-act="rpage" data-id="' + id + '" data-v="1"' + (f.page < pages - 1 ? '' : ' disabled') + '>Siguiente</button></div>' : '') : empty(A.routes(id).length ? 'Ninguna ruta coincide' : 'Sin rutas cargadas', A.routes(id).length ? 'Prueba a limpiar los filtros.' : 'Esta aerolínea todavía no tiene rutas documentadas en el catálogo: Pendiente de información.')));
  }
  UI.TABPOST.routes = routeTable;

  // Historia (línea de tiempo + categorías + alianzas + grupos)
  UI.TABS.history = function (id) {
    var c = A.corp(id), hf = S.hf[id] || (S.hf[id] = { cat: '', dec: '' }), ev = (c.hist || []).slice().sort(function (a, b) { return a.y - b.y; }), cats = Array.from(new Set(ev.map(function (e) { return e.cat; }))), decs = Array.from(new Set(ev.map(function (e) { return Math.floor(e.y / 10) * 10; })));
    var g = c.grp ? A.GROUPS[c.grp] : null, rel = A.related(id);
    var list = ev.filter(function (e) { return (!hf.cat || e.cat === hf.cat) && (!hf.dec || Math.floor(e.y / 10) * 10 === +hf.dec); });
    return '<div class="al-banner">' + vfc + ' Solo se incluyen hechos que el asistente conoce con confianza. Lo demás (fundadores, primeras aeronaves y rutas, crisis, cierres de bases…) queda <b>Pendiente de información</b>: no se inventan acontecimientos. Sin noticias en tiempo real.</div>' +
      '<div class="al-ctl">' + seg('hcat', [['', 'Todas']].concat(['Fundación', 'Flota', 'Expansión', 'Crisis', 'Alianzas', 'Grupos empresariales', 'Transformaciones corporativas', 'Cambios de nombre'].map(function (x) { return [x, x]; })), hf.cat) + '<select data-hf="dec">' + opts(decs.map(function (d) { return [d, d + 's']; }), hf.dec, 'Toda década') + '</select></div>' +
      '<h3 class="al-h3">Línea de tiempo <small>desde la fundación hasta la actualidad</small></h3>' + (list.length ? '<ol class="al-tl">' + list.map(function (e) { return '<li><i></i><div class="al-tl-y">' + e.y + '</div><div class="al-tl-b"><b>' + esc(e.t) + '</b> ' + chip(e.cat, 'blue') + '<p>' + esc(e.d) + '</p><small class="al-muted">Fotografía real: pendiente · Fuente: conocimiento general ' + vfc + '</small></div></li>'; }).join('') + '</ol>' : empty(ev.length ? 'Ningún acontecimiento con estos filtros' : 'Sin acontecimientos documentados', 'Pendiente de información.')) +
      '<h3 class="al-h3">Alianzas y relaciones comerciales</h3><dl class="al-grid">' + kv('Alianza global actual', c.alliance ? esc(c.alliance) + ' ' + vfc : na()) + kv('Fechas de ingreso y salida', na()) + kv('Acuerdos de código compartido', na()) + kv('Participaciones accionarias e inversiones', na()) + kv('Filiales y subsidiarias', na()) + '</dl>' +
      '<h3 class="al-h3">Grupo empresarial</h3>' + (g ? '<div class="al-sec"><b>' + esc(g.n) + '</b> ' + vfc + '<p>' + esc(g.note) + '</p>' + (rel.length ? '<div class="al-chips">' + rel.map(function (r) { return '<button type="button" class="al-chip is-btn" data-act="open" data-id="' + r.id + '">' + esc(r.name) + '</button>'; }).join('') + '</div>' : '<p class="al-muted">Otras compañías del grupo no están en el catálogo.</p>') + '<p class="al-muted">Propietarios y fechas de cambios corporativos: Pendiente de información.</p></div>' : empty('Sin grupo empresarial registrado', 'Pendiente de información.')) + UI.srcBlock('al:' + id + ':history');
  };
  UI.TABPOST.history = function () {};

  UI.TITLE.airport = function (p) { return p.id; };
  UI.TITLE.model = function (p) { return (A.fam[p.id] || {}).name || p.id; };
  UI.TITLE.aircraft = function (p) { return p.id; };
  UI.TITLE.res = function () { return 'Recursos visuales'; };
  UI.TITLE['dir-mfr'] = function () { return 'Fabricantes de aeronaves'; }; UI.TITLE.mfr = function (p) { return (A.mfr[p.id] || {}).name; };
  UI.TITLE['dir-eng'] = function () { return 'Fabricantes de motores'; }; UI.TITLE.emfr = function (p) { return (A.emfr[p.id] || {}).name; }; UI.TITLE.engine = function (p) { return p.id; };

  // ── Montaje ───────────────────────────────────────────────────────────────
  UI.state = function () { return S; };
  A.mount = function (screen, p) {
    if (root) { if (screen) { UI.go(screen, p); } return; }
    M.load(); S = A.saved || { stack: [{ s: 'home', p: {} }], dir: { view: 'cards', q: '', f: {} }, tab: {}, fleetMfr: {}, fleetSub: {}, baf: {}, rf: {}, hf: {}, mdir: { q: '', f: {} }, edir: { q: '', f: {} } };
    if (screen) S.stack.push({ s: screen, p: p || {} });
    root = document.createElement('div'); root.className = 'al-root'; root.dataset.q = U.quality();
    root.innerHTML = '<div class="al-top"><button type="button" class="al-icon al-back" data-act="back" aria-label="Volver">' + ico('back') + '</button><div class="al-crumbs" role="navigation" aria-label="Ruta de navegación"></div><button type="button" class="al-icon" data-act="close" aria-label="Cerrar y volver a My Career">' + ico('x') + '</button></div><div class="al-main"></div><div class="al-dlg" hidden></div><div class="al-toast" role="status" aria-live="polite"></div>';
    document.body.appendChild(root); document.documentElement.classList.add('al-lock');
    H.click = function (e) { var t = e.target.closest('[data-act]'); if (t && root.contains(t)) act(t); else if (e.target.classList.contains('al-dlg')) UI.dialog(''); };
    H.input = function (e) { var t = e.target; if (t.dataset.k === 'q') { S.dir.q = t.value; dirResults(); } else if (t.dataset.k === 'bq') { S.baf[top().p.id].q = t.value; baseList(top().p.id); } else if (t.dataset.k === 'rq') { var f = S.rf[top().p.id]; f.q = t.value; f.page = 0; routeTable(top().p.id); } else if (UI.onInput) UI.onInput(t); };
    H.change = function (e) {
      var t = e.target, d = t.dataset, id = top().p.id;
      if (d.f != null) { S.dir.f[d.f] = t.value; if (d.f === 'region' && S.dir.f.country && t.value && M.COUNTRIES[S.dir.f.country][1] !== t.value) S.dir.f.country = ''; render(true); }
      else if (d.bf != null) { S.baf[id][d.bf] = t.value; baseList(id); } else if (d.rf != null) { S.rf[id][d.rf] = t.value; S.rf[id].page = 0; routeTable(id); } else if (d.hf != null) { S.hf[id].dec = t.value; tabBody(id); } else if (UI.onChange) UI.onChange(t);
    };
    H.key = function (e) { if (e.key === 'Escape') { var dl = $('.al-dlg'); if (!dl.hidden) UI.dialog(''); } };
    H.err = function (e) { var i = e.target; if (i && i.tagName === 'IMG') i.remove(); };
    root.addEventListener('click', H.click); root.addEventListener('input', H.input); root.addEventListener('change', H.change); root.addEventListener('error', H.err, true); document.addEventListener('keydown', H.key);
    render(); M.loadProfile().then(function () { if (root && UI.POST[top().s] === undefined) return; });
  };
  UI.close = function () {
    if (!root) return; A.saved = S; destroyMap(); var r = root; root = null; document.removeEventListener('keydown', H.key); document.documentElement.classList.remove('al-lock'); r.classList.add('is-leaving'); setTimeout(function () { r.remove(); }, 380);
  };

  // ── Acciones ──────────────────────────────────────────────────────────────
  function act(t) {
    var a = t.dataset.act, id = t.dataset.id, v = t.dataset.v, cur = top();
    if (a === 'back') UI.back(); else if (a === 'close') UI.close(); else if (a === 'jump') { S.stack.length = +t.dataset.i + 1; render(); }
    else if (a === 'dir-air' || a === 'dir-mfr' || a === 'dir-eng' || a === 'res') UI.go(a);
    else if (a === 'open') UI.go('airline', { id: id }); else if (a === 'clear') { S.dir.q = ''; S.dir.f = {}; render(true); } else if (a === 'view') { S.dir.view = v; render(true); }
    else if (a === 'tab') { S.tab[cur.p.id] = v; tabBody(cur.p.id); } else if (a === 'fmfr') { S.fleetMfr[id] = S.fleetMfr[id] === v ? '' : v; tabBody(id); } else if (a === 'fsub') { S.fleetSub[cur.p.id] = v; tabBody(cur.p.id); }
    else if (a === 'hcat') { S.hf[cur.p.id].cat = v; tabBody(cur.p.id); } else if (a === 'rpage') { S.rf[id].page += +v; routeTable(id); }
    else if (a === 'mfr') UI.go('mfr', { id: id }); else if (a === 'model') UI.go('model', { id: id, from: t.dataset.from }); else if (a === 'apt') UI.go('airport', { id: id, al: t.dataset.al, t: t.dataset.t });
    else if (a === 'follow') { var on = M.toggleFollow(id); if (M.lastError) { UI.toast(M.lastError, false); return; } UI.toast(on ? AL[id].name + ' en seguimiento' : 'Dejaste de seguir ' + AL[id].name); render(true); }
    else if (a === 'jobs') { var go = function () { return MC.openMarket().then(function () { return M.openProfile ? M.openProfile(id, 'jobs') : null; }); }; UI.close(); go(); }
    else if (UI.ACT && UI.ACT[a]) UI.ACT[a](t, cur);
  }
})();