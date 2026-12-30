# 6. Comunicación

Cómo se le informa al usuario durante el trabajo y cómo se le cuenta una versión nueva al cliente.

## Camino rápido

1. Empezar por el resultado: qué quedó hecho y si funciona.
2. Decir qué se comprobó y qué no.
3. Cerrar con una sola pregunta, y solo si hace falta una decisión.

## Informes al usuario

| Regla | Por qué | Origen |
|---|---|---|
| Respuestas cortas por defecto; se amplía si el usuario lo pide | Regla del usuario | Pedido |
| Primero el resultado, después el detalle | Es lo que el usuario necesita para decidir | Práctica |
| Palabras comunes, oraciones completas. Los nombres técnicos van solo cuando el usuario los necesita para actuar | El usuario lee entre otras tareas | Práctica |
| Se dice lo que no se probó, lo que falló y lo que se encontró sin tocar | Un «listo» sin eso no es cierto | Práctica |
| Los números se informan con su medida: «1014 pruebas», «20 segundos fuera de línea» | «Todo bien» no dice nada | Práctica |
| Una pregunta por vez, al final, sola en su renglón | Se contesta con una palabra | Pedido |
| No se ofrecen menús de opciones si hay un camino claro: se recomienda uno | Regla del usuario | Pedido |
| En trabajos largos se avisa en los cambios de etapa y cuando aparece algo | El usuario no tiene que adivinar si avanza | Práctica |
| Cada cambio de pantalla se muestra con una captura | El usuario quiere verlo | Pedido |
| Las direcciones y los comandos van listos para copiar, uno por bloque | El usuario los ejecuta tal cual | Práctica |
| Si un dato anterior era incorrecto, se dice primero y con la corrección exacta | Pudo haber actuado según ese dato | Error |
| Al entregar una aplicación nueva, lo primero es decir si es aparte, cómo se abre y qué tiene que estar encendido | Es lo primero que pregunta el usuario | Pedido |
| Si un pedido puede referirse a dos lugares, se dice en cuál se aplicó y se ofrece el otro | Evita creer que quedó hecho donde no se tocó | Práctica |
| Un texto que promete algo del negocio (plazos, pagos, forma de trabajo) se escribe solo si está confirmado; si no, queda como borrador y se avisa | Una suposición publicada se lee como un compromiso | Error |
| Cuando una corrección cambia una cifra que el usuario ya vio, se muestra el antes y el después en una tabla, con la causa en una línea | Un resultado que pasa de ganancia a pérdida necesita explicación en el momento | Práctica |
| Si el usuario dice que no ve un cambio, se abre su misma dirección y se comprueba antes de contestar | La causa puede ser una recarga pendiente o el trabajo a medias de otro agente | Pedido |
| Si un arreglo para el celular cambia algo en la computadora, se informa aparte | Nadie lo espera | Práctica |

## Documentos del proyecto

| Regla | Por qué | Origen |
|---|---|---|
| El código y los commits van en inglés; lo que lee el usuario o el cliente, en su idioma, en tono neutro | Convención del proyecto | Pedido |
| Un manual empieza por lo que hay que hacer y sigue con tablas y listas de control | Se consulta en medio de una tarea | Práctica |
| Lo que se aprende al hacer una tarea se anota en su manual en el momento | La próxima vez empieza con ventaja | Práctica |
| Un manual general no nombra aplicaciones ni clientes; lo propio de un proyecto va en el manual de ese proyecto | Se puede pasar a otro equipo tal cual | Pedido |

## Mensaje al cliente por una versión nueva

| Regla | Por qué | Origen |
|---|---|---|
| Cada novedad se cruza con lo publicado antes de escribirla | Varios agentes resumen lo suyo y alguno puede prometer algo que no salió | Práctica |
| Se unen los resúmenes de todos los agentes en un solo mensaje, sin repetir | El cliente recibe una sola voz | Pedido |
| Se agrupa por lo que gana el cliente: diseño, velocidad, celular, trabajo diario, reportes, seguridad | El cliente no piensa en módulos de código | Pedido |
| Cada punto dice un beneficio concreto en una línea | Se lee en el teléfono | Práctica |
| Si un número del sistema cambia por una corrección, se avisa y se explica | Si no, el cliente cree que es un error | Práctica |
| De velocidad o seguridad se habla en general si no se midió antes y después | Un porcentaje inventado se vuelve en contra | Práctica |
| La seguridad se cuenta para dar tranquilidad, sin detallar cómo funciona cada defensa | Tranquiliza sin dar pistas | Pedido |
| Un prototipo se presenta como prototipo y se pide opinión | Baja la expectativa y abre el diálogo | Pedido |
| Se dice que quedan detalles por pulir y cómo avisar: una captura | El cliente colabora en vez de quejarse | Pedido |
| Se señala lo que conviene mirar con tiempo, como los reportes nuevos | Invita a explorar | Pedido |
| Formato del canal: títulos en negrita, viñetas cortas, un emoji por sección y el enlace completo | Así se lee bien en mensajería | Práctica |
| Antes de enviarlo, el usuario hace la prueba que quedó pendiente en producción | Es lo primero que el cliente va a tocar | Práctica |
| Si algo público todavía no debe usarse con clientes finales, el mensaje lo dice | Evita pedidos reales sobre un prototipo | Práctica |
| El resumen de cada agente lleva solo lo de su sesión, dice qué dejó afuera y recuerda enviarlo después de publicar | Lo de otros agentes puede no estar publicado | Práctica |

## Estructura del mensaje

1. Saludo y una frase con lo más importante.
2. Secciones por beneficio, de tres a seis líneas cada una.
3. Lo nuevo que no existía antes, marcado como primera versión si lo es.
4. Lo que sigue: detalles por pulir y cómo avisar.
5. Cierre que invita a recorrerlo.

## Lista de control

- [ ] El informe empieza por el resultado y dice qué no se probó.
- [ ] Hay una sola pregunta, o ninguna.
- [ ] Cada novedad del mensaje al cliente está publicada.
- [ ] Los cambios en números están avisados.
- [ ] No hay cifras de mejora que no se midieron.
- [ ] El prototipo está presentado como tal.
