# Identidad visual de Repartos Villa Elisa

## Criterios de la aplicación

- Usar el modo claro y los valores compartidos de client/src/styles/tokens.css. Reservar el amarillo postal para el logo, indicadores y selección. Los botones principales son grafito con texto blanco. Un estado siempre incluye texto o un símbolo reconocible.
- El logo original se encuentra en client/src/components/logo.svg. BrandLogoFrame adapta el lienzo cuadrado a la franja horizontal de marca. Al compilar, scripts/pack.mjs copia el mismo SVG para el PDF. Evitar cambiar el dibujo, sus proporciones y sus colores.
- La barra desplegada y el inicio de sesión muestran la marca completa. La barra plegada y el favicon usan client/src/components/logo-simbolo.svg con su proporción natural. Comprobar la legibilidad del favicon a 16 y 32 px.
- La interfaz usa Inter para texto y Plus Jakarta Sans para títulos desde Fontsource. Para actualizar las fuentes de PDF, descomprimir los WOFF2 latinos de las mismas familias a TTF en server/assets/fonts y conservar las licencias. Los pesos son 400 y 700 para Inter y 700 para títulos.
- Por encima de 1000 px, el botón junto al logo pliega o despliega el menú lateral. Empieza abierto al ingresar o recargar. Layout mantiene la posición al cambiar de pantalla. Los íconos muestran su nombre al pasar el cursor o recibir foco. Escape cierra la etiqueta. La opción activa y los permisos se conservan en ambos estados.
- El mapa y las tablas se ajustan a la columna disponible. Al plegar la barra, verificar que sigan intactos el zoom, el punto seleccionado y los datos en edición. Probar ambos estados a 1001 y 1440 px, también con movimiento reducido.
- En escritorio, dejar 24 px entre la barra y el área de trabajo de los listados y formularios, sin centrarla en un ancho máximo. En la ficha de reparto, desde 851 px, la columna de pedidos ocupa el 16 % del ancho disponible, con un mínimo de 272 px y un máximo de 360 px. El panel de carga y el mapa comparten altura. En pantallas más angostas se alterna entre Lista y Mapa.
- Hasta 1000 px inclusive, el menú inferior da acceso al historial, al alta, a Sistema y a Cuenta según el perfil. Las acciones de la ficha deben permanecer por encima de la barra sin tapar el mapa.
- DataTable usa renderCard en listados adaptados hasta 850 px. La colección, los permisos, la paginación del servidor y los totales son comunes con el escritorio. Probar a 375 px, campos de 16 px, controles táctiles de 44 px, fechas, teclado, foco visible y retorno desde la ficha.
- El plano de Villa Elisa conserva norte, trazado, escala, atribución y paradas. La marca y el resumen van en el listado. El visor abre el archivo del servidor en pantalla completa y descarga el original.

## Referencias de la plantilla

### Estilos de referencia

- Moderno: orientado a una web mas actual, superficies limpias, contraste contenido y lenguaje visual mas contemporaneo.
- VB: orientado a una web mas sobria, mas cuadrada, con controles y jerarquia cercanos a escritorio clasico.

## Regla de iconografia en formularios

- Todo boton visible dentro de formularios y modales debe llevar icono.
- Toda accion que empiece por Crear, Nuevo, Nueva o Agregar debe usar el icono de nuevo.
- Limpiar filtros usa el icono de limpiar-filtros.
- Acciones de Aplicar usan el icono aplicar.
- Acciones de Ajustar saldo usan el icono ajustar-saldo.
- Acciones de Recalcular usan el icono recalcular.

## Regla de alineacion en footers de formularios y modales

- La accion secundaria de salida (`Volver` o `Cancelar`) va siempre en el extremo izquierdo.
- La accion principal de persistencia (`Registrar`, `Guardar`, `Confirmar`) va siempre en el extremo derecho.
- No deben quedar juntas: el footer debe mostrar ambas acciones en extremos opuestos.
- Para materializar esa regla en la UI, el footer debe usar `modal-form-actions modal-form-actions--cancel-left`.

## Mantenimiento

- Priorizar los iconos SVG de Icons y Lucide. Verificar los recursos antes de reutilizar iconos antiguos.
- La inferencia automatica de iconos del componente Button cubre nuevos botones compartidos; los botones HTML nativos deben declararse con icono manualmente.
