/* Dulce Gracia · dibujos en SVG con estilo pegatina (contorno negro grueso y colores planos).
   dibujo({t, a, b, c}) devuelve el SVG de un producto. tartaMedida(opciones) dibuja la tarta del configurador. */
(function () {
  const K = '#3a322c';
  const S = `stroke="${K}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
  const sombra = (w, x = 100, y = 182) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="9" fill="${K}" opacity=".18"/>`;
  const chispas = (cols) => {
    const pts = [[52, 96], [78, 84], [104, 100], [130, 86], [150, 98], [66, 108], [120, 110], [92, 90]];
    return pts.map(([x, y], i) => `<rect x="${x}" y="${y}" width="11" height="4" rx="2" fill="${cols[i % cols.length]}" transform="rotate(${(i * 47) % 180} ${x + 5} ${y + 2})"/>`).join('');
  };

  const f = {
    tarta: ({ a, b, c }) => `${sombra(78)}
      <path d="M24 174h152" ${S} fill="none"/>
      <path d="M36 92h128v70a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8z" fill="${b}" ${S}/>
      <path d="M36 124h128" ${S} fill="none"/>
      <path d="M36 92c0-12 128-12 128 0v10c-10 14-18-2-28 8s-18-6-28 6-18-6-28 4-18-8-28 4-10 0-16-4z" fill="${a}" ${S}/>
      <path d="M58 130h84" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="100" cy="66" r="13" fill="#7a2531" ${S}/><path d="M100 53c2-10 10-14 16-14" ${S} fill="none"/>
      <circle cx="96" cy="62" r="3" fill="#fff"/>`,
    cupcake: ({ a, b, c }) => `${sombra(52)}
      <path d="M60 112h80l-10 62H70z" fill="${b}" ${S}/>
      <path d="M78 112l4 62M100 112v62M122 112l-4 62" ${S} fill="none"/>
      <path d="M52 114c-10-22 14-30 20-30-2-22 22-30 32-20 14-14 40 0 30 20 14 2 22 16 14 30z" fill="${a}" ${S}/>
      ${chispas(['#b8913a', '#7a2531', '#fff', '#1f4d3a'])}
      <circle cx="104" cy="50" r="11" fill="${c}" ${S}/>`,
    galleta: ({ a, b, c }) => `${sombra(62)}
      <circle cx="100" cy="104" r="64" fill="${a}" ${S}/>
      <path d="M100 58l13 27 29 4-21 20 5 29-26-14-26 14 5-29-21-20 29-4z" fill="${b}" ${S}/>
      <circle cx="62" cy="132" r="6" fill="${c}"/><circle cx="142" cy="134" r="6" fill="${c}"/><circle cx="70" cy="72" r="5" fill="${c}"/><circle cx="138" cy="70" r="5" fill="${c}"/>`,
    macaron: ({ a, b, c }) => `${sombra(64)}
      <g transform="translate(0 30)"><rect x="40" y="108" width="120" height="34" rx="17" fill="${c}" ${S}/><path d="M44 125h112" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>
      <g transform="translate(-6 -28)"><rect x="40" y="108" width="120" height="34" rx="17" fill="${b}" ${S}/><path d="M44 125h112" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>
      <g transform="translate(6 -84)"><rect x="40" y="108" width="120" height="34" rx="17" fill="${a}" ${S}/><path d="M44 125h112" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>`,
    bolsa: ({ a, b, c }) => `${sombra(56)}
      <path d="M56 50h88l10 122H46z" fill="${a}" ${S}/>
      <path d="M56 50l8-16h72l8 16" fill="${a}" ${S}/>
      <rect x="62" y="92" width="76" height="52" rx="8" fill="${b}" ${S}/>
      <path d="M78 118h44" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
      <path d="M66 34l6 16M134 34l-6 16" ${S} fill="none"/>`,
    tableta: ({ a, b, c }) => `${sombra(62)}
      <g transform="rotate(-8 100 110)">
      <rect x="44" y="40" width="112" height="134" rx="10" fill="${a}" ${S}/>
      <path d="M44 84h112M44 128h112M81 40v134M119 40v134" stroke="#2a150c" stroke-width="1.8"/>
      <path d="M40 104h120v74H40z" fill="${b}" ${S}/>
      <path d="M58 140h84" stroke="${c}" stroke-width="9" stroke-linecap="round"/></g>`,
    bote: ({ a, b, c }) => `${sombra(50)}
      <rect x="58" y="62" width="84" height="112" rx="14" fill="#fff" ${S}/>
      <rect x="54" y="38" width="92" height="28" rx="8" fill="${a}" ${S}/>
      <rect x="58" y="104" width="84" height="40" fill="${b}" ${S}/>
      ${[[70, 80, a], [96, 86, c], [120, 78, b], [80, 156, c], [110, 160, a], [126, 152, '#b8913a']].map(([x, y, col], i) => `<rect x="${x}" y="${y}" width="12" height="5" rx="2.5" fill="${col}" transform="rotate(${i * 50} ${x + 6} ${y + 2})"/>`).join('')}`,
    molde: ({ a, b, c }) => `${sombra(74)}
      <ellipse cx="100" cy="138" rx="70" ry="24" fill="${a}" ${S}/>
      <path d="M30 98v40c0 13 31 24 70 24s70-11 70-24V98" fill="${a}" ${S}/>
      <ellipse cx="100" cy="98" rx="70" ry="24" fill="#eef0f4" ${S}/>
      <rect x="158" y="106" width="22" height="16" rx="4" fill="${b}" ${S}/>
      <path d="M50 132c16 8 84 8 100 0" stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    manga: ({ a, b, c }) => `${sombra(58)}
      <g transform="rotate(30 100 100)">
      <path d="M62 34h76l-26 104H88z" fill="${a}" ${S}/>
      <path d="M88 138h24l-4 22h-16z" fill="#c8ccd6" ${S}/>
      <path d="M62 34c10-12 66-12 76 0" fill="${b}" ${S}/>
      <path d="M78 70h44" stroke="${c}" stroke-width="7" stroke-linecap="round"/></g>
      <circle cx="58" cy="166" r="9" fill="${c}" ${S}/><circle cx="78" cy="172" r="6" fill="${b}" ${S}/>`,
    giratorio: ({ a, b, c }) => `${sombra(78)}
      <path d="M82 120h36l14 50H68z" fill="${b}" ${S}/>
      <ellipse cx="100" cy="170" rx="54" ry="10" fill="${b}" ${S}/>
      <ellipse cx="100" cy="112" rx="80" ry="20" fill="${a}" ${S}/>
      <path d="M40 80c12-16 26-20 40-20M160 80c-12-16-26-20-40-20" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M152 70l10 10-14 2" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  };

  window.dibujo = function (il, titulo) {
    const d = il && f[il.t] ? il : { t: 'tarta', a: '#fff', b: '#b8913a', c: '#7a2531' };
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${titulo ? String(titulo).replace(/[<>&"]/g, '') : 'Dibujo'}">${f[d.t](d)}</svg>`;
  };

  /* Tarta del configurador: ilustración con volumen sobre un pie de porcelana.
     o = { pisos, escala (0..1, según el tamaño), cobertura, bizcocho, relleno, extras, texto } */
  const mezcla = (hex, con, t) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(con.slice(1), 16);
    const c = (sh) => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
    return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
  };
  const luz = (h, t) => mezcla(h, '#ffffff', t), oscuro = (h, t) => mezcla(h, '#2a1c14', t);
  const limpio = (h, d) => (/^#[0-9a-f]{6}$/i.test(h || '') ? h : d);
  const brillo = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; };
  let uid = 0;
  const azar = (n) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
  window.tartaMedida = function (o) {
    const id = 't' + (++uid);
    const pisos = Math.max(1, Math.min(3, o.pisos || 1));
    const cob = limpio(o.cobertura, '#f6f0e4');
    const x = o.extras || [];
    const esc = o.escala == null ? 1 : Math.max(0, Math.min(1, o.escala));
    const CX = 240, PLATO = 372;
    const anchoBase = pisos === 1 ? 190 + 70 * esc : 268;
    const altoBase = pisos === 1 ? 96 + 34 * esc : 84;
    const defs = `<linearGradient id="${id}c" x1="0" x2="1">
        <stop offset="0" stop-color="${oscuro(cob, .16)}"/><stop offset=".22" stop-color="${luz(cob, .14)}"/>
        <stop offset=".55" stop-color="${cob}"/><stop offset=".86" stop-color="${oscuro(cob, .12)}"/><stop offset="1" stop-color="${oscuro(cob, .24)}"/></linearGradient>
      <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${luz(cob, .2)}"/><stop offset="1" stop-color="${luz(cob, .04)}"/></linearGradient>
      <linearGradient id="${id}p" x1="0" x2="1"><stop offset="0" stop-color="#e9e4dc"/><stop offset=".3" stop-color="#ffffff"/><stop offset=".7" stop-color="#f4f0ea"/><stop offset="1" stop-color="#d9d3ca"/></linearGradient>
      <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#a8832f"/><stop offset=".45" stop-color="#e2c378"/><stop offset="1" stop-color="#9a7428"/></linearGradient>
      <linearGradient id="${id}d" x1="0" x2="1"><stop offset="0" stop-color="#3a2219"/><stop offset=".3" stop-color="#6b4331"/><stop offset="1" stop-color="#2f1b13"/></linearGradient>
      <radialGradient id="${id}f" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff6c8"/><stop offset=".55" stop-color="#f6b54a"/><stop offset="1" stop-color="#e07a2a" stop-opacity="0"/></radialGradient>`;
    let s = '';
    // pie de porcelana
    s += `<ellipse cx="${CX}" cy="428" rx="150" ry="9" fill="#2a1c14" opacity=".10"/>
      <path d="M${CX - 46} 426c10-8 18-22 22-40h48c4 18 12 32 22 40z" fill="url(#${id}p)"/>
      <ellipse cx="${CX}" cy="426" rx="58" ry="7" fill="#e6e0d7"/>
      <ellipse cx="${CX}" cy="${PLATO + 6}" rx="172" ry="22" fill="#d8d1c6"/>
      <ellipse cx="${CX}" cy="${PLATO}" rx="172" ry="22" fill="url(#${id}p)"/>
      <ellipse cx="${CX}" cy="${PLATO - 2}" rx="150" ry="16" fill="#fbf9f5"/>`;
    const capas = [];
    let yBase = PLATO;
    for (let i = 0; i < pisos; i++) {
      const w = i === 0 ? anchoBase : capas[i - 1].w * 0.72;
      const h = i === 0 ? altoBase : capas[i - 1].h * 0.9;
      const ry = w * 0.085, top = yBase - h;
      capas.push({ w, h, ry, top, base: yBase });
      yBase = top;
    }
    const pastel = ['#e8b9b0', '#bfcdb2', '#f1d9a4', '#b8c6d6', '#ffffff', '#d9a7a0'];
    capas.forEach((c, i) => {
      const x0 = CX - c.w / 2, x1 = CX + c.w / 2, rx = c.w / 2;
      s += `<ellipse cx="${CX}" cy="${c.base}" rx="${rx + 4}" ry="${c.ry + 3}" fill="#2a1c14" opacity=".12"/>`;
      s += `<path d="M${x0} ${c.top}V${c.base}A${rx} ${c.ry} 0 0 0 ${x1} ${c.base}V${c.top}z" fill="url(#${id}c)"/>`;
      s += `<ellipse cx="${CX}" cy="${c.top}" rx="${rx}" ry="${c.ry}" fill="url(#${id}t)"/>`;
      s += `<path d="M${x0 + 3} ${c.top + 2}A${rx - 3} ${c.ry - 1} 0 0 0 ${x1 - 3} ${c.top + 2}" fill="none" stroke="${luz(cob, .35)}" stroke-width="1.4" opacity=".8"/>`;
      if (x.includes('figuras')) { // perlas de fondant en la base de cada piso
        for (let k = 1; k < 16; k++) {
          const t = -1 + k / 8, px = CX + t * rx * 0.97, py = c.base + c.ry * Math.sqrt(Math.max(0, 1 - t * t)) - 2;
          s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(c.w / 80).toFixed(1)}" fill="#fbf6ec" stroke="#d8cdbb" stroke-width=".6"/>`;
        }
      }
      if (x.includes('sprinkles')) {
        const n = Math.round(c.w / 9);
        for (let k = 0; k < n; k++) {
          const t = -0.86 + azar(k + i * 50) * 1.72, px = CX + t * rx;
          const yMin = c.top + c.ry * Math.sqrt(1 - t * t) + 8, yMax = c.base + c.ry * Math.sqrt(1 - t * t) - 10;
          const py = yMin + azar(k * 3.1 + i * 7 + 1) * (yMax - yMin);
          s += `<rect x="${(px - 3.5).toFixed(1)}" y="${py.toFixed(1)}" width="7" height="2.6" rx="1.3" fill="${pastel[k % pastel.length]}" transform="rotate(${Math.round(azar(k + 9) * 180)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
        }
      }
    });
    const top = capas[capas.length - 1];
    const tx0 = CX - top.w / 2, tx1 = CX + top.w / 2, trx = top.w / 2;
    if (x.includes('goteo')) {
      s += `<ellipse cx="${CX}" cy="${top.top}" rx="${trx + 1}" ry="${top.ry + 1}" fill="url(#${id}d)"/>`;
      s += `<path d="M${tx0 - 1} ${top.top}A${trx + 1} ${top.ry + 1} 0 0 0 ${tx1 + 1} ${top.top}V${top.top + 7}A${trx + 1} ${top.ry + 1} 0 0 1 ${tx0 - 1} ${top.top + 7}z" fill="url(#${id}d)"/>`;
      for (let k = 0; k < 13; k++) {
        const t = -0.9 + k * 0.15; if (Math.abs(t) > 0.92) continue;
        const px = CX + t * trx, py = top.top + top.ry * Math.sqrt(1 - t * t) + 2;
        const L = 10 + ((k * 7) % 5) * 6 * (top.h / 80), wd = 8 + (k % 3) * 2;
        s += `<rect x="${(px - wd / 2).toFixed(1)}" y="${py.toFixed(1)}" width="${wd}" height="${L.toFixed(1)}" rx="${wd / 2}" fill="url(#${id}d)"/>`;
        s += `<path d="M${(px - wd / 4).toFixed(1)} ${(py + 3).toFixed(1)}v${(L * .55).toFixed(1)}" stroke="#a07a62" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>`;
      }
      s += `<ellipse cx="${CX - trx * .35}" cy="${top.top - top.ry * .35}" rx="${trx * .28}" ry="${top.ry * .22}" fill="#fff" opacity=".18"/>`;
    }
    if (x.includes('figuras')) { // flores de fondant sobre el piso de arriba
      const flor = (fx, fy, r, col) => {
        let f = '';
        for (let k = 0; k < 5; k++) { const a = k * 1.2566; f += `<ellipse cx="${(fx + Math.cos(a) * r).toFixed(1)}" cy="${(fy + Math.sin(a) * r * .6).toFixed(1)}" rx="${r}" ry="${(r * .72).toFixed(1)}" fill="${col}" stroke="${oscuro(col, .12)}" stroke-width=".6"/>`; }
        return f + `<circle cx="${fx}" cy="${fy}" r="${(r * .45).toFixed(1)}" fill="#e2c378"/>`;
      };
      const fy = top.top + top.ry * .2;
      s += flor(CX + trx * .52, fy - 2, 9, '#f2d3cd') + flor(CX + trx * .3, fy + 6, 7, '#fbf6ec') + flor(CX + trx * .7, fy + 7, 6, '#dfe6d3');
    }
    if (x.includes('velas')) {
      (x.includes('topper') ? [-0.78, -0.62, -0.46] : [-0.32, -0.12, 0.08]).forEach((t, k) => {
        const vx = CX + t * trx, vy = top.top + top.ry * .1 + k * 2, hv = 40 - k * 4;
        s += `<rect x="${vx - 3}" y="${vy - hv}" width="6" height="${hv}" rx="1.5" fill="#fbf7ef" stroke="#d9cfc0" stroke-width=".6"/>`;
        for (let r = 6; r < hv; r += 8) s += `<path d="M${vx - 3} ${vy - hv + r}l6 -3" stroke="#d8a7a0" stroke-width="1.6"/>`;
        s += `<path d="M${vx} ${vy - hv}v-4" stroke="#3a2a22" stroke-width="1"/>`;
        s += `<circle cx="${vx}" cy="${vy - hv - 11}" r="12" fill="url(#${id}f)" opacity=".55"/>`;
        s += `<path d="M${vx} ${vy - hv - 20}c-5 7-5 12 0 15c5-3 5-8 0-15z" fill="#f8c55a"/><path d="M${vx} ${vy - hv - 13}c-2 3-2 5 0 7c2-2 2-4 0-7z" fill="#fff4cf"/>`;
      });
    }
    const texto = String(o.texto || '').replace(/[<>&"]/g, '').slice(0, 16);
    if (x.includes('topper')) {
      const t = texto || 'Felicidades';
      const fs = t.length > 11 ? 30 : 38, ty = top.top - 62;
      s += `<path d="M${CX - 34} ${top.top + 4}V${ty + 4}M${CX + 34} ${top.top + 4}V${ty + 4}" stroke="url(#${id}g)" stroke-width="2.2"/>`;
      s += `<text x="${CX}" y="${ty}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="500" font-size="${fs}" fill="url(#${id}g)" stroke="#8a6a24" stroke-width=".4">${t}</text>`;
    } else if (texto) {
      const col = brillo(cob) > 150 ? '#5b3a2c' : '#fbf6ec';
      s += `<text x="${CX}" y="${top.top + top.h * .62}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="${Math.min(26, top.w / 7)}" fill="${col}">${texto}</text>`;
    }
    const arriba = Math.max(0, Math.min(150, top.top - (x.includes('topper') ? 100 : x.includes('velas') ? 75 : 40)));
    return `<svg viewBox="0 ${Math.round(arriba)} 480 ${Math.round(440 - arriba)}" role="img" aria-label="Vista previa de tu tarta"><defs>${defs}</defs>${s}</svg>`;
  };

  /* Corte de la tarta: capas de bizcocho y relleno vistas por dentro. */
  window.tartaCorte = function (o) {
    const id = 'c' + (++uid);
    const biz = limpio(o.bizcocho, '#f0d9a0'), rel = limpio(o.relleno, '#f6ecd8'), cob = limpio(o.cobertura, '#f6f0e4');
    let s = `<defs><pattern id="${id}m" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1" fill="${oscuro(biz, .25)}" opacity=".5"/><circle cx="6.5" cy="7" r=".8" fill="${luz(biz, .4)}" opacity=".7"/></pattern></defs>`;
    s += `<path d="M10 22Q10 12 20 12H180Q190 12 190 22V118Q190 128 180 128H20Q10 128 10 118z" fill="${cob}" stroke="${oscuro(cob, .12)}" stroke-width="1"/>`;
    const capas = [[20, 26, 'b'], [46, 10, 'r'], [56, 26, 'b'], [82, 10, 'r'], [92, 26, 'b']];
    capas.forEach(([y, h, t]) => {
      s += `<rect x="18" y="${y}" width="164" height="${h}" fill="${t === 'b' ? biz : rel}"/>`;
      if (t === 'b') s += `<rect x="18" y="${y}" width="164" height="${h}" fill="url(#${id}m)"/>`;
    });
    return `<svg viewBox="0 0 200 140" role="img" aria-label="Por dentro">${s}</svg>`;
  };
})();
