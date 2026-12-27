/*
 * Teoría de «Valor absoluto y ecuaciones con radicales» (algebra.valor-absoluto-y-radicales), rama «Ecuaciones e
 * inecuaciones» de Álgebra: después de «Inecuaciones»; la siguen «Sistemas» y «Programación lineal».
 *
 * Etapa 12 del método delegado (3 dic 2026; docs/etapa12/propuesta-algebra.md, con sus «Decisiones tomadas»). Cinco ideas;
 * las cuatro de antes conservan su id. `radical-ecuacion` y `radical-inecuacion` conservan su Predice (pregunta, correcta e
 * ids de opción); `distancia` y `casos-absoluto` cambian la suya, y entra `inecuacion-absoluto` (el avance: REHECHAS_E6 de
 * nucleo/avance.js, marca estudiadaVA).
 * 1 «Valor absoluto es distancia» (`distancia`: el termómetro de Juliaca) · 2 «Ecuación con valor absoluto»
 * (`casos-absoluto`: el micro y el paradero) · 3 «Inecuación con valor absoluto» (`inecuacion-absoluto`: la balanza que
 * acepta un margen) · 4 «Ecuación con radicales» (`radical-ecuacion`: la loseta) · 5 «Inecuación con radicales»
 * (`radical-inecuacion`: el terreno). Los objetos son de la pieza nueva alg-absoluto (de prueba).
 *
 * Intervalos con la notación del curso (Inecuaciones, Funciones, San Marcos): ⟨a; b⟩ abierto, [a; b] cerrado, «;» entre
 * los extremos, ∞ siempre con ⟨ o ⟩, ∪ para juntar, ∅ vacío y ℝ todos los reales; un conjunto de números, {−1; 5}.
 * Letras (la tabla entera va en `letras`): x la incógnita; a el centro; k el número con que se compara (la distancia, el
 * límite, el otro lado de la raíz); u lo de adentro de las barras o de la raíz; v el otro lado de √u = v.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - violeta (c-f): la incógnita x, los candidatos y el conjunto solución: lo que se busca;
 *   - naranja (c-o): el centro a; en las ideas 4 y 5, el lado con la raíz (la curva);
 *   - turquesa (c-i): k, la distancia o el límite; en las ideas 4 y 5, el otro lado (la recta);
 *   - tinta: los signos, los números que no cumplen y los candidatos descartados (huecos). Ni carmín ni verde.
 *
 * Errores: AL22 (quitar o repartir las barras; parcial: Almog e Ilany 2012 y Altarawneh y Alkhateeb 2024, ficha BA08) y
 * AL23 (no comprobar |A| = B; parcial) de docs/investigacion/algebra-funciones-ideas-erroneas.md; NR6 y NR4 de
 * plantillas/numeros-reales (hipótesis); AL16 (pasar un término sin cambiarle el signo; hipótesis). Los TAL-* son
 * hipótesis de diseño (los de cada idea en su comentario). Práctica: plantillas/valor-absoluto-practica/ (tipos por idea).
 * Las escenas viejas grafica-perillas, sistemas-ecuaciones e inecuaciones-planteo van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit,
    typeof module === 'object' && module.exports ? () => require('../../../nucleo/alcance3d.js') : () => root.Alcance3d);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, Alcance) {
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
  // Texto plano de una lista de partes (también barras, raíces, potencias y fracciones).
  function plano(t) {
    if (t === null || t === undefined) return '';
    if (Array.isArray(t)) return t.map(plano).join('');
    if (typeof t !== 'object') return String(t);
    if (t.abs) return `|${plano(t.abs)}|`;
    if (t.raiz) { const s = plano(t.raiz); return /^[\w²]+$/.test(s) ? `√${s}` : `√(${s})`; }
    if (t.sup) return `${plano(t.sup[0])}${{ 2: '²', 3: '³' }[plano(t.sup[1])] || '^' + plano(t.sup[1])}`;
    if (t.frac) return t.frac.map(plano).join('/');
    if (t.llave) return plano(t.llave);
    if (t.negrita) return plano(t.negrita);
    if (t.linea) return plano(t.linea);
    return t.t !== undefined ? String(t.t) : '';
  }
  // Opciones distintas por su texto (la correcta primero), hasta cuatro, en tinta.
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
  // Un caso con 3 opciones distintas o más (_minimo 3 en los de ℝ o ∅; si no, 4).
  function conOpciones(caso, r) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= (c._minimo || 4)) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  // Fracciones exactas { p, q } con q > 0.
  const mcd = (u, w) => (w ? mcd(w, u % w) : Math.abs(u));
  const Q = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return { p: p / g, q: q / g }; };
  const val = z => z.p / z.q;
  const fr = z => (z.q === 1 ? f(z.p) : `${z.p < 0 ? '−' : ''}${Math.abs(z.p)}/${z.q}`);
  const mismo = (u, w) => u.p === w.p && u.q === w.q;
  // Conjunto de números: «{−1; 5}», en orden y sin repetir; vacío, «∅».
  const llaves = l => { const u = []; for (const z of l.slice().sort((s, t) => val(s) - val(t))) if (!u.some(w => mismo(w, z))) u.push(z); return u.length ? `{${u.map(fr).join('; ')}}` : '∅'; };
  const par = w => (w < 0 ? `(${f(w)})` : f(w));
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (una ecuación por línea)
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const masQ = z => (z.p ? ` ${z.p > 0 ? '+' : '−'} ${fr(Q(Math.abs(z.p), z.q))}` : '');
  // Un polinomio en x con coeficientes de mayor a menor grado: [2, −6] → «2x − 6».
  function poli(cs, L = 'x') {
    const g = cs.length - 1, out = [];
    cs.forEach((c, i) => {
      if (!c) return;
      const e = g - i, m = Math.abs(c), lit = e === 0 ? '' : e === 1 ? L : `${L}²`, cuerpo = `${m === 1 && lit ? '' : f(m)}${lit}`;
      out.push(out.length ? ` ${c < 0 ? '−' : '+'} ${cuerpo}` : `${c < 0 ? '−' : ''}${cuerpo}`);
    });
    return out.join('') || '0';
  }
  const lin = (p, q) => poli([p, q]);
  // El opuesto de una expresión escrita: «−2x» o «−x» sin paréntesis; «−(x − 4)» con ellos.
  const opu = t => (/^\d*x$/.test(t) ? `−${t}` : `−(${t})`);

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'incógnita': 'f', 'conjunto solución': 'f', 'número fijo': 'o', raíz: 'o', distancia: 'i', 'otro lado': 'i' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const X = ficha('incógnita'), SOL = ficha('conjunto solución'), CE = ficha('número fijo'), K = ficha('distancia'), RZ = ficha('raíz'), OL = ficha('otro lado');
  const x = X('x'), a = CE('a'), k = K('k');
  // La letra de una alternativa, en negrita y en tinta (Gerson, mesa del 17 nov); el U+2060 evita que se lea como variable.
  const letra = L => ({ negrita: `${L}⁠` });
  // |x − c| con c número: «|x − 2|», «|x + 3|», «|x|».
  const absX = c => [{ abs: [x, c === 0 ? '' : ` ${c > 0 ? '−' : '+'} ${f(Math.abs(c))}`] }];
  const absTxt = c => `|x${c === 0 ? '' : ` ${c > 0 ? '−' : '+'} ${f(Math.abs(c))}`}|`;

  // ---------- Intervalos y conjuntos ----------
  // Un borde: número, fracción { p, q } o texto. Un trozo: { a, b, ca, cb } (a o b null: −∞ o +∞; ca y cb: el borde entra).
  const borde = w => (typeof w === 'string' ? w : typeof w === 'object' ? fr(w) : f(w));
  const bv = w => (typeof w === 'object' && w !== null ? val(w) : w);
  const trozo = I => (I.a !== null && I.b !== null && bv(I.a) === bv(I.b) ? `{${borde(I.a)}}`
    : `${I.a === null ? '⟨−∞' : (I.ca ? '[' : '⟨') + borde(I.a)}; ${I.b === null ? '+∞⟩' : borde(I.b) + (I.cb ? ']' : '⟩')}`);
  const conjunto = l => (!l.length ? '∅' : l.length === 1 && l[0].a === null && l[0].b === null ? 'ℝ' : l.map(trozo).join(' ∪ '));
  const conIgual = rel => rel === '≤' || rel === '≥';
  const CUMPLE = { '<': (u, w) => u < w - 1e-12, '≤': (u, w) => u <= w + 1e-12, '>': (u, w) => u > w + 1e-12, '≥': (u, w) => u >= w - 1e-12, '=': (u, w) => Math.abs(u - w) < 1e-12 };
  const ESTRICTA = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }, OPUESTA = { '<': '≥', '≤': '>', '>': '≤', '≥': '<' };

  // ---------- Figuras: la recta (pieza recta) y los ejes (pieza ejes) ----------
  const RECTA = () => Kit.piezas.recta, EJES = () => Kit.piezas.ejes;
  const enRecta = (datos, w, fila) => { const g = RECTA().geometria(datos); return { x: g.x(w), y: g.filaY(fila) }; };
  const deRecta = (datos, px) => RECTA().geometria(datos).v(px);
  // La manija debajo de la recta, no sobre el punto (su anillo tapaba el color del punto; Inecuaciones, 1 dic).
  const bajoRecta = (datos, w) => { const g = RECTA().geometria(datos); return { x: g.x(w), y: g.manija }; };
  const enPlano = (datos, u, w) => { const g = EJES().geometria(datos); return { x: g.X(u), y: g.Y(w) }; };
  const deX = (datos, px) => EJES().geometria(datos).Xi(px);
  const deY = (datos, py) => EJES().geometria(datos).Yi(py);
  // El rótulo de un rayo (un borde en ∞) va sobre su borde finito, no al medio (Inecuaciones, lector en frío del 1 dic).
  const rotuloEnBorde = e => (e.tipo === 'intervalo' && e.rotulo && (e.a === null) !== (e.b === null)
    ? [Object.assign({}, e, { rotulo: '' }), Object.assign({ tipo: 'punto', x: e.a === null ? e.b : e.a, color: e.color, fila: e.fila, rotulo: e.rotulo },
      (e.a === null ? !e.cb : !e.ca) ? { abierto: true } : {}, e.desde !== undefined ? { desde: e.desde } : {})]
    : [e]);
  const recta = (min, max, elementos, alt, o = {}) => Object.assign({ min, max, paso: 1, cada: o.cada || (max - min > 12 ? 2 : 1), decimales: 0, variable: o.sinVariable ? '' : 'x', variableAlFinal: true, color: 'f', filas: o.filas || 2, elementos: elementos.flatMap(rotuloEnBorde), alt },
    o.enunciado ? { enunciado: o.enunciado } : {});
  // Segmentos de un enunciado de la recta: [texto, color] (x violeta, a naranja, k turquesa).
  const EN = (...l) => l.map(z => (Array.isArray(z) ? z : [z, null]));
  const RF = (min, max, elementos, alt, o) => ({ pieza: 'recta', datos: recta(min, max, elementos, alt, o), estado: {} });
  // Un conjunto como elementos de la recta (violeta): puntos sueltos o trozos.
  const solucionEn = (trozos, fila, rot, desde) => trozos.map((I, j) => (I.a !== null && I.b !== null && bv(I.a) === bv(I.b)
    ? { tipo: 'punto', x: bv(I.a), color: 'f', fila, rotulo: j ? '' : rot, desde }
    : { tipo: 'intervalo', a: I.a === null ? null : bv(I.a), b: I.b === null ? null : bv(I.b), ca: !!I.ca, cb: !!I.cb, color: 'f', fila, rotulo: j ? '' : rot, desde }));
  // Una curva muestreada que se corta (null) fuera del plano, y un plano con paso de rejilla legible a 360 px.
  const muestra = (fn, x0, x1, y0, y1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const u = x0 + (x1 - x0) * i / n, w = fn(u); return Number.isFinite(w) && w >= y0 - 1e-9 && w <= y1 + 1e-9 ? [u, w] : null; });
  const pasoDe = largo => (largo <= 10 ? 1 : largo <= 20 ? 2 : 5);
  const plano2 = (x0, x1, y0, y1, cada) => ({ x: { min: x0, max: x1, paso: pasoDe(x1 - x0), cada: cada || (x1 - x0 > 10 ? 2 : 1), nombre: 'x', decimales: 0, color: 'f' },
    y: { min: y0, max: y1, paso: pasoDe(y1 - y0), cada: y1 - y0 > 8 ? 2 : 1, nombre: 'y', decimales: 0 }, ajustado: true });
  const OBJ = (objeto, o = {}) => ({ pieza: 'alg-absoluto', datos: Object.assign({ objeto }, o), estado: {} });

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    absoluto: '|u| es la distancia de u al 0: |u| = u si u ≥ 0; |u| = −u si u < 0',
    distancia: 'La distancia entre x y a es |x − a|',
    restar: 'Restar un negativo es sumar su opuesto: 3 − (−2) = 3 + 2',
    sumar: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones',
    dividir: 'Dividir los dos lados entre un positivo conserva el sentido; entre un negativo, lo invierte',
    casos: 'Si k > 0, |u| = k da u = k o u = −k',
    cero: '|u| = 0 solo si u = 0',
    nunca: 'Una distancia nunca es negativa',
    dosBarras: '|u| = |w| da u = w o u = −w',
    comprobar: 'Un número es solución si, al reemplazarlo, los dos lados dan lo mismo',
    adentro: 'Con k > 0, |u| < k da −k < u < k; con ≤, los bordes entran',
    afuera: 'Con k > 0, |u| > k da u < −k o u > k; con ≥, los bordes entran',
    intervalo: 'Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra; ∞ siempre va con ⟨ o ⟩',
    entero: 'Los enteros son …, −2, −1, 0, 1, 2, …: números sin parte decimal',
    raiz: '√u es el número que no es negativo y que, al cuadrado, da u',
    elevar: '√u = v pide u = v² y, además, v ≥ 0',
    binomio: '(m + n)² = m² + 2mn + n²',
    trinomio: '(x + m)(x + n) = x² + (m + n)x + mn',
    dominio: 'Lo de adentro de una raíz cuadrada tiene que ser 0 o más',
    cuadrar: 'Si los dos lados son 0 o más, elevarlos al cuadrado conserva el sentido de la desigualdad',
  };

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los números del caso para la prueba propia, que rehace la respuesta por otro camino.
  // variante: la misma para «Ahora tú» y «Así se resuelve» de una semilla (de 0 a 4; con 4, el caso trampa de un lado
  // negativo, y con 3, el del 0): así «Ahora tú» practica el caso que el resuelto acaba de mostrar (lector en frío, 3 dic).
  const conVariante = (r, TIPOS, s) => Object.assign(r, { variante: Math.floor(s / TIPOS.length) % 5 });
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], conVariante(azar(s + 17), TIPOS, s));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], conVariante(azar(s + 900), TIPOS, s));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // ---------- Idea 1: valor absoluto es distancia (el termómetro de Juliaca) ----------
  // Objeto: el termómetro con −7 °C (Lee). Cambia: el número x que se mueve; a, el número fijo (los dos a la derecha
  // del 0). · Permanece: la recta. · Progresa: la resta x − a, que a veces es negativa, junto a la distancia. · Se
  // reserva: dos números a lados distintos del 0 (la predicción, a = 2 y x = −3). · Debe verse: la distancia no tiene
  // signo; la resta, sí.
  // Errores (los TAL-*, hipótesis de diseño): TAL-DIST-NEGATIVA da la resta con su signo · AL22 reparte las barras en la
  // resta, |x| − |a| (parcial) · TAL-DESDE-CERO mide hasta el 0 y no hasta a · TAL-SUMA-CEROS suma las distancias al 0 de
  // dos números del mismo lado · TAL-JUNTA mete todo en una sola barra · TAL-SIGNO-TODO cambia el signo de todo ·
  // TAL-SUMA-NUMEROS suma los números sueltos.
  // Una expresión lineal m·x + b como texto: «x − 4», «4 − x», «2x − 7», «7 − 2x», «−5».
  function linTxt(m, b) {
    if (m < 0 && b > 0) return `${f(b)} − ${m === -1 ? '' : f(-m)}x`;
    return poli([m, b]);
  }
  const DIST_SIN = 'La distancia entre dos números es el valor absoluto de su resta, en cualquier orden.';
  function casoDistancia(r) {
    const p = r.noCero(-9, 9), q = r.noCero(-9, 9);
    // q, el que se resta, es negativo (el dato de restar un negativo se usa) y la distancia va de 3 a 10 (lector, 3 dic).
    if (p === q || q > 0 || Math.abs(p - q) < 3 || Math.abs(p - q) > 10 || (p === 2 && q === -3) || (p === -3 && q === 2)) return null;
    const d = Math.abs(p - q), lo = Math.min(p, q), hi = Math.max(p, q), lados = p * q < 0;
    const dib = (sol) => RF(lo - 1, hi + 1, [{ tipo: 'punto', x: p, color: null, fila: 0, rotulo: '' }, { tipo: 'punto', x: q, color: null, fila: 0, rotulo: '' },
      ...(sol ? [{ tipo: 'distancia', a: lo, b: hi, color: 'i', fila: 1, rotulo: f(d) }] : [])], `Recta con ${f(p)} y ${f(q)}${sol ? `: los separan ${f(d)}` : ''}`, { filas: 1, cada: 1, sinVariable: true });
    return {
      pregunta: [`¿Qué distancia hay entre ${f(p)} y ${f(q)} en la recta?`],
      datos: [DD.distancia, DD.restar],
      opciones: distintas([
        { id: 'c', texto: f(d), correcta: true },
        { id: 'signo', texto: f(-d), error: 'TAL-DIST-NEGATIVA', siFuera: `Bien restar los dos números: en un orden da ${f(-d)}. Pero una distancia nunca es negativa: las barras dan ${f(d)}.` },
        { id: 'reparte', texto: f(Math.abs(Math.abs(p) - Math.abs(q))), error: 'AL22', siFuera: `Bien ver que ${f(p)} está a ${f(Math.abs(p))} del 0 y ${f(q)} a ${f(Math.abs(q))}. Pero ${lados ? 'quedan a lados distintos: esos tramos se suman' : 'restarlos da su distancia solo si están del mismo lado'}.` },
        { id: 'ceros', texto: f(Math.abs(p) + Math.abs(q)), error: 'TAL-SUMA-CEROS', siFuera: `Bien medir cada uno hasta el 0. Pero están del mismo lado del 0: los tramos se pisan, y ${f(Math.abs(p))} + ${f(Math.abs(q))} cuenta de más.` },
        { id: 'cero', texto: f(Math.abs(q)), error: 'TAL-DESDE-CERO', siFuera: `Bien medir desde ${f(q)}: hasta el 0 hay ${f(Math.abs(q))}. Pero la distancia se mide hasta ${f(p)}, no hasta el 0.` },
      ]),
      solucion: { texto: 'Se restan en cualquier orden y se quita el signo del resultado.', ecuacion: [`|${f(p)} − ${par(q)}| = |${f(p - q)}| = `, K(f(d))] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuánto separa a los dos números, sin importar cuál está a la izquierda.' },
        { tipo: 'datos', texto: `Los números son ${f(p)} y ${f(q)}: ${lados ? 'están a lados distintos del 0' : 'están del mismo lado del 0'}.` },
        { tipo: 'regla', texto: DIST_SIN + ' Las barras le quitan el signo al resultado.' },
        { tipo: 'cuentas', texto: 'Resto los dos números y quito el signo.', ecuacion: [`|${f(p)} − ${par(q)}| = |${f(p - q)}| = ${f(d)}`], dibujo: dib(true) },
        { tipo: 'sentido', texto: 'En el otro orden la resta cambia de signo, pero la distancia es la misma.', ecuacion: [`|${f(q)} − ${par(p)}| = |${f(q - p)}| = ${f(d)}`] },
      ],
      respuesta: [K(f(d))],
      dibujo: dib(false),
      _v: { tipo: 'distancia', p, q },
    };
  }
  function casoEvaluar(r) {
    const p = r.ent(-9, 9), q = r.ent(1, 9) * (r() < 0.7 ? 1 : -1), w = -r.ent(1, 9), e = p - q;
    if (e === 0) return null;
    const V = Math.abs(e) - Math.abs(w);
    const expr = `|${f(p)} − ${par(q)}| − |${f(w)}|`;
    return {
      pregunta: [`¿Cuánto vale ${expr}?`],
      datos: [DD.absoluto, DD.restar],
      opciones: distintas([
        { id: 'c', texto: f(V), correcta: true },
        { id: 'quita', texto: f(e - w), error: 'AL22', siFuera: `Bien restar adentro: ${f(p)} − ${par(q)} = ${f(e)}. Pero las barras quitan el signo; sin ellas sale ${f(e - w)}.` },
        { id: 'reparte', texto: f(Math.abs(p) - Math.abs(q) - Math.abs(w)), error: 'AL22', siFuera: `Bien |${f(w)}| = ${f(Math.abs(w))}. Pero las barras no se reparten en una resta: |${f(p)}| − |${f(q)}| no es |${f(p)} − ${par(q)}|; así sale ${f(Math.abs(p) - Math.abs(q) - Math.abs(w))}.` },
        { id: 'junta', texto: f(Math.abs(e - w)), error: 'TAL-JUNTA', siFuera: `Bien quitar signos con las barras. Pero son dos barras aparte: juntar todo en una da |${f(e)} − ${par(w)}| = ${f(Math.abs(e - w))}.` },
        { id: 'suma', texto: f(Math.abs(e) + Math.abs(w)), error: 'TAL-SUMA-BARRA', siFuera: `Bien las dos barras: ${f(Math.abs(e))} y ${f(Math.abs(w))}. Pero entre ellas hay una resta; sumarlas da ${f(Math.abs(e) + Math.abs(w))}.` },
      ]),
      solucion: { texto: 'Primero lo de adentro de cada barra; después, las barras; al final, la resta.', ecuacion: [`|${f(e)}| − |${f(w)}| = ${f(Math.abs(e))} − ${f(Math.abs(w))} = `, K(f(V))] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el valor de la expresión: un solo número.' },
        { tipo: 'datos', texto: 'Hay dos barras: en la primera hay una resta; en la segunda, un número negativo.' },
        { tipo: 'regla', texto: 'Cada barra se calcula por separado, y lo de adentro va primero. |u| es u sin su signo: nunca negativo.' },
        { tipo: 'cuentas', texto: 'Resuelvo lo de adentro y quito los signos.', ecuacion: [`${f(p)} − ${par(q)} = ${f(e)}`, SEP, `|${f(e)}| = ${f(Math.abs(e))}`, SEP, `|${f(w)}| = ${f(Math.abs(w))}`] },
        { tipo: 'cuentas', texto: 'Hago la resta que queda.', ecuacion: [`${f(Math.abs(e))} − ${f(Math.abs(w))} = ${f(V)}`] },
      ],
      respuesta: [K(f(V))],
      _v: { tipo: 'evaluar', p, q, w },
    };
  }
  function casoSinBarras(r) {
    const c = r.noCero(-6, 6), mayor = r() < 0.5, alReves = r() < 0.5;
    const adentro = alReves ? [`${f(c)} − `, x] : [x, ` ${c > 0 ? '−' : '+'} ${f(Math.abs(c))}`];
    const adentroTxt = alReves ? `${f(c)} − x` : `x ${c > 0 ? '−' : '+'} ${f(Math.abs(c))}`;
    const [m, b] = mayor ? [1, -c] : [-1, c];            // con x > c, x − c es positivo; con x < c, negativo
    const escrito = alReves ? [-1, c] : [1, -c];
    const t = mayor ? c + 2 : c - 2;
    return {
      pregunta: ['Si ', x, ` ${mayor ? '>' : '<'} ${f(c)}, ¿a qué es igual `, { abs: adentro }, '?'],
      datos: [DD.absoluto],
      opciones: distintas([
        { id: 'c', texto: linTxt(m, b), correcta: true },
        { id: 'quita', texto: linTxt(escrito[0], escrito[1]), error: 'AL22', siFuera: `Bien mirar lo de adentro, ${adentroTxt}. Pero con x ${mayor ? '>' : '<'} ${f(c)} es negativo, y las barras le cambian el signo.` },
        { id: 'todo', texto: linTxt(-escrito[0], -escrito[1]) === linTxt(m, b) ? linTxt(-1, -c) : linTxt(-escrito[0], -escrito[1]), error: 'TAL-SIGNO-TODO', siFuera: `Bien querer cambiar un signo. Pero lo de adentro es ${adentroTxt}, y con x ${mayor ? '>' : '<'} ${f(c)} ya es ${mayor === !alReves ? 'positivo: queda igual' : 'negativo: su opuesto es el otro'}.` },
        { id: 'suma', texto: linTxt(1, c), error: 'TAL-SUMA-NUMEROS', siFuera: `Bien quitar las barras. Pero el ${f(c)} no cambia de signo por sí solo: lo de adentro es ${adentroTxt}.` },
      ]),
      solucion: { texto: `Con x ${mayor ? '>' : '<'} ${f(c)}, lo de adentro es ${m === escrito[0] ? 'positivo: queda igual' : 'negativo: se toma su opuesto'}.`, ecuacion: [{ abs: adentro }, ' = ', X(linTxt(m, b))] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la misma expresión escrita sin barras, para los x de la condición.' },
        { tipo: 'datos', texto: ['Lo de adentro es ', ...adentro, '. La condición dice que ', x, ` ${mayor ? 'es mayor' : 'es menor'} que ${f(c)}.`] },
        { tipo: 'regla', texto: '|u| es u si u es 0 o positivo, y −u si u es negativo. Primero se mira el signo de lo de adentro.' },
        { tipo: 'cuentas', texto: `Pruebo con x = ${f(t)}, que cumple la condición: lo de adentro da ${f(escrito[0] * t + escrito[1])}, ${escrito[0] * t + escrito[1] > 0 ? 'positivo' : 'negativo'}.`, ecuacion: [{ abs: adentro }, ' = ', X(linTxt(m, b))] },
        { tipo: 'sentido', texto: `Con x = ${f(t)}: la barra da ${f(Math.abs(escrito[0] * t + escrito[1]))}, y ${linTxt(m, b)} también da ${f(m * t + b)}.` },
      ],
      respuesta: [X(linTxt(m, b))],
      _v: { tipo: 'sinBarras', c, mayor, alReves, m, b },
    };
  }
  // Nivel examen: |x − p| ± |x − q| con x en un tramo dado.
  function casoDosBarras(r) {
    const p = r.ent(-5, 4), q = p + r.ent(2, 7), zona = r.uno(['medio', 'medio', 'izq', 'der']), op = r.uno([1, 1, -1]);
    const s1 = zona === 'izq' ? -1 : 1, s2 = zona === 'der' ? 1 : -1;
    const forma = (u, w) => [u + op * w, -u * p - op * w * q];
    const [m, b] = forma(s1, s2);
    const cond = zona === 'medio' ? [`${f(p)} < `, x, ` < ${f(q)}`] : zona === 'izq' ? [x, ` < ${f(p)}`] : [x, ` > ${f(q)}`];
    const condTxt = plano(cond);
    const t = zona === 'medio' ? (p + q) / 2 : zona === 'izq' ? p - 1 : q + 1;
    const A1 = absX(p), A2 = absX(q);
    const quita = forma(1, 1), invierte = forma(-s1, -s2), uno = forma(-s1, s2), otro = forma(s1, -s2);
    const pedazo = (s, c) => (s > 0 ? `x ${c > 0 ? '−' : '+'} ${f(Math.abs(c))}`.replace(' + 0', '').replace(' − 0', '') : linTxt(-1, c));
    return {
      pregunta: ['Si ', ...cond, ', ¿a qué es igual ', ...A1, op > 0 ? ' + ' : ' − ', ...A2, '?'],
      datos: [DD.absoluto],
      opciones: distintas([
        { id: 'c', texto: linTxt(m, b), correcta: true },
        { id: 'quita', texto: linTxt(quita[0], quita[1]), error: 'AL22', siFuera: `Bien quitar las barras. Pero con ${condTxt}, ${s1 < 0 ? lin(1, -p) : lin(1, -q)} es negativo y cambia de signo; sin cambiarlo sale ${linTxt(quita[0], quita[1])}.` },
        { id: 'invierte', texto: linTxt(invierte[0], invierte[1]), error: 'TAL-SIGNO-TODO', siFuera: `Bien cambiar un signo. Pero solo cambia el de adentro negativo; cambiar los dos da ${linTxt(invierte[0], invierte[1])}.` },
        { id: 'uno', texto: linTxt(uno[0], uno[1]), error: 'TAL-SIGNO-OTRO', siFuera: `Bien ver que una barra cambia de signo. Pero es la otra: con ${condTxt} se mira cada adentro; así sale ${linTxt(uno[0], uno[1])}.` },
        { id: 'otro', texto: linTxt(otro[0], otro[1]), error: 'TAL-SIGNO-OTRO', siFuera: `Bien ver que una barra cambia de signo. Pero es la otra: con ${condTxt} se mira cada adentro; así sale ${linTxt(otro[0], otro[1])}.` },
      ]),
      solucion: { texto: `Con ${condTxt}: ${absTxt(p)} = ${pedazo(s1, p)} y ${absTxt(q)} = ${pedazo(s2, q)}.`, ecuacion: [...A1, op > 0 ? ' + ' : ' − ', ...A2, ' = ', X(linTxt(m, b))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden la expresión sin barras para los ', x, ` que cumplen ${condTxt}.`] },
        { tipo: 'datos', texto: `Hay dos barras: una mide la distancia de x a ${f(p)}; la otra, a ${f(q)}.` },
        { tipo: 'regla', texto: 'Cada barra se quita mirando el signo de lo de adentro: si es negativo, se toma su opuesto.' },
        { tipo: 'cuentas', texto: `Con ${condTxt}, ${lin(1, -p)} es ${s1 > 0 ? 'positivo' : 'negativo'} y ${lin(1, -q)} es ${s2 > 0 ? 'positivo' : 'negativo'}.`, ecuacion: [...A1, ` = ${pedazo(s1, p)}`, SEP, ...A2, ` = ${pedazo(s2, q)}`] },
        { tipo: 'cuentas', texto: op > 0 ? 'Sumo las dos y junto términos.' : 'Resto la segunda de la primera y junto términos.', ecuacion: [`(${pedazo(s1, p)}) ${op > 0 ? '+' : '−'} (${pedazo(s2, q)}) = ${linTxt(m, b)}`] },
        { tipo: 'sentido', texto: `Con x = ${f(t)}, las barras dan ${f(Math.abs(t - p) + op * Math.abs(t - q))}, y ${linTxt(m, b)} también.` },
      ],
      respuesta: [X(linTxt(m, b))],
      _v: { tipo: 'dosBarras', p, q, zona, op },
    };
  }
  const TIPOS1 = [casoDistancia, casoEvaluar, casoSinBarras, casoDosBarras];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e12/algebra/cuentas-ejemplos.js). Letras de nivel 3: C, E,
  // B, A, D.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Distancia al cero',
      enunciado: ['¿Cuánto vale |−9|?'], datos: [DD.absoluto],
      solucion: [{ texto: '−9 está a 9 del 0: las barras le quitan el signo.', ecuacion: ['|−9| = 9'] }],
      respuesta: [K('9')] },
    { nivel: 1, titulo: 'Dos números de distinto signo',
      enunciado: ['¿Qué distancia hay entre −4 y 6 en la recta?'], datos: [DD.distancia, DD.restar],
      solucion: [{ texto: 'Se restan y se quita el signo del resultado.', ecuacion: ['|6 − (−4)| = |10| = 10'] }],
      respuesta: [K('10')] },
    { nivel: 1, titulo: 'Dos números negativos',
      enunciado: ['¿Qué distancia hay entre −8 y −3 en la recta?'], datos: [DD.distancia, DD.restar],
      solucion: [{ texto: 'Se restan en cualquier orden; las barras quitan el signo.', ecuacion: ['|−3 − (−8)| = |5| = 5'] }],
      respuesta: [K('5')] },
    { nivel: 1, titulo: 'El termómetro de Juliaca',
      enunciado: ['Un día de junio, en Juliaca, el termómetro marca −6 °C a las 5 a. m. y 15 °C a la 1 p. m. ¿Cuántos grados subió?'],
      datos: [DD.distancia, DD.restar],
      figura: OBJ('termometro', { lecturas: [{ t: -6, rotulo: '5 a. m.' }, { t: 15, rotulo: '1 p. m.' }] }),
      solucion: [{ texto: 'Lo que subió es la distancia entre las dos lecturas.', ecuacion: ['|15 − (−6)| = |21| = 21'] }],
      respuesta: [K('21 °C')] },
    { nivel: 1, titulo: 'Una resta adentro',
      enunciado: ['¿Cuánto vale |3 − 10|?'], datos: [DD.absoluto],
      solucion: [{ texto: 'Primero la resta de adentro; después, las barras.', ecuacion: ['|3 − 10| = |−7| = 7'] }],
      respuesta: [K('7')] },
    { nivel: 2, titulo: 'Restar dos barras',
      enunciado: ['¿Cuánto vale |2 − 7| − |−3|?'], datos: [DD.absoluto],
      solucion: [{ texto: 'Cada barra por separado, empezando por lo de adentro.', ecuacion: ['|2 − 7| = |−5| = 5', SEP, '|−3| = 3'] },
        { texto: 'Después, la resta que queda.', ecuacion: ['5 − 3 = 2'] }],
      respuesta: [K('2')] },
    { nivel: 2, titulo: 'Un número a la izquierda',
      enunciado: ['¿Qué número está a 4 del 3, a su izquierda?'], datos: [DD.distancia],
      solucion: [{ texto: 'A la izquierda del 3 se resta la distancia.', ecuacion: ['3 − 4 = −1'] },
        { texto: 'Se comprueba la distancia.', ecuacion: ['|−1 − 3| = |−4| = 4'] }],
      respuesta: [X('−1')] },
    { nivel: 2, titulo: 'Sin barras, con x menor',
      enunciado: ['Si ', x, ' < 2, ¿a qué es igual |', x, ' − 2|?'], datos: [DD.absoluto],
      solucion: [{ texto: 'Con x < 2, x − 2 es negativo: se toma su opuesto.', ecuacion: ['|', x, ' − 2| = −(', x, ' − 2)'] },
        { texto: 'Se quita el paréntesis.', ecuacion: ['−(', x, ' − 2) = 2 − ', x] }],
      respuesta: [X('2 − x')] },
    { nivel: 2, titulo: 'Sin barras, con x mayor',
      enunciado: ['Si ', x, ' > −1, ¿a qué es igual |', x, ' + 1|?'], datos: [DD.absoluto],
      solucion: [{ texto: 'Con x > −1, x + 1 es positivo: queda igual.', ecuacion: ['|', x, ' + 1| = ', x, ' + 1'] },
        { texto: 'Por ejemplo, con x = 3 los dos lados dan 4.', ecuacion: ['|3 + 1| = 4', SEP, '3 + 1 = 4'] }],
      respuesta: [X('x + 1')] },
    { nivel: 2, titulo: 'El balde del pozo',
      enunciado: ['Un balde cuelga 2 m sobre el borde de un pozo y baja hasta el agua, 9 m bajo el borde. ¿Cuántos metros baja?'],
      datos: ['Sobre el borde se cuenta con +; bajo el borde, con −', DD.distancia],
      solucion: [{ texto: 'El balde va de la posición 2 a la posición −9.', ecuacion: ['|2 − (−9)| = |11| = 11'] },
        { texto: 'Los dos tramos se suman: 2 m hasta el borde y 9 m más.', ecuacion: ['2 + 9 = 11'] }],
      respuesta: [K('11 m')] },
    { nivel: 3, titulo: 'Dos barras, x en el medio',
      enunciado: ['Si 1 < ', x, ' < 5, ¿a qué es igual |', x, ' − 1| + |', x, ' − 5|?'],
      alternativas: ['2x − 6', '−4', '4', '6 − 2x', '6'],
      datos: [DD.absoluto],
      solucion: [
        { texto: 'Con 1 < x < 5, x − 1 es positivo y x − 5 es negativo.', ecuacion: ['|', x, ' − 1| = ', x, ' − 1', SEP, '|', x, ' − 5| = 5 − ', x] },
        { texto: 'Se suman: las x se cancelan.', ecuacion: ['(', x, ' − 1) + (5 − ', x, ') = 4'] },
        { texto: ['La ', letra('A'), ' quita las dos barras: (x − 1) + (x − 5). La ', letra('B'), ' le cambia el signo a la que no debía: (1 − x) + (x − 5).'] },
        { texto: ['La ', letra('D'), ' cambia el signo de las dos: (1 − x) + (5 − x). La ', letra('E'), ' suma 1 y 5 sin mirar los signos.'] },
      ],
      respuesta: [letra('C'), ', ', X('4')] },
    { nivel: 3, titulo: 'Tres barras',
      enunciado: ['¿Cuánto vale |−3 − 4| − |2 − 9| + |−1|?'],
      alternativas: ['−1', '15', '7', '−5', '1'],
      datos: [DD.absoluto],
      solucion: [
        { texto: 'Cada barra por separado, empezando por lo de adentro.', ecuacion: ['|−7| = 7', SEP, '|−7| = 7', SEP, '|−1| = 1'] },
        { texto: 'Se hacen las operaciones que quedan.', ecuacion: ['7 − 7 + 1 = 1'] },
        { texto: ['La ', letra('A'), ' quita las barras: −7 − (−7) + (−1). La ', letra('B'), ' suma todo: 7 + 7 + 1.'] },
        { texto: ['La ', letra('C'), ' reparte las barras: (3 − 4) − (2 − 9) + 1. La ', letra('D'), ' calcula −3 − 4 como −1: 1 − 7 + 1.'] },
      ],
      respuesta: [letra('E'), ', ', K('1')] },
    { nivel: 3, titulo: 'Dos barras, x a la izquierda',
      enunciado: ['Si ', x, ' < −2, ¿a qué es igual |', x, ' + 2| − |', x, ' − 3|?'],
      alternativas: ['5', '−5', '1 − 2x', '2x − 1', '1'],
      datos: [DD.absoluto],
      solucion: [
        { texto: 'Con x < −2, x + 2 y x − 3 son negativos: se toman sus opuestos.', ecuacion: ['|', x, ' + 2| = −', x, ' − 2', SEP, '|', x, ' − 3| = 3 − ', x] },
        { texto: 'Se restan: las x se cancelan.', ecuacion: ['(−', x, ' − 2) − (3 − ', x, ') = −5'] },
        { texto: ['La ', letra('A'), ' quita las barras: (x + 2) − (x − 3). La ', letra('C'), ' cambia solo la primera: (−x − 2) − (x − 3).'] },
        { texto: ['La ', letra('D'), ' cambia solo la segunda: (x + 2) − (3 − x). La ', letra('E'), ' resta los números sueltos, 3 − 2.'] },
      ],
      respuesta: [letra('B'), ', ', X('−5')] },
    { nivel: 3, titulo: 'Cuando las barras se suman',
      enunciado: ['¿Con cuál de estos valores de b se cumple |−3 + b| = |−3| + |b|?'],
      alternativas: ['−4', '5', '2', '3', '1'],
      datos: [DD.absoluto],
      solucion: [
        { texto: 'Se prueba cada valor. Con b = −4, los dos lados dan 7.', ecuacion: ['|−3 + (−4)| = |−7| = 7', SEP, '|−3| + |−4| = 3 + 4 = 7'] },
        { texto: 'Con un b positivo, −3 y b tienen signos distintos: adentro se restan y el lado izquierdo queda menor.', ecuacion: ['|−3 + 5| = 2', SEP, '3 + 5 = 8'] },
        { texto: ['La ', letra('B'), ' da 2 y 8. La ', letra('C'), ' da 1 y 5. La ', letra('D'), ' da 0 y 6. La ', letra('E'), ' da 2 y 4.'] },
      ],
      respuesta: [letra('A'), ', ', X('−4')] },
    { nivel: 3, titulo: 'Un número a 6 del −2',
      enunciado: ['Un número positivo está a 6 del −2 en la recta. ¿Cuánto vale la distancia de ese número al 10?'],
      alternativas: ['4', '2', '18', '6', '−6'],
      datos: [DD.distancia, DD.restar],
      solucion: [
        { texto: 'A 6 del −2 están −8 y 4; el positivo es 4.', ecuacion: ['−2 − 6 = −8', SEP, '−2 + 6 = 4'] },
        { texto: 'Su distancia al 10:', ecuacion: ['|4 − 10| = |−6| = 6'] },
        { texto: ['La ', letra('A'), ' mide el 6 desde el 0: |6 − 10|. La ', letra('B'), ' suma 6 + 2 = 8: |8 − 10|.'] },
        { texto: ['La ', letra('C'), ' usa el −8: |−8 − 10|. La ', letra('E'), ' deja el signo de 4 − 10.'] },
      ],
      respuesta: [letra('D'), ', ', K('6')] },
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Buscado en la web el 3 dic: la numeración astronómica de los años
  // (Jacques Cassini, Tables astronomiques, 1740; La Hire ya la usó en 1702) llama 0 al año 1 a. C., −1 al 2 a. C., y así;
  // ISO 8601 la usa. Del 1 ene del 100 a. C. (−99) al 1 ene de 2026: |2026 − (−99)| = 2125. La pregunta es propia: del 5
  // a. C. (−4) al 5 d. C., |5 − (−4)| = 9 (otros números, la misma regla).
  // Auditoría (3 dic): Cassini llamó 0 al 1 a. C. y siguió con «1 avant J.-C.» para el 2 a. C. (los negativos son la
  // escritura de hoy); Kepler (1627) y La Hire (1702) ya usaban un año 0: el texto dice «se le atribuye». La p. 5 de
  // «Explication et usage» de las Tables (Cassini explica que así la suma de los años da el intervalo) se vio citada en
  // resúmenes; el original (Google Books) no se pudo abrir desde la sesión.
  const MUNDO_1 = {
    hecho: 'Los astrónomos le pusieron un año 0 al calendario',
    parrafos: [
      'Los historiadores cuentan los años sin el 0: después del año 1 antes de Cristo viene el año 1 después de Cristo. Por eso, entre una fecha antes de Cristo y otra después, sumar los números de los dos años da un año de más.',
      ['En sus tablas de 1740, el astrónomo Jacques Cassini llamó año 0 al 1 antes de Cristo, y los astrónomos de hoy siguen hacia atrás con negativos:',
        { linea: ['1 a. C. → 0   ·   2 a. C. → −1   ·   3 a. C. → −2'] },
        'Así, el tiempo entre dos años es su distancia en la recta. Desde el inicio del año 100 antes de Cristo, que es el −99, hasta 2026:',
        { linea: ['|2026 − (−99)| = 2125'] }],
    ],
    pregunta: {
      texto: '¿Cuántos años pasan desde el 1 de enero del año 5 a. C. hasta el 1 de enero del año 5 d. C.?',
      opciones: [
        { id: 'c', texto: '9 años', correcta: true },
        { id: 'diez', texto: '10 años', error: 'TAL-ANIO-CERO', siFuera: 'Bien ver que las fechas quedan a lados distintos y que los tramos se suman. Pero no hay año 0 entre ellas: el 5 a. C. es el −4 de los astrónomos.' },
        { id: 'cero', texto: '0 años', error: 'TAL-SIN-SIGNO', siFuera: 'Bien ver que los dos años llevan el número 5. Pero uno es antes y otro después de Cristo: están a lados distintos del 0, y su distancia no es 0.' },
      ],
      porque: 'El 5 a. C. es el año −4 de los astrónomos y el 5 d. C. es el 5: la distancia entre ellos es |5 − (−4)| = 9 años.',
    },
    fuente: 'J. Cassini, Tables astronomiques (1740), a quien se atribuye el año 0 (Ph. de La Hire ya lo usó en 1702); norma ISO 8601.',
    voz: 'Esto pasa de verdad: sin el 0, la resta se equivoca.',
  };

  const PRED1 = EN(['|', null], ['x', 'f'], [' − ', null], ['a', 'o'], ['| = ?', null]);
  // El juego: a y x a la derecha del 0 (de 0 a 10); la cota turquesa mide la distancia entre ellos.
  const juego1 = v => {
    const d = Math.abs(v.x - v.a), igual = v.x === v.a;
    return recta(0, 10, [
      { tipo: 'punto', x: v.a, color: 'o', fila: 0, rotulo: igual ? 'a = x' : 'a' },
      ...(igual ? [] : [{ tipo: 'punto', x: v.x, color: 'f', fila: 0, rotulo: 'x' }]),
      ...(d ? [{ tipo: 'distancia', a: Math.min(v.x, v.a), b: Math.max(v.x, v.a), color: 'i', fila: 1, rotulo: f(d) }] : []),
    ], `Recta de 0 a 10 con a = ${f(v.a)} y x = ${f(v.x)}: los separan ${f(d)}`, { filas: 1, sinVariable: true });
  };
  const fig1 = (els, alt, o) => recta(-5, 5, els, alt, Object.assign({ filas: 2, enunciado: PRED1, sinVariable: true }, o));
  const distancia = {
    id: 'distancia',
    titulo: 'Valor absoluto es distancia',
    pregunta: '¿Cuánto separa a dos números de la recta, si uno es negativo?',
    temas: ['Valor absoluto y distancia'],
    pieza: 'recta',
    aprendizaje: '|u| es la distancia de u al 0, nunca negativa; la distancia entre x y a es |x − a|; las barras no se reparten.',
    actividad: 'Mover un número por la recta y medir cuánto lo separa de otro.',
    // Lee: el signo de una temperatura y las barras como distancia al 0; no dice qué pasa al cruzar el 0 (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El termómetro de Juliaca', texto: 'En una madrugada de junio, el termómetro de Juliaca puede marcar unos −7 °C. El signo menos dice que la temperatura está bajo el 0; el 7 dice cuánto se alejó del 0.',
          pieza: 'alg-absoluto', dibujo: { datos: { objeto: 'termometro', lecturas: [{ t: -7, rotulo: '' }] }, estado: {} } },
        { titulo: 'Las barras', texto: 'Las barras dan la distancia de un número al 0, sin el signo: se lee «valor absoluto». El 0 está a distancia 0 de sí mismo.',
          ecuacion: ['|−7| = 7', SEP, '|7| = 7', SEP, '|0| = 0'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego mueves un número x, y a se queda fijo. Compara la resta x − a con la cota turquesa, que mide cuánto los separa.',
          ecuacion: [x, ' − ', a] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Mueve x por la recta. La cota turquesa mide cuánto separa a x de a, y la lectura muestra la resta x − a.',
      mision: {
        texto: 'Deja x a la izquierda de a, a distancia 3 de a.',
        logrado: v => v.a - v.x === 3,
        bien: 'Listo: x − a da −3, pero la distancia es 3. La resta tiene signo.',
      },
      voz: 'Pon x a la izquierda de a y mira la resta.',
      leyenda: [{ s: x, t: 'el número que mueves' }, { s: a, t: 'el número fijo' }, { s: '|x − a|', t: 'la distancia entre x y a' }],
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'x', etiqueta: 'x', color: 'c-f', min: 0, max: 9, paso: 1, inicio: 7, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego1(v), estado: {} }),
      lectura: v => [x, ' − ', a, ` = ${f(v.x - v.a)}; la distancia es ${f(Math.abs(v.x - v.a))}`],
      minimo: 3,
      arrastres: [{ id: 'x', etiqueta: 'el número x', color: 'c-f', donde: v => bajoRecta(juego1(v), v.x), mover: (pt, v) => ({ x: deRecta(juego1(v), pt.x) }) }],
    },
    predice: {
      pregunta: ['En la recta, ', a, ' = 2 y ', x, ' = −3 quedan a lados distintos del 0. ¿Cuánto vale ', { abs: [x, ' − ', a] }, ', la distancia entre ellos?'],
      datos: ['|−8| = 8 y |8| = 8', 'Restar 2 es lo mismo que sumar −2'],
      voz: 'Piensa en cuánto se aleja cada uno del 0.',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'signo', texto: '−5', error: 'TAL-DIST-NEGATIVA', siFuera: 'Bien restar: −3 − 2 = −5. Pero una distancia nunca es negativa: las barras le quitan el signo y dan 5.' },
        { id: 'reparte', texto: '1', error: 'AL22', siFuera: 'Bien ver que −3 está a 3 del 0 y que 2 está a 2. Pero quedan a lados distintos del 0: esos dos tramos se suman, no se restan.' },
        { id: 'cero', texto: '3', error: 'TAL-DESDE-CERO', siFuera: 'Bien medir de −3 hasta el 0: son 3. Pero la distancia se mide hasta a = 2, no hasta el 0: faltan 2 más.' },
      ],
      dibujo: { datos: Object.assign(fig1([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'a = 2' }, { tipo: 'punto', x: -3, color: 'f', fila: 0, rotulo: 'x = −3' }], 'Recta con el 0, a = 2 y x = −3, sin marcas entre ellos'), { paso: 5, cada: 1 }), estado: {} },
      revelar: { datos: fig1([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'a' }, { tipo: 'punto', x: -3, color: 'f', fila: 0, rotulo: 'x' },
        { tipo: 'distancia', a: -3, b: 0, color: null, fila: 1, rotulo: '3' }, { tipo: 'distancia', a: 0, b: 2, color: null, fila: 1, rotulo: '2' },
        { tipo: 'distancia', a: -3, b: 2, color: 'i', fila: 2, rotulo: '5' }], 'De −3 al 0 hay 3 y del 0 al 2 hay 2: en total, 5'), estado: {} },
      coincide: 'Coincide: de −3 al 0 hay 3, y del 0 al 2 hay 2; en total, 5.',
      noCoincide: 'Revisemos: de −3 al 0 hay 3, y del 0 al 2 hay 2. Los tramos se suman: 5. La resta −3 − 2 da −5, y las barras le quitan el signo.',
    },
    mira: {
      haz: ['Junta los dos tramos', 'Resta y pon las barras', 'Resta en el otro orden', 'Resta las distancias al 0'],
      datos: fig1([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'a' }, { tipo: 'punto', x: -3, color: 'f', fila: 0, rotulo: 'x' },
        { tipo: 'distancia', a: -3, b: 0, color: null, fila: 1, rotulo: '3', desde: 1 }, { tipo: 'distancia', a: 0, b: 2, color: null, fila: 1, rotulo: '2', desde: 1 },
        { tipo: 'distancia', a: -3, b: 2, color: 'i', fila: 2, rotulo: '5', desde: 2 }], '|x − a| con x = −3 y a = 2: los tramos 3 y 2 suman 5'),
      voz: '¿La resta da la distancia? Miremos el signo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'x = −3 está a 3 del 0, y a = 2 está a 2 del 0, al otro lado.', ecuacion: ['|−3| = 3', SEP, '|2| = 2'] },
        { estado: { corte: 2 }, texto: 'Como quedan a lados distintos, la distancia entre ellos junta los dos tramos.', ecuacion: ['3 + 2 = 5'] },
        { estado: { corte: 2 }, texto: 'La resta da el mismo número con signo; las barras se lo quitan.', ecuacion: ['|−3 − 2| = |−5| = 5'] },
        { estado: { corte: 2, final: true }, texto: 'En el otro orden la resta cambia de signo, pero la distancia es la misma.', ecuacion: ['|2 − (−3)| = |5| = 5'] },
        { estado: { corte: 2, final: true }, texto: 'Restar las distancias al 0 no da la distancia entre ellos: las barras no se reparten en una resta.', ecuacion: ['|−3| − |2| = 1', SEP, '1 ≠ 5'] },
      ],
    },
    regla: {
      texto: '|u| es la distancia de u al 0: vale u si u es 0 o positivo, y −u, su opuesto, si u es negativo. La distancia entre x y a es |x − a|: el mayor menos el menor. Da lo mismo medir de x a a que de a a x, y las barras no se reparten en una resta.',
      ecuacion: [{ abs: [x, ' − ', a] }, ' = ', x, ' − ', a, '  si  ', x, ' ≥ ', a, SEP, { abs: [x, ' − ', a] }, ' = ', a, ' − ', x, '  si  ', x, ' < ', a, SEP, '|−3 − 2| = 2 − (−3) = 5'],
      condicion: 'u, x y a son cualquier número real.',
      voz: 'La resta tiene signo; la distancia, no.',
      // El caso de la regla, con los mismos números de su ecuación: x = −3 a la izquierda de a = 2.
      dibujo: { pieza: 'recta', datos: fig1([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'a = 2' }, { tipo: 'punto', x: -3, color: 'f', fila: 0, rotulo: 'x = −3' },
        { tipo: 'distancia', a: -3, b: 2, color: 'i', fila: 1, rotulo: '|x − a| = 5' }], 'x = −3 a la izquierda de a = 2: la distancia |x − a| es 2 − (−3) = 5', { enunciado: EN(['|', null], ['x', 'f'], [' − ', null], ['a', 'o'], ['| = ', null], ['a', 'o'], [' − ', null], ['x', 'f'], ['  si  ', null], ['x', 'f'], [' < ', null], ['a', 'o']) }), estado: {} },
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'recta', voz: 'Mira el signo de lo de adentro antes de quitar las barras.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: ecuación con valor absoluto (el micro y el paradero) ----------
  // Objeto: el paradero de una avenida recta y el micro que avisa que está a 300 m (Lee). Cambia: el centro a y la
  // distancia k, siempre positiva. · Permanece: la recta. · Progresa: los dos números que cumplen |x − a| = k. · Se
  // reserva: una distancia negativa (la predicción, |x − 2| = −3) y la distancia 0. · Debe verse: con k > 0 hay dos, uno
  // a cada lado del centro.
  // Errores (los TAL-*, hipótesis de diseño): TAL-NEGATIVO abre los dos casos con k negativo (De segunda mano en la
  // investigación: Gagatsis y Panaoura 2014, sin verificar) · AL22 quita las barras y se queda con un caso (parcial) · NR6
  // mide desde el centro con el signo cambiado (hipótesis) · AL16 pasa un término sin cambiarle el signo · TAL-SOLO-K no
  // despeja x · TAL-CERO-DOS y TAL-CERO-NADA con k = 0 · AL23 no comprueba |A| = B (parcial) · TAL-UN-CASO usa solo
  // A = B · TAL-DESCARTA descarta uno que sí cumple · TAL-CASO-MAL cambia el signo de un solo término · TAL-PRODUCTO da
  // otra cantidad · TAL-SOLO-T cuenta las soluciones de |x| y no las de x · TAL-DOS-SIEMPRE cree que siempre hay cuatro ·
  // TAL-NO-DESCARTA acepta un |x| negativo.
  const sumaQ = (u, w) => Q(u.p * w.q + w.p * u.q, u.q * w.q), prodQ = (u, w) => Q(u.p * w.p, u.q * w.q);
  const adentroP = (p, q) => [p === 1 ? '' : f(p), x, mas(q)];
  function casoLineal(r) {
    const p = r.uno([1, 1, 2, 3]), q = r.ent(-6, 6), tira = r.variante !== undefined ? [0.5, 0.5, 0.5, 0.25, 0.1][r.variante] : r(), kk = tira < 0.2 ? -r.ent(1, 5) : tira < 0.32 ? 0 : r.ent(1, 8);
    if (p === 1 && q === -2 && kk === -3) return null;
    const L = lin(p, q), uno = Q(kk - q, p), otro = Q(-kk - q, p);
    const sol = kk > 0 ? [uno, otro] : kk === 0 ? [uno] : [];
    const bien = llaves(sol), A = { abs: adentroP(p, q) };
    const ops = [{ id: 'c', texto: bien, correcta: true },
      { id: 'quita', texto: llaves([uno]), error: 'AL22', siFuera: kk > 0 ? `Bien despejar ${L} = ${f(kk)}: da ${fr(uno)}. Pero falta el otro caso, ${L} = ${f(-kk)}: también está a ${f(kk)} del 0.`
        : kk === 0 ? `Bien despejar ${L} = 0: da ${fr(uno)}. Y es la única; por eso ese conjunto coincide.` : `Bien despejar ${L} = ${f(kk)}: da ${fr(uno)}. Pero ahí la barra vale ${f(-kk)}, no ${f(kk)}: una distancia nunca es negativa.` }];
    if (kk < 0) ops.push({ id: 'dos', texto: llaves([uno, otro]), error: 'TAL-NEGATIVO', siFuera: `Bien abrir los dos casos como si fuera ${f(-kk)}. Pero a la derecha hay ${f(kk)}, negativo: ninguna barra da un negativo.` },
      { id: 'transpone', texto: llaves([Q(kk + q, p), Q(-kk + q, p)]), error: 'AL16', siFuera: `Bien abrir dos casos. Pero el ${f(q)} cambia de signo al pasar, y además ninguna barra da ${f(kk)}: no hay solución.` });
    if (kk === 0) ops.push({ id: 'dos', texto: llaves([uno, Q(q, p)]), error: 'TAL-CERO-DOS', siFuera: `Bien despejar ${L} = 0: da ${fr(uno)}. Pero con 0 a la derecha hay un solo caso, porque −0 es 0: ${fr(Q(q, p))} no cumple.` },
      { id: 'nada', texto: '∅', error: 'TAL-CERO-NADA', siFuera: `Bien ver que la barra vale 0 o más. Pero 0 sí se alcanza: con x = ${fr(uno)}, lo de adentro vale 0.` });
    if (kk > 0) ops.push({ id: 'transpone', texto: llaves([Q(kk + q, p), Q(-kk + q, p)]), error: 'AL16', siFuera: `Bien abrir los dos casos. Pero el ${f(q)} cambia de signo al pasar al otro lado; dejarlo igual da ${llaves([Q(kk + q, p), Q(-kk + q, p)])}.` },
      { id: 'solo-k', texto: llaves([Q(kk), Q(-kk)]), error: 'TAL-SOLO-K', siFuera: `Bien ver que lo de adentro es ${f(kk)} o ${f(-kk)}. Pero lo de adentro es ${L}, no x: falta despejar x.` },
      { id: 'nada', texto: '∅', error: 'TAL-DESCARTA', siFuera: `Bien querer comprobar. Pero con x = ${fr(uno)}, |${L}| = |${f(kk)}| = ${f(kk)}: sí cumple.` });
    const opciones = distintas(ops);
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', A, ` = ${f(kk)}?`],
      datos: [DD.casos, DD.cero, DD.nunca],
      opciones, _minimo: kk > 0 ? 4 : 3,
      solucion: { texto: kk > 0 ? `${L} = ${f(kk)} o ${L} = ${f(-kk)}; se despeja x en cada caso.` : kk === 0 ? `Con 0, un solo caso: ${L} = 0.` : `Una barra nunca da ${f(kk)}: no hay solución.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los ', x, ' que cumplen la ecuación, escritos como conjunto.'] },
        { tipo: 'datos', texto: [`Dentro de las barras está ${L}. A la derecha hay `, K(f(kk)), `: ${kk > 0 ? 'positivo' : kk === 0 ? 'cero' : 'negativo'}.`] },
        { tipo: 'regla', texto: 'Una barra es una distancia: nunca es negativa. Si el número de la derecha es positivo, hay dos casos; si es 0, uno; si es negativo, ninguno.' },
        kk > 0 ? { tipo: 'cuentas', texto: 'Resuelvo los dos casos.', ecuacion: [`${L} = ${f(kk)}  ⇒  `, x, ` = ${fr(uno)}`, SEP, `${L} = ${f(-kk)}  ⇒  `, x, ` = ${fr(otro)}`] }
          : kk === 0 ? { tipo: 'cuentas', texto: 'Lo de adentro tiene que valer 0.', ecuacion: [`${L} = 0  ⇒  `, x, ` = ${fr(uno)}`] }
            : { tipo: 'cuentas', texto: `La barra vale 0 o más, y ${f(kk)} es menor que 0: ningún x cumple.`, ecuacion: [A, ` ≥ 0 > ${f(kk)}`] },
        { tipo: 'sentido', texto: kk > 0 ? `Compruebo x = ${fr(uno)}: lo de adentro da ${f(kk)}, y su barra, ${f(kk)}.` : kk === 0 ? `Con x = ${fr(uno)}, lo de adentro da 0 y su barra también.` : `Con cualquier x, la barra da un número que no es negativo: nunca ${f(kk)}.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'lineal', p, q, k: kk },
    };
  }
  function casoDosModulos(r) {
    const p = r.uno([1, 2, 3]), rr = r.uno([1, 2, 3]), q = r.ent(-6, 6), s = r.ent(-6, 6);
    if (p === rr || (q === 0 && s === 0)) return null;
    const s1 = Q(s - q, p - rr), s2 = Q(-(s + q), p + rr);
    if (mismo(s1, s2) || s1.p === 0 || s2.p === 0) return null;
    const suma = sumaQ(s1, s2), mal = sumaQ(s1, Q(s - q, p + rr));
    const A = { abs: adentroP(p, q) }, B = { abs: adentroP(rr, s) }, LA = lin(p, q), LB = lin(rr, s);
    return {
      pregunta: ['¿Cuánto suman las soluciones de ', A, ' = ', B, '?'],
      datos: [DD.dosBarras, DD.sumar],
      opciones: distintas([
        { id: 'c', texto: fr(suma), correcta: true },
        { id: 'uno', texto: fr(s1), error: 'AL22', siFuera: `Bien resolver ${LA} = ${LB}: da ${fr(s1)}. Pero falta el caso con el opuesto, ${LA} = ${opu(LB)}, que da otra solución.` },
        { id: 'caso-mal', texto: fr(mal), error: 'TAL-CASO-MAL', siFuera: `Bien abrir los dos casos. Pero ${opu(LB)} cambia el signo de los dos términos; cambiar solo el de x da ${fr(mal)}.` },
        { id: 'producto', texto: fr(prodQ(s1, s2)), error: 'TAL-PRODUCTO', siFuera: `Bien las dos soluciones, ${fr(s1)} y ${fr(s2)}. Pero piden su suma; ${fr(prodQ(s1, s2))} es su producto.` },
        { id: 'signo', texto: fr(Q(-suma.p, suma.q)), error: 'TAL-SIGNO-SUMA', siFuera: `Bien las dos soluciones. Pero al sumarlas cambió el signo: ${fr(s1)} + ${par(val(s2)) === fr(s2) ? fr(s2) : `(${fr(s2)})`} no da ${fr(Q(-suma.p, suma.q))}.` },
      ]),
      solucion: { texto: 'Dos casos: lo de adentro es igual, o uno es el opuesto del otro. Después se suman las soluciones.', ecuacion: [`${LA} = ${LB}  ⇒  x = ${fr(s1)}`, SEP, `${LA} = ${opu(LB)}  ⇒  x = ${fr(s2)}`, SEP, `${fr(s1)} + ${val(s2) < 0 ? `(${fr(s2)})` : fr(s2)} = `, X(fr(suma))] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la suma de todas las soluciones: primero hay que hallarlas.' },
        { tipo: 'datos', texto: `Las dos barras tienen x adentro: ${LA} y ${LB}.` },
        { tipo: 'regla', texto: 'Dos barras iguales dicen que lo de adentro está a la misma distancia del 0: es igual o es el opuesto. Son dos casos.' },
        { tipo: 'cuentas', texto: 'Resuelvo cada caso.', ecuacion: [`${LA} = ${LB}  ⇒  `, x, ` = ${fr(s1)}`, SEP, `${LA} = ${opu(LB)}  ⇒  `, x, ` = ${fr(s2)}`] },
        { tipo: 'cuentas', texto: 'Sumo las dos soluciones.', ecuacion: [`${fr(s1)} + ${val(s2) < 0 ? `(${fr(s2)})` : fr(s2)} = ${fr(suma)}`] },
        { tipo: 'sentido', texto: `Con x = ${fr(s1)}, las dos barras dan ${fr(Q(Math.abs(p * s1.p + q * s1.q), s1.q))}: cumple.` },
      ],
      respuesta: [X(fr(suma))],
      _v: { tipo: 'dosModulos', p, q, r: rr, s },
    };
  }
  // |p x + q| = m x + c: caso 1 da (c − q)/(p − m); caso 2, (−c − q)/(p + m). Con m = 2 > p = 1 queda uno solo; con
  // m = 1 < p quedan dos o ninguno.
  function casoConX(r) {
    const quiere = r.uno([0, 0, 1, 2]);   // 0: uno es extraño · 1: los dos sirven · 2: ninguno sirve
    const p = quiere === 0 ? 1 : r.uno([2, 3]), m = quiere === 0 ? 2 : 1, q = r.ent(-5, 5), c = r.ent(-6, 4);
    if (p === m) return null;
    const z1 = Q(c - q, p - m), z2 = Q(-c - q, p + m);
    const ok = z => m * val(z) + c >= -1e-12 && Math.abs(Math.abs(p * val(z) + q) - (m * val(z) + c)) < 1e-9;
    const cand = [z1, z2], sol = cand.filter(ok);
    if ((quiere === 0 && sol.length !== 1) || (quiere === 1 && sol.length !== 2) || (quiere === 2 && sol.length !== 0) || mismo(z1, z2)) return null;
    const LA = lin(p, q), LB = lin(m, c), lado = z => fr(Q(m * z.p + c * z.q, z.q));
    const malo = cand.find(z => !ok(z));
    return {
      pregunta: ['Resuelve ', { abs: adentroP(p, q) }, ' = ', ...adentroP(m, c), '.'],
      datos: [DD.casos, DD.nunca, DD.comprobar],
      opciones: distintas([
        { id: 'c', texto: llaves(sol), correcta: true },
        { id: 'ambos', texto: llaves(cand), error: 'AL23', siFuera: malo ? `Bien los dos casos: dan ${fr(z1)} y ${fr(z2)}. Pero con x = ${fr(malo)}, el lado derecho vale ${lado(malo)}, negativo, y una barra no lo es.` : 'Bien los dos casos. Y los dos cumplen: ese conjunto coincide.' },
        { id: 'uno', texto: llaves([z1]), error: 'TAL-UN-CASO', siFuera: `Bien resolver ${LA} = ${LB}: da ${fr(z1)}. Pero falta el caso ${LA} = ${opu(LB)}.` },
        sol.length ? { id: 'vacio', texto: '∅', error: 'TAL-DESCARTA', siFuera: `Bien comprobar. Pero con x = ${fr(sol[0])} los dos lados dan ${lado(sol[0])}: sí cumple.` }
          : { id: 'otro', texto: llaves([z2]), error: 'AL23', siFuera: `Bien el caso con el opuesto: da ${fr(z2)}. Pero ahí el lado derecho vale ${lado(z2)}, negativo.` },
      ]),
      solucion: { texto: `Casos: ${fr(z1)} y ${fr(z2)}. Se queda solo el que deja el lado derecho en 0 o más.`, ecuacion: ['S = ', SOL(llaves(sol))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ' que cumplen la igualdad. Cada caso dará un candidato, y cada candidato se prueba.'] },
        { tipo: 'datos', texto: `Dentro de las barras está ${LA}. El lado derecho, ${LB}, tiene x: puede salir negativo.` },
        { tipo: 'regla', texto: 'Lo de adentro es igual al lado derecho o a su opuesto. Resuelvo los dos casos y me quedo con los candidatos que dejan el lado derecho en 0 o más.' },
        { tipo: 'cuentas', texto: 'Resuelvo cada caso como una ecuación de primer grado.', ecuacion: [`${LA} = ${LB}  ⇒  `, x, ` = ${fr(z1)}`, SEP, `${LA} = ${opu(LB)}  ⇒  `, x, ` = ${fr(z2)}`] },
        { tipo: 'sentido', texto: `Pruebo el lado derecho: con x = ${fr(z1)} vale ${lado(z1)}, y con x = ${fr(z2)}, ${lado(z2)}. ${sol.length === 2 ? 'Los dos sirven.' : sol.length ? `Solo sirve ${fr(sol[0])}.` : 'Ninguno sirve.'}` },
      ],
      respuesta: ['S = ', SOL(llaves(sol))],
      _v: { tipo: 'conX', p, q, m, c },
    };
  }
  // Nivel examen (San Marcos 2022): x² + b|x| + c = 0, con |x| = t: t² + bt + c = 0.
  // Auditoría (3 dic): antes solo salían x² + c|x| = 0 (las opciones chocaban en los demás casos y se descartaban).
  // Ahora, como en San Marcos 2022, un valor de |x| negativo y otro positivo (a veces 0).
  function casoCuadAbs(r) {
    const t1 = -r.ent(1, 4), t2 = r() < 0.2 ? 0 : r.ent(1, 7);
    if (t1 + t2 === 0) return null;
    const s = t1 + t2, pp = t1 * t2, n = t2 > 0 ? 2 : 1;
    const txt = `x² ${s > 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : f(Math.abs(s))}|x|${mas(pp)} = 0`;
    const tTxt = `t² ${s > 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : f(Math.abs(s))}t${mas(pp)} = 0`;
    const ops = n === 2 ? [
      { id: 'cuatro', texto: '4', error: 'TAL-NO-DESCARTA', siFuera: `Bien que |x| = ${f(t2)} da dos valores de x. Pero |x| = ${f(t1)} es negativo: no da ningún x.` },
      { id: 'mitad', texto: '1', error: 'TAL-SOLO-POSITIVO', siFuera: `Bien descartar |x| = ${f(t1)}. Pero |x| = ${f(t2)} da dos valores: x = ${f(t2)} y x = −${f(t2)}.` },
      { id: 'tres', texto: '3', error: 'TAL-AGREGA-T', siFuera: `Bien hallar x = ${f(t2)} y x = −${f(t2)}. Pero ${f(t1)} es un valor de |x|, no de x: no se agrega.` },
      { id: 'cero', texto: '0', error: 'TAL-DESCARTA', siFuera: `Bien ver que |x| = ${f(t1)} no sirve. Pero |x| = ${f(t2)} sí: da dos valores de x.` },
    ] : [
      { id: 'cero-dos', texto: '2', error: 'TAL-CERO-DOS', siFuera: 'Bien descartar el |x| negativo. Pero |x| = 0 da un solo x: el 0, y no dos.' },
      { id: 'no-descarta', texto: '3', error: 'TAL-NO-DESCARTA', siFuera: `Bien que |x| = 0 da un solo x. Pero |x| = ${f(t1)} es negativo: no da ningún x.` },
      { id: 'cero', texto: '0', error: 'TAL-DESCARTA', siFuera: 'Bien ver que el |x| negativo no sirve. Pero |x| = 0 sí: da x = 0.' },
    ];
    return {
      pregunta: [`¿Cuántas soluciones reales tiene ${txt}?`],
      datos: ['x² = |x|²', 'Con t = |x|, la ecuación queda en t', DD.trinomio, '|x| = t, con t > 0, da x = t o x = −t'],
      opciones: distintas([{ id: 'c', texto: f(n), correcta: true }, ...ops]),
      solucion: { texto: `Con t = |x|, se halla t y se vuelve a |x|. Un valor negativo de |x| no da ningún x.`, ecuacion: [`t = ${f(t1)}  o  t = ${f(t2)}`, SEP, X(f(n)), n === 1 ? ' solución' : ' soluciones'] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos números reales x cumplen la ecuación, no cuánto valen.' },
        { tipo: 'datos', texto: 'Como x² = |x|², la ecuación solo tiene |x|: se cambia |x| por una letra nueva, t.', ecuacion: [tTxt] },
        { tipo: 'regla', texto: 'Se halla t y se vuelve a |x|: un t positivo da dos x, t = 0 da uno y un t negativo no da ninguno.' },
        { tipo: 'cuentas', texto: 'Factorizo la ecuación en t.', ecuacion: [`(t ${t1 > 0 ? '−' : '+'} ${f(Math.abs(t1))})(t ${t2 > 0 ? '−' : '+'} ${f(Math.abs(t2))}) = 0`.replace('(t + 0)', 't').replace('(t − 0)', 't'), SEP, `t = ${f(t1)}  o  t = ${f(t2)}`] },
        { tipo: 'sentido', texto: `|x| = ${f(t1)} da ${t1 > 0 ? 'dos x' : t1 === 0 ? 'un x' : 'ningún x'}, y |x| = ${f(t2)} da ${t2 > 0 ? 'dos' : t2 === 0 ? 'uno' : 'ninguno'}: en total, ${f(n)}.` },
      ],
      respuesta: [X(f(n)), n === 1 ? ' solución' : ' soluciones'],
      _v: { tipo: 'cuadAbs', t1, t2 },
    };
  }
  const TIPOS2 = [casoLineal, casoDosModulos, casoConX, casoCuadAbs];

  // Ejemplos de la idea 2. Cuentas rehechas aparte (scratchpad e12/algebra/cuentas-ejemplos.js). Letras de nivel 3: D, A,
  // E, C, B.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'A 7 del cero',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, '| = 7?'], datos: [DD.casos],
      solucion: [{ texto: 'A 7 del 0 hay dos números, uno a cada lado.', ecuacion: [x, ' = 7  o  ', x, ' = −7'] }],
      respuesta: ['S = ', SOL('{−7; 7}')] },
    { nivel: 1, titulo: 'A 2 del cuatro',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' − 4| = 2?'], datos: [DD.casos],
      solucion: [{ texto: 'Dos casos: x − 4 = 2 o x − 4 = −2.', ecuacion: [x, ' = 6  o  ', x, ' = 2'] }],
      respuesta: ['S = ', SOL('{2; 6}')] },
    { nivel: 1, titulo: 'Distancia cero',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' + 1| = 0?'], datos: [DD.cero],
      solucion: [{ texto: 'Lo de adentro tiene que valer 0: un solo caso.', ecuacion: [x, ' + 1 = 0  ⇒  ', x, ' = −1'] }],
      respuesta: ['S = ', SOL('{−1}')] },
    { nivel: 1, titulo: 'Una distancia negativa',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' − 5| = −2?'], datos: [DD.nunca],
      solucion: [{ texto: 'La barra es una distancia: vale 0 o más, nunca −2.', ecuacion: ['|', x, ' − 5| ≥ 0 > −2'] }],
      respuesta: ['S = ', SOL('∅')] },
    { nivel: 1, titulo: 'El micro y el paradero',
      enunciado: ['Un paradero está en el kilómetro 12 de una avenida recta, y un micro avisa que está a 0,3 km de él. ¿En qué kilómetro puede estar?'],
      datos: [DD.distancia, DD.casos, 'x: el kilómetro del micro'],
      figura: OBJ('paradero', { distancia: '0,3 km' }),
      solucion: [{ texto: 'La distancia al paradero es |x − 12| = 0,3: dos casos.', ecuacion: [x, ' = 12 − 0,3 = 11,7', SEP, x, ' = 12 + 0,3 = 12,3'] }],
      respuesta: [SOL('En el km 11,7 o en el 12,3'), '.'] },
    { nivel: 2, titulo: 'Con un número delante',
      enunciado: ['Resuelve |2', x, ' − 3| = 5.'], datos: [DD.casos, DD.sumar],
      solucion: [{ texto: 'Primer caso: 2x − 3 = 5.', ecuacion: ['2', x, ' = 8  ⇒  ', x, ' = 4'] }, { texto: 'Segundo caso: 2x − 3 = −5.', ecuacion: ['2', x, ' = −2  ⇒  ', x, ' = −1'] }],
      respuesta: ['S = ', SOL('{−1; 4}')] },
    { nivel: 2, titulo: 'La x restando',
      enunciado: ['Resuelve |5 − ', x, '| = 3.'], datos: [DD.casos, DD.sumar],
      solucion: [{ texto: 'Primer caso: 5 − x = 3.', ecuacion: [x, ' = 2'] }, { texto: 'Segundo caso: 5 − x = −3.', ecuacion: [x, ' = 8'] }],
      respuesta: ['S = ', SOL('{2; 8}')] },
    { nivel: 2, titulo: 'Dos barras',
      enunciado: ['Resuelve |', x, ' − 1| = |', x, ' + 3|.'], datos: [DD.dosBarras, DD.sumar],
      solucion: [{ texto: 'Primer caso: lo de adentro es igual. Las x se cancelan y queda una igualdad falsa: este caso no da nada.', ecuacion: [x, ' − 1 = ', x, ' + 3  ⇒  −1 = 3 ✗'] },
        { texto: 'Segundo caso: x − 1 = −(x + 3).', ecuacion: ['2', x, ' = −2  ⇒  ', x, ' = −1'] }],
      respuesta: ['S = ', SOL('{−1}')] },
    { nivel: 2, titulo: 'Con x a la derecha',
      enunciado: ['Resuelve |', x, ' − 2| = 2', x, ' − 1.'], datos: [DD.casos, DD.nunca, DD.comprobar],
      solucion: [{ texto: 'Primer caso: lo de adentro igual al lado derecho. Con ese x, el lado derecho es negativo: no sirve.', ecuacion: [x, ' − 2 = 2', x, ' − 1  ⇒  ', x, ' = −1', SEP, '2 · (−1) − 1 = −3'] },
        { texto: 'Segundo caso: lo de adentro igual al opuesto del lado derecho. Con ese x, el lado derecho vale 1, y la barra también: sirve.', ecuacion: [x, ' − 2 = −2', x, ' + 1  ⇒  ', x, ' = 1', SEP, '|1 − 2| = 1'] }],
      respuesta: ['S = ', SOL('{1}')] },
    { nivel: 2, titulo: 'Primero se aísla la barra',
      enunciado: ['Resuelve |', x, '| + 3 = 8.'], datos: [DD.sumar, DD.casos],
      solucion: [{ texto: 'Se resta 3 en los dos lados para dejar sola la barra.', ecuacion: ['|', x, '| = 5'] }, { texto: 'Dos casos.', ecuacion: [x, ' = 5  o  ', x, ' = −5'] }],
      respuesta: ['S = ', SOL('{−5; 5}')] },
    { nivel: 3, titulo: 'La suma de las soluciones',
      enunciado: ['¿Cuánto suman las soluciones de |2', x, ' − 1| = |', x, ' + 4|?'],
      alternativas: ['5', '20/3', '6', '4', '−5'],
      datos: [DD.dosBarras, DD.sumar],
      solucion: [
        { texto: 'Primer caso: 2x − 1 = x + 4.', ecuacion: [x, ' = 5'] },
        { texto: 'Segundo caso: 2x − 1 es el opuesto de x + 4.', ecuacion: ['2', x, ' − 1 = −', x, ' − 4', SEP, '3', x, ' = −3  ⇒  ', x, ' = −1'] },
        { texto: 'Se suman las dos soluciones.', ecuacion: ['5 + (−1) = 4'] },
        { texto: ['La ', letra('A'), ' usa un solo caso. La ', letra('B'), ' escribe −x + 4 en el segundo caso: da 5/3. La ', letra('C'), ' resta 5 − (−1). La ', letra('E'), ' las multiplica.'] },
      ],
      respuesta: [letra('D'), ', ', X('4')] },
    { nivel: 3, titulo: 'Una ecuación en |x|',
      enunciado: ['¿Cuántas soluciones reales tiene ', { sup: [x, '2'] }, ' − 2|', x, '| − 8 = 0?'],
      alternativas: ['2', '4', '3', '1', '0'],
      datos: ['x² = |x|²', DD.trinomio],
      solucion: [
        { texto: 'Con t = |x|, queda t² − 2t − 8 = 0, que se factoriza.', ecuacion: ['(t − 4)(t + 2) = 0'] },
        { texto: '|x| = 4 da dos valores de x; |x| = −2 no da ninguno, porque una barra no es negativa.', ecuacion: [x, ' = 4  o  ', x, ' = −4'] },
        { texto: ['La ', letra('B'), ' acepta |x| = −2 como si diera dos x. La ', letra('C'), ' agrega el −2 como solución.'] },
        { texto: ['La ', letra('D'), ' se queda solo con x = 4. La ', letra('E'), ' cree que, al salir un negativo, no hay solución.'] },
      ],
      respuesta: [letra('A'), ', ', X('2'), ' soluciones'] },
    { nivel: 3, titulo: 'Un candidato que no sirve',
      enunciado: ['Resuelve |', x, ' + 2| = 3', x, ' − 4.'],
      alternativas: ['{1/2; 3}', '{1/2}', '∅', '{1}', '{3}'],
      datos: [DD.casos, DD.nunca, DD.comprobar],
      solucion: [
        { texto: 'Primer caso: lo de adentro igual al lado derecho. Con ese x, los dos lados dan 5: sirve.', ecuacion: [x, ' + 2 = 3', x, ' − 4  ⇒  ', x, ' = 3', SEP, '|3 + 2| = 5', SEP, '3 · 3 − 4 = 5'] },
        { texto: 'Segundo caso: lo de adentro igual al opuesto del lado derecho. Con ese x, el lado derecho es negativo: no sirve.', ecuacion: [x, ' + 2 = −3', x, ' + 4  ⇒  ', x, ' = 1/2', SEP, '3 · 1/2 − 4 = −5/2'] },
        { texto: ['La ', letra('A'), ' no comprueba. La ', letra('B'), ' se queda con el que no sirve. La ', letra('C'), ' descarta también el 3.'] },
        { texto: ['La ', letra('D'), ' lee |x − 2| en vez de |x + 2|: x − 2 = 3x − 4 da 1, y no comprueba.'] },
      ],
      respuesta: [letra('E'), ', ', SOL('{3}')] },
    { nivel: 3, titulo: 'A la misma distancia',
      enunciado: ['¿Qué número está a la misma distancia del 3 que del 11?'],
      alternativas: ['3 y 11', '8', '7', '14', '4'],
      datos: [DD.distancia, DD.dosBarras],
      solucion: [
        { texto: 'Se pide |x − 3| = |x − 11|. El caso x − 3 = x − 11 es falso; queda el otro.', ecuacion: [x, ' − 3 = −(', x, ' − 11)  ⇒  2', x, ' = 14  ⇒  ', x, ' = 7'] },
        { texto: 'Comprobación: 7 está a 4 del 3 y a 4 del 11.' },
        { texto: ['La ', letra('A'), ' da los dos números del enunciado; pero el 3 está a 8 del 11, y el 11 a 8 del 3: ninguno está a la misma distancia de los dos. La ', letra('B'), ' resta 11 − 3.'] },
        { texto: ['La ', letra('D'), ' suma 3 + 11 y no divide entre 2. La ', letra('E'), ' da la distancia del medio a cada uno.'] },
      ],
      respuesta: [letra('C'), ', ', X('7')] },
    { nivel: 3, titulo: 'El producto de las soluciones',
      enunciado: ['Si m y n son las soluciones de |3', x, ' − 6| = 9, ¿cuánto vale m · n?'],
      alternativas: ['5', '−5', '4', '1', '25'],
      datos: [DD.casos, DD.sumar],
      solucion: [
        { texto: 'Los dos casos: lo de adentro vale 9 o vale −9.', ecuacion: ['3', x, ' − 6 = 9  ⇒  ', x, ' = 5', SEP, '3', x, ' − 6 = −9  ⇒  ', x, ' = −1'] },
        { texto: 'Se multiplican las dos soluciones.', ecuacion: ['5 · (−1) = −5'] },
        { texto: ['La ', letra('A'), ' pierde el signo de −1. La ', letra('C'), ' suma en vez de multiplicar.'] },
        { texto: ['La ', letra('D'), ' usa solo el segundo caso: (−1) · (−1). La ', letra('E'), ' usa dos veces el primero: 5 · 5.'] },
      ],
      respuesta: [letra('B'), ', ', X('−5')] },
  ];

  // «En el mundo» de la idea 2 (docs/teoria.md, 4k). Buscado en la web el 3 dic: Vitruvio, De architectura, libro I,
  // cap. 6 (trad. de Morgan, 1914, en Perseus): se marca la punta de la sombra de un gnomon en la mañana, se traza una
  // circunferencia con ese radio y se marca de nuevo en la tarde, cuando la sombra vuelve a tocarla; la recta por el medio
  // de las dos marcas da el norte y el sur. La sombra mide casi lo mismo a la misma distancia del mediodía solar. La
  // pregunta es propia: |t − 12| = 3,5 da 8,5 y 15,5.
  const MUNDO_2 = {
    hecho: 'Una sombra igual de larga antes y después del mediodía',
    parrafos: [
      'Hace unos dos mil años, el arquitecto romano Vitruvio explicó cómo hallar el norte para trazar las calles de una ciudad. Se clava una varilla vertical, se marca la punta de su sombra en la mañana y con ese largo se traza una circunferencia alrededor de la varilla.',
      ['En la tarde, la sombra crece hasta tocar otra vez la circunferencia, y se marca ese punto. La sombra mide casi lo mismo a la misma distancia del mediodía solar. Con t la hora y el mediodía a las 12, una marca a 2 horas da dos soluciones:',
        { linea: ['|t − 12| = 2'] },
        { linea: ['t = 10  o  t = 14'] },
        'El norte queda justo en medio de las dos marcas.'],
    ],
    pregunta: {
      texto: 'Si la sombra toca la circunferencia a las 8 y 30 de la mañana, hora solar, ¿a qué hora la vuelve a tocar?',
      opciones: [
        { id: 'c', texto: 'A las 3 y 30 de la tarde', correcta: true },
        { id: 'noche', texto: 'A las 8 y 30 de la noche', error: 'TAL-DESDE-CERO', siFuera: 'Bien buscar la otra hora a la misma distancia. Pero se mide desde el mediodía, no desde las 0: 8 y 30 está a 3 horas y media de las 12.' },
        { id: 'nunca', texto: 'No la vuelve a tocar', error: 'TAL-UNA-SOLUCION', siFuera: 'Bien ver que 8 y 30 cumple. Pero |t − 12| = 3,5 tiene otra solución, del otro lado del mediodía.' },
      ],
      porque: 'Las 8 y 30 están a 3,5 horas del mediodía. |t − 12| = 3,5 da t = 8,5 y t = 15,5: las 3 y 30 de la tarde.',
    },
    figura: { pieza: 'alg-absoluto', datos: { objeto: 'sombras', manana: '10 a. m.', tarde: '2 p. m.' }, estado: {} },
    fuente: 'Vitruvio, De architectura, libro I, cap. 6 (trad. de M. H. Morgan, 1914): la varilla, la circunferencia y las dos sombras.',
    voz: 'Esto pasa de verdad: una distancia, dos lugares.',
  };

  const PRED2 = EN(['|', null], ['x', 'f'], [' − 2| = −3', null]);
  // El juego: el centro a y la distancia k > 0; en la fila de arriba, los dos números que la cumplen.
  const juego2 = v => recta(-8, 8, [
    { tipo: 'punto', x: v.a, color: 'o', fila: 0, rotulo: 'a' },
    { tipo: 'distancia', a: v.a - v.k, b: v.a, color: 'i', fila: 1, rotulo: f(v.k) }, { tipo: 'distancia', a: v.a, b: v.a + v.k, color: 'i', fila: 1, rotulo: f(v.k) },
    { tipo: 'punto', x: v.a - v.k, color: 'f', fila: 2, rotulo: f(v.a - v.k) }, { tipo: 'punto', x: v.a + v.k, color: 'f', fila: 2, rotulo: f(v.a + v.k) },
  ], `Centro ${f(v.a)}; a distancia ${f(v.k)} están ${f(v.a - v.k)} y ${f(v.a + v.k)}`, { filas: 2 });
  const fig2 = (els, alt, o) => recta(-4, 8, els, alt, Object.assign({ filas: 2, enunciado: PRED2 }, o));
  const casos = {
    id: 'casos-absoluto',
    titulo: 'Ecuación con valor absoluto',
    pregunta: '¿Cuántos números están a una distancia dada de otro?',
    temas: ['Ecuaciones e inecuaciones con valor absoluto'],
    pieza: 'recta',
    aprendizaje: '|u| = k tiene dos soluciones si k > 0, una si k = 0 y ninguna si k < 0; con x al otro lado, se comprueban.',
    actividad: 'Mover un centro y una distancia, y contar los números que la cumplen.',
    // Lee: dos lugares a la misma distancia y qué es una solución; no toca la distancia negativa (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El micro y el paradero', texto: 'Un micro avisa por radio que está a 300 m del paradero, en la misma avenida recta. ¿Dónde está? Puede estar antes del paradero o después: con ese aviso hay dos lugares posibles.',
          pieza: 'alg-absoluto', dibujo: { datos: { objeto: 'paradero', distancia: '300 m' }, estado: {} } },
        { titulo: 'Una ecuación con barras', texto: 'Los números que están a distancia 3 del 2 son los que cumplen esta ecuación. Cada número que la cumple es una solución, y juntos forman el conjunto solución.',
          ecuacion: absX(2).concat([' = 3']) },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el centro a y la distancia k. Cuenta los números violeta que aparecen arriba y fíjate dónde quedan respecto al centro.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Arriba, en violeta, los números que están a distancia k del centro a: los que cumplen |x − a| = k.',
      mision: {
        texto: 'Haz que las soluciones sean −1 y 5.',
        logrado: v => v.a === 2 && v.k === 3,
        bien: 'Listo: −1 y 5 están a 3 del 2, uno a cada lado.',
      },
      voz: 'Mueve a y k, y cuenta los números violeta.',
      leyenda: [{ s: x, t: 'un número que cumple' }, { s: a, t: 'el centro' }, { s: k, t: 'la distancia pedida' }],
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-o', min: -3, max: 3, paso: 1, inicio: 0, decimales: 0 },
        { id: 'k', etiqueta: 'k', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego2(v), estado: {} }),
      lectura: v => [...absX(v.a), ` = ${f(v.k)}: `, x, ` = ${f(v.a - v.k)} o `, x, ` = ${f(v.a + v.k)}`],
      minimo: 3,
      arrastres: [
        { id: 'centro', etiqueta: 'el centro a', color: 'c-o', donde: v => bajoRecta(juego2(v), v.a), mover: (pt, v) => ({ a: deRecta(juego2(v), pt.x) }) },
        { id: 'distancia', etiqueta: 'el número de la derecha: cambia k', color: 'c-i', donde: v => bajoRecta(juego2(v), v.a + v.k), mover: (pt, v) => ({ k: deRecta(juego2(v), pt.x) - v.a }) },
      ],
    },
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', ...absX(2), ' = −3?'],
      datos: ['|5| = 5, |−5| = 5 y |0| = 0'],
      voz: 'Piensa qué mide la barra.',
      opciones: [
        { id: 'c', texto: '∅', correcta: true },
        { id: 'dos', texto: '{−1; 5}', error: 'TAL-NEGATIVO', siFuera: 'Bien abrir los dos casos, x − 2 = 3 y x − 2 = −3. Pero con x = 5, |5 − 2| = 3, no −3: una barra nunca da un negativo.' },
        { id: 'quita', texto: '{−1}', error: 'AL22', siFuera: 'Bien despejar x − 2 = −3. Pero eso quita las barras: con x = −1, |−1 − 2| = |−3| = 3, no −3.' },
        { id: 'centro', texto: '{−5; 1}', error: 'NR6', siFuera: 'Bien buscar dos números a 3 de un centro. Pero |x − 2| mide desde el 2, no desde el −2; y además ninguna barra vale −3.' },
      ],
      dibujo: { datos: fig2([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'centro 2' }], 'Recta de −4 a 8 con el centro 2 marcado'), estado: {} },
      revelar: { datos: fig2([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'centro 2' },
        { tipo: 'distancia', a: -1, b: 2, color: null, fila: 1, rotulo: '3' }, { tipo: 'distancia', a: 2, b: 5, color: null, fila: 1, rotulo: '3' },
        { tipo: 'punto', x: -1, color: null, abierto: true, fila: 2, rotulo: '−1 ✗' }, { tipo: 'punto', x: 5, color: null, abierto: true, fila: 2, rotulo: '5 ✗' }],
      '−1 y 5 están a distancia 3 del 2, no a −3: ningún número cumple'), estado: {} },
      coincide: 'Coincide: la barra es una distancia, y una distancia nunca es −3.',
      noCoincide: 'Revisemos: −1 y 5 están a 3 del 2, y |5 − 2| = 3, no −3. Ningún número está a una distancia negativa.',
    },
    mira: {
      haz: ['Prueba el caso x − 2 = −3', 'Busca una distancia negativa', 'Pon 0 a la derecha', 'Pon barras en los dos lados'],
      datos: fig2([{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'centro 2' },
        { tipo: 'distancia', a: 2, b: 5, color: null, fila: 1, rotulo: '3', desde: 1 }, { tipo: 'punto', x: 5, color: null, abierto: true, fila: 2, rotulo: '5 ✗', desde: 1 },
        { tipo: 'distancia', a: -1, b: 2, color: null, fila: 1, rotulo: '3', desde: 2 }, { tipo: 'punto', x: -1, color: null, abierto: true, fila: 2, rotulo: '−1 ✗', desde: 2 }],
      '|x − 2| = −3: el 5 y el −1 están a distancia 3, no −3; no hay solución'),
      voz: '¿Siempre salen dos? Probemos los de los casos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El caso x − 2 = 3 da x = 5. Pero 5 está a 3 del 2, no a −3.', ecuacion: ['|5 − 2| = 3', SEP, '3 ≠ −3'] },
        { estado: { corte: 2 }, texto: 'El caso x − 2 = −3 da x = −1, que también está a 3 del 2.', ecuacion: ['|−1 − 2| = |−3| = 3', SEP, '3 ≠ −3'] },
        { estado: { corte: 2 }, texto: 'Ningún número está a una distancia negativa: la barra vale 0 o más.', ecuacion: [...absX(2), ' ≥ 0 > −3', SEP, 'S = ∅'] },
        { estado: { corte: 2, final: true }, texto: 'Con 0 a la derecha, solo cumple el centro: un solo número.', ecuacion: [...absX(2), ' = 0  ⇒  ', x, ' = 2'] },
        { estado: { corte: 2, final: true }, texto: 'Con dos barras, lo de adentro es igual o es el opuesto. Aquí el primer caso es falso; el segundo da el punto que está a la misma distancia del 0 y del 4.', ecuacion: ['|', x, ' − 4| = |', x, '|', SEP, x, ' − 4 = ', x, '  ⇒  −4 = 0 ✗', SEP, x, ' − 4 = −', x, '  ⇒  ', x, ' = 2'] },
      ],
    },
    regla: {
      texto: 'Si k es positivo, hay dos casos: lo de adentro vale k o vale −k. Si k es 0, lo de adentro vale 0. Si k es negativo, no hay solución. Si el otro lado tiene x, cada candidato se comprueba: ese lado no puede ser negativo. Con dos barras iguales, lo de adentro es igual o es el opuesto.',
      ecuacion: [...absX(2), ' = 3', SEP, x, ' − 2 = 3  o  ', x, ' − 2 = −3', SEP, x, ' = 5  o  ', x, ' = −1'],
      condicion: 'k es un número fijo: los dos casos se abren solo si k es positivo.',
      voz: 'Antes de abrir casos, mira el signo del otro lado.',
      dibujo: { pieza: 'recta', datos: recta(-4, 8, [{ tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'centro 2' },
        { tipo: 'distancia', a: -1, b: 2, color: 'i', fila: 1, rotulo: '3' }, { tipo: 'distancia', a: 2, b: 5, color: 'i', fila: 1, rotulo: '3' },
        { tipo: 'punto', x: -1, color: 'f', fila: 2, rotulo: '−1' }, { tipo: 'punto', x: 5, color: 'f', fila: 2, rotulo: '5' }],
      '|x − 2| = 3: a distancia 3 del 2 están −1 y 5', { filas: 2, enunciado: EN(['|', null], ['x', 'f'], [' − 2| = ', null], ['3', 'i']) }), estado: {} },
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'recta', voz: 'Mira el signo del otro lado antes de abrir los casos.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: inecuación con valor absoluto (la balanza que acepta un margen) ----------
  // Objeto: la balanza de la envasadora y su aviso «se acepta a menos de 10 g de 1000 g» (Lee). Cambia: el número que
  // se prueba en |x − 2| < 3 o ≤ 3. · Permanece: el centro 2 y el límite 3. · Progresa: cuáles cumplen y dónde está el
  // borde. · Se reserva: «> 3», los de afuera (la predicción, |x − 1| > 3). · Debe verse: «menos de 3 del centro» es un
  // tramo alrededor del centro; el borde entra solo con ≤.
  // Errores (los TAL-*, hipótesis de diseño): TAL-EXTERIOR toma el tramo de adentro cuando piden el de afuera, o al
  // revés · AL22 quita las barras y mira un solo lado (parcial) · TAL-FRONTERAS se queda solo con los bordes (la
  // investigación lo da por documentado en Altarawneh y Alkhateeb 2024; sin verificar: hipótesis) · NR6 centro con el
  // signo cambiado (hipótesis) · TAL-BORDE pone o quita un borde · TAL-NEGATIVO no mira el signo de k · TAL-SIN-DIVIDIR
  // cuenta sin dividir entre el número de x.
  // Un tramo de bordes fraccionarios (lo, hi) y el conjunto de afuera.
  const adentroI = (lo, hi, ig) => [{ a: lo, b: hi, ca: ig, cb: ig }];
  const afueraI = (lo, hi, ig) => [{ a: null, b: lo, cb: ig }, { a: hi, ca: ig, b: null }];
  function casoAdentro(r) {
    const c = r.ent(-5, 5), kk = r.ent(1, 6), rel = r.uno(['<', '≤']), ig = rel === '≤';
    if (c === 2 && kk === 3) return null;
    const lo = c - kk, hi = c + kk, bien = conjunto(adentroI(lo, hi, ig));
    const dib = sol => RF(lo - 2, hi + 2, [{ tipo: 'punto', x: c, color: 'o', fila: 0, rotulo: 'centro' },
      ...(sol ? [{ tipo: 'distancia', a: lo, b: c, color: 'i', fila: 1, rotulo: f(kk) }, { tipo: 'distancia', a: c, b: hi, color: 'i', fila: 1, rotulo: f(kk) }, ...solucionEn(adentroI(lo, hi, ig), 2, 'cumplen')] : [])],
    `Recta con el centro ${f(c)}${sol ? `; los x a menos de ${f(kk)} forman ${bien}` : ''}`, { filas: 2 });
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', ...absX(c), ` ${rel} ${f(kk)}?`],
      datos: [DD.distancia, DD.adentro, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'afuera', texto: conjunto(afueraI(lo, hi, !ig)), error: 'TAL-EXTERIOR', siFuera: `Bien hallar los bordes ${f(lo)} y ${f(hi)}. Pero afuera la distancia al ${f(c)} es mayor que ${f(kk)}; «${rel} ${f(kk)}» pide estar cerca.` },
        { id: 'quita', texto: conjunto([{ a: null, b: hi, cb: ig }]), error: 'AL22', siFuera: `Bien resolver ${lin(1, -c)} ${rel} ${f(kk)}. Pero eso mira un solo lado: con x = ${f(lo - 3)}, la distancia al ${f(c)} es ${f(kk + 3)}.` },
        { id: 'centro', texto: conjunto(adentroI(-c - kk, -c + kk, ig)), error: 'NR6', siFuera: `Bien tomar un tramo alrededor de un centro. Pero ${absTxt(c)} mide la distancia al ${f(c)}, no al ${f(-c)}.` },
        { id: 'borde', texto: conjunto(adentroI(lo, hi, !ig)), error: 'TAL-BORDE', siFuera: `Bien el tramo de ${f(lo)} a ${f(hi)}. Pero ${ig ? 'con ≤ los bordes entran: ahí la distancia es justo ' + f(kk) : 'con < los bordes no entran: ahí la distancia es justo ' + f(kk)}.` },
      ]),
      solucion: { texto: `Los x a ${ig ? 'lo más' : 'menos de'} ${f(kk)} del ${f(c)}: de ${f(lo)} a ${f(hi)}.`, ecuacion: [`${f(-kk)} ${rel} `, x, `${mas(-c)} ${rel} ${f(kk)}  ⇒  `, SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los ', x, ` que están a ${ig ? 'lo más a' : 'menos de'} ${f(kk)} del centro, escritos como intervalo.`] },
        { tipo: 'datos', texto: [`La barra ${absTxt(c)} es la distancia de x al centro `, CE(f(c)), '; el límite es ', K(f(kk)), '.'] },
        { tipo: 'regla', texto: `Estar a menos de ${f(kk)} del centro es estar en el tramo que va de ${f(kk)} a la izquierda a ${f(kk)} a la derecha.`, ecuacion: [`${f(-kk)} ${rel} `, x, `${mas(-c)} ${rel} ${f(kk)}`] },
        { tipo: 'cuentas', texto: c ? `Sumo ${f(c)} a los tres miembros.` : 'El centro es 0: el tramo ya está escrito.', ecuacion: [`${f(lo)} ${rel} `, x, ` ${rel} ${f(hi)}`], dibujo: dib(true) },
        { tipo: 'sentido', texto: `El centro ${f(c)} cumple: su distancia es 0. Un borde, como ${f(hi)}, está justo a ${f(kk)}: ${ig ? 'entra' : 'no entra'}.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      dibujo: dib(false),
      _v: { tipo: 'adentro', c, k: kk, rel },
    };
  }
  function casoAfuera(r) {
    const p = r.uno([1, 2, 3]), q = r.ent(-6, 6), kk = r.ent(1, 7), rel = r.uno(['>', '≥']), ig = rel === '≥';
    if (p === 1 && q === -1 && kk === 3) return null;
    const lo = Q(-kk - q, p), hi = Q(kk - q, p), L = lin(p, q);
    const bien = conjunto(afueraI(lo, hi, ig));
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { abs: adentroP(p, q) }, ` ${rel} ${f(kk)}?`],
      datos: [DD.afuera, DD.sumar, DD.dividir, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'adentro', texto: conjunto(adentroI(lo, hi, !ig)), error: 'TAL-EXTERIOR', siFuera: `Bien los bordes ${fr(lo)} y ${fr(hi)}. Pero entre ellos ${L} está cerca del 0; «${rel} ${f(kk)}» pide lejos, los dos tramos de afuera.` },
        { id: 'quita', texto: conjunto([{ a: hi, ca: ig, b: null }]), error: 'AL22', siFuera: `Bien resolver ${L} ${rel} ${f(kk)}. Pero falta el otro lado: ${L} ${ig ? '≤' : '<'} ${f(-kk)} también está lejos del 0.` },
        { id: 'fronteras', texto: llaves([lo, hi]), error: 'TAL-FRONTERAS', siFuera: `Bien hallar los bordes ${fr(lo)} y ${fr(hi)}. Pero una inecuación pide un tramo: ahí ${L} vale justo ${f(kk)} o ${f(-kk)}, y más allá también cumple.` },
        { id: 'borde', texto: conjunto(afueraI(lo, hi, !ig)), error: 'TAL-BORDE', siFuera: `Bien los dos tramos de afuera. Pero ${ig ? 'con ≥ los bordes entran' : 'con > los bordes no entran'}: ahí la barra vale justo ${f(kk)}.` },
      ]),
      solucion: { texto: `${L} ${ig ? '≤' : '<'} ${f(-kk)} o ${L} ${rel} ${f(kk)}; se despeja x en cada uno.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ` que hacen que ${L} quede a ${ig ? 'por lo menos' : 'más de'} ${f(kk)} del 0.`] },
        { tipo: 'datos', texto: ['Dentro de las barras está ', L, '; el límite es ', K(f(kk)), '.'] },
        { tipo: 'regla', texto: `Lejos del 0 hay dos tramos: ${L} tiene que quedar a la izquierda de ${f(-kk)} o a la derecha de ${f(kk)}.` },
        { tipo: 'cuentas', texto: p === 1 ? `Resto ${f(q)} en cada desigualdad.` : `Resto ${f(q)} y divido entre ${f(p)}, que es positivo.`, ecuacion: [`${L} ${ig ? '≤' : '<'} ${f(-kk)}  ⇒  `, x, ` ${ig ? '≤' : '<'} ${fr(lo)}`, SEP, `${L} ${rel} ${f(kk)}  ⇒  `, x, ` ${rel} ${fr(hi)}`] },
        { tipo: 'sentido', texto: `Con x entre ${fr(lo)} y ${fr(hi)}, ${L} queda entre ${f(-kk)} y ${f(kk)}: no cumple. Por eso la respuesta son los dos tramos de afuera.` },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'afuera', p, q, k: kk, rel },
    };
  }
  // Con k = 0 o negativo, la barra se compara directo: nunca es negativa.
  function casoKEspecial(r) {
    const p = r.uno([1, 2, 3]), q = r.ent(-6, 6), kk = r() < 0.5 ? 0 : -r.ent(1, 4), rel = r.uno(['<', '≤', '>', '≥']);
    const z = Q(-q, p), L = lin(p, q);
    let bien;
    if (kk < 0) bien = rel === '<' || rel === '≤' ? '∅' : 'ℝ';
    else bien = rel === '<' ? '∅' : rel === '≤' ? llaves([z]) : rel === '≥' ? 'ℝ' : conjunto([{ a: null, b: z }, { a: z, b: null }]);
    const ciego = kk < 0 ? (rel === '<' || rel === '≤' ? conjunto(adentroI(Q(kk - q, p), Q(-kk - q, p), rel === '≤')) : conjunto(afueraI(Q(kk - q, p), Q(-kk - q, p), rel === '≥'))) : null;
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    if (ciego) ops.push({ id: 'ciego', texto: ciego, error: 'TAL-NEGATIVO', siFuera: `Bien la forma de la regla. Pero sirve con un número positivo; con ${f(kk)}, la barra se compara directo: nunca es negativa.` });
    ops.push(
      { id: 'vacio', texto: bien === '∅' ? 'ℝ' : '∅', error: 'TAL-EXTERIOR', siFuera: `Bien comparar la barra con ${f(kk)}. Pero una barra vale 0 o más: ${bien === '∅' ? 'nunca queda por debajo' : 'eso ya cumple'}.` },
      { id: 'punto', texto: bien === llaves([z]) ? '∅' : llaves([z]), error: 'TAL-BORDE', siFuera: `Bien ver que ${L} vale 0 en x = ${fr(z)}. Pero ahí la barra vale 0, y 0 ${rel} ${f(kk)} es ${CUMPLE[rel](0, kk) ? 'cierto' : 'falso'}.` },
      { id: 'casi', texto: conjunto([{ a: null, b: z }, { a: z, b: null }]), error: 'TAL-BORDE', siFuera: `Bien ver que la barra vale 0 solo en x = ${fr(z)}. Pero con ${f(kk)} a la derecha, ese punto ${CUMPLE[rel](0, kk) ? 'también cumple' : 'tampoco cumple'}.` });
    const opciones = distintas(ops);
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { abs: adentroP(p, q) }, ` ${rel} ${f(kk)}?`],
      datos: [DD.nunca, DD.cero, DD.intervalo],
      opciones, _minimo: 3,
      solucion: { texto: `La barra vale 0 o más, y vale 0 solo en x = ${fr(z)}; se compara eso con ${f(kk)}.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los ', x, ` que cumplen la desigualdad.`] },
        { tipo: 'datos', texto: ['A la derecha hay ', K(f(kk)), `: ${kk === 0 ? 'cero' : 'un negativo'}. La regla de los dos tramos es para un número positivo.`] },
        { tipo: 'regla', texto: `Una barra es una distancia: vale 0 o más, y vale 0 solo si lo de adentro es 0. Se compara eso con ${f(kk)}.` },
        { tipo: 'cuentas', texto: `Lo de adentro vale 0 en x = ${fr(z)}. En los demás x la barra es positiva.`, ecuacion: [`${L} = 0  ⇒  `, x, ` = ${fr(z)}`] },
        { tipo: 'sentido', texto: `Con barra positiva, «positivo ${rel} ${f(kk)}» es ${CUMPLE[rel](1, kk) ? 'cierto' : 'falso'}; con barra 0, «0 ${rel} ${f(kk)}» es ${CUMPLE[rel](0, kk) ? 'cierto' : 'falso'}.` },
      ],
      respuesta: [SOL(bien)],
      _v: { tipo: 'kEspecial', p, q, k: kk, rel },
    };
  }
  // Nivel examen (San Marcos 2025-I): cuántos enteros cumplen |p x − q| ≤ k (o < k).
  function casoEnteros3(r) {
    const p = r.uno([2, 3]), q = r.ent(-7, 9), kk = r.ent(2, 9), rel = r.uno(['<', '≤']);
    const ent = (lo, hi, ig) => { let n = 0; for (let t = -100; t <= 100; t++) if (ig ? t >= lo - 1e-9 && t <= hi + 1e-9 : t > lo + 1e-9 && t < hi - 1e-9) n++; return n; };
    const lo = Q(q - kk, p), hi = Q(q + kk, p), n = ent(val(lo), val(hi), rel === '≤');
    const sinDiv = rel === '≤' ? 2 * kk + 1 : 2 * kk - 1, otro = ent(val(lo), val(hi), rel !== '≤');
    return {
      pregunta: ['¿Cuántos números enteros cumplen ', { abs: [f(p), x, mas(-q)] }, ` ${rel} ${f(kk)}?`],
      datos: [DD.adentro, DD.sumar, DD.dividir, DD.entero],
      opciones: distintas([
        { id: 'c', texto: f(n), correcta: true },
        { id: 'borde', texto: f(otro), error: 'TAL-BORDE', siFuera: `Bien el tramo de ${fr(lo)} a ${fr(hi)}. Pero ${rel === '≤' ? 'con ≤ los bordes entran' : 'con < los bordes no entran'}; contando al revés salen ${f(otro)}.` },
        { id: 'sin-dividir', texto: f(sinDiv), error: 'TAL-SIN-DIVIDIR', siFuera: `Bien el tramo para ${f(p)}x: de ${f(q - kk)} a ${f(q + kk)}. Pero falta dividir entre ${f(p)}; sin dividir salen ${f(sinDiv)}.` },
        { id: 'infinitos', texto: 'Infinitos', error: 'TAL-EXTERIOR', siFuera: `Bien los bordes. Pero «${rel} ${f(kk)}» pide estar cerca: un tramo con fin, no los de afuera, que tienen infinitos enteros.` },
      ]),
      solucion: { texto: `${f(-kk)} ${rel} ${lin(p, -q)} ${rel} ${f(kk)} da ${fr(lo)} ${rel} x ${rel} ${fr(hi)}.`, ecuacion: [X(f(n)), n === 1 ? ' entero' : ' enteros'] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos enteros cumplen la desigualdad: primero el tramo, después contar.' },
        { tipo: 'datos', texto: ['Dentro de la barra hay ', f(p), 'x; el límite es ', K(f(kk)), '.'] },
        { tipo: 'regla', texto: 'Cerca del 0: lo de adentro queda entre el límite negativo y el positivo. Lo que se suma o se divide, se hace en los tres miembros.' },
        { tipo: 'cuentas', texto: q ? `Sumo ${f(q)} y divido entre ${f(p)}, positivo.` : `Divido entre ${f(p)}, positivo.`, ecuacion: [`${f(q - kk)} ${rel} ${f(p)}`, x, ` ${rel} ${f(q + kk)}`, SEP, `${fr(lo)} ${rel} `, x, ` ${rel} ${fr(hi)}`] },
        { tipo: 'cuentas', texto: `Cuento los enteros del tramo, ${rel === '≤' ? 'con' : 'sin'} los bordes.`, ecuacion: [X(f(n)), n === 1 ? ' entero' : ' enteros'] },
      ],
      respuesta: [X(f(n)), n === 1 ? ' entero' : ' enteros'],
      _v: { tipo: 'enteros3', p, q, k: kk, rel },
    };
  }
  const TIPOS3 = [casoAdentro, casoAfuera, casoKEspecial, casoEnteros3];

  // Ejemplos de la idea 3. Cuentas rehechas aparte (scratchpad e12/algebra/cuentas-ejemplos.js). Letras de nivel 3: B, D,
  // A, E, C.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'A menos de 4 del cero',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, '| < 4?'], datos: [DD.adentro, DD.intervalo],
      solucion: [{ texto: 'Los x a menos de 4 del 0 van de −4 a 4, sin los bordes.', ecuacion: ['−4 < ', x, ' < 4'] }],
      respuesta: ['S = ', SOL('⟨−4; 4⟩')] },
    { nivel: 1, titulo: 'A lo más 2 del tres',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' − 3| ≤ 2?'], datos: [DD.adentro, DD.intervalo],
      solucion: [{ texto: 'Se suma 3 a los tres miembros de −2 ≤ x − 3 ≤ 2.', ecuacion: ['1 ≤ ', x, ' ≤ 5'] }],
      respuesta: ['S = ', SOL('[1; 5]')] },
    { nivel: 1, titulo: 'Por lo menos 5 del cero',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, '| ≥ 5?'], datos: [DD.afuera, DD.intervalo],
      solucion: [{ texto: 'Lejos del 0, a los dos lados, con los bordes.', ecuacion: [x, ' ≤ −5  o  ', x, ' ≥ 5'] }],
      respuesta: ['S = ', SOL('⟨−∞; −5] ∪ [5; +∞⟩')] },
    { nivel: 1, titulo: 'Más de 1 del menos dos',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' + 2| > 1?'], datos: [DD.afuera, DD.sumar, DD.intervalo],
      solucion: [{ texto: 'x + 2 < −1 o x + 2 > 1; se resta 2 en cada una.', ecuacion: [x, ' < −3  o  ', x, ' > −1'] }],
      respuesta: ['S = ', SOL('⟨−∞; −3⟩ ∪ ⟨−1; +∞⟩')] },
    { nivel: 1, titulo: 'La bolsa de azúcar',
      enunciado: ['Una envasadora acepta una bolsa de azúcar si su peso se aparta menos de 10 g de 1000 g. ¿Qué pesos acepta?'],
      datos: ['x: el peso de la bolsa, en gramos', 'Se aparta |x − 1000| de 1000 g', DD.adentro],
      figura: OBJ('balanza', { lectura: '1004 g', aviso: 'Se acepta a menos de 10 g de 1000 g' }),
      solucion: [{ texto: 'Se pide |x − 1000| < 10.', ecuacion: ['−10 < ', x, ' − 1000 < 10'] }, { texto: 'Se suma 1000 a los tres miembros.', ecuacion: ['990 < ', x, ' < 1010'] }],
      respuesta: [SOL('Más de 990 g y menos de 1010 g'), '.'] },
    { nivel: 2, titulo: 'Con un número delante',
      enunciado: ['¿Qué valores de ', x, ' cumplen |2', x, ' − 1| < 7?'], datos: [DD.adentro, DD.sumar, DD.dividir, DD.intervalo],
      solucion: [{ texto: 'Se escribe la desigualdad doble y se suma 1 a los tres miembros.', ecuacion: ['−7 < 2', x, ' − 1 < 7', SEP, '−6 < 2', x, ' < 8'] }, { texto: 'Se divide entre 2.', ecuacion: ['−3 < ', x, ' < 4'] }],
      respuesta: ['S = ', SOL('⟨−3; 4⟩')] },
    { nivel: 2, titulo: 'La x restando',
      enunciado: ['¿Qué valores de ', x, ' cumplen |3 − ', x, '| ≥ 4?'], datos: [DD.afuera, DD.sumar, DD.dividir, DD.intervalo],
      solucion: [{ texto: 'Primer tramo: 3 − x ≤ −4. Se resta 3 y se divide entre −1, invirtiendo.', ecuacion: ['−', x, ' ≤ −7  ⇒  ', x, ' ≥ 7'] },
        { texto: 'Segundo tramo: 3 − x ≥ 4.', ecuacion: ['−', x, ' ≥ 1  ⇒  ', x, ' ≤ −1'] }],
      respuesta: ['S = ', SOL('⟨−∞; −1] ∪ [7; +∞⟩')] },
    { nivel: 2, titulo: 'Menor o igual que cero',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' − 4| ≤ 0?'], datos: [DD.nunca, DD.cero],
      solucion: [{ texto: 'La barra no baja de 0, así que solo puede valer 0: lo de adentro es 0.', ecuacion: [x, ' − 4 = 0  ⇒  ', x, ' = 4'] }],
      respuesta: ['S = ', SOL('{4}')] },
    { nivel: 2, titulo: 'Mayor que un negativo',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' + 5| > −2?'], datos: [DD.nunca],
      solucion: [{ texto: 'La barra vale 0 o más, y eso ya es mayor que −2, para cualquier x.', ecuacion: ['|', x, ' + 5| ≥ 0 > −2'] }],
      respuesta: ['S = ', SOL('ℝ')] },
    { nivel: 2, titulo: 'Las vacunas en la refrigeradora',
      enunciado: ['Las vacunas se guardan en una refrigeradora cuya temperatura no se aparta más de 3 °C de 5 °C, ni para arriba ni para abajo. ¿Entre qué temperaturas debe estar?'],
      datos: ['T: la temperatura, en °C', 'Se aparta |T − 5| de 5 °C', DD.adentro],
      solucion: [{ texto: 'Se pide |T − 5| ≤ 3, con los bordes.', ecuacion: ['−3 ≤ T − 5 ≤ 3'] }, { texto: 'Se suma 5 a los tres miembros.', ecuacion: ['2 ≤ T ≤ 8'] }],
      respuesta: [SOL('Entre 2 °C y 8 °C'), ', con los bordes.'],
      fuente: 'Cadena de frío de 2 °C a 8 °C: OMS y Minsa, normas de inmunizaciones.' },
    { nivel: 3, titulo: 'Contar los enteros',
      enunciado: ['¿Cuántos números enteros cumplen |2', x, ' − 5| < 7?'],
      alternativas: ['8', '6', '13', 'Infinitos', '7'],
      datos: [DD.adentro, DD.sumar, DD.dividir, DD.entero],
      solucion: [
        { texto: 'Se suma 5 a los tres miembros y se divide entre 2.', ecuacion: ['−2 < 2', x, ' < 12', SEP, '−1 < ', x, ' < 6'] },
        { texto: 'Sin los bordes: 0, 1, 2, 3, 4 y 5.' },
        { texto: ['La ', letra('A'), ' cuenta los dos bordes, −1 y 6. La ', letra('C'), ' no divide entre 2: cuenta de −1 a 11.'] },
        { texto: ['La ', letra('D'), ' toma los tramos de afuera. La ', letra('E'), ' cuenta uno de los bordes.'] },
      ],
      respuesta: [letra('B'), ', ', X('6'), ' enteros'] },
    { nivel: 3, titulo: 'Una cuadrática en la barra',
      enunciado: ['¿Qué valores de ', x, ' cumplen |', x, ' − 2|² − 3|', x, ' − 2| − 4 < 0?'],
      alternativas: ['⟨−1; 4⟩', '⟨−∞; −2⟩ ∪ ⟨6; +∞⟩', '⟨1; 6⟩', '⟨−2; 6⟩', '⟨−4; 4⟩'],
      datos: ['(t − 4)(t + 1) = t² − 3t − 4', 'Un producto de dos factores es negativo si tienen signos distintos', DD.adentro],
      solucion: [
        { texto: 'Con t = |x − 2|, queda (t − 4)(t + 1) < 0: t está entre −1 y 4.', ecuacion: ['−1 < |', x, ' − 2| < 4'] },
        { texto: 'La barra ya es mayor que −1; queda |x − 2| < 4.', ecuacion: ['−4 < ', x, ' − 2 < 4  ⇒  −2 < ', x, ' < 6'] },
        { texto: ['La ', letra('A'), ' se queda en t. La ', letra('B'), ' toma lo de afuera. La ', letra('C'), ' usa −1 < x − 2 < 4, sin la barra.'] },
        { texto: ['La ', letra('E'), ' olvida el 2: resuelve |x| < 4.'] },
      ],
      respuesta: [letra('D'), ', ', SOL('⟨−2; 6⟩')] },
    { nivel: 3, titulo: 'Una barra dentro de otra',
      enunciado: ['¿Qué valores de ', x, ' cumplen ||', x, ' − 1| − 2| < 1?'],
      alternativas: ['⟨−2; 0⟩ ∪ ⟨2; 4⟩', '⟨−2; 4⟩', '⟨2; 4⟩', '⟨0; 2⟩', '⟨−∞; −2⟩ ∪ ⟨4; +∞⟩'],
      datos: [DD.adentro, DD.afuera, DD.sumar, DD.intervalo],
      solucion: [
        { texto: 'Con la barra de afuera: −1 < |x − 1| − 2 < 1. Se suma 2.', ecuacion: ['1 < |', x, ' − 1| < 3'] },
        { texto: '|x − 1| < 3 da −2 < x < 4; |x − 1| > 1 da x < 0 o x > 2. Se cumplen las dos a la vez.', ecuacion: ['−2 < ', x, ' < 0  o  2 < ', x, ' < 4'] },
        { texto: ['La ', letra('B'), ' olvida |x − 1| > 1. La ', letra('C'), ' quita la barra de adentro: 1 < x − 1 < 3.'] },
        { texto: ['La ', letra('D'), ' toma |x − 1| < 1 en vez de > 1. La ', letra('E'), ' toma lo de afuera de |x − 1| < 3.'] },
      ],
      respuesta: [letra('A'), ', ', SOL('⟨−2; 0⟩ ∪ ⟨2; 4⟩')] },
    { nivel: 3, titulo: 'La varilla que no pasa',
      enunciado: ['Un taller corta varillas de 80 cm y acepta las que se apartan a lo más 0,5 cm de esa medida. ¿Cuál no se acepta?'],
      alternativas: ['80,5 cm', '79,6 cm', '80,2 cm', '79,5 cm', '80,6 cm'],
      datos: ['L: el largo de la varilla, en cm', 'Se acepta si |L − 80| ≤ 0,5'],
      solucion: [
        { texto: 'Se calcula cuánto se aparta cada una de 80 cm.', ecuacion: ['|80,6 − 80| = 0,6', SEP, '0,6 > 0,5'] },
        { texto: ['La ', letra('A'), ' y la ', letra('D'), ' se apartan justo 0,5 cm: con «a lo más», entran.'] },
        { texto: ['La ', letra('B'), ' se aparta 0,4 cm y la ', letra('C'), ', 0,2 cm: las dos se aceptan.'] },
      ],
      respuesta: [letra('E'), ', ', X('80,6 cm')] },
    { nivel: 3, titulo: 'La suma de los enteros',
      enunciado: ['¿Cuánto suman los números enteros que cumplen |', x, ' − 4| ≤ 2?'],
      alternativas: ['8', '12', '20', '14', '4'],
      datos: [DD.adentro, DD.entero],
      solucion: [
        { texto: 'Se suma 4 a los tres miembros de −2 ≤ x − 4 ≤ 2.', ecuacion: ['2 ≤ ', x, ' ≤ 6'] },
        { texto: 'Los enteros son 2, 3, 4, 5 y 6.', ecuacion: ['2 + 3 + 4 + 5 + 6 = 20'] },
        { texto: ['La ', letra('A'), ' suma solo los bordes. La ', letra('B'), ' deja fuera los bordes.'] },
        { texto: ['La ', letra('D'), ' deja fuera el 6. La ', letra('E'), ' da solo el centro.'] },
      ],
      respuesta: [letra('C'), ', ', X('20')] },
  ];

  // «En el mundo» de la idea 3 (docs/teoria.md, 4k). Buscado en la web el 3 dic: la NTCSE (D. S. 020-97-EM) fija una
  // tolerancia de ±5 % de la tensión nominal en baja tensión urbana, y la energía es de mala calidad si sale de ese rango
  // por más del 5 % del periodo de medición; la NTCSER (R. D. 016-2008-EM/DGE) da ±7,5 % en zonas rurales (presentación de
  // Osinergmin; el PDF de la norma no se pudo abrir desde la sesión: lo revisa el auditor). 5 % de 220 = 11 → 209 a 231.
  // La pregunta es propia: 7,5 % de 220 = 16,5; |205 − 220| = 15 ≤ 16,5.
  // Auditoría (3 dic): el ±7,5 % para redes secundarias urbano-rurales y rurales está en la misma NTCSE, numeral 5.1.2
  // (texto de Osinergmin y del SPIJ, vistos por el buscador; los PDF no se pudieron abrir desde la sesión): la fuente cita
  // la NTCSE con su numeral y ya no la NTCSER. La medición de tensión dura por lo menos siete días (no «un mes»).
  const MUNDO_3 = {
    hecho: 'La tensión de tu casa tiene un margen permitido',
    parrafos: [
      'En el Perú, la electricidad llega a las casas con una tensión nominal de 220 voltios. La norma de calidad del servicio eléctrico no exige 220 exactos: en las ciudades acepta que la tensión se aparte hasta un 5 % de ese valor, hacia arriba o hacia abajo.',
      ['El 5 % de 220 es 11, así que la tensión, medida en voltios, tiene que cumplir esto:',
        { linea: ['|tensión − 220| ≤ 11'] },
        { linea: ['209 ≤ tensión ≤ 231'] },
        'Si, en una medición de por lo menos una semana, la tensión se sale de ese tramo por más del 5 % del tiempo, la empresa eléctrica tiene que compensar a sus clientes.'],
    ],
    pregunta: {
      texto: 'En las zonas rurales, la norma acepta apartarse hasta 16,5 voltios de 220. ¿Cumple una casa rural donde se miden 205 voltios?',
      opciones: [
        { id: 'c', texto: 'Sí: está a 15 voltios de 220', correcta: true },
        { id: 'ciudad', texto: 'No: 205 es menor que 209', error: 'TAL-OTRO-LIMITE', siFuera: 'Bien comparar con un tramo. Pero 209 es el borde de la ciudad, con un margen de 11; en el campo el margen es 16,5, y 205 está a 15.' },
        { id: 'signo', texto: 'No: 205 − 220 es negativo', error: 'TAL-DIST-NEGATIVA', siFuera: 'Bien restar. Pero el margen vale hacia abajo y hacia arriba: lo que cuenta es la distancia, |205 − 220| = 15, que es menor que 16,5.' },
      ],
      porque: '|205 − 220| = 15, y 15 ≤ 16,5: la tensión está dentro del margen rural, que va de 203,5 a 236,5 voltios.',
    },
    fuente: 'NTCSE, D. S. N.° 020-97-EM, numeral 5.1.2: hasta ±5 % de la tensión nominal; ±7,5 % en redes secundarias urbano-rurales y rurales.',
    voz: 'Esto pasa de verdad: un margen es una distancia.',
  };

  const PRED3 = EN(['|', null], ['x', 'f'], [' − 1| > 3', null]);
  const cumple3 = v => CUMPLE[v.rel](Math.abs(v.x - 2), 3);
  // El juego: el centro 2 y el número que se prueba; la cota en tinta mide su distancia al centro.
  const juego3 = v => {
    const d = Math.abs(v.x - 2);
    return recta(-3, 7, [
      { tipo: 'punto', x: 2, color: 'o', fila: 0, rotulo: 'centro' },
      ...(d ? [{ tipo: 'distancia', a: Math.min(2, v.x), b: Math.max(2, v.x), color: null, fila: 1, rotulo: f(d) }] : []),
      { tipo: 'punto', x: v.x, color: cumple3(v) ? 'f' : null, fila: 2, rotulo: cumple3(v) ? 'cumple' : 'no cumple' },
    ], `Recta de −3 a 7 con el centro 2 y el número ${f(v.x)}, a ${f(d)} del centro: ${cumple3(v) ? 'cumple' : 'no cumple'}`, { filas: 2 });
  };
  const fig3 = (els, alt, o) => recta(-6, 8, els, alt, Object.assign({ filas: 2, enunciado: PRED3 }, o));
  const inecAbs = {
    id: 'inecuacion-absoluto',
    titulo: 'Inecuación con valor absoluto',
    pregunta: '¿Qué números quedan cerca de otro, y cuáles quedan lejos?',
    temas: ['Ecuaciones e inecuaciones con valor absoluto'],
    pieza: 'recta',
    aprendizaje: 'Con k > 0, |u| < k es el tramo −k < u < k, y |u| > k son los dos tramos de afuera; los bordes entran con ≤ o ≥.',
    actividad: 'Probar números y ver cuáles quedan a menos de 3 del centro.',
    // Lee: la tolerancia como distancia y cómo se escribe «cerca» y «lejos»; no dice cómo se resuelve «lejos» (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La balanza de la envasadora', texto: 'Una envasadora llena bolsas de 1 kg de azúcar. En este pedido, una bolsa se acepta si su peso se aparta menos de 10 g de 1000 g, para arriba o para abajo: esa es su tolerancia.',
          pieza: 'alg-absoluto', dibujo: { datos: { objeto: 'balanza', lectura: '1004 g', aviso: 'Se acepta a menos de 10 g de 1000 g' }, estado: {} } },
        { titulo: 'Cerca y lejos', texto: 'Cuánto se aparta x del 2 es la desviación |x − 2|. «A menos de 3 del 2» y «a más de 3 del 2» se escriben así:',
          ecuacion: absX(2).concat([' < 3', SEP]).concat(absX(2)).concat([' > 3']) },
        { titulo: 'Qué mirar al jugar', texto: 'Prueba números en lugar de x. Mira cuáles cumplen y busca el borde entre los que cumplen y los que no, a cada lado del centro.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Probamos números en |x − 2| ≤ 3 o < 3. El que cumple se pinta en violeta; el que no, queda sin color.',
      mision: {
        texto: 'Halla el mayor número que cumple |x − 2| ≤ 3.',
        logrado: v => v.rel === '≤' && v.x === 5,
        bien: 'Listo: |5 − 2| = 3, y 3 ≤ 3. Más allá de 5 ya no cumple.',
      },
      voz: 'Prueba también con < y mira qué pasa en el borde.',
      leyenda: [{ s: x, t: 'el número que se prueba' }, { s: '|x − 2|', t: 'la desviación de x respecto del 2' }, { s: '≤', t: 'menor o igual que' }],
      controles: [
        { id: 'x', etiqueta: 'Prueba con x =', color: 'c-f', min: -3, max: 7, paso: 0.5, inicio: 6, decimales: 1 },
        { id: 'rel', etiqueta: 'Signo', opciones: [{ valor: '≤', texto: '≤ 3' }, { valor: '<', texto: '< 3' }], inicio: '≤' },
      ],
      dibujo: v => ({ datos: juego3(v), estado: {} }),
      lectura: v => {
        const d = Math.abs(v.x - 2), cuenta = `|${f(v.x)} − 2| = ${f(d)}`;
        if (d < 3) return [cuenta, ', menor que 3: cumple'];
        if (d > 3) return [cuenta, ', mayor que 3: no cumple'];
        return [cuenta, v.rel === '≤' ? ', y 3 ≤ 3: cumple' : ', y 3 no es menor que 3'];
      },
      minimo: 3,
      arrastres: [{ id: 'prueba', etiqueta: 'el número que se prueba', color: 'c-f', donde: v => bajoRecta(juego3(v), v.x), mover: (pt, v) => ({ x: deRecta(juego3(v), pt.x) }) }],
    },
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', ...absX(1), ' > 3?'],
      datos: ['|x − 1| es la distancia de x al 1'],
      voz: 'Ahora el signo es «mayor que». Piensa dónde quedan esos números.',
      opciones: [
        { id: 'c', texto: '⟨−∞; −2⟩ ∪ ⟨4; +∞⟩', correcta: true },
        { id: 'adentro', texto: '⟨−2; 4⟩', error: 'TAL-EXTERIOR', siFuera: 'Bien hallar los bordes, −2 y 4. Pero entre ellos la distancia al 1 es menor que 3: con x = 1, |1 − 1| = 0.' },
        { id: 'quita', texto: '⟨4; +∞⟩', error: 'AL22', siFuera: 'Bien resolver x − 1 > 3. Pero eso mira un solo lado: con x = −5, |−5 − 1| = 6, que también es mayor que 3.' },
        { id: 'fronteras', texto: '{−2; 4}', error: 'TAL-FRONTERAS', siFuera: 'Bien hallar los números a distancia justo 3. Pero ahí la distancia es 3, y 3 > 3 es falso; cumplen los que están más lejos.' },
      ],
      dibujo: { datos: fig3([{ tipo: 'punto', x: 1, color: 'o', fila: 0, rotulo: 'centro 1' }], 'Recta de −6 a 8 con el centro 1 marcado'), estado: {} },
      revelar: { datos: fig3([{ tipo: 'punto', x: 1, color: 'o', fila: 0, rotulo: 'centro 1' },
        { tipo: 'distancia', a: -2, b: 1, color: 'i', fila: 1, rotulo: '3' }, { tipo: 'distancia', a: 1, b: 4, color: 'i', fila: 1, rotulo: '3' },
        { tipo: 'intervalo', a: null, b: -2, cb: false, color: 'f', fila: 2, rotulo: 'x < −2' }, { tipo: 'intervalo', a: 4, b: null, ca: false, color: 'f', fila: 2, rotulo: 'x > 4' }],
      'Los x a más de 3 del 1: menores que −2 y mayores que 4'), estado: {} },
      coincide: 'Coincide: los números a más de 3 del 1 están a los dos lados, afuera de −2 y de 4.',
      noCoincide: 'Revisemos: con x = 6 la distancia al 1 es 5, y con x = −4 también es 5; con x = 0 es 1. Cumplen los de afuera, a los dos lados.',
    },
    mira: {
      haz: ['Prueba x = −4 y x = 0', 'Marca los bordes', 'Quédate con los de afuera'],
      datos: fig3([{ tipo: 'punto', x: 1, color: 'o', fila: 0, rotulo: 'centro 1' },
        { tipo: 'punto', x: 6, color: 'f', fila: 1, rotulo: '6 cumple', desde: 1 }, { tipo: 'punto', x: -4, color: 'f', fila: 1, rotulo: '−4 cumple', desde: 2 },
        { tipo: 'punto', x: 0, color: null, fila: 1, rotulo: '0 no', desde: 2 },
        { tipo: 'intervalo', a: null, b: -2, cb: false, color: 'f', fila: 2, rotulo: 'x < −2', desde: 3 }, { tipo: 'intervalo', a: 4, b: null, ca: false, color: 'f', fila: 2, rotulo: 'x > 4', desde: 3 }],
      '|x − 1| > 3: cumplen 6 y −4, no el 0; la solución son los dos tramos de afuera'),
      voz: 'Probemos números a los dos lados del centro.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Prueba con x = 6: está a 5 del 1, más que 3. Cumple.', ecuacion: ['|6 − 1| = 5', SEP, '5 > 3'] },
        { estado: { corte: 2 }, texto: 'Con x = −4 también: está a 5 del 1, del otro lado. Con x = 0, a 1: no cumple.', ecuacion: ['|−4 − 1| = 5', SEP, '|0 − 1| = 1'] },
        { estado: { corte: 3 }, texto: 'Los bordes están a 3 del 1: −2 y 4. Ahí la distancia es justo 3, y 3 > 3 es falso: no entran.', ecuacion: ['1 − 3 = −2', SEP, '1 + 3 = 4'] },
        { estado: { corte: 3, final: true }, texto: 'Cumplen los de afuera, a los dos lados: dos tramos, juntos con ∪.', ecuacion: [x, ' < −2  o  ', x, ' > 4'] },
      ],
    },
    regla: {
      texto: 'Con k positivo, |u| < k pide u cerca del 0: entre −k y k, un solo tramo. Y |u| > k pide u lejos: menor que −k o mayor que k, dos tramos que se juntan con ∪. Con ≤ o ≥, los bordes entran. Si k es 0 o negativo, se compara directo: una barra nunca es negativa.',
      ecuacion: [...absX(1), ' > 3', SEP, x, ' − 1 < −3  o  ', x, ' − 1 > 3', SEP, x, ' < −2  o  ', x, ' > 4'],
      condicion: 'k es positivo, para usar los tramos.',
      voz: 'Cerca es un tramo; lejos son dos.',
      dibujo: { pieza: 'recta', datos: fig3([{ tipo: 'punto', x: 1, color: 'o', fila: 0, rotulo: 'centro 1' },
        { tipo: 'distancia', a: -2, b: 1, color: 'i', fila: 1, rotulo: '3' }, { tipo: 'distancia', a: 1, b: 4, color: 'i', fila: 1, rotulo: '3' },
        { tipo: 'intervalo', a: null, b: -2, cb: false, color: 'f', fila: 2, rotulo: 'x < −2' }, { tipo: 'intervalo', a: 4, b: null, ca: false, color: 'f', fila: 2, rotulo: 'x > 4' }],
      '|x − 1| > 3: los x menores que −2 o mayores que 4', { enunciado: EN(['|', null], ['x', 'f'], [' − 1| > ', null], ['3', 'i']) }), estado: {} },
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'recta', voz: 'Primero decide: ¿cerca o lejos del centro?', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: ecuación con radicales (la loseta) ----------
  // Objeto: la loseta de 2025 cm² y su lado de 45 cm (Lee). Cambia: el número que se prueba en √(x + 7) = x + 1. ·
  // Permanece: la curva y = √(x + 7) (naranja) y la recta y = x + 1 (turquesa). · Progresa: los dos lados, que solo valen
  // lo mismo en x = 2. · Se reserva: elevar al cuadrado y el candidato que trae de más (la predicción, √(x + 6) = x). ·
  // Debe verse: un candidato se comprueba en la ecuación de partida.
  // Errores (los TAL-*, hipótesis de diseño): TAL-EXTRANA acepta todos los candidatos de la ecuación elevada (la
  // investigación lo da por documentado en SciMathMN, guía docente; sin verificar: hipótesis) · TAL-DESCARTA descarta uno
  // que sí cumple · TAL-SIN-CUADRAR despeja sin elevar · AL16 pasa un término sin cambiarle el signo · TAL-DOBLE eleva
  // multiplicando por 2 · TAL-NO-ELEVA olvida elevar la segunda vez · TAL-SIGNO cambia el signo del doble producto.
  // Una curva y = √(x + K), una recta y = x + m (o y = m) y, si se pide, la rama −√(x + K) punteada.
  function ejesRaiz(o) {
    const { K, x0, x1, y0, y1 } = o;
    // La raíz empieza justo en (−K, 0): la muestra de la grilla no siempre cae ahí (lector en frío, 3 dic).
    const desde0 = l => { const k = l.findIndex(Boolean); if (k >= 0 && -K >= x0 && l[k][0] > -K + 1e-9) l.splice(k, 0, [-K, 0]); return l; };
    const curvas = [{ puntos: desde0(muestra(u => Math.sqrt(u + K), x0, x1, y0, y1)), color: 'o', rotulo: o.rotRaiz, en: o.enRaiz }];
    if (o.m !== undefined) curvas.push({ puntos: muestra(u => (o.horizontal ? o.m : u + o.m), x0, x1, y0, y1), color: 'i', rotulo: o.rotRecta, en: o.enRecta, discontinua: !!o.horizontal });
    if (o.fantasma) curvas.push({ puntos: desde0(muestra(u => -Math.sqrt(u + K), x0, x1, y0, y1)), color: null, discontinua: true, rotulo: o.fantasma, en: o.enFantasma, desde: o.fantasmaDesde });
    if (o.tramo) curvas.push({ puntos: o.tramo, color: 'f', desde: o.tramoDesde });
    curvas.push(...(o.rotulos || []));
    return Object.assign(plano2(x0, x1, y0, y1, o.cadaX), { curvas, puntos: o.puntos || [], alt: o.alt });
  }
  // √(x + K) = x + m: al elevar, x² + (2m − 1)x + m² − K = 0. Sus raíces enteras (o null si no son enteras).
  function candidatos(K, m) {
    const b = 2 * m - 1, c = m * m - K, D = b * b - 4 * c;
    if (D < 0) return [];
    const s = Math.round(Math.sqrt(D));
    if (s * s !== D || (-b + s) % 2) return null;
    return [...new Set([(-b - s) / 2, (-b + s) / 2])].sort((u, w) => u - w);
  }
  const cumpleRaiz = (K, m) => z => z + K >= 0 && z + m >= 0 && Math.abs(Math.sqrt(z + K) - (z + m)) < 1e-9;
  const setTxt = l => (l.length ? `{${l.map(f).join('; ')}}` : '∅');
  const raizX = K => ({ raiz: [x, mas(K)] });
  function casoRaizConst(r) {
    const p = r.uno([1, 1, 2, 3]), q = r.ent(-6, 6), kk = (r.variante !== undefined ? r.variante === 4 : r() < 0.2) ? -r.ent(1, 3) : r.ent(0, 6);
    const kk2 = kk * kk, sol = kk >= 0 ? [Q(kk2 - q, p)] : [], bien = llaves(sol), L = lin(p, q);
    const ops = [{ id: 'c', texto: bien, correcta: true },
      { id: 'sin', texto: llaves([Q(kk - q, p)]), error: 'TAL-SIN-CUADRAR', siFuera: `Bien despejar x. Pero falta elevar al cuadrado: lo de adentro, ${L}, tiene que dar ${f(kk)}², no ${f(kk)}.` },
      { id: 'transpone', texto: llaves([Q(kk2 + q, p)]), error: 'AL16', siFuera: `Bien elevar: ${L} = ${f(kk2)}. Pero el ${f(q)} cambia de signo al pasar al otro lado.` }];
    if (kk < 0) ops.push({ id: 'extrana', texto: llaves([Q(kk2 - q, p)]), error: 'TAL-EXTRANA', siFuera: `Bien elevar al cuadrado: da ${L} = ${f(kk2)}. Pero una raíz nunca es negativa: con ese x la raíz vale ${f(-kk)}, no ${f(kk)}.` });
    else ops.push({ id: 'doble', texto: llaves([Q(2 * kk - q, p)]), error: 'TAL-DOBLE', siFuera: `Bien querer elevar. Pero ${f(kk)}² es ${f(kk)} por ${f(kk)}, no ${f(kk)} por 2.` },
      { id: 'vacio', texto: '∅', error: 'TAL-DESCARTA', siFuera: `Bien comprobar. Pero con x = ${fr(sol[0])}, la raíz da √${f(kk2)} = ${f(kk)}: cumple.` });
    return {
      pregunta: ['Resuelve ', { raiz: adentroP(p, q) }, ` = ${f(kk)}.`],
      datos: [DD.elevar, DD.sumar, DD.raiz],
      opciones: distintas(ops), _minimo: 3,
      solucion: { texto: kk >= 0 ? `Se eleva al cuadrado: ${L} = ${f(kk2)}, y se despeja x.` : `Una raíz nunca es negativa: no hay solución.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ' que cumplen la ecuación, como conjunto.'] },
        { tipo: 'datos', texto: [`Dentro de la raíz está ${L}; al otro lado, `, OL(f(kk)), `: ${kk > 0 ? 'positivo' : kk === 0 ? 'cero' : 'negativo'}.`] },
        { tipo: 'regla', texto: 'Una raíz cuadrada no es negativa. Si el otro lado es 0 o más, se eleva al cuadrado y se despeja; si es negativo, no hay solución.' },
        kk >= 0 ? { tipo: 'cuentas', texto: 'Elevo al cuadrado los dos lados y despejo.', ecuacion: [`${L} = ${f(kk2)}  ⇒  `, x, ` = ${fr(sol[0])}`] }
          : { tipo: 'cuentas', texto: `La raíz vale 0 o más, y ${f(kk)} es menor que 0: ningún x cumple.`, ecuacion: [{ raiz: adentroP(p, q) }, ` ≥ 0 > ${f(kk)}`] },
        { tipo: 'sentido', texto: kk >= 0 ? `Compruebo: con x = ${fr(sol[0])}, lo de adentro da ${f(kk2)}, y √${f(kk2)} = ${f(kk)}.` : 'Elevar daría un candidato, pero con él la raíz sale positiva: no sirve.' },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'raizConst', p, q, k: kk },
    };
  }
  // √(x + K) = x + m, con candidatos enteros; quiere: 0 y 2, uno es extraño; 1, los dos sirven o ninguno.
  function casoExtrana(r, aislar) {
    const m = r.ent(-3, 3), r1 = r.ent(-5, 6), r2 = 1 - 2 * m - r1, K = m * m - r1 * r2;
    if (r1 === r2 || K < -6 || K > 12 || (K === 6 && m === 0) || (K === 7 && m === 1) || (aislar && m === 0)) return null;
    const ok = cumpleRaiz(K, m), cand = [r1, r2].sort((u, w) => u - w), sol = cand.filter(ok);
    const quiere = r.uno([0, 0, 1]);
    if ((quiere === 0 && sol.length !== 1) || (quiere === 1 && sol.length === 1)) return null;
    const malo = cand.find(z => !ok(z)), derecho = [x, mas(m)], derTxt = `x${mas(m)}`;
    const enunciado = aislar ? ['Resuelve ', raizX(K), mas(-m), ' = ', x, '.'] : ['Resuelve ', raizX(K), ' = ', ...derecho, '.'];
    const b2 = 2 * m - 1, c2 = m * m - K;
    const cuad = `x²${b2 ? ` ${b2 > 0 ? '+' : '−'} ${Math.abs(b2) === 1 ? '' : f(Math.abs(b2))}x` : ''}${mas(c2)} = 0`;
    const ops = [{ id: 'c', texto: setTxt(sol), correcta: true },
      { id: 'ambos', texto: setTxt(cand), error: 'TAL-EXTRANA', siFuera: malo !== undefined ? `Bien elevar y resolver: salen ${f(cand[0])} y ${f(cand[1])}. Pero con x = ${f(malo)}, el lado derecho vale ${f(malo + m)}, y una raíz no es negativa.` : 'Bien elevar y resolver. Y los dos candidatos cumplen: ese conjunto coincide.' },
      sol.length === 2 ? { id: 'otro', texto: setTxt([cand[0]]), error: 'TAL-DESCARTA', siFuera: `Bien comprobar ${f(cand[0])}. Pero ${f(cand[1])} también cumple: los dos lados dan ${f(cand[1] + m)}.` }
        : { id: 'otro', texto: setTxt(cand.filter(z => !sol.includes(z))), error: 'TAL-EXTRANA', siFuera: `Bien elevar y resolver. Pero ese candidato hace negativo el lado derecho, y una raíz no lo es.` },
      { id: 'vacio', texto: sol.length ? '∅' : setTxt([cand[1]]), error: 'TAL-DESCARTA', siFuera: sol.length ? `Bien comprobar. Pero con x = ${f(sol[0])} los dos lados dan ${f(sol[0] + m)}: cumple.` : `Bien elevar. Pero con x = ${f(cand[1])} el lado derecho es ${f(cand[1] + m)}, negativo.` }];
    if (aislar) {
      const t = candidatos(K, -m);
      if (t) ops.push({ id: 'transpone', texto: setTxt(t.filter(cumpleRaiz(K, -m))), error: 'AL16', siFuera: `Bien querer dejar sola la raíz. Pero el ${f(-m)} cambia de signo al pasar: queda √(x${mas(K)}) = ${derTxt}.` });
    }
    const prueba = z => `${ok(z) ? '✓' : '✗'} x = ${f(z)}: √${f(z + K)} = ${f(Math.sqrt(z + K))}, y el lado derecho es ${f(z + m)}`;
    return {
      pregunta: enunciado,
      datos: [DD.elevar, DD.binomio, DD.trinomio, DD.comprobar],
      opciones: distintas(ops),
      solucion: { texto: `${aislar ? `Se deja sola la raíz: √(x${mas(K)}) = ${derTxt}. ` : ''}Al elevar salen ${f(cand[0])} y ${f(cand[1])}; se comprueba cada uno.`, ecuacion: ['S = ', SOL(setTxt(sol))] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ' que cumplen la ecuación. Lo que salga al elevar al cuadrado serán solo candidatos.'] },
        { tipo: 'datos', texto: aislar ? `La raíz no está sola: hay un ${f(-m)} a su lado. Primero se pasa al otro lado.` : `La raíz está sola. El lado derecho, ${derTxt}, tiene x: puede salir negativo.`,
          ecuacion: aislar ? [raizX(K), ' = ', ...derecho] : undefined },
        { tipo: 'regla', texto: 'Elevo al cuadrado para quitar la raíz. Ese paso puede traer candidatos de más: por eso pruebo cada uno en la ecuación de partida.' },
        { tipo: 'cuentas', texto: 'Elevo los dos lados al cuadrado, paso todo a un lado y factorizo.', ecuacion: [`x${mas(K)} = (${derTxt})²`, SEP, cuad, SEP, x, ` = ${f(cand[0])}  o  `, x, ` = ${f(cand[1])}`] },
        { tipo: 'sentido', texto: `Pruebo cada candidato en la de partida: la raíz y el lado derecho tienen que dar lo mismo. ${sol.length === 2 ? 'Los dos cumplen.' : sol.length ? `Solo cumple ${f(sol[0])}.` : 'Ninguno cumple.'}`,
          ecuacion: [prueba(cand[0]), SEP, prueba(cand[1])] },
      ],
      respuesta: ['S = ', SOL(setTxt(sol))],
      _v: { tipo: aislar ? 'aislar' : 'extrana', K, m },
    };
  }
  const casoExtranaA = r => casoExtrana(r, false), casoAislar = r => casoExtrana(r, true);
  // Nivel examen: √(x + p) − √x = d (siempre cumple) o √(x + p) + √x = d (con √x negativo no hay solución).
  function casoDosRaices(r) {
    const resta = r() < 0.55, d = r.uno([1, 2, 3]), s = resta ? r.ent(0, 4) : r.ent(-2, d === 3 ? 1 : 0);
    const pp = resta ? 2 * d * s + d * d : d * d - 2 * d * s;
    if (pp <= 0 || s * s === 0 && resta) return null;
    const bien = s >= 0 ? `{${f(s * s)}}` : '∅';
    const signoMal = Q(resta ? pp + d * d : -pp - d * d, 2 * d);
    const ops = [{ id: 'c', texto: bien, correcta: true },
      { id: 'no-eleva', texto: `{${f(s)}}`, error: 'TAL-NO-ELEVA', siFuera: `Bien llegar a √x = ${f(s)}. Pero eso es √x, no x: falta elevar otra vez.` },
      s < 0 ? { id: 'extrana', texto: `{${f(s * s)}}`, error: 'TAL-EXTRANA', siFuera: `Bien elevar dos veces: sale ${f(s * s)}. Pero venía de √x = ${f(s)}, y una raíz no es negativa: con x = ${f(s * s)} no cumple.` }
        : { id: 'vacio', texto: '∅', error: 'TAL-DESCARTA', siFuera: `Bien comprobar. Pero con x = ${f(s * s)} la ecuación se cumple: √${f(s * s + pp)} ${resta ? '−' : '+'} √${f(s * s)} = ${f(d)}.` },
      val(signoMal) >= 0 ? { id: 'signo', texto: `{${fr(prodQ(signoMal, signoMal))}}`, error: 'TAL-SIGNO', siFuera: `Bien elevar al cuadrado. Pero el doble producto lleva el signo de la ${resta ? 'resta' : 'suma'}; con el otro signo sale ${fr(prodQ(signoMal, signoMal))}.` } : null];
    const izq = [{ raiz: [x, ` + ${f(pp)}`] }, resta ? ' − ' : ' + ', { raiz: [x] }];
    return {
      pregunta: ['Resuelve ', ...izq, ` = ${f(d)}.`],
      datos: [DD.elevar, DD.binomio, DD.sumar, DD.comprobar],
      opciones: distintas(ops), _minimo: 3,
      solucion: { texto: `Se aísla una raíz, se eleva y queda √x = ${f(s)}. ${s >= 0 ? `Se eleva otra vez: x = ${f(s * s)}.` : 'Una raíz no es negativa: no hay solución.'}`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ' que cumplen la ecuación con dos raíces.'] },
        { tipo: 'datos', texto: 'Hay dos raíces: se deja una sola de un lado y se eleva al cuadrado.', ecuacion: [{ raiz: [x, ` + ${f(pp)}`] }, ` = ${f(d)} ${resta ? '+' : '−'} `, { raiz: [x] }] },
        { tipo: 'regla', texto: 'Al elevar una suma o una resta aparece el doble producto. Si queda otra raíz, se aísla y se vuelve a elevar; al final, se comprueba.' },
        { tipo: 'cuentas', texto: 'Elevo al cuadrado: las x se cancelan y queda una sola raíz.', ecuacion: [`x + ${f(pp)} = ${f(d * d)} ${resta ? '+' : '−'} ${f(2 * d)}√x + x`, SEP, `√x = ${f(s)}`] },
        { tipo: 'sentido', texto: s >= 0 ? `√x = ${f(s)} da x = ${f(s * s)}. Compruebo: √${f(s * s + pp)} ${resta ? '−' : '+'} √${f(s * s)} = ${f(d)}.` : `√x = ${f(s)} es imposible: una raíz no es negativa. Elevar daría ${f(s * s)}, un candidato que no cumple.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'dosRaices', resta, d, p: pp },
    };
  }
  const TIPOS4 = [casoRaizConst, casoExtranaA, casoAislar, casoDosRaices];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (scratchpad e12/algebra/cuentas-ejemplos.js). Letras de nivel 3: E, C,
  // A, D, B.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'La raíz igual a 5',
      enunciado: ['Resuelve ', { raiz: [x] }, ' = 5.'], datos: [DD.elevar],
      solucion: [{ texto: 'El otro lado, 5, es positivo: se eleva al cuadrado.', ecuacion: [x, ' = 5² = 25'] }],
      respuesta: ['S = ', SOL('{25}')] },
    { nivel: 1, titulo: 'Con una resta adentro',
      enunciado: ['Resuelve ', { raiz: [x, ' − 3'] }, ' = 4.'], datos: [DD.elevar, DD.sumar],
      solucion: [{ texto: 'Se eleva al cuadrado y se suma 3.', ecuacion: [x, ' − 3 = 16  ⇒  ', x, ' = 19'] }],
      respuesta: ['S = ', SOL('{19}')] },
    { nivel: 1, titulo: 'Con un número delante',
      enunciado: ['Resuelve ', { raiz: ['2', x, ' + 1'] }, ' = 3.'], datos: [DD.elevar, DD.sumar],
      solucion: [{ texto: 'Se eleva al cuadrado, se resta 1 y se divide entre 2.', ecuacion: ['2', x, ' + 1 = 9  ⇒  ', x, ' = 4'] }],
      respuesta: ['S = ', SOL('{4}')] },
    { nivel: 1, titulo: 'Una raíz igual a un negativo',
      enunciado: ['Resuelve ', { raiz: [x, ' + 5'] }, ' = −2.'], datos: [DD.raiz],
      solucion: [{ texto: 'Una raíz cuadrada nunca es negativa: no puede valer −2.', ecuacion: [{ raiz: [x, ' + 5'] }, ' ≥ 0 > −2'] }],
      respuesta: ['S = ', SOL('∅')] },
    { nivel: 1, titulo: 'La loseta de 60 cm',
      enunciado: ['El lado de una loseta cuadrada es √A, con A su área en cm². ¿Qué área tiene una loseta de 60 cm de lado?'],
      datos: [DD.elevar],
      figura: OBJ('loseta', { area: 'A = ?', lado: '60 cm' }),
      solucion: [{ texto: 'Se pide √A = 60: se eleva al cuadrado.', ecuacion: ['A = 60² = 3600'] }],
      respuesta: [SOL('3600 cm²')] },
    { nivel: 2, titulo: 'Un candidato de más',
      enunciado: ['Resuelve ', { raiz: [x, ' + 2'] }, ' = ', x, '.'], datos: [DD.elevar, DD.trinomio, DD.comprobar],
      solucion: [{ texto: 'Se eleva al cuadrado y se factoriza.', ecuacion: [x, ' + 2 = ', { sup: [x, '2'] }, '  ⇒  (', x, ' − 2)(', x, ' + 1) = 0'] },
        { texto: 'Se comprueba cada candidato en la de partida: el 2 sirve; con el −1, la raíz da 1 y el lado derecho −1, así que no sirve.', ecuacion: ['√(2 + 2) = 2 ✓', SEP, '√(−1 + 2) = 1 ≠ −1 ✗'] }],
      respuesta: ['S = ', SOL('{2}')] },
    { nivel: 2, titulo: 'Tres x y un cuatro',
      enunciado: ['Resuelve ', { raiz: ['3', x, ' + 4'] }, ' = ', x, '.'], datos: [DD.elevar, DD.trinomio, DD.comprobar],
      solucion: [{ texto: 'Se eleva al cuadrado y se factoriza.', ecuacion: ['3', x, ' + 4 = ', { sup: [x, '2'] }, '  ⇒  (', x, ' − 4)(', x, ' + 1) = 0'] },
        { texto: 'Se comprueba cada candidato: el 4 sirve y el −1 no.', ecuacion: ['√(3 · 4 + 4) = √16 = 4 ✓', SEP, '√(3 · (−1) + 4) = 1 ≠ −1 ✗'] }],
      respuesta: ['S = ', SOL('{4}')] },
    { nivel: 2, titulo: 'El lado derecho con un 1',
      enunciado: ['Resuelve ', { raiz: [x, ' + 3'] }, ' = ', x, ' + 1.'], datos: [DD.elevar, DD.binomio, DD.trinomio, DD.comprobar],
      solucion: [{ texto: 'Se eleva al cuadrado: el lado derecho da x² + 2x + 1.', ecuacion: [x, ' + 3 = ', { sup: [x, '2'] }, ' + 2', x, ' + 1'] },
        { texto: 'Se pasa todo a un lado y se factoriza: dos números que sumen 1 y multiplicados den −2.', ecuacion: [{ sup: [x, '2'] }, ' + ', x, ' − 2 = 0', SEP, '(', x, ' + 2)(', x, ' − 1) = 0'] },
        { texto: 'Se comprueba cada candidato: el 1 sirve y el −2 no.', ecuacion: ['√(1 + 3) = 2 = 1 + 1 ✓', SEP, '√(−2 + 3) = 1 ≠ −2 + 1 ✗'] }],
      respuesta: ['S = ', SOL('{1}')] },
    { nivel: 2, titulo: 'Primero se aísla la raíz',
      enunciado: ['Resuelve ', { raiz: [x, ' − 1'] }, ' + 3 = ', x, '.'], datos: [DD.sumar, DD.elevar, DD.binomio, DD.trinomio, DD.comprobar],
      solucion: [{ texto: 'Se resta 3 para dejar sola la raíz, y se eleva.', ecuacion: [{ raiz: [x, ' − 1'] }, ' = ', x, ' − 3', SEP, x, ' − 1 = ', { sup: [x, '2'] }, ' − 6', x, ' + 9'] },
        { texto: 'Se factoriza y se comprueba cada candidato: el 5 sirve y el 2 no.', ecuacion: ['(', x, ' − 2)(', x, ' − 5) = 0', SEP, '√(5 − 1) = 2 = 5 − 3 ✓', SEP, '√(2 − 1) = 1 ≠ 2 − 3 ✗'] }],
      respuesta: ['S = ', SOL('{5}')] },
    { nivel: 2, titulo: 'Los dos sirven',
      enunciado: ['Resuelve ', { raiz: ['6', x, ' + 4'] }, ' = ', x, ' + 2.'], datos: [DD.elevar, DD.binomio, DD.comprobar],
      solucion: [{ texto: 'Se eleva al cuadrado y se pasa todo a un lado.', ecuacion: ['6', x, ' + 4 = ', { sup: [x, '2'] }, ' + 4', x, ' + 4  ⇒  ', x, '(', x, ' − 2) = 0'] },
        { texto: 'Se comprueban los dos candidatos: los dos cumplen.', ecuacion: ['√(6 · 0 + 4) = 2 = 0 + 2 ✓', SEP, '√(6 · 2 + 4) = 4 = 2 + 2 ✓'] }],
      respuesta: ['S = ', SOL('{0; 2}')] },
    { nivel: 3, titulo: 'Comprobar después de elevar',
      enunciado: ['Resuelve ', { raiz: [x, ' + 7'] }, ' = ', x, ' − 5.'],
      alternativas: ['{2; 9}', '∅', '{2}', '{−6; −3}', '{9}'],
      datos: [DD.elevar, DD.binomio, DD.trinomio, DD.comprobar],
      solucion: [
        { texto: 'Se eleva al cuadrado y se factoriza.', ecuacion: [x, ' + 7 = ', { sup: [x, '2'] }, ' − 10', x, ' + 25  ⇒  (', x, ' − 2)(', x, ' − 9) = 0'] },
        { texto: 'Se comprueba cada candidato: el 9 sirve y el 2 no.', ecuacion: ['√(9 + 7) = 4 = 9 − 5 ✓', SEP, '√(2 + 7) = 3 ≠ 2 − 5 ✗'] },
        { texto: ['La ', letra('A'), ' no comprueba. La ', letra('B'), ' descarta también el 9. La ', letra('C'), ' se queda con el que no sirve.'] },
        { texto: ['La ', letra('D'), ' eleva (x − 5)² como x² + 10x + 25: le cambia el signo al doble producto.'] },
      ],
      respuesta: [letra('E'), ', ', SOL('{9}')] },
    { nivel: 3, titulo: 'Dos raíces',
      enunciado: ['Resuelve ', { raiz: [x, ' + 9'] }, ' − ', { raiz: [x] }, ' = 1.'],
      alternativas: ['{4}', '∅', '{16}', '{25}', '{9}'],
      datos: [DD.elevar, DD.binomio, DD.sumar, DD.comprobar],
      solucion: [
        { texto: 'Se deja una raíz sola y se eleva: las x se cancelan.', ecuacion: [{ raiz: [x, ' + 9'] }, ' = 1 + ', { raiz: [x] }, SEP, x, ' + 9 = 1 + 2', { raiz: [x] }, ' + ', x, SEP, { raiz: [x] }, ' = 4'] },
        { texto: 'Se eleva otra vez y se comprueba en la de partida.', ecuacion: [x, ' = 16', SEP, '√25 − √16 = 5 − 4 = 1 ✓'] },
        { texto: ['La ', letra('A'), ' se queda en √x = 4. La ', letra('B'), ' descarta el 16 sin probarlo.'] },
        { texto: ['La ', letra('D'), ' pasa el 9 con su signo: 2√x = 10. La ', letra('E'), ' toma el número de adentro.'] },
      ],
      respuesta: [letra('C'), ', ', SOL('{16}')] },
    { nivel: 3, titulo: 'La suma de las soluciones',
      enunciado: ['¿Cuánto suman las soluciones de ', { raiz: ['2', x, ' − 1'] }, ' = ', x, ' − 2?'],
      alternativas: ['5', '6', '1', '0', '−6'],
      datos: [DD.elevar, DD.binomio, DD.trinomio, DD.comprobar],
      solucion: [
        { texto: 'Se eleva al cuadrado y se factoriza.', ecuacion: ['2', x, ' − 1 = ', { sup: [x, '2'] }, ' − 4', x, ' + 4  ⇒  (', x, ' − 1)(', x, ' − 5) = 0'] },
        { texto: 'Se comprueba cada candidato: solo queda el 5, y la suma es 5.', ecuacion: ['√(2 · 5 − 1) = 3 = 5 − 2 ✓', SEP, '√(2 · 1 − 1) = 1 ≠ 1 − 2 ✗'] },
        { texto: ['La ', letra('B'), ' suma los dos candidatos. La ', letra('C'), ' se queda con el que no sirve.'] },
        { texto: ['La ', letra('D'), ' cree que, si uno falla, no hay solución. La ', letra('E'), ' le cambia el signo a la suma de candidatos.'] },
      ],
      respuesta: [letra('A'), ', ', X('5')] },
    { nivel: 3, titulo: 'Una x² adentro',
      enunciado: ['Resuelve ', { raiz: [{ sup: [x, '2'] }, ' − 7'] }, ' = ', x, ' − 1.'],
      alternativas: ['{−4; 4}', '∅', '{3}', '{4}', '{8}'],
      datos: [DD.elevar, DD.binomio, DD.comprobar],
      solucion: [
        { texto: 'Se eleva al cuadrado: las x² se cancelan.', ecuacion: [{ sup: [x, '2'] }, ' − 7 = ', { sup: [x, '2'] }, ' − 2', x, ' + 1  ⇒  2', x, ' = 8  ⇒  ', x, ' = 4'] },
        { texto: 'Se comprueba en la de partida.', ecuacion: ['√(4² − 7) = √9 = 3', SEP, '4 − 1 = 3 ✓'] },
        { texto: ['La ', letra('A'), ' cree que, por haber x², hay dos; con −4 el lado derecho da −5. La ', letra('B'), ' olvida el doble producto: −7 = 1, falso.'] },
        { texto: ['La ', letra('C'), ' da el valor de la raíz, no x. La ', letra('E'), ' no divide entre 2.'] },
      ],
      respuesta: [letra('D'), ', ', SOL('{4}')] },
    { nivel: 3, titulo: 'Sin solución',
      enunciado: ['¿Con cuál de estos valores de k la ecuación ', { raiz: [x, ' + 1'] }, ' = k no tiene solución?'],
      alternativas: ['0', '−1', '1', '4', '9'],
      datos: [DD.elevar, DD.raiz],
      solucion: [
        { texto: 'Una raíz nunca es negativa: con k = −1 no hay solución.' },
        { texto: 'Con k de 0 o más, x + 1 = k² siempre da un x.', ecuacion: ['k = 4: ', x, ' + 1 = 16  ⇒  ', x, ' = 15'] },
        { texto: ['La ', letra('A'), ' da x = −1. La ', letra('C'), ' da x = 0. La ', letra('D'), ' da x = 15. La ', letra('E'), ' da x = 80.'] },
      ],
      respuesta: [letra('B'), ', ', OL('k = −1')] },
  ];

  // «En el mundo» de la idea 4 (docs/teoria.md, 4k). Buscado en la web el 3 dic, solo en resúmenes secundarios (por eso
  // con cautela): Bhaskara II, Bijaganita (siglo XII), en la traducción de Colebrooke (1817), propone la manada de monos
  // cuya quinta parte menos tres, al cuadrado, entró en una cueva, y uno quedó a la vista: (x/5 − 3)² + 1 = x da 50 y 5,
  // y descarta 5 porque la quinta parte menos tres sería negativa. La pregunta es propia: (x/4 − 2)² + 3 = x da 4 y 28.
  // Auditoría y lector (3 dic): el 5 sí cumple (x/5 − 3)² + 1 = x; lo descarta la historia, no el cuadrado. Por eso el
  // hecho se cuenta así y la pregunta va con la raíz: x/4 − 2 = √(x − 3), donde el 4 es una solución extraña de verdad
  // (−1 ≠ √1). La cita «people do not approve a negative absolute number» no se pudo comprobar: no se usa.
  const MUNDO_4 = {
    hecho: 'Bhaskara descartó una solución de su acertijo',
    parrafos: [
      'Hacia el año 1150, el matemático indio Bhaskara II propuso un acertijo: la quinta parte de una manada de monos, menos tres, elevada al cuadrado, se metió en una cueva, y quedó un solo mono a la vista. El acertijo pregunta cuántos monos había en toda la manada.',
      ['Con x monos, el acertijo da una ecuación que cumplen dos números, 50 y 5:',
        { linea: ['(x/5 − 3)² + 1 = x'] },
        'Pero con 5 monos, el grupo de la quinta parte menos tres sería negativo, y un grupo no puede tener −2 monos. Según la traducción de Colebrooke, Bhaskara se quedó con 50 y descartó el 5.'],
      ['Si se escribe con una raíz, el 5 es una solución extraña. El grupo es la raíz de los monos que entraron a la cueva, que son todos menos uno:',
        { linea: ['x/5 − 3 = √(x − 1)'] },
        'Al elevar al cuadrado salen 50 y 5; con 5, el lado izquierdo da −2 y la raíz, 2: no cumple.'],
    ],
    pregunta: {
      texto: 'En otro acertijo, la cuarta parte de unos monos, menos dos, al cuadrado, se fue a jugar, y quedaron 3. Eso pide x/4 − 2 = √(x − 3); al elevar salen 4 y 28. ¿Cuántos monos hay?',
      opciones: [
        { id: 'c', texto: '28 monos', correcta: true },
        { id: 'ambos', texto: '4 o 28 monos', error: 'TAL-EXTRANA', siFuera: 'Bien elevar al cuadrado: salen 4 y 28. Pero falta comprobar en la de partida: con 4, el lado izquierdo da 1 − 2 = −1 y la raíz, √1 = 1.' },
        { id: 'chico', texto: '4 monos', error: 'TAL-DESCARTA', siFuera: 'Bien ver que uno de los dos no sirve. Pero es el 4: con él, −1 no es igual a √1 = 1. Con 28, 7 − 2 = 5 y √25 = 5.' },
      ],
      porque: 'Con 28: 28/4 − 2 = 5 y √(28 − 3) = √25 = 5, cumple. Con 4: 4/4 − 2 = −1, pero √(4 − 3) = 1, así que el 4 es una solución extraña.',
    },
    fuente: 'Bhaskara II, Bijaganita (hacia 1150), trad. de H. T. Colebrooke, Algebra, with Arithmetic and Mensuration (1817): el acertijo de los monos.',
    voz: 'Esto pasa de verdad: al elevar al cuadrado, el signo se esconde.',
  };

  const juego4dat = v => {
    const L = Math.sqrt(v.x + 7), R = v.x + 1;
    return ejesRaiz({ K: 7, m: 1, x0: -7, x1: 6, y0: -6, y1: 5, rotRaiz: 'y = √(x + 7)', enRaiz: [-6.6, 2.3], rotRecta: 'y = x + 1', enRecta: [-3.6, -4.6],
      puntos: [{ x: v.x, y: L, color: 'o', guias: true }, { x: v.x, y: R, color: 'i' }],
      alt: `En x = ${f(v.x)}: la raíz vale ${f(L)} y el lado derecho, ${f(R)}${Math.abs(L - R) < 1e-9 ? ': iguales' : ''}` });
  };
  // El −2 descartado lleva su rótulo aparte, a su izquierda y sobre la rama punteada, para no pisar la recta y = x.
  const fig4 = o => ejesRaiz(Object.assign({ K: 6, m: 0, x0: -6, x1: 5, y0: -4, y1: 5, rotRaiz: 'y = √(x + 6)', enRaiz: [-5.6, 2.6], rotRecta: 'y = x', enRecta: [4.6, 4.9] }, o));
  // El rótulo va en un trocito de la misma rama punteada (la pieza no dibuja rótulos sin trazo).
  const menos2 = desde => Object.assign({ puntos: muestra(u => -Math.sqrt(u + 6), -2.3, -1.7, -4, 5, 4), color: null, discontinua: true, rotulo: '−2 ✗', en: [-4.1, -1.7] }, desde ? { desde } : {});
  const rext = {
    id: 'radical-ecuacion',
    titulo: 'Ecuación con radicales',
    pregunta: '¿Por qué, al elevar al cuadrado, pueden salir soluciones que no sirven?',
    temas: ['Ecuaciones con radicales'],
    pieza: 'ejes',
    aprendizaje: 'Elevar al cuadrado puede traer candidatos de más: √u = v pide u = v² y además v ≥ 0; cada candidato se comprueba.',
    actividad: 'Comparar los dos lados de una ecuación con raíz para varios valores de x.',
    // Lee: la raíz como lado y qué es una ecuación irracional; no dice qué pasa al elevar al cuadrado (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La loseta', texto: 'En un piso de losetas cuadradas iguales, cada una cubre 2025 cm² y tiene un lado de 45 cm: 45 por 45 da 2025. La raíz cuadrada da el lado a partir del área.',
          pieza: 'alg-absoluto', dibujo: { datos: { objeto: 'loseta', area: '2025 cm²', lado: '45 cm' }, estado: {} }, ecuacion: ['45 · 45 = 2025', SEP, '√2025 = 45'] },
        { titulo: 'Una raíz en la ecuación', texto: 'Cuando la letra está dentro de una raíz, la ecuación es una ecuación irracional. Un número es solución si, al reemplazarlo, los dos lados dan lo mismo.',
          ecuacion: [{ raiz: [x, ' + 7'] }, ' = ', x, ' + 1'] },
        { titulo: 'Qué mirar al jugar', texto: 'La curva naranja da el lado izquierdo, la raíz; la recta turquesa, el lado derecho. Para cada x, compara las dos alturas.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Para √(x + 7) = x + 1, prueba valores de x: el punto naranja marca cuánto vale √(x + 7), y el turquesa, cuánto vale x + 1.',
      mision: {
        texto: 'Halla el x con el que los dos lados valen lo mismo.',
        logrado: v => v.x === 2,
        bien: 'Listo: √9 = 3 y 2 + 1 = 3. Los dos lados dan 3.',
      },
      voz: 'Prueba también con valores negativos de x.',
      leyenda: [{ s: x, t: 'el número que se prueba, en el eje' }, { s: RZ('√(x + 7)'), t: 'el lado izquierdo, la curva' }, { s: OL('x + 1'), t: 'el lado derecho, la recta' }],
      controles: [{ id: 'x', etiqueta: 'Prueba con x =', color: 'c-f', min: -7, max: 5, paso: 1, inicio: -2, decimales: 0 }],
      dibujo: v => ({ datos: juego4dat(v), estado: {} }),
      lectura: v => { const L = Math.sqrt(v.x + 7), R = v.x + 1, ent = Number.isInteger(L); return [{ raiz: [x, ' + 7'] }, ` ${ent ? '=' : '≈'} ${f(L)}; `, x, ` + 1 = ${f(R)}: ${Math.abs(L - R) < 1e-9 ? 'iguales' : 'distintos'}`]; },
      minimo: 3,
      arrastres: [{ id: 'prueba', etiqueta: 'el número que se prueba', color: 'c-f', donde: v => enPlano(juego4dat(v), v.x, 0), mover: (pt, v) => ({ x: deX(juego4dat(v), pt.x) }) }],
    },
    // Se conserva la Predice de antes (pregunta, correcta e ids de opción): el avance no la borra.
    predice: {
      pregunta: ['Al elevar al cuadrado ', { raiz: [x, ' + 6'] }, ' = ', x, ' salen ', x, ' = 3 y ', x, ' = −2. ¿Cuál es el conjunto solución?'],
      datos: ['√9 = 3 y √4 = 2', '3² = 9 y (−2)² = 4'],
      voz: 'Prueba cada número en la ecuación de partida.',
      opciones: [
        { id: 'c', texto: '{3}', correcta: true },
        { id: 'ambos', texto: '{−2; 3}', error: 'TAL-EXTRANA', siFuera: 'Bien ver que los dos cumplen x + 6 = x². Pero con x = −2 la raíz da √4 = 2, y el lado derecho es −2.' },
        { id: 'menos2', texto: '{−2}', error: 'TAL-EXTRANA', siFuera: 'Bien querer descartar uno. Pero con x = −2, √4 = 2 y el lado derecho es −2: ese es el que no sirve.' },
        { id: 'vacio', texto: '∅', error: 'TAL-DESCARTA', siFuera: 'Bien comprobar los candidatos. Pero con x = 3, √9 = 3, igual al lado derecho: ese sí cumple.' },
      ],
      dibujo: { datos: Object.assign(plano2(-6, 5, -4, 5), { curvas: [], puntos: [{ x: 3, y: 0, color: null, abierto: true, rotulo: '3 ?' }, { x: -2, y: 0, color: null, abierto: true, rotulo: '−2 ?' }], alt: 'Ejes con los candidatos −2 y 3 marcados en el eje x, sin las curvas' }), estado: {} },
      revelar: { datos: fig4({ fantasma: '−√(x + 6)', enFantasma: [-6, -3.3], rotulos: [menos2()], puntos: [{ x: 3, y: 3, color: 'f', rotulo: '3 ✓' }, { x: -2, y: -2, color: null, abierto: true }],
        alt: 'La curva y la recta se cortan en x = 3; el −2 está en la rama y = −√(x + 6), punteada' }), estado: {} },
      coincide: 'Coincide: el −2 solo cumple la ecuación elevada; con él la raíz vale 2, no −2.',
      noCoincide: 'Revisemos: con x = 3, √9 = 3, y cumple. Con x = −2, √4 = 2, pero el lado derecho es −2: no cumple.',
    },
    mira: {
      haz: ['Eleva al cuadrado', 'Revisa el −2', 'Comprueba en la de partida'],
      datos: fig4({ fantasma: '−√(x + 6)', enFantasma: [-6, -3.3], fantasmaDesde: 3, rotulos: [menos2(3)], puntos: [{ x: 3, y: 3, color: 'f', rotulo: '3 ✓', desde: 4 }, { x: -2, y: -2, color: null, abierto: true, desde: 3 }],
        alt: '√(x + 6) = x: al elevar se suma la rama −√(x + 6); solo x = 3 cumple la de partida' }),
      voz: 'Al elevar pueden aparecer candidatos de más. Veamos cuál sirve.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Lo de adentro no puede ser negativo, y la raíz tampoco: el lado derecho, x, tiene que ser 0 o más.', ecuacion: [x, ' + 6 ≥ 0', SEP, x, ' ≥ 0'] },
        { estado: { corte: 2 }, texto: 'Se eleva al cuadrado y se factoriza.', ecuacion: [x, ' + 6 = ', { sup: [x, '2'] }, '  ⇒  (', x, ' − 3)(', x, ' + 2) = 0'] },
        { estado: { corte: 3 }, texto: 'Al elevar se pierde el signo: con −2, el lado derecho es el opuesto de la raíz. El −2 es una solución extraña: cumple la elevada, pero no la de partida.', ecuacion: ['−', { raiz: ['−2 + 6'] }, ' = −2'] },
        { estado: { corte: 4 }, texto: 'Se comprueba en la de partida: solo el 3.', ecuacion: [{ raiz: ['3 + 6'] }, ' = 3', SEP, 'S = {3}'] },
      ],
    },
    regla: {
      texto: 'Elevar al cuadrado puede agregar candidatos que no sirven: el cuadrado borra el signo, y la ecuación elevada se cumple también si el otro lado es el opuesto de la raíz. Por eso el otro lado tiene que ser 0 o más, y cada candidato se comprueba en la de partida. Con dos raíces, se eleva dos veces.',
      ecuacion: [{ raiz: ['u'] }, ' = v  ⇔  u = ', { sup: ['v', '2'] }, '  y  v ≥ 0', SEP, { raiz: [x, ' + 6'] }, ' = ', x, '  ⇒  ', x, ' + 6 = ', { sup: [x, '2'] }, SEP, x, ' = 3: √9 = 3 ✓', SEP, x, ' = −2: √4 = 2 ≠ −2 ✗'],
      condicion: 'u, lo de adentro de la raíz, es 0 o más.',
      voz: 'Elevar sirve, pero después hay que comprobar.',
      dibujo: { pieza: 'ejes', datos: fig4({ fantasma: '−√(x + 6)', enFantasma: [-6, -3.3], rotulos: [menos2()], puntos: [{ x: 3, y: 3, color: 'f', rotulo: '3 ✓' }, { x: -2, y: -2, color: null, abierto: true }],
        alt: '√(x + 6) = x: cumple x = 3; x = −2 está en la rama −√(x + 6)' }), estado: {} },
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'ejes', voz: 'Después de elevar, prueba cada candidato en la de partida.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: inecuación con radicales (el terreno cuadrado) ----------
  // Objeto: el terreno de 400 m² y su lado de 20 m (Lee). Cambia: el nivel k de la recta, siempre positivo. ·
  // Permanece: la curva y = √(x − 1). · Progresa: el tramo del eje x donde la raíz queda bajo el nivel. · Se reserva: un
  // nivel negativo (la predicción, √(x − 1) ≥ −2). · Debe verse: la solución empieza donde empieza la raíz.
  // Errores (los TAL-*, hipótesis de diseño): TAL-DOMINIO olvida que lo de adentro no puede ser negativo · TAL-CUADRAR
  // eleva al cuadrado un lado negativo · TAL-NEGATIVO cree que una raíz no puede ser mayor que un negativo, o al revés ·
  // TAL-SIN-CUADRAR compara sin elevar · TAL-SOLO-DOMINIO da solo el dominio · NR4 pone o quita un borde (hipótesis) ·
  // TAL-VOLTEA toma el otro lado · TAL-BORDE pone o quita un borde.
  // Un tramo { a, b, ca, cb } con bordes número o fracción.
  const T = (u, ca, w, cb) => trozo({ a: u, ca, b: w, cb });
  function casoMenor(r) {
    const pp = r.ent(-3, 5), kk = r.ent(1, 4), rel = r.uno(['<', '≤']), ig = rel === '≤';
    if (pp === -1 && rel === '<') return null;   // el juego: √(x − 1) < k
    const ini = -pp, fin = kk * kk - pp, bien = T(ini, true, fin, ig);
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', raizX(pp), ` ${rel} ${f(kk)}?`],
      datos: [DD.dominio, DD.cuadrar, DD.sumar, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'dominio', texto: T(null, false, fin, ig), error: 'TAL-DOMINIO', siFuera: `Bien elevar: x${mas(pp)} ${rel} ${f(kk * kk)}. Pero con x menor que ${f(ini)}, lo de adentro es negativo y la raíz no existe.` },
        { id: 'sin', texto: T(ini, true, kk - pp, ig), error: 'TAL-SIN-CUADRAR', siFuera: `Bien empezar en ${f(ini)}. Pero falta elevar al cuadrado: lo de adentro tiene que ser menor que ${f(kk)}², no que ${f(kk)}.` },
        { id: 'borde', texto: T(ini, true, fin, !ig), error: 'NR4', siFuera: `Bien el tramo de ${f(ini)} a ${f(fin)}. Pero con x = ${f(fin)} la raíz vale justo ${f(kk)}: ${ig ? 'con ≤ entra' : 'con < no entra'}.` },
        { id: 'solo-dominio', texto: T(ini, true, null, false), error: 'TAL-SOLO-DOMINIO', siFuera: `Bien el dominio. Pero además la raíz tiene que quedar bajo ${f(kk)}: con x = ${f(fin + 5)} vale más.` },
      ]),
      solucion: { texto: `Dominio: x ≥ ${f(ini)}. Elevando: x${mas(pp)} ${rel} ${f(kk * kk)}.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los ', x, ` que dejan la raíz ${ig ? 'en' : 'bajo'} ${f(kk)}${ig ? ' o menos' : ''}, como intervalo.`] },
        { tipo: 'datos', texto: ['Dentro de la raíz está ', x, `${mas(pp)}. El otro lado es `, OL(f(kk)), ', positivo.'] },
        { tipo: 'regla', texto: 'Primero el dominio: lo de adentro es 0 o más. Si los dos lados son 0 o más, elevar al cuadrado no cambia el sentido.' },
        { tipo: 'cuentas', texto: 'Junto el dominio con lo que da elevar al cuadrado.', ecuacion: [x, `${mas(pp)} ≥ 0  ⇒  `, x, ` ≥ ${f(ini)}`, SEP, x, `${mas(pp)} ${rel} ${f(kk * kk)}  ⇒  `, x, ` ${rel} ${f(fin)}`] },
        { tipo: 'sentido', texto: `En x = ${f(ini)} la raíz vale 0, que cumple; en x = ${f(fin)} vale justo ${f(kk)}.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'menor', p: 1, q: pp, k: kk, rel },
    };
  }
  function casoMayor(r) {
    const p = r.uno([1, 2, 3]), q = r.ent(-4, 6), kk = r.ent(1, 4), rel = r.uno(['>', '≥']), ig = rel === '≥';
    const ini = Q(-q, p), fin = Q(kk * kk - q, p), bien = T(fin, ig, null, false), L = lin(p, q);
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { raiz: adentroP(p, q) }, ` ${rel} ${f(kk)}?`],
      datos: [DD.dominio, DD.cuadrar, DD.sumar, DD.dividir, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'solo-dominio', texto: T(ini, true, null, false), error: 'TAL-SOLO-DOMINIO', siFuera: `Bien el dominio, x ≥ ${fr(ini)}. Pero ahí la raíz vale 0, que no es ${rel} ${f(kk)}.` },
        { id: 'sin', texto: T(Q(kk - q, p), ig, null, false), error: 'TAL-SIN-CUADRAR', siFuera: `Bien despejar. Pero falta elevar al cuadrado: lo de adentro se compara con ${f(kk)}², no con ${f(kk)}.` },
        { id: 'borde', texto: T(fin, !ig, null, false), error: 'NR4', siFuera: `Bien el borde ${fr(fin)}. Pero ahí la raíz vale justo ${f(kk)}: ${ig ? 'con ≥ entra' : 'con > no entra'}.` },
        { id: 'voltea', texto: T(ini, true, fin, !ig), error: 'TAL-VOLTEA', siFuera: `Bien el dominio y el borde ${fr(fin)}. Pero entre ellos la raíz es menor que ${f(kk)}; «${rel}» pide el otro lado.` },
      ]),
      solucion: { texto: `Elevando, ${L} ${rel} ${f(kk * kk)}; eso ya deja lo de adentro positivo.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ` que dejan la raíz ${ig ? 'en' : 'sobre'} ${f(kk)}${ig ? ' o más' : ''}.`] },
        { tipo: 'datos', texto: [`Dentro de la raíz está ${L}; el otro lado es `, OL(f(kk)), ', positivo.'] },
        { tipo: 'regla', texto: 'Primero el dominio. Con los dos lados en 0 o más, elevar al cuadrado no cambia el sentido.' },
        { tipo: 'cuentas', texto: p === 1 ? 'Elevo y despejo x.' : `Elevo, resto y divido entre ${f(p)}, positivo.`, ecuacion: [`${L} ${rel} ${f(kk * kk)}  ⇒  `, x, ` ${rel} ${fr(fin)}`] },
        { tipo: 'sentido', texto: `Con x ${rel} ${fr(fin)}, lo de adentro ya es mayor que 0: el dominio se cumple solo.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'mayor', p, q, k: kk, rel },
    };
  }
  function casoNegativo(r) {
    const pp = r.ent(-3, 4), kk = -r.ent(1, 3), rel = r.uno(['<', '≤', '>', '≥']), menor = rel === '<' || rel === '≤';
    if (pp === -1 && kk === -2 && rel === '≥') return null;   // la predicción
    const ini = -pp, bien = menor ? '∅' : T(ini, true, null, false);
    const ciego = menor ? T(ini, true, kk * kk - pp, rel === '≤') : T(kk * kk - pp, rel === '≥', null, false);
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', raizX(pp), ` ${rel} ${f(kk)}?`],
      datos: [DD.dominio, DD.raiz, DD.cuadrar, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'todo', texto: menor ? T(ini, true, null, false) : 'ℝ', error: menor ? 'TAL-NEGATIVO' : 'TAL-DOMINIO', siFuera: menor ? `Bien el dominio. Pero una raíz vale 0 o más: nunca es ${rel} ${f(kk)}.` : `Bien ver que la raíz supera a ${f(kk)}. Pero con x menor que ${f(ini)}, la raíz no existe.` },
        { id: 'ciego', texto: ciego, error: 'TAL-CUADRAR', siFuera: `Bien querer elevar al cuadrado. Pero ${f(kk)} es negativo: elevar solo conserva el sentido si los dos lados son 0 o más.` },
        { id: 'vacio', texto: menor ? 'ℝ' : '∅', error: 'TAL-NEGATIVO', siFuera: menor ? `Bien comparar con un negativo. Pero la raíz nunca baja de 0, y además no existe para x menor que ${f(ini)}.` : `Bien comparar con un negativo. Pero la raíz vale 0 o más: eso ya es mayor que ${f(kk)}.` },
      ]), _minimo: 3,
      solucion: { texto: menor ? `Una raíz nunca es ${rel} ${f(kk)}: no hay solución.` : `La raíz vale 0 o más: sirve todo el dominio, x ≥ ${f(ini)}.`, ecuacion: ['S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los ', x, ` que hacen la raíz ${rel} ${f(kk)}.`] },
        { tipo: 'datos', texto: ['El otro lado es ', OL(f(kk)), ': negativo. La raíz existe si ', x, `${mas(pp)} ≥ 0.`] },
        { tipo: 'regla', texto: 'Con un negativo al otro lado no se eleva al cuadrado: se compara directo. Una raíz vale 0 o más.' },
        { tipo: 'cuentas', texto: menor ? `La raíz nunca baja de 0, así que nunca es ${rel} ${f(kk)}.` : `La raíz vale 0 o más, y eso ya es mayor que ${f(kk)}: sirve todo el dominio.`, ecuacion: [raizX(pp), ` ≥ 0 > ${f(kk)}`] },
        { tipo: 'sentido', texto: menor ? `Ni el inicio del dominio cumple: en x = ${f(ini)} la raíz vale 0, que no es ${rel} ${f(kk)}.` : `En x = ${f(ini)} la raíz vale 0, y 0 ${rel} ${f(kk)} es cierto.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'negativo', p: 1, q: pp, k: kk, rel },
    };
  }
  // Nivel examen: √(x + p) rel √(q − x): los dos dominios y elevar.
  function casoDosRaicesIneq(r) {
    const pp = r.ent(-3, 5), qq = r.ent(-2, 8), rel = r.uno(['<', '≤', '>', '≥']), ig = conIgual(rel), menor = rel === '<' || rel === '≤';
    if (pp + qq < 2) return null;
    const ini = -pp, c = Q(qq - pp, 2);
    const bien = menor ? T(ini, true, c, ig) : T(c, ig, qq, true);
    return {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', raizX(pp), ` ${rel} `, { raiz: [f(qq), ' − ', x] }, '?'],
      datos: [DD.dominio, DD.cuadrar, DD.sumar, DD.dividir, DD.intervalo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'dominio', texto: menor ? T(null, false, c, ig) : T(c, ig, null, false), error: 'TAL-DOMINIO', siFuera: `Bien elevar: el borde es ${fr(c)}. Pero las dos raíces tienen que existir: x ≥ ${f(ini)} y x ≤ ${f(qq)}.` },
        { id: 'solo-dominio', texto: T(ini, true, qq, true), error: 'TAL-SOLO-DOMINIO', siFuera: `Bien los dos dominios: de ${f(ini)} a ${f(qq)}. Pero además hay que comparar las raíces: el borde ${fr(c)} lo parte.` },
        { id: 'voltea', texto: menor ? T(c, !ig, qq, true) : T(ini, true, c, !ig), error: 'TAL-VOLTEA', siFuera: `Bien el borde ${fr(c)} y los dominios. Pero ese es el otro lado: ahí la desigualdad va al revés.` },
        { id: 'borde', texto: menor ? T(ini, true, c, !ig) : T(c, !ig, qq, true), error: 'TAL-BORDE', siFuera: `Bien el tramo. Pero con x = ${fr(c)} las dos raíces valen lo mismo: ${ig ? 'con igual entra' : 'sin igual no entra'}.` },
      ]),
      solucion: { texto: 'Se juntan los dominios de las dos raíces y lo que da elevar al cuadrado.', ecuacion: [`${f(ini)} ≤ x ≤ ${f(qq)}`, SEP, `x${mas(pp)} ${rel} ${f(qq)} − x  ⇒  x ${rel} ${fr(c)}`, SEP, 'S = ', SOL(bien)] },
      pasos: [
        { tipo: 'pide', texto: ['Piden los ', x, ' donde existen las dos raíces y se cumple la desigualdad.'] },
        { tipo: 'datos', texto: ['Hay dos raíces: una pide ', x, `${mas(pp)} ≥ 0, y la otra, ${f(qq)} − `, x, ' ≥ 0.'] },
        { tipo: 'regla', texto: 'Primero los dominios de las dos raíces. Las dos son 0 o más: elevar al cuadrado conserva el sentido.' },
        { tipo: 'cuentas', texto: 'Los dominios y lo que da elevar.', ecuacion: [`${f(ini)} ≤ `, x, ` ≤ ${f(qq)}`, SEP, x, `${mas(pp)} ${rel} ${f(qq)} − `, x, '  ⇒  ', x, ` ${rel} ${fr(c)}`] },
        { tipo: 'sentido', texto: `El borde ${fr(c)} queda entre ${f(ini)} y ${f(qq)}: la respuesta es el pedazo del dominio que cumple.` },
      ],
      respuesta: ['S = ', SOL(bien)],
      _v: { tipo: 'dosRaicesIneq', p: pp, q: qq, rel },
    };
  }
  const TIPOS5 = [casoMenor, casoMayor, casoNegativo, casoDosRaicesIneq];

  // Ejemplos de la idea 5. Cuentas rehechas aparte (scratchpad e12/algebra/cuentas-ejemplos.js). Letras de nivel 3: A, E,
  // C, B, D.
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'La raíz bajo 3',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x] }, ' < 3?'], datos: [DD.dominio, DD.cuadrar, DD.intervalo],
      solucion: [{ texto: 'Se juntan el dominio y lo que da elevar al cuadrado.', ecuacion: [x, ' ≥ 0', SEP, x, ' < 9', SEP, '0 ≤ ', x, ' < 9'] }],
      respuesta: ['S = ', SOL('[0; 9⟩')] },
    { nivel: 1, titulo: 'A lo más 1',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' − 2'] }, ' ≤ 1?'], datos: [DD.dominio, DD.cuadrar, DD.intervalo],
      solucion: [{ texto: 'Se juntan el dominio y lo que da elevar al cuadrado.', ecuacion: [x, ' − 2 ≥ 0  ⇒  ', x, ' ≥ 2', SEP, x, ' − 2 ≤ 1  ⇒  ', x, ' ≤ 3', SEP, '2 ≤ ', x, ' ≤ 3'] }],
      respuesta: ['S = ', SOL('[2; 3]')] },
    { nivel: 1, titulo: 'Mayor que 2',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' + 4'] }, ' > 2?'], datos: [DD.dominio, DD.cuadrar, DD.intervalo],
      solucion: [{ texto: 'Se eleva al cuadrado y se resta 4. Con eso, lo de adentro ya es positivo.', ecuacion: [x, ' + 4 > 4  ⇒  ', x, ' > 0'] }],
      respuesta: ['S = ', SOL('⟨0; +∞⟩')] },
    { nivel: 1, titulo: 'Menor que un negativo',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' − 5'] }, ' < −1?'], datos: [DD.raiz],
      solucion: [{ texto: 'Una raíz vale 0 o más: nunca es menor que −1.', ecuacion: [{ raiz: [x, ' − 5'] }, ' ≥ 0 > −1'] }],
      respuesta: ['S = ', SOL('∅')] },
    { nivel: 1, titulo: 'El terreno de 400 m²',
      enunciado: ['Un terreno cuadrado tiene a lo más 400 m². El lado mide √A metros, con A el área. ¿Cuánto puede medir el lado?'],
      datos: [DD.cuadrar, 'A está entre 0 y 400'],
      figura: OBJ('terreno', { area: 'A ≤ 400 m²', lado: '?' }),
      solucion: [{ texto: 'Si A ≤ 400, la raíz de A es a lo más √400.', ecuacion: ['√A ≤ √400 = 20'] }],
      respuesta: [SOL('A lo más 20 m'), '.'] },
    { nivel: 2, titulo: 'Con un número delante',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: ['2', x, ' − 4'] }, ' < 4?'], datos: [DD.dominio, DD.cuadrar, DD.sumar, DD.dividir, DD.intervalo],
      solucion: [{ texto: 'Dominio: lo de adentro no puede ser negativo.', ecuacion: ['2', x, ' − 4 ≥ 0  ⇒  ', x, ' ≥ 2'] }, { texto: 'Elevando: 2x − 4 < 16.', ecuacion: ['2', x, ' < 20  ⇒  ', x, ' < 10'] }],
      respuesta: ['S = ', SOL('[2; 10⟩')] },
    { nivel: 2, titulo: 'La x restando adentro',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: ['3 − ', x] }, ' ≥ 2?'], datos: [DD.dominio, DD.cuadrar, DD.dividir, DD.intervalo],
      solucion: [{ texto: 'Se eleva al cuadrado, se resta 3 y se divide entre −1, invirtiendo el sentido.', ecuacion: ['3 − ', x, ' ≥ 4  ⇒  −', x, ' ≥ 1  ⇒  ', x, ' ≤ −1'] }, { texto: 'Con x ≤ −1, lo de adentro ya es mayor que 0: el dominio se cumple.' }],
      respuesta: ['S = ', SOL('⟨−∞; −1]')] },
    { nivel: 2, titulo: 'Mayor o igual que −3',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' + 1'] }, ' ≥ −3?'], datos: [DD.dominio, DD.raiz],
      solucion: [{ texto: 'La raíz vale 0 o más, y eso ya es mayor que −3: sirve todo el dominio.', ecuacion: [x, ' + 1 ≥ 0  ⇒  ', x, ' ≥ −1'] }],
      respuesta: ['S = ', SOL('[−1; +∞⟩')] },
    { nivel: 2, titulo: 'Menor o igual que cero',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' − 3'] }, ' ≤ 0?'], datos: [DD.dominio, DD.raiz],
      solucion: [{ texto: 'La raíz no baja de 0: solo puede valer 0, cuando lo de adentro es 0.', ecuacion: [x, ' − 3 = 0  ⇒  ', x, ' = 3'] }],
      respuesta: ['S = ', SOL('{3}')] },
    { nivel: 2, titulo: 'Contar los enteros',
      enunciado: ['¿Cuántos números enteros cumplen ', { raiz: [x, ' − 1'] }, ' < 2?'], datos: [DD.dominio, DD.cuadrar, DD.entero],
      solucion: [{ texto: 'Se juntan el dominio y lo que da elevar al cuadrado.', ecuacion: [x, ' ≥ 1', SEP, x, ' − 1 < 4  ⇒  ', x, ' < 5', SEP, '1 ≤ ', x, ' < 5'] }, { texto: 'Los enteros son 1, 2, 3 y 4.' }],
      respuesta: [X('4'), ' enteros'] },
    { nivel: 3, titulo: 'Dos raíces que se comparan',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' + 3'] }, ' < ', { raiz: ['5 − ', x] }, '?'],
      alternativas: ['[−3; 1⟩', '⟨−∞; 1⟩', '⟨1; 5]', '[−3; 5]', '[−3; 1]'],
      datos: [DD.dominio, DD.cuadrar, DD.sumar, DD.intervalo],
      solucion: [
        { texto: 'Dominios: x + 3 ≥ 0 y 5 − x ≥ 0.', ecuacion: ['−3 ≤ ', x, ' ≤ 5'] },
        { texto: 'Elevando: x + 3 < 5 − x.', ecuacion: ['2', x, ' < 2  ⇒  ', x, ' < 1'] },
        { texto: ['La ', letra('B'), ' olvida el dominio. La ', letra('C'), ' toma el otro lado del 1.'] },
        { texto: ['La ', letra('D'), ' da solo los dominios. La ', letra('E'), ' deja entrar el 1, donde las raíces son iguales.'] },
      ],
      respuesta: [letra('A'), ', ', SOL('[−3; 1⟩')] },
    { nivel: 3, titulo: 'Los enteros de una raíz',
      enunciado: ['¿Cuántos números enteros cumplen ', { raiz: ['2', x, ' + 3'] }, ' ≤ 3?'],
      alternativas: ['4', 'Infinitos', '2', '6', '5'],
      datos: [DD.dominio, DD.cuadrar, DD.sumar, DD.dividir, DD.entero],
      solucion: [
        { texto: 'Se juntan el dominio y lo que da elevar al cuadrado.', ecuacion: ['2', x, ' + 3 ≥ 0  ⇒  ', x, ' ≥ −1,5', SEP, '2', x, ' + 3 ≤ 9  ⇒  ', x, ' ≤ 3', SEP, '−1,5 ≤ ', x, ' ≤ 3'] },
        { texto: 'Los enteros son −1, 0, 1, 2 y 3.' },
        { texto: ['La ', letra('A'), ' deja fuera el 3, aunque hay igual. La ', letra('B'), ' olvida el dominio.'] },
        { texto: ['La ', letra('C'), ' no eleva: 2x + 3 ≤ 3. La ', letra('D'), ' redondea −1,5 a −2 y cuenta el −2.'] },
      ],
      respuesta: [letra('E'), ', ', X('5'), ' enteros'] },
    { nivel: 3, titulo: 'El lado entre dos medidas',
      enunciado: ['El lado de un terreno cuadrado, √A metros, debe medir más de 15 m y menos de 25 m. ¿Qué áreas A sirven, en m²?'],
      alternativas: ['⟨15; 25⟩', '[225; 625]', '⟨225; 625⟩', '⟨30; 50⟩', '⟨0; 625⟩'],
      datos: [DD.cuadrar, 'A es positiva'],
      solucion: [
        { texto: 'Se pide 15 < √A < 25. Los tres miembros son positivos: se eleva al cuadrado.', ecuacion: ['225 < A < 625'] },
        { texto: ['La ', letra('A'), ' no eleva. La ', letra('B'), ' deja entrar los bordes, aunque son estrictos.'] },
        { texto: ['La ', letra('D'), ' multiplica por 2 en vez de elevar. La ', letra('E'), ' olvida el mínimo de 15 m.'] },
      ],
      respuesta: [letra('C'), ', ', SOL('⟨225; 625⟩')] },
    { nivel: 3, titulo: 'Un cuadrado adentro',
      enunciado: ['¿Qué valores de ', x, ' cumplen ', { raiz: [{ sup: [x, '2'] }, ' − 9'] }, ' ≥ 4?'],
      alternativas: ['[5; +∞⟩', '⟨−∞; −5] ∪ [5; +∞⟩', '[−5; 5]', '⟨−∞; −3] ∪ [3; +∞⟩', '[−5; −3] ∪ [3; 5]'],
      datos: [DD.cuadrar, DD.afuera, '|x|² = x²'],
      solucion: [
        { texto: 'Se eleva al cuadrado y se suma 9; como x² = |x|², queda una barra. Con eso, lo de adentro ya es positivo.', ecuacion: [{ sup: [x, '2'] }, ' − 9 ≥ 16  ⇒  ', { sup: [x, '2'] }, ' ≥ 25', SEP, '|', x, '| ≥ 5  ⇒  ', x, ' ≤ −5  o  ', x, ' ≥ 5'] },
        { texto: ['La ', letra('A'), ' olvida los negativos. La ', letra('C'), ' resuelve |x| ≤ 5: se queda con los x cercanos al 0, al revés de lo pedido.'] },
        { texto: ['La ', letra('D'), ' da solo el dominio. La ', letra('E'), ' toma los x del dominio con la raíz a lo más 4, otra vez al revés.'] },
      ],
      respuesta: [letra('B'), ', ', SOL('⟨−∞; −5] ∪ [5; +∞⟩')] },
    { nivel: 3, titulo: 'Sin ningún x',
      enunciado: ['¿Con cuál de estos valores de k ningún x cumple ', { raiz: [x, ' + 2'] }, ' < k?'],
      alternativas: ['1', '4', '0,5', '0', '9'],
      datos: [DD.raiz, DD.cuadrar],
      solucion: [
        { texto: 'Con k = 0 se pide una raíz menor que 0: imposible.' },
        { texto: 'Con k positivo siempre hay x: por ejemplo, x = −2 deja la raíz en 0, que es menor que k.' },
        { texto: ['La ', letra('A'), ', la ', letra('B'), ', la ', letra('C'), ' y la ', letra('E'), ' son positivas: con x = −2 ya se cumple.'] },
      ],
      respuesta: [letra('D'), ', ', OL('k = 0')] },
  ];

  // «En el mundo» de la idea 5 (docs/teoria.md, 4k). Buscado en la web el 3 dic: OMS, Serie de Informes Técnicos 929
  // (2005), anexo 4, «Guía para el muestreo de productos farmacéuticos»: los planes n, p y r; el plan n = 1 + √N para
  // material parejo de un proveedor confiable (la fórmula, en guías secundarias: el PDF no se pudo abrir desde la sesión).
  // 1 + √400 = 21; abrir a lo más 11: √N ≤ 10, N ≤ 100. La pregunta es propia: a lo más 16 → √N ≤ 15 → N ≤ 225.
  const MUNDO_5 = {
    hecho: 'Cuántos envases se abren para revisar un lote',
    parrafos: [
      ['Cuando a un laboratorio le llega un lote de un insumo, no se abren todos los envases. Una guía de la Organización Mundial de la Salud, para material parejo de un proveedor confiable, abre n envases de un lote de N:',
        { linea: ['n = 1 + √N'] }],
      ['Con un lote de 400 envases, la raíz da 20 y se abren 21. Para abrir a lo más 11, la raíz tiene que quedar en 10 o menos, y como 10 es positivo se puede elevar al cuadrado:',
        { linea: ['√N ≤ 10'] },
        { linea: ['N ≤ 100'] },
        'Con ese plan, abrir a lo más 11 envases alcanza para lotes de hasta 100.'],
    ],
    pregunta: {
      texto: 'Con el mismo plan, ¿para qué lotes basta abrir a lo más 16 envases?',
      opciones: [
        { id: 'c', texto: 'Lotes de hasta 225 envases', correcta: true },
        { id: 'sin', texto: 'Lotes de hasta 15 envases', error: 'TAL-SIN-CUADRAR', siFuera: 'Bien llegar a √N ≤ 15. Pero falta elevar al cuadrado: con 100 envases, √100 = 10, y se abren solo 11.' },
        { id: 'uno', texto: 'Lotes de hasta 256 envases', error: 'AL16', siFuera: 'Bien elevar al cuadrado. Pero antes hay que restar el 1: con 256 envases se abren 1 + 16 = 17.' },
      ],
      porque: '1 + √N ≤ 16 da √N ≤ 15, y como 15 es positivo se eleva: N ≤ 225. Con 225 envases se abren justo 16.',
    },
    fuente: 'OMS, Serie de Informes Técnicos 929 (2005), anexo 4: guía de muestreo de productos farmacéuticos, plan n = 1 + √N.',
    voz: 'Esto pasa de verdad: una raíz decide cuántos se revisan.',
  };

  const juego5dat = v => {
    const fin = 1 + v.k * v.k;
    return ejesRaiz({ K: -1, m: v.k, horizontal: true, x0: 0, x1: 11, y0: -1, y1: 4, cadaX: 1, rotRaiz: 'y = √(x − 1)', enRaiz: [8.6, 3.3], rotRecta: `y = ${f(v.k)}`, enRecta: [0.3, v.k + 0.35],
      tramo: [[1, 0], [fin, 0]],
      puntos: [{ x: 1, y: 0, color: 'f' }, { x: fin, y: 0, color: 'f', abierto: true }, { x: fin, y: v.k, color: 'i' }],
      alt: `√(x − 1) < ${f(v.k)}: la curva queda bajo la recta desde x = 1 hasta x = ${f(fin)}, sin incluir ${f(fin)}` });
  };
  const fig5 = o => ejesRaiz(Object.assign({ K: -1, m: -2, horizontal: true, x0: 0, x1: 12, y0: -3, y1: 4, rotRaiz: 'y = √(x − 1)', enRaiz: [9, 3.4], rotRecta: 'y = −2', enRecta: [0.3, -1.6] }, o));
  const rinec = {
    id: 'radical-inecuacion',
    titulo: 'Inecuación con radicales',
    pregunta: '¿Cómo se resuelve una desigualdad que tiene una raíz?',
    temas: ['Inecuaciones con radicales'],
    pieza: 'ejes',
    aprendizaje: 'Primero el dominio; con k ≥ 0, √u < k es 0 ≤ u < k²; con k negativo no se eleva al cuadrado: se compara directo.',
    actividad: 'Subir y bajar un nivel y ver dónde la raíz queda por debajo.',
    // Lee: el lado de un terreno y el radicando que no puede ser negativo; no dice qué pasa con un nivel negativo (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El terreno cuadrado', texto: 'En Juliaca, un terreno cuadrado de 400 m² tiene 20 m de lado: 20 por 20 da 400. Si el área es menor, el lado también es menor.',
          pieza: 'alg-absoluto', dibujo: { datos: { objeto: 'terreno', area: '400 m²', lado: '20 m' }, estado: {} }, ecuacion: ['20 · 20 = 400', SEP, '√400 = 20'] },
        { titulo: 'Lo de adentro', texto: 'Ningún número real al cuadrado da un negativo: √(−4) no es un número real. Lo de adentro de la raíz tiene que ser 0 o más. Una desigualdad con la letra dentro de una raíz es una inecuación irracional.',
          ecuacion: [{ raiz: [x, ' − 1'] }, ' < 2'] },
        { titulo: 'Qué mirar al jugar', texto: 'Sube y baja la recta turquesa. Mira dónde empieza y dónde termina el tramo violeta del eje: ahí la curva queda bajo la recta.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Resuelve √(x − 1) < k mirando dónde la curva queda bajo la recta y = k. En violeta, los x que cumplen.',
      mision: {
        texto: 'Haz que la solución sea [1; 5⟩.',
        logrado: v => v.k === 2,
        bien: 'Listo: con k = 2, la curva queda bajo la recta de 1 a 5.',
      },
      voz: 'Mira dónde empieza siempre el tramo violeta.',
      leyenda: [{ s: x, t: 'los números del eje' }, { s: RZ('√(x − 1)'), t: 'la curva de la raíz' }, { s: k, t: 'la altura de la recta' }],
      controles: [{ id: 'k', etiqueta: 'k', color: 'c-i', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 }],
      dibujo: v => ({ datos: juego5dat(v), estado: {} }),
      lectura: v => [{ raiz: [x, ' − 1'] }, ` < ${f(v.k)}: `, SOL(T(1, true, 1 + v.k * v.k, false))],
      minimo: 3,
      arrastres: [{ id: 'nivel', etiqueta: 'la altura k de la recta', color: 'c-i', donde: v => enPlano(juego5dat(v), 6, v.k), mover: (pt, v) => ({ k: deY(juego5dat(v), pt.y) }) }],
    },
    // Se conserva la Predice de antes (pregunta, correcta e ids de opción): el avance no la borra.
    predice: {
      pregunta: ['¿Qué valores de ', x, ' cumplen ', { raiz: [x, ' − 1'] }, ' ≥ −2?'],
      datos: ['√0 = 0, √1 = 1 y √4 = 2', '(−2)² = 4'],
      voz: 'Ahora el nivel es negativo. Piensa cuánto puede valer una raíz.',
      opciones: [
        { id: 'c', texto: '[1; +∞⟩', correcta: true },
        { id: 'todo', texto: 'ℝ', error: 'TAL-DOMINIO', siFuera: 'Bien ver que la raíz supera a −2. Pero con x = 0 queda √(−1), que no es real: la raíz existe desde x = 1.' },
        { id: 'cuadra', texto: '[5; +∞⟩', error: 'TAL-CUADRAR', siFuera: 'Bien querer elevar: (−2)² = 4. Pero −2 es negativo y así el sentido no se conserva: con x = 2, √1 = 1, que es mayor que −2.' },
        { id: 'vacio', texto: '∅', error: 'TAL-NEGATIVO', siFuera: 'Bien mirar el signo de −2. Pero una raíz vale 0 o más, y eso siempre es mayor que −2 donde la raíz existe.' },
      ],
      dibujo: { datos: Object.assign(plano2(0, 12, -3, 4), { curvas: [{ puntos: [[0, -2], [12, -2]], color: 'i', discontinua: true, rotulo: 'y = −2', en: [0.3, -1.6] }], puntos: [], alt: 'Ejes con la recta y = −2, sin la curva de la raíz' }), estado: {} },
      revelar: { datos: fig5({ tramo: [[1, 0], [12, 0]], puntos: [{ x: 1, y: 0, color: 'f', rotulo: '1' }], alt: 'La curva está siempre sobre y = −2: cumple todo el dominio, desde x = 1' }), estado: {} },
      coincide: 'Coincide: donde la raíz existe, vale 0 o más, y eso ya es mayor que −2.',
      noCoincide: 'Revisemos: la raíz existe desde x = 1, y ahí vale 0 o más, siempre mayor que −2. Antes de 1, no existe.',
    },
    mira: {
      haz: ['Compara la raíz con −2', 'Prueba elevar al cuadrado', 'Marca todo el dominio'],
      datos: fig5({ tramo: [[1, 0], [12, 0]], tramoDesde: 3, puntos: [{ x: 1, y: 0, color: 'f', rotulo: 'empieza en 1', desde: 1 }, { x: 2, y: 1, color: 'o', rotulo: '√1 = 1', desde: 2 }],
        alt: '√(x − 1) ≥ −2: la raíz existe desde 1 y nunca baja de 0; la solución es todo el dominio' }),
      voz: '¿Hace falta elevar al cuadrado? Miremos el signo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Dominio: lo de adentro no puede ser negativo.', ecuacion: [x, ' − 1 ≥ 0  ⇒  ', x, ' ≥ 1'] },
        { estado: { corte: 2 }, texto: 'Donde la raíz existe, vale 0 o más; y 0 ya es mayor que −2.', ecuacion: [{ raiz: [x, ' − 1'] }, ' ≥ 0 > −2'] },
        { estado: { corte: 2 }, texto: 'Elevar no sirve con un negativo: daría x − 1 ≥ 4, y dejaría fuera el 2, que sí cumple.', ecuacion: [{ raiz: ['2 − 1'] }, ' = 1 ≥ −2'] },
        { estado: { corte: 3 }, texto: 'Cumple todo el dominio.', ecuacion: ['S = [1; +∞⟩'] },
      ],
    },
    regla: {
      texto: 'Primero el dominio: lo de adentro de la raíz es 0 o más. Si el otro lado k es 0 o más, se eleva al cuadrado y el sentido se conserva. Si k es negativo, no se eleva: una raíz nunca es menor que un negativo, y siempre es mayor, en todo el dominio.',
      ecuacion: [{ raiz: ['u'] }, ' < k  ⇔  0 ≤ u < ', { sup: ['k', '2'] }, SEP, { raiz: [x, ' − 1'] }, ' < 3  ⇔  0 ≤ ', x, ' − 1 < 9', SEP, '1 ≤ ', x, ' < 10'],
      condicion: 'los dos lados son no negativos, para elevar al cuadrado.',
      voz: 'Primero el dominio; después, el signo del otro lado.',
      dibujo: { pieza: 'ejes', datos: ejesRaiz({ K: -1, m: 3, horizontal: true, x0: 0, x1: 12, y0: -1, y1: 4, cadaX: 1, rotRaiz: 'y = √(x − 1)', enRaiz: [4.2, 3.65], rotRecta: 'y = 3', enRecta: [0.6, 3.35],
        tramo: [[1, 0], [10, 0]], puntos: [{ x: 1, y: 0, color: 'f' }, { x: 10, y: 0, color: 'f', abierto: true }, { x: 10, y: 3, color: 'i' }],
        alt: '√(x − 1) < 3: desde x = 1 hasta x = 10, sin incluir 10' }), estado: {} },
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'ejes', voz: 'Primero el dominio; después mira el signo del otro lado.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'la incógnita; en los juegos, el número que se mueve o se prueba',
    a: 'el centro: el número fijo desde el que se mide la distancia',
    k: 'el número con que se compara: la distancia pedida, el límite o el otro lado de la raíz',
    u: 'lo que está dentro de las barras o de la raíz',
    v: 'el otro lado de una ecuación con raíz, √u = v',
    w: 'otra expresión dentro de barras, en |u| = |w|',
    p: 'un número de un ejercicio, como en |x − p| + |x − q|', q: 'un número de un ejercicio, como en |x − p| + |x − q|',
    m: 'un número de una identidad, como en (x + m)(x + n)', n: 'en «En el mundo» de la idea 5, los envases que se abren; en una identidad, un número',
    t: 'una letra auxiliar: en una ecuación en |x|, t = |x|; en «En el mundo» de la idea 2, la hora del día',
    N: 'en «En el mundo» de la idea 5, los envases del lote',
    y: 'la altura en los ejes: y = √(x + 7) es la curva, y = x + 1 la recta',
    b: 'un número que se prueba en |−3 + b| = |−3| + |b|',
  };
  const HISTORIA = {
    texto: 'Rafael Bombelli publicó en 1572 su Álgebra, pensada como una exposición más clara y cuidadosa de las reglas de su tiempo. Trabajar con radicales y con cantidades entonces dudosas lo obligaba a revisar cada operación. El valor absoluto moderno no es suyo, pero la necesidad sigue: elevar al cuadrado puede dejar candidatos que la ecuación de partida no acepta.',
    pregunta: '¿Toda operación se puede deshacer sin perder nada?',
    fuente: { titulo: 'O’Connor y Robertson, Rafael Bombelli — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Bombelli/' },
  };
  const GLOSARIO = [
    // Idea 1: valor absoluto, distancia y opuesto. Ninguno mide la distancia entre −3 y 2 (la predicción).
    { termino: 'valor absoluto', formas: ['valor absoluto', 'valores absolutos'], simbolo: '|u|', def: 'Distancia de un número al 0, sin su signo: nunca es negativo.',
      simple: 'Cuánto se aleja un número del cero, sin importar el lado.', ver: ['distancia', 'opuesto'],
      ejemplos: ['|−4| = 4 y |4| = 4.', '|0| = 0: el cero no se aleja de sí mismo.', '|2 − 9| = |−7| = 7.'] },
    { termino: 'distancia', formas: ['distancia', 'distancias'], def: 'Cuánto separa a dos números de la recta: la de x y a es |x − a|.',
      simple: 'Lo que mide una cinta entre dos puntos.', ver: ['valor absoluto'],
      ejemplos: ['De 1 a 4 hay 3.', 'De 4 a 1 también hay 3.', 'De −6 a −2 hay 4.'] },
    { termino: 'opuesto', formas: ['opuesto', 'opuestos'], def: 'Número a la misma distancia del 0, pero al otro lado: para u es −u.',
      simple: 'El mismo número con el otro signo.', ver: ['valor absoluto'],
      ejemplos: ['El opuesto de 3 es −3.', 'El opuesto de −8 es 8.', 'El opuesto de 0 es 0.'] },
    // Idea 2: centro, caso y candidato. Ninguno dice qué pasa con una distancia negativa (la predicción).
    { termino: 'centro', def: 'Número desde el que se mide la distancia: en |x − a| = k, es a.',
      simple: 'El punto fijo desde donde se mide.', ver: ['distancia'],
      ejemplos: ['En |x − 7| = 2, es 7.', 'En |x + 1| = 4, es −1.', 'En |x| = 3, es 0.'] },
    { termino: 'caso', formas: ['caso', 'casos'], def: 'Cada posibilidad que se resuelve aparte: en |u| = k, uno es u = k y otro, u = −k.',
      simple: 'Cada camino que se revisa por separado.', ver: ['candidato'],
      ejemplos: ['|x| = 6 tiene los casos x = 6 y x = −6.', 'Un caso puede no dar ningún número.', 'Cada caso da un candidato.'] },
    { termino: 'candidato', formas: ['candidato', 'candidatos'], def: 'Valor que sale de los pasos y todavía no se comprobó en la ecuación de partida.',
      simple: 'Un valor que todavía tiene que pasar la prueba.', ver: ['caso'],
      ejemplos: ['En |x| = 2x − 3, el 1 es candidato y no cumple.', 'x² = 4 da los candidatos 2 y −2.', 'Si cumple, deja de ser candidato: es solución.'] },
    // Idea 3: tolerancia y desviación. Ninguno resuelve |x − 1| > 3 (la predicción).
    { termino: 'tolerancia', formas: ['tolerancia', 'tolerancias'], def: 'Cuánto puede apartarse una medida del valor pedido, para arriba o para abajo.',
      simple: 'El margen que se permite.', ver: ['desviación'],
      ejemplos: ['Bolsas de 1000 g con tolerancia de 10 g.', 'Un tornillo de 5 mm con tolerancia de 0,1 mm.', 'Una varilla de 80 cm con 0,5 cm.'] },
    { termino: 'desviación', formas: ['desviación', 'desviaciones'], def: 'Cuánto se aparta un valor x de otro a: |x − a|.',
      simple: 'Cuánto se pasó o cuánto le faltó.', ver: ['tolerancia'],
      ejemplos: ['1004 g se aparta 4 g de 1000 g.', '996 g también: |996 − 1000| = 4.', 'Una desviación nunca es negativa.'] },
    // Idea 4: ecuación irracional, elevar al cuadrado y solución extraña. Ninguno resuelve √(x + 6) = x (la predicción).
    { termino: 'ecuación irracional', formas: ['ecuación irracional', 'ecuaciones irracionales'], def: 'Ecuación con la incógnita dentro de una raíz.',
      simple: 'Una ecuación con la letra bajo una raíz.', ver: ['elevar al cuadrado'],
      ejemplos: ['√(x + 3) = x − 3 lo es.', '√x + √(x + 5) = 5 también.', '√2 · x = 4 no: la x no está dentro de la raíz.'] },
    { termino: 'elevar al cuadrado', formas: ['elevar al cuadrado', 'eleva al cuadrado', 'elevo al cuadrado', 'se eleva al cuadrado'], def: 'Multiplicar cada lado por sí mismo: quita una raíz, pero puede traer candidatos de más.',
      simple: 'Multiplicar algo por sí mismo.', ver: ['solución extraña'],
      ejemplos: ['5 elevado al cuadrado da 25.', 'x = 4 pasa a x² = 16, que también acepta −4.', '√(x + 1) = 2 pasa a x + 1 = 4.'] },
    { termino: 'solución extraña', formas: ['solución extraña', 'soluciones extrañas'], def: 'Candidato que sale al elevar al cuadrado y no cumple la ecuación de partida.',
      simple: 'Un valor que sale en las cuentas pero no sirve.', ver: ['candidato'],
      ejemplos: ['En √(x + 2) = x, el −1.', 'En √x = x − 2, el 1.', 'Se descubre al reemplazar en la de partida.'] },
    // Idea 5: inecuación irracional y no negativo. Ninguno resuelve √(x − 1) ≥ −2 (la predicción).
    { termino: 'inecuación irracional', formas: ['inecuación irracional', 'inecuaciones irracionales'], def: 'Desigualdad con la incógnita dentro de una raíz.',
      simple: 'Una comparación con la letra bajo una raíz.', ver: ['ecuación irracional'],
      ejemplos: ['√(x − 1) < 2 lo es.', '√x ≥ 3 también.', '√(x + 3) > √(5 − x) también.'] },
    { termino: 'no negativo', formas: ['no negativo', 'no negativos', 'no negativa', 'no negativas'], def: 'Que es 0 o mayor que 0.',
      simple: 'Cero o positivo.', ver: ['valor absoluto'],
      ejemplos: ['El 0 y el 5 lo son; el −1, no.', 'Una raíz cuadrada siempre lo es.', 'Un valor absoluto también.'] },
  ];

  // ---------- Laboratorio (mesas sin misión) ----------
  // Mesa 1 (ideas 2 y 3): centro, distancia y las cinco relaciones (=, <, ≤, >, ≥), con k = 0 incluido.
  const conjuntoAbs = (c, rad, rel) => {
    if (rad < 0) return rel === '=' || rel === '≤' || rel === '<' ? '∅' : 'ℝ';
    if (rad === 0) return rel === '=' || rel === '≤' ? `{${f(c)}}` : rel === '<' ? '∅' : rel === '≥' ? 'ℝ' : conjunto([{ a: null, b: c }, { a: c, b: null }]);
    const lo = c - rad, hi = c + rad;
    if (rel === '=') return `{${f(lo)}; ${f(hi)}}`;
    if (rel === '≤' || rel === '<') return conjunto(adentroI(lo, hi, rel === '≤'));
    return conjunto(afueraI(lo, hi, rel === '≥'));
  };
  const conjDist = v => {
    const c = v.a, rad = v.k, lo = c - rad, hi = c + rad, rel = v.rel;
    if (rel === '=') return rad ? [{ tipo: 'punto', x: lo }, { tipo: 'punto', x: hi }] : [{ tipo: 'punto', x: c }];
    if (rel === '<' || rel === '≤') return rad ? [{ tipo: 'intervalo', a: lo, b: hi, ca: rel === '≤', cb: rel === '≤' }] : rel === '≤' ? [{ tipo: 'punto', x: c }] : [];
    return [{ tipo: 'intervalo', a: null, b: lo, cb: rel === '≥' }, { tipo: 'intervalo', a: hi, b: null, ca: rel === '≥' }];
  };
  const rectaRel = v => recta(-10, 10, [
    { tipo: 'punto', x: v.a, color: 'o', rotulo: 'a', fila: 0 },
    ...(v.k ? [{ tipo: 'distancia', a: v.a - v.k, b: v.a, color: 'i', rotulo: 'k', fila: 1 }, { tipo: 'distancia', a: v.a, b: v.a + v.k, color: 'i', rotulo: 'k', fila: 1 }] : []),
    ...conjDist(v).map((e, j) => Object.assign(e, { color: 'f', fila: 2, rotulo: j ? '' : 'cumplen' })),
  ], `Centro ${f(v.a)}, distancia ${f(v.k)}: |x − a| ${v.rel} k da ${conjuntoAbs(v.a, v.k, v.rel)}`, { filas: 2 });
  // El mayor k (de 0 a 5) que deja fuera al 0 con |x − a| ≤ k, para algún centro a de −5 a 5.
  const MAX_K_SIN_CERO = Math.max(...[0, 1, 2, 3, 4, 5].filter(rr => [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].some(c => Math.abs(c) > rr)));
  // Mesa 2 (idea 2): la V y = |2x − 1| contra una recta y = m x + c. Con m = ±2 la recta es paralela a un brazo: puede
  // quedar un corte, ninguno o infinitos.
  const V = w => Math.abs(2 * w - 1);
  const cortesMC = (m, c) => {
    if ((m === 2 && c === -1) || (m === -2 && c === 1)) return null;     // la recta coincide con un brazo
    const cand = [];
    if (m !== 2) cand.push(Q(c + 1, 2 - m));
    if (m !== -2) cand.push(Q(1 - c, 2 + m));
    const ok = cand.filter(z => m * val(z) + c >= -1e-12);
    return ok.filter((z, i) => ok.findIndex(w => mismo(w, z)) === i);
  };
  const recortar = (m, c, lo, hi) => {
    let u0 = -4, u1 = 4;
    if (m) { const s = (lo - c) / m, w = (hi - c) / m; u0 = Math.max(u0, Math.min(s, w)); u1 = Math.min(u1, Math.max(s, w)); }
    return [[u0, m * u0 + c], [u1, m * u1 + c]];
  };
  const lineaTxt = (m, c) => `y = ${m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : `${f(m)}x`}${c ? `${m ? (c > 0 ? ' + ' : ' − ') : c < 0 ? '−' : ''}${f(Math.abs(c))}` : m ? '' : '0'}`;
  const ejesVM = vs => {
    const vpts = [];
    for (let j = 0; j <= 40; j++) { const w = -4 + j * 8 / 40; vpts.push(V(w) <= 9 ? [w, V(w)] : null); }
    const sol = cortesMC(vs.m, vs.c), seg = recortar(vs.m, vs.c, -8, 9);
    const fin = seg[1][0] > 2.5 ? seg[1] : seg[0];
    return {
      x: { min: -4, max: 4, paso: 1, nombre: 'x', decimales: 0, color: 'f' },
      y: { min: -8, max: 9, paso: 2, cada: 2, nombre: 'y', decimales: 0 },
      curvas: [{ puntos: vpts, color: 'o', rotulo: 'y = |2x − 1|', en: [-3.3, 7.6] }, { puntos: seg, color: 'i', rotulo: lineaTxt(vs.m, vs.c), en: [fin[0], Math.max(-7, Math.min(7.5, fin[1]))] }],
      puntos: (sol || []).map(z => ({ x: val(z), y: vs.m * val(z) + vs.c, color: 'f', rotulo: fr(z) })),
      alt: `La V y = |2x − 1| y la recta ${lineaTxt(vs.m, vs.c)}: ${sol ? `${sol.length} cortes` : 'coinciden en un brazo'}`,
    };
  };
  // Mesa 3 (idea 5): la raíz bajo un nivel, ahora también con k = 0 o negativo.
  const largoRaiz = kk => (kk > 0 ? kk * kk : null);
  const ejesNivel = v => ejesRaiz({ K: -1, m: v.k, horizontal: true, x0: 0, x1: 11, y0: -2, y1: 4, rotRaiz: 'y = √(x − 1)', enRaiz: [8.6, 3.3], rotRecta: `y = ${f(v.k)}`, enRecta: [0.3, v.k + 0.35],
    tramo: v.k > 0 ? [[1, 0], [1 + v.k * v.k, 0]] : undefined, puntos: [{ x: 1, y: 0, color: v.k > 0 ? 'f' : null, rotulo: '1' }],
    alt: `√(x − 1) < ${f(v.k)}: ${v.k > 0 ? `desde 1 hasta ${f(1 + v.k * v.k)}, sin incluirlo` : 'ningún x'}` });
  // Mesa 3D (Mesa 8, 22 dic; ideas 1 a 4): |x − a| es la distancia sobre la línea y la raíz, la distancia en el espacio. Los
  // números salen de nucleo/alcance3d.js. Todo queda a la derecha del 0 (Predice 1) y ningún texto habla de negativos.
  const AL3 = v => Alcance().calcular(v);
  const RAIZ3D = q => ({ raiz: [K(Alcance().num(q.s)), `² + ${f(q.d)}² + ${f(q.h)}²`] });
  const LAB = [
    {
      id: 'alcance-calle', titulo: 'Hasta dónde llega', pieza: 'alg-alcance-3d',
      consigna: 'Mueve x, d y h, y gira la vista. En el sismo, h es la profundidad. Los objetos se ven agrandados.',
      controles: [
        { id: 'caso', etiqueta: 'Caso', opciones: [{ valor: 'antena', texto: 'Wifi' }, { valor: 'dron', texto: 'Dron' }, { valor: 'cable', texto: 'Cable' }, { valor: 'sismo', texto: 'Sismo' }] },
        { id: 'x', etiqueta: 'x', color: 'c-f', min: 0, max: 16, paso: 0.5, inicio: 3, decimales: 1, auto: { velocidad: 1, modo: 'rebota' } },
        { id: 'd', etiqueta: 'd, separación', min: 0, max: 8, paso: 1, inicio: 4, decimales: 0 },
        { id: 'h', etiqueta: 'h, altura', min: 1, max: 9, paso: 1, inicio: 4, decimales: 0 },
      ],
      leyenda: [{ s: x, t: 'el lugar en la línea, medido desde 0' }, { s: a, t: 'el punto de la línea que queda enfrente' },
        { s: 'R', t: 'el alcance o el largo del cable' }],
      dibujo: v => ({ datos: Alcance().escena(v).datos, estado: {} }),
      lectura: v => {
        const q = AL3(v);
        // Con unidad, salvo donde la lectura pasaría de 12 palabras (la estaca en el río y el «casi igual»).
        const u = q.enRio && q.rel !== '>' ? '' : ` ${q.u}`, cola = q.rel === '=' ? u : q.casi ? `, algo ${q.casi}` : ` ${q.rel} ${q.R}${u}`;
        return [RAIZ3D(q), q.exacta ? ' = ' : ' ≈ ', RZ(Alcance().num(q.D)), `${cola}: ${q.estado}`];
      },
      invitaciones: [
        { texto: 'Wifi: guarda dos puntos de la vereda a 9 m justos de la antena, sin moverla.',
          logrado: (v, g) => { const j = w => w.caso === 'antena' && AL3(w).D2 === 81; return j(v) && (g || []).some(w => j(w) && AL3(w).x !== AL3(v).x && w.d === v.d && w.h === v.h); },
          testigo: [{ caso: 'antena', x: 4, d: 4, h: 7 }, { caso: 'antena', x: 12, d: 4, h: 7 }],
          pista: 'Con d = 4 y h = 7, busca a un lado y al otro de a.',
          bien: 'Están a la misma distancia de a, uno a cada lado.' },
        { texto: 'Wifi: mueve la antena hasta que un solo punto de la vereda reciba señal.',
          logrado: v => v.caso === 'antena' && AL3(v).r2 === 0,
          pista: 'Pon la antena sobre la vereda y súbela.',
          bien: 'Solo queda a, justo debajo de la antena: la altura ya es igual al alcance.' },
        { texto: 'Dron: súbelo a 9 m sin perder la señal con el control en x = 1.',
          logrado: v => v.caso === 'dron' && v.h === 9 && AL3(v).x === 1 && AL3(v).D2 <= 121,
          pista: 'Con más altura, la separación tiene que ser menor: baja d.',
          bien: 'Con h = 9, la separación no puede pasar de 2 m.' },
        { texto: 'Cable: déjalo tenso, con la estaca en tierra firme.',
          logrado: v => v.caso === 'cable' && AL3(v).D2 === 81 && AL3(v).sirven.includes(AL3(v).x),
          pista: 'Prueba d = 4 y h = 7. El río ocupa de 0 a 3.',
          bien: 'La raíz vale 9, el largo del cable, y la estaca está fuera del río.' },
        { texto: 'Sismo: con h = 8, aleja la carretera hasta que no se sienta en ningún punto.',
          logrado: v => v.caso === 'sismo' && v.h === 8 && AL3(v).r2 < 0,
          pista: 'Aumenta d y mira el punto a, el más cercano.',
          bien: 'En a ya pasa de 10 km. En un sismo real no hay un borde exacto.' },
      ],
    },
    {
      id: 'distancia-libre', titulo: 'Centro, distancia y relación', pieza: 'recta',
      consigna: 'Arrastra el centro a y la distancia k, y elige la relación. En violeta, los x que cumplen.',
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-o', min: -5, max: 5, paso: 1, inicio: 1, decimales: 0 },
        { id: 'k', etiqueta: 'k', color: 'c-i', min: 0, max: 5, paso: 1, inicio: 3, decimales: 0 },
        { id: 'rel', etiqueta: 'Relación', opciones: ['≤', '<', '=', '≥', '>'].map(t => ({ valor: t, texto: `${t} k` })) },
      ],
      dibujo: v => ({ datos: rectaRel(v), estado: {} }),
      lectura: v => [...absX(v.a), ` ${v.rel} ${f(v.k)}: `, SOL(conjuntoAbs(v.a, v.k, v.rel))],
      arrastres: [
        { id: 'centro', etiqueta: 'el centro a', color: 'c-o', donde: v => enRecta(rectaRel(v), v.a, 0), mover: (pt, v) => ({ a: deRecta(rectaRel(v), pt.x) }) },
      ],
      invitaciones: [
        { texto: 'Haz que la solución sea un solo número.',
          logrado: v => /^\{[^;]*\}$/.test(conjuntoAbs(v.a, v.k, v.rel)),
          bien: 'Distancia cero: solo el centro está a 0 de sí mismo.' },
        { texto: 'Consigue que la solución sea [−4; 2].',
          logrado: v => conjuntoAbs(v.a, v.k, v.rel) === conjuntoAbs(-1, 3, '≤'),
          bien: 'Centro −1 y distancia 3: |x + 1| ≤ 3.' },
        { texto: 'Haz que todos los reales cumplan.',
          logrado: v => conjuntoAbs(v.a, v.k, v.rel) === 'ℝ',
          bien: 'Toda distancia es 0 o más: nadie queda fuera.' },
        { texto: 'Con ≤ k, busca el mayor k que todavía deje fuera al 0.',
          logrado: v => v.rel === '≤' && Math.abs(v.a) > v.k && v.k === MAX_K_SIN_CERO,
          bien: 'El 0 está a |a| del centro: k tiene que quedar por debajo.' },
      ],
    },
    {
      id: 'v-y-recta', titulo: 'La V contra cualquier recta', pieza: 'ejes',
      consigna: 'Sube la recta por su corte con el eje y o inclínala por su punto en x = 2. Cada corte resuelve |2x − 1| = mx + c.',
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-i', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'c', etiqueta: 'c', color: 'c-i', min: -4, max: 4, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => ({ datos: ejesVM(v), estado: {} }),
      lectura: v => { const s = cortesMC(v.m, v.c); return [`${lineaTxt(v.m, v.c)}: `, s ? SOL(`S = ${llaves(s)}`) : 'infinitas soluciones']; },
      arrastres: [
        { id: 'intercepto', etiqueta: 'corte con el eje y: cambia c', color: 'c-i', donde: v => enPlano(ejesVM(v), 0, v.c), mover: (pt, v) => ({ c: deY(ejesVM(v), pt.y) }) },
        { id: 'pendiente', etiqueta: 'punto en x = 2: cambia la pendiente m', color: 'c-i', donde: v => enPlano(ejesVM(v), 2, 2 * v.m + v.c), mover: (pt, v) => ({ m: (deY(ejesVM(v), pt.y) - v.c) / 2 }) },
      ],
      invitaciones: [
        { texto: 'Haz que la recta no corte la V: ninguna solución.',
          logrado: v => { const s = cortesMC(v.m, v.c); return !!s && s.length === 0; },
          bien: 'Los candidatos salen, pero ninguno cumple en la de partida.' },
        { texto: 'Consigue exactamente una solución.',
          logrado: v => { const s = cortesMC(v.m, v.c); return !!s && s.length === 1; },
          bien: 'Un candidato pasó la prueba; el otro tenía el lado derecho negativo.' },
        { texto: 'Haz que la recta se monte sobre un brazo de la V.',
          logrado: v => cortesMC(v.m, v.c) === null,
          bien: 'Infinitas soluciones: cada punto del brazo es un corte.' },
        { texto: 'Busca una recta que corte la V en x = −1.',
          logrado: v => { const s = cortesMC(v.m, v.c); return !!s && s.some(z => val(z) === -1); },
          bien: '|2 · (−1) − 1| = 3: la recta pasa por (−1; 3).' },
      ],
    },
    {
      id: 'raiz-nivel', titulo: 'La raíz bajo un nivel', pieza: 'ejes',
      consigna: 'Sube y baja la recta y = k, también por debajo del eje x. En violeta, los x con √(x − 1) < k.',
      controles: [{ id: 'k', etiqueta: 'k', color: 'c-i', min: -1, max: 3, paso: 1, inicio: 2, decimales: 0 }],
      dibujo: v => ({ datos: ejesNivel(v), estado: {} }),
      lectura: v => [{ raiz: [x, ' − 1'] }, ` < ${f(v.k)}: `, SOL(v.k > 0 ? T(1, true, 1 + v.k * v.k, false) : '∅')],
      arrastres: [{ id: 'nivel', etiqueta: 'la altura k de la recta', color: 'c-i', donde: v => enPlano(ejesNivel(v), 6, v.k), mover: (pt, v) => ({ k: deY(ejesNivel(v), pt.y) }) }],
      invitaciones: [
        { texto: 'Haz que ningún x cumpla √(x − 1) < k.',
          logrado: v => largoRaiz(v.k) === null,
          bien: 'Una raíz nunca baja de 0: con k de 0 o menos no hay x.' },
        { texto: 'Haz que la solución sea [1; 2⟩.',
          logrado: v => largoRaiz(v.k) === 1,
          bien: 'Con k = 1, elevar da x − 1 < 1: de 1 hasta 2.' },
        { texto: 'Busca el k con la solución más larga.',
          logrado: v => largoRaiz(v.k) === Math.max(...[-1, 0, 1, 2, 3].map(largoRaiz)),
          bien: 'La solución crece con k²: de 1 hasta 10.' },
      ],
    },
  ];
  const IDEAS = [distancia, casos, inecAbs, rext, rinec];
  const LAB_IDEAS = { 'alcance-calle': ['distancia', 'casos-absoluto', 'inecuacion-absoluto', 'radical-ecuacion'], 'distancia-libre': ['casos-absoluto', 'inecuacion-absoluto'], 'v-y-recta': ['casos-absoluto'], 'raiz-nivel': ['radical-inecuacion'] };
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (etapa-delegada,
  // reglas 8 y 15; regla resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el
  // resto entre 4 no cambia). La prueba propia lo comprueba en 400 semillas.
  const normal = t => plano(t).replace(/\s+/g, ' ').replace(/^Resuelve /, '¿Qué valores de x cumplen ').replace(/[.?]$/, '').trim();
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
  return {
    unidad: 'algebra.valor-absoluto-y-radicales',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-absoluto.js',
      '/nucleo/alcance3d.js', '/nucleo/kit/piezas/alg-alcance-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/contenido/escenas/algebra/valor-absoluto-y-radicales.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LAB,
    glosario: GLOSARIO,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
  };
});
