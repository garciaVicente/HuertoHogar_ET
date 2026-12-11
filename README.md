# HuertoHogar - Evaluación Final Transversal

Tienda online con **React + Vite + Bootstrap** y **Spring Boot + MySQL + Spring Security + JWT**.

## Estructura

- `frontend/`: aplicación React, pruebas Jasmine/Karma y configuración Vite.
- `backend/`: API REST Spring Boot, esquema MySQL, Docker Compose y Maven Wrapper.
- `docs/`: ERS, manual, cobertura, documentación API e integración.

## Requisitos de la máquina

- Node.js 20 o superior (recomendado Node 22 LTS) y npm.
- Java JDK 21.
- Docker Desktop con Docker Compose.
- Conexión a Internet en el primer arranque para descargar Maven, dependencias Maven/npm y la imagen MySQL. **No es necesario instalar Maven globalmente.**

## Arranque desde cero - Windows PowerShell

1. Iniciar MySQL:

```powershell
cd backend
docker compose up -d
docker compose ps
```

Espera a que `huertohogar-mysql` aparezca como `healthy` antes de iniciar Spring Boot. El contenedor puede tardar unos segundos en quedar listo.

2. En otra terminal, iniciar Spring Boot (el wrapper descarga Maven 3.9.9 si todavía no está instalado en el PC):

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

3. En otra terminal, instalar e iniciar React:

```powershell
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`. La API queda en `http://localhost:8080/api`; Vite reenvía `/api` a Spring Boot. Swagger: `http://localhost:8080/swagger-ui/index.html`.

## Base de datos por defecto

Docker Compose crea MySQL 8 en `localhost:3307`, base `huertohogar`, usuario `huerto` y contraseña `huerto123`. Las tablas se crean desde `backend/src/main/resources/schema.sql`; `DataInitializer` agrega tres categorías, seis productos y cuentas iniciales solo cuando las tablas correspondientes están vacías. No ejecutar `docker compose down -v` salvo que se quiera borrar la base completa.

`application.properties` contiene los valores locales por defecto. Se pueden sobreescribir con `DB_URL`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET`; no son obligatorios para el arranque estándar. El archivo `backend/.env.example` documenta esos valores, pero Spring Boot no carga `.env` automáticamente: define las variables en el entorno del proceso antes de ejecutar el Wrapper. En el frontend, `VITE_API_URL` es opcional; déjala vacía para usar el proxy de Vite o asígnale `http://localhost:8080` para llamar directamente al backend. Los paquetes directos del frontend están declarados con versiones fijadas en `package.json`; `npm install` requiere conexión al registro npm en la primera instalación. El secreto JWT por defecto es exclusivamente para desarrollo académico.

## Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@huertohogar.cl` | `Admin123!` |
| Vendedor | `vendedor@huertohogar.cl` | `Vende123!` |
| Cliente | Registrar desde la página | Definida durante el registro |

Las cuentas internas `@huertohogar.cl` se reservan para ADMIN/VENDEDOR; los registros de clientes aceptan `@duoc.cl`, `@profesor.duoc.cl` y `@gmail.com`.

## Validaciones principales

- Registro: RUN chileno sin puntos ni guion (7-9 caracteres, módulo 11), nombre (máx. 50), apellidos (máx. 100), correo permitido (máx. 100), contraseña (4-10), dirección (máx. 300) y selección de región/comuna. Fecha de nacimiento opcional.
- Contacto: nombre obligatorio (máx. 100), comentario obligatorio (máx. 500) y correo opcional con dominio permitido.
- Productos: código requerido (mínimo 3 caracteres), nombre obligatorio (máx. 100; admite letras y números), descripción opcional (máx. 500), precio numérico mayor o igual a cero con hasta dos decimales, stock entero desde cero, umbral de stock crítico opcional (entero desde cero), descuento entero entre 0 y 90, URL de imagen opcional (máx. 500) y categoría obligatoria.
- Checkout: campos de cliente y dirección validados; comunas dependen de la región.
- Carrito: máximo 20 unidades por producto y nunca más que el stock real; el backend vuelve a validar el inventario en transacción antes de confirmar una compra pagada.

## IVA incluido

Los precios de catálogo son precios finales con IVA incluido. El carrito, checkout y confirmación de compra desglosan el total usando `neto = total / 1,19`, redondeando al peso más cercano, y `IVA = total - neto`, para que neto + IVA siempre coincida con el total. Ejemplo: total $2.000 -> neto $1.681, IVA $319, total $2.000. No se agrega un segundo 19% al precio.

## Pruebas

Frontend: desde `frontend/`, `npm test` (45 casos Jasmine/Karma + ChromeHeadless). Cobertura HTML: `frontend/coverage/html/index.html`. Backend: desde `backend/`, `./mvnw test` o `.\mvnw.cmd test` (4 pruebas JUnit). Completar resultados y porcentajes desde el PC de entrega; no se declaran ejecutados en este entorno.

Backend: `cd backend`, `./mvnw test` (Linux/macOS) o `.\mvnw.cmd test` (Windows).

## Funciones complementarias

- Panel de administración: CRUD de productos, categorías y usuarios; gestión de roles y órdenes.
- Los productos incluyen código único y umbral configurable de stock crítico.
- La vista Nosotros incorpora un video educativo relacionado con huertos urbanos.

## Roles y seguridad

- ADMIN: gestión total de catálogo, categorías, usuarios (crear, cambiar rol y eliminar), órdenes y reportes.
- VENDEDOR: consulta productos y órdenes; no modifica registros.
- CLIENTE: navegación, carrito y checkout.

Spring Security aplica permisos en backend; la interfaz también oculta rutas y acciones no permitidas. Los JWT se validan al llamar la API y se renuevan al recuperar la sesión si el token aún está vigente (POST `/api/v1/auth/refresh`). Si ya expiró, se solicita iniciar sesión de nuevo.

## Nota de verificación

Este paquete contiene el código y las pruebas automatizadas. En el entorno de preparación no están disponibles los paquetes npm ni Maven; por ello los comandos de compilación y las pruebas completas deben ejecutarse en la máquina de entrega con Internet. No se incluyen capturas reales de ejecución ni se declaran pruebas de integración con MySQL como ejecutadas.
