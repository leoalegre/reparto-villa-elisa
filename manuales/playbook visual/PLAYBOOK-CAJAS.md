# Cajas · movimientos, transferencias y conciliación

[Compra, venta y despacho](PLAYBOOK-STOCK.md#solicitudes-reproducibles-del-ejemplo) · [Pago y cobro](PLAYBOOK-CAJAS.md#pago-y-cobro-del-ejemplo) · [Verificación cruzada](PLAYBOOK-CUENTAS-CORRIENTES.md#verificación-cruzada-de-una-venta-y-su-anulación)

Una caja representa el dinero de una cuenta en su moneda. **El cobro o el pago genera el movimiento de caja.** El simple registro de una venta, el despacho y la recepción de mercadería no acreditan ni debitan dinero. Si el comprobante incluye cobros o pagos, estos se procesan dentro de la misma transacción.

La referencia es WebMTAvicola en la revisión `bb3d916`. Las rutas parten de la raíz del repositorio. Ver también [cuentas corrientes](PLAYBOOK-CUENTAS-CORRIENTES.md) y [stock](PLAYBOOK-STOCK.md). Los importes de los escenarios son ilustrativos. Las consultas de conciliación permiten verificar la instalación de destino.

## 1. Seguir una operación de punta a punta

Suponer una sucursal, un producto simple, una cuenta de efectivo ARS, un cliente y un proveedor. Ambos comprobantes generan deuda por el total. Sin impuestos adicionales, descuentos ni otros movimientos. Los $100.000 iniciales deben estar respaldados por un movimiento de apertura o por la historia previa para que la suma de movimientos los incluya.

| Paso | Movimiento de caja | Saldo ARS | Deuda cliente | Deuda con proveedor | Stock |
|---|---|---:|---:|---:|---:|
| Apertura desde cero | Ingreso 100.000 | 100.000 | 0 | 0 | 0 |
| Comprar 100 unidades a $500 | Ninguno | 100.000 | 0 | 50.000 | 100 |
| Pagar $20.000 al proveedor | Egreso 20.000 | 80.000 | 0 | 30.000 | 100 |
| Registrar venta pendiente, 20 a $2.000 | Ninguno | 80.000 | 40.000 | 30.000 | 100 |
| Despachar las 20 unidades | Ninguno | 80.000 | 40.000 | 30.000 | 80 |
| Cobrar $15.000 al cliente | Ingreso 15.000 | **95.000** | **25.000** | **30.000** | **80** |

Al finalizar hay tres movimientos de caja si se partió de una caja vacía. El total de ingresos es $115.000 y el de egresos $20.000. Registrar también los totales de compra y venta en caja produciría un saldo incorrecto.

## 2. Identificar los datos que se escriben

Consultar `server/prisma/schema.prisma` y las definiciones de tablas en `database/sistema_mt_avicola_3-10-26.sql`. Los identificadores son `INT`, los importes y cotizaciones `DECIMAL(18,2)`, y las fechas `DATETIME`. En Prisma los nombres de campo comienzan con minúscula, por ejemplo `idCuenta` se mapea a `IdCuenta`.

| Tabla SQL / modelo Prisma | Campos y relaciones relevantes |
|---|---|
| `cuentas` / `Cuenta` | `Id` identifica el medio, `Nombre` es `VARCHAR(100)`, `IdMoneda` apunta a `monedas.Id`. `EsTransferenciaTerceros` es un indicador booleano. |
| `cajas_saldos` / `CajaSaldo` | `Id` es la clave de caja. `IdCuenta` es FK a `cuentas.Id` y tiene restricción única. `Saldo` parte de 0. Existe a lo sumo una fila por cuenta. |
| `cajas_movimientos` / `CajaMovimiento` | `Id` identifica el asiento. `IdCaja` apunta a `cajas_saldos.Id`. `Fecha` es la fecha de negocio. `IdNombreMov` apunta a `nombresmovimientos.Id`. `IdMov` identifica el origen, puede ser nulo. `Concepto` admite 200 caracteres o nulo. `Ingreso` y `Egreso` parten de 0. Índices por caja, por caja y fecha, y por tipo. |
| `cajas_transferencias_cuentas` / `CajaTransferenciaCuenta` | `Id`, `Fecha`, pares `IdCuentaOrigen` y `IdCuentaDestino`, `IdMonedaOrigen` y `IdMonedaDestino`, `ImporteOrigen` e `ImporteDestino`. `IdMovCajaOrigen` e `IdMovCajaDestino` son FK obligatorias a `cajas_movimientos.Id`. `Cotizacion`, `Concepto` y `NotaInterna` pueden ser nulos. Los dos textos admiten 200 caracteres. |
| `clientes_cobros` / `ClienteCobro` | `IdCliente`, `IdVenta` opcional, `IdCuenta`, `IdMonedaPago`, `IdMonedaCC`, `Fecha`, `ImporteTotal`, `Cotizacion` y `Conversion`. Guarda `IdMovCaja` e `IdCCMov` al resolver los efectos. Para terceros usa también `IdProveedor` e `IdPago`. |
| `proveedores_pagos` / `ProveedorPago` | Misma estructura financiera, con `IdProveedor`, `IdCompra` opcional e `IdCobro` opcional y único, FK a `clientes_cobros.Id`. |

Los movimientos y transferencias registran `IdUsuarioRegistra` y `FechaRegistra` al crearse. `IdUsuarioModifica` y `FechaModifica` son opcionales. La fecha de registro puede diferir de la fecha de negocio.

**Separar las claves.** Para obtener el historial de la cuenta 23, el volcado citado muestra `cajas_saldos.Id = 671`, `IdCuenta = 23`. Corresponde buscar movimientos con `IdCaja = 671`. No hay una dimensión de sucursal en `cajas_saldos`. Al migrar, resolver cada ID en los datos del destino.

### Cómo rastrear el origen

`server/src/utils/nombreMovimiento.ts` define `NombreMovimiento`, `resolveNombreMovimientoId` y `labelNombreMovimiento`. El par `(IdNombreMov, IdMov)` indica qué tabla buscar. Un mismo número de origen puede aparecer en diferentes tablas.

| IdNombreMov | Etiqueta | Significado de IdMov |
|---:|---|---|
| 3 | `COBRO` | `clientes_cobros.Id` |
| 4 | `PAGO` | `proveedores_pagos.Id` |
| 5 | `TRANSF. INTERNA` | `cajas_transferencias_cuentas.Id`, en ambos movimientos |
| 6 | `AJUSTE MANUAL` | Normalmente nulo al cargar un importe manual o ajustar |
| 7 | `GASTO` | `gastos.Id` |

En cobros y pagos se recorre también el camino inverso mediante `IdMovCaja → cajas_movimientos.Id`. Es un vínculo lógico que el servicio mantiene. El esquema consultado no declara una FK para este campo. El movimiento de caja de un cobro de venta apunta al **cobro**, y `clientes_cobros.IdVenta` permite llegar al comprobante.

## 3. Definir quién actualiza el saldo

`server/src/services/cuentaService.ts` crea la cuenta. La base puede inicializar la caja al insertarla. Si falta el saldo, `getOrCreateCajaSaldoForCuenta(idCuenta, tx)` en `server/src/services/cajaSaldoService.ts` hace `upsert` por la clave única con saldo 0 para altas y sin cambios para existentes. El volcado, por ejemplo, contiene la cuenta 19 de efectivo ARS sin fila de saldo inicial.

**Verificar el SQL antes de replicar.** `database/sistema_mt_avicola.sql` incluye encabezados de disparadores con cuerpos vacíos. `database/sistema_mt_avicola_3-10-26.sql` incluye las definiciones ejecutables indicadas abajo. Prisma describe los modelos y no reproduce estos disparadores. En el volcado fechado todavía falta `proveedores_pagos.IdCompra`. Su incorporación se documenta en `notas-cambios/migraciones_sql/15-Compras-recepciones-pagos.sql` con FK a `compras.Id` y `ON DELETE SET NULL`.

La sección de cajas de `notas-cambios/migraciones_sql/03-Triggers y stored procedures.sql` también define estos cuatro disparadores. El servicio implementa el recálculo de caja con Prisma. No depende de un procedimiento almacenado para esa tarea.

Sea `neto(m) = m.Ingreso - m.Egreso`. Todos los disparadores siguientes son por fila y se ejecutan dentro de la transacción.

| Disparador | Evento | Efecto sobre cajas_saldos |
|---|---|---|
| `trg_cuentas_ai` | AFTER INSERT de cuenta | Crea la fila a cero si falta y conserva la existente. |
| `trg_cajas_movimientos_ai` | AFTER INSERT | Suma `neto(NEW)` a la caja nueva. |
| `trg_cajas_movimientos_ad` | AFTER DELETE | Resta `neto(OLD)` de la caja original. Borrar un egreso devuelve dinero. |
| `trg_cajas_movimientos_au` | AFTER UPDATE | Resta `neto(OLD)` y agrega `neto(NEW)`. Si cambia `IdCaja`, retira el efecto de la anterior y lo aplica a la nueva. |

`createMovimiento`, `updateMovimiento` y `deleteMovimiento` de `server/src/services/cajaMovimientoService.ts` escriben el detalle. Los disparadores mantienen el saldo ordinario. En una implementación sin disparadores, trasladar la misma operación a la transacción del servicio. **Aplicar el cambio incremental una sola vez.** Un recálculo posterior sustituye el saldo por la suma completa.

## 4. Exponer las operaciones de caja

El prefijo local es `/api/sistema`. Ver `server/src/routes/index.ts`, `server/src/routes/sistema/index.ts`, `server/src/routes/sistema/cajas.ts` y `server/src/routes/sistema/transferencias.ts`. Se exige sesión con `requireAuth` y permisos con `requirePermiso`. Los cuerpos y filtros se validan en `server/src/schemas/caja.ts`.

| Método y ruta relativa | Permiso | Resultado |
|---|---|---|
| `GET /cajas/saldos` y `GET /cajas/saldos/:id` | `list_caja` | Lista o detalle de caja. Filtros de lista `idCuenta`, `idMoneda` y `saldoActivo`. Al activar este último se incluyen saldos positivos y negativos distintos de cero. |
| `POST /cajas/saldos` | `reg_caja` | `createCajaSaldoIfNotExists` recibe `idCuenta`, devuelve 201 incluso si reutiliza la fila. |
| `GET /cajas/saldos/:idCaja/movimientos` | `list_caja` | Exige `fechaDesde` y `fechaHasta`. Devuelve `saldoArrastre` y `movimientos`. |
| `POST /cajas/movimientos` | `reg_caja` | Crea el movimiento y devuelve 201. |
| `GET` o `PUT /cajas/movimientos/:id` | `modif_caja` | Consulta individual o edición del movimiento. El PUT conserva la caja. |
| `DELETE /cajas/movimientos/:id` | `eli_caja` | Elimina y devuelve 204. |
| `POST /cajas/saldos/:idCaja/ajustar-saldo` | `reg_caja` | Recibe `saldoObjetivo` y devuelve 201 aunque no haya diferencia relevante. |
| `POST /cajas/saldos/:idCaja/recalcular-saldo` | `modif_caja` | Devuelve `idCaja`, `idCuenta`, `saldoAnterior` y `saldoCalculado`. |
| `GET /transferencias`, `GET /transferencias/:id` y `GET /transferencias/by-mov/:idMov` | `list_caja` | Consulta paginada, por cabecera o por ID de una fila de caja. |
| `POST /transferencias`, `PUT /transferencias/:id` y `DELETE /transferencias/:id` | `reg_caja`, `modif_caja` y `eli_caja`, respectivamente | Procesa los dos movimientos desde la transferencia. |

`getUsuarioOperativeScope` e `isCuentaInScope` en `server/src/services/usuarioScopeService.ts` limitan las cuentas si el usuario tiene asignaciones. Sin asignaciones, ese filtro permite todas. El listado aplica además una exclusión de cuenta reservada en `listCajaSaldos`. Una caja fuera del alcance puede responder como inexistente. En transferencias se controlan ambos extremos y, al editar, también los anteriores.

### Apertura manual reproducible

Para probar en una base aislada, elegir una cuenta ARS permitida sin historia. `19` es el identificador de efectivo ARS en el volcado de referencia. Reemplazarlo si corresponde. Enviar a `POST /api/sistema/cajas/movimientos` con sesión válida.

```json
{
  "idCuenta": 19,
  "fecha": "2026-12-04T08:30:00",
  "tipoMov": "MANUAL",
  "concepto": "Apertura del día",
  "ingreso": 100000,
  "egreso": 0
}
```

1. `cajaMovimientoCreateSchema` exige `idCaja` o `idCuenta` positivo, fecha, `tipoMov` de hasta 50 caracteres, `concepto` de 1 a 500, ingreso y egreso no negativos. Rechaza ambos positivos, permite ambos en cero. `idMov` es opcional y debe ser entero no negativo.
2. `createMovimiento(data, userId, tx)` requiere auditoría, usa la transacción recibida o abre una. `resolveCajaYCuenta` busca la caja por ID o crea el saldo de la cuenta cuando falta. Se comprueba el alcance del usuario.
3. `parseNaiveDateTimeAsArgentina` interpreta la fecha de negocio. Los importes pasan por `Math.max(0, valor)` y `roundMoney2`. `MANUAL` y `AJUSTE` se resuelven a 6. Una etiqueta desconocida también cae en 6.
4. Se inserta la fila y la base suma $100.000. Guardar el `idCaja` devuelto para consultar su detalle. Repetir este POST crearía otro ingreso.

**Precauciones al portar.** Enviar una sola clave de caja o cuenta. Si se reciben ambas, validar que coincidan antes de controlar permisos. El código actual resuelve la caja por `idCaja` y puede evaluar el alcance usando el `idCuenta` suministrado. Revisar también el alcance al inicializar saldos, ya que `createCajaSaldoIfNotExists` no recibe usuario. Limitar `Concepto` a 200 como en la base, incluyendo sufijos. Restringir la edición manual en el servidor a los movimientos manuales. La interfaz aplica esta distinción y el servicio genérico de edición no garantiza esa restricción.

## 5. Integrar cobros y pagos sin duplicar efectos

Los endpoints directos son `POST /api/sistema/clientes/cobros` y `POST /api/sistema/proveedores/pagos`, con `PUT` y `DELETE` sobre `/:id`. Ver `server/src/routes/sistema/clientesCobros.ts`, `server/src/routes/sistema/proveedoresPagos.ts`, `server/src/schemas/clienteCobro.ts` y `server/src/schemas/proveedorPago.ts`.

| Etapa | `server/src/services/clienteCobroService.ts` | `server/src/services/proveedorPagoService.ts` |
|---|---|---|
| Alta directa | `createClienteCobro` | `createProveedorPago` |
| Alta dentro de la transacción | `insertClienteCobroInTx` | `insertProveedorPagoInTx` |
| Distribuir el importe | `resolveCobroFinancialAmounts` | `resolvePagoFinancialAmounts` |
| Crear movimientos | `createCobroFinancialImpacts` | `createPagoFinancialImpacts` |
| Corregir | `updateClienteCobroInTx` y `recreateCobroImpacts` | `updateProveedorPagoInTx` y `recreatePagoImpacts` |
| Eliminar | `deleteClienteCobroInTx` | `deleteProveedorPagoInTx` |

### Reglas monetarias

El signo de `importeTotal` determina la dirección. `requireNonZeroImporte` rechaza cero después de redondear. Las columnas de ingreso y egreso reciben magnitudes positivas o cero. La cuenta corriente (CC) usa el valor absoluto de `conversion`.

| Operación | Ingreso | Egreso | Movimiento de CC |
|---|---:|---:|---|
| Cobro +15.000 | 15.000 | 0 | Haber del cliente |
| Cobro −15.000, devolución | 0 | 15.000 | Debe del cliente |
| Pago +20.000 | 0 | 20.000 | Haber del proveedor |
| Pago −20.000, devolución | 20.000 | 0 | Debe del proveedor |

`idMonedaPago` debe coincidir con `cuenta.idMoneda`. Si `idMonedaCC` es igual, la cotización es 1. Cuando difieren se requiere cotización positiva y monedas compatibles. `convertArsUsd` en `server/src/utils/currencyConversion.ts` divide ARS por cotización para obtener USD y multiplica USD por cotización para obtener ARS. Un cobro de USD 10 en cuenta USD a 1.200 ARS/USD genera ingreso **USD 10** y haber **ARS 12.000** si la CC es ARS. Comparar saldos por moneda.

### Orden transaccional

1. Validar la persona, la cuenta, el acceso, las monedas, la fecha, la auditoría y el importe. Al recibir `fechaMinimaOrden` desde un comprobante, una fecha igual o anterior se lleva al mínimo más un segundo.
2. Crear el cobro o pago y obtener su ID. Resolver la CC de la persona y moneda.
3. Usar `cajaMovimientoSvc.createMovimiento` con `idCuenta`, fecha efectiva, concepto, tipo, `idMov` del cobro o pago, ingreso y egreso. Crear el movimiento de CC con el mismo origen y fecha. Reutilizar el mismo cliente de transacción para ambas escrituras.
4. Guardar `idMovCaja` e `idCCMov` en el cobro o pago. Ante un error dentro de la transacción, revertir cabecera, movimientos y efectos de los disparadores.
5. Tras confirmar, los servicios directos recalculan las CC afectadas. La caja ya recibió el efecto mediante SQL. Si falla una operación posterior a la confirmación, verificar la persistencia antes de reenviar el alta.

### Cambios, bajas y reversión

- **Editar un cobro o pago** conserva la cabecera y recrea los movimientos. Al pasar el cobro del ejemplo de $15.000 a $12.000, se elimina el ingreso previo y se genera otro. Caja final $92.000, deuda del cliente $28.000. Comprobar las nuevas referencias. Si cambia la cuenta, revisar ambas cajas.
- **Borrar un cobro o pago** elimina los movimientos asociados y su cabecera. Si desde el estado original de $95.000 se borra solo el pago de $20.000, la caja queda en $115.000 y la deuda con el proveedor vuelve a $50.000.
- **Cobros y pagos anidados** pasan por `server/src/services/ventaCreateService.ts`, `syncVentaCobrosTx` en `server/src/services/ventaServiceHelpers.ts` y `syncCompraPagosTx` en `server/src/services/compraService.ts`. Al editar, omitir `cobros` o `pagos` conserva la colección. Enviar `[]` la vacía. `syncNestedById` en `server/src/services/ventaCompraNestedSyncService.ts` rechaza IDs repetidos o ajenos, elimina los ausentes y crea o actualiza el resto.
- **Borrar el comprobante** elimina los cobros o pagos vinculados por `IdVenta` o `IdCompra`. Los movimientos independientes sin ese vínculo no se identifican por coincidencias de fecha o importe. El borrado de compra sincroniza los pagos con `[]` antes de eliminarla.
- **Anular una venta** en `anularVenta` de `server/src/services/ventaUpdateService.ts` requiere remito interno con productos, sin anulación ni nota previa. Genera una nota de crédito con un cobro inverso por cada cobro del origen, en la misma cuenta. El cobro inicial se conserva. Si los $15.000 del ejemplo estaban vinculados, aparece un egreso de $15.000 y quedan $80.000 en caja, tanto si hubo despacho como si no. Si la venta no tenía cobros, la nota no mueve dinero. `deleteVenta` bloquea borrar el origen mientras tenga nota. Al borrar la nota se eliminan sus contramovimientos y vuelven a quedar $95.000.
- **Gastos** también explican diferencias en una conciliación. `server/src/services/gastoService.ts` registra el egreso por `importeTotal` con `idMov = gasto.id`. Al cambiar de cuenta recrea el movimiento y al borrar el gasto lo retira.

## 6. Distinguir dos formas de transferir

### Entre cuentas propias

`server/src/services/cajaTransferenciaServiceNew.ts` procesa ambas cajas en una transacción. Ejemplo para `POST /api/sistema/transferencias` con cuentas de la referencia, desde efectivo ARS a efectivo USD.

```json
{
  "idCuentaOrigen": 19,
  "idCuentaDestino": 20,
  "fecha": "2026-12-06T15:30:00",
  "concepto": "Compra de divisas",
  "importeOrigen": 12000,
  "cotizacion": 1200
}
```

- `buildTransferenciaContext` exige cuentas existentes y distintas, importe positivo tras redondear y monedas reconocidas. El servicio excluye la cuenta reservada 22 de esta referencia. Una cotización provista debe ser positiva y es obligatoria entre monedas diferentes. El flujo no impone un control de fondos suficientes.
- `createTransferenciaEntreCuentas` crea un egreso ARS 12.000 y un ingreso USD 10, tipo 5. Guarda los dos IDs en la cabecera y actualiza `idMov` de ambos con su ID. Agrega `(origen)` y `(destino)` al concepto. En la misma moneda, el importe de destino es igual al de origen.
- `updateTransferenciaEntreCuentas` conserva los dos IDs de movimiento. Si cambia alguna cuenta, primero reasigna `idCaja` y luego actualiza fecha, concepto e importes. El disparador de actualización aplica los cambios a las cajas correctas.
- `eliminarTransferencia` obtiene las cajas reales, borra primero la cabecera y después ambos movimientos. Al confirmar, recalcula una vez cada caja distinta. `deleteMovimiento` bloquea borrar una sola fila vinculada con `ERR_MOV_TRANSFERENCIA_ELIMINAR_DESDE_LISTADO`.
- Para buscar por movimiento usar `GET /api/sistema/transferencias/by-mov/:idMov` con `cajas_movimientos.Id`. En la respuesta, `formatItem` asigna a `idCajaOrigen` e `idCajaDestino` los **IDs de las cuentas**. Para conciliar, obtener los IDs reales de caja desde cada movimiento.

### De un cliente a un proveedor

Cuando `cuentas.EsTransferenciaTerceros = 1`, el cliente paga directamente al proveedor. En la cuenta de tránsito se registran dos movimientos compensados. **No se crea una cabecera en `cajas_transferencias_cuentas`.**

1. Desde el cobro se exige `idProveedor`. `syncPagoTransferenciaTerceros` crea el pago vinculado por el mismo importe y cuenta. `clientes_cobros.IdPago` y `proveedores_pagos.IdCobro` permiten recorrer el vínculo.
2. Con $8.000 positivos, el cobro ingresa $8.000 y el pago egresa $8.000. El efecto neto en esa caja es cero. Cada deuda baja $8.000 si ambas CC son ARS. Un importe negativo invierte ambas direcciones.
3. Si se inicia desde `createProveedorPago`, se exige `idCliente` y se delega en `createClienteCobro`. La respuesta recupera el pago generado. Evitar una segunda alta independiente.
4. Corregir o eliminar desde el cobro. `assertPagoEditableFromAbm` bloquea modificar o borrar directamente el pago asociado. Cambiar el cobro a una cuenta ordinaria elimina el pago vinculado y conserva el nuevo ingreso. Borrar el cobro de terceros desvincula y elimina ambos efectos.

## 7. Consultar, ajustar y recalcular

`listMovimientos` suma los movimientos anteriores a `fechaDesde` en `saldoArrastre`. Luego recorre el rango inclusivo por `Fecha`, `FechaRegistra` e `Id` ascendentes, y agrega `ingreso - egreso` a cada saldo anterior. `server/src/utils/dateTimeArgentina.ts` define los límites del día. El detalle usa `MAX_LIST_TAKE = 1000` según `server/src/utils/constants.ts`. Si alcanza ese límite, acotar el período o consultar directamente el historial completo antes de comparar con el saldo global.

| Objetivo | Procedimiento | Resultado |
|---|---|---|
| Reflejar un arqueo real | `ajustarSaldo` recibe `{"saldoObjetivo":94500}` con saldo actual $95.000. | Crea un egreso manual por $500. Si la diferencia absoluta es menor de $0,01, devuelve el último movimiento por ID o una respuesta sintética con ID 0 y no inserta. |
| Corregir el saldo acumulado | `recalcularSaldoDesdeMovimientos` suma todo el historial, redondea a dos decimales y reemplaza `Saldo`. | Sin movimiento nuevo. Conserva cualquier ajuste previo, que ya forma parte de la suma. |
| Investigar faltantes | Comparar cabeceras, referencias y movimientos. | Un recálculo por sí solo no recupera movimientos ausentes ni corrige duplicados. |

Para portar estos procedimientos, serializar por caja la lectura y escritura cuando haya operaciones concurrentes. El ajuste lee el saldo antes de crear el movimiento y el recálculo separa la suma de la actualización. El código revisado no encapsula esos pares en un único bloqueo.

## 8. Conciliar en MariaDB

Consultas de solo lectura. Ejecutarlas en la base de destino con el esquema seleccionado. La primera debe mostrar las cuatro definiciones comentadas, o su equivalente si se adoptó otra implementación.

```sql
SELECT TRIGGER_NAME, EVENT_MANIPULATION, ACTION_TIMING, ACTION_STATEMENT
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = DATABASE()
  AND EVENT_OBJECT_TABLE IN ('cuentas', 'cajas_movimientos');
```

Detectar cuentas sin caja y diferencias entre el saldo guardado y todos los movimientos. Una cuenta todavía sin uso puede carecer de fila de saldo. No confundir ese caso con una diferencia contable.

```sql
SELECT c.Id AS cuenta, c.Nombre, c.IdMoneda, s.Id AS caja, s.Saldo,
       COALESCE(SUM(m.Ingreso - m.Egreso), 0) AS calculado
FROM cuentas c
LEFT JOIN cajas_saldos s ON s.IdCuenta = c.Id
LEFT JOIN cajas_movimientos m ON m.IdCaja = s.Id
GROUP BY c.Id, c.Nombre, c.IdMoneda, s.Id, s.Saldo
HAVING s.Id IS NULL OR s.Saldo <> calculado;
```

Auditar el vínculo en ambos sentidos y los signos de los movimientos ordinarios. La consulta considera cobros y pagos con referencia propia de caja. Por cada origen debe existir una sola fila, en la cuenta correcta y con el neto esperado. Un resultado vacío es la condición esperada.

```sql
WITH origen AS (
    SELECT 3 AS tipo, Id, IdCuenta, IdMovCaja, ImporteTotal AS neto
    FROM clientes_cobros WHERE IdMovCaja IS NOT NULL
    UNION ALL
    SELECT 4, Id, IdCuenta, IdMovCaja, -ImporteTotal
    FROM proveedores_pagos WHERE IdMovCaja IS NOT NULL
)
SELECT o.tipo, o.Id, o.IdCuenta, o.IdMovCaja, o.neto,
       COUNT(m.Id) AS filas, SUM(m.Ingreso - m.Egreso) AS aplicado
FROM origen o
LEFT JOIN cajas_movimientos m ON m.IdNombreMov = o.tipo AND m.IdMov = o.Id
LEFT JOIN cajas_saldos s ON s.Id = m.IdCaja
GROUP BY o.tipo, o.Id, o.IdCuenta, o.IdMovCaja, o.neto
HAVING filas <> 1 OR MAX(m.Id) <> o.IdMovCaja
    OR MAX(s.IdCuenta) <> o.IdCuenta OR aplicado <> o.neto;
```

En una transferencia a terceros, buscar cobros sin contraparte, con referencias inconsistentes o con neto de caja distinto de cero. Cada fila devuelta requiere revisión.

```sql
SELECT c.Id AS cobro, p.Id AS pago, a.IdCaja, b.IdCaja AS caja_pago,
       a.Ingreso - a.Egreso + b.Ingreso - b.Egreso AS neto
FROM clientes_cobros c
JOIN cuentas u ON u.Id = c.IdCuenta AND u.EsTransferenciaTerceros = 1
LEFT JOIN proveedores_pagos p ON p.IdCobro = c.Id
LEFT JOIN cajas_movimientos a ON a.Id = c.IdMovCaja
LEFT JOIN cajas_movimientos b ON b.Id = p.IdMovCaja
WHERE p.Id IS NULL OR c.IdPago IS NULL OR c.IdPago <> p.Id
   OR c.IdProveedor IS NULL OR c.IdProveedor <> p.IdProveedor
   OR c.IdCuenta <> p.IdCuenta OR c.ImporteTotal <> p.ImporteTotal
   OR a.Id IS NULL OR b.Id IS NULL OR a.IdCaja <> b.IdCaja
   OR a.Ingreso - a.Egreso + b.Ingreso - b.Egreso <> 0;
```

Para auditar una transferencia interna, controlar las referencias, las cuentas y los dos importes por separado. No sumar monedas diferentes entre sí.

```sql
SELECT t.Id, t.IdMovCajaOrigen, t.IdMovCajaDestino
FROM cajas_transferencias_cuentas t
LEFT JOIN cajas_movimientos a ON a.Id = t.IdMovCajaOrigen
LEFT JOIN cajas_movimientos b ON b.Id = t.IdMovCajaDestino
LEFT JOIN cajas_saldos sa ON sa.Id = a.IdCaja
LEFT JOIN cajas_saldos sb ON sb.Id = b.IdCaja
WHERE sa.Id IS NULL OR sb.Id IS NULL
   OR sa.IdCuenta <> t.IdCuentaOrigen OR sb.IdCuenta <> t.IdCuentaDestino
   OR a.IdNombreMov <> 5 OR b.IdNombreMov <> 5
   OR a.IdMov IS NULL OR b.IdMov IS NULL OR a.IdMov <> t.Id OR b.IdMov <> t.Id
   OR a.Egreso <> t.ImporteOrigen OR a.Ingreso <> 0
   OR b.Ingreso <> t.ImporteDestino OR b.Egreso <> 0;
```

## 9. Conectar la interfaz

`client/src/App.tsx` registra `/cajas/saldos`, `/cajas/saldos/detalle/:idCaja`, `/cajas/movimientos/:idMov` y `/cajas/transferencias`. `client/src/pages/CajaSaldos.tsx` muestra saldos y filtros. `client/src/pages/CajaSaldoDetalle.tsx` agrega una fila visual de saldo anterior, permite ajustar y recalcular. No persistir esa fila.

`client/src/components/CajaMovimientoForm.tsx` transforma tipo e importe en `ingreso` y `egreso` y limita la edición a ajustes manuales. `client/src/lib/hooks/useCajas.ts` usa `cajasApi` de `client/src/api/sistema/cajas.ts`. Tras guardar, invalidar saldos y movimientos afectados. Para transferencias consultar `client/src/components/TransferenciaForm.tsx` y `client/src/lib/hooks/useTransferencias.ts`.

Comprobar las etiquetas al navegar. La API devuelve `TRANSF. INTERNA` y una condición del detalle compara con `TRANSFERENCIA`. Al replicar, reconocer la etiqueta canónica y verificar que se pueda abrir la cabecera desde cualquiera de sus filas.

## 10. Replicar y comprobar

1. Crear catálogo, cuentas, saldos únicos y movimientos. Elegir el responsable de mantener `Saldo`. Probar apertura, edición, eliminación y cambio de caja antes de integrar comprobantes.
2. Incorporar cobros y pagos con sus referencias y la transacción compartida. Reproducir el ejemplo inicial y las correcciones por separado. Forzar un fallo en la escritura de CC en una base aislada y verificar que tampoco queden la cabecera ni el ingreso o egreso.
3. Probar transferencia entre dos cajas ARS, cambio de destino, conversión ARS/USD y eliminación. Verificar que una cuenta de destino no autorizada impida la operación completa. Para terceros, comprobar dos filas, neto cero y reducción de ambas deudas.
4. Conciliar las sumas antes y después del ajuste. Recalcular dos veces debe devolver el mismo saldo y el mismo número de movimientos. Probar fechas iguales, cambio de día y períodos con más de 1.000 filas.

Desde la raíz del proyecto, con dependencias instaladas, ejecutar las pruebas existentes.

```powershell
npm run test --prefix server -- cajaMovimientoFechaHora cajaSaldoList cajaTransferenciaServiceNew cobroPagoImporte clienteCobroTerceros proveedorPagoTercerosInverso
npm run test --prefix client -- CajaSaldos useTransferencias
```

Los archivos `*.test.ts` de `server/src/services/` cubren hora de negocio, filtros, bajas de transferencias, signos y sincronización de terceros. `client/src/pages/CajaSaldos.test.tsx` y `client/src/lib/hooks/useTransferencias.test.tsx` cubren la interfaz. Las pruebas con dependencias simuladas no certifican la instalación de los disparadores. Para eso se necesita una prueba de integración en MariaDB.

## Pago y cobro del ejemplo

Estos cuerpos pasan `createProveedorPagoBodySchema` y `createClienteCobroBodySchema` en `server/src/schemas/proveedorPago.ts` y `server/src/schemas/clienteCobro.ts`. Usá una sesión con permisos, el mecanismo CSRF del cliente y una cuenta ordinaria de prueba en ARS. Reemplazá los identificadores ilustrativos por registros de tu entorno. La secuencia de [compra, venta y despacho](PLAYBOOK-STOCK.md#solicitudes-reproducibles-del-ejemplo) usa el mismo proveedor y cliente.

### Variante con pago independiente de $20.000

**Elegí una sola variante.** Si enviaste la compra del ejemplo con su arreglo `pagos`, pasá directamente al cobro. Esta petición solo corresponde si omitiste el pago en la compra.

`POST /api/sistema/proveedores/pagos`

```json
{
  "idProveedor": 3, "fecha": "2026-12-04T12:00:00",
  "concepto": "Pago parcial al proveedor", "idCuenta": 19,
  "idMonedaCC": 1, "idMonedaPago": 1, "cotizacion": 1, "importeTotal": 20000
}
```

El pago independiente reduce la deuda del proveedor y deja $80.000 en caja. Este esquema de alta no declara `idCompra`. Si el pago debe pertenecer a la compra, usá **en su lugar** el arreglo `pagos` de la compra con los mismos campos salvo `idProveedor`, que se toma de la cabecera. Registrar las dos variantes duplicaría el egreso.

### Después de despachar, cobrar $15.000

`POST /api/sistema/clientes/cobros`

```json
{
  "idCliente": 5, "idVenta": 101, "fecha": "2026-12-05T15:00:00",
  "concepto": "Cobro parcial del remito", "idCuenta": 19,
  "idMonedaCC": 1, "idMonedaPago": 1, "cotizacion": 1, "importeTotal": 15000
}
```

Usá el ID de la venta creada para ese cliente. Este cobro sí queda vinculado por `idVenta`. La caja llega a $95.000 y el cliente adeuda $25.000. Si se anula el remito, el cobro inverso deja la caja en $80.000. La [consulta cruzada](PLAYBOOK-CUENTAS-CORRIENTES.md#verificación-cruzada-de-una-venta-y-su-anulación) muestra el ingreso y el egreso por separado.
