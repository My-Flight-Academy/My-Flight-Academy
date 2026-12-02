// My Career · Aerolíneas · núcleo: relaciones e índices. Sin DOM.
// Fuente única de aerolíneas, bases y rutas: MyCareer.market.AIRLINES (no se copia nada). Aquí solo se derivan vistas y se enlazan registros por id.
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, A = MC.airlines, AL = M.byId;
  var byId = function (arr) { var o = {}; arr.forEach(function (x) { o[x.id] = x; }); return o; };
  A.mfr = byId(A.MFR); A.fam = byId(A.FAM); A.var = byId(A.VAR); A.emfr = byId(A.EMFR); A.eng = byId(A.ENG);
  A.famVars = function (fid) { return A.VAR.filter(function (v) { return v.fam === fid; }); };
  A.corp = function (id) { return A.CORP[id] || {}; };
  A.list = function () { return M.AIRLINES; };
  A.region = function (id) { return M.region(id); };
  A.category = function (id) { var p = M.prestige(id); return p >= 50 ? 'Internacional' : p >= 30 ? 'Nacional' : 'Regional'; };
  A.pending = 'Pendiente de información';
  A.na = 'No disponible';

  // ── Aeropuertos (catálogo de Mercado Laboral + ICAO/nombre oficial de esta sección) ──
  A.airport = function (k) {
    var b = M.AIRPORTS[k]; if (!b) return null; var x = A.AP[k] || {};
    return { iata: k, icao: x.icao || null, name: x.name || null, short: b[0], city: b[1], c: b[2], lat: b[3], lon: b[4], region: (M.COUNTRIES[b[2]] || [])[1] || null };
  };
  A.dist = function (a, b) { // círculo máximo, km (calculada, no publicada)
    var R = 6371, d = Math.PI / 180, p1 = a.lat * d, p2 = b.lat * d, dp = (b.lat - a.lat) * d, dl = (b.lon - a.lon) * d, h = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  };

  // ── Flota por familias (derivada del catálogo; sin cantidades) ──
  A.fleetFams = function (id) {
    var out = [], un = []; AL[id].fleet.forEach(function (s) { var m = A.FLEETMAP[s]; if (!m) { un.push(s); return; } m.forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); }); });
    return { fams: out, unmapped: un };
  };
  A.mfrsOf = function (id) { var o = []; A.fleetFams(id).fams.forEach(function (f) { var m = A.fam[f].mfr; if (o.indexOf(m) < 0) o.push(m); }); return o; };
  A.operators = function (fid) { return M.AIRLINES.filter(function (a) { return A.fleetFams(a.id).fams.indexOf(fid) > -1; }); };
  A.operatorsOfMfr = function (mid) { return M.AIRLINES.filter(function (a) { return A.mfrsOf(a.id).indexOf(mid) > -1; }); };
  // Motor → aeronaves compatibles (relación declarada) y aerolíneas que SEGURO lo usan (solo si el motor es el único ofrecido para la variante).
  A.engineVars = function (eid) { var r = []; A.VAR.forEach(function (v) { v.eng.forEach(function (x) { if (x[0] === eid) r.push({ v: v, rel: x[1] }); }); }); return r; };
  A.engineUsers = function (eid) {
    var set = {}; A.engineVars(eid).forEach(function (x) { if (x.rel === 'only') A.operators(x.v.fam).forEach(function (a) { set[a.id] = 1; }); });
    return Object.keys(set).map(function (k) { return AL[k]; });
  };
  A.mfrFamilies = function (mid) { return A.FAM.filter(function (f) { return f.mfr === mid; }); };
  A.mfrEngineTypes = function (mid) { var t = {}; A.mfrFamilies(mid).forEach(function (f) { A.famVars(f.id).forEach(function (v) { v.eng.forEach(function (x) { var e = A.eng[x[0]]; if (e) t[e.type] = 1; }); }); }); return Object.keys(t); };

  // ── Bases y rutas (reutiliza MyCareer.market.AIRLINES[].routes; sin rutas simuladas del juego) ──
  A.routes = function (id) {
    return AL[id].routes.map(function (r) {
      var a = A.airport(r[0]), b = A.airport(r[1]);
      return { from: a, to: b, dist: A.dist(a, b), aircraft: null, freq: null, status: 'Activa', note: 'Ruta emblemática del catálogo (referencial)' };
    });
  };
  A.bases = function (id) {
    var h = AL[id].hubs, r = A.routes(id), seen = {}, ops = [];
    r.forEach(function (x) { [x.from.iata, x.to.iata].forEach(function (k) { if (h.indexOf(k) < 0 && !seen[k]) { seen[k] = 1; ops.push(k); } }); });
    return { principal: h.slice(0, 1), secondary: h.slice(1), operating: [], airports: ops };
  };
  A.destCount = function (id) { return A.bases(id).airports.length; };
  A.countries = function (id) { var s = {}; AL[id].hubs.forEach(function (k) { s[M.AIRPORTS[k][2]] = 1; }); A.routes(id).forEach(function (x) { s[x.from.c] = 1; s[x.to.c] = 1; }); return Object.keys(s); };

  // ── Directorio: filtros, estadísticas y destacadas ──
  A.filter = function (f, q) {
    q = String(q || '').trim().toLowerCase();
    return M.AIRLINES.filter(function (a) {
      var c = A.corp(a.id);
      if (q && !(a.name.toLowerCase().indexOf(q) > -1 || a.id.toLowerCase() === q || a.icao.toLowerCase() === q || (c.comm || '').toLowerCase().indexOf(q) > -1)) return false;
      if (f.region && A.region(a.id) !== f.region) return false;
      if (f.country && a.c !== f.country) return false;
      if (f.cat && A.category(a.id) !== f.cat) return false;
      if (f.mfr && A.mfrsOf(a.id).indexOf(f.mfr) < 0) return false;
      if (f.status && f.status !== 'op') return false; // todas las aerolíneas del catálogo están en operación
      if (f.op && (c.op || 'null') !== f.op) return false;
      return true;
    });
  };
  A.stats = function (list) {
    var c = {}, m = {}, mo = {}; list.forEach(function (a) { c[a.c] = 1; A.mfrsOf(a.id).forEach(function (x) { m[x] = 1; }); A.fleetFams(a.id).fams.forEach(function (x) { mo[x] = 1; }); });
    return { airlines: list.length, countries: Object.keys(c).length, mfrs: Object.keys(m).length, models: Object.keys(mo).length };
  };
  // Destacadas: prestigio + alcance (rutas y países del catálogo) con diversidad geográfica (máx. 2 por región) y de categoría.
  A.featured = function (list, n) {
    n = n || 6; var sc = list.map(function (a) { return { a: a, s: M.prestige(a.id) * 0.55 + Math.min(40, A.routes(a.id).length * 3 + A.countries(a.id).length * 2) * 0.45 }; }).sort(function (x, y) { return y.s - x.s; });
    var out = [], reg = {}, cat = {};
    sc.forEach(function (x) { var r = A.region(x.a.id); if (out.length < n && (reg[r] || 0) < 2) { out.push(x.a); reg[r] = (reg[r] || 0) + 1; cat[A.category(x.a.id)] = 1; } });
    if (out.length === n && Object.keys(cat).length < 2) { // diversidad de categorías sin romper el límite por región
      var last = out[n - 1], lr = A.region(last.id), alt = sc.filter(function (x) { var r = A.region(x.a.id); return A.category(x.a.id) !== 'Internacional' && out.indexOf(x.a) < 0 && (r === lr || (reg[r] || 0) < 2); })[0];
      if (alt) out[n - 1] = alt.a;
    }
    return out;
  };

  // ── Mi relación: seguimiento (máx. 5) y objetivos (máx. 3) con el sistema existente de Mercado Laboral ──
  A.state = function () { return M.state(); };
  A.related = function (id) { var g = A.corp(id).grp; return g ? M.AIRLINES.filter(function (a) { return a.id !== id && A.corp(a.id).grp === g; }) : []; };
  A.goalInfo = function (id) {
    var open = M.openVacancies(id), best = open.map(M.compat).sort(function (a, b) { return M.stateOrder[a.state] - M.stateOrder[b.state] || b.score - a.score; })[0] || null, pr = M.goalProgress(id), ratings = {}, exp = {};
    open.forEach(function (v) { if (v.req.rating) ratings[v.req.rating] = 1; if (v.req.pref) exp[v.req.pref] = 1; });
    return { open: open, best: best, pr: pr, ratings: Object.keys(ratings), exp: Object.keys(exp), hours: pr.req.hours };
  };

  // ── Recursos visuales exactos que debes conseguir (nombre, carpeta, tipo, proporción) ──
  A.resources = function () {
    var R = [], add = function (g, file, dir, what, ratio) { R.push({ g: g, file: file, dir: dir, what: what, ratio: ratio }); };
    [['airlines', 'Aerolíneas (directorio)', 'Fotografía real representativa'], ['manufacturers', 'Fabricantes de aeronaves', 'Fotografía real de un avión del fabricante'], ['engines', 'Fabricantes de motores', 'Fotografía real de un motor']].forEach(function (s) { add('Tarjetas de acceso', s[0] + '.jpg', 'career/airlines/assets/photos/sections/', s[1] + ': ' + s[2], '16:9 · 1600×900'); });
    M.AIRLINES.forEach(function (a) { add('Logotipos de aerolíneas (compartidos con Mercado Laboral)', a.id + '.svg', 'career/market/assets/logos/', 'Logotipo oficial de ' + a.name, 'SVG (o PNG cuadrado 512×512 con el mismo nombre)'); });
    M.AIRLINES.forEach(function (a) { add('Fotografías de aerolíneas', a.id + '.jpg', 'career/airlines/assets/photos/airlines/', 'Aeronave real de ' + a.name + ' (en vuelo, plataforma, despegue o aterrizaje)', '16:9 · 1600×900'); });
    A.MFR.forEach(function (m) { add('Fabricantes de aeronaves', m.id + '.svg', 'career/airlines/assets/logos-mfr/', 'Logotipo oficial de ' + m.name, 'SVG o PNG 512×512'); add('Fabricantes de aeronaves', m.id + '.jpg', 'career/airlines/assets/photos/sections/', 'Fotografía real de una aeronave de ' + m.name, '16:9 · 1600×900'); });
    A.VAR.forEach(function (v) { add('Fotografías de modelos', v.id + '.jpg', 'career/airlines/assets/photos/models/', 'Exterior real del ' + A.fam[v.fam].name + ' variante ' + v.name, '16:9 · 1600×900'); add('Fotografías de modelos', v.id + '-cabina.jpg', 'career/airlines/assets/photos/models/', 'Cabina de pasajeros del ' + v.name + ' (opcional)', '16:9'); add('Fotografías de modelos', v.id + '-cockpit.jpg', 'career/airlines/assets/photos/models/', 'Cabina de pilotos del ' + v.name + ' (opcional)', '16:9'); });
    A.EMFR.forEach(function (m) { add('Fabricantes de motores', m.id + '.svg', 'career/airlines/assets/logos-engine/', 'Logotipo oficial de ' + m.name, 'SVG o PNG 512×512'); });
    A.ENG.forEach(function (e) { add('Fotografías de motores', e.id.replace(/[^A-Za-z0-9]+/g, '-') + '.jpg', 'career/airlines/assets/photos/engines/', 'Fotografía real del motor ' + e.id, '16:9 · 1600×900'); });
    Object.keys(A.AP).forEach(function (k) { add('Fotografías de aeropuertos', k + '.jpg', 'career/airlines/assets/photos/airports/', 'Fotografía real de ' + A.AP[k].name, '16:9 · 1600×900'); });
    return R;
  };
  A.imgKey = function (id) { return String(id).replace(/[^A-Za-z0-9]+/g, '-'); };
})();