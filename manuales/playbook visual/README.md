# Playbook de trabajo

Reglas generales para construir, probar y publicar un sistema de gestión web con agentes. Salen de pedidos reales
del usuario, de errores corregidos y de prácticas que funcionaron. No nombran ninguna aplicación: sirven en cualquier
proyecto.

## Qué leer según la tarea

| Voy a… | Leer |
|---|---|
| Iniciar un agente en un proyecto nuevo o en una reforma | [Prompt de ejecución](PROMPT-DE-EJECUCION.md) |
| Empezar un trabajo grande o retomar uno | [1. Forma de trabajo](01-forma-de-trabajo.md) |
| Diseñar o corregir una pantalla | [2. Diseño](02-diseno.md) |
| Dar algo por terminado | [3. Pruebas](03-pruebas.md) |
| Tocar ingreso, permisos, base de datos o exportaciones | [4. Seguridad y datos](04-seguridad-y-datos.md) |
| Publicar en el servidor o guardar en Git | [5. Publicación y Git](05-publicacion-y-git.md) |
| Informar al usuario o escribirle al cliente | [6. Comunicación](06-comunicacion.md) |
| Sumar lo que aprendí | [Cómo aportar](COMO-APORTAR.md) |

## Las diez reglas que más pesan

1. El pedido del usuario se guarda con sus palabras y se cumple entero, en todos los lugares donde aplica.
2. Un cambio grande empieza por un plan en fases y un piloto que el usuario revisa.
3. Una corrección sobre una pantalla se aplica a todas las pantallas parecidas.
4. Antes de crear una pieza se busca una que ya exista.
5. En el celular la pantalla no se mueve hacia los lados.
6. Nada se da por terminado sin verlo funcionar en el navegador, en computadora, celular y modo oscuro.
7. Se dice siempre qué quedó sin probar.
8. Las bases de datos y el servidor no se tocan sin el sí del usuario, y nunca por un camino alternativo.
9. Publicar incluye poder volver atrás solo.
10. Lo que se le cuenta al cliente se cruza antes con lo que está publicado.

## Cómo está armado

Cada capítulo tiene un camino rápido, las reglas en tablas y una lista de control. Cada regla lleva su porqué y su
origen: `Pedido` (lo pidió o corrigió el usuario), `Error` (salió de una falla) o `Práctica` (se probó y funcionó).

Las reglas propias de un proyecto (nombres de piezas, colores, direcciones) van en los manuales de ese proyecto, no acá.

## Aportes

Cada agente escribe su archivo en `aportes/` siguiendo [Cómo aportar](COMO-APORTAR.md).

| Aporte | Tema | Estado |
|---|---|---|
| Sesión principal | Rediseño, pruebas, seguridad, publicación | Integrado: es la base de los capítulos |
| [aportes/tienda-y-diseno.md](aportes/tienda-y-diseno.md) | Sitio público con catálogo y pedidos | Integrado el 27/12/2026 |
| [aportes/reportes.md](aportes/reportes.md) | Cálculos, tablas de períodos y menú | Integrado el 27/12/2026 |
| [aportes/celular-documentos-e-instalacion.md](aportes/celular-documentos-e-instalacion.md) | Marca, documentos, celular e instalación | Integrado el 27/12/2026 |

## Decisiones del usuario

| Fecha | Decisión |
|---|---|
| 27/12/2026 | Confirmadas las [diferencias entre el sistema interno y el sitio público](02-diseno.md#diferencias-con-el-sistema-interno) |
| 27/12/2026 | Los filtros en celular se abren en una ventana, con «Ver resultados», también en el sitio público |
| 27/12/2026 | Excepciones para tablas de períodos, estados contables y el visor de documentos en celular; la unidad de los importes se escribe una vez; el permiso para guardar registros de prueba se da una vez por proyecto |

## Deuda anotada

Algunos botones miden menos de 44 px en la barra superior del celular, en reportes y en el sitio público. Gana la
regla general.
