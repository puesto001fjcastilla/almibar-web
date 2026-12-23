/* Dulce Gracia · panel de administración.
   Habla con el servidor por /api/admin/... Necesita sesión (contraseña). */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clon = (o) => JSON.parse(JSON.stringify(o));
  const P = window.Precios, eur = P.euros;
  const slug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'nuevo-' + Math.random().toString(36).slice(2, 6);
  const app = $('#app');
  let S = null, T = null, sucio = null;
  let vista = location.hash.slice(1) || 'pedidos';
  const abiertos = new Set();
  const filtros = { pedidos: 'activos', presupuestos: 'activos', mensajes: 'activos', q: '' };

  /* ---------- Servidor ---------- */
  async function api(m, u, b) {
    const r = await fetch(u, { method: m, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-Almibar': '1' }, body: b ? JSON.stringify(b) : undefined });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && u !== '/api/admin/entrar') { entrar('Tu sesión ha caducado. Vuelve a entrar.'); throw new Error('Sesión caducada'); }
    if (!r.ok) throw new Error(j.error || 'No se ha podido guardar');
    return j;
  }
  async function iniciar() {
    try {
      const r = await fetch('/api/admin/todo', { credentials: 'same-origin' });
      if (r.status === 401) return entrar();
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error();
      S = await r.json(); T = clon(S.tienda); pintar();
    } catch (e) { sinServidor(); }
  }
  async function recargar() { const r = await fetch('/api/admin/todo', { credentials: 'same-origin' }); if (r.ok) { S = await r.json(); if (!sucio) T = clon(S.tienda); } }
  function sinServidor() {
    app.innerHTML = `<div class="entrar"><div class="caja"><h1>Panel de Dulce Gracia</h1>
      <p>El panel necesita que la web esté funcionando en su servidor (con Node.js). Aquí se ve solo la vista previa de la tienda.</p>
      <p>Para usarlo en tu ordenador: abre una terminal en la carpeta de la web, escribe <b>npm install</b> y luego <b>npm start</b>, y entra en <b>http://localhost:4190/admin</b>. Los pasos completos están en el archivo LEEME.md.</p>
      <a class="btn" href="../index.html">Ver la tienda</a></div></div>`;
  }
  function entrar(msg) {
    app.innerHTML = `<div class="entrar"><form class="caja" id="f"><h1>Panel de Dulce Gracia</h1>${msg ? `<div class="aviso">${esc(msg)}</div>` : ''}
      <div class="campo"><label for="clave">Contraseña</label><input id="clave" type="password" autocomplete="current-password" required></div>
      <div id="estado" aria-live="polite"></div><button class="btn rojo" style="width:100%">Entrar</button>
      <p class="ayuda" style="margin-top:14px">La primera contraseña está en el archivo datos/CLAVE-INICIAL.txt del servidor. Si fallas 5 veces, el panel se bloquea 15 minutos.</p></form></div>`;
    $('#clave').focus();
    $('#f').addEventListener('submit', async (e) => {
      e.preventDefault();
      try { await api('POST', '/api/admin/entrar', { clave: $('#clave').value }); iniciar(); }
      catch (err) { $('#estado').innerHTML = `<div class="aviso error">${esc(err.message)}</div>`; $('#clave').select(); }
    });
  }
  let tt;
  function toast(t, malo) {
    let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = t; el.style.background = malo ? 'var(--rojo)' : ''; el.style.color = malo ? '#fff' : ''; el.classList.add('ver');
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove('ver'), 3200);
  }

  /* ---------- Estructura ---------- */
  const SECC = [['inicio', 'Resumen'], ['pedidos', 'Pedidos'], ['presupuestos', 'Presupuestos'], ['mensajes', 'Mensajes'], 0, ['productos', 'Productos'], ['categorias', 'Categorías'],
    ['servicios', 'Celebraciones'], ['tarta', 'Tarta a medida'], 0, ['ajustes', 'Ajustes de la tienda'], ['email', 'Avisos por email'], ['cuenta', 'Cuenta']];
  const nuevos = (t) => S.bandeja[t].filter((x) => x.estado === 'nuevo').length;
  function pintar() {
    if (!secciones[vista]) vista = 'inicio';
    app.innerHTML = `<div class="panel"><nav class="lateral" aria-label="Secciones"><a class="logo" href="../index.html"><i aria-hidden="true">A</i>Dulce Gracia</a>
      ${SECC.map((s) => s ? `<button data-ir="${s[0]}"${vista === s[0] ? ' aria-current="page"' : ''}>${s[1]}${['pedidos', 'presupuestos', 'mensajes'].includes(s[0]) && nuevos(s[0]) ? `<b>${nuevos(s[0])}</b>` : ''}</button>` : '<div class="sep"></div>').join('')}
      <div class="sep"></div><a href="../index.html" target="_blank" rel="noopener">Ver la web ↗</a></nav><main class="contenido" id="c"></main></div>`;
    $$('[data-ir]').forEach((b) => b.addEventListener('click', () => ir(b.dataset.ir)));
    secciones[vista]($('#c'));
  }
  function ir(v) {
    if (sucio && !confirm('Tienes cambios sin guardar en «' + sucio + '». ¿Salir sin guardarlos?')) return;
    sucio = null; T = clon(S.tienda); vista = v; history.replaceState(null, '', '#' + v); pintar(); scrollTo(0, 0);
  }
  addEventListener('beforeunload', (e) => { if (sucio) { e.preventDefault(); e.returnValue = ''; } });
  function marcar(parte) {
    if (!parte) return;
    sucio = parte;
    const c = $('#c'); if (!c || $('.pendiente', c)) return;
    c.insertAdjacentHTML('beforeend', `<div class="pendiente"><span>Tienes cambios sin guardar</span><span style="display:flex;gap:8px"><button class="btn peq blanco" id="descartar">Deshacer</button><button class="btn peq rojo" id="guardar">Guardar cambios</button></span></div>`);
    $('#guardar').addEventListener('click', () => guardarParte(parte === 'email' ? 'ajustes' : parte));
    $('#descartar').addEventListener('click', () => { sucio = null; T = clon(S.tienda); pintar(); });
  }
  async function guardarParte(parte) {
    try {
      const r = await api('PUT', '/api/admin/tienda/' + parte, { datos: T[parte] });
      S.tienda = r.tienda; T = clon(r.tienda); sucio = null; pintar(); toast('¡Guardado! Ya se ve en la web.');
    } catch (e) { toast(e.message, true); }
  }

  /* Tabla editable genérica. cols: {k, l, t: text|num|color|sel|check|area|lineas, o:[[valor, texto]]} */
  function editor(cont, filas, cols, parte, nuevo) {
    const campo = (c, v, i) => {
      const a = `data-i="${i}" data-k="${c.k}" aria-label="${esc(c.l)}"`;
      if (c.t === 'check') return `<input type="checkbox" ${a}${v ? ' checked' : ''}>`;
      if (c.t === 'sel') return `<select ${a}>${c.o.map(([x, n]) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
      if (c.t === 'area' || c.t === 'lineas') return `<textarea ${a}>${esc(c.t === 'lineas' ? (v || []).join('\n') : v)}</textarea>`;
      if (c.t === 'color') return `<input type="color" ${a} value="${esc(v || '#ffffff')}">`;
      if (c.t === 'num') return `<input type="number" step="0.01" min="0" inputmode="decimal" ${a} value="${esc(v ?? 0)}">`;
      return `<input ${a} value="${esc(v)}">`;
    };
    const dibuja = () => {
      cont.innerHTML = `<div class="scroll"><table class="tabla"><thead><tr>${cols.map((c) => `<th>${esc(c.l)}</th>`).join('')}<th><span class="oculto">Mover o quitar</span></th></tr></thead>
        <tbody>${filas.map((f, i) => `<tr>${cols.map((c) => `<td${c.w ? ` style="min-width:${c.w}px"` : ''}>${campo(c, f[c.k], i)}</td>`).join('')}
        <td style="white-space:nowrap"><button type="button" class="iconbtn" data-sube="${i}" aria-label="Subir">↑</button> <button type="button" class="iconbtn" data-quita="${i}" aria-label="Quitar">✕</button></td></tr>`).join('')}</tbody></table></div>
        <p><button type="button" class="btn peq blanco" data-anade>+ Añadir</button></p>`;
    };
    cont.addEventListener('input', (e) => {
      const el = e.target, i = el.dataset.i, k = el.dataset.k; if (i === undefined) return;
      const c = cols.find((x) => x.k === k), f = filas[+i];
      f[k] = c.t === 'check' ? el.checked : c.t === 'num' ? parseFloat(el.value) || 0 : c.t === 'lineas' ? el.value.split('\n').map((s) => s.trim()).filter(Boolean) : el.value;
      if (f._nuevo && (k === 'n' || k === 'nombre')) f.id = slug(el.value);
      marcar(parte);
    });
    cont.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sube !== undefined) { const i = +b.dataset.sube; if (i > 0) { [filas[i - 1], filas[i]] = [filas[i], filas[i - 1]]; dibuja(); marcar(parte); } }
      if (b.dataset.quita !== undefined) { if (confirm('¿Quitar esta fila?')) { filas.splice(+b.dataset.quita, 1); dibuja(); marcar(parte); } }
      if (b.dataset.anade !== undefined) { filas.push(Object.assign({ _nuevo: true }, nuevo())); dibuja(); marcar(parte); }
    });
    dibuja();
  }
  const COLS = [['amarillo', 'Mantequilla'], ['rojo', 'Rosa empolvado'], ['azul', 'Salvia'], ['menta', 'Piedra']];

  /* ---------- Bandeja: pedidos, presupuestos y mensajes ---------- */
  const ESTADOS = { pedidos: ['nuevo', 'confirmado', 'preparando', 'listo', 'entregado', 'anulado'], presupuestos: ['nuevo', 'respondido', 'aceptado', 'descartado'], mensajes: ['nuevo', 'respondido', 'archivado'] };
  const CERRADOS = ['entregado', 'anulado', 'descartado', 'archivado', 'aceptado'];
  const fechaHora = (s) => new Date(s).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const wa = (t) => { const d = String(t || '').replace(/\D/g, ''); return d ? 'https://wa.me/' + (d.length === 9 ? '34' + d : d) : ''; };
  function contactos(x, asunto) {
    const w = wa(x.telefono);
    return `${w ? `<a class="btn peq menta" href="${esc(w)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${x.telefono ? `<a class="btn peq blanco" href="tel:${esc(x.telefono.replace(/\s/g, ''))}">Llamar ${esc(x.telefono)}</a>` : ''}
      ${x.email ? `<a class="btn peq blanco" href="mailto:${esc(x.email)}?subject=${encodeURIComponent(asunto)}">Email</a>` : ''}`;
  }
  function bandeja(tipo, c) {
    const titulo = { pedidos: 'Pedidos', presupuestos: 'Presupuestos', mensajes: 'Mensajes' }[tipo];
    const f = filtros[tipo], q = filtros.q.toLowerCase();
    let ls = S.bandeja[tipo].filter((x) => f === 'todos' ? true : f === 'activos' ? !CERRADOS.includes(x.estado) : x.estado === f);
    if (q) ls = ls.filter((x) => JSON.stringify(x).toLowerCase().includes(q));
    if (tipo === 'pedidos' && f !== 'todos') ls = ls.slice().sort((a, b) => a.cliente.fecha.localeCompare(b.cliente.fecha));
    const chips = [['activos', 'Pendientes'], ...ESTADOS[tipo].map((e) => [e, e[0].toUpperCase() + e.slice(1)]), ['todos', 'Todos']];
    c.innerHTML = `<h1>${titulo}</h1>
      <div class="barra"><div class="chips" style="margin:0">${chips.map(([v, n]) => `<button class="chip" data-f="${v}" aria-pressed="${f === v}">${n}</button>`).join('')}</div>
      <input class="buscar" id="q" type="search" placeholder="Buscar nombre, teléfono, número…" value="${esc(filtros.q)}" aria-label="Buscar">
      ${tipo === 'pedidos' ? '<a class="btn peq azul" href="/api/admin/exportar.csv">Descargar Excel</a>' : ''}</div>
      <div id="lista">${ls.length ? ls.map((x) => item(tipo, x)).join('') : '<p>No hay nada aquí ahora mismo.</p>'}</div>`;
    $$('[data-f]', c).forEach((b) => b.addEventListener('click', () => { filtros[tipo] = b.dataset.f; bandeja(tipo, c); }));
    $('#q').addEventListener('input', (e) => { filtros.q = e.target.value; const p = e.target.selectionStart; bandeja(tipo, c); $('#q').focus(); $('#q').setSelectionRange(p, p); });
    $$('details.item', c).forEach((d) => d.addEventListener('toggle', () => d.open ? abiertos.add(d.dataset.id) : abiertos.delete(d.dataset.id)));
    $$('[data-estado]', c).forEach((s) => s.addEventListener('change', () => cambiar(tipo, s.dataset.estado, { estado: s.value })));
    $$('[data-nota]', c).forEach((b) => b.addEventListener('click', () => cambiar(tipo, b.dataset.nota, { nota: $('#nota-' + b.dataset.nota).value }, 'Nota guardada')));
    $$('[data-borra]', c).forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('¿Borrar para siempre? No se puede deshacer.')) return;
      try { await api('DELETE', `/api/admin/${tipo}/${b.dataset.borra}`); S.bandeja[tipo] = S.bandeja[tipo].filter((x) => x.id !== b.dataset.borra); pintar(); toast('Borrado'); } catch (e) { toast(e.message, true); }
    }));
    $$('[data-imprime]', c).forEach((b) => b.addEventListener('click', () => {
      const d = b.closest('.item'); d.classList.add('imprimir'); d.open = true; print(); d.classList.remove('imprimir');
    }));
  }
  async function cambiar(tipo, idx, datos, msg) {
    try {
      const r = await api('PUT', `/api/admin/${tipo}/${idx}`, datos);
      const i = S.bandeja[tipo].findIndex((x) => x.id === idx); S.bandeja[tipo][i] = r.item;
      pintar(); toast(msg || 'Estado cambiado a «' + r.item.estado + '»');
    } catch (e) { toast(e.message, true); }
  }
  function item(tipo, x) {
    const sel = `<label class="etiqueta" for="est-${x.id}">Estado</label> <select id="est-${x.id}" data-estado="${x.id}" style="min-height:44px;border:2px solid var(--borde);border-radius:10px;padding:4px 10px;background:var(--carta)">${ESTADOS[tipo].map((e) => `<option${e === x.estado ? ' selected' : ''}>${e}</option>`).join('')}</select>`;
    const nota = `<div class="campo" style="margin-top:14px"><label for="nota-${x.id}">Nota interna (solo la ves tú)</label><textarea id="nota-${x.id}">${esc(x.nota)}</textarea></div>
      <div class="acciones"><button class="btn peq" data-nota="${x.id}">Guardar nota</button>${tipo === 'pedidos' ? `<button class="btn peq blanco" data-imprime="${x.id}">Imprimir</button>` : ''}<button class="btn peq blanco" data-borra="${x.id}">Borrar</button></div>`;
    const pill = `<span class="estado e-${esc(x.estado)}">${esc(x.estado)}</span>`;
    const op = abiertos.has(x.id) ? ' open' : '';
    if (tipo === 'pedidos') {
      const c = x.cliente;
      return `<details class="item" data-id="${x.id}"${op}><summary><span class="num">${esc(x.numero)}</span>
        <span class="quien">${esc(c.nombre)}<small>${esc(P.bonita(c.fecha))} · ${esc(c.franja)} · ${c.entrega === 'envio' ? 'a domicilio' : 'recogida'}</small></span>
        <span style="text-align:right">${pill}<br><b>${eur(x.total)}</b></span></summary>
        <div class="cuerpo"><div class="grid2"><div><h3>Productos</h3><ul class="lineas-ped">${x.lineas.map((l) => `<li><b>${l.cant} × ${esc(l.nombre)}</b> — ${eur(l.total)}<br><span class="ayuda">${esc(l.detalle)}</span></li>`).join('')}</ul>
          <p>Productos ${eur(x.subtotal)} · Entrega ${eur(x.envio)} · <b>Total ${eur(x.total)}</b> (paga al ${c.entrega === 'envio' ? 'recibir' : 'recoger'})</p></div>
          <div><h3>Cliente</h3><p>${esc(c.nombre)}<br>${esc(c.telefono)}<br>${esc(c.email)}<br>${c.entrega === 'envio' ? 'Entregar en: ' + esc(c.direccion) : 'Recoge en el obrador'}<br>Pedido hecho el ${fechaHora(x.creado)}</p>
          ${c.notas ? `<div class="aviso">Notas y alergias: ${esc(c.notas)}</div>` : ''}<div class="acciones">${contactos(c, 'Tu pedido ' + x.numero + ' en Dulce Gracia')}</div></div></div>
          <p style="margin-top:14px">${sel}</p>${nota}</div></details>`;
    }
    if (tipo === 'presupuestos') {
      return `<details class="item" data-id="${x.id}"${op}><summary><span class="num">${esc(x.servicioNombre)}</span>
        <span class="quien">${esc(x.nombre)}<small>Para el ${esc(P.bonita(x.fecha))}${x.invitados ? ' · ' + x.invitados + ' invitados' : ''} · recibido ${fechaHora(x.creado)}</small></span>${pill}</summary>
        <div class="cuerpo"><p style="white-space:pre-wrap">${esc(x.mensaje || 'Sin detalles')}</p><p>${esc(x.telefono)} · ${esc(x.email)}</p>
        <div class="acciones">${contactos(x, 'Presupuesto de ' + x.servicioNombre + ' · Dulce Gracia')}</div><p style="margin-top:14px">${sel}</p>${nota}</div></details>`;
    }
    return `<details class="item" data-id="${x.id}"${op}><summary><span class="num">${esc(x.nombre)}</span>
      <span class="quien">${esc(String(x.mensaje).slice(0, 90))}<small>${fechaHora(x.creado)}</small></span>${pill}</summary>
      <div class="cuerpo"><p style="white-space:pre-wrap">${esc(x.mensaje)}</p><p>${esc(x.email)}${x.telefono ? ' · ' + esc(x.telefono) : ''}</p>
      <div class="acciones">${contactos(x, 'Respuesta de Dulce Gracia')}</div><p style="margin-top:14px">${sel}</p>${nota}</div></details>`;
  }

  /* ---------- Productos ---------- */
  let filtroCat = '';
  const mini = (p) => `<div class="mini-ilus">${p.foto ? `<img src="/${esc(p.foto)}" alt="">` : window.dibujo(p.ilus)}</div>`;
  function productos(c) {
    const ls = T.productos.filter((p) => (!filtroCat || p.cat === filtroCat) && (!filtros.q || p.nombre.toLowerCase().includes(filtros.q.toLowerCase())));
    c.innerHTML = `<h1>Productos</h1>
      <div class="barra"><input class="buscar" id="q" type="search" placeholder="Buscar producto…" value="${esc(filtros.q)}" aria-label="Buscar producto">
        <select id="fc" class="buscar" style="flex:0 1 220px" aria-label="Categoría"><option value="">Todas las categorías</option>${T.categorias.map((k) => `<option value="${esc(k.id)}"${filtroCat === k.id ? ' selected' : ''}>${esc(k.nombre)}</option>`).join('')}</select>
        <button class="btn peq rojo" id="nuevo">+ Añadir producto</button></div>
      <div class="scroll"><table class="tabla"><thead><tr><th></th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Favorito</th><th>A la venta</th><th></th></tr></thead><tbody>
      ${ls.map((p) => `<tr><td>${mini(p)}</td><td><b>${esc(p.nombre)}</b><br><span class="ayuda">${p.variantes.map((v) => esc(v.n)).join(' · ')}</span></td>
        <td>${esc((T.categorias.find((k) => k.id === p.cat) || {}).nombre || '¿?')}</td><td>${eur(Math.min(...p.variantes.map((v) => v.p)))}</td>
        <td><input type="checkbox" data-dest="${esc(p.id)}"${p.destacado ? ' checked' : ''} aria-label="Favorito"></td>
        <td><input type="checkbox" data-act="${esc(p.id)}"${p.activo !== false ? ' checked' : ''} aria-label="A la venta"></td>
        <td><button class="btn peq blanco" data-edita="${esc(p.id)}">Editar</button></td></tr>`).join('') || '<tr><td colspan="7">No hay productos con ese filtro.</td></tr>'}
      </tbody></table></div><p class="ayuda" style="margin-top:12px">Quita «A la venta» para ocultar un producto sin borrarlo. Los «Favoritos» salen en la portada.</p>`;
    $('#q').addEventListener('input', (e) => { filtros.q = e.target.value; productos(c); $('#q').focus(); });
    $('#fc').addEventListener('change', (e) => { filtroCat = e.target.value; productos(c); });
    $('#nuevo').addEventListener('click', () => fichaProducto(null));
    $$('[data-edita]', c).forEach((b) => b.addEventListener('click', () => fichaProducto(b.dataset.edita)));
    const toggle = async (idp, k, v) => { const p = T.productos.find((x) => x.id === idp); p[k] = v; await guardarProductos(); };
    $$('[data-dest]', c).forEach((x) => x.addEventListener('change', () => toggle(x.dataset.dest, 'destacado', x.checked)));
    $$('[data-act]', c).forEach((x) => x.addEventListener('change', () => toggle(x.dataset.act, 'activo', x.checked)));
  }
  async function guardarProductos() {
    try { const r = await api('PUT', '/api/admin/tienda/productos', { datos: T.productos }); S.tienda = r.tienda; T = clon(r.tienda); pintar(); toast('¡Guardado! Ya se ve en la web.'); return true; }
    catch (e) { toast(e.message, true); T = clon(S.tienda); return false; }
  }
  const TIPOS_DIB = [['tarta', 'Tarta'], ['cupcake', 'Cupcake'], ['galleta', 'Galleta'], ['macaron', 'Macarons'], ['bolsa', 'Bolsa'], ['tableta', 'Tableta'], ['bote', 'Bote'], ['molde', 'Molde'], ['manga', 'Manga'], ['giratorio', 'Plato giratorio']];
  function fichaProducto(idp) {
    const orig = idp ? T.productos.find((x) => x.id === idp) : null;
    const p = orig ? clon(orig) : { id: '', cat: filtroCat || T.categorias[0]?.id, nombre: '', desc: '', variantes: [{ n: 'Unidad', p: 10 }], alergenos: [], ilus: { t: 'tarta', a: '#ffffff', b: '#ffd23f', c: '#ff3b2f' }, foto: '', destacado: false, activo: true };
    const dlg = document.createElement('dialog');
    dlg.innerHTML = `<form method="dialog" id="fp"><h2>${orig ? 'Editar producto' : 'Producto nuevo'}</h2>
      <div class="grid2"><div>
        <div class="campo"><label for="p-nombre">Nombre</label><input id="p-nombre" required maxlength="80" value="${esc(p.nombre)}"></div>
        <div class="campo"><label for="p-cat">Categoría</label><select id="p-cat">${T.categorias.map((k) => `<option value="${esc(k.id)}"${k.id === p.cat ? ' selected' : ''}>${esc(k.nombre)}</option>`).join('')}</select></div>
        <div class="campo"><label for="p-desc">Descripción</label><textarea id="p-desc" maxlength="600">${esc(p.desc)}</textarea></div>
      </div><div>
        <span class="etiqueta">Foto o dibujo</span>
        <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;margin:8px 0 14px"><div class="ilus-prev" id="prev"></div>
          <div style="display:grid;gap:8px"><label class="btn peq blanco" style="position:relative">Subir foto<input type="file" id="p-foto" accept="image/jpeg,image/png,image/webp" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
          <button type="button" class="btn peq blanco" id="quitafoto">Usar dibujo</button><span class="ayuda" id="estfoto"></span></div></div>
        <div id="ops-dib" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">
          <div class="campo" style="margin:0"><label for="p-t">Dibujo</label><select id="p-t" style="min-height:44px;border:2px solid var(--borde);border-radius:10px;padding:4px 8px;background:var(--carta)">${TIPOS_DIB.map(([v, n]) => `<option value="${v}"${p.ilus.t === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
          ${['a', 'b', 'c'].map((k, i) => `<label class="etiqueta" style="display:grid;gap:4px;font-size:14px">Color ${i + 1}<input type="color" id="p-${k}" value="${esc(p.ilus[k])}" style="width:54px;height:44px;border:2px solid var(--borde);border-radius:10px;padding:2px"></label>`).join('')}
        </div></div></div>
      <h3 style="margin-top:12px">Precios</h3><p class="ayuda">Un precio por cada tamaño o formato (por ejemplo «6 raciones» y «10 raciones»). Con IVA.</p><div id="vars"></div>
      <h3>Alérgenos</h3><div class="alerg">${S.alergenos.map((a) => `<label><input type="checkbox" value="${esc(a)}"${p.alergenos.includes(a) ? ' checked' : ''}> ${esc(a)}</label>`).join('')}</div>
      <label class="casilla"><input type="checkbox" id="p-dest"${p.destacado ? ' checked' : ''}> Favorito (sale en la portada)</label>
      <label class="casilla"><input type="checkbox" id="p-act"${p.activo !== false ? ' checked' : ''}> A la venta</label>
      <div id="estp" aria-live="polite"></div>
      <div class="acciones" style="justify-content:space-between"><span style="display:flex;gap:8px"><button class="btn rojo" value="guardar" id="pg">Guardar producto</button><button class="btn blanco" value="cancelar" formnovalidate>Cancelar</button></span>
        ${orig ? '<button type="button" class="btn peq blanco" id="pborra">Borrar producto</button>' : ''}</div></form>`;
    document.body.append(dlg);
    const prev = () => {
      $('#prev', dlg).innerHTML = p.foto ? `<img src="/${esc(p.foto)}" alt="Foto del producto">` : window.dibujo(p.ilus);
      $('#ops-dib', dlg).style.opacity = p.foto ? '.4' : '1';
    };
    editor($('#vars', dlg), p.variantes, [{ k: 'n', l: 'Formato' }, { k: 'p', l: 'Precio (€)', t: 'num' }], null, () => ({ n: '', p: 0 }));
    ['t', 'a', 'b', 'c'].forEach((k) => $('#p-' + k, dlg).addEventListener('input', (e) => { p.ilus[k] = e.target.value; prev(); }));
    $('#quitafoto', dlg).addEventListener('click', () => { p.foto = ''; prev(); });
    $('#p-foto', dlg).addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      $('#estfoto', dlg).textContent = 'Subiendo…';
      try { const datos = await reducir(f); const r = await api('POST', '/api/admin/foto', { datos }); p.foto = r.ruta; prev(); $('#estfoto', dlg).textContent = 'Foto lista. Guarda el producto.'; }
      catch (err) { $('#estfoto', dlg).textContent = err.message; }
    });
    if (orig) $('#pborra', dlg).addEventListener('click', async () => {
      if (!confirm('¿Borrar «' + p.nombre + '» para siempre? Si solo quieres ocultarlo, quita «A la venta».')) return;
      T.productos = T.productos.filter((x) => x.id !== orig.id); if (await guardarProductos()) dlg.close();
    });
    dlg.addEventListener('close', () => dlg.remove());
    $('#fp', dlg).addEventListener('submit', async (e) => {
      if (e.submitter?.value !== 'guardar') return;
      e.preventDefault();
      p.nombre = $('#p-nombre', dlg).value.trim(); p.cat = $('#p-cat', dlg).value; p.desc = $('#p-desc', dlg).value.trim();
      p.alergenos = $$('.alerg input:checked', dlg).map((x) => x.value); p.destacado = $('#p-dest', dlg).checked; p.activo = $('#p-act', dlg).checked;
      p.variantes = p.variantes.filter((v) => v.n.trim()).map((v) => ({ n: v.n, p: v.p }));
      if (!p.nombre) { $('#estp', dlg).innerHTML = '<div class="aviso error">Ponle un nombre.</div>'; return; }
      if (!p.variantes.length) { $('#estp', dlg).innerHTML = '<div class="aviso error">Añade al menos un precio.</div>'; return; }
      if (!orig) { let base = slug(p.nombre), n = 2; p.id = base; while (T.productos.some((x) => x.id === p.id)) p.id = base + '-' + n++; T.productos.push(p); }
      else T.productos[T.productos.findIndex((x) => x.id === orig.id)] = p;
      if (await guardarProductos()) dlg.close();
    });
    prev(); dlg.showModal();
  }
  function reducir(file) {
    return new Promise((ok, mal) => {
      if (file.size > 25 * 1024 * 1024) return mal(new Error('La foto pesa demasiado.'));
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1400, k = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
        ok(cv.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => mal(new Error('No se puede leer esa imagen.'));
      img.src = u;
    });
  }

  /* ---------- Formularios de ajustes (campos con data-r="ruta.del.dato") ---------- */
  const leerR = (o, r) => r.split('.').reduce((x, k) => (x || {})[k], o);
  const ponerR = (o, r, v) => { const ks = r.split('.'), u = ks.pop(); ks.reduce((x, k) => (x[k] = x[k] || {}), o)[u] = v; };
  const inp = (r, l, t = 'text', ayuda = '') => {
    const v = leerR(T.ajustes, r);
    if (t === 'check') return `<label class="casilla"><input type="checkbox" data-r="${r}"${v ? ' checked' : ''}> <span><b>${l}</b>${ayuda ? `<br><span class="ayuda">${ayuda}</span>` : ''}</span></label>`;
    const id = 'a-' + r.replace(/\./g, '-');
    const campo = t === 'area' ? `<textarea id="${id}" data-r="${r}">${esc(v)}</textarea>` : `<input id="${id}" data-r="${r}" type="${t === 'num' ? 'number' : t}"${t === 'num' ? ' step="0.01" min="0" inputmode="decimal"' : ''}${t === 'password' ? ' autocomplete="new-password"' : ''} value="${esc(v)}">`;
    return `<div class="campo"><label for="${id}">${l}</label>${campo}${ayuda ? `<span class="ayuda">${ayuda}</span>` : ''}</div>`;
  };
  function enlazar(c, parte) {
    c.addEventListener('input', (e) => {
      const el = e.target, r = el.dataset.r; if (!r) return;
      ponerR(T.ajustes, r, el.type === 'checkbox' ? el.checked : el.type === 'number' ? parseFloat(el.value) || 0 : el.value);
      marcar(parte);
    });
  }

  /* ---------- Secciones ---------- */
  const secciones = {
    inicio(c) {
      const hoy = P.iso(new Date()), man = P.iso(new Date(Date.now() + 864e5));
      const act = S.bandeja.pedidos.filter((x) => !CERRADOS.includes(x.estado));
      const para = (d) => act.filter((x) => x.cliente.fecha === d);
      c.innerHTML = `<h1>¡Hola! Esto es lo que hay</h1>
        ${S.claveInicial ? '<div class="aviso error">Sigues con la contraseña inicial. Cámbiala en «Cuenta» antes de publicar la web.</div>' : ''}
        ${!T.ajustes.email?.activo ? '<div class="aviso">Los avisos por email están apagados: no te enterarás de los pedidos nuevos si no entras aquí. Actívalos en «Avisos por email».</div>' : ''}
        ${!T.ajustes.pedidosAbiertos ? '<div class="aviso">La tienda está cerrada: nadie puede hacer pedidos. Ábrela en «Ajustes de la tienda».</div>' : ''}
        <div class="cifras">
          <div class="cifra fondo-rojo" style="color:#fff"><b>${nuevos('pedidos')}</b>pedidos nuevos</div>
          <div class="cifra fondo-amarillo"><b>${para(hoy).length}</b>para hoy</div>
          <div class="cifra fondo-menta"><b>${para(man).length}</b>para mañana</div>
          <div class="cifra fondo-azul" style="color:#fff"><b>${eur(act.reduce((s, x) => s + x.total, 0))}</b>pendiente de cobrar</div>
          <div class="cifra" style="background:#fff"><b>${nuevos('presupuestos') + nuevos('mensajes')}</b>presupuestos y mensajes nuevos</div></div>
        <h2>Próximas entregas</h2>
        ${act.length ? `<div class="scroll"><table class="tabla"><thead><tr><th>Día</th><th>Pedido</th><th>Cliente</th><th>Entrega</th><th>Estado</th><th>Total</th></tr></thead><tbody>
          ${act.slice().sort((a, b) => a.cliente.fecha.localeCompare(b.cliente.fecha)).slice(0, 12).map((x) => `<tr><td>${esc(P.bonita(x.cliente.fecha))}</td><td>${esc(x.numero)}</td><td>${esc(x.cliente.nombre)}</td><td>${x.cliente.entrega === 'envio' ? 'Domicilio' : 'Recogida'} · ${esc(x.cliente.franja.split(' ')[0])}</td><td><span class="estado e-${esc(x.estado)}">${esc(x.estado)}</span></td><td>${eur(x.total)}</td></tr>`).join('')}
          </tbody></table></div><p><button class="btn" data-ir2="pedidos">Ver todos los pedidos</button></p>` : '<p>No hay pedidos pendientes. ¡Momento de inventar una tarta nueva!</p>'}`;
      $$('[data-ir2]', c).forEach((b) => b.addEventListener('click', () => ir(b.dataset.ir2)));
    },
    pedidos: (c) => bandeja('pedidos', c),
    presupuestos: (c) => bandeja('presupuestos', c),
    mensajes: (c) => bandeja('mensajes', c),
    productos,
    categorias(c) {
      c.innerHTML = `<h1>Categorías</h1><p>Las secciones de la tienda. El orden de aquí es el orden en la web.</p><div id="e"></div>
        <p class="ayuda">No borres una categoría que tenga productos: primero cámbialos de categoría.</p>`;
      editor($('#e'), T.categorias, [{ k: 'nombre', l: 'Nombre', w: 160 }, { k: 'texto', l: 'Frase corta', w: 240 }, { k: 'color', l: 'Color', t: 'sel', o: COLS }, { k: 'id', l: 'Código', w: 120 }], 'categorias',
        () => ({ id: '', nombre: '', texto: '', color: 'amarillo' }));
      $('#e').addEventListener('click', (e) => {
        const b = e.target.closest('[data-quita]'); if (!b) return;
        const k = T.categorias[+b.dataset.quita];
        if (k && S.tienda.productos.some((p) => p.cat === k.id)) { e.stopPropagation(); toast('«' + k.nombre + '» tiene productos. Cámbialos de categoría antes de borrarla.', true); }
      }, true);
    },
    servicios(c) {
      c.innerHTML = `<h1>Celebraciones</h1><p>Los servicios de la página Celebraciones. En «Incluye», una cosa por línea.</p><div id="e"></div>`;
      editor($('#e'), T.servicios, [{ k: 'nombre', l: 'Nombre', w: 150 }, { k: 'desde', l: 'Desde (€)', t: 'num', w: 90 }, { k: 'unidad', l: 'Por', w: 90 }, { k: 'texto', l: 'Descripción', t: 'area', w: 240 },
        { k: 'incluye', l: 'Incluye', t: 'lineas', w: 200 }, { k: 'color', l: 'Color', t: 'sel', o: COLS }, { k: 'activo', l: 'Visible', t: 'check' }], 'servicios',
        () => ({ id: '', nombre: '', desde: 0, unidad: 'evento', texto: '', incluye: [], color: 'amarillo', activo: true }));
    },
    tarta(c) {
      const t = T.tarta;
      c.innerHTML = `<h1>Tarta a medida</h1><p>Las opciones del configurador. El precio final = tamaño + bizcocho + relleno + extras.</p>
        <div class="bloque"><h2>Tamaños</h2><div id="e1"></div></div><div class="bloque"><h2>Bizcochos</h2><div id="e2"></div></div>
        <div class="bloque"><h2>Rellenos</h2><div id="e3"></div></div><div class="bloque"><h2>Colores de cobertura</h2><div id="e4"></div></div><div class="bloque"><h2>Extras</h2><div id="e5"></div></div>`;
      const n = () => ({ id: '', n: '', p: 0 });
      editor($('#e1'), t.tamanos, [{ k: 'n', l: 'Nombre' }, { k: 'raciones', l: 'Raciones' }, { k: 'p', l: 'Precio (€)', t: 'num' }, { k: 'pisos', l: 'Pisos del dibujo', t: 'sel', o: [[1, '1'], [2, '2'], [3, '3']] }], 'tarta', () => ({ id: '', n: '', raciones: '', p: 0, pisos: 1 }));
      editor($('#e2'), t.bizcochos, [{ k: 'n', l: 'Nombre' }, { k: 'p', l: 'Suplemento (€)', t: 'num' }, { k: 'color', l: 'Color', t: 'color' }], 'tarta', () => ({ id: '', n: '', p: 0, color: '#ffe8a8' }));
      editor($('#e3'), t.rellenos, [{ k: 'n', l: 'Nombre' }, { k: 'p', l: 'Suplemento (€)', t: 'num' }, { k: 'color', l: 'Color', t: 'color' }], 'tarta', () => ({ id: '', n: '', p: 0, color: '#f6ecd6' }));
      editor($('#e4'), t.coberturas, [{ k: 'n', l: 'Nombre' }, { k: 'color', l: 'Color', t: 'color' }], 'tarta', () => ({ id: '', n: '', color: '#ffffff' }));
      editor($('#e5'), t.extras, [{ k: 'n', l: 'Nombre' }, { k: 'p', l: 'Precio (€)', t: 'num' }], 'tarta', n);
      $('#e1').addEventListener('change', (e) => { if (e.target.dataset.k === 'pisos') { t.tamanos[+e.target.dataset.i].pisos = +e.target.value; marcar('tarta'); } });
      c.insertAdjacentHTML('beforeend', '<p class="ayuda">El dibujo de la web tiene preparados los extras con código topper, figuras, sprinkles, goteo y velas. Otros extras nuevos se cobran, pero no se dibujan.</p>');
    },
    ajustes(c) {
      const a = T.ajustes;
      c.innerHTML = `<h1>Ajustes de la tienda</h1>
        <div class="bloque caja"><h2>Pedidos</h2>${inp('pedidosAbiertos', 'Tienda abierta: se pueden hacer pedidos', 'check', 'Quítalo en vacaciones o si vas a tope.')}${inp('avisoCerrado', 'Mensaje cuando está cerrada')}
          <div class="grid2">${inp('antelacion.normal', 'Días de antelación (productos de la tienda)', 'num')}${inp('antelacion.tarta', 'Días de antelación (tarta a medida)', 'num')}</div>
          <span class="etiqueta">Días de la semana que cerráis</span><div class="alerg" style="margin:8px 0 16px">${P.DIAS.map((d, i) => `<label><input type="checkbox" data-dia="${i}"${(a.diasSemanaCerrado || []).includes(i) ? ' checked' : ''}> ${d}</label>`).join('')}</div>
          <span class="etiqueta">Días sueltos cerrados (festivos, vacaciones)</span>
          <div class="alerg" style="margin:8px 0">${(a.diasCerrados || []).map((d, i) => `<label>${esc(P.bonita(d))} ${d.slice(0, 4)} <button type="button" class="quitar" data-qd="${i}" aria-label="Quitar ${esc(d)}">✕</button></label>`).join('') || '<span class="ayuda">Ninguno</span>'}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><input type="date" id="nd" class="buscar" style="width:auto" aria-label="Día cerrado"><button type="button" class="btn peq blanco" id="anadir-dia">Añadir día</button></div></div>
        <div class="bloque caja"><h2>Entrega</h2>${inp('envio.activo', 'Hacemos entregas a domicilio', 'check')}
          <div class="grid2">${inp('envio.precio', 'Precio de la entrega (€)', 'num')}${inp('envio.gratisDesde', 'Gratis a partir de (€)', 'num', '0 = nunca gratis')}</div>
          ${inp('envio.zona', 'Zona de entrega')}${inp('recogida', 'Texto de recogida en el obrador', 'area')}</div>
        <div class="bloque caja"><h2>Textos de la web</h2>${inp('textos.heroTitulo', 'Título grande de la portada')}${inp('textos.heroSub', 'Frase de la portada', 'area')}
          ${inp('textos.cinta', 'Cinta en movimiento', 'text', 'Separa las frases con ·')}${inp('textos.nosotros', 'Texto de «Nosotros»', 'area')}</div>
        <div class="bloque caja"><h2>Contacto</h2><div class="grid2">${inp('contacto.negocio', 'Nombre del negocio')}${inp('contacto.telefono', 'Teléfono')}
          ${inp('contacto.whatsapp', 'WhatsApp (con 34 delante)', 'text', 'Ejemplo: 34600123456')}${inp('contacto.email', 'Email', 'email')}
          ${inp('contacto.direccion', 'Dirección')}${inp('contacto.horario', 'Horario')}${inp('contacto.instagram', 'Enlace de Instagram', 'url')}</div></div>
        <div class="bloque caja"><h2>Datos legales</h2><p class="ayuda">Salen en el aviso legal, la privacidad y las condiciones. La ley obliga a ponerlos en una tienda online.</p>
          <div class="grid2">${inp('legal.titular', 'Titular (tu nombre o el de la empresa)')}${inp('legal.nif', 'NIF o CIF')}${inp('legal.domicilio', 'Domicilio fiscal')}${inp('legal.registro', 'Datos del Registro Mercantil (solo sociedades)')}</div></div>
        <div class="bloque"><h2>Preguntas frecuentes</h2><div id="faq"></div></div>`;
      enlazar(c, 'ajustes');
      editor($('#faq'), a.faq, [{ k: 'p', l: 'Pregunta', w: 220 }, { k: 'r', l: 'Respuesta', t: 'area', w: 360 }], 'ajustes', () => ({ p: '', r: '' }));
      $$('[data-dia]', c).forEach((x) => x.addEventListener('change', () => { a.diasSemanaCerrado = $$('[data-dia]:checked', c).map((y) => +y.dataset.dia); marcar('ajustes'); }));
      $$('[data-qd]', c).forEach((b) => b.addEventListener('click', () => { a.diasCerrados.splice(+b.dataset.qd, 1); const s = sucio; secciones.ajustes(c); marcar(s || 'ajustes'); }));
      $('#anadir-dia').addEventListener('click', () => { const v = $('#nd').value; if (!v) return; a.diasCerrados = [...new Set([...(a.diasCerrados || []), v])].sort(); secciones.ajustes(c); marcar('ajustes'); });
    },
    email(c) {
      const e = T.ajustes.email = T.ajustes.email || {}, u = S.ultimoEnvio;
      c.innerHTML = `<h1>Avisos por email</h1>
        <p>Cuando alguien haga un pedido, pida presupuesto o escriba un mensaje, te llega un email con todo y un botón para abrir el panel. Si respondes a ese email, la respuesta le llega al cliente.</p>
        ${S.nodemailer ? '' : '<div class="aviso error">Falta instalar la pieza de correo en el servidor: ejecuta npm install en la carpeta de la web.</div>'}
        <div class="bloque caja">${inp('email.activo', 'Mandarme un email con cada pedido, presupuesto o mensaje', 'check')}
          ${inp('email.destino', 'Email donde quieres recibir los avisos', 'email', 'Si lo dejas vacío, se usa el email de contacto.')}
          ${inp('email.confirmarCliente', 'Mandar también un email al cliente confirmando que hemos recibido su pedido', 'check')}</div>
        <div class="bloque caja"><h2>Cuenta de correo que envía</h2>
          <p>Elige tu proveedor para rellenar lo técnico:</p>
          <div class="acciones" style="margin-bottom:18px">${[['Gmail', 'smtp.gmail.com', 465, true], ['Outlook', 'smtp-mail.outlook.com', 587, false], ['IONOS', 'smtp.ionos.es', 465, true], ['Hostinger', 'smtp.hostinger.com', 465, true]]
            .map(([n, h, p, s]) => `<button type="button" class="btn peq blanco" data-pre="${h}|${p}|${s}">${n}</button>`).join('')}</div>
          <div class="grid2">${inp('email.host', 'Servidor SMTP')}${inp('email.puerto', 'Puerto', 'num')}</div>
          ${inp('email.seguro', 'Conexión segura directa (SSL, puerto 465)', 'check', 'Desmárcalo si usas el puerto 587.')}
          <div class="grid2">${inp('email.usuario', 'Usuario (tu dirección de email)', 'email')}${inp('email.clave', 'Contraseña', 'password', 'En Gmail no vale tu contraseña normal: necesitas una «contraseña de aplicación».')}</div>
          ${inp('email.remitente', 'Dirección que aparece como remitente', 'email', 'Normalmente la misma que el usuario.')}
          <details class="pregunta" style="margin-top:10px"><summary>Cómo conseguir la contraseña de aplicación de Gmail</summary>
            <p>1. Entra en tu cuenta de Google y activa la verificación en dos pasos (Seguridad → Verificación en dos pasos).<br>2. Busca «Contraseñas de aplicaciones» en la página de tu cuenta.<br>3. Crea una con el nombre «Dulce Gracia». Google te enseña 16 letras.<br>4. Pégalas aquí en «Contraseña» y guarda. Esa contraseña solo sirve para enviar correo desde la web y puedes borrarla cuando quieras.</p></details></div>
        <div class="bloque caja"><h2>Comprobar</h2><p>Guarda primero y luego pulsa el botón: te llegará un email de prueba.</p>
          <button type="button" class="btn azul" id="probar">Enviarme un email de prueba</button>
          <p style="margin-top:16px"><b>Último envío:</b> ${u ? `${new Date(u.fecha).toLocaleString('es-ES')} · ${u.ok ? '✓ enviado' : '✗ falló'} · ${esc(u.asunto || '')}${u.error ? `<br><span class="aviso error" style="display:block;margin-top:8px">${esc(u.error)}</span>` : ''}` : 'todavía ninguno'}</p></div>`;
      enlazar(c, 'email');
      $$('[data-pre]', c).forEach((b) => b.addEventListener('click', () => {
        const [h, p, s] = b.dataset.pre.split('|'); e.host = h; e.puerto = +p; e.seguro = s === 'true';
        secciones.email(c); marcar('email');
      }));
      $('#probar').addEventListener('click', async () => {
        if (sucio) return toast('Guarda los cambios antes de probar.', true);
        const b = $('#probar'); b.disabled = true; b.textContent = 'Enviando…';
        try { await api('POST', '/api/admin/email-prueba'); toast('¡Enviado! Mira tu bandeja de entrada (y la de spam).'); } catch (err) { toast(err.message, true); }
        await recargar(); pintar();
      });
    },
    cuenta(c) {
      c.innerHTML = `<h1>Cuenta</h1>${S.claveInicial ? '<div class="aviso error">Estás usando la contraseña inicial. Cámbiala ahora.</div>' : ''}
        <form class="caja" id="f" style="max-width:520px"><h2>Cambiar contraseña</h2>
          <div class="campo"><label for="actual">Contraseña actual</label><input id="actual" type="password" autocomplete="current-password" required></div>
          <div class="campo"><label for="nueva">Nueva contraseña</label><input id="nueva" type="password" autocomplete="new-password" minlength="10" required><span class="ayuda">Mínimo 10 caracteres. Mejor una frase que puedas recordar.</span></div>
          <div class="campo"><label for="repite">Repite la nueva</label><input id="repite" type="password" autocomplete="new-password" required></div>
          <div id="estado" aria-live="polite"></div><button class="btn rojo">Cambiar contraseña</button></form>
        <p style="margin-top:24px"><button class="btn blanco" id="salir">Salir del panel</button></p>`;
      $('#f').addEventListener('submit', async (e) => {
        e.preventDefault();
        if ($('#nueva').value !== $('#repite').value) { $('#estado').innerHTML = '<div class="aviso error">Las dos contraseñas nuevas no coinciden.</div>'; return; }
        try { await api('POST', '/api/admin/clave', { actual: $('#actual').value, nueva: $('#nueva').value }); S.claveInicial = false; pintar(); toast('Contraseña cambiada.'); }
        catch (err) { $('#estado').innerHTML = `<div class="aviso error">${esc(err.message)}</div>`; }
      });
      $('#salir').addEventListener('click', async () => { await api('POST', '/api/admin/salir').catch(() => { }); entrar('Has salido del panel.'); });
    }
  };

  /* Comprueba cada minuto si han entrado pedidos nuevos */
  setInterval(async () => {
    if (!S || sucio || document.hidden) return;
    const antes = nuevos('pedidos');
    try { await recargar(); } catch (e) { return; }
    if (nuevos('pedidos') > antes) {
      toast('¡Ha entrado un pedido nuevo!');
      const escribiendo = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (!escribiendo && !$('dialog[open]')) pintar();
    }
  }, 60000);

  iniciar();
}
