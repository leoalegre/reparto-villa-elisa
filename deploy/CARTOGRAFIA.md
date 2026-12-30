# Cartografía de Villa Elisa, Entre Ríos

Versión ve-202612 preparada el 30 de diciembre de 2026. Coordenadas WGS84 en orden longitud, latitud. Leaflet proyecta el plano en Web Mercator. El PDF usa una escala local de 94.200 m por grado de longitud y 111.000 m por grado de latitud, con norte arriba. PDFKit incrusta Inter y Plus Jakarta Sans a partir de los archivos TTF de server/assets/fonts. Estos archivos se obtuvieron descomprimiendo las variantes latinas de Fontsource utilizadas por el cliente, con sus licencias incluidas. El plano aprovecha la hoja completa con una cabecera de 54 puntos y un pie de 42. El listado incorpora el SVG original de la sucursal.

## Fuentes

- Vías, parques, cursos de agua y alturas públicas de [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Extracto de Argentina de Geofabrik](https://download.geofabrik.de/south-america/argentina/argentina-261229.osm.pbf) del 29 de diciembre de 2026. Conservar atribución y licencia al redistribuir los datos derivados de OSM.
- [Municipalidad de Villa Elisa, ampliación de la planta urbana](https://villaelisa.gov.ar/ampliacion-planta-urbana/). El [KML del plano publicado](https://www.google.com/maps/d/kml?mid=1hFq2tMbYKa0TKzjJu6VyGvnOHFK1XJE&forcekml=1) contiene dos líneas que se unen para formar el límite. El generador comprueba que la reparación del vértice repetido conserva el área e incluye el correo. Es una delimitación operativa para el recorrido.
- [Georef, calles de la localidad censal 30008110](https://apis.datos.gob.ar/georef/api/v2.0/calles?provincia=30&localidad_censal=30008110&max=500&formato=shp). Los rangos de altura y los puntos de OSM generan sugerencias. Las correcciones de operadores se guardan por separado en MySQL. Conservar la referencia a las fuentes y revisar las condiciones de los materiales municipales y nacionales antes de redistribuirlos fuera del servicio.

## Generar una nueva versión desde el repositorio fuente

Usar osmium-tool y Python con osmium, shapely y pyshp. Guardar los insumos en una carpeta privada .local. Comprobar los límites al actualizar la fuente y aumentar el recorte de ser necesario. Cambiar el identificador de mapa si cambia la geometría y mantener el JSON anterior.

```sh
osmium extract --overwrite -b -58.456,-32.205,-58.35,-32.115 -s smart -S types=restriction .local/completo.osm.pbf -o /tmp/recorte.osm.pbf
osmium tags-filter /tmp/recorte.osm.pbf w/highway w/leisure=park,garden,pitch w/landuse=grass,recreation_ground w/waterway r/type=restriction -o /tmp/red.osm.pbf --overwrite
osmium cat --clean=uid --clean=user --clean=changeset --clean=timestamp --clean=version /tmp/red.osm.pbf --overwrite -o deploy/villa.osm.pbf
python scripts/cartografia.py .local/zona.kml .local/geo.zip deploy/villa.osm.pbf /tmp/recorte.osm.pbf server/cartografia/ve-202612.json
```

El plano contiene 441 geometrías de vías y espacios, 79 registros de calles, 1915 referencias de altura y un anillo de 51 coordenadas con cierre. Para el cálculo usar OSRM v26.11.0 fijado por digest en compose.yaml, perfil car.lua con peso duration y partición MLD. La red contempla contexto vial exterior para preservar cruces. El control de cobertura se aplica a las puertas.

| Archivo | SHA-256 |
| --- | --- |
| Argentina original | 6349E7CEB80436C6727610B5A4D5154825A508C7CA606A7E220396A9FCC3BD7B |
| deploy/villa.osm.pbf | 0ED2E001BAC8EC9F03282A122D57F794C31E79E808E37740194E1F42DDD0B9E0 |
| server/cartografia/ve-202612.json | 569F3B01A859252CA3ECC3FE04A9E7FBEB061BE772637F0921C25CFC5FD3F5D2 |
