/*
 * Teoría de «Suma y diferencia de ángulos» (trigonometria.arcos-compuestos), para 5.º de secundaria y preuniversitario.
 * Fuente del contenido: la propuesta docs/etapa15/propuesta-trigonometria.md (Etapa 15, 10 dic; Gerson delegó el criterio:
 * sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y rigurosa: una razón de una suma no es la suma
 * de las razones; cada fórmula sale de un dibujo.
 *
 * Cinco ideas: `seno-suma` (sen(α + β) = sen α cos β + cos α sen β: dos tramos de altura), `coseno-diferencia` (el coseno
 * de la suma lleva menos; restar es girar de regreso y cambia el signo del medio), `tangente-suma` (la tangente de la
 * suma y de la diferencia, con su denominador), `tres-angulos` (si A + B + C = 180°, la suma de las tangentes es su
 * producto; si suman 90°, los productos de a dos suman 1) y `una-sola-onda` (a sen x + b cos x = R sen(x + φ): va de −R a R).
 * Objeto de cada primera pantalla (piezas sin cambios; dibujos de prueba): la rueda de la fortuna con su canastilla P
 * (trig-pos, rueda) en las ideas 1 y 2, la lámpara frente a una pared a 1 m (trig-ct, pared), un banderín triangular y
 * un ropero que se para girando sobre su esquina (los dos con segmentos de trig-plano).
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, «colores por dirección»):
 *   - carmín (h): los ángulos: α, β, θ, A, B, C, x y φ, con su letra y su arco;
 *   - naranja (o): lo vertical: sen (la altura), tan (la altura de la mancha) y el aporte a sen x;
 *   - turquesa (i): lo horizontal: cos (el avance) y el aporte b cos x;
 *   - violeta (f): lo que se pide (la respuesta) y, en el ropero, la diagonal R;
 *   - tinta: el radio 1, la torre de alturas sueltas, a, b, E, ejes y objetos.
 *   Verde: no se usa. Lo comprueba arcos-compuestos.test.js.
 * Letras (propuesta §5, campo `letras`): α y β los dos giros; θ un ángulo que se pide; A, B y C tres ángulos con suma
 * conocida; x la inclinación; a y b los coeficientes; R la diagonal; φ el ángulo auxiliar; P la canastilla o la esquina;
 * Q el pie de la perpendicular; O el centro; T la mancha; E la expresión; d una distancia y h una altura.
 * Lo que no entra: ángulo doble, mitad y triple (sen 2x no se nombra), suma a producto, ecuaciones y gráficas.
 * Errores: TR16 (linealidad), TR11 y TR12 (docs/investigacion/trigonometria-ideas-erroneas.md, parciales); los COMP-* son
 * hipótesis (propuesta §9.7).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: las razones de una suma se arman con las razones de sus partes, y cada fórmula se ve en un objeto.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: calcula sen, cos y tan de una suma o una diferencia, reconoce la fórmula escrita al revés,
 *     resuelve tres ángulos con suma conocida y halla el mayor y el menor valor de a sen x + b cos x.
 *   Orden de atención: 1.º el objeto (rueda, lámpara, banderín, ropero) · 2.º los tramos con color · acción: girar.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué sen(α + β) no es sen α + sen β, y qué es entonces?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/mudanza3d.js'), require('../../../nucleo/kit/piezas/trig-plano.js'), require('../../../nucleo/kit/piezas/trig-pos.js'), require('../../../nucleo/kit/piezas/trig-ct.js'), require('../../../nucleo/kit/piezas/trig-vista.js'), require('../../../nucleo/kit/piezas/trig-mudanza-3d.js'))
    : fabrica(root.Kit, root.Mudanza3D, root.Kit.piezas['trig-plano'], root.Kit.piezas['trig-pos'], root.Kit.piezas['trig-ct'], root.Kit.piezas['trig-vista']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, ESPACIO) {
  'use strict';

  // ======================= Ayudas (Etapa 15) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180;
  const S = g => Math.sin(rad(g)), C = g => Math.cos(rad(g)), TG = g => Math.tan(rad(g));
  const fx = (v, d = 2) => Kit.formatear(v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const AL = dH('α'), BE = dH('β'), TH = dH('θ'), X = dH('x'), FI = dH('φ');
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Racionales exactos [p, q] y su texto: (−3, 5) → «−3/5»; (4, 2) → «2».
  const R = (p, q = 1) => { const m = mcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / m, s * q / m]; };
  const rS = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), rR = (a, b) => rS(a, [-b[0], b[1]]);
  const rM = (a, b) => R(a[0] * b[0], a[1] * b[1]), rD = (a, b) => R(a[0] * b[1], a[1] * b[0]);
  const rT = a => (a[0] === 0 ? '0' : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}${a[1] === 1 ? '' : '/' + a[1]}`);
  const rP = a => (a[0] < 0 ? `(${rT(a)})` : rT(a));   // entre paréntesis si es negativo
  const UNO = R(1);
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const SG = { 1: [1, 1], 2: [1, -1], 3: [-1, -1], 4: [-1, 1] };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  function azar(sem) {
    let q = (sem * 2654435761 + 1414141) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja).
  function opcionesAC(correcta, distractores) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    // Ningún distractor a menos del 2 % de la correcta (se mide en los textos simples: «−3/5», «12», «2,5 m»).
    const valor = t => { const m = /^(−?)(\d+(?:,\d+)?)(?:\/(\d+))?(?: m)?$/.exec(t); return m ? (m[1] ? -1 : 1) * Number(m[2].replace(',', '.')) / (m[3] ? Number(m[3]) : 1) : NaN; };
    const vc = valor(correcta);
    for (const d of distractores) {
      if (!d || d.texto === null || d.texto === undefined || vistos.has(d.texto)) continue;
      const vd = valor(d.texto);
      if (Number.isFinite(vc) && Number.isFinite(vd) && Math.abs(vd - vc) <= 0.02 * Math.abs(vc)) continue;
      vistos.add(d.texto);
      ops.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 5);
  }
  // Un caso de «Ahora tú» que no repite un ejemplo, la predicción ni «Así se resuelve» de su idea.
  const firma = x => Kit.plano(x).replace(/\s+/g, ' ').trim();
  function sinRepetir(caso, sem, idea, sal = 0) {
    const previos = new Set((idea.ejemplos || []).map(e => firma(e.enunciado)).concat([firma(idea.predice.pregunta)]));
    if (idea.resuelve) for (let s = 0; s < 12; s++) previos.add(firma(idea.resuelve.generar(s).enunciado));
    for (let i = 0; i < 300; i++) {
      const c = caso(azar(sem * 7 + 17 + sal + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(firma(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }
  const ciclo = (xs, sem) => xs[((sem % xs.length) + xs.length) % xs.length];

  // ---------- Datos que se repiten (una línea cada uno; herramientas, no el paso hecho) ----------
  const D = {
    senS: 'sen(α + β) = sen α cos β + cos α sen β.',
    senR: 'sen(α − β) = sen α cos β − cos α sen β.',
    cosS: 'cos(α + β) = cos α cos β − sen α sen β.',
    cosR: 'cos(α − β) = cos α cos β + sen α sen β.',
    tanS: 'tan(α + β) = (tan α + tan β) / (1 − tan α tan β).',
    tanR: 'tan(α − β) = (tan α − tan β) / (1 + tan α tan β).',
    pit: 'sen²x + cos²x = 1, para todo ángulo x.',
    signos: 'Cuadrante I: sen y cos positivos. II: solo sen positivo. III: ninguno. IV: solo cos positivo.',
    n3045: 'sen 30° = 1/2, cos 30° = √3/2, sen 45° = cos 45° = √2/2.',
    n3060: 'sen 30° = cos 60° = 1/2 y cos 30° = sen 60° = √3/2.',
    n4560: 'sen 45° = cos 45° = √2/2, sen 60° = √3/2 y cos 60° = 1/2.',
    todos: 'sen 30° = cos 60° = 1/2, cos 30° = sen 60° = √3/2 y sen 45° = cos 45° = √2/2.',
    tanN: 'tan 30° = √3/3, tan 45° = 1 y tan 60° = √3.',
    cateto: 'En un triángulo rectángulo, la tangente de un ángulo es su cateto opuesto entre su cateto adyacente.',
    tres180: 'Si A + B + C = 180°, tan A + tan B + tan C = tan A · tan B · tan C.',
    tres90: 'Si A + B + C = 90°, tan A tan B + tan B tan C + tan C tan A = 1.',
    aux: 'a sen x + b cos x = R sen(x + φ), con R = √(a² + b²).',
    rango: 'El seno de cualquier ángulo va de −1 a 1.',
  };

  // ---------- Figuras ----------
  const figP = datos => ({ pieza: 'trig-pos', datos, estado: {} });
  const figC = datos => ({ pieza: 'trig-ct', datos, estado: {} });
  const figT = datos => ({ pieza: 'trig-pos', datos, estado: {} });
  const ladoDe = g => (C(g) >= -1e-9 ? (S(g) >= -1e-9 ? 'ne' : 'se') : (S(g) >= -1e-9 ? 'no' : 'so'));
  const arco = (de, a, r, rotulo, extra = {}) => Object.assign({ de, a, r, espiral: 0, flecha: false, color: 'h', rotulo }, extra);
  // La rueda de la fortuna (trig-pos, rueda) de radio 1, sin los nombres de los ejes. A la derecha queda sitio para la
  // torre de las dos alturas sueltas (en tinta: no es una altura de la rueda).
  const VR = { x: [-1.3, 2.25], y: [-1.45, 1.7] }, VRc = { x: [-1.45, 1.45], y: [-1.45, 1.4] };
  const RUEDA = (extra = {}) => Object.assign({ ventana: VRc, nombres: ['', ''], objeto: { tipo: 'rueda', r: 1 } }, extra);

  // ---------- Ayudas de las ideas 1 y 2: razones de α y β con fracciones exactas ----------
  // La razón fn(α op β) desde las cuatro razones (racionales exactos).
  function compuesta(fn, op, sa, ca, sb, cb) {
    if (fn === 'sen') return (op === '+' ? rS : rR)(rM(sa, cb), rM(ca, sb));
    return (op === '+' ? rR : rS)(rM(ca, cb), rM(sa, sb));
  }
  const otroOp = op => (op === '+' ? '−' : '+');
  const NOM = { sen: 'seno', cos: 'coseno' };
  // La cuenta escrita de fn(α op β), en dos renglones: los productos y su suma.
  function cuentaAC(fn, op, sa, ca, sb, cb) {
    const [u1, v1, u2, v2] = fn === 'sen' ? [sa, cb, ca, sb] : [ca, cb, sa, sb], g = fn === 'sen' ? op : otroOp(op);
    const p1 = rM(u1, v1), p2 = rM(u2, v2), tot = compuesta(fn, op, sa, ca, sb, cb), den = p1[1] * p2[1] / mcd(p1[1], p2[1]);
    const n = q => `${q[0] * den / q[1] < 0 ? '(−' : ''}${Math.abs(q[0] * den / q[1])}/${den}${q[0] < 0 ? ')' : ''}`;
    return [`${fn}(α ${op} β) = ${rP(u1)} · ${rP(v1)} ${g} ${rP(u2)} · ${rP(v2)}`, SEP, `${fn}(α ${op} β) = ${n(p1)} ${g} ${n(p2)} = `, dF(rT(tot))];
  }
  const FORM = { 'sen+': D.senS, 'sen−': D.senR, 'cos+': D.cosS, 'cos−': D.cosR };
  // Dos ángulos de ternas distintas, cada uno en su cuadrante.
  function dosAngulos(rr, qa, qb) {
    const i = rr.ent(0, TRIPLES.length - 1); let j = rr.ent(0, TRIPLES.length - 2); if (j >= i) j++;
    const t1 = TRIPLES[i], t2 = TRIPLES[j], g1 = rr.ent(0, 1), g2 = rr.ent(0, 1);
    return { sa: R(SG[qa][0] * t1[g1], t1[2]), ca: R(SG[qa][1] * t1[1 - g1], t1[2]), sb: R(SG[qb][0] * t2[g2], t2[2]), cb: R(SG[qb][1] * t2[1 - g2], t2[2]), qa, qb };
  }
  // «Ahora tú», tipo «cuatro razones»: se dan las cuatro y se pide fn(α op β). Errores: TR16 (reparte), COMP-SIGNO, COMP-CRUCE.
  function casoCuatro(rr, pares) {
    const [fn, op] = rr.uno(pares), { sa, ca, sb, cb } = dosAngulos(rr, 1, 1), otra = fn === 'sen' ? 'cos' : 'sen';
    const ok = compuesta(fn, op, sa, ca, sb, cb), fa = fn === 'sen' ? sa : ca, fb = fn === 'sen' ? sb : cb, rep = (op === '+' ? rS : rR)(fa, fb);
    return {
      pregunta: [`Si sen α = ${rT(sa)}, cos α = ${rT(ca)}, sen β = ${rT(sb)} y cos β = ${rT(cb)}, ¿cuánto vale ${fn}(α ${op} β)?`],
      datos: [FORM[fn + op]],
      opciones: opcionesAC(rT(ok), [
        { id: 'reparte', texto: rT(rep), error: 'TR16', siFuera: `${op === '+' ? 'Sumaste' : 'Restaste'} los dos ${NOM[fn]}s: ${rT(fa)} ${op} ${rT(fb)} = ${rT(rep)}. El ${NOM[fn]} de una ${op === '+' ? 'suma' : 'resta'} no se reparte: lleva dos productos.` },
        { id: 'signo', texto: rT(compuesta(fn, otroOp(op), sa, ca, sb, cb)), error: 'COMP-SIGNO', siFuera: `Los dos productos están bien, pero el signo del medio es el otro: en el ${NOM[fn]} de una ${op === '+' ? 'suma' : 'resta'} va «${fn === 'sen' ? op : otroOp(op)}».` },
        { id: 'cruce', texto: rT(compuesta(otra, op, sa, ca, sb, cb)), error: 'COMP-CRUCE', siFuera: `Esa cuenta es la del ${NOM[otra]}. El ${NOM[fn]} ${fn === 'sen' ? 'cruza: cada seno va con el coseno del otro ángulo' : 'junta coseno con coseno y seno con seno'}.` },
        { id: 'cruce2', texto: rT(compuesta(otra, otroOp(op), sa, ca, sb, cb)), error: 'COMP-CRUCE', siFuera: `Esa cuenta es de la fórmula del ${NOM[otra]}. Para el ${NOM[fn]}, mira la fórmula en los datos.` },
      ]),
      solucion: { texto: fn === 'sen' ? 'Cada seno se multiplica por el coseno del otro ángulo.' : 'Coseno por coseno y seno por seno, con el signo del medio al revés que la operación.', ecuacion: cuentaAC(fn, op, sa, ca, sb, cb) },
    };
  }
  // «Ahora tú», tipo «cuadrantes» (examen): una razón de cada ángulo y su cuadrante. Errores: TR12 (signo), TR16, COMP-SIGNO, COMP-CRUCE.
  function casoCuadrante(rr, pares, cuadA, cuadB) {
    const [fn, op] = rr.uno(pares), A = dosAngulos(rr, rr.uno(cuadA), rr.uno(cuadB)), { sa, ca, sb, cb, qa, qb } = A;
    const daA = rr.uno(['sen', 'cos']), daB = rr.uno(['sen', 'cos']), otra = fn === 'sen' ? 'cos' : 'sen';
    const ok = compuesta(fn, op, sa, ca, sb, cb), m = q => R(-q[0], q[1]);
    const malA = daA === 'sen' ? compuesta(fn, op, sa, m(ca), sb, cb) : compuesta(fn, op, m(sa), ca, sb, cb);
    const malB = daB === 'sen' ? compuesta(fn, op, sa, ca, sb, m(cb)) : compuesta(fn, op, sa, ca, m(sb), cb);
    const faltaA = daA === 'sen' ? 'coseno' : 'seno', faltaB = daB === 'sen' ? 'coseno' : 'seno';
    const sig = v => (v[0] > 0 ? 'positivo' : 'negativo');
    return {
      pregunta: [`Si ${daA} α = ${rT(daA === 'sen' ? sa : ca)}, con α en el cuadrante ${ROM[qa]}, y ${daB} β = ${rT(daB === 'sen' ? sb : cb)}, con β en el cuadrante ${ROM[qb]}, ¿cuánto vale ${fn}(α ${op} β)?`],
      datos: [FORM[fn + op], D.pit, D.signos],
      opciones: opcionesAC(rT(ok), [
        { id: 'signoA', texto: rT(malA), error: 'TR12', siFuera: `La fórmula está bien usada, pero en el cuadrante ${ROM[qa]} el ${faltaA} de α es ${sig(daA === 'sen' ? ca : sa)}.` },
        { id: 'signoB', texto: rT(malB), error: 'TR12', siFuera: `La fórmula está bien usada, pero en el cuadrante ${ROM[qb]} el ${faltaB} de β es ${sig(daB === 'sen' ? cb : sb)}.` },
        { id: 'signo', texto: rT(compuesta(fn, otroOp(op), sa, ca, sb, cb)), error: 'COMP-SIGNO', siFuera: `Las razones que faltaban están bien. Pero el signo del medio es el otro: aquí va «${fn === 'sen' ? op : otroOp(op)}».` },
        { id: 'cruce', texto: rT(compuesta(otra, op, sa, ca, sb, cb)), error: 'COMP-CRUCE', siFuera: `Las razones que faltaban están bien, pero esa cuenta es la del ${NOM[otra]}.` },
      ]),
      solucion: { texto: `Por la pitagórica y el cuadrante, ${faltaA === 'seno' ? 'sen' : 'cos'} α = ${rT(daA === 'sen' ? ca : sa)} y ${faltaB === 'seno' ? 'sen' : 'cos'} β = ${rT(daB === 'sen' ? cb : sb)}.`, ecuacion: cuentaAC(fn, op, sa, ca, sb, cb) },
    };
  }
  // «Ahora tú», tipo «al revés»: reconocer la fórmula escrita con dos ángulos cuya suma y cuya resta son notables.
  const SENN = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1', 120: '√3/2', 135: '√2/2', 150: '1/2' };
  const COSN = { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0', 120: '−1/2', 135: '−√2/2', 150: '−√3/2' };
  const menos = t => (t === '0' ? '0' : t[0] === '−' ? t.slice(1) : '−' + t);
  const PARES_REV = [[75, 15], [45, 15], [75, 45], [105, 45], [105, 15], [50, 10], [70, 20], [80, 40], [55, 35], [65, 25], [100, 20], [95, 25], [110, 40]];
  function casoReves(rr, pares) {
    const [fn, op] = rr.uno(pares), [p, q] = rr.uno(PARES_REV.filter(([a, b]) => SENN[op === '+' ? a + b : a - b] !== undefined && (op === '+' ? a + b : a - b) <= 120));
    const tot = op === '+' ? p + q : p - q, otro = op === '+' ? p - q : p + q, T1 = fn === 'sen' ? SENN : COSN, T2 = fn === 'sen' ? COSN : SENN;
    const g = fn === 'sen' ? op : otroOp(op);
    const expr = fn === 'sen' ? `sen ${p}° cos ${q}° ${g} cos ${p}° sen ${q}°` : `cos ${p}° cos ${q}° ${g} sen ${p}° sen ${q}°`;
    const ok = T1[tot];
    return {
      pregunta: [`¿Cuánto vale ${expr}?`],
      datos: [FORM[fn + op], D.todos, 'sen 120° = sen 60° y cos 120° = −cos 60°.'],
      opciones: opcionesAC(ok, [
        { id: 'cruce', texto: T2[tot], error: 'COMP-CRUCE', siFuera: `El ángulo, ${tot}°, está bien. Pero esa forma es la del ${NOM[fn]}, no la del ${NOM[fn === 'sen' ? 'cos' : 'sen']}: mira qué se multiplica con qué.` },
        { id: 'signo', texto: T1[otro], error: 'COMP-SIGNO', siFuera: `Reconociste la fórmula del ${NOM[fn]}, pero con el signo «${g}» los ángulos se ${op === '+' ? 'suman' : 'restan'}: ${p}° ${op} ${q}° = ${tot}°.` },
        { id: 'menos', texto: menos(ok), error: 'TR12', siFuera: `El ángulo, ${tot}°, está bien, pero su ${NOM[fn]} tiene el otro signo.` },
        { id: 'pit', texto: '1', error: 'COMP-PARECIDO', siFuera: 'Lo que da 1 es sen²x + cos²x, con un solo ángulo. Aquí hay dos ángulos: es la fórmula de un arco compuesto.' },
      ]),
      solucion: { texto: `Es la fórmula del ${NOM[fn]} de una ${op === '+' ? 'suma' : 'resta'}, leída de derecha a izquierda.`, ecuacion: [`${fn}(${p}° ${op} ${q}°) = ${fn} ${tot}° = `, dF(ok)] },
    };
  }
  // «Así se resuelve» de las ideas 1 y 2: dos ángulos agudos, una razón de cada uno (lista propia de cada idea).
  function resuelveAgudos(fn, op, t1, g1, t2, g2, daA, daB) {
    const sa = R(t1[g1], t1[2]), ca = R(t1[1 - g1], t1[2]), sb = R(t2[g2], t2[2]), cb = R(t2[1 - g2], t2[2]);
    const tot = compuesta(fn, op, sa, ca, sb, cb), cu = cuentaAC(fn, op, sa, ca, sb, cb);
    const fA = daA === 'sen' ? 'cos' : 'sen', fB = daB === 'sen' ? 'cos' : 'sen', vA = daA === 'sen' ? sa : ca, vB = daB === 'sen' ? sb : cb, wA = daA === 'sen' ? ca : sa, wB = daB === 'sen' ? cb : sb;
    const cuad = (f, v, w) => `${f}²x = 1 − ${v[0] * v[0]}/${v[1] * v[1]} = ${w[0] * w[0]}/${w[1] * w[1]}`;
    return {
      enunciado: ['Los ángulos ', AL, ' y ', BE, ` son agudos, ${daA} `, AL, ` = ${rT(vA)} y ${daB} `, BE, ` = ${rT(vB)}. ¿Cuánto vale ${fn}(`, AL, ` ${op} `, BE, ')?'],
      datos: [FORM[fn + op], D.pit, 'En un ángulo agudo, el seno y el coseno son positivos.'],
      pasos: [
        { tipo: 'pide', texto: [`Piden el ${NOM[fn]} de la ${op === '+' ? 'suma' : 'resta'} de dos ángulos, no la ${op === '+' ? 'suma' : 'resta'} de dos ${NOM[fn]}s.`] },
        { tipo: 'datos', texto: [`Hay una razón de cada ángulo. Faltan ${fA} α y ${fB} β; salen de la pitagórica, positivos porque los ángulos son agudos.`],
          ecuacion: [`${fA}²α = 1 − ${vA[0] * vA[0]}/${vA[1] * vA[1]} = ${wA[0] * wA[0]}/${wA[1] * wA[1]}`, SEP, `${fA} α = ${rT(wA)}`, SEP, `${fB}²β = 1 − ${vB[0] * vB[0]}/${vB[1] * vB[1]} = ${wB[0] * wB[0]}/${wB[1] * wB[1]}`, SEP, `${fB} β = ${rT(wB)}`] },
        { tipo: 'regla', texto: [fn === 'sen' ? 'Cada seno va con el coseno del otro ángulo:' : 'Coseno con coseno y seno con seno, con el signo del medio al revés que la operación:'], ecuacion: [FORM[fn + op].slice(0, -1)] },
        { tipo: 'cuentas', texto: ['Se reemplazan las cuatro razones y se suman las fracciones:'], ecuacion: cu },
        { tipo: 'sentido', texto: [`El resultado está entre −1 y 1, como todo ${NOM[fn]}.`] },
      ],
      respuesta: [`${fn}(`, AL, ` ${op} `, BE, ') = ', dF(rT(tot))],
    };
  }

  // ======================= Idea 1: el seno no se reparte =======================
  // Cambia: los dos giros, α (20° a 50°) y β (20° a 40°). · Permanece: el radio 1. · Progresa: la altura real de la
  // canastilla, siempre menor que la torre de las dos alturas sueltas. · Se reserva: los giros que pasan de 90° (la
  // predicción, 60° + 60°) y los dos tramos de la altura (Mira). · Debe verse: que la torre se pasa de la canastilla.
  function rueda1(a, b) {
    const s = a + b, sa = S(a), sb = S(b), xT = 1.55, tic = y => ({ de: [xT - 0.07, y], a: [xT + 0.07, y], grosor: 'contorno' });
    return RUEDA({ ventana: VR, objeto: { tipo: 'rueda', r: 1, cabina: s },
      arcos: [arco(0, a, 0.5, 'α'), arco(a, s, 0.78, 'β')],
      segmentos: [{ de: [0, 0], a: [C(a), S(a)], grosor: 'contorno', discontinua: true }, { de: [0, 0], a: [C(s), S(s)], grosor: 'contorno' },
        { de: [C(s), 0], a: [C(s), S(s)], color: 'o' },
        { de: [xT, 0], a: [xT, sa + sb], grosor: 'contorno' }, tic(0), tic(sa), tic(sa + sb)],
      rotulos: [{ x: xT + 0.12, y: sa / 2, texto: 'sen α', ancla: 'start' }, { x: xT + 0.12, y: sa + sb / 2, texto: 'sen β', ancla: 'start' }],
      puntos: [{ x: C(s), y: S(s), color: 'h', rotulo: 'P', lado: s >= 90 ? 'no' : 'ne' }],
      alt: `Rueda de la fortuna de radio 1: la canastilla P giró ${a}° y después ${b}°; su altura real (naranja) es ${fx(S(s))} y la torre de las dos alturas sueltas mide ${fx(sa + sb)}` });
  }
  const lectura1 = (a, b) => ['sen(', AL, ' + ', BE, `) ≈ ${fx(S(a + b))} < sen `, AL, ' + sen ', BE, ` ≈ ${fx(S(a) + S(b))}`];
  // La canastilla sola en un giro g, con su altura (para Lee, Predice y sus ejemplos).
  function ruedaSola(g, o = {}) {
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: g }, arcos: [arco(0, g, 0.3, o.arco === undefined ? `${g}°` : (o.arco || undefined))],
      segmentos: [{ de: [0, 0], a: [C(g), S(g)], grosor: 'contorno' }, { de: [C(g), 0], a: [C(g), S(g)], color: 'o' }].concat(o.segmentos || []),
      rotulos: (o.altura ? [{ x: C(g) + (C(g) >= 0 ? 0.08 : -0.08), y: S(g) / 2, texto: o.altura, color: 'o', ancla: C(g) >= 0 ? 'start' : 'end' }] : []).concat(o.rotulos || []),
      puntos: [{ x: C(g), y: S(g), color: 'h', rotulo: 'P', lado: ladoDe(g) }, { x: 0, y: 0, rotulo: 'O', lado: 'so' }].concat(o.puntos || []),
      alt: o.alt || `Rueda de la fortuna de radio 1 con la canastilla P girada ${g}°; su altura sobre el centro va en naranja` });
  }
  // Los dos tramos de la altura (Mira): Q es el pie de la perpendicular que baja de P al primer rayo. Se ve desde el
  // paso c0; t1 y t2 son los rótulos de los tramos.
  const VM = { x: [-0.85, 1.45], y: [-0.3, 1.25] };
  function tramos(a, b, c0, hasta, t1, t2, vert = true, ladoP) {
    const s = a + b, P = [C(s), S(s)], Q = [C(b) * C(a), C(b) * S(a)], h = hasta === undefined ? {} : { hasta };
    const e = (o, d) => Object.assign(o, { desde: c0 + d }, h);
    const col = vert ? 'o' : 'i';
    const pie = vert ? [Q[0], 0] : [0, Q[1]], esq = vert ? [P[0], Q[1]] : [Q[0], P[1]], pieP = vert ? [P[0], 0] : [0, P[1]];
    return {
      arcos: [e(arco(0, a, 0.2, 'α'), 0), e(arco(a, s, 0.34, 'β'), 0)],
      segmentos: [e({ de: [0, 0], a: [C(a), S(a)], grosor: 'contorno', discontinua: true }, 0), e({ de: [0, 0], a: P, grosor: 'contorno' }, 0),
        Object.assign({ de: pieP, a: P, color: col, desde: c0, hasta: c0 }),
        e({ de: [0, 0], a: Q, grosor: 'contorno' }, 1), e({ de: Q, a: P, grosor: 'contorno' }, 1),
        e({ de: pie, a: Q, color: col }, 2),
        e({ de: Q, a: esq, grosor: 'contorno', discontinua: true }, 3), e({ de: esq, a: P, color: col }, 3)],
      puntos: [e({ x: P[0], y: P[1], color: 'h', rotulo: 'P', lado: ladoP || (s > 90 ? 'no' : 'ne') }, 0), e({ x: Q[0], y: Q[1], rotulo: 'Q', lado: 'se' }, 1), e({ x: 0, y: 0, rotulo: 'O', lado: 'so' }, 0)],
      rotulos: [e(Object.assign({ texto: t1.texto }, t1.en), 2), e(Object.assign({ texto: t2.texto }, t2.en), 3)],
    };
  }
  function juntar(...ts) { const r = { arcos: [], segmentos: [], puntos: [], rotulos: [] }; for (const t of ts) for (const k of Object.keys(r)) r[k].push(...t[k]); return r; }
  const MIRA1 = (Object.assign({ ventana: VM, nombres: ['', ''],
    alt: 'La altura de la canastilla P a 75° se parte en dos tramos: la altura de Q, sen α cos β, y la subida de Q a P, cos α sen β. Al final, el caso de 60° y 60°, con dos tramos iguales' },
  juntar(tramos(45, 30, 1, 5, { texto: 'sen α cos β', en: { x: 0.66, y: 0.3, ancla: 'start' } }, { texto: 'cos α sen β', en: { x: 0.32, y: 1.07, ancla: 'start' } }, true, 'no'),
    tramos(60, 60, 6, undefined, { texto: '√3/4', en: { x: 0.31, y: 0.1, ancla: 'start' } }, { texto: '√3/4', en: { x: -0.56, y: 0.65, ancla: 'end' } }))));
  // tramos(60, 60, 6, …) nace en el paso 6: sus pasos 7, 8 y 9 no existen; se adelantan todos al 6.
  for (const k of ['arcos', 'segmentos', 'puntos', 'rotulos']) for (const x of MIRA1[k]) if (x.desde > 6) x.desde = 6;
  MIRA1.segmentos = MIRA1.segmentos.filter(x => !(x.desde === 6 && x.hasta === 6));

  // Ejemplos de la idea 1 (cuentas rehechas aparte en arcos-compuestos.test.js: cada respuesta con Math.sin y Math.cos en
  // ángulos que cumplen los datos; cada alternativa incorrecta desde su error).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Con las cuatro razones', enunciado: 'Si sen α = 3/5, cos α = 4/5, sen β = 5/13 y cos β = 12/13, ¿cuánto vale sen(α + β)?',
      datos: [D.senS],
      solucion: [{ texto: 'Cada seno se multiplica por el coseno del otro ángulo, y los productos se suman:', ecuacion: ['sen(α + β) = 3/5 · 12/13 + 4/5 · 5/13', SEP, 'sen(α + β) = 36/65 + 20/65 = 56/65'] }],
      respuesta: ['sen(', AL, ' + ', BE, ') = ', dF('56/65')] },
    { nivel: 1, titulo: 'Setenta y cinco grados', enunciado: 'Calcula sen 75°, escribiendo 75° como 45° + 30°.',
      datos: [D.senS, D.n3045, '√2 · √3 = √6.'],
      figura: figP(ruedaSola(75, { altura: '?' })),
      solucion: [{ texto: 'Con α = 45° y β = 30°:', ecuacion: ['sen 75° = sen 45° cos 30° + cos 45° sen 30°', SEP, 'sen 75° = √2/2 · √3/2 + √2/2 · 1/2 = (√6 + √2)/4'] }],
      respuesta: ['sen 75° = ', dF('(√6 + √2)/4')] },
    { nivel: 1, titulo: 'La fórmula, al revés', enunciado: '¿Cuánto vale sen 20° cos 10° + cos 20° sen 10°?',
      datos: [D.senS, D.todos],
      solucion: [{ texto: 'Es el lado derecho de la fórmula, con α = 20° y β = 10°. Se lee de derecha a izquierda:', ecuacion: ['sen 20° cos 10° + cos 20° sen 10° = sen(20° + 10°)', SEP, 'sen 30° = 1/2'] }],
      respuesta: [dF('1/2')] },
    { nivel: 1, titulo: '¿Se reparte el seno?', enunciado: 'Un compañero dice que sen(30° + 60°) = sen 30° + sen 60°. Compara los dos lados.',
      datos: ['sen 30° = 1/2, sen 60° = √3/2 ≈ 0,87 y sen 90° = 1.'],
      solucion: [{ texto: 'El lado izquierdo es sen 90°, que vale 1. El derecho suma dos alturas sueltas:', ecuacion: ['sen 30° + sen 60° ≈ 0,5 + 0,87 = 1,37'] },
        { texto: 'Un seno nunca pasa de 1: la suma de los senos no es el seno de la suma.' }],
      respuesta: [dF('No son iguales'), ': 1 y 1,37, aproximadamente'] },
    { nivel: 1, titulo: 'Con decimales', enunciado: 'Si sen α = 0,8, cos α = 0,6, sen β = 0,28 y cos β = 0,96, ¿cuánto vale sen(α + β)?',
      datos: [D.senS],
      solucion: [{ texto: 'Se reemplaza en la fórmula:', ecuacion: ['sen(α + β) = 0,8 · 0,96 + 0,6 · 0,28', SEP, 'sen(α + β) = 0,768 + 0,168 = 0,936'] }],
      respuesta: ['sen(', AL, ' + ', BE, ') = ', dF('0,936')] },
    { nivel: 2, titulo: 'Falta un coseno', enunciado: 'Los ángulos α y β son agudos, sen α = 4/5 y cos β = 12/13. ¿Cuánto vale sen(α + β)?',
      datos: [D.senS, D.pit, 'En un ángulo agudo, el seno y el coseno son positivos.'],
      solucion: [{ texto: 'Primero las dos razones que faltan, con la pitagórica:', ecuacion: ['cos²α = 1 − 16/25 = 9/25', SEP, 'cos α = 3/5', SEP, 'sen²β = 1 − 144/169 = 25/169', SEP, 'sen β = 5/13'] },
        { texto: 'Después, la fórmula:', ecuacion: ['sen(α + β) = 4/5 · 12/13 + 3/5 · 5/13', SEP, 'sen(α + β) = 48/65 + 15/65 = 63/65'] }],
      respuesta: ['sen(', AL, ' + ', BE, ') = ', dF('63/65')] },
    { nivel: 2, titulo: 'Ciento cinco grados', enunciado: 'Calcula sen 105°.',
      datos: [D.senS, D.n4560, '√3 · √2 = √6.'],
      solucion: [{ texto: '105° no es notable, pero es la suma de dos que sí lo son: 60° + 45°.' },
        { texto: 'Con α = 60° y β = 45°:', ecuacion: ['sen 105° = sen 60° cos 45° + cos 60° sen 45°', SEP, 'sen 105° = √3/2 · √2/2 + 1/2 · √2/2 = (√6 + √2)/4'] }],
      respuesta: ['sen 105° = ', dF('(√6 + √2)/4')] },
    { nivel: 2, titulo: 'Un ángulo del segundo cuadrante', enunciado: 'Si sen α = 3/5, con α en el cuadrante II, y sen β = 5/13 y cos β = 12/13, ¿cuánto vale sen(α + β)?',
      datos: [D.senS, D.pit, D.signos],
      solucion: [{ texto: 'El coseno de α sale de la pitagórica. En el cuadrante II es negativo:', ecuacion: ['cos²α = 1 − 9/25 = 16/25', SEP, 'cos α = −4/5'] },
        { texto: 'El signo entra a la fórmula con su paréntesis:', ecuacion: ['sen(α + β) = 3/5 · 12/13 + (−4/5) · 5/13', SEP, 'sen(α + β) = 36/65 − 20/65 = 16/65'] }],
      respuesta: ['sen(', AL, ' + ', BE, ') = ', dF('16/65')] },
    { nivel: 2, titulo: 'Al revés, sin ángulos notables', enunciado: '¿Cuánto vale sen 25° cos 35° + cos 25° sen 35°?',
      datos: [D.senS, 'sen 60° = √3/2.'],
      solucion: [{ texto: 'Ni 25° ni 35° son notables, pero la expresión es el lado derecho de la fórmula:', ecuacion: ['sen 25° cos 35° + cos 25° sen 35° = sen(25° + 35°)'] },
        { texto: 'El giro total sí es notable:', ecuacion: ['sen 60° = √3/2'] }],
      respuesta: [dF('√3/2')] },
    { nivel: 2, titulo: 'Rueda de 10 m de radio', enunciado: 'La canastilla de una rueda de 10 m de radio parte de la derecha del centro, gira α, con sen α = 0,6 y cos α = 0,8, y después gira 30° más. ¿A qué altura sobre el centro queda?',
      datos: [D.senS, 'sen 30° = 1/2 y cos 30° = √3/2 ≈ 0,87.', 'Altura sobre el centro = radio · seno del giro total.'],
      figura: figP(rueda1ej()),
      solucion: [{ texto: 'Primero el seno del giro total, con β = 30°:', ecuacion: ['sen(α + 30°) ≈ 0,6 · 0,87 + 0,8 · 0,5', SEP, 'sen(α + 30°) ≈ 0,52 + 0,4 = 0,92'] },
        { texto: 'Después se multiplica por el radio:', ecuacion: ['altura ≈ 10 · 0,92 = 9,2 m'] }],
      respuesta: ['Queda a unos ', dF('9,2 m'), ' sobre el centro'] },
    { nivel: 3, titulo: 'Dos cuadrantes', enunciado: 'Si sen α = 12/13, con α en el cuadrante II, y cos β = −3/5, con β en el cuadrante III, ¿cuánto vale sen(α + β)?',
      alternativas: ['−16/65', '−56/65', '16/65', '56/65'],
      datos: [D.senS, D.pit, D.signos],
      solucion: [{ texto: 'Las razones que faltan, con el signo de su cuadrante:', ecuacion: ['cos α = −5/13', SEP, 'sen β = −4/5'] },
        { texto: 'Se reemplaza:', ecuacion: ['sen(α + β) = 12/13 · (−3/5) + (−5/13) · (−4/5)', SEP, 'sen(α + β) = −36/65 + 20/65 = −16/65'] },
        { texto: [neg('B'), ' toma cos α positivo: −36/65 − 20/65. ', neg('C'), ' pone a β en el cuadrante I: 36/65 − 20/65. ', neg('D'), ' olvida todos los signos: 36/65 + 20/65.'] }],
      respuesta: [neg('A'), ': ', dF('−16/65')] },
    { nivel: 3, titulo: 'No depende de x', enunciado: 'Reduce E = sen(x + 20°) cos(70° − x) + cos(x + 20°) sen(70° − x).',
      alternativas: ['0', 'sen 20° + sen 70°', 'Depende de x', '1'],
      datos: [D.senS, 'sen 90° = 1 y cos 90° = 0.'],
      solucion: [{ texto: 'Es la fórmula al revés, con α = x + 20° y β = 70° − x. Al sumar los ángulos, x se va:', ecuacion: ['E = sen(x + 20° + 70° − x) = sen 90° = 1'] },
        { texto: [neg('A'), ' usa la forma del coseno: cos 90° = 0. ', neg('B'), ' se queda con los senos de los números sueltos. ', neg('C'), ' no suma los dos ángulos: ahí x se cancela.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('1')] },
    { nivel: 3, titulo: 'Desde la tangente', enunciado: 'Si tan α = 3/4, con α agudo, ¿cuánto vale sen(α + 45°)?',
      alternativas: ['√2/10', '7/5', '7√2/10', '(6 + 5√2)/10'],
      datos: [D.senS, 'sen 45° = cos 45° = √2/2.', 'Un triángulo rectángulo de catetos 3 y 4 tiene hipotenusa 5.'],
      solucion: [{ texto: 'En el triángulo 3, 4 y 5, el cateto opuesto a α es 3:', ecuacion: ['sen α = 3/5', SEP, 'cos α = 4/5'] },
        { texto: 'Con β = 45°, los dos productos llevan el mismo factor:', ecuacion: ['sen(α + 45°) = 3/5 · √2/2 + 4/5 · √2/2 = 7√2/10'] },
        { texto: [neg('A'), ' resta los productos: 4√2/10 − 3√2/10. ', neg('B'), ' suma 3/5 + 4/5 y olvida el factor √2/2. ', neg('D'), ' reparte el seno: 3/5 + √2/2.'] }],
      respuesta: [neg('C'), ': ', dF('7√2/10')] },
    { nivel: 3, titulo: 'Con los dos cosenos', enunciado: 'Los ángulos α y β son agudos, cos α = 5/13 y cos β = 3/5. Calcula E = 65 · sen(α + β).',
      alternativas: ['16', '56', '63', '112'],
      datos: [D.senS, D.pit, 'En un ángulo agudo, el seno y el coseno son positivos.'],
      solucion: [{ texto: 'Los senos salen de la pitagórica:', ecuacion: ['sen α = 12/13', SEP, 'sen β = 4/5'] },
        { texto: 'Se reemplaza y se multiplica por 65:', ecuacion: ['sen(α + β) = 12/13 · 3/5 + 5/13 · 4/5 = 56/65', SEP, 'E = 56'] },
        { texto: [neg('A'), ' resta los productos: 36 − 20. ', neg('C'), ' junta coseno con coseno y seno con seno: 15 + 48. ', neg('D'), ' reparte el seno: 65 · (12/13 + 4/5).'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('56')] },
    { nivel: 3, titulo: 'La altura sobre el piso', enunciado: 'Una rueda de 6,5 m de radio tiene el centro a 8 m del piso. La canastilla sale de la derecha y gira α y β, con sen α = 3/5 y cos β = 5/13. ¿A qué altura queda?',
      alternativas: ['4,7 m', '6,3 m', '11,9 m', '17,9 m', '14,3 m'],
      datos: [D.senS, D.pit, 'α y β son ángulos agudos: su seno y su coseno son positivos.', 'Altura sobre el centro = radio · seno del giro total.'],
      solucion: [{ texto: 'Faltan cos α = 4/5 y sen β = 12/13. El seno del giro total:', ecuacion: ['sen(α + β) = 3/5 · 5/13 + 4/5 · 12/13 = 63/65'] },
        { texto: 'La altura sobre el centro, más la altura del centro:', ecuacion: ['6,5 · 63/65 = 6,3 m', SEP, '8 + 6,3 = 14,3 m'] },
        { texto: [neg('A'), ' resta los productos y baja 3,3 m. ', neg('B'), ' olvida los 8 m del centro. ', neg('C'), ' usa solo el primer giro: 8 + 6,5 · 3/5. ', neg('D'), ' reparte el seno, y pasa del punto más alto de la rueda, 14,5 m.'] }],
      respuesta: [neg('E'), ': ', dF('14,3 m')] },
  ];
  // La figura del ejemplo de la rueda de 10 m: el primer giro (con sen α = 0,6) y 30° más, sin la altura.
  function rueda1ej() {
    const a = 36.87, s = a + 30;
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: s }, arcos: [arco(0, a, 0.4, 'α'), arco(a, s, 0.62, '30°')],
      segmentos: [{ de: [0, 0], a: [C(a), S(a)], grosor: 'contorno', discontinua: true }, { de: [0, 0], a: [C(s), S(s)], grosor: 'contorno' }, { de: [C(s), 0], a: [C(s), S(s)], color: 'o' }],
      rotulos: [{ x: C(s) + 0.08, y: S(s) * 0.75, texto: '?', ancla: 'start' }, { x: -0.06, y: 0.62, texto: '10 m', ancla: 'end' }],
      puntos: [{ x: C(s), y: S(s), color: 'h', rotulo: 'P', lado: 'ne' }],
      alt: 'Rueda de la fortuna de 10 m de radio: la canastilla P giró α y después 30° más; su altura sobre el centro está marcada con «?»' });
  }
  const MUNDO1 = {
    hecho: 'La calculadora arma un seno con giros pequeños',
    parrafos: [
      'Una calculadora de bolsillo no guarda el seno de todos los ángulos que existen. Muchas usan un método de 1959 llamado CORDIC: guardan una tabla corta de giros cada vez más pequeños y arman el ángulo pedido juntando esos giros, uno tras otro.',
      ['En cada paso, la calculadora ya conoce el seno y el coseno del giro que lleva, α, y le agrega un giro β de su tabla. La altura nueva no es la suma de las dos alturas:',
        { linea: ['sen(', AL, ' + ', BE, ') = ', dO('sen '), AL, dI(' cos '), BE, ' + ', dI('cos '), AL, dO(' sen '), BE] },
        'Con unas decenas de pasos como ese, la pantalla muestra el seno con todas sus cifras.'],
    ],
    pregunta: {
      texto: 'En un paso, la calculadora lleva sen α = 0,6 y cos α = 0,8, y agrega un giro con sen β = 0,28 y cos β = 0,96. ¿Qué seno obtiene?',
      opciones: [
        { id: 'c', texto: '0,8', correcta: true },
        { id: 'reparte', texto: '0,88', error: 'TR16', siFuera: 'Sumaste los dos senos: 0,6 + 0,28 = 0,88. El seno de una suma no se reparte: cada seno va con el coseno del otro giro.' },
        { id: 'signo', texto: '0,352', error: 'COMP-SIGNO', siFuera: 'Los dos productos están bien, 0,576 y 0,224. Pero en el seno de una suma se suman, no se restan.' },
        { id: 'cruce', texto: '0,936', error: 'COMP-CRUCE', siFuera: 'Multiplicaste seno con seno y coseno con coseno. En el seno, cada seno va con el coseno del otro giro.' },
      ],
      porque: 'Cada seno se multiplica por el coseno del otro giro: 0,6 · 0,96 + 0,8 · 0,28 = 0,576 + 0,224 = 0,8.',
    },
    fuente: 'J. E. Volder, «The CORDIC Trigonometric Computing Technique», IRE Transactions on Electronic Computers, 1959.',
  };
  // «Así se resuelve» de la idea 1 (lista propia: ternas, qué cateto es el seno y qué razón se da de cada ángulo).
  const T = TRIPLES;
  const RES1 = [[T[0], 0, T[2], 0, 'sen', 'cos'], [T[1], 0, T[3], 1, 'cos', 'sen'], [T[2], 1, T[0], 1, 'sen', 'sen'], [T[3], 0, T[1], 1, 'cos', 'cos'],
    [T[0], 1, T[3], 0, 'cos', 'sen'], [T[1], 1, T[2], 0, 'sen', 'cos'], [T[4], 0, T[0], 0, 'sen', 'sen'], [T[2], 0, T[1], 0, 'cos', 'cos']];
  const casoCuatro1 = rr => casoCuatro(rr, [['sen', '+']]);
  const casoReves1 = rr => casoReves(rr, [['sen', '+']]);
  const casoCuadrante1 = rr => casoCuadrante(rr, [['sen', '+']], [2], [1, 4]);

  const senoSuma = {
    id: 'seno-suma',
    titulo: 'El seno no se reparte',
    pregunta: '¿Cuánto vale el seno de una suma de dos ángulos?',
    temas: ['Seno de la suma de dos ángulos'],
    pieza: 'trig-pos',
    aprendizaje: 'sen(α + β) = sen α cos β + cos α sen β: cada seno por el coseno del otro; nunca sen α + sen β.',
    actividad: 'Girar dos veces la canastilla de una rueda de la fortuna y comparar dos alturas.',
    lee: {
      tarjetas: [
        { titulo: 'La rueda y la altura', texto: 'La rueda de la fortuna del dibujo mide 1 de radio. Cuando la canastilla P gira un ángulo desde la derecha del centro O, su altura sobre el centro es el seno de ese ángulo.',
          pieza: 'trig-pos', dibujo: { datos: ruedaSola(40, { arco: '40°' }), estado: {} } },
        { titulo: 'Dos giros seguidos', texto: ['La canastilla gira primero un ángulo ', AL, ' y, desde donde quedó, un ángulo ', BE, ' más. El giro total, ', AL, ' + ', BE, ', es un arco compuesto: un ángulo armado con otros dos. La altura final es sen(', AL, ' + ', BE, '), el seno de la suma.'] },
        { titulo: 'Un triángulo que ya conoces', texto: 'En un triángulo rectángulo, el cateto opuesto a un ángulo mide la hipotenusa por el seno de ese ángulo. El cateto pegado al ángulo mide la hipotenusa por el coseno.' },
        { titulo: 'Qué mirar al jugar', texto: ['Al lado de la rueda hay una torre. Apila la altura que daría cada giro por separado: sen ', AL, ' y, encima, sen ', BE, '. Compara la torre con la altura real de la canastilla.'] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'La canastilla P gira α y, desde ahí, β más. A la derecha, una torre apila las alturas de cada giro por separado.',
      mision: {
        texto: 'Lleva la canastilla P a lo más alto de la rueda.',
        logrado: val => val.a + val.b === 90,
        bien: 'Arriba, la altura real es 1. La torre marca 1,41: se pasa de la rueda.',
      },
      voz: '¿La torre llega a la misma altura que la canastilla?',
      leyenda: [
        { s: AL, t: 'el primer giro' },
        { s: BE, t: 'el segundo giro, desde donde quedó' },
        { s: 'P', t: 'la canastilla' },
        { s: dO('altura'), t: 'la real, sobre el centro' },
        { s: 'torre', t: 'sen α y sen β, apilados' },
      ],
      controles: [
        { id: 'a', etiqueta: 'primer giro α', color: 'c-h', min: 20, max: 50, paso: 10, inicio: 20, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'segundo giro β', color: 'c-h', min: 20, max: 40, paso: 10, inicio: 20, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: rueda1(val.a, val.b), estado: {} }),
      lectura: val => lectura1(val.a, val.b),
      minimo: 3,
    },
    predice: {
      pregunta: ['La canastilla giró ', AL, ' = 60° y quedó a unos 0,87 radios de altura. Ahora gira ', BE, ' = 60° más. ¿A qué altura queda?'],
      datos: ['sen 60° = √3/2 ≈ 0,87.', 'La rueda mide 1 de radio.'],
      voz: 'Piensa por dónde pasa la canastilla mientras gira.',
      opciones: [
        { id: 'c', texto: 'A la misma altura: unos 0,87 radios', correcta: true },
        { id: 'doble', texto: 'Al doble de altura: unos 1,73 radios', error: 'TR16', siFuera: 'El giro total sí es el doble, 120°. Pero sumar las dos alturas da unos 1,73, y ningún punto de una rueda de radio 1 sube más de 1.' },
        { id: 'mas', texto: 'Más alta, pero menos del doble', error: 'COMP-MONOTONA', siFuera: 'Hasta los 90°, girar más sí sube la canastilla. Pero con 120° ya pasó por lo más alto y viene bajando por el otro lado.' },
      ],
      dibujo: { datos: ruedaSola(60, { arco: '', alt: 'La canastilla P girada 60°, con su altura sobre el centro en naranja; falta el segundo giro' }), estado: {} },
      revelar: { datos: ruedaSola(120, { arco: '', segmentos: [{ de: [C(60), 0], a: [C(60), S(60)], color: 'o', discontinua: true }, { de: [C(120), S(120)], a: [C(60), S(60)], grosor: 'contorno', discontinua: true }],
        puntos: [{ x: C(60), y: S(60), color: 'h', abierto: true, rotulo: '60°', lado: 'ne' }], alt: 'La canastilla en 120°, a la misma altura que tenía en 60°: 0,87' }), estado: {} },
      coincide: 'Coincide: en 120° la canastilla está tan alta como en 60°. La altura no se duplicó.',
      noCoincide: 'Revisemos: con 120° la canastilla ya pasó por arriba y baja. Queda a 0,87, como en 60°.',
    },
    mira: {
      haz: ['Baja la perpendicular de P', 'Sube el primer tramo', 'Sube el segundo tramo', 'Junta los dos tramos', 'Prueba con 60° y 60°'],
      pieza: 'trig-pos',
      datos: MIRA1,
      voz: 'La altura real se arma con dos tramos. Mira de dónde sale cada uno.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La canastilla giró 45° y después 30°. Su altura es el seno del giro total, 75°.', ecuacion: [dO('altura de P'), ' = sen(', AL, ' + ', BE, ')'] },
        { estado: { corte: 2 }, texto: 'Desde P se baja una perpendicular al primer rayo; su pie es Q. En el triángulo OQP, el lado largo es el radio 1 y el ángulo en O es β.', ecuacion: ['OQ = cos ', BE, SEP, 'QP = sen ', BE] },
        { estado: { corte: 3 }, texto: 'Q está sobre el primer rayo, girado α. Su altura es el largo OQ por el seno de α: el primer tramo.', ecuacion: ['altura de Q = ', dO('sen '), AL, ' · ', dI('cos '), BE] },
        { estado: { corte: 4 }, texto: 'QP es perpendicular al primer rayo: forma el ángulo α con la vertical. De Q a P se sube el largo QP por el coseno de α: el segundo tramo.', ecuacion: ['de Q a P sube ', dI('cos '), AL, ' · ', dO('sen '), BE] },
        { estado: { corte: 5 }, texto: 'Un tramo sobre el otro da la altura de P. Con 45° y 30°:', ecuacion: ['sen 75° = sen 45° cos 30° + cos 45° sen 30°', SEP, 'sen 75° = √6/4 + √2/4 ≈ 0,97'] },
        { estado: { corte: 6 }, texto: 'Con 60° y 60°, los dos tramos miden lo mismo, y juntos dan la altura que ya tenía en 60°.', ecuacion: ['sen 120° = √3/2 · 1/2 + 1/2 · √3/2', SEP, 'sen 120° = √3/4 + √3/4 = √3/2'] },
      ],
    },
    regla: {
      texto: 'El seno de una suma no es la suma de los senos. Cada seno se multiplica por el coseno del otro ángulo, y los dos productos se suman. La fórmula también se lee de derecha a izquierda: una expresión con esa forma es el seno de la suma de sus dos ángulos.',
      ecuacion: ['sen(', AL, ' + ', BE, ') = ', dO('sen '), AL, dI(' cos '), BE, ' + ', dI('cos '), AL, dO(' sen '), BE, SEP, 'sen 75° = sen(45° + 30°)', SEP, 'sen 75° = ', dF('(√6 + √2)/4')],
      condicion: 'α y β son dos ángulos cualesquiera, medidos en la misma unidad.',
      voz: 'Cada seno, con el coseno del otro.',
      dibujo: { pieza: 'trig-pos', datos: MIRA1, estado: { corte: 5 } },
    },
    mundo: MUNDO1,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveAgudos('sen', '+', ...ciclo(RES1, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Escribe la fórmula y pon cada razón en su lugar.',
      generar(sem) { return sinRepetir(ciclo([casoCuatro1, casoReves1, casoCuadrante1], sem), sem, senoSuma); },
    },
  };

  // ======================= Idea 2: el coseno y las restas =======================
  // Cambia: α (20° a 80°), β (10° a 60°) y el sentido del segundo giro. · Permanece: el radio 1. · Progresa: el avance
  // real de la canastilla frente a la cuenta con los dos cosenos sueltos. · Se reserva: la fórmula (la predicción pide
  // elegirla con 60° y 30°) y sus dos tramos (Mira). · Debe verse: que el avance tampoco se reparte.
  function rueda2(a, b, sentido) {
    const g = sentido === 'regresa' ? -1 : 1, s = a + g * b;
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: s },
      arcos: [arco(0, a, 0.5, 'α'), arco(a, s, 0.78, 'β')],
      segmentos: [{ de: [0, 0], a: [C(a), S(a)], grosor: 'contorno', discontinua: true }, { de: [0, 0], a: [C(s), S(s)], grosor: 'contorno' },
        ...(Math.abs(C(s)) > 1e-9 ? [{ de: [0, 0], a: [C(s), 0], color: 'i' }] : []), { de: [C(s), 0], a: [C(s), S(s)], grosor: 'contorno', discontinua: true }],
      puntos: [{ x: C(s), y: S(s), color: 'h', rotulo: 'P', lado: ladoDe(s) }],
      alt: `Rueda de la fortuna de radio 1: la canastilla P giró ${a}° y después ${g > 0 ? 'avanzó' : 'regresó'} ${b}°; su avance (turquesa) es ${fx(C(s))}` });
  }
  function lectura2(a, b, sentido) {
    const g = sentido === 'regresa' ? -1 : 1, op = g > 0 ? '+' : '−', suelto = C(a) + g * C(b), real = C(a + g * b);
    return ['cos(', AL, ` ${op} `, BE, `) ≈ ${fx(real)}; cos `, AL, ` ${op} cos `, BE, ` ≈ ${fx(suelto)}`];
  }
  const MIRA2 = (Object.assign({ ventana: { x: [-0.95, 1.2], y: [-0.3, 1.25] }, nombres: ['', ''],
    alt: 'El avance de la canastilla P a 105° se arma con dos tramos horizontales: el avance de Q, cos α cos β, menos el regreso de Q a P, sen α sen β' },
  tramos(60, 45, 1, undefined, { texto: 'cos α cos β', en: { x: 0.5, y: 0.66, ancla: 'start' } }, { texto: 'sen α sen β', en: { x: 0.08, y: 1.1, ancla: 'start' } }, false)));
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'El coseno de la suma', enunciado: 'Si sen α = 3/5, cos α = 4/5, sen β = 5/13 y cos β = 12/13, ¿cuánto vale cos(α + β)?',
      datos: [D.cosS],
      solucion: [{ texto: 'Coseno por coseno, menos seno por seno:', ecuacion: ['cos(α + β) = 4/5 · 12/13 − 3/5 · 5/13', SEP, 'cos(α + β) = 48/65 − 15/65 = 33/65'] }],
      respuesta: ['cos(', AL, ' + ', BE, ') = ', dF('33/65')] },
    { nivel: 1, titulo: 'El coseno de la resta', enunciado: 'Si sen α = 4/5, cos α = 3/5, sen β = 8/17 y cos β = 15/17, ¿cuánto vale cos(α − β)?',
      datos: [D.cosR],
      solucion: [{ texto: 'En la resta, el signo del medio es más:', ecuacion: ['cos(α − β) = 3/5 · 15/17 + 4/5 · 8/17', SEP, 'cos(α − β) = 45/85 + 32/85 = 77/85'] }],
      respuesta: ['cos(', AL, ' − ', BE, ') = ', dF('77/85')] },
    { nivel: 1, titulo: 'El seno de la resta', enunciado: 'Si sen α = 12/13, cos α = 5/13, sen β = 3/5 y cos β = 4/5, ¿cuánto vale sen(α − β)?',
      datos: [D.senR],
      solucion: [{ texto: 'El seno conserva el signo de la operación:', ecuacion: ['sen(α − β) = 12/13 · 4/5 − 5/13 · 3/5', SEP, 'sen(α − β) = 48/65 − 15/65 = 33/65'] }],
      respuesta: ['sen(', AL, ' − ', BE, ') = ', dF('33/65')] },
    { nivel: 1, titulo: 'Quince grados', enunciado: 'Calcula cos 15°, escribiendo 15° como 45° − 30°.',
      datos: [D.cosR, D.n3045, '√2 · √3 = √6.'],
      solucion: [{ texto: 'Con α = 45° y β = 30°:', ecuacion: ['cos 15° = cos 45° cos 30° + sen 45° sen 30°', SEP, 'cos 15° = √6/4 + √2/4 = (√6 + √2)/4'] }],
      respuesta: ['cos 15° = ', dF('(√6 + √2)/4')] },
    { nivel: 1, titulo: 'La fórmula, al revés', enunciado: '¿Cuánto vale cos 50° cos 10° − sen 50° sen 10°?',
      datos: [D.cosS, 'cos 60° = 1/2.'],
      solucion: [{ texto: 'Coseno con coseno, seno con seno y un menos en el medio: es el coseno de la suma.', ecuacion: ['cos(50° + 10°) = cos 60° = 1/2'] }],
      respuesta: [dF('1/2')] },
    { nivel: 2, titulo: 'El seno de quince grados', enunciado: 'Calcula sen 15°.',
      datos: [D.senR, D.n3045, '√2 · √3 = √6.'],
      solucion: [{ texto: '15° es la resta de dos ángulos notables, 45° − 30°.' },
        { texto: 'En el seno de la resta, el signo del medio es menos:', ecuacion: ['sen 15° = sen 45° cos 30° − cos 45° sen 30°', SEP, 'sen 15° = √6/4 − √2/4 = (√6 − √2)/4'] }],
      respuesta: ['sen 15° = ', dF('(√6 − √2)/4')] },
    { nivel: 2, titulo: 'Un coseno negativo', enunciado: 'Calcula cos 105°.',
      datos: [D.cosS, D.n4560, '√3 · √2 = √6.'],
      figura: figP(ruedaSola(105, { arco: '105°', segmentos: [{ de: [0, 0], a: [C(105), 0], color: 'i' }], rotulos: [{ x: -0.4, y: -0.14, texto: '?', ancla: 'middle' }], alt: 'La canastilla P girada 105°, a la izquierda del centro; su avance está marcado con «?»' })),
      solucion: [{ texto: '105° = 60° + 45°. El coseno de la suma resta los productos:', ecuacion: ['cos 105° = cos 60° cos 45° − sen 60° sen 45°', SEP, 'cos 105° = √2/4 − √6/4 = (√2 − √6)/4'] },
        { texto: 'Sale negativo, como debe: en 105° la canastilla está a la izquierda del centro.' }],
      respuesta: ['cos 105° = ', dF('(√2 − √6)/4')] },
    { nivel: 2, titulo: 'Faltan dos razones', enunciado: 'Los ángulos α y β son agudos, cos α = 8/17 y sen β = 3/5. ¿Cuánto vale cos(α − β)?',
      datos: [D.cosR, D.pit, 'En un ángulo agudo, el seno y el coseno son positivos.'],
      solucion: [{ texto: 'Las razones que faltan, con la pitagórica:', ecuacion: ['sen²α = 1 − 64/289 = 225/289', SEP, 'sen α = 15/17', SEP, 'cos²β = 1 − 9/25 = 16/25', SEP, 'cos β = 4/5'] },
        { texto: 'Después, la fórmula:', ecuacion: ['cos(α − β) = 8/17 · 4/5 + 15/17 · 3/5', SEP, 'cos(α − β) = 32/85 + 45/85 = 77/85'] }],
      respuesta: ['cos(', AL, ' − ', BE, ') = ', dF('77/85')] },
    { nivel: 2, titulo: 'Resta al revés', enunciado: '¿Cuánto vale sen 70° cos 25° − cos 70° sen 25°?',
      datos: [D.senR, 'sen 45° = √2/2.'],
      solucion: [{ texto: 'Seno por coseno, menos coseno por seno: es el seno de una resta, con α = 70° y β = 25°.', ecuacion: ['sen(70° − 25°) = sen 45° = √2/2'] }],
      respuesta: [dF('√2/2')] },
    { nivel: 2, titulo: 'Un giro de regreso', enunciado: 'La canastilla de una rueda de radio 1 gira α, con sen α = 0,8 y cos α = 0,6, y después regresa 30°. ¿Cuánto vale su avance?',
      datos: [D.cosR, 'sen 30° = 1/2 y cos 30° = √3/2 ≈ 0,87.', 'El avance es el coseno del giro total.'],
      solucion: [{ texto: 'Regresar 30° es restar: el giro total es α − 30°.', ecuacion: ['cos(α − 30°) ≈ 0,6 · 0,87 + 0,8 · 0,5', SEP, 'cos(α − 30°) ≈ 0,52 + 0,4 = 0,92'] },
        { texto: 'Al regresar, la canastilla quedó más a la derecha: su avance creció de 0,6 a 0,92.' }],
      respuesta: ['El avance es de unos ', dF('0,92')] },
    { nivel: 3, titulo: 'Dos cuadrantes', enunciado: 'Si sen α = 4/5, con α en el cuadrante II, y cos β = 5/13, con β en el cuadrante IV, ¿cuánto vale cos(α − β)?',
      alternativas: ['33/65', '−63/65', '63/65', '−33/65', '16/65'],
      datos: [D.cosR, D.pit, D.signos],
      solucion: [{ texto: 'Las razones que faltan, con el signo de su cuadrante:', ecuacion: ['cos α = −3/5', SEP, 'sen β = −12/13'] },
        { texto: 'Se reemplaza:', ecuacion: ['cos(α − β) = (−3/5) · 5/13 + 4/5 · (−12/13)', SEP, 'cos(α − β) = −15/65 − 48/65 = −63/65'] },
        { texto: [neg('A'), ' toma sen β positivo: −15/65 + 48/65. ', neg('C'), ' olvida los dos signos. ', neg('D'), ' toma cos α positivo: 15/65 − 48/65. ', neg('E'), ' usa la forma del seno sin los signos y con los productos al revés: 36/65 − 20/65.'] }],
      respuesta: [neg('B'), ': ', dF('−63/65')] },
    { nivel: 3, titulo: 'Dos productos y una resta', enunciado: 'Calcula E = cos 80° cos 20° + sen 80° sen 20° − sen 10° cos 20° − cos 10° sen 20°.',
      alternativas: ['1', '1/2', '√3/2', '0'],
      datos: [D.cosR, D.senS, 'sen 30° = cos 60° = 1/2.'],
      solucion: [{ texto: 'Los dos primeros términos son el coseno de una resta; los dos últimos, con el menos afuera, el seno de una suma:', ecuacion: ['E = cos(80° − 20°) − sen(10° + 20°)', SEP, 'E = cos 60° − sen 30° = 1/2 − 1/2 = 0'] },
        { texto: [neg('A'), ' suma los dos resultados: 1/2 + 1/2. ', neg('B'), ' se queda con el primer grupo, cos 60°, y olvida restar el segundo. ', neg('C'), ' cruza las formas: lee el primer grupo como sen 60° y olvida el segundo.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('0')] },
    { nivel: 3, titulo: 'Con los dos senos', enunciado: 'Los ángulos α y β son agudos, sen α = 15/17 y sen β = 4/5. Calcula E = 85 · cos(α + β).',
      alternativas: ['−36', '84', '36', '−13'],
      datos: [D.cosS, D.pit, 'En un ángulo agudo, el seno y el coseno son positivos.'],
      solucion: [{ texto: 'Los cosenos salen de la pitagórica:', ecuacion: ['cos α = 8/17', SEP, 'cos β = 3/5'] },
        { texto: 'Se reemplaza y se multiplica por 85:', ecuacion: ['cos(α + β) = 8/17 · 3/5 − 15/17 · 4/5 = −36/85', SEP, 'E = −36'] },
        { texto: [neg('B'), ' suma los productos: 24 + 60. ', neg('C'), ' resta al revés: 60 − 24. ', neg('D'), ' usa la forma del seno con el signo cambiado: 32 − 45.'] }],
      respuesta: [neg('A'), ': ', 'E = ', dF('−36')] },
    { nivel: 3, titulo: 'Setenta y cinco menos quince', enunciado: 'Calcula E = sen 75° − sen 15°.',
      alternativas: ['√3/2', '0', '√2/2', '√6/2'],
      datos: [D.senS, D.senR, D.n3045, '√2 · √3 = √6.'],
      solucion: [{ texto: '75° = 45° + 30° y 15° = 45° − 30°. Las dos fórmulas llevan los mismos productos; solo cambia el signo del medio:', ecuacion: ['sen 45° cos 30° = √2/2 · √3/2 = √6/4', SEP, 'cos 45° sen 30° = √2/2 · 1/2 = √2/4'] },
        { texto: 'Con esos dos productos:', ecuacion: ['sen 75° = √6/4 + √2/4', SEP, 'sen 15° = √6/4 − √2/4'] },
        { texto: 'Al restar, √6/4 se va y √2/4 queda dos veces:', ecuacion: ['E = √2/4 + √2/4 = 2√2/4 = √2/2'] },
        { texto: [neg('A'), ' reparte el seno: sen(75° − 15°) = sen 60°. ', neg('B'), ' resta mal el paréntesis: (√6 + √2)/4 − (√6 − √2)/4 no es (√2 − √2)/4. ', neg('D'), ' suma los dos senos: 2√6/4.'] }],
      respuesta: [neg('C'), ': ', 'E = ', dF('√2/2')] },
    { nivel: 3, titulo: 'Hallar el segundo coseno', enunciado: 'Los ángulos α y β son agudos, cos α = 3/5 y cos(α + β) = −5/13. ¿Cuánto vale cos β?',
      alternativas: ['63/65', '16/65', '56/65', '−33/65', '33/65'],
      datos: [D.cosR, D.pit, 'α + β está entre 0° y 180°: su seno es positivo.'],
      solucion: [{ texto: 'β es lo que le falta a α para llegar a α + β: β = (α + β) − α. Las razones que faltan:', ecuacion: ['sen α = 4/5', SEP, 'sen(α + β) = 12/13'] },
        { texto: 'El coseno de esa resta:', ecuacion: ['cos β = (−5/13) · 3/5 + 12/13 · 4/5', SEP, 'cos β = −15/65 + 48/65 = 33/65'] },
        { texto: [neg('A'), ' olvida el signo de −5/13: 15/65 + 48/65. ', neg('B'), ' y ', neg('C'), ' usan la forma del seno: 36/65 − 20/65 y 36/65 + 20/65. ', neg('D'), ' cambia el signo del resultado.'] }],
      respuesta: [neg('E'), ': ', 'cos ', BE, ' = ', dF('33/65')] },
  ];
  const svgM = (vb, cuerpo) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="inherit" data-prueba="si">${cuerpo}</svg>`;
  const r1 = v => Math.round(v * 10) / 10;
  const txtM = (x, y, t, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 15}" font-weight="700" style="fill:${o.c ? `var(--c-${o.c})` : 'currentColor'};stroke:var(--card)" stroke-width="4" paint-order="stroke">${t}</text>`;
  const linM = (x1, y1, x2, y2, o = {}) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" style="stroke:${o.c ? `var(--c-${o.c})` : 'currentColor'}" stroke-width="${o.w || 3}" stroke-linecap="round"${o.d ? ' stroke-dasharray="7 6"' : ''}/>`;
  // El panel solar: inclinado β sobre el techo, con el Sol a α de la vertical.
  const FIG_M2 = (() => {
    // El Sol llega por la izquierda y el panel sube hacia la derecha: mira al Sol, y los rayos le llegan con α − β (lector
    // en frío, 10 dic: con los rayos por la derecha, el panel le daba la espalda al Sol y el ángulo era α + β).
    const x0 = 60, y0 = 190, L = 150, b = 15, x1 = x0 + L * C(b), y1 = y0 - L * S(b), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = 39;
    const rayo = k => linM(mx + k * 40 * C(b) - 150 * S(a), my - k * 40 * S(b) - 150 * C(a), mx + k * 40 * C(b), my - k * 40 * S(b), { d: true, w: 2 });
    return { svg: svgM('0 0 340 230', `${linM(20, y0, 320, y0, { w: 2 })}${linM(x0, y0, x1, y1, { c: 'i', w: 7 })}${linM(x1, y1, x1, y0, { w: 3 })}
      ${rayo(-1)}${rayo(0)}${rayo(1)}${linM(mx, my, mx, my - 120, { w: 1.5 })}
      ${txtM(mx - 22, my - 96, 'α', { c: 'h', a: 'end' })}${txtM(x0 + 50, y0 - 2, 'β', { c: 'h' })}${txtM(60, 22, 'rayos del Sol', { fs: 14, a: 'start' })}${txtM(x1 + 10, y0 - 14, 'panel', { c: 'i', a: 'start' })}`),
      alt: 'Un panel solar inclinado un ángulo β sobre un techo plano; los rayos del Sol llegan formando un ángulo α con la vertical' };
  })();
  const MUNDO2 = {
    hecho: 'Un panel solar inclinado recibe más luz',
    figura: FIG_M2,
    parrafos: [
      'La luz que recibe un panel solar depende del ángulo con que le llegan los rayos. En Juliaca, al mediodía de fines de junio, el Sol queda a unos 39° de la vertical, hacia el norte: un panel echado sobre el techo recibe solo cos 39°, cerca de 0,78 de la luz.',
      ['Si el panel se inclina un ángulo β hacia el Sol, y el Sol está a α de la vertical, los rayos le llegan con el ángulo α − β. El panel recibe esta fracción de la luz:',
        { linea: ['cos(', AL, ' − ', BE, ') = ', dI('cos '), AL, dI(' cos '), BE, ' + ', dO('sen '), AL, dO(' sen '), BE] },
        'Por eso los paneles se instalan inclinados hacia el norte, y no echados sobre el techo.'],
    ],
    pregunta: {
      texto: 'Con el Sol a α = 45° de la vertical y el panel inclinado β = 15° hacia él, ¿qué fracción de la luz recibe?',
      opciones: [
        { id: 'c', texto: 'cos 30° ≈ 0,87', correcta: true },
        { id: 'suma', texto: 'cos 60° = 0,5', error: 'COMP-SIGNO', siFuera: 'Sumaste los ángulos: 45° + 15° = 60°. Al inclinarse hacia el Sol, el panel le quita ángulo a los rayos: 45° − 15°.' },
        { id: 'sin', texto: 'cos 45° ≈ 0,71', error: 'COMP-OMITE', siFuera: 'Eso recibe un panel echado, con el Sol a 45° de la vertical. La inclinación de 15° cambia el ángulo de llegada.' },
      ],
      porque: 'Los rayos llegan con el ángulo α − β, que es 45° − 15° = 30°. El panel recibe cos 30°, que vale √3/2: cerca de 0,87 de la luz.',
    },
    fuente: 'Ley del coseno de Lambert; declinación solar de 23,44° (NOAA, Solar Calculator). La cuenta para Juliaca es propia.',
  };
  const RES2 = [['cos', '−', T[0], 0, T[1], 0, 'sen', 'cos'], ['cos', '+', T[2], 0, T[0], 1, 'cos', 'sen'], ['sen', '−', T[1], 0, T[0], 0, 'sen', 'sen'], ['cos', '−', T[3], 1, T[2], 0, 'cos', 'cos'],
    ['cos', '+', T[1], 1, T[3], 0, 'sen', 'cos'], ['sen', '−', T[3], 1, T[0], 0, 'cos', 'sen'], ['cos', '−', T[4], 0, T[1], 1, 'sen', 'sen'], ['cos', '+', T[0], 0, T[4], 0, 'cos', 'cos']];
  const P2 = [['cos', '+'], ['cos', '−'], ['sen', '−']];
  const casoCuatro2 = rr => casoCuatro(rr, P2), casoReves2 = rr => casoReves(rr, P2), casoCuadrante2 = rr => casoCuadrante(rr, P2, [2, 3, 4], [1, 2, 4]);

  const cosenoDiferencia = {
    id: 'coseno-diferencia',
    titulo: 'El coseno y las restas',
    pregunta: '¿Qué cambia en la fórmula al pasar al coseno, o a una resta?',
    temas: ['Coseno de la suma', 'Seno y coseno de la diferencia'],
    pieza: 'trig-pos',
    aprendizaje: 'cos(α + β) = cos α cos β − sen α sen β; para restar, β cambia de sentido y cambia el signo del medio.',
    actividad: 'Girar la canastilla hacia adelante o de regreso y seguir su avance.',
    lee: {
      tarjetas: [
        { titulo: 'El avance de la canastilla', texto: 'En la rueda de radio 1, el avance de la canastilla P es su distancia horizontal al centro, con signo: positivo a la derecha y negativo a la izquierda. Es el coseno del giro.',
          pieza: 'trig-pos', dibujo: { datos: rueda2(40, 20, 'avanza'), estado: {} } },
        { titulo: 'Avanzar o regresar', texto: ['Después del primer giro, ', AL, ', la canastilla puede avanzar ', BE, ' más o regresar ', BE, '. Si regresa, el giro total es una diferencia de ángulos: ', AL, ' − ', BE, '.'] },
        { titulo: 'El giro al revés', texto: 'Un giro de regreso es un ángulo negativo. Su coseno es el mismo que el del giro de ida, porque el avance no cambia; su seno cambia de signo, porque la altura pasa abajo.',
          ecuacion: ['cos(−', BE, ') = cos ', BE, SEP, 'sen(−', BE, ') = −sen ', BE] },
        { titulo: 'Qué mirar al jugar', texto: ['La lectura compara el avance real, que es el coseno de la suma o de la resta, con la cuenta de los dos cosenos sueltos. Mira si alguna vez coinciden.'] },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'La canastilla gira α y después avanza o regresa β. El tramo turquesa es su avance.',
      mision: {
        texto: 'Con el giro de regreso, deja el avance de la canastilla en 1.',
        logrado: val => val.s === 'regresa' && val.a === val.b,
        bien: 'Regresó lo que avanzó: su avance es 1. Los cosenos sueltos, restados, dan 0.',
      },
      voz: '¿El avance real es la cuenta de los dos cosenos sueltos?',
      leyenda: [
        { s: AL, t: 'el primer giro' },
        { s: BE, t: 'el segundo giro: avanza o regresa' },
        { s: 'P', t: 'la canastilla' },
        { s: dI('avance'), t: 'el coseno del giro total' },
      ],
      controles: [
        { id: 'a', etiqueta: 'primer giro α', color: 'c-h', min: 20, max: 80, paso: 10, inicio: 50, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'segundo giro β', color: 'c-h', min: 10, max: 60, paso: 10, inicio: 20, unidad: '°', decimales: 0 },
        { id: 's', etiqueta: 'El segundo giro', opciones: [{ valor: 'avanza', texto: 'avanza' }, { valor: 'regresa', texto: 'regresa' }], inicio: 'avanza' },
      ],
      dibujo: val => ({ datos: rueda2(val.a, val.b, val.s), estado: {} }),
      lectura: val => lectura2(val.a, val.b, val.s),
      minimo: 3,
    },
    predice: {
      pregunta: ['Con ', AL, ' = 60° y ', BE, ' = 30° hacia adelante, la canastilla llega a 90°: su avance es 0. ¿Cuál de estas cuentas da 0?'],
      datos: ['cos 60° = sen 30° = 1/2.', 'cos 30° = sen 60° = √3/2.'],
      voz: 'Haz cada cuenta con los valores del recuadro.',
      opciones: [
        { id: 'c', texto: 'cos 60° cos 30° − sen 60° sen 30°', correcta: true },
        { id: 'signo', texto: 'cos 60° cos 30° + sen 60° sen 30°', error: 'COMP-SIGNO', siFuera: 'Los dos productos son los buenos, y cada uno vale √3/4. Sumados dan √3/2, no 0: para llegar a 0 hay que restarlos.' },
        { id: 'reparte', texto: 'cos 60° + cos 30°', error: 'TR16', siFuera: 'Sumaste los dos avances sueltos: eso da 1/2 + √3/2, más de 1. El avance de la canastilla nunca pasa de 1.' },
        { id: 'cruce', texto: 'sen 60° cos 30° − cos 60° sen 30°', error: 'COMP-CRUCE', siFuera: 'Esa cuenta mezcla seno con coseno, como la del seno. Da 3/4 − 1/4, que es 1/2 y no 0.' },
      ],
      dibujo: { datos: ruedaSola(60, { arco: '', segmentos: [{ de: [0, 0], a: [C(60), 0], color: 'i' }], alt: 'La canastilla P girada 60°, con su avance en turquesa; falta el segundo giro, de 30°' }), estado: {} },
      revelar: { datos: ruedaSola(90, { arco: '90°', alt: 'La canastilla en 90°, justo encima del centro: su avance es 0' }), estado: {} },
      coincide: 'Coincide: coseno por coseno, menos seno por seno. Los dos productos valen √3/4 y se anulan.',
      noCoincide: 'Revisemos: los productos cos 60° cos 30° y sen 60° sen 30° valen √3/4 cada uno; restados dan 0.',
    },
    mira: {
      haz: ['Baja la perpendicular de P', 'Mide el primer tramo', 'Regresa el segundo tramo', 'Gira β al revés'],
      pieza: 'trig-pos',
      datos: MIRA2,
      voz: 'El avance también tiene dos tramos, pero uno va de regreso.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La canastilla giró 60° y después 45°. Quedó a la izquierda del centro: su avance, el coseno de 105°, es negativo.', ecuacion: [dI('avance de P'), ' = cos(', AL, ' + ', BE, ')'] },
        { estado: { corte: 2 }, texto: 'Como en el seno, se baja de P una perpendicular al primer rayo, con pie en Q.', ecuacion: ['OQ = cos ', BE, SEP, 'QP = sen ', BE] },
        { estado: { corte: 3 }, texto: 'El avance de Q es el largo OQ por el coseno de α: el primer tramo, hacia la derecha.', ecuacion: ['avance de Q = ', dI('cos '), AL, ' · ', dI('cos '), BE] },
        { estado: { corte: 4 }, texto: 'De Q a P se regresa hacia la izquierda el largo QP por el seno de α: el segundo tramo se resta.', ecuacion: ['de Q a P regresa ', dO('sen '), AL, ' · ', dO('sen '), BE, SEP, 'cos 105° = √2/4 − √6/4 ≈ −0,26'] },
        { estado: { corte: 4 }, texto: 'Para restar β, se gira −β: su coseno no cambia y su seno cambia de signo. En las dos fórmulas cambia solo el signo del medio.', ecuacion: ['cos(', AL, ' − ', BE, ') = cos ', AL, ' cos ', BE, ' + sen ', AL, ' sen ', BE, SEP, 'sen(', AL, ' − ', BE, ') = sen ', AL, ' cos ', BE, ' − cos ', AL, ' sen ', BE] },
      ],
    },
    regla: {
      texto: 'El coseno de una suma junta coseno con coseno y seno con seno, y lleva el signo contrario al de la operación: la suma lleva menos y la resta lleva más. El seno de una resta conserva el menos. Estas fórmulas también se leen de derecha a izquierda.',
      ecuacion: ['cos(', AL, ' ± ', BE, ') =', SEP, dI('cos '), AL, dI(' cos '), BE, ' ∓ ', dO('sen '), AL, dO(' sen '), BE, SEP, 'sen(', AL, ' − ', BE, ') = ', dO('sen '), AL, dI(' cos '), BE, ' − ', dI('cos '), AL, dO(' sen '), BE, SEP, 'cos 105° = cos(60° + 45°)', SEP, 'cos 105° = ', dF('(√2 − √6)/4')],
      condicion: 'α y β son dos ángulos cualesquiera. En «±» y «∓» se lee arriba con arriba: con la suma va el menos.',
      voz: 'En el coseno, el signo va al revés.',
      dibujo: { pieza: 'trig-pos', datos: MIRA2, estado: { corte: 4 } },
    },
    mundo: MUNDO2,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveAgudos(...ciclo(RES2, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Mira primero si es seno o coseno, suma o resta.',
      // Con su propia sal: con la misma semilla que la idea 1, salían las mismas cuatro razones (lector en frío, 10 dic).
      generar(sem) { return sinRepetir(ciclo([casoCuatro2, casoReves2, casoCuadrante2], sem), sem, cosenoDiferencia, 3001); },
    },
  };

  // ======================= Idea 3: la tangente y su denominador =======================
  // Cambia: los dos giros de la lámpara, α y β (10° a 30°). · Permanece: la pared a 1 m. · Progresa: la altura de la
  // mancha, siempre mayor que la suma de las dos alturas sueltas. · Se reserva: los giros que suman 90° (la predicción)
  // y el denominador (Mira). · Debe verse: que la tangente tampoco se reparte, y aquí la torre se queda corta.
  const VL = { x: [-0.45, 2.05], y: [-0.45, 2.05] };
  function lampara(a, b, o = {}) {
    const s = a + b, ta = TG(a), tb = TG(b), ts = TG(s), xT = 1.42, tic = y => ({ de: [xT - 0.06, y], a: [xT + 0.06, y], grosor: 'contorno' });
    const hay = s < 89.9 && ts < 1.95;
    return { ventana: o.ventana || VL, ejes: false, nombres: ['', ''], objeto: { tipo: 'pared', paredes: ['x'], lampara: s, foco: true },
      arcos: b ? [arco(0, a, 0.45, o.ra === undefined ? 'α' : o.ra), arco(a, s, 0.7, o.rb === undefined ? 'β' : o.rb)] : [arco(0, a, 0.45, o.ra === undefined ? 'α' : o.ra)],
      segmentos: [{ de: [0, 0], a: [1, 0], grosor: 'contorno' },
        ...(b ? [{ de: [0, 0], a: [1, ta], grosor: 'contorno', discontinua: true }] : []),
        hay ? { de: [0, 0], a: [1, ts], grosor: 'contorno' } : { de: [0, 0], a: [1.9 * C(s), 1.9 * S(s)], grosor: 'contorno' },
        ...(hay ? [{ de: [1, 0], a: [1, ts], color: 'o' }] : []),
        ...(o.torre ? [{ de: [xT, 0], a: [xT, ta + tb], grosor: 'contorno' }, tic(0), tic(ta), tic(ta + tb)] : [])].concat(o.segmentos || []),
      rotulos: [{ x: 0.5, y: -0.14, texto: '1 m' }, { x: -0.12, y: -0.12, texto: 'O', ancla: 'end' },
        ...(o.torre ? [{ x: xT + 0.1, y: ta / 2, texto: 'tan α', ancla: 'start' }, { x: xT + 0.1, y: ta + tb / 2, texto: 'tan β', ancla: 'start' }] : [])].concat(o.rotulos || []),
      puntos: (hay ? [{ x: 1, y: ts, color: 'o', rotulo: o.rT === undefined ? 'T' : o.rT, lado: 'no' }] : []).concat(o.puntos || []),
      alt: o.alt || `Una lámpara en O frente a una pared a 1 m: el haz giró ${a}° y después ${b}°; la mancha T queda a ${fx(ts)} m de altura y la suma de las dos alturas sueltas es ${fx(ta + tb)} m` };
  }
  const lectura3 = (a, b) => ['tan(', AL, ' + ', BE, `) ≈ ${fx(TG(a + b))} > tan `, AL, ' + tan ', BE, ` ≈ ${fx(TG(a) + TG(b))}`];
  const A12 = Math.atan(0.5) * 180 / PI, A13 = Math.atan(1 / 3) * 180 / PI;
  const MIRA3 = lampara(A12, A13, { torre: true, alt: 'La lámpara con dos giros de tangentes 1/2 y 1/3: la mancha T queda a 1 m de altura, más arriba que la suma de las dos alturas sueltas, 5/6 de metro' });
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Dos tangentes conocidas', enunciado: 'Si tan α = 1/4 y tan β = 3/5, ¿cuánto vale tan(α + β)?',
      datos: [D.tanS],
      solucion: [{ texto: 'Arriba, la suma de las tangentes; abajo, 1 menos su producto:', ecuacion: ['1/4 + 3/5 = 17/20', SEP, '1 − 1/4 · 3/5 = 17/20', SEP, 'tan(α + β) = 17/20 ÷ 17/20 = 1'] }],
      respuesta: ['tan(', AL, ' + ', BE, ') = ', dF('1')] },
    { nivel: 1, titulo: 'La tangente de una resta', enunciado: 'Si tan α = 2 y tan β = 3/4, ¿cuánto vale tan(α − β)?',
      datos: [D.tanR],
      solucion: [{ texto: 'En la resta, arriba se restan y abajo va 1 más el producto:', ecuacion: ['2 − 3/4 = 5/4', SEP, '1 + 2 · 3/4 = 5/2', SEP, 'tan(α − β) = 5/4 ÷ 5/2 = 1/2'] }],
      respuesta: ['tan(', AL, ' − ', BE, ') = ', dF('1/2')] },
    { nivel: 1, titulo: 'Setenta y cinco grados', enunciado: 'Calcula tan 75°, escribiendo 75° como 45° + 30°.',
      datos: [D.tanS, D.tanN, '(3 − √3)(3 + √3) = 6 y (3 + √3)² = 12 + 6√3.'],
      solucion: [{ texto: 'Con α = 45° y β = 30°:', ecuacion: ['tan 75° = (1 + √3/3)/(1 − √3/3)'] },
        { texto: 'Se multiplica arriba y abajo por 3, y se racionaliza:', ecuacion: ['tan 75° = (3 + √3)/(3 − √3) = 2 + √3'] }],
      respuesta: ['tan 75° = ', dF('2 + √3')] },
    { nivel: 1, titulo: 'La fórmula, al revés', enunciado: '¿Cuánto vale (tan 20° + tan 25°) / (1 − tan 20° tan 25°)?',
      datos: [D.tanS, D.tanN],
      solucion: [{ texto: 'Es el lado derecho de la fórmula, con α = 20° y β = 25°:', ecuacion: ['tan(20° + 25°) = tan 45° = 1'] }],
      respuesta: [dF('1')] },
    { nivel: 1, titulo: '¿Existe la tangente?', enunciado: 'Si tan α = 4 y tan β = 1/4, ¿cuánto vale tan(α + β)?',
      datos: [D.tanS, 'No se puede dividir entre 0.'],
      solucion: [{ texto: 'Primero el denominador:', ecuacion: ['1 − 4 · 1/4 = 0'] },
        { texto: 'El denominador es 0: la tangente de α + β no existe. Los dos giros juntos suman 90°.' }],
      respuesta: [dF('No existe')] },
    { nivel: 2, titulo: 'Quince grados', enunciado: 'Calcula tan 15°.',
      datos: [D.tanR, D.tanN, '(3 − √3)/(3 + √3) = 2 − √3, al racionalizar.'],
      solucion: [{ texto: '15° = 45° − 30°. En la resta, abajo va el más:', ecuacion: ['tan 15° = (1 − √3/3)/(1 + √3/3)'] },
        { texto: 'Se multiplica arriba y abajo por 3, y se racionaliza:', ecuacion: ['tan 15° = (3 − √3)/(3 + √3) = 2 − √3'] }],
      respuesta: ['tan 15° = ', dF('2 − √3')] },
    { nivel: 2, titulo: 'Hallar el segundo giro', enunciado: 'Si tan α = 1/2 y tan(α + β) = 3, ¿cuánto vale tan β?',
      datos: [D.tanR],
      solucion: [{ texto: 'β es lo que falta para llegar de α a α + β: β = (α + β) − α. Se usa la tangente de esa resta:', ecuacion: ['3 − 1/2 = 5/2', SEP, '1 + 3 · 1/2 = 5/2', SEP, 'tan β = 5/2 ÷ 5/2 = 1'] }],
      respuesta: ['tan ', BE, ' = ', dF('1')] },
    { nivel: 2, titulo: 'Desde el seno', enunciado: 'El ángulo α es agudo, con sen α = 3/5, y tan β = 1/7. ¿Cuánto vale tan(α + β)?',
      datos: [D.tanS, 'Un triángulo rectángulo de catetos 3 y 4 tiene hipotenusa 5.', 'En un triángulo rectángulo, el seno de un ángulo es su cateto opuesto entre la hipotenusa.', D.cateto],
      solucion: [{ texto: 'En el triángulo 3, 4 y 5, el cateto opuesto a α mide 3 y el adyacente, 4:', ecuacion: ['tan α = 3/4'] },
        { texto: 'Después, la fórmula:', ecuacion: ['3/4 + 1/7 = 25/28', SEP, '1 − 3/4 · 1/7 = 25/28', SEP, 'tan(α + β) = 1'] }],
      respuesta: ['tan(', AL, ' + ', BE, ') = ', dF('1')] },
    { nivel: 2, titulo: 'Una resta al revés', enunciado: '¿Cuánto vale (tan 70° − tan 10°) / (1 + tan 70° tan 10°)?',
      datos: [D.tanR, D.tanN],
      solucion: [{ texto: 'Arriba una resta y abajo 1 más el producto: es la tangente de una resta.', ecuacion: ['tan(70° − 10°) = tan 60° = √3'] }],
      respuesta: [dF('√3')] },
    { nivel: 2, titulo: 'La mancha sube', enunciado: 'Una lámpara alumbra una pared a 1 m: su mancha está a 0,5 m de altura. Gira hacia arriba un ángulo β, con tan β = 0,5. ¿A qué altura queda la mancha?',
      datos: [D.tanS, 'Con la pared a 1 m, la altura de la mancha en metros es la tangente del giro total.'],
      figura: figC(lampara(A12, 0, { rT: '0,5 m', alt: 'Una lámpara frente a una pared a 1 m, con la mancha a 0,5 m de altura; falta el segundo giro' })),
      solucion: [{ texto: 'La primera altura es tan α = 0,5. Con el segundo giro:', ecuacion: ['0,5 + 0,5 = 1', SEP, '1 − 0,5 · 0,5 = 0,75', SEP, 'tan(α + β) = 1 ÷ 0,75 ≈ 1,33'] },
        { texto: 'La mancha no subió otros 0,5 m: subió más.' }],
      respuesta: ['Queda a unos ', dF('1,33 m'), ' de altura'] },
    { nivel: 3, titulo: 'La antena sobre el edificio', enunciado: 'Un edificio de 12 m tiene encima una antena de 6 m. Desde un punto del suelo, a 12 m del edificio, ¿cuánto vale la tangente del ángulo θ con que se ve la antena?',
      alternativas: ['1/2', '1/5', '5', '1/3'],
      datos: [D.tanR, D.cateto, 'θ es el ángulo entre la visual a la punta de la antena y la visual a su base.'],
      solucion: [{ texto: 'La visual a la punta sube 18 m en 12 m; la visual a la base, 12 m en 12 m:', ecuacion: ['tan α = 18/12 = 3/2', SEP, 'tan β = 12/12 = 1'] },
        { texto: 'θ es la resta de esos dos ángulos:', ecuacion: ['tan θ = (3/2 − 1)/(1 + 3/2 · 1) = 1/2 ÷ 5/2 = 1/5'] },
        { texto: [neg('A'), ' resta las tangentes y olvida el denominador. ', neg('C'), ' divide al revés: 5/2 ÷ 1/2. ', neg('D'), ' divide la antena entre la altura total: 6/18.'] }],
      respuesta: [neg('B'), ': tan ', TH, ' = ', dF('1/5')] },
    { nivel: 3, titulo: 'En un cuadrado', enunciado: 'En un cuadrado, desde un vértice se trazan la diagonal y el segmento al punto medio de un lado opuesto. ¿Cuánto vale la tangente del ángulo θ entre los dos?',
      alternativas: ['1/2', '3', '1/3', '3/2'],
      datos: [D.tanR, D.cateto, 'La diagonal de un cuadrado forma 45° con sus lados, y tan 45° = 1.'],
      solucion: [{ texto: 'Con el lado igual a 2, el segmento al punto medio sube 1 mientras avanza 2: forma con el lado un ángulo de tangente 1/2. La diagonal forma 45°.' },
        { texto: 'θ es la resta:', ecuacion: ['tan θ = (1 − 1/2)/(1 + 1 · 1/2) = 1/2 ÷ 3/2 = 1/3'] },
        { texto: [neg('A'), ' resta las tangentes y olvida el denominador. ', neg('B'), ' divide al revés: 3/2 ÷ 1/2. ', neg('D'), ' suma las tangentes, 1 + 1/2, y olvida el denominador.'] }],
      respuesta: [neg('C'), ': tan ', TH, ' = ', dF('1/3')] },
    { nivel: 3, titulo: 'Dos ángulos que suman 45°', enunciado: 'Si α + β = 45°, ¿cuánto vale E = (1 + tan α)(1 + tan β)?',
      alternativas: ['1', '3', '4', '2'],
      datos: [D.tanS, 'tan 45° = 1.'],
      solucion: [{ texto: 'Como tan(α + β) = 1, el numerador y el denominador de la fórmula son iguales:', ecuacion: ['tan α + tan β = 1 − tan α tan β'] },
        { texto: 'Se desarrolla E y se reemplaza esa suma:', ecuacion: ['E = 1 + tan α + tan β + tan α tan β', SEP, 'E = 1 + 1 − tan α tan β + tan α tan β = 2'] },
        { texto: [neg('A'), ' se queda con tan 45°. ', neg('B'), ' toma tan α + tan β = 1 y tan α tan β = 1. ', neg('C'), ' toma cada tangente como 1: 2 · 2.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('2')] },
    { nivel: 3, titulo: '¿Cuánto mide la resta?', enunciado: 'Los ángulos α y β son agudos, tan α = 3 y tan β = 1/2. ¿Cuánto mide α − β?',
      alternativas: ['45°', '30°', '60°', '15°'],
      datos: [D.tanR, D.tanN],
      solucion: [{ texto: 'Primero la tangente de la resta:', ecuacion: ['tan(α − β) = (3 − 1/2)/(1 + 3 · 1/2) = 5/2 ÷ 5/2 = 1'] },
        { texto: 'α − β está entre −90° y 90°, y el único ángulo de ese tramo con tangente 1 es 45°.' },
        { texto: [neg('B'), ' y ', neg('C'), ' leen 1 como la tangente de otro notable. ', neg('D'), ' resta 45° − 30° sin calcular nada.'] }],
      respuesta: [neg('A'), ': ', AL, ' − ', BE, ' = ', dF('45°')] },
    { nivel: 3, titulo: 'El letrero sobre el muro', enunciado: 'Un muro de 4 m tiene encima un letrero de 6 m de alto. Desde un punto del suelo, a 5 m del muro, ¿cuánto vale la tangente del ángulo θ con que se ve el letrero?',
      alternativas: ['6/5', '13/6', '3/5', '14/5', '6/13'],
      datos: [D.tanR, D.cateto, 'θ es el ángulo entre la visual al borde de arriba del letrero y la visual a su borde de abajo.'],
      solucion: [{ texto: 'La visual al borde de arriba sube 10 m en 5 m; la del borde de abajo, 4 m en 5 m:', ecuacion: ['tan α = 10/5 = 2', SEP, 'tan β = 4/5'] },
        { texto: 'θ es la resta de esos dos ángulos:', ecuacion: ['tan θ = (2 − 4/5)/(1 + 2 · 4/5) = 6/5 ÷ 13/5 = 6/13'] },
        { texto: [neg('A'), ' resta las tangentes y olvida el denominador. ', neg('B'), ' divide al revés. ', neg('C'), ' divide el letrero entre la altura total: 6/10. ', neg('D'), ' suma las tangentes: 2 + 4/5.'] }],
      respuesta: [neg('E'), ': tan ', TH, ' = ', dF('6/13')] },
  ];
  // El mural visto desde abajo: las dos visuales, sus ángulos α y β con la horizontal y θ entre ellas (lector en frío,
  // 10 dic: sin dibujo, θ no se ligaba con α − β). No está a escala.
  const FIG_M3 = (() => {
    const ex = 40, ey = 200, wx = 290, yb = 150, yt = 40, d = wx - ex, ab = Math.atan2(ey - yb, d), at = Math.atan2(ey - yt, d);
    const arcoM = (r, a1, a2, c) => `<path d="M${r1(ex + r * Math.cos(a1))} ${r1(ey - r * Math.sin(a1))}A${r} ${r} 0 0 0 ${r1(ex + r * Math.cos(a2))} ${r1(ey - r * Math.sin(a2))}" fill="none" style="stroke:var(--c-${c})" stroke-width="3"/>`;
    const txtA = (r, ang, t) => txtM(ex + r * Math.cos(ang), ey - r * Math.sin(ang) + 5, t, { c: 'h' });
    return { svg: svgM('0 0 340 240', `${linM(wx, 10, wx, 230, { w: 4 })}${linM(wx - 2, yt, wx - 2, yb, { w: 9 })}${linM(ex, ey, wx, ey, { d: true, w: 1.5 })}
      ${linM(ex, ey, wx, yt, { w: 2 })}${linM(ex, ey, wx, yb, { w: 2 })}<circle cx="${ex}" cy="${ey}" r="6" style="fill:currentColor"/>
      ${arcoM(150, 0, ab, 'h')}${arcoM(95, 0, at, 'h')}${arcoM(205, ab, at, 'h')}
      ${txtA(170, ab / 2, 'β')}${txtA(112, at - 0.04, 'α')}${txtA(225, (ab + at) / 2, 'θ')}${txtM(wx - 12, (yt + yb) / 2, 'mural', { a: 'end', fs: 14 })}${txtM(ex, ey + 26, 'ojos', { fs: 14 })}`),
      alt: 'El mural en la pared, visto desde abajo: la visual a su borde de arriba sube un ángulo α y la de su borde de abajo, un ángulo β; el mural se ve con el ángulo θ que queda entre las dos. No está a escala' };
  })();
  const MUNDO3 = {
    hecho: 'Un cuadro alto se ve más chico desde muy cerca',
    figura: FIG_M3,
    parrafos: [
      'En 1471, el astrónomo Regiomontano preguntó desde qué distancia se ve más grande una vara colgada en lo alto. La pregunta vale para un mural, una pantalla o un arco de fútbol visto desde la banda: muy lejos se ve chico, y pegado a la pared, también.',
      ['La visual al borde de arriba sube un ángulo α y la del borde de abajo, β. El cuadro se ve con el ángulo entre las dos, θ = α − β, y su tangente sale de la fórmula de la resta:',
        { linea: ['tan ', TH, ' = ', { frac: [[dO('tan '), AL, ' − ', dO('tan '), BE], ['1 + ', dO('tan '), AL, ' ', dO('tan '), BE]] }] },
        'Al acercarse, las dos tangentes crecen, pero su producto, que está en el denominador, crece más rápido que su resta.'],
    ],
    pregunta: {
      texto: 'Un mural tiene su borde de abajo a 1 m sobre tus ojos y el de arriba, a 4 m. Si estás a 2 m de la pared, ¿cuánto vale la tangente del ángulo con que lo ves?',
      opciones: [
        { id: 'c', texto: '3/4', correcta: true },
        { id: 'resta', texto: '3/2', error: 'TR16', siFuera: 'Restaste las dos tangentes: 2 − 1/2 = 3/2. Falta dividir entre 1 más su producto, que aquí vale 2.' },
        { id: 'suma', texto: '5/2', error: 'COMP-SIGNO', siFuera: 'Sumaste las dos tangentes: 2 + 1/2 = 5/2. El ángulo con que ves el mural es una resta, y lleva su denominador.' },
      ],
      porque: 'La visual de arriba tiene tangente 4/2 = 2 y la de abajo, 1/2. La resta da 3/2 y el denominador, 1 + 2 · 1/2 = 2: la tangente es 3/4.',
    },
    fuente: 'Problema de Regiomontano (1471); H. Dörrie, «100 Great Problems of Elementary Mathematics», Dover, 1965.',
  };
  // «Ahora tú» de la idea 3. Tangentes como fracciones exactas.
  const TANS = [[1, 2], [1, 3], [2, 1], [3, 1], [1, 4], [3, 4], [2, 3], [1, 5], [3, 2], [4, 3], [2, 5], [1, 7], [5, 1], [3, 5]].map(([p, q]) => R(p, q));
  const tanC = (op, x, y) => { const den = (op === '+' ? rR : rS)(UNO, rM(x, y)); return den[0] === 0 ? null : rD((op === '+' ? rS : rR)(x, y), den); };
  const cuentaTan = (op, x, y, tot, nombre) => { const num = (op === '+' ? rS : rR)(x, y), den = (op === '+' ? rR : rS)(UNO, rM(x, y));
    return [`${rT(x)} ${op} ${rP(y)} = ${rT(num)}`, SEP, `1 ${otroOp(op)} ${rT(x)} · ${rP(y)} = ${rT(den)}`, SEP, `${nombre} = ${rT(num)} ÷ ${rP(den)} = `, dF(rT(tot))]; };
  function distrTan(op, x, y, ok) {
    const num = (op === '+' ? rS : rR)(x, y), den = (op === '+' ? rR : rS)(UNO, rM(x, y)), denMal = (op === '+' ? rS : rR)(UNO, rM(x, y));
    return [
      { id: 'reparte', texto: rT(num), error: 'TR16', siFuera: `${op === '+' ? 'Sumaste' : 'Restaste'} las dos tangentes: ${rT(x)} ${op} ${rP(y)} = ${rT(num)}. Falta dividir entre el denominador, 1 ${otroOp(op)} ${rT(x)} · ${rP(y)}.` },
      denMal[0] !== 0 && { id: 'den', texto: rT(rD(num, denMal)), error: 'COMP-DENSIGNO', siFuera: `El numerador, ${rT(num)}, está bien. Pero el denominador lleva el signo contrario al de arriba: 1 ${otroOp(op)} ${rT(x)} · ${rP(y)}.` },
      ok[0] !== 0 && { id: 'invierte', texto: rT(rD(den, num)), error: 'COMP-INVIERTE', siFuera: `Las dos cuentas están bien, pero dividiste al revés: va ${rT(num)} entre ${rT(den)}.` },
      { id: 'prod', texto: rT(rM(x, y)), error: 'COMP-PROD', siFuera: `Multiplicaste las dos tangentes. El producto ${rT(rM(x, y))} va solo en el denominador de la fórmula.` },
    ];
  }
  function casoTan(rr) {
    const op = rr.uno(['+', '−']), x = rr.uno(TANS); let y = rr.uno(TANS);
    const ok = tanC(op, x, y);
    if (!ok || rT(x) === rT(y) || ok[1] > 60) return null;
    return {
      pregunta: [`Si tan α = ${rT(x)} y tan β = ${rT(y)}, ¿cuánto vale tan(α ${op} β)?`],
      datos: [op === '+' ? D.tanS : D.tanR],
      opciones: opcionesAC(rT(ok), distrTan(op, x, y, ok)),
      solucion: { texto: `Arriba, la ${op === '+' ? 'suma' : 'resta'} de las tangentes; abajo, 1 ${op === '+' ? 'menos' : 'más'} su producto.`, ecuacion: cuentaTan(op, x, y, ok, `tan(α ${op} β)`) },
    };
  }
  // Hallar tan β desde tan α y tan(α + β): β = (α + β) − α.
  function casoTanInv(rr) {
    const x = rr.uno(TANS), t = rr.uno(TANS), ok = tanC('−', t, x);
    if (!ok || ok[0] <= 0 || rT(x) === rT(t) || ok[1] > 60) return null;
    return {
      pregunta: [`Si tan α = ${rT(x)} y tan(α + β) = ${rT(t)}, ¿cuánto vale tan β?`],
      datos: [D.tanR, 'β = (α + β) − α.'],
      opciones: opcionesAC(rT(ok), distrTan('−', t, x, ok)),
      solucion: { texto: 'β es la resta de α + β menos α: se usa la tangente de una resta.', ecuacion: cuentaTan('−', t, x, ok, 'tan β') },
    };
  }
  // El ángulo con que se ve un objeto puesto sobre otro (examen): tan θ = tan(α − β).
  const VISTAS = [['un edificio', 'una antena', 'la antena'], ['un muro', 'un letrero', 'el letrero'], ['una torre', 'un tanque de agua', 'el tanque'], ['un poste', 'un panel', 'el panel']];
  function casoVista(rr) {
    const [base, encima, corto] = rr.uno(VISTAS), d = rr.uno([4, 5, 6, 8, 10, 12]), h = rr.uno([3, 4, 6, 8, 9, 10, 12]), e = rr.uno([2, 3, 4, 5, 6]);
    const x = R(h + e, d), y = R(h, d), ok = tanC('−', x, y);
    if (!ok || ok[1] > 99) return null;
    return {
      pregunta: [`Sobre ${base} de ${h} m hay ${encima} de ${e} m de alto. Desde un punto del suelo, a ${d} m, ¿cuánto vale la tangente del ángulo θ con que se ve ${corto}?`],
      datos: [D.tanR, D.cateto, 'θ es el ángulo entre las visuales a lo más alto y a lo más bajo del objeto.'],
      opciones: opcionesAC(rT(ok), distrTan('−', x, y, ok).concat([{ id: 'razon', texto: rT(R(e, h + e)), error: 'COMP-RAZON', siFuera: `Dividiste los ${e} m entre la altura total. El ángulo sale de dos visuales: tan α = ${rT(x)} y tan β = ${rT(y)}.` }])),
      solucion: { texto: `La visual de arriba sube ${h + e} m en ${d} m y la de abajo, ${h} m: tan α = ${rT(x)} y tan β = ${rT(y)}. θ = α − β.`, ecuacion: cuentaTan('−', x, y, ok, 'tan θ') },
    };
  }
  const RES3 = [['+', R(1, 2), R(1, 5)], ['−', R(3), R(1, 3)], ['+', R(2, 3), R(1, 4)], ['−', R(5), R(2, 3)], ['+', R(3, 4), R(2, 5)], ['−', R(4, 3), R(1, 2)], ['+', R(1, 3), R(1, 7)], ['−', R(2), R(1, 5)]];
  function resuelveTan(op, x, y) {
    const ok = tanC(op, x, y);
    return {
      enunciado: ['Una lámpara gira ', AL, ', con tan ', AL, ` = ${rT(x)}, y después ${op === '+' ? 'sube' : 'baja'} `, BE, ', con tan ', BE, ` = ${rT(y)}. ¿Cuánto vale tan(`, AL, ` ${op} `, BE, ')?'],
      datos: [op === '+' ? D.tanS : D.tanR, 'Con la pared a 1 m, la altura de la mancha en metros es la tangente del giro total.'],
      pasos: [
        { tipo: 'pide', texto: [`Piden la tangente del giro total: la altura de la mancha en la pared, en metros.`] },
        { tipo: 'datos', texto: [`Las tangentes de los dos giros: ${rT(x)} y ${rT(y)}. El segundo ${op === '+' ? 'sube: se suma' : 'baja: se resta'}.`] },
        { tipo: 'regla', texto: [`La tangente de una ${op === '+' ? 'suma' : 'resta'} lleva denominador, con el signo contrario al de arriba:`], ecuacion: ['tan(α ' + op + ' β) = ', { frac: ['tan α ' + op + ' tan β', '1 ' + (op === '+' ? '−' : '+') + ' tan α tan β'] }] },
        { tipo: 'cuentas', texto: ['Primero el numerador, después el denominador y al final la división:'], ecuacion: cuentaTan(op, x, y, ok, `tan(α ${op} β)`) },
        { tipo: 'sentido', texto: [op === '+' ? `La mancha queda más arriba que la suma de las dos alturas sueltas, ${rT(rS(x, y))}.` : `La mancha bajó, pero no queda a ${rT(rR(x, y))}, la resta de las dos alturas sueltas.`] },
      ],
      respuesta: ['tan(', AL, ` ${op} `, BE, ') = ', dF(rT(ok))],
    };
  }

  const tangenteSuma = {
    id: 'tangente-suma',
    titulo: 'La tangente y su denominador',
    pregunta: '¿Cómo se calcula la tangente de una suma o de una resta?',
    temas: ['Tangente de la suma y de la diferencia', 'Ángulo de observación'],
    pieza: 'trig-ct',
    aprendizaje: 'tan(α ± β) = (tan α ± tan β) / (1 ∓ tan α tan β); si el denominador da 0, la tangente del total no existe.',
    actividad: 'Girar dos veces una lámpara y seguir su mancha en la pared.',
    lee: {
      tarjetas: [
        { titulo: 'La lámpara y la pared', texto: 'Una lámpara en O alumbra una pared que está a 1 m. Cuando el haz gira un ángulo hacia arriba, la mancha T sube. Su altura, en metros, es la tangente de ese ángulo.',
          pieza: 'trig-ct', dibujo: { datos: lampara(35, 0, { ra: '35°' }), estado: {} } },
        { titulo: 'Dos giros seguidos', texto: ['El haz gira ', AL, ' y, desde ahí, ', BE, ' más. La mancha queda a la altura tan(', AL, ' + ', BE, '): la tangente de la suma.'] },
        { titulo: 'Una fracción', texto: 'La tangente es el seno entre el coseno. En una fracción, el número de abajo es el denominador, y nunca puede valer 0.', ecuacion: ['tan x = sen x / cos x'] },
        { titulo: 'Qué mirar al jugar', texto: ['Junto a la pared hay una torre con las dos alturas sueltas, tan ', AL, ' y tan ', BE, '. Compárala con la altura real de la mancha.'] },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'El haz gira α y después β. La mancha T marca la tangente del giro total; la torre apila las dos tangentes sueltas.',
      mision: {
        texto: 'Deja la mancha T a 1 m de altura con los dos giros.',
        logrado: val => val.a + val.b === 45,
        bien: 'Con 45° en total, la mancha está a 1 m. La torre no llega.',
      },
      voz: '¿La mancha queda donde termina la torre?',
      leyenda: [
        { s: AL, t: 'el primer giro del haz' },
        { s: BE, t: 'el segundo giro' },
        { s: dO('T'), t: 'la mancha: su altura es la tangente' },
        { s: 'torre', t: 'tan α y tan β, apiladas' },
      ],
      controles: [
        { id: 'a', etiqueta: 'primer giro α', color: 'c-h', min: 10, max: 30, paso: 5, inicio: 10, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'segundo giro β', color: 'c-h', min: 10, max: 30, paso: 5, inicio: 15, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: lampara(val.a, val.b, { torre: true }), estado: {} }),
      lectura: val => lectura3(val.a, val.b),
      minimo: 3,
    },
    predice: {
      pregunta: ['El haz gira ', AL, ' = 60° y después ', BE, ' = 30°. Cada giro, solo, deja su mancha: a 1,73 m y a 0,58 m. Con los dos giros seguidos, ¿dónde cae la mancha?'],
      datos: ['tan 60° = √3 ≈ 1,73 y tan 30° = √3/3 ≈ 0,58.', 'La pared está a 1 m de la lámpara y es vertical.'],
      voz: 'Piensa hacia dónde apunta el haz al final.',
      opciones: [
        { id: 'c', texto: 'En ningún lado: el haz no la toca', correcta: true },
        { id: 'suma', texto: 'A unos 2,31 m: la suma de las dos', error: 'TR16', siFuera: 'Sumaste las dos alturas sueltas: 1,73 + 0,58 = 2,31. Pero el giro total es 90°: el haz apunta hacia arriba, paralelo a la pared.' },
        { id: 'alto', texto: 'Muy arriba, pero sí cae en la pared', error: 'COMP-DOMINIO', siFuera: 'Cerca de 90° la mancha sí está muy arriba. Pero en 90° justos el haz es paralelo a la pared y ya no la toca.' },
      ],
      dibujo: { datos: lampara(60, 0, { ra: 'α', rT: 'T: 1,73 m', alt: 'La lámpara con el haz girado 60°: la mancha T está a 1,73 m de altura; falta el segundo giro, de 30°' }), estado: {} },
      revelar: { datos: lampara(60, 30, { ra: '60°', rb: '30°', alt: 'Con 60° y 30° el haz apunta hacia arriba, paralelo a la pared: no hay mancha' }), estado: {} },
      coincide: 'Coincide: con 90° en total, el haz sube paralelo a la pared. No hay mancha: la tangente no existe.',
      noCoincide: 'Revisemos: 60° + 30° = 90°. El haz apunta hacia arriba, paralelo a la pared, y no la toca.',
    },
    mira: {
      haz: ['Divide entre cos α cos β', 'Mira el denominador', 'Prueba con 60° y 30°', 'Gira β al revés'],
      pieza: 'trig-ct',
      datos: MIRA3,
      voz: 'La tangente se arma dividiendo el seno entre el coseno.',
      pasos: [
        { estado: {}, texto: 'La tangente de la suma es el seno de la suma entre el coseno de la suma.', ecuacion: ['tan(', AL, ' + ', BE, ') = ', { frac: [['sen ', AL, ' cos ', BE, ' + cos ', AL, ' sen ', BE], ['cos ', AL, ' cos ', BE, ' − sen ', AL, ' sen ', BE]] }] },
        { estado: {}, texto: 'Se divide cada término, arriba y abajo, entre cos α cos β. Cada seno entre su coseno se vuelve una tangente.', ecuacion: ['tan(', AL, ' + ', BE, ') = ', { frac: [['tan ', AL, ' + tan ', BE], ['1 − tan ', AL, ' tan ', BE]] }] },
        { estado: {}, texto: 'En el dibujo, las tangentes de los giros son 1/2 y 1/3. El denominador es menor que 1: por eso la mancha queda más arriba que la torre.', ecuacion: ['1/2 + 1/3 = 5/6', SEP, '1 − 1/2 · 1/3 = 5/6', SEP, 'tan(', AL, ' + ', BE, ') = 5/6 ÷ 5/6 = 1'] },
        { estado: {}, texto: 'Con 60° y 30°, el producto de las tangentes es 1 y el denominador da 0: no se puede dividir, y la tangente de 90° no existe.', ecuacion: ['1 − √3 · √3/3 = 1 − 1 = 0'] },
        { estado: {}, texto: 'Para una resta, β gira al revés y su tangente cambia de signo: cambian los dos signos de la fórmula.', ecuacion: ['tan(', AL, ' − ', BE, ') = ', { frac: [['tan ', AL, ' − tan ', BE], ['1 + tan ', AL, ' tan ', BE]] }] },
      ],
    },
    regla: {
      texto: 'La tangente de una suma es la suma de las tangentes dividida entre 1 menos su producto. En la resta cambian los dos signos. El denominador decide: si da 0, el giro total apunta paralelo a la pared y su tangente no existe.',
      ecuacion: ['tan(', AL, ' ± ', BE, ') = ', { frac: [[dO('tan '), AL, ' ± ', dO('tan '), BE], ['1 ∓ ', dO('tan '), AL, ' ', dO('tan '), BE]] }, SEP, { frac: ['1/2 + 1/3', '1 − 1/2 · 1/3'] }, ' = ', { frac: ['5/6', '5/6'] }, ' = ', dF('1')],
      condicion: 'tan α y tan β existen, y el denominador no vale 0. En «±» y «∓» se lee arriba con arriba.',
      voz: 'Arriba un signo; abajo, el contrario.',
      dibujo: { pieza: 'trig-ct', datos: MIRA3, estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelveTan(...ciclo(RES3, sem)) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'Calcula primero el denominador: si da 0, no hay tangente.',
      generar(sem) { return sinRepetir(ciclo([casoTan, casoTanInv, casoVista], sem), sem, tangenteSuma); },
    },
  };

  // ======================= Idea 4: tres ángulos que suman 180° =======================
  // Cambia: los ángulos A y B del banderín (30° a 80°). · Permanece: A + B + C = 180°. · Progresa: la suma y el producto
  // de las tres tangentes, que coinciden. · Se reserva: hallar una tangente desde las otras dos (la predicción) y el
  // porqué (Mira). · Debe verse: que la igualdad vale en todos los banderines, salvo con un ángulo recto.
  const VB = { x: [-0.55, 2.55], y: [-0.5, 2.45] };
  function banderin(A, B, o = {}) {
    const c = 2, tA = TG(A), tB = TG(B), x0 = c * tB / (tA + tB), y0 = x0 * tA, k = Math.min(1, 2 / y0), ox = (2 - c * k) / 2;
    // Cuelga de un cordel (lector en frío, 10 dic: con un palito abajo se leía como un eje): A y B arriba, en el cordel,
    // y C abajo; a los lados, dos banderines vecinos cortados.
    const H = 2, pA = [ox, H], pB = [ox + c * k, H], pC = [ox + x0 * k, H - y0 * k], r = o.r || ['A', 'B', 'C'];
    const vecino = (x1, x2) => [{ de: [x1, H], a: [(x1 + x2) / 2, H - 0.6], grosor: 'contorno' }, { de: [(x1 + x2) / 2, H - 0.6], a: [x2, H], grosor: 'contorno' }];
    return { ventana: VB, ejes: false, nombres: ['', ''], numeros: 0,
      segmentos: [{ de: [-0.55, H], a: [2.55, H], grosor: 'contorno' }, ...vecino(-0.75, -0.2), ...vecino(2.2, 2.75),
        { de: pA, a: pB }, { de: pB, a: pC }, { de: pC, a: pA }],
      arcos: [arco(-A, 0, 0.3, r[0], { cx: pA[0], cy: pA[1] }), arco(180, 180 + B, 0.3, r[1], { cx: pB[0], cy: pB[1] }), arco(B, 180 - A, 0.26, r[2], { cx: pC[0], cy: pC[1] })],
      alt: o.alt || `Un banderín triangular con ángulos A = ${fx(A, 0)}°, B = ${fx(B, 0)}° y C = ${fx(180 - A - B, 0)}°` };
  }
  function lectura4(A, B) {
    const Cg = 180 - A - B;
    if (Cg === 90) return ['C mide 90°: tan ', dH('C'), ' no existe'];
    const s = TG(A) + TG(B) + TG(Cg), p = TG(A) * TG(B) * TG(Cg);
    return [`suma de tangentes ≈ ${fx(s)}; producto ≈ ${fx(p)}`];
  }
  const A2 = Math.atan(2) * 180 / PI, A3 = Math.atan(3) * 180 / PI;
  const MIRA4 = banderin(A2, A3, { alt: 'Un banderín triangular con tan A = 2, tan B = 3 y tan C = 1: el ángulo C mide 45°' });
  const D4 = { tri: 'Los ángulos de un triángulo suman 180°.' };
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'La tercera tangente', enunciado: 'En un triángulo ABC, tan A = 1 y tan B = 2. ¿Cuánto vale tan C?',
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'La suma de las tres tangentes es igual a su producto. Con t = tan C:', ecuacion: ['1 + 2 + t = 1 · 2 · t', SEP, '3 + t = 2t', SEP, 't = 3'] }],
      respuesta: ['tan ', dH('C'), ' = ', dF('3')] },
    { nivel: 1, titulo: 'Del producto a la suma', enunciado: 'En un triángulo ABC, tan A · tan B · tan C = 6. ¿Cuánto vale tan A + tan B + tan C?',
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'En todo triángulo sin ángulo recto, la suma de las tres tangentes vale lo mismo que su producto.' }],
      respuesta: ['La suma vale ', dF('6')] },
    { nivel: 1, titulo: 'Tres ángulos que suman 90°', enunciado: 'Si A + B + C = 90°, tan A = 1/3 y tan B = 1/4, ¿cuánto vale tan C?',
      datos: [D.tres90],
      solucion: [{ texto: 'Los productos de a dos suman 1. Con t = tan C:', ecuacion: ['1/3 · 1/4 + 1/4 · t + t · 1/3 = 1', SEP, '1/12 + 7t/12 = 1', SEP, 't = 11/7'] }],
      respuesta: ['tan ', dH('C'), ' = ', dF('11/7')] },
    { nivel: 1, titulo: 'El triángulo equilátero', enunciado: 'En un triángulo equilátero, cada ángulo mide 60°. Comprueba que la suma de sus tres tangentes es igual a su producto.',
      datos: ['tan 60° = √3.', '√3 · √3 = 3.'],
      solucion: [{ texto: 'La suma y el producto:', ecuacion: ['√3 + √3 + √3 = 3√3', SEP, '√3 · √3 · √3 = 3√3'] }],
      respuesta: ['Las dos valen ', dF('3√3')] },
    { nivel: 1, titulo: 'Con ángulos notables', enunciado: 'Un triángulo tiene ángulos de 45°, 60° y 75°. ¿Cuánto vale la suma de sus tres tangentes?',
      datos: [D.tres180, 'tan 45° = 1, tan 60° = √3 y tan 75° = 2 + √3.'],
      solucion: [{ texto: 'Se puede sumar directamente:', ecuacion: ['1 + √3 + 2 + √3 = 3 + 2√3'] },
        { texto: 'El producto da lo mismo: √3 · (2 + √3) = 2√3 + 3.' }],
      respuesta: ['La suma vale ', dF('3 + 2√3')] },
    { nivel: 2, titulo: '¿Cuánto mide el tercero?', enunciado: 'En un triángulo ABC, tan A = 5/2 y tan B = 7/3. ¿Cuánto mide el ángulo C?',
      datos: [D.tres180, D.tanN],
      solucion: [{ texto: 'Primero su tangente, con t = tan C:', ecuacion: ['5/2 + 7/3 + t = 35t/6', SEP, '29/6 = 29t/6', SEP, 't = 1'] },
        { texto: 'En un triángulo, el único ángulo con tangente 1 es 45°.' }],
      respuesta: [dH('C'), ' = ', dF('45°')] },
    { nivel: 2, titulo: 'Un ángulo obtuso', enunciado: 'En un triángulo ABC, tan A = 1/2 y tan B = 1/3. ¿Cuánto vale tan C?',
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'Con t = tan C:', ecuacion: ['1/2 + 1/3 + t = t/6', SEP, '5/6 = −5t/6', SEP, 't = −1'] },
        { texto: 'La tangente negativa dice que C es obtuso: mide 135°. A y B, juntos, suman solo 45°.' }],
      respuesta: ['tan ', dH('C'), ' = ', dF('−1')] },
    { nivel: 2, titulo: 'Con suma de 90°', enunciado: 'Si A + B + C = 90°, tan A = 1/4 y tan B = 2/5, ¿cuánto vale tan C?',
      datos: [D.tres90],
      solucion: [{ texto: 'Con t = tan C, los productos de a dos suman 1:', ecuacion: ['1/4 · 2/5 + 2t/5 + t/4 = 1', SEP, '1/10 + 13t/20 = 1', SEP, 't = 18/13'] },
        { texto: 'Sale positiva y mayor que 1: C es agudo y mide más de 45°.' }],
      respuesta: ['tan ', dH('C'), ' = ', dF('18/13')] },
    { nivel: 2, titulo: 'Por la tangente de la suma', enunciado: 'En un triángulo ABC, tan A = 2 y tan B = 5. Halla tan C con la tangente de A + B.',
      datos: [D.tanS, 'A + B = 180° − C, y tan(180° − C) = −tan C.'],
      solucion: [{ texto: 'La tangente de A + B:', ecuacion: ['tan(A + B) = (2 + 5)/(1 − 2 · 5) = −7/9'] },
        { texto: 'Esa tangente es la de 180° − C: la de C, con el signo cambiado.', ecuacion: ['tan C = 7/9'] }],
      respuesta: ['tan ', dH('C'), ' = ', dF('7/9')] },
    { nivel: 2, titulo: 'Suma y producto', enunciado: 'En un triángulo ABC, tan A = 2 y tan B = 4. ¿Cuánto vale tan A + tan B + tan C?',
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'Primero tan C, con t = tan C:', ecuacion: ['2 + 4 + t = 8t', SEP, '6 = 7t', SEP, 't = 6/7'] },
        { texto: 'La suma de las tres:', ecuacion: ['2 + 4 + 6/7 = 48/7'] }],
      respuesta: ['La suma vale ', dF('48/7')] },
    { nivel: 3, titulo: 'Tangentes en proporción', enunciado: 'En un triángulo, las tangentes de sus ángulos son t, 2t y 3t, con t positivo. ¿Cuánto vale t?',
      alternativas: ['1/2', '2', '1', '3'],
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'La suma es igual al producto:', ecuacion: ['t + 2t + 3t = t · 2t · 3t', SEP, '6t = 6t³', SEP, 't² = 1'] },
        { texto: 'Como t es positivo, t = 1: las tangentes son 1, 2 y 3.' },
        { texto: [neg('A'), ' y ', neg('B'), ' no cumplen: con 1/2 la suma es 3 y el producto, 3/4; con 2, son 12 y 48. ', neg('D'), ' toma la mayor tangente.'] }],
      respuesta: [neg('C'), ': t = ', dF('1')] },
    { nivel: 3, titulo: 'Un producto escondido', enunciado: 'En un triángulo ABC, tan A + tan B = 5 y tan C = 1. ¿Cuánto vale tan A · tan B?',
      alternativas: ['6', '5', '4', '1'],
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'La suma de las tres tangentes es 5 + 1 = 6, y es igual al producto de las tres:', ecuacion: ['tan A · tan B · 1 = 6', SEP, 'tan A · tan B = 6'] },
        { texto: [neg('B'), ' olvida sumar tan C. ', neg('C'), ' resta tan C en vez de sumarla. ', neg('D'), ' confunde el producto con tan C.'] }],
      respuesta: [neg('A'), ': ', dF('6')] },
    { nivel: 3, titulo: 'Suma de 90°, sin enteros', enunciado: 'Si A + B + C = 90°, tan A = 1/2 y tan B = 1/5, ¿cuánto vale tan C?',
      alternativas: ['7/10', '10/7', '7/9', '3/10', '9/7'],
      datos: [D.tres90],
      solucion: [{ texto: 'Con t = tan C:', ecuacion: ['1/2 · 1/5 + t/5 + t/2 = 1', SEP, '1/10 + 7t/10 = 1', SEP, 't = 9/7'] },
        { texto: [neg('A'), ' suma las dos tangentes. ', neg('B'), ' la invierte. ', neg('C'), ' usa la regla de 180° y le quita el signo: 7/10 ÷ 9/10. ', neg('D'), ' resta las tangentes: 1/2 − 1/5.'] }],
      respuesta: [neg('E'), ': tan ', dH('C'), ' = ', dF('9/7')] },
    { nivel: 3, titulo: 'Del ángulo a su seno', enunciado: 'En un triángulo ABC, tan A = 1/5 y tan B = 2/3. ¿Cuánto vale sen C?',
      alternativas: ['−1', '√2/2', '−√2/2', '1/2'],
      datos: [D.tres180, 'tan 45° = 1 y tan 135° = −1.', 'sen 45° = √2/2 y sen 135° = sen 45°.'],
      solucion: [{ texto: 'Con t = tan C:', ecuacion: ['1/5 + 2/3 + t = 2t/15', SEP, '13/15 = −13t/15', SEP, 't = −1'] },
        { texto: 'La tangente es negativa: C es obtuso y mide 135°. Su seno es positivo, como el de todo ángulo de un triángulo: sen 135° = √2/2.' },
        { texto: [neg('A'), ' responde la tangente, no el seno. ', neg('C'), ' le copia a la tangente el signo menos. ', neg('D'), ' toma C como 30°.'] }],
      respuesta: [neg('B'), ': sen ', dH('C'), ' = ', dF('√2/2')] },
    { nivel: 3, titulo: 'La suma completa', enunciado: 'En un triángulo ABC, tan A = 4 y tan B = 1. Calcula E = tan A + tan B + tan C.',
      alternativas: ['5/3', '5', '4', '20/3'],
      datos: [D.tres180, D4.tri],
      solucion: [{ texto: 'Con t = tan C:', ecuacion: ['4 + 1 + t = 4t', SEP, '5 = 3t', SEP, 't = 5/3'] },
        { texto: 'La suma es igual al producto, que se calcula más rápido:', ecuacion: ['E = 4 · 1 · 5/3 = 20/3'] },
        { texto: [neg('A'), ' se queda en tan C. ', neg('B'), ' suma solo las dos tangentes dadas. ', neg('C'), ' multiplica solo esas dos.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('20/3')] },
  ];
  const MUNDO4 = {
    hecho: 'Doscientas cifras de π con tres ángulos pequeños',
    parrafos: [
      'En 1844, el calculista alemán Zacharias Dase obtuvo las primeras 200 cifras decimales de π sin ninguna máquina, en unos dos meses de trabajo. Usó tres ángulos pequeños, A, B y C, con tangentes 1/2, 1/5 y 1/8, que suman 45° exactos.',
      ['Es lo mismo que en el banderín: tres ángulos con una suma conocida, que aquí es 45° y no 180°. La suma se comprueba con la tangente de una suma: primero se juntan A y B, y después se agrega C.',
        { linea: ['tan(', dH('A'), ' + ', dH('B'), ') = ', { frac: ['1/2 + 1/5', '1 − 1/2 · 1/5'] }, ' = 7/9'] },
        'Cada ángulo pequeño se podía calcular a mano con muchas cifras, y por eso la fórmula le servía.'],
    ],
    pregunta: {
      texto: 'A y B, juntos, tienen tangente 7/9. Al agregarles C, de tangente 1/8, ¿cuánto vale tan(A + B + C)?',
      opciones: [
        { id: 'c', texto: '1', correcta: true },
        { id: 'suma', texto: '65/72', error: 'TR16', siFuera: 'Sumaste las dos tangentes: 7/9 + 1/8 = 65/72. Falta dividir entre el denominador, que también vale 65/72.' },
        { id: 'prod', texto: '7/72', error: 'COMP-PROD', siFuera: 'Multiplicaste las dos tangentes. Ese producto va en el denominador: 1 − 7/72.' },
      ],
      porque: 'El numerador es 7/9 + 1/8 = 65/72 y el denominador, 1 − 7/72 = 65/72. La tangente de A + B + C es 1: los tres ángulos suman 45°.',
    },
    fuente: 'Z. Dase, «Der Kreis-Umfang für den Durchmesser 1…», Journal für die reine und angewandte Mathematik 27 (1844).',
  };
  // «Ahora tú» de la idea 4.
  const T4 = [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [4, 1], [5, 1], [2, 3], [5, 2], [4, 3], [3, 4]].map(([p, q]) => R(p, q));
  const tercera = (x, y) => { const den = rR(rM(x, y), UNO); return den[0] === 0 ? null : rD(rS(x, y), den); };   // triángulo: t = (x + y)/(xy − 1)
  const tercera90 = (x, y) => rD(rR(UNO, rM(x, y)), rS(x, y));   // suma 90°: t = (1 − xy)/(x + y)
  function casoTri(rr) {
    const x = rr.uno(T4), y = rr.uno(T4), ok = tercera(x, y);
    if (!ok || rT(x) === rT(y) || ok[1] > 40) return null;
    return {
      pregunta: [`En un triángulo ABC, tan A = ${rT(x)} y tan B = ${rT(y)}. ¿Cuánto vale tan C?`],
      datos: [D.tres180, D4.tri],
      opciones: opcionesAC(rT(ok), [
        { id: 'suma', texto: rT(rS(x, y)), error: 'TR16', siFuera: `Sumaste las dos tangentes: ${rT(x)} + ${rT(y)} = ${rT(rS(x, y))}. Esa suma, más tan C, es igual al producto de las tres.` },
        { id: 'prod', texto: rT(rM(x, y)), error: 'COMP-PROD', siFuera: `Multiplicaste las dos tangentes. Ese producto, por tan C, es igual a la suma de las tres.` },
        { id: 'supl', texto: rT(R(-ok[0], ok[1])), error: 'COMP-SUPLEMENTO', siFuera: 'Esa es la tangente de A + B. C es lo que falta para 180°: su tangente tiene el signo contrario.' },
        { id: 'noventa', texto: rT(tercera90(x, y)), error: 'COMP-CONDICION', siFuera: 'Usaste la regla de los ángulos que suman 90°. En un triángulo suman 180°: va la suma igual al producto.' },
      ]),
      solucion: { texto: 'Con t = tan C, la suma de las tres tangentes es igual a su producto.', ecuacion: [`${rT(x)} + ${rT(y)} + t = ${rT(rM(x, y))} · t`, SEP, 't = ', dF(rT(ok))] },
    };
  }
  function casoSumaTri(rr) {
    const x = rr.uno(T4), y = rr.uno(T4), t = tercera(x, y);
    if (!t || rT(x) === rT(y) || t[1] > 12) return null;
    const ok = rM(rM(x, y), t);
    return {
      pregunta: [`En un triángulo ABC, tan A = ${rT(x)} y tan B = ${rT(y)}. ¿Cuánto vale tan A + tan B + tan C?`],
      datos: [D.tres180, D4.tri],
      opciones: opcionesAC(rT(ok), [
        { id: 'dos', texto: rT(rS(x, y)), error: 'COMP-OMITE', siFuera: `Sumaste solo las dos tangentes dadas: ${rT(x)} + ${rT(y)} = ${rT(rS(x, y))}. Falta tan C, que sale de la regla.` },
        { id: 'solo', texto: rT(t), error: 'COMP-OMITE', siFuera: `Ese valor es tan C. Piden la suma de las tres tangentes.` },
        { id: 'prod2', texto: rT(rM(x, y)), error: 'COMP-PROD', siFuera: 'Multiplicaste solo las dos tangentes dadas. El producto que iguala a la suma es el de las tres.' },
        { id: 'supl', texto: rT(rR(rS(x, y), t)), error: 'COMP-SUPLEMENTO', siFuera: 'Tomaste tan C con el signo cambiado: esa es la tangente de A + B.' },
      ]),
      solucion: { texto: `Primero tan C = ${rT(t)}; la suma es igual al producto de las tres.`, ecuacion: [`${rT(x)} · ${rT(y)} · ${rP(t)} = `, dF(rT(ok))] },
    };
  }
  const T90 = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 4], [3, 5], [1, 7], [2, 7]].map(([p, q]) => R(p, q));
  function caso90(rr) {
    const x = rr.uno(T90), y = rr.uno(T90), ok = tercera90(x, y), mal = tercera(x, y);
    if (rT(x) === rT(y) || ok[1] > 40) return null;
    return {
      pregunta: [`Si A + B + C = 90°, tan A = ${rT(x)} y tan B = ${rT(y)}, ¿cuánto vale tan C?`],
      datos: [D.tres90],
      opciones: opcionesAC(rT(ok), [
        { id: 'suma', texto: rT(rS(x, y)), error: 'TR16', siFuera: `Sumaste las dos tangentes: ${rT(x)} + ${rT(y)} = ${rT(rS(x, y))}. La regla junta los productos de a dos, y suman 1.` },
        { id: 'inv', texto: rT(rD(UNO, ok)), error: 'COMP-INVIERTE', siFuera: 'Las cuentas están bien, pero dividiste al revés: va lo que falta para 1 entre la suma de las dos tangentes.' },
        mal && { id: 'ciento', texto: rT(R(Math.abs(mal[0]), mal[1])), error: 'COMP-CONDICION', siFuera: 'Usaste la regla de los ángulos que suman 180°. Aquí suman 90°: los productos de a dos suman 1.' },
        { id: 'falta', texto: rT(rR(UNO, rM(x, y))), error: 'COMP-OMITE', siFuera: `Ese valor es lo que le falta a tan A · tan B para llegar a 1. Falta dividirlo entre ${rT(rS(x, y))}.` },
      ]),
      solucion: { texto: 'Con t = tan C, los productos de a dos suman 1.', ecuacion: [`${rT(rM(x, y))} + ${rT(rS(x, y))} · t = 1`, SEP, 't = ', dF(rT(ok))] },
    };
  }
  const RES4 = [[R(2), R(3, 2)], [R(3), R(5)], [R(1), R(4)], [R(5, 2), R(2)], [R(4, 3), R(3)], [R(2, 3), R(5)], [R(3), R(3, 4)], [R(1), R(5)]];
  function resuelveTri(x, y) {
    const ok = tercera(x, y), s = rS(x, y), p = rM(x, y);
    return {
      enunciado: ['Un banderín triangular tiene ángulos ', dH('A'), ', ', dH('B'), ' y ', dH('C'), `, con tan `, dH('A'), ` = ${rT(x)} y tan `, dH('B'), ` = ${rT(y)}. ¿Cuánto vale tan `, dH('C'), '?'],
      datos: [D.tres180, D4.tri],
      pasos: [
        { tipo: 'pide', texto: ['Piden la tangente del tercer ángulo del banderín.'] },
        { tipo: 'datos', texto: [`Las otras dos tangentes, ${rT(x)} y ${rT(y)}, y un dato que no está escrito: los tres ángulos suman 180°.`] },
        { tipo: 'regla', texto: ['Con esa suma, las tres tangentes sumadas dan lo mismo que multiplicadas:'], ecuacion: ['tan A + tan B + tan C = tan A · tan B · tan C'] },
        { tipo: 'cuentas', texto: ['Se llama t a tan C y se despeja:'], ecuacion: [`${rT(s)} + t = ${rT(p)} · t`, SEP, `${rT(s)} = ${rT(rR(p, UNO))} · t`, SEP, 't = ', dF(rT(ok))] },
        { tipo: 'sentido', texto: [ok[0] > 0 ? 'La tangente salió positiva: C es agudo, como A y B.' : 'La tangente salió negativa: C es obtuso.'] },
      ],
      respuesta: ['tan ', dH('C'), ' = ', dF(rT(ok))],
    };
  }

  const tresAngulos = {
    id: 'tres-angulos',
    titulo: 'Tres ángulos que suman 180°',
    pregunta: '¿Qué tienen de especial las tangentes de los ángulos de un triángulo?',
    temas: ['Suma de tres ángulos', 'Identidades condicionales'],
    pieza: 'trig-pos',
    aprendizaje: 'Si A + B + C = 180°, la suma de las tres tangentes es su producto; si suman 90°, los productos de a dos suman 1.',
    actividad: 'Cambiar los ángulos de un banderín triangular y comparar dos cuentas con sus tangentes.',
    lee: {
      tarjetas: [
        { titulo: 'Un banderín', texto: 'El banderín del dibujo es un triángulo de cartulina que cuelga de un cordel. Sus tres ángulos se llaman A, B y C. Como en todo triángulo, suman 180°: si conoces dos, el tercero ya está decidido.',
          pieza: 'trig-pos', dibujo: { datos: banderin(50, 70), estado: {} } },
        { titulo: 'Una condición', texto: 'Una igualdad que vale solo cuando los ángulos cumplen un requisito, como sumar 180°, es una identidad condicional. Fuera de esa condición puede fallar.' },
        { titulo: 'Qué mirar al jugar', texto: 'La lectura hace dos cuentas con las tangentes de los tres ángulos: su suma y su producto. Cambia el banderín y compáralas.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Elige los ángulos A y B del banderín; C es lo que falta para 180°. Abajo ves dos cuentas con sus tres tangentes.',
      mision: {
        texto: 'Arma el banderín que tiene sus tres tangentes iguales.',
        logrado: val => val.A === 60 && val.B === 60,
        bien: 'Tres ángulos de 60°: cada tangente vale √3, cerca de 1,73.',
      },
      voz: '¿Qué pasa con la suma y con el producto?',
      leyenda: [
        { s: dH('A'), t: 'el ángulo de la izquierda' },
        { s: dH('B'), t: 'el ángulo de la derecha' },
        { s: dH('C'), t: 'el de abajo: lo que falta para 180°' },
      ],
      controles: [
        { id: 'A', etiqueta: 'ángulo A', color: 'c-h', min: 30, max: 80, paso: 5, inicio: 50, unidad: '°', decimales: 0 },
        { id: 'B', etiqueta: 'ángulo B', color: 'c-h', min: 30, max: 80, paso: 5, inicio: 70, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: banderin(val.A, val.B), estado: {} }),
      lectura: val => lectura4(val.A, val.B),
      minimo: 3,
    },
    predice: {
      pregunta: ['En otro banderín, tan ', dH('A'), ' = 2 y tan ', dH('B'), ' = 3. ¿Cuánto vale tan ', dH('C'), '?'],
      datos: ['Los ángulos de un triángulo suman 180°.'],
      voz: 'Usa lo que viste en las dos cuentas del juego.',
      opciones: [
        { id: 'c', texto: '1', correcta: true },
        { id: 'suma', texto: '5', error: 'TR16', siFuera: 'Sumaste las dos tangentes: 2 + 3 = 5. Pero entonces la suma de las tres sería 10 y su producto, 30: no coinciden.' },
        { id: 'prod', texto: '6', error: 'COMP-PROD', siFuera: 'Multiplicaste las dos tangentes. Con 6, la suma de las tres sería 11 y su producto, 36: no coinciden.' },
        { id: 'supl', texto: '−1', error: 'COMP-SUPLEMENTO', siFuera: 'Con −1, la suma sería 4 y el producto, −6. Esa es la tangente de A + B, no la de C.' },
      ],
      dibujo: { datos: banderin(A2, A3, { alt: 'Un banderín triangular con sus ángulos A, B y C marcados; no se dan sus medidas' }), estado: {} },
      revelar: { datos: banderin(A2, A3, { r: ['A', 'B', '45°'], alt: 'El banderín con tan A = 2 y tan B = 3: el ángulo C mide 45°, y su tangente es 1' }), estado: {} },
      coincide: 'Coincide: con 1, la suma es 2 + 3 + 1 = 6 y el producto, 2 · 3 · 1 = 6.',
      noCoincide: 'Revisemos: la suma y el producto coinciden solo con 1. Ahí, 2 + 3 + 1 = 6 y 2 · 3 · 1 = 6.',
    },
    mira: {
      haz: ['Escribe la tangente de A + B', 'Junta las tangentes', 'Halla la tercera', 'Prueba con suma de 90°'],
      pieza: 'trig-pos',
      datos: MIRA4,
      voz: 'La igualdad sale de la tangente de una suma.',
      pasos: [
        { estado: {}, texto: 'En el banderín, A y B juntos son lo que le falta a C para 180°. La tangente de 180° menos un ángulo es la de ese ángulo, con el signo cambiado.', ecuacion: [dH('A'), ' + ', dH('B'), ' = 180° − ', dH('C'), SEP, 'tan(', dH('A'), ' + ', dH('B'), ') = −tan ', dH('C')] },
        { estado: {}, texto: 'Se escribe la tangente de la suma, con sus dos tangentes:', ecuacion: [{ frac: ['tan A + tan B', '1 − tan A tan B'] }, ' = −tan C'] },
        { estado: {}, texto: 'Se pasa el denominador a multiplicar y se juntan las tangentes a un lado. Queda la suma igual al producto.', ecuacion: ['tan A + tan B = −tan C + tan A tan B tan C', SEP, 'tan A + tan B + tan C = tan A tan B tan C'] },
        { estado: {}, texto: 'Con las tangentes 2 y 3 del dibujo, la tercera tiene que ser 1: el ángulo C mide 45°.', ecuacion: ['2 + 3 + 1 = 6', SEP, '2 · 3 · 1 = 6'] },
        { estado: {}, texto: 'Si tres ángulos suman 90°, A + B es el complemento de C, y sale otra igualdad: los productos de a dos suman 1.', ecuacion: ['tan A tan B + tan B tan C + tan C tan A = 1'] },
      ],
    },
    regla: {
      texto: 'Si tres ángulos suman 180°, como los de un triángulo, la suma de sus tangentes es igual a su producto. Si suman 90°, los productos de sus tangentes, tomadas de a dos, suman 1. Las dos igualdades salen de la tangente de una suma, y valen solo con su condición.',
      ecuacion: ['tan ', dH('A'), ' + tan ', dH('B'), ' + tan ', dH('C'), SEP, '= tan ', dH('A'), ' · tan ', dH('B'), ' · tan ', dH('C'), SEP, '2 + 3 + 1 = 2 · 3 · 1 = ', dF('6'), SEP, 'tan ', dH('A'), ' tan ', dH('B'), ' + tan ', dH('B'), ' tan ', dH('C'), SEP, '+ tan ', dH('C'), ' tan ', dH('A'), ' = 1'],
      condicion: 'A + B + C = 180° y ninguno mide 90°, para la primera igualdad; A + B + C = 90°, para la segunda.',
      voz: 'Primero mira cuánto suman los tres ángulos.',
      dibujo: { pieza: 'trig-pos', datos: MIRA4, estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveTri(...ciclo(RES4, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Llama t a la tangente que falta y despeja.',
      generar(sem) { return sinRepetir(ciclo([casoTri, casoSumaTri, caso90], sem), sem, tresAngulos); },
    },
  };

  // ======================= Idea 5: dos aportes, una sola diagonal =======================
  // Cambia: la inclinación x del ropero (0° a 30°). · Permanece: el ropero, de 2 m por 1,5 m. · Progresa: la altura de
  // su esquina P, que son dos aportes: 2 sen x y 1,5 cos x. · Se reserva: hasta dónde sube P en el giro completo (la
  // predicción) y la diagonal (Mira). · Debe verse: que los dos aportes nunca llegan juntos a su máximo.
  const VRo = { x: [-2.0, 2.75], y: [-0.45, 2.95] };
  function ropero(x, o = {}) {
    const a = o.a || 2, b = o.b || 1.5, U = [a * C(x), a * S(x)], V = [-b * S(x), b * C(x)], P = [U[0] + V[0], U[1] + V[1]], M = [U[0] / 2, U[1] / 2];
    const seg = [{ de: [0, 0], a: U }, { de: U, a: P }, { de: P, a: V }, { de: V, a: [0, 0] }, { de: M, a: [M[0] + V[0], M[1] + V[1]], grosor: 'contorno' }];
    const rot = [];
    if (o.aportes && x > 0) {
      seg.push({ de: [U[0], 0], a: U, color: 'o' }, { de: U, a: [P[0], U[1]], grosor: 'contorno', discontinua: true }, { de: [P[0], U[1]], a: P, color: 'i' });
      const yL = P[1] - 0.12, xL = P[1] - U[1] > 0.2 ? P[0] + (U[0] - P[0]) * (P[1] - yL) / (P[1] - U[1]) + 0.12 : Math.max(P[0], U[0]) + 0.12;
      rot.push({ x: U[0] + 0.08, y: Math.max(U[1] / 2, 0.2), texto: 'a sen x', color: 'o', ancla: 'start' }, { x: xL, y: yL, texto: 'b cos x', color: 'i', ancla: 'start' });
    }
    if (o.diagonal) { seg.push({ de: [0, 0], a: P, color: 'f' }); rot.push({ x: P[0] * 0.3 - 0.1, y: P[1] * 0.3 + 0.05, texto: 'R', color: 'f', ancla: 'end' }); }
    return { ventana: o.ventana || VRo, nombres: ['', ''], numeros: 0,
      segmentos: seg, rotulos: rot.concat(o.rotulos || []),
      arcos: (x > 0 ? [arco(0, x, 0.45, 'x')] : []).concat(o.diagonal ? [arco(x, x + Math.atan2(b, a) * 180 / PI, 0.75, 'φ')] : []),
      rectas: o.techo ? [{ y: o.techo, rotulo: 'techo' }] : [],
      puntos: [{ x: P[0], y: P[1], color: 'h', rotulo: 'P', lado: o.ladoP || 'n' }, { x: 0, y: 0, rotulo: 'O', lado: 'so' }],
      alt: o.alt || `Un ropero de ${fx(a, 1)} m por ${fx(b, 1)} m inclinado ${fx(x, 0)}° sobre su esquina O: su esquina más alta, P, está a ${fx(P[1])} m del piso` };
  }
  const lectura5 = x => ['altura de P ≈ ', dO(fx(2 * S(x))), ' + ', dI(fx(1.5 * C(x))), ` ≈ ${fx(2 * S(x) + 1.5 * C(x))} m`];
  const MIRA5 = ropero(30, { aportes: true, diagonal: true, alt: 'El ropero inclinado 30°: la altura de P es el aporte del largo, a sen x, más el del ancho, b cos x; la diagonal OP mide R y forma el ángulo φ con el largo' });
  const D5 = { diag: 'La diagonal de un rectángulo de lados a y b mide √(a² + b²).' };
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'El valor de R', enunciado: 'Se escribe 3 sen x + 4 cos x como R sen(x + φ). ¿Cuánto vale R?',
      datos: [D.aux],
      solucion: [{ texto: 'R es la diagonal de un rectángulo de lados 3 y 4:', ecuacion: ['R = √(3² + 4²) = √25 = 5'] }],
      respuesta: ['R = ', dF('5')] },
    { nivel: 1, titulo: 'El mayor valor', enunciado: '¿Cuál es el mayor valor de E = 5 sen x + 12 cos x, cuando x recorre todos los ángulos?',
      datos: [D.aux, D.rango],
      solucion: [{ texto: 'E es R sen(x + φ), y un seno vale 1 como máximo: el mayor valor es R.', ecuacion: ['R = √(5² + 12²) = √169 = 13'] }],
      respuesta: ['El mayor valor es ', dF('13')] },
    { nivel: 1, titulo: 'El menor valor', enunciado: '¿Cuál es el menor valor de E = 8 sen x + 15 cos x, cuando x recorre todos los ángulos?',
      datos: [D.aux, D.rango],
      solucion: [{ texto: 'El seno baja hasta −1: el menor valor es −R.', ecuacion: ['R = √(8² + 15²) = √289 = 17'] }],
      respuesta: ['El menor valor es ', dF('−17')] },
    { nivel: 1, titulo: 'Seno más coseno', enunciado: '¿Cuál es el mayor valor de E = sen x + cos x?',
      datos: [D.aux, D.rango],
      solucion: [{ texto: 'Los dos coeficientes valen 1:', ecuacion: ['R = √(1² + 1²) = √2'] },
        { texto: 'El mayor valor es √2, cerca de 1,41: menos que 1 + 1, porque el seno y el coseno no valen 1 en el mismo ángulo.' }],
      respuesta: ['El mayor valor es ', dF('√2')] },
    { nivel: 1, titulo: 'La diagonal del ropero', enunciado: 'Un ropero de 2,4 m de alto y 1 m de ancho está echado de costado. Al pararlo girando sobre una esquina, ¿hasta qué altura sube su esquina más alta?',
      datos: [D5.diag, '2,4² = 5,76 y √6,76 = 2,6.'],
      figura: figT(ropero(25, { a: 2.4, b: 1, alt: 'Un ropero de 2,4 m por 1 m a medio parar, inclinado sobre su esquina O; P es su esquina más alta' })),
      solucion: [{ texto: 'La esquina sube hasta que la diagonal queda vertical. La diagonal mide:', ecuacion: ['R = √(2,4² + 1²) = √6,76 = 2,6 m'] }],
      respuesta: ['Sube hasta ', dF('2,6 m')] },
    { nivel: 2, titulo: 'Con un número suelto', enunciado: '¿Cuál es el mayor valor de E = 3 sen x + 4 cos x + 2?',
      datos: [D.aux, D.rango],
      solucion: [{ texto: 'La parte con seno y coseno llega hasta R:', ecuacion: ['R = √(3² + 4²) = 5'] },
        { texto: 'El 2 se suma siempre, también en el máximo:', ecuacion: ['5 + 2 = 7'] }],
      respuesta: ['El mayor valor es ', dF('7')] },
    { nivel: 2, titulo: 'Entre qué valores', enunciado: '¿Entre qué valores está E = 6 sen x − 8 cos x, cuando x recorre todos los ángulos?',
      datos: [D.aux, D.rango, 'Aquí b = −8, y (−8)² = 64.'],
      solucion: [{ texto: 'El signo de b no cambia R, porque b va al cuadrado:', ecuacion: ['R = √(6² + (−8)²) = √100 = 10'] },
        { texto: 'E va desde −R hasta R.' }],
      respuesta: ['E está entre ', dF('−10'), ' y ', dF('10')] },
    { nivel: 2, titulo: 'El ángulo auxiliar', enunciado: 'Escribe E = sen x + √3 cos x en la forma R sen(x + φ).',
      datos: [D.aux, 'cos φ = a/R y sen φ = b/R.', 'cos 60° = 1/2 y sen 60° = √3/2.'],
      solucion: [{ texto: 'Con a = 1 y b = √3:', ecuacion: ['R = √(1 + 3) = 2'] },
        { texto: 'El ángulo auxiliar tiene coseno 1/2 y seno √3/2: es 60°.', ecuacion: ['E = 2 sen(x + 60°)'] }],
      respuesta: ['E = ', dF('2 sen(x + 60°)')] },
    { nivel: 2, titulo: 'Dónde está el máximo', enunciado: 'E = 3 sen x + 4 cos x llega a su mayor valor en un ángulo agudo x. ¿Cuánto vale sen x ahí?',
      datos: [D.aux, 'cos φ = a/R y sen φ = b/R.', 'Si x + φ = 90°, sen x = cos φ.'],
      solucion: [{ texto: 'R = 5, y el ángulo auxiliar cumple cos φ = 3/5.' },
        { texto: 'El máximo llega cuando sen(x + φ) = 1, con x + φ = 90°. Entonces x es el complemento de φ:', ecuacion: ['sen x = cos φ = 3/5'] }],
      respuesta: ['sen ', X, ' = ', dF('3/5')] },
    { nivel: 2, titulo: 'Una altura que sube y baja', enunciado: 'La altura de una boya sobre el nivel medio del agua, en centímetros, es 9 sen x + 12 cos x. ¿Cuántos centímetros hay entre su punto más alto y su punto más bajo?',
      datos: [D.aux, D.rango],
      solucion: [{ texto: 'La altura va de −R a R:', ecuacion: ['R = √(9² + 12²) = √225 = 15'] },
        { texto: 'Del punto más bajo al más alto hay dos veces R:', ecuacion: ['2 · 15 = 30 cm'] }],
      respuesta: ['Hay ', dF('30 cm')] },
    { nivel: 3, titulo: 'Con raíces y un número suelto', enunciado: '¿Cuál es el mayor valor de E = 2 sen x + 2√3 cos x − 1?',
      alternativas: ['2√3 + 1', '3', '5', '2 + 2√3'],
      datos: [D.aux, D.rango, '(2√3)² = 12.'],
      solucion: [{ texto: 'La parte con seno y coseno:', ecuacion: ['R = √(4 + 12) = 4'] },
        { texto: 'Al máximo se le resta 1:', ecuacion: ['4 − 1 = 3'] },
        { texto: [neg('A'), ' y ', neg('D'), ' suman los coeficientes en vez de hallar R. ', neg('C'), ' suma el 1 en vez de restarlo.'] }],
      respuesta: [neg('B'), ': ', dF('3')] },
    { nivel: 3, titulo: 'El menor valor', enunciado: '¿Cuál es el menor valor de E = 7 sen x − 24 cos x + 30?',
      alternativas: ['−1', '13', '55', '5'],
      datos: [D.aux, D.rango, '24² = 576 y √625 = 25.'],
      solucion: [{ texto: 'La parte con seno y coseno baja hasta −R:', ecuacion: ['R = √(49 + 576) = 25'] },
        { texto: 'Se suma el 30:', ecuacion: ['−25 + 30 = 5'] },
        { texto: [neg('A'), ' resta la suma de los coeficientes: 30 − 31. ', neg('B'), ' usa 7 − 24 = −17. ', neg('C'), ' da el mayor valor: 25 + 30.'] }],
      respuesta: [neg('D'), ': ', dF('5')] },
    { nivel: 3, titulo: 'Hallar un coeficiente', enunciado: 'El mayor valor de E = k sen x + 8 cos x es 10, con k positivo. ¿Cuánto vale k?',
      alternativas: ['6', '2', '18', '36'],
      datos: [D.aux, D.rango],
      solucion: [{ texto: 'El mayor valor es R:', ecuacion: ['√(k² + 64) = 10', SEP, 'k² = 100 − 64 = 36', SEP, 'k = 6'] },
        { texto: [neg('B'), ' resta los números: 10 − 8. ', neg('C'), ' los suma. ', neg('D'), ' se queda en k² y no saca la raíz.'] }],
      respuesta: [neg('A'), ': k = ', dF('6')] },
    { nivel: 3, titulo: 'El techo que hace falta', enunciado: 'Un ropero de 2,4 m de alto y 0,7 m de fondo se arma echado. ¿Qué altura mínima debe tener el techo para pararlo girándolo sobre una esquina?',
      alternativas: ['2,4 m', '3,1 m', '1,7 m', '6,25 m', '2,5 m'],
      figura: figT(ropero(35, { a: 2.4, b: 0.7, alt: 'Un ropero alto y angosto a medio parar, inclinado sobre su esquina O; P es su esquina más alta. No está a escala' })),
      datos: [D5.diag],
      solucion: [{ texto: 'Mientras gira, su esquina más alta sube hasta la diagonal:', ecuacion: ['R = √(5,76 + 0,49) = √6,25 = 2,5 m'] },
        { texto: [neg('A'), ' mira solo el ropero ya parado. ', neg('B'), ' suma los dos lados y ', neg('C'), ' los resta. ', neg('D'), ' olvida sacar la raíz.'] }],
      respuesta: [neg('E'), ': ', dF('2,5 m')] },
    { nivel: 3, titulo: 'En un tramo de ángulos', enunciado: 'Si x está entre 0° y 90°, incluidos los dos, ¿cuál es el menor valor de E = sen x + cos x?',
      alternativas: ['−√2', '0', '1', '√2'],
      datos: [D.aux, 'sen 45° = sen 135° = √2/2; entre 45° y 135°, el seno no baja de √2/2.'],
      solucion: [{ texto: 'E = √2 sen(x + 45°). Cuando x va de 0° a 90°, el ángulo x + 45° va de 45° a 135°.' },
        { texto: 'En ese tramo el seno vale √2/2 como mínimo, en los dos extremos:', ecuacion: ['√2 · √2/2 = 1'] },
        { texto: [neg('A'), ' es el menor valor cuando x recorre todos los ángulos, no este tramo. ', neg('B'), ' supone que el seno y el coseno se anulan a la vez. ', neg('D'), ' es el mayor valor.'] }],
      respuesta: [neg('C'), ': ', dF('1')] },
  ];
  const MUNDO5 = {
    hecho: 'Un ropero armado en el piso pide techo alto',
    figura: figT(ropero(40, { a: 2.36, b: 0.58, diagonal: true, alt: 'Un ropero alto y angosto a medio parar: su diagonal, R, va de la esquina de apoyo O a la esquina más alta, P' })),
    parrafos: [
      'Los roperos altos que se venden desarmados se arman echados en el piso y después se paran. Un fabricante avisa que, para armar echado un ropero de 236 cm de alto y 58 cm de fondo, el techo de la habitación debe estar a unos 244 cm o más.',
      ['Mientras se para, la altura de su esquina más alta es la suma de dos aportes, el del alto y el del fondo, y llega hasta la diagonal:',
        { linea: [dF('R'), ' = √(236² + 58²) ≈ 243 cm'] },
        'Son 7 cm más que el ropero ya parado: en una habitación de 240 cm cabría de pie, pero no se podría parar.'],
    ],
    pregunta: {
      texto: 'Otro ropero mide 200 cm de alto y 60 cm de fondo. Al pararlo girando sobre su esquina, ¿hasta dónde sube su esquina más alta?',
      opciones: [
        { id: 'c', texto: 'Hasta unos 209 cm', correcta: true },
        { id: 'suma', texto: 'Hasta 260 cm', error: 'COMP-SUMA-AB', siFuera: 'Sumaste los dos lados: 200 + 60 = 260. El alto y el fondo no aportan todo a la vez: juntos llegan a la diagonal.' },
        { id: 'alto', texto: 'Hasta 200 cm, su alto', error: 'COMP-EXTREMOS', siFuera: 'Esa es su altura cuando ya está parado. A medio giro la esquina sube más: hasta la diagonal del ropero.' },
      ],
      porque: 'La esquina sube hasta la diagonal: √(200² + 60²) = √43 600, cerca de 209 cm. Es más que el alto y menos que la suma de los dos lados.',
    },
    fuente: 'IKEA, atención al cliente: techo mínimo para armar echado un ropero PAX de 236 cm (244 cm). La cuenta de la diagonal es propia.',
  };
  // «Ahora tú» de la idea 5.
  const TER5 = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20]];
  const numS = n => (n < 0 ? `−${-n}` : `${n}`);
  function casoMax(rr) {
    const [p, q, r] = rr.uno(TER5), [a, b] = rr.uno([[p, q], [q, p]]), menos = rr.uno([false, true]), mayor = rr.uno([true, false]), g = mayor ? 1 : -1;
    return {
      pregunta: [`¿Cuál es el ${mayor ? 'mayor' : 'menor'} valor de E = ${a} sen x ${menos ? '−' : '+'} ${b} cos x, cuando x recorre todos los ángulos?`],
      datos: [D.aux, D.rango],
      opciones: opcionesAC(numS(g * r), [
        { id: 'suma', texto: numS(g * (a + b)), error: 'COMP-SUMA-AB', siFuera: `Tomaste ${a} + ${b} como tope. El seno y el coseno no llegan a 1 en el mismo ángulo: el tope es R.` },
        { id: 'coef', texto: numS(g * Math.max(a, b)), error: 'COMP-EXTREMOS', siFuera: `Tomaste solo el coeficiente más grande. Los dos términos aportan a la vez: el tope es R = √(${a}² + ${b}²).` },
        { id: 'resta', texto: numS(g * Math.abs(a - b)), error: 'COMP-SUMA-AB', siFuera: `Restaste los coeficientes. R sale de sus cuadrados: √(${a * a} + ${b * b}).` },
        { id: 'otro', texto: numS(-g * r), error: 'COMP-OMITE', siFuera: `R = ${r} está bien, pero ese es el ${mayor ? 'menor' : 'mayor'} valor. Piden el ${mayor ? 'mayor' : 'menor'}.` },
      ]),
      solucion: { texto: `E = R sen(x + φ) va de −R a R${menos ? '; el signo de b no cambia R' : ''}.`, ecuacion: [`R = √(${a * a} + ${b * b}) = ${r}`, SEP, `${mayor ? 'mayor' : 'menor'} valor: `, dF(numS(g * r))] },
    };
  }
  function casoDesp(rr) {
    const [p, q, r] = rr.uno(TER5.slice(0, 5)), [a, b] = rr.uno([[p, q], [q, p]]), c = rr.ent(2, 9) * rr.uno([1, -1]), mayor = rr.uno([true, false]), g = mayor ? 1 : -1;
    const ok = g * r + c;
    return {
      pregunta: [`¿Cuál es el ${mayor ? 'mayor' : 'menor'} valor de E = ${a} sen x + ${b} cos x ${c < 0 ? '−' : '+'} ${Math.abs(c)}?`],
      datos: [D.aux, D.rango],
      opciones: opcionesAC(numS(ok), [
        { id: 'suma', texto: numS(g * (a + b) + c), error: 'COMP-SUMA-AB', siFuera: `Tomaste ${a} + ${b} como tope de la parte con seno y coseno. Su tope es R = ${r}.` },
        { id: 'sin', texto: numS(g * r), error: 'COMP-OMITE', siFuera: `R = ${r} está bien. Falta el número suelto, que se ${c < 0 ? 'resta' : 'suma'} siempre.` },
        { id: 'signo', texto: numS(g * r - c), error: 'COMP-SIGNO', siFuera: `R = ${r} está bien, pero el número suelto va con su signo: ${c < 0 ? '−' : '+'} ${Math.abs(c)}.` },
        { id: 'otro', texto: numS(-g * r + c), error: 'COMP-OMITE', siFuera: `Ese es el ${mayor ? 'menor' : 'mayor'} valor. Piden el ${mayor ? 'mayor' : 'menor'}.` },
      ]),
      solucion: { texto: `La parte con seno y coseno va de −${r} a ${r}; el número suelto se ${c < 0 ? 'resta' : 'suma'} después.`, ecuacion: [`${numS(g * r)} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = `, dF(numS(ok))] },
    };
  }
  // Cada medida con un objeto que la tiene de verdad (auditoría, 10 dic: salían refrigeradoras de 2,4 m de fondo).
  const ROP = [[2.4, 1, 2.6, 'Un ropero'], [2.4, 0.7, 2.5, 'Un estante'], [2.1, 2, 2.9, 'Un ropero'], [1.5, 0.8, 1.7, 'Una refrigeradora'], [2, 1.5, 2.5, 'Un ropero'],
    [1.2, 0.5, 1.3, 'Un estante'], [1.6, 1.2, 2, 'Una vitrina'], [1.8, 2.4, 3, 'Una vitrina']];
  function casoRopero(rr) {
    const [a, b, r, cosa] = rr.uno(ROP), m = v => `${fx(v, v * 10 % 1 ? 2 : 1)} m`, f = cosa.startsWith('Una');
    return {
      pregunta: [`${cosa} de ${m(a)} de alto y ${m(b)} de ancho está ${f ? 'echada' : 'echado'} de costado. Al ${f ? 'pararla' : 'pararlo'} girando sobre una esquina, ¿hasta qué altura sube su esquina más alta?`],
      datos: [D5.diag, `${fx(a, 1)}² = ${fx(a * a)} y ${fx(b, 1)}² = ${fx(b * b)}.`],
      opciones: opcionesAC(m(r), [
        { id: 'suma', texto: m(a + b), error: 'COMP-SUMA-AB', siFuera: 'Sumaste el alto y el ancho. Los dos no aportan todo a la vez: la esquina llega hasta la diagonal.' },
        { id: 'alto', texto: m(Math.max(a, b)), error: 'COMP-EXTREMOS', siFuera: 'Ese es el lado más largo. A medio giro la esquina sube más que eso: hasta la diagonal.' },
        { id: 'raiz', texto: m(a * a + b * b), error: 'COMP-SIN-RAIZ', siFuera: 'Sumaste los cuadrados de los dos lados, y está bien. Falta sacar la raíz cuadrada.' },
        { id: 'resta', texto: m(Math.abs(a - b)), error: 'COMP-SUMA-AB', siFuera: 'Restaste los dos lados. La diagonal sale de la suma de sus cuadrados.' },
      ]),
      solucion: { texto: 'La esquina sube hasta que la diagonal queda vertical.', ecuacion: [`R = √(${fx(a * a)} + ${fx(b * b)}) = √${fx(r * r)} = `, dF(m(r))] },
    };
  }
  const RES5 = [[3, 4, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25], [4, 3, 5], [5, 12, 13], [20, 21, 29], [8, 6, 10]];
  function resuelveAux(a, b, r) {
    return {
      enunciado: ['¿Entre qué valores está E = ', dO(`${a} sen `), X, ' + ', dI(`${b} cos `), X, ', cuando ', X, ' recorre todos los ángulos?'],
      datos: [D.aux, D.rango],
      pasos: [
        { tipo: 'pide', texto: ['Piden el menor y el mayor valor de una suma de un seno y un coseno del mismo ángulo.'] },
        { tipo: 'datos', texto: [`Los coeficientes: a = ${a} y b = ${b}. No se pueden sumar sin más: el seno y el coseno no valen 1 a la vez.`] },
        { tipo: 'regla', texto: ['La suma se escribe con un solo seno, y R sale de los dos coeficientes:'], ecuacion: ['a sen x + b cos x = R sen(x + φ)', SEP, 'R = √(a² + b²)'] },
        { tipo: 'cuentas', texto: ['Se calcula R:'], ecuacion: [`R = √(${a * a} + ${b * b}) = √${a * a + b * b} = ${r}`] },
        { tipo: 'sentido', texto: [`Un seno va de −1 a 1, así que E va de −${r} a ${r}. Nunca llega a ${a + b}, la suma de los coeficientes.`] },
      ],
      respuesta: ['E está entre ', dF(`−${r}`), ' y ', dF(`${r}`)],
    };
  }

  const unaSolaOnda = {
    id: 'una-sola-onda',
    titulo: 'Dos aportes, una sola diagonal',
    pregunta: '¿Cuál es el mayor valor de a sen x + b cos x?',
    temas: ['Identidades auxiliares', 'Mayor y menor valor de a sen x + b cos x'],
    pieza: 'trig-pos',
    aprendizaje: 'a sen x + b cos x = R sen(x + φ), con R = √(a² + b²): va de −R a R, no hasta a + b.',
    actividad: 'Parar un ropero echado y seguir la altura de su esquina.',
    lee: {
      tarjetas: [
        { titulo: 'El ropero echado', texto: 'Un ropero de 2 m de largo y 1,5 m de ancho está echado de costado en el piso. Para pararlo, se gira sobre su esquina O. Mientras gira, su esquina más alta es P.',
          pieza: 'trig-pos', dibujo: { datos: ropero(20), estado: {} } },
        { titulo: 'Dos aportes', texto: ['Cuando el ropero está inclinado un ángulo ', X, ', la altura de P tiene dos partes. El largo, a, sube a sen x. El ancho, b, que es perpendicular al largo, sube b cos x.'], ecuacion: ['altura de P = ', dO('a sen '), X, ' + ', dI('b cos '), X] },
        { titulo: 'Qué mirar al jugar', texto: 'Inclina el ropero poco a poco y sigue los dos aportes. Uno crece y el otro se achica.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'El ropero mide a = 2 m de largo y b = 1,5 m de ancho. Inclínalo sobre su esquina O y mira la altura de P.',
      mision: {
        texto: 'Inclina el ropero hasta que su largo aporte 1 m de altura.',
        logrado: val => val.x === 30,
        bien: 'Con 30°, el largo aporta 1 m y el ancho, otros 1,30 m.',
      },
      voz: '¿Los dos aportes crecen a la vez?',
      leyenda: [
        { s: X, t: 'la inclinación del ropero' },
        { s: 'P', t: 'la esquina más alta' },
        { s: dO('a sen x'), t: 'lo que sube el largo' },
        { s: dI('b cos x'), t: 'lo que sube el ancho' },
      ],
      controles: [{ id: 'x', etiqueta: 'inclinación x', color: 'c-h', min: 0, max: 30, paso: 5, inicio: 10, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: ropero(val.x, { aportes: true }), estado: {} }),
      lectura: val => lectura5(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'El ropero, de 2 m por 1,5 m, está echado en una habitación con el techo a 2,4 m. ¿Se puede parar girándolo sobre su esquina?',
      datos: ['El techo está a 2,4 m del piso.', 'El ropero es rígido: sus lados no cambian al girar.'],
      voz: 'Piensa en todo el giro, no solo en el final.',
      opciones: [
        { id: 'c', texto: 'No: en el giro, su esquina llega a 2,5 m', correcta: true },
        { id: 'alto', texto: 'Sí: su esquina nunca pasa de 2 m', error: 'COMP-EXTREMOS', siFuera: 'Parado mide 2 m, y cabe. Pero a medio giro los dos lados aportan altura a la vez, y la esquina sube más que eso.' },
        { id: 'suma', texto: 'No: en el giro, su esquina llega a 3,5 m', error: 'COMP-SUMA-AB', siFuera: 'No pasa, es cierto. Pero sumar los dos lados da 3,5 m, y el largo y el ancho nunca están los dos verticales a la vez.' },
      ],
      dibujo: { datos: ropero(0, { techo: 2.4, alt: 'El ropero de 2 m por 1,5 m echado en el piso; el techo está a 2,4 m' }), estado: {} },
      revelar: { datos: ropero(53.13, { techo: 2.4, diagonal: true, ladoP: 'no', alt: 'A medio giro, la diagonal del ropero queda vertical y su esquina P llega a 2,5 m: pasa del techo, que está a 2,4 m' }), estado: {} },
      coincide: 'Coincide: la esquina sube hasta la diagonal del ropero, 2,5 m, y choca con el techo.',
      noCoincide: 'Revisemos: a medio giro la diagonal queda vertical. Mide 2,5 m, más que el techo.',
    },
    mira: {
      haz: ['Mide la diagonal OP', 'Mide cuánto está girada', 'Compara con el seno de la suma', 'Busca la altura mayor'],
      pieza: 'trig-pos',
      datos: MIRA5,
      voz: 'Los dos aportes son, juntos, la altura de una sola diagonal.',
      pasos: [
        { estado: {}, texto: 'La altura de P son dos aportes: lo que sube el largo y lo que sube el ancho.', ecuacion: ['altura de P = ', dO('2 sen '), X, ' + ', dI('1,5 cos '), X] },
        { estado: {}, texto: 'La diagonal OP no cambia mientras el ropero gira. Mide R, por Pitágoras, y forma con el largo un ángulo fijo, φ.', ecuacion: [dF('R'), ' = √(2² + 1,5²) = √6,25 = 2,5', SEP, 'cos ', FI, ' = 2/2,5 = 0,8', SEP, 'sen ', FI, ' = 1,5/2,5 = 0,6'] },
        { estado: {}, texto: 'La diagonal está girada x + φ sobre el piso. La altura de su punta, P, es R por el seno de ese ángulo.', ecuacion: ['altura de P = ', dF('R'), ' sen(', X, ' + ', FI, ')'] },
        { estado: {}, texto: 'Es el seno de la suma, leído al revés: se saca R como factor común y aparecen cos φ y sen φ.', ecuacion: ['2 sen x + 1,5 cos x', SEP, '= 2,5 (0,8 sen x + 0,6 cos x)', SEP, '= 2,5 (sen x cos φ + cos x sen φ)', SEP, '= 2,5 sen(x + φ)'] },
        { estado: {}, texto: 'Un seno vale 1 como máximo. La esquina llega a 2,5 m, con la diagonal vertical, y nunca a los 3,5 m de sumar los dos lados.', ecuacion: ['mayor valor = ', dF('R'), ' = 2,5 m'] },
      ],
    },
    regla: {
      texto: 'Una suma de un seno y un coseno del mismo ángulo se junta en un solo seno. Su amplitud, R, es la diagonal del rectángulo de lados a y b. Cuando x recorre todos los ángulos, la suma va de −R a R: su mayor valor es R, no a + b. Esta igualdad es una identidad auxiliar.',
      ecuacion: [dO('a sen '), X, ' + ', dI('b cos '), X, ' = ', dF('R'), ' sen(', X, ' + ', FI, ')', SEP, dF('R'), ' = √(a² + b²)', SEP, 'cos ', FI, ' = a/R', SEP, 'sen ', FI, ' = b/R', SEP, '2 sen x + 1,5 cos x', SEP, '= 2,5 sen(x + φ)'],
      condicion: 'a y b son números fijos, no los dos cero, y x recorre todos los ángulos; si x está limitado a un tramo, hay que ver si x + φ llega a 90°.',
      voz: 'El tope es la diagonal, no la suma.',
      dibujo: { pieza: 'trig-pos', datos: MIRA5, estado: {} },
    },
    mundo: MUNDO5,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveAux(...ciclo(RES5, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Halla primero R; después mira qué te piden.',
      generar(sem) { return sinRepetir(ciclo([casoMax, casoDesp, casoRopero], sem), sem, unaSolaOnda); },
    },
  };

  // ---------- Glosario (de 2 a 4 términos con `simple` por idea, cada uno con tres ejemplos) ----------
  const LETRAS = {
    'α': 'el primer giro', 'β': 'el segundo giro', 'θ': 'un ángulo que se pide', A: 'un ángulo de un triángulo', B: 'otro ángulo del triángulo', C: 'el tercer ángulo del triángulo',
    x: 'el ángulo que cambia: la inclinación', a: 'el coeficiente del seno: el largo del ropero', b: 'el coeficiente del coseno: el ancho del ropero', R: 'el mayor valor de a sen x + b cos x: la diagonal', 'φ': 'el ángulo auxiliar',
    P: 'la canastilla o la esquina más alta', Q: 'el pie de la perpendicular', O: 'el centro o la esquina de apoyo', T: 'la mancha de luz en la pared', E: 'la expresión que se calcula', d: 'una distancia por el suelo', h: 'una altura',
    t: 'la tangente que se busca', k: 'un coeficiente que se busca',
  };
  const GLOSARIO = [
    { termino: 'arco compuesto', formas: ['arco compuesto', 'arcos compuestos', 'ángulo compuesto', 'ángulos compuestos'],
      def: 'Ángulo que se forma sumando o restando otros dos, como α + β o α − β.',
      simple: 'Un ángulo armado con dos giros seguidos.',
      ejemplos: ['75° = 45° + 30°.', '15° = 45° − 30°.', '105° = 60° + 45°.'] },
    { termino: 'seno de la suma', formas: ['seno de la suma', 'seno de una suma'],
      def: 'El seno del ángulo α + β: se calcula con sen α cos β + cos α sen β.',
      simple: 'La altura después de dos giros seguidos.',
      ejemplos: ['sen(α + β) = sen α cos β + cos α sen β.', 'sen 75° = (√6 + √2)/4.', 'No es sen α + sen β.'], ver: ['arco compuesto'] },
    { termino: 'coseno de la suma', formas: ['coseno de la suma', 'coseno de una suma'],
      def: 'El coseno del ángulo α + β: se calcula con cos α cos β − sen α sen β.',
      simple: 'El avance después de dos giros seguidos.',
      ejemplos: ['cos(α + β) = cos α cos β − sen α sen β.', 'cos 75° = (√6 − √2)/4.', 'No es cos α + cos β.'], ver: ['seno de la suma'] },
    { termino: 'diferencia de ángulos', formas: ['diferencia de ángulos', 'diferencia de dos ángulos'],
      def: 'El ángulo α − β: girar α y después regresar β.',
      simple: 'Un giro de ida y otro, más corto, de regreso.',
      ejemplos: ['15° = 45° − 30°.', 'cos(α − β) = cos α cos β + sen α sen β.', 'sen(α − β) = sen α cos β − cos α sen β.'], ver: ['arco compuesto'] },
    { termino: 'tangente de la suma', formas: ['tangente de la suma', 'tangente de una suma'],
      def: 'La tangente del ángulo α + β: la suma de las tangentes entre 1 menos su producto.',
      simple: 'La altura de la mancha después de dos giros.',
      ejemplos: ['Con tangentes 1/4 y 3/5, la del total es 1.', 'tan 75° = 2 + √3.', 'No es tan α + tan β.'], ver: ['denominador'] },
    { termino: 'denominador', formas: ['denominador', 'denominadores'],
      def: 'Lo que va abajo en una fracción: el número entre el que se divide. Nunca puede valer cero.',
      simple: 'El número de abajo de una fracción.',
      ejemplos: ['En 5/6, es 6.', 'En la tangente de una suma, es 1 − tan α tan β.', 'Si vale 0, la fracción no existe.'] },
    { termino: 'identidad condicional', formas: ['identidad condicional', 'identidades condicionales'],
      def: 'Igualdad que se cumple siempre que los ángulos cumplan una condición, como sumar 180°.',
      simple: 'Una igualdad que vale solo con un requisito.',
      ejemplos: ['Si A + B + C = 180°, la suma de las tres tangentes es su producto.', 'Si A + B + C = 90°, los productos de a dos tangentes suman 1.', 'Si α + β = 45°, (1 + tan α)(1 + tan β) = 2.'] },
    { termino: 'banderín', formas: ['banderín', 'banderines'],
      def: 'Bandera pequeña de forma triangular.',
      simple: 'Un triángulo de tela o de cartulina.',
      ejemplos: ['El banderín de una barra deportiva.', 'Los banderines de una fiesta patronal.', 'Un banderín con ángulos de 60°, 60° y 60°.'] },
    { termino: 'identidad auxiliar', formas: ['identidad auxiliar', 'identidades auxiliares'],
      def: 'Igualdad que junta un seno y un coseno del mismo ángulo en un solo seno.',
      simple: 'Dos aportes escritos como uno solo.',
      ejemplos: ['3 sen x + 4 cos x = 5 sen(x + φ).', 'sen x + cos x = √2 sen(x + 45°).', 'sen x + √3 cos x = 2 sen(x + 60°).'], ver: ['ángulo auxiliar', 'amplitud'] },
    { termino: 'ángulo auxiliar', simbolo: 'φ', formas: ['ángulo auxiliar'],
      def: 'Ángulo φ que forma la diagonal de un rectángulo con su lado a: cos φ = a/R.',
      simple: 'El ángulo entre la diagonal y el largo.',
      ejemplos: ['Con a = 3 y b = 4, cos φ = 3/5.', 'Con a = b, φ = 45°.', 'En el ropero de 2 m por 1,5 m, cos φ = 0,8.'], ver: ['identidad auxiliar'] },
    { termino: 'amplitud', formas: ['amplitud', 'amplitudes'],
      def: 'Cuánto se aleja de cero, hacia arriba o hacia abajo, una expresión que sube y baja.',
      simple: 'El tope de algo que sube y baja.',
      ejemplos: ['3 sen x + 4 cos x tiene amplitud 5.', 'Va de −5 a 5, no de −7 a 7.', 'sen x + cos x tiene amplitud √2.'], ver: ['identidad auxiliar'] },
    { termino: 'factor común', formas: ['factor común'],
      def: 'Número que multiplica a todos los sumandos y se saca fuera de un paréntesis.',
      ejemplos: ['3 sen x + 4 cos x = 5 (3/5 sen x + 4/5 cos x).', '2 sen x + 2 cos x = 2 (sen x + cos x).', '6 + 9 = 3 (2 + 3).'] },
  ];

  // ---------- Laboratorio (las tres mesas conservan su id; la primera es la mesa 3D de la Mesa 8, 22 dic 2026) ----------
  // Cálculo en nucleo/mudanza3d.js. No nombra la cota de a sen x + b cos x (Predice 5) ni usa 60° + 60° o 60° + 30° en un reto.
  // EPS: los bordes exactos (10 cm − 5 cm) no deben fallar por la coma flotante. Los retos 1 y 5 piden guardar: así no se
  // cumplen solos al cambiar de objeto con la colocación y los giros heredados.
  const EPS = 1e-9, mud = v => ESPACIO.escena({ caso: v.caso, lado: v.lado, a: v.a, b: v.b });
  function lecturaMud(v) {
    const m = mud(v), a = dH(`${v.a}°`), b = dH(`${v.b}°`), x = dH(`${m.x}°`), fr = m.lado === 'frente', cm = n => fx(n, 1), sin = t => [dO('sen '), t], cos = t => [dI('cos '), t];
    if (m.caso === 'volquete') return fr ? ['altura sobre la bisagra ≈ 20 ', dO('sen'), '(', a, ' + ', b, `) ≈ ${cm(m.medida)} cm`] : ['altura sobre la bisagra ≈ 20 ', ...sin(b), ' · ', ...cos(a), ` ≈ ${cm(m.medida)} cm`];
    if (m.caso === 'robot') return fr ? ['altura ≈ 80 ', ...sin(a), ' + 60 ', ...sin(x), ` ≈ ${cm(m.medida)} cm`] : ['altura ≈ 80 ', ...sin(a), ' + 60 ', ...cos(b), ' · ', ...sin(a), ` ≈ ${cm(m.medida)} cm`];
    const [p, q] = m.caso === 'ropero' ? ['2,1 ', fr ? '0,6 ' : '1,2 '] : fr ? ['2 ', '0,9 '] : ['0,9 ', '0,8 '];
    return [`${m.caso === 'ropero' ? 'altura' : 'ancho'} ≈ ${p}`, ...sin(x), ` + ${q}`, ...cos(x), ` ≈ ${fx(m.medida)} m${m.cabe ? '' : ': choca'}`];
  }
  const LAB = [
    { id: 'mudanza-3d', titulo: 'Dos giros con volumen', pieza: 'trig-mudanza-3d',
      consigna: 'Cada objeto gira α y después β. Cambia cómo está colocado y míralo desde varios lados.',
      controles: [
        { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'volquete', texto: 'volquete' }, { valor: 'robot', texto: 'robot' }, { valor: 'ropero', texto: 'ropero' }, { valor: 'sofa', texto: 'sofá' }], inicio: 'volquete' },
        { id: 'lado', etiqueta: 'Colocado', opciones: [{ valor: 'frente', texto: 'de frente' }, { valor: 'costado', texto: 'de costado' }], inicio: 'frente' },
        { id: 'a', etiqueta: 'primer giro α', color: 'c-h', min: 0, max: 40, paso: 5, inicio: 15, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'segundo giro β', color: 'c-h', min: 0, max: 50, paso: 5, inicio: 20, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: mud(v).datos, estado: {} }),
      lectura: lecturaMud,
      invitaciones: [
        { texto: 'Sube la punta de la tolva a 17 cm o más y guarda el caso.', logrado: (v, g) => v.caso === 'volquete' && mud(v).medida >= 17 - EPS && g.some(o => o.caso === v.caso && o.lado === v.lado && o.a === v.a && o.b === v.b), bien: 'De frente, la tabla y la tolva giran en el mismo plano: cuenta el ángulo total.', pista: 'De costado no alcanza con ninguna combinación.', testigo: [{ caso: 'volquete', lado: 'frente', a: 25, b: 40 }] },
        { texto: 'Guarda el volquete en sus dos colocaciones con iguales giros: 5 cm o más de diferencia.', logrado: (v, g) => v.caso === 'volquete' && g.some(o => o.caso === v.caso && o.lado !== v.lado && o.a === v.a && o.b === v.b && Math.abs(mud(o).medida - mud(v).medida) >= 5 - EPS),
          bien: 'De costado, cada giro va en un plano distinto: sus grados no se suman.', pista: 'Prueba con una tabla más inclinada.', testigo: [{ caso: 'volquete', lado: 'frente', a: 30, b: 25 }, { caso: 'volquete', lado: 'costado', a: 30, b: 25 }] },
        { texto: 'Con el robot de costado, sube la pinza 80 cm o más sobre el hombro.', logrado: v => v.caso === 'robot' && v.lado === 'costado' && mud(v).medida >= 80 - EPS, bien: 'De costado, solo α levanta la pinza; doblar más el codo la baja.', pista: 'Levanta el brazo casi al máximo y dobla poco el codo.' },
        { texto: 'Guarda dos roperos con iguales giros: de frente cabe y de costado choca.', logrado: (v, g) => v.caso === 'ropero' && g.some(o => o.caso === v.caso && o.lado !== v.lado && o.a === v.a && o.b === v.b && mud(o).cabe !== mud(v).cabe),
          bien: 'El giro es igual; cambia el lado que multiplica al coseno: 0,6 m o 1,2 m.', pista: 'Empieza de costado: gira hasta que P choque, guarda y cambia solo la colocación.', testigo: [{ caso: 'ropero', lado: 'frente', a: 20, b: 35 }, { caso: 'ropero', lado: 'costado', a: 20, b: 35 }] },
        { texto: 'Guarda un sofá que choque y después gíralo 45° o más sin que choque.', logrado: (v, g) => v.caso === 'sofa' && v.a + v.b >= 45 && mud(v).cabe && g.some(o => o.caso === 'sofa' && !mud(o).cabe),
          bien: 'Parado sobre su costado apoya 0,9 m por 0,8 m: los 2 m quedan hacia arriba.', pista: 'Prueba a pararlo sobre su costado.', testigo: [{ caso: 'sofa', lado: 'frente', a: 20, b: 30 }, { caso: 'sofa', lado: 'costado', a: 20, b: 30 }] },
      ] },
    { id: 'suma-diferencia', titulo: 'Suma o resta en la rueda', pieza: 'trig-pos',
      consigna: 'Gira la canastilla dos veces, hacia adelante o de regreso, y compara su avance con la cuenta de los cosenos sueltos.',
      controles: [
        { id: 'a', etiqueta: 'primer giro α', color: 'c-h', min: 10, max: 170, paso: 10, inicio: 50, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'segundo giro β', color: 'c-h', min: 10, max: 90, paso: 10, inicio: 20, unidad: '°', decimales: 0 },
        { id: 's', etiqueta: 'El segundo giro', opciones: [{ valor: 'avanza', texto: 'avanza' }, { valor: 'regresa', texto: 'regresa' }], inicio: 'avanza' },
      ],
      dibujo: v => ({ datos: rueda2(v.a, v.b, v.s), estado: {} }),
      lectura: v => lectura2(v.a, v.b, v.s),
      invitaciones: [
        { texto: 'Deja el avance de la canastilla en 0.', logrado: v => Math.abs(C(v.a + (v.s === 'regresa' ? -v.b : v.b))) < 1e-9, bien: 'El giro total es 90°: los dos productos del coseno de la suma se anulan.' },
        { texto: 'Con el giro de regreso, deja el avance en 1.', logrado: v => v.s === 'regresa' && v.a === v.b, bien: 'Regresó lo que avanzó: cos 0° = 1. Los cosenos sueltos, restados, dan 0.' },
        { texto: 'Busca un avance negativo con dos giros agudos.', logrado: v => v.a < 90 && v.b < 90 && v.s === 'avanza' && C(v.a + v.b) < -1e-9, bien: 'Los cosenos sueltos son positivos y el avance real, negativo: pesa más seno por seno.' },
      ] },
    { id: 'tangente-fina', titulo: 'La mancha, de 5° en 5°', pieza: 'trig-ct',
      consigna: 'Gira el haz dos veces y sigue la mancha en la pared. Busca dónde deja de haber mancha.',
      controles: [
        { id: 'a', etiqueta: 'primer giro α', color: 'c-h', min: 5, max: 60, paso: 5, inicio: 20, unidad: '°', decimales: 0 },
        { id: 'b', etiqueta: 'segundo giro β', color: 'c-h', min: 5, max: 30, paso: 5, inicio: 10, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: lampara(v.a, v.b, { torre: v.a <= 30 }), estado: {} }),
      lectura: v => (v.a + v.b === 90 ? ['giro total de 90°: no hay mancha'] : ['tan(', AL, ' + ', BE, `) ≈ ${fx(TG(v.a + v.b))}; tan `, AL, ' + tan ', BE, ` ≈ ${fx(TG(v.a) + TG(v.b))}`]),
      invitaciones: [
        { texto: 'Haz que el haz no toque la pared.', logrado: v => v.a + v.b === 90, bien: 'Con 90° en total, el denominador 1 − tan α tan β vale 0.' },
        { texto: 'Deja la mancha a 1 m con el primer giro de 30°.', logrado: v => v.a === 30 && v.b === 15, bien: '30° + 15° = 45°. Las dos tangentes sueltas suman solo unos 0,85.' },
        { texto: 'Deja la mancha a 1,73 m de altura.', logrado: v => v.a + v.b === 60, bien: 'Con 60° en total, la tangente es √3, cerca de 1,73.' },
      ] },
    { id: 'ondas-libres', titulo: 'El ropero, hasta quedar parado', pieza: 'trig-pos',
      consigna: 'Para el ropero del todo y sigue la altura de su esquina P durante el giro.',
      controles: [{ id: 'x', etiqueta: 'inclinación x', color: 'c-h', min: 0, max: 90, paso: 5, inicio: 10, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: ropero(v.x, { aportes: true }), estado: {} }),
      lectura: v => lectura5(v.x),
      invitaciones: [
        { texto: 'Busca la inclinación donde P queda más alta.', logrado: v => v.x === 55, bien: 'Cerca de 53° la diagonal queda vertical: P llega a unos 2,5 m.' },
        { texto: 'Deja el ropero parado.', logrado: v => v.x === 90, bien: 'Parado, P está a 2 m: el ancho ya no aporta altura.' },
        { texto: 'Haz que el largo aporte más altura que el ancho.', logrado: v => 2 * S(v.x) > 1.5 * C(v.x), bien: 'Pasados los 37°, el largo aporta más que el ancho.' },
      ] },
  ];

  return {
    unidad: 'trigonometria.arcos-compuestos',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/mudanza3d.js', '/nucleo/kit/piezas/trig-mudanza-3d.js', '/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/nucleo/kit/piezas/trig-ct.js', '/nucleo/kit/piezas/trig-vista.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/contenido/escenas/trigonometria/arcos-compuestos.js'],
    glosario: GLOSARIO,
    laboratorio: LAB,
    historia: {
      texto: 'En el Almagesto, Ptolomeo armó una tabla de cuerdas para la astronomía combinando y partiendo arcos ya conocidos. Usaba cuerdas en un círculo grande, no senos en uno de radio 1, pero la idea era la misma: con los valores de dos arcos se obtiene el de su suma. Y nunca sumando sin más las dos cuerdas.',
      pregunta: '¿Cómo sacar un valor nuevo de dos que ya conoces?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Claudius Ptolemy», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Ptolemy/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov).
    laboratorioIdeas: { 'mudanza-3d': ['seno-suma', 'una-sola-onda'], 'suma-diferencia': ['coseno-diferencia'], 'tangente-fina': ['tangente-suma'], 'ondas-libres': ['una-sola-onda'] },
    ideas: [senoSuma, cosenoDiferencia, tangenteSuma, tresAngulos, unaSolaOnda],
  };
});
