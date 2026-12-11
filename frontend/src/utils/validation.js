export const MAX_CART_QUANTITY = 20;

const PERSON_NAME = /^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u;
const EMAIL_FORMAT = /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const ALLOWED_DOMAINS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com'];

export const validName = value => PERSON_NAME.test(String(value || '').trim());
export const validEmail = value => EMAIL_FORMAT.test(String(value || '').trim());

export function validAllowedEmail(value, allowSystemAccount = false) {
  const email = String(value || '').trim().toLowerCase();
  if (!validEmail(email)) return false;
  const domain = email.split('@').pop();
  return ALLOWED_DOMAINS.includes(domain) || (allowSystemAccount && domain === 'huertohogar.cl');
}

// RUN chileno sin puntos ni guion, entre 7 y 9 caracteres, validado con módulo 11.
export function validRut(value) {
  const rut = String(value || '').trim().toUpperCase();
  if (!/^\d{6,8}[0-9K]$/.test(rut)) return false;
  const body = rut.slice(0, -1);
  const providedDv = rut.slice(-1);
  let multiplier = 2;
  let sum = 0;
  for (let index = body.length - 1; index >= 0; index -= 1) {
    sum += Number(body[index]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const expectedDv = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
  return providedDv === expectedDv;
}

export function validateContact({ name = '', email = '', message = '' } = {}) {
  const errors = {};
  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim();
  const cleanMessage = String(message).trim();
  if (!cleanName) errors.name = 'El nombre es obligatorio.';
  else if (cleanName.length > 100) errors.name = 'El nombre no puede superar 100 caracteres.';
  else if (!validName(cleanName)) errors.name = 'Ingresa un nombre válido, solo con letras, espacios o guiones.';
  if (cleanEmail.length > 100) errors.email = 'El correo no puede superar 100 caracteres.';
  else if (cleanEmail && !validAllowedEmail(cleanEmail)) errors.email = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  if (!cleanMessage) errors.message = 'El comentario es obligatorio.';
  else if (cleanMessage.length > 500) errors.message = 'El comentario no puede superar 500 caracteres.';
  return errors;
}

export function validateRegistration({ rut = '', name = '', lastName = '', email = '', password = '', confirm = '', street = '', region = '', city = '' } = {}) {
  const errors = {};
  if (!validRut(rut)) errors.rut = 'Ingresa un RUN válido, sin puntos ni guion (7 a 9 caracteres).';
  const cleanName = String(name).trim();
  const cleanLastName = String(lastName).trim();
  const cleanEmail = String(email).trim();
  if (!cleanName) errors.name = 'El nombre es obligatorio.';
  else if (cleanName.length > 50) errors.name = 'El nombre no puede superar 50 caracteres.';
  else if (!validName(cleanName)) errors.name = 'Ingresa un nombre válido.';
  if (!cleanLastName) errors.lastName = 'Los apellidos son obligatorios.';
  else if (cleanLastName.length > 100) errors.lastName = 'Los apellidos no pueden superar 100 caracteres.';
  else if (!validName(cleanLastName)) errors.lastName = 'Ingresa apellidos válidos.';
  if (cleanEmail.length > 100 || !validAllowedEmail(cleanEmail)) errors.email = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com (máximo 100 caracteres).';
  if (password.length < 4 || password.length > 10) errors.password = 'La contraseña debe tener entre 4 y 10 caracteres.';
  if (confirm !== password) errors.confirm = 'Las contraseñas no coinciden.';
  if (!String(street).trim()) errors.street = 'La dirección es obligatoria.';
  else if (String(street).trim().length > 300) errors.street = 'La dirección no puede superar 300 caracteres.';
  if (!String(region).trim()) errors.region = 'Selecciona una región.';
  if (!String(city).trim()) errors.city = 'Selecciona una comuna.';
  return errors;
}

export function validateAdminUser(data = {}) {
  const errors = validateRegistration(data);
  const role = String(data.role || 'CLIENTE');
  if (role !== 'CLIENTE' && validAllowedEmail(data.email, true)) delete errors.email;
  return errors;
}

export function validateLogin({ email = '', password = '' } = {}) {
  const errors = {};
  const cleanEmail = String(email).trim();
  if (!cleanEmail || cleanEmail.length > 100 || !validAllowedEmail(cleanEmail, true)) {
    errors.email = 'Ingresa un correo válido (@duoc.cl, @profesor.duoc.cl o @gmail.com).';
  }
  if (!password || password.length < 4 || password.length > 10) {
    errors.password = 'La contraseña debe tener entre 4 y 10 caracteres.';
  }
  return errors;
}

export function validateCheckout(data = {}) {
  const errors = {};
  if (!validName(data.name) || String(data.name).trim().length > 50) errors.name = 'Ingresa un nombre válido (máximo 50 caracteres).';
  if (!validName(data.lastName) || String(data.lastName).trim().length > 100) errors.lastName = 'Ingresa apellidos válidos (máximo 100 caracteres).';
  if (String(data.email || '').trim().length > 100 || !validAllowedEmail(data.email, true)) errors.email = 'Ingresa un correo válido (máximo 100 caracteres).';
  if (!String(data.street || '').trim()) errors.street = 'Ingresa tu dirección.';
  else if (String(data.street).trim().length > 300) errors.street = 'La dirección no puede superar 300 caracteres.';
  if (!String(data.region || '').trim()) errors.region = 'Selecciona una región.';
  if (!String(data.city || '').trim()) errors.city = 'Selecciona una comuna.';
  if (!['domicilio', 'retiro'].includes(data.delivery)) errors.delivery = 'Selecciona una opción de entrega.';
  return errors;
}

export function validateProduct(data = {}) {
  const errors = {};
  const code = String(data.code || '').trim();
  const name = String(data.name || '').trim();
  const price = Number(data.price);
  const stock = Number(data.stock);
  const discount = Number(data.discount ?? 0);
  if (code.length < 3) errors.code = 'El código de producto es obligatorio y debe tener al menos 3 caracteres.';
  if (!name) errors.name = 'El nombre del producto es obligatorio.';
  else if (name.length > 100) errors.name = 'El nombre no puede superar 100 caracteres.';
  if (String(data.price ?? '').trim() === '' || !Number.isFinite(price) || price < 0) errors.price = 'El precio debe ser un número mayor o igual a cero. Puede incluir decimales.';
  if (String(data.stock ?? '').trim() === '' || !Number.isInteger(stock) || stock < 0) errors.stock = 'El stock debe ser un número entero igual o mayor que cero.';
  if (!Number.isInteger(discount) || discount < 0 || discount > 90) errors.discount = 'El descuento debe ser un número entero entre 0 y 90.';
  const critical = String(data.criticalStock ?? '').trim();
  if (critical !== '' && (!Number.isInteger(Number(critical)) || Number(critical) < 0)) errors.criticalStock = 'El stock crítico debe ser un número entero igual o mayor que cero.';
  if (String(data.description || '').length > 500) errors.description = 'La descripción no puede superar 500 caracteres.';
  if (String(data.image || '').length > 500) errors.image = 'La URL de imagen no puede superar 500 caracteres.';
  if (!String(data.category || '').trim()) errors.category = 'Selecciona una categoría.';
  return errors;
}

export function validateCartQuantity(quantity, stock) {
  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) return 'La cantidad mínima es 1.';
  if (Number(quantity) > MAX_CART_QUANTITY) return `El carrito permite máximo ${MAX_CART_QUANTITY} unidades por producto.`;
  if (Number(quantity) > Number(stock)) return `Stock insuficiente. Solo hay ${stock} unidades disponibles.`;
  return '';
}
