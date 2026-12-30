# Cuentas corrientes de clientes y proveedores

[Compra, venta y despacho](PLAYBOOK-STOCK.md#solicitudes-reproducibles-del-ejemplo) · [Pago y cobro](PLAYBOOK-CAJAS.md#pago-y-cobro-del-ejemplo) · [Verificación cruzada](PLAYBOOK-CUENTAS-CORRIENTES.md#verificación-cruzada-de-una-venta-y-su-anulación)

**Objetivo.** Reproducir la deuda de cada cliente y lo que se le debe a cada proveedor, identificar el documento que originó cada importe y comprobar el saldo después de corregirlo. Las rutas parten de la raíz de WebMTAvicola, revisión de referencia `bb3d916`. Los importes e identificadores del ejemplo son ilustrativos. Las reglas provienen del código, los archivos SQL y las pruebas del repositorio. La instalación de los disparadores debe verificarse en cada base.

## 1. Seguir una operación de punta a punta

Hay una cuenta corriente (CC) por titular y moneda dentro de cada circuito. El saldo se calcula como **suma del Debe menos suma del Haber**. En clientes, un saldo positivo indica lo que falta cobrar. En proveedores, indica lo que falta pagar. Un saldo negativo indica crédito a favor del cliente o un anticipo al proveedor. Si una persona cumple ambos roles, mantener los dos historiales separados.

El ejemplo usa una sucursal, un producto simple y una caja en pesos con $100.000 iniciales. Las dos CC y las existencias comienzan en cero. Todos los importes están en ARS, con cotización 1, sin impuestos ni descuentos adicionales. El pago se incluye en la compra y el cobro se vincula a la venta. La tabla separa los efectos aunque se guarden juntos.

| Paso | Movimiento nuevo en CC | Saldo cliente | Saldo proveedor | Unidades | Caja |
|---|---|---:|---:|---:|---:|
| Apertura | Ninguno | 0 | 0 | 0 | 100.000 |
| Compra de 100 × $500 | Proveedor, Debe 50.000 | 0 | 50.000 | 100 | 100.000 |
| Pago de $20.000 | Proveedor, Haber 20.000 | 0 | 30.000 | 100 | 80.000 |
| Remito interno pendiente de 20 × $2.000 | Cliente, Debe 40.000 | 40.000 | 30.000 | 100 | 80.000 |
| Despacho | Ninguno | 40.000 | 30.000 | 80 | 80.000 |
| Cobro de $15.000 | Cliente, Haber 15.000 | 25.000 | 30.000 | 80 | 95.000 |

Hay **cuatro movimientos de CC** al terminar. El despacho de la venta pendiente conserva el cargo original. Para verificar los otros efectos, consultar [Stock](PLAYBOOK-STOCK.md) y [Cajas](PLAYBOOK-CAJAS.md).

## 2. Modelo de datos y enlaces

Fuente de nombres físicos y tipos de aplicación en `server/prisma/schema.prisma`. En los ejemplos, `idCCMov` es el campo de Prisma y `IdCCMov` es su columna SQL. Las tablas de ambos circuitos tienen secuencias de ID independientes.

| Modelo Prisma | Tabla | Clave y contenido relevante |
|---|---|---|
| `ClienteCuentaCorriente` | `clientes_cuentacorriente` | PK `Id`, único `(IdCliente, IdMoneda)`, `Saldo` |
| `ProveedorCuentaCorriente` | `proveedores_cuentacorriente` | PK `Id`, único `(IdProveedor, IdMoneda)`, `Saldo` |
| `ClienteCuentaCorrienteMovimiento` | `clientes_cuentacorriente_movimientos` | `IdCuentaCorriente` referencia la cabecera del cliente |
| `ProveedorCuentaCorrienteMovimiento` | `proveedores_cuentacorriente_movimientos` | `IdCuentaCorriente` referencia la cabecera del proveedor |
| `Venta` | `ventas` | `IdCliente`, `IdMoneda`, `IdTipoComp`, `IdEstado`, `IdEstadoCobro`, `ImporteTotal`, `IdCCMov`, `IdVentaOrigen` opcional y único |
| `Compra` | `compras` | `IdProveedor`, `IdMoneda`, `IdEstado`, `ImporteTotal`, `IdCCMov` |
| `ClienteCobro` | `clientes_cobros` | `IdCliente`, `IdVenta` opcional, `IdProveedor` e `IdPago` para transferencias a terceros |
| `ProveedorPago` | `proveedores_pagos` | `IdProveedor`, `IdCompra` opcional, `IdCobro` opcional y único para el vínculo con el cobro |

Las cabeceras apuntan a `clientes` o `proveedores` y a `monedas`. `Saldo` es `DECIMAL(18,2)` con valor inicial cero. La sucursal y la caja quedan fuera de la clave de la CC. Las dos tablas de movimientos comparten estas columnas:

| Columnas | Tipo y función |
|---|---|
| `Id`, `IdCuentaCorriente` | Enteros, PK autoincremental y FK a cabecera |
| `Fecha`, `Concepto` | `DATETIME` de negocio y `VARCHAR(200)` para describir la operación |
| `IdNombreMov`, `IdMov` | Enteros. El primero referencia `nombresmovimientos.Id`. El segundo identifica una fila de origen según ese tipo |
| `Debe`, `Haber` | `DECIMAL(18,2)`, ambos con valor inicial cero |
| `IdUsuarioRegistra`, `FechaRegistra` | Entero y `DATETIME` obligatorios para auditoría |
| `IdUsuarioModifica`, `FechaModifica` | Entero y `DATETIME` opcionales para auditoría de cambios |

Conservar los índices por `IdCuentaCorriente`, por `(IdCuentaCorriente, Fecha)` y por `IdNombreMov`. Cobros y pagos llevan además `IdCuenta` de caja, `IdMonedaCC`, `IdMonedaPago`, `ImporteTotal`, `Cotizacion`, `Conversion`, `Fecha`, `Concepto`, `NotaInterna`, referencias opcionales `IdCCMov` e `IdMovCaja` y campos de auditoría. Los tres importes tienen escala de dos decimales.

### Encontrar el documento de origen

`server/src/utils/nombreMovimiento.ts` define `NombreMovimiento`, `resolveNombreMovimientoId` y `labelNombreMovimiento`. La fila de negocio apunta al asiento por `IdCCMov = movimiento.Id`. En sentido inverso se usan **juntos** `IdNombreMov` e `IdMov`.

| Tipo | IdNombreMov | IdMov | Efecto para importe positivo |
|---|---:|---|---|
| VENTA | 1 | `ventas.Id` | Según `comprobantes_tipos.AsignacionCC` |
| COMPRA | 2 | `compras.Id` | Debe del proveedor |
| COBRO | 3 | `clientes_cobros.Id` | Haber del cliente |
| PAGO | 4 | `proveedores_pagos.Id` | Haber del proveedor |
| AJUSTE MANUAL | 6 | Por defecto 0 | Debe o Haber según la diferencia |

Ejemplo de enlace con IDs ilustrativos. La venta 101 tiene `IdCCMov = 401`. El movimiento 401 tiene tipo 1 e `IdMov = 101`. El cobro 92 tiene `IdVenta = 101` e `IdCCMov = 402`. El movimiento 402 tiene tipo 3 e `IdMov = 92`. Usar 101 como origen de ambos asientos rompería la trazabilidad. En inventario el origen puede ser la **línea** del comprobante, mientras que en CC se carga **una vez el total**.

`IdCCMov` es una referencia escalar nullable en Prisma. La integridad de estos enlaces depende de los servicios. `IdCompra` tiene relación con borrado `SetNull`, pero la baja funcional de la compra deshace los pagos asociados explícitamente. `ClienteCobro.idVenta` es un campo indexado sin relación declarada en Prisma. Al portar, verificar que la venta seleccionada corresponda al cliente, incluso si el identificador llega por una API independiente.

## 3. Quién mantiene el saldo

Las cuentas se inicializan con `bootstrapClienteCuentasCorriente` y `bootstrapProveedorCuentasCorriente` mediante `createMany` con `skipDuplicates`. Las funciones `getOrCreateClienteCuentaCorriente` y `getOrCreateProveedorCuentaCorriente` hacen `upsert` por titular y moneda en la transacción de negocio. Ver `server/src/services/clienteCuentaCorrienteService.ts` y `server/src/services/proveedorCuentaCorrienteService.ts`.

El archivo `database/sistema_mt_avicola_3-10-26.sql` contiene los cuerpos de los disparadores. En `database/sistema_mt_avicola.sql` aparecen secciones con nombres y delimitadores vacíos. El esquema de Prisma por sí solo tampoco instala esos cuerpos. Para este circuito la actualización automática del saldo se implementa mediante disparadores, sin una llamada a un procedimiento almacenado desde los servicios.

| Evento | Disparadores del archivo con fecha | Acción |
|---|---|---|
| Alta de titular | `trg_clientes_ai_cc`, `trg_proveedores_ai` | Crear una CC por moneda sin pisar una existente |
| Alta de moneda | `trg_monedas_clientes_cc_ai`, `trg_monedas_proveedores_cc_ai` | Crear cuentas para todos los titulares |
| Después de insertar | `trg_clientes_cc_movimientos_ai`, `trg_proveedores_cc_movimientos_ai` | Sumar `NEW.Debe - NEW.Haber` |
| Después de actualizar | `trg_clientes_cc_movimientos_au`, `trg_proveedores_cc_movimientos_au` | Restar el efecto anterior de la cuenta anterior y sumar el nuevo en la cuenta destino, aunque sea la misma |
| Después de borrar | `trg_clientes_cc_movimientos_ad`, `trg_proveedores_cc_movimientos_ad` | Restar `OLD.Debe - OLD.Haber` |

Los servicios de movimiento insertan, actualizan o borran la fila usando el cliente transaccional recibido. Si se invocan solos abren su propia transacción. El recálculo de cabecera con `recalcularSaldoDesdeMovimientos` **reemplaza** el valor por la suma histórica redondeada. En clientes existe también `recalcularSaldoTx`. Varios flujos comerciales reúnen las cuentas afectadas y recalculan después del commit. Una excepción en esa fase puede llegar cuando el documento ya está confirmado. Antes de reenviar un alta, consultar por el documento y sus enlaces.

**Decisión para la réplica.** Elegir una sola vía de aplicación incremental. Con los disparadores instalados basta escribir el movimiento. Sin ellos, implementar el mantenimiento del saldo dentro de la misma transacción para cada alta, edición y baja, incluyendo operaciones manuales. Un segundo incremento en la aplicación duplicaría el impacto. Probar concurrencia entre dos escrituras y un recálculo del mismo titular.

## 4. Ventas y compras

Las rutas HTTP de las secciones siguientes parten de `/api/sistema`. Se montan en `server/src/index.ts`, `server/src/routes/index.ts` y `server/src/routes/sistema/index.ts`. Los importes comerciales de cabecera usan `MONEDA_ARS` (1) y cotización 1. `server/src/schemas/venta.ts` y `server/src/schemas/compra.ts` verifican cantidades, repetición de productos y coherencia de totales. Los servicios verifican la existencia de entidades y productos. Los totales provienen de la cabecera validada, después de los descuentos e impuestos aplicables.

### Venta y cobro

1. `POST /ventas` en `server/src/routes/sistema/ventas.ts` llama a `createVenta` en `server/src/services/ventaCreateService.ts`. `registrarVenta` ejecuta `createVentaInTx`. Se valida el estado de cobro y se resuelven tipo de comprobante y punto de venta mediante `resolveVentaComprobanteCabecera` en `server/src/services/ventaServiceHelpers.ts`.
2. La venta se inserta en estado `PENDIENTE`. El backend obtiene la CC del cliente. `resolveCcImporte` en `server/src/utils/ventaComprobante.ts` asigna el total a Debe si el tipo indica `DEBE` o a Haber si indica `HABER`. El servicio rechaza tipos sin asignación admisible. Registrar `tipoMov: "VENTA"`, `idMov: venta.id` y guardar `ccMov.id` en `venta.idCCMov`.
3. Insertar las líneas con `moverInventario: false`. Cada elemento de `data.cobros` crea su propio asiento mediante `insertClienteCobroInTx`, con `idVenta` del documento e `idMonedaCC` en ARS. Si se pidió `DESPACHADO`, la transición posterior dentro de la transacción mueve stock. Un cambio de estado de despacho por sí solo conserva la deuda.
4. Para cobrar después, usar `POST /clientes/cobros`. Un cobro sin `idVenta` afecta la cuenta global. En el detalle de una venta `toDetalle` suma la `conversion` de sus cobros vinculados para obtener `importeCobrado`. `idEstadoCobro` es un estado propio editable. `bulkUpdateVentaEstadoCobro` cambia ese dato sin generar asientos.

Ejemplo de cuerpo para el cobro de $15.000. Sustituir los IDs por los de un cliente, su venta y una cuenta ARS habilitada.

```json
{
  "idCliente": 5,
  "idVenta": 101,
  "fecha": "2026-12-05T15:00:00",
  "idMonedaCC": 1,
  "idMonedaPago": 1,
  "idCuenta": 19,
  "concepto": "Cobro parcial del remito",
  "importeTotal": 15000,
  "cotizacion": 1
}
```

### Compra y pago

1. `POST /compras` en `server/src/routes/sistema/compras.ts` llega a `createCompra` en `server/src/services/compraService.ts`. Se admiten los estados 1 y 2. Ambos registran el cargo al proveedor. Se usa la fecha de negocio `fechaDia` convertida a `fechaCompraCc`.
2. Dentro de la transacción, guardar la compra, obtener la CC ARS, crear el asiento `COMPRA` con `idMov: compra.id`, `debe: importeTotal` y `haber: 0`, persistir `idCCMov`, generar líneas e inventario y sincronizar los pagos si los hay.
3. Para vincular el pago del ejemplo, incluir el siguiente fragmento en la compra al crearla o agregarlo en una edición completa mediante `PUT /compras/:id`. `syncCompraPagosTx` completa `idProveedor` e `idCompra`. Enviar el resto de los pagos que deban conservarse, con sus IDs.

```json
{
  "pagos": [{
    "fecha": "2026-12-04T12:00:00",
    "idMonedaCC": 1,
    "idMonedaPago": 1,
    "idCuenta": 19,
    "concepto": "Pago parcial al proveedor",
    "importeTotal": 20000,
    "cotizacion": 1
  }]
}
```

El esquema de `POST /proveedores/pagos` requiere `idProveedor` y admite pagos a cuenta. No declara `idCompra` como campo de alta independiente. Para reducir exactamente el saldo de la compra en ARS, usar `idMonedaCC: 1` en el pago. Una CC en otra moneda tiene un saldo independiente.

## 5. Cobros, pagos, conversiones y transferencias a terceros

| Circuito | Router y esquema Zod | Servicio y funciones de cálculo |
|---|---|---|
| Cobro | `server/src/routes/sistema/clientesCobros.ts`, `server/src/schemas/clienteCobro.ts` | `server/src/services/clienteCobroService.ts` · `resolveCobroFinancialAmounts`, `createCobroFinancialImpacts` |
| Pago | `server/src/routes/sistema/proveedoresPagos.ts`, `server/src/schemas/proveedorPago.ts` | `server/src/services/proveedorPagoService.ts` · `resolvePagoFinancialAmounts`, `createPagoFinancialImpacts` |

Los dos servicios reciben el titular, la fecha, las monedas, la cuenta de fondos y el importe. Comprueban auditoría, existencia del titular, cuenta visible para el usuario y que `cuenta.idMoneda === data.idMonedaPago`. La cuenta de fondos se indica con `idCuenta`. El backend obtiene `idCuentaCorriente` por titular e `idMonedaCC`.

1. `requireNonZeroImporte` redondea con `roundMoney2` y rechaza cero. Se aceptan devoluciones con signo negativo.
2. `resolveConversion` usa cotización 1 cuando ambas monedas coinciden. Si difieren, comprueba que sean compatibles con ARS y USD y exige cotización positiva incluso después del redondeo. `convertArsUsd` en `server/src/utils/currencyConversion.ts` multiplica USD por la cotización para obtener ARS y divide en el sentido inverso. Cobrar USD 10 a 1.200 ARS/USD suma USD 10 a esa caja y acredita ARS 12.000 en la CC en pesos.
3. Crear el cobro o pago, generar sus movimientos de caja y CC y persistir los dos identificadores antes de confirmar la transacción. `importeTotal` y `conversion` conservan el signo. Las columnas de los movimientos reciben valores absolutos en el lado que corresponde.

| Operación | Movimiento en CC, moneda del titular | Caja, moneda del pago |
|---|---|---|
| Cobro positivo | Haber por `abs(conversion)` | Ingreso por `abs(importeTotal)` |
| Cobro negativo | Debe por `abs(conversion)` | Egreso por `abs(importeTotal)` |
| Pago positivo | Haber por `abs(conversion)` | Egreso por `abs(importeTotal)` |
| Pago negativo | Debe por `abs(conversion)` | Ingreso por `abs(importeTotal)` |

Los movimientos anidados pueden recibir `fechaMinimaOrden`. Si la fecha ingresada es anterior o igual a ese mínimo, `resolveFechaCobroConMinimoOrden` y `resolveFechaPagoConMinimoOrden` fijan la fecha un segundo después del mínimo. Esto ordena el cargo antes de la cancelación. Los servicios interpretan las fechas mediante `server/src/utils/dateTimeArgentina.ts`.

### Un cliente le transfiere directamente a un proveedor

En una cuenta marcada con `esTransferenciaTerceros`, el cobro requiere `idProveedor`. `syncPagoTransferenciaTerceros` crea o sincroniza el pago asociado dentro de la transacción. Guarda `clientes_cobros.IdPago = proveedores_pagos.Id` y `proveedores_pagos.IdCobro = clientes_cobros.Id`. Si la carga empieza desde `createProveedorPago`, se exige `idCliente`, se delega en `createClienteCobro` y se devuelve el pago generado por ese cobro. Crear un segundo pago duplicaría la operación.

Ejemplo independiente a partir de los saldos finales del apartado 1. Por una transferencia de $5.000, el cliente pasa de $25.000 a $20.000 y el proveedor de $30.000 a $25.000. La cuenta de transferencia registra ingreso y egreso de $5.000, con efecto neto cero. La caja de efectivo mantiene $95.000. Para corregir la transferencia, editar o borrar el cobro de origen. `assertPagoEditableFromAbm` bloquea la edición o eliminación directa del pago vinculado. Si el cobro pasa a una cuenta ordinaria, se elimina el pago asociado y se debe verificar la restitución de la deuda del proveedor.

## 6. Correcciones, anulaciones y bajas

### Editar sin duplicar

- **Venta.** `updateVenta` en `server/src/services/ventaUpdateService.ts` bloquea la fila con `FOR UPDATE`. Rechaza cambios de cliente, ventas anuladas, notas generadas por anulación y originales que ya tienen nota. Con líneas o cobros también bloquea tipo, punto y número de comprobante. Actualiza el movimiento indicado por `idCCMov` si existe. Si falta, auditar el enlace antes de suponer que la edición lo reconstruirá. `server/src/services/ventaArmadoService.ts` y `applyReorganizacionStockADespachar` también actualizan el cargo cuando cambian cantidades y totales. Ambos caminos restringen ajustes con cobros persistidos.
- **Compra.** `updateCompra` rechaza cambiar proveedor y exige que la compra actual esté pendiente o confirmada. `syncCompraCuentaCorrienteMovimientoTx` actualiza el asiento del mismo proveedor o crea el que falta. Si cambió el ID, lo persiste en la compra.
- **Listas anidadas.** En los PUT de venta y compra, omitir `cobros` o `pagos` conserva la lista. Enviar `[]` elimina todos los asociados. `syncNestedById` en `server/src/services/ventaCompraNestedSyncService.ts` rechaza IDs repetidos o que no pertenezcan al conjunto actual, elimina los omitidos, actualiza los presentes y crea los elementos sin ID.
- **Cobro o pago individual.** `PUT /clientes/cobros/:id` y `PUT /proveedores/pagos/:id` pasan por `updateClienteCobroInTx` y `updateProveedorPagoInTx`. Se borran y recrean los impactos. Releer `idCCMov` e `idMovCaja` desde el registro actualizado. Los anteriores pueden haber dejado de existir. Un cobro que pasa de $15.000 a $10.000 deja la deuda del ejemplo en $30.000 y la caja en $90.000.
- **Baja de fondos.** DELETE sobre esos mismos recursos ejecuta `deleteClienteCobroInTx` o `deleteProveedorPagoInTx` y revierte los impactos. Eliminar un cobro deja vigente el cargo de la venta.

### Anular un remito interno o eliminar un documento

`POST /ventas/:id/anular` llama a `anularVenta`. Exige un remito interno con productos, vigente y sin nota previa. Crea una nota de crédito interna con `idVentaOrigen`, fecha del original e importe de cabecera positivo. El tipo de comprobante determina el Haber. Conserva los movimientos del original e inserta un cobro con importe opuesto por cada cobro asociado. Finalmente marca el original `ANULADA`. La nota queda `DESPACHADO`, pero solo repone unidades si el original estaba despachado.

En el ejemplo se conserva el Debe de $40.000 y el Haber de $15.000. La nota agrega un Haber de $40.000 y la devolución un Debe de $15.000. **Saldo cliente = 40.000 − 15.000 − 40.000 + 15.000 = 0.** La caja vuelve a $80.000 y el stock a 100. Un cobro a cuenta sin vínculo con el remito queda fuera de esta inversión.

- `DELETE /ventas/:id` ejecuta `deleteVenta`. Si el original tiene nota, su baja está bloqueada. Al borrar la nota se retiran los movimientos de la nota y sus cobros, y se recupera el estado del original según tenga líneas con `idInventarioMov`. Al eliminar una venta permitida se borran sus cobros vinculados, movimientos de inventario y CC, líneas y cabecera.
- `DELETE /compras/:id` ejecuta `deleteCompra`. Sincroniza los pagos con una lista vacía, limpia líneas y movimientos de stock, elimina el movimiento de CC y la compra, y actualiza precios y costos. Probar sobre la compra aislada del ejemplo, antes de vender. La baja debe dejar saldo proveedor cero, caja inicial y stock cero. Este camino elimina registros y carece del mecanismo de nota espejo de ventas.

## 7. Consulta del historial, ajustes y frontend

Los routers `server/src/routes/sistema/clientesCuentaCorriente.ts` y `server/src/routes/sistema/proveedoresCuentaCorriente.ts` comparten los siguientes sufijos. Usar como base `/api/sistema/clientes/cuenta-corriente` o `/api/sistema/proveedores/cuenta-corriente`, con sesión y permisos de la aplicación.

| Método y sufijo | Entrada o salida | Permiso de cliente / proveedor |
|---|---|---|
| `GET /saldos`, `GET /saldos/:id` | Listado por titular y moneda o una cabecera por ID. `saldoActivo=true` selecciona saldos distintos de cero | `list_cliente_cc` / `list_proveedor_cc` |
| `POST /saldos` | `idCliente` o `idProveedor` e `idMoneda`, crea o devuelve la cuenta existente | `reg_cliente_cc` / `reg_proveedor_cc` |
| `GET /saldos/:idCuentaCorriente/movimientos` | `fechaDesde` y `fechaHasta` obligatorias | `list_cliente_cc` / `list_proveedor_cc` |
| `POST /movimientos` | Movimiento con `idCuentaCorriente` | `reg_cliente_cc` / `reg_proveedor_cc` |
| `GET /movimientos/:id`, `PUT /movimientos/:id` | Consultar y modificar el movimiento por ID | `modif_cliente_cc` / `modif_proveedor_cc` |
| `DELETE /movimientos/:id` | Borrar un movimiento, respuesta 204 | `eli_cliente_cc` / `eli_proveedor_cc` |
| `POST /saldos/:idCuentaCorriente/ajustar-saldo` | Cuerpo `{"saldoObjetivo":24000}` | `modif_cliente_cc` / `modif_proveedor_cc` |
| `POST /saldos/:idCuentaCorriente/recalcular-saldo` | Devuelve `saldoAnterior` y `saldoCalculado` | `modif_cliente_cc` / `modif_proveedor_cc` |

En `server/src/services/clienteCuentaCorrienteMovimientoService.ts` y `server/src/services/proveedorCuentaCorrienteMovimientoService.ts`, `listMovimientos` agrega una fila calculada `SALDO ANTERIOR` con ID 0 y el total de fechas estrictamente anteriores al inicio. Recorre el intervalo inclusivo ascendente por `Fecha`, `FechaRegistra` e `Id`. Cada fila muestra el saldo luego de su propio impacto. En clientes, los cobros también pueden incluir `idVenta`. El límite `MAX_LIST_TAKE` de `server/src/utils/constants.ts` es 1.000. Para conciliar toda la historia usar las sumas SQL, especialmente si se alcanzó el límite.

**Movimiento manual.** Los esquemas `server/src/schemas/clienteCuentaCorriente.ts` y `server/src/schemas/proveedorCuentaCorriente.ts` requieren fecha, `tipoMov` de hasta 50 caracteres, concepto de hasta 200, `debe` y `haber` no negativos. Admiten ambos en cero y rechazan ambos positivos. `normalizeCcDebeHaber` vuelve a controlar la exclusividad tras redondear. El alta requiere cuenta y datos de auditoría. `idMov` es opcional y por defecto vale cero. El catálogo traduce `MANUAL` y `AJUSTE` al ID 6. Las etiquetas desconocidas también terminan en 6. Usar etiquetas explícitas.

**Ajustar.** `ajustarSaldo` lee el saldo almacenado y calcula `diferencia = saldoObjetivo - saldoActual`. Si el valor absoluto es menor que 0,01, devuelve la última fila o una respuesta sintética sin insertar. Para subir el saldo crea Debe y para bajarlo crea Haber. De $25.000 a $24.000 genera un Haber de $1.000 con fecha actual. Este ajuste de CC no representa fondos recibidos ni mueve stock.

**Recalcular.** Si el saldo almacenado es erróneo y los movimientos son correctos, recalcular antes de intentar ajustar. Se reemplaza la cabecera por la suma de toda la historia y no se crea asiento. Si falta un cobro o se duplicó una compra, corregir primero el origen. Recalcular por sí solo conservará ese error.

**Interfaz.** Los listados están en `client/src/pages/ClientesCuentaCorriente.tsx` y `client/src/pages/ProveedoresCuentaCorriente.tsx`. Los detalles `client/src/pages/ClienteCuentaCorrienteDetalle.tsx` y `client/src/pages/ProveedorCuentaCorrienteDetalle.tsx` llaman a `useClientesCuentaCorrienteMovimientos` y `useProveedoresCuentaCorrienteMovimientos`, ofrecen ajuste y recálculo e invalidan los datos afectados. `isMovimientoAjusteManual` identifica los asientos manuales. Los servicios genéricos de actualización y borrado verifican que exista la fila sin exigir por sí mismos el tipo 6. Para replicar el circuito de forma segura, restringir en servidor la edición manual a ese tipo y corregir todo asiento automático desde su documento.

## 8. Conciliación SQL de solo lectura

Ejecutar en la base de destino con permisos de lectura. Confirmar primero los seis disparadores de movimiento y comprobar su cuerpo. Revisar también los de alta de titulares y moneda.

```sql
SELECT TRIGGER_NAME, EVENT_OBJECT_TABLE, EVENT_MANIPULATION, ACTION_STATEMENT
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = DATABASE()
  AND (EVENT_OBJECT_TABLE IN ('clientes_cuentacorriente_movimientos',
                              'proveedores_cuentacorriente_movimientos')
       OR TRIGGER_NAME IN ('trg_clientes_ai_cc', 'trg_proveedores_ai',
                           'trg_monedas_clientes_cc_ai', 'trg_monedas_proveedores_cc_ai'))
ORDER BY EVENT_OBJECT_TABLE, EVENT_MANIPULATION;
```

La consulta siguiente debe devolver cero filas. Incluye cabeceras sin movimientos para detectar importes residuales y agrupa cada cuenta por separado.

```sql
SELECT 'cliente' AS rol, c.Id, c.IdCliente AS titular, c.IdMoneda, c.Saldo,
       COALESCE(SUM(m.Debe - m.Haber), 0) AS calculado
FROM clientes_cuentacorriente c
LEFT JOIN clientes_cuentacorriente_movimientos m ON m.IdCuentaCorriente = c.Id
GROUP BY c.Id, c.IdCliente, c.IdMoneda, c.Saldo
HAVING c.Saldo <> calculado
UNION ALL
SELECT 'proveedor', c.Id, c.IdProveedor, c.IdMoneda, c.Saldo,
       COALESCE(SUM(m.Debe - m.Haber), 0) AS calculado
FROM proveedores_cuentacorriente c
LEFT JOIN proveedores_cuentacorriente_movimientos m ON m.IdCuentaCorriente = c.Id
GROUP BY c.Id, c.IdProveedor, c.IdMoneda, c.Saldo
HAVING c.Saldo <> calculado;
```

Un saldo puede coincidir y aun así incluir asientos duplicados. Buscar más de una fila por tipo y origen, incluso si el duplicado cayó en otra cuenta. Se excluyen ajustes manuales.

```sql
SELECT 'cliente' AS rol, IdNombreMov, IdMov, COUNT(*) AS cantidad
FROM clientes_cuentacorriente_movimientos
WHERE IdNombreMov IN (1, 3)
GROUP BY IdNombreMov, IdMov HAVING COUNT(*) > 1
UNION ALL
SELECT 'proveedor', IdNombreMov, IdMov, COUNT(*)
FROM proveedores_cuentacorriente_movimientos
WHERE IdNombreMov IN (2, 4)
GROUP BY IdNombreMov, IdMov HAVING COUNT(*) > 1;
```

Comprobar que cada pago apunte al movimiento correcto de su proveedor y moneda. El neto del asiento debe coincidir con el signo opuesto de la conversión. Para cobros, sustituir las tres tablas por sus variantes de clientes, usar `IdCliente` y el tipo 3.

```sql
SELECT p.Id, p.IdCCMov, p.IdProveedor, p.IdMonedaCC, p.Conversion,
       m.IdNombreMov, m.IdMov, m.Debe, m.Haber
FROM proveedores_pagos p
LEFT JOIN proveedores_cuentacorriente_movimientos m ON m.Id = p.IdCCMov
LEFT JOIN proveedores_cuentacorriente c ON c.Id = m.IdCuentaCorriente
WHERE m.Id IS NULL OR c.Id IS NULL OR m.IdNombreMov <> 4 OR m.IdMov <> p.Id
   OR c.IdProveedor <> p.IdProveedor OR c.IdMoneda <> p.IdMonedaCC
   OR m.Debe - m.Haber <> -p.Conversion;
```

## 9. Cómo portar y probar el circuito

1. Crear catálogos, claves únicas por titular y moneda, cabeceras y movimientos. Probar dos altas del mismo titular en ARS y una en USD. Deben quedar dos cuentas, sin perder saldos.
2. Instalar y validar la vía de mantenimiento elegida. Probar alta, edición y baja de un ajuste, luego dos recálculos seguidos. El segundo no debe producir diferencias.
3. Implementar cargos comerciales y transiciones. Repetir el ejemplo inicial y verificar cada fila. Despachar dos veces no debe duplicar el cargo. Cambiar el cliente o proveedor de un comprobante existente debe fallar.
4. Integrar caja, fondos anidados y operaciones independientes. Probar ambas direcciones de transferencia a terceros, cambio de moneda, importe negativo, importe cero y cotización faltante. Simular un fallo al insertar el asiento tras crear el movimiento de caja y comprobar rollback completo.
5. Verificar los casos de corrección partiendo cada vez del estado original. Anular el remito pendiente y el despachado, borrar la nota, variar los pagos, probar lista omitida frente a vacía y comprobar que una consulta por fecha respete el saldo anterior.

Pruebas de referencia en `server/src/services/`: `compraService.createCcOrden.test.ts`, `compraService.delete.test.ts`, `ventaService.anular.test.ts`, `ventaService.delete.test.ts`, `cobroPagoImporte.test.ts`, `clienteCobroTerceros.test.ts`, `proveedorPagoTercerosInverso.test.ts`, `cuentaCorrienteSaldosList.test.ts` y `cuentaCorrienteMovimientoScope.test.ts`. Para ejecutar ese subconjunto desde la raíz:

```powershell
npm.cmd --prefix server run test -- compraService.createCcOrden compraService.delete ventaService.anular ventaService.delete cobroPagoImporte clienteCobroTerceros proveedorPagoTercerosInverso cuentaCorrienteSaldosList cuentaCorrienteMovimientoScope
```

Las pruebas de servicio con dobles de Prisma permiten comprobar llamadas y signos. La conciliación sobre datos de prueba en MariaDB es la que permite verificar los disparadores instalados y las actualizaciones concurrentes.

## Verificación cruzada de una venta y su anulación

Para comprobar los tres circuitos en conjunto, tomá la venta del ejemplo como un remito interno (`RI`) con el cobro vinculado por `IdVenta`. Usá una sola cuenta de caja en ARS y un solo producto. Reemplazá ambas apariciones de `101` por el ID del remito original. La consulta usa los nombres físicos que declara `server/prisma/schema.prisma` y requiere una versión de MariaDB con expresiones de tabla comunes (`WITH`).

Cada fila muestra **el efecto de un movimiento**, no el saldo acumulado. `UNION ALL` separa cabecera, cobros y líneas. Si juntaras dos líneas y tres cobros en un único `JOIN` por venta, obtendrías seis combinaciones y repetirías importes al sumar.

```sql
WITH documentos AS (
  SELECT Id, IdVentaOrigen, IdCCMov
  FROM ventas
  WHERE Id = 101 OR IdVentaOrigen = 101
)
SELECT d.Id AS documento, 'cabecera' AS origen, d.Id AS fila,
       m.Debe - m.Haber AS delta_cc, NULL AS delta_caja,
       NULL AS producto, NULL AS delta_stock
FROM documentos d
LEFT JOIN clientes_cuentacorriente_movimientos m ON m.Id = d.IdCCMov
UNION ALL
SELECT d.Id, 'cobro', c.Id, m.Debe - m.Haber, k.Ingreso - k.Egreso,
       NULL, NULL
FROM documentos d
JOIN clientes_cobros c ON c.IdVenta = d.Id
LEFT JOIN clientes_cuentacorriente_movimientos m ON m.Id = c.IdCCMov
LEFT JOIN cajas_movimientos k ON k.Id = c.IdMovCaja
UNION ALL
SELECT d.Id, 'linea', l.Id, NULL, NULL, l.IdProducto, i.Entrada - i.Salida
FROM documentos d
JOIN ventas_productos l ON l.IdVenta = d.Id
LEFT JOIN productos_inventario_movimientos i ON i.Id = l.IdInventarioMov
ORDER BY documento, origen, fila;
```

| Fila esperada tras anular el remito despachado | Cambio en CC del cliente | Cambio en caja | Cambio en stock |
|---|---:|---:|---:|
| RI · cabecera | +40.000 | — | — |
| RI · cobro | −15.000 | +15.000 | — |
| RI · línea | — | — | −20 |
| NC-I · cabecera | −40.000 | — | — |
| NC-I · cobro inverso | +15.000 | −15.000 | — |
| NC-I · línea | — | — | +20 |

La suma de los efectos de ambos documentos da cero en cada columna. En el escenario compartido, la compra y el pago siguen vigentes. Quedan 100 unidades, $80.000 en caja, $30.000 de deuda con el proveedor y $0 de deuda del cliente. No elimines el RI del cálculo por estar anulado, porque la NC-I ya lo compensa.

Si se anuló **antes de despachar**, ambas líneas devuelven `NULL` en `delta_stock`. En cambio, en un RI despachado con una línea normal de 20 unidades, ese mismo `NULL` requiere revisar `IdInventarioMov` y su destino. Un `NULL` en la columna correspondiente a un movimiento esperado no equivale a un movimiento de importe cero.

La consulta sigue referencias existentes. Un cobro independiente sin `IdVenta` no aparece ni se revierte automáticamente al anular el remito. Para varios productos, cuentas o monedas, verificá los efectos por separado. Completá el control comparando cada saldo con su historial para detectar también movimientos huérfanos.
