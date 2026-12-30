# Generar una instancia

Ejecutar shared/crear-desde-webbase.ps1 desde una copia Git de la plantilla. La lista de archivos se obtiene del índice de Git. Antes de publicar una versión, revisar los archivos versionados, el estado de trabajo y proyecto.json. No versionar secretos. Cada instancia conserva el número de versión de origen. No hay sincronización automática.

- NewDisplayName es obligatorio. Usar un nombre técnico como WebFerreteria. NewKebabName, NewCompactName, NewShortBrand y NewDatabaseName permiten personalizar paquetes, cookie, marca corta y esquema.
- ReposPath indica una carpeta padre existente. ApiPort y VitePort fuerzan puertos concretos. Si se omiten se busca disponibilidad desde 4020 y 5190. Para proyectos que todavía no se están ejecutando, asigná puertos distintos explícitamente.
- DbHost y DbPort identifican MySQL. El asistente solicita DbCredential y AdminPassword sin imprimirlos. Usar -SinConfigurar para generar solo el ejemplo de entorno y completar las credenciales más tarde.
- -WhatIf calcula los valores sin escribir. El generador rechaza destinos existentes o internos. No ejecuta SQL. Cada destino tiene su propio Git con archivos preparados para revisar antes del primer commit.

La identidad se define en proyecto.json y server/.env. Usar README.md para instalar y deploy/README.md para publicar bajo una subruta. Mantener FRONT_URL sin barra final.
