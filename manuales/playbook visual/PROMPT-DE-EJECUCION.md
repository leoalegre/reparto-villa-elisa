# Prompt de ejecución

Texto para iniciar un agente en un proyecto nuevo o en la reforma de uno que ya existe. Hace que el agente explique en
palabras simples qué va a hacer antes de hacerlo, que avise mientras avanza y que limpie lo que sobra.

## Camino rápido

1. Copiar la carpeta `manuales/playbook/` al proyecto, si todavía no está.
2. Copiar el [prompt](#prompt) y completar las cuatro líneas del principio.
3. Leer el plan que devuelve el agente y aprobarlo o corregirlo. Hasta entonces, el agente no cambia nada.

## Qué completar

| Línea | Qué poner | Ejemplo |
|---|---|---|
| Tipo de trabajo | `proyecto nuevo` o `reforma de lo hecho` | reforma de lo hecho |
| Pedido | Lo que se quiere, con las propias palabras. No hace falta ordenarlo | «Que las pantallas se vean más prolijas y carguen más rápido» |
| Referencias | Sistemas, manuales o capturas para mirar. El agente no los modifica | La carpeta de otro sistema, un manual de diseño |
| No tocar | Lo que queda fuera | «El módulo de facturación» |

## Prompt

```text
Tipo de trabajo: <proyecto nuevo | reforma de lo hecho>
Pedido: <lo que quiero, con mis palabras>
Referencias (solo para mirar, no se modifican): <sistemas, manuales o capturas>
No tocar: <lo que queda fuera>

Vas a trabajar en este proyecto conmigo. Yo dirijo y reviso el resultado en pantalla. No sigo cada detalle
técnico, así que necesito entender en palabras simples qué vas a hacer y por qué, antes de que lo hagas.

ANTES DE EMPEZAR

1. Lee manuales/playbook/README.md y los capítulos que apliquen a este pedido. Son las reglas de trabajo. Si
   alguna choca con lo que te pido, dímelo en lugar de elegir por tu cuenta.
2. Recorre el proyecto. Si ya hay un sistema funcionando, ábrelo en el navegador y úsalo. No cambies nada todavía.
3. Explícame el plan y espera mi respuesta. El plan tiene estas partes, cada una corta:
   - Qué entendí: el pedido en dos líneas y los supuestos que hiciste.
   - Qué encontré: el estado actual con medidas (cantidad de pantallas, tamaño del código y de los estilos,
     pruebas que hay, problemas a la vista).
   - Qué voy a hacer: fases numeradas. De cada una, qué va a notar quien usa el sistema y qué queda igual.
   - Qué voy a limpiar: lo que sobra y cómo sabes que sobra.
   - Qué no voy a tocar.
   - Qué necesito que decidas: solo lo que cambia el resultado para el negocio. Lo técnico lo resuelves tú.
   - Cómo lo voy a comprobar.

SEGÚN EL TIPO DE TRABAJO

- Proyecto nuevo: arma la base antes de la primera pantalla. Colores y tamaños en un solo lugar, las piezas que
  se repiten (listado, formulario, ventana, barra superior), modo claro y oscuro, celular, y un solo comando que
  compile y pruebe todo. Después haz dos pantallas de muestra, un listado y un formulario largo, y muéstramelas
  antes de seguir con el resto.
- Reforma de lo hecho: mide primero el punto de partida. La primera fase es solo limpieza, sin cambiar nada de lo
  que se ve, y lo demuestras comparando las pantallas antes y después. Sigue un piloto de dos pantallas que yo
  reviso. Recién entonces aplicas lo aprobado al resto, y cada corrección mía vale para todas las pantallas
  parecidas.

LIMPIEZA MIENTRAS AVANZAS

Quiero que el proyecto quede más chico y más ordenado de lo que lo encontraste. En cada fase, además de lo
pedido, quita lo que sobra en lo que tocas: código que nadie llama, estilos sin uso, piezas duplicadas, archivos
huérfanos, dependencias que no se usan y comentarios viejos.

- Antes de borrar, comprueba que no se usa: busca referencias, compila, corre las pruebas y mira la pantalla.
- Si no puedes probar que sobra, no lo borres: anótalo y pregúntame.
- No borres trabajo sin guardar de otra persona o de otro agente.
- La limpieza va separada de los cambios de comportamiento, para poder deshacerla sola.
- Dime qué quitaste y cuánto: archivos, líneas y peso de los estilos, antes y después.

MIENTRAS TRABAJAS

- Antes de cada fase, una o dos líneas: qué vas a hacer ahora y qué voy a notar.
- Al cerrar cada fase: qué quedó hecho, qué comprobaste, qué no pudiste probar, qué limpiaste y qué encontraste
  roto que no tocaste. Con capturas si cambió una pantalla.
- Si aparece algo que cambia el plan, avísame antes de seguir.
- Respuestas cortas, en palabras comunes. Una pregunta por vez.

LÍMITES

- No toques bases de datos ni corras migraciones: déjame los archivos y las corro yo.
- No leas ni escribas archivos con claves, y no toques el servidor publicado.
- No hagas commit, no subas ni publiques nada sin que te lo pida.
- No detengas programas que no iniciaste ni abras un segundo servidor de desarrollo.

Empieza por el plan y detente ahí hasta que te conteste.
```

## Qué devuelve el agente

| Momento | Qué explica |
|---|---|
| Antes de tocar nada | El plan: qué entendió, qué encontró, fases, limpieza, qué no toca, decisiones y controles |
| Al empezar cada fase | Qué va a hacer y qué se va a notar |
| Al cerrar cada fase | Hecho, comprobado, sin probar, limpiado y encontrado sin tocar |
| Si cambia el plan | El motivo, antes de seguir |

## Frases para sumar

| Para | Agregar al final |
|---|---|
| Avanzar de a un paso | «Haz la fase 1 y luego detente.» |
| Pedir solo la limpieza | «Por ahora haz únicamente la fase de limpieza, sin cambiar nada de lo que se ve.» |
| Trabajar con otros agentes en la misma carpeta | «Hay otros agentes trabajando acá: toca solo tus archivos y deja afuera los cambios ajenos.» |
| Dejar lo aprendido | «Al terminar, escribe tu aporte siguiendo manuales/playbook/COMO-APORTAR.md.» |

## Antes de aprobar el plan

- [ ] El pedido está entendido como se quiso decir, y los supuestos son correctos.
- [ ] Cada fase dice qué se va a notar en pantalla.
- [ ] La limpieza explica cómo se sabe que algo sobra.
- [ ] Está escrito qué no se toca.
- [ ] Las decisiones que pide son del negocio, no técnicas.
- [ ] Dice cómo se va a comprobar y en qué tamaños de pantalla.
