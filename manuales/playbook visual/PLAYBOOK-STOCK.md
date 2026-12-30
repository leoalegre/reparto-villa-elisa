# Playbook de stock e inventario

[Compra, venta y despacho](PLAYBOOK-STOCK.md#solicitudes-reproducibles-del-ejemplo) · [Pago y cobro](PLAYBOOK-CAJAS.md#pago-y-cobro-del-ejemplo) · [Verificación cruzada](PLAYBOOK-CUENTAS-CORRIENTES.md#verificación-cruzada-de-una-venta-y-su-anulación)

El sistema lleva **un saldo por producto**. Una compra suma unidades al guardarse. Una venta normal pendiente ya genera deuda, pero las unidades salen recién al despachar. Un cobro o un pago cambia los saldos monetarios sin mover mercadería.

Para implementar el circuito completo, cruzá este documento con [Cuentas corrientes](./PLAYBOOK-CUENTAS-CORRIENTES.md) y [Cajas](./PLAYBOOK-CAJAS.md). Las rutas de archivos parten de la raíz de WebMTAvicola, revisión `bb3d916`. Las reglas describen el código y el SQL versionados. Las consultas permiten comprobar la instalación de destino.

## 1. Caso de referencia

Ejemplo reproducible con un producto activo, una sucursal, un cliente, un proveedor y una cuenta en pesos. Se usan importes finales sin impuestos adicionales, descuentos ni diferencias de cambio. La venta es un remito interno con asignación `DEBE`. Cada operación monetaria se registra una sola vez. Los saldos de cuenta corriente indican cuánto debe el cliente y cuánto se debe al proveedor.

| Operación, en orden | Entrada | Salida | Stock | CC proveedor | CC cliente | Caja |
|---|---:|---:|---:|---:|---:|---:|
| Inicio | — | — | 0 | $0 | $0 | $100.000 |
| Compra de 100 unidades a $500 | 100 | 0 | 100 | $50.000 | $0 | $100.000 |
| Pago al proveedor de $20.000 | — | — | 100 | $30.000 | $0 | $80.000 |
| Venta pendiente de 20 unidades a $2.000 | — | — | 100 | $30.000 | $40.000 | $80.000 |
| Despacho de la venta | 0 | 20 | 80 | $30.000 | $40.000 | $80.000 |
| Cobro al cliente de $15.000 | — | — | **80** | **$30.000** | **$25.000** | **$95.000** |

El historial físico contiene exactamente dos movimientos para este caso. Después de tomar el pedido, la vista de pendientes muestra `stock = 100` y `cantPedida = 20`. Las 20 unidades todavía forman parte del stock. Si el despacho se repite con la misma venta ya despachada, el stock sigue en 80.

## 2. Cómo se unen las tablas

La identidad de un movimiento de inventario es su propia columna `Id`. Para llegar al documento de origen se usa **el ID del renglón** y el tipo de movimiento. La cabecera tiene su propia relación con cuenta corriente.

```text
compras.Id ← compras_productos.IdCompra       ventas.Id ← ventas_productos.IdVenta
                 │ Id                                      │ Id
                 └───── COMPRA ────────┐   ┌──── VENTA ────┘
                                       ↓   ↓
                    productos_inventario_movimientos.IdMov
                                 │ IdInventario
                                 ↓
                    productos_inventario.Id → IdProducto → productos.Id
```

Cada línea comercial guarda además `IdInventarioMov → productos_inventario_movimientos.Id`. Las dos referencias permiten comprobar que el movimiento corresponde al renglón correcto. Un mismo número de línea puede existir en ambas tablas. Usá `IdNombreMov` para distinguirlas.

| Modelo en `server/prisma/schema.prisma` | Tabla física | Campos y restricciones que importan |
|---|---|---|
| `Producto` | `productos` | `Id`, `SKU`, `Descripcion`, `IdEstado`, `IdCategoria`, `StockMinimo`. El mínimo sirve para alertas. |
| `ProductoInventario` | `productos_inventario` | `Id` entero autoincremental, `IdProducto` único por `UX_ProductoInventario_Producto`, `Stock` de tipo `Float` en Prisma y `DOUBLE` en SQL, inicialmente 0. El modelo no distingue depósitos ni sucursales. |
| `ProductoInventarioMovimiento` | `productos_inventario_movimientos` | `Id`, `IdInventario`, `Fecha` de negocio, `IdNombreMov`, `IdMov` opcional con valor predeterminado 0, `Concepto` de hasta 200 caracteres, `Entrada` y `Salida` de tipo `DOUBLE`. Auditoría en `IdUsuarioRegistra`, `FechaRegistra`, `IdUsuarioModifica` y `FechaModifica`. |
| `NombreMovimiento` | `nombresmovimientos` | `Id` y `Nombre`. En stock se usan 1 para `VENTA`, 2 para `COMPRA` y 6 para `AJUSTE MANUAL`. |
| `CompraProducto`, `VentaProducto` | `compras_productos`, `ventas_productos` | `Id`, `IdCompra` o `IdVenta`, `IdProducto`, `Cantidad` de tipo `DECIMAL(18,2)` e `IdInventarioMov` nullable. |
| `Compra`, `Venta` | `compras`, `ventas` | `Fecha`, `IdEstado`, `IdCCMov` y datos del comprobante. En ventas, `IdVentaOrigen` vincula una nota de crédito generada al anular. |

Ejemplo con IDs ilustrativos. Si `ventas.Id = 101`, `ventas_productos.Id = 701`, `productos_inventario.Id = 12` y el movimiento generado es 905, la línea guarda `IdInventarioMov = 905`. El movimiento guarda `IdMov = 701`, `IdNombreMov = 1`, `IdInventario = 12`, `Entrada = 0` y `Salida = 20`. El listado reconstruye `idVenta = 101` buscando la línea 701.

### Diferencias entre la base exportada y el código

- El dump `database/sistema_mt_avicola_3-10-26.sql` incluye las tablas y rutinas de inventario. Todavía muestra `CantidadPedida`, `CantidadEntregada` y `CantidadRestante` en compras. La migración `notas-cambios/migraciones_sql/09-Compras-cantidad.sql` las reemplaza por una sola `Cantidad`. El servicio actual y Prisma utilizan ese modelo.
- Prisma declara la relación del movimiento con el inventario. En el dump citado, `FK_InvMovimientos_Inventario` figura como índice y la restricción explícita del movimiento apunta a `nombresmovimientos`. Comprobá las claves efectivas con `SHOW CREATE TABLE`. Tampoco supongas que un borrado en cascada mantendrá las referencias de las líneas.
- Las rutinas están en `notas-cambios/migraciones_sql/03-Triggers y stored procedures.sql`. Generar el cliente Prisma no instala esas rutinas. Antes de migrar, cotejá las definiciones de la base destino. Los scripts históricos contienen operaciones de eliminación y reemplazo.

## 3. Alta, movimientos y saldo

### Inicializar el producto

1. `createProducto` en `server/src/services/productoService.ts` crea el producto dentro de una transacción. `trg_productos_ai_inventario` inserta el saldo a cero después del alta en `productos`.
2. `seedInventarioRowsForNewProduct` en `server/src/services/productoInventarioService.ts` llama a `sp_productos_crear_inventario(?)`. Tanto el procedimiento como el trigger conservan la fila preexistente mediante la clave única y `ON DUPLICATE KEY UPDATE`. Si falta el procedimiento, la llamada puede fallar aunque el trigger exista.
3. Si `stockInicial > 0`, `seedInventarioInicialMovimiento` registra una entrada `MANUAL` con concepto `Inventario inicial`. El esquema `server/src/schemas/producto.ts` admite cero como valor predeterminado. Al editar el producto se conserva el historial. El borrado de un producto con movimientos se rechaza con `ERR_NO_ELIMINAR_PRODUCTO_CON_MOV_INVENTARIO`.
4. Las líneas comerciales resuelven la fila por `getOrCreateProductoInventario(idProducto, tx)`, un `upsert` que crea el saldo en cero si falta.

### Escribir un movimiento

En `server/src/services/productoInventarioMovimientoService.ts`, `createMovimiento(data, userId, tx)` usa la transacción recibida o crea una propia. Exige datos de auditoría, verifica el inventario y procesa la fecha mediante `parseNaiveDateTimeAsArgentina`. Luego valida las cantidades, resuelve el tipo, inserta la fila, recalcula el stock y devuelve el movimiento.

- El esquema HTTP `server/src/schemas/productoInventario.ts` requiere `idInventario` entero positivo para el alta, `fecha`, `tipoMov` de 1 a 70 caracteres, `concepto` de 1 a 200 y cantidades no negativas. `idMov` es opcional y entero no negativo. El cuerpo de edición conserva el inventario original.
- `roundQty` redondea a seis decimales y convierte negativos o valores no finitos a cero en llamadas internas. `validateEntradaSalida` exige que exactamente una magnitud quede positiva. Dos ceros o dos positivos producen `ERR_DATOS_INVALIDOS`. La precisión de los renglones comerciales es de dos decimales.
- `resolveNombreMovimientoId`, en `server/src/utils/nombreMovimiento.ts`, traduce `MANUAL` y `AJUSTE` al ID 6. También usa 6 si no reconoce la etiqueta. Para reproducir el circuito, verificá los IDs del catálogo en destino y enviá siempre etiquetas explícitas.

### Mantener el saldo sin duplicar el efecto

El valor de referencia es `Stock = SUM(Entrada) - SUM(Salida)`, con sumas vacías iguales a cero. En el SQL versionado los triggers son posteriores a cada operación.

| Trigger sobre `productos_inventario_movimientos` | Efecto en `productos_inventario.Stock` |
|---|---|
| `trg_productos_inventario_movimientos_ai` | Suma `NEW.Entrada - NEW.Salida`. |
| `trg_productos_inventario_movimientos_au` | Resta el efecto anterior a `OLD.IdInventario` y aplica el nuevo a `NEW.IdInventario`. |
| `trg_productos_inventario_movimientos_ad` | Resta `OLD.Entrada - OLD.Salida`. |

Después de crear, modificar o eliminar, el servicio llama a `recalcularStockDesdeMovimientos(idInventario, tx)`. Hace un `aggregate` y **reemplaza** el saldo por el total calculado. Así, una compra de 100 deja 100 aunque el trigger ya haya incrementado el saldo. El recálculo por línea implica más lecturas en operaciones grandes.

Una carga inicial que escriba únicamente `Stock` se pierde en el próximo recálculo. Al portar el historial, conservá el movimiento de apertura o registrá el saldo inicial por el flujo de ajuste. Comprobá también que las escrituras concurrentes sobre un mismo producto mantengan la igualdad entre saldo y movimientos.

## 4. Cuándo cambia el stock

### Compra

`POST /api/sistema/compras` pasa por `server/src/routes/sistema/compras.ts` y `server/src/schemas/compra.ts`. Requiere `reg_compra`, al menos una línea, cantidades positivas, productos sin repetir y totales coherentes. Las altas admiten `idEstado = 1` (pendiente) o `2` (confirmada). **Ambas suman stock**.

En `server/src/services/compraService.ts`, `createCompra` valida los productos y crea la cabecera y el movimiento de cuenta corriente. `insertCompraLineasTx` crea cada línea, obtiene el inventario y llama a `createMovimiento` con `tipoMov: "COMPRA"`, `idMov: lineRow.id`, `entrada: cantidad` y `salida: 0`. Guarda `invMov.id` en `lineRow.idInventarioMov`. Usa la fecha y hora de la compra. `resolveCantidadLinea` rechaza una cantidad que quede en cero después del redondeo a dos decimales.

La conversión desde una recepción también llama a `compraSvc.createCompra` en `server/src/services/recepcionService.ts`. Una implementación que agregue otra entrada al convertirla duplicaría el ingreso.

### Venta y despacho

1. `POST /api/sistema/ventas` valida la solicitud en `server/src/routes/sistema/ventas.ts` y `server/src/schemas/venta.ts`. Requiere `reg_venta`, `ver_precio_venta` y, si se envía el estado, `modif_estado_venta`.
2. `createVentaInTx` en `server/src/services/ventaCreateService.ts` crea la venta en `VentaEstado.PENDIENTE` (1), registra el efecto en cuenta corriente y guarda sus líneas con `moverInventario: false`. Luego procesa los cobros asociados. Si se pidió `DESPACHADO` (2), cambia el estado dentro de la misma transacción.
3. `cambiarEstadoVentaTx` en `server/src/services/ventaDespachoService.ts` llama a `validarDespachoTx` al pasar de pendiente a despachado. Rechaza líneas con precio unitario cero. Para las líneas sin movimiento suma `salida - entrada` por producto y compara la salida neta con la existencia, considerando cero si falta el inventario. Si `roundMoney2(disponible - pedida) < 0`, rechaza el despacho. Se permite quedar en cero. Si corresponde, desvincula la venta del armado abierto.
4. `applyVentaEstadoChangeTx` en `server/src/services/ventaServiceHelpers.ts` actualiza la cabecera. `applyVentaInventarioMovementsForDespachadaTx` omite líneas ya vinculadas o sin cantidad positiva. Por cada línea restante crea el movimiento `VENTA`, le asigna `idMov: line.id` y guarda el ID devuelto en `idInventarioMov`.
5. `resolveInventarioMovimientoVenta` en `server/src/utils/ventaComprobante.ts` dirige la cantidad a `entrada` para la asignación `HABER` y a `salida` en los demás casos. El movimiento toma `venta.fecha`. Un despacho realizado días después puede cambiar el historial de la fecha original de la venta. `FechaRegistra` conserva la fecha del registro.

Para despachar la venta ilustrativa 101, usar `POST /api/sistema/ventas/bulk-estado` con sesión autorizada y cuerpo `{"ids":[101],"idEstado":2}`. Esta ruta requiere `list_venta`, `modif_venta` y `modif_estado_venta`. Acepta de 1 a 500 IDs. `cambiarEstadoPedidos` en `server/src/services/pedidoVentaService.ts` deduplica y ordena los IDs, bloquea cada venta mediante `FOR UPDATE`, salta estados ya alcanzados y procesa el lote en una transacción `Serializable`. Devuelve `updated` y `skipped`. Si una venta falla, el lote revierte.

El despacho agrupado de `generarCarga` en `server/src/services/armadoCargaGenerarService.ts` verifica versión, armado y disponibilidad neta de todo el grupo antes de aplicar cada cambio de estado. Una venta repetida en varios pallets se procesa una sola vez. Un fallo impide cerrar la carga.

## 5. Corregir operaciones sin duplicar movimientos

Los siguientes casos parten del ejemplo de referencia de forma independiente. Las implementaciones de edición y baja están en `server/src/services/compraService.ts`, `server/src/services/ventaUpdateService.ts` y `server/src/services/ventaServiceHelpers.ts`.

| Acción | Qué hace el backend | Resultado de control |
|---|---|---|
| Editar una compra con `PUT /api/sistema/compras/:id` | `clearCompraLineasAndMovementsTx` desvincula movimientos y quita líneas. `insertCompraLineasTx` las reconstruye. Se mantiene el proveedor. | Cambiar 100 a 110 con 20 despachadas deja 90. Confirmar una compra que estaba pendiente conserva una sola entrada por línea. |
| Borrar una compra con `DELETE /api/sistema/compras/:id` | `deleteCompra` sincroniza pagos vinculados con una lista vacía, retira líneas y movimientos, revierte la cuenta y borra la cabecera. No hay una ruta de anulación equivalente a la de venta. | Si ya salieron 20 y se borra la única entrada de 100, el saldo puede quedar en −20. La validación de despacho no protege este borrado. |
| Editar una venta con `PUT /api/sistema/ventas/:id` | `updateVenta` bloquea la venta, impide cambiar el cliente y reconstruye las líneas. Si ya estaba despachada y permanece así, recrea sus movimientos. Si pasa de pendiente a despachada, usa el flujo de despacho. | Corregir la cantidad de 20 a 15 en una venta despachada deja 85. Al mantener el estado despachado, la reconstrucción no vuelve a pasar por `validarDespachoTx`. |
| Volver a pendiente | `clearVentaInventarioMovementsOnlyTx` limpia `idInventarioMov` y elimina los movimientos de las líneas, conservando el pedido. La ruta masiva y la edición de pedidos bloquean esta vuelta si hay cobros vinculados. | Antes del cobro, volver a pendiente devuelve 20 al stock, hasta 100. Volver a despachar deja 80. |
| Anular un remito interno con `POST /api/sistema/ventas/:id/anular` | `anularVenta` exige un remito interno con productos, sin anulación ni nota previa. Crea una nota interna con `idVentaOrigen`, invierte los cobros vinculados y marca el origen como `ANULADA` (3). Mantiene los movimientos originales. | Si estaba despachado, la nota ingresa 20 y el saldo vuelve a 100. Si estaba pendiente, la nota queda despachada pero no mueve unidades. |
| Eliminar una venta o una nota con `DELETE /api/sistema/ventas/:id` | `deleteVenta` elimina cobros asociados y movimientos vinculados. Bloquea eliminar el origen mientras conserve una nota. Al borrar la nota, revisa si alguna línea del origen conserva `idInventarioMov`. | El origen recupera el estado despachado si tiene esas referencias y pendiente en caso contrario. Al quitar la entrada compensatoria de 20, quedan 80 para el origen despachado. |

En las reconstrucciones, `deleteMovimientoIfExists` tolera que un movimiento referenciado ya no exista. Si lo encuentra, lo elimina y recalcula el saldo. Al comparar antes y después, verificá cantidades, saldo y referencias vigentes. Los IDs de línea y movimiento pueden cambiar.

### Reorganizar mercadería pendiente

`listStockADespachar` en `server/src/services/stockADespacharService.ts` agrupa líneas pendientes por producto. Devuelve `stock`, `cantPedida`, `asignaciones` y el estado `OK` o `Insuficiente`. Es una comparación de pedidos contra existencias. El control efectivo al despachar considera también el sentido del comprobante.

`POST /api/sistema/productos/inventario/stock-a-despachar/aplicar` admite, por ejemplo, `{"cambios":[{"idVentaProducto":701,"cantidad":15}],"eliminados":[]}`. El esquema `server/src/schemas/stockADespachar.ts` exige al menos un cambio o eliminación. `applyReorganizacionStockADespachar` verifica que existan las líneas, las ventas sigan pendientes, no tengan cobros y conserven al menos una línea. Recalcula importes y cuenta corriente. Al reconstruir con `moverInventario: false`, el stock permanece en 100 y la cantidad pedida baja a 15.

## 6. API de inventario, ajustes y consultas

La base local es `/api/sistema/productos/inventario`. En despliegues con subruta se antepone el prefijo configurado. El montaje pasa por `server/src/index.ts`, `server/src/routes/index.ts` y `server/src/routes/sistema/index.ts`, que exige autenticación. Las rutas y permisos están en `server/src/routes/sistema/productosInventario.ts` y `server/src/routes/sistema/_shared.ts`.

| Método y ruta relativa | Permiso | Uso |
|---|---|---|
| `GET /saldos`, `GET /saldos/:id` | `list_producto_inventario` | Listar o leer un saldo por ID de inventario. El listado admite `idProducto`, `idCategoria`, `descripcion`, `estadoStock`, `limit` y `offset`. |
| `GET /saldos/:idInventario/movimientos` y su sufijo `/resumen` | `list_producto_inventario` | Exigen `fechaDesde` y `fechaHasta`. |
| `POST /movimientos` | `reg_producto_inventario` | Alta manual. Devuelve 201 con el movimiento. |
| `PUT /movimientos/:id`, `DELETE /movimientos/:id` | `modif_producto_inventario`, `eli_producto_inventario`, respectivamente | Modificar o borrar por ID de movimiento. La baja devuelve 204. |
| `POST /saldos/:idInventario/ajustar-stock` | `modif_producto_inventario` | Registrar la diferencia hasta `stockObjetivo`. |
| `POST /saldos/:idInventario/recalcular-stock` | `modif_producto_inventario` | Rehacer el saldo con el historial existente. |
| `GET /stock-a-despachar`, `POST /stock-a-despachar/aplicar` | `reorg_producto_inventario` | Consultar o modificar pedidos pendientes. |

**Conteo físico.** Si el sistema muestra 80 y el conteo da 77, enviá `{"stockObjetivo":77}` a `POST /api/sistema/productos/inventario/saldos/12/ajustar-stock`. `ajustarStock` calcula `77 - 80 = -3` y registra una salida de 3. Si la diferencia absoluta es inferior a `1e-9`, devuelve el último movimiento o una fila sintética de ID 0 sin insertar nada. La ruta responde 201 también en ese caso. El objetivo admite números negativos. La lectura inicial y la creación del ajuste son operaciones separadas, por lo que conviene probar conteos simultáneos antes de adoptar este flujo.

**Movimiento manual equivalente.** Para la misma salida se puede usar `POST /api/sistema/productos/inventario/movimientos` con este cuerpo. Elegí una sola de las dos alternativas para evitar descontar dos veces.

```json
{
  "idInventario": 12,
  "fecha": "2026-12-20T10:00:00",
  "tipoMov": "MANUAL",
  "concepto": "Diferencia de conteo físico",
  "entrada": 0,
  "salida": 3
}
```

**Descuadre técnico.** Si hay entradas por 100 y salidas por 20 pero el saldo almacenado dice 77, el recálculo lo deja en 80 sin insertar movimientos. Devuelve `idInventario`, `idProducto`, `stockAnterior` y `stockCalculado`. Corregí una compra o venta desde el documento de origen. La edición y baja genéricas del servicio de movimientos no exigen que el tipo sea manual y pueden dejar referencias comerciales inconsistentes.

### Interpretar el historial

Para el inventario 12, `GET /api/sistema/productos/inventario/saldos/12/movimientos?fechaDesde=2026-12-01&fechaHasta=2026-12-31` utiliza límites inclusivos de fecha argentina. `getStockAnterior` suma el historial previo al inicio. `listMovimientos` agrega una fila sintética `SALDO ANTERIOR` con ID 0 y acumula cada entrada menos cada salida, ordenando por `Fecha`, `FechaRegistra` e `Id`.

El detalle se limita a `MAX_LIST_TAKE = 1000` movimientos según `server/src/utils/constants.ts`. `summarizeMovimientosInventario` agrega el período completo y devuelve `totalEntradas`, `totalSalidas`, `totalMovimientos` y `stockActual`. Este último es el saldo almacenado hoy. Para conocer el cierre de un período histórico, calculá el saldo anterior más las entradas del período menos sus salidas.

## 7. Qué muestra el frontend

- `client/src/App.tsx` monta `/inventarios`, `/inventarios/detalle/:idInventario` y `/inventarios/stock-a-despachar`. Las pantallas son `client/src/pages/InventariosPage.tsx`, `client/src/pages/InventarioDetallePage.tsx` y `client/src/pages/StockADespacharPage.tsx`.
- `client/src/api/sistema/productoInventario.ts` define los contratos HTTP. `client/src/lib/hooks/useProductosInventario.ts` expone las consultas y mutaciones. Tras ajustar, la pantalla invalida saldos y movimientos para refrescar ambos. El detalle permite abrir la compra o venta mediante `idCompra` o `idVenta`.
- El listado filtra productos activos. Un inactivo mantiene su saldo en la base. Según `server/src/utils/stockEstadoInventario.ts`, la etiqueta es `critico` si el stock es menor o igual a cero, `bajo` si es positivo e inferior al mínimo positivo, y `aceptable` en los demás casos.

## 8. Verificación antes de dar por terminada la réplica

### Consultas de solo lectura

Ejecutar contra la base de prueba correspondiente. Primero verificá las rutinas y la columna que usa el código actual.

```sql
SHOW CREATE TABLE productos_inventario_movimientos;
SHOW COLUMNS FROM compras_productos LIKE 'Cantidad';
SELECT TRIGGER_NAME, ACTION_TIMING, EVENT_MANIPULATION, EVENT_OBJECT_TABLE
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = DATABASE()
  AND (TRIGGER_NAME = 'trg_productos_ai_inventario'
       OR EVENT_OBJECT_TABLE = 'productos_inventario_movimientos');
SELECT ROUTINE_NAME
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = DATABASE()
  AND ROUTINE_NAME = 'sp_productos_crear_inventario';
SELECT Id, Nombre FROM nombresmovimientos WHERE Id IN (1, 2, 6);
```

La siguiente consulta devuelve únicamente diferencias superiores a una tolerancia de comparación para `DOUBLE`. Para el ejemplo completo debería devolver cero filas.

```sql
SELECT i.Id, i.IdProducto, i.Stock,
       COALESCE(SUM(m.Entrada), 0) - COALESCE(SUM(m.Salida), 0) AS calculado
FROM productos_inventario AS i
LEFT JOIN productos_inventario_movimientos AS m ON m.IdInventario = i.Id
GROUP BY i.Id, i.IdProducto, i.Stock
HAVING ABS(i.Stock - calculado) > 0.000001;
```

Para reconstruir el origen y comprobar el enlace inverso, reemplazá 12 por el ID de inventario generado. Para cada `COMPRA` o `VENTA` se espera una cabecera y un `enlaceInverso` igual a `movimiento`. Los ajustes manuales pueden carecer de ambos.

```sql
SELECT m.Id AS movimiento, m.Fecha, m.IdNombreMov, m.IdMov AS linea,
       cp.IdCompra, vp.IdVenta,
       COALESCE(cp.IdInventarioMov, vp.IdInventarioMov) AS enlaceInverso,
       m.Entrada, m.Salida
FROM productos_inventario_movimientos AS m
JOIN productos_inventario AS i ON i.Id = m.IdInventario
LEFT JOIN compras_productos AS cp
  ON m.IdNombreMov = 2 AND cp.Id = m.IdMov AND cp.IdProducto = i.IdProducto
LEFT JOIN ventas_productos AS vp
  ON m.IdNombreMov = 1 AND vp.Id = m.IdMov AND vp.IdProducto = i.IdProducto
WHERE m.IdInventario = 12
ORDER BY m.Fecha, m.FechaRegistra, m.Id;
```

### Pruebas de referencia

Desde la raíz se pueden ejecutar las pruebas focalizadas con Vitest.

```powershell
npm run test --prefix server -- productoInventarioService.seed productoInventarioMovimientoService.delete compraService.createCcOrden compraService.delete ventaService.estadoDespacho ventaService.anular pedidoVentaService armadoCargaGenerarService
```

Los archivos están en `server/src/services/` con el sufijo `.test.ts`. Por ejemplo, `server/src/services/ventaService.estadoDespacho.test.ts` cubre cambios de estado e intentos repetidos, y `server/src/services/armadoCargaGenerarService.test.ts` prueba precio cero, stock insuficiente y stock justo. Estas pruebas aíslan componentes con dobles de prueba. La instalación SQL requiere además verificar los siguientes resultados en una base aislada.

- [ ] Ejecutar el caso de referencia y verificar las dos filas físicas, sus enlaces y las 80 unidades finales.
- [ ] Intentar despachar 21 con 20 disponibles. La venta pendiente debe conservar su estado y no generar una salida. Probar luego 20 con 20 disponibles y verificar saldo cero.
- [ ] Despachar dos veces la misma venta y comprobar que el segundo intento no agregue movimientos. Probar también dos despachos concurrentes que compitan por la última unidad y registrar el resultado según el aislamiento de la base destino.
- [ ] Probar la anulación con origen pendiente y con origen despachado. Verificar la reposición solo en el segundo caso. Borrar la nota y revisar el estado restaurado.
- [ ] Ajustar de 80 a 77, repetir el objetivo y recalcular. Debe existir una sola salida manual de 3. Contrastar el saldo con la suma SQL.
- [ ] Forzar un error en la segunda línea de una operación de prueba y comprobar que la transacción no deje una primera línea aplicada ni saldos huérfanos.

## Solicitudes reproducibles del ejemplo

Usá el circuito completo con una sesión autorizada, la protección CSRF del cliente y datos de prueba. Estos cuerpos pasan los esquemas de `server/src/schemas/compra.ts` y `server/src/schemas/venta.ts`. Los IDs de personas, cuenta, punto de venta y producto son ilustrativos. Reemplazalos por registros compatibles de tu entorno. La validación del cuerpo no comprueba que existan ni que el usuario pueda operarlos.

### 1. Registrar la compra

`POST /api/sistema/compras` con `createCompraBodySchema`. El ejemplo agrupa la compra y su pago en una transacción. Se esperan 100 unidades de entrada y un egreso de $20.000. Las dos primeras operaciones se muestran por separado en las tablas para explicar sus efectos. Si preferís probar un pago independiente, omití `pagos` de esta petición y usá la [variante de cajas](PLAYBOOK-CAJAS.md#pago-y-cobro-del-ejemplo).

```json
{
  "fecha": "2026-12-04", "idProveedor": 3, "idEstado": 2,
  "subtotal": 50000, "descuentos": 0, "importeIva": 0, "importeTotal": 50000,
  "pagos": [{
    "fecha": "2026-12-04T12:00:00", "concepto": "Pago parcial al proveedor",
    "idCuenta": 19, "idMonedaCC": 1, "idMonedaPago": 1,
    "cotizacion": 1, "importeTotal": 20000
  }],
  "lineas": [{
    "idProducto": 7, "cantidad": 100, "costoUnitario": 500,
    "porcDesc": 0, "descUnit": 0, "totalDesc": 0,
    "costoUnitConDesc": 500, "subtotalConDesc": 50000,
    "porcIva": 0, "ivaUnit": 0, "totalIva": 0,
    "costoUnitFinal": 500, "subtotalFinal": 50000
  }]
}
```

### 2. Crear un remito pendiente

`POST /api/sistema/ventas` con `createVentaBodySchema`. El ejemplo usa el remito interno configurado con `idTipoComp = 17` y asignación al debe. Cambian la cuenta del cliente y las líneas de la venta. Siguen disponibles las 100 unidades.

```json
{
  "fecha": "2026-12-05", "idCliente": 5, "idEstado": 1, "idEstadoCobro": 1,
  "idTipoComp": 17, "idPuntoVenta": 1, "numeroComp": null,
  "subtotal": 40000, "descuentos": 0, "totalIva": 0, "importeTotal": 40000,
  "lineas": [{
    "idProducto": 7, "cantidad": 20, "precioUnitario": 2000,
    "porcDesc": 0, "descUnit": 0, "totalDesc": 0,
    "precioUnitConDesc": 2000, "subtotalConDesc": 40000,
    "porcIva": 0, "ivaUnit": 0, "totalIva": 0,
    "precioUnitFinal": 2000, "subtotalFinal": 40000,
    "costoUnit": 500, "subtotalCosto": 10000, "ganancia": 30000
  }]
}
```

### 3. Despachar el remito

`POST /api/sistema/ventas/bulk-estado` con `bulkEstadoVentaSchema`. Sustituí `101` por el ID devuelto al crear la venta.

```json
{ "ids": [101], "idEstado": 2 }
```

Comprobá que el despacho deje 80 unidades y una única salida de 20. Luego registrá el cobro del [ejemplo de cajas](PLAYBOOK-CAJAS.md#pago-y-cobro-del-ejemplo). El cobro mantiene las 80 unidades. Para seguir las filas de la venta y su eventual anulación, usá la [consulta cruzada](PLAYBOOK-CUENTAS-CORRIENTES.md#verificación-cruzada-de-una-venta-y-su-anulación).
