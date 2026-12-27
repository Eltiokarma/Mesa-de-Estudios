/*
 * Teoría de «Resolución de triángulos oblicuángulos» (trigonometria.triangulos-oblicuangulos), 5.º de secundaria y
 * preuniversitario. Etapa 18 (22 dic 2026): propuesta en docs/etapa18/propuesta-trigonometria.md (criterio delegado).
 * Compañera: Mara (coneja), cercana y rigurosa: antes de sustituir, mira qué datos da la figura.
 *
 * Seis ideas: ley de senos, caso ambiguo, ley de cosenos, «¿senos, cosenos o una altura?» (la visión que pidió Karma:
 * elegir la ley por los datos y saber dónde trazar una altura), proyecciones y tangentes, rumbos.
 * Todo ejercicio que pide un valor tiene un solo triángulo (prueba propia, con fuerza bruta).
 *
 * Colores (regla 4; §6 de la propuesta, regla de la rama): los ángulos A, B, C y θ en carmín (c-h); el lado a en
 * naranja (c-o), el lado b en turquesa (c-i), el lado c en tinta. La altura h va en tinta, punteada; las sombras
 * (proyecciones) con el color del lado que proyectan. Sin verde y sin violeta.
 * Notación del examen: A, B y C son los vértices y la medida de sus ángulos; a, b y c, los lados opuestos.
 *
 * Errores: TR10, TR23, TR24 y TR25 de docs/investigacion/trigonometria-ideas-erroneas.md (hipótesis de aula). Los demás
 * son hipótesis de aula sin medir (la investigación de ChatGPT, docs/investigacion/etapas-17-20/…, los describe como
 * TO-01 a TO-16): LS-INVERSA, LS-OPUESTO, LS-SIN-DIVIDIR, LS-SIN-C, LS-NINGUNO, LS-SEGUNDO-SIEMPRE, LS-SUPLE-MAL,
 * LC-SIGNO, LC-PITAGORAS, LC-SUMA, LC-SIN-RAIZ, LC-COS, ALT-MITAD, ALT-HIPOTENUSA, ALT-TODO, LEY-EQUIVOCADA, LP-SIGNO,
 * LP-UNA, LP-OTRA, LT-INVERSA, LT-SIN-MITAD, RUMBO-RESTA, RUMBO-SUMA, RUMBO-ESTE, RUMBO-VUELTA.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: mirar la figura, elegir la ley que usan sus datos (o la altura que la parte) y resolver el triángulo.
 *   Persona y condiciones: postulante de 5.º, celular de 360 px de gama baja, con o sin conexión, en el aula o en casa.
 *   Resultado observable: resuelve con senos o cosenos, detecta el segundo triángulo del caso LLA, traza la altura que
 *     deja dos notables y traduce rumbos.
 *   Orden de atención: 1.º qué lado está frente a qué ángulo · 2.º qué datos hay (pareja completa o no) · 3.º la
 *     construcción (altura, compás, sombras) · acción: mover un vértice, un lado o un ángulo.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿senos o cosenos?, ¿por qué la calculadora da un solo ángulo si a veces hay dos triángulos?,
 *     ¿desde dónde se mide un rumbo?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/trig-angulos-verticales/motor.js'))
    : fabrica(root.Kit, root.MotorCampo);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const SEP = '   ·   ';
  const RAD = Math.PI / 180;
  const sen = g => Math.sin(g * RAD), cos = g => Math.cos(g * RAD), tan = g => Math.tan(g * RAD);
  const asen = x => Math.asin(Math.max(-1, Math.min(1, x))) / RAD, acos = x => Math.acos(Math.max(-1, Math.min(1, x))) / RAD;
  // Una relación que no se parte en dos líneas (espacios duros), también dentro de un trozo de color.
  const junto = x => (typeof x === 'string' ? x.replace(/ /g, ' ') : Array.isArray(x) ? x.map(junto)
    : x && typeof x === 'object' && 'v' in x ? Object.assign({}, x, { t: junto(x.t) })
      : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'indice' ? v : junto(v)])) : x);
  // En un enunciado, un número no se separa de su unidad.
  const jN = x => (typeof x === 'string' ? x.replace(/([\d√]) (?=(cm|m|km|°)(?![a-zñáéíóú]))/g, '$1 ') : Array.isArray(x) ? x.map(jN) : x);
  // Colores de la unidad (cabecera).
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t });
  const neg = t => ({ negrita: [t] });
  const AA = dH('A'), BB = dH('B'), CC = dH('C'), th = dH('θ');
  const aa = dO('a'), bb = dI('b'), cc = 'c';
  const frac = (p, q) => ({ frac: [p, q] });
  const sup2 = x => ({ sup: [x, '2'] });
  const raiz = x => ({ raiz: x });
  const mcd = (p, q) => (q ? mcd(q, p % q) : Math.abs(p));
  const NO_ESC = ' El dibujo no está a escala.';
  // Cuántas opciones da un caso: 4 en «Ahora tú»; la práctica (que copia los casos) pide 5 para elegir entre más errores.
  const TOPE_OPC = 4;
  function azar(sem) {
    let q = (sem * 2654435761 + 12345) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }

  // ======================= CASOS (inicio) =======================
  // Lo que sigue hasta «CASOS (fin)» se copia tal cual al generador de la práctica (plantillas/trig-leyes-triangulo):
  // no usa Kit ni piezas; los dibujos de «Ahora tú» se arman fuera del bloque, con `fig` de cada caso.
  // ---------- Números exactos ----------
  // Un número de la unidad se escribe exacto: entero, decimal corto, fracción o raíz («4√3», «√19», «4√3/3»).
  // ex(x) → { t: texto exacto, irr: true si el texto exacto no es el decimal (raíz o fracción periódica) }.
  function ex(x) {
    if (!Number.isFinite(x)) return null;
    const s = x < 0 ? '−' : '', y = Math.abs(x);
    for (let q = 1; q <= 400; q++) {
      const p = Math.round(y * q);
      if (Math.abs(y * q - p) < 1e-9 * Math.max(1, p)) {
        const g = mcd(p, q), P = p / g, Q = q / g;
        if (Q === 1) return { t: s + P, irr: false };
        if (Math.abs(Math.round(y * 1000) - y * 1000) < 1e-6) return { t: s + fx(y, 3), irr: false };
        return { t: `${s}${P}/${Q}`, irr: true };
      }
    }
    const y2 = y * y;
    for (let D = 1; D <= 400; D++) {
      const N = Math.round(y2 * D);
      if (N > 0 && Math.abs(y2 * D - N) < 1e-10 * Math.max(1, N)) {
        // √(N/D) = √(N·D)/D = k√r/D
        let k = 1, r = N * D;
        for (let i = 2; i * i <= r; i++) while (r % (i * i) === 0) { r /= i * i; k *= i; }
        const g = mcd(k, D), K = k / g, Q = D / g;
        const t = `${K === 1 ? '' : K}√${r}${Q === 1 ? '' : '/' + Q}`;
        return { t: s + t, irr: true };
      }
    }
    return { t: s + fx(y, 2), irr: true, aprox: true };
  }
  // Decimal con coma (como Kit.formatear, para que el bloque no dependa del Kit).
  function fx(n, d = 2) {
    const r = Math.round(Math.abs(n) * 10 ** d * (1 + 1e-12)) / 10 ** d;
    const t = r.toFixed(d).replace(/0+$/, '').replace(/\.$/, '');
    const [e, dec] = t.split('.');
    return (n < 0 && r !== 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (dec ? ',' + dec : '');
  }
  const exT = x => ex(x).t;
  // Un distractor se escribe como lo escribiría el alumno: sin fracciones de denominador grande ni raíces raras.
  const bonito = x => { const e = ex(x); if (!e || e.aprox) return false; const m = e.t.match(/\/(\d+)$/); const r = e.t.match(/√(\d+)/); return !(m && +m[1] > 12) && !(r && +r[1] > 200); };
  // El valor con su unidad y, si no es exacto en decimales, su aproximación: «4√3 cm ≈ 6,93 cm».
  const cant = (x, u = '') => { const e = ex(x), uu = u ? ' ' + u : ''; return e.irr ? `${e.t}${uu} ≈ ${fx(x)}${uu}` : `${e.t}${uu}`; };
  // Senos y cosenos de la unidad, como texto exacto (convención del examen para 37°, 53°, 16° y 74°).
  const SENO = { 16: '7/25', 30: '1/2', 37: '3/5', 45: '√2/2', 53: '4/5', 60: '√3/2', 74: '24/25', 90: '1' };
  const CONV = g => [16, 37, 53, 74].includes(g <= 90 ? g : 180 - g);
  const senT = g => SENO[g <= 90 ? g : 180 - g];
  const cosT = g => (g === 90 ? '0' : g < 90 ? SENO[90 - g] : '−' + SENO[g - 90]);
  // Valor del seno y del coseno como los da el examen (37° es el de tan = 3/4).
  const SV = { 16: 7 / 25, 30: 0.5, 37: 0.6, 45: Math.SQRT1_2, 53: 0.8, 60: Math.sqrt(3) / 2, 74: 24 / 25, 90: 1 };
  const sv = g => SV[g <= 90 ? g : 180 - g];
  const cv_ = g => (g === 90 ? 0 : g < 90 ? SV[90 - g] : -SV[g - 90]);
  // «sen 120° = sen 60° = √3/2» o «sen 30° = 1/2»; con la marca de convención si toca.
  const senDato = g => (g > 90 ? `sen ${g}° = sen ${180 - g}° = ${senT(g)}` : `sen ${g}° = ${senT(g)}`);
  const cosDato = g => (g > 90 ? `cos ${g}° = −cos ${180 - g}° = ${cosT(g)}` : `cos ${g}° = ${cosT(g)}`);
  const lista = xs => xs.reduce((s, x, i) => s + (i === 0 ? '' : i === xs.length - 1 ? ' y ' : '; ') + x, '');
  const conv = gs => (gs.some(CONV) ? ' (convención del examen)' : '');
  const senos = (...gs) => `${lista([...new Set(gs)].map(senDato))}${conv(gs)}.`;
  const cosenos = (...gs) => `${lista([...new Set(gs)].map(cosDato))}${conv(gs)}.`;
  // Opciones distintas: la correcta primero; los distractores que repiten un texto o no son positivos se descartan.
  function opcionesDe(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const x of distractores) {
      if (!x || x.valor === null || x.valor === undefined) continue;
      if (typeof x.valor === 'number' && !(Number.isFinite(x.valor) && x.valor > 1e-9 && bonito(x.valor))) continue;
      const txt = fmt(x.valor);
      if (vistos.has(txt) || /,\d{3}/.test(txt)) continue;
      vistos.add(txt);
      ops.push({ id: x.id, texto: txt, error: x.error, siFuera: x.siFuera });
    }
    return ops.slice(0, TOPE_OPC);
  }
  // Tríos de ángulos notables que suman 180° (los lados salen exactos con la ley de senos).
  const TRIOS = [[30, 60, 90], [45, 45, 90], [37, 53, 90], [30, 30, 120], [45, 90, 45], [60, 60, 60], [30, 120, 30], [53, 74, 53],
    [37, 16, 127], [16, 37, 127], [53, 53, 74], [16, 74, 90], [37, 127, 16], [127, 37, 16], [53, 37, 90], [60, 30, 90], [120, 30, 30]];
  const pares = () => TRIOS.map(t => t.slice());

  // ---------- Idea 1: ley de senos ----------
  // ls-lado (nivel 1): dos ángulos y el lado opuesto a uno; se pide el lado opuesto al otro.
  function casoLsLado(rr) {
    let A, B, C, a, pide;
    do {
      [A, B, C] = rr.uno(TRIOS); a = rr.uno([4, 5, 6, 8, 10, 12, 15, 20]);
    } while (A === B || (A === 30 && B === 120 && a === 4));   // la Predice
    const b = a * sv(B) / sv(A), u = rr.uno(['cm', 'm']);
    return {
      pregunta: jN(`En un triángulo, A = ${A}°, B = ${B}° y el lado a mide ${a} ${u}. ¿Cuánto mide el lado b?`),
      datos: [senos(A, B)],
      opciones: opcionesDe(b, [
        { id: 'proporcional', valor: a * B / A, error: 'TR10', siFuera: `Bien que b crece con B. Pero crece con el seno de B, no con el ángulo: ${a} · ${B}/${A} = ${exT(a * B / A)} ${u}.` },
        { id: 'inversa', valor: a * sv(A) / sv(B), error: 'LS-INVERSA', siFuera: `Ahí la pareja está invertida: b va con sen B y a con sen A. Así sale ${exT(a * sv(A) / sv(B))} ${u}.` },
        { id: 'sin-dividir', valor: a * sv(B), error: 'LS-SIN-DIVIDIR', siFuera: `Eso es a · sen B = ${exT(a * sv(B))} ${u}: falta dividir entre sen A.` },
        { id: 'opuesto', valor: a * sv(C) / sv(A), error: 'LS-OPUESTO', siFuera: `Ese es el lado c, frente a C = ${C}°: ${exT(a * sv(C) / sv(A))} ${u}. El lado b está frente a B.` },
      ], v => cant(v, u)),
      solucion: { texto: `La pareja completa es a con A. Se iguala con la de b: b/sen B = a/sen A.`,
        ecuacion: junto([bb, ` = ${a} · `, frac(`sen ${B}°`, `sen ${A}°`), ` = ${a} · `, frac(senT(B), senT(A)), ' = ', dI(cant(b, u))]) },
      fig: { g: [A, B, C], rot: { A: `${A}°`, B: `${B}°`, a: `${a} ${u}`, b: '?' } },
    };
  }
  // ls-ala (nivel 2): dos ángulos y el lado entre ellos; primero sale el tercer ángulo.
  function casoLsAla(rr) {
    let A, B, C, c;
    do { [A, B, C] = rr.uno(TRIOS); c = rr.uno([6, 8, 10, 12, 14, 20, 24, 25]); } while (C === 90 || A === B);
    const a = c * sv(A) / sv(C), u = rr.uno(['cm', 'm']);
    return {
      pregunta: jN(`En un triángulo ABC, A = ${A}°, B = ${B}° y el lado AB mide ${c} ${u}. ¿Cuánto mide el lado BC?`),
      datos: ['Los ángulos de un triángulo suman 180°.', senos(A, C)],
      opciones: opcionesDe(a, [
        { id: 'sin-c', valor: c * sv(A) / sv(B), error: 'LS-SIN-C', siFuera: `Ahí AB se emparejó con B, pero AB está frente a C. Así sale ${exT(c * sv(A) / sv(B))} ${u}.` },
        { id: 'inversa', valor: c * sv(C) / sv(A), error: 'LS-INVERSA', siFuera: `La pareja está invertida: BC va con sen A y AB con sen C. Así sale ${exT(c * sv(C) / sv(A))} ${u}.` },
        { id: 'proporcional', valor: c * A / C, error: 'TR10', siFuera: `Los lados no son proporcionales a los ángulos sino a sus senos: ${c} · ${A}/${C} = ${exT(c * A / C)} ${u}.` },
        { id: 'otro', valor: c * sv(B) / sv(C), error: 'LS-OPUESTO', siFuera: `Ese es AC, frente a B: ${exT(c * sv(B) / sv(C))} ${u}. BC está frente a A.` },
      ], v => cant(v, u)),
      solucion: { texto: `C = 180° − ${A}° − ${B}° = ${C}°. AB está frente a C: esa es la pareja completa. BC está frente a A.`,
        ecuacion: junto(['BC = ', `${c} · `, frac(`sen ${A}°`, `sen ${C}°`), ` = ${c} · `, frac(senT(A), senT(C)), ' = ', dO(cant(a, u))]) },
      fig: { g: [A, B, C], rot: { A: `${A}°`, B: `${B}°`, c: `${c} ${u}`, a: '?' } },
    };
  }
  // ls-razon (nivel 3): los ángulos (o los senos) están en una razón; se pide un lado o el perímetro.
  const RAZONES = [{ r: [1, 2, 3], g: [30, 60, 90] }, { r: [1, 1, 4], g: [30, 30, 120] }, { r: [1, 1, 2], g: [45, 45, 90] }];
  const SENOS_R = [[3, 5, 7], [2, 3, 4], [4, 5, 6], [5, 6, 7], [3, 4, 5], [2, 3, 3]];
  function casoLsRazon(rr) {
    if (rr() < 0.5) {
      const R = rr.uno(RAZONES), k = rr.uno([2, 3, 4, 5, 6, 8, 10]), u = 'cm';
      const lados = R.g.map(g => k * sv(g) / sv(R.g[0])), P = lados[0] + lados[1] + lados[2], M = Math.max(...lados);
      const pidePer = rr() < 0.5, ok = pidePer ? P : M;
      const prop = R.r.map(x => k * x / R.r[0]);
      return {
        pregunta: jN(`Los ángulos A, B y C de un triángulo están en la razón ${R.r.join(' : ')}, y el lado menor mide ${k} ${u}. ¿Cuánto mide ${pidePer ? 'el perímetro' : 'el lado mayor'}?`),
        datos: ['Los ángulos de un triángulo suman 180°.', senos(...R.g)],
        opciones: opcionesDe(ok, [
          { id: 'proporcional', valor: pidePer ? prop[0] + prop[1] + prop[2] : Math.max(...prop), error: 'TR10', siFuera: `Ahí los lados van en la razón de los ángulos, ${R.r.join(' : ')}. Van en la razón de sus senos; así sale ${exT(pidePer ? prop[0] + prop[1] + prop[2] : Math.max(...prop))} ${u}.` },
          { id: 'menor', valor: pidePer ? 3 * k : k * sv(R.g[1]) / sv(R.g[0]), error: 'LS-OPUESTO', siFuera: pidePer ? `Eso toma los tres lados iguales al menor: 3 · ${k} = ${3 * k} ${u}.` : `Ese es el lado del ángulo del medio, ${R.g[1]}°: ${exT(k * sv(R.g[1]) / sv(R.g[0]))} ${u}.` },
          { id: 'inversa', valor: pidePer ? k + k * sv(R.g[0]) / sv(R.g[1]) + k * sv(R.g[0]) / sv(R.g[2]) : k * sv(R.g[0]) / sv(R.g[2]), error: 'LS-INVERSA', siFuera: `Ahí cada razón está invertida: los otros lados salen menores que ${k} ${u}, y ${k} ${u} era el lado menor.` },
        ], v => cant(v, u)),
        solucion: { texto: `Con ${R.r.join(' + ')} = ${R.r[0] + R.r[1] + R.r[2]} partes de ${180 / (R.r[0] + R.r[1] + R.r[2])}°, los ángulos miden ${R.g.join('°, ')}°. Los lados van como sus senos: ${R.g.map(senT).join(' : ')}.`,
          ecuacion: junto([pidePer ? 'perímetro' : 'lado mayor', ' = ', pidePer ? lados.map(exT).join(' + ') + ' = ' : '', dO(cant(ok, u))]) },
        fig: null,
      };
    }
    const r = rr.uno(SENOS_R), s = r[0] + r[1] + r[2], k = rr.uno([2, 3, 4, 5]), P = s * k, M = Math.max(...r) * k;
    const min = Math.min(...r) * k;
    return {
      pregunta: jN(`En un triángulo, sen A : sen B : sen C = ${r.join(' : ')} y el perímetro mide ${P} cm. ¿Cuánto mide el lado mayor?`),
      datos: ['Ley de senos: a/sen A = b/sen B = c/sen C.'],
      opciones: opcionesDe(M, [
        { id: 'tercio', valor: P / 3, error: 'LS-IGUALES', siFuera: `${P}/3 = ${exT(P / 3)} cm reparte el perímetro en tres partes iguales: sería un triángulo equilátero.` },
        { id: 'menor', valor: min, error: 'LS-INVERSA', siFuera: `${min} cm es el lado menor: el de seno ${Math.min(...r)}.` },
        { id: 'senos', valor: Math.max(...r), error: 'LS-PARTE', siFuera: `${Math.max(...r)} es la parte del seno, no el lado: falta multiplicar por lo que vale cada parte.` },
        { id: 'doble', valor: 2 * M, error: 'LS-DOBLE', siFuera: `${2 * M} cm toma cada parte del doble: la suma pasaría de ${P} cm.` },
      ], v => cant(v, 'cm')),
      solucion: { texto: `Cada lado es proporcional a su seno: a : b : c = ${r.join(' : ')}. Son ${s} partes en ${P} cm: cada parte vale ${k} cm.`,
        ecuacion: junto(['lado mayor = ', `${Math.max(...r)} · ${k} = `, dO(`${M} cm`)]) },
      fig: null,
    };
  }

  // ---------- Idea 2: el caso ambiguo (casos de «Ahora tú» y de la práctica) ----------
  // Configuraciones LLA con dos triángulos y senos notables: A, b, a (a escala k) y los dos valores de B.
  const AMBIGUOS = [
    { A: 53, b: 6, a: 5, B: 74 }, { A: 37, b: 8, a: 6, B: 53 }, { A: 16, b: 15, a: 7, B: 37 },
    { A: 45, b: 6, a: '2√6', av: 2 * Math.sqrt(6), B: 60 }, { A: 30, b: '4√2', bv: 4 * Math.SQRT2, a: 4, B: 45 },
  ];
  const valA = K => (K.av || K.a), valB = K => (K.bv || K.b);
  // ca-cuantos (nivel 1): cuántos triángulos dan A, b y a. Compara a con h = b · sen A y con b.
  const CUANTOS = ['Ninguno', 'Uno, rectángulo en B', 'Uno, no rectángulo', 'Dos'];
  function casoCaCuantos(rr) {
    const A = rr.uno([30, 37, 53, 120]), b = rr.uno([10, 15, 20, 25]), h = A === 120 ? null : b * sv(A);
    const tipo = A === 120 ? rr.uno([0, 2]) : rr.uno([0, 1, 2, 3]);
    let a, ok;
    if (A === 120) { a = tipo === 0 ? b - rr.uno([1, 2, 3]) : b + rr.uno([2, 4, 5]); ok = tipo === 0 ? 0 : 2; }
    else if (tipo === 0) { a = Math.floor(h) - rr.uno([1, 2]); ok = 0; }
    else if (tipo === 1) { a = h; ok = 1; }
    else if (tipo === 2) { a = Math.floor(h) + 1 + rr.ent(0, Math.max(0, b - Math.floor(h) - 3)); if (a >= b) a = b - 1; ok = 3; }
    else { a = b + rr.uno([0, 2, 5]); ok = 2; }
    // Si a = b · tan A, el único triángulo es rectángulo en C (15, 20 y 53° dan 15-20-25): «Uno, no rectángulo» sería falso.
    if (!(a > 0) || (tipo === 2 && !(a > h && a < b)) || (ok === 2 && A !== 120 && Math.abs(a - b * sv(A) / cv_(A)) < 1e-9)) return casoCaCuantos(rr);
    const txt = CUANTOS[ok];
    const exp = {
      0: A === 120 ? `Con A obtuso, a tiene que ser el lado mayor; ${fx(a)} no pasa de ${b}.` : `a = ${fx(a)} no llega a la altura h = ${b} · sen ${A}° = ${fx(h)}: el compás no toca la base.`,
      1: `a = ${fx(a)} es justo la altura h = ${b} · sen ${A}°: el compás toca la base en un punto.`,
      2: A === 120 ? `Con A obtuso y a = ${fx(a)} mayor que b = ${b}, el compás corta la base una vez del lado útil.` : `a = ${fx(a)} no es menor que b = ${b}: el segundo corte cae ${a === b ? 'justo en A' : 'detrás de A'}.`,
      3: `h = ${fx(h)} < a = ${fx(a)} < b = ${b}: el compás corta la base dos veces, del mismo lado de A.`,
    };
    const err = { 0: 'LS-NINGUNO', 1: 'LS-TOCA', 2: 'LS-INVERSA', 3: 'LS-SEGUNDO-SIEMPRE' };
    const SI = { 0: 'Ninguno sería si a no llegara a la altura h.', 1: 'Uno rectángulo sería si a midiera justo h.',
      2: 'Uno no rectángulo sería si a fuera mayor o igual que b.', 3: 'Dos sería si a pasara la altura y fuera menor que b.' };
    return {
      pregunta: `En un triángulo, A = ${A}°, b = ${b} y a = ${fx(a)}. ¿Cuántos triángulos cumplen esos datos?`,
      datos: A === 120 ? ['En todo triángulo, el lado mayor está frente al ángulo mayor.'] : [senos(A), 'La altura desde C mide h = b · sen A.'],
      opciones: [{ id: 'c', texto: txt, correcta: true }].concat(CUANTOS.map((t, k) => ({ t, k })).filter(x => x.k !== ok).map(x => (
        { id: 'x' + x.k, texto: x.t, error: err[x.k], siFuera: `${SI[x.k]} Aquí: ${exp[ok]}` }))),
      solucion: { texto: exp[ok], ecuacion: A === 120 ? junto([aa, ` = ${fx(a)}`, ok ? ' > ' : ' < ', bb, ` = ${b}`]) : junto(['h = ', `${b} · sen ${A}° = ${fx(h)}`]) },
      fig: null,
    };
  }
  // ca-segundo (nivel 2): la calculadora da un B agudo; el otro posible es 180° − B, si cabe con A.
  function casoCaSegundo(rr) {
    const K = rr.uno(AMBIGUOS), k = typeof K.a === 'string' || typeof K.b === 'string' ? 1 : rr.uno([1, 2, 3]);
    const at = typeof K.a === 'string' ? K.a : String(K.a * k), bt = typeof K.b === 'string' ? K.b : String(K.b * k);
    const B2 = 180 - K.B, C1 = 180 - K.A - K.B;
    return {
      pregunta: jN(`En un triángulo, A = ${K.A}°, b = ${bt} y a = ${at}. Con la ley de senos sale sen B = ${senT(K.B)} y la calculadora da B ${CONV(K.B) ? "≈" : "="} ${K.B}°. ¿Cuál es el otro valor posible de B?`),
      datos: [`sen (180° − x) = sen x.`, senos(K.B)],
      opciones: opcionesDe(B2, [
        { id: 'c-primero', valor: C1, error: 'LS-SUPLE-MAL', siFuera: `${C1}° = 180° − ${K.A}° − ${K.B}° es el ángulo C del primer triángulo, no otro B.` },
        { id: 'mismo', valor: K.B, error: 'LS-INVERSA', siFuera: `${K.B}° es el que dio la calculadora; se pide el otro.` },
        { id: 'complemento', valor: 90 - K.B === K.B ? null : 90 - K.B, error: 'LS-SUPLE-MAL', siFuera: `${90 - K.B}° = 90° − ${K.B}° es el complemento: su seno es el coseno de ${K.B}°, no el mismo seno.` },
        { id: 'mas-a', valor: K.B + K.A, error: 'LS-SUPLE-MAL', siFuera: `${K.B + K.A}° suma A al primer B; el seno de ${K.B + K.A}° no es ${senT(K.B)}.` },
        { id: 'doble', valor: 2 * K.B, error: 'LS-SUPLE-MAL', siFuera: `${2 * K.B}° es el doble de ${K.B}°; el otro ángulo con el mismo seno es su suplemento.` },
      ].filter(x => x.valor > 0 && x.valor < 180), v => `${fx(v)}°`),
      solucion: { texto: `El ángulo suplementario tiene el mismo seno. Cabe con A: ${K.A}° + ${B2}° = ${K.A + B2}° es menor que 180°.`,
        ecuacion: junto([BB, ' = 180° − ', `${K.B}° = `, dH(`${B2}°`)]) },
      fig: null,
    };
  }
  // ca-unico (nivel 3): el dato extra (B obtuso, triángulo oblicuángulo o acutángulo) deja un solo triángulo.
  function casoCaUnico(rr) {
    const K = rr.uno(AMBIGUOS), k = typeof K.a === 'string' || typeof K.b === 'string' ? 1 : rr.uno([1, 2, 3]);
    const at = typeof K.a === 'string' ? K.a : String(K.a * k), bt = typeof K.b === 'string' ? K.b : String(K.b * k);
    const B1 = K.B, B2 = 180 - K.B, C1 = 180 - K.A - B1, C2 = 180 - K.A - B2;
    // Qué dato decide: «B obtuso» elige B2; «C obtuso» elige B1 si C1 > 90; «acutángulo» elige B1 si C1 < 90.
    const opcionesDato = [{ dato: 'el ángulo B es obtuso', B: B2, C: C2, otroC: C1 }];
    if (C1 > 90) opcionesDato.push({ dato: 'el ángulo C es obtuso', B: B1, C: C1, otroC: C2, pideB: true });
    if (C1 < 90) opcionesDato.push({ dato: 'sus tres ángulos son agudos', B: B1, C: C1, otroC: C2 });
    const D = rr.uno(opcionesDato);
    if (D.pideB) return {
      pregunta: jN(`En un triángulo, A = ${K.A}°, b = ${bt}, a = ${at} y ${D.dato}. ¿Cuánto mide el ángulo B?`),
      datos: [LS_DATO, senos(K.A, K.B), 'Los ángulos de un triángulo suman 180°.'],
      opciones: opcionesDe(D.B, [
        { id: 'otro', valor: B2, error: 'LS-INVERSA', siFuera: `Con B = ${B2}°, C mediría ${C2}°, que no es obtuso.` },
        { id: 'angc', valor: D.C, error: 'LS-OPUESTO', siFuera: `${D.C}° es el ángulo C; se pide B.` },
        { id: 'c2', valor: C2, error: 'LS-SUPLE-MAL', siFuera: `${C2}° es C en el otro triángulo, no B.` },
        { id: 'comp', valor: 90 - B1, error: 'LS-SUPLE-MAL', siFuera: `${90 - B1}° es el complemento de ${B1}°; no tiene el mismo seno.` },
      ], v => `${fx(v)}°`),
      solucion: { texto: `sen B = ${senT(K.B)}: B vale ${B1}° o ${B2}°. Con ${B1}°, C = ${C1}°, obtuso; con ${B2}°, C = ${C2}°.`,
        ecuacion: junto([BB, ' = ', dH(`${B1}°`)]) },
      fig: null,
    };
    return {
      pregunta: jN(`En un triángulo, A = ${K.A}°, b = ${bt}, a = ${at} y ${D.dato}. ¿Cuánto mide el ángulo C?`),
      datos: [LS_DATO, senos(K.A, K.B), 'Los ángulos de un triángulo suman 180°.'],
      opciones: opcionesDe(D.C, [
        { id: 'otro', valor: D.otroC, error: 'LS-INVERSA', siFuera: `${D.otroC}° es el ángulo C del otro triángulo, el que no cumple que ${D.dato}.` },
        { id: 'b', valor: D.B, error: 'LS-OPUESTO', siFuera: `${D.B}° es el ángulo B; se pide C = 180° − A − B.` },
        { id: 'otro-b', valor: 180 - D.B, error: 'LS-SUPLE-MAL', siFuera: `${180 - D.B}° es el otro valor de B, no C.` },
        { id: 'suma', valor: 180 - K.A, error: 'LS-SIN-C', siFuera: `${180 - K.A}° = 180° − ${K.A}° olvida restar B.` },
      ], v => `${fx(v)}°`),
      solucion: { texto: `sen B = ${senT(K.B)}: B vale ${B1}° o ${B2}°. Como ${D.dato}, B = ${D.B}°.`,
        ecuacion: junto([CC, ` = 180° − ${K.A}° − ${D.B}° = `, dH(`${D.C}°`)]) },
      fig: null,
    };
  }

  // ---------- Idea 3: ley de cosenos (casos de «Ahora tú» y de la práctica) ----------
  // a² = b² + c² − 2bc cos A, con cos A exacto (ángulos de la unidad).
  const lc2 = (b, c, A) => b * b + c * c - 2 * b * c * cv_(A);
  // lc-lado (nivel 1): dos lados y el ángulo entre ellos; se pide el tercero.
  function casoLcLado(rr) {
    let b, c, A;
    do { b = rr.ent(2, 9); c = rr.ent(b + 1, 12); A = rr.uno([60, 120, 37, 53, 127, 143]); }
    while ((b === 3 && c === 5 && A === 120) || !Number.isInteger(Math.round(lc2(b, c, A) * 1e9) / 1e9) || lc2(b, c, A) > 400);
    const a2 = lc2(b, c, A), a = Math.sqrt(a2), corr = 2 * b * c * cv_(A);
    return {
      pregunta: `En un triángulo, b = ${b}, c = ${c} y el ángulo A entre ellos mide ${A}°. ¿Cuánto mide el lado a?`,
      datos: [LC_DATO, cosenos(A)],
      opciones: opcionesDe(a, [
        { id: 'signo', valor: Math.sqrt(b * b + c * c + corr), error: 'LC-SIGNO', siFuera: `Ahí la corrección tiene el signo cambiado: ${A > 90 ? 'con A obtuso, cos A es negativo y −2bc cos A suma' : 'con A agudo, cos A es positivo y −2bc cos A resta'}.` },
        { id: 'pitagoras', valor: Math.sqrt(b * b + c * c), error: 'LC-PITAGORAS', siFuera: `√(${b}² + ${c}²) es Pitágoras: vale solo si A = 90°.` },
        { id: 'suma', valor: b + c, error: 'LC-SUMA', siFuera: `${b} + ${c} = ${b + c} es lo que mide el camino por los dos lados, no el lado de enfrente.` },
        { id: 'sin-raiz', valor: a2, error: 'LC-SIN-RAIZ', siFuera: `${exT(a2)} es a²: falta sacar la raíz.` },
      ], v => exT(v) + (ex(v).irr ? ` ≈ ${fx(v)}` : '')),
      solucion: { texto: `Dos lados y el ángulo entre ellos: ley de cosenos. ${A > 90 ? 'A es obtuso: cos A es negativo y la corrección suma.' : 'A es agudo: la corrección resta.'}`,
        ecuacion: junto([sup2(aa), ` = ${b * b} + ${c * c} − 2 · ${b} · ${c} · (${cosT(A)}) = ${exT(a2)}  ⇒  `, aa, ' = ', dO(exT(a) + (ex(a).irr ? ` ≈ ${fx(a)}` : ''))]) },
      fig: { g: [A, asen(b * sen(A) / a)], rot: { A: `${A}°`, b: String(b), c: String(c), a: '?' } },
    };
  }
  // lc-angulo (nivel 2): los tres lados; se pide el ángulo frente a uno.
  const TRES = [{ a: 7, b: 3, c: 5, A: 120 }, { a: 7, b: 5, c: 8, A: 60 }, { a: 13, b: 7, c: 8, A: 120 }, { a: 13, b: 8, c: 15, A: 60 },
    { a: 5, b: 5, c: 8, A: 37 }, { a: 19, b: 5, c: 16, A: 120 }, { a: 14, b: 6, c: 10, A: 120 }, { a: 19, b: 5, c: 21, A: 60 }];
  function casoLcAngulo(rr) {
    let T, k;
    do { T = rr.uno(TRES); k = T.a > 10 ? 1 : rr.uno([1, 2]); } while (T.a === 7 && T.b === 3 && k === 1);
    const a = T.a * k, b = T.b * k, c = T.c * k, num = b * b + c * c - a * a, cosA = num / (2 * b * c), g = mcd(num, 2 * b * c);
    const cosTx = `${num < 0 ? '−' : ''}${Math.abs(num) / g}/${2 * b * c / g}`;
    return {
      pregunta: `Los lados de un triángulo miden a = ${a}, b = ${b} y c = ${c}. ¿Cuánto mide el ángulo A, frente al lado a?`,
      datos: [LC_DATO, T.A === 37 ? cosenos(37, 53) : cosenos(60, 120)],
      opciones: opcionesDe(T.A, [
        { id: 'signo', valor: 180 - T.A, error: 'LC-SIGNO', siFuera: `${180 - T.A}° tiene el coseno con el signo cambiado: cos A = ${cosTx}.` },
        { id: 'recto', valor: 90, error: 'LC-PITAGORAS', siFuera: `90° supone Pitágoras: ${b}² + ${c}² = ${b * b + c * c} no es ${a}² = ${a * a}.` },
        { id: 'seno', valor: { 60: 30, 120: 150, 37: 53 }[T.A], error: 'LC-COS', siFuera: `${{ 60: 30, 120: 150, 37: 53 }[T.A]}° tiene seno ${cosTx.replace('−', '')}; aquí ese valor es el coseno${cosA < 0 ? ', y negativo' : ''}.` },
        { id: 'otro', valor: T.A === 37 ? 45 : 45, error: 'LC-COS', siFuera: `cos 45° = √2/2, no ${cosTx}.` },
      ], v => `${fx(v)}°`),
      solucion: { texto: 'Se despeja cos A de la ley de cosenos.',
        ecuacion: junto(['cos ', AA, ' = ', frac(`${b * b} + ${c * c} − ${a * a}`, `2 · ${b} · ${c}`), ' = ', frac(String(num), String(2 * b * c)), ` = ${cosTx}  ⇒  `, AA, ' = ', dH(`${T.A}°`)]) },
      fig: { g: [T.A, asen(b * sen(T.A) / a)], noEsc: true, rot: { a: String(a), b: String(b), c: String(c), A: '?' } },
    };
  }
  // lc-forma (nivel 3): una igualdad entre lados delata el ángulo (a² = b² + c² ± k·bc).
  const FORMAS = [{ k: '', v: -1, A: 60 }, { k: '', v: 1, A: 120 }, { k: '√2 ', v: -Math.SQRT2, A: 45 }, { k: '√2 ', v: Math.SQRT2, A: 135 },
    { k: '√3 ', v: -Math.sqrt(3), A: 30 }, { k: '√3 ', v: Math.sqrt(3), A: 150 }];
  function casoLcForma(rr) {
    const F = rr.uno(FORMAS), prod = rr() < 0.4 && F.k === '';
    const expr = prod ? (F.v < 0 ? '(b + c − a)(b + c + a) = 3bc' : '(b + c − a)(b + c + a) = bc')
      : `a² = b² + c² ${F.v < 0 ? '−' : '+'} ${F.k}bc`;
    return {
      pregunta: `En un triángulo ABC se cumple ${expr}. ¿Cuánto mide el ángulo A?`,
      datos: [LC_DATO, prod ? '(b + c)² = b² + 2bc + c².' : cosenos(Math.min(F.A, 180 - F.A), Math.max(F.A, 180 - F.A))],
      opciones: opcionesDe(F.A, [
        { id: 'signo', valor: 180 - F.A, error: 'LC-SIGNO', siFuera: `${180 - F.A}° sale si se olvida que la ley trae −2bc cos A: el signo de cos A cambia.` },
        { id: 'complemento', valor: 90 - F.A > 0 ? 90 - F.A : F.A - 90, error: 'LC-COS', siFuera: 'Ese ángulo tiene ese valor como seno, no como coseno.' },
        { id: 'recto', valor: 90, error: 'LC-PITAGORAS', siFuera: '90° pide a² = b² + c², sin término con bc.' },
        { id: 'otro', valor: F.A === 45 || F.A === 135 ? 60 : 45, error: 'LC-COS', siFuera: `El coseno de ${F.A === 45 || F.A === 135 ? '60° es 1/2' : '45° es √2/2'}: no es el que da la igualdad.` },
        ...(F.A > 90 ? [{ id: 'cuadrante', valor: 360 - F.A, error: 'LC-CUADRANTE', siFuera: `${360 - F.A}° también tiene ese coseno, pero un ángulo de triángulo mide menos de 180°.` }] : []),
      ], v => `${fx(v)}°`),
      solucion: { texto: prod ? `Se abre el producto: (b + c)² − a² = ${F.v < 0 ? '3bc' : 'bc'}, o sea a² = b² + c² ${F.v < 0 ? '−' : '+'} bc. Se compara con la ley de cosenos.` : 'Se compara con la ley de cosenos: el término con bc es −2bc cos A.',
        ecuacion: junto(['−2 cos ', AA, ` = ${F.v < 0 ? '−' : ''}${F.k.trim() || '1'}  ⇒  cos `, AA, ` = ${F.v < 0 ? '' : '−'}${F.k.trim() || '1'}/2  ⇒  `, AA, ' = ', dH(`${F.A}°`)]) },
      fig: null,
    };
  }

  // ---------- Idea 4: ¿senos, cosenos o una altura? (casos de «Ahora tú» y de la práctica) ----------
  // Cotangentes exactas de los ángulos de la base (la altura parte la base en h · cot B y h · cot C).
  const COT = { 30: Math.sqrt(3), 37: 4 / 3, 45: 1, 53: 3 / 4, 60: Math.sqrt(3) / 3 };
  const TAN_T = { 30: '√3/3', 37: '3/4', 45: '1', 53: '4/3', 60: '√3' }, COT_T = { 30: '√3', 37: '4/3', 45: '1', 53: '3/4', 60: '√3/3' };
  const tanDato = (...gs) => `${lista([...new Set(gs)].map(g => `tan ${g}° = ${TAN_T[g]}`))}${conv(gs)}.`;
  // Suma escrita como la escribe el examen: «4 + 4√3» (lo racional primero) si no sale un solo término.
  function sumaT(x, y) {
    const z = ex(x + y);
    if (z && !z.aprox) return z.t;
    const [p, q] = ex(x).irr ? [y, x] : [x, y];
    return `${exT(p)} + ${exT(q)}`;
  }
  const conAprox = (t, v, u = '') => (/[√/]/.test(t) ? `${t}${u} ≈ ${fx(v)}${u}` : `${t}${u}`);
  // ql-cual (nivel 1): qué ley usan los datos para hallar lo pedido.
  const LEYES = ['Ley de senos', 'Ley de cosenos', 'Pitágoras', 'Ninguna: faltan datos'];
  const DATOS_LEY = [
    { d: 'A = 40°, B = 75° y a = 9', p: 'el lado b', ley: 0, por: 'a y A forman una pareja completa; b va con B.' },
    { d: 'b = 6, c = 9 y el ángulo A entre ellos, 50°', p: 'el lado a', ley: 1, por: 'no hay pareja completa: dos lados y el ángulo comprendido.' },
    { d: 'a = 5, b = 7 y c = 9', p: 'el ángulo C', ley: 1, por: 'con los tres lados, el ángulo sale de la ley de cosenos.' },
    { d: 'A = 35°, B = 80° y c = 10', p: 'el lado a', ley: 0, por: 'C = 180° − 35° − 80° = 65° completa la pareja c–C; a va con A.' },
    { d: 'a = 12, b = 8 y A = 70°', p: 'el ángulo B', ley: 0, por: 'a y A forman una pareja completa; como a > b, hay un solo triángulo.' },
    { d: 'a = 7, c = 4 y el ángulo B entre ellos, 110°', p: 'el lado b', ley: 1, por: 'dos lados y el ángulo comprendido: no hay pareja completa.' },
    { d: 'B = 50°, C = 60° y a = 11', p: 'el lado c', ley: 0, por: 'A = 180° − 50° − 60° = 70° completa la pareja a–A; c va con C.' },
    { d: 'a = 8, b = 10 y c = 13', p: 'el ángulo B', ley: 1, por: 'con los tres lados, cualquier ángulo sale de la ley de cosenos.' },
  ];
  function casoQlCual(rr) {
    const D = rr.uno(DATOS_LEY), ok = LEYES[D.ley];
    const SI = {
      0: 'La ley de senos pide un lado con su ángulo opuesto, los dos conocidos.',
      1: 'La ley de cosenos sirve cuando hay dos lados y el ángulo entre ellos, o los tres lados.',
      2: 'Pitágoras pide un ángulo de 90°, y aquí no hay ninguno.',
      3: 'Con estos tres datos el triángulo queda decidido: lo que piden se puede calcular.',
    };
    return {
      pregunta: `En un triángulo se conocen ${D.d}. ¿Con qué se halla ${D.p}?`,
      datos: [LS_DATO, LC_DATO, 'Los ángulos de un triángulo suman 180°.'],
      opciones: [{ id: 'c', texto: ok, correcta: true }].concat(LEYES.map((t, k) => ({ t, k })).filter(x => x.k !== D.ley).map(x => (
        { id: 'l' + x.k, texto: x.t, error: 'LEY-EQUIVOCADA', siFuera: SI[x.k] }))),
      solucion: { texto: `${ok}: ${D.por}`, ecuacion: D.ley === 0 ? LS : LC },
      fig: null,
    };
  }
  // ql-altura (nivel 2): dos ángulos notables sobre la base a; la altura desde A la parte en dos triángulos rectángulos.
  const BASES = [[37, 45], [53, 45], [37, 53], [45, 45], [53, 53], [37, 37], [30, 60], [60, 30], [45, 37]];
  function casoQlAltura(rr) {
    let B, C, k;
    do { [B, C] = rr.uno(BASES); k = rr.ent(1, 4); } while (B === 53 && C === 45 && k === 2);
    const s = COT[B] + COT[C], den = { '37,45': 7, '45,37': 7, '53,45': 7, '37,53': 25, '45,45': 2, '53,53': 3, '37,37': 8, '30,60': 4, '60,30': 4 }[[B, C].join(',')];
    const a = den * k * (B === 30 || B === 60 ? 2 : 1), h = a / s;
    const ht = exT(h);
    return {
      pregunta: `En el triángulo ABC, B = ${B}°, C = ${C}° y BC = ${a}. ¿Cuánto mide la altura que baja desde A?`,
      datos: [tanDato(B, C)],
      opciones: opcionesDe(h, [
        { id: 'mitad', valor: a / 2, error: 'ALT-MITAD', siFuera: B === C ? null : `${exT(a / 2)} es la mitad de BC: la altura cae en el medio solo si B = C.` },
        { id: 'hipotenusa', valor: a * sv(B), error: 'ALT-HIPOTENUSA', siFuera: `${exT(a * sv(B))} = ${a} · sen ${B}° toma BC como hipotenusa; BC no es lado de ningún triángulo rectángulo.` },
        { id: 'todo', valor: a / COT[C], error: 'ALT-TODO', siFuera: `${exT(a / COT[C])} = ${a} · tan ${C}° toma toda la base como cateto del triángulo con ${C}°.` },
        { id: 'una', valor: a / COT[B], error: 'ALT-TODO', siFuera: `${exT(a / COT[B])} = ${a} · tan ${B}° toma toda la base como cateto del triángulo con ${B}°.` },
        { id: 'tangentes', valor: a / (1 / COT[B] + 1 / COT[C]), error: 'ALT-TAN', siFuera: `${exT(a / (1 / COT[B] + 1 / COT[C]))} sale con BH = h · tan ${B}°: el cateto junto a ${B}° es h/tan ${B}°.` },
        { id: 'medio', valor: a / 2 / COT[Math.min(B, C)], error: 'ALT-MITAD', siFuera: B === C ? null : `${exT(a / 2 / COT[Math.min(B, C)])} supone que la altura cae en el medio de BC; eso pasa solo si B = C.` },
      ].filter(x => x.siFuera), v => conAprox(exT(v), v)),
      solucion: { texto: `La altura h parte BC en BH = h/tan ${B}° y HC = h/tan ${C}°: dos triángulos rectángulos con ángulos notables.`,
        ecuacion: junto(['h · (', COT_T[B], ' + ', COT_T[C], `) = ${a}  ⇒  h = `, neg(conAprox(ht, h))]) },
      fig: { v: ['B', 'C', 'A'], g: [B, C], rot: { B: `${B}°`, C: `${C}°`, a: String(a) } },
    };
  }
  // ql-examen (nivel 3): con AB y los dos ángulos de la base (el tercero no es notable), se pide BC o AC: una altura.
  const EXAMEN4 = [[45, 30], [45, 60], [60, 45], [37, 45], [53, 45], [53, 30], [45, 53]];
  const SEN_INV = { 30: 2, 37: 5 / 3, 45: Math.SQRT2, 53: 5 / 4, 60: 2 / Math.sqrt(3) };
  function casoQlExamen(rr) {
    const [B, C] = rr.uno(EXAMEN4), h = rr.uno(B === 60 ? [3, 6] : B === 37 || B === 53 ? [12, 24] : [2, 4, 6, 8]);
    const AB = h * SEN_INV[B], BH = h * COT[B], HC = h * COT[C], AC = h * SEN_INV[C], pide = rr.uno(['BC', 'AC']);
    const ok = pide === 'BC' ? BH + HC : AC;
    const txt = v => conAprox(v === BH + HC ? sumaT(BH, HC) : exT(v), v);
    const errores = pide === 'BC' ? [
      { id: 'bh', valor: BH, error: 'LP-UNA', siFuera: `${exT(BH)} es solo BH, el tramo junto a B; falta HC.` },
      { id: 'hc', valor: HC, error: 'LP-OTRA', siFuera: `${exT(HC)} es solo HC, el tramo junto a C; falta BH.` },
      { id: 'tan', valor: h / COT[B] + h / COT[C], error: 'ALT-TODO', siFuera: 'Ahí cada tramo salió de multiplicar h por la tangente; desde el ángulo de la base, el tramo es h dividido entre la tangente.' },
      { id: 'ac', valor: AC, error: 'LEY-EQUIVOCADA', siFuera: `${exT(AC)} es AC, no BC.` },
    ] : [
      { id: 'h', valor: h, error: 'ALT-HIPOTENUSA', siFuera: `${h} es la altura AH; AC es la hipotenusa del triángulo AHC.` },
      { id: 'ab', valor: AB, error: 'LEY-EQUIVOCADA', siFuera: `${exT(AB)} es AB: el triángulo no es isósceles.` },
      { id: 'hc', valor: HC, error: 'LP-OTRA', siFuera: `${exT(HC)} es HC, el cateto junto a C; AC es la hipotenusa.` },
      { id: 'por', valor: h * sv(C), error: 'LS-SIN-DIVIDIR', siFuera: `${exT(h * sv(C))} = ${h} · sen ${C}° multiplica; la hipotenusa se halla dividiendo entre el seno.` },
    ];
    return {
      pregunta: `En el triángulo ABC, B = ${B}°, C = ${C}° y AB = ${exT(AB)}. ¿Cuánto mide ${pide}?`,
      datos: [senos(B, C), tanDato(B, C)],
      opciones: opcionesDe(ok, errores, txt),
      solucion: { texto: `El ángulo A = ${180 - B - C}° no es notable; B y C sí. Se baja la altura desde A: h = AB · sen ${B}° = ${h}. ${pide === 'BC' ? `BH = h/tan ${B}° y HC = h/tan ${C}°.` : `AC = h/sen ${C}°.`}`,
        ecuacion: junto([pide, ' = ', pide === 'BC' ? `${exT(BH)} + ${exT(HC)} = ` : `${h} ÷ ${senT(C)} = `, neg(txt(ok))]) },
      fig: { v: ['B', 'C', 'A'], g: [B, C], rot: { B: `${B}°`, C: `${C}°`, c: exT(AB), [pide === 'BC' ? 'a' : 'b']: '?' } },
    };
  }

  // ---------- Idea 5: proyecciones y tangentes (casos de «Ahora tú» y de la práctica) ----------
  const COS_T = { 16: '24/25', 30: '√3/2', 37: '4/5', 45: '√2/2', 53: '3/5', 60: '1/2', 74: '7/25', 90: '0',
    120: '−1/2', 127: '−3/5', 135: '−√2/2', 143: '−4/5', 150: '−√3/2' };
  // Fracción siempre como fracción («3/8», no «0,375»): las razones de esta idea se leen así.
  function frT(x) {
    for (let q = 1; q <= 400; q++) { const p = Math.round(Math.abs(x) * q); if (Math.abs(Math.abs(x) * q - p) < 1e-9 * Math.max(1, p)) { const g = mcd(p, q); return `${x < 0 ? '−' : ''}${p / g}${q / g === 1 ? '' : '/' + q / g}`; } }
    return exT(x);
  }
  const cosDatoT = (...gs) => `${lista([...new Set(gs)].map(g => `cos ${g}° = ${COS_T[g]}`))}${conv(gs)}.`;
  const LP = junto([cc, ' = ', aa, ' cos ', BB, ' + ', bb, ' cos ', AA]);
  const LP_DATO = ['Ley de proyecciones: ', LP, '.'];
  const LT = junto([frac(['a − b'], ['a + b']), ' = ', frac(['tan ((A − B)/2)'], ['tan ((A + B)/2)'])]);
  const LT_DATO = ['Ley de tangentes: (a − b)/(a + b) = tan ((A − B)/2) / tan ((A + B)/2).'];
  // pt-proy (nivel 1): dos lados y los ángulos de sus extremos sobre c; c = a cos B + b cos A.
  const PROY = [
    { A: 37, B: 16, k: 25 }, { A: 16, B: 37, k: 25 }, { A: 53, B: 74, k: 25 }, { A: 74, B: 53, k: 25 }, { A: 37, B: 53, k: 5, recto: true },
    { A: 30, B: 120, k: 8 }, { A: 120, B: 30, k: 8 }, { A: 60, B: 60, k: 2 }, { A: 53, B: 37, k: 5, recto: true },
    { A: 37, B: 127, k: 25 }, { A: 143, B: 16, k: 25 }, { A: 16, B: 143, k: 25 },
  ].filter(P => !P.recto);
  function casoPtProy(rr) {
    let P, m;
    do { P = rr.uno(PROY); m = rr.ent(1, 3); } while ((P.A === 30 && P.B === 120 && m === 1) || (P.A === 37 && P.B === 16 && m === 1));
    const a = m * P.k * sv(P.A), b = m * P.k * sv(P.B), cA = cv_(P.A), cB = cv_(P.B), c = a * cB + b * cA;
    const sabe = Math.abs(a * cB) + Math.abs(b * cA);
    return {
      pregunta: `En el triángulo ABC, a = ${exT(a)}, b = ${exT(b)}, A = ${P.A}° y B = ${P.B}°. ¿Cuánto mide el lado c?`,
      datos: [LP_DATO, cosDatoT(P.A, P.B)],
      opciones: opcionesDe(c, [
        { id: 'signo', valor: sabe, error: 'LP-SIGNO', siFuera: cA < 0 || cB < 0 ? `${exT(sabe)} suma las dos sombras; con un ángulo obtuso, su sombra cae afuera y resta.` : null },
        { id: 'una', valor: a * cB, error: 'LP-UNA', siFuera: `${exT(a * cB)} es solo a cos B, la sombra de a; falta la de b.` },
        { id: 'otra', valor: Math.abs(b * cA), error: 'LP-OTRA', siFuera: `${exT(Math.abs(b * cA))} es solo la sombra de b; falta la de a.` },
        { id: 'senos', valor: a * sv(P.B) + b * sv(P.A), error: 'LP-SENOS', siFuera: `${exT(a * sv(P.B) + b * sv(P.A))} usa senos; la sombra sobre c es el lado por el coseno.` },
        { id: 'suma', valor: a + b, error: 'LC-SUMA', siFuera: `${exT(a + b)} = a + b es el camino por los otros dos lados.` },
      ].filter(x => x.siFuera), v => conAprox(exT(v), v)),
      solucion: { texto: `Cada lado proyecta su sombra sobre c: la de a es a cos B; la de b, b cos A.${cA < 0 || cB < 0 ? ' El ángulo obtuso tiene coseno negativo: su sombra resta.' : ''}`,
        ecuacion: junto([cc, ` = ${exT(a)} · (${COS_T[P.B]}) + ${exT(b)} · (${COS_T[P.A]}) = `, neg(conAprox(exT(c), c))]) },
      fig: { g: [P.A, P.B], base: 6, rot: { A: `${P.A}°`, B: `${P.B}°`, a: exT(a), b: exT(b), c: '?' } },
    };
  }
  // pt-tan (nivel 2): con a, b y C, tan ((A − B)/2) por la ley de tangentes.
  const COT_MITAD = { 60: ['√3', Math.sqrt(3)], 90: ['1', 1], 120: ['√3/3', Math.sqrt(3) / 3], 74: ['4/3', 4 / 3], 106: ['3/4', 3 / 4] };
  function casoPtTan(rr) {
    let a, b, C;
    do { b = rr.ent(1, 8); a = rr.ent(b + 1, 12); C = rr.uno([60, 120, 74, 106]); } while ((a === 7 && b === 3 && C === 60) || (a === 5 && b === 3) || mcd(a, b) > 1);
    const r = (a - b) / (a + b), [ct, cv] = COT_MITAD[C], t = r * cv, m = (180 - C) / 2;
    return {
      pregunta: `En el triángulo ABC, a = ${a}, b = ${b} y C = ${C}°. ¿Cuánto vale tan ((A − B)/2)?`,
      datos: [LT_DATO, `(A + B)/2 = 90° − C/2 = ${m}°; tan ${m}° = ${ct}${C === 74 || C === 106 ? ' (convención del examen)' : ''}.`],
      opciones: opcionesDe(t, [
        { id: 'inversa', valor: cv / r, error: 'LT-INVERSA', siFuera: `${frT(cv / r)} invierte la fracción: va (a − b)/(a + b), no (a + b)/(a − b).` },
        { id: 'sin-tan', valor: r, error: 'LT-SIN-TAN', siFuera: `${frT(r)} es solo (a − b)/(a + b): falta multiplicar por tan ((A + B)/2).` },
        { id: 'divide', valor: r / cv, error: 'LT-DIVIDE', siFuera: `${frT(r / cv)} divide entre tan ((A + B)/2); hay que multiplicar por ella.` },
      ].filter(x => x.siFuera), v => (/[√]/.test(frT(v)) ? `${frT(v)} ≈ ${fx(v)}` : frT(v))),
      solucion: { texto: `Se despeja: tan ((A − B)/2) = (a − b)/(a + b) · tan ((A + B)/2), con (A + B)/2 = ${m}°.`,
        ecuacion: junto([`tan ((A − B)/2) = ${frT(r)} · ${ct} = `, neg(frT(t))]) },
      fig: null,
    };
  }
  // pt-forma (nivel 3): expresiones que se reducen con la ley de proyecciones.
  const FORMAS5 = [
    { e: 'M = (a cos B + b cos A)/(a cos C + c cos A)', v: (a, b, c) => c / b, lee: 'arriba queda c y abajo b', otro: (a, b, c) => b / c },
    { e: 'M = (b cos C + c cos B)/(a cos B + b cos A)', v: (a, b, c) => a / c, lee: 'arriba queda a y abajo c', otro: (a, b, c) => c / a },
    { e: 'M = (a cos C + c cos A)/(b cos C + c cos B)', v: (a, b, c) => b / a, lee: 'arriba queda b y abajo a', otro: (a, b, c) => a / b },
    { e: 'E = a(cos B + cos C) + b(cos A + cos C) + c(cos A + cos B)', v: (a, b, c) => a + b + c, lee: 'agrupando de a dos, cada pareja da un lado: a + b + c', otro: (a, b, c) => 2 * (a + b + c), suma: true },
  ];
  function casoPtForma(rr) {
    const F = rr.uno(FORMAS5);
    let a, b, c;
    do { a = rr.ent(3, 12); b = rr.ent(3, 12); c = rr.ent(3, 12); } while (a === b || b === c || a === c || a + b <= c || a + c <= b || b + c <= a);
    const ok = F.v(a, b, c);
    const errores = F.suma ? [
      { id: 'doble', valor: 2 * (a + b + c), error: 'LP-DOBLE', siFuera: `${2 * (a + b + c)} cuenta cada lado dos veces; cada pareja de sombras da un lado una sola vez.` },
      { id: 'mitad', valor: (a + b + c) / 2, error: 'LP-MITAD', siFuera: `${frT((a + b + c) / 2)} es el semiperímetro; la suma da el perímetro entero.` },
      { id: 'tres', valor: 3, error: 'LP-UNO', siFuera: '3 supone que cada paréntesis vale 1; lo que vale un lado es la suma de dos sombras.' },
    ] : [
      { id: 'inversa', valor: F.otro(a, b, c), error: 'LP-INVERSA', siFuera: `${frT(F.otro(a, b, c))} invierte la fracción: ${F.lee}.` },
      { id: 'uno', valor: 1, error: 'LP-UNO', siFuera: '1 supone que arriba y abajo son iguales; cada uno es un lado distinto.' },
      { id: 'lado', valor: a / b === ok ? c / a : a / b, error: 'LP-OTRA', siFuera: `${frT(a / b === ok ? c / a : a / b)} toma otra pareja de lados: mira qué lado reciben las sombras.` },
    ];
    return {
      pregunta: `En el triángulo ABC, a = ${a}, b = ${b} y c = ${c}. ¿Cuánto vale ${F.e}?`,
      datos: [LP_DATO, 'Lo mismo vale para cada lado: a = b cos C + c cos B y b = a cos C + c cos A.'],
      opciones: opcionesDe(ok, errores.filter(x => x.siFuera), v => frT(v)),
      solucion: { texto: `Por la ley de proyecciones, ${F.lee}.`, ecuacion: junto([F.e.split(' = ')[0], ' = ', neg(frT(ok))]) },
      fig: null,
    };
  }

  // ---------- Idea 6: rumbos (casos de «Ahora tú» y de la práctica) ----------
  // Un rumbo es [ns, θ, eo]: θ desde el norte o el sur, girando hacia el este o el oeste.
  const estandar = (ns, t, eo) => (ns === 'N' ? (eo === 'E' ? 90 - t : 90 + t) : (eo === 'E' ? -90 + t : -90 - t));
  const rumboTxt = (ns, t, eo) => `${ns} ${fx(t)}° ${eo}`;
  const entre = (r1, r2) => { const d = Math.abs(estandar(...r1) - estandar(...r2)) % 360; return Math.min(d, 360 - d); };
  const contrario = r => [r[0] === 'N' ? 'S' : 'N', r[1], r[2] === 'E' ? 'O' : 'E'];
  // Del ángulo estándar (desde el este, antihorario) al rumbo; 0°, 90°, 180° y 270° no son rumbos de examen.
  const rumboDeG = g => { g = ((g % 360) + 360) % 360; const ns = g < 180 ? 'N' : 'S', eo = g < 90 || g > 270 ? 'E' : 'O';
    const t = ns === 'N' ? Math.abs(90 - g) : Math.abs(270 - g); return [ns, t, eo]; };
  const RUMBO_SI = {
    resta: (r1, r2, v) => `${v}° resta los dos rumbos; eso vale solo si los dos nacen en la misma línea (norte o sur) y van hacia el mismo lado.`,
    suma: (r1, r2, v) => `${v}° suma los dos rumbos; eso vale solo si nacen en la misma línea y van hacia lados opuestos.`,
    llano: (r1, r2, v) => `${v}° = 180° − ${r1[1]}° − ${r2[1]}°: eso vale con uno al norte y otro al sur, hacia el mismo lado.`,
    este: (r1, r2, v) => `${v}° mide un rumbo desde el este; los rumbos se miden desde la línea norte-sur.`,
  };
  // Cómo se arma el ángulo entre dos rumbos que salen del mismo punto, dicho en palabras.
  // Es el camino de la regla: los dos rumbos medidos desde el norte (S θ queda a 180° − θ); mismo lado, resta; lados opuestos, suma.
  const comoEntre = (r1, r2) => {
    const n = r => (r[0] === 'N' ? r[1] : 180 - r[1]), di = r => `${r[0]} ${r[1]}° ${r[2]} a ${r[0] === 'N' ? '' : `180° − ${r[1]}° = `}${n(r)}°`, a = n(r1), b = n(r2);
    // Si las dos nacen en el sur, se miden desde el sur: la misma regla, sin pasar por 180°.
    if (r1[0] === 'S' && r2[0] === 'S') return `Desde el sur: ${r1.join(' ').replace(/(\d+)/, '$1°')} a ${r1[1]}° y ${r2.join(' ').replace(/(\d+)/, '$1°')} a ${r2[1]}°. ${r1[2] === r2[2] ? `Mismo lado: ${Math.max(r1[1], r2[1])}° − ${Math.min(r1[1], r2[1])}° = ${Math.abs(r1[1] - r2[1])}°.` : `Lados opuestos: ${r1[1]}° + ${r2[1]}° = ${r1[1] + r2[1]}°.`}`;
    const cabeza = `Desde el norte: ${di(r1)} y ${di(r2)}.`;
    if (r1[2] === r2[2]) return `${cabeza} Mismo lado: ${Math.max(a, b)}° − ${Math.min(a, b)}° = ${Math.abs(a - b)}°.`;
    return a + b <= 180 ? `${cabeza} Lados opuestos: ${a}° + ${b}° = ${a + b}°.` : `${cabeza} Lados opuestos: ${a}° + ${b}° = ${a + b}°; pasa de 180°: 360° − ${a + b}° = ${360 - a - b}°.`;
  };
  // ru-angulo (nivel 1): el ángulo entre dos rumbos que salen del mismo punto.
  function casoRuAngulo(rr) {
    let r1, r2, v;
    do {
      r1 = [rr.uno(['N', 'S']), 5 * rr.ent(2, 16), rr.uno(['E', 'O'])]; r2 = [rr.uno(['N', 'S']), 5 * rr.ent(2, 16), rr.uno(['E', 'O'])];
      v = entre(r1, r2);
    } while (v < 20 || v > 160 || r1[1] === r2[1] || (r1.join() === 'N,50,E' && r2.join() === 'S,70,E'));
    const t1 = r1[1], t2 = r2[1];
    const errores = [
      { id: 'resta', valor: Math.abs(t1 - t2), error: 'RUMBO-RESTA', siFuera: RUMBO_SI.resta(r1, r2, Math.abs(t1 - t2)) },
      { id: 'suma', valor: t1 + t2, error: 'RUMBO-SUMA', siFuera: RUMBO_SI.suma(r1, r2, t1 + t2) },
      { id: 'llano', valor: 180 - t1 - t2, error: 'RUMBO-LLANO', siFuera: RUMBO_SI.llano(r1, r2, 180 - t1 - t2) },
      { id: 'este', valor: Math.abs(90 - t1 - t2), error: 'RUMBO-ESTE', siFuera: RUMBO_SI.este(r1, r2, Math.abs(90 - t1 - t2)) },
    ];
    const como = comoEntre(r1, r2);
    return {
      pregunta: `Desde un puerto salen dos lanchas: una con rumbo ${rumboTxt(...r1)} y otra con rumbo ${rumboTxt(...r2)}. ¿Qué ángulo forman sus rutas?`,
      datos: ['El rumbo N θ E se mide desde el norte, girando θ hacia el este.', 'Del norte al sur hay 180°.'],
      opciones: opcionesDe(v, errores, x => `${fx(x)}°`),
      solucion: { texto: como, ecuacion: junto(['ángulo = ', dH(`${fx(v)}°`)]) },
      fig: { rumbos: [r1, r2] },
    };
  }
  // ru-rumbo (nivel 2): el rumbo de regreso, o el rumbo tras un giro de 90°.
  function casoRuRumbo(rr) {
    let r;
    do r = [rr.uno(['N', 'S']), 5 * rr.ent(2, 16), rr.uno(['E', 'O'])]; while (r[1] === 45);
    if (rr.uno([0, 1]) === 0) {
      const v = contrario(r), T = rumboTxt;
      return {
        pregunta: `Desde un faro F, un barco B se ve con rumbo ${T(...r)}. ¿Con qué rumbo se ve el faro desde el barco?`,
        datos: ['El rumbo se mide desde el norte o el sur, girando hacia el este o el oeste.', 'Las líneas norte-sur del faro y del barco son paralelas.'],
        opciones: [
          { id: 'c', texto: T(...v), correcta: true },
          { id: 'ns', texto: T(v[0], r[1], r[2]), error: 'RUMBO-MEDIO', siFuera: `${T(v[0], r[1], r[2])} cambia solo el norte por el sur; el regreso también cambia el este por el oeste.` },
          { id: 'eo', texto: T(r[0], r[1], v[2]), error: 'RUMBO-MEDIO', siFuera: `${T(r[0], r[1], v[2])} cambia solo el este por el oeste; el regreso también cambia el norte por el sur.` },
          { id: 'comp', texto: T(v[0], 90 - r[1], v[2]), error: 'RUMBO-ESTE', siFuera: `${T(v[0], 90 - r[1], v[2])} mide desde el este o el oeste; el rumbo sigue midiéndose desde la línea norte-sur.` },
          { id: 'igual', texto: T(...r), error: 'RUMBO-MEDIO', siFuera: `${T(...r)} es el rumbo del barco visto desde el faro; desde el barco se mira al revés.` },
        ].slice(0, TOPE_OPC),
        solucion: { texto: `El regreso apunta al lado contrario: el norte pasa a sur, el este a oeste, y el ángulo ${r[1]}° se conserva (alternos entre paralelas).`, ecuacion: junto(['rumbo de regreso = ', dH(T(...v))]) },
        fig: { rumbos: [r] },
      };
    }
    const horario = rr.uno([true, false]), g = estandar(...r) + (horario ? -90 : 90), v = rumboDeG(g), T = rumboTxt;
    const mal1 = rumboDeG(estandar(...r) + (horario ? 90 : -90)), mal2 = [v[0], 90 - v[1], v[2]], mal3 = r[0] !== v[0] ? [r[0], v[1], v[2]] : [v[0] === 'N' ? 'S' : 'N', v[1], v[2]];
    const ops = [{ id: 'c', texto: T(...v), correcta: true },
      { id: 'sentido', texto: T(...mal1), error: 'RUMBO-SENTIDO', siFuera: `${T(...mal1)} gira en el sentido contrario.` },
      { id: 'comp', texto: T(...mal2), error: 'RUMBO-ESTE', siFuera: `${T(...mal2)} mide el ángulo desde el este o el oeste, no desde la línea norte-sur.` },
      { id: 'linea', texto: T(...mal3), error: 'RUMBO-MEDIO', siFuera: `${T(...mal3)} tiene el ángulo bien, pero tras el giro la ruta apunta hacia el ${v[0] === 'N' ? 'norte' : 'sur'}.` }];
    const vistos = new Set(), opciones = ops.filter(o => !vistos.has(o.texto) && vistos.add(o.texto));
    return {
      pregunta: `Un barco navega con rumbo ${T(...r)}. Gira 90° en sentido ${horario ? 'horario' : 'antihorario'}. ¿Cuál es su nuevo rumbo?`,
      datos: ['El rumbo se mide desde el norte o el sur, girando hacia el este o el oeste.', 'Sentido horario: del norte hacia el este.'],
      opciones,
      solucion: { texto: `Medido desde el norte en sentido horario, el rumbo ${T(...r)} está a ${fx(((90 - estandar(...r)) % 360 + 360) % 360)}°; tras el giro, a ${fx(((90 - g) % 360 + 360) % 360)}°.`, ecuacion: junto(['nuevo rumbo = ', dH(T(...v))]) },
      fig: null,
    };
  }
  // ru-distancia (nivel 3 en la práctica): dos rutas con su rumbo y su largo; la distancia entre los extremos.
  const TRIOS_LC = [[3, 8, 60, 7], [5, 8, 60, 7], [8, 15, 60, 13], [3, 5, 120, 7], [7, 8, 120, 13], [5, 16, 120, 19], [6, 8, 90, 10], [5, 12, 90, 13]];
  function casoRuDistancia(rr) {
    let T, r1, r2, k;
    do {
      T = rr.uno(TRIOS_LC); k = rr.ent(1, 3);
      r1 = [rr.uno(['N', 'S']), 5 * rr.ent(2, 16), rr.uno(['E', 'O'])]; r2 = rumboDeG(estandar(...r1) + rr.uno([1, -1]) * T[2]);
    } while (r2[1] < 10 || r2[1] > 80 || r1[1] === r2[1]);
    const [p, q, A, d] = T, d1 = p * k, d2 = q * k, dist = d * k, cA = cv_(A);
    const malAng = r1[0] === r2[0] && r1[2] === r2[2] ? r1[1] + r2[1] : Math.abs(r1[1] - r2[1]);
    const lc = g => Math.sqrt(d1 * d1 + d2 * d2 - 2 * d1 * d2 * Math.cos(g * RAD));
    return {
      pregunta: `Desde un puerto, una lancha recorre ${d1} km con rumbo ${rumboTxt(...r1)} y otra, ${d2} km con rumbo ${rumboTxt(...r2)}. ¿Qué distancia las separa?`,
      datos: [LC_DATO, cosenos(A === 90 ? 90 : A === 60 ? 60 : 120), 'Del norte al sur hay 180°.'],
      opciones: opcionesDe(dist, [
        { id: 'signo', valor: lc(180 - A), error: 'LC-SIGNO', siFuera: A === 90 ? null : `${conAprox(exT(lc(180 - A)), lc(180 - A))} usa el coseno con el signo cambiado.` },
        { id: 'pitagoras', valor: Math.hypot(d1, d2), error: 'LC-PITAGORAS', siFuera: A === 90 ? null : `${conAprox(exT(Math.hypot(d1, d2)), Math.hypot(d1, d2))} es Pitágoras: las rutas no forman 90°.` },
        { id: 'suma', valor: d1 + d2, error: 'LC-SUMA', siFuera: `${d1 + d2} km suma los dos recorridos: es el camino por el puerto.` },
        { id: 'resta', valor: d2 - d1, error: 'LC-SUMA', siFuera: `${d2 - d1} km resta los recorridos: eso sería con las dos lanchas en la misma ruta.` },
        { id: 'angulo', valor: lc(malAng), error: 'RUMBO-RESTA', siFuera: malAng > 0 && malAng < 180 ? `${conAprox(exT(lc(malAng)), lc(malAng))} usa ${malAng}° entre las rutas; mira las líneas norte-sur.` : null },
      ].filter(x => x.siFuera), x => `${conAprox(exT(x), x)} km`),
      solucion: { texto: `${comoEntre(r1, r2)} Con ese ángulo y los dos recorridos, ley de cosenos.`,
        ecuacion: junto([`d² = ${d1 * d1} + ${d2 * d2} − 2 · ${d1} · ${d2} · (${cosT(A)}) = ${dist * dist}  ⇒  d = `, neg(`${dist} km`)]) },
      fig: { rumbos: [r1, r2], largos: [d1, d2] },
    };
  }
  // ======================= CASOS (fin) =======================

  // ---------- Figuras (pieza «triangulo» del kit) ----------
  // tri(o): el triángulo de examen. o.v = [izquierda, derecha, arriba] (nombres de los vértices), o.g = los ángulos de
  // DIBUJO en la izquierda y en la derecha (pueden no ser los del problema: «El dibujo no está a escala»), o.rot = los
  // rótulos por vértice (ángulos: 'A') o por lado (la minúscula del vértice de enfrente: 'a'), o.altura = { pie, texto,
  // paso } baja la altura desde el vértice de arriba, o.paso = el paso en que aparece cada rótulo.
  const TRI = 'triangulo';
  const LCOL = { a: 'o', b: 'i' };
  function tri(o) {
    const [P, Q, R] = o.v || ['A', 'B', 'C'];
    const gL = o.g[0], gR = o.g[1], gT = 180 - gL - gR, base = o.base || 6, lPR = base * sen(gR) / sen(gT);
    const xy = { [P]: [0, 0], [Q]: [base, 0], [R]: [lPR * cos(gL), lPR * sen(gL)] };
    const rot = o.rot || {}, pas = o.paso || {}, col = o.col || {};
    const lado = (X, Y, Z) => {
      const k = Z.toLowerCase();
      return { de: X, a: Y, color: k in col ? col[k] : LCOL[k], texto: rot[k], paso: pas[k] || 0 };
    };
    const puntos = [P, Q, R].map(id => ({ id, x: xy[id][0], y: xy[id][1], rotulo: id }));
    const lados = [lado(P, Q, R), lado(Q, R, P), lado(P, R, Q)];
    const angulos = [];
    const entre = { [P]: [Q, R], [Q]: [P, R], [R]: [P, Q] };
    // Un ángulo agudo de la base, con la base corta frente al ancho de la figura: su rótulo va fuera del vértice (dentro
    // caía junto al otro vértice de la base: «127°» y «37°» apilados en A).
    const ancho = Math.max(base, xy[R][0]) - Math.min(0, xy[R][0]), fuera = V => V !== R && (V === P ? gL : gR) < 50 && base / ancho < 0.5;
    for (const V of [P, Q, R]) if (rot[V] !== undefined) angulos.push(Object.assign({ en: V, de: entre[V][0], a: entre[V][1], texto: rot[V], color: 'h', paso: pas[V] || 0 }, fuera(V) ? { fuera: true } : {}));
    if (o.altura) {
      const H = o.altura.pie || 'H', Hx = xy[R][0], pa = o.altura.paso || 0;
      puntos.push({ id: H, x: Hx, y: 0, rotulo: H, paso: pa });
      lados.push({ de: R, a: H, visual: true, texto: o.altura.texto, paso: pa });
      if (Hx < -1e-9) lados.push({ de: P, a: H, horizontal: true, paso: pa });
      if (Hx > base + 1e-9) lados.push({ de: Q, a: H, horizontal: true, paso: pa });
      angulos.push({ en: H, de: Hx < base / 2 ? Q : P, a: R, paso: pa });
    }
    const extra = o.extra || {}, cotas = (extra.cotas || []).slice();
    // Con la altura dentro de la base, la medida de la base va en una cota por debajo: pegada al lado, la letra H la tapaba
    // y parecía medir solo un tramo (lector en frío, etapa 18).
    if (o.altura && xy[R][0] > 1e-9 && xy[R][0] < base - 1e-9 && lados[0].texto !== undefined && lados[0].texto !== '') {
      cotas.push({ de: P, a: Q, texto: lados[0].texto, color: lados[0].color, lado: 1, dist: o.altura.cota || 30, paso: lados[0].paso });
      lados[0] = Object.assign({}, lados[0], { texto: undefined });
    }
    return { puntos: puntos.concat(extra.puntos || []), lados: lados.concat(extra.lados || []), angulos: angulos.concat(extra.angulos || []), cotas };
  }
  const fig = (o, estado = {}) => ({ pieza: TRI, datos: tri(o), estado });
  // Las coordenadas del vértice de arriba (para las manijas del juego y los puntos extra).
  const cima = (gL, gR, base = 6) => { const l = base * sen(gR) / sen(180 - gL - gR); return [l * cos(gL), l * sen(gL)]; };
  // Gesto directo: la pieza «triangulo» no trae inversa (no se toca); su escala es lineal, se invierte con dos puntos.
  const enTri = (d, x, y) => { const G = Kit.piezas.triangulo.geometria(d); return { x: G.X(x), y: G.Y(y) }; };
  const delTri = (d, pt) => { const G = Kit.piezas.triangulo.geometria(d), x0 = G.X(0), y0 = G.Y(0); return { x: (pt.x - x0) / (G.X(1) - x0), y: (pt.y - y0) / (G.Y(1) - y0) }; };
  // Ángulos de dibujo para un ejercicio: lejos de los de verdad, para que lo pedido no se mida con regla.
  const DIB = g => (g >= 100 ? g - 14 : g >= 60 ? g - 12 : g + 12);
  // La letra de una alternativa (en negrita, sin color: los colores ya tienen dueño).
  const letra = (alts, alt) => { const k = alts.indexOf(alt); if (k < 0) throw new Error(`«${alt}» no es alternativa`); return neg('ABCDE'[k]); };
  // «Ahora tú» no repite un ejemplo ni la Predice de su idea: si el caso sale con los mismos números, se arma otro.
  const firma = t => (Kit.plano(t).replace(/\u00a0/g, ' ').replace(NO_ESC, '').match(/\d+(?:,\d+)?/g) || []).sort().join('|');
  function conCuatro(caso, rr) {
    for (let i = 0; i < 80; i++) { const c = caso(rr); if (c.opciones.length >= 4) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  function sinRepetir(caso, sem, idea, dibujo) {
    const previos = new Set((idea.ejemplos || []).map(e => firma(e.enunciado)).concat([firma(idea.predice.pregunta)]));
    for (let i = 0; i < 60; i++) {
      const c = conCuatro(caso, azar(sem + 17 + i * 7919));
      if (!previos.has(firma(c.pregunta))) {
        const out = { pregunta: c.pregunta, datos: c.datos, opciones: c.opciones, solucion: c.solucion };
        const d = dibujo(c);
        if (d) out.dibujo = d;
        return out;
      }
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }
  // Dibujo de un caso de «Ahora tú» (fuera de escala si pide un ángulo).
  const dibCaso = c => (c.fig ? { datos: tri({ g: c.fig.noEsc ? [DIB(c.fig.g[0]), DIB(c.fig.g[1])] : c.fig.g, rot: c.fig.rot, v: c.fig.v }), estado: {} } : null);

  // ======================= Idea 1: ley de senos =======================
  // Cambia: el vértice C (los ángulos A y B con la base fija). · Permanece: la base c y el nombre de cada lado frente a su
  // ángulo. · Progresa: los lados crecen con el seno de su ángulo. · Se reserva: un triángulo con un ángulo obtuso (la
  // predicción). · Debe verse: que las tres razones lado/seno dan el mismo número, cualquiera sea la forma.
  const LS = junto([frac(aa, ['sen ', AA]), ' = ', frac(bb, ['sen ', BB]), ' = ', frac(cc, ['sen ', CC])]);
  const LS_DATO = [LS, ' (ley de senos).'];
  const SUMA180 = 'Los ángulos de un triángulo suman 180°.';
  // El triángulo del juego: base c = 6 fija, A y B en la base.
  const juegoLS = v => {
    const C = 180 - v.A - v.B, a = 6 * sen(v.A) / sen(C), b = 6 * sen(v.B) / sen(C);
    return tri({ g: [v.A, v.B], rot: { A: `${v.A}°`, B: `${v.B}°`, C: `${f(C)}°`, a: `a ≈ ${f(a, 1)}`, b: `b ≈ ${f(b, 1)}`, c: 'c = 6' } });
  };
  const razonLS = v => 6 / sen(180 - v.A - v.B);
  const ALT1 = {
    doble: ['2/3', '3/4', '3/2', '4/3', '3'],
    ceviana: ['16', '2√2', '4', '8√2', '16√2'],
    razon: ['15 + 5√3 cm', '30 cm', '15 cm', '10 + 5√3 cm', '20 + 5√3 cm'],
    senos: ['12 cm', '8 cm', '4 cm', '24 cm', '16 cm'],
    suma: ['2/3', '384', '3/2', '8', '40'],
  };
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Dos ángulos y un lado', figura: fig({ g: [45, 60], rot: { A: '45°', B: '60°', a: '6 cm', b: '?' } }),
      enunciado: jN('En un triángulo, A = 45°, B = 60° y el lado a mide 6 cm. ¿Cuánto mide el lado b?'),
      datos: [LS_DATO, senos(45, 60)],
      solucion: [{ texto: ['La pareja completa es ', aa, ' con ', AA, '. El lado ', bb, ' está frente a ', BB, '.'],
        ecuacion: junto([bb, ' = 6 · ', frac('sen 60°', 'sen 45°'), ' = 6 · ', frac('√3/2', '√2/2'), ' = ', dI('3√6 cm'), ' ≈ ', dI('7,35 cm')]) }],
      respuesta: [dI('3√6 cm'), ' ≈ ', dI('7,35 cm')] },
    { nivel: 1, titulo: 'Con 53°', figura: fig({ g: [30, 53], rot: { A: '30°', B: '53°', a: '10 m', b: '?' } }),
      enunciado: jN('En un triángulo, A = 30°, B = 53° y el lado a mide 10 m. ¿Cuánto mide el lado b?'),
      datos: [LS_DATO, senos(30, 53)],
      solucion: [{ texto: ['El lado ', bb, ' va con el seno de ', BB, '; el lado ', aa, ', con el de ', AA, '.'],
        ecuacion: junto([bb, ' = 10 · ', frac('4/5', '1/2'), ' = 10 · ', frac('8', '5'), ' = ', dI('16 m')]) }],
      respuesta: [dI('16 m')] },
    { nivel: 1, titulo: '¿Cuál es el lado mayor?', figura: fig({ g: [50, 70], rot: { A: '50°', B: '70°' } }),
      enunciado: 'En un triángulo, A = 50° y B = 70°. ¿Cuál de sus lados es el mayor?',
      datos: [SUMA180, LS_DATO, 'Entre 0° y 90°, un ángulo mayor tiene un seno mayor.'],
      solucion: [{ texto: ['El tercer ángulo mide 180° − 50° − 70° = 60°. El mayor de los tres es ', BB, ' = 70°.'], ecuacion: junto(['70° > 60° > 50°']) },
        { texto: ['En la ley de senos, cada lado va con el seno de su ángulo opuesto: el seno mayor va con el lado mayor.'], ecuacion: junto(['sen 70° > sen 60° > sen 50°  ⇒  ', bb, ' > ', cc, ' > ', aa]) }],
      respuesta: ['El lado ', bb, ', frente al ángulo de 70°.'] },
    { nivel: 1, titulo: 'El ángulo frente a b', figura: fig({ g: [DIB(135), DIB(30)], rot: { A: '135°', a: '6√2 cm', b: '6 cm', B: '?' } }),
      enunciado: jN('En un triángulo, A = 135°, el lado a mide 6√2 cm y el lado b, 6 cm. ¿Cuánto mide el ángulo B?' + NO_ESC),
      datos: [LS_DATO, senos(135), 'El ángulo agudo cuyo seno es 1/2 mide 30°.'],
      solucion: [{ texto: ['La pareja completa es ', aa, ' con ', AA, '. Se despeja sen ', BB, '.'],
        ecuacion: junto(['sen ', BB, ' = ', frac('6 · √2/2', '6√2'), ' = ', frac('1', '2')]) },
        { texto: ['Como ', AA, ' es obtuso, ', BB, ' tiene que ser agudo: un triángulo no tiene dos ángulos obtusos.'], ecuacion: junto([BB, ' = ', dH('30°')]) }],
      respuesta: [BB, ' = ', dH('30°')] },
    { nivel: 1, titulo: 'La razón de dos lados', figura: fig({ g: [30, 45], rot: { A: '30°', B: '45°' } }),
      enunciado: 'En un triángulo, A = 30° y B = 45°. ¿Cuánto vale el cociente a/b?',
      datos: [LS_DATO, senos(30, 45)],
      solucion: [{ texto: ['De ', aa, '/sen ', AA, ' = ', bb, '/sen ', BB, ', los lados están en la razón de sus senos.'],
        ecuacion: junto([frac(aa, bb), ' = ', frac('sen 30°', 'sen 45°'), ' = ', frac('1/2', '√2/2'), ' = ', frac('1', '√2'), ' = ', '√2/2 ≈ 0,71']) }],
      respuesta: ['√2/2 ≈ 0,71'] },
    { nivel: 2, titulo: 'El lado entre dos ángulos', figura: fig({ g: [37, 16], rot: { A: '37°', B: '16°', c: '20 cm', a: '?' } }),
      enunciado: jN('En un triángulo ABC, A = 37°, B = 16° y el lado AB mide 20 cm. ¿Cuánto mide el lado BC?'),
      datos: [SUMA180, LS_DATO, senos(37, 127)],
      solucion: [{ texto: ['Falta el ángulo frente a AB: ', CC, ' = 180° − 37° − 16° = 127°. Ahora AB = ', cc, ' forma pareja con ', CC, '.'], ecuacion: junto([CC, ' = 127°']) },
        { texto: ['BC es el lado ', aa, ', frente a ', AA, ' = 37°.'], ecuacion: junto([aa, ' = 20 · ', frac('3/5', '4/5'), ' = ', dO('15 cm')]) }],
      respuesta: [dO('15 cm')] },
    { nivel: 2, titulo: 'Dos boyas y un bote', figura: fig({ v: ['P', 'Q', 'V'], g: [53, 74], rot: { P: '53°', Q: '74°', v: '50 m', q: '?' }, col: { v: null, q: 'o', p: null } }),
      enunciado: jN('Dos boyas P y Q están a 50 m. Desde P, el bote V se ve a 53° de la línea PQ y desde Q, a 74°. ¿Qué distancia hay de P al bote?'),
      datos: [SUMA180, LS_DATO, senos(53, 74)],
      solucion: [{ texto: ['En el bote, el ángulo mide 180° − 53° − 74° = 53°. La pareja completa es PQ = 50 m, frente al bote.'], ecuacion: junto(['V = 53°']) },
        { texto: ['PV está frente a Q = 74°.'], ecuacion: junto(['PV = 50 · ', frac('24/25', '4/5'), ' = ', dO('60 m')]) }],
      respuesta: [dO('60 m')] },
    { nivel: 2, titulo: 'El perímetro', figura: fig({ g: [30, 30], rot: { A: '30°', B: '30°', a: '5 cm' } }),
      enunciado: jN('En un triángulo, A = B = 30° y el lado a mide 5 cm. ¿Cuánto mide su perímetro?'),
      datos: [SUMA180, LS_DATO, senos(30, 120)],
      solucion: [{ texto: ['Dos ángulos iguales: ', bb, ' = ', aa, ' = 5 cm. El tercero, ', CC, ' = 120°, está frente a ', cc, '.'],
        ecuacion: junto([cc, ' = 5 · ', frac('sen 120°', 'sen 30°'), ' = 5 · ', frac('√3/2', '1/2'), ' = 5√3 cm']) },
        { texto: ['Se suman los tres lados.'], ecuacion: junto(['5 + 5 + 5√3 = 10 + 5√3 cm ≈ 18,66 cm']) }],
      respuesta: ['10 + 5√3 cm ≈ 18,66 cm'] },
    { nivel: 2, titulo: 'El globo desde dos puntos', figura: fig({ v: ['P', 'Q', 'G'], g: [30, 120], rot: { P: '30°', g: '40 m' }, altura: { pie: 'H', texto: '?' }, col: { g: null, q: null, p: null },
        extra: { angulos: [{ en: 'Q', de: 'H', a: 'G', texto: '60°', color: 'h' }] } }),
      enunciado: jN('Desde P se ve un globo con un ángulo de elevación de 30°. Desde Q, 40 m más cerca, se ve con 60°. ¿A qué altura está el globo?'),
      datos: [SUMA180, LS_DATO, senos(30, 120)],
      solucion: [{ texto: ['En el triángulo PQG, el ángulo en Q es 180° − 60° = 120° y el del globo, 180° − 30° − 120° = 30°. QG está frente a P y PQ, frente a G.'],
        ecuacion: junto(['QG = 40 · ', frac('sen 30°', 'sen 30°'), ' = 40 m']) },
        { texto: ['La altura es el cateto opuesto a 60° en el triángulo rectángulo QHG.'], ecuacion: junto(['h = 40 · sen 60° = 40 · ', frac('√3', '2'), ' = 20√3 m ≈ 34,64 m']) }],
      respuesta: ['20√3 m ≈ 34,64 m'] },
    { nivel: 2, titulo: 'Con un ángulo obtuso', figura: fig({ g: [DIB(120), DIB(30)], rot: { A: '120°', a: '6√3 cm', b: '6 cm', c: '?' } }),
      enunciado: jN('En un triángulo, A = 120°, el lado a mide 6√3 cm y el lado b, 6 cm. ¿Cuánto mide el lado c?' + NO_ESC),
      datos: [SUMA180, LS_DATO, senos(120), 'El ángulo agudo cuyo seno es 1/2 mide 30°.'],
      solucion: [{ texto: ['Pareja completa: ', aa, ' con ', AA, '.'], ecuacion: junto(['sen ', BB, ' = ', frac('6 · √3/2', '6√3'), ' = ', frac('1', '2'), '  ⇒  ', BB, ' = 30°']) },
        { texto: [AA, ' es obtuso, así que ', BB, ' es agudo. Entonces ', CC, ' mide 180° − 120° − 30°, o sea 30°, lo mismo que ', BB, ': el triángulo es isósceles.'], ecuacion: junto([cc, ' = ', bb, ' = 6 cm']) }],
      respuesta: [cc, ' = 6 cm'] },
    { nivel: 3, titulo: 'Un ángulo doble del otro',
      enunciado: 'En un triángulo ABC, el ángulo A mide el doble que el ángulo B, a = 6 y b = 4. ¿Cuánto vale cos B?',
      alternativas: ALT1.doble,
      datos: [LS_DATO, 'sen 2B = 2 sen B cos B.'],
      solucion: [{ texto: ['Pareja ', aa, '–', AA, ' y pareja ', bb, '–', BB, ', con sen ', AA, ' = sen 2', BB, ' = 2 sen B cos B:'], ecuacion: junto([frac('6', '2 sen B cos B'), ' = ', frac('4', 'sen B')]) },
        { texto: ['Se cancela sen B (no es cero):'], ecuacion: junto(['6 = 8 cos B  ⇒  cos B = ', frac('3', '4')]) },
        { texto: ['3/2 es a/b sin el 2 del ángulo doble; 2/3, b/a; 4/3 invierte la respuesta; 3 multiplica por 2 en vez de dividir.'] }],
      respuesta: [letra(ALT1.doble, '3/4'), ', cos B = 3/4'] },
    { nivel: 3, titulo: 'Un punto sobre BC',
      figura: fig({ v: ['B', 'C', 'A'], g: [30, 45], rot: { B: '30°' }, extra: (() => {
        const Ap = cima(30, 45);
        return { puntos: [{ id: 'D', x: Ap[0] - Ap[1], y: 0, rotulo: 'D' }], lados: [{ de: 'A', a: 'D', texto: '8' }, { de: 'B', a: 'A', texto: '?' }], angulos: [{ en: 'D', de: 'C', a: 'A', texto: '45°', color: 'h' }] };
      })() }),
      enunciado: 'En el triángulo ABC, el punto D está sobre BC, AD = 8, el ángulo B mide 30° y el ángulo ADC, 45°. ¿Cuánto mide AB?' + NO_ESC,
      alternativas: ALT1.ceviana,
      datos: [LS_DATO, senos(30, 135)],
      solucion: [{ texto: ['Mira el triángulo ABD: el ángulo ADB y el de 45° forman una línea recta, así que ADB mide 135°. AD = 8 está frente a ', BB, ' = 30°. Esa es la pareja completa.'], ecuacion: junto(['ADB = 180° − 45° = 135°']) },
        { texto: ['AB está frente a ADB:'], ecuacion: junto(['AB = 8 · ', frac('sen 135°', 'sen 30°'), ' = 8 · ', frac('√2/2', '1/2'), ' = 8√2 ≈ 11,31']) },
        { texto: ['16 olvida sen 135°; 2√2 y 4 multiplican por sen 30° en vez de dividir; 16√2 divide dos veces entre sen 30°.'] }],
      respuesta: [letra(ALT1.ceviana, '8√2'), ', AB = 8√2 ≈ 11,31'] },
    { nivel: 3, titulo: 'Ángulos en razón 1 : 2 : 3',
      enunciado: jN('Los ángulos de un triángulo están en la razón 1 : 2 : 3 y su lado menor mide 5 cm. ¿Cuánto mide su perímetro?'),
      alternativas: ALT1.razon,
      datos: [SUMA180, LS_DATO, senos(30, 60, 90)],
      solucion: [{ texto: ['1 + 2 + 3 = 6 partes de 30°: los ángulos miden 30°, 60° y 90°. Los lados van como sus senos, 1/2 : √3/2 : 1, o sea 1 : √3 : 2.'], ecuacion: junto(['5 : 5√3 : 10']) },
        { texto: ['Se suman:'], ecuacion: junto(['5 + 5√3 + 10 = 15 + 5√3 cm ≈ 23,66 cm']) },
        { texto: ['30 cm toma los lados en la razón de los ángulos, 1 : 2 : 3; 15 cm, tres lados de 5 cm; 10 + 5√3 cm olvida el lado de 5 cm; 20 + 5√3 cm toma el mayor como el triple del menor.'] }],
      respuesta: [letra(ALT1.razon, '15 + 5√3 cm'), ', 15 + 5√3 cm ≈ 23,66 cm'] },
    { nivel: 3, titulo: 'Senos en razón 2 : 3 : 4',
      enunciado: jN('En un triángulo, sen A : sen B : sen C = 2 : 3 : 4 y el perímetro mide 36 cm. ¿Cuánto mide el lado mayor?'),
      alternativas: ALT1.senos,
      datos: [LS_DATO],
      solucion: [{ texto: ['Cada lado es proporcional a su seno: a : b : c = 2 : 3 : 4. Son 2 + 3 + 4 = 9 partes en 36 cm: cada parte vale 4 cm.'], ecuacion: junto([cc, ' = 4 · 4 = 16 cm']) },
        { texto: ['12 cm reparte 36 cm en tres lados iguales; 8 cm es el lado menor; 4 cm es una parte; 24 cm reparte 36 cm entre 2 + 4 = 6 partes y olvida el 3.'] }],
      respuesta: [letra(ALT1.senos, '16 cm'), ', 16 cm'] },
    { nivel: 3, titulo: 'La suma de los senos',
      enunciado: 'En un triángulo, a + b + c = 24 y a/sen A = 16. ¿Cuánto vale sen A + sen B + sen C?',
      alternativas: ALT1.suma,
      datos: [LS_DATO],
      solucion: [{ texto: ['Las tres razones valen 16 (es el diámetro de la circunferencia en la que el triángulo está inscrito): cada lado es 16 por su seno.'], ecuacion: junto([aa, ' = 16 sen ', AA, SEP, bb, ' = 16 sen ', BB, SEP, cc, ' = 16 sen ', CC]) },
        { texto: ['Se suman los tres:'], ecuacion: junto(['24 = 16 (sen A + sen B + sen C)  ⇒  sen A + sen B + sen C = ', frac('24', '16'), ' = ', frac('3', '2')]) },
        { texto: ['2/3 invierte la división; 384 multiplica 24 por 16; 8 resta y 40 suma los dos números.'] }],
      respuesta: [letra(ALT1.suma, '3/2'), ', 3/2'] },
  ];
  // «Así se resuelve» de la idea 1: el globo visto desde dos puntos en línea (37° y 53°) o el bote entre dos muelles.
  const RES1 = [
    { obj: 'globo', d: [14, 21, 28, 35] },
    { obj: 'muelles', d: [20, 30, 40, 60] },
  ];
  function resuelve1(sem) {
    const rr = azar(sem + 900), c = RES1[sem % RES1.length], d = rr.uno(c.d);
    if (c.obj === 'globo') {
      const QG = d * 15 / 7;
      const dib = todo => fig({ v: ['P', 'Q', 'G'], g: [37, 127], rot: { P: '37°', g: `${d} m`, p: todo ? `${f(QG)} m` : '?' }, col: { g: null, q: null, p: 'o' },
        altura: { pie: 'H' }, extra: { angulos: [{ en: 'Q', de: 'H', a: 'G', texto: '53°', color: 'h' }] } });
      return {
        enunciado: jN(`Desde P se ve un globo con 37° de elevación. Desde Q, ${d} m más cerca, se ve con 53°. ¿A qué distancia de Q está el globo?`),
        datos: [SUMA180, LS_DATO, senos(37, 16)],
        dibujo: dib(false),
        pasos: [
          { tipo: 'pide', texto: ['Piden QG: la distancia de Q al globo.'] },
          { tipo: 'datos', texto: [`En el triángulo PQG: P = 37°, Q = 180° − 53° = 127° y G = 180° − 37° − 127° = 16°. PQ = ${d} m está frente a G.`] },
          { tipo: 'regla', texto: [`PQ y el ángulo G forman la pareja completa; QG está frente a P. Ley de senos.`], ecuacion: junto(['QG = PQ · ', frac('sen 37°', 'sen 16°')]) },
          { tipo: 'cuentas', texto: ['Se reemplaza:'], ecuacion: junto([`QG = ${d} · `, frac('3/5', '7/25'), ` = ${d} · `, frac('15', '7'), ' = ', dO(`${f(QG)} m`)]), dibujo: dib(true) },
          { tipo: 'sentido', texto: [`Tiene sentido: el ángulo en el globo es chico (16°), así que el globo queda lejos comparado con los ${d} m entre P y Q.`] },
        ],
        respuesta: [dO(`${f(QG)} m`)],
      };
    }
    const PV = d * 6 / 5;
    const dib = todo => fig({ v: ['P', 'Q', 'V'], g: [53, 74], rot: { P: '53°', Q: '74°', v: `${d} m`, q: todo ? `${f(PV)} m` : '?' }, col: { v: null, q: 'o', p: null } });
    return {
      enunciado: jN(`Dos muelles P y Q están a ${d} m. Desde P, una lancha V se ve a 53° de la orilla PQ y desde Q, a 74°. ¿Qué distancia hay del muelle P a la lancha?`),
      datos: [SUMA180, LS_DATO, senos(53, 74)],
      dibujo: dib(false),
      pasos: [
        { tipo: 'pide', texto: ['Piden PV.'] },
        { tipo: 'datos', texto: [`P = 53° y Q = 74°; el ángulo en la lancha es 180° − 53° − 74° = 53°. PQ = ${d} m está frente a V.`] },
        { tipo: 'regla', texto: ['PQ y V forman la pareja completa; PV está frente a Q.'], ecuacion: junto(['PV = PQ · ', frac('sen 74°', 'sen 53°')]) },
        { tipo: 'cuentas', texto: ['Se reemplaza:'], ecuacion: junto([`PV = ${d} · `, frac('24/25', '4/5'), ` = ${d} · `, frac('6', '5'), ' = ', dO(`${f(PV)} m`)]), dibujo: dib(true) },
        { tipo: 'sentido', texto: ['Tiene sentido: PV está frente al ángulo mayor (74°), así que es el lado mayor del triángulo.'] },
      ],
      respuesta: [dO(`${f(PV)} m`)],
    };
  }
  const leySenos = {
    id: 'ley-de-senos',
    titulo: 'Cada lado con su ángulo',
    pregunta: '¿Cómo se relaciona cada lado de un triángulo con el ángulo que tiene enfrente?',
    temas: ['Ley de senos'],
    pieza: TRI,
    aprendizaje: 'Cada lado entre el seno de su ángulo opuesto da lo mismo en los tres: el lado crece con el seno, no con el ángulo.',
    actividad: 'Arrastrar un vértice del triángulo y comparar cada lado con el seno de su ángulo.',
    // Lee: el triángulo oblicuángulo y los nombres del examen. No dice cuánto mide b en la Predice ni da la ley.
    lee: {
      tarjetas: [
        { titulo: 'Triángulos sin ángulo recto', texto: 'La mayoría de los triángulos no tiene un ángulo de 90°: son triángulos oblicuángulos. Ahí no hay hipotenusa ni catetos, y las razones del triángulo rectángulo no se usan tal cual.',
          pieza: TRI, dibujo: fig({ g: [50, 65], rot: {} }) },
        { titulo: 'Los nombres del examen', texto: ['Los vértices se llaman A, B y C, y su ángulo lleva la misma letra. Cada lado lleva la minúscula del vértice que tiene enfrente: ', aa, ' está frente al ángulo ', AA, '. Ese es su ángulo opuesto.'],
          pieza: TRI, dibujo: fig({ g: [50, 65], rot: { A: 'A', B: 'B', C: 'C', a: 'a', b: 'b', c: 'c' } }) },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a mover el vértice C. Mira qué le pasa a cada lado cuando su ángulo opuesto crece, y compara el lado con el seno de ese ángulo.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      pieza: TRI,
      consigna: 'Arrastra el vértice C o mueve los ángulos A y B. La lectura divide cada lado entre el seno del ángulo que tiene enfrente.',
      mision: {
        texto: 'Haz que el lado a mida el doble que el lado b.',
        logrado: v => Math.abs(sen(v.A) / sen(v.B) - 2) < 1e-9,
        bien: 'Con 90° y 30°: el ángulo es el triple; su seno, el doble.',
        pista: 'Deja B en 30°. ¿Qué ángulo tiene el doble del seno de 30°?',
      },
      voz: '¿Qué crece con el ángulo: el lado o su seno?',
      leyenda: [
        { s: AA, t: 'ángulo en el vértice A' },
        { s: BB, t: 'ángulo en el vértice B' },
        { s: CC, t: 'ángulo en el vértice C' },
        { s: aa, t: 'lado frente al ángulo A' },
        { s: bb, t: 'lado frente al ángulo B' },
        { s: cc, t: 'la base, frente al ángulo C' },
      ],
      controles: [
        { id: 'A', etiqueta: 'A', color: 'c-h', min: 20, max: 110, paso: 5, inicio: 50, unidad: '°', decimales: 0 },
        { id: 'B', etiqueta: 'B', color: 'c-h', min: 20, max: 60, paso: 5, inicio: 45, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: juegoLS(v), estado: {} }),
      lectura: v => { const r = f(razonLS(v), 1); return [aa, '/sen ', AA, ` ≈ ${r} · `, bb, '/sen ', BB, ` ≈ ${r} · `, cc, '/sen ', CC, ` ≈ ${r}`]; },
      minimo: 3,
      // El vértice C se arrastra: su posición fija los dos ángulos de la base.
      arrastres: [{ id: 'vertice-c', etiqueta: 'vértice C: cambia A y B', color: 'c-h',
        donde: v => { const [x, y] = cima(v.A, v.B); return enTri(juegoLS(v), x, y); },
        mover: (pt, v) => { const q = delTri(juegoLS(v), pt); return { A: Math.atan2(q.y, q.x) / RAD, B: Math.atan2(q.y, 6 - q.x) / RAD }; } }],
    },
    predice: {
      pregunta: 'En otro triángulo, A = 30°, B = 120° y el lado a mide 4 cm. ¿Cuánto mide el lado b?' + NO_ESC,
      datos: [senos(30, 120)],
      voz: 'B es obtuso. ¿Su lado crece como el ángulo o como el seno?',
      opciones: [
        { id: 'c', texto: '4√3 cm ≈ 6,93 cm', correcta: true },
        { id: 'proporcional', texto: '16 cm', error: 'TR10', siFuera: 'Bien que b es mayor que a. Pero el lado crece con el seno: 120° es cuatro veces 30°, y su seno no.' },
        { id: 'inversa', texto: '4√3/3 cm ≈ 2,31 cm', error: 'LS-INVERSA', siFuera: 'Ahí la pareja está invertida: b va con sen 120° arriba y a con sen 30° abajo.' },
        { id: 'opuesto', texto: '4 cm', error: 'LS-OPUESTO', siFuera: 'Ese es el lado c: frente a C = 30°, igual que a. El lado b está frente a 120°.' },
      ],
      dibujo: fig({ g: [38, 102], rot: { A: '30°', B: '120°', a: '4 cm', b: '?' } }),
      revelar: fig({ g: [30, 120], rot: { A: '30°', B: '120°', a: '4 cm', b: '4√3 cm' } }),
      coincide: 'Coincide: b = 4 · sen 120°/sen 30° = 4√3 cm.',
      noCoincide: 'Revisemos con una altura: cada lado va con el seno de su ángulo.',
    },
    mira: {
      haz: ['Baja la altura desde C', 'Mira el ángulo de afuera', 'Iguala las dos cuentas', 'Despeja el lado b'],
      pieza: TRI,
      datos: tri({ g: [30, 120], base: 4, rot: { A: '30°', B: '120°', a: '4 cm' }, altura: { pie: 'H', texto: 'h', paso: 1 },
        extra: { angulos: [{ en: 'B', de: 'H', a: 'C', texto: '60°', color: 'h', paso: 2 }], lados: [{ de: 'A', a: 'C', color: 'i', texto: 'b = 4√3 cm', paso: 4 }] } }),
      voz: 'Una altura hace dos triángulos rectángulos.',
      pasos: [
        { estado: { paso: 0 }, texto: ['El lado ', bb, ' está frente a 120° y el lado ', aa, ', frente a 30°. Falta una línea que los junte.'], ecuacion: junto([AA, ' = 30°', SEP, BB, ' = 120°', SEP, aa, ' = 4 cm']) },
        { estado: { paso: 1 }, texto: ['Desde C se baja la altura h hasta la prolongación de AB. En el triángulo rectángulo AHC, ', bb, ' es la hipotenusa.'], ecuacion: junto(['h = ', bb, ' · sen 30°']) },
        { estado: { paso: 2 }, texto: ['Junto a B, el ángulo de afuera completa 180° con 120°: mide 60°. En el triángulo BHC, la hipotenusa es ', aa, '.'], ecuacion: junto(['h = 4 · sen 60° = 4 · sen 120°']) },
        { estado: { paso: 3 }, texto: ['Es la misma altura: se igualan las dos cuentas.'], ecuacion: junto([bb, ' · sen 30° = 4 · sen 120°']) },
        { estado: { paso: 4 }, texto: ['Se despeja ', bb, '. Cada lado quedó dividido entre el seno de su ángulo opuesto.'], ecuacion: junto([bb, ' = 4 · ', frac('√3/2', '1/2'), ' = ', dI('4√3 cm'), ' ≈ ', dI('6,93 cm')]) },
      ],
    },
    regla: {
      texto: 'Ley de senos: en todo triángulo, cada lado dividido entre el seno de su ángulo opuesto da el mismo número. Si conoces un lado y su ángulo opuesto (una pareja completa), esa pareja da cualquier otro lado o ángulo.',
      ecuacion: [{ llave: [frac(aa, ['sen ', AA])], nota: 'lado y su opuesto', color: 'c-o' }, ' = ', frac(bb, ['sen ', BB]), ' = ', frac(cc, ['sen ', CC])],
      condicion: 'Cada lado va con el ángulo que tiene enfrente; vale con ángulos agudos y obtusos.',
      voz: 'Un lado y su ángulo opuesto van juntos: no los separes.',
      dibujo: fig({ g: [50, 65], rot: { A: 'A', B: 'B', C: 'C', a: 'a', b: 'b', c: 'c' } }),
    },
    resuelve: { pieza: TRI, generar: resuelve1 },
    ahoraTu: {
      pieza: TRI,
      voz: 'Primero busca la pareja completa: un lado con su ángulo opuesto.',
      generar(sem) { return sinRepetir([casoLsLado, casoLsAla, casoLsRazon][sem % 3], sem, leySenos, dibCaso); },
    },
  };

  // ======================= Idea 2: el caso ambiguo =======================
  // Cambia: el largo de a, como un compás que cuelga de C. · Permanece: el ángulo A, el lado b y la altura h.
  // Progresa: cuántas veces corta el compás la base (0, 1 o 2). · Se reserva: el valor del segundo ángulo B (la
  // predicción). · Debe verse: que dos triángulos distintos cumplen los mismos tres datos.
  const TP = () => Kit.piezas['trig-plano'];
  const PL = 'trig-plano';
  const Pp = (r, t, cx = 0, cy = 0) => [cx + r * cos(t), cy + r * sen(t)];
  const dir = (V, Q) => Math.atan2(Q[1] - V[1], Q[0] - V[0]) / RAD;
  // Arco del ángulo interior en V, de la dirección a P1 a la dirección a P2.
  function angulo(V, P1, P2, r, color, rotulo, extra) {
    const d1 = dir(V, P1);
    let s = dir(V, P2) - d1;
    while (s > 180) s -= 360;
    while (s <= -180) s += 360;
    return Object.assign({ cx: V[0], cy: V[1], de: d1, a: d1 + s, r, espiral: 0, flecha: false, color, rotulo }, extra);
  }
  // El arco del compás por debajo de C, recortado para no salir de la ventana (la pieza no recorta).
  function arcoCompas(Cp, av, L, desde) {
    const lim = (k, sg) => sg * acos(Math.max(-1, Math.min(1, k)));
    // El arco pasa 14° de cada corte y no sube más (como mucho hasta −40° y −140°): más largo, cruzaba los rótulos de a y de b.
    const corte = av > Cp[1] ? asen(Cp[1] / av) : 90;
    const de = Math.max(-172, lim((-0.7 - Cp[0]) / av, -1), Math.min(-140, -180 + corte - 14)), hasta = Math.min(-8, lim((L - 0.3 - Cp[0]) / av, -1), Math.max(-40, -corte + 14));
    const piso = (-1.1 - Cp[1]) / av, base = { cx: Cp[0], cy: Cp[1], r: av, espiral: 0, flecha: false, color: 'o', grosor: 'contorno', desde };
    if (piso <= -1) return [Object.assign({ de, a: hasta }, base)];
    const t = asen(piso);
    return [Object.assign({ de, a: Math.min(hasta, -180 - t) }, base), Object.assign({ de: Math.max(de, t), a: hasta }, base)].filter(x => x.a > x.de + 1);
  }
  // El compás: A en el origen, b hasta C; el lado a cuelga de C y corta la base en 0, 1 o 2 puntos.
  // o.rotA, o.rotB, o.rotA_: rótulos del ángulo, de b y de a; o.dh, o.dc, o.dt: pasos (corte) de la altura, del arco y de los cortes.
  function compas(Ad, bv, av, o = {}) {
    const Cp = Pp(bv, Ad), h = bv * sen(Ad), x0 = bv * cos(Ad), D = av * av - h * h;
    const xs = D < -1e-9 ? [] : Math.abs(D) < 1e-9 ? [x0] : [x0 - Math.sqrt(D), x0 + Math.sqrt(D)].filter(x => x > 1e-9);
    const L = o.L || Math.max(bv * cos(Ad) + av + 1, 2 * bv * cos(Ad) + 1), alto = o.alto || h + 1.2, n = [-sen(Ad), cos(Ad)];
    // o.solo: solo el triángulo del último corte, sin el arco del compás. o.nada: ni cortes ni arco (los ejemplos de «¿cuántos?»).
    const ver = o.nada ? [] : o.solo ? xs.slice(-1) : xs;
    // Si un corte queda cerca de A, el rótulo del ángulo va a la izquierda de A (dentro se leía como ángulo de B₁).
    const apretado = ver.some(x => x < 0.8 * bv), rotA = o.rotA === undefined ? `${f(Ad)}°` : o.rotA, izq = apretado ? 0.13 * L : 0;
    const datos = {
      ejes: false, ventana: { x: [-0.8 - izq, L], y: [-1.3, alto] },
      segmentos: [{ de: [0, 0], a: [L - 0.3, 0], grosor: 'contorno' }, { de: [0, 0], a: Cp, color: 'i' },
        { de: Cp, a: [x0, 0], discontinua: true, desde: o.dh || 0 }],
      arcos: [angulo([0, 0], [1, 0], Cp, 0.18 * bv, 'h', apretado ? '' : rotA), ...(o.solo || o.nada ? [] : arcoCompas(Cp, av, L, o.dc || 0))],
      puntos: [{ x: Cp[0], y: Cp[1], rotulo: 'C', lado: 'n' }],
      rotulos: [{ x: -0.35, y: -0.6, texto: 'A' }, ...(apretado ? [{ x: -0.3, y: 0.3, texto: rotA, color: 'h', ancla: 'end' }] : []), { x: bv / 2 * cos(Ad) + 0.12 * bv * n[0], y: bv / 2 * sen(Ad) + 0.12 * bv * n[1], texto: o.rotB === undefined ? `b = ${f(bv)}` : o.rotB, color: 'i', ancla: 'end' },
        { x: x0 - 0.2, y: 0.45 * h, texto: 'h', ancla: 'end', desde: o.dh || 0 }],
      alt: o.solo ? `Triángulo ABC con ángulo A de ${f(Ad)} grados, lado b = ${f(bv)}, lado a = ${f(av)} y la altura desde C`
        : `Ángulo A de ${f(Ad)} grados, lado b = ${f(bv)}, altura ${f(h)} y un compás de radio a = ${f(av)} desde C: ${xs.length === 0 ? 'no toca la base' : xs.length === 1 ? 'un triángulo' : 'dos triángulos'}`,
    };
    ver.forEach((x, k) => {
      const dd = o.dt ? o.dt[k] : 0, ult = k === ver.length - 1;
      datos.segmentos.push({ de: Cp, a: [x, 0], color: 'o', rotulo: ult ? (o.rotA_ === undefined ? `a = ${f(av)}` : o.rotA_) : '', desde: dd });
      datos.puntos.push({ x, y: 0, rotulo: ver.length === 2 ? `B${k ? '₂' : '₁'}` : 'B', lado: 's', desde: dd });
    });
    return { datos, xs, Cp };
  }
  const cuenta = (Ad, bv, av) => {
    const h = bv * sen(Ad);
    if (av < h - 1e-9) return 0;
    if (Math.abs(av - h) < 1e-9) return 1;
    return av < bv - 1e-9 && Ad < 90 ? 2 : 1;
  };
  // Manija del compás: un punto de su arco que siempre queda dentro de la ventana, a la derecha de C.
  const manijaCompas = (Ad, bv, av, d) => {
    const Cp = Pp(bv, Ad), phi = asen(Math.min(sen(35), (Cp[1] + 0.9) / av));
    return TP().enPx(d, Cp[0] + av * cos(phi), Cp[1] - av * sen(phi));
  };
  const largoCompas = (Ad, bv, d, pt) => { const q = TP().delPx(d, pt), Cp = Pp(bv, Ad); return Math.hypot(q.x - Cp[0], q.y - Cp[1]); };
  const CUANTOS_TXT = ['ningún triángulo', 'un triángulo', 'dos triángulos'];
  const juegoCompas = v => compas(30, 6, v.a, { L: 12, alto: 4.4 }).datos;
  const D_H = ['La altura desde C mide h = ', bb, ' · sen ', AA, '.'];
  const ALT2 = {
    dos: ['a > 6', '0 < a < 6', '6 < a < 12', 'a < 12', 'a = 6'],
    obtuso: ['21°', '127°', '37°', '143°', '74°'],
    cobtuso: ['127°', '111°', '37°', '74°', '53°'],
    minimo: ['4', '5', '6', '7', '14'],
    suma: ['10', '2,8', '16', '12,8', '7,2'],
  };
  const figC = (Ad, bv, av, o = {}) => ({ pieza: PL, datos: compas(Ad, bv, av, o).datos, estado: {} });
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'El compás no llega', figura: figC(30, 10, 4, { nada: true }),
      enunciado: 'En un triángulo, A = 30°, b = 10 y a = 4. ¿Cuántos triángulos cumplen esos datos?',
      datos: [D_H, senos(30)],
      solucion: [{ texto: ['La altura desde C es la distancia más corta de C a la base.'], ecuacion: junto(['h = 10 · sen 30° = 5']) },
        { texto: [aa, ' = 4 es menor que h = 5: el lado ', aa, ' no alcanza la base.'], ecuacion: junto(['4 < 5  ⇒  ningún triángulo']) }],
      respuesta: ['Ninguno.'] },
    { nivel: 1, titulo: 'Justo la altura', figura: figC(30, 10, 5, { nada: true }),
      enunciado: 'En un triángulo, A = 30°, b = 10 y a = 5. ¿Cuántos triángulos cumplen esos datos?',
      datos: [D_H, senos(30)],
      solucion: [{ texto: ['La altura mide h = 10 · sen 30° = 5, igual que ', aa, '.'], ecuacion: junto([aa, ' = h = 5']) },
        { texto: ['El lado ', aa, ' toca la base en un solo punto, el pie de la altura: el ángulo en B es recto.'], ecuacion: junto([BB, ' = 90°']) }],
      respuesta: ['Uno, rectángulo en B.'] },
    { nivel: 1, titulo: 'Entre la altura y b', figura: figC(30, 10, 7, { nada: true }),
      enunciado: 'En un triángulo, A = 30°, b = 10 y a = 7. ¿Cuántos triángulos cumplen esos datos?',
      datos: [D_H, senos(30)],
      solucion: [{ texto: ['La altura mide 5. El lado ', aa, ' = 7 la supera, pero es menor que ', bb, ' = 10.'], ecuacion: junto(['5 < 7 < 10']) },
        { texto: ['El compás corta la base dos veces, las dos del lado de B: hay dos triángulos distintos con los mismos datos.'], ecuacion: junto(['dos triángulos']) }],
      respuesta: ['Dos.'] },
    { nivel: 1, titulo: 'Mayor que b', figura: figC(30, 10, 12, { nada: true }),
      enunciado: 'En un triángulo, A = 30°, b = 10 y a = 12. ¿Cuántos triángulos cumplen esos datos?',
      datos: [D_H, senos(30)],
      solucion: [{ texto: [aa, ' = 12 es mayor que ', bb, ' = 10: el compás corta la base una vez a cada lado de A.'], ecuacion: junto(['12 > 10']) },
        { texto: ['El corte de la izquierda queda detrás de A y no forma el ángulo de 30°: solo sirve el de la derecha.'], ecuacion: junto(['un triángulo']) }],
      respuesta: ['Uno.'] },
    { nivel: 1, titulo: 'Los dos valores de B', figura: figC(53, 6, 5, { rotA_: 'a = 5', L: 10, alto: 6 }),
      enunciado: 'En un triángulo, A = 53°, b = 6 y a = 5. Con la ley de senos, ¿qué valores puede tomar el ángulo B?',
      datos: [LS_DATO, senos(53, 74), 'sen (180° − x) = sen x.'],
      solucion: [{ texto: ['Pareja completa: ', aa, ' con ', AA, '.'], ecuacion: junto(['sen ', BB, ' = ', frac('6 · sen 53°', '5'), ' = ', frac('6 · 4/5', '5'), ' = ', frac('24', '25')]) },
        { texto: ['Dos ángulos tienen ese seno: 74° y su suplemento. Los dos caben con 53°.'], ecuacion: junto([BB, ' = 74°  o  ', BB, ' = 180° − 74° = 106°']) }],
      respuesta: [BB, ' = ', dH('74°'), ' o ', dH('106°')] },
    { nivel: 2, titulo: 'Con B obtuso', figura: figC(30, 4 * Math.SQRT2, 4, { rotB: 'b = 4√2', rotA_: 'a = 4' }),
      enunciado: 'En un triángulo, A = 30°, b = 4√2, a = 4 y el ángulo B es obtuso. ¿Cuánto mide el ángulo C?',
      datos: [LS_DATO, senos(30, 135), SUMA180],
      solucion: [{ texto: ['Pareja completa: ', aa, ' con ', AA, '.'], ecuacion: junto(['sen ', BB, ' = ', frac('4√2 · 1/2', '4'), ' = ', frac('√2', '2')]) },
        { texto: [BB, ' vale 45° o 135°. Como es obtuso, ', BB, ' = 135°.'], ecuacion: junto([CC, ' = 180° − 30° − 135° = ', dH('15°')]) }],
      respuesta: [CC, ' = ', dH('15°')] },
    { nivel: 2, titulo: 'Tres ángulos agudos', figura: figC(45, 6, 2 * Math.sqrt(6), { rotA_: 'a = 2√6' }),
      enunciado: 'En un triángulo, A = 45°, b = 6, a = 2√6 y sus tres ángulos son agudos. ¿Cuánto mide el ángulo C?',
      datos: [LS_DATO, senos(45, 60), SUMA180],
      solucion: [{ texto: ['Pareja completa: ', aa, ' con ', AA, '.'], ecuacion: junto(['sen ', BB, ' = ', frac('6 · √2/2', '2√6'), ' = ', frac('3√2', '2√6'), ' = ', frac('√3', '2')]) },
        { texto: [BB, ' vale 60° o 120°. Con 120° habría un ángulo obtuso: queda ', BB, ' = 60°.'], ecuacion: junto([CC, ' = 180° − 45° − 60° = ', dH('75°')]) }],
      respuesta: [CC, ' = ', dH('75°')] },
    { nivel: 2, titulo: 'Si no es rectángulo', figura: figC(37, 8, 6, { rotA_: 'a = 6' }),
      enunciado: 'En un triángulo oblicuángulo, A = 37°, b = 8 y a = 6. ¿Cuánto mide el ángulo C?',
      datos: [LS_DATO, senos(37, 53), SUMA180],
      solucion: [{ texto: ['Pareja completa: ', aa, ' con ', AA, '.'], ecuacion: junto(['sen ', BB, ' = ', frac('8 · 3/5', '6'), ' = ', frac('4', '5')]) },
        { texto: ['Con ', BB, ' = 53°, el ángulo C mediría 90°: ese triángulo es rectángulo. Como es oblicuángulo, ', BB, ' es el otro valor con el mismo seno: 180° − 53° = 127°.'], ecuacion: junto([CC, ' = 180° − 37° − 127° = ', dH('16°')]) }],
      respuesta: [CC, ' = ', dH('16°')] },
    { nivel: 2, titulo: 'Con A obtuso',
      enunciado: 'En un triángulo, A = 120°, b = 6 y a = 5. ¿Cuántos triángulos cumplen esos datos?',
      datos: [SUMA180, 'En todo triángulo, el lado mayor está frente al ángulo mayor.'],
      solucion: [{ texto: ['Si ', AA, ' = 120°, los otros dos suman 60°: ', AA, ' es el ángulo mayor y ', aa, ' tendría que ser el lado mayor.'], ecuacion: junto([aa, ' > ', bb]) },
        { texto: ['Pero ', aa, ' = 5 es menor que ', bb, ' = 6.'], ecuacion: junto(['5 < 6  ⇒  ningún triángulo']) }],
      respuesta: ['Ninguno.'] },
    { nivel: 2, titulo: 'El lado c en los dos', figura: figC(30, 4 * Math.sqrt(3), 4, { rotB: 'b = 4√3', rotA_: 'a = 4' }),
      enunciado: 'En un triángulo, A = 30°, b = 4√3 y a = 4. Hay dos triángulos. ¿Cuánto mide el lado c en cada uno?',
      datos: [LS_DATO, senos(30, 60), SUMA180],
      solucion: [{ texto: ['sen ', BB, ' = 4√3 · (1/2)/4 = √3/2: ', BB, ' = 60° o 120°.'], ecuacion: junto([BB, ' = 60°  o  120°']) },
        { texto: ['Con 60°, ', CC, ' = 90° y ', cc, ' es la hipotenusa. Con 120°, ', CC, ' = 30° = ', AA, ' y ', cc, ' = ', aa, '.'], ecuacion: junto([cc, ' = ', frac('4', 'sen 30°'), ' = 8', SEP, cc, ' = 4']) }],
      respuesta: [cc, ' = 8 o ', cc, ' = 4'] },
    { nivel: 3, titulo: '¿Cuándo hay dos?',
      enunciado: 'En un triángulo, A = 30° y b = 12. ¿Para qué valores de a hay dos triángulos?',
      alternativas: ALT2.dos,
      datos: [D_H, senos(30)],
      solucion: [{ texto: ['La altura mide h = 12 · sen 30° = 6. Hay dos cortes si ', aa, ' pasa la altura y no llega a ', bb, '.'], ecuacion: junto(['6 < ', aa, ' < 12']) },
        { texto: ['a > 6 incluye los a ≥ 12, con un solo triángulo; 0 < a < 6 no llega a la base; a < 12 incluye los que no llegan; a = 6 da uno rectángulo.'] }],
      respuesta: [letra(ALT2.dos, '6 < a < 12'), ', 6 < a < 12'] },
    { nivel: 3, titulo: 'Con B obtuso',
      enunciado: 'En un triángulo, A = 16°, b = 15, a = 7 y el ángulo B es obtuso. ¿Cuánto mide el ángulo C?',
      alternativas: ALT2.obtuso,
      datos: [LS_DATO, senos(16, 37), SUMA180],
      solucion: [{ texto: ['Pareja completa: ', aa, ' con ', AA, '.'], ecuacion: junto(['sen ', BB, ' = ', frac('15 · 7/25', '7'), ' = ', frac('3', '5')]) },
        { texto: [BB, ' vale 37° o 143°; como es obtuso, ', BB, ' = 143°.'], ecuacion: junto([CC, ' = 180° − 16° − 143° = 21°']) },
        { texto: ['127° es C con B = 37°; 37° y 143° son los valores de B; 74° = 90° − 16° supone un ángulo recto.'] }],
      respuesta: [letra(ALT2.obtuso, '21°'), ', ', CC, ' = 21°'] },
    { nivel: 3, titulo: 'El obtuso es C',
      enunciado: 'En un triángulo, A = 16°, b = 20, a = 7 y el ángulo C es obtuso. ¿Cuánto mide el ángulo B?',
      alternativas: ALT2.cobtuso,
      datos: [LS_DATO, senos(16, 53), SUMA180],
      solucion: [{ texto: ['sen ', BB, ' = 20 · (7/25)/7 = 4/5: ', BB, ' vale 53° o 127°.'], ecuacion: junto([BB, ' = 53°  o  127°']) },
        { texto: ['Con 53°, ', CC, ' = 180° − 16° − 53° = 111°, obtuso. Con 127°, ', CC, ' = 37°, agudo. Queda ', BB, ' = 53°.'], ecuacion: junto([BB, ' = 53°']) },
        { texto: ['127° es el otro B; 111° y 37° son valores de C; 74° = 90° − 16° supone C recto.'] }],
      respuesta: [letra(ALT2.cobtuso, '53°'), ', ', BB, ' = 53°'] },
    { nivel: 3, titulo: '¿Cuántos lados a sirven?',
      enunciado: 'En un triángulo, A = 37° y b = 15. ¿Cuántos valores enteros de a dan dos triángulos distintos?',
      alternativas: ALT2.minimo,
      datos: [D_H, senos(37)],
      solucion: [{ texto: ['La altura mide h = 15 · sen 37° = 9. Hay dos triángulos cuando ', aa, ' pasa la altura y no llega a ', bb, '.'], ecuacion: junto(['9 < ', aa, ' < 15']) },
        { texto: ['Los enteros entre 9 y 15, sin contarlos, son 10, 11, 12, 13 y 14.'], ecuacion: junto(['5 valores']) },
        { texto: ['4 deja fuera uno de los cinco; 6 cuenta también a = 9, que toca la base una sola vez; 7 cuenta además a = 15, que da un solo triángulo; 14 cuenta todos los enteros menores que 15.'] }],
      respuesta: [letra(ALT2.minimo, '5'), ', 5 valores'] },
    { nivel: 3, titulo: 'La suma de los dos c',
      enunciado: 'En un triángulo, A = 37°, b = 8 y a = 6. Hay dos triángulos posibles. ¿Cuánto suman los dos valores del lado c?',
      alternativas: ALT2.suma,
      datos: [LS_DATO, senos(37, 53, 16), SUMA180],
      solucion: [{ texto: ['sen ', BB, ' = 8 · (3/5)/6 = 4/5: ', BB, ' = 53° o 127°.'], ecuacion: junto([BB, ' = 53°  o  127°']) },
        { texto: ['Con 53°, ', CC, ' = 90°; con 127°, ', CC, ' = 16°. Cada ', cc, ' sale de la pareja ', aa, '–', AA, '.'], ecuacion: junto([cc, ' = 6 · ', frac('1', '3/5'), ' = 10', SEP, cc, ' = 6 · ', frac('7/25', '3/5'), ' = 2,8']) },
        { texto: ['10 + 2,8 = 12,8. 10 y 2,8 son cada uno por separado; 16 es el doble de b; 7,2 resta en vez de sumar.'] }],
      respuesta: [letra(ALT2.suma, '12,8'), ', 12,8'] },
  ];
  // «Así se resuelve» de la idea 2: con un dato que decide (B obtuso), el ángulo C. Configuraciones propias (no las de
  // «Ahora tú»).
  function resuelve2(sem) {
    const k = [1, 2, 3, 5][sem % 4], A = 30, b = 4 * k * Math.sqrt(3), a = 4 * k;
    const btxt = `${4 * k}√3`, atxt = `${4 * k}`;
    const dib = todo => figC(30, b, a, { rotB: `b = ${btxt}`, rotA_: `a = ${atxt}` });
    return {
      enunciado: `En un triángulo, A = 30°, b = ${btxt}, a = ${atxt} y el ángulo B es obtuso. ¿Cuánto mide el lado c?`,
      datos: [LS_DATO, senos(30, 120), SUMA180],
      dibujo: dib(false),
      pasos: [
        { tipo: 'pide', texto: ['Piden el lado ', cc, ', frente a ', CC, '.'] },
        { tipo: 'datos', texto: [`Dos lados y el ángulo opuesto a uno: la pareja completa es a = ${atxt} con A = 30°. Puede haber dos triángulos.`] },
        { tipo: 'regla', texto: ['Ley de senos para B:'], ecuacion: junto(['sen ', BB, ' = ', frac(`${btxt} · 1/2`, atxt), ' = ', frac('√3', '2'), '  ⇒  ', BB, ' = 60° o 120°']) },
        { tipo: 'cuentas', texto: ['B es obtuso: B = 120°, y C = 180° − 30° − 120° = 30°. C = A, así que c = a.'], ecuacion: junto([cc, ' = ', aa, ' = ', `${atxt}`]), dibujo: dib(true) },
        { tipo: 'sentido', texto: [`Tiene sentido: con C = A, el triángulo es isósceles. El otro triángulo (B = 60°) sería rectángulo, con c = ${8 * k}.`] },
      ],
      respuesta: [cc, ` = ${atxt}`],
    };
  }
  const ambiguo = {
    id: 'caso-ambiguo',
    titulo: '¿Uno, dos o ningún triángulo?',
    pregunta: '¿Cuántos triángulos dan dos lados y el ángulo opuesto a uno de ellos?',
    temas: ['Ley de senos'],
    pieza: PL,
    aprendizaje: 'Con dos lados y el ángulo opuesto a uno, el lado que gira puede cortar dos veces: el seno da B y también 180° − B.',
    actividad: 'Alargar o acortar el lado a, que gira como un compás, y contar los cortes.',
    lee: {
      tarjetas: [
        { titulo: 'Tres datos que no siempre bastan', texto: 'Con dos ángulos y un lado, el triángulo queda decidido. Con dos lados y el ángulo opuesto a uno de ellos (se dice LLA), no siempre: hay que mirar dónde cae el tercer vértice.' },
        { titulo: 'El lado que gira', texto: ['Fija el ángulo ', AA, ' y el lado ', bb, '. El lado ', aa, ' cuelga del vértice C como la pata de un compás: donde toca la base, ahí puede estar B.'],
          pieza: PL, dibujo: { datos: compas(30, 6, 3.6, { L: 12, alto: 4.4 }).datos, estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a alargar el lado a. Cuenta cuántas veces toca la base y compara su largo con la altura punteada h.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      pieza: PL,
      consigna: ['El ángulo ', AA, ' y el lado ', bb, ' no cambian. Alarga o acorta el lado ', aa, ' y cuenta dónde toca la base.'],
      mision: {
        texto: 'Busca el largo de a con el que apenas toca la base.',
        logrado: v => Math.abs(v.a - 3) < 1e-9,
        bien: 'a = h = 6 · sen 30°: un solo triángulo, rectángulo en B.',
        pista: 'Compara a con la altura punteada h.',
      },
      voz: 'Mira la altura antes de alargar el compás.',
      leyenda: [
        { s: AA, t: 'ángulo fijo en el vértice A' },
        { s: bb, t: 'lado fijo de A hasta C' },
        { s: aa, t: 'lado que gira desde C' },
        { s: 'h', t: 'altura desde C hasta la base' },
        { s: 'B', t: 'donde a toca la base' },
      ],
      controles: [{ id: 'a', etiqueta: 'a', color: 'c-o', min: 2, max: 8, paso: 0.5, inicio: 4.5, decimales: 1 }],
      dibujo: v => ({ datos: juegoCompas(v), estado: {} }),
      lectura: v => [aa, ` = ${f(v.a)} · h = 3 · ${CUANTOS_TXT[cuenta(30, 6, v.a)]}`],
      minimo: 3,
      arrastres: [{ id: 'compas', etiqueta: 'punta del compás a', color: 'c-o',
        donde: v => manijaCompas(30, 6, v.a, juegoCompas(v)),
        mover: (pt, v) => ({ a: largoCompas(30, 6, juegoCompas(v), pt) }) }],
    },
    predice: {
      pregunta: 'En otro triángulo, A = 30°, b = 12 cm y a = 10 cm. La ley de senos da sen B = 3/5 y la calculadora, B ≈ 37°. ¿Hay otro triángulo con los mismos datos?',
      datos: ['12 · sen 30° = 6.', senos(37)],
      voz: '¿La calculadora te da todos los ángulos con ese seno?',
      opciones: [
        { id: 'c', texto: 'Sí: otro con B ≈ 143°', correcta: true },
        { id: 'calculadora', texto: 'No: la calculadora da un solo B', error: 'LS-INVERSA', siFuera: 'La calculadora da solo el ángulo agudo. El suplemento tiene el mismo seno.' },
        { id: 'c-primero', texto: 'Sí: otro con B ≈ 113°', error: 'LS-SUPLE-MAL', siFuera: 'Bien que hay otro. Pero 113° es el ángulo C del primero; el otro B tiene el mismo seno que 37°.' },
        { id: 'ninguno', texto: 'No: a es menor que b', error: 'LS-NINGUNO', siFuera: 'Que a sea menor que b no impide el triángulo: basta que a pase la altura, 6 cm.' },
      ],
      dibujo: figC(30, 12, 10, { rotB: 'b = 12 cm', rotA_: 'a = 10 cm', L: 20, alto: 7.8, solo: true }),
      revelar: (() => { const r = compas(30, 12, 10, { rotB: 'b = 12 cm', rotA_: 'a = 10 cm', L: 20, alto: 7.8 }); const [x1, x2] = r.xs;
        r.datos.arcos.push(angulo([x1, 0], [0, 0], r.Cp, 1.1, 'h', ''), angulo([x2, 0], [0, 0], r.Cp, 1.1, 'h', '37°'));
        r.datos.rotulos.push({ x: x1 + 0.9, y: -1.25, texto: '143°', color: 'h', ancla: 'start' }); // bajo la base, junto a B₁: arriba flotaba sobre A
        return { pieza: PL, datos: r.datos, estado: {} }; })(),
      coincide: 'Coincide: B₁ ≈ 143° y B₂ ≈ 37° tienen el mismo seno, 3/5.',
      noCoincide: 'Revisemos con el compás: corta la base dos veces.',
    },
    mira: (() => {
      const r = compas(30, 12, 10, { rotB: 'b = 12 cm', rotA_: 'a = 10 cm', L: 20, alto: 7.8, dh: 1, dc: 2, dt: [3, 2] });
      const [x1, x2] = r.xs;
      r.datos.arcos.push(Object.assign(angulo([x2, 0], [0, 0], r.Cp, 1.1, 'h', '37°'), { desde: 2 }), Object.assign(angulo([x1, 0], [0, 0], r.Cp, 1.1, 'h', ''), { desde: 4 }));
      r.datos.rotulos.push({ x: x1 + 0.9, y: -1.25, texto: '143°', color: 'h', ancla: 'start', desde: 4 });
      r.datos.segmentos.push({ de: [x1, 0], a: [x2, 0], color: 'o', grosor: 'contorno', desde: 3 });
      return {
        haz: ['Corta la base con el compás', 'Busca el otro corte', 'Compara los dos ángulos', 'Suma 143° con el ángulo A'],
        pieza: PL,
        datos: r.datos,
        voz: 'Dos cortes, dos ángulos con el mismo seno.',
        pasos: [
          { estado: { corte: 1 }, texto: ['La altura desde C mide 6: la mitad de 12, porque el seno de 30° es un medio. El lado ', aa, ' = 10 la pasa y no llega a ', bb, ' = 12.'], ecuacion: junto(['6 < 10 < 12']) },
          { estado: { corte: 2 }, texto: ['El compás corta la base en B₂. La calculadora da el ángulo de ese triángulo.'], ecuacion: junto(['sen ', BB, ' = ', frac('12 · 1/2', '10'), ' = ', frac('3', '5'), '  ⇒  ', BB, ' ≈ 37°']) },
          { estado: { corte: 3 }, texto: ['El compás también corta en B₁. CB₁ y CB₂ miden 10: el triángulo CB₁B₂ es isósceles.'], ecuacion: junto(['CB₁ = CB₂ = 10']) },
          { estado: { corte: 4 }, texto: ['Por eso el ángulo en B₁ es el suplemento de 37°, con el mismo seno.'], ecuacion: junto([BB, ' ≈ 180° − 37° = 143°']) },
          { estado: { corte: 4 }, texto: ['Cabe con A: 30° y 143° suman 173°, menos de 180°. Hay dos triángulos.'], ecuacion: junto([CC, ' ≈ 7°  o  ', CC, ' ≈ 113°']) },
        ],
      };
    })(),
    regla: {
      texto: 'Caso ambiguo: con dos lados y el ángulo A opuesto a uno de ellos (LLA), compara a con la altura h = b · sen A y con b. Si a < h, no hay triángulo; si a = h, hay uno rectángulo; si h < a < b, hay dos, con B y con 180° − B; si a ≥ b, hay uno.',
      ecuacion: [junto(['h = ', bb, ' · sen ', AA]), SEP, junto([BB, '  o  180° − ', BB])],
      condicion: 'A es agudo. Con A obtuso solo hay triángulo, y uno solo, si a > b.',
      voz: 'La calculadora da un ángulo; el otro lo buscas tú.',
    },
    resuelve: { pieza: PL, generar: resuelve2 },
    ahoraTu: {
      pieza: PL,
      voz: 'Antes de calcular, cuenta cuántos triángulos hay.',
      generar(sem) { return sinRepetir([casoCaCuantos, casoCaSegundo, casoCaUnico][sem % 3], sem, ambiguo, () => null); },
    },
  };

  // ======================= Idea 3: ley de cosenos =======================
  // Cambia: el ángulo A entre los lados fijos b y c (una bisagra). · Permanece: b, c y la base. · Progresa: a² contra
  // b² + c² (lo que daría Pitágoras): menor si A es agudo, mayor si es obtuso. · Se reserva: un caso con 120° (la
  // predicción). · Debe verse: que con 90° la ley queda en Pitágoras.
  const LC = junto([sup2(aa), ' = ', sup2(bb), ' + ', sup2(cc), ' − 2', bb, cc, ' cos ', AA]);
  const LC_DATO = ['Ley de cosenos: ', LC, '.'];
  // El triángulo de la bisagra: b = 4 y c = 6 fijos, A entre ellos.
  const ladoLC = (A, b, c) => Math.sqrt(b * b + c * c - 2 * b * c * cos(A));
  const anguloB = (A, b, c) => Math.atan2(b * sen(A), c - b * cos(A)) / RAD;
  const juegoLC = v => tri({ g: [v.A, anguloB(v.A, 4, 6)], rot: { A: `${v.A}°`, b: 'b = 4', c: 'c = 6', a: `a ≈ ${f(ladoLC(v.A, 4, 6), 1)}` } });
  const ALT3 = {
    forma: ['60°', '90°', '120°', '150°', '30°'],
    faro: ['13 km', '√57 km', '15 km', '√113 km', '1 km'],
    producto: ['120°', '30°', '45°', '90°', '60°'],
    maximo: ['7', '5', '6', '8', '4'],
    ceviana: ['√34', '7', '5', '√19', '8'],
  };
  const figLC = (A, b, c, rot, o = {}) => fig(Object.assign({ g: o.dib ? [DIB(A), DIB(anguloB(A, b, c))] : [A, anguloB(A, b, c)], base: c, rot }, o.extra ? { extra: o.extra } : {}));
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Con 60°', figura: figLC(60, 5, 8, { A: '60°', b: '5', c: '8', a: '?' }),
      enunciado: 'En un triángulo, b = 5, c = 8 y el ángulo A entre ellos mide 60°. ¿Cuánto mide el lado a?',
      datos: [LC_DATO, cosenos(60)],
      solucion: [{ texto: ['Dos lados y el ángulo entre ellos: ninguno de los lados tiene enfrente un ángulo conocido. Ley de cosenos.'],
        ecuacion: junto([sup2(aa), ' = 25 + 64 − 2 · 5 · 8 · ', frac('1', '2'), ' = 89 − 40 = 49  ⇒  ', aa, ' = ', dO('7')]) }],
      respuesta: [aa, ' = ', dO('7')] },
    { nivel: 1, titulo: 'Con 90°', figura: figLC(90, 6, 8, { A: '90°', b: '6', c: '8', a: '?' }),
      enunciado: 'En un triángulo, b = 6, c = 8 y el ángulo A entre ellos mide 90°. ¿Cuánto mide el lado a?',
      datos: [LC_DATO, cosenos(90)],
      solucion: [{ texto: ['Con 90°, el coseno vale 0 y la corrección desaparece: queda Pitágoras.'],
        ecuacion: junto([sup2(aa), ' = 36 + 64 − 2 · 6 · 8 · 0 = 100  ⇒  ', aa, ' = ', dO('10')]) }],
      respuesta: [aa, ' = ', dO('10')] },
    { nivel: 1, titulo: 'Con 37°', figura: figLC(37, 5, 8, { A: '37°', b: '5', c: '8', a: '?' }),
      enunciado: 'En un triángulo, b = 5, c = 8 y el ángulo A entre ellos mide 37°. ¿Cuánto mide el lado a?',
      datos: [LC_DATO, cosenos(37)],
      solucion: [{ texto: ['A es agudo: la corrección resta.'],
        ecuacion: junto([sup2(aa), ' = 25 + 64 − 2 · 5 · 8 · ', frac('4', '5'), ' = 89 − 64 = 25  ⇒  ', aa, ' = ', dO('5')]) }],
      respuesta: [aa, ' = ', dO('5')] },
    { nivel: 1, titulo: 'Con 135°', figura: figLC(135, 2 * Math.SQRT2, 3, { A: '135°', b: '2√2', c: '3', a: '?' }),
      enunciado: 'En un triángulo, b = 2√2, c = 3 y el ángulo A entre ellos mide 135°. ¿Cuánto mide el lado a?',
      datos: [LC_DATO, cosenos(135)],
      solucion: [{ texto: ['A es obtuso: cos 135° es negativo y la corrección suma.'],
        ecuacion: junto([sup2(aa), ' = 8 + 9 − 2 · 2√2 · 3 · ', '(−√2/2)', ' = 17 + 12 = 29  ⇒  ', aa, ' = ', dO('√29'), ' ≈ ', dO('5,39')]) }],
      respuesta: [aa, ' = ', dO('√29'), ' ≈ ', dO('5,39')] },
    { nivel: 1, titulo: 'El ángulo con tres lados', figura: figLC(60, 5, 8, { a: '7', b: '5', c: '8', A: '?' }, { dib: true }),
      enunciado: 'Los lados de un triángulo miden a = 7, b = 5 y c = 8. ¿Cuánto mide el ángulo A?' + NO_ESC,
      datos: [LC_DATO, cosenos(60)],
      solucion: [{ texto: ['Con los tres lados, se despeja cos A.'],
        ecuacion: junto(['cos ', AA, ' = ', frac('25 + 64 − 49', '2 · 5 · 8'), ' = ', frac('40', '80'), ' = ', frac('1', '2'), '  ⇒  ', AA, ' = ', dH('60°')]) }],
      respuesta: [AA, ' = ', dH('60°')] },
    { nivel: 2, titulo: 'El ángulo obtuso', figura: figLC(120, 7, 8, { a: '13', b: '7', c: '8', A: '?' }, { dib: true }),
      enunciado: 'Los lados de un triángulo miden a = 13, b = 7 y c = 8. ¿Cuánto mide el ángulo A?' + NO_ESC,
      datos: [LC_DATO, cosenos(60, 120)],
      solucion: [{ texto: ['Se despeja cos A.'], ecuacion: junto(['cos ', AA, ' = ', frac('49 + 64 − 169', '2 · 7 · 8'), ' = ', frac('−56', '112'), ' = −', frac('1', '2')]) },
        { texto: ['El coseno negativo dice que A es obtuso: no es 60°, es su suplemento.'], ecuacion: junto([AA, ' = ', dH('120°')]) }],
      respuesta: [AA, ' = ', dH('120°')] },
    { nivel: 2, titulo: 'Dos caminos desde la plaza', figura: fig({ v: ['P', 'Q', 'R'], g: [120, anguloB(120, 6, 10)], base: 10, rot: { P: '120°', r: '10 km', q: '6 km', p: '?' }, col: { p: 'o', q: null, r: null } }),
      enunciado: jN('Dos caminos rectos salen de una plaza P y forman 120°. Una ciclista avanza 6 km por uno y llega a R; otra avanza 10 km por el otro y llega a Q. ¿Qué distancia las separa?'),
      datos: [LC_DATO, cosenos(120)],
      solucion: [{ texto: ['Dos lados (6 y 10 km) y el ángulo entre ellos (120°): ley de cosenos para QR.'],
        ecuacion: junto(['QR² = 36 + 100 − 2 · 6 · 10 · (−', frac('1', '2'), ') = 136 + 60 = 196']) },
        { texto: ['Se saca la raíz.'], ecuacion: junto(['QR = ', dO('14 km')]) }],
      respuesta: [dO('14 km')] },
    { nivel: 2, titulo: 'El ángulo mayor', figura: figLC(120, 3, 5, { a: '7', b: '3', c: '5' }, { dib: true }),
      enunciado: 'Los lados de un triángulo miden 3, 5 y 7. ¿Cuánto mide su ángulo mayor?' + NO_ESC,
      datos: [LC_DATO, cosenos(60, 120), 'En todo triángulo, el ángulo mayor está frente al lado mayor.'],
      solucion: [{ texto: ['El ángulo mayor está frente al lado de 7: es ', AA, ', con ', aa, ' = 7. Se escribe la ley de cosenos con los tres lados.'], ecuacion: junto(['49 = 9 + 25 − 2 · 3 · 5 · cos ', AA]) },
        { texto: ['Se despeja cos ', AA, ': pasa el 34 restando y el −30 dividiendo.'], ecuacion: junto(['cos ', AA, ' = ', frac('49 − 34', '−30'), ' = −', frac('1', '2')]) },
        { texto: ['Coseno negativo: es obtuso.'], ecuacion: junto([AA, ' = ', dH('120°')]) }],
      respuesta: [dH('120°')] },
    { nivel: 2, titulo: '¿Agudo u obtuso?',
      enunciado: 'Los lados de un triángulo miden 4, 5 y 7. ¿Su ángulo mayor es agudo, recto u obtuso?',
      datos: [LC_DATO, 'Un ángulo es obtuso si su coseno es negativo.'],
      solucion: [{ texto: ['El ángulo mayor está frente al lado de 7. Basta el signo de su coseno: el numerador decide.'], ecuacion: junto(['4² + 5² − 7² = 16 + 25 − 49 = −8']) },
        { texto: ['El numerador es negativo, así que el coseno también: el ángulo es obtuso. Sin calcularlo.'], ecuacion: junto(['41 < 49  ⇒  obtuso']) }],
      respuesta: ['Obtuso.'] },
    { nivel: 2, titulo: 'La diagonal larga', figura: fig({ v: ['P', 'Q', 'S'], g: [60, anguloB(60, 5, 8)], base: 8, rot: { P: '60°', s: '8', q: '5' },
        extra: (() => { const [x, y] = cima(60, anguloB(60, 5, 8), 8); return { puntos: [{ id: 'R', x: 8 + x, y, rotulo: 'R' }], lados: [{ de: 'Q', a: 'R' }, { de: 'S', a: 'R' }, { de: 'P', a: 'R', visual: true, texto: '?' }] }; })() }),
      enunciado: 'Un paralelogramo PQRS tiene lados de 5 y 8, y su ángulo en P mide 60°. ¿Cuánto mide la diagonal PR?',
      datos: [LC_DATO, cosenos(60, 120), 'En un paralelogramo, dos ángulos seguidos suman 180°.'],
      solucion: [{ texto: ['La diagonal PR forma un triángulo con los lados 8 y 5 y el ángulo en Q, que mide 180° − 60° = 120°.'], ecuacion: junto(['Q = 120°']) },
        { texto: ['Ley de cosenos con 120°: la corrección suma.'], ecuacion: junto(['PR² = 64 + 25 − 2 · 8 · 5 · (−', frac('1', '2'), ') = 89 + 40 = 129  ⇒  PR = √129 ≈ 11,36']) }],
      respuesta: ['PR = √129 ≈ 11,36'] },
    { nivel: 3, titulo: 'a² = b² + c² + bc',
      enunciado: 'En un triángulo ABC se cumple a² = b² + c² + bc. ¿Cuánto mide el ángulo A?',
      alternativas: ALT3.forma,
      datos: [LC_DATO, cosenos(60, 120)],
      solucion: [{ texto: ['Se compara con la ley de cosenos: el término con bc es −2bc cos A.'], ecuacion: junto(['−2 cos ', AA, ' = 1  ⇒  cos ', AA, ' = −', frac('1', '2')]) },
        { texto: ['Coseno negativo: A es obtuso.'], ecuacion: junto([AA, ' = 120°']) },
        { texto: ['60° olvida el signo; 90° sería sin término bc; 150° y 30° tienen otro coseno.'] }],
      respuesta: [letra(ALT3.forma, '120°'), ', ', AA, ' = 120°'] },
    { nivel: 3, titulo: 'Dos barcos y un faro', figura: fig({ v: ['M', 'N', 'F'], g: [anguloB(120, 8, 7), anguloB(120, 7, 8)], base: 13, rot: { F: '120°', n: '7 km', m: '8 km', f: '?' }, col: { f: null, m: null, n: null } }),
      enunciado: jN('Desde un faro F se ven dos barcos: M a 7 km y N a 8 km. El ángulo entre las dos visuales mide 120°. ¿Qué distancia hay entre los barcos?'),
      alternativas: ALT3.faro,
      datos: [LC_DATO, cosenos(120)],
      solucion: [{ texto: ['Dos lados (7 y 8 km) y el ángulo entre ellos: ley de cosenos.'], ecuacion: junto(['MN² = 49 + 64 − 2 · 7 · 8 · (−', frac('1', '2'), ') = 113 + 56 = 169']) },
        { texto: ['MN = 13 km.'], ecuacion: junto(['MN = 13 km']) },
        { texto: ['√57 km resta la corrección; 15 km suma los dos lados; √113 km es Pitágoras; 1 km los resta.'] }],
      respuesta: [letra(ALT3.faro, '13 km'), ', 13 km'] },
    { nivel: 3, titulo: 'Un producto que delata',
      enunciado: 'En un triángulo ABC se cumple (b + c − a)(b + c + a) = 3bc. ¿Cuánto mide el ángulo A?',
      alternativas: ALT3.producto,
      datos: [LC_DATO, cosenos(60), '(b + c)² = b² + 2bc + c².'],
      solucion: [{ texto: ['Es una diferencia de cuadrados: (b + c)² − a² = 3bc. Al abrir (b + c)² y despejar a² queda:'], ecuacion: junto(['a² = b² + c² − bc']) },
        { texto: ['Se compara con la ley de cosenos.'], ecuacion: junto(['2 cos ', AA, ' = 1  ⇒  ', AA, ' = 60°']) },
        { texto: ['120° cambia el signo; 30° y 45° tienen otro coseno; 90° pide que no quede término con bc.'] }],
      respuesta: [letra(ALT3.producto, '60°'), ', ', AA, ' = 60°'] },
    { nivel: 3, titulo: 'El mayor tercer lado',
      enunciado: 'Dos lados de un triángulo miden 3 y 5, y el ángulo entre ellos es agudo. ¿Cuál es el mayor valor entero del tercer lado?',
      alternativas: ALT3.maximo,
      datos: [LC_DATO, 'Un ángulo es agudo si su coseno es positivo.'],
      solucion: [{ texto: ['Si el ángulo entre 3 y 5 es agudo, la corrección resta: el tercer lado queda bajo Pitágoras.'], ecuacion: junto(['x² < 9 + 25 = 34']) },
        { texto: ['√34 ≈ 5,83: el mayor entero es 5.'], ecuacion: junto(['x ≤ 5']) },
        { texto: ['7 solo mira que 3 + 5 = 8; 6 se pasa de √34; 8 es la suma y no forma triángulo; 4 cumple, pero no es el mayor.'] }],
      respuesta: [letra(ALT3.maximo, '5'), ', 5'] },
    { nivel: 3, titulo: 'Un punto D en la base', figura: fig({ v: ['B', 'C', 'A'], g: [60, anguloB(60, 5, 8)], base: 8, rot: { B: '60°', c: '5' },
        extra: { puntos: [{ id: 'D', x: 3, y: 0, rotulo: 'D' }], lados: [{ de: 'A', a: 'D', visual: true, texto: '?' }], cotas: [{ de: 'B', a: 'D', texto: '3', lado: -1, dist: 18 }] } }),
      enunciado: 'En el triángulo ABC, AB = 5, el ángulo B mide 60° y el punto D está sobre BC con BD = 3. ¿Cuánto mide AD?',
      alternativas: ALT3.ceviana,
      datos: [LC_DATO, cosenos(60)],
      solucion: [{ texto: ['Mira el triángulo ABD: dos lados (5 y 3) y el ángulo entre ellos (60°). Ley de cosenos.'], ecuacion: junto(['AD² = 34 − 2 · 5 · 3 · ', frac('1', '2'), ' = 19']) },
        { texto: ['AD = √19 ≈ 4,36.'], ecuacion: junto(['AD = √19']) },
        { texto: ['√34 olvida la corrección; 7 usa un lado de 8 en vez de BD; 5 supone AD = AB; 8 suma 5 + 3.'] }],
      respuesta: [letra(ALT3.ceviana, '√19'), ', AD = √19'] },
  ];
  // «Así se resuelve» de la idea 3: dos lanchas que salen de un muelle (casos propios, con 60° o 120°).
  const RES3 = [{ b: 3, c: 8, A: 60, a: 7 }, { b: 7, c: 8, A: 120, a: 13 }, { b: 8, c: 15, A: 60, a: 13 }, { b: 5, c: 16, A: 120, a: 19 }];
  function resuelve3(sem) {
    const R = RES3[sem % RES3.length], k = [1, 2, 1, 3][Math.floor(sem / RES3.length) % 4], b = R.b * k, c = R.c * k, a = R.a * k;
    const dib = todo => fig({ v: ['M', 'P', 'Q'], g: [R.A, anguloB(R.A, b, c)], base: c, rot: { M: `${R.A}°`, p: `${b} km`, q: `${c} km`, m: todo ? `${a} km` : '?' }, col: { m: 'o', p: null, q: null } });
    // La raíz entera va con «=» (√289 = 17), no con «≈».
    const h2 = b * b + c * c, pit = Number.isInteger(Math.sqrt(h2)) ? `√${h2} = ${Math.sqrt(h2)} km` : `√${h2} ≈ ${f(Math.sqrt(h2))} km`;
    return {
      enunciado: jN(`Dos lanchas salen de un muelle M por rutas rectas que forman ${R.A}°. Una recorre ${b} km hasta Q y la otra, ${c} km hasta P. ¿Qué distancia hay entre las lanchas?`),
      datos: [LC_DATO, cosenos(R.A)],
      dibujo: dib(false),
      pasos: [
        { tipo: 'pide', texto: ['Piden PQ, la distancia entre las lanchas.'] },
        { tipo: 'datos', texto: [`Se conocen dos lados, MQ = ${b} km y MP = ${c} km, y el ángulo entre ellos, M = ${R.A}°. PQ está frente a M.`] },
        { tipo: 'regla', texto: ['No hay pareja completa: ley de cosenos, con el ángulo comprendido.'], ecuacion: junto(['PQ² = MQ² + MP² − 2 · MQ · MP · cos M']) },
        { tipo: 'cuentas', texto: ['Se reemplaza:'], ecuacion: junto([`PQ² = ${b * b} + ${c * c} − 2 · ${b} · ${c} · (${cosT(R.A)}) = ${a * a}  ⇒  PQ = `, dO(`${a} km`)]), dibujo: dib(true) },
        { tipo: 'sentido', texto: [R.A > 90 ? `Tiene sentido: con un ángulo obtuso, PQ (${a} km) pasa lo que daría Pitágoras, ${pit}.` : `Tiene sentido: con un ángulo agudo, PQ (${a} km) queda bajo lo que daría Pitágoras, ${pit}.`] },
      ],
      respuesta: [dO(`${a} km`)],
    };
  }
  const leyCosenos = {
    id: 'ley-de-cosenos',
    titulo: 'Pitágoras con corrección',
    pregunta: '¿Cómo sale el tercer lado si conoces dos lados y el ángulo entre ellos?',
    temas: ['Ley de cosenos'],
    pieza: TRI,
    aprendizaje: 'Con dos lados y el ángulo entre ellos, a² = b² + c² − 2bc cos A: con A obtuso, cos A es negativo y la corrección suma.',
    actividad: 'Abrir o cerrar el ángulo entre dos lados fijos y mirar el lado de enfrente.',
    lee: {
      tarjetas: [
        { titulo: 'Cuando no hay pareja', texto: 'Si conoces dos lados y el ángulo que forman entre ellos, ninguno de esos lados tiene enfrente un ángulo conocido: la ley de senos no tiene por dónde empezar.' },
        { titulo: 'Una bisagra', texto: ['Piensa en dos varillas fijas, ', bb, ' y ', cc, ', unidas en A como una bisagra. Al abrir el ángulo ', AA, ', el lado ', aa, ' de enfrente se estira.'],
          pieza: TRI, dibujo: { datos: juegoLC({ A: 70 }), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'Compara a² con b² + c², lo que daría Pitágoras, mientras abres el ángulo: ¿cuándo es menor, cuándo igual y cuándo mayor?' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      pieza: TRI,
      consigna: ['Los lados ', bb, ' y ', cc, ' no cambian. Abre o cierra el ángulo ', AA, ' y compara ', aa, '² con lo que daría Pitágoras.'],
      mision: {
        texto: 'Abre el ángulo A hasta que a² sea igual a b² + c².',
        logrado: v => v.A === 90,
        bien: 'Con 90°, cos A = 0: la corrección desaparece y queda Pitágoras.',
        pista: 'Prueba con un ángulo recto.',
      },
      voz: '¿Cuándo a² pasa de b² + c²?',
      leyenda: [
        { s: AA, t: 'ángulo entre los lados b y c' },
        { s: aa, t: 'lado frente al ángulo A' },
        { s: bb, t: 'lado fijo' },
        { s: cc, t: 'lado fijo, la base' },
      ],
      controles: [{ id: 'A', etiqueta: 'A', color: 'c-h', min: 30, max: 150, paso: 10, inicio: 50, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: juegoLC(v), estado: {} }),
      lectura: v => { const a2 = 52 - 48 * cos(v.A); return [aa, `² ≈ ${f(a2, 1)} · `, bb, '² + ', cc, '² = 52']; },
      minimo: 3,
      arrastres: [{ id: 'vertice-c', etiqueta: 'vértice C: abre el ángulo A', color: 'c-h',
        donde: v => enTri(juegoLC(v), 4 * cos(v.A), 4 * sen(v.A)),
        mover: (pt, v) => { const q = delTri(juegoLC(v), pt); return { A: Math.atan2(q.y, q.x) / RAD }; } }],
    },
    predice: {
      pregunta: 'En otro triángulo, b = 3, c = 5 y el ángulo A entre ellos mide 120°. ¿Cuánto mide el lado a?' + NO_ESC,
      datos: [cosenos(120)],
      voz: 'Con un ángulo obtuso, ¿a queda bajo Pitágoras o lo pasa?',
      opciones: [
        { id: 'c', texto: '7', correcta: true },
        { id: 'signo', texto: '√19 ≈ 4,36', error: 'LC-SIGNO', siFuera: 'Ahí la corrección restó. Con 120°, el coseno es negativo y la corrección suma.' },
        { id: 'pitagoras', texto: '√34 ≈ 5,83', error: 'LC-PITAGORAS', siFuera: 'Eso es Pitágoras: vale con 90°. Con 120°, el lado de enfrente es más largo.' },
        { id: 'suma', texto: '8', error: 'LC-SUMA', siFuera: 'b + c es el camino por los dos lados: el lado de enfrente siempre es más corto.' },
      ],
      dibujo: fig({ g: [DIB(120), DIB(anguloB(120, 3, 5))], base: 5, rot: { A: '120°', b: '3', c: '5', a: '?' } }),
      revelar: fig({ g: [120, anguloB(120, 3, 5)], base: 5, rot: { A: '120°', b: '3', c: '5', a: '7' } }),
      coincide: 'Coincide: a² = 9 + 25 + 15 = 49, a = 7.',
      noCoincide: 'Revisemos con una altura: con 120°, la corrección suma.',
    },
    mira: (() => {
      const B = anguloB(120, 3, 5);
      return {
        haz: ['Baja la altura desde C', 'Mide hasta el pie H', 'Usa Pitágoras en BHC', 'Compara con cos 120°'],
        pieza: TRI,
        datos: tri({ g: [120, B], base: 5, rot: { A: '120°', b: '3', c: '5' }, altura: { pie: 'H', texto: 'h', paso: 1 },
          extra: { angulos: [{ en: 'A', de: 'H', a: 'C', texto: '60°', color: 'h', paso: 1 }], lados: [{ de: 'B', a: 'C', color: 'o', texto: 'a = 7', paso: 4 }], cotas: [{ de: 'H', a: 'A', texto: '1,5', lado: -1, dist: 16, paso: 2 }] } }),
        voz: 'Sin pareja completa, una altura deja ver la cuenta.',
        pasos: [
          { estado: { paso: 0 }, texto: ['Se conocen ', bb, ' = 3, ', cc, ' = 5 y el ángulo entre ellos. Ningún lado tiene enfrente un ángulo conocido.'], ecuacion: junto([AA, ' = 120°']) },
          { estado: { paso: 1 }, texto: ['Desde C se baja la altura h. Cae fuera, a la izquierda de A; el ángulo de afuera en A mide 60°.'], ecuacion: junto(['h = 3 · sen 60° = ', frac('3√3', '2')]) },
          { estado: { paso: 2 }, texto: ['El pie H queda a 1,5 de A (3 por cos 60°, que es un medio): la base del triángulo rectángulo BHC mide 5 + 1,5.'], ecuacion: junto(['BH = 5 + 1,5 = 6,5']) },
          { estado: { paso: 3 }, texto: ['Pitágoras en BHC, con ', aa, ' de hipotenusa.'], ecuacion: junto([sup2(aa), ' = ', frac('27', '4'), ' + 6,5² = 6,75 + 42,25 = 49']) },
          { estado: { paso: 4 }, texto: ['Ese 1,5 de más es menos 3 por cos 120°: de ahí sale la corrección, que suma porque cos 120° es negativo.'], ecuacion: junto([sup2(aa), ' = 9 + 25 − 2 · 3 · 5 · (−', frac('1', '2'), ') = 49  ⇒  ', aa, ' = ', dO('7')]) },
        ],
      };
    })(),
    regla: {
      texto: 'Ley de cosenos: con dos lados y el ángulo comprendido entre ellos (o con los tres lados), el lado de enfrente sale de Pitágoras con una corrección, −2bc cos A. Si A es agudo, la corrección resta; si es obtuso, suma; si es recto, queda Pitágoras.',
      ecuacion: [sup2(aa), ' = ', sup2(bb), ' + ', sup2(cc), ' ', { llave: ['− 2', bb, cc, ' cos ', AA], nota: 'la corrección', color: 'c-h' }],
      condicion: 'A es el ángulo entre b y c, y a es el lado de enfrente. Con los tres lados, de ahí se despeja cos A.',
      voz: 'Sin pareja completa, la ley de cosenos.',
      dibujo: fig({ g: [50, 65], rot: { A: 'A', a: 'a', b: 'b', c: 'c' } }),
    },
    resuelve: { pieza: TRI, generar: resuelve3 },
    ahoraTu: {
      pieza: TRI,
      voz: 'Mira el signo del coseno antes de sumar o restar.',
      generar(sem) { return sinRepetir([casoLcLado, casoLcAngulo, casoLcForma][sem % 3], sem, leyCosenos, dibCaso); },
    },
  };

  // ======================= Idea 4: ¿senos, cosenos o una altura? =======================
  // La visión que pidió Karma: mirar qué datos da la figura y elegir la ley, o la altura que deja dos notables.
  // Cambia: el vértice desde el que baja la altura. · Permanece: el triángulo de 45°, 30° y 105° con la base a.
  // Progresa: los ángulos de los dos triángulos rectángulos que quedan. · Se reserva: el valor de una altura con 53° y
  // 45° (la predicción). · Debe verse: que solo una altura deja dos triángulos notables.
  const V4 = { B: [0, 0], C: [6, 0], A: cima(45, 30) };
  const PARTES4 = { A: [[45, 45, 90], [30, 60, 90]], B: [[30, 60, 90], [15, 75, 90]], C: [[45, 45, 90], [15, 75, 90]] };
  function juegoAlt(desde) {
    const otros = ['A', 'B', 'C'].filter(x => x !== desde), [P, Q] = otros.map(x => V4[x]), V = V4[desde];
    const dx = Q[0] - P[0], dy = Q[1] - P[1], t = ((V[0] - P[0]) * dx + (V[1] - P[1]) * dy) / (dx * dx + dy * dy);
    const H = [P[0] + t * dx, P[1] + t * dy];
    const lados = [{ de: 'B', a: 'C', color: 'o', texto: 'a' }, { de: 'C', a: 'A' }, { de: 'A', a: 'B' }, { de: desde, a: 'H', visual: true, texto: 'h' }];
    if (t < -1e-9) lados.push({ de: otros[0], a: 'H', horizontal: true });
    if (t > 1 + 1e-9) lados.push({ de: otros[1], a: 'H', horizontal: true });
    return {
      puntos: [{ id: 'B', x: V4.B[0], y: V4.B[1], rotulo: 'B' }, { id: 'C', x: V4.C[0], y: V4.C[1], rotulo: 'C' }, { id: 'A', x: V4.A[0], y: V4.A[1], rotulo: 'A' }, { id: 'H', x: H[0], y: H[1], rotulo: 'H' }],
      lados,
      angulos: [{ en: 'B', de: 'C', a: 'A', texto: '45°', color: 'h' }, { en: 'C', de: 'B', a: 'A', texto: '30°', color: 'h' }, { en: 'A', de: 'B', a: 'C', texto: '105°', color: 'h' },
        { en: 'H', de: t > 0.5 ? otros[0] : otros[1], a: desde }],
    };
  }
  const partesTxt = d => PARTES4[d].map(p => p.map(x => `${x}°`).join(', ')).join(' y ');
  const ALT4 = {
    cual: ['El ángulo A, con la ley de senos', 'El lado c, con la ley de cosenos', 'El ángulo C, con Pitágoras', 'El lado c, con la ley de senos', 'Nada: faltan datos'],
    pareja: ['8√2', '4', '4√3', '8', '4√2'],
    altura: ['18', '21', '25,2', '31,5', '42'],
    dosnotables: ['3√2', '6√2', '3√3', '3√6', '6'],
    lamina: ['30°', '45°', '60°', '90°', '120°'],
  };
  const D_SENOS = LS_DATO, D_COSENOS = LC_DATO;
  const figB = (B, C, rot, o = {}) => fig(Object.assign({ v: ['B', 'C', 'A'], g: [B, C], rot }, o));
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Hay una pareja completa', figura: fig({ g: [40, 75], rot: { A: '40°', B: '75°', a: '9', b: '?' } }),
      enunciado: 'En un triángulo se conocen A = 40°, B = 75° y a = 9. ¿Con qué ley se halla el lado b?',
      datos: [D_SENOS, D_COSENOS],
      solucion: [{ texto: ['El lado ', aa, ' y su ángulo opuesto ', AA, ' se conocen: es una pareja completa. El lado ', bb, ' va con ', BB, ', que también se conoce.'], ecuacion: junto([bb, ' = 9 · ', frac('sen 75°', 'sen 40°')]) }],
      respuesta: ['Con la ley de senos.'] },
    { nivel: 1, titulo: 'Dos lados y su ángulo', figura: fig({ g: [50, anguloB(50, 6, 9)], base: 9, rot: { A: '50°', b: '6', c: '9', a: '?' } }),
      enunciado: 'En un triángulo se conocen b = 6, c = 9 y el ángulo A entre ellos, 50°. ¿Con qué ley se halla el lado a?',
      datos: [D_SENOS, D_COSENOS],
      solucion: [{ texto: [AA, ' está entre ', bb, ' y ', cc, ': ninguno de los dos lados tiene enfrente un ángulo conocido. No hay pareja completa.'], ecuacion: junto([sup2(aa), ' = 36 + 81 − 108 cos 50°']) }],
      respuesta: ['Con la ley de cosenos.'] },
    { nivel: 1, titulo: 'Tres lados', figura: fig({ g: [acos((16 + 49 - 36) / 56), acos((49 + 36 - 16) / 84)], base: 7, rot: { a: '6', b: '4', c: '7' } }),
      enunciado: 'Los lados de un triángulo miden 4, 6 y 7. ¿Con qué ley se halla su ángulo mayor?',
      datos: [D_SENOS, D_COSENOS],
      solucion: [{ texto: ['No se conoce ningún ángulo, así que no hay pareja completa. El ángulo mayor está frente al lado de 7, es C, y la ley de cosenos se escribe igual con cualquier lado: c² = a² + b² − 2ab cos C. De ahí se despeja su coseno.'], ecuacion: junto(['cos C = ', frac('36 + 16 − 49', '2 · 6 · 4')]) }],
      respuesta: ['Con la ley de cosenos.'] },
    { nivel: 1, titulo: 'Dos ángulos y un lado', figura: fig({ g: [35, 80], rot: { A: '35°', B: '80°', c: '10', a: '?' } }),
      enunciado: 'En un triángulo se conocen A = 35°, B = 80° y el lado c = 10, entre ellos. ¿Qué se calcula primero para hallar el lado a?',
      datos: [D_SENOS, SUMA180],
      solucion: [{ texto: ['El lado ', cc, ' está frente a ', CC, ', que falta. Con los dos ángulos se halla: así se completa la pareja ', cc, '–', CC, '.'], ecuacion: junto([CC, ' = 180° − 35° − 80° = 65°']) },
        { texto: ['Después, la ley de senos.'], ecuacion: junto([aa, ' = 10 · ', frac('sen 35°', 'sen 65°')]) }],
      respuesta: ['Primero el ángulo C = 65°; después, la ley de senos.'] },
    { nivel: 1, titulo: 'La altura con 45° y 45°', figura: figB(45, 45, { B: '45°', C: '45°', a: '10' }, { altura: { pie: 'H', texto: '?' } }),
      enunciado: 'En el triángulo ABC, B = 45°, C = 45° y BC = 10. ¿Cuánto mide la altura desde A?',
      datos: [tanDato(45)],
      solucion: [{ texto: ['La altura parte el triángulo en dos triángulos rectángulos de 45°: en cada uno, los catetos son iguales. BH = h y HC = h.'], ecuacion: junto(['h + h = 10  ⇒  h = 5']) }],
      respuesta: ['h = 5'] },
    { nivel: 2, titulo: 'La altura con 37° y 53°', figura: figB(DIB(37), DIB(53), { B: '37°', C: '53°', a: '25' }, { altura: { pie: 'H', texto: '?' } }),
      enunciado: 'En el triángulo ABC, B = 37°, C = 53° y BC = 25. ¿Cuánto mide la altura desde A?' + NO_ESC,
      datos: [tanDato(37, 53)],
      solucion: [{ texto: ['Los ángulos de la base son notables: la altura h desde A deja dos triángulos rectángulos. Desde cada ángulo, el tramo de base es h entre la tangente.'], ecuacion: junto(['BH = ', frac('h', '3/4'), ' = ', frac('4h', '3'), SEP, 'HC = ', frac('h', '4/3'), ' = ', frac('3h', '4')]) },
        { texto: ['Los dos tramos forman BC.'], ecuacion: junto([frac('4h', '3'), ' + ', frac('3h', '4'), ' = ', frac('25h', '12'), ' = 25  ⇒  h = 12']) }],
      respuesta: ['h = 12'] },
    { nivel: 2, titulo: 'La altura con 30° y 60°', figura: figB(30, 60, { B: '30°', C: '60°', a: '8' }, { altura: { pie: 'H', texto: '?' } }),
      enunciado: 'En el triángulo ABC, B = 30°, C = 60° y BC = 8. ¿Cuánto mide la altura desde A?',
      datos: [tanDato(30, 60)],
      solucion: [{ texto: ['BH = h/tan 30° = h√3 y HC = h/tan 60° = h√3/3.'], ecuacion: junto(['h√3 + ', frac('h√3', '3'), ' = ', frac('4h√3', '3'), ' = 8']) },
        { texto: ['Se despeja h.'], ecuacion: junto(['h = ', frac('24', '4√3'), ' = 2√3 ≈ 3,46']) }],
      respuesta: ['h = 2√3 ≈ 3,46'] },
    { nivel: 2, titulo: 'La torre entre dos puntos', figura: fig({ v: ['P', 'Q', 'T'], g: [30, 60], rot: { P: '30°', Q: '60°', t: '40 m' }, altura: { pie: 'H', texto: '?' }, col: { t: null, p: null, q: null } }),
      enunciado: jN('Dos personas, P y Q, están a 40 m una de otra, a lados opuestos de una torre. P ve la punta T con 30° de elevación; Q, con 60°. ¿Cuánto mide la torre?'),
      datos: [tanDato(30, 60)],
      solucion: [{ texto: ['La torre es la altura del triángulo PQT y cae entre P y Q. Desde cada persona, la distancia al pie es la altura entre la tangente.'], ecuacion: junto(['PH = h√3', SEP, 'HQ = ', frac('h√3', '3')]) },
        { texto: ['Los dos tramos suman 40 m. Con el mismo denominador, h√3 es 3h√3/3.'], ecuacion: junto(['h√3 + ', frac('h√3', '3'), ' = ', frac('4h√3', '3'), ' = 40']) },
        { texto: ['Se despeja h√3 y después h; para quitar la raíz de abajo se multiplica arriba y abajo por √3.'], ecuacion: junto(['h√3 = 30  ⇒  h = ', frac('30', '√3'), ' = ', frac('30√3', '3'), ' = 10√3 m ≈ 17,32 m']) }],
      respuesta: ['10√3 m ≈ 17,32 m'] },
    { nivel: 2, titulo: 'La altura cae afuera', figura: figB(135, 30, { B: '135°', C: '30°', a: '6√3 − 6' }, { altura: { pie: 'H', texto: '?' }, extra: { angulos: [] } }),
      enunciado: 'En el triángulo ABC, B = 135°, C = 30° y BC = 6√3 − 6. ¿Cuánto mide la altura desde A?',
      datos: [tanDato(45, 30), 'El ángulo de afuera en B mide 180° − 135° = 45°.'],
      solucion: [{ texto: ['B es obtuso: la altura desde A cae fuera, del lado de B. Con el ángulo de afuera, 45°, HB = h; desde C, HC = h√3.'], ecuacion: junto(['HC − HB = h√3 − h = BC']) },
        { texto: ['Se despeja h.'], ecuacion: junto(['h(√3 − 1) = 6(√3 − 1)  ⇒  h = 6']) }],
      respuesta: ['h = 6'] },
    { nivel: 2, titulo: 'El lado frente a 105°', figura: figB(45, 30, { B: '45°', C: '30°', c: '6√2', a: '?' }),
      enunciado: 'En el triángulo ABC, B = 45°, C = 30° y AB = 6√2. ¿Cuánto mide BC?',
      datos: [senos(45), tanDato(45, 30)],
      solucion: [{ texto: ['A = 105° no es notable: la ley de senos daría sen 105°. Mejor la altura desde A, que deja dos triángulos notables.'], ecuacion: junto(['h = 6√2 · sen 45° = 6']) },
        { texto: ['BH = 6 (con 45°) y HC = 6√3 (con 30°).'], ecuacion: junto(['BC = 6 + 6√3 ≈ 16,39']) }],
      respuesta: ['BC = 6 + 6√3 ≈ 16,39'] },
    { nivel: 3, titulo: '¿Qué se calcula primero?',
      enunciado: 'En un triángulo se conocen los lados a y b y el ángulo C entre ellos. ¿Qué se puede calcular primero y con qué?',
      alternativas: ALT4.cual,
      datos: [D_SENOS, D_COSENOS],
      solucion: [{ texto: ['C está entre a y b: no hay pareja completa. Con dos lados y el ángulo comprendido, la ley de cosenos da el lado de enfrente, c.'], ecuacion: junto(['c² = a² + b² − 2ab cos C']) },
        { texto: ['El ángulo A con la ley de senos y el lado c con la ley de senos piden una pareja que aún no hay; Pitágoras pide 90°; y «Nada: faltan datos» no va, porque dos lados y su ángulo deciden el triángulo.'] }],
      respuesta: [letra(ALT4.cual, 'El lado c, con la ley de cosenos'), ', el lado c, con la ley de cosenos'] },
    { nivel: 3, titulo: 'La pareja estaba ahí', figura: figB(45, 30, { B: '45°', C: '30°', b: '8', c: '?' }),
      enunciado: 'En el triángulo ABC, B = 45°, C = 30° y AC = 8. ¿Cuánto mide AB?',
      alternativas: ALT4.pareja,
      datos: [D_SENOS, senos(45, 30)],
      solucion: [{ texto: ['AC está frente a B: AC y B forman una pareja completa. AB está frente a C.'], ecuacion: junto(['AB = 8 · ', frac('1/2', '√2/2'), ' = 4√2 ≈ 5,66']) },
        { texto: ['8√2 invierte los senos; 4 multiplica por sen 30° sin dividir; 4√3 = 8 · sen 60° usa un ángulo que el triángulo no tiene; 8 supone el triángulo isósceles.'] }],
      respuesta: [letra(ALT4.pareja, '4√2'), ', AB = 4√2'] },
    { nivel: 3, titulo: 'La altura entre 37° y 45°', figura: figB(37, 45, { B: '37°', C: '45°', a: '42' }, { altura: { pie: 'H', texto: '?' } }),
      enunciado: 'En el triángulo ABC, B = 37°, C = 45° y BC = 42. ¿Cuánto mide la altura desde A?',
      alternativas: ALT4.altura,
      datos: [tanDato(37, 45)],
      solucion: [{ texto: ['BH = h/tan 37° = 4h/3 y HC = h/tan 45° = h.'], ecuacion: junto([frac('4h', '3'), ' + h = ', frac('7h', '3'), ' = 42  ⇒  h = 18']) },
        { texto: ['21 supone que la altura cae en el medio; 25,2 = 42 · sen 37° toma BC como hipotenusa; 31,5 = 42 · tan 37° y 42 = 42 · tan 45° toman toda la base como cateto.'] }],
      respuesta: [letra(ALT4.altura, '18'), ', h = 18'] },
    { nivel: 3, titulo: 'Dos notables desde A', figura: figB(60, 45, { B: '60°', C: '45°', c: '6', b: '?' }, { altura: { pie: 'H', texto: 'h' } }),
      enunciado: 'En el triángulo ABC, B = 60°, C = 45° y AB = 6. ¿Cuánto mide AC?',
      alternativas: ALT4.dosnotables,
      datos: [senos(60, 45)],
      solucion: [{ texto: ['La altura desde A deja un triángulo de 60° (con AB de hipotenusa) y uno de 45° (con AC de hipotenusa).'], ecuacion: junto(['h = 6 · sen 60° = 3√3']) },
        { texto: ['En el de 45°, AC es la hipotenusa.'], ecuacion: junto(['AC = ', frac('3√3', 'sen 45°'), ' = 3√3 · ', frac('2', '√2'), ' = 3√3 · √2 = 3√6 ≈ 7,35']) },
        { texto: ['3√2 = 6 · sen 45° usa el otro ángulo; 6√2 = 6/sen 45° también; 3√3 es la altura; 6 supone el triángulo isósceles.'] }],
      respuesta: [letra(ALT4.dosnotables, '3√6'), ', AC = 3√6'] },
    { nivel: 3, titulo: 'Una lámina de tres lados',
      enunciado: jN('Una lámina triangular tiene lados de 3 cm, 7 cm y 8 cm. ¿Cuánto mide el ángulo frente al lado de 7 cm?'),
      alternativas: ALT4.lamina,
      datos: [D_COSENOS, cosenos(60, 120)],
      solucion: [{ texto: ['Tres lados y ningún ángulo: ley de cosenos. Sea θ el ángulo frente al lado de 7 cm: 49 = 9 + 64 − 2 · 3 · 8 · cos θ.'], ecuacion: junto(['cos θ = ', frac('9 + 64 − 49', '2 · 3 · 8'), ' = ', frac('24', '48'), ' = ', frac('1', '2')]) },
        { texto: ['θ = 60°. 120° cambia el signo; 90° supone Pitágoras; 30° y 45° tienen otro coseno.'], ecuacion: junto(['θ = 60°']) }],
      respuesta: [letra(ALT4.lamina, '60°'), ', 60°'] },
  ];
  // «Así se resuelve» de la idea 4: el ancho de un río visto desde dos puntos de la orilla (45° y 53°).
  function resuelve4(sem) {
    const d = [21, 28, 35, 42][sem % 4], h = 4 * d / 7;
    const dib = todo => fig({ v: ['P', 'Q', 'T'], g: [45, 53], rot: { P: '45°', Q: '53°', t: `${d} m` }, altura: { pie: 'H', texto: todo ? `${f(h)} m` : '?' }, col: { t: null, p: null, q: null } });
    return {
      enunciado: jN(`Dos puntos P y Q de una orilla recta están a ${d} m uno de otro. En la otra orilla hay un árbol T. El ángulo TPQ mide 45° y el ángulo TQP, 53°. ¿Cuánto mide el ancho del río?`),
      datos: [tanDato(45, 53)],
      dibujo: dib(false),
      pasos: [
        { tipo: 'pide', texto: ['Piden el ancho del río: la distancia de T a la orilla PQ, la altura h del triángulo PQT.'] },
        { tipo: 'datos', texto: [`Se conoce PQ = ${d} m y los dos ángulos de sus extremos, 45° y 53°: los dos son notables. El tercero, en T, mide 82°: no lo es.`] },
        { tipo: 'regla', texto: ['Dos ángulos notables sobre un lado conocido: se baja la altura desde T. Cada tramo de la orilla es h entre la tangente de su ángulo.'], ecuacion: junto(['PH = ', frac('h', 'tan 45°'), SEP, 'HQ = ', frac('h', 'tan 53°')]) },
        { tipo: 'cuentas', texto: ['Los tramos suman PQ:'], ecuacion: junto(['h + ', frac('3h', '4'), ' = ', frac('7h', '4'), ` = ${d}  ⇒  h = `, neg(`${f(h)} m`)]), dibujo: dib(true) },
        { tipo: 'sentido', texto: [`Tiene sentido: el ancho, ${f(h)} m, es menor que los ${d} m entre P y Q, y el pie H queda más cerca de Q, el del ángulo mayor.`] },
      ],
      respuesta: [neg(`${f(h)} m`)],
    };
  }
  const queLey = {
    id: 'que-ley',
    titulo: '¿Senos, cosenos o una altura?',
    pregunta: '¿Cómo eliges la ley que usan los datos de una figura?',
    temas: ['Ley de senos', 'Ley de cosenos'],
    pieza: TRI,
    aprendizaje: 'Con un lado y su ángulo opuesto van los senos; sin esa pareja, los cosenos; con dos ángulos notables sobre un lado, una altura.',
    actividad: 'Elegir desde qué vértice baja una altura y mirar qué triángulos quedan.',
    lee: {
      tarjetas: [
        { titulo: 'Primero, mirar', texto: 'Antes de escribir una fórmula, mira qué datos marca la figura: qué lados, qué ángulos y cuáles están uno frente al otro.' },
        { titulo: 'Una línea que ayuda', texto: 'A veces conviene agregar un trazo auxiliar: una altura forma dos triángulos rectángulos, caiga dentro o fuera del triángulo. Si sus ángulos son notables (30°, 37°, 45°, 53° o 60°), todo sale con las razones que ya conoces.',
          pieza: TRI, dibujo: { datos: juegoAlt('C'), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a elegir desde qué vértice baja la altura. Mira los ángulos de los dos triángulos rectángulos que se forman; si la altura cae afuera, uno contiene al otro.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      pieza: TRI,
      consigna: ['Elige desde qué vértice baja la altura h. La lectura dice los ángulos de los dos triángulos rectángulos que forma.'],
      mision: {
        texto: 'Baja la altura que forma dos triángulos con ángulos notables (30°, 45° o 60°).',
        logrado: v => v.desde === 'A',
        bien: 'Desde A, el vértice del ángulo que no es notable: quedan dos triángulos notables.',
        pista: 'Prueba desde el vértice del ángulo mayor.',
      },
      voz: '¿Qué altura deja ángulos que ya conoces?',
      leyenda: [
        { s: AA, t: 'ángulo en el vértice A' },
        { s: BB, t: 'ángulo en el vértice B' },
        { s: CC, t: 'ángulo en el vértice C' },
        { s: aa, t: 'lado conocido, frente a A' },
        { s: 'h', t: 'la altura que bajas' },
      ],
      controles: [{ id: 'desde', etiqueta: 'Altura desde', opciones: [{ valor: 'A', texto: 'A' }, { valor: 'B', texto: 'B' }, { valor: 'C', texto: 'C' }], inicio: 'B' }],
      dibujo: v => ({ datos: juegoAlt(v.desde), estado: {} }),
      lectura: v => [`Partes: ${partesTxt(v.desde)}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En el triángulo ABC, B = 53°, C = 45° y BC = 14 cm. ¿Cuánto mide la altura que baja desde A?' + NO_ESC,
      datos: [tanDato(53, 45)],
      voz: '¿La altura cae en el medio de BC?',
      opciones: [
        { id: 'c', texto: '8 cm', correcta: true },
        { id: 'mitad', texto: '7 cm', error: 'ALT-MITAD', siFuera: 'La altura cae en el medio solo si B = C. Aquí cae más cerca de B, el del ángulo mayor.' },
        { id: 'hipotenusa', texto: '11,2 cm', error: 'ALT-HIPOTENUSA', siFuera: 'Eso es 14 · sen 53°: toma BC como hipotenusa, y BC no es lado de ningún triángulo rectángulo.' },
        { id: 'todo', texto: '14 cm', error: 'ALT-TODO', siFuera: 'Eso es 14 · tan 45°: toma toda la base como cateto del triángulo de 45°.' },
      ],
      dibujo: figB(60, 40, { B: '53°', C: '45°', a: '14 cm' }, { altura: { pie: 'H', texto: '?' } }),
      revelar: figB(53, 45, { B: '53°', C: '45°', a: '14 cm' }, { altura: { pie: 'H', texto: '8 cm' } }),
      coincide: 'Coincide: BH = 6 cm, HC = 8 cm y la altura mide 8 cm.',
      noCoincide: 'Revisemos con la altura: deja dos triángulos notables.',
    },
    mira: {
      haz: ['Baja la altura desde A', 'Mide los dos tramos', 'Despeja la altura', 'Elige qué ley usar'],
      pieza: TRI,
      datos: tri({ v: ['B', 'C', 'A'], g: [53, 45], rot: { B: '53°', C: '45°', a: '14 cm' }, altura: { pie: 'H', texto: 'h', paso: 1, cota: 58 },
        extra: { cotas: [{ de: 'B', a: 'H', texto: '3h/4', lado: 1, dist: 30, paso: 2 }, { de: 'H', a: 'C', texto: 'h', lado: 1, dist: 30, paso: 2 }] } }),
      voz: 'Primero se miran los datos; después se elige.',
      pasos: [
        { estado: { paso: 0 }, texto: ['Se conoce BC y los ángulos de sus dos extremos. Para la altura no hay pareja completa, y 53° y 45° son notables.'], ecuacion: junto([BB, ' = 53°', SEP, CC, ' = 45°', SEP, 'BC = 14 cm']) },
        { estado: { paso: 1 }, texto: ['Se baja la altura h desde A: cae dentro de BC y deja dos triángulos rectángulos.'], ecuacion: junto(['BH + HC = 14']) },
        { estado: { paso: 2 }, texto: ['Desde cada ángulo de la base, el tramo es h entre la tangente: BH es h entre 4/3 y HC es h entre 1.'], ecuacion: junto([frac('3h', '4'), ' + h = 14']) },
        { estado: { paso: 2 }, texto: ['Se despeja h.'], ecuacion: junto([frac('7h', '4'), ' = 14  ⇒  h = 8 cm']) },
        { estado: { paso: 2 }, texto: ['En general: pareja completa, senos; dos lados y su ángulo, o tres lados, cosenos; dos notables sobre un lado, una altura.'], ecuacion: junto(['BH = 6 cm', SEP, 'HC = 8 cm']) },
      ],
    },
    regla: {
      texto: 'Mira los datos antes de elegir. Si conoces un lado y su ángulo opuesto (una pareja completa), usa la ley de senos. Si no hay pareja (dos lados y el ángulo entre ellos, o tres lados), la ley de cosenos. Si hay dos ángulos notables sobre un lado conocido, baja la altura desde el tercer vértice.',
      ecuacion: ['pareja completa → senos', SEP, 'sin pareja → cosenos', SEP, 'dos notables → altura'],
      condicion: 'Se conocen tres datos del triángulo y al menos uno es un lado. Con dos ángulos, el tercero sale de 180° y completa una pareja.',
      voz: 'La figura te dice qué ley usar: mírala primero.',
    },
    resuelve: { pieza: TRI, generar: resuelve4 },
    ahoraTu: {
      pieza: TRI,
      voz: 'Antes de calcular, di qué datos hay y qué ley piden.',
      generar(sem) { return sinRepetir([casoQlCual, casoQlAltura, casoQlExamen][sem % 3], sem, queLey, c => (c.fig ? { datos: tri(Object.assign({}, c.fig, c.fig.v && c.fig.v[0] === 'B' && c.fig.rot.a !== '?' && !c.fig.rot.b ? { altura: { pie: 'H', texto: '?' } } : {})), estado: {} } : null)); },
    },
  };

  // ======================= Idea 5: proyecciones y tangentes =======================
  // Cambia: los ángulos A y B de la base c. · Permanece: c = 6. · Progresa: las sombras b cos A y a cos B, que juntas
  // forman c; con un ángulo obtuso, su sombra cae afuera y resta. · Se reserva: un caso con A obtuso (la predicción).
  // · Debe verse: que la suma con signo siempre da c.
  function juegoLP(v) {
    const B0 = 6, [x, y] = cima(v.A, v.B, B0), a = Math.hypot(B0 - x, y), b = Math.hypot(x, y);
    const d = tri({ g: [v.A, v.B], base: B0, rot: { A: `${v.A}°`, B: `${v.B}°`, c: 'c = 6' }, altura: { pie: 'H', texto: '', cota: 56 },
      extra: { cotas: [
        { de: x < 0 ? 'H' : 'A', a: x < 0 ? 'A' : 'H', texto: `${f(b * cos(v.A), 1)}`, color: 'i', lado: 1, dist: 30 },
        { de: x > B0 ? 'B' : 'H', a: x > B0 ? 'H' : 'B', texto: `${f(a * cos(v.B), 1)}`, color: 'o', lado: 1, dist: x < 0 || x > B0 ? 56 : 30 },
      ] } });
    return d;
  }
  const lpValores = v => { const [x, y] = cima(v.A, v.B, 6); return { a: Math.hypot(6 - x, y), b: Math.hypot(x, y) }; };
  const ALT5 = {
    cociente: ['2/3', '1', '3/2', '9/4', '4/9'],
    suma: ['20', '40', '10', '0', '3'],
    tan: ['74°', '82°', '37°', '53°', '45°'],
    obtuso: ['5√3 + 5', '5√3 − 5', '5√3', '5', '10'],
    forma: ['Equilátero', 'Rectángulo en A', 'Obtusángulo', 'Escaleno', 'Isósceles, con b = c'],
  };
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Dos sombras forman c', figura: fig({ g: [37, 16], base: 20, rot: { A: '37°', B: '16°', a: '15', b: '7', c: '?' }, altura: { pie: 'H', texto: '' } }),
      enunciado: 'En el triángulo ABC, a = 15, b = 7, A = 37° y B = 16°. ¿Cuánto mide el lado c?',
      datos: [LP_DATO, cosDatoT(37, 16)],
      solucion: [{ texto: ['La altura desde C parte c en dos sombras: la de ', aa, ' (', aa, ' cos ', BB, ') y la de ', bb, ' (', bb, ' cos ', AA, ').'],
        ecuacion: junto([cc, ' = 15 · ', frac('24', '25'), ' + 7 · ', frac('4', '5'), ' = 14,4 + 5,6 = ', neg('20')]) }],
      respuesta: [cc, ' = ', neg('20')] },
    { nivel: 1, titulo: 'Una sombra que resta', figura: fig({ g: [30, 120], base: 4, rot: { A: '30°', B: '120°', a: '4', b: '4√3', c: '?' }, altura: { pie: 'H', texto: '' } }),
      enunciado: 'En el triángulo ABC, a = 4, b = 4√3, A = 30° y B = 120°. ¿Cuánto mide el lado c?',
      datos: [LP_DATO, cosDatoT(30, 120)],
      solucion: [{ texto: ['B es obtuso: la altura desde C cae afuera, pasando B, y la sombra de ', aa, ' resta.'],
        ecuacion: junto([aa, ' cos ', BB, ' = 4 · (−', frac('1', '2'), ') = −2']) },
        { texto: ['La sombra de ', bb, ' suma:'], ecuacion: junto([bb, ' cos ', AA, ' = 4√3 · ', frac('√3', '2'), ' = 6']) },
        { texto: ['Se juntan las dos sombras:'], ecuacion: junto([cc, ' = −2 + 6 = ', neg('4')]) }],
      respuesta: [cc, ' = ', neg('4')] },
    { nivel: 1, titulo: 'Sin calcular ningún ángulo',
      enunciado: 'En el triángulo ABC, b = 9. ¿Cuánto vale a cos C + c cos A?',
      datos: [LP_DATO, 'Lo mismo vale para cada lado: b = a cos C + c cos A.'],
      solucion: [{ texto: ['Son las sombras de ', aa, ' y de ', cc, ' sobre el lado ', bb, ': juntas forman ', bb, '.'],
        ecuacion: junto(['a cos C + c cos A = ', bb, ' = ', neg('9')]) }],
      respuesta: [neg('9')] },
    { nivel: 1, titulo: 'Con un ángulo recto',
      enunciado: 'En el triángulo ABC, a = 5, b = 3 y C = 90°. ¿Cuánto vale tan ((A − B)/2)?',
      datos: [LT_DATO, 'Los ángulos de un triángulo suman 180°.', 'tan 45° = 1.'],
      solucion: [{ texto: ['Con C = 90°, A + B = 90°: su mitad, (A + B)/2, mide 45°, y su tangente vale 1.'],
        ecuacion: junto(['tan ((A − B)/2) = ', frac('5 − 3', '5 + 3'), ' · 1 = ', neg('1/4')]) }],
      respuesta: [neg('1/4')] },
    { nivel: 1, titulo: 'La tangente de la semidiferencia',
      enunciado: 'En el triángulo ABC, a = 7, b = 3 y C = 60°. ¿Cuánto vale tan ((A − B)/2)?',
      datos: [LT_DATO, 'Los ángulos de un triángulo suman 180°.', 'tan 60° = √3.'],
      solucion: [{ texto: ['A + B = 180° − 60° = 120°: su mitad, (A + B)/2, mide 60°. Se despeja la tangente de (A − B)/2.'],
        ecuacion: junto(['tan ((A − B)/2) = ', frac('7 − 3', '7 + 3'), ' · √3 = ', neg('2√3/5'), ' ≈ 0,69']) }],
      respuesta: [neg('2√3/5'), ' ≈ 0,69'] },
    { nivel: 2, titulo: 'Otra semidiferencia',
      enunciado: 'En el triángulo ABC, a = 5, b = 3 y C = 120°. ¿Cuánto vale tan ((A − B)/2)?',
      datos: [LT_DATO, 'Los ángulos de un triángulo suman 180°.', 'tan 30° = √3/3.'],
      solucion: [{ texto: ['A + B = 180° − 120° = 60°: su mitad, (A + B)/2, mide 30°.'],
        ecuacion: junto(['tan ((A − B)/2) = ', frac('2', '8'), ' · ', frac('√3', '3'), ' = ', neg('√3/12'), ' ≈ 0,14']) }],
      respuesta: [neg('√3/12'), ' ≈ 0,14'] },
    { nivel: 2, titulo: 'Los dos ángulos con tangentes', figura: fig({ g: [DIB(90), DIB(30)], base: 2 * Math.sqrt(3), rot: { C: '60°', a: '2b', b: 'b', A: '?', B: '?' } }),
      enunciado: 'En el triángulo ABC, a = 2b y C = 60°. ¿Cuánto miden A y B?' + NO_ESC,
      datos: [LT_DATO, 'tan 60° = √3 y tan 30° = √3/3.'],
      solucion: [{ texto: ['Con a = 2b, (a − b)/(a + b) = b/3b = 1/3. La semisuma es (180° − 60°)/2 = 60°.'], ecuacion: junto(['tan ((A − B)/2) = ', frac('1', '3'), ' · √3 = ', frac('√3', '3')]) },
        { texto: ['Esa tangente es la de 30°: A − B = 60° y A + B = 120°.'], ecuacion: junto([AA, ' = ', dH('90°'), SEP, BB, ' = ', dH('30°')]) }],
      respuesta: [AA, ' = ', dH('90°'), ' y ', BB, ' = ', dH('30°')] },
    { nivel: 2, titulo: 'Con cosenos dados',
      enunciado: 'En el triángulo ABC, a = 10, b = 17, cos A = 15/17 y cos B = 3/5. ¿Cuánto mide el lado c?',
      datos: [LP_DATO],
      solucion: [{ texto: ['No hace falta conocer los ángulos: la ley de proyecciones solo pide sus cosenos.'],
        ecuacion: junto([cc, ' = 10 · ', frac('3', '5'), ' + 17 · ', frac('15', '17'), ' = 6 + 15 = ', neg('21')]) }],
      respuesta: [cc, ' = ', neg('21')] },
    { nivel: 2, titulo: 'La proyección al revés', figura: fig({ g: [DIB(acos(1 / 7)), DIB(60)], base: 5, rot: { a: '8', b: '7', c: '5', B: '60°', A: '?' } }),
      enunciado: 'En el triángulo ABC, a = 8, b = 7, c = 5 y B = 60°. ¿Cuánto vale cos A?' + NO_ESC,
      datos: [LP_DATO, cosDatoT(60)],
      solucion: [{ texto: ['Se usa la ley de proyecciones para c y se despeja cos A.'], ecuacion: junto(['5 = 8 · ', frac('1', '2'), ' + 7 cos ', AA]) },
        { texto: ['Queda 7 cos A = 1.'], ecuacion: junto(['cos ', AA, ' = ', neg('1/7')]) }],
      respuesta: ['cos ', AA, ' = ', neg('1/7')] },
    { nivel: 2, titulo: 'Tangente con 74°',
      enunciado: 'En el triángulo ABC, a = 9, b = 5 y C = 74°. ¿Cuánto vale tan ((A − B)/2)?',
      datos: [LT_DATO, '(A + B)/2 = 90° − C/2 = 53°; tan 53° = 4/3 (convención del examen).'],
      solucion: [{ texto: ['Con C = 74°, la semisuma de A y B es 53°.'],
        ecuacion: junto(['tan ((A − B)/2) = ', frac('4', '14'), ' · ', frac('4', '3'), ' = ', neg('8/21')]) }],
      respuesta: [neg('8/21')] },
    { nivel: 3, titulo: 'Un cociente de sombras',
      enunciado: 'En el triángulo ABC, b = 6 y c = 9. ¿Cuánto vale M = (a cos B + b cos A)/(a cos C + c cos A)?',
      alternativas: ALT5.cociente,
      datos: [LP_DATO, 'Lo mismo vale para cada lado: b = a cos C + c cos A.'],
      solucion: [{ texto: ['Arriba están las sombras sobre c; abajo, las sombras sobre b.'], ecuacion: junto(['M = ', frac('c', 'b'), ' = ', frac('9', '6'), ' = 3/2']) },
        { texto: ['2/3 invierte la fracción; 1 supone que arriba y abajo son iguales; 9/4 y 4/9 elevan al cuadrado.'] }],
      respuesta: [letra(ALT5.cociente, '3/2'), ', M = 3/2'] },
    { nivel: 3, titulo: 'Seis sombras',
      enunciado: 'En el triángulo ABC, a = 5, b = 7 y c = 8. ¿Cuánto vale E = a(cos B + cos C) + b(cos A + cos C) + c(cos A + cos B)?',
      alternativas: ALT5.suma,
      datos: [LP_DATO, 'Lo mismo vale para cada lado: a = b cos C + c cos B y b = a cos C + c cos A.'],
      solucion: [{ texto: ['Se agrupa de a dos: a cos B + b cos A = c, a cos C + c cos A = b y b cos C + c cos B = a.'], ecuacion: junto(['E = a + b + c = 20']) },
        { texto: ['40 cuenta cada lado dos veces; 10 es el semiperímetro; 0 olvida que las sombras suman; 3 supone que cada paréntesis vale 1.'] }],
      respuesta: [letra(ALT5.suma, '20'), ', E = 20'] },
    { nivel: 3, titulo: 'Un ángulo con tangentes',
      enunciado: 'En el triángulo ABC, a = 7, b = 1 y C = 90°. Con la ley de tangentes, ¿cuánto mide A?',
      alternativas: ALT5.tan,
      datos: [LT_DATO, 'tan 37° = 3/4 (convención del examen).'],
      solucion: [{ texto: ['Con C = 90°, (A + B)/2 = 45° y su tangente vale 1.'], ecuacion: junto(['tan ((A − B)/2) = ', frac('6', '8'), ' = ', frac('3', '4'), '  ⇒  (A − B)/2 = 37°']) },
        { texto: ['A − B = 74° y A + B = 90°: A = 82°.'], ecuacion: junto([AA, ' = 82°']) },
        { texto: ['74° es A − B; 37° es la semidiferencia; 53° es su complemento; 45° es la semisuma.'] }],
      respuesta: [letra(ALT5.tan, '82°'), ', ', AA, ' = 82°'] },
    { nivel: 3, titulo: 'Con 135°', figura: fig({ g: [135, 30], base: 5 * Math.sqrt(3) - 5, rot: { A: '135°', B: '30°', a: '10', b: '5√2', c: '?' }, altura: { pie: 'H', texto: '' } }),
      enunciado: 'En el triángulo ABC, a = 10, b = 5√2, A = 135° y B = 30°. ¿Cuánto mide el lado c?',
      alternativas: ALT5.obtuso,
      datos: [LP_DATO, cosDatoT(135, 30)],
      solucion: [{ texto: ['A es obtuso: la sombra de b cae afuera y resta.'], ecuacion: junto([cc, ' = 10 · ', frac('√3', '2'), ' + 5√2 · (−', frac('√2', '2'), ') = 5√3 − 5 ≈ 3,66']) },
        { texto: ['5√3 + 5 suma las dos sombras; 5√3 es solo la sombra de a; 5 es solo la de b; 10 es el lado a.'] }],
      respuesta: [letra(ALT5.obtuso, '5√3 − 5'), ', ', cc, ' = 5√3 − 5'] },
    { nivel: 3, titulo: '¿Qué triángulo es?',
      enunciado: 'En el triángulo ABC se cumple b cos C = c cos B. ¿Qué tipo de triángulo es?',
      alternativas: ALT5.forma,
      datos: [LP_DATO, 'Lo mismo vale sobre el lado a: a = b cos C + c cos B.'],
      solucion: [{ texto: ['Sobre el lado a caen dos sombras, b cos C y c cos B, y suman a. Si son iguales, cada una mide a/2: la altura desde A cae en el punto medio de BC.'], ecuacion: junto(['b cos C = c cos B = ', frac('a', '2')]) },
        { texto: ['Los dos triángulos rectángulos que deja esa altura tienen los mismos catetos: sus hipotenusas, AC y AB, son iguales.'], ecuacion: junto(['b = c']) },
        { texto: ['Equilátero pide además a = b; rectángulo en A, obtusángulo o escaleno no salen de la igualdad.'] }],
      respuesta: [letra(ALT5.forma, 'Isósceles, con b = c'), ', isósceles, con b = c'] },
  ];
  // «Así se resuelve» de la idea 5: el ancho de un terreno a partir de dos cercos (proyecciones).
  const RES5 = [{ A: 53, B: 74, k: 25 }, { A: 74, B: 53, k: 25 }, { A: 16, B: 37, k: 50 }, { A: 143, B: 16, k: 50 }];
  function resuelve5(sem) {
    const R = RES5[sem % RES5.length], m = [1, 2][Math.floor(sem / RES5.length) % 2];
    const a = m * R.k * sv(R.A), b = m * R.k * sv(R.B), cA = cv_(R.A), cB = cv_(R.B), c = a * cB + b * cA;
    const dib = todo => fig({ v: ['P', 'Q', 'R'], g: [R.A, R.B], base: 6, rot: { P: `${R.A}°`, Q: `${R.B}°`, p: `${fx(a)} m`, q: `${fx(b)} m`, r: todo ? `${fx(c)} m` : '?' }, col: { p: 'o', q: 'i', r: null }, altura: { pie: 'H', texto: '' } });
    return {
      enunciado: jN(`Un terreno triangular PQR tiene dos cercos: QR = ${fx(a)} m y PR = ${fx(b)} m. En la esquina P el ángulo mide ${R.A}° y en Q, ${R.B}°. ¿Cuánto mide el lado PQ?`),
      datos: [['Ley de proyecciones: PQ = QR cos Q + PR cos P.'], cosDatoT(R.A, R.B)],
      dibujo: dib(false),
      pasos: [
        { tipo: 'pide', texto: ['Piden PQ, el lado que reciben las dos sombras.'] },
        { tipo: 'datos', texto: [`Se conocen los otros dos lados y los ángulos en los extremos de PQ: P = ${R.A}° y Q = ${R.B}°.`] },
        { tipo: 'regla', texto: ['Dos lados y los ángulos sobre el tercero: ley de proyecciones. Cada lado aporta su sombra sobre PQ.'], ecuacion: junto(['PQ = QR cos Q + PR cos P']) },
        { tipo: 'cuentas', texto: ['Se reemplaza:'], ecuacion: junto([`PQ = ${fx(a)} · (${COS_T[R.B]}) + ${fx(b)} · (${COS_T[R.A]}) = `, neg(`${fx(c)} m`)]), dibujo: dib(true) },
        { tipo: 'sentido', texto: [cA < 0 ? `Tiene sentido: P es obtuso, su sombra resta, y PQ (${fx(c)} m) queda menor que QR.` : `Tiene sentido: PQ (${fx(c)} m) es menor que QR + PR = ${fx(a + b)} m.`] },
      ],
      respuesta: [neg(`${fx(c)} m`)],
    };
  }
  const proyecciones = {
    id: 'proyecciones-tangentes',
    titulo: 'Sombras y tangentes',
    pregunta: '¿Cómo arman los otros dos lados al lado c?',
    temas: ['Leyes de proyecciones y de tangentes'],
    pieza: TRI,
    aprendizaje: 'Cada lado proyecta su sombra sobre el tercero: c = a cos B + b cos A. La ley de tangentes relaciona a − b con A − B.',
    actividad: 'Mover los ángulos de la base y ver cómo las dos sombras forman c.',
    lee: {
      tarjetas: [
        { titulo: 'La sombra de un lado', texto: 'Si el sol cae de frente sobre la base, cada lado inclinado deja una sombra en ella. Esa sombra es la proyección del lado: el lado por el coseno de su ángulo con la base.' },
        { titulo: 'Dos sombras, un lado', texto: ['La altura desde C parte la base ', cc, ' en dos tramos: la sombra de ', aa, ' y la de ', bb, '. Juntas forman ', cc, '.'],
          pieza: TRI, dibujo: { datos: juegoLP({ A: 50, B: 60 }), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a mover los ángulos de la base. Mira qué pasa con la sombra de a cuando el ángulo B pasa de 90°.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      pieza: TRI,
      consigna: ['La base ', cc, ' mide 6. Mueve los ángulos ', AA, ' y ', BB, ' y mira las sombras de ', aa, ' y de ', bb, ' sobre la base.'],
      mision: {
        texto: 'Abre el ángulo B hasta que la sombra de a caiga fuera de la base.',
        logrado: v => v.B > 90,
        bien: 'Con B obtuso, cos B es negativo: la sombra de a resta.',
        pista: 'Lleva B más allá de 90°.',
      },
      voz: '¿Qué pasa con la sombra si el ángulo pasa de 90°?',
      leyenda: [
        { s: AA, t: 'ángulo en A, sobre la base' },
        { s: BB, t: 'ángulo en B, sobre la base' },
        { s: aa, t: 'lado; su sombra es a cos B' },
        { s: bb, t: 'lado; su sombra es b cos A' },
        { s: cc, t: 'la base, de 6' },
      ],
      controles: [
        { id: 'A', etiqueta: 'A', color: 'c-h', min: 25, max: 50, paso: 5, inicio: 40, unidad: '°', decimales: 0 },
        { id: 'B', etiqueta: 'B', color: 'c-h', min: 35, max: 115, paso: 5, inicio: 60, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: juegoLP(v), estado: {} }),
      lectura: v => { const { a, b } = lpValores(v); return [bb, ` cos A ≈ ${f(b * cos(v.A), 1)} · `, aa, ` cos B ≈ ${f(a * cos(v.B), 1)} · suma = 6`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otro triángulo, a = 20, b = 15, A = 127° y B = 37°. ¿Cuánto mide el lado c?' + NO_ESC,
      datos: [cosDatoT(127, 37)],
      voz: 'Con A obtuso, ¿las dos sombras suman?',
      opciones: [
        { id: 'c', texto: '7', correcta: true },
        { id: 'signo', texto: '25', error: 'LP-SIGNO', siFuera: 'Eso suma 16 + 9. Con A obtuso, la sombra de b cae afuera y resta.' },
        { id: 'una', texto: '16', error: 'LP-UNA', siFuera: 'Eso es solo a cos B, la sombra de a. Falta la de b, que aquí resta.' },
        { id: 'otra', texto: '9', error: 'LP-OTRA', siFuera: 'Eso es solo la sombra de b. Falta la de a.' },
      ],
      dibujo: fig({ g: [115, 49], base: 7, rot: { A: '127°', B: '37°', a: '20', b: '15', c: '?' } }),
      revelar: fig({ g: [127, 37], base: 7, rot: { A: '127°', B: '37°', a: '20', b: '15', c: '7' }, altura: { pie: 'H', texto: '' } }),
      coincide: 'Coincide: 20 · 4/5 − 15 · 3/5 = 16 − 9 = 7.',
      noCoincide: 'Revisemos las sombras: la de b cae afuera.',
    },
    mira: {
      haz: ['Baja la altura desde C', 'Mide la sombra de b', 'Mide la sombra de a', 'Resta las dos sombras'],
      pieza: TRI,
      datos: tri({ g: [127, 37], base: 7, rot: { A: '127°', B: '37°', a: '20', b: '15' }, altura: { pie: 'H', texto: 'h', paso: 1 },
        extra: { angulos: [{ en: 'A', de: 'H', a: 'C', texto: '53°', color: 'h', paso: 2 }], cotas: [
          { de: 'H', a: 'A', texto: '9', color: 'i', lado: 1, dist: 30, paso: 2 },
          { de: 'H', a: 'B', texto: '16', color: 'o', lado: 1, dist: 58, paso: 3 },
          { de: 'A', a: 'B', texto: 'c = 7', lado: 1, dist: 30, paso: 4 }] } }),
      voz: 'La sombra de b cae afuera: resta.',
      pasos: [
        { estado: { paso: 0 }, texto: ['Se conocen ', aa, ', ', bb, ' y los ángulos en los extremos de ', cc, '. ', AA, ' es obtuso.'], ecuacion: junto([AA, ' = 127°', SEP, BB, ' = 37°']) },
        { estado: { paso: 1 }, texto: ['Desde C se baja la altura: cae fuera de la base, pasando A.'], ecuacion: junto(['H queda a la izquierda de A']) },
        { estado: { paso: 2 }, texto: ['La sombra de ', bb, ' es HA. El ángulo de afuera en A mide 53°.'], ecuacion: junto(['HA = 15 · cos 53° = 9']) },
        { estado: { paso: 3 }, texto: ['La sombra de ', aa, ' es HB, desde el pie de la altura hasta B.'], ecuacion: junto(['HB = 20 · cos 37° = 16']) },
        { estado: { paso: 4 }, texto: ['El lado ', cc, ' es HB menos HA. En la fórmula, ese menos lo pone cos 127°, que es negativo.'], ecuacion: junto([cc, ' = 20 · ', frac('4', '5'), ' + 15 · (−', frac('3', '5'), ') = 16 − 9 = 7']) },
      ],
    },
    regla: {
      texto: 'Ley de proyecciones: cada lado es la suma de las sombras de los otros dos sobre él; con un ángulo obtuso, esa sombra resta. Ley de tangentes: con dos lados y su ángulo, da la diferencia de los otros dos ángulos: (a − b)/(a + b) es igual a tan ((A − B)/2) entre tan ((A + B)/2).',
      ecuacion: [cc, ' = ', aa, ' cos ', BB, ' + ', bb, ' cos ', AA, SEP, LT],
      condicion: 'A y B son los ángulos en los extremos de c; lo mismo vale para a y b. En tangentes, (A + B)/2 = 90° − C/2.',
      voz: 'Dos sombras forman un lado.',
    },
    resuelve: { pieza: TRI, generar: resuelve5 },
    ahoraTu: {
      pieza: TRI,
      voz: 'Antes de sumar sombras, mira si algún ángulo es obtuso.',
      generar(sem) { return sinRepetir([casoPtProy, casoPtTan, casoPtForma][sem % 3], sem, proyecciones, c => (c.fig ? { datos: tri(Object.assign({}, c.fig, { altura: { pie: 'H', texto: '' } })), estado: {} } : null)); },
    },
  };

  // ======================= Idea 6: rumbos =======================
  // Cambia: el rumbo del segundo bote (θ y hacia dónde se abre). · Permanece: el puerto, la línea norte-sur y el
  // primer bote con rumbo N 40° E. · Progresa: el ángulo entre las dos rutas, que se arma con la línea norte-sur.
  // · Se reserva: un rumbo al norte y otro al sur (la predicción). · Debe verse: que los rumbos nunca se miden
  // desde el este.
  // La figura de rumbos: líneas norte-sur y este-oeste por el puerto P, cada ruta con su arco desde el norte o el sur.
  // o.largos: el largo de cada ruta; o.rot: rótulo de cada ruta; o.arcos: rótulo de cada arco (null lo oculta);
  // o.entre: rótulo del ángulo entre las dos primeras rutas; o.une: rótulo del tramo entre los extremos; o.desde: pasos.
  const COL_RUTA = ['i', 'o'];
  function rumbosFig(rs, o = {}) {
    const L = o.largos || rs.map(() => 1), M = Math.max(...L), ds = o.desde || {};
    const pts = rs.map((r, k) => Pp(L[k], estandar(...r)));
    const w = 1.3 * M;
    const d = {
      ejes: false, ventana: { x: [-w, w], y: [-w, w] },
      segmentos: [
        { de: [0, -1.15 * M], a: [0, 1.15 * M], discontinua: true },
        { de: [-1.15 * M, 0], a: [1.15 * M, 0], discontinua: true },
        ...rs.map((r, k) => ({ de: [0, 0], a: pts[k], color: COL_RUTA[k], punta: true, rotulo: o.rot ? o.rot[k] : '', desde: ds['r' + k] || 0 })),
      ],
      arcos: rs.map((r, k) => ({ cx: 0, cy: 0, de: r[0] === 'N' ? 90 : -90, a: estandar(...r), r: o.nombres ? Math.min((0.36 + 0.14 * k) * M, 0.45 * L[k]) : (0.5 + 0.25 * k) * M, color: 'h', espiral: 0,
        rotulo: o.arcos && o.arcos[k] !== undefined ? (o.arcos[k] === null ? '' : o.arcos[k]) : `${fx(r[1])}°`, desde: ds['a' + k] || 0 })),
      rotulos: [{ x: 0, y: 1.22 * M, texto: 'N' }, { x: 0, y: -1.28 * M, texto: 'S' }, { x: 1.22 * M, y: -0.03 * M, texto: 'E', ancla: 'start' },
        { x: -1.22 * M, y: -0.03 * M, texto: 'O', ancla: 'end' }, { x: -0.06 * M, y: -0.1 * M, texto: o.origen || 'P', ancla: 'end' }],
      puntos: [],
      alt: `Rutas desde el punto ${o.origen || 'P'} con rumbo ${rs.map(r => rumboTxt(...r)).join(' y ')}`,
    };
    if (o.entre !== undefined && rs.length > 1) d.arcos.push(Object.assign(angulo([0, 0], pts[0], pts[1], (o.rot && !o.arcos ? 0.15 : 0.26) * M, 'h', o.entre), { desde: ds.entre || 0 }));
    // El rótulo del tramo que une los extremos va del lado de afuera (lejos del origen), para que no caiga sobre un eje.
    if (o.une !== undefined && rs.length > 1) {
      const m = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], lm = Math.hypot(m[0], m[1]) || 1;
      d.segmentos.push({ de: pts[0], a: pts[1], discontinua: true, desde: ds.une || 0 });
      // Perpendicular al tramo, hacia afuera; si cae sobre el eje este-oeste, sube un poco.
      const t = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], lt = Math.hypot(t[0], t[1]) || 1, sg = ((-t[1] * m[0] + t[0] * m[1]) >= 0 ? 1 : -1) * (!o.nombres && lm > 0.6 * M ? -1 : 1), // en los ejemplos, con el tramo lejos del origen, hacia adentro: afuera están los arcos
         nn = [-t[1] / lt * sg, t[0] / lt * sg];
      let qy = m[1] + 0.15 * M * nn[1] - 0.04 * M; if (Math.abs(qy + 0.04 * M) < 0.13 * M) qy = (m[1] <= 0 ? -0.2 : 0.14) * M;
      d.rotulos.push({ x: m[0] + 0.15 * M * nn[0], y: qy, texto: o.une, ancla: nn[0] > 0.3 ? 'start' : nn[0] < -0.3 ? 'end' : 'middle', desde: ds.une || 0 });
    }
    // El nombre de cada extremo va más allá de la punta, siguiendo la ruta: encima tapaba los arcos.
    if (o.nombres) rs.forEach((r, k) => {
      const u = [pts[k][0] / L[k], pts[k][1] / L[k]], q = [pts[k][0] + 0.13 * M * u[0], pts[k][1] + 0.13 * M * u[1] - 0.04 * M];
      d.puntos.push({ x: pts[k][0], y: pts[k][1], desde: ds['r' + k] || 0 });
      // Un rótulo largo no cabe a un lado de la punta: va centrado, encima o debajo de ella.
      const largo = o.nombres[k].length > 10;
      d.rotulos.push({ x: largo ? pts[k][0] : q[0], y: largo ? pts[k][1] + (u[1] >= 0 ? 0.14 : -0.24) * M : q[1], texto: o.nombres[k], ancla: largo ? 'middle' : u[0] > 0.25 ? 'start' : u[0] < -0.25 ? 'end' : 'middle', desde: ds['r' + k] || 0 });
    });
    return d;
  }
  const figR = (rs, o) => ({ pieza: PL, datos: rumbosFig(rs, o), estado: {} });
  const R1 = ['N', 40, 'E'];
  const juegoR = v => rumbosFig([R1, [v.q[0], v.t, v.q[1]]], { entre: `${fx(entre(R1, [v.q[0], v.t, v.q[1]]))}°` });
  const ALT6 = {
    angulo: ['30°', '60°', '120°', '150°', '105°'],
    costa: ['5√3 − 5', '5', '10√3 − 10', '5√3 + 5', '10'],
    giro: ['S 60° E', 'N 60° E', 'S 30° E', 'N 120° E', 'S 60° O'],
    distancia: ['√129 km', '√89 km', '13 km', '3 km', '7 km'],
    regreso: ['S 25° E', 'N 25° E', 'S 25° O', 'N 65° O', 'N 25° O'],
  };
  const R_DATO = 'El rumbo N θ E se mide desde el norte, girando θ hacia el este.';
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Del este al rumbo', figura: figR([['N', 35, 'E']], { arcos: [null], nombres: ['55° sobre el este'] }),
      enunciado: 'Un barco avanza en una dirección que forma 55° con el este, hacia el norte. ¿Cuál es su rumbo?',
      datos: [R_DATO],
      solucion: [{ texto: ['El rumbo se mide desde el norte. Del norte al este hay 90°: al norte le faltan 90° − 55°.'], ecuacion: junto(['90° − 55° = 35°  ⇒  rumbo ', dH('N 35° E')]) }],
      respuesta: [dH('N 35° E')] },
    { nivel: 1, titulo: 'Dos rumbos al noreste', figura: figR([['N', 20, 'E'], ['N', 60, 'E']], { entre: '?' }),
      enunciado: 'Desde un puerto salen dos botes: uno con rumbo N 20° E y otro con rumbo N 60° E. ¿Qué ángulo forman sus rutas?',
      datos: [R_DATO],
      solucion: [{ texto: ['Los dos nacen en el norte y giran hacia el este: el ángulo entre ellos es la resta.'], ecuacion: junto(['60° − 20° = ', dH('40°')]) }],
      respuesta: [dH('40°')] },
    { nivel: 1, titulo: 'A cada lado del norte', figura: figR([['N', 25, 'E'], ['N', 35, 'O']], { entre: '?' }),
      enunciado: 'Desde un puerto salen dos botes: uno con rumbo N 25° E y otro con rumbo N 35° O. ¿Qué ángulo forman sus rutas?',
      datos: [R_DATO],
      solucion: [{ texto: ['Los dos nacen en el norte, pero uno gira al este y el otro al oeste: el norte queda en medio y los ángulos se suman.'], ecuacion: junto(['25° + 35° = ', dH('60°')]) }],
      respuesta: [dH('60°')] },
    { nivel: 1, titulo: 'Uno al norte, otro al sur', figura: figR([['N', 50, 'E'], ['S', 30, 'E']], { entre: '?' }),
      enunciado: 'Desde un puerto salen dos botes: uno con rumbo N 50° E y otro con rumbo S 30° E. ¿Qué ángulo forman sus rutas?',
      datos: [R_DATO, 'Del norte al sur hay 180°.'],
      solucion: [{ texto: ['Los dos se miden desde el norte: S 30° E queda a 180° − 30° = 150°. Van hacia el mismo lado, el este: se restan.'], ecuacion: junto(['150° − 50° = ', dH('100°')]) }],
      respuesta: [dH('100°')] },
    { nivel: 1, titulo: 'El rumbo de regreso', figura: figR([['N', 40, 'E']], { nombres: ['B'], origen: 'A' }),
      enunciado: 'Desde A, el punto B se ve con rumbo N 40° E. ¿Con qué rumbo se ve A desde B?',
      datos: [R_DATO, 'Las líneas norte-sur de A y de B son paralelas.'],
      solucion: [{ texto: ['Al volver, la dirección se invierte: el norte pasa a sur y el este a oeste. El ángulo de 40° se conserva: es alterno entre las dos líneas norte-sur.'], ecuacion: junto(['rumbo de regreso: ', dH('S 40° O')]) }],
      respuesta: [dH('S 40° O')] },
    { nivel: 2, titulo: 'La distancia entre lanchas', figura: figR([['N', 25, 'E'], ['S', 35, 'E']], { largos: [3, 5], rot: ['3 km', '5 km'], entre: '', une: '?' }),
      enunciado: 'Desde un puerto, una lancha recorre 3 km con rumbo N 25° E y otra, 5 km con rumbo S 35° E. ¿Qué distancia las separa?',
      datos: [R_DATO, LC_DATO, cosenos(120)],
      solucion: [{ texto: ['Primero el ángulo entre las rutas. Desde el norte, S 35° E queda a 180° − 35° = 145°. Las dos van hacia el este: se restan.'], ecuacion: junto(['145° − 25° = 120°']) },
        { texto: ['Después, ley de cosenos con 3, 5 y 120°.'], ecuacion: junto(['d² = 9 + 25 − 2 · 3 · 5 · (−', frac('1', '2'), ') = 49  ⇒  d = ', neg('7 km')]) }],
      respuesta: [neg('7 km')] },
    { nivel: 2, titulo: 'Un recorrido con giro', figura: { pieza: PL, datos: (() => { const C = Pp(8, estandar('N', 40, 'E')), B = Pp(3, estandar('S', 20, 'E'), C[0], C[1]);
        return { ejes: false, ventana: { x: [-1.5, 8.5], y: [-1.5, 7.5] },
          segmentos: [{ de: [0, -1], a: [0, 7], discontinua: true }, { de: [C[0], -1], a: [C[0], 7.2], discontinua: true }, { de: [0, 0], a: C, color: 'i', punta: true, rotulo: '8 km' }, { de: C, a: B, color: 'o', punta: true, rotulo: '3 km' }, { de: [0, 0], a: B, discontinua: true, rotulo: '?' }],
          arcos: [{ cx: 0, cy: 0, de: 90, a: 50, r: 1.6, color: 'h', espiral: 0, rotulo: '40°' }, { cx: C[0], cy: C[1], de: -90, a: -70, r: 1.1, color: 'h', espiral: 0, rotulo: '20°' }],
          puntos: [{ x: 0, y: 0, rotulo: 'A', lado: 's' }, { x: C[0], y: C[1], rotulo: 'C', lado: 'n' }, { x: B[0], y: B[1], rotulo: 'B', lado: 's' }],
          alt: 'Recorrido de A a C con rumbo N 40° E y de C a B con rumbo S 20° E' }; })(), estado: {} },
      enunciado: 'Un dron vuela 8 km de A a C con rumbo N 40° E. En C gira y vuela 3 km con rumbo S 20° E hasta B. ¿A qué distancia de A queda?',
      datos: [R_DATO, LC_DATO, cosenos(60)],
      solucion: [{ texto: ['En C se dibuja la línea norte-sur. Visto desde C, A está con rumbo S 40° O; B, con rumbo S 20° E. Los dos nacen en el sur, hacia lados opuestos: se suman.'], ecuacion: junto(['ángulo ACB = 40° + 20° = 60°']) },
        { texto: ['Ley de cosenos con 8, 3 y 60°.'], ecuacion: junto(['AB² = 64 + 9 − 2 · 8 · 3 · ', frac('1', '2'), ' = 49  ⇒  AB = ', neg('7 km')]) }],
      respuesta: [neg('7 km')] },
    { nivel: 2, titulo: 'Un giro que cruza el norte', figura: figR([['N', 35, 'O'], ['S', 65, 'E']], { arcos: ['35°', null], entre: '150°' }),
      enunciado: 'Un bote navega con rumbo N 35° O. Otro sale del mismo puerto por una ruta que forma 150° con la primera, girando en sentido horario. ¿Cuál es su rumbo?',
      datos: [R_DATO, 'Sentido horario: del norte hacia el este.'],
      solucion: [{ texto: ['De los 150°, los primeros 35° llegan hasta el norte. Quedan 115° desde el norte hacia el este.'], ecuacion: junto(['150° − 35° = 115°']) },
        { texto: ['115° pasa del este, que está a 90°: la ruta queda del lado sur y se mide desde el sur.'], ecuacion: junto(['180° − 115° = 65°  ⇒  ', dH('S 65° E')]) }],
      respuesta: [dH('S 65° E')] },
    { nivel: 2, titulo: 'Al sur del oeste', figura: figR([['S', 70, 'O']], { arcos: [null], nombres: ['20° bajo el oeste'] }),
      enunciado: 'Una avioneta vuela en una dirección que forma 20° con el oeste, hacia el sur. ¿Cuál es su rumbo?',
      datos: ['El rumbo S θ O se mide desde el sur, girando θ hacia el oeste.'],
      solucion: [{ texto: ['Va al sur y al oeste. Desde el sur hasta el oeste hay 90°: se quitan los 20° que faltan.'], ecuacion: junto(['90° − 20° = 70°  ⇒  ', dH('S 70° O')]) }],
      respuesta: [dH('S 70° O')] },
    { nivel: 2, titulo: 'Rutas en ángulo recto', figura: figR([['N', 30, 'E'], ['S', 60, 'E']], { largos: [6, 8], rot: ['6 km', '8 km'], entre: '', une: '?' }),
      enunciado: 'Desde un puerto, un bote recorre 6 km con rumbo N 30° E y otro, 8 km con rumbo S 60° E. ¿Qué distancia los separa?',
      datos: [R_DATO, 'Del norte al sur hay 180°.'],
      solucion: [{ texto: ['Desde el norte, S 60° E queda a 180° − 60° = 120°. Las dos van hacia el este: 120° − 30° = 90°. Con 90°, basta Pitágoras.'], ecuacion: junto(['d² = 36 + 64 = 100  ⇒  d = ', neg('10 km')]) }],
      respuesta: [neg('10 km')] },
    { nivel: 3, titulo: 'Sur y norte hacia el oeste', figura: figR([['S', 15, 'O'], ['N', 45, 'O']], { entre: '?' }),
      enunciado: 'Desde un faro se ven dos barcos: uno con rumbo S 15° O y otro con rumbo N 45° O. ¿Qué ángulo forman las dos visuales?',
      alternativas: ALT6.angulo,
      datos: [R_DATO, 'Del norte al sur hay 180°.'],
      solucion: [{ texto: ['Los dos se miden desde el norte: S 15° O queda a 180° − 15° = 165°. Van hacia el mismo lado, el oeste: se restan.'], ecuacion: junto(['165° − 45° = 120°']) },
        { texto: ['30° resta los rumbos; 60° los suma; 150° solo quita 30°; 105° quita 75°: ninguno mide los dos rumbos desde el norte.'] }],
      respuesta: [letra(ALT6.angulo, '120°'), ', 120°'] },
    { nivel: 3, titulo: 'Un barco frente a la costa', figura: fig({ v: ['A', 'B', 'C'], g: [45, 30], base: 10, rot: { A: '45°', B: '30°', c: '10 km' }, altura: { pie: 'H', texto: '?' }, col: { c: null } }),
      enunciado: jN('B está 10 km al este de A, en una costa recta. Desde A, un barco C se ve con rumbo N 45° E; desde B, con rumbo N 60° O. ¿A qué distancia de la costa está el barco?'),
      alternativas: ALT6.costa,
      datos: [R_DATO, tanDato(45, 30)],
      solucion: [{ texto: ['Los rumbos se pasan a ángulos con la costa (este-oeste): en A, 90° − 45° = 45°; en B, 90° − 60° = 30°. Se baja la altura h desde C.'], ecuacion: junto(['AH = h', SEP, 'HB = h√3']) },
        { texto: ['Los tramos suman 10 km.'], ecuacion: junto(['h(1 + √3) = 10  ⇒  h = 5√3 − 5 ≈ 3,66 km']) },
        { texto: ['5 es la mitad de AB; 10√3 − 10 olvida dividir entre 2; 5√3 + 5 cambia el signo al racionalizar; 10 es AB.'] }],
      respuesta: [letra(ALT6.costa, '5√3 − 5'), ', 5√3 − 5 km'] },
    { nivel: 3, titulo: 'Un giro de 90°', figura: figR([['N', 30, 'E']], {}),
      enunciado: 'Un barco navega con rumbo N 30° E y gira 90° en sentido horario. ¿Cuál es su nuevo rumbo?',
      alternativas: ALT6.giro,
      datos: [R_DATO, 'Sentido horario: del norte hacia el este.'],
      solucion: [{ texto: ['Medido desde el norte en sentido horario, estaba a 30°; tras el giro, a 120°. Pasa el este (90°): queda a 60° del sur, hacia el este.'], ecuacion: junto(['180° − 120° = 60°  ⇒  S 60° E']) },
        { texto: ['N 60° E sale de 90° − 30°, sin pasar del este; S 30° E mide desde el este; N 120° E no es un rumbo; S 60° O cruza al oeste.'] }],
      respuesta: [letra(ALT6.giro, 'S 60° E'), ', S 60° E'] },
    { nivel: 3, titulo: 'Dos lanchas al norte', figura: figR([['N', 20, 'E'], ['N', 40, 'O']], { largos: [5, 8], rot: ['5 km', '8 km'], entre: '', une: '?' }),
      enunciado: 'Desde un puerto, una lancha recorre 5 km con rumbo N 20° E y otra, 8 km con rumbo N 40° O. ¿Qué distancia las separa?',
      alternativas: ALT6.distancia,
      datos: [R_DATO, LC_DATO, cosenos(60, 120)],
      solucion: [{ texto: ['Las dos nacen en el norte, hacia lados opuestos: 20° + 40° = 60°.'], ecuacion: junto(['d² = 25 + 64 − 2 · 5 · 8 · ', frac('1', '2'), ' = 49  ⇒  d = 7 km']) },
        { texto: ['√129 km usa 120°; √89 km es Pitágoras; 13 km suma los recorridos; 3 km los resta.'] }],
      respuesta: [letra(ALT6.distancia, '7 km'), ', 7 km'] },
    { nivel: 3, titulo: 'Regreso desde el sureste', figura: figR([['S', 25, 'E']], { nombres: ['B'], origen: 'A' }),
      enunciado: 'Desde A, el punto B se ve con rumbo S 25° E. ¿Con qué rumbo se ve A desde B?',
      alternativas: ALT6.regreso,
      datos: [R_DATO, 'Las líneas norte-sur de A y de B son paralelas.'],
      solucion: [{ texto: ['El regreso cambia el sur por el norte y el este por el oeste; el ángulo se conserva.'], ecuacion: junto(['N 25° O']) },
        { texto: ['S 25° E es el mismo rumbo de ida; N 25° E y S 25° O cambian una sola letra; N 65° O mide desde el oeste.'] }],
      respuesta: [letra(ALT6.regreso, 'N 25° O'), ', N 25° O'] },
  ];
  // «Así se resuelve» de la idea 6: dos botes con rumbos y distancias (ángulo entre rutas y ley de cosenos).
  const RES6 = [
    { r1: ['N', 15, 'E'], r2: ['S', 45, 'E'], T: [3, 5, 120, 7] }, { r1: ['N', 10, 'O'], r2: ['N', 50, 'E'], T: [5, 8, 60, 7] },
    { r1: ['S', 20, 'O'], r2: ['N', 40, 'O'], T: [7, 8, 120, 13] }, { r1: ['N', 35, 'E'], r2: ['S', 85, 'E'], T: [8, 15, 60, 13] },
  ];
  function resuelve6(sem) {
    const R = RES6[sem % RES6.length], k = [1, 2][Math.floor(sem / RES6.length) % 2], [p, q, A, dd] = R.T, d1 = p * k, d2 = q * k, d = dd * k;
    const dib = todo => figR([R.r1, R.r2], { largos: [d1, d2], entre: `${A}°`, une: todo ? `${d} km` : '?', nombres: [`A (${d1} km)`, `B (${d2} km)`] });
    const como = comoEntre(R.r1, R.r2);
    return {
      enunciado: jN(`Desde un puerto P, un bote A recorre ${d1} km con rumbo ${rumboTxt(...R.r1)} y otro bote B, ${d2} km con rumbo ${rumboTxt(...R.r2)}. ¿Qué distancia separa a los botes?`),
      datos: [R_DATO, LC_DATO, cosenos(A)],
      dibujo: dib(false),
      pasos: [
        { tipo: 'pide', texto: ['Piden AB, la distancia entre los botes.'] },
        { tipo: 'datos', texto: [`Se conocen PA = ${d1} km, PB = ${d2} km y los dos rumbos. Falta el ángulo APB, entre las rutas.`] },
        { tipo: 'regla', texto: [`El ángulo se arma con la línea norte-sur del puerto. ${como}`], ecuacion: junto(['ángulo APB = ', dH(`${A}°`)]) },
        { tipo: 'cuentas', texto: ['Dos lados y el ángulo entre ellos: ley de cosenos.'], ecuacion: junto([`AB² = ${d1 * d1} + ${d2 * d2} − 2 · ${d1} · ${d2} · (${cosT(A)}) = ${d * d}  ⇒  AB = `, neg(`${d} km`)]), dibujo: dib(true) },
        { tipo: 'sentido', texto: [`Tiene sentido: AB (${d} km) es menor que la suma de los recorridos (${d1 + d2} km) y ${A > 90 ? 'mayor' : 'menor'} que lo que daría Pitágoras, porque el ángulo es ${A > 90 ? 'obtuso' : 'agudo'}.`] },
      ],
      respuesta: [neg(`${d} km`)],
    };
  }
  const rumbos = {
    id: 'rumbos',
    titulo: 'Rumbos: desde el norte o sur',
    pregunta: '¿Cómo se mide una dirección en el mar y qué ángulo forman dos rutas?',
    temas: ['Ángulos horizontales y rumbos'],
    pieza: PL,
    aprendizaje: 'El rumbo se mide desde el norte o el sur; el ángulo entre dos rutas se arma con la línea norte-sur.',
    actividad: 'Mover la ruta de un segundo bote y mirar el ángulo que forma con la primera.',
    lee: {
      tarjetas: [
        { titulo: 'Cómo se da una dirección', texto: 'En el mar y en los mapas, una dirección se da con un rumbo: se parte del norte o del sur y se gira un ángulo hacia el este o el oeste: los puntos cardinales. N 40° E se lee «norte, 40 grados, este».' },
        { titulo: 'La línea que manda', texto: 'El ángulo del rumbo siempre toca la línea norte-sur, nunca la este-oeste. Por eso un rumbo va de 0° a 90°.',
          pieza: PL, dibujo: figR([['N', 40, 'E']], {}) },
        { titulo: 'Qué mirar al jugar', texto: 'Un bote sale con rumbo N 40° E. Vas a elegir la ruta de otro bote: mira el ángulo entre las dos rutas.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      pieza: PL,
      consigna: ['El primer bote va con rumbo N 40° E. Elige el ángulo ', th, ' y hacia dónde se abre la ruta del segundo bote.'],
      mision: {
        texto: 'Pon el segundo bote a 90° del primero, hacia el sur.',
        logrado: v => Math.abs(entre(R1, [v.q[0], v.t, v.q[1]]) - 90) < 1e-9 && v.q[0] === 'S',
        bien: 'S 50° E: con 40° y 50°, la línea norte-sur deja 90°.',
        pista: 'Prueba S…E: la suma de los dos rumbos debe dar 90°.',
      },
      voz: '¿Desde qué línea se mide cada rumbo?',
      leyenda: [
        { s: th, t: 'ángulo del rumbo del segundo bote' },
        { s: 'N', t: 'norte: arriba' },
        { s: 'E', t: 'este: a la derecha' },
      ],
      controles: [
        { id: 't', etiqueta: 'θ', color: 'c-h', min: 10, max: 80, paso: 10, inicio: 30, unidad: '°', decimales: 0 },
        { id: 'q', etiqueta: 'Hacia', opciones: [{ valor: 'NE', texto: 'N…E' }, { valor: 'NO', texto: 'N…O' }, { valor: 'SE', texto: 'S…E' }, { valor: 'SO', texto: 'S…O' }], inicio: 'NO' },
      ],
      dibujo: v => ({ datos: juegoR(v), estado: {} }),
      lectura: v => [`Segundo bote: ${rumboTxt(v.q[0], v.t, v.q[1])} · entre rutas = ${fx(entre(R1, [v.q[0], v.t, v.q[1]]))}°`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Desde un puerto salen dos botes: uno con rumbo N 50° E y otro con rumbo S 70° E. ¿Qué ángulo forman sus rutas?',
      datos: [R_DATO, 'Del norte al sur hay 180°.'],
      voz: 'Uno nace en el norte y el otro en el sur.',
      opciones: [
        { id: 'c', texto: '60°', correcta: true },
        { id: 'resta', texto: '20°', error: 'RUMBO-RESTA', siFuera: 'Se restan los rumbos medidos desde el norte. S 70° E se mide desde el sur: desde el norte está a 110°.' },
        { id: 'suma', texto: '120°', error: 'RUMBO-SUMA', siFuera: 'Sumar vale si las rutas van hacia lados opuestos. Aquí las dos van hacia el este.' },
        { id: 'este', texto: '110°', error: 'RUMBO-ESTE', siFuera: 'Eso mide 70° desde el este. El rumbo S 70° E se mide desde el sur.' },
      ],
      dibujo: figR([['N', 50, 'E'], ['S', 70, 'E']], { arcos: [null, null], nombres: ['N 50° E', 'S 70° E'], entre: '?' }),
      revelar: figR([['N', 50, 'E'], ['S', 70, 'E']], { entre: '60°' }),
      coincide: 'Coincide: desde el norte, S 70° E está a 110°, y 110° − 50° = 60°.',
      noCoincide: 'Revisemos midiendo los dos rumbos desde el norte.',
    },
    mira: {
      haz: ['Mide el rumbo de A', 'Mide el rumbo de B', 'Resta los dos ángulos', 'Une los dos botes'],
      pieza: PL,
      datos: rumbosFig([['N', 50, 'E'], ['S', 70, 'E']], { largos: [8, 5], entre: '60°', une: '7 km', nombres: ['A (8 km)', 'B (5 km)'],
        desde: { a0: 1, a1: 2, entre: 3, une: 4 } }),
      voz: 'La línea norte-sur es la regla para medir.',
      pasos: [
        { estado: { corte: 0 }, texto: ['Desde el puerto P, el bote A va 8 km con rumbo N 50° E; el bote B, 5 km con rumbo S 70° E. Se dibuja la línea norte-sur en el puerto.'], ecuacion: junto(['N–S: 180°']) },
        { estado: { corte: 1 }, texto: ['El rumbo de A se mide desde el norte: 50° hacia el este.'], ecuacion: junto(['desde N: 50°']) },
        { estado: { corte: 2 }, texto: ['El rumbo de B nace en el sur: 70° hacia el este. Desde el norte, eso es 180° − 70°.'], ecuacion: junto(['desde N: 180° − 70° = 110°']) },
        { estado: { corte: 3 }, texto: ['Las dos rutas van hacia el este, el mismo lado: los dos ángulos desde el norte se restan.'], ecuacion: junto(['ángulo APB = 110° − 50° = ', dH('60°')]) },
        { estado: { corte: 4 }, texto: ['Con ese ángulo y los dos recorridos, la ley de cosenos da la distancia entre los botes.'], ecuacion: junto(['AB² = 64 + 25 − 2 · 8 · 5 · ', frac('1', '2'), ' = 49  ⇒  AB = 7 km']) },
      ],
    },
    regla: {
      texto: 'El rumbo N θ E se mide desde el norte, girando θ hacia el este. Para el ángulo entre dos rutas, mide las dos desde el norte: una ruta S θ E está a 180° − θ del norte. Hacia el mismo lado, se restan. Hacia lados opuestos, se suman; si la suma pasa de 180°, se resta de 360°.',
      ecuacion: ['S θ E: a 180° − θ del norte', SEP, 'mismo lado: resta', SEP, 'lados opuestos: suma'],
      condicion: 'θ va de 0° a 90° y toca siempre la línea norte-sur. Si las dos rutas nacen en el sur, se miden igual desde el sur.',
      voz: 'Primero la línea norte-sur; después los ángulos.',
    },
    resuelve: { pieza: PL, generar: resuelve6 },
    ahoraTu: {
      pieza: PL,
      voz: 'Dibuja la línea norte-sur antes de sumar o restar.',
      generar(sem) {
        return sinRepetir([casoRuAngulo, casoRuRumbo, casoRuDistancia][sem % 3], sem, rumbos, c => (c.fig ? { datos: rumbosFig(c.fig.rumbos, c.fig.largos ? { largos: c.fig.largos, rot: c.fig.largos.map(x => `${x} km`), entre: '', une: '?' } : { entre: c.fig.rumbos.length > 1 ? '?' : undefined }), estado: {} } : null));
      },
    },
  };

  // ======================= Laboratorio =======================
  // Del viaje de dos tramos (mesa «viaje-libre»): del punto del dedo al rumbo, el viaje y sus rótulos.
  const rumboDe = q => {
    const ns = q.y >= 0 ? 'N' : 'S', eo = q.x >= 0 ? 'E' : 'O';
    return { q: ns + eo, t: Math.atan2(Math.abs(q.x), Math.abs(q.y)) / RAD };
  };
  // Viaje: de A con rumbo r1 y largo b hasta C; de C con rumbo r2 y largo a hasta B.
  function viaje(r1, bv, r2, av) {
    const g1 = estandar(...r1), g2 = estandar(...r2);
    const Cp = Pp(bv, g1), Bp = Pp(av, g2, Cp[0], Cp[1]);
    const ang = Math.abs(((dir(Cp, [0, 0]) - g2 + 540) % 360) - 180);
    const cv = Math.hypot(Bp[0], Bp[1]);
    return { Cp, Bp, g1, g2, ang, cv };
  }
  // Rótulo de un tramo, a un lado de su punto medio, del lado contrario al tercer vértice.
  function lado(P1, P2, Opp, texto, color, dist, desde) {
    const mx = (P1[0] + P2[0]) / 2, my = (P1[1] + P2[1]) / 2, L = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]) || 1;
    let nx = -(P2[1] - P1[1]) / L, ny = (P2[0] - P1[0]) / L;
    if (nx * (Opp[0] - mx) + ny * (Opp[1] - my) > 0) { nx = -nx; ny = -ny; }
    return { x: mx + nx * dist, y: my + ny * dist - (ny < -0.4 ? 0.04 * dist * 10 : 0), texto, color, ancla: nx > 0.3 ? 'start' : nx < -0.3 ? 'end' : 'middle', desde };
  }
  function viajeDatos(r1, bv, r2, av, o = {}) {
    const v = viaje(r1, bv, r2, av), xs = [0, v.Cp[0], v.Bp[0]], ys = [0, v.Cp[1], v.Bp[1]];
    const M = Math.max(bv, av), m = 0.22 * M, x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m;
    const d = o.desde || {};
    return {
      ejes: false, ventana: { x: [x0, x1], y: [y0, y1] },
      segmentos: [
        { de: [0, y0 + 0.05 * m], a: [0, y1 - 0.05 * m], discontinua: true, desde: d.n1 || 0 },
        { de: [v.Cp[0], y0 + 0.05 * m], a: [v.Cp[0], y1 - 0.05 * m], discontinua: true, desde: d.n2 || 0 },
        { de: [0, 0], a: v.Cp, color: 'i', punta: true, desde: d.t1 || 0 },
        { de: v.Cp, a: v.Bp, color: 'o', punta: true, desde: d.t2 || 0 },
        { de: [0, 0], a: v.Bp, discontinua: true, desde: d.c || 0 },
      ],
      arcos: [
        { cx: 0, cy: 0, de: r1[0] === 'N' ? 90 : -90, a: v.g1, r: 0.15 * M, color: 'h', rotulo: `${f(r1[1])}°`, desde: d.t1 || 0 },
        { cx: v.Cp[0], cy: v.Cp[1], de: r2[0] === 'N' ? 90 : -90, a: v.g2, r: 0.1 * M, color: 'h', rotulo: `${f(r2[1])}°`, desde: d.t2 || 0 },
        Object.assign(angulo(v.Cp, [0, 0], v.Bp, 0.27 * M, 'h', o.angRot === undefined ? `C = ${f(v.ang)}°` : o.angRot), { desde: d.ang || 0 }),
        { cx: v.Cp[0], cy: v.Cp[1], de: r1[0] === 'N' ? -90 : 90, a: dir(v.Cp, [0, 0]), r: 0.1 * M, color: 'i', rotulo: `${f(r1[1])}°`, flecha: false, espiral: 0, desde: d.alt === undefined ? 99 : d.alt },
      ],
      rotulos: [{ x: 0, y: y1 - 0.02 * m, texto: 'N', desde: d.n1 || 0 }, { x: -0.06 * m, y: -0.12 * m, texto: 'A', ancla: 'end' },
        { x: v.Cp[0] + 0.08 * m, y: v.Cp[1] + 0.1 * m, texto: 'C', ancla: 'start' }, { x: v.Bp[0] + 0.08 * m, y: v.Bp[1], texto: 'B', ancla: 'start' },
        lado([0, 0], v.Cp, v.Bp, `b = ${f(bv)} km`, 'i', 0.1 * M, d.t1 || 0), lado(v.Cp, v.Bp, [0, 0], `a = ${f(av)} km`, 'o', 0.1 * M, d.t2 || 0),
        ...(o.cRot ? [lado([0, 0], v.Bp, v.Cp, o.cRot, undefined, 0.1 * M, d.c || 0)] : [])],
      alt: `Viaje de A a C con rumbo ${rumboTxt(...r1)} y de C a B con rumbo ${rumboTxt(...r2)}; el ángulo en C mide ${f(v.ang)} grados`,
    };
  }

  // ---------- Laboratorio: figuras propias de las mesas ----------
  // Mesa 1: dos lados y el ángulo entre ellos, todo libre (A de 10° a 170°).
  const triLC = (Ad, bv, cv) => {
    const Cx = bv * cos(Ad), Cy = bv * sen(Ad), av = ladoLC(Ad, bv, cv);
    return {
      puntos: [{ id: 'A', x: 0, y: 0, rotulo: 'A' }, { id: 'B', x: cv, y: 0, rotulo: 'B' }, { id: 'C', x: Cx, y: Cy, rotulo: 'C' }],
      lados: [{ de: 'A', a: 'B', texto: `c = ${f(cv)}` }, { de: 'A', a: 'C', color: 'i', texto: `b = ${f(bv)}` }, { de: 'B', a: 'C', color: 'o', texto: `a ≈ ${f(av)}` }],
      angulos: [{ en: 'A', de: 'B', a: 'C', texto: `${f(Ad)}°`, color: 'h' }],
    };
  };
  const mesaLC = (Ad, bv, cv) => triLC(Ad, bv, cv);
  // Mesa 2: el compás con A, b y a libres; los cortes y los ángulos B salen de la figura.
  const mesaCompas = (Ad, bv, av) => {
    const L = Math.max(12, bv * cos(Ad) + av + 1);
    const r = compas(Ad, bv, av, { L, alto: Math.max(bv * sen(Ad) + 1.2, 2.5) });
    const Cp = Pp(bv, Ad);
    return { datos: r.datos, Bs: r.xs.map(x => 180 - Math.atan2(Cp[1], Cp[0] - x) / RAD).sort((p, q) => p - q) };
  };
  // Mesa 3: un viaje de dos tramos con sus rumbos; se arrastran C (primer tramo) y B (segundo tramo).
  const QS = [{ valor: 'NE', texto: 'N…E' }, { valor: 'NO', texto: 'N…O' }, { valor: 'SE', texto: 'S…E' }, { valor: 'SO', texto: 'S…O' }];
  const viajeDe = val => viaje([val.q1[0], val.t1, val.q1[1]], val.b, [val.q2[0], val.t2, val.q2[1]], val.a);
  const mesaViaje = val => viajeDatos([val.q1[0], val.t1, val.q1[1]], val.b, [val.q2[0], val.t2, val.q2[1]], val.a);

  // ---------- Dos rumbos y la torre (laboratorio 3D, 15 nov: exploración libre, sin predicciones) ----------
  // A y B están en el piso, cada uno con su rumbo desde el pie de una torre de 8 m. El rumbo se arma como en la
  // idea 6 (desde N o S, θ hacia E u O). Rumbos, ángulo en el pie y AB los calcula el motor del campo
  // (plantillas/trig-angulos-verticales/motor.js), el mismo que usa la pieza trig-campo-3d para dibujar (regla 1).
  const ALTO = 8;
  const acimut = (q, t) => ({ NE: t, SE: 180 - t, SO: 180 + t, NO: 360 - t })[q];
  const campoR = v => MC.campo({ h: ALTO, obs: [{ id: 'A', az: acimut(v.qA, v.tA), d: v.dA }, { id: 'B', az: acimut(v.qB, v.tB), d: v.dB }] });
  const ABr = v => campoR(v).pares[0].distancia, pieR = v => campoR(v).pares[0].angulo, rumboR = (q, t) => MC.rumbo(acimut(q, t)).texto;
  const mesaRumbos = {
    id: 'torre-rumbos', titulo: 'Dos rumbos y la torre', pieza: 'trig-campo-3d',
    consigna: 'Gira el campo. Elige el rumbo y la distancia de A y de B desde el pie de la torre: mira el triángulo del piso.',
    controles: [
      { id: 'qA', etiqueta: 'A hacia', opciones: QS, inicio: 'NE' },
      { id: 'tA', etiqueta: 'θ de A', color: 'c-h', min: 0, max: 90, paso: 30, inicio: 30, unidad: '°', decimales: 0 },
      { id: 'dA', etiqueta: 'A al pie', color: 'c-i', min: 2, max: 12, paso: 2, inicio: 10, unidad: 'm', decimales: 0 },
      { id: 'qB', etiqueta: 'B hacia', opciones: QS, inicio: 'SE' },
      { id: 'tB', etiqueta: 'θ de B', color: 'c-h', min: 0, max: 90, paso: 30, inicio: 60, unidad: '°', decimales: 0 },
      { id: 'dB', etiqueta: 'B al pie', color: 'c-i', min: 2, max: 12, paso: 2, inicio: 6, unidad: 'm', decimales: 0 },
    ],
    dibujo: v => ({ datos: { h: ALTO, obs: [{ id: 'A', az: acimut(v.qA, v.tA), d: v.dA }, { id: 'B', az: acimut(v.qB, v.tB), d: v.dB }], par: true, pie: true, vista: { giro: -20, inclinacion: 40 } }, estado: {} }),
    lectura: v => [`A: ${rumboR(v.qA, v.tA)} · B: ${rumboR(v.qB, v.tB)} · `, { v: 'c-f', t: 'AB' }, ` ≈ ${f(ABr(v), 1)} m`],
    invitaciones: [
      { texto: 'Pon a B con rumbo S 60° O.',
        logrado: v => rumboR(v.qB, v.tB) === 'S 60° O',
        bien: 'Desde el sur, 60° hacia el oeste. Un rumbo nunca pasa de 90°.',
        pista: 'B mira al sur y gira hacia el oeste: elige S…O.' },
      { texto: 'Abre 120° en el pie, entre A y B.',
        logrado: v => pieR(v) === 120,
        bien: 'Con ese ángulo y las dos distancias, la ley de cosenos da AB.',
        pista: 'Junta los rumbos: N 30° E y S 30° E ya suman 120° en el pie.' },
      { texto: 'Con A y B a la misma distancia del pie, haz AB igual a esa distancia.',
        logrado: v => v.dA === v.dB && Math.abs(ABr(v) - v.dA) < 1e-9,
        bien: 'Dos lados iguales y 60° en el pie: el piso arma un equilátero.',
        pista: 'Iguala las distancias y deja 60° entre los rumbos.' },
      { texto: 'Logra que A y B vean la punta a 45°, con rumbos distintos.',
        logrado: v => campoR(v).obs.every(o => Math.abs(o.elev - 45) < 1e-9) && pieR(v) > 0,
        bien: 'Los dos a 8 m, como la torre: el rumbo no cambia la elevación.',
        pista: 'La torre mide 8 m. ¿A qué distancia se ve a 45°?' },
      { texto: 'Guarda dos casos con las mismas distancias, el mismo AB y rumbos distintos.',
        logrado: (v, gs) => gs.some(p => gs.some(q => p.dA === q.dA && p.dB === q.dB && Math.abs(ABr(p) - ABr(q)) < 1e-9
          && (rumboR(p.qA, p.tA) !== rumboR(q.qA, q.tA) || rumboR(p.qB, p.tB) !== rumboR(q.qB, q.tB)))),
        testigo: [{ qA: 'NE', tA: 30, dA: 10, qB: 'SE', tB: 60, dB: 6 }, { qA: 'NO', tA: 60, dA: 10, qB: 'NE', tB: 30, dB: 6 }],
        bien: 'Girar los dos juntos no cambia AB: manda el ángulo en el pie.' },
    ],
  };

  const GLOSARIO = [
    { termino: 'triángulo oblicuángulo', formas: ['triángulo oblicuángulo', 'triángulos oblicuángulos', 'oblicuángulo', 'oblicuángulos'],
      simple: 'Un triángulo que no tiene ningún ángulo recto.',
      def: 'Triángulo sin ningún ángulo de 90°: sus tres ángulos son agudos, o uno de ellos es obtuso.',
      ejemplos: ['Un triángulo de ángulos 50°, 60° y 70° es oblicuángulo.', 'Uno de 30°, 30° y 120° también lo es.', 'Uno de 30°, 60° y 90° no lo es: es rectángulo.'],
      ver: ['ángulo opuesto', 'ley de senos'] },
    { termino: 'ángulo opuesto', formas: ['ángulo opuesto', 'ángulos opuestos', 'su opuesto'],
      simple: 'El ángulo que un lado tiene enfrente, el único que no lo toca.',
      def: 'El ángulo del vértice que está frente a un lado: el único de los tres que no toca ese lado.',
      ejemplos: ['En el triángulo ABC, el ángulo opuesto al lado a es A.', 'El lado BC tiene enfrente el ángulo A.', 'En un triángulo rectángulo, el ángulo opuesto a la hipotenusa mide 90°.'],
      ver: ['ley de senos'] },
    { termino: 'ley de senos', formas: ['ley de senos', 'ley de los senos'],
      simple: 'Cada lado entre el seno de su ángulo opuesto da lo mismo.',
      def: 'En todo triángulo, a/sen A = b/sen B = c/sen C: cada lado entre su seno opuesto da igual.',
      ejemplos: ['A = 30°, a = 5: a/sen A = 5/(1/2) = 10.', 'Con esa razón y B = 90°, b = 10 · 1 = 10.', 'Con C = 60°, c = 10 · √3/2 = 5√3.'],
      ver: ['ángulo opuesto'] },
    { termino: 'ángulo obtuso', formas: ['ángulo obtuso', 'ángulos obtusos', 'obtuso', 'obtusos'],
      def: 'Ángulo mayor que 90° y menor que 180°. Un triángulo tiene a lo más uno, y su coseno es negativo.',
      ejemplos: ['120° es obtuso: cos 120° = −1/2.', 'Un triángulo de 30°, 30° y 120° tiene un ángulo obtuso.', '90° no es obtuso: es recto.'],
      ver: ['ángulos suplementarios'] },
    { termino: 'caso ambiguo', formas: ['caso ambiguo', 'LLA'],
      simple: 'Dos lados y el ángulo opuesto a uno: puede haber dos triángulos.',
      def: 'Datos de dos lados y el ángulo opuesto a uno de ellos: pueden dar dos triángulos, uno o ninguno.',
      ejemplos: ['A = 30°, b = 10, a = 4: ningún triángulo.', 'A = 30°, b = 10, a = 7: dos triángulos.', 'A = 30°, b = 10, a = 12: uno.'],
      ver: ['ley de senos', 'ángulos suplementarios'] },
    { termino: 'ángulos suplementarios', formas: ['ángulos suplementarios', 'suplementarios', 'suplementario', 'suplemento'],
      simple: 'Dos ángulos que suman 180°; tienen el mismo seno.',
      def: 'Dos ángulos que suman 180°. Tienen el mismo seno: sen (180° − x) = sen x.',
      ejemplos: ['53° y 127° son suplementarios.', 'El suplemento de 45° es 135°.', 'sen 150° = sen 30° = 1/2.'],
      ver: ['caso ambiguo'] },
    { termino: 'ley de cosenos', formas: ['ley de cosenos', 'ley de los cosenos'],
      simple: 'Pitágoras con una corrección para cualquier triángulo.',
      def: 'En todo triángulo, a² = b² + c² − 2bc cos A, con A el ángulo entre b y c.',
      ejemplos: ['b = 5, c = 8, A = 60°: a² = 89 − 40 = 49, a = 7.', 'b = 3, c = 4, A = 90°: a² = 25, a = 5.', 'b = 7, c = 8, A = 120°: a² = 113 + 56 = 169, a = 13.'],
      ver: ['ángulo comprendido', 'ley de senos'] },
    { termino: 'ángulo comprendido', formas: ['ángulo comprendido', 'ángulos comprendidos', 'comprendido'],
      simple: 'El ángulo que forman dos lados en el vértice que comparten.',
      def: 'El ángulo que forman dos lados de un triángulo en el vértice que tienen en común.',
      ejemplos: ['Entre los lados b y c está el ángulo A.', 'Entre AB y BC está el ángulo B.', 'Entre a y b está el ángulo C.'],
      ver: ['ley de cosenos'] },
    { termino: 'pareja completa', formas: ['pareja completa', 'parejas completas'],
      simple: 'Un lado y su ángulo opuesto, los dos conocidos.',
      def: 'Un lado y el ángulo opuesto a él, los dos conocidos: con ella se puede usar la ley de senos.',
      ejemplos: ['a = 9 y A = 40°.', 'b = 6 y B = 53°.', 'Con A, B y c: C sale de los 180° y forma la pareja c–C.'],
      ver: ['ley de senos', 'ángulo opuesto'] },
    { termino: 'triángulo notable', formas: ['triángulo notable', 'triángulos notables'],
      simple: 'Un triángulo rectángulo con ángulos de razones conocidas.',
      def: 'Triángulo rectángulo cuyos ángulos agudos son 30° y 60°, 45° y 45°, o 37° y 53°.',
      ejemplos: ['En el de 45° y 45°, los catetos son iguales.', 'En el de 37° y 53°, los lados van como 3, 4 y 5.', 'En el de 30° y 60°, el cateto menor es la mitad de la hipotenusa.'],
      ver: ['trazo auxiliar'] },
    { termino: 'inscrito', formas: ['inscrito', 'inscrita', 'inscritos', 'inscritas'],
      def: 'Que está dentro de otra figura tocándola: vértices sobre la circunferencia, o circunferencia que toca cada lado.',
      ejemplos: ['Un triángulo con sus tres vértices sobre una circunferencia está inscrito en ella.', 'Un cuadrado con sus cuatro vértices sobre una circunferencia está inscrito.', 'Una circunferencia que toca los tres lados de un triángulo está inscrita en él.'] },
    { termino: 'trazo auxiliar', formas: ['trazo auxiliar', 'trazos auxiliares'],
      simple: 'Una línea que se agrega a la figura para resolverla.',
      def: 'Una línea que no venía en la figura y se agrega para formar triángulos que ya sabes resolver.',
      ejemplos: ['Una altura que parte un triángulo en dos rectángulos.', 'Una diagonal que parte un paralelogramo en dos triángulos.', 'Una prolongación de un lado para ver un ángulo de afuera.'],
      ver: ['pareja completa'] },
    { termino: 'proyección', formas: ['proyección', 'proyecciones'],
      simple: 'La sombra de un lado sobre otro, con luz perpendicular.',
      def: 'La sombra de un segmento sobre una recta cuando la luz cae perpendicular a ella: el segmento por el coseno.',
      ejemplos: ['La sombra de a sobre c mide a cos B.', 'Un lado de 10 con 60° sobre la base: sombra de 5.', 'Con un ángulo obtuso, la sombra cae fuera de la base.'],
      ver: ['ley de proyecciones'] },
    { termino: 'ley de proyecciones', formas: ['ley de proyecciones', 'ley de las proyecciones'],
      simple: 'Cada lado es la suma de las sombras de los otros dos.',
      def: 'En todo triángulo, c = a cos B + b cos A; lo mismo para a y para b.',
      ejemplos: ['a = 15, b = 7, A = 37°, B = 16°: c = 14,4 + 5,6 = 20.', 'a cos C + c cos A = b.', 'Con A obtuso, b cos A es negativo y resta.'],
      ver: ['proyección', 'ley de tangentes'] },
    { termino: 'ley de tangentes', formas: ['ley de tangentes', 'ley de las tangentes'],
      simple: 'Relaciona la resta de dos lados con la de sus ángulos.',
      def: 'En todo triángulo, (a − b)/(a + b) = tan ((A − B)/2) / tan ((A + B)/2).',
      ejemplos: ['a = 7, b = 3, C = 60°: tan ((A − B)/2) = 2√3/5.', 'Con C = 90°, (A + B)/2 = 45°.', 'Si a = b, A − B = 0.'],
      ver: ['ley de proyecciones'] },
    { termino: 'rumbo', formas: ['rumbo', 'rumbos'],
      simple: 'Una dirección dada desde el norte o el sur.',
      def: 'Dirección dada por un ángulo de 0° a 90° desde el norte o el sur, hacia este u oeste.',
      ejemplos: ['N 40° E: desde el norte, 40° hacia el este.', 'S 70° O: desde el sur, 70° hacia el oeste.', 'El regreso de N 40° E es S 40° O.'],
      ver: ['punto cardinal'] },
    { termino: 'punto cardinal', formas: ['punto cardinal', 'puntos cardinales'],
      simple: 'Norte, sur, este u oeste.',
      def: 'Cada una de las cuatro direcciones de referencia: norte, sur, este y oeste.',
      ejemplos: ['En un mapa, el norte va arriba.', 'El este queda a la derecha del norte.', 'Del norte al sur hay 180°.'],
      ver: ['rumbo'] },
  ];

  return {
    unidad: 'trigonometria.triangulos-oblicuangulos',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/triangulo.js', '/plantillas/trig-angulos-verticales/motor.js', '/nucleo/kit/piezas/trig-campo-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-obra.js', '/contenido/escenas/trigonometria/triangulos-oblicuangulos.js'],
    letras: { A: 'un vértice del triángulo y la medida de su ángulo', B: 'un vértice del triángulo y la medida de su ángulo', C: 'un vértice del triángulo y la medida de su ángulo', a: 'el lado opuesto al ángulo A', b: 'el lado opuesto al ángulo B', c: 'el lado opuesto al ángulo C', h: 'una altura del triángulo', 'θ': 'el ángulo de un rumbo', N: 'el norte', S: 'el sur', E: 'el este', O: 'el oeste, o el puerto de partida' },
    glosario: GLOSARIO,
    ideas: [leySenos, ambiguo, leyCosenos, queLey, proyecciones, rumbos],
    // Laboratorio (docs/teoria.md §4b): cuatro mesas sin preguntas, con sus ids y su orden de siempre. La primera es la
    // 3D de la torre y dos rumbos. Después, la ley de cosenos con b, c y A libres (A hasta 150°), con C que se arrastra;
    // el caso ambiguo con A, b y a libres; y un viaje de dos tramos con cualquier rumbo, que da el ángulo en C y el regreso.
    laboratorio: [
      mesaRumbos,
      {
        id: 'cosenos-libre', titulo: 'Dos lados y su ángulo', pieza: 'triangulo',
        consigna: 'Arrastra C para cambiar el ángulo A y el lado b; arrastra B para cambiar c. Compara a con Pitágoras.',
        controles: [
          { id: 'A', etiqueta: 'A', color: 'c-h', min: 10, max: 150, paso: 5, inicio: 100, unidad: '°', decimales: 0 },
          // b y c desde 4 (auditoría, etapa 18): con 3 y 5 y A = 120° la mesa mostraba a = 7, la respuesta de la Predice de la idea 3.
          { id: 'b', etiqueta: 'b', color: 'c-i', min: 4, max: 8, paso: 0.5, inicio: 4, decimales: 1 },
          { id: 'c', etiqueta: 'c', min: 4, max: 8, paso: 0.5, inicio: 6, decimales: 1 },
        ],
        dibujo: val => ({ datos: mesaLC(val.A, val.b, val.c), estado: {} }),
        lectura: val => {
          return [aa, ` ≈ ${f(ladoLC(val.A, val.b, val.c))} · Pitágoras daría ${f(Math.hypot(val.b, val.c))} · `, AA, ` = ${f(val.A)}°`];
        },
        arrastres: [
          { id: 'vertice-c', etiqueta: 'vértice C: cambia A y b', color: 'c-h',
            donde: val => enTri(mesaLC(val.A, val.b, val.c), val.b * cos(val.A), val.b * sen(val.A)),
            mover: (pt, val) => { const q = delTri(mesaLC(val.A, val.b, val.c), pt); return { A: Math.atan2(q.y, q.x) / RAD, b: Math.hypot(q.x, q.y) }; } },
          { id: 'vertice-b', etiqueta: 'vértice B: cambia c',
            donde: val => enTri(mesaLC(val.A, val.b, val.c), val.c, 0),
            mover: (pt, val) => ({ c: delTri(mesaLC(val.A, val.b, val.c), pt).x }) },
        ],
        invitaciones: [
          { texto: 'Haz que a mida justo lo que daría Pitágoras.',
            logrado: val => Math.abs(ladoLC(val.A, val.b, val.c) - Math.hypot(val.b, val.c)) < 1e-9,
            bien: 'Con A = 90°, cos A = 0 y el término extra desaparece.' },
          { texto: 'Arma un triángulo equilátero: los tres lados iguales.',
            logrado: val => Math.abs(ladoLC(val.A, val.b, val.c) - val.b) < 1e-9 && Math.abs(val.b - val.c) < 1e-9,
            bien: 'Con b = c y A = 60°, cos A = 1/2 y a sale igual.' },
          { texto: 'Haz que a sea más corto que b y que c a la vez.',
            logrado: val => { const av = ladoLC(val.A, val.b, val.c); return av < val.b - 1e-9 && av < val.c - 1e-9; },
            bien: 'Frente al ángulo más chico queda el lado más corto.' },
          { texto: 'Busca el lado a más largo que permite la mesa.',
            logrado: val => ladoLC(val.A, val.b, val.c) >= ladoLC(150, 8, 8) - 1e-9,
            bien: 'A muy abierto: cos A es negativo y el término −2bc cos A suma.' },
          { texto: 'Guarda dos casos con los mismos b y c: uno con A agudo y otro obtuso.',
            logrado: (val, guardados) => guardados.some(p => guardados.some(q => p.b === q.b && p.c === q.c && p.A < 90 && q.A > 90)),
            bien: 'Agudo: a queda bajo Pitágoras. Obtuso: lo supera. Decide el signo de cos A.' },
        ],
      },
      {
        id: 'compas-libre', titulo: 'El compás con A libre', pieza: 'trig-plano',
        consigna: 'Cambia el ángulo A, el lado b y el compás a. Busca dos triángulos, uno rectángulo y ninguno.',
        controles: [
          { id: 'A', etiqueta: 'A', color: 'c-h', min: 20, max: 80, paso: 5, inicio: 40, unidad: '°', decimales: 0 },
          { id: 'b', etiqueta: 'b', color: 'c-i', min: 3, max: 8, paso: 0.5, inicio: 6, decimales: 1 },
          { id: 'a', etiqueta: 'a', color: 'c-o', min: 1, max: 10, paso: 0.25, inicio: 4.5, decimales: 2 },
        ],
        dibujo: val => ({ datos: mesaCompas(val.A, val.b, val.a).datos, estado: {} }),
        lectura: val => {
          const h = val.b * sen(val.A), Bs = mesaCompas(val.A, val.b, val.a).Bs;
          return [`h = ${f(h)} · `, Bs.length ? [`${Bs.length === 1 ? 'un triángulo' : 'dos triángulos'}: `, BB, ` ≈ ${Bs.map(x => f(x, 1) + '°').join(' o ')}`] : 'ningún triángulo'].flat();
        },
        arrastres: [{ id: 'compas', etiqueta: 'punta del compás a', color: 'c-o',
          donde: val => manijaCompas(val.A, val.b, val.a, mesaCompas(val.A, val.b, val.a).datos),
          mover: (pt, val) => ({ a: largoCompas(val.A, val.b, mesaCompas(val.A, val.b, val.a).datos, pt) }) }],
        invitaciones: [
          { texto: 'Consigue un solo triángulo, rectángulo en B.',
            logrado: val => { const Bs = mesaCompas(val.A, val.b, val.a).Bs; return Bs.length === 1 && Math.abs(Bs[0] - 90) < 1e-6; },
            bien: 'El compás mide justo la altura: toca la base en un solo punto.' },
          { texto: 'Haz que el compás no toque la base: ningún triángulo.',
            logrado: val => mesaCompas(val.A, val.b, val.a).Bs.length === 0,
            bien: 'a quedó bajo la altura h = b sen A: sen B pasaría de 1.' },
          { texto: 'Logra un solo triángulo con a mayor o igual que b.',
            logrado: val => val.a >= val.b - 1e-9 && mesaCompas(val.A, val.b, val.a).Bs.length === 1,
            bien: 'Con a ≥ b el segundo corte cae en A o detrás de A: queda uno solo.' },
          { texto: 'Con A = 60° y b = 6, busca el menor a que forme triángulo.',
            logrado: val => val.A === 60 && val.b === 6 && mesaCompas(60, 6, val.a).Bs.length > 0 && mesaCompas(60, 6, val.a - 0.25).Bs.length === 0,
            bien: 'Justo por encima de la altura: un poco menos y el compás no llega.' },
          { texto: 'Guarda dos casos con los mismos A y b y distinta cantidad de triángulos.',
            logrado: (val, guardados) => guardados.some(p => guardados.some(q => p.A === q.A && p.b === q.b
              && mesaCompas(p.A, p.b, p.a).Bs.length !== mesaCompas(q.A, q.b, q.a).Bs.length)),
            bien: 'Solo cambió a: comparado con la altura, decide si caben dos, uno o ninguno.' },
        ],
      },
      {
        id: 'viaje-libre', titulo: 'Un viaje con dos rumbos', pieza: 'trig-plano',
        consigna: 'Arrastra C y B, o elige cada rumbo y cada largo. La lectura da el ángulo en C y la distancia de regreso.',
        controles: [
          { id: 't1', etiqueta: 'θ₁', color: 'c-h', min: 5, max: 85, paso: 5, inicio: 40, unidad: '°', decimales: 0 },
          { id: 'q1', etiqueta: 'Tramo 1', opciones: QS, inicio: 'NE' },
          { id: 'b', etiqueta: 'b', color: 'c-i', min: 2, max: 9, paso: 1, inicio: 5, unidad: 'km', decimales: 0 },
          { id: 't2', etiqueta: 'θ₂', color: 'c-h', min: 5, max: 85, paso: 5, inicio: 70, unidad: '°', decimales: 0 },
          { id: 'q2', etiqueta: 'Tramo 2', opciones: QS, inicio: 'SE' },
          { id: 'a', etiqueta: 'a', color: 'c-o', min: 2, max: 9, paso: 1, inicio: 4, unidad: 'km', decimales: 0 },
        ],
        dibujo: val => ({ datos: mesaViaje(val), estado: {} }),
        lectura: val => {
          const v = viaje([val.q1[0], val.t1, val.q1[1]], val.b, [val.q2[0], val.t2, val.q2[1]], val.a);
          return [CC, ` = ${f(v.ang)}° · `, cc, ` ≈ ${f(v.cv)} km de regreso`];
        },
        arrastres: [
          { id: 'punto-c', etiqueta: 'punto C: primer tramo', color: 'c-i',
            donde: val => { const v = viaje([val.q1[0], val.t1, val.q1[1]], val.b, [val.q2[0], val.t2, val.q2[1]], val.a); return TP().enPx(mesaViaje(val), v.Cp[0], v.Cp[1]); },
            mover: (pt, val) => {
              const q = TP().delPx(mesaViaje(val), pt), r = rumboDe(q);
              return { q1: r.q, t1: r.t, b: Math.hypot(q.x, q.y) };
            } },
          { id: 'punto-b', etiqueta: 'punto B: segundo tramo', color: 'c-o',
            donde: val => { const v = viaje([val.q1[0], val.t1, val.q1[1]], val.b, [val.q2[0], val.t2, val.q2[1]], val.a); return TP().enPx(mesaViaje(val), v.Bp[0], v.Bp[1]); },
            mover: (pt, val) => {
              const v = viaje([val.q1[0], val.t1, val.q1[1]], val.b, [val.q2[0], val.t2, val.q2[1]], val.a);
              const q = TP().delPx(mesaViaje(val), pt), d = { x: q.x - v.Cp[0], y: q.y - v.Cp[1] }, r = rumboDe(d);
              return { q2: r.q, t2: r.t, a: Math.hypot(d.x, d.y) };
            } },
        ],
        invitaciones: [
          { texto: 'Arma un viaje con un ángulo recto en C.',
            logrado: val => Math.abs(viajeDe(val).ang - 90) < 1e-6,
            bien: 'Con C = 90°, el regreso sale de Pitágoras: la ley de cosenos pierde su término.' },
          { texto: 'Haz que el segundo tramo vuelva justo hacia A.',
            logrado: val => viajeDe(val).ang < 1e-6,
            bien: 'Para volver, N cambia por S y E por O, con el mismo ángulo.' },
          { texto: 'Consigue que el regreso mida lo mismo que los dos tramos juntos.',
            logrado: val => Math.abs(viajeDe(val).cv - (val.a + val.b)) < 1e-6,
            bien: 'El mismo rumbo dos veces: no hay triángulo, solo una recta.' },
          { texto: 'Guarda dos viajes con los mismos largos, rumbos distintos y el mismo regreso.',
            logrado: (val, guardados) => guardados.some(p => guardados.some(q => p.a === q.a && p.b === q.b && (p.q1 !== q.q1 || p.t1 !== q.t1 || p.q2 !== q.q2 || p.t2 !== q.t2)
              && Math.abs(viajeDe(p).cv - viajeDe(q).cv) < 1e-6)),
            bien: 'Rumbos distintos, mismo ángulo en C: la ley de cosenos da el mismo regreso.' },
        ],
      },
    ],
    historia: {
      texto: 'En el siglo XIII, Nasir al-Din al-Tusi ordenó en su Tratado del cuadrilátero las relaciones de senos de la trigonometría plana y esférica, heredadas de la astronomía. Su pregunta sigue viva en cada triángulo oblicuángulo: ¿qué datos bastan para reconstruir la figura? A veces dos lados y un ángulo dejan dos respuestas posibles.',
      pregunta: '¿Tres datos bastan siempre para dibujar un solo triángulo?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Nasir al-Din al-Tusi», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Tusi_Nasir/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'torre-rumbos': ['rumbos', 'ley-de-cosenos'],
      'cosenos-libre': ['ley-de-cosenos'],
      'compas-libre': ['caso-ambiguo'],
      'viaje-libre': ['rumbos', 'ley-de-cosenos'],
    },
  };
});
