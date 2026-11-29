# My Career · Guía de recursos

My Career no dibuja aviones. Todo lo que ves del avión sale de **videos y fotos reales** que tú colocas aquí.
Mientras faltan, el escenario muestra una atmósfera provisional (cielo, horizonte y luces de pista).
En la ventana **Escenario → Comprobar** del propio menú ves qué archivos ya detecta y cuáles faltan.

Es normal ver errores 404 en la consola del navegador por los archivos que aún no existen.

## 1. Lo mínimo para una buena primera impresión (9 archivos)

| Archivo | Para qué | Qué buscar |
|---|---|---|
| `assets/video/intro/intro_taxi.mp4` | Introducción (3 s) | Avión comercial **rodando** por el aeropuerto, cámara estable, 5–10 s |
| `assets/photo/intro/intro_taxi.jpg` | Póster de la intro | Un fotograma de ese mismo video |
| `assets/video/scenes/intl_dawn_clear_01.mp4` | Escenario al **amanecer** | Aeropuerto/avión comercial con luz de amanecer |
| `assets/video/scenes/intl_day_clear_01.mp4` | Escenario de **día** | Avión en plataforma, pista o despegue a pleno sol |
| `assets/video/scenes/intl_dusk_clear_01.mp4` | Escenario al **atardecer** | Hora dorada, avión comercial en tierra |
| `assets/video/scenes/intl_night_clear_01.mp4` | Escenario de **noche** | Avión con luces, plataforma o pista iluminada |
| `assets/photo/scenes/intl_{hora}_clear_01.jpg` ×4 | Foto de cada escena (respaldo y equipos lentos) | Un fotograma de cada video |

`{hora}` = `dawn`, `day`, `dusk` o `night`. Todas las rutas son relativas a la carpeta `career/`.

Si solo tienes fotos (sin video) también funciona: se muestran con un movimiento lento de cámara.
Si solo tienes video, también: se usa su primer fotograma en el modo Ligero.

**Composición:** deja el avión hacia el centro-derecha. La izquierda queda oscurecida para el texto y el menú.

### Opcionales (variedad)
- `intl_{hora}_clear_02.mp4/.jpg`: segunda escena por hora. Con rendimiento Alto, el escenario cambia solo cada ~75 s.
- **Aeropuerto base** (después de conseguir empleo): en `js/scenes.config.js`, descomenta la línea de ejemplo y
  añade archivos `base_{ICAO}_{hora}_clear_01.mp4/.jpg`, por ejemplo `base_SKBG_dusk_clear_01.mp4`.
  Se priorizan cuando el estado de carrera tiene `baseIcao` (70 % base, 20 % relacionados, 10 % otros).
- **Clima:** no necesitas un video por clima. Nublado, lluvia y niebla se superponen a tus escenas "clear".
- Si falta la hora pedida, se usa la hora más cercana con un ajuste de color.

## 2. Dónde conseguirlos

Bancos con material gratuito: **Pexels Videos**, **Pixabay**, **Coverr**, **Mixkit**.
Búsquedas útiles (en inglés rinden más): `airplane taxiing airport`, `airliner taxi sunset`, `airport apron night`,
`commercial aircraft runway dawn`, `aircraft pushback`, `airport ground operations`.
Evita clips con marcas visibles, personas reconocibles o aviones militares/pequeños.
**Revisa la licencia de cada archivo** antes de publicar el proyecto; eso es responsabilidad tuya.

## 3. Cómo prepararlos (rinden mejor en equipos con gráficos integrados)

Requiere [ffmpeg](https://ffmpeg.org/). Video 1080p, 10–20 s, sin audio:

```bash
ffmpeg -i original.mp4 -t 15 -vf "scale=-2:1080,fps=30" -c:v libx264 -crf 25 -preset slow -an -movflags +faststart intl_dusk_clear_01.mp4
ffmpeg -i intl_dusk_clear_01.mp4 -ss 2 -frames:v 1 -q:v 3 intl_dusk_clear_01.jpg
```

Metas: video **≤ 8 MB**, foto **≤ 400 KB** (1920×1080). Para la intro, recorta ~5 s y deja el avión visible desde el primer segundo.

## 4. Audio (cuatro controles independientes)

Formato **MP3**. Si falta un archivo, esa categoría queda en silencio y aparece «Sin archivo» en el panel Sonido.

| Archivo | Categoría | Qué buscar |
|---|---|---|
| `assets/audio/ambient/airport_ambience.mp3` | Ambiente aeroportuario | Bucle de 1–2 min: turbinas lejanas, plataforma, anuncios difusos. Que empalme sin corte |
| `assets/audio/music/menu_theme.mp3` | Música cinematográfica | Tema instrumental sereno/épico, 2–3 min, sin voz |
| `assets/audio/ui/hover.mp3` | Interfaz | Tic muy corto (<80 ms), suave |
| `assets/audio/ui/select.mp3` | Interfaz | Clic de selección (~150 ms) |
| `assets/audio/ui/confirm.mp3` | Interfaz | Confirmación ascendente (~300 ms) |
| `assets/audio/ui/back.mp3` | Interfaz | Retroceso descendente (~200 ms) |
| `assets/audio/ui/open.mp3` | Interfaz | Barrido corto al abrir paneles y en el título (~300 ms) |

Fuentes: **freesound.org** (filtra por CC0), **Pixabay Music/Sound effects**, **Mixkit**. Revisa licencias.
Hasta que pongas los efectos de interfaz, se usan sonidos sintetizados muy suaves (marcados «Sonido provisional»).
El navegador solo permite audio tras un clic o tecla del usuario; My Career lo activa con el primer gesto.

## 5. Cómo se activan los cambios
Guarda los archivos, recarga la página (Ctrl+F5) y vuelve a entrar. No hay que tocar código,
salvo para añadir aeropuertos base (`js/scenes.config.js`).
