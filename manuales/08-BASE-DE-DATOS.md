# Prisma y MySQL

El esquema de referencia está en server/prisma/schema.prisma. Usá npm run db:init desde la raíz sobre una base nueva. Genera el cliente, aplica migraciones y ejecuta el seed. El seed crea estados, funciones administrativas, vistas, rol y usuario admin. Una segunda ejecución preserva la contraseña y preferencias.

En desarrollo, tras editar el esquema, desde server ejecutá npm run db:migrate -- --name nombre_del_cambio y revisá el SQL. En despliegue aplicá db:migrate:deploy. Verificá la conexión, esquema y respaldo antes de migrar datos existentes. La tabla sessions es administrada por express-mysql-session y requiere permiso para crearla en el primer arranque.
