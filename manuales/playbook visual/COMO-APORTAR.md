# Cómo aportar al playbook

Cada agente que trabajó en un proyecto escribe **un solo archivo** con lo que aprendió, en `manuales/playbook/aportes/`.
Después, un integrador pasa esas reglas a los capítulos. Así nadie pisa el trabajo de otro.

## Camino rápido

1. Leer el [índice](README.md) y el capítulo del tema propio, para no repetir reglas que ya están.
2. Copiar la [plantilla](#plantilla) en `aportes/<tema>.md`, por ejemplo `aportes/reportes.md`.
3. Completarla con reglas generales y pasarle al usuario un resumen de cinco líneas.

No se editan los capítulos ni los aportes de otros, y no se hace commit: eso lo decide el usuario.

## Qué es una buena regla

| Sí | No |
|---|---|
| Sirve en otro sistema sin cambiarle una palabra | Nombra la aplicación, el cliente, una pantalla, una dirección, un archivo o una tabla |
| Dice qué hacer, en una línea | Cuenta la historia de cómo se llegó |
| Trae su porqué y cómo se comprueba | Es una preferencia sin motivo |
| Salió de un pedido del usuario, de un error corregido o de algo probado | Es una idea que nadie probó |
| Da el límite cuando lo tiene: «hasta cuatro cifras» | «Usar pocas», «cuidar el espaciado» |

Ejemplo:

- **Mal:** «En el historial de ventas el paginador va separado de la tabla.»
- **Bien:** «En un listado, los totales, la tabla y el paginador van en recuadros separados, del mismo ancho y con la
  misma separación. Porque pegados se leen como un solo bloque. Se comprueba midiendo anchos y separaciones.»

Nunca se escriben claves, usuarios, direcciones de servidores ni datos de clientes.

## Dónde buscar para no olvidar nada

| Fuente | Qué sacar |
|---|---|
| Pedidos y correcciones del usuario, en sus palabras | Cada corrección suele ser una regla. Si la repitió, es una regla importante |
| Documentos de tareas del proyecto y su bitácora | Decisiones, supuestos y lo que quedó sin probar |
| Historial de commits | Los `fix` cuentan qué falló; los `feat`, qué se aprobó |
| Errores que costaron tiempo | Cómo evitarlos la próxima vez |
| Comprobaciones que encontraron fallas reales | Entran al capítulo de pruebas |
| Lo que el usuario aprobó sin cambios | También es una regla: funcionó |

## Origen de cada regla

| Origen | Cuándo |
|---|---|
| `Pedido` | El usuario lo pidió o lo corrigió |
| `Error` | Salió de una falla que hubo que arreglar |
| `Práctica` | Se probó y funcionó, sin que nadie lo pidiera |

## Capítulos

| Capítulo | Qué va |
|---|---|
| `trabajo` | Cómo planificar, avanzar por fases y convivir con otros agentes |
| `diseño` | Pantallas, en computadora y en celular |
| `pruebas` | Qué se prueba, cómo y qué se informa |
| `seguridad-datos` | Ingreso, permisos, límites, migraciones y exportaciones |
| `publicación` | Paquete, servidor, vuelta atrás y Git |
| `comunicación` | Informes al usuario y mensajes al cliente |

## Plantilla

```markdown
# Aporte: <tema>

Sesión: <título de la sesión> · <fecha>
Qué hizo: <dos líneas, sin nombres propios>

## Reglas

| Regla | Por qué | Cómo se comprueba | Origen | Capítulo |
|---|---|---|---|---|
| <qué hacer, en una línea> | <motivo> | <medición, prueba o recorrido> | Pedido | diseño |

## Errores que costaron tiempo

| Qué pasó | Causa | Cómo evitarlo |
|---|---|---|

## Lo que no funcionó o quedó sin probar

- <para que nadie lo dé por bueno>

## Dudas o reglas que chocan con otras

- <si una regla contradice un capítulo, se anota acá y decide el usuario>
```

## Para el integrador

1. Leer cada archivo de `aportes/` completo.
2. Pasar cada regla a su capítulo. Si ya está, se suma solo lo nuevo; si choca con otra, se anota y se le pregunta al
   usuario.
3. Quitar cualquier nombre propio que haya quedado.
4. Marcar el aporte como integrado en la tabla del [índice](README.md). El archivo del aporte se conserva.

## Mensaje para pasarle a cada agente

```text
Necesito tu aporte para el playbook general de trabajo. Leé manuales/playbook/COMO-APORTAR.md y seguilo:
escribí un solo archivo en manuales/playbook/aportes/<tu-tema>.md con las reglas generales que salieron de
lo que te pedí y de lo que hiciste y resultó bien. Sin contenido específico de esta aplicación: tienen que
servir en cualquier otro sistema. No edites los capítulos ni otros aportes, y no hagas commit. Al terminar,
pasame un resumen de cinco líneas.
```
