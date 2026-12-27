/*
 * Teoría de «Transformaciones y series trigonométricas» (trigonometria.transformaciones-trigonometricas), para 5.º de
 * secundaria y preuniversitario. Fuente del contenido: la propuesta docs/etapa17/propuesta-trigonometria.md (Etapa 17,
 * 10 dic 2026; Gerson delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y
 * rigurosa: transformar es cambiar la forma de una expresión sin cambiar su valor ni dónde existe.
 *
 * Seis ideas: `flechas-rombo` (suma de dos senos o de dos cosenos a producto: el doble de la razón de la semisuma por el
 * coseno de la semidiferencia), `restas-producto` (la resta de senos cruza las razones; la de cosenos lleva dos senos y un
 * menos), `cocientes` (al transformar arriba y abajo aparece un factor común, que se cancela solo donde no vale cero),
 * `producto-suma` (el doble de un producto es la suma o la resta de las razones del ángulo suma y del ángulo diferencia),
 * `cadena-flechas` (n senos o cosenos con paso constante) y `doblar-y-doblar` (un producto de cosenos con ángulos que se
 * doblan se reduce con un seno de ayuda).
 * Objeto de cada primera pantalla (pieza trig-pos, sin cambios; dibujos de prueba): la rueda de la fortuna de radio 1 con
 * dos canastillas P y Q y su punto medio M (ideas 1 y 3), la rueda de una bicicleta volteada con dos reflectores (ideas 2
 * y 4), la rueda de la fortuna con n canastillas (idea 5) y con tres focos (idea 6).
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, «colores por dirección»):
 *   - carmín (h): los ángulos: α, β, x, sus arcos, la semisuma, la semidiferencia y los puntos P y Q que los marcan;
 *   - naranja (o): lo vertical: la altura de una canastilla (un seno);
 *   - turquesa (i): lo horizontal: el avance de una canastilla (un coseno);
 *   - violeta (f): lo que se pide (la respuesta);
 *   - tinta: M, O, la línea PQ, el rayo OM, n, r, E, ejes y objetos.
 *   Verde: no se usa. Lo comprueba transformaciones-trigonometricas.test.js.
 * Letras (propuesta §5, campo `letras`): α el primer ángulo (en una lista, el primero); β el segundo; u el último de una
 * lista; x el ángulo de una expresión con una sola letra; P y Q las canastillas o los reflectores; M su punto medio; O
 * el centro; n cuántos términos o factores; r el paso constante; E la expresión.
 * Lo que no entra: resolver ecuaciones, a sen x + b cos x, arco mitad y triple, series infinitas, ley de senos.
 * Lo que se da por sabido y va en Datos cada vez: sen(α ± β), cos(α ± β) y sen 2x = 2 sen x cos x (sus unidades todavía
 * no pasaron el contrato).
 * Errores: TR16 (parcial, docs/investigacion/trigonometria-ideas-erroneas.md); PROD-EXACTO es TT-01 de Weber (2005),
 * parcial (docs/investigacion/etapas-17-20/trigonometria.transformaciones-trigonometricas.md, por verificar); los demás
 * TRF-*, PS-*, SUM-* y PROD-* son hipótesis de aula (propuesta, decisión 8).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: una suma de senos o cosenos se vuelve producto (y al revés) leyendo dos ángulos: la semisuma y la semidiferencia.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: transforma sumas y restas en productos, simplifica cocientes diciendo dónde existen, abre
 *     productos, suma una lista con paso constante y reduce un producto de cosenos que se doblan.
 *   Orden de atención: 1.º el objeto (la rueda con P y Q) · 2.º el punto medio M · acción: mover una canastilla.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué sen α + sen β no es sen(α + β), y de dónde salen el 2, la semisuma y la semidiferencia?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-pos.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-pos']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TPOS) {
  'use strict';

  // ======================= Ayudas (Etapa 17) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180;
  const S = g => Math.sin(rad(g)), C = g => Math.cos(rad(g));
  const fx = (v, d = 2) => Kit.formatear(Math.abs(v) < 5e-10 ? 0 : v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const AL = dH('α'), BE = dH('β'), X = dH('x');
  // «=» si el número se ve entero con dos decimales; si no, «≈».
  const igu = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? '=' : '≈');
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const par = t => (String(t).startsWith('−') ? `(${t})` : String(t));
  // La semisuma y la semidiferencia, como fracciones de la ecuación.
  const SEMIS = { frac: [[AL, ' + ', BE], '2'] }, SEMID = { frac: [[AL, ' − ', BE], '2'] };
  // Números exactos (n/d)·√r, con r sin cuadrados: los valores notables y sus productos.
  function EX(n, d = 1, r = 1) {
    if (n === 0) return { n: 0, d: 1, r: 1 };
    let k = 1;
    for (let p = 2; p * p <= r; p++) while (r % (p * p) === 0) { r /= p * p; k *= p; }
    n *= k; if (d < 0) { n = -n; d = -d; }
    const m = mcd(n, d);
    return { n: n / m, d: d / m, r };
  }
  const exM = (...xs) => xs.reduce((a, b) => EX(a.n * b.n, a.d * b.d, a.r * b.r));
  const exV = a => a.n / a.d * Math.sqrt(a.r);
  const exT = a => (a.n === 0 ? '0' : `${a.n < 0 ? '−' : ''}${Math.abs(a.n) === 1 && a.r > 1 ? '' : Math.abs(a.n)}${a.r > 1 ? '√' + a.r : ''}${a.d > 1 ? '/' + a.d : ''}`);
  const exN = a => EX(-a.n, a.d, a.r);
  // El valor exacto de sen o cos en un ángulo notable (múltiplo de 30° o de 45°); null si no lo es.
  function NOT(fn, g) {
    const v = (fn === 'sen' ? S : C)(g), s = v < 0 ? -1 : 1, a = Math.abs(v), es = w => Math.abs(a - w) < 1e-9;
    return es(0) ? EX(0) : es(0.5) ? EX(s, 2) : es(Math.SQRT2 / 2) ? EX(s, 2, 2) : es(Math.sqrt(3) / 2) ? EX(s, 2, 3) : es(1) ? EX(s) : null;
  }
  const otra = fn => (fn === 'sen' ? 'cos' : 'sen');
  const nx = k => (k === 1 ? 'x' : `${k}x`);
  function azar(sem) {
    let q = (sem * 2654435761 + 1717171) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja). Cada distractor es
  // [id, texto, código de error, explicación]. Cada error cambia un solo rasgo de la correcta: si entraran todos, la
  // correcta sería la «central» (la más parecida a todas) y se adivinaría por la forma. Por eso se eligen 3 o 4 con los
  // que no lo es (la misma medida que nucleo/probar-generador.js, «fugas»); la elección depende solo de los textos.
  const trozos = t => String(t).replace(/[()[\]]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  const esCentral = ts => { const sc = ts.map(a => ts.reduce((t, b) => t + distancia(a, b), 0)), m = Math.min(...sc); return sc[0] === m && sc.filter(x => x === m).length === 1; };
  // Valor de un texto numérico en grados («2 sen 60° cos 40°», «(√3 + 1)/4», «sen 80° / 8»); NaN si lleva letras. Solo
  // sirve para que la correcta no quede casi siempre como la mayor o la menor; las cuentas se comprueban aparte (juez.js).
  function valorTxt(t) {
    if (/[xαβπ…]/.test(t)) return NaN;
    const s = String(t).replace(/−/g, '-').replace(/\s+/g, ''); let i = 0;
    const FN = { sen: S, cos: C, tan: g => S(g) / C(g), cot: g => C(g) / S(g) };
    const numero = () => { const m = /^\d+(?:,\d+)?/.exec(s.slice(i)); if (!m) throw new Error('número'); i += m[0].length; return parseFloat(m[0].replace(',', '.')); };
    function factor() {
      if (s[i] === '-') { i++; return -factor(); }
      if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error(')'); i++; return v; }
      if (s[i] === '√') { i++; return Math.sqrt(numero()); }
      const f = /^(sen|cos|tan|cot)(²)?/.exec(s.slice(i));
      if (f) {
        i += f[0].length; let g;
        if (s[i] === '(') { i++; g = expr(); if (s[i] === '°') i++; if (s[i] !== ')') throw new Error(')'); i++; } else { g = numero(); if (s[i] !== '°') throw new Error('°'); i++; }
        const v = FN[f[1]](g); return f[2] ? v * v : v;
      }
      return numero();
    }
    function term() { let v = factor(); for (;;) { if (s[i] === '·') { i++; v *= factor(); } else if (s[i] === '/') { i++; v /= factor(); } else if (i < s.length && /[\d(√sct]/.test(s[i])) v *= factor(); else return v; } }
    function expr() { let v = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; v = o === '+' ? v + term() : v - term(); } return v; }
    try { const v = expr(); return i === s.length && Number.isFinite(v) ? v : NaN; } catch (e) { return NaN; }
  }
  const esExtremo = ts => { const v = ts.map(valorTxt); return v.every(Number.isFinite) && (v[0] === Math.max(...v) || v[0] === Math.min(...v)); };
  function opcionesTR(correcta, distractores) {
    const vistos = new Set([correcta]), ds = [];
    for (const d of distractores) {
      if (!d || d[1] === null || d[1] === undefined || vistos.has(d[1])) continue;
      vistos.add(d[1]);
      ds.push({ id: d[0], texto: d[1], error: d[2], siFuera: d[3] });
    }
    const combos = [];
    for (const k of [4, 3]) { const rec = (i, act) => { if (act.length === k) { combos.push(act); return; } for (let j = i; j < ds.length; j++) rec(j + 1, act.concat([ds[j]])); }; rec(0, []); }
    const sinFuga = c => !esCentral([correcta, ...c.map(d => d.texto)]), ambos = combos.filter(c => sinFuga(c) && !esExtremo([correcta, ...c.map(d => d.texto)]));
    const buenos = ambos.length ? ambos : combos.filter(sinFuga);
    let h = 7; for (const ch of correcta + ds.map(d => d.texto).join('|')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const elegidos = buenos.length ? buenos[h % buenos.length] : ds.slice(0, 4);
    return [{ id: 'c', texto: correcta, correcta: true }, ...ds.filter(d => elegidos.includes(d))];
  }
  // Un caso de «Ahora tú» que no repite un ejemplo, la predicción ni «Así se resuelve» de su idea.
  const firma = x => Kit.plano(x).replace(/\s+/g, ' ').trim();
  // La expresión de una pregunta, sin su envoltura: «Escribe sen 70° + sen 30° como producto.» y «¿Qué producto es igual a
  // sen 70° + sen 30°?» son el mismo caso.
  const nucleoE = x => firma(x).replace(/^(?:Escribe |Calcula (?:E = )?|Simplifica E = |¿Qué (?:producto|suma|resta|tangente) es igual a |¿Cuánto vale (?:E = )?|¿A qué es igual )/, '').replace(/(?: como (?:producto|suma))?[.?]$/, '');
  function sinRepetir(caso, sem, idea) {
    const previos = new Set((idea.ejemplos || []).map(e => nucleoE(e.enunciado)).concat([nucleoE(idea.predice.pregunta)]));
    if (idea.resuelve) for (let s = 0; s < 12; s++) previos.add(nucleoE(idea.resuelve.generar(s).enunciado));
    for (let i = 0; i < 300; i++) {
      const c = caso(azar(sem * 7 + 17 + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(nucleoE(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }
  const ciclo = (xs, sem) => xs[((sem % xs.length) + xs.length) % xs.length];

  // ---------- Figuras: una rueda de radio 1 con puntos en su aro (pieza trig-pos) ----------
  const VR = { x: [-1.6, 1.6], y: [-1.45, 1.35] };
  const ladoDe = g => (C(g) >= -1e-9 ? (S(g) >= -1e-9 ? 'ne' : 'se') : (S(g) >= -1e-9 ? 'no' : 'so'));
  const enAro = (g, rotulo, extra = {}) => Object.assign({ x: C(g), y: S(g), color: 'h', rotulo, lado: ladoDe(g) }, extra);
  const giro = (de, a, r, rotulo, extra = {}) => Object.assign({ de, a, r, espiral: 0, flecha: false, color: 'h', rotulo }, extra);
  // La altura de un punto: del diámetro horizontal al punto (naranja). El avance: del diámetro vertical al punto (turquesa).
  const altura = (x, y, extra = {}) => (Math.abs(y) < 1e-9 ? [] : [Object.assign({ de: [x, 0], a: [x, y], color: 'o' }, extra)]);
  const avance = (x, y, extra = {}) => (Math.abs(x) < 1e-9 ? [] : [Object.assign({ de: [0, y], a: [x, y], color: 'i' }, extra)]);
  const medio = (a, b) => [(C(a) + C(b)) / 2, (S(a) + S(b)) / 2];
  const RUEDA = (tipo, extra = {}) => Object.assign({ ventana: VR, nombres: ['', ''], numeros: 0, objeto: { tipo, r: 1 } }, extra);
  const fig = datos => ({ pieza: 'trig-pos', datos, estado: {} });
  // Las manijas del juego: un punto del aro que gira (geometría de trig-plano, que trig-pos reexporta).
  const manija = (id, etiqueta, datosDe, clave) => ({ id, etiqueta, color: 'c-h',
    donde: val => TPOS.enPx(datosDe(val), C(val[clave]), S(val[clave])),
    mover: (pt, val) => ({ [clave]: TPOS.anguloDe(datosDe(val), pt, { cerca: val[clave] }) }) });
  // Valores notables que van en Datos.
  const DN = {
    not: 'sen 30° = cos 60° = 1/2; sen 45° = cos 45° = √2/2; sen 60° = cos 30° = √3/2.',
    ejes: 'sen 90° = 1, cos 90° = 0, sen 180° = 0 y cos 180° = −1.',
    par: 'cos(−x) = cos x y sen(−x) = −sen x.',
    sup: 'sen(180° − x) = sen x y cos(180° − x) = −cos x.',
    cof: 'cos x = sen(90° − x) y sen x = cos(90° − x).',
    semis: 'Semisuma: la mitad de la suma de dos ángulos. Semidiferencia: la mitad de su resta.',
  };

  // ======================= Idea 1: suma a producto =======================
  // Cambia: el ángulo β de la canastilla Q (P queda en 30°). · Permanece: la rueda de radio 1 y la canastilla P.
  // · Progresa: el punto medio M, que se mete en la rueda cuando Q se aleja de P. · Se reserva: dos pares con la misma
  // semisuma (la predicción): P no se mueve, así que el juego no los deja comparar. · Debe verse: que la suma de las dos
  // alturas es el doble de la altura de M.
  const NOM = { sen: 'seno', cos: 'coseno' }, NOMS = { sen: 'senos', cos: 'cosenos' };
  function dosCan(a, b, o = {}) {
    const [mx, my] = medio(a, b), s = (a + b) / 2, enCentro = Math.hypot(mx, my) < 1e-9;
    return RUEDA(o.objeto || 'rueda', {
      arcos: o.arcos === false ? [] : [giro(0, a, 0.22, 'α'), giro(0, b, 0.4, 'β')],
      rayos: o.rayos || [],
      segmentos: [
        ...(o.pq === false ? [] : [{ de: [C(a), S(a)], a: [C(b), S(b)], grosor: 'contorno' }]),
        ...altura(C(a), S(a), { grosor: 'contorno' }), ...altura(C(b), S(b), { grosor: 'contorno' }),
        ...(o.m === false ? [] : altura(mx, my)),
        ...(o.segmentos || []),
      ],
      puntos: [enAro(a, o.p || 'P'), enAro(b, o.q || 'Q'),
        ...(o.m === false ? [] : [{ x: mx, y: my, rotulo: 'M', lado: o.ladoM ? o.ladoM : enCentro ? 'se' : C(s) * mx + S(s) * my >= 0 ? ladoDe(s) : ladoDe(s + 180) }]),
        ...(o.puntos || [])],
      rotulos: o.rotulos || [],
      alt: o.alt || `Rueda de la fortuna de radio 1 con la canastilla P en ${a}° y la canastilla Q en ${b}°; su punto medio M está a una altura de ${fx(my)} sobre el centro, la mitad de la suma de las dos alturas`,
    });
  }
  const juego1 = val => dosCan(30, val.b, { arcos: false, p: 'P: α', q: 'Q: β' });   // sin arcos: la β del arco caía sobre la altura de M (lector, 10 dic)
  function lectura1(b) {
    const suma = S(30) + S(b);
    return [`altura de M ${igu(suma / 2)} ${fx(suma / 2)}`, SEP, 'sen ', AL, ' + sen ', BE, ` ${igu(suma)} ${fx(suma)}: el doble`];
  }
  const D1 = {
    sp: 'sen α + sen β = 2 sen((α + β)/2) cos((α − β)/2).',
    cp: 'cos α + cos β = 2 cos((α + β)/2) cos((α − β)/2).',
    fc: 'Factor común: ab + a = a(b + 1).',
  };
  const fD1 = fn => (fn === 'sen' ? D1.sp : D1.cp);
  // Ejemplos de la idea 1. Cuentas rehechas aparte en transformaciones-trigonometricas.test.js con el juez de
  // plantillas/trig-transformaciones/juez.js (evalúa el texto del enunciado y el de la respuesta con Math.sin y Math.cos);
  // cada alternativa incorrecta de nivel 3, desde su error (tabla DISTRACTORES de la prueba).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Semisuma y semidiferencia', enunciado: 'Halla la semisuma y la semidiferencia de 70° y 30°.',
      datos: [DN.semis],
      solucion: [{ texto: 'La semisuma es la mitad de la suma y la semidiferencia, la mitad de la resta:', ecuacion: [{ frac: ['70° + 30°', '2'] }, ' = 50°', SEP, { frac: ['70° − 30°', '2'] }, ' = 20°'] }],
      respuesta: ['Semisuma ', dH('50°'), ' y semidiferencia ', dH('20°')] },
    { nivel: 1, titulo: 'Dos senos a producto', enunciado: 'Escribe sen 70° + sen 30° como producto.',
      datos: [D1.sp],
      solucion: [{ texto: 'La semisuma es 50° y la semidiferencia, 20°. En la suma de senos, el seno lleva la semisuma y el coseno, la semidiferencia:', ecuacion: ['sen 70° + sen 30° = 2 sen 50° cos 20°'] }],
      respuesta: [dF('2 sen 50° cos 20°')] },
    { nivel: 1, titulo: 'Dos cosenos a producto', enunciado: 'Escribe cos 80° + cos 20° como producto.',
      datos: [D1.cp],
      solucion: [{ texto: 'La semisuma es 50° y la semidiferencia, 30°. En la suma de cosenos los dos factores son cosenos:', ecuacion: ['cos 80° + cos 20° = 2 cos 50° cos 30°'] }],
      respuesta: [dF('2 cos 50° cos 30°')] },
    { nivel: 1, titulo: 'Con una letra', enunciado: 'Escribe sen 5x + sen 3x como producto.',
      datos: [D1.sp],
      solucion: [{ texto: 'Los ángulos son 5x y 3x. Su semisuma es 4x y su semidiferencia, x:', ecuacion: [{ frac: ['5x + 3x', '2'] }, ' = 4x', SEP, { frac: ['5x − 3x', '2'] }, ' = x', SEP, 'sen 5x + sen 3x = 2 sen 4x cos x'] }],
      respuesta: [dF('2 sen 4x cos x')] },
    { nivel: 1, titulo: 'Semidiferencia negativa', enunciado: 'Escribe cos 2x + cos 8x como producto.',
      datos: [D1.cp, DN.par],
      solucion: [{ texto: 'La semisuma es 5x. La semidiferencia sale negativa, −3x, pero el coseno de un ángulo y el de su opuesto valen lo mismo:', ecuacion: ['cos 2x + cos 8x = 2 cos 5x cos(−3x) = 2 cos 5x cos 3x'] }],
      respuesta: [dF('2 cos 5x cos 3x')] },
    { nivel: 2, titulo: 'Valor exacto con senos', enunciado: 'Calcula sen 75° + sen 15°.',
      datos: [D1.sp, DN.not],
      solucion: [{ texto: 'Ni 75° ni 15° son notables, pero su semisuma, 45°, y su semidiferencia, 30°, sí:', ecuacion: ['sen 75° + sen 15° = 2 sen 45° cos 30°'] },
        { texto: 'Se reemplazan los valores notables:', ecuacion: ['2 · √2/2 · √3/2 = √6/2'] }],
      respuesta: [dF('√6/2')] },
    { nivel: 2, titulo: 'Valor exacto con cosenos', enunciado: 'Calcula cos 105° + cos 15°.',
      datos: [D1.cp, DN.not],
      solucion: [{ texto: 'La semisuma es 60° y la semidiferencia, 45°:', ecuacion: ['cos 105° + cos 15° = 2 cos 60° cos 45°'] },
        { texto: 'Con los valores notables, el 2 se va con el 1/2:', ecuacion: ['2 · 1/2 · √2/2 = √2/2'] }],
      respuesta: [dF('√2/2')] },
    { nivel: 2, titulo: 'Un seno y un coseno', enunciado: 'Escribe sen 50° + cos 20° como producto.',
      datos: [D1.sp, DN.cof, 'sen 60° = √3/2.'],
      solucion: [{ texto: 'La fórmula pide dos senos. El coseno de 20° es el seno de su complemento, 70°:', ecuacion: ['sen 50° + cos 20° = sen 50° + sen 70°'] },
        { texto: 'Ahora la semisuma es 60° y la semidiferencia, −10°, cuyo coseno es el de 10°:', ecuacion: ['2 sen 60° cos 10° = √3 cos 10°'] }],
      respuesta: [dF('√3 cos 10°')] },
    { nivel: 2, titulo: 'Dos canastillas', enunciado: 'En una rueda de la fortuna de 10 m de radio, una canastilla está a 80° y otra a 40°, medidos desde la derecha. ¿Cuánto suman sus alturas sobre el centro?',
      datos: [D1.sp, 'La altura sobre el centro es el radio por el seno del ángulo.', 'sen 60° ≈ 0,866 y cos 20° ≈ 0,940.'],
      figura: fig(dosCan(80, 40, { arcos: false, m: false, pq: false, p: '80°', q: '40°', alt: 'Rueda de la fortuna con una canastilla a 80° y otra a 40°, cada una con su altura sobre el centro' })),
      solucion: [{ texto: 'Cada altura es 10 m por el seno de su ángulo. Se saca el 10 y se transforma la suma, con semisuma 60° y semidiferencia 20°:', ecuacion: ['10 · (sen 80° + sen 40°) = 10 · 2 sen 60° cos 20°'] },
        { texto: 'Se reemplazan los valores aproximados:', ecuacion: ['10 · 2 · 0,866 · 0,940 ≈ 16,3 m'] }],
      respuesta: ['Unos ', dF('16,3 m')] },
    { nivel: 2, titulo: 'Queda un solo coseno', enunciado: 'Simplifica E = cos 80° + cos 40°.',
      datos: [D1.cp, 'cos 60° = 1/2.'],
      solucion: [{ texto: 'La semisuma es 60° y la semidiferencia, 20°:', ecuacion: ['E = 2 cos 60° cos 20°'] },
        { texto: 'Como cos 60° vale 1/2, el 2 desaparece y queda un solo coseno:', ecuacion: ['E = 2 · 1/2 · cos 20° = cos 20°'] }],
      respuesta: ['E = ', dF('cos 20°')] },
    { nivel: 3, titulo: 'Tres términos', enunciado: 'Simplifica E = sen x + sen 3x + sen 5x.',
      alternativas: ['sen 3x (1 + 2 cos 2x)', 'sen 9x', '3 sen 3x', '2 sen 3x cos 2x', 'sen 3x (1 + cos 2x)'],
      datos: [D1.sp, D1.fc],
      solucion: [{ texto: 'Se juntan los extremos, que tienen como semisuma el ángulo del medio, 3x:', ecuacion: ['sen x + sen 5x = 2 sen 3x cos 2x'] },
        { texto: 'Se suma el término del medio y se saca sen 3x como factor común:', ecuacion: ['E = 2 sen 3x cos 2x + sen 3x = sen 3x (1 + 2 cos 2x)'] },
        { texto: [neg('B'), ' suma los tres ángulos. ', neg('C'), ' cuenta los tres términos como si valieran sen 3x. ', neg('D'), ' olvida sumar el término del medio. La alternativa ', neg('E'), ' pierde el 2 de la fórmula.'] }],
      respuesta: [neg('A'), ': ', 'E = ', dF('sen 3x (1 + 2 cos 2x)')] },
    { nivel: 3, titulo: 'Cuatro senos', enunciado: 'Simplifica E = sen 10° + sen 30° + sen 50° + sen 70°.',
      alternativas: ['2 sen 40° cos 20° cos 10°', '4 sen 40° cos 20° cos 10°', 'sen 160°', '4 sen 40° cos 30° cos 10°', '2 sen 40° cos 20°'],
      datos: [D1.sp, D1.cp],
      solucion: [{ texto: 'Se agrupa de a dos, cada par con semisuma 40°: el primero con el último y los dos del medio.', ecuacion: ['sen 10° + sen 70° = 2 sen 40° cos 30°', SEP, 'sen 30° + sen 50° = 2 sen 40° cos 10°'] },
        { texto: 'Se saca 2 sen 40° y queda una suma de cosenos, que también se transforma:', ecuacion: ['E = 2 sen 40° (cos 30° + cos 10°)', SEP, 'E = 2 sen 40° · 2 cos 20° cos 10°'] },
        { texto: [neg('A'), ' pierde el 2 de la segunda transformación. ', neg('C'), ' suma los cuatro ángulos. ', neg('D'), ' escribe cos 30° + cos 10° como 2 cos 30° cos 10°, sin sacar la semisuma ni la semidiferencia. La alternativa ', neg('E'), ' pierde además un coseno.'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('4 sen 40° cos 20° cos 10°')] },
    { nivel: 3, titulo: 'Tres cosenos', enunciado: 'Calcula E = cos 20° + cos 100° + cos 140°.',
      alternativas: ['cos 260°', 'cos 40°', '0', '2 cos 40°'],
      datos: [D1.cp, 'cos 60° = 1/2.', DN.sup],
      solucion: [{ texto: 'Los dos primeros tienen semisuma 60° y semidiferencia −40°:', ecuacion: ['cos 20° + cos 100° = 2 cos 60° cos 40° = cos 40°'] },
        { texto: 'El tercero se reduce al primer cuadrante: es el opuesto de cos 40°, y se cancela con lo anterior.', ecuacion: ['cos 140° = −cos 40°', SEP, 'E = cos 40° − cos 40° = 0'] },
        { texto: [neg('A'), ' suma los tres ángulos. ', neg('B'), ' se detiene antes de sumar cos 140°. ', neg('D'), ' toma cos 140° igual a cos 40°, sin el signo.'] }],
      respuesta: [neg('C'), ': ', 'E = ', dF('0')] },
    { nivel: 3, titulo: 'Con dos condiciones', enunciado: 'Si α + β = 120° y cos((α − β)/2) = 3/4, ¿cuánto vale sen α + sen β?',
      alternativas: ['3/4', '√3/2', '3√3/8', '3√3/4'],
      datos: [D1.sp, 'sen 60° = √3/2 y cos 60° = 1/2.'],
      solucion: [{ texto: 'No hace falta hallar α ni β: la fórmula solo pide la semisuma, que es 60°, y el coseno de la semidiferencia, que es dato.', ecuacion: ['sen α + sen β = 2 sen 60° · 3/4'] },
        { texto: 'Se reemplaza el valor notable:', ecuacion: ['2 · √3/2 · 3/4 = 3√3/4'] },
        { texto: [neg('A'), ' usa cos 60° en vez de sen 60°: 2 · 1/2 · 3/4. ', neg('B'), ' responde sen 120°, el seno de la suma. ', neg('C'), ' olvida el 2.'] }],
      respuesta: [neg('D'), ': ', dF('3√3/4')] },
    { nivel: 3, titulo: 'La mayor suma', enunciado: 'Dos ángulos α y β suman 90°. ¿Cuál es el mayor valor que puede tomar sen α + sen β?',
      alternativas: ['1', '2', '√2/2', '(1 + √3)/2', '√2'],
      datos: [D1.sp, 'sen 45° = √2/2.', 'El mayor valor de un coseno es 1, cuando su ángulo es 0°.'],
      solucion: [{ texto: 'La semisuma es fija, 45°. Lo único que cambia es el coseno de la semidiferencia:', ecuacion: ['sen α + sen β = 2 sen 45° cos((α − β)/2) = √2 cos((α − β)/2)'] },
        { texto: 'Ese coseno vale 1 como máximo, cuando α y β son iguales. La mayor suma es √2.' },
        { texto: [neg('A'), ' responde sen 90°. ', neg('B'), ' supone que los dos senos llegan a 1 a la vez. ', neg('C'), ' olvida el 2. ', neg('D'), ' prueba solo con 60° y 30°.'] }],
      respuesta: [neg('E'), ': ', dF('√2')] },
  ];
  const MUNDO1 = {
    hecho: 'Dos notas casi iguales suenan como una',
    parrafos: [
      'Para afinar una guitarra se hacen sonar a la vez dos notas que deberían ser iguales. Si una vibra unas 440 veces por segundo y la otra unas 444, no se oyen dos notas: se oye una sola, y su volumen sube y baja varias veces por segundo.',
      ['Cada nota mueve el aire como el seno de un ángulo que da unas 440 vueltas por segundo, y al oído llega la suma. La regla la vuelve producto:',
        { linea: ['sen ', AL, ' + sen ', BE, ' = 2 sen ', SEMIS, ' cos ', SEMID] },
        'El seno de la semisuma es la nota que se oye, la del promedio. El coseno de la semidiferencia, mucho más lento, hace de volumen: por eso late.'],
    ],
    pregunta: {
      texto: 'Dos notas vibran unas 330 y unas 334 veces por segundo. Según la regla, ¿cuántas veces por segundo vibra la nota que se oye?',
      opciones: [
        { id: 'c', texto: 'Unas 332: el promedio de las dos', correcta: true },
        { id: 'suma', texto: 'Unas 664: la suma de las dos', error: 'TR16', siFuera: 'Los números de adentro sí se suman, pero la regla pide la semisuma: la mitad. Con 664, la nota sonaría el doble de aguda que cada una.' },
        { id: 'resta', texto: 'Unas 4: la resta de las dos', error: 'TRF-CRUCE', siFuera: 'La resta sí aparece en la regla, pero dentro del coseno, que es el factor del volumen. La nota que se oye sale del seno de la semisuma.' },
        { id: 'semi', texto: 'Unas 2: la mitad de la resta', error: 'TRF-CRUCE', siFuera: 'Esa es la semidiferencia, y va dentro del coseno: marca cómo sube y baja el volumen. La nota que se oye sale de la semisuma.' },
      ],
      porque: 'El factor rápido es el seno de la semisuma, y la semisuma de 330 y 334 es 332. El otro factor, el coseno de la semidiferencia, solo sube y baja el volumen.',
    },
    fuente: 'OpenStax, «University Physics», volumen 1, sección 17.6, «Beats» (pulsaciones).',
  };
  // ---------- «Así se resuelve» de la idea 1: el valor exacto de una suma con ángulos que no son notables ----------
  function resuelve1(fn, a, b) {
    const s = (a + b) / 2, d = (a - b) / 2, fs = NOT(fn, s), cd = NOT('cos', d), ok = exM(EX(2), fs, cd);
    const va = (fn === 'sen' ? S : C)(a), vb = (fn === 'sen' ? S : C)(b);
    return {
      enunciado: [`Calcula ${fn} ${a}° + ${fn} ${b}°.`],
      datos: [fD1(fn), DN.not, DN.sup],
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor exacto de una suma de dos ', NOMS[fn], ', sin calculadora.'] },
        { tipo: 'datos', texto: [`Ni ${a}° ni ${b}° son ángulos notables. Pero su semisuma y su semidiferencia sí lo son:`], ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`] },
        { tipo: 'regla', texto: [`Una suma de ${NOMS[fn]} es el doble del ${NOM[fn]} de la semisuma por el coseno de la semidiferencia.`], ecuacion: [`${fn} `, AL, ` + ${fn} `, BE, ` = 2 ${fn} `, SEMIS, ' cos ', SEMID] },
        { tipo: 'cuentas', texto: [`Se reemplazan ${s}° y ${d}°, y después sus valores notables${s > 90 || d > 90 ? ', con el signo de su cuadrante' : ''}:`], ecuacion: [`2 ${fn} ${s}° cos ${d}°`, SEP, `2 · ${par(exT(fs))} · ${par(exT(cd))} = ${exT(ok)}`] },
        { tipo: 'sentido', texto: [`Con calculadora, ${fn} ${a}° ≈ ${fx(va)} y ${fn} ${b}° ≈ ${fx(vb)}: su suma es unos ${fx(va + vb)}, y ${exT(ok)} ≈ ${fx(exV(ok))}. Coinciden.`] },
      ],
      respuesta: [dF(exT(ok))],
    };
  }
  const RES1 = [['sen', 105, 15], ['cos', 165, 75], ['cos', 195, 75], ['sen', 255, 15], ['cos', 75, 15], ['sen', 165, 75]];
  // ---------- «Ahora tú» de la idea 1 ----------
  // A (nivel 1): qué producto es. Errores: TR16, TRF-CRUCE, TRF-SIN-DOS, TRF-SIN-MITAD.
  function casoForma1(rr) {
    const fn = rr.uno(['sen', 'cos']), s = 10 * rr.ent(3, 8), d = 10 * rr.ent(1, 3);
    if (s === d || s + d === 90 || s === 90) return null;   // con esos ángulos dos opciones valdrían lo mismo
    const a = s + d, b = s - d, ok = `2 ${fn} ${s}° cos ${d}°`;
    return {
      pregunta: [`¿Qué producto es igual a ${fn} ${a}° + ${fn} ${b}°?`], datos: [fD1(fn)],
      opciones: opcionesTR(ok, [
        ['lineal', `${fn} ${a + b}°`, 'TR16', `Sumaste los ángulos: ${a}° + ${b}° = ${a + b}°. Eso serviría si el ${NOM[fn]} de una suma fuera la suma de los ${NOMS[fn]}, y no lo es: faltan el 2 y el segundo factor.`],
        ['cruce', fn === 'sen' ? `2 cos ${s}° sen ${d}°` : `2 sen ${s}° sen ${d}°`, 'TRF-CRUCE', fn === 'sen'
          ? 'La semisuma y la semidiferencia están bien. Pero en una suma de senos, el seno lleva la semisuma y el coseno, la semidiferencia.'
          : 'La semisuma y la semidiferencia están bien. Pero en una suma de cosenos los dos factores son cosenos; dos senos salen de una resta.'],
        ['sindos', `${fn} ${s}° cos ${d}°`, 'TRF-SIN-DOS', `Los ángulos y las razones están bien. Falta el 2: la suma de dos ${fn === 'sen' ? 'alturas' : 'avances'} es el doble de ${fn === 'sen' ? 'la altura' : 'el avance'} del punto medio.`],
        ['sinmitad', `2 ${fn} ${a + b}° cos ${a - b}°`, 'TRF-SIN-MITAD', `Las razones y el 2 están bien. Falta sacar la mitad: van la semisuma, ${s}°, y la semidiferencia, ${d}°, no la suma ni la resta enteras.`],
      ]),
      solucion: { texto: 'Se sacan la semisuma y la semidiferencia, y se ponen en la fórmula.', ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`, SEP, `${fn} ${a}° + ${fn} ${b}° = `, dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto. Los ítems tt-01 de la prueba del curso no salen. Errores: TRF-SIN-DOS, TRF-CRUCE, TR16, TRF-SIGNO.
  const PARES_N = [[105, 15], [75, 15], [165, 75], [165, 105], [195, 75], [195, 105], [255, 15], [285, 15]];
  const FUERA1 = new Set(['sen 165° + sen 105°', 'sen 195° + sen 105°']);
  const sgn = e => (e.n > 0 ? 'positivo' : 'negativo');
  function casoValor1(rr) {
    const [a, b] = rr.uno(PARES_N), fn = rr.uno(['sen', 'cos']), s = (a + b) / 2, d = (a - b) / 2, E = `${fn} ${a}° + ${fn} ${b}°`;
    if (FUERA1.has(E)) return null;
    const fs = NOT(fn, s), cd = NOT('cos', d), ok = exM(EX(2), fs, cd);
    const sinDos = exM(fs, cd), cruce = exM(EX(2), NOT(otra(fn), s), NOT('sen', d)), lineal = NOT(fn, a + b);
    return {
      pregunta: [`¿Cuánto vale ${E}?`], datos: [fD1(fn), DN.not, DN.sup],
      opciones: opcionesTR(exT(ok), [
        ['sindos', exT(sinDos), 'TRF-SIN-DOS', `Los valores notables están bien: ${fn} ${s}° · cos ${d}° da ${exT(sinDos)}. Falta el 2 de la fórmula.`],
        ['cruce', exT(cruce), 'TRF-CRUCE', `La semisuma, ${s}°, y la semidiferencia, ${d}°, están bien. Pero cruzaste las razones: 2 ${otra(fn)} ${s}° sen ${d}° da ${exT(cruce)}.`],
        ['lineal', exT(lineal), 'TR16', `Sumaste los ángulos: ${fn} ${a + b}° = ${exT(lineal)}. Una suma de ${NOMS[fn]} no es el ${NOM[fn]} de la suma de los ángulos.`],
        ['signo', exT(exN(ok)), 'TRF-SIGNO', `El tamaño está bien. Revisa los signos: ${fn} ${s}° es ${sgn(fs)} y cos ${d}° es ${sgn(cd)}; su producto es ${sgn(ok)}.`],
      ]),
      solucion: { texto: `La semisuma es ${s}° y la semidiferencia, ${d}°. Se reemplazan sus valores notables.`, ecuacion: [`2 ${fn} ${s}° cos ${d}° = 2 · ${par(exT(fs))} · ${par(exT(cd))} = `, dF(exT(ok))] },
    };
  }
  // C (nivel 3): tres términos con factor común. Errores: TR16, TRF-PROMEDIO, TRF-OLVIDA, TRF-SIN-DOS.
  const TRIOS = [[1, 3, 5], [2, 4, 6], [1, 4, 7], [2, 5, 8], [3, 5, 7], [1, 5, 9], [2, 6, 10], [3, 6, 9]];
  function casoFactor1(rr) {
    const [p, q, r] = rr.uno(TRIOS), fn = rr.uno(['sen', 'cos']), k = (r - p) / 2;
    const E = `${fn} ${nx(p)} + ${fn} ${nx(q)} + ${fn} ${nx(r)}`, ext = `2 ${fn} ${nx(q)} cos ${nx(k)}`, ok = `${fn} ${nx(q)} (1 + 2 cos ${nx(k)})`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [fD1(fn), D1.fc],
      opciones: opcionesTR(ok, [
        ['lineal', `${fn} ${nx(p + q + r)}`, 'TR16', `Sumaste los tres ángulos: ${nx(p)} + ${nx(q)} + ${nx(r)} = ${nx(p + q + r)}. Pero una suma de ${NOMS[fn]} no es el ${NOM[fn]} de la suma de los ángulos.`],
        ['iguales', `3 ${fn} ${nx(q)}`, 'TRF-PROMEDIO', `${nx(q)} sí es el ángulo del medio. Pero los tres términos no valen lo mismo: los dos de los extremos juntos dan ${ext}.`],
        ['olvida', ext, 'TRF-OLVIDA', `Los extremos están bien transformados. Falta sumar el término del medio, ${fn} ${nx(q)}, y sacar factor común.`],
        ['sindos', `${fn} ${nx(q)} (1 + cos ${nx(k)})`, 'TRF-SIN-DOS', `El factor común, ${fn} ${nx(q)}, está bien. Falta el 2 que deja la transformación de los extremos: ${ext}.`],
      ]),
      solucion: { texto: `Los extremos tienen semisuma ${nx(q)} y semidiferencia ${nx(k)}: dan ${ext}. Se suma el término del medio y se saca factor común.`, ecuacion: ['E = ', dF(ok)] },
    };
  }

  const sumaProducto = {
    id: 'flechas-rombo',
    titulo: 'Suma a producto',
    pregunta: '¿Cómo se vuelve producto una suma de dos senos?',
    temas: ['Suma a producto'],
    pieza: 'trig-pos',
    aprendizaje: 'Una suma de dos senos o de dos cosenos es el doble de la razón de la semisuma por el coseno de la semidiferencia.',
    actividad: 'Mover una canastilla de una rueda de la fortuna y seguir el punto medio entre dos.',
    lee: {
      tarjetas: [
        { titulo: 'Dos canastillas', texto: ['La rueda de la fortuna mide 1 de radio y su centro es O. La canastilla P giró un ángulo ', AL, ' desde la derecha, y la canastilla Q, un ángulo ', BE, '. La altura de cada una sobre el centro es el seno de su ángulo. Su avance, a la derecha o a la izquierda del centro, es el coseno.'],
          pieza: 'trig-pos', dibujo: { datos: dosCan(30, 90), estado: {} } },
        { titulo: 'El punto medio M', texto: 'M es el punto que queda justo a la mitad de la línea que une P con Q. Su altura es el promedio de las dos alturas, o sea, la mitad de su suma. Por eso, si conoces la altura de M, su doble es la suma de las alturas de P y de Q.' },
        { titulo: 'Semisuma y semidiferencia', texto: 'La semisuma de dos ángulos es la mitad de su suma: el ángulo que queda en medio de los dos. La semidiferencia es la mitad de su resta: lo que cada uno se aparta de ese ángulo del medio. Por ejemplo, con 70° y 30°:',
          ecuacion: [{ frac: ['70° + 30°', '2'] }, ' = 50°', SEP, { frac: ['70° − 30°', '2'] }, ' = 20°'] },
        { titulo: 'Qué mirar al jugar', texto: 'P se queda quieta y tú mueves Q por el aro. Mira por dónde va M cuando Q se aleja de P, y compara la altura de M con la suma de las dos alturas.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'En una rueda de la fortuna de radio 1, la canastilla P está quieta en 30°. Mueve la canastilla Q por el aro.',
      mision: {
        texto: 'Mueve Q hasta que M quede justo en el centro de la rueda.',
        logrado: val => Math.hypot(...medio(30, val.b)) < 1e-9,
        bien: 'Listo: Q quedó opuesta a P, y las dos alturas suman 0.',
      },
      voz: '¿Por dónde va M cuando Q se aleja de P?',
      leyenda: [
        { s: AL, t: 'el ángulo de la canastilla P' },
        { s: BE, t: 'el ángulo de la canastilla Q' },
        { s: 'M', t: 'el punto medio entre P y Q' },
        { s: dO('altura'), t: 'lo que sube sobre el centro: el seno' },
      ],
      controles: [{ id: 'b', etiqueta: 'ángulo β de Q', color: 'c-h', min: 60, max: 330, paso: 30, inicio: 90, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: juego1(val), estado: {} }),
      lectura: val => lectura1(val.b),
      minimo: 3,
      arrastres: [manija('can-q', 'canastilla Q', juego1, 'b')],
    },
    predice: {
      pregunta: 'Ahora P está en 100° y Q en 20°. Si las dos canastillas se juntan en el ángulo del medio, 60°, ¿qué pasa con la suma de sus alturas?',
      datos: ['Las alturas se miden desde el centro de la rueda, que tiene radio 1.', 'El ángulo del medio de 100° y 20° es su semisuma.'],
      voz: 'Piensa dónde queda M en cada caso.',
      opciones: [
        { id: 'c', texto: 'Sube: juntas en 60° suman más', correcta: true },
        { id: 'igual', texto: 'No cambia: el ángulo del medio es el mismo', error: 'TRF-PROMEDIO', siFuera: 'El ángulo del medio sí es el mismo. Pero con las canastillas separadas, su punto medio M queda dentro de la rueda, más abajo que el aro, y la suma es el doble de la altura de M.' },
        { id: 'baja', texto: 'Baja: P pierde altura al ir a 60°', error: 'TRF-EXTREMO', siFuera: 'Es cierto que P baja un poco al ir de 100° a 60°. Pero Q sube mucho más al ir de 20° a 60°: cerca de lo más alto la altura casi no cambia.' },
        { id: 'lineal', texto: 'No cambia: las dos veces da sen 120°', error: 'TR16', siFuera: 'Los ángulos suman 120° las dos veces, es cierto. Pero la suma de dos alturas no es la altura de la suma de los ángulos: dos canastillas en 60° suman dos veces sen 60°.' },
      ],
      dibujo: { datos: dosCan(100, 20, { arcos: false, m: false, pq: false, p: 'P: 100°', q: 'Q: 20°', puntos: [enAro(60, '60°', { abierto: true })],
        alt: 'La rueda con la canastilla P en 100° y la Q en 20°, cada una con su altura; un punto hueco marca el aro en 60°' }), estado: {} },
      revelar: { datos: dosCan(100, 20, { arcos: false, ladoM: 'o', puntos: [enAro(60, '60°', { abierto: true })],
        segmentos: altura(C(60), S(60), { discontinua: true }),
        alt: 'Con P en 100° y Q en 20°, el punto medio M queda dentro de la rueda, más abajo que el aro en 60°: la altura de M es menor que sen 60°' }), estado: {} },
      coincide: 'Coincide: separadas, M queda dentro de la rueda y la suma es menor.',
      noCoincide: 'Revisemos: separadas, M queda dentro de la rueda, más abajo que el aro en 60°. Juntas suman más.',
    },
    mira: {
      haz: ['Busca el ángulo del medio', 'Mide de O a M', 'Saca la altura de M', 'Duplica la altura de M', 'Haz lo mismo con los avances'],
      datos: (() => {
        const [mx, my] = medio(100, 20);
        return RUEDA('rueda', {
          arcos: [giro(0, 60, 0.3, '60°', { desde: 2 }), giro(60, 100, 0.75, '40°', { desde: 3 })],
          rayos: [{ ang: 60, largo: 1.22, grosor: 'contorno', discontinua: true, punta: false, desde: 2 }],
          segmentos: [
            { de: [C(100), S(100)], a: [C(20), S(20)], grosor: 'contorno' },
            ...altura(C(100), S(100), { grosor: 'contorno' }), ...altura(C(20), S(20), { grosor: 'contorno' }),
            ...altura(mx, my),
            { de: [0, 0], a: [C(100), S(100)], grosor: 'contorno', desde: 3 },
            { de: [0, 0], a: [mx, my], desde: 3 },
            ...avance(mx, my, { desde: 6 }),
          ],
          puntos: [enAro(100, 'P'), enAro(20, 'Q'), { x: mx, y: my, rotulo: 'M', lado: 'e' }, { x: 0, y: 0, rotulo: 'O', lado: 'so' }],
          rotulos: [{ x: -0.2, y: 0.55, texto: '1', ancla: 'end', desde: 3 }],
          alt: 'P en 100° y Q en 20°: el punto medio M está sobre la línea de 60°, a una distancia cos 40° del centro; su altura es sen 60° por cos 40°',
        });
      })(),
      voz: 'Todo sale del punto medio M.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La altura de M es el promedio de las alturas de P y Q. Entonces la suma de las dos alturas es el doble de la altura de M.', ecuacion: ['sen 100° + sen 20° = 2 · (altura de M)'] },
        { estado: { corte: 2 }, texto: 'M queda sobre la línea que parte en dos el ángulo entre P y Q. Esa línea apunta al ángulo del medio, que es la semisuma.', ecuacion: [{ frac: ['100° + 20°', '2'] }, ' = 60°'] },
        { estado: { corte: 3 }, texto: 'El triángulo OMP es rectángulo en M, y OP mide 1. Su ángulo en O es lo que P se aparta del medio: la semidiferencia. Por eso OM mide su coseno.', ecuacion: [{ frac: ['100° − 20°', '2'] }, ' = 40°', SEP, 'OM = cos 40°'] },
        { estado: { corte: 4 }, texto: 'M está a cos 40° del centro, en la dirección de 60°. Su altura es esa distancia por sen 60°.', ecuacion: ['altura de M = sen 60° · cos 40°'] },
        { estado: { corte: 5 }, texto: 'El doble de la altura de M es la suma, ya escrita como producto. Juntas en 60° sumarían 2 sen 60°; el factor cos 40° la achica.', ecuacion: ['sen 100° + sen 20° = 2 sen 60° cos 40°'] },
        { estado: { corte: 6 }, texto: 'Con los avances pasa lo mismo, porque el avance de M es cos 40° por cos 60°.', ecuacion: ['cos 100° + cos 20° = 2 cos 60° cos 40°'] },
      ],
    },
    regla: {
      texto: 'Una suma de dos senos se transforma en producto: el doble del seno de la semisuma por el coseno de la semidiferencia. Con dos cosenos, el primer factor es el coseno de la semisuma. El 2 aparece porque la suma es el doble del promedio; el coseno de la semidiferencia, porque M se mete en la rueda.',
      ecuacion: ['sen ', AL, ' + sen ', BE, ' = 2 sen ', SEMIS, ' cos ', SEMID, SEP, 'cos ', AL, ' + cos ', BE, ' = 2 cos ', SEMIS, ' cos ', SEMID],
      condicion: 'α y β están en la misma unidad; sirve para cualquier par de ángulos. Si la semidiferencia sale negativa no cambia nada, porque el coseno de un ángulo y el de su opuesto valen lo mismo.',
      voz: 'Un 2, la semisuma y el coseno de la semidiferencia.',
    },
    mundo: MUNDO1,
    resuelve: { generar: sem => resuelve1(...ciclo(RES1, sem)) },
    ahoraTu: {
      voz: 'Primero la semisuma y la semidiferencia.',
      generar(sem) { return sinRepetir(ciclo([casoForma1, casoValor1, casoFactor1], sem), sem, sumaProducto); },
    },
  };

  // ======================= Idea 2: resta a producto =======================
  // Cambia: los ángulos α y β de dos reflectores, los dos en el primer cuarto de vuelta, con P siempre más arriba.
  // · Permanece: la rueda de bicicleta de radio 1. · Progresa: la cuerda PQ con su parte vertical (la resta de alturas) y
  // su parte horizontal (la resta de avances). · Se reserva: una semisuma mayor que 90° (la predicción): P queda más
  // abajo. · Debe verse: que la resta de alturas depende de dónde están los dos, no solo de su separación.
  function dosRef(a, b, o = {}) {
    const K = [C(a), S(b)];   // la esquina del triángulo de la cuerda: debajo (o encima) de P, a la altura de Q
    return RUEDA('bici', {
      arcos: o.arcos === false ? [] : [giro(0, b, 0.3, 'β'), giro(0, a, 0.62, 'α')].filter(x => Math.abs(x.a - x.de) > 1e-9),
      rayos: o.rayos || [],
      segmentos: [
        { de: [C(b), S(b)], a: [C(a), S(a)], grosor: 'contorno' },
        ...(o.catetos === false ? [] : [
          ...(Math.abs(K[0] - C(b)) < 1e-9 ? [] : [{ de: [C(b), S(b)], a: K, color: 'i' }]),
          ...(Math.abs(K[1] - S(a)) < 1e-9 ? [] : [{ de: K, a: [C(a), S(a)], color: 'o' }])]),
        ...(o.segmentos || []),
      ],
      puntos: [enAro(a, o.p || 'P'), enAro(b, o.q || 'Q', o.ladoQ ? { lado: o.ladoQ } : {}), ...(o.puntos || [])],
      rotulos: o.rotulos || [],
      alt: o.alt || `Rueda de bicicleta de radio 1 con el reflector P en ${a}° y el reflector Q en ${b}°, unidos por una cuerda; P está ${fx(Math.abs(S(a) - S(b)))} más ${S(a) >= S(b) ? 'arriba' : 'abajo'} que Q`,
    });
  }
  const juego2 = val => dosRef(val.a, val.b, { arcos: false });
  function lectura2(a, b) {
    const d = S(a) - S(b);
    return ['sen ', AL, ' − sen ', BE, ` ${igu(d)} ${fx(d)}`, SEP, `P está ${fx(d)} más arriba que Q`];
  }
  const D2 = {
    rs: 'sen α − sen β = 2 cos((α + β)/2) sen((α − β)/2).',
    rc: 'cos α − cos β = −2 sen((α + β)/2) sen((α − β)/2).',
  };
  const fD2 = fn => (fn === 'sen' ? D2.rs : D2.rc);
  // Ejemplos de la idea 2 (cuentas rehechas aparte en la prueba propia, con el juez de plantillas/trig-transformaciones).
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Resta de senos', enunciado: 'Escribe sen 70° − sen 30° como producto.',
      datos: [D2.rs],
      solucion: [{ texto: 'La semisuma es 50° y la semidiferencia, 20°. En la resta de senos las razones se cruzan: coseno de la semisuma y seno de la semidiferencia.', ecuacion: ['sen 70° − sen 30° = 2 cos 50° sen 20°'] }],
      respuesta: [dF('2 cos 50° sen 20°')] },
    { nivel: 1, titulo: 'Resta de cosenos', enunciado: 'Escribe cos 70° − cos 30° como producto.',
      datos: [D2.rc],
      solucion: [{ texto: 'Con la misma semisuma y la misma semidiferencia, la resta de cosenos lleva dos senos y un menos delante:', ecuacion: ['cos 70° − cos 30° = −2 sen 50° sen 20°'] }],
      respuesta: [dF('−2 sen 50° sen 20°')] },
    { nivel: 1, titulo: 'Con una letra', enunciado: 'Escribe sen 7x − sen 3x como producto.',
      datos: [D2.rs],
      solucion: [{ texto: 'La semisuma de 7x y 3x es 5x, y la semidiferencia, 2x:', ecuacion: ['sen 7x − sen 3x = 2 cos 5x sen 2x'] }],
      respuesta: [dF('2 cos 5x sen 2x')] },
    { nivel: 1, titulo: 'El menos de los cosenos', enunciado: 'Escribe cos 6x − cos 2x como producto.',
      datos: [D2.rc],
      solucion: [{ texto: 'La semisuma es 4x y la semidiferencia, 2x. El menos de adelante no se pierde:', ecuacion: ['cos 6x − cos 2x = −2 sen 4x sen 2x'] }],
      respuesta: [dF('−2 sen 4x sen 2x')] },
    { nivel: 1, titulo: '¿Positiva o negativa?', enunciado: 'Sin calcular los senos, ¿qué signo tiene sen 130° − sen 70°?',
      datos: [D2.rs, 'El coseno es negativo entre 90° y 180°.'],
      solucion: [{ texto: 'La semisuma es 100° y la semidiferencia, 30°. El seno de 30° es positivo, pero el coseno de 100° es negativo: el producto es negativo.', ecuacion: ['sen 130° − sen 70° = 2 cos 100° sen 30°'] }],
      respuesta: [neg('Negativa'), ': 130° está más lejos de 90° que 70°'] },
    { nivel: 2, titulo: 'Valor exacto con senos', enunciado: 'Calcula sen 75° − sen 15°.',
      datos: [D2.rs, DN.not],
      solucion: [{ texto: 'La semisuma es 45° y la semidiferencia, 30°: las dos son notables.', ecuacion: ['sen 75° − sen 15° = 2 cos 45° sen 30°'] },
        { texto: 'Se reemplazan los valores:', ecuacion: ['2 · √2/2 · 1/2 = √2/2'] }],
      respuesta: [dF('√2/2')] },
    { nivel: 2, titulo: 'Valor exacto con cosenos', enunciado: 'Calcula cos 75° − cos 15°.',
      datos: [D2.rc, DN.not],
      solucion: [{ texto: 'Con semisuma 45° y semidiferencia 30°:', ecuacion: ['cos 75° − cos 15° = −2 sen 45° sen 30°'] },
        { texto: 'Sale negativa, como debe: el coseno de 75° es menor que el de 15°.', ecuacion: ['−2 · √2/2 · 1/2 = −√2/2'] }],
      respuesta: [dF('−√2/2')] },
    { nivel: 2, titulo: 'El orden al revés', enunciado: 'Escribe cos 2x − cos 6x como producto.',
      datos: [D2.rc, DN.par],
      solucion: [{ texto: 'La semisuma es 4x. La semidiferencia se resta en el orden escrito y sale negativa, −2x:', ecuacion: ['cos 2x − cos 6x = −2 sen 4x sen(−2x)'] },
        { texto: 'El seno de un ángulo opuesto es el opuesto del seno, así que los dos menos se van:', ecuacion: ['−2 sen 4x · (−sen 2x) = 2 sen 4x sen 2x'] }],
      respuesta: [dF('2 sen 4x sen 2x')] },
    { nivel: 2, titulo: 'Dos reflectores', enunciado: 'En una rueda de bicicleta de 35 cm de radio, un reflector está a 80° y otro a 20°, medidos desde la derecha. ¿Cuánto más arriba está el primero?',
      datos: [D2.rs, 'La altura sobre el eje es el radio por el seno del ángulo.', 'sen 30° = 1/2 y cos 50° ≈ 0,643.'],
      figura: fig(dosRef(80, 20, { arcos: false, catetos: false, p: '80°', q: '20°', alt: 'Rueda de bicicleta con un reflector a 80° y otro a 20°, unidos por una cuerda' })),
      solucion: [{ texto: 'Cada altura es 35 cm por el seno de su ángulo. Se saca el 35 y se transforma la resta, con semisuma 50° y semidiferencia 30°:', ecuacion: ['35 · (sen 80° − sen 20°) = 35 · 2 cos 50° sen 30°'] },
        { texto: 'Como sen 30° vale 1/2, el 2 se va:', ecuacion: ['35 · 2 · 0,643 · 1/2 ≈ 22,5 cm'] }],
      respuesta: ['Unos ', dF('22,5 cm')] },
    { nivel: 2, titulo: 'Queda un solo seno', enunciado: 'Simplifica E = sen 80° − sen 40°.',
      datos: [D2.rs, 'cos 60° = 1/2.'],
      solucion: [{ texto: 'La semisuma es 60° y la semidiferencia, 20°:', ecuacion: ['E = 2 cos 60° sen 20°'] },
        { texto: 'Como cos 60° vale 1/2, queda un solo seno:', ecuacion: ['E = 2 · 1/2 · sen 20° = sen 20°'] }],
      respuesta: ['E = ', dF('sen 20°')] },
    { nivel: 3, titulo: 'Un coseno menos un seno', enunciado: 'Simplifica E = cos 10° − sen 40°.',
      alternativas: ['−sen 20°', 'sen 20°', '2 sen 20°', '√3 sen 20°'],
      datos: [D2.rc, DN.cof, DN.par, 'sen 30° = 1/2 y cos 30° = √3/2.'],
      solucion: [{ texto: 'La fórmula pide dos cosenos. El seno de 40° es el coseno de su complemento, 50°:', ecuacion: ['E = cos 10° − cos 50°'] },
        { texto: 'La semisuma es 30° y la semidiferencia, −20°. Los dos menos se van:', ecuacion: ['E = −2 sen 30° sen(−20°) = 2 · 1/2 · sen 20° = sen 20°'] },
        { texto: [neg('A'), ' olvida que sen(−20°) es negativo. ', neg('C'), ' toma sen 30° como si valiera 1. ', neg('D'), ' pone cos 30° donde va sen 30°.'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('sen 20°')] },
    { nivel: 3, titulo: 'Tres senos', enunciado: 'Calcula E = sen 70° − sen 50° − sen 10°.',
      alternativas: ['sen 10°', '2 sen 10°', '0', '(√3 − 1) sen 10°'],
      datos: [D2.rs, 'cos 60° = 1/2 y sen 60° = √3/2.'],
      solucion: [{ texto: 'Los dos primeros tienen semisuma 60° y semidiferencia 10°:', ecuacion: ['sen 70° − sen 50° = 2 cos 60° sen 10° = sen 10°'] },
        { texto: 'Al restar el tercero, todo se cancela:', ecuacion: ['E = sen 10° − sen 10° = 0'] },
        { texto: [neg('A'), ' se detiene antes de restar sen 10°. ', neg('B'), ' lo suma en vez de restarlo. ', neg('D'), ' usa sen 60° donde va cos 60°: √3 sen 10° − sen 10°.'] }],
      respuesta: [neg('C'), ': ', 'E = ', dF('0')] },
    { nivel: 3, titulo: 'Resta de cuadrados', enunciado: 'Simplifica E = sen²5x − sen²3x.',
      alternativas: ['sen²2x', '4 sen 8x sen 2x', 'sen 8x', 'sen 8x sen 2x'],
      datos: ['a² − b² = (a + b)(a − b).', D1.sp, D2.rs, 'sen 2x = 2 sen x cos x.'],
      solucion: [{ texto: 'Es una diferencia de cuadrados: E es la suma de sen 5x y sen 3x por su resta. Cada una se transforma:', ecuacion: ['sen 5x + sen 3x = 2 sen 4x cos x', SEP, 'sen 5x − sen 3x = 2 cos 4x sen x'] },
        { texto: 'Se multiplican los dos productos y se reordenan para armar dos ángulos dobles:', ecuacion: ['E = 2 sen 4x cos 4x · 2 sen x cos x', SEP, 'E = sen 8x sen 2x'] },
        { texto: [neg('A'), ' resta los ángulos dentro del cuadrado. ', neg('B'), ' arma los ángulos dobles y deja además el 4. ', neg('C'), ' suma los ángulos y pierde el otro factor.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('sen 8x sen 2x')] },
    { nivel: 3, titulo: 'Ángulos que suman 180°', enunciado: 'Si α + β = 180°, ¿a qué es igual cos α − cos β?',
      alternativas: ['0', '2 sen((α − β)/2)', '−2 cos((α − β)/2)', '2 cos β', '−2 sen((α − β)/2)'],
      datos: [D2.rc, 'sen 90° = 1.'],
      solucion: [{ texto: 'La semisuma es 90°, y su seno vale 1:', ecuacion: ['cos α − cos β = −2 sen 90° sen((α − β)/2) = −2 sen((α − β)/2)'] },
        { texto: [neg('A'), ' es lo que vale la suma cos α + cos β, no la resta. ', neg('B'), ' pierde el menos. ', neg('C'), ' pone coseno donde va seno. ', neg('D'), ' tiene el signo al revés: la resta es 2 cos α, y cos α es el opuesto de cos β.'] }],
      respuesta: [neg('E'), ': ', dF('−2 sen((α − β)/2)')] },
    { nivel: 3, titulo: 'Cuatro cosenos', enunciado: 'Simplifica E = cos x − cos 3x + cos 5x − cos 7x.',
      alternativas: ['4 sen x cos 2x sen 4x', '−4 sen x cos 2x sen 4x', '2 sen x cos 2x sen 4x', '4 sen x sen 2x sen 4x'],
      datos: [D2.rc, D2.rs, DN.par],
      solucion: [{ texto: 'Se agrupa en dos restas con la misma semisuma, 4x: el primero con el último y los dos del medio.', ecuacion: ['cos x − cos 7x = 2 sen 4x sen 3x', SEP, 'cos 5x − cos 3x = −2 sen 4x sen x'] },
        { texto: 'Se saca 2 sen 4x y queda una resta de senos, con semisuma 2x y semidiferencia x:', ecuacion: ['E = 2 sen 4x (sen 3x − sen x) = 2 sen 4x · 2 cos 2x sen x'] },
        { texto: [neg('B'), ' olvida el menos de la fórmula en las dos restas de cosenos. ', neg('C'), ' pierde el 2 de la última transformación. ', neg('D'), ' no cruza las razones en la resta de senos.'] }],
      respuesta: [neg('A'), ': ', 'E = ', dF('4 sen x cos 2x sen 4x')] },
  ];
  const MUNDO2 = {
    hecho: 'En el solsticio, el Sol casi no se mueve',
    parrafos: [
      'A lo largo del año, el Sol del mediodía se ve cada día un poco más alto o un poco más bajo. Ese cambio sigue a un seno: unos 23,4° por el seno de un ángulo x que avanza cerca de 1° por día, desde 0° en marzo hasta 90° en junio.',
      ['Lo que cambia en diez días es una resta de senos, y la regla la convierte en producto:',
        { linea: ['sen 10° − sen 0° = 2 cos 5° sen 5°', SEP, 'sen 90° − sen 80° = 2 cos 85° sen 5°'] },
        'La semidiferencia es la misma, pero el coseno de 5° es casi 1 y el de 85° es casi 0. Por eso en marzo el Sol cambia unos 4° en diez días y en junio casi nada: solsticio quiere decir «Sol quieto».'],
    ],
    pregunta: {
      texto: '¿En cuáles diez días cambia más la altura del Sol del mediodía: cuando x pasa de 40° a 50°, o cuando pasa de 60° a 70°?',
      opciones: [
        { id: 'c', texto: 'De 40° a 50°: su semisuma es menor', correcta: true },
        { id: 'mayor', texto: 'De 60° a 70°: sus senos son más grandes', error: 'TRF-ORDEN', siFuera: 'Los senos sí son más grandes cerca de 70°. Pero el cambio es su resta, y la resta lleva el coseno de la semisuma, que se achica al acercarse a 90°.' },
        { id: 'igual', texto: 'Igual en los dos: son diez días', error: 'TRF-SOLO-SEPARACION', siFuera: 'La semidiferencia sí es la misma, 5°. Pero el producto lleva además el coseno de la semisuma, que es 45° en un caso y 65° en el otro.' },
      ],
      porque: 'La resta de senos es el doble del coseno de la semisuma por el seno de la semidiferencia. La semidiferencia es 5° las dos veces, y el coseno de 45° es mayor que el de 65°.',
    },
    fuente: 'Merriam-Webster, «solstice» (del latín sol y sistere, detenerse); ritmo de la declinación del Sol, almanaque náutico.',
  };
  // ---------- «Así se resuelve» de la idea 2: el valor exacto de una resta ----------
  function resuelve2(fn, a, b) {
    const s = (a + b) / 2, d = (a - b) / 2, f1 = NOT(otra(fn), s), sd = NOT('sen', d), k = fn === 'sen' ? EX(2) : EX(-2), ok = exM(k, f1, sd);
    const va = (fn === 'sen' ? S : C)(a), vb = (fn === 'sen' ? S : C)(b), prod = `${fn === 'sen' ? '2' : '−2'} ${otra(fn)} ${s}° sen ${d}°`;
    return {
      enunciado: [`Calcula ${fn} ${a}° − ${fn} ${b}°.`],
      datos: [fD2(fn), DN.not, DN.sup],
      dibujo: fig(dosRef(a, b, { arcos: false, p: `P: ${a}°`, q: `Q: ${b}°`, alt: `Rueda de bicicleta con el reflector P en ${a}° y el Q en ${b}°, unidos por una cuerda, con su parte vertical y su parte horizontal` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor exacto de una resta de dos ', NOMS[fn], `: cuánto más ${fn === 'sen' ? 'arriba' : 'a la derecha'} está P que Q.`] },
        { tipo: 'datos', texto: ['Los ángulos no son notables, pero su semisuma y su semidiferencia sí. La semidiferencia se resta en el orden escrito:'], ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`] },
        { tipo: 'regla', texto: [fn === 'sen' ? 'En la resta de senos las razones se cruzan: el doble del coseno de la semisuma por el seno de la semidiferencia.' : 'La resta de cosenos lleva dos senos y un menos delante: menos el doble del seno de la semisuma por el seno de la semidiferencia.'],
          ecuacion: [`${fn} `, AL, ` − ${fn} `, BE, ` = ${fn === 'sen' ? '2' : '−2'} ${otra(fn)} `, SEMIS, ' sen ', SEMID] },
        { tipo: 'cuentas', texto: [`Se reemplazan ${s}° y ${d}°, y después sus valores notables${s > 90 || d > 90 ? ', con el signo de su cuadrante' : ''}:`], ecuacion: [prod, SEP, `${fn === 'sen' ? '2' : '−2'} · ${par(exT(f1))} · ${par(exT(sd))} = ${exT(ok)}`] },
        { tipo: 'sentido', texto: [`Con calculadora, ${fn} ${a}° ≈ ${fx(va)} y ${fn} ${b}° ≈ ${fx(vb)}: su resta es unos ${fx(va - vb)}, y ${exT(ok)} ≈ ${fx(exV(ok))}. El signo dice que P quedó más ${fn === 'sen' ? (ok.n > 0 ? 'arriba' : 'abajo') : (ok.n > 0 ? 'a la derecha' : 'a la izquierda')} que Q.`] },
      ],
      respuesta: [dF(exT(ok))],
    };
  }
  const RES2 = [['sen', 105, 15], ['cos', 165, 75], ['sen', 195, 75], ['cos', 105, 15], ['sen', 165, 105], ['cos', 195, 105]];
  // ---------- «Ahora tú» de la idea 2 ----------
  // A (nivel 1): qué producto es. Errores: TR16, TRF-CRUCE, TRF-SIGNO, TRF-SIN-MITAD.
  function casoForma2(rr) {
    const fn = rr.uno(['sen', 'cos']), s = 10 * rr.ent(3, 8), d = 10 * rr.ent(1, 3);
    if (s === d || s === 90) return null;
    const a = s + d, b = s - d, ok = fn === 'sen' ? `2 cos ${s}° sen ${d}°` : `−2 sen ${s}° sen ${d}°`;
    return {
      pregunta: [`¿Qué producto es igual a ${fn} ${a}° − ${fn} ${b}°?`], datos: [fD2(fn)],
      opciones: opcionesTR(ok, [
        ['lineal', `${fn} ${a - b}°`, 'TR16', `Restaste los ángulos: ${a}° − ${b}° = ${a - b}°. Eso serviría si el ${NOM[fn]} de una resta fuera la resta de los ${NOMS[fn]}, y no lo es.`],
        ['cruce', fn === 'sen' ? `2 sen ${s}° cos ${d}°` : `2 cos ${s}° cos ${d}°`, 'TRF-CRUCE', fn === 'sen'
          ? 'La semisuma y la semidiferencia están bien. Pero ese producto es el de la suma de senos; en la resta las razones se cruzan.'
          : 'La semisuma y la semidiferencia están bien. Pero ese producto es el de la suma de cosenos; en la resta salen dos senos y un menos.'],
        ['signo', fn === 'sen' ? `−2 cos ${s}° sen ${d}°` : `2 sen ${s}° sen ${d}°`, 'TRF-SIGNO', fn === 'sen'
          ? 'Las razones y los ángulos están bien. Pero el menos de adelante es de la resta de cosenos; la de senos no lo lleva.'
          : `Las razones y los ángulos están bien. Falta el menos de adelante: el coseno baja cuando el ángulo crece, y cos ${a}° es menor que cos ${b}°.`],
        ['sinmitad', fn === 'sen' ? `2 cos ${a + b}° sen ${a - b}°` : `−2 sen ${a + b}° sen ${a - b}°`, 'TRF-SIN-MITAD', `Las razones y el signo están bien. Falta sacar la mitad: van la semisuma, ${s}°, y la semidiferencia, ${d}°.`],
      ]),
      solucion: { texto: 'Se sacan la semisuma y la semidiferencia, en el orden de la resta, y se ponen en la fórmula.', ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`, SEP, `${fn} ${a}° − ${fn} ${b}° = `, dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto. Los ítems trf-01 de la prueba del curso no salen. Errores: TRF-SIN-DOS, TRF-CRUCE, TRF-SIGNO, TR16.
  const FUERA2 = new Set(['cos 255° − cos 15°', 'cos 285° − cos 15°', 'cos 195° − cos 75°']);   // trf-01 (prueba del curso)
  function casoValor2(rr) {
    const [a, b] = rr.uno(PARES_N), fn = rr.uno(['sen', 'cos']), s = (a + b) / 2, d = (a - b) / 2, E = `${fn} ${a}° − ${fn} ${b}°`;
    if (FUERA2.has(E)) return null;
    const f1 = NOT(otra(fn), s), sd = NOT('sen', d), k = fn === 'sen' ? EX(2) : EX(-2), ok = exM(k, f1, sd);
    const sinDos = exM(fn === 'sen' ? EX(1) : EX(-1), f1, sd), cruce = exM(EX(2), NOT(fn, s), NOT('cos', d)), lineal = NOT(fn, a - b);
    return {
      pregunta: [`¿Cuánto vale ${E}?`], datos: [fD2(fn), DN.not, DN.sup],
      opciones: opcionesTR(exT(ok), [
        ['sindos', exT(sinDos), 'TRF-SIN-DOS', `Los valores notables y el signo están bien: sin el 2, el producto da ${exT(sinDos)}. Falta el 2 de la fórmula.`],
        ['cruce', exT(cruce), 'TRF-CRUCE', `La semisuma, ${s}°, y la semidiferencia, ${d}°, están bien. Pero usaste el producto de la suma: 2 ${fn} ${s}° cos ${d}° da ${exT(cruce)}.`],
        ['signo', exT(exN(ok)), 'TRF-SIGNO', fn === 'sen'
          ? `El tamaño está bien. Revisa los signos: cos ${s}° es ${sgn(f1)} y sen ${d}° es ${sgn(sd)}; su producto es ${sgn(exM(f1, sd))}.`
          : `El tamaño está bien. Revisa los signos: sen ${s}° es ${sgn(f1)}, sen ${d}° es ${sgn(sd)} y la fórmula lleva un menos delante.`],
        ['lineal', exT(lineal), 'TR16', `Restaste los ángulos: ${fn} ${a - b}° = ${exT(lineal)}. Una resta de ${NOMS[fn]} no es el ${NOM[fn]} de la resta de los ángulos.`],
      ]),
      solucion: { texto: `La semisuma es ${s}° y la semidiferencia, ${d}°. Se reemplazan sus valores notables.`, ecuacion: [`${fn === 'sen' ? '2' : '−2'} ${otra(fn)} ${s}° sen ${d}° = ${fn === 'sen' ? '2' : '−2'} · ${par(exT(f1))} · ${par(exT(sd))} = `, dF(exT(ok))] },
    };
  }
  // C (nivel 3): la resta con el ángulo menor adelante. Errores: TRF-ORDEN, TRF-CRUCE, TRF-SIN-MITAD, TR16.
  const PARES_X = [[1, 3], [1, 5], [2, 4], [2, 6], [2, 8], [3, 5], [3, 7], [1, 7], [3, 9], [4, 6], [4, 10]];
  function casoOrden2(rr) {
    const [p, q] = rr.uno(PARES_X), fn = rr.uno(['sen', 'cos']), s = (p + q) / 2, d = (q - p) / 2;
    const ok = fn === 'sen' ? `−2 cos ${nx(s)} sen ${nx(d)}` : `2 sen ${nx(s)} sen ${nx(d)}`;
    return {
      pregunta: [`¿Qué producto es igual a ${fn} ${nx(p)} − ${fn} ${nx(q)}?`], datos: [fD2(fn), DN.par],
      opciones: opcionesTR(ok, [
        ['orden', fn === 'sen' ? `2 cos ${nx(s)} sen ${nx(d)}` : `−2 sen ${nx(s)} sen ${nx(d)}`, 'TRF-ORDEN', `Los ángulos y las razones están bien. Pero restaste al revés: la semidiferencia de ${nx(p)} y ${nx(q)}, en ese orden, es −${nx(d)}, y su seno cambia el signo.`],
        ['cruce', fn === 'sen' ? `−2 sen ${nx(s)} cos ${nx(d)}` : `2 cos ${nx(s)} cos ${nx(d)}`, 'TRF-CRUCE', fn === 'sen'
          ? 'El signo está bien. Pero en la resta de senos van el coseno de la semisuma y el seno de la semidiferencia.'
          : 'Ese producto es el de la suma de cosenos. En la resta van dos senos.'],
        ['sinmitad', fn === 'sen' ? `−2 cos ${nx(p + q)} sen ${nx(q - p)}` : `2 sen ${nx(p + q)} sen ${nx(q - p)}`, 'TRF-SIN-MITAD', `El signo y las razones están bien. Falta sacar la mitad: la semisuma es ${nx(s)}, no ${nx(p + q)}.`],
        ['lineal', `${fn === 'sen' ? '−' : ''}${fn} ${nx(q - p)}`, 'TR16', `Restaste los ángulos y tomaste el ${NOM[fn]}: ${fn}(${nx(p)} − ${nx(q)}) = ${fn === 'sen' ? '−' : ''}${fn} ${nx(q - p)}. Pero una resta de ${NOMS[fn]} no es el ${NOM[fn]} de la resta de los ángulos.`],
      ]),
      solucion: { texto: `La semisuma es ${nx(s)} y la semidiferencia, en el orden escrito, −${nx(d)}. El seno de un ángulo opuesto cambia el signo del producto.`, ecuacion: [`${fn} ${nx(p)} − ${fn} ${nx(q)} = `, dF(ok)] },
    };
  }

  const MIRA2 = (() => {
    const [mx, my] = medio(120, 80), K = [C(120), S(80)];
    return RUEDA('bici', {
      arcos: [giro(0, 100, 0.3, '100°', { desde: 2 }), giro(100, 120, 0.75, '20°', { desde: 2 })],
      rayos: [{ ang: 100, largo: 1.22, grosor: 'contorno', discontinua: true, punta: false, desde: 2 }],
      segmentos: [
        { de: [C(80), S(80)], a: [C(120), S(120)], grosor: 'contorno' },
        { de: K, a: [C(120), S(120)], color: 'o' },
        { de: [C(80), S(80)], a: K, color: 'i', desde: 5 },
        { de: [0, 0], a: [C(120), S(120)], grosor: 'contorno', desde: 2 },
      ],
      puntos: [enAro(120, 'P'), enAro(80, 'Q', { lado: 'ne' }), { x: mx, y: my, rotulo: 'M', lado: 'n', desde: 2 }, { x: 0, y: 0, rotulo: 'O', lado: 'so' }],
      alt: 'Rueda de bicicleta con P en 120° y Q en 80°: la cuerda PQ es perpendicular a OM, que apunta a 100°; P queda un poco más abajo y más a la izquierda que Q',
    });
  })();
  const restaProducto = {
    id: 'restas-producto',
    titulo: 'Resta a producto',
    pregunta: '¿Qué producto da la resta de dos senos o de dos cosenos?',
    temas: ['Suma a producto'],
    pieza: 'trig-pos',
    aprendizaje: 'En la resta de senos las razones se cruzan; en la de cosenos salen dos senos y un menos. El orden fija el signo.',
    actividad: 'Mover dos reflectores de una rueda de bicicleta y medir cuánto más arriba queda uno.',
    lee: {
      tarjetas: [
        { titulo: 'Dos reflectores', texto: ['Una bicicleta está volteada en el taller y su rueda, de radio 1, gira libre. En el aro hay dos reflectores: P, que giró un ángulo ', AL, ' desde la derecha, y Q, que giró un ángulo ', BE, '. Sus alturas sobre el eje de la rueda son los senos de esos ángulos.'],
          pieza: 'trig-pos', dibujo: { datos: dosRef(60, 20, { arcos: false, p: 'P: α', q: 'Q: β' }), estado: {} } },
        { titulo: 'Restar alturas', texto: 'La resta del seno de α menos el seno de β dice cuánto más arriba está P que Q. Si sale negativa, P está más abajo. El orden importa: al restar al revés sale el mismo número con el signo cambiado.' },
        { titulo: 'La cuerda PQ', texto: 'La línea recta que une P con Q se llama cuerda. Para ir de Q a P por la cuerda se sube la resta de alturas, que en el dibujo es el tramo naranja, y se avanza hacia un lado la resta de avances, que es el tramo turquesa.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve los dos reflectores en el primer cuarto de vuelta. Mira cuánto más arriba queda P que Q, y cómo cambia esa resta cuando los dos suben por la rueda sin cambiar su separación.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'La rueda de una bicicleta volteada tiene dos reflectores, P y Q. Muévelos y mira cuánto más arriba queda P.',
      mision: {
        texto: 'Haz que P quede exactamente 0,5 más arriba que Q.',
        logrado: val => Math.abs(S(val.a) - S(val.b) - 0.5) < 1e-9,
        bien: 'Listo: con P en lo más alto, que es 1, y Q a media altura.',
      },
      voz: '¿La resta depende solo de la separación?',
      leyenda: [
        { s: AL, t: 'el ángulo del reflector P' },
        { s: BE, t: 'el ángulo del reflector Q' },
        { s: dO('tramo naranja'), t: 'la resta de alturas' },
        { s: dI('tramo turquesa'), t: 'la resta de avances' },
      ],
      controles: [
        { id: 'a', etiqueta: 'ángulo α de P', color: 'c-h', min: 40, max: 90, paso: 10, inicio: 60, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'ángulo β de Q', color: 'c-h', min: 0, max: 30, paso: 10, inicio: 10, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: juego2(val), estado: {} }),
      lectura: val => lectura2(val.a, val.b),
      minimo: 3,
      arrastres: [manija('ref-p', 'reflector P', juego2, 'a'), manija('ref-q', 'reflector Q', juego2, 'b')],
    },
    predice: {
      pregunta: 'Con P en 50° y Q en 10°, P está unos 0,59 más arriba que Q. La rueda gira 70° más: P queda en 120° y Q en 80°. ¿Cómo queda P?',
      datos: ['Las alturas se miden desde el eje de la rueda, que tiene radio 1.', 'Los dos reflectores siguen separados 40°.'],
      voz: 'Mira por dónde pasa cada reflector.',
      opciones: [
        { id: 'c', texto: 'Más abajo que Q', correcta: true },
        { id: 'igual', texto: 'Unos 0,59 más arriba: siguen igual de separados', error: 'TRF-SOLO-SEPARACION', siFuera: 'La separación sí es la misma. Pero la resta de alturas también depende de dónde están los dos: cerca de lo más alto, el aro casi no sube, y después baja.' },
        { id: 'menos', texto: 'Más arriba que Q, pero menos de 0,59', error: 'TRF-ORDEN', siFuera: 'Bien visto que la resta se achica al subir por la rueda. Pero P ya pasó lo más alto, que está en 90°, y viene bajando: quedó más lejos de 90° que Q.' },
        { id: 'misma', texto: 'A la misma altura que Q', error: 'TRF-SIMETRIA', siFuera: 'Estarían a la misma altura si quedaran a igual distancia de lo más alto, como 100° y 80°. Pero P quedó a 30° de los 90° y Q, a solo 10°.' },
      ],
      dibujo: { datos: dosRef(50, 10, { arcos: false, catetos: false, p: 'P: 50°', q: 'Q: 10°', alt: 'La rueda de bicicleta con el reflector P en 50° y el Q en 10°, unidos por una cuerda' }), estado: {} },
      revelar: { datos: dosRef(120, 80, { arcos: false, p: 'P: 120°', q: 'Q: 80°', ladoQ: 'ne',
        alt: 'Con P en 120° y Q en 80°, la cuerda baja de Q a P: P queda un poco más abajo que Q' }), estado: {} },
      coincide: 'Coincide: P pasó lo más alto y quedó más abajo que Q.',
      noCoincide: 'Revisemos: P ya pasó lo más alto de la rueda y viene bajando. Queda un poco más abajo que Q.',
    },
    mira: {
      haz: ['Mide media cuerda', 'Mira hacia dónde va la cuerda', 'Pon el signo', 'Mira la parte horizontal'],
      datos: MIRA2,
      voz: 'La cuerda cruza a la línea del medio.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Para ir de Q a P por la cuerda se sube la resta de alturas. Aquí sale negativa, así que en realidad se baja un poco.', ecuacion: ['sen 120° − sen 80° = subida de Q a P'] },
        { estado: { corte: 2 }, texto: 'Como en la suma, el punto medio M está en la dirección de la semisuma. Media cuerda, de M a P, mide el seno de la semidiferencia, porque OP mide 1.', ecuacion: [{ frac: ['120° + 80°', '2'] }, ' = 100°', SEP, { frac: ['120° − 80°', '2'] }, ' = 20°', SEP, 'PQ = 2 sen 20°'] },
        { estado: { corte: 3 }, texto: 'La cuerda es perpendicular a OM, que apunta a 100°. Una línea perpendicular cambia los papeles: su parte vertical lleva el coseno de 100°, y no el seno.', ecuacion: ['sen 120° − sen 80° = 2 cos 100° sen 20°'] },
        { estado: { corte: 4 }, texto: 'El coseno de 100° es negativo, porque 100° ya pasó de 90°. Por eso la resta sale negativa y P queda más abajo que Q.', ecuacion: ['2 cos 100° sen 20° ≈ −0,12'] },
        { estado: { corte: 5 }, texto: 'La parte horizontal de la cuerda lleva el seno de 100° y un menos delante: por arriba de la rueda, al girar se avanza hacia la izquierda.', ecuacion: ['cos 120° − cos 80° = −2 sen 100° sen 20°'] },
      ],
    },
    regla: {
      texto: 'Una resta de dos senos también es un producto, pero las razones se cruzan: el doble del coseno de la semisuma por el seno de la semidiferencia. Una resta de cosenos es menos el doble del seno de la semisuma por el seno de la semidiferencia. La semidiferencia se resta en el mismo orden que la expresión.',
      ecuacion: ['sen ', AL, ' − sen ', BE, ' = 2 cos ', SEMIS, ' sen ', SEMID, SEP, 'cos ', AL, ' − cos ', BE, ' = −2 sen ', SEMIS, ' sen ', SEMID],
      condicion: 'α y β están en la misma unidad y la semidiferencia respeta el orden de la resta; si se resta al revés, el resultado cambia de signo, porque el seno de un ángulo opuesto es el opuesto del seno.',
      voz: 'En la resta, las razones se cruzan.',
    },
    mundo: MUNDO2,
    resuelve: { generar: sem => resuelve2(...ciclo(RES2, sem)) },
    ahoraTu: {
      voz: 'Cuida el orden de la resta y el signo.',
      generar(sem) { return sinRepetir(ciclo([casoForma2, casoValor2, casoOrden2], sem), sem, restaProducto); },
    },
  };

  // ======================= Idea 3: cocientes y factor común =======================
  // Cambia: los ángulos α (de 50° a 80°) y β (de 0° a 20°) de dos canastillas. · Permanece: la rueda y el reflector del centro.
  // · Progresa: el haz que pasa por M; su inclinación es la suma de alturas entre la suma de avances. · Se reserva: dos
  // canastillas opuestas (la predicción): M cae en el centro y el cociente es cero entre cero. · Debe verse: que el
  // cociente es la tangente de la semisuma, pero solo donde el factor que se cancela no vale cero.
  function conHaz(a, b, o = {}) {
    const [mx, my] = medio(a, b), enCentro = Math.hypot(mx, my) < 1e-9, s = (a + b) / 2;
    return RUEDA('rueda', {
      rayos: enCentro || o.haz === false ? [] : [{ ang: s, largo: 1.25, grosor: 'contorno', discontinua: true, punta: false }],
      segmentos: [
        { de: [C(a), S(a)], a: [C(b), S(b)], grosor: 'contorno' },
        ...(o.triangulo === false || enCentro ? [] : [{ de: [0, 0], a: [mx, 0], color: 'i' }, { de: [mx, 0], a: [mx, my], color: 'o' }]),
      ],
      puntos: [enAro(a, o.p || 'P'), enAro(b, o.q || 'Q'),
        ...(o.m === false ? [] : [{ x: mx, y: my, rotulo: 'M', lado: enCentro ? 'se' : 'o' }])],
      alt: o.alt || `Rueda de la fortuna con las canastillas P en ${a}° y Q en ${b}°; el haz del reflector sale del centro y pasa por su punto medio M, con una inclinación de ${fx(Math.tan(rad(s)))}`,
    });
  }
  const juego3 = val => conHaz(val.a, val.b);
  function lectura3(a, b) {
    const s = (a + b) / 2, q = Math.tan(rad(s));
    return [`alturas ÷ avances ${igu(q)} ${fx(q)}`, SEP, `tan ${fx(s, 1)}° ${igu(q)} ${fx(q)}`];
  }
  const D3 = {
    ct: '(sen α + sen β) / (cos α + cos β) = tan((α + β)/2), si cos α + cos β ≠ 0.',
    cd: '(sen α − sen β) / (cos α + cos β) = tan((α − β)/2), si cos α + cos β ≠ 0.',
    tan: 'tan x = sen x / cos x y cot x = cos x / sen x.',
    tn: 'tan 30° = √3/3, tan 45° = 1 y tan 60° = √3.',
  };
  const TANX = { 30: '√3/3', 45: '1', 60: '√3', 120: '−√3', 135: '−1', 150: '−√3/3' };
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Cociente de sumas', enunciado: 'Simplifica E = (sen 70° + sen 30°) / (cos 70° + cos 30°).',
      datos: [D3.ct],
      solucion: [{ texto: 'El denominador no vale cero, porque los dos cosenos son positivos. El cociente es la tangente de la semisuma, que es 50°:', ecuacion: ['E = tan 50°'] }],
      respuesta: ['E = ', dF('tan 50°')] },
    { nivel: 1, titulo: 'Con una letra', enunciado: 'Simplifica E = (sen 5x + sen x) / (cos 5x + cos x).',
      datos: [D3.ct],
      solucion: [{ texto: 'La semisuma de 5x y x es 3x. Donde el denominador no vale cero, queda su tangente:', ecuacion: ['E = tan 3x'] }],
      respuesta: ['E = ', dF('tan 3x')] },
    { nivel: 1, titulo: 'Una resta arriba', enunciado: 'Simplifica E = (sen 7x − sen 3x) / (cos 7x + cos 3x).',
      datos: [D3.cd],
      solucion: [{ texto: 'Con una resta de senos arriba queda la tangente de la semidiferencia, que es 2x:', ecuacion: ['E = tan 2x'] }],
      respuesta: ['E = ', dF('tan 2x')] },
    { nivel: 1, titulo: 'Un valor notable', enunciado: 'Calcula E = (sen 80° + sen 40°) / (cos 80° + cos 40°).',
      datos: [D3.ct, D3.tn],
      solucion: [{ texto: 'La semisuma de 80° y 40° es 60°, y su tangente es notable:', ecuacion: ['E = tan 60° = √3'] }],
      respuesta: ['E = ', dF('√3')] },
    { nivel: 1, titulo: '¿Existe el cociente?', enunciado: '¿Existe E = (sen 3x + sen x) / (cos 3x + cos x) cuando x = 90°?',
      datos: ['Un cociente existe solo si su denominador no vale cero.', 'cos 270° = 0 y cos 90° = 0.'],
      solucion: [{ texto: 'Se reemplaza x por 90° en el denominador. Da cero, y no se puede dividir entre cero:', ecuacion: ['cos 270° + cos 90° = 0 + 0 = 0'] }],
      respuesta: [neg('No existe'), ': el denominador vale 0'] },
    { nivel: 2, titulo: 'Transformar y cancelar', enunciado: 'Simplifica E = (sen 5x + sen 3x) / (cos 5x + cos 3x).',
      datos: [D1.sp, D1.cp, D3.tan],
      solucion: [{ texto: 'Se transforman las dos sumas, con semisuma 4x y semidiferencia x:', ecuacion: ['E = ', { frac: ['2 sen 4x cos x', '2 cos 4x cos x'] }] },
        { texto: 'El factor 2 cos x está arriba y abajo. Donde no vale cero, se cancela, y queda seno entre coseno:', ecuacion: ['E = ', { frac: ['sen 4x', 'cos 4x'] }, ' = tan 4x'] }],
      respuesta: ['E = ', dF('tan 4x'), ', si cos x ≠ 0'] },
    { nivel: 2, titulo: 'Sale una cotangente', enunciado: 'Simplifica E = (cos 3x + cos x) / (sen 3x − sen x).',
      datos: [D1.cp, D2.rs, D3.tan],
      solucion: [{ texto: 'Arriba, una suma de cosenos; abajo, una resta de senos. Las dos con semisuma 2x y semidiferencia x:', ecuacion: ['E = ', { frac: ['2 cos 2x cos x', '2 cos 2x sen x'] }] },
        { texto: 'Se cancela 2 cos 2x, donde no vale cero. Queda coseno entre seno:', ecuacion: ['E = ', { frac: ['cos x', 'sen x'] }, ' = cot x'] }],
      respuesta: ['E = ', dF('cot x'), ', si cos 2x ≠ 0'] },
    { nivel: 2, titulo: 'Resta de cosenos arriba', enunciado: 'Simplifica E = (cos x − cos 5x) / (sen 5x + sen x).',
      datos: [D2.rc, D1.sp, DN.par, D3.tan],
      solucion: [{ texto: 'Arriba la semidiferencia sale negativa, −2x, y los dos menos se van. Abajo, la suma de senos:', ecuacion: ['E = ', { frac: ['2 sen 3x sen 2x', '2 sen 3x cos 2x'] }] },
        { texto: 'Se cancela 2 sen 3x, donde no vale cero:', ecuacion: ['E = ', { frac: ['sen 2x', 'cos 2x'] }, ' = tan 2x'] }],
      respuesta: ['E = ', dF('tan 2x'), ', si sen 3x ≠ 0'] },
    { nivel: 2, titulo: 'Tres términos arriba y abajo', enunciado: 'Simplifica E = (sen x + sen 3x + sen 5x) / (cos x + cos 3x + cos 5x).',
      datos: [D1.sp, D1.cp, D1.fc, D3.tan],
      solucion: [{ texto: 'En cada suma se juntan los extremos y se saca factor común:', ecuacion: ['E = ', { frac: ['sen 3x (1 + 2 cos 2x)', 'cos 3x (1 + 2 cos 2x)'] }] },
        { texto: 'Se cancela el paréntesis, donde no vale cero:', ecuacion: ['E = ', { frac: ['sen 3x', 'cos 3x'] }, ' = tan 3x'] }],
      respuesta: ['E = ', dF('tan 3x'), ', si 1 + 2 cos 2x ≠ 0'] },
    { nivel: 2, titulo: 'Con ángulos notables', enunciado: 'Calcula E = (sen 75° − sen 15°) / (cos 75° + cos 15°).',
      datos: [D2.rs, D1.cp, D3.tan, D3.tn],
      solucion: [{ texto: 'La semisuma es 45° y la semidiferencia, 30°:', ecuacion: ['E = ', { frac: ['2 cos 45° sen 30°', '2 cos 45° cos 30°'] }] },
        { texto: 'Se cancela 2 cos 45°, que no vale cero, y queda la tangente de 30°:', ecuacion: ['E = tan 30° = √3/3'] }],
      respuesta: ['E = ', dF('√3/3')] },
    { nivel: 3, titulo: 'Un ángulo agudo', enunciado: '¿Qué ángulo agudo x cumple tan x = (sen 50° + sen 10°) / (cos 50° + cos 10°)?',
      alternativas: ['60°', '20°', '30°', '40°'],
      datos: [D1.sp, D1.cp, D3.tan],
      solucion: [{ texto: 'Arriba y abajo, semisuma 30° y semidiferencia 20°. Se cancela 2 cos 20°, que no vale cero:', ecuacion: ['tan x = ', { frac: ['2 sen 30° cos 20°', '2 cos 30° cos 20°'] }, ' = tan 30°'] },
        { texto: 'El único ángulo agudo con esa tangente es 30°.' },
        { texto: [neg('A'), ' suma los dos ángulos. ', neg('B'), ' se queda con la semidiferencia, que es el factor que se cancela. ', neg('D'), ' resta los ángulos.'] }],
      respuesta: [neg('C'), ': ', dH('30°')] },
    { nivel: 3, titulo: 'Con resta de cosenos', enunciado: 'Simplifica E = (sen 8x + sen 2x) / (cos 8x − cos 2x).',
      alternativas: ['cot 3x', 'tan 3x', '−tan 3x', '−cot 3x'],
      datos: [D1.sp, D2.rc, D3.tan],
      solucion: [{ texto: 'Semisuma 5x y semidiferencia 3x. La resta de cosenos trae su menos:', ecuacion: ['E = ', { frac: ['2 sen 5x cos 3x', '−2 sen 5x sen 3x'] }] },
        { texto: 'Se cancela 2 sen 5x, donde no vale cero. Queda coseno entre seno, con el menos:', ecuacion: ['E = −', { frac: ['cos 3x', 'sen 3x'] }, ' = −cot 3x'] },
        { texto: [neg('A'), ' pierde el menos de la resta de cosenos. ', neg('B'), ' además invierte la fracción. ', neg('C'), ' conserva el menos, pero invierte la fracción.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('−cot 3x')] },
    { nivel: 3, titulo: 'Dónde no existe', enunciado: 'E = (sen 5x + sen x) / (cos 5x + cos x) se simplifica a tan 3x. ¿En cuál de estos ángulos tan 3x existe, pero E no?',
      alternativas: ['30°', '15°', '60°', '20°', '45°'],
      datos: [D1.cp, 'cos 90° = 0 y tan 135° = −1.'],
      solucion: [{ texto: 'El denominador de E, transformado, tiene dos factores con coseno. E no existe donde cualquiera de los dos vale cero:', ecuacion: ['cos 5x + cos x = 2 cos 3x cos 2x'] },
        { texto: 'En 45°, cos 2x es cos 90°, que vale cero: E es cero entre cero. Pero tan 3x es tan 135°, que sí existe.' },
        { texto: [neg('A'), ': en 30° tampoco existe tan 3x, porque es tan 90°. En ', neg('B'), ', ', neg('C'), ' y ', neg('D'), ' el denominador no vale cero, y E existe.'] }],
      respuesta: [neg('E'), ': ', dH('45°')] },
    { nivel: 3, titulo: 'Con la suma de los ángulos', enunciado: 'Si α + β = 120°, ¿cuánto vale (sen α + sen β) / (cos α + cos β)?',
      alternativas: ['√3', '√3/3', '−√3', '1'],
      datos: [D1.sp, D1.cp, D3.tan, D3.tn, 'tan 120° = −√3.'],
      solucion: [{ texto: 'No hace falta conocer α ni β: al transformar se cancela el coseno de la semidiferencia y queda la tangente de la semisuma, que es 60°.', ecuacion: ['tan 60° = √3'] },
        { texto: [neg('B'), ' saca la mitad dos veces y responde tan 30°. ', neg('C'), ' no saca la mitad: tan 120°. ', neg('D'), ' supone que arriba y abajo valen lo mismo.'] }],
      respuesta: [neg('A'), ': ', dF('√3')] },
    { nivel: 3, titulo: 'Un número escondido', enunciado: 'Si (cos x − cos 3x) / (sen 3x − sen x) = tan nx en todos los ángulos donde existe, ¿cuánto vale n?',
      alternativas: ['1', '2', '4', '3'],
      datos: [D2.rc, D2.rs, DN.par, D3.tan],
      solucion: [{ texto: 'Arriba, la semidiferencia es −x y los dos menos se van. Abajo, semisuma 2x y semidiferencia x:', ecuacion: [{ frac: ['2 sen 2x sen x', '2 cos 2x sen x'] }, ' = tan 2x'] },
        { texto: 'Se canceló 2 sen x. Queda la tangente de 2x: n vale 2.' },
        { texto: [neg('A'), ' se queda con la semidiferencia, que es la que se cancela. ', neg('C'), ' suma los ángulos sin sacar la mitad. ', neg('D'), ' toma el ángulo mayor.'] }],
      respuesta: [neg('B'), ': n = ', dF('2')] },
  ];
  const MUNDO3 = {
    hecho: 'Cada espejo mira a medio camino',
    parrafos: [
      'En el desierto de Atacama, la planta solar Cerro Dominador tiene unos 10 600 espejos que siguen al Sol durante todo el día. Cada uno debe mandar su reflejo a lo alto de una torre, y para lograrlo tiene que mirar hacia un lugar muy preciso.',
      ['Un espejo refleja la luz con el mismo ángulo con que le llega. Por eso debe mirar justo a la mitad entre el Sol y la torre, que es la semisuma de sus dos direcciones. La regla dice lo mismo:',
        { linea: [{ frac: [['sen ', AL, ' + sen ', BE], ['cos ', AL, ' + cos ', BE]] }, ' = tan ', SEMIS] },
        'Al sumar las alturas y los avances de las dos direcciones, el cociente da la inclinación de la dirección media.'],
    ],
    pregunta: {
      texto: 'Desde un espejo, el Sol se ve a 70° sobre el suelo y lo alto de la torre, a 10°, los dos hacia el mismo lado. ¿Hacia qué ángulo debe mirar el espejo?',
      opciones: [
        { id: 'c', texto: 'A 40°: la semisuma', correcta: true },
        { id: 'suma', texto: 'A 80°: la suma', error: 'TR16', siFuera: 'Las dos direcciones sí se combinan, pero no se suman: a 80° el espejo miraría más arriba que el propio Sol. Va la mitad de la suma.' },
        { id: 'semi', texto: 'A 30°: la mitad de la resta', error: 'TRF-CRUCE', siFuera: 'Esa es la semidiferencia: dice cuánto se aparta cada dirección de la del medio. El espejo mira a la del medio, que es la semisuma.' },
        { id: 'resta', texto: 'A 60°: la resta', error: 'TRF-SIN-MITAD', siFuera: 'La resta dice cuánto hay entre el Sol y la torre. El espejo no mira a esa separación, sino al medio de las dos direcciones.' },
      ],
      porque: 'La dirección media entre 70° y 10° es su semisuma. Así la luz llega y sale con el mismo ángulo: la dirección del Sol y la de la torre quedan a 30° de la del espejo, una a cada lado.',
    },
    fuente: 'Acciona, ficha de la planta termosolar Cerro Dominador, Chile (10 600 heliostatos); ley de la reflexión.',
  };
  // ---------- «Así se resuelve» de la idea 3: un cociente con ángulos que no son notables ----------
  function resuelve3(sg, a, b) {
    const s = (a + b) / 2, d = (a - b) / 2, mas = sg === '+', t = mas ? s : d, comun = mas ? `2 cos ${d}°` : `2 cos ${s}°`;
    const num = mas ? `2 sen ${s}° cos ${d}°` : `2 cos ${s}° sen ${d}°`, den = `2 cos ${s}° cos ${d}°`;
    const E = `(sen ${a}° ${sg} sen ${b}°) / (cos ${a}° + cos ${b}°)`, v = (S(a) + (mas ? 1 : -1) * S(b)) / (C(a) + C(b));
    return {
      enunciado: [`Calcula E = ${E}.`],
      datos: [mas ? D1.sp : D2.rs, D1.cp, D3.tan, D3.tn, 'tan(180° − x) = −tan x.'],
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor exacto de un cociente. Arriba hay una ', mas ? 'suma' : 'resta', ' de senos y abajo, una suma de cosenos.'] },
        { tipo: 'datos', texto: ['Arriba y abajo están los mismos ángulos. Su semisuma y su semidiferencia son:'], ecuacion: [{ frac: [`${a}° + ${b}°`, '2'] }, ` = ${s}°`, SEP, { frac: [`${a}° − ${b}°`, '2'] }, ` = ${d}°`] },
        { tipo: 'regla', texto: ['Se transforman el numerador y el denominador en productos, para buscar un factor común.'], ecuacion: ['E = ', { frac: [num, den] }] },
        { tipo: 'cuentas', texto: [`El factor ${comun} está arriba y abajo, y no vale cero: se cancela. Queda seno entre coseno de ${t}°, que es su tangente.`], ecuacion: [`E = tan ${t}° = ${TANX[t]}`] },
        { tipo: 'sentido', texto: [`Con calculadora, el numerador es unos ${fx(S(a) + (mas ? 1 : -1) * S(b))} y el denominador, unos ${fx(C(a) + C(b))}: su cociente es unos ${fx(v)}, igual que ${TANX[t]}.`] },
      ],
      respuesta: ['E = ', dF(TANX[t])],
    };
  }
  const RES3 = [['+', 105, 15], ['−', 105, 15], ['+', 165, 75], ['+', 45, 15], ['−', 135, 15], ['+', 75, 15]];
  // ---------- «Ahora tú» de la idea 3 ----------
  // A (nivel 1): suma de senos entre suma de cosenos. Los ítems tt-02 de la prueba del curso, (11, 5) y (9, 5), no están
  // en la lista. Errores: TRF-SIN-MITAD, TRF-CRUCE, TRF-INVIERTE, TRID-REPARTE.
  const PQ3 = [[5, 1], [5, 3], [7, 1], [7, 3], [7, 5], [9, 1], [9, 3], [9, 7], [6, 2], [6, 4], [8, 2], [8, 4], [8, 6], [3, 1], [4, 2], [10, 2]];
  function casoTan3(rr) {
    const [p, q] = rr.uno(PQ3), s = (p + q) / 2, d = (p - q) / 2, ok = `tan ${nx(s)}`;
    return {
      pregunta: [`Simplifica E = (sen ${nx(p)} + sen ${nx(q)}) / (cos ${nx(p)} + cos ${nx(q)}).`], datos: [D1.sp, D1.cp, D3.tan],
      opciones: opcionesTR(ok, [
        ['sinmitad', `tan ${nx(p + q)}`, 'TRF-SIN-MITAD', `Sumaste los ángulos: ${nx(p)} + ${nx(q)} = ${nx(p + q)}. Falta sacar la mitad: la que queda es la semisuma, ${nx(s)}.`],
        ['semidif', `tan ${nx(d)}`, 'TRF-CRUCE', `La semidiferencia, ${nx(d)}, sí aparece: está en el factor cos ${nx(d)}, arriba y abajo. Pero ese es el factor que se cancela; queda la semisuma.`],
        ['invierte', `cot ${nx(s)}`, 'TRF-INVIERTE', `El ángulo está bien. Pero arriba queda sen ${nx(s)} y abajo, cos ${nx(s)}: seno entre coseno es tangente.`],
        ['reparte', `tan ${nx(p)} + tan ${nx(q)}`, 'TRID-REPARTE', 'Dividiste cada seno entre su coseno. Una fracción de sumas no se reparte así: primero se transforma cada suma en producto.'],
      ]),
      solucion: { texto: `Arriba queda 2 sen ${nx(s)} cos ${nx(d)} y abajo, 2 cos ${nx(s)} cos ${nx(d)}. Se cancela 2 cos ${nx(d)}, donde no vale cero.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // B (nivel 2): restas y sumas mezcladas. Los ítems trf-02 de la prueba del curso, (9, 3) y (11, 3) con resta de senos
  // arriba, no salen. Errores: TRF-INVIERTE, TRF-CRUCE, TRF-SIGNO, TRF-SIN-MITAD.
  function casoMixto3(rr) {
    const [p, q] = rr.uno(PQ3.concat([[11, 3], [11, 7]])), s = (p + q) / 2, d = (p - q) / 2, f = rr.ent(1, 4);
    if (f === 1 && q === 3 && (p === 9 || p === 11)) return null;
    const P = nx(p), Q = nx(q);
    const F = {
      1: [`(sen ${P} − sen ${Q}) / (cos ${P} + cos ${Q})`, 'tan', `2 cos ${nx(s)} sen ${nx(d)}`, `2 cos ${nx(s)} cos ${nx(d)}`, `2 cos ${nx(s)}`, [D2.rs, D1.cp]],
      2: [`(cos ${Q} − cos ${P}) / (sen ${P} + sen ${Q})`, 'tan', `2 sen ${nx(s)} sen ${nx(d)}`, `2 sen ${nx(s)} cos ${nx(d)}`, `2 sen ${nx(s)}`, [D2.rc, D1.sp, DN.par]],
      3: [`(cos ${P} + cos ${Q}) / (sen ${P} − sen ${Q})`, 'cot', `2 cos ${nx(s)} cos ${nx(d)}`, `2 cos ${nx(s)} sen ${nx(d)}`, `2 cos ${nx(s)}`, [D1.cp, D2.rs]],
      4: [`(sen ${P} + sen ${Q}) / (cos ${Q} − cos ${P})`, 'cot', `2 sen ${nx(s)} cos ${nx(d)}`, `2 sen ${nx(s)} sen ${nx(d)}`, `2 sen ${nx(s)}`, [D1.sp, D2.rc, DN.par]],
    }[f];
    const [E, fn, num, den, comun, datos] = F, ok = `${fn} ${nx(d)}`, inv = fn === 'tan' ? 'cot' : 'tan';
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: datos.concat([D3.tan]),
      opciones: opcionesTR(ok, [
        ['invierte', `${inv} ${nx(d)}`, 'TRF-INVIERTE', `El ángulo está bien. Pero después de cancelar queda ${fn === 'tan' ? 'seno entre coseno, que es tangente' : 'coseno entre seno, que es cotangente'}.`],
        ['semisuma', `${fn} ${nx(s)}`, 'TRF-CRUCE', `La semisuma, ${nx(s)}, sí aparece, pero en el factor ${comun}, que está arriba y abajo y se cancela. Queda la semidiferencia.`],
        ['signo', `−${ok}`, 'TRF-SIGNO', f === 2 || f === 4
          ? `Bien que la resta de cosenos lleva un menos. Pero aquí está escrita con el ángulo menor adelante: la semidiferencia es negativa y los dos menos se van.`
          : 'Las razones y el ángulo están bien. Pero aquí no hay ningún menos: la resta de senos no lo lleva.'],
        ['sinmitad', `${fn} ${nx(p - q)}`, 'TRF-SIN-MITAD', `Restaste los ángulos: ${P} − ${Q} = ${nx(p - q)}. Falta sacar la mitad: la semidiferencia es ${nx(d)}.`],
      ]),
      solucion: { texto: `Arriba queda ${num} y abajo, ${den}. Se cancela ${comun}, donde no vale cero.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // C (nivel 3): dónde no existe el cociente. Errores: TRF-CERO-ARRIBA, TRF-DOMINIO.
  function casoDominio3(rr) {
    const [p, q] = rr.uno([[5, 1], [7, 3], [9, 5], [6, 2], [8, 4], [7, 1], [9, 3], [10, 2], [8, 2], [4, 2], [3, 1]]), s = (p + q) / 2, d = (p - q) / 2;
    if (90 % d) return null;
    const ok = 90 / d, den = g => C(p * g) + C(q * g), num = g => S(p * g) + S(q * g);
    const cands = [[0, 'TRF-CERO-ARRIBA'], [180 / s, 'TRF-CERO-ARRIBA'], [ok / 2, 'TRF-DOMINIO'], [2 * ok / 3, 'TRF-DOMINIO'], [ok + 15, 'TRF-DOMINIO'], [ok - 15, 'TRF-DOMINIO'], [10, 'TRF-DOMINIO']]
      .filter(([g]) => Number.isInteger(g) && g >= 0 && g <= 180 && g !== ok && Math.abs(den(g)) > 1e-6);
    return {
      pregunta: [`¿En cuál de estos ángulos no existe E = (sen ${nx(p)} + sen ${nx(q)}) / (cos ${nx(p)} + cos ${nx(q)})?`],
      datos: [D1.cp, 'Un cociente existe solo si su denominador no vale cero.', 'cos 90° = 0.'],
      opciones: opcionesTR(`${ok}°`, cands.map(([g, cod], i) => [`g${i}`, `${g}°`, cod, Math.abs(num(g)) < 1e-9
        ? `En ${g}° el numerador sí vale cero, pero el denominador no: vale ${fx(den(g))}. Cero entre un número que no es cero da 0, y E existe.`
        : `En ${g}° el denominador vale unos ${fx(den(g))}, que no es cero: E existe. Hay que buscar dónde se anula cos ${nx(s)} o cos ${nx(d)}.`])),
      solucion: { texto: `El denominador es 2 cos ${nx(s)} cos ${nx(d)}. En ${ok}°, cos ${nx(d)} es cos 90°, que vale cero: ahí E no existe.`, ecuacion: ['x = ', dH(`${ok}°`)] },
    };
  }

  const cocientes = {
    id: 'cocientes',
    titulo: 'Cocientes y factor común',
    pregunta: '¿Qué queda al dividir dos sumas ya transformadas?',
    temas: ['Suma a producto'],
    pieza: 'trig-pos',
    aprendizaje: 'Al transformar arriba y abajo aparece un factor común; se cancela solo donde no vale cero, y queda una tangente.',
    actividad: 'Apuntar un reflector al punto medio de dos canastillas y leer su inclinación.',
    lee: {
      tarjetas: [
        { titulo: 'Un reflector en el centro', texto: 'De noche, un reflector en el centro O de la rueda de la fortuna apunta siempre a M, el punto medio entre las canastillas P y Q. La inclinación de su haz es la altura de M dividida entre el avance de M.',
          pieza: 'trig-pos', dibujo: { datos: conHaz(60, 20), estado: {} } },
        { titulo: 'Dividir dos sumas', texto: ['La altura de M es la mitad de la suma de las alturas de P y Q, y su avance, la mitad de la suma de los avances. Al dividir, las dos mitades se van. La inclinación del haz es una suma de senos entre una suma de cosenos:'],
          ecuacion: [{ frac: [['sen ', AL, ' + sen ', BE], ['cos ', AL, ' + cos ', BE]] }] },
        { titulo: 'Antes de dividir', texto: 'Una división existe solo si lo de abajo no vale cero. Y un factor que está arriba y abajo se quita solo si no vale cero, porque quitarlo es dividir arriba y abajo entre él.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve P y Q por el primer cuarto de vuelta. Compara la división de las dos sumas con la tangente que aparece a su lado, y mira hacia dónde apunta el haz.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Un reflector en el centro de la rueda apunta al punto medio M de dos canastillas. Mueve P y Q.',
      mision: {
        texto: 'Mueve P y Q hasta que alturas ÷ avances valga exactamente 1.',
        logrado: val => Math.abs(Math.tan(rad((val.a + val.b) / 2)) - 1) < 1e-9,
        bien: 'Listo: el haz apunta a 45°, a medio camino entre arriba y la derecha.',
      },
      voz: '¿De qué ángulo es la tangente que aparece?',
      leyenda: [
        { s: 'M', t: 'el punto medio entre P y Q' },
        { s: dO('tramo naranja'), t: 'la altura de M' },
        { s: dI('tramo turquesa'), t: 'el avance de M' },
        { s: 'línea punteada', t: 'el haz del reflector' },
      ],
      controles: [
        { id: 'a', etiqueta: 'ángulo α de P', color: 'c-h', min: 50, max: 80, paso: 10, inicio: 50, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'ángulo β de Q', color: 'c-h', min: 0, max: 20, paso: 10, inicio: 20, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: juego3(val), estado: {} }),
      lectura: val => lectura3(val.a, val.b),
      minimo: 3,
      arrastres: [manija('can-p', 'canastilla P', juego3, 'a'), manija('can-q', 'canastilla Q', juego3, 'b')],
    },
    predice: {
      pregunta: 'Ahora P está en 20° y Q justo al frente, en 200°. ¿Cuánto vale la suma de sus alturas dividida entre la suma de sus avances?',
      datos: ['sen 200° = −sen 20° y cos 200° = −cos 20°.', 'La semisuma de 20° y 200° es 110°.'],
      voz: 'Piensa dónde queda M esta vez.',
      opciones: [
        { id: 'c', texto: 'No existe: es cero entre cero', correcta: true },
        { id: 'tan', texto: 'tan 110°, la tangente de la semisuma', error: 'TRF-DOMINIO', siFuera: 'En el juego la división sí dio la tangente de la semisuma. Pero ahí las sumas no valían cero; aquí M cae en el centro y el haz no tiene adónde apuntar.' },
        { id: 'cero', texto: '0, porque las alturas suman 0', error: 'TRF-CERO-ARRIBA', siFuera: 'Las alturas sí suman 0. Pero los avances también suman 0, y cero entre cero no es cero: entre cero no se puede dividir.' },
        { id: 'uno', texto: '1, porque arriba y abajo valen lo mismo', error: 'TRF-CERO-CERO', siFuera: 'Arriba y abajo valen lo mismo, es cierto. Pero un número entre sí mismo da 1 solo cuando no es cero; entre cero no se divide.' },
      ],
      dibujo: { datos: conHaz(20, 200, { m: false, p: 'P: 20°', q: 'Q: 200°', alt: 'La rueda con la canastilla P en 20° y la Q al frente, en 200°, unidas por una línea que pasa por el centro' }), estado: {} },
      revelar: { datos: conHaz(20, 200, { p: 'P: 20°', q: 'Q: 200°', alt: 'Con P en 20° y Q en 200°, el punto medio M cae justo en el centro de la rueda: el haz no tiene adónde apuntar' }), estado: {} },
      coincide: 'Coincide: las dos sumas valen cero, y cero entre cero no existe.',
      noCoincide: 'Revisemos: M cae en el centro. Las alturas suman 0 y los avances también: es cero entre cero, y no existe.',
    },
    mira: {
      haz: ['Pasa las sumas a producto', 'Cancela el factor repetido', 'Revisa si ese factor es cero', 'Prueba con una resta'],
      datos: conHaz(20, 200, { p: 'P: 20°', q: 'Q: 200°', alt: 'Con P en 20° y Q en 200°, el punto medio M cae justo en el centro de la rueda' }),
      voz: 'Antes de cancelar, mira cuánto vale el factor.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Las canastillas están opuestas. Lo que una sube, la otra lo baja, y lo que una avanza, la otra lo retrocede: las dos sumas valen cero.', ecuacion: ['sen 20° + sen 200° = 0', SEP, 'cos 20° + cos 200° = 0'] },
        { estado: { corte: 2 }, texto: 'Para ver qué pasó, se transforman las dos sumas en productos. El cociente queda así, con el mismo factor arriba y abajo: el doble del coseno de la semidiferencia.', ecuacion: [{ frac: [['2 sen ', SEMIS, ' cos ', SEMID], ['2 cos ', SEMIS, ' cos ', SEMID]] }] },
        { estado: { corte: 3 }, texto: 'Si ese factor no vale cero, se cancela. Queda el seno entre el coseno de la semisuma, que es su tangente: lo que marcaba el juego.', ecuacion: [{ frac: [['sen ', AL, ' + sen ', BE], ['cos ', AL, ' + cos ', BE]] }, ' = tan ', SEMIS] },
        { estado: { corte: 4 }, texto: 'Aquí la semidiferencia es −90°, y su coseno vale cero. El factor que se quería cancelar es cero: el cociente no existe, aunque tan 110° sí sea un número.', ecuacion: [{ frac: ['20° − 200°', '2'] }, ' = −90°', SEP, 'cos(−90°) = 0'] },
        { estado: { corte: 5 }, texto: 'Con una resta de senos arriba pasa algo parecido: se cancela el coseno de la semisuma y queda la tangente de la semidiferencia.', ecuacion: [{ frac: [['sen ', AL, ' − sen ', BE], ['cos ', AL, ' + cos ', BE]] }, ' = tan ', SEMID] },
      ],
    },
    regla: {
      texto: 'Para simplificar un cociente de sumas o restas, se transforman arriba y abajo en productos y se cancela el factor común, solo donde no vale cero. Los ángulos donde el denominador vale cero quedan excluidos: ahí el cociente no existe, sea cero entre cero o un número entre cero.',
      ecuacion: [{ frac: [['sen ', AL, ' + sen ', BE], ['cos ', AL, ' + cos ', BE]] }, ' = tan ', SEMIS, SEP, { frac: [['sen ', AL, ' − sen ', BE], ['cos ', AL, ' + cos ', BE]] }, ' = tan ', SEMID],
      condicion: 'el denominador, cos α + cos β, no vale cero: ni el coseno de la semisuma ni el de la semidiferencia se anulan; donde alguno vale cero, el cociente no existe.',
      voz: 'Transforma, cancela y anota dónde no existe.',
      dibujo: fig(conHaz(70, 10, { alt: 'Rueda de la fortuna con P en 70° y Q en 10°: el haz pasa por M y apunta a 40°, la semisuma' })),
    },
    mundo: MUNDO3,
    resuelve: { generar: sem => resuelve3(...ciclo(RES3, sem)) },
    ahoraTu: {
      voz: 'Transforma arriba y abajo antes de cancelar.',
      generar(sem) { return sinRepetir(ciclo([casoTan3, casoMixto3, casoDominio3], sem), sem, cocientes); },
    },
  };

  // ======================= Idea 4: producto a suma =======================
  // Cambia: el ángulo α de la válvula y lo que se aparta cada reflector, β. · Permanece: la rueda de bicicleta de radio 1.
  // · Progresa: los reflectores P (en α + β) y Q (en α − β) y su punto medio M, sobre la línea de la válvula. · Se
  // reserva: el producto de dos cosenos (la predicción): la lectura solo abre seno por coseno. · Debe verse: que el doble
  // de un producto es la suma de las razones del ángulo suma y del ángulo diferencia.
  function conValvula(a, b, o = {}) {
    const p = a + b, q = a - b, [mx, my] = medio(p, q), av = o.avances;
    return RUEDA('bici', {
      objeto: { tipo: 'bici', r: 1, valvula: a },
      arcos: o.arcos === false ? [] : [giro(0, a, 0.26, 'α'), giro(a, p, 0.5, 'β')],
      segmentos: [
        { de: [0, 0], a: [C(a), S(a)], grosor: 'contorno', discontinua: true },
        { de: [C(p), S(p)], a: [C(q), S(q)], grosor: 'contorno' },
        ...(av ? [...avance(C(p), S(p), { grosor: 'contorno' }), ...avance(C(q), S(q), { grosor: 'contorno' }), ...(o.m === false ? [] : avance(mx, my))]
          : [...altura(C(p), S(p), { grosor: 'contorno' }), ...altura(C(q), S(q), { grosor: 'contorno' }), ...(o.m === false ? [] : altura(mx, my))]),
      ],
      puntos: [enAro(p, o.p || 'P'), enAro(q, o.q || 'Q', q <= 0 ? { lado: 'se' } : {}), ...(o.m === false ? [] : [{ x: mx, y: my, rotulo: 'M', lado: av ? 's' : 'e' }])],
      alt: o.alt || `Rueda de bicicleta con la válvula en ${a}° y un reflector a ${b}° de cada lado: P en ${p}° y Q en ${q}°; su punto medio M está sobre la línea de la válvula`,
    });
  }
  const juego4 = val => conValvula(val.a, val.b);
  function lectura4(a, b) {
    const v = 2 * S(a) * C(b);
    return ['2 sen ', AL, ' cos ', BE, ` ${igu(v)} ${fx(v)}`, SEP, `sen ${a + b}° + sen ${a - b}° ${igu(v)} ${fx(v)}`];
  }
  const D4 = {
    sc: '2 sen α cos β = sen(α + β) + sen(α − β).',
    cc: '2 cos α cos β = cos(α + β) + cos(α − β).',
    ss: '2 sen α sen β = cos(α − β) − cos(α + β).',
  };
  // La suma de dos números exactos, escrita: «(2 + √3)/2», «1/4», «(√6 − √2)/4».
  function exSuma(a, b) {
    if (a.n === 0) return { t: exT(b), v: exV(b) };
    if (b.n === 0) return { t: exT(a), v: exV(a) };
    if (a.r === b.r) { const c = EX(a.n * b.d + b.n * a.d, a.d * b.d, a.r); return { t: exT(c), v: exV(c) }; }
    const L = a.d * b.d / mcd(a.d, b.d), na = a.n * L / a.d, nb = b.n * L / b.d, g = mcd(mcd(na, nb), L);
    const u = na / g, w = nb / g, den = L / g, ter = (k, r) => `${Math.abs(k) === 1 && r > 1 ? '' : Math.abs(k)}${r > 1 ? '√' + r : ''}`;
    const dentro = `${u < 0 ? '−' : ''}${ter(u, a.r)} ${w < 0 ? '−' : '+'} ${ter(w, b.r)}`;
    return { t: den === 1 ? dentro : `(${dentro})/${den}`, v: exV(a) + exV(b) };
  }
  const exMitad = a => EX(a.n, a.d * 2, a.r);
  // Los tres productos: [razón del primero, razón del segundo, razón del resultado, signo entre los dos términos, dato].
  const PROD = {
    sc: { f: 'sen', g: 'cos', h: 'sen', op: '+', dato: D4.sc, da: 'Seno por coseno da senos, y se suman' },
    cc: { f: 'cos', g: 'cos', h: 'cos', op: '+', dato: D4.cc, da: 'Coseno por coseno da cosenos, y se suman' },
    ss: { f: 'sen', g: 'sen', h: 'cos', op: '−', dato: D4.ss, da: 'Seno por seno da cosenos que se restan: primero el del ángulo diferencia' },
  };
  // El producto 2·f(a)·g(b) abierto con ángulos en grados: sus dos términos exactos (el segundo ya con su signo).
  function abrir(tipo, a, b) {
    const T = PROD[tipo], s = a + b, d = a - b;
    return tipo === 'ss' ? { T, s, d, t1: NOT('cos', d), t2: exN(NOT('cos', s)), txt: `cos ${par(d + '°')} − cos ${s}°` }
      : { T, s, d, t1: NOT(T.h, s), t2: NOT(T.h, d), txt: `${T.h} ${s}° + ${T.h} ${par(d + '°')}` };
  }
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Seno por coseno', enunciado: 'Escribe 2 sen 50° cos 20° como suma.',
      datos: [D4.sc],
      solucion: [{ texto: 'El ángulo suma es 70° y el ángulo diferencia, 30°. Seno por coseno da una suma de senos:', ecuacion: ['2 sen 50° cos 20° = sen 70° + sen 30°'] }],
      respuesta: [dF('sen 70° + sen 30°')] },
    { nivel: 1, titulo: 'Coseno por coseno', enunciado: 'Escribe 2 cos 40° cos 10° como suma.',
      datos: [D4.cc],
      solucion: [{ texto: 'El ángulo suma es 50° y el ángulo diferencia, 30°. Coseno por coseno da una suma de cosenos:', ecuacion: ['2 cos 40° cos 10° = cos 50° + cos 30°'] }],
      respuesta: [dF('cos 50° + cos 30°')] },
    { nivel: 1, titulo: 'Seno por seno', enunciado: 'Escribe 2 sen 40° sen 10° como resta.',
      datos: [D4.ss],
      solucion: [{ texto: 'Seno por seno da cosenos que se restan. Va primero el del ángulo diferencia, 30°, y después el del ángulo suma, 50°:', ecuacion: ['2 sen 40° sen 10° = cos 30° − cos 50°'] }],
      respuesta: [dF('cos 30° − cos 50°')] },
    { nivel: 1, titulo: 'Con una letra', enunciado: 'Escribe 2 sen 5x cos 2x como suma.',
      datos: [D4.sc],
      solucion: [{ texto: 'El ángulo suma es 7x y el ángulo diferencia, 3x:', ecuacion: ['2 sen 5x cos 2x = sen 7x + sen 3x'] }],
      respuesta: [dF('sen 7x + sen 3x')] },
    { nivel: 1, titulo: 'Sin el 2 delante', enunciado: 'Escribe cos 3x cos x como suma.',
      datos: [D4.cc],
      solucion: [{ texto: 'La fórmula es del doble del producto. Como aquí falta el 2, el resultado se divide entre 2:', ecuacion: ['cos 3x cos x = ', { frac: ['cos 4x + cos 2x', '2'] }] }],
      respuesta: [dF('(cos 4x + cos 2x)/2')] },
    { nivel: 2, titulo: 'Valor exacto', enunciado: 'Calcula 2 sen 75° cos 15°.',
      datos: [D4.sc, 'sen 90° = 1 y sen 60° = √3/2.'],
      solucion: [{ texto: 'Ni 75° ni 15° son notables, pero el ángulo suma, 90°, y el ángulo diferencia, 60°, sí:', ecuacion: ['2 sen 75° cos 15° = sen 90° + sen 60°'] },
        { texto: 'Se reemplazan los valores:', ecuacion: ['1 + √3/2 = (2 + √3)/2'] }],
      respuesta: [dF('(2 + √3)/2')] },
    { nivel: 2, titulo: 'Dos cosenos sin el 2', enunciado: 'Calcula cos 75° cos 15°.',
      datos: [D4.cc, 'cos 90° = 0 y cos 60° = 1/2.'],
      solucion: [{ texto: 'El doble del producto es una suma de cosenos, del ángulo suma y del ángulo diferencia:', ecuacion: ['2 cos 75° cos 15° = cos 90° + cos 60° = 1/2'] },
        { texto: 'Como el producto no trae el 2, se divide entre 2:', ecuacion: ['cos 75° cos 15° = 1/4'] }],
      respuesta: [dF('1/4')] },
    { nivel: 2, titulo: 'Dos senos sin el 2', enunciado: 'Calcula sen 105° sen 15°.',
      datos: [D4.ss, 'cos 90° = 0 y cos 120° = −1/2.'],
      solucion: [{ texto: 'El doble del producto es una resta de cosenos: el del ángulo diferencia, 90°, menos el del ángulo suma, 120°.', ecuacion: ['2 sen 105° sen 15° = cos 90° − cos 120° = 0 + 1/2'] },
        { texto: 'Se divide entre 2:', ecuacion: ['sen 105° sen 15° = 1/4'] }],
      respuesta: [dF('1/4')] },
    { nivel: 2, titulo: 'El primer ángulo es el menor', enunciado: 'Escribe 2 sen 10° cos 40° como suma.',
      datos: [D4.sc, DN.par, 'sen 30° = 1/2.'],
      solucion: [{ texto: 'El ángulo suma es 50°. El ángulo diferencia sale negativo, −30°, y su seno es el opuesto del seno de 30°:', ecuacion: ['2 sen 10° cos 40° = sen 50° + sen(−30°) = sen 50° − 1/2'] }],
      respuesta: [dF('sen 50° − 1/2')] },
    { nivel: 2, titulo: 'Abrir y cancelar', enunciado: 'Simplifica E = 2 sen 3x cos x − sen 4x.',
      datos: [D4.sc],
      solucion: [{ texto: 'Se abre el producto: el ángulo suma es 4x y el ángulo diferencia, 2x.', ecuacion: ['E = sen 4x + sen 2x − sen 4x'] },
        { texto: 'Los dos términos con 4x se cancelan:', ecuacion: ['E = sen 2x'] }],
      respuesta: ['E = ', dF('sen 2x')] },
    { nivel: 3, titulo: 'Dos productos', enunciado: 'Simplifica E = 2 cos 5x cos x − 2 cos 4x cos 2x.',
      alternativas: ['cos 4x + cos 2x', '0', '2 cos 6x + cos 4x + cos 2x', 'cos 4x − cos 2x', 'cos 2x − cos 4x'],
      datos: [D4.cc],
      solucion: [{ texto: 'Se abre cada producto. Los dos tienen el mismo ángulo suma, 6x:', ecuacion: ['2 cos 5x cos x = cos 6x + cos 4x', SEP, '2 cos 4x cos 2x = cos 6x + cos 2x'] },
        { texto: 'Al restar, los términos con 6x se cancelan:', ecuacion: ['E = cos 4x − cos 2x'] },
        { texto: [neg('A'), ' no reparte el menos al segundo producto. ', neg('B'), ' supone que los dos productos valen lo mismo. ', neg('C'), ' suma los dos productos en vez de restarlos. La alternativa ', neg('E'), ' resta al revés.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('cos 4x − cos 2x')] },
    { nivel: 3, titulo: 'Con dos condiciones', enunciado: 'Si cos(α + β) = 1/5 y cos(α − β) = 3/5, ¿cuánto vale cos α cos β?',
      alternativas: ['4/5', '1/5', '3/25', '−1/5', '2/5'],
      datos: [D4.cc],
      solucion: [{ texto: 'No hace falta hallar α ni β. El doble del producto es la suma de los dos datos:', ecuacion: ['2 cos α cos β = 1/5 + 3/5 = 4/5'] },
        { texto: 'Se divide entre 2:', ecuacion: ['cos α cos β = 2/5'] },
        { texto: [neg('A'), ' olvida dividir entre 2. ', neg('B'), ' resta los datos: eso da sen α sen β. ', neg('C'), ' multiplica los datos. ', neg('D'), ' los resta al revés.'] }],
      respuesta: [neg('E'), ': ', dF('2/5')] },
    { nivel: 3, titulo: 'Tres senos', enunciado: 'Calcula E = 4 sen 20° sen 40° sen 80°.',
      alternativas: ['√3/2', '1/2', '√3/4', '√3'],
      datos: [D4.ss, D4.sc, 'cos 60° = 1/2 y sen 60° = √3/2.', DN.sup],
      solucion: [{ texto: 'Se abre el producto de los dos primeros senos, y lo que sale se multiplica por 2 sen 80°:', ecuacion: ['2 sen 20° sen 40° = cos 20° − 1/2', SEP, 'E = 2 sen 80° cos 20° − sen 80°'] },
        { texto: 'Se abre el producto que queda. Como sen 100° es igual a sen 80°, se cancelan:', ecuacion: ['E = sen 100° + sen 60° − sen 80° = sen 60° = √3/2'] },
        { texto: [neg('B'), ' termina en cos 60° en vez de sen 60°. ', neg('C'), ' pierde un 2 al abrir el segundo producto. ', neg('D'), ' cuenta dos veces un 2.'] }],
      respuesta: [neg('A'), ': ', 'E = ', dF('√3/2')] },
    { nivel: 3, titulo: 'Cociente de productos', enunciado: 'Simplifica E = (2 sen 4x cos x − sen 3x) / (2 cos 4x cos x − cos 3x).',
      alternativas: ['tan 3x', 'tan 5x', 'tan 4x', 'cot 5x'],
      datos: [D4.sc, D4.cc, D3.tan],
      solucion: [{ texto: 'Se abren los dos productos. Su ángulo suma es 5x y su ángulo diferencia, 3x:', ecuacion: ['E = ', { frac: ['sen 5x + sen 3x − sen 3x', 'cos 5x + cos 3x − cos 3x'] }] },
        { texto: 'Arriba y abajo se cancelan los términos con 3x:', ecuacion: ['E = ', { frac: ['sen 5x', 'cos 5x'] }, ' = tan 5x'] },
        { texto: [neg('A'), ' se queda con el ángulo que se cancela. ', neg('C'), ' divide los productos sin abrirlos y olvida lo que se resta. ', neg('D'), ' invierte la fracción.'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('tan 5x')] },
    { nivel: 3, titulo: 'Dos productos con notables', enunciado: 'Calcula E = cos 20° cos 40° − sen 5° sen 25°.',
      alternativas: ['(1 − √3)/4', '(1 + √3)/2', '(1 + √3)/4', '1/4', '√3/4'],
      datos: [D4.cc, D4.ss, 'cos 60° = 1/2 y cos 30° = √3/2.', DN.par],
      solucion: [{ texto: 'Se abre cada producto y se divide entre 2, porque vienen sin el 2:', ecuacion: ['cos 20° cos 40° = ', { frac: ['cos 60° + cos 20°', '2'] }, SEP, 'sen 5° sen 25° = ', { frac: ['cos 20° − cos 30°', '2'] }] },
        { texto: 'Al restar, los términos con cos 20° se cancelan, y cos 30° queda sumando:', ecuacion: ['E = ', { frac: ['cos 60° + cos 30°', '2'] }, ' = (1 + √3)/4'] },
        { texto: [neg('A'), ' no cambia el signo de cos 30° al restar. ', neg('B'), ' olvida dividir entre 2. ', neg('D'), ' pierde cos 30°. La alternativa ', neg('E'), ' pierde cos 60°.'] }],
      respuesta: [neg('C'), ': ', 'E = ', dF('(1 + √3)/4')] },
  ];
  const MUNDO4 = {
    hecho: 'Las radios AM van de 10 en 10',
    parrafos: [
      'En el dial de AM, las emisoras de América están separadas 10 kHz, es decir, diez mil vibraciones por segundo: 540, 550, 560 y así hasta 1700. No pueden ir más juntas, porque cada emisora ocupa una franja a los dos lados de la frecuencia que anuncia.',
      ['Para mandar un sonido, la emisora multiplica su onda, que es muy rápida, por la onda del sonido, que es lenta. La regla abre ese producto en una suma:',
        { linea: ['2 cos ', AL, ' cos ', BE, ' = cos(', AL, ' + ', BE, ') + cos(', AL, ' − ', BE, ')'] },
        'Salen dos ondas nuevas: una con la suma de las frecuencias y otra con la resta. Por eso la emisora ocupa una franja a los dos lados de su número.'],
    ],
    pregunta: {
      texto: 'Una emisora de 1000 kHz transmite un silbido de 3 kHz. Según la regla, ¿en qué frecuencias aparecen las dos ondas nuevas?',
      opciones: [
        { id: 'c', texto: 'En 1003 kHz y en 997 kHz', correcta: true },
        { id: 'copia', texto: 'En 1000 kHz y en 3 kHz', error: 'PS-COPIA', siFuera: 'Esas son las dos ondas que se multiplican. Pero un producto no es la suma de sus factores: al abrirlo salen el ángulo suma y el ángulo diferencia.' },
        { id: 'prod', texto: 'En 3000 kHz', error: 'PS-PRODUCTO', siFuera: 'Multiplicaste las frecuencias: 1000 · 3 = 3000. Pero al multiplicar dos ondas, lo de adentro se suma y se resta; no se multiplica.' },
        { id: 'doble', texto: 'En 2000 kHz y en 6 kHz', error: 'PS-DOBLE', siFuera: 'El 2 de la fórmula multiplica al producto entero, no a lo de adentro. Las frecuencias se suman y se restan entre sí.' },
      ],
      porque: 'El producto de dos cosenos es la suma de dos: el del ángulo suma y el del ángulo diferencia. Las frecuencias nuevas quedan 3 kHz arriba y 3 kHz abajo de la emisora.',
    },
    fuente: 'FCC, reglas de la radio AM (47 CFR 73.14): portadoras cada 10 kHz, de 540 a 1700 kHz.',
  };
  // ---------- «Así se resuelve» de la idea 4: el valor exacto de un producto ----------
  function resuelve4(tipo, a, b, con2) {
    const { T, s, d, t1, t2, txt } = abrir(tipo, a, b), dos = exSuma(t1, t2), ok = con2 ? dos : exSuma(exMitad(t1), exMitad(t2));
    const P = `${con2 ? '2 ' : ''}${T.f} ${a}° ${T.g} ${b}°`, v = (con2 ? 2 : 1) * (T.f === 'sen' ? S : C)(a) * (T.g === 'sen' ? S : C)(b);
    return {
      enunciado: [`Calcula ${P}.`],
      datos: [T.dato, DN.not, DN.ejes, DN.sup],
      pasos: [
        { tipo: 'pide', texto: [`Piden el valor exacto de un producto de ${T.f === T.g ? 'dos ' + NOMS[T.f] : 'un seno por un coseno'}, sin calculadora.`] },
        { tipo: 'datos', texto: [`Ni ${a}° ni ${b}° son notables. Pero su ángulo suma y su ángulo diferencia sí lo son:`], ecuacion: [`${a}° + ${b}° = ${s}°`, SEP, `${a}° − ${b}° = ${d}°`] },
        { tipo: 'regla', texto: [`${T.da}.`], ecuacion: [T.dato.replace(/\.$/, '')] },
        { tipo: 'cuentas', texto: [`Se reemplazan los ángulos y sus valores notables${con2 ? '' : '. Como el producto viene sin el 2, al final se divide entre 2'}:`],
          ecuacion: [`2 ${T.f} ${a}° ${T.g} ${b}° = ${txt}`, SEP, `${par(exT(t1))} ${t2.n < 0 ? '−' : '+'} ${exT(t2.n < 0 ? exN(t2) : t2)} = ${dos.t}`, ...(con2 ? [] : [SEP, `${T.f} ${a}° ${T.g} ${b}° = ${ok.t}`])] },
        { tipo: 'sentido', texto: [`Con calculadora, el producto da unos ${fx(v)}, y ${ok.t} ≈ ${fx(ok.v)}. Coinciden.`] },
      ],
      respuesta: [dF(ok.t)],
    };
  }
  const RES4 = [['sc', 105, 15, true], ['cc', 105, 15, false], ['ss', 75, 15, true], ['sc', 75, 45, false], ['cc', 45, 15, true], ['ss', 105, 75, false]];
  // ---------- «Ahora tú» de la idea 4 ----------
  // A (nivel 1): qué suma es. Errores: PS-COPIA, PS-SIGNO, PS-CRUCE, PS-MITAD.
  function casoForma4(rr) {
    const tipo = rr.uno(['sc', 'cc', 'ss']), T = PROD[tipo], a = 10 * rr.ent(4, 8), b = 10 * rr.ent(1, 3), s = a + b, d = a - b;
    if (s === 90 || d === 90 || s + d === 180) return null;   // con cos 90° = 0 o ángulos suplementarios, dos opciones valdrían lo mismo
    const ok = tipo === 'ss' ? `cos ${d}° − cos ${s}°` : `${T.h} ${s}° + ${T.h} ${d}°`;
    return {
      pregunta: [`¿Qué ${tipo === 'ss' ? 'resta' : 'suma'} es igual a 2 ${T.f} ${a}° ${T.g} ${b}°?`], datos: [T.dato],
      opciones: opcionesTR(ok, [
        ['copia', `${T.f} ${a}° ${tipo === 'ss' ? '−' : '+'} ${T.g} ${b}°`, 'PS-COPIA', `Los ángulos ${a}° y ${b}° son los del producto. Pero un producto no es la suma de sus factores: van el ángulo suma, ${s}°, y el ángulo diferencia, ${d}°.`],
        ['signo', tipo === 'ss' ? `cos ${s}° − cos ${d}°` : `${T.h} ${s}° − ${T.h} ${d}°`, 'PS-SIGNO', tipo === 'ss'
          ? 'Los ángulos y la razón están bien. Pero el orden va al revés: primero el coseno del ángulo diferencia.'
          : `Los ángulos y la razón están bien. Pero aquí los dos términos se suman; la resta es de seno por seno.`],
        ['cruce', tipo === 'sc' ? `cos ${s}° + cos ${d}°` : tipo === 'cc' ? `sen ${s}° + sen ${d}°` : `cos ${d}° + cos ${s}°`, 'PS-CRUCE', tipo === 'sc'
          ? 'Los ángulos están bien. Pero seno por coseno da senos; los cosenos salen de coseno por coseno.'
          : tipo === 'cc' ? 'Los ángulos están bien. Pero coseno por coseno da cosenos; los senos salen de seno por coseno.'
            : 'Los ángulos y la razón están bien. Pero esa suma es la de coseno por coseno; con dos senos, los cosenos se restan.'],
        ['mitad', tipo === 'ss' ? `(cos ${d}° − cos ${s}°)/2` : `(${T.h} ${s}° + ${T.h} ${d}°)/2`, 'PS-MITAD', 'Los términos están bien. Pero el producto ya trae su 2: no hay que dividir entre 2.'],
        // Dos errores juntos (solo en la práctica, que elige entre todos; aquí no entra, porque «Ahora tú» muestra cinco).
        ['dos', tipo === 'sc' ? `cos ${s}° − cos ${d}°` : tipo === 'cc' ? `sen ${s}° − sen ${d}°` : `sen ${d}° − sen ${s}°`, 'PS-CRUCE', tipo === 'ss'
          ? 'Los ángulos y su orden están bien. Pero seno por seno da cosenos, no senos.'
          : `Los ángulos están bien. Pero ${tipo === 'sc' ? 'seno por coseno da senos' : 'coseno por coseno da cosenos'}, y los dos términos se suman.`],
      ]),
      solucion: { texto: `El ángulo suma es ${s}° y el ángulo diferencia, ${d}°. ${T.da}.`, ecuacion: [`2 ${T.f} ${a}° ${T.g} ${b}° = `, dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto. Errores: PS-MITAD, PS-SIGNO, PS-CRUCE.
  const PARES_P = [[75, 15], [105, 15], [105, 75], [45, 15], [75, 45], [15, 75], [15, 45], [165, 15], [135, 15]];
  function casoValor4(rr) {
    const [a, b] = rr.uno(PARES_P), tipo = rr.uno(['sc', 'cc', 'ss']), con2 = rr.uno([true, false]);
    const { T, s, d, t1, t2 } = abrir(tipo, a, b), mit = x => (con2 ? x : exMitad(x)), ok = exSuma(mit(t1), mit(t2));
    const otro = con2 ? exSuma(exMitad(t1), exMitad(t2)) : exSuma(t1, t2);
    const signo = exSuma(mit(t1), mit(exN(t2)));
    const c1 = tipo === 'ss' ? NOT('sen', d) : NOT(otra(T.h), s), c2 = tipo === 'ss' ? exN(NOT('sen', s)) : NOT(otra(T.h), d), cruce = exSuma(mit(c1), mit(c2));
    if (Math.abs(ok.v) < 1e-9) return null;
    // Un distractor que vale lo mismo que la correcta u otro anterior (cos 60° + cos 30° = sen 30° + sen 60°) no entra.
    const usados = [ok.v], nuevo = x => { if (usados.some(u => Math.abs(u - x.v) < 1e-9)) return null; usados.push(x.v); return x.t; };
    const P = `${con2 ? '2 ' : ''}${T.f} ${a}° ${T.g} ${b}°`;
    return {
      pregunta: [`¿Cuánto vale ${P}?`], datos: [T.dato, DN.not, DN.ejes, DN.sup],
      opciones: opcionesTR(ok.t, [
        ['mitad', nuevo(otro), 'PS-MITAD', con2
          ? `Los términos están bien. Pero dividiste entre 2 de más: así sale ${otro.t}, y este producto ya trae su 2.`
          : `Los términos están bien: su suma da ${otro.t}. Falta dividir entre 2, porque el producto viene sin el 2.`],
        ['signo', nuevo(signo), 'PS-SIGNO', `Los ángulos ${s}° y ${d}° están bien. Revisa el signo entre los dos términos; ${T.da.toLowerCase()}.`],
        ['cruce', nuevo(cruce), 'PS-CRUCE', `Los ángulos están bien. Pero cambiaste la razón de los términos; ${T.da.toLowerCase()}.`],
        ['opuesto', nuevo(exSuma(mit(exN(t1)), mit(exN(t2)))), 'PS-SIGNO', 'El tamaño está bien. Revisa el signo de cada término con su cuadrante.'],
      ]),
      solucion: { texto: `El ángulo suma es ${s}° y el ángulo diferencia, ${d}°. ${T.da}${con2 ? '' : ', y se divide entre 2'}.`, ecuacion: [`${P} = `, dF(ok.t)] },
    };
  }
  // C (nivel 3): abrir un producto y cancelar. Errores: PS-CONFUNDE, PS-SIGNO, PS-DOBLE, TR16.
  function casoReduce4(rr) {
    const [p, q] = rr.uno([[3, 1], [4, 1], [5, 2], [5, 1], [6, 2], [5, 3], [7, 2], [6, 1], [4, 2], [7, 3]]), s = p + q, d = p - q, v = rr.ent(1, 4);
    const P = nx(p), Q = nx(q), Sx = nx(s), Dx = nx(d);
    const V = {
      1: [`2 sen ${P} cos ${Q} − sen ${Sx}`, 'sen', Dx, Sx, D4.sc, `sen ${Sx} + sen ${Dx}`],
      2: [`2 cos ${P} cos ${Q} − cos ${Dx}`, 'cos', Sx, Dx, D4.cc, `cos ${Sx} + cos ${Dx}`],
      3: [`2 sen ${P} sen ${Q} + cos ${Sx}`, 'cos', Dx, Sx, D4.ss, `cos ${Dx} − cos ${Sx}`],
      4: [`2 sen ${P} cos ${Q} − sen ${Dx}`, 'sen', Sx, Dx, D4.sc, `sen ${Sx} + sen ${Dx}`],
    }[v];
    const [E, fn, queda, sale, dato, abierto] = V, ok = `${fn} ${queda}`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [dato],
      opciones: opcionesTR(ok, [
        ['confunde', `${fn} ${sale}`, 'PS-CONFUNDE', `Abriste bien el producto: ${abierto}. Pero el término que se cancela es ${fn} ${sale}; queda el otro.`],
        ['signo', `−${fn} ${queda}`, 'PS-SIGNO', `El término que queda está bien. Revisa su signo: al abrir el producto, ${fn} ${queda} queda sumando.`],
        ['doble', `2 ${fn} ${queda}`, 'PS-DOBLE', `El término está bien. Pero el 2 del producto ya se usó al abrirlo: ${abierto}. No queda ningún 2.`],
        ['cero', v === 3 ? `cos ${Dx} + 2 cos ${Sx}` : '0', v === 3 ? 'PS-SIGNO' : 'TR16', v === 3
          ? `Abriste seno por seno como una suma. Con dos senos los cosenos se restan: ${abierto}.`
          : `El producto no es una sola razón de ${v === 2 ? Dx : v === 1 ? Sx : Dx}: al abrirlo salen dos términos, ${abierto}, y solo uno se cancela.`],
      ]),
      solucion: { texto: `El producto se abre en ${abierto}. Con lo que sigue en E, se cancela el término con ${sale}.`, ecuacion: ['E = ', dF(ok)] },
    };
  }

  const productoSuma = {
    id: 'producto-suma',
    titulo: 'Producto a suma',
    pregunta: '¿Cómo se abre un producto de senos y cosenos en una suma?',
    temas: ['Producto a suma'],
    pieza: 'trig-pos',
    aprendizaje: 'El doble de un producto de senos y cosenos es la suma o la resta de las razones del ángulo suma y del ángulo diferencia.',
    actividad: 'Mover la válvula de una rueda y abrir dos reflectores a sus lados.',
    lee: {
      tarjetas: [
        { titulo: 'La válvula y dos reflectores', texto: ['En la rueda de la bicicleta, de radio 1, la válvula giró un ángulo ', AL, ' desde la derecha. A cada lado de la válvula, a un ángulo ', BE, ' de ella, hay un reflector. P quedó en el ángulo suma, α + β, y Q en el ángulo diferencia, α − β.'],
          pieza: 'trig-pos', dibujo: { datos: conValvula(60, 30), estado: {} } },
        { titulo: 'Al revés que antes', texto: 'Antes tenías dos ángulos y buscabas su semisuma y su semidiferencia. Ahora es al revés: conoces el ángulo del medio, α, y lo que cada reflector se aparta de él, β. El punto medio M de P y Q cae sobre la línea de la válvula.' },
        { titulo: 'Un producto', texto: ['M está a una distancia cos β del eje, en la dirección de α. Por eso su altura es un producto: el seno de α por el coseno de β. El doble de esa altura es el doble de ese producto:'],
          ecuacion: ['2 sen ', AL, ' cos ', BE] },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve la válvula y abre o cierra los reflectores. Compara el doble del producto con la suma de las alturas de P y Q, y fíjate en qué ángulos quedan.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La válvula de la rueda está en α, y hay un reflector a β grados de cada lado. Mueve los dos ángulos.',
      mision: {
        texto: 'Haz que el producto 2 sen α cos β valga exactamente 1,5.',
        logrado: val => Math.abs(2 * S(val.a) * C(val.b) - 1.5) < 1e-9,
        bien: 'Listo: los reflectores quedan en 90° y 30°, con alturas 1 y 0,5.',
      },
      voz: '¿Qué suma da lo mismo que el producto?',
      leyenda: [
        { s: AL, t: 'el ángulo de la válvula' },
        { s: BE, t: 'lo que se aparta cada reflector' },
        { s: 'M', t: 'el punto medio entre P y Q' },
        { s: dO('altura'), t: 'el seno del ángulo de cada punto' },
      ],
      controles: [
        { id: 'a', etiqueta: 'ángulo α', color: 'c-h', min: 45, max: 90, paso: 15, inicio: 45, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'ángulo β', color: 'c-h', min: 30, max: 45, paso: 15, inicio: 45, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: juego4(val), estado: {} }),
      lectura: val => lectura4(val.a, val.b),
      minimo: 3,
      arrastres: [manija('valvula', 'válvula', juego4, 'a')],
    },
    predice: {
      pregunta: 'En el juego, el doble de un seno por un coseno fue una suma de dos senos: los del ángulo suma y del ángulo diferencia. ¿A qué es igual 2 cos 45° cos 30°?',
      datos: ['El ángulo suma de 45° y 30° es 75°; su ángulo diferencia, 15°.', 'El avance de un punto del aro es el coseno de su ángulo.'],
      voz: '¿Qué cambia si los dos factores son cosenos?',
      opciones: [
        { id: 'c', texto: 'cos 75° + cos 15°', correcta: true },
        { id: 'copia', texto: 'cos 45° + cos 30°', error: 'PS-COPIA', siFuera: 'Los ángulos 45° y 30° son los del producto. Pero un producto no es la suma de sus factores: en la suma van el ángulo suma y el ángulo diferencia.' },
        { id: 'cruce', texto: 'sen 75° + sen 15°', error: 'PS-CRUCE', siFuera: 'Los ángulos están bien. Pero esa es la suma del juego, la de seno por coseno. Con dos cosenos se suman avances, no alturas: van cosenos.' },
        { id: 'signo', texto: 'cos 75° − cos 15°', error: 'PS-SIGNO', siFuera: 'Los ángulos y la razón están bien. Pero los dos reflectores quedan a la derecha del eje y sus avances se suman; esa resta saldría negativa, y el producto es positivo.' },
      ],
      dibujo: { datos: conValvula(45, 30, { avances: true, m: false, arcos: false, p: 'P: 75°', q: 'Q: 15°', alt: 'La rueda con la válvula en 45° y los reflectores P en 75° y Q en 15°, cada uno con su avance desde la línea vertical del eje' }), estado: {} },
      revelar: { datos: conValvula(45, 30, { avances: true, arcos: false, p: 'P: 75°', q: 'Q: 15°', alt: 'Con la válvula en 45° y los reflectores en 75° y 15°, el avance de M es el promedio de los dos avances: cos 45° por cos 30°' }), estado: {} },
      coincide: 'Coincide: el doble del avance de M es la suma de los dos avances.',
      noCoincide: 'Revisemos: el doble del avance de M es la suma de los avances de P y Q, que son cos 75° y cos 15°.',
    },
    mira: {
      haz: ['Mira los avances', 'Suma las dos fórmulas', 'Resta las dos fórmulas', 'Divide entre 2'],
      datos: conValvula(45, 30, { arcos: false, p: 'P: 75°', q: 'Q: 15°', alt: 'La rueda con la válvula en 45° y los reflectores P en 75° y Q en 15°; M está sobre la línea de la válvula, a cos 30° del eje' }),
      voz: 'El mismo dibujo de la suma, leído al revés.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La altura de M es el seno de 45° por la distancia OM, que es cos 30°. Y las alturas de P y Q suman el doble de la altura de M.', ecuacion: ['2 sen 45° cos 30° = sen 75° + sen 15°'] },
        { estado: { corte: 2 }, texto: 'Con los avances es igual: el avance de M es cos 45° por cos 30°, y los avances de P y Q suman el doble.', ecuacion: ['2 cos 45° cos 30° = cos 75° + cos 15°'] },
        { estado: { corte: 3 }, texto: 'También sale de las fórmulas del coseno de una suma y de una resta de ángulos. Al sumarlas, los productos de senos se cancelan.', ecuacion: ['cos(', AL, ' + ', BE, ') = cos ', AL, ' cos ', BE, ' − sen ', AL, ' sen ', BE, SEP, 'cos(', AL, ' − ', BE, ') = cos ', AL, ' cos ', BE, ' + sen ', AL, ' sen ', BE] },
        { estado: { corte: 4 }, texto: 'Si en vez de sumarlas se restan, se cancelan los productos de cosenos. Queda el doble de un producto de dos senos, escrito como resta de cosenos.', ecuacion: ['cos(', AL, ' − ', BE, ') − cos(', AL, ' + ', BE, ') = 2 sen ', AL, ' sen ', BE] },
        { estado: { corte: 5 }, texto: 'Si el producto viene sin el 2 delante, se abre igual y el resultado se divide entre 2.', ecuacion: ['sen ', AL, ' cos ', BE, ' = ', { frac: [['sen(', AL, ' + ', BE, ') + sen(', AL, ' − ', BE, ')'], '2'] }] },
      ],
    },
    regla: {
      texto: 'El doble de un producto de senos y cosenos se abre en una suma o una resta de dos razones: la del ángulo suma y la del ángulo diferencia. Seno por coseno da senos; coseno por coseno da cosenos; seno por seno da cosenos que se restan, primero el del ángulo diferencia.',
      ecuacion: ['2 sen ', AL, ' cos ', BE, ' = sen(', AL, ' + ', BE, ') + sen(', AL, ' − ', BE, ')', SEP, '2 cos ', AL, ' cos ', BE, ' = cos(', AL, ' + ', BE, ') + cos(', AL, ' − ', BE, ')', SEP, '2 sen ', AL, ' sen ', BE, ' = cos(', AL, ' − ', BE, ') − cos(', AL, ' + ', BE, ')'],
      condicion: 'α y β están en la misma unidad; sirve para cualquier par de ángulos. Si el producto no trae el 2 delante, el resultado se divide entre 2.',
      voz: 'Ángulo suma y ángulo diferencia.',
    },
    mundo: MUNDO4,
    resuelve: { generar: sem => resuelve4(...ciclo(RES4, sem)) },
    ahoraTu: {
      voz: 'Saca primero el ángulo suma y el ángulo diferencia.',
      generar(sem) { return sinRepetir(ciclo([casoForma4, casoValor4, casoReduce4], sem), sem, productoSuma); },
    },
  };

  // ======================= Idea 5: sumas con paso constante =======================
  // Cambia: el ángulo α de la primera canastilla, el paso r y cuántas son, n. · Permanece: la rueda de radio 1.
  // · Progresa: la suma de las alturas, que crece cuando el ángulo medio se acerca a 90°. · Se reserva: la rueda llena
  // (la predicción): en el juego n · r no llega a 360°. · Debe verse: que la suma depende de n, de r y del ángulo medio.
  const R_ = dH('r'), U_ = dH('u');
  const angulos = (a, r, n) => Array.from({ length: n }, (_, k) => a + k * r);
  const sumaDe = (fn, a, r, n) => angulos(a, r, n).reduce((t, g) => t + (fn === 'sen' ? S : C)(g), 0);
  function lista(a, r, n, o = {}) {
    const gs = angulos(a, r, n);
    return RUEDA('rueda', {
      arcos: o.arcos === false ? [] : [giro(a, a + r, 0.6, 'r')],
      segmentos: o.alturas === false ? [] : gs.flatMap(g => altura(C(g), S(g), { grosor: 'contorno' })),
      puntos: gs.map((g, k) => enAro(g, o.rotulos ? o.rotulos[k] : k === 0 && o.arcos !== false ? '1.ª' : undefined)),
      alt: o.alt || `Rueda de la fortuna con ${n} canastillas ocupadas, la primera en ${a}° y cada una ${r}° más adelante que la anterior; sus alturas suman ${fx(sumaDe('sen', a, r, n))}`,
    });
  }
  const juego5 = val => lista(val.a, val.r, val.n);
  function lectura5(a, r, n) {
    const t = sumaDe('sen', a, r, n), med = a + (n - 1) * r / 2;
    return [`${n} alturas suman ${igu(t)} ${fx(t)}`, SEP, `ángulo medio: ${fx(med, 1)}°`];
  }
  const MAX5 = (() => { let m = -Infinity; for (let a = 0; a <= 90; a += 10) for (let r = 20; r <= 40; r += 10) m = Math.max(m, sumaDe('sen', a, r, 5)); return m; })();
  const D5 = {
    su: 'sen α + sen(α + r) + … + sen u = sen(nr/2) / sen(r/2) · sen((α + u)/2).',
    cu: 'cos α + cos(α + r) + … + cos u = sen(nr/2) / sen(r/2) · cos((α + u)/2).',
    n: 'n = (u − α)/r + 1: el número de términos, con paso r.',
    med: 'El ángulo medio es la semisuma del primero y el último.',
    doble: 'sen 2x = 2 sen x cos x.',
  };
  const fD5 = fn => (fn === 'sen' ? D5.su : D5.cu);
  // La lista escrita: entera si tiene hasta cuatro términos; si no, los dos primeros, puntos suspensivos y el último.
  function listaTxt(fn, a, r, n) {
    const gs = angulos(a, r, n), t = g => `${fn} ${g}°`;
    return n <= 4 ? gs.map(t).join(' + ') : `${t(gs[0])} + ${t(gs[1])} + … + ${t(gs[n - 1])}`;
  }
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Contar los términos', enunciado: '¿Cuántos términos tiene sen 10° + sen 30° + … + sen 170°?',
      datos: [D5.n],
      solucion: [{ texto: 'El paso es 20°, lo que hay del primer ángulo al segundo. Del primero al último hay 8 saltos, y un término más que saltos:', ecuacion: [{ frac: ['170° − 10°', '20°'] }, ' + 1 = 9'] }],
      respuesta: [dF('9'), ' términos'] },
    { nivel: 1, titulo: 'El ángulo medio', enunciado: '¿Cuál es el ángulo medio de cos 20° + cos 50° + … + cos 140°?',
      datos: [D5.med],
      solucion: [{ texto: 'Solo hacen falta el primer ángulo y el último:', ecuacion: [{ frac: ['20° + 140°', '2'] }, ' = 80°'] }],
      respuesta: [dH('80°')] },
    { nivel: 1, titulo: 'La lista entera', enunciado: 'Escribe todos los términos de sen x + sen 4x + … + sen 10x.',
      datos: ['Los puntos suspensivos dicen que los ángulos siguen con el mismo paso.'],
      solucion: [{ texto: 'El paso es 3x, lo que va de x a 4x. Se sigue sumando 3x hasta llegar a 10x:', ecuacion: ['sen x + sen 4x + sen 7x + sen 10x'] }],
      respuesta: [dF('sen x + sen 4x + sen 7x + sen 10x')] },
    { nivel: 1, titulo: 'Tres senos', enunciado: 'Simplifica E = sen 20° + sen 40° + sen 60°.',
      datos: [D5.su],
      solucion: [{ texto: 'Son 3 términos con paso 20°, y el ángulo medio es 40°. En la fórmula van la mitad de 3 por 20° y la mitad del paso:', ecuacion: ['E = ', { frac: ['sen 30°', 'sen 10°'] }, ' · sen 40°'] }],
      respuesta: ['E = ', dF('sen 30° sen 40° / sen 10°')] },
    { nivel: 1, titulo: 'Cuatro cosenos', enunciado: 'Simplifica E = cos 10° + cos 30° + cos 50° + cos 70°.',
      datos: [D5.cu],
      solucion: [{ texto: 'Son 4 términos con paso 20°, y el ángulo medio es 40°. Con cosenos, el último factor es un coseno:', ecuacion: ['E = ', { frac: ['sen 40°', 'sen 10°'] }, ' · cos 40°'] }],
      respuesta: ['E = ', dF('sen 40° cos 40° / sen 10°')] },
    { nivel: 2, titulo: 'Contar y aplicar', enunciado: 'Simplifica E = sen 10° + sen 30° + … + sen 170°.',
      datos: [D5.su, D5.n, 'sen 90° = 1.'],
      solucion: [{ texto: 'Primero se cuentan los términos y se saca el ángulo medio:', ecuacion: ['n = ', { frac: ['170° − 10°', '20°'] }, ' + 1 = 9', SEP, { frac: ['10° + 170°', '2'] }, ' = 90°'] },
        { texto: 'La mitad de 9 por 20° es 90°, y la mitad del paso, 10°:', ecuacion: ['E = ', { frac: ['sen 90°', 'sen 10°'] }, ' · sen 90° = ', { frac: ['1', 'sen 10°'] }] }],
      respuesta: ['E = ', dF('1 / sen 10°')] },
    { nivel: 2, titulo: 'Una suma que da cero', enunciado: 'Calcula E = cos 20° + cos 60° + … + cos 340°.',
      datos: [D5.cu, D5.n, 'sen 180° = 0.'],
      solucion: [{ texto: 'El paso es 40° y hay 9 términos:', ecuacion: ['n = ', { frac: ['340° − 20°', '40°'] }, ' + 1 = 9'] },
        { texto: 'La mitad de 9 por 40° es 180°, y su seno vale cero. Ese factor anula toda la suma:', ecuacion: ['E = ', { frac: ['sen 180°', 'sen 20°'] }, ' · cos 180° = 0'] }],
      respuesta: ['E = ', dF('0')] },
    { nivel: 2, titulo: 'Con una letra', enunciado: 'Simplifica E = sen x + sen 3x + sen 5x + sen 7x.',
      datos: [D5.su],
      solucion: [{ texto: 'Son 4 términos con paso 2x. En la fórmula van la mitad de 4 por 2x, que es 4x, y la mitad del paso, que es x:', ecuacion: [{ frac: ['4 · 2x', '2'] }, ' = 4x', SEP, { frac: ['2x', '2'] }, ' = x'] },
        { texto: 'El ángulo medio es la semisuma de x y 7x, que es 4x:', ecuacion: ['E = ', { frac: ['sen 4x', 'sen x'] }, ' · sen 4x'] },
        { texto: 'Los dos senos de 4x se juntan en un cuadrado:', ecuacion: ['E = ', { frac: ['sen²4x', 'sen x'] }] }],
      respuesta: ['E = ', dF('sen²4x / sen x')] },
    { nivel: 2, titulo: 'Cinco canastillas', enunciado: 'Una rueda de la fortuna de 8 m de radio lleva 5 canastillas ocupadas, a 30°, 60°, 90°, 120° y 150°. ¿Cuánto suman sus alturas sobre el centro?',
      datos: [D5.su, 'La altura sobre el centro es el radio por el seno del ángulo.', 'sen 75° ≈ 0,9659, sen 15° ≈ 0,2588 y sen 90° = 1.'],
      figura: fig(lista(30, 30, 5, { arcos: false, alt: 'Rueda de la fortuna con cinco canastillas ocupadas, a 30°, 60°, 90°, 120° y 150°, cada una con su altura sobre el centro' })),
      solucion: [{ texto: 'Se saca el radio como factor. Quedan 5 senos con paso 30° y ángulo medio 90°:', ecuacion: ['8 · ', { frac: ['sen 75°', 'sen 15°'] }, ' · sen 90°'] },
        { texto: 'Se reemplazan los valores aproximados:', ecuacion: ['8 · 0,9659 / 0,2588 · 1 ≈ 29,9 m'] }],
      respuesta: ['Unos ', dF('29,9 m')] },
    { nivel: 2, titulo: 'Senos entre cosenos', enunciado: 'Simplifica E = (sen 20° + sen 40° + sen 60°) / (cos 20° + cos 40° + cos 60°).',
      datos: [D5.su, D5.cu, D3.tan],
      solucion: [{ texto: 'Arriba y abajo hay 3 términos con paso 20° y ángulo medio 40°. El primer factor es el mismo en las dos sumas:', ecuacion: ['E = ', { frac: ['(sen 30° / sen 10°) · sen 40°', '(sen 30° / sen 10°) · cos 40°'] }] },
        { texto: 'Ese factor no vale cero y se cancela:', ecuacion: ['E = tan 40°'] }],
      respuesta: ['E = ', dF('tan 40°')] },
    { nivel: 3, titulo: 'Una suma que vale un medio', enunciado: 'Calcula E = cos 20° + cos 60° + cos 100° + cos 140°.',
      alternativas: ['0', '1', '−1/2', '2', '1/2'],
      datos: [D5.cu, D5.doble, DN.sup],
      solucion: [{ texto: 'Son 4 términos con paso 40° y ángulo medio 80°:', ecuacion: ['E = ', { frac: ['sen 80°', 'sen 20°'] }, ' · cos 80°'] },
        { texto: 'Arriba queda la mitad de un ángulo doble, y sen 160° es igual a sen 20°:', ecuacion: ['E = ', { frac: ['sen 160°', '2 sen 20°'] }, ' = ', { frac: ['sen 20°', '2 sen 20°'] }, ' = 1/2'] },
        { texto: [neg('A'), ' supone que los cosenos positivos y negativos se anulan. ', neg('B'), ' olvida el 2 del ángulo doble. ', neg('C'), ' cambia el signo. ', neg('D'), ' multiplica por 2 en vez de dividir.'] }],
      respuesta: [neg('E'), ': ', dF('1/2')] },
    { nivel: 3, titulo: 'Cuatro cosenos de ángulos pares', enunciado: 'Calcula E = cos 40° + cos 80° + cos 120° + cos 160°.',
      alternativas: ['−1/2', '1/2', '0', '−1'],
      datos: [D5.cu, D5.doble, DN.sup],
      solucion: [{ texto: 'Son 4 términos con paso 40° y ángulo medio 100°, cuyo coseno es el opuesto de cos 80°:', ecuacion: ['E = ', { frac: ['sen 80°', 'sen 20°'] }, ' · cos 100°', SEP, 'E = −', { frac: ['sen 80° cos 80°', 'sen 20°'] }] },
        { texto: 'Con el ángulo doble, y como sen 160° es igual a sen 20°:', ecuacion: ['E = −', { frac: ['sen 160°', '2 sen 20°'] }, ' = −1/2'] },
        { texto: [neg('B'), ' pierde el signo de cos 100°. ', neg('C'), ' supone que los términos se anulan. ', neg('D'), ' olvida el 2 del ángulo doble.'] }],
      respuesta: [neg('A'), ': ', 'E = ', dF('−1/2')] },
    { nivel: 3, titulo: 'Media vuelta de senos', enunciado: 'Calcula E = sen 20° + sen 40° + … + sen 160°.',
      alternativas: ['tan 10°', 'cot 10°', '0', '8', '1 / sen 10°'],
      datos: [D5.su, D5.n, DN.cof, D3.tan, 'sen 90° = 1.'],
      solucion: [{ texto: 'Hay 8 términos con paso 20°, y el ángulo medio es 90°:', ecuacion: ['E = ', { frac: ['sen 80°', 'sen 10°'] }, ' · sen 90°'] },
        { texto: 'El seno de 80° es el coseno de 10°, y coseno entre seno es cotangente:', ecuacion: ['E = ', { frac: ['cos 10°', 'sen 10°'] }, ' = cot 10°'] },
        { texto: [neg('A'), ' invierte la fracción. ', neg('C'), ' supone que los términos se anulan, pero todos son positivos. ', neg('D'), ' cuenta 8 veces sen 90°. La alternativa ', neg('E'), ' toma sen 80° como si fuera 1.'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('cot 10°')] },
    { nivel: 3, titulo: 'El último ángulo', enunciado: 'La suma sen 5° + sen 15° + … + sen u tiene 12 términos y paso 10°. ¿Cuánto vale el último ángulo, u, y cuál es el ángulo medio?',
      alternativas: ['u = 125°; medio, 65°', 'u = 120°; medio, 62,5°', 'u = 115°; medio, 60°', 'u = 115°; medio, 55°'],
      datos: [D5.n, D5.med],
      solucion: [{ texto: 'Con 12 términos hay 11 saltos de 10° desde el primero:', ecuacion: ['u = 5° + 11 · 10° = 115°'] },
        { texto: 'El ángulo medio es la semisuma del primero y el último:', ecuacion: [{ frac: ['5° + 115°', '2'] }, ' = 60°'] },
        { texto: [neg('A'), ' cuenta 12 saltos en vez de 11. ', neg('B'), ' olvida que la lista empieza en 5°: 12 · 10°. ', neg('D'), ' resta los extremos en vez de sumarlos.'] }],
      respuesta: [neg('C'), ': u = ', dH('115°'), '; medio, ', dH('60°')] },
    { nivel: 3, titulo: 'Dos sumas al cuadrado', enunciado: 'E es la suma de dos cuadrados: el de sen 10° + sen 30° + sen 50° y el de cos 10° + cos 30° + cos 50°. ¿Cuánto vale E?',
      alternativas: ['3', '1', '1 / (2 sen 10°)', '1 / (4 sen²10°)', '4 sen²10°'],
      datos: [D5.su, D5.cu, 'sen²x + cos²x = 1.', 'sen 30° = 1/2.'],
      solucion: [{ texto: 'Las dos sumas tienen 3 términos, paso 20° y ángulo medio 30°. Comparten el primer factor:', ecuacion: ['E = ', { par: [{ frac: ['sen 30°', 'sen 10°'] }] }, '² · (sen²30° + cos²30°)'] },
        { texto: 'El paréntesis vale 1. Queda el cuadrado del factor, con sen 30° igual a 1/2:', ecuacion: ['E = ', { frac: ['1', '4 sen²10°'] }] },
        { texto: [neg('A'), ' suma un 1 por cada pareja de seno y coseno. ', neg('B'), ' pierde el factor común. ', neg('C'), ' no eleva el factor al cuadrado. La alternativa ', neg('E'), ' invierte la fracción.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('1 / (4 sen²10°)')] },
  ];
  const MUNDO5 = {
    hecho: 'Tres corrientes que juntas suman cero',
    parrafos: [
      'Las torres de alta tensión llevan sus cables de tres en tres. Por cada cable va una corriente que sube y baja como un seno, y las tres van desfasadas: cuando una está en un ángulo x, las otras están en x más 120° y en x más 240°.',
      ['En cada instante, las tres juntas son una suma de senos con paso constante de 120°. La regla da su valor:',
        { linea: [{ frac: ['sen 180°', 'sen 60°'] }, ' · sen(x + 120°)'] },
        'El seno de 180° vale cero, y anula todo el producto: las tres corrientes suman cero en todo momento. Por eso la línea no necesita un cuarto cable igual de grueso para el regreso.'],
    ],
    pregunta: {
      texto: 'Si las corrientes fueran seis, con un paso de 60° entre una y la siguiente, ¿cuánto sumarían en cada instante?',
      opciones: [
        { id: 'c', texto: 'Cero, igual que con tres', correcta: true },
        { id: 'doble', texto: 'El doble que con tres', error: 'SUM-MULT', siFuera: 'Más términos no siempre suman más. El primer factor lleva arriba el seno de la mitad de 6 por 60°, que es el seno de 180°, y vale cero.' },
        { id: 'depende', texto: 'Depende del instante', error: 'SUM-DEPENDE', siFuera: 'Cada corriente sí cambia con el instante. Pero el instante solo entra en el último factor; el primero vale cero siempre y anula todo el producto.' },
      ],
      porque: 'Con seis términos y paso 60°, el primer factor lleva arriba el seno de 180°, que vale cero. El producto entero es cero, sea cual sea el ángulo medio.',
    },
    fuente: 'Fluke, «Electrical Power Explained», parte 3, «Balanced three-phase AC power» (las tres corrientes suman cero).',
  };
  // ---------- «Así se resuelve» de la idea 5: una suma con paso constante ----------
  function resuelve5(fn, a, r, n) {
    const u = a + (n - 1) * r, med = (a + u) / 2, nr2 = n * r / 2, r2 = r / 2, L = listaTxt(fn, a, r, n);
    const directa = sumaDe(fn, a, r, n), ok = `sen ${nr2}° ${fn} ${fx(med, 1)}° / sen ${r2}°`;
    return {
      enunciado: [`Simplifica E = ${L}.`],
      datos: [fD5(fn), D5.n],
      dibujo: fig(lista(a, r, n, { arcos: false, alturas: fn === 'sen', alt: `Rueda de la fortuna con ${n} canastillas ocupadas, de ${a}° a ${u}°, una cada ${r}°` })),
      pasos: [
        { tipo: 'pide', texto: [`Piden escribir una suma de ${NOMS[fn]} como un solo producto, sin sumar término por término.`] },
        { tipo: 'datos', texto: [`Los ángulos avanzan con paso constante de ${r}°, desde ${a}° hasta ${u}°. Se cuentan los términos y se saca el ángulo medio:`],
          ecuacion: ['n = ', { frac: [`${u}° − ${a}°`, `${r}°`] }, ` + 1 = ${n}`, SEP, { frac: [`${a}° + ${u}°`, '2'] }, ` = ${fx(med, 1)}°`] },
        { tipo: 'regla', texto: [`La suma es un cociente de senos por el ${NOM[fn]} del ángulo medio. Arriba va la mitad de n por el paso; abajo, la mitad del paso.`],
          ecuacion: [{ frac: [['sen ', { frac: [['n', R_], '2'] }], ['sen ', { frac: [[R_], '2'] }]] }, ` · ${fn} `, SEMIS] },
        { tipo: 'cuentas', texto: [`La mitad de ${n} por ${r}° es ${nr2}°, y la mitad del paso, ${r2}°:`], ecuacion: ['E = ', { frac: [`sen ${nr2}°`, `sen ${r2}°`] }, ` · ${fn} ${fx(med, 1)}°`] },
        { tipo: 'sentido', texto: [`Con calculadora, sumando término por término salen unos ${fx(directa)}, y con la fórmula también. Coinciden.`] },
      ],
      respuesta: ['E = ', dF(ok)],
    };
  }
  const RES5 = [['sen', 20, 20, 5], ['cos', 15, 30, 4], ['sen', 10, 40, 3], ['cos', 20, 20, 6], ['sen', 15, 30, 5], ['cos', 30, 40, 3]];
  // ---------- «Ahora tú» de la idea 5 ----------
  // A (nivel 1): contar los términos o hallar el ángulo medio. Errores: SUM-SALTOS, SUM-ULTIMO, SUM-RESTA, SUM-SIN-MITAD.
  function casoCuenta5(rr) {
    const fn = rr.uno(['sen', 'cos']), a = 5 * rr.ent(1, 6), r = rr.uno([10, 15, 20, 25, 30, 40]), n = rr.ent(5, 12), u = a + (n - 1) * r;
    if (u > 360) return null;
    const L = listaTxt(fn, a, r, n), med = (a + u) / 2;
    if (rr.uno([true, false])) return {
      pregunta: [`¿Cuántos términos tiene ${L}?`], datos: [D5.n],
      opciones: opcionesTR(`${n}`, [
        ['saltos', `${n - 1}`, 'SUM-SALTOS', `La división está bien: (${u}° − ${a}°) ÷ ${r}° da ${n - 1}. Pero esos son los saltos; siempre hay un término más que saltos.`],
        ['ultimo', Number.isInteger(u / r) ? `${u / r}` : null, 'SUM-ULTIMO', `Dividiste el último ángulo entre el paso: ${u}° ÷ ${r}° = ${u / r}. Eso serviría si la lista empezara en ${r}°; aquí empieza en ${a}°.`],
        ['demas', `${n + 1}`, 'SUM-SALTOS', `Hay ${n - 1} saltos de ${r}° entre el primero y el último. Se suma 1, no 2: un término más que saltos.`],
        ['doble', `${2 * (n - 1)}`, 'SUM-SIN-MITAD', `Contaste saltos de ${fx(r / 2, 1)}°, la mitad del paso. El paso es ${r}°: lo que va del primer ángulo al segundo.`],
      ]),
      solucion: { texto: `Del primero al último hay ${n - 1} saltos de ${r}°, y un término más que saltos.`, ecuacion: [{ frac: [`${u}° − ${a}°`, `${r}°`] }, ' + 1 = ', dF(`${n}`)] },
    };
    return {
      pregunta: [`¿Cuál es el ángulo medio de ${L}?`], datos: [D5.med],
      opciones: opcionesTR(`${fx(med, 1)}°`, [
        ['resta', `${fx((u - a) / 2, 1)}°`, 'SUM-RESTA', `Restaste los extremos: (${u}° − ${a}°) ÷ 2 = ${fx((u - a) / 2, 1)}°. El ángulo medio es la semisuma: se suman.`],
        ['sinmitad', `${a + u}°`, 'SUM-SIN-MITAD', `Sumaste bien los extremos: ${a}° + ${u}° = ${a + u}°. Falta sacar la mitad.`],
        ['ultimo', `${fx(u / 2, 1)}°`, 'SUM-ULTIMO', `Sacaste la mitad del último ángulo, ${u}°. Falta contar el primero: la lista no empieza en 0°.`],
        ['segundo', `${fx((a + r + u) / 2, 1)}°`, 'SUM-SALTOS', `Usaste el segundo ángulo, ${a + r}°, en vez del primero. El ángulo medio es la semisuma de los dos extremos.`],
      ]),
      solucion: { texto: 'Es la semisuma del primer ángulo y el último.', ecuacion: [{ frac: [`${a}° + ${u}°`, '2'] }, ' = ', dH(`${fx(med, 1)}°`)] },
    };
  }
  // B (nivel 2): la suma con la fórmula. Errores: SUM-MITAD, SUM-SIN-DIV, SUM-MULT, SUM-SALTOS.
  function casoFormula5(rr) {
    const fn = rr.uno(['sen', 'cos']), a = 5 * rr.ent(1, 6), r = rr.uno([10, 20, 30, 40]), n = rr.ent(4, 9), u = a + (n - 1) * r;
    if (u >= 360 || (n * r) % 360 === 0) return null;
    const med = (a + u) / 2, nr2 = n * r / 2, r2 = r / 2, f = fn === 'sen' ? S : C, M = `${fn} ${fx(med, 1)}°`;
    const ok = `sen ${nr2}° ${M} / sen ${r2}°`, v = S(nr2) * f(med) / S(r2);
    const distinto = w => Math.abs(w - v) > 0.02 * Math.max(Math.abs(v), Math.abs(w), 0.05);   // un distractor que da el mismo número, o a menos del 2 %, no entra (auditoría, 10 dic)
    return {
      pregunta: [`Simplifica E = ${listaTxt(fn, a, r, n)}.`], datos: [fD5(fn), D5.n],
      opciones: opcionesTR(ok, [
        ['mitad', distinto(S(n * r) * f(med) / S(r)) ? `sen ${n * r}° ${M} / sen ${r}°` : null, 'SUM-MITAD', `El ángulo medio y la forma están bien. Pero en el cociente van las mitades: ${nr2}° arriba y ${r2}° abajo.`],
        ['sindiv', distinto(S(nr2) * f(med)) ? `sen ${nr2}° ${M}` : null, 'SUM-SIN-DIV', `El numerador está bien. Falta dividir entre el seno de medio paso, sen ${r2}°.`],
        ['mult', distinto(n * f(med)) ? `${n} ${M}` : null, 'SUM-MULT', `${n} veces el término del medio serviría si los ${n} términos valieran lo mismo. Como sus ángulos avanzan, el factor es un cociente de senos.`],
        ['saltos', distinto(S((n - 1) * r / 2) * f(med) / S(r2)) ? `sen ${(n - 1) * r / 2}° ${M} / sen ${r2}°` : null, 'SUM-SALTOS', `Usaste ${n - 1}, que son los saltos. Los términos son ${n}: arriba va la mitad de ${n} por ${r}°, que es ${nr2}°.`],
      ]),
      solucion: { texto: `Hay ${n} términos con paso ${r}°, y el ángulo medio es ${fx(med, 1)}°. Arriba va la mitad de ${n} por ${r}°; abajo, la mitad del paso.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // C (nivel 3): sumas con valor exacto. Errores: SUM-SIGNO, SUM-SIN-DIV, SUM-MULT, SUM-INVIERTE.
  const VAL5 = [
    // [lista, respuesta, distractores [texto, código, explicación], solución]
    ['cos 36° + cos 108°', '1/2', [['0', 'SUM-SIGNO', 'Hay un coseno positivo y uno negativo, pero no son opuestos: cos 108° es el opuesto de cos 72°, no de cos 36°.'], ['1', 'SUM-SIN-DIV', 'Llegaste a sen 72° cos 72° entre sen 36°. Arriba queda la mitad de sen 144°: falta ese 2.'], ['−1/2', 'SUM-SIGNO', 'El tamaño está bien. El ángulo medio es 72°, y su coseno es positivo.']],
      'Son 2 términos con paso 72° y ángulo medio 72°: sen 72° cos 72° entre sen 36°. Arriba queda la mitad de sen 144°, que es igual a sen 36°.'],
    ['cos 12° + cos 36° + … + cos 156°', '1/2', [['0', 'SUM-SIGNO', 'Hay cosenos positivos y negativos, pero no se anulan de a dos: el ángulo medio es 84°, no 90°.'], ['1', 'SUM-SIN-DIV', 'Llegaste a sen 84° cos 84° entre sen 12°. Arriba queda la mitad de sen 168°: falta ese 2.'], ['7/2', 'SUM-MULT', 'Multiplicaste los 7 términos por un medio. Los términos no valen lo mismo: se usa la fórmula con n = 7.']],
      'Son 7 términos con paso 24° y ángulo medio 84°: sen 84° cos 84° entre sen 12°. Arriba queda la mitad de sen 168°, que es igual a sen 12°.'],
    ['cos 72° + cos 144°', '−1/2', [['1/2', 'SUM-SIGNO', 'El tamaño está bien. El ángulo medio es 108°, y su coseno es negativo.'], ['0', 'SUM-SIGNO', 'Hay un coseno positivo y uno negativo, pero no son opuestos: el opuesto de cos 72° es cos 108°.'], ['−1', 'SUM-SIN-DIV', 'Llegaste a sen 72° cos 108° entre sen 36°. Falta el 2 del ángulo doble.']],
      'Son 2 términos con paso 72° y ángulo medio 108°, cuyo coseno es el opuesto de cos 72°. Queda menos la mitad de sen 144° entre sen 36°.'],
    ['cos 24° + cos 48° + … + cos 168°', '−1/2', [['1/2', 'SUM-SIGNO', 'El tamaño está bien. El ángulo medio es 96°, y su coseno es negativo.'], ['0', 'SUM-SIGNO', 'Los cosenos no se anulan de a dos: el ángulo medio es 96°, no 90°.'], ['−1', 'SUM-SIN-DIV', 'Llegaste a sen 84° cos 96° entre sen 12°. Falta el 2 del ángulo doble.']],
      'Son 7 términos con paso 24° y ángulo medio 96°, cuyo coseno es el opuesto de cos 84°. Queda menos la mitad de sen 168° entre sen 12°.'],
    ['sen 10° + sen 82° + … + sen 298°', '0', [['5 sen 154°', 'SUM-MULT', 'Cinco veces el término del medio serviría si los cinco valieran lo mismo. El primer factor de la fórmula es sen 180° entre sen 36°.'], ['sen 154°', 'SUM-SIN-DIV', 'El ángulo medio, 154°, está bien. Falta el primer factor: sen 180° entre sen 36°, que vale cero.'], ['1', 'SUM-SIGNO', 'El primer factor no vale 1: arriba lleva sen 180°, que es cero.']],
      'Son 5 términos con paso 72°: la mitad de 5 por 72° es 180°, y sen 180° vale cero. Ese factor anula la suma.'],
    ['cos 20° + cos 80° + … + cos 320°', '0', [['6 cos 170°', 'SUM-MULT', 'Seis veces el término del medio serviría si los seis valieran lo mismo. El primer factor de la fórmula es sen 180° entre sen 30°.'], ['cos 170°', 'SUM-SIN-DIV', 'El ángulo medio, 170°, está bien. Falta el primer factor: sen 180° entre sen 30°, que vale cero.'], ['2', 'SUM-SIGNO', 'El primer factor no es 1 entre sen 30°: arriba lleva sen 180°, que es cero.']],
      'Son 6 términos con paso 60°: la mitad de 6 por 60° es 180°, y sen 180° vale cero. Ese factor anula la suma.'],
    ['sen 30° + sen 60° + … + sen 150°', 'cot 15°', [['tan 15°', 'SUM-INVIERTE', 'Llegaste a sen 75° entre sen 15°. El seno de 75° es el coseno de 15°: coseno entre seno es cotangente.'], ['0', 'SUM-SIGNO', 'Todos los senos de la lista son positivos: no pueden anularse.'], ['5', 'SUM-MULT', 'Contaste 5 veces sen 90°. Los cinco términos no valen 1: solo el del medio.'], ['1 / sen 15°', 'SUM-SIN-DIV', 'Tomaste sen 75° como si fuera 1. Es el coseno de 15°.']],
      'Son 5 términos con paso 30° y ángulo medio 90°: sen 75° entre sen 15°. Como sen 75° es cos 15°, queda una cotangente.'],
    ['sen 15° + sen 30° + … + sen 165°', 'cot 7,5°', [['tan 7,5°', 'SUM-INVIERTE', 'Llegaste a sen 82,5° entre sen 7,5°. El seno de 82,5° es el coseno de 7,5°: coseno entre seno es cotangente.'], ['0', 'SUM-SIGNO', 'Todos los senos de la lista son positivos: no pueden anularse.'], ['11', 'SUM-MULT', 'Contaste 11 veces sen 90°. Los once términos no valen 1: solo el del medio.'], ['sen 82,5° / sen 15°', 'SUM-MITAD', 'Arriba está bien, sen 82,5°. Pero abajo va el seno de medio paso, sen 7,5°, no el del paso entero.']],
      'Son 11 términos con paso 15° y ángulo medio 90°: sen 82,5° entre sen 7,5°. Como sen 82,5° es cos 7,5°, queda una cotangente.'],
    ['sen 10° + sen 20° + … + sen 170°', 'cot 5°', [['tan 5°', 'SUM-INVIERTE', 'Llegaste a sen 85° entre sen 5°. El seno de 85° es el coseno de 5°: coseno entre seno es cotangente.'], ['0', 'SUM-SIGNO', 'Todos los senos de la lista son positivos: no pueden anularse.'], ['17', 'SUM-MULT', 'Contaste 17 veces sen 90°. Los términos no valen 1: solo el del medio.'], ['sen 85° / sen 10°', 'SUM-MITAD', 'Arriba está bien, sen 85°. Pero abajo va el seno de medio paso, sen 5°, no el del paso entero.']],
      'Son 17 términos con paso 10° y ángulo medio 90°: sen 85° entre sen 5°. Como sen 85° es cos 5°, queda una cotangente.'],
    ['cos 10° + cos 130° + cos 250°', '0', [['3 cos 130°', 'SUM-MULT', 'Tres veces el término del medio serviría si los tres valieran lo mismo. El primer factor es sen 180° entre sen 60°.'], ['cos 130°', 'SUM-SIN-DIV', 'El ángulo medio, 130°, está bien. Falta el primer factor: sen 180° entre sen 60°, que vale cero.'], ['cos 390°', 'TR16', 'Sumaste los tres ángulos: 10° + 130° + 250° = 390°. Una suma de cosenos no es el coseno de la suma de los ángulos.']],
      'Son 3 términos con paso 120°: la mitad de 3 por 120° es 180°, y sen 180° vale cero. Ese factor anula la suma.'],
  ];
  function casoValor5(rr) {
    const [L, ok, ds, sol] = rr.uno(VAL5), fn = L.slice(0, 3);
    return {
      pregunta: [`¿Cuánto vale ${L}?`], datos: [fD5(fn), D5.n, D5.doble, DN.sup, DN.cof],
      opciones: opcionesTR(ok, ds.map((d, i) => [`d${i}`, d[0], d[1], d[2]])),
      solucion: { texto: sol, ecuacion: ['E = ', dF(ok)] },
    };
  }

  const sumatoria = {
    id: 'cadena-flechas',
    titulo: 'Sumas con paso constante',
    pregunta: '¿Cuánto suman muchos senos cuyos ángulos avanzan igual?',
    temas: ['Sumatorias de senos y cosenos'],
    pieza: 'trig-pos',
    aprendizaje: 'n senos o cosenos con paso constante r suman un cociente de senos por la razón del ángulo medio.',
    actividad: 'Llenar canastillas seguidas de una rueda de la fortuna y sumar sus alturas.',
    lee: {
      tarjetas: [
        { titulo: 'Canastillas seguidas', texto: ['En la rueda de la fortuna, de radio 1, subieron pasajeros a n canastillas seguidas. La primera está en el ángulo ', AL, ', y cada una de las siguientes queda ', R_, ' grados más adelante que la anterior. Ese avance fijo se llama paso constante.'],
          pieza: 'trig-pos', dibujo: { datos: lista(20, 30, 4), estado: {} } },
        { titulo: 'Una suma larga', texto: 'La suma de todas las alturas es una suma de senos cuyos ángulos avanzan de r en r. Una suma así, de muchos términos que siguen una regla, se llama sumatoria. Para no escribirla entera se usan puntos suspensivos:',
          ecuacion: ['sen 10° + sen 30° + sen 50° + … + sen 170°'] },
        { titulo: 'Contar los términos', texto: 'De 10° a 170° con paso 20° hay 8 saltos, pero 9 términos: siempre hay un término más que saltos. El ángulo medio de la lista es la semisuma del primer ángulo y el último.',
          ecuacion: [{ frac: ['170° − 10°', '20°'] }, ' + 1 = 9', SEP, { frac: ['10° + 170°', '2'] }, ' = 90°'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la primera canastilla, el paso y cuántas van ocupadas. Mira cuándo la suma de las alturas es grande, y dónde queda entonces el ángulo medio.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'En una rueda de la fortuna de radio 1 van n canastillas seguidas, una cada r grados. Cambia las tres cosas.',
      mision: {
        texto: 'Con 5 canastillas, busca la mayor suma de alturas.',
        logrado: val => val.n === 5 && sumaDe('sen', val.a, val.r, val.n) > MAX5 - 1e-9,
        bien: 'Listo: quedaron juntas y repartidas a los dos lados de lo más alto.',
      },
      voz: '¿Dónde conviene que quede el ángulo medio?',
      leyenda: [
        { s: '1.ª', t: 'la primera canastilla, en el ángulo α' },
        { s: R_, t: 'el paso: lo que avanza cada una' },
        { s: 'n', t: 'cuántas canastillas van ocupadas' },
        { s: dO('altura'), t: 'el seno del ángulo de cada una' },
      ],
      controles: [
        { id: 'a', etiqueta: 'primera, α', color: 'c-h', min: 0, max: 90, paso: 10, inicio: 10, unidad: '°', decimales: 0 },
        { id: 'r', etiqueta: 'paso r', color: 'c-h', min: 20, max: 40, paso: 10, inicio: 30, unidad: '°', decimales: 0 },
        { id: 'n', etiqueta: 'cuántas, n', min: 2, max: 5, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: val => ({ datos: juego5(val), estado: {} }),
      lectura: val => lectura5(val.a, val.r, val.n),
      minimo: 3,
      arrastres: [manija('primera', 'primera canastilla', juego5, 'a')],
    },
    predice: {
      pregunta: 'La rueda tiene 8 canastillas, una cada 45°, y ahora van todas ocupadas. La primera está en 22,5°. ¿Cuánto suman las ocho alturas?',
      datos: ['Las alturas se miden desde el centro: las de abajo son negativas.', 'Los ángulos son 22,5°, 67,5°, 112,5°, 157,5°, 202,5°, 247,5°, 292,5° y 337,5°.'],
      voz: 'Mira qué canastilla queda al frente de cada una.',
      opciones: [
        { id: 'c', texto: '0', correcta: true },
        { id: 'mult', texto: 'Unos 3,06: ocho veces la altura de la primera', error: 'SUM-MULT', siFuera: 'Ocho veces la primera altura serviría si las ocho estuvieran en 22,5°. Pero cada una está en otro ángulo, y la mitad queda debajo del centro, con altura negativa.' },
        { id: 'arriba', texto: 'Unos 2,61: lo que suman las de arriba', error: 'SUM-SIGNO', siFuera: 'Las cuatro de arriba sí suman unos 2,61. Pero las cuatro de abajo tienen alturas negativas del mismo tamaño, y también cuentan.' },
        { id: 'depende', texto: 'Depende de dónde esté la primera', error: 'SUM-DEPENDE', siFuera: 'Cada altura sí cambia cuando la rueda gira. Pero cada canastilla tiene otra justo al frente, con la altura opuesta: de a dos se anulan, esté donde esté la primera.' },
      ],
      dibujo: { datos: lista(22.5, 45, 8, { arcos: false, alturas: false, rotulos: ['22,5°'], alt: 'La rueda de la fortuna con sus ocho canastillas ocupadas, una cada 45°; la primera está en 22,5°' }), estado: {} },
      revelar: { datos: lista(22.5, 45, 8, { arcos: false, rotulos: ['22,5°'], alt: 'Las ocho canastillas con sus alturas: las cuatro de arriba suben lo mismo que bajan las cuatro de abajo, cada una con la que tiene al frente' }), estado: {} },
      coincide: 'Coincide: cada canastilla se anula con la que tiene al frente.',
      noCoincide: 'Revisemos: cada canastilla tiene otra al frente, con la altura opuesta. De a dos se anulan, y la suma es 0.',
    },
    mira: {
      haz: ['Abre cada producto', 'Suma las tres líneas', 'Pasa la resta a producto', 'Divide entre 2 sen 10°'],
      datos: lista(40, 20, 3, { arcos: false, rotulos: ['40°', '60°', '80°'], alt: 'La rueda de la fortuna con tres canastillas ocupadas, en 40°, 60° y 80°, cada una con su altura' }),
      voz: 'Un factor de más hace que casi todo se cancele.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Tres alturas con paso 20°. Para sumarlas sin calcular cada una, se multiplica cada término por 2 sen 10°: el doble del seno de medio paso.', ecuacion: ['2 sen 40° sen 10°', SEP, '2 sen 60° sen 10°', SEP, '2 sen 80° sen 10°'] },
        { estado: { corte: 1 }, texto: 'Cada producto de dos senos se abre con producto a suma, y da una resta de cosenos. Los ángulos de esos cosenos van de 20° en 20°.', ecuacion: ['2 sen 40° sen 10° = cos 30° − cos 50°', SEP, '2 sen 60° sen 10° = cos 50° − cos 70°', SEP, '2 sen 80° sen 10° = cos 70° − cos 90°'] },
        { estado: { corte: 1 }, texto: 'Al sumar las tres líneas, los cosenos de en medio aparecen una vez con más y otra con menos, y se cancelan. Solo quedan el primero y el último.', ecuacion: ['cos 30° − cos 90°'] },
        { estado: { corte: 1 }, texto: 'Esa resta de cosenos se transforma en producto. Su semisuma, 60°, es el ángulo medio de la lista; su semidiferencia tiene tamaño 30°, tres veces medio paso.', ecuacion: ['cos 30° − cos 90° = 2 sen 60° sen 30°'] },
        { estado: { corte: 1 }, texto: 'Se divide entre 2 sen 10°, que no vale cero. La suma queda como un cociente de senos por el seno del ángulo medio.', ecuacion: ['sen 40° + sen 60° + sen 80° = ', { frac: ['sen 30°', 'sen 10°'] }, ' · sen 60°'] },
      ],
    },
    regla: {
      texto: 'Si los ángulos de una suma de senos avanzan con paso constante r, la suma de sus n términos es un cociente de senos por el seno del ángulo medio. El ángulo medio es la semisuma del primero, α, y el último, u. Con cosenos, el último factor es el coseno del ángulo medio.',
      ecuacion: ['sen ', AL, ' + sen(', AL, ' + ', R_, ') + … + sen ', U_, SEP, '= ', { frac: [['sen ', { frac: [['n', R_], '2'] }], ['sen ', { frac: [[R_], '2'] }]] }, ' · sen ', { frac: [[AL, ' + ', U_], '2'] }, SEP, 'n = ', { frac: [[U_, ' − ', AL], [R_]] }, ' + 1'],
      condicion: 'el seno de medio paso no vale cero, es decir, r no es un múltiplo de 360°; si lo fuera, todos los términos serían iguales y la suma sería n veces el primero.',
      voz: 'Cuenta los términos y busca el ángulo medio.',
    },
    mundo: MUNDO5,
    resuelve: { generar: sem => resuelve5(...ciclo(RES5, sem)) },
    ahoraTu: {
      voz: 'Primero: paso, número de términos y ángulo medio.',
      generar(sem) { return sinRepetir(ciclo([casoCuenta5, casoFormula5, casoValor5], sem), sem, sumatoria); },
    },
  };

  // ======================= Idea 6: productos que se doblan =======================
  // Cambia: el ángulo x del primer foco (15°, 25°, 30°, 35° o 45°) y cuántos focos hay. · Permanece: la rueda de radio 1.
  // · Progresa: el producto de los avances, comparado con sen 2ⁿx entre 2ⁿ sen x. · Se reserva: x = 20° con tres focos
  // (la predicción), donde el último doble queda a la altura del primero; el control no pasa por 20°, 40° ni 60°.
  // · Debe verse: que el producto es el seno del último doble entre 2ⁿ veces el seno del primero.
  const dobles = (x, n) => Array.from({ length: n }, (_, k) => x * 2 ** k);
  const prodCos = (x, n) => dobles(x, n).reduce((p, g) => p * C(g), 1);
  const cadenaTxt = (gs, f = g => `cos ${g}°`) => gs.map(f).join(' · ');
  function focos(x, n, o = {}) {
    const gs = dobles(x, n);
    return RUEDA('rueda', {
      segmentos: [...gs.flatMap(g => avance(C(g), S(g))), ...(o.segmentos || [])],
      puntos: [...gs.map((g, k) => enAro(g, o.grados ? `${g}°` : ['x', '2x', '4x', '8x', '16x'][k])), ...(o.puntos || [])],
      alt: o.alt || `Rueda de la fortuna con ${n} foco${n === 1 ? '' : 's'} en su aro: en ${gs.join('°, ')}°, cada uno al doble del ángulo del anterior, con su avance desde la línea vertical del centro`,
    });
  }
  const igu3 = v => (Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9 ? '=' : '≈');
  function lectura6(x, n) {
    const p = prodCos(x, n), d = 2 ** n;
    return [`producto de avances ${igu3(p)} ${fx(p, 3)}`, SEP, `sen ${d * x}° ÷ (${d} sen ${x}°) ${igu3(p)} ${fx(p, 3)}`];
  }
  const D6 = {
    dbl: 'sen 2x = 2 sen x cos x.',
    2: 'cos x · cos 2x = sen 4x / (4 sen x), si sen x ≠ 0.',
    3: 'cos x · cos 2x · cos 4x = sen 8x / (8 sen x), si sen x ≠ 0.',
    4: 'cos x · cos 2x · cos 4x · cos 8x = sen 16x / (16 sen x), si sen x ≠ 0.',
    red: 'sen(180° − x) = sen x; sen(180° + x) = −sen x; sen(360° − x) = −sen x.',
    vuelta: 'Una vuelta entera no cambia el seno: sen(360° + x) = sen x.',
  };
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Dos factores', enunciado: 'Simplifica E = cos x · cos 2x.',
      datos: [D6.dbl],
      solucion: [
        { texto: 'No hay ningún seno. Se pone uno de ayuda: se multiplica y se divide entre sen x, donde no vale cero.', ecuacion: ['E = ', { frac: ['sen x cos x cos 2x', 'sen x'] }] },
        { texto: 'El seno por el coseno de x es la mitad de sen 2x, y el seno por el coseno de 2x es la mitad de sen 4x:', ecuacion: ['E = ', { frac: ['sen 2x cos 2x', '2 sen x'] }, ' = ', { frac: ['sen 4x', '4 sen x'] }] },
      ],
      respuesta: ['E = ', dF('sen 4x / (4 sen x)')] },
    { nivel: 1, titulo: 'Tres factores', enunciado: 'Simplifica E = cos x · cos 2x · cos 4x.',
      datos: [D6[2], D6.dbl],
      solucion: [
        { texto: 'Los dos primeros factores ya tienen su forma en los Datos. Queda multiplicarla por cos 4x:', ecuacion: ['E = ', { frac: ['sen 4x cos 4x', '4 sen x'] }] },
        { texto: 'El seno por el coseno de 4x es la mitad de sen 8x: aparece otro 2 abajo.', ecuacion: ['E = ', { frac: ['sen 8x', '8 sen x'] }] },
      ],
      respuesta: ['E = ', dF('sen 8x / (8 sen x)')] },
    { nivel: 1, titulo: 'Un seno y un coseno', enunciado: 'Simplifica E = sen 20° · cos 20°.',
      datos: [D6.dbl],
      solucion: [{ texto: 'El seno por el coseno de un mismo ángulo es la mitad del seno del ángulo doble:', ecuacion: ['E = ', { frac: ['sen 40°', '2'] }] }],
      respuesta: ['E = ', dF('sen 40° / 2')] },
    { nivel: 1, titulo: 'Con números', enunciado: 'Simplifica E = cos 10° · cos 20°.',
      datos: [D6[2]],
      solucion: [{ texto: 'El primer ángulo es 10° y hay 2 factores. El último doble es 40°:', ecuacion: ['E = ', { frac: ['sen 40°', '4 sen 10°'] }] }],
      respuesta: ['E = ', dF('sen 40° / (4 sen 10°)')] },
    { nivel: 1, titulo: '¿Cuántos doses?', enunciado: 'Al reducir cos x · cos 2x · cos 4x · cos 8x, ¿qué número queda abajo, multiplicando a sen x?',
      datos: [D6.dbl],
      solucion: [{ texto: 'Cada vez que un seno se junta con un coseno aparece un 2 abajo. Son 4 factores, así que quedan cuatro doses multiplicados:', ecuacion: ['2 · 2 · 2 · 2 = 16'] }],
      respuesta: [dF('16')] },
    { nivel: 2, titulo: 'Un valor exacto', enunciado: 'Calcula E = cos 36° · cos 72°.',
      datos: [D6[2], D6.red],
      solucion: [{ texto: 'El primer ángulo es 36° y hay 2 factores:', ecuacion: ['E = ', { frac: ['sen 144°', '4 sen 36°'] }] },
        { texto: 'Como 144° es lo que le falta a 36° para 180°, sus senos son iguales y se cancelan:', ecuacion: ['E = ', { frac: ['sen 36°', '4 sen 36°'] }, ' = 1/4'] }],
      respuesta: ['E = ', dF('1/4')] },
    { nivel: 2, titulo: 'Con un coseno negativo', enunciado: 'Calcula E = cos 40° · cos 80° · cos 160°.',
      datos: [D6[3], D6.red],
      solucion: [{ texto: 'El primer ángulo es 40° y hay 3 factores. El último doble es 320°:', ecuacion: ['E = ', { frac: ['sen 320°', '8 sen 40°'] }] },
        { texto: 'El seno de 320° es el opuesto del seno de 40°, porque juntos completan la vuelta:', ecuacion: ['E = ', { frac: ['−sen 40°', '8 sen 40°'] }, ' = −1/8'] }],
      respuesta: ['E = ', dF('−1/8')] },
    { nivel: 2, titulo: 'El seno ya está', enunciado: 'Simplifica E = sen 10° · cos 10° · cos 20° · cos 40°.',
      datos: [D6.dbl],
      solucion: [{ texto: 'No hace falta poner un seno de ayuda: ya está. Se junta con cada coseno, y cada vez queda un 2 abajo.', ecuacion: ['E = ', { frac: ['sen 20° cos 20° cos 40°', '2'] }, SEP, 'E = ', { frac: ['sen 40° cos 40°', '4'] }] },
        { texto: 'Una vez más, con el seno y el coseno de 40°:', ecuacion: ['E = ', { frac: ['sen 80°', '8'] }] }],
      respuesta: ['E = ', dF('sen 80° / 8')] },
    { nivel: 2, titulo: 'Cuatro factores', enunciado: 'Calcula E = cos 12° · cos 24° · cos 48° · cos 96°.',
      datos: [D6[4], D6.red],
      solucion: [{ texto: 'El primer ángulo es 12° y hay 4 factores. El último doble es 192°:', ecuacion: ['E = ', { frac: ['sen 192°', '16 sen 12°'] }] },
        { texto: 'El seno de 192° es el opuesto del seno de 12°, porque 192° pasa 12° de la media vuelta:', ecuacion: ['E = ', { frac: ['−sen 12°', '16 sen 12°'] }, ' = −1/16'] }],
      respuesta: ['E = ', dF('−1/16')] },
    { nivel: 2, titulo: 'Con el 8 delante', enunciado: 'Simplifica E = 8 sen x · cos x · cos 2x · cos 4x.',
      datos: [D6.dbl],
      solucion: [{ texto: 'El 8 es 2 · 2 · 2: alcanza un 2 para cada vez que un seno se junta con su coseno.', ecuacion: ['E = 4 sen 2x · cos 2x · cos 4x = 2 sen 4x · cos 4x'] },
        { texto: 'Con el último 2 se arma el último ángulo doble:', ecuacion: ['E = sen 8x'] }],
      respuesta: ['E = ', dF('sen 8x')] },
    { nivel: 3, titulo: 'Senos de complementarios', enunciado: 'Calcula E = sen 18° · sen 54°.',
      alternativas: ['1/4', '1/2', '−1/4', '1/8'],
      datos: [DN.cof, D6[2], D6.red],
      solucion: [{ texto: 'Cada seno es el coseno de su complemento, y los ángulos que quedan sí se doblan: 36° y 72°.', ecuacion: ['E = cos 72° · cos 36°'] },
        { texto: 'Con primer ángulo 36° y 2 factores, y como sen 144° es igual a sen 36°:', ecuacion: ['E = ', { frac: ['sen 144°', '4 sen 36°'] }, ' = 1/4'] },
        { texto: [neg('B'), ' pone un solo 2 abajo. ', neg('C'), ' toma sen 144° como el opuesto de sen 36°. ', neg('D'), ' cuenta un factor de más.'] }],
      respuesta: [neg('A'), ': ', 'E = ', dF('1/4')] },
    { nivel: 3, titulo: 'En radianes', enunciado: 'Calcula E = cos π/7 · cos 2π/7 · cos 4π/7.',
      alternativas: ['1/8', '−1/8', '−1/6', '−1'],
      datos: [D6[3], 'π rad = 180°.', 'sen(π + x) = −sen x.'],
      solucion: [{ texto: 'El primer ángulo es π/7 y hay 3 factores. El último doble es 8π/7:', ecuacion: ['E = ', { frac: ['sen 8π/7', '8 sen π/7'] }] },
        { texto: 'Como 8π/7 es π más π/7, su seno es el opuesto del seno de π/7:', ecuacion: ['E = ', { frac: ['−sen π/7', '8 sen π/7'] }, ' = −1/8'] },
        { texto: [neg('A'), ' pierde el signo de sen 8π/7. ', neg('C'), ' pone abajo 2 · 3 en vez de 2 · 2 · 2. ', neg('D'), ' suma los tres ángulos y responde cos π.'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('−1/8')] },
    { nivel: 3, titulo: 'Cuatro senos', enunciado: 'Calcula E = sen 6° · sen 42° · sen 66° · sen 78°.',
      alternativas: ['−1/16', '1/8', '1/16', '1/32'],
      datos: [DN.cof, D6[4], D6.red, 'cos(180° − x) = −cos x.'],
      solucion: [{ texto: 'Cada seno es el coseno de su complemento: 84°, 48°, 24° y 12°. Los tres últimos se doblan, y el que sigue sería 96°, cuyo coseno es el opuesto de cos 84°.', ecuacion: ['E = −cos 12° · cos 24° · cos 48° · cos 96°'] },
        { texto: 'Con primer ángulo 12° y 4 factores, y como sen 192° es el opuesto de sen 12°:', ecuacion: ['E = −', { frac: ['sen 192°', '16 sen 12°'] }, ' = 1/16'] },
        { texto: [neg('A'), ' olvida el menos de cambiar cos 84° por cos 96°. ', neg('B'), ' cuenta solo tres factores. ', neg('D'), ' cuenta un factor de más.'] }],
      respuesta: [neg('C'), ': ', 'E = ', dF('1/16')] },
    { nivel: 3, titulo: 'Con el seno al final', enunciado: 'Simplifica E = cos 5° · cos 10° · cos 20° · cos 40° · sen 5°.',
      alternativas: ['sen 80° / 8', 'sen 40° / 8', 'sen 80° / 32', 'sen 80° / 16'],
      datos: [D6.dbl],
      solucion: [{ texto: 'El seno de ayuda ya está, al final. Se junta con el coseno de 5°, y queda un 2 abajo:', ecuacion: ['E = ', { frac: ['sen 10° cos 10° cos 20° cos 40°', '2'] }] },
        { texto: 'Después, con cada coseno que sigue: otro 2 abajo cada vez. Son 4 veces, y 4 doses abajo.', ecuacion: ['E = ', { frac: ['sen 20° cos 20° cos 40°', '4'] }, SEP, 'E = ', { frac: ['sen 40° cos 40°', '8'] }, SEP, 'E = ', { frac: ['sen 80°', '16'] }] },
        { texto: [neg('A'), ' cuenta tres doses en vez de cuatro. ', neg('B'), ' no junta el último coseno con el seno. ', neg('C'), ' cuenta un 2 de más.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('sen 80° / 16')] },
    { nivel: 3, titulo: 'El último factor, disfrazado', enunciado: 'Calcula E = cos 24° · cos 48° · cos 96° · cos 168°.',
      alternativas: ['−1/16', '1/8', '−1/8', '1/32', '1/16'],
      datos: [D6[4], 'cos(360° − x) = cos x.', D6.vuelta],
      solucion: [{ texto: 'Los tres primeros ángulos se doblan; el siguiente doble sería 192°. El coseno de 168° es igual al de 192°, porque juntos completan la vuelta.', ecuacion: ['E = cos 24° · cos 48° · cos 96° · cos 192°'] },
        { texto: 'Con primer ángulo 24° y 4 factores, el último doble es 384°, una vuelta más 24°:', ecuacion: ['E = ', { frac: ['sen 384°', '16 sen 24°'] }, ' = ', { frac: ['sen 24°', '16 sen 24°'] }, ' = 1/16'] },
        { texto: [neg('A'), ' toma sen 384° como el opuesto de sen 24°. ', neg('B'), ' cuenta tres factores. ', neg('C'), ' junta los dos errores. ', neg('D'), ' cuenta un factor de más.'] }],
      respuesta: [neg('E'), ': ', dF('1/16')] },
  ];
  const MUNDO6 = {
    hecho: 'Un producto sin fin que da π',
    parrafos: [
      'Durante siglos, el número π se calculó con polígonos de muchísimos lados, y cada cifra nueva costaba un trabajo enorme. En 1593, el francés François Viète encontró otra cosa: escribió π con un producto que no termina nunca. Según los historiadores de la Universidad de St Andrews, es la forma infinita de escribir π más antigua que se conoce.',
      ['Su fórmula sale de la regla de esta idea: si se parte de 45° y se va sacando la mitad, queda un producto de cosenos cuyos ángulos, leídos desde el más chico, se doblan:',
        { linea: [{ frac: ['2', 'π'] }, ' = cos 45° · cos 22,5° · cos 11,25° ⋯'] },
        'Cada factor nuevo acerca el producto a su valor, y el seno de ayuda los va juntando de a uno, igual que en la rueda.'],
    ],
    pregunta: {
      texto: 'Con solo los tres primeros factores, cos 45° · cos 22,5° · cos 11,25°, ¿qué da la regla?',
      opciones: [
        { id: 'c', texto: '1 / (8 sen 11,25°)', correcta: true },
        { id: 'primero', texto: '1 / (8 sen 45°)', error: 'PROD-ULTIMO', siFuera: 'El 8 está bien, porque son tres factores. Pero el seno de ayuda es el del ángulo más chico, 11,25°: ese es el que se dobla hasta llegar a 90°.' },
        { id: 'pot', texto: '1 / (6 sen 11,25°)', error: 'PROD-POTENCIA', siFuera: 'El seno de abajo está bien. Pero cada factor deja un 2 que se multiplica con los demás: tres doses multiplicados dan 8, no 6.' },
        { id: 'sindos', texto: '1 / sen 11,25°', error: 'PROD-SIN-DOS', siFuera: 'Arriba sí queda sen 90°, que vale 1, y abajo el seno de 11,25°. Faltan los doses: uno por cada vez que se usa el ángulo doble.' },
      ],
      porque: 'El ángulo más chico es 11,25°, y al doblarlo tres veces se llega a 90°, cuyo seno vale 1. Abajo quedan tres doses multiplicados, que dan 8, por el seno de 11,25°.',
    },
    fuente: 'J. J. O’Connor y E. F. Robertson, «François Viète», MacTutor, University of St Andrews.',
  };
  // ---------- «Así se resuelve» de la idea 6: el valor exacto de un producto que se dobla ----------
  const quebrado = (s, d) => `${s < 0 ? '−' : ''}1/${d}`;
  function resuelve6(x, n) {
    const gs = dobles(x, n), d = 2 ** n, ult = d * x, sg = Math.round(S(ult) / S(x)), v = prodCos(x, n), ok = quebrado(sg, d);
    return {
      enunciado: [`Calcula E = ${cadenaTxt(gs)}.`],
      datos: [D6[n], D6.red, ...(ult > 360 ? [D6.vuelta] : [])],
      dibujo: fig(focos(x, n, { grados: true, alt: `Rueda de la fortuna con focos en ${gs.join('°, ')}°: cada uno al doble del ángulo del anterior` })),
      pasos: [
        { tipo: 'pide', texto: [`Piden el valor exacto de un producto de ${n} cosenos. Ninguno de sus ángulos es notable.`] },
        { tipo: 'datos', texto: [`Cada ángulo es el doble del anterior. El primero es ${x}° y hay ${n} factores, así que el último doble es ${d} por ${x}°:`], ecuacion: [`${d} · ${x}° = ${ult}°`] },
        { tipo: 'regla', texto: ['Con un seno de ayuda, el del primer ángulo, cada coseno arma un ángulo doble y deja un 2 abajo.'], ecuacion: ['E = ', { frac: [`sen ${ult}°`, `${d} sen ${x}°`] }] },
        { tipo: 'cuentas', texto: [`El seno de ${ult}° es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${x}°, así que arriba y abajo se cancelan:`], ecuacion: ['E = ', { frac: [`${sg < 0 ? '−' : ''}sen ${x}°`, `${d} sen ${x}°`] }, ` = ${ok}`] },
        { tipo: 'sentido', texto: [`Con calculadora, el producto da ${fx(v, 4)}, lo mismo que ${ok}. ${sg < 0 ? 'Es negativo porque un número impar de sus cosenos lo es.' : 'Es positivo, como el producto de sus cosenos.'}`] },
      ],
      respuesta: ['E = ', dF(ok)],
    };
  }
  const RES6 = [[72, 2], [80, 3], [24, 4]];
  // ---------- «Ahora tú» de la idea 6 ----------
  // A (nivel 1): la forma reducida. Errores: PROD-SUMA, PROD-POTENCIA, PROD-ULTIMO, PROD-SIN-AYUDA.
  function casoForma6(rr) {
    const k = rr.uno([1, 2, 3, 5]), n = rr.uno([2, 3]), d = 2 ** n, ks = dobles(k, n);
    const E = ks.map(q => `cos ${nx(q)}`).join(' · '), ok = `sen ${nx(d * k)} / (${d} sen ${nx(k)})`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [D6.dbl],
      opciones: opcionesTR(ok, [
        ['suma', `cos ${nx((d - 1) * k)}`, 'PROD-SUMA', `Sumaste los ángulos: ${ks.map(nx).join(' + ')} = ${nx((d - 1) * k)}. Un producto de cosenos no es el coseno de la suma de sus ángulos.`],
        ['pot', n === 2 ? null : `sen ${nx(d * k)} / (${2 * n} sen ${nx(k)})`, 'PROD-POTENCIA', `Los senos están bien. Pero los doses de abajo se multiplican: con ${n} factores quedan ${d}, no ${2 * n}.`],
        ['ultimo', `sen ${nx(d * k / 2)} / (${d} sen ${nx(k)})`, 'PROD-ULTIMO', `Lo de abajo está bien. Pero arriba va el doble del último ángulo: el seno de ${nx(d * k)}.`],
        ['sinayuda', `sen ${nx(d * k)} / ${d}`, 'PROD-SIN-AYUDA', `El seno de arriba y el ${d} están bien. Falta dividir entre el seno de ayuda, sen ${nx(k)}, que se puso para empezar.`],
        ['unomas', `sen ${nx(d * k)} / (${2 * d} sen ${nx(k)})`, 'PROD-POTENCIA', `Los senos están bien. Pero hay un 2 por cada factor: con ${n} factores quedan ${d}, no ${2 * d}.`],
      ]),
      solucion: { texto: `Cada ángulo es el doble del anterior, y hay ${n} factores: el último doble es ${nx(d * k)}, y abajo quedan ${n} doses multiplicados.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  // B (nivel 2): el valor exacto, en grados. Errores: PROD-SIGNO, PROD-POTENCIA.
  const CADENAS = [[108, 2], [144, 2], [36, 4], [60, 3], [72, 2], [80, 3], [36, 2], [40, 3], [12, 4], [24, 4]];
  function opcionesValor6(sg, n, ult, x) {
    const d = 2 ** n;
    return [
      ['signo', quebrado(-sg, d), 'PROD-SIGNO', `El ${d} está bien. Revisa el signo: el seno del último doble, ${ult}, es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${x}.`],
      ['menos', quebrado(sg, d / 2), 'PROD-POTENCIA', `El signo está bien. Pero hay un 2 por cada factor: con ${n} factores, abajo quedan ${d}.`],
      ['mas', quebrado(sg, 2 * d), 'PROD-POTENCIA', `El signo está bien. Pero son ${n} factores, no ${n + 1}: abajo quedan ${d}.`],
      ['lineal', n === 2 ? null : quebrado(sg, 2 * n), 'PROD-POTENCIA', `El signo está bien. Pero los doses de abajo se multiplican: con ${n} factores quedan ${d}, no ${2 * n}.`],
    ];
  }
  function casoValor6(rr) {
    const [x, n] = rr.uno(CADENAS), gs = dobles(x, n), d = 2 ** n, ult = d * x, sg = Math.round(S(ult) / S(x)), ok = quebrado(sg, d);
    return {
      pregunta: [`¿Cuánto vale ${cadenaTxt(gs)}?`], datos: [D6[n], D6.red, ...(ult > 360 ? [D6.vuelta] : [])],
      opciones: opcionesTR(ok, opcionesValor6(sg, n, `${ult}°`, `${x}°`)),
      solucion: { texto: `El primer ángulo es ${x}° y hay ${n} factores. El seno del último doble, ${ult}°, es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${x}°.`, ecuacion: [{ frac: [`sen ${ult}°`, `${d} sen ${x}°`] }, ' = ', dF(ok)] },
    };
  }
  // C (nivel 3): en radianes, o con el seno de ayuda ya puesto. Errores: PROD-SIGNO, PROD-POTENCIA, PROD-ULTIMO, PROD-SIN-DOS.
  const piTxt = (p, q) => { const m = mcd(p, q), a = p / m, b = q / m; return `${a === 1 ? '' : a}π${b === 1 ? '' : '/' + b}`; };
  const RADIANES = [[2, 7, 3], [1, 5, 2], [2, 5, 2], [1, 15, 4], [1, 17, 4], [2, 9, 3], [1, 7, 3], [2, 17, 4]];
  function casoExamen6(rr) {
    if (rr.uno([true, false])) {
      const [p, q, n] = rr.uno(RADIANES), d = 2 ** n, x = 180 * p / q, sg = Math.round(S(d * x) / S(x)), ok = quebrado(sg, d);
      const E = dobles(p, n).map(k => `cos ${piTxt(k, q)}`).join(' · ');
      return {
        pregunta: [`¿Cuánto vale ${E}?`], datos: [D6[n], 'π rad = 180°.', 'sen(π − x) = sen x; sen(π + x) = −sen x; sen(2π + x) = sen x; sen(2π − x) = −sen x.'],
        opciones: opcionesTR(ok, opcionesValor6(sg, n, piTxt(d * p, q), piTxt(p, q))),
        solucion: { texto: `El primer ángulo es ${piTxt(p, q)} y hay ${n} factores. El seno del último doble, ${piTxt(d * p, q)}, es ${sg > 0 ? 'igual al' : 'el opuesto del'} seno de ${piTxt(p, q)}.`, ecuacion: [{ frac: [`sen ${piTxt(d * p, q)}`, `${d} sen ${piTxt(p, q)}`] }, ' = ', dF(ok)] },
      };
    }
    const x = rr.uno([5, 10, 15, 25, 35]), n = rr.uno([2, 3, 4]), d = 2 ** n, c = rr.uno([1, d, d / 2]), ult = d * x;
    const forma = (g, q) => (q === 1 ? `sen ${g}°` : `sen ${g}° / ${q}`), ok = forma(ult, d / c);
    // Un distractor que vale lo mismo que la correcta u otro anterior (sen 120° = sen 60°) no entra.
    const usados = [S(ult) / (d / c)], nv = (g, q) => { const v = S(g) / q; if (usados.some(u => Math.abs(u - v) < 0.02 * Math.max(Math.abs(u), Math.abs(v)))) return null; usados.push(v); return forma(g, q); };
    const E = `${c === 1 ? '' : c + ' '}sen ${x}° · ${cadenaTxt(dobles(x, n))}`;
    return {
      pregunta: [`Simplifica E = ${E}.`], datos: [D6.dbl],
      opciones: opcionesTR(ok, [
        ['ultimo', nv(ult / 2, d / c), 'PROD-ULTIMO', `El número de abajo está bien. Pero el último coseno también se junta con el seno: arriba queda el seno de ${ult}°.`],
        ['demas', nv(2 * ult, d / c), 'PROD-ULTIMO', `El número de abajo está bien. Pero el ángulo se dobla una vez por cada coseno: son ${n}, y se llega a ${ult}°.`],
        ['sindos', c === d ? nv(ult, d) : nv(ult, 1), 'PROD-SIN-DOS', c === d
          ? `El seno está bien. Pero el ${c} de adelante se usa entero: da un 2 para cada ángulo doble, y no queda nada abajo.`
          : `El seno está bien. Falta contar los doses: cada ángulo doble deja un 2 abajo${c === 1 ? '' : `, y el ${c} de adelante solo quita ${n - 1}`}.`],
        ['pot', 2 * n / c === d / c || !Number.isInteger(2 * n / c) ? null : nv(ult, 2 * n / c), 'PROD-POTENCIA', `El seno está bien. Pero los doses se multiplican: con ${n} cosenos son ${d}, no ${2 * n}${c === 1 ? '' : `; con el ${c} de adelante, abajo quedan ${d / c}, no ${2 * n / c}`}.`],
        ['unomas', nv(ult, 2 * d / c), 'PROD-POTENCIA', `El seno está bien. Pero hay un 2 por cada coseno: con ${n} cosenos son ${d}, no ${2 * d}${c === 1 ? '' : `; con el ${c} de adelante, abajo quedan ${d / c}, no ${2 * d / c}`}.`],
        ['dos', d / c === 1 ? nv(ult / 2, 2) : nv(ult / 2, 1), 'PROD-ULTIMO', d / c === 1
          ? `Faltan dos cosas: el último coseno también se junta con el seno, y arriba queda el seno de ${ult}°; y el ${c} de adelante alcanza para todos los doses, así que abajo no queda nada.`
          : `Faltan dos cosas: el último coseno también se junta con el seno, y arriba queda el seno de ${ult}°; y los doses que no pone el número de adelante quedan abajo: ${d / c}.`],
      ]),
      solucion: { texto: `El seno de ${x}° ya está: se junta con cada coseno, ${n} veces, y llega a ${ult}°. Cada vez deja un 2 abajo${c === 1 ? '' : `, y el ${c} de adelante quita ${c === d ? 'todos' : 'todos menos uno'}`}.`, ecuacion: ['E = ', dF(ok)] },
    };
  }

  const X6 = [15, 25, 30, 35, 45];
  const productoria = {
    id: 'doblar-y-doblar',
    titulo: 'Productos que se doblan',
    pregunta: '¿Cómo se reduce un producto de cosenos con ángulos que se doblan?',
    temas: ['Productorias trigonométricas'],
    pieza: 'trig-pos',
    aprendizaje: 'Un producto de cosenos con ángulos que se doblan es el seno del último doble entre 2ⁿ por el seno del primero.',
    actividad: 'Prender focos en una rueda, cada uno al doble del ángulo del anterior.',
    lee: {
      tarjetas: [
        { titulo: 'Tres focos', texto: ['En el aro de la rueda de la fortuna, de radio 1, se prenden tres focos. El primero está en el ángulo ', X, '; el segundo, en el doble, 2x; y el tercero, en el doble del segundo, 4x. El avance de cada uno, a la derecha o a la izquierda del centro, es el coseno de su ángulo.'],
          pieza: 'trig-pos', dibujo: { datos: focos(25, 3), estado: {} } },
        { titulo: 'Una multiplicación larga', texto: 'Una productoria es un producto de varios factores que siguen una misma regla. Aquí se multiplican los avances de los focos, y el ángulo de cada factor es el doble del anterior:',
          ecuacion: ['cos ', X, ' · cos 2', X, ' · cos 4', X] },
        { titulo: 'El ángulo doble, de vuelta', texto: 'El seno del doble de un ángulo es el doble del seno por el coseno de ese ángulo. Leída al revés, esa igualdad junta un seno y un coseno del mismo ángulo en un solo seno, el del ángulo doble.',
          ecuacion: ['sen 2', X, ' = 2 sen ', X, ' cos ', X] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia x y la cantidad de focos. Compara el producto de los avances con el cociente que aparece a su lado, y fíjate en qué ángulos lleva arriba y abajo.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'En el aro de una rueda de radio 1 hay focos en x, 2x y 4x. Cambia x y cuántos focos se prenden.',
      mision: {
        texto: 'Haz que el producto de los avances valga 0.',
        logrado: val => Math.abs(prodCos(val.x, val.n)) < 1e-9,
        bien: 'Listo: el foco de 90° no avanza nada, y un factor cero anula el producto.',
      },
      voz: '¿Qué ángulo lleva el seno de arriba?',
      leyenda: [
        { s: X, t: 'el ángulo del primer foco' },
        { s: dI('avance'), t: 'el coseno del ángulo de cada foco' },
        { s: '2x, 4x', t: 'el doble y el doble del doble' },
      ],
      controles: [
        { id: 'x', etiqueta: 'ángulo x', opciones: X6.map(v => ({ valor: v, texto: `${v}°` })), inicio: 25 },
        { id: 'n', etiqueta: 'focos', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: val => ({ datos: focos(val.x, val.n), estado: {} }),
      lectura: val => lectura6(val.x, val.n),
      minimo: 3,
    },
    predice: {
      pregunta: 'En el juego, el producto de los avances de tres focos fue un cociente de dos senos. Con x = 20°, ¿cuánto vale cos 20° · cos 40° · cos 80°?',
      datos: ['Dos focos a la misma altura tienen el mismo seno.', 'El foco de 160° y el de 20° están a la misma altura.'],
      voz: 'Busca el último doble y mira su altura.',
      opciones: [
        { id: 'c', texto: '1/8', correcta: true },
        { id: 'suma', texto: 'cos 140°, unos −0,77', error: 'PROD-SUMA', siFuera: 'Sumaste los ángulos: 20° + 40° + 80° = 140°. Pero un producto de cosenos no es el coseno de la suma de sus ángulos, y aquí los tres factores son positivos.' },
        { id: 'pot', texto: '1/6', error: 'PROD-POTENCIA', siFuera: 'Bien que arriba y abajo quedan senos iguales, que se cancelan. Pero abajo hay un 2 por cada foco, y se multiplican: tres doses dan 8, no 6.' },
        { id: 'exacto', texto: 'No tiene un valor exacto: ningún ángulo es notable', error: 'PROD-EXACTO', siFuera: 'Cada coseno por separado no tiene un valor sencillo, es cierto. Pero el producto sí: en el cociente del juego, el seno de arriba y el de abajo valen lo mismo.' },
      ],
      dibujo: { datos: focos(20, 3, { grados: true, alt: 'La rueda de la fortuna con tres focos, en 20°, 40° y 80°, cada uno con su avance' }), estado: {} },
      revelar: { datos: focos(20, 3, { grados: true, puntos: [enAro(160, '160°', { abierto: true })], segmentos: [...altura(C(20), S(20), { grosor: 'contorno' }), ...altura(C(160), S(160), { grosor: 'contorno' })],
        alt: 'Los focos de 20°, 40° y 80°, y un punto hueco en 160°, el último doble: está a la misma altura que el foco de 20°' }), estado: {} },
      coincide: 'Coincide: sen 160° y sen 20° se cancelan, y queda 1 entre 8.',
      noCoincide: 'Revisemos: el último doble es 160°, a la misma altura que 20°. Los senos se cancelan y queda 1 entre 8.',
    },
    mira: {
      haz: ['Junta sen 20° y cos 20°', 'Repite con 40° y 80°', 'Compara 160° con 20°', 'Escribe la regla'],
      datos: focos(20, 3, { grados: true, puntos: [enAro(160, '160°', { abierto: true, desde: 3 })], segmentos: [...altura(C(20), S(20), { grosor: 'contorno', desde: 1 }), ...altura(C(160), S(160), { grosor: 'contorno', desde: 3 })],
        alt: 'Los focos de 20°, 40° y 80°, y un punto hueco en 160°, el último doble: está a la misma altura que el foco de 20°' }),
      voz: 'Un seno de ayuda, y el ángulo doble una y otra vez.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El producto no trae ningún seno. Se le pone uno de ayuda: se multiplica y se divide entre sen 20°, que no vale cero.', ecuacion: ['E = ', { frac: ['sen 20° cos 20° cos 40° cos 80°', 'sen 20°'] }] },
        { estado: { corte: 2 }, texto: 'El seno por el coseno de 20° es la mitad del seno de 40°. Aparece un 2 abajo.', ecuacion: ['E = ', { frac: ['sen 40° cos 40° cos 80°', '2 sen 20°'] }] },
        { estado: { corte: 3 }, texto: 'Lo mismo con 40° y con 80°. Cada foco deja un 2 abajo y dobla el ángulo del seno de arriba.', ecuacion: ['E = ', { frac: ['sen 80° cos 80°', '4 sen 20°'] }, ' = ', { frac: ['sen 160°', '8 sen 20°'] }] },
        { estado: { corte: 4 }, texto: 'El punto de 160° y el foco de 20° están a la misma altura: sus senos son iguales y se cancelan.', ecuacion: ['E = ', { frac: ['sen 20°', '8 sen 20°'] }, ' = 1/8'] },
        { estado: { corte: 5 }, texto: 'Con cualquier ángulo pasa igual: arriba queda el seno del último doble, y abajo, un 2 por cada factor, multiplicados.', ecuacion: ['cos ', X, ' · cos 2', X, ' · cos 4', X, ' = ', { frac: [['sen 8', X], ['8 sen ', X]] }] },
      ],
    },
    regla: {
      texto: 'Un producto de cosenos donde cada ángulo dobla al anterior se reduce con un seno de ayuda: se multiplica y se divide entre el seno del primer ángulo, y se usa el ángulo doble una vez por factor. Con n factores, arriba queda el seno del último doble; abajo, 2 elevado a n por el seno del primero.',
      ecuacion: ['cos ', X, ' · cos 2', X, ' ⋯ cos ', { sup: ['2', 'n − 1'] }, X, SEP, '= ', { frac: [['sen ', { sup: ['2', 'n'] }, X], [{ sup: ['2', 'n'] }, ' sen ', X]] }],
      condicion: 'sen x no vale cero; si vale cero, el cociente sería cero entre cero, y el producto se calcula directamente, factor por factor.',
      voz: 'Un seno de ayuda y un 2 por cada factor.',
    },
    mundo: MUNDO6,
    resuelve: { generar: sem => resuelve6(...ciclo(RES6, sem)) },
    ahoraTu: {
      voz: 'Cuenta los factores y busca el último doble.',
      generar(sem) { return sinRepetir(ciclo([casoForma6, casoValor6, casoExamen6], sem), sem, productoria); },
    },
  };

  // ---------- Glosario (de 2 a 4 términos por idea, con simple y tres ejemplos) ----------
  const LETRAS = {
    α: 'el primer ángulo de una suma, una resta o un producto, o el primero de una lista',
    β: 'el segundo ángulo de una suma, una resta o un producto',
    u: 'el último ángulo de una lista con paso constante',
    x: 'el ángulo de una expresión con una sola letra',
    P: 'la canastilla o el reflector que está en el ángulo α', Q: 'la canastilla o el reflector que está en el ángulo β',
    M: 'el punto medio entre P y Q', O: 'el centro de la rueda',
    n: 'cuántos términos tiene una suma o cuántos factores tiene un producto', r: 'el paso constante: lo que avanza el ángulo de un término al siguiente',
    E: 'la expresión que se calcula o se simplifica', a: 'un número cualquiera', b: 'otro número cualquiera',
  };
  const GLOSARIO = [
    { termino: 'semidiferencia', formas: ['semidiferencia', 'semidiferencias'],
      def: 'La mitad de la resta de dos ángulos, en el orden en que están escritos: (α − β)/2.',
      simple: 'Lo que cada ángulo se aparta del ángulo del medio.',
      ejemplos: ['La de 70° y 30° es (70° − 30°)/2 = 20°.', 'La de 5x y 3x es x.', 'La de 30° y 70° es −20°: el orden cuenta.'],
      ver: ['semisuma'] },
    { termino: 'suma a producto', formas: ['suma a producto', 'sumas a producto'],
      def: 'Cambiar una suma de dos senos o de dos cosenos por un producto de dos razones.',
      simple: 'Pasar de un más a un por.',
      ejemplos: ['sen 70° + sen 30° = 2 sen 50° cos 20°.', 'cos 80° + cos 20° = 2 cos 50° cos 30°.', 'sen 5x + sen 3x = 2 sen 4x cos x.'],
      ver: ['semidiferencia', 'transformar'] },
    { termino: 'transformar', formas: ['transformar', 'transforma', 'transforman', 'transformación', 'transformaciones'],
      def: 'Escribir una expresión de otra forma que vale lo mismo en todos los ángulos donde existe.',
      simple: 'Cambiarle la forma sin cambiarle el valor.',
      ejemplos: ['Una suma de senos se transforma en un producto.', 'cos 80° + cos 40° se transforma en cos 20°.', 'Un producto también se transforma en suma.'],
      ver: ['suma a producto'] },
    { termino: 'cuerda', formas: ['cuerda', 'cuerdas'],
      def: 'Segmento recto que une dos puntos de una circunferencia.',
      simple: 'La línea recta entre dos puntos del aro.',
      ejemplos: ['La línea que une los reflectores P y Q es una cuerda.', 'El diámetro es la cuerda más larga.', 'En una rueda de radio 1, la cuerda entre 120° y 80° mide 2 sen 20°.'],
      ver: ['semidiferencia'] },
    { termino: 'resta a producto', formas: ['resta a producto', 'restas a producto', 'resta de senos', 'resta de cosenos'],
      def: 'Cambiar una resta de dos senos o de dos cosenos por un producto de dos razones.',
      simple: 'Pasar de un menos a un por.',
      ejemplos: ['sen 70° − sen 30° = 2 cos 50° sen 20°.', 'cos 70° − cos 30° = −2 sen 50° sen 20°.', 'sen 7x − sen 3x = 2 cos 5x sen 2x.'],
      ver: ['suma a producto', 'cuerda'] },
    { termino: 'cero entre cero', formas: ['cero entre cero'],
      def: 'Lo que queda cuando el numerador y el denominador de un cociente valen cero: no es ningún número.',
      simple: 'Una división que no se puede hacer.',
      ejemplos: ['(sen 3x + sen x) / (cos 3x + cos x) en x = 90°.', '(sen 5x + sen x) / (cos 5x + cos x) en x = 45°.', 'Aparece donde se anula el factor que se quería cancelar.'],
      ver: ['ángulo excluido'] },
    { termino: 'ángulo excluido', formas: ['ángulo excluido', 'ángulos excluidos', 'excluido', 'excluidos'],
      def: 'Ángulo en el que una expresión no existe, porque ahí su denominador vale cero.',
      simple: 'Un ángulo que queda fuera porque abajo sale cero.',
      ejemplos: ['45° está excluido de (sen 5x + sen x) / (cos 5x + cos x).', 'Al simplificar, sigue excluido.', 'La forma simplificada, tan 3x, sí da un número ahí; el cociente original, no.'],
      ver: ['cero entre cero'] },
    { termino: 'producto a suma', formas: ['producto a suma', 'productos a suma'],
      def: 'Cambiar el doble de un producto de dos razones por una suma o una resta de dos razones.',
      simple: 'Pasar de un por a un más.',
      ejemplos: ['2 sen 50° cos 20° = sen 70° + sen 30°.', '2 cos 40° cos 10° = cos 50° + cos 30°.', '2 sen 40° sen 10° = cos 30° − cos 50°.'],
      ver: ['ángulo suma', 'ángulo diferencia', 'suma a producto'] },
    { termino: 'ángulo suma', formas: ['ángulo suma', 'ángulos suma'],
      def: 'El ángulo que resulta de sumar los dos ángulos de un producto: α + β.',
      simple: 'Los dos ángulos del producto, sumados.',
      ejemplos: ['En 2 sen 50° cos 20°, es 70°.', 'En 2 cos 5x cos x, es 6x.', 'En la rueda, es el ángulo del reflector P.'],
      ver: ['ángulo diferencia'] },
    { termino: 'ángulo diferencia', formas: ['ángulo diferencia', 'ángulos diferencia'],
      def: 'El ángulo que resulta de restar los dos ángulos de un producto, en su orden: α − β.',
      simple: 'Los dos ángulos del producto, restados.',
      ejemplos: ['En 2 sen 50° cos 20°, es 30°.', 'En 2 sen 10° cos 40°, es −30°.', 'En la rueda, es el ángulo del reflector Q.'],
      ver: ['ángulo suma'] },
    { termino: 'paso constante', formas: ['paso constante', 'pasos constantes'], simbolo: 'r',
      def: 'Lo que avanza el ángulo de un término al siguiente, cuando avanza siempre lo mismo.',
      simple: 'El salto fijo de un ángulo al que sigue.',
      ejemplos: ['En sen 10° + sen 30° + sen 50°, el paso es 20°.', 'Canastillas cada 45°: paso de 45°.', 'En sen x + sen 3x + sen 5x, el paso es 2x.'],
      ver: ['sumatoria'] },
    { termino: 'sumatoria', formas: ['sumatoria', 'sumatorias'],
      def: 'Suma de muchos términos que siguen una misma regla.',
      simple: 'Una suma larga que sigue un patrón.',
      ejemplos: ['sen 10° + sen 30° + … + sen 170° tiene 9 términos.', 'Las alturas de cinco canastillas seguidas.', 'cos 20° + cos 60° + cos 100° + cos 140°.'],
      ver: ['paso constante', 'ángulo medio'] },
    { termino: 'ángulo medio', formas: ['ángulo medio'],
      def: 'En una lista de ángulos con paso constante, la semisuma del primero y el último.',
      simple: 'El ángulo que queda en la mitad de la lista.',
      ejemplos: ['De 10° a 170°, es 90°.', 'De 40° a 80°, es 60°.', 'De 20° a 140°, es 80°.'],
      ver: ['sumatoria', 'semisuma'] },
    { termino: 'productoria', formas: ['productoria', 'productorias'],
      def: 'Producto de varios factores que siguen una misma regla.',
      simple: 'Una multiplicación larga que sigue un patrón.',
      ejemplos: ['cos x · cos 2x · cos 4x: cada ángulo dobla al anterior.', 'cos 36° · cos 72° vale 1/4.', 'Con cuatro factores, abajo queda 16.'],
      ver: ['seno de ayuda'] },
    { termino: 'seno de ayuda', formas: ['seno de ayuda'],
      def: 'El seno del primer ángulo, que se multiplica y se divide para poder usar el ángulo doble.',
      simple: 'Un seno que se pone y se quita para destrabar.',
      ejemplos: ['En cos 36° · cos 72°, es sen 36°.', 'En cos x · cos 2x, es sen x.', 'No puede valer cero, porque se divide entre él.'],
      ver: ['productoria', 'ángulo doble'] },
  ];

  // ---------- Laboratorio (tres mesas, sin preguntas; las mismas figuras de las ideas con rangos más amplios) ----------
  // «rombo-entero»: P y Q por toda la vuelta, con el punto medio M. «cadena-larga»: hasta 12 canastillas con cualquier paso,
  // para llenar la rueda. «muchos-dobles»: hasta cinco focos y cualquier x. (Los id son los de la versión anterior.)
  const mismo = (g, v) => Object.keys(v).every(k => g[k] === v[k]);
  const cero = v => (Math.abs(v) < 5e-10 ? 0 : v);
  const sumaAlt = v => S(v.a) + S(v.b), sumaAv = v => C(v.a) + C(v.b);
  const MAX_ALT = (() => { let m = -Infinity; for (let a = 0; a < 360; a += 5) for (let b = 0; b < 360; b += 5) if (a !== b) m = Math.max(m, S(a) + S(b)); return m; })();
  const libre1 = val => dosCan(val.a, val.b, { arcos: false });
  const libre2 = val => lista(val.a, val.r, val.n, { arcos: false });
  const sumasLista = v => [sumaDe('sen', v.a, v.r, v.n), sumaDe('cos', v.a, v.r, v.n)];
  const MAX_PROD5 = (() => { let m = -Infinity; for (let x = 5; x <= 175; x += 5) m = Math.max(m, prodCos(x, 5)); return m; })();
  const LAB = [
    {
      id: 'rombo-entero', titulo: 'Dos canastillas en toda la vuelta', pieza: 'trig-pos',
      consigna: 'Mueve P y Q por toda la rueda y sigue a M. Abajo ves la suma de las alturas y la suma de los avances.',
      controles: [
        { id: 'a', etiqueta: 'ángulo α de P', color: 'c-h', min: 0, max: 355, paso: 5, inicio: 100, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'ángulo β de Q', color: 'c-h', min: 0, max: 355, paso: 5, inicio: 20, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: libre1(val), estado: {} }),
      lectura: val => [`alturas: ${igu(sumaAlt(val))} ${fx(sumaAlt(val))}`, SEP, `avances: ${igu(sumaAv(val))} ${fx(sumaAv(val))}`],
      arrastres: [manija('can-p', 'canastilla P', libre1, 'a'), manija('can-q', 'canastilla Q', libre1, 'b')],
      invitaciones: [
        { texto: 'Lleva M al centro de la rueda.', logrado: v => Math.hypot(...medio(v.a, v.b)) < 1e-9, bien: 'Canastillas opuestas: las dos sumas valen cero.' },
        { texto: 'Con P y Q separadas, logra la mayor suma de alturas.', logrado: v => v.a !== v.b && sumaAlt(v) > MAX_ALT - 1e-9, bien: 'Las dos cerca de lo más alto: M casi toca el aro.' },
        { texto: 'Haz que las alturas sumen 0 sin que los avances sumen 0.', logrado: v => Math.abs(sumaAlt(v)) < 1e-9 && Math.abs(sumaAv(v)) > 1e-9, bien: 'M quedó sobre la línea horizontal: una sube lo que la otra baja.' },
        { texto: 'Guarda dos casos con la misma semisuma y distinta suma de alturas.',
          logrado: (v, guardados) => guardados.some(g => mismo(g, v)) && guardados.some(g => g.a + g.b === v.a + v.b && Math.abs(sumaAlt(g) - sumaAlt(v)) > 1e-9),
          bien: 'La misma dirección para M; la separación decide qué tan adentro queda.' },
      ],
    },
    {
      id: 'cadena-larga', titulo: 'Hasta doce canastillas', pieza: 'trig-pos',
      consigna: 'Elige la primera canastilla, el paso y cuántas van ocupadas. Abajo ves la suma de alturas y la de avances.',
      controles: [
        { id: 'a', etiqueta: 'primera, α', color: 'c-h', min: 0, max: 350, paso: 10, inicio: 10, unidad: '°', decimales: 0 },
        { id: 'r', etiqueta: 'paso r', color: 'c-h', min: 10, max: 180, paso: 5, inicio: 45, unidad: '°', decimales: 0 },
        { id: 'n', etiqueta: 'cuántas, n', min: 1, max: 12, paso: 1, inicio: 5, decimales: 0 },
      ],
      dibujo: val => ({ datos: libre2(val), estado: {} }),
      lectura: val => { const [s, c] = sumasLista(val); return [`alturas: ${igu(s)} ${fx(s)}`, SEP, `avances: ${igu(c)} ${fx(c)}`]; },
      arrastres: [manija('primera', 'primera canastilla', libre2, 'a')],
      invitaciones: [
        { texto: 'Con tres canastillas o más, haz que las dos sumas valgan 0.', logrado: v => v.n >= 3 && sumasLista(v).every(t => Math.abs(t) < 1e-9), bien: 'El número de canastillas por el paso dio una vuelta entera: se anulan.' },
        { texto: 'Logra lo mismo con solo tres canastillas.', logrado: v => v.n === 3 && sumasLista(v).every(t => Math.abs(t) < 1e-9), bien: 'Tres canastillas cada 120°: un triángulo equilátero.' },
        { texto: 'Con cinco canastillas, haz que los avances sumen 0 y las alturas no.', logrado: v => v.n === 5 && Math.abs(sumasLista(v)[1]) < 1e-9 && Math.abs(sumasLista(v)[0]) > 1e-9, bien: 'El ángulo medio quedó en 90° o en 270°: su coseno vale cero.' },
        { texto: 'Guarda dos casos con el mismo paso, distinta cantidad y la misma suma de alturas.',
          logrado: (v, guardados) => guardados.some(g => mismo(g, v)) && guardados.some(g => g.r === v.r && g.a === v.a && g.n !== v.n && Math.abs(sumasLista(g)[0] - sumasLista(v)[0]) < 1e-9),
          bien: 'Las canastillas de más suman altura cero entre ellas.' },
      ],
    },
    {
      id: 'muchos-dobles', titulo: 'Hasta cinco focos', pieza: 'trig-pos',
      consigna: 'Hasta cinco focos, con x de 5° a 175°. Compara el producto de los avances con el cociente de senos.',
      controles: [
        { id: 'x', etiqueta: 'ángulo x', color: 'c-h', min: 5, max: 175, paso: 5, inicio: 40, unidad: '°', decimales: 0 },
        { id: 'n', etiqueta: 'focos', min: 1, max: 5, paso: 1, inicio: 4, decimales: 0 },
      ],
      dibujo: val => ({ datos: focos(val.x, val.n), estado: {} }),
      lectura: val => { const p = cero(prodCos(val.x, val.n)), d = 2 ** val.n; return [`producto ${igu3(p)} ${fx(p, 3)}`, SEP, `sen ${d * val.x}° ÷ (${d} sen ${val.x}°) ${igu3(p)} ${fx(p, 3)}`]; },
      arrastres: [manija('foco-x', 'primer foco', val => focos(val.x, val.n), 'x')],
      invitaciones: [
        { texto: 'Haz que el producto valga 0.', logrado: v => Math.abs(prodCos(v.x, v.n)) < 1e-9, bien: 'Un foco cayó justo arriba o abajo del centro: su avance es cero.' },
        { texto: 'Con n focos, haz que el producto valga 1 entre 2ⁿ.', logrado: v => Math.abs(prodCos(v.x, v.n) * 2 ** v.n - 1) < 1e-9, bien: 'El último doble quedó a la misma altura que el primer foco.' },
        { texto: 'Con cinco focos, busca el producto más grande.', logrado: v => v.n === 5 && prodCos(v.x, v.n) > MAX_PROD5 - 1e-9, bien: 'Con x chico, casi todos los cosenos están cerca de 1.' },
        { texto: 'Guarda x y 180° − x con los mismos focos y compara los productos.',
          logrado: (v, guardados) => guardados.some(g => mismo(g, v)) && Math.abs(prodCos(v.x, v.n)) > 1e-9 && guardados.some(g => g.n === v.n && g.x !== v.x && g.x + v.x === 180),
          bien: 'Productos opuestos: solo el primer coseno cambia de signo.' },
      ],
    },
  ];

  return {
    unidad: 'trigonometria.transformaciones-trigonometricas',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/contenido/escenas/trigonometria/transformaciones-trigonometricas.js'],
    glosario: GLOSARIO,
    laboratorio: LAB,
    historia: {
      texto: 'Antes de las calculadoras, multiplicar números largos era lento. Alrededor del observatorio de Tycho Brahe circuló la prostaféresis: cambiar un producto de cosenos por una suma de dos cosenos que se buscaban en tablas. Varios la usaron y se disputaron la prioridad, así que no tiene un solo inventor. La misma igualdad hoy reorganiza expresiones sin cambiar su valor.',
      pregunta: '¿Por qué sumar sería más fácil que multiplicar?',
      fuente: { titulo: 'Adam Mosley, «Tycho Brahe and Mathematical Techniques», Starry Messenger, University of Cambridge', url: 'https://www.sites.hps.cam.ac.uk/starry/tychomaths.html' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov).
    laboratorioIdeas: { 'rombo-entero': ['flechas-rombo', 'restas-producto'], 'cadena-larga': ['cadena-flechas'], 'muchos-dobles': ['doblar-y-doblar'] },
    ideas: [sumaProducto, restaProducto, cocientes, productoSuma, sumatoria, productoria],
  };
});
