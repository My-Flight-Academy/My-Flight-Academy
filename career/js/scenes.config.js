// My Career · catálogo de escenas.
// Aquí NO hay aviones dibujados: cada escena apunta a un video y a una foto REALES que tú colocas
// en career/assets/. Si un archivo no existe, el escenario usa una atmósfera provisional (solo cielo y luces).
// Guía completa de recursos: career/RECURSOS.md
(function () {
  'use strict';
  var MC = window.MyCareer;
  var A = 'career/assets/';

  MC.TIMES = { dawn: 'Amanecer', day: 'Día', dusk: 'Atardecer', night: 'Noche' };
  MC.WEATHER = { clear: 'Despejado', cloudy: 'Nublado', rain: 'Lluvia', fog: 'Niebla' };

  // Introducción: ~3 s de un avión comercial rodando. El video es opcional; la foto es su póster.
  MC.INTRO = { video: A + 'video/intro/intro_taxi.mp4', photo: A + 'photo/intro/intro_taxi.jpg' };

  // Generador de escenas. Nombre de archivo: {grupo}_{hora}_{clima}_{nn}
  //   video → career/assets/video/scenes/{id}.mp4     foto → career/assets/photo/scenes/{id}.jpg
  // El clima se simula con capas encima de las escenas "clear"; no necesitas un video por clima.
  function make(group, icao, label, count, weather) {
    var out = [];
    Object.keys(MC.TIMES).forEach(function (t) {
      for (var n = 1; n <= count; n++) {
        var id = group + '_' + t + '_' + (weather || 'clear') + '_' + (n < 10 ? '0' + n : n);
        out.push({ id: id, pool: icao ? 'base' : 'intl', icao: icao, airport: label, time: t, n: n,
          video: A + 'video/scenes/' + id + '.mp4', photo: A + 'photo/scenes/' + id + '.jpg' });
      }
    });
    return out;
  }

  // Aeropuertos internacionales variados (antes de tener empleo). Solo el _01 de cada hora es necesario;
  // el _02 es opcional y da variedad cuando cambia el escenario.
  MC.scenes = make('intl', null, 'Aeropuerto internacional', 2);

  // Aeropuerto base de la aerolínea (después de conseguir empleo). Se activa cuando existan los archivos
  // y MC.state tenga baseIcao. Descomenta y copia la línea para cada aeropuerto:
  //   MC.scenes = MC.scenes.concat(make('base_SKBG', 'SKBG', 'Aeropuerto Internacional Palonegro', 1));
})();
