# HuertoHogar · referencia de API REST

Base URL local: `http://localhost:8080/api`. Las rutas se versionan por `/v1` y `/v2`. Para rutas protegidas enviar `Authorization: Bearer <JWT>`. Swagger: `http://localhost:8080/swagger-ui/index.html`.

## Autenticación

| Método | Endpoint | Acceso | Propósito |
|---|---|---|---|
| POST | `/v1/auth/registro` | Público | Registrar cliente. |
| POST | `/v1/auth/login` | Público | Iniciar sesión y obtener JWT. |
| GET | `/v1/auth/me` | Autenticado | Consultar la sesión actual. |
| POST | `/v1/auth/refresh` | JWT vigente | Renovar el JWT durante una sesión todavía válida. |

## Catálogo

| Método | Endpoint | Acceso | Propósito |
|---|---|---|---|
| GET | `/v2/productos` | Público | Listar productos (incluye código, precio, stock y umbral crítico). |
| GET | `/v2/productos/{id}` | Público | Consultar detalle. |
| POST | `/v2/productos` | ADMIN | Crear producto con código único, precio, stock y umbral crítico opcional. |
| PUT | `/v2/productos/{id}` | ADMIN | Actualizar producto y sus datos de inventario. |
| DELETE | `/v2/productos/{id}` | ADMIN | Eliminar producto. |
| GET | `/v1/categorias` | Público / CLIENTE / ADMIN | Listar categorías. |
| POST/PUT/DELETE | `/v1/categorias[/{id}]` | ADMIN | Mantener categorías. |

## Usuarios y órdenes

| Método | Endpoint | Acceso | Propósito |
|---|---|---|---|
| GET | `/v1/usuarios` | ADMIN | Listar usuarios. |
| POST | `/v1/usuarios` | ADMIN | Crear usuario con RUN, datos, dirección y rol. |
| PATCH | `/v1/usuarios/{id}/rol` | ADMIN | Cambiar rol. |
| DELETE | `/v1/usuarios/{id}` | ADMIN | Eliminar usuario si no tiene boletas asociadas. |
| POST | `/v1/boletas` | CLIENTE / ADMIN | Crear compra, verificar stock y descontarlo si se aprueba el pago simulado. |
| GET | `/v1/boletas` | ADMIN / VENDEDOR | Listar órdenes. |
| PATCH | `/v1/boletas/{id}/estado` | ADMIN | Actualizar estado de orden. |

## Campos de producto

`codigo` es obligatorio y debe contener al menos tres caracteres. `stockCritico` es opcional; cuando se informa debe ser un entero mayor o igual que cero. La interfaz marca un producto cuando `stock <= stockCritico`.

## IVA y totales

Los precios de producto son montos finales con IVA incluido. La API mantiene el total bruto de la boleta y devuelve `neto`, `iva` y `total` en el resumen. Para el monto expresado en pesos chilenos se redondea el neto al peso y el IVA es la diferencia para que la suma sea exacta. Ejemplo: total `$2.000`, neto `$1.681`, IVA `$319`.
