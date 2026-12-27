/*
 * Teoría de «Sucesiones y series» (algebra.sucesiones-y-series), última unidad de la rama de funciones de Álgebra.
 *
 * Etapa 19 del método (23 dic 2026; docs/etapa19/propuesta-algebra-sucesiones.md, con sus «Decisiones tomadas»): seis
 * ideas. Cinco conservan su id (cuatro con otra Predice; `serie-geometrica` conserva la suya), sale `gauss` (la suma de
 * una aritmética es de Aritmética) y entra `suma-parcial`. El avance se ajusta en nucleo/avance.js, REHECHAS_E6, marcas
 * prediccionSYS y estudiadaSYS.
 *   1 «Tres términos en progresión» (`progresiones`: 2a₂ = a₁ + a₃ y a₂² = a₁ · a₃, con incógnitas)
 *   2 «La suma hasta el lugar n» (`suma-parcial`: aₙ = Sₙ − Sₙ₋₁, a₁ = S₁, aₘ + … + aₙ = Sₙ − Sₘ₋₁)
 *   3 «Lo de en medio se cancela» (`telescopica`: bₖ − bₖ₊₁ y 1/(k(k + p)) = (1/p)(1/k − 1/(k + p)))
 *   4 «Hacia dónde va una sucesión» (`limite`: converger, acotada y creciente, cocientes de polinomios en n y rⁿ)
 *   5 «Cada término sale del anterior» (`recurrencia`: aₙ₊₁ = αaₙ + β y su valor fijo L = β/(1 − α); Fibonacci)
 *   6 «La suma infinita es un límite» (`serie-geometrica`: condición necesaria, armónica, colas y dos series)
 *
 * Lo que se da por sabido de «Sucesiones y series numéricas» (Aritmética, en requiere, calidad 2): el término de lugar
 * n de una aritmética y de una geométrica, la suma de una aritmética, Σ y las sumas notables, y la suma infinita de una
 * geométrica con |r| < 1. Van en los Datos de cada ejercicio que los usa; aquí no se enseñan otra vez.
 *
 * Letras (la tabla entera va en `letras`): aₙ el término de lugar n (a₁ el primero), n el lugar, m otro lugar, k el lugar
 * que recorre una suma, d la diferencia, r la razón, Sₙ la suma de los n primeros y S la de una serie, L el límite o
 * valor fijo, α y β los números de una recurrencia lineal, bₖ la lista auxiliar de la telescópica, x la incógnita.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta, «Notación»), en la tabla COLORES (def.colores):
 *   - naranja (c-o): el término (aₙ, a₁ y los términos dados);
 *   - turquesa (c-i): el paso o factor (d, r, α);
 *   - violeta (c-f): lo que se pide (Sₙ, S, L y la incógnita x);
 *   - tinta: n, k, β, bₖ y lo que se pide con «?». Nunca carmín ni verde (la prueba propia lo comprueba).
 * Nada antes de Predice de cada idea (Lee, juego, misión, leyenda, glosario de la idea) dice su respuesta (prueba propia).
 *
 * Errores: los de docs/investigacion/etapa22/algebra.sucesiones-y-series.md §3 (TER, SAL, ADI, SIG, MON, ACO, FIN, CER,
 * INF, CAN, con su estado: casi todos hipótesis de diseño, CAN documentado), AL34 (aₙ₊₁ leído como aₙ + 1, documentado:
 * BA22) y TAL-* (hipótesis de diseño; los de cada idea en su comentario). Práctica: plantillas/sucesiones-practica/
 * (formato «predicciones», tipos por idea). La escena «La torre de fichas» (sucesiones) va a «Más mesas del tema».
 * Cuentas de los ejemplos rehechas aparte (SCRATCH de la etapa 19, cuentas-ejemplos.js: fracciones exactas, sin el
 * código de la unidad); «Ahora tú» y «Así se resuelve», en la prueba propia (400 semillas, por otro camino).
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
    r.noCero = (lo, hi) => { let v = 0; while (v === 0) v = lo + Math.floor(r() * (hi - lo + 1)); return v; };
    return r;
  }
  function distintas(ops) {
    const vistos = new Set(), out = [];
    for (const o of ops) { if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue; const t = Kit.plano(o.texto); if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue; vistos.add(t); out.push(o); }
    return out;
  }
  // Las alternativas van en tinta (como en Binomio de Newton): el color queda en la solución.
  const ops = lista => distintas(lista).slice(0, 4).map(o => Object.assign({}, o, { texto: Kit.plano(o.texto) }));
  // Un caso de un tipo: el constructor devuelve null si el sorteo no sirve, y se sortea otro.
  function caso(fn, r, cuatro) {
    for (let i = 0; i < 400; i++) {
      const c = fn(r);
      if (c && (!cuatro || ops([{ texto: c.bien }, ...c.malas]).length >= 4)) return c;
    }
    throw new Error(`${fn.name}: no salió un caso que sirva`);
  }
  // «Ahora tú» y «Así se resuelve» salen del mismo caso: la pregunta con sus opciones, o el resuelto paso a paso.
  const alumno = c => ({ pregunta: c.preg, datos: c.datos, opciones: ops([{ id: 'c', texto: c.bien, correcta: true }, ...c.malas]), solucion: c.sol, _v: c.v });
  const resuelto = c => ({ enunciado: c.preg, datos: c.datos, pasos: c.pasos, respuesta: c.resp, _v: c.v });

  // ---------- Números: fracciones exactas ----------
  const mcd = (x, y) => { x = Math.abs(x); y = Math.abs(y); while (y) [x, y] = [y, x % y]; return x || 1; };
  // fr(9, 10) → «9/10»; fr(4, 2) → «2»; fr(−3, 6) → «−1/2».
  const fr = (num, den = 1) => { if (den < 0) { num = -num; den = -den; } const g = mcd(num, den); num /= g; den /= g; return den === 1 ? f(num, 0) : `${num < 0 ? '−' : ''}${Math.abs(num)}/${den}`; };
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '−': '₋', '-': '₋' };
  const sub = k => String(k).split('').map(c => SUB[c] || c).join('');
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ', '+': '⁺', '−': '⁻' };
  const sup = k => String(k).split('').map(c => SUP[c] || c).join('');
  const par = x => (x < 0 ? `(${f(x)})` : f(x));
  // Un polinomio en n escrito sin «1n», sin «+ −» ni términos 0: pol([3, −1, 2]) → «3n² − n + 2».
  function pol(cs, letra = 'n') {
    const g = cs.length - 1, partes = [];
    cs.forEach((c, i) => {
      if (!c) return;
      const e = g - i, lit = e === 0 ? '' : e === 1 ? letra : `${letra}${sup(e)}`;
      const a = Math.abs(c), num = lit && a === 1 ? '' : f(a, 0);
      partes.push({ s: c < 0 ? '−' : '+', t: `${num}${lit}` });
    });
    if (!partes.length) return '0';
    return partes.map((p, i) => (i === 0 ? (p.s === '−' ? '−' : '') + p.t : ` ${p.s} ${p.t}`)).join('');
  }
  // «se le suma 3», «se le resta 2» o «no cambia».
  const cambio = k => (k === 0 ? 'no cambia' : k > 0 ? `se le suma ${k}` : `se le resta ${-k}`);

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'término': 'o', 'paso o factor': 'i', 'lo que se pide': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const TE = ficha('término'), PF = ficha('paso o factor'), PI = ficha('lo que se pide');
  const an = k => ({ sub: [TE('a'), String(k)] });
  const Sn = k => ({ sub: [PI('S'), String(k)] });
  const n = 'n', L = PI('L'), dd = PF('d'), pp = PF('p'), rr = PF('r'), al = PF('α');
  const bk = k => ({ sub: ['b', String(k)] });
  // La letra de una alternativa, en negrita y en tinta (Gerson, mesa del 17 nov). El U+2060 (invisible) queda para que la
  // letra no se lea como variable.
  const letra = X => ({ negrita: `${X}⁠` });
  const SEP = ';   ';   // separa dos igualdades (un «·» se leería como producto: molde §2)
  const SIG = (hasta, desde = 'k = 1') => ({ sup: [{ sub: ['Σ', desde] }, String(hasta)] });
  const AS = datos => ({ pieza: 'arit-sucesion', datos, estado: {} });
  const TB = datos => ({ pieza: 'alg-tabla', datos, estado: {} });
  const EJ = datos => ({ pieza: 'ejes', datos, estado: {} });
  // Ejes con un paso redondo para cualquier rango.
  const pasoRedondo = sp => [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].find(p => sp / p <= 6) || 5000;
  const ejesR = (xmax, ymin, ymax, extra = {}, y = {}) => {
    const lo = Math.min(0, ymin), hi = Math.max(0, ymax), paso = pasoRedondo(hi - lo || 1);
    return Object.assign({
      x: { min: 0, max: xmax, paso: xmax > 30 ? 10 : xmax > 12 ? 2 : 1, nombre: 'n', decimales: 0 },
      y: Object.assign({ min: Math.floor(lo / paso) * paso, max: Math.ceil(hi / paso) * paso || paso, paso, nombre: 'aₙ', decimales: paso < 1 ? 1 : 0, color: 'o' }, y),
    }, extra);
  };
  // Gesto directo (docs/teoria.md §4b): manijas en coordenadas de la pieza, con la inversa lineal de su escala.
  const invLineal = (escala, p, q) => px => p + (px - escala(p)) * (q - p) / (escala(q) - escala(p));
  const PIEZA = id => Kit.piezas[id];
  const lienzoDe = datos => { const g = PIEZA('ejes').geometria(datos); return { X: g.X, Y: g.Y, aX: invLineal(g.X, datos.x.min, datos.x.max), aY: invLineal(g.Y, datos.y.min, datos.y.max) }; };
  const ejes = (xmax, ymin, ymax, extra) => {
    const sp = ymax - ymin, paso = sp > 600 ? 200 : sp > 60 ? 20 : sp > 25 ? 10 : sp > 10 ? 5 : sp > 4 ? 1 : 0.5;
    return Object.assign({
      x: { min: 0, max: xmax, paso: xmax > 30 ? 10 : xmax > 12 ? 2 : 1, nombre: 'n', decimales: 0 },
      y: { min: Math.floor(ymin / paso) * paso, max: Math.ceil(ymax / paso) * paso, paso, nombre: 'aₙ', decimales: paso < 1 ? 1 : 0, color: 'o' },
    }, extra);
  };

  // ---------- Idea 1: tres términos seguidos en progresión ----------
  // Cambia: las tres pilas de monedas · Permanece: una pila por día · Progresa: los dos pasos, que se igualan · Se
  // reserva: el medio de una geométrica, que no está en la mitad (Predice) · Debe verse: en la aritmética el medio está
  // en la mitad de los extremos; en la geométrica, no.
  // Errores: TAL-MEDIO-ARIT (el medio de una geométrica tomado como la mitad: hipótesis de diseño, investigación §3, SIG),
  // TAL-CUADRADO-SUMA ((x + p)² leído x² + p²: hipótesis de diseño), TAL-TERMINO-POR-X (responde un término en vez de x),
  // SAL (un salto de más o de menos: investigación §3, hipótesis de diseño).
  const pilas = (ns, extra = {}) => AS(Object.assign({ objeto: 'pilas', pilas: ns.map((x, i) => (x === null
    ? { n: 0, etiqueta: `día ${i + 1}`, cuenta: '?', tono: 'hueco' }
    : { n: x, etiqueta: `día ${i + 1}`, cuenta: [[f(x, 0), 'o', 700]], tono: 'o' })) }, extra));
  const sg = x => (x < 0 ? `−${-x}` : `+${x}`);
  const DP = {
    pa: ['En una progresión aritmética, cada término es el anterior más un mismo número d'],
    pg: ['En una progresión geométrica, cada término es el anterior por un mismo número r'],
    cuad: '(x + a)² = x² + 2ax + a²',
    tres: 'Tres términos seguidos de una aritmética se pueden escribir x − d, x y x + d',
    gen: ['En una aritmética, ', an('n'), ' = ', an('1'), ' + (n − 1)', dd],
  };
  // Ahora tú 1 (tipo 0): tres expresiones en x que forman una aritmética.
  function casoPaX(r) {
    const x = r.ent(2, 12), p = r.noCero(-6, 6), q = r.noCero(-7, 7), w = 2 * q - p - x;
    if (!w || Math.abs(w) > 12) return null;
    const A = x + p, B = 2 * x + q, C = 4 * x + w;
    if (A === B) return null;
    const e1 = pol([1, p], 'x'), e2 = pol([2, q], 'x'), e3 = pol([4, w], 'x');
    const mitad = fr(q - p - w, 3), dif = B - A;
    return {
      preg: [`¿Para qué valor de x los números ${e1}, ${e2} y ${e3} son, en ese orden, términos seguidos de una progresión aritmética?`],
      datos: DP.pa,
      bien: f(x, 0),
      malas: [
        { id: 'mitad', texto: mitad, error: 'TAL-MEDIO-SIN-DOBLE', siFuera: `Igualar está bien, pero el medio se cuenta dos veces: 2(${e2}) = (${e1}) + (${e3}). Sin el 2 sale x = ${mitad}.` },
        { id: 'termino', texto: f(B, 0), error: 'TAL-TERMINO-POR-X', siFuera: `${f(B, 0)} es el término del medio, ${e2} con x = ${x}. Piden x, no el término.` },
        { id: 'dif', texto: f(dif, 0), error: 'TAL-TERMINO-POR-X', siFuera: `${f(dif, 0)} es la diferencia d entre dos términos seguidos. Piden x.` },
      ],
      sol: { texto: 'En una aritmética, el doble del medio es la suma de los extremos.', ecuacion: [`2(${e2}) = (${e1}) + (${e3})`, SEP, PI('x'), ` = ${f(x, 0)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden x para que ${e1}, ${e2} y ${e3} vayan seguidos en una aritmética.` },
        { tipo: 'regla', texto: 'En tres términos seguidos de una aritmética, el doble del medio es la suma de los extremos.', ecuacion: ['2', an('2'), ' = ', an('1'), ' + ', an('3')] },
        { tipo: 'cuentas', texto: 'Se reemplaza cada término por su expresión y se despeja x.', ecuacion: [`${pol([4, 2 * q], 'x')} = ${pol([5, p + w], 'x')}`, SEP, PI('x'), ` = ${f(x, 0)}`] },
        { tipo: 'sentido', texto: `Con x = ${x}, los términos son ${f(A, 0)}, ${f(B, 0)} y ${f(C, 0)}: suben ${f(dif, 0)} y ${f(C - B, 0)}. Cuadra.` },
      ],
      resp: [PI('x'), ` = ${f(x, 0)}`],
      v: { tipo: 'pa-x', exps: [[1, p], [2, q], [4, w]] },
    };
  }
  // Ahora tú 1 (tipo 1): x, x + p y x + q en geométrica.
  function casoPgX(r) {
    const p = r.ent(2, 6), divs = [];
    for (let d = 1; d <= p * p; d++) if ((p * p) % d === 0 && d !== p) divs.push(d);
    const x = r.uno(divs), q = 2 * p + (p * p) / x;
    if (q > 30) return null;
    const cuad = fr(p * p, q), razon = fr(x + p, x);
    return {
      preg: [`Los números x, x + ${p} y x + ${q} son, en ese orden, términos seguidos de una progresión geométrica. ¿Cuánto vale x?`],
      datos: [DP.pg[0], DP.cuad],
      bien: f(x, 0),
      malas: [
        { id: 'cuad', texto: cuad, error: 'TAL-CUADRADO-SUMA', siFuera: `Usar el medio al cuadrado está bien, pero (x + ${p})² no es x² + ${p * p}: falta el término 2 · ${p}x. Sin él sale x = ${cuad}.` },
        { id: 'razon', texto: razon, error: 'TAL-TERMINO-POR-X', siFuera: `${razon} es la razón r, el segundo término entre el primero. Piden x.` },
        { id: 'medio', texto: f(x + p, 0), error: 'TAL-TERMINO-POR-X', siFuera: `${f(x + p, 0)} es el término del medio, x + ${p}. Piden x.` },
      ],
      sol: { texto: 'En una geométrica, el medio al cuadrado es el producto de los extremos.', ecuacion: [`(x + ${p})² = x(x + ${q})`, SEP, PI('x'), ` = ${f(x, 0)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden x para que x, x + ${p} y x + ${q} vayan seguidos en una geométrica.` },
        { tipo: 'regla', texto: 'En tres términos seguidos de una geométrica, el medio al cuadrado es el producto de los extremos.', ecuacion: [{ sup: [an('2'), '2'] }, ' = ', an('1'), ' · ', an('3')] },
        { tipo: 'cuentas', texto: `Al desarrollar, los x² se cancelan y queda una ecuación de primer grado.`, ecuacion: [`x² + ${2 * p}x + ${p * p} = x² + ${q}x`, SEP, PI('x'), ` = ${f(x, 0)}`] },
        { tipo: 'sentido', texto: `Con x = ${x}, los términos son ${f(x, 0)}, ${f(x + p, 0)} y ${f(x + q, 0)}, y cada uno es el anterior por ${razon}. Cuadra.` },
      ],
      resp: [PI('x'), ` = ${f(x, 0)}`],
      v: { tipo: 'pg-x', p, q },
    };
  }
  // Ahora tú 1 (tipo 2): dos términos de una aritmética dan otro.
  function casoDos(r) {
    const a1 = r.ent(-6, 12), d = r.noCero(-5, 7), m = r.ent(2, 6), nn = m + r.ent(3, 8), k = nn + r.ent(4, 12);
    const A = a1 + (m - 1) * d, B = a1 + (nn - 1) * d, bien = a1 + (k - 1) * d;
    if (A === 0 || B === 0) return null;
    const prop = fr(A * k, m);
    return {
      preg: ['En una progresión aritmética, ', an(m), ` = ${f(A, 0)} y `, an(nn), ` = ${f(B, 0)}. ¿Cuánto vale `, an(k), '?'],
      datos: [DP.gen],
      bien: f(bien, 0),
      malas: [
        { id: 'mas', texto: f(bien + d, 0), error: 'SAL', siFuera: `d = ${f(d, 0)} está bien, pero del lugar ${nn} al ${k} hay ${k - nn} saltos, no ${k - nn + 1}.` },
        { id: 'menos', texto: f(bien - d, 0), error: 'SAL', siFuera: `d = ${f(d, 0)} está bien, pero del lugar ${nn} al ${k} hay ${k - nn} saltos, no ${k - nn - 1}.` },
        { id: 'prop', texto: prop, error: 'TAL-PROPORCION', siFuera: `Eso supone que el término crece en proporción al lugar, como si a₁ fuera igual a d. Aquí no lo es.` },
      ],
      sol: { texto: `Entre los lugares ${m} y ${nn} hay ${nn - m} saltos de d.`, ecuacion: [dd, ` = (${f(B, 0)} − ${par(A)}) ÷ ${nn - m} = ${f(d, 0)}`, SEP, an(k), ` = ${f(B, 0)} + ${k - nn} · ${par(d)} = `, PI(f(bien, 0))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', an(k), `, el término de lugar ${k}.`] },
        { tipo: 'regla', texto: 'En una aritmética, cada salto de un lugar al siguiente suma d: de un lugar a otro hay tantos saltos como lugares avanza.' },
        { tipo: 'datos', texto: `Del lugar ${m} al ${nn} hay ${nn - m} saltos.`, ecuacion: [`${nn - m}`, dd, ` = ${f(B, 0)} − ${par(A)} = ${f(B - A, 0)}`, SEP, dd, ` = ${f(d, 0)}`] },
        { tipo: 'cuentas', texto: `Del lugar ${nn} al ${k} hay ${k - nn} saltos más.`, ecuacion: [an(k), ` = ${f(B, 0)} + ${k - nn} · ${par(d)} = `, PI(f(bien, 0))] },
        { tipo: 'sentido', texto: `Desde el lugar ${m} también sale: ${f(A, 0)} + ${k - m} · ${par(d)} = ${f(bien, 0)}. Cuadra.` },
      ],
      resp: [an(k), ' = ', PI(f(bien, 0))],
      v: { tipo: 'dos', m, nn, k, A, B },
    };
  }
  // Ahora tú 1 (tipo 3, de examen): tres en aritmética que, al sumarles números, quedan en geométrica (el tipo que la
  // investigación atribuye a San Marcos 2024-I, área D; propio, sin copiarlo).
  function casoPaPg(r, menor = false) {
    const b = r.ent(2, 6), q = r.uno([2, 3]), G = [b, b * q, b * q * q];
    const s = r.ent(4, 12), d = r.ent(1, 6);
    const P = [s - d, s, s + d], add = G.map((g, i) => g - P[i]);
    if (P[0] <= 0 || add.some(x => x < 1 || x > 15)) return null;
    // Unicidad: (s + q)² = (s − d + p)(s + d + w) es de segundo grado en d; la otra raíz no debe dar otra respuesta válida.
    const [p, qq, w] = add, M = s + qq;
    // −d² + d(p − w) + (s + p)(s + w) − M² = 0, o sea d² + (w − p)d − ((s + p)(s + w) − M²) = 0
    const B2 = w - p, C2 = -((s + p) * (s + w) - M * M), otra = -B2 - d;
    if (d * d + B2 * d + C2 !== 0) return null;
    if (otra > 0 && s - otra > 0) return null;
    const R = menor ? s - d : s + d, pide = menor ? 'menor' : 'mayor';
    return {
      preg: [`Tres números en progresión aritmética creciente suman ${3 * s}. Si al primero se le suma ${p}, al segundo ${qq} y al tercero ${w}, quedan en progresión geométrica. ¿Cuál es el ${menor ? 'menor' : 'mayor'} de los tres números iniciales?`],
      datos: [DP.tres, 'En tres términos seguidos de una geométrica, el medio al cuadrado es el producto de los extremos'],
      bien: f(R, 0),
      malas: [
        { id: 'medio', texto: f(s, 0), error: 'TAL-TERMINO-POR-X', siFuera: `${s} es el del medio: la suma ${3 * s} entre 3. Piden el ${pide}.` },
        { id: 'despues', texto: f(menor ? G[0] : G[2], 0), error: 'TAL-TERMINO-POR-X', siFuera: `${menor ? G[0] : G[2]} es el ${pide} después de sumarle ${menor ? p : w}. Piden el número inicial.` },
        { id: 'otro', texto: f(menor ? s + d : s - d, 0), error: 'TAL-TERMINO-POR-X', siFuera: `${menor ? s + d : s - d} es el ${menor ? 'mayor' : 'menor'} de los tres. Piden el ${pide}.` },
        { id: 'd', texto: f(d, 0), error: 'TAL-TERMINO-POR-X', siFuera: `${d} es la diferencia d. Piden el ${pide} de los tres números.` },
      ],
      sol: { texto: `Los números son ${s} − d, ${s} y ${s} + d; con lo sumado quedan ${s + p} − d, ${M} y ${s + w} + d.`, ecuacion: [`${M}² = (${s + p} − d)(${s + w} + d)`, SEP, dd, ` = ${d}`, SEP, `${s} ${menor ? '−' : '+'} ${d} = `, PI(f(R, 0))] },
      pasos: [
        { tipo: 'pide', texto: `Piden el ${pide} de tres números en aritmética que, cambiados, quedan en geométrica.` },
        { tipo: 'datos', texto: `Si suman ${3 * s}, el del medio es ${3 * s} ÷ 3 = ${s}; son ${s} − d, ${s} y ${s} + d. Después de sumar: ${s + p} − d, ${M} y ${s + w} + d.` },
        { tipo: 'regla', texto: 'En la geométrica, el medio al cuadrado es el producto de los extremos.', ecuacion: [`${M}² = (${s + p} − d)(${s + w} + d)`] },
        { tipo: 'cuentas', texto: `Al desarrollar sale una ecuación de segundo grado en d; la raíz positiva, porque la aritmética crece, es d = ${d}.`, ecuacion: [`${s} ${menor ? '−' : '+'} ${d} = `, PI(f(R, 0))] },
        { tipo: 'sentido', texto: `Los números son ${s - d}, ${s} y ${s + d}; con lo sumado quedan ${G.join(', ')}, que van multiplicando por ${q}. Cuadra.` },
      ],
      resp: [PI(f(R, 0))],
      v: { tipo: 'pa-pg', suma: 3 * s, add, menor },
    };
  }
  const EJEMPLOS_PROGRESIONES = [
    { nivel: 1, titulo: 'El término del medio',
      enunciado: ['Los números 7, ', an('2'), ' y 19 son términos seguidos de una progresión aritmética. ¿Cuánto vale ', an('2'), '?'],
      datos: DP.pa,
      figura: pilas([7, null, 19]),
      solucion: [{ texto: 'En una aritmética, el doble del medio es la suma de los extremos.', ecuacion: ['2', an('2'), ' = 7 + 19 = 26'] },
        { texto: 'Se divide entre 2.', ecuacion: [an('2'), ' = 26 ÷ 2 = ', PI('13')] }],
      respuesta: [PI('13')] },
    { nivel: 1, titulo: 'El medio de una geométrica',
      enunciado: ['Los números 5, ', an('2'), ' y 45 son términos seguidos de una progresión geométrica de razón positiva. ¿Cuánto vale ', an('2'), '?'],
      datos: DP.pg,
      solucion: [{ texto: 'En una geométrica, el medio al cuadrado es el producto de los extremos.', ecuacion: [{ sup: [an('2'), '2'] }, ' = 5 · 45 = 225'] },
        { texto: 'Con razón positiva, el medio es positivo.', ecuacion: [an('2'), ' = √225 = ', PI('15')] }],
      respuesta: [PI('15')] },
    { nivel: 1, titulo: 'Volver al primero',
      enunciado: ['En una progresión aritmética, ', an('3'), ' = 11 y ', an('4'), ' = 17. ¿Cuánto vale ', an('1'), '?'],
      datos: DP.pa,
      solucion: [{ texto: 'Dos términos seguidos dan la diferencia.', ecuacion: [dd, ' = 17 − 11 = 6'] },
        { texto: 'Del lugar 3 al lugar 1 se retroceden dos saltos.', ecuacion: [an('1'), ' = 11 − 2 · 6 = ', PI('−1')] }],
      respuesta: [PI('−1')] },
    { nivel: 1, titulo: '¿Cuál de las dos?',
      enunciado: ['Los números 2, 6 y 18, en ese orden, ¿forman una progresión aritmética, una geométrica o ninguna?'],
      datos: [DP.pa[0], DP.pg[0]],
      solucion: [{ texto: 'Aritmética pediría que el doble del medio sea la suma de los extremos. No se cumple.', ecuacion: ['2 · 6 = 12', SEP, '2 + 18 = 20'] },
        { texto: 'Geométrica pide que el medio al cuadrado sea el producto de los extremos. Se cumple: la razón es 3.', ecuacion: ['6² = 36', SEP, '2 · 18 = 36'] }],
      respuesta: [PI('geométrica')] },
    { nivel: 1, titulo: 'Las monedas del martes',
      enunciado: ['Lucía junta 6 monedas el lunes y 14 el miércoles. Cada día junta la misma cantidad más que el día anterior. ¿Cuántas juntó el martes?'],
      datos: ['Lunes, martes y miércoles son días seguidos'],
      figura: pilas([6, null, 14]),
      solucion: [{ texto: 'Las tres cantidades forman una aritmética: el martes es el medio.', ecuacion: ['2', an('2'), ' = 6 + 14 = 20'] },
        { texto: 'Se divide entre 2.', ecuacion: [an('2'), ' = 20 ÷ 2 = ', PI('10')] }],
      respuesta: [PI('10 monedas')] },
    { nivel: 2, titulo: 'Con una incógnita',
      enunciado: ['¿Para qué valor de x los números x + 1, 3x − 2 y 4x + 1 son, en ese orden, términos seguidos de una progresión aritmética?'],
      datos: DP.pa,
      solucion: [{ texto: 'El doble del medio es la suma de los extremos.', ecuacion: ['2(3x − 2) = (x + 1) + (4x + 1)'] },
        { texto: 'Se desarrolla y se despeja x.', ecuacion: ['6x − 4 = 5x + 2', SEP, PI('x'), ' = 6'] },
        { texto: 'Con x = 6 salen 7, 16 y 25: suben 9 y 9.' }],
      respuesta: [PI('x'), ' = 6'] },
    { nivel: 2, titulo: 'Geométrica con incógnita',
      enunciado: ['Los números x, x + 6 y x + 24 son, en ese orden, términos seguidos de una progresión geométrica. ¿Cuánto vale x?'],
      datos: [DP.pg[0], DP.cuad],
      solucion: [{ texto: 'El medio al cuadrado es el producto de los extremos.', ecuacion: ['(x + 6)² = x(x + 24)'] },
        { texto: 'Al desarrollar, los x² se cancelan: queda 12x + 36 = 24x.', ecuacion: ['12x = 36', SEP, PI('x'), ' = 3'] },
        { texto: 'Con x = 3 salen 3, 9 y 27: cada uno es el anterior por 3.' }],
      respuesta: [PI('x'), ' = 3'] },
    { nivel: 2, titulo: 'Dos términos lejanos',
      enunciado: ['En una progresión aritmética, ', an('5'), ' = 23 y ', an('12'), ' = 51. ¿Cuánto vale ', an('20'), '?'],
      datos: [DP.gen],
      solucion: [{ texto: 'Del lugar 5 al 12 hay 7 saltos de d.', ecuacion: ['7', dd, ' = 51 − 23 = 28', SEP, dd, ' = 4'] },
        { texto: 'Del lugar 12 al 20 hay 8 saltos más.', ecuacion: [an('20'), ' = 51 + 8 · 4 = ', PI('83')] }],
      respuesta: [an('20'), ' = ', PI('83')] },
    { nivel: 2, titulo: 'Dos términos de una geométrica',
      enunciado: ['En una progresión geométrica, ', an('2'), ' = 6 y ', an('5'), ' = 162. ¿Cuánto vale ', an('1'), '?'],
      datos: [['En una geométrica, ', an('n'), ' = ', an('1'), ' · ', { sup: [rr, 'n − 1'] }]],
      solucion: [{ texto: 'Del lugar 2 al 5 hay tres multiplicaciones por r.', ecuacion: [{ sup: [rr, '3'] }, ' = 162 ÷ 6 = 27', SEP, rr, ' = 3'] },
        { texto: 'Del lugar 2 al 1 se deshace una multiplicación.', ecuacion: [an('1'), ' = 6 ÷ 3 = ', PI('2')] }],
      respuesta: [an('1'), ' = ', PI('2')] },
    { nivel: 2, titulo: 'Tres que suman',
      enunciado: ['Tres términos seguidos de una progresión aritmética suman 36, y el último es 20. ¿Cuál es el primero?'],
      datos: [DP.tres],
      solucion: [{ texto: 'Escritos como x − d, x y x + d, la suma es 3x.', ecuacion: ['3x = 36', SEP, 'x = 12'] },
        { texto: 'El último es 12 + d = 20, así que d = 8.', ecuacion: ['12 − 8 = ', PI('4')] }],
      respuesta: [PI('4')] },
    { nivel: 3, titulo: 'De aritmética a geométrica',
      enunciado: ['Tres números en progresión aritmética creciente suman 15. Si al primero se le suma 1, al segundo 3 y al tercero 9, quedan en progresión geométrica. ¿Cuál es el mayor de los tres números iniciales?'],
      alternativas: ['5', '16', '7', '3', '2'],
      datos: [DP.tres, 'En tres términos seguidos de una geométrica, el medio al cuadrado es el producto de los extremos'],
      solucion: [
        { texto: 'Los números son 5 − d, 5 y 5 + d. Con lo sumado quedan 6 − d, 8 y 14 + d.', ecuacion: ['8² = (6 − d)(14 + d)'] },
        { texto: 'Al desarrollar: d² + 8d − 20 = 0, con raíces 2 y −10. La aritmética crece, así que d = 2.', ecuacion: ['5 + 2 = ', PI('7')] },
        { texto: ['Los números son 3, 5 y 7, y quedan 4, 8 y 16. La ', letra('A'), ' da el del medio, 5; la ', letra('B'), ', el 16 ya cambiado.'] },
        { texto: ['La ', letra('D'), ' da el menor, 3, y la ', letra('E'), ' da d = 2.'] },
      ],
      respuesta: [letra('C'), ', ', PI('7')] },
    { nivel: 3, titulo: 'El medio con su signo',
      enunciado: ['En una progresión geométrica, ', an('1'), ' = 3 y ', an('3'), ' = 12. ¿Qué valores puede tener ', an('2'), '?'],
      alternativas: ['6 o −6', 'solo 6', '7,5', '36', '9'],
      datos: DP.pg,
      solucion: [
        { texto: 'El medio al cuadrado es el producto de los extremos.', ecuacion: [{ sup: [an('2'), '2'] }, ' = 3 · 12 = 36'] },
        { texto: 'Hay dos números con cuadrado 36. Con r = 2 sale 3, 6, 12; con r = −2 sale 3, −6, 12.', ecuacion: [an('2'), ' = ', PI('6 o −6')] },
        { texto: ['La ', letra('B'), ' olvida la razón negativa. La ', letra('C'), ' toma la mitad entre 3 y 12, que sirve en una aritmética.'] },
        { texto: ['La ', letra('D'), ' se queda en el cuadrado, 36, y la ', letra('E'), ' resta 12 − 3 = 9.'] },
      ],
      respuesta: [letra('A'), ', ', PI('6 o −6')] },
    { nivel: 3, titulo: 'Una raíz que no sirve',
      enunciado: ['Los números x − 1, x + 1 y 2x + 2 son, en ese orden, términos seguidos de una progresión geométrica. ¿Cuánto vale x?'],
      alternativas: ['−1', '4', '−1 y 3', '2', '3'],
      datos: [DP.pg[0], 'En una geométrica ningún término es 0'],
      solucion: [
        { texto: 'El medio al cuadrado es el producto de los extremos; se saca el factor común x + 1.', ecuacion: ['(x + 1)² = (x − 1) · 2(x + 1)', SEP, '(x + 1)(3 − x) = 0'] },
        { texto: 'Salen x = −1 y x = 3. Con −1, los términos son −2, 0 y 0, y eso no es una geométrica. Con 3 salen 2, 4 y 8.', ecuacion: [PI('x'), ' = 3'] },
        { texto: ['La ', letra('A'), ' y la ', letra('C'), ' no descartan x = −1. La ', letra('B'), ' da el medio, 4, y la ', letra('D'), ', el primero, 2.'] },
      ],
      respuesta: [letra('E'), ', ', PI('x'), ' = 3'] },
    { nivel: 3, titulo: 'Lados en progresión',
      enunciado: ['Los lados de un triángulo rectángulo están en progresión aritmética, y el menor mide 9 cm. ¿Cuánto mide la hipotenusa?'],
      alternativas: ['12 cm', '15 cm', '3 cm', '36 cm', '5 cm'],
      datos: ['Tres números en progresión aritmética de diferencia d se escriben x, x + d y x + 2d', 'En un triángulo rectángulo, la hipotenusa al cuadrado es la suma de los cuadrados de los catetos', '(x + a)² = x² + 2ax + a²'],
      solucion: [
        { texto: 'Con el menor en 9, los lados miden 9, 9 + d y 9 + 2d. La hipotenusa es el lado mayor, 9 + 2d.', ecuacion: ['9² + (9 + d)² = (9 + 2d)²'] },
        { texto: 'Se desarrollan los cuadrados y se pasa todo a un lado.', ecuacion: ['81 + 81 + 18d + d² = 81 + 36d + 4d²', SEP, '3d² + 18d − 81 = 0'] },
        { texto: 'Se divide entre 3: d² + 6d − 27 = 0, que se factoriza (d + 9)(d − 3) = 0. La diferencia es positiva: d = 3, y los lados miden 9, 12 y 15.', ecuacion: ['9 + 2 · 3 = ', PI('15 cm')] },
        { texto: ['La ', letra('A'), ' da el otro cateto, 12, y la ', letra('C'), ', la diferencia, 3. La ', letra('D'), ' suma los tres lados: 36. La ', letra('E'), ' toma el triángulo de lados 3, 4 y 5 sin multiplicarlo por 3.'] },
      ],
      respuesta: [letra('B'), ', ', PI('15 cm')] },
    { nivel: 3, titulo: 'El término que falta',
      enunciado: ['En una progresión geométrica de razón positiva, ', an('2'), ' = 12 y ', an('4'), ' = 27. ¿Cuánto vale ', an('3'), '?'],
      alternativas: ['19,5', '15', '324', '18', '−18'],
      datos: DP.pg,
      solucion: [
        { texto: 'Los términos de lugar 2, 3 y 4 van seguidos: el medio al cuadrado es el producto de los extremos.', ecuacion: [{ sup: [an('3'), '2'] }, ' = 12 · 27 = 324'] },
        { texto: 'La razón es positiva, así que el término también.', ecuacion: [an('3'), ' = √324 = ', PI('18')] },
        { texto: ['La ', letra('A'), ' toma la mitad entre 12 y 27, que sirve en una aritmética. La ', letra('B'), ' resta 27 − 12.'] },
        { texto: ['La ', letra('C'), ' se queda en el cuadrado, y la ', letra('E'), ' tiene el signo que daría una razón negativa.'] },
      ],
      respuesta: [letra('D'), ', ', PI('18')] },
  ];
  const progresiones = {
    id: 'progresiones',
    titulo: 'Tres términos en progresión',
    pregunta: '¿Qué cumplen tres términos seguidos de una progresión?',
    temas: ['Progresiones aritméticas y geométricas'],
    pieza: 'arit-sucesion',
    aprendizaje: 'En tres términos seguidos de una aritmética, el doble del medio suma los extremos; en una geométrica, el medio al cuadrado es su producto.',
    actividad: 'Cambias tres pilas de monedas y buscas cuándo los dos pasos son iguales.',
    lee: {
      tarjetas: [
        { titulo: 'Una alcancía que crece', texto: 'Lucía guarda monedas de un sol: el lunes junta 4, el martes 7 y el miércoles 10. Cada pila tiene 3 monedas más que la anterior. La lista 4, 7, 10 es una sucesión: números puestos en orden, y cada uno es un término.',
          dibujo: pilas([4, 7, 10], { difs: ['+3', '+3'] }) },
        { titulo: 'Sumar o multiplicar', texto: ['Si cada término es el anterior más un mismo número d, la sucesión es una progresión aritmética. Si cada término es el anterior por un mismo número r, es una progresión geométrica. Al término de lugar n se le llama ', an('n'), '.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las tres pilas. Debajo se lee cuánto sube cada paso. Busca cuándo los dos pasos son iguales y mira dónde queda la pila del medio.' },
      ],
    },
    ejemplos: EJEMPLOS_PROGRESIONES,
    juega: {
      consigna: 'Cambia las monedas de los tres días. Debajo de las pilas se lee cuánto cambia de un día al siguiente.',
      mision: {
        texto: 'Con 5 monedas el primer día y 13 el tercero, iguala los dos pasos.',
        logrado: v => v.a1 === 5 && v.a3 === 13 && v.a2 === 9,
        bien: 'Listo: 5, 9 y 13 suben 4 y 4; el 9 queda en la mitad.',
      },
      voz: 'Dos pasos iguales: la lista avanza siempre igual.',
      leyenda: [
        { s: an('1'), t: 'monedas del primer día' },
        { s: an('2'), t: 'monedas del segundo día' },
        { s: an('3'), t: 'monedas del tercer día' },
      ],
      controles: [
        { id: 'a1', etiqueta: 'a₁', min: 1, max: 16, paso: 1, inicio: 4, decimales: 0, color: 'c-o' },
        { id: 'a2', etiqueta: 'a₂', min: 1, max: 16, paso: 1, inicio: 7, decimales: 0, color: 'c-o' },
        { id: 'a3', etiqueta: 'a₃', min: 1, max: 16, paso: 1, inicio: 10, decimales: 0, color: 'c-o' },
      ],
      dibujo: v => pilas([v.a1, v.a2, v.a3], { difs: [sg(v.a2 - v.a1), sg(v.a3 - v.a2)] }),
      lectura: v => [an('2'), ' − ', an('1'), ` = ${f(v.a2 - v.a1, 0)}`, SEP, an('3'), ' − ', an('2'), ` = ${f(v.a3 - v.a2, 0)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En una progresión geométrica de razón positiva, el primer término es 4 y el tercero es 16. ¿Cuál es el segundo?',
      datos: ['En una progresión geométrica, cada término es el anterior por un mismo número r, la razón', 'Primer término: 4', 'Tercer término: 16'],
      voz: 'En una geométrica, cada paso multiplica por el mismo número.',
      opciones: [
        { id: 'c', texto: '8', correcta: true },
        { id: 'mitad', texto: '10', error: 'TAL-MEDIO-ARIT', siFuera: 'El 10 queda en la mitad de 4 y 16, y eso sirve en una aritmética. Aquí se multiplica: de 4 a 10 es por 2,5, y 10 · 2,5 = 25, no 16.' },
        { id: 'resta', texto: '12', error: 'TAL-TERMINO-POR-X', siFuera: 'Lo que separa al 16 del 4 es 12, pero eso no es un término: el segundo término va entre los dos.' },
        { id: 'sigue', texto: '32', error: 'TAL-TERMINO-POR-X', siFuera: 'El 32 iría después del 16, no entre el 4 y el 16. Se pide el término del medio.' },
      ],
      dibujo: pilas([4, null, 16]),
      revelar: pilas([4, 8, 16], { difs: ['× 2', '× 2'] }),
      coincide: 'Coincide: de 4 a 8 y de 8 a 16 se multiplica por 2. El medio al cuadrado, 64, es igual a 4 · 16.',
      noCoincide: 'Revisemos: en una geométrica no se suma lo mismo, se multiplica por lo mismo. ¿Por qué número se multiplica dos veces para ir de 4 a 16?',
    },
    mira: {
      haz: ['Pon los números y halla r', 'Halla el segundo término', 'Usa el atajo del medio', 'Prueba con una aritmética'],
      pieza: 'alg-tabla',
      datos: {
        columnas: ['a₁', 'a₂', 'a₃'], colorCol: ['o', 'o', 'o'],
        filas: [
          ['4', { t: '8', color: 'f', fuerte: true, desde: 2 }, '16'],
          [{ t: '' }, { t: '× r', desde: 1 }, { t: '× r', desde: 1 }],
        ],
        rotulosFila: ['términos', 'pasos'],
        alt: 'Tabla: términos 4, el segundo por hallar y 16; debajo, cada paso multiplica por r',
      },
      voz: 'Dos pasos iguales, pero de multiplicar.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Del primer término al tercero hay dos pasos, y cada uno multiplica por r.', ecuacion: [an('3'), ' = ', an('1'), ' · ', { sup: [rr, '2'] }] },
        { estado: { corte: 1 }, texto: 'Con los números: 16 = 4 · r². La razón es positiva.', ecuacion: [{ sup: [rr, '2'] }, ' = 16 ÷ 4 = 4', SEP, rr, ' = 2'] },
        { estado: { corte: 2 }, texto: 'El segundo término es el primero por 2.', ecuacion: [an('2'), ' = 4 · 2 = ', PI('8')] },
        { estado: { corte: 2 }, texto: 'Hay un atajo sin buscar r: el medio al cuadrado es el producto de los extremos.', ecuacion: ['8² = 64', SEP, '4 · 16 = 64'] },
        { estado: { corte: 2 }, texto: 'En una aritmética pasa lo mismo con sumas: el doble del medio es la suma de los extremos.', ecuacion: ['2', an('2'), ' = ', an('1'), ' + ', an('3')] },
      ],
    },
    regla: {
      texto: 'Si a₁, a₂ y a₃ son términos seguidos de una progresión aritmética, el doble del medio es la suma de los extremos. Si son de una geométrica, el medio al cuadrado es el producto de los extremos.',
      ecuacion: ['2', an('2'), ' = ', an('1'), ' + ', an('3'), SEP, { sup: [an('2'), '2'] }, ' = ', an('1'), ' · ', an('3')],
      condicion: 'los tres términos van seguidos. En la geométrica, el medio puede ser positivo o negativo: su signo lo decide la razón.',
      voz: 'Suma con suma, producto con producto.',
    },
    resuelve: { generar(s) { const r = azar(s + 900); return resuelto(caso([casoPaX, casoPgX, casoDos, x => casoPaPg(x, true)][s % 4], r, true)); } },
    ahoraTu: {
      voz: 'Escribe la condición del medio y despeja.',
      generar(s) { const r = azar(s + 31); return alumno(caso([casoPaX, casoPgX, casoDos, casoPaPg][s % 4], r, true)); },
    },
  };

  // ---------- Idea 2: la suma hasta el lugar n ----------
  // Cambia: cuántas filas se cuentan · Permanece: la gradería (fila k: 2k + 3 asientos) · Progresa: el total, fila por
  // fila · Se reserva: una fila desde la fórmula del total (Predice) · Debe verse: Sₙ es lo acumulado; aₙ, lo que agrega
  // la fila n.
  // Errores: TER (tomar Sₙ por aₙ: investigación §3, hipótesis de diseño), SAL (la resta corre un lugar: Sₙ − Sₘ en vez
  // de Sₙ − Sₘ₋₁), TAL-PROMEDIO (Sₙ ÷ n tomado por aₙ), TAL-FORMULA-N1 (la fórmula de aₙ usada también en n = 1, cuando
  // Sₙ tiene número suelto), TAL-RESTA-PARCIAL (Sₙ₋₁ escrito sin su número suelto). Todos hipótesis de diseño.
  const grad = (ns, extra = {}) => AS(Object.assign({ objeto: 'graderia', filas: ns.map((x, i) => (x === null
    ? { n: 0, etiqueta: `fila ${i + 1}`, cuenta: '?', tono: 'hueco' }
    : { n: x, etiqueta: `fila ${i + 1}`, cuenta: [[f(x, 0), 'o', 700]], tono: 'o' })) }, extra));
  const SP = {
    def: ['Sₙ es la suma de los n primeros términos: ', Sn('n'), ' = ', an('1'), ' + ', an('2'), ' + … + ', an('n')],
    sig: 'Σ manda sumar la expresión con k = 1, 2, 3, … hasta el número de arriba',
  };
  const Sq = (p, q, c, x) => p * x * x + q * x + c;
  const SqTxt = (p, q, c = 0) => pol([p, q, c]);
  // Ahora tú 2 (tipo 0): un término desde Sₙ = pn² + qn.
  function casoTermino(r) {
    const p = r.ent(1, 4), q = r.ent(-3, 6), m = r.ent(5, 12);
    const S = x => Sq(p, q, 0, x), bien = S(m) - S(m - 1);
    if (S(1) <= 0) return null;
    const prom = fr(S(m), m);
    return {
      preg: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ` = ${SqTxt(p, q)}. ¿Cuánto vale `, an(m), '?'],
      datos: [SP.def],
      bien: f(bien, 0),
      malas: [
        { id: 'total', texto: f(S(m), 0), error: 'TER', siFuera: `${f(S(m), 0)} es la suma de los ${m} primeros términos, S${sub(m)}. Piden solo el término de lugar ${m}.` },
        { id: 'sig', texto: f(S(m + 1) - S(m), 0), error: 'SAL', siFuera: `Restar dos sumas está bien, pero S${sub(m + 1)} − S${sub(m)} da el término de lugar ${m + 1}. Para el de lugar ${m} se resta S${sub(m)} − S${sub(m - 1)}.` },
        { id: 'prom', texto: prom, error: 'TAL-PROMEDIO', siFuera: `${prom} es S${sub(m)} ÷ ${m}, el promedio de los ${m} primeros términos. Los términos no son todos iguales.` },
      ],
      sol: { texto: `El término de lugar ${m} es lo que se agrega al pasar de S${sub(m - 1)} a S${sub(m)}.`, ecuacion: [an(m), ' = ', Sn(m), ' − ', Sn(m - 1), ` = ${f(S(m), 0)} − ${f(S(m - 1), 0)} = `, PI(f(bien, 0))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', an(m), `: el término de lugar ${m}, no la suma hasta él.`] },
        { tipo: 'regla', texto: 'Desde el segundo lugar, cada término es lo que se agrega al pasar de una suma parcial a la siguiente.', ecuacion: [an('n'), ' = ', Sn('n'), ' − ', Sn('n − 1')] },
        { tipo: 'cuentas', texto: `Se calculan las dos sumas con la fórmula.`, ecuacion: [Sn(m), ` = ${f(S(m), 0)}`, SEP, Sn(m - 1), ` = ${f(S(m - 1), 0)}`] },
        { tipo: 'cuentas', texto: 'Se restan.', ecuacion: [an(m), ` = ${f(S(m), 0)} − ${f(S(m - 1), 0)} = `, PI(f(bien, 0))] },
        { tipo: 'sentido', texto: `El término es menor que la suma S${sub(m)}, que junta ${m} términos. Cuadra.` },
      ],
      resp: [an(m), ' = ', PI(f(bien, 0))],
      v: { tipo: 'termino', p, q, c: 0, m },
    };
  }
  // Ahora tú 2 (tipo 1): la suma de un tramo de términos.
  function casoTramo(r) {
    const p = r.ent(1, 3), q = r.ent(-2, 5), m = r.ent(3, 8), nn = m + r.ent(4, 9);
    const S = x => Sq(p, q, 0, x), bien = S(nn) - S(m - 1);
    if (S(1) <= 0) return null;
    return {
      preg: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ` = ${SqTxt(p, q)}. ¿Cuánto vale `, an(m), ' + … + ', an(nn), '?'],
      datos: [SP.def],
      bien: f(bien, 0),
      malas: [
        { id: 'corre', texto: f(S(nn) - S(m), 0), error: 'SAL', siFuera: `Restar dos sumas está bien, pero S${sub(nn)} − S${sub(m)} quita también el término de lugar ${m}, que sí se suma. Se resta S${sub(m - 1)}.` },
        { id: 'total', texto: f(S(nn), 0), error: 'TER', siFuera: `${f(S(nn), 0)} es S${sub(nn)}: incluye los términos de lugar 1 a ${m - 1}, que no se piden.` },
        { id: 'resta', texto: f(S(nn) - S(m - 1) - (S(m) - S(m - 1)) - (S(nn) - S(nn - 1)), 0), error: 'TAL-EXTREMOS', siFuera: `Eso deja fuera los dos extremos, los términos de lugar ${m} y ${nn}, y los dos se suman.` },
      ],
      sol: { texto: `Del lugar ${m} al ${nn} es la suma hasta ${nn} menos la suma hasta ${m - 1}.`, ecuacion: [Sn(nn), ' − ', Sn(m - 1), ` = ${f(S(nn), 0)} − ${f(S(m - 1), 0)} = `, PI(f(bien, 0))] },
      pasos: [
        { tipo: 'pide', texto: `Piden la suma de los términos del lugar ${m} al ${nn}, los dos incluidos.` },
        { tipo: 'regla', texto: `La suma hasta ${nn} tiene de más los términos de lugar 1 a ${m - 1}, que juntos son S${sub(m - 1)}.`, ecuacion: [an('m'), ' + … + ', an('n'), ' = ', Sn('n'), ' − ', Sn('m − 1')] },
        { tipo: 'cuentas', texto: 'Se calculan las dos sumas con la fórmula.', ecuacion: [Sn(nn), ` = ${f(S(nn), 0)}`, SEP, Sn(m - 1), ` = ${f(S(m - 1), 0)}`] },
        { tipo: 'cuentas', texto: 'Se restan.', ecuacion: [`${f(S(nn), 0)} − ${f(S(m - 1), 0)} = `, PI(f(bien, 0))] },
        { tipo: 'sentido', texto: `Son ${nn - m + 1} términos, del ${m} al ${nn}: por eso se resta S${sub(m - 1)} y no S${sub(m)}.` },
      ],
      resp: [PI(f(bien, 0))],
      v: { tipo: 'tramo', p, q, m, nn },
    };
  }
  // S₁ = p + q + c escrito sin «+ 0» ni «+ (−2)»: los ceros se saltan y un negativo se resta.
  const sumaS1 = (...xs) => xs.filter(x => x !== 0).map((x, i) => i === 0 ? f(x, 0) : (x < 0 ? ` − ${f(-x, 0)}` : ` + ${f(x, 0)}`)).join('');
  // Ahora tú 2 (tipo 2): Sₙ con número suelto; el primer término no sigue la fórmula de los demás.
  function casoPrimero(r) {
    const p = r.ent(1, 3), q = r.ent(-2, 5), c = r.noCero(-4, 7);
    const S = x => Sq(p, q, c, x), bien = S(1);
    if (bien === 0) return null;
    return {
      preg: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ` = ${SqTxt(p, q, c)}. ¿Cuánto vale `, an('1'), '?'],
      datos: [SP.def],
      bien: f(bien, 0),
      malas: [
        { id: 'formula', texto: f(p + q, 0), error: 'TAL-FORMULA-N1', siFuera: `${f(p + q, 0)} sale de la fórmula de los términos, ${pol([2 * p, q - p])}, con n = 1. Esa fórmula vale desde n = 2: el primer término no tiene uno anterior y es S₁.` },
        { id: 'S2', texto: f(S(2), 0), error: 'TER', siFuera: `${f(S(2), 0)} es S₂, la suma de los dos primeros términos.` },
        { id: 'a2', texto: f(S(2) - S(1), 0), error: 'TAL-TERMINO-POR-X', siFuera: `${f(S(2) - S(1), 0)} es el segundo término, S₂ − S₁. Piden el primero.` },
      ],
      sol: { texto: 'La suma de un solo término es ese término.', ecuacion: [an('1'), ' = ', Sn('1'), ` = ${sumaS1(p, q, c)} = `, PI(f(bien, 0))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden el primer término, ', an('1'), '.'] },
        { tipo: 'regla', texto: 'El primer término no tiene uno anterior: la suma de un solo término es ese término.', ecuacion: [an('1'), ' = ', Sn('1')] },
        { tipo: 'cuentas', texto: 'Se reemplaza n = 1 en la fórmula de la suma.', ecuacion: [Sn('1'), ` = ${sumaS1(p, q, c)} = `, PI(f(bien, 0))] },
        { tipo: 'sentido', texto: `Los términos desde el segundo siguen ${pol([2 * p, q - p])}; con n = 1 eso daría ${f(p + q, 0)}, no ${f(bien, 0)}, por el número suelto ${f(c, 0)}.` },
      ],
      resp: [an('1'), ' = ', PI(f(bien, 0))],
      v: { tipo: 'primero', p, q, c },
    };
  }
  // Ahora tú 2 (tipo 3, de examen): Sₙ = c(bⁿ − 1).
  function casoExpo(r) {
    const b = r.ent(2, 4), c = r.uno([1, 1, 2, 3]), m = r.ent(3, 5);
    const S = x => c * (b ** x - 1), bien = S(m) - S(m - 1);
    if (S(m) > 2000) return null;
    const ec = c === 1 ? `${b}ⁿ − 1` : `${c}(${b}ⁿ − 1)`;
    return {
      preg: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ` = ${ec}. ¿Cuánto vale `, an(m), '?'],
      datos: [SP.def],
      bien: f(bien, 0),
      malas: [
        { id: 'total', texto: f(S(m), 0), error: 'TER', siFuera: `${f(S(m), 0)} es S${sub(m)}, la suma de los ${m} primeros. Piden solo el término de lugar ${m}.` },
        { id: 'resta', texto: f(bien - c, 0), error: 'TAL-RESTA-PARCIAL', siFuera: `Restar S${sub(m)} − S${sub(m - 1)} está bien, pero S${sub(m - 1)} también lleva su −1${c > 1 ? ` por ${c}` : ''}, y al restar se cancela con el de S${sub(m)}.` },
        { id: 'mas', texto: f(bien * b, 0), error: 'SAL', siFuera: `${f(bien * b, 0)} es S${sub(m + 1)} − S${sub(m)}, el término de lugar ${m + 1}.` },
      ],
      sol: { texto: `El término de lugar ${m} es S${sub(m)} − S${sub(m - 1)}.`, ecuacion: [an(m), ` = ${f(S(m), 0)} − ${f(S(m - 1), 0)} = `, PI(f(bien, 0))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', an(m), ', un término, desde la fórmula de la suma.'] },
        { tipo: 'regla', texto: 'Desde el segundo lugar, cada término es la diferencia de dos sumas parciales seguidas.', ecuacion: [an('n'), ' = ', Sn('n'), ' − ', Sn('n − 1')] },
        { tipo: 'cuentas', texto: 'Se calculan las dos sumas.', ecuacion: [Sn(m), ` = ${f(S(m), 0)}`, SEP, Sn(m - 1), ` = ${f(S(m - 1), 0)}`] },
        { tipo: 'cuentas', texto: 'Se restan.', ecuacion: [an(m), ` = ${f(S(m), 0)} − ${f(S(m - 1), 0)} = `, PI(f(bien, 0))] },
        { tipo: 'sentido', texto: `Los términos son ${[1, 2, 3].map(k => f(S(k) - S(k - 1), 0)).join(', ')}…: cada uno es el anterior por ${b}, una geométrica. El de lugar ${m} es ${f(bien, 0)}. Cuadra.` },
      ],
      resp: [an(m), ' = ', PI(f(bien, 0))],
      v: { tipo: 'expo', b, c, m },
    };
  }
  const EJEMPLOS_SUMA = [
    { nivel: 1, titulo: 'Una fila desde el total',
      enunciado: ['En una gradería, las n primeras filas tienen en total n² + 4n asientos. ¿Cuántos asientos tiene la fila 6?'],
      datos: [[Sn('n'), ' = n² + 4n']],
      solucion: [{ texto: 'Se calculan los totales hasta la fila 6, 36 + 24, y hasta la 5, 25 + 20.', ecuacion: [Sn('6'), ' = 60', SEP, Sn('5'), ' = 45'] },
        { texto: 'La fila 6 es lo que se agrega.', ecuacion: [an('6'), ' = 60 − 45 = ', PI('15')] }],
      respuesta: [PI('15 asientos')] },
    { nivel: 1, titulo: 'El total de cuatro términos',
      enunciado: ['Una sucesión tiene ', an('n'), ' = 3n + 2. ¿Cuánto vale ', Sn('4'), '?'],
      datos: [SP.def],
      solucion: [{ texto: 'Los cuatro primeros términos son 5, 8, 11 y 14.', ecuacion: [Sn('4'), ' = 5 + 8 + 11 + 14 = ', PI('38')] }],
      respuesta: [Sn('4'), ' = ', PI('38')] },
    { nivel: 1, titulo: 'El primer término',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 2n² + n. ¿Cuánto vale ', an('1'), '?'],
      datos: [SP.def],
      solucion: [{ texto: 'La suma de un solo término es ese término.', ecuacion: [an('1'), ' = ', Sn('1'), ' = 2 + 1 = ', PI('3')] }],
      respuesta: [an('1'), ' = ', PI('3')] },
    { nivel: 1, titulo: 'Del total a la fila',
      enunciado: ['En una gradería, las seis primeras filas tienen 78 asientos y las siete primeras, 98. ¿Cuántos asientos tiene la fila 7?'],
      datos: [[Sn('6'), ' = 78'], [Sn('7'), ' = 98']],
      figura: grad([8, 10, 12, 14, 16, 18, null]),
      solucion: [{ texto: 'La fila 7 es lo que se agrega al pasar de seis filas a siete.', ecuacion: [an('7'), ' = 98 − 78 = ', PI('20')] }],
      respuesta: [PI('20 asientos')] },
    { nivel: 1, titulo: 'Leer una sumatoria',
      enunciado: ['¿Cuánto vale ', SIG(4), ' (2k + 1)?'],
      datos: [SP.sig],
      solucion: [{ texto: 'Con k = 1, 2, 3 y 4, la expresión 2k + 1 da 3, 5, 7 y 9.', ecuacion: ['3 + 5 + 7 + 9 = ', PI('24')] }],
      respuesta: [PI('24')] },
    { nivel: 2, titulo: 'Un término lejano',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 3n² − n. ¿Cuánto vale ', an('10'), '?'],
      datos: [SP.def],
      solucion: [{ texto: 'Se calculan las sumas hasta 10 y hasta 9.', ecuacion: [Sn('10'), ' = 300 − 10 = 290', SEP, Sn('9'), ' = 243 − 9 = 234'] },
        { texto: 'Se restan.', ecuacion: [an('10'), ' = 290 − 234 = ', PI('56')] }],
      respuesta: [an('10'), ' = ', PI('56')] },
    { nivel: 2, titulo: 'La fórmula del término',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = n² + 5n. ¿Cuál es la fórmula de ', an('n'), '?'],
      datos: [SP.def, '(n − 1)² = n² − 2n + 1'],
      solucion: [{ texto: 'Desde n = 2, el término es la diferencia de dos sumas seguidas.', ecuacion: [an('n'), ' = (n² + 5n) − ((n − 1)² + 5(n − 1))'] },
        { texto: 'Al desarrollar se cancelan los n².', ecuacion: [an('n'), ' = 2n − 1 + 5 = ', PI('2n + 4')] },
        { texto: ['El primero también la cumple, porque ', Sn('1'), ' = 6 y 2 · 1 + 4 = 6.'] }],
      respuesta: [an('n'), ' = ', PI('2n + 4')] },
    { nivel: 2, titulo: 'Del lugar 4 al 10',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 2n² + 3n. ¿Cuánto vale ', an('4'), ' + … + ', an('10'), '?'],
      datos: [SP.def],
      solucion: [{ texto: 'Del lugar 4 al 10 es la suma hasta 10, 200 + 30, menos la suma hasta 3, 18 + 9.', ecuacion: [Sn('10'), ' = 230', SEP, Sn('3'), ' = 27'] },
        { texto: 'Se restan.', ecuacion: ['230 − 27 = ', PI('203')] }],
      respuesta: [PI('203')] },
    { nivel: 2, titulo: 'Con un número suelto',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = n² + 2n + 5. ¿Cuánto vale ', an('1'), '?'],
      datos: [SP.def],
      solucion: [{ texto: 'El primer término es la suma de un solo término.', ecuacion: [an('1'), ' = ', Sn('1'), ' = 1 + 2 + 5 = ', PI('8')] },
        { texto: ['Los demás siguen otra fórmula: ', an('2'), ' = ', Sn('2'), ' − ', Sn('1'), ' = 13 − 8 = 5.'] }],
      respuesta: [an('1'), ' = ', PI('8')] },
    { nivel: 2, titulo: '¿Es una aritmética?',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 4n² − 3n. ¿Sus términos forman una progresión aritmética?'],
      datos: [SP.def, '(n − 1)² = n² − 2n + 1'],
      solucion: [{ texto: 'Desde n = 2, el término es la diferencia de dos sumas seguidas.', ecuacion: [an('n'), ' = (4n² − 3n) − (4(n − 1)² − 3(n − 1))'] },
        { texto: 'Al desarrollar, los n² se cancelan.', ecuacion: [an('n'), ' = 8n − 7'] },
        { texto: ['El primero también la cumple, porque ', Sn('1'), ' = 1 y 8 − 7 = 1. Así, los términos son 1, 9, 17…, y cada uno suma 8.'] }],
      respuesta: [PI('sí, con d = 8')] },
    { nivel: 3, titulo: 'Potencias de dos',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 2ⁿ⁺¹ − 2. ¿Cuánto vale ', an('6'), '?'],
      alternativas: ['126', '64', '32', '128', '62'],
      datos: [SP.def],
      solucion: [
        { texto: 'Se calculan las sumas hasta 6, 128 − 2, y hasta 5, 64 − 2.', ecuacion: [Sn('6'), ' = 126', SEP, Sn('5'), ' = 62'] },
        { texto: 'Se restan.', ecuacion: [an('6'), ' = 126 − 62 = ', PI('64')] },
        { texto: ['La ', letra('A'), ' es ', Sn('6'), ' y la ', letra('E'), ' es ', Sn('5'), ': sumas, no términos. La ', letra('C'), ' es el término de lugar 5.'] },
        { texto: ['La ', letra('D'), ' toma solo 2⁷ y olvida restar la suma anterior.'] },
      ],
      respuesta: [letra('B'), ', ', PI('64')] },
    { nivel: 3, titulo: 'Del lugar 11 al 20',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 3n² + 2n. ¿Cuánto vale ', an('11'), ' + … + ', an('20'), '?'],
      alternativas: ['1240', '855', '320', '119', '920'],
      datos: [SP.def],
      solucion: [
        { texto: 'Del lugar 11 al 20 es la suma hasta 20 menos la suma hasta 10.', ecuacion: [Sn('20'), ' = 1200 + 40 = 1240', SEP, Sn('10'), ' = 300 + 20 = 320'] },
        { texto: 'Se restan.', ecuacion: ['1240 − 320 = ', PI('920')] },
        { texto: ['La ', letra('A'), ' es ', Sn('20'), ' y la ', letra('C'), ' es ', Sn('10'), '. La ', letra('B'), ' resta ', Sn('11'), ' = 385 y pierde el término de lugar 11.'] },
        { texto: ['La ', letra('D'), ' es solo el término de lugar 20: ', Sn('20'), ' − ', Sn('19'), ' = 1240 − 1121.'] },
      ],
      respuesta: [letra('E'), ', ', PI('920')] },
    { nivel: 3, titulo: 'El primero no sigue la fórmula',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = n² + 3n + 2. ¿Cuánto vale ', an('1'), '?'],
      alternativas: ['6', '4', '2', '12', '8'],
      datos: [SP.def],
      solucion: [
        { texto: 'El primer término es la suma de un solo término.', ecuacion: [an('1'), ' = ', Sn('1'), ' = 1 + 3 + 2 = ', PI('6')] },
        { texto: ['Desde n = 2, ', an('n'), ' = ', Sn('n'), ' − ', Sn('n − 1'), ' = 2n + 2. La ', letra('B'), ' usa esa fórmula con n = 1, donde no vale.'] },
        { texto: ['La ', letra('C'), ' toma solo el número suelto. La ', letra('D'), ' es ', Sn('2'), ', y la ', letra('E'), ' es el término de lugar 3: 20 − 12.'] },
      ],
      respuesta: [letra('A'), ', ', PI('6')] },
    { nivel: 3, titulo: 'Una suma de potencias de 3',
      enunciado: ['La suma de los n primeros términos de una sucesión es ', Sn('n'), ' = 3ⁿ − 1. ¿Qué forman sus términos?'],
      alternativas: ['una aritmética de diferencia 3', 'una geométrica de razón 2', 'una geométrica con primer término 3', 'una geométrica de razón 3 y primer término 2', 'ninguna progresión'],
      datos: [SP.def],
      solucion: [
        { texto: ['El primer término es la primera suma, ', an('1'), ' = 3 − 1 = 2. Desde n = 2, cada término es la diferencia de dos sumas seguidas.'], ecuacion: [an('n'), ' = ', { sup: ['3', 'n'] }, ' − ', { sup: ['3', 'n − 1'] }, ' = 2 · ', { sup: ['3', 'n − 1'] }] },
        { texto: 'Los términos son 2, 6, 18, 54…: cada uno es el anterior por 3.' },
        { texto: ['La ', letra('A'), ' suma el 3 en vez de multiplicar. La ', letra('B'), ' toma el primer término, 2, por la razón.'] },
        { texto: ['La ', letra('C'), ' toma la base 3 por primer término, y la ', letra('E'), ' no busca los términos.'] },
      ],
      respuesta: [letra('D'), ', ', PI('geométrica de razón 3')] },
    { nivel: 3, titulo: 'Cuántas filas hacen falta',
      enunciado: ['En una gradería, la fila n tiene 2n + 7 asientos. ¿Cuántas filas hacen falta para tener 153 asientos en total?'],
      alternativas: ['73', '25', '9', '17', '−17 y 9'],
      datos: ['Cada fila tiene 2 asientos más que la anterior: las filas forman una progresión aritmética', ['Suma de los n primeros términos de una aritmética: ', Sn('n'), ' = n(', an('1'), ' + ', an('n'), ')/2']],
      solucion: [
        { texto: 'La fila 1 tiene 9 asientos y la fila n, 2n + 7. Se iguala la suma de las n primeras filas a 153.', ecuacion: [Sn('n'), ' = n(9 + 2n + 7)/2 = n² + 8n = 153'] },
        { texto: 'Se pasa todo a un lado y se factoriza.', ecuacion: ['n² + 8n − 153 = 0', SEP, '(n + 17)(n − 9) = 0'] },
        { texto: 'Un número de filas no es negativo: n = 9. Comprobación: 81 + 72 = 153.', ecuacion: ['n = ', PI('9')] },
        { texto: ['La ', letra('A'), ' iguala una sola fila a 153. La ', letra('B'), ' da los asientos de la fila 9. La ', letra('D'), ' cambia el signo de la raíz −17, y la ', letra('E'), ' no la descarta.'] },
      ],
      respuesta: [letra('C'), ', ', PI('9 filas')] },
  ];
  const JUEGO_SUMA = k => 2 * k + 3;
  const sumaJuego = m => m * m + 4 * m;
  const sumaParcial = {
    id: 'suma-parcial',
    titulo: 'La suma hasta el lugar n',
    pregunta: '¿Cómo se pasa de la suma de los términos a cada término?',
    temas: ['Sumas notables y series telescópicas'],
    pieza: 'arit-sucesion',
    aprendizaje: 'Sₙ junta los n primeros términos: cada término es lo que se agrega de una suma parcial a la siguiente, y el primero es S₁.',
    actividad: 'Agregas filas a una gradería y miras cuánto crece el total.',
    lee: {
      tarjetas: [
        { titulo: 'La gradería del coliseo', texto: 'En el coliseo del colegio, la fila 1 de la gradería tiene 5 asientos, la fila 2 tiene 7 y la fila 3 tiene 9. Las tres primeras filas juntas tienen 5 + 7 + 9 = 21 asientos. Esa cuenta acumulada es una suma parcial.',
          dibujo: grad([5, 7, 9]) },
        { titulo: 'La suma hasta el lugar n', texto: ['A la suma de los n primeros términos se le llama ', Sn('n'), ': ', Sn('1'), ' tiene un término, ', Sn('2'), ' tiene dos, y así. ', an('n'), ' dice cuántos asientos tiene una fila; ', Sn('n'), ', cuántos hay en todas las filas hasta ella. Con la sumatoria Σ se escribe ', Sn('n'), ' = ', SIG('n'), ' ', an('k'), '.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántas filas se cuentan. Debajo se lee el total y lo que tiene la última fila. Compara el total de una gradería con el de la gradería que tiene una fila menos.' },
      ],
    },
    ejemplos: EJEMPLOS_SUMA,
    juega: {
      consigna: 'Cada fila tiene dos asientos más que la anterior. Elige cuántas filas se cuentan y lee el total.',
      mision: {
        texto: 'Haz que la gradería tenga 45 asientos en total.',
        logrado: v => v.n === 5,
        bien: 'Listo: cinco filas, 5 + 7 + 9 + 11 + 13 = 45 asientos.',
      },
      voz: 'Una fila más agrega lo que tiene esa fila.',
      leyenda: [
        { s: 'n', t: 'cuántas filas se cuentan' },
        { s: an('n'), t: 'asientos de la última fila' },
        { s: Sn('n'), t: 'asientos de las n primeras filas' },
      ],
      controles: [{ id: 'n', etiqueta: 'n (filas)', min: 1, max: 8, paso: 1, inicio: 2, decimales: 0 }],
      dibujo: v => grad(Array.from({ length: v.n }, (_, k) => JUEGO_SUMA(k + 1))),
      lectura: v => [Sn(v.n), ` = ${sumaJuego(v.n)}`, SEP, an(v.n), ` = ${JUEGO_SUMA(v.n)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En otra gradería, las n primeras filas tienen en total n² + 6n asientos, para cualquier n. ¿Cuántos asientos tiene la fila 5?',
      datos: ['Asientos de las n primeras filas: n² + 6n'],
      voz: 'Ojo: la fórmula cuenta filas juntas.',
      opciones: [
        { id: 'c', texto: '15', correcta: true },
        { id: 'total', texto: '55', error: 'TER', siFuera: 'Con n = 5 la fórmula da 25 + 30 = 55, pero eso son las cinco primeras filas juntas, no la fila 5 sola.' },
        { id: 'prom', texto: '11', error: 'TAL-PROMEDIO', siFuera: '11 es 55 ÷ 5, el promedio de asientos por fila. Las filas no tienen todas lo mismo.' },
        { id: 'uno', texto: '7', error: 'TAL-FORMULA-N1', siFuera: '7 es lo que da la fórmula con n = 1: la fila 1. La fila 5 tiene más.' },
      ],
      dibujo: grad([null, null, null, null, null]),
      revelar: grad([7, 9, 11, 13, 15]),
      coincide: 'Coincide: hasta la fila 5 hay 55 asientos y hasta la 4 hay 40; la fila 5 tiene la diferencia, 15.',
      noCoincide: 'Revisemos: n² + 6n cuenta todas las filas hasta la n. La fila 5 sola es lo que se agrega al pasar de cuatro filas a cinco.',
    },
    mira: {
      haz: ['Agrega la quinta fila', 'Resta las dos sumas', 'Hazlo con cualquier fila', 'Mira la primera fila'],
      pieza: 'alg-tabla',
      datos: {
        columnas: ['n', 'Sₙ', 'aₙ'], colorCol: [null, 'f', 'o'],
        filas: [
          ['1', { t: '7', desde: 4 }, { t: '7', desde: 4 }],
          ['4', { t: '40', desde: 0 }, { t: '13', desde: 3 }],
          ['5', { t: '55', desde: 1 }, { t: '15', color: 'f', fuerte: true, desde: 2 }],
        ],
        flechas: [{ de: [1, 1], a: [2, 2], desde: 2 }, { de: [2, 1], a: [2, 2], desde: 2 }],
        alt: 'Tabla de n, Sₙ y aₙ: con n = 4, la suma es 40; con n = 5, la suma es 55; la fila 5 sale de las dos sumas',
      },
      voz: 'Lo acumulado menos lo acumulado antes.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con n = 4 se cuentan las cuatro primeras filas.', ecuacion: [Sn('4'), ' = 4² + 6 · 4 = 40'] },
        { estado: { corte: 1 }, texto: 'Con n = 5, las cinco primeras.', ecuacion: [Sn('5'), ' = 5² + 6 · 5 = 55'] },
        { estado: { corte: 2 }, texto: 'La fila 5 es lo que se agrega al pasar de cuatro filas a cinco.', ecuacion: [an('5'), ' = ', Sn('5'), ' − ', Sn('4'), ' = 55 − 40 = ', PI('15')] },
        { estado: { corte: 3 }, texto: 'Lo mismo vale para cualquier fila desde la segunda.', ecuacion: [an('n'), ' = ', Sn('n'), ' − ', Sn('n − 1')] },
        { estado: { corte: 4 }, texto: 'La primera fila no tiene una anterior: es la suma de una sola fila.', ecuacion: [an('1'), ' = ', Sn('1'), ' = 1 + 6 = 7'] },
      ],
    },
    regla: {
      texto: 'Sₙ es la suma de los n primeros términos. El término de lugar n es lo que se agrega al pasar de Sₙ₋₁ a Sₙ, y el primero es S₁. La suma del lugar m al n es Sₙ − Sₘ₋₁.',
      ecuacion: [an('n'), ' = ', Sn('n'), ' − ', Sn('n − 1'), SEP, an('1'), ' = ', Sn('1'), SEP, an('m'), ' + … + ', an('n'), ' = ', Sn('n'), ' − ', Sn('m − 1')],
      condicion: 'n es al menos 2 en la primera igualdad y m no pasa de n en la última: el primer término no tiene uno anterior.',
      voz: 'Lo acumulado hasta n, menos lo acumulado antes.',
    },
    resuelve: { generar(s) { const r = azar(s + 900); return resuelto(caso([casoTermino, casoTramo, casoPrimero, casoExpo][s % 4], r, true)); } },
    ahoraTu: {
      voz: 'Primero decide si piden un término o una suma.',
      generar(s) { const r = azar(s + 31); return alumno(caso([casoTermino, casoTramo, casoPrimero, casoExpo][s % 4], r, true)); },
    },
  };

  // ---------- Idea 3: lo de en medio se cancela (telescópica) ----------
  // Cambia: n, arrastrando la última fila · Permanece: cada término escrito como 1/k − 1/(k + 1) · Progresa: las casillas
  // que se anulan · Se reserva: el factor 1/p cuando los factores van de 2 en 2 (Predice) · Debe verse: la suma es el
  // primero menos el último.
  // Errores: TAL-FACTOR (olvidar el 1/p: hipótesis de diseño), TAL-INF (dar la suma infinita por la finita: investigación
  // §3, INF, segunda mano), TAL-EXTREMO (quedarse con un solo extremo), TAL-CONTEO (un término de más: investigación §3,
  // IND), TAL-QUEDAN-DOS (con salto 2 quedan dos al principio y dos al final; hipótesis de diseño).
  const tablaTel = (m, { cancelar = true, pasos = false, d = 1, impares = false } = {}) => {
    const ks = Array.from({ length: m }, (_, i) => (impares ? 2 * i + 1 : i + 1)), salto = impares ? 2 : d;
    return {
      columnas: ['k', '1/k', `− 1/(k + ${salto})`], colorCol: [null, 'o', 'o'],
      filas: ks.map((k, i) => {
        const primero = i === 0, ultimo = i === m - 1;
        return [f(k, 0),
          { t: k === 1 ? '1' : `1/${k}`, color: primero ? 'f' : undefined, fuerte: primero, hueco: cancelar && !primero, desde: pasos && !primero ? 1 : 0 },
          { t: `−1/${k + salto}`, color: ultimo ? 'f' : undefined, fuerte: ultimo, hueco: cancelar && !ultimo, desde: pasos && !ultimo ? 1 : 0 }];
      }),
      alt: `Filas 1/k − 1/(k + ${salto}) desde k = 1 hasta k = ${ks[m - 1]}${cancelar ? ': se anulan las de en medio' : ''}`,
    };
  };
  const TL = {
    uno: '1/(k(k + 1)) = 1/k − 1/(k + 1)',
    d: '1/(k(k + p)) = (1/p)(1/k − 1/(k + p))',
    raiz: '(√(k + 1) + √k)(√(k + 1) − √k) = 1',
  };
  const listaTel = (a, s, ult) => `1/(${a} · ${a + s}) + 1/(${a + s} · ${a + 2 * s}) + … + 1/(${ult} · ${ult + s})`;
  // Ahora tú 3 (tipo 0): 1/(k(k + 1)) de 1 a m.
  function casoTelUno(r) {
    const m = r.ent(5, 30);
    return {
      preg: [`¿Cuánto vale ${listaTel(1, 1, m)}?`],
      datos: [TL.uno],
      bien: fr(m, m + 1),
      malas: [
        { id: 'inf', texto: '1', error: 'TAL-INF', siFuera: `1 es a lo que se acercaría la suma con infinitos términos. Con ${m} términos queda 1 − 1/${m + 1}.` },
        { id: 'mas', texto: fr(m + 1, m + 2), error: 'TAL-CONTEO', siFuera: `Esa suma tendría ${m + 1} términos, hasta 1/(${m + 1} · ${m + 2}). El último término es 1/(${m} · ${m + 1}).` },
        { id: 'ultimo', texto: `1/${m + 1}`, error: 'TAL-EXTREMO', siFuera: `1/${m + 1} es solo lo que se resta al final; falta el 1 del comienzo.` },
      ],
      sol: { texto: 'Cada término es una resta, y al sumar se anulan los de en medio.', ecuacion: [`1 − 1/${m + 1} = `, PI(fr(m, m + 1))] },
      pasos: [
        { tipo: 'pide', texto: `Piden la suma de ${m} fracciones, de 1/(1 · 2) a 1/(${m} · ${m + 1}).` },
        { tipo: 'regla', texto: 'Cada término se descompone en una resta de dos fracciones de numerador 1.', ecuacion: [{ frac: ['1', 'k(k + 1)'] }, ' = ', { frac: ['1', 'k'] }, ' − ', { frac: ['1', 'k + 1'] }] },
        { tipo: 'cuentas', texto: `Al escribir las restas, el −1/2 anula al 1/2 siguiente, el −1/3 al 1/3, y así. Quedan el 1 del principio y el −1/${m + 1} del final.`, ecuacion: [`1 − 1/${m + 1} = `, PI(fr(m, m + 1))] },
        { tipo: 'sentido', texto: `La suma queda un poco por debajo de 1, y se acerca más a 1 cuantos más términos tenga. Cuadra.` },
      ],
      resp: [PI(fr(m, m + 1))],
      v: { tipo: 'tel', a: 1, s: 1, m },
    };
  }
  // Ahora tú 3 (tipo 1): factores que van de d en d, empezando en 1.
  function casoTelD(r) {
    const s = r.ent(2, 4), m = r.ent(4, 8), ult = 1 + (m - 1) * s, fin = 1 + m * s;
    return {
      preg: [`¿Cuánto vale ${listaTel(1, s, ult)}?`],
      datos: [TL.d],
      bien: fr(m, fin),
      malas: [
        { id: 'factor', texto: fr(m * s, fin), error: 'TAL-FACTOR', siFuera: `Las restas están bien, pero cada una lleva delante 1/${s}, porque los factores se separan en ${s}. Sin ese factor sale ${fr(m * s, fin)}.` },
        { id: 'inf', texto: `1/${s}`, error: 'TAL-INF', siFuera: `1/${s} es a lo que se acercaría la suma con infinitos términos. Esta suma termina, y queda (1/${s})(1 − 1/${fin}).` },
        { id: 'mas', texto: fr(m + 1, fin + s), error: 'TAL-CONTEO', siFuera: `Esa suma tendría un término más, hasta 1/(${fin} · ${fin + s}). El último término es 1/(${ult} · ${fin}).` },
      ],
      sol: { texto: `Cada término es (1/${s}) por una resta; se anulan los de en medio.`, ecuacion: [`(1/${s})(1 − 1/${fin}) = `, PI(fr(m, fin))] },
      pasos: [
        { tipo: 'pide', texto: `Piden una suma de ${m} fracciones cuyos dos factores se separan en ${s}.` },
        { tipo: 'regla', texto: `Si los factores se separan en ${s}, la resta 1/k − 1/(k + ${s}) da ${s}/(k(k + ${s})): hay que multiplicarla por 1/${s}.`, ecuacion: [{ frac: ['1', 'k(k + p)'] }, ' = ', { frac: ['1', pp] }, '(', { frac: ['1', 'k'] }, ' − ', { frac: ['1', ['k + ', pp]] }, ')'] },
        { tipo: 'cuentas', texto: `Al sumar se anulan los de en medio; quedan 1 y −1/${fin}, por 1/${s}.`, ecuacion: [`(1/${s})(1 − 1/${fin}) = `, PI(fr(m, fin))] },
        { tipo: 'sentido', texto: `Sin el 1/${s} saldría ${fr(m * s, fin)}, ${s} veces más. El primer término solo ya es 1/${1 + s}, y la suma lo supera. Cuadra.` },
      ],
      resp: [PI(fr(m, fin))],
      v: { tipo: 'tel', a: 1, s, m },
    };
  }
  // Ahora tú 3 (tipo 2): 1/(k(k + 2)) de 1 a m: quedan dos al principio y dos al final.
  function casoTelSalto(r) {
    const m = r.ent(4, 12);
    // ½(1 + 1/2 − 1/(m + 1) − 1/(m + 2))
    const N = 3 * (m + 1) * (m + 2) - 2 * (m + 2) - 2 * (m + 1), D = 4 * (m + 1) * (m + 2);
    const bien = fr(N, D), dos = fr(m + 1, 2 * (m + 2)), sin = fr(N, D / 2);
    return {
      preg: [`¿Cuánto vale 1/(1 · 3) + 1/(2 · 4) + 1/(3 · 5) + … + 1/(${m} · ${m + 2})?`],
      datos: [TL.d],
      bien,
      malas: [
        { id: 'dos', texto: dos, error: 'TAL-QUEDAN-DOS', siFuera: `Con saltos de 2, el −1/3 se anula dos filas después: sobreviven 1 y 1/2 al principio, y −1/${m + 1} y −1/${m + 2} al final. Con solo 1 y −1/${m + 2} sale ${dos}.` },
        { id: 'factor', texto: sin, error: 'TAL-FACTOR', siFuera: `Los cuatro que sobreviven están bien, pero falta el factor 1/2: los factores se separan en 2.` },
        { id: 'inf', texto: '3/4', error: 'TAL-INF', siFuera: `3/4 es a lo que se acercaría la suma con infinitos términos. Esta termina en 1/(${m} · ${m + 2}).` },
      ],
      sol: { texto: 'Con p = 2, sobreviven dos fracciones al principio y dos al final.', ecuacion: [`(1/2)(1 + 1/2 − 1/${m + 1} − 1/${m + 2}) = `, PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: `Piden una suma de ${m} fracciones de la forma 1/(k(k + 2)).` },
        { tipo: 'regla', texto: 'Los factores se separan en 2: cada término es (1/2)(1/k − 1/(k + 2)).', ecuacion: [{ frac: ['1', 'k(k + 2)'] }, ' = ', { frac: ['1', '2'] }, '(', { frac: ['1', 'k'] }, ' − ', { frac: ['1', 'k + 2'] }, ')'] },
        { tipo: 'datos', texto: `Cada −1/(k + 2) anula al 1/(k + 2) de dos filas después. No tienen pareja el 1 y el 1/2 del principio, ni −1/${m + 1} y −1/${m + 2} del final.` },
        { tipo: 'cuentas', texto: 'Se suman los cuatro y se multiplica por 1/2.', ecuacion: [`(1/2)(1 + 1/2 − 1/${m + 1} − 1/${m + 2}) = `, PI(bien)] },
        { tipo: 'sentido', texto: `La suma queda por debajo de 3/4, que es a lo que se acerca con infinitos términos. Cuadra.` },
      ],
      resp: [PI(bien)],
      v: { tipo: 'salto', m },
    };
  }
  // Ahora tú 3 (tipo 3, de examen): 1/(√k + √(k + 1)), que se racionaliza en √(k + 1) − √k.
  function casoTelRaiz(r) {
    const j = r.ent(3, 12), m = j * j - 1;
    return {
      preg: [`¿Cuánto vale 1/(√1 + √2) + 1/(√2 + √3) + … + 1/(√${m} + √${m + 1})?`],
      datos: [TL.raiz],
      bien: f(j - 1, 0),
      malas: [
        { id: 'sin', texto: f(j, 0), error: 'TAL-EXTREMO', siFuera: `√${m + 1} = ${j} está bien, pero del primer término queda −√1 = −1, que también se suma.` },
        { id: 'signo', texto: f(j + 1, 0), error: 'SIG', siFuera: `Sobreviven √${m + 1} y √1, pero √1 va con signo menos: es lo que se resta del primer término.` },
        { id: 'inv', texto: fr(1, j - 1), error: 'TAL-INVERSO', siFuera: `Ese es el inverso. Cada término ya es una resta de raíces: la suma es √${m + 1} − 1, sin dividir.` },
      ],
      sol: { texto: 'Cada término es una resta de raíces seguidas, y se anulan las de en medio.', ecuacion: [`√${m + 1} − √1 = ${j} − 1 = `, PI(f(j - 1, 0))] },
      pasos: [
        { tipo: 'pide', texto: `Piden una suma de ${m} fracciones con raíces en el denominador.` },
        { tipo: 'regla', texto: 'Cada término se racionaliza: como (√(k + 1) + √k)(√(k + 1) − √k) = 1, el término es una resta.', ecuacion: [{ frac: ['1', '√k + √(k + 1)'] }, ' = √(k + 1) − √k'] },
        { tipo: 'cuentas', texto: `La suma es (√2 − √1) + (√3 − √2) + … + (√${m + 1} − √${m}): se anulan las raíces de en medio.`, ecuacion: [`√${m + 1} − √1 = ${j} − 1 = `, PI(f(j - 1, 0))] },
        { tipo: 'sentido', texto: `Cada término está entre 0 y 1/2, y hay ${m}: un resultado de ${j - 1} es razonable. Cuadra.` },
      ],
      resp: [PI(f(j - 1, 0))],
      v: { tipo: 'raiz', m },
    };
  }
  const EJEMPLOS_TELESCOPICA = [
    { nivel: 1, titulo: 'Una fracción como resta',
      enunciado: ['Escribe 1/20 como la resta de dos fracciones de numerador 1.'],
      datos: [TL.uno],
      solucion: [{ texto: '20 es 4 · 5, dos números seguidos.', ecuacion: ['1/20 = 1/(4 · 5) = ', PI('1/4 − 1/5')] },
        { texto: 'Con denominador común: 1/4 − 1/5 = 5/20 − 4/20 = 1/20.' }],
      respuesta: [PI('1/4 − 1/5')] },
    { nivel: 1, titulo: 'Cuatro términos',
      enunciado: ['¿Cuánto vale 1/(1 · 2) + 1/(2 · 3) + 1/(3 · 4) + 1/(4 · 5)?'],
      datos: [TL.uno],
      solucion: [{ texto: 'Cada término es una resta: 1/(1 · 2) = 1 − 1/2, 1/(2 · 3) = 1/2 − 1/3, y así hasta 1/(4 · 5) = 1/4 − 1/5.' },
        { texto: 'Se anulan los de en medio.', ecuacion: ['1 − 1/5 = ', PI('4/5')] }],
      respuesta: [PI('4/5')] },
    { nivel: 1, titulo: 'La barra de chocolate',
      enunciado: ['De una barra de chocolate se reparten 1/2, 1/6, 1/12, 1/20 y 1/30. ¿Qué fracción de la barra se repartió?'],
      datos: [TL.uno],
      figura: AS({ objeto: 'barra', max: 1, trozos: [1 / 2, 1 / 6, 1 / 12, 1 / 20, 1 / 30], rotulos: ['1/2', '1/6', '1/12'], regla: 0.5 }),
      solucion: [{ texto: 'Los trozos son 1/(1 · 2), 1/(2 · 3), 1/(3 · 4), 1/(4 · 5) y 1/(5 · 6).' },
        { texto: 'Cada uno es una resta, y se anulan los de en medio.', ecuacion: ['1 − 1/6 = ', PI('5/6')] }],
      respuesta: [PI('5/6 de la barra')] },
    { nivel: 1, titulo: 'Restas que se anulan',
      enunciado: ['¿Cuánto vale (1 − 1/2) + (1/2 − 1/3) + … + (1/9 − 1/10)?'],
      datos: ['Cada paréntesis resta la fracción que sigue en la lista 1, 1/2, 1/3, …, 1/10'],
      solucion: [{ texto: 'El −1/2 se anula con el 1/2 siguiente, y así hasta el −1/9. Quedan el primero y el último.', ecuacion: ['1 − 1/10 = ', PI('9/10')] }],
      respuesta: [PI('9/10')] },
    { nivel: 1, titulo: 'Con cuadrados',
      enunciado: ['¿Cuánto vale (2² − 1²) + (3² − 2²) + … + (10² − 9²)?'],
      datos: ['Cada paréntesis resta el cuadrado anterior: va de 2² − 1² a 10² − 9²'],
      solucion: [{ texto: 'Cada cuadrado que se suma se resta en el paréntesis siguiente. Quedan 10² y −1².', ecuacion: ['100 − 1 = ', PI('99')] }],
      respuesta: [PI('99')] },
    { nivel: 2, titulo: 'Factores de 3 en 3',
      enunciado: ['¿Cuánto vale 1/(1 · 4) + 1/(4 · 7) + 1/(7 · 10)?'],
      datos: [TL.d],
      solucion: [{ texto: 'Los factores se separan en 3: cada término es (1/3) por una resta, de 1 − 1/4 a 1/7 − 1/10.' },
        { texto: 'Se anulan los de en medio; quedan 1 y −1/10.', ecuacion: ['(1/3)(1 − 1/10) = ', PI('3/10')] }],
      respuesta: [PI('3/10')] },
    { nivel: 2, titulo: 'Saltos de dos',
      enunciado: ['¿Cuánto vale 1/(1 · 3) + 1/(2 · 4) + 1/(3 · 5) + 1/(4 · 6)?'],
      datos: [TL.d],
      solucion: [{ texto: 'Con p = 2, cada término es (1/2)(1/k − 1/(k + 2)). El −1/3 se anula dos filas después.' },
        { texto: 'Sobreviven 1 y 1/2 al principio, y −1/5 y −1/6 al final.', ecuacion: ['(1/2)(1 + 1/2 − 1/5 − 1/6) = (1/2) · 34/30 = ', PI('17/30')] }],
      respuesta: [PI('17/30')] },
    { nivel: 2, titulo: 'Hasta el cien',
      enunciado: ['¿Cuánto vale 1/(1 · 2) + 1/(2 · 3) + … + 1/(99 · 100)?'],
      datos: [TL.uno],
      solucion: [{ texto: 'Son 99 restas; se anulan los de en medio.', ecuacion: ['1 − 1/100 = ', PI('99/100')] }],
      respuesta: [PI('99/100')] },
    { nivel: 2, titulo: 'Cuántos términos',
      enunciado: ['La suma 1/(1 · 2) + 1/(2 · 3) + … + 1/(n(n + 1)) vale 14/15. ¿Cuánto vale n?'],
      datos: [TL.uno],
      solucion: [{ texto: 'La suma es 1 − 1/(n + 1) = n/(n + 1).', ecuacion: [{ frac: ['n', 'n + 1'] }, ' = ', { frac: ['14', '15'] }] },
        { texto: 'Los numeradores y los denominadores coinciden.', ecuacion: ['n = ', PI('14')] }],
      respuesta: ['n = ', PI('14')] },
    { nivel: 2, titulo: 'Restas de raíces',
      enunciado: ['¿Cuánto vale (√2 − √1) + (√3 − √2) + … + (√25 − √24)?'],
      datos: ['Cada paréntesis resta la raíz del número anterior, de √2 − √1 a √25 − √24'],
      solucion: [{ texto: 'Se anulan las raíces de en medio: quedan √25 y −√1.', ecuacion: ['√25 − √1 = 5 − 1 = ', PI('4')] }],
      respuesta: [PI('4')] },
    { nivel: 3, titulo: 'Factores de 2 en 2',
      enunciado: ['¿Cuánto vale 1/(1 · 3) + 1/(3 · 5) + 1/(5 · 7) + … + 1/(19 · 21)?'],
      alternativas: ['20/21', '1/2', '10/21', '1/42', '11/23'],
      datos: [TL.d],
      solucion: [
        { texto: 'Los factores se separan en 2: cada término es (1/2)(1/k − 1/(k + 2)), con k impar. Quedan 1 y −1/21.', ecuacion: ['(1/2)(1 − 1/21) = ', PI('10/21')] },
        { texto: ['La ', letra('A'), ' olvida el 1/2. La ', letra('B'), ' da la suma con infinitos términos.'] },
        { texto: ['La ', letra('D'), ' se queda con el último extremo, (1/2) · 1/21. La ', letra('E'), ' suma un término más, hasta 1/(21 · 23).'] },
      ],
      respuesta: [letra('C'), ', ', PI('10/21')] },
    { nivel: 3, titulo: 'Saltos de dos hasta el 8',
      enunciado: ['¿Cuánto vale 1/(1 · 3) + 1/(2 · 4) + 1/(3 · 5) + … + 1/(8 · 10)?'],
      alternativas: ['3/4', '9/20', '58/45', '29/45', '19/180'],
      datos: [TL.d],
      solucion: [
        { texto: 'Con p = 2 sobreviven 1 y 1/2 al principio, y −1/9 y −1/10 al final.', ecuacion: ['(1/2)(1 + 1/2 − 1/9 − 1/10) = (1/2) · 116/90 = ', PI('29/45')] },
        { texto: ['La ', letra('A'), ' da la suma con infinitos términos. La ', letra('B'), ' deja solo 1 y −1/10: (1/2)(1 − 1/10).'] },
        { texto: ['La ', letra('C'), ' olvida el 1/2. La ', letra('E'), ' suma solo los dos del final: (1/2)(1/9 + 1/10).'] },
      ],
      respuesta: [letra('D'), ', ', PI('29/45')] },
    { nivel: 3, titulo: '¿Cuántos términos tiene?',
      enunciado: ['La suma 1/(1 · 3) + 1/(3 · 5) + 1/(5 · 7) + … vale 12/25. ¿Cuántos términos tiene?'],
      alternativas: ['25', '12', '23', '13', '6'],
      datos: [TL.d],
      solucion: [
        { texto: 'Con m términos, el último es 1/((2m − 1)(2m + 1)), y la suma es (1/2)(1 − 1/(2m + 1)) = m/(2m + 1).', ecuacion: [{ frac: ['m', '2m + 1'] }, ' = ', { frac: ['12', '25'] }, SEP, 'm = ', PI('12')] },
        { texto: ['La ', letra('A'), ' toma el denominador 25 por la cantidad de términos. La ', letra('C'), ' toma el 23, el primer factor del último término.'] },
        { texto: ['La ', letra('D'), ' cuenta los números impares del 1 al 25, que son 13. La ', letra('E'), ' divide el 12 entre 2.'] },
      ],
      respuesta: [letra('B'), ', ', PI('12 términos')] },
    { nivel: 3, titulo: 'Una suma con raíces',
      enunciado: ['¿Cuánto vale 1/(√1 + √2) + 1/(√2 + √3) + … + 1/(√48 + √49)?'],
      alternativas: ['7', '8', '1/6', '48', '6'],
      datos: [TL.raiz],
      solucion: [
        { texto: 'Cada término se racionaliza: 1/(√k + √(k + 1)) = √(k + 1) − √k. La suma es una telescópica.', ecuacion: ['√49 − √1 = 7 − 1 = ', PI('6')] },
        { texto: ['La ', letra('A'), ' olvida el −√1 del principio, y la ', letra('B'), ' lo suma en vez de restarlo.'] },
        { texto: ['La ', letra('C'), ' da el inverso, y la ', letra('D'), ' cuenta los términos.'] },
      ],
      respuesta: [letra('E'), ', ', PI('6')] },
    { nivel: 3, titulo: 'Un producto que se cancela',
      enunciado: ['¿Cuánto vale (1 + 1/2)(1 + 1/3)(1 + 1/4) … (1 + 1/9)?'],
      alternativas: ['5', '10', '11/2', '8', '1'],
      datos: ['1 + 1/k = (k + 1)/k'],
      solucion: [
        { texto: 'Cada factor es (k + 1)/k: el producto es (3/2)(4/3)(5/4) … (10/9). Cada numerador se simplifica con el denominador siguiente.', ecuacion: ['10/2 = ', PI('5')] },
        { texto: ['La ', letra('B'), ' deja el 10 sin dividir entre 2. La ', letra('C'), ' agrega un factor, 11/10.'] },
        { texto: ['La ', letra('D'), ' cuenta los factores, y la ', letra('E'), ' cree que todo se simplifica y no queda nada más que 1.'] },
      ],
      respuesta: [letra('A'), ', ', PI('5')] },
  ];
  const telescopica = {
    id: 'telescopica',
    titulo: 'Lo de en medio se cancela',
    pregunta: '¿Cómo se suma una lista de restas sin hacer cada cuenta?',
    temas: ['Sumas notables y series telescópicas'],
    pieza: 'alg-tabla',
    aprendizaje: 'Si cada término es una resta bₖ − bₖ₊₁, la suma es el primero menos el último; si los factores distan p, lleva 1/p.',
    actividad: 'Agregas filas de restas y ves qué casillas sobreviven.',
    lee: {
      tarjetas: [
        { titulo: 'Una barra que se reparte', texto: 'De una barra de chocolate se reparten primero 1/2, luego 1/6 y luego 1/12. Los tres trozos son fracciones de la forma 1/(k(k + 1)): 1/(1 · 2), 1/(2 · 3) y 1/(3 · 4).',
          dibujo: AS({ objeto: 'barra', max: 1, trozos: [1 / 2, 1 / 6, 1 / 12], rotulos: ['1/2', '1/6', '1/12'], falta: 1 / 4, regla: 0.5 }) },
        { titulo: 'Descomponer una fracción', texto: 'Descomponer una fracción es escribirla como resta de dos más simples: 1/6 = 1/2 − 1/3 y 1/12 = 1/3 − 1/4. En general, 1/(k(k + 1)) = 1/k − 1/(k + 1): con denominador común, la resta da la fracción.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cada fila de la tabla es una de esas restas, y juntas forman una suma telescópica. Las casillas punteadas se anulan con una casilla de la fila vecina. Mira cuáles quedan en violeta al cambiar n.' },
      ],
    },
    ejemplos: EJEMPLOS_TELESCOPICA,
    juega: {
      consigna: 'Cada fila escribe 1/(k(k + 1)) como 1/k − 1/(k + 1). Cambia n o arrastra la última fila: mira qué se anula.',
      mision: {
        texto: 'Haz que la suma valga 6/7.',
        logrado: v => v.n === 6,
        bien: 'Listo: con seis filas quedan 1 y −1/7, y 1 − 1/7 = 6/7.',
      },
      voz: 'Busca qué casillas sobreviven.',
      leyenda: [
        { s: 'k', t: 'el lugar de cada fila' },
        { s: 'n', t: 'cuántas filas se suman' },
        { s: Sn('n'), t: 'la suma de las n filas' },
      ],
      controles: [{ id: 'n', etiqueta: 'n', min: 2, max: 8, paso: 1, inicio: 3, decimales: 0 }],
      dibujo: v => TB(tablaTel(v.n)),
      lectura: v => [Sn(v.n), ` = 1 − 1/${v.n + 1} = ${fr(v.n, v.n + 1)}`],
      minimo: 3,
      // Arrastra la última fila hacia abajo o hacia arriba: agrega o quita términos (cada fila mide lo mismo). La manija
      // va a la izquierda de la fila, como agarradera, para no tapar el número k.
      arrastres: [{ id: 'ultima-fila', etiqueta: 'última fila de la suma',
        donde: v => { const g = PIEZA('alg-tabla').geometria(tablaTel(v.n)); return { x: Math.max(12, g.xs[0] - 16), y: g.cy(v.n - 1) }; },
        mover: (pt, v) => { const g = PIEZA('alg-tabla').geometria(tablaTel(v.n)); return { n: 1 + (pt.y - g.cy(0)) / (g.cy(1) - g.cy(0)) }; } }],
    },
    predice: {
      pregunta: '¿Cuánto vale la suma 1/(1 · 3) + 1/(3 · 5) + … + 1/(9 · 11), que tiene cinco términos?',
      datos: ['1/(1 · 3) = (1/2)(1 − 1/3)', '1/(3 · 5) = (1/2)(1/3 − 1/5)'],
      voz: 'Mira bien el número que va delante de cada resta.',
      opciones: [
        { id: 'c', texto: '5/11', correcta: true },
        { id: 'factor', texto: '10/11', error: 'TAL-FACTOR', siFuera: 'Quedan 1 y −1/11, pero cada resta lleva delante 1/2: los factores se separan en 2. Sin ese 1/2 sale 10/11, el doble.' },
        { id: 'inf', texto: '1/2', error: 'TAL-INF', siFuera: '1/2 es a lo que se acercaría la suma con infinitos términos. Esta termina en 1/(9 · 11).' },
        { id: 'ext', texto: '1/22', error: 'TAL-EXTREMO', siFuera: '1/22 es (1/2) · 1/11, lo que se resta al final. Falta el 1 del comienzo.' },
      ],
      dibujo: TB(tablaTel(5, { cancelar: false, impares: true })),
      revelar: TB(Object.assign(tablaTel(5, { impares: true }), { pie: 'Quedan 1 y −1/11, por 1/2' })),
      coincide: 'Coincide: quedan 1 y −1/11, y el 1/2 de delante deja la mitad de 10/11.',
      noCoincide: 'Revisemos: cada término es (1/2) por una resta. Primero se anulan las de en medio y al final se multiplica por 1/2.',
    },
    mira: {
      haz: ['Tacha los que se anulan', 'Suma los que quedan', 'Mira qué pasa sin el 1/2'],
      datos: Object.assign(tablaTel(5, { pasos: true, impares: true }), { pie: '' }),
      voz: 'Se anulan los de en medio; el 1/2 queda delante.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada término se descompone en una resta, con 1/2 delante porque los factores se separan en 2.', ecuacion: [{ frac: ['1', 'k(k + 2)'] }, ' = ', { frac: ['1', '2'] }, '(', { frac: ['1', 'k'] }, ' − ', { frac: ['1', 'k + 2'] }, ')'] },
        { estado: { corte: 1 }, texto: 'El −1/3 de la primera fila se anula con el 1/3 de la segunda, y así hasta el final.', ecuacion: ['−1/3 + 1/3 = 0'] },
        { estado: { corte: 1 }, texto: 'Quedan el primero y el último, y el 1/2 multiplica a todo.', ecuacion: [Sn('5'), ' = (1/2)(1 − 1/11) = ', PI('5/11')] },
        { estado: { corte: 1 }, texto: 'Sin el 1/2 saldría el doble.', ecuacion: ['1 − 1/11 = 10/11'] },
      ],
    },
    regla: {
      texto: 'Si cada término es una resta bₖ − bₖ₊₁, al sumar se anulan los de en medio y queda el primero menos el último. Si los factores de 1/(k(k + p)) se separan en p, la resta lleva delante 1/p.',
      ecuacion: [SIG('n'), ' (', bk('k'), ' − ', bk('k + 1'), ') = ', bk('1'), ' − ', bk('n + 1'), SEP, { frac: ['1', ['k(k + ', pp, ')']] }, ' = ', { frac: ['1', pp] }, '(', { frac: ['1', 'k'] }, ' − ', { frac: ['1', ['k + ', pp]] }, ')'],
      condicion: 'los términos siguen el mismo patrón, sin saltarse ninguno. Si k avanza de p en p, como en la tabla (1, 3, 5…), sobreviven uno al principio y uno al final; si avanza de 1 en 1 con p = 2, dos y dos.',
      voz: 'Primero descompones; después ves qué sobrevive.',
    },
    resuelve: { generar(s) { const r = azar(s + 900); return resuelto(caso([casoTelUno, casoTelD, casoTelSalto, casoTelRaiz][s % 4], r, true)); } },
    ahoraTu: {
      voz: 'Descompón un término y mira cuál anula al siguiente.',
      generar(s) { const r = azar(s + 31); return alumno(caso([casoTelUno, casoTelD, casoTelSalto, casoTelRaiz][s % 4], r, true)); },
    },
  };

  // ---------- Idea 4: hacia dónde va una sucesión ----------
  // Cambia: la sucesión · Permanece: los ejes y n de 1 a 12 · Progresa: la forma de los puntos (crece, baja, alterna) ·
  // Se reserva: el límite de un cociente de polinomios (Predice) · Debe verse: L no siempre se alcanza; con n grande
  // mandan las potencias más altas.
  // Errores: TAL-CONSTANTES (dividir los números sueltos), TAL-N1 (dar el primer término por el límite), TAL-INF-INF
  // (∞/∞ = 1), MON y ACO (investigación §3: creer que acotada basta para converger; hipótesis de diseño), TAL-GRADO
  // (cociente de coeficientes sin mirar grados), TAL-BASE-MENOR (en bⁿ + cⁿ manda la base menor). Hipótesis de diseño.
  const SUCES = {
    '3 − 2/n': { a: m => 3 - 2 / m, cota: true, lim: 3 },
    '1/n': { a: m => 1 / m, cota: true, lim: 0 },
    '(−1)ⁿ': { a: m => (m % 2 ? -1 : 1), cota: true, lim: null },
    'n/2': { a: m => m / 2, cota: false, lim: null },
    '2 + (−1)ⁿ/n': { a: m => 2 + (m % 2 ? -1 : 1) / m, cota: true, lim: 2 },
  };
  const monotonia = fn => { const v = Array.from({ length: 30 }, (_, k) => fn(k + 1)); return v.every((x, i) => !i || x > v[i - 1]) ? 'crece' : v.every((x, i) => !i || x < v[i - 1]) ? 'decrece' : 'sube y baja'; };
  const puntosDe = (fn, N, color = 'o') => Array.from({ length: N }, (_, k) => ({ x: k + 1, y: fn(k + 1), color }));
  const banda = (Lv, e, x0, x1, rot, desde) => ({ puntos: [[x0, Lv - e], [x1, Lv - e], [x1, Lv + e], [x0, Lv + e]], color: 'f', cerrada: true, rotulo: rot, desde });
  const PRED = m => (5 * m + 1) / (m + 2);
  const LM = {
    pot: 'Si 0 < r < 1, rⁿ se acerca a 0 al crecer n',
    div: 'n, n², n³… crecen sin tope al crecer n, y 1/n se acerca a 0',
  };
  const coc = (a, b) => `(${a})/(${b})`;
  // « + 4/n», « − 4/n» o nada con 0: sin «+ (−4)/n» (auditoría, 23 dic).
  const sob = (x, d) => (x === 0 ? '' : ` ${x < 0 ? '−' : '+'} ${f(Math.abs(x), 0)}/${d}`);
  // Ahora tú 4 (tipo 0): (pn + q)/(un + w).
  function casoGrado1(r) {
    const p = r.noCero(-6, 9), q = r.noCero(-9, 9), u = r.ent(1, 6), w = r.noCero(-5, 9);
    if (u + w <= 0 || p * w === q * u) return null;
    const bien = fr(p, u);
    return {
      preg: [`¿A qué número se acerca `, an('n'), ` = ${coc(pol([p, q]), pol([u, w]))} cuando n crece sin tope?`],
      datos: [LM.div],
      bien,
      malas: [
        { id: 'cte', texto: fr(q, w), error: 'TAL-CONSTANTES', siFuera: `${fr(q, w)} divide los números sueltos, ${f(q, 0)} y ${f(w, 0)}. Con n grande pesan cada vez menos: mandan ${pol([p, 0])} y ${pol([u, 0])}.` },
        { id: 'n1', texto: fr(p + q, u + w), error: 'TAL-N1', siFuera: `${fr(p + q, u + w)} es el primer término, con n = 1. Lo que importa es qué pasa con n muy grande.` },
        { id: 'uno', texto: '1', error: 'TAL-INF-INF', siFuera: `Arriba y abajo crecen sin tope, pero no al mismo ritmo: el cociente se acerca a ${f(p, 0)} entre ${u}, no a 1.` },
      ],
      sol: { texto: 'Se divide arriba y abajo entre n; los números sueltos sobre n se acercan a 0.', ecuacion: [L, ' = ', { frac: [f(p, 0), f(u, 0)] }, ' = ', PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el número al que se acercan los términos cuando n se hace muy grande.' },
        { tipo: 'regla', texto: 'En un cociente de polinomios del mismo grado, el límite es el cociente de los números que acompañan a la potencia más alta.' },
        { tipo: 'cuentas', texto: `Al dividir arriba y abajo entre n: (${f(p, 0)}${sob(q, 'n')})/(${u}${sob(w, 'n')}). Los términos con /n se acercan a 0.`, ecuacion: [L, ' = ', { frac: [f(p, 0), f(u, 0)] }, ' = ', PI(bien)] },
        { tipo: 'sentido', texto: `Con n = 1000 sale ${f(PRE(p, q, u, w, 1000), 4)}, ya muy cerca de ${f(p / u, 4)}. Cuadra.` },
      ],
      resp: [L, ' = ', PI(bien)],
      v: { tipo: 'cociente', num: [p, q], den: [u, w] },
    };
  }
  const PRE = (p, q, u, w, m) => (p * m + q) / (u * m + w);
  // Ahora tú 4 (tipo 1): (pn² + qn + c)/(un² + w).
  function casoGrado2(r) {
    const p = r.noCero(-5, 8), q = r.noCero(-6, 6), c = r.noCero(-7, 7), u = r.ent(1, 5), w = r.ent(1, 9);
    if (q === u || fr(p, u) === fr(q, u)) return null;
    const bien = fr(p, u);
    return {
      preg: [`¿A qué número se acerca `, an('n'), ` = ${coc(pol([p, q, c]), pol([u, 0, w]))} cuando n crece sin tope?`],
      datos: [LM.div],
      bien,
      malas: [
        { id: 'cte', texto: fr(c, w), error: 'TAL-CONSTANTES', siFuera: `${fr(c, w)} divide los números sueltos. Con n grande pesan cada vez menos: mandan los términos con n².` },
        { id: 'grado', texto: fr(q, u), error: 'TAL-GRADO', siFuera: `${fr(q, u)} toma el ${q} de ${pol([q, 0])}, pero arriba manda ${pol([p, 0, 0])}: crece más rápido.` },
        { id: 'n1', texto: fr(p + q + c, u + w), error: 'TAL-N1', siFuera: `${fr(p + q + c, u + w)} es el primer término, con n = 1. Lo que importa es qué pasa con n muy grande.` },
      ],
      sol: { texto: 'Se divide arriba y abajo entre n²; lo demás se acerca a 0.', ecuacion: [L, ' = ', { frac: [f(p, 0), f(u, 0)] }, ' = ', PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el número al que se acercan los términos cuando n se hace muy grande.' },
        { tipo: 'regla', texto: 'Arriba y abajo tienen grado 2: el límite es el cociente de los números que acompañan a n².' },
        { tipo: 'cuentas', texto: `Al dividir entre n²: (${f(p, 0)}${sob(q, 'n')}${sob(c, 'n²')})/(${u}${sob(w, 'n²')}). Los términos con /n y /n² se acercan a 0.`, ecuacion: [L, ' = ', { frac: [f(p, 0), f(u, 0)] }, ' = ', PI(bien)] },
        { tipo: 'sentido', texto: `Con n = 1000 sale ${f((p * 1e6 + q * 1000 + c) / (u * 1e6 + w), 4)}, muy cerca de ${f(p / u, 4)}. Cuadra.` },
      ],
      resp: [L, ' = ', PI(bien)],
      v: { tipo: 'cociente', num: [p, q, c], den: [u, 0, w] },
    };
  }
  // Ahora tú 4 (tipo 2): grados distintos: 0 o sin límite.
  function casoGrados(r) {
    const arriba = r() < 0.5, p = r.ent(1, 6), q = r.noCero(-5, 5), u = r.ent(1, 6), w = r.ent(1, 9);
    if (p === u) return null;
    const num = arriba ? [p, 0, q] : [p, q], den = arriba ? [u, w] : [u, 0, w];
    const bien = arriba ? 'no tiene límite' : '0';
    return {
      preg: [`¿A qué número se acerca `, an('n'), ` = ${coc(pol(num), pol(den))} cuando n crece sin tope?`],
      datos: [LM.div],
      bien,
      malas: [
        { id: 'coef', texto: fr(p, u), error: 'TAL-GRADO', siFuera: `${fr(p, u)} sirve si arriba y abajo tienen el mismo grado. Aquí ${arriba ? 'arriba' : 'abajo'} el grado es mayor.` },
        { id: 'otro', texto: arriba ? '0' : 'no tiene límite', error: 'TAL-GRADO', siFuera: arriba ? 'Al revés: el de arriba tiene mayor grado y crece más rápido, así que el cociente crece sin tope.' : 'Al revés: el de abajo tiene mayor grado y crece más rápido, así que el cociente se acerca a 0.' },
        { id: 'uno', texto: '1', error: 'TAL-INF-INF', siFuera: 'Arriba y abajo crecen sin tope, pero no al mismo ritmo: el cociente no se acerca a 1.' },
      ],
      sol: { texto: arriba ? 'Arriba hay n², abajo solo n: el cociente crece como n.' : 'Arriba hay n, abajo n²: el cociente se achica como 1/n.', ecuacion: [L, ': ', PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden hacia dónde van los términos cuando n se hace muy grande.' },
        { tipo: 'regla', texto: 'Si los grados son distintos, gana el mayor: si está arriba, el cociente crece sin tope; si está abajo, se acerca a 0.' },
        { tipo: 'cuentas', texto: arriba ? `Al dividir entre n: (${pol([p, 0])}${sob(q, 'n')})/(${u}${sob(w, 'n')}). Abajo se acerca a ${u} y arriba crece sin tope.` : `Al dividir entre n²: (${f(p, 0)}/n${sob(q, 'n²')})/(${u}${sob(w, 'n²')}). Arriba se acerca a 0 y abajo a ${u}.`, ecuacion: [PI(bien)] },
        { tipo: 'sentido', texto: `Con n = 1000 sale ${f(arriba ? (p * 1e6 + q) / (u * 1000 + w) : (p * 1000 + q) / (u * 1e6 + w), 4)}, que ${arriba ? 'ya es grande y sigue creciendo' : 'ya está muy cerca de 0'}. Cuadra.` },
      ],
      resp: [PI(bien)],
      v: { tipo: 'cociente', num, den },
    };
  }
  // Ahora tú 4 (tipo 3, de examen): (bⁿ⁺¹ + cⁿ)/(bⁿ + cⁿ⁺¹) con b > c.
  function casoPotencias(r) {
    const c = r.ent(2, 5), b = c + r.ent(1, 4);
    const bien = f(b, 0);
    return {
      preg: [`¿A qué número se acerca `, an('n'), ` = (${b}ⁿ⁺¹ + ${c}ⁿ)/(${b}ⁿ + ${c}ⁿ⁺¹) cuando n crece sin tope?`],
      datos: [LM.pot, 'bⁿ⁺¹ = b · bⁿ, para cualquier base b'],
      bien,
      malas: [
        { id: 'menor', texto: f(c, 0), error: 'TAL-BASE-MENOR', siFuera: `Al dividir entre ${b}ⁿ, las potencias de ${c} quedan como (${fr(c, b)})ⁿ, que se acerca a 0. Manda la base mayor, ${b}.` },
        { id: 'uno', texto: '1', error: 'TAL-INF-INF', siFuera: 'Arriba y abajo crecen sin tope, pero arriba hay un factor más de la base mayor.' },
        { id: 'n1', texto: fr(b * b + c, b + c * c), error: 'TAL-N1', siFuera: `${fr(b * b + c, b + c * c)} es el primer término, con n = 1. Lo que importa es qué pasa con n muy grande.` },
        { id: 'bases', texto: fr(b, c), error: 'TAL-COCIENTE-BASES', siFuera: `${fr(b, c)} divide las bases, pero las potencias de ${c} pesan cada vez menos frente a las de ${b}.` },
      ],
      sol: { texto: `Se divide arriba y abajo entre ${b}ⁿ; (${fr(c, b)})ⁿ se acerca a 0.`, ecuacion: [L, ` = (${b} + 0)/(1 + 0) = `, PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el número al que se acercan los términos cuando n se hace muy grande.' },
        { tipo: 'regla', texto: `Con potencias manda la base mayor: se divide todo entre ${b}ⁿ. Como 0 < ${fr(c, b)} < 1, (${fr(c, b)})ⁿ se acerca a 0.` },
        { tipo: 'cuentas', texto: `Queda (${b} + (${fr(c, b)})ⁿ)/(1 + ${c} · (${fr(c, b)})ⁿ).`, ecuacion: [L, ` = (${b} + 0)/(1 + 0) = `, PI(bien)] },
        { tipo: 'sentido', texto: `Con n = 10 ya sale ${f((b ** 11 + c ** 10) / (b ** 10 + c ** 11), 3)}, cerca de ${b}. Cuadra.` },
      ],
      resp: [L, ' = ', PI(bien)],
      v: { tipo: 'potencias', b, c },
    };
  }
  const EJEMPLOS_LIMITE = [
    { nivel: 1, titulo: 'Un cociente de primer grado',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (4n + 1)/(2n + 3) cuando n crece sin tope?'],
      datos: [LM.div],
      solucion: [{ texto: 'Se divide arriba y abajo entre n.', ecuacion: [an('n'), ' = ', { frac: ['4 + 1/n', '2 + 3/n'] }] },
        { texto: '1/n y 3/n se acercan a 0.', ecuacion: [L, ' = 4/2 = ', PI('2')] }],
      respuesta: [L, ' = ', PI('2')] },
    { nivel: 1, titulo: 'Sube y baja',
      enunciado: ['¿Tiene límite la sucesión ', an('n'), ' = (−1)ⁿ?'],
      datos: ['(−1)ⁿ vale −1 si n es impar y 1 si n es par'],
      solucion: [{ texto: 'Los términos son −1, 1, −1, 1…: está acotada entre −1 y 1, pero salta siempre de uno a otro.' },
        { texto: 'Ningún número tiene a todos los términos cerca desde algún lugar: no tiene límite.' }],
      respuesta: [PI('no tiene límite')] },
    { nivel: 1, titulo: 'Lo que falta para la pared',
      enunciado: ['A Mateo le faltan 4/2ⁿ metros para la pared después de n saltos. ¿A qué número se acerca lo que le falta?'],
      datos: [LM.pot],
      solucion: [{ texto: 'Lo que falta es 4 · (1/2)ⁿ, y (1/2)ⁿ se acerca a 0.', ecuacion: [L, ' = 4 · 0 = ', PI('0')] },
        { texto: 'Nunca llega a 0, porque 4/2ⁿ es siempre positivo, pero se acerca tanto como se quiera.' }],
      respuesta: [L, ' = ', PI('0 m')] },
    { nivel: 1, titulo: 'Grados distintos',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (3n + 2)/(n² + 1) cuando n crece sin tope?'],
      datos: [LM.div],
      solucion: [{ texto: 'Se divide arriba y abajo entre n², la potencia más alta.', ecuacion: [an('n'), ' = ', { frac: ['3/n + 2/n²', '1 + 1/n²'] }] },
        { texto: 'Arriba todo se acerca a 0 y abajo queda 1.', ecuacion: [L, ' = 0/1 = ', PI('0')] }],
      respuesta: [L, ' = ', PI('0')] },
    { nivel: 1, titulo: 'Creciente y con techo',
      enunciado: ['La sucesión ', an('n'), ' = 3 − 1/n crece y ningún término pasa de 3. ¿Cuál es su límite?'],
      datos: [LM.div],
      solucion: [{ texto: '1/n se acerca a 0, así que 3 − 1/n se acerca a 3.', ecuacion: [L, ' = 3 − 0 = ', PI('3')] },
        { texto: 'Ningún término vale 3, porque 1/n nunca es 0.' }],
      respuesta: [L, ' = ', PI('3')] },
    { nivel: 2, titulo: 'Segundo grado arriba y abajo',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (6n² − n)/(3n² + 5n + 2) cuando n crece sin tope?'],
      datos: [LM.div],
      solucion: [{ texto: 'Se divide arriba y abajo entre n².', ecuacion: [an('n'), ' = ', { frac: ['6 − 1/n', '3 + 5/n + 2/n²'] }] },
        { texto: 'Lo que lleva n abajo se acerca a 0.', ecuacion: [L, ' = 6/3 = ', PI('2')] }],
      respuesta: [L, ' = ', PI('2')] },
    { nivel: 2, titulo: 'Con una potencia',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = 5 + (2/3)ⁿ cuando n crece sin tope?'],
      datos: [LM.pot],
      solucion: [{ texto: '2/3 está entre 0 y 1, así que (2/3)ⁿ se acerca a 0.', ecuacion: [L, ' = 5 + 0 = ', PI('5')] }],
      respuesta: [L, ' = ', PI('5')] },
    { nivel: 2, titulo: 'Desde qué lugar',
      enunciado: ['En ', an('n'), ' = 2 − 1/n, ¿desde qué lugar n todos los términos están a menos de 0,01 de 2?'],
      datos: ['La distancia entre dos números es el mayor menos el menor'],
      solucion: [{ texto: 'Los términos son menores que 2, así que la distancia es 2 − (2 − 1/n) = 1/n. Se pide 1/n < 0,01, o sea n > 100.', ecuacion: ['1/n < 0,01', SEP, 'n > 100'] },
        { texto: 'El primer entero mayor que 100 es 101; con n = 100 la distancia es justo 0,01.', ecuacion: ['n = ', PI('101')] }],
      respuesta: [PI('desde n = 101')] },
    { nivel: 2, titulo: 'Arriba gana',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (n² + 1)/(n + 1) cuando n crece sin tope?'],
      datos: [LM.div],
      solucion: [{ texto: 'Se divide arriba y abajo entre n.', ecuacion: [an('n'), ' = ', { frac: ['n + 1/n', '1 + 1/n'] }] },
        { texto: 'Abajo se acerca a 1 y arriba crece sin tope: los términos crecen sin tope.' }],
      respuesta: [PI('no tiene límite')] },
    { nivel: 2, titulo: 'Con una raíz',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = √(9n² + 1)/(n + 5) cuando n crece sin tope?'],
      datos: ['Para n > 0: √(9n² + 1) = n · √(9 + 1/n²)', LM.div],
      solucion: [{ texto: 'Se divide arriba y abajo entre n.', ecuacion: [an('n'), ' = ', { frac: ['√(9 + 1/n²)', '1 + 5/n'] }] },
        { texto: '1/n² y 5/n se acercan a 0.', ecuacion: [L, ' = √9/1 = ', PI('3')] }],
      respuesta: [L, ' = ', PI('3')] },
    { nivel: 3, titulo: 'Un cociente de grado 2',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (2n² + 5n)/(4n² − 3) cuando n crece sin tope?'],
      alternativas: ['0', '7', '1', '1/2', '2'],
      datos: [LM.div],
      solucion: [
        { texto: 'Arriba y abajo tienen grado 2: se divide entre n².', ecuacion: [an('n'), ' = ', { frac: ['2 + 5/n', '4 − 3/n²'] }, SEP, L, ' = 2/4 = ', PI('1/2')] },
        { texto: ['La ', letra('A'), ' divide los números sueltos, 0 y −3. La ', letra('B'), ' da el primer término, 7/1.'] },
        { texto: ['La ', letra('C'), ' cree que, si arriba y abajo crecen sin tope, el cociente se acerca a 1. La ', letra('E'), ' divide al revés, 4 entre 2.'] },
      ],
      respuesta: [letra('D'), ', ', PI('1/2')] },
    { nivel: 3, titulo: 'Potencias de 3 y de 2',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (3ⁿ⁺¹ + 2ⁿ)/(3ⁿ + 2ⁿ⁺¹) cuando n crece sin tope?'],
      alternativas: ['3', '1', '1/2', '3/2', '11/7'],
      datos: [LM.pot, 'bⁿ⁺¹ = b · bⁿ, para cualquier base b'],
      solucion: [
        { texto: 'Se divide todo entre 3ⁿ: las potencias de 2 quedan como (2/3)ⁿ, que se acerca a 0.', ecuacion: [an('n'), ' = ', { frac: ['3 + (2/3)ⁿ', '1 + 2 · (2/3)ⁿ'] }, SEP, L, ' = ', PI('3')] },
        { texto: ['La ', letra('B'), ' cree que, si arriba y abajo crecen sin tope, el cociente se acerca a 1. La ', letra('C'), ' deja mandar a la base menor: 2ⁿ/(2 · 2ⁿ) = 1/2.'] },
        { texto: ['La ', letra('D'), ' divide las bases, y la ', letra('E'), ' da el primer término: (9 + 2)/(3 + 4).'] },
      ],
      respuesta: [letra('A'), ', ', PI('3')] },
    { nivel: 3, titulo: 'Acotada pero sin límite',
      enunciado: ['¿Cuál de estas sucesiones está acotada pero no tiene límite?'],
      alternativas: ['1/n', 'n²', '3 · (−1)ⁿ', '5 − 1/n', '(1/2)ⁿ'],
      datos: ['(−1)ⁿ vale −1 si n es impar y 1 si n es par'],
      solucion: [
        { texto: '3 · (−1)ⁿ vale −3, 3, −3, 3…: no sale del tramo de −3 a 3, pero salta siempre entre los dos.' },
        { texto: ['La ', letra('A'), ' y la ', letra('E'), ' se acercan a 0, y la ', letra('D'), ' se acerca a 5: tienen límite.'] },
        { texto: ['La ', letra('B'), ' no está acotada: crece sin tope.'] },
      ],
      respuesta: [letra('C'), ', ', PI('3 · (−1)ⁿ')] },
    { nivel: 3, titulo: 'Arriba hay más grado',
      enunciado: ['¿A qué número se acerca ', an('n'), ' = (n³ − 2n)/(4n² + 1) cuando n crece sin tope?'],
      alternativas: ['1/4', 'no tiene límite', '0', '−1/5', '1'],
      datos: [LM.div],
      solucion: [
        { texto: 'Arriba el grado es 3 y abajo 2: al dividir entre n², arriba queda n − 2/n, que crece sin tope, y abajo 4 + 1/n².' },
        { texto: ['La ', letra('A'), ' divide los números de las potencias más altas sin mirar que los grados son distintos. La ', letra('C'), ' aplica la regla al revés.'] },
        { texto: ['La ', letra('D'), ' da el primer término, −1/5, y la ', letra('E'), ' cree que, si arriba y abajo crecen sin tope, el cociente se acerca a 1.'] },
      ],
      respuesta: [letra('B'), ', ', PI('no tiene límite')] },
    { nivel: 3, titulo: 'Tan cerca como se pida',
      enunciado: ['En ', an('n'), ' = (3n + 1)/(n + 1), ¿desde qué lugar n todos los términos están a menos de 0,01 de 3?'],
      alternativas: ['199', '100', '201', '3', '200'],
      datos: ['La distancia entre dos números es el mayor menos el menor', 'Para restar una fracción de un entero se escribe el entero con el mismo denominador'],
      solucion: [
        { texto: 'Los términos son menores que 3: la distancia es 3 − (3n + 1)/(n + 1) = (3n + 3 − 3n − 1)/(n + 1) = 2/(n + 1).' },
        { texto: 'Se pide 2/(n + 1) < 0,01, o sea n + 1 > 200: n > 199. El primer entero es 200.', ecuacion: ['n = ', PI('200')] },
        { texto: ['La ', letra('A'), ' incluye el 199, donde la distancia es justo 2/200 = 0,01. La ', letra('B'), ' olvida el 2 del numerador.'] },
        { texto: ['La ', letra('C'), ' toma n = 201 desde n + 1 > 200. La ', letra('D'), ' da el límite, no el lugar.'] },
      ],
      respuesta: [letra('E'), ', ', PI('desde n = 200')] },
  ];
  const limite = {
    id: 'limite',
    titulo: 'Hacia dónde va una sucesión',
    pregunta: '¿A qué número se acercan los términos cuando n crece?',
    temas: ['Sucesiones monótonas y acotadas', 'Límite de sucesiones'],
    pieza: 'ejes',
    aprendizaje: 'Una sucesión converge a L si sus términos quedan tan cerca de L como se pida; en un cociente mandan las potencias más altas.',
    actividad: 'Pruebas cinco sucesiones y miras si crecen, si tienen techo y si se acercan a algo.',
    lee: {
      tarjetas: [
        { titulo: 'Saltos hacia la pared', texto: 'En un juego de patio, Mateo está a 4 m de la pared, y cada salto lo acerca la mitad de lo que le falta. Después de n saltos le faltan 4/2ⁿ metros: 2, 1, 0,5, 0,25… Lo que falta se hace tan pequeño como se quiera, pero nunca es 0.',
          // Dibujo de prueba (M4): el patio visto de lado, con la pared y los saltos de Mateo (lector, 23 dic: solo había un
          // gráfico y no se sabía que eran saltos). Cada salto es un arco de la posición anterior a la siguiente.
          dibujo: (() => {
            const pos = [0, 2, 3, 3.5, 3.75, 3.875];
            const arco = (a, b) => Array.from({ length: 13 }, (_, i) => { const x = a + (b - a) * i / 12; return [x, 0.2 + 1.6 * (b - a) / 2 * Math.sin(Math.PI * i / 12)]; });
            return EJ({
              x: { min: 0, max: 4.4, paso: 1, nombre: 'metros', decimales: 0 },
              y: { min: 0, max: 2, paso: 1, cada: 99, nombre: '', decimales: 0 },
              curvas: [{ puntos: [[4, 0], [4, 2]], rotulo: 'pared', en: [4, 2] },
                ...pos.slice(1).map((b, i) => ({ puntos: arco(pos[i], b), color: 'o', discontinua: true, rotulo: i === 0 ? 'primer salto de Mateo' : undefined, en: [0.15, 1.95] }))],
              puntos: pos.map(x => ({ x, y: 0.2, color: 'o' })),
              alt: 'Mateo salta hacia una pared que está a 4 m: cae a 2 m, 3 m, 3,5 m, 3,75 m…; le faltan 2, 1, 0,5, 0,25 metros, y nunca llega',
            });
          })() },
        { titulo: 'El límite', texto: ['Si, al crecer n, los términos quedan tan cerca de un número ', L, ' como se pida, y desde algún lugar ya no se alejan, ese número es el límite de la sucesión, y la sucesión es convergente. Si no hay tal número, es divergente.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Una sucesión es creciente si cada término es mayor que el anterior, y acotada si sus términos no salen de un tramo fijo. Prueba las cinco sucesiones y mira la forma de los puntos.' },
      ],
    },
    ejemplos: EJEMPLOS_LIMITE,
    juega: {
      consigna: 'Elige una sucesión y mira sus doce primeros términos. ¿Crece, decrece o sube y baja? ¿Tiene techo? ¿Se acerca a algún número?',
      mision: {
        texto: 'Encuentra una sucesión acotada (con techo y piso) que no tenga límite.',
        logrado: v => v.s === '(−1)ⁿ',
        bien: 'Listo: (−1)ⁿ no sale de −1 y 1, pero salta siempre entre los dos.',
      },
      voz: 'Mira la forma de los puntos, no un punto solo.',
      leyenda: [
        { s: an('n'), t: 'el término de lugar n' },
        { s: 'n', t: 'el lugar del término' },
        { s: L, t: 'el número al que se acercan' },
      ],
      controles: [{ id: 's', etiqueta: 'aₙ', opciones: Object.keys(SUCES).map(t => ({ valor: t, texto: t })) }],
      dibujo: v => {
        const S = SUCES[v.s], ps = puntosDe(S.a, 12);
        return EJ(ejes(13, Math.min(0, ...ps.map(p => p.y)), Math.max(3, ...ps.map(p => p.y)), { puntos: ps, curvas: S.lim === null ? [] : [{ puntos: [[0, S.lim], [13, S.lim]], color: 'f', discontinua: true, rotulo: `L = ${f(S.lim)}` }], alt: `Doce términos de aₙ = ${v.s}${S.lim === null ? '' : `, que se acercan a ${f(S.lim)}`}` }));
      },
      lectura: v => { const S = SUCES[v.s]; return [`${monotonia(S.a)} · ${S.cota ? 'acotada' : 'sin techo'} · ${S.lim === null ? 'sin límite' : `límite ${f(S.lim)}`}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Los términos de ', an('n'), ' = (5n + 1)/(n + 2) crecen. ¿A qué número se acercan cuando n crece sin tope?'],
      datos: ['n toma los valores 1, 2, 3, … sin tope'],
      voz: 'Piensa en n muy grande, no en los primeros términos.',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'cte', texto: '1/2', error: 'TAL-CONSTANTES', siFuera: 'Los números sueltos, 1 y 2, pesan cada vez menos: con n = 1000, arriba hay 5001 y abajo 1002.' },
        { id: 'uno', texto: '1', error: 'TAL-INF-INF', siFuera: 'Arriba y abajo crecen sin tope, pero no igual: el de arriba es casi cinco veces el de abajo.' },
        { id: 'n1', texto: '2', error: 'TAL-N1', siFuera: 'El primer término es 6/3 = 2, pero los términos siguen creciendo después.' },
      ],
      dibujo: EJ(ejes(13, 0, 6, { puntos: puntosDe(PRED, 12), alt: 'Doce términos de aₙ = (5n + 1)/(n + 2), que crecen' })),
      revelar: EJ(ejes(13, 0, 6, { puntos: puntosDe(PRED, 12), curvas: [{ puntos: [[0, 5], [13, 5]], color: 'f', discontinua: true, rotulo: 'L = 5' }], alt: 'Los términos crecen y se acercan a 5 por debajo' })),
      coincide: 'Coincide: con n grande, el 1 y el 2 pesan cada vez menos, y queda 5n/n = 5.',
      noCoincide: 'Revisemos: cuando n es muy grande, los números sueltos casi no cuentan. Divide arriba y abajo entre n.',
    },
    mira: {
      haz: ['Divide todo entre n', 'Haz crecer n', 'Mira lo que falta para 5', 'Prueba con una potencia'],
      datos: ejes(21, 0, 7, {
        puntos: puntosDe(PRED, 20).map(p => Object.assign(p, { desde: 0 })),
        // «L = 5» va a la izquierda y «a menos de 0,5» sobre el borde de arriba de la banda: en el centro de la banda los dos
        // rótulos se encimaban con la línea punteada (lector en frío, 23 dic).
        curvas: [{ puntos: [[0, 5], [21, 5]], color: 'f', discontinua: true, rotulo: 'L = 5', en: [0.6, 5], desde: 2 },
          { puntos: [[16.5, 5.5], [21, 5.5]], color: 'f', rotulo: 'a menos de 0,5', en: [21, 6.12], desde: 3 }],
        areas: [banda(5, 0.5, 16.5, 21, '', 3)],
        alt: 'aₙ = (5n + 1)/(n + 2): crece, no pasa de 5, y desde n = 17 queda a menos de 0,5 de 5',
      }),
      voz: 'Con n grande, mandan 5n y n.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con n = 1000, arriba hay 5001 y abajo 1002: el 1 y el 2 casi no cuentan.', ecuacion: [an('1000'), ' = 5001/1002 ≈ 4,991'] },
        { estado: { corte: 1 }, texto: 'Se divide arriba y abajo entre n, la potencia más alta.', ecuacion: [an('n'), ' = ', { frac: ['5 + 1/n', '1 + 2/n'] }] },
        { estado: { corte: 2 }, texto: '1/n y 2/n se acercan a 0.', ecuacion: [L, ' = ', { frac: ['5 + 0', '1 + 0'] }, ' = ', PI('5')] },
        { estado: { corte: 3 }, texto: 'Los términos crecen y nunca llegan a 5: lo que les falta, 9/(n + 2), es siempre positivo.', ecuacion: ['5 − ', an('n'), ' = ', { frac: ['9', 'n + 2'] }] },
        { estado: { corte: 3 }, texto: 'Con potencias pasa algo parecido: si r está entre 0 y 1, rⁿ se acerca a 0.', ecuacion: ['(1/2)ⁿ: 1/2, 1/4, 1/8, …'] },
      ],
    },
    regla: {
      texto: 'En un cociente de polinomios en n mandan las potencias más altas: con el mismo grado arriba y abajo, el límite es el cociente de sus coeficientes; si abajo el grado es mayor, es 0; si es mayor arriba, no hay límite.',
      ecuacion: ['lím ', { frac: ['5n + 1', 'n + 2'] }, ' = ', { frac: ['5', '1'] }, ' = 5', SEP, 'lím ', { sup: [rr, 'n'] }, ' = 0'],
      condicion: 'n crece sin tope. En la segunda igualdad, r está entre −1 y 1; si r > 1, rⁿ crece sin tope.',
      voz: 'Con n enorme, solo cuenta lo que crece más rápido.',
    },
    resuelve: { generar(s) { const r = azar(s + 900); return resuelto(caso([casoGrado1, casoGrado2, casoGrados, casoPotencias][s % 4], r, true)); } },
    ahoraTu: {
      voz: 'Divide entre la potencia más alta.',
      generar(s) { const r = azar(s + 31); return alumno(caso([casoGrado1, casoGrado2, casoGrados, casoPotencias][s % 4], r, true)); },
    },
  };

  // ---------- Idea 5: cada término sale del anterior ----------
  // Cambia: el agua del primer día y lo que sube la bomba · Permanece: se usa la mitad cada día · Progresa: los puntos,
  // que se juntan · Se reserva: a qué número se acerca otra recurrencia (Predice) · Debe verse: lo que falta para el
  // valor fijo se multiplica por α en cada paso.
  // Errores: AL34 (aₙ₊₁ leído como aₙ + 1; documentado, BA22), REC (investigación §3, documentado: calcular con la regla
  // equivocada o saltarse un término), TAL-BETA (dar β por el valor fijo), TAL-DIVIDE-ALFA (L = β/α), SIG (L = β/(1 + α)),
  // TAL-CRECE (creer que una sucesión creciente no tiene techo: investigación §3, ACO), TAL-PARENTESIS (multiplicar
  // también lo que se suma), TAL-ARITMETICA (tratar Fibonacci como una aritmética). Hipótesis de diseño salvo las dichas.
  const eqA = x => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? ' = ' : ' ≈ ') + f(x);
  const tanque = (a1, b, N = 10) => { const v = [a1]; for (let i = 1; i < N; i++) v.push(v[i - 1] / 2 + b); return v; };
  const RC = {
    sig: [an('n + 1'), ' es el término que sigue a ', an('n')],
    sig2: [an('n + 2'), ' es el término que va dos lugares después de ', an('n')],
    fibo: [an('n + 2'), ' = ', an('n + 1'), ' + ', an('n')],
    // Punto 13: la herramienta del valor fijo va en Datos cuando el ejercicio la usa (auditoría, 23 dic).
    fijo: 'Si los términos se acercan a un número L, ese número cumple la misma regla que los términos',
    falta: ['Lo que falta para el valor fijo L se multiplica por α en cada paso: ', an('n + 1'), ' − L = α(', an('n'), ' − L)'],
  };
  const recTxt = (k, b) => [an('n + 1'), ' = ', an('n'), `/${k} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`];
  // Ahora tú 5 (tipo 0): los primeros términos de aₙ₊₁ = p · aₙ + q.
  function casoTerminos(r) {
    const p = r.uno([2, 3, -2, -1]), q = r.noCero(-6, 6), a1 = r.noCero(-4, 5);
    const sig = x => p * x + q, a = [a1, sig(a1)]; a.push(sig(a[1])); a.push(sig(a[2])); a.push(sig(a[3]));
    const par2 = x => p * (x + q);
    const b2 = par2(par2(par2(a1)));
    const regla = [an('n + 1'), ` = ${p === -1 ? '−' : f(p, 0)}`, an('n'), ` ${q < 0 ? '−' : '+'} ${Math.abs(q)}`];
    return {
      preg: ['Una sucesión cumple ', ...regla, ', con ', an('1'), ` = ${f(a1, 0)}. ¿Cuánto vale `, an('4'), '?'],
      datos: [RC.sig],
      bien: f(a[3], 0),
      malas: [
        { id: 'tres', texto: f(a[2], 0), error: 'REC', siFuera: `${f(a[2], 0)} es el tercer término: desde el primero hasta el cuarto se aplica la regla tres veces.` },
        { id: 'cinco', texto: f(a[4], 0), error: 'REC', siFuera: `${f(a[4], 0)} es el quinto término: la regla se aplicó una vez de más.` },
        { id: 'par', texto: f(b2, 0), error: 'TAL-PARENTESIS', siFuera: `Eso multiplica también el ${f(q, 0)}: calcula ${f(p, 0)}(aₙ ${q < 0 ? '−' : '+'} ${Math.abs(q)}). La regla multiplica solo el término anterior y después suma ${f(q, 0)}.` },
      ],
      sol: { texto: 'Se aplica la regla tres veces, desde el primero.', ecuacion: [an('2'), ` = ${f(a[1], 0)}`, SEP, an('3'), ` = ${f(a[2], 0)}`, SEP, an('4'), ' = ', PI(f(a[3], 0))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', an('4'), ', el cuarto término.'] },
        { tipo: 'regla', texto: ['Cada término sale del anterior con la regla; ', an('n + 1'), ' es el que sigue a ', an('n'), ', no ', an('n'), ' + 1.'] },
        { tipo: 'cuentas', texto: `Se aplica la regla tres veces desde ${f(a1, 0)}.`, ecuacion: [an('2'), ` = ${f(a[1], 0)}`, SEP, an('3'), ` = ${f(a[2], 0)}`, SEP, an('4'), ' = ', PI(f(a[3], 0))] },
        { tipo: 'sentido', texto: `Comprobación del último paso: ${p === -1 ? '−' : f(p, 0)}${p === -1 ? '' : ' · '}${par(a[2])} ${q < 0 ? '−' : '+'} ${Math.abs(q)} = ${f(a[3], 0)}. Cuadra.` },
      ],
      resp: [an('4'), ' = ', PI(f(a[3], 0))],
      v: { tipo: 'terminos', p, q, a1, k: 4 },
    };
  }
  // Ahora tú 5 (tipo 1): el valor fijo de aₙ₊₁ = aₙ/k + β.
  function casoFijo(r) {
    const k = r.ent(2, 5), t = r.ent(1, 9), b = (k - 1) * t, a1 = r.ent(0, 30), Lv = k * t;
    if (a1 === Lv) return null;
    return {
      preg: ['Una sucesión cumple ', ...recTxt(k, b), ', con ', an('1'), ` = ${a1}. ¿A qué número se acercan sus términos?`],
      datos: [RC.sig, RC.fijo],
      bien: f(Lv, 0),
      malas: [
        { id: 'beta', texto: f(b, 0), error: 'TAL-BETA', siFuera: `${b} es lo que se suma en cada paso. El número al que se acercan cumple L = L/${k} + ${b}.` },
        { id: 'div', texto: f(b * k, 0), error: 'TAL-DIVIDE-ALFA', siFuera: `Eso divide ${b} entre 1/${k}. De L = L/${k} + ${b} sale L − L/${k} = ${b}: se divide entre 1 − 1/${k}.` },
        { id: 'sig', texto: fr(b * k, k + 1), error: 'SIG', siFuera: `Eso divide entre 1 + 1/${k}. Al pasar L/${k} al otro lado cambia de signo: L − L/${k} = ${b}.` },
      ],
      sol: { texto: 'El número L al que se acercan cumple la misma regla.', ecuacion: [L, ` = `, L, `/${k} + ${b}`, SEP, L, ` = ${b} ÷ ${fr(k - 1, k)} = `, PI(f(Lv, 0))] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el número al que se acercan los términos cuando n crece.' },
        { tipo: 'regla', texto: ['Si los términos se acercan a L, con n grande ', an('n'), ' y ', an('n + 1'), ' valen casi L: L cumple la regla.'], ecuacion: [L, ' = ', al, L, ' + β'] },
        { tipo: 'cuentas', texto: `Se despeja L.`, ecuacion: [L, ` − `, L, `/${k} = ${b}`, SEP, L, ` = `, PI(f(Lv, 0))] },
        { tipo: 'sentido', texto: `Lo que falta para ${Lv} se divide entre ${k} en cada paso, así que se achica, empiece donde empiece. El primer término, ${a1}, no cambia el número.` },
      ],
      resp: [L, ' = ', PI(f(Lv, 0))],
      v: { tipo: 'fijo', alfa: [1, k], b, a1 },
    };
  }
  // Ahora tú 5 (tipo 2): Fibonacci con otro comienzo.
  function casoFibo(r) {
    const a1 = r.ent(1, 6), a2 = r.ent(1, 9);
    if (a1 === a2) return null;
    const a = [a1, a2]; for (let i = 2; i < 8; i++) a.push(a[i - 1] + a[i - 2]);
    const k = r.ent(6, 7), bien = a[k - 1], arit = a1 + (k - 1) * (a2 - a1);
    return {
      preg: ['Una sucesión empieza con ', an('1'), ` = ${a1} y `, an('2'), ` = ${a2}, y desde ahí cada término es la suma de los dos anteriores. ¿Cuánto vale `, an(k), '?'],
      datos: [RC.fibo, RC.sig2],
      bien: f(bien, 0),
      malas: [
        { id: 'antes', texto: f(a[k - 2], 0), error: 'REC', siFuera: `${f(a[k - 2], 0)} es el término de lugar ${k - 1}. Falta un paso más.` },
        { id: 'despues', texto: f(a[k], 0), error: 'REC', siFuera: `${f(a[k], 0)} es el término de lugar ${k + 1}: hay un paso de más.` },
        { id: 'arit', texto: f(arit, 0), error: 'TAL-ARITMETICA', siFuera: `Eso suma siempre ${a2 - a1}, como en una aritmética. Aquí cada término es la suma de los dos anteriores.` },
      ],
      sol: { texto: 'Cada término es la suma de los dos anteriores.', ecuacion: [a.slice(0, k).map(x => f(x, 0)).join(', ')] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', an(k), ', el término de lugar ', `${k}.`] },
        { tipo: 'regla', texto: 'Con dos términos de arranque, cada término siguiente es la suma de los dos anteriores.', ecuacion: [an('n + 2'), ' = ', an('n + 1'), ' + ', an('n')] },
        { tipo: 'cuentas', texto: 'Se escribe la lista hasta el lugar pedido.', ecuacion: [a.slice(0, k).map(x => f(x, 0)).join(', ')] },
        { tipo: 'sentido', texto: `Último paso: ${a[k - 3]} + ${a[k - 2]} = ${bien}. Cuadra.` },
      ],
      resp: [an(k), ' = ', PI(f(bien, 0))],
      v: { tipo: 'fibo', a1, a2, k },
    };
  }
  // Ahora tú 5 (tipo 3, de examen): β desde el valor fijo.
  function casoBeta(r) {
    const k = r.ent(2, 5), t = r.ent(2, 9), Lv = k * t, b = (k - 1) * t;
    return {
      preg: ['Los términos de la sucesión ', an('n + 1'), ' = ', an('n'), `/${k} + β se acercan a ${Lv}. ¿Cuánto vale β?`],
      datos: [RC.sig, RC.fijo],
      bien: f(b, 0),
      malas: [
        { id: 'alfa', texto: f(t, 0), error: 'TAL-DIVIDE-ALFA', siFuera: `${t} es ${Lv}/${k}, la parte de L que viene del término anterior. β es lo que falta: ${Lv} − ${t}.` },
        { id: 'L', texto: f(Lv, 0), error: 'TAL-BETA', siFuera: `${Lv} es el número al que se acercan, no lo que se suma en cada paso.` },
        { id: 'sig', texto: f(Lv + t, 0), error: 'SIG', siFuera: `Eso suma ${Lv} + ${Lv}/${k}. De ${Lv} = ${Lv}/${k} + β sale β = ${Lv} − ${Lv}/${k}.` },
      ],
      sol: { texto: `El número ${Lv} cumple la regla.`, ecuacion: [`${Lv} = ${Lv}/${k} + β`, SEP, `β = ${Lv} − ${t} = `, PI(f(b, 0))] },
      pasos: [
        { tipo: 'pide', texto: `Piden β, lo que se suma en cada paso, sabiendo a qué número se acercan los términos.` },
        { tipo: 'regla', texto: 'El número al que se acercan cumple la misma regla que los términos.', ecuacion: [L, ' = ', al, L, ' + β'] },
        { tipo: 'cuentas', texto: `Con L = ${Lv}:`, ecuacion: [`${Lv} = ${Lv}/${k} + β`, SEP, 'β = ', PI(f(b, 0))] },
        { tipo: 'sentido', texto: `Con β = ${b}, empezando en ${Lv}, el siguiente es ${t} + ${b} = ${Lv}: se queda quieto. Cuadra.` },
      ],
      resp: ['β = ', PI(f(b, 0))],
      v: { tipo: 'beta', k, Lv },
    };
  }
  const EJEMPLOS_RECURRENCIA = [
    { nivel: 1, titulo: 'Los primeros términos',
      enunciado: ['Una sucesión cumple ', an('n + 1'), ' = 2', an('n'), ' − 1, con ', an('1'), ' = 3. ¿Cuánto vale ', an('4'), '?'],
      datos: [RC.sig],
      solucion: [{ texto: 'Se aplica la regla tres veces.', ecuacion: [an('2'), ' = 2 · 3 − 1 = 5', SEP, an('3'), ' = 2 · 5 − 1 = 9', SEP, an('4'), ' = 2 · 9 − 1 = ', PI('17')] }],
      respuesta: [an('4'), ' = ', PI('17')] },
    { nivel: 1, titulo: 'La sucesión de Fibonacci',
      enunciado: ['La sucesión de Fibonacci empieza con ', an('1'), ' = 1 y ', an('2'), ' = 1, y cada término siguiente es la suma de los dos anteriores. ¿Cuánto vale ', an('8'), '?'],
      datos: [RC.fibo, RC.sig2],
      solucion: [{ texto: 'Cada término suma los dos anteriores.', ecuacion: ['1, 1, 2, 3, 5, 8, 13, 21'] },
        { texto: 'El octavo es 8 + 13.', ecuacion: [an('8'), ' = ', PI('21')] }],
      respuesta: [an('8'), ' = ', PI('21')] },
    { nivel: 1, titulo: 'El valor fijo',
      enunciado: ['Los términos de ', an('n + 1'), ' = ', an('n'), '/2 + 5 se acercan a un número. ¿A cuál?'],
      datos: [RC.sig, RC.fijo],
      solucion: [{ texto: 'Ese número cumple la misma regla.', ecuacion: [L, ' = ', L, '/2 + 5', SEP, L, '/2 = 5', SEP, L, ' = ', PI('10')] }],
      respuesta: [L, ' = ', PI('10')] },
    { nivel: 1, titulo: 'Un tanque que no cambia',
      enunciado: ['El agua de un tanque cumple ', an('n + 1'), ' = ', an('n'), '/2 + 400, en litros, con ', an('1'), ' = 800. ¿Cuánto vale ', an('5'), '?'],
      datos: [RC.sig],
      solucion: [{ texto: 'Con 800 litros, el día siguiente empieza con lo mismo.', ecuacion: [an('2'), ' = 800/2 + 400 = 800'] },
        { texto: 'Si un término se repite, todos los siguientes también.', ecuacion: [an('5'), ' = ', PI('800')] }],
      respuesta: [an('5'), ' = ', PI('800 L')] },
    { nivel: 1, titulo: 'El que sigue',
      enunciado: ['Una sucesión cumple ', an('n + 1'), ' = 3', an('n'), ', con ', an('1'), ' = 2. ¿Cuánto vale ', an('2'), '?'],
      datos: [RC.sig],
      solucion: [{ texto: [an('2'), ' es el término que sigue a ', an('1'), ': se triplica el anterior.'], ecuacion: [an('2'), ' = 3 · 2 = ', PI('6')] },
        { texto: [an('n + 1'), ' no es ', an('n'), ' + 1: no se suma 1, se pasa al lugar siguiente.'] }],
      respuesta: [an('2'), ' = ', PI('6')] },
    { nivel: 2, titulo: 'Un primer término especial',
      enunciado: ['Una sucesión cumple ', an('n + 1'), ' = 3', an('n'), ' − 4, con ', an('1'), ' = 2. ¿Cuánto vale ', an('10'), '?'],
      datos: [RC.sig],
      solucion: [{ texto: 'El segundo término repite al primero.', ecuacion: [an('2'), ' = 3 · 2 − 4 = 2'] },
        { texto: 'Si un término se repite, la regla da siempre lo mismo.', ecuacion: [an('10'), ' = ', PI('2')] }],
      respuesta: [an('10'), ' = ', PI('2')] },
    { nivel: 2, titulo: 'Otro comienzo',
      enunciado: ['Una sucesión empieza con ', an('1'), ' = 2 y ', an('2'), ' = 5, y cada término siguiente es la suma de los dos anteriores. ¿Cuánto vale ', an('6'), '?'],
      datos: [RC.fibo, RC.sig2],
      solucion: [{ texto: 'Cada término suma los dos anteriores.', ecuacion: ['2, 5, 7, 12, 19, 31'] }],
      respuesta: [an('6'), ' = ', PI('31')] },
    { nivel: 2, titulo: 'Hacia dónde va',
      enunciado: ['Una sucesión cumple ', an('n + 1'), ' = 0,8', an('n'), ' + 6, con ', an('1'), ' = 0. ¿A qué número se acercan sus términos?'],
      datos: [RC.sig, RC.fijo],
      solucion: [{ texto: 'El número L cumple la regla.', ecuacion: [L, ' = 0,8', L, ' + 6', SEP, '0,2', L, ' = 6', SEP, L, ' = ', PI('30')] },
        { texto: '0,8 está entre −1 y 1: lo que falta para 30 se achica en cada paso.' }],
      respuesta: [L, ' = ', PI('30')] },
    { nivel: 2, titulo: 'Lo que falta se reparte',
      enunciado: ['Una sucesión cumple ', an('n + 1'), ' = ', an('n'), '/2 + 3, con ', an('1'), ' = 22. ¿Cuánto vale ', an('5'), '?'],
      datos: [RC.sig, RC.fijo, RC.falta],
      solucion: [{ texto: 'El valor fijo cumple L = L/2 + 3, o sea L = 6. Lo que falta para 6 se divide entre 2 en cada paso.', ecuacion: [an('1'), ' − 6 = 16', SEP, an('5'), ' − 6 = 16 ÷ 2⁴ = 1'] },
        { texto: 'Se suma el 6.', ecuacion: [an('5'), ' = 6 + 1 = ', PI('7')] }],
      respuesta: [an('5'), ' = ', PI('7')] },
    { nivel: 2, titulo: 'El tanque de la casa',
      enunciado: ['Un tanque tiene 1000 litros la mañana del día 1. Cada día se usa la mitad del agua y en la noche la bomba sube 400 litros. ¿Cuánto tiene la mañana del día 4?'],
      datos: [[an('n + 1'), ' = ', an('n'), '/2 + 400, en litros']],
      solucion: [{ texto: 'Se aplica la regla tres veces.', ecuacion: [an('2'), ' = 500 + 400 = 900', SEP, an('3'), ' = 450 + 400 = 850', SEP, an('4'), ' = 425 + 400 = ', PI('825')] }],
      respuesta: [PI('825 L')] },
    { nivel: 3, titulo: 'Hallar lo que se suma',
      enunciado: ['Los términos de la sucesión ', an('n + 1'), ' = ', an('n'), '/4 + β se acercan a 12. ¿Cuánto vale β?'],
      alternativas: ['3', '12', '15', '48', '9'],
      datos: [RC.sig, RC.fijo],
      solucion: [
        { texto: 'El número 12 cumple la regla.', ecuacion: ['12 = 12/4 + β', SEP, 'β = 12 − 3 = ', PI('9')] },
        { texto: ['La ', letra('A'), ' da 12/4, la parte que viene del término anterior. La ', letra('B'), ' da el número al que se acercan.'] },
        { texto: ['La ', letra('C'), ' suma 12 + 3 en vez de restar, y la ', letra('D'), ' divide 12 entre 1/4.'] },
      ],
      respuesta: [letra('E'), ', ', 'β = ', PI('9')] },
    { nivel: 3, titulo: '¿Cuál se acerca a un número?',
      enunciado: ['¿Cuál de estas sucesiones se acerca a un número, cualquiera que sea su primer término?'],
      alternativas: ['aₙ₊₁ = 2aₙ + 1', 'aₙ₊₁ = aₙ + 3', 'aₙ₊₁ = −aₙ/2 + 6', 'aₙ₊₁ = −3aₙ', 'aₙ₊₁ = aₙ²'],
      datos: [RC.sig, RC.falta],
      solucion: [
        { texto: 'Con α = −1/2, lo que falta para el valor fijo se multiplica por −1/2: cambia de signo y se achica a la mitad. L = 6 ÷ 3/2 = 4.', ecuacion: [L, ' = ', PI('4')] },
        { texto: ['La ', letra('A'), ' duplica lo que falta, y la ', letra('D'), ' lo multiplica por −3: se aleja. La ', letra('B'), ' suma 3 siempre: crece sin tope.'] },
        { texto: ['La ', letra('E'), ' depende del comienzo: con 2 da 4, 16, 256… y crece sin tope.'] },
      ],
      respuesta: [letra('C'), ', ', PI('aₙ₊₁ = −aₙ/2 + 6')] },
    { nivel: 3, titulo: 'Fibonacci hacia atrás',
      enunciado: ['En una sucesión, cada término desde el tercero es la suma de los dos anteriores. Si ', an('3'), ' = 7 y ', an('5'), ' = 18, ¿cuánto vale ', an('1'), '?'],
      alternativas: ['3', '4', '11', '29', '7'],
      datos: [RC.fibo, RC.sig2],
      solucion: [
        { texto: 'Hacia atrás se resta: cada término es el que va dos lugares después menos el siguiente.', ecuacion: [an('4'), ' = 18 − 7 = 11'] },
        { texto: 'Se sigue hacia atrás.', ecuacion: [an('2'), ' = 11 − 7 = 4', SEP, an('1'), ' = 7 − 4 = ', PI('3')] },
        { texto: ['La ', letra('B'), ' da ', an('2'), ' y la ', letra('C'), ' da ', an('4'), '. La ', letra('D'), ' avanza hasta ', an('6'), ' = 18 + 11, y la ', letra('E'), ' repite el dato ', an('3'), '.'] },
      ],
      respuesta: [letra('A'), ', ', an('1'), ' = ', PI('3')] },
    { nivel: 3, titulo: 'Cerca del valor fijo',
      enunciado: ['Una sucesión cumple ', an('n + 1'), ' = ', an('n'), '/3 + 8, con ', an('1'), ' = 3. ¿Cuánto vale ', an('4'), '?'],
      alternativas: ['12', '11', '107/9', '35/3', '6'],
      datos: [RC.sig],
      solucion: [
        { texto: 'Se aplica la regla tres veces.', ecuacion: [an('2'), ' = 3/3 + 8 = 9', SEP, an('3'), ' = 9/3 + 8 = 11', SEP, an('4'), ' = 11/3 + 8 = ', PI('35/3')] },
        { texto: ['La ', letra('A'), ' da el valor fijo, 12, al que se acercan sin llegar. La ', letra('B'), ' para en ', an('3'), ', y la ', letra('C'), ' sigue hasta ', an('5'), '.'] },
        { texto: ['La ', letra('E'), ' lee ', an('n + 1'), ' como ', an('n'), ' + 1: cree que cada término es el anterior más 1, y da 3 + 1 + 1 + 1 = 6.'] },
      ],
      respuesta: [letra('D'), ', ', PI('35/3')] },
    { nivel: 3, titulo: 'Una cisterna que se llena',
      enunciado: ['Una cisterna pierde cada día la cuarta parte de su agua, y en la noche recibe 300 litros. ¿A qué cantidad se acerca el agua de cada mañana?'],
      alternativas: ['300 L', '1200 L', '400 L', '240 L', '225 L'],
      datos: [[an('n + 1'), ' = (3/4)', an('n'), ' + 300, en litros'], RC.fijo],
      solucion: [
        { texto: 'Si pierde la cuarta parte, quedan 3/4. El valor fijo cumple la regla.', ecuacion: [L, ' = (3/4)', L, ' + 300', SEP, L, ' = ', PI('1200 L')] },
        { texto: ['La ', letra('A'), ' da lo que entra cada noche. La ', letra('C'), ' divide 300 entre 3/4.'] },
        { texto: ['La ', letra('D'), ' divide entre 1 + 1/4, con el signo cambiado, y la ', letra('E'), ' multiplica 300 por 3/4.'] },
      ],
      respuesta: [letra('B'), ', ', PI('1200 L')] },
  ];
  const PRED_REC = (() => { const v = [0]; for (let i = 1; i < 12; i++) v.push(v[i - 1] / 3 + 6); return v; })();
  const recurrencia = {
    id: 'recurrencia',
    titulo: 'Cada término sale del anterior',
    pregunta: '¿A dónde va una sucesión cuando cada término sale del anterior?',
    temas: ['Sucesiones recurrentes y Fibonacci'],
    pieza: 'ejes',
    aprendizaje: 'En aₙ₊₁ = αaₙ + β, el valor fijo cumple L = αL + β; si α está entre −1 y 1, los términos se acercan a L.',
    actividad: 'Cambias el agua del primer día y la bomba, y miras hacia dónde van los días.',
    lee: {
      tarjetas: [
        { titulo: 'El tanque de la casa', texto: 'El tanque de agua de una casa guarda hasta 1100 litros. Cada día se usa la mitad del agua que hay en la mañana, y en la noche la bomba sube más agua. Lo que hay mañana depende de lo que hay hoy.',
          // Dibujo de prueba (docs/plan-calidad.md, M4; Gerson decide si lo reemplaza): el tanque de frente, con el agua
          // de la mañana del día 1 y la marca de lleno, sobre la regla de litros (lector en frío, 23 dic: no se veía).
          dibujo: EJ({
            x: { min: 0, max: 4, paso: 4, cada: 99, nombre: '', decimales: 0 },
            y: { min: 0, max: 1100, paso: 100, cada: 99, nombre: 'litros', decimales: 0 },   // sin cifras en el eje: «1 000» se cortaba a la izquierda; los litros van en los rótulos
            areas: [{ puntos: [[1, 0], [3, 0], [3, 1000], [1, 1000]], cerrada: true, color: 'o', rotulo: '1000 L el día 1' }],
            curvas: [{ puntos: [[1, 1100], [1, 0], [3, 0], [3, 1100]] },
              { puntos: [[0.7, 1100], [3.3, 1100]], discontinua: true, rotulo: 'lleno: 1100 L', en: [3.3, 1100] }],
            alt: 'Tanque de agua de frente: guarda hasta 1100 litros y la mañana del día 1 tiene 1000 litros',
          }) },
        { titulo: 'Una regla que mira atrás', texto: ['Una sucesión recurrente da cada término a partir del anterior. Con una bomba de 400 litros, ', an('n + 1'), ' = ', an('n'), '/2 + 400: ', an('n + 1'), ' es el término que sigue a ', an('n'), ', no ', an('n'), ' + 1. Para arrancar hace falta una condición inicial: el primer término, ', an('1'), '.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el agua del primer día y lo que sube la bomba. Mira hacia dónde van los puntos y si alguna vez se quedan quietos.' },
      ],
    },
    ejemplos: EJEMPLOS_RECURRENCIA,
    juega: {
      consigna: 'Cada día se usa la mitad del agua, y en la noche la bomba sube β litros. Elige el primer día y la bomba.',
      mision: {
        texto: 'Con la bomba de 400 litros, logra que cada mañana haya lo mismo.',
        logrado: v => v.b === 400 && v.a1 === 800,
        bien: 'Listo: con 800 litros, se usan 400 y la bomba sube 400.',
      },
      voz: 'Mira si los puntos se juntan o se quedan quietos.',
      leyenda: [
        { s: an('n'), t: 'litros en la mañana del día n' },
        { s: an('1'), t: 'litros el primer día' },
        { s: 'β', t: 'litros que sube la bomba' },
      ],
      controles: [
        { id: 'a1', etiqueta: 'a₁ (litros)', min: 0, max: 1100, paso: 100, inicio: 1000, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'β (bomba)', opciones: [{ valor: 200, texto: '200 L' }, { valor: 400, texto: '400 L' }], inicio: 400 },
      ],
      dibujo: v => { const t = tanque(v.a1, v.b); return EJ(ejes(11, 0, 1200, { puntos: t.map((y, i) => ({ x: i + 1, y, color: 'o' })), alt: `Litros cada mañana durante diez días, empezando con ${v.a1}` }, )); },
      lectura: v => { const t = tanque(v.a1, v.b); return [an('n + 1'), ' = ', an('n'), `/2 + ${v.b}`, SEP, an('10'), eqA(t[9])]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Una sucesión cumple ', an('n + 1'), ' = ', an('n'), '/3 + 6, con ', an('1'), ' = 0. ¿A qué número se acercan sus términos?'],
      datos: [[an('1'), ' = 0'], [an('2'), ' = 6'], [an('3'), ' = 8']],
      voz: 'Mira cuánto sube cada término respecto del anterior.',
      opciones: [
        { id: 'c', texto: '9', correcta: true },
        { id: 'beta', texto: '6', error: 'TAL-BETA', siFuera: '6 es lo que se suma en cada paso, pero los términos ya pasaron de 6: el tercero es 8.' },
        { id: 'div', texto: '18', error: 'TAL-DIVIDE-ALFA', siFuera: '18 divide 6 entre 1/3. El número cumple L = L/3 + 6: L − L/3 = 6, y se divide entre 2/3.' },
        { id: 'crece', texto: 'Crecen sin tope', error: 'TAL-CRECE', siFuera: 'Crecen, pero cada vez menos: suben 6, después 2, después 2/3. Cada subida es la tercera parte de la anterior.' },
      ],
      dibujo: EJ(ejes(11, 0, 12, { puntos: PRED_REC.slice(0, 3).map((y, i) => ({ x: i + 1, y, color: 'o' })), alt: 'Los tres primeros términos: 0, 6 y 8' })),
      revelar: EJ(ejes(11, 0, 12, { puntos: PRED_REC.slice(0, 10).map((y, i) => ({ x: i + 1, y, color: 'o' })), curvas: [{ puntos: [[0, 9], [11, 9]], color: 'f', discontinua: true, rotulo: 'L = 9' }], alt: 'Diez términos que suben cada vez menos y se acercan a 9' })),
      coincide: 'Coincide: 9 cumple la regla, 9/3 + 6 = 9, y lo que falta para 9 se divide entre 3 en cada paso.',
      noCoincide: 'Revisemos: si los términos se acercan a un número L, con n grande el término y el siguiente valen casi L. Prueba L = L/3 + 6.',
    },
    mira: {
      haz: ['Pon L en la regla', 'Despeja L', 'Mira cuánto falta cada vez', 'Sigue hasta el término 10'],
      datos: ejes(11, 0, 12, {
        puntos: PRED_REC.slice(0, 10).map((y, i) => ({ x: i + 1, y, color: 'o', desde: i < 4 ? 0 : 3 })),
        curvas: [{ puntos: [[0, 9], [11, 9]], color: 'f', discontinua: true, rotulo: 'L = 9', desde: 2 }],
        alt: 'aₙ₊₁ = aₙ/3 + 6 desde 0: los términos suben cada vez menos y se acercan a 9',
      }),
      voz: 'Lo que falta para el valor fijo se divide entre 3.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los términos suben cada vez menos: 6, después 2, después 2/3.', ecuacion: [an('2'), ' = 6', SEP, an('3'), ' = 8', SEP, an('4'), ' = 26/3'] },
        { estado: { corte: 1 }, texto: 'Si se acercan a un número L, con n grande el término y el siguiente valen casi L. Entonces L cumple la regla.', ecuacion: [L, ' = ', L, '/3 + 6'] },
        { estado: { corte: 2 }, texto: 'Se despeja L.', ecuacion: [L, ' − ', L, '/3 = 6', SEP, '(2/3)', L, ' = 6', SEP, L, ' = ', PI('9')] },
        { estado: { corte: 2 }, texto: 'Lo que le falta a cada término para llegar a 9 se divide entre 3 en el paso siguiente.', ecuacion: [an('n + 1'), ' − 9 = ', { frac: [[an('n'), ' − 9'], '3'] }] },
        { estado: { corte: 3 }, texto: 'Lo que falta se achica sin parar: los términos se acercan a 9, empiecen donde empiecen.', ecuacion: ['9 − ', an('n'), ' = 9 · ', { sup: ['(1/3)', 'n − 1'] }] },
      ],
    },
    regla: {
      texto: 'En una recurrencia aₙ₊₁ = αaₙ + β, el valor fijo L cumple L = αL + β, o sea L = β/(1 − α). Lo que falta para L se multiplica por α en cada paso; si α está entre −1 y 1, se achica y los términos se acercan a L.',
      ecuacion: [L, ' = ', { frac: ['β', ['1 − ', al]] }, SEP, an('n + 1'), ' − ', L, ' = ', al, '(', an('n'), ' − ', L, ')'],
      condicion: 'α está entre −1 y 1. Con α mayor que 1, o igual a −1 o menos, los términos no se acercan a L, salvo que empiecen en L. Con α = 1 no hay valor fijo: cada paso suma β.',
      voz: 'El valor fijo cumple la misma regla.',
    },
    resuelve: { generar(s) { const r = azar(s + 900); return resuelto(caso([casoTerminos, casoFijo, casoFibo, casoBeta][s % 4], r, true)); } },
    ahoraTu: {
      voz: 'Mira qué piden: un término, o el número al que se acercan.',
      generar(s) { const r = azar(s + 31); return alumno(caso([casoTerminos, casoFijo, casoFibo, casoBeta][s % 4], r, true)); },
    },
  };

  // ---------- Idea 6: la suma infinita es un límite ----------
  // Cambia: la razón r, arrastrando S₂ = 1 + r · Permanece: a₁ = 1 y los ejes n, Sₙ (de rango fijo) · Progresa: las
  // sumas parciales · Se reserva: la armónica, cuyos términos tienden a 0 y la suma no se detiene (Predice, la misma de
  // antes: sus opciones conservan los ids) · Debe verse: converger es que Sₙ se acerque a un número.
  // Errores: TAL-TERMINO-CERO (que los términos tiendan a 0 basta: investigación §3, CER, hipótesis de diseño),
  // TAL-GEOM-ARMONICA, TAL-EMPIEZA-1 (usar la fórmula con un primer término que la serie no tiene), SIG (dividir entre
  // 1 + r), TAL-JUNTA-RAZONES (sumar las razones de dos geométricas como si fueran una), TAL-QUEDAN-DOS y TAL-FACTOR (de
  // la idea 3), TAL-NO-SUMA (creer que una suma sin fin no puede dar un número). Hipótesis de diseño.
  const RAZONES = { '1/2': [1, 2], '1/3': [1, 3], '2/3': [2, 3], '−1/2': [-1, 2], '1': [1, 1] };
  const parciales = (q, N) => { let sAcc = 0; return Array.from({ length: N }, (_, k) => { sAcc += q ** k; return { x: k + 1, y: sAcc }; }); };
  const armonica = N => { let sAcc = 0; return Array.from({ length: N }, (_, k) => (sAcc += 1 / (k + 1))); };
  const ejesS = (xmax, ymax, extra) => Object.assign(ejes(xmax, 0, ymax), extra, { y: Object.assign(ejes(xmax, 0, ymax).y, { nombre: 'Sₙ', color: 'f' }) });
  const SG = {
    geo: 'Una geométrica de razón r, con r entre −1 y 1, suma su primer término dividido entre 1 − r',
    sig: 'Σ manda sumar la expresión con n desde el número de abajo, sin fin',
  };
  const potTxt = (p, q, e) => fr(p ** e, q ** e);
  // Ahora tú 6 (tipo 0): una geométrica que empieza más adelante.
  function casoCola(r) {
    const [p, q] = r.uno([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 5]]), j = r.ent(2, 3);
    const bien = fr(p ** j, q ** (j - 1) * (q - p));
    const t = [j, j + 1, j + 2].map(e => potTxt(p, q, e));
    return {
      preg: ['¿Cuánto vale ', SIG('∞', `n = ${j}`), ` (${fr(p, q)})ⁿ = ${t.join(' + ')} + …?`],
      datos: [SG.geo, SG.sig],
      bien,
      malas: [
        { id: 'uno', texto: fr(q, q - p), error: 'TAL-EMPIEZA-1', siFuera: `${fr(q, q - p)} sería la suma desde n = 0, con primer término 1. Esta serie empieza en ${t[0]}.` },
        { id: 'r', texto: fr(p, q - p), error: 'TAL-EMPIEZA-1', siFuera: `${fr(p, q - p)} sería la suma desde n = 1, con primer término ${fr(p, q)}. Esta serie empieza en ${t[0]}.` },
        { id: 'sig', texto: fr(p ** j, q ** (j - 1) * (q + p)), error: 'SIG', siFuera: `El primer término ${t[0]} está bien, pero se divide entre 1 − ${fr(p, q)}, no entre 1 + ${fr(p, q)}.` },
      ],
      sol: { texto: `Es una geométrica de razón ${fr(p, q)} que empieza en ${t[0]}.`, ecuacion: [PI('S'), ` = ${t[0]} ÷ (1 − ${fr(p, q)}) = ${t[0]} ÷ ${fr(q - p, q)} = `, PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: `Piden la suma de todos los términos, desde n = ${j} en adelante.` },
        { tipo: 'datos', texto: `El primer término es (${fr(p, q)})${sup(j)} = ${t[0]}, y cada término es el anterior por ${fr(p, q)}.` },
        { tipo: 'regla', texto: 'Una geométrica con razón entre −1 y 1 suma su primer término entre 1 − r, empiece donde empiece.', ecuacion: [PI('S'), ' = ', { frac: [an('1'), ['1 − ', rr]] }] },
        { tipo: 'cuentas', texto: `Con primer término ${t[0]} y r = ${fr(p, q)}:`, ecuacion: [PI('S'), ` = ${t[0]} ÷ ${fr(q - p, q)} = `, PI(bien)] },
        { tipo: 'sentido', texto: `La suma es mayor que el primer término, ${t[0]}, y menor que la suma desde n = 1, ${fr(p, q - p)}. Cuadra.` },
      ],
      resp: [PI('S'), ' = ', PI(bien)],
      v: { tipo: 'cola', p, q, j },
    };
  }
  // Ahora tú 6 (tipo 1): Σ (bⁿ + cⁿ)/eⁿ, dos geométricas.
  function casoDosSeries(r) {
    const e = r.ent(4, 7), b = r.ent(1, e - 2), c = r.ent(1, e - 1 - b);
    if (b === c) return null;
    const bien = fr(b * (e - c) + c * (e - b), (e - b) * (e - c));
    return {
      preg: ['¿Cuánto vale ', SIG('∞', 'n = 1'), ` (${b === 1 ? '1' : `${b}ⁿ`} + ${c === 1 ? '1' : `${c}ⁿ`})/${e}ⁿ?`],
      datos: [SG.geo, SG.sig, `(${b === 1 ? '1' : `${b}ⁿ`} + ${c === 1 ? '1' : `${c}ⁿ`})/${e}ⁿ = (${fr(b, e)})ⁿ + (${fr(c, e)})ⁿ`],
      bien,
      malas: [
        { id: 'junta', texto: fr(b + c, e - b - c), error: 'TAL-JUNTA-RAZONES', siFuera: `Eso toma una sola geométrica de razón ${fr(b + c, e)}. Pero (${fr(b, e)})ⁿ + (${fr(c, e)})ⁿ no es (${fr(b + c, e)})ⁿ: son dos geométricas que se suman aparte.` },
        { id: 'cero', texto: fr(e * (e - c) + e * (e - b), (e - b) * (e - c)), error: 'TAL-EMPIEZA-1', siFuera: `Eso suma las dos desde n = 0, con primer término 1 cada una. Aquí empiezan en n = 1: sus primeros términos son ${fr(b, e)} y ${fr(c, e)}.` },
        { id: 'una', texto: fr(Math.max(b, c), e - Math.max(b, c)), error: 'TAL-UNA-SOLA', siFuera: `${fr(Math.max(b, c), e - Math.max(b, c))} es la suma de una sola de las dos geométricas. Falta la otra.` },
      ],
      sol: { texto: 'Se separa en dos geométricas, y cada una se suma aparte.', ecuacion: [`${fr(b, e - b)} + ${fr(c, e - c)} = `, PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la suma de todos los términos, desde n = 1.' },
        { tipo: 'datos', texto: `Cada término se separa: (${fr(b, e)})ⁿ + (${fr(c, e)})ⁿ. Son dos geométricas, de razones ${fr(b, e)} y ${fr(c, e)}.` },
        { tipo: 'regla', texto: 'Si dos series convergen, la serie de sus sumas converge a la suma de las dos. Cada geométrica suma su primer término entre 1 − r.' },
        { tipo: 'cuentas', texto: 'Desde n = 1, cada primer término es su razón.', ecuacion: [`${fr(b, e)} ÷ ${fr(e - b, e)} + ${fr(c, e)} ÷ ${fr(e - c, e)} = ${fr(b, e - b)} + ${fr(c, e - c)} = `, PI(bien)] },
        { tipo: 'sentido', texto: `Las dos razones están entre 0 y 1, así que las dos series convergen y la suma existe. Cuadra.` },
      ],
      resp: [PI('S'), ' = ', PI(bien)],
      v: { tipo: 'dos', b, c, e },
    };
  }
  // Ahora tú 6 (tipo 2): cuál serie converge.
  const LISTAS = {
    armonica: { t: '1 + 1/2 + 1/3 + 1/4 + …', error: 'TAL-TERMINO-CERO', siFuera: 'Sus términos se acercan a 0, pero eso no basta: es la armónica, y sus sumas crecen sin tope.' },
    unos: { t: '1/2 + 2/3 + 3/4 + 4/5 + …', error: 'CER', siFuera: 'Sus términos se acercan a 1, no a 0: cada suma agrega casi 1 y crecen sin tope.' },
    alterna: { t: '1 − 1 + 1 − 1 + …', error: 'TAL-ALTERNA', siFuera: 'Sus sumas parciales son 1, 0, 1, 0…: saltan y no se acercan a un número.' },
  };
  function casoCual(r, comoResuelto = false) {
    const [p, q] = r.uno([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]), a = r.uno([1, 2, 3, 4, 6]);
    const bien = [0, 1, 2].map(k => fr(a * p ** k * q ** (2 - k), q ** 2)).join(' + ') + ' + …';
    const mayor = [0, 1, 2].map(k => fr(q ** k * p ** (2 - k), p ** 2)).join(' + ') + ' + …';
    const malas = [
      { id: 'armonica', texto: LISTAS.armonica.t, error: LISTAS.armonica.error, siFuera: LISTAS.armonica.siFuera },
      { id: 'unos', texto: LISTAS.unos.t, error: LISTAS.unos.error, siFuera: LISTAS.unos.siFuera },
      { id: 'alterna', texto: LISTAS.alterna.t, error: LISTAS.alterna.error, siFuera: LISTAS.alterna.siFuera },
      { id: 'mayor', texto: mayor, error: 'TAL-RAZON-MAYOR', siFuera: `Es una geométrica, pero de razón ${fr(q, p)}, mayor que 1: sus términos crecen y la suma no se detiene.` },
    ];
    // Se eligen tres de las cuatro, al azar.
    const fuera = r.ent(0, 3), tres = malas.filter((_, i) => i !== fuera);
    return {
      preg: comoResuelto ? [`¿Converge la serie ${bien}? Si converge, ¿cuánto suma?`] : ['¿Cuál de estas series converge?'],
      datos: ['Una serie converge si sus sumas parciales se acercan a un número', SG.geo],
      bien,
      malas: tres,
      sol: { texto: `Es una geométrica de razón ${fr(p, q)}, que está entre −1 y 1.`, ecuacion: [PI('S'), ` = ${f(a, 0)} ÷ (1 − ${fr(p, q)}) = `, PI(fr(a * q, q - p))] },
      pasos: [
        { tipo: 'pide', texto: comoResuelto ? 'Piden si las sumas parciales se acercan a un número y, si se acercan, a cuál.' : 'Piden cuál de las series tiene sumas parciales que se acercan a un número.' },
        { tipo: 'regla', texto: 'Si los términos no se acercan a 0, la serie no converge. Si se acercan a 0, todavía hay que mirar más: la armónica no converge.' },
        { tipo: 'datos', texto: `En ${bien} cada término es el anterior por ${fr(p, q)}: es una geométrica de razón entre −1 y 1.` },
        { tipo: 'cuentas', texto: 'Su suma existe y se calcula.', ecuacion: [PI('S'), ` = ${f(a, 0)} ÷ ${fr(q - p, q)} = `, PI(fr(a * q, q - p))] },
        { tipo: 'sentido', texto: comoResuelto ? `La suma es mayor que el primer término, ${f(a, 0)}, porque todos los términos son positivos. Cuadra.` : 'Las otras no convergen: sus términos no van a 0, sus sumas saltan, o es la armónica.' },
      ],
      resp: comoResuelto ? [PI('S'), ' = ', PI(fr(a * q, q - p))] : [PI(bien)],
      v: { tipo: 'cual', resuelto: comoResuelto, p, q, a, malas: tres.map(m => m.id) },
    };
  }
  // Ahora tú 6 (tipo 3, de examen): una telescópica sin fin, c/(k(k + p)).
  function casoTeleInf(r) {
    const d = r.ent(2, 4), c = r.ent(1, 6);
    let hn = 0, hd = 1; for (let i = 1; i <= d; i++) { hn = hn * i + hd; hd *= i; }   // 1 + 1/2 + … + 1/d = hn/hd
    const kt = fr(c, d) === '1' ? '' : `(${fr(c, d)})`;   // «(1/2)», no «(2/4)»; con c = d no va nada delante
    const bien = fr(c * hn, d * hd), ext = [...Array(d)].map((_, i) => (i ? `1/${i + 1}` : '1')).join(' + ');
    return {
      preg: [`¿Cuánto vale ${c}/(1 · ${1 + d}) + ${c}/(2 · ${2 + d}) + ${c}/(3 · ${3 + d}) + …, sin fin?`],
      datos: [TL.d, 'Si k crece sin tope, 1/k se acerca a 0'],
      bien,
      malas: [
        { id: 'uno', texto: fr(c, d), error: 'TAL-QUEDAN-DOS', siFuera: `Al principio no sobrevive solo el 1: con factores que se separan en ${d}, sobreviven ${ext}.` },
        { id: 'factor', texto: fr(c * hn, hd), error: 'TAL-FACTOR', siFuera: `Los que sobreviven están bien, pero falta multiplicar por 1/${d}: los factores se separan en ${d}.` },
        { id: 'no', texto: 'no da un número', error: 'TAL-NO-SUMA', siFuera: 'Sí da un número: las sumas parciales son la suma de los que sobreviven menos unos términos que se acercan a 0.' },
      ],
      sol: { texto: `Cada término es ${kt}(1/k − 1/(k + ${d})); al sumar sin fin sobreviven ${ext}.`, ecuacion: [PI('S'), ` = ${kt}(${ext}) = `, PI(bien)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la suma de todos los términos: el número al que se acercan las sumas parciales.' },
        { tipo: 'regla', texto: `Los factores se separan en ${d}: cada término es ${kt}(1/k − 1/(k + ${d})).`, ecuacion: [{ frac: ['1', ['k(k + ', pp, ')']] }, ' = ', { frac: ['1', pp] }, '(', { frac: ['1', 'k'] }, ' − ', { frac: ['1', ['k + ', pp]] }, ')'] },
        { tipo: 'datos', texto: `Hasta n, sobreviven ${ext} al principio, y ${d} fracciones del final, como −1/(n + 1), que se acercan a 0.` },
        { tipo: 'cuentas', texto: 'Solo quedan los del principio, por el factor de delante.', ecuacion: [PI('S'), ` = ${kt}(${ext}) = `, PI(bien)] },
        { tipo: 'sentido', texto: `El primer término solo ya es ${fr(c, 1 + d)}, y la suma es mayor. Cuadra.` },
      ],
      resp: [PI('S'), ' = ', PI(bien)],
      v: { tipo: 'teleInf', c, d },
    };
  }
  const EJEMPLOS_SERIE = [
    { nivel: 1, titulo: 'Una geométrica sin fin',
      enunciado: ['¿Cuánto vale 6 + 2 + 2/3 + 2/9 + …?'],
      datos: [SG.geo],
      solucion: [{ texto: 'Cada término es el anterior por 1/3, y el primero es 6.', ecuacion: [PI('S'), ' = 6 ÷ (1 − 1/3) = 6 ÷ 2/3 = ', PI('9')] }],
      respuesta: [PI('S'), ' = ', PI('9')] },
    { nivel: 1, titulo: 'Una suma parcial',
      enunciado: ['En la serie 1 + 1/2 + 1/4 + 1/8 + …, ¿cuánto vale ', Sn('3'), '?'],
      datos: [SP.def],
      solucion: [{ texto: [Sn('3'), ' suma los tres primeros términos.'], ecuacion: [Sn('3'), ' = 1 + 1/2 + 1/4 = ', PI('7/4')] }],
      respuesta: [Sn('3'), ' = ', PI('7/4')] },
    { nivel: 1, titulo: 'Una razón mayor que 1',
      enunciado: ['¿Converge la serie 1 + 2 + 4 + 8 + …?'],
      datos: [SG.geo],
      solucion: [{ texto: 'Es una geométrica de razón 2. Sus sumas parciales 1, 3, 7, 15… crecen sin tope.' }],
      respuesta: [PI('no converge')] },
    { nivel: 1, titulo: 'Términos que no van a 0',
      enunciado: ['¿Converge la serie 1/2 + 2/3 + 3/4 + 4/5 + …?'],
      datos: ['Una serie converge si sus sumas parciales se acercan a un número'],
      solucion: [{ texto: 'Sus términos se acercan a 1. Cada suma parcial agrega casi 1, así que crecen sin tope.' }],
      respuesta: [PI('no converge')] },
    { nivel: 1, titulo: 'Con signos alternados',
      enunciado: ['¿Cuánto vale 1 − 1/2 + 1/4 − 1/8 + …?'],
      datos: [SG.geo],
      solucion: [{ texto: 'Cada término es el anterior por −1/2, que está entre −1 y 1.', ecuacion: [PI('S'), ' = 1 ÷ (1 + 1/2) = ', PI('2/3')] }],
      respuesta: [PI('S'), ' = ', PI('2/3')] },
    { nivel: 2, titulo: 'Empieza más adelante',
      enunciado: ['¿Cuánto vale ', SIG('∞', 'n = 2'), ' (1/3)ⁿ = 1/9 + 1/27 + …?'],
      datos: [SG.geo, SG.sig],
      solucion: [{ texto: 'Es una geométrica de razón 1/3 que empieza en 1/9.', ecuacion: [PI('S'), ' = 1/9 ÷ 2/3 = ', PI('1/6')] }],
      respuesta: [PI('S'), ' = ', PI('1/6')] },
    { nivel: 2, titulo: 'Dos geométricas',
      enunciado: ['¿Cuánto vale ', SIG('∞', 'n = 1'), ' (2ⁿ + 1)/3ⁿ?'],
      datos: [SG.geo, '(2ⁿ + 1)/3ⁿ = (2/3)ⁿ + (1/3)ⁿ'],
      solucion: [{ texto: 'Se separa en dos geométricas que empiezan en 2/3 y en 1/3.', ecuacion: ['2/3 ÷ 1/3 = 2', SEP, '1/3 ÷ 2/3 = 1/2'] },
        { texto: 'Se suman.', ecuacion: [PI('S'), ' = 2 + 1/2 = ', PI('5/2')] }],
      respuesta: [PI('S'), ' = ', PI('5/2')] },
    { nivel: 2, titulo: 'Hallar la razón',
      enunciado: ['Una geométrica de primer término 4 suma 6. ¿Cuál es su razón?'],
      datos: [SG.geo],
      solucion: [{ texto: 'La suma es el primer término entre 1 − r.', ecuacion: ['4 ÷ (1 − ', rr, ') = 6'] },
        { texto: 'Se despeja r.', ecuacion: ['1 − ', rr, ' = 2/3', SEP, rr, ' = ', PI('1/3')] }],
      respuesta: [rr, ' = ', PI('1/3')] },
    { nivel: 2, titulo: 'Una telescópica sin fin',
      enunciado: ['¿Cuánto vale 1/(1 · 2) + 1/(2 · 3) + 1/(3 · 4) + …, sin fin?'],
      datos: [TL.uno],
      solucion: [{ texto: ['La suma parcial es ', Sn('n'), ' = 1 − 1/(n + 1). Si n crece sin tope, 1/(n + 1) se acerca a 0.'], ecuacion: [PI('S'), ' = 1 − 0 = ', PI('1')] }],
      respuesta: [PI('S'), ' = ', PI('1')] },
    { nivel: 2, titulo: 'Un decimal periódico',
      enunciado: ['Escribe 0,777… como fracción.'],
      datos: ['0,777… = 7/10 + 7/100 + 7/1000 + …', SG.geo],
      solucion: [{ texto: 'Es una geométrica de razón 1/10 que empieza en 7/10.', ecuacion: ['7/10 ÷ 9/10 = ', PI('7/9')] }],
      respuesta: [PI('7/9')] },
    { nivel: 3, titulo: 'Por qué no converge',
      enunciado: ['¿Por qué la serie 1 + 1/2 + 1/3 + 1/4 + … no converge?'],
      alternativas: ['Sus términos no se acercan a 0', 'Hay infinitos bloques, como 1/3 + 1/4, que pasan de 1/2', 'Es una geométrica de razón mayor que 1', 'Sus términos son negativos desde algún lugar', 'Sí converge, a 2'],
      datos: ['Una serie converge si sus sumas parciales se acercan a un número'],
      solucion: [
        { texto: '1/3 + 1/4 es más que 1/4 + 1/4 = 1/2, y 1/5 + … + 1/8 es más que cuatro veces 1/8 = 1/2. Cada bloque agrega más de 1/2, sin fin.' },
        { texto: ['La ', letra('A'), ' es falsa: 1/n se acerca a 0. La ', letra('C'), ' también: 1/2 ÷ 1 no es igual a 1/3 ÷ 1/2.'] },
        { texto: ['La ', letra('D'), ' es falsa: todos son positivos. La ', letra('E'), ' la confunde con 1 + 1/2 + 1/4 + …; aquí ', Sn('4'), ' = 25/12 ya pasa de 2.'] },
      ],
      respuesta: [letra('B'), ', ', PI('cada bloque suma más de 1/2')] },
    { nivel: 3, titulo: 'La suma de dos series',
      enunciado: ['¿Cuánto vale ', SIG('∞', 'n = 1'), ' (3ⁿ + 2ⁿ)/6ⁿ?'],
      alternativas: ['5', '7/2', '1', '3/2', 'no converge'],
      datos: [SG.geo, '(3ⁿ + 2ⁿ)/6ⁿ = (1/2)ⁿ + (1/3)ⁿ'],
      solucion: [
        { texto: 'Son dos geométricas que empiezan en 1/2 y en 1/3; cada una suma su primer término entre 1 − r.', ecuacion: ['1/2 ÷ 1/2 = 1', SEP, '1/3 ÷ 2/3 = 1/2'] },
        { texto: 'Se suman las dos.', ecuacion: [PI('S'), ' = 1 + 1/2 = ', PI('3/2')] },
        { texto: ['La ', letra('A'), ' junta las razones en una sola, 5/6. La ', letra('B'), ' suma desde n = 0: 2 + 3/2. La ', letra('C'), ' suma solo una de las dos, y la ', letra('E'), ' no ve que las dos razones están entre 0 y 1.'] },
      ],
      respuesta: [letra('D'), ', ', PI('3/2')] },
    { nivel: 3, titulo: 'Una cola de geométrica',
      enunciado: ['¿Cuánto vale ', SIG('∞', 'n = 3'), ' (2/3)ⁿ?'],
      alternativas: ['3', '2', '8/45', '4/3', '8/9'],
      datos: [SG.geo, SG.sig],
      solucion: [
        { texto: 'Es una geométrica de razón 2/3 que empieza en (2/3)³ = 8/27.', ecuacion: [PI('S'), ' = 8/27 ÷ 1/3 = ', PI('8/9')] },
        { texto: ['La ', letra('A'), ' suma desde n = 0, la ', letra('B'), ' desde n = 1 y la ', letra('D'), ' desde n = 2.'] },
        { texto: ['La ', letra('C'), ' divide entre 1 + 2/3.'] },
      ],
      respuesta: [letra('E'), ', ', PI('8/9')] },
    { nivel: 3, titulo: 'Una telescópica con salto',
      enunciado: ['¿Cuánto vale 1/(1 · 3) + 1/(2 · 4) + 1/(3 · 5) + …, sin fin?'],
      alternativas: ['3/4', '1/2', '3/2', '1', 'no converge'],
      datos: [TL.d],
      solucion: [
        { texto: 'Cada término es (1/2)(1/k − 1/(k + 2)). Sin fin, sobreviven 1 y 1/2; los del final se acercan a 0.', ecuacion: [PI('S'), ' = (1/2)(1 + 1/2) = ', PI('3/4')] },
        { texto: ['La ', letra('B'), ' deja solo el 1. La ', letra('C'), ' olvida el factor 1/2.'] },
        { texto: ['La ', letra('D'), ' la trata como si los factores fueran seguidos, y la ', letra('E'), ' cree que una suma sin fin no da un número.'] },
      ],
      respuesta: [letra('A'), ', ', PI('3/4')] },
    { nivel: 3, titulo: 'Desde la suma',
      enunciado: ['Una geométrica de razón −1/2 suma 8. ¿Cuál es su segundo término?'],
      alternativas: ['12', '4', '−6', '6', '−2'],
      datos: [SG.geo],
      solucion: [
        { texto: 'Con r = −1/2, se divide entre 1 + 1/2 = 3/2.', ecuacion: [an('1'), ' ÷ 3/2 = 8', SEP, an('1'), ' = 12', SEP, an('2'), ' = 12 · (−1/2) = ', PI('−6')] },
        { texto: ['La ', letra('A'), ' da el primer término. La ', letra('B'), ' divide entre 1 − 1/2 y da 4 como primer término.'] },
        { texto: ['La ', letra('D'), ' olvida el signo de la razón, y la ', letra('E'), ' multiplica ese 4 por −1/2.'] },
      ],
      respuesta: [letra('C'), ', ', PI('−6')] },
  ];
  const geometrica = {
    id: 'serie-geometrica',
    titulo: 'La suma infinita es un límite',
    pregunta: '¿Cuándo una suma de infinitos términos da un número?',
    temas: ['Serie geométrica y convergencia'],
    pieza: 'ejes',
    aprendizaje: 'Una serie converge si sus sumas parciales se acercan a un número; que los términos tiendan a 0 hace falta, pero no basta.',
    actividad: 'Cambias la razón y miras si las sumas se detienen en una altura.',
    lee: {
      tarjetas: [
        { titulo: 'Sumar una lista sin fin', texto: ['Una serie es la suma de todos los términos de una sucesión, uno tras otro, sin fin. No se puede sumar todo de una vez: se mira hacia dónde van las sumas parciales ', Sn('1'), ', ', Sn('2'), ', ', Sn('3'), '…'] },
        { titulo: 'Dos series conocidas', texto: 'En Aritmética viste la serie geométrica 1 + 1/2 + 1/4 + …: cada término es la mitad del anterior, como en una barra que se parte por la mitad una y otra vez. La serie armónica es otra: 1 + 1/2 + 1/3 + 1/4 + …',
          dibujo: AS({ objeto: 'barra', max: 1, trozos: [1 / 2, 1 / 4, 1 / 8, 1 / 16], falta: 1 / 16, rotulos: ['1/2', '1/4', '1/8'], regla: 0.5 }) },
        { titulo: 'Qué mirar al jugar', texto: 'Se suma 1 + r + r² + … Cambia la razón r o arrastra el punto de la segunda suma, y mira si los puntos se detienen en una altura o siguen subiendo.' },
      ],
    },
    ejemplos: EJEMPLOS_SERIE,
    juega: {
      consigna: 'Se suma 1 + r + r² + r³ + … Elige la razón r: cada punto es la suma de los n primeros términos.',
      mision: {
        texto: 'Elige una razón con la que las sumas se acerquen a 3/2.',
        logrado: v => v.r === '1/3',
        bien: 'Listo: con r = 1/3, la suma es 1 ÷ (1 − 1/3) = 3/2.',
      },
      voz: 'Mira si los puntos se detienen en una altura.',
      leyenda: [
        { s: Sn('n'), t: 'suma de los n primeros términos' },
        { s: rr, t: 'razón: cada término es el anterior por r' },
        { s: 'n', t: 'cuántos términos se suman' },
      ],
      controles: [{ id: 'r', etiqueta: 'r', opciones: ['1/2', '1/3', '2/3', '−1/2', '1'].map(t => ({ valor: t, texto: t })) }],
      // Ejes fijos de 0 a 4: con r = 1 las sumas salen por arriba del plano, y eso también se lee.
      dibujo: v => {
        const [p, q] = RAZONES[v.r], ps = parciales(p / q, 10).map(o => Object.assign(o, { color: 'f' }));
        const lim = Math.abs(p / q) < 1 ? q / (q - p) : null;
        return EJ(ejesS(11, 4, { puntos: ps.filter(o => o.y <= 4), curvas: lim === null ? [] : [{ puntos: [[0, lim], [11, lim]], color: 'f', discontinua: true, rotulo: fr(q, q - p) }], alt: `Sumas parciales de 1 + r + r² + … con r = ${v.r}` }));
      },
      lectura: v => {
        const [p, q] = RAZONES[v.r], s10 = parciales(p / q, 10)[9].y;
        return [Sn('10'), eqA(s10), Math.abs(p / q) < 1 ? `; se acerca a ${fr(q, q - p)}` : '; no se detiene'];
      },
      minimo: 3,
      // Arrastra el punto S₂ = 1 + r a lo alto: elige la razón más cercana, y las demás sumas lo siguen.
      arrastres: [{ id: 'razon', etiqueta: 'punto S₂ = 1 + r: la razón',
        donde: v => { const [p, q] = RAZONES[v.r], g = lienzoDe(ejesS(11, 4)); return { x: g.X(2), y: g.Y(1 + p / q) }; },
        mover: pt => {
          const x = lienzoDe(ejesS(11, 4)).aY(pt.y) - 1;
          return { r: Object.keys(RAZONES).reduce((m, k) => (Math.abs(RAZONES[k][0] / RAZONES[k][1] - x) < Math.abs(RAZONES[m][0] / RAZONES[m][1] - x) ? k : m)) };
        } }],
    },
    predice: (() => {
      const H = armonica(64), marcas = [1, 2, 4, 8, 16, 32, 64];
      // Antes de responder, el eje llega a n = 9: con 64, cuatro puntos quedaban perdidos en un eje vacío (lector, 23 dic).
      const datos = con => ejesS(con ? 64 : 9, con ? 5 : 3, {
        puntos: (con ? marcas : [1, 2, 4, 8]).map(m => ({ x: m, y: H[m - 1], color: 'f', rotulo: con && m >= 16 ? f(H[m - 1], 1) : undefined })),
        curvas: con ? [{ puntos: [[0, 2], [64, 2]], color: 'f', discontinua: true, rotulo: 'geométrica: 2' }] : [],
        alt: con ? 'Sumas de la armónica en n = 1, 2, 4, …, 64: siguen subiendo y pasan de 4' : 'Sumas de la armónica hasta n = 8',
      });
      return {
        pregunta: 'Los términos de 1 + 1/2 + 1/3 + 1/4 + … se acercan a 0. ¿Sus sumas parciales se acercan a un número fijo?',
        datos: ['El término de lugar n es 1/n'],
        voz: 'Que los términos se achiquen, ¿alcanza para que la suma se detenga?',
        opciones: [
          { id: 'c', texto: 'No: crecen sin tope, aunque despacio', correcta: true },
          { id: 'cero', texto: 'Sí, porque los términos tienden a 0', error: 'TAL-TERMINO-CERO', siFuera: 'Que los términos tiendan a 0 hace falta, pero no basta: aquí la suma no se detiene.' },
          { id: 'dos', texto: 'Sí, a 2, como 1 + 1/2 + 1/4 + …', error: 'TAL-GEOM-ARMONICA', siFuera: `Esa es la geométrica. La armónica ya pasa de 2 en n = 4: S₄ ≈ ${f(H[3])}.` },
        ],
        dibujo: EJ(datos(false)),
        revelar: EJ(datos(true)),
        coincide: `Coincide: cada vez que n se duplica, la suma crece más de 1/2. En n = 64 ya va en ${f(H[63], 1)}.`,
        noCoincide: 'Revisemos: 1/3 + 1/4 pasa de 1/2, y 1/5 + … + 1/8 también. Hay infinitos bloques así: la suma no se detiene.',
      };
    })(),
    mira: (() => {
      const G = parciales(0.5, 8), H = armonica(16);
      return {
      haz: ['Mira a dónde se acercan', 'Compárala con la armónica', 'Suma por bloques', 'Empieza más adelante'],
        datos: ejesS(16, 4, {
          puntos: [...G.map(o => Object.assign(o, { color: 'f', desde: 0 })), ...[1, 2, 4, 8, 16].map(m => ({ x: m, y: H[m - 1], abierto: true, desde: 2, rotulo: m === 16 ? `armónica: ${f(H[15], 1)}` : undefined }))],
          // Leyenda en la figura (lector, 23 dic): puntos llenos violeta, la geométrica; huecos en tinta, la armónica.
          curvas: [{ puntos: [[0, 2], [16, 2]], color: 'f', discontinua: true, rotulo: 'geométrica: 2', desde: 1 }],
          alt: 'Las sumas de 1 + 1/2 + 1/4 + … se acercan a 2; las de la armónica pasan de 2 y siguen subiendo',
        }),
        voz: 'Converger es que las sumas se detengan.',
        pasos: [
          { estado: { corte: 0 }, texto: 'Con r = 1/2, las sumas son 1; 1,5; 1,75; 1,875… y cada salto es la mitad del anterior.', ecuacion: [Sn('n'), ' = 1 + 1/2 + … + ', { sup: ['(1/2)', 'n − 1'] }] },
          { estado: { corte: 1 }, texto: 'Las sumas se acercan a 2: ese número es la suma de la serie.', ecuacion: [PI('S'), ' = 1 ÷ (1 − 1/2) = 2'] },
          { estado: { corte: 2 }, texto: 'En la armónica los términos también se acercan a 0, pero sus sumas pasan de 2 y siguen subiendo.', ecuacion: [Sn('16'), ` ≈ ${f(H[15], 2)}`] },
          { estado: { corte: 2 }, texto: 'Cada bloque, como 1/3 + 1/4 o 1/5 + … + 1/8, suma más de 1/2. Hay infinitos bloques.', ecuacion: ['1/3 + 1/4 > 1/4 + 1/4 = 1/2'] },
          { estado: { corte: 2 }, texto: 'Una geométrica que empieza más adelante también suma: su primer término entre 1 − r.', ecuacion: ['1/4 + 1/8 + … = 1/4 ÷ 1/2 = 1/2'] },
        ],
      };
    })(),
    regla: {
      texto: 'Una serie converge si sus sumas parciales se acercan a un número, que es su suma. Si converge, sus términos se acercan a 0, pero al revés no vale: la armónica no converge. Una geométrica suma su primer término entre 1 − r, empiece donde empiece.',
      ecuacion: [PI('S'), ' = ', { frac: [an('1'), ['1 − ', rr]] }],
      condicion: 'el primer término no es 0 y r está entre −1 y 1. Con r igual a 1 o más, o igual a −1 o menos, la geométrica no converge.',
      voz: 'Que los términos vayan a 0 hace falta, pero no basta.',
    },
    resuelve: { generar(s) { const r = azar(s + 900); return resuelto(caso([casoCola, casoDosSeries, x => casoCual(x, true), casoTeleInf][s % 4], r, true)); } },
    ahoraTu: {
      voz: 'Primero mira si converge; después, cuánto suma.',
      generar(s) { const r = azar(s + 31); return alumno(caso([casoCola, casoDosSeries, casoCual, casoTeleInf][s % 4], r, true)); },
    },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 3D (Mesa 8, 22 dic 2026; docs/3d.md): cinco objetos cuyos trozos son los términos y que juntos forman Sₙ. Todo sale
  // de nucleo/series3d.js. Abre con los cubos: ninguna Predice de la unidad pregunta por ellos.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/series3d.js') : self.Series3D);
  const esc3 = v => S3().escena(v);
  const mesaSumas = {
    id: 'sumas-3d', titulo: 'Sumas que se arman', pieza: 'alg-series-3d',
    consigna: 'Cada grupo naranja es un término de la suma. Cambia n, desarma el objeto y gíralo.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'cubos', texto: 'Cubos' }, { valor: 'capas', texto: 'Capas' }, { valor: 'mitades', texto: 'Mitades' }, { valor: 'reparto', texto: 'Queso' }, { valor: 'adorno', texto: 'Adorno' }] },
      { id: 'n', etiqueta: 'n', min: 2, max: 5, paso: 1, inicio: 3, decimales: 0 },
      { id: 's', etiqueta: 'Desarmar', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.14, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: esc3(v).datos, estado: {} }),
    lectura: v => {
      const e = esc3(v), fin = { cubos: ` = ${e.lado} · ${e.lado}`, capas: ' cubitos', mitades: ' del bloque', reparto: ' por plato', adorno: ' cubos' }[e.caso];
      return [Sn(String(e.n)), ` = ${S3().sumandos(e)} = ${S3().fr(e.suma)}${fin}`];
    },
    invitaciones: [
      { texto: 'Extiende todos los cubos hasta formar un cuadrado de lado 10.',
        logrado: v => v.caso === 'cubos' && esc3(v).lado === 10 && v.s >= 0.96,
        bien: '1 + 8 + 27 + 64 = 100 cubitos, y el cuadrado tiene 10 · 10 = 100.',
        pista: 'El lado del cuadrado aparece en verde. Pausa y lleva «Desarmar» hasta 1.' },
      { texto: 'En «Capas», consigue que la última capa tenga 61 cubitos.',
        logrado: v => v.caso === 'capas' && esc3(v).terminos[v.n - 1][0] === 61,
        bien: 'Al cubo de 125 cubitos le quitas el de 64 y queda esa capa: 61.',
        pista: 'La capa es lo que hay que agregarle a un cubo para formar el siguiente.' },
      { texto: 'Llena el bloque por mitades hasta que falten solo 2 de sus 32 cubitos.',
        logrado: v => v.caso === 'mitades' && esc3(v).resto[1] === 16,
        bien: 'Faltan 2 de 32, que es 1/16. Los trozos ya suman 15/16.',
        pista: 'El hueco es la caja roja. Dos de 32 cubitos son 1/16 del bloque.' },
      { texto: 'Reparte el queso hasta que quede sin repartir menos de 1/10 000.',
        logrado: v => v.caso === 'reparto' && esc3(v).resto[1] > 10000,
        bien: 'Cada etapa deja 1/8 de lo que había: tras cinco queda 1/32 768.',
        pista: 'Con n = 4 todavía queda 1/4096, que es más que 1/10 000.' },
      { texto: 'En el adorno, logra que la última etapa agregue 150 cubos.',
        logrado: v => v.caso === 'adorno' && esc3(v).terminos[v.n - 1][0] === 150,
        bien: 'A cada uno de los 30 cubos anteriores le quedan 5 caras libres: 30 · 5 = 150.',
        pista: 'Cada cubo pegado tapa una de sus seis caras: le quedan cinco.' },
      { texto: 'Guarda dos cubos de «Capas» cuyos totales se diferencien en 37 cubitos.',
        logrado: (v, gs) => { const c = g => g.caso === 'capas', t = g => esc3(g).suma[0]; return c(v) && gs.some(g => c(g) && t(g) === t(v)) && gs.some(g => c(g) && Math.abs(t(g) - t(v)) === 37); },
        bien: '64 − 27 = 37: la diferencia es justo la cuarta capa.',
        pista: 'Los totales son 8, 27, 64 y 125: busca la resta que da 37.' },
    ],
  };

  // Mesa 1: la banda alrededor del límite, con su ancho ε que se arrastra (lo que la idea 4 solo muestra en «Mira»).
  // c: la distancia al límite es c/n, así que todos entran desde el primer n mayor que c/ε.
  const SUC_BANDA = {
    '3 − 2/n': { a: m => 3 - 2 / m, L: 3, c: 2, y0: 0, y1: 4 },
    '2 + (−1)ⁿ/n': { a: m => 2 + (m % 2 ? -1 : 1) / m, L: 2, c: 1, y0: 0, y1: 4 },
    '1/n': { a: m => 1 / m, L: 0, c: 1, y0: -2, y1: 2 },
  };
  const ejeBanda = S => ejes(31, S.y0, S.y1);
  const desdeN = (S, e) => Math.floor(S.c / e + 1e-9) + 1;
  const mesaBanda = {
    id: 'banda', titulo: 'La banda alrededor del límite', pieza: 'ejes',
    consigna: 'Elige una sucesión y arrastra el borde de la banda. Angóstala: ¿desde qué n quedan todos los puntos adentro?',
    controles: [
      { id: 's', etiqueta: 'aₙ', opciones: Object.keys(SUC_BANDA).map(t => ({ valor: t, texto: t })) },
      { id: 'e', etiqueta: 'ancho ε', min: 0.05, max: 1, paso: 0.05, inicio: 0.2, decimales: 2 },
    ],
    dibujo: val => {
      const S = SUC_BANDA[val.s], N = desdeN(S, val.e);
      const ps = Array.from({ length: 30 }, (_, k) => ({ x: k + 1, y: S.a(k + 1), color: 'o' }));
      return { datos: ejes(31, S.y0, S.y1, {
        puntos: ps,
        areas: [{ puntos: [[0, S.L - val.e], [31, S.L - val.e], [31, S.L + val.e], [0, S.L + val.e]], color: 'f', cerrada: true }],
        curvas: [{ puntos: [[0, S.L], [31, S.L]], color: 'f', discontinua: true }, ...(N <= 30 ? [{ puntos: [[N, S.y0], [N, S.y1]], color: 'f', discontinua: true, rotulo: `n = ${N}`, en: [N > 17 ? N - 0.7 : N + 0.7, S.y0] }] : [])],
        alt: `Treinta términos de aₙ = ${val.s} y la banda de ancho ${f(val.e)} alrededor de ${f(S.L)}`,
      }), estado: {} };
    },
    lectura: val => { const S = SUC_BANDA[val.s], N = desdeN(S, val.e); return [`ε = ${f(val.e)}: todos adentro desde n = ${N}${N > 30 ? ' (fuera de vista)' : ''}`]; },
    arrastres: [{ id: 'borde', etiqueta: 'borde de arriba de la banda',
      donde: val => { const S = SUC_BANDA[val.s], g = lienzoDe(ejeBanda(S)); return { x: g.X(16), y: g.Y(S.L + val.e) }; },
      mover: (pt, val) => { const S = SUC_BANDA[val.s]; return { e: lienzoDe(ejeBanda(S)).aY(pt.y) - S.L }; } }],
    // Retos comprobados (docs/teoria.md §4d): el n de entrada es desdeN(), el mismo que marca la línea violeta.
    invitaciones: [
      { texto: 'Haz que todos los puntos queden adentro desde n = 21.',
        logrado: val => desdeN(SUC_BANDA[val.s], val.e) === 21,
        bien: 'Más angosta la banda, más tarde entran; pero siempre llega un n.' },
      { texto: 'Con 1/n, haz que entren todos desde n = 5.',
        logrado: val => val.s === '1/n' && desdeN(SUC_BANDA[val.s], val.e) === 5,
        bien: '1/n < 0,25 desde n = 5: el límite es 0.' },
      { texto: 'Angosta la banda al mínimo.',
        logrado: val => Math.abs(val.e - 0.05) < 1e-9,
        bien: 'Con ε = 0,05 entran más tarde, pero entran: eso es converger.' },
      { texto: 'Guarda dos sucesiones con la misma banda y distinto n de entrada.',
        logrado: (val, guardados) => guardados.some(g => Math.abs(g.e - val.e) < 1e-9 && g.s !== val.s && desdeN(SUC_BANDA[g.s], g.e) !== desdeN(SUC_BANDA[val.s], val.e))
          && guardados.some(g => g.s === val.s && Math.abs(g.e - val.e) < 1e-9),
        bien: 'Todas llegan a su límite, pero unas tardan más.' },
    ],
  };
  // Mesa 2: la serie geométrica con a₁ y r libres, de −1,2 a 1,2 (r = 1, r = −1 y |r| > 1 incluidos).
  const EJE_RAZON = (e => Object.assign(e, { y: Object.assign(e.y, { nombre: 'Sₙ', color: 'f' }) }))(ejes(16, -4, 12));
  const mesaRazon = {
    id: 'razon', titulo: 'La razón que se arrastra', pieza: 'ejes',
    consigna: 'Elige a₁ y arrastra S₂ = a₁ + a₁r para cambiar la razón. ¿Para qué razones las sumas se detienen en una altura?',
    controles: [
      { id: 'a1', etiqueta: 'a₁', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      { id: 'r', etiqueta: 'r', color: 'c-i', min: -1.2, max: 1.2, paso: 0.1, inicio: 0.5, decimales: 1 },
    ],
    dibujo: val => {
      let acc = 0;
      const ps = Array.from({ length: 15 }, (_, k) => { acc += val.a1 * val.r ** k; return { x: k + 1, y: acc, color: 'f' }; });
      const conv = Math.abs(val.r) < 1 - 1e-9, lim = val.a1 / (1 - val.r);
      return { datos: Object.assign({}, EJE_RAZON, {
        puntos: ps.filter(o => o.y >= EJE_RAZON.y.min && o.y <= EJE_RAZON.y.max),
        curvas: conv ? [{ puntos: [[0, lim], [16, lim]], color: 'f', discontinua: true, rotulo: f(lim) }] : [],
        alt: `Sumas parciales de la geométrica con a₁ = ${val.a1} y r = ${f(val.r, 1)}`,
      }), estado: {} };
    },
    lectura: val => {
      const conv = Math.abs(val.r) < 1 - 1e-9;
      return [`a₁ = ${val.a1}, r = ${f(val.r, 1)}: ${conv ? `la suma es ${f(val.a1 / (1 - val.r))}` : 'no converge'}`];
    },
    // Una sola manija: S₁ y S₂ quedan a 16 px y sus zonas de toque se pisarían; a₁ va con − y +.
    arrastres: [
      { id: 's2', etiqueta: 'S₂ = a₁ + a₁r: la razón',
        donde: val => { const g = lienzoDe(EJE_RAZON); return { x: g.X(2), y: g.Y(val.a1 * (1 + val.r)) }; },
        mover: (pt, val) => ({ r: lienzoDe(EJE_RAZON).aY(pt.y) / val.a1 - 1 }) },
    ],
    invitaciones: [
      { texto: 'Haz que la suma total sea exactamente 6.',
        logrado: val => Math.abs(val.r) < 1 - 1e-9 && Math.abs(val.a1 / (1 - val.r) - 6) < 1e-9,
        bien: 'a₁/(1 − r) = 6: las sumas parciales se detienen en esa altura.' },
      { texto: 'Consigue una razón con la que las sumas no se detengan.',
        logrado: val => Math.abs(val.r) >= 1 - 1e-9,
        bien: 'Con |r| ≥ 1 los términos no se achican: la serie no converge.' },
      { texto: 'Con razón negativa, haz que la suma converja.',
        logrado: val => val.r < -1e-9 && Math.abs(val.r) < 1 - 1e-9,
        bien: 'Los términos alternan de signo: la suma queda por debajo de a₁.' },
      { texto: 'Busca la mayor suma que todavía converja.',
        logrado: val => Math.abs(val.r) < 1 - 1e-9 && Math.abs(val.a1 / (1 - val.r) - MAX_SUMA_GEO) < 1e-9,
        bien: '3/(1 − 0,9) = 30: cerca de r = 1, la suma crece mucho.' },
    ],
  };
  // Mesa 3: la progresión aritmética que se arma con dos puntos (a₁ y a₆, lejos para que sus manijas no se pisen), y su suma S₆ (las ideas no la dejan arrastrar).
  const EJE_PA = ejes(7, -10, 15);
  const sumaPA = val => 3 * (val.a1 + (val.a1 + 5 * val.d));
  // La mayor suma convergente de la mesa de la razón (a₁ de 1 a 3, |r| < 1 en pasos de 0,1): se calcula, no se escribe.
  const MAX_SUMA_GEO = Math.max(...[1, 2, 3].flatMap(a1 => Array.from({ length: 19 }, (_, k) => (k - 9) / 10).map(r => a1 / (1 - r))));
  const mesaAritmetica = {
    id: 'aritmetica', titulo: 'Progresión con dos puntos', pieza: 'ejes',
    consigna: 'Arrastra el primer término y el sexto: la diferencia d sale de los dos. Mira los seis términos y su suma.',
    controles: [
      { id: 'a1', etiqueta: 'a₁', color: 'c-o', min: 0, max: 5, paso: 1, inicio: 2, decimales: 0 },
      { id: 'd', etiqueta: 'd', color: 'c-i', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: val => {
      const ps = [1, 2, 3, 4, 5, 6].map(m => ({ x: m, y: val.a1 + (m - 1) * val.d, color: 'o' }));
      return { datos: Object.assign({}, EJE_PA, {
        puntos: ps, curvas: [{ puntos: ps.map(o => [o.x, o.y]), color: 'o', discontinua: true }],
        alt: `Seis términos: ${ps.map(o => f(o.y)).join(', ')}`,
      }), estado: {} };
    },
    lectura: val => { const a6 = val.a1 + 5 * val.d; return [an('1'), ` = ${val.a1}, d = ${f(val.d)}: `, an('6'), ` = ${f(a6)} · `, Sn('6'), ` = ${f(3 * (val.a1 + a6))}`]; },
    arrastres: [
      { id: 'a1', etiqueta: 'primer término', color: 'c-o',
        donde: val => { const g = lienzoDe(EJE_PA); return { x: g.X(1), y: g.Y(val.a1) }; },
        mover: pt => ({ a1: lienzoDe(EJE_PA).aY(pt.y) }) },
      { id: 'a6', etiqueta: 'sexto término: la diferencia',
        donde: val => { const g = lienzoDe(EJE_PA); return { x: g.X(6), y: g.Y(val.a1 + 5 * val.d) }; },
        mover: (pt, val) => ({ d: (lienzoDe(EJE_PA).aY(pt.y) - val.a1) / 5 }) },
    ],
    invitaciones: [
      { texto: 'Haz que la suma de los seis términos sea 0.',
        logrado: val => sumaPA(val) === 0,
        bien: 'Positivos y negativos se cancelan: a₁ + a₆ = 0.' },
      { texto: 'Consigue una progresión constante.',
        logrado: val => val.d === 0,
        bien: 'd = 0: todos los términos iguales, una recta horizontal.' },
      { texto: 'Busca la mayor suma posible de los seis términos.',
        logrado: val => sumaPA(val) === Math.max(...[0, 1, 2, 3, 4, 5].flatMap(a1 => [-2, -1, 0, 1, 2].map(d => sumaPA({ a1, d })))),
        bien: 'a₁ = 5 y d = 2: 3 · (5 + 15) = 60.' },
      { texto: 'Guarda dos progresiones distintas con la misma suma de seis términos.',
        logrado: (val, guardados) => guardados.some(g => (g.a1 !== val.a1 || g.d !== val.d) && sumaPA(g) === sumaPA(val)) && guardados.some(g => g.a1 === val.a1 && g.d === val.d),
        bien: 'La suma solo mira a₁ + a₆: muchas progresiones la comparten.' },
    ],
  };


  // ---------- Letras de la unidad (docs/molde-unidad.md §5b) ----------
  const LETRAS = {
    a: 'el término de una sucesión: aₙ el de lugar n, a₁ el primero, aₙ₊₁ el que sigue a aₙ (no aₙ + 1)',
    n: 'el lugar de un término, o cuántos términos se suman',
    m: 'otro lugar de la sucesión (en Sₘ₋₁, el lugar anterior al primero de un tramo)',
    k: 'el lugar que recorre una suma con Σ, o una fila de una tabla',
    d: 'la diferencia de una progresión aritmética',
    p: 'lo que se separan los dos factores de 1/(k(k + p)) en una suma telescópica',
    r: 'la razón de una progresión o una serie geométrica',
    S: 'la suma: Sₙ la de los n primeros términos, S la de una serie',
    L: 'el límite de una sucesión, o el valor fijo de una recurrencia',
    α: 'el número que multiplica al término anterior en una recurrencia aₙ₊₁ = αaₙ + β',
    β: 'el número que se suma en cada paso de una recurrencia aₙ₊₁ = αaₙ + β',
    b: 'la lista auxiliar de una suma telescópica (bₖ − bₖ₊₁); en un ejercicio, la base de una potencia',
    x: 'un número por hallar en un enunciado',
  };

  // ---------- Glosario (docs/teoria.md §4d): las palabras que esta unidad estrena en álgebra ----------
  // Cada término va en la primera idea cuyo texto lo usa (nucleo/glosario.js, porIdea). Ninguno dice la respuesta de la
  // Predice ni de la misión de su idea: 8 (idea 1), 15 (idea 2), 5/11 (idea 3), 5 y (−1)ⁿ (idea 4), 9 y 800 (idea 5), la
  // armónica que no converge y la razón 1/3 (idea 6).
  const GLOSARIO = [
    { termino: 'sucesión', formas: ['sucesión', 'sucesiones'], simbolo: 'aₙ', def: 'Lista de números puestos en orden: el primero, el segundo, el tercero, y así.',
      simple: 'Una lista de números en orden.',
      ejemplos: ['4, 7, 10, 13… es una sucesión.', 'aₙ = n² da 1, 4, 9, 16…', 'El lugar va abajo: a₃ es el tercer término.'] },
    { termino: 'progresión aritmética', formas: ['progresión aritmética', 'progresiones aritméticas'], simbolo: 'd',
      def: 'Sucesión en la que cada término es el anterior más un mismo número d, la diferencia.',
      simple: 'Una lista que suma siempre lo mismo.', ver: ['progresión geométrica'],
      ejemplos: ['1, 5, 9, 13…: d = 4.', '20, 17, 14…: d = −3.', 'Los ahorros de Lucía: 4, 7, 10…'] },
    { termino: 'progresión geométrica', formas: ['progresión geométrica', 'progresiones geométricas'], simbolo: 'r',
      def: 'Sucesión en la que cada término es el anterior por un mismo número r, la razón.',
      simple: 'Una lista que multiplica siempre por lo mismo.', ver: ['progresión aritmética'],
      ejemplos: ['3, 6, 12, 24…: r = 2.', '5, 15, 45…: r = 3.', '100, 50, 25…: r = 1/2.'] },
    { termino: 'suma parcial', formas: ['suma parcial', 'sumas parciales'], simbolo: 'Sₙ', def: 'La suma de los n primeros términos de una sucesión.',
      simple: 'Lo que se junta hasta un lugar.', ver: ['sumatoria'],
      ejemplos: ['Para 1, 3, 5, 7…: S₃ = 1 + 3 + 5 = 9.', 'S₁ es el primer término.', 'Filas de 5, 7 y 9 asientos: S₃ = 21.'] },
    { termino: 'sumatoria', formas: ['sumatoria', 'sumatorias'], simbolo: 'Σ', def: 'El signo Σ, que manda sumar una expresión para valores seguidos de k, del número de abajo al de arriba.',
      simple: 'El signo Σ: sumar todos.', ver: ['suma parcial'],
      ejemplos: ['Σ de k = 1 a 3 de k² es 1 + 4 + 9 = 14.', 'Abajo va dónde empieza k; arriba, dónde termina.', 'Sₙ = Σ aₖ, con k de 1 a n.'] },
    { termino: 'suma telescópica', formas: ['suma telescópica', 'sumas telescópicas'], def: 'Suma de restas en la que los términos de en medio se anulan y quedan el primero y el último.',
      simple: 'Una suma donde casi todo se anula.', ver: ['descomponer'],
      ejemplos: ['(1 − 1/2) + (1/2 − 1/3) = 1 − 1/3.', '(2² − 1²) + (3² − 2²) = 3² − 1².', 'El nombre viene del catalejo, cuyos tubos entran uno dentro de otro.'] },
    { termino: 'descomponer', formas: ['descomponer', 'descompone', 'descomponen', 'descompón', 'descomposición'], def: 'Escribir una fracción como suma o resta de fracciones más simples.',
      simple: 'Partir una fracción en dos más simples.', ver: ['suma telescópica'],
      ejemplos: ['1/6 = 1/2 − 1/3.', '1/12 = 1/3 − 1/4.', '1/(k(k + 1)) = 1/k − 1/(k + 1).'] },
    { termino: 'límite', formas: ['límite', 'límites'], simbolo: 'L', def: 'El número al que los términos de una sucesión quedan tan cerca como se pida, desde algún lugar en adelante.',
      simple: 'El número al que se acercan los términos.', ver: ['convergente'],
      ejemplos: ['1/n tiene límite 0.', '3 − 1/n tiene límite 3.', 'n² no tiene límite: crece sin tope.'] },
    { termino: 'convergente', formas: ['convergente', 'convergentes', 'converge', 'convergen', 'converja', 'converger'], def: 'Así es una sucesión que tiene límite, o una serie cuyas sumas parciales lo tienen.',
      simple: 'Que se acerca a un número.', ver: ['límite', 'divergente'],
      ejemplos: ['1/n es convergente.', '2 + 1/n converge a 2.', 'n² no es convergente.'] },
    { termino: 'divergente', formas: ['divergente', 'divergentes'], def: 'Así es una sucesión, o una serie, que no tiene límite.',
      simple: 'Que no se acerca a ningún número.', ver: ['convergente'],
      ejemplos: ['n² es divergente: crece sin tope.', '−n también: baja sin tope.', '1 + 2 + 3 + … es divergente.'] },
    { termino: 'sucesión recurrente', formas: ['sucesión recurrente', 'sucesiones recurrentes'], def: 'Sucesión que da cada término a partir del anterior, o de los anteriores.',
      simple: 'Cada término sale de los de antes.', ver: ['condición inicial', 'valor fijo'],
      ejemplos: ['aₙ₊₁ = 2aₙ + 1, con a₁ = 1: 1, 3, 7, 15…', 'Fibonacci: cada término suma los dos anteriores.', 'El agua del tanque cada mañana depende de la del día antes.'] },
    { termino: 'condición inicial', formas: ['condición inicial', 'condiciones iniciales'], def: 'El primer término, o los primeros, que hay que dar para que una regla recurrente arranque.',
      simple: 'Por dónde empieza una recurrencia.', ver: ['sucesión recurrente'],
      ejemplos: ['En aₙ₊₁ = aₙ + 2 hace falta a₁.', 'Fibonacci pide dos: a₁ y a₂.', 'Con otra condición inicial salen otros términos.'] },
    { termino: 'valor fijo', formas: ['valor fijo', 'valores fijos'], simbolo: 'L', def: 'El número L que la regla de una recurrencia deja igual: L = αL + β.',
      simple: 'El número que la regla deja quieto.', ver: ['sucesión recurrente'],
      ejemplos: ['En aₙ₊₁ = aₙ/2 + 5 es 10.', 'En aₙ₊₁ = 3aₙ − 4 es 2.', 'Si un término vale el valor fijo, los siguientes también.'] },
    { termino: 'serie', formas: ['serie', 'series'], def: 'La suma de todos los términos de una sucesión, uno tras otro, sin fin.',
      simple: 'Una suma que no termina.', ver: ['suma parcial', 'serie geométrica'],
      ejemplos: ['1 + 1/2 + 1/4 + … es una serie.', 'Su suma es el número al que se acercan sus sumas parciales, si lo hay.', '1 + 1 + 1 + … es una serie que no converge.'] },
    { termino: 'serie geométrica', formas: ['serie geométrica', 'series geométricas'], def: 'Serie en la que cada término es el anterior por una misma razón r.',
      simple: 'Una suma sin fin que multiplica por lo mismo.', ver: ['serie'],
      ejemplos: ['1 + 1/2 + 1/4 + … suma 2.', '2 − 1 + 1/2 − … tiene razón −1/2.', '1 + 2 + 4 + … no converge.'] },
    { termino: 'serie armónica', formas: ['serie armónica', 'armónica'], def: 'La serie 1 + 1/2 + 1/3 + 1/4 + …, cuyo término de lugar n es 1/n.',
      simple: 'La suma de 1, 1/2, 1/3, 1/4…', ver: ['serie'],
      ejemplos: ['Su término de lugar 5 es 1/5.', 'Su cuarta suma parcial es 25/12.', 'No es geométrica: 1/2 ÷ 1 no es igual a 1/3 ÷ 1/2.'] },
  ];
  const HISTORIA = {
    texto: 'Cauchy fue el primero en estudiar con rigor las condiciones para que una serie infinita converja. Su Curso de análisis, de 1821, lo escribió para los estudiantes de la Escuela Politécnica. La pregunta que queda es qué significa sumar infinitos términos: se mira la sucesión de sumas parciales y su límite.',
    pregunta: '¿Se puede sumar algo que nunca termina?',
    fuente: { titulo: 'O’Connor y Robertson, Augustin-Louis Cauchy — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Cauchy/' },
  };

  return {
    unidad: 'algebra.sucesiones-y-series',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/arit-sucesion.js', '/nucleo/series3d.js', '/nucleo/kit/piezas/alg-series-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-tienda.js', '/app/sala/holo-coliseo.js', '/contenido/escenas/algebra/sucesiones-y-series.js'],
    colores: COLORES,
    letras: LETRAS,
    // Laboratorio: la mesa 3D (tal cual, primera) y tres mesas propias con gesto directo (banda ε, razón libre,
    // progresión con su suma), con los colores de la unidad.
    laboratorio: [mesaSumas, mesaBanda, mesaRazon, mesaAritmetica],
    glosario: GLOSARIO,
    historia: HISTORIA,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'sumas-3d': ['serie-geometrica', 'telescopica', 'progresiones'],
      'banda': ['limite'],
      'razon': ['serie-geometrica'],
      'aritmetica': ['progresiones'],
    },
    ideas: [progresiones, sumaParcial, telescopica, limite, recurrencia, geometrica],
  };
});
