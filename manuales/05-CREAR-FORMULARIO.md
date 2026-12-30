# Alta y edición con detalle

El modelo de referencia es el alta de una venta. Ejecutá npm run ejemplos y elegí Nuevo. El documento ficticio muestra el comportamiento sin depender de productos, clientes o cobros.

| Sección | Decisión que debe conservarse |
|---|---|
| Encabezado | Diferenciar nuevo, editar y ver. Cargar la ficha una vez sin pisar el borrador al refrescar. |
| Cabecera | Usar fecha local, referencia y selectores. Al cambiar un dato del que depende el detalle, confirmar antes de vaciarlo. |
| Buscador | Seleccionar por identificador estable. Para catálogos grandes usar AsyncSearchableOptionSelect con debounce y resultados limitados. |
| Detalle | Mantener identidad estable de renglón, permitir editar cantidades, quitar con confirmación y devolver foco al buscador. Separar estado de captura de la entidad persistida. |
| Importes | Redondear según unidad acordada, calcular importe por renglón, subtotal y ajustes. Validar de nuevo en el servidor. |
| Guardado | Validar con Zod, confirmar, bloquear doble envío, guardar en transacción, invalidar consultas y regresar al historial filtrado. |
| Cancelación | Proteger cambios con useConfirmNavigationBlocker. Conservar el borrador tras errores. Limpiarlo luego de guardar o de descartar explícitamente. |

En el ejemplo, sessionStorage conserva el borrador al recargar y lo elimina al cancelar explícitamente. En producción separar por sistema, usuario, entidad e ID y excluir contraseñas y datos sensibles. Referencias ejecutables en ejemplos/formulario-complejo/Form.tsx y client/src/pages/AdminForm.tsx.
