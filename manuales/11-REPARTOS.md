# Repartos de Villa Elisa

## Preparar la salida

1. Entrá a **Repartos → Nuevo reparto**. La fecha propuesta es la de Argentina. Podés usar una referencia para distinguir varias salidas del día.
2. Copiá tres columnas contiguas de Excel en este orden **pedido, cliente y dirección**. También podés escribir una dirección por línea. Pegá el bloque y tocá **Agregar y ubicar**. Se aceptan encabezados y líneas vacías. Si falta una columna, corregí la fila indicada. Conservá los números de pedido como texto en Excel para que lleguen los ceros iniciales.
3. Compará la cantidad de pedidos y paradas. Los pedidos de la misma puerta se agrupan y mantienen sus destinatarios, pisos y departamentos. Un aviso de número repetido permite revisarlo sin borrar nada. Si hay dos entradas independientes, editá el pedido y completá **Acceso distinto**.
4. Revisá primero las pendientes. En el celular alterná entre **Lista** y **Mapa**. Para cambiar una sugerencia tocá la puerta, arrastrá el marcador o desplazá el plano y elegí **Usar centro del mapa**. Tocá **Confirmar punto**. La aplicación pasa a la siguiente pendiente.
5. Podés guardar un borrador en cualquier momento después de agregar los pedidos. Al guardar, las puertas confirmadas con calle y altura identificables se recuerdan para el equipo. Si falta la altura o hay varias calles posibles, corregí el texto para reutilizar la puerta en el futuro. También podés marcarla solo para la salida actual.
6. Con todas las puertas confirmadas dentro del límite municipal, elegí **Calcular recorrido**. La salida es el correo de José Manuel Estrada 1306. Se ordenan las paradas para reducir el tiempo de manejo en auto y se termina en la última entrega.
7. En el historial o en la ficha de un reparto listo tocá **Ver PDF**. El visor se abre en pantalla completa. Acercá y alejá con dos dedos o los botones, ajustá el plano al ancho de la pantalla y usá las flechas para cambiar de página. Tocá **Descargar** antes de salir y abrí el archivo guardado. El primer plano abarca toda la ciudad con norte arriba, salida S y paradas numeradas. Hay ampliaciones cuando se superponen números y una lista con todos los pedidos. El archivo funciona sin conexión. En la web, **Cómo llegar** abre Google Maps con las coordenadas de esa puerta. Google determina el trayecto desde el punto de partida disponible.

En celular, tocá el título de una tarjeta para abrir el reparto o los tres puntos para consultar las acciones disponibles. En el botón de filtros podés elegir el rango de fechas, el estado y el orden antes de aplicar. Al volver de la ficha se conserva la consulta.

Si el PDF llegó y falla el visor, **Descargar** sigue disponible. Si falló la conexión, tocá **Reintentar**. Si otra persona modificó el reparto, volvé a abrirlo antes de generar el documento. Cerrar la vista previa devuelve a la pantalla de origen.

## Historial y correcciones

Todos los usuarios activos pueden consultar los repartos. Filtrá por fechas, referencia y estado. Los totales de pedidos y paradas cubren todas las páginas del filtro. El administrador y el operador pueden crear, corregir y anular. La anulación conserva el registro en modo de consulta.

- **Borrador** admite ubicaciones pendientes. El cálculo y el PDF se bloquean hasta resolverlas.
- **Listo** conserva el recorrido. Cambiar las puertas invalida el cálculo. Editar la referencia o un cliente conservando las paradas permite descargar una copia actualizada. Reemplazá el archivo anterior en el teléfono.
- **Anulado** conserva pedidos y trazado. No permite edición, cálculo ni emisión de PDF.
- Si otra persona modificó el reparto, volvé al historial y abrilo de nuevo. Si falla el motor, el borrador queda guardado y podés reintentar desde la ficha.

## Integración

La migración 20261230000000_repartos agrega cuatro tablas. Las coordenadas son pares de longitud y latitud. El cliente consume /api/sistema/repartos mediante useRepartos, useFicha y useAcciones. El servidor exige sesión y permisos, valida con Zod y guarda los cambios en transacciones. Las escrituras y la descarga comprueban la versión. Consultá [permisos](MATRIZ_PERMISOS.md) y [modelo](MODELO-DB-v2.md).

El catálogo local cruza el callejero con referencias públicas y consulta las puertas verificadas en bloque. Se valida el polígono municipal en el servidor. Para evitar que una esquina cambie la calle de salida, el motor distingue el marcador de la puerta del acceso de auto. Si reconoce la calle, busca en ella el acceso más cercano. OSRM genera una matriz dirigida y el trazo real sobre la red de calles. Se rechazan destinos desconectados y accesos a más de 85 m de la puerta. Hasta 20 paradas se busca el orden mínimo para la matriz mediante programación dinámica en un hilo de trabajo. Para lotes mayores, o si el cálculo exacto excede seis segundos, se usa un orden aproximado, identificado en la ficha. Los minutos estimados excluyen tráfico en vivo y tiempo de atención.

El alcance es una salida en auto por reparto. No hay prioridades, asignación automática de vehículos ni seguimiento de entregas. Las correcciones cambian la agenda compartida al guardar y respetan las coordenadas de los repartos históricos. La preparación requiere acceso al servidor. La operación ordinaria no requiere servicios cartográficos de pago.

Ver [instalación y recuperación](../deploy/README.md), [fuentes del plano](../deploy/CARTOGRAFIA.md) y [pruebas](09-PRUEBAS.md).
