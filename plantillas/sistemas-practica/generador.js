/*
 * Generador «Sistemas de ecuaciones»: la práctica de las seis ideas de algebra.sistemas-de-ecuaciones
 * (contenido/teoria/algebra/sistemas-de-ecuaciones.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['sistemas-practica']) y en Node (require). No usa ningún motor ni el código de la teoría:
 * las cuentas se hacen aquí.
 *
 * Propuesta: docs/etapa13/propuesta-algebra.md §7. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   dos-rectas  comprobar (1) · en-la-recta (2) · plantear (2; San Marcos 2023-I y 2023-II) · hallar-coeficientes (3)
 *   reduccion   reducir (1) · sustituir (2) · multiplicar-ambas (2) · planteo-2x2 (3; San Marcos 2025-I y 2026-II)
 *   cramer      delta (1) · cramer-x (2) · cramer-y (2) · combinacion (3)
 *   rouche      clasificar (1) · ultima-fila (2) · k-ninguna (2) · k-infinitas (3; San Marcos 2024-I)
 *   gauss       terna (1) · escalonado (2) · eliminar-x (2) · planteo-3x3 (3; San Marcos 2024-II)
 *   no-lineal   suma-producto (1) · recta-parabola (2) · cuadrados (2) · tangente (3; San Marcos 2025-II)
 *
 * Colores, como en la teoría: x naranja (o), y turquesa (i), z violeta (f). Ni carmín ni verde. Sistemas escritos con «;».
 * Datos (contrato, punto 13): la definición de solución, las reglas de reducción y sustitución, Δ y la regla de Cramer,
 * la clasificación, el escalonado y la factorización; nunca el paso hecho ni la respuesta.
 * Errores: AL17 y AL18 (parciales) y AL16 (hipótesis) de docs/investigacion/algebra-funciones-ideas-erroneas.md; los TAL-*
 * son hipótesis de diseño de la teoría. Cada explicación empieza por lo que el alumno hizo bien y dice lo que da su error.
 * La práctica no repite ninguna Predice de la unidad. Cuentas comprobadas en generador.test.js y casos.json.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'sistemas-practica';
  const TEO = 'contenido/teoria/algebra/sistemas-de-ecuaciones.js';
  const CAT = 'docs/investigacion/algebra-funciones-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const pn = w => (w < 0 ? `(${f(w)})` : f(w));
  function ec(cs, d, L = ['x', 'y', 'z']) {
    let s = '';
    cs.forEach((k, i) => { if (!k) return; const m = Math.abs(k) === 1 ? '' : f(Math.abs(k)); s += s ? ` ${k < 0 ? '−' : '+'} ${m}${L[i]}` : `${k < 0 ? '−' : ''}${m}${L[i]}`; });
    return `${s || '0'} = ${f(d)}`;
  }
  const mono = (k, L) => (k === 1 ? L : k === -1 ? `−${L}` : `${f(k)}${L}`);
  const par = (p, q) => `(${f(p)}; ${f(q)})`;
  const terna = (p, q, w) => `(${f(p)}; ${f(q)}; ${f(w)})`;
  const pares = l => l.map(([p, q]) => par(p, q)).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const reemplazo = (cs, vs) => cs.map((k, i) => [k, vs[i]]).filter(([k]) => k).map(([k, w], j) => {
    const t = Math.abs(k) === 1 ? pn(w) : `${f(Math.abs(k))}·${pn(w)}`; return j ? ` ${k < 0 ? '−' : '+'} ${t}` : `${k < 0 ? '−' : ''}${t}`; }).join('');
  const valor = (cs, vs) => cs.reduce((t, k, i) => t + k * vs[i], 0);
  const det = (a1, b1, a2, b2) => a1 * b2 - a2 * b1;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const entero = w => Number.isInteger(w) && Number.isFinite(w);
  const term = (k, L) => (k === 0 ? '' : ` ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 && L ? '' : f(Math.abs(k))}${L}`);
  const cuad = (u, w) => `x²${term(u, 'x')}${term(w, '')}`;
  const fac = q => (q === 0 ? 'x' : `(x ${q < 0 ? '+' : '−'} ${f(Math.abs(q))})`);
  const menosK = n => (n === 0 ? 'k' : `k ${n < 0 ? '+' : '−'} ${f(Math.abs(n))}`);

  const VARS = { x: { nombre: 'la primera incógnita', color: 'o' }, y: { nombre: 'la segunda incógnita', color: 'i' }, z: { nombre: 'la tercera incógnita', color: 'f' } };
  const Tx = t => v('x', t), Ty = t => v('y', t), Tz = t => v('z', t);

  // ---- Errores ----
  const DOC = { AL17: 'parcial', AL18: 'parcial', AL16: 'hipotesis' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valorE, explicar) => (Number.isFinite(valorE) ? Object.assign({ id, valor: valorE, texto: f(valorE), explicacion: explicar(f(valorE)) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    solucion: 'Un par (x; y) es solución de un sistema si cumple todas sus ecuaciones',
    par: 'En un par (x; y), primero va el valor de x y después el de y',
    planteo: 'Cada dato del enunciado se escribe como una ecuación',
    masQue: '«A cuesta S/ 3 más que B» se escribe A = B + 3',
    multiplicar: 'Multiplicar los dos lados de una ecuación por un número que no es 0 no cambia sus soluciones',
    sumar: 'Sumar o restar dos ecuaciones, lado con lado, da otra que cumplen las mismas soluciones',
    sustituir: 'Una letra despejada se reemplaza, entre paréntesis, en la otra ecuación',
    distribuir: 'k(m + n) = km + kn',
    forma: 'El sistema es a₁x + b₁y = c₁ y a₂x + b₂y = c₂',
    delta: 'Δ = a₁b₂ − a₂b₁',
    cramer: ['Si Δ ≠ 0: x = Δx/Δ e y = Δy/Δ', 'Δx = c₁b₂ − c₂b₁ y Δy = a₁c₂ − a₂c₁'],
    clasificar: ['Si Δ ≠ 0, el sistema tiene una sola solución', 'Si Δ = 0, al eliminar queda 0 = 0 (infinitas) o 0 = c con c ≠ 0 (ninguna)'],
    razones: 'Si a₁/a₂ = b₁/b₂ = c₁/c₂, hay infinitas soluciones; si a₁/a₂ = b₁/b₂ ≠ c₁/c₂, ninguna',
    terna: 'Una terna (x; y; z) es solución si cumple las tres ecuaciones',
    gauss: 'Restar a una fila un múltiplo de otra, también su total, no cambia las soluciones',
    escalonar: 'Una letra ya hallada se puede reemplazar por su valor en las otras ecuaciones',
    factorizar: 'Si m + n = s y mn = p, entonces x² − sx + p = (x − m)(x − n)',
    productoCero: 'Si un producto vale 0, alguno de sus factores vale 0',
    binomio: '(x + y)² = x² + 2xy + y²',
    discriminante: ['En x² + ux + v = 0, el discriminante es u² − 4v', 'Discriminante positivo: dos raíces reales; 0: una; negativo: ninguna'],
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    'dos-rectas': ['comprobar', 'en-la-recta', 'plantear', 'hallar-coeficientes'],
    reduccion: ['reducir', 'sustituir', 'multiplicar-ambas', 'planteo-2x2'],
    cramer: ['delta', 'cramer-x', 'cramer-y', 'combinacion'],
    rouche: ['clasificar', 'ultima-fila', 'k-ninguna', 'k-infinitas'],
    gauss: ['terna', 'escalonado', 'eliminar-x', 'planteo-3x3'],
    'no-lineal': ['suma-producto', 'recta-parabola', 'cuadrados', 'tangente'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    comprobar: 1, 'en-la-recta': 2, plantear: 2, 'hallar-coeficientes': 3,
    reducir: 1, sustituir: 2, 'multiplicar-ambas': 2, 'planteo-2x2': 3,
    delta: 1, 'cramer-x': 2, 'cramer-y': 2, combinacion: 3,
    clasificar: 1, 'ultima-fila': 2, 'k-ninguna': 2, 'k-infinitas': 3,
    terna: 1, escalonado: 2, 'eliminar-x': 2, 'planteo-3x3': 3,
    'suma-producto': 1, 'recta-parabola': 2, cuadrados: 2, tangente: 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'comprobar', 'papel-2': 'reducir', 'papel-3': 'delta', 'papel-4': 'clasificar', 'papel-5': 'terna',
    'papel-6': 'suma-producto', 'papel-7': 'planteo-2x2', 'papel-8': 'planteo-3x3' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && !repitePredice(pr) && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }
  // Las Predice de la unidad, que la práctica no repite.
  const PREDICE = ['2x + y = 16', '4x − 3y = 17', '= 46', '2x + 4y = 10', '2x + 2y + 2z = 12', 'xy = 21'];
  const repitePredice = pr => PREDICE.some(t => pr.enunciado.join(' ').includes(t));

  // Qué errores van: 3 o 4, con los que la correcta no queda en el centro ni, si es un número, en un extremo.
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
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta);
      const errores = elegirErrores(rng, { texto: f(o.correcta), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => f(x) });
      respuesta = { valor: o.correcta, unidad: '' };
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
  const noCero = (rng, a, b) => { let w = 0; while (w === 0) w = rng.entero(a, b); return w; };

  // ======================= Idea 1: solución de un sistema =======================
  function comprobar(rng) {
    const p = noCero(rng, -4, 7), q = noCero(rng, -4, 7), a1 = rng.entero(1, 4), b1 = rng.elegir([-3, -2, -1, 1, 2, 3]), a2 = rng.elegir([-2, -1, 1, 2, 3]), b2 = rng.elegir([-3, -2, -1, 1, 2, 3, 4]);
    if (p === q || det(a1, b1, a2, b2) === 0) return null;
    const A = [a1, b1], B = [a2, b2], c1 = valor(A, [p, q]), c2 = valor(B, [p, q]);
    const u1 = [p + b1, q - a1], u2 = [p + b2, q - a2], rev = [q, p];
    if ([u1, u2, rev].some(P2 => valor(A, P2) === c1 && valor(B, P2) === c2)) return null;
    return {
      enunciado: [`El sistema es ${ec(A, c1)}; ${ec(B, c2)}.`], pregunta: ['¿Qué par (x; y) es su solución?'],
      datos: [D.solucion, D.par], correcta: par(p, q),
      errores: [
        et('TAL-PAR-ORDEN', par(...rev), t => `Bien buscar un par. Pero en ${t} el primer número es x: la primera da ${f(valor(A, rev))} y la segunda ${f(valor(B, rev))}.`),
        et('AL17', par(...u1), t => `Bien la primera: da ${f(c1)}. Pero con ${t} la segunda da ${f(valor(B, u1))}, no ${f(c2)}.`),
        et('AL17', par(...u2), t => `Bien la segunda: da ${f(c2)}. Pero con ${t} la primera da ${f(valor(A, u2))}, no ${f(c1)}.`),
      ],
      solucion: [[`${reemplazo(A, [p, q])} = ${f(c1)}; ${reemplazo(B, [p, q])} = ${f(c2)}.`], ['La solución es (', Tx(f(p)), '; ', Ty(f(q)), ').']],
      _datos: { E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  function enLaRecta(rng) {
    const a = noCero(rng, -4, 5), b = noCero(rng, -4, 5), p = noCero(rng, -5, 6), k = noCero(rng, -6, 8);
    const c = a * p + b * k;
    const signo = (c + a * p) / b, sinB = c - a * p, otra = (c - a * k) / b;
    if (!entero(signo) || !entero(otra) || Math.abs(b) === 1) return null;
    return {
      enunciado: [`El par (${f(p)}; k) cumple la ecuación ${ec([a, b], c)}.`], pregunta: ['¿Cuánto vale k?'],
      datos: ['Un par cumple una ecuación si, al reemplazarlo, da el total', D.par], correcta: k,
      errores: [
        en('AL16', signo, t => `Bien reemplazar x = ${f(p)}. Pero ${f(a * p)} pasa al otro lado cambiando de signo; sin cambiarlo, k da ${t}.`),
        en('TAL-NO-DIVIDE', sinB, t => `Bien despejar: ${mono(b, 'k')} = ${f(sinB)}. Pero falta dividir entre ${f(b)}; sin dividir queda ${t}.`),
        en('TAL-PAR-ORDEN', otra, t => `Bien reemplazar. Pero el primer número es x, no y: al revés sale ${t}.`),
      ],
      solucion: [[`${reemplazo([a], [p])}${b < 0 ? ' − ' : ' + '}${mono(Math.abs(b), 'k')} = ${f(c)}.`], ['k = ', Ty(f(k)), '.']],
      _datos: { a, b, c, p },
    };
  }
  const COSAS = [
    { A: 'cuadernos', a: 'un cuaderno', B: 'lapiceros', b: 'un lapicero' }, { A: 'polos', a: 'un polo', B: 'gorras', b: 'una gorra' },
    { A: 'tazas', a: 'una taza', B: 'platos', b: 'un plato' }, { A: 'chompas', a: 'una chompa', B: 'chalinas', b: 'una chalina' },
  ];
  function plantear(rng) {
    const C = rng.elegir(COSAS), py = rng.entero(2, 9), d = rng.entero(1, 5), nA = rng.entero(2, 5), nB = rng.entero(2, 5);
    if (nA === nB) return null;
    const px = py + d, T = nA * px + nB * py, e1 = ec([nA, nB], T);
    return {
      enunciado: [`${nA} ${C.A} y ${nB} ${C.B} cuestan S/ ${T}, y ${C.a} cuesta S/ ${d} más que ${C.b}. Con x el precio de ${C.a} e y el de ${C.b}:`],
      pregunta: ['¿Qué sistema lo describe?'],
      datos: [D.planteo, D.masQue], correcta: `${e1} ; x = y + ${d}`,
      errores: [
        et('TAL-CRUZA', `${ec([nB, nA], T)} ; x = y + ${d}`, t => `Bien x = y + ${d}. Pero cada cantidad va con su precio; ${t} daría S/ ${f(nB * px + nA * py)} con los precios de verdad.`),
        et('TAL-MENOS-QUE', `${e1} ; y = x + ${d}`, t => `Bien la primera. Pero el más caro es ${C.a}; ${t} hace más caro a ${C.b}.`),
        et('TAL-SUMA-DIFERENCIA', `${e1} ; x + y = ${d}`, t => `Bien la primera. Pero «más que» es una diferencia; en ${t}, x + y daría ${f(px + py)}.`),
        et('TAL-CRUZA', `${ec([nB, nA], T)} ; y = x + ${d}`, t => `Bien que hay un total y una diferencia. Pero en ${t} cada cantidad va con el otro precio y el más caro es ${C.b}.`),
      ],
      solucion: [[`El total: ${e1}. La diferencia: x = y + ${d}.`], ['Con x = ', Tx(f(px)), ' e y = ', Ty(f(py)), ' se cumplen las dos.']],
      _datos: { nA, nB, T, d, px, py },
    };
  }
  function hallarCoeficientes(rng) {
    const p = noCero(rng, -4, 5), q = -rng.entero(1, 5), a = noCero(rng, -5, 6), b = noCero(rng, -5, 6), B = noCero(rng, -3, 4), A2 = noCero(rng, -3, 4);
    const C = a * p + B * q, C2 = A2 * p + b * q, aq = -q;
    const za = (C - B * p) / q, zb = (C2 - A2 * q) / p, sa = (C - B * aq) / p, sb = (C2 - A2 * p) / aq;
    if (![za, zb, sa, sb].every(entero)) return null;
    const e1 = `a·x${B < 0 ? ' − ' : ' + '}${Math.abs(B) === 1 ? '' : f(Math.abs(B))}y = ${f(C)}`, e2 = `${mono(A2, 'x')} + b·y = ${f(C2)}`;
    return {
      enunciado: [`El par ${par(p, q)} es solución del sistema ${e1}; ${e2}, donde a y b son números.`], pregunta: ['¿Cuánto vale a + b?'],
      datos: [D.solucion, D.par], correcta: a + b,
      errores: [
        en('TAL-PAR-ORDEN', za + zb, t => `Bien reemplazar en las dos. Pero el par al revés da a = ${f(za)} y b = ${f(zb)}, que suman ${t}.`),
        en('TAL-SIGNO', sa + sb, t => `Bien despejar a y b. Pero y vale ${f(q)}, no ${f(aq)}: sin el signo, la suma da ${t}.`),
        en('TAL-PIDE-OTRA', a, t => `Bien a = ${t}. Pero piden a + b, y b = ${f(b)}.`),
      ],
      solucion: [[`Con x = ${f(p)} e y = ${f(q)}: a = ${f(a)} y b = ${f(b)}.`], ['a + b = ', f(a + b), '.']],
      _datos: { p, q, B, A2, C, C2 },
    };
  }

  // ======================= Idea 2: sustitución y reducción =======================
  function reducir(rng) {
    const p = noCero(rng, -5, 8), q = noCero(rng, -5, 8), a1 = rng.entero(1, 5), a2 = rng.entero(1, 5), b = rng.entero(1, 5), opuesto = rng.entero(0, 4) < 3;
    if (a1 === a2) return null;
    const b2 = opuesto ? -b : b, c1 = a1 * p + b * q, c2 = a2 * p + b2 * q, k = opuesto ? a1 + a2 : a1 - a2;
    const malo = opuesto ? (c1 - c2) / (a1 - a2) : (c1 + c2) / (a1 + a2), soloIzq = c1 / k;
    if (!entero(malo) || !entero(soloIzq)) return null;
    return {
      enunciado: [`El sistema es ${ec([a1, b], c1)}; ${ec([a2, b2], c2)}.`], pregunta: ['¿Cuánto vale x?'],
      datos: [D.sumar], correcta: p,
      errores: [
        en(opuesto ? 'TAL-RESTA-SIEMPRE' : 'TAL-SUMA-SIEMPRE', malo, t => `Bien juntar las ecuaciones. Pero ${opuesto ? 'restando, la y no se va' : 'sumando, la y no se va'}; así sale x = ${t}.`),
        en('AL18', soloIzq, t => `Bien juntar los lados izquierdos. Pero los totales también; con ${f(c1)} solo sale ${t}.`),
        en('TAL-OTRA-LETRA', q, t => `Bien resolver: y vale ${t}. Pero piden x.`),
      ],
      solucion: [[`${opuesto ? 'Se suman' : 'Se restan'} las ecuaciones: ${mono(k, 'x')} = ${f(opuesto ? c1 + c2 : c1 - c2)}.`], ['x = ', Tx(f(p)), '.']],
      _datos: { E: [[a1, b, c1], [a2, b2, c2]], pide: 'x' },
    };
  }
  function sustituir(rng) {
    const p = noCero(rng, -4, 6), m = noCero(rng, -3, 3), n = noCero(rng, -6, 6), a = noCero(rng, -3, 5), b = noCero(rng, -4, 4);
    const q = m * p + n, c = a * p + b * q, k = a + b * m;
    if (k === 0 || q === 0) return null;
    const paren = (c - n) / k, parte = c / k, signo = (c + b * n) / k;
    if (![paren, parte, signo].every(entero)) return null;
    const desp = `${mono(m, 'x')}${n < 0 ? ` − ${f(-n)}` : ` + ${f(n)}`}`;
    return {
      enunciado: [`El sistema es y = ${desp}; ${ec([a, b], c)}.`], pregunta: ['¿Cuánto vale x?'],
      datos: [D.sustituir, D.distribuir], correcta: p,
      errores: [
        en('TAL-PARENTESIS', paren, t => `Bien reemplazar y. Pero ${f(b)} multiplica todo el paréntesis; sin eso, x sale ${t}.`),
        en('TAL-SUSTITUYE-PARTE', parte, t => `Bien reemplazar. Pero y es ${desp} entera; con una parte, x sale ${t}.`),
        en('AL16', signo, t => `Bien la ecuación con x. Pero ${f(b * n)} pasa cambiando de signo; sin cambiarlo, x sale ${t}.`),
        en('TAL-OTRA-LETRA', q, t => `Bien resolver: y vale ${t}. Pero piden x.`),
      ],
      solucion: [[`${mono(a, 'x')} + ${pn(b)}(${desp}) = ${f(c)}; ${mono(k, 'x')} = ${f(c - b * n)}.`], ['x = ', Tx(f(p)), '.']],
      _datos: { m, n, a, b, c },
    };
  }
  function multiplicarAmbas(rng) {
    const p = noCero(rng, -5, 6), q = noCero(rng, -5, 6), a1 = rng.entero(2, 5), a2 = rng.entero(2, 5), b1 = noCero(rng, -4, 5), b2 = noCero(rng, -4, 5);
    const D2 = a2 * b1 - a1 * b2;
    if (a1 === a2 || Math.abs(b1) === Math.abs(b2) || D2 === 0 || mcd(a1, a2) !== 1) return null; // con |b1| = |b2| bastaría sumar o restar
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, izq = (c1 - c2) / D2, sig = (a2 * c1 + a1 * c2) / D2;
    if (!entero(izq) || !entero(sig)) return null;
    return {
      enunciado: [`El sistema es ${ec([a1, b1], c1)}; ${ec([a2, b2], c2)}.`], pregunta: ['¿Cuánto vale y?'],
      datos: [D.multiplicar, D.sumar], correcta: q,
      errores: [
        en('AL18', izq, t => `Bien igualar las x. Pero se multiplica la ecuación entera; sin los totales, y sale ${t}.`),
        en('TAL-SIGNO-RESTA', sig, t => `Bien multiplicar las ecuaciones. Pero al restarlas se resta también el total; sumándolo, y sale ${t}.`),
        en('TAL-OTRA-LETRA', p, t => `Bien resolver: x vale ${t}. Pero piden y.`),
      ],
      solucion: [[`La primera por ${f(a2)} y la segunda por ${f(a1)}; se restan: ${mono(D2, 'y')} = ${f(a2 * c1 - a1 * c2)}.`], ['y = ', Ty(f(q)), '.']],
      _datos: { E: [[a1, b1, c1], [a2, b2, c2]], pide: 'y' },
    };
  }
  const EVENTOS = [{ que: 'En una función de títeres', A: 'de adulto', B: 'de niño' }, { que: 'En un partido escolar', A: 'de tribuna', B: 'de general' }, { que: 'En una feria', A: 'de adulto', B: 'de estudiante' }];
  function planteo2(rng) {
    const E = rng.elegir(EVENTOS), P2 = rng.entero(3, 8), P1 = P2 + rng.entero(2, 7), xa = rng.entero(20, 90), ya = rng.entero(10, 80);
    if (xa <= ya) return null;
    const N = xa + ya, R = P1 * xa + P2 * ya, d = xa - ya;
    return {
      enunciado: [`${E.que} se vendieron ${N} entradas: unas ${E.A} a S/ ${P1} y otras ${E.B} a S/ ${P2}, y se juntaron S/ ${R}.`],
      pregunta: [`¿Cuántas entradas ${E.A} más que ${E.B} se vendieron?`],
      datos: [D.planteo, D.multiplicar, D.sumar], correcta: d,
      errores: [
        en('TAL-PIDE-OTRA', xa, t => `Bien resolver: ${t} entradas ${E.A}. Pero piden cuántas más que ${E.B}.`),
        en('TAL-PIDE-OTRA', ya, t => `Bien resolver: ${t} entradas ${E.B}. Pero piden la diferencia.`),
        en('TAL-SUMA-DIFERENCIA', N, t => `Bien plantear x + y = ${t}. Pero esa es la suma; piden la diferencia.`),
      ],
      solucion: [[`x + y = ${N}; ${P1}x + ${P2}y = ${R}. Restando ${P2} veces la primera: ${f(P1 - P2)}x = ${f(R - P2 * N)}, x = ${xa}, y = ${ya}.`], ['Diferencia: ', f(d), '.']],
      _datos: { N, R, P1, P2 },
    };
  }

  // ======================= Idea 3: regla de Cramer =======================
  const aspa = (a1, b1, a2, b2) => `${pn(a1)}·${pn(b2)} − ${pn(a2)}·${pn(b1)}`;
  function deltaT(rng) {
    const a1 = noCero(rng, -4, 6), b1 = noCero(rng, -4, 6), a2 = noCero(rng, -4, 6), b2 = noCero(rng, -4, 6), p = noCero(rng, -4, 5), q = noCero(rng, -4, 5);
    const Dl = det(a1, b1, a2, b2);
    if (Dl === 0) return null;
    return {
      enunciado: [`El sistema es ${ec([a1, b1], a1 * p + b1 * q)}; ${ec([a2, b2], a2 * p + b2 * q)}.`], pregunta: ['¿Cuánto vale su determinante Δ?'],
      datos: [D.forma, D.delta], correcta: Dl,
      errores: [
        en('TAL-SUMA-ASPA', a1 * b2 + a2 * b1, t => `Bien multiplicar en aspa. Pero los productos se restan; sumados dan ${t}.`),
        en('TAL-ASPA-AL-REVES', -Dl, t => `Bien el aspa. Pero primero va a₁b₂ y se le resta a₂b₁; al revés da ${t}.`),
        en('TAL-ASPA-FILAS', a1 * b1 - a2 * b2, t => `Bien restar dos productos. Pero son en aspa, no por filas: por filas da ${t}.`),
      ],
      solucion: [[`Δ = ${aspa(a1, b1, a2, b2)}.`], [`Δ = ${f(Dl)}.`]],
      _datos: { E: [[a1, b1, a1 * p + b1 * q], [a2, b2, a2 * p + b2 * q]] },
    };
  }
  function cramerX(rng) {
    const a1 = noCero(rng, -4, 6), b1 = noCero(rng, -4, 6), a2 = noCero(rng, -4, 6), b2 = noCero(rng, -4, 6), p = noCero(rng, -5, 6), q = noCero(rng, -5, 6);
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, Dl = det(a1, b1, a2, b2), Dx = det(c1, b1, c2, b2);
    if (Dl === 0 || Math.abs(Dl) === 1) return null;
    return {
      enunciado: [`El sistema es ${ec([a1, b1], c1)}; ${ec([a2, b2], c2)}.`], pregunta: ['Con la regla de Cramer, ¿cuánto vale x?'],
      datos: [D.forma, D.delta, ...D.cramer], correcta: p,
      errores: [
        en('TAL-ASPA-AL-REVES', -p, t => `Bien Δ = ${f(Dl)}. Pero Δx = c₁b₂ − c₂b₁ = ${f(Dx)}; al revés, x sale ${t}.`),
        en('TAL-COLUMNA', q, t => `Bien dividir entre Δ. Pero los totales van en la columna de x; en la de y sale ${t}.`),
        en('TAL-NO-DIVIDE', Dx, t => `Bien Δx = ${t}. Pero x es Δx entre Δ = ${f(Dl)}.`),
      ],
      solucion: [[`Δ = ${f(Dl)}; Δx = ${aspa(c1, b1, c2, b2)} = ${f(Dx)}.`], ['x = ', Tx(f(p)), '.']],
      _datos: { E: [[a1, b1, c1], [a2, b2, c2]], pide: 'x' },
    };
  }
  function cramerY(rng) {
    const a1 = rng.entero(1, 5), b1 = rng.entero(1, 5), a2 = rng.entero(1, 5), b2 = rng.entero(1, 5), p = rng.entero(3, 9), q = rng.entero(2, 9);
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, Dl = det(a1, b1, a2, b2), Dy = det(a1, c1, a2, c2), suma = Dy / (a1 * b2 + a2 * b1);
    if (Dl === 0 || p === q || !entero(suma)) return null;
    return {
      enunciado: [`En la pizarra de un puesto: ${a1} kg de mango y ${b1} kg de papaya, S/ ${c1}; ${a2} kg de mango y ${b2} kg de papaya, S/ ${c2}.`],
      pregunta: ['Con la regla de Cramer, ¿cuántos soles cuesta el kilo de papaya?'],
      datos: ['x: precio del kilo de mango; y: el de papaya, en soles', D.delta, ...D.cramer], correcta: q,
      errores: [
        en('TAL-COLUMNA', p, t => `Bien Δ = ${f(Dl)}. Pero con los totales en la columna del mango sale el mango, ${t}.`),
        en('TAL-NO-DIVIDE', Dy, t => `Bien Δy = ${t}. Pero el precio es Δy entre Δ = ${f(Dl)}.`),
        en('TAL-SUMA-ASPA', suma, t => `Bien Δy = ${f(Dy)}. Pero en Δ los productos se restan; sumados, la papaya sale ${t}.`),
      ],
      solucion: [[`Δ = ${aspa(a1, b1, a2, b2)} = ${f(Dl)}; Δy = ${aspa(a1, c1, a2, c2)} = ${f(Dy)}.`], ['y = ', Ty(f(q)), ' soles.']],
      _datos: { E: [[a1, b1, c1], [a2, b2, c2]], pide: 'y' },
    };
  }
  function combinacion(rng) {
    const a1 = noCero(rng, -5, 7), b1 = noCero(rng, -5, 7), a2 = noCero(rng, -5, 7), b2 = noCero(rng, -5, 7), p = noCero(rng, -6, 8), q = noCero(rng, -6, 8);
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, Dl = det(a1, b1, a2, b2), Dx = det(c1, b1, c2, b2), Dy = det(a1, c1, a2, c2);
    if (Dl === 0 || Math.abs(Dl) === 1 || p + q === 0 || p === q) return null;
    return {
      enunciado: [`(x; y) es la solución del sistema ${ec([a1, b1], c1)}; ${ec([a2, b2], c2)}.`], pregunta: ['¿Cuánto vale x + y?'],
      datos: [D.forma, D.delta, ...D.cramer], correcta: p + q,
      errores: [
        en('TAL-PIDE-OTRA', p - q, t => `Bien x = ${f(p)} e y = ${f(q)}. Pero piden la suma; restar da ${t}.`),
        en('TAL-NO-DIVIDE', Dx + Dy, t => `Bien Δx y Δy. Pero se dividen entre Δ = ${f(Dl)}; sin dividir suman ${t}.`),
        en('TAL-ASPA-AL-REVES', -(p + q), t => `Bien Δx y Δy. Pero Δ = ${f(Dl)}; con el aspa al revés, la suma sale ${t}.`),
      ],
      solucion: [[`Δ = ${f(Dl)}, Δx = ${f(Dx)}, Δy = ${f(Dy)}: x = ${f(p)}, y = ${f(q)}.`], ['x + y = ', f(p + q), '.']],
      _datos: { E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }

  // ======================= Idea 4: una, ninguna o infinitas =======================
  const CLASE = { una: 'Una solución', ninguna: 'Ninguna solución', infinitas: 'Infinitas soluciones', dos: 'Dos soluciones' };
  function clasificar(rng) {
    const tipo = rng.elegir(['una', 'ninguna', 'infinitas']), p = noCero(rng, -4, 5), q = noCero(rng, -4, 5), a1 = noCero(rng, -3, 4), b1 = noCero(rng, -3, 4), k = rng.elegir([2, 3, -2]);
    const c1 = a1 * p + b1 * q;
    let a2, b2, c2;
    if (tipo === 'una') { a2 = noCero(rng, -4, 4); b2 = noCero(rng, -4, 4); c2 = a2 * p + b2 * q; if (det(a1, b1, a2, b2) === 0) return null; }
    else { a2 = k * a1; b2 = k * b1; c2 = k * c1 + (tipo === 'ninguna' ? noCero(rng, -3, 3) : 0); }
    const Dl = det(a1, b1, a2, b2);
    return {
      enunciado: [`El sistema es ${ec([a1, b1], c1)}; ${ec([a2, b2], c2)}.`], pregunta: ['¿Cuántas soluciones tiene?'],
      datos: [D.delta, ...D.clasificar], correcta: CLASE[tipo],
      errores: ['una', 'ninguna', 'infinitas', 'dos'].filter(t => t !== tipo).map(t => et(
        t === 'una' ? 'AL17' : t === 'dos' ? 'TAL-DOS' : tipo === 'una' ? 'TAL-DELTA' : t === 'ninguna' ? 'TAL-CERO-FALSO' : 'TAL-PROPORCIONAL', CLASE[t],
        txt => (t === 'dos' ? `Bien pensar en más de una. Pero dos rectas distintas no se cruzan dos veces: «${txt}» no puede ser.`
          : tipo === 'una' ? `Bien revisar si una es múltiplo de la otra. Pero Δ = ${f(Dl)}, no 0: no son «${txt}».`
            : t === 'una' ? `Bien ver dos ecuaciones. Pero Δ = ${aspa(a1, b1, a2, b2)} = 0: no hay «${txt}».`
              : t === 'ninguna' ? `Bien ver que Δ = 0. Pero el total también va por ${f(k)}: ${f(k)}·${pn(c1)} = ${f(c2)}; no es «${txt}».`
                : `Bien ver x e y por ${f(k)}. Pero ${f(k)}·${pn(c1)} da ${f(k * c1)}, no ${f(c2)}: no son «${txt}».`))),
      solucion: [[tipo === 'una' ? `Δ = ${aspa(a1, b1, a2, b2)} = ${f(Dl)}, que no es 0.` : `Δ = 0; al restar ${f(k)} veces la primera queda 0 = ${f(c2 - k * c1)}.`], [CLASE[tipo], '.']],
      _datos: { E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  function ultimaFila(rng) {
    const inf = rng.entero(0, 1) === 1, p = noCero(rng, -4, 5), q = noCero(rng, -4, 5), a1 = rng.entero(1, 4), b1 = noCero(rng, -3, 4), k = rng.entero(2, 4);
    const c1 = a1 * p + b1 * q, d = inf ? 0 : noCero(rng, -4, 4), c2 = k * c1 + d, sinTot = c2 - c1;
    if (sinTot === d || sinTot === 0) return null;
    const op = (n, que) => `0 = ${f(n)}: ${que}`;
    return {
      enunciado: [`En el sistema ${ec([a1, b1], c1)}; ${ec([k * a1, k * b1], c2)}, se resta ${k} veces la primera de la segunda.`],
      pregunta: ['¿Qué queda y qué dice del sistema?'],
      datos: [D.multiplicar, D.sumar, ...D.clasificar], correcta: inf ? op(0, 'infinitas soluciones') : op(d, 'ninguna solución'),
      errores: [
        inf ? et('TAL-CERO-FALSO', op(0, 'ninguna solución'), t => `Bien la resta: 0 = 0. Pero eso es cierto siempre; «${t}» lo lee como falso.`)
          : et('TAL-CERO-INFINITAS', op(d, 'infinitas soluciones'), t => `Bien la resta: 0 = ${f(d)}. Pero es falso; «${t}» lo lee como cierto.`),
        et('TAL-CEROS', op(d, 'x = 0 e y = 0'), t => `Bien la resta. Pero las letras se fueron, no valen 0: «${t}» no cumple la primera.`),
        et('AL18', op(sinTot, 'ninguna solución'), t => `Bien multiplicar x e y por ${k}. Pero el total ${f(c1)} también; sin él queda «${t}».`),
      ],
      solucion: [[`${f(c2)} − ${k}·${pn(c1)} = ${f(d)}.`], [inf ? '0 = 0: infinitas soluciones.' : `0 = ${f(d)}: ninguna solución.`]],
      _datos: { E: [[a1, b1, c1], [k * a1, k * b1, c2]], k },
    };
  }
  function kNinguna(rng) {
    const a2 = noCero(rng, -4, 5), b2 = noCero(rng, -4, 5), b1 = noCero(rng, -6, 6), c1 = noCero(rng, -9, 9), c2 = noCero(rng, -9, 9);
    const K = a2 * b1 / b2, kf = a2 * b2 / b1, kt = a2 * c1 / c2;
    if (![K, kf, kt].every(entero) || K === 0 || b1 * c2 === b2 * c1) return null;
    return {
      enunciado: [`El sistema es k·x${b1 < 0 ? ' − ' : ' + '}${Math.abs(b1) === 1 ? '' : f(Math.abs(b1))}y = ${f(c1)}; ${ec([a2, b2], c2)}, con k un número.`],
      pregunta: ['¿Para qué valor de k no tiene solución?'],
      datos: [D.delta, ...D.clasificar], correcta: K,
      errores: [
        en('TAL-SIGNO', -K, t => `Bien igualar Δ a 0. Pero el despeje da k = ${f(K)}; con ${t}, Δ vale ${f(-K * b2 - a2 * b1)}.`),
        en('TAL-ASPA-FILAS', kf, t => `Bien pedir Δ = 0. Pero en aspa, no por filas: por filas sale ${t}.`),
        en('TAL-PROPORCIONAL', kt, t => `Bien buscar razones. Pero sin solución la de los totales no se iguala; con ella sale ${t}.`),
      ],
      solucion: [[`Δ = ${mono(b2, 'k')} − ${pn(a2)}·${pn(b1)} = 0.`], ['k = ', f(K), '.']],
      _datos: { b1, c1, a2, b2, c2 },
    };
  }
  function kInfinitas(rng) {
    const a2 = noCero(rng, -3, 5), b2 = noCero(rng, -3, 4), c2 = noCero(rng, -6, 9), t = rng.entero(2, 4);
    const K = t * a2, M = t * c2, tb = t * b2, suma = a2 + c2 + 2 * (t - 1) * b2;
    return {
      enunciado: [`El sistema k·x${tb < 0 ? ' − ' : ' + '}${f(Math.abs(tb))}y = m; ${ec([a2, b2], c2)} tiene infinitas soluciones; k y m son números.`],
      pregunta: ['¿Cuánto vale k + m?'],
      datos: [D.razones], correcta: K + M,
      errores: [
        en('AL18', K + c2, t2 => `Bien k = ${f(K)}. Pero el total también va por ${t}: m = ${f(M)}; con m = ${f(c2)}, la suma da ${t2}.`),
        en('TAL-SUMA-RAZON', suma, t2 => `Bien buscar la relación con y. Pero es «${t} veces», no «sumar»: así sale ${t2}.`),
        en('TAL-PIDE-OTRA', K, t2 => `Bien k = ${t2}. Pero piden k + m, y m = ${f(M)}.`),
      ],
      solucion: [[`La primera es la segunda por ${t}: k = ${f(K)} y m = ${f(M)}.`], ['k + m = ', f(K + M), '.']],
      _datos: { a2, b2, c2, t },
    };
  }

  // ======================= Idea 5: tres incógnitas, Gauss =======================
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  function ternaT(rng) {
    const p = noCero(rng, -3, 5), q = noCero(rng, -3, 5), w = noCero(rng, -3, 5);
    const F = [[1, 1, 1], [noCero(rng, -2, 3), noCero(rng, -2, 3), noCero(rng, -2, 3)], [noCero(rng, -2, 3), noCero(rng, -2, 3), noCero(rng, -2, 3)]];
    if (det3(F) === 0 || p === q) return null;
    const T = [p, q, w], d = F.map(cs => valor(cs, T));
    const n = [F[0][1] * F[1][2] - F[0][2] * F[1][1], F[0][2] * F[1][0] - F[0][0] * F[1][2], F[0][0] * F[1][1] - F[0][1] * F[1][0]];
    const g = mcd(mcd(Math.abs(n[0]), Math.abs(n[1])), Math.abs(n[2])) || 1;
    const dos = T.map((t, i) => t + n[i] / g), uno = [p + 1, q - 1, w], rev = [q, p, w];
    const falla = P2 => { const i = F.findIndex((cs, j) => valor(cs, P2) !== d[j]); return i < 0 ? null : `en la ecuación ${i + 1} da ${f(valor(F[i], P2))}, no ${f(d[i])}`; };
    if ([dos, uno, rev].some(P2 => !falla(P2)) || Math.max(...dos.map(Math.abs)) > 12) return null;
    return {
      enunciado: [`El sistema es ${ec(F[0], d[0])}; ${ec(F[1], d[1])}; ${ec(F[2], d[2])}.`], pregunta: ['¿Qué terna (x; y; z) es su solución?'],
      datos: [D.terna], correcta: terna(...T),
      errores: [
        et('TAL-ORDEN', terna(...rev), t => `Bien buscar una terna. Pero el orden es (x; y; z): con ${t}, ${falla(rev)}.`),
        et('AL17', terna(...uno), t => `Bien la primera ecuación. Pero con ${t}, ${falla(uno)}.`),
        et('AL17', terna(...dos), t => `Bien: ${t} cumple dos ecuaciones. Pero ${falla(dos)}.`),
      ],
      solucion: [[F.map((cs, i) => `${reemplazo(cs, T)} = ${f(d[i])}`).join('; ') + '.'], ['La solución es (', Tx(f(p)), '; ', Ty(f(q)), '; ', Tz(f(w)), ').']],
      _datos: { F, d },
    };
  }
  function escalonado(rng) {
    const p = noCero(rng, -5, 6), q = noCero(rng, -5, 6), w = noCero(rng, -5, 6), b = noCero(rng, -3, 3), c = noCero(rng, -3, 3), e = rng.entero(1, 3), g = noCero(rng, -3, 3), k = rng.entero(1, 4);
    const d = p + b * q + c * w, h = e * q + g * w, m = k * w;
    return {
      enunciado: [`El sistema es ${ec([1, b, c], d)}; ${ec([0, e, g], h)}; ${ec([0, 0, k], m)}.`], pregunta: ['¿Cuánto vale x?'],
      datos: [D.escalonar, D.terna], correcta: p,
      errores: [
        en('TAL-OTRA-LETRA', w, t => `Bien empezar por abajo: z = ${t}. Pero piden x.`),
        en('TAL-OLVIDA-TERMINO', d - b * q, t => `Bien y = ${f(q)} y z = ${f(w)}. Pero en la primera fila también está la z; sin ella, x sale ${t}.`),
        en('AL16', d + b * q + c * w, t => `Bien reemplazar y y z. Pero pasan al otro lado cambiando de signo; sin cambiarlo, x sale ${t}.`),
      ],
      solucion: [[`z = ${f(w)}; y = ${f(q)}; ${reemplazo([1, b, c], ['x', q, w]).replace('(x)', 'x')} = ${f(d)}.`], ['x = ', Tx(f(p)), '.']],
      _datos: { F: [[1, b, c], [0, e, g], [0, 0, k]], d: [d, h, m] },
    };
  }
  function eliminarX(rng) {
    const b1 = noCero(rng, -3, 3), c1 = noCero(rng, -3, 3), d1 = noCero(rng, -6, 9), a2 = rng.entero(2, 4), b2 = noCero(rng, -4, 5), c2 = noCero(rng, -4, 5), d2 = noCero(rng, -9, 12);
    const B = b2 - a2 * b1, C = c2 - a2 * c1, Dd = d2 - a2 * d1;
    if (!B || !C || b2 + a2 * b1 === 0 || c2 + a2 * c1 === 0 || c2 === c1 || Dd === d2 - d1) return null;
    const fila = (bb, cc, dd) => ec([bb, cc], dd, ['y', 'z']);
    return {
      enunciado: [`A la fila ${ec([a2, b2, c2], d2)} se le resta ${a2} veces la fila ${ec([1, b1, c1], d1)}.`], pregunta: ['¿Qué fila queda?'],
      datos: [D.gauss], correcta: fila(B, C, Dd),
      errores: [
        et('AL18', fila(B, C, d2 - d1), t => `Bien con y y con z. Pero el total también va por ${a2}; «${t}» no lo multiplica.`),
        et('TAL-SOLO-Y', fila(B, c2 - c1, Dd), t => `Bien con y y con el total. Pero z también va por ${a2}; «${t}» no.`),
        et('TAL-SIGNO-RESTA', fila(b2 + a2 * b1, c2 + a2 * c1, d2 + a2 * d1), t => `Bien multiplicar por ${a2}. Pero se resta; «${t}» suma.`),
      ],
      solucion: [[`${a2} veces la primera: ${ec([a2, a2 * b1, a2 * c1], a2 * d1)}. Se resta.`], ['Queda ', fila(B, C, Dd), '.']],
      _datos: { R1: [1, b1, c1, d1], R2: [a2, b2, c2, d2] },
    };
  }
  function planteo3(rng) {
    const xx = rng.entero(2, 12), yy = rng.entero(2, 12), zz = rng.entero(2, 8);
    const N = xx + yy + zz, S = xx + 2 * yy + 5 * zz, H = xx + 2 * yy;
    return {
      enunciado: [`En una alcancía hay ${N} monedas de S/ 1, S/ 2 y S/ 5, que suman S/ ${S}. Las de S/ 1 y S/ 2, juntas, suman S/ ${H}.`],
      pregunta: ['¿Cuántas monedas de S/ 5 hay?'],
      datos: ['x, y, z: las monedas de S/ 1, de S/ 2 y de S/ 5', D.planteo, D.gauss], correcta: zz,
      errores: [
        en('TAL-MONEDAS-SOLES', 5 * zz, t => `Bien restar: las de S/ 5 juntan ${t} soles. Pero piden monedas: cada una vale 5.`),
        en('TAL-PIDE-OTRA', xx, t => `Bien resolver: hay ${t} monedas de S/ 1. Pero piden las de S/ 5.`),
        en('TAL-PIDE-OTRA', yy, t => `Bien resolver: hay ${t} monedas de S/ 2. Pero piden las de S/ 5.`),
      ],
      solucion: [[`La segunda menos la tercera: 5z = ${S} − ${H} = ${5 * zz}.`], ['z = ', Tz(f(zz)), ' monedas.']],
      _datos: { N, S, H },
    };
  }

  // ======================= Idea 6: sistemas no lineales =======================
  function sumaProducto(rng) {
    const m = noCero(rng, -5, 8), n = noCero(rng, -5, 8);
    if (m >= n || m + n === 0) return null;
    const s = m + n, p = m * n;
    return {
      enunciado: [`El sistema es x + y = ${f(s)}; xy = ${f(p)}.`], pregunta: ['¿Qué pares (x; y) lo cumplen?'],
      datos: [D.sustituir, D.factorizar, D.productoCero], correcta: pares([[m, n], [n, m]]),
      errores: [
        et('TAL-UNA-RAIZ', pares([[m, n]]), t => `Bien ${t}. Pero ${par(n, m)} también suma ${f(s)} y multiplica ${f(p)}.`),
        et('TAL-SIGNO-CUADRATICA', pares([[-m, -n], [-n, -m]]), t => `Bien el producto. Pero ${t} suman ${f(-s)}, no ${f(s)}.`),
        et('TAL-SIGNOS', pares([[m, n], [n, m], [-m, -n], [-n, -m]]), t => `Bien los dos primeros de ${t}. Pero ${par(-m, -n)} suma ${f(-s)}.`),
      ],
      solucion: [[`Con y = ${f(s)} − x: ${cuad(-s, p)} = 0, ${fac(m)}${fac(n)} = 0.`], ['Los pares: ', pares([[m, n], [n, m]]), '.']],
      _datos: { s, p },
    };
  }
  function rectaParabola(rng) {
    const x1 = rng.entero(-4, 3), x2 = rng.entero(-3, 4), c = rng.entero(-3, 3);
    if (x1 >= x2 || x1 === -x2) return null;
    const m = x1 + x2, n = c - x1 * x2, y1 = x1 * x1 + c, y2 = x2 * x2 + c;
    if (y1 === y2) return null;
    const en2 = (pp, qq) => qq === pp * pp + c && qq === m * pp + n;
    const opts = [[[x1, y2], [x2, y1]], [[x1, 0], [x2, 0]], [[-x1, y1], [-x2, y2]]];
    if (opts.some(l => l.every(([pp, qq]) => en2(pp, qq)))) return null;
    const recta = `y = ${m === 0 ? f(n) : `${mono(m, 'x')}${term(n, '')}`}`;
    return {
      enunciado: [`La parábola es y = ${cuad(0, c)} y la recta, ${recta}.`], pregunta: ['¿En qué puntos se cortan?'],
      datos: [D.sustituir, D.factorizar, D.productoCero], correcta: pares([[x1, y1], [x2, y2]]),
      errores: [
        et('TAL-CRUZA-RAMAS', pares(opts[0]), t => `Bien las raíces ${f(x1)} y ${f(x2)}. Pero en ${t} cada x lleva la y de la otra.`),
        et('TAL-SIN-Y', pares(opts[1]), t => `Bien las raíces. Pero falta su y: ${t} no está en la recta.`),
        et('TAL-SIGNO-CUADRATICA', pares(opts[2]), t => `Bien igualar las y. Pero ${mono(m, 'x')} pasa cambiando de signo; ${t} no está en la recta.`),
      ],
      solucion: [[`${cuad(-m, c - n)} = 0, ${fac(x1)}${fac(x2)} = 0.`], ['Los puntos: ', pares([[x1, y1], [x2, y2]]), '.']],
      _datos: { c, m, n },
    };
  }
  function cuadrados(rng) {
    const a = rng.entero(1, 9), b = rng.entero(1, 9);
    if (a >= b) return null;
    const s = a + b, R = a * a + b * b, P2 = a * b;
    return {
      enunciado: [`Se sabe que x + y = ${s} y que x² + y² = ${R}.`], pregunta: ['¿Cuánto vale xy?'],
      datos: [D.binomio], correcta: P2,
      errores: [
        en('TAL-OLVIDA-MITAD', 2 * P2, t => `Bien: ${s * s} − ${R} = ${t}. Pero eso es 2xy; falta dividir entre 2.`),
        en('TAL-SIGNO', -P2, t => `Bien el cuadrado de la suma. Pero se resta al revés; así sale ${t}.`),
        en('TAL-SIGNO-SUMA', (s * s + R) / 2, t => `Bien elevar la suma: ${s * s}. Pero x² + y² se resta; sumando sale ${t}.`),
      ],
      solucion: [[`${s}² = ${R} + 2xy; 2xy = ${2 * P2}.`], ['xy = ', f(P2), '.']],
      _datos: { s, R },
    };
  }
  function tangente(rng) {
    const m = 2 * noCero(rng, -3, 3), n = rng.entero(-4, 4), K = n + (m * m) / 4;
    const recta = `y = ${mono(m, 'x')}${term(n, '')}`;
    return {
      enunciado: [`La recta ${recta} y la parábola y = x² + k tienen un solo punto común; k es un número.`], pregunta: ['¿Cuánto vale k?'],
      datos: [...D.discriminante], correcta: K,
      errores: [
        en('TAL-DOS-A', n + (m * m) / 2, t => `Bien igualar el discriminante a 0. Pero es u² − 4v; con 2 en vez de 4 sale ${t}.`),
        en('TAL-OLVIDA-4', n + m * m, t => `Bien el discriminante 0. Pero falta el 4; sin él sale ${t}.`),
        en('TAL-SIGNO', n - (m * m) / 4, t => `Bien el discriminante. Pero al despejar k se suma; con el signo cambiado sale ${t}.`),
      ],
      solucion: [[`x²${term(-m, 'x')} + ${n === 0 ? 'k' : `(${menosK(n)})`} = 0; ${pn(m)}² − 4(${menosK(n)}) = 0.`], ['k = ', f(K), '.']],
      _datos: { m, n },
    };
  }

  const CONSTRUIR = {
    comprobar, 'en-la-recta': enLaRecta, plantear, 'hallar-coeficientes': hallarCoeficientes,
    reducir, sustituir, 'multiplicar-ambas': multiplicarAmbas, 'planteo-2x2': planteo2,
    delta: deltaT, 'cramer-x': cramerX, 'cramer-y': cramerY, combinacion,
    clasificar, 'ultima-fila': ultimaFila, 'k-ninguna': kNinguna, 'k-infinitas': kInfinitas,
    terna: ternaT, escalonado, 'eliminar-x': eliminarX, 'planteo-3x3': planteo3,
    'suma-producto': sumaProducto, 'recta-parabola': rectaParabola, cuadrados, tangente,
  };

  return { id: ID, titulo: 'Sistemas de ecuaciones', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
