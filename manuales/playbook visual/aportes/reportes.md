# Aporte: reportes y menú

Sesión: reportes y menú de un sistema de gestión · 26 y 27/12/2026
Qué hizo: revisó los cálculos de los reportes existentes, los rediseñó, armó tres reportes nuevos y dejó los estados
contables como tabla sola. Antes, hizo el menú que se achica a iconos y se ubica donde quiere cada usuario.

Solo figura lo que no está ya en los capítulos. Las medidas son las que se probaron y sirven como punto de partida.

## Reglas

### Cálculos de un reporte

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Antes de rediseñar un reporte se revisan sus cálculos contra los registros de origen. El error confirmado se corrige con una prueba; lo que es regla del negocio se informa y no se cambia | Un reporte prolijo con un número mal es peor que uno feo | La suma directa de los registros de un período da lo mismo que la pantalla | Pedido | pruebas |
| Costo y cantidad se multiplican en la misma unidad; si uno está por tonelada y el otro en kilos, se convierte | Una valuación de existencias daba mil veces de más | Prueba con un artículo de cada unidad y un total hecho a mano | Error | diseño |
| Un movimiento entre cuentas propias no es ingreso ni egreso: se muestra aparte | Inflaba los dos lados del flujo | Prueba: una transferencia interna no mueve ingresos ni egresos | Error | diseño |
| Ventas y costos se comparan en la misma base, los dos sin impuestos | La ganancia que se veía era el impuesto | Un mes recalculado a mano | Error | diseño |
| Antes de restar un descuento o un ajuste, se mira en registros reales si ya viene aplicado en cada renglón | Restarlo otra vez lo duplica | Se toman los registros reales que tienen descuento y se compara renglón por renglón | Error | diseño |
| Si la tabla lista una parte (los N primeros), el total es el del período completo y la pantalla lo dice | El total sumaba solo lo listado | Prueba con más registros que el tope | Error | diseño |
| Un período que todavía no empezó no se dibuja ni entra en un promedio | Contaba como cero y bajaba el promedio | Prueba con la fecha a mitad de un período | Error | diseño |
| Un precio o un costo que falta deja el resultado vacío, nunca cuenta como cero. Si se usa el de otro período, la pantalla lo aclara | Un costo en cero se lee como ganancia total | Prueba con un período sin compras | Práctica | diseño |
| Un dato que no puede ser cierto queda fuera de los promedios. Límite probado: un precio más de 4 veces por encima o por debajo de la mediana del mismo artículo | Unos pocos registros mal cargados cambiaban el resultado de un mes | Se calcula con y sin esos registros y se informa la diferencia | Práctica | diseño |
| Los registros mal cargados que encuentra un reporte no se corrigen: se listan, cada uno abre su registro, y se le avisa al usuario | Corregir datos lo decide el dueño | Cada renglón de la lista abre el registro | Práctica | trabajo |
| Un valor que figura en dos lugares se cuenta una sola vez: los documentos pendientes o la cuenta que los agrupa, no los dos | Duplica el total de lo que la empresa tiene | Cada parte del total coincide con su pantalla de origen | Práctica | diseño |
| Lo que queda fuera de un total se lista al pie, con el motivo | Se ve que no fue un olvido | Recorrido de la pantalla | Práctica | diseño |
| Una referencia del rubro se muestra solo si corresponde al producto de la empresa; si no, el reporte compara contra su propio historial | Una referencia de otro tipo de producto hacía ver mal un resultado normal | Se contrasta la referencia con los datos reales antes de mostrarla | Error | diseño |
| Si el eje de un gráfico no empieza en cero, el subtítulo lo dice | Un eje recortado exagera las diferencias | Recorrido de cada gráfico | Práctica | diseño |

### Tabla de un estado contable

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Los importes van en una sola unidad, la moneda entera, sin selector para cambiarla | El usuario pidió quitar el selector y dejar siempre la moneda entera | No hay control de unidad en la pantalla | Pedido | diseño |
| No se agrega un control para resolver un problema de espacio | El selector de unidad nació para que la tabla entrara, y el usuario lo hizo quitar | Cada control de la pantalla responde a algo que el usuario necesita elegir | Pedido | diseño |
| El aire de las celdas no se achica para que la tabla entre. Si no entra, se desplazan los períodos y la columna de totales queda fija | El usuario vio «todo muy pegado» en la versión que entraba justa | Se mide el relleno: igual a los dos lados de cada celda | Pedido | diseño |
| La primera y la última columna dejan contra el borde un margen mayor que el de las celdas, igual en las dos puntas. Probado: 20 px contra 10 px | El usuario pidió márgenes laterales | Medición de las dos puntas | Pedido | diseño |
| Entre columnas de cifras no van líneas verticales: separa el espacio | Con líneas, los números se ven encerrados | Captura con la tabla llena | Práctica | diseño |
| El dato secundario de una celda (participación, variación) va siempre debajo del importe | Si a veces entra al lado y a veces baja, la fila se desalinea | Captura con columnas de distinto ancho | Error | diseño |
| Una columna fija contra el borde se superpone un píxel hacia afuera | Con anchos con decimales queda una rendija por donde se ve pasar el contenido | Acercar la vista al borde mientras se desplaza la tabla | Error | diseño |
| Los niveles de una tabla con grupos se distinguen por sangría y peso de la letra, sin un icono repetido en cada fila | El icono le quitaba lugar al nombre y lo partía | Se mide que ningún nombre se parta a mitad de palabra | Práctica | diseño |
| Al quitar un bloque de una pantalla, lo que ese bloque aclaraba pasa a lo que queda | La aclaración «sin impuestos» estaba en el indicador que se eliminó | Leer la pantalla nueva sin conocer la anterior | Práctica | diseño |
| Mientras carga otro período, las cifras anteriores siguen a la vista, atenuadas | Una pantalla en blanco entre un año y otro parece una falla | Cambiar de período con la red lenta | Práctica | diseño |
| En celular, una tabla de períodos muestra un período por vez, con flechas para cambiarlo, y el total al lado | Doce columnas no entran, y en tarjetas se pierde la lectura por fila | A 375 px no hay movimiento lateral ni cifras cortadas | Práctica | diseño |

### Velocidad y limpieza

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Una pantalla no pide datos que ya no muestra | Al quitar los indicadores quedaba un pedido de más al servidor | Una prueba cuenta los pedidos de la pantalla | Práctica | diseño |
| Un filtro por fecha se escribe como rango, desde el primer día incluido hasta el primer día siguiente excluido, sin aplicar una función a la columna | Así la base puede usar el índice de la fecha | Prueba sobre la consulta, y la respuesta es idéntica antes y después | Práctica | seguridad-datos |
| Al quitar una pieza se borra también el código que quedó sin uso, después de buscar que nadie más lo use | El código muerto se confunde con código vigente | El control de código sin uso no marca nada en lo que se tocó | Práctica | trabajo |
| Un estilo compartido no se cambia para una sola pantalla: el cambio va en el estilo propio de esa pantalla | Otra pantalla perdió su recuadro por un cambio pensado para una | Buscar quién lo usa antes de editar, y capturar esas pantallas | Error | diseño |

### Forma de trabajo

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Si el usuario pide integrar algo «como en» otro sistema, la primera versión tiene el nivel de detalle del modelo. Los agregados se proponen aparte | La primera versión sumó indicadores, gráficos y evolución, y hubo que rehacerla más simple | Se compara bloque por bloque con el modelo | Pedido | trabajo |
| Una propuesta de reportes nuevos dice, para cada uno, qué decisión apoya, qué datos ya cargados usa y de qué fuente sale, en orden de prioridad. No se construye hasta que el usuario elige | El usuario pidió propuestas basadas en fuentes profesionales del rubro | Cada reporte de la lista cita su fuente | Pedido | trabajo |
| Una excepción a una regla de diseño ya aprobada se anota en el manual como excepción, con las palabras del usuario | Sin la nota, el próximo agente la «corrige» | El manual la tiene escrita | Práctica | trabajo |
| Un reporte nuevo usa un permiso existente cuando quien ya ve los datos de origen puede verlo, y se informa quién lo va a ver | No hace falta tocar la base para estrenarlo | Ingresar con un rol que no tiene ese permiso | Práctica | seguridad-datos |

### Pruebas

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Un reporte nuevo se cruza, período por período, con otra pantalla o con la suma directa de los registros, y un período se recalcula por otro camino | Dos cálculos que comparten el mismo error coinciden entre sí | Diferencia cero, anotada en la bitácora | Práctica | pruebas |
| En un cambio que no debe mover cifras, se guarda la respuesta del servidor antes y se compara después, carácter por carácter, para varios períodos y uno sin datos | Demuestra que cambiar la consulta no cambió el resultado | Las respuestas son iguales | Práctica | pruebas |
| En una tabla de cifras se mide que ninguna celda corte su contenido, con los grupos cerrados y abiertos | A simple vista no se nota un dígito que falta | La medición devuelve una lista vacía | Práctica | pruebas |
| Una pantalla ancha se prueba con el menú abierto y con el menú achicado | El ancho disponible cambió 172 px entre un caso y otro, y la tabla entraba en uno solo | Captura de los dos casos | Error | pruebas |
| Después de cambiar de modo o de abrir algo animado, se espera a que termine antes de capturar | Una captura a mitad del cambio muestra colores que no existen | La captura coincide con la pantalla en reposo | Error | pruebas |
| Un caso que todavía no existe en los datos reales se cubre con pruebas y se informa que no se vio con un caso real | El usuario sabe qué parte no se pudo ver funcionando | El informe lo dice | Práctica | pruebas |

### Menú

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Lo que cada uno elige del menú (achicado, posición) se guarda por usuario, no por equipo | Dos personas comparten una computadora | Ingresar con dos usuarios en el mismo equipo | Pedido | diseño |
| El logo y la cuenta forman parte del menú y se mueven con él | El usuario lo pidió al ver el menú en otra posición | Recorrido por cada posición | Pedido | diseño |
| Al achicar o mover el menú, el contenido ocupa todo el ancho que queda, con el mismo margen a los dos lados | El usuario pidió que «siempre se expanda al ancho disponible» y simetría de espaciado | Medición de los márgenes en cada posición | Pedido | diseño |
| Con el menú achicado, el desplegable de un grupo lleva de título el nombre del grupo con su icono | Sin título no se sabe de qué grupo son las opciones | Abrir cada grupo con el menú achicado | Pedido | diseño |

### Comunicación

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| Cuando una corrección cambia una cifra que el usuario ya vio, se muestra el antes y el después en una tabla, con la causa en una línea | Un resultado que pasa de ganancia a pérdida necesita explicación en el momento | El informe trae las dos cifras | Práctica | comunicación |

## Errores que costaron tiempo

| Qué pasó | Causa | Cómo evitarlo |
|---|---|---|
| Un reporte se entregó con indicadores, gráficos y evolución, y hubo que rehacerlo como una hoja simple | Se agregó por encima del modelo que el usuario había señalado | Primera versión al nivel del modelo; lo demás se propone |
| Una tabla se ajustó para que entraran doce períodos y el total, y el usuario la vio apretada | Se achicó el relleno de las celdas para ganar ancho | El aire no se negocia: se desplaza la tabla y el total queda fijo |
| Se armó un selector de unidad que el usuario pidió quitar | Era una solución a un problema de espacio, no un pedido | No agregar controles para que algo entre |
| Otra pantalla perdió su recuadro | Se editó un estilo compartido antes de mirar quién más lo usaba | Buscar los usos primero y cambiar el estilo propio de la pantalla |
| Una captura en modo oscuro salió con colores mezclados y hubo que repetirla | Se capturó durante el cambio de modo | Esperar a que termine la transición |
| Al lado de la columna fija de totales asomaba texto de los períodos | Anchos con decimales dejaban una rendija | Superponer la columna un píxel y mirar el borde de cerca |
| Se le pasó al usuario una referencia del rubro que no era la de su producto | Se tomó la cifra más citada sin contrastarla con los datos | Comparar la referencia con los datos reales antes de nombrarla |
| Se informó que un descuento no se restaba, y ya venía aplicado en cada renglón | Se leyó el código sin mirar registros reales | Antes de afirmar algo de un cálculo, verlo en registros reales |

## Lo que no funcionó o quedó sin probar

- El filtro por rango de fechas: se comprobó que la respuesta es idéntica, pero no se midió si responde más rápido.
- Después del último cambio de espaciado se corrieron solo las pruebas de reportes, no la suite completa.
- La tabla del estado contable no se miró a 768 ni a 1280 px; sí a 375, 1366, 1440 y 1920 px.
- El modo oscuro en celular no se volvió a mirar después del último cambio de espaciado.
- Con el menú abierto, a 1440 px los dos últimos meses se ven desplazando la tabla. El usuario no confirmó que lo prefiera así.
- Nada de esto se probó en un celular real ni está publicado.
- Las pruebas de uno de los reportes nuevos se escribieron junto con el código: no se las vio fallar antes.
- Las notas de crédito están cubiertas por pruebas, pero no había ninguna cargada para verlo con un caso real.
- Quedan tres pruebas en rojo en pantallas de otros agentes; se informaron y no se tocaron.
- De los arreglos de velocidad del menú y de la apertura de formularios no quedó registro en ningún documento, así que no
  aporto reglas de eso. Quien lo retome tiene que medir de nuevo.

## Dudas o reglas que chocan con otras

- **Celular.** El capítulo de diseño dice que una tabla ancha pasa a tarjetas. La tabla de períodos de un estado contable
  quedó como tabla, con un período por vez y el total. Falta decidir si es una excepción o si se cambia.
- **Filas de una línea.** En listados, toda fila mide lo mismo y lleva una línea. En la tabla de un reporte, una celda
  tiene hasta tres renglones: importe, participación y variación. Conviene decir que la regla es de listados.
- **Totales arriba.** El capítulo pide que los totales se lean arriba. En un estado contable el resultado va en la última
  fila, porque sigue el orden de la cuenta, y el total del año va en la última columna.
- **Unidad a la vista.** Al quitar el título de la tabla, que los importes están en moneda entera ya no se lee en
  pantalla. La regla de no repetir información lo permite; falta que el usuario diga si quiere verlo escrito.
- **Tamaños de prueba.** El capítulo de pruebas lista 375, 768, 1280 y 1440 px. Para tablas anchas hicieron falta 1366 y
  1920 px, con el menú abierto y achicado. Propongo sumarlos para las pantallas con tablas de períodos.
