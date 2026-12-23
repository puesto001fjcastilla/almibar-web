/* Dulce Gracia · cálculo de precios y fechas.
   Lo usan la web (para enseñar el total) y el servidor (que vuelve a calcularlo todo:
   el precio que manda el navegador nunca se usa). */
(function (exp) {
  if (typeof module !== 'undefined' && module.exports) module.exports = exp;
  else window.Precios = exp;
})((function () {
  const r2 = (n) => Math.round(n * 100) / 100;

  /* Una línea de la cesta: {k:'p', id, v, cant} o {k:'t', conf:{tam,biz,rel,cob,extras,texto}, cant} */
  function linea(l, d) {
    const cant = Math.max(1, Math.min(50, parseInt(l && l.cant, 10) || 1));
    if (l && l.k === 'p') {
      const p = d.productos.find((x) => x.id === l.id && x.activo !== false);
      if (!p) return null;
      const v = p.variantes[parseInt(l.v, 10) || 0];
      if (!v) return null;
      return { k: 'p', id: p.id, v: p.variantes.indexOf(v), cant, nombre: p.nombre, detalle: v.n, unit: r2(v.p), total: r2(v.p * cant), ilus: p.ilus, foto: p.foto || '' };
    }
    if (l && l.k === 't') {
      const c = l.conf || {}, t = d.tarta;
      const tam = t.tamanos.find((x) => x.id === c.tam);
      const biz = t.bizcochos.find((x) => x.id === c.biz);
      const rel = t.rellenos.find((x) => x.id === c.rel);
      const cob = t.coberturas.find((x) => x.id === c.cob);
      if (!tam || !biz || !rel || !cob) return null;
      const extras = t.extras.filter((x) => Array.isArray(c.extras) && c.extras.includes(x.id));
      const texto = String(c.texto || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 40);
      const unit = r2(tam.p + (biz.p || 0) + (rel.p || 0) + extras.reduce((s, x) => s + x.p, 0));
      const detalle = [tam.n + ' (' + tam.raciones + ')', 'bizcocho de ' + biz.n.toLowerCase(), 'relleno de ' + rel.n.toLowerCase(), 'cobertura ' + cob.n.toLowerCase()]
        .concat(extras.map((x) => x.n.toLowerCase())).join(', ') + (texto ? ' · texto: «' + texto + '»' : '');
      return {
        k: 't', conf: { tam: tam.id, biz: biz.id, rel: rel.id, cob: cob.id, extras: extras.map((x) => x.id), texto },
        cant, nombre: 'Tarta a medida', detalle, unit, total: r2(unit * cant),
        dibujo: { pisos: tam.pisos, escala: t.tamanos.length > 1 ? t.tamanos.indexOf(tam) / (t.tamanos.length - 1) : 1, cobertura: cob.color, bizcocho: biz.color, relleno: rel.color, extras: extras.map((x) => x.id), texto }
      };
    }
    return null;
  }

  function cesta(lineas, d, entrega) {
    const ls = (Array.isArray(lineas) ? lineas : []).slice(0, 60).map((l) => linea(l, d)).filter(Boolean);
    const subtotal = r2(ls.reduce((s, l) => s + l.total, 0));
    const e = d.ajustes.envio || {};
    let envio = 0;
    if (entrega === 'envio' && e.activo && ls.length) envio = e.gratisDesde && subtotal >= e.gratisDesde ? 0 : r2(e.precio || 0);
    return { lineas: ls, subtotal, envio, total: r2(subtotal + envio), hayTarta: ls.some((l) => l.k === 't') };
  }

  /* Fechas en formato AAAA-MM-DD, siempre en hora local */
  const iso = (f) => f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
  const leer = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  function cerrado(f, aj) {
    return (aj.diasSemanaCerrado || []).includes(f.getDay()) || (aj.diasCerrados || []).includes(iso(f));
  }
  function primeraFecha(aj, hayTarta, hoy) {
    const f = hoy ? new Date(hoy) : new Date();
    f.setHours(0, 0, 0, 0);
    f.setDate(f.getDate() + ((aj.antelacion || {})[hayTarta ? 'tarta' : 'normal'] || 1));
    for (let i = 0; i < 60 && cerrado(f, aj); i++) f.setDate(f.getDate() + 1);
    return iso(f);
  }
  function fechaValida(s, aj, hayTarta) {
    const f = leer(s);
    if (!f) return 'Elige una fecha de entrega.';
    if (iso(f) < primeraFecha(aj, hayTarta)) return 'Esa fecha es demasiado pronto: la primera disponible es el ' + bonita(primeraFecha(aj, hayTarta)) + '.';
    const max = new Date(); max.setMonth(max.getMonth() + 6);
    if (f > max) return 'Solo aceptamos pedidos hasta 6 meses vista.';
    if (cerrado(f, aj)) return 'Ese día el obrador está cerrado. Elige otro, por favor.';
    return '';
  }
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function bonita(s) { const f = leer(s); return f ? DIAS[f.getDay()] + ' ' + f.getDate() + ' de ' + MESES[f.getMonth()] : s; }
  const euros = (n) => (Math.round(n * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';

  return { linea, cesta, primeraFecha, fechaValida, bonita, euros, iso, leer, DIAS };
})());
