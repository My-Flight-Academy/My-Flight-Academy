// My Career · Mercado laboral · catálogo inicial (ampliable).
// REAL (referencial, verifica en fuentes oficiales): país, nombre, año de origen, bases principales, flota por familias, rutas emblemáticas.
// SIMULADO (atributos del juego): prestigio inicial, dificultad, competitividad, desarrollo, invitaciones y TODAS las vacantes/requisitos.
// No hay salarios: se muestran como "No disponible" hasta tener una fuente verificable.
(function () {
  'use strict';
  var MC = window.MyCareer, M = MC.market = MC.market || {};

  // Regiones del mapa: centro de vuelo y zoom del globo.
  M.REGIONS = {
    NA: { n: 'Norteamérica', lon: -98, lat: 42, k: 1.7 }, CA: { n: 'Centroamérica y Caribe', lon: -80, lat: 15, k: 3 },
    SA: { n: 'Sudamérica', lon: -60, lat: -15, k: 1.7 }, EU: { n: 'Europa', lon: 12, lat: 49, k: 2.6 },
    AF: { n: 'África', lon: 20, lat: 3, k: 1.6 }, ME: { n: 'Medio Oriente', lon: 46, lat: 27, k: 3 },
    AS: { n: 'Asia', lon: 98, lat: 30, k: 1.5 }, OC: { n: 'Oceanía', lon: 148, lat: -27, k: 2 }
  };
  // iso2 → [numérico ISO 3166, región, lat, lon del centro]
  M.COUNTRIES = {
    CO: [170, 'SA', 4.6, -74.1], BR: [76, 'SA', -14, -51], AR: [32, 'SA', -34, -64], CL: [152, 'SA', -33, -70.6], PA: [591, 'CA', 8.5, -80],
    MX: [484, 'NA', 23, -102], US: [840, 'NA', 39, -98], CA: [124, 'NA', 56, -106], ES: [724, 'EU', 40, -4], GB: [826, 'EU', 54, -2],
    FR: [250, 'EU', 46.6, 2.4], DE: [276, 'EU', 51, 10], NL: [528, 'EU', 52.2, 5.3], TR: [792, 'EU', 39, 35], AE: [784, 'ME', 24, 54],
    QA: [634, 'ME', 25.3, 51.2], SA: [682, 'ME', 24, 45], ET: [231, 'AF', 9, 40], KE: [404, 'AF', 0.2, 37.9], EG: [818, 'AF', 26.8, 30.8],
    MA: [504, 'AF', 31.8, -7], ZA: [710, 'AF', -29, 24], SG: [702, 'AS', 1.35, 103.8], HK: [344, 'AS', 22.3, 114.2], JP: [392, 'AS', 36, 138],
    KR: [410, 'AS', 36.5, 127.8], IN: [356, 'AS', 21, 78], TH: [764, 'AS', 15, 101], AU: [36, 'OC', -25, 134], NZ: [554, 'OC', -41, 174],
    PT: [620, 'EU', 39.6, -8], PE: [604, 'SA', -9, -75]
  };
  // IATA → [nombre, ciudad, país, lat, lon]
  M.AIRPORTS = {
    BOG: ['El Dorado', 'Bogotá', 'CO', 4.70, -74.15], MDE: ['José María Córdova', 'Medellín', 'CO', 6.16, -75.42], BGA: ['Palonegro', 'Bucaramanga', 'CO', 7.13, -73.18],
    PTY: ['Tocumen', 'Ciudad de Panamá', 'PA', 9.07, -79.38], SCL: ['Arturo Merino Benítez', 'Santiago', 'CL', -33.39, -70.79], LIM: ['Jorge Chávez', 'Lima', 'PE', -12.02, -77.11],
    GRU: ['Guarulhos', 'São Paulo', 'BR', -23.43, -46.47], VCP: ['Viracopos', 'Campinas', 'BR', -23.01, -47.14], GIG: ['Galeão', 'Río de Janeiro', 'BR', -22.81, -43.25],
    BSB: ['Presidente Juscelino Kubitschek', 'Brasilia', 'BR', -15.87, -47.92], EZE: ['Ministro Pistarini', 'Buenos Aires', 'AR', -34.82, -58.54],
    ATL: ['Hartsfield-Jackson', 'Atlanta', 'US', 33.64, -84.43], JFK: ['John F. Kennedy', 'Nueva York', 'US', 40.64, -73.78], EWR: ['Newark Liberty', 'Newark', 'US', 40.69, -74.17],
    ORD: ["O'Hare", 'Chicago', 'US', 41.98, -87.91], DFW: ['Dallas/Fort Worth', 'Dallas', 'US', 32.90, -97.04], MIA: ['Miami', 'Miami', 'US', 25.79, -80.29],
    SFO: ['San Francisco', 'San Francisco', 'US', 37.62, -122.38], LAX: ['Los Ángeles', 'Los Ángeles', 'US', 33.94, -118.41], FLL: ['Fort Lauderdale', 'Fort Lauderdale', 'US', 26.07, -80.15],
    MCO: ['Orlando', 'Orlando', 'US', 28.43, -81.31], YYZ: ['Toronto Pearson', 'Toronto', 'CA', 43.68, -79.63], YVR: ['Vancouver', 'Vancouver', 'CA', 49.19, -123.18],
    YUL: ['Montréal-Trudeau', 'Montreal', 'CA', 45.47, -73.74], MEX: ['Benito Juárez', 'Ciudad de México', 'MX', 19.44, -99.07],
    LHR: ['Heathrow', 'Londres', 'GB', 51.47, -0.45], FRA: ['Frankfurt', 'Fráncfort', 'DE', 50.03, 8.57], MUC: ['Múnich', 'Múnich', 'DE', 48.35, 11.79],
    CDG: ['Charles de Gaulle', 'París', 'FR', 49.01, 2.55], AMS: ['Schiphol', 'Ámsterdam', 'NL', 52.31, 4.76], MAD: ['Barajas', 'Madrid', 'ES', 40.47, -3.56],
    LIS: ['Humberto Delgado', 'Lisboa', 'PT', 38.77, -9.13], IST: ['Estambul', 'Estambul', 'TR', 41.28, 28.74], DXB: ['Dubái', 'Dubái', 'AE', 25.25, 55.36],
    DOH: ['Hamad', 'Doha', 'QA', 25.27, 51.61], RUH: ['Rey Khalid', 'Riad', 'SA', 24.96, 46.70], JED: ['Rey Abdulaziz', 'Yeda', 'SA', 21.68, 39.16],
    ADD: ['Bole', 'Adís Abeba', 'ET', 8.98, 38.80], NBO: ['Jomo Kenyatta', 'Nairobi', 'KE', -1.32, 36.93], CAI: ['El Cairo', 'El Cairo', 'EG', 30.12, 31.41],
    CMN: ['Mohammed V', 'Casablanca', 'MA', 33.37, -7.59], JNB: ['O. R. Tambo', 'Johannesburgo', 'ZA', -26.14, 28.24], SIN: ['Changi', 'Singapur', 'SG', 1.36, 103.99],
    HKG: ['Hong Kong', 'Hong Kong', 'HK', 22.31, 113.92], HND: ['Haneda', 'Tokio', 'JP', 35.55, 139.78], NRT: ['Narita', 'Tokio', 'JP', 35.77, 140.39],
    ICN: ['Incheon', 'Seúl', 'KR', 37.46, 126.44], DEL: ['Indira Gandhi', 'Nueva Delhi', 'IN', 28.56, 77.10], BOM: ['Chhatrapati Shivaji', 'Bombay', 'IN', 19.09, 72.87],
    BKK: ['Suvarnabhumi', 'Bangkok', 'TH', 13.69, 100.75], SYD: ['Kingsford Smith', 'Sídney', 'AU', -33.94, 151.18], MEL: ['Tullamarine', 'Melbourne', 'AU', -37.67, 144.84],
    AKL: ['Auckland', 'Auckland', 'NZ', -37.01, 174.79]
  };
  // Aerolíneas. p = prestigio inicial SIMULADO (0-100). d/c/v/i = dificultad, competitividad, desarrollo, invitaciones (SIMULADOS, 0-100).
  function A(id, icao, name, c, since, p, hubs, fleet, routes, d, cm, dv, inv) {
    return { id: id, icao: icao, name: name, c: c, since: since, p: p, hubs: hubs, fleet: fleet, routes: routes || [], d: d, cm: cm, dv: dv, inv: inv };
  }
  var R = function (s) { return s.split(' ').map(function (x) { return x.split('-'); }); };
  M.AIRLINES = [
    A('AV', 'AVA', 'Avianca', 'CO', 1919, 62, ['BOG', 'MDE'], ['Airbus A320', 'Airbus A330', 'Boeing 787'], R('BOG-MIA BOG-JFK BOG-MAD BOG-MEX BOG-LIM BOG-SCL BOG-PTY BOG-MDE'), 62, 64, 66, 55),
    A('ST', 'NSE', 'Satena', 'CO', 1962, 22, ['BOG'], ['Embraer E170', 'ATR 42/72', 'Dash 8'], [], 28, 30, 40, 40),
    A('EF', 'EFY', 'EasyFly', 'CO', 2007, 25, ['BOG', 'BGA'], ['ATR 42/72'], R('BOG-BGA'), 30, 32, 42, 42),
    A('CM', 'CMP', 'Copa Airlines', 'PA', 1947, 60, ['PTY'], ['Boeing 737', 'Embraer E190'], R('PTY-BOG PTY-MIA PTY-GRU PTY-EZE PTY-SCL PTY-LIM PTY-MEX PTY-JFK'), 60, 62, 62, 52),
    A('LA', 'LAN', 'LATAM Airlines', 'CL', 2012, 66, ['SCL', 'GRU', 'LIM', 'BOG'], ['Airbus A320', 'Airbus A350', 'Boeing 787'], R('SCL-LIM SCL-GRU SCL-EZE SCL-MIA SCL-JFK GRU-MIA LIM-MIA'), 66, 68, 68, 54),
    A('AR', 'ARG', 'Aerolíneas Argentinas', 'AR', 1950, 52, ['EZE'], ['Boeing 737', 'Airbus A330'], R('EZE-MAD EZE-MIA EZE-JFK EZE-GRU EZE-SCL'), 50, 52, 50, 48),
    A('G3', 'GLO', 'GOL', 'BR', 2001, 50, ['GRU', 'GIG', 'BSB'], ['Boeing 737'], R('GRU-BSB GRU-GIG GRU-EZE GRU-MIA GIG-BSB'), 48, 50, 52, 50),
    A('AD', 'AZU', 'Azul', 'BR', 2008, 52, ['VCP'], ['Airbus A320', 'Airbus A330', 'Embraer E-Jet', 'ATR 42/72'], R('VCP-FLL VCP-MCO VCP-LIS VCP-GIG VCP-BSB'), 50, 52, 56, 50),
    A('AM', 'AMX', 'Aeroméxico', 'MX', 1934, 56, ['MEX'], ['Boeing 737', 'Boeing 787'], R('MEX-JFK MEX-MAD MEX-BOG MEX-LAX'), 55, 56, 56, 50),
    A('DL', 'DAL', 'Delta Air Lines', 'US', 1925, 82, ['ATL', 'JFK'], ['Airbus A320', 'Airbus A350', 'Boeing 737', 'Boeing 767', 'Boeing 757'], R('ATL-LHR ATL-CDG ATL-MEX ATL-BOG ATL-AMS JFK-LHR'), 82, 84, 80, 40),
    A('UA', 'UAL', 'United Airlines', 'US', 1926, 78, ['EWR', 'ORD', 'SFO'], ['Boeing 737', 'Boeing 787', 'Boeing 777', 'Airbus A320'], R('EWR-LHR ORD-FRA EWR-FRA SFO-HND SFO-SIN ORD-LHR'), 78, 80, 76, 40),
    A('AA', 'AAL', 'American Airlines', 'US', 1930, 76, ['DFW', 'MIA', 'ORD', 'JFK'], ['Airbus A320', 'Boeing 737', 'Boeing 787', 'Boeing 777'], R('DFW-LHR MIA-BOG JFK-LHR DFW-NRT MIA-EZE MIA-GRU'), 76, 78, 74, 40),
    A('AC', 'ACA', 'Air Canada', 'CA', 1937, 72, ['YYZ', 'YVR', 'YUL'], ['Airbus A220', 'Airbus A320', 'Boeing 787', 'Boeing 777'], R('YYZ-LHR YYZ-CDG YVR-HND YYZ-FRA YUL-CDG YYZ-BOG YVR-SYD'), 70, 72, 70, 44),
    A('LH', 'DLH', 'Lufthansa', 'DE', 1953, 80, ['FRA', 'MUC'], ['Airbus A320', 'Airbus A350', 'Boeing 747'], R('FRA-JFK FRA-HND MUC-JFK FRA-SIN FRA-BOG FRA-GRU'), 80, 82, 76, 40),
    A('AF', 'AFR', 'Air France', 'FR', 1933, 74, ['CDG'], ['Airbus A320', 'Airbus A350', 'Boeing 777'], R('CDG-JFK CDG-BOG CDG-HND CDG-GRU CDG-DXB CDG-JNB'), 74, 76, 72, 42),
    A('KL', 'KLM', 'KLM', 'NL', 1919, 76, ['AMS'], ['Boeing 737', 'Boeing 787', 'Airbus A330', 'Embraer E-Jet'], R('AMS-JFK AMS-BOG AMS-SIN AMS-NBO AMS-JNB AMS-GRU'), 76, 78, 74, 42),
    A('BA', 'BAW', 'British Airways', 'GB', 1974, 76, ['LHR'], ['Airbus A320', 'Airbus A350', 'Boeing 777', 'Boeing 787'], R('LHR-JFK LHR-SIN LHR-HKG LHR-JNB LHR-BOG LHR-MIA'), 76, 78, 72, 42),
    A('IB', 'IBE', 'Iberia', 'ES', 1927, 62, ['MAD'], ['Airbus A320', 'Airbus A330', 'Airbus A350'], R('MAD-BOG MAD-EZE MAD-MEX MAD-JFK MAD-GRU MAD-MIA'), 62, 64, 62, 46),
    A('TK', 'THY', 'Turkish Airlines', 'TR', 1933, 70, ['IST'], ['Airbus A320', 'Boeing 737', 'Airbus A330', 'Boeing 777'], R('IST-JFK IST-LHR IST-DXB IST-NRT IST-JNB'), 68, 72, 70, 50),
    A('EK', 'UAE', 'Emirates', 'AE', 1985, 88, ['DXB'], ['Airbus A380', 'Boeing 777'], R('DXB-LHR DXB-JFK DXB-SYD DXB-SIN DXB-BOM DXB-JNB'), 88, 90, 82, 38),
    A('QR', 'QTR', 'Qatar Airways', 'QA', 1993, 90, ['DOH'], ['Airbus A350', 'Boeing 787', 'Boeing 777', 'Airbus A320'], R('DOH-LHR DOH-JFK DOH-SIN DOH-JNB DOH-BKK DOH-DEL'), 88, 90, 80, 38),
    A('SV', 'SVA', 'Saudia', 'SA', 1945, 58, ['RUH', 'JED'], ['Airbus A320', 'Airbus A330', 'Boeing 787', 'Boeing 777'], R('RUH-JED JED-LHR JED-CAI RUH-DXB JED-JFK RUH-CDG'), 56, 58, 58, 50),
    A('ET', 'ETH', 'Ethiopian Airlines', 'ET', 1945, 64, ['ADD'], ['Boeing 737', 'Boeing 787', 'Airbus A350', 'Dash 8'], R('ADD-NBO ADD-DXB ADD-LHR ADD-JNB ADD-CAI ADD-BKK'), 62, 64, 66, 56),
    A('KQ', 'KQA', 'Kenya Airways', 'KE', 1977, 48, ['NBO'], ['Boeing 737', 'Boeing 787', 'Embraer E-Jet'], R('NBO-JNB NBO-LHR NBO-AMS NBO-DXB NBO-ADD'), 46, 48, 50, 52),
    A('MS', 'MSR', 'EgyptAir', 'EG', 1932, 52, ['CAI'], ['Airbus A320', 'Airbus A330', 'Boeing 737', 'Boeing 787'], R('CAI-LHR CAI-JFK CAI-DXB CAI-JED CAI-FRA CAI-NBO'), 50, 52, 50, 50),
    A('AT', 'RAM', 'Royal Air Maroc', 'MA', 1957, 46, ['CMN'], ['Boeing 737', 'Boeing 787'], R('CMN-JFK CMN-MAD CMN-CDG CMN-LHR'), 44, 46, 48, 52),
    A('SA', 'SAA', 'South African Airways', 'ZA', 1934, 38, ['JNB'], ['Airbus A320', 'Airbus A330'], R('JNB-NBO JNB-LHR'), 38, 38, 44, 50),
    A('SQ', 'SIA', 'Singapore Airlines', 'SG', 1972, 92, ['SIN'], ['Airbus A350', 'Boeing 787', 'Boeing 777', 'Airbus A380'], R('SIN-LHR SIN-SYD SIN-HND SIN-JFK SIN-FRA SIN-BKK SIN-HKG'), 92, 92, 84, 36),
    A('CX', 'CPA', 'Cathay Pacific', 'HK', 1946, 78, ['HKG'], ['Airbus A350', 'Airbus A330', 'Boeing 777'], R('HKG-LHR HKG-SYD HKG-JFK HKG-SIN HKG-HND HKG-BKK'), 78, 80, 74, 40),
    A('JL', 'JAL', 'Japan Airlines', 'JP', 1951, 84, ['HND', 'NRT'], ['Boeing 787', 'Airbus A350', 'Boeing 737'], R('HND-JFK HND-LHR HND-SIN HND-BKK HND-CDG'), 84, 84, 78, 38),
    A('NH', 'ANA', 'All Nippon Airways', 'JP', 1952, 82, ['HND', 'NRT'], ['Boeing 787', 'Boeing 777', 'Boeing 737'], R('HND-JFK HND-LHR HND-FRA HND-SIN HND-SYD'), 82, 82, 78, 38),
    A('KE', 'KAL', 'Korean Air', 'KR', 1969, 76, ['ICN'], ['Boeing 787', 'Boeing 777', 'Airbus A330'], R('ICN-JFK ICN-LHR ICN-SYD ICN-HND ICN-SIN ICN-FRA'), 76, 78, 72, 40),
    A('AI', 'AIC', 'Air India', 'IN', 1932, 48, ['DEL', 'BOM'], ['Airbus A320', 'Boeing 777', 'Boeing 787'], R('DEL-LHR DEL-JFK BOM-LHR DEL-SIN DEL-DXB DEL-BKK'), 48, 52, 54, 52),
    A('TG', 'THA', 'Thai Airways', 'TH', 1960, 55, ['BKK'], ['Airbus A350', 'Boeing 787', 'Airbus A320'], R('BKK-LHR BKK-HND BKK-SIN BKK-SYD BKK-FRA'), 54, 55, 56, 50),
    A('QF', 'QFA', 'Qantas', 'AU', 1920, 80, ['SYD', 'MEL'], ['Airbus A320', 'Airbus A330', 'Boeing 787', 'Airbus A380'], R('SYD-SIN SYD-AKL SYD-LAX SYD-HND MEL-SIN SYD-MEL'), 80, 80, 74, 42),
    A('NZ', 'ANZ', 'Air New Zealand', 'NZ', 1940, 70, ['AKL'], ['Airbus A320', 'Boeing 787', 'ATR 42/72'], R('AKL-SYD AKL-LAX AKL-SIN AKL-NRT AKL-MEL'), 68, 70, 68, 46)
  ];
  M.catStr = function (p) { return p >= 70 ? 'Elite' : p >= 50 ? 'Internacional' : p >= 30 ? 'Nacional' : 'Regional'; };
})();