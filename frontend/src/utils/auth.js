import { apiRequest } from './api.js';

function mapUser(user) {
  return {
    id: user.id,
    rut: user.rut || '',
    name: [user.nombre, user.apellidos].filter(Boolean).join(' '),
    firstName: user.nombre || '',
    lastName: user.apellidos || '',
    email: user.email,
    role: user.rol,
    birthDate: user.fechaNacimiento || '',
    street: user.direccion || '',
    region: user.region || '',
    city: user.comuna || ''
  };
}

async function persistAuth(path, payload) {
  const result = await apiRequest(path, { method: 'POST', body: JSON.stringify(payload) });
  localStorage.setItem('huerto_token', result.token);
  const user = mapUser(result.usuario);
  localStorage.setItem('huerto_session', JSON.stringify(user));
  return { ok: true, user };
}

export function registerUser(form, regionName, communeName) {
  return persistAuth('/v1/auth/registro', {
    rut: form.rut.trim().toUpperCase(),
    nombre: form.name.trim(),
    apellidos: form.lastName.trim(),
    email: form.email.trim().toLowerCase(),
    fechaNacimiento: form.birthDate || null,
    password: form.password,
    direccion: form.street.trim(),
    region: regionName,
    comuna: communeName
  });
}

export function loginUser(email, password) {
  return persistAuth('/v1/auth/login', { email: email.trim().toLowerCase(), password });
}
