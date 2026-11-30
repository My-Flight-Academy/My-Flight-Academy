// My Career · Mercado laboral · motor de mapa (Canvas 2D, sin dependencias).
// Globo ortográfico y mapa plano (Mercator) comparten vista (lon/lat), selección, filtros y capas.
// Solo se redibuja cuando algo cambia (animación, arrastre, datos). Calidad adaptada a M.util.quality().
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market, U = MC.util, D = Math.PI / 180, TAU = Math.PI * 2;
  var WORLD_URLS = ['career/market/assets/data/countries-110m.json', 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json'];
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var merc = function (p) { p = Math.max(-85, Math.min(85, p / D)) * D; return Math.log(Math.tan(Math.PI / 4 + p / 2)); };
  var unmerc = function (y) { return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / D; };
  var wrap = function (l) { return ((l + 540) % 360) - 180; };

  // ── TopoJSON → países con anillos exteriores precalculados ────────────────
  function decode(topo) {
    var t = topo.transform, arcs = topo.arcs.map(function (a) {
      var x = 0, y = 0; return a.map(function (p) { x += p[0]; y += p[1]; return t ? [x * t.scale[0] + t.translate[0], y * t.scale[1] + t.translate[1]] : [x, y]; });
    });
    function ring(idx) { var pts = []; idx.forEach(function (i, k) { var a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; pts = pts.concat(k ? a.slice(1) : a); }); return pts; }
    function prep(pts) {
      var n = pts.length, lam = new Float32Array(n), phi = new Float32Array(n), sp = new Float32Array(n), cp = new Float32Array(n), mr = new Float32Array(n), prev = pts[0][0], mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
      for (var i = 0; i < n; i++) {
        var d = pts[i][0] - (i ? pts[i - 1][0] : pts[0][0]); if (d > 180) d -= 360; else if (d < -180) d += 360; if (i) prev += d;
        lam[i] = prev * D; phi[i] = pts[i][1] * D; sp[i] = Math.sin(phi[i]); cp[i] = Math.cos(phi[i]); mr[i] = merc(phi[i]);
        mnx = Math.min(mnx, prev); mxx = Math.max(mxx, prev); mny = Math.min(mny, pts[i][1]); mxy = Math.max(mxy, pts[i][1]);
      }
      return { n: n, lam: lam, phi: phi, sp: sp, cp: cp, mr: mr, bb: [mnx, mny, mxx, mxy] };
    }
    var out = [];
    topo.objects.countries.geometries.forEach(function (g) {
      if (g.id === '010') return; // Antártida: no aporta y distorsiona el mapa plano
      var polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
      var rings = polys.map(function (p) { return prep(ring(p[0])); }).filter(function (r) { return r.n > 2; });
      if (rings.length) out.push({ id: +g.id, name: (g.properties && g.properties.name) || '', rings: rings });
    });
    return out;
  }
  var worldP = null;
  M.loadWorld = function () {
    if (worldP) return worldP;
    worldP = (function tryUrl(i) {
      if (i >= WORLD_URLS.length) return Promise.reject(new Error('No se pudo cargar el mapa mundial'));
      return fetch(WORLD_URLS[i]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(decode).catch(function () { return tryUrl(i + 1); });
    })(0);
    worldP.catch(function () { worldP = null; });
    return worldP;
  };
  M._decode = decode;

  function inRing(r, lam, phi) {
    var c = false, n = r.n, L = r.lam, P = r.phi;
    for (var i = 0, j = n - 1; i < n; j = i++) if ((P[i] > phi) !== (P[j] > phi) && lam < (L[j] - L[i]) * (phi - P[i]) / (P[j] - P[i]) + L[i]) c = !c;
    return c;
  }

  // ── Vista del mapa ────────────────────────────────────────────────────────
  M.MapView = function (host, cb) {
    var self = this, cv = document.createElement('canvas'), ctx = cv.getContext('2d'), bg = document.createElement('canvas');
    cv.className = 'mk-cv'; bg.className = 'mk-bg'; host.appendChild(bg); host.appendChild(cv);
    var W = 0, H = 0, dpr = 1, q = 'mid', world = [], layers = { markers: [], routes: [], hi: {}, sel: 0 }, raf = 0, hover = null, hitList = [];
    var v = { lon: -74, lat: 5, kg: 1, kf: 1, mode: 'globe', mix: 1, prev: null };
    var ins = { l: 0, r: 0, t: 0, b: 0 }, anim = null, insAnim = null, vel = { x: 0, y: 0 }, lastInput = performance.now(), dragging = false, ptrs = {}, pinch = 0, moved = 0, down = null, spin = true;
    self.mode = function () { return v.mode; };
    self.view = function () { return { lon: v.lon, lat: v.lat, kg: v.kg, kf: v.kf, mode: v.mode }; };
    self.setView = function (s) { if (!s) return; v.lon = s.lon; v.lat = s.lat; v.kg = s.kg; v.kf = s.kf; v.mode = s.mode; v.mix = 1; kick(); };

    function geom() {
      var cx = ins.l + (W - ins.l - ins.r) / 2, cy = ins.t + (H - ins.t - ins.b) / 2, base = Math.min(W - ins.l - ins.r, H - ins.t - ins.b) * 0.46, S0 = (W - ins.l - ins.r) / TAU;
      return { cx: cx, cy: cy, base: base, S0: S0, R: v.kg * base, S: v.kf * S0 };
    }
    // kg ⇄ kf equivalentes (misma escala en el centro) para conservar posición al cambiar de mapa
    function kfFromKg() { var g = geom(); return Math.max(1, Math.min(60, v.kg * g.base / g.S0)); }
    function kgFromKf() { var g = geom(); return Math.max(0.8, Math.min(14, v.kf * g.S0 / g.base)); }

    function resize() {
      var r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); q = U.quality();
      dpr = Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : q === 'mid' ? 1.5 : 1);
      [cv, bg].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px'; });
      var b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H);
      var rnd = M.rng('stars'); for (var i = 0; i < (q === 'low' ? 60 : 160); i++) { b.globalAlpha = 0.15 + rnd() * 0.55; b.fillStyle = '#cfe0ff'; b.fillRect(rnd() * W, rnd() * H, rnd() < 0.15 ? 1.6 : 1, rnd() < 0.15 ? 1.6 : 1); }
      kick();
    }
    self.resize = resize;
    window.addEventListener('resize', resize); self._ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (self._ro) self._ro.observe(host);

    // Proyección de un punto (grados) → pantalla. Devuelve x,y y visibilidad.
    function P(lon, lat, g, mode) {
      var lam = lon * D, phi = lat * D, l0 = v.lon * D, p0 = v.lat * D;
      if (mode === 'globe') {
        var dl = lam - l0, cp = Math.cos(phi), sp = Math.sin(phi), c = Math.sin(p0) * sp + Math.cos(p0) * cp * Math.cos(dl);
        return { x: g.cx + g.R * cp * Math.sin(dl), y: g.cy - g.R * (Math.cos(p0) * sp - Math.sin(p0) * cp * Math.cos(dl)), vis: c > 0.02, c: c };
      }
      var d = wrap(lon - v.lon) * D;
      return { x: g.cx + g.S * d, y: g.cy - g.S * (merc(phi) - merc(p0)), vis: true, c: 1 };
    }
    function inv(x, y, g, mode) {
      if (mode === 'globe') {
        var X = x - g.cx, Y = g.cy - y, rho = Math.hypot(X, Y); if (rho > g.R) return null;
        var c = Math.asin(rho / g.R), p0 = v.lat * D, l0 = v.lon * D, phi = rho ? Math.asin(Math.cos(c) * Math.sin(p0) + Y * Math.sin(c) * Math.cos(p0) / rho) : p0;
        return { lon: wrap((l0 + Math.atan2(X * Math.sin(c), rho * Math.cos(p0) * Math.cos(c) - Y * Math.sin(p0) * Math.sin(c))) / D), lat: phi / D };
      }
      return { lon: wrap(v.lon + (x - g.cx) / g.S / D), lat: unmerc(merc(v.lat * D) + (g.cy - y) / g.S) };
    }

    // ── Dibujo ──────────────────────────────────────────────────────────────
    var COL = { land: '#122a4f', has: '#173764', hov: '#1f4a86', sel: '#2b66b8', line: 'rgba(130,180,255,.28)' };
    function fillFor(c) { return c.id === layers.sel ? COL.sel : hover && hover.type === 'country' && hover.numeric === c.id ? COL.hov : layers.hi[c.id] ? COL.has : COL.land; }
    function drawGlobe(g) {
      var x = ctx;
      if (q === 'high') { var h = x.createRadialGradient(g.cx, g.cy, g.R * 0.98, g.cx, g.cy, g.R * 1.16); h.addColorStop(0, 'rgba(70,140,255,.35)'); h.addColorStop(1, 'rgba(70,140,255,0)'); x.fillStyle = h; x.beginPath(); x.arc(g.cx, g.cy, g.R * 1.16, 0, TAU); x.fill(); }
      var s = x.createRadialGradient(g.cx - g.R * 0.35, g.cy - g.R * 0.4, g.R * 0.1, g.cx, g.cy, g.R); s.addColorStop(0, '#12305e'); s.addColorStop(0.6, '#0a1d3c'); s.addColorStop(1, '#050f22');
      x.fillStyle = s; x.beginPath(); x.arc(g.cx, g.cy, g.R, 0, TAU); x.fill();
      x.save(); x.beginPath(); x.arc(g.cx, g.cy, g.R, 0, TAU); x.clip();
      x.strokeStyle = 'rgba(120,170,240,.07)'; x.lineWidth = 1; x.beginPath();
      for (var m = -150; m <= 180; m += 30) { var first = true; for (var a = -90; a <= 90; a += 6) { var p = P(m, a, g, 'globe'); if (p.vis) { if (first) { x.moveTo(p.x, p.y); first = false; } else x.lineTo(p.x, p.y); } else first = true; } }
      for (var la = -60; la <= 60; la += 30) { var f2 = true; for (var lo = -180; lo <= 180; lo += 6) { var p2 = P(lo, la, g, 'globe'); if (p2.vis) { if (f2) { x.moveTo(p2.x, p2.y); f2 = false; } else x.lineTo(p2.x, p2.y); } else f2 = true; } }
      x.stroke();
      var l0 = v.lon * D, sp0 = Math.sin(v.lat * D), cp0 = Math.cos(v.lat * D);
      x.lineWidth = 0.7; x.strokeStyle = COL.line;
      world.forEach(function (c) {
        var any = false, path = new Path2D();
        c.rings.forEach(function (r) {
          var front = false, pts = [];
          for (var i = 0; i < r.n; i++) {
            var dl = r.lam[i] - l0, cd = Math.cos(dl), cc = sp0 * r.sp[i] + cp0 * r.cp[i] * cd, X = g.R * r.cp[i] * Math.sin(dl), Y = g.R * (cp0 * r.sp[i] - sp0 * r.cp[i] * cd);
            if (cc > 0) front = true; else { var L = Math.hypot(X, Y) || 1; X = X / L * g.R; Y = Y / L * g.R; }
            pts.push(g.cx + X, g.cy - Y);
          }
          if (!front) return; any = true; path.moveTo(pts[0], pts[1]); for (var k = 2; k < pts.length; k += 2) path.lineTo(pts[k], pts[k + 1]); path.closePath();
        });
        if (any) { x.fillStyle = fillFor(c); x.fill(path); x.stroke(path); }
      });
      x.restore();
      var rim = x.createRadialGradient(g.cx, g.cy, g.R * 0.9, g.cx, g.cy, g.R); rim.addColorStop(0, 'rgba(90,160,255,0)'); rim.addColorStop(1, 'rgba(110,180,255,.28)');
      x.fillStyle = rim; x.beginPath(); x.arc(g.cx, g.cy, g.R, 0, TAU); x.fill();
    }
    function drawFlat(g) {
      var x = ctx, ww = TAU * g.S, my = merc(v.lat * D);
      var o = x.createLinearGradient(0, 0, 0, H); o.addColorStop(0, '#071a38'); o.addColorStop(1, '#040d20'); x.fillStyle = o; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(120,170,240,.07)'; x.lineWidth = 1; x.beginPath();
      for (var m = -180; m <= 180; m += 30) { var X = g.cx + g.S * wrap(m - v.lon) * D; x.moveTo(X, 0); x.lineTo(X, H); }
      for (var la = -60; la <= 60; la += 30) { var Y = g.cy - g.S * (merc(la * D) - my); x.moveTo(0, Y); x.lineTo(W, Y); }
      x.stroke(); x.lineWidth = 0.7; x.strokeStyle = COL.line;
      var cl = v.lon * D;
      world.forEach(function (c) {
        var path = new Path2D(), any = false;
        c.rings.forEach(function (r) {
          for (var off = -1; off <= 1; off++) {
            var bx0 = g.cx + g.S * ((r.bb[0] * D) - cl) + off * ww, bx1 = g.cx + g.S * ((r.bb[2] * D) - cl) + off * ww; if (bx1 < 0 || bx0 > W) continue;
            any = true; path.moveTo(g.cx + g.S * (r.lam[0] - cl) + off * ww, g.cy - g.S * (r.mr[0] - my));
            for (var i = 1; i < r.n; i++) path.lineTo(g.cx + g.S * (r.lam[i] - cl) + off * ww, g.cy - g.S * (r.mr[i] - my)); path.closePath();
          }
        });
        if (any) { x.fillStyle = fillFor(c); x.fill(path); x.stroke(path); }
      });
    }
    // Arco de gran círculo muestreado
    function arcPts(a, b, n) {
      var la = a[0] * D, pa = a[1] * D, lb = b[0] * D, pb = b[1] * D, A = [Math.cos(pa) * Math.cos(la), Math.cos(pa) * Math.sin(la), Math.sin(pa)], B = [Math.cos(pb) * Math.cos(lb), Math.cos(pb) * Math.sin(lb), Math.sin(pb)];
      var w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), out = []; if (!w) return [a, b];
      for (var i = 0; i <= n; i++) { var t = i / n, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w), X = s1 * A[0] + s2 * B[0], Y = s1 * A[1] + s2 * B[1], Z = s1 * A[2] + s2 * B[2]; out.push([Math.atan2(Y, X) / D, Math.atan2(Z, Math.hypot(X, Y)) / D]); }
      return out;
    }
    function drawRoutes(g, mode) {
      var x = ctx; x.lineCap = 'round';
      layers.routes.forEach(function (r) {
        var n = q === 'low' ? 14 : 30, pts = arcPts(r.a, r.b, n), pen = false, last = null;
        x.strokeStyle = r.color; x.lineWidth = r.w || 1.6; x.globalAlpha = (r.alpha == null ? 0.85 : r.alpha) * (ctx._ga || 1); x.setLineDash(r.sim ? [5, 5] : []);
        if (q === 'high') { x.shadowColor = r.color; x.shadowBlur = 8; } x.beginPath();
        pts.forEach(function (p, i) {
          var pr = P(p[0], p[1], g, mode), t = i / n, lift = mode === 'globe' ? 1 + 0.07 * Math.sin(Math.PI * t) : 1;
          var X = mode === 'globe' ? g.cx + (pr.x - g.cx) * lift : pr.x, Y = mode === 'globe' ? g.cy + (pr.y - g.cy) * lift : pr.y;
          if (mode === 'globe' ? !pr.vis : false) { pen = false; last = null; return; }
          if (mode === 'flat' && last && Math.abs(X - last) > g.S * Math.PI) pen = false;
          if (!pen) { x.moveTo(X, Y); pen = true; } else x.lineTo(X, Y); last = X;
        });
        x.stroke(); x.shadowBlur = 0; x.setLineDash([]);
      });
      x.globalAlpha = 1;
    }
    function drawMarkers(g, mode) {
      var x = ctx, cell = 46, cells = {}, single = [];
      hitList = [];
      layers.markers.forEach(function (m) {
        var p = P(m.lon, m.lat, g, mode); if (!p.vis) return;
        if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) return;
        var o = { m: m, x: p.x, y: p.y };
        if (m.kind === 'dest' || m.kind === 'dim' || m.sel) single.push(o);
        else { var k = Math.round(p.x / cell) + ':' + Math.round(p.y / cell); (cells[k] = cells[k] || []).push(o); }
      });
      var draw = [];
      Object.keys(cells).forEach(function (k) {
        var L = cells[k]; if (L.length === 1) { single.push(L[0]); return; }
        var cx = 0, cy = 0, lo = 0, la = 0, ids = []; L.forEach(function (o) { cx += o.x; cy += o.y; lo += o.m.lon; la += o.m.lat; ids.push(o.m.id); });
        draw.push({ cluster: true, x: cx / L.length, y: cy / L.length, n: L.length, ids: ids, lon: lo / L.length, lat: la / L.length, hiring: L.some(function (o) { return o.m.hiring; }) });
      });
      single.sort(function (a, b) { return (a.m.z || 0) - (b.m.z || 0); });
      single.forEach(function (o) {
        var m = o.m, r = m.r || 5, isH = hover && hover.type === 'marker' && hover.id === m.id;
        if (m.kind === 'dim') { x.globalAlpha = 0.3; x.fillStyle = '#7f93b3'; x.beginPath(); x.arc(o.x, o.y, 2.4, 0, TAU); x.fill(); x.globalAlpha = 1; return; }
        if (m.kind === 'dest') { x.fillStyle = m.color; x.globalAlpha = 0.9; x.beginPath(); x.arc(o.x, o.y, 2.8, 0, TAU); x.fill(); x.globalAlpha = 1; if (m.label && g.base * v.kg > 0) { x.fillStyle = 'rgba(220,232,250,.8)'; x.font = '600 10px Manrope,sans-serif'; x.fillText(m.label, o.x + 6, o.y + 3); } hitList.push({ x: o.x, y: o.y, r: 8, info: { type: 'marker', id: m.id } }); return; }
        if (q === 'high') { x.shadowColor = m.color; x.shadowBlur = 14; }
        x.fillStyle = m.color; x.beginPath(); x.arc(o.x, o.y, r + (isH ? 2 : 0), 0, TAU); x.fill(); x.shadowBlur = 0;
        x.lineWidth = 2; x.strokeStyle = m.followed ? '#ffd166' : 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(o.x, o.y, r + 2.5 + (isH ? 2 : 0), 0, TAU); x.stroke();
        if (m.label && (m.sel || isH || v.mode === 'flat' || geom().R > 330)) { x.fillStyle = '#fff'; x.font = '700 11px Manrope,sans-serif'; x.fillText(m.label, o.x + r + 6, o.y + 4); }
        hitList.push({ x: o.x, y: o.y, r: r + 6, info: { type: 'marker', id: m.id } });
      });
      draw.forEach(function (c) {
        x.fillStyle = c.hiring ? 'rgba(47,140,255,.9)' : 'rgba(130,150,180,.9)'; x.beginPath(); x.arc(c.x, c.y, 13, 0, TAU); x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke();
        x.fillStyle = '#fff'; x.font = '800 12px Manrope,sans-serif'; x.textAlign = 'center'; x.fillText(c.n, c.x, c.y + 4); x.textAlign = 'left';
        hitList.push({ x: c.x, y: c.y, r: 16, info: { type: 'cluster', ids: c.ids, lon: c.lon, lat: c.lat } });
      });
    }
    function layer(mode, alpha, scale) {
      var g = geom(); ctx.save(); ctx.globalAlpha = alpha; ctx._ga = alpha;
      if (scale !== 1) { ctx.translate(g.cx, g.cy); ctx.scale(scale, scale); ctx.translate(-g.cx, -g.cy); }
      if (mode === 'globe') drawGlobe(g); else drawFlat(g);
      drawRoutes(g, mode); if (alpha > 0.5) drawMarkers(g, mode);
      ctx.restore();
    }
    function render() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (!world.length) return;
      if (v.mix < 1 && v.prev) { layer(v.prev, 1 - ease(v.mix), 1 + ease(v.mix) * 0.18); layer(v.mode, ease(v.mix), 1.14 - ease(v.mix) * 0.14); }
      else layer(v.mode, 1, 1);
    }

    // ── Bucle: solo corre mientras haya movimiento ──────────────────────────
    function tick(now) {
      raf = 0; var live = false;
      if (anim) { var t = Math.min(1, (now - anim.t0) / anim.dur), e = ease(t), dl = wrap(anim.lon1 - anim.lon0); v.lon = wrap(anim.lon0 + dl * e); v.lat = anim.lat0 + (anim.lat1 - anim.lat0) * e;
        var bump = anim.bump * Math.sin(Math.PI * t), k0 = anim.k0, k1 = anim.k1; if (v.mode === 'globe') v.kg = Math.max(0.8, (k0 + (k1 - k0) * e) * (1 - bump)); else v.kf = Math.max(1, (k0 + (k1 - k0) * e) * (1 - bump * 0.6));
        if (t >= 1) { var d = anim.done; anim = null; if (d) d(); } live = true; }
      if (insAnim) { var ti = Math.min(1, (now - insAnim.t0) / 450), ei = ease(ti); ['l', 'r', 't', 'b'].forEach(function (k) { ins[k] = insAnim.a[k] + (insAnim.b[k] - insAnim.a[k]) * ei; }); if (ti >= 1) insAnim = null; live = true; }
      if (v.mix < 1) { v.mix = Math.min(1, v.mix + 0.022 * (q === 'low' ? 2 : 1)); if (v.mix >= 1) v.prev = null; live = true; }
      if (!dragging && (Math.abs(vel.x) > 0.01 || Math.abs(vel.y) > 0.01) && q !== 'low') { pan(vel.x, vel.y, true); vel.x *= 0.92; vel.y *= 0.92; live = true; }
      if (spin && !dragging && !anim && v.mode === 'globe' && q !== 'low' && now - lastInput > 4500 && !layers.sel && !(layers.freeze)) { v.lon = wrap(v.lon + 0.035); live = true; }
      render(); if (cb.onView) cb.onView(); if (live) kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function pan(dx, dy, inertia) {
      var g = geom();
      if (v.mode === 'globe') { var k = 1 / (g.R) / D; v.lon = wrap(v.lon - dx * k / Math.max(0.35, Math.cos(v.lat * D))); v.lat = Math.max(-80, Math.min(80, v.lat + dy * k)); }
      else { v.lon = wrap(v.lon - dx / g.S / D); v.lat = Math.max(-80, Math.min(80, unmerc(merc(v.lat * D) + dy / g.S))); }
    }

    // ── API ─────────────────────────────────────────────────────────────────
    self.setWorld = function (w) { world = w; kick(); };
    self.setLayers = function (l) { layers = l; kick(); };
    self.setInsets = function (l, r, t, b) { insAnim = { t0: performance.now(), a: { l: ins.l, r: ins.r, t: ins.t, b: ins.b }, b: { l: l, r: r, t: t, b: b } }; kick(); };
    self.flyTo = function (o) {
      var g = geom(), globe = v.mode === 'globe', k1 = o.zoomMul ? (globe ? v.kg : v.kf) * o.zoomMul : o.k == null ? (globe ? v.kg : v.kf) : (globe ? o.k : Math.max(1, o.k * g.base / g.S0));
      anim = { t0: performance.now(), dur: o.ms || 1400, lon0: v.lon, lat0: v.lat, lon1: o.lon, lat1: Math.max(-80, Math.min(80, o.lat)), k0: globe ? v.kg : v.kf, k1: k1, bump: o.bump == null ? 0.22 : o.bump, done: o.done };
      vel.x = vel.y = 0; lastInput = performance.now(); kick();
    };
    self.reset = function () { self.flyTo({ lon: -60, lat: 15, k: v.mode === 'globe' ? 1 : 1, ms: 1600, bump: 0.3 }); };
    self.zoomBy = function (f) {
      if (v.mode === 'globe') { var k = Math.max(0.8, Math.min(14, v.kg * f)); self.flyTo({ lon: v.lon, lat: v.lat, k: k, ms: 380, bump: 0 }); }
      else { var g = geom(), kf = Math.max(1, Math.min(60, v.kf * f)); self.flyTo({ lon: v.lon, lat: v.lat, k: kf * g.S0 / g.base, ms: 380, bump: 0 }); }
    };
    self.setMode = function (m) {
      if (m === v.mode) return;
      if (m === 'flat') v.kf = kfFromKg(); else v.kg = kgFromKf();
      v.prev = v.mode; v.mode = m; v.mix = 0; anim = null; kick(); if (cb.onMode) cb.onMode(m);
    };
    self.intro = function () { v.kg = 0.55; v.lon = v.lon - 80; v.lat = 10; kick(); self.flyTo({ lon: -74, lat: 8, k: 1, ms: 2600, bump: 0 }); };
    self.setFreeze = function (b) { layers.freeze = b; };
    self.destroy = function () { window.removeEventListener('resize', resize); if (self._ro) self._ro.disconnect(); cancelAnimationFrame(raf); raf = 0; host.innerHTML = ''; };
    self.project = function (lon, lat) { var g = geom(), p = P(lon, lat, g, v.mode); return p.vis ? p : null; };

    // ── Interacción ─────────────────────────────────────────────────────────
    function pick(px, py) {
      for (var i = hitList.length - 1; i >= 0; i--) { var h = hitList[i]; if (Math.hypot(px - h.x, py - h.y) <= h.r) return h.info; }
      var g = geom(), p = inv(px, py, g, v.mode); if (!p) return null;
      for (var c = 0; c < world.length; c++) {
        var C = world[c];
        for (var r = 0; r < C.rings.length; r++) {
          var R = C.rings[r], lon = p.lon;
          for (var s = -1; s <= 1; s++) { var l = (lon + s * 360), b = R.bb; if (l < b[0] || l > b[2] || p.lat < b[1] || p.lat > b[3]) continue; if (inRing(R, l * D, p.lat * D)) return { type: 'country', numeric: C.id, name: C.name, lon: p.lon, lat: p.lat }; }
        }
      }
      return { type: 'ocean', lon: p.lon, lat: p.lat };
    }
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.offsetX, y: e.offsetY }; dragging = true; moved = 0; down = { x: e.offsetX, y: e.offsetY }; vel.x = vel.y = 0; anim = null; lastInput = performance.now();
      var ids = Object.keys(ptrs); if (ids.length === 2) pinch = Math.hypot(ptrs[ids[0]].x - ptrs[ids[1]].x, ptrs[ids[0]].y - ptrs[ids[1]].y); cv.classList.add('is-drag');
    });
    cv.addEventListener('pointermove', function (e) {
      var pr = ptrs[e.pointerId], ids = Object.keys(ptrs);
      if (pr && ids.length === 2) { ptrs[e.pointerId] = { x: e.offsetX, y: e.offsetY }; var d = Math.hypot(ptrs[ids[0]].x - ptrs[ids[1]].x, ptrs[ids[0]].y - ptrs[ids[1]].y); if (pinch) { var f = d / pinch; if (v.mode === 'globe') v.kg = Math.max(0.8, Math.min(14, v.kg * f)); else v.kf = Math.max(1, Math.min(60, v.kf * f)); } pinch = d; kick(); return; }
      if (pr && dragging) { var dx = e.offsetX - pr.x, dy = e.offsetY - pr.y; moved += Math.abs(dx) + Math.abs(dy); pan(dx, dy); vel.x = dx; vel.y = dy; ptrs[e.pointerId] = { x: e.offsetX, y: e.offsetY }; lastInput = performance.now(); kick(); return; }
      var h = pick(e.offsetX, e.offsetY), key = h ? h.type + (h.id || h.numeric || '') : ''; if (key !== (hover ? hover.type + (hover.id || hover.numeric || '') : '')) { hover = h && h.type !== 'ocean' ? h : null; cv.style.cursor = hover ? 'pointer' : 'grab'; kick(); }
      if (cb.onHover) cb.onHover(hover, e.offsetX, e.offsetY);
    });
    function up(e) {
      var wasClick = moved < 6 && down; delete ptrs[e.pointerId]; pinch = 0; if (!Object.keys(ptrs).length) { dragging = false; cv.classList.remove('is-drag'); kick(); }
      if (wasClick && e.type === 'pointerup') { var h = pick(e.offsetX, e.offsetY); if (h && cb.onPick) cb.onPick(h); }
      down = null;
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function () { if (hover) { hover = null; kick(); if (cb.onHover) cb.onHover(null); } });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); lastInput = performance.now(); var f = Math.exp(-e.deltaY * 0.0014); if (v.mode === 'globe') v.kg = Math.max(0.8, Math.min(14, v.kg * f)); else v.kf = Math.max(1, Math.min(60, v.kf * f)); anim = null; kick(); }, { passive: false });
    resize();
  };
})();