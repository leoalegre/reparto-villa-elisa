# 1. Forma de trabajo

Cómo se planifica un trabajo grande, cómo se avanza con el usuario y cómo conviven varios agentes en un mismo proyecto.

## Camino rápido

1. Guardar el pedido con las palabras del usuario y anotar cómo se interpretó cada parte dudosa.
2. Mirar primero el sistema funcionando y los manuales que el usuario señala como referencia.
3. Escribir un plan en fases, con lo que se mide antes de empezar.
4. Hacer un piloto en dos pantallas, mostrarlo y esperar las correcciones.
5. Aplicar cada corrección en todo el sistema, fase por fase, probando en el navegador a medida que se avanza.
6. Cerrar cada fase con lo que se comprobó, lo que no y lo que se encontró fuera del alcance.

## Antes de empezar

| Regla | Por qué | Origen |
|---|---|---|
| Distinguir si el pedido es mirar, proponer o cambiar. Una revisión o una auditoría no modifican nada | Cambiar sin que lo pidan rompe la confianza | Práctica |
| El pedido se copia textual en el documento de la tarea. Las correcciones posteriores también, con su fecha | Un resumen pierde detalles que el usuario sí dijo | Práctica |
| Con pedidos por voz, anotar cómo se entendió cada palabra dudosa y marcarlo como supuesto | La transcripción cambia nombres propios y siglas | Error |
| Los sistemas que el usuario da como referencia se leen, nunca se modifican | Son de otro proyecto | Pedido |
| Antes de proponer, abrir el sistema y recorrerlo con un usuario de prueba | El código no muestra lo que se ve mal | Pedido |
| Lo que el usuario recuerda del sistema modelo se contrasta con el modelo, y se le dice la diferencia | La memoria describe cosas que el modelo no tiene | Práctica |
| Si el usuario pide algo «como en» otro sistema, la primera versión tiene el nivel de detalle del modelo. Los agregados se proponen aparte | Una primera versión con agregados hubo que rehacerla más simple | Pedido |
| Antes de rediseñar una pieza se mira cómo está resuelta en los otros sistemas del mismo usuario y se toma la mejor | El usuario señaló una mejor en otro proyecto suyo | Pedido |
| Antes de rediseñar un conjunto (documentos, reportes) se hace el inventario: cuáles existen y desde dónde se abre cada uno | Uno olvidado queda con el diseño viejo | Pedido |
| Los criterios que se toman de afuera se buscan en fuentes reconocidas y se anotan, con su enlace, en el documento de la tarea | Cada medida queda con respaldo | Pedido |
| Una propuesta de funciones nuevas dice, para cada una, qué decisión apoya, qué datos ya cargados usa y de qué fuente sale, en orden de prioridad. No se construye hasta que el usuario elige | El usuario elige con criterio y no se construye de más | Pedido |
| Una idea de la que se duda si es viable se prueba primero en un solo caso; si funciona, se extiende a todos los lugares | El usuario preguntó «¿esto es viable?», vio la prueba y pidió dejarlo en todos lados | Pedido |
| Medir el punto de partida: tamaño de estilos y de código, cantidad de pruebas, pantallas con problemas | Sin medida no se puede mostrar la mejora | Práctica |
| Un prototipo se arma con datos reales copiados, no con ejemplos inventados | Los problemas de los datos reales aparecen el primer día y no el último | Práctica |
| Lo que entra desde afuera (un pedido público) queda «a revisar» y una persona lo convierte con un clic, sin volver a cargarlo | El usuario quiere control antes de que un desconocido afecte sus números | Pedido |

## Plan y fases

| Regla | Por qué | Origen |
|---|---|---|
| Un cambio grande lleva un documento con tres partes: lo pedido (numerado), las tareas y una bitácora | Permite retomar el trabajo en otra sesión sin depender de la memoria | Pedido |
| La primera fase limpia sin cambiar lo que se ve: estilos y código sin uso. Se comprueba comparando las pantallas antes y después | Separa «ordenar» de «rediseñar»; si algo cambia a la vista, se nota enseguida | Práctica |
| El piloto son dos pantallas de referencia: un listado y un formulario largo | Las correcciones llegan antes de repetir un error en cien pantallas | Práctica |
| Lo que el usuario corrige en el piloto pasa a ser regla escrita del manual de diseño del proyecto | El usuario lo pide «para que sigas aplicando en todos lados» | Pedido |
| Si el usuario pide «hacé el paso N y luego detenete», se hace ese paso y se frena | Quiere revisar antes de seguir | Pedido |
| Se adelanta una fase cuando resuelve una queja concreta del usuario | Lo que más molesta va primero | Práctica |
| Una corrección sobre una pantalla se busca y se aplica en todas las parecidas | El usuario lo dice: «revisarlo en todas las páginas donde también suceda» | Pedido |
| Cada fase termina con una nota: decisiones, controles hechos, lo que quedó sin probar | El usuario decide con información completa | Práctica |
| Cuando una regla nueva reemplaza a otra ya aprobada por alguien, se avisa | Evita deshacer el acuerdo de otra persona sin que se entere | Práctica |
| Una adaptación general (celular, modo oscuro) entra por las piezas compartidas, no pantalla por pantalla | Todas las pantallas cambian juntas y quedan parejas | Práctica |
| Dos piezas casi iguales que necesitan el mismo arreglo se unen primero y se arreglan una vez | Había cuatro versiones con el mismo defecto | Práctica |
| Al quitar o reemplazar una pieza, el código y los estilos que quedaron sin uso se borran en el mismo cambio, después de buscar que nadie más los use | Lo que queda sin uso se confunde con lo vigente y se vuelve a usar por error | Práctica |
| Una excepción a una regla ya aprobada se anota en el manual como excepción, con las palabras del usuario | Sin la nota, el próximo agente la «corrige» | Práctica |

## Decisiones

| Regla | Por qué | Origen |
|---|---|---|
| Lo técnico lo resuelve el agente. Lo que cambia el significado de un dato del negocio se pregunta | Qué cuenta como «venta» lo decide el dueño, no el código | Práctica |
| Una pregunta por vez, corta, y se espera la respuesta | Varias preguntas juntas quedan a medio contestar | Pedido |
| Un «sí» cubre solo lo que se preguntó. Guardar, subir y publicar se piden por separado | Son pasos con consecuencias distintas | Práctica |
| Si el usuario deja pasar una pregunta, no se repite | Ya decidió no decidir ahora | Práctica |
| Lo que se encuentra roto fuera del alcance se anota y se informa, no se arregla de paso | Mezcla cambios y agranda el riesgo | Práctica |
| Los registros mal cargados que se encuentran no se corrigen: se listan, cada uno abre su registro, y se le avisa al usuario | Corregir datos lo decide el dueño | Práctica |
| Si se arregla un error viejo porque bloquea el trabajo, va en su propio commit y se informa | Queda claro qué cambió y por qué | Práctica |
| Si una respuesta anterior resultó equivocada, se corrige en la siguiente, con la prueba | El usuario pudo haber actuado según el dato malo | Error |
| No se le da la razón al usuario sin verificar; si está equivocado, se explica con evidencia | Acordar por cortesía cuesta más caro después | Pedido |

## Varios agentes en la misma carpeta

| Regla | Por qué | Origen |
|---|---|---|
| Cada agente toca sus archivos. Los cambios ajenos sin guardar no se incluyen en los commits propios | Un commit mezclado no se puede revisar ni deshacer | Práctica |
| Lo ajeno se anota en la bitácora como «trabajo de otra sesión» | Explica por qué quedó afuera | Práctica |
| Lo propio que depende de trabajo ajeno sin guardar queda sin guardar, y se dice | Guardado solo, no funciona | Práctica |
| Una prueba que falla en un archivo de otro agente se informa, no se arregla en silencio | Puede estar a medio hacer | Práctica |
| No se detienen servidores ni programas que uno no inició, y no se abre un segundo servidor de desarrollo | El usuario u otro agente los están usando | Pedido |
| Antes de armar un paquete para publicar, se confirma que los demás agentes terminaron | Lo que se publica es toda la carpeta, no solo lo propio | Pedido |
| Los límites del servidor (intentos de ingreso, pedidos por minuto) se comparten con el usuario: las pruebas automáticas van despacio y guardan respuestas | Un recorrido rápido puede dejar al usuario sin poder ingresar | Error |
| Una clave que el usuario pasa en el chat no se guarda ni se repite | Queda en documentos y bitácoras | Pedido |

## Datos de prueba

| Regla | Por qué | Origen |
|---|---|---|
| Los registros de prueba llevan un nombre que lo diga y se borran al terminar | Nadie debe confundirlos con datos reales | Práctica |
| Se informa lo que no se pudo borrar y por qué | Algunos sistemas solo desactivan | Práctica |
| Antes de borrar algo que uno no creó, se mira qué es. Si se borró por error, se repone y se informa | Un «PRUEBA» puede ser de otra persona | Error |

## Lista de control

- [ ] El pedido está copiado textual y los supuestos, anotados.
- [ ] Hay plan en fases y medida del punto de partida.
- [ ] El piloto fue revisado por el usuario antes de extender el cambio.
- [ ] Cada corrección se buscó en todas las pantallas parecidas.
- [ ] La bitácora dice qué se decidió, qué se comprobó y qué no.
- [ ] No hay cambios de otros agentes en los commits propios.
- [ ] Los datos de prueba se borraron o se informó cuáles quedan.
