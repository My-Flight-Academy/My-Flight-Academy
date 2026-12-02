// My Flight Academy - lógica de la aplicación
// ---------- Datos (en una app real: /data y /types) ----------
const ICONS={ // Iconos lineales estilo Lucide (viewBox 24, trazo uniforme)
 dash:'<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
 acad:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
 exam:'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
 prog:'<path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>',
 route:'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
 navi:'<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
 met:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
 comm:'<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
 apt:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 car:'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
 lib:'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
 log:'<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
 plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
 dict:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="m8 13 4-7 4 7"/><path d="M9.1 11h5.7"/>',
 pclose:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>',
  popen:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'
};


const ic=k=>`<svg class="ic" viewBox="0 0 24 24">${ICONS[k]}</svg>`;
const NAV_ZONES={ // Menú lateral por zona: [categoría, [[vista, texto, icono], ...]]
 home:[['PRINCIPAL',[['home','Inicio','dash']]],['CUENTA',[['auth','Mi cuenta','user']]]],
 acad:[
  ['PRINCIPAL',[['dash','Dashboard','dash'],['home','Inicio','plane']]],
  ['FORMACIÓN',[['acad','Academia','acad'],['exam','Exámenes','exam'],['prog','Mi progreso','prog'],['route','Mi ruta','route']]],
  ['OPERACIONES',[['navi','Navegación','navi'],['met','Meteorología','met'],['comm','Comunicaciones','comm']]],
  ['AEROPUERTOS Y CARTAS',[['apt','Aeropuertos','apt'],['car','Cartas','car']]],
  ['REFERENCIA',[['lib','Biblioteca','lib'],['dict','Diccionario','dict']]],
  ['CUENTA',[['auth','Mi cuenta','user']]]],
 sim:[
  ['PRINCIPAL',[['dash','Dashboard','dash'],['home','Inicio','plane']]],
  ['SIMULADORES',[['sim','Guías de aeronaves','plane'],['conector','Conectar MSFS 2024','plane'],['log','Diario de vuelo','log'],['flights','Vuelos en la nube','plane'],['rank','Rankings','trophy']]],
  ['CUENTA',[['auth','Mi cuenta','user'],['profile','Perfil de piloto','user']]]]
};
// Zona a la que pertenece cada vista ('auth', 'dash' y 'home' no cambian de zona)
const ZONE_OF={acad:'acad',lesson:'acad',exam:'acad',prog:'acad',route:'acad',navi:'acad',met:'acad',comm:'acad',apt:'acad',car:'acad',lib:'acad',dict:'acad',flights:'sim',rank:'sim',sim:'sim',log:'sim',profile:'sim',conector:'sim'};

const PHASES=[
 {id:1,n:'Fundamentos de aviación',t:['Partes del avión','Controles de vuelo','Pitch, Roll y Yaw','Flaps y Trim','Cuatro fuerzas del vuelo']},
 {id:2,n:'Operaciones básicas',t:['Preflight inspection','Checklists','Taxi y Takeoff','Climb, Cruise, Descent','Approach y Landing']},
 {id:3,n:'Navegación',t:['Heading, Track, Bearing','VOR, NDB, GPS','Waypoints y Fixes','Flight planning']},
 {id:4,n:'Meteorología',t:['Presión, QNH, QFE','Viento y visibilidad','METAR y TAF']},
 {id:5,n:'Comunicaciones',t:['Phraseology','ATIS, Ground, Tower','Readback y emergencias']},
 {id:6,n:'Instrumentos',t:['Instrumentos "six pack"','PFD y MFD/ND']},
 {id:7,n:'IFR',t:['Fundamentos IFR','ILS y aproximaciones','Holding y missed approach']},
 {id:8,n:'Aviación comercial',t:['FMC/MCDU y Autopilot','SOP y cockpit procedures']}
];
const LESSONS={}; // Las lecciones viven en js/lessons/ (una carpeta por fase, un archivo por lección)
// Exámenes por fase: EXAMS[idFase]=[preguntas]. Cada fase registra el suyo en js/lessons/faseN-.../examen.js
const EXAMS={};
const DICT=[['Takeoff','Despegue','Fase en que el avión acelera y se separa del suelo.','"Cleared for takeoff."'],['Landing','Aterrizaje','Fase final en que el avión toca la pista.','"Landing gear down."'],['Runway','Pista','Superficie preparada para despegue y aterrizaje.','"Runway 35 in use."'],['Taxiway','Calle de rodaje','Vía que conecta pistas y plataformas.','"Taxi via Alpha."'],['Heading','Rumbo','Dirección hacia la que apunta el morro, respecto al norte.','"Fly heading 270."'],['Altitude','Altitud','Altura sobre el nivel medio del mar.','"Maintain 5000 feet."'],['Climb','Ascenso','Ganar altitud.','"Climb and maintain FL080."'],['Descent','Descenso','Perder altitud.','"Descend to 3000."'],['Approach','Aproximación','Fase de acercamiento a la pista.','"Cleared ILS approach."'],['Clearance','Autorización','Permiso del ATC para realizar una acción.','"Clearance received."'],['Wind','Viento','Movimiento del aire.','"Wind 270 at 10 knots."'],['Crosswind','Viento cruzado','Viento que sopla de lado respecto a la pista.','"Crosswind from the right."']];

// ---------- Estado + almacenamiento seguro ----------
const def={done:{},exams:[],logs:[],chk:{},mins:0,apt:{},custom:[]};
let S=JSON.parse(JSON.stringify(def));
try{const r=localStorage.getItem('fa_state');if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem('fa_state',JSON.stringify(S))}catch(e){}};
// ---------- Bitácora: datos compartidos (Diario de vuelo, Dashboard y Actividad reciente) ----------
(function(){if(!Array.isArray(S.logs))S.logs=[];let ch=false;
 const ok=S.logs.filter(l=>l&&typeof l==='object'&&!Array.isArray(l));if(ok.length!==S.logs.length){S.logs=ok;ch=true}
 S.logs.forEach((l,i)=>{if(!l.id){l.id='v'+(Date.now()+i).toString(36)+Math.random().toString(36).slice(2,6);ch=true}
  const d=Math.max(0,Math.round(+l.dur)||0);if(l.dur!==d){l.dur=d;ch=true}
  if(typeof l.d!=='string'){l.d=String(l.d||'');ch=true}
  ['dep','arr'].forEach(k=>{const u=String(l[k]==null?'':l[k]).toUpperCase();if(l[k]!==u){l[k]=u;ch=true}})});
 if(ch)save()})();
const lgMin=l=>Math.max(0,Math.round(+l.dur)||0);
const lgSorted=()=>S.logs.map((l,i)=>[l,i]).sort((a,b)=>a[0].d<b[0].d?1:a[0].d>b[0].d?-1:((b[0].ts||0)-(a[0].ts||0))||b[1]-a[1]).map(x=>x[0]);
const lgSimMin=()=>S.logs.filter(l=>l.kind==='SIMULADOR').reduce((a,l)=>a+lgMin(l),0);
const lgDate=iso=>{const m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+' '+MES[+m[2]-1]+' '+m[1]:'—'};
const $=s=>document.querySelector(s);
const pct=(a,b)=>b?Math.round(100*a/b):0;
const key=(p,t)=>p+'|'+t;
const phasePct=p=>pct(p.t.filter(t=>S.done[key(p.id,t)]).length,p.t.length);
// ===== Ruta de formación: reglas centrales (las usan Mi ruta, el Dashboard y Mi progreso) =====
// Una lección está «desarrollada» si tiene contenido (LESSONS). Según eso, una fase es:
//   ready   -> todas sus lecciones están desarrolladas: forma parte de la ruta y del progreso general
//   partial -> solo algunas lo están: «en desarrollo», no cuenta en el progreso general
//   soon    -> ninguna lo está: «próximamente»
// Fase completada = todas sus lecciones completadas + su examen realizado (si tiene examen).
// Si se define EXAM_RULES[fase].pass (porcentaje mínimo), el examen además debe aprobarse.
// Mientras no exista ese criterio, un examen solo puede figurar como «Realizado», nunca como «Aprobado».
const EXAM_RULES={}; // ej.: {1:{pass:70}}
const PHASE_INFO={1:{d:'Comprende la estructura de la aeronave, los controles que permiten maniobrarla y los principios físicos que explican el vuelo.'}};
const lessonStarted=(pid,t)=>(S.act||[]).some(a=>a.k===key(pid,t)&&a.ty==='start');
const lessonStatus=(pid,t)=>S.done[key(pid,t)]?'done':lessonStarted(pid,t)?'doing':'open';
const phaseState=p=>{const n=p.t.filter(t=>LESSONS[t]).length;return n===0?'soon':n===p.t.length?'ready':'partial'};
const readyPhases=()=>PHASES.filter(p=>phaseState(p)==='ready');
const phaseDoneN=p=>p.t.filter(t=>S.done[key(p.id,t)]).length;
function examStatus(ph){const rule=EXAM_RULES[ph]&&EXAM_RULES[ph].pass,r=S.exams.filter(e=>e.ph===ph);if(!r.length)return 'pending';if(rule==null)return 'done';return r.some(e=>pct(e.s,e.n)>=rule)?'passed':'done'}
function phaseComplete(p){if(phaseState(p)!=='ready'||phaseDoneN(p)<p.t.length)return false;if(!EXAMS[p.id])return true;const rule=EXAM_RULES[p.id]&&EXAM_RULES[p.id].pass,st=examStatus(p.id);return rule==null?st!=='pending':st==='passed'}
function routeStats(){const R=readyPhases(),n=R.reduce((a,p)=>a+p.t.length,0),d=R.reduce((a,p)=>a+phaseDoneN(p),0);return{phases:R.length,phasesDone:R.filter(phaseComplete).length,lessons:n,done:d,pct:pct(d,n)}}
function nextStep(){for(const p of readyPhases()){const i=p.t.findIndex(t=>!S.done[key(p.id,t)]);if(i>=0)return{type:'lesson',p,i,t:p.t[i],started:lessonStarted(p.id,p.t[i])};if(EXAMS[p.id]&&!phaseComplete(p))return{type:'exam',p,retry:examStatus(p.id)==='done'}}return{type:'end'}}
const availList=()=>topicList().filter(x=>phaseState(x.p)==='ready');
const total=()=>routeStats().pct;
const allDone=()=>Object.keys(S.done).filter(k=>S.done[k]).length;

// ---------- Vistas ----------
let zone=(()=>{try{const z=localStorage.getItem('fa_zone');return z==='acad'||z==='sim'?z:null}catch(e){return null}})();
let view=zone?'dash':'home',lesson=null,examState=null; // zona recordada en 'fa_zone'; sin zona guardada se muestra el inicio
const V={
dash(){return zone==='sim'?V.dashSim():V.dashAcad()},
home(){const chev='<svg class="ic" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
 c=(z,cap,ti,d,it,b,img,i)=>`<div class="card hero zc"><img class="zc-bg" src="images/inicio/${img}" alt="" loading="lazy" decoding="async"><div class="cap">${cap}</div><h2 class="dh-title">${ti}</h2><p class="dh-desc">${d}</p><ul class="zc-l">${it.map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn" onclick="switchZone('${z}')">${ic(i)}${b}${chev}</button></div>`,
 zb=(z,t,i)=>`<button class="${zone===z?'on':''}" onclick="switchZone('${z}')">${ic(i)}<span>${t}</span></button>`;
 return `<div class="zh-top"><div class="zh-brand">${ic('plane')}<span>MY FLIGHT ACADEMY</span></div><div class="zh-r"><div class="zh-sw" role="group" aria-label="Zona de la aplicación">${zb('acad','Académico','acad')}${zb('sim','Simuladores','plane')}</div><button class="zh-av" aria-label="Mi cuenta" onclick="go('auth')">${ic('user')}</button></div></div>
 <div class="dash"><h1>${hello()}, ${esc(S.name||'piloto')}.</h1><p class="sub">Elige una zona para empezar. Puedes cambiar de zona en cualquier momento.</p><div class="zhome">`+
  c('acad','FORMACIÓN AERONÁUTICA','Académico','Cursos, teoría de vuelo, navegación, meteorología, comunicaciones, evaluaciones y progreso académico.',['Academia: ocho fases','Exámenes y progreso','Biblioteca y diccionario aeronáutico'],'Entrar a Académico','academico.jpg','acad')+
  c('sim','PRÁCTICA VIRTUAL','Simuladores','Guías y checklists para MSFS 2024, diario de vuelo, vuelos en la nube, horas y rankings.',['Guías de aeronaves','Diario de vuelo y vuelos del conector','Estadísticas y rankings'],'Entrar a Simuladores','cabina.jpg','plane')+
  `</div><figure class="zh-pilot"><img src="images/inicio/inicio.jpg" alt="Piloto de My Flight Academy: «La aviación no es solo un destino, es un camino de aprendizaje constante»" loading="lazy" decoding="async"></figure></div>`},
conector(){const P=t=>`<pre class="mono" style="background:var(--pnl2);border:1px solid var(--ln);border-radius:6px;padding:10px 12px;overflow:auto;margin:8px 0;font-size:13px">${t}</pre>`,
 CP=(l,id,v)=>`<div style="margin:10px 0 0"><div class="cap">${l}</div><div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><code id="${id}" class="mono" style="flex:1;min-width:0;overflow:auto;white-space:nowrap;background:var(--pnl2);border:1px solid var(--ln);border-radius:6px;padding:8px 10px;font-size:13px">${v?esc(v):'(no configurado en js/config.js)'}</code><button class="btn g" ${v?'':'disabled'} onclick="copyTxt('${id}',this)">Copiar</button></div></div>`,
 S_=(n,t,b)=>`<div class="card" style="margin-bottom:14px"><div class="row" style="gap:12px;align-items:center"><div class="nx-num mono">${n}</div><h3 style="margin:0">${t}</h3></div><div style="margin-top:10px;color:var(--tx);font-size:14.5px;line-height:1.55">${b}</div></div>`;
 return `<h1>Conectar MSFS 2024</h1><p class="sub">Para que tus vuelos de MSFS 2024 aparezcan solos en "Vuelos en la nube". Se hace una sola vez; después solo abres el conector cuando vayas a volar.</p>
 ${typeof connPanel==='function'?connPanel():''}
 <details class="card" style="margin:0 0 14px"><summary style="cursor:pointer;font-weight:600">Instalación manual (compilar desde el código, solo desarrolladores)</summary>
 <div class="note" style="margin:12px 0"><b>Estado:</b> es la ruta para compilar el conector desde el código fuente. Para usarlo basta con el paquete instalado desde el panel de arriba.</div>
 ${S_(1,'Antes de empezar','<ul style="margin:0;padding-left:18px"><li>Un PC con <b>Windows 10/11 (64 bits)</b> y MSFS 2024 instalado.</li><li>Una cuenta creada en esta página (<b>Mi cuenta</b>). Usarás el mismo correo y contraseña en el conector.</li><li>La carpeta <span class="mono">connector</span> del proyecto My Flight Academy en ese PC.</li><li>Quien administra el proyecto debe haber aplicado la migración <span class="mono">003_connector_flights.sql</span> en Supabase (primero en el proyecto de pruebas).</li></ul>')}
 ${S_(2,'Instalar .NET 8 SDK','Descarga el <b>SDK de .NET 8</b> (x64) desde <span class="mono">dotnet.microsoft.com/download/dotnet/8.0</span> e instálalo. Comprueba abriendo una terminal (<span class="mono">cmd</span> o PowerShell):'+P('dotnet --version')+'Debe empezar por <span class="mono">8.</span>')}
 ${S_(3,'Instalar el SDK de MSFS 2024','Es el que aporta SimConnect, la pieza que deja leer el simulador. Instálalo desde el propio MSFS 2024: activa el <b>modo desarrollador</b> y usa la opción <b>SDK Installer</b> del menú de ayuda. Usa el SDK de <b>2024</b>, no el de 2020. Después comprueba en una terminal nueva:'+P('echo %MSFS2024_SDK%')+'Debe mostrar una ruta (por ejemplo <span class="mono">C:\\MSFS 2024 SDK</span>). Si sale vacío, cierra y vuelve a abrir la terminal; si sigue vacío, el SDK no quedó instalado.')}
 ${S_(4,'Compilar el conector','En la terminal, entra en la carpeta del conector y compila:'+P('cd connector\\MfaConnector\ndotnet build -c Release\nbin\\Release\\net8.0\\MfaConnector.exe status')+'La última línea del resultado debe decir <b>"compilado CON SDK de MSFS 2024"</b>. Si dice "SIN SDK", el paso 3 no se completó. Si tu SDK está en otra ruta: <span class="mono">dotnet build -c Release -p:MsfsSdkRoot="D:\\MSFS 2024 SDK"</span>.')}
 ${S_(5,'Iniciar sesión (una sola vez)',P('bin\\Release\\net8.0\\MfaConnector.exe login')+'Te pedirá estos datos. Los dos primeros los da esta página; cópialos con el botón y pégalos en la terminal:'+CP('URL del proyecto Supabase','cp_url',window.SUPABASE_URL)+CP('Clave pública (anon / publishable)','cp_key',window.SUPABASE_ANON_KEY)+'<p style="margin:8px 0 0">Después escribe el <b>correo y la contraseña</b> de tu cuenta de esta página.</p><p style="margin:8px 0 0;color:var(--mu)">La clave pública es segura de compartir. Nunca pegues una clave <span class="mono">service_role</span> o <span class="mono">sb_secret_</span>: el conector la rechaza. La contraseña no se guarda; solo una sesión cifrada para tu usuario de Windows.</p>')}
 ${S_(6,'Volar',P('bin\\Release\\net8.0\\MfaConnector.exe run')+'Deja esa ventana <b>abierta mientras vuelas</b> (puedes abrirla antes o después de iniciar MSFS 2024). Verás "Conectado a…" cuando detecte el simulador. Luego:<ol style="margin:6px 0 0;padding-left:18px"><li>Carga un avión en pista y <b>despega</b> (sobre 30 kt): verás "Despegue detectado".</li><li>Vuela y <b>aterriza</b>: "Toque de pista detectado".</li><li>Frena por debajo de 30 kt y <b>espera 20 segundos</b>: "Vuelo completado" y "Vuelo sincronizado".</li></ol><p style="margin:8px 0 0;color:var(--mu)">Un vuelo debe durar al menos 1 minuto. Para cerrar el conector pulsa Ctrl+C. Si no tienes Internet, el vuelo queda guardado en tu PC y se envía la próxima vez que ejecutes <span class="mono">run</span>.</p>')}
 ${S_(7,'Verlo en la página','Entra a <b>Vuelos en la nube</b> y pulsa recargar. El vuelo aparece como <b>sin verificar</b>: la verificación la hace el sistema, no el conector ni tú. Sin verificar no cuenta en los rankings.')}
 </details>
 <h2>Qué no se puede detectar</h2><div class="note" style="margin-top:0">El <b>aeropuerto alternativo</b> nunca se detecta. Salida y llegada solo se rellenan si despegas y aterrizas a menos de 5 millas de un aeropuerto; si no, quedan vacías. La velocidad vertical de aterrizaje queda vacía cuando el avión no actualiza ese dato. La duración incluye las pausas. Los vuelos que empiezan ya en el aire no se registran.</div>
 <h2>Si algo falla</h2><div class="card" style="font-size:14.5px;line-height:1.55"><ul style="margin:0;padding-left:18px"><li><b>"compilado SIN SDK"</b>: falta el SDK de MSFS 2024 (paso 3).</li><li><b>No dice "Conectado"</b>: confirma que MSFS 2024 está abierto y que <span class="mono">SimConnect.dll</span> está junto a <span class="mono">MfaConnector.exe</span>.</li><li><b>"Envío en pausa"</b>: tu sesión expiró; repite el paso 5.</li><li><b>El vuelo no aparece</b>: <span class="mono">MfaConnector.exe status</span> muestra cuántos vuelos hay en cola y cuántos fueron rechazados.</li></ul></div>`},
dashSim(){const lg=lgSorted()[0],sim=lgSimMin(),fs=typeof flStats==='function'?flStats():{auth:false},cl=fs.loaded?fs:null,
  hm=m=>`<div class="big">${Math.floor(m/60)}<span class="dh-u"> h </span>${String(m%60).padStart(2,'0')}<span class="dh-u"> min</span></div>`,
  nL=k=>S.logs.filter(l=>l.kind===k).length,
  st=[['log','ÚLTIMO VUELO',`<div class="big dh-flt">${lg?esc(lg.dep)+' → '+esc(lg.arr):'—'}</div>`,lg?`${lgDate(lg.d)} · ${esc(lg.ac)}`:'Aún no hay vuelos registrados.'],
   ['log','HORAS EN SIMULADOR',hm(sim),S.logs.some(l=>l.kind==='SIMULADOR')?'Suma de la duración de tus vuelos de simulador.':'Sin vuelos de simulador registrados.'],
   ['flights','VUELOS EN LA NUBE',`<div class="big">${cl?cl.total:'—'}</div>`,!fs.auth?'Inicia sesión para ver los vuelos del conector.':cl?`${cl.pending} en revisión · ${cl.verified} verificados`:fs.err?'No se pudieron cargar.':'Cargando…'],
   ['rank','HORAS VERIFICADAS',cl?hm(Math.round(cl.vsec/60)):`<div class="big">—</div>`,'Solo estas horas cuentan en los rankings.']];
  return `<div class="dash"><h1>${hello()}, ${esc(S.name||'piloto')}.</h1><p class="sub">Tu actividad en simuladores.</p>
  <div class="card hero dh"><div class="cap">PRÁCTICA VIRTUAL</div><h2 class="dh-title" style="margin-top:12px">Microsoft Flight Simulator 2024</h2><p class="dh-desc">Practica con guías y checklists por aeronave, registra tus vuelos y sigue tus horas y tu rendimiento.</p><div class="row"><button class="btn" onclick="go('sim')">Guías de aeronaves</button><button class="btn g" onclick="go('log')">Diario de vuelo</button><button class="btn g" onclick="go('conector')">Conectar MSFS 2024</button></div></div>
  <h2>Estado</h2><div class="stats4">${st.map(x=>`<button class="card stat" onclick="go('${x[0]}')"><div class="cap">${x[1]}</div>${x[2]}<div class="stat-sub">${x[3]}</div></button>`).join('')}</div>
  <h2>Rendimiento</h2><div class="stats4"><div class="card stat"><div class="cap">ATERRIZAJE MEDIO</div><div class="big">${cl&&cl.avgVs!=null?cl.avgVs+'<span class="dh-u"> fpm</span>':'—'}</div><div class="stat-sub">${cl&&cl.avgVs!=null?'Promedio de |velocidad vertical| en el toque (vuelos en la nube).':'Sin datos de aterrizaje en la nube.'}</div></div>
   <div class="card stat"><div class="cap">DIARIO DE VUELO</div><div class="big">${S.logs.length}</div><div class="stat-sub">${nL('SIMULADOR')} simulador · ${nL('VUELO REAL')} vuelo real</div></div></div>
  <div class="dcols"><div><h2>Actividad reciente</h2>${dashAct(true)}</div><div></div></div></div>`},
dashAcad(){seedApt();const t=total(),L=availList(),cur=L.find(x=>!x.done),nxt=cur,n=L.filter(x=>x.done).length,
  ex=S.exams[S.exams.length-1],fd=PHASES.filter(p=>p.t.every(q=>S.done[key(p.id,q)])).length,ep=PHASES.filter(p=>examStatus(p.id)==='passed').length;
  const st=[['prog','LECCIONES COMPLETADAS',`<div class="big">${n}</div>`,n?`De ${L.length} lecciones disponibles.`:'Tu formación está comenzando.'],
   ['exam','ÚLTIMO EXAMEN',`<div class="big">${ex?ex.s+'/'+ex.n:'—'}</div>`,ex?`${esc(examLabel(ex))}${examIso(ex)?' · '+fmtD(examIso(ex)):''}`:'Sin exámenes realizados.'],
   ['acad','FASES COMPLETADAS',`<div class="big">${fd}<span class="dh-u"> de ${PHASES.length}</span></div>`,fd?'Fases con todos sus temas estudiados.':'Aún no has completado ninguna fase.'],
   ['exam','EXÁMENES APROBADOS',`<div class="big">${ep}</div>`,ep?'Fases con examen aprobado.':'Sin exámenes aprobados todavía.']];
  return `<div class="dash"><h1>${hello()}, ${esc(S.name||'piloto')}.</h1><p class="sub">Tu objetivo: convertirte en piloto. <button class="btn g" style="padding:3px 10px;font-size:12px;margin-left:6px" onclick="welcome(true)">Cambiar nombre</button></p>
  ${dashHero(t,cur)}
  <h2>Estado</h2><div class="stats4">${st.map(x=>`<button class="card stat" onclick="go('${x[0]}')"><div class="cap">${x[1]}</div>${x[2]}<div class="stat-sub">${x[3]}</div></button>`).join('')}</div>
  <div class="dcols"><div><h2>Próximo entrenamiento</h2>${dashNext(nxt,cur)}</div><div><h2>Actividad reciente</h2>${dashAct()}</div></div>
  <h2>Referencia</h2>${dashRef()}</div>`},
 acad(){if(lesson)return V.lesson();return `<h1>Academia</h1><p class="sub">Ocho fases, de los fundamentos a la aviación comercial.</p>`+PHASES.map(p=>`<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><h3>Fase ${p.id} — ${p.n}</h3><span class="mono" style="color:var(--am)">${phasePct(p)}%</span></div><div class="bar"><i style="width:${phasePct(p)}%"></i></div>`+p.t.map(t=>`<button class="opt" onclick="openL(${p.id},'${t.replace(/'/g,"\\'")}')"><span class="row" style="justify-content:space-between"><span>${t}</span><span class="tag ${S.done[key(p.id,t)]?'real':''}">${S.done[key(p.id,t)]?'COMPLETADA':LESSONS[t]?'DISPONIBLE':'PRÓXIMAMENTE'}</span></span></button>`).join('')+`</div>`).join('')},
lesson(){lessonQ={n:0,ok:0};const L=LESSONS[lesson.t],k=key(lesson.p,lesson.t);
 if(!L)return `<button class="btn g" onclick="lesson=null;render()">Volver</button><h1 style="margin-top:14px">${lesson.t}</h1><div class="card">Esta lección se incluirá en una próxima versión. Puedes marcarla como completada si ya dominas el tema.</div><p><button class="btn" onclick="toggle('${k}')">${S.done[k]?'Desmarcar':'Marcar como completada'}</button></p>`;
 return `<button class="btn g" onclick="lesson=null;render()">Volver</button><h1 style="margin-top:14px">${lesson.t}</h1><div class="row"><span class="tag">${L.lvl}</span><span class="tag">${L.min} MIN</span></div>
 <div class="card" style="margin-top:14px"><div class="lesson-body">${L.body}</div>${L.svg===false?'':planeSVG()}</div><h2>Preguntas rápidas</h2><div id="qz">`+L.q.map((q,i)=>qHTML(q,'L'+i)).join('')+`</div>
 <div class="card" style="margin-top:14px"><div id="qs" class="cap">Respondidas 0/${L.q.length} · Correctas 0</div><div id="qm" class="fb" hidden></div>
 <div class="row" style="margin-top:10px"><button id="bc" class="btn" ${S.done[k]?'':'disabled'} onclick="toggle('${k}')">${S.done[k]?'Desmarcar':'Marcar como completada'}</button><button id="br" class="btn g" hidden onclick="retryQ()">Volver a intentar</button></div>
 ${S.done[k]?'':'<div style="color:var(--mu);font-size:13px;margin-top:8px">Para completar la lección, todas las preguntas deben estar correctas.</div>'}</div>`},
exam(){
 if(!examState){
  const av=PHASES.filter(p=>EXAMS[p.id]&&EXAMS[p.id].length),hist=S.exams.slice().reverse();
  return `<h1>Exámenes</h1><p class="sub">Cada fase tiene su propio examen, que evalúa todos los temas de esa fase. Los resultados quedan guardados en tu historial.</p>`+
  (av.length?av.map(p=>{const q=EXAMS[p.id],ok=p.t.filter(t=>S.done[key(p.id,t)]).length,l=lastExam(p.id);
   return `<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between"><h3>Examen de la Fase ${p.id} — ${esc(p.n)}</h3><span class="tag">FASE ${p.id}</span></div>
   <p style="color:var(--mu);margin:8px 0 6px">${q.length} preguntas · evalúa ${p.t.length} temas: ${p.t.map(esc).join(', ')}.</p>
   <p style="color:var(--mu);margin:0 0 12px">Lecciones de la fase completadas: <span class="mono">${ok} de ${p.t.length}</span> · ${l?`Último resultado: <span class="mono">${l.s}/${l.n}</span> (${pct(l.s,l.n)}%), ${fmtD(examIso(l))}`:'Aún sin resultados.'}</p>
   <button class="btn" onclick="startExam(${p.id})">Iniciar examen</button></div>`}).join(''):`<div class="card">Todavía no hay exámenes disponibles.</div>`)+
  `<div class="note">Los exámenes de las demás fases estarán disponibles cuando se publiquen sus lecciones.</div>`+
  (hist.length?`<h2>Historial</h2><div class="card tl">`+hist.map(e=>`<div><span class="mono">${esc(e.d||fmtD(examIso(e)))}</span><span>${esc(examLabel(e))} — <span class="mono">${e.s}/${e.n}</span> · ${pct(e.s,e.n)}%</span></div>`).join('')+`</div><p><button class="btn g" onclick="delExams()">Borrar historial de exámenes</button></p>`:'');
 }
 const e=examState,Q=examQ();
 if(e.i>=Q.length)return `<h1>Resultado</h1><p class="sub">${esc(examLabel({ph:e.ph}))}</p><div class="card"><div class="big">${e.s}/${Q.length} — ${pct(e.s,Q.length)}%</div><p>Correctas: ${e.s} · Incorrectas: ${Q.length-e.s}</p>${e.miss.length?`<h3>Temas que necesitan repaso</h3><p>${[...new Set(e.miss)].map(esc).join(', ')}</p>`:'<p>Sin temas pendientes de repaso.</p>'}<button class="btn" onclick="examState=null;render()">Cerrar</button></div>`;
 return `<h1>Pregunta ${e.i+1} de ${Q.length}</h1><p class="sub">${esc(examLabel({ph:e.ph}))}</p><div class="bar"><i style="width:${pct(e.i,Q.length)}%"></i></div>`+qHTML(Q[e.i],'E',true)},
 prog(){const mean=S.exams.length?Math.round(S.exams.reduce((a,e)=>a+pct(e.s,e.n),0)/S.exams.length):0;
 return `<h1>Mi progreso</h1><p class="sub">Tu avance real, sin adornos.</p><div class="grid"><div class="card"><div class="cap">PROGRESO GENERAL</div><div class="big">${total()}%</div></div><div class="card"><div class="cap">EXÁMENES REALIZADOS</div><div class="big">${S.exams.length}</div></div><div class="card"><div class="cap">PROMEDIO</div><div class="big">${mean}%</div></div></div><h2>Por fase</h2><div class="card">`+PHASES.map(p=>`<div class="row" style="justify-content:space-between"><span>Fase ${p.id} — ${p.n}</span><span class="mono">${phasePct(p)}%</span></div><div class="bar"><i style="width:${phasePct(p)}%"></i></div>`).join('')+`</div>`},
navi(){const T=[['Heading','Rumbo','Dirección del morro respecto al norte magnético.'],['Track','Derrota','Trayectoria real del avión sobre el terreno, resultado del heading más el efecto del viento.'],['Course','Rumbo deseado','Línea que se pretende volar entre dos puntos; equivale a la derrota planificada.'],['Bearing','Marcación','Dirección angular de un punto o radioayuda respecto al avión o al norte.'],['Ground speed (GS)','Velocidad respecto al suelo','TAS vectorialmente sumada al viento: puede ser mayor o menor que la TAS.'],['Wind correction angle (WCA)','Ángulo de corrección por viento','Grados que el piloto aparta el morro del course para que la derrota real coincida con él.']];
 const f=(i,l,v,m)=>`<div><label>${l}</label><input id="w_${i}" type="number" value="${v}" min="${m}" oninput="calcW()"></div>`;
 const EXP=`
<h2>Cómo funciona la corrección por viento</h2>
<div class="wex-wrap">

 <div class="wex-block">
  <h3 class="wex-h">El problema fundamental</h3>
  <p>El avión se mueve en dos medios simultáneamente: la <strong>masa de aire</strong> (en la que el motor lo empuja) y el <strong>suelo</strong> (el destino que se quiere alcanzar). El viento desplaza esa masa de aire respecto al suelo, de modo que un avión que apunta exactamente al destino <em>no llegará a él</em> si sopla viento lateral. Para compensar, el piloto gira el morro hacia el lado de donde viene el viento: eso es el <strong>Wind Correction Angle (WCA)</strong>.</p>
 </div>

 <div class="wex-block">
  <h3 class="wex-h">Los cinco vectores clave</h3>
  <div class="wex-table-wrap"><table class="wex-tbl">
   <thead><tr><th>Término</th><th>Qué representa</th><th>Unidades</th></tr></thead>
   <tbody>
    <tr><td class="mono" style="color:var(--am)">Course (C)</td><td>Dirección de la línea que une el punto de salida con el destino, medida desde el norte magnético en sentido horario.</td><td>Grados (°)</td></tr>
    <tr><td class="mono" style="color:var(--am)">TAS</td><td>True Air Speed. Velocidad del avión respecto a la masa de aire, corregida por altitud y temperatura. Es la magnitud del vector de aire.</td><td>Nudos (kt)</td></tr>
    <tr><td class="mono" style="color:var(--am)">Viento desde (WD)</td><td>Dirección <em>de la que procede</em> el viento, medida desde el norte. Un viento «del 270» viene del oeste. Convención OACI/METAR.</td><td>Grados (°)</td></tr>
    <tr><td class="mono" style="color:var(--am)">Viento (WS)</td><td>Velocidad del viento respecto al suelo. Es la magnitud del vector de viento.</td><td>Nudos (kt)</td></tr>
    <tr><td class="mono" style="color:var(--bl)">Heading (HD)</td><td>Dirección del morro que resulta de sumarle el WCA al course. Lo que el piloto pone en el DI o HSI.</td><td>Grados (°)</td></tr>
   </tbody>
  </table></div>
 </div>

 <div class="wex-block">
  <h3 class="wex-h">La geometría vectorial</h3>
  <p>En navegación estimada se trabaja con tres vectores que forman un triángulo cerrado:</p>
  <div class="wex-vectors">
   <div class="wex-vec" style="border-color:var(--am)"><span class="wex-vec-ic" style="background:var(--am)">A</span><div><strong>Vector de aire (TAS)</strong><br><span style="color:var(--mu)">Sale del origen en la dirección del heading. Su magnitud es la TAS. Representa lo que el motor aporta.</span></div></div>
   <div class="wex-vec" style="border-color:var(--mu)"><span class="wex-vec-ic" style="background:var(--mu)">V</span><div><strong>Vector de viento</strong><br><span style="color:var(--mu)">Se suma al vector de aire. Su dirección es <em>hacia donde va</em> el viento (opuesta a «viento desde»). Su magnitud es la WS.</span></div></div>
   <div class="wex-vec" style="border-color:var(--bl)"><span class="wex-vec-ic" style="background:var(--bl)">R</span><div><strong>Vector resultante (Track + GS)</strong><br><span style="color:var(--mu)">La suma de los anteriores. Su dirección es la derrota real (track) y su magnitud es la ground speed. Para navegar con éxito, esta resultante debe apuntar exactamente al course.</span></div></div>
  </div>
  <p style="margin-top:12px">La condición de éxito es: <span class="wex-formula">Track = Course</span>. El piloto elige el heading (gira el vector de aire) hasta que esa igualdad se cumpla.</p>
 </div>

 <div class="wex-block">
  <h3 class="wex-h">La fórmula paso a paso</h3>
  <p>Esta herramienta aplica la fórmula trigonométrica exacta (no la regla del 1-in-60 ni la aproximación de seno):</p>
  <div class="wex-steps">
   <div class="wex-step"><div class="wex-step-n">1</div><div><strong>Ángulo relativo del viento</strong><br>Se calcula el ángulo entre el course y la dirección del viento: <span class="wex-formula">α = WD − C</span>. Si α es positivo el viento viene de la derecha; si es negativo, de la izquierda.</div></div>
   <div class="wex-step"><div class="wex-step-n">2</div><div><strong>Seno del WCA</strong><br><span class="wex-formula">sin(WCA) = (WS / TAS) × sin(α)</span><br>La razón WS/TAS es la «fracción de viento»: cuanto mayor, mayor la corrección necesaria. Si ese cociente supera 1, el viento es tan fuerte que ningún heading puede mantener el course.</div></div>
   <div class="wex-step"><div class="wex-step-n">3</div><div><strong>Wind Correction Angle</strong><br><span class="wex-formula">WCA = arcsin(sin(WCA))</span><br>Positivo = corregir a la derecha (D); negativo = a la izquierda (I). Es lo que aparece en la calculadora.</div></div>
   <div class="wex-step"><div class="wex-step-n">4</div><div><strong>Heading</strong><br><span class="wex-formula">HD = (C + WCA) mod 360°</span><br>Es el rumbo que el piloto pone en el DI. Si WCA es positivo, el heading es mayor que el course (morro a la derecha del destino).</div></div>
   <div class="wex-step"><div class="wex-step-n">5</div><div><strong>Ground speed</strong><br><span class="wex-formula">GS = TAS × cos(WCA) − WS × cos(α)</span><br>El primer término es la componente de la TAS en la dirección del course; el segundo, la componente del viento en esa misma dirección (positiva = viento de frente, resta; negativa = de cola, suma).</div></div>
   <div class="wex-step"><div class="wex-step-n">6</div><div><strong>ETE (Estimated Time Enroute)</strong><br><span class="wex-formula">ETE = Distancia / GS × 60</span><br>Solo cuando se introduce una distancia. Da los minutos de vuelo esperados bajo viento constante.</div></div>
  </div>
 </div>

 <div class="wex-block">
  <h3 class="wex-h">Componentes de viento: frente/cola y cruzado</h3>
  <p>El vector de viento se descompone en dos componentes respecto a la trayectoria:</p>
  <div class="wex-comp">
   <div class="wex-comp-item"><div class="wex-comp-lbl" style="color:var(--am)">COMPONENTE EN EJE DE CURSO<br><span style="color:var(--mu)">HW / TW</span></div><span class="wex-formula">HW = WS × cos(WD − C)</span><div style="margin-top:6px;color:var(--mu);font-size:13px">Positiva → viento de frente (headwind): reduce la GS.<br>Negativa → viento de cola (tailwind): aumenta la GS.</div></div>
   <div class="wex-comp-item"><div class="wex-comp-lbl" style="color:var(--bl)">COMPONENTE LATERAL<br><span style="color:var(--mu)">XW</span></div><span class="wex-formula">XW = WS × sin(WD − C)</span><div style="margin-top:6px;color:var(--mu);font-size:13px">Positiva → viento cruzado desde la derecha.<br>Negativa → viento cruzado desde la izquierda.<br>Es la causa del WCA y la limitante en aterrizaje.</div></div>
  </div>
 </div>

 <div class="wex-block">
  <h3 class="wex-h">Ejemplo resuelto</h3>
  <div class="wex-example">
   <div class="wex-ex-data">
    <div class="cap" style="margin-bottom:8px">DATOS DEL VUELO</div>
    <div class="wex-ex-row"><span>Course</span><span class="mono" style="color:var(--am)">090°</span></div>
    <div class="wex-ex-row"><span>TAS</span><span class="mono" style="color:var(--am)">100 kt</span></div>
    <div class="wex-ex-row"><span>Viento desde / velocidad</span><span class="mono" style="color:var(--am)">150° / 20 kt</span></div>
   </div>
   <div class="wex-ex-data">
    <div class="cap" style="margin-bottom:8px">RESULTADO</div>
    <div class="wex-ex-row"><span>α = 150 − 90</span><span class="mono" style="color:var(--mu)">= 60°</span></div>
    <div class="wex-ex-row"><span>sin(WCA) = (20/100) × sin 60°</span><span class="mono" style="color:var(--mu)">= 0.173</span></div>
    <div class="wex-ex-row"><span>WCA = arcsin(0.173)</span><span class="mono" style="color:var(--bl)">≈ 10° D</span></div>
    <div class="wex-ex-row"><span>Heading = 90 + 10</span><span class="mono" style="color:var(--bl)">= 100°</span></div>
    <div class="wex-ex-row"><span>GS = 100×cos(10°) − 20×cos(60°)</span><span class="mono" style="color:var(--gr)">≈ 88 kt</span></div>
   </div>
  </div>
  <p style="color:var(--mu);font-size:13px;margin-top:10px">Interpretación: el piloto pone el morro 10° a la derecha del destino (heading 100°) para contrarrestar el viento que empuja desde el sur-sureste. La GS cae a 88 kt porque hay viento de frente parcial. Puedes reproducir este ejemplo exacto en la calculadora de arriba.</p>
 </div>

 <div class="wex-block">
  <h3 class="wex-h">Limitaciones de esta herramienta</h3>
  <ul class="wex-limits">
   <li><strong>Viento constante:</strong> asume que la dirección y velocidad del viento no varían con la altitud ni con el tiempo. En la realidad, el viento cambia a lo largo de la ruta (planeamiento por tramos).</li>
   <li><strong>Sin variación magnética:</strong> los ángulos son magnéticos solo si los datos de entrada también lo son. En vuelo real hay que aplicar la variación local (isogona) para convertir entre magnético y verdadero.</li>
   <li><strong>Sin desviación del compás:</strong> la tabla de desviación de la aeronave altera el heading que se lee en el compás magnético. No está incluida aquí.</li>
   <li><strong>Modelo plano:</strong> ignora la curvatura de la Tierra. Para vuelos de hasta ~300 NM el error es despreciable en navegación estimada.</li>
   <li><strong>No sustituye el planeamiento oficial:</strong> usa siempre los datos de viento de la publicación aeronáutica vigente (pronóstico de vientos en altitud, SIGMET, AIRMET) y un computador de vuelo E6B certificado para el vuelo real.</li>
  </ul>
 </div>

</div>`;
 return `<h1>Navegación</h1><p class="sub">Conceptos y herramientas de navegación estimada.</p><div class="grid">`+T.map(t=>`<div class="card"><div class="mono" style="color:var(--am)">${t[0]}</div><h3>${t[1]}</h3><div style="color:var(--mu)">${t[2]}</div></div>`).join('')+`</div>
 <h2>Calculadora de corrección por viento</h2><div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${f('c','Course (°)',90,0)}${f('t','TAS (kt)',100,1)}${f('d','Viento desde (°)',150,0)}${f('s','Viento (kt)',20,0)}${f('x','Distancia (NM)',60,0)}</div><div id="w_o" style="margin-top:14px"></div></div>
 <div class="note">Herramienta de estudio con la fórmula trigonométrica exacta (viento constante, sin variación magnética ni desviación). No sustituye el planeamiento con datos oficiales.</div>
 ${EXP}`;},
met(){return `<h1>Meteorología</h1><p class="sub">Decodificador educativo de METAR.</p><div class="card"><label>Pega un METAR</label><textarea id="m_i" rows="2" class="mono" oninput="decM()">METAR SKBG 051500Z 03008KT 9999 FEW030 SCT100 28/18 Q1015 NOSIG</textarea>
 <div class="row" style="margin-top:10px"><button class="btn g" onclick="$('#m_i').value='METAR SKBG 051500Z 03008KT 9999 FEW030 SCT100 28/18 Q1015 NOSIG';decM()">Ejemplo 1</button><button class="btn g" onclick="$('#m_i').value='METAR XXXX 121830Z 27015G25KT 4000 -RA BR BKN008 OVC015 12/11 A2992';decM()">Ejemplo 2: ráfagas y lluvia</button></div></div>
 <h2>Interpretación</h2><div class="card wrap" id="m_o"></div>
 <div class="note">Los ejemplos son ficticios, creados para estudiar el formato. Esta versión no consulta datos en vivo; para planear un vuelo real usa la fuente meteorológica oficial de tu autoridad aeronáutica.</div>`},
comm(){const C=Object.keys(PH),e=EX[exI%EX.length];
 return `<h1>Comunicaciones</h1><p class="sub">Fraseología aeronáutica en inglés (Aviation English). Lee, escucha y practica el readback.</p>
 <div class="row" style="margin-bottom:14px">`+C.map(c=>`<button class="btn ${c===cm?'':'g'}" onclick="cm='${c}';render()">${c}</button>`).join('')+`</div>`+
 PH[cm].map((p,i)=>`<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span class="tag">${p.t}</span><button class="btn g" onclick="sayP('${cm}',${i})">Escuchar</button></div><div class="cap" style="margin-top:10px">ATC</div><div class="mono">${p.a}</div><div class="cap" style="margin-top:8px">PILOTO</div><div class="mono" style="color:var(--am)">${p.p}</div><div style="color:var(--mu);margin-top:8px">${p.es}</div></div>`).join('')+
 `<h2>Ejercicio de readback</h2><div class="card"><label class="chk" style="color:var(--tx)"><input type="checkbox" ${exH?'checked':''} onchange="exH=this.checked;render()"> Modo escucha (ocultar el texto)</label><div class="row" style="margin:8px 0"><button class="btn" onclick="sayE()">Escuchar instrucción</button></div>${exH?'':`<div class="mono" style="margin:8px 0">${e.a}</div>`}<b>¿Cuál es el readback correcto?</b>`+e.o.map((o,i)=>`<button class="opt mono" onclick="exAns(this,${i})">${o}</button>`).join('')+`<div class="fb" hidden></div></div>
 <div class="note">Fraseología de estilo ICAO con fines de estudio. Las frases exactas varían según el país, el espacio aéreo y la publicación vigente (por ejemplo ICAO Doc 4444 y Doc 9432, y la normativa de tu autoridad). Matrículas, frecuencias y números de los ejemplos son ficticios. La voz usa la síntesis de tu navegador y no reemplaza escuchar comunicaciones reales.</div>`},
apt(){seedApt();if(aptSel)return V.aptD();
 const f=(i,l,ph,w)=>`<div><label>${l}</label><input id="n_${i}" placeholder="${ph}" ${w?'maxlength="'+w+'"':''}></div>`;
 return `<h1>Aeropuertos</h1><p class="sub">Fichas de estudio por aeropuerto. Tú completas los datos operativos desde la publicación oficial.</p>
 <input id="aq" placeholder="Buscar por ICAO, IATA, nombre o ciudad" value="${esc(aptQ)}" oninput="aptF()" style="max-width:380px"><div id="al" class="grid" style="margin-top:14px">${aptCards(aptQ)}</div>
 <h2>Añadir aeropuerto</h2><div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${f('i','ICAO','SKXX',4)}${f('a','IATA','XXX',3)}${f('m','Nombre','Aeropuerto...')}${f('c','Ciudad','')}${f('p','País','Colombia')}</div><p><button class="btn" onclick="addApt()">Añadir</button></p></div>
 <div class="note">Los datos de pistas, elevación, frecuencias y procedimientos no vienen precargados: pueden cambiar y deben tomarse de la publicación vigente (AIP de Colombia, publicado por la Aerocivil, o la de tu país). Registra siempre la fuente y la fecha.</div>`},
aptD(){const a=allApt().find(x=>x.icao===aptSel),d=S.apt[a.icao]||{},sk=a.icao==='SKBG';
 const H=t=>`<div class="cap" style="margin:3px 0 6px;font-weight:400">Dónde buscar: AIP → AD 2 ${a.icao} → ${t}</div>`;
 const ta=(k,l,ph,r,h)=>`<div style="margin-top:12px"><label>${l}</label>${h?H(h):''}<textarea id="a_${k}" rows="${r}" class="mono" placeholder="${ph}">${esc(d[k]||'')}</textarea></div>`;
 return `<button class="btn g" onclick="aptSel=null;render()">Volver</button>
 <div class="card hero" style="margin-top:14px"><div class="mono big">${a.icao}</div><h3 style="font-size:20px">${a.name}</h3><div class="row"><span>${a.city}, ${a.country}</span>${a.iata?`<span class="tag">IATA ${a.iata}</span>`:''}${a.icao==='SKBG'?'<span class="tag real">REFERENCIA</span>':''}</div></div>
 <div class="card" style="margin-top:14px"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"><div><label>Elevación (ft)</label>${H('AD 2.2, numeral 3 (Elevación / Temperatura de referencia)')}<input id="a_elev" class="mono" value="${esc(d.elev||'')}"></div><div><label>Fuente y fecha de la información</label><div class="cap" style="margin:3px 0 6px;font-weight:400">Dónde buscar: encabezado de las páginas del AIP (AIRAC AMDT y fecha)</div><textarea id="a_src" rows="6" class="mono" placeholder="Ej.: AIP Colombia, AD 2 ${a.icao}, AIRAC AMDT y fecha">${esc(d.src||'')}</textarea></div></div>
 ${ta('rwy','Pistas (designación, longitud, superficie)','Una por línea',sk?8:3,'AD 2.12 (características físicas) y AD 2.13 (distancias declaradas)')}${ta('freq','Frecuencias (Tower, Ground, ATIS...)','Una por línea',sk?7:3,'AD 2.18 (comunicaciones ATS) y AD 2.19 (radioayudas)')}${ta('proc','SID, STAR, aproximaciones y fixes','Según la publicación vigente',sk?11:4,'AD 2.24 (cartas: SID, STAR, IAC) y carta de coordenadas de WPT de procedimientos PBN')}${ta('notes','Notas de estudio','Observaciones propias',sk?8:3,'AD 2.17, 2.20 y 2.23 (espacio aéreo, reglamentación local e información suplementaria)')}
 <div class="row" style="margin-top:14px"><button class="btn" onclick="saveApt()">Guardar ficha</button>${sk?'<button class="btn g" onclick="resetSkbg()">Restaurar datos del AIP</button>':''}${a.custom?'<button class="btn g" onclick="delApt()">Eliminar aeropuerto</button>':''}</div></div>
 <div class="note">Material de estudio. Los datos aeronáuticos reales cambian; no los uses para navegar. ${sk?'Los datos de SKBG se precargaron del AIP de Colombia, consultado en una copia de terceros y no en el sitio de Aerocivil, y con enmiendas de distintas fechas. Compruébalos en el AIP vigente de Aerocivil antes de darlos por actuales. Los datos de Microsoft Flight Simulator pueden diferir de la publicación real, así que anota de cuál provienen.':''}</div>`},
car(){return `<h1>Cartas aeronáuticas</h1><p class="sub">Biblioteca de cartas para estudio, con visor de zoom, desplazamiento y pantalla completa.</p>
 <div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))"><div><label>Tipo</label><select id="c_t">${CT.map(c=>`<option>${c}</option>`).join('')}</select></div><div><label>ICAO (opcional)</label><input id="c_i" class="mono" maxlength="4" placeholder="SKBG"></div><div><label>Vigencia o ciclo (obligatorio)</label><input id="c_v" placeholder="Ej.: AIRAC 2610"></div><div><label>Carta (imagen o PDF)</label><input type="file" multiple accept=".pdf,image/*" onchange="upFiles(this,'car')"></div></div></div>
 <div class="row" style="margin-top:14px"><input id="c_q" placeholder="Buscar" oninput="libDraw()" style="max-width:300px"><select id="c_f" onchange="libDraw()" style="max-width:200px"><option value="">Todos los tipos</option>${CT.map(c=>`<option>${c}</option>`).join('')}</select></div>
 <div id="car_l" class="grid" style="margin-top:14px"></div>
 <div class="note">No incluyo cartas ni procedimientos: sube las que obtengas de la publicación oficial. Son material de estudio; los datos reales cambian con cada ciclo, por eso se pide la vigencia. Nunca las uses para navegar. Las imágenes tienen visor completo; un PDF puede no mostrarse dentro de esta página según tu navegador.</div>`},
lib(){return `<h1>Biblioteca</h1><p class="sub">Tu material de estudio, guardado solo en este navegador.</p>
 <div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div><label>Categoría</label><select id="l_c">${LC.map(c=>`<option>${c}</option>`).join('')}</select></div><div><label>Archivos (PDF, imágenes, texto)</label><input type="file" multiple accept=".pdf,.txt,image/*" onchange="upFiles(this,'lib')"></div></div>
 <h3 style="margin-top:16px">Nuevo apunte</h3><input id="l_nt" placeholder="Título"><textarea id="l_nb" rows="3" style="margin-top:8px" placeholder="Texto del apunte"></textarea><p><button class="btn" onclick="addNote()">Guardar apunte</button></p></div>
 <div class="row" style="margin-top:14px"><input id="l_q" placeholder="Buscar" oninput="libDraw()" style="max-width:300px"><select id="l_f" onchange="libDraw()" style="max-width:200px"><option value="">Todas</option>${LC.map(c=>`<option>${c}</option>`).join('')}</select></div>
 <div id="lib_l" class="grid" style="margin-top:14px"></div>
 <div class="note">Los archivos viven en este navegador y dispositivo: si borras los datos del sitio, se pierden. Máximo 15 MB por archivo. Respeta los derechos de autor de lo que guardes.</div>`},
dict(){return `<h1>Diccionario aeronáutico</h1><p class="sub">English → Español</p><input id="q" placeholder="Buscar término" oninput="dictF()" style="max-width:340px"><div id="dl" class="grid" style="margin-top:14px">${dictH('')}</div>`},
route(){
 const st=routeStats(),ns=nextStep(),NW=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez'],
  ICO={done:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',doing:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',open:'<circle cx="12" cy="12" r="9"/><path d="m10 8 5 4-5 4z"/>'},
  LAB={done:'COMPLETADA',doing:'EN CURSO',open:'DISPONIBLE'},
  anyStarted=readyPhases().some(p=>p.t.some(t=>lessonStatus(p.id,t)!=='open')),
  svg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`,
  row=(p,t,i,num,isCur)=>{const s=lessonStatus(p.id,t);return `<li><button class="rt-l${isCur?' rt-cur':''}" onclick="openTopic(${p.id},${i})" aria-label="Abrir lección ${num}: ${esc(t)}. Estado: ${LAB[s].toLowerCase()}"><span class="rt-n mono">${String(num).padStart(2,'0')}</span><span class="rt-t">${esc(t)}</span><span class="rt-s rt-${s}">${svg(s)}${LAB[s]}</span></button></li>`};
 // Siguiente paso
 let nt,nd,nb,na;
 if(ns.type==='lesson'){nt=(ns.started||anyStarted?'Continúa con ':'Comienza con ')+ns.t;nd=(TOPIC_INFO[ns.t]||{}).d||'';nb=ns.started?'Continuar lección':anyStarted?'Estudiar lección':'Comenzar lección';na=`openTopic(${ns.p.id},${ns.i})`}
 else if(ns.type==='exam'){nt=(ns.retry?'Repite':'Realiza')+' el examen de la Fase '+ns.p.id;nd=ns.retry?'Aún no alcanzas el resultado necesario. Repasa las lecciones y vuelve a intentarlo.':'Ya completaste todas las lecciones de la fase. Comprueba tus conocimientos.';nb=ns.retry?'Repetir examen':'Realizar examen';na=`go('exam');startExam(${ns.p.id})`}
 else{nt='Has terminado el contenido disponible';nd='Las próximas fases se añadirán más adelante. Mientras tanto, puedes repasar las lecciones en la Academia.';nb='Ir a la Academia';na="go('acad')"}
 const stat=[['FASES DISPONIBLES',st.phases,`${PHASES.length-st.phases} en desarrollo o próximamente`],['FASES COMPLETADAS',st.phasesDone,`de ${st.phases} disponibles`],['LECCIONES COMPLETADAS',st.done,`de ${st.lessons} disponibles`],['PROGRESO GENERAL',st.pct+'%','de las lecciones disponibles']];
 const blocks=PHASES.map(p=>{
  const ps=phaseState(p),info=PHASE_INFO[p.id]||{};
  if(ps==='soon')return `<section class="card rt-p rt-soon" aria-label="Fase ${p.id} — ${esc(p.n)}: próximamente"><div><div class="cap">FASE ${p.id}</div><h2>Fase ${p.id} — ${esc(p.n)}</h2><p class="rt-d">Sus contenidos están pendientes de desarrollo.</p></div><span class="tag">PRÓXIMAMENTE</span></section>`;
  if(ps==='partial'){const L=p.t.map((t,i)=>({t,i})).filter(x=>LESSONS[x.t]);return `<section class="card rt-p" aria-label="Fase ${p.id} — ${esc(p.n)}: en desarrollo"><div class="rt-h"><div><div class="cap">FASE ${p.id}</div><h2>Fase ${p.id} — ${esc(p.n)}</h2><p class="rt-d">Esta fase está en desarrollo: ya hay lecciones disponibles y el resto está pendiente de desarrollo. Todavía no cuenta en el progreso general.</p></div><span class="tag">EN DESARROLLO</span></div><ol class="rt-ls">${L.map((x,k)=>row(p,x.t,x.i,k+1,false)).join('')}</ol></section>`}
  const n=phaseDoneN(p),pp=pct(n,p.t.length),comp=phaseComplete(p),ex=EXAMS[p.id],es=ex?examStatus(p.id):null,
   started=p.t.some(t=>lessonStatus(p.id,t)!=='open')||es&&es!=='pending',
   tag=comp?['COMPLETADA','rt-done']:started?['EN CURSO','rt-doing']:['DISPONIBLE',''],isCurP=(ns.type==='lesson'||ns.type==='exam')&&ns.p.id===p.id;
  let exb='';
  if(ex){const l=lastExam(p.id),rule=EXAM_RULES[p.id]&&EXAM_RULES[p.id].pass,isEx=ns.type==='exam'&&ns.p.id===p.id,hasH=S.exams.some(e=>e.ph===p.id);
   exb=`<div class="rt-ex${isEx?' rt-cur':''}"><div class="rt-h"><div><div class="cap">EVALUACIÓN</div><h3 class="rt-et">Evaluación de la Fase ${p.id}</h3><p class="rt-d">Comprueba tus conocimientos sobre los ${NW[p.t.length]||p.t.length} temas de ${esc(p.n)}.</p></div><span class="tag rt-e-${es}">${{pending:'PENDIENTE',done:'REALIZADO',passed:'APROBADO'}[es]}</span></div>
   <p class="rt-sub" style="margin:10px 0 12px">${ex.length} preguntas · Lecciones completadas: <span class="mono">${n} de ${p.t.length}</span>${rule!=null?` · Para aprobar: <span class="mono">${rule}%</span> o más`:''}<br>${l?`Último resultado: <span class="mono">${l.s}/${l.n}</span> (${pct(l.s,l.n)}%), ${fmtD(examIso(l))}`:'Aún sin resultados.'}</p>
   <div class="row"><button class="btn${isEx?'':' g'}" onclick="go('exam');startExam(${p.id})">${es==='pending'?'Realizar examen':'Repetir examen'}</button>${hasH?`<button class="btn g" onclick="go('exam')">Ver historial</button>`:''}</div></div>`}
  return `<section class="card rt-p${isCurP?' rt-curp':''}" aria-label="Fase ${p.id} — ${esc(p.n)}"><div class="rt-h"><div><div class="cap">FASE ${p.id}</div><h2>Fase ${p.id} — ${esc(p.n)}</h2>${info.d?`<p class="rt-d">${esc(info.d)}</p>`:''}</div><span class="tag ${tag[1]}">${tag[0]}</span></div>
   <div class="rt-pg"><div class="row" style="justify-content:space-between"><span class="cap">PROGRESO DE LA FASE</span><span class="mono" style="color:var(--am)">${pp}%</span></div><div class="bar"><i style="width:${pp}%"></i></div><div class="rt-sub">${n} de ${p.t.length} lecciones completadas</div></div>
   <ol class="rt-ls">${p.t.map((t,i)=>row(p,t,i,i+1,ns.type==='lesson'&&ns.p.id===p.id&&ns.i===i)).join('')}</ol>${exb}</section>`}).join('');
 const lic=[['Conocimientos básicos','Ruta educativa'],['Fundamentos de vuelo','Ruta educativa'],['Navegación','Ruta educativa'],['Meteorología','Ruta educativa'],['Comunicaciones','Ruta educativa'],['Instrumentos','Ruta educativa'],['Piloto privado','Licencia: consultar requisitos oficiales'],['Habilitación de instrumentos','Licencia: consultar requisitos oficiales'],['Piloto comercial','Licencia: consultar requisitos oficiales']];
 return `<div class="rt"><h1>Mi ruta de formación</h1><p class="sub">Tu recorrido de aprendizaje aeronáutico, organizado en fases para avanzar desde los fundamentos hasta conocimientos más avanzados.</p>
 <div class="stats4">${stat.map(x=>`<div class="card"><div class="cap">${x[0]}</div><div class="big" style="margin-top:8px">${x[1]}</div><div class="stat-sub">${x[2]}</div></div>`).join('')}</div>
 <div class="bar" style="margin:12px 0 0"><i style="width:${st.pct}%"></i></div>
 <h2 style="margin-top:22px">Siguiente paso</h2><div class="card hero dh"><div class="cap">SIGUIENTE PASO</div><h3 class="dh-title" style="margin-top:8px">${esc(nt)}</h3>${nd?`<p class="dh-desc">${esc(nd)}</p>`:''}<button class="btn" onclick="${na}">${nb}</button></div>
 <h2>Fases</h2>${blocks}
 <div class="note">Una fase se completa al terminar todas sus lecciones y realizar su evaluación${Object.values(EXAM_RULES).some(r=>r&&r.pass!=null)?', además de alcanzar el resultado mínimo definido':''}. Completar las lecciones y rendir la evaluación son pasos distintos: hacer uno no marca el otro.</div>
 <details class="rt-det"><summary>Ruta educativa general hacia la licencia (orientativa)</summary><div class="card" style="padding-left:24px;margin-top:10px">${lic.map(x=>`<div class="step"><h3>${x[0]}</h3><span class="tag">${x[1]}</span></div>`).join('')}</div><div class="note"><b>Ruta educativa general</b> orienta el estudio. <b>Requisitos oficiales</b> (horas, edad, certificado médico, exámenes) varían según el país y los define la autoridad aeronáutica; en Colombia, la Aerocivil. Consulta siempre su normativa vigente.</div></details></div>`}
};
function planeSVG(){return `<svg viewBox="0 0 300 120" style="width:100%;max-width:420px;margin-top:10px" fill="none" stroke="#3d8bd9" stroke-width="2"><path d="M20 60h250M120 60l-40-45M120 60l-40 45M255 60l15-22M255 60l15 22" /><circle cx="150" cy="60" r="5" fill="#ffb020" stroke="none"/><text x="95" y="14" fill="#8a9ab3" stroke="none" font-size="9" font-family="monospace">AILERON</text><text x="232" y="22" fill="#8a9ab3" stroke="none" font-size="9" font-family="monospace">ELEVATOR</text><text x="30" y="108" fill="#8a9ab3" stroke="none" font-size="9" font-family="monospace">Roll: eje longitudinal</text></svg>`}
function qHTML(q,id,isExam){return `<div class="card" id="${id}"><b>${q.p}</b>`+q.o.map((o,i)=>`<button class="opt" onclick="ans(this,${i},'${id}',${!!isExam})">${o}</button>`).join('')+`<div class="fb" hidden></div></div>`}
function ans(b,i,id,isExam){const box=b.closest('.card'),q=isExam?examQ()[examState.i]:LESSONS[lesson.t].q[+id.slice(1)];if(box.dataset.d)return;box.dataset.d=1;
 [...box.querySelectorAll('.opt')].forEach((x,j)=>{if(j===q.a)x.classList.add('ok');else if(j===i)x.classList.add('no')});
 const f=box.querySelector('.fb');f.hidden=false;f.innerHTML=(i===q.a?'Correcto. ':'Incorrecto. ')+q.e;
 if(isExam){if(i===q.a)examState.s++;else examState.miss.push(q.t);f.insertAdjacentHTML('afterend','<p><button class="btn" onclick="examState.i++;render()">Continuar</button></p>')}
 else{lessonQ.n++;if(i===q.a)lessonQ.ok++;qUI()}}
let lessonQ={n:0,ok:0};
function qUI(){const L=LESSONS[lesson.t],t=L.q.length,k=key(lesson.p,lesson.t),wrong=lessonQ.n-lessonQ.ok,pass=lessonQ.n===t&&wrong===0,m=$('#qm');
 $('#qs').textContent=`Respondidas ${lessonQ.n}/${t} · Correctas ${lessonQ.ok}`;
 $('#bc').disabled=!S.done[k]&&!pass;$('#br').hidden=wrong===0;m.hidden=!(wrong>0||pass);
 m.innerHTML=wrong>0?'Tienes al menos una respuesta incorrecta. Puedes terminar de responder y revisar las explicaciones, pero para completar la lección todas deben estar correctas. Pulsa "Volver a intentar".':'Todas correctas. Ya puedes marcar la lección como completada.'}
function retryQ(){render();$('#qz').scrollIntoView({behavior:'smooth'})}
function dictH(q){return DICT.filter(d=>(d[0]+d[1]).toLowerCase().includes(q.toLowerCase())).map(d=>`<div class="card"><div class="mono" style="color:var(--am)">${d[0]}</div><h3>${d[1]}</h3><div style="color:var(--mu)">${d[2]}</div><div class="mono" style="font-size:12.5px;margin-top:6px">${d[3]}</div></div>`).join('')||'Sin resultados.'}
function dictF(){$('#dl').innerHTML=dictH($('#q').value)}
let editId=null;
function addLog(){const g=i=>$('#f_'+i).value.trim();if(!g('d')||!g('o')||!g('r')){alert('Completa fecha y aeropuertos de salida y llegada.');return}
 const r={d:g('d'),kind:g('k'),ac:g('a')||'N/D',dep:g('o').toUpperCase(),arr:g('r').toUpperCase(),dur:g('t')||0,n:g('n')};
 if(editId!==null){S.logs[editId]=r;editId=null}else S.logs.push(r);save();render()}
function editLog(i){editId=i;render();const l=S.logs[i];$('#f_d').value=l.d;$('#f_k').value=l.kind;$('#f_a').value=l.ac;$('#f_o').value=l.dep;$('#f_r').value=l.arr;$('#f_t').value=l.dur;$('#f_n').value=l.n}
function delLog(i){if(confirm('¿Eliminar este registro?')){S.logs.splice(i,1);save();render()}}
// ── Calculadora de viento: lógica y visualización animada ──────────────────
let _wRaf=null,_wParts=[],_wState={c:90,hd:90,wd:150,ws:20,wca:0,gs:0,hw:0,xw:0};
function _wInitParts(n){_wParts=Array.from({length:n},()=>({a:Math.random()*Math.PI*2,r:Math.random()*72+8,life:Math.random(),spd:Math.random()*.007+.003}))}
function _wStopRaf(){if(_wRaf){cancelAnimationFrame(_wRaf);_wRaf=null}}
function _wDraw(canvas,st,reduced){
 const S=canvas.width/2,cx=S,cy=S,R=S*.85,ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const deg=d=>d*Math.PI/180,px=(a,r)=>[cx+r*Math.sin(deg(a)),cy-r*Math.cos(deg(a))];
 // Anillos de la rosa
 [[R,'#233450',1],[R*.66,'#1a2a42',.6],[R*.33,'#142036',.4]].forEach(([r,col,a])=>{
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.strokeStyle=col;ctx.globalAlpha=a;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1});
 // Marcas de grados cada 30°
 for(let i=0;i<360;i+=30){
  const big=i%90===0;
  const [x1,y1]=px(i,R-(big?14:8));const [x2,y2]=px(i,R);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
  ctx.strokeStyle=big?'#3a557f':'#233450';ctx.lineWidth=big?1.5:1;ctx.stroke()}
 // Letras cardinales
 ctx.font='bold 11px JetBrains Mono,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 [['N',0],['E',90],['S',180],['O',270]].forEach(([l,a])=>{
  const[x,y]=px(a,R-20);ctx.fillStyle=a===0?'#ffb020':'#8a9ab3';ctx.fillText(l,x,y)});
 // Partículas de viento (dirección DESDE, giro suave)
 if(!reduced&&st.ws>0){
  _wParts.forEach(p=>{
   p.life+=p.spd*(st.ws/40+.3);if(p.life>1)p.life=0;
   const pr=p.r+(R-p.r)*p.life,pa=deg(st.wd+180)+deg(15*(p.r%7-3));
   const wx=cx+pr*Math.sin(pa+(p.a-Math.PI)*p.life*.4);
   const wy=cy-pr*Math.cos(pa+(p.a-Math.PI)*p.life*.4);
   const fade=Math.sin(p.life*Math.PI);
   ctx.beginPath();ctx.arc(wx,wy,1.2,0,Math.PI*2);
   ctx.fillStyle=`rgba(138,154,179,${fade*.55})`;ctx.fill()})}
 // Flecha de viento (DESDE) con trazo punteado
 {const[x1,y1]=px(st.wd,10);const[x2,y2]=px(st.wd,R*.78);
  ctx.save();ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
  ctx.strokeStyle='#8a9ab3';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
  // punta de flecha hacia el centro
  const[ax,ay]=px(st.wd,R*.18);const[bx,by]=px(st.wd,R*.06);
  const na=deg(st.wd+90);
  ctx.beginPath();ctx.moveTo(ax+Math.cos(na)*5,ay+Math.sin(na)*5);
  ctx.lineTo(bx,by);ctx.lineTo(ax-Math.cos(na)*5,ay-Math.sin(na)*5);
  ctx.strokeStyle='#8a9ab3';ctx.lineWidth=1.5;ctx.stroke()}
 // Línea de COURSE (ámbar) con brillo
 {const[x2,y2]=px(st.c,R*.9);
  const grd=ctx.createLinearGradient(cx,cy,x2,y2);
  grd.addColorStop(0,'rgba(255,176,32,.15)');grd.addColorStop(1,'#ffb020');
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x2,y2);
  ctx.strokeStyle=grd;ctx.lineWidth=2.5;ctx.stroke();
  // punta
  const na=deg(st.c+90);const[ax,ay]=px(st.c,R*.88);const[bx,by]=px(st.c,R*.94);
  ctx.beginPath();ctx.moveTo(ax+Math.cos(na)*5,ay+Math.sin(na)*5);
  ctx.lineTo(bx,by);ctx.lineTo(ax-Math.cos(na)*5,ay-Math.sin(na)*5);
  ctx.strokeStyle='#ffb020';ctx.fillStyle='#ffb020';ctx.lineWidth=1.5;ctx.stroke();ctx.fill()}
 // Línea de HEADING (azul) punteada con brillo
 {const[x2,y2]=px(st.hd,R*.9);
  ctx.save();ctx.setLineDash([5,4]);
  const grd=ctx.createLinearGradient(cx,cy,x2,y2);
  grd.addColorStop(0,'rgba(61,139,217,.15)');grd.addColorStop(1,'#3d8bd9');
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x2,y2);
  ctx.strokeStyle=grd;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  const na=deg(st.hd+90);const[ax,ay]=px(st.hd,R*.88);const[bx,by]=px(st.hd,R*.94);
  ctx.beginPath();ctx.moveTo(ax+Math.cos(na)*5,ay+Math.sin(na)*5);
  ctx.lineTo(bx,by);ctx.lineTo(ax-Math.cos(na)*5,ay-Math.sin(na)*5);
  ctx.strokeStyle='#3d8bd9';ctx.fillStyle='#3d8bd9';ctx.lineWidth=1.5;ctx.stroke();ctx.fill()}
 // Punto central
 ctx.beginPath();ctx.arc(cx,cy,4,0,Math.PI*2);ctx.fillStyle='#ffb020';ctx.fill()}
function _wAnimate(canvas,reduced){
 _wStopRaf();
 if(reduced){_wDraw(canvas,_wState,true);return}
 function frame(){_wDraw(canvas,_wState,false);_wRaf=requestAnimationFrame(frame)}
 frame()}
function calcW(){
 const g=i=>parseFloat($('#w_'+i).value),c=g('c'),tas=g('t'),wd=g('d'),ws=g('s'),x=g('x'),o=$('#w_o');
 if([c,tas,wd,ws].some(isNaN)||tas<=0||ws<0){_wStopRaf();o.innerHTML='<div class="wv-err"><div class="fb">Ingresa valores válidos.</div></div>';return}
 const r=Math.PI/180,sn=ws/tas*Math.sin((wd-c)*r);
 if(Math.abs(sn)>1){_wStopRaf();o.innerHTML='<div class="wv-err"><div class="fb">El viento es demasiado fuerte para mantener ese course con esa TAS.</div></div>';return}
 const wca=Math.asin(sn)/r,hd=(((c+wca)%360)+360)%360,gs=tas*Math.cos(wca*r)-ws*Math.cos((wd-c)*r),hw=ws*Math.cos((wd-c)*r),xw=ws*Math.sin((wd-c)*r);
 if(gs<=0){_wStopRaf();o.innerHTML='<div class="wv-err"><div class="fb">La velocidad respecto al suelo resulta nula o negativa: no es posible avanzar en ese course.</div></div>';return}
 const ete=x>0?Math.round(x/gs*60):null,p=n=>String(Math.round(n)%360||360).padStart(3,'0');
 const reduced=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
 // Actualizar estado para el render continuo
 _wState={c,hd,wd,ws,wca,gs,hw,xw};
 // ¿Ya existe el contenedor? Si no, crear
 if(!$('#w_canvas')){
  _wInitParts(28);
  const xwPct=Math.min(Math.abs(xw)/50*100,100);
  const hwLbl=hw>=0?'FRENTE':'COLA',xwDir=xw>=0?'DER':'IZQ';
  o.innerHTML=`<div class="wv-wrap">
  <div class="wv-compass-wrap"><canvas id="w_canvas" width="280" height="280"></canvas></div>
  <div class="wv-panel">
   <div class="wv-legend"><span class="wv-dot wv-dot-am"></span>COURSE<span class="wv-dot wv-dot-bl"></span>HEADING<span class="wv-dot wv-dot-gr"></span>VIENTO</div>
   <div class="wv-cards">
    <div class="wv-card"><div class="cap">HEADING</div><div class="wv-val" id="wv_hd">${p(hd)}°</div></div>
    <div class="wv-card"><div class="cap">WCA</div><div class="wv-val" id="wv_wca">${Math.abs(wca).toFixed(1)}° <span id="wv_wdir">${wca>=0?'D':'I'}</span></div></div>
    <div class="wv-card"><div class="cap">GS</div><div class="wv-val" id="wv_gs">${Math.round(gs)} <span class="wv-unit">kt</span></div></div>
    ${ete!==null?`<div class="wv-card"><div class="cap">ETE</div><div class="wv-val" id="wv_ete">${ete} <span class="wv-unit">min</span></div></div>`:''}
   </div>
   <div class="wv-wind-row">
    <span class="cap" id="wv_hwlbl">${hwLbl}</span>
    <span class="wv-num" id="wv_hw">${Math.abs(hw).toFixed(0)} kt</span>
    <span class="wv-sep">·</span>
    <span class="cap">CRUZADO</span>
    <span class="wv-num" id="wv_xw">${Math.abs(xw).toFixed(0)} kt <span id="wv_xdir">${xwDir}</span></span>
   </div>
   <div class="wv-xbar-wrap"><div class="cap" style="margin-bottom:4px">INTENSIDAD VIENTO CRUZADO</div>
    <div class="wv-xbar"><div class="wv-xfill" id="wv_xfill" style="width:${xwPct}%"></div><div class="wv-xlim" title="Límite demo ~25 kt" style="left:50%"></div></div>
    <div class="wv-xlab"><span>0 kt</span><span>25 kt</span><span>50 kt</span></div>
   </div>
  </div></div>`;
  const canvas=$('#w_canvas');
  _wAnimate(canvas,reduced);
 } else {
  // Solo actualizar valores sin reconstruir el DOM
  const upd=(id,v)=>{const e=$(id);if(e&&e.textContent!==v){e.classList.remove('wv-flash');void e.offsetWidth;e.classList.add('wv-flash');e.textContent=v}};
  const upd2=(id,v)=>{const e=$(id);if(e){e.classList.remove('wv-flash');void e.offsetWidth;e.classList.add('wv-flash');e.innerHTML=v}};
  upd('#wv_hd',p(hd)+'°');
  upd2('#wv_wca',Math.abs(wca).toFixed(1)+'° <span id="wv_wdir">'+(wca>=0?'D':'I')+'</span>');
  upd('#wv_gs',Math.round(gs)+' ');const gsu=$('#wv_gs');if(gsu&&!gsu.querySelector('span')){gsu.insertAdjacentHTML('beforeend','<span class="wv-unit">kt</span>')}
  if($('#wv_ete'))upd('#wv_ete',(ete||'—')+' ');
  const hwE=$('#wv_hw');if(hwE){hwE.classList.remove('wv-flash');void hwE.offsetWidth;hwE.classList.add('wv-flash');hwE.textContent=Math.abs(hw).toFixed(0)+' kt'}
  const hwlblE=$('#wv_hwlbl');if(hwlblE)hwlblE.textContent=hw>=0?'FRENTE':'COLA';
  const xwE=$('#wv_xw');if(xwE){xwE.classList.remove('wv-flash');void xwE.offsetWidth;xwE.classList.add('wv-flash');xwE.innerHTML=Math.abs(xw).toFixed(0)+' kt <span id="wv_xdir">'+(xw>=0?'DER':'IZQ')+'</span>'}
  const xwPct=Math.min(Math.abs(xw)/50*100,100);
  const xf=$('#wv_xfill');if(xf)xf.style.width=xwPct+'%';
  if(reduced)_wDraw($('#w_canvas'),_wState,true);
 }
}
function decM(){const t=$('#m_i').value.trim().toUpperCase().split(/\s+/).filter(Boolean),R=[];let cl=[],ic=0;const A=(c,m)=>R.push([c,m]);
 const W={RA:'lluvia',DZ:'llovizna',SN:'nieve',GR:'granizo',BR:'neblina',FG:'niebla',HZ:'calima',FU:'humo',TS:'tormenta',SH:'chubascos',FZ:'congelante',SQ:'turbonada',MI:'baja',BC:'en bancos',DR:'a baja altura',BL:'elevada por viento'};
 t.forEach(k=>{let m;
 if(k==='METAR')A(k,'Reporte meteorológico de rutina (routine report).');
 else if(k==='SPECI')A(k,'Reporte especial emitido por un cambio significativo.');
 else if(k==='AUTO')A(k,'Observación automática, sin intervención humana.');
 else if(k==='CAVOK')A(k,'Ceiling and Visibility OK: visibilidad de 10 km o más, sin nubes ni fenómenos significativos.');
 else if(k==='NOSIG')A(k,'Sin cambios significativos esperados en las próximas 2 horas.');
 else if(k==='TEMPO'||k==='BECMG')A(k,k==='TEMPO'?'Cambio temporal (tendencia).':'Cambio gradual (tendencia).');
 else if(m=k.match(/^(\d{2})(\d{2})(\d{2})Z$/))A(k,`Observación del día ${m[1]} a las ${m[2]}:${m[3]} UTC.`);
 else if(m=k.match(/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/))A(k,`Viento ${m[1]==='VRB'?'variable':'desde '+m[1]+'°'} a ${+m[2]} ${m[4]==='KT'?'nudos':'m/s'}${m[3]?', con ráfagas de '+(+m[3]):''}.`);
 else if(m=k.match(/^(\d{3})V(\d{3})$/))A(k,`Dirección del viento variable entre ${m[1]}° y ${m[2]}°.`);
 else if(/^\d{4}$/.test(k))A(k,k==='9999'?'Visibilidad de 10 km o más.':`Visibilidad de ${+k} metros.`);
 else if(m=k.match(/^(\d+)SM$/))A(k,`Visibilidad de ${m[1]} millas estatutas.`);
 else if(m=k.match(/^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/)){const h=+m[2]*100,n={FEW:'escasas (1-2 octas)',SCT:'dispersas (3-4 octas)',BKN:'fragmentadas (5-7 octas)',OVC:'cubierto (8 octas)'}[m[1]];if(m[1]==='BKN'||m[1]==='OVC')cl.push(h);A(k,`Nubes ${n} a ${h} ft sobre el terreno${m[3]?', tipo '+(m[3]==='CB'?'cumulonimbus':'cumulus torreante'):''}.`)}
 else if(['SKC','CLR','NSC'].includes(k))A(k,'Cielo despejado o sin nubes significativas.');
 else if(m=k.match(/^(M?\d{2})\/(M?\d{2})$/)){const v=s=>s[0]==='M'?-s.slice(1):+s;A(k,`Temperatura ${v(m[1])} °C y punto de rocío (dew point) ${v(m[2])} °C. Cuanto menor la diferencia, mayor la probabilidad de niebla o nubes bajas.`)}
 else if(m=k.match(/^Q(\d{4})$/))A(k,`QNH: ${+m[1]} hPa. Ajuste del altímetro para indicar altitud sobre el nivel del mar.`);
 else if(m=k.match(/^A(\d{4})$/))A(k,`Altimeter setting: ${(m[1]/100).toFixed(2)} inHg.`);
 else if(m=k.match(/^([-+]|VC)?((?:MI|BC|DR|BL|SH|TS|FZ)?(?:DZ|RA|SN|GR|BR|FG|FU|HZ|SQ)+|TS|SH)$/)){const parts=m[2].match(/.{2}/g).map(x=>W[x]||x).join(' ');A(k,`Fenómeno: ${m[1]==='-'?'ligero, ':m[1]==='+'?'fuerte, ':m[1]==='VC'?'en las inmediaciones, ':''}${parts}.`)}
 else if(!ic&&/^[A-Z]{4}$/.test(k)){ic=1;A(k,'Aeropuerto o estación (código ICAO).')}
 else A(k,'Grupo no reconocido por este decodificador educativo.')});
 const ceil=cl.length?`<p style="color:var(--mu)">Ceiling (techo de nubes): ${Math.min(...cl)} ft sobre el terreno.</p>`:'';
 $('#m_o').innerHTML=R.length?`<table><tr><th>CÓDIGO</th><th>SIGNIFICADO</th></tr>`+R.map(r=>`<tr><td class="mono" style="color:var(--am)">${r[0]}</td><td>${r[1]}</td></tr>`).join('')+`</table>`+ceil:'Pega un METAR para decodificarlo.'}
let cm='Ground',exI=0,exH=false;
const PH={
Ground:[{t:'Rodaje',a:'Alpha Bravo Charlie, taxi to holding point runway 35 via Alpha, hold short of runway 35.',p:'Taxi to holding point runway 35 via Alpha, hold short runway 35, Alpha Bravo Charlie.',es:'Autoriza el rodaje hasta el punto de espera por la calle Alpha y ordena detenerse antes de la pista.'},
 {t:'Solicitud',a:'Alpha Bravo Charlie, Ground, go ahead.',p:'Ground, Alpha Bravo Charlie, request taxi, information Bravo.',es:'El piloto pide autorización de rodaje indicando que tiene la información ATIS vigente.'}],
Tower:[{t:'Despegue',a:'Alpha Bravo Charlie, wind 030 at 8 knots, runway 35, cleared for takeoff.',p:'Cleared for takeoff runway 35, Alpha Bravo Charlie.',es:'Autorización de despegue con viento informado.'},
 {t:'Espera en pista',a:'Alpha Bravo Charlie, line up and wait runway 35.',p:'Line up and wait runway 35, Alpha Bravo Charlie.',es:'Entrar a la pista y esperar. No es una autorización de despegue.'}],
Departure:[{t:'Ascenso',a:'Alpha Bravo Charlie, radar contact, climb and maintain 5000 feet.',p:'Climb and maintain 5000 feet, Alpha Bravo Charlie.',es:'Contacto radar y autorización de ascenso a 5000 ft.'}],
Approach:[{t:'Descenso',a:'Alpha Bravo Charlie, descend to 3000 feet, QNH 1015.',p:'Descend to 3000 feet, QNH 1015, Alpha Bravo Charlie.',es:'Descenso a 3000 ft con el ajuste de altímetro QNH.'},
 {t:'Aproximación',a:'Alpha Bravo Charlie, cleared ILS approach runway 35.',p:'Cleared ILS approach runway 35, Alpha Bravo Charlie.',es:'Autorización para ejecutar la aproximación ILS. La pista es un ejemplo genérico.'}],
Center:[{t:'Cambio de frecuencia',a:'Alpha Bravo Charlie, contact Center on 125.5.',p:'Contact Center 125.5, Alpha Bravo Charlie.',es:'Instrucción de cambiar a la frecuencia del centro de control.'},
 {t:'Rumbo',a:'Alpha Bravo Charlie, fly heading 270.',p:'Heading 270, Alpha Bravo Charlie.',es:'Instrucción de volar el rumbo 270.'}],
ATIS:[{t:'Estructura típica',a:'Information Bravo, wind 030 at 8 knots, visibility 10 kilometers, few clouds 3000 feet, QNH 1015, runway in use 35.',p:'Information Bravo received.',es:'El ATIS es una grabación continua. Cada versión lleva una letra; el piloto la menciona en su primer contacto.'}],
Emergency:[{t:'Mayday (peligro grave e inminente)',a:'Alpha Bravo Charlie, Mayday received. Report intentions.',p:'Mayday, Mayday, Mayday, Alpha Bravo Charlie, engine failure, landing at nearest airfield.',es:'Estructura general: Mayday x3, matrícula, naturaleza del problema, intenciones, posición, altitud y personas a bordo. Pan-Pan se usa para urgencia sin peligro inmediato.'}]};
const EX=[
{a:'Alpha Bravo Charlie, descend to 3000 feet, QNH 1015.',o:['Descend to 3000 feet, QNH 1015, Alpha Bravo Charlie.','Descend to 5000 feet, QNH 1015, Alpha Bravo Charlie.','Descending, Alpha Bravo Charlie.'],a2:0,e:'El readback debe repetir altitud y QNH para que el controlador verifique que se entendieron.'},
{a:'Alpha Bravo Charlie, hold short of runway 35.',o:['Hold short runway 17, Alpha Bravo Charlie.','Roger.','Hold short runway 35, Alpha Bravo Charlie.'],a2:2,e:'Las instrucciones de hold short se repiten completas; Roger no confirma la pista.'},
{a:'Alpha Bravo Charlie, fly heading 270, climb and maintain 6000 feet.',o:['Heading 207, climb 6000 feet, Alpha Bravo Charlie.','Heading 270, climb and maintain 6000 feet, Alpha Bravo Charlie.','Heading 270, Alpha Bravo Charlie.'],a2:1,e:'Hay que repetir rumbo y altitud. Un dígito invertido (207) puede causar un incidente.'},
{a:'Alpha Bravo Charlie, contact Tower on 118.10.',o:['Contact Tower 119.10, Alpha Bravo Charlie.','Contact Tower 118.10, Alpha Bravo Charlie.','Roger, Alpha Bravo Charlie.'],a2:1,e:'La frecuencia se repite exactamente.'},
{a:'Alpha Bravo Charlie, squawk 4521.',o:['Squawk 4512, Alpha Bravo Charlie.','Squawk 4521, Alpha Bravo Charlie.','Squawking, Alpha Bravo Charlie.'],a2:1,e:'El código transponder se repite dígito por dígito.'},
{a:'Alpha Bravo Charlie, line up and wait runway 35.',o:['Cleared for takeoff runway 35, Alpha Bravo Charlie.','Line up and wait runway 35, Alpha Bravo Charlie.','Taxi to runway 35, Alpha Bravo Charlie.'],a2:1,e:'Line up and wait no autoriza el despegue. Confundirlos es un error grave.'}];
function say(...ts){try{if(!window.speechSynthesis)throw 0;speechSynthesis.cancel();ts.forEach(t=>{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)})}catch(e){alert('Tu navegador no permite reproducir voz. Practica con la lectura del texto.')}}
function sayP(c,i){say(PH[c][i].a,PH[c][i].p)}
function sayE(){say(EX[exI%EX.length].a)}
function exAns(b,i){const box=b.closest('.card'),e=EX[exI%EX.length];if(box.dataset.d)return;box.dataset.d=1;
 [...box.querySelectorAll('.opt')].forEach((x,j)=>{if(j===e.a2)x.classList.add('ok');else if(j===i)x.classList.add('no')});
 const f=box.querySelector('.fb');f.hidden=false;f.innerHTML=(i===e.a2?'Correcto. ':'Incorrecto. ')+e.e+' Instrucción: '+e.a;
 f.insertAdjacentHTML('afterend','<p><button class="btn" onclick="exI++;render()">Siguiente</button></p>')}
let aptSel=null,aptQ='';
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const APT0=[['SKBG','BGA','Aeropuerto Internacional Palonegro','Bucaramanga','Colombia'],['SKSP','ADZ','Aeropuerto Internacional Gustavo Rojas Pinilla','San Andrés','Colombia'],['SKBO','BOG','Aeropuerto Internacional El Dorado','Bogotá','Colombia'],['SKRG','MDE','Aeropuerto Internacional José María Córdova','Rionegro','Colombia'],['SKCL','CLO','Aeropuerto Internacional Alfonso Bonilla Aragón','Cali / Palmira','Colombia'],['SKCG','CTG','Aeropuerto Internacional Rafael Núñez','Cartagena','Colombia']].map(a=>({icao:a[0],iata:a[1],name:a[2],city:a[3],country:a[4]}));
const allApt=()=>[...APT0,...S.custom.map(c=>Object.assign({custom:1},c))];
function aptCards(q){const l=allApt().filter(a=>(a.icao+a.iata+a.name+a.city+a.country).toLowerCase().includes(q.toLowerCase().trim()));
 return l.map(a=>{const f=Object.values(S.apt[a.icao]||{}).some(v=>String(v).trim());return `<button class="card" style="text-align:left;color:inherit;font:inherit;cursor:pointer" onclick="aptSel='${a.icao}';render();scrollTo(0,0)"><div class="row" style="justify-content:space-between"><span class="mono" style="color:var(--am);font-size:20px">${a.icao}</span><span class="tag">${a.iata||'--'}</span></div><h3 style="margin-top:6px">${a.name}</h3><div style="color:var(--mu)">${a.city}, ${a.country}</div><div class="row" style="margin-top:8px"><span class="tag ${f?'real':''}">${f?'FICHA CON DATOS':'DATOS PENDIENTES'}</span>${a.icao==='SKBG'?'<span class="tag sim">REFERENCIA</span>':''}</div></button>`}).join('')||'<div class="note">Sin resultados.</div>'}
function aptF(){aptQ=$('#aq').value;$('#al').innerHTML=aptCards(aptQ)}
function addApt(){const g=i=>$('#n_'+i).value.trim(),ic=g('i').toUpperCase();
 if(!/^[A-Z]{4}$/.test(ic)||!g('m')){alert('Ingresa un código ICAO de 4 letras y el nombre.');return}
 if(allApt().some(a=>a.icao===ic)){alert('Ese aeropuerto ya existe.');return}
 S.custom.push({icao:ic,iata:g('a').toUpperCase(),name:g('m'),city:g('c')||'N/D',country:g('p')||'N/D'});save();aptQ='';render()}
const SKBG_SEED={
elev:'3901 ft (1189 m) · temperatura de referencia 28 °C',
src:`AIP Colombia, AD 2 SKBG (Aerocivil / AIS Colombia).
Consultado el 08 OCT 2026 en una copia de terceros (atccol.com), NO en el sitio de Aerocivil. Páginas de distintas enmiendas:
- AD 2.2 y AD 2.3: AIRAC AMDT 67/24, 28 NOV 2024
- AD 2.12, 2.13, 2.17, 2.18, 2.23 y lista de cartas 2.24: AIRAC AMDT 70/26, 22 JAN 2026
- AD 2.19 y AD 2.20: AIRAC AMDT 69/25, 02 OCT 2025
Puede haber enmiendas posteriores. Verificar en el AIP vigente de Aerocivil.`,
rwy:`RWY 17/35 · 2102 x 45 m · asfalto · PCN 60/F/C/W/T
RWY 17: THR 3901 ft · BRG MAG 168° (GEO 159°)
RWY 35: THR 3854 ft · BRG MAG 348° (GEO 339°)
Distancias declaradas (AD 2.13), en metros:
RWY 17: TORA 2252 · TODA 2402 · ASDA 2252 · LDA 2102
RWY 35: TORA 2226 · TODA 2376 · ASDA 2226 · LDA 2102
Obs. RWY 17: contaminación por caucho, ejercer precaución.`,
freq:`TWR Palonegro: 118.300 MHz (alterna 118.050)
APP Bucaramanga: 119.000 MHz (alterna 119.400)
ATIS Bucaramanga: 127.750 MHz
Emergencia: 121.500 MHz
Horario de los servicios ATS en el AIP: 0000-0430 y 1030-2359
Radioayudas (AD 2.19): ILS CAT I RWY 35 · LOC IBGA 110.70 MHz · GP 330.20 MHz · DME CH44X
DVOR/DME PIE: 116.80 MHz (CH115X)`,
proc:`IAC (cartas de aproximación por instrumentos):
ILS Z / LOC Z RWY 35 · ILS Y / LOC Y RWY 35 · VOR RWY 35 · VOR A RWY 17 · RNP RWY 35 · RNP RWY 17
SID convencionales:
EJA2D, UBMU1A (RWY 35) · ESNU1F, MOGO1E, VOVG1A (RWY 35) · EJA1E, UBMU1B (RWY 17) · ESNU1G, MOGO1F, VOVG1B (RWY 17)
SID RNAV:
RWY 35: EJA2F, UBMU1C · ESNU2H · MOGO1B, UMKA1A, VOVG1C
RWY 17: EJA1G, MOGO1G, UMKA1B, VOVG1D · ESNU2J, UBMU2D
STAR:
MOGO2A, OPRO1A (RWY 35 y 17) · EJA1H, IVRI1A, POXO1H, TORA1Q, VOVG1E (RWY 35 y 17)
RNAV RWY 35: MOGO2C, OPRO1B, VOVG1F · IVRI1B, POXO2F, TORA1R, UMKA2C
RNAV RWY 17: EJA2C, MOGO2D, OPRO1C, POXO1J, VOVG1G · IVRI1C, TORA1S
Salidas y llegadas visuales (VAC): AZUFRADA, CHOCOA, CHUCURI, PANTANO, BARRANCA, RIO, MALAGA
Fixes de referencia: SIGOX, KILIB, ROLOV, POXOM, ESNUT, UBMUN, MOGOS, OPROG y PIE (DVOR/DME)
Sus coordenadas están en la carta de WPT de procedimientos PBN.`,
notes:`- Elevación 3901 ft. Pistas 17/35 de asfalto, 2102 x 45 m.
- RWY 35 cuenta con ILS CAT I publicado.
- Precaución por concentración de aves en la pista 17/35 (AD 2.23).
- CTR Bucaramanga: clase D, desde el suelo hasta 6000 ft AMSL. Altitud de transición 18000 ft (AD 2.17).
- Comunicaciones (AD 2.24): saliendo, primero TWR 118.3 y luego APP 119.0. Llegando, primero APP 119.0 y luego TWR 118.3.
- Los vuelos de instrucción los autoriza la torre y no se autorizan entre 0000-1200 y 2100-2359 UTC (AD 2.20).
- Consultar siempre el AIP, el AIRAC y los NOTAM vigentes.`};
function seedApt(){S.seeded=S.seeded||{};if(S.seeded.SKBG)return;const c=S.apt.SKBG;if(!c||!Object.values(c).some(v=>String(v).trim()))S.apt.SKBG=Object.assign({},SKBG_SEED);S.seeded.SKBG=1;save()}
function resetSkbg(){if(confirm('¿Reemplazar la ficha de SKBG por los datos del AIP? Se perderán los cambios que hayas hecho en esta ficha.')){S.apt.SKBG=Object.assign({},SKBG_SEED);save();render()}}
function saveApt(){const g=k=>$('#a_'+k).value.trim();S.apt[aptSel]={elev:g('elev'),src:g('src'),rwy:g('rwy'),freq:g('freq'),proc:g('proc'),notes:g('notes')};save();render();alert('Ficha guardada.')}
function delApt(){if(confirm('¿Eliminar este aeropuerto y su ficha?')){S.custom=S.custom.filter(a=>a.icao!==aptSel);delete S.apt[aptSel];save();aptSel=null;render()}}
const CT=['Airport','SID','STAR','Approach','Ground','Navigation'],LC=['Apuntes','Manuales','Cartas','Imágenes','Otros'];
let LIB=[],LOK=0,LERR=0,DB=null,vz={s:1,x:0,y:0},vd=null;
document.head.insertAdjacentHTML('beforeend','<style>#vw{position:fixed;inset:0;z-index:50;background:#050a12;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px)}#vw[hidden]{display:none}.vbar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;border-bottom:1px solid #233450}#vb{flex:1;position:relative;overflow:hidden;touch-action:none;cursor:grab}#vb img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;user-select:none}</style>');
document.addEventListener('keydown',e=>{if(e.key==='Escape')vX()});
function dbo(){return new Promise((res,rej)=>{if(DB)return res(DB);try{const r=indexedDB.open('fa_lib',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>{DB=r.result;res(DB)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
const dbp=(m,fn)=>dbo().then(d=>new Promise((res,rej)=>{const t=d.transaction('f',m),q=fn(t.objectStore('f'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}));
const dbPut=o=>dbp('readwrite',s=>s.put(o)),dbDel=id=>dbp('readwrite',s=>s.delete(id));
function libInit(){if(LOK)return libDraw();dbp('readonly',s=>s.getAll()).then(r=>{LIB=r||[];LOK=1;libDraw()}).catch(()=>{LERR=1;libDraw()})}
function itemH(o){return `<div class="card"><div class="row" style="justify-content:space-between"><span class="tag">${esc(o.cat)}</span><span class="mono" style="color:var(--am)">${esc(o.icao||'')}</span></div><h3 style="margin-top:8px;word-break:break-word">${esc(o.name)}</h3><div style="color:var(--mu);font-size:13px">${o.vig?'Vigencia: '+esc(o.vig)+' · ':''}Añadido ${o.added}</div><div class="row" style="margin-top:10px"><button class="btn" onclick="openF('${o.id}')">Abrir</button><button class="btn g" onclick="delF('${o.id}')">Eliminar</button></div></div>`}
function libDraw(){const car=view==='car',L=$(car?'#car_l':'#lib_l');if(!L)return;
 if(LERR){L.innerHTML='<div class="fb">Este navegador no permite guardar archivos aquí (almacenamiento bloqueado).</div>';return}
 const q=($(car?'#c_q':'#l_q').value||'').toLowerCase(),f=$(car?'#c_f':'#l_f').value,r=LIB.filter(o=>(o.kind==='car')===car&&(!f||o.cat===f)&&(o.name+o.icao+o.cat).toLowerCase().includes(q));
 L.innerHTML=r.length?r.map(itemH).join(''):'<div style="color:var(--mu)">Aún no hay archivos'+(f||q?' con ese filtro':'')+'.</div>'}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function save1(o){dbPut(o).then(()=>{LIB.push(o);libDraw()}).catch(()=>alert('No se pudo guardar en este navegador (espacio insuficiente o almacenamiento bloqueado).'))}
function upFiles(inp,mode){const car=mode==='car',cat=car?$('#c_t').value:$('#l_c').value,icao=car?$('#c_i').value.trim().toUpperCase():'',vig=car?$('#c_v').value.trim():'';
 if(car&&!vig){alert('Indica la vigencia o ciclo de la carta antes de subirla.');inp.value='';return}
 [...inp.files].forEach(f=>{if(f.size>15*1048576){alert(f.name+' supera 15 MB.');return}
  const r=new FileReader();r.onload=()=>save1({id:nid(),name:f.name,kind:mode,cat,icao,vig,type:f.type,data:r.result,added:new Date().toISOString().slice(0,10)});r.readAsDataURL(f)});inp.value=''}
function addNote(){const t=$('#l_nt').value.trim(),b=$('#l_nb').value.trim();if(!t||!b){alert('Escribe el título y el texto.');return}
 save1({id:nid(),name:t,kind:'lib',cat:'Apuntes',icao:'',vig:'',type:'text/note',data:b,added:new Date().toISOString().slice(0,10)});$('#l_nt').value='';$('#l_nb').value=''}
function delF(id){if(confirm('¿Eliminar este archivo?'))dbDel(id).then(()=>{LIB=LIB.filter(o=>o.id!==id);libDraw()})}
function vA(){const i=$('#vi');if(i)i.style.transform=`translate(${vz.x}px,${vz.y}px) scale(${vz.s})`}
function vFit(){const b=$('#vb'),i=$('#vi');if(!i||!i.naturalWidth)return;const s=Math.min(b.clientWidth/i.naturalWidth,b.clientHeight/i.naturalHeight,1);vz={s,x:(b.clientWidth-i.naturalWidth*s)/2,y:(b.clientHeight-i.naturalHeight*s)/2};vA()}
function vZat(mx,my,f){const ns=Math.min(12,Math.max(.05,vz.s*f));vz.x=mx-(mx-vz.x)*ns/vz.s;vz.y=my-(my-vz.y)*ns/vz.s;vz.s=ns;vA()}
function vZ(f){const b=$('#vb');vZat(b.clientWidth/2,b.clientHeight/2,f)}
function vFs(){try{const v=$('#vw');(document.fullscreenElement?document.exitFullscreen():v.requestFullscreen()).catch(()=>{})}catch(e){}}
function vX(){const v=$('#vw');if(v)v.hidden=true}
function openF(id){const o=LIB.find(x=>x.id===id);if(!o)return;let v=$('#vw');
 if(!v){document.body.insertAdjacentHTML('beforeend','<div id="vw" hidden></div>');v=$('#vw')}
 const img=o.type.startsWith('image/'),tools=img?`<button class="btn g" onclick="vZ(1.25)">Acercar</button><button class="btn g" onclick="vZ(.8)">Alejar</button><button class="btn g" onclick="vFit()">Ajustar</button>`:'';
 v.innerHTML=`<div class="vbar"><span class="mono" style="color:var(--am);word-break:break-all">${esc(o.name)}</span><span class="row">${tools}<button class="btn g" onclick="vFs()">Pantalla completa</button><button class="btn" onclick="vX()">Cerrar</button></span></div><div id="vb"></div>`;v.hidden=false;const b=$('#vb');
 if(img){b.innerHTML=`<img id="vi" alt="${esc(o.name)}" draggable="false" src="${o.data}">`;$('#vi').onload=vFit;
  b.onwheel=e=>{e.preventDefault();const r=b.getBoundingClientRect();vZat(e.clientX-r.left,e.clientY-r.top,e.deltaY<0?1.15:.87)};
  b.onpointerdown=e=>{vd={px:e.clientX,py:e.clientY,x:vz.x,y:vz.y};b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(vd){vz.x=vd.x+e.clientX-vd.px;vz.y=vd.y+e.clientY-vd.py;vA()}};b.onpointerup=()=>{vd=null}}
 else if(o.type==='application/pdf'){b.style.cursor='default';fetch(o.data).then(r=>r.blob()).then(bl=>{b.innerHTML=`<iframe src="${URL.createObjectURL(bl)}" style="width:100%;height:100%;border:0;background:#fff"></iframe>`}).catch(()=>{b.innerHTML='<div class="fb">No se pudo mostrar el PDF en esta página.</div>'})}
 else{b.style.cursor='default';b.style.overflow='auto';const show=t=>{b.innerHTML=`<pre class="mono" style="white-space:pre-wrap;padding:20px;max-width:780px;margin:0 auto">${esc(t)}</pre>`};o.type==='text/note'?show(o.data):fetch(o.data).then(r=>r.text()).then(show)}}
document.head.insertAdjacentHTML('beforeend','<style>#wl{position:fixed;inset:0;z-index:60;background:rgba(5,10,18,.95);display:flex;padding:16px;overflow:auto}#wl .wb{background:var(--pnl);border:1px solid var(--ln);border-top:3px solid var(--am);border-radius:6px;max-width:580px;width:100%;padding:24px;margin:auto}#wl ul{margin:10px 0 0;padding-left:20px}#wl li{margin:9px 0;color:var(--mu);font-size:14px}#wl li b{color:var(--tx)}.wr{margin-top:16px;border:1px solid var(--rd);border-left:5px solid var(--rd);background:rgba(229,72,77,.12);border-radius:5px;padding:14px 16px}.wr h2{display:flex;align-items:center;gap:10px;margin:0 0 6px;font-size:16px;letter-spacing:.04em;color:var(--rd)}.wr p{margin:10px 0 0;font-size:14px;line-height:1.55}.wr b{color:#fff}</style>');
const hello=()=>{const h=new Date().getHours();return h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'};
// Pantalla de bienvenida: pide el nombre en el primer ingreso y muestra el aviso de alcance.
function welcome(edit){welcomeClose();
 document.body.insertAdjacentHTML('beforeend',`<div id="wl" role="dialog" aria-modal="true" aria-labelledby="wt"><div class="wb">
 <div class="cap">${edit?'PERFIL':'PRIMER INGRESO'}</div><h1 id="wt" style="font-size:24px;margin:6px 0 16px">${edit?'Cambiar nombre':'Bienvenido a My Flight Academy'}</h1>
 <label for="wn">¿Cómo te llamas?</label><input id="wn" maxlength="30" autocomplete="given-name" placeholder="Tu nombre" value="${esc(S.name)}">
 <div class="wr" role="alert"><h2><svg class="ic" viewBox="0 0 24 24" style="width:22px;height:22px"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>OJO: LEE ESTO ANTES DE EMPEZAR</h2>
 <p><b>Esto no reemplaza una escuela de aviación.</b> Es solo una introducción a este mundo apasionante de la aviación. Todo lo que se enseña en una escuela certificada, con instructores y práctica real, sigue siendo indispensable.</p>
 <p><b>Con esta información no puedes tomar un avión e ir a volar. No.</b> Terminar estas lecciones no te habilita para volar: hacerlo exige formación certificada, instrucción práctica con un instructor de vuelo y la licencia que pida la autoridad aeronáutica de tu país.</p>
 <p><b>La información varía según el avión.</b> La mayor parte del contenido está ambientada en aviones conocidos, como la Cessna 172 o el Airbus A320. Los procedimientos, las velocidades y las configuraciones cambian según el modelo, el fabricante y su manual de vuelo.</p></div>
 <div class="card" style="margin-top:16px;background:var(--pnl2)"><div class="cap">ADEMÁS, TEN EN CUENTA</div><ul>
 <li><b>Qué es esta plataforma.</b> Un espacio de estudio personal para aprender los fundamentos de aviación con la meta de llegar a piloto privado y piloto comercial: fundamentos de vuelo, navegación, meteorología, comunicaciones e instrumentos.</li>
 <li><b>Licencias.</b> Los requisitos (horas, edad, certificado médico, exámenes) los define la autoridad aeronáutica de cada país. Consúltalos siempre en fuentes oficiales.</li>
 <li><b>Simulador y datos reales.</b> Las horas y los procedimientos de simulador no equivalen a vuelo real. Cartas, frecuencias y procedimientos reales deben tomarse de las publicaciones oficiales vigentes, y esta plataforma no sirve para navegar.</li></ul></div>
 ${edit?'':'<label class="chk" style="color:var(--tx);margin-top:14px"><input id="wk" type="checkbox"> He leído la advertencia y entiendo que esto es solo una introducción.</label>'}
 <div class="row" style="margin-top:18px"><button id="wg" class="btn" ${edit&&(S.name||'').length>=2?'':'disabled'} onclick="welcomeGo()">${edit?'Guardar':'Entrar a la academia'}</button>${edit?'<button class="btn g" onclick="welcomeClose()">Cancelar</button>':''}</div></div></div>`);
 const i=$('#wn'),chk=()=>{const k=$('#wk');$('#wg').disabled=!(i.value.trim().length>=2&&(!k||k.checked))};
 i.oninput=chk;if($('#wk'))$('#wk').onchange=chk;
 i.onkeydown=e=>{if(e.key==='Enter'&&!$('#wg').disabled)welcomeGo();if(e.key==='Escape'&&edit)welcomeClose()};i.focus()}
function welcomeClose(){const w=$('#wl');if(w)w.remove()}
function welcomeGo(){const v=$('#wn').value.trim().slice(0,30),k=$('#wk');if(v.length<2||(k&&!k.checked))return;S.name=v;save();welcomeClose();render()}
function startExam(ph){if(!EXAMS[ph])return;examState={ph,i:0,s:0,miss:[]};render();scrollTo(0,0)}
const TOPIC_INFO={"Partes del avión": {"tags": "Fuselaje · Alas · Empenaje","d": "Conoce las principales estructuras, superficies de control y componentes de una aeronave."},"Controles de vuelo": {"tags": "Alerones · Elevador · Rudder","d": "Aprenderás cómo los controles primarios modifican el movimiento de la aeronave."},"Pitch, Roll y Yaw": {"tags": "Cabeceo · Alabeo · Guiñada","d": "Comprende los tres ejes del avión y cómo se combinan en un viraje."},"Flaps y Trim": {"tags": "Flaps · Trim · VFE","d": "Descubre cómo se modifica la sustentación y cómo se reducen las fuerzas sobre los controles."},"Cuatro fuerzas del vuelo": {"tags": "Sustentación · Peso · Empuje · Resistencia","d": "Entiende cómo se equilibran las fuerzas que mantienen a un avión en vuelo."},"Preflight inspection": {"tags": "Inspección · Documentos · Combustible","d": "Aprende por qué y cómo se revisa una aeronave antes de cada vuelo."},"Checklists": {"tags": "Listas · Disciplina · Procedimientos","d": "Descubre el papel de las listas de verificación en la operación segura."},"Taxi y Takeoff": {"tags": "Rodaje · Alineación · Despegue","d": "Recorre las fases de rodaje y despegue y las decisiones que las acompañan."},"Climb, Cruise, Descent": {"tags": "Ascenso · Crucero · Descenso","d": "Estudia las fases del vuelo entre el despegue y la aproximación."},"Approach y Landing": {"tags": "Aproximación · Final · Aterrizaje","d": "Entiende cómo se prepara y se ejecuta un aterrizaje."},"Heading, Track, Bearing": {"tags": "Rumbo · Derrota · Marcación","d": "Distingue los conceptos básicos de dirección en la navegación aérea."},"VOR, NDB, GPS": {"tags": "VOR · NDB · GPS","d": "Conoce las principales ayudas y sistemas de navegación."},"Waypoints y Fixes": {"tags": "Waypoints · Fixes · Rutas","d": "Aprende cómo se definen los puntos y las rutas de un vuelo."},"Flight planning": {"tags": "Ruta · Combustible · Tiempo","d": "Descubre cómo se planea un vuelo de principio a fin."},"Presión, QNH, QFE": {"tags": "Presión · QNH · QFE","d": "Comprende cómo el ajuste de presión afecta la lectura del altímetro."},"Viento y visibilidad": {"tags": "Viento · Visibilidad · Nubes","d": "Aprende cómo el viento y la visibilidad condicionan el vuelo."},"METAR y TAF": {"tags": "METAR · TAF · Interpretación","d": "Aprende a leer los reportes y pronósticos meteorológicos de aeródromo."},"Phraseology": {"tags": "Fraseología · Inglés aeronáutico · Claridad","d": "Aprende el lenguaje estándar de las comunicaciones aeronáuticas."},"ATIS, Ground, Tower": {"tags": "ATIS · Ground · Tower","d": "Conoce las dependencias con las que se comunica un piloto en un aeródromo."},"Readback y emergencias": {"tags": "Readback · Mayday · Pan-Pan","d": "Practica cómo se confirman las instrucciones y cómo se comunica una emergencia."},"Instrumentos \"six pack\"": {"tags": "Velocidad · Altitud · Actitud","d": "Identifica los instrumentos básicos y lo que indica cada uno."},"PFD y MFD/ND": {"tags": "PFD · MFD · ND","d": "Conoce las pantallas de la cabina de cristal."},"Fundamentos IFR": {"tags": "Reglas IFR · Instrumentos · Mínimos","d": "Introduce el vuelo por instrumentos y sus conceptos básicos."},"ILS y aproximaciones": {"tags": "ILS · Localizer · Glideslope","d": "Estudia cómo se guía una aproximación por instrumentos."},"Holding y missed approach": {"tags": "Holding · Aproximación frustrada","d": "Aprende los procedimientos de espera y de aproximación frustrada."},"FMC/MCDU y Autopilot": {"tags": "FMC · MCDU · Autopilot","d": "Conoce los sistemas de gestión de vuelo y piloto automático de los aviones comerciales."},"SOP y cockpit procedures": {"tags": "SOP · Procedimientos · Tripulación","d": "Entiende cómo se estandarizan los procedimientos en cabina."}};
const MES=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtD=iso=>{const m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+' '+MES[+m[2]-1]:'—'};
const dmy=d=>{const m=String(d).match(/(\d+)\D+(\d+)\D+(\d{4})/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):''};
const durFmt=m=>{m=+m||0;return m>=60?Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min':m>0?m+' min':''};
function topicList(){let n=0;return PHASES.flatMap(p=>p.t.map((t,i)=>({p,i,t,n:++n,done:!!S.done[key(p.id,t)]})))}
function openTopic(pid,i){const ph=PHASES.find(x=>x.id===pid);go('acad');openL(pid,ph.t[i])}
function recent(sim){const ev=[];
 if(!sim)S.exams.forEach(e=>{const f=e.ph&&PHASES.find(x=>x.id===e.ph);ev.push({d:examIso(e),ts:e.ts||0,t:e.ph?'Examen de la Fase '+e.ph:'Examen general (versión anterior)',x:`${f?esc(f.n)+' · ':''}Resultado: <span class="mono">${e.s}/${e.n}</span>`})});
 if(sim)S.logs.forEach(l=>ev.push({d:l.d,ts:0,t:'Vuelo registrado',x:`${l.kind==='SIMULADOR'?'Simulador':'Vuelo real'} · <span class="mono">${esc(l.dep)} → ${esc(l.arr)}</span> · ${esc(l.ac)}${durFmt(l.dur)?' · '+durFmt(l.dur):''}`}));
 if(!sim)(S.act||[]).forEach(a=>ev.push({d:a.d,ts:a.ts||0,t:a.ty==='done'?'Lección completada':'Lección iniciada',x:esc(String(a.k).split('|')[1])}));
 return ev.filter(e=>e.d).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.ts-a.ts).slice(0,5)}
function refData(){const d=S.apt.SKBG||{},m=String(d.rwy||'').match(/RWY\s*(\d{2})\s*\/\s*(\d{2})/i),e=String(d.elev||'').match(/(\d[\d.,]*)\s*ft/i),a=allApt().find(x=>x.icao==='SKBG')||{};
 return{icao:a.icao||'SKBG',iata:a.iata||'',name:a.name||'',city:a.city||'',country:a.country||'',rwy:m?m[1]+' / '+m[2]:'—',elev:e?e[1]+' FT':'—'}}
function dashHero(t,cur){
 if(!cur){const ns=nextStep();return `<div class="card hero dh"><div class="cap">FORMACIÓN AERONÁUTICA</div><h2 class="dh-title" style="margin-top:12px">${ns.type==='exam'?'Lecciones disponibles completadas':'Contenido disponible completado'}</h2><p class="dh-desc">${ns.type==='exam'?`Te falta ${ns.retry?'repetir':'realizar'} el examen de la Fase ${ns.p.id}.`:'Has terminado el contenido disponible. Las próximas fases se añadirán más adelante.'}</p><div class="bar"><i style="width:${t}%"></i></div><button class="btn" onclick="go('route')">Continuar entrenamiento</button></div>`}
 const ph=cur.p,done=ph.t.filter(q=>S.done[key(ph.id,q)]).length,i=TOPIC_INFO[cur.t]||{d:''};
 return `<div class="card hero dh"><div class="row" style="justify-content:space-between"><div class="cap">FORMACIÓN AERONÁUTICA</div><span class="tag">FASE ${ph.id}</span></div>
  <div class="dh-main"><div><div class="dh-lbl">Lección actual</div><h2 class="dh-title">${esc(cur.t)}</h2>${i.d?`<p class="dh-desc">${esc(i.d)}</p>`:''}
  <div class="dh-meta"><span class="mono">${done} de ${ph.t.length}</span> temas completados · Fase ${ph.id} — ${esc(ph.n)}</div></div>
  <div class="dh-pct"><div class="big">${t}%</div><div class="cap">PROGRESO GENERAL</div></div></div>
  <div class="bar"><i style="width:${t}%"></i></div><button class="btn" onclick="openTopic(${ph.id},${cur.i})">Continuar entrenamiento</button></div>`}
function dashNext(x){
 if(!x)return `<div class="card nx"><div class="cap">PRÓXIMO ENTRENAMIENTO</div><p class="nx-desc" style="margin-bottom:0">No quedan lecciones disponibles por estudiar.</p></div>`;
 // Próximo entrenamiento = la lección en la que vas: la primera del plan que aún no has completado.
 const i=TOPIC_INFO[x.t]||{tags:'',d:''},ok=!!LESSONS[x.t],k=key(x.p.id,x.t),started=(S.act||[]).some(a=>a.k===k&&a.ty==='start');
 return `<div class="card nx"><div class="row" style="justify-content:space-between"><div class="cap">PRÓXIMO ENTRENAMIENTO</div><span class="tag">FASE ${x.p.id}</span></div>
  <div class="nx-row"><div class="nx-num mono">${String(x.n).padStart(2,'0')}</div><div><h3 class="nx-title">${esc(x.t)}</h3>${i.tags?`<div class="nx-tags mono">${esc(i.tags)}</div>`:''}</div></div>
  ${i.d?`<p class="nx-desc">${esc(i.d)}</p>`:''}
  <div class="row" style="justify-content:space-between"><span class="tag ${ok?'real':''}">${ok?(started?'EN CURSO':'DISPONIBLE'):'PRÓXIMAMENTE'}</span><button class="btn g" onclick="openTopic(${x.p.id},${x.i})">Estudiar</button></div></div>`}
function dashAct(sim){const ev=recent(sim);
 if(!ev.length)return `<div class="card"><div class="act-t">Sin actividad registrada todavía.</div><div class="act-x">${sim?'Cuando registres un vuelo en el Diario, aparecerá aquí.':'Cuando estudies una lección o presentes un examen, aparecerá aquí.'}</div></div>`;
 return `<div class="card">`+ev.map(e=>`<div class="act-i"><div class="act-d mono">${fmtD(e.d)}</div><div><div class="act-t">${e.t}</div><div class="act-x">${e.x}</div></div></div>`).join('')+`</div>`}
function dashRef(){const r=refData(),c=(l,v,k)=>`<div><div class="cap">${l}</div><div class="mono ${k||''}">${esc(v)}</div></div>`;
 return `<div class="card ref"><div><div class="cap">REFERENCIA OPERACIONAL</div><div class="mono code">${esc(r.icao)}</div><h3 style="margin:2px 0">${esc(r.name)}</h3><div style="color:var(--mu)">${esc(r.city)}, ${esc(r.country)}</div></div>
  <div class="ref-d">${c('ICAO',r.icao,'am')}${c('IATA',r.iata)}${c('PISTA',r.rwy)}${c('ELEVACIÓN',r.elev)}</div>
  <button class="btn g" onclick="go('apt');aptSel='SKBG';render()">Abrir ficha de estudio</button></div>`}
document.head.insertAdjacentHTML('beforeend','<style>.dash h2{margin:26px 0 12px}.dh{padding:24px}.dh-main{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-top:14px}.dh-lbl{color:var(--mu);font-size:13px}.dh-title{margin:4px 0 8px;font-size:clamp(22px,3vw,28px);line-height:1.2}.dh-desc{margin:0 0 10px;max-width:62ch;opacity:.92}.dh-meta{color:var(--mu);font-size:13.5px}.dh-meta .mono{color:var(--am)}.dh-pct{text-align:right;flex-shrink:0}.dh-pct .big{font-size:44px;line-height:1}.dash .hero .bar{margin:16px 0}.stats4{display:grid;gap:14px;grid-template-columns:repeat(4,minmax(0,1fr))}.stat{display:block;width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer;transition:border-color .15s,background .15s}.stat:hover{border-color:var(--am);background:var(--pnl2)}.stat:focus-visible{outline:2px solid var(--bl);outline-offset:2px}.stat .big{margin-top:8px}.stat-sub{color:var(--mu);font-size:13px;margin-top:6px}.dh-flt{font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dh-u{font-size:16px;color:var(--mu)}.dcols{display:grid;gap:18px;grid-template-columns:1fr 1fr;align-items:start}.nx-row{display:flex;gap:14px;align-items:center;margin:12px 0 8px}.nx-num{font-size:34px;line-height:1;color:var(--am)}.nx-title{margin:0;font-size:16px;letter-spacing:.06em;text-transform:uppercase}.nx-tags{font-size:12.5px;color:var(--mu);margin-top:3px}.nx-desc{color:var(--mu);margin:6px 0 14px;font-size:14px}.act-i{display:flex;gap:14px;padding:10px 0;border-bottom:1px solid var(--ln)}.act-i:first-child{padding-top:0}.act-i:last-child{border-bottom:0;padding-bottom:0}.act-d{color:var(--am);min-width:56px;font-size:13px}.act-t{font-weight:600}.act-x{color:var(--mu);font-size:13.5px}.act-x .mono{color:var(--tx)}.act-none .act-d{color:var(--mu)}.ref{display:flex;flex-wrap:wrap;gap:18px 32px;align-items:center;justify-content:space-between}.ref .code{font-size:28px;color:var(--am);line-height:1.2}.ref-d{display:grid;grid-template-columns:repeat(4,auto);gap:6px 28px}.ref-d .mono{font-size:18px}.ref-d .am{color:var(--am)}.nx-req{margin:0 0 14px;font-size:13px;color:var(--mu);border-left:2px solid var(--ln);padding-left:10px}.nx-req b{color:var(--tx);font-weight:600}.dash .btn:disabled{opacity:.4;cursor:not-allowed}.dash .btn.g:disabled:hover{border-color:var(--ln);color:var(--tx)}.dash .btn.g{transition:border-color .15s,color .15s}.dash .btn.g:hover{border-color:var(--am);color:var(--am)}@media(max-width:1000px){.stats4{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:900px){.dcols{grid-template-columns:1fr}}@media(max-width:760px){.stats4{grid-template-columns:1fr}.dh-main{flex-direction:column;align-items:flex-start}.dh-pct{text-align:left}.ref-d{grid-template-columns:repeat(2,auto)}.dh{padding:18px}}</style>');
// --- Exámenes por fase: el historial (S.exams) conserva todos los resultados; cada uno lleva su fase (ph) ---
const examQ=()=>(examState&&EXAMS[examState.ph])||[];
const examIso=e=>e.iso||dmy(e.d);
const lastExam=ph=>S.exams.filter(e=>e.ph===ph).slice(-1)[0];
function examLabel(e){if(!e.ph)return 'Examen general (versión anterior)';const f=PHASES.find(x=>x.id===e.ph);return 'Examen de la Fase '+e.ph+(f?' — '+f.n:'')}
function delExams(){if(confirm('¿Borrar todo el historial de exámenes? Esta acción no se puede deshacer.')){S.exams=[];save();render()}}
document.head.insertAdjacentHTML('beforeend','<style>.rt h2{margin:22px 0 12px}.rt-p{margin-bottom:16px;transition:border-color .2s}.rt-p h2{margin:2px 0 6px;font-size:19px}.rt-curp{border-color:#3a557f}.rt-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.rt-d{margin:0;color:var(--mu);max-width:70ch;font-size:14px}.rt-pg{margin:14px 0 4px}.rt-pg .bar{margin:6px 0}.rt-sub{color:var(--mu);font-size:13px}.rt-ls{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px}.rt-l{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:var(--pnl2);border:1px solid var(--ln);border-radius:6px;padding:11px 14px;color:var(--tx);font:inherit;cursor:pointer;transition:border-color .15s,background .15s}.rt-l:hover{border-color:var(--am)}.rt-l:focus-visible{outline:2px solid var(--bl);outline-offset:2px}.rt-l.rt-cur{border-color:var(--am);box-shadow:inset 3px 0 0 var(--am)}.rt-n{color:var(--mu);min-width:24px}.rt-t{flex:1;font-weight:600;min-width:0}.rt-s{display:inline-flex;align-items:center;gap:6px;font:600 11px JetBrains Mono,monospace;letter-spacing:.04em;color:var(--mu);white-space:nowrap}.rt-s .ic{width:16px;height:16px}.rt-doing{color:var(--am)}.rt-done{color:var(--gr)}.tag.rt-doing{border-color:var(--am)}.tag.rt-done{border-color:var(--gr)}.rt-ex{margin-top:14px;border:1px solid var(--ln);border-radius:6px;padding:14px 16px;background:#0b1424}.rt-ex.rt-cur{border-color:var(--am)}.rt-et{margin:2px 0 4px;font-size:16px}.tag.rt-e-done{color:var(--am);border-color:var(--am)}.tag.rt-e-passed{color:var(--gr);border-color:var(--gr)}.rt-soon{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.rt-soon h2{font-size:17px}.rt-det{margin-top:16px}.rt-det summary{cursor:pointer;color:var(--mu);padding:6px 0}.rt-det summary:hover{color:var(--tx)}@media(max-width:760px){.rt-l{flex-wrap:wrap}.rt-s{width:100%;padding-left:38px}.rt-h{flex-direction:column}}</style>');
function toggle(k){S.done[k]=!S.done[k];S.act=S.act||[];if(S.done[k])S.act.push({k,ty:'done',d:today(),ts:Date.now()});else S.act=S.act.filter(a=>!(a.k===k&&a.ty==='done'));save();render()}
function openL(p,t){lesson={p,t};const k=key(p,t);S.act=S.act||[];if(LESSONS[t]&&!S.act.some(a=>a.k===k&&a.ty==='start')){S.act.push({k,ty:'start',d:today(),ts:Date.now()});save()}render()}
function copyTxt(id,b){const t=($('#'+id)||{}).textContent||'',ok=()=>{if(b){const o=b.textContent;b.textContent='¡Copiado!';setTimeout(()=>{b.textContent=o},1500)}};try{navigator.clipboard.writeText(t).then(ok,()=>{fb()})}catch(e){fb()}function fb(){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');ok()}catch(e){}x.remove()}}
function setZone(z){zone=z;try{localStorage.setItem('fa_zone',z)}catch(e){}}
function switchZone(z){closeNav();aptSel=null;setZone(z);go('dash')}
function zoneSw(h){const on=z=>zone===z&&view!=='home';return `<div class="zsw${h?' zsw-h':''}" role="group" aria-label="Zona de la aplicación">`+[['acad','Académico','acad'],['sim','Simuladores','plane']].map(z=>`<button class="${on(z[0])?'on':''}" aria-label="${z[1]}" aria-pressed="${on(z[0])}" onclick="switchZone('${z[0]}')">${ic(z[2])}<span class="lb">${z[1]}</span></button>`).join('')+`</div>`}
function tbZone(){const tb=$('#tb');if(!tb)return;if(!$('#tbz'))tb.insertAdjacentHTML('beforeend','<div id="tbz"></div>');$('#tbz').innerHTML=zoneSw(1)}
document.head.insertAdjacentHTML('beforeend','<style>.zsw{display:flex;flex-direction:column;gap:2px;margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid var(--ln)}#tbz{margin-left:auto}.zsw-h{flex-direction:row;gap:4px;margin:0;padding:0;border:0}#tb .zsw-h button{display:flex;align-items:center;gap:6px;background:none;border:1px solid var(--ln);color:var(--mu);padding:4px 9px;border-radius:6px;font:inherit;font-size:12.5px;cursor:pointer}#tb .zsw-h button.on{color:var(--tx);border-color:var(--am);background:var(--pnl2)}#tb .zsw-h .ic{width:14px;height:14px}.zhome{display:grid;gap:18px;grid-template-columns:repeat(2,minmax(0,1fr))}.zc{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:24px}.zc-l{margin:8px 0 16px;padding-left:18px;color:var(--mu);font-size:14px}.zc .btn{margin-top:auto}@media(max-width:760px){.zhome{grid-template-columns:1fr}}@media(max-width:480px){.tb-t{display:none}}</style>');
function go(v){if(typeof _wStopRaf==='function')_wStopRaf();if(ZONE_OF[v])setZone(ZONE_OF[v]);if(v==='dash'&&!zone)v='home';view=v;lesson=null;if(v!=='exam')examState=null;render();scrollTo(0,0)}
function render(){
 if(view==='exam'&&examState&&examState.i>=examQ().length&&!examState.saved){examState.saved=1;S.exams.push({ph:examState.ph,d:new Date().toLocaleDateString('es-CO'),iso:today(),ts:Date.now(),s:examState.s,n:examQ().length,miss:[...new Set(examState.miss)]});save()}
$('#nav').innerHTML=`<div class="brand">${ic('plane')}<span class="lb">Flight Academy</span></div>`+zoneSw()+((view==='home'||!zone)?NAV_ZONES.home:NAV_ZONES[zone]).map(g=>`<div class="nG" role="group" aria-label="${g[0]}"><div class="ng">${g[0]}</div>`+g[1].map(n=>`<button class="${view===n[0]?'on':''}" aria-label="${n[1]}"${view===n[0]?' aria-current="page"':''} onclick="closeNav();aptSel=null;go('${n[0]}')">${ic(n[2])}<span class="lb">${n[1]}</span></button>`).join('')+`</div>`).join('')+`<button id="col" aria-label="${$('#nav').classList.contains('c')?'Expandir menú':'Contraer menú'}" onclick="toggleNav()">${ic('pclose')}${ic('popen')}<span class="lb">Contraer menú</span></button>`;
  tbZone();document.body.classList.toggle('is-home',view==='home');
 $('#main').innerHTML=`<section class="sec">${V[view]()}</section>`;
  if(view==='navi')calcW();if(view==='met')decM();if(view==='lib'||view==='car')libInit();if(typeof authPostRender==='function')authPostRender()}
 // ---------- Menú lateral: contraer (se recuerda), panel en móvil y tooltips ----------
function toggleNav(){const n=$('#nav'),c=n.classList.toggle('c');try{localStorage.setItem('fa_nav',c?'1':'0')}catch(e){}$('#col').setAttribute('aria-label',c?'Expandir menú':'Contraer menú');tip()}
function openNav(){$('#nav').classList.add('open');$('#nbk').classList.add('show');$('#mb').setAttribute('aria-expanded','true')}
function closeNav(){$('#nav').classList.remove('open');$('#nbk').classList.remove('show');$('#mb').setAttribute('aria-expanded','false')}
function tip(b){const t=$('#ntip'),n=$('#nav');if(!b||!n.classList.contains('c')||innerWidth<=760){t.style.display='none';return}const r=b.getBoundingClientRect();t.textContent=b.getAttribute('aria-label');t.style.left=(r.right+10)+'px';t.style.top=(r.top+r.height/2)+'px';t.style.display='block'}
try{if(localStorage.getItem('fa_nav')==='1')$('#nav').classList.add('c')}catch(e){}
document.body.insertAdjacentHTML('beforeend','<div id="ntip" role="tooltip"></div>');
$('#nav').addEventListener('mouseover',e=>tip(e.target.closest('button')));$('#nav').addEventListener('mouseleave',()=>tip());
$('#nav').addEventListener('focusin',e=>tip(e.target.closest('button')));$('#nav').addEventListener('focusout',()=>tip());
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()});
addEventListener('resize',()=>{if(innerWidth>760)closeNav()});
render();
if(!S.name)welcome(false); // primer ingreso: pedir nombre y mostrar el aviso