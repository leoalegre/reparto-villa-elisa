# Totales de un historial

La consulta devuelve filas paginadas, cantidad de registros filtrados y suma del conjunto. Ver ejemplos/modulo-completo/service.ts y ejemplos/historial/List.tsx. Cambiar página no modifica la suma. Un filtro sí puede modificarla.

Con Prisma, construir where una sola vez y reutilizarlo en findMany, count y aggregate o groupBy. Usar skip y take solo en findMany. Agrupar importes por unidad o moneda. Cuando el agregado tiene coste alto, usar una consulta de resumen independiente cuya clave omita página y orden e incluya permisos y filtros. Invalidar ambas consultas tras una mutación.

Pasar items con label, value y valueClassName opcional a HistorialSummariesBar dentro de DataTable.summaryBar. Formatear recién al presentar. No sumar cadenas formateadas, monedas distintas o solo filas visibles. Probar cero, sin resultados, cambio de filtro y límites de página.
