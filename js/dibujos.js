/* Almíbar · dibujos en SVG con estilo pegatina (contorno negro grueso y colores planos).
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

  /* Tarta del configurador: pisos según tamaño, color de cobertura, bizcocho visible en el corte, extras. */
  window.tartaMedida = function (o) {
    const pisos = o.pisos || 1, cob = o.cobertura || '#b8913a', biz = o.bizcocho || '#ffe8a8';
    const x = o.extras || [];
    const alto = 46, base = 178;
    let s = `<ellipse cx="160" cy="${base + 8}" rx="140" ry="12" fill="${K}" opacity=".16"/>
      <path d="M20 ${base}h280" ${S} fill="none"/>`;
    for (let i = 0; i < pisos; i++) {
      const w = 210 - i * 56, x0 = 160 - w / 2, y = base - alto * (i + 1) - 4 * i;
      s += `<rect x="${x0}" y="${y}" width="${w}" height="${alto}" rx="8" fill="${cob}" ${S}/>`;
      s += `<path d="M${x0 + w - 34} ${y + 6}v${alto - 12}" stroke="${biz}" stroke-width="14"/>`;
      s += `<path d="M${x0 + w - 34} ${y + alto / 2}h0" stroke="${K}" stroke-width="0"/>`;
      if (x.includes('goteo')) {
        let g = `M${x0} ${y + 4}`;
        for (let k = 0; k < w; k += 22) g += `h12v${10 + ((k * 7) % 14)}a5 5 0 0 0 10 0v-${10 + ((k * 7) % 14)}`;
        s += `<path d="${g}V${y - 2}H${x0}z" fill="#5a3020" stroke="${K}" stroke-width="1.6"/>`;
      }
      if (x.includes('sprinkles')) {
        const cols = ['#7a2531', '#1f4d3a', '#b8913a', '#4d6f96', '#fff'];
        for (let k = 0; k < Math.floor(w / 16); k++) {
          const sx = x0 + 10 + k * 15, sy = y + 18 + ((k * 13) % 20);
          s += `<rect x="${sx}" y="${sy}" width="9" height="4" rx="2" fill="${cols[k % 5]}" stroke="${K}" stroke-width="1" transform="rotate(${(k * 53) % 180} ${sx + 4} ${sy + 2})"/>`;
        }
      }
    }
    const topY = base - alto * pisos - 4 * (pisos - 1);
    if (x.includes('velas')) s += `<rect x="150" y="${topY - 40}" width="20" height="40" rx="4" fill="#1f4d3a" ${S}/><path d="M160 ${topY - 44}c-8-10 0-18 0-22 6 8 8 14 0 22z" fill="#b8913a" stroke="${K}" stroke-width="1.6"/>`;
    if (x.includes('topper')) s += `<path d="M120 ${topY}v-46M200 ${topY}v-46" ${S}/><rect x="110" y="${topY - 74}" width="100" height="34" rx="6" fill="#fff" ${S}/><text x="160" y="${topY - 51}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="17" fill="${K}">${(o.texto || '¡Felicidades!').slice(0, 12).replace(/[<>&"]/g, '')}</text>`;
    if (x.includes('figuras')) s += `<g transform="translate(${160 + (210 - (pisos - 1) * 56) / 2 - 56} ${topY - 34})"><circle cx="14" cy="14" r="14" fill="#7a2531" ${S}/><circle cx="9" cy="11" r="2.5" fill="${K}"/><circle cx="19" cy="11" r="2.5" fill="${K}"/><path d="M8 18c4 4 8 4 12 0" ${S} fill="none" stroke-width="1.6"/></g>`;
    return `<svg viewBox="0 0 320 200" role="img" aria-label="Vista previa de tu tarta">${s}</svg>`;
  };
})();
