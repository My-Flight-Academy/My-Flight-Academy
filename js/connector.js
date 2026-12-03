// My Flight Academy - Panel de conexión con MSFS 2024.
// JS clásico. Se carga después de flights.js. Lo usa V.conector (app.js) mediante connPanel().
//
// Cómo funciona:
//  - "Conectar" abre mfa-connector://start (protocolo registrado por MfaConnector.exe install).
//  - El estado real se lee de http://127.0.0.1:47821/status (servidor local de SOLO LECTURA del conector).
//  - Esta página nunca ve ni guarda la contraseña: se escribe una sola vez en la ventana del conector.
// Solo consulta el estado mientras la pantalla "Conectar MSFS 2024" está abierta y visible.

(function () {
  'use strict';

  var STATUS_URL = 'http://127.0.0.1:' + (window.MFA_CONNECTOR_PORT || 47821) + '/status';
  var SEEN_KEY = 'mfa_connector_seen';
  // Enlace de Microsoft Store del conector (se define en js/config.js al publicarlo): window.MFA_STORE_URL = 'https://apps.microsoft.com/detail/...';
  var STORE_URL = /^https:\/\/(apps|www)\.microsoft\.com\//.test(window.MFA_STORE_URL || '') ? window.MFA_STORE_URL : '';
  var LAUNCH_WAIT = 60000;   // tiempo máximo esperando a que el conector responda tras pulsar Conectar
  var STOP_WAIT = 15000;

  var C = { data: null, reach: null, launchAt: 0, stopAt: 0, timer: 0, last: '', steps: false };

  function seen() { try { return localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* sin almacenamiento */ } }
  function E(v) { return esc(v == null ? '' : v); }
  function onScreen() { return typeof view !== 'undefined' && view === 'conector'; }
  function myId() { var s = window._authSession; return s && s.user ? s.user.id : null; }

  // ── Estado de la interfaz a partir de lo que responde (o no) el conector ──
  function ui() {
    var now = Date.now(), d = C.data;
    if (C.reach && d) {
      var mine = myId();
      if (mine && d.userId && d.userId !== mine)
        return { s: 'error', msg: 'El conector está iniciado con otra cuenta de My Flight Academy. Cambia la cuenta del conector para que los vuelos se guarden en la tuya.', btn: ['login', 'Cambiar cuenta del conector'], stop: true };
      if (C.stopAt && now - C.stopAt < STOP_WAIT) return { s: 'connecting', title: 'Deteniendo…', msg: 'El conector se está cerrando.' };
      return { s: d.state, msg: d.message, d: d };
    }
    if (C.stopAt && now - C.stopAt < STOP_WAIT) return { s: 'stopped', msg: 'El conector se detuvo.' };
    if (C.launchAt && now - C.launchAt < LAUNCH_WAIT)
      return { s: 'connecting', title: 'Iniciando el conector…', msg: 'Si aparece una ventana, escribe tu correo y contraseña (solo la primera vez). Si el navegador pide permiso para abrir MfaConnector, acéptalo.' };
    if (C.launchAt) return { s: 'not_installed', msg: 'El conector no respondió. Comprueba que está instalado (paso 2 de la instalación) y que el navegador te permitió abrirlo.', hint: true };
    if (seen()) return { s: 'stopped', msg: 'El conector no está en ejecución.' };
    return { s: 'not_installed', msg: 'No se detecta el conector. Instálalo una sola vez y pulsa Conectar.' };
  }

  var TITLES = {
    not_installed: 'Conector no instalado', needs_config: 'Requiere configuración', needs_login: 'Requiere iniciar sesión',
    sim_disconnected: 'Simulador desconectado', connecting: 'Conectando…', connected: 'Conectado a MSFS 2024',
    error: 'Error', stopped: 'Conector detenido'
  };
  var CLS = { not_installed: 'off', stopped: 'off', needs_config: 'warn', needs_login: 'warn', sim_disconnected: 'info', connecting: 'info', connected: 'ok', error: 'bad' };

  function btn(verb, label, primary) {
    return '<button type="button" class="btn' + (primary ? '' : ' g') + '" onclick="cnAct(\'' + verb + '\')">' + label + '</button>';
  }

  function html() {
    var u = ui(), d = u.d, cls = CLS[u.s] || 'bad', title = u.title || TITLES[u.s] || 'Error';
    var buttons = '', extra = '';

    switch (u.s) {
      case 'not_installed': buttons = btn('start', 'Conectar MSFS 2024', true); break;
      case 'stopped': buttons = btn('start', 'Iniciar conector', true); break;
      case 'needs_config': buttons = ''; break;
      case 'needs_login': buttons = btn('login', 'Iniciar sesión en el conector', true); break;
      case 'connecting': buttons = (C.launchAt && !C.data) ? '' : btn('stop', 'Detener conector'); break;
      case 'sim_disconnected': buttons = btn('stop', 'Detener conector'); break;
      case 'connected': buttons = btn('stop', 'Detener conector'); break;
      case 'error': buttons = (u.btn ? btn(u.btn[0], u.btn[1], true) : btn('start', 'Reintentar', true)) + btn('stop', 'Detener conector'); break;
    }
    if (u.stop && u.s !== 'error') buttons += btn('stop', 'Detener conector');

    if (u.s === 'connected' && d) {
      var f = d.flight === 'Airborne' ? 'En vuelo' : d.flight === 'Landed' ? 'Aterrizado, cerrando el vuelo' : 'Sin vuelo activo';
      extra = '<ul class="cn-x"><li><b>Vuelo:</b> ' + E(f) + '</li><li><b>Pendientes de enviar:</b> ' + E(d.pending) + '</li>' +
        (d.rejected ? '<li><b>Rechazados:</b> ' + E(d.rejected) + ' (revisa el registro del conector)</li>' : '') +
        '</ul><p class="cn-n">Los vuelos aparecen en <a href="#" onclick="go(\'flights\');return false">Vuelos en la nube</a> al terminar cada vuelo.</p>';
    } else if (u.s === 'sim_disconnected' && d && d.pending) {
      extra = '<p class="cn-n">Hay ' + E(d.pending) + ' vuelo(s) en cola que se enviarán cuando haya conexión.</p>';
    }

    var steps = '';
    if (u.s === 'not_installed' && STORE_URL) {
      steps = '<details class="cn-i" open><summary>Instalación (una sola vez)</summary><ol>' +
        '<li><a href="' + STORE_URL + '" target="_blank" rel="noopener">Instala My Flight Academy Connector desde Microsoft Store</a>.</li>' +
        '<li>Vuelve aquí y pulsa <b>Conectar MSFS 2024</b>. El navegador pedirá permiso para abrir el conector: acéptalo. La primera vez se abre una ventana para tu correo y contraseña; la contraseña se escribe solo ahí, nunca en esta página.</li>' +
        '</ol>' + (u.hint ? '<p class="cn-n">Si ya está instalado y no se detecta, tu navegador puede estar bloqueando el acceso a la red local: permite «Red local» para este sitio (icono del candado de la barra de direcciones).</p>' : '') + '</details>';
    } else if (u.s === 'not_installed') {
      steps = '<details class="cn-i"' + (C.steps || u.hint ? ' open' : '') + ' ontoggle="cnSteps(this.open)"><summary>Instalación (una sola vez, 1 minuto)</summary><ol>' +
        '<li>Descarga <a href="connector/MfaConnector/MFA-Conector.zip" download>MFA-Conector.zip</a> y descomprímelo en una carpeta (por ejemplo, Documentos\\MFA-Conector).</li>' +
        '<li>Haz doble clic en <code>0-instalar.bat</code>. Copia el programa y registra el enlace <code>mfa-connector://</code> solo para tu usuario de Windows; no necesita permisos de administrador.</li>' +
        '<li>Vuelve aquí y pulsa <b>Conectar MSFS 2024</b>. La primera vez se abre una ventana para tu correo y contraseña. La contraseña se escribe solo ahí, nunca en esta página.</li>' +
        '</ol>' + (u.hint ? '<p class="cn-n">Si ya lo instalaste y sigue sin detectarse, tu navegador puede estar bloqueando el acceso a la red local: permite «Red local» para este sitio (icono del candado de la barra de direcciones) y vuelve a intentarlo.</p>' : '') +
        '<p class="cn-n">Si Windows dice que una directiva de Control de aplicaciones bloqueó el archivo (Control inteligente de aplicaciones), este instalador manual no puede ejecutarse en tu equipo: usa la versión de Microsoft Store cuando esté disponible.</p>' +
        '</details>';
    }

    return '<div class="cn-p cn-' + cls + '"><div class="cn-h"><span class="cn-dot" aria-hidden="true"></span><h2>' + E(title) + '</h2></div>' +
      '<p class="cn-m" role="status" aria-live="polite">' + E(u.msg) + '</p>' + extra +
      (buttons ? '<div class="row cn-b">' + buttons + '</div>' : '') + steps + '</div>';
  }

  function paint() {
    var el = document.getElementById('cn_panel');
    if (!el) return;
    var h = html();
    if (h === C.last) return;
    C.last = h;
    el.innerHTML = h;
  }

  // ── Consulta del estado (solo lectura) ──
  function poll() {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var to = ctl ? setTimeout(function () { ctl.abort(); }, 1500) : 0;
    return fetch(STATUS_URL, { cache: 'no-store', mode: 'cors', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('http ' + r.status)); })
      .then(function (j) {
        if (!j || j.app !== 'mfa-connector') throw new Error('respuesta no válida');
        C.data = j; C.reach = true; markSeen();
        if (C.launchAt && j.state !== 'needs_config' && j.state !== 'needs_login') C.launchAt = 0;
        if (j.state === 'connected' || j.state === 'sim_disconnected') C.stopAt = C.stopAt && Date.now() - C.stopAt < STOP_WAIT ? C.stopAt : 0;
      })
      .catch(function () { C.data = null; C.reach = false; C.stopAt = 0; })   // sin respuesta: si se pidió detener, ya se detuvo
      .then(function () { clearTimeout(to); });
  }

  function delay() {
    var u = ui();
    if (C.launchAt && !C.reach) return 1000;
    if (!C.reach) return 5000;   // sin conector: se consulta con poca frecuencia
    return (u.s === 'needs_config' || u.s === 'needs_login' || u.s === 'connecting') ? 1000 : 3000;
  }

  function tick() {
    C.timer = 0;
    if (!onScreen() || !document.getElementById('cn_panel')) return;   // se sale de la pantalla: no se consulta más
    var next = function () { paint(); if (onScreen()) C.timer = setTimeout(tick, delay()); };
    if (document.hidden) { C.timer = setTimeout(tick, 3000); return; }  // pestaña oculta: no se consulta
    poll().then(next);
  }

  function start() { if (!C.timer && onScreen()) { C.timer = setTimeout(tick, 0); } }

  // ── Acciones (el navegador pide confirmación al abrir el protocolo) ──
  window.cnAct = function (verb) {
    if (verb !== 'start' && verb !== 'stop' && verb !== 'login') return;   // lista blanca
    if (verb === 'stop') { C.stopAt = Date.now(); C.launchAt = 0; }
    else { C.launchAt = Date.now(); C.stopAt = 0; C.data = null; C.reach = false; }
    var a = document.createElement('a');
    a.href = 'mfa-connector://' + verb;
    a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    paint();
    clearTimeout(C.timer); C.timer = 0; start();
  };
  window.cnSteps = function (open) { C.steps = !!open; };

  // Llamado por V.conector en app.js
  window.connPanel = function () { C.last = ''; return '<section id="cn_panel" class="cn" aria-label="Estado de la conexión con MSFS 2024">' + (C.last = html()) + '</section>'; };

  // Arranque/parada del sondeo: render() llama a authPostRender() tras cada cambio de pantalla.
  var prev = window.authPostRender;
  window.authPostRender = function () {
    if (typeof prev === 'function') prev();
    if (onScreen()) start();
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

  // ── Estilos propios (usan las variables del tema) ──
  var st = document.createElement('style');
  st.textContent =
    '.cn{margin:0 0 18px}.cn-p{padding:16px 18px;border:1px solid var(--ln);border-left:4px solid var(--mu);border-radius:8px;background:var(--pnl)}' +
    '.cn-h{display:flex;align-items:center;gap:10px}.cn-h h2{margin:0;font-size:19px}' +
    '.cn-dot{width:11px;height:11px;border-radius:50%;background:var(--mu);flex:0 0 auto}' +
    '.cn-m{margin:8px 0 0;color:var(--tx);line-height:1.5}.cn-n{margin:8px 0 0;color:var(--mu);font-size:13px;line-height:1.5}.cn-n a,.cn-i a{color:var(--am)}' +
    '.cn-x{margin:10px 0 0;padding-left:18px;color:var(--tx);line-height:1.6}.cn-b{margin-top:14px;gap:8px}' +
    '.cn-ok{border-left-color:var(--gr)}.cn-ok .cn-dot{background:var(--gr);box-shadow:0 0 10px var(--gr)}' +
    '.cn-info{border-left-color:var(--bl)}.cn-info .cn-dot{background:var(--bl)}' +
    '.cn-warn{border-left-color:var(--am)}.cn-warn .cn-dot{background:var(--am)}' +
    '.cn-bad{border-left-color:var(--rd)}.cn-bad .cn-dot{background:var(--rd)}' +
    '.cn-info .cn-dot{animation:cn-pulse 1.4s ease-in-out infinite}' +
    '.cn-i{margin-top:14px;border-top:1px solid var(--ln);padding-top:10px}.cn-i summary{cursor:pointer;font-weight:600}' +
    '.cn-i ol{margin:10px 0 0;padding-left:20px;line-height:1.6}.cn-i li{margin-bottom:6px}.cn-i code{font-family:\'JetBrains Mono\',monospace;font-size:13px}' +
    '@keyframes cn-pulse{50%{opacity:.35}}';
  document.head.appendChild(st);
})();