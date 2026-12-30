# Vistas y columnas

VistaColumna define codigo estable, nombre visible, mostrar y orden. UsuariosVistasColumna guarda las preferencias propias. Los cinco primeros IDs de Vista siguen el orden de kinds en server/src/schemas/admin.ts. No reordenar ni reutilizar esos identificadores. Registrar vistas futuras con clave estable y su endpoint protegido.

La pantalla Vistas administra definición y valores iniciales. Las tablas usan GET /sistema/{recurso}/columnas y guardan mediante PUT una lista completa de id y mostrar en el orden elegido. El servidor toma el usuario de la sesión y rechaza columnas ajenas, listas incompletas y configuraciones sin campos visibles. Una preferencia personal prevalece sobre el valor inicial. Ver sync y preferences en adminService.

La vista reservada 6 pertenece a Repartos. Su catálogo repartoColumns se define en server/src/schemas/repartos.ts y se instala con el seed. Usa /api/sistema/repartos/columnas con lectura autenticada. Mantener sus siete códigos al editar la vista.
