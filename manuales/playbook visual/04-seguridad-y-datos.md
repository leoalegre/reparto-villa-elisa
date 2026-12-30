# 4. Seguridad y datos

Qué se protege, cómo se audita y cómo se cambian los datos sin riesgo. Vale para el sistema interno y para lo que
queda abierto al público.

## Camino rápido

1. Leer qué tecnologías y versiones usa el proyecto y buscar sus recomendaciones actuales en fuentes oficiales.
2. Comparar con el código y probar cada punto **solo contra el servidor local**.
3. Corregir con una prueba por cada falla y pedir una revisión independiente.
4. Dejar una guía corta en el proyecto: qué protege el sistema, qué revisar en el servidor y cada cuánto.

## Auditoría

| Regla | Por qué | Origen |
|---|---|---|
| La auditoría mira el sistema «desde afuera», como lo ve alguien en internet, además del código | Lo que protege la pantalla no protege la dirección | Pedido |
| Las recomendaciones se buscan en las fuentes oficiales de cada tecnología y se citan | Las versiones cambian lo que es correcto | Pedido |
| Las pruebas de seguridad van solo contra el servidor local, nunca contra producción ni contra otros equipos | Una prueba puede bloquear usuarios reales | Práctica |
| En las búsquedas no se envía el nombre del proyecto, del cliente ni del usuario | Es información privada | Práctica |
| No se falsifican datos de la conexión para saltear una protección; se prueba como lo haría un navegador real | La prueba tiene que valer para el caso real | Práctica |
| Las dependencias se revisan en cada parte del proyecto, todos los meses y antes de publicar | Una parte olvidada queda con fallas conocidas | Práctica |

## Ingreso y sesiones

| Regla | Por qué | Origen |
|---|---|---|
| Se limitan los intentos fallidos por dirección y por usuario. Los ingresos correctos no cuentan | Frena la adivinación sin castigar a quien entra bien | Práctica |
| Detrás de un proxy, el límite se cuenta por la dirección real del visitante, sin el puerto | El proxy agrega un puerto distinto cada vez y cada intento parece otra persona | Error |
| La dirección pedida se normaliza antes de aplicar límites: barras repetidas | Una doble barra salteaba el límite | Error |
| El sistema confía en la cantidad exacta de proxies que tiene delante | Con uno de más, cualquiera inventa su dirección | Práctica |
| El ingreso y la recuperación responden lo mismo y tardan lo mismo, exista o no el usuario | No se puede averiguar qué usuarios existen | Práctica |
| Las claves tienen un mínimo y se rechazan las que figuran en filtraciones conocidas. Cambiar la clave cierra todas las sesiones | Una clave robada deja de servir | Práctica |
| La sesión tiene una duración máxima aunque se use | Una sesión robada no dura para siempre | Práctica |
| Si el proxy quita un prefijo de la dirección, la ruta de la cookie debe ser la que ve el navegador | Si no coinciden, nadie puede ingresar en el servidor aunque en la computadora funcione | Error |
| Todo lo que escribe controla de qué sitio viene el pedido | Evita pedidos armados desde otra página | Práctica |
| Solo corre código del propio sistema. Lo que debe ejecutarse antes de dibujar va en un archivo, no dentro de la página | La política de contenido bloquea el código incrustado | Error |
| Las fuentes y las imágenes chicas no se incrustan dentro de los estilos | La misma política las bloquea | Error |
| Si el proxy está en la misma máquina, el sistema escucha solo conexiones locales | Nadie llega al sistema salteando el proxy | Práctica |

## Permisos

| Regla | Por qué | Origen |
|---|---|---|
| Cada dirección del servidor pide sesión y un permiso. La pantalla, además, muestra solo lo que el rol puede usar | Ocultar un botón no protege nada | Pedido |
| Nadie puede subirse sus propios permisos: ni por su rol, ni por su cuenta, ni con una sesión vieja | Es la falla más grave de un sistema con roles | Error |
| Los archivos que requieren permiso no se sirven como archivos públicos | Una dirección adivinada los entregaría | Error |
| Un permiso nuevo se prueba con un rol que lo tiene y con uno que no | La mitad de las fallas son permisos de más | Práctica |
| Una función nueva usa un permiso existente cuando quien ya ve los datos de origen puede verla, y se informa quién la va a ver | No hace falta tocar la base para estrenarla | Práctica |

## Lo que queda abierto al público

| Regla | Por qué | Origen |
|---|---|---|
| La parte pública va separada, con sus propios límites y cuerpos chicos | Un visitante no tiene sesión y puede ser un programa | Práctica |
| Límite por visitante y, además, un tope general de lo que se guarda | Muchos visitantes falsos saltean el límite individual | Error |
| El tope cuenta solo lo que realmente se guardó | Un intento rechazado no debe gastar el cupo de los demás | Error |
| Se publica solo lo que el comprador necesita: nombre, foto, presentación, precio final y si hay o no existencias | Lo demás no le sirve y expone al negocio | Práctica |
| Nunca viajan costos, proveedores, otras listas de precios, cantidades en existencia ni notas internas, aunque la pantalla no los muestre. Se comprueba leyendo la respuesta que recibe el navegador | Lo que llega al navegador lo puede leer cualquiera | Práctica |
| El precio publicado es el que se va a cobrar, con impuestos incluidos. Se revisa un caso de cada impuesto | Si el impuesto se suma después, la venta no coincide con lo que se vio | Error |
| Al visitante se le dice qué puede hacer; la causa técnica va al registro | Un error interno muestra cómo está hecho el sistema | Práctica |
| Precios y existencias salen de la misma consulta que usa el sistema | Un solo lugar donde corregir y ninguna diferencia entre los dos | Práctica |
| El servidor recalcula los precios de un pedido; no confía en los que manda el navegador | El navegador se puede alterar | Práctica |
| Cada pedido lleva una clave generada en el navegador | Reintentar no lo duplica | Práctica |
| Un pedido público no mueve existencias ni cuentas hasta que una persona lo revisa y lo convierte | Un pedido falso no ensucia la contabilidad | Práctica |
| Si el sistema no responde, la parte pública lo dice con un mensaje claro y no pierde lo cargado | El visitante no sabe qué es un error del servidor | Práctica |

## Base de datos

| Regla | Por qué | Origen |
|---|---|---|
| Ningún agente corre migraciones ni toca una base. Las corre una persona, en orden y con copia previa | Un error en datos no se deshace con un commit | Pedido |
| Todos los cambios de base van en una sola carpeta, numerados en orden | El usuario pidió ordenar migraciones dispersas | Pedido |
| Cada archivo se puede repetir sin daño y empieza con una línea que dice qué hace | Si se corre dos veces, no pasa nada | Práctica |
| Un archivo publicado no cambia de número ni de contenido: una corrección es un archivo nuevo | Alguien ya lo corrió | Práctica |
| Primero se agregan tablas y columnas, después se publica el código | La versión vieja sigue funcionando mientras tanto | Práctica |
| En producción nunca se usa un comando que iguala el esquema completo | Puede borrar tablas que el esquema no conoce, como las sesiones | Error |
| El archivo de configuración con claves no se lee ni se escribe. Una variable nueva se documenta en el ejemplo y en el manual | Las claves no pasan por el agente | Pedido |
| Antes de guardar en Git se busca que no haya claves ni datos reales | Lo subido no se borra del todo | Práctica |

## Listados y exportaciones

| Regla | Por qué | Origen |
|---|---|---|
| Lo que la validación de un pedido no declara, se descarta: página, orden y filtros se declaran y se prueban | Un listado devolvía siempre los primeros registros, también en la página 2 | Error |
| Un listado sin paginador que pide un tope fijo oculta los registros viejos | Nadie nota lo que no ve | Error |
| Un selector que ofrece registros los ofrece todos, no los primeros N | Faltaban productos para elegir | Error |
| El archivo exportado y la pantalla usan el mismo filtro y traen todo el rango | El usuario exporta para tener el total | Error |
| El archivo exportado desde el celular lleva todas las columnas | En el celular no se eligen columnas | Práctica |
| Un filtro por fecha se escribe como rango, desde el primer día incluido hasta el día siguiente excluido, sin aplicar una función a la columna | Así la base puede usar el índice de la fecha | Práctica |

## Lista de control

- [ ] Cada falla corregida tiene su prueba.
- [ ] Los límites se probaron como llegan los pedidos en el servidor real, con proxy.
- [ ] Se probó ingresar con el prefijo y la configuración de producción, en una copia local.
- [ ] Un rol sin permiso no ve la pantalla ni obtiene respuesta del servidor.
- [ ] La parte pública no devuelve costos y tiene límite individual y tope general.
- [ ] Las migraciones nuevas están numeradas, se pueden repetir y el usuario sabe cuáles correr.
- [ ] No hay claves en lo que se guarda.
