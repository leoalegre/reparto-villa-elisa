# 3. Pruebas

Qué se prueba antes de dar algo por terminado, cómo se hace sin molestar a quien está usando el sistema y qué se informa.

## Camino rápido

1. Escribir la prueba de la regla nueva y verla fallar.
2. Hacer el cambio y ver pasar esa prueba y el resto.
3. Abrir el sistema que ya está corriendo y usar el cambio: computadora, celular y modo oscuro.
4. Mirar la consola del navegador y medir lo que la regla pide.
5. Informar lo comprobado y lo que quedó sin probar.

## Pruebas automáticas

| Regla | Por qué | Origen |
|---|---|---|
| Una prueba por cada regla pedida, vista fallar antes del cambio | Una prueba que nunca falló no demuestra nada | Práctica |
| Si se toca código compartido, una prueba más confirma que lo anterior sigue igual | Los errores aparecen en lo que nadie mencionó | Práctica |
| La prueba pasa por la entrada pública (pantalla, dirección de la API), no por funciones internas | Así sobrevive a un cambio de estructura | Práctica |
| Las partes del sistema que se publican juntas se verifican juntas, con un solo comando | Una parte sin pruebas en el control previo llega rota al servidor | Práctica |
| Las suites lentas se parten en mitades que corren a la vez. Se corren todas, igual de seguido | El tiempo baja sin perder cobertura | Pedido |
| Una prueba que falla al azar se investiga: se corre sola para separar la carga de una falla real | Reintentar hasta que pase esconde el problema | Error |
| Una prueba que abre un puerto lo elige en un rango seguro, no lo deja al azar | Algunos puertos son rechazados por el cliente y la prueba falla cada tanto | Error |

## Cifras y reportes

| Regla | Por qué | Origen |
|---|---|---|
| Antes de rediseñar un reporte se revisan sus cálculos contra los registros de origen. El error confirmado se corrige con una prueba; lo que es regla del negocio se informa y no se cambia | Un reporte prolijo con un número mal es peor que uno feo | Pedido |
| Un reporte nuevo se cruza, período por período, con otra pantalla o con la suma directa de los registros, y un período se recalcula por otro camino | Dos cálculos que comparten el mismo error coinciden entre sí | Práctica |
| Antes de afirmar algo de un cálculo, se lo ve en registros reales, no solo en el código | Se informó que un descuento no se restaba, y ya venía aplicado | Error |
| En un cambio que no debe mover cifras, se guarda la respuesta del servidor antes y se compara después, carácter por carácter, para varios períodos y uno sin datos | Demuestra que cambiar la consulta no cambió el resultado | Práctica |
| En una tabla de cifras se mide que ninguna celda corte su contenido, con los grupos cerrados y abiertos | A simple vista no se nota un dígito que falta | Práctica |
| Un caso que todavía no existe en los datos reales se cubre con pruebas y se informa que no se vio con un caso real | El usuario sabe qué parte no se vio funcionando | Práctica |

## En el navegador

| Regla | Por qué | Origen |
|---|---|---|
| Se usa el servidor que ya está corriendo; si no hay ninguno, se pregunta antes de iniciarlo | El usuario ya tiene la página abierta | Pedido |
| Cada cambio de pantalla se usa de verdad y se muestra con capturas | El usuario quiere ver que funciona | Pedido |
| Tamaños: 375, 768, 1280 y 1440 px, en claro y en oscuro | Cada tamaño rompe cosas distintas | Práctica |
| Recorrido de todas las pantallas a 375 y 1280 px: sin errores de consola, sin pedidos fallidos, sin movimiento lateral | Encuentra lo que el cambio rompió lejos de donde se tocó | Pedido |
| Se recorren también los anchos intermedios, de 320 a 1920 px, con un barrido que busca desborde lateral | Los cortes aparecen en 640, 1024 o 1366 px, no en los extremos | Error |
| Después de cambiar márgenes se revisa de nuevo todo lo que comparte renglón | El aire nuevo le saca lugar al contenido y lo parte | Error |
| Se mide, no se estima: alto de filas, márgenes, anchos, contraste | «Se ve bien» no detecta dos píxeles de diferencia | Práctica |
| Un envío se prueba con respuestas simuladas para cada final: aceptado, con cambios, falla, demora y salir a mitad de camino | Se ve todo sin guardar datos falsos | Práctica |
| Los textos libres se prueban largos y con emojis | Un texto cortado a la mitad de un emoji puede trabar un registro | Error |
| Las fotos se revisan a ojo contra su nombre, todas juntas | Una foto en el producto equivocado no la detecta ninguna prueba | Práctica |
| Una pantalla con tablas anchas se prueba con el menú abierto y con el menú achicado, también a 1366 y 1920 px | El ancho disponible cambia y la tabla entraba en un solo caso | Error |
| Después de cambiar de modo o de abrir algo animado, se espera a que termine antes de capturar | Una captura a mitad del cambio muestra colores que no existen | Error |
| Antes de mirar pantalla por pantalla se corre un barrido de medidas: alturas, tamaños de letra y desbordes | Encuentra los controles desparejos que a ojo no se ven | Práctica |
| Cada flujo se repite completo en tamaño celular: agregar, modificar, quitar y validar | Un botón abría su menú detrás de la ventana: se veía bien y no se podía usar | Pedido |
| Todo lo flotante se abre también dentro de una ventana, y una prueba automática revisa que use la capa de encima | Es la falla que dejó sin poder cargar renglones desde el celular | Error |
| Después de un cambio pensado para el celular se recorre la misma parte en computadora | Comparten piezas | Práctica |
| Al recorrer se navega dentro de la aplicación en lugar de recargar | Recargar muchas veces activa el límite de pedidos del servidor | Error |
| Un documento se prueba generándolo y midiendo el archivo: hoja, orientación, márgenes, encabezado, acentos como texto y paginado. La impresión se mide sobre un archivo, no en la vista previa | En pantalla no se ven dos milímetros de diferencia | Práctica |
| Lo que se dibuja con una biblioteca en el navegador se prueba en un navegador de dos o tres años atrás | La versión moderna fallaba en equipos sin actualizar | Error |
| Alta, edición y baja reales de cada tipo de registro. El permiso para guardar se pide una vez por proyecto, y se hace sobre la base de desarrollo, con registros marcados como prueba | Abrir un formulario no prueba que guarde, y sin el permiso un agente no guarda nada | Pedido |
| Las acciones se prueban con clic completo: apretar y soltar afuera no debe abrir nada, y desplazar en el celular tampoco | El usuario lo vio fallar | Pedido |
| En un formulario: guardar vacío, salir con cambios y salir sin cambios | Son los tres casos que más fallan | Pedido |
| Atrás y adelante del navegador en cada recorrido | Un registro abierto puede quedar atrapado en el historial | Pedido |
| En un refactor que no debe cambiar la vista, se comparan los estilos calculados antes y después | Demuestra que no cambió nada, pantalla por pantalla | Práctica |
| Una pestaña propia para probar, que se cierra al terminar, y el tamaño de ventana se restablece | La pestaña del usuario no se toca | Práctica |

Para comprobar que nada se sale de la pantalla, en la consola del navegador (debe devolver una lista vacía):

```js
[...document.querySelectorAll("main, main *")].filter(
  (el) => el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX),
);
```

## Permisos

| Regla | Por qué | Origen |
|---|---|---|
| Cada rol se prueba ingresando con él: qué pantallas ve, qué botones tiene | Ocultar un botón no alcanza si la dirección abre igual | Pedido |
| Lo mismo se pide directo al servidor, sin pasar por la pantalla | La protección real está en el servidor | Pedido |
| Se intenta subir los permisos propios: rol, cuenta y sesión vieja | Es la falla más grave y la menos visible | Error |

## Revisión independiente

| Regla | Por qué | Origen |
|---|---|---|
| Un cambio de seguridad, de datos que no se pueden rehacer o de publicación lo revisa alguien que no lo escribió | El autor prueba lo que pensó; el revisor, lo que no | Práctica |
| El revisor recibe el pedido completo y la versión anterior, no solo el cambio | Necesita saber qué se quería lograr | Práctica |
| Lo que encuentra se corrige y se deja como prueba | No vuelve a pasar | Práctica |

## Cuando una comprobación da distinto

| Regla | Por qué | Origen |
|---|---|---|
| Antes de culpar al código, se revisa la comprobación | Una herramienta puede alterar un argumento o una dirección sin avisar | Error |
| Un aviso raro en el registro se sigue hasta entenderlo, aunque todo responda bien | Puede ser inofensivo aquí y grave en el servidor | Práctica |
| Para confirmar una sospecha se compara con el servidor real, solo mirando | Evita arreglar algo que no está roto | Práctica |
| Una prueba que falla por tiempo con la máquina cargada se repite sola dos veces, y se informan las dos cosas | Corrían a la vez tipos, pruebas, compilación y auditoría | Error |
| Si la pantalla muestra una versión vieja después de varios cambios seguidos, se espera y se recarga una vez antes de dar por malo el cambio | El servidor de desarrollo no llegó a tomar escrituras muy rápidas | Error |

## Qué se informa

| Siempre | Ejemplo |
|---|---|
| Cuántas pruebas pasaron y cuáles fallaron | «1014 pasan; 1 falla, de otro agente» |
| Qué se recorrió en el navegador | «80 pantallas a 375 y 1280 px, claro y oscuro» |
| Qué no se probó | «Un celular real, la descarga del archivo» |
| Qué se encontró y no se tocó | «Exportar no hace nada en una pantalla, desde antes» |

## Lista de control

- [ ] La prueba nueva falló antes del cambio y pasa después.
- [ ] Todas las suites pasan, corridas completas.
- [ ] El cambio se usó en el navegador, con capturas.
- [ ] 375 y 1280 px, claro y oscuro, sin errores de consola ni movimiento lateral.
- [ ] Se guardó, editó y borró un registro real.
- [ ] Se probó con un rol sin permisos.
- [ ] El informe dice qué quedó sin probar.
