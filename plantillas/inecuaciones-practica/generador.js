/*
 * Generador «Inecuaciones»: la práctica de las cinco ideas de algebra.inecuaciones
 * (contenido/teoria/algebra/inecuaciones.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['inecuaciones-practica']) y en Node (require). No usa ningún motor ni el código de la teoría: el
 * signo de cada tramo y los conjuntos se calculan aquí.
 *
 * Propuesta: docs/etapa11/propuesta-algebra.md §7. Contextos como en la teoría (la vendedora, el parque, la imprenta), con
 * valores de problema, sin fuente.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las cinco con el mismo peso.
 *   lineales         despejar (1) · dos-lados (2) · fracciones (2) · doble (3)
 *   sistemas         comun (1) · contar (2) · minimo (2; San Marcos 2020-I) · entero-unico (3; San Marcos 2019-I y 2019-II)
 *   cuadraticas      factorizada (1) · desarrollada (2) · sin-raices (2) · k-positivo (3; San Marcos 2019-II y 2021)
 *   puntos-criticos  tres (1) · par (2) · invertido (2) · enteros (3; San Marcos 2023-I)
 *   fraccionarias    una-lineal (1) · dos-arriba (2) · restando (2) · enteros (3; San Marcos 2025-I)
 *
 * Notación del curso: intervalos ⟨a; b⟩ y [a; b], ∪, ∅ y ℝ; superíndices Unicode y el signo menos «−». Colores, solo en la
 * solución: la incógnita y el conjunto solución violeta (x: f), los coeficientes naranja (c: o), los puntos críticos
 * turquesa (p: i). Ni carmín ni verde.
 * Datos (contrato, punto 13): las propiedades de la desigualdad, la ley de signos, Δ y la regla de la cuadrática, el
 * denominador que no vale 0; nunca el paso hecho ni la respuesta.
 * Errores: los códigos de la teoría. AL19 y AL21 (parciales) y AL20 y AL16 (hipótesis) con la fuente del catálogo de ideas
 * erróneas; los TAL-* son hipótesis de diseño de la teoría. De todos los errores de un problema van 3 o 4, elegidos para que
 * la correcta no sea la central ni, si es un número, un extremo. Cada explicación empieza por lo que el alumno hizo bien y
 * dice lo que da su error. La práctica no repite ninguna Predice de la unidad (−2x > 8; 2x + 3 > 7 y 3x − 1 ≤ 17; x² < 9;
 * (x + 2)(x − 1)²(x − 3); (x − 1)/(x + 2) ≥ 0).
 * Cuentas comprobadas con un recálculo propio en generador.test.js (una grilla fina de números) y casos.json.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'inecuaciones-practica';
  const TEO = 'contenido/teoria/algebra/inecuaciones.js';
  const CAT = 'docs/investigacion/algebra-funciones-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const SUP = { 2: '²', 3: '³' };
  function poli(cs) {
    const g = cs.length - 1, out = [];
    cs.forEach((c, i) => { if (c) { const e = g - i, m = Math.abs(c), lit = e === 0 ? '' : e === 1 ? 'x' : 'x' + SUP[e], cuerpo = `${m === 1 && lit ? '' : f(m)}${lit}`; out.push(out.length ? ` ${c < 0 ? '−' : '+'} ${cuerpo}` : `${c < 0 ? '−' : ''}${cuerpo}`); } });
    return out.join('') || '0';
  }
  const lin = (a, b) => poli([a, b]);
  const mon = a => `${a === 1 ? '' : a === -1 ? '−' : f(a)}x`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = mcd(Math.abs(n), d) || 1; n /= g; d /= g; return d === 1 ? f(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; };
  const fac = ({ r, m }) => (r === 0 ? (m > 1 ? `x${SUP[m]}` : 'x') : `(x ${r > 0 ? '−' : '+'} ${f(Math.abs(r))})${m > 1 ? SUP[m] : ''}`);
  const prodTxt = (l, sg = 1) => `${sg < 0 ? '−' : ''}${[...l.filter(k => k.r === 0), ...l.filter(k => k.r !== 0)].map(fac).join('')}`;
  const VUELTA = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, OPUESTA = { '<': '≥', '>': '≤', '≤': '>', '≥': '<' }, ESTRICTA = { '<': '≤', '>': '≥', '≤': '<', '≥': '>' };
  const conIgual = rel => rel === '≤' || rel === '≥';
  const CMP = { '<': z => z < 0, '>': z => z > 0, '≤': z => z <= 0, '≥': z => z >= 0 };
  const bd = x => (typeof x === 'string' ? x : f(x));
  const trozo = I => (I.a !== null && I.b !== null && I.a === I.b ? `{${bd(I.a)}}` : `${I.a === null ? '⟨−∞' : (I.ca ? '[' : '⟨') + bd(I.a)}; ${I.b === null ? '+∞⟩' : bd(I.b) + (I.cb ? ']' : '⟩')}`);
  const conj = l => (!l.length ? '∅' : l.length === 1 && l[0].a === null && l[0].b === null ? 'ℝ' : l.map(trozo).join(' ∪ '));
  const ivRel = (rel, k) => trozo(rel === '<' ? { a: null, b: k } : rel === '≤' ? { a: null, b: k, cb: true } : rel === '>' ? { a: k, b: null } : { a: k, ca: true, b: null });
  // Signo por tramos de sg·N(x)/D(x) (N, D: [{ r, m }]) y el conjunto donde cumple rel 0.
  const val = (num, den, sg, x) => sg * num.reduce((p, k) => p * (x - k.r) ** k.m, 1) / den.reduce((p, k) => p * (x - k.r) ** k.m, 1);
  function resolver(num, den, sg, rel) {
    const C = [...new Set([...num, ...den].map(k => k.r))].sort((a, b) => a - b), it = [];
    const med = (a, b) => (a === null ? (b === null ? 0 : b - 1) : b === null ? a + 1 : (a + b) / 2);
    for (let i = 0; i <= C.length; i++) {
      const a = i ? C[i - 1] : null, b = i < C.length ? C[i] : null;
      it.push({ s: true, a, b, ok: CMP[rel](val(num, den, sg, med(a, b))) });
      if (b !== null) it.push({ s: false, c: b, ok: conIgual(rel) && !den.some(k => k.r === b) });
    }
    const out = []; let cur = null;
    for (const x of it) {
      if (!x.ok) { if (cur) out.push(cur); cur = null; continue; }
      if (x.s) { if (cur && cur.b === x.a && x.a !== null) { cur.b = x.b; cur.cb = false; } else { if (cur) out.push(cur); cur = { a: x.a, b: x.b, ca: false, cb: false }; } }
      else if (cur && cur.b === x.c) cur.cb = true; else { if (cur) out.push(cur); cur = { a: x.c, ca: true, b: x.c, cb: true }; }
    }
    if (cur) out.push(cur);
    return out;
  }
  const S = (num, den, sg, rel) => conj(resolver(num, den, sg, rel));

  const VARS = { x: { nombre: 'la incógnita o el conjunto solución', color: 'f' }, c: { nombre: 'el coeficiente', color: 'o' }, p: { nombre: 'el punto crítico', color: 'i' } };
  const Tx = t => v('x', t), Tc = t => v('c', t), Tp = t => v('p', t);

  // ---- Errores ----
  const DOC = { AL19: 'parcial', AL21: 'parcial', AL20: 'hipotesis', AL16: 'hipotesis' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valor, explicar, u = '') => (Number.isFinite(valor) ? Object.assign({ id, valor, texto: f(valor) + (u ? ` ${u}` : ''), explicacion: explicar(f(valor) + (u ? ` ${u}` : '')) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    sumar: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones',
    positivo: 'Multiplicar o dividir los dos lados entre un positivo conserva el sentido',
    negativo: 'Multiplicar o dividir los dos lados entre un negativo invierte el sentido: < pasa a >, y ≤ pasa a ≥',
    intervalo: 'Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra',
    entero: 'Los enteros son …, −2, −1, 0, 1, 2, …',
    comun: 'Un sistema se cumple donde se cumplen todas sus inecuaciones a la vez',
    trinomio: '(x + m)(x + n) = x² + (m + n)x + mn',
    cuadratica: 'Con a > 0, ax² + bx + c es negativa entre raíces y positiva fuera; con a < 0, al revés',
    delta: 'Δ = b² − 4ac; si Δ < 0, ax² + bx + c tiene siempre el signo de a',
    cuadrado: 'Un número al cuadrado nunca es negativo; vale 0 solo si el número es 0',
    signos: 'Un producto es positivo si tiene una cantidad par de factores negativos, y negativo si es impar',
    par: 'Un factor con exponente par no cambia de signo al cruzar su cero',
    menosUno: 'r − x = −(x − r)',
    cociente: 'Un cociente es positivo si arriba y abajo tienen el mismo signo, y negativo si no',
    denominador: 'Una fracción no existe donde su denominador vale 0',
    restaUno: 'a/b − 1 = (a − b)/b',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    lineales: ['despejar', 'dos-lados', 'fracciones', 'doble'],
    sistemas: ['comun', 'contar', 'minimo', 'entero-unico'],
    cuadraticas: ['factorizada', 'desarrollada', 'sin-raices', 'k-positivo'],
    'puntos-criticos': ['tres', 'par', 'invertido', 'enteros4'],
    fraccionarias: ['una-lineal', 'dos-arriba', 'restando', 'enteros5'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    despejar: 1, 'dos-lados': 2, fracciones: 2, doble: 3,
    comun: 1, contar: 2, minimo: 2, 'entero-unico': 3,
    factorizada: 1, desarrollada: 2, 'sin-raices': 2, 'k-positivo': 3,
    tres: 1, par: 2, invertido: 2, enteros4: 3,
    'una-lineal': 1, 'dos-arriba': 2, restando: 2, enteros5: 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'despejar', 'papel-2': 'comun', 'papel-3': 'factorizada', 'papel-4': 'tres', 'papel-5': 'una-lineal',
    'papel-6': 'minimo', 'papel-7': 'k-positivo', 'papel-8': 'enteros5' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 4 (o 3) con los que la correcta no queda en el centro ni, si es un número, en un extremo.
  // La misma distancia que mide nucleo/probar-generador.js (probarFugas).
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegirErrores(rng, correcta, errores, numero) {
    const vistos = new Set([correcta.texto]), pool = [];
    for (const x of rng.barajar(errores)) if (!vistos.has(x.texto)) { vistos.add(x.texto); pool.push(x); }
    const bueno = sub => {
      const al = [correcta, ...sub], sc = al.map(a => al.reduce((t, b) => t + distancia(a.texto, b.texto), 0));
      const min = Math.min(...sc);
      if (sc[0] === min && sc.filter(x => x === min).length === 1) return false;
      if (numero) { const vs = al.map(a => a.valor); if (correcta.valor === Math.max(...vs) || correcta.valor === Math.min(...vs)) return false; }
      return true;
    };
    for (const k of [4, 3]) for (const sub of subconjuntos(pool, Math.min(k, pool.length))) if (sub.length >= 3 && bueno(sub)) return sub;
    return null;
  }
  function cerrar(rng, semilla, tipo, o) {
    let alternativas, respuesta;
    if (typeof o.correcta === 'string') {
      const errores = elegirErrores(rng, { texto: o.correcta }, o.errores.filter(Boolean), false);
      if (!errores) return null;
      alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores, rng });
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: o.unidad || '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta);
      const errores = elegirErrores(rng, { texto: f(o.correcta), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => f(x) + (o.unidad ? ` ${o.unidad}` : '') });
      respuesta = { valor: o.correcta, unidad: o.unidad || '' };
    }
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta,
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }
  const noCero = (rng, a, b) => { let x = 0; while (x === 0) x = rng.entero(a, b); return x; };
  const relAzar = rng => rng.elegir(['<', '>', '≤', '≥']);
  const PREG_CONJ = ['¿Qué conjunto de números la cumple?'];

  // ======================= Idea 1: inecuación lineal =======================
  function despejar(rng) {
    const a = (rng.entero(0, 2) ? -1 : 1) * rng.entero(2, 6), k = rng.entero(-6, 6), b = noCero(rng, -9, 9), c = a * k + b, rel = relAzar(rng);
    const rf = a > 0 ? rel : VUELTA[rel];
    if (a === -2 && c - b === 8) return null;   // la predicción
    return {
      enunciado: [`La inecuación es ${lin(a, b)} ${rel} ${f(c)}.`], pregunta: PREG_CONJ,
      datos: [D.sumar, D.positivo, D.negativo, D.intervalo], correcta: ivRel(rf, k),
      errores: [
        et(a < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO', ivRel(VUELTA[rf], k), t => `Bien dividir entre ${f(a)}: el borde es ${f(k)}. Pero ${a < 0 ? 'es negativo y el sentido se invierte' : 'es positivo y el sentido se queda'}; ${t} no.`),
        et('TAL-BORDE', ivRel(ESTRICTA[rf], k), t => `Bien el borde ${f(k)} y el sentido. Pero ${conIgual(rel) ? 'hay igual y el borde entra' : 'la desigualdad es estricta y el borde no entra'}; ${t} no.`),
        a < 0 && k ? et('TAL-SIGNO-DIV', ivRel(rel, -k), t => `Bien quitar el ${f(b)}. Pero ${f(c - b)} entre ${f(a)} da ${f(k)} y el sentido se invierte; ${t} no.`) : null,
        et('AL16', ivRel(rf, fr(c + b, a)), t => `Bien dividir entre ${f(a)}. Pero el ${f(b)} cambia de signo al pasar: queda ${f(c - b)}, no ${f(c + b)}; ${t} no.`),
      ],
      solucion: [[`Se ${b > 0 ? 'resta' : 'suma'} ${f(Math.abs(b))}: ${mon(a)} ${rel} ${f(c - b)}.`], ['Se divide entre ', Tc(f(a)), `${a < 0 ? ', invirtiendo el sentido' : ''}: `, Tx(ivRel(rf, k)), '.']],
      _datos: { a, b, c, rel },
    };
  }
  function dosLados(rng) {
    const a1 = rng.entero(1, 6), a2 = rng.entero(1, 7);
    if (a1 === a2) return null;
    const a = a1 - a2, k = rng.entero(-5, 6), b1 = rng.entero(-9, 9), b2 = a * k + b1, rel = relAzar(rng), rf = a > 0 ? rel : VUELTA[rel];
    return {
      enunciado: [`La inecuación es ${lin(a1, b1)} ${rel} ${lin(a2, b2)}.`], pregunta: PREG_CONJ,
      datos: [D.sumar, D.positivo, D.negativo, D.intervalo], correcta: ivRel(rf, k),
      errores: [
        et(a < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO', ivRel(VUELTA[rf], k), t => `Bien llegar a ${mon(a)} ${rel} ${f(b2 - b1)}. Pero ${f(a)} es ${a < 0 ? 'negativo: el sentido se invierte' : 'positivo: el sentido se queda'}; ${t} no.`),
        et('TAL-BORDE', ivRel(ESTRICTA[rf], k), t => `Bien el borde ${f(k)}. Pero ${conIgual(rel) ? 'con igual entra' : 'con desigualdad estricta no entra'}; ${t} no.`),
        et('TAL-SUMA-X', ivRel(rel, fr(b2 - b1, a1 + a2)), t => `Bien pasar los números. Pero ${mon(a2)} se resta en los dos lados, no se suma: ${t} no.`),
        et('AL16', ivRel(rf, fr(b2 + b1, a)), t => `Bien juntar las x. Pero el ${f(b1)} cambia de signo al pasar; así sale ${t}, que no es.`),
      ],
      solucion: [[`Se juntan las x a la izquierda: ${mon(a)} ${rel} ${f(b2 - b1)}.`], ['Se divide entre ', Tc(f(a)), `${a < 0 ? ', invirtiendo el sentido' : ''}: `, Tx(ivRel(rf, k)), '.']],
      _datos: { a1, b1, a2, b2, rel },
    };
  }
  function fracciones(rng) {
    const [p, q] = rng.elegir([[2, 3], [3, 4], [4, 5], [5, 6]]), [m, n] = rng.entero(0, 1) ? [p, q] : [q, p], L = p * q, s = n - m;
    const c = noCero(rng, -3, 3), rel = relAzar(rng), rf = s > 0 ? rel : VUELTA[rel], k = s * c * L;
    return {
      enunciado: [`La inecuación es x/${m} − x/${n} ${rel} ${f(c)}.`], pregunta: PREG_CONJ,
      datos: [D.positivo, D.negativo, `${L} es múltiplo de ${m} y de ${n}`, D.intervalo], correcta: ivRel(rf, k),
      errores: [
        et(s < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO', ivRel(VUELTA[rf], k), t => `Bien multiplicar por ${L}. Pero ${s < 0 ? 'queda −x: al despejar se invierte' : 'queda x: no hay nada que invertir'}; ${t} no.`),
        et('TAL-MULTIPLICA-UNO', ivRel(rf, s * c), t => `Bien multiplicar las fracciones por ${L}. Pero el ${f(c)} también se multiplica; ${t} no.`),
        et('TAL-SUMA-DEN', ivRel(m - n > 0 ? rel : VUELTA[rel], c * (m - n)), t => `Bien querer juntar las fracciones. Pero x/${m} − x/${n} no es x/${f(m - n)}; así sale ${t}.`),
        et('TAL-BORDE', ivRel(ESTRICTA[rf], k), t => `Bien el borde ${f(k)}. Pero ${conIgual(rel) ? 'con igual entra' : 'no entra'}; ${t} no.`),
      ],
      solucion: [[`Por ${L}: ${mon(n)} − ${mon(m)} ${rel} ${f(c * L)}, o sea ${mon(s)} ${rel} ${f(c * L)}.`], ['Se despeja: ', Tx(ivRel(rf, k)), '.']],
      _datos: { m, n, c, rel },
    };
  }
  function doble(rng) {
    const q = rng.entero(1, 6), d = rng.entero(2, 4), u = rng.entero(-5, 3), w = u + rng.entero(2, 6), R = q - d * u, L1 = q - d * w;
    const r1 = rng.elegir(['<', '≤']), r2 = rng.elegir(['<', '≤']), T = (a, ca, b, cb) => trozo({ a, ca, b, cb });
    return {
      enunciado: [`La inecuación es ${f(L1)} ${r1} ${q} − ${d}x ${r2} ${f(R)}.`], pregunta: PREG_CONJ,
      datos: [D.sumar, D.negativo, D.intervalo], correcta: T(u, r2 === '≤', w, r1 === '≤'),
      errores: [
        r1 !== r2 ? et('AL20', T(u, r1 === '≤', w, r2 === '≤'), t => `Bien los bordes ${f(u)} y ${f(w)}. Pero al dividir entre −${d} se invierten las dos desigualdades; ${t} no.`) : null,
        et('TAL-SIGNO-DIV', T(-w, r1 === '≤', -u, r2 === '≤'), t => `Bien restar ${q} en los tres miembros. Pero se divide entre −${d}, no entre ${d}; ${t} no.`),
        et('TAL-UN-MIEMBRO', T(fr(-R, d), r2 === '≤', fr(-L1, d), r1 === '≤'), t => `Bien dividir entre −${d} e invertir. Pero el ${q} se resta en los tres miembros; ${t} no.`),
        et('TAL-BORDE', T(u, r2 !== '≤', w, r1 !== '≤'), t => `Bien los bordes ${f(u)} y ${f(w)}. Pero cada uno entra solo si su desigualdad tiene igual; ${t} no.`),
      ],
      solucion: [[`Se resta ${q}: ${f(L1 - q)} ${r1} −${d}x ${r2} ${f(R - q)}.`], [`Se divide entre −${d}, invirtiendo: `, Tx(T(u, r2 === '≤', w, r1 === '≤')), '.']],
      _datos: { q, d, L1, R, r1, r2 },
    };
  }

  // ======================= Idea 2: dos condiciones a la vez =======================
  const cond = (rng, k, rf, neg) => { const a = (neg ? -1 : 1) * rng.entero(2, 5), b = rng.entero(-6, 6), rel = a > 0 ? rf : VUELTA[rf]; return { a, b, c: a * k + b, rel, rf, k, txt: `${lin(a, b)} ${rel} ${f(a * k + b)}` }; };
  function comun(rng) {
    const k1 = rng.entero(-4, 3), k2 = k1 + rng.entero(2, 6), A = cond(rng, k1, rng.elegir(['>', '≥']), false), B = cond(rng, k2, rng.elegir(['<', '≤']), rng.entero(0, 1) === 1);
    const I = { a: k1, ca: A.rf === '≥', b: k2, cb: B.rf === '≤' };
    return {
      enunciado: [`El sistema es ${A.txt} y ${B.txt}.`], pregunta: PREG_CONJ,
      datos: [D.comun, D.sumar, D.positivo, D.negativo, D.intervalo], correcta: trozo(I),
      errores: [
        et('TAL-O', 'ℝ', t => `Bien resolver cada una. Pero se piden las dos a la vez, no una u otra: juntarlas da ${t}.`),
        et('TAL-UNA-CONDICION', ivRel(A.rf, k1), t => `Bien resolver la primera, ${t}. Pero también se pide la segunda.`),
        et('TAL-UNA-CONDICION', ivRel(B.rf, k2), t => `Bien resolver la segunda, ${t}. Pero también se pide la primera.`),
        B.a < 0 ? et('AL20', ivRel(VUELTA[B.rf], k2), t => `Bien la primera. Pero en la segunda se divide entre ${f(B.a)} y el sentido se invierte; ${t} no.`) : null,
        et('TAL-BORDE', trozo({ a: k1, ca: !I.ca, b: k2, cb: !I.cb }), t => `Bien los bordes ${f(k1)} y ${f(k2)}. Pero cada uno entra solo si su desigualdad tiene igual; ${t} no.`),
      ],
      solucion: [[`Una da x ${A.rf} ${f(k1)}; la otra, x ${B.rf} ${f(k2)}.`], ['Las dos a la vez: ', Tx(trozo(I)), '.']],
      _datos: { A: [A.a, A.b, A.c, A.rel], B: [B.a, B.b, B.c, B.rel] },
    };
  }
  function contar(rng) {
    const k1 = rng.entero(-5, 4), k2 = k1 + rng.entero(3, 8), A = cond(rng, k1, rng.elegir(['>', '≥']), rng.entero(0, 2) === 0), B = cond(rng, k2, rng.elegir(['<', '≤']), rng.entero(0, 2) === 0);
    const n = k2 - k1 + 1 - (A.rf === '>' ? 1 : 0) - (B.rf === '<' ? 1 : 0);
    if (A.txt === '2x + 3 > 7') return null;   // la predicción
    return {
      enunciado: [`El sistema es ${A.txt} y ${B.txt}.`], pregunta: ['¿Cuántos números enteros cumplen las dos a la vez?'],
      datos: [D.comun, D.sumar, D.positivo, D.negativo, D.entero], correcta: n,
      errores: [
        en('TAL-BORDE', k2 - k1 + 1, t => `Bien contar de ${f(k1)} a ${f(k2)}. Pero un borde con < o > no entra; ${t} no.`),
        en('TAL-BORDE', k2 - k1 - 1, t => `Bien dejar fuera un borde estricto. Pero un borde con ≤ o ≥ entra; ${t} no.`),
        en('TAL-RESTA-BORDES', k2 - k1, t => `Bien hallar ${f(k1)} y ${f(k2)}. Pero restarlos da ${t}, que no cuenta los enteros uno por uno.`),
        en('TAL-PIDE', k2, t => `Bien resolver las dos. Pero ${t} es el borde de arriba, no la cantidad de enteros.`),
        en('TAL-PIDE', k2 - k1 + 3, t => `Bien que hay que contar. Pero ${t} cuenta también enteros que no cumplen una de las dos.`),
      ],
      solucion: [[`Las dos dan x ${A.rf} ${f(k1)} y x ${B.rf} ${f(k2)}.`], ['Los enteros de esa parte son ', Tx(f(n)), '.']],
      _datos: { A: [A.a, A.b, A.c, A.rel], B: [B.a, B.b, B.c, B.rel] },
    };
  }
  function minimo(rng) {
    if (rng.entero(0, 1)) {
      const F = rng.elegir([600, 750, 800, 900, 1000, 1200]), p = rng.elegir([12, 15, 20, 25, 30]), q0 = rng.entero(12, 50), resto = rng.elegir([0, 0, rng.entero(1, p - 1)]);
      const G = F + p * q0 + resto, mas = rng.entero(0, 2) > 0, n = mas || resto ? q0 + 1 : q0;
      return {
        enunciado: [`Una vendedora gana S/ ${F} al mes más S/ ${p} por cada licuadora que vende.`], pregunta: [`¿Cuántas licuadoras debe vender como mínimo para ganar ${mas ? 'más de' : 'por lo menos'} S/ ${G}?`],
        datos: [`Lo que gana = S/ ${F} + S/ ${p} por cada licuadora vendida`, D.entero], correcta: n,
        errores: [
          en('TAL-REDONDEA', n - 1, t => `Bien plantear ${F} + ${p}x. Pero con ${t} gana S/ ${F + p * (n - 1)}, que no alcanza.`),
          en('TAL-OLVIDA-FIJO', Math.ceil(G / p), t => `Bien dividir entre ${p}. Pero ya tiene S/ ${F} fijos; ${t} es de más.`),
          en('TAL-SUMA-FIJO', Math.ceil((G + F) / p), t => `Bien tener en cuenta el fijo. Pero se resta de ${G}, no se suma; ${t} no.`),
          en('TAL-REDONDEA', n + 1, t => `Bien pasar el borde. Pero con ${n} ya alcanza; ${t} no es el mínimo.`),
        ],
        solucion: [[`${F} + ${p}x ${mas ? '>' : '≥'} ${G} da x ${mas ? '>' : '≥'} ${fr(G - F, p)}.`], ['El menor entero que cumple: ', Tx(f(n)), '.']],
        _datos: { F, p, G, mas },
      };
    }
    const F = rng.entero(5, 15), p = rng.entero(3, 8), G = rng.entero(30, 80), n = Math.floor((G - F) / p);
    if ((G - F) % p === 0 || n < 3) return null;
    return {
      enunciado: [`Rosa tiene S/ ${G} para el parque: la entrada cuesta S/ ${F} y cada juego, S/ ${p}.`], pregunta: ['¿Cuántos juegos puede usar como máximo?'],
      datos: [`Lo que gasta = S/ ${F} + S/ ${p} por cada juego`, D.entero], correcta: n,
      errores: [
        en('TAL-REDONDEA', n + 1, t => `Bien plantear ${F} + ${p}x ≤ ${G}. Pero con ${t} juegos gasta S/ ${F + p * (n + 1)}, más de lo que tiene.`),
        en('TAL-OLVIDA-FIJO', Math.floor(G / p), t => `Bien dividir entre ${p}. Pero primero paga la entrada; ${t} es de más.`),
        en('TAL-SUMA-FIJO', Math.floor((G + F) / p), t => `Bien tener en cuenta la entrada. Pero se resta, no se suma; ${t} no.`),
        en('TAL-REDONDEA', n - 1, t => `Bien no pasarse. Pero con ${n} juegos gasta S/ ${F + p * n}, que le alcanza; ${t} no es el máximo.`),
      ],
      solucion: [[`${F} + ${p}x ≤ ${G} da x ≤ ${fr(G - F, p)}.`], ['El mayor entero que cumple: ', Tx(f(n)), '.']],
      _datos: { F, p, G, maximo: true },
    };
  }
  const NOMBRE = { 2: 'doble', 3: 'triple', 4: 'cuádruple', 5: 'quíntuple' };
  function enteroUnico(rng) {
    const n = rng.entero(5, 15), a1 = rng.entero(2, 5), b1 = rng.entero(1, 9), a2 = rng.entero(2, 5), b2 = rng.entero(1, 9);
    if (a1 === a2) return null;
    const c1 = a1 * (n - 1) - b1, c2 = a2 * (n + 1) + b2;
    if (c1 <= 0) return null;
    return {
      enunciado: [`Al ${NOMBRE[a1]} de un número entero se le resta ${b1} y da más de ${c1}; al ${NOMBRE[a2]} del número se le suma ${b2} y da menos de ${c2}.`], pregunta: ['¿Cuál es el número?'],
      datos: [D.comun, D.sumar, D.positivo, D.entero], correcta: n,
      errores: [
        en('TAL-BORDE', n - 1, t => `Bien hallar x > ${n - 1}. Pero con ${t} el resultado es justo ${c1}, y se pide más.`),
        en('TAL-BORDE', n + 1, t => `Bien hallar x < ${n + 1}. Pero con ${t} el resultado es justo ${c2}, y se pide menos.`),
        en('TAL-PIDE', a1 * n, t => `Bien hallar el número, ${n}. Pero ${t} es su ${NOMBRE[a1]}.`),
        en('TAL-PIDE', a1 * n - b1, t => `Bien hallar el número, ${n}. Pero ${t} es el resultado de la primera cuenta.`),
      ],
      solucion: [[`${a1}x − ${b1} > ${c1} da x > ${n - 1}; ${a2}x + ${b2} < ${c2} da x < ${n + 1}.`], ['El único entero: ', Tx(f(n)), '.']],
      _datos: { n, a1, b1, c1, a2, b2, c2 },
    };
  }

  // ======================= Idea 3: inecuación cuadrática =======================
  function cuad(rng, desarrollada) {
    const r1 = rng.entero(-6, 3), r2 = r1 + rng.entero(1, 7), sg = rng.entero(0, 2) === 0 ? -1 : 1, rel = relAzar(rng);
    if (r2 > 7 || (r1 === -3 && r2 === 3)) return null;
    const F = [{ r: r1, m: 1 }, { r: r2, m: 1 }], expr = desarrollada ? poli([sg, -sg * (r1 + r2), sg * r1 * r2]) : prodTxt(F, sg);
    return {
      enunciado: [`La inecuación es ${expr} ${rel} 0.`], pregunta: PREG_CONJ,
      datos: desarrollada ? [D.trinomio, D.cuadratica, D.intervalo] : [D.cuadratica, D.intervalo], correcta: S(F, [], sg, rel),
      errores: [
        et(sg < 0 ? 'TAL-SIGNO-A' : 'TAL-EXTERIOR', S(F, [], sg, VUELTA[rel]), t => `Bien las raíces ${f(r1)} y ${f(r2)}. Pero ${sg < 0 ? 'con a negativo los signos se invierten' : 'entre las raíces la expresión es negativa'}; ${t} no.`),
        et('TAL-BORDE', S(F, [], sg, ESTRICTA[rel]), t => `Bien el lado. Pero las raíces ${conIgual(rel) ? 'entran: ahí vale 0 y hay igual' : 'no entran: la desigualdad es estricta'}; ${t} no.`),
        et('AL19', `{${f(r1)}; ${f(r2)}}`, t => `Bien hallar las raíces. Pero ${t} son dos números sueltos donde vale 0, y se pide un conjunto de tramos.`),
        et('AL19', ivRel(rel, r2), t => `Bien la raíz ${f(r2)}. Pero hay otra, ${f(r1)}: son tres tramos; ${t} no.`),
      ],
      solucion: [[`Raíces ${f(r1)} y ${f(r2)}; a = ${f(sg)}: entre ellas es ${sg > 0 ? 'negativa' : 'positiva'}.`], ['Se toma lo que pide: ', Tx(S(F, [], sg, rel)), '.']],
      _datos: { num: F, den: [], sg, rel },
    };
  }
  const factorizada = rng => cuad(rng, false), desarrollada = rng => cuad(rng, true);
  function sinRaices(rng) {
    const h = noCero(rng, -4, 4), m = rng.entero(0, 2) === 0 ? 0 : rng.entero(1, 6), rel = relAzar(rng), cs = [1, -2 * h, h * h + m];
    const num = m ? [] : [{ r: h, m: 2 }], bien = S(num, [], 1, rel);
    const ops = ['ℝ', '∅', `{${f(h)}}`, `⟨−∞; ${f(h)}⟩ ∪ ⟨${f(h)}; +∞⟩`];
    return {
      enunciado: [`La inecuación es ${poli(cs)} ${rel} 0.`], pregunta: PREG_CONJ,
      datos: [D.delta, D.cuadrado, '(x + m)² = x² + 2mx + m²', D.intervalo], correcta: bien,
      errores: ops.map((t, i) => et(i < 2 ? 'TAL-SIN-RAICES' : 'TAL-VERTICE', t, tt => (i < 2
        ? `Bien calcular Δ = ${f(-16 * 0 + 4 * h * h - 4 * (h * h + m))}. Pero ${m ? 'la expresión es siempre positiva' : 'es un cuadrado, positivo salvo en ' + f(h)}; ${tt} no.`
        : `Bien mirar el ${f(h)}, el punto más bajo. Pero ahí vale ${f(m)}; ${tt} no.`))),
      solucion: [[m ? `Δ = ${f(-4 * m)} < 0 y a > 0: siempre positiva.` : `Es (${fac({ r: h, m: 1 }).replace(/[()]/g, '')})²: vale 0 solo en ${f(h)}.`], ['Se toma lo que pide: ', Tx(bien), '.']],
      _datos: { cs, rel },
    };
  }
  function kPositivo(rng) {
    const b = rng.elegir([4, 6, 8, 10, 12, 3, 5, 7]) * (rng.entero(0, 1) ? -1 : 1), b2 = b * b, n = Math.floor(b2 / 4) + 1;
    return {
      enunciado: [`La inecuación x² ${b < 0 ? '−' : '+'} ${f(Math.abs(b))}x + k > 0 debe cumplirse para todo número real x.`], pregunta: ['¿Cuál es el menor valor entero de k?'],
      datos: [D.delta, D.entero], correcta: n,
      errores: [
        en('TAL-BORDE', Math.floor(b2 / 4), t => `Bien plantear ${b2} − 4k < 0. Pero con k = ${t} no queda Δ < 0.`),
        en('TAL-OLVIDA-4', b2 + 1, t => `Bien pedir Δ < 0. Pero Δ = ${b2} − 4k, no ${b2} − k; ${t} no.`),
        en('TAL-DOS-A', Math.floor(b2 / 2) + 1, t => `Bien pedir Δ < 0. Pero Δ lleva 4ac, no 2ac; ${t} no.`),
        en('TAL-DELTA-SIGNO', -n, t => `Bien usar Δ. Pero se pide Δ < 0, no un k negativo; ${t} no.`),
      ],
      solucion: [[`a = 1 > 0: hace falta Δ = ${b2} − 4k < 0, o sea k > ${fr(b2, 4)}.`], ['El menor entero: ', Tx(f(n)), '.']],
      _datos: { b },
    };
  }

  // ======================= Idea 4: puntos críticos =======================
  const tres3 = rng => rng.barajar([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b);
  function signos(rng, modo) {
    const rs = tres3(rng), j = rng.entero(0, 2), rel = relAzar(rng);
    if (modo === 'invertido' && rs[1] === 0) return null;
    if (modo === 'par' && rs.join() === '-2,1,3' && j === 1) return null;   // la predicción
    const num = rs.map((r, i) => ({ r, m: modo === 'par' && i === j ? 2 : 1 })), sg = modo === 'invertido' ? -1 : 1;
    const txt = modo === 'invertido' ? `${fac(num[0])}(${f(rs[1])} − x)${fac(num[2])}` : prodTxt(num);
    const bien = S(num, [], sg, rel), sol = resolver(num, [], sg, rel);
    return {
      enunciado: [`La inecuación es ${txt} ${rel} 0.`], pregunta: PREG_CONJ,
      datos: modo === 'invertido' ? [D.menosUno, D.signos, D.negativo, D.intervalo] : modo === 'par' ? [D.signos, D.par, D.intervalo] : [D.signos, D.intervalo], correcta: bien,
      errores: [
        modo === 'par' ? et('TAL-ALTERNA', S(num.map(k => ({ r: k.r, m: 1 })), [], 1, rel), t => `Bien los puntos críticos. Pero el exponente 2 no cambia el signo al cruzar ${f(rs[j])}; ${t} no.`) : null,
        modo === 'invertido' ? et('TAL-FACTOR-INVERTIDO', S(num, [], 1, rel), t => `Bien los puntos críticos. Pero ${f(rs[1])} − x es −${fac({ r: rs[1], m: 1 })} y el sentido se invierte; ${t} no.`)
          : et('TAL-SIGNO', S(num, [], sg, OPUESTA[rel]), t => `Bien los puntos críticos. Pero a la derecha de todos el producto es positivo; ${t} es lo contrario.`),
        et('TAL-BORDE', S(num, [], sg, ESTRICTA[rel]), t => `Bien los tramos. Pero los ceros ${conIgual(rel) ? 'entran: ahí vale 0 y hay igual' : 'no entran'}; ${t} no.`),
        sol.length > 1 ? et('TAL-UN-TRAMO', trozo(sol[sol.length - 1]), t => `Bien el tramo ${t}. Pero hay otro más a la izquierda que también cumple.`) : null,
      ],
      solucion: [[`Puntos críticos ${rs.map(f).join(', ')}; a la derecha, +${modo === 'par' ? `; en ${f(rs[j])} el signo no cambia` : ''}${modo === 'invertido' ? '; se saca el menos y se invierte' : ''}.`], ['Se toma lo que pide: ', Tx(bien), '.']],
      _datos: { num, den: [], sg, rel },
    };
  }
  const tres = rng => signos(rng, 'tres'), par = rng => signos(rng, 'par'), invertido = rng => signos(rng, 'invertido');
  function enteros4(rng) {
    const r1 = rng.entero(-5, 2), r3 = r1 + rng.entero(4, 9), m = rng.entero(r1 + 1, r3 - 1), rel = rng.elegir(['<', '≤']);
    if (r3 > 9 || (r1 === -2 && m === 1 && r3 === 3)) return null;   // r3 > 9: cabe en la recta; −2, 1, 3: la predicción
    const num = [{ r: r1, m: 1 }, { r: m, m: 2 }, { r: r3, m: 1 }], n = rel === '<' ? r3 - r1 - 2 : r3 - r1 + 1;
    return {
      enunciado: [`La inecuación es ${prodTxt(num)} ${rel} 0.`], pregunta: ['¿Cuántos números enteros la cumplen?'],
      datos: [D.signos, D.par, D.entero], correcta: n,
      errores: rel === '<' ? [
        en('TAL-CERO-PAR', r3 - r1 - 1, t => `Bien que es negativa entre ${f(r1)} y ${f(r3)}. Pero en ${f(m)} vale 0; ${t} lo cuenta.`),
        en('TAL-BORDE', r3 - r1, t => `Bien quitar el ${f(m)}. Pero ${f(r1)} y ${f(r3)} hacen 0 el producto; ${t} los cuenta.`),
        en('TAL-ALTERNA', m - r1 - 1, t => `Bien los puntos críticos. Pero en ${f(m)}, de exponente par, el signo no cambia; ${t} no.`),
      ] : [
        en('TAL-CERO-PAR', r3 - r1, t => `Bien los bordes. Pero en ${f(m)} el producto vale 0 y con ≤ cumple; ${t} lo deja fuera.`),
        en('TAL-BORDE', r3 - r1 - 1, t => `Bien contar el ${f(m)}. Pero ${f(r1)} y ${f(r3)} también hacen 0 el producto; ${t} los deja fuera.`),
        en('TAL-ALTERNA', m - r1 + 1, t => `Bien los puntos críticos. Pero en ${f(m)}, de exponente par, el signo no cambia; ${t} no.`),
      ],
      solucion: [[`Negativo entre ${f(r1)} y ${f(r3)}, salvo en ${f(m)}, donde vale 0.`], [rel === '<' ? 'Sin los tres ceros: ' : 'Con los tres ceros: ', Tx(f(n)), ' enteros.']],
      _datos: { num, rel },
    };
  }

  // ======================= Idea 5: inecuación fraccionaria =======================
  function fraccion(rng, dos) {
    const vs = rng.barajar([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    const num = dos ? [{ r: Math.min(vs[0], vs[1]), m: 1 }, { r: Math.max(vs[0], vs[1]), m: 1 }] : [{ r: vs[0], m: 1 }], den = [{ r: vs[2], m: 1 }], rel = relAzar(rng);
    if (!dos && vs[0] === 1 && vs[2] === -2) return null;
    return {
      enunciado: [`La inecuación es ${prodTxt(num)}/${prodTxt(den)} ${rel} 0.`], pregunta: PREG_CONJ,
      datos: [D.cociente, D.denominador, D.intervalo], correcta: S(num, den, 1, rel),
      errores: [
        et('TAL-DENOMINADOR', S([...num, ...den], [], 1, rel), t => `Bien los tramos. Pero en ${f(vs[2])} el denominador vale 0; ${t} lo deja entrar.`),
        et('AL21', S(num, [], 1, rel), t => `Bien los ceros de arriba. Pero quitar el denominador cambia el sentido donde es negativo; ${t} no.`),
        et('TAL-SIGNO', S(num, den, 1, OPUESTA[rel]), t => `Bien los puntos críticos. Pero ${t} es donde se cumple lo contrario.`),
        et('TAL-BORDE', S(num, den, 1, ESTRICTA[rel]), t => `Bien los tramos. Pero los ceros de arriba ${conIgual(rel) ? 'entran con igual' : 'no entran'}; ${t} no.`),
        (sl => (sl.length > 1 ? et('TAL-UN-TRAMO', trozo(sl[sl.length - 1]), t => `Bien el tramo ${t}. Pero hay otro más a la izquierda que también cumple.`) : null))(resolver(num, den, 1, rel)),
      ],
      solucion: [[`Puntos críticos ${[...num, ...den].map(k => k.r).sort((a, b) => a - b).map(f).join(', ')}; el ${f(vs[2])} anula el denominador.`], ['Se toma lo que pide: ', Tx(S(num, den, 1, rel)), '.']],
      _datos: { num, den, sg: 1, rel },
    };
  }
  const unaLineal = rng => fraccion(rng, false), dosArriba = rng => fraccion(rng, true);
  function restando(rng) {
    const m = noCero(rng, -5, 5), q = rng.entero(-4, 4), K = m + q, rel = relAzar(rng);
    if (K === 0) return null;
    const derecha = (K > 0) === (rel === '>' || rel === '≥'), bien = derecha ? `⟨${f(q)}; +∞⟩` : `⟨−∞; ${f(q)}⟩`;
    return {
      enunciado: [`La inecuación es (${lin(1, m)})/${q ? `(${lin(1, -q)})` : 'x'} ${rel} 1.`], pregunta: PREG_CONJ,
      datos: [D.sumar, D.restaUno, D.cociente, D.denominador, D.intervalo], correcta: bien,
      errores: [
        et('AL21', CMP[rel](K) ? 'ℝ' : '∅', t => `Bien querer quitar el denominador. Pero su signo cambia en ${f(q)}; multiplicar por él da ${t}, que no es.`),
        et('TAL-DENOMINADOR', derecha ? `[${f(q)}; +∞⟩` : `⟨−∞; ${f(q)}]`, t => `Bien el lado. Pero en ${f(q)} el denominador vale 0; ${t} lo deja entrar.`),
        et('TAL-SIGNO', derecha ? `⟨−∞; ${f(q)}⟩` : `⟨${f(q)}; +∞⟩`, t => `Bien restar 1. Pero ${f(K)} es ${K > 0 ? 'positivo' : 'negativo'}; ${t} es el otro lado.`),
        et('TAL-COMPARA-CERO', S([{ r: -m, m: 1 }], [{ r: q, m: 1 }], 1, rel), t => `Bien mirar los ceros. Pero se compara con 1, no con 0; ${t} no.`),
      ],
      solucion: [[`Se resta 1: ${f(K)}/(${lin(1, -q)}) ${rel} 0.`], ['Signo del denominador: ', Tx(bien), '.']],
      _datos: { m, q, rel },
    };
  }
  function enteros5(rng) {
    const b = rng.entero(-4, 2), c = b + rng.entero(3, 7), a = rng.entero(0, 1) ? b - rng.entero(2, 3) : c + rng.entero(2, 3), n = c - b;
    const num = [{ r: a, m: 2 }], den = [{ r: b, m: 1 }, { r: c, m: 1 }];
    return {
      enunciado: [`La inecuación es ${prodTxt(num)}/(${prodTxt(den)}) ≤ 0.`], pregunta: ['¿Cuántos números enteros la cumplen?'],
      datos: [D.cociente, D.cuadrado, D.denominador, D.entero], correcta: n,
      errores: [
        en('TAL-AISLADA', n - 1, t => `Bien contar los de entre ${f(b)} y ${f(c)}. Pero en ${f(a)} la fracción vale 0 y cumple; ${t} lo pierde.`),
        en('TAL-DENOMINADOR', n + 2, t => `Bien contar el ${f(a)}. Pero ${f(b)} y ${f(c)} anulan el denominador; ${t} los cuenta.`),
        en('TAL-DENOMINADOR', n + 1, t => `Bien el tramo. Pero sus bordes anulan el denominador, y falta el ${f(a)}; ${t} no.`),
      ],
      solucion: [[`Negativa entre ${f(b)} y ${f(c)}, sin los bordes: ${c - b - 1} enteros.`], [`Y vale 0 en ${f(a)}: `, Tx(f(n)), ' enteros.']],
      _datos: { num, den, a, b, c },
    };
  }

  const CONSTRUIR = {
    despejar, 'dos-lados': dosLados, fracciones, doble,
    comun, contar, minimo, 'entero-unico': enteroUnico,
    factorizada, desarrollada, 'sin-raices': sinRaices, 'k-positivo': kPositivo,
    tres, par, invertido, enteros4,
    'una-lineal': unaLineal, 'dos-arriba': dosArriba, restando, enteros5,
  };

  return { id: ID, titulo: 'Inecuaciones', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
