/*
 * Generador «Leyes del triángulo oblicuángulo»: la práctica de las seis ideas de trigonometria.triangulos-oblicuangulos
 * (contenido/teoria/trigonometria/triangulos-oblicuangulos.js). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['trig-leyes-triangulo']) y en Node (require). No usa ningún motor: los lados y los
 * ángulos salen de ángulos notables (con la convención del examen para 16°, 37°, 53° y 74°) y se escriben exactos.
 *
 * Propuesta: docs/etapa18/propuesta-trigonometria.md §7. Los casos son los mismos constructores de «Ahora tú» de la unidad,
 * copiados aquí con herramienta (la teoría no se carga en la pantalla de práctica): una sola fuente de casos, con otras
 * semillas. Aquí cada caso da hasta cinco opciones (TOPE_OPC) y se eligen tres o cuatro errores.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; generar(semilla, { tipo }) uno solo; sin nada, las seis ideas con el mismo peso.
 *   ley-de-senos            ls-lado (1) un lado con su pareja · ls-ala (2) dos ángulos y el lado entre ellos · ls-razon (3)
 *   caso-ambiguo            ca-cuantos (1) cuántos triángulos · ca-segundo (2) el otro valor de B · ca-unico (3) cuál sirve
 *   ley-de-cosenos          lc-lado (1) · lc-angulo (2) con los tres lados · lc-forma (3) a² = b² + c² ± k·bc
 *   que-ley                 ql-cual (1) qué ley usan los datos · ql-altura (2) la altura entre dos notables · ql-examen (3)
 *   proyecciones-tangentes  pt-proy (1) c = a cos B + b cos A · pt-tan (2) ley de tangentes · pt-forma (3) expresiones
 *   rumbos                  ru-angulo (1) ángulo entre dos rumbos · ru-rumbo (2) regreso o giro · ru-distancia (3)
 *
 * Colores de la unidad: los ángulos en carmín (ang, h), el lado a en naranja (a, o) y el lado b en turquesa (b, i); sin verde.
 * Datos: las leyes de la idea y los valores notables; nunca el paso hecho ni la respuesta.
 * Errores: todos son hipótesis de aula. LS-INVERSA es el TR23 y LC-SIGNO el TR24 de
 * docs/investigacion/trigonometria-ideas-erroneas.md, que los deja sin estudio; los TO-* de
 * docs/investigacion/etapas-17-20/trigonometria.triangulos-oblicuangulos.md también son hipótesis.
 * Cuentas comprobadas aparte con plantillas/trig-leyes-triangulo/juez.js (no usa este generador ni la unidad): casos.json y
 * generador.test.js. La práctica no pregunta los ítems de la prueba del curso (tri-09, tri-10): ver FUERA.
 *
 * NO SE EDITA A MANO lo que va entre «Copiado de la unidad» y «CASOS (fin)»: se vuelve a copiar de la unidad.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'trig-leyes-triangulo';

  // ======================= Copiado de la unidad (herramienta: SCRATCH/extraer.js) =======================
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
  const TOPE_OPC = 5;
  function azar(sem) {
    let q = (sem * 2654435761 + 12345) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }


  const LS = junto([frac(aa, ['sen ', AA]), ' = ', frac(bb, ['sen ', BB]), ' = ', frac(cc, ['sen ', CC])]);
  const LS_DATO = [LS, ' (ley de senos).'];
  const SUMA180 = 'Los ángulos de un triángulo suman 180°.';
  const LC = junto([sup2(aa), ' = ', sup2(bb), ' + ', sup2(cc), ' − 2', bb, cc, ' cos ', AA]);
  const LC_DATO = ['Ley de cosenos: ', LC, '.'];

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

  // ======================= Formato «predicciones» =======================
  const VARS = { ang: { nombre: 'el ángulo', color: 'h' }, a: { nombre: 'el lado a', color: 'o' }, b: { nombre: 'el lado b', color: 'i' } };
  const CLAVE = { 'c-h': 'ang', 'c-o': 'a', 'c-i': 'b' };
  const conPar = t => (/[+−·/]/.test(t.trim()) || (/ /.test(t.trim()) && !/^(sen|cos|tan) \S+$/.test(t.trim())) ? `(${t})` : t);
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x === null || x === undefined ? '' : typeof x === 'object'
    ? (x.frac ? `${conPar(plano(x.frac[0]))}/${conPar(plano(x.frac[1]))}` : x.sup ? `${plano(x.sup[0])}²` : x.raiz ? `√(${plano(x.raiz)})`
      : x.negrita ? plano(x.negrita) : String(x.t)) : String(x)).replace(/\u00a0/g, ' ');
  // Los nodos de la unidad, como tramos de la práctica: textos y variables de color.
  function tramos(x) {
    const out = [];
    const ir = y => {
      if (Array.isArray(y)) y.forEach(ir);
      else if (y === null || y === undefined) return;
      else if (typeof y === 'string' || typeof y === 'number') out.push(String(y).replace(/\u00a0/g, ' '));
      else if (y.v) out.push(P.v(CLAVE[y.v] || 'ang', plano(y.t)));
      else if (y.negrita) ir(y.negrita);
      else if (y.sup) { ir(y.sup[0]); out.push('²'); }
      else out.push(plano(y));
    };
    ir(x);
    return out;
  }
  const ENUN = 'Con las leyes de los Datos; el dibujo, si lo haces, no tiene que estar a escala.';
  const CONSTRUIR = {
    'ls-lado': casoLsLado, 'ls-ala': casoLsAla, 'ls-razon': casoLsRazon,
    'ca-cuantos': casoCaCuantos, 'ca-segundo': casoCaSegundo, 'ca-unico': casoCaUnico,
    'lc-lado': casoLcLado, 'lc-angulo': casoLcAngulo, 'lc-forma': casoLcForma,
    'ql-cual': casoQlCual, 'ql-altura': casoQlAltura, 'ql-examen': casoQlExamen,
    'pt-proy': casoPtProy, 'pt-tan': casoPtTan, 'pt-forma': casoPtForma,
    'ru-angulo': casoRuAngulo, 'ru-rumbo': casoRuRumbo, 'ru-distancia': casoRuDistancia,
  };
  const TIPOS_POR_IDEA = {
    'ley-de-senos': ['ls-lado', 'ls-ala', 'ls-razon'],
    'caso-ambiguo': ['ca-cuantos', 'ca-segundo', 'ca-unico'],
    'ley-de-cosenos': ['lc-lado', 'lc-angulo', 'lc-forma'],
    'que-ley': ['ql-cual', 'ql-altura', 'ql-examen'],
    'proyecciones-tangentes': ['pt-proy', 'pt-tan', 'pt-forma'],
    rumbos: ['ru-angulo', 'ru-rumbo', 'ru-distancia'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): de menos a más, las seis ideas.
  const PAPEL = { 'papel-1': 'ls-lado', 'papel-2': 'ca-cuantos', 'papel-3': 'lc-lado', 'papel-4': 'ql-altura', 'papel-5': 'pt-proy',
    'papel-6': 'ru-angulo', 'papel-7': 'lc-angulo', 'papel-8': 'ru-distancia' };
  // Ítems de la prueba del curso (tri-09, tri-10): los datos que la práctica no pregunta.
  const FUERA = [{ A: 30, a: 5, b: 8 }, { A: 30, a: 5, b: 6 }, { b: 7, c: 15, A: 60 }, { b: 10, c: 16, A: 60 }];
  const datosDe = t => { const d = {}; for (const m of t.matchAll(/\b([ABCabc]) = (\d+(?:,\d+)?)(?![\d√])/g)) d[m[1]] = +m[2].replace(',', '.'); return d; };
  const esFuera = t => { const d = datosDe(t); return FUERA.some(x => Object.keys(x).every(k => d[k] === x[k])); };

  // Para que la correcta no se adivine: ni la «central» (la que más rasgos comparte con las demás) ni, si se puede, la
  // mayor o la menor. Valor aproximado de un texto («5√3 − 5», «2√3/5», «120°»); NaN si no es un número.
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  const esCentral = ts => { const sc = ts.map(a => ts.reduce((t, b) => t + dist(a, b), 0)), m = Math.min(...sc); return sc[0] === m && sc.filter(x => x === m).length === 1; };
  function valorTxt(t) {
    let s = String(t).replace(/≈.*$/, '').replace(/\b(cm|km|m)\b|°/g, '').replace(/−/g, '-').replace(/,/g, '.').trim();
    s = s.replace(/(\d)√(\d+)/g, '$1*Math.sqrt($2)').replace(/√(\d+)/g, 'Math.sqrt($1)');
    if (!s || !/^[\d\s.+\-*/()Mathsqrt]+$/.test(s)) return NaN;
    try { return Function(`return (${s})`)(); } catch (e) { return NaN; }
  }
  const esExtremo = ts => { const v = ts.map(valorTxt); return v.every(Number.isFinite) && (v[0] === Math.max(...v) || v[0] === Math.min(...v)); };
  function elegir(ok, errores, rng) {
    const todos = [];
    for (const k of [3, 4]) {
      const rec = (i, act) => { if (act.length === k) { todos.push(act); return; } for (let j = i; j < errores.length; j++) rec(j + 1, act.concat([errores[j]])); };
      rec(0, []);
    }
    const sinFuga = c => !esCentral([ok, ...c.map(e => e.texto)]), sinExtremo = c => !esExtremo([ok, ...c.map(e => e.texto)]);
    const ambos = todos.filter(c => sinFuga(c) && sinExtremo(c)), buenos = ambos.length ? ambos : todos.filter(sinFuga);
    const lista = buenos.length ? buenos : todos;
    return lista.length ? lista[rng.entero(0, lista.length - 1)].slice() : errores.slice();
  }

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && !o.tipo && PAPEL[String(semilla)];
    const tipo = o.tipo && CONSTRUIR[o.tipo] ? o.tipo : forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const rr = azar(rng.entero(0, 2147483646));
    for (let intento = 0; intento < 500; intento++) {
      const c = CONSTRUIR[tipo](rr);
      if (!c || c.opciones.length < 4) continue;
      const preg = plano(c.pregunta);
      if (esFuera(preg)) continue;
      const ok = c.opciones.find(x => x.correcta);
      const errores = c.opciones.filter(x => !x.correcta).map(x => ({ id: x.error, clave: x.texto, texto: x.texto, explicacion: plano(x.siFuera), respaldo: 'hipotesis', fuente: null }));
      const elegidos = elegir(ok.texto, errores, rng);
      let alternativas;
      try { alternativas = P.armarTexto({ correcta: { clave: ok.texto, texto: ok.texto }, errores: elegidos, rng, total: 5 }); } catch (e) { continue; }
      if (alternativas.length < 4) continue;
      const pregunta = tramos(c.pregunta), solucion = [tramos(c.solucion.texto), tramos(c.solucion.ecuacion)];
      const usadas = new Set();
      for (const linea of [pregunta, ...solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
      return {
        id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
        enunciado: [ENUN], pregunta, datos: c.datos.map(plano), alternativas, solucion,
        respuesta: { valor: ok.texto, unidad: '' },
        _datos: { idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo], pregunta: preg },
      };
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo}`);
  }

  return { id: ID, titulo: 'Leyes del triángulo oblicuángulo', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
