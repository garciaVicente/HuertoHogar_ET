# Backend HuertoHogar API

Java 21, Spring Boot 3.4.4, Spring Security, JWT, JDBC, MySQL 8 y Swagger/OpenAPI.

## Requisitos

- JDK 21.
- Docker Desktop + Docker Compose.
- Internet en el primer uso (Maven Wrapper y dependencias). No se requiere Maven global.

## Windows PowerShell

```powershell
docker compose up -d
docker compose ps
# Esperar hasta que huertohogar-mysql muestre healthy
.\mvnw.cmd spring-boot:run
```

## Linux/macOS

```bash
docker compose up -d
docker compose ps
# Esperar hasta que huertohogar-mysql muestre healthy
./mvnw spring-boot:run
```

MySQL: `localhost:3307`, base `huertohogar`, usuario `huerto`, contraseña `huerto123`. API: `http://localhost:8080/api`. Swagger: `http://localhost:8080/swagger-ui/index.html`.

## Configuración

Los valores de conexión y secreto JWT tienen valores por defecto locales en `src/main/resources/application.properties`; no se requiere configurar variables de entorno para el arranque normal. Se pueden definir `DB_URL`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET` en el entorno para sobreescribirlos. No se usa un archivo `.env` implícito para la JVM.

`schema.sql` crea las cinco tablas del modelo relacional: usuario, boleta, detalle_boleta, producto y categoria. `DataInitializer` carga datos de muestra al iniciar cuando corresponde.

## Comandos

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```
