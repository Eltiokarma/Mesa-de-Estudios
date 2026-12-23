/*
 * Generador: trazos de figuras y perímetros, una práctica por idea (unidad razonamiento-matematico.trazos-y-perimetros,
 * etapa 18; propuesta: docs/etapa18/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-trazos-ideas']) y en Node. Las escenas de antes (trazos-rutas,
 * cuadricula-piezas, rutas-espacio, papel-doblado) siguen en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   un-solo-trazo      decide { lineas } · desde { lineas } · cuantos { lineas }   (lineas: ['AB', …] sobre seis puntos)
 *   recorrido-minimo   abierto { forma: 'cruz', a, b } · cerrado { forma: 'cruz', a, b } · panos { n, a, b, modo }
 *   extremos-fijos     fijos-panos { n, a, b, ini, fin } · fijos-estrella { ramas, ini, fin } ·
 *                      fijos-diagonales { a, b, m, ini, fin }
 *   piezas-juntas      fila { n, a, b, lado } · bloque { f, c, a, b } · escalera { n, l, s }
 *   deslizar-lados     cerco-escalera { a, b, n } · muesca { a, b, x, w, h } · letra-u { a, b, w, h }
 *   arcos-que-suman    arcos { D, n, arriba } · region { D } · pista { a, b }
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número (casos.json fija el tipo con opciones.tipo).
 *
 * Motor propio (la pantalla de práctica solo carga este archivo): grados, caminos más cortos (Floyd) y emparejamiento
 * por fuerza bruta para los recorridos; bordes de cuadritos para las piezas; lados del polígono para los cercos. La
 * prueba de la unidad compara este motor con el de la teoría en redes al azar.
 * Figura: la red, las piezas o el polígono, con su descripción completa en palabras (alt). Las semillas «papel-…»
 * (herramientas/papel-generador.js) escriben las líneas de la red en el enunciado y no llevan figura.
 *
 * calc: resolver(_datos), la respuesta desde los datos (para casos.json y las pruebas); recorrido(red, modo).
 *
 * Errores (docs/investigacion/etapas-17-20/razonamiento-matematico.trazos-y-perimetros.md; TP-01 y TP-02 documentados
 * por Machaba, 2016, los demás hipótesis): TP-01 área por perímetro · TP-03 sumar una línea de adentro · TP-04 no restar
 * los lados comunes, o restarlos una vez · TP-05 restar lo recortado sin sumar los bordes nuevos · TP-06 el rectángulo
 * que encierra, sin los entrantes · TP-08 diámetro por radio o semicircunferencia por circunferencia · TP-09 sin el lado
 * recto de una región semicircular · TP-10 la cuerda por el arco · TP-11 un cruce como vértice · TP-12 decidir por el
 * número de líneas · TP-13 empezar en cualquier vértice · TP-15 repetir lo largo · TP-16 olvidar el inicio y el final
 * fijados · TP-17 dejar partes sin recorrer · TP-18 (nuevo, hipótesis) repetir todas las líneas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-trazos-ideas';
  const UNIDAD = 'razonamiento-matematico.trazos-y-perimetros';
  const FUENTE = 'docs/investigacion/etapas-17-20/razonamiento-matematico.trazos-y-perimetros.md';
  const SEGUNDA = new Set(['TP-01', 'TP-02']);
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: SEGUNDA.has(id) ? 'parcial' : 'hipotesis', fuente: FUENTE });
  const ht = (id, clave, texto, explicacion) => ({ id, clave, texto, explicacion, respaldo: SEGUNDA.has(id) ? 'parcial' : 'hipotesis', fuente: FUENTE });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const v = P.v, xml = P.xml;
  const num = x => P.formatear(x, entero(x) ? 0 : 2).replace('-', '−');
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const COLOR = { r: { nombre: 'lo que se busca', color: 'f' } };
  let PAPEL = false;

  // ---------- Motor de redes ----------
  function analizar(R) {
    const g = {};
    for (const [a, b] of R.aristas) { g[a] = (g[a] || 0) + 1; g[b] = (g[b] || 0) + 1; }
    const usados = Object.keys(g), ady = Object.fromEntries(usados.map(x => [x, []]));
    for (const [a, b] of R.aristas) { ady[a].push(b); ady[b].push(a); }
    const vistos = new Set(usados.slice(0, 1)), pila = usados.slice(0, 1);
    while (pila.length) for (const w of ady[pila.pop()]) if (!vistos.has(w)) { vistos.add(w); pila.push(w); }
    const impares = usados.filter(x => g[x] % 2).sort();
    return { g, impares, conexo: vistos.size === usados.length, usados };
  }
  function floyd(R) {
    const ids = analizar(R).usados, D = {};
    for (const a of ids) { D[a] = {}; for (const b of ids) D[a][b] = a === b ? 0 : Infinity; }
    for (const [a, b, l] of R.aristas) if (l < D[a][b]) D[a][b] = D[b][a] = l;
    for (const k of ids) for (const i of ids) for (const j of ids) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
    return D;
  }
  function parejas(S, D) {
    if (!S.length) return 0;
    const [a, ...r] = S;
    let m = Infinity;
    r.forEach((b, i) => { m = Math.min(m, D[a][b] + parejas(r.filter((_, j) => j !== i), D)); });
    return m;
  }
  // El recorrido más corto por todas las líneas: modo { tipo: 'libre' | 'cerrado' | 'fijos', ini, fin }.
  function recorrido(R, modo) {
    const A = analizar(R), D = floyd(R), L = R.aristas.reduce((s, e) => s + e[2], 0);
    let Rep;
    if (modo.tipo === 'cerrado') Rep = parejas(A.impares, D);
    else if (modo.tipo === 'fijos') Rep = parejas(modo.ini === modo.fin ? A.impares : A.impares.filter(x => x !== modo.ini && x !== modo.fin).concat([modo.ini, modo.fin].filter(x => !A.impares.includes(x))), D);
    else if (A.impares.length <= 2) Rep = 0;
    else { Rep = Infinity; for (let i = 0; i < A.impares.length; i++) for (let j = i + 1; j < A.impares.length; j++) Rep = Math.min(Rep, parejas(A.impares.filter((_, k) => k !== i && k !== j), D)); }
    return { L, R: Rep, T: L + Rep, impares: A.impares };
  }
  // ---------- Motor de perímetros ----------
  function contorno(rects) {
    const c = new Set();
    for (const [x, y, a, b] of rects) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) c.add(`${x + i},${y + j}`);
    let P2 = 0;
    for (const k of c) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!c.has(`${i + di},${j + dj}`)) P2++; }
    return { P: P2, area: c.size };
  }
  const perimPol = pts => Math.round(1e6 * pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); }, 0)) / 1e6;

  // ---------- Redes ----------
  const L = 'ABCDEFGHJKLMN'.split('');
  function panos(n, a, b) {
    const w = a / n, top = L.slice(0, n + 1), bot = L.slice(n + 1, 2 * n + 2), nodos = [], aristas = [];
    for (let i = 0; i <= n; i++) nodos.push({ id: top[i], x: i * w, y: 0 }, { id: bot[i], x: i * w, y: b });
    for (let i = 0; i < n; i++) aristas.push([top[i], top[i + 1], w], [bot[i], bot[i + 1], w]);
    for (let i = 0; i <= n; i++) aristas.push([top[i], bot[i], b]);
    return { nodos, aristas };
  }
  function cruz(a, b) {
    const p = { A: [0, 0], E: [a / 2, 0], B: [a, 0], H: [0, b / 2], O: [a / 2, b / 2], G: [a, b / 2], D: [0, b], F: [a / 2, b], C: [a, b] };
    return { nodos: Object.entries(p).map(([id, [x, y]]) => ({ id, x, y })), aristas: [['A', 'E', a / 2], ['E', 'B', a / 2], ['D', 'F', a / 2], ['F', 'C', a / 2], ['A', 'H', b / 2], ['H', 'D', b / 2], ['B', 'G', b / 2], ['G', 'C', b / 2], ['E', 'O', b / 2], ['O', 'F', b / 2], ['H', 'O', a / 2], ['O', 'G', a / 2]] };
  }
  function diagonales(a, b, m) {
    return { nodos: [['A', 0, 0], ['B', a, 0], ['C', a, b], ['D', 0, b], ['O', a / 2, b / 2]].map(([id, x, y]) => ({ id, x, y })), aristas: [['A', 'B', a], ['B', 'C', b], ['C', 'D', a], ['D', 'A', b], ['A', 'O', m], ['B', 'O', m], ['C', 'O', m], ['D', 'O', m]] };
  }
  function estrella(ramas) {
    const n = ramas.length, M = Math.max(...ramas), nodos = [{ id: 'O', x: 0, y: 0 }], aristas = [];
    ramas.forEach((l, i) => { const t = Math.PI + (2 * Math.PI * i) / n, id = L[i]; nodos.push({ id, x: Math.cos(t) * l * 4 / M, y: Math.sin(t) * l * 3 / M }); aristas.push(['O', id, l]); });
    return { nodos, aristas };
  }
  const SEIS = { A: [1.2, 1], B: [5, 0.6], C: [8.8, 1], D: [8.8, 5.2], E: [5, 5.6], F: [1.2, 5.2] };
  const POSIBLES = ['AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'BE', 'AE', 'BF', 'BD', 'CE', 'AD'];
  const redSeis = lineas => ({ nodos: Object.entries(SEIS).map(([id, [x, y]]) => ({ id, x, y })), aristas: lineas.map(s => [s[0], s[1], 1]) });
  const tramosTxt = (R, conLargo) => R.aristas.map(([a, b, l]) => `${a}${b}${conLargo ? ` = ${num(l)} cm` : ''}`).join(', ');
  // Dibujo de una red: vértices con su nombre y tramos con su medida.
  function dibujarRed(R, conLargo) {
    const xs = R.nodos.map(n => n.x), ys = R.nodos.map(n => n.y), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const W = Math.max(...xs) - x0 || 1, H = Math.max(...ys) - y0 || 1, k = Math.min(230 / W, 150 / H), X = x => 45 + (x - x0) * k, Y = y => 35 + (y - y0) * k;
    const usados = new Set(R.aristas.flatMap(e => [e[0], e[1]])), mapa = Object.fromEntries(R.nodos.map(n => [n.id, n]));
    const out = [];
    for (const [a, b, l] of R.aristas) {
      const p = mapa[a], q = mapa[b];
      out.push(`<line x1="${X(p.x).toFixed(1)}" y1="${Y(p.y).toFixed(1)}" x2="${X(q.x).toFixed(1)}" y2="${Y(q.y).toFixed(1)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`);
      if (conLargo) { const mx = (X(p.x) + X(q.x)) / 2, my = (Y(p.y) + Y(q.y)) / 2, dx = Y(q.y) - Y(p.y), dy = X(p.x) - X(q.x), d = Math.hypot(dx, dy) || 1; out.push(`<text x="${(mx + dx / d * 13).toFixed(1)}" y="${(my + dy / d * 13 + 5).toFixed(1)}" font-size="14" text-anchor="middle" fill="currentColor">${num(l)}</text>`); }
    }
    const cx = R.nodos.reduce((s, n) => s + X(n.x), 0) / R.nodos.length, cy = R.nodos.reduce((s, n) => s + Y(n.y), 0) / R.nodos.length;
    for (const n of R.nodos) if (usados.has(n.id)) {
      const dx = X(n.x) - cx, dy = Y(n.y) - cy, d = Math.hypot(dx, dy) || 1;
      out.push(`<circle cx="${X(n.x).toFixed(1)}" cy="${Y(n.y).toFixed(1)}" r="4.5" fill="currentColor"/>`, `<text x="${(X(n.x) + dx / d * 16).toFixed(1)}" y="${(Y(n.y) + dy / d * 16 + 5).toFixed(1)}" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor">${n.id}</text>`);
    }
    return { svg: `<svg viewBox="0 0 320 220" width="320" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${out.join('')}</svg>`, alt: `Figura de líneas. Tramos: ${tramosTxt(R, conLargo)}.` };
  }
  function dibujarPiezas(rects, u) {
    const W = Math.max(...rects.map(r => r[0] + r[2])), H = Math.max(...rects.map(r => r[1] + r[3])), k = Math.min(240 / W, 170 / H);
    const out = rects.map(([x, y, a, b]) => `<rect x="${(40 + x * k).toFixed(1)}" y="${(25 + y * k).toFixed(1)}" width="${(a * k).toFixed(1)}" height="${(b * k).toFixed(1)}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/>`);
    return { svg: `<svg viewBox="0 0 320 ${Math.round(50 + H * k)}" width="320" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${out.join('')}</svg>`,
      alt: `Piezas rectangulares (x, y, ancho, alto en ${u}): ${rects.map(r => `(${r.join(', ')})`).join('; ')}.` };
  }
  function dibujarPol(pts, u) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), W = Math.max(...xs), H = Math.max(...ys), k = Math.min(240 / W, 170 / H);
    return { svg: `<svg viewBox="0 0 320 ${Math.round(50 + H * k)}" width="320" xmlns="http://www.w3.org/2000/svg" font-family="inherit"><path d="M${pts.map(p => `${(40 + p[0] * k).toFixed(1)} ${(25 + p[1] * k).toFixed(1)}`).join('L')}Z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2.5"/></svg>`,
      alt: `Terreno de lados horizontales y verticales; vértices en orden (en ${u}): ${pts.map(p => `(${num(p[0])}; ${num(p[1])})`).join(', ')}.` };
  }

  // ---------- Armado ----------
  const DATOS = {
    red: ['Un vértice impar recibe 1, 3 o 5 líneas.', 'Un cruce sin punto no es vértice.'],
    rec: ['Recorrido = todas las líneas + lo repetido.', 'Repetir un tramo suma una línea a sus dos puntas.'],
    per: ['Perímetro: largo del borde de afuera.'],
    arc: ['Semicircunferencia de diámetro d: π · d / 2.'],
  };
  // Fuga de forma: se elige al azar cuántos distractores van por debajo de la correcta (los numéricos) o cuáles entran
  // (los de texto), con un azar propio sembrado con los datos, para que la correcta no quede siempre en el mismo puesto.
  function equilibrar(datos, correcta, errores, texto) {
    const r = Azar.crear(ID + '|equilibrar|' + JSON.stringify(datos)), vistos = new Set([texto(correcta)]), abajo = [], arriba = [];
    for (const e of errores) { if (!e || !Number.isFinite(e.valor) || e.valor <= 0) continue; const t = texto(e.valor); if (vistos.has(t)) continue; vistos.add(t); (e.valor < correcta ? abajo : arriba).push(e); }
    const hay = abajo.length + arriba.length, m = hay > 3 ? r.entero(3, 4) : hay, k = r.entero(Math.max(0, m - arriba.length), Math.min(abajo.length, m));
    return r.barajar(abajo).slice(0, k).concat(r.barajar(arriba).slice(0, m - k));
  }
  function cerrar(rng, o) {
    const texto = o.texto || (x => `${num(x)} ${o.u || 'cm'}`);
    const alternativas = o.clave ? P.armarTexto({ correcta: o.correcta, errores: Azar.crear(ID + '|mezcla|' + JSON.stringify(o.datos)).barajar(o.errores.filter(Boolean)), rng, total: 5 })
      : P.armar({ correcta: o.correcta, errores: equilibrar(o.datos, o.correcta, o.errores, texto), rng, texto, total: 5 });
    const p = { id: ID, unidadCatalogo: UNIDAD, variables: COLOR, enunciado: o.enunciado, pregunta: [o.pregunta], datos: DATOS[o.dat].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('r', o.clave ? o.correcta.texto : texto(o.correcta)), '.']]),
      respuesta: { valor: o.clave ? o.correcta.clave : o.correcta, unidad: o.clave ? '' : o.u || 'cm' }, _datos: o.datos };
    if (o.fig && !PAPEL) p.figura = o.fig;
    return p;
  }
  const VER = { cerrado: 'Sí, y termina donde empezó', abierto: 'Sí, de un impar al otro', no: 'No sale sin repetir' };
  const veredicto = A => (!A.conexo || A.impares.length > 2 ? 'no' : A.impares.length ? 'abierto' : 'cerrado');
  const desdeTxt = A => (veredicto(A) === 'no' ? VER.no : A.impares.length ? `Desde ${A.impares[0]} o desde ${A.impares[1]}` : 'Desde cualquier vértice');
  const gradosTxt = A => A.usados.slice().sort().map(x => `${x}: ${A.g[x]}`).join(', ');

  // ---------- Idea 1: contar los vértices impares ----------
  function tRed(tipo) {
    return rng => {
      const lineas = rng.barajar(POSIBLES.slice()).slice(0, rng.entero(5, 9)).sort(), R = redSeis(lineas), A = analizar(R);
      if (A.usados.length < 4) return null;
      if (tipo === 'desde' && veredicto(A) !== 'abierto') return null;
      if (tipo === 'cuantos' && A.impares.length < 2) return null;
      const fig = dibujarRed(R, false), cruce = (lineas.includes('AE') && lineas.includes('BF')) || (lineas.includes('AD') && lineas.includes('BE')) || (lineas.includes('BD') && lineas.includes('CE'));
      const enunciado = [`Una figura tiene seis puntos, de A a F, y estas líneas: ${lineas.join(', ')}.${cruce ? ' Donde dos líneas se cruzan sin punto no hay vértice.' : ''}`];
      const datos = { tipo, lineas };
      const sol = [[`Cuento las líneas de cada vértice: ${gradosTxt(A)}.`], [`Impares: ${A.impares.length ? lista(A.impares) : 'ninguno'}${A.conexo ? '' : '; la figura viene en partes'}.`]];
      if (tipo === 'cuantos') {
        const todos = A.usados.length, tres = A.usados.filter(x => A.g[x] >= 3).length;
        return cerrar(rng, { enunciado, pregunta: '¿Cuántos vértices impares tiene?', dat: 'red', fig, datos, correcta: A.impares.length, texto: x => String(x),
          errores: [h('TP-12', todos, 'Contaste todos los vértices; impares son solo los que reciben 1, 3 o 5 líneas.'), h('TP-12', tres, 'Contaste los vértices de 3 líneas o más; uno de 4 es par.'),
            h('TP-12', A.impares.length - 2, 'Olvidaste los vértices de 1 línea: la punta de una línea suelta es impar.'), cruce ? h('TP-11', A.impares.length + 1, 'Contaste el cruce como vértice; sin punto, no lo es.') : null, h('TP-12', A.impares.length + 2, 'Contaste también dos vértices pares.')],
          solucion: sol });
      }
      if (tipo === 'decide') {
        const c = veredicto(A), k = x => ({ clave: x, texto: VER[x] });
        return cerrar(rng, { clave: true, enunciado, pregunta: '¿Se puede dibujar de un solo trazo, sin repetir ninguna línea?', dat: 'red', fig, datos, correcta: k(c),
          errores: ['cerrado', 'abierto', 'no'].filter(x => x !== c).map(x => ht(x === 'no' ? 'TP-12' : 'TP-13', x, VER[x], x === 'no' ? 'La figura está unida y tiene 0 o 2 impares: sí sale.' : `Con ${A.impares.length} impares${A.conexo ? '' : ' y en partes'}, eso no se cumple.`))
            .concat(cruce ? [ht('TP-11', 'cruce', 'No: dos líneas se cruzan', 'Un cruce sin punto no es vértice: el trazo pasa de largo.')] : []),
          solucion: sol });
      }
      const par = A.usados.filter(x => A.g[x] % 2 === 0).sort();
      return cerrar(rng, { clave: true, enunciado, pregunta: '¿Desde qué vértice se debe empezar para dibujarla de un solo trazo?', dat: 'red', fig, datos, correcta: { clave: 'imp', texto: desdeTxt(A) },
        errores: [par.length >= 2 ? ht('TP-13', 'par', `Desde ${par[0]} o desde ${par[1]}`, 'Esos vértices son pares: desde ahí la última línea queda sin recorrer.') : null,
          ht('TP-13', 'cualquiera', 'Desde cualquier vértice', 'Con 2 impares, solo se empieza en uno de ellos.'), ht('TP-12', 'no', VER.no, 'La figura está unida y tiene 2 impares: sí sale.'),
          par.length >= 1 ? ht('TP-13', 'uno', `Desde ${par[par.length - 1]}`, 'Ese vértice es par.') : null],
        solucion: sol });
    };
  }

  // ---------- Ideas 2 y 3: recorridos ----------
  function tRec(tipo) {
    return rng => {
      let R, desc, modo, datos;
      if (tipo === 'abierto' || tipo === 'cerrado') { const a = 2 * rng.entero(2, 6), b = 2 * rng.entero(1, 4); if (a <= b || a > 2 * b) return null; R = cruz(a, b); modo = { tipo: tipo === 'cerrado' ? 'cerrado' : 'libre' }; desc = `Una ventana de ${a} × ${b} cm tiene su cruz, que une los puntos medios de los lados.`; datos = { tipo, forma: 'cruz', a, b }; }
      else if (tipo === 'panos') { const n = rng.entero(2, 4), w = rng.entero(2, 4), b = rng.entero(2, 5); if (w === b || n * w > 2.5 * b) return null; R = panos(n, n * w, b); modo = { tipo: rng.entero(0, 1) ? 'libre' : 'cerrado' }; desc = `Un rectángulo de ${n * w} × ${b} cm tiene ${n - 1 === 1 ? 'una barra que lo parte' : `${n - 1} barras que lo parten`} en ${n} paños iguales.`; datos = { tipo, n, a: n * w, b, modo: modo.tipo }; }
      else {
        if (tipo === 'fijos-panos') { const n = rng.entero(2, 3), w = rng.entero(2, 4), b = rng.entero(2, 5); if (w === b || n * w > 2.5 * b) return null; R = panos(n, n * w, b); desc = `Una estructura de alambre de ${n * w} × ${b} cm tiene ${n - 1 === 1 ? 'una barra que la parte' : `${n - 1} barras que la parten`} en ${n} paños iguales.`; datos = { tipo, n, a: n * w, b }; }
        else if (tipo === 'fijos-estrella') { const ramas = rng.barajar([1, 2, 3, 4, 5, 6]).slice(0, rng.entero(3, 4)).sort((x, y) => x - y); R = estrella(ramas); desc = `De un punto O salen ${ramas.length} varillas: ${ramas.map((l, i) => `O${L[i]} = ${l} cm`).join(', ')}.`; datos = { tipo, ramas }; }
        else { const [a, b, m] = rng.elegir([[8, 6, 5], [4, 3, 2.5], [12, 9, 7.5], [16, 12, 10], [20, 15, 12.5]]); R = diagonales(a, b, m); desc = `Un rectángulo ABCD de alambre de ${a} × ${b} cm (AB = ${a} cm) tiene sus diagonales soldadas en O; cada mitad mide ${num(m)} cm.`; datos = { tipo, a, b, m }; }
        const ids = analizar(R).usados.sort(), ini = rng.elegir(ids), fin = rng.elegir(ids.filter(x => x !== ini));
        modo = { tipo: 'fijos', ini, fin }; Object.assign(datos, { ini, fin });
      }
      const M = recorrido(R, modo);
      if (M.R === 0) return null;
      const fig = dibujarRed(R, true);
      const enunciado = [PAPEL ? `${desc} Sus tramos: ${tramosTxt(R, true)}.` : desc];
      const pregunta = modo.tipo === 'fijos' ? `Una hormiga empieza en ${modo.ini} y termina en ${modo.fin}. ¿Cuál es la menor longitud que recorre para pasar por todas las varillas?`
        : `Se dibuja sin levantar el lápiz${modo.tipo === 'cerrado' ? ' y vuelve a su punto de partida' : ', con inicio y final libres'}. ¿Cuál es el menor recorrido del lápiz?`;
      const libre = recorrido(R, { tipo: 'libre' }).T, cerr = recorrido(R, { tipo: 'cerrado' }).T;
      return cerrar(rng, { enunciado, pregunta, dat: 'rec', fig, datos, correcta: M.T,
        errores: [h('TP-17', M.L, 'Sumaste todas las líneas sin repetir nada; con vértices impares sin pareja, algo se repite.'),
          modo.tipo !== 'libre' ? h('TP-16', libre, modo.tipo === 'fijos' ? 'Elegiste el inicio y el final que más convienen; aquí están fijados.' : 'Dejaste dos impares sin unir, como si no volviera.') : h('TP-16', cerr, 'Uniste todos los impares, como si debiera volver al inicio.'),
          modo.tipo === 'fijos' ? h('TP-16', cerr, 'Uniste todos los impares, como si volviera al inicio.') : null,
          h('TP-18', 2 * M.L, 'Repetiste todas las líneas; solo se repiten los caminos que unen impares.'), h('TP-15', M.T + 1, 'Repetiste un camino más largo que el más corto.')],
        solucion: [[`Todas las líneas suman ${num(M.L)} cm; impares: ${lista(M.impares)}.`], [`Lo menos que se repite: ${num(M.R)} cm. T = ${num(M.L)} + ${num(M.R)} = ${num(M.T)} cm.`]] });
    };
  }

  // ---------- Idea 4: piezas pegadas ----------
  function tPiezas(tipo) {
    return rng => {
      let R, desc, datos;
      if (tipo === 'fila') { const n = rng.entero(2, 6), a = rng.entero(2, 7), b = rng.entero(1, 5), lado = rng.elegir(['a', 'b']); if (a === b) return null; R = Array.from({ length: n }, (_, k) => (lado === 'b' ? [k * a, 0, a, b] : [0, k * b, a, b])); desc = `${n} piezas rectangulares de ${a} × ${b} cm se pegan en fila por sus lados de ${lado === 'a' ? a : b} cm.`; datos = { tipo, n, a, b, lado }; }
      else if (tipo === 'bloque') { const f = rng.entero(2, 3), c = rng.entero(2, 4), a = rng.entero(2, 6), b = rng.entero(1, 4); if (a === b) return null; R = []; for (let x = 0; x < c; x++) for (let y = 0; y < f; y++) R.push([x * a, y * b, a, b]); desc = `${f * c} piezas de ${a} × ${b} cm forman un bloque de ${f} filas y ${c} columnas.`; datos = { tipo, f, c, a, b }; }
      else { const n = rng.entero(3, 5), l = 2 * rng.entero(1, 3), s = rng.entero(1, l - 1); R = Array.from({ length: n }, (_, k) => [k * s, k * l, l, l]); desc = `${n} cuadrados de ${l} cm forman una escalera: cada uno está corrido ${s} cm a la derecha del de arriba.`; datos = { tipo, n, l, s }; }
      const C = contorno(R), suma = R.reduce((t, q) => t + 2 * (q[2] + q[3]), 0), comun = (suma - C.P) / 2;
      const W = Math.max(...R.map(q => q[0] + q[2])), H = Math.max(...R.map(q => q[1] + q[3]));
      return cerrar(rng, { enunciado: [desc], pregunta: '¿Cuál es el perímetro de la figura que forman?', dat: 'per', fig: dibujarPiezas(R, 'cm'), datos, correcta: C.P,
        errores: [h('TP-04', suma, 'Sumaste el borde de cada pieza; los lados comunes quedan adentro.'), h('TP-04', suma - comun, 'Restaste cada lado común una sola vez; era borde de las dos piezas.'),
          h('TP-06', 2 * (W + H), 'Tomaste el rectángulo que encierra la figura; sus escalones cambian el borde.'), h('TP-01', C.area, 'Contaste cuadritos de 1 cm: eso es el área.'), h('TP-17', W + H, 'Sumaste el ancho y el alto una sola vez; el borde da toda la vuelta.'), h('TP-04', C.P - 2, 'Restaste un lado común de más.')],
        solucion: [[`Las piezas sueltas suman ${num(suma)} cm de borde; los lados comunes, ${num(comun)} cm.`], [`P = ${num(suma)} − 2 · ${num(comun)} = ${num(C.P)} cm.`]] });
    };
  }

  // ---------- Idea 5: cercos ----------
  function escalonada(a, b, n) {
    const pts = [[0, b], [0, 0]];
    for (let i = 0; i < n; i++) pts.push([(a * (i + 1)) / n, (b * i) / n], [(a * (i + 1)) / n, (b * (i + 1)) / n]);
    pts.pop(); pts.push([a, b]);
    return pts;
  }
  const muescaEn = (a, b, x, w, hh) => [[0, b], [0, 0], [x, 0], [x, hh], [x + w, hh], [x + w, 0], [a, 0], [a, b]];
  function tCerco(tipo) {
    return rng => {
      const a = rng.entero(5, 14), b = rng.entero(3, 9);
      if (a === b) return null;
      let pts, desc, hh = 0, datos;
      if (tipo === 'cerco-escalera') { const n = rng.entero(3, 6); pts = escalonada(a, b, n); desc = `Un terreno tiene forma de escalera de ${n} gradas: mide ${a} m de ancho abajo y ${b} m de alto.`; datos = { tipo, a, b, n }; }
      else if (tipo === 'muesca') { hh = rng.entero(1, b - 1); const w = rng.entero(1, Math.max(1, a - 3)), x = rng.entero(1, Math.max(1, a - w - 1)); if (x + w >= a) return null; pts = muescaEn(a, b, x, w, hh); desc = `Un terreno rectangular de ${a} × ${b} m tiene una muesca rectangular de ${w} m de ancho y ${hh} m de fondo en un lado largo.`; datos = { tipo, a, b, x, w, h: hh }; }
      else { hh = rng.entero(1, b - 1); const w = rng.entero(1, a - 2), x = Math.floor((a - w) / 2); if (x < 1) return null; pts = muescaEn(a, b, x, w, hh); desc = `Una letra U de ${a} m de ancho y ${b} m de alto tiene un hueco de ${w} m de ancho y ${hh} m de fondo.`; datos = { tipo, a, b, w, h: hh }; }
      const Pp = perimPol(pts), caja = 2 * (a + b);
      return cerrar(rng, { enunciado: [desc], pregunta: '¿Cuántos metros de cerco rodean el terreno?', dat: 'per', fig: dibujarPol(pts, 'm'), datos, correcta: Pp, u: 'm',
        errores: tipo === 'cerco-escalera' ? [h('TP-17', a + b, 'Sumaste el ancho y el alto una sola vez; los escalones suman lo mismo otra vez.'), h('TP-10', a + b + Math.round(Math.hypot(a, b)), 'Cortaste en línea recta por los escalones.'), h('TP-01', a * b, 'Multiplicaste: eso es el área.'), h('TP-06', caja - 2, 'Los tramos trasladados conservan su largo: no se pierde nada.')]
          : [h('TP-06', caja, 'Tomaste solo el rectángulo; las dos paredes del hueco también llevan cerco.'), h('TP-06', caja + hh, 'El hueco tiene dos paredes, no una.'), h('TP-05', caja - 2 * hh, 'Quitar tierra no acorta el cerco: las paredes se suman.'), h('TP-01', a * b, 'Multiplicaste: eso es el área.')],
        solucion: [[`Los tramos que llegan al borde completan el rectángulo: 2 · (${a} + ${b}) = ${caja} m.`], [hh ? `Las dos paredes del hueco suman 2 · ${hh} = ${2 * hh} m: P = ${num(Pp)} m.` : `No hay entrantes: P = ${num(Pp)} m.`]] });
    };
  }

  // ---------- Idea 6: arcos ----------
  const piTxt = (k, m) => `${k ? `${k === 1 ? '' : num(k)}π` : ''}${k && m ? ' + ' : ''}${m ? num(m) : ''} cm`;
  const clavePi = (k, m) => ({ clave: `${k}|${m}`, texto: piTxt(k, m) });
  function tArcos(tipo) {
    return rng => {
      let k, m, desc, datos, errs, pregunta = '¿Cuál es su perímetro?';
      if (tipo === 'arcos') {
        const n = rng.entero(2, 6), d = rng.entero(1, 4), D = n * d, arriba = rng.entero(0, 1) === 1;
        k = (D / 2) * (arriba ? 2 : 1); m = 0; datos = { tipo, D, n, arriba };
        desc = arriba ? `Sobre un segmento de ${D} cm se dibuja una semicircunferencia grande arriba y ${n} semicircunferencias iguales abajo.` : `Sobre un segmento de ${D} cm se dibujan ${n} semicircunferencias iguales, una tras otra.`;
        pregunta = '¿Cuánto mide el alambre de todos los arcos?';
        errs = [['TP-08', 2 * k, 0, 'Tomaste cada semicircunferencia como entera.'], ['TP-08', k / 2, 0, 'Usaste el radio donde iba el diámetro.'], ['TP-09', k, D, 'El segmento no es parte del alambre.'], arriba ? ['TP-17', k / 2, 0, 'Faltó el arco grande de arriba.'] : ['TP-08', k, 2 * D, 'Sumaste los diámetros.'],
          ['TP-08', 2 * k, D, 'Tomaste los arcos como circunferencias enteras y sumaste el segmento.'], ['TP-08', k / 2, D, 'Usaste el radio y sumaste el segmento, que no es alambre.']];
      } else if (tipo === 'region') {
        const D = 2 * rng.entero(2, 9); k = D / 2; m = D; datos = { tipo, D };
        desc = `Una región tiene forma de medio círculo de ${D} cm de diámetro.`;
        errs = [['TP-09', k, 0, 'La región también tiene su lado recto, el diámetro.'], ['TP-08', 2 * k, m, 'La parte curva es media circunferencia.'], ['TP-08', k, m / 2, 'El lado recto es el diámetro, no el radio.'], ['TP-08', k / 2, m, 'Usaste el radio en la parte curva.'],
          ['TP-08', 2 * k, 0, 'Tomaste el círculo entero y olvidaste el lado recto.'], ['TP-08', k / 2, m / 2, 'Usaste el radio en todo.'], ['TP-09', 2 * k, 2 * m, 'Mediste el círculo entero con dos diámetros.']];
      } else {
        const a = rng.entero(4, 12), b = 2 * rng.entero(1, 4); if (a <= b) return null;
        k = b; m = 2 * a; datos = { tipo, a, b };
        desc = `Una pista tiene dos lados rectos de ${a} cm y, en cada punta, una semicircunferencia de ${b} cm de diámetro.`;
        errs = [['TP-08', 2 * k, m, 'Las dos puntas juntas forman una sola circunferencia.'], ['TP-17', k, 0, 'Faltan los dos lados rectos.'], ['TP-03', k, m + 2 * b, 'Los diámetros de las puntas quedan adentro.'], ['TP-08', k / 2, m, 'Usaste el radio donde iba el diámetro.'],
          ['TP-17', k, m / 2, 'Sumaste un solo lado recto.'], ['TP-08', 2 * k, m / 2, 'Tomaste dos circunferencias y un solo lado recto.'], ['TP-08', k / 2, m / 2, 'Usaste el radio y un solo lado recto.']];
      }
      const fig = { svg: '', alt: desc };
      const p = cerrar(rng, { clave: true, enunciado: [desc], pregunta, dat: 'arc', datos, correcta: clavePi(k, m),
        errores: errs.map(([id, kk, mm, ex]) => ht(id, `${kk}|${mm}`, piTxt(kk, mm), ex)),
        solucion: [[`Lo curvo mide ${piTxt(k, 0)}${m ? ` y lo recto, ${num(m)} cm` : ''}.`]] });
      void fig;
      return p;
    };
  }

  const CONSTR = {
    decide: tRed('decide'), desde: tRed('desde'), cuantos: tRed('cuantos'),
    abierto: tRec('abierto'), cerrado: tRec('cerrado'), panos: tRec('panos'),
    'fijos-panos': tRec('fijos-panos'), 'fijos-estrella': tRec('fijos-estrella'), 'fijos-diagonales': tRec('fijos-diagonales'),
    fila: tPiezas('fila'), bloque: tPiezas('bloque'), escalera: tPiezas('escalera'),
    'cerco-escalera': tCerco('cerco-escalera'), muesca: tCerco('muesca'), 'letra-u': tCerco('letra-u'),
    arcos: tArcos('arcos'), region: tArcos('region'), pista: tArcos('pista'),
  };
  const TIPOS_POR_IDEA = {
    'un-solo-trazo': ['decide', 'desde', 'cuantos'],
    'recorrido-minimo': ['abierto', 'cerrado', 'panos'],
    'extremos-fijos': ['fijos-panos', 'fijos-estrella', 'fijos-diagonales'],
    'piezas-juntas': ['fila', 'bloque', 'escalera'],
    'deslizar-lados': ['cerco-escalera', 'muesca', 'letra-u'],
    'arcos-que-suman': ['arcos', 'region', 'pista'],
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
      case 'decide': return veredicto(analizar(redSeis(d.lineas)));
      case 'desde': return 'imp';
      case 'cuantos': return analizar(redSeis(d.lineas)).impares.length;
      case 'abierto': return recorrido(cruz(d.a, d.b), { tipo: 'libre' }).T;
      case 'cerrado': return recorrido(cruz(d.a, d.b), { tipo: 'cerrado' }).T;
      case 'panos': return recorrido(panos(d.n, d.a, d.b), { tipo: d.modo }).T;
      case 'fijos-panos': return recorrido(panos(d.n, d.a, d.b), { tipo: 'fijos', ini: d.ini, fin: d.fin }).T;
      case 'fijos-estrella': return recorrido(estrella(d.ramas), { tipo: 'fijos', ini: d.ini, fin: d.fin }).T;
      case 'fijos-diagonales': return recorrido(diagonales(d.a, d.b, d.m), { tipo: 'fijos', ini: d.ini, fin: d.fin }).T;
      case 'fila': return contorno(Array.from({ length: d.n }, (_, k) => (d.lado === 'b' ? [k * d.a, 0, d.a, d.b] : [0, k * d.b, d.a, d.b]))).P;
      case 'bloque': { const R = []; for (let x = 0; x < d.c; x++) for (let y = 0; y < d.f; y++) R.push([x * d.a, y * d.b, d.a, d.b]); return contorno(R).P; }
      case 'escalera': return contorno(Array.from({ length: d.n }, (_, k) => [k * d.s, k * d.l, d.l, d.l])).P;
      case 'cerco-escalera': return perimPol(escalonada(d.a, d.b, d.n));
      case 'muesca': return perimPol(muescaEn(d.a, d.b, d.x, d.w, d.h));
      case 'letra-u': return perimPol(muescaEn(d.a, d.b, Math.floor((d.a - d.w) / 2), d.w, d.h));
      case 'arcos': return `${(d.D / 2) * (d.arriba ? 2 : 1)}|0`;
      case 'region': return `${d.D / 2}|${d.D}`;
      case 'pista': return `${d.b}|${2 * d.a}`;
    }
    return null;
  }
  void xml;

  const calc = { resolver, recorrido, contorno, perimPol, analizar };
  return { id: ID, titulo: 'Trazos y perímetros: vértices impares, recorridos mínimos, piezas pegadas, cercos y arcos', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
