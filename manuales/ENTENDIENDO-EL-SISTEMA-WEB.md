# Arquitectura de referencia

React, Vite y TypeScript estricto en el cliente. Express, Zod y Prisma con MySQL en el servidor. Usar npm en la raíz para orquestar los dos paquetes independientes con sus archivos de bloqueo.

| Capa | Responsabilidad | Referencia |
|---|---|---|
| Página | Presentar estado y acciones | client/src/pages/AdminList.tsx |
| Hook | Consultas, mutaciones, caché | client/src/lib/hooks/useAdmin.ts |
| Servicio cliente | Transformaciones y exportación | client/src/services/exportTable.ts |
| API | Contratos y HTTP | client/src/api/admin.ts y core.ts |
| Router | Autenticación, autorización, validación, auditoría | server/src/routes/sistema/index.ts |
| Schema | Forma, tipos y límites | server/src/schemas/admin.ts |
| Servicio | Reglas y transacciones | server/src/services/adminService.ts |
| Persistencia | Relaciones, restricciones e índices | server/prisma/schema.prisma |

Una página puede importar tipos de contrato, pero no ejecutar request. La ruta nunca construye consultas de negocio. No agregar otra biblioteca de estado, validación o HTTP para resolver un caso cubierto por React Query, Zod o request. Agrupar por dominio a medida que crece el sistema. Agregar migraciones, pruebas y documentación en la misma entrega.

La normativa actual y las rutas reales prevalecen sobre los archivos históricos. Las reglas detalladas del diseño original se conservan como material de estudio en referencias.

Ver 00-INDICE.md para la secuencia completa de implementación.