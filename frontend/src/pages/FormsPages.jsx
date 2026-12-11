import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validateContact, validateRegistration, validateLogin } from '../utils/validation.js';
import { registerUser, loginUser } from '../utils/auth.js';
import { regiones, comunas } from '../data/zones.js';

export function ContactPage({ onSend = () => {} }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateContact(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSend(form);
      setSent(true);
      setForm({ name: '', email: '', message: '' });
    }
  }
  return <div className="container py-5"><h1>Contacto</h1><p>¿Necesitas ayuda? Escríbenos.</p>
    {sent && <div role="status" className="alert alert-success">Mensaje validado. Esta demostración no envía correos.</div>}
    <form noValidate onSubmit={handleSubmit} className="form-panel">
      <div className="mb-3"><label className="form-label" htmlFor="contact-name">Nombre</label><input id="contact-name" name="name" autoComplete="name" maxLength="100" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /><div role="alert" className="invalid-feedback">{errors.name}</div></div>
      <div className="mb-3"><label className="form-label" htmlFor="contact-email">Correo electrónico (opcional)</label><input id="contact-email" name="email" type="email" autoComplete="email" maxLength="100" list="allowed-email-domains" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /><datalist id="allowed-email-domains"><option value="@duoc.cl"/><option value="@profesor.duoc.cl"/><option value="@gmail.com"/></datalist><div role="alert" className="invalid-feedback">{errors.email}</div></div>
      <div className="mb-3"><label htmlFor="contact-message" className="form-label">Comentario</label><textarea id="contact-message" name="message" maxLength="500" className={`form-control ${errors.message ? 'is-invalid' : ''}`} rows="4" value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} /><div className="form-text">Máximo 500 caracteres.</div><div role="alert" className="invalid-feedback">{errors.message}</div></div>
      <button className="btn btn-success" type="submit">Enviar mensaje</button>
    </form>
  </div>;
}

export function AuthPage({ mode, onAuth }) {
  const register = mode === 'registro';
  const [form, setForm] = useState({ rut: '', name: '', lastName: '', email: '', birthDate: '', password: '', confirm: '', street: '', regionId: '', communeId: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const availableCommunes = useMemo(() => comunas.filter(item => String(item.id_region) === String(form.regionId)), [form.regionId]);
  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = register ? validateRegistration({
      rut: form.rut, name: form.name, lastName: form.lastName, email: form.email,
      password: form.password, confirm: form.confirm, street: form.street,
      region: form.regionId, city: form.communeId
    }) : validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      const regionName = regiones.find(item => String(item.id) === String(form.regionId))?.nombre || '';
      const communeName = comunas.find(item => String(item.id) === String(form.communeId))?.nombre || '';
      const result = register
        ? await registerUser(form, regionName, communeName)
        : await loginUser(form.email, form.password);
      if (!result.ok) { setErrors({ email: result.message }); return; }
      onAuth(result.user);
      navigate('/');
    } catch (error) { setErrors({ email: error.message || 'No se pudo conectar con el servidor.' }); }
    finally { setBusy(false); }
  }
  const input = (key, label, type = 'text', options = {}) => <div className="mb-3" key={key}><label className="form-label" htmlFor={`auth-${key}`}>{label}</label><input id={`auth-${key}`} name={key} type={type} autoComplete={options.autoComplete || 'off'} maxLength={options.maxLength} className={`form-control ${errors[key] ? 'is-invalid' : ''}`} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} /><div className="invalid-feedback" role="alert">{errors[key]}</div></div>;
  return <div className="container py-5"><div className="form-panel mx-auto"><h1 className="h2">{register ? 'Crea tu cuenta' : 'Iniciar sesión'}</h1><p className="small text-muted">Cuenta almacenada en MySQL. La sesión se protege con un token JWT.</p>
    <form noValidate onSubmit={handleSubmit}>
      {register ? <>
        <div className="row g-2"><div className="col-md-6">{input('rut', 'RUN (sin puntos ni guion)', 'text', { maxLength: 9 })}</div><div className="col-md-6">{input('birthDate', 'Fecha de nacimiento (opcional)', 'date')}</div></div>
        <div className="row g-2"><div className="col-md-6">{input('name', 'Nombre', 'text', { autoComplete: 'given-name', maxLength: 50 })}</div><div className="col-md-6">{input('lastName', 'Apellidos', 'text', { autoComplete: 'family-name', maxLength: 100 })}</div></div>
        {input('email', 'Correo electrónico', 'email', { autoComplete: 'email', maxLength: 100 })}
        {input('password', 'Contraseña (4 a 10 caracteres)', 'password', { autoComplete: 'new-password', maxLength: 10 })}
        {input('confirm', 'Confirmar contraseña', 'password', { autoComplete: 'new-password', maxLength: 10 })}
        {input('street', 'Dirección (máximo 300 caracteres)', 'text', { autoComplete: 'street-address', maxLength: 300 })}
        <div className="row g-2"><div className="col-md-6 mb-3"><label className="form-label" htmlFor="auth-regionId">Región</label><select id="auth-regionId" name="region" autoComplete="address-level1" className={`form-select ${errors.region ? 'is-invalid' : ''}`} value={form.regionId} onChange={event => setForm({ ...form, regionId: event.target.value, communeId: '' })}><option value="">Selecciona una región</option>{regiones.map(region => <option key={region.id} value={region.id}>{region.nombre}</option>)}</select><div className="invalid-feedback" role="alert">{errors.region}</div></div>
          <div className="col-md-6 mb-3"><label className="form-label" htmlFor="auth-communeId">Comuna</label><select id="auth-communeId" name="comuna" autoComplete="address-level2" className={`form-select ${errors.city ? 'is-invalid' : ''}`} value={form.communeId} disabled={!form.regionId} onChange={event => setForm({ ...form, communeId: event.target.value })}><option value="">Selecciona una comuna</option>{availableCommunes.map(commune => <option key={commune.id} value={commune.id}>{commune.nombre}</option>)}</select><div className="invalid-feedback" role="alert">{errors.city}</div></div></div>
      </> : <>{input('email', 'Correo electrónico', 'email', { autoComplete: 'email', maxLength: 100 })}{input('password', 'Contraseña', 'password', { autoComplete: 'current-password', maxLength: 10 })}</>}
      <button type="submit" disabled={busy} className="btn btn-success w-100">{busy ? 'Espera…' : register ? 'Registrarme' : 'Ingresar'}</button>
    </form><p className="mt-3 mb-0">{register ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'} <Link to={register ? '/login' : '/registro'}>{register ? 'Ingresar' : 'Regístrate'}</Link></p></div></div>;
}
