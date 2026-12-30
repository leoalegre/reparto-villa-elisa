# Modelo administrativo

Usuario pertenece a Rol y UsuariosEstado. RolFuncion enlaza Rol a ModuloFuncion, que pertenece a Modulo. RecuperacionClave pertenece a Usuario. Vista tiene muchas VistaColumna. UsuariosVistasColumna enlaza usuario, vista y columna con una combinación única. Sessions mantiene sesiones y vencimientos fuera de Prisma.

Ver server/prisma/schema.prisma, server/prisma/migrations y 08-BASE-DE-DATOS.md. Las tablas de ejemplos no se migran.

## Repartos

Reparto registra fecha local, referencia, estado, autor, versión, cantidades, origen, versión del plano y traza calculada. RepartoParada registra puerta, punto confirmado o pendiente, acceso vial y orden único por reparto. RepartoPedido conserva número textual, cliente, dirección original, dirección de trabajo y fila. DomicilioVerificado guarda la clave normalizada, coordenadas, usuario, fecha y revisión para corregir sin pisar cambios concurrentes. La anulación conserva el detalle y registra fecha y usuario. Ver la migración aditiva 20261230000000_repartos y [la guía](11-REPARTOS.md).
