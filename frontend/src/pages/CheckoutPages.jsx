import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { cartTotal, readJson, validateStock } from '../utils/storage.js';
import { formatPrice } from '../data/products.js';
import { validateCheckout } from '../utils/validation.js';
import { splitVatIncluded } from '../utils/tax.js';
import { regiones, comunas } from '../data/zones.js';

export function CheckoutPage({ cart, products = cart, user, onComplete }) {
  const navigate = useNavigate();
  const names = user?.name?.trim().split(/\s+/) ?? [];
  const [form, setForm] = useState(() => ({ street:user?.street || '',apartment:'',region:user?.region || '',city:user?.city || '',indications:'',delivery:'domicilio',
    ...(user ? readJson(`huerto_delivery_${user.id ?? user.email}`, {}) : {}),
    name: user?.firstName || names[0] || '', lastName: user?.lastName || names.slice(1).join(' '), email: user?.email || '' }));
  const [approved, setApproved] = useState(true);
  const [errors, setErrors] = useState({});
  const [stockError, setStockError] = useState('');
  const [busy, setBusy] = useState(false);
  const breakdown = splitVatIncluded(cartTotal(cart));
  async function submit(event) {
    event.preventDefault();
    const next = validateCheckout(form);
    setErrors(next);
    if (Object.keys(next).length) return;
    const currentError = validateStock(cart, products);
    if (currentError) { setStockError(currentError); return; }
    setStockError('');
    if (user) localStorage.setItem(`huerto_delivery_${user.id ?? user.email}`, JSON.stringify({ street:form.street, apartment:form.apartment, region:form.region, city:form.city, indications:form.indications, delivery:form.delivery }));
    setBusy(true);
    try {
      const order = { customer: form, items: cart, status: approved ? 'pagado' : 'rechazado' };
      const saved = await onComplete(order);
      navigate(`/compra/${saved.status === 'pagado' ? 'exito' : 'error'}/${saved.id}`);
    } catch (error) { setStockError(error.message || 'No se pudo confirmar la compra.'); }
    finally { setBusy(false); }
  }
  if (!cart.length) return <div className="container py-5"><h1>Finalizar compra</h1><p>Agrega productos antes de continuar.</p><Link to="/productos">Ir al catálogo</Link></div>;
  const field = (key, title, required = true) => {
    const limits = { name: 50, lastName: 100, email: 100, street: 300, apartment: 50 };
    const autocomplete = { name: 'given-name', lastName: 'family-name', email: 'email', street: 'street-address' };
    const types = { email: 'email' };
    return <div className="col-md-6" key={key}>
      <label className="form-label" htmlFor={`check-${key}`}>{title}{required ? ' *' : ''}</label>
      <input id={`check-${key}`} name={key} type={types[key] || 'text'} autoComplete={autocomplete[key] || 'off'} maxLength={limits[key]} required={required} className={`form-control ${errors[key] ? 'is-invalid' : ''}`} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
      <div className="invalid-feedback" role="alert">{errors[key]}</div>
    </div>;
  };
  return <div className="container py-5"><h1>Checkout · datos de entrega</h1><p className="text-muted">La compra se registra en el backend y el stock se valida nuevamente en la base de datos. El pago es una simulación académica.</p>
    <div className="row g-4"><div className="col-lg-7"><form className="form-panel" onSubmit={submit} noValidate>
      <h2 className="h5 mb-3">Información del cliente</h2><div className="row g-3">{field('name', 'Nombre')}{field('lastName','Apellidos')}{field('email','Correo electrónico')}</div>
      <h2 className="h5 mt-4 mb-3">Dirección de entrega</h2><div className="row g-3">{field('street','Calle y número')}{field('apartment','Departamento (opcional)',false)}
        <div className="col-md-6"><label className="form-label" htmlFor="check-region">Región *</label><select id="check-region" className={`form-select ${errors.region ? 'is-invalid' : ''}`} value={form.region} onChange={e => setForm({ ...form, region: e.target.value, city: '' })}><option value="">Selecciona una región</option>{regiones.map(region => <option key={region.id} value={region.nombre}>{region.nombre}</option>)}</select><div className="invalid-feedback" role="alert">{errors.region}</div></div>
        <div className="col-md-6"><label className="form-label" htmlFor="check-city">Comuna *</label><select id="check-city" className={`form-select ${errors.city ? 'is-invalid' : ''}`} value={form.city} disabled={!form.region} onChange={e => setForm({ ...form, city: e.target.value })}><option value="">Selecciona una comuna</option>{comunas.filter(commune => regiones.find(region => region.nombre === form.region)?.id === commune.id_region).map(commune => <option key={commune.id} value={commune.nombre}>{commune.nombre}</option>)}</select><div className="invalid-feedback" role="alert">{errors.city}</div></div>
        <div className="col-12"><label className="form-label" htmlFor="check-indications">Indicaciones (opcional)</label><textarea id="check-indications" className="form-control" rows="2" value={form.indications} onChange={e => setForm({ ...form, indications: e.target.value })} /></div>
        <div className="col-md-6"><label className="form-label" htmlFor="check-delivery">Entrega</label><select id="check-delivery" className="form-select" value={form.delivery} onChange={e => setForm({ ...form, delivery: e.target.value })}><option value="domicilio">Despacho a domicilio</option><option value="retiro">Retiro en tienda</option></select></div>
        <div className="col-md-6"><label className="form-label" htmlFor="check-payment">Resultado de pago simulado</label><select id="check-payment" className="form-select" value={approved ? 'ok' : 'error'} onChange={e => setApproved(e.target.value === 'ok')}><option value="ok">Pago aprobado (simulación)</option><option value="error">Pago rechazado (simulación)</option></select></div>
      </div>{stockError && <p className="alert alert-danger mt-3" role="alert">{stockError} <Link to="/carrito">Revisar carrito</Link></p>}<button type="submit" disabled={busy} className="btn btn-success mt-4">{busy ? 'Procesando compra…' : `Confirmar compra de ${formatPrice(cartTotal(cart))}`}</button>
    </form></div><div className="col-lg-5"><div className="card p-4"><h2 className="h5">Resumen</h2>{cart.map(item => <div key={item.id} className="d-flex justify-content-between border-bottom py-2"><span>{item.name} × {item.quantity}</span><span>{formatPrice(item.quantity * item.price)}</span></div>)}<div className="d-flex justify-content-between mt-3"><span>Valor neto</span><span>{formatPrice(breakdown.net)}</span></div><div className="d-flex justify-content-between"><span>IVA (19% incluido)</span><span>{formatPrice(breakdown.vat)}</span></div><strong className="text-success fs-4 mt-2">Total: {formatPrice(breakdown.total)}</strong></div></div></div>
  </div>;
}

export function OrderResultPage({ orders, approved }) {
  const { id } = useParams();
  const order = orders.find(o => String(o.id) === id);
  if (!order) return <div className="container py-5"><h1>Pedido no encontrado</h1><Link to="/productos">Ver catálogo</Link></div>;
  const success = approved && order.status !== 'rechazado';
  const breakdown = splitVatIncluded(order.total);
  return <div className="container py-5"><div className="form-panel mx-auto" style={{ maxWidth: 780 }}>
    <h1 className={success ? 'h3 text-success' : 'h3 text-danger'}>{success ? '✓ Compra realizada (simulación)' : '✕ No se pudo realizar el pago'}</h1>
    <p>Número de pedido: <strong>{order.number}</strong></p><p>Estado: <strong>{order.status}</strong></p>
    <h2 className="h5">Cliente y entrega</h2><p>{order.customer.name} {order.customer.lastName} · {order.customer.email}</p><p>{order.customer.street}{order.customer.apartment && `, Depto. ${order.customer.apartment}`}, {order.customer.city}, {order.customer.region}</p>
    <h2 className="h5 mt-4">Productos</h2><div className="table-responsive"><table className="table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr></thead><tbody>{order.items.map(item => <tr key={item.id}><td>{item.name}</td><td>{item.quantity}</td><td>{formatPrice(item.price * item.quantity)}</td></tr>)}</tbody></table></div>
    <div className="text-end mt-3"><p className="mb-1">Valor neto: {formatPrice(breakdown.net)}</p><p className="mb-1">IVA (19% incluido): {formatPrice(breakdown.vat)}</p><p className="h4 text-success">Total: {formatPrice(breakdown.total)}</p></div>
    <div className="d-flex gap-2 flex-wrap">{success ? <Link className="btn btn-success" to="/productos">Seguir comprando</Link> : <Link className="btn btn-success" to="/checkout">Volver a intentar el pago</Link>}<button type="button" className="btn btn-outline-secondary" onClick={() => window.print()}>Imprimir resumen</button></div>
    <p className="small text-muted mt-3">Documento de muestra. No equivale a boleta o comprobante tributario.</p>
  </div></div>;
}
