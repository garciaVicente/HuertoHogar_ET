# Actualizacion del proyecto para Evaluacion Final Transversal

## Organizacion

El proyecto se separa en `frontend/`, `backend/` y `docs/`. El backend incluye Maven Wrapper 3.3.4 (`mvnw`, `mvnw.cmd` y `.mvn/wrapper/maven-wrapper.properties`) con Apache Maven 3.9.9. No requiere una instalacion global de Maven. El frontend declara sus dependencias en `package.json` y utiliza Node.js 20 o superior.

## Reglas de validacion

Las reglas del Anexo 1 se reflejan en los formularios y en las validaciones del servidor: RUN chileno sin puntos ni guion (7-9 caracteres y modulo 11), nombre y apellidos con sus longitudes, correos limitados a los dominios permitidos, contrasena de 4 a 10 caracteres, direccion hasta 300 caracteres, region/comuna dependientes, campos obligatorios y mensajes de error contextuales.

Los productos incorporan codigo requerido (minimo 3 caracteres), nombre libre de hasta 100 caracteres, descripcion opcional de hasta 500, precio numerico no negativo con dos decimales, stock entero no negativo, umbral de stock critico opcional, categoria requerida e imagen opcional. El sistema alerta cuando el inventario queda en o por debajo del umbral configurado.

El carrito no permite mas de 20 unidades por producto ni superar el inventario. El backend vuelve a comprobar stock y precio dentro de una transaccion antes de registrar una compra aprobada, bloquea la fila del producto durante la operacion y solo descuenta inventario cuando corresponde.

## Seguridad e integracion

Spring Boot expone API REST versionada y documentada en Swagger/OpenAPI. Spring Security valida JWT y aplica permisos por rol: ADMIN gestiona el sistema, VENDEDOR consulta productos y ordenes y CLIENTE accede al flujo de tienda y compra. Las contrasenas se almacenan con BCrypt. El endpoint `/api/v1/auth/refresh` emite un token nuevo mientras el JWT actual siga vigente; si el token expiro, el usuario debe iniciar sesion de nuevo.

## IVA incluido

Los precios publicados son precios finales con IVA del 19% incluido. Carrito, checkout, resumen de compra y respuesta del backend muestran el neto y el IVA desglosados. Se usa `neto = redondear(total / 1,19)` y `IVA = total - neto` para asegurar que la suma coincida con el precio publicado. Ejemplo: $2.000 = $1.681 neto + $319 IVA. No se suma un 19% adicional.

## Pruebas incluidas

- Frontend: 45 casos Jasmine/Karma en 11 suites, para renderizado, props, estado/eventos, catalogo, carrito, persistencia, validaciones, stock e IVA.
- Backend: 4 pruebas JUnit de validaciones de producto, stock, RUN y limite de cantidad.

## Verificacion pendiente en el PC de entrega

La preparacion incluyo auditoria estatica de sintaxis JS/JSX, imports relativos, XML del POM, JSON y referencias Java, ademas de pruebas directas de funciones JavaScript. No se pudo descargar el conjunto completo de dependencias npm/Maven en este entorno, por lo que no se afirma que las compilaciones ni los tests Jasmine/Karma/JUnit o la integracion MySQL hayan pasado. Ejecutar los comandos de `README.md` en un equipo con Internet, JDK 21, Node 20+ y Docker Desktop.

Los documentos de Manual de Usuario y APIs e Integracion indican los lugares donde deben insertarse capturas reales. Reemplazar esos marcadores despues de ejecutar la aplicacion.
