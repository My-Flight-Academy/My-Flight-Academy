// My Career · núcleo: estado de carrera, ajustes y utilidades.
// Todo se guarda en localStorage. No usa Supabase en esta primera entrega:
// cuando exista el modelo de datos de carrera, solo hay que sustituir MC.state.
(function () {
  'use strict';
  var MC = window.MyCareer;
  var KEY = { career: 'mfa_career_v1', settings: 'mfa_career_settings_v1', audio: 'mfa_career_audio_v1', seen: 'mfa_career_intro_seen_v1' };
  MC.KEY = KEY;

  function load(key, defaults) {
    var out = JSON.parse(JSON.stringify(defaults));
    try {
      var raw = localStorage.getItem(key);
      if (raw) { var o = JSON.parse(raw); for (var k in o) out[k] = o[k]; }
    } catch (e) {}
    return out;
  }
  function save(key, obj) { try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {} }
  MC.load = load; MC.save = save;

  // ── Estado de carrera ─────────────────────────────────────────────────────
  // Todos los campos nacen vacíos: nada se inventa. Las próximas entregas los rellenarán.
  var CAREER = { started: false, rank: null, airline: null, baseIcao: null, baseName: null,
    aircraft: null, flightMinutes: null, ratings: null, contract: null, relatedIcaos: [] };
  var career = load(KEY.career, CAREER);
  MC.state = {
    get: function () { return career; },
    set: function (patch) {
      for (var k in patch) career[k] = patch[k];
      save(KEY.career, career);
      if (MC.ui && MC.ui.mounted) MC.ui.refresh(true);
    },
    reset: function () { career = JSON.parse(JSON.stringify(CAREER)); save(KEY.career, career); if (MC.ui && MC.ui.mounted) MC.ui.refresh(true); }
  };

  // ── Ajustes ───────────────────────────────────────────────────────────────
  // intro: once | session | always | never · quality: auto | high | mid | low
  // time: auto | dawn | day | dusk | night · weather: clear | cloudy | rain | fog
  var SET = { intro: 'once', quality: 'auto', time: 'auto', weather: 'clear', rotate: true, collapsed: false };
  var settings = load(KEY.settings, SET);
  MC.settings = {
    get: function () { return settings; },
    set: function (patch) { for (var k in patch) settings[k] = patch[k]; save(KEY.settings, settings); }
  };

  // ── Utilidades ────────────────────────────────────────────────────────────
  var U = MC.util = {};
  U.esc = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  U.reducedMotion = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

  // Amanecer 05:00–06:59 · Día 07:00–16:59 · Atardecer 17:00–18:59 · Noche el resto (hora local).
  U.timeOfDay = function (d) {
    var h = (d || new Date()).getHours();
    return h >= 5 && h < 7 ? 'dawn' : h >= 7 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
  };
  U.greeting = function () { var h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };

  // Nombre del piloto: el de la bienvenida de la academia (S.name) o el usuario del perfil de Supabase.
  U.pilotName = function () {
    try { if (typeof S !== 'undefined' && S && S.name) return String(S.name); } catch (e) {}
    var p = window._authProfile;
    return p && p.username ? String(p.username) : '';
  };

  // Nivel de rendimiento efectivo: high (video + efectos) · mid (video, efectos mínimos) · low (solo foto fija).
  U.quality = function () {
    var q = settings.quality;
    if (q !== 'auto') return q;
    if (U.reducedMotion()) return 'low';
    var c = navigator.connection;
    if (c && c.saveData) return 'low';
    var cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8;
    if (window.innerWidth < 760) return 'mid';
    return cores >= 8 && mem >= 8 ? 'high' : 'mid';
  };

  // ¿Debe reproducirse la introducción en esta entrada?
  U.shouldPlayIntro = function () {
    var m = settings.intro;
    if (m === 'never') return false;
    if (m === 'always') return true;
    try {
      if (m === 'session') return !sessionStorage.getItem(KEY.seen);
      return !localStorage.getItem(KEY.seen);
    } catch (e) { return true; }
  };
  U.markIntroSeen = function () {
    try { sessionStorage.setItem(KEY.seen, '1'); localStorage.setItem(KEY.seen, '1'); } catch (e) {}
  };
  U.resetIntroSeen = function () { try { sessionStorage.removeItem(KEY.seen); localStorage.removeItem(KEY.seen); } catch (e) {} };
})();
