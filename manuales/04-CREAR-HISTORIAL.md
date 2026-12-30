# Historial con filtros

Ejecutá npm run ejemplos y abrí Historial. El ejemplo integra fecha desde/hasta, buscador, responsable, orden, persistencia, paginación, columnas, Excel, PDF y sumatorias. List.tsx consume useDocuments, que delega en api.ts. En producción consultá AdminList y useList para el flujo con sesión y preferencias reales.

- Declarar códigos estables para columnas y separar el título visible. Enlazar Configurar columnas con el contrato de VISTAS-COLUMNAS.md.
- Debounce del texto, reinicio de página al cambiar filtros y queryKey con filtro, orden, página y tamaño. Si el alcance depende del usuario, incorporarlo a la clave o limpiar caché al cambiar de sesión.
- Ordenar en servidor antes de skip y take. Usar useServerPagination con las filas recibidas. Evitar aplicar otra paginación local.
- Diferenciar cargando, error, vacío y éxito. Probar filtros sin resultados y última página después de eliminar.
- Mostrar acciones permitidas por fila. Confirmar operaciones destructivas y refrescar la consulta y sus totales. Exportar todo el filtro paginando por lotes y preservar el orden.
