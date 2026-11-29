// My Flight Academy - Guía FlyByWire A380X (MSFS 2024) para la zona Simuladores.
// Solo datos: js/sim.js la registra (window.SIM_EXTRA) y la dibuja. Debe cargarse ANTES de sim.js.
// Progreso: usa el mismo sistema que las demás guías (S.sim.chk, S.sim.ph) en el localStorage de la app.
// Guía educativa para simulación: no es un checklist oficial ni un SOP autorizado para un A380 real.
//
// IMÁGENES: guarda cada archivo en images/a380x/learning/ y añade su nombre a IMAGES (abajo).
// Mientras un nombre no esté en IMAGES se muestra un espacio reservado (así no hay errores 404).
// El nombre base de cada archivo es la clave de FIG (p. ej. adirs.jpg, overhead.png). Sin extensión se asume .jpg.

(function () {
  'use strict';

  var SRC = 'Checklist del proyecto My Flight Academy, contrastado con la documentación de FlyByWire Simulations (docs.flybywiresim.com, Pilots Corner > A380X). Guía educativa para simulación; los valores dependen de tu versión del avión, del plan y de las condiciones del vuelo.';

  // ── Imágenes disponibles (nombres de archivo dentro de images/a380x/learning/) ──
  var IMAGES = [
     'efb.jpg',
     'overhead.jpg',
     'elec-baterias.jpg',
     'adirs.jpg',
     'apu-bleed.jpg',
        'fms-mfd-kccu.jpg',
        'fcu-glareshield.jpg',
        'combustible.jpg',
        'arranque-motores.jpg',
        'ecam.jpg',
        'flaps-spoilers.jpg',
        'rendimiento-despegue.jpg',
        'pfd-fma-despegue.jpg',
        'tren-aterrizaje.jpg',
        'pfd-fma.jpg'
        

  ];

  // ── Espacios visuales: clave = nombre del archivo (sin extensión) ──
  var FIG = {
    'efb': { t: 'EFB: plan de vuelo, carga y combustible', obs: 'La tableta del avión con el plan importado de SimBrief, los pesos de carga y el combustible cargado.', alt: 'Pantalla de la EFB del FlyByWire A380X con el plan de vuelo importado de SimBrief, la carga y el combustible.' },
    'overhead': { t: 'Panel superior (overhead)', obs: 'Vista general del panel superior y la zona de cada sistema que se prepara en tierra: eléctrico, ADIRS, APU y combustible.', alt: 'Panel superior del A380X con las zonas eléctrica, ADIRS, APU y combustible señaladas.' },
    'elec-baterias': { t: 'Baterías y alimentación eléctrica', obs: 'Los pulsadores de las cuatro baterías (BAT 1, ESS BAT, BAT 2 y APU BAT) y los de potencia externa con sus luces.', alt: 'Panel eléctrico del A380X con las cuatro baterías y los pulsadores de potencia externa.' },
    'adirs': { t: 'ADIRS', obs: 'Los selectores de modo IR de los tres ADIRS en NAV y la indicación de alineación en las pantallas.', alt: 'Panel ADIRS del A380X con los tres selectores de modo IR en NAV.' },
    'apu-bleed': { t: 'APU y APU BLEED', obs: 'El APU MASTER, el pulsador START con su indicación AVAIL y el pulsador APU BLEED.', alt: 'Panel del APU del A380X con APU MASTER, START, AVAIL y APU BLEED.' },
    'fms-mfd-kccu': { t: 'MFD, KCCU y FMS', obs: 'La página del FMS en el MFD y el KCCU (teclado y trackball) con el que se maneja. Es el equivalente del MCDU del A320.', alt: 'MFD del A380X mostrando una página del FMS junto al KCCU del pedestal.' },
    'fcu-glareshield': { t: 'FCU / AFS CP y glareshield', obs: 'El panel del piloto automático del glareshield con la altitud inicial fijada, junto a los datos de radio y transpondedor.', alt: 'Panel de control del piloto automático (AFS CP o FCU) del A380X con la altitud inicial seleccionada.' },
    'combustible': { t: 'Combustible: panel y página FUEL', obs: 'El panel de combustible del overhead y la página de combustible del SD con la distribución entre depósitos.', alt: 'Panel de combustible del A380X y página de combustible de la pantalla de sistemas.' },
    'arranque-motores': { t: 'Controles de arranque de motores', obs: 'El selector de arranque (IGN/START y NORM), los interruptores ENG MASTER y las palancas de empuje en IDLE.', alt: 'Controles de arranque de los motores del A380X: selector de arranque, ENG MASTER y palancas de empuje.' },
    'ecam': { t: 'ECAM: EWD y SD', obs: 'La pantalla de motores y avisos (EWD) y la de sistemas (SD) con una página abierta, por ejemplo STATUS o ENGINE.', alt: 'Pantallas ECAM del A380X: pantalla de motores y avisos y pantalla de sistemas.' },
    'flaps-spoilers': { t: 'Palanca de flaps y spoilers', obs: 'La palanca de flaps en la posición de despegue y la palanca de spoilers armada.', alt: 'Palanca de flaps y palanca de spoilers del A380X con flaps de despegue y spoilers armados.' },
    'rendimiento-despegue': { t: 'Rendimiento de despegue', obs: 'La página de rendimiento del FMS con V1, VR, V2 y el modo de empuje (FLEX o TOGA).', alt: 'Página de rendimiento de despegue del FMS del A380X con las velocidades V1, VR y V2.' },
    'pfd-fma-despegue': { t: 'PFD y FMA en la carrera de despegue', obs: 'El PFD con la cinta de velocidad y el FMA mostrando los modos de empuje y de vuelo del despegue.', alt: 'PFD del A380X durante la carrera de despegue con el FMA y las velocidades.' },
    'tren-aterrizaje': { t: 'Control del tren de aterrizaje', obs: 'La palanca del tren y sus indicaciones antes y después de retraerlo.', alt: 'Palanca y panel de indicación del tren de aterrizaje del A380X.' },
    'pfd-fma': { t: 'PFD y FMA durante el ascenso', obs: 'El FMA con el piloto automático conectado y NAV activo, y la altitud autorizada en el PFD.', alt: 'PFD del A380X durante el ascenso inicial con el FMA mostrando NAV y el piloto automático.' }
  };

  // Construye una fase con ids estables: x3-<fase>-<grupo><paso> y x3-<fase>-ver.
  // groups: [{t: 'Título del grupo', b: 'bloque de aprendizaje', s: ['paso', ['paso', 'otro-bloque'], ...]}]
  function phase(id, n, obj, groups, ver, lrn) {
    var s = [];
    groups.forEach(function (g, gi) {
      g.s.forEach(function (x, i) {
        var t = Array.isArray(x) ? x[0] : x, b = Array.isArray(x) ? x[1] : g.b;
        s.push({ id: 'x3-' + id + '-' + (gi + 1) + (i < 9 ? '0' : '') + (i + 1), n: t, cat: g.t, blk: b });
      });
    });
    s.push({ id: 'x3-' + id + '-ver', n: ver, cat: 'Verificación final', ver: 1 });
    return { id: id, n: n, obj: obj, s: s, lrn: lrn };
  }

  var PH = [

    // ═══ FASE 1 ═══════════════════════════════════════════════════════════
    phase('f1', 'Preparación inicial y SimBrief',
      'Dejar el vuelo planificado y el avión cargado antes de activar ningún sistema: ruta, pesos y combustible coherentes entre sí.',
      [{ t: 'Carga y planificación', b: 'plan', s: [
        'Iniciar el A380X en el gate, preferiblemente en Cold & Dark.',
        'Abrir la EFB del avión.',
        'Importar el plan de vuelo de SimBrief.',
        'Confirmar aeropuerto de salida y destino.',
        'Revisar la ruta importada y sus puntos.',
        ['Cargar pasajeros y equipaje mediante el servicio de carga.', 'carga'],
        ['Cargar el combustible calculado para el vuelo.', 'carga'],
        ['Comprobar que el combustible cargado coincide con el plan.', 'carga'],
        ['Verificar ZFW y CG.', 'carga'],
        ['Confirmar que el avión está detenido y asegurado.', 'carga']
      ] }],
      'El avión tiene la carga prevista, el combustible correcto y un plan de vuelo válido.',
      [
        { id: 'plan', t: 'SimBrief y la EFB: el plan de vuelo', fig: 'efb',
          txt: ['SimBrief calcula la ruta, el combustible y los pesos del vuelo. La EFB, la tableta del avión, los importa para que el avión y tu planificación partan de los mismos datos.',
                'Cold & Dark significa que el avión está sin energía ni sistemas activos: es el punto de partida del que sale toda la preparación.'],
          why: 'Planificar primero evita corregir pesos o rutas con los sistemas ya en marcha y asegura que el FMS reciba después datos coherentes.',
          obs: ['Origen y destino del plan coinciden con el vuelo que quieres hacer.', 'La ruta importada muestra los puntos esperados, sin tramos extraños.'],
          err: ['Importar un plan antiguo o de otro vuelo: revisa salida, destino y fecha.', 'Dar por buena la ruta sin mirarla: el FMS cargará exactamente lo que importes.'] },
        { id: 'carga', t: 'Carga, combustible, ZFW y CG',
          txt: ['El ZFW (Zero Fuel Weight) es el peso del avión sin combustible: avión vacío más pasajeros, equipaje y carga. El CG (centro de gravedad) indica dónde queda repartido ese peso respecto al ala.',
                'El combustible se calcula para la ruta, las reservas y los imprevistos del plan, y se carga desde la EFB junto con el servicio de carga.'],
          why: 'Los pesos y el CG condicionan las velocidades de despegue, el empuje y el trim; el combustible determina el peso total. Si no coinciden con el plan, los cálculos de rendimiento serán erróneos.',
          obs: ['El combustible cargado coincide con el del plan (revisa las unidades: kg o lb).', 'ZFW y CG tienen valores razonables y coinciden con los de la planificación.', 'Ningún servicio de tierra sigue cargando cuando das el avión por listo.'],
          err: ['Mezclar kg y lb entre SimBrief y el avión.', 'Cambiar la carga después de calcular el rendimiento de despegue y no recalcularlo.'] }
      ]),

    // ═══ FASE 2 ═══════════════════════════════════════════════════════════
    phase('f2', 'Energía y preparación de cabina',
      'Dar energía al avión de forma segura, alinear las referencias inerciales y dejar el APU disponible para el aire de arranque.',
      [
        { t: 'Energía eléctrica', b: 'elec', s: [
          'Conectar las cuatro baterías.',
          'Activar la potencia externa disponible.',
          'Comprobar que el avión recibe alimentación eléctrica.',
          'Configurar la iluminación interior necesaria.'] },
        { t: 'ADIRS', b: 'adirs', s: [
          'Activar ADIRS 1.', 'Activar ADIRS 2.', 'Activar ADIRS 3.',
          'Seleccionar NAV en los tres sistemas.',
          'Esperar a que termine la alineación.',
          'Comprobar que la posición del avión es correcta.'] },
        { t: 'APU', b: 'apu', s: [
          'Activar el APU MASTER.',
          'Arrancar el APU.',
          'Esperar a que indique disponibilidad.',
          'Activar APU BLEED cuando corresponda.',
          'Comprobar que los sistemas reciben alimentación del APU.',
          'Mantener la potencia externa conectada hasta que ya no sea necesaria.'] }
      ],
      'Alimentación estable, ADIRS alineados y APU disponible.',
      [
        { id: 'overhead', t: 'El panel superior (overhead)', fig: 'overhead',
          txt: ['El overhead reúne los sistemas que se preparan en tierra: eléctrico, ADIRS, APU, combustible, luces y otros. Antes de actuar sobre un sistema conviene saber en qué zona del panel está.',
                'En los aviones Airbus rige la filosofía de panel oscuro: cuando un sistema está en su estado normal, su pulsador suele tener la luz apagada; una luz encendida llama la atención sobre algo seleccionado o fuera de lo normal.'],
          why: 'Conocer el mapa del panel te permite seguir el checklist sin buscar cada control y detectar rápido lo que está fuera de lugar.',
          obs: ['Dónde están las zonas eléctrica, ADIRS y APU.', 'Qué pulsadores tienen luz encendida antes de empezar.'],
          err: ['Pulsar al azar: en Cold & Dark varios mandos no responden hasta que haya energía.'] },
        { id: 'elec', t: 'Baterías y alimentación eléctrica', fig: 'elec-baterias',
          txt: ['El A380 tiene cuatro baterías: BAT 1, ESS BAT, BAT 2 y APU BAT (así las nombra la documentación de FlyByWire). Conectarlas da la energía mínima para empezar a trabajar.',
                'La potencia externa alimenta la red eléctrica desde tierra. FlyByWire indica que hacen falta al menos dos unidades de potencia externa para alimentar toda la red.'],
          why: 'Sin energía no hay pantallas ni sistemas. Las baterías dan una alimentación limitada, por eso se conecta la potencia externa; después el APU puede tomar el relevo.',
          obs: ['Las cuatro baterías conectadas; FlyByWire indica comprobar que cada una tenga al menos 25 V.', 'Las indicaciones de potencia externa disponible antes de conectarla.', 'Las pantallas del avión se encienden.'],
          err: ['Dar por alimentado el avión sin comprobar que la red recibe corriente de todas las fuentes necesarias.', 'Desconectar la potencia externa antes de que el APU esté alimentando el avión.'] },
        { id: 'adirs', t: 'ADIRS: referencias inerciales', fig: 'adirs',
          txt: ['El ADIRS (Air Data Inertial Reference System) combina datos de aire (velocidad, altitud) y datos inerciales (posición, rumbo, actitud). El A380 tiene tres.',
                'Al poner el modo IR en NAV, cada unidad inicia su alineación: calcula la posición y el norte verdadero mientras el avión permanece inmóvil.'],
          why: 'El PFD, el ND y el piloto automático dependen de estas referencias. Sin alineación completa no hay navegación fiable.',
          obs: ['Los tres selectores IR en NAV.', 'La indicación de alineación en curso y, al terminar, actitud y rumbo válidos.', 'Que la posición mostrada sea la del gate donde estás.'],
          err: ['Mover el avión durante la alineación (por ejemplo, un pushback anticipado).', 'No esperar: FlyByWire recomienda alinear lo antes posible porque la inicialización puede tardar.'] },
        { id: 'apu', t: 'APU y APU BLEED', fig: 'apu-bleed',
          txt: ['El APU (Auxiliary Power Unit) es una pequeña turbina que genera electricidad y aire a presión sin usar los motores principales.',
                'Se arranca con APU MASTER y luego START; cuando indica AVAIL puede suministrar energía. El APU BLEED envía su aire al sistema neumático: es el aire que mueve el arrancador de los motores.'],
          why: 'En general la potencia externa aporta electricidad, no aire de arranque. Por eso el APU BLEED es lo que permite arrancar los motores.',
          obs: ['AVAIL indicado antes de activar APU BLEED.', 'Alimentación estable en el ECAM tras el cambio de fuente.', 'Parámetros normales del APU en el ECAM.'],
          err: ['Activar APU BLEED antes de que el APU esté disponible.', 'Apagar la potencia externa antes de confirmar que el APU alimenta los sistemas.'] }
      ]),

    // ═══ FASE 3 ═══════════════════════════════════════════════════════════
    phase('f3', 'Programación del FMGS/MCDU',
      'Introducir en el FMS una ruta válida con pesos, combustible y datos iniciales, para que el avión pueda seguirla y calcular el rendimiento.',
      [
        { t: 'Plan de vuelo', b: 'fms', s: [
          'Acceder al FMS/MCDU.',
          'Solicitar o cargar el plan de vuelo importado desde la EFB.',
          'Confirmar la ruta completa.',
          'Seleccionar la pista de salida.',
          'Seleccionar el SID correspondiente.',
          'Seleccionar la pista de llegada.',
          'Seleccionar STAR y aproximación cuando estén disponibles.',
          'Revisar las discontinuidades de la ruta.',
          'Corregir únicamente las discontinuidades que sean necesarias.',
          'Confirmar que la ruta es coherente con el plan de vuelo.'] },
        { t: 'Peso y combustible', b: 'pesos', s: [
          'Introducir o confirmar ZFW.',
          'Confirmar el centro de gravedad.',
          'Revisar Block Fuel.',
          'Comprobar la distribución de combustible en la página de sistemas.',
          'Confirmar que los datos de rendimiento están disponibles.'] },
        { t: 'Preparación de navegación y comunicaciones', b: 'nav', s: [
          'Configurar la frecuencia de radio correspondiente.',
          'Introducir la altitud inicial autorizada en el FCU.',
          'Configurar el rumbo inicial si es necesario.',
          'Configurar el transpondedor según el entorno ATC.',
          'Revisar los modos de navegación y los datos del FMS.'] }
      ],
      'El FMS contiene una ruta válida, los pesos y el combustible son correctos y la altitud inicial está configurada.',
      [
        { id: 'fms', t: 'FMS, MFD y KCCU', fig: 'fms-mfd-kccu',
          txt: ['El A380 no tiene un MCDU con teclado físico como el A320: el FMS se maneja en las pantallas MFD con el KCCU (teclado y trackball del pedestal). La lógica Airbus es la misma, con plan de vuelo, rendimiento y modo gestionado frente a seleccionado, pero se presenta y se maneja de otra forma.',
                'El plan importado desde la EFB se carga en el FMS. Allí defines pista y procedimientos de salida (SID) y de llegada (STAR y aproximación) y gestionas las discontinuidades.'],
          why: 'El FMS guía el avión en modo gestionado y calcula velocidades y perfiles. Si la ruta o los procedimientos son incorrectos, el piloto automático seguirá lo equivocado.',
          obs: ['Ruta completa y continua de origen a destino.', 'Pista y SID de salida coherentes con lo que esperas volar.', 'Las discontinuidades que queden: corrige solo las necesarias.'],
          err: ['Borrar discontinuidades sin entender qué tramo falta: puedes acortar o romper la ruta.', 'Elegir una pista o un SID que no coincide con el plan o con la autorización ATC.', 'Buscar un MCDU: en el A380 su equivalente es el MFD con el KCCU.'] },
        { id: 'pesos', t: 'Pesos y combustible en el FMS', fig: 'combustible',
          txt: ['El FMS necesita el ZFW, el CG y el combustible (Block Fuel) para calcular el rendimiento y las predicciones de combustible. Deben coincidir con los de la EFB y con el combustible realmente cargado.',
                'La distribución del combustible entre depósitos se revisa en la pantalla de sistemas (SD), en su página de combustible.'],
          why: 'Un dato distinto del real produce velocidades de despegue y predicciones de combustible incorrectas.',
          obs: ['ZFW, CG y Block Fuel iguales a los de la EFB.', 'Combustible repartido de forma coherente entre depósitos en el SD.', 'Los datos de rendimiento aparecen disponibles, no en blanco.'],
          err: ['Introducir pesos en la unidad equivocada.', 'Cambiar la carga después sin actualizar el FMS.'] },
        { id: 'nav', t: 'FCU / AFS CP, radio y transpondedor', fig: 'fcu-glareshield',
          txt: ['El panel de control del piloto automático del glareshield (en el A380 real se llama AFS CP; el checklist lo llama FCU) permite fijar altitud, rumbo, velocidad y modos de vuelo.',
                'La altitud inicial es la autorizada por ATC para la salida o la que indique el SID; el rumbo inicial solo se necesita si la salida lo requiere. La radio y el transpondedor se configuran según el entorno ATC, ya sea online u offline.'],
          why: 'Con la altitud inicial fijada, el piloto automático no sobrepasa lo autorizado tras el despegue. Preparar radio y transpondedor evita olvidos en el momento de mayor carga de trabajo.',
          obs: ['La altitud inicial fijada y visible en el PFD.', 'Modo y código del transpondedor coherentes con el entorno.', 'Los modos de navegación y datos del FMS coinciden con lo planificado.'],
          err: ['Fijar la altitud final del plan en lugar de la inicial autorizada.', 'Olvidar el transpondedor o los códigos al volar con ATC online.'] }
      ]),

    // ═══ FASE 4 ═══════════════════════════════════════════════════════════
    phase('f4', 'Pushback y arranque de motores',
      'Hacer el pushback con seguridad, arrancar los cuatro motores de forma ordenada y dejar el avión limpio para el taxi.',
      [
        { t: 'Antes del pushback', b: 'prepush', s: [
          'Confirmar autorización de pushback si se utiliza ATC.',
          'Comprobar puertas y ventanas cerradas.',
          'Confirmar que las palancas de empuje están en IDLE.',
          'Activar BEACON.',
          'Comprobar que el freno de estacionamiento está configurado para iniciar el movimiento.',
          'Solicitar el servicio de pushback desde la EFB.',
          'Confirmar que la potencia externa está desconectada.',
          'Confirmar que los equipos externos están retirados.',
          'Iniciar el pushback.'] },
        { t: 'Arranque de motores', b: 'start', s: [
          'Seleccionar IGN/START.',
          'Esperar la indicación de preparación de arranque.',
          'Arrancar el motor 1.',
          'Comprobar que alcanza parámetros normales y AVAIL.',
          'Arrancar el motor 2.',
          'Comprobar sus parámetros.',
          'Arrancar el motor 3.',
          'Comprobar sus parámetros.',
          'Arrancar el motor 4.',
          'Comprobar sus parámetros.'] },
        { t: 'Después del arranque', b: 'after', s: [
          'Seleccionar ENG START NORM.',
          'Comprobar APU BLEED OFF.',
          'Apagar el APU cuando ya no sea necesario.',
          'Configurar anti-ice según las condiciones.',
          'Comprobar ECAM STATUS.',
          'Configurar spoilers para el despegue.',
          'Comprobar rudder trim.',
          'Configurar flaps según los datos de rendimiento.',
          'Comprobar pitch trim.',
          'Verificar que el equipo de tierra está despejado.'] }
      ],
      'Los cuatro motores están disponibles, el APU ya no es necesario y el avión está preparado para el taxi.',
      [
        { id: 'prepush', t: 'Antes del pushback',
          txt: ['Antes de mover el avión se confirman la autorización (si usas ATC), las puertas y ventanas cerradas y las palancas de empuje en IDLE. La luz BEACON avisa a los equipos de tierra de que el avión va a moverse o a arrancar motores.',
                'El servicio de pushback se solicita desde la EFB. La potencia externa y los equipos de tierra deben estar retirados antes de empezar a moverse.'],
          why: 'Mover el avión con equipos conectados o puertas abiertas es peligroso; el BEACON es la señal estándar de que se activan sistemas que afectan a quien trabaja alrededor.',
          obs: ['BEACON encendido.', 'Potencia externa desconectada y equipos de tierra fuera.', 'Palancas de empuje en IDLE.'],
          err: ['Pedir el pushback con la potencia externa todavía conectada.', 'Dejar el freno de estacionamiento en una posición que impida el movimiento: confirma su estado antes de empezar.', 'Verifica siempre el mando antes de girarlo: varios mandos del pedestal se accionan con un giro parecido.'] },
        { id: 'start', t: 'Arranque de los motores', fig: 'arranque-motores',
          txt: ['Cada motor se arranca con el selector de arranque en IGN/START y su interruptor ENG MASTER; el FADEC controla la secuencia de forma automática. El aire del APU BLEED hace girar el arrancador del motor.',
                'La documentación de FlyByWire describe el arranque secuencial: un motor cada vez, comprobando que se estabiliza antes de pasar al siguiente. Sigue el orden de tu checklist (1, 2, 3 y 4).'],
          why: 'Arrancar de uno en uno permite vigilar cada arranque y detectar a tiempo cualquier anomalía antes de moverte.',
          obs: ['El ECAM pasa a mostrar los parámetros del motor.', 'N1 y N2 aumentan, la temperatura (EGT) sube y se estabiliza y aparece flujo de combustible.', 'Aparece AVAIL cuando el motor ha completado el arranque.', 'Los valores exactos de ralentí dependen del motor y de las condiciones: compáralos con la documentación de tu versión.'],
          err: ['Pasar al siguiente motor sin esperar a que el anterior se estabilice.', 'Intentar arrancar sin aire disponible del APU BLEED: el motor no gira.', 'Si un parámetro no evoluciona como esperas, detén el arranque y revisa antes de continuar.'],
          src: 'FlyByWire A380X: guía para principiantes, sección de arranque de motores y taxi.' },
        { id: 'after', t: 'Después del arranque', fig: 'ecam',
          txt: ['Con los cuatro motores en marcha, el selector de arranque vuelve a NORM (deja de estar en IGN/START), se apaga el APU cuando ya no hace falta y se revisa el ECAM STATUS.',
                'Después se prepara el avión para el despegue: spoilers, trim de timón (rudder trim), flaps según los datos de rendimiento y trim de cabeceo (pitch trim). El anti-ice se activa solo si las condiciones lo exigen.'],
          why: 'Los motores ya producen electricidad y aire, así que el APU y su sangrado dejan de ser necesarios y se ahorra combustible.',
          obs: ['El selector de arranque en NORM.', 'APU BLEED en OFF y el APU apagado.', 'ECAM STATUS sin avisos pendientes de resolver.', 'Trims y flaps coherentes con los datos de despegue.'],
          err: ['Dejar el selector en IGN/START: FlyByWire lo devuelve a NORM tras el arranque.', 'Apagar el APU antes de confirmar que los cuatro motores están disponibles.', 'Configurar flaps o trim con datos de otro cálculo de despegue.'] }
      ]),

    // ═══ FASE 5 ═══════════════════════════════════════════════════════════
    phase('f5', 'Taxi y preparación para despegue',
      'Rodar hasta la pista con control y dejar verificadas la configuración y los datos de despegue antes de entrar.',
      [
        { t: 'Taxi', b: 'taxi', s: [
          'Solicitar autorización de taxi si se utiliza ATC.',
          'Configurar luces de taxi.',
          'Comprobar frenos durante el movimiento inicial.',
          'Verificar dirección y control de la rueda de nariz.',
          'Mantener una velocidad adecuada para las calles de rodaje.',
          'Revisar la ruta de taxi.',
          'Confirmar pista de salida y SID.',
          ['Comprobar que los datos de despegue siguen siendo correctos.', 'perf']] },
        { t: 'Antes de entrar a pista', b: 'config', s: [
          ['Confirmar autorización de entrada o despegue.', 'pista'],
          ['Comprobar que la pista está libre.', 'pista'],
          ['Activar las luces correspondientes.', 'pista'],
          ['Configurar TCAS según el procedimiento del avión y el entorno.', 'pista'],
          ['Confirmar altitud inicial en el FCU.', 'pista'],
          ['Revisar V1, VR y V2.', 'perf'],
          ['Confirmar FLEX o modo de empuje seleccionado.', 'perf'],
          'Comprobar flaps de despegue.',
          'Armar spoilers.',
          'Configurar autobrake RTO.',
          'Realizar T.O. CONFIG TEST.',
          'Confirmar que no existen avisos de configuración de despegue.'] }
      ],
      'Configuración de despegue normal y avión listo para entrar a pista.',
      [
        { id: 'taxi', t: 'Taxi',
          txt: ['Se solicita la autorización de rodaje (si usas ATC), se encienden las luces de taxi y se comprueban los frenos y la dirección de la rueda de nariz en cuanto el avión empieza a moverse.',
                'La velocidad de rodaje debe ser prudente y menor en los giros. Sigue la ruta de taxi asignada y confirma que la pista de salida y el SID siguen siendo los del plan.'],
          why: 'Los frenos y la dirección son lo único que controla el avión en tierra; comprobarlos al empezar evita descubrir un problema cuando ya hay velocidad.',
          obs: ['El avión responde al freno al empezar a rodar.', 'La rueda de nariz sigue tus órdenes de dirección.', 'La ruta de taxi coincide con la autorizada.'],
          err: ['Rodar rápido en las curvas: por su tamaño, el A380 necesita tomarlas con más amplitud.', 'Seguir rodando con datos de despegue que ya no corresponden (otra pista u otro SID).'] },
        { id: 'perf', t: 'Rendimiento de despegue: V1, VR, V2 y empuje', fig: 'rendimiento-despegue',
          txt: ['V1 es la velocidad de decisión, VR la de rotación y V2 la de seguridad de ascenso. Dependen del peso, de la pista, de los flaps y de las condiciones del día.',
                'FLEX es un empuje reducido, calculado con una temperatura supuesta, que desgasta menos los motores cuando la pista lo permite; TOGA es el empuje máximo. Los valores salen de tu cálculo de rendimiento y se introducen en el FMS.'],
          why: 'Si V1, VR, V2 o el empuje no corresponden al peso y a la pista reales, el avión puede rotar demasiado pronto o necesitar más pista de la disponible.',
          obs: ['V1, VR y V2 introducidos y visibles en el FMS y en el PFD.', 'El modo de empuje (FLEX con su temperatura, o TOGA) coincide con tu cálculo.', 'Los flaps de despegue corresponden al cálculo.'],
          err: ['Reutilizar velocidades de otro vuelo: no existen valores universales.', 'Usar FLEX sin recalcular tras un cambio de peso, de pista o de condiciones.', 'Copiar valores de otro avión, por ejemplo del A320.'] },
        { id: 'config', t: 'Configuración de despegue y T.O. CONFIG TEST', fig: 'flaps-spoilers',
          txt: ['Antes de entrar a pista se comprueba la configuración: flaps en la posición de despegue calculada, spoilers armados, autobrake en RTO y trims correctos. Armar los spoilers y el autobrake RTO prepara al avión para frenar al máximo si hay que abortar el despegue.',
                'El T.O. CONFIG TEST simula la configuración de despegue y avisa si algo no es seguro. Si no aparece ningún aviso de configuración, el avión da la configuración por válida.'],
          why: 'Es la última comprobación automática que tiene el avión antes de acelerar: detecta olvidos que serían graves durante la carrera.',
          obs: ['La palanca de flaps en la posición de despegue.', 'Los spoilers armados.', 'El autobrake en RTO.', 'Ningún aviso de configuración tras el T.O. CONFIG TEST.'],
          err: ['Armar los spoilers pero olvidar el autobrake RTO, o al revés.', 'Ignorar un aviso de configuración: resuélvelo antes de entrar a pista.'],
          src: 'FlyByWire: su checklist incluye la comprobación de instrumentos, spoilers, flaps, autobrake RTO, la prueba de configuración y los datos V1, VR, V2 y FLEX.' },
        { id: 'pista', t: 'Entrada a pista: autorización, luces y TCAS',
          txt: ['Se entra a pista solo con autorización y con la pista libre. Se encienden las luces correspondientes y se configura el TCAS según el procedimiento del avión y el entorno.',
                'La altitud inicial en el FCU se confirma aquí por última vez.'],
          why: 'Es el último punto de control antes de ocupar la pista: autorización, tráfico, luces y sistema anticolisión.',
          obs: ['Pista libre y autorización recibida.', 'Luces exteriores según tu procedimiento.', 'TCAS en el modo adecuado al entorno, por ejemplo con tráfico online.'],
          err: ['Entrar a pista sin autorización o sin mirar el tráfico de aproximación.', 'Dejar el TCAS en un modo que no corresponde al entorno.'] }
      ]),

    // ═══ FASE 6 ═══════════════════════════════════════════════════════════
    phase('f6', 'Despegue',
      'Alinear el avión, aplicar el empuje calculado y rotar con control a la velocidad correspondiente.',
      [
        { t: 'Alineación', b: 'align', s: [
          'Entrar a la pista con autorización.',
          'Alinear el avión con el eje de pista.',
          'Confirmar que la pista está libre.',
          'Activar las luces de despegue.',
          'Confirmar que los spoilers están armados.',
          'Confirmar flaps y autobrake RTO.',
          'Revisar los modos del FMA.'] },
        { t: 'Carrera de despegue', b: 'roll', s: [
          'Aplicar el empuje calculado: FLEX si corresponde, o TOGA si es necesario.',
          'Mantener el avión sobre el eje de pista.',
          'Monitorizar las velocidades.',
          'Confirmar V1.',
          'Alcanzar VR.',
          'Rotar suavemente.',
          'Mantener una actitud de ascenso adecuada.'] }
      ],
      'El avión está en vuelo, con ascenso positivo y controlado.',
      [
        { id: 'align', t: 'Alineación y modos del FMA', fig: 'pfd-fma-despegue',
          txt: ['Se entra a pista con autorización, se alinea el avión con el eje y se confirman luces de despegue, spoilers armados, flaps y autobrake RTO.',
                'El FMA (Flight Mode Annunciator), en la parte superior del PFD, muestra los modos de empuje y de vuelo activos o armados. Revísalo antes de aplicar empuje: te dice con qué modos va a despegar el avión.'],
          why: 'Una última revisión en la cabecera evita despegar con modos o configuración que no son los previstos.',
          obs: ['El avión alineado con el eje de pista.', 'El FMA con los modos de despegue esperados.', 'Las luces de despegue encendidas.'],
          err: ['Alinear con la rueda de nariz torcida: puede desviarte del eje al acelerar.', 'No mirar el FMA hasta que el avión ya se está moviendo.'] },
        { id: 'roll', t: 'Carrera de despegue y rotación',
          txt: ['Aplica el empuje calculado (FLEX si corresponde, TOGA si es necesario), mantén el avión en el eje con suavidad y vigila las velocidades.',
                'Al llegar a V1 se mantiene la decisión de continuar el despegue. En VR se rota de forma suave hasta una actitud de ascenso adecuada, sin tirones.'],
          why: 'Una rotación suave a la velocidad correcta evita un golpe de cola contra la pista (tail strike) y conserva la aceleración.',
          obs: ['Aceleración normal y avión sobre el eje.', 'Las velocidades V1 y VR en el PFD.', 'Ascenso positivo después de rotar.'],
          err: ['Rotar antes de VR o con un tirón brusco: riesgo de tail strike.', 'Corregir el rumbo con exceso de pedal: los movimientos deben ser suaves.'] }
      ]),

    // ═══ FASE 7 ═══════════════════════════════════════════════════════════
    phase('f7', 'Ascenso inicial',
      'Limpiar el avión tras el despegue, activar la automatización y comprobar que sigue la ruta programada.',
      [{ t: 'Ascenso inicial', b: 'gear', s: [
        'Confirmar ascenso positivo.',
        'Retraer el tren de aterrizaje.',
        'Comprobar que el tren queda arriba.',
        ['Conectar el piloto automático cuando corresponda.', 'ap'],
        ['Seleccionar navegación gestionada si se desea seguir el FMS.', 'ap'],
        ['Comprobar en el FMA que el modo NAV está activo.', 'ap'],
        ['Reducir las palancas a CLB cuando corresponda.', 'clean'],
        ['Retraer flaps progresivamente según las velocidades indicadas.', 'clean'],
        ['Confirmar flaps retraídos.', 'clean'],
        ['Ajustar la altitud autorizada en el FCU.', 'clean'],
        ['Monitorizar velocidad, altitud y trayectoria.', 'clean'],
        ['Confirmar que el avión sigue el SID correctamente.', 'clean']
      ] }],
      'Avión estabilizado en ascenso, siguiendo la ruta programada y con configuración limpia cuando corresponda.',
      [
        { id: 'gear', t: 'Tren de aterrizaje', fig: 'tren-aterrizaje',
          txt: ['Con el ascenso positivo confirmado (altitud y velocidad vertical aumentando) se retrae el tren con su palanca y se comprueba que queda arriba.',
                'El tren retraído reduce la resistencia y es parte de dejar el avión en configuración limpia.'],
          why: 'Con el avión en el aire y ascendiendo, mantener el tren abajo solo añade resistencia y limita la velocidad.',
          obs: ['La altitud aumentando.', 'Las indicaciones de tren arriba, sin luces ni avisos pendientes.'],
          err: ['Retraer el tren antes de confirmar el ascenso positivo.', 'No comprobar que el tren quedó arriba.'] },
        { id: 'ap', t: 'Piloto automático y modo NAV', fig: 'pfd-fma',
          txt: ['El piloto automático se conecta cuando la actitud y la trayectoria están estables. En modo gestionado (NAV), el avión sigue la ruta del FMS, incluido el SID.',
                'El FMA debe mostrar NAV como modo lateral activo. Si no aparece, el avión no está siguiendo la ruta del FMS.'],
          why: 'Dejar que el FMS guíe el avión reduce la carga de trabajo, pero solo funciona bien si los modos activos son los esperados.',
          obs: ['El piloto automático conectado.', 'NAV activo en el FMA.', 'El avión sobre la línea de la ruta en el ND.'],
          err: ['Dar por hecho que NAV está activo sin leer el FMA.', 'Conectar el piloto automático con el avión fuera de trim o en una actitud inestable.'] },
        { id: 'clean', t: 'Empuje CLB, flaps y vigilancia de la trayectoria',
          txt: ['Al llegar al punto correspondiente las palancas pasan a la posición CLB y los flaps se retraen de forma progresiva según las velocidades que muestra el PFD, sin superar las limitaciones del avión. La altitud autorizada se fija en el FCU.',
                'Después se monitorizan velocidad, altitud y trayectoria y se confirma que el avión sigue el SID.'],
          why: 'Retraer flaps y reducir el empuje en el momento adecuado deja el avión en configuración limpia y evita superar las velocidades máximas de flaps.',
          obs: ['Palancas en CLB cuando corresponda.', 'Flaps retraídos y configuración limpia.', 'La altitud autorizada fijada.', 'La trayectoria sobre el SID.'],
          err: ['Retraer los flaps sin la velocidad suficiente: hazlo por pasos y guiándote por el PFD.', 'Olvidar fijar la nueva altitud autorizada.'] }
      ])
  ];

  window.SIM_EXTRA = (window.SIM_EXTRA || []).concat([{
    id: 'a380x',
    n: 'A380X',
    tabs: true,
    src: SRC,
    note: 'FlyByWire A380X en MSFS 2024. Adaptación didáctica del checklist del proyecto, contrastada con la documentación de FlyByWire. Es una guía educativa para simulación: no es un checklist oficial ni un SOP autorizado para operar un A380 real. Las velocidades, pesos y empujes dependen de tu vuelo: calcúlalos, no los copies.',
    fig: FIG,
    imgs: IMAGES,
    ph: PH
  }]);
})();