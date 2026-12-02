// My Career · Aerolíneas · catálogo central de fabricantes, familias, variantes y motores (ESTÁTICO).
// Un solo registro por modelo y por motor: aerolíneas, fabricantes y motores se relacionan por id (nunca se duplica información técnica).
// Cifras: solo las que el asistente conoce con alta certeza; el resto va en null (UI: «Pendiente de información»). Todo marcado POR VERIFICAR
// salvo lo listado en A.VF con fuente. Unidades: m, kg, km, ft, L.
(function () {
  'use strict';
  var A = window.MyCareer.airlines, mk = function (s, keys) { return s.split('\n').filter(Boolean).map(function (l) { var p = l.split('|'), o = {}; keys.forEach(function (k, i) { o[k] = p[i] === '' || p[i] == null ? null : p[i]; }); return o; }); };
  var n = function (v) { return v == null || v === '' ? null : +v; };

  // ── Fabricantes de aeronaves de ala fija ──
  A.MFR = mk(
    'airbus|Airbus|Países Bajos (sede legal) / Francia|Leiden, Países Bajos|1970|Activa|Comercial|Aviones comerciales de pasajeros y carga|A300, A310, A340',
    ['id', 'name', 'country', 'hq', 'founded', 'status', 'kind', 'spec', 'hist']).concat(mk([
    'boeing|Boeing|Estados Unidos|Arlington, Virginia|1916|Activa|Comercial|Aviones comerciales de pasajeros y carga|707, 727, 717',
    'embraer|Embraer|Brasil|São José dos Campos|1969|Activa|Regional|Aviones regionales, comerciales y ejecutivos|ERJ-135/140/145',
    'atr|ATR|Francia / Italia|Toulouse-Blagnac, Francia|1981|Activa|Regional|Turbohélices regionales|',
    'dhc|De Havilland Aircraft of Canada|Canadá||1928|Activa|Regional|Turbohélices regionales y utilitarios|',
    'bombardier|Bombardier|Canadá|Montréal, Québec|1942|Activa (solo aviación de negocios)|Negocios|Jets ejecutivos (Challenger, Global, Learjet)|CRJ100/200/700/900/1000 (vendido a Mitsubishi), Q Series/Dash 8 (vendido), CSeries (hoy Airbus A220)',
    'comac|COMAC|China|Shanghái|2008|Activa|Comercial|Aviones comerciales regionales y de fuselaje estrecho|',
    'mdd|McDonnell Douglas|Estados Unidos|St. Louis, Missouri|1967|Histórica (absorbida por Boeing en 1997)|Comercial|Aviones comerciales de pasajeros y carga|DC-9, MD-80, MD-90, DC-10, MD-11',
    'fokker|Fokker|Países Bajos||1912|Histórica (cesó en 1996)|Regional|Aviones regionales|F27 Friendship, Fokker 50, Fokker 70, Fokker 100',
    'lockheed|Lockheed|Estados Unidos|Burbank, California|1926|Histórica (en aviación comercial)|Comercial|Aviones comerciales históricos|L-1011 TriStar',
    'saab|Saab|Suecia|Linköping|1937|Activa (defensa); aviones comerciales históricos|Regional|Turbohélices regionales históricos|Saab 340, Saab 2000',
    'gulfstream|Gulfstream Aerospace|Estados Unidos|Savannah, Georgia|1958|Activa|Negocios|Jets ejecutivos|Gulfstream G450, G550, G650, G700',
    'dassault|Dassault Aviation|Francia|París|1929|Activa|Negocios|Jets ejecutivos (familia Falcon)|Falcon 900, Falcon 7X, Falcon 8X',
    'textron|Textron Aviation (Cessna, Beechcraft)|Estados Unidos|Wichita, Kansas||Activa|Negocios|Jets y turbohélices ejecutivos|Cessna Citation'
    ].join('\n'), ['id', 'name', 'country', 'hq', 'founded', 'status', 'kind', 'spec', 'hist'])).map(function (m) { m.founded = n(m.founded); m.hist = m.hist ? m.hist.split(', ') : []; return m; });
  A.VF['mfr:bombardier'] = [{ f: 'Estado operacional', src: ['BBD_Q', 'BBD_X', 'CBC'], note: 'Salió de la aviación comercial: A220 (Airbus, 2018–2020), Q Series/Dash 8 (De Havilland Aircraft of Canada, 31 may 2019) y CRJ (Mitsubishi, anunciado el 25 jun 2019).' }];
  A.VF['mfr:dhc'] = [{ f: 'Propiedad del programa Q Series/Dash 8', src: ['BBD_Q'], note: 'Adquirió el programa Q Series a Bombardier el 31 may 2019.' }];
  A.DEV = { boeing: ['Boeing 777X (en desarrollo y certificación)'] };

  // ── Familias de aeronaves con expediente ──
  A.FAM = mk([
    'A220|airbus|Airbus A220|Fuselaje estrecho|En producción',
    'A320|airbus|Airbus A320 (familia)|Fuselaje estrecho|En producción',
    'A330|airbus|Airbus A330|Fuselaje ancho|En producción',
    'A350|airbus|Airbus A350|Fuselaje ancho|En producción',
    'A380|airbus|Airbus A380|Fuselaje ancho (doble cubierta)|Producción finalizada',
    '737|boeing|Boeing 737|Fuselaje estrecho|En producción',
    '747|boeing|Boeing 747|Fuselaje ancho|Producción finalizada',
    '757|boeing|Boeing 757|Fuselaje estrecho|Producción finalizada',
    '767|boeing|Boeing 767|Fuselaje ancho|En producción',
    '777|boeing|Boeing 777|Fuselaje ancho|En producción',
    '787|boeing|Boeing 787 Dreamliner|Fuselaje ancho|En producción',
    'EJET|embraer|Embraer E-Jet|Jet regional|En producción',
    'ATR42|atr|ATR 42|Turbohélice regional|En producción',
    'ATR72|atr|ATR 72|Turbohélice regional|En producción',
    'DASH8|dhc|Dash 8 (Q Series)|Turbohélice regional|'].join('\n'), ['id', 'mfr', 'name', 'role', 'status']);

  // ── Variantes con ficha técnica (id, familia, nombre, 1.er vuelo, entrada en servicio, longitud, altura, envergadura, MTOW, alcance, techo, combustible, pax máx., motores) ──
  var v = function (id, fam, name, ff, eis, len, h, span, mtow, range, ceil, fuel, pax, cruise, eng) { return { id: id, fam: fam, name: name, ff: ff, eis: eis, len: len, h: h, span: span, mtow: mtow, range: range, ceil: ceil, fuel: fuel, pax: pax, cruise: cruise || null, eng: eng || [] }; };
  var O = 'opt', Y = 'only';
  A.VAR = [
    v('A320-200', 'A320', 'A320-200 (ceo)', 1987, 1988, 37.57, 11.76, 35.8, 78000, 6150, 39100, 24210, null, 'Mach 0,78', [['CFM56-5B', O], ['V2500-A5', O]]),
    v('A320neo', 'A320', 'A320neo', 2014, 2016, 37.57, 11.76, 35.8, 79000, 6300, null, null, null, 'Mach 0,78', [['LEAP-1A', O], ['PW1100G-JM', O]]),
    v('A321neo', 'A320', 'A321neo', 2016, 2017, 44.51, 11.76, 35.8, 97000, null, null, null, null, 'Mach 0,78', [['LEAP-1A', O], ['PW1100G-JM', O]]),
    v('A330-200', 'A330', 'A330-200', 1997, 1998, 58.82, 17.39, 60.3, 242000, 13450, null, null, null, 'Mach 0,82', [['Trent 700', O], ['CF6-80E1', O], ['PW4000', O]]),
    v('A330-300', 'A330', 'A330-300', 1992, 1994, 63.66, 16.83, 60.3, 242000, 11750, null, null, null, 'Mach 0,82', [['Trent 700', O], ['CF6-80E1', O], ['PW4000', O]]),
    v('A330-900', 'A330', 'A330-900 (neo)', 2017, 2018, 63.66, null, 64.0, 251000, 12130, null, null, null, 'Mach 0,82', [['Trent 7000', Y]]),
    v('A350-900', 'A350', 'A350-900', 2013, 2015, 66.8, 17.05, 64.75, 283000, 15000, 43100, null, null, 'Mach 0,85', [['Trent XWB-84', Y]]),
    v('A350-1000', 'A350', 'A350-1000', 2016, 2018, 73.79, 17.08, 64.75, 319000, 16100, 43100, null, null, 'Mach 0,85', [['Trent XWB-97', Y]]),
    v('A380-800', 'A380', 'A380-800', 2005, 2007, 72.72, 24.09, 79.75, 575000, 15200, 43000, 320000, 853, 'Mach 0,85', [['Trent 900', O], ['GP7200', O]]),
    v('A220-300', 'A220', 'A220-300', 2015, 2016, 38.71, null, 35.1, null, null, null, null, null, null, [['PW1500G', Y]]),
    v('737-800', '737', '737-800 (NG)', 1997, 1998, 39.5, 12.5, 35.79, 79016, 5436, 41000, 26020, 189, 'Mach 0,785', [['CFM56-7B', Y]]),
    v('737-8', '737', '737 MAX 8', 2016, 2017, 39.52, null, 35.9, 82191, 6570, null, 25816, 189, 'Mach 0,79', [['LEAP-1B', Y]]),
    v('747-8I', '747', '747-8 Intercontinental', 2011, 2012, 76.3, 19.4, 68.4, 447696, 14815, null, null, null, 'Mach 0,855', [['GEnx-2B67', Y]]),
    v('757-200', '757', '757-200', 1982, 1983, 47.3, null, 38.0, 115666, 7250, null, null, null, null, []),
    v('767-300ER', '767', '767-300ER', 1986, 1988, 54.9, null, 47.6, 186880, 11070, null, null, null, null, []),
    v('777-200ER', '777', '777-200ER', 1996, 1997, 63.7, null, 60.9, 297550, 13080, null, null, null, null, []),
    v('777-300ER', '777', '777-300ER', 2003, 2004, 73.9, 18.5, 64.8, 351534, 13650, null, 181283, null, 'Mach 0,84', [['GE90-115B', Y]]),
    v('787-8', '787', '787-8', 2009, 2011, 56.7, null, 60.1, 227930, 13530, 43000, 126206, null, 'Mach 0,85', [['GEnx-1B', O], ['Trent 1000', O]]),
    v('787-9', '787', '787-9', 2013, 2014, 62.8, null, 60.1, 254011, 14010, 43000, 126372, null, 'Mach 0,85', [['GEnx-1B', O], ['Trent 1000', O]]),
    v('787-10', '787', '787-10', 2017, 2018, 68.3, null, 60.1, 254011, 11910, 43000, null, null, 'Mach 0,85', [['GEnx-1B', O], ['Trent 1000', O]]),
    v('E170', 'EJET', 'E170', 2002, 2004, 29.9, null, 26.0, 37200, null, null, null, null, null, [['CF34-8E', Y]]),
    v('E190', 'EJET', 'E190', 2004, 2005, 36.24, 10.28, 28.72, 51800, 4537, null, null, null, null, [['CF34-10E', Y]]),
    v('ATR42-600', 'ATR42', 'ATR 42-600', 1984, 1985, 22.67, 7.59, 24.57, 18600, 1326, null, null, null, null, [['PW127M', Y]]),
    v('ATR72-600', 'ATR72', 'ATR 72-600', 1988, 1989, 27.17, 7.65, 27.05, 23000, 1528, null, null, null, null, [['PW127M', Y]]),
    v('Q400', 'DASH8', 'Dash 8-400 (Q400)', 1998, 2000, 32.83, 8.34, 28.42, 29574, 2040, null, null, null, '360 kt', [['PW150A', Y]])
  ];

  // ── Fabricantes de motores ──
  A.EMFR = mk([
    'rolls-royce|Rolls-Royce|Reino Unido|Londres|1906|Activa|Turbofán de gran tamaño (familia Trent)|RB211',
    'ge|GE Aerospace|Estados Unidos|Evendale, Ohio|1917|Activa|Turbofán y turbohélice (CF6, CF34, GE90, GEnx)|',
    'pw|Pratt & Whitney|Estados Unidos|East Hartford, Connecticut|1925|Activa|Turbofán (PW4000, PW1000G)|',
    'pwc|Pratt & Whitney Canada|Canadá|Longueuil, Québec|1928|Activa|Turbohélices y turbinas pequeñas (PW100, PW150)|',
    'cfm|CFM International|Estados Unidos / Francia (empresa conjunta GE–Safran)|Evendale, Ohio|1974|Activa|Turbofán de fuselaje estrecho (CFM56, LEAP)|',
    'iae|International Aero Engines (IAE)|Consorcio internacional|East Hartford, Connecticut|1983|Activa|Turbofán V2500 y programa PW1100G-JM|',
    'ea|Engine Alliance|Estados Unidos (empresa conjunta GE–Pratt & Whitney)|East Hartford, Connecticut|1996|Activa|Motor GP7200 (Airbus A380)|',
    'safran|Safran Aircraft Engines|Francia||1945|Activa|Socio de GE en CFM International (CFM56, LEAP)|'].join('\n'), ['id', 'name', 'country', 'hq', 'founded', 'status', 'spec', 'hist']).map(function (m) { m.founded = n(m.founded); m.hist = m.hist ? m.hist.split(', ') : []; return m; });
  A.VF['emfr:iae'] = [{ f: 'Estado actual y propietarios', src: ['RR_IAE', 'PW_IAE'], note: 'IAE continúa activa: Pratt & Whitney compró la participación de Rolls-Royce el 29 jun 2012. Produce el V2500 y el PW1100G-JM.' }];

  // ── Modelos de motor (id, fabricante, familia, nombre, tipo, empuje/potencia, diámetro del fan, estado) ──
  var e = function (id, mfr, fam, type, thrust, fan, status) { return { id: id, mfr: mfr, fam: fam, name: id, type: type, thrust: thrust, fan: fan, status: status || 'En servicio' }; };
  A.ENG = [
    e('CFM56-5B', 'cfm', 'CFM56', 'Turbofán', '21 600–33 000 lbf', '68,3 in (1,73 m)'), e('CFM56-7B', 'cfm', 'CFM56', 'Turbofán', '19 500–27 300 lbf', '61 in (1,55 m)'),
    e('LEAP-1A', 'cfm', 'LEAP', 'Turbofán', '24 500–35 000 lbf', '78 in (1,98 m)', 'En producción'), e('LEAP-1B', 'cfm', 'LEAP', 'Turbofán', '23 000–28 000 lbf', '69,4 in (1,76 m)', 'En producción'),
    e('V2500-A5', 'iae', 'V2500', 'Turbofán', '22 000–33 000 lbf', '63,5 in (1,61 m)'), e('PW1100G-JM', 'pw', 'PW1000G', 'Turbofán', '24 000–35 000 lbf', '81 in (2,06 m)', 'En producción'),
    e('PW1500G', 'pw', 'PW1000G', 'Turbofán', '19 000–23 300 lbf', '73 in (1,85 m)', 'En producción'), e('PW4000', 'pw', 'PW4000', 'Turbofán', null, null),
    e('Trent 700', 'rolls-royce', 'Trent', 'Turbofán', null, null), e('Trent 7000', 'rolls-royce', 'Trent', 'Turbofán', null, null, 'En producción'),
    e('Trent XWB-84', 'rolls-royce', 'Trent XWB', 'Turbofán', '84 200 lbf', '118 in (3,00 m)', 'En producción'), e('Trent XWB-97', 'rolls-royce', 'Trent XWB', 'Turbofán', '97 000 lbf', '118 in (3,00 m)', 'En producción'),
    e('Trent 900', 'rolls-royce', 'Trent', 'Turbofán', '70 000–80 000 lbf', '116 in (2,95 m)'), e('Trent 1000', 'rolls-royce', 'Trent', 'Turbofán', '53 000–78 000 lbf', '112 in (2,85 m)', 'En producción'),
    e('GEnx-1B', 'ge', 'GEnx', 'Turbofán', null, '111,1 in (2,82 m)', 'En producción'), e('GEnx-2B67', 'ge', 'GEnx', 'Turbofán', '66 500 lbf', '105 in (2,67 m)', 'En producción'),
    e('GE90-115B', 'ge', 'GE90', 'Turbofán', '115 300 lbf', '128 in (3,25 m)'), e('CF6-80E1', 'ge', 'CF6', 'Turbofán', null, null),
    e('CF34-8E', 'ge', 'CF34', 'Turbofán', null, null), e('CF34-10E', 'ge', 'CF34', 'Turbofán', '18 500–20 000 lbf', null),
    e('GP7200', 'ea', 'GP7200', 'Turbofán', '70 000–81 500 lbf', '116 in (2,95 m)'),
    e('PW127M', 'pwc', 'PW100', 'Turbohélice', '2 750 shp', null, 'En producción'), e('PW150A', 'pwc', 'PW100', 'Turbohélice', '5 071 shp', null)
  ];
  // Familias de la flota del catálogo de Mercado Laboral → familias con expediente (texto de MyCareer.market.AIRLINES[].fleet).
  A.FLEETMAP = { 'Airbus A320': ['A320'], 'Airbus A330': ['A330'], 'Airbus A350': ['A350'], 'Airbus A380': ['A380'], 'Airbus A220': ['A220'], 'Boeing 737': ['737'], 'Boeing 747': ['747'], 'Boeing 757': ['757'], 'Boeing 767': ['767'], 'Boeing 777': ['777'], 'Boeing 787': ['787'],
    'Embraer E170': ['EJET'], 'Embraer E190': ['EJET'], 'Embraer E-Jet': ['EJET'], 'ATR 42/72': ['ATR42', 'ATR72'], 'Dash 8': ['DASH8'] };
  A.AIRCRAFT = []; // Aeronaves individuales (matrícula, MSN…): ninguna cargada. No se inventan matrículas ni MSN.
})();