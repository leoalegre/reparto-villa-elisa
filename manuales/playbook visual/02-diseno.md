# 2. Diseño

Reglas generales para las pantallas de un sistema de gestión, en computadora y en celular. Cada proyecto las baja a su
propio manual, con los nombres de sus piezas y sus colores.

## Camino rápido

1. Buscar una pieza existente antes de crear otra.
2. Armar la pantalla con recuadros separados, del mismo ancho y con la misma separación.
3. Revisar a 375 y 1280 px, en claro y en oscuro: nada se mueve hacia los lados y nada queda sin contraste.
4. Pasar la [lista de control](#lista-de-control).

## Principios

| Regla | Por qué | Origen |
|---|---|---|
| Aspecto corporativo y sobrio: la selección, el foco y los controles usan un solo tono, negro en claro y blanco en oscuro | El usuario pide un diseño «empresarial y corporativo», sin azules de fábrica | Pedido |
| El color no decora: queda para los iconos, los estados y los gráficos | Así el color siempre significa algo | Pedido |
| Simetría: mismo margen a izquierda y derecha, mismos anchos, misma separación entre recuadros | El usuario nota enseguida un lado con más aire que el otro | Pedido |
| Primero se busca una pieza existente. No se crea una parecida | Dos piezas casi iguales terminan viéndose distintas | Práctica |
| Colores, alturas, capas y sombras salen de un único archivo de valores. No se escriben colores sueltos | Un cambio de tono se hace en un lugar | Práctica |
| No se usan los controles propios del navegador: lista desplegable, fecha y hora | Cada navegador los dibuja distinto y rompen el estilo | Pedido |
| Sin información repetida: un título, un total y una cantidad se dicen una vez | El usuario pide «simplificarlo mucho más» | Pedido |
| Las animaciones no demoran: solo opacidad y desplazamiento, nunca ancho o alto | Animar el tamaño obliga a recalcular toda la pantalla y se siente lento | Práctica |
| Un estilo compartido no se cambia para una sola pantalla: el cambio va en el estilo propio de esa pantalla | Otra pantalla perdió su recuadro por un cambio pensado para una | Error |
| No se agrega un control para resolver un problema de espacio | El usuario hizo quitar un selector que había nacido para que una tabla entrara | Pedido |
| Al quitar un bloque de una pantalla, lo que ese bloque aclaraba pasa a lo que queda | Una aclaración desapareció junto con el indicador que la llevaba | Práctica |
| Una pantalla no pide datos que ya no muestra | Al quitar un bloque quedaba un pedido de más al servidor | Práctica |

## Modo claro y oscuro

| Regla | Por qué | Origen |
|---|---|---|
| Cada color tiene un valor para claro y otro para oscuro; uno nuevo se agrega en los dos | Evita textos invisibles al cambiar de modo | Práctica |
| Sobre un fondo del tono principal, el texto usa su color de contraste, nunca blanco fijo | En oscuro el tono principal es claro | Error |
| Contraste mínimo: 4,5 en textos y 3 en iconos, medido en los dos modos | A ojo no se detecta | Práctica |
| El menú, el ingreso y el logo siguen el modo. El logo va sin fondo propio y tiene versión clara y oscura | Un logo con fondo queda como un parche | Pedido |
| El modo se recuerda en el equipo y se aplica antes de dibujar la pantalla | Evita el destello blanco al abrir | Práctica |
| Lo que recibe el cliente (documentos, comprobantes) no cambia con el modo | Un documento es siempre una hoja blanca | Práctica |

## Marca

| Regla | Por qué | Origen |
|---|---|---|
| Los archivos de marca que entrega el usuario se usan tal cual: no se redibujan, no se les agrega fondo ni se cambian por otros parecidos | El usuario preguntó si se habían usado los suyos, y tenían un fondo agregado | Error |
| Con un par de logos se confirma cuál va en cada modo mirándolos: el de trazo claro va en el modo oscuro. El nombre del archivo no alcanza | «Claro» puede nombrar el trazo o el fondo | Pedido |
| Un cambio de marca se aplica en todos los lugares donde aparece: menú, ingreso, documentos e icono de la aplicación | El usuario tuvo que pedir el segundo lugar | Pedido |
| Los documentos usan una versión propia del logo, para fondo blanco y con resolución de imprenta: unos 600 px para imprimirlo a 18 mm | En papel, la versión de pantalla sale borrosa | Pedido |

## Iconos y botones

| Regla | Por qué | Origen |
|---|---|---|
| Todo botón con texto lleva icono | El usuario lo dice: un botón sin icono «queda mal» | Pedido |
| El color del icono dice el tipo de acción, con una tabla fija: crear, modificar, eliminar, configurar, volver | Se reconoce la acción sin leer | Pedido |
| Las flechas, el calendario y el reloj no llevan color: no son acciones | Si todo tiene color, nada resalta | Práctica |
| Todos los botones comparten fondo y borde, también Eliminar. La jerarquía la dan el icono y la posición | El usuario pidió que Eliminar se vea igual que Guardar | Pedido |
| El único botón rojo es el que confirma una eliminación | El rojo queda para el momento en que importa | Práctica |
| El botón dice lo que hace: «Salir sin guardar», no «Sí». Uno para crear y otro para editar, iguales en todo el sistema | Sin leer la pregunta se entiende qué pasa | Práctica |
| Un estado, un tipo o una condición se muestra con una etiqueta de color, la misma forma en todo el sistema | El usuario pidió «todo bien unificado» | Pedido |
| El color de la etiqueta sale del nombre del estado, en una sola función | Un estado nuevo toma su color solo y no hay dos verdes distintos | Práctica |

## Estructura de una pantalla

| Regla | Por qué | Origen |
|---|---|---|
| Título y botones van en una barra superior fija. La página no repite el título | Ahorra una fila y los botones quedan siempre a mano | Práctica |
| Ruta, filtros, totales, paginador y tabla: cada uno en su recuadro, del mismo ancho, con la misma separación y esquinas redondeadas | El usuario lo pidió así, «simétrico» | Pedido |
| En la ruta todas las palabras miden lo mismo y la pantalla actual va en negrita. Cada paso lleva a una pantalla real | Una ruta con un paso muerto confunde | Pedido |
| Orden de los botones: volver, acciones secundarias y, al final, la principal | La principal queda siempre en el mismo lugar | Práctica |
| Un registro abierto muestra su nombre en la barra, no «Detalle» | Se sabe qué se está mirando | Práctica |
| Una sola barra de desplazamiento por pantalla o por ventana | Dos barras anidadas atrapan la rueda del mouse | Práctica |
| Sin recuadros dentro de recuadros | Suman bordes y márgenes sin dar información | Práctica |
| Estados vacío, de carga y de error definidos en cada pantalla | Una pantalla en blanco parece rota | Práctica |

## Listados

| Regla | Por qué | Origen |
|---|---|---|
| En un listado, una línea por registro y todas las filas de la misma altura. No vale para la tabla de un reporte, donde una celda puede llevar importe, participación y variación | El usuario: las filas dobles «no deberían ser permitidas» | Pedido |
| El texto largo termina en puntos suspensivos y se lee completo al pasar el mouse. Fechas, importes y textos cortos nunca se cortan | Mantiene la altura sin perder el dato | Práctica |
| En pantalla se omite lo obvio: segundos, moneda habitual, nombres repetidos. El archivo exportado lleva todo | Menos ruido en la tabla, dato completo en el archivo | Práctica |
| Paginador aparte: cantidad de registros a la izquierda, página en el centro, filas por página a la derecha | Pedido del usuario, sin texto redundante | Pedido |
| Las sumatorias van en su propio recuadro y no repiten la cantidad de registros | Se leen de un vistazo | Pedido |
| Todo listado ofrece elegir columnas, también los de administración. Se ofrecen todas menos el número interno | El usuario lo repitió tres veces | Pedido |
| Un catálogo que solo guarda un nombre muestra el nombre y sus acciones, nada más | «Tiene que ser bien sencillo» | Pedido |
| Los filtros clave de cada listado van en una sola fila, con etiquetas cortas | No empujan la tabla hacia abajo | Pedido |
| Un filtro nuevo se agrega a la vez al listado, a los totales y al archivo exportado | Si no, la pantalla y el Excel muestran cosas distintas | Error |
| «Seleccionar todos» toma todos los registros del filtro, no solo la página | El usuario esperaba eso y seleccionaba de a cien | Pedido |
| El archivo exportado trae todos los registros del filtro | Exportar solo la primera página pasa inadvertido | Error |
| Las acciones sobre varios registros aparecen al seleccionar, en una barra | No ocupan lugar cuando no se usan | Práctica |
| Clic en la fila abre el registro, solo con el clic completo: apretar y soltar en el mismo lugar | Soltar afuera o desplazar no debe abrir nada | Pedido |
| Al volver de un registro, el listado conserva filtros, página y posición | El usuario sigue donde estaba | Práctica |
| Si la tabla no entra, se desplaza dentro de su recuadro y la columna de acciones queda a la vista | Las acciones nunca se pierden | Práctica |
| No se cambian los nombres de las columnas si hay vistas guardadas que dependen de ellos | Se rompen las vistas de los usuarios | Práctica |

## Formularios

| Regla | Por qué | Origen |
|---|---|---|
| Una carga grande va en su propia página; un dato simple, en una ventana. No se mezclan los dos estilos para lo mismo | El usuario vio «un montón de mezclas» | Pedido |
| Un formulario con varios grupos lleva un menú lateral con todas las secciones a la vista, una debajo de otra | No se oculta nada detrás de pestañas | Pedido |
| El menú marca la sección que se ve solo con negrita, y pasa por todas al desplazar, también la última | El usuario pidió quitar el fondo y la barra de color | Pedido |
| Un formulario de una sola sección no lleva menú | Sería un menú de una opción | Práctica |
| Guardar queda siempre a la vista. En una venta o compra, también el total | No hay que ir al final para guardar | Práctica |
| Con cambios sin guardar se avisa al salir por cualquier camino: volver, menú, ruta, atrás, X y Escape | El usuario lo pidió «para todos los formularios» | Pedido |
| El aviso compara con el valor inicial: sin cambios, no pregunta | Un aviso que aparece siempre se ignora | Error |
| Guardar vacío muestra los errores bajo cada campo y lleva al primero | Se ve qué falta sin buscar | Práctica |
| La tabla de renglones de una carga se ve siempre. Vacía conserva el encabezado y dice qué falta cargar | El usuario lo marcó como «patrón repetido» | Pedido |
| El ancho de un campo acompaña a su dato: una cantidad de hasta cuatro cifras no lleva un campo enorme | Pedido textual del usuario | Pedido |
| Un campo dentro de una tabla deja margen en los cuatro lados y no toca los bordes de la fila | Se veía «chocado» | Pedido |
| Para tildar varios elementos se usa una tabla con una casilla por fila y otra para todos | Los recuadros sueltos ocupan más y se leen peor | Pedido |
| Al buscar para cargar renglones, el buscador queda abierto para agregar varios | Evita abrirlo una vez por producto | Pedido |
| Una lista de opciones suma el buscador cuando pasa de unas ocho | Menos de eso se elige mirando | Práctica |
| La fecha y la hora se pueden escribir en la computadora; en el celular se eligen | Cada equipo usa lo que le es más rápido | Práctica |
| En un listado, el rango de fechas son dos campos cortos, «Desde» y «Hasta», cada uno con su calendario de un mes (unos 250 px), sin otra etiqueta encima. Los atajos de período quedan para los reportes | El usuario vio el control anterior «muy grande» | Pedido |
| Una carga en etapas muestra los pasos numerados y confirma solo en el último | Se sabe cuánto falta | Práctica |

## Registros en ventana, con la misma página adentro

Un registro que se abre desde otra pantalla (un listado, un historial, un detalle, un vínculo) se muestra en una
ventana encima, y adentro va **la misma página** que se usa cuando se entra por el menú. La página se escribe una
vez y sirve en los dos lugares.

| Regla | Por qué | Origen |
|---|---|---|
| Lo que se abre en ventana es la página real del registro, no una copia hecha para la ventana | Un solo formulario que mantener: un arreglo vale en los dos lugares | Pedido |
| No se usa un marco con otra copia de la aplicación adentro: la ventana dibuja la misma ruta dentro de la aplicación que ya está abierta | Un marco recarga todo, pierde lo cargado y la política de seguridad puede bloquearlo | Práctica |
| La dirección es siempre la del registro. Lo que distingue ventana de página es la pantalla de origen, guardada en la entrada del historial del navegador | Atrás cierra la ventana, recargar la conserva, y la misma dirección abierta desde el menú, un vínculo u otra pestaña es una página | Práctica |
| La página no sabe dónde se muestra: navega con una única pieza común, que decide si abre una ventana o cambia de pantalla | Ninguna página lleva código propio para ser ventana | Práctica |
| Sumar un registro nuevo al mecanismo es agregarlo a una lista, con su tamaño de ventana | Todo lo que se construya después queda cubierto sin trabajo extra | Práctica |
| Las ventanas se apilan: desde un registro se abre otro, y Atrás, la X, Escape y Volver cierran solo la de arriba | Se puede ir y volver por varios niveles sin perderse | Pedido |
| La pantalla de atrás nunca se fue: conserva filtros, página y posición, no vuelve a ejecutar nada mientras está tapada y actualiza sus datos al cerrarse la ventana | Se sigue donde se estaba, con lo recién guardado a la vista | Práctica |
| Cuando la página guarda, elimina o ya preguntó por los cambios, se lo avisa a la ventana al cerrarse | Si no, el aviso de cambios sin guardar pregunta dos veces o el listado no se entera | Error |
| La ventana toma su título del registro, y los registros con tablas anchas usan el tamaño más grande | No se inventan títulos ni anchos por pantalla | Práctica |
| Solo los registros se abren en ventana. Los listados y los detalles con listados propios siguen siendo pantallas | Una ventana con un listado adentro repite la pantalla | Práctica |
| Las altas rápidas dentro de otra carga siguen en su propia ventana chica | No hace falta la página completa para un dato | Práctica |
| Se prueba abrir, guardar, cerrar, Atrás, Adelante, recargar con la ventana abierta y abrir la misma dirección en otra pestaña | Son los caminos donde un registro queda atrapado en el historial | Pedido |

## Ventanas y avisos

| Regla | Por qué | Origen |
|---|---|---|
| Pocos tamaños fijos de ventana, por ejemplo tres. No se inventan anchos | Las ventanas se ven de la misma familia | Práctica |
| Mismo margen a los dos lados, puesto por la ventana y no por el contenido | El usuario vio más espacio de un lado | Pedido |
| El pie es siempre el mismo: volver a la izquierda, eliminar al centro, guardar a la derecha, y queda a la vista | Pedido del usuario: eliminar «en el medio» | Pedido |
| En una confirmación, cancelar va en la punta izquierda de la ventana y la acción en la derecha | Lejos uno del otro, no se confunden | Pedido |
| Una ventana con una lista no cambia de alto al filtrar: se desplaza la lista | El usuario pidió «que quede fijo» | Pedido |
| Una ventana mide lo que su contenido. Solo la que muestra resultados de una búsqueda tiene alto fijo | No queda con espacio vacío ni salta al filtrar | Práctica |
| Al abrirse una ventana, el aviso flotante del botón que la abrió se cierra | Quedaba dibujado encima de la ventana | Error |
| Escape cierra primero la lista o el calendario abierto y después la ventana | Un Escape no debe tirar todo el formulario | Práctica |
| Una ventana de opciones se cierra tocando afuera; un formulario, no | No se pierde lo escrito por un toque | Práctica |
| El aviso dice lo que realmente pasó: no «Registrado» al eliminar | Un aviso equivocado hace dudar del sistema | Error |

## Menú

| Regla | Por qué | Origen |
|---|---|---|
| Aire entre iconos, grupos y opciones | El usuario lo pidió para que quede «más profesional» | Pedido |
| La opción activa lleva fondo redondeado y negrita, sin línea al costado. Igual en los desplegables | Una sola forma de marcar «estás acá» | Pedido |
| Cada opción se entiende sola, sin leer el grupo: «Historial de ventas», no «Historial» | El usuario pidió los nombres completos | Pedido |
| Un nombre ocupa una línea; si no entra, se abrevia de la forma habitual | Dos líneas desordenan el menú | Pedido |
| «Nuevo…» va primero en su grupo | Es lo que más se usa | Pedido |
| El menú se puede achicar a iconos y ubicar donde le quede cómodo a cada usuario; la elección se recuerda | Gana pantalla quien la necesita | Pedido |
| Lo que cada uno elige del menú se guarda por usuario, no por equipo | Dos personas comparten una computadora | Pedido |
| El logo y la cuenta forman parte del menú y se mueven con él | El usuario lo pidió al ver el menú en otra posición | Pedido |
| Al achicar o mover el menú, el contenido ocupa todo el ancho que queda, con el mismo margen a los dos lados | El usuario pidió que «siempre se expanda al ancho disponible» | Pedido |
| Con el menú achicado, el desplegable de un grupo lleva de título el nombre del grupo con su icono | Sin título no se sabe de qué grupo son las opciones | Pedido |
| Los accesos de uso frecuente (otra parte del sistema, modo claro u oscuro, salir) van juntos, con icono y nombre al pasar el mouse | El usuario pidió el atajo «al lado» del modo | Pedido |
| Una pantalla descarga su código antes del clic, cuando el navegador está libre | El cambio de pantalla se siente inmediato | Práctica |

## Celular

| Regla | Por qué | Origen |
|---|---|---|
| La pantalla no se mueve hacia los lados. Una tabla ancha pasa a tarjetas. Excepción: una tabla de períodos sigue como tabla, con un período por vez | El usuario lo pidió «más estático» | Pedido |
| Botones y campos de 44 px; texto de los campos de 16 px | Se tocan sin errar, y el teléfono no acerca la pantalla al escribir | Práctica |
| Barra inferior con las cuatro secciones más usadas y «Más» para el resto | El usuario lo pidió «similar a Instagram» | Pedido |
| Barra superior: título a la izquierda y botones redondos a la derecha (filtros, nuevo, más opciones) | Lo principal queda al alcance del pulgar | Práctica |
| Los filtros se abren en una ventana, con el orden y un botón que dice cuántos resultados hay. Un punto avisa que hay filtros aplicados | No ocupan la pantalla y se sabe si están activos | Pedido |
| La tarjeta muestra lo esencial: nombre, importe, estado y hasta tres datos cortos. Las columnas elegidas en la computadora no cuentan | El usuario pidió «la información core necesaria» | Pedido |
| Tocar la tarjeta abre el registro; las demás acciones van en los tres puntos | Un solo gesto para lo más común | Práctica |
| Los renglones de una carga también son tarjetas: tocar edita y los tres puntos tienen el resto | Una tabla con campos no entra en un teléfono | Error |
| Toda ventana queda centrada, con el mismo margen en los cuatro lados. Excepción: el visor de documentos usa toda la pantalla, para que la hoja se lea | Pedido del usuario después de ver ventanas desparejas | Pedido |
| Los campos cortos van de a dos, del mismo ancho; los demás ocupan la fila | Aprovecha el ancho sin apretar | Práctica |
| Un menú o lista que se abre dentro de una ventana se dibuja por encima y conserva el foco | Si queda detrás, no se puede elegir nada | Error |
| Cada listado declara su tarjeta: título, importe, estado y detalle. El que no la declara la recibe por una regla automática | Ningún listado queda sin tarjeta | Práctica |
| Sobre las tarjetas, la cantidad de registros y los totales van en un recuadro del mismo ancho que las tarjetas | El usuario los vio «pegados en el fondo de la página» | Pedido |
| La selección de varios registros se activa desde «Más opciones» | Las casillas no ocupan lugar cuando no se usan | Práctica |
| La flecha de volver de un detalle lleva a su listado, no al menú | Volvía al menú y se perdía el listado | Error |
| Todos los controles de un formulario miden lo mismo: 44 px de alto y etiquetas de 13 px. No hay botón ni campo «especial» | El usuario vio «botones, letras, campos más grandes que otros» | Pedido |
| El armado de a dos lo hace una regla común: cada tipo de campo corto (fecha, hora, importe, cantidad) se marca a sí mismo | No hay que acomodar cada formulario a mano | Práctica |
| Si una fila tiene varias acciones, se marca cuál dispara el toque sobre la tarjeta | El toque abría una consulta secundaria en lugar de editar | Error |
| Si la única acción de una fila no es abrirla, los tres puntos se muestran igual | La acción quedaba sin forma de usarse | Error |
| Un campo editable dentro de una fila sigue editable en su tarjeta | Una cantidad no se podía cambiar desde el celular | Error |
| El buscador para cargar renglones se cierra con un botón que dice cuántos hay cargados | Se sabe qué entró sin salir a mirar | Práctica |
| La ventana que confirma un renglón muestra solo lo que se edita y un resumen de totales; lo que identifica al ítem va como texto | Los campos apagados ocupaban la pantalla | Práctica |
| Si el pie de una ventana solo tiene «Volver», no se muestra: se cierra con la X | Gana una fila de pantalla | Práctica |
| En pantalla táctil, al abrir una ventana no se enfoca el primer campo | El teclado tapa media ventana antes de leerla | Práctica |
| «Instalar» aparece solo donde el equipo puede instalar. Donde el navegador no lo ofrece solo, se muestran los pasos a mano; ya instalada, la opción no aparece | Un botón que no hace nada confunde | Práctica |
| La aplicación se puede instalar y avisa cuando hay versión nueva. Nunca se actualiza con un guardado en curso o un formulario a medio llenar | Actualizar sola borraría lo que se está cargando | Pedido |

## Reportes

| Regla | Por qué | Origen |
|---|---|---|
| Un estado contable va solo en tabla, sin indicadores ni gráficos | El usuario: «ahí no hace falta gráficos» | Pedido |
| En los demás: una franja de hasta cuatro cifras chicas, los gráficos de a dos y la tabla al final | El usuario vio cifras «muy grandes y demasiado complejas» | Pedido |
| Dentro de un reporte no se repite la forma del gráfico: evolución, reparto, ranking y flujo llevan cada uno la suya | El usuario pidió «variar los gráficos» | Pedido |
| Una cifra significa lo mismo en todos los reportes y sale de un solo cálculo compartido | Dos reportes con «ventas» distintas quitan confianza | Error |
| Cambiar qué significa una cifra se le pregunta al usuario, y se avisa que los números van a cambiar | Es una decisión del negocio | Práctica |
| El período se elige con un clic, queda en la dirección y se compara con el anterior equivalente | Se puede compartir y recargar | Práctica |
| No se calcula una variación sobre cero o con cambio de signo: va la diferencia o una raya | Un «+900 %» sobre casi nada engaña | Práctica |
| Encabezado, totales y primera columna quedan fijos al desplazar; los totales se leen arriba. Excepción: en un estado contable el resultado va en la última fila y el total del año en la última columna, porque sigue el orden de la cuenta | En una tabla de doce meses se pierde la referencia | Práctica |
| Sin dato se escribe una raya, no una celda vacía. Un número nunca se corta | Vacío parece error; cortado, es otro número | Práctica |
| Celdas con el mismo aire a los dos lados y márgenes laterales | El usuario: «sigue quedando todo muy pegado» | Pedido |
| No se suman unidades distintas, y un porcentaje total sale de las cantidades sumadas, no del promedio de porcentajes | Son dos errores de cálculo comunes | Error |
| Los colores de las series se validan en claro y en oscuro, en orden fijo; los textos no toman el color de la serie | Legibles para todos y en los dos modos | Práctica |
| Todo gráfico con ejes ofrece ver su tabla | El dato exacto siempre está disponible | Práctica |

### Cálculos de un reporte

| Regla | Por qué | Origen |
|---|---|---|
| Costo y cantidad se multiplican en la misma unidad; si no coinciden, se convierte | Una valuación de existencias daba mil veces de más | Error |
| Un movimiento entre cuentas propias no es ingreso ni egreso: se muestra aparte | Inflaba los dos lados del flujo | Error |
| Ventas y costos se comparan en la misma base, los dos sin impuestos | La ganancia que se veía era el impuesto | Error |
| Antes de restar un descuento o un ajuste, se mira en registros reales si ya viene aplicado en cada renglón | Restarlo otra vez lo duplica | Error |
| Si la tabla lista una parte (los N primeros), el total es el del período completo y la pantalla lo dice | El total sumaba solo lo listado | Error |
| Un período que todavía no empezó no se dibuja ni entra en un promedio | Contaba como cero y bajaba el promedio | Error |
| Un precio o un costo que falta deja el resultado vacío, nunca cuenta como cero. Si se usa el de otro período, la pantalla lo aclara | Un costo en cero se lee como ganancia total | Práctica |
| Un dato que no puede ser cierto queda fuera de los promedios y se lista para corregir. Límite probado: un precio más de 4 veces por encima o por debajo de la mediana del mismo artículo | Unos pocos registros mal cargados cambiaban el resultado de un mes | Práctica |
| Un valor que figura en dos lugares se cuenta una sola vez | Duplica el total de lo que la empresa tiene | Práctica |
| Lo que queda fuera de un total se lista al pie, con el motivo | Se ve que no fue un olvido | Práctica |
| Una referencia del rubro se muestra solo si corresponde al producto de la empresa; si no, el reporte compara contra su propio historial | Una referencia ajena hacía ver mal un resultado normal | Error |
| Si el eje de un gráfico no empieza en cero, el subtítulo lo dice | Un eje recortado exagera las diferencias | Práctica |

### Tabla de períodos

| Regla | Por qué | Origen |
|---|---|---|
| Los importes van en una sola unidad, la moneda entera, sin selector para cambiarla. La unidad se escribe una vez en la pantalla | El usuario pidió quitar el selector; sin la aclaración no se sabe en qué unidad se lee | Pedido |
| El aire de las celdas no se achica para que la tabla entre: se desplazan los períodos y la columna de totales queda fija | El usuario vio «todo muy pegado» en la versión que entraba justa | Pedido |
| La primera y la última columna dejan contra el borde un margen mayor que el de las celdas, igual en las dos puntas. Probado: 20 px contra 10 px | El usuario pidió márgenes laterales | Pedido |
| Entre columnas de cifras no van líneas verticales: separa el espacio | Con líneas, los números se ven encerrados | Práctica |
| El dato secundario de una celda (participación, variación) va siempre debajo del importe | Si a veces entra al lado y a veces baja, la fila se desalinea | Error |
| Una columna fija contra el borde se superpone un píxel hacia afuera | Con anchos con decimales queda una rendija por donde se ve pasar el contenido | Error |
| Los niveles de una tabla con grupos se distinguen por sangría y peso de la letra, sin un icono repetido en cada fila | El icono le quitaba lugar al nombre y lo partía | Práctica |
| Mientras carga otro período, las cifras anteriores siguen a la vista, atenuadas | Una pantalla en blanco entre un año y otro parece una falla | Práctica |
| En celular, una tabla de períodos muestra un período por vez, con flechas para cambiarlo, y el total al lado | Doce columnas no entran, y en tarjetas se pierde la lectura por fila | Práctica |

## Documentos

| Regla | Por qué | Origen |
|---|---|---|
| Todos los documentos salen de una misma base: hoja, márgenes, tipografía, encabezado y tablas | Se ven de la misma empresa | Práctica |
| Ningún botón descarga directo: abre una vista previa con el documento real. Única excepción: un envío directo por mensajería | Se revisa antes de imprimir o enviar | Pedido |
| Si la vista previa no puede mostrarlo, ofrece descargarlo | Funciona también en equipos viejos | Error |
| Un dato vacío se imprime como una raya; los importes, a la derecha | Igual criterio que en pantalla | Práctica |
| En una tabla con descripción, los demás títulos se abrevian para darle el ancho a la descripción | La descripción es lo que más se lee | Práctica |
| Un rediseño conserva los datos: no agrega ni quita campos, columnas ni totales. Lo que sobra o falta se anota y se pregunta | El pedido fue mejorar la forma «dejando los datos que ya existen» | Pedido |
| Un solo motor genera todos los documentos, con texto real y no con una captura de la pantalla | La captura deja el texto como imagen y achica los documentos largos | Error |
| El encabezado de la primera hoja mide hasta 24 mm en A4; las hojas siguientes llevan uno de unos 8 mm, con título y número | El usuario: «el encabezado sale muy grande» | Pedido |
| La hoja tiene el mismo margen en los cuatro lados (14 mm en A4) y todo empieza o termina en un margen | Nada flota a media hoja | Pedido |
| La jerarquía se da con tamaño y peso, en una escala de hasta seis tamaños. Sin bandas oscuras, líneas verticales ni filas alternadas | El usuario pidió que «no quede cargado» | Pedido |
| Una tipografía para títulos y otra para datos, con dígitos del mismo ancho | Las columnas de importes alinean | Pedido |
| El logo y la letra del tipo de comprobante van sueltos, sin recuadro | El usuario pidió quitar el recuadro | Pedido |
| Los datos del encabezado van en pares: rótulo chico arriba y valor debajo, en columnas del mismo ancho | El usuario pidió «mejorar la separación de datos» | Pedido |
| La tabla nunca se achica para entrar: sigue en otra hoja y repite su encabezado. Los totales no se parten y no hay filas vacías de relleno | Achicada no se lee; el relleno gasta papel | Práctica |
| Una descripción larga ocupa hasta dos renglones y termina en puntos suspensivos | Las filas quedan parejas | Práctica |
| Al generar varios comprobantes juntos, cada uno numera sus hojas desde uno | Cada destinatario recibe solo el suyo | Práctica |
| Los datos fijos del emisor salen de un solo lugar. Lo que no se quiere imprimir se quita ahí; nunca queda un texto de relleno | Un documento imprimía una dirección inventada | Pedido |
| Una tipografía que se incrusta lleva solo las letras usadas, y si no carga, el documento sale igual con la estándar | No suma peso y nunca deja sin documento | Práctica |

### Vista previa de documentos

| Regla | Por qué | Origen |
|---|---|---|
| El visor sigue el modo claro u oscuro y no usa grises de fondo. La hoja se ve siempre blanca, con un filo fino | El usuario pidió quitar «esos grises» | Pedido |
| El visor muestra página actual y total, anterior y siguiente, acercar, alejar, ajustar al ancho, imprimir, descargar y cerrar. Abre ajustado al ancho | Es lo que el usuario llamó un visor «bien profesional» | Pedido |
| El visor se dibuja con controles propios, no dentro de un marco del navegador | El marco no se adapta, falla en celulares y la política de seguridad puede bloquearlo | Práctica |
| El visor se descarga recién cuando se abre por primera vez | No pesa en el inicio del sistema | Práctica |
| Imprimir desde el visor sale a tamaño real, sin márgenes agregados y con la orientación de la hoja | Salía reducido | Error |

## Sitio público y tienda

Reglas para un sitio abierto a cualquiera, con catálogo y pedidos, conectado al sistema interno. Vienen del aporte
[tienda y diseño](aportes/tienda-y-diseno.md), que conserva cómo se comprobó cada una. Las medidas son las que se
probaron y sirven como punto de partida.

### Punto de partida

| Regla | Por qué | Origen |
|---|---|---|
| Si el usuario da un sitio como modelo, se copia su estructura y su nivel, no su identidad ni sus textos | «Similar» se refiere a cómo funciona, no a la marca | Pedido |
| Un prototipo se arma con datos reales copiados, no con ejemplos inventados | Los nombres largos, los precios raros y las fotos que faltan aparecen el primer día | Práctica |
| Lo que el prototipo todavía no hace se dice en la pantalla donde se nota | Nadie debe creer que envió algo que no se envió | Práctica |
| Los nombres cargados en mayúsculas o abreviados se ordenan solo para mostrar. Una abreviatura dudosa se omite, no se adivina | Un dato inventado engaña al comprador | Práctica |

### Portada

| Regla | Por qué | Origen |
|---|---|---|
| La primera pantalla lleva una frase corta, una línea de explicación, un botón hacia el catálogo y fotos de productos propios | En segundos se entiende qué se vende y dónde entrar | Práctica |
| La foto más grande es de la marca de la casa, no de una marca de terceros | La portada presenta a la empresa | Error |
| Orden: presentación, categorías con foto, destacados, marca propia, cómo comprar y preguntas | Va de lo general a la compra | Práctica |
| Los destacados se eligen a mano y se muestran solo los que tienen foto y existencias | Un destacado agotado o sin foto es la peor primera impresión | Error |

### Catálogo, buscador y filtros

| Regla | Por qué | Origen |
|---|---|---|
| Los filtros son las categorías reales del sistema, y aparecen solo las que tienen algo para mostrar | Una categoría vacía es un camino sin salida | Pedido |
| Cada opción de filtro dice cuántos productos mostraría con los demás filtros puestos | Se elige sabiendo qué hay detrás | Práctica |
| Los filtros aplicados se ven como etiquetas que se quitan de a una; con más de una aparece «Limpiar filtros» | Se entiende por qué la lista es corta | Práctica |
| Búsqueda, filtros, orden y página quedan en la dirección | Se puede compartir, recargar y volver atrás | Práctica |
| El buscador ignora tildes y orden de las palabras, y encuentra también por el nombre interno | Cada uno escribe a su manera | Práctica |
| El orden inicial pone primero los elegidos, después los que tienen foto y existencias | Con muchas fotos faltantes, el orden alfabético abre con recuadros vacíos | Práctica |
| La cantidad por página es múltiplo de todas las cantidades de columnas: 24 sirve para 2, 3 y 4 | La última fila no queda incompleta | Práctica |

### Tarjeta de producto

| Regla | Por qué | Origen |
|---|---|---|
| Toda tarjeta lleva margen interior amplio y parejo: foto a 12 px del borde y texto a 18-20 px; en celular, 8 y 12 px | Pegado se ve apretado. Es de las correcciones que el usuario más repite | Pedido |
| Orden fijo: categoría, nombre de hasta tres líneas, presentación y disponibilidad, y al pie precio y botón | Se compara de un vistazo | Práctica |
| El pie queda siempre abajo, aunque el nombre sea corto | Precios y botones de una fila quedan a la misma altura | Práctica |
| La tarjeta se acomoda según su propio ancho, no según el de la pantalla | Con filtros al costado, la misma pantalla da tarjetas de anchos muy distintos | Error |
| Antes que apretar cuatro columnas, se muestran tres | El precio y el botón tienen que entrar en una línea | Error |
| Toda la tarjeta abre el producto, y el botón agrega sin salir de la lista | Son las dos acciones que se buscan | Práctica |
| Después de agregar, el botón pasa a ser «− cantidad +»; con una unidad, el menos es un tacho | Se ve lo que hay en el carrito y se corrige ahí mismo | Práctica |
| Lo agotado sigue a la vista con su precio y un botón apagado que dice «Sin stock», una sola vez | El comprador sabe que existe y cuánto cuesta | Práctica |
| Si la presentación no es la unidad habitual, se muestra también el precio equivalente | Permite comparar envases distintos | Práctica |

### Fotos

| Regla | Por qué | Origen |
|---|---|---|
| Todas las fotos van en un recuadro de la misma proporción: 4:3 en computadora y cuadrado en celular | Las fotos reales llegan de cualquier tamaño y desordenan la grilla | Práctica |
| Un producto sobre fondo blanco se recorta y se muestra entero, con aire; una foto con fondo propio llena el recuadro | Todos se ven del mismo tamaño y nada queda con marco blanco | Práctica |
| Sin foto se muestra el icono de su categoría, fino y centrado | Es parejo y no parece un error de carga | Práctica |
| En modo oscuro el recuadro con foto sigue claro y el que no tiene foto se oscurece | El blanco de la foto necesita fondo claro; un recuadro vacío claro encandila | Error |
| Una foto chica no se usa en un lugar grande | Estirada se ve borrosa | Error |
| Las fotos se revisan a ojo contra el nombre, todas juntas, antes de publicar | Hay fotos cargadas en el producto equivocado y ninguna prueba lo ve | Práctica |

### Carrito y pedido

| Regla | Por qué | Origen |
|---|---|---|
| No se pide crear una cuenta: nombre, teléfono y forma de entrega. La dirección aparece si hay envío | Cada campo de más pierde compradores | Práctica |
| Lo que se agotó queda en el carrito, atenuado y sin sumar, con la explicación | Si desaparece solo, el comprador cree que el sitio falló | Práctica |
| Si cambió un precio o la disponibilidad, no se envía: se muestra qué cambió y se pide confirmar otra vez | Nadie acepta un total que no vio | Práctica |
| Mientras se envía, el botón lo dice y no se puede volver a tocar | Reintentar nunca crea un segundo pedido | Práctica |
| Si el envío falla, el aviso va junto al botón, dice que el carrito sigue guardado y conserva lo escrito | Volver a cargar todo es abandonar | Práctica |
| La confirmación tiene su propia página, con número, resumen y qué pasa después, y sigue ahí al recargar | El número es el único comprobante del comprador | Error |

### Navegación y celular

| Regla | Por qué | Origen |
|---|---|---|
| Una página abierta por su dirección empieza arriba; al volver atrás, se vuelve al lugar donde se estaba | Abrir en la mitad desorienta, y perder el lugar cansa | Error |
| Desde un producto se vuelve a la lista con los mismos filtros | Se comparan productos entrando y saliendo | Práctica |
| En celular quedan siempre a la vista el buscador y el carrito con su cantidad; el resto va en el menú | Son las dos cosas que se usan todo el tiempo | Práctica |
| El catálogo en celular va en dos columnas, con el precio arriba y el botón a todo el ancho | Se ven cuatro productos por pantalla y el botón se toca fácil | Práctica |
| Al tocar la lupa, el campo se abre y recibe el foco en ese mismo toque | Si se demora, el teléfono no abre el teclado | Práctica |

### Conexión con el sistema interno

| Regla | Por qué | Origen |
|---|---|---|
| Si el sistema no responde, el sitio abre igual con la última copia, dice de qué fecha son los precios y no acepta pedidos | Un sitio caído se ve peor que un precio con fecha | Práctica |
| La pantalla interna del pedido muestra los datos como texto, no como campos apagados, con el teléfono para llamar de un toque | Los campos grises pesan y en el celular ocupan media pantalla | Error |
| Al visitante se le dice qué puede hacer; la causa técnica va al registro | Un error interno no le sirve y muestra cómo está hecho el sistema | Práctica |

Qué datos se publican y cuáles nunca está en [4. Seguridad y datos](04-seguridad-y-datos.md).

### Diferencias con el sistema interno

El sitio público resuelve algunas cosas distinto. El usuario las confirmó el 27/12/2026.

| Tema | Sistema interno | Sitio público | Decisión |
|---|---|---|---|
| Color | En los iconos de acción | Iconos neutros; el color lo ponen las fotos | Una regla para cada tipo de sitio |
| Navegación en celular | Barra inferior de secciones | Barra superior con menú, buscador y carrito | Mantener las dos: en uno se cambia de sección, en el otro se busca y se compra |
| Listado en celular | Una tarjeta por renglón | Dos por fila | Mantener las dos: en el catálogo se mira la foto |
| Filtros en celular | En una ventana, con «Ver resultados» | Desplegados en la página | La ventana es la forma única; en el sitio es una deuda |
| Área de toque | 44 px | Algunos controles miden de 38 a 42 px | Gana la regla general; en el sitio es una deuda |
| Movimiento al pasar el mouse | Sin elevación | Las tarjetas del catálogo se elevan 3 px | Permitido: mueve la posición, no el tamaño |

## Lista de control

- [ ] Usa piezas existentes y los valores comunes de color y tamaño.
- [ ] Recuadros del mismo ancho y con la misma separación.
- [ ] Una línea por registro; estados con etiqueta de color.
- [ ] Todo botón con icono; nombres iguales a los del resto del sistema.
- [ ] Formulario: guardar a la vista, aviso al salir con cambios, errores bajo el campo.
- [ ] Un registro que se abre desde otra pantalla usa su misma página, en ventana.
- [ ] Ventana: márgenes iguales, pie fijo, una sola barra de desplazamiento.
- [ ] 375 px: no se mueve hacia los lados; botones de 44 px.
- [ ] Claro y oscuro con contraste medido.
- [ ] Estados vacío, de carga y de error.
