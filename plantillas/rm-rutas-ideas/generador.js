/*
 * Generador: rutas y visualización espacial, una práctica por idea (unidad
 * razonamiento-matematico.rutas-y-visualizacion-espacial, etapa 20; propuesta: docs/etapa20/propuesta-rm-rutas.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['rm-rutas-ideas']) y en
 * Node. Las escenas de antes (trazos-rutas, rutas-tramos, cubitos-conteo, vistas-cubitos, dados-domino, rutas-espacio,
 * cubitos-pintados, rm-lectura-palabras) siguen en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   rutas-en-el-plano    plano { m, n } · obra { m, n, k } · corte { m, n, k } (k: 'i,j' o 'i,j|p,q')
 *   paso-obligado        pueblos { tramos } · obligado { m, n, k } · evita { m, n, k }
 *   rutas-en-el-espacio  caja { a, b, c } · pegamento { a, b, c, k } · rota { a, b, c, k }
 *   lectura-de-palabras  triangulo { palabra } · rombo { palabra } · final { palabra, j }
 *   vistas               maximo { fr, la } · minimo { fr, la } · ocultos { M } (M: filas de atrás hacia adelante)
 *   desarrollos          opuesta { cs, x } · cierra { cs } · trio { cs }
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número (casos.json fija el tipo con opciones.tipo).
 *
 * Motor propio (la pantalla de práctica solo carga este archivo): la suma por esquinas en el plano y en la caja, la de
 * las letras del cartel, el máximo y el mínimo con dos vistas, lo que se ve de frente y el cubo que rueda sobre el
 * desarrollo. La prueba recalcula todo aparte, por fuerza bruta, leyendo lo que ve el alumno.
 * Figura: el plano, el cartel, las vistas, la planta o el desarrollo, con su descripción en palabras (alt). Las semillas
 * «papel-…» (herramientas/papel-generador.js) no llevan figura: el enunciado lo dice todo en palabras.
 *
 * calc: resolver(_datos), la respuesta desde los datos (para casos.json y las pruebas).
 *
 * Errores: RMT-RUT-1 a RMT-RUT-25, los de la teoría de la unidad (hipótesis de la propuesta; D-OP, D-LISTA y D-ORDEN
 * de la investigación, por cotejar): docs/investigacion/etapa21/razonamiento-matematico.rutas-y-visualizacion-espacial.md.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-rutas-ideas';
  const UNIDAD = 'razonamiento-matematico.rutas-y-visualizacion-espacial';
  const FUENTE = 'docs/investigacion/etapa21/razonamiento-matematico.rutas-y-visualizacion-espacial.md';
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: FUENTE });
  const ht = (id, clave, texto, explicacion) => ({ id, clave, texto, explicacion, respaldo: 'hipotesis', fuente: FUENTE });
  const v = P.v, xml = P.xml;
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const suma = xs => xs.reduce((s, x) => s + x, 0);
  const COLOR = { r: { nombre: 'lo que se busca', color: 'f' } };
  let PAPEL = false;

  // ---------- Motor: rutas en el plano ----------
  // T['i,j']: rutas de A = (0; 0) a la esquina (i; j), avanzando solo al este o al norte. cerradas: esquinas por las
  // que no se pasa; cortes: cuadras 'i,j|p,q' por las que no se pasa.
  function tabla(m, n, o = {}) {
    const T = {}, cerr = new Set(o.cerradas || []), cort = new Set(o.cortes || []);
    const corta = (a, b) => cort.has(`${a}|${b}`) || cort.has(`${b}|${a}`);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
      const k = `${i},${j}`;
      if (cerr.has(k)) { T[k] = 0; continue; }
      if (i === 0 && j === 0) { T[k] = 1; continue; }
      const iz = `${i - 1},${j}`, ab = `${i},${j - 1}`;
      T[k] = (i > 0 && !corta(iz, k) ? T[iz] : 0) + (j > 0 && !corta(ab, k) ? T[ab] : 0);
    }
    return T;
  }
  const rutas = (m, n, o) => tabla(m, n, o)[`${m},${n}`];
  const par = k => k.split(',').map(Number);
  // ---------- Motor: rutas en la caja ----------
  function tabla3(a, b, c, o = {}) {
    const T = {}, cerr = new Set(o.cerradas || []), cort = new Set(o.cortes || []);
    const corta = (p, q) => cort.has(`${p}|${q}`) || cort.has(`${q}|${p}`);
    for (let z = 0; z <= c; z++) for (let y = 0; y <= b; y++) for (let x = 0; x <= a; x++) {
      const k = `${x},${y},${z}`;
      if (cerr.has(k)) { T[k] = 0; continue; }
      if (!x && !y && !z) { T[k] = 1; continue; }
      let s = 0;
      for (const p of [[x - 1, y, z], [x, y - 1, z], [x, y, z - 1]]) if (Math.min(...p) >= 0 && !corta(p.join(), k)) s += T[p.join()];
      T[k] = s;
    }
    return T;
  }
  const rutas3 = (a, b, c, o) => tabla3(a, b, c, o)[`${a},${b},${c}`];
  // ---------- Motor: el cartel de letras ----------
  // anchos: letras por fila. Cada letra baja a las dos vecinas de la fila siguiente (las que están a medio paso).
  const anchosDe = (k, forma) => (forma === 'rombo' ? Array.from({ length: k }, (_, r) => Math.min(r, k - 1 - r) + 1) : Array.from({ length: k }, (_, r) => r + 1));
  function lecturas(anchos) {
    const pos = (r, c) => c - (anchos[r] - 1) / 2;
    let fila = Array.from({ length: anchos[0] }, () => 1);
    for (let r = 1; r < anchos.length; r++) fila = Array.from({ length: anchos[r] }, (_, c) => fila.reduce((s, x, d) => s + (Math.abs(pos(r - 1, d) - pos(r, c)) === 0.5 ? x : 0), 0));
    return fila;
  }
  // ---------- Motor: vistas ----------
  // M: filas de la planta de atrás hacia adelante; columnas de izquierda a derecha.
  const frente = M => M[0].map((_, c) => Math.max(...M.map(f => f[c])));
  const lado = M => M.map(f => Math.max(...f)).reverse(); // de adelante hacia atrás, mirando desde la derecha
  const maximo = (fr, la) => suma(la.map(l => suma(fr.map(f => Math.min(f, l)))));
  function minimo(fr, la) {
    let s = suma(fr) + suma(la);
    for (const x of new Set(fr)) s -= x * Math.min(fr.filter(y => y === x).length, la.filter(y => y === x).length);
    return s;
  }
  // Cajas que se ven de frente: la de altura z en la fila f se ve si ninguna fila de adelante tiene más de z en esa columna.
  const vistasFrente = M => { let s = 0; M.forEach((f, i) => f.forEach((t, c) => { for (let z = 0; z < t; z++) if (M.slice(i + 1).every(g => g[c] <= z)) s++; })); return s; };
  // ---------- Motor: el desarrollo ----------
  // cs: cuadros [columna, fila] con la fila 0 abajo. Se leen en orden: de la fila de arriba a la de abajo, de izquierda a
  // derecha (A, B, C…). Un cubo rueda por el cartón: la cara que toca cada cuadro es la que ese cuadro tapa al plegar.
  const ordenar = cs => cs.slice().sort((p, q) => q[1] - p[1] || p[0] - q[0]);
  function plegar(cs0) {
    const cs = ordenar(cs0), clave = q => q.join(), dentro = new Set(cs.map(clave)), cara = {}, ori = {};
    cara[clave(cs[0])] = 'D'; ori[clave(cs[0])] = { D: 'D', U: 'U', N: 'N', S: 'S', E: 'E', W: 'W' };
    const cola = [cs[0]];
    const giro = { E: ['E', 'U', 'W', 'D'], W: ['W', 'U', 'E', 'D'], N: ['N', 'U', 'S', 'D'], S: ['S', 'U', 'N', 'D'] };
    while (cola.length) {
      const p = cola.shift(), o = ori[clave(p)];
      for (const [d, dx, dy] of [['E', 1, 0], ['W', -1, 0], ['N', 0, 1], ['S', 0, -1]]) {
        const q = [p[0] + dx, p[1] + dy], k = clave(q);
        if (!dentro.has(k) || cara[k]) continue;
        const [a, b, c, e] = giro[d], n = Object.assign({}, o, { D: o[a], [a]: o[b], U: o[c], [c]: o[e] });
        cara[k] = n.D; ori[k] = n; cola.push(q);
      }
    }
    const caras = cs.map(q => cara[clave(q)]), OP = { D: 'U', U: 'D', N: 'S', S: 'N', E: 'W', W: 'E' };
    const L = 'ABCDEF'.slice(0, cs.length).split('');
    const opuesta = caras.map(f => { const j = caras.indexOf(OP[f]); return j < 0 ? null : L[j]; });
    return { cs, letras: L, cierra: new Set(caras).size === 6 && cs.length === 6, opuesta };
  }
  // Hexominós (seis cuadros unidos por sus lados), sin repetir giros ni reflejos: 35.
  const HEXA = (() => {
    const norma = Q => { const mx = Math.min(...Q.map(p => p[0])), my = Math.min(...Q.map(p => p[1])); return Q.map(p => [p[0] - mx, p[1] - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
    const sim = Q => { const out = []; let R = Q; for (let g = 0; g < 4; g++) { R = R.map(([x, y]) => [y, -x]); out.push(norma(R), norma(R.map(([x, y]) => [-x, y]))); } return out; };
    let capa = [[[0, 0]]];
    for (let t = 1; t < 6; t++) {
      const vistos = new Map();
      for (const Q of capa) for (const [x, y] of Q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (Q.some(p => p[0] === x + dx && p[1] === y + dy)) continue;
        const N = norma(Q.concat([[x + dx, y + dy]])), k = sim(N).map(S => JSON.stringify(S)).sort()[0];
        if (!vistos.has(k)) vistos.set(k, N);
      }
      capa = [...vistos.values()];
    }
    return capa;
  })();
  const CIERRAN = HEXA.filter(Q => plegar(Q).cierra), NO_CIERRAN = HEXA.filter(Q => !plegar(Q).cierra);

  // ---------- Figuras (no van en el papel) ----------
  const svg = (alto, cuerpo) => `<svg viewBox="0 0 320 ${Math.round(alto)}" width="320" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${cuerpo}</svg>`;
  const tx = (x, y, t, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.tam || 15}" font-weight="${o.peso || 600}" text-anchor="${o.ancla || 'middle'}" fill="${o.color || 'currentColor'}">${xml(t)}</text>`;
  const ln = (x1, y1, x2, y2, o = {}) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${o.color || 'currentColor'}" stroke-width="${o.g || 2}" stroke-opacity="${o.op || 1}"/>`;
  const cruzX = (x, y, r = 7) => ln(x - r, y - r, x + r, y + r, { color: 'var(--c-h)', g: 3 }) + ln(x - r, y + r, x + r, y - r, { color: 'var(--c-h)', g: 3 });
  function figPlano(m, n, o = {}) {
    const k = Math.min(240 / m, 150 / n, 56), x0 = (320 - m * k) / 2, y0 = 30 + n * k, X = i => x0 + i * k, Y = j => y0 - j * k;
    let s = '';
    for (let j = 0; j <= n; j++) s += ln(X(0), Y(j), X(m), Y(j), { op: 0.7 });
    for (let i = 0; i <= m; i++) s += ln(X(i), Y(0), X(i), Y(n), { op: 0.7 });
    if (o.obra) { const [i, j] = par(o.obra); s += cruzX(X(i), Y(j), 8); }
    if (o.corte) { const [p, q] = o.corte.split('|').map(par); s += cruzX((X(p[0]) + X(q[0])) / 2, (Y(p[1]) + Y(q[1])) / 2, 6); }
    if (o.P) { const [i, j] = par(o.P); s += `<circle cx="${X(i).toFixed(1)}" cy="${Y(j).toFixed(1)}" r="8" fill="none" stroke="var(--c-i)" stroke-width="3"/>` + tx(X(i) - 14, Y(j) - 10, 'P', { color: 'var(--c-i)' }); }
    s += tx(X(0) - 14, Y(0) + 18, 'A') + tx(X(m) + 14, Y(n) - 8, 'B');
    return svg(y0 + 34, s);
  }
  function figCartel(anchos, palabra, marca) {
    const k = 40, filas = anchos.length, y0 = 26, xs = (r, c) => 160 + (c - (anchos[r] - 1) / 2) * k, ys = r => y0 + r * 36;
    let s = '';
    for (let r = 0; r + 1 < filas; r++) for (let c = 0; c < anchos[r]; c++) for (let d = 0; d < anchos[r + 1]; d++) {
      const a = xs(r, c), b = xs(r + 1, d);
      if (Math.abs(a - b) === k / 2) s += ln(a + (b - a) * 0.35, ys(r) + 12, b - (b - a) * 0.35, ys(r + 1) - 12, { g: 1.5, op: 0.6 });
    }
    for (let r = 0; r < filas; r++) for (let c = 0; c < anchos[r]; c++) {
      const marcada = marca !== undefined && r === filas - 1 && c === marca;
      s += `<circle cx="${xs(r, c).toFixed(1)}" cy="${ys(r).toFixed(1)}" r="13" fill="none" stroke="${marcada ? 'var(--c-o)' : 'currentColor'}" stroke-width="${marcada ? 3 : 1.5}"/>` + tx(xs(r, c), ys(r) + 5, palabra[r]);
    }
    return svg(ys(filas - 1) + 26, s);
  }
  function figVistas(fr, la) {
    const k = 22, base = 30 + 3 * k;
    const barras = (x0, hs, color) => hs.map((t, i) => Array.from({ length: t }, (_, z) => `<rect x="${(x0 + i * k).toFixed(1)}" y="${(base - (z + 1) * k).toFixed(1)}" width="${k}" height="${k}" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="1.5"/>`).join('')).join('') + ln(x0 - 4, base, x0 + hs.length * k + 4, base);
    return svg(base + 30, barras(50, fr, 'var(--c-o)') + barras(200, la, 'var(--c-i)') + tx(50 + 1.5 * k, base + 22, 'Frente', { color: 'var(--c-o)' }) + tx(200 + 1.5 * k, base + 22, 'Lado', { color: 'var(--c-i)' }));
  }
  function figPlanta(M) {
    const k = 40, x0 = 100, y0 = 24;
    let s = '';
    M.forEach((f, i) => f.forEach((t, c) => { s += `<rect x="${x0 + c * k}" y="${y0 + i * k}" width="${k}" height="${k}" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(x0 + c * k + k / 2, y0 + i * k + k / 2 + 5, String(t)); }));
    s += tx(x0 + 1.5 * k, y0 + 3 * k + 22, 'frente ↑', { tam: 14 }) + tx(x0 - 8, y0 + 8, 'atrás', { tam: 14, ancla: 'end' });
    return svg(y0 + 3 * k + 32, s);
  }
  function figNet(cs0, letras) {
    const cs = ordenar(cs0), k = 40, mx = Math.max(...cs.map(q => q[0])), my = Math.max(...cs.map(q => q[1])), x0 = (320 - (mx + 1) * k) / 2, y0 = 14;
    let s = '';
    cs.forEach(([x, y], i) => { const X = x0 + x * k, Y = y0 + (my - y) * k; s += `<rect x="${X}" y="${Y}" width="${k}" height="${k}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.5"/>` + (letras ? tx(X + k / 2, Y + k / 2 + 5, letras[i]) : ''); });
    return svg(y0 + (my + 1) * k + 14, s);
  }
  // El desarrollo en palabras: fila por fila, de arriba abajo, cada letra con su columna.
  function netTxt(cs0) {
    const cs = ordenar(cs0), mx = Math.min(...cs.map(q => q[0])), filas = [...new Set(cs.map(q => q[1]))].sort((a, b) => b - a);
    return filas.map((y, r) => `fila ${r + 1}: ${lista(cs.map((q, i) => [q, 'ABCDEF'[i]]).filter(([q]) => q[1] === y).map(([q, l]) => `${l} en la columna ${q[0] - mx + 1}`))}`).join('; ');
  }

  // ---------- Armado ----------
  const DATOS = {
    plano: ['Solo se avanza al este o al norte, sin retroceder.', 'A cada esquina llegan las rutas de la esquina de su izquierda más las de la de abajo.'],
    nombre: ['Una esquina se nombra (este; norte): cuadras contadas desde A.'],
    pueblos: ['Cada camino de un tramo se combina con cada camino del tramo siguiente.'],
    obligado: ['Si toda ruta pasa por P, se multiplican las rutas de A a P por las de P a B.'],
    caja: ['La hormiga avanza solo a la derecha, al fondo o hacia arriba.', 'A cada vértice llegan las rutas de sus vecinos anteriores: se suman.'],
    nombre3: ['Un vértice se nombra (derecha, fondo, arriba): cubitos contados desde A.'],
    letras: ['Se lee de arriba abajo, pasando cada vez a una letra unida de la fila siguiente.', 'A cada letra llegan las lecturas de las letras unidas a ella desde arriba.'],
    vistas: ['La vista de frente da la torre más alta de cada columna; la de lado, la de cada fila.'],
    maximo: ['En cada casilla caben, como mucho, tantas cajas como el menor de los límites de su columna y su fila.'],
    minimo: ['Cada altura de una vista necesita al menos una torre de esa altura.', 'Una torre sirve a la vez a su columna y a su fila si las dos piden su altura.'],
    ocultos: ['De frente se ve una caja si ninguna torre de adelante, en su columna, es más alta que ella.'],
    cubo: ['Al plegar, dos cuadros en línea con uno solo en medio quedan opuestos.', 'Cada cara tiene una sola opuesta; las otras cuatro son sus vecinas.'],
    cierra: ['Un desarrollo arma el cubo si cada cuadro cae en una cara distinta.'],
  };
  function equilibrar(datos, correcta, errores) {
    const r = Azar.crear(ID + '|equilibrar|' + JSON.stringify(datos)), vistos = new Set([correcta]), abajo = [], arriba = [];
    for (const e of errores) { if (!e || !Number.isFinite(e.valor) || e.valor <= 0 || vistos.has(e.valor)) continue; vistos.add(e.valor); (e.valor < correcta ? abajo : arriba).push(e); }
    const hay = abajo.length + arriba.length, m = hay > 3 ? r.entero(3, 4) : hay, k = r.entero(Math.max(0, m - arriba.length), Math.min(abajo.length, m));
    return r.barajar(abajo).slice(0, k).concat(r.barajar(arriba).slice(0, m - k));
  }
  function cerrar(rng, o) {
    const texto = x => String(x);
    const alternativas = o.clave ? P.armarTexto({ correcta: o.correcta, errores: Azar.crear(ID + '|mezcla|' + JSON.stringify(o.datos)).barajar(o.errores.filter(Boolean)), rng, total: 5 })
      : P.armar({ correcta: o.correcta, errores: equilibrar(o.datos, o.correcta, o.errores), rng, texto, total: 5 });
    const p = { id: ID, unidadCatalogo: UNIDAD, variables: COLOR, enunciado: o.enunciado, pregunta: [o.pregunta], datos: o.dat.flatMap(k => DATOS[k]),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('r', o.clave ? o.correcta.texto : texto(o.correcta)), '.']]),
      respuesta: { valor: o.clave ? o.correcta.clave : o.correcta, unidad: '' }, _datos: o.datos };
    if (o.fig && !PAPEL) p.figura = o.fig;
    return p;
  }

  // ---------- Idea 1: rutas en el plano ----------
  function tPlano(tipo) {
    return rng => {
      const m = rng.entero(2, 5), n = rng.entero(2, 4);
      if (m * n < 6) return null;
      const datos = { tipo, m, n }, sin = rutas(m, n), o = {};
      let k = null, desc = `Rosa va de su casa, en la esquina A, a la esquina B: ${m} cuadras al este y ${n} al norte.`, que = '';
      if (tipo === 'obra') {
        k = `${rng.entero(1, m - 1)},${rng.entero(1, n - 1)}`; o.cerradas = [k];
        que = ` La esquina (${k.replace(',', '; ')}) está en obras: por ella no se pasa.`;
      } else if (tipo === 'corte') {
        if (rng.entero(0, 1)) { const i = rng.entero(0, m - 1), j = rng.entero(0, n); k = `${i},${j}|${i + 1},${j}`; }
        else { const i = rng.entero(0, m), j = rng.entero(0, n - 1); k = `${i},${j}|${i},${j + 1}`; }
        o.cortes = [k];
        const [p, q] = k.split('|');
        que = ` La cuadra de (${p.replace(',', '; ')}) a (${q.replace(',', '; ')}) está cortada.`;
      }
      if (k) datos.k = k;
      const T = tabla(m, n, o), N = T[`${m},${n}`];
      if (N < 3 || (k && N === sin)) return null;
      const iz = T[`${m - 1},${n}`], ab = T[`${m},${n - 1}`], cort = o.cortes ? o.cortes[0] : '';
      const llegaIz = cort === `${m - 1},${n}|${m},${n}` ? 0 : iz, llegaAb = cort === `${m},${n - 1}|${m},${n}` ? 0 : ab;
      const errores = [h('RMT-RUT-2', m * n, `Multiplicaste las cuadras: ${m} · ${n} = ${m * n}. Las rutas se cuentan sumando en cada esquina.`),
        h('RMT-RUT-1', m + n, `${m + n} es lo que camina cada ruta, en cuadras; no el número de rutas.`),
        h('RMT-RUT-3', Math.max(llegaIz, llegaAb), `${Math.max(llegaIz, llegaAb)} son las rutas que llegan a B por un solo lado; también llegan ${Math.min(llegaIz, llegaAb)} por el otro.`),
        2 ** (m + n) <= 20 * N ? h('RMT-RUT-17', 2 ** (m + n), `Tomaste 2 opciones en cada una de las ${m + n} cuadras: 2 elevado a ${m + n} = ${2 ** (m + n)}. En el borde ya no se elige.`) : null,
        h('RMT-RUT-2', (m + 1) * (n + 1), `Contaste las esquinas del plano: (${m} + 1) · (${n} + 1) = ${(m + 1) * (n + 1)}.`)];
      if (k) errores.push(h('RMT-RUT-4', sin, `${sin} son las rutas sin ${tipo === 'obra' ? 'la obra' : 'el corte'}; por ahí no se pasa.`), h('RMT-RUT-5', sin - 1, `Restaste una sola ruta: ${sin} − 1 = ${sin - 1}; ${tipo === 'obra' ? 'por la obra pasan' : 'por la cuadra cortada pasan'} ${sin - N}.`));
      const fig = { svg: figPlano(m, n, { obra: tipo === 'obra' ? k : null, corte: tipo === 'corte' ? k : null }), alt: `Plano de ${m} por ${n} cuadras; A abajo a la izquierda y B arriba a la derecha.${que}` };
      return cerrar(rng, { enunciado: [desc + que], pregunta: '¿Cuántas rutas mínimas tiene?', dat: k ? ['plano', 'nombre'] : ['plano'], fig, datos, correcta: N, errores,
        solucion: [[`Escribo en cada esquina la suma de la de su izquierda y la de abajo${k ? ', con 0 donde no se pasa' : ''}.`], [`A B llegan ${llegaIz} desde la izquierda y ${llegaAb} desde abajo: ${llegaIz} + ${llegaAb} = ${N}.`]] });
    };
  }

  // ---------- Idea 2: paso obligado ----------
  function tObligado(tipo) {
    return rng => {
      if (tipo === 'pueblos') {
        const t = rng.entero(2, 3), tramos = Array.from({ length: t }, () => rng.entero(2, 5)), N = tramos.reduce((s, x) => s * x, 1);
        const nombres = ['A', 'P', 'Q', 'B'].slice(0, t).concat(['B']).slice(0, t + 1);
        const partes = tramos.map((x, i) => `${x} caminos de ${nombres[i]} a ${nombres[i + 1]}`);
        const datos = { tipo, tramos };
        return cerrar(rng, { enunciado: [`Para ir del pueblo A al pueblo B hay que pasar por ${t === 2 ? 'el pueblo P' : 'los pueblos P y Q, en ese orden'}. Hay ${lista(partes)}.`],
          pregunta: '¿De cuántas maneras se puede ir de A a B?', dat: ['pueblos'], datos, correcta: N,
          errores: [h('RMT-RUT-6', suma(tramos), `Sumaste los tramos: ${tramos.join(' + ')} = ${suma(tramos)}. Cada camino de un tramo sigue con todos los del siguiente.`),
            h('RMT-RUT-7', Math.max(...tramos), `${Math.max(...tramos)} son los caminos del tramo más largo, no las maneras de ir de punta a punta.`),
            h('RMT-RUT-8', N / tramos[t - 1], `Multiplicaste sin el último tramo: ${tramos.slice(0, -1).join(' · ')} = ${N / tramos[t - 1]}.`),
            // Auditoría (23 dic): salen «una ruta de más» (N + 1) y «una de menos» (N − 1): no son errores de postulantes.
            h('RMT-RUT-7', N + suma(tramos), `Sumaste a las ${N} rutas completas los caminos de cada tramo, ${tramos.join(' + ')}: ${N + suma(tramos)}. Un camino de un solo tramo no llega de A a B.`)],
          solucion: [[`Cada camino de un tramo se junta con cada camino del siguiente: ${tramos.join(' · ')} = ${N}.`]] });
      }
      const m = rng.entero(3, 5), n = rng.entero(2, 4), i = rng.entero(1, m - 1), j = rng.entero(0, n);
      if ((i === 0 && j === 0) || (j === n && i === m)) return null;
      const k = `${i},${j}`, a = rutas(i, j), b = rutas(m - i, n - j), N0 = rutas(m, n), por = a * b, datos = { tipo, m, n, k };
      if (por === N0 || a < 2 || b < 2) return null;
      const fig = { svg: figPlano(m, n, { P: k }), alt: `Plano de ${m} por ${n} cuadras; A abajo a la izquierda, B arriba a la derecha y P en la esquina (${i}; ${j}).` };
      const desc = `En un barrio de ${m} cuadras al este y ${n} al norte, se va de A a B por rutas mínimas. P es la esquina (${i}; ${j}).`;
      if (tipo === 'obligado') {
        return cerrar(rng, { enunciado: [desc], pregunta: '¿Cuántas rutas mínimas pasan por P?', dat: ['plano', 'nombre', 'obligado'], fig, datos, correcta: por,
          errores: [h('RMT-RUT-6', a + b, `Sumaste los tramos: ${a} + ${b} = ${a + b}. Cada ruta hasta P sigue con todas las de P a B.`),
            h('RMT-RUT-11', N0, `${N0} son todas las rutas de A a B; no todas pasan por P.`),
            h('RMT-RUT-10', a, `${a} son solo las rutas de A a P.`), h('RMT-RUT-10', b, `${b} son solo las rutas de P a B.`),
            h('RMT-RUT-11', N0 - por, `${N0 - por} son las que no pasan por P.`)],
          solucion: [[`De A a P hay ${a} rutas; de P a B, ${b}.`], [`Se multiplican: ${a} · ${b} = ${por}.`]] });
      }
      const N = N0 - por;
      return cerrar(rng, { enunciado: [desc + ' La esquina P está en obras.'], pregunta: '¿Cuántas rutas mínimas no pasan por P?', dat: ['plano', 'nombre', 'obligado'], fig, datos, correcta: N,
        errores: [h('RMT-RUT-10', por, `${por} son las rutas que sí pasan por P.`), h('RMT-RUT-4', N0, `${N0} son todas las rutas; las que pasan por P no valen.`),
          h('RMT-RUT-5', N0 - 1, `Restaste una sola ruta: ${N0} − 1 = ${N0 - 1}; por P pasan ${por}.`), h('RMT-RUT-6', N0 - (a + b), `Restaste ${a} + ${b}: ${N0} − ${a + b} = ${N0 - a - b}; las rutas por P son ${a} · ${b} = ${por}.`)],
        solucion: [[`Todas: ${N0}. Por P: ${a} · ${b} = ${por}.`], [`Sin pasar por P: ${N0} − ${por} = ${N}.`]] });
    };
  }

  // ---------- Idea 3: rutas en la caja ----------
  function tCaja(tipo) {
    return rng => {
      const a = rng.entero(1, 3), b = rng.entero(1, 2), c = rng.entero(1, 3);
      if (a + b + c < 4) return null;
      const datos = { tipo, a, b, c }, sin = rutas3(a, b, c), o = {};
      let que = '';
      if (tipo === 'pegamento') {
        const k = `${rng.entero(0, a)},${rng.entero(0, b)},${rng.entero(0, c)}`;
        if (k === '0,0,0' || k === `${a},${b},${c}`) return null;
        o.cerradas = [k]; datos.k = k; que = ` El vértice (${k.split(',').join(', ')}) tiene pegamento: por él no se pasa.`;
      } else if (tipo === 'rota') {
        const p = [rng.entero(0, a), rng.entero(0, b), rng.entero(0, c)], d = rng.entero(0, 2), q = p.slice();
        q[d]++;
        if (q[d] > [a, b, c][d]) return null;
        const k = `${p.join()}|${q.join()}`; o.cortes = [k]; datos.k = k;
        que = ` La arista de (${p.join(', ')}) a (${q.join(', ')}) está rota.`;
      }
      const T = tabla3(a, b, c, o), N = T[`${a},${b},${c}`];
      if (N < 2 || (tipo !== 'caja' && N === sin)) return null;
      const errores = [h('RMT-RUT-12', a + b + c, `${a + b + c} es lo que camina cada ruta, en aristas; no el número de rutas.`),
        h('RMT-RUT-14', a * b * c, `Multiplicaste las medidas: ${a} · ${b} · ${c} = ${a * b * c}.`),
        h('RMT-RUT-13', rutas(a, c), `${rutas(a, c)} son las rutas de la cara de adelante; la hormiga también va al fondo.`),
        h('RMT-RUT-14', (a + 1) * (b + 1) * (c + 1), `Contaste los vértices de la caja: ${(a + 1) * (b + 1) * (c + 1)}.`),
        3 ** (a + b + c) <= 20 * N ? h('RMT-RUT-12', 3 ** (a + b + c), `Tomaste 3 opciones en cada uno de los ${a + b + c} pasos: 3 elevado a ${a + b + c} = ${3 ** (a + b + c)}. En una cara o arista del borde ya no hay tres.`) : null];
      if (tipo !== 'caja') errores.push(h('RMT-RUT-4', sin, `${sin} son las rutas sin ${tipo === 'rota' ? 'la arista rota' : 'el pegamento'}.`), h('RMT-RUT-5', sin - 1, `Restaste una sola ruta: ${sin} − 1 = ${sin - 1}; se pierden ${sin - N}.`));
      return cerrar(rng, { enunciado: [`Una hormiga va de A a B por una caja de alambre de ${a} de ancho, ${b} de fondo y ${c} de alto, en cubitos; B es el vértice opuesto a A.${que}`],
        pregunta: '¿Cuántas rutas mínimas tiene?', dat: tipo === 'caja' ? ['caja'] : ['caja', 'nombre3'], datos, correcta: N, errores,
        solucion: [[`Escribo en cada vértice la suma de sus vecinos anteriores${tipo === 'caja' ? '' : ', con 0 donde no se pasa'}.`], [`En B: ${N}.`]] });
    };
  }

  // ---------- Idea 4: leer una palabra ----------
  const PAL = { 3: ['SOL', 'MAR', 'PAN', 'LUZ', 'RIO'], 4: ['MESA', 'CASA', 'LUNA', 'PATO', 'NUBE'], 5: ['LIBRO', 'PLAZA', 'CAMPO', 'TIGRE', 'MANGO'], 6: ['PLANTA', 'CAMINO', 'ESCUDO', 'PUERTA'] };
  // En rombo, la palabra tiene un número impar de letras (la fila del medio es la más ancha). RADAR es la de la predicción.
  const ROMBO = ['SALAS', 'NADAN', 'SOMOS', 'LIBRO', 'PLAZA', 'CAMPO', 'CAMINOS', 'PLANETA', 'VENTANA', 'ANILINA'];
  function tLetras(tipo) {
    return rng => {
      let palabra, anchos, cuenta, j = null;
      if (tipo === 'rombo') {
        palabra = rng.elegir(ROMBO); anchos = anchosDe(palabra.length, 'rombo'); cuenta = lecturas(anchos)[0];
      } else {
        palabra = rng.elegir(PAL[rng.entero(3, tipo === 'final' ? 6 : 5)]); anchos = anchosDe(palabra.length, 'triangulo');
        const fila = lecturas(anchos);
        if (tipo === 'final') { j = rng.entero(1, anchos.length - 2); cuenta = fila[j]; if (cuenta < 3) return null; } else cuenta = suma(fila);
      }
      const k = palabra.length, datos = { tipo, palabra };
      if (j !== null) datos.j = j + 1;
      const filas = anchos.map((w, r) => `fila ${r + 1}: ${Array(w).fill(palabra[r]).join(' ')}`).join('; ');
      const enun = `En un cartel, la palabra ${palabra} está escrita en filas (${filas}). Cada letra está unida a las letras vecinas de la fila de abajo.`;
      const pregunta = tipo === 'final' ? `¿De cuántas maneras se lee ${palabra} terminando en la letra ${j + 1} de la última fila, contando desde la izquierda?` : `¿De cuántas maneras se lee ${palabra}, empezando arriba?`;
      const fila = lecturas(anchos), tot = suma(fila);
      const errores = [h('RMT-RUT-15', k, `${k} son las letras de la palabra, no las maneras de leerla.`),
        h('RMT-RUT-16', suma(anchos), `Contaste las letras del cartel: ${suma(anchos)}.`),
        h('RMT-RUT-17', 2 * (k - 1), `Sumaste 2 por fila: ${2 * (k - 1)}. Cada lectura se abre de nuevo en cada fila.`)];
      if (tipo === 'final') errores.push(h('RMT-RUT-19', tot, `${tot} son todas las lecturas; se pide solo las que terminan en la letra marcada.`), h('RMT-RUT-20', 1, 'A la letra marcada se llega por varios caminos, no por uno.'), h('RMT-RUT-17', j + 1, `${j + 1} es el lugar de la letra en su fila, no el número de lecturas.`));
      else errores.push(h('RMT-RUT-17', k * k, `${k} · ${k} = ${k * k} no sale de sumar en cada letra.`), h('RMT-RUT-19', 2 * cuenta, `Contaste cada lectura dos veces: ${2 * cuenta}.`), h('RMT-RUT-17', Math.max(...anchos) + 1, `${Math.max(...anchos) + 1} no sale de sumar en cada letra.`));
      const fig = { svg: figCartel(anchos, palabra, j === null ? undefined : j), alt: `Cartel de letras en ${tipo === 'rombo' ? 'rombo' : 'triángulo'}: ${filas}.${j === null ? '' : ` Marcada la letra ${j + 1} de la última fila.`}` };
      return cerrar(rng, { enunciado: [enun], pregunta, dat: ['letras'], fig, datos, correcta: cuenta, errores,
        solucion: [[`Escribo en cada letra la suma de las letras unidas a ella desde arriba; la de arriba vale 1.`], [tipo === 'final' ? `En la letra marcada: ${cuenta}.` : tipo === 'rombo' ? `En la letra de abajo: ${cuenta}.` : `En la última fila: ${fila.join(' + ')} = ${cuenta}.`]] });
    };
  }

  // ---------- Idea 5: vistas ----------
  function tVistas(tipo) {
    return rng => {
      if (tipo === 'ocultos') {
        const M = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => rng.entero(0, 3)));
        const tot = suma(M.flat()), vis = vistasFrente(M), N = tot - vis, datos = { tipo, M };
        if (N < 2 || M.some(f => f.every(x => x === 0))) return null;
        const fr = frente(M), filasTxt = ['de atrás', 'del medio', 'de adelante'].map((t, i) => `fila ${t}: ${M[i].join(', ')}`).join('; ');
        return cerrar(rng, { enunciado: [`La planta de una pila de cajas iguales da la altura de cada torre, de izquierda a derecha (${filasTxt}).`],
          pregunta: 'Mirando la pila de frente, ¿cuántas cajas no se ven?', dat: ['ocultos'], fig: { svg: figPlanta(M), alt: `Planta de 3 por 3 casillas con la altura de cada torre; ${filasTxt}.` }, datos, correcta: N,
          errores: [h('RMT-RUT-21', tot, `${tot} son todas las cajas; de frente varias se ven.`), h('RMT-RUT-21', suma(fr), `${suma(fr)} son las cajas de la silueta de frente; se piden las que no se ven.`),
            h('RMT-RUT-21', tot - suma(fr), `Restaste la silueta, ${suma(fr)}; pero de frente se ven ${vis} cajas, también algunas de atrás que asoman.`), h('RMT-RUT-21', suma(M[0]) + suma(M[1]), `Contaste todas las cajas de las dos filas de atrás: ${suma(M[0]) + suma(M[1])}; algunas asoman.`), h('RMT-RUT-21', vis, `${vis} son las que sí se ven.`)],
          solucion: [[`Hay ${tot} cajas. De frente se ven ${vis}: en cada columna, las de adelante y las de atrás que asoman por encima.`], [`No se ven: ${tot} − ${vis} = ${N}.`]] });
      }
      const fr = [rng.entero(1, 3), rng.entero(1, 3), rng.entero(1, 3)], la = [rng.entero(1, 3), rng.entero(1, 3), rng.entero(1, 3)];
      if (Math.max(...fr) !== Math.max(...la) || (fr.join() === '2,3,1' && la.join() === '1,2,3')) return null;
      const mx = maximo(fr, la), mn = minimo(fr, la), N = tipo === 'maximo' ? mx : mn, datos = { tipo, fr, la };
      if (mx === mn) return null;
      const enun = `Una pila de cajas iguales está sobre una planta de 3 por 3 casillas. De frente, de izquierda a derecha, se ven torres de ${lista(fr.map(String))} cajas. De lado, desde la derecha y de adelante hacia atrás, de ${lista(la.map(String))}.`;
      const fig = { svg: figVistas(fr, la), alt: `Vista de frente: ${fr.join(', ')}. Vista de lado: ${la.join(', ')}.` };
      const errores = [h('RME5', suma(fr) + suma(la), `Sumaste las dos vistas: ${suma(fr)} + ${suma(la)} = ${suma(fr) + suma(la)}; cuentas dos veces cajas que se ven de frente y de lado.`),
        h('RMT-RUT-21', suma(fr), `${suma(fr)} es la silueta de frente; detrás puede haber más cajas.`),
        h('RME5', 3 * suma(fr), `Repetiste la vista de frente en las tres filas: ${3 * suma(fr)}; eso no respeta la vista de lado.`),
        tipo === 'maximo' ? h('RME5', mn, `${mn} es la pila con menos cajas; se pide la que tiene más.`) : h('RME5', mx, `${mx} es la pila con más cajas; se pide la que tiene menos.`),
        h('RME5', 27, 'Llenaste las nueve casillas con 3 cajas: 27; las vistas no lo permiten.')];
      return cerrar(rng, { enunciado: [enun], pregunta: tipo === 'maximo' ? '¿Cuántas cajas hay como máximo?' : '¿Cuántas cajas hay como mínimo?', dat: ['vistas', tipo], fig, datos, correcta: N, errores,
        solucion: tipo === 'maximo' ? [['En cada casilla pongo el menor de su límite de frente y su límite de lado.'], [`Fila por fila: ${la.map(l => fr.map(f => Math.min(f, l)).join(' + ')).join(', ')}; en total, ${mx}.`]]
          : [[`Cada altura de las vistas necesita una torre; una torre sirve a las dos vistas si las dos piden su altura.`], [`Frente ${suma(fr)} más lado ${suma(la)}, menos lo que se comparte: ${mn}.`]] });
    };
  }

  // ---------- Idea 6: desarrollos ----------
  // La cruz: una fila de cuatro y una columna de tres (que la cruza).
  const largo = (cs, e) => Math.max(...cs.map(q => cs.filter(r => r[e] === q[e]).length));
  const esCruz = cs => (largo(cs, 0) >= 3 && largo(cs, 1) >= 4) || (largo(cs, 0) >= 4 && largo(cs, 1) >= 3);
  const tresTxt = ls => `${ls[0]}, ${ls[1]} y ${ls[2]}`;
  // Un giro o un reflejo al azar del cartón, para que no salga siempre en la misma posición.
  function girar(rng, Q) {
    let R = Q;
    for (let g = rng.entero(0, 3); g > 0; g--) R = R.map(([x, y]) => [y, -x]);
    if (rng.entero(0, 1)) R = R.map(([x, y]) => [-x, y]);
    const mx = Math.min(...R.map(p => p[0])), my = Math.min(...R.map(p => p[1]));
    return R.map(([x, y]) => [x - mx, y - my]);
  }
  function tCubo(tipo) {
    return rng => {
      const cs = ordenar(girar(rng, rng.elegir(tipo === 'cierra' && rng.entero(0, 1) ? NO_CIERRAN : CIERRAN))), N = plegar(cs), L = N.letras;
      if (Math.max(...cs.map(q => q[0])) > 4) return null;
      const datos = { tipo, cs };
      const fig = { svg: figNet(cs, L), alt: `Cartón de seis cuadros con letras, ${netTxt(cs)}.` };
      const enun = PAPEL ? `Un cartón de seis cuadros tiene una letra en cada uno, por filas (${netTxt(cs)}).` : 'Un cartón de seis cuadros tiene una letra en cada uno.';
      if (tipo === 'cierra') {
        const si = { clave: 'si', texto: 'Sí: cada cuadro cae en una cara distinta' }, no = { clave: 'no', texto: 'No: dos cuadros caen en la misma cara' };
        const fila4 = [...new Set(cs.map(q => q[1]))].some(y => cs.filter(q => q[1] === y).length >= 4) || [...new Set(cs.map(q => q[0]))].some(x => cs.filter(q => q[0] === x).length >= 4);
        const correcta = N.cierra ? si : no;
        return cerrar(rng, { clave: true, enunciado: [enun], pregunta: '¿Se arma con él una caja cúbica cerrada al doblarlo?', dat: ['cierra', 'cubo'], fig, datos, correcta,
          errores: [N.cierra ? ht('RMT-RUT-22', 'no', no.texto, 'Al doblarlo, cada cuadro cae en una cara distinta: sí cierra.') : ht('RMT-RUT-22', 'si', si.texto, 'Al doblarlo, dos cuadros caen en la misma cara y otra queda abierta.'),
            ht('RMT-RUT-22', 'seis', 'Sí: tiene seis cuadros, como un cubo', N.cierra ? 'Cierra, pero no por tener seis cuadros: hay cartones de seis que no cierran.' : 'Tener seis cuadros no basta: dos caen en la misma cara.'),
            ht('RMT-RUT-23', 'fila', fila4 ? 'No: tiene cuatro cuadros en fila' : 'No: le falta una fila de cuatro', fila4 ? 'Una fila de cuatro sí puede cerrar: la cruz la tiene.' : 'No hace falta una fila de cuatro para cerrar.'),
            esCruz(cs) ? null : ht('RMT-RUT-23', 'cruz', 'No: solo la cruz arma un cubo', 'Once cartones distintos arman un cubo; la cruz es solo uno de ellos.')],
          solucion: [[N.cierra ? 'Doblo cuadro por cuadro: cada uno cae en una cara distinta.' : 'Al doblar, dos cuadros caen en la misma cara y otra queda sin tapa.']] });
      }
      if (tipo === 'opuesta') {
        const i = rng.entero(0, 5), x = L[i], op = N.opuesta[i], vecinas = L.filter(l => l !== x && l !== op);
        datos.x = x;
        return cerrar(rng, { clave: true, enunciado: [enun + ' Con él se arma una caja cúbica.'], pregunta: `¿Qué letra queda en la cara opuesta a la ${x}?`, dat: ['cubo'], fig, datos, correcta: { clave: op, texto: op },
          errores: vecinas.map(l => ht('RMT-RUT-24', l, l, `La ${l} queda pegada a la ${x}, no enfrente: es una de sus cuatro vecinas.`)),
          solucion: [[`Busco la letra que, al doblar, queda enfrente de la ${x}: la ${op}.`]] });
      }
      // trio: tres caras que se ven juntas desde una esquina: ninguna es opuesta de otra.
      const r2 = Azar.crear(ID + '|trio|' + JSON.stringify(cs)), pares = [];
      for (const l of L) { const o = N.opuesta[L.indexOf(l)]; if (!pares.some(p => p.includes(l))) pares.push([l, o]); }
      const bien = pares.map(p => r2.elegir(p)).sort(), malos = [];
      datos.ok = bien.join('');
      for (const [p, q] of pares) for (const otro of L.filter(l => l !== p && l !== q)) { const t = [p, q, otro].sort(); if (!malos.some(m => m.join() === t.join())) malos.push(t); }
      return cerrar(rng, { clave: true, enunciado: [enun + ' Con él se arma una caja cúbica y se mira desde una esquina, de modo que se ven tres caras.'], pregunta: '¿Qué tres letras pueden verse juntas?', dat: ['cubo'], fig, datos,
        correcta: { clave: bien.join(''), texto: tresTxt(bien) },
        errores: r2.barajar(malos).slice(0, 4).map(t => { const [p, q] = pares.find(pq => pq.every(l => t.includes(l))); return ht('RMT-RUT-25', t.join(''), tresTxt(t), `La ${p} y la ${q} quedan opuestas: nunca se ven a la vez.`); }),
        solucion: [[`Las opuestas son ${pares.map(p => p.join(' y ')).join(', ')}; se ve una de cada par: ${tresTxt(bien)}.`]] });
    };
  }

  const CONSTR = {
    plano: tPlano('plano'), obra: tPlano('obra'), corte: tPlano('corte'),
    pueblos: tObligado('pueblos'), obligado: tObligado('obligado'), evita: tObligado('evita'),
    caja: tCaja('caja'), pegamento: tCaja('pegamento'), rota: tCaja('rota'),
    triangulo: tLetras('triangulo'), rombo: tLetras('rombo'), final: tLetras('final'),
    maximo: tVistas('maximo'), minimo: tVistas('minimo'), ocultos: tVistas('ocultos'),
    opuesta: tCubo('opuesta'), cierra: tCubo('cierra'), trio: tCubo('trio'),
  };
  const TIPOS_POR_IDEA = {
    'rutas-en-el-plano': ['plano', 'obra', 'corte'],
    'paso-obligado': ['pueblos', 'obligado', 'evita'],
    'rutas-en-el-espacio': ['caja', 'pegamento', 'rota'],
    'lectura-de-palabras': ['triangulo', 'rombo', 'final'],
    vistas: ['maximo', 'minimo', 'ocultos'],
    desarrollos: ['opuesta', 'cierra', 'trio'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  const ORDEN = [0, 1, 2].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
    PAPEL = /^papel-/.test(String(semilla));
    try {
      for (let intento = 0; intento < 3000; intento++) {
        const p = CONSTR[tipo](rng);
        if (p && p.alternativas.length >= 4) {
          p.id = `${ID}#${semilla}`;
          p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
          return p;
        }
      }
    } finally { PAPEL = false; }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'plano': return rutas(d.m, d.n);
      case 'obra': return rutas(d.m, d.n, { cerradas: [d.k] });
      case 'corte': return rutas(d.m, d.n, { cortes: [d.k] });
      case 'pueblos': return d.tramos.reduce((s, x) => s * x, 1);
      case 'obligado': { const [i, j] = par(d.k); return rutas(i, j) * rutas(d.m - i, d.n - j); }
      case 'evita': return rutas(d.m, d.n, { cerradas: [d.k] });
      case 'caja': return rutas3(d.a, d.b, d.c);
      case 'pegamento': return rutas3(d.a, d.b, d.c, { cerradas: [d.k] });
      case 'rota': return rutas3(d.a, d.b, d.c, { cortes: [d.k] });
      case 'triangulo': return suma(lecturas(anchosDe(d.palabra.length, 'triangulo')));
      case 'rombo': return lecturas(anchosDe(d.palabra.length, 'rombo'))[0];
      case 'final': return lecturas(anchosDe(d.palabra.length, 'triangulo'))[d.j - 1];
      case 'maximo': return maximo(d.fr, d.la);
      case 'minimo': return minimo(d.fr, d.la);
      case 'ocultos': return suma(d.M.flat()) - vistasFrente(d.M);
      case 'opuesta': { const N = plegar(d.cs); return N.opuesta[N.letras.indexOf(d.x)]; }
      case 'cierra': return plegar(d.cs).cierra ? 'si' : 'no';
      case 'trio': { const N = plegar(d.cs), ls = d.ok.split(''); return ls.every(a => ls.every(b => N.opuesta[N.letras.indexOf(a)] !== b)) ? d.ok : null; }
    }
    return null;
  }

  const calc = { resolver, tabla, tabla3, lecturas, maximo, minimo, plegar, HEXA };
  return { id: ID, titulo: 'Rutas y visualización espacial: rutas por esquinas, paso obligado, cajas, carteles, vistas y desarrollos', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
