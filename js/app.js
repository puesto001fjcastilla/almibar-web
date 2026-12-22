/* Almíbar · código de la web pública.
   Cada página tiene <body data-pagina="..."> y aquí se dibuja su contenido.
   Los datos vienen del servidor (/api/catalogo). Si no hay servidor (vista previa),
   se usan los de js/datos.js y los formularios no envían nada. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = window.Precios;
  const eur = P.euros;
  const pagina = document.body.dataset.pagina;
  const main = $('#main');
  let D = null, DEMO = false;

  /* ---------- Datos ---------- */
  async function cargar() {
    try {
      const r = await fetch('/api/catalogo', { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      D = await r.json();
    } catch (e) {
      D = JSON.parse(JSON.stringify(window.ALMIBAR_DATOS));
      DEMO = true;
    }
  }
  async function enviar(url, datos) {
    if (DEMO) return { demo: true };
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'No se ha podido enviar. Prueba otra vez en un momento.');
    return j;
  }

  /* ---------- Cesta (se guarda en este navegador) ---------- */
  const CLAVE = 'almibar-cesta';
  function leerCesta() { try { const c = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function guardarCesta(c) { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { } contador(); }
  function anadir(l) {
    const c = leerCesta();
    const igual = l.k === 'p' && c.find((x) => x.k === 'p' && x.id === l.id && x.v === l.v);
    if (igual) igual.cant = Math.min(50, igual.cant + l.cant); else c.push(l);
    guardarCesta(c);
    toast('¡Añadido a la cesta!');
  }
  function contador() {
    const n = leerCesta().reduce((s, l) => s + (l.cant || 1), 0);
    $$('.cesta-btn b').forEach((b) => { b.textContent = n; b.hidden = !n; });
  }
  let tt;
  function toast(t) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = t; el.classList.add('ver');
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove('ver'), 2600);
  }

  /* ---------- Piezas comunes ---------- */
  const MENU = [['index.html', 'Inicio', 'inicio'], ['tienda.html', 'Tienda', 'tienda'], ['tarta.html', 'Tarta a medida', 'tarta'],
    ['celebraciones.html', 'Celebraciones', 'celebraciones'], ['nosotros.html', 'Nosotros', 'nosotros'], ['contacto.html', 'Contacto', 'contacto']];
  function cabecera() {
    const act = pagina === 'producto' ? 'tienda' : pagina;
    $('#cab').className = 'cabecera';
    $('#cab').innerHTML = `<div class="envoltura">
      <a class="logo" href="index.html"><i aria-hidden="true">A</i>Almíbar</a>
      <button class="btn peq blanco abrir-menu" aria-expanded="false" aria-controls="menu">Menú</button>
      <nav class="menu" id="menu" aria-label="Principal">
        ${MENU.map(([h, n, id]) => `<a href="${h}"${act === id ? ' aria-current="page"' : ''}>${n}</a>`).join('')}
        <a class="btn peq rojo cesta-btn" href="cesta.html"${act === 'cesta' ? ' aria-current="page"' : ''}>Cesta <b hidden>0</b></a>
      </nav></div>`;
    const b = $('.abrir-menu');
    b.addEventListener('click', () => { const m = $('#menu'); m.classList.toggle('abierto'); b.setAttribute('aria-expanded', m.classList.contains('abierto')); });
    if (DEMO) $('#cab').insertAdjacentHTML('beforebegin', '<div class="demo">Vista previa: la tienda funciona, pero los pedidos y mensajes no se envían hasta que la web esté en su servidor.</div>');
    contador();
  }
  function pie() {
    const c = D.ajustes.contacto;
    $('#pie').className = 'pie';
    $('#pie').innerHTML = `<div class="envoltura"><div class="cols">
      <div><a class="logo" href="index.html"><i aria-hidden="true">A</i>Almíbar</a><p>Repostería hecha a mano en Granada. Tartas, dulces, ingredientes y fiestas.</p></div>
      <div><h3>Tienda</h3>${D.categorias.map((k) => `<a href="tienda.html#${esc(k.id)}">${esc(k.nombre)}</a>`).join('')}<a href="tarta.html">Tarta a medida</a></div>
      <div><h3>Almíbar</h3><a href="nosotros.html">Nosotros</a><a href="celebraciones.html">Celebraciones</a><a href="faq.html">Preguntas frecuentes</a><a href="contacto.html">Contacto</a></div>
      <div><h3>Visítanos</h3><p>${esc(c.direccion)}<br>${esc(c.horario)}<br>Tel. ${esc(c.telefono)}<br>${esc(c.email)}</p></div>
    </div><div class="bajo"><span>© ${new Date().getFullYear()} ${esc(c.negocio)}</span>
      <span><a style="display:inline" href="aviso-legal.html">Aviso legal</a> · <a style="display:inline" href="privacidad.html">Privacidad</a> · <a style="display:inline" href="cookies.html">Cookies</a> · <a style="display:inline" href="condiciones.html">Condiciones</a> · <a style="display:inline" href="admin/">Acceso del obrador</a></span></div></div>`;
  }
  const cinta = (t, cls = '') => {
    const trozos = String(t || '').split('·').map((s) => s.trim()).filter(Boolean);
    const fila = trozos.map((s) => `<span>${esc(s)}</span>`).join('');
    return `<div class="cinta ${cls}" aria-label="${esc(trozos.join(', '))}"><div aria-hidden="true">${fila}${fila}${fila}${fila}</div></div>`;
  };
  const sello = () => `<svg class="sello" viewBox="0 0 140 140" aria-hidden="true"><defs><path id="circ" d="M70 70m-52 0a52 52 0 1 1 104 0a52 52 0 1 1-104 0"/></defs>
    <circle cx="70" cy="70" r="68" fill="#fff" stroke="#17130f" stroke-width="4"/><text><textPath href="#circ">hecho a mano · en Granada · con azúcar glas ·</textPath></text>
    <circle cx="70" cy="70" r="22" fill="#ff3b2f" stroke="#17130f" stroke-width="4"/><path d="M60 72l7 7 14-16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const color = (c) => 'fondo-' + (['amarillo', 'rojo', 'azul', 'menta'].includes(c) ? c : 'amarillo');
  const catDe = (p) => D.categorias.find((k) => k.id === p.cat) || { nombre: '', color: 'amarillo' };
  const foto = (p) => p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy">` : window.dibujo(p.ilus, p.nombre);
  const activos = () => D.productos.filter((p) => p.activo !== false);
  const desde = (p) => (p.variantes.length > 1 ? '<small>desde </small>' : '') + eur(Math.min(...p.variantes.map((v) => v.p)));
  const tarjeta = (p) => `<a class="tarjeta" href="producto.html#${esc(p.id)}">
      <div class="foto ${color(catDe(p).color)}">${p.destacado ? '<span class="pegatina amarilla marca">Favorito</span>' : ''}${foto(p)}</div>
      <div class="info"><span class="ayuda">${esc(catDe(p).nombre)}</span><h3>${esc(p.nombre)}</h3><div class="precio">${desde(p)}</div></div></a>`;
  const cabPagina = (titulo, texto, col, deco) => `<section class="cab-pagina ${col}"><div class="envoltura">
      <h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ''}</div>${deco ? `<div class="deco" aria-hidden="true">${deco}</div>` : ''}</section>`;
  const privacidad = (id) => `<label class="casilla"><input type="checkbox" id="${id}" required> <span>He leído la <a href="privacidad.html">política de privacidad</a> y acepto que Almíbar use estos datos solo para responderme y preparar lo que pido.</span></label>
    <div class="oculto" aria-hidden="true"><label>No rellenar <input name="web" tabindex="-1" autocomplete="off"></label></div>`;
  const cerradoAviso = () => D.ajustes.pedidosAbiertos ? '' : `<div class="aviso">${esc(D.ajustes.avisoCerrado || 'Ahora mismo no aceptamos pedidos.')}</div>`;

  /* ---------- Páginas ---------- */
  const paginas = {
    inicio() {
      const t = D.ajustes.textos, dest = activos().filter((p) => p.destacado).slice(0, 4);
      const cup = D.productos.find((p) => p.ilus?.t === 'cupcake'), mac = D.productos.find((p) => p.ilus?.t === 'macaron');
      main.innerHTML = `
      <section class="portada"><div class="envoltura">
        <div><span class="pegatina">Obrador de repostería en Granada</span>
          <h1>${esc(t.heroTitulo)}</h1><p>${esc(t.heroSub)}</p>
          <div class="acciones"><a class="btn rojo" href="tienda.html">Ver la tienda</a><a class="btn blanco" href="tarta.html">Diseña tu tarta</a></div></div>
        <div class="escena" aria-hidden="true"><div class="plato"></div>
          <div class="principal" style="display:grid;place-items:center">${window.tartaMedida({ pisos: 2, cobertura: '#ff3b2f', bizcocho: '#ffe8a8', extras: ['goteo', 'sprinkles', 'velas'] })}</div>
          <div class="peq p1">${window.dibujo(cup?.ilus)}</div><div class="peq p2">${window.dibujo(mac?.ilus)}</div>${sello()}</div>
      </div></section>
      ${cinta(t.cinta)}
      <section class="seccion"><div class="envoltura">
        <div class="cab-seccion"><h2>¿Qué te apetece hoy?</h2><p>Dulces para comer ya, tartas por encargo e ingredientes para que hornees en casa.</p></div>
        <div class="cats">${D.categorias.map((k) => {
          const p = activos().find((x) => x.cat === k.id);
          return `<a class="cat ${color(k.color)}" href="tienda.html#${esc(k.id)}"><div><h3>${esc(k.nombre)}</h3><span>${esc(k.texto)}</span></div>${p ? window.dibujo(p.ilus) : ''}</a>`;
        }).join('')}</div></div></section>
      <section class="seccion amarillo"><div class="envoltura">
        <div class="cab-seccion"><h2>Los que más vuelan</h2><a class="btn blanco" href="tienda.html">Toda la tienda</a></div>
        <div class="rejilla">${dest.map(tarjeta).join('')}</div></div></section>
      <section class="seccion azul"><div class="envoltura doble">
        <div><span class="pegatina amarilla">Nuevo</span><h2>Tu tarta, como tú la imagines</h2>
          <p>Elige tamaño, bizcocho, relleno y color, añade un topper con su nombre y mira cómo queda antes de pedirla. El precio lo ves al momento.</p>
          <ul class="lista-check"><li>De 6 a 35 raciones, de uno a tres pisos</li><li>Con ${D.ajustes.antelacion?.tarta || 4} días de antelación</li><li>Recogida en el obrador o entrega en Granada</li></ul>
          <a class="btn" href="tarta.html">Diseñar mi tarta</a></div>
        <div class="caja" style="background:var(--amarillo);border-color:#17130f" aria-hidden="true">${window.tartaMedida({ pisos: 3, cobertura: '#3ddc97', bizcocho: '#7a4428', extras: ['topper', 'sprinkles', 'figuras'], texto: '¡Feliz día!' })}</div>
      </div></section>
      <section class="seccion"><div class="envoltura">
        <div class="cab-seccion"><h2>Fiestas enteras, no solo tartas</h2><a class="btn rojo" href="celebraciones.html">Ver celebraciones</a></div>
        <div class="rejilla ajusta">${D.servicios.filter((s) => s.activo !== false).slice(0, 3).map(tarjServicio).join('')}</div></div></section>
      ${cinta('Pide hoy · Recoge en el obrador · O te lo llevamos · Sin prisas y con mantequilla de verdad', 'inclinada')}
      <section class="seccion"><div class="envoltura">
        <div class="cab-seccion"><h2>Pedir es facilísimo</h2></div>
        <div class="pasos">
          <div class="paso"><h3>Elige</h3><p>Llena la cesta en la tienda o diseña tu tarta a medida.</p></div>
          <div class="paso"><h3>Pon la fecha</h3><p>Dinos qué día lo quieres y si lo recoges o te lo llevamos.</p></div>
          <div class="paso"><h3>Te confirmamos</h3><p>Te escribimos para confirmar el pedido y resolver dudas de alergias.</p></div>
          <div class="paso"><h3>¡A disfrutar!</h3><p>Pagas al recoger o al recibirlo. Sin sorpresas.</p></div>
        </div></div></section>`;
    },

    tienda() {
      const cats = [['todo', 'Todo']].concat(D.categorias.map((k) => [k.id, k.nombre]));
      main.innerHTML = cabPagina('La tienda', 'Dulces para hoy, tartas por encargo y todo lo que usamos en el obrador para que hornees en casa.', 'fondo-rojo', window.dibujo(D.productos[4]?.ilus)) +
        `<section class="seccion"><div class="envoltura">${cerradoAviso()}
        <div class="chips" role="group" aria-label="Categorías">${cats.map(([id, n]) => `<button class="chip" data-cat="${esc(id)}" aria-pressed="false">${esc(n)}</button>`).join('')}
          <input class="buscar" id="buscar" type="search" placeholder="Buscar…" aria-label="Buscar en la tienda"></div>
        <p class="ayuda" id="cuantos" aria-live="polite"></p><div class="rejilla" id="lista"></div></div></section>`;
      const pintar = () => {
        const cat = location.hash.slice(1) || 'todo', q = $('#buscar').value.trim().toLowerCase();
        $$('.chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat));
        const ls = activos().filter((p) => (cat === 'todo' || p.cat === cat) && (!q || (p.nombre + ' ' + p.desc).toLowerCase().includes(q)));
        $('#lista').innerHTML = ls.map(tarjeta).join('') || '<p>No hay nada con esa búsqueda. ¡Prueba con otra palabra!</p>';
        $('#cuantos').textContent = ls.length + (ls.length === 1 ? ' producto' : ' productos');
      };
      $$('.chip').forEach((b) => b.addEventListener('click', () => { history.replaceState(null, '', b.dataset.cat === 'todo' ? location.pathname : '#' + b.dataset.cat); pintar(); }));
      $('#buscar').addEventListener('input', pintar);
      addEventListener('hashchange', pintar);
      pintar();
    },

    producto() {
      const pintar = () => {
        const p = activos().find((x) => x.id === location.hash.slice(1));
        if (!p) { main.innerHTML = cabPagina('No encontramos ese producto', 'Puede que ya no esté a la venta. <a href="tienda.html">Vuelve a la tienda</a>.', 'fondo-amarillo'); return; }
        document.title = p.nombre + ' · Almíbar';
        const k = catDe(p), otros = activos().filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
        let cant = 1;
        main.innerHTML = `<section class="seccion"><div class="envoltura">
          <p><a href="tienda.html#${esc(k.id)}">← ${esc(k.nombre)}</a></p>
          <div class="ficha"><div class="grande ${color(k.color)}">${foto(p)}</div>
          <div><span class="pegatina ${p.destacado ? 'amarilla' : 'menta'}">${p.destacado ? 'Favorito de la casa' : esc(k.nombre)}</span>
            <h1>${esc(p.nombre)}</h1><p style="font-size:19px">${esc(p.desc)}</p>
            <div class="precio-grande" id="precio"></div>
            ${p.variantes.length > 1 ? `<fieldset class="opciones"><legend>Elige</legend>${p.variantes.map((v, i) => `<label class="opcion"><input type="radio" name="var" value="${i}"${i ? '' : ' checked'}><span>${esc(v.n)}<small>${eur(v.p)}</small></span></label>`).join('')}</fieldset>` : `<p class="etiqueta">${esc(p.variantes[0].n)}</p>`}
            <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:8px 0 24px">
              <div class="cantidad"><button type="button" id="menos" aria-label="Uno menos">−</button><output id="cant">1</output><button type="button" id="mas" aria-label="Uno más">+</button></div>
              <button class="btn rojo" id="anadir"${D.ajustes.pedidosAbiertos ? '' : ' disabled'}>Añadir a la cesta</button></div>
            ${cerradoAviso()}
            <h3>Alérgenos</h3><div class="alergenos">${p.alergenos.length ? p.alergenos.map((a) => `<span>${esc(a)}</span>`).join('') : '<span>Sin alérgenos declarados</span>'}</div>
            <p class="ayuda">En el obrador trabajamos con gluten, huevo, lácteos y frutos de cáscara: puede haber trazas. Si tienes una alergia grave, cuéntanoslo en el pedido.</p>
            <p class="ayuda">${p.cat === 'tartas' ? `Pídela con ${D.ajustes.antelacion?.normal || 1} día de antelación como mínimo.` : 'Recógelo en el obrador o te lo llevamos.'}</p>
          </div></div></div></section>
          ${otros.length ? `<section class="seccion amarillo"><div class="envoltura"><div class="cab-seccion"><h2>También te puede gustar</h2></div><div class="rejilla">${otros.map(tarjeta).join('')}</div></div></section>` : ''}`;
        const vSel = () => +($('input[name=var]:checked')?.value || 0);
        const precio = () => { $('#precio').textContent = eur(p.variantes[vSel()].p * cant); $('#cant').textContent = cant; };
        $$('input[name=var]').forEach((r) => r.addEventListener('change', precio));
        $('#menos').addEventListener('click', () => { cant = Math.max(1, cant - 1); precio(); });
        $('#mas').addEventListener('click', () => { cant = Math.min(50, cant + 1); precio(); });
        $('#anadir').addEventListener('click', () => anadir({ k: 'p', id: p.id, v: vSel(), cant }));
        precio();
        scrollTo(0, 0);
      };
      addEventListener('hashchange', pintar);
      pintar();
    },

    tarta() {
      const t = D.tarta;
      const grupo = (titulo, nombre, items, tipo, extra) => `<fieldset class="opciones"><legend>${titulo}</legend>${items.map((x, i) =>
        `<label class="opcion${x.color && nombre === 'cob' ? ' color-op' : ''}"><input type="${tipo}" name="${nombre}" value="${esc(x.id)}"${tipo === 'radio' && !i ? ' checked' : ''}>
        <span>${x.color && nombre === 'cob' ? `<i style="background:${esc(x.color)}"></i>` : ''}${esc(x.n)}${extra(x)}</span></label>`).join('')}</fieldset>`;
      const mas = (x) => x.p ? `<small>+${eur(x.p)}</small>` : '';
      main.innerHTML = cabPagina('Diseña tu tarta', `Juega con las opciones y mira cómo queda. Necesitamos ${D.ajustes.antelacion?.tarta || 4} días para prepararla con calma.`, 'fondo-azul', window.tartaMedida({ pisos: 1, cobertura: '#ffd23f', extras: ['velas'] })) +
        `<section class="seccion"><div class="envoltura">${cerradoAviso()}<div class="config">
        <form id="f" class="caja">
          ${grupo('1 · Tamaño', 'tam', t.tamanos, 'radio', (x) => `<small>${esc(x.raciones)} · ${eur(x.p)}</small>`)}
          ${grupo('2 · Bizcocho', 'biz', t.bizcochos, 'radio', mas)}
          ${grupo('3 · Relleno', 'rel', t.rellenos, 'radio', mas)}
          ${grupo('4 · Color de la cobertura', 'cob', t.coberturas, 'radio', () => '')}
          ${grupo('5 · Extras', 'ext', t.extras, 'checkbox', mas)}
          <div class="campo"><label for="texto">Texto para la tarta o el topper (opcional)</label><input id="texto" maxlength="40" placeholder="Por ejemplo: ¡Felicidades, Lucía!"></div>
          <p class="ayuda">Si quieres algo que no aparece aquí (un personaje, una foto, sin gluten…), <a href="contacto.html">escríbenos</a> y te hacemos presupuesto.</p>
        </form>
        <div class="vista" aria-live="polite"><div id="dib"></div><div class="total" id="total"></div><ul class="resumen-lineas" id="res"></ul>
          <button class="btn" id="anadir"${D.ajustes.pedidosAbiertos ? '' : ' disabled'}>Añadir a la cesta</button></div>
        </div></div></section>`;
      const conf = () => ({
        tam: $('input[name=tam]:checked').value, biz: $('input[name=biz]:checked').value, rel: $('input[name=rel]:checked').value,
        cob: $('input[name=cob]:checked').value, extras: $$('input[name=ext]:checked').map((x) => x.value), texto: $('#texto').value.trim()
      });
      const pintar = () => {
        const l = P.linea({ k: 't', conf: conf(), cant: 1 }, D);
        $('#dib').innerHTML = window.tartaMedida(l.dibujo);
        $('#total').textContent = eur(l.total);
        $('#res').innerHTML = l.detalle.split(', ').map((s) => `<li>${esc(s)}</li>`).join('');
      };
      $('#f').addEventListener('input', pintar);
      $('#f').addEventListener('submit', (e) => e.preventDefault());
      $('#anadir').addEventListener('click', () => anadir({ k: 't', conf: conf(), cant: 1 }));
      pintar();
    },

    celebraciones() {
      const ss = D.servicios.filter((s) => s.activo !== false);
      main.innerHTML = cabPagina('Celebraciones', 'Cumpleaños, bodas, comuniones o la fiesta de la oficina: nos encargamos de lo dulce para que tú solo disfrutes.', 'fondo-menta', window.dibujo({ t: 'cupcake', a: '#ffd23f', b: '#ff3b2f', c: '#2b4bff' })) +
        `<section class="seccion"><div class="envoltura"><div class="rejilla ajusta">${ss.map(tarjServicio).join('')}</div></div></section>
        ${cinta('Mesas dulces · Tartas de pisos · Galletas con nombre · Talleres · Eventos de empresa')}
        <section class="seccion amarillo" id="presupuesto"><div class="envoltura doble">
          <div><h2>Pide tu presupuesto</h2><p>Cuéntanos qué celebras y te respondemos en 24–48 horas con una propuesta y el precio cerrado. Pedir presupuesto no te compromete a nada.</p>
            <ul class="lista-check"><li>Te preguntamos por alergias e intolerancias</li><li>Señal solo al confirmar</li><li>Montaje en Granada y alrededores</li></ul></div>
          <form class="caja" id="f" novalidate>
            <div class="campo"><label for="servicio">¿Qué celebras?</label><select id="servicio">${ss.map((s) => `<option value="${esc(s.id)}">${esc(s.nombre)}</option>`).join('')}</select></div>
            <div class="dos"><div class="campo"><label for="fecha">Fecha</label><input id="fecha" type="date" required></div>
              <div class="campo"><label for="invitados">Invitados (aprox.)</label><input id="invitados" type="number" min="1" max="2000" inputmode="numeric"></div></div>
            <div class="campo"><label for="nombre">Tu nombre</label><input id="nombre" autocomplete="name" required maxlength="80"></div>
            <div class="dos"><div class="campo"><label for="telefono">Teléfono</label><input id="telefono" type="tel" autocomplete="tel" required maxlength="20"></div>
              <div class="campo"><label for="email">Email</label><input id="email" type="email" autocomplete="email" required maxlength="120"></div></div>
            <div class="campo"><label for="mensaje">Cuéntanos tu idea</label><textarea id="mensaje" maxlength="2000" placeholder="Temática, colores, sabores, alergias…"></textarea></div>
            ${privacidad('acepto')}<div id="estado" aria-live="polite"></div>
            <button class="btn rojo" type="submit">Enviar petición</button></form>
        </div></section>`;
      $$('[data-servicio]').forEach((b) => b.addEventListener('click', () => { $('#servicio').value = b.dataset.servicio; }));
      formulario('#f', '/api/presupuesto', () => ({
        servicio: $('#servicio').value, fecha: $('#fecha').value, invitados: $('#invitados').value,
        nombre: $('#nombre').value, telefono: $('#telefono').value, email: $('#email').value, mensaje: $('#mensaje').value
      }), '¡Recibido! Te respondemos con tu presupuesto en 24–48 horas.');
    },

    nosotros() {
      const t = D.ajustes.textos, c = D.ajustes.contacto;
      main.innerHTML = cabPagina('Nosotros', 'Un obrador pequeño en Granada con ganas de que cada tarta sea la protagonista de la fiesta.', 'fondo-amarillo', window.dibujo(D.productos[0]?.ilus)) +
        `<section class="seccion"><div class="envoltura doble"><div><h2>Cómo empezó todo</h2><p style="font-size:19px">${esc(t.nosotros)}</p>
          <a class="btn rojo" href="tienda.html">Ver lo que hacemos</a></div>
          <div class="caja fondo-azul" style="border-color:#17130f" aria-hidden="true">${window.tartaMedida({ pisos: 2, cobertura: '#ffffff', bizcocho: '#ff3b2f', extras: ['goteo', 'velas'] })}</div></div></section>
        <section class="seccion rojo"><div class="envoltura"><div class="cab-seccion"><h2>Lo que nunca cambia</h2></div><div class="pasos">
          <div class="paso"><h3>Ingredientes de verdad</h3><p>Mantequilla, huevos camperos, fruta de temporada y chocolate de cobertura. Nada de mezclas en polvo.</p></div>
          <div class="paso"><h3>Por encargo</h3><p>Horneamos para tu fecha, no para el escaparate. Por eso te pedimos unos días.</p></div>
          <div class="paso"><h3>Hecho en Granada</h3><p>Compramos cerca siempre que podemos y lo hacemos todo en nuestro obrador.</p></div>
        </div></div></section>
        <section class="seccion"><div class="envoltura doble"><div><h2>Ven a vernos</h2><p>${esc(c.direccion)}<br>${esc(c.horario)}</p><a class="btn" href="contacto.html">Cómo llegar y contacto</a></div>
          <div>${cinta(t.cinta, 'inclinada')}</div></div></section>`;
    },

    contacto() {
      const c = D.ajustes.contacto;
      main.innerHTML = cabPagina('Hablemos', 'Para pedidos especiales, dudas de alergias o simplemente para saludar.', 'fondo-azul', window.dibujo({ t: 'galleta', a: '#f2c27b', b: '#ff3b2f', c: '#2b4bff' })) +
        `<section class="seccion"><div class="envoltura doble" style="align-items:start">
          <div class="caja fondo-amarillo" style="color:#17130f;border-color:#17130f">
            <h2>El obrador</h2>
            <p><b>Dirección</b><br>${esc(c.direccion)}</p><p><b>Horario</b><br>${esc(c.horario)}</p>
            <p><b>Teléfono</b><br><a href="tel:${esc(c.telefono.replace(/\s/g, ''))}">${esc(c.telefono)}</a></p>
            <p><b>Email</b><br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
            <div style="display:flex;gap:12px;flex-wrap:wrap">${c.whatsapp ? `<a class="btn menta" href="https://wa.me/${esc(c.whatsapp)}">WhatsApp</a>` : ''}${c.instagram ? `<a class="btn blanco" href="${esc(c.instagram)}">Instagram</a>` : ''}</div>
          </div>
          <form class="caja" id="f" novalidate><h2>Escríbenos</h2>
            <div class="campo"><label for="nombre">Nombre</label><input id="nombre" autocomplete="name" required maxlength="80"></div>
            <div class="dos"><div class="campo"><label for="email">Email</label><input id="email" type="email" autocomplete="email" required maxlength="120"></div>
              <div class="campo"><label for="telefono">Teléfono (opcional)</label><input id="telefono" type="tel" autocomplete="tel" maxlength="20"></div></div>
            <div class="campo"><label for="mensaje">Mensaje</label><textarea id="mensaje" required maxlength="2000"></textarea></div>
            ${privacidad('acepto')}<div id="estado" aria-live="polite"></div><button class="btn rojo" type="submit">Enviar mensaje</button></form>
        </div></section>`;
      formulario('#f', '/api/mensaje', () => ({ nombre: $('#nombre').value, email: $('#email').value, telefono: $('#telefono').value, mensaje: $('#mensaje').value }),
        '¡Gracias! Te contestamos lo antes posible.');
    },

    cesta() {
      main.innerHTML = cabPagina('Tu cesta', '', 'fondo-amarillo') + `<section class="seccion"><div class="envoltura" id="zona"></div></section>`;
      pintarCesta();
    },

    faq() {
      main.innerHTML = cabPagina('Preguntas frecuentes', 'Lo que más nos preguntáis. ¿No está la tuya? Escríbenos.', 'fondo-menta') +
        `<section class="seccion"><div class="envoltura" style="max-width:860px">${(D.ajustes.faq || []).map((f) => `<details class="pregunta"><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('')}
        <p style="margin-top:28px"><a class="btn rojo" href="contacto.html">Tengo otra pregunta</a></p></div></section>`;
    },

    legal() {
      $$('[data-d]').forEach((el) => {
        const v = el.dataset.d.split('.').reduce((o, k) => (o || {})[k], D.ajustes);
        if (v) el.textContent = v; else { el.textContent = el.dataset.falta || 'Pendiente de completar'; el.classList.add('falta'); }
      });
    }
  };

  function tarjServicio(s) {
    return `<article class="tarjeta"><div class="foto ${color(s.color)}" style="aspect-ratio:auto;padding:22px 20px;place-items:start">
      <h3 style="font-size:30px;color:${['azul', 'rojo'].includes(s.color) ? '#fff' : '#17130f'}">${esc(s.nombre)}</h3></div>
      <div class="info"><div class="precio"><small>desde </small>${eur(s.desde)} <small>/ ${esc(s.unidad)}</small></div><p>${esc(s.texto)}</p>
      <ul class="lista-check" style="font-size:15px">${(s.incluye || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      <a class="btn peq" href="celebraciones.html#presupuesto" data-servicio="${esc(s.id)}" style="margin-top:auto;align-self:start">Pedir presupuesto</a></div></article>`;
  }

  /* Formularios sencillos (presupuesto y contacto) */
  function formulario(sel, url, datos, ok) {
    const f = $(sel), est = $('#estado', f);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const malo = [...f.elements].find((x) => x.willValidate && !x.checkValidity());
      if (malo) { est.innerHTML = `<div class="aviso error">Revisa el campo «${esc(malo.labels?.[0]?.textContent?.trim().slice(0, 60) || 'marcado')}».</div>`; malo.focus(); return; }
      const b = $('button[type=submit]', f); b.disabled = true;
      try {
        const r = await enviar(url, Object.assign(datos(), { web: f.web.value, acepta: true }));
        est.innerHTML = r.demo ? '<div class="aviso">Vista previa: este formulario no se ha enviado. Funcionará cuando la web esté en su servidor.</div>' : `<div class="aviso ok">${esc(ok)}</div>`;
        if (!r.demo) f.reset();
      } catch (err) { est.innerHTML = `<div class="aviso error">${esc(err.message)}</div>`; }
      b.disabled = false;
    });
  }

  /* Cesta y pedido */
  function pintarCesta(hecho) {
    const z = $('#zona'), aj = D.ajustes;
    if (hecho) {
      z.innerHTML = `<div class="etapas"><span>1 · Tu cesta</span><span>2 · Tus datos</span><span class="activa">3 · ¡Listo!</span></div>
        <div class="caja" style="max-width:720px">${hecho.demo ? '<div class="aviso">Vista previa: este pedido no se ha enviado. Funcionará cuando la web esté en su servidor.</div>' :
          `<span class="pegatina menta">Pedido ${esc(hecho.numero)}</span><h2>¡Pedido recibido!</h2>
          <p>Total: <b>${eur(hecho.total)}</b>, a pagar al ${hecho.entrega === 'envio' ? 'recibirlo' : 'recogerlo'}. Para el ${esc(P.bonita(hecho.fecha))}.</p>
          <p>Te escribiremos para confirmarlo. Si tienes cualquier duda, llámanos al ${esc(aj.contacto.telefono)} y di tu número de pedido.</p>`}
          <a class="btn" href="tienda.html">Volver a la tienda</a></div>`;
      return;
    }
    const lineas = leerCesta(), c = P.cesta(lineas, D, $('input[name=entrega]:checked')?.value || 'recogida');
    if (!c.lineas.length) {
      z.innerHTML = `<div class="caja" style="max-width:640px;text-align:center"><div style="width:160px;margin:0 auto">${window.dibujo({ t: 'cupcake', a: '#ffd23f', b: '#2b4bff', c: '#ff3b2f' })}</div>
        <h2>Tu cesta está vacía</h2><p>Todavía no hay nada aquí. ¡Eso tiene arreglo!</p><a class="btn rojo" href="tienda.html">Ir a la tienda</a> <a class="btn blanco" href="tarta.html">Diseñar una tarta</a></div>`;
      if (lineas.length) guardarCesta([]);
      return;
    }
    const min = P.primeraFecha(aj, c.hayTarta);
    const cerrados = (aj.diasSemanaCerrado || []).map((n) => P.DIAS[n].endsWith('s') ? P.DIAS[n] : P.DIAS[n] + 's').join(' y ');
    z.innerHTML = `${cerradoAviso()}<div class="etapas"><span class="activa">1 · Tu cesta</span><span class="activa">2 · Tus datos</span><span>3 · ¡Listo!</span></div>
      <div class="cesta"><div>
        ${c.lineas.map((l, i) => `<div class="linea"><div class="mini ${l.k === 't' ? 'fondo-azul' : 'fondo-amarillo'}">${l.k === 't' ? window.tartaMedida(l.dibujo) : (l.foto ? `<img src="${esc(l.foto)}" alt="">` : window.dibujo(l.ilus))}</div>
          <div><h3>${esc(l.nombre)}</h3><div class="det">${esc(l.detalle)}</div>
            <div class="cantidad" style="margin-top:8px"><button type="button" data-menos="${i}" aria-label="Uno menos">−</button><output>${l.cant}</output><button type="button" data-mas="${i}" aria-label="Uno más">+</button></div></div>
          <div class="der"><b>${eur(l.total)}</b><button class="quitar" data-quitar="${i}">Quitar</button></div></div>`).join('')}
        <p style="margin-top:20px"><a href="tienda.html">← Seguir comprando</a></p>
      </div>
      <form class="caja" id="f" novalidate><h2>Tus datos</h2>
        <fieldset class="opciones"><legend>Entrega</legend>
          <label class="opcion"><input type="radio" name="entrega" value="recogida" checked><span>Recojo en el obrador<small>Gratis</small></span></label>
          ${aj.envio?.activo ? `<label class="opcion"><input type="radio" name="entrega" value="envio"><span>Me lo traéis<small>${eur(aj.envio.precio)}${aj.envio.gratisDesde ? ' · gratis desde ' + eur(aj.envio.gratisDesde) : ''}</small></span></label>` : ''}
        </fieldset>
        <p class="ayuda" id="info-entrega"></p>
        <div class="campo" id="campo-dir" hidden><label for="direccion">Dirección de entrega</label><input id="direccion" autocomplete="street-address" maxlength="200"></div>
        <div class="dos"><div class="campo"><label for="fecha">Fecha</label><input id="fecha" type="date" min="${min}" value="${min}" required></div>
          <div class="campo"><label for="franja">Franja</label><select id="franja"><option>Mañana (10:00–14:00)</option><option>Tarde (17:00–20:30)</option></select></div></div>
        <p class="ayuda">Primera fecha disponible: ${esc(P.bonita(min))}.${cerrados ? ' Cerramos los ' + esc(cerrados) + '.' : ''}</p>
        <div class="campo"><label for="nombre">Nombre</label><input id="nombre" autocomplete="name" required maxlength="80"></div>
        <div class="dos"><div class="campo"><label for="telefono">Teléfono</label><input id="telefono" type="tel" autocomplete="tel" required maxlength="20"></div>
          <div class="campo"><label for="email">Email</label><input id="email" type="email" autocomplete="email" required maxlength="120"></div></div>
        <div class="campo"><label for="notas">Notas y alergias (opcional)</label><textarea id="notas" maxlength="1000" placeholder="Alergias, hora aproximada, timbre…"></textarea></div>
        <div class="totales"><div><span>Productos</span><span id="t-sub"></span></div><div><span>Entrega</span><span id="t-env"></span></div><div class="gran"><span>Total</span><span id="t-tot"></span></div></div>
        <p class="ayuda">Pagas al recoger o al recibir el pedido, en efectivo o con tarjeta.</p>
        <label class="casilla"><input type="checkbox" id="cond" required> <span>Acepto las <a href="condiciones.html">condiciones de compra</a>.</span></label>
        ${privacidad('acepto')}<div id="estado" aria-live="polite"></div>
        <button class="btn rojo" type="submit" style="width:100%"${aj.pedidosAbiertos ? '' : ' disabled'}>Hacer el pedido</button>
      </form></div>`;

    const totales = () => {
      const ent = $('input[name=entrega]:checked').value, t = P.cesta(leerCesta(), D, ent);
      $('#t-sub').textContent = eur(t.subtotal); $('#t-env').textContent = ent === 'envio' ? (t.envio ? eur(t.envio) : 'Gratis') : 'Recogida';
      $('#t-tot').textContent = eur(t.total);
      $('#campo-dir').hidden = ent !== 'envio'; $('#direccion').required = ent === 'envio';
      $('#info-entrega').textContent = ent === 'envio' ? 'Zona de entrega: ' + (aj.envio.zona || '') : aj.recogida || '';
    };
    const cambia = (i, fn) => { const ls = leerCesta(); if (!ls[i]) return; fn(ls, i); guardarCesta(ls.filter((l) => l.cant > 0)); pintarCesta(); };
    $$('[data-menos]').forEach((b) => b.addEventListener('click', () => cambia(+b.dataset.menos, (ls, i) => { ls[i].cant = Math.max(1, ls[i].cant - 1); })));
    $$('[data-mas]').forEach((b) => b.addEventListener('click', () => cambia(+b.dataset.mas, (ls, i) => { ls[i].cant = Math.min(50, ls[i].cant + 1); })));
    $$('[data-quitar]').forEach((b) => b.addEventListener('click', () => cambia(+b.dataset.quitar, (ls, i) => { ls[i].cant = 0; })));
    $$('input[name=entrega]').forEach((r) => r.addEventListener('change', totales));
    totales();

    const f = $('#f'), est = $('#estado');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const malo = [...f.elements].find((x) => x.willValidate && !x.checkValidity());
      if (malo) { est.innerHTML = `<div class="aviso error">Revisa el campo «${esc(malo.labels?.[0]?.textContent?.trim().slice(0, 60) || 'marcado')}».</div>`; malo.focus(); return; }
      const fe = P.fechaValida($('#fecha').value, aj, c.hayTarta);
      if (fe) { est.innerHTML = `<div class="aviso error">${esc(fe)}</div>`; $('#fecha').focus(); return; }
      const b = $('button[type=submit]', f); b.disabled = true;
      const entrega = $('input[name=entrega]:checked').value;
      try {
        const r = await enviar('/api/pedido', {
          lineas: leerCesta(), web: f.web.value, acepta: true,
          cliente: { nombre: $('#nombre').value, telefono: $('#telefono').value, email: $('#email').value, entrega, direccion: $('#direccion').value, fecha: $('#fecha').value, franja: $('#franja').value, notas: $('#notas').value }
        });
        if (!r.demo) guardarCesta([]);
        pintarCesta(r.demo ? { demo: true } : r);
        scrollTo(0, 0);
      } catch (err) { est.innerHTML = `<div class="aviso error">${esc(err.message)}</div>`; b.disabled = false; }
    });
  }

  /* ---------- Arranque ---------- */
  (async () => {
    await cargar();
    cabecera(); pie();
    (paginas[pagina] || (() => { }))();
    addEventListener('storage', (e) => { if (e.key === CLAVE) { contador(); if (pagina === 'cesta') pintarCesta(); } });
  })();
}
