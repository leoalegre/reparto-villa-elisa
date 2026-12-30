# Antes de desarrollar

1. Leé manuales/00-INDICE.md, LINEA_UNICA_FULLSTACK.md e IA-REGLAS-RIGUROSAS.md dentro de manuales. Comprobá los nombres con el código actual.
2. Para un módulo nuevo seguí 01-CREAR-MODULO.md. Tomá como referencia la administración real y ejecutá npm run ejemplos para observar los flujos con datos ficticios.
3. En cliente usá page → hook/service → api → request. En servidor usá route → autenticación y permisos → Zod → service → Prisma. Centralizá tipos y errores. Evitá consultas por fila.
4. Para un historial leé 04-CREAR-HISTORIAL.md e HISTORIAL-SUMATORIAS.md. Para un alta con detalle consultá 05-CREAR-FORMULARIO.md. Reutilizá componentes y tokens antes de crear variantes.
5. Cada cambio de datos requiere migración revisada, permisos aplicados en servidor, pruebas positivas y negativas y actualización de los manuales. Ejecutá npm run verify y el arranque real cuando cambies contratos o infraestructura.
6. Los ejemplos y los apuntes históricos explican patrones. Nunca los importes en producción. Evitá publicar secretos, datos reales, respaldos o credenciales. Mantené las reglas de .cursor/rules sincronizadas.
