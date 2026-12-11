import { validName, validEmail, validRut, validAllowedEmail, validateProduct, validateRegistration, validateCheckout, validateLogin, validateContact, validateAdminUser } from '../src/utils/validation.js';

describe('Validaciones de datos de HuertoHogar', () => {
  it('acepta nombres de personas con espacios y guiones, pero no solo números', () => {
    expect(validName('123')).toBeFalse();
    expect(validName('Juan123')).toBeFalse();
    expect(validName('María José')).toBeTrue();
    expect(validName('Ana-María')).toBeTrue();
  });
  it('valida RUN chileno sin puntos ni guion usando módulo 11', () => {
    expect(validRut('111111111')).toBeTrue();
    expect(validRut('19011022K')).toBeFalse();
    expect(validRut('11.111.111-1')).toBeFalse();
  });
  it('permite solo los dominios exigidos para registros y formularios públicos', () => {
    expect(validEmail('aaaaa@.gmail.com')).toBeFalse();
    expect(validEmail('ana..perez@gmail.com')).toBeFalse();
    expect(validAllowedEmail('ana.perez@gmail.com')).toBeTrue();
    expect(validAllowedEmail('ana@yahoo.com')).toBeFalse();
    expect(validAllowedEmail('admin@huertohogar.cl', true)).toBeTrue();
  });
  it('valida los datos obligatorios del registro y la longitud de contraseña', () => {
    const valid = { rut:'111111111', name:'María', lastName:'Soto', email:'maria.soto@gmail.com', password:'Clave123', confirm:'Clave123', street:'Av. Central 123', region:'RM', city:'Santiago' };
    expect(validateRegistration(valid)).toEqual({});
    expect(validateRegistration({ ...valid, password:'abc' }).password).toContain('4 y 10');
    expect(validateRegistration({ ...valid, rut:'12.345.678-9' }).rut).toBeTruthy();
  });
  it('permite precios gratuitos y decimales, y valida stock entero', () => {
    expect(validateProduct({ code:'HH-001', name:'Producto 2x1', price:0, stock:20, criticalStock:5, discount:0, category:'frutas' })).toEqual({});
    expect(validateProduct({ code:'HH-002', name:'Producto A', price:12.5, stock:2, criticalStock:'', discount:0, category:'frutas' })).toEqual({});
    expect(validateProduct({ code:'HH-003', name:'Manzanas', price:-1, stock:-1, discount:0, category:'frutas' }).price).toBeTruthy();
    expect(validateProduct({ code:'HH-004', name:'Manzanas', price:100, stock:2.5, discount:0, category:'frutas' }).stock).toBeTruthy();
  });
  it('valida nombre, apellidos y direccion del checkout', () => {
    const errors = validateCheckout({ name:'123', lastName:'456', email:'a@gmail.com', street:'', region:'RM', city:'Santiago', delivery:'domicilio' });
    expect(errors.name).toBeTruthy();
    expect(errors.lastName).toBeTruthy();
    expect(errors.street).toBeTruthy();
  });

  it('valida usuarios creados por el administrador y permite cuentas internas para admin/vendedor', () => {
    const base = { rut:'111111111', name:'Ana', lastName:'Soto', email:'ana@gmail.com', password:'Clave123', confirm:'Clave123', street:'Av. Central 123', region:'RM', city:'Santiago', role:'CLIENTE' };
    expect(validateAdminUser(base)).toEqual({});
    expect(validateAdminUser({ ...base, email:'vendedor@huertohogar.cl', role:'VENDEDOR' })).toEqual({});
    expect(validateAdminUser({ ...base, email:'cliente@huertohogar.cl', role:'CLIENTE' }).email).toBeTruthy();
  });

  it('valida login y contacto con mensajes específicos', () => {
    expect(validateLogin({ email:'x@yahoo.com', password:'abc' }).email).toBeTruthy();
    expect(validateContact({ name:'Ana', email:'ana@gmail.com', message:'Hola, necesito ayuda.' })).toEqual({});
    expect(validateContact({ name:'', message:'' }).name).toBeTruthy();
  });
});
