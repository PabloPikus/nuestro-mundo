# Nuestro Mundo · notas para seguir trabajando

App para dos personas: los lugares a los que fueron juntos, en un globo con los países. Todo en español rioplatense (voseo), oraciones con mayúscula solo al principio.

## Reglas que no se rompen

- **Acá no entra ningún dato personal.** Este repositorio es público. Los lugares y las fotos van en otro repositorio, privado (`<usuario>/nuestro-mundo-datos`), y la clave para llegar a él la pega cada persona en la app. Nunca escribir claves, nombres reales ni fotos en el código, los ejemplos, las pruebas o los mensajes de los commits.
- La historia de ejemplo (`js/ejemplo.js`) es inventada, va marcada como ejemplo y no se guarda.
- Después de tocar cualquier archivo de la app: `node tools/armar.mjs`. Eso cambia la versión de `sw.js`; sin ese paso los teléfonos siguen con la versión anterior.

## Cómo probarla

`python3 -m http.server` en la raíz y abrir `http://localhost:8000`. El service worker solo se activa en https o con `?sw=1`.
La política de seguridad (CSP) está en `index.html`: un servicio nuevo hay que sumarlo ahí.

## Mapa de archivos

| Archivo | Qué hace |
| --- | --- |
| `js/app.js` | Arranque, botones, «atrás», actualización de versión |
| `js/datos.js` | Estado (`S`), base del teléfono (IndexedDB), cola de cambios y mezcla con la copia compartida |
| `js/nube.js` | API de GitHub. Se niega a usar un repositorio público |
| `js/nav.js` | Vista actual (mundo, país, lugar), encuadres, líneas entre lugares |
| `js/mapa.js`, `js/estilo.js` | MapLibre, estilo nocturno, países, edificios que se encienden |
| `js/arcos.js`, `js/vuelo.js` | Arcos en 3D y cámara de los vuelos |
| `js/pines.js` | Pines en HTML, agrupados cuando se tapan |
| `js/vistas.js`, `js/hoja.js`, `js/modal.js` | Cabecera, tarjetas, detalle, historia, visor, ventanas |
| `js/alta.js`, `js/buscar.js`, `js/fotos.js` | Agregar y editar, buscador, lectura y achique de fotos |
| `js/play.js` | La película: recorre los lugares en orden y termina con lo próximo |
| `js/cielo.js`, `js/cielo-gl.js`, `js/astros.js` | El cielo de esa noche: la vista, el dibujo en WebGL y los cálculos. Se cargan recién al abrir un lugar |
| `js/ajustes.js`, `js/ios.js` | Nosotros, conexión, invitación, instalación |
| `tools/` | `armar.mjs` (versión), `iconos.mjs`, `mundo.py`, `paises.mjs`, `cielo.py` (carpeta `cielo/`), `astros.mjs` (`vendor/astronomy.mjs` y `vendor/tz.mjs`) |

## Datos

Cada lugar es un archivo `lugares/<id>.json`; cada foto, `fotos/<id>.jpg` (hasta 1800 px); nombres, fecha y categorías propias, `mundo.json`. Lo que viene, `planes/<id>.json`: los mismos campos, con `plan:true`, fecha optativa y sin fotos. Un archivo por lugar permite que los dos carguen a la vez sin pisarse. Si los dos editan lo mismo, queda la edición más nueva (`mod`).

Primero se guarda en el teléfono y después se sube. La cola (`cola` en IndexedDB) tiene prefijos para el orden: fotos, datos generales, lugares, fotos borradas, lugares borrados. Cada 12 segundos se pregunta si hay algo nuevo, con ETag.

GitHub puede tardar unos segundos en mostrar lo recién guardado. Por eso `traer()` nunca pisa ni borra algo que este teléfono acaba de escribir; vuelve a mirar.

## Detalles que costaron

- **Lo que viene** va aparte de los lugares (`S.planes`, `planes()` en `js/nav.js`): los totales, la historia y Play cuentan solo lo vivido. `lugar(id)` encuentra los dos. En el teléfono se guardan juntos en la clave `planes` de `kv`; no se agregó otra tabla porque cambiar la versión de la base puede fallar si la app quedó abierta en otra pestaña. Cuando van, el recuerdo usa el mismo id que el plan: si en la copia quedan los dos, el plan se borra solo. Las versiones viejas de la app no miran `planes/`.
- **El cielo comparte la cámara con el mapa.** El lienzo `#cielo` va detrás de `#mapa`, y al mapa se le saca su propio cielo (`setSky`) para que sea transparente arriba del horizonte. La cámara queda libre (`setCenterClampedToGround(false)`, inclinación hasta 180) y las dos usan el mismo rumbo, altura y ángulo de visión; `redraw()` las dibuja en el mismo cuadro. `mapaComoAntes()` deja todo como estaba. Mientras está abierto, `V.alta` frena lo demás.
- **La hora del cielo es la del lugar**, no la del teléfono: sale de `vendor/tz.mjs`. Si no anotaron la hora, o era de día, se muestra cuando termina de oscurecer. Las posiciones se compararon con astropy en nueve lugares y fechas: la diferencia máxima fue de 0,009 grados.
- **iPhone:** lo guardado en Safari o en Chrome no pasa a la app instalada: el ícono solo recuerda la dirección con la que se agregó. Por eso en iOS se usa `ios.webmanifest`, sin `start_url`, y mientras falte agregarla a inicio la dirección lleva la conexión (`#unirse=…`): ver `direccion()` en `js/ajustes.js`. Se ve el cartel «Falta agregarla a inicio»; al cerrarlo, la dirección queda limpia. `js/ios.js` la pone apenas empieza a cargar, antes de que Safari lea la dirección. Toda dirección nueva pasa por `dir()` (`js/base.js`). Si la dirección se limpia antes de tiempo, quien copia el enlace de la barra o usa «Compartir» termina con un ícono sin conectar.
- **Photon** (buscador) no acepta `lang=es`; va `lang=default`. Si se le pide muy seguido, corta. Por eso la búsqueda espera a que se deje de escribir.
- El mapa no usa `glyphs`: los nombres se dibujan con las tipografías locales «Mapa semibold» y «Mapa medium» definidas en el CSS.
- Los arcos calculan la proyección en la CPU con doble precisión; en la GPU tiemblan al acercarse.
- Las clases del CSS son cortas y compartidas: antes de crear una, buscarla.
- **Dos vistas de cerca:** la ciudad de noche, o el paisaje satelital para naturaleza, playas y pueblos (`esPaisaje` en `js/nav.js`, `PAISAJE` en `js/estilo.js`). Se cambia con la cámara alta, a mitad del vuelo.
- **Mosaicos por adelantado:** `precargarRuta` pide los mapas que va a cruzar la cámara. Mientras se mira un lugar en Play, ya baja el camino al siguiente.
- **Fotos en la base del teléfono:** van como datos crudos (ArrayBuffer). La base de Safari no acepta archivos en una ventana privada.
- **Celular acostado** usa la misma distribución que la computadora: la condición de `ANCHO` en `js/base.js` tiene que ser igual a la de `css/app.css`.
- Para probar con el motor de Safari en Linux: paquete `webkit2gtk-driver` y Selenium (`webdriver.WebKitGTK`, binario `MiniBrowser`).
