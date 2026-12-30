# WebCorreoVillaElisa

[Uso de Repartos](manuales/11-REPARTOS.md) · [Despliegue con OSRM local](deploy/README.md) · [Cartografía](deploy/CARTOGRAFIA.md)

Desde la raíz, instalar con `npm run setup`, configurar server/.env según el ejemplo y ejecutar `npm run db:init`. Para el cálculo de rutas preparar la red con Docker desde Linux mediante `sh deploy/preparar-red.sh`. Levantar el entorno de desarrollo con `npm run dev`. Verificar con `npm run verify`.

## Referencia de la plantilla WebBase

Plantilla independiente para aplicaciones administrativas. Incluye usuarios activos e inactivos, roles, permisos por acción, sesión persistente, recuperación de contraseña y vistas configurables. No requiere acceso al repositorio de origen.

## Crear un sistema

Desde PowerShell en la raíz de la plantilla, con Git, Node 22.13+ y MariaDB o MySQL disponibles, simulá primero la generación.

```powershell
.\shared\crear-desde-webbase.ps1 -NewDisplayName WebFerreteria -WhatIf
.\shared\crear-desde-webbase.ps1 -NewDisplayName WebFerreteria -ApiPort 4030 -VitePort 5200
Set-Location ..\WebFerreteria
npm run setup
npm run db:init
npm run dev
```

El script solicita credenciales de MySQL y una contraseña inicial para admin. El destino por defecto es una carpeta hermana. Revisá el nombre de la base antes de inicializarla y usá una base nueva vacía. Abrí la dirección de FRONT_URL. Quitá ADMIN_PASSWORD de server/.env después del primer acceso y cargá el correo del administrador para recuperar la clave.

## Probar la propia plantilla

Copiá server/.env.example a server/.env. Configurá DATABASE_URL, ADMIN_PASSWORD y SESSION_SECRET. Generá un secreto independiente con `node -p "require('node:crypto').randomBytes(48).toString('hex')"`. No publiques los valores. Ejecutá setup, db:init y dev como arriba. Por defecto la interfaz escucha en http://localhost:5190 y la API en http://localhost:4020/api/health.

## Verificar y extender

- `npm run verify` compila cliente, servidor y ejemplos y ejecuta sus pruebas.
- `npm run ejemplos` abre un servidor aparte en http://127.0.0.1:5290 con datos ficticios en memoria. Solo necesita setup. La aplicación de producción no importa este código.
- `npm run pack-deploy` prepara un paquete en _deploy. Leé [la guía de instalación](deploy/README.md).
- [Índice de desarrollo](manuales/00-INDICE.md) · [Reglas para agentes](AGENTS.md) · [Generador](manuales/10-CREAR-SISTEMA.md).
