# 5. Publicación y Git

Cómo llevar una versión al servidor sin sorpresas y cómo dejarla guardada. Los datos de cada servidor (carpeta, proceso,
puerto) van en el manual de publicación de cada proyecto, no acá.

## Camino rápido

1. Buscar el manual de publicación; si el proyecto no tiene, mirar el de un proyecto hermano.
2. Con el sí del usuario, mirar el servidor **sin cambiar nada**: proceso, puerto, regla del proxy y carpetas.
3. Armar el paquete con el control de pruebas incluido y probarlo en una copia local de cómo lo recibe el servidor.
4. El usuario corre las migraciones. Se confirma que los demás agentes terminaron.
5. Copiar a una carpeta aparte, publicar con vuelta atrás automática y comprobar desde internet.
6. Guardar en Git lo publicado y subirlo cuando el usuario lo pida.

## Reconocer el servidor

| Regla | Por qué | Origen |
|---|---|---|
| Antes de proponer cambios se mira cómo está publicado hoy: proceso, puerto, reglas del proxy, carpetas y registros | El usuario supuso que hacía falta tocar la configuración y no hacía falta | Pedido |
| Mirar el servidor también se avisa. No se usan accesos que el usuario no nombró | Tener acceso no es tener permiso | Práctica |
| Del archivo de configuración con claves se mira tamaño y fecha, nunca el contenido | Sirve para confirmar después que nadie lo tocó | Práctica |
| Al mostrar archivos del servidor se ocultan las claves | Quedan en la conversación | Práctica |
| Se elige la solución que no toca la configuración compartida | Un error ahí afecta a todos los sistemas del servidor | Práctica |
| Una parte nueva se sirve desde el mismo proceso cuando se puede | No suma puerto, regla ni proceso que mantener | Práctica |
| La versión de las herramientas del servidor se compara con la que pide el proyecto y se informa la diferencia | Actualizarlas afecta a los demás sistemas: lo decide el usuario | Práctica |

## El paquete

| Regla | Por qué | Origen |
|---|---|---|
| Un solo comando arma el paquete y antes corre compilación y pruebas de todas las partes | Nada llega al servidor sin pasar el control | Práctica |
| Cada parte se compila con la dirección pública final | Con otra base, los archivos no se encuentran | Error |
| El paquete no lleva claves, dependencias instaladas ni herramientas de migración | Se instalan en el servidor; las claves ya están allá | Práctica |
| El paquete trae su instructivo y su programa de publicación | Quien lo recibe no depende de la conversación | Práctica |
| Se prueba localmente detrás de un proxy que imite al del servidor: mismo prefijo, misma forma de reenviar | Lo que anda directo puede fallar detrás del proxy | Práctica |
| Armar el paquete lo pide el usuario | Produce algo publicable | Pedido |
| Se rearma después de que los otros agentes terminan | El paquete viejo no tiene sus cambios | Pedido |

## Publicar

| Regla | Por qué | Origen |
|---|---|---|
| El paquete se copia como un solo archivo a una carpeta aparte y se comprueban su huella y la cantidad de archivos | El sistema sigue en línea mientras tanto y se detecta una copia incompleta | Práctica |
| Un programa hace el cambio completo: detiene solo esta aplicación, guarda la versión actual, pone la nueva, instala, reinicia y comprueba | A mano se saltea un paso | Práctica |
| Si un paso falla, el programa vuelve solo a la versión anterior | Nadie queda con el sistema caído esperando ayuda | Práctica |
| El programa se prueba antes con una aplicación simulada: el caso bueno, una instalación que falla, una parte que no responde y un paquete incompleto | La vuelta atrás tiene que funcionar el día que hace falta | Práctica |
| La comprobación mira el contenido de la respuesta, no solo que responda | Una aplicación de una sola página responde «bien» a cualquier dirección | Error |
| Nunca se reinician todas las aplicaciones: solo la que se publica | Las demás tienen gente trabajando | Práctica |
| No se tocan la configuración con claves, los archivos subidos por usuarios, el proxy ni la base | No forman parte de una versión | Práctica |
| Se publica cuando hay poca gente usando el sistema y se le dice al usuario cuánto tarda | El sistema queda fuera de línea un momento | Práctica |

## Después de publicar

| Regla | Por qué | Origen |
|---|---|---|
| Se comprueba desde internet, como lo ve un cliente: páginas, imágenes, datos, consola y el botón de volver | Adentro del servidor todo puede andar y afuera no | Práctica |
| Se revisan el registro de errores, la cantidad de reinicios y que los demás sistemas sigan en línea | Un reinicio en bucle se ve ahí primero | Práctica |
| Se confirma que la configuración con claves conserva tamaño y fecha | Prueba que no se tocó | Práctica |
| La versión anterior se conserva hasta que el usuario confirma la nueva; lo temporal se borra | Es la última red de seguridad | Práctica |
| Se dice qué no se pudo probar en producción y se deja una prueba corta para el usuario | Ingresar o hacer un pedido real lo hace una persona | Práctica |
| El manual de publicación se actualiza con lo aprendido: cuánto tardó, qué versión quedó, qué migraciones incluye | La próxima publicación empieza con esos datos | Práctica |

## Aviso de versión nueva

| Regla | Por qué | Origen |
|---|---|---|
| Cada compilación escribe su identificador. La aplicación lo consulta al volver a la pestaña y cada pocos minutos | Se entera de la versión nueva sin que nadie recargue | Pedido |
| El aviso ofrece «Actualizar» y «Más tarde». Si no se elige, se actualiza sola en el próximo cambio de pantalla, una sola vez por versión | Nadie queda semanas en una versión vieja, y no hay un bucle de recargas | Práctica |
| Nunca se actualiza con un guardado en curso o un formulario a medio llenar | Borraría lo que se está cargando | Pedido |
| Un sistema que necesita conexión no guarda una copia de sí mismo en el equipo | Serviría versiones viejas después de publicar | Práctica |

## Git

| Regla | Por qué | Origen |
|---|---|---|
| Guardar, pasar a la rama principal y subir son tres pedidos distintos | Cada uno tiene otro alcance | Pedido |
| Un commit por tema, con pruebas y documentación junto al cambio | Se puede revisar y deshacer por partes | Práctica |
| Mensajes con el formato convencional (`feat`, `fix`, `docs`…), sin firmas de herramientas | Regla del usuario | Pedido |
| Antes de guardar se revisa qué archivos entran. La configuración local de las herramientas queda afuera | Entran archivos que nadie quería | Práctica |
| Un arreglo ajeno al tema va en su propio commit | No se pierde dentro de un cambio grande | Práctica |
| Cuando un archivo tiene líneas propias y ajenas, se guardan solo las propias | El commit queda revisable | Práctica |
| Lo que se va a guardar se verifica solo, en una copia aparte, con tipos y pruebas | En la carpeta todo compila gracias a cambios ajenos que el commit no lleva | Práctica |
| Antes de pasar a la rama principal se traen los cambios remotos y se confirma que no hay trabajo de otros | No se pisa a un compañero | Práctica |
| Después se descarga una copia limpia y se compila | Detecta archivos que quedaron sin guardar | Práctica |
| Se confirma que lo guardado genera lo mismo que lo publicado | Git y el servidor tienen que coincidir | Práctica |
| Al subir, se avisa al equipo qué hacer: guardar lo suyo, traer, instalar y correr migraciones | Un cambio grande rompe el entorno de quien no lo sabe | Práctica |

## Lista de control

- [ ] El servidor se miró antes, sin cambiar nada.
- [ ] El paquete pasó todas las pruebas y funcionó detrás de un proxy local.
- [ ] El usuario corrió las migraciones y los demás agentes terminaron.
- [ ] La copia se comprobó completa.
- [ ] El programa publicó, comprobó contenido y dejó la versión anterior guardada.
- [ ] Se revisó desde internet y en el registro de errores.
- [ ] El usuario sabe qué falta probar a mano.
- [ ] Lo publicado quedó en Git y coincide con el servidor.
