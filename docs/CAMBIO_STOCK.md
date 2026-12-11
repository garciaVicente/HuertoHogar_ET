# Control de inventario – HuertoHogar

- No permite agregar al carrito más que el stock disponible.
- El botón `+` queda limitado por el stock actual y muestra aviso.
- Antes de confirmar checkout se valida el stock nuevamente.
- Solo el pago **aprobado** descuenta unidades; el rechazo conserva el stock.
- La lista y el detalle muestran existencias; producto sin stock queda agotado.
- Se agregaron 5 pruebas nuevas (`tests/Stock.spec.jsx`).

## Ejecutar
```bash
npm install
npm test
npm run dev
```

Si ya había productos en el carrito desde una versión anterior, la validación de checkout rechazará los excesos. Elimina o reduce esas cantidades en el carrito antes de comprar.

**Alcance:** control local con persistencia del proyecto de demostración. Para varios compradores simultáneos haría falta validar y reservar inventario en una transacción de backend, no confiar solo en el estado React/localStorage.
