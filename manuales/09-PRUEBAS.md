# Verificación

1. Con dependencias recién instaladas, ejecutar npm run verify. Comprobar tipos, builds y pruebas de Vitest. Ejecutar npm run ejemplos y crear, editar y consultar un documento. Probar columna oculta, filtro y total entre páginas.
2. Sobre una base descartable, ejecutar db:init dos veces. Entrar con admin y verificar una sola cuenta inicial, seis vistas y veinticuatro permisos. Crear un rol lector y un usuario. Verificar 401 sin sesión, 403 al editar como lector y 404 en una ruta ausente. Inactivarlo y confirmar el rechazo en la siguiente solicitud.
3. Probar recuperación con una bandeja de ensayo autorizada, enlace vencido y reutilizado. Comprobar que la contraseña anterior deja de servir.
4. Generar dos nombres con puertos y bases distintos. Instalar cada uno por separado. Probar ambas sesiones simultáneamente, cruzar cookies en una prueba HTTP y verificar que no se mezclen registros. Cerrar sesión y repetir la consulta protegida.
5. Compilar pack-deploy y abrir la subruta configurada. Revisar título, recursos, navegación directa, recarga y health. Verificar que el paquete carece de .env, ejemplos, mapas de código y datos reales.

## Ensayo de aislamiento automatizado en Windows

En la raíz de WebBase ejecutar .\scripts\test-integration.ps1 -MariaBin "C:\Program Files\MariaDB 12.2\bin". Usa los binarios de MariaDB para crear una instancia temporal en loopback, dos repositorios en TEMP, dos bases, credenciales aleatorias y un buzón SMTP simulado. Requiere los puertos 34719, 44220, 44221, 44320 y 44321 libres. Al terminar detiene la instancia. La carpeta temporal anunciada al inicio contiene datos ficticios y credenciales descartables. Eliminarla después de examinar los resultados. No ejecutar el archivo mjs por separado.

## Repartos

Con npm run verify se prueban importación, enlaces, perímetro, estimación de alturas y orden de manejo. Para la integración usar exclusivamente una base descartable local con db:init aplicado dos veces, una compilación pack-deploy y OSRM en el puerto local 5017. Iniciar Node en el puerto 44272 con BASE_PATH=/WebCorreoVillaElisa y origen HTTP http://127.0.0.1:44272 habilitado en desarrollo. Desde la raíz, en la misma sesión con ADMIN_PASSWORD de prueba y REPARTOS_ENSAYO=1, ejecutar `node scripts/test-repartos.mjs`. Crea usuarios y datos ficticios y deja .local/prueba.pdf.

Verificar el caso de 20 pedidos y 18 paradas, conflicto de versiones, anulación y las respuestas 401, 403 y 409. Probar el PDF descargado sin red. En el ensayo detenido de OSRM, un cálculo nuevo debe devolver 503 sin modificar el borrador y un PDF listo debe seguir descargándose. Al reiniciar el motor repetir el cálculo sobre ese borrador.

## Diseño y PDF

- Usar el mismo caso ficticio antes y después del cambio. Revisar el ingreso, filtros, tarjetas, tabla, alta, edición de usuario, mapa y PDF a 375, 768, 1280 y 1440 px. Comprobar el ancho de la página, las áreas táctiles, Escape, teclado y regreso a la lista.
- Desde la ficha y el historial, abrir Ver PDF, ampliar, volver al ancho y recorrer las páginas. Comparar los bytes descargados con la respuesta del servidor. Comprobar que no se genera una segunda petición. Probar sin motor de rutas para una versión lista, pérdida de conexión, error de lectura y versión vencida.
- Con npm run verify se prueban tarjetas, regresión de tabla, recuperación del visor y generación vectorial con fuentes locales. Para la instalación usar npm run pack-deploy y comprobar el paquete desde un directorio aislado en la subruta real.
