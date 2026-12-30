# Matriz del núcleo

Para cada prefijo usuarios, roles, modulos, funciones y vistas existen los sufijos .leer, .crear, .editar y .eliminar. La matriz inicial se genera desde catalog y actions. Los estados Activo e Inactivo se administran en la ficha de usuario.

| Operación | Autorización |
|---|---|
| Listar, detalle, opciones y preferencias propias | leer |
| Crear | leer + crear |
| Actualizar | leer + editar |
| Eliminar | leer + eliminar |

Las altas y ediciones de permisos técnicos requieren especial cuidado. Consultar 07-PERMISOS-Y-ROLES.md.

## Repartos

La sesión y repartos.leer son obligatorios en todas las rutas. Se agrega lectura a todos los roles en la instalación y al guardar roles. El administrador y el rol inicial Operador de reparto reciben las cuatro acciones.

| Operación en /api/sistema/repartos | Permiso adicional |
| --- | --- |
| Consultar lista, detalle, mapa y PDF listo o configurar las columnas propias | Ninguno |
| Proponer ubicaciones por lote con POST /ubicar | repartos.crear o repartos.editar |
| Crear un reparto | repartos.crear |
| Editar o calcular un recorrido | repartos.editar |
| Anular conservando el detalle | repartos.anular |
