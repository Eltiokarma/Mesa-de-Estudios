/*
 * Teoría de «Matrices y determinantes» (algebra.matrices-y-determinantes), rama «Ecuaciones e inecuaciones» de Álgebra:
 * después de «Sistemas de ecuaciones», que deja aquí los determinantes de 3 × 3, el rango y la matriz ampliada.
 *
 * Etapa 14 del método delegado (3 dic 2026; docs/etapa14/propuesta-algebra.md, con sus «Decisiones tomadas»). Seis ideas;
 * las cinco de antes conservan su id con otra Predice, y entra `casillas` (el avance: REHECHAS_E6 de nucleo/avance.js,
 * marca prediccionMD y estudiadaMD).
 * 1 «Elementos y orden» (`casillas`: el anaquel de una tienda) · 2 «Transpuesta, traza y tipos» (`tipos-traza-transpuesta`:
 * el anaquel copiado en un cuaderno) · 3 «Fila por columna» (`fila-por-columna`: el pedido de pan de dos colegios) ·
 * 4 «El determinante es un área» (`determinante-area`: una reja plegable) · 5 «La inversa deshace a A» (`inversa-adjunta`:
 * una casa de cambio) · 6 «Rango: filas que aportan» (`rango`: bolsas de mezcla de granos). Los objetos son de la pieza
 * nueva alg-matriz (de prueba).
 *
 * Notación: en el texto, una matriz va entre corchetes, fila por fila, con «;» entre filas: [1, 4, 0; 2, 5, 3]. Los pares
 * y las columnas en el plano, como en «Sistemas de ecuaciones»: (4; 1). Δ de sistemas se llama aquí det A (Lee, idea 4);
 * las filas son F1, F2 y F3, como en Gauss. Letras: la tabla `letras`.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - naranja (c-o): A, la primera matriz, y su primera columna en el plano;
 *   - turquesa (c-i): B, la segunda matriz, y la segunda columna en el plano;
 *   - violeta (c-f): lo que se pide (el resultado: A + B, AB, Aᵀ, det A y su paralelogramo, A⁻¹, el rango);
 *   - tinta: los índices, k, las filas F1 a F3, los encabezados y los signos. Ni carmín ni verde.
 *
 * Errores: los MT de plantillas/matrices/motor.js (hipótesis, salvo MT4, parcial: Aygör y Özdağ 2012) y los TAL-* de cada
 * idea (hipótesis de diseño, en su comentario). Práctica: plantillas/matrices-practica/. Las escenas viejas matrices y
 * sistemas-ecuaciones van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.noCero = (lo, hi) => { let w = 0; while (w === 0) w = lo + Math.floor(r() * (hi - lo + 1)); return w; };
    return r;
  }
  // Texto plano de una lista de partes.
  function plano(t) {
    if (t === null || t === undefined) return '';
    if (Array.isArray(t)) return t.map(plano).join('');
    if (typeof t !== 'object') return String(t);
    if (t.raiz) { const s = plano(t.raiz); return /^[\w²]+$/.test(s) ? `√${s}` : `√(${s})`; }
    if (t.sup) return `${plano(t.sup[0])}${{ 2: '²', 3: '³' }[plano(t.sup[1])] || '^' + plano(t.sup[1])}`;
    if (t.sub) return `${plano(t.sub[0])}${plano(t.sub[1])}`;
    if (t.frac) return t.frac.map(plano).join('/');
    if (t.llave) return plano(t.llave);
    if (t.negrita) return plano(t.negrita);
    if (t.linea) return plano(t.linea);
    return t.t !== undefined ? String(t.t) : '';
  }
  // Opciones distintas por su texto (la correcta primero), hasta cuatro.
  function distintas(lista) {
    const vistos = new Set(), out = [];
    for (const o of lista) {
      if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue;
      const t = plano(o.texto);
      if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue;
      vistos.add(t); out.push(Object.assign({}, o, { texto: t }));
    }
    return out.slice(0, 4);
  }
  // La forma no delata (lección 13): si la correcta es un número entero, también lo es al menos otra; si es una fracción,
  // también otra; un número negativo nunca es el único. Las matrices: si la correcta lleva fracciones, otra también.
  const forma = t => `${/\//.test(t) ? 'fr' : 'en'}${/^−/.test(t) ? '-' : '+'}`;
  function sinForma(ops) {
    const c = ops.find(o => o.correcta);
    if (/^\[/.test(c.texto)) return !/\//.test(c.texto) || ops.filter(o => !o.correcta).some(o => /\//.test(o.texto));
    if (!/^−?\d/.test(c.texto)) return true;
    return ops.filter(o => !o.correcta).some(o => forma(o.texto) === forma(c.texto));
  }
  function conOpciones(caso, r) {
    for (let i = 0; i < 600; i++) { const c = caso(r); if (c && c.opciones.length >= (c._minimo || 4) && sinForma(c.opciones)) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  // Fracciones exactas { p, q } con q > 0.
  const mcd = (u, w) => (w ? mcd(w, u % w) : Math.abs(u));
  const Q = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return { p: p / g, q: q / g }; };
  const fr = z => (z.q === 1 ? f(z.p) : `${z.p < 0 ? '−' : ''}${Math.abs(z.p)}/${z.q}`);
  // «3 filas», «1 fila»: con 1 va en singular (regla texto-crudo).
  const cuenta = (n, sing, plur) => `${f(n)} ${n === 1 ? sing : plur}`;
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón
  const pn = v => (v < 0 ? `(${f(v)})` : f(v));       // un número entre paréntesis si es negativo: 3·(−2)
  const SUB = { 1: '₁', 2: '₂', 3: '₃', 4: '₄' };
  const el = (L, i, j) => `${L}${SUB[i]}${SUB[j]}`;   // a₂₁

  // ---------- Matrices: cuentas exactas (enteros, o fracciones { p, q } donde se dice) ----------
  const num = x => (typeof x === 'object' && x !== null && 'p' in x ? fr(x) : typeof x === 'number' ? f(x) : String(x));
  const mt = M => `[${M.map(fila => fila.map(num).join(', ')).join('; ')}]`;   // [1, 4, 0; 2, 5, 3]
  // Una matriz de tres filas no cabe en un renglón del celular (390 px) y un corchete no se parte (ecuaciones-ancho):
  // en un enunciado se dice por filas, «A, de filas [1, 0, 2], [3, 1, 4] y [0, 5, 1]», que bajan de renglón entre fila y fila.
  const larga = M => mt(M).length > 24;
  const filas = M => M.map(fila => mt([fila])).reduce((t, x, k, xs) => t + (k === 0 ? '' : k === xs.length - 1 ? ' y ' : ', ') + x, '');
  const escrita = (M, tras, trasLarga = tras) => (larga(M) ? `, de filas ${filas(M)}${trasLarga}` : ` = ${mt(M)}${tras}`);
  // Después de «Si»: «Si A tiene filas [..], [..] y [..], ¿…?» (con verbo; «Si A, de filas…, ¿…?» queda sin él).
  const tiene = (M, tras, trasLarga = tras) => (larga(M) ? ` tiene filas ${filas(M)}${trasLarga}` : ` = ${mt(M)}${tras}`);
  const prod = (X, Y) => X.map(fila => Y[0].map((_, j) => fila.reduce((s, x, k) => s + x * Y[k][j], 0)));
  const tr = X => X[0].map((_, j) => X.map(fila => fila[j]));
  const suma = (X, Y) => X.map((fila, i) => fila.map((x, j) => x + Y[i][j]));
  const esc = (k, X) => X.map(fila => fila.map(x => k * x));
  const igual = (X, Y) => X.length === Y.length && X.every((fila, i) => fila.length === Y[i].length && fila.every((x, j) => x === Y[i][j]));
  const traza = X => X.reduce((s, fila, i) => s + fila[i], 0);
  const det2 = ([[a, b], [c, d]]) => a * d - b * c;
  const det3 = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const adj2 = ([[a, b], [c, d]]) => [[d, -b], [-c, a]];
  const inv2 = M => { const D = det2(M); return adj2(M).map(fila => fila.map(x => Q(x, D))); };   // fracciones
  const armar = (m, n, regla) => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => regla(i + 1, j + 1)));
  // Rango por eliminación (enteros chicos: la tolerancia basta).
  function rango(M) {
    const X = M.map(r => r.slice()); let rg = 0;
    for (let c = 0; c < X[0].length && rg < X.length; c++) {
      const p = X.findIndex((r, i) => i >= rg && Math.abs(r[c]) > 1e-9);
      if (p < 0) continue;
      [X[rg], X[p]] = [X[p], X[rg]];
      for (let i = 0; i < X.length; i++) if (i !== rg) { const k = X[i][c] / X[rg][c]; X[i] = X[i].map((x, j) => x - k * X[rg][j]); }
      rg++;
    }
    return rg;
  }

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'primera matriz': 'o', 'segunda matriz': 'i', 'lo que se pide': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const MA = ficha('primera matriz'), MB = ficha('segunda matriz'), MR = ficha('lo que se pide');
  const A = MA('A'), B = MB('B');
  const letra = L => ({ negrita: `${L}⁠` });

  // ---------- Figuras ----------
  const OBJ = (objeto, o = {}) => ({ pieza: 'alg-matriz', datos: Object.assign({ objeto }, o), estado: {} });
  // Una matriz para la pieza: { nombre, color, filas } (los números con f; las fracciones como texto).
  const blq = (M, color, nombre, o = {}) => Object.assign({ color, nombre, filas: M.map(fila => fila.map(x => (typeof x === 'object' && x !== null && !('p' in x) ? x : num(x)))) }, o);
  const MAT = (bloques, o = {}) => ({ pieza: 'alg-matriz', datos: Object.assign({ objeto: 'matrices', bloques }, o.pie ? { pie: o.pie } : {}), estado: o.estado || {} });
  const huecos = (m, n) => armar(m, n, () => '?');

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los números del caso para la prueba propia, que rehace la respuesta y el valor de cada
  // distractor por otro camino (plantillas/matrices/motor.js).
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    elemento: 'aᵢⱼ es el elemento de la fila i y la columna j',
    orden: 'Una matriz de orden m × n tiene m filas y n columnas',
    suma: 'Dos matrices del mismo orden se suman elemento a elemento',
    escalar: 'kA multiplica cada elemento de A por el número k',
    igualdad: 'Dos matrices son iguales si tienen el mismo orden y los mismos elementos en cada lugar',
    transpuesta: 'Aᵀ tiene como fila i la columna i de A',
    traza: 'La traza tr(A) es la suma de la diagonal principal: a₁₁ + a₂₂ (+ a₃₃)',
    simetrica: 'A es simétrica si A = Aᵀ: aᵢⱼ = aⱼᵢ en todo lugar',
    existe: 'AB existe si A tiene tantas columnas como filas B: A de m × n por B de n × p da m × p',
    producto: 'El elemento (i, j) de AB: fila i de A por columna j de B, producto a producto y sumados',
    identidad: 'La identidad I tiene 1 en la diagonal y 0 en lo demás: en 2 × 2, I = [1, 0; 0, 1]',
    potencia: 'A² = A·A',
    det2: 'det [a, b; c, d] = ad − bc',
    sarrus: 'Sarrus: se suman los tres productos que bajan hacia la derecha y se restan los tres que suben',
    detk: 'Si A es de n × n, det(kA) = kⁿ · det A',
    detAB: 'det(AB) = det A · det B ; det(Aᵀ) = det A',
    intercambio: 'Intercambiar dos filas cambia el signo del determinante',
    inversa: 'A⁻¹ es la matriz con A·A⁻¹'+' = A⁻¹·A = I'.replace(/ /g, '\u00a0'),
    inv2: 'Si det A ≠ 0: [a, b; c, d]⁻¹ = (1/det A) · [d, −b; −c, a]',
    ecuacion: 'Si A·X = B y A tiene inversa, X'+' = A⁻¹·B'.replace(/ /g, '\u00a0'),
    rango: 'El rango es el número de filas que no quedan en ceros al escalonar',
    gauss: 'Restar a una fila un múltiplo de otra no cambia el rango',
    rangoDet: 'Una matriz de n × n tiene rango n si y solo si su determinante no es 0',
    rouche: 'Un sistema tiene solución si su matriz y su matriz ampliada tienen el mismo rango',
  };

  // ---------- Idea 1: elementos y orden (el anaquel de una tienda) ----------
  // Objeto: el anaquel de dos repisas y tres compartimientos (Lee). Cambia: la casilla marcada (fila i, columna j). ·
  // Permanece: los números del anaquel. · Progresa: el número que se lee, aᵢⱼ. · Se reserva: una matriz armada con una
  // regla aᵢⱼ = 2i + j (la predicción). · Debe verse: primero la fila, después la columna.
  // Errores: MT10 (i y j cambiados) · MT11 (el orden m × n al revés) · MT12 (los números bien, escritos por columnas) ·
  // TAL-REGLA (i + j en vez de 2i + j) · TAL-DESDE-CERO (cuenta filas y columnas desde 0) · TAL-DESDE-ABAJO (cuenta las
  // filas desde abajo) · TAL-K-TODO (multiplica también la otra matriz por k) · TAL-K-SUMA (suma k en vez de
  // multiplicar) · TAL-K-UNO (multiplica solo la primera fila) · TAL-IGUALA-CRUZADO (iguala con el lugar equivocado) ·
  // TAL-PIDE-OTRA (da otra cantidad del caso). Hipótesis.
  const mono = (k, L) => (k === 1 ? L : k === -1 ? `−${L}` : `${f(k)}${L}`);
  const reglaTxt = (p, q) => `${mono(p, 'i')}${q < 0 ? ' − ' : ' + '}${mono(Math.abs(q), 'j')}`;
  function casoElemento(r) {
    const M = armar(3, 3, () => r.ent(-4, 9));
    const i = r.ent(1, 2), j = r.uno([1, 2].filter(w => w !== i));
    const v = M[i - 1][j - 1], vji = M[j - 1][i - 1], cero = M[i][j], abajo = M[3 - i][j - 1];
    if (new Set([v, vji, cero, abajo]).size < 4) return null;
    return {
      pregunta: ['En la matriz ', A, escrita(M, `, ¿cuánto vale ${el('a', i, j)}?`)],
      datos: [DD.elemento],
      opciones: distintas([
        { id: 'c', texto: f(v), correcta: true },
        { id: 'ij', texto: f(vji), error: 'MT10', siFuera: `Bien cruzar una fila con una columna. Pero en ${el('a', i, j)} la fila va primero: fila ${i}, columna ${j}. Leíste ${el('a', j, i)} = ${f(vji)}.` },
        { id: 'cero', texto: f(cero), error: 'TAL-DESDE-CERO', siFuera: `Bien empezar por la fila. Pero se cuenta desde 1: tomaste la fila ${i + 1} y la columna ${j + 1}, que guardan ${f(cero)}.` },
        { id: 'abajo', texto: f(abajo), error: 'TAL-DESDE-ABAJO', siFuera: `Bien la columna ${j}. Pero las filas se cuentan desde arriba: desde abajo tomaste la fila ${4 - i}, que tiene ${f(abajo)}.` },
      ]),
      solucion: { texto: `${el('a', i, j)} está en la fila ${i} y la columna ${j}.`, ecuacion: [`${el('a', i, j)} = ${f(v)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden un elemento: el de la fila ${i} y la columna ${j}.` },
        { tipo: 'datos', texto: `La matriz es de 3 × 3. Su fila ${i} es ${mt([M[i - 1]])}.` },
        { tipo: 'regla', texto: 'En aᵢⱼ, el primer número es la fila, contada desde arriba; el segundo, la columna, contada desde la izquierda.' },
        { tipo: 'cuentas', texto: `En la fila ${i}, el número de la columna ${j}:`, ecuacion: [`${el('a', i, j)} = ${f(v)}`] },
        { tipo: 'sentido', texto: `Con i y j al revés saldría ${el('a', j, i)} = ${f(vji)}, que es otro lugar.` },
      ],
      dibujo: MAT([blq(M, 'o', 'A', { resalta: [{ f: i - 1 }, { c: j - 1, color: 'f' }] })]),
      respuesta: [`${el('a', i, j)} = `, MR(f(v))],
      _v: { tipo: 'elemento', M, i, j },
    };
  }
  function casoPorRegla(r) {
    const p = r.ent(1, 3), q = r.uno([-2, -1, 1, 2, 3].filter(w => w !== p));
    const regla = (i, j) => p * i + q * j;
    const C = armar(2, 3, regla), sw = armar(2, 3, (i, j) => regla(j, i)), rev = armar(3, 2, regla), col = tr(C);
    return {
      pregunta: ['¿Cuál es la matriz ', A, ` de orden 2 × 3 con aᵢⱼ = ${reglaTxt(p, q)}?`],
      datos: [DD.elemento, DD.orden],
      opciones: distintas([
        { id: 'c', texto: mt(C), correcta: true },
        { id: 'ij', texto: mt(sw), error: 'MT10', siFuera: `Bien el orden 2 × 3. Pero i es la fila y j la columna: a₁₂ = ${f(regla(1, 2))}. Con i y j cambiados sale ${f(regla(2, 1))}.` },
        { id: 'orden', texto: mt(rev), error: 'MT11', siFuera: 'Bien la regla. Pero 2 × 3 es 2 filas y 3 columnas; armaste 3 filas y 2 columnas.' },
        { id: 'col', texto: mt(col), error: 'MT12', siFuera: `Bien los seis números. Pero van por filas: la fila 1 es ${mt([C[0]])}, y los escribiste por columnas.` },
      ]),
      solucion: { texto: 'Cada elemento sale de su fila i y su columna j.', ecuacion: [`fila 1: ${C[0].map((x, k) => `${el('a', 1, k + 1)} = ${f(x)}`).join(', ')}`, SEP, `fila 2: ${C[1].map((x, k) => `${el('a', 2, k + 1)} = ${f(x)}`).join(', ')}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la matriz entera: 2 filas y 3 columnas, seis elementos.' },
        { tipo: 'regla', texto: `Cada elemento sale de la regla aᵢⱼ = ${reglaTxt(p, q)}, con i la fila y j la columna.` },
        { tipo: 'cuentas', texto: 'En la fila 1, i vale 1 y j avanza de 1 a 3.', ecuacion: C[0].map((x, k) => `${el('a', 1, k + 1)} = ${p === 1 ? '' : `${f(p)}·`}1 ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : `${f(Math.abs(q))}·`}${k + 1} = ${f(x)}`).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []) },
        { tipo: 'cuentas', texto: 'En la fila 2, i vale 2.', ecuacion: C[1].map((x, k) => `${el('a', 2, k + 1)} = ${p === 1 ? '' : `${f(p)}·`}2 ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : `${f(Math.abs(q))}·`}${k + 1} = ${f(x)}`).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []) },
        { tipo: 'sentido', texto: 'Las filas van de arriba abajo; por eso i cambia de una fila a otra.', ecuacion: [A, ` = ${mt(C)}`] },
      ],
      dibujo: MAT([blq(huecos(2, 3), 'o', 'A')]),
      respuesta: [A, ' = ', MR(mt(C))],
      _v: { tipo: 'porRegla', p, q, m: 2, n: 3 },
    };
  }
  function casoSumaEscalar(r) {
    const M1 = armar(2, 2, () => r.ent(-3, 6)), M2 = armar(2, 2, () => r.ent(-3, 6)), k = r.ent(2, 3), s = r.uno([1, -1]);
    const op = s > 0 ? '+' : '−', C = suma(esc(k, M1), esc(s, M2));
    const todo = esc(k, suma(M1, esc(s, M2))), mas = suma(M1.map(fl => fl.map(x => x + k)), esc(s, M2));
    const uno = suma([M1[0].map(x => k * x), M1[1]], esc(s, M2));
    return {
      pregunta: [`Si `, A, ` = ${mt(M1)} y `, B, ` = ${mt(M2)}, ¿cuánto es ${k}`, A, ` ${op} `, B, '?'],
      datos: [DD.escalar, DD.suma],
      opciones: distintas([
        { id: 'c', texto: mt(C), correcta: true },
        { id: 'todo', texto: mt(todo), error: 'TAL-K-TODO', siFuera: `Bien sumar lugar por lugar. Pero el ${k} solo multiplica a A; multiplicaste también a B.` },
        { id: 'mas', texto: mt(mas), error: 'TAL-K-SUMA', siFuera: `Bien el orden de las cuentas. Pero ${k}A multiplica cada elemento por ${k}; le sumaste ${k} a cada uno.` },
        { id: 'uno', texto: mt(uno), error: 'TAL-K-UNO', siFuera: `Bien la primera fila. Pero ${k}A multiplica todos los elementos de A, también los de la fila 2.` },
      ]),
      solucion: { texto: `Primero ${k}A, elemento a elemento; después ${s > 0 ? 'se suma' : 'se resta'} B lugar por lugar.`, ecuacion: [`${k}A = ${mt(esc(k, M1))}`, SEP, `${k}A ${op} B = ${mt(C)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden ${k}A ${op} B: una matriz de 2 × 2.` },
        { tipo: 'regla', texto: `${k}A multiplica por ${k} cada elemento de A. Después, ${s > 0 ? 'la suma' : 'la resta'} va lugar por lugar.` },
        { tipo: 'cuentas', texto: `Cada elemento de A por ${k}:`, ecuacion: [`${k}`, A, ` = ${mt(esc(k, M1))}`] },
        { tipo: 'cuentas', texto: `Lugar por lugar, ${s > 0 ? 'más' : 'menos'} el de B:`, ecuacion: [`${k}`, A, ` ${op} `, B, ` = ${mt(C)}`] },
        { tipo: 'sentido', texto: 'El resultado tiene el mismo orden que A y B: 2 × 2.' },
      ],
      dibujo: MAT([blq(M1, 'o', 'A'), blq(M2, 'i', 'B')]),
      respuesta: [`${k}`, A, ` ${op} `, B, ' = ', MR(mt(C))],
      _v: { tipo: 'sumaEscalar', M1, M2, k, s },
    };
  }
  function casoIgualdad(r) {
    const p = r.ent(1, 3), q = r.ent(1, 3), x = r.ent(1, 6), y = r.ent(1, 6), u = r.ent(2, 9), w = r.ent(-3, 9);
    const a = x + p * y, b = q * x - y, D = 1 + p * q;
    if (x === y || a === b) return null;
    const xc = Q(b + p * a, D), yc = Q(q * b - a, D), cruz = Q(xc.p * yc.q + yc.p * xc.q, xc.q * yc.q);
    const izq = [[`x + ${mono(p, 'y')}`, f(u)], [f(w), `${mono(q, 'x')} − y`]];
    return {
      pregunta: [`Si [x + ${mono(p, 'y')}, ${f(u)}; ${f(w)}, ${mono(q, 'x')} − y] = [${f(a)}, ${f(u)}; ${f(w)}, ${f(b)}], ¿cuánto vale x + y?`],
      datos: [DD.igualdad, 'x e y son números'],
      opciones: distintas([
        { id: 'c', texto: f(x + y), correcta: true },
        { id: 'x', texto: f(x), error: 'TAL-PIDE-OTRA', siFuera: `Bien x = ${f(x)}. Pero piden x + y, y falta sumarle y = ${f(y)}.` },
        { id: 'resta', texto: f(x - y), error: 'TAL-PIDE-OTRA', siFuera: `Bien x = ${f(x)} e y = ${f(y)}. Pero piden la suma, no la resta.` },
        { id: 'cruz', texto: fr(cruz), error: 'TAL-IGUALA-CRUZADO', siFuera: `Bien igualar elementos. Pero cada uno con el de su mismo lugar: x + ${mono(p, 'y')} va con ${f(a)}, no con ${f(b)}.` },
      ]),
      solucion: { texto: 'Iguales lugar por lugar: dos ecuaciones con x e y.', ecuacion: [`x + ${mono(p, 'y')} = ${f(a)}`, SEP, `${mono(q, 'x')} − y = ${f(b)}`, SEP, `x = ${f(x)}`, SEP, `y = ${f(y)}`, SEP, `x + y = ${f(x + y)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden x + y. Las dos matrices son iguales: tienen el mismo número en cada lugar.' },
        { tipo: 'datos', texto: `Los lugares con letras son a₁₁ y a₂₂. Los otros, ${f(u)} y ${f(w)}, ya coinciden.` },
        { tipo: 'regla', texto: 'Cada elemento de la izquierda es igual al del mismo lugar de la derecha.', ecuacion: [`x + ${mono(p, 'y')} = ${f(a)}`, SEP, `${mono(q, 'x')} − y = ${f(b)}`] },
        { tipo: 'cuentas', texto: `Se despeja y de la segunda, y = ${mono(q, 'x')} − ${pn(b)}, y se reemplaza en la primera.`, ecuacion: [`x = ${f(x)}`, SEP, `y = ${f(y)}`] },
        { tipo: 'sentido', texto: 'Se comprueba en las dos ecuaciones y se suma.', ecuacion: [`${f(x)} + ${p === 1 ? '' : `${f(p)}·`}${f(y)} = ${f(a)}`, SEP, `x + y = ${f(x + y)}`] },
      ],
      dibujo: MAT([blq(izq, 'o', ''), '=', blq([[a, u], [w, b]], 'i', '')]),
      respuesta: ['x + y = ', MR(f(x + y))],
      _v: { tipo: 'igualdad', p, q, a, b, x, y },
    };
  }
  const TIPOS1 = [casoElemento, casoPorRegla, casoSumaEscalar, casoIgualdad];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e14/algebra/cuentas-ejemplos.js). En esta unidad A y B
  // son matrices: las alternativas se nombran por su valor, no por su letra (decisión de la propuesta). Correctas de
  // nivel 3 en las posiciones B, D, A, E, C.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Contar filas y columnas',
      enunciado: ['¿De qué orden es la matriz [2, 0, 1, 5; 3, 7, 4, 6]?'], datos: [DD.orden],
      solucion: [{ texto: 'Las filas van separadas por punto y coma: hay 2. Cada fila tiene 4 números: hay 4 columnas.' }],
      respuesta: [MR('2 × 4')] },
    { nivel: 1, titulo: 'Leer un elemento',
      enunciado: ['En ', A, ' = [4, 9, 1; 6, 2, 8], ¿cuánto vale a₂₃?'], datos: [DD.elemento],
      solucion: [{ texto: 'Fila 2: [6, 2, 8]. En ella, la columna 3:', ecuacion: ['a₂₃ = 8'] }],
      respuesta: ['a₂₃ = ', MR('8')] },
    { nivel: 1, titulo: 'Sumar lugar por lugar',
      enunciado: ['¿Cuánto es [3, 1; 0, 5] + [2, 4; 6, −1]?'], datos: [DD.suma],
      solucion: [{ texto: 'Cada elemento con el del mismo lugar:', ecuacion: ['3 + 2 = 5', SEP, '1 + 4 = 5', SEP, '0 + 6 = 6', SEP, '5 + (−1) = 4'] }],
      respuesta: [MR('[5, 5; 6, 4]')] },
    { nivel: 1, titulo: 'Por un número',
      enunciado: ['¿Cuánto es 3', A, ' si ', A, ' = [2, −1; 0, 4]?'], datos: [DD.escalar],
      solucion: [{ texto: 'Cada elemento por 3:', ecuacion: ['3·2 = 6', SEP, '3·(−1) = −3', SEP, '3·0 = 0', SEP, '3·4 = 12'] }],
      respuesta: ['3', A, ' = ', MR('[6, −3; 0, 12]')] },
    { nivel: 1, titulo: 'Una regla de 2 × 2',
      enunciado: ['Escribe la matriz de 2 × 2 con aᵢⱼ = i − j.'], datos: [DD.elemento],
      solucion: [{ texto: 'Cada lugar con su fila y su columna:', ecuacion: ['a₁₁ = 1 − 1 = 0', SEP, 'a₁₂ = 1 − 2 = −1', SEP, 'a₂₁ = 2 − 1 = 1', SEP, 'a₂₂ = 2 − 2 = 0'] }],
      respuesta: [MR('[0, −1; 1, 0]')] },
    { nivel: 2, titulo: 'Una regla de 3 × 2',
      enunciado: ['Escribe la matriz de orden 3 × 2 con aᵢⱼ = i·j.'], datos: [DD.elemento, DD.orden],
      solucion: [{ texto: 'Tres filas (i de 1 a 3) y dos columnas (j de 1 a 2):', ecuacion: ['fila 1: 1·1 = 1, 1·2 = 2', SEP, 'fila 2: 2·1 = 2, 2·2 = 4', SEP, 'fila 3: 3·1 = 3, 3·2 = 6'] }],
      respuesta: [MR('[1, 2; 2, 4; 3, 6]')] },
    { nivel: 2, titulo: 'La reposición del anaquel',
      enunciado: ['El anaquel de la figura tiene [3, 5, 2; 1, 4, 0] paquetes. El repartidor deja [6, 1, 4; 5, 2, 7], en los mismos lugares. ¿Qué matriz tiene el anaquel después?'],
      datos: [DD.suma, 'Filas: las dos repisas; columnas: leche, fideos y arroz'],
      figura: OBJ('anaquel', { cantidades: [[3, 5, 2], [1, 4, 0]] }),
      solucion: [{ texto: 'Cada compartimiento suma lo que tenía y lo que llegó:', ecuacion: ['fila 1: 3 + 6 = 9, 5 + 1 = 6, 2 + 4 = 6', SEP, 'fila 2: 1 + 5 = 6, 4 + 2 = 6, 0 + 7 = 7'] }],
      respuesta: [MR('[9, 6, 6; 6, 6, 7]')] },
    { nivel: 2, titulo: 'Una resta con negativos',
      enunciado: ['Si ', A, ' = [5, −2; 3, 0] y ', B, ' = [7, 1; −4, 2], ¿cuánto es ', A, ' − ', B, '?'], datos: [DD.suma, 'A − B resta cada elemento de B al del mismo lugar de A'],
      solucion: [{ texto: 'Lugar por lugar, con cuidado con los signos:', ecuacion: ['5 − 7 = −2', SEP, '−2 − 1 = −3', SEP, '3 − (−4) = 7', SEP, '0 − 2 = −2'] }],
      respuesta: [A, ' − ', B, ' = ', MR('[−2, −3; 7, −2]')] },
    { nivel: 2, titulo: 'Dos veces A, más B',
      enunciado: ['Si ', A, ' = [1, 3; −2, 0] y ', B, ' = [4, −5; 1, 6], ¿cuánto es 2', A, ' + ', B, '?'], datos: [DD.escalar, DD.suma],
      solucion: [{ texto: 'Primero 2A:', ecuacion: ['2A = [2, 6; −4, 0]'] },
        { texto: 'Después, lugar por lugar con B:', ecuacion: ['2 + 4 = 6', SEP, '6 + (−5) = 1', SEP, '−4 + 1 = −3', SEP, '0 + 6 = 6'] }],
      respuesta: ['2', A, ' + ', B, ' = ', MR('[6, 1; −3, 6]')] },
    { nivel: 2, titulo: 'Sumar nueve elementos',
      enunciado: ['La matriz ', A, ' de 3 × 3 tiene aᵢⱼ = i + 2j. ¿Cuánto suman sus nueve elementos?'], datos: [DD.elemento, DD.orden],
      solucion: [{ texto: 'Se arma fila por fila:', ecuacion: ['fila 1: 3, 5, 7', SEP, 'fila 2: 4, 6, 8', SEP, 'fila 3: 5, 7, 9'] },
        { texto: 'Se suma cada fila y después los tres resultados:', ecuacion: ['3 + 5 + 7 = 15', SEP, '4 + 6 + 8 = 18', SEP, '5 + 7 + 9 = 21', SEP, '15 + 18 + 21 = 54'] }],
      respuesta: [MR('54')] },
    { nivel: 3, titulo: 'Dos matrices iguales',
      enunciado: ['Si [x + y, 4; 6, x − y] = [9, 4; 6, 3], ¿cuánto vale x·y?'],
      alternativas: ['27', '18', '6', '3', '9'],
      datos: [DD.igualdad, 'x e y son números'],
      solucion: [
        { texto: 'Lugar por lugar salen dos ecuaciones:', ecuacion: ['x + y = 9', SEP, 'x − y = 3'] },
        { texto: 'Sumadas dan 2x = 12:', ecuacion: ['x = 6', SEP, 'y = 9 − 6 = 3', SEP, 'x·y = 6·3 = 18'] },
        { texto: '27 multiplica los números de la derecha, 9·3. 6 es solo x; 3, solo y; 9 es x + y.' },
      ],
      respuesta: ['x·y = ', MR('18')] },
    { nivel: 3, titulo: 'Una regla por partes',
      enunciado: [A, ' es de 3 × 3, con aᵢⱼ = i + 3j si i ≤ j, y aᵢⱼ = 0 si i > j. ¿Cuánto suman sus elementos?'],
      alternativas: ['72', '44', '24', '52', '28'],
      datos: [DD.elemento, DD.orden],
      solucion: [
        { texto: 'i ≤ j: los lugares con fila igual o menor que la columna. Debajo van ceros.', ecuacion: ['fila 1: 4, 7, 10', SEP, 'fila 2: 0, 8, 11', SEP, 'fila 3: 0, 0, 12'] },
        { texto: 'Se suma:', ecuacion: ['4 + 7 + 10 + 8 + 11 + 12 = 52'] },
        { texto: '72 no pone los ceros. 44 usa la parte de abajo, i ≥ j. 24 toma solo i = j, y 28 la olvida: toma i < j.' },
      ],
      respuesta: [MR('52')] },
    { nivel: 3, titulo: 'Un elemento de 2A − 3B',
      enunciado: ['Si ', A, ' = [4, 1; −2, 3] y ', B, ' = [2, −1; 0, 1], ¿cuánto vale el elemento de la fila 1 y la columna 2 de 2', A, ' − 3', B, '?'],
      alternativas: ['5', '−1', '2', '−4', '3'],
      datos: [DD.escalar, DD.suma, DD.elemento],
      solucion: [
        { texto: 'Solo hace falta ese lugar: a₁₂ = 1 y b₁₂ = −1.', ecuacion: ['2·1 − 3·(−1) = 2 + 3 = 5'] },
        { texto: '−1 suma 2·1 + 3·(−1). 2 no multiplica: 1 − (−1). 3 olvida el 3 de B: 2·1 − (−1).' },
        { texto: '−4 es el lugar de la fila 2 y la columna 1: 2·(−2) − 3·0.' },
      ],
      respuesta: [MR('5')] },
    { nivel: 3, titulo: 'Despejar una matriz',
      enunciado: ['Si 2X + ', A, ' = ', B, ', con ', A, ' = [1, 5; −3, 2] y ', B, ' = [7, −1; 3, 10], ¿cuánto suman los elementos de la matriz X?'],
      alternativas: ['14', '12', '4,5', '28', '7'],
      datos: [DD.escalar, DD.suma, 'X es una matriz de 2 × 2'],
      solucion: [
        { texto: 'Se resta A a los dos lados y se divide entre 2:', ecuacion: ['2X = B − A = [6, −6; 6, 8]', SEP, 'X = [3, −3; 3, 4]'] },
        { texto: 'Se suman sus elementos:', ecuacion: ['3 + (−3) + 3 + 4 = 7'] },
        { texto: '14 no divide entre 2. 12 suma A en vez de restarla. 4,5 divide solo B. 28 multiplica por 2 en vez de dividir.' },
      ],
      respuesta: [MR('7')] },
    { nivel: 3, titulo: 'Una incógnita escondida',
      enunciado: ['Si [2x, y + 1; x − y, 4] = [8, 6; z, 4], ¿cuánto vale z?'],
      alternativas: ['9', '1', '−1', '−3', '11'],
      datos: [DD.igualdad, 'x, y, z son números'],
      solucion: [
        { texto: 'Lugar por lugar:', ecuacion: ['2x = 8, x = 4', SEP, 'y + 1 = 6, y = 5', SEP, 'z = x − y = 4 − 5 = −1'] },
        { texto: '9 suma x + y, y 1 resta al revés, y − x. −3 pasa el 1 sumando: y = 7. 11 multiplica por 2: x = 16.' },
      ],
      respuesta: ['z = ', MR('−1')] },
  ];

  // «En el mundo» de la idea 1. Gonzalez y Woods, Digital Image Processing (4.ª ed., 2018), caps. 2 y 3: una imagen
  // digital en escala de grises de 8 bits es una matriz de intensidades de 0 a 255; las operaciones aritméticas que se
  // pasan del rango se recortan (en los programas comunes, lo que pasa de 255 queda en 255). Pregunta: [60, 230; 250, 10]
  // + 20 → solo 250 + 20 = 270 pasa de 255.
  const MUNDO_1 = {
    hecho: 'Una foto en blanco y negro es una matriz',
    parrafos: [
      'En el celular, una foto en blanco y negro es una matriz enorme. Cada elemento es el brillo de un punto de la imagen, de 0, que es negro, a 255, que es blanco. Una foto de 800 filas y 1000 columnas guarda 800 000 brillos.',
      ['Para aclarar la foto, el programa suma el mismo número a cada elemento. Si una suma pasa de 255, el brillo se queda en 255 y esa zona se ve blanca: la foto «se quema». Así queda un bloque de cuatro puntos al sumarle 30:',
        { linea: ['[100, 200; 240, 50] → [130, 230; 255, 80]'] }],
    ],
    pregunta: {
      texto: 'Un bloque de brillos es [60, 230; 250, 10]. Si se aclara sumando 20 a cada elemento, ¿cuántos de sus cuatro puntos quedan en 255, blanco puro?',
      opciones: [
        { id: 'c', texto: 'Uno', correcta: true },
        { id: 'cero', texto: 'Ninguno', error: 'TAL-SIN-TOPE', siFuera: 'Bien sumar 20 a cada brillo. Pero 250 + 20 pasa de 255, y ese brillo se queda en 255.' },
        { id: 'dos', texto: 'Dos', error: 'TAL-TOPE-ANTES', siFuera: 'Bien buscar los brillos altos. Pero 230 + 20 = 250 todavía no llega a 255.' },
      ],
      porque: 'Solo el 250 se pasa: 250 + 20 = 270, que queda en 255. Los demás pasan a 80, 250 y 30.',
    },
    fuente: 'R. C. Gonzalez y R. E. Woods, Digital Image Processing, 4.ª ed. (Pearson, 2018), capítulos 2 y 3.',
    voz: 'Esto pasa de verdad: cada foto es una matriz.',
  };

  // El juego: el anaquel con un marcador; la lectura dice el elemento marcado.
  const ANAQUEL = [[7, 4, 6], [2, 0, 5]];
  const casillas = {
    id: 'casillas',
    titulo: 'Elementos y orden',
    pregunta: '¿Cómo se nombra cada número de una tabla, y cuándo se suman dos tablas?',
    temas: ['Operaciones con matrices'],
    pieza: 'alg-matriz',
    aprendizaje: 'En una matriz de m × n, aᵢⱼ está en la fila i y la columna j; las del mismo orden se suman lugar por lugar.',
    actividad: 'Mover un marcador por el anaquel y leer el número de cada casilla.',
    // Lee: el anaquel, la matriz y la reposición; no arma ninguna matriz con una regla (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El anaquel de la tienda', texto: 'En una tienda de Juliaca, el anaquel tiene dos repisas y tres compartimientos: leche, fideos y arroz. En la repisa de arriba hay 7, 4 y 6 paquetes; en la de abajo, 2, 0 y 5.',
          pieza: 'alg-matriz', dibujo: OBJ('anaquel', { cantidades: ANAQUEL }) },
        { titulo: 'Una matriz', texto: ['Esos números, entre corchetes, forman una matriz de 2 filas y 3 columnas: el orden de una matriz así es 2 × 3. En el texto va fila por fila: comas entre los números de una fila y punto y coma entre filas. Una grande también se da «de filas [7, 4, 6] y [2, 0, 5]».'],
          ecuacion: [A, ' = [7, 4, 6; 2, 0, 5]'] },
        { titulo: 'Llega la reposición', texto: ['El repartidor deja otra matriz de paquetes, ', B, ', en los mismos lugares. Cada compartimiento suma lo suyo: A + B se suma lugar por lugar. Y si cada cantidad se duplica, es 2B.'],
          ecuacion: [B, ' = [2, 3, 0; 4, 5, 1]', SEP, 'arroz de arriba: 6 + 0 = 6'] },
        { titulo: 'Qué mirar al jugar', texto: ['El número de la fila i y la columna j se escribe aᵢⱼ: primero la fila. Mueve el marcador con los controles de fila y de columna, y mira qué número lee la lectura.'], ecuacion: ['a₁₃ = 6'] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'El anaquel es la matriz A. Mueve el marcador con la fila i y la columna j, y lee qué número guarda cada casilla.',
      mision: {
        texto: 'Lleva el marcador a la casilla a₂₁.',
        logrado: v => v.i === 2 && v.j === 1,
        bien: 'Listo: fila 2, columna 1. Es la leche de la repisa de abajo.',
      },
      voz: 'Primero la fila, después la columna.',
      leyenda: [{ s: A, t: 'la matriz del anaquel' }, { s: 'aᵢⱼ', t: 'el número de la fila i, columna j' }],
      controles: [
        { id: 'i', etiqueta: 'fila i', min: 1, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'j', etiqueta: 'columna j', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: OBJ('anaquel', { cantidades: ANAQUEL, marca: { f: v.i - 1, c: v.j - 1 } }).datos, estado: {} }),
      lectura: v => [`${el('a', v.i, v.j)} = ${f(ANAQUEL[v.i - 1][v.j - 1])}: fila ${v.i}, columna ${v.j}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora una matriz que no sale de un anaquel. Tiene 2 filas y 3 columnas, y cada elemento sale de su lugar con la regla aᵢⱼ = 2i + j. ¿Cuál es?',
      datos: ['i: el número de la fila; j: el de la columna', 'Orden 2 × 3: 2 filas y 3 columnas', 'En el texto, comas entre los números de una fila y «;» entre una fila y la siguiente'],
      voz: '¿Cuánto valen i y j en cada casilla?',
      opciones: [
        { id: 'c', texto: '[3, 4, 5; 5, 6, 7]', correcta: true },
        { id: 'ij', texto: '[3, 5, 7; 4, 6, 8]', error: 'MT10', siFuera: 'Bien usar 2i + j. Pero i es la fila: en la fila 1, i vale 1 y lo que avanza es j.' },
        { id: 'orden', texto: '[3, 4; 5, 6; 7, 8]', error: 'MT11', siFuera: 'Bien la regla. Pero 2 × 3 es 2 filas y 3 columnas; esta tiene 3 filas y 2 columnas.' },
        { id: 'suma', texto: '[2, 3, 4; 3, 4, 5]', error: 'TAL-REGLA', siFuera: 'Bien el orden 2 × 3. Pero la regla duplica la fila antes de sumar: es 2i + j, no i + j.' },
      ],
      dibujo: MAT([blq(huecos(2, 3), 'f', 'aᵢⱼ = 2i + j')]),
      revelar: MAT([blq([[3, 4, 5], [5, 6, 7]], 'f', 'aᵢⱼ = 2i + j')]),
      coincide: 'Coincide: en la fila 1, i = 1 y salen 3, 4 y 5; en la fila 2, 5, 6 y 7.',
      noCoincide: 'Revisemos: en la fila 1, i vale 1 y j va de 1 a 3: salen 3, 4 y 5. En la fila 2 salen 5, 6 y 7.',
    },
    mira: {
      haz: ['Llena la primera casilla', 'Avanza por la fila 1', 'Llena la fila 2', 'Cambia i por j'],
      pieza: 'alg-matriz',
      datos: MAT([blq([[{ t: '3', desde: 2 }, { t: '4', desde: 3 }, { t: '5', desde: 3 }], [{ t: '5', desde: 4 }, { t: '6', desde: 4 }, { t: '7', desde: 4 }]], 'f', 'aᵢⱼ = 2i + j')]).datos,
      voz: 'Casilla por casilla: su fila y su columna.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Dos filas y tres columnas: seis casillas. Cada una tiene su i, que es la fila, y su j, que es la columna.' },
        { estado: { corte: 2 }, texto: 'Fila 1, columna 1: i = 1 y j = 1.', ecuacion: ['a₁₁ = 2·1 + 1 = 3'] },
        { estado: { corte: 3 }, texto: 'En la fila 1, i sigue en 1 y j avanza a 2 y a 3.', ecuacion: ['a₁₂ = 2·1 + 2 = 4', SEP, 'a₁₃ = 2·1 + 3 = 5'] },
        { estado: { corte: 4 }, texto: 'En la fila 2, i vale 2: cada número crece en 2.', ecuacion: ['a₂₁ = 2·2 + 1 = 5', SEP, 'a₂₂ = 2·2 + 2 = 6', SEP, 'a₂₃ = 2·2 + 3 = 7'] },
        { estado: { corte: 4, final: true }, texto: 'La i manda en la fila y la j en la columna. Con i y j cambiados, la primera fila sería otra.', ecuacion: ['la matriz: ', MR('[3, 4, 5; 5, 6, 7]')] },
      ],
    },
    regla: {
      texto: 'Una matriz de orden m × n tiene m filas y n columnas. aᵢⱼ es su elemento de la fila i y la columna j. Dos matrices del mismo orden se suman elemento a elemento, y kA multiplica cada elemento de A por el número k. Si m y n son iguales, es una matriz cuadrada.',
      // Con el anaquel de Lee y su reposición, los mismos números del dibujo (lección 7).
      ecuacion: [A, ' = [7, 4, 6; 2, 0, 5]', SEP, 'a₁₃ = 6', SEP, A, ' + ', B, ' = [9, 7, 6; 6, 5, 6]', SEP, '2', B, ' = [4, 6, 0; 8, 10, 2]'],
      condicion: 'las dos matrices tienen el mismo orden para sumarse; i cuenta las filas desde arriba y j, las columnas desde la izquierda.',
      voz: 'Fila primero, columna después; se suma lugar por lugar.',
      dibujo: MAT([blq(ANAQUEL, 'o', 'A'), '+', blq([[2, 3, 0], [4, 5, 1]], 'i', 'B'), '=', blq([[9, 7, 6], [6, 5, 6]], 'f', 'A + B')]),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'alg-matriz', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'alg-matriz', voz: 'Fila primero, columna después.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: transpuesta, traza y tipos (el anaquel copiado en el cuaderno) ----------
  // Objeto: el cuaderno del dueño, con una fila por producto (Lee). Cambia: el tipo de matriz y la vista (A o Aᵀ). ·
  // Permanece: los números. · Progresa: el orden y la traza que se leen. · Se reserva: qué matriz queda igual al
  // transponerla (la predicción: la que tiene aᵢⱼ = aⱼᵢ). · Debe verse: la fila 1 de A pasa a la columna 1 de Aᵀ.
  // Errores: TAL-SIMETRICA (basta con ser cuadrada) · MT25 (transponer cambia signos) · TAL-OTRA-DIAGONAL (refleja en la
  // diagonal que sube) · TAL-FILA (suma la primera fila en vez de la diagonal) · TAL-PRODUCTO (multiplica la diagonal) ·
  // TAL-REACOMODA (vuelve a llenar por filas otro orden) · TAL-GIRO (gira la matriz) · TAL-AT-IGUAL (toma Aᵀ como A) ·
  // TAL-RESTA · TAL-IGUALA-CRUZADO · TAL-PIDE-OTRA. Hipótesis.
  const sumaOtra = M => M.reduce((s, fila, i) => s + fila[M.length - 1 - i], 0);
  function casoTraza(r) {
    const M = armar(3, 3, () => r.ent(-5, 9)), t = traza(M), otra = sumaOtra(M), fila = M[0][0] + M[0][1] + M[0][2], pr = M[0][0] * M[1][1] * M[2][2];
    return {
      pregunta: ['¿Cuánto vale la traza de ', A, escrita(M, '?')],
      datos: [DD.traza],
      opciones: distintas([
        { id: 'c', texto: f(t), correcta: true },
        { id: 'otra', texto: f(otra), error: 'TAL-OTRA-DIAGONAL', siFuera: `Bien sumar tres números en diagonal. Pero la principal baja desde a₁₁; sumaste la que sube: ${pn(M[2][0])} + ${pn(M[1][1])} + ${pn(M[0][2])} = ${f(otra)}.` },
        { id: 'fila', texto: f(fila), error: 'TAL-FILA', siFuera: `Bien empezar en a₁₁. Pero la traza baja por la diagonal; sumaste la fila 1, que da ${f(fila)}.` },
        { id: 'prod', texto: f(pr), error: 'TAL-PRODUCTO', siFuera: `Bien tomar la diagonal principal. Pero la traza suma sus números; multiplicados dan ${f(pr)}.` },
      ]),
      solucion: { texto: 'La traza suma la diagonal principal: a₁₁, a₂₂ y a₃₃.', ecuacion: [`tr(A) = ${f(M[0][0])} + ${pn(M[1][1])} + ${pn(M[2][2])} = ${f(t)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la traza: un número que sale de la diagonal principal.' },
        { tipo: 'datos', texto: `La diagonal principal baja desde a₁₁ = ${f(M[0][0])} hasta a₃₃ = ${f(M[2][2])}.` },
        { tipo: 'regla', texto: 'La traza de una matriz cuadrada es la suma de los números de su diagonal principal.' },
        { tipo: 'cuentas', texto: 'Se suman a₁₁, a₂₂ y a₃₃.', ecuacion: [`tr(A) = ${f(M[0][0])} + ${pn(M[1][1])} + ${pn(M[2][2])} = ${f(t)}`] },
        { tipo: 'sentido', texto: 'Los números fuera de la diagonal no cuentan, aunque sean grandes.' },
      ],
      dibujo: MAT([blq(M, 'o', 'A', { resalta: [{ f: 0, c: 0 }, { f: 1, c: 1 }, { f: 2, c: 2 }] })]),
      respuesta: ['tr(A) = ', MR(f(t))],
      _v: { tipo: 'traza', M },
    };
  }
  function casoTranspuesta(r) {
    const M = armar(2, 3, () => r.noCero(-4, 9)), T = tr(M);
    const reac = [[M[0][0], M[0][1]], [M[0][2], M[1][0]], [M[1][1], M[1][2]]];
    const giro = [[M[1][0], M[0][0]], [M[1][1], M[0][1]], [M[1][2], M[0][2]]];
    return {
      pregunta: ['¿Cuál es la transpuesta de ', A, ` = ${mt(M)}?`],
      datos: [DD.transpuesta],
      opciones: distintas([
        { id: 'c', texto: mt(T), correcta: true },
        { id: 'reac', texto: mt(reac), error: 'TAL-REACOMODA', siFuera: `Bien el orden 3 × 2. Pero la fila 1 de Aᵀ es la columna 1 de A: ${mt([T[0]])}. Llenaste las filas en el orden de lectura.` },
        { id: 'giro', texto: mt(giro), error: 'TAL-GIRO', siFuera: `Bien que cada columna pase a ser fila. Pero transponer no gira la matriz: la columna 1 queda ${mt([T[0]])}, en el mismo orden.` },
        { id: 'signo', texto: mt(esc(-1, T)), error: 'MT25', siFuera: 'Bien el lugar de cada número. Pero transponer no cambia ningún signo.' },
      ]),
      solucion: { texto: 'Cada columna de A pasa a ser una fila de Aᵀ, en el mismo orden.', ecuacion: [`Aᵀ = ${mt(T)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden Aᵀ. A es de 2 × 3, así que Aᵀ es de 3 × 2.' },
        { tipo: 'regla', texto: 'La fila i de Aᵀ es la columna i de A, leída de arriba abajo.' },
        { tipo: 'cuentas', texto: 'Las tres columnas de A, una por fila:', ecuacion: T.map((fila, i) => `fila ${i + 1}: ${mt([fila])}`).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []) },
        { tipo: 'sentido', texto: 'Ningún número cambió de valor ni de signo: solo de lugar.', ecuacion: [`Aᵀ = ${mt(T)}`] },
      ],
      dibujo: MAT([blq(M, 'o', 'A', { resalta: [{ c: 0, color: 'o' }] })]),
      respuesta: ['Aᵀ = ', MR(mt(T))],
      _v: { tipo: 'transpuesta', M },
    };
  }
  function casoSumaT(r) {
    const M = armar(3, 3, () => r.ent(-4, 9));
    const i = r.ent(1, 3), j = r.uno([1, 2, 3].filter(w => w !== i)), a = M[i - 1][j - 1], b = M[j - 1][i - 1];
    if (a === b) return null;
    return {
      pregunta: ['Si ', A, tiene(M, `, ¿cuánto vale el elemento de la fila ${i} y la columna ${j} de `), A, ' + ', A, 'ᵀ?'],
      datos: [DD.transpuesta, DD.suma],
      opciones: distintas([
        { id: 'c', texto: f(a + b), correcta: true },
        { id: 'doble', texto: f(2 * a), error: 'TAL-AT-IGUAL', siFuera: `Bien sumar dos elementos del lugar (${i}, ${j}). Pero en Aᵀ ese lugar tiene ${el('a', j, i)} = ${f(b)}; sumaste ${f(a)} dos veces.` },
        { id: 'doble2', texto: f(2 * b), error: 'TAL-AT-IGUAL', siFuera: `Bien usar ${el('a', j, i)} = ${f(b)} para Aᵀ. Pero A aporta su propio ${el('a', i, j)} = ${f(a)}, no otra vez ${f(b)}.` },
        { id: 'resta', texto: f(a - b), error: 'TAL-RESTA', siFuera: `Bien los dos números, ${f(a)} y ${f(b)}. Pero A + Aᵀ los suma; restados dan ${f(a - b)}.` },
      ]),
      solucion: { texto: `En el lugar (${i}, ${j}), A tiene ${el('a', i, j)} y Aᵀ tiene ${el('a', j, i)}.`, ecuacion: [`${f(a)} + ${pn(b)} = ${f(a + b)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden un solo elemento de A + Aᵀ: el de la fila ${i} y la columna ${j}.` },
        { tipo: 'regla', texto: `La fila ${i} de Aᵀ es la columna ${i} de A: en el lugar (${i}, ${j}), Aᵀ tiene ${el('a', j, i)}.` },
        { tipo: 'datos', texto: `${el('a', i, j)} = ${f(a)} y ${el('a', j, i)} = ${f(b)}.` },
        { tipo: 'cuentas', texto: 'Se suman los dos.', ecuacion: [`${f(a)} + ${pn(b)} = ${f(a + b)}`] },
        { tipo: 'sentido', texto: `En el lugar (${j}, ${i}) sale lo mismo: A + Aᵀ siempre es simétrica.` },
      ],
      dibujo: MAT([blq(M, 'o', 'A', { resalta: [{ f: i - 1, c: j - 1 }, { f: j - 1, c: i - 1, color: 'i' }] })]),
      respuesta: [MR(f(a + b))],
      _v: { tipo: 'sumaT', M, i, j },
    };
  }
  function casoSimetrica(r) {
    const x = r.ent(2, 8), y = r.uno([1, 2, 3, 4, 5, 6].filter(w => w !== x)), u = x + y, w = x - y, d = [r.ent(1, 9), r.ent(-3, 9), r.ent(1, 9)], e = r.ent(-4, 9);
    if (w === u || w === e || u === e) return null;
    const M = [[d[0], 'x + y', e], [u, d[1], 'x − y'], [e, w, d[2]]];
    return {
      pregunta: [A, escrita(M, ' es simétrica. ¿Cuánto vale x·y?', ', es simétrica. ¿Cuánto vale x·y?')],
      datos: [DD.simetrica, 'x e y son números'],
      opciones: distintas([
        { id: 'c', texto: f(x * y), correcta: true },
        { id: 'cruz', texto: f(-x * y), error: 'TAL-IGUALA-CRUZADO', siFuera: `Bien igualar elementos que se reflejan. Pero x + y está en a₁₂ y su reflejo es a₂₁ = ${f(u)}; con los reflejos cambiados, y sale ${f(-y)}.` },
        { id: 'suma', texto: f(u), error: 'TAL-PIDE-OTRA', siFuera: `Bien x + y = ${f(u)}. Pero piden el producto x·y.` },
        { id: 'x', texto: f(x), error: 'TAL-PIDE-OTRA', siFuera: `Bien x = ${f(x)}. Pero piden x·y: falta multiplicar por y = ${f(y)}.` },
      ]),
      solucion: { texto: 'Simétrica: cada elemento es igual a su reflejo en la diagonal.', ecuacion: [`x + y = ${f(u)}`, SEP, `x − y = ${f(w)}`, SEP, `x = ${f(x)}, y = ${f(y)}`, SEP, `x·y = ${f(x * y)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden x·y. A es simétrica: aᵢⱼ = aⱼᵢ en todo lugar.' },
        { tipo: 'datos', texto: `x + y está en a₁₂, y su reflejo a₂₁ vale ${f(u)}. x − y está en a₂₃, y su reflejo a₃₂ vale ${f(w)}.` },
        { tipo: 'regla', texto: 'Cada elemento se iguala a su reflejo: salen dos ecuaciones.', ecuacion: [`x + y = ${f(u)}`, SEP, `x − y = ${f(w)}`] },
        { tipo: 'cuentas', texto: `Sumadas: 2x = ${f(u + w)}.`, ecuacion: [`x = ${f(x)}`, SEP, `y = ${f(u)} − ${pn(x)} = ${f(y)}`] },
        { tipo: 'sentido', texto: 'Se multiplica.', ecuacion: [`x·y = ${f(x)}·${pn(y)} = ${f(x * y)}`] },
      ],
      dibujo: MAT([blq(M, 'o', 'A')]),
      respuesta: ['x·y = ', MR(f(x * y))],
      _v: { tipo: 'simetrica', x, y },
    };
  }
  const TIPOS2 = [casoTraza, casoTranspuesta, casoSumaT, casoSimetrica];

  // Ejemplos de la idea 2. Correctas de nivel 3 en las posiciones C, E, B, A, D.
  const DD_TRAZA = 'tr(A + B) = tr(A) + tr(B); tr(kA) = k·tr(A); tr(Aᵀ) = tr(A)';
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Una fila que se para',
      enunciado: ['Si ', A, ' = [2, −1, 5], ¿cuál es ', A, 'ᵀ?'], datos: [DD.transpuesta],
      solucion: [{ texto: 'La única fila pasa a ser la única columna: Aᵀ es de 3 × 1.' }],
      respuesta: [A, 'ᵀ = ', MR('[2; −1; 5]')] },
    { nivel: 1, titulo: 'Una traza',
      enunciado: ['¿Cuánto vale la traza de [4, 7; 1, −2]?'], datos: [DD.traza],
      solucion: [{ texto: 'La diagonal principal es 4 y −2:', ecuacion: ['4 + (−2) = 2'] }],
      respuesta: [MR('2')] },
    { nivel: 1, titulo: 'El orden de Aᵀ',
      enunciado: [A, ' es de 4 × 2. ¿De qué orden es ', A, 'ᵀ?'], datos: [DD.orden, DD.transpuesta],
      solucion: [{ texto: 'Las 2 columnas de A son las filas de Aᵀ, y sus 4 filas, las columnas.' }],
      respuesta: [MR('2 × 4')] },
    { nivel: 1, titulo: 'Un elemento de Aᵀ',
      enunciado: ['Si ', A, ' = [3, 8; 6, 1], ¿cuál es el elemento de la fila 1 y la columna 2 de ', A, 'ᵀ?'], datos: [DD.transpuesta],
      solucion: [{ texto: 'La fila 1 de Aᵀ es la columna 1 de A, [3; 6]. Su segundo número:', ecuacion: ['a₂₁ = 6'] }],
      respuesta: [MR('6')] },
    { nivel: 1, titulo: '¿Es simétrica?',
      enunciado: ['¿Es simétrica la matriz [5, 2; 2, 0]?'], datos: [DD.simetrica],
      solucion: [{ texto: 'Fuera de la diagonal, los dos números son iguales:', ecuacion: ['a₁₂ = a₂₁ = 2'] }, { texto: 'Al transponerla queda igual.' }],
      respuesta: [MR('Sí')] },
    { nivel: 2, titulo: 'Transponer una de 2 × 3',
      enunciado: ['Si ', A, ' = [1, 0, −3; 4, 2, 6], ¿cuál es ', A, 'ᵀ?'], datos: [DD.transpuesta],
      solucion: [{ texto: 'Cada columna de A, de arriba abajo, es una fila de Aᵀ:', ecuacion: ['fila 1: [1, 4]', SEP, 'fila 2: [0, 2]', SEP, 'fila 3: [−3, 6]'] }],
      respuesta: [A, 'ᵀ = ', MR('[1, 4; 0, 2; −3, 6]')] },
    { nivel: 2, titulo: 'Traza de 3 × 3',
      enunciado: ['¿Cuánto vale la traza de [2, 9, 1; 0, −5, 4; 7, 3, 8]?'], datos: [DD.traza],
      solucion: [{ texto: 'La diagonal principal es 2, −5 y 8. El 9 y el 7 no cuentan:', ecuacion: ['2 + (−5) + 8 = 5'] }],
      respuesta: [MR('5')] },
    { nivel: 2, titulo: 'A más su transpuesta',
      enunciado: ['Si ', A, ' = [2, 5; −1, 0], ¿cuánto es ', A, ' + ', A, 'ᵀ?'], datos: [DD.transpuesta, DD.suma],
      solucion: [{ texto: 'Primero la transpuesta:', ecuacion: ['Aᵀ = [2, −1; 5, 0]'] },
        { texto: 'Lugar por lugar:', ecuacion: ['2 + 2 = 4', SEP, '5 + (−1) = 4', SEP, '−1 + 5 = 4', SEP, '0 + 0 = 0'] }],
      respuesta: [MR('[4, 4; 4, 0]')] },
    { nivel: 2, titulo: 'Completar una simétrica',
      enunciado: ['La matriz [3, x; 5, y] es simétrica y su traza es 10. ¿Cuánto valen x e y?'], datos: [DD.simetrica, DD.traza],
      solucion: [{ texto: 'Simétrica: x es el reflejo de 5. La traza da y:', ecuacion: ['x = 5', SEP, '3 + y = 10', SEP, 'y = 7'] }],
      respuesta: ['x = ', MR('5'), ', y = ', MR('7')] },
    { nivel: 2, titulo: 'La traza de una regla',
      enunciado: [A, ' es de 3 × 3 con aᵢⱼ = 2i − j. ¿Cuánto vale su traza?'], datos: [DD.elemento, DD.traza],
      solucion: [{ texto: 'Solo hace falta la diagonal, donde i = j:', ecuacion: ['a₁₁ = 2 − 1 = 1', SEP, 'a₂₂ = 4 − 2 = 2', SEP, 'a₃₃ = 6 − 3 = 3', SEP, '1 + 2 + 3 = 6'] }],
      respuesta: [MR('6')] },
    { nivel: 3, titulo: 'Una simétrica con letra',
      enunciado: ['La matriz [2, x + 1; 3x − 5, 4] es simétrica. ¿Cuánto vale x?'],
      alternativas: ['−2', '1', '3', '6', '2'],
      datos: [DD.simetrica, 'x es un número'],
      solucion: [
        { texto: 'Los dos números fuera de la diagonal son iguales:', ecuacion: ['x + 1 = 3x − 5', SEP, '6 = 2x', SEP, 'x = 3'] },
        { texto: '−2 pasa el −5 sin cambiarle el signo. 1 cambia el signo de uno: x + 1 = −(3x − 5). 6 no divide entre 2. 2 iguala x + 1 al 3 de 3x.' },
      ],
      respuesta: ['x = ', MR('3')] },
    { nivel: 3, titulo: 'La traza de una combinación',
      enunciado: ['Si tr(', A, ') = 7 y tr(', B, ') = −3, ¿cuánto vale tr(2', A, ' − ', B, 'ᵀ)?'],
      alternativas: ['11', '4', '10', '20', '17'],
      datos: [DD_TRAZA, 'A y B son de 3 × 3'],
      solucion: [
        { texto: 'Bᵀ tiene la misma diagonal que B:', ecuacion: ['tr(Bᵀ) = −3'] },
        { texto: 'Se reparte la traza:', ecuacion: ['tr(2A − Bᵀ) = 2·7 − (−3) = 17'] },
        { texto: '11 cree que transponer cambia el signo: 14 − 3. 4 no multiplica y suma: 7 + (−3). 10 olvida el 2: 7 − (−3). 20 multiplica también a B por 2.' },
      ],
      respuesta: [MR('17')] },
    { nivel: 3, titulo: 'A menos su transpuesta',
      enunciado: ['Si ', A, ' = [1, 2; x, 3] y ', A, ' − ', A, 'ᵀ = [0, 0; 0, 0], ¿cuánto vale x?'],
      alternativas: ['−2', '2', '0', '3', '1'],
      datos: [DD.transpuesta, DD.suma],
      solucion: [
        { texto: 'Aᵀ = [1, x; 2, 3]. Fuera de la diagonal, A − Aᵀ tiene 2 − x y x − 2:', ecuacion: ['2 − x = 0', SEP, 'x = 2'] },
        { texto: '−2 cree que transponer cambia el signo. 0 iguala a 0 la letra. 3 y 1 copian un número de la diagonal.' },
      ],
      respuesta: ['x = ', MR('2')] },
    { nivel: 3, titulo: 'Una simétrica de 3 × 3',
      enunciado: ['La matriz [1, x, 4; 2, 5, y; z, 7, 9] es simétrica. ¿Cuánto vale x + y + z?'],
      alternativas: ['13', '15', '9', '28', '11'],
      datos: [DD.simetrica, 'x, y, z son números'],
      solucion: [
        { texto: 'Cada letra es igual a su reflejo en la diagonal:', ecuacion: ['x = a₂₁ = 2', SEP, 'y = a₃₂ = 7', SEP, 'z = a₁₃ = 4', SEP, '2 + 7 + 4 = 13'] },
        { texto: '15 es la traza: 1 + 5 + 9. 9 olvida z: 2 + 7. 28 suma los seis números que se ven. 11 olvida x: 7 + 4.' },
      ],
      respuesta: [MR('13')] },
    { nivel: 3, titulo: 'La traza de A + Aᵀ',
      enunciado: [A, ' es de 3 × 3 con aᵢⱼ = i² − j. ¿Cuánto vale tr(', A, ' + ', A, 'ᵀ)?'],
      alternativas: ['8', '0', '6', '16', '−16'],
      datos: [DD.elemento, DD_TRAZA],
      solucion: [
        { texto: 'La diagonal de A, con i = j:', ecuacion: ['a₁₁ = 1 − 1 = 0', SEP, 'a₂₂ = 4 − 2 = 2', SEP, 'a₃₃ = 9 − 3 = 6', SEP, 'tr(A) = 8'] },
        { texto: 'Aᵀ tiene la misma diagonal:', ecuacion: ['tr(A + Aᵀ) = 8 + 8 = 16'] },
        { texto: '8 es solo tr(A). 0 resta en vez de sumar. 6 es solo a₃₃. −16 usa i − j² en vez de i² − j.' },
      ],
      respuesta: [MR('16')] },
  ];

  // «En el mundo» de la idea 2. Ugander, Karrer, Backstrom y Marlow, «The Anatomy of the Facebook Social Graph»
  // (arXiv:1111.4503, 2011): 721 millones de usuarios activos; la amistad es mutua (grafo no dirigido), así que su matriz
  // de amistades es simétrica. Pregunta: con 4 personas hay 16 − 4 = 12 lugares fuera de la diagonal, en 6 parejas.
  const MUNDO_2 = {
    hecho: 'Las amistades de Facebook forman una tabla simétrica',
    parrafos: [
      'En 2011, un equipo de investigadores estudió las amistades de 721 millones de usuarios de Facebook. Allí una amistad es mutua: si Ana es amiga de Luis, entonces Luis también es amigo de Ana.',
      'Con esas amistades se puede armar una tabla: en el lugar de la fila i y la columna j va 1 si las personas i y j son amigas, y 0 si no lo son. Como la amistad es mutua, la tabla es igual a su transpuesta, y basta guardar la mitad que queda encima de la diagonal.',
    ],
    pregunta: {
      texto: 'En la tabla de amistades de 6 personas, la diagonal siempre vale 0: nadie es su propio amigo. ¿Cuántos elementos hay que guardar como mínimo?',
      opciones: [
        { id: 'c', texto: '15', correcta: true },
        { id: 'todo', texto: '36', error: 'TAL-SIN-SIMETRIA', siFuera: 'Bien contar 6 por 6 lugares. Pero la tabla es simétrica: cada elemento tiene su reflejo, que no hace falta guardar.' },
        { id: 'diag', texto: '21', error: 'TAL-CON-DIAGONAL', siFuera: 'Bien guardar solo un lado de la diagonal. Pero la diagonal siempre vale 0: sus 6 lugares tampoco se guardan.' },
      ],
      porque: 'Fuera de la diagonal hay 36 − 6 = 30 lugares, en parejas iguales: basta guardar 15.',
    },
    fuente: 'J. Ugander, B. Karrer, L. Backstrom y C. Marlow, «The Anatomy of the Facebook Social Graph», arXiv:1111.4503 (2011).',
    voz: 'Esto pasa de verdad: media tabla basta.',
  };

  // El juego: cuatro matrices, solas o transpuestas; la primera fila de A va marcada en naranja.
  const TIPOS_M = {
    rectangular: { nombre: 'rectangular', M: [[1, 4, 0], [2, 5, 3]] },
    cuadrada: { nombre: 'cuadrada', M: [[2, 7, 1], [0, 3, 5], [4, 6, 4]] },
    triangular: { nombre: 'triangular', M: [[3, 1, 2], [0, 5, 4], [0, 0, 2]] },
    diagonal: { nombre: 'diagonal', M: [[4, 0, 0], [0, 1, 0], [0, 0, 6]] },
  };
  const vistaTipo = (M, t) => MAT([t ? blq(tr(M), 'f', 'Aᵀ', { resalta: [{ c: 0, color: 'o' }] }) : blq(M, 'o', 'A', { resalta: [{ f: 0, color: 'o' }] })]).datos;
  const transpuesta = {
    id: 'tipos-traza-transpuesta',
    titulo: 'Transpuesta, traza y tipos',
    pregunta: '¿Qué pasa con una matriz si sus filas se vuelven columnas?',
    temas: ['Tipos de matrices', 'Traza y transpuesta'],
    pieza: 'alg-matriz',
    aprendizaje: 'Aᵀ pasa cada fila a columna sin cambiar ningún número; la traza suma la diagonal; una matriz simétrica es igual a su transpuesta.',
    actividad: 'Elegir un tipo de matriz, transponerla y mirar a dónde va su primera fila.',
    // Lee: el cuaderno, la transpuesta y la traza; no dice qué matriz queda igual al transponerla (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El cuaderno del dueño', texto: 'Por la noche, el dueño del anaquel copia los paquetes en su cuaderno. Él prefiere una fila por producto: leche, fideos y arroz. Lo que en el anaquel era una columna, en el cuaderno es una fila.',
          pieza: 'alg-matriz', dibujo: MAT([blq(ANAQUEL, 'o', 'anaquel'), '→', blq(tr(ANAQUEL), 'f', 'cuaderno')]) },
        { titulo: 'Transponer', texto: ['Esa copia es la transpuesta de A y se escribe Aᵀ. Ningún número cambia: cada fila de A pasa a ser una columna de Aᵀ. Una matriz de 2 × 3 da una de 3 × 2.'],
          ecuacion: ['Aᵀ = [7, 2; 4, 0; 6, 5]'] },
        { titulo: 'La diagonal y la traza', texto: 'Una matriz cuadrada tiene tantas filas como columnas. Su diagonal principal baja desde a₁₁ hasta la casilla de abajo a la derecha. La suma de esos números es la traza, y se escribe tr(A).',
          ecuacion: ['tr([2, 5; 1, 3]) = 2 + 3 = 5'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un tipo de matriz y pásala de A a Aᵀ. Una triangular tiene solo ceros de un lado de la diagonal; una diagonal, ceros en todo lo que no es diagonal. Sigue la fila naranja: ¿a dónde se va?' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Elige un tipo de matriz y mírala como A o como su transpuesta Aᵀ. La primera fila de A va marcada en naranja.',
      mision: {
        texto: 'Transpón la matriz triangular y mira a dónde se van sus ceros.',
        logrado: v => v.tipo === 'triangular' && v.ver === 'At',
        bien: 'Los ceros pasaron de abajo a arriba de la diagonal.',
      },
      voz: 'Mira a dónde va la fila naranja al transponer.',
      leyenda: [{ s: A, t: 'la matriz elegida' }, { s: MR('Aᵀ'), t: 'su transpuesta' }],
      controles: [
        { id: 'tipo', etiqueta: 'Tipo', opciones: Object.entries(TIPOS_M).map(([k, x]) => ({ valor: k, texto: x.nombre })) },
        { id: 'ver', etiqueta: 'Ver', opciones: [{ valor: 'A', texto: 'A' }, { valor: 'At', texto: 'Aᵀ' }] },
      ],
      dibujo: v => ({ datos: vistaTipo(TIPOS_M[v.tipo].M, v.ver === 'At'), estado: {} }),
      lectura: v => {
        const M = v.ver === 'At' ? tr(TIPOS_M[v.tipo].M) : TIPOS_M[v.tipo].M;
        return [`${M.length} × ${M[0].length} · `, M.length === M[0].length ? `traza ${f(traza(M))}` : 'sin traza: no es cuadrada'];
      },
      minimo: 4,
    },
    predice: {
      pregunta: 'Cuatro matrices cuadradas. ¿Cuál de ellas es igual a su transpuesta?',
      datos: [DD.transpuesta],
      voz: '¿Qué números cambian de lugar al transponer?',
      opciones: [
        { id: 'c', texto: '[1, 3; 3, 4]', correcta: true },
        { id: 'cuadrada', texto: '[1, 2; 3, 4]', error: 'TAL-SIMETRICA', siFuera: 'Bien que sea cuadrada. Pero al transponerla, el 2 y el 3 cambian de lugar: queda [1, 3; 2, 4].' },
        { id: 'signo', texto: '[0, 3; −3, 0]', error: 'MT25', siFuera: 'Bien mirar los números fuera de la diagonal. Pero transponer no cambia signos: su transpuesta es [0, −3; 3, 0].' },
        { id: 'otra', texto: '[3, 1; 4, 3]', error: 'TAL-OTRA-DIAGONAL', siFuera: 'Bien buscar un reflejo. Pero el reflejo es en la diagonal que baja desde a₁₁: su transpuesta es [3, 4; 1, 3].' },
      ],
      dibujo: MAT([blq([['a₁₁', 'a₁₂'], ['a₂₁', 'a₂₂']], 'o', 'A', { resalta: [{ f: 0, c: 0 }, { f: 1, c: 1 }] })]),
      revelar: MAT([blq([[1, 3], [3, 4]], 'o', 'A'), '→', blq([[1, 3], [3, 4]], 'f', 'Aᵀ')]),
      coincide: 'Coincide: el 3 de arriba y el 3 de abajo cambian de lugar, y como son iguales, nada cambia.',
      noCoincide: 'Revisemos: al transponer, a₁₂ y a₂₁ cambian de lugar. Solo en [1, 3; 3, 4] son iguales, y la matriz no cambia.',
    },
    mira: {
      haz: ['Baja la fila 1', 'Baja la fila 2', 'Compara las dos matrices', 'Prueba con otra matriz'],
      pieza: 'alg-matriz',
      datos: MAT([blq([[1, 3], [3, 4]], 'o', 'A', { resalta: [{ f: 0, color: 'o' }] }), '→',
        blq([[{ t: '1', desde: 2 }, { t: '3', desde: 3 }], [{ t: '3', desde: 2 }, { t: '4', desde: 3 }]], 'f', 'Aᵀ', { resalta: [{ c: 0, color: 'o' }] })]).datos,
      voz: 'Sigue la fila naranja hasta su columna.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Para transponer A, cada fila pasa a ser una columna, en el mismo orden.' },
        { estado: { corte: 2 }, texto: 'La fila 1 de A, [1, 3], baja como la columna 1 de Aᵀ.' },
        { estado: { corte: 3 }, texto: 'La fila 2, [3, 4], pasa a la columna 2. La diagonal, 1 y 4, no se mueve.' },
        { estado: { corte: 3, final: true }, texto: 'a₁₂ y a₂₁ cambiaron de lugar, pero los dos valen 3: Aᵀ quedó igual a A.', ecuacion: ['a₁₂ = a₂₁ = 3'] },
        { estado: { corte: 3, final: true }, texto: 'En [1, 2; 3, 4], el 2 y el 3 cambian de lugar, y la transpuesta es otra matriz.', ecuacion: ['[1, 2; 3, 4]ᵀ = [1, 3; 2, 4]'] },
      ],
    },
    regla: {
      texto: 'La transpuesta Aᵀ tiene como fila i la columna i de A: una de m × n da una de n × m, con los mismos números. En una matriz cuadrada, la traza tr(A) es la suma de la diagonal principal. Si A = Aᵀ, es decir, aᵢⱼ = aⱼᵢ en todo lugar, A es simétrica.',
      // Con la matriz de Lee (tarjeta 3), los mismos números del dibujo (lección 7).
      ecuacion: [A, ' = [2, 5; 1, 3]', SEP, 'Aᵀ = [2, 1; 5, 3]', SEP, 'tr(A) = 2 + 3 = 5'],
      condicion: 'A es cuadrada para tener traza o ser simétrica; la transpuesta existe para cualquier orden.',
      voz: 'Filas a columnas; la diagonal se queda.',
      dibujo: MAT([blq([[2, 5], [1, 3]], 'o', 'A'), '→', blq([[2, 1], [5, 3]], 'f', 'Aᵀ')], { pie: 'tr(A) = 2 + 3 = 5' }),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'alg-matriz', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'alg-matriz', voz: 'Mira qué piden: traza, transpuesta o simétrica.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: fila por columna (el pedido de pan de dos colegios) ----------
  // Objeto: la hoja del pedido y la tarjeta de precios (Lee). Cambia: cuántas filas y columnas tienen A y B. ·
  // Permanece: la regla «columnas de A = filas de B». · Progresa: si AB existe y de qué orden sale. · Se reserva: BA, que
  // da otra cosa (la predicción). · Debe verse: el elemento (i, j) usa la fila i entera y la columna j entera.
  // Errores: MT2 (cree que AB = BA) · MT1 (elemento a elemento) · MT14 (fila por fila) · MT15 (toma los números de en
  // medio como orden) · MT8 (si AB existe, BA también) · MT16 (solo del mismo orden) · TAL-AB-REVES (BA como la
  // transpuesta de AB) · TAL-CUADRA-ELEMENTOS (eleva al cuadrado cada elemento) · TAL-DOBLE (A² como 2A) ·
  // TAL-TRAZA-CUADRADO ((tr A)² en vez de tr(A²)) · TAL-ELEMENTO-IJ (otro lugar) · TAL-PIDE-OTRA. Hipótesis.
  const fxc = (fila, col) => fila.map((x, k) => `${pn(x)}·${pn(col[k])}`).join(' + ');
  const col = (M, j) => M.map(fila => fila[j]);
  function casoOrden(r) {
    const m = r.ent(1, 4), n = r.ent(2, 4), q = r.ent(1, 4), existe = r() < 0.6, p = existe ? n : r.uno([1, 2, 3, 4].filter(w => w !== n));
    if (m === q && existe && m === n) return null;
    const c = existe ? `AB es de ${m} × ${q}` : 'AB no existe';
    return {
      pregunta: ['Si ', A, ` es de ${m} × ${n} y `, B, ` es de ${p} × ${q}, ¿qué se puede decir de AB?`],
      datos: [DD.orden, DD.existe],
      opciones: distintas([
        { id: 'c', texto: c, correcta: true },
        existe ? { id: 'medio', texto: `AB es de ${n} × ${p}`, error: 'MT15', siFuera: `Bien que exista: ${n} = ${p}. Pero el orden de AB son los números de afuera: ${m} fila${m === 1 ? '' : 's'} de A y ${q} columna${q === 1 ? '' : 's'} de B.` }
          : { id: 'existe', texto: `AB es de ${m} × ${q}`, error: 'MT16', siFuera: `Bien tomar las filas de A y las columnas de B. Pero A tiene ${cuenta(n, 'columna', 'columnas')} y B tiene ${cuenta(p, 'fila', 'filas')}: no hay con qué multiplicar.` },
        { id: 'reves', texto: `AB es de ${q} × ${m}`, error: 'MT8', siFuera: existe ? `Bien mirar los números de afuera. Pero AB tiene las filas de A, ${m}, y las columnas de B, ${q}, en ese orden.` : `Bien mirar los órdenes. Pero A tiene ${cuenta(n, 'columna', 'columnas')} y B tiene ${cuenta(p, 'fila', 'filas')}: AB no existe.` },
        existe ? { id: 'no', texto: 'AB no existe', error: 'MT16', siFuera: `Bien comparar los órdenes. Pero no hace falta que sean iguales: basta que A tenga tantas columnas (${n}) como filas tiene B (${p}).` }
          : { id: 'medio2', texto: `AB es de ${n} × ${p}`, error: 'MT15', siFuera: `Bien mirar los números de en medio. Pero ${n} y ${p} son distintos: AB no existe.` },
        { id: 'ba', texto: `AB es de ${m} × ${p}`, error: 'TAL-ORDEN-MEZCLA', siFuera: existe ? 'Bien tomar las filas de A. Pero las columnas de AB son las de B, no sus filas.' : `Bien buscar un orden. Pero A tiene ${cuenta(n, 'columna', 'columnas')} y B tiene ${cuenta(p, 'fila', 'filas')}: AB no existe.` },
      ]),
      solucion: { texto: existe ? `A tiene ${cuenta(n, 'columna', 'columnas')} y B tiene ${cuenta(n, 'fila', 'filas')}: AB existe y es de ${m} × ${q}.` : `A tiene ${cuenta(n, 'columna', 'columnas')} y B tiene ${cuenta(p, 'fila', 'filas')}: no coinciden.` },
      pasos: [
        { tipo: 'pide', texto: 'Piden si AB existe y, si existe, de qué orden es.' },
        { tipo: 'regla', texto: 'Para multiplicar fila por columna, cada fila de A tiene que tener tantos números como cada columna de B.' },
        { tipo: 'datos', texto: `Una fila de A tiene ${n} números (sus columnas). Una columna de B tiene ${p} (sus filas).` },
        { tipo: 'cuentas', texto: existe ? `${n} = ${p}: AB existe. Sus filas son las ${m} de A, y sus columnas, las ${q} de B.` : `${n} ≠ ${p}: no se puede multiplicar fila por columna.` },
        { tipo: 'sentido', texto: existe ? `Los números de en medio se cancelan: (${m} × ${n})(${n} × ${q}) da ${m} × ${q}.` : 'Que AB no exista no dice nada de BA: hay que mirarla aparte.' },
      ],
      respuesta: [MR(c)],
      _minimo: 4,
      _v: { tipo: 'orden', m, n, p, q },
    };
  }
  function casoElementoProd(r) {
    const M1 = armar(3, 3, () => r.ent(-3, 5)), M2 = armar(3, 3, () => r.ent(-3, 5));
    const i = r.ent(1, 3), j = r.uno([1, 2, 3].filter(w => w !== i));
    const P = prod(M1, M2), v = P[i - 1][j - 1], ji = P[j - 1][i - 1], ee = M1[i - 1][j - 1] * M2[i - 1][j - 1];
    const ff = M1[i - 1].reduce((s, x, k) => s + x * M2[j - 1][k], 0);
    return {
      pregunta: ['Si ', A, tiene(M1, ' y ', ', y '), B, tiene(M2, `, ¿cuánto vale el elemento de AB en la fila ${i}, columna ${j}?`)],
      datos: [DD.producto],
      opciones: distintas([
        { id: 'c', texto: f(v), correcta: true },
        { id: 'ji', texto: f(ji), error: 'TAL-ELEMENTO-IJ', siFuera: `Bien fila por columna. Pero el lugar (${i}, ${j}) pide la fila ${i} de A y la columna ${j} de B; tomaste la fila ${j} y la columna ${i}, y eso da ${f(ji)}.` },
        { id: 'ee', texto: f(ee), error: 'MT1', siFuera: `Bien el lugar (${i}, ${j}). Pero no se multiplica ${el('a', i, j)} por ${el('b', i, j)}: se usan la fila y la columna enteras.` },
        { id: 'ff', texto: f(ff), error: 'MT14', siFuera: `Bien la fila ${i} de A. Pero va por la columna ${j} de B; multiplicaste por su fila ${j}, y eso da ${f(ff)}.` },
      ]),
      solucion: { texto: `Fila ${i} de A por columna ${j} de B:`, ecuacion: [`${fxc(M1[i - 1], col(M2, j - 1))} = ${f(v)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden un solo elemento de AB: el de la fila ${i} y la columna ${j}.` },
        { tipo: 'regla', texto: 'El elemento (i, j) de AB es la fila i de A por la columna j de B: primero con primero, segundo con segundo, tercero con tercero, y se suma.' },
        { tipo: 'datos', texto: `Fila ${i} de A: ${mt([M1[i - 1]])}. Columna ${j} de B, de arriba abajo: ${col(M2, j - 1).map(f).join(', ')}.` },
        { tipo: 'cuentas', texto: 'Se multiplican en orden y se suma:', ecuacion: [`${fxc(M1[i - 1], col(M2, j - 1))} = ${f(v)}`] },
        { tipo: 'sentido', texto: 'No hace falta calcular toda la matriz AB: cada elemento se calcula solo.' },
      ],
      dibujo: MAT([blq(M1, 'o', 'A', { resalta: [{ f: i - 1, color: 'o' }] }), '·', blq(M2, 'i', 'B', { resalta: [{ c: j - 1, color: 'i' }] })]),
      respuesta: [MR(f(v))],
      _v: { tipo: 'elementoProd', M1, M2, i, j },
    };
  }
  function casoCuadrado(r) {
    const M = armar(2, 2, () => r.noCero(-3, 4)), P = prod(M, M);
    return {
      pregunta: ['Si ', A, escrita(M, ', ¿cuánto es '), A, '²?'],
      datos: [DD.potencia, DD.producto],
      opciones: distintas([
        { id: 'c', texto: mt(P), correcta: true },
        { id: 'cuad', texto: mt(M.map(fila => fila.map(x => x * x))), error: 'TAL-CUADRA-ELEMENTOS', siFuera: 'Bien que A² es de 2 × 2. Pero A² es A·A, fila por columna; elevaste al cuadrado cada elemento.' },
        { id: 'doble', texto: mt(esc(2, M)), error: 'TAL-DOBLE', siFuera: 'Bien multiplicar A por algo. Pero A² es A por A, no 2 por A.' },
        { id: 'fila', texto: mt(prod(M, tr(M))), error: 'MT14', siFuera: 'Bien multiplicar y sumar. Pero cada fila va con una columna; multiplicaste fila por fila.' },
      ]),
      solucion: { texto: 'A² = A·A: cada elemento es una fila de A por una columna de A.', ecuacion: [`${fxc(M[0], col(M, 0))} = ${f(P[0][0])}`, SEP, `${fxc(M[0], col(M, 1))} = ${f(P[0][1])}`, SEP, `${fxc(M[1], col(M, 0))} = ${f(P[1][0])}`, SEP, `${fxc(M[1], col(M, 1))} = ${f(P[1][1])}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden A²: la matriz A multiplicada por sí misma.' },
        { tipo: 'regla', texto: 'A² = A·A. Cada elemento (i, j) es la fila i de A por la columna j de A.' },
        { tipo: 'cuentas', texto: 'La fila 1 de A por cada columna:', ecuacion: [`${fxc(M[0], col(M, 0))} = ${f(P[0][0])}`, SEP, `${fxc(M[0], col(M, 1))} = ${f(P[0][1])}`] },
        { tipo: 'cuentas', texto: 'La fila 2 de A por cada columna:', ecuacion: [`${fxc(M[1], col(M, 0))} = ${f(P[1][0])}`, SEP, `${fxc(M[1], col(M, 1))} = ${f(P[1][1])}`] },
        { tipo: 'sentido', texto: 'Elevar cada número al cuadrado da otra matriz: no es A².', ecuacion: ['A² = ', MR(mt(P))] },
      ],
      dibujo: MAT([blq(M, 'o', 'A'), '·', blq(M, 'o', 'A')]),
      respuesta: [A, '² = ', MR(mt(P))],
      _v: { tipo: 'cuadrado', M },
    };
  }
  function casoTrazaPot(r) {
    const M = armar(2, 2, () => r.noCero(-3, 4)), P = prod(M, M), t = traza(P), tA = traza(M), sq = M[0][0] ** 2 + M[1][1] ** 2;
    if (t === sq) return null;
    return {
      pregunta: ['Si ', A, escrita(M, ', ¿cuánto vale la traza de '), A, '²?'],
      datos: [DD.potencia, DD.producto, DD.traza],
      opciones: distintas([
        { id: 'c', texto: f(t), correcta: true },
        { id: 'tcuad', texto: f(tA * tA), error: 'TAL-TRAZA-CUADRADO', siFuera: `Bien tr(A) = ${f(tA)}. Pero tr(A²) no es tr(A)²: hay que calcular la diagonal de A·A.` },
        { id: 'cuad', texto: f(sq), error: 'TAL-CUADRA-ELEMENTOS', siFuera: `Bien sumar la diagonal. Pero la de A² no es la de A al cuadrado: elevaste ${pn(M[0][0])} y ${pn(M[1][1])}, que suman ${f(sq)}.` },
        { id: 'uno', texto: f(P[0][0]), error: 'TAL-PIDE-OTRA', siFuera: `Bien el elemento (1, 1) de A²: ${f(P[0][0])}. Pero la traza también suma el (2, 2).` },
      ]),
      solucion: { texto: 'Solo hace falta la diagonal de A·A:', ecuacion: [`${fxc(M[0], col(M, 0))} = ${f(P[0][0])}`, SEP, `${fxc(M[1], col(M, 1))} = ${f(P[1][1])}`, SEP, `tr(A²) = ${f(P[0][0])} + ${pn(P[1][1])} = ${f(t)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la traza de A²: la suma de la diagonal de A·A.' },
        { tipo: 'regla', texto: 'El elemento (1, 1) de A·A es la fila 1 por la columna 1; el (2, 2), la fila 2 por la columna 2.' },
        { tipo: 'cuentas', texto: 'Los dos elementos de la diagonal:', ecuacion: [`${fxc(M[0], col(M, 0))} = ${f(P[0][0])}`, SEP, `${fxc(M[1], col(M, 1))} = ${f(P[1][1])}`] },
        { tipo: 'cuentas', texto: 'Se suman.', ecuacion: [`tr(A²) = ${f(P[0][0])} + ${pn(P[1][1])} = ${f(t)}`] },
        { tipo: 'sentido', texto: `No es tr(A) al cuadrado: tr(A) = ${f(tA)} daría ${f(tA * tA)}.` },
      ],
      dibujo: MAT([blq(M, 'o', 'A', { resalta: [{ f: 0, c: 0 }, { f: 1, c: 1 }] })]),
      respuesta: ['tr(A²) = ', MR(f(t))],
      _v: { tipo: 'trazaPot', M },
    };
  }
  const TIPOS3 = [casoOrden, casoElementoProd, casoCuadrado, casoTrazaPot];

  // Ejemplos de la idea 3. Correctas de nivel 3 en las posiciones D, A, E, C, B.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: '¿Existe AB?',
      enunciado: [A, ' es de 2 × 3 y ', B, ' es de 3 × 4. ¿Existe AB? ¿De qué orden es?'], datos: [DD.existe],
      solucion: [{ texto: 'A tiene 3 columnas y B tiene 3 filas: coinciden. AB tiene las 2 filas de A y las 4 columnas de B.' }],
      respuesta: ['Sí: ', MR('2 × 4')] },
    { nivel: 1, titulo: 'Una fila por una columna',
      enunciado: ['¿Cuánto es [2, 3] · [4; 1]?'], datos: [DD.producto],
      solucion: [{ texto: 'Primero con primero y segundo con segundo, y se suma:', ecuacion: ['2·4 + 3·1 = 11'] }, { texto: 'Una fila por una columna da una matriz de 1 × 1.' }],
      respuesta: [MR('[11]')] },
    { nivel: 1, titulo: 'Un elemento de AB',
      enunciado: ['Si ', A, ' = [1, 2; 0, 3] y ', B, ' = [4, 1; 2, 5], ¿cuánto vale el elemento de la fila 1 y la columna 1 de AB?'], datos: [DD.producto],
      solucion: [{ texto: 'Fila 1 de A, [1, 2], por columna 1 de B, de arriba abajo 4 y 2:', ecuacion: ['1·4 + 2·2 = 8'] }],
      respuesta: [MR('8')] },
    { nivel: 1, titulo: 'Cuando no existe',
      enunciado: [A, ' y ', B, ' son de 3 × 2. ¿Existe AB?'], datos: [DD.existe],
      solucion: [{ texto: 'A tiene 2 columnas y B tiene 3 filas: no coinciden. Que tengan el mismo orden no basta.' }],
      respuesta: [MR('No')] },
    { nivel: 1, titulo: 'Columna por fila',
      enunciado: ['¿Cuánto es [2; 1] · [3, 4]?'], datos: [DD.existe, DD.producto],
      solucion: [{ texto: 'Una de 2 × 1 por una de 1 × 2 da una de 2 × 2. Cada fila tiene un solo número:', ecuacion: ['2·3 = 6', SEP, '2·4 = 8', SEP, '1·3 = 3', SEP, '1·4 = 4'] }],
      respuesta: [MR('[6, 8; 3, 4]')] },
    { nivel: 2, titulo: 'Un producto completo',
      enunciado: ['Si ', A, ' = [1, 2; 0, 3] y ', B, ' = [4, 1; 2, 5], ¿cuánto es AB?'], datos: [DD.producto],
      solucion: [{ texto: 'Cada fila de A por cada columna de B:', ecuacion: ['1·4 + 2·2 = 8', SEP, '1·1 + 2·5 = 11', SEP, '0·4 + 3·2 = 6', SEP, '0·1 + 3·5 = 15'] }],
      respuesta: ['AB = ', MR('[8, 11; 6, 15]')] },
    { nivel: 2, titulo: 'Otro pedido de pan',
      enunciado: ['El colegio Grau pide 5 bolsas de pan francés y 1 de yema; el Bolognesi, 2 y 4. La bolsa de francés cuesta S/ 6 y la de yema, S/ 8. ¿Cuánto paga cada colegio?'],
      datos: ['Pedido: [5, 1; 2, 4], una fila por colegio', 'Precios: [6; 8], en soles', DD.producto],
      figura: OBJ('pedido', { pedidos: [['Grau', 5, 1], ['Bolognesi', 2, 4]], precios: ['S/ 6', 'S/ 8'] }),
      solucion: [{ texto: 'Cada fila del pedido por la columna de precios:', ecuacion: ['5·6 + 1·8 = 38', SEP, '2·6 + 4·8 = 44'] }],
      respuesta: ['Grau: ', MR('S/ 38'), '; Bolognesi: ', MR('S/ 44')] },
    { nivel: 2, titulo: 'El cuadrado de A',
      enunciado: ['Si ', A, ' = [1, 2; 3, 0], ¿cuánto es ', A, '²?'], datos: [DD.potencia, DD.producto],
      solucion: [{ texto: 'A·A, fila por columna:', ecuacion: ['1·1 + 2·3 = 7', SEP, '1·2 + 2·0 = 2', SEP, '3·1 + 0·3 = 3', SEP, '3·2 + 0·0 = 6'] }],
      respuesta: [A, '² = ', MR('[7, 2; 3, 6]')] },
    { nivel: 2, titulo: 'Por la identidad',
      enunciado: ['Si ', A, ' = [5, −1; 2, 3], ¿cuánto es ', A, 'I?'], datos: [DD.identidad, DD.producto],
      solucion: [{ texto: 'Fila por columna, con I la matriz identidad [1, 0; 0, 1]:', ecuacion: ['5·1 + (−1)·0 = 5', SEP, '5·0 + (−1)·1 = −1', SEP, '2·1 + 3·0 = 2', SEP, '2·0 + 3·1 = 3'] },
        { texto: 'Multiplicar por I deja a A como estaba.' }],
      respuesta: [A, 'I = ', MR('[5, −1; 2, 3]')] },
    { nivel: 2, titulo: '¿AB es igual a BA?',
      enunciado: ['Si ', A, ' = [1, 1; 0, 1] y ', B, ' = [2, 0; 0, 3], ¿es AB igual a BA?'], datos: [DD.producto],
      solucion: [{ texto: 'Se calculan las dos:', ecuacion: ['AB = [2, 3; 0, 3]', SEP, 'BA = [2, 2; 0, 3]'] },
        { texto: 'Difieren en el elemento (1, 2): 1·0 + 1·3 = 3 contra 2·1 + 0·1 = 2.' }],
      respuesta: [MR('No')] },
    { nivel: 3, titulo: 'Un elemento de 3 × 3',
      enunciado: ['Si ', A, ' = [1, 0, 2; 3, −1, 4; 0, 5, 1] y ', B, ' = [2, 1, 0; 1, 3, −2; 4, 0, 1], ¿cuánto vale el elemento de la fila 2 y la columna 3 de AB?'],
      alternativas: ['15', '−8', '16', '6', '2'],
      datos: [DD.producto],
      solucion: [
        { texto: 'Fila 2 de A, [3, −1, 4], por la columna 3 de B, de arriba abajo 0, −2 y 1:', ecuacion: ['3·0 + (−1)·(−2) + 4·1 = 0 + 2 + 4 = 6'] },
        { texto: '15 es el lugar (3, 2). −8 multiplica solo a₂₃·b₂₃. 16 usa la fila 3 de B. 2 toma (−1)·(−2) como −2.' },
      ],
      respuesta: [MR('6')] },
    { nivel: 3, titulo: 'Tres matrices en fila',
      enunciado: [A, ' es de 2 × 3, ', B, ' es de 3 × 1 y C es de 1 × 4. ¿De qué orden es (AB)C?'],
      alternativas: ['2 × 4', '3 × 1', '4 × 2', 'No existe', '2 × 1'],
      datos: [DD.existe],
      solucion: [
        { texto: 'AB existe: 3 = 3, y es de 2 × 1. Después (AB)C existe: 1 = 1, y es de 2 × 4.' },
        { texto: '3 × 1 toma los números de en medio. 4 × 2 escribe el orden al revés. «No existe» compara A con C. 2 × 1 se queda en AB.' },
      ],
      respuesta: [MR('2 × 4')] },
    { nivel: 3, titulo: 'La traza de A²',
      enunciado: ['Si ', A, ' = [2, −1; 3, 1], ¿cuánto vale la traza de ', A, '²?'],
      alternativas: ['5', '9', '1', '−2', '−1'],
      datos: [DD.potencia, DD.producto, DD.traza],
      solucion: [
        { texto: 'Solo hace falta la diagonal de A·A:', ecuacion: ['2·2 + (−1)·3 = 1', SEP, '3·(−1) + 1·1 = −2', SEP, '1 + (−2) = −1'] },
        { texto: '5 eleva la diagonal de A: 4 + 1. 9 es tr(A)², con tr(A) = 3. 1 y −2 son solo un elemento de la diagonal.' },
      ],
      respuesta: ['tr(A²) = ', MR('−1')] },
    { nivel: 3, titulo: 'Una potencia',
      enunciado: ['Si ', A, ' = [1, 2; 0, 1], ¿cuánto vale el elemento de la fila 1 y la columna 2 de ', A, '³?'],
      alternativas: ['8', '4', '6', '2', '1'],
      datos: ['A³ = A·A·A', DD.producto],
      solucion: [
        { texto: 'Primero A² = A·A, fila por columna:', ecuacion: ['1·1 + 2·0 = 1', SEP, '1·2 + 2·1 = 4', SEP, '0·1 + 1·0 = 0', SEP, '0·2 + 1·1 = 1', SEP, 'A² = [1, 4; 0, 1]'] },
        { texto: 'A³ = A²·A. Su elemento (1, 2) es la fila 1 de A², [1, 4], por la columna 2 de A, 2 y 1:', ecuacion: ['1·2 + 4·1 = 6'] },
        { texto: '8 eleva el 2 al cubo. 4 se queda en A². 2 es el de A. 1 es de la diagonal.' },
      ],
      respuesta: [MR('6')] },
    { nivel: 3, titulo: 'Una letra en un producto',
      enunciado: ['Si [1, k; 2, 3] · [2; 1] = [5; 7], ¿cuánto vale k?'],
      alternativas: ['5', '3', '7', '2', '3/2'],
      datos: [DD.producto, 'k es un número'],
      solucion: [
        { texto: 'La fila 1 por la columna da el 5:', ecuacion: ['1·2 + k·1 = 5', SEP, 'k = 3'] },
        { texto: 'La fila 2 lo confirma:', ecuacion: ['2·2 + 3·1 = 7'] },
        { texto: '5 olvida el 1·2. 7 pasa el 2 sumando. 2 cruza los números: 1·1 + k·2 = 5. 3/2 multiplica k por 2.' },
      ],
      respuesta: ['k = ', MR('3')] },
  ];

  // «En el mundo» de la idea 3. Wassily Leontief recibió el Premio Nobel de Economía de 1973 por el método de
  // insumo-producto (Nobel Prize Outreach, «Wassily Leontief – Facts»). El INEI publica la Tabla Insumo Producto del Perú
  // (año base 2007). La pregunta: una fila por una columna, 0,2·20 + 0,4·5 = 6.
  const MUNDO_3 = {
    hecho: 'Leontief ganó un Nobel con tablas que se multiplican',
    parrafos: [
      'En 1973, Wassily Leontief ganó el Premio Nobel de Economía por sus tablas de insumo y producto. Cada fila de una de esas tablas dice cuánto le vende una rama de la economía, como la agricultura o la industria, a cada una de las demás.',
      'Para saber cuánto debe producir cada rama, esas tablas se multiplican fila por columna con lo que se va a producir. En el Perú, el INEI publica la tabla de insumo y producto de nuestra economía.',
    ],
    pregunta: {
      texto: 'Por cada sol que produce, la agricultura compra 0,2 soles a la industria, y la industria se compra 0,4 a sí misma. Si la agricultura produce 20 soles y la industria 5, ¿cuánto le compran a la industria?',
      opciones: [
        { id: 'c', texto: '6 soles', correcta: true },
        { id: 'suma', texto: '0,6 soles', error: 'TAL-SUMA-COEF', siFuera: 'Bien juntar lo que compran las dos ramas. Pero 0,2 y 0,4 son por cada sol: se multiplican por lo que produce cada una.' },
        { id: 'cruz', texto: '9 soles', error: 'TAL-CRUZADO', siFuera: 'Bien multiplicar y sumar. Pero cada número va con su rama: 0,2 con los 20 de la agricultura y 0,4 con los 5 de la industria.' },
      ],
      porque: 'Es una fila por una columna: 0,2·20 + 0,4·5 = 4 + 2 = 6 soles.',
    },
    fuente: 'Nobel Prize Outreach, «Wassily Leontief – Facts» (Premio de Economía 1973); INEI, Perú: Tabla Insumo Producto.',
    voz: 'Esto pasa de verdad: la economía se multiplica fila por columna.',
  };

  // El juego: los órdenes de A y B; la pieza dibuja A, B y AB (si existe) con la fila 1 y la columna 1 marcadas.
  const puntos = (m, n) => armar(m, n, () => '•');
  const vistaOrden = v => {
    const existe = v.n === v.p;
    return MAT([blq(puntos(v.m, v.n), 'o', 'A', { resalta: existe ? [{ f: 0, color: 'o' }] : [] }), '·', blq(puntos(v.p, v.q), 'i', 'B', { resalta: existe ? [{ c: 0, color: 'i' }] : [] }),
      ...(existe ? ['=', blq(armar(v.m, v.q, (i, j) => (i === 1 && j === 1 ? '?' : '•')), 'f', 'AB', { resalta: [{ f: 0, c: 0 }] })] : [])],
    { pie: existe ? `AB es de ${v.m} × ${v.q}` : `AB no existe: ${cuenta(v.n, 'columna', 'columnas')} y ${cuenta(v.p, 'fila', 'filas')}` }).datos;
  };
  const filaPorColumna = {
    id: 'fila-por-columna',
    titulo: 'Fila por columna',
    pregunta: '¿Cómo se multiplican dos matrices, y da lo mismo el orden?',
    temas: ['Operaciones con matrices'],
    pieza: 'alg-matriz',
    aprendizaje: 'AB existe si A tiene tantas columnas como filas tiene B. Su elemento (i, j) es fila i de A por columna j de B.',
    actividad: 'Cambiar los tamaños de dos matrices y ver cuándo se pueden multiplicar.',
    // Lee: el pedido de pan y la cuenta fila por columna; no dice qué pasa con BA (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El pedido de pan', texto: 'Dos colegios de Puno piden pan para el desayuno. El colegio San Juan pide 4 bolsas de pan francés y 2 de pan de yema; el Santa Rosa, 3 y 5. La panadería cobra S/ 6 la bolsa de francés y S/ 8 la de yema.',
          pieza: 'alg-matriz', dibujo: OBJ('pedido', { pedidos: [['San Juan', 4, 2], ['Santa Rosa', 3, 5]], precios: ['S/ 6', 'S/ 8'] }) },
        { titulo: 'Cuánto paga un colegio', texto: 'Para el colegio San Juan, cada cantidad se multiplica por su precio, y se suma: el primero con el primero y el segundo con el segundo. Es su fila del pedido por la columna de precios.',
          ecuacion: ['4·6 + 2·8 = 40'] },
        { titulo: 'Dos matrices', texto: ['El pedido es la matriz ', A, ', de 2 × 2, y los precios, la columna ', B, ', de 2 × 1. Lo que paga cada colegio se escribe AB, el producto de A por B, y se lee «A por B».'],
          ecuacion: [A, ' = [4, 2; 3, 5]', SEP, B, ' = [6; 8]'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántas filas y columnas tienen A y B. Mira cuándo una fila de A y una columna de B tienen tantos números como para multiplicarse, y de qué orden sale AB.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Cambia los tamaños de A y de B. Para multiplicar, la fila marcada de A recorre a la vez la columna marcada de B.',
      mision: {
        texto: 'Haz que AB exista y sea de 2 × 1, como la cuenta de los colegios.',
        logrado: v => v.n === v.p && v.m === 2 && v.q === 1,
        bien: 'Listo: dos filas en A, una columna en B, y en medio el mismo número.',
      },
      voz: 'Compara las columnas de A con las filas de B.',
      leyenda: [{ s: A, t: 'la primera matriz' }, { s: B, t: 'la segunda matriz' }, { s: MR('AB'), t: 'su producto, si existe' }],
      controles: [
        { id: 'm', etiqueta: 'filas de A', min: 1, max: 3, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
        { id: 'n', etiqueta: 'columnas de A', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
        { id: 'p', etiqueta: 'filas de B', min: 1, max: 3, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
        { id: 'q', etiqueta: 'columnas de B', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: vistaOrden(v), estado: {} }),
      lectura: v => [v.n === v.p ? `AB existe: es de ${v.m} × ${v.q}` : `AB no existe: ${v.n} ≠ ${v.p}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'Con A = [1, 2; 3, 4] y B = [0, 1; 1, 0], fila por columna da AB = [2, 1; 4, 3]. Si se cambia el orden, ¿cuánto vale BA?',
      datos: [DD.producto],
      voz: '¿De quién son ahora las filas?',
      opciones: [
        { id: 'c', texto: '[3, 4; 1, 2]', correcta: true },
        { id: 'igual', texto: '[2, 1; 4, 3]', error: 'MT2', siFuera: 'Bien usar fila por columna. Pero en BA las filas son las de B: la fila 1 de B, [0, 1], va por la columna 1 de A.' },
        { id: 'elem', texto: '[0, 2; 3, 0]', error: 'MT1', siFuera: 'Bien que salga de 2 × 2. Pero no se multiplica lugar por lugar: cada elemento usa una fila entera y una columna entera.' },
        { id: 'tr', texto: '[2, 4; 1, 3]', error: 'TAL-AB-REVES', siFuera: 'Bien sospechar que el orden cambia algo. Pero BA no es AB transpuesta: su fila 1 es la fila 1 de B por cada columna de A.' },
      ],
      dibujo: MAT([blq([[0, 1], [1, 0]], 'i', 'B'), '·', blq([[1, 2], [3, 4]], 'o', 'A'), '=', blq(huecos(2, 2), 'f', 'BA')]),
      revelar: MAT([blq([[0, 1], [1, 0]], 'i', 'B'), '·', blq([[1, 2], [3, 4]], 'o', 'A'), '=', blq([[3, 4], [1, 2]], 'f', 'BA')]),
      coincide: 'Coincide: BA = [3, 4; 1, 2], que no es AB. Con B a la izquierda, las filas de A cambian de lugar.',
      noCoincide: 'Revisemos: en BA, la fila 1 de B, [0, 1], por las columnas de A da 3 y 4. BA = [3, 4; 1, 2], distinta de AB.',
    },
    mira: {
      haz: ['Fila 1 por columna 1', 'Fila 1 por columna 2', 'Haz la fila 2', 'Compara AB con BA'],
      pieza: 'alg-matriz',
      datos: MAT([blq([[0, 1], [1, 0]], 'i', 'B'), '·', blq([[1, 2], [3, 4]], 'o', 'A'), '=',
        blq([[{ t: '3', desde: 2 }, { t: '4', desde: 3 }], [{ t: '1', desde: 4 }, { t: '2', desde: 4 }]], 'f', 'BA')]).datos,
      voz: 'Fila de B, columna de A.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En BA, B va primero: las filas son de B y las columnas, de A.' },
        { estado: { corte: 2 }, texto: 'Fila 1 de B, [0, 1], por la columna 1 de A, de arriba abajo 1 y 3:', ecuacion: ['0·1 + 1·3 = 3'] },
        { estado: { corte: 3 }, texto: 'Fila 1 de B por la columna 2 de A, 2 y 4:', ecuacion: ['0·2 + 1·4 = 4'] },
        { estado: { corte: 4 }, texto: 'La fila 2 de B, [1, 0], toma la fila 1 de A entera:', ecuacion: ['1·1 + 0·3 = 1', SEP, '1·2 + 0·4 = 2'] },
        { estado: { corte: 4, final: true }, texto: 'B a la izquierda cambia de lugar las filas de A; a la derecha cambiaba sus columnas. Por eso AB y BA son distintas.', ecuacion: ['AB = [2, 1; 4, 3]', SEP, 'BA = [3, 4; 1, 2]'] },
      ],
    },
    regla: {
      texto: 'AB existe si A tiene tantas columnas como filas tiene B: una de m × n por una de n × p da una de m × p. Su elemento (i, j) es la fila i de A por la columna j de B: se multiplican en orden y se suman. En general, AB y BA son distintas.',
      // Con el pedido de pan de Lee, los mismos números del dibujo (lección 7).
      ecuacion: [A, ' = [4, 2; 3, 5]', SEP, B, ' = [6; 8]', SEP, '4·6 + 2·8 = 40', SEP, '3·6 + 5·8 = 58', SEP, 'AB = [40; 58]'],
      condicion: 'A tiene tantas columnas como filas tiene B; el orden importa: BA puede ser otra matriz o no existir.',
      voz: 'Fila por columna, y el orden importa.',
      dibujo: MAT([blq([[4, 2], [3, 5]], 'o', 'A'), '·', blq([[6], [8]], 'i', 'B'), '=', blq([[40], [58]], 'f', 'AB')]),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'alg-matriz', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'alg-matriz', voz: 'Fila de la primera, columna de la segunda.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: el determinante es un área (la reja plegable) ----------
  // Objeto: la reja plegable de una tienda, con rombos que se aplastan (Lee). Cambia: las puntas de las dos columnas. ·
  // Permanece: el origen. · Progresa: det A y el paralelogramo. · Se reserva: cuántos cuadraditos tiene el paralelogramo
  // de (4; 1) y (2; 3) (la predicción: 10, que es det). · Debe verse: columnas alineadas, área 0.
  // Errores: TAL-DET-DIAG (solo ad) · MT5 (ad + bc) · TAL-AREA-CAJA (el rectángulo que lo encierra) · MT18 (bc − ad) ·
  // MT19 (por filas) · MT6 (suma las seis diagonales de Sarrus) · MT28 (suben menos bajan) · MT27 (solo la diagonal
  // principal) · MT4 (det(kA) = k·det A) · MT24 (k elevado al número de elementos) · TAL-K-CUADRADO (k² en 3 × 3) ·
  // TAL-SIGNO (cambia el signo al despejar). Hipótesis, salvo MT4 (parcial: Aygör y Özdağ 2012).
  const EJE4 = { x: { min: -2, max: 10, paso: 1, cada: 2, nombre: 'x', decimales: 0 }, y: { min: -2, max: 6, paso: 1, nombre: 'y', decimales: 0 } };
  const para = (a, b, c, d, o = {}) => {
    const D = a * d - b * c;
    return Object.assign({}, EJE4, {
      areas: [{ puntos: [[0, 0], [a, c], [a + b, c + d], [b, d]], color: 'f', cerrada: true, rotulo: o.rotulo }],
      curvas: [...(o.caja ? [{ puntos: [[0, 0], [a + b, 0], [a + b, c + d], [0, c + d], [0, 0]], color: null, discontinua: true }] : []),
        { puntos: [[0, 0], [a, c]], color: 'o', rotulo: 'col 1', ...(o.rotulo ? { en: [a + 0.4, c - 0.6] } : {}) }, { puntos: [[0, 0], [b, d]], color: 'i', rotulo: 'col 2' }],
      puntos: [{ x: a, y: c, color: 'o' }, { x: b, y: d, color: 'i' }],
      alt: `Paralelogramo de las columnas (${f(a)}; ${f(c)}) y (${f(b)}; ${f(d)})${o.rotulo ? `; ${o.rotulo}` : ''}`,
    });
  };
  const PARA = (a, b, c, d, o) => ({ pieza: 'ejes', datos: para(a, b, c, d, o), estado: {} });
  // Gesto directo (docs/teoria.md §4b): la punta de una columna se arrastra y mueve sus dos elementos.
  const EJES = () => Kit.piezas.ejes;
  const inversaLin = (escala, a, b) => px => a + (px - escala(a)) * (b - a) / (escala(b) - escala(a));
  const manijaColumna = (ej, id, etiqueta, color, kx, ky) => ({ id, etiqueta, color,
    donde: v => { const g = EJES().geometria(ej); return { x: g.X(v[kx]), y: g.Y(v[ky]) }; },
    mover: pt => { const g = EJES().geometria(ej); return { [kx]: inversaLin(g.X, ej.x.min, ej.x.max)(pt.x), [ky]: inversaLin(g.Y, ej.y.min, ej.y.max)(pt.y) }; } });
  const aspa = ([[a, b], [c, d]]) => `${pn(a)}·${pn(d)} − ${pn(b)}·${pn(c)}`;
  const bajan = M => [M[0][0] * M[1][1] * M[2][2], M[0][1] * M[1][2] * M[2][0], M[0][2] * M[1][0] * M[2][1]];
  const suben = M => [M[0][2] * M[1][1] * M[2][0], M[0][0] * M[1][2] * M[2][1], M[0][1] * M[1][0] * M[2][2]];
  const sumaPn = l => l.map((x, k) => (k ? (x < 0 ? ` − ${f(-x)}` : ` + ${f(x)}`) : f(x))).join('');
  function casoDet2(r) {
    const M = armar(2, 2, () => r.ent(-4, 7)), D = det2(M), [[a, b], [c, d]] = M;
    return {
      pregunta: larga(M) ? ['¿Cuánto vale det ', A, ` si sus filas son ${filas(M)}?`] : ['¿Cuánto vale det ', A, ' si ', A, ` = ${mt(M)}?`],
      datos: [DD.det2],
      opciones: distintas([
        { id: 'c', texto: f(D), correcta: true },
        { id: 'suma', texto: f(a * d + b * c), error: 'MT5', siFuera: `Bien los dos productos en aspa, ${f(a * d)} y ${f(b * c)}. Pero se restan; sumados dan ${f(a * d + b * c)}.` },
        { id: 'reves', texto: f(-D), error: 'MT18', siFuera: `Bien el aspa. Pero primero va ad = ${f(a * d)} y se le resta bc = ${f(b * c)}; al revés sale ${f(-D)}.` },
        { id: 'filas', texto: f(a * b - c * d), error: 'MT19', siFuera: `Bien restar dos productos. Pero son en aspa, no por filas: ${pn(a)}·${pn(b)} − ${pn(c)}·${pn(d)} da ${f(a * b - c * d)}.` },
      ]),
      solucion: { texto: 'La diagonal que baja menos la que sube:', ecuacion: [`det A = ${aspa(M)} = ${f(D)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden det A: un número que sale de los cuatro elementos.' },
        { tipo: 'datos', texto: `a = ${f(a)}, b = ${f(b)}, c = ${f(c)} y d = ${f(d)}, leídos por filas.` },
        { tipo: 'regla', texto: 'det [a, b; c, d] = ad − bc: el producto de la diagonal que baja menos el de la que sube.' },
        { tipo: 'cuentas', texto: 'Se multiplica en aspa y se resta, con cuidado con los signos.', ecuacion: [`det A = ${aspa(M)} = ${f(D)}`] },
        { tipo: 'sentido', texto: D === 0 ? 'Vale 0: las columnas de A están alineadas.' : `Su paralelogramo tiene ${f(Math.abs(D))} de área${D < 0 ? ', con el signo cambiado' : ''}.` },
      ],
      dibujo: MAT([blq(M, 'o', 'A', { resalta: [{ f: 0, c: 0 }, { f: 1, c: 1 }] })]),
      respuesta: ['det A = ', MR(f(D))],
      _v: { tipo: 'det2', M },
    };
  }
  function casoSarrus(r) {
    const M = armar(3, 3, () => r.ent(-2, 4)), D = det3(M), b0 = bajan(M), s0 = suben(M);
    const sb = b0.reduce((s, x) => s + x, 0), ss = s0.reduce((s, x) => s + x, 0);
    return {
      pregunta: larga(M) ? ['¿Cuánto vale det ', A, ` si sus filas son ${filas(M)}?`] : ['¿Cuánto vale det ', A, ' si ', A, ` = ${mt(M)}?`],
      datos: [DD.sarrus],
      opciones: distintas([
        { id: 'c', texto: f(D), correcta: true },
        { id: 'suma', texto: f(sb + ss), error: 'MT6', siFuera: `Bien los seis productos. Pero los tres que suben se restan: sumados a los que bajan dan ${f(sb + ss)}.` },
        { id: 'reves', texto: f(-D), error: 'MT28', siFuera: `Bien las dos sumas, ${f(sb)} y ${f(ss)}. Pero se restan en el otro orden: las que bajan menos las que suben.` },
        { id: 'diag', texto: f(b0[0]), error: 'MT27', siFuera: `Bien empezar por la diagonal principal. Pero Sarrus usa seis productos, no uno: ese solo da ${f(b0[0])}.` },
      ]),
      solucion: { texto: 'Sarrus: los productos que bajan menos los que suben.', ecuacion: [`bajan: ${sumaPn(b0)} = ${f(sb)}`, SEP, `suben: ${sumaPn(s0)} = ${f(ss)}`, SEP, `det A = ${f(sb)} − ${pn(ss)} = ${f(D)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el determinante de una matriz de 3 × 3.' },
        { tipo: 'regla', texto: 'Regla de Sarrus: se suman los tres productos de las diagonales que bajan hacia la derecha y se restan los tres de las que suben.' },
        { tipo: 'cuentas', texto: 'Las que bajan: a₁₁a₂₂a₃₃, a₁₂a₂₃a₃₁ y a₁₃a₂₁a₃₂.', ecuacion: [`${sumaPn(b0)} = ${f(sb)}`] },
        { tipo: 'cuentas', texto: 'Las que suben: a₁₃a₂₂a₃₁, a₁₁a₂₃a₃₂ y a₁₂a₂₁a₃₃.', ecuacion: [`${sumaPn(s0)} = ${f(ss)}`] },
        { tipo: 'sentido', texto: 'Se restan, en ese orden.', ecuacion: [`det A = ${f(sb)} − ${pn(ss)} = ${f(D)}`] },
      ],
      dibujo: MAT([blq(M, 'o', 'A')]),
      respuesta: ['det A = ', MR(f(D))],
      _v: { tipo: 'sarrus', M },
    };
  }
  function casoDetK(r) {
    const n = r.ent(2, 3), k = r.uno([2, 3, -2]), d0 = r.uno([-3, -2, 2, 3, 4, 5]), bien = k ** n * d0;
    const alt = n === 3 ? k * k * d0 : k ** 3 * d0;
    return {
      pregunta: [A, ` es de ${n} × ${n} y det `, A, ` = ${f(d0)}. ¿Cuánto vale det(${f(k)}`, A, ')?'],
      datos: [DD.detk],
      opciones: distintas([
        { id: 'c', texto: f(bien), correcta: true },
        { id: 'lineal', texto: f(k * d0), error: 'MT4', siFuera: `Bien que el ${f(k)} multiplica al determinante. Pero sale una vez por cada fila: ${n} veces, no una.` },
        { id: 'todos', texto: f(k ** (n * n) * d0), error: 'MT24', siFuera: `Bien elevar el ${f(k)}. Pero a ${n}, el número de filas, no a ${n * n}, el de elementos.` },
        { id: 'otra', texto: f(alt), error: 'TAL-K-CUADRADO', siFuera: `Bien elevar el ${f(k)}. Pero A es de ${n} × ${n}: el exponente es ${n}.` },
      ]),
      solucion: { texto: `kA multiplica por k cada una de las ${n} filas: el determinante sale multiplicado ${n} veces.`, ecuacion: [`det(${f(k)}A) = ${pn(k)}${n === 2 ? '²' : '³'}·${pn(d0)} = ${f(bien)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden det(${f(k)}A), sabiendo det A.` },
        { tipo: 'regla', texto: `Si A es de n × n, det(kA) = kⁿ · det A: aquí n = ${n}.` },
        { tipo: 'cuentas', texto: `Se eleva ${f(k)} a ${n} y se multiplica:`, ecuacion: [`det(${f(k)}A) = ${pn(k)}${n === 2 ? '²' : '³'}·${pn(d0)} = ${f(bien)}`] },
        { tipo: 'sentido', texto: `Cada fila sale con un factor ${f(k)}, y son ${n} filas.` },
      ],
      respuesta: [`det(${f(k)}A) = `, MR(f(bien))],
      _v: { tipo: 'detK', n, k, d0 },
    };
  }
  function casoParametro(r) {
    const p = r.ent(-3, 4), q = r.noCero(-4, 5), s = r.uno([1, 2, 3]), w = r.noCero(-4, 5);
    if ((q * w) % s !== 0) return null;
    const k0 = (q * w) / s - p, kSuma = -(q * w) / s - p, kFilas = Q(w * s - p * q, q);
    if (k0 === 0 || k0 === kSuma) return null;
    // [k + p, q; w, s]: det = s(k + p) − q·w; por filas: (k + p)·q − w·s = 0 → k = (ws − pq)/q.
    const MT = [[`k ${p < 0 ? '−' : '+'} ${f(Math.abs(p))}`.replace(' + 0', '').replace(' − 0', ''), q], [w, s]];
    return {
      pregunta: [`¿Para qué valor de k la matriz ${mt(MT)} tiene determinante 0?`],
      datos: [DD.det2, 'k es un número'],
      opciones: distintas([
        { id: 'c', texto: f(k0), correcta: true },
        { id: 'suma', texto: f(kSuma), error: 'MT5', siFuera: `Bien igualar a 0. Pero los productos del aspa se restan: ${s === 1 ? '' : `${f(s)}·`}(k${p ? (p < 0 ? ` − ${f(-p)}` : ` + ${f(p)}`) : ''}) − ${pn(q)}·${pn(w)}.` },
        { id: 'filas', texto: fr(kFilas), error: 'MT19', siFuera: 'Bien buscar dónde se anula. Pero el aspa cruza: la diagonal que baja menos la que sube, no fila por fila.' },
        { id: 'signo', texto: f(-k0), error: 'TAL-SIGNO', siFuera: `Bien la ecuación del aspa. Pero al despejar k, el ${f(p)} pasa con su signo cambiado.` },
      ]),
      solucion: { texto: 'El determinante es el aspa; se iguala a 0 y se despeja k.', ecuacion: [`${s === 1 ? '' : `${f(s)}·`}(k${p ? (p < 0 ? ` − ${f(-p)}` : ` + ${f(p)}`) : ''}) − ${pn(q)}·${pn(w)} = 0`, SEP, `k = ${f(k0)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el valor de k que deja el determinante en 0.' },
        { tipo: 'regla', texto: 'det [a, b; c, d] = ad − bc, con a = k' + (p ? (p < 0 ? ` − ${f(-p)}` : ` + ${f(p)}`) : '') + '.' },
        { tipo: 'cuentas', texto: 'Se iguala a 0:', ecuacion: [`${s === 1 ? '' : `${f(s)}·`}(k${p ? (p < 0 ? ` − ${f(-p)}` : ` + ${f(p)}`) : ''}) − ${pn(q)}·${pn(w)} = 0`] },
        { tipo: 'cuentas', texto: 'Se despeja k:', ecuacion: [`k${p ? (p < 0 ? ` − ${f(-p)}` : ` + ${f(p)}`) : ''} = ${f((q * w) / s)}`, SEP, `k = ${f(k0)}`] },
        { tipo: 'sentido', texto: 'Con ese k, las dos columnas quedan alineadas: el paralelogramo se aplasta.' },
      ],
      dibujo: MAT([blq(MT, 'o', 'A')]),
      respuesta: ['k = ', MR(f(k0))],
      _v: { tipo: 'parametro', p, q, w, s },
    };
  }
  const TIPOS4 = [casoDet2, casoSarrus, casoDetK, casoParametro];

  // Ejemplos de la idea 4. Correctas de nivel 3 en las posiciones E, B, C, D, A.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Un determinante de 2 × 2',
      enunciado: ['¿Cuánto vale det [5, 2; 3, 4]?'], datos: [DD.det2],
      solucion: [{ texto: 'La diagonal que baja menos la que sube:', ecuacion: ['5·4 − 2·3 = 20 − 6 = 14'] }],
      respuesta: [MR('14')] },
    { nivel: 1, titulo: 'Con un negativo',
      enunciado: ['¿Cuánto vale det [−2, 3; 1, 4]?'], datos: [DD.det2],
      solucion: [{ texto: 'Se cuida el signo de a = −2:', ecuacion: ['(−2)·4 − 3·1 = −8 − 3 = −11'] }],
      respuesta: [MR('−11')] },
    { nivel: 1, titulo: 'Un área',
      enunciado: ['¿Cuál es el área del paralelogramo de las columnas (3; 0) y (1; 2)?'], datos: [DD.det2, 'El área es el valor del determinante, sin el signo'],
      figura: PARA(3, 1, 0, 2),
      solucion: [{ texto: 'Las columnas forman la matriz [3, 1; 0, 2]:', ecuacion: ['3·2 − 1·0 = 6'] }],
      respuesta: [MR('6')] },
    { nivel: 1, titulo: 'Columnas alineadas',
      enunciado: ['¿Cuánto vale det [2, 6; 1, 3]?'], datos: [DD.det2],
      solucion: [{ texto: 'El aspa:', ecuacion: ['2·3 − 6·1 = 0'] }, { texto: 'La columna (6; 3) es el triple de (2; 1): están alineadas.' }],
      respuesta: [MR('0')] },
    { nivel: 1, titulo: 'Un cero debajo',
      enunciado: ['¿Cuánto vale det [4, 7; 0, 3]?'], datos: [DD.det2],
      solucion: [{ texto: 'Con c = 0, el producto que sube vale 0:', ecuacion: ['4·3 − 7·0 = 12'] }],
      respuesta: [MR('12')] },
    { nivel: 2, titulo: 'Sarrus',
      enunciado: ['¿Cuánto vale det [1, 2, 3; 0, 1, 4; 5, 6, 0]?'], datos: [DD.sarrus],
      solucion: [{ texto: 'Las diagonales que bajan y las que suben:', ecuacion: ['bajan: 1·1·0 + 2·4·5 + 3·0·6 = 40', SEP, 'suben: 3·1·5 + 1·4·6 + 2·0·0 = 39'] },
        { texto: 'Se restan:', ecuacion: ['40 − 39 = 1'] }],
      respuesta: [MR('1')] },
    { nivel: 2, titulo: 'Una triangular de 3 × 3',
      enunciado: ['¿Cuánto vale det [2, 5, 1; 0, 3, 7; 0, 0, 4]?'], datos: [DD.sarrus],
      solucion: [{ texto: 'Todas las diagonales, menos la principal, tocan un 0:', ecuacion: ['bajan: 2·3·4 + 5·7·0 + 1·0·0 = 24', SEP, 'suben: 1·3·0 + 2·7·0 + 5·0·4 = 0', SEP, '24 − 0 = 24'] }],
      respuesta: [MR('24')] },
    { nivel: 2, titulo: 'El doble de A',
      enunciado: [A, ' es de 2 × 2 y det ', A, ' = 5. ¿Cuánto vale det(2', A, ')?'], datos: [DD.detk],
      solucion: [{ texto: 'Las dos filas se duplican: el 2 sale dos veces.', ecuacion: ['det(2A) = 2²·5 = 20'] }],
      respuesta: [MR('20')] },
    { nivel: 2, titulo: 'Filas cambiadas',
      enunciado: ['Si det [1, 3; 2, 7] = 1, ¿cuánto vale det [2, 7; 1, 3]?'], datos: [DD.intercambio],
      solucion: [{ texto: 'Son las mismas filas, intercambiadas: el signo cambia.', ecuacion: ['2·3 − 7·1 = −1'] }],
      respuesta: [MR('−1')] },
    { nivel: 2, titulo: 'Un triángulo',
      enunciado: ['Un triángulo tiene vértices (0; 0), (6; 1) y (2; 4). ¿Cuál es su área?'], datos: [DD.det2, 'El triángulo es la mitad del paralelogramo de las columnas (6; 1) y (2; 4)'],
      figura: PARA(6, 2, 1, 4),
      solucion: [{ texto: 'El paralelogramo:', ecuacion: ['6·4 − 2·1 = 22'] }, { texto: 'El triángulo es la mitad:', ecuacion: ['22/2 = 11'] }],
      respuesta: [MR('11')] },
    { nivel: 3, titulo: 'det(3A) en 3 × 3',
      enunciado: [A, ' es de 3 × 3 y det ', A, ' = 2. ¿Cuánto vale det(3', A, ')?'],
      alternativas: ['6', '18', '39 366', '8', '54'],
      datos: [DD.detk],
      solucion: [
        { texto: 'Las tres filas se multiplican por 3:', ecuacion: ['det(3A) = 3³·2 = 27·2 = 54'] },
        { texto: '6 multiplica por 3 una sola vez. 18 usa 3², como si fuera de 2 × 2. 39 366 eleva 3 a 9, el número de elementos. 8 eleva el 2 al cubo.' },
      ],
      respuesta: [MR('54')] },
    { nivel: 3, titulo: 'Dos valores de k',
      enunciado: ['¿Cuánto suman los valores de k que hacen det [k, 2; 3, k − 1] = 0?'],
      alternativas: ['−1', '1', '5', '−6', '3'],
      datos: [DD.det2, 'Si un producto vale 0, alguno de sus factores vale 0'],
      solucion: [
        { texto: 'El aspa, igualada a 0:', ecuacion: ['k(k − 1) − 2·3 = 0', SEP, 'k² − k − 6 = 0', SEP, '(k − 3)(k + 2) = 0'] },
        { texto: 'k = 3 o k = −2:', ecuacion: ['3 + (−2) = 1'] },
        { texto: '−1 cambia el signo de la suma. 5 suma 3 y 2 sin el signo. −6 es el producto. 3 es solo uno de los valores.' },
      ],
      respuesta: [MR('1')] },
    { nivel: 3, titulo: 'Propiedades juntas',
      enunciado: [A, ' y ', B, ' son de 2 × 2, det ', A, ' = 3 y det ', B, ' = −2. ¿Cuánto vale det(2', A, 'ᵀ', B, ')?'],
      alternativas: ['−12', '24', '−24', '4', '−48'],
      datos: [DD.detk, DD.detAB],
      solucion: [
        { texto: 'Se reparte el determinante:', ecuacion: ['det(2AᵀB) = 2²·det Aᵀ·det B', SEP, '4·3·(−2) = −24'] },
        { texto: '−12 olvida el cuadrado del 2. 24 cree que transponer cambia el signo. 4 suma det A + det B. −48 usa 2³.' },
      ],
      respuesta: [MR('−24')] },
    { nivel: 3, titulo: 'Sarrus con una letra',
      enunciado: ['Si det [x, 1, 0; 2, x, 1; 0, 1, 1] = 4, ¿cuál es el mayor valor posible de x?'],
      alternativas: ['2', '−2', '1', '3', '4'],
      datos: [DD.sarrus, 'x es un número', 'Si un producto vale 0, alguno de sus factores vale 0'],
      solucion: [
        { texto: 'Sarrus con la letra:', ecuacion: ['bajan: x·x·1 + 1·1·0 + 0·2·1 = x²', SEP, 'suben: 0·x·0 + x·1·1 + 1·2·1 = x + 2'] },
        { texto: 'Se iguala a 4, se pasa el 4 y se factoriza:', ecuacion: ['x² − x − 2 = 4', SEP, 'x² − x − 6 = 0', SEP, '(x − 3)(x + 2) = 0'] },
        { texto: 'x = 3 o x = −2: el mayor es 3. 2 iguala el determinante a 0. −2 es el menor. 1 suma las que suben en vez de restarlas. 4 copia el dato.' },
      ],
      respuesta: ['x = ', MR('3')] },
    { nivel: 3, titulo: 'Un paralelogramo movido',
      enunciado: ['Un paralelogramo tiene vértices (1; 1), (5; 2), (7; 6) y (3; 5). ¿Cuál es su área?'],
      alternativas: ['14', '18', '16', '7', '−14'],
      datos: [DD.det2, 'Un lado va de (1; 1) a (5; 2) y el otro, de (1; 1) a (3; 5)'],
      solucion: [
        { texto: 'Desde (1; 1), los lados son las columnas (4; 1) y (2; 4):', ecuacion: ['4·4 − 2·1 = 14'] },
        { texto: '18 suma los productos. 16 es solo ad. 7 lo toma como triángulo. −14 cambia el orden de los lados: un área no es negativa.' },
      ],
      respuesta: [MR('14')] },
  ];

  // «En el mundo» de la idea 4. B. Braden, «The Surveyor's Area Formula», The College Mathematics Journal 17 (1986), pp.
  // 326–337: el área de un polígono sale de las coordenadas de sus vértices, como suma de determinantes de 2 × 2 entre 2.
  // Lote del párrafo: (20·15 − 8·5)/2 = 130. Pregunta: (30·20 − 10·5)/2 = 275.
  const MUNDO_4 = {
    hecho: 'Los topógrafos miden terrenos con determinantes',
    parrafos: [
      'Para medir un terreno, un topógrafo anota las coordenadas de sus esquinas en metros. En 1986, el matemático Bart Braden explicó por qué funciona la fórmula que usan: cada lado aporta un determinante de 2 × 2, y la mitad de la suma, sin su signo, es el área.',
      ['Si una esquina de un lote triangular está en el origen y las otras dos en (20; 5) y en (8; 15), basta un solo determinante. El área es la mitad del paralelogramo de esas dos columnas:',
        { linea: ['(20·15 − 8·5)/2 = 130 m²'] }],
    ],
    pregunta: {
      texto: 'Un lote triangular tiene esquinas en (0; 0), (30; 5) y (10; 20), en metros. ¿Cuál es su área?',
      opciones: [
        { id: 'c', texto: '275 m²', correcta: true },
        { id: 'sin', texto: '550 m²', error: 'TAL-SIN-MITAD', siFuera: 'Bien el determinante de las dos columnas. Pero el triángulo es la mitad del paralelogramo: falta dividir entre 2.' },
        { id: 'suma', texto: '325 m²', error: 'MT5', siFuera: 'Bien dividir entre 2. Pero los productos del aspa se restan: 30·20 − 10·5.' },
      ],
      porque: 'El triángulo es la mitad del paralelogramo de (30; 5) y (10; 20): (30·20 − 10·5)/2 = 275 m².',
    },
    fuente: 'B. Braden, «The Surveyor’s Area Formula», The College Mathematics Journal 17 (1986), pp. 326–337.',
    voz: 'Esto pasa de verdad: un terreno se mide con aspas.',
  };

  // El juego: las dos columnas como flechas que se arrastran; el paralelogramo y det A en la lectura.
  const determinante = {
    id: 'determinante-area',
    titulo: 'El determinante es un área',
    pregunta: '¿Qué mide el determinante de una matriz?',
    temas: ['Determinantes y propiedades'],
    pieza: 'ejes',
    aprendizaje: 'El determinante ad − bc, sin su signo, es el área que encierran las columnas. En 3 × 3 va Sarrus, y det(kA) = kⁿ · det A.',
    actividad: 'Arrastrar las dos columnas y aplastar el paralelogramo.',
    // Lee: la reja, las columnas como flechas y el nombre det A; no dice cuánta área tiene un paralelogramo (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La reja plegable', texto: 'Muchas tiendas cierran con una reja plegable. Sus barras forman rombos que se estiran al abrirla. Al cerrarla, los rombos se aplastan hasta quedar planos: ya no encierran nada.',
          pieza: 'alg-matriz', dibujo: OBJ('reja', { apertura: 0.6 }) },
        { titulo: 'Columnas como flechas', texto: 'Cada columna de una matriz de 2 × 2 se dibuja como una flecha que sale del origen: la columna (a; c) llega al punto donde x vale a e y vale c. Con las dos flechas como lados se arma un paralelogramo, como un rombo de la reja.' },
        { titulo: 'El determinante', texto: ['Toda matriz cuadrada tiene un número propio, su determinante, que se escribe det ', A, '. En «Sistemas de ecuaciones» se llamaba Δ: en una de 2 × 2 es el aspa, el producto de la diagonal que baja menos el de la que sube.'],
          ecuacion: ['det [a, b; c, d] = ad − bc'] },
        { titulo: 'Qué mirar al jugar', texto: 'Arrastra las puntas naranja y turquesa. Mira cómo cambia det A en la lectura y cómo cambia el paralelogramo violeta.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Arrastra las puntas de las columnas de A: la naranja es (a; c) y la turquesa es (b; d). Mira el paralelogramo violeta.',
      mision: {
        texto: 'Aplasta el paralelogramo: haz que det A valga 0, sin columnas nulas.',
        logrado: v => v.a * v.d - v.b * v.c === 0 && (v.b !== 0 || v.d !== 0),
        bien: 'Columnas en la misma recta: det A = 0 y el paralelogramo no encierra nada.',
      },
      voz: 'Busca columnas que dejen el paralelogramo aplastado.',
      leyenda: [{ s: MA('(a; c)'), t: 'la columna 1 de A' }, { s: MB('(b; d)'), t: 'la columna 2 de A' }, { s: MR('det A'), t: 'el número de la matriz' }],
      controles: [
        { id: 'a', etiqueta: 'a', min: 1, max: 4, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
        { id: 'c', etiqueta: 'c', min: -1, max: 2, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b', min: -1, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
        { id: 'd', etiqueta: 'd', min: -1, max: 4, paso: 1, inicio: 2, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: para(v.a, v.b, v.c, v.d), estado: {} }),
      lectura: v => [MR('det A'), ` = ${aspa([[v.a, v.b], [v.c, v.d]])} = ${f(v.a * v.d - v.b * v.c)}`],
      minimo: 4,
      arrastres: [
        manijaColumna(EJE4, 'columna-1', 'punta de la columna 1 (a; c)', 'c-o', 'a', 'c'),
        manijaColumna(EJE4, 'columna-2', 'punta de la columna 2 (b; d)', 'c-i', 'b', 'd'),
      ],
    },
    predice: {
      pregunta: 'Una matriz tiene las columnas (4; 1) y (2; 3). ¿Cuántos cuadraditos de área tiene el paralelogramo de sus columnas?',
      datos: ['Cada cuadradito de la cuadrícula tiene área 1', 'Las flechas van de (0; 0) a (4; 1) y a (2; 3)'],
      voz: '¿Cuánto encierra el paralelogramo?',
      opciones: [
        { id: 'c', texto: '10', correcta: true },
        { id: 'diag', texto: '12', error: 'TAL-DET-DIAG', siFuera: 'Bien partir de 4·3. Pero el paralelogramo está inclinado: al rectángulo de 4 por 3 le sobra un pedazo.' },
        { id: 'suma', texto: '14', error: 'MT5', siFuera: 'Bien usar los productos 4·3 y 2·1. Pero el segundo se resta: el área es menor que 4·3.' },
        { id: 'caja', texto: '24', error: 'TAL-AREA-CAJA', siFuera: 'Bien empezar por el rectángulo de 6 por 4 que lo encierra. Pero le sobran triángulos y rectángulos en las esquinas.' },
      ],
      dibujo: PARA(4, 2, 1, 3),
      revelar: PARA(4, 2, 1, 3, { rotulo: 'área 10' }),
      coincide: 'Coincide: el área es 10, y det = 4·3 − 2·1 = 10. El área y el determinante son el mismo número.',
      noCoincide: 'Revisemos: el área es 10, justo det = 4·3 − 2·1. El determinante mide el área del paralelogramo.',
    },
    mira: {
      haz: ['Quita lo que sobra', 'Calcula el área que queda', 'Cambia de lugar las columnas', 'Duplica las columnas', 'Pasa a 3 × 3: los que bajan', 'Resta los que suben'],
      pieza: 'ejes',
      datos: para(4, 2, 1, 3, { caja: true }),
      voz: 'Le quitamos al rectángulo lo que sobra.',
      pasos: [
        { estado: {}, texto: 'El paralelogramo cabe en un rectángulo de 6 por 4.', ecuacion: ['6·4 = 24'] },
        { estado: {}, texto: 'Sobran cuatro triángulos, dos de 4 por 1 y dos de 2 por 3, con área base por altura entre 2. Y dos rectángulos de 2 por 1, en dos esquinas.', ecuacion: ['2·(4·1/2) + 2·(2·3/2) = 4 + 6', SEP, '2·(2·1) = 4'] },
        { estado: {}, texto: 'Queda el área del paralelogramo, y es justo el aspa de sus columnas: el determinante.', ecuacion: ['24 − 4 − 6 − 4 = 10', SEP, '4·3 − 2·1 = 10'] },
        { estado: {}, texto: 'Si las columnas se cambian de lugar, el área es la misma, pero el determinante cambia de signo. El área es su valor sin el signo, su valor absoluto: 10.', ecuacion: ['2·1 − 4·3 = −10'] },
        { estado: {}, texto: 'Si las dos columnas se duplican, el área se multiplica por 2 dos veces: det(2A)'+' = 2²·det A.'.replace(/ /g, '\u00a0'), ecuacion: ['8·6 − 4·2 = 40', SEP, '2²·10 = 40'] },
        { estado: {}, texto: 'En 3 × 3, el determinante mide un volumen y se calcula con la regla de Sarrus. Bajan hacia la derecha tres productos, a₁₁a₂₂a₃₃, a₁₂a₂₃a₃₁ y a₁₃a₂₁a₃₂, que se suman.', ecuacion: ['det [1, 2, 0; 0, 1, 3; 2, 0, 1]', SEP, 'bajan: 1·1·1 + 2·3·2 + 0·0·0 = 13'] },
        { estado: { final: true }, texto: 'Suben otros tres: a₁₃a₂₂a₃₁, a₁₁a₂₃a₃₂ y a₁₂a₂₁a₃₃. Se suman y se restan de los que bajan.', ecuacion: ['suben: 0·1·2 + 1·3·0 + 2·0·1 = 0', SEP, 'det = 13 − 0 = 13'] },
      ],
    },
    regla: {
      texto: 'det [a, b; c, d] = ad − bc. Su valor absoluto es el área del paralelogramo de las columnas (a; c) y (b; d); el signo cambia si se intercambian. Vale 0 si están alineadas. En 3 × 3 se calcula con la regla de Sarrus. Si A es de n × n, det(kA) = kⁿ · det A.',
      // Con la matriz de la predicción, los mismos números del dibujo (lección 7).
      ecuacion: ['det ', A, ' = ad − bc', SEP, 'det [4, 2; 1, 3] = 4·3 − 2·1 = 10', SEP, 'det(2A) = 2²·10 = 40'],
      condicion: 'A es cuadrada; el signo cambia al intercambiar dos columnas o dos filas, y en det(kA) el exponente es el orden n.',
      voz: 'Aspa en 2 × 2; Sarrus en 3 × 3.',
      dibujo: PARA(4, 2, 1, 3, { rotulo: 'área 10' }),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'alg-matriz', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'alg-matriz', voz: 'Los productos que bajan menos los que suben.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: la inversa deshace a A (la casa de cambio) ----------
  // Objeto: el letrero de una casa de cambio: un cambio y el que lo deshace (Lee). Cambia: los cuatro elementos de M. ·
  // Permanece: A = [2, 1; 1, 1]. · Progresa: A·M, que se acerca a I. · Se reserva: la inversa de [4, 2; 3, 2] (la
  // predicción: [1, −1; −3/2, 2]). · Debe verse: A·M = I se comprueba fila por columna.
  // Errores: MT7 (la adjunta sin dividir) · MT13 (no cambia los signos de b y c) · MT22 (no intercambia a y d) · MT23
  // (el recíproco de cada elemento) · MT21 (sin inversa si un elemento es 0) · MT5 (ad + bc = 0) · MT19 (por filas) ·
  // TAL-MULTIPLICA-A (multiplica por A en vez de por A⁻¹) · TAL-PIDE-OTRA. Hipótesis.
  const I2 = [[1, 0], [0, 1]];
  const Qm = M => M.map(fila => fila.map(x => (typeof x === 'number' ? Q(x) : x)));
  const fM = M => mt(Qm(M));
  function casoExiste(r) {
    const p = r.noCero(-4, 5), q = r.noCero(-4, 5), s = r.uno([1, 2, 3, -1, -2]);
    if ((p * q) % s !== 0) return null;
    const k0 = (p * q) / s, filas = Q(q * s, p);
    if (k0 === 0 || k0 === -k0) return null;
    return {
      pregunta: [`¿Para qué valor de k la matriz [k, ${f(p)}; ${f(q)}, ${f(s)}] no tiene inversa?`],
      datos: [DD.det2, 'A tiene inversa si y solo si det A ≠ 0', 'k es un número'],
      opciones: distintas([
        { id: 'c', texto: f(k0), correcta: true },
        { id: 'suma', texto: f(-k0), error: 'MT5', siFuera: `Bien buscar det = 0. Pero el aspa es ${s === 1 ? 'k' : `${pn(s)}k`} − ${pn(p)}·${pn(q)}: los productos se restan.` },
        { id: 'filas', texto: fr(filas), error: 'MT19', siFuera: 'Bien igualar a 0 un determinante. Pero el aspa cruza la diagonal: no se multiplica dentro de cada fila.' },
        { id: 'cero', texto: '0', error: 'MT21', siFuera: `Bien buscar un valor que la deje sin inversa. Pero con k = 0 el determinante es −${pn(p)}·${pn(q)}, que no es 0.` },
      ]),
      solucion: { texto: 'Sin inversa si el determinante vale 0.', ecuacion: [`${s === 1 ? 'k' : `${pn(s)}k`} − ${pn(p)}·${pn(q)} = 0`, SEP, `k = ${f(k0)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el valor de k que deja a la matriz sin inversa.' },
        { tipo: 'regla', texto: 'Una matriz tiene inversa si y solo si su determinante no es 0. Se busca el k que lo anula.' },
        { tipo: 'cuentas', texto: 'El determinante, igualado a 0:', ecuacion: [`${s === 1 ? 'k' : `${pn(s)}k`} − ${pn(p)}·${pn(q)} = 0`] },
        { tipo: 'cuentas', texto: 'Se despeja k:', ecuacion: [`k = ${f(k0)}`] },
        { tipo: 'sentido', texto: 'Con ese k, las dos filas son proporcionales y no hay cómo deshacer la matriz.' },
      ],
      dibujo: MAT([blq([['k', p], [q, s]], 'o', 'A')]),
      respuesta: ['k = ', MR(f(k0))],
      _v: { tipo: 'existe', p, q, s },
    };
  }
  function casoInversa(r) {
    const M = armar(2, 2, () => r.noCero(-3, 5)), D = det2(M), [[a, b], [c, d]] = M;
    if (![1, -1, 2, -2].includes(D) || b === c) return null;
    const inv = inv2(M), sinSig = [[d, b], [c, a]].map(fila => fila.map(x => Q(x, D))), sinInt = [[a, -b], [-c, d]].map(fila => fila.map(x => Q(x, D)));
    return {
      pregunta: ['¿Cuál es la inversa de ', A, ` = ${mt(M)}?`],
      datos: [DD.det2, DD.inv2],
      opciones: distintas([
        { id: 'c', texto: mt(inv), correcta: true },
        { id: 'adj', texto: mt(adj2(M)), error: 'MT7', siFuera: `Bien intercambiar a y d y cambiar el signo de b y c. Pero falta dividir entre det A = ${f(D)}.` },
        { id: 'sig', texto: mt(sinSig), error: 'MT13', siFuera: 'Bien intercambiar a y d y dividir. Pero b y c también cambian de signo.' },
        { id: 'int', texto: mt(sinInt), error: 'MT22', siFuera: 'Bien cambiar el signo de b y c y dividir. Pero a y d también cambian de lugar.' },
      ]),
      solucion: { texto: 'Se intercambian a y d, b y c cambian de signo, y todo se divide entre det A.', ecuacion: [`det A = ${aspa(M)} = ${f(D)}`, SEP, `adj A = ${mt(adj2(M))}`, SEP, `A⁻¹ = ${mt(inv)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden A⁻¹, la matriz que multiplicada por A da I.' },
        { tipo: 'cuentas', texto: 'Primero el determinante, que no debe ser 0:', ecuacion: [`det A = ${aspa(M)} = ${f(D)}`] },
        { tipo: 'regla', texto: 'En 2 × 2: a y d cambian de lugar, b y c cambian de signo (es la adjunta), y se divide entre det A.' },
        { tipo: 'cuentas', texto: 'La adjunta y la división:', ecuacion: [`adj A = ${mt(adj2(M))}`, SEP, `A⁻¹ = ${mt(inv)}`] },
        { tipo: 'sentido', texto: 'Se comprueba con fila por columna: A·A⁻¹ da [1, 0; 0, 1].' },
      ],
      dibujo: MAT([blq(M, 'o', 'A'), '·', blq(huecos(2, 2), 'f', 'A⁻¹'), '=', blq(I2, null, 'I')]),
      respuesta: ['A⁻¹ = ', MR(mt(inv))],
      _v: { tipo: 'inversa', M },
    };
  }
  function casoElementoInv(r) {
    const M = armar(2, 2, () => r.noCero(-4, 6)), D = det2(M);
    const i = r.ent(1, 2), j = r.ent(1, 2);
    if (D === 0 || i === j) return null;
    const J = adj2(M), v = Q(J[i - 1][j - 1], D), rec = Q(1, M[i - 1][j - 1]);
    return {
      pregunta: ['Si ', A, ` = ${mt(M)}, ¿cuánto vale el elemento de la fila ${i} y la columna ${j} de A⁻¹?`],
      datos: [DD.det2, DD.inv2],
      opciones: distintas([
        { id: 'c', texto: fr(v), correcta: true },
        { id: 'adj', texto: f(J[i - 1][j - 1]), error: 'MT7', siFuera: `Bien el elemento de la adjunta, ${f(J[i - 1][j - 1])}. Pero falta dividir entre det A = ${f(D)}.` },
        { id: 'sig', texto: fr(Q(-J[i - 1][j - 1], D)), error: 'MT13', siFuera: 'Bien dividir entre det A. Pero fuera de la diagonal, el número cambia de signo.' },
        { id: 'rec', texto: fr(rec), error: 'MT23', siFuera: `Bien buscar algo que deshaga a A. Pero la inversa no es el recíproco de cada elemento: 1/${pn(M[i - 1][j - 1])} no sale de la receta.` },
      ]),
      solucion: { texto: `El elemento (${i}, ${j}) de la adjunta, entre det A:`, ecuacion: [`det A = ${aspa(M)} = ${f(D)}`, SEP, `${f(J[i - 1][j - 1])}/${pn(D)} = ${fr(v)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden un solo elemento de A⁻¹: el de la fila ${i} y la columna ${j}.` },
        { tipo: 'cuentas', texto: 'El determinante:', ecuacion: [`det A = ${aspa(M)} = ${f(D)}`] },
        { tipo: 'regla', texto: 'A⁻¹ = (1/det A)·[d, −b; −c, a]: fuera de la diagonal van b y c con el signo cambiado.' },
        { tipo: 'cuentas', texto: `En el lugar (${i}, ${j}) de la adjunta va ${f(J[i - 1][j - 1])}. Se divide:`, ecuacion: [`${f(J[i - 1][j - 1])}/${pn(D)} = ${fr(v)}`] },
        { tipo: 'sentido', texto: 'Ese elemento salió de otro lugar de A, con el signo cambiado: por eso no es el recíproco.' },
      ],
      dibujo: MAT([blq(M, 'o', 'A')]),
      respuesta: [MR(fr(v))],
      _v: { tipo: 'elementoInv', M, i, j },
    };
  }
  function casoEcuacion(r) {
    const M = armar(2, 2, () => r.noCero(-3, 5)), D = det2(M);
    if (Math.abs(D) !== 1) return null;
    const x = r.noCero(-4, 5), y = r.noCero(-4, 5), Bv = prod(M, [[x], [y]]);
    const AB = prod(M, Bv), adjB = prod(adj2(M), Bv), sig = prod([[M[1][1], M[0][1]], [M[1][0], M[0][0]]], Bv).map(fl => fl.map(z => z / D));
    const s = x + y, sAB = AB[0][0] + AB[1][0], sAdj = adjB[0][0] + adjB[1][0], sSig = sig[0][0] + sig[1][0];
    if (new Set([s, sAB, sAdj, sSig]).size < 4) return null;
    return {
      pregunta: ['Si ', A, ` = ${mt(M)}, `, A, `·X = ${mt(Bv)} y X = [x; y], ¿cuánto vale x + y?`],
      datos: [DD.inv2, DD.ecuacion, DD.producto],
      opciones: distintas([
        { id: 'c', texto: f(s), correcta: true },
        { id: 'ab', texto: f(sAB), error: 'TAL-MULTIPLICA-A', siFuera: `Bien multiplicar fila por columna. Pero X = A⁻¹·${mt(Bv)}; multiplicaste por A, y eso da ${f(sAB)}.` },
        { id: 'adj', texto: f(sAdj), error: 'MT7', siFuera: `Bien usar la adjunta. Pero A⁻¹ es la adjunta entre det A = ${f(D)}${D === 1 ? '' : ': con el signo cambiado'}.` },
        { id: 'sig', texto: f(sSig), error: 'MT13', siFuera: 'Bien intercambiar a y d. Pero en A⁻¹, b y c cambian de signo.' },
      ]),
      solucion: { texto: 'X = A⁻¹·B, con A⁻¹ por la izquierda:', ecuacion: [`A⁻¹ = ${mt(inv2(M))}`, SEP, `X = [${f(x)}; ${f(y)}]`, SEP, `x + y = ${f(s)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden x + y, con X = [x; y] la matriz que cumple A·X = B.' },
        { tipo: 'regla', texto: 'Si A tiene inversa, X = A⁻¹·B: A⁻¹ va a la izquierda, como estaba A.' },
        { tipo: 'cuentas', texto: 'La inversa:', ecuacion: [`det A = ${aspa(M)} = ${f(D)}`, SEP, `A⁻¹ = ${mt(inv2(M))}`] },
        { tipo: 'cuentas', texto: 'Fila por columna:', ecuacion: [`x = ${fxc(inv2(M)[0].map(z => z.p / z.q), [Bv[0][0], Bv[1][0]])} = ${f(x)}`, SEP, `y = ${fxc(inv2(M)[1].map(z => z.p / z.q), [Bv[0][0], Bv[1][0]])} = ${f(y)}`] },
        { tipo: 'sentido', texto: 'Se comprueba en A·X y se suma.', ecuacion: [`${fxc(M[0], [x, y])} = ${f(Bv[0][0])}`, SEP, `x + y = ${f(s)}`] },
      ],
      dibujo: MAT([blq(M, 'o', 'A'), '·', blq([['x'], ['y']], 'f', 'X'), '=', blq(Bv, 'i', 'B')]),
      respuesta: ['x + y = ', MR(f(s))],
      _v: { tipo: 'ecuacion', M, x, y },
    };
  }
  const TIPOS5 = [casoExiste, casoInversa, casoElementoInv, casoEcuacion];

  // Ejemplos de la idea 5. Correctas de nivel 3 en las posiciones A, C, D, B, E.
  const DD_INVAB = 'Si A y B tienen inversa, (AB)⁻¹ = B⁻¹A⁻¹';
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: '¿Tiene inversa?',
      enunciado: ['¿Tiene inversa la matriz [6, 3; 4, 2]?'], datos: [DD.det2, 'A tiene inversa si y solo si det A ≠ 0'],
      solucion: [{ texto: 'Se calcula el determinante:', ecuacion: ['6·2 − 3·4 = 0'] }, { texto: 'Con det = 0 no hay inversa.' }],
      respuesta: [MR('No')] },
    { nivel: 1, titulo: 'Comprobar una inversa',
      enunciado: ['¿Es [3, −1; −5, 2] la inversa de [2, 1; 5, 3]?'], datos: [DD.inversa, DD.producto],
      solucion: [{ texto: 'Se multiplican fila por columna:', ecuacion: ['2·3 + 1·(−5) = 1', SEP, '2·(−1) + 1·2 = 0', SEP, '5·3 + 3·(−5) = 0', SEP, '5·(−1) + 3·2 = 1'] }, { texto: 'Sale I.' }],
      respuesta: [MR('Sí')] },
    { nivel: 1, titulo: 'La adjunta',
      enunciado: ['¿Cuál es la adjunta de [7, 2; 3, 1]?'], datos: ['adj [a, b; c, d] = [d, −b; −c, a]'],
      solucion: [{ texto: 'El 7 y el 1 cambian de lugar; el 2 y el 3 cambian de signo.' }],
      respuesta: [MR('[1, −2; −3, 7]')] },
    { nivel: 1, titulo: 'Determinante 1',
      enunciado: ['¿Cuál es la inversa de [5, 2; 2, 1]?'], datos: [DD.det2, DD.inv2],
      solucion: [{ texto: 'det = 5·1 − 2·2 = 1: dividir entre 1 no cambia nada.' }, { texto: 'Queda la adjunta:', ecuacion: ['A⁻¹ = [1, −2; −2, 5]'] }],
      respuesta: [MR('[1, −2; −2, 5]')] },
    { nivel: 1, titulo: 'Una diagonal',
      enunciado: ['¿Cuál es la inversa de [2, 0; 0, 5]?'], datos: [DD.inversa],
      solucion: [{ texto: 'Para deshacer «por 2» y «por 5», se multiplica por 1/2 y por 1/5:', ecuacion: ['2·1/2 = 1', SEP, '5·1/5 = 1'] }],
      respuesta: [MR('[1/2, 0; 0, 1/5]')] },
    { nivel: 2, titulo: 'Con fracciones',
      enunciado: ['¿Cuál es la inversa de [3, 1; 4, 2]?'], datos: [DD.det2, DD.inv2],
      solucion: [{ texto: 'El determinante y la adjunta:', ecuacion: ['3·2 − 1·4 = 2', SEP, 'adj A = [2, −1; −4, 3]'] }, { texto: 'Se divide entre 2:', ecuacion: ['A⁻¹ = [1, −1/2; −2, 3/2]'] }],
      respuesta: [MR('[1, −1/2; −2, 3/2]')] },
    { nivel: 2, titulo: 'Un solo elemento',
      enunciado: ['Si ', A, ' = [5, 3; 2, 4], ¿cuánto vale el elemento de la fila 2 y la columna 1 de A⁻¹?'], datos: [DD.det2, DD.inv2],
      solucion: [{ texto: 'det A = 5·4 − 3·2 = 14. En el lugar (2, 1) de la adjunta va −c = −2:', ecuacion: ['−2/14 = −1/7'] }],
      respuesta: [MR('−1/7')] },
    { nivel: 2, titulo: 'Despejar X',
      enunciado: ['Si ', A, ' = [3, 2; 1, 1] y ', A, '·X = [7; 3], ¿cuál es X?'], datos: [DD.inv2, DD.ecuacion],
      solucion: [{ texto: 'det A = 3·1 − 2·1 = 1:', ecuacion: ['A⁻¹ = [1, −2; −1, 3]'] },
        { texto: 'Fila por columna con [7; 3]:', ecuacion: ['1·7 + (−2)·3 = 1', SEP, '(−1)·7 + 3·3 = 2'] }],
      respuesta: ['X = ', MR('[1; 2]')] },
    { nivel: 2, titulo: 'Cuándo no hay inversa',
      enunciado: ['¿Para qué valor de k la matriz [k, 6; 2, 3] no tiene inversa?'], datos: [DD.det2, 'A tiene inversa si y solo si det A ≠ 0'],
      solucion: [{ texto: 'Sin inversa si el determinante vale 0:', ecuacion: ['3k − 6·2 = 0', SEP, 'k = 4'] }],
      respuesta: ['k = ', MR('4')] },
    { nivel: 2, titulo: 'El determinante de la inversa',
      enunciado: [A, ' es de 2 × 2 y det ', A, ' = 5. ¿Cuánto vale det(A⁻¹)?'], datos: [DD.detAB, 'det I = 1'],
      solucion: [{ texto: 'A·A⁻¹ = I, así que det A · det(A⁻¹) = 1:', ecuacion: ['5 · det(A⁻¹) = 1', SEP, 'det(A⁻¹) = 1/5'] }],
      respuesta: [MR('1/5')] },
    { nivel: 3, titulo: 'Un elemento con signo',
      enunciado: ['Si ', A, ' = [4, 3; 5, 4], ¿cuánto vale el elemento de la fila 2 y la columna 1 de A⁻¹?'],
      alternativas: ['−5', '5', '−3', '1/5', '4'],
      datos: [DD.det2, DD.inv2],
      solucion: [
        { texto: 'det A = 4·4 − 3·5 = 1. En el lugar (2, 1) va −c:', ecuacion: ['−5/1 = −5'] },
        { texto: '5 olvida el signo. −3 toma −b, que va en el lugar (1, 2). 1/5 invierte el 5. 4 copia un elemento de la diagonal.' },
      ],
      respuesta: [MR('−5')] },
    { nivel: 3, titulo: 'Un sistema con la inversa',
      enunciado: ['Si ', A, ' = [1, 2; 3, 7], ', A, '·X = [4; 11] y X = [x; y], ¿cuánto vale x + y?'],
      alternativas: ['115', '73', '5', '6', '−1'],
      datos: [DD.inv2, DD.ecuacion],
      solucion: [
        { texto: 'det A = 1·7 − 2·3 = 1:', ecuacion: ['A⁻¹ = [7, −2; −3, 1]'] },
        { texto: 'Fila por columna con [4; 11]:', ecuacion: ['7·4 + (−2)·11 = 6', SEP, '(−3)·4 + 1·11 = −1', SEP, '6 + (−1) = 5'] },
        { texto: '115 multiplica por A: 26 + 89. 73 no cambia los signos de b y c. 6 es solo x, y −1, solo y.' },
      ],
      respuesta: ['x + y = ', MR('5')] },
    { nivel: 3, titulo: 'Dos valores prohibidos',
      enunciado: ['La matriz [k, 2; 8, k] no tiene inversa para dos valores de k. ¿Cuánto vale su producto?'],
      alternativas: ['16', '0', '4', '−16', '8'],
      datos: [DD.det2, 'A tiene inversa si y solo si det A ≠ 0'],
      solucion: [
        { texto: 'El determinante vale 0:', ecuacion: ['k² − 2·8 = 0', SEP, 'k² = 16'] },
        { texto: 'k = 4 o k = −4:', ecuacion: ['4·(−4) = −16'] },
        { texto: '16 toma k = 4 dos veces. 0 cree que hace falta un elemento 0. 4 es solo uno de los valores. 8 suma 4 y 4.' },
      ],
      respuesta: [MR('−16')] },
    { nivel: 3, titulo: 'La inversa y un número',
      enunciado: [A, ' es de 2 × 2 y det ', A, ' = 4. ¿Cuánto vale det(2A⁻¹)?'],
      alternativas: ['1/2', '1', '16', '−4', '1/16'],
      datos: [DD.detk, DD.detAB, 'det I = 1'],
      solucion: [
        { texto: 'A·A⁻¹ = I, así que det A · det(A⁻¹) = det I = 1:', ecuacion: ['4 · det(A⁻¹) = 1', SEP, 'det(A⁻¹) = 1/4'] },
        { texto: 'A⁻¹ es de 2 × 2: el 2 sale dos veces.', ecuacion: ['det(2A⁻¹) = 2²·1/4 = 1'] },
        { texto: '1/2 usa 2·1/4. 16 olvida invertir: 2²·4. −4 cree que la inversa cambia el signo. 1/16 invierte también el 2².' },
      ],
      respuesta: [MR('1')] },
    { nivel: 3, titulo: 'La inversa de un producto',
      enunciado: ['Si ', A, ' = [1, 1; 0, 1] y ', B, ' = [2, 0; 0, 1], ¿cuánto vale el elemento de la fila 1 y la columna 2 de (AB)⁻¹?'],
      alternativas: ['1/2', '−1', '−2', '1', '−1/2'],
      datos: [DD.producto, DD.inv2, DD_INVAB],
      solucion: [
        { texto: 'Primero el producto y su determinante:', ecuacion: ['AB = [2, 1; 0, 1]', SEP, 'det(AB) = 2·1 − 1·0 = 2'] },
        { texto: 'En el lugar (1, 2) va −b entre el determinante:', ecuacion: ['−1/2'] },
        { texto: '1/2 olvida el signo. −1 usa A⁻¹B⁻¹, en el orden equivocado. −2 divide al revés: 2/(−1). 1 es el elemento de AB.' },
      ],
      respuesta: [MR('−1/2')] },
  ];

  // «En el mundo» de la idea 5. L. S. Hill, «Cryptography in an Algebraic Alphabet», The American Mathematical Monthly
  // 36 (1929), pp. 306–312: se cifra multiplicando bloques de letras (como números) por una matriz clave y se descifra con
  // su inversa. En la versión real las cuentas son módulo 26 y la clave pide más que det ≠ 0; con det = 0 nunca sirve.
  const MUNDO_5 = {
    hecho: 'Un mensaje secreto se cifra y se descifra con matrices',
    parrafos: [
      'En 1929, el matemático Lester Hill publicó una forma de cifrar mensajes con matrices. Cada letra se cambia por un número, los números se agrupan en columnas y cada columna se multiplica por una matriz clave. Quien recibe el mensaje lo descifra con la inversa de la clave.',
      'En el cifrado real, las cuentas se hacen con los restos de dividir entre 26, y la clave debe cumplir algo más. Pero una clave con determinante 0 nunca sirve: no tiene inversa, y lo cifrado ya no se puede deshacer.',
    ],
    pregunta: {
      texto: '¿Cuál de estas matrices no sirve como clave?',
      opciones: [
        { id: 'c', texto: '[2, 4; 3, 6]', correcta: true },
        { id: 'neg', texto: '[1, 2; 3, 5]', error: 'TAL-DET-NEGATIVO', siFuera: 'Bien revisar el determinante. Pero 1·5 − 2·3 = −1 no es 0: tiene inversa.' },
        { id: 'cero', texto: '[3, 0; 0, 1]', error: 'MT21', siFuera: 'Bien desconfiar de los ceros. Pero su determinante es 3·1 − 0·0 = 3: tiene inversa.' },
      ],
      porque: 'det [2, 4; 3, 6] = 2·6 − 4·3 = 0: no tiene inversa, y lo cifrado no se puede deshacer.',
    },
    fuente: 'L. S. Hill, «Cryptography in an Algebraic Alphabet», The American Mathematical Monthly 36 (1929), pp. 306–312.',
    voz: 'Esto pasó de verdad: la inversa descifra.',
  };

  // El juego: A fija; el alumno arma M y mira A·M, hasta que sale I.
  const AJ = [[2, 1], [1, 1]];
  const Mj = v => [[v.p, v.q], [v.r, v.s]];
  const inversaAdj = {
    id: 'inversa-adjunta',
    titulo: 'La inversa deshace a A',
    pregunta: '¿Qué matriz deshace lo que hace otra?',
    temas: ['Matriz inversa y adjunta'],
    pieza: 'alg-matriz',
    aprendizaje: 'A⁻¹ cumple A·A⁻¹ = I y existe si y solo si det A ≠ 0. En 2 × 2 es la adjunta entre det A.',
    actividad: 'Armar una matriz que, multiplicada por A, dé la identidad.',
    // Lee: la casa de cambio, la identidad y el nombre A⁻¹; no da la receta de la inversa (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La casa de cambio', texto: 'En una casa de cambio de Puno se pasan soles a dólares y dólares a soles. Si cambias tus soles a dólares y después los vuelves a cambiar, sin contar la ganancia del cambista, terminas con lo mismo: el segundo cambio deshace el primero.',
          pieza: 'alg-matriz', dibujo: OBJ('cambio', { renglones: ['Soles a dólares: divide entre 3,75', 'Dólares a soles: multiplica por 3,75'] }) },
        { titulo: 'Lo que no cambia nada', texto: 'Con números, multiplicar por 4 se deshace multiplicando por 1/4, porque 4·1/4 da 1, y el 1 no cambia a nadie. Con matrices, ese papel lo hace la matriz identidad I: 1 en la diagonal y 0 en lo demás.',
          ecuacion: ['I = [1, 0; 0, 1]'] },
        { titulo: 'La inversa', texto: ['La matriz que deshace a ', A, ' se llama su inversa y se escribe A⁻¹: multiplicada por A da I. Para saber si una matriz M es la inversa de A, se multiplica A·M fila por columna y se mira si sale I.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Arma la matriz M con sus cuatro controles. Mira cómo cambia A·M y busca la combinación que da I.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'A está fija. Arma la matriz M con sus cuatro elementos y mira el producto A·M. La meta es la identidad I.',
      mision: {
        texto: 'Arma la matriz M que, multiplicada por A, da la identidad I.',
        logrado: v => igual(prod(AJ, Mj(v)), I2),
        bien: 'Listo: A·M = I. Esa M deshace lo que hace A.',
      },
      voz: 'Mira cada elemento de A·M.',
      leyenda: [{ s: A, t: 'la matriz que hay que deshacer' }, { s: MB('M'), t: 'la matriz que armas' }, { s: 'I', t: 'la identidad: 1 en la diagonal' }],
      controles: [
        { id: 'p', etiqueta: 'M fila 1, col. 1', min: -2, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
        { id: 'q', etiqueta: 'M fila 1, col. 2', min: -2, max: 3, paso: 1, inicio: 0, decimales: 0, color: 'c-i' },
        { id: 'r', etiqueta: 'M fila 2, col. 1', min: -2, max: 3, paso: 1, inicio: 0, decimales: 0, color: 'c-i' },
        { id: 's', etiqueta: 'M fila 2, col. 2', min: -2, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: MAT([blq(AJ, 'o', 'A'), '·', blq(Mj(v), 'i', 'M'), '=', blq(prod(AJ, Mj(v)), 'f', 'A·M')]).datos, estado: {} }),
      lectura: v => { const P = prod(AJ, Mj(v)); return [`A·M = ${mt(P)}`, igual(P, I2) ? ': es I' : '']; },
      minimo: 4,
    },
    predice: {
      pregunta: 'Ahora A = [4, 2; 3, 2]. ¿Cuál de estas matrices es su inversa?',
      datos: ['La inversa de A, multiplicada por A, da la matriz identidad', 'La identidad de 2 × 2 tiene 1 en la diagonal y 0 en lo demás'],
      voz: 'Puedes comprobar cada una con fila por columna.',
      opciones: [
        { id: 'c', texto: '[1, −1; −3/2, 2]', correcta: true },
        { id: 'adj', texto: '[2, −2; −3, 4]', error: 'MT7', siFuera: 'Bien cambiar de lugar el 4 y el 2, y el signo de los otros. Pero A por esa matriz da [2, 0; 0, 2]: falta dividir entre 2.' },
        { id: 'rec', texto: '[1/4, 1/2; 1/3, 1/2]', error: 'MT23', siFuera: 'Bien buscar algo que deshaga cada número. Pero fila por columna, su elemento (1, 1) es 4·1/4 + 2·1/3 = 5/3, no 1.' },
        { id: 'sig', texto: '[1, 1; 3/2, 2]', error: 'MT13', siFuera: 'Bien dividir entre 2. Pero el elemento (1, 1) de A por esa matriz es 4·1 + 2·3/2 = 7, no 1.' },
      ],
      dibujo: MAT([blq([[4, 2], [3, 2]], 'o', 'A'), '·', blq(huecos(2, 2), 'f', 'A⁻¹'), '=', blq(I2, null, 'I')]),
      revelar: MAT([blq([[4, 2], [3, 2]], 'o', 'A'), '·', blq([[1, -1], ['−3/2', 2]], 'f', 'A⁻¹'), '=', blq(I2, null, 'I')]),
      coincide: 'Coincide: A por [1, −1; −3/2, 2] da [1, 0; 0, 1], fila por columna.',
      noCoincide: 'Revisemos: solo [1, −1; −3/2, 2] da I al multiplicarla por A. Por ejemplo, 4·1 + 2·(−3/2) = 1.',
    },
    mira: {
      haz: ['Calcula los otros lugares', 'Arma la adjunta', 'Divide entre det A', 'Mira qué pasa si det A = 0', 'Despeja una matriz'],
      pieza: 'alg-matriz',
      datos: MAT([blq([[4, 2], [3, 2]], 'o', 'A'), '·', blq([[1, -1], ['−3/2', 2]], 'f', 'A⁻¹'), '=',
        blq([[{ t: '1', desde: 1 }, { t: '0', desde: 2 }], [{ t: '0', desde: 2 }, { t: '1', desde: 2 }]], null, 'I')]).datos,
      voz: 'Primero se comprueba; después, la receta.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La fila 1 de A por la columna 1 de la matriz elegida:', ecuacion: ['4·1 + 2·(−3/2) = 4 − 3 = 1'] },
        { estado: { corte: 2 }, texto: 'Los otros tres lugares dan 0, 0 y 1: sale I.', ecuacion: ['4·(−1) + 2·2 = 0', SEP, '3·1 + 2·(−3/2) = 0', SEP, '3·(−1) + 2·2 = 1'] },
        { estado: { corte: 2 }, texto: 'Hay una receta. Primero, el 4 y el 2 de la diagonal cambian de lugar, y el 2 y el 3 de afuera cambian de signo. Esa matriz es la adjunta, adj A.', ecuacion: ['adj A = [2, −2; −3, 4]'] },
        { estado: { corte: 2 }, texto: 'Después, se divide entre det A:', ecuacion: ['det A = 4·2 − 2·3 = 2', SEP, 'A⁻¹ = [1, −1; −3/2, 2]'] },
        { estado: { corte: 2 }, texto: 'Si det A = 0, no hay cómo dividir: A no tiene inversa.' },
        { estado: { corte: 2, final: true }, texto: 'Con la inversa se despeja una matriz: si A·X = B, entonces X = A⁻¹·B, con A⁻¹ a la izquierda.', ecuacion: ['A·X = [2; 1]', SEP, 'X = A⁻¹·[2; 1] = [1; −1]'] },
      ],
    },
    regla: {
      texto: 'La inversa A⁻¹ cumple A·A⁻¹ = A⁻¹·A = I. Existe si y solo si det A ≠ 0. En 2 × 2, se intercambian a y d, b y c cambian de signo (es la adjunta, adj A) y todo se divide entre det A. Si A·X = B, entonces X = A⁻¹·B.',
      // Con la matriz de la predicción, los mismos números del dibujo (lección 7).
      ecuacion: [A, ' = [4, 2; 3, 2]', SEP, 'det A = 4·2 − 2·3 = 2', SEP, 'adj A = [2, −2; −3, 4]', SEP, 'A⁻¹ = [1, −1; −3/2, 2]'],
      condicion: 'det A ≠ 0; en A·X = B la inversa multiplica por la izquierda, porque el orden importa.',
      voz: 'Cambia, voltea el signo y divide.',
      dibujo: MAT([blq([[4, 2], [3, 2]], 'o', 'A'), '·', blq([[1, -1], ['−3/2', 2]], 'f', 'A⁻¹'), '=', blq(I2, null, 'I')]),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'alg-matriz', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'alg-matriz', voz: 'Primero det A; si no es 0, la receta.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: rango, filas que aportan (las bolsas de mezcla) ----------
  // Objeto: tres bolsas de quinua, kiwicha y cañihua; la tercera es la suma de las otras dos (Lee). Cambia: F3, armada
  // con F1, F2 y un ajuste. · Permanece: F1 y F2. · Progresa: la escalonada y su fila de ceros. · Se reserva: el rango de
  // [1, 2, 3; 2, 4, 6; 1, 0, 1] (la predicción: 2). · Debe verse: una fila que sale de las otras se vuelve de ceros.
  // Errores: TAL-RANGO-ORDEN (cuenta las filas que no empiezan en ceros) · TAL-RANGO-UNO (cree que una pareja
  // proporcional deja rango 1) · TAL-RANGO-DET (det = 0 → rango 0) · TAL-RANGO-COLUMNAS (cuenta las columnas) ·
  // MT5 · MT27 · TAL-SIGNO · TAL-RANGO-INVERSO (confunde «sin solución» con «infinitas») · TAL-SIEMPRE. Hipótesis.
  const F1 = [1, 2, 3], F2 = [2, 1, 0];
  const fila3 = v => F1.map((x, k) => v.x * x + v.y * F2[k] + (k === 2 ? v.e : 0));
  // Escalonada de [F1; F2; F3] restando múltiplos (cuentas exactas: F2 − 2F1 = [0, −3, −6]; F3 − (x + 2y)F1 − y(F2 − 2F1)).
  const escalonadaJ = v => [F1, [0, -3, -6], [0, 0, v.e]];
  const cF = (k, F) => (k === 1 ? F : k === -1 ? `−${F}` : `${f(k)}${F}`);   // 2F1, −F1, F1
  const TXT_R = { 0: 'ninguna fila', 1: 'una fila', 2: 'dos filas', 3: 'tres filas' };
  function casoRango(r) {
    const u = [r.noCero(-2, 3), r.ent(-2, 3), r.ent(-2, 3)], w = [0, r.noCero(-2, 3), r.ent(-2, 3)];
    const rg = r.uno([1, 2, 3]), k1 = r.noCero(-2, 2), k2 = r.noCero(-2, 2);
    if (rg === 2 && k1 === k2) return null;
    let M;
    if (rg === 1) M = [u, u.map(z => k1 * z), u.map(z => k2 * z)];
    else if (rg === 2) M = [u, w.map((z, k) => z + k1 * u[k]), u.map((z, k) => k2 * z + w[k])];
    else M = [u, w.map((z, k) => z + k1 * u[k]), [0, 0, r.noCero(-3, 3)].map((z, k) => z + k2 * u[k])];
    if (rango(M) !== rg || M.some(fila => fila.every(z => z === 0))) return null;
    const ops = { 1: 'TAL-RANGO-UNO', 2: 'TAL-RANGO-UNO', 3: 'TAL-RANGO-ORDEN', 0: 'TAL-RANGO-DET' };
    const por = {
      3: 'Bien que ninguna fila sea de ceros al empezar. Pero al escalonar, alguna se vuelve de ceros: no aporta.',
      2: rg === 1 ? 'Bien ver que hay filas que dependen. Pero aquí las tres son proporcionales a F1: al escalonar quedan dos filas de ceros.' : 'Bien contar las filas que aportan. Pero al escalonar no queda ninguna fila de ceros.',
      1: 'Bien que alguna fila dependa de otra. Pero al escalonar quedan más filas que no son de ceros.',
      0: 'Bien buscar filas que no aportan. Pero F1 nunca se vuelve de ceros: el rango es por lo menos 1.',
    };
    const lista = [rg, ...[3, 2, 1, 0].filter(z => z !== rg)];
    return {
      pregunta: ['¿Cuál es el rango de ', A, escrita(M, '?')],
      datos: [DD.rango, DD.gauss],
      opciones: lista.map((z, k) => (k === 0 ? { id: 'c', texto: f(z), correcta: true } : { id: `r${z}`, texto: f(z), error: ops[z], siFuera: por[z] })),
      solucion: { texto: 'Se escalona y se cuentan las filas que no quedan en ceros.', ecuacion: [`rango(A) = ${f(rg)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el rango: cuántas filas no quedan en ceros al escalonar.' },
        { tipo: 'regla', texto: 'Restar a una fila un múltiplo de otra no cambia el rango. Se hacen ceros debajo del primer número de F1.' },
        { tipo: 'datos', texto: `F1 = ${mt([M[0]])}, F2 = ${mt([M[1]])}, F3 = ${mt([M[2]])}.` },
        { tipo: 'cuentas', texto: rg === 1 ? `F2 y F3 son múltiplos de F1: F2 = ${cF(k1, 'F1')} y F3 = ${cF(k2, 'F1')}. Al restarlos, quedan de ceros.` : rg === 2 ? `F3 sale de F1 y F2: F3 = ${cF(k2 - k1, 'F1')} + F2. Al restarla, queda de ceros.` : 'Al escalonar, las tres filas conservan un número distinto de 0.' },
        { tipo: 'sentido', texto: `Quedan ${TXT_R[rg]} que no son de ceros: el rango es ${f(rg)}.` },
      ],
      dibujo: MAT([blq(M, 'o', 'A')]),
      respuesta: ['rango(A) = ', MR(f(rg))],
      _v: { tipo: 'rango', M },
    };
  }
  function casoRangoDet(r) {
    const M = armar(3, 3, () => r.ent(-2, 3)), D = det3(M), rg = rango(M);
    if (rg < 2) return null;
    const lista = [rg === 3 ? 'Rango 3: det A no es 0' : 'Menor que 3: det A = 0', rg === 3 ? 'Menor que 3: det A = 0' : 'Rango 3: det A no es 0', 'Rango 0: det A = 0', 'No se puede saber sin escalonar'];
    return {
      pregunta: ['Con su determinante, ¿qué se puede decir del rango de ', A, escrita(M, '?')],
      datos: [DD.sarrus, DD.rangoDet],
      opciones: [
        { id: 'c', texto: lista[0], correcta: true },
        { id: 'otro', texto: lista[1], error: rg === 3 ? 'MT6' : 'MT28', siFuera: rg === 3 ? 'Bien usar Sarrus. Pero los tres productos que suben se restan, y el resultado no es 0.' : 'Bien usar Sarrus. Pero las que bajan y las que suben suman lo mismo: el determinante es 0.' },
        { id: 'cero', texto: lista[2], error: 'TAL-RANGO-DET', siFuera: 'Bien relacionar el rango con el determinante. Pero det A = 0 dice que el rango es menor que 3, no que sea 0.' },
        { id: 'no', texto: lista[3], error: 'TAL-RANGO-ORDEN', siFuera: 'Bien que escalonar sirve. Pero en una matriz de 3 × 3, el determinante basta para saber si el rango es 3.' },
      ],
      solucion: { texto: 'Sarrus da el determinante, y el determinante dice si el rango es 3.', ecuacion: [`det A = ${f(sumaOf(bajan(M)))} − ${pn(sumaOf(suben(M)))} = ${f(D)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden qué dice el determinante del rango de A.' },
        { tipo: 'regla', texto: 'Una matriz de 3 × 3 tiene rango 3 si y solo si su determinante no es 0.' },
        { tipo: 'cuentas', texto: 'Sarrus: las que bajan menos las que suben.', ecuacion: [`bajan: ${sumaPn(bajan(M))} = ${f(sumaOf(bajan(M)))}`, SEP, `suben: ${sumaPn(suben(M))} = ${f(sumaOf(suben(M)))}`] },
        { tipo: 'cuentas', texto: 'Se restan:', ecuacion: [`det A = ${f(sumaOf(bajan(M)))} − ${pn(sumaOf(suben(M)))} = ${f(D)}`] },
        { tipo: 'sentido', texto: D !== 0 ? 'Como det A no es 0, ninguna fila sale de las otras: el rango es 3.' : 'Como det A = 0, alguna fila sale de las otras: el rango es menor que 3.' },
      ],
      dibujo: MAT([blq(M, 'o', 'A')]),
      respuesta: [MR(lista[0])],
      _v: { tipo: 'rangoDet', M },
    };
  }
  const sumaOf = l => l.reduce((s, x) => s + x, 0);
  function casoParamRango(r) {
    const p = r.ent(-2, 3), q = r.ent(-2, 3), rr = r.noCero(-2, 3), s = r.ent(-2, 3), t = r.ent(-2, 3), u = r.ent(-2, 3), v = r.ent(-2, 3);
    // M = [1, p, q; rr, s, t; u, v, k]: det = k(s − p·rr) + (−t·v + p·t·u + q·rr·v − q·s·u).
    const al = s - p * rr, be = -t * v + p * t * u + q * rr * v - q * s * u;
    if (al === 0 || be % al !== 0) return null;
    const k0 = -be / al;
    // MT6: los seis productos sumados: k(s + p·rr) + (t·v + p·t·u + q·rr·v + q·s·u).
    const al6 = s + p * rr, be6 = t * v + p * t * u + q * rr * v + q * s * u;
    if (al6 === 0 || be6 % al6 !== 0) return null;
    const k6 = -be6 / al6;
    if (new Set([k0, k6, 0, -k0]).size < 4) return null;
    const M = [[1, p, q], [rr, s, t], [u, v, 'k']];
    return {
      pregunta: ['¿Para qué valor de k la matriz ', A, escrita(M, ' tiene rango menor que 3?', ', tiene rango menor que 3?')],
      datos: [DD.sarrus, DD.rangoDet, 'k es un número'],
      opciones: distintas([
        { id: 'c', texto: f(k0), correcta: true },
        { id: 'mt6', texto: f(k6), error: 'MT6', siFuera: 'Bien igualar el determinante a 0. Pero en Sarrus los tres productos que suben se restan, no se suman.' },
        { id: 'diag', texto: '0', error: 'MT27', siFuera: 'Bien buscar det A = 0. Pero no basta con anular la diagonal principal: Sarrus usa seis productos.' },
        { id: 'signo', texto: f(-k0), error: 'TAL-SIGNO', siFuera: 'Bien la ecuación del determinante. Pero al despejar k, el número que pasa al otro lado cambia de signo.' },
      ]),
      solucion: { texto: 'Rango menor que 3 si det A = 0. Sarrus con la letra:', ecuacion: [`det A = ${mono(al, 'k')}${be < 0 ? ` − ${f(-be)}` : be > 0 ? ` + ${f(be)}` : ''} = 0`, SEP, `k = ${f(k0)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el k que baja el rango: el que deja una fila que sale de las otras.' },
        { tipo: 'regla', texto: 'Una matriz de 3 × 3 tiene rango 3 si y solo si su determinante no es 0. Se busca det A = 0.' },
        { tipo: 'cuentas', texto: 'Sarrus, con k en a₃₃:', ecuacion: [`det A = ${mono(al, 'k')}${be < 0 ? ` − ${f(-be)}` : be > 0 ? ` + ${f(be)}` : ''}`] },
        { tipo: 'cuentas', texto: 'Se iguala a 0 y se despeja:', ecuacion: [`k = ${f(k0)}`] },
        { tipo: 'sentido', texto: 'Con ese k, el rango baja a 2: F1 y F2 no son proporcionales.' },
      ],
      dibujo: MAT([blq(M, 'o', 'A')]),
      respuesta: ['k = ', MR(f(k0))],
      _v: { tipo: 'paramRango', M: [[1, p, q], [rr, s, t], [u, v]] },
    };
  }
  function casoRouche(r) {
    const p = r.noCero(-3, 4), q = r.noCero(-3, 3), a = r.ent(-4, 6), b0 = q * a, b = b0 + r.noCero(-3, 3);
    const k0 = p * q;
    if (k0 === 0 || k0 === -k0) return null;
    const ec1 = `x ${p < 0 ? '−' : '+'} ${mono(Math.abs(p), 'y')} = ${f(a)}`, ec2 = `${mono(q, 'x')} + ky = ${f(b)}`;
    return {
      pregunta: [`¿Para qué valor de k el sistema ${ec1}; ${ec2} no tiene solución?`],
      datos: [DD.rouche, DD.det2, 'k es un número'],
      opciones: [
        { id: 'c', texto: `k = ${f(k0)}`, correcta: true },
        { id: 'inv', texto: `k ≠ ${f(k0)}`, error: 'TAL-RANGO-INVERSO', siFuera: `Bien encontrar el ${f(k0)}. Pero si k ≠ ${f(k0)}, det A no es 0: hay una sola solución.` },
        { id: 'sig', texto: `k = ${f(-k0)}`, error: 'MT5', siFuera: 'Bien buscar det A = 0. Pero el aspa resta: k − ' + `${pn(p)}·${pn(q)}` + '.' },
        { id: 'nunca', texto: 'Ningún valor', error: 'TAL-SIEMPRE', siFuera: `Bien que casi siempre hay solución. Pero con k = ${f(k0)}, la matriz tiene rango 1 y la ampliada, rango 2.` },
      ],
      solucion: { texto: 'Sin solución: rango de A menor que el de la ampliada.', ecuacion: [`det A = k − ${pn(p)}·${pn(q)} = 0`, SEP, `k = ${f(k0)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el k que deja al sistema sin solución.' },
        { tipo: 'regla', texto: 'Hay solución si A y su matriz ampliada, con la columna de los totales, tienen el mismo rango.' },
        { tipo: 'cuentas', texto: 'Para que el rango de A baje a 1, det A = 0:', ecuacion: [`det A = k − ${pn(p)}·${pn(q)} = 0`, SEP, `k = ${f(k0)}`] },
        { tipo: 'cuentas', texto: `Con k = ${f(k0)}, F2 ${q < 0 ? '+' : '−'} ${cF(Math.abs(q), 'F1')} en la ampliada deja [0, 0, ${f(b - b0)}]: no es de ceros.`, ecuacion: [`${f(b)} − ${pn(q)}·${pn(a)} = ${f(b - b0)}`] },
        { tipo: 'sentido', texto: 'La matriz tiene rango 1 y la ampliada, rango 2: queda 0 = c, sin solución.' },
      ],
      dibujo: MAT([blq([[1, p], [q, 'k']], 'o', 'A'), blq([[a], [b]], 'i', 'totales')]),
      respuesta: [MR(`k = ${f(k0)}`)],
      _v: { tipo: 'rouche', p, q, a, b },
    };
  }
  const TIPOS6 = [casoRango, casoRangoDet, casoParamRango, casoRouche];

  // Ejemplos de la idea 6. Correctas de nivel 3 en las posiciones E, D, A, C, B.
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Una fila doble',
      enunciado: ['¿Cuál es el rango de [1, 3; 2, 6]?'], datos: [DD.rango, DD.gauss],
      solucion: [{ texto: 'F2 es el doble de F1:', ecuacion: ['F2 − 2F1 = [0, 0]'] }, { texto: 'Queda una sola fila que no es de ceros.' }],
      respuesta: [MR('1')] },
    { nivel: 1, titulo: 'La identidad',
      enunciado: ['¿Cuál es el rango de la matriz identidad de 3 × 3?'], datos: [DD.rango, DD.identidad],
      solucion: [{ texto: 'Ya está escalonada: sus tres filas tienen un 1 en distinto lugar, y ninguna es de ceros.' }],
      respuesta: [MR('3')] },
    { nivel: 1, titulo: 'Ya escalonada',
      enunciado: ['¿Cuál es el rango de [2, 1, 5; 0, 3, 1; 0, 0, 0]?'], datos: [DD.rango],
      solucion: [{ texto: 'Ya está escalonada: dos filas no son de ceros y la tercera sí.' }],
      respuesta: [MR('2')] },
    { nivel: 1, titulo: 'Con el determinante',
      enunciado: ['¿Cuál es el rango de [3, 1; 5, 2]?'], datos: [DD.det2, DD.rangoDet],
      solucion: [{ texto: 'El determinante no es 0:', ecuacion: ['3·2 − 1·5 = 1'] }, { texto: 'Una de 2 × 2 con det ≠ 0 tiene rango 2.' }],
      respuesta: [MR('2')] },
    { nivel: 1, titulo: 'Una fila de ceros',
      enunciado: ['¿Cuál es el rango de [0, 0, 0; 1, 4, 2]?'], datos: [DD.rango],
      solucion: [{ texto: 'Una fila de ceros nunca aporta. La otra no es de ceros.' }],
      respuesta: [MR('1')] },
    { nivel: 2, titulo: 'Escalonar una de 3 × 3',
      enunciado: ['¿Cuál es el rango de [1, 1, 2; 2, 3, 5; 1, 2, 3]?'], datos: [DD.rango, DD.gauss],
      solucion: [{ texto: 'Ceros debajo del 1 de F1:', ecuacion: ['F2 − 2F1 = [0, 1, 1]', SEP, 'F3 − F1 = [0, 1, 1]'] },
        { texto: 'Las dos nuevas son iguales: al restarlas queda [0, 0, 0].' }],
      respuesta: [MR('2')] },
    { nivel: 2, titulo: 'Una de 2 × 3',
      enunciado: ['¿Cuál es el rango de [1, −2, 3; −3, 6, −9]?'], datos: [DD.rango, DD.gauss],
      solucion: [{ texto: 'F2 es −3 veces F1:', ecuacion: ['F2 + 3F1 = [0, 0, 0]'] }],
      respuesta: [MR('1')] },
    { nivel: 2, titulo: 'Del 1 al 9',
      enunciado: ['¿Cuál es el rango de [1, 2, 3; 4, 5, 6; 7, 8, 9]?'], datos: [DD.rango, DD.gauss],
      solucion: [{ texto: 'Ceros debajo del 1:', ecuacion: ['F2 − 4F1 = [0, −3, −6]', SEP, 'F3 − 7F1 = [0, −6, −12]'] },
        { texto: 'La nueva F3 es el doble de la nueva F2: al restar, queda de ceros.' }],
      respuesta: [MR('2')] },
    { nivel: 2, titulo: 'Un sistema sin solución',
      enunciado: ['¿Tiene solución el sistema x + y = 2; 2x + 2y = 5?'], datos: [DD.rouche, DD.gauss],
      solucion: [{ texto: 'La matriz es [1, 1; 2, 2], de rango 1. La ampliada suma la columna de los totales:', ecuacion: ['[1, 1, 2; 2, 2, 5]', SEP, 'F2 − 2F1 = [0, 0, 1]'] },
        { texto: 'La ampliada tiene rango 2: los rangos no coinciden.' }],
      respuesta: [MR('No')] },
    { nivel: 2, titulo: 'Rango 3 con Sarrus',
      enunciado: ['¿Cuál es el rango de [2, 0, 1; 1, 3, 0; 0, 1, 1]?'], datos: [DD.sarrus, DD.rangoDet],
      solucion: [{ texto: 'Sarrus:', ecuacion: ['bajan: 2·3·1 + 0·0·0 + 1·1·1 = 7', SEP, 'suben: 1·3·0 + 2·0·1 + 0·1·1 = 0', SEP, '7 − 0 = 7'] },
        { texto: 'El determinante no es 0.' }],
      respuesta: [MR('3')] },
    { nivel: 3, titulo: 'Bajar el rango a 1',
      enunciado: ['¿Para qué valor de k la matriz [1, 2; 3, k] tiene rango 1?'],
      alternativas: ['−6', '2/3', '0', '3', '6'],
      datos: [DD.det2, DD.rangoDet, 'k es un número'],
      solucion: [
        { texto: 'Rango menor que 2 si el determinante vale 0:', ecuacion: ['k − 2·3 = 0', SEP, 'k = 6'] },
        { texto: 'Con k = 6, F2 = 3F1.' },
        { texto: '−6 suma los productos. 2/3 multiplica por filas: 1·2 − 3k = 0. 0 cree que hace falta un 0. 3 copia un elemento.' },
      ],
      respuesta: ['k = ', MR('6')] },
    { nivel: 3, titulo: 'Rango 2 en 3 × 3',
      enunciado: ['¿Para qué valor de k la matriz [1, 1, 1; 1, 2, 3; 2, 3, k] tiene rango 2?'],
      alternativas: ['−4', '0', '5', '4', '6'],
      datos: [DD.sarrus, DD.rangoDet, 'k es un número'],
      solucion: [
        { texto: 'Sarrus con la letra:', ecuacion: ['bajan: 1·2·k + 1·3·2 + 1·1·3 = 2k + 9', SEP, 'suben: 1·2·2 + 1·3·3 + k·1·1 = k + 13'] },
        { texto: 'Se iguala a 0:', ecuacion: ['2k + 9 − (k + 13) = 0', SEP, 'k − 4 = 0', SEP, 'k = 4'] },
        { texto: 'Con k = 4, F3 = F1 + F2. −4 cambia el signo al despejar. 0 cree que hace falta un 0. 5 suma 2 + 3. 6 suma la fila 2.' },
      ],
      respuesta: ['k = ', MR('4')] },
    { nivel: 3, titulo: 'Infinitas soluciones',
      enunciado: ['¿Para qué valor de k el sistema x + 2y = 3; 2x + ky = 6 tiene infinitas soluciones?'],
      alternativas: ['4', '−4', '3', 'Ningún valor', '2'],
      datos: [DD.rouche, DD.det2, 'k es un número'],
      solucion: [
        { texto: 'Para que no haya una sola solución, det = 0:', ecuacion: ['k − 2·2 = 0', SEP, 'k = 4'] },
        { texto: 'Con k = 4, la ampliada es [1, 2, 3; 2, 4, 6]: F2 = 2F1, rango 1, igual al de la matriz.' },
        { texto: '−4 cambia el signo. 3 iguala k al total. «Ningún valor» cree que con det = 0 nunca hay solución. 2 copia el 2 de 2x.' },
      ],
      respuesta: ['k = ', MR('4')] },
    { nivel: 3, titulo: 'Una de 3 × 4',
      enunciado: ['¿Cuál es el rango de [1, 0, 2, 1; 2, 1, 3, 4; 3, 1, 5, 5]?'],
      alternativas: ['3', '4', '2', '1', '0'],
      datos: [DD.rango, DD.gauss],
      solucion: [
        { texto: 'F3 es F1 + F2:', ecuacion: ['F3 − F1 − F2 = [0, 0, 0, 0]'] },
        { texto: 'F1 y F2 no son proporcionales: quedan dos filas que no son de ceros.' },
        { texto: '3 cuenta las filas sin escalonar. 4 cuenta las columnas. 1 cree que todas dependen de F1. 0 no cuenta ninguna.' },
      ],
      respuesta: [MR('2')] },
    { nivel: 3, titulo: 'Tres ecuaciones sin solución',
      enunciado: ['¿Para qué valores de k no tiene solución el sistema x + y + z = 1; x + 2y + 3z = 2; 2x + 3y + 4z = k?'],
      alternativas: ['Solo k = 3', 'Todo k distinto de 3', 'Solo k = 0', 'Ningún valor', 'Cualquier k'],
      datos: [DD.rouche, DD.gauss, 'k es un número'],
      solucion: [
        { texto: 'En la matriz, F3 = F1 + F2: su rango es 2. En la ampliada:', ecuacion: ['F3 − F1 − F2 = [0, 0, 0, k − 3]'] },
        { texto: 'Si k ≠ 3, la ampliada tiene rango 3 y la matriz 2: no hay solución.' },
        { texto: '«Solo k = 3» da infinitas, no ninguna. «Solo k = 0» iguala la letra a 0. «Ningún valor» y «Cualquier k» no miran la ampliada.' },
      ],
      respuesta: [MR('Todo k distinto de 3')] },
  ];

  // «En el mundo» de la idea 6. R. W. G. Hunt, The Reproduction of Colour (6.ª ed., Wiley, 2004): las pantallas forman
  // los colores mezclando tres luces, roja, verde y azul (mezcla aditiva). Con cautela: el modelo de filas es la idea de
  // los libros; la mezcla real depende del ojo. Pregunta: [1, 1, 1] = [1, 0, 0] + [0, 1, 1].
  const MUNDO_6 = {
    hecho: 'La pantalla arma sus colores con tres luces',
    parrafos: [
      'Cada punto de la pantalla de un celular tiene tres luces: una roja, una verde y una azul. Según los libros de reproducción del color, casi todos los colores que vemos salen de mezclarlas con distintas intensidades.',
      'Si una luz se escribe como una fila, con cuánto rojo, verde y azul tiene, las tres de la pantalla son [1, 0, 0], [0, 1, 0] y [0, 0, 1]. Con una luz amarilla, [1, 1, 0], en lugar de la azul, esa fila saldría de las otras dos, y el azul ya no se podría formar.',
    ],
    pregunta: {
      texto: 'Una pantalla de prueba usa luces con filas [1, 0, 0], [0, 1, 1] y [1, 1, 1]. ¿Puede formar todos los colores?',
      opciones: [
        { id: 'c', texto: 'No: la tercera sale de las otras dos', correcta: true },
        { id: 'tres', texto: 'Sí: son tres luces distintas', error: 'TAL-RANGO-ORDEN', siFuera: 'Bien que las tres son distintas. Pero [1, 1, 1] es [1, 0, 0] + [0, 1, 1]: no aporta nada nuevo.' },
        { id: 'ceros', texto: 'Sí: ninguna fila es de ceros', error: 'TAL-RANGO-ORDEN', siFuera: 'Bien mirar las filas. Pero al escalonar, la tercera se vuelve de ceros: es la suma de las otras dos.' },
      ],
      porque: 'La tercera fila es la suma de las otras dos: al escalonar queda una fila de ceros, y con esas luces faltan colores.',
    },
    fuente: 'R. W. G. Hunt, The Reproduction of Colour, 6.ª ed. (Wiley, 2004).',
    voz: 'Esto pasa de verdad, con cautela: así lo explican los libros.',
  };

  // El juego: F1 y F2 fijas; F3 = x·F1 + y·F2 más un ajuste e en su último número. La escalonada al lado.
  const rangoIdea = {
    id: 'rango',
    titulo: 'Rango: filas que aportan',
    pregunta: '¿Cuántas filas de una matriz traen algo nuevo?',
    temas: ['Rango de una matriz'],
    pieza: 'alg-matriz',
    aprendizaje: 'El rango cuenta las filas que no se vuelven ceros al escalonar; una n × n tiene rango n si y solo si det A ≠ 0.',
    actividad: 'Armar la tercera fila con las otras dos y ver si aporta.',
    // Lee: las bolsas, la fila que sale de otras y el nombre rango; no calcula ningún rango (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Bolsas de mezcla', texto: 'Una tienda de Arequipa vende bolsas de mezcla de granos. La bolsa 1 lleva 100 g de quinua, 200 de kiwicha y 300 de cañihua; la 2, 200, 100 y 0; la 3, 300, 300 y 300.',
          pieza: 'alg-matriz', dibujo: OBJ('bolsas', { filas: [[100, 200, 300], [200, 100, 0], [300, 300, 300]] }) },
        { titulo: 'Una bolsa que no aporta', texto: 'La bolsa 3 es la 1 más la 2. Quien tiene las dos primeras puede armar la tercera sin comprarla: no trae una mezcla nueva. En la matriz de las bolsas, la fila F3 sale de F1 y F2.',
          ecuacion: ['F3 = F1 + F2'] },
        { titulo: 'El rango', texto: 'Al escalonar, como en el método de Gauss, una fila que sale de las otras se vuelve toda de ceros. El rango de una matriz cuenta las filas que no quedan en ceros.' },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, las filas van en cientos de gramos: 100 g se escribe 1. Arma la tercera fila con las otras dos y un ajuste. Mira cuándo la escalonada guarda una fila de ceros.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'F1 y F2 están fijas. Arma F3 con varias veces F1 y F2, más un ajuste en su último número. A la derecha, la escalonada.',
      mision: {
        texto: 'Arma F3 para que la escalonada tenga tres filas que no sean de ceros.',
        logrado: v => rango([F1, F2, fila3(v)]) === 3,
        bien: 'Listo: con el ajuste, F3 ya no sale de F1 y F2.',
      },
      voz: 'Mira la última fila de la escalonada.',
      leyenda: [{ s: 'F1, F2, F3', t: 'las filas de la matriz' }, { s: A, t: 'la matriz de las tres filas' }, { s: MR('escalonada'), t: 'A después de restar filas' }],
      controles: [
        { id: 'x', etiqueta: 'veces F1', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'y', etiqueta: 'veces F2', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'e', etiqueta: 'ajuste del último número', min: -2, max: 2, paso: 1, inicio: 0, decimales: 0 },
      ],
      dibujo: v => ({ datos: MAT([blq([F1, F2, fila3(v)], 'o', 'A'), '→', blq(escalonadaJ(v), 'f', 'escalonada')]).datos, estado: {} }),
      lectura: v => { const rg = rango([F1, F2, fila3(v)]); return [`F3 = ${mt([fila3(v)])} · `, MR(`rango ${rg}`)]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'A = [1, 2, 3; 2, 4, 6; 1, 0, 1]. Ninguna de sus filas es toda de ceros. ¿Cuál es su rango?',
      datos: [DD.rango, DD.gauss],
      voz: '¿Alguna fila sale de las otras?',
      opciones: [
        { id: 'c', texto: '2', correcta: true },
        { id: 'tres', texto: '3', error: 'TAL-RANGO-ORDEN', siFuera: 'Bien que ninguna fila es de ceros al empezar. Pero F2 es el doble de F1: al restar F2 − 2F1, queda una fila de ceros.' },
        { id: 'uno', texto: '1', error: 'TAL-RANGO-UNO', siFuera: 'Bien ver que F2 es el doble de F1. Pero F3 no sale de F1: después de escalonar, no es de ceros.' },
        { id: 'cero', texto: '0', error: 'TAL-RANGO-DET', siFuera: 'Bien sospechar que el determinante es 0. Pero eso dice que el rango es menor que 3, no que sea 0.' },
      ],
      dibujo: MAT([blq([[1, 2, 3], [2, 4, 6], [1, 0, 1]], 'o', 'A')]),
      revelar: MAT([blq([[1, 2, 3], [2, 4, 6], [1, 0, 1]], 'o', 'A'), '→', blq([[1, 2, 3], [0, -2, -2], [0, 0, 0]], 'f', 'escalonada')]),
      coincide: 'Coincide: F2 es el doble de F1 y se vuelve de ceros; F1 y F3 aportan. El rango es 2.',
      noCoincide: 'Revisemos: F2 − 2F1 da una fila de ceros, pero F3 − F1 = [0, −2, −2] no. Quedan dos filas: el rango es 2.',
    },
    mira: {
      haz: ['Resta el doble de F1 a F2', 'Resta F1 a F3', 'Cuenta las filas que quedan', 'Agrega la columna de totales', 'Compara los dos rangos'],
      pieza: 'alg-matriz',
      datos: MAT([blq([[1, 2, 3], [2, 4, 6], [1, 0, 1]], 'o', 'A'), '→',
        blq([[{ t: '1', desde: 1 }, { t: '2', desde: 1 }, { t: '3', desde: 1 }], [{ t: '0', desde: 2 }, { t: '0', desde: 2 }, { t: '0', desde: 2 }], [{ t: '0', desde: 3 }, { t: '−2', desde: 3 }, { t: '−2', desde: 3 }]], 'f', 'restadas')]).datos,
      voz: 'Restemos filas, como al resolver sistemas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'F1 se queda. Se hacen ceros debajo de su primer número.' },
        { estado: { corte: 2 }, texto: 'F2 menos el doble de F1 queda toda de ceros: F2 no traía nada que F1 no tuviera.', ecuacion: ['F2 − 2F1 = [0, 0, 0]'] },
        { estado: { corte: 3 }, texto: 'F3 menos F1 no queda de ceros: F3 sí aporta.', ecuacion: ['F3 − F1 = [0, −2, −2]'] },
        { estado: { corte: 3, final: true }, texto: 'Quedan dos filas que no son de ceros: el rango es 2. Por eso det A = 0.', ecuacion: ['bajan: 4 + 12 + 0 = 16', SEP, 'suben: 12 + 0 + 4 = 16', SEP, 'det A = 16 − 16 = 0'] },
        { estado: { corte: 3, final: true }, texto: 'Con un sistema se usa también la matriz ampliada: la de los números de x e y, con la columna de los totales al lado.', ecuacion: ['x + 2y = 3', SEP, '2x + 4y = 7', SEP, 'matriz: [1, 2; 2, 4]', SEP, 'ampliada: [1, 2, 3; 2, 4, 7]'] },
        { estado: { corte: 3, final: true }, texto: 'En la matriz, F2 − 2F1 queda de ceros: rango 1. En la ampliada queda [0, 0, 1], que dice 0 = 1: rango 2. Con rangos distintos, el sistema no tiene solución.', ecuacion: ['matriz: F2 − 2F1 = [0, 0]', SEP, 'ampliada: F2 − 2F1 = [0, 0, 1]'] },
      ],
    },
    regla: {
      texto: 'El rango de una matriz es el número de filas que no quedan en ceros al escalonarla: las filas que no salen de las demás. Una matriz de n × n tiene rango n si y solo si det A ≠ 0. Un sistema tiene solución si su matriz y su matriz ampliada tienen el mismo rango.',
      // Con la matriz de la predicción, los mismos números del dibujo (lección 7).
      ecuacion: ['F2 − 2F1 = [0, 0, 0]', SEP, 'F3 − F1 = [0, −2, −2]', SEP, 'rango(A) = 2'],
      condicion: 'se escalona restando a una fila múltiplos de otras, y las filas de ceros se dejan abajo; el rango no pasa del número de filas ni del de columnas.',
      voz: 'Cuenta las filas que sobreviven.',
      dibujo: MAT([blq([[1, 2, 3], [2, 4, 6], [1, 0, 1]], 'o', 'A'), '→', blq([[1, 2, 3], [0, -2, -2], [0, 0, 0]], 'f', 'escalonada')]),
    },
    mundo: MUNDO_6,
    resuelve: { pieza: 'alg-matriz', generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: 'alg-matriz', voz: 'Escalona y cuenta.', generar: s => ahoraCaso(TIPOS6, s) },
  };

  // ---------- Laboratorio (mesas sin misión, con retos; ids de mesas y controles de antes: est.coleccion) ----------
  // Mesa 1 (idea 4): las columnas van a los cuatro cuadrantes y el cuadrado unidad queda punteado al lado: el
  // determinante se lee como cuántas veces crece su área; el signo va en la lectura (sin verde ni rojo).
  const EJL = { x: { min: -6, max: 6, paso: 1, cada: 2, nombre: 'x', decimales: 0 }, y: { min: -4, max: 4, paso: 1, cada: 2, nombre: 'y', decimales: 0 } };
  const MAX_DET_COL = Math.max(...[-3, 3].flatMap(a => [-3, 3].flatMap(b => [-2, 2].flatMap(c => [-2, 2].map(d => det2([[a, b], [c, d]]))))));
  const columnasLibres = {
    id: 'columnas-libres', titulo: 'Columnas en cuatro cuadrantes', pieza: 'ejes',
    consigna: 'Arrastra las dos columnas a cualquier cuadrante. El cuadrado punteado tiene área 1: compáralo con el paralelogramo.',
    controles: [
      { id: 'a', etiqueta: 'a', color: 'c-o', min: -3, max: 3, paso: 1, inicio: 3, decimales: 0 },
      { id: 'c', etiqueta: 'c', color: 'c-o', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b', etiqueta: 'b', color: 'c-i', min: -3, max: 3, paso: 1, inicio: -1, decimales: 0 },
      { id: 'd', etiqueta: 'd', color: 'c-i', min: -2, max: 2, paso: 1, inicio: 2, decimales: 0 },
    ],
    dibujo: v => {
      const D = v.a * v.d - v.b * v.c;
      return { datos: Object.assign({}, EJL, {
        areas: [{ puntos: [[0, 0], [v.a, v.c], [v.a + v.b, v.c + v.d], [v.b, v.d]], color: 'f', cerrada: true }],
        curvas: [{ puntos: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], color: null, discontinua: true }, { puntos: [[0, 0], [v.a, v.c]], color: 'o' }, { puntos: [[0, 0], [v.b, v.d]], color: 'i' }],
        puntos: [{ x: v.a, y: v.c, color: 'o' }, { x: v.b, y: v.d, color: 'i' }],
        alt: `Cuadrado unidad y paralelogramo de las columnas (${f(v.a)}; ${f(v.c)}) y (${f(v.b)}; ${f(v.d)}); determinante ${f(D)}`,
      }), estado: {} };
    },
    lectura: v => {
      const D = v.a * v.d - v.b * v.c;
      if (!D) return ['det = 0: el cuadrado se aplasta en una recta'];
      return [`det = ${f(D)}: área de ${f(Math.abs(D))} cuadrado${Math.abs(D) === 1 ? '' : 's'}${D < 0 ? ', volteada' : ''}`];
    },
    arrastres: [
      manijaColumna(EJL, 'columna-1', 'punta de la columna 1 (a; c)', 'c-o', 'a', 'c'),
      manijaColumna(EJL, 'columna-2', 'punta de la columna 2 (b; d)', 'c-i', 'b', 'd'),
    ],
    // Retos comprobados (docs/teoria.md §4d): el determinante es det2(), el mismo que da el área.
    invitaciones: [
      { texto: 'Aplasta el paralelogramo en una recta, con las dos columnas distintas y no nulas.',
        logrado: v => det2([[v.a, v.b], [v.c, v.d]]) === 0 && (v.a !== v.b || v.c !== v.d) && (v.a || v.c) !== 0 && (v.b || v.d) !== 0,
        bien: 'Columnas alineadas: det = 0 y la matriz no tiene inversa.' },
      { texto: 'Consigue área 1 sin que sea el cuadrado punteado.',
        logrado: v => Math.abs(det2([[v.a, v.b], [v.c, v.d]])) === 1 && !(v.a === 1 && v.c === 0 && v.b === 0 && v.d === 1),
        bien: 'Otra forma, la misma área: el determinante mide área.' },
      { texto: 'Haz que el determinante sea negativo.',
        logrado: v => det2([[v.a, v.b], [v.c, v.d]]) < 0,
        bien: 'Paralelogramo volteado: la columna 2 quedó a la derecha de la 1.' },
      { texto: 'Busca el mayor determinante de la mesa.',
        logrado: v => det2([[v.a, v.b], [v.c, v.d]]) === MAX_DET_COL,
        bien: '3 · 2 − 3 · (−2) = 12: columnas largas y casi perpendiculares.' },
      { texto: 'Guarda dos casos con las columnas cambiadas de lugar.',
        logrado: (v, guardados) => det2([[v.a, v.b], [v.c, v.d]]) !== 0 && guardados.some(g => g.a === v.b && g.c === v.d && g.b === v.a && g.d === v.c)
          && guardados.some(g => ['a', 'b', 'c', 'd'].every(k => g[k] === v[k])),
        bien: 'El mismo paralelogramo, con el signo del determinante cambiado.' },
    ],
  };

  // Mesa 2 (idea 4): la caja de las tres columnas (laboratorio 3D, 15 nov: exploración libre, sin predicciones).
  // A = [u v w] con u = (u₁; 0; 0), v = (v₁; v₂; 0) y w = (w₁; 1; w₃). El determinante lo calcula
  // plantillas/matrices/motor.js (det3) a través de la pieza alg-columnas-3d: los retos miden lo que se dibuja (regla 1).
  // w va en tinta: la unidad no usa verde (§5b).
  const COL3 = () => Kit.piezas['alg-columnas-3d'];
  const cols = v => ({ u: [v.u1, 0, 0], v: [v.v1, v.v2, 0], w: [v.w1, 1, v.w3] });
  const detCaja = v => COL3().det(cols(v));
  const mesaCaja = {
    id: 'caja-columnas', titulo: 'La caja de las tres columnas', pieza: 'alg-columnas-3d',
    consigna: 'Gira el paralelepípedo con el dedo. Cada flecha es una columna de A: inclínalas y sube o baja w.',
    controles: [
      { id: 'u1', etiqueta: 'u₁', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
      { id: 'v1', etiqueta: 'v₁', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
      { id: 'v2', etiqueta: 'v₂', min: 0, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-i' },
      { id: 'w1', etiqueta: 'w₁', min: -2, max: 2, paso: 1, inicio: 0, decimales: 0 },
      { id: 'w3', etiqueta: 'w₃', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: v => ({ datos: cols(v), estado: {} }),
    lectura: v => { const D = detCaja(v); return [`det A = ${f(D)} · volumen ${f(Math.abs(D))}`]; },
    invitaciones: [
      { texto: 'Aplasta la caja hasta que su volumen sea 0.', logrado: v => detCaja(v) === 0,
        bien: 'det A = 0: las tres columnas quedaron en un mismo plano.', pista: 'Lleva w al piso, donde ya están u y v.' },
      { texto: 'Haz que el determinante sea negativo.', logrado: v => detCaja(v) < 0,
        bien: 'w cruzó al otro lado del piso: el volumen es el mismo, el signo no.', pista: 'Mira de qué lado del piso queda la punta de w.' },
      { texto: 'Llega al mayor volumen que permite esta mesa.', logrado: v => Math.abs(detCaja(v)) === volMax(),
        bien: 'Base u₁ · v₂ por altura |w₃|: inclinar no suma nada.', pista: 'Creo que solo cuentan u₁, v₂ y w₃. Compruébalo inclinando.' },
      { texto: 'Logra volumen 6 con v y w inclinadas: v₁ y w₁ distintos de 0.', logrado: v => Math.abs(detCaja(v)) === 6 && v.v1 !== 0 && v.w1 !== 0,
        bien: 'Inclinadas o rectas, la caja guarda su base y su altura.', pista: '6 = 3 · 2 · 1 o 3 · 1 · 2. Después inclina.' },
      { texto: 'Guarda dos cajas con el mismo volumen y distinta inclinación.',
        logrado: (v, guardados) => guardados.some(x => guardados.some(y => detCaja(x) !== 0 && Math.abs(detCaja(x)) === Math.abs(detCaja(y)) && (x.v1 !== y.v1 || x.w1 !== y.w1))),
        bien: 'Se deslizan las tapas, como un mazo de cartas: el volumen no cambia.' },
    ],
  };
  // El mayor volumen de la grilla, medido con el motor (se calcula al usarlo: la pieza carga después de este archivo en Node).
  let VOL_MAX = null;
  const volMax = () => {
    if (VOL_MAX !== null) return VOL_MAX;
    const pasos = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso);
    let m = 0;
    const [c1, , c3, , c5] = mesaCaja.controles;
    for (const u1 of pasos(c1)) for (const v2 of pasos(c3)) for (const w3 of pasos(c5)) m = Math.max(m, Math.abs(detCaja({ u1, v1: 0, v2, w1: 0, w3 })));
    return (VOL_MAX = m);
  };

  // Mesa 3 (idea 5): A con sus cuatro elementos; al lado, su adjunta y su inversa (los mismos controles de antes).
  const M2 = v => [[v.a, v.b], [v.c, v.d]];
  const MIN_DET_INV = Math.min(...[-3, 4].flatMap(a => [-3, 4].flatMap(b => [-3, 4].flatMap(c => [-3, 4].map(d => det2([[a, b], [c, d]]))))));
  const mesaInversa = {
    id: 'adjunta-inversa', titulo: 'Adjunta e inversa', pieza: 'alg-matriz',
    consigna: 'Cambia los elementos de A. Al lado salen su adjunta y, si det A no es 0, su inversa.',
    controles: [
      { id: 'a', etiqueta: 'a', min: -3, max: 4, paso: 1, inicio: 4, decimales: 0, color: 'c-o' },
      { id: 'b', etiqueta: 'b', min: -3, max: 4, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
      { id: 'c', etiqueta: 'c', min: -3, max: 4, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
      { id: 'd', etiqueta: 'd', min: -3, max: 4, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
    ],
    dibujo: v => { const D = det2(M2(v)); return { datos: MAT([blq(M2(v), 'o', 'A'), '→', blq(adj2(M2(v)), null, 'adj A'), ...(D ? ['→', blq(inv2(M2(v)), 'f', 'A⁻¹')] : [])], { pie: D ? '' : 'det A = 0: no hay inversa' }).datos, estado: {} }; },
    lectura: v => { const D = det2(M2(v)); return [`det A = ${f(D)}: `, D ? 'tiene inversa' : 'no tiene inversa']; },
    invitaciones: [
      { texto: 'Haz que A no tenga inversa, sin usar ningún 0.', logrado: v => det2(M2(v)) === 0 && [v.a, v.b, v.c, v.d].every(x => x !== 0),
        bien: 'Filas proporcionales: det = 0 y no hay inversa.' },
      { texto: 'Consigue una inversa de puros enteros, con A distinta de la matriz identidad.',
        logrado: v => Math.abs(det2(M2(v))) === 1 && !(v.a === 1 && v.b === 0 && v.c === 0 && v.d === 1),
        bien: 'Con det = ±1, dividir entre det no deja fracciones.' },
      { texto: 'Haz que A sea su propia inversa, sin ser la matriz identidad.',
        logrado: v => { const D = det2(M2(v)), J = adj2(M2(v)); return D !== 0 && J.every((fila, i) => fila.every((x, j) => x / D === M2(v)[i][j])) && !(v.a === 1 && v.b === 0 && v.c === 0 && v.d === 1); },
        bien: 'Aplicarla dos veces deja todo como estaba.' },
      { texto: 'Busca el determinante más negativo.', logrado: v => det2(M2(v)) === MIN_DET_INV,
        bien: '(−3) · 4 − 4 · 4 = −28: ad chico y bc grande.' },
    ],
  };

  // Mesa 4 (idea 6): la tercera fila armada con las otras dos y un ajuste (los controles de antes; el ajuste baja a −2).
  const mesaRango = Object.assign({}, rangoIdea.juega, {
    id: 'rango-libre', titulo: 'Filas que aportan', pieza: 'alg-matriz', mision: undefined, leyenda: undefined, minimo: undefined, voz: undefined,
    consigna: 'F1 y F2 están fijas. Arma F3 con varias veces F1 y F2, más un ajuste en su último número, y mira la escalonada.',
    invitaciones: [
      { texto: 'Haz que el rango sea 3.', logrado: v => rango([F1, F2, fila3(v)]) === 3,
        bien: 'La tercera fila ya no sale de las otras dos: aporta.' },
      { texto: 'Con el ajuste en 0, haz que la tercera fila sea toda de ceros.', logrado: v => v.e === 0 && fila3(v).every(x => x === 0),
        bien: 'Una fila de ceros nunca aporta al rango.' },
      { texto: 'Haz que la tercera fila sea el doble de la primera.', logrado: v => fila3(v).every((x, k) => x === 2 * F1[k]),
        bien: 'Proporcional a otra fila: el rango sigue en 2.' },
      { texto: 'Guarda dos casos con distinto rango, cambiando solo el ajuste.',
        logrado: (v, guardados) => guardados.some(g => g.x === v.x && g.y === v.y && g.e !== v.e && rango([F1, F2, fila3(g)]) !== rango([F1, F2, fila3(v)]))
          && guardados.some(g => g.x === v.x && g.y === v.y && g.e === v.e),
        bien: 'Un número cambiado basta para que la fila deje de depender.' },
    ],
  });
  for (const k of ['mision', 'leyenda', 'minimo', 'voz']) delete mesaRango[k];
  // Mesa «Cuatro cajas y su determinante» (Mesa 7, 22 dic 2026; docs/3d.md): columnas y det de nucleo/volumen3d.js.
  const vol3 = v => (typeof module === 'object' && module.exports ? require('../../../nucleo/volumen3d.js') : self.Volumen3d).escena(v);
  const mesaVolumen = {
    id: 'cajas-volumen', titulo: 'Cuatro cajas y su determinante', pieza: 'alg-volumen-3d',
    consigna: 'Elige un objeto, cambia su flecha w y gíralo con el dedo. Las flechas u, v y w son las columnas de A.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'cubos', texto: 'Cubos' }, { valor: 'mazo', texto: 'Mazo' }, { valor: 'carton', texto: 'Cartón' }, { valor: 'espejo', texto: 'Espejo' }], inicio: 'cubos' },
      { id: 'n', etiqueta: 'Cambio de w', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: v => ({ datos: vol3(v).datos, estado: {} }),
    lectura: v => {
      const r = vol3(v), w = `w = (${r.w.map(x => f(x)).join('; ')})`;
      if (r.caso === 'espejo') return [`${w}: det A = ${f(r.det)}; el del reflejo es\u00a0${f(r.detReflejo || 0)}`];
      if (r.caso === 'cubos') return [`${w}: ${r.n} piso${r.n === 1 ? '' : 's'} de 6 cubos, det A = ${f(r.det)}`];
      return [`${w}: det A = ${f(r.det)}`];
    },
    invitaciones: [
      { texto: 'Apila cubos hasta que el determinante sea 18.', logrado: v => v.caso === 'cubos' && vol3(v).det === 18,
        bien: 'Hay 18 cubos de lado 1, y el determinante también da 18.', pista: 'Cada piso tiene 3 · 2 = 6 cubos.' },
      { texto: 'Guarda dos mazos con distinta inclinación y compara sus determinantes.',
        logrado: (v, gs) => gs.some(x => x.caso === 'mazo' && gs.some(y => y.caso === 'mazo' && x.n !== y.n)),
        bien: 'Son los mismos naipes con la misma altura: el volumen sigue en 12.', pista: 'Guarda un mazo, cambia w y guarda otro.' },
      { texto: 'Dobla el cartón hasta que el determinante sea 0.', logrado: v => v.caso === 'carton' && vol3(v).det === 0,
        bien: 'Las tres columnas quedaron en el piso: la caja ya no encierra volumen.', pista: 'Acuesta w por completo.' },
      { texto: 'Consigue un reflejo con determinante −8.', logrado: v => v.caso === 'espejo' && vol3(v).detReflejo === -8,
        bien: 'El bloque y su reflejo tienen volumen 8: el espejo solo cambia el signo.', pista: 'Busca el bloque de volumen 8.' },
      { texto: 'Guarda dos objetos distintos que tengan el mismo volumen, mayor que 0.',
        logrado: (v, gs) => gs.some(x => gs.some(y => x.caso !== y.caso && vol3(x).det > 0 && vol3(x).det === vol3(y).det)),
        bien: 'Formas distintas pueden encerrar el mismo volumen.', pista: 'El mazo siempre tiene volumen 12. ¿Qué otro objeto llega a 12?' },
    ],
  };
  const LAB = [mesaVolumen, mesaCaja, columnasLibres, mesaInversa, mesaRango];

  // ---------- Glosario (por idea; ningún término dice la respuesta de la Predice de su idea) ----------
  const GLOSARIO = [
    // Idea 1: matriz, orden, elemento y matriz cuadrada. Ninguno arma una matriz con la regla 2i + j (la predicción).
    { termino: 'matriz', formas: ['matriz', 'matrices'], def: 'Tabla de números puestos en filas y columnas, que se escribe entre corchetes.',
      simple: 'Números en filas y columnas, como los paquetes de un anaquel.', ver: ['orden de una matriz', 'elemento de una matriz'],
      ejemplos: ['[7, 4, 6; 2, 0, 5] tiene 2 filas y 3 columnas.', 'Los paquetes de un anaquel forman una.', '[5] también lo es: una fila y una columna.'] },
    { termino: 'orden de una matriz', formas: ['orden de una matriz', 'orden de la matriz'], def: 'Cuántas filas y cuántas columnas tiene una matriz, en ese orden: m × n.',
      simple: 'Su tamaño: primero cuántas filas, después cuántas columnas.', ver: ['matriz'],
      ejemplos: ['[1, 2, 3] es de 1 × 3.', '[1; 2; 3] es de 3 × 1.', 'Una de 4 × 2 tiene 8 elementos.'] },
    { termino: 'elemento de una matriz', formas: ['elemento de una matriz', 'elementos de una matriz', 'elemento de la matriz', 'elementos de la matriz'],
      def: 'Cada número de una matriz; aᵢⱼ es el de la fila i y la columna j.',
      simple: 'Cada número de la tabla, con su dirección: fila y columna.', ver: ['matriz'],
      ejemplos: ['En [7, 4, 6; 2, 0, 5], a₁₃ = 6.', 'En [3, 8; 1, 5], a₂₁ = 1.', 'a₂₂ está en la fila 2 y la columna 2.'] },
    { termino: 'matriz cuadrada', formas: ['matriz cuadrada', 'matrices cuadradas'], def: 'La que tiene tantas filas como columnas.',
      simple: 'Tabla con el mismo número de filas que de columnas.', ver: ['diagonal'],
      ejemplos: ['[2, 5; 1, 3] es de 2 × 2.', 'Un tablero de ajedrez es de 8 × 8.', '[1, 2, 3] no lo es.'] },
    // Idea 2: diagonal, traza, transpuesta y matriz simétrica. Ninguno dice cuál de las cuatro de la Predice es simétrica.
    { termino: 'diagonal', formas: ['diagonal principal', 'diagonal', 'diagonales'], def: 'En una matriz cuadrada, los elementos que bajan desde a₁₁ hasta la última casilla de abajo a la derecha.',
      simple: 'La línea de números que baja de una esquina a la otra.', ver: ['traza'],
      ejemplos: ['En [2, 5; 1, 3] es 2 y 3.', 'En una de 3 × 3 son a₁₁, a₂₂ y a₃₃.', 'Las matrices de 2 × 3 no tienen.'] },
    { termino: 'traza', formas: ['traza', 'trazas'], simbolo: 'tr(A)', def: 'La suma de los elementos de la diagonal principal de una matriz cuadrada.',
      simple: 'La suma de los números de la diagonal.', ver: ['diagonal'],
      ejemplos: ['tr([2, 5; 1, 3]) = 5.', 'tr([4, 7; 1, −2]) = 2.', 'La de la identidad de 3 × 3 es 3.'] },
    { termino: 'transpuesta', formas: ['transpuesta', 'transpuestas', 'transponer', 'transpón'], simbolo: 'Aᵀ', def: 'La matriz que resulta de pasar cada fila a columna, sin cambiar ningún número.',
      simple: 'La misma tabla, con las filas puestas como columnas.', ver: ['matriz simétrica'],
      ejemplos: ['[7, 4, 6; 2, 0, 5] da [7, 2; 4, 0; 6, 5].', 'Una de 2 × 3 da una de 3 × 2.', '[2, −1, 5] da [2; −1; 5].'] },
    { termino: 'matriz simétrica', formas: ['matriz simétrica', 'matrices simétricas', 'simétrica', 'simétricas'], def: 'La que es igual a su transpuesta: aᵢⱼ = aⱼᵢ en todo lugar.',
      simple: 'Tabla que se refleja igual a los dos lados de la diagonal.', ver: ['transpuesta'],
      ejemplos: ['[5, 2; 2, 0].', '[1, 7, 4; 7, 2, 0; 4, 0, 9].', 'Una tabla de amistades mutuas.'] },
    // Idea 3: producto de matrices y matriz identidad. Ninguno dice cuánto vale BA en la Predice.
    { termino: 'producto de matrices', formas: ['producto de matrices', 'productos de matrices', 'producto de A por B'], simbolo: 'AB',
      def: 'La matriz AB: su elemento (i, j) multiplica la fila i de A por la columna j de B.',
      simple: 'Multiplicar filas por columnas, como un pedido por sus precios.', ver: ['matriz identidad'],
      ejemplos: ['[2, 3] · [4; 1] = [11].', 'Una de 2 × 3 por una de 3 × 4 da una de 2 × 4.', 'Dos de 3 × 2 no se pueden multiplicar.'] },
    { termino: 'matriz identidad', formas: ['matriz identidad', 'matrices identidad'], simbolo: 'I', def: 'Matriz cuadrada con 1 en la diagonal y 0 en lo demás: multiplicar por ella no cambia nada.',
      simple: 'La tabla que hace de 1 en las multiplicaciones.', ver: ['inversa'],
      ejemplos: ['La de 2 × 2 es [1, 0; 0, 1].', 'AI = A y IA = A.', 'La de 3 × 3 tiene tres unos.'] },
    // Idea 4: determinante y regla de Sarrus. Ninguno dice el área del paralelogramo de (4; 1) y (2; 3).
    { termino: 'determinante', formas: ['determinante', 'determinantes'], simbolo: 'det A',
      def: 'Número propio de una matriz cuadrada; en 2 × 2 vale ad − bc. En «Sistemas de ecuaciones» era Δ.',
      simple: 'Un solo número que resume una tabla cuadrada.', ver: ['regla de Sarrus', 'inversa'],
      ejemplos: ['det [3, −1; 1, 2] = 6 + 1 = 7.', 'det [2, 6; 1, 3] = 0.', 'det de la identidad es 1.'] },
    { termino: 'regla de Sarrus', formas: ['regla de Sarrus', 'Sarrus'], def: 'Cálculo del determinante de 3 × 3: tres productos que bajan a la derecha menos tres que suben.',
      simple: 'Una receta de seis productos en diagonal para tablas de 3 × 3.', ver: ['determinante'],
      ejemplos: ['det [1, 2, 3; 0, 1, 4; 5, 6, 0] = 40 − 39 = 1.', 'Sirve solo para 3 × 3.', 'Una triangular da el producto de su diagonal.'] },
    { termino: 'paralelepípedo', formas: ['paralelepípedo', 'paralelepípedos'], def: 'Caja de seis caras que son paralelogramos, opuestas de dos en dos; puede estar inclinada.',
      simple: 'Una caja, recta o inclinada, con caras de lados paralelos.', ver: ['determinante'],
      ejemplos: ['Las columnas (2; 0; 0), (1; 2; 0) y (0; 1; 1) arman uno de volumen 4.', 'Un ladrillo es uno recto.', 'Un mazo de cartas empujado de lado es uno inclinado.'] },
    // Idea 5: inversa (local: en funciones, «inversa» es otra cosa) y adjunta. Ninguno da la inversa de [4, 2; 3, 2].
    { termino: 'inversa', local: true, formas: ['inversa', 'inversas', 'matriz inversa'], simbolo: 'A⁻¹', def: 'La matriz que multiplicada por A da la identidad: A·A⁻¹ = A⁻¹·A = I. Existe si det A ≠ 0.',
      simple: 'La tabla que deshace lo que hace otra.', ver: ['adjunta', 'matriz identidad'],
      ejemplos: ['La de [2, 0; 0, 5] es [1/2, 0; 0, 1/5].', '[3, −1; −5, 2] es la de [2, 1; 5, 3].', '[6, 3; 4, 2] no tiene.'] },
    { termino: 'adjunta', formas: ['adjunta', 'adjuntas'], simbolo: 'adj A', def: 'Matriz que, dividida entre det A, da la inversa de A; en 2 × 2 es [d, −b; −c, a].',
      simple: 'Un paso a medio camino hacia la inversa.', ver: ['inversa'],
      ejemplos: ['adj [7, 2; 3, 1] = [1, −2; −3, 7].', 'Con det A = 1, la inversa es la adjunta.', 'adj I = I.'] },
    // Idea 6: rango (local: en funciones, «rango» es otra cosa), matriz escalonada y matriz ampliada. Ninguno da el rango
    // de [1, 2, 3; 2, 4, 6; 1, 0, 1].
    { termino: 'rango', local: true, formas: ['rango', 'rangos'], def: 'Número de filas que no quedan en ceros al escalonar una matriz: las filas que no salen de las demás.',
      simple: 'Cuántas filas traen algo nuevo.', ver: ['matriz escalonada', 'matriz ampliada'],
      ejemplos: ['El de [1, 3; 3, 9] es 1.', 'El de la identidad de 3 × 3 es 3.', 'Una fila de ceros no suma.'] },
    { termino: 'matriz escalonada', formas: ['matriz escalonada', 'matrices escalonadas', 'escalonada', 'escalonadas'], def: 'Matriz en la que cada fila empieza con más ceros que la de arriba, o es toda de ceros.',
      simple: 'Una tabla en forma de escalera de ceros.', ver: ['rango'],
      ejemplos: ['[2, 1, 5; 0, 3, 1; 0, 0, 4].', 'Se llega restando filas, como en Gauss.', 'Sus filas de ceros quedan abajo.'] },
    { termino: 'matriz ampliada', formas: ['matriz ampliada', 'matrices ampliadas', 'ampliada'], def: 'La matriz de un sistema con la columna de los totales agregada a la derecha.',
      simple: 'Los números del sistema, con los totales incluidos.', ver: ['rango'],
      ejemplos: ['x + y = 2; 2x + 2y = 5 da [1, 1, 2; 2, 2, 5].', 'Tiene una columna más que la matriz.', 'Su rango dice si hay solución.'] },
  ];

  // ---------- Unidad ----------
  const LETRAS = {
    A: 'la primera matriz', B: 'la segunda matriz', C: 'una tercera matriz', I: 'la matriz identidad',
    X: 'la matriz que se busca en A·X = B', M: 'en el juego de la idea 5, la matriz que se arma',
    i: 'el número de la fila', j: 'el número de la columna',
    m: 'cuántas filas tiene una matriz (orden m × n)', n: 'cuántas columnas tiene una matriz; en una cuadrada, su orden',
    p: 'cuántas columnas tiene B en A de m × n por B de n × p; o un número del enunciado',
    a: 'el elemento a de [a, b; c, d] (o un número que se busca)', b: 'el elemento b de [a, b; c, d]', c: 'el elemento c de [a, b; c, d]', d: 'el elemento d de [a, b; c, d]',
    k: 'un número que multiplica a una matriz o a una fila, o un número que se busca',
    x: 'un número que se busca (la primera incógnita)', y: 'otro número que se busca (la segunda incógnita)', z: 'la tercera incógnita',
    a_ij: 'el elemento de A en la fila i y la columna j', b_ij: 'el elemento de B en la fila i y la columna j',
    F1: 'la fila 1', F2: 'la fila 2', F3: 'la fila 3',
  };
  const HISTORIA = {
    texto: 'Los determinantes aparecieron antes que las matrices: Seki en Japón y Leibniz en Europa los usaron para resolver sistemas. Recién en el siglo XIX Sylvester llamó «matriz» a la tabla y Cayley estudió cómo operar con ella. Una tabla de números no dice sola qué operación representa: por eso cada regla de esta unidad tiene su porqué.',
    pregunta: '¿Qué podría medir un solo número de una tabla?',
    fuente: { titulo: 'O’Connor y Robertson, Matrices and determinants — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/' },
  };
  const IDEAS = [casillas, transpuesta, filaPorColumna, determinante, inversaAdj, rangoIdea];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (regla
  // resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 4 no cambia).
  const normal = t => plano(t).replace(/\s+/g, ' ').replace(/[.?]$/, '').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  // Una matriz escrita en la prosa no se parte entre dos renglones (herramientas/ecuaciones-ancho.js, 3 dic): dentro de
  // sus corchetes, y en un paréntesis corto como (1/det A), los espacios pasan a ser duros; «A = [» tampoco se separa si la matriz es corta (una larga sí puede bajar entera al renglón siguiente).
  const NB = '\u00a0';
  const pegaTxt = t => t.replace(/\[[^\[\]]{0,48}\]|\([^()]{0,30}\)/g, g => g.length <= 24 ? g.replace(/ /g, NB) : g.replace(/([^;]) /g, `$1${NB}`)).replace(/ = (\[[^\]]*\])/g, (m, g) => g.length <= 24 ? `${NB}=${NB}${g}` : m).replace(/ = $/, `${NB}=${NB}`);
  const pegar = (o, vistos) => {
    if (typeof o === 'string') return pegaTxt(o);
    if (!o || typeof o !== 'object' || vistos.has(o)) return o;
    vistos.add(o);
    for (const k of Object.keys(o)) {
      if (typeof o[k] === 'function') {
        if (k === 'generar') { const g = o[k]; o[k] = s => pegar(g(s), new Set()); }
      } else o[k] = pegar(o[k], vistos);
    }
    return o;
  };
  pegar(IDEAS, new Set());
  pegar(GLOSARIO, new Set());
  return {
    unidad: 'algebra.matrices-y-determinantes',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/alg-matriz.js', '/nucleo/kit/piezas/ejes.js', '/plantillas/matrices/motor.js', '/nucleo/kit/piezas/alg-columnas-3d.js', '/nucleo/volumen3d.js', '/nucleo/kit/piezas/alg-volumen-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/app/sala/holo-barrio.js', '/contenido/escenas/algebra/matrices-y-determinantes.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LAB,
    glosario: GLOSARIO,
    glosarioSin: ['identidad'],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'cajas-volumen': ['determinante-area'],
      'caja-columnas': ['determinante-area'],
      'columnas-libres': ['determinante-area'],
      'adjunta-inversa': ['inversa-adjunta'],
      'rango-libre': ['rango'],
    },
    ideas: IDEAS,
  };
});
