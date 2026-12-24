/*
 * El plano: cómo se ve un contenido 2D dentro de la sala 3D (docs/sala-2d.md).
 *
 * Regla: lo que se lee o se responde está siempre de frente, quieto y en su tamaño. La profundidad solo guarda lo que ya
 * pasó o separa lo que está encimado. Hay cinco tipos de contenido, y a cada uno la profundidad le hace un trabajo distinto:
 *
 *   grafica   láminas: la figura se separa en capas (ejes, zona, curva, recta, puntos) y un hilo une los puntos con ellas
 *   pasos     los pasos anteriores quedan guardados detrás del actual, y se pueden traer al frente
 *   conteo    el caso anterior queda guardado detrás, y «Comparar» lo pone al lado, los dos de frente
 *   casos     cada suposición es una tablilla: la que choca se hunde, las que siguen en pie quedan adelante
 *   lectura   la hoja no se mueve: es HTML, no un dibujo. Solo la oración que sirve de prueba se levanta
 *
 * No cambia el contenido ni las piezas: toma el SVG de Kit.piezas[id].dibujar(datos, estado) y sus mismos datos.
 *
 * Sin DOM (sirven en Node, con pruebas en plano.test.js):
 *   Plano.tipoDe(pieza) → 'grafica' | 'pasos' | 'conteo' | 'casos' | 'lectura' | null
 *   Plano.laminas(svg, pieza) → { laminas: [{ id, nombre, color, svg }], puntos: [{ x, y }], caja: { x, y, w, h } }
 *   Plano.tablillas(datos, estado) → [{ titulo, columnas, filas: [{ celdas, fuera, seguro }] }]
 *   Plano.sinTablillas(datos) → los mismos datos sin la tabla de casos, para dibujar solo la escena
 *   Plano.hoja(datos, estado) → la hoja de lectura lista para escribirse en HTML, o null si trae un gráfico o una tabla
 *   Plano.ver(P, datos, estado) → { tipo, H, ts, svg }   qué se muestra: hoja, tablillas o dibujo
 * Con DOM:
 *   Plano.vista(el) → { pintar(pieza, datos, estado), separar(0..1), separable(), vaciar(), destruir() }
 *   Plano.rastro(el) → { pintar([{ rotulo, html }]) }   lo que ya pasó, detrás de lo de ahora
 */
(function (root, fabrica) {
  const api = fabrica(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Plano = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  // ---------- Qué tipo es cada pieza ----------
  // Una pieza nueva sin tipo se ve de frente, sin profundidad; plano.test.js avisa si una idea de los cinco cursos 2D la usa.
  const TIPOS = {
    grafica: ['ejes', 'recta', 'alg-region', 'alg-complejo', 'alg-venn', 'alg-funcion', 'alg-limites', 'alg-absoluto', 'alg-exponencial', 'alg-sistema', 'alg-reales', 'alg-tipos',
      'arit-venn', 'geo-figura', 'triangulo', 'trig-pos', 'trig-ct', 'trig-fn', 'trig-onda', 'trig-conica', 'trig-area', 'trig-polares', 'trig-arco',
      'trig-vista', 'trig-objeto', 'trig-giro', 'trig-plano', 'rm-aros', 'rm-ruedas', 'rm-rutas', 'rm-movimientos', 'rm-trazos', 'rm-traslados'],
    pasos: ['balanza', 'alg-tabla', 'alg-reparto', 'alg-matriz', 'alg-losetas', 'alg-objeto', 'alg-cenefa', 'alg-taller', 'alg-baldosas', 'rm-enunciado'],
    conteo: ['arit-tabla', 'arit-puesto', 'arit-conteo', 'arit-interes', 'arit-magnitudes', 'arit-mezcla', 'arit-porcentaje', 'arit-azar', 'arit-razona',
      'arit-proporcion', 'arit-boletos', 'arit-boleto', 'arit-datos', 'arit-queque', 'arit-sucesion', 'arit-feria', 'arit-cintas', 'arit-calculadora',
      'arit-reparto', 'arit-talonario', 'arit-bandejas', 'arit-arbol', 'arit-cuadrado', 'arit-monedas', 'alg-caja', 'ari-cubitos-3d', 'trig-medida', 'rm-casillas', 'rm-datos',
      'rm-optimo', 'rm-pesadas', 'rm-patrones', 'rm-juegos', 'rm-cronos', 'rm-sucesos'],
    casos: ['rm-veraz', 'rm-orden', 'rm-certeza', 'rm-flujo', 'rm-casos', 'rm-familia', 'rm-objeto', 'alg-logica', 'arit-encomienda'],
    lectura: ['rv-soporte', 'rv-texto', 'rv-definicion', 'rv-escalera', 'rv-arbol'],
  };
  const DE = {};
  for (const [t, ps] of Object.entries(TIPOS)) for (const p of ps) DE[p] = t;
  const tipoDe = pieza => DE[pieza] || null;

  // Cómo se llama cada lámina. El nombre general sale solo; una pieza puede afinarlo aquí.
  const NOMBRES = { plano: 'Ejes', zona: 'Zona', trazo: 'Figura', guia: 'Línea guía', punto: 'Puntos' };
  const NOMBRES_DE = {
    'trig-fn': { trazo: 'Curva', guia: 'Recta', punto: 'Cortes', zona: 'Franja' },
    'trig-pos': { trazo: 'Rueda', guia: 'Cinta', punto: 'Cortes' },
    ejes: { trazo: 'Curva', punto: 'Cortes' },
    recta: { plano: 'Recta numérica', zona: 'Tramo', trazo: 'Tramo' },
    'alg-region': { trazo: 'Fronteras', zona: 'Región', punto: 'Vértices', guia: 'Recta de nivel' },
    'alg-venn': { trazo: 'Conjuntos', zona: 'Resultado' },
    'arit-venn': { trazo: 'Conjuntos', zona: 'Resultado' },
  };
  const ORDEN = ['plano', 'zona', 'trazo', 'guia', 'punto'];

  // ---------- Láminas: el SVG de la pieza, repartido por lo que es cada trazo ----------
  // Las piezas escriben SVG bien formado, con comillas dobles; alcanza un lector chico y sirve también en Node.
  function leer(svg) {
    const raiz = { tag: '', attrs: '', hijos: [] }, pila = [raiz];
    const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
    let m;
    while ((m = re.exec(svg))) {
      const arriba = pila[pila.length - 1];
      if (m[5] !== undefined) { arriba.hijos.push(m[5]); continue; }
      if (m[1]) { if (pila.length > 1) pila.pop(); continue; }
      const nodo = { tag: m[2], attrs: m[3] || '', hijos: [] };
      arriba.hijos.push(nodo);
      if (!m[4]) pila.push(nodo);
    }
    return raiz.hijos.find(h => h.tag === 'svg') || null;
  }
  const escribir = n => (typeof n === 'string' ? n : n.hijos.length ? `<${n.tag}${n.attrs}>${n.hijos.map(escribir).join('')}</${n.tag}>` : `<${n.tag}${n.attrs}/>`);
  const attr = (n, k) => { const m = new RegExp(`(?:^|\\s)${k}="([^"]*)"`).exec(n.attrs); return m ? m[1] : null; };
  const colorDe = n => { const m = /var\(--(c-[a-z])\)/.exec(`${attr(n, 'stroke') || ''} ${attr(n, 'fill') || ''}`); return m ? m[1] : null; };
  const COMUNES = new Set(['defs', 'style', 'clipPath', 'mask', 'title', 'desc', 'linearGradient', 'radialGradient']);

  // Qué es una hoja del dibujo: 'texto' se decide después (va con la lámina de su color).
  function oficio(n, linaje) {
    const clases = [n, ...linaje].map(x => attr(x, 'class') || '').join(' ');
    const hereda = k => { for (const x of [n, ...linaje]) { const v = attr(x, k); if (v !== null) return v; } return null; };
    if (/kit-(cuadricula|eje)\b/.test(clases)) return 'plano';
    if (n.tag === 'text') return 'texto';
    const r = +(attr(n, 'r') || attr(n, 'rx') || 0);
    if ((n.tag === 'circle' || n.tag === 'ellipse') && r > 0 && r <= 9 && colorDe({ attrs: n.attrs + linaje.map(x => x.attrs).join('') })) return 'punto';
    const relleno = hereda('fill'), op = +(hereda('fill-opacity') || 1), linea = hereda('stroke');
    if (relleno && relleno !== 'none' && op < 0.5 && (!linea || linea === 'none')) return 'zona';
    if (hereda('stroke-dasharray')) return 'guia';
    return 'trazo';
  }

  function laminas(svg, pieza) {
    const raiz = leer(svg);
    if (!raiz) return { laminas: [], puntos: [], caja: null };
    const vb = (attr(raiz, 'viewBox') || '0 0 320 240').split(/\s+/).map(Number);
    const comunes = [], hojas = [], puntos = [];
    const andar = (n, linaje) => {
      if (typeof n === 'string') { if (n.trim()) hojas.push({ que: 'texto', color: null, svg: n, n: null }); return; }
      if (COMUNES.has(n.tag)) { comunes.push(escribir(n)); return; }
      if (n.tag === 'g' && n.hijos.some(h => typeof h !== 'string')) { n.hijos.forEach(h => andar(h, [n, ...linaje])); return; }
      const que = oficio(n, linaje);
      const color = colorDe(n) || linaje.map(colorDe).find(Boolean) || null;
      if (que === 'punto' && !linaje.some(x => attr(x, 'transform'))) {
        const x = +(attr(n, 'cx') || 0), y = +(attr(n, 'cy') || 0);
        if (!puntos.some(p => Math.hypot(p.x - x, p.y - y) < 1)) puntos.push({ x, y });
      }
      // Los grupos que lo envolvían (su giro, su clase, su opacidad) se repiten alrededor de cada hoja.
      hojas.push({ que, color, svg: linaje.reduce((dentro, g) => `<g${g.attrs}>${dentro}</g>`, escribir(n)) });
    };
    raiz.hijos.forEach(h => andar(h, []));
    // Un rótulo va en la lámina de su color, la de más adelante que lo tenga; sin color, con los ejes.
    const hay = new Set(hojas.filter(h => h.que !== 'texto').map(h => h.que));
    for (const h of hojas) if (h.que === 'texto') {
      const de = h.color ? ORDEN.slice().reverse().find(q => hojas.some(o => o.que === q && o.color === h.color)) : null;
      h.que = de || (hay.has('plano') ? 'plano' : ORDEN.find(q => hay.has(q)) || 'plano');
    }
    const nombres = Object.assign({}, NOMBRES, NOMBRES_DE[pieza] || {});
    const out = [];
    for (const q of ORDEN) {
      const suyas = hojas.filter(h => h.que === q);
      if (!suyas.length) continue;
      const cs = [...new Set(suyas.map(h => h.color).filter(Boolean))];
      out.push({ id: q, nombre: nombres[q], color: q !== 'plano' && cs.length === 1 ? cs[0] : null, hojas: suyas.length,
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" class="kit-svg" font-family="inherit" aria-hidden="true">${comunes.join('')}${suyas.map(h => h.svg).join('')}</svg>` });
    }
    return { laminas: out, puntos, caja: { x: vb[0], y: vb[1], w: vb[2], h: vb[3] } };
  }

  // ---------- Tablillas: las suposiciones de un caso (rm-veraz) ----------
  const alcanza = (x, corte) => x === true || (typeof x === 'number' && corte >= x);
  function tablillas(datos, estado) {
    if (!datos || !datos.casos) return [];
    const corte = (estado && estado.corte) || 0;
    return (Array.isArray(datos.casos) ? datos.casos : [datos.casos]).map(c => ({
      titulo: c.titulo || '', columnas: c.columnas.slice(),
      // Las que todavía no se prueban quedan en su sitio, vacías: la tabla no salta al avanzar.
      filas: c.filas.map(f => ({ vista: (f.desde || 0) <= corte, fuera: alcanza(f.fuera, corte), seguro: alcanza(f.seguro, corte), desde: f.desde || 0,
        celdas: f.celdas.map(x => (x && typeof x === 'object' ? { t: String(x.t), papel: x.papel || null } : { t: String(x === undefined || x === null ? '' : x), papel: null })) })),
    }));
  }
  function sinTablillas(datos) { const d = Object.assign({}, datos); delete d.casos; return d; }

  // ---------- La hoja de lectura ----------
  // Devuelve null si la hoja trae algo que no es texto (una tabla, barras, un dibujo): ahí se ve la pieza de siempre, de frente.
  function hoja(datos, estado) {
    if (!datos || !Array.isArray(datos.hojas) || !datos.hojas.length) return null;
    if (datos.hojas.some(h => h.tabla || h.barras || h.ilustracion || !Array.isArray(h.oraciones))) return null;
    const e = estado || {}, marcas = e.marcas || {};
    const en = (k, id) => Array.isArray(e[k]) && e[k].includes(id);
    const linea = x => ({ id: x.id, t: String(x.t === undefined ? '' : x.t), marca: marcas[x.id] || null, tachada: en('tachar', x.id), fuera: en('tenue', x.id),
      senal: en('senal', x.id), tapada: en('tapar', x.id), nueva: en('nuevo', x.id) });
    return {
      lugar: datos.lugar || '', numero: datos.numero || null, soporte: datos.soporte || '',
      hojas: datos.hojas.map(h => ({ titulo: h.titulo || '', de: h.de || '', para: h.para || '',
        oraciones: h.oraciones.map((o, k) => Object.assign(linea(o), { num: o.num === undefined ? k + 1 : o.num, lema: o.lema || '',
          trozos: Array.isArray(o.frags) ? o.frags.map(f => Object.assign(linea(f), { negrita: !!f.negrita })) : null })) })),
      pregunta: datos.pregunta || '', alternativas: (datos.alternativas || []).map(linea),
      frase: datos.frase ? Object.assign(linea(Object.assign({ id: 'frase' }, datos.frase)), { etiqueta: datos.frase.etiqueta || '' }) : null,
    };
  }

  // Con qué se ve una figura: la hoja y las tablillas solo salen de las piezas cuyos datos conocemos; las demás van con su dibujo de siempre.
  function ver(P, datos, estado) {
    const H = P.id === 'rv-soporte' ? hoja(datos, estado) : null, ts = P.id === 'rm-veraz' ? tablillas(datos, estado) : [];
    return { H, ts, svg: H ? '' : P.dibujar(ts.length ? sinTablillas(datos) : datos, estado || {}), tipo: H ? 'lectura' : ts.length ? 'casos' : tipoDe(P.id) };
  }

  const api = { TIPOS, tipoDe, laminas, tablillas, sinTablillas, hoja, ver };
  if (typeof document === 'undefined') return api;

  // ==================== Con pantalla ====================
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const DICE = { i: 'sirve de prueba', o: 'se está probando', f: 'aceptada' };

  function hojaHTML(H) {
    const clase = o => [o.marca && `m-${o.marca}`, o.tachada && 'tachada', o.fuera && 'fuera', o.senal && 'senal', o.tapada && 'tapada', o.nueva && 'nueva'].filter(Boolean).join(' ');
    const nota = o => (o.marca ? `<span class="pl-lector"> (${DICE[o.marca]})</span>` : o.tachada ? '<span class="pl-lector"> (descartada)</span>' : '');
    const texto = o => (o.tapada ? '<span class="pl-tapa">Todavía no se ve</span>' : o.trozos
      ? o.trozos.map((f, k) => `${k && !/^[.,;:!?)»]/.test(f.t) ? ' ' : ''}<span class="pl-trozo ${clase(f)}${f.negrita ? ' negrita' : ''}">${esc(f.t)}${nota(f)}</span>`).join('')
      : `${o.lema ? `<b>${esc(o.lema)}</b> ` : ''}${esc(o.t)}`);
    const una = h => `<article class="pl-hoja">${h.titulo ? `<h4>${esc(h.titulo)}</h4>` : ''}
      ${h.de || h.para ? `<p class="pl-firma">${[h.de && `De: ${esc(h.de)}`, h.para && `Para: ${esc(h.para)}`].filter(Boolean).join(' · ')}</p>` : ''}
      <ol class="pl-oraciones">${h.oraciones.map(o => `<li class="pl-or ${clase(o)}"><span class="pl-num" aria-hidden="true">${esc(o.num)}</span><span class="pl-ot">${texto(o)}${nota(o)}</span></li>`).join('')}</ol></article>`;
    return `<div class="pl-papel">${H.lugar || H.numero ? `<p class="pl-lugar">${H.numero ? `Pregunta ${esc(H.numero)}` : esc(H.lugar)}</p>` : ''}
      <div class="pl-hojas" data-n="${H.hojas.length}">${H.hojas.map(una).join('')}</div>
      ${H.pregunta ? `<p class="pl-hoja-preg">${esc(H.pregunta)}</p>` : ''}
      ${H.alternativas.length ? `<ol class="pl-oraciones pl-hoja-alts">${H.alternativas.map(a => `<li class="pl-or ${clase(a)}"><span class="pl-num" aria-hidden="true">${esc(a.id)}</span><span class="pl-ot">${texto(a)}${nota(a)}</span></li>`).join('')}</ol>` : ''}
      ${H.frase ? `<p class="pl-frase pl-or ${clase(H.frase)}">${H.frase.etiqueta ? `<b>${esc(H.frase.etiqueta)}:</b> ` : ''}${texto(H.frase)}${nota(H.frase)}</p>` : ''}</div>`;
  }

  function tablillasHTML(ts) {
    const TINTA = { supuesto: 'c-o', sale: 'c-i', seguro: 'c-f' };
    return ts.map(t => `<div class="pl-tablillas" role="table" style="--cols:${t.columnas.length}"${t.titulo ? ` aria-label="${esc(t.titulo)}"` : ' aria-label="Suposiciones"'}>
      ${t.titulo ? `<p class="pl-tab-tit">${esc(t.titulo)}</p>` : ''}
      <div class="pl-tab-cab" role="row">${t.columnas.map(c => `<span role="columnheader">${esc(c)}</span>`).join('')}</div>
      ${t.filas.map(f => `<div class="pl-tab ${f.vista ? '' : 'espera'} ${f.fuera ? 'fuera' : ''} ${f.seguro ? 'seguro' : ''}" role="row"${f.vista ? '' : ' aria-hidden="true"'}>${f.celdas.map(c =>
        `<span role="cell"${c.papel && TINTA[c.papel] ? ` style="color:var(--${TINTA[c.papel]})"` : ''}>${f.vista ? esc(c.t) : '·'}</span>`).join('')}</div>`).join('')}</div>`).join('');
  }

  function vista(el) {
    el.classList.add('pl-vista');
    el.innerHTML = '<div class="pl-frente"></div><div class="pl-pila" hidden aria-hidden="true"><div class="pl-eje"></div></div><div class="pl-nombres" hidden></div>';
    const frente = el.querySelector('.pl-frente'), pila = el.querySelector('.pl-pila'), eje = el.querySelector('.pl-eje'), nombres = el.querySelector('.pl-nombres');
    let svg = '', idPieza = '', capas = null, abierto = 0, sola = null, firma = '';
    const partir = () => { if (!capas) capas = laminas(svg, idPieza); return capas; };
    const puede = () => tipoDe(idPieza) === 'grafica' && !!svg && partir().laminas.length >= 3;

    function armar() {
      const c = partir(), n = c.laminas.length;
      // Mover un control redibuja las láminas sin rearmar los nombres, así el foco no se pierde.
      eje.style.setProperty('--n', n);
      eje.innerHTML = c.laminas.map((l, k) => `<div class="pl-lam" data-l="${l.id}" style="--k:${k}">${l.svg}</div>`).join('')
        + c.puntos.slice(0, 8).map(p => `<i class="pl-hilo" style="left:${((p.x - c.caja.x) / c.caja.w * 100).toFixed(2)}%;top:${((p.y - c.caja.y) / c.caja.h * 100).toFixed(2)}%"></i>`).join('');
      eje.style.aspectRatio = `${c.caja.w} / ${c.caja.h}`; eje.style.setProperty('--ar', (c.caja.w / c.caja.h).toFixed(3));
      const f = c.laminas.map(l => l.id + l.nombre + l.color).join();
      if (f !== firma) {
        firma = f; if (!c.laminas.some(l => l.id === sola)) sola = null;
        nombres.innerHTML = c.laminas.slice().reverse().map(l => `<button type="button" class="pl-nombre" data-l="${l.id}" aria-pressed="false"${l.color ? ` style="--cv:var(--${l.color})"` : ''}><i aria-hidden="true"></i>${esc(l.nombre)}</button>`).join('');
      }
      destacar();
    }
    function destacar() {
      eje.classList.toggle('una', !!sola);
      eje.querySelectorAll('.pl-lam').forEach(x => x.classList.toggle('on', x.dataset.l === sola));
      nombres.querySelectorAll('.pl-nombre').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === sola)));
    }
    nombres.addEventListener('click', e => { const b = e.target.closest('.pl-nombre'); if (!b) return; sola = sola === b.dataset.l ? null : b.dataset.l; destacar(); });

    function mostrar() {
      const si = abierto > 0.02 && puede();
      if (si) armar();
      pila.hidden = !si; nombres.hidden = !si; frente.classList.toggle('guardado', si);
      eje.style.setProperty('--sep', si ? abierto.toFixed(3) : 0);
    }
    return {
      // Devuelve el tipo con que se vio, para que la pantalla sepa qué controles ofrecer.
      pintar(P, datos, estado) {
        const { tipo, H, ts, svg: dib } = ver(P, datos, estado);
        idPieza = P.id; capas = null; svg = dib;
        frente.innerHTML = H ? hojaHTML(H) : `<div class="pl-dibujo">${svg}</div>${tablillasHTML(ts)}`;
        mostrar();
        return tipo;
      },
      dibujo: () => frente.querySelector('.pl-dibujo svg'),
      separable: puede,
      separar(v) { abierto = Math.max(0, Math.min(1, v)); if (!abierto) sola = null; mostrar(); },
      vaciar() { svg = ''; idPieza = ''; capas = null; frente.innerHTML = ''; mostrar(); },
      destruir() { el.innerHTML = ''; el.classList.remove('pl-vista'); },
    };
  }

  // Lo que ya pasó, detrás de lo de ahora. Se ven los tres últimos, un poco más atrás cada uno; el botón los trae todos al frente.
  function rastro(el) {
    el.classList.add('pl-rastro');
    let todos = false, ult = [];
    const VE = 2;
    const poner = xs => {
      ult = xs;
      if (!xs.length) { el.innerHTML = ''; return; }
      const ocultos = todos ? 0 : Math.max(0, xs.length - VE), v = xs.slice(ocultos);
      el.classList.toggle('todos', todos);
      el.innerHTML = `${xs.length > VE ? `<button type="button" class="pl-traer" aria-expanded="${todos}">${todos ? 'Guardar los pasos atrás' : `Traer los ${xs.length} pasos al frente`}</button>` : ''}
        ${v.map((x, k) => `<div class="pl-atras" style="--k:${v.length - k}"><span class="pl-atras-n">${esc(x.rotulo)}</span><div class="pl-atras-t">${x.html}</div></div>`).join('')}`;
    };
    el.addEventListener('click', e => { if (e.target.closest('.pl-traer')) { todos = !todos; poner(ult); const b = el.querySelector('.pl-traer'); if (b) b.focus({ preventScroll: true }); } });
    return { pintar: poner };
  }

  return Object.assign(api, { vista, rastro, esc });
});
