# Incorporar un módulo

1. Acordá las reglas del alta, edición, consulta, anulación y visibilidad. Identificá los campos de cada tabla, dependencias e índices para los filtros.
2. Diseñá la migración y un seed repetible. Registrá códigos estables de permisos y de columnas. El módulo técnico organiza permisos, no crea endpoints por sí solo.
3. Para una entidad con lógica propia creá schema, service y router específicos. Montá el router detrás de requireAuth en server/src/routes/sistema/index.ts. Exigí requirePermiso en cada operación. Evitá ampliar el CRUD administrativo con ramas de negocio.
4. Implementá cliente HTTP tipado, hooks con React Query, formulario Zod, historial y detalle. Registrá las rutas lazy bajo ProtectedLayout y agregá navegación filtrada por permisos.
5. Probá con un administrador y con un rol de lectura. Revisá errores de validación, intentos de escritura directa, orden, paginación, anulación, exportación y cambios sin guardar.

El ejemplo de Documento recorre cliente y servidor en ejemplos/modulo-completo. Reemplazá el repositorio en memoria por Prisma y la simulación de permisos por controles reales. El servicio administrativo muestra cómo hacerlo en la aplicación.
