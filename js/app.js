/* Dulce Gracia · código de la web pública.
   Cada página tiene <body data-pagina="..."> y aquí se dibuja su contenido.
   Los datos vienen del servidor (/api/catalogo). Si no hay servidor (vista previa),
   se usan los de js/datos.js y los formularios no envían nada. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = window.Precios;
  const eur = P.euros;
  let pagina = document.body.dataset.pagina;
  let ctl = new AbortController(); // se renueva en cada cambio de apartado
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
  /* Si el navegador no deja guardar (por ejemplo, dentro de una vista previa), la cesta se
     guarda en la memoria de la página: como la web no recarga al cambiar de apartado, se mantiene. */
  let enMemoria = null;
  function leerCesta() {
    if (enMemoria) return JSON.parse(JSON.stringify(enMemoria));
    try { const c = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(c) ? c : []; } catch (e) { return []; }
  }
  function guardarCesta(c) {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); if (JSON.parse(localStorage.getItem(CLAVE)).length !== c.length) throw new Error(); enMemoria = null; }
    catch (e) { enMemoria = JSON.parse(JSON.stringify(c)); }
    contador();
  }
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
      <a class="logo" href="index.html"><img src="img/icono.svg" alt="" width="42" height="42">Dulce Gracia</a>
      <button class="btn peq blanco abrir-menu" aria-expanded="false" aria-controls="menu">Menú</button>
      <nav class="menu" id="menu" aria-label="Principal">
        ${MENU.map(([h, n, id]) => `<a href="${h}"${act === id ? ' aria-current="page"' : ''}>${n}</a>`).join('')}
        <a class="btn peq cesta-btn" href="cesta.html"${act === 'cesta' ? ' aria-current="page"' : ''}>Cesta <b hidden>0</b></a>
      </nav></div>`;
    const b = $('.abrir-menu');
    b.addEventListener('click', () => { const m = $('#menu'); m.classList.toggle('abierto'); b.setAttribute('aria-expanded', m.classList.contains('abierto')); });
    if (DEMO && !$('.demo')) $('#cab').insertAdjacentHTML('beforebegin', '<div class="demo">Vista previa: la tienda funciona, pero los pedidos y mensajes no se envían hasta que la web esté en su servidor.</div>');
    contador();
  }
  function pie() {
    const c = D.ajustes.contacto;
    $('#pie').className = 'pie';
    $('#pie').innerHTML = `<div class="envoltura"><div class="cols">
      <div><a class="logo logo-pie" href="index.html"><img src="img/logo-dg.svg" alt="Dulce Gracia · Granada" width="128" height="128"></a><p>Repostería de inspiración francesa e inglesa, hecha a mano en Granada.</p></div>
      <div><h3>Tienda</h3>${D.categorias.map((k) => `<a href="tienda.html#${esc(k.id)}">${esc(k.nombre)}</a>`).join('')}<a href="tarta.html">Tarta a medida</a></div>
      <div><h3>Dulce Gracia</h3><a href="nosotros.html">Nosotros</a><a href="celebraciones.html">Celebraciones</a><a href="faq.html">Preguntas frecuentes</a><a href="contacto.html">Contacto</a></div>
      <div><h3>Visítanos</h3><p>${esc(c.direccion)}<br>${esc(c.horario)}<br>Tel. ${esc(c.telefono)}<br>${esc(c.email)}</p></div>
    </div><div class="bajo"><span>© ${new Date().getFullYear()} ${esc(c.negocio)} · Fotos orientativas</span>
      <span><a href="aviso-legal.html">Aviso legal</a> · <a href="privacidad.html">Privacidad</a> · <a href="cookies.html">Cookies</a> · <a href="condiciones.html">Condiciones</a> · <a href="admin/">Acceso del obrador</a></span></div></div>`;
  }
  const cinta = (t, cls = '') => {
    const trozos = String(t || '').split('·').map((s) => s.trim()).filter(Boolean);
    return `<div class="cinta ${cls}"><div>${trozos.map((s) => `<span>${esc(s)}</span>`).join('')}</div></div>`;
  };
  /* Fotos: si la foto no existe todavía, se ve un hueco elegante con su nombre.
     Las fotos por defecto van en la carpeta img/ (img/<código>.jpg); las que sube el panel tienen prioridad. */
  const tono = (c) => 'tono-' + (['amarillo', 'rojo', 'azul', 'menta'].includes(c) ? c : 'menta');
  const hueco = (src, alt, ph, cls = '') => `<div class="foto-hueco ${cls}" data-ph="${esc(ph)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" data-hueco></div>`;
  document.addEventListener('error', (e) => {
    const im = e.target;
    if (im.tagName === 'IMG' && im.hasAttribute('data-hueco')) { im.parentElement.classList.add('sin-foto'); im.remove(); }
  }, true);
  const catDe = (p) => D.categorias.find((k) => k.id === p.cat) || { nombre: '', color: 'menta' };
  const srcDe = (p) => p.foto || `img/${p.id}.jpg`;
  const foto = (p, cls = 'foto') => hueco(srcDe(p), p.nombre, p.nombre, `${cls} ${tono(catDe(p).color)}`);
  const activos = () => D.productos.filter((p) => p.activo !== false);
  const desde = (p) => (p.variantes.length > 1 ? '<small>desde </small>' : '') + eur(Math.min(...p.variantes.map((v) => v.p)));
  const tarjeta = (p) => `<a class="tarjeta" href="producto.html#${esc(p.id)}">
      ${p.destacado ? '<span class="pegatina marca">Favorito</span>' : ''}${foto(p)}
      <div class="info"><span class="ayuda">${esc(catDe(p).nombre)}</span><h3>${esc(p.nombre)}</h3><div class="precio">${desde(p)}</div></div></a>`;
  const cabPagina = (titulo, texto, etiqueta) => `<section class="cab-pagina"><div class="envoltura">
      ${etiqueta ? `<span class="pegatina">${etiqueta}</span>` : ''}<h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ''}</div></section>`;
  const privacidad = (id) => `<label class="casilla"><input type="checkbox" id="${id}" required> <span>He leído la <a href="privacidad.html">política de privacidad</a> y acepto que Dulce Gracia use estos datos solo para responderme y preparar lo que pido.</span></label>
    <div class="oculto" aria-hidden="true"><label>No rellenar <input name="web" tabindex="-1" autocomplete="off"></label></div>`;
  const cerradoAviso = () => D.ajustes.pedidosAbiertos ? '' : `<div class="aviso">${esc(D.ajustes.avisoCerrado || 'Ahora mismo no aceptamos pedidos.')}</div>`;

  /* ---------- Páginas ---------- */
  const paginas = {
    inicio() {
      const t = D.ajustes.textos, dest = activos().filter((p) => p.destacado).slice(0, 4);
      const a = D.ajustes;
      main.innerHTML = `
      <section class="portada"><div class="envoltura">
        <div><span class="pegatina">Obrador de repostería · Granada</span>
          <h1>${esc(t.heroTitulo)}</h1><p>${esc(t.heroSub)}</p>
          <div class="acciones"><a class="btn" href="tienda.html">Ver la tienda</a><a class="btn blanco" href="tarta.html">Diseña tu tarta</a></div>
          <div class="datos-portada"><div><b>Hecho a mano</b>cada día en el obrador</div><div><b>Por encargo</b>desde ${a.antelacion?.normal || 1} día antes</div><div><b>${a.envio?.activo ? 'Recogida o envío' : 'Recogida'}</b>en Granada</div></div></div>
        ${hueco('img/portada.jpg', 'Tartas y dulces de Dulce Gracia', 'Foto de portada', 'portada-foto')}
      </div></section>
      ${cinta(t.cinta)}
      <section class="seccion"><div class="envoltura">
        <div class="cab-seccion"><div><span class="pegatina">La tienda</span><h2>¿Qué te apetece hoy?</h2></div><p>Dulces para hoy, tartas por encargo y lo que usamos en el obrador para que hornees en casa.</p></div>
        <div class="cats">${D.categorias.map((k) => {
          const p = activos().find((x) => x.cat === k.id);
          return `<a class="cat" href="tienda.html#${esc(k.id)}">${p ? foto(p) : hueco('', k.nombre, k.nombre, 'foto ' + tono(k.color))}<h3>${esc(k.nombre)}</h3><span>${esc(k.texto)}</span></a>`;
        }).join('')}</div></div></section>
      <section class="seccion amarillo"><div class="envoltura">
        <div class="cab-seccion"><div><span class="pegatina">Favoritos</span><h2>Los que más vuelan</h2></div><a class="enlace" href="tienda.html">Ver toda la tienda →</a></div>
        <div class="rejilla">${dest.map(tarjeta).join('')}</div></div></section>
      <section class="seccion azul"><div class="envoltura doble">
        <div><span class="pegatina">Tarta a medida</span><h2>Tu tarta, como tú la imagines</h2>
          <p>Elige tamaño, bizcocho, relleno y color, añade un topper con su nombre y mira cómo queda antes de pedirla. El precio lo ves al momento.</p>
          <ul class="lista-check"><li>De 6 a 35 raciones, de uno a tres pisos</li><li>Con ${a.antelacion?.tarta || 4} días de antelación</li><li>Recogida en el obrador o entrega en Granada</li></ul>
          <a class="btn" href="tarta.html">Diseñar mi tarta</a></div>
        <div class="lienzo-tarta" aria-hidden="true">${window.tartaMedida({ pisos: 2, escala: 1, cobertura: '#e8c4bb', extras: ['topper', 'goteo', 'figuras'], texto: 'Lucía' })}</div>
      </div></section>
      <section class="seccion"><div class="envoltura">
        <div class="cab-seccion"><div><span class="pegatina">Celebraciones</span><h2>Fiestas enteras, no solo tartas</h2></div><a class="enlace" href="celebraciones.html">Ver todas las celebraciones →</a></div>
        <div class="rejilla ajusta">${D.servicios.filter((s) => s.activo !== false).slice(0, 3).map(tarjServicio).join('')}</div></div></section>
      <section class="seccion"><div class="envoltura">
        <div class="cab-seccion"><div><span class="pegatina">Cómo funciona</span><h2>Pedir es muy sencillo</h2></div></div>
        <div class="pasos">
          <div class="paso"><h3>Elige</h3><p>Llena la cesta en la tienda o diseña tu tarta a medida.</p></div>
          <div class="paso"><h3>Pon la fecha</h3><p>Dinos qué día lo quieres y si lo recoges o te lo llevamos.</p></div>
          <div class="paso"><h3>Te confirmamos</h3><p>Te escribimos para confirmar el pedido y resolver dudas de alergias.</p></div>
          <div class="paso"><h3>¡A disfrutar!</h3><p>Pagas al recoger o al recibirlo. Sin sorpresas.</p></div>
        </div></div></section>`;
    },

    tienda() {
      const cats = [['todo', 'Todo']].concat(D.categorias.map((k) => [k.id, k.nombre]));
      main.innerHTML = cabPagina('La tienda', 'Dulces para hoy, tartas por encargo y todo lo que usamos en el obrador para que hornees en casa.', 'Dulce Gracia · Granada') +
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
      addEventListener('hashchange', pintar, { signal: ctl.signal });
      pintar();
    },

    producto() {
      const pintar = () => {
        const p = activos().find((x) => x.id === location.hash.slice(1));
        if (!p) { main.innerHTML = cabPagina('No encontramos ese producto', 'Puede que ya no esté a la venta. <a href="tienda.html">Vuelve a la tienda</a>.'); return; }
        document.title = p.nombre + ' · Dulce Gracia';
        const k = catDe(p), otros = activos().filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
        let cant = 1;
        main.innerHTML = `<section class="seccion"><div class="envoltura">
          <a class="volver" href="tienda.html#${esc(k.id)}">← ${esc(k.nombre)}</a>
          <div class="ficha">${foto(p, 'grande')}
          <div><span class="pegatina">${p.destacado ? 'Favorito de la casa' : esc(k.nombre)}</span>
            <h1>${esc(p.nombre)}</h1><p class="desc">${esc(p.desc)}</p>
            <div class="precio-grande" id="precio"></div>
            ${p.variantes.length > 1 ? `<fieldset class="opciones"><legend>Elige</legend>${p.variantes.map((v, i) => `<label class="opcion"><input type="radio" name="var" value="${i}"${i ? '' : ' checked'}><span>${esc(v.n)}<small>${eur(v.p)}</small></span></label>`).join('')}</fieldset>` : `<p class="etiqueta">${esc(p.variantes[0].n)}</p>`}
            <div class="compra">
              <div class="cantidad"><button type="button" id="menos" aria-label="Uno menos">−</button><output id="cant">1</output><button type="button" id="mas" aria-label="Uno más">+</button></div>
              <button class="btn" id="anadir"${D.ajustes.pedidosAbiertos ? '' : ' disabled'}>Añadir a la cesta</button></div>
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
      addEventListener('hashchange', pintar, { signal: ctl.signal });
      pintar();
    },

    tarta() {
      const t = D.tarta;
      const mas = (x) => x.p ? `+${eur(x.p)}` : 'Incluido';
      const icono = (n, k) => `<svg viewBox="0 0 60 44" aria-hidden="true">${Array.from({ length: n }, (_, i) => {
        const w = (n === 1 ? 30 + k * 14 : 44) * Math.pow(0.7, i), h = 12, y = 40 - (i + 1) * h - i;
        return `<rect x="${30 - w / 2}" y="${y}" width="${w}" height="${h}" rx="2.5"/>`; }).join('')}<path d="M4 41.5h52"/></svg>`;
      const paso = (n, titulo, nombre, cuerpo) => `<fieldset class="paso-op"><legend><span>${n}</span>${titulo}<em id="elegido-${nombre}"></em></legend>${cuerpo}</fieldset>`;
      const radio = (nombre, x, i, dentro, cls) => `<label class="${cls}"><input type="radio" name="${nombre}" value="${esc(x.id)}"${i ? '' : ' checked'}>${dentro}</label>`;
      main.innerHTML = cabPagina('Diseña tu tarta', `Elige cada detalle y mira cómo queda. Necesitamos ${D.ajustes.antelacion?.tarta || 4} días para prepararla con calma.`, 'Tarta a medida') +
        `<section class="seccion"><div class="envoltura">${cerradoAviso()}<div class="estudio">
        <div class="lienzo-col"><div class="lienzo" aria-live="polite">
            <div id="dib"></div><p class="pie-lienzo" id="pie-lienzo"></p></div>
          <div class="ficha-tarta">
            <div class="por-dentro"><div id="corte"></div><div><span class="pegatina">Por dentro</span><p id="dentro"></p></div></div>
            <div class="total-fila"><div><span class="pegatina">Total</span><div class="total" id="total"></div></div>
              <button class="btn" id="anadir"${D.ajustes.pedidosAbiertos ? '' : ' disabled'}>Añadir a la cesta</button></div>
            <ul class="resumen-lineas" id="res"></ul></div></div>
        <form id="f" class="opciones-tarta">
          ${paso('01', 'Tamaño', 'tam', `<div class="op-tamanos">${t.tamanos.map((x, i) => radio('tam', x, i,
            `<span>${icono(x.pisos, t.tamanos.length > 1 ? i / (t.tamanos.length - 1) : 1)}<b>${esc(x.n)}</b><small>${esc(x.raciones)}</small><i>${eur(x.p)}</i></span>`, 'op-tam')).join('')}</div>`)}
          ${paso('02', 'Bizcocho', 'biz', `<div class="op-lista">${t.bizcochos.map((x, i) => radio('biz', x, i,
            `<span><i class="muestra" style="background:${esc(x.color)}"></i><b>${esc(x.n)}</b><small>${mas(x)}</small></span>`, 'op-muestra')).join('')}</div>`)}
          ${paso('03', 'Relleno', 'rel', `<div class="op-lista">${t.rellenos.map((x, i) => radio('rel', x, i,
            `<span><i class="muestra" style="background:${esc(x.color || '#f6ecd6')}"></i><b>${esc(x.n)}</b><small>${mas(x)}</small></span>`, 'op-muestra')).join('')}</div>`)}
          ${paso('04', 'Cobertura', 'cob', `<div class="op-colores">${t.coberturas.map((x, i) => radio('cob', x, i,
            `<span><i style="background:${esc(x.color)}"></i><b>${esc(x.n)}</b></span>`, 'op-color')).join('')}</div>`)}
          ${paso('05', 'Detalles', 'ext', `<div class="op-extras">${t.extras.map((x) =>
            `<label class="op-extra"><input type="checkbox" name="ext" value="${esc(x.id)}"><span><b>${esc(x.n)}</b><small>+${eur(x.p)}</small></span></label>`).join('')}</div>`)}
          ${paso('06', 'Mensaje', 'txt', `<div class="campo"><label for="texto">Nombre o frase (opcional). Va en el topper o escrito sobre la tarta.</label><input id="texto" maxlength="16" placeholder="Por ejemplo: Lucía"></div>
            <p class="ayuda">¿Quieres algo que no está aquí, como un personaje, una foto o sin gluten? <a href="contacto.html">Escríbenos</a> y te hacemos un presupuesto.</p>`)}
        </form>
        </div></div></section>
        <div class="barra-tarta"><div><small>Tu tarta</small><span class="total" id="total-m"></span></div>
          <button class="btn" id="anadir-m"${D.ajustes.pedidosAbiertos ? '' : ' disabled'}>Añadir a la cesta</button></div>`;
      const conf = () => ({
        tam: $('input[name=tam]:checked').value, biz: $('input[name=biz]:checked').value, rel: $('input[name=rel]:checked').value,
        cob: $('input[name=cob]:checked').value, extras: $$('input[name=ext]:checked').map((x) => x.value), texto: $('#texto').value.trim()
      });
      const nombre = (lista, id) => (lista.find((x) => x.id === id) || {}).n || '';
      const pintar = () => {
        const c = conf(), l = P.linea({ k: 't', conf: c, cant: 1 }, D);
        const tam = t.tamanos.find((x) => x.id === c.tam);
        $('#dib').innerHTML = window.tartaMedida(l.dibujo);
        $('#corte').innerHTML = window.tartaCorte(l.dibujo);
        $('#dentro').textContent = `Bizcocho de ${nombre(t.bizcochos, c.biz).toLowerCase()} con ${nombre(t.rellenos, c.rel).toLowerCase()}.`;
        $('#pie-lienzo').textContent = `${tam.n} · ${tam.raciones} · ${tam.pisos} ${tam.pisos === 1 ? 'piso' : 'pisos'}`;
        $('#total').textContent = eur(l.total); $('#total-m').textContent = eur(l.total);
        $('#res').innerHTML = l.detalle.split(', ').map((s) => `<li>${esc(s)}</li>`).join('');
        $('#elegido-tam').textContent = tam.n; $('#elegido-biz').textContent = nombre(t.bizcochos, c.biz);
        $('#elegido-rel').textContent = nombre(t.rellenos, c.rel); $('#elegido-cob').textContent = nombre(t.coberturas, c.cob);
        $('#elegido-ext').textContent = c.extras.length ? c.extras.length + (c.extras.length === 1 ? ' elegido' : ' elegidos') : '';
      };
      $('#f').addEventListener('input', pintar);
      $('#f').addEventListener('submit', (e) => e.preventDefault());
      $('#anadir').addEventListener('click', () => anadir({ k: 't', conf: conf(), cant: 1 }));
      $('#anadir-m').addEventListener('click', () => anadir({ k: 't', conf: conf(), cant: 1 }));
      pintar();
    },

    celebraciones() {
      const ss = D.servicios.filter((s) => s.activo !== false);
      main.innerHTML = cabPagina('Celebraciones', 'Cumpleaños, bodas, comuniones o la fiesta de la oficina: nos encargamos de lo dulce para que tú solo disfrutes.', 'Para tus fiestas') +
        `<section class="seccion"><div class="envoltura"><div class="rejilla ajusta">${ss.map(tarjServicio).join('')}</div></div></section>
        <section class="seccion amarillo" id="presupuesto"><div class="envoltura doble">
          <div><span class="pegatina">Sin compromiso</span><h2>Pide tu presupuesto</h2><p>Cuéntanos qué celebras y te respondemos en 24–48 horas con una propuesta y el precio cerrado. Pedir presupuesto no te compromete a nada.</p>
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
            <button class="btn" type="submit">Enviar petición</button></form>
        </div></section>`;
      $$('[data-servicio]').forEach((b) => b.addEventListener('click', () => { $('#servicio').value = b.dataset.servicio; }));
      formulario('#f', '/api/presupuesto', () => ({
        servicio: $('#servicio').value, fecha: $('#fecha').value, invitados: $('#invitados').value,
        nombre: $('#nombre').value, telefono: $('#telefono').value, email: $('#email').value, mensaje: $('#mensaje').value
      }), '¡Recibido! Te respondemos con tu presupuesto en 24–48 horas.');
    },

    nosotros() {
      const t = D.ajustes.textos, c = D.ajustes.contacto;
      main.innerHTML = cabPagina('Nosotros', 'Un obrador pequeño en Granada con ganas de que cada tarta sea la protagonista de la fiesta.', 'El obrador') +
        `<section class="seccion"><div class="envoltura doble"><div><span class="pegatina">Nuestra historia</span><h2>Cómo empezó todo</h2><p>${esc(t.nosotros)}</p>
          <a class="btn" href="tienda.html">Ver lo que hacemos</a></div>
          ${hueco('img/nosotros.jpg', 'El obrador de Dulce Gracia', 'Foto del obrador', 'foto-alta')}</div></section>
        <section class="seccion rojo"><div class="envoltura"><div class="cab-seccion"><div><span class="pegatina">Lo que nunca cambia</span><h2>Tres promesas</h2></div></div><div class="pasos">
          <div class="paso"><h3>Ingredientes de verdad</h3><p>Mantequilla, huevos camperos, fruta de temporada y chocolate de cobertura. Nada de mezclas en polvo.</p></div>
          <div class="paso"><h3>Por encargo</h3><p>Horneamos para tu fecha, no para el escaparate. Por eso te pedimos unos días.</p></div>
          <div class="paso"><h3>Hecho en Granada</h3><p>Compramos cerca siempre que podemos y lo hacemos todo en nuestro obrador.</p></div>
        </div></div></section>
        <section class="seccion"><div class="envoltura"><span class="pegatina">Visítanos</span><h2>Ven a vernos</h2><p class="ayuda" style="font-size:16px">${esc(c.direccion)} · ${esc(c.horario)}</p><a class="btn blanco" href="contacto.html">Cómo llegar y contacto</a></div></section>`;
    },

    contacto() {
      const c = D.ajustes.contacto;
      main.innerHTML = cabPagina('Hablemos', 'Para pedidos especiales, dudas de alergias o simplemente para saludar.', 'Contacto') +
        `<section class="seccion"><div class="envoltura doble" style="align-items:start">
          <div class="datos-contacto">
            <h2>El obrador</h2>
            <p><b>Dirección</b><br>${esc(c.direccion)}</p><p><b>Horario</b><br>${esc(c.horario)}</p>
            <p><b>Teléfono</b><br><a href="tel:${esc(c.telefono.replace(/\s/g, ''))}">${esc(c.telefono)}</a></p>
            <p><b>Email</b><br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
            <div style="display:flex;gap:12px;flex-wrap:wrap">${c.whatsapp ? `<a class="btn" href="https://wa.me/${esc(c.whatsapp)}">WhatsApp</a>` : ''}${c.instagram ? `<a class="btn blanco" href="${esc(c.instagram)}">Instagram</a>` : ''}</div>
          </div>
          <form class="caja" id="f" novalidate><h2>Escríbenos</h2>
            <div class="campo"><label for="nombre">Nombre</label><input id="nombre" autocomplete="name" required maxlength="80"></div>
            <div class="dos"><div class="campo"><label for="email">Email</label><input id="email" type="email" autocomplete="email" required maxlength="120"></div>
              <div class="campo"><label for="telefono">Teléfono (opcional)</label><input id="telefono" type="tel" autocomplete="tel" maxlength="20"></div></div>
            <div class="campo"><label for="mensaje">Mensaje</label><textarea id="mensaje" required maxlength="2000"></textarea></div>
            ${privacidad('acepto')}<div id="estado" aria-live="polite"></div><button class="btn" type="submit">Enviar mensaje</button></form>
        </div></section>`;
      formulario('#f', '/api/mensaje', () => ({ nombre: $('#nombre').value, email: $('#email').value, telefono: $('#telefono').value, mensaje: $('#mensaje').value }),
        '¡Gracias! Te contestamos lo antes posible.');
    },

    cesta() {
      main.innerHTML = cabPagina('Tu cesta', '') + `<section class="seccion"><div class="envoltura" id="zona"></div></section>`;
      pintarCesta();
    },

    faq() {
      main.innerHTML = cabPagina('Preguntas frecuentes', 'Lo que más nos preguntáis. ¿No está la tuya? Escríbenos.', 'Ayuda') +
        `<section class="seccion"><div class="envoltura" style="max-width:860px">${(D.ajustes.faq || []).map((f) => `<details class="pregunta"><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('')}
        <p style="margin-top:28px"><a class="btn blanco" href="contacto.html">Tengo otra pregunta</a></p></div></section>`;
    },

    legal() {
      $$('[data-d]').forEach((el) => {
        const v = el.dataset.d.split('.').reduce((o, k) => (o || {})[k], D.ajustes);
        if (v) el.textContent = v; else { el.textContent = el.dataset.falta || 'Pendiente de completar'; el.classList.add('falta'); }
      });
    }
  };

  function tarjServicio(s) {
    return `<article class="tarjeta servicio">${hueco(s.foto || `img/${s.id}.jpg`, s.nombre, s.nombre, 'foto ' + tono(s.color))}
      <div class="info"><h3>${esc(s.nombre)}</h3><div class="precio"><small>desde </small>${eur(s.desde)} <small>/ ${esc(s.unidad)}</small></div><p>${esc(s.texto)}</p>
      <ul class="lista-check">${(s.incluye || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      <a class="btn peq blanco" href="celebraciones.html#presupuesto" data-servicio="${esc(s.id)}" style="margin-top:auto;align-self:start">Pedir presupuesto</a></div></article>`;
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
      z.innerHTML = `<div class="vacia"><h2>Tu cesta está vacía</h2><p class="ayuda" style="font-size:16px">Todavía no hay nada aquí. Eso tiene fácil arreglo.</p>
        <div class="acciones"><a class="btn" href="tienda.html">Ir a la tienda</a><a class="btn blanco" href="tarta.html">Diseñar una tarta</a></div></div>`;
      if (lineas.length) guardarCesta([]);
      return;
    }
    const min = P.primeraFecha(aj, c.hayTarta);
    const cerrados = (aj.diasSemanaCerrado || []).map((n) => P.DIAS[n].endsWith('s') ? P.DIAS[n] : P.DIAS[n] + 's').join(' y ');
    z.innerHTML = `${cerradoAviso()}<div class="etapas"><span class="activa">1 · Tu cesta</span><span class="activa">2 · Tus datos</span><span>3 · ¡Listo!</span></div>
      <div class="cesta"><div>
        ${c.lineas.map((l, i) => `<div class="linea">${l.k === 't' ? `<div class="mini foto-hueco tono-amarillo">${window.tartaMedida(l.dibujo)}</div>` : hueco(l.foto || `img/${l.id}.jpg`, '', l.nombre, 'mini tono-menta')}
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
        <button class="btn" type="submit" style="width:100%"${aj.pedidosAbiertos ? '' : ' disabled'}>Hacer el pedido</button>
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

  /* ---------- Cambiar de apartado sin recargar la página ----------
     Al pulsar un enlace de la web se trae solo el contenido nuevo y se cambia en el sitio,
     como una app. El historial del navegador (atrás y adelante) sigue funcionando. */
  const guardadas = new Map();
  let ruta = location.pathname;
  async function traer(url) {
    if (!guardadas.has(url)) {
      const r = await fetch(url, { headers: { Accept: 'text/html' } });
      if (!r.ok) throw new Error(r.status);
      guardadas.set(url, await r.text());
    }
    return new DOMParser().parseFromString(guardadas.get(url), 'text/html');
  }
  async function ir(destino, empujar) {
    const u = new URL(destino, location.href);
    let doc;
    main.classList.add('cambiando');
    try { doc = await traer(u.pathname); } catch (e) { location.href = u.href; return; }
    const nuevo = doc.body.dataset.pagina, m = doc.getElementById('main');
    if (!nuevo || !m) { location.href = u.href; return; }
    await new Promise((r) => setTimeout(r, 120));
    if (empujar) history.pushState(null, '', u.href);
    ctl.abort(); ctl = new AbortController();
    pagina = nuevo; document.body.dataset.pagina = nuevo; ruta = u.pathname;
    document.title = doc.title;
    const d = doc.querySelector('meta[name=description]'), md = $('meta[name=description]');
    if (d && md) md.content = d.content;
    main.innerHTML = m.innerHTML;
    $('#menu')?.classList.remove('abierto');
    cabecera();
    (paginas[pagina] || (() => { }))();
    scrollTo(0, 0);
    main.classList.remove('cambiando');
    main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true });
  }
  function navegacion() {
    history.replaceState({ almibar: true }, '');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
      const u = new URL(a.getAttribute('href'), location.href);
      if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname) || /\/admin\//.test(u.pathname)) return;
      if (u.pathname === location.pathname) { if (!u.hash) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } return; } // mismo apartado
      e.preventDefault();
      ir(u.href, true);
    });
    addEventListener('popstate', () => { if (location.pathname !== ruta) ir(location.href, false); });
  }

  /* ---------- Arranque ---------- */
  (async () => {
    await cargar();
    cabecera(); pie();
    (paginas[pagina] || (() => { }))();
    addEventListener('storage', (e) => { if (e.key === CLAVE) { contador(); if (pagina === 'cesta') pintarCesta(); } });
    navegacion();
  })();
}
