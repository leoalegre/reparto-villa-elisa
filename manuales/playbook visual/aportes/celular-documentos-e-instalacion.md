# Aporte: celular, documentos e instalación

Sesión: logos, filtro de fechas, documentos, aplicación instalable y uso en celular · 27/12/2026
Qué hizo: cambió la marca según el modo, achicó el filtro de fechas, rehízo todos los documentos con vista previa, dejó
el sistema instalable con aviso de versión nueva y lo adaptó para usarse en el celular, incluidas las cargas con renglones.

Solo están las reglas que los capítulos todavía no tienen. Las medidas son las que se probaron.

## Reglas

### Marca

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Los archivos de marca que entrega el usuario se usan tal cual: no se redibujan, no se les agrega fondo ni se cambian por otros parecidos | El usuario preguntó si se habían usado los suyos, y no: tenían un fondo agregado | Comparar el archivo publicado con el entregado | Error | diseño |
| Con un par de logos se confirma cuál va en cada modo: el de trazo claro va en el modo oscuro y el de trazo oscuro en el claro. El nombre del archivo no alcanza para saberlo | «Claro» puede nombrar el trazo o el fondo | Mirar los dos modos lado a lado | Pedido | diseño |
| Un cambio de marca se aplica en todos los lugares donde aparece: menú, ingreso, documentos e icono de la aplicación | El usuario tuvo que pedir el segundo lugar | Buscar todos los usos del archivo anterior: no queda ninguno | Pedido | diseño |
| Los documentos usan una versión propia del logo, para fondo blanco y con resolución de imprenta: unos 600 px para imprimirlo a 18 mm | En papel, la versión de pantalla sale borrosa o invisible | Ampliar el documento al 400 % | Pedido | diseño |

### Filtro de fechas

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| En un listado, el rango de fechas son dos campos cortos, «Desde» y «Hasta», cada uno con su calendario de un mes de unos 250 px de ancho. No llevan otra etiqueta encima | El usuario vio el control anterior «muy grande», ocupando «bastante espacio» | Medir el ancho del filtro y del calendario abierto | Pedido | diseño |
| Antes de rediseñar una pieza se mira cómo está resuelta en los otros sistemas del mismo usuario y se toma la mejor | El usuario señaló una mejor en otro proyecto suyo | Abrir las dos lado a lado | Pedido | trabajo |

### Documentos

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Antes de rediseñar los documentos se hace el inventario: cuáles existen y desde qué botones se abre cada uno | Uno olvidado queda con el diseño viejo | Buscar todo botón que genera un documento y cruzarlo con la lista | Pedido | trabajo |
| Los criterios de diseño se buscan en fuentes reconocidas y se anotan, con su enlace, en el documento de la tarea | El usuario lo pidió, y cada medida queda con respaldo | Cada medida del diseño cita su fuente | Pedido | trabajo |
| Un rediseño conserva los datos: no agrega ni quita campos, columnas ni totales. Lo que sobra o falta se anota y se pregunta | El pedido fue mejorar la forma «dejando los datos que ya existen» | Comparar campo por campo con el documento anterior | Pedido | diseño |
| Un solo motor genera todos los documentos, con texto real y no con una captura de la pantalla | La captura deja el texto como imagen y achica los documentos largos para que entren en una hoja | Seleccionar texto en el documento; contar los motores | Error | diseño |
| El encabezado de la primera hoja mide hasta 24 mm en A4. Las hojas siguientes llevan uno de unos 8 mm, con título y número | El usuario: «el encabezado sale muy grande» | Medir sobre el documento generado | Pedido | diseño |
| La hoja tiene el mismo margen en los cuatro lados (14 mm en A4) y todo empieza o termina en un margen | Simetría: nada flota a media hoja | Medir los cuatro márgenes | Pedido | diseño |
| La jerarquía se da con tamaño y peso, en una escala de hasta seis tamaños. Sin bandas oscuras, sin líneas verticales y sin filas alternadas | El usuario pidió que «no quede cargado» | Contar tamaños y rellenos | Pedido | diseño |
| Una tipografía para títulos y otra para datos. La de datos tiene dígitos del mismo ancho | Las columnas de importes alinean | Mirar una columna de importes de distinto largo | Pedido | diseño |
| El logo y la letra del tipo de comprobante van sueltos, sin recuadro | El usuario pidió quitar el recuadro | Mirar el encabezado | Pedido | diseño |
| Los datos del encabezado van en pares: rótulo chico arriba y valor debajo, en columnas del mismo ancho | El usuario pidió «mejorar la separación de datos» | Medir las columnas | Pedido | diseño |
| La tabla nunca se achica para entrar: sigue en otra hoja y repite su encabezado. Los totales no se parten entre hojas y no hay filas vacías de relleno | Achicada no se lee; el relleno gasta papel | Generar con 1, 60 y 200 renglones | Práctica | diseño |
| Una descripción larga ocupa hasta dos renglones y después termina en puntos suspensivos | Las filas quedan parejas | Generar con el nombre más largo que haya | Práctica | diseño |
| Al generar varios comprobantes juntos, cada uno numera sus hojas desde uno | Cada destinatario recibe solo el suyo | Generar tres juntos y leer los pies | Práctica | diseño |
| Los datos fijos del emisor salen de un solo lugar. Lo que el usuario no quiere imprimir se quita ahí y desaparece de todos; nunca queda un texto de relleno | Un documento imprimía una dirección inventada | Buscar el texto en todos los documentos generados | Pedido | diseño |
| Una tipografía que se incrusta lleva solo las letras usadas, y si no carga, el documento sale igual con la estándar | No suma peso y nunca deja sin documento | Medir el peso del archivo; generar con la carga bloqueada | Práctica | diseño |
| Un documento se prueba generándolo y midiendo el archivo: hoja, orientación, márgenes, encabezado, acentos como texto y paginado | En pantalla no se ven dos milímetros de diferencia | Mediciones sobre los archivos, hechas por quien no los escribió | Práctica | pruebas |

### Vista previa de documentos

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| El visor sigue el modo claro u oscuro y no usa grises de fondo. La hoja se ve siempre blanca, con un filo fino | El usuario pidió quitar «esos grises» | Abrirlo en los dos modos | Pedido | diseño |
| El visor muestra página actual y total, anterior y siguiente, acercar, alejar, ajustar al ancho, imprimir, descargar y cerrar. Abre ajustado al ancho | Es lo que el usuario llamó un visor «bien profesional» | Usar cada control con un documento de varias hojas | Pedido | diseño |
| El visor se dibuja con controles propios, no dentro de un marco del navegador | El marco no se puede adaptar, falla en celulares y la política de seguridad del servidor puede bloquearlo | Abrirlo en celular y con la política de producción activa | Práctica | diseño |
| El visor se descarga recién cuando se abre por primera vez | No pesa en el inicio del sistema | Medir lo que baja al iniciar | Práctica | diseño |
| Imprimir desde el visor sale a tamaño real, sin márgenes agregados y con la orientación de la hoja | Salía reducido al 94 % | Imprimir a un archivo y medir la hoja | Error | diseño |
| Una biblioteca que dibuja en el navegador se usa en su compilación para navegadores anteriores | La moderna fallaba en equipos sin la última versión | Abrir en un navegador de dos o tres años atrás | Error | pruebas |
| Al abrirse una ventana, el aviso flotante del botón que la abrió se cierra | Quedaba dibujado encima de la ventana | Abrir con mouse y con teclado | Error | diseño |

### Celular: listados y ventanas

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| La adaptación al celular entra por las piezas compartidas (barra, filtros, tabla, ventana, pie) y no pantalla por pantalla | Todas las pantallas cambian juntas y quedan parejas | Contar las pantallas que hubo que tocar a mano | Práctica | trabajo |
| Cada listado declara su tarjeta: título, importe, estado y detalle. El que no la declara la recibe por una regla automática según el nombre de sus columnas | Ningún listado queda sin tarjeta | Recorrer todos los listados en tamaño celular | Práctica | diseño |
| Sobre las tarjetas, la cantidad de registros y los totales van en un recuadro del mismo ancho que las tarjetas | El usuario los vio «pegados en el fondo de la página» | Medir el ancho del recuadro y de una tarjeta | Pedido | diseño |
| En celular, la selección de varios registros se activa desde «Más opciones» | Las casillas no ocupan lugar cuando no se usan | Activarla, elegir dos y aplicar una acción | Práctica | diseño |
| El archivo exportado desde el celular lleva todas las columnas | En el celular no se eligen columnas | Exportar y contar columnas | Práctica | seguridad-datos |
| La flecha de volver de un detalle sin dirección propia lleva a su listado, no al menú | Volvía al menú y se perdía el listado | Entrar y volver en cada detalle | Error | diseño |
| Una ventana mide lo que su contenido. Solo la que muestra resultados de una búsqueda tiene alto fijo | No queda con espacio vacío ni salta al filtrar | Abrir una corta, una larga y una con búsqueda | Práctica | diseño |
| Si el pie de una ventana solo tiene «Volver», en celular no se muestra: se cierra con la X | Gana una fila de pantalla | Abrir una ventana de solo lectura | Práctica | diseño |
| En pantalla táctil, al abrir una ventana no se enfoca el primer campo | El teclado tapa media ventana antes de leerla | Abrir un formulario en celular: el teclado no aparece solo | Práctica | diseño |

### Celular: formularios y cargas con renglones

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Todos los controles de un formulario miden lo mismo: 44 px de alto y etiquetas de 13 px. No hay botón ni campo «especial» | El usuario vio «botones, letras, campos más grandes que otros» | Barrido que lista los controles con otra medida: debe quedar vacío | Pedido | diseño |
| El armado de a dos lo hace una regla común: cada tipo de campo corto (fecha, hora, importe, cantidad) se marca a sí mismo, y un formulario puede pedir la fila entera para uno | No hay que acomodar cada formulario a mano | Recorrer todos los formularios sin tocarlos | Práctica | diseño |
| Si una fila tiene varias acciones, se marca cuál dispara el toque sobre la fila | El toque abría una consulta secundaria en lugar de editar | Tocar un renglón en cada tabla de carga | Error | diseño |
| Si la única acción de una fila no es abrirla, los tres puntos se muestran igual | La acción quedaba sin forma de usarse | Buscar las tablas con una sola acción y probarla | Error | diseño |
| Un campo editable dentro de una fila sigue editable en su tarjeta | Una cantidad no se podía cambiar desde el celular | Editar el campo en la tarjeta y ver el total | Error | diseño |
| En celular, el buscador para cargar renglones se cierra con un botón que dice cuántos hay cargados | Se sabe qué entró sin salir a mirar | Agregar dos y leer el botón | Práctica | diseño |
| La ventana que confirma un renglón muestra en celular solo lo que se edita y un resumen de totales. Lo que identifica al ítem va como texto, no como campos apagados | Los campos apagados ocupaban la pantalla | Abrirla: entra sin desplazar | Práctica | diseño |
| Dos piezas casi iguales que necesitan el mismo arreglo se unen primero y se arreglan una vez | Había cuatro buscadores y dos ventanas de renglón con el mismo defecto | Contar las piezas antes y después | Práctica | diseño |
| Al reemplazar una pieza, la anterior se borra en el mismo cambio | Lo que queda sin uso se vuelve a usar por error | Auditoría de archivos y estilos sin uso | Práctica | trabajo |

### Instalación y versión nueva

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| «Instalar» aparece solo donde el equipo puede instalar. Donde el navegador no lo ofrece solo, se muestran los pasos a mano; ya instalada, la opción no aparece | Un botón que no hace nada confunde | Abrir en cada tipo de equipo y ya instalada | Práctica | diseño |
| Cada compilación escribe su identificador. La aplicación lo consulta al volver a la pestaña y cada cinco minutos | Así se entera sin que nadie recargue | Publicar una compilación nueva con la aplicación abierta | Pedido | publicación |
| El aviso ofrece «Actualizar» y «Más tarde». Si no se elige, se actualiza sola en el próximo cambio de pantalla, y lo intenta una sola vez por versión | Nadie queda semanas en una versión vieja, y no hay un bucle de recargas | Pruebas automáticas de cada caso | Práctica | publicación |
| Un sistema que necesita conexión no guarda una copia de sí mismo en el equipo | Serviría versiones viejas después de publicar | Publicar y abrir: carga la versión nueva | Práctica | publicación |

### Trabajo, pruebas y Git

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Lo que el usuario recuerda del sistema modelo se contrasta con el modelo, y se le dice la diferencia | Describió un menú que el modelo no tenía en celular | Abrir el modelo antes de copiar | Práctica | trabajo |
| Cada flujo se repite completo en tamaño celular: agregar, modificar, quitar y validar | Un botón abría su menú detrás de la ventana: se veía bien y no se podía usar | Recorrido con cada botón tocado | Pedido | pruebas |
| Después de un cambio pensado para el celular se recorre la misma parte en computadora | Comparten piezas | Capturas a 1366 px de lo tocado | Práctica | pruebas |
| Antes de mirar pantalla por pantalla se corre un barrido de medidas: alturas, tamaños de letra y desbordes | Encontró los controles desparejos que a ojo no se veían | La lista que devuelve el barrido | Práctica | pruebas |
| Al probar en el navegador se navega dentro de la aplicación en lugar de recargar | Recargar muchas veces activa el límite de pedidos del servidor | Contar recargas del recorrido | Error | pruebas |
| Si el usuario dice que no ve un cambio, se abre su misma dirección y se comprueba antes de contestar | La causa puede ser una recarga pendiente o el trabajo a medias de otro agente | Captura de lo que se ve ahí | Pedido | comunicación |
| Si un arreglo para el celular cambia algo en la computadora, se informa aparte | Nadie lo espera | El informe tiene ese renglón | Práctica | comunicación |
| Cuando un archivo tiene líneas propias y ajenas, se guardan solo las propias | El commit queda revisable | Leer el commit: no trae líneas de otros | Práctica | publicación |
| Lo que se va a guardar se verifica solo, en una copia aparte, con tipos y pruebas | En la carpeta todo compila gracias a cambios ajenos que el commit no lleva | Exportar exactamente lo que se guarda y correr los controles | Práctica | publicación |
| Lo propio que depende de trabajo ajeno sin guardar queda sin guardar, y se dice | Guardado solo, no funciona | La bitácora lo nombra | Práctica | trabajo |
| El mensaje para usuarios finales lleva solo lo de la propia sesión, dice qué dejó afuera y recuerda enviarlo después de publicar | Lo de otros agentes puede no estar publicado | Cruzar cada línea con lo guardado | Práctica | comunicación |

## Errores que costaron tiempo

| Qué pasó | Causa | Cómo evitarlo |
|---|---|---|
| En el celular no se podían agregar renglones a una carga | El menú del botón se dibujaba detrás de la ventana, y la ventana le quitaba el foco | Una prueba automática revisa que todo lo flotante use la capa de encima de las ventanas, y cada menú se abre dentro de una ventana |
| La marca se publicó con un fondo que el usuario no había puesto | Se rehízo el archivo en lugar de usar el entregado | Usar el archivo tal cual y comparar antes de mostrar |
| El recorrido automático no encontraba un botón que estaba a la vista | La comprobación lo buscaba por su nombre accesible y el botón lo tenía como texto | Buscar por nombre accesible o por texto, y sospechar primero de la comprobación |
| El servidor dejó de responder en medio de las pruebas | Demasiadas recargas seguidas activaron su límite | Navegar dentro de la aplicación y recargar solo al cambiar código |
| La pantalla mostraba una versión vieja después de varios cambios seguidos | El servidor de desarrollo no llegó a tomar escrituras muy rápidas | Esperar unos segundos y recargar una vez antes de dar por malo el cambio |
| Una prueba falló una vez y pasó sola | Otro agente estaba escribiendo un archivo compartido en ese momento | Repetirla sola antes de tocar nada |
| Una prueba se quedó sin tiempo | Corrían a la vez tipos, dos mitades de pruebas, compilación y auditoría | Si falla por tiempo con la máquina cargada, repetirla sola dos veces e informar las dos cosas |
| En la copia de verificación fallaron unas veinte pruebas del visor | Las dependencias estaban enlazadas desde otra carpeta, y la herramienta bloquea archivos de afuera | Saber de antemano qué pruebas leen archivos de las dependencias, o instalarlas en la copia |
| El visor no abría en algunos navegadores | Se usó la compilación moderna de la biblioteca | Compilación para navegadores anteriores y una revisión independiente con otro navegador |
| El documento impreso salía más chico | La impresión agregaba márgenes propios | Medir una impresión a archivo, no solo la vista previa |

## Lo que no funcionó o quedó sin probar

- La instalación en teléfonos reales, de las dos plataformas, y el aviso de versión nueva en una publicación real: necesitan el sitio publicado con conexión segura.
- El celular se probó en una ventana de 375 × 812 px, no en un teléfono: no se vio el teclado real ni los gestos del sistema.
- En las cargas no se registró ni eliminó ningún registro real: se llegó hasta la validación.
- Descargar e imprimir desde el visor quedaron cubiertos por pruebas automáticas, sin papel.
- El envío del documento por mensajería se abrió sin enviar.
- El modo oscuro se revisó en las pantallas principales, no en todas.
- En el último tramo no se recorrieron los anchos intermedios (768, 1024 px).
- La auditoría de estilos quedó por encima de su línea de base, en su mayoría por trabajo de otros agentes sin guardar.
- El motor de documentos mide el texto cerca de un 1 % más corto de lo que lo dibuja: lo alineado a la derecha puede quedar a décimas del margen.

## Dudas o reglas que chocan con otras

- **Rango de fechas.** El capítulo de diseño dice «un solo control con atajos». En los listados el usuario pidió algo más chico y quedaron dos campos cortos sin atajos; los atajos siguen en los reportes. Falta decidir si la regla es «dos campos en listados, atajos en reportes».
- **Guardar registros reales al probar.** El capítulo de pruebas pide «alta, edición y baja reales de cada tipo de registro». En esta sesión no se guardó nada sobre datos reales sin un permiso expreso. Falta decidir si ese permiso se da una vez por proyecto, con registros marcados como prueba.
- **Vista previa obligatoria.** El capítulo dice que ningún botón descarga directo. Quedó una excepción anterior: el envío por mensajería manda el comprobante sin pasar por la vista previa.
- **Ventanas centradas en celular.** El visor de documentos ocupaba toda la pantalla en celular y no se volvió a revisar después de centrar las demás ventanas. Falta decidir si es una excepción.
- **44 px.** Los botones redondos de la barra superior miden 40 px, y en los reportes hay botones de texto de 23 y 32 px. Con la regla general, es una deuda.
