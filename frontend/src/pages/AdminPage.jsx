import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products.js';
import { KEYS, loadCollection, saveCollection, createRecord, updateRecord, deleteRecord, slug } from '../data/database.js';
import { apiRequest } from '../utils/api.js';
import { validateProduct, validateAdminUser, validName } from '../utils/validation.js';
import { regiones, comunas } from '../data/zones.js';

const emptyProduct = { code: '', name: '', category: 'frutas', price: '', stock: 10, criticalStock: 5, image: '', description: '', discount: 0 };
const money = value => formatPrice(Number(value) || 0);

export default function AdminPage({ products, categories, orders, onSaveProducts, onSaveCategories, onEditOrder, role = 'ADMIN' }) {
  const isAdmin = role === 'ADMIN';
  const [tab, setTab] = useState(isAdmin ? 'dashboard' : 'products');
  const [form, setForm] = useState(emptyProduct);
  const [editId, setEditId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [categoryName, setCategoryName] = useState('');
  const [editCategory, setEditCategory] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [users, setUsers] = useState(() => loadCollection(KEYS.users));
  const [newUser, setNewUser] = useState({ rut: '', name: '', lastName: '', email: '', birthDate: '', password: '', confirm: '', street: '', regionId: '', communeId: '', role: 'CLIENTE' });
  const [newUserErrors, setNewUserErrors] = useState({});
  const availableCommunes = comunas.filter(item => String(item.id_region) === String(newUser.regionId));
  const [openOrder, setOpenOrder] = useState(null);
  const paid = orders.filter(o => ['pagado','PAGADA'].includes(o.status));
  const revenue = paid.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const nav = isAdmin
    ? [['dashboard','Dashboard'], ['orders','Órdenes'], ['products','Productos'], ['categories','Categorías'], ['users','Usuarios'], ['reports','Reportes']]
    : [['products','Productos'], ['orders','Órdenes']];

  useEffect(() => {
    if (!isAdmin) return;
    apiRequest('/v1/usuarios').then(rows => {
      const mapped = rows.map(u => ({ id: u.id, name: [u.nombre, u.apellidos].filter(Boolean).join(' '), rut: u.rut || '', email: u.email, role: u.rol }));
      setUsers(mapped); saveCollection(KEYS.users, mapped);
    }).catch(error => setFeedback(error.message));
  }, [isAdmin]);

  async function saveProduct(event) {
    event.preventDefault();
    const errors = validateProduct(form);
    setFormErrors(errors);
    if (Object.keys(errors).length) { setFeedback('Corrige los campos marcados antes de guardar.'); return; }
    const record = { ...form, code: form.code.trim(), name: form.name.trim(), price: Number(form.price), stock: Number(form.stock), criticalStock: String(form.criticalStock).trim() === '' ? null : Number(form.criticalStock), discount: Number(form.discount), image: form.image.trim(), description: form.description.trim() };
    try {
      const next = editId === null ? createRecord(products, record) : updateRecord(products, editId, record);
      await onSaveProducts(next);
      setForm(emptyProduct); setEditId(null); setFormErrors({}); setFeedback('Producto guardado en la base de datos.');
    } catch (error) { setFeedback(error.message); }
  }
  async function saveCategory(event) {
    event.preventDefault();
    if (!validName(categoryName) || categoryName.trim().length < 2) { setFeedback('La categoría solo puede contener letras y espacios.'); return; }
    const id = slug(categoryName);
    if (!editCategory && categories.some(c => c.id === id)) { setFeedback('La categoría ya existe.'); return; }
    const next = editCategory
      ? updateRecord(categories, editCategory, { name: categoryName.trim() })
      : createRecord(categories, { id, name: categoryName.trim() });
    try { await onSaveCategories(next); setCategoryName(''); setEditCategory(null); setFeedback('Categoría guardada.'); }
    catch (error) { setFeedback(error.message); }
  }
  async function removeCategory(id) {
    if (products.some(p => p.category === id)) { setFeedback('Primero mueve o elimina los productos de esa categoría.'); return; }
    try { await onSaveCategories(deleteRecord(categories, id)); setFeedback('Categoría eliminada.'); }
    catch (error) { setFeedback(error.message); }
  }
  async function changeRole(id, roleValue) {
    try {
      await apiRequest(`/v1/usuarios/${id}/rol`, { method: 'PATCH', body: JSON.stringify({ rol: roleValue }) });
      const next = users.map(u => u.id === id ? { ...u, role: roleValue } : u); setUsers(next); saveCollection(KEYS.users, next); setFeedback('Rol actualizado.');
    } catch (error) { setFeedback(error.message); }
  }
  async function removeUser(id) {
    try { await apiRequest(`/v1/usuarios/${id}`, { method: 'DELETE' }); const next = users.filter(u => u.id !== id); setUsers(next); saveCollection(KEYS.users, next); setFeedback('Usuario eliminado.'); }
    catch (error) { setFeedback(error.message); }
  }
  async function createUser(event) {
    event.preventDefault();
    const regionName = regiones.find(item => String(item.id) === String(newUser.regionId))?.nombre || '';
    const communeName = comunas.find(item => String(item.id) === String(newUser.communeId))?.nombre || '';
    const errors = validateAdminUser({ rut:newUser.rut, name:newUser.name, lastName:newUser.lastName, email:newUser.email, password:newUser.password, confirm:newUser.confirm, street:newUser.street, region:newUser.regionId, city:newUser.communeId, role:newUser.role });
    setNewUserErrors(errors);
    if (Object.keys(errors).length) { setFeedback('Corrige los datos del usuario antes de guardar.'); return; }
    try {
      const saved = await apiRequest('/v1/usuarios', { method:'POST', body:JSON.stringify({
        rut:newUser.rut.trim().toUpperCase(), nombre:newUser.name.trim(), apellidos:newUser.lastName.trim(),
        email:newUser.email.trim().toLowerCase(), fechaNacimiento:newUser.birthDate || null, password:newUser.password,
        direccion:newUser.street.trim(), region:regionName, comuna:communeName, rol:newUser.role
      }) });
      const mapped = { id:saved.id, name:[saved.nombre,saved.apellidos].filter(Boolean).join(' '), rut:saved.rut || '', email:saved.email, role:saved.rol };
      const next = [...users, mapped]; setUsers(next); saveCollection(KEYS.users,next);
      setNewUser({ rut:'',name:'',lastName:'',email:'',birthDate:'',password:'',confirm:'',street:'',regionId:'',communeId:'',role:'CLIENTE' });
      setNewUserErrors({}); setFeedback('Usuario creado en MySQL.');
    } catch (error) { setFeedback(error.message); }
  }
  async function changeOrderStatus(id, status) {
    try { await onEditOrder(id, status); setFeedback('Estado de la boleta actualizado.'); }
    catch (error) { setFeedback(error.message); }
  }

  return <div className="container-fluid container-xl py-5"><h1>{isAdmin ? 'Administración de HuertoHogar' : 'Panel de vendedor'}</h1>
    <p className="text-muted">{isAdmin ? 'Gestión general de la tienda.' : 'Acceso de consulta: productos y órdenes.'}</p>
    <div className="row g-4"><aside className="col-lg-3"><nav aria-label="Menú del panel" className="list-group">{nav.map(([id,name]) => <button type="button" key={id} className={`list-group-item list-group-item-action ${tab === id ? 'active' : ''}`} onClick={() => { setTab(id); setFeedback(''); }}>{name}</button>)}<Link to="/productos" className="list-group-item list-group-item-action">← Volver a tienda</Link></nav></aside>
      <section className="col-lg-9"><div role="status" className="alert alert-info py-2">{feedback || (isAdmin ? 'Los cambios se guardan en MySQL mediante la API REST.' : 'El vendedor solo puede consultar productos y órdenes.')}</div>
        {tab === 'dashboard' && isAdmin && <><h2 className="h4">Dashboard</h2><div className="row g-3 mb-4">{[['Boletas',orders.length],['Productos',products.length],['Usuarios',users.length],['Categorías',categories.length]].map(([label,value]) => <div key={label} className="col-6 col-xl-3"><div className="card p-3 h-100"><small>{label}</small><strong className="fs-2 text-success">{value}</strong></div></div>)}</div><h3 className="h5">Total de boletas pagadas: {money(revenue)}</h3></>}
        {tab === 'products' && <><h2 className="h4">Productos</h2><div className="table-responsive"><table className="table"><thead><tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Oferta</th><th>Stock</th>{isAdmin && <th>Acciones</th>}</tr></thead><tbody>{products.map(p => <tr key={p.id}><td>{p.code}</td><td>{p.name}</td><td>{money(p.price)}</td><td>{p.discount || 0}%</td><td>{p.stock}{p.criticalStock != null && p.stock <= p.criticalStock ? <span className="badge text-bg-warning ms-2">Stock crítico</span> : null}</td>{isAdmin && <td><button className="btn btn-sm btn-outline-primary me-2" onClick={() => { setEditId(p.id); setForm({ code:p.code || '', name:p.name, category:p.category, price:p.price, stock:p.stock, criticalStock:p.criticalStock ?? '', image:p.image || '', description:p.description || '', discount:p.discount || 0 }); setFormErrors({}); }}>Editar</button><button className="btn btn-sm btn-outline-danger" onClick={() => onSaveProducts(products.filter(row => row.id !== p.id)).catch(error => setFeedback(error.message))}>Eliminar</button></td>}</tr>)}</tbody></table></div>
          {isAdmin && <><h3 className="h5 mt-4">{editId === null ? 'Nuevo producto' : 'Editar producto'}</h3><form onSubmit={saveProduct} className="form-panel" noValidate>
            <label className="form-label" htmlFor="p-code">Código de producto (mínimo 3 caracteres)</label><input id="p-code" required minLength="3" className={`form-control ${formErrors.code ? 'is-invalid' : ''}`} value={form.code} onChange={e => setForm({...form,code:e.target.value})} /><div className="invalid-feedback">{formErrors.code}</div>
            <label className="form-label" htmlFor="p-name">Nombre</label><input id="p-name" maxLength="100" required className={`form-control ${formErrors.name ? 'is-invalid' : ''}`} value={form.name} onChange={e => setForm({...form,name:e.target.value})} /><div className="invalid-feedback">{formErrors.name}</div>
            <label className="form-label mt-2" htmlFor="p-price">Precio ($CLP, IVA incluido)</label><input id="p-price" type="number" min="0" step="0.01" className={`form-control ${formErrors.price ? 'is-invalid' : ''}`} value={form.price} onChange={e => setForm({...form,price:e.target.value})} /><div className="invalid-feedback">{formErrors.price}</div>
            <label className="form-label mt-2" htmlFor="p-cat">Categoría</label><select id="p-cat" className={`form-select ${formErrors.category ? 'is-invalid' : ''}`} value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select><div className="invalid-feedback">{formErrors.category}</div>
            <label className="form-label mt-2" htmlFor="p-stock">Stock disponible</label><input id="p-stock" type="number" min="0" step="1" className={`form-control ${formErrors.stock ? 'is-invalid' : ''}`} value={form.stock} onChange={e => setForm({...form,stock:e.target.value})} /><div className="invalid-feedback">{formErrors.stock}</div>
            <label className="form-label mt-2" htmlFor="p-critical">Stock crítico (opcional)</label><input id="p-critical" type="number" min="0" step="1" className={`form-control ${formErrors.criticalStock ? 'is-invalid' : ''}`} value={form.criticalStock} onChange={e => setForm({...form,criticalStock:e.target.value})} /><div className="invalid-feedback">{formErrors.criticalStock}</div>
            <label className="form-label mt-2" htmlFor="p-discount">Descuento (%)</label><input id="p-discount" type="number" min="0" max="90" step="1" className={`form-control ${formErrors.discount ? 'is-invalid' : ''}`} value={form.discount} onChange={e => setForm({...form,discount:e.target.value})} /><div className="invalid-feedback">{formErrors.discount}</div>
            <label className="form-label mt-2" htmlFor="p-image">URL imagen (opcional)</label><input id="p-image" maxLength="500" className={`form-control ${formErrors.image ? 'is-invalid' : ''}`} value={form.image} onChange={e => setForm({...form,image:e.target.value})} /><div className="invalid-feedback">{formErrors.image}</div>
            <label className="form-label mt-2" htmlFor="p-desc">Descripción (opcional, máximo 500 caracteres)</label><textarea id="p-desc" maxLength="500" className={`form-control ${formErrors.description ? 'is-invalid' : ''}`} rows="2" value={form.description} onChange={e => setForm({...form,description:e.target.value})}/><div className="invalid-feedback">{formErrors.description}</div>
            <button className="btn btn-success">Guardar producto</button>{editId !== null && <button type="button" className="btn btn-outline-secondary ms-2" onClick={() => {setEditId(null);setForm(emptyProduct);setFormErrors({});}}>Cancelar</button>}
          </form><h3 className="h5 mt-4">Productos con stock crítico</h3><ul>{products.filter(p => p.criticalStock != null && p.stock <= p.criticalStock).map(p => <li key={p.id}>{p.name} — {p.stock} unidades (umbral: {p.criticalStock})</li>)}</ul></>}</>}
        {tab === 'categories' && isAdmin && <><h2 className="h4">Categorías · CRUD</h2><ul className="list-group mb-3">{categories.map(c => <li className="list-group-item d-flex justify-content-between align-items-center gap-2" key={c.id}><span>{c.name} ({products.filter(p => p.category === c.id).length} productos)</span><div><button className="btn btn-sm btn-outline-primary me-2" onClick={() => {setEditCategory(c.id);setCategoryName(c.name);}}>Editar</button><button className="btn btn-sm btn-outline-danger" onClick={() => removeCategory(c.id)}>Eliminar</button></div></li>)}</ul><form onSubmit={saveCategory} className="d-flex flex-wrap gap-2"><label className="visually-hidden" htmlFor="new-cat">Nombre categoría</label><input className="form-control w-auto" id="new-cat" placeholder="Nombre categoría" value={categoryName} onChange={e => setCategoryName(e.target.value)} /><button className="btn btn-success">{editCategory ? 'Actualizar categoría' : 'Agregar categoría'}</button></form></>}
        {tab === 'orders' && <><h2 className="h4">Órdenes y boletas</h2>{orders.length ? <div className="table-responsive"><table className="table"><thead><tr><th>Boleta</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Detalle</th></tr></thead><tbody>{orders.map(o => <React.Fragment key={o.id}><tr><td>{o.number}</td><td>{o.customer?.email || o.customer?.name || o.emailCliente}</td><td>{money(o.total)}</td><td>{isAdmin ? <select aria-label={`Estado ${o.number}`} className="form-select form-select-sm" value={String(o.status).toLowerCase()} onChange={e => changeOrderStatus(o.id, e.target.value)}><option value="pagado">Pagada</option><option value="rechazado">Rechazada</option><option value="preparando">Preparando</option><option value="entregado">Entregada</option></select> : String(o.status).toUpperCase()}</td><td><button className="btn btn-outline-primary btn-sm" onClick={() => setOpenOrder(openOrder === o.id ? null : o.id)}>Ver detalle</button></td></tr>{openOrder === o.id && <tr><td colSpan="5"><strong>Detalle de {o.number}</strong><ul>{o.items?.map((p,i) => <li key={`${p.id}-${i}`}>{p.name} × {p.quantity}: {money(p.price * p.quantity)}</li>)}</ul><p>{o.customer?.name} {o.customer?.lastName} — {o.customer?.street}, {o.customer?.city}</p></td></tr>}</React.Fragment>)}</tbody></table></div> : <p>Sin boletas registradas.</p>}</>}
        {tab === 'users' && isAdmin && <>
          <h2 className="h4">Usuarios y roles</h2>
          <h3 className="h5 mt-3">Crear usuario</h3>
          <form className="form-panel mb-4" onSubmit={createUser} noValidate>
            <div className="row g-3">
              <div className="col-md-6"><label className="form-label" htmlFor="user-rut">RUN (sin puntos ni guion)</label><input id="user-rut" className={`form-control ${newUserErrors.rut ? 'is-invalid' : ''}`} maxLength="9" autoComplete="off" value={newUser.rut} onChange={e => setNewUser({...newUser,rut:e.target.value})}/><div className="invalid-feedback">{newUserErrors.rut}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-birth">Fecha de nacimiento (opcional)</label><input id="user-birth" type="date" className="form-control" value={newUser.birthDate} onChange={e => setNewUser({...newUser,birthDate:e.target.value})}/></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-name">Nombre</label><input id="user-name" autoComplete="given-name" maxLength="50" className={`form-control ${newUserErrors.name ? 'is-invalid' : ''}`} value={newUser.name} onChange={e => setNewUser({...newUser,name:e.target.value})}/><div className="invalid-feedback">{newUserErrors.name}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-lastname">Apellidos</label><input id="user-lastname" autoComplete="family-name" maxLength="100" className={`form-control ${newUserErrors.lastName ? 'is-invalid' : ''}`} value={newUser.lastName} onChange={e => setNewUser({...newUser,lastName:e.target.value})}/><div className="invalid-feedback">{newUserErrors.lastName}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-email">Correo</label><input id="user-email" type="email" autoComplete="email" maxLength="100" className={`form-control ${newUserErrors.email ? 'is-invalid' : ''}`} value={newUser.email} onChange={e => setNewUser({...newUser,email:e.target.value})}/><div className="invalid-feedback">{newUserErrors.email}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-role">Tipo de usuario</label><select id="user-role" className="form-select" value={newUser.role} onChange={e => setNewUser({...newUser,role:e.target.value})}><option value="CLIENTE">Cliente</option><option value="VENDEDOR">Vendedor</option><option value="ADMIN">Administrador</option></select></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-password">Contraseña (4 a 10 caracteres)</label><input id="user-password" type="password" autoComplete="new-password" maxLength="10" className={`form-control ${newUserErrors.password ? 'is-invalid' : ''}`} value={newUser.password} onChange={e => setNewUser({...newUser,password:e.target.value})}/><div className="invalid-feedback">{newUserErrors.password}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-confirm">Confirmar contraseña</label><input id="user-confirm" type="password" autoComplete="new-password" maxLength="10" className={`form-control ${newUserErrors.confirm ? 'is-invalid' : ''}`} value={newUser.confirm} onChange={e => setNewUser({...newUser,confirm:e.target.value})}/><div className="invalid-feedback">{newUserErrors.confirm}</div></div>
              <div className="col-md-12"><label className="form-label" htmlFor="user-address">Dirección (máximo 300 caracteres)</label><input id="user-address" autoComplete="street-address" maxLength="300" className={`form-control ${newUserErrors.street ? 'is-invalid' : ''}`} value={newUser.street} onChange={e => setNewUser({...newUser,street:e.target.value})}/><div className="invalid-feedback">{newUserErrors.street}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-region">Región</label><select id="user-region" autoComplete="address-level1" className={`form-select ${newUserErrors.region ? 'is-invalid' : ''}`} value={newUser.regionId} onChange={e => setNewUser({...newUser,regionId:e.target.value,communeId:''})}><option value="">Selecciona una región</option>{regiones.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}</select><div className="invalid-feedback">{newUserErrors.region}</div></div>
              <div className="col-md-6"><label className="form-label" htmlFor="user-commune">Comuna</label><select id="user-commune" autoComplete="address-level2" disabled={!newUser.regionId} className={`form-select ${newUserErrors.city ? 'is-invalid' : ''}`} value={newUser.communeId} onChange={e => setNewUser({...newUser,communeId:e.target.value})}><option value="">Selecciona una comuna</option>{availableCommunes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select><div className="invalid-feedback">{newUserErrors.city}</div></div>
            </div>
            <button className="btn btn-success mt-3" type="submit">Crear usuario</button>
          </form>
          <h3 className="h5">Usuarios registrados</h3>
          {users.length ? <div className="table-responsive"><table className="table"><thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acción</th></tr></thead><tbody>{users.map(u => <tr key={u.id}><td>{u.rut || '—'}</td><td>{u.name}</td><td>{u.email}</td><td><select className="form-select form-select-sm" aria-label={`Rol de ${u.email}`} value={u.role} onChange={e => changeRole(u.id,e.target.value)}><option value="CLIENTE">Cliente</option><option value="VENDEDOR">Vendedor</option><option value="ADMIN">Administrador</option></select></td><td><button className="btn btn-sm btn-outline-danger" onClick={() => removeUser(u.id)}>Eliminar</button></td></tr>)}</tbody></table></div> : <p>No hay usuarios.</p>}
        </>}
        {tab === 'reports' && isAdmin && <><h2 className="h4">Reportes de venta</h2><p>Boletas totales: <strong>{orders.length}</strong> · Pagadas: <strong>{paid.length}</strong> · Rechazadas: <strong>{orders.filter(o => String(o.status).toLowerCase().includes('rechaz')).length}</strong></p><p>Ventas pagadas: <strong>{money(revenue)}</strong></p><p>Productos críticos: <strong>{products.filter(p => p.criticalStock != null && p.stock <= p.criticalStock).length}</strong></p></>}
      </section></div>
  </div>;
}
