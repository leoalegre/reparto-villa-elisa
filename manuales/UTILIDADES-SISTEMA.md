# Biblioteca disponible

| Necesidad | Reutilizar |
|---|---|
| Sesión y HTTP | useAuth, useProtectedSession, UserContext, api/core.ts |
| Filtros | useDebounce, useListFilters, useSort |
| Tablas | DataTable, Pagination, useServerPagination, usePagination |
| Columnas | features/vistas/Columns, api/admin.ts |
| Resúmenes | HistorialSummariesBar, services/exportTable.ts |
| Selección | SearchableOptionSelect, SearchableOptionMultiSelect, AsyncSearchableOptionSelect |
| Cantidades | InputNumero, InputImporteAr, InputImporteUsd, InputQtyStepper, formatMoneda, currencyConversion |
| Formularios | Modal, useConfirm, useToast, useConfirmNavigationBlocker, zodFieldErrors |
| Servidor | asyncHandler, validateBody, validateQuery, requireAuth, requirePermiso, AppError, auditLog |

Los hooks viven en client/src/lib/hooks, los componentes en client/src/components y ui. Para el recorrido completo de cada capa consultar LINEA_UNICA_FULLSTACK.md.
