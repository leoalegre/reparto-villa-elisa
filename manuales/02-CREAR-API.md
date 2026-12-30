# Contratos HTTP

El prefijo es BASE_PATH + /api. El cliente construye la ruta con import.meta.env.BASE_URL. Centralizá las llamadas en client/src/api con request de core.ts, credentials include, cancelación y tratamiento común de respuestas. No guardes secretos en VITE_*.

Para cada recurso administrativo R se exponen GET y POST /sistema/R, GET, PUT y DELETE /sistema/R/:id, GET /sistema/R/opciones y GET y PUT /sistema/R/columnas. R puede ser usuarios, roles, modulos, funciones o vistas. Las altas devuelven 201 e id. Los listados devuelven rows y total. Ejemplo de consulta GET /api/sistema/usuarios?q=ana&limit=20&offset=0&dir=asc.

Usá asyncHandler para propagar errores y validateBody o validateQuery para entradas. Parseá los IDs positivos antes de acceder a Prisma. Mantené 400 para datos inválidos, 401 para sesión ausente, 403 para permisos insuficientes y 404 para recursos inexistentes. Respondé con un mensaje seguro en error. Nunca serialices la entidad Usuario completa. Revisá las pruebas de 09-PRUEBAS.md.
