# Reglas para agentes

Leer AGENTS.md, LINEA_UNICA_FULLSTACK.md y el manual específico. Verificar en disco cada import y utilidad. Enumerar dependencias de extremo a extremo antes de extraer una pantalla. Consultar UTILIDADES-SISTEMA.md y los ejemplos antes de inventar componentes.

- No introducir rutas, tablas, permisos o catálogos comerciales para resolver necesidades administrativas.
- No autorizar solo por visibilidad. Validar entradas, permisos, pertenencia y referencias en servidor antes de escribir.
- No mutar datos en GET, exponer contraseñas, registrar tokens o persistir credenciales en el navegador. Limpiar caché al terminar una sesión.
- No mezclar SQL con handlers, duplicar cálculos o mantener rutas antiguas sin consumidores. Cubrir fallos y estado vacío.
- Medir el impacto de consultas, paginar en el servidor, incluir filtros en las claves y cancelar trabajo obsoleto. Usar transacciones cortas.
- Respetar etiquetas accesibles, foco, teclado y diseño móvil. Usar estilos compartidos y CSS Modules. Mantener Cancelar a la izquierda.
- Revisar pruebas y referencias después de cada cambio. El archivo histórico de reglas documenta casos especializados y alternativas que requieren adaptación.
