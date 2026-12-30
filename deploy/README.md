# Instalación de Repartos en Linux

El paquete instala la web y el motor local. Requiere Node 22.13 o posterior, MariaDB o MySQL, Docker con Compose y un proxy HTTPS. El servidor Node se ejecuta en el host. Los datos de cada reparto y las ubicaciones confirmadas quedan en la base de datos.

## Preparar la base desde el repositorio

1. Guardar una copia de la base y conservar el despliegue anterior. Desde el código fuente de la misma versión, ejecutar `npm run setup`. Configurar `server/.env` en un entorno privado con la conexión de destino. Para el alta inicial asignar `ADMIN_PASSWORD` de 12 a 72 bytes.
2. Ejecutar `npm run db:init` desde la raíz. Aplica las migraciones pendientes y el seed de roles, permisos y columnas. Verificar la vista 6 y el rol Operador de reparto. El seed conserva la clave de una cuenta existente. El paquete de ejecución excluye el seed y la contraseña de alta.
3. En el repositorio, generar el paquete con `npm run pack-deploy` o usar el paquete ya compilado. Copiar su contenido a un directorio de versión nuevo fuera del directorio público del proxy.

## Arranque desde el paquete

Desde el directorio que contiene deploy, server y client, preparar el grafo vial una vez. El primer arranque descarga la imagen fijada de OSRM. El proceso necesita permiso para crear deploy/red.

```sh
sh deploy/preparar-red.sh
docker compose -f deploy/compose.yaml ps
curl -fsS 'http://127.0.0.1:5017/nearest/v1/driving/-58.4023201,-32.1631903?number=1'
cd server
npm ci --include=dev
```

Copiar .env.example como .env solo para la primera instalación. Restringir su lectura al usuario del servicio. Configurar DATABASE_URL, SESSION_SECRET, FRONT_URL, CORS_ORIGIN, SMTP y puerto. Respetar NODE_ENV=production y BASE_PATH=/WebCorreoVillaElisa. Usar el mismo secreto de sesión entre reinicios. Ejecutar `npm start` desde server con un supervisor de procesos.

El proxy debe preservar la subruta y X-Forwarded-Proto. Servir exclusivamente a través de Node. Mantener privados los archivos del servidor, los registros, el puerto de OSRM y la base. El valor predeterminado de OSRM_URL es http://127.0.0.1:5017. Para otro puerto definir OSRM_PORT en el entorno de Compose y ajustar OSRM_URL en server/.env. REPARTO_EXACTO_HASTA permite reducir el máximo de 20 si la memoria disponible es limitada.

## Verificación y recuperación

- Probar /WebCorreoVillaElisa/api/health, iniciar sesión y abrir /WebCorreoVillaElisa/repartos. Revisar una ruta de prueba desde la sucursal y descargar un PDF. El control de salud de la web por sí solo no comprueba OSRM.
- En posteriores reinicios usar `docker compose -f deploy/compose.yaml up -d`. Una caída del motor permite seguir guardando borradores y descargar recorridos listos. Reintentar Calcular cuando vuelva.
- Para actualizar la red, detener antes el contenedor de la versión anterior con `docker compose -f deploy/compose.yaml stop rutas`. Conservar el directorio de versión completo y sus grafos. Preparar el nuevo desde su directorio. Conservar también las versiones anteriores de server/cartografia para poder regenerar los PDF históricos. Consultar [CARTOGRAFIA.md](CARTOGRAFIA.md).
- Ante una reversión, verificar compatibilidad de la base migrada. Reactivar el motor y el servidor de la versión anterior, probar la subruta y después redirigir el tráfico. No restaurar datos encima de pedidos recientes.

## Visor de documentos y recursos de marca

Publicar la carpeta client/dist completa junto con server/dist y server/assets. El paquete contiene el logo original, fuentes y licencias. El visor PDF.js y su proceso de trabajo se sirven localmente. El proxy debe conservar el tipo JavaScript de los archivos .mjs. Comprobar que Ver PDF abra el mapa, que se pueda pasar a la lista y que Descargar guarde el mismo archivo. El documento descargado funciona sin conexión.
