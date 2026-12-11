# Documento de cobertura del testing — HuertoHogar EFT

**Asignatura:** DSY1104 · Desarrollo Fullstack II  
**Proyecto:** HuertoHogar · Evaluación Final Transversal  
**Versión:** 1.0  
**Estado:** pruebas definidas; ejecución completa pendiente en el equipo de entrega.

## 1. Propósito y alcance

Este documento describe las pruebas unitarias del frontend y las pruebas de validación del backend. La pauta solicita pruebas Jasmine/Karma que comprueben renderizado normal y condicional, props, estado y eventos, además de evidencia del proceso de testeo.

El frontend contiene **45 casos Jasmine/Karma** en once archivos. El backend contiene **4 pruebas JUnit** sobre reglas de validación de DTO y RUN. Las pruebas están escritas; no se declara que Karma/JUnit se hayan ejecutado en este entorno de preparación.

## 2. Herramientas y ejecución

- Frontend: React 18, Vite, Bootstrap 5 y React Router.
- Pruebas frontend: Jasmine 5, Karma 6, Webpack, Babel y React Testing Library.
- Cobertura: `karma-coverage` y `babel-plugin-istanbul`.
- Backend: Spring Boot 3.4.4, JUnit 5 y Spring Validator.

Desde `frontend/`:

```powershell
npm install
npm test
npm run test:coverage
```

El reporte HTML se genera en `frontend/coverage/html/index.html` y el LCOV en `frontend/coverage/lcov.info`.

Desde `backend/`:

```powershell
.\mvnw.cmd test
```

En Linux/macOS:

```bash
./mvnw test
```

Requisitos: Node.js 20 o superior, JDK 21, Chrome instalado para Karma/ChromeHeadless y conexión a Internet en la primera instalación de dependencias.

## 3. Matriz de pruebas frontend (45 casos)

| Archivo | Casos | Alcance verificado |
|---|---:|---|
| `ProductCard.spec.jsx` | 2 | Renderizado de nombre, precio, enlace de detalle y callback de agregar al carrito. |
| `Catalog.spec.jsx` | 3 | Renderizado de catálogo, filtro de categoría, búsqueda y mensaje sin resultados. |
| `Cart.spec.jsx` | 4 | Carrito vacío, subtotales, desglose IVA incluido, cantidades y eliminación mediante callbacks. |
| `Contact.spec.jsx` | 2 | Formulario inválido, mensajes en DOM y envío válido con mock. |
| `Storage.spec.jsx` | 3 | Recuperación de localStorage, inmutabilidad, cambio de cantidad y total. |
| `Database.spec.jsx` | 6 | Crear, actualizar, eliminar, slug, precio con descuento y pedido rechazado. |
| `NewViews.spec.jsx` | 6 | Categorías, ofertas, checkout inválido, checkout aprobado, pago rechazado y resumen. |
| `Admin.spec.jsx` | 2 | CRUD de producto mediante mock y visualización del dashboard. |
| `Stock.spec.jsx` | 6 | Límite de 20 unidades, stock disponible, checkout inválido y descuento solo al aprobar. |
| `Tax.spec.jsx` | 3 | Separación neto/IVA, suma exacta y ausencia de importes negativos. |
| `Validation.spec.jsx` | 8 | Nombre, RUN módulo 11, dominios de correo, registro, producto, checkout, alta de usuario y login/contacto. |
| **Total** | **45** | **Pruebas definidas en el código fuente.** |

## 4. Pruebas backend (4 casos JUnit)

| Método | Comprobación |
|---|---|
| `productNameCanContainNumbersAndPunctuation` | Nombre válido con números, precio gratuito/decimal y DTO incompleto rechazado. |
| `stockMustBeZeroOrGreaterAndInteger` | Stock negativo rechazado y stock entero aceptado. |
| `registrationRequiresValidRunAndCompleteCustomerDetails` | RUN, datos requeridos y validación módulo 11. |
| `cartQuantityCannotExceedTwenty` | Cantidad 20 aceptada y 21 rechazada por Bean Validation. |

## 5. Pruebas de IVA incluido

Los precios del catálogo son precios finales con IVA del 19% incluido. Se usa:

- `neto = redondear(total / 1,19)` al peso más cercano.
- `iva = total - neto`.
- `neto + iva = total` siempre.

Caso de referencia: precio final **$2.000**, neto **$1.681**, IVA **$319**, total **$2.000**. El impuesto no se suma nuevamente al precio publicado. Los casos de IVA están implementados en `Tax.spec.jsx` y el componente de carrito comprueba el desglose.

## 6. Mocks, DOM y eventos

Las pruebas de componentes utilizan `render`, `screen` y `fireEvent` de React Testing Library para observar el DOM y simular interacciones. Las funciones de los componentes superiores se aíslan mediante `jasmine.createSpy`, para comprobar eventos sin ejecutar compras reales ni alterar el backend.

## 7. Resultado de ejecución y cobertura

**No se informa un porcentaje de cobertura ni un resultado de Karma/JUnit como aprobado**, porque en el entorno de preparación no estaban instaladas las dependencias npm ni el entorno Maven completo. Antes de entregar, ejecutar las instrucciones de la sección 2 y completar esta tabla con resultados reales.

| Indicador | Resultado |
|---|---|
| Casos Jasmine/Karma escritos | 45 |
| Casos Jasmine/Karma ejecutados | Pendiente de ejecutar |
| Casos aprobados / fallidos | Pendiente de ejecutar |
| Statements | Pendiente de medir |
| Branches | Pendiente de medir |
| Functions | Pendiente de medir |
| Lines | Pendiente de medir |
| Pruebas JUnit ejecutadas | Pendiente de ejecutar |

## 8. Proceso recomendado antes de la defensa

1. Instalar dependencias desde `frontend/` con `npm install`.
2. Ejecutar `npm test` y guardar la salida completa de Karma.
3. Ejecutar `npm run test:coverage` y revisar `coverage/html/index.html`.
4. Entrar a `backend/` y ejecutar en PowerShell: `.\mvnw.cmd test`.
5. Registrar fecha, versiones de Node/JDK/Chrome, casos ejecutados y porcentajes reales. No reemplazar valores pendientes por estimaciones.
6. Capturar las pantallas del reporte real y anexarlas al documento final.

## 9. Evidencia sugerida para presentación

Mostrar el filtro React, las props de `ProductCard`, el estado del checkout, spies de Jasmine, una simulación de clic, la salida real de Karma, reporte de cobertura, vista móvil/escritorio y una llamada REST desde frontend hacia la API.
