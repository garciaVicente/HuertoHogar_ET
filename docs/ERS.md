# ERS HuertoHogar — Versión 4.0

Documento actualizado para la Evaluación Final Transversal. La versión editable completa está en `ERS.docx`.

## Alcance
Frontend React/Vite + Bootstrap, backend Spring Boot, MySQL, API REST versionada, Swagger, JWT y control de acceso por roles.

## Roles
- ADMIN: acceso total.
- VENDEDOR: solo consulta productos, detalle de productos, boletas y detalle de boletas.
- CLIENTE: tienda, carrito y checkout.

## Validaciones
- Registro: RUN chileno sin puntos ni guion, verificado con módulo 11; nombre y apellidos con sus máximos; correo de dominio permitido; contraseña de 4 a 10 caracteres; dirección de máximo 300 caracteres.
- Contacto: nombre requerido, correo opcional con formato/dominio permitido y comentario requerido de máximo 500 caracteres.
- Productos: código requerido de al menos 3 caracteres y único, nombre requerido (máximo 100; admite letras y números), descripción opcional (máximo 500), precio >= 0 con hasta dos decimales, stock entero >= 0, umbral de stock crítico opcional e igual o mayor que 0, descuento entero de 0 a 90, imagen opcional y categoría requerida.
- Regiones y comunas: selector de comunas dependiente de la región elegida.
- Carrito: máximo 20 unidades por producto y no más que el stock.
- Compra: backend vuelve a validar stock con transacción y bloqueo de fila. El pago rechazado no descuenta inventario.

## IVA
Los precios del catálogo son valores finales con 19% incluido. Carrito, checkout y confirmación muestran neto e IVA sin agregar impuesto adicional. Para `$2.000`, el desglose al peso es neto `$1.681`, IVA `$319`, total `$2.000`.

## Sesión y roles
JWT firmado y verificado por Spring Security. Al restaurar una sesión con token vigente se solicita `POST /api/v1/auth/refresh`; al expirar, se solicita iniciar sesión. ADMIN gestiona, VENDEDOR consulta productos/órdenes y CLIENTE compra.

## Contenido y navegación
La vista Nosotros incorpora un video educativo embebido y una alternativa para abrirlo externamente. Las vistas de catálogo, detalle, carrito, checkout, categorías, ofertas, blog y paneles están implementadas con React Router.

## Modelo
USUARIO, BOLETA, DETALLE_BOLETA, PRODUCTO y CATEGORIA, con relaciones uno a muchos según el diagrama incluido en `figuras/modelo_datos.png`.
