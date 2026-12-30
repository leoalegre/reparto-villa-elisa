# Aporte: sitio público con catálogo y pedidos

Sesión: tienda pública conectada a un sistema interno · 27/12/2026
Qué hizo: una tienda con portada, catálogo, ficha, carrito y pedido, y la pantalla interna donde ese pedido se revisa y
se convierte en venta. Se tomó como modelo otro sitio del mismo usuario.

Las reglas están agrupadas por tema. Las medidas son las que se probaron; sirven como punto de partida.

## Reglas

### Punto de partida

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Si el usuario da un modelo, se copia su estructura y su nivel, no su identidad ni sus textos. Los filtros y el contenido salen de los datos propios | «Similar» se refiere a cómo funciona, no a la marca | Recorrer ambos lado a lado: mismas partes, otra identidad | Pedido | diseño |
| Un prototipo se arma con datos reales, copiados, y no con ejemplos inventados | Los nombres largos, los precios raros y la falta de fotos aparecen el primer día | Contar registros en el origen y en la copia | Práctica | trabajo |
| Lo que el prototipo todavía no hace se dice en la pantalla donde se nota | Nadie debe creer que envió algo que no se envió | Completar el recorrido como visitante | Práctica | diseño |
| Un texto que promete algo del negocio (plazos, pagos, modo de producción) se escribe solo si está confirmado; si no, queda como borrador y se avisa | Una suposición publicada se lee como un compromiso | Buscar el dato en el sistema o preguntarlo | Error | comunicación |
| Los nombres cargados en mayúsculas o abreviados se ordenan solo para mostrar. Una abreviatura dudosa se omite, no se adivina | El original sigue siendo el del sistema, y un dato inventado engaña al comprador | Leer la lista completa de nombres transformados | Práctica | diseño |

### Portada

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| La primera pantalla lleva una frase corta, una línea de explicación, un botón principal hacia el catálogo y fotos de productos propios | En segundos se entiende qué se vende y dónde entrar | Mirarla sin desplazar, en computadora y en celular | Práctica | diseño |
| La foto más grande es de la marca de la casa, no de una marca de terceros | La portada presenta a la empresa | Leer las etiquetas de cada foto elegida | Error | diseño |
| Orden de la portada: presentación, categorías con foto, destacados con stock, marca propia, cómo comprar y preguntas | Va de lo general a la compra | Recorrido completo | Práctica | diseño |
| Los destacados se eligen a mano y se muestran solo los que tienen foto y stock | Un destacado agotado o sin foto es la peor primera impresión | Prueba automática sobre la lista elegida | Error | diseño |

### Catálogo, buscador y filtros

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Los filtros son las categorías reales del sistema, y aparecen solo las que tienen algo para mostrar | Una categoría vacía es un camino sin salida | Comparar la lista con los datos | Pedido | diseño |
| Cada opción de filtro dice cuántos productos mostraría con los demás filtros puestos | Se elige sabiendo qué hay detrás | El número coincide con el resultado al tocarla | Práctica | diseño |
| Los filtros aplicados se ven como etiquetas que se quitan de a una, y con más de una aparece «Limpiar filtros» | Se entiende por qué la lista es corta y se corrige sin buscar | Combinar tres filtros y quitar uno | Práctica | diseño |
| Búsqueda, filtros, orden y página quedan en la dirección | Se puede compartir, recargar y volver atrás sin perder nada | Copiar la dirección en otra ventana | Práctica | diseño |
| El buscador ignora tildes y orden de palabras, y encuentra también por el nombre original del sistema | Cada uno escribe a su manera, y quien atiende conoce el nombre interno | Buscar sin tilde, con las palabras invertidas y con el nombre interno | Práctica | diseño |
| El orden inicial pone primero los elegidos, después los que tienen foto y stock, y al final el resto | Cuando faltan muchas fotos, el orden alfabético abre con una pared de recuadros vacíos | Mirar la primera página sin filtros | Práctica | diseño |
| La cantidad por página es múltiplo de todas las cantidades de columnas: 24 sirve para 2, 3 y 4 | La última fila no queda incompleta | Contar la última fila en cada ancho | Práctica | diseño |

### Tarjeta de producto

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Toda celda o tarjeta lleva margen interior amplio y parejo: foto a 12 px del borde y texto a 18-20 px; en celular, 8 y 12 px | Pegado se ve apretado y poco profesional. Es de las correcciones que el usuario más repite | Medir la distancia al borde en los cuatro lados | Pedido | diseño |
| Orden fijo: categoría, nombre de hasta tres líneas, presentación y stock, y al pie precio y botón | Se compara de un vistazo | Comparar tarjetas con nombres de una y de tres líneas | Práctica | diseño |
| El pie queda siempre abajo, aunque el nombre sea corto | Precios y botones de una fila quedan a la misma altura | Medir la posición del precio en una fila | Práctica | diseño |
| La tarjeta se acomoda según su propio ancho, no según el de la pantalla: primero se ajusta y después pasa el botón debajo del precio | Con filtros al costado, la misma pantalla da tarjetas de anchos muy distintos | Recorrer anchos intermedios y ver que todas las tarjetas de una fila se acomoden igual | Error | diseño |
| Antes que apretar cuatro columnas, se muestran tres | El precio y el botón necesitan entrar en una línea | Ver el pie en el ancho más justo | Error | diseño |
| Toda la tarjeta abre la ficha, y el botón agrega sin salir de la lista | Son las dos acciones que se buscan, sin errarle | Tocar la foto, el nombre y el botón | Práctica | diseño |
| Después de agregar, el botón pasa a ser «− cantidad +». Con una unidad, el menos se convierte en un tacho | Se ve lo que hay en el carrito y se corrige ahí mismo | Agregar, subir a dos y bajar hasta quitar | Práctica | diseño |
| Lo agotado sigue a la vista con su precio, y el botón apagado dice «Sin stock». Se dice una sola vez por tarjeta | El comprador sabe que existe y cuánto cuesta | Ver un agotado en lista, ficha y carrito | Práctica | diseño |
| Si la presentación no es de un kilo o un litro, la ficha muestra también el precio equivalente | Permite comparar envases distintos | Calcular uno a mano | Práctica | diseño |

### Fotos

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Todas las fotos van en un recuadro de la misma proporción: 4:3 en computadora y cuadrado en celular | Las fotos reales llegan de cualquier tamaño y desordenan la grilla | Ver una fila con fotos altas y anchas | Práctica | diseño |
| Un envase sobre fondo blanco se recorta, se muestra entero con 7 % de aire y su blanco se funde con el recuadro. Una foto con fondo propio llena el recuadro | Así todos los productos se ven del mismo tamaño y nada queda con un marco blanco | Mirar todas juntas en una hoja de contacto | Práctica | diseño |
| Sin foto se muestra el icono de su categoría, fino y centrado, en el mismo recuadro | Es parejo y no parece un error de carga | Ver una página con mayoría sin foto | Práctica | diseño |
| En modo oscuro el recuadro con foto sigue claro, y el que no tiene foto se oscurece | El blanco de la foto necesita un fondo claro, pero un recuadro vacío claro encandila | Ver la grilla en oscuro con y sin fotos | Error | diseño |
| Una foto chica no se usa en un lugar grande | Estirada se ve borrosa y desluce toda la pantalla | Comparar su tamaño real con el lugar que ocupa | Error | diseño |
| Las fotos se revisan a ojo contra el nombre antes de publicar | Hay fotos cargadas en el producto equivocado, y ninguna prueba automática lo ve | Hoja de contacto con foto y nombre | Práctica | pruebas |

### Carrito y pedido

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| No se pide crear una cuenta. Solo nombre, teléfono y forma de entrega; la dirección aparece si hay envío | Cada campo de más pierde compradores | Completar el pedido con lo mínimo | Práctica | diseño |
| Lo que se agotó queda en el carrito, atenuado, sin cantidad ni suma, y se explica que no se incluye | Si desaparece solo, el comprador cree que el sitio falló | Agotar un producto que ya está en el carrito | Práctica | diseño |
| Si cambió un precio o el stock, no se envía nada: se muestra qué cambió, con el valor nuevo, y se pide confirmar otra vez | Nadie acepta un total que no vio | Simular el cambio entre ver y confirmar | Práctica | diseño |
| Mientras se envía, el botón lo dice y no se puede volver a tocar. Reintentar nunca crea un segundo pedido | Una respuesta que se pierde no significa que el pedido no llegó | Cortar la respuesta y confirmar de nuevo | Práctica | diseño |
| Si el envío falla, el aviso va junto al botón, dice que el carrito sigue guardado y conserva lo escrito | Volver a cargar todo es abandonar | Simular la caída | Práctica | diseño |
| La confirmación tiene su propia página, con número de pedido, resumen y qué pasa después. Aparece aunque el comprador haya cambiado de pantalla y sigue ahí al recargar | El número es el único comprobante que tiene | Salir de la pantalla mientras se envía y recargar la confirmación | Error | diseño |

### Navegación y celular

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Una página abierta por su dirección empieza arriba. Al volver atrás, se vuelve al lugar donde se estaba | Abrir en la mitad desorienta, y perder el lugar cansa | Abrir una dirección nueva después de desplazarse en otra, y volver | Error | diseño |
| Desde la ficha se vuelve a la lista con los mismos filtros | Se comparan productos entrando y saliendo | Filtrar, abrir una ficha y volver por la ruta | Práctica | diseño |
| En celular la barra deja siempre a la vista el buscador y el carrito con su cantidad; el resto va en el menú | Son las dos cosas que se usan todo el tiempo | Recorrer con una mano | Práctica | diseño |
| El catálogo en celular va en dos columnas, con el precio arriba y el botón a todo el ancho de la tarjeta | Se ven cuatro productos por pantalla y el botón se toca fácil | 375 y 360 px | Práctica | diseño |
| Los filtros en celular quedan plegados detrás de un botón que dice cuántos hay puestos | Abiertos tapan los productos | Abrir la lista con y sin filtros | Práctica | diseño |
| Al tocar la lupa, el campo se abre y recibe el foco en ese mismo toque | Si se demora, el teléfono no abre el teclado | Probar en un teléfono | Práctica | diseño |

### Conexión con el sistema interno

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Se publica solo nombre, foto, presentación, precio final y si hay o no stock | Es lo que el comprador necesita | Leer la respuesta que recibe el navegador, no la pantalla | Práctica | seguridad-datos |
| Nunca se publican costos, proveedores, otras listas de precios, cantidades de stock ni notas internas, aunque la pantalla no los muestre | Lo que viaja al navegador lo puede leer cualquiera | Buscar esos campos en la respuesta y en los archivos publicados | Práctica | seguridad-datos |
| El precio publicado es el que se va a cobrar, con impuestos incluidos | Si el impuesto se suma después, la venta no coincide con lo que se vio | Comparar un producto de cada impuesto con su venta | Error | seguridad-datos |
| El sistema calcula con sus propios precios; el que manda el navegador solo sirve para comparar | Cualquiera puede cambiar lo que envía su navegador | Enviar un pedido con otro precio | Práctica | seguridad-datos |
| Si el sistema no responde, el sitio abre igual con la última copia, dice de qué fecha son los precios y no acepta pedidos | Un sitio caído se ve peor que un precio con fecha | Apagar la conexión y recorrerlo | Práctica | diseño |
| El pedido entra «a revisar», sin mover stock ni cuentas, y una persona lo convierte con un clic, sin volver a cargar nada | El usuario quiere control antes de que un desconocido afecte sus números | Comprobar stock y cuentas antes y después | Pedido | trabajo |
| La pantalla interna del pedido muestra los datos como texto, no como campos apagados, con el teléfono para llamar de un toque y el stock junto a cada renglón | Los campos grises pesan mucho y en el celular ocupan media pantalla | Ver la ficha completa en 375 px | Error | diseño |
| Al visitante se le dice qué puede hacer; la causa técnica va al registro y, dentro del sistema, a quien puede resolverla | Un error interno no le sirve y muestra cómo está hecho el sistema | Provocar una falla y leer ambos mensajes | Práctica | seguridad-datos |
| Lo abierto a cualquiera tiene su propio límite por visitante. El tope general cuenta solo lo que se guardó | Si cuenta también lo rechazado, cualquiera puede cerrar el sitio enviando pedidos inválidos | Superar cada límite por separado | Error | seguridad-datos |

### Pruebas y entrega

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Se recorren también los anchos intermedios, de 320 a 1920 px, y no solo celular y computadora | Los cortes aparecieron en 640, 768, 1024, 1280 y 1366 px, no en los extremos | Barrido automático que busca desborde lateral, más una mirada a las capturas | Error | pruebas |
| Después de cambiar márgenes se vuelve a revisar todo lo que comparte renglón | El aire nuevo le saca lugar al contenido y lo parte | Repetir el barrido de anchos | Error | pruebas |
| Un envío se prueba con respuestas simuladas para cada final: aceptado, cambio, falla, demora y salir a mitad de camino | Permite ver todo sin guardar datos falsos | Interceptar las respuestas en el navegador y confirmar que nada llegó al servidor | Práctica | pruebas |
| Los textos libres se prueban largos y con emojis | Un texto cortado a la mitad de un emoji puede trabar el registro para siempre | Un comentario largo que termine en emoji | Error | pruebas |
| Al entregar una aplicación nueva, lo primero es decir si es aparte, cómo se abre y qué tiene que estar prendido | Fue lo primero que preguntó el usuario | Seguir los pasos desde cero | Pedido | comunicación |
| Si un pedido puede referirse a dos lugares, se dice en cuál se aplicó y se ofrece el otro | Evita creer que quedó hecho donde no se tocó | Releer el pedido con sus palabras | Práctica | comunicación |

## Errores que costaron tiempo

| Qué pasó | Causa | Cómo evitarlo |
|---|---|---|
| El precio y el botón se partían en cinco anchos después de agregar margen | La tarjeta se acomodaba según la pantalla y no según su propio ancho | Usar el ancho de la tarjeta desde el principio |
| Las páginas abrían desplazadas a la posición de la anterior | La posición guardada se compartía entre páginas abiertas por su dirección | Guardarla por dirección y limpiarla en cada visita nueva |
| El comprador podía perder su número de pedido | La confirmación dependía de seguir en el formulario | Darle página propia desde el diseño |
| El precio de un producto no coincidía con su venta | Un grupo de productos sumaba el impuesto aparte | Revisar un caso de cada impuesto antes de publicar precios |
| Se describió cómo trabaja el negocio sin tener el dato | Una suposición razonable pasó a texto | Marcar toda suposición y buscar la prueba antes de escribirla |
| Fila de categorías estirada cuando una vecina ocupaba dos líneas | La altura se repartía entre foto y nombre | Fijar la foto y dejar crecer solo el nombre |

## Lo que no funcionó o quedó sin probar

- No se probó en teléfonos reales: el celular se vio en un navegador con el tamaño simulado. Falta confirmar el teclado y
  el foco del buscador.
- En esta sesión no se hizo ningún pedido con datos reales ni con dos personas revisando el mismo a la vez.
- No se probó con lector de pantalla ni con conexión lenta.
- El catálogo tenía unos seiscientos productos y se filtra en el navegador. Con varios miles hay que volver a medir.
- Los textos de la portada y de las preguntas son un borrador: el cliente no los revisó.
- Nadie recibe un aviso cuando entra un pedido. Hay que resolverlo antes de usar un sitio así en serio.
- El usuario corrigió los márgenes y no objetó el resto, pero tampoco lo aprobó pantalla por pantalla. Las reglas con
  origen `Práctica` se comprobaron; no equivalen a un pedido suyo.

## Dudas o reglas que chocan con otras

- **Área de toque de 44 px.** Varios controles de la tienda en celular miden entre 38 y 42 px: agregar, cantidad, tacho,
  lupa y paginador. La regla general debería ganar; es una deuda, no una excepción.
- **Color.** En el sistema de gestión el color va en los iconos. En el sitio público los iconos son neutros y el color lo
  ponen las fotos, para que nada compita con el producto. Propuesta: una regla para cada tipo de sitio.
- **Navegación en celular.** El sistema usa barra inferior; la tienda, una barra superior con menú, buscador y carrito.
  La diferencia parece razonable: en el sistema se cambia de sección, en la tienda se busca y se compra.
- **Listados en celular.** El sistema muestra una tarjeta por renglón; el catálogo, dos por fila, porque la foto es lo que
  se mira.
- **Filtros en celular.** El sistema los abre en una ventana con «Ver resultados»; la tienda los despliega en la página y
  se cierran al elegir. Conviene decidir una sola forma.
- **Movimiento.** Las tarjetas del catálogo se elevan 3 px al pasar el mouse. Si la regla general es sin animaciones,
  decide el usuario si se acepta en un sitio público.
