/* Dulce Gracia · servidor de la tienda.
   - Sirve la web y el panel (/admin).
   - Guarda pedidos, presupuestos y mensajes en la carpeta datos/.
   - Recalcula SIEMPRE los precios: lo que manda el navegador no se cree.
   - Panel con contraseña: 5 intentos fallidos = 15 minutos bloqueado.
   - Avisos por email de pedidos nuevos (si se configuran en el panel).
   Arrancar: npm install  y luego  npm start  (puerto 4190 o el de la variable PORT). */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Precios = require('./js/precios.js');
const INICIAL = require('./js/datos.js');
let nodemailer = null;
try { nodemailer = require('nodemailer'); } catch (e) { console.warn('Aviso: falta nodemailer (npm install). Los emails no se enviarán.'); }

const RAIZ = __dirname;
const DATOS = process.env.CARPETA_DATOS || path.join(RAIZ, 'datos');
const SUBIDAS = path.join(DATOS, 'subidas');
const PUERTO = +process.env.PORT || 4190;
fs.mkdirSync(SUBIDAS, { recursive: true });

/* ---------- Guardado en archivos JSON ---------- */
const ruta = (n) => path.join(DATOS, n);
function leer(n, porDefecto) {
  try { return JSON.parse(fs.readFileSync(ruta(n), 'utf8')); } catch (e) { return porDefecto; }
}
function guardar(n, datos) {
  const tmp = ruta(n) + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(datos, null, 1));
  fs.renameSync(tmp, ruta(n));
}
let tienda = leer('tienda.json', null);
if (!tienda) { tienda = JSON.parse(JSON.stringify(INICIAL)); guardar('tienda.json', tienda); }
let bandeja = leer('bandeja.json', { contador: 0, pedidos: [], presupuestos: [], mensajes: [] });
let usuario = leer('usuario.json', null);

/* ---------- Contraseña del panel ---------- */
const hashClave = (clave, sal) => crypto.scryptSync(String(clave), sal, 64).toString('hex');
if (!usuario) {
  // En un hosting, el dueño puede elegir la contraseña inicial con la variable CLAVE_INICIAL.
  const clave = process.env.CLAVE_INICIAL || crypto.randomBytes(9).toString('base64url');
  const sal = crypto.randomBytes(16).toString('hex');
  usuario = { sal, hash: hashClave(clave, sal), creado: new Date().toISOString() };
  guardar('usuario.json', usuario);
  fs.writeFileSync(ruta('CLAVE-INICIAL.txt'), 'Contraseña inicial del panel de Dulce Gracia (/admin):\n\n' + clave + '\n\nCámbiala en el panel, en «Cuenta». Al cambiarla, este archivo se borra solo.\n');
  console.log('Contraseña inicial del panel guardada en datos/CLAVE-INICIAL.txt');
}
function claveOk(clave) {
  const a = Buffer.from(hashClave(clave, usuario.sal), 'hex'), b = Buffer.from(usuario.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const sesiones = new Map();
const intentos = new Map();
const envios = new Map();
const HORAS_SESION = 8;
function ipDe(req) { return (process.env.DETRAS_DE_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress || ''; }
function sesion(req) {
  const m = /(?:^|;\s*)almibar_s=([a-f0-9]{64})/.exec(req.headers.cookie || '');
  if (!m) return null;
  const s = sesiones.get(m[1]);
  if (!s || s.hasta < Date.now()) { sesiones.delete(m[1]); return null; }
  return m[1];
}
function demasiados(ip, max = 8, minutos = 10) {
  const ahora = Date.now(), ls = (envios.get(ip) || []).filter((t) => t > ahora - minutos * 60000);
  ls.push(ahora); envios.set(ip, ls);
  return ls.length > max;
}

/* ---------- Utilidades ---------- */
const MAX_CUERPO = 6 * 1024 * 1024;
function cuerpo(req) {
  return new Promise((ok, mal) => {
    let n = 0; const trozos = [];
    req.on('data', (c) => { n += c.length; if (n > MAX_CUERPO) { mal(new Error('Demasiado grande')); req.destroy(); } else trozos.push(c); });
    req.on('end', () => { try { ok(trozos.length ? JSON.parse(Buffer.concat(trozos).toString('utf8')) : {}); } catch (e) { mal(new Error('Datos no válidos')); } });
    req.on('error', mal);
  });
}
function json(res, codigo, datos, extra = {}) {
  res.writeHead(codigo, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra));
  res.end(JSON.stringify(datos));
}
const txt = (v, max = 200) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const esEmail = (v) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(v);
const esTel = (v) => /^[+\d][\d\s().-]{5,19}$/.test(v);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => crypto.randomBytes(6).toString('hex');
const ahora = () => new Date().toISOString();

/* ---------- Emails ---------- */
let ultimoEnvio = leer('ultimo-envio.json', null);
function transporte() {
  const e = tienda.ajustes.email || {};
  if (!nodemailer || !e.activo || !e.host || !e.usuario || !e.clave) return null;
  return nodemailer.createTransport({ host: e.host, port: +e.puerto || 465, secure: !!e.seguro, auth: { user: e.usuario, pass: e.clave }, connectionTimeout: 15000, greetingTimeout: 15000 });
}
async function mandar(mensaje, req) {
  const e = tienda.ajustes.email || {}, t = transporte();
  if (!t) return { ok: false, error: 'Avisos por email desactivados o sin configurar' };
  try {
    await t.sendMail(Object.assign({ from: { name: tienda.ajustes.contacto.negocio || 'Dulce Gracia', address: e.remitente || e.usuario } }, mensaje));
    ultimoEnvio = { fecha: ahora(), ok: true, asunto: mensaje.subject };
  } catch (err) {
    ultimoEnvio = { fecha: ahora(), ok: false, asunto: mensaje.subject, error: String(err && err.message || err).slice(0, 300) };
    console.error('Error enviando email:', ultimoEnvio.error);
  }
  guardar('ultimo-envio.json', ultimoEnvio);
  return ultimoEnvio;
}
function urlPanel(req) {
  if (process.env.URL_WEB) return process.env.URL_WEB.replace(/\/$/, '') + '/admin/';
  return (req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http') + '://' + txt(req.headers.host, 100) + '/admin/';
}
const plantilla = (titulo, filas, pie) => `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:3px solid #17130f;border-radius:16px;overflow:hidden">
  <div style="background:#ffd23f;padding:18px 22px;font-size:22px;font-weight:bold">${esc(titulo)}</div>
  <table style="width:100%;border-collapse:collapse;font-size:15px">${filas.map(([a, b]) => `<tr><td style="padding:8px 22px;color:#5b5246;vertical-align:top;width:34%">${esc(a)}</td><td style="padding:8px 22px">${esc(b).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>
  <div style="padding:16px 22px;border-top:2px dashed #17130f">${pie}</div></div>`;
function avisar(tipo, item, req) {
  const e = tienda.ajustes.email || {};
  if (!e.activo) return;
  const c = item.cliente || item, panel = urlPanel(req);
  let asunto, filas;
  if (tipo === 'pedido') {
    asunto = `Pedido nuevo ${item.numero} · ${Precios.euros(item.total)} · ${Precios.bonita(c.fecha)}`;
    filas = [['Cliente', c.nombre], ['Teléfono', c.telefono], ['Email', c.email], ['Entrega', c.entrega === 'envio' ? 'A domicilio: ' + c.direccion : 'Recogida en el obrador'],
      ['Fecha', Precios.bonita(c.fecha) + ' · ' + c.franja], ['Productos', item.lineas.map((l) => `${l.cant} × ${l.nombre} (${l.detalle}) — ${Precios.euros(l.total)}`).join('\n')],
      ['Entrega', Precios.euros(item.envio)], ['Total', Precios.euros(item.total)], ['Notas y alergias', c.notas || '—']];
  } else if (tipo === 'presupuesto') {
    asunto = `Presupuesto pedido · ${item.servicioNombre} · ${item.nombre}`;
    filas = [['Servicio', item.servicioNombre], ['Fecha', item.fecha ? Precios.bonita(item.fecha) : '—'], ['Invitados', item.invitados || '—'], ['Nombre', item.nombre], ['Teléfono', item.telefono], ['Email', item.email], ['Idea', item.mensaje || '—']];
  } else {
    asunto = `Mensaje nuevo de ${item.nombre}`;
    filas = [['Nombre', item.nombre], ['Email', item.email], ['Teléfono', item.telefono || '—'], ['Mensaje', item.mensaje]];
  }
  const destino = e.destino || tienda.ajustes.contacto.email;
  mandar({ to: destino, replyTo: c.email, subject: asunto, html: plantilla(asunto, filas, `<a href="${esc(panel)}" style="background:#ff3b2f;color:#fff;padding:10px 18px;border-radius:99px;text-decoration:none;font-weight:bold">Abrir el panel</a><p style="color:#5b5246;font-size:13px">Si respondes a este email, la respuesta le llega directamente al cliente.</p>`) }, req)
    .then(() => {
      if (tipo === 'pedido' && e.confirmarCliente && esEmail(c.email)) {
        const k = tienda.ajustes.contacto;
        mandar({ to: c.email, replyTo: destino, subject: `Hemos recibido tu pedido ${item.numero} · ${k.negocio}`,
          html: plantilla(`¡Gracias, ${c.nombre}! Hemos recibido tu pedido`, filas.filter(([a]) => !['Teléfono', 'Email'].includes(a)),
            `<p>Te escribiremos para confirmarlo. Para cualquier cambio, responde a este email o llama al ${esc(k.telefono)} indicando el número <b>${esc(item.numero)}</b>.</p>`) }, req);
      }
    });
}

/* ---------- Comprobación de lo que llega del panel ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const SLUG = /^[a-z0-9-]{2,60}$/;
const num = (v, min = 0, max = 100000) => { const n = Math.round(parseFloat(v) * 100) / 100; if (!isFinite(n) || n < min || n > max) throw new Error('Número no válido: ' + v); return n; };
const lista = (v, max = 200) => { if (!Array.isArray(v) || v.length > max) throw new Error('Lista no válida'); return v; };
const ILUS = ['tarta', 'cupcake', 'galleta', 'macaron', 'bolsa', 'tableta', 'bote', 'molde', 'manga', 'giratorio'];
const COLORES = ['amarillo', 'rojo', 'azul', 'menta'];
const FOTO = /^subidas\/[a-f0-9]{24}\.(jpg|png|webp)$/;
function unicos(arr, nombre) { const ids = arr.map((x) => x.id); if (new Set(ids).size !== ids.length) throw new Error('Hay dos ' + nombre + ' con el mismo código'); return arr; }
const validar = {
  categorias: (v) => unicos(lista(v, 30).map((k) => {
    if (!SLUG.test(k.id)) throw new Error('Código de categoría no válido: ' + k.id);
    return { id: k.id, nombre: txt(k.nombre, 60) || k.id, texto: txt(k.texto, 160), color: COLORES.includes(k.color) ? k.color : 'amarillo' };
  }), 'categorías'),
  productos: (v) => unicos(lista(v, 500).map((p) => {
    if (!SLUG.test(p.id)) throw new Error('Código de producto no válido: ' + p.id);
    if (!tienda.categorias.some((k) => k.id === p.cat)) throw new Error('La categoría de «' + txt(p.nombre, 60) + '» no existe');
    const variantes = lista(p.variantes, 12).map((x) => ({ n: txt(x.n, 40) || 'Unidad', p: num(x.p, 0, 10000) }));
    if (!variantes.length) throw new Error('«' + txt(p.nombre, 60) + '» necesita al menos un precio');
    const il = p.ilus || {};
    return {
      id: p.id, cat: p.cat, nombre: txt(p.nombre, 80) || p.id, desc: txt(p.desc, 600), variantes,
      alergenos: lista(p.alergenos || [], 14).filter((a) => INICIAL.alergenos.includes(a)),
      ilus: { t: ILUS.includes(il.t) ? il.t : 'tarta', a: HEX.test(il.a) ? il.a : '#ffffff', b: HEX.test(il.b) ? il.b : '#ffd23f', c: HEX.test(il.c) ? il.c : '#ff3b2f' },
      foto: FOTO.test(p.foto || '') ? p.foto : '', destacado: !!p.destacado, activo: p.activo !== false
    };
  }), 'productos'),
  servicios: (v) => unicos(lista(v, 40).map((s) => {
    if (!SLUG.test(s.id)) throw new Error('Código de servicio no válido: ' + s.id);
    return { id: s.id, nombre: txt(s.nombre, 60) || s.id, desde: num(s.desde, 0, 100000), unidad: txt(s.unidad, 30) || 'evento', color: COLORES.includes(s.color) ? s.color : 'amarillo',
      texto: txt(s.texto, 400), incluye: lista(s.incluye || [], 10).map((i) => txt(i, 100)).filter(Boolean), activo: s.activo !== false };
  }), 'servicios'),
  tarta: (v) => {
    const op = (arr, conColor, conPrecio = true) => unicos(lista(arr, 30).map((x) => {
      if (!SLUG.test(x.id)) throw new Error('Código no válido: ' + x.id);
      const o = { id: x.id, n: txt(x.n, 40) || x.id };
      if (conPrecio) o.p = num(x.p || 0, 0, 10000);
      if (conColor) o.color = HEX.test(x.color) ? x.color : '#ffffff';
      return o;
    }), 'opciones');
    const tamanos = unicos(lista(v.tamanos, 12).map((x) => {
      if (!SLUG.test(x.id)) throw new Error('Código no válido: ' + x.id);
      return { id: x.id, n: txt(x.n, 40), raciones: txt(x.raciones, 40), p: num(x.p, 0, 10000), pisos: Math.max(1, Math.min(3, parseInt(x.pisos, 10) || 1)) };
    }), 'tamaños');
    const t = { tamanos, bizcochos: op(v.bizcochos, true), rellenos: op(v.rellenos, true), coberturas: op(v.coberturas, true, false), extras: op(v.extras, false) };
    for (const k of ['tamanos', 'bizcochos', 'rellenos', 'coberturas']) if (!t[k].length) throw new Error('La tarta a medida necesita al menos una opción de cada tipo');
    return t;
  },
  ajustes: (v) => {
    const a = tienda.ajustes, e = v.email || {}, k = v.contacto || {}, x = v.textos || {}, l = v.legal || {};
    const fechas = lista(v.diasCerrados || [], 400).map((f) => txt(f, 10)).filter((f) => /^\d{4}-\d{2}-\d{2}$/.test(f)).sort();
    return {
      pedidosAbiertos: !!v.pedidosAbiertos, avisoCerrado: txt(v.avisoCerrado, 300),
      envio: { activo: !!(v.envio || {}).activo, precio: num((v.envio || {}).precio || 0, 0, 500), gratisDesde: num((v.envio || {}).gratisDesde || 0, 0, 100000), zona: txt((v.envio || {}).zona, 200) },
      recogida: txt(v.recogida, 300),
      antelacion: { normal: Math.max(0, Math.min(30, parseInt((v.antelacion || {}).normal, 10) || 0)), tarta: Math.max(0, Math.min(60, parseInt((v.antelacion || {}).tarta, 10) || 0)) },
      diasSemanaCerrado: lista(v.diasSemanaCerrado || [], 7).map(Number).filter((n) => n >= 0 && n <= 6),
      diasCerrados: [...new Set(fechas)],
      textos: { heroTitulo: txt(x.heroTitulo, 80), heroSub: txt(x.heroSub, 300), cinta: txt(x.cinta, 400), nosotros: txt(x.nosotros, 2000) },
      contacto: { negocio: txt(k.negocio, 80), telefono: txt(k.telefono, 30), whatsapp: txt(k.whatsapp, 20).replace(/\D/g, ''), email: txt(k.email, 120), direccion: txt(k.direccion, 200), horario: txt(k.horario, 200),
        instagram: /^https:\/\/[^\s"<>]+$/.test(txt(k.instagram, 200)) ? txt(k.instagram, 200) : '' },
      legal: { titular: txt(l.titular, 120), nif: txt(l.nif, 20), domicilio: txt(l.domicilio, 200), registro: txt(l.registro, 200) },
      faq: lista(v.faq || [], 40).map((f) => ({ p: txt(f.p, 200), r: txt(f.r, 1500) })).filter((f) => f.p && f.r),
      email: {
        activo: !!e.activo, host: txt(e.host, 120), puerto: Math.max(1, Math.min(65535, parseInt(e.puerto, 10) || 465)), seguro: !!e.seguro,
        usuario: txt(e.usuario, 120), clave: e.clave === OCULTA ? (a.email || {}).clave || '' : txt(e.clave, 200),
        remitente: txt(e.remitente, 120), destino: txt(e.destino, 300), confirmarCliente: !!e.confirmarCliente
      }
    };
  }
};
const OCULTA = '••••••••';
function tiendaPublica() {
  const t = JSON.parse(JSON.stringify(tienda));
  delete t.ajustes.email;
  t.productos = t.productos.filter((p) => p.activo !== false);
  t.servicios = t.servicios.filter((s) => s.activo !== false);
  return t;
}
function tiendaPanel() {
  const t = JSON.parse(JSON.stringify(tienda));
  if (t.ajustes.email && t.ajustes.email.clave) t.ajustes.email.clave = OCULTA;
  return t;
}

/* ---------- API pública ---------- */
function comprobarCliente(c, conTelefono = true) {
  if (txt(c.nombre, 80).length < 2) return 'Escribe tu nombre.';
  if (conTelefono && !esTel(txt(c.telefono, 20))) return 'Revisa el teléfono.';
  if (!esEmail(txt(c.email, 120))) return 'Revisa el email.';
  return '';
}
const rutasPublicas = {
  'GET /api/catalogo': async (req, res) => json(res, 200, tiendaPublica()),

  'POST /api/pedido': async (req, res, b) => {
    if (b.web) return json(res, 200, { numero: 'A-0000', total: 0 });
    if (!tienda.ajustes.pedidosAbiertos) return json(res, 409, { error: tienda.ajustes.avisoCerrado || 'Ahora mismo no aceptamos pedidos.' });
    if (b.acepta !== true) return json(res, 400, { error: 'Tienes que aceptar la política de privacidad.' });
    const c = b.cliente || {};
    const error = comprobarCliente(c);
    if (error) return json(res, 400, { error });
    const entrega = c.entrega === 'envio' && tienda.ajustes.envio.activo ? 'envio' : 'recogida';
    if (entrega === 'envio' && txt(c.direccion, 200).length < 5) return json(res, 400, { error: 'Escribe la dirección de entrega.' });
    const calc = Precios.cesta(b.lineas, tienda, entrega);
    if (!calc.lineas.length) return json(res, 400, { error: 'La cesta está vacía o tiene productos que ya no están a la venta. Recarga la página.' });
    const ef = Precios.fechaValida(c.fecha, tienda.ajustes, calc.hayTarta);
    if (ef) return json(res, 400, { error: ef });
    const franjas = ['Mañana (10:00–14:00)', 'Tarde (17:00–20:30)'];
    bandeja.contador += 1;
    const p = {
      id: id(), numero: 'A-' + String(bandeja.contador).padStart(4, '0'), creado: ahora(), estado: 'nuevo', nota: '',
      cliente: { nombre: txt(c.nombre, 80), telefono: txt(c.telefono, 20), email: txt(c.email, 120), entrega, direccion: entrega === 'envio' ? txt(c.direccion, 200) : '',
        fecha: c.fecha, franja: franjas.includes(c.franja) ? c.franja : franjas[0], notas: txt(c.notas, 1000) },
      lineas: calc.lineas.map((l) => ({ k: l.k, id: l.id, conf: l.conf, cant: l.cant, nombre: l.nombre, detalle: l.detalle, unit: l.unit, total: l.total })),
      subtotal: calc.subtotal, envio: calc.envio, total: calc.total
    };
    bandeja.pedidos.unshift(p);
    guardar('bandeja.json', bandeja);
    avisar('pedido', p, req);
    json(res, 201, { numero: p.numero, total: p.total, fecha: p.cliente.fecha, entrega });
  },

  'POST /api/presupuesto': async (req, res, b) => {
    if (b.web) return json(res, 200, { ok: true });
    if (b.acepta !== true) return json(res, 400, { error: 'Tienes que aceptar la política de privacidad.' });
    const error = comprobarCliente(b);
    if (error) return json(res, 400, { error });
    const s = tienda.servicios.find((x) => x.id === b.servicio);
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(b.fecha || '') ? b.fecha : '';
    if (!fecha) return json(res, 400, { error: 'Elige la fecha de la celebración.' });
    const item = { id: id(), creado: ahora(), estado: 'nuevo', nota: '', servicio: s ? s.id : '', servicioNombre: s ? s.nombre : 'Otro', fecha,
      invitados: Math.max(0, Math.min(5000, parseInt(b.invitados, 10) || 0)), nombre: txt(b.nombre, 80), telefono: txt(b.telefono, 20), email: txt(b.email, 120), mensaje: txt(b.mensaje, 2000) };
    bandeja.presupuestos.unshift(item);
    guardar('bandeja.json', bandeja);
    avisar('presupuesto', item, req);
    json(res, 201, { ok: true });
  },

  'POST /api/mensaje': async (req, res, b) => {
    if (b.web) return json(res, 200, { ok: true });
    if (b.acepta !== true) return json(res, 400, { error: 'Tienes que aceptar la política de privacidad.' });
    const error = comprobarCliente(b, false);
    if (error) return json(res, 400, { error });
    if (txt(b.mensaje, 2000).length < 3) return json(res, 400, { error: 'Escribe tu mensaje.' });
    const item = { id: id(), creado: ahora(), estado: 'nuevo', nota: '', nombre: txt(b.nombre, 80), email: txt(b.email, 120), telefono: txt(b.telefono, 20), mensaje: txt(b.mensaje, 2000) };
    bandeja.mensajes.unshift(item);
    guardar('bandeja.json', bandeja);
    avisar('mensaje', item, req);
    json(res, 201, { ok: true });
  }
};

/* ---------- API del panel ---------- */
const ESTADOS = { pedidos: ['nuevo', 'confirmado', 'preparando', 'listo', 'entregado', 'anulado'], presupuestos: ['nuevo', 'respondido', 'aceptado', 'descartado'], mensajes: ['nuevo', 'respondido', 'archivado'] };
const PARTES = ['categorias', 'productos', 'servicios', 'tarta', 'ajustes'];
function csv(filas) {
  const celda = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  return '\ufeff' + filas.map((f) => f.map(celda).join(';')).join('\r\n');
}
async function rutasPanel(req, res, url, b) {
  const m = req.method, p = url.pathname;
  if (m === 'POST' && p === '/api/admin/entrar') {
    const ip = ipDe(req), it = intentos.get(ip) || { n: 0, hasta: 0 };
    if (it.hasta > Date.now()) return json(res, 429, { error: 'Demasiados intentos. Espera ' + Math.ceil((it.hasta - Date.now()) / 60000) + ' minutos.' });
    if (!claveOk(b.clave || '')) {
      it.n += 1; if (it.n >= 5) { it.hasta = Date.now() + 15 * 60000; it.n = 0; }
      intentos.set(ip, it);
      return json(res, 401, { error: it.hasta > Date.now() ? 'Contraseña incorrecta. Panel bloqueado 15 minutos.' : 'Contraseña incorrecta.' });
    }
    intentos.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    sesiones.set(token, { hasta: Date.now() + HORAS_SESION * 3600000 });
    const seguro = req.headers['x-forwarded-proto'] === 'https' || process.env.SOLO_HTTPS ? '; Secure' : '';
    return json(res, 200, { ok: true }, { 'Set-Cookie': `almibar_s=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${HORAS_SESION * 3600}${seguro}` });
  }
  const token = sesion(req);
  if (!token) return json(res, 401, { error: 'Tienes que entrar con la contraseña.' });
  if (m === 'POST' && p === '/api/admin/salir') { sesiones.delete(token); return json(res, 200, { ok: true }, { 'Set-Cookie': 'almibar_s=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' }); }
  if (m === 'GET' && p === '/api/admin/todo') {
    return json(res, 200, { tienda: tiendaPanel(), bandeja, ultimoEnvio, alergenos: INICIAL.alergenos, claveInicial: fs.existsSync(ruta('CLAVE-INICIAL.txt')), nodemailer: !!nodemailer });
  }
  let r = /^\/api\/admin\/(pedidos|presupuestos|mensajes)\/([a-f0-9]{12})$/.exec(p);
  if (r) {
    const arr = bandeja[r[1]], i = arr.findIndex((x) => x.id === r[2]);
    if (i < 0) return json(res, 404, { error: 'No existe' });
    if (m === 'DELETE') arr.splice(i, 1);
    else if (m === 'PUT') {
      if (b.estado !== undefined) { if (!ESTADOS[r[1]].includes(b.estado)) return json(res, 400, { error: 'Estado no válido' }); arr[i].estado = b.estado; }
      if (b.nota !== undefined) arr[i].nota = txt(b.nota, 2000);
      arr[i].cambiado = ahora();
    } else return json(res, 405, { error: 'No permitido' });
    guardar('bandeja.json', bandeja);
    return json(res, 200, { ok: true, item: arr[i] || null });
  }
  r = /^\/api\/admin\/tienda\/(\w+)$/.exec(p);
  if (r && m === 'PUT' && PARTES.includes(r[1])) {
    try { tienda[r[1]] = validar[r[1]](b.datos); } catch (e) { return json(res, 400, { error: e.message }); }
    guardar('tienda.json', tienda);
    return json(res, 200, { ok: true, tienda: tiendaPanel() });
  }
  if (m === 'POST' && p === '/api/admin/foto') {
    const mm = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(b.datos || '');
    if (!mm) return json(res, 400, { error: 'La foto tiene que ser JPG, PNG o WEBP.' });
    const buf = Buffer.from(mm[2], 'base64');
    if (buf.length > 4 * 1024 * 1024) return json(res, 400, { error: 'La foto pesa demasiado (máximo 4 MB).' });
    const firma = { jpeg: [0xff, 0xd8, 0xff], png: [0x89, 0x50, 0x4e, 0x47], webp: [0x52, 0x49, 0x46, 0x46] }[mm[1]];
    if (!firma.every((x, i) => buf[i] === x)) return json(res, 400, { error: 'El archivo no parece una foto.' });
    const nombre = crypto.randomBytes(12).toString('hex') + '.' + (mm[1] === 'jpeg' ? 'jpg' : mm[1]);
    fs.writeFileSync(path.join(SUBIDAS, nombre), buf);
    return json(res, 201, { ruta: 'subidas/' + nombre });
  }
  if (m === 'POST' && p === '/api/admin/email-prueba') {
    const e = tienda.ajustes.email || {};
    if (!nodemailer) return json(res, 400, { error: 'Falta instalar nodemailer en el servidor (npm install).' });
    if (!e.activo) return json(res, 400, { error: 'Activa los avisos por email y guarda antes de probar.' });
    const r2 = await mandar({ to: e.destino || tienda.ajustes.contacto.email, subject: 'Prueba de avisos · Dulce Gracia', html: plantilla('¡Los avisos funcionan!', [['Enviado', new Date().toLocaleString('es-ES')]], 'Cuando entre un pedido, presupuesto o mensaje te llegará un email como este.') }, req);
    return json(res, r2.ok ? 200 : 400, r2.ok ? { ok: true } : { error: r2.error });
  }
  if (m === 'POST' && p === '/api/admin/clave') {
    if (!claveOk(b.actual || '')) return json(res, 400, { error: 'La contraseña actual no es correcta.' });
    const n = String(b.nueva || '');
    if (n.length < 10) return json(res, 400, { error: 'La nueva contraseña tiene que tener al menos 10 caracteres.' });
    const sal = crypto.randomBytes(16).toString('hex');
    usuario = { sal, hash: hashClave(n, sal), creado: ahora() };
    guardar('usuario.json', usuario);
    try { fs.unlinkSync(ruta('CLAVE-INICIAL.txt')); } catch (e) { }
    for (const k of sesiones.keys()) if (k !== token) sesiones.delete(k);
    return json(res, 200, { ok: true });
  }
  if (m === 'GET' && p === '/api/admin/exportar.csv') {
    const filas = [['Número', 'Creado', 'Estado', 'Cliente', 'Teléfono', 'Email', 'Entrega', 'Dirección', 'Fecha', 'Franja', 'Productos', 'Subtotal', 'Envío', 'Total', 'Notas cliente', 'Nota interna']];
    for (const x of bandeja.pedidos) {
      const c = x.cliente;
      filas.push([x.numero, new Date(x.creado).toLocaleString('es-ES'), x.estado, c.nombre, c.telefono, c.email, c.entrega, c.direccion, c.fecha, c.franja,
        x.lineas.map((l) => `${l.cant} x ${l.nombre} (${l.detalle})`).join(' | '), String(x.subtotal).replace('.', ','), String(x.envio).replace('.', ','), String(x.total).replace('.', ','), c.notas, x.nota]);
    }
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="pedidos-dulce-gracia.csv"', 'Cache-Control': 'no-store' });
    return res.end(csv(filas));
  }
  return json(res, 404, { error: 'No existe' });
}

/* ---------- Archivos de la web ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const CABECERAS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};
function archivo(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/admin') { res.writeHead(301, { Location: '/admin/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  let completo;
  if (p.startsWith('/subidas/')) completo = path.join(SUBIDAS, path.basename(p));
  else {
    const permitido = /^\/([a-z0-9-]+\.html|(css|js|fuentes|img|admin)\/[a-z0-9._-]+)$/i.test(p);
    if (!permitido) return no(res);
    completo = path.join(RAIZ, p);
  }
  if (!completo.startsWith(RAIZ) && !completo.startsWith(SUBIDAS)) return no(res);
  fs.stat(completo, (err, st) => {
    if (err || !st.isFile()) return no(res);
    const ext = path.extname(completo).toLowerCase();
    res.writeHead(200, Object.assign({ 'Content-Type': TIPOS[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600' }, CABECERAS));
    fs.createReadStream(completo).pipe(res);
  });
}
function no(res) {
  res.writeHead(404, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, CABECERAS));
  res.end('<!DOCTYPE html><meta charset="utf-8"><title>No encontrado</title><link rel="stylesheet" href="/css/fuentes.css"><link rel="stylesheet" href="/css/estilo.css"><div class="no-encontrada"><div><h1>Esta página no existe</h1><p>No encontramos lo que buscas.</p><p><a class="btn" href="/">Volver al inicio</a></p></div></div>');
}

/* ---------- Servidor ---------- */
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname.startsWith('/api/')) {
      let b = {};
      if (req.method === 'POST' || req.method === 'PUT') {
        if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'Formato no válido' });
        b = await cuerpo(req);
      }
      if (url.pathname.startsWith('/api/admin/')) {
        if (req.method !== 'GET' && req.headers['x-almibar'] !== '1') return json(res, 403, { error: 'Petición no permitida' });
        return await rutasPanel(req, res, url, b);
      }
      const f = rutasPublicas[req.method + ' ' + url.pathname];
      if (!f) return json(res, 404, { error: 'No existe' });
      if (req.method === 'POST' && demasiados(ipDe(req))) return json(res, 429, { error: 'Has enviado muchas cosas seguidas. Espera unos minutos, por favor.' });
      return await f(req, res, b);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'No permitido' });
    archivo(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: e.message === 'Demasiado grande' || e.message === 'Datos no válidos' ? e.message : 'Error del servidor' });
  }
}).listen(PUERTO, () => console.log('Dulce Gracia en http://localhost:' + PUERTO + '  ·  panel: http://localhost:' + PUERTO + '/admin'));
