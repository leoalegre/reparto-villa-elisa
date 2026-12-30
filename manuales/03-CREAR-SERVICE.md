# Servicios y persistencia

Un servicio recibe entrada validada y el actor autenticado cuando necesita autorizar sobre datos concretos. No recibe Request o Response. Retorna un DTO con campos explícitos y lanza errores tipados de utils/AppError.ts. La ruta registra la acción sin contraseñas ni tokens.

En server/src/services/adminService.ts, list usa el mismo where para findMany y count. El orden agrega id para desempatar. save sincroniza vistas y columnas en una transacción. Las preferencias validan los IDs contra la vista del usuario autenticado.

Para cabecera y renglones, calculá importes desde las cantidades en el servidor. Usá Decimal o centavos enteros. En una única prisma.$transaction guardá cabecera, actualizá renglones por clave estable y recalculá totales. Ante fallo, propagá el error para revertir todo. Hacé llamadas externas fuera de la transacción. Evitá N+1 con select, include o consultas por lote.
