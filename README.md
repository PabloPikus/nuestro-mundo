# Nuestro Mundo

App instalable con los lugares a los que fuimos juntos, encendidos en un mapa del mundo.

**Abrir:** https://pablopikus.github.io/nuestro-mundo/

Este repositorio tiene solo la app. Los lugares y las fotos viven en otro repositorio, privado. Acá no hay ningún dato personal.

## Qué hace

- El mundo en el centro, con los países y sus límites. Al tocar un país se acerca y muestra los lugares visitados; al tocar un lugar vuela hasta la calle y enciende los edificios de alrededor.
- **+ Agregar:** buscador por nombre o dirección, categoría con su ícono, fecha, nota y fotos.
- **Historia:** todos los lugares en orden, como una línea de tiempo.
- **El cielo de esa noche:** desde un lugar, la cámara baja hasta los techos, levanta la vista y muestra las estrellas, las constelaciones, los planetas y la Luna que había ahí ese día a esa hora. Se puede recorrer toda la noche y mirar moviendo el celular.
- **Lo que viene:** los lugares a los que quieren ir aparecen como hologramas, con los días que faltan. Cuando van, el holograma se enciende y pasa a ser un recuerdo.
- **Play:** vuela de un lugar al otro en orden cronológico.
- Los dos cargan y los dos ven lo mismo. Sin internet también funciona: lo que se carga sube solo cuando vuelve la conexión.
- Se instala en iPhone, iPad, Android y computadora.

## Cómo está hecha

Página estática en GitHub Pages, sin servidor propio y sin paso de compilación: módulos de JavaScript, [MapLibre GL](https://maplibre.org/) para el mapa y la API de GitHub para guardar los datos.

Después de cambiar cualquier archivo de la app hay que correr esto antes de subir, así los teléfonos reciben la versión nueva:

```
node tools/armar.mjs
```

Los detalles para seguir trabajando están en [CLAUDE.md](CLAUDE.md).

## Créditos

- Calles y edificios: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), servidos por [OpenFreeMap](https://openfreemap.org/)
- Imágenes satelitales: [Sentinel-2 cloudless](https://s2maps.eu) de EOX IT Services GmbH (contiene datos Copernicus Sentinel modificados 2016 y 2017)
- Planeta visto de lejos: Blue Marble, NASA Earth Observatory
- Límites de los países: [Natural Earth](https://www.naturalearthdata.com/)
- Buscador: [Photon](https://photon.komoot.io/), [Nominatim](https://nominatim.org/), USIG (Ciudad de Buenos Aires) y Georef (datos.gob.ar)
- Estrellas: [HYG Database](https://github.com/astronexus/HYG-Database) 4.1, de astronexus. `cielo/estrellas.bin` y los nombres de estrellas de `cielo/dibujos.json` derivan de ella y quedan con la misma licencia, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Dibujos de las constelaciones y contorno de la Vía Láctea: [d3-celestial](https://github.com/ofrohn/d3-celestial), de Olaf Frohn (BSD de 3 cláusulas)
- Posición del Sol, la Luna y los planetas: [Astronomy Engine](https://github.com/cosinekitty/astronomy), de Don Cross (MIT). Husos horarios: [tz-lookup](https://github.com/photostructure/tz-lookup) (CC0)
- Íconos: [Phosphor](https://phosphoricons.com/). Tipografías: MuseoModerno, Archivo y Piazzolla (Omnibus-Type y Huerta Tipográfica, licencia OFL)
