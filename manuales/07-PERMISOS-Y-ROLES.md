# Permisos y roles

El rol Administrador inicial tiene todas las funciones del núcleo. Para un nuevo rol, asigná lectura y luego las acciones permitidas, guardá y probá con otro usuario. Una función es un registro con módulo, nombre y código. La autorización depende de comprobar ese código tanto en menú y página como en servidor.

Las mutaciones exigen lectura y su acción. La configuración de columnas propias requiere lectura. Asignar roles o editar usuarios exige respetar el alcance del actor. Los códigos del núcleo y el administrador inicial están protegidos. Una función nueva se agrega al Administrador. Asignarla explícitamente a los demás roles que la necesiten. Al cambiar el estado a Inactivo, la siguiente solicitud protegida revoca el acceso.
