/*
 * Generador «La recta en el plano»: la práctica de las seis ideas de trigonometria.recta-en-el-plano
 * (contenido/teoria/trigonometria/recta-en-el-plano.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['recta-en-el-plano-practica']) y en Node (require). No usa ningún motor ni el código de la teoría.
 *
 * Propuesta: docs/tanda-b3/propuesta-recta-en-el-plano.md. Tipos por idea (NIVEL: 1 un paso, 2 dos pasos, 3 de examen).
 * generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   distancia                  tramo (1) · perimetro (2) · equidista (3)
 *   division                   extremo (1) · reparto (2) · prolonga (3)
 *   baricentro-area            baricentro (1) · area (2) · cuadrilatero (3)
 *   pendiente                  a-angulo (1) · entre-puntos (2) · falta (3)
 *   ecuaciones                 leer (1) · por-punto (2) · corte-x (3)
 *   paralelas-perpendiculares  perpendicular (1) · angulo (2) · paso (2) · distancia (3)
 *
 * Colores, solo en la solución y los de la teoría: lo horizontal turquesa (x: i), lo vertical naranja (y: o), los ángulos
 * carmín (h: h) y lo pedido violeta (p: f). Datos (contrato, punto 13): definiciones y reglas, nunca el paso hecho.
 * Errores: los códigos son los de la teoría, hipótesis sin medir, y cada uno nombra un solo error (auditoría del 23 dic).
 * La práctica no repite ninguna Predice de la unidad.
 * Cuentas rehechas por otro camino en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'recta-en-el-plano-practica';
  const TEO = 'contenido/teoria/trigonometria/recta-en-el-plano.js';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const par = w => (w < 0 ? `(${f(w)})` : f(w));
  const pt = (a, b) => `(${f(a)}; ${f(b)})`;
  const ter = (n, l) => `${Math.abs(n) === 1 ? '' : f(Math.abs(n))}${l}`;
  const recta = (A, B, C) => `${A < 0 ? '−' : ''}${ter(A, 'x')} ${B < 0 ? '−' : '+'} ${ter(B, 'y')}${mas(C)} = 0`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const frac = (p, q) => { const g = mcd(p, q) || 1, s = q < 0 ? -1 : 1, a = s * p / g, b = s * q / g; return b === 1 ? f(a) : `${f(a)}/${f(b)}`; };
  // y = mx + b, con m = p/q
  const ec = (p, q, b) => { const t = frac(p, q); return `y = ${t === '1' ? '' : t === '−1' ? '−' : /\//.test(t) ? t.replace(/(−?)(.+)/, '$1($2)') : t}x${mas(b)}`; };

  const VARS = { x: { nombre: 'lo horizontal', color: 'i' }, y: { nombre: 'lo vertical', color: 'o' }, h: { nombre: 'el ángulo', color: 'h' }, p: { nombre: 'lo que se pide', color: 'f' } };
  const Tx = t => v('x', t), Ty = t => v('y', t), Th = t => v('h', t), Tp = t => v('p', t);

  // ---- Errores ----  «Bien …. Pero …; así sale <la alternativa>.»
  const frase = (t, bien, pero) => `Bien ${bien}. Pero ${pero}; así sale ${t}.`;
  const R = { respaldo: 'hipotesis', fuente: TEO };
  const et = (id, texto, bien, pero) => Object.assign({ id, clave: texto, texto, explicacion: frase(texto, bien, pero) }, R);
  const en = (id, valor, bien, pero) => (Number.isFinite(valor) && Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-9 ? Object.assign({ id, valor, texto: f(valor), explicacion: frase(f(valor), bien, pero) }, R) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    dist: 'La distancia es la raíz de la suma de los cuadrados de los dos avances',
    ejes: 'En el eje x, y vale 0; en el eje y, x vale 0',
    medio: 'El punto medio promedia las coordenadas de los dos extremos',
    razon: 'AP : PB compara los dos tramos, en ese orden',
    bari: 'Baricentro: el promedio de las x y el promedio de las y de los tres vértices',
    area: 'Área: la mitad de |Δx₁ · Δy₂ − Δx₂ · Δy₁|, con dos lados que salen del mismo vértice',
    diag: 'Una diagonal parte un cuadrilátero en dos triángulos',
    tan: 'La pendiente es la tangente de la inclinación',
    pend: 'La pendiente es el avance vertical entre el horizontal',
    not: 'tan 30° = √3/3, tan 45° = 1, tan 60° = √3',
    t37: 'tan 37° ≈ 3/4 y tan 53° ≈ 4/3',
    supl: 'tan(180° − α) = −tan α',
    mb: 'En y = mx + b, m es la pendiente y b, el corte con el eje y',
    cumple: 'Un punto está en una recta si cumple su ecuación',
    para: 'Dos rectas paralelas tienen la misma pendiente',
    perp: 'Las pendientes de dos rectas perpendiculares, multiplicadas, dan −1',
    dpr: 'Distancia de (x; y) a Ax + By + C = 0: |Ax + By + C| entre √(A² + B²)',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    distancia: ['tramo', 'perimetro', 'equidista'],
    division: ['extremo', 'reparto', 'prolonga'],
    'baricentro-area': ['baricentro', 'area', 'cuadrilatero'],
    pendiente: ['a-angulo', 'entre-puntos', 'falta'],
    ecuaciones: ['leer', 'por-punto', 'corte-x'],
    'paralelas-perpendiculares': ['perpendicular', 'angulo', 'paso', 'distancia'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.assign(Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1]))), { paso: 2, distancia: 3 });
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'extremo', 'papel-2': 'baricentro', 'papel-3': 'a-angulo', 'papel-4': 'perimetro', 'papel-5': 'por-punto',
    'papel-6': 'angulo', 'papel-7': 'cuadrilatero', 'papel-8': 'distancia' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 4 (o 3) con los que la correcta no queda en el centro ni, si es un número, en un extremo.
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
    const con = t => `${o.antes || ''}${t}${o.despues || ''}`;   // «S/ 8», «54 m»: la unidad va en cada alternativa
    if (typeof o.correcta === 'string') {
      const errores = elegirErrores(rng, { texto: o.correcta }, o.errores.filter(Boolean), false);
      if (!errores) return null;
      alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores, rng });
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta)
        .map(x => Object.assign({}, x, { texto: con(x.texto), explicacion: x.explicacion.replace(`así sale ${x.texto}.`, `así sale ${con(x.texto)}.`) }));
      const errores = elegirErrores(rng, { texto: con(f(o.correcta)), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => con(f(x)) });
      respuesta = { valor: o.correcta, texto: con(f(o.correcta)), unidad: '' };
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

  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]];
  const sg = rng => rng.elegir([1, -1]);
  const det = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);

  // ======================= Idea 1: distancia =======================
  const LUGARES = [['Un colegio está en', 'y una biblioteca, en', 'cuadras'], ['Una lancha va en línea recta de', 'a', 'km'], ['Se tiende un cable recto de', 'a', 'm']];
  function tramo(rng) {
    const [p, q, d] = rng.elegir(TERNAS), A = [noCero(rng, -7, 7), noCero(rng, -7, 7)], B = [A[0] + sg(rng) * p, A[1] + sg(rng) * q], [a, m, u] = rng.elegir(LUGARES);
    if (A[0] === -2 && A[1] === 3) return null;
    return {
      enunciado: [`${a} ${pt(...A)} ${m} ${pt(...B)}, con las coordenadas en ${u}.`], pregunta: ['¿Qué distancia hay entre los dos puntos?'], datos: [D.dist], correcta: d, despues: ` ${u}`,
      errores: [
        en('DIST-SUMA', p + q, `hallar los avances ${f(p)} y ${f(q)}`, 'se sumaron, y eso mide el camino por las calles'),
        en('DIST-SIN-RAIZ', d * d, 'sumar los cuadrados', 'falta sacar la raíz'),
        en('DIST-RESTA', Math.abs(p - q), `hallar los avances ${f(p)} y ${f(q)}`, 'se restaron entre sí'),
        en('DIST-UN-CATETO', Math.max(p, q), 'hallar un avance', 'falta el otro'),
        en('DIST-UN-CATETO', Math.min(p, q), 'hallar un avance', 'falta el otro'),
      ],
      solucion: [['Los avances miden ', Tx(f(p)), ' y ', Ty(f(q)), `, y ${f(p)}² + ${f(q)}² = ${f(d * d)}.`], ['La distancia es ', Tp(f(d)), ` ${u}.`]], _datos: { A, B },
    };
  }
  function perimetro(rng) {
    const [p, q, d] = rng.elegir(TERNAS.slice(0, 8)), A = [noCero(rng, -8, 2), noCero(rng, -5, 5)], t = sg(rng), B = [A[0] + 2 * p, A[1]], C = [A[0] + p, A[1] + t * q];
    return {
      enunciado: [`Una chacra triangular tiene sus esquinas en ${pt(...A)}, ${pt(...B)} y ${pt(...C)}, con las coordenadas en metros.`], pregunta: ['¿Cuánto mide el cerco que la rodea?'], datos: [D.dist], correcta: 2 * d + 2 * p, despues: ' m',
      errores: [
        en('DIST-SUMA', 4 * p + 2 * q, 'sumar los tres lados', 'en los lados inclinados se sumaron los avances, y falta usar Pitágoras'),
        en('DIST-UN-TRAMO', 2 * d, 'hallar los dos lados inclinados', 'falta el lado horizontal'),
        en('DIST-UN-TRAMO', d + 2 * p, 'hallar un lado inclinado y el horizontal', 'falta el otro lado inclinado'),
        en('DIST-SUMA', 2 * p + 2 * q, `usar los avances ${f(p)} y ${f(q)}`, 'los lados inclinados miden más que cualquiera de los dos'),
        en('PERIM-AREA', p * q, 'usar la base y la altura', 'eso es el área, y el cerco es el perímetro'),
      ],
      solucion: [['El lado horizontal mide ', Tx(f(2 * p)), `. Cada lado inclinado mide √(${f(p)}² + ${f(q)}²) = ${f(d)}.`], [`${f(2 * p)} + ${f(d)} + ${f(d)} = `, Tp(f(2 * d + 2 * p)), ' m.']], _datos: { A, B, C },
    };
  }
  function equidista(rng) {
    const a = noCero(rng, -6, 3), b = noCero(rng, -6, 6), c = a + rng.entero(2, 7), d = noCero(rng, -6, 6), n = c * c + d * d - a * a - b * b, t = n / (2 * (c - a));
    if (!Number.isInteger(t) || Math.abs(b) === Math.abs(d) || Math.abs(t) > 12) return null;
    return {
      enunciado: [`Se pondrá un poste sobre el eje x, a la misma distancia de las casas A${pt(a, b)} y B${pt(c, d)}.`], pregunta: ['¿Cuál es la x del poste?'], datos: [D.dist, D.ejes], correcta: t,
      errores: [
        en('DIV-MEDIO', (a + c) / 2, 'buscar un punto entre las dos casas', 'esa es la x del punto medio, que no está sobre el eje x'),
        en('DIST-SIGNO', -t, 'igualar las dos distancias', 'la x salió con el signo cambiado'),
        en('EQUI-SIN-DIVIDIR', n / (c - a), 'igualar las dos distancias', 'falta dividir entre 2'),
        en('EQUI-SOLO-X', c + a, 'usar las x de las dos casas', 'sumarlas no toma en cuenta las y'),
        en('EQUI-SOLO-X', c - a, 'hallar el avance horizontal', 'esa es la separación de las casas, no un lugar del eje'),
        en('DIST-SIGNO', (c * c - a * a - d * d + b * b) / (2 * (c - a)), 'igualar los cuadrados de las distancias', 'los cuadrados de las y se restaron al revés'),
      ],
      solucion: [[`El poste está en (x; 0). Los cuadrados de las distancias son iguales: (x${mas(-a)})² + ${f(b * b)} = (x${mas(-c)})² + ${f(d * d)}.`], [`Al desarrollar, los x² se cancelan y queda ${f(2 * (c - a))}x = ${f(n)}. Entonces x = `, Tp(f(t)), '.']], _datos: { a, b, c, d },
    };
  }

  // ======================= Idea 2: división =======================
  function extremo(rng) {
    const A = [noCero(rng, -6, 6), noCero(rng, -6, 6)], M = [noCero(rng, -5, 5), noCero(rng, -5, 5)], B = [2 * M[0] - A[0], 2 * M[1] - A[1]]; if (A[0] === M[0] || A[1] === M[1]) return null;
    return {
      enunciado: [`M${pt(...M)} es el punto medio de AB, y A es ${pt(...A)}.`], pregunta: ['¿Cuáles son las coordenadas de B?'], datos: [D.medio], correcta: pt(...B),
      errores: [
        (A[0] + M[0]) % 2 === 0 && (A[1] + M[1]) % 2 === 0 ? et('DIV-MEDIO', pt((A[0] + M[0]) / 2, (A[1] + M[1]) / 2), 'usar un promedio', 'se promediaron A y M, y el punto medio ya es M') : null,
        et('SOLO-AVANCE', pt(M[0] - A[0], M[1] - A[1]), 'hallar cuánto se avanza de A a M', 'falta sumarlo a M'),
        et('EXT-LADO-CONTRARIO', pt(2 * A[0] - M[0], 2 * A[1] - M[1]), 'repetir el mismo avance', 'se repitió desde A hacia el lado contrario'),
        et('EXT-SIGNO', pt(B[0], 2 * M[1] + A[1]), 'hallar la x de B', 'en la y se sumó la de A en lugar de restarla'),
        et('EXT-SIGNO', pt(2 * M[0] + A[0], B[1]), 'hallar la y de B', 'en la x se sumó la de A en lugar de restarla'),
      ],
      solucion: [['De A a M la x cambia ', Tx(f(M[0] - A[0])), ' y la y, ', Ty(f(M[1] - A[1])), '.'], ['De M a B cambian lo mismo: B = ', Tp(pt(...B)), '.']], _datos: { A, M },
    };
  }
  const RAZ = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]];
  function reparto(rng) {
    const [p, q] = rng.elegir(RAZ), n = p + q, a = noCero(rng, -3, 3), b = noCero(rng, -3, 3), A = [noCero(rng, -6, 6), noCero(rng, -6, 6)], B = [A[0] + n * a, A[1] + n * b], X = [A[0] + p * a, A[1] + p * b]; if (Math.abs(a) === Math.abs(b)) return null;
    const c = rng.elegir(['Una válvula P está en la tubería recta', 'Un paradero P está en la carretera recta', 'Un nudo P está en la soga estirada']);
    return {
      enunciado: [`${c} que va de A${pt(...A)} a B${pt(...B)}, de modo que AP : PB = ${p} : ${q}.`], pregunta: ['¿Dónde está P?'], datos: [D.razon], correcta: pt(...X),
      errores: [
        et('DIV-PESOS', pt(A[0] + q * a, A[1] + q * b), `partir el segmento en ${n}`, `los números de la razón se cambiaron: ese punto deja ${q} partes del lado de A`),
        n % 2 === 0 || (Number.isInteger((A[0] + B[0]) / 2) && Number.isInteger((A[1] + B[1]) / 2)) ? et('DIV-MEDIO', pt((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), 'promediar los extremos', 'ese es el punto medio, y los dos tramos no son iguales') : null,
        et('SOLO-AVANCE', pt(p * a, p * b), 'hallar el avance desde A', 'falta sumarlo a las coordenadas de A'),
        et('DIV-PESOS', pt(X[0], A[1] + q * b), 'hallar la x de P', 'en la y se cambiaron los números de la razón'),
        et('DIV-PESOS', pt(A[0] + q * a, X[1]), 'hallar la y de P', 'en la x se cambiaron los números de la razón'),
      ],
      solucion: [[`Hay ${p} + ${q} = ${n} partes. Como P está a ${p} de A y a ${q} de B, la x de A pesa ${q} y la de B, ${p}.`], ['x = (', `${q} · ${par(A[0])} + ${p} · ${par(B[0])}) ÷ ${n} = `, Tx(f(X[0])), `; y = (${q} · ${par(A[1])} + ${p} · ${par(B[1])}) ÷ ${n} = `, Ty(f(X[1])), '.']], _datos: { A, B, p, q },
    };
  }
  function prolonga(rng) {
    const [p, q] = rng.elegir(RAZ), a = noCero(rng, -3, 3), b = noCero(rng, -3, 3), A = [noCero(rng, -6, 6), noCero(rng, -6, 6)], X = [A[0] + p * a, A[1] + p * b], n = p + q, B = [A[0] + n * a, A[1] + n * b]; if (Math.abs(a) === Math.abs(b)) return null;
    return {
      enunciado: [`P${pt(...X)} está en el segmento AB, con A${pt(...A)} y AP : PB = ${p} : ${q}.`], pregunta: ['¿Cuáles son las coordenadas de B?'], datos: [D.razon], correcta: pt(...B),
      errores: [
        et('DIV-MEDIO', pt(X[0] + p * a, X[1] + p * b), 'seguir más allá de P', 'se avanzó lo mismo que de A a P, y los dos tramos no son iguales'),
        et('DIV-DESDE-OTRO', pt(A[0] + q * a, A[1] + q * b), `hallar que cada parte avanza (${f(a)}; ${f(b)})`, `las ${q} partes se contaron desde A, y van desde P`),
        et('DIV-DESDE-OTRO', pt(X[0] + n * a, X[1] + n * b), `hallar que cada parte avanza (${f(a)}; ${f(b)})`, `las ${n} partes se contaron desde P, y van desde A`),
        et('DIV-UNA-PARTE', pt(X[0] + a, X[1] + b), 'avanzar desde P', `se avanzó una sola parte, y son ${q}`),
        et('SOLO-AVANCE', pt(q * a, q * b), 'hallar el avance de P a B', 'falta sumarlo a las coordenadas de P'),
      ],
      solucion: [[`De A a P hay ${p} ${p === 1 ? 'parte' : 'partes'}. Cada parte avanza `, Tx(f(a)), ' en x y ', Ty(f(b)), ' en y.'], [`De P a B hay ${q} ${q === 1 ? 'parte' : 'partes'} más: B = `, Tp(pt(...B)), '.']], _datos: { A, X, p, q },
    };
  }

  // ======================= Idea 3: baricentro y área =======================
  function baricentro(rng) {
    const V = [0, 1, 2].map(() => [rng.entero(-7, 8), rng.entero(-7, 8)]), S = [0, 1].map(i => V.reduce((s, w) => s + w[i], 0)); if (S.some(s => s % 3 || !s) || !det(...V) || V.slice(1).flat().includes(0)) return null;
    const G = S.map(s => s / 3), h = s => Number.isInteger(s / 2);
    return {
      enunciado: [`Un triángulo de cartón tiene sus vértices en ${pt(...V[0])}, ${pt(...V[1])} y ${pt(...V[2])}.`], pregunta: ['¿En qué punto se sostiene en equilibrio?'], datos: [D.bari], correcta: pt(...G),
      errores: [
        et('BAR-SUMA', pt(...S), 'sumar las tres x y las tres y', 'falta dividir entre 3'),
        S.every(h) ? et('BAR-MITAD', pt(S[0] / 2, S[1] / 2), 'sumar las tres x y las tres y', 'se dividió entre 2, y los vértices son tres') : null,
        h(V[1][0] + V[2][0]) && h(V[1][1] + V[2][1]) ? et('BAR-MEDIO-LADO', pt((V[1][0] + V[2][0]) / 2, (V[1][1] + V[2][1]) / 2), 'promediar coordenadas', 'faltó el primer vértice: ese es el punto medio de un lado') : null,
        et('BAR-SUMA', pt(G[0], S[1]), 'hallar la x', 'la y también se divide entre 3'),
        et('BAR-SUMA', pt(S[0], G[1]), 'hallar la y', 'la x también se divide entre 3'),
      ],
      solucion: [['x = (', `${V.map((w, i) => (i ? par(w[0]) : f(w[0]))).join(' + ')}) ÷ 3 = `, Tx(f(G[0])), '.'], ['y = (', `${V.map((w, i) => (i ? par(w[1]) : f(w[1]))).join(' + ')}) ÷ 3 = `, Ty(f(G[1])), '.']], _datos: { V },
    };
  }
  const TERRENO = ['Un terreno triangular', 'Un toldo triangular', 'Un jardín triangular'];
  function area(rng) {
    const V = [0, 1, 2].map(() => [rng.entero(-6, 6), rng.entero(-6, 6)]), [a, b, c] = V, d = det(a, b, c), u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - a[0], c[1] - a[1]];
    if (Math.abs(d) < 5 || [...u, ...w, b[0] - c[0], b[1] - c[1]].includes(0)) return null;
    const S = Math.abs(d) / 2, caja = (Math.max(a[0], b[0], c[0]) - Math.min(a[0], b[0], c[0])) * (Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]));
    return {
      enunciado: [`${rng.elegir(TERRENO)} tiene sus esquinas en ${pt(...a)}, ${pt(...b)} y ${pt(...c)}, con las coordenadas en metros.`], pregunta: ['¿Cuál es su área?'], datos: [D.area], correcta: S, despues: ' m²',
      errores: [
        en('AREA-MITAD', 2 * S, 'restar los productos cruzados', 'falta tomar la mitad'),
        en('AREA-CAJA', caja, 'encerrar el triángulo en un rectángulo', 'el triángulo no lo llena'),
        en('AREA-CAJA', caja / 2, 'tomar la mitad de un rectángulo', 'eso vale solo si un lado del triángulo es un lado del rectángulo'),
        en('AREA-CRUZ', Math.abs(u[0] * w[1] + w[0] * u[1]) / 2, 'multiplicar en cruz y tomar la mitad', 'los productos se sumaron, y se restan'),
        en('AREA-CRUZ', Math.abs(u[0] * w[1]) / 2, 'multiplicar en cruz y tomar la mitad', 'falta restar el otro producto'),
        en('AREA-MITAD-DOBLE', S / 2, 'restar los productos cruzados', 'se tomó la mitad dos veces'),
      ].filter(e => e && e.valor > 0),
      solucion: [['Desde el primer vértice, los lados avanzan ', `${pt(...u)} y ${pt(...w)}.`], [`${f(u[0])} · ${par(w[1])} − ${par(w[0])} · ${par(u[1])} = ${f(d)}. La mitad de ${f(Math.abs(d))} es `, Tp(f(S)), ' m².']], _datos: { V },
    };
  }
  function cuadrilatero(rng) {
    const A = [rng.entero(-5, 0), rng.entero(-5, 0)], B = [A[0] + rng.entero(4, 8), A[1] + rng.entero(-1, 2)], C = [B[0] + rng.entero(-1, 2), B[1] + rng.entero(3, 6)], E = [A[0] + rng.entero(-1, 2), A[1] + rng.entero(3, 7)];
    const d1 = det(A, B, C), d2 = det(A, C, E); if (!(d1 > 0 && d2 > 0 && det(B, C, E) > 0 && det(E, A, B) > 0) || d1 === d2) return null;
    const S = (d1 + d2) / 2, xs = [A, B, C, E].map(p => p[0]), ys = [A, B, C, E].map(p => p[1]), caja = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); if (caja === S) return null;
    return {
      enunciado: [`Un lote tiene cuatro esquinas. En orden, son ${pt(...A)}, ${pt(...B)}, ${pt(...C)} y ${pt(...E)}, con las coordenadas en metros.`], pregunta: ['¿Cuál es su área?'], datos: [D.area, D.diag], correcta: S, despues: ' m²',
      errores: [
        en('AREA-MITAD', 2 * S, 'sumar los dos determinantes', 'falta tomar la mitad'),
        en('AREA-UN-TRIANGULO', d1 / 2, 'hallar el área de un triángulo', 'falta el otro lado de la diagonal'),
        en('AREA-UN-TRIANGULO', d2 / 2, 'hallar el área de un triángulo', 'falta el otro lado de la diagonal'),
        en('AREA-CAJA', caja, 'encerrar el lote en un rectángulo', 'el lote no lo llena'),
        en('AREA-RESTA', Math.abs(d1 - d2) / 2, 'partir el lote en dos triángulos', 'las áreas se restaron, y se suman'),
      ],
      solucion: [[`Una diagonal lo parte en dos triángulos. Sus determinantes, desde ${pt(...A)}, son ${f(d1)} y ${f(d2)}.`], [`(${f(d1)} + ${f(d2)}) ÷ 2 = `, Tp(f(S)), ' m².']], _datos: { V: [A, B, C, E] },
    };
  }

  // ======================= Idea 4: pendiente e inclinación =======================
  const EXACTAS = [[45, '1'], [135, '−1'], [60, '√3'], [30, '√3/3'], [150, '−√3/3']];   // −√3 es la predicción de la teoría
  const APROX = [[37, 3, 4], [53, 4, 3], [143, -3, 4], [127, -4, 3]];
  const gr = t => `${f(t)}°`;
  function aAngulo(rng) {
    const [t, m] = rng.elegir(EXACTAS), ag = t > 90 ? 180 - t : t;
    return {
      enunciado: [`${rng.elegir(['El techo de una casa', 'Un cable tenso', 'La ladera de una loma', 'Una soga estirada'])} se dibuja en un plano como una recta de pendiente ${m}.`], pregunta: ['¿Cuál es su inclinación?'], datos: [D.tan, D.not, D.supl], correcta: gr(t),
      errores: [
        et('PEND-SIGNO', gr(180 - t), `hallar el ángulo agudo de ${gr(ag)}`, `con pendiente ${t > 90 ? 'negativa la recta baja' : 'positiva la recta sube'}, y en ese ángulo pasa lo contrario`),
        t > 90 ? et('INCL-NEGATIVA', gr(-ag), `hallar el ángulo agudo de ${gr(ag)}`, 'la inclinación va de 0° a 180° y nunca es negativa') : null,
        ag !== 45 ? et('INCL-COMPLEMENTO', gr(t > 90 ? 90 + ag : 90 - ag), 'buscar una tangente conocida', 'ese ángulo tiene la tangente inversa') : null,
        et('INCL-RECTO', gr(90), 'pensar en un ángulo', 'solo una recta vertical tiene esa inclinación'),
        ag !== 45 ? et('INCL-OTRA-TANGENTE', gr(t > 90 ? 135 : 45), 'fijarse en el signo', 'con esa inclinación la pendiente es 1 o −1') : et('PEND-GRADOS', gr(t > 90 ? 179 : 1), 'fijarse en el signo', 'la pendiente se tomó como si fueran grados'),
        ag === 45 ? et('INCL-OTRA-TANGENTE', gr(t > 90 ? 120 : 60), 'fijarse en el signo', 'el tamaño de esa tangente es √3') : null,
      ],
      solucion: [[`El ángulo agudo con tangente ${m.replace('−', '')} es ${gr(ag)}.`], t > 90 ? [`Como la pendiente es negativa, la inclinación es 180° − ${gr(ag)} = `, Th(gr(t)), '.'] : ['La pendiente es positiva, así que la inclinación es ', Th(gr(t)), '.']], _datos: { m, t },
    };
  }
  function entrePuntos(rng) {
    const [t, w, u] = rng.elegir([[45, 1, 1], [135, -1, 1], ...APROX]), k = u === 1 ? rng.entero(2, 7) : rng.entero(1, 3), A = [noCero(rng, -6, 4), noCero(rng, -6, 6)], B = [A[0] + k * u, A[1] + k * w], ap = u !== 1, m = frac(w, u);
    const ag = t > 90 ? 180 - t : t;
    return {
      enunciado: [`${rng.elegir(['Una rampa', 'Un riel recto', 'Un rayo de luz'])} pasa por A${pt(...A)} y B${pt(...B)}.`], pregunta: [`¿Cuál es${ap ? ', aproximadamente,' : ''} su inclinación?`], datos: ap ? [D.pend, D.tan, D.t37, D.supl] : [D.pend, D.tan, D.not, D.supl], correcta: gr(t),
      errores: [
        et('PEND-SIGNO', gr(180 - t), 'hallar el tamaño de la pendiente', `se perdió su signo: de A a B la recta ${w > 0 ? 'sube' : 'baja'}`),
        t > 90 ? et('INCL-NEGATIVA', gr(-ag), `hallar la pendiente, ${m}`, 'la inclinación va de 0° a 180° y nunca es negativa') : null,
        ap ? et('PEND-INVERSA', gr(t > 90 ? 90 + ag : 90 - ag), 'usar los dos avances', 'se dividió el horizontal entre el vertical') : et('INCL-OTRA-TANGENTE', gr(t > 90 ? 120 : 60), 'fijarse en el signo', 'el tamaño de esa tangente es √3'),
        et('INCL-RECTO', gr(90), 'pensar en un ángulo', 'solo una recta vertical tiene esa inclinación'),
        !ap ? et('INCL-OTRA-TANGENTE', gr(t > 90 ? 150 : 30), 'fijarse en el signo', 'el tamaño de esa tangente es √3/3') : et('INCL-OTRA-TANGENTE', gr(t > 90 ? 135 : 45), 'fijarse en el signo', 'en esa inclinación los dos avances son iguales'),
      ],
      solucion: [['La pendiente es ', Ty(f(k * w)), ' ÷ ', Tx(f(k * u)), ` = ${m}.`], [t > 90 ? `Es negativa: la inclinación es 180° − ${gr(ag)} ${ap ? '≈' : '='} ` : `El ángulo con esa tangente ${ap ? 'es aproximadamente' : 'es'} `, Th(gr(t)), '.']], _datos: { A, B },
    };
  }
  function falta(rng) {
    const [t, w, u] = rng.elegir([[45, 1, 1], [135, -1, 1], ...APROX]), k = u === 1 ? rng.entero(3, 8) : rng.entero(1, 3), A = [noCero(rng, -6, 5), noCero(rng, -6, 6)], n = A[0] + k * u, y = A[1] + k * w, ap = u !== 1; if (!n) return null;
    return {
      enunciado: [`La recta que pasa por A${pt(...A)} y B(n; ${f(y)}) tiene una inclinación de ${gr(t)}.`], pregunta: [`¿Cuánto vale n${ap ? ', aproximadamente' : ''}?`], datos: ap ? [D.pend, D.tan, D.t37, D.supl] : [D.pend, D.tan, D.not, D.supl], correcta: n,
      errores: [
        en('PEND-SIGNO', A[0] - k * u, `hallar que el avance horizontal mide ${f(k * u)}`, 'se fue hacia el otro lado de A, y ahí la pendiente tendría el signo contrario'),
        en('SOLO-AVANCE', k * u, 'hallar el avance horizontal', `falta sumarlo a la x de A, ${f(A[0])}`),
        ap ? en('PEND-INVERSA', A[0] + k * Math.abs(w) * Math.abs(w) / u, 'partir de la x de A', 'se usó la pendiente al revés') : en('PEND-AVANCE-MAL', A[0] + 2 * k, 'partir de la x de A', 'se avanzó el doble de lo que cambia la y'),
        en('PEND-SIN-DIVIDIR', A[0] + k * w, 'hallar el avance vertical', 'se sumó a la x sin dividirlo entre la pendiente'),
        en('COPIA-DATO', y, 'usar el punto B', 'esa es su y'),
        en('PEND-AVANCE-MAL', A[0] + k * u + (w > 0 ? 1 : 2) * u, 'partir de la x de A', 'se avanzó de más: con ese n la inclinación sale menos empinada'),
      ],
      solucion: [[`La pendiente es tan ${gr(t)} ${ap ? '≈' : '='} ${frac(w, u)}, y la y cambia `, Ty(f(k * w)), '.'], [`El avance horizontal es ${f(k * w)} ÷ ${/\//.test(frac(w, u)) ? `(${frac(w, u)})` : par(w)} = `, Tx(f(k * u)), `. Entonces n = ${f(A[0])} + ${f(k * u)} = `, Tp(f(n)), '.']], _datos: { A, y, t },
    };
  }

  // ======================= Idea 5: ecuaciones =======================
  function leer(rng) {
    const A = noCero(rng, -7, 7), B = noCero(rng, -6, 6), C = noCero(rng, -12, 12); if (Math.abs(B) === 1 || Math.abs(A) === Math.abs(B) || mcd(A, B) > 1) return null;
    return {
      enunciado: [`La ecuación de una recta es ${recta(A, B, C)}.`], pregunta: ['¿Cuál es su pendiente?'], datos: [D.mb], correcta: frac(-A, B),
      errores: [
        et('ECU-M-GENERAL', f(A), 'mirar el número que va con x', 'todavía no se despejó la y'),
        et('PEND-SIGNO', frac(A, B), 'dividir entre el número que va con y', 'el término con x no cambió de signo al pasar de lado'),
        et('PEND-INVERSA', frac(-B, A), 'cambiar el signo', 'se dividió al revés'),
        et('ECU-CORTE-POR-M', frac(-C, B), 'despejar la y', 'ese es el corte con el eje y'),
        et('ECU-M-GENERAL', f(-A), 'pasar el término con x al otro lado', `falta dividir entre ${f(B)}`),
      ],
      solucion: [[`Se despeja y: ${B < 0 ? '−' : ''}${ter(B, 'y')} = ${A > 0 ? '−' : ''}${ter(A, 'x')}${mas(-C)}.`], [`Al dividir entre ${f(B)}, el número de la x es `, Tp(frac(-A, B)), '.']], _datos: { A, B, C },
    };
  }
  function porPunto(rng) {
    const m = rng.elegir([2, 3, 4, 5, -2, -3, -4, -5]), x = noCero(rng, -5, 5), y = noCero(rng, -8, 8), b = y - m * x; if (!b || x === y || (m === 3 && x === 2)) return null;
    return {
      enunciado: [`Una recta tiene pendiente ${f(m)} y pasa por el punto ${pt(x, y)}.`], pregunta: ['¿Cuál es su ecuación?'], datos: [D.mb, D.cumple], correcta: ec(m, 1, b),
      errores: [
        et('ECU-B-PUNTO', ec(m, 1, y), 'poner la pendiente con la x', `${f(y)} es la y del punto, no el corte con el eje y`),
        et('ECU-SIGNO', ec(m, 1, y + m * x), 'reemplazar el punto', 'al despejar b, el producto se sumó en lugar de restarse'),
        x - m * y ? et('ECU-INVIERTE', ec(m, 1, x - m * y), 'reemplazar el punto', 'se cambiaron de lugar la x y la y') : null,
        y + m * x ? et('PEND-SIGNO', ec(-m, 1, y + m * x), 'hacer que la recta pase por el punto', 'la pendiente perdió su signo') : null,
        et('PEND-SIGNO', ec(-m, 1, b), 'hallar el corte con el eje y', 'la pendiente tiene el signo cambiado'),
      ],
      solucion: [[`El punto cumple la ecuación: ${f(y)} = ${f(m)} · ${par(x)} + b. Entonces b = `, Ty(f(b)), '.'], ['La recta es ', Tp(ec(m, 1, b)), '.']], _datos: { m, x, y },
    };
  }
  function corteX(rng) {
    const c = noCero(rng, -6, 6), u = rng.entero(1, 3), m = noCero(rng, -4, 4), A = [c - u, -m * u], k = rng.entero(2, 4), B = [c + k, m * k], b = -m * c; if (Math.abs(m) === 1 && rng.entero(0, 1)) return null;
    return {
      enunciado: [`Una recta pasa por A${pt(...A)} y B${pt(...B)}.`], pregunta: ['¿En qué punto corta al eje x?'], datos: [D.ejes, D.pend, D.mb], correcta: pt(c, 0),
      errores: [
        et('CORTE-OTRO-EJE', pt(0, b), 'hallar la ecuación', 'ese es el corte con el eje y'),
        et('ECU-SIGNO', pt(-c, 0), 'poner y = 0', 'al despejar x se perdió un signo'),
        et('CORTE-OTRO-EJE', pt(0, c), 'hallar el número del corte', 'en el eje x, la que vale 0 es la y'),
        et('CORTE-B-COMO-X', pt(b, 0), 'hallar el corte con el eje y', 'ese número se puso como x, y falta dividirlo entre la pendiente'),
        Number.isInteger((A[0] + B[0]) / 2) ? et('DIV-MEDIO', pt((A[0] + B[0]) / 2, 0), 'buscar un punto entre A y B', 'esa es la x del punto medio, y la recta corta al eje en otro lugar') : null,
      ],
      solucion: [[`La pendiente es ${f(m * (k + u))} ÷ ${f(k + u)} = ${f(m)}. Desde A hay que cambiar la y en ${f(m * u)} para llegar a 0.`], [`Eso toma un avance horizontal de ${f(u)}: x = ${f(A[0])} + ${f(u)} = `, Tx(f(c)), '. El punto es ', Tp(pt(c, 0)), '.']], _datos: { A, B },
    };
  }

  // ======================= Idea 6: dos rectas =======================
  function perpendicular(rng) {
    const u = rng.entero(1, 6), w = noCero(rng, -6, 6), A = [noCero(rng, -5, 5), noCero(rng, -5, 5)], k = rng.entero(1, 2), B = [A[0] + k * u, A[1] + k * w]; if (mcd(u, w) > 1 || u === Math.abs(w) || (u === 3 && w === 2)) return null;
    return {
      enunciado: [`La recta r pasa por ${pt(...A)} y ${pt(...B)}.`], pregunta: ['¿Cuál es la pendiente de una recta perpendicular a r?'], datos: [D.pend, D.perp], correcta: frac(-u, w),
      errores: [
        et('PAR-PERP', frac(w, u), 'hallar la pendiente de r', 'esa es la de una paralela'),
        et('PERP-INVERSA', frac(-w, u), 'cambiar el signo de la pendiente de r', 'falta invertir la fracción'),
        et('PERP-SIGNO', frac(u, w), 'invertir la pendiente de r', 'falta cambiar el signo'),
        et('PERP-PRODUCTO', '−1', 'recordar el número −1', 'ese es el producto de las dos pendientes'),
      ],
      solucion: [['La pendiente de r es ', Ty(f(k * w)), ' ÷ ', Tx(f(k * u)), ` = ${frac(w, u)}.`], ['Se invierte y se cambia el signo: ', Tp(frac(-u, w)), '.']], _datos: { A, B },
    };
  }
  const TODAS = [[0, '0'], [30, '√3/3'], [45, '1'], [60, '√3'], [120, '−√3'], [135, '−1'], [150, '−√3/3']];
  function angulo(rng) {
    const [t1, m1] = rng.elegir(TODAS), [t2, m2] = rng.elegir(TODAS), d = t2 - t1, ag = d > 90 ? 180 - d : d; if (d <= 0 || d === 90) return null;
    return {
      enunciado: [`Dos ${rng.elegir(['pistas rectas', 'cables tensos', 'canales rectos'])} se cruzan. En un plano, sus pendientes son ${m1} y ${m2}.`], pregunta: ['¿Cuánto mide el ángulo agudo que forman?'], datos: [D.tan, D.not, D.supl], correcta: gr(ag),
      errores: [
        et('ANG-OBTUSO', gr(180 - ag), 'hallar los ángulos del cruce', 'ese es el obtuso, y piden el agudo'),
        t1 && t1 !== ag ? et('ANG-UNA', gr(t1), 'hallar la primera inclinación', 'ese ángulo es con el eje x') : null,
        t2 !== ag ? et('ANG-UNA', gr(t2), 'hallar la segunda inclinación', 'ese ángulo es con el eje x') : null,
        t1 + t2 < 180 && t1 + t2 !== ag ? et('ANG-SUMA', gr(t1 + t2), 'hallar las dos inclinaciones', 'se sumaron, y el giro de una a otra es su diferencia') : null,
        ag % 30 ? et('ANG-INCLINACION', gr(ag === 15 ? 30 : ag + 15), 'restar inclinaciones', 'una de las dos no corresponde a su pendiente') : et('ANG-INCLINACION', gr(ag + 15), 'restar inclinaciones', 'una de las dos no corresponde a su pendiente'),
        et('ANG-COMPLEMENTO', gr(90 - ag), 'buscar un ángulo agudo', 'ese es el complemento del que forman las rectas'),
      ],
      solucion: [['Las inclinaciones son ', Th(gr(t1)), ' y ', Th(gr(t2)), `. Su diferencia es ${gr(d)}.`], d > 90 ? [`Pasa de 90°, así que el agudo es 180° − ${gr(d)} = `, Tp(gr(ag)), '.'] : ['Es menor que 90°, así que el ángulo agudo es ', Tp(gr(ag)), '.']], _datos: { m1, m2 },
    };
  }
  function paso(rng) {
    const m = rng.elegir([2, 3, 4, -2, -3, -4]), b0 = noCero(rng, -6, 6), para = rng.entero(0, 1) === 1, x = para ? noCero(rng, -4, 4) : noCero(rng, -2, 2) * Math.abs(m), y = noCero(rng, -7, 7), b = para ? y - m * x : y + x / m; if (!b || b === b0 || y === m * x + b0) return null;
    const otro = para ? null : y - m * x;
    return {
      enunciado: [`Una calle sigue la recta ${ec(m, 1, b0)}. Otra calle es ${para ? 'paralela' : 'perpendicular'} a ella y pasa por ${pt(x, y)}.`], pregunta: ['¿Cuál es la ecuación de la segunda calle?'], datos: [para ? D.para : D.perp, D.mb, D.cumple], correcta: para ? ec(m, 1, b) : ec(-1, m, b),
      errores: [
        para ? et('ECU-B-PUNTO', ec(m, 1, b0 === y ? -b0 : y), 'usar la misma pendiente', 'el último número no es el corte de la segunda calle') : et('PAR-PERP', ec(m, 1, otro), 'hacer que pase por el punto', 'esa es la paralela'),
        para ? et('ECU-SIGNO', ec(m, 1, y + m * x), 'usar la misma pendiente', 'al despejar b, el producto se sumó en lugar de restarse') : et('PERP-SIGNO', ec(1, m, y - x / m), 'invertir la pendiente', 'falta cambiarle el signo'),
        para ? et('PERP-SIGNO', ec(-m, 1, y + m * x), 'hacer que pase por el punto', 'la pendiente cambió de signo, y en una paralela es la misma') : et('PERP-INVERSA', ec(-m, 1, y + m * x), 'cambiar el signo de la pendiente', 'falta invertirla'),
        para ? et('PAR-PERP', ec(-1, m, b0), 'usar las dos pendientes', 'esa recta es perpendicular a la primera') : et('ECU-COPIA-CORTE', ec(-1, m, b0), 'hallar la pendiente', 'el corte se copió de la primera calle, y así no pasa por el punto'),
        para ? null : et('ECU-B-PUNTO', ec(-1, m, y), 'hallar la pendiente', `${f(y)} es la y del punto, no el corte con el eje y`),
      ],
      solucion: [[para ? `La pendiente es la misma, ${f(m)}.` : `La pendiente se invierte y cambia de signo: ${frac(-1, m)}.`], [`El punto cumple la ecuación: ${f(y)} = ${para ? f(m) : `(${frac(-1, m)})`} · ${par(x)} + b, y b = ${f(b)}. La recta es `, Tp(para ? ec(m, 1, b) : ec(-1, m, b)), '.']], _datos: { m, b0, x, y, para },
    };
  }
  function lejos(rng) {
    const [p, q, n] = rng.elegir([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10]]), g = mcd(p, q), A = p, B = sg(rng) * q, x = noCero(rng, -6, 6), y = noCero(rng, -6, 6), k = rng.entero(1, 6), C = sg(rng) * k * n - A * x - B * y; if (!C || Math.abs(C) > 70 || mcd(g, C) > 1) return null;
    const val = Math.abs(A * x + B * y + C);
    return {
      enunciado: [`Un río sigue la recta ${recta(A, B, C)}, y un pueblo está en ${pt(x, y)}, con las coordenadas en km.`], pregunta: ['¿Cuánto mide el camino más corto del pueblo al río?'], datos: [D.dpr], correcta: k, despues: ' km',
      errores: [
        en('DIST-SIN-NORMA', val, 'reemplazar el punto en la ecuación', `falta dividir entre ${n}`),
        en('DIST-SUMA-COEF', val / (p + q), 'reemplazar el punto en la ecuación', `se dividió entre ${f(p)} + ${f(q)}, y va la raíz de la suma de sus cuadrados`),
        en('DIST-SIN-C', Math.abs(A * x + B * y) / n, `dividir entre ${n}`, `falta contar el ${f(C)} de la ecuación`),
        en('DIST-NO-PERP', val / q, 'reemplazar el punto en la ecuación', 'eso mide el camino vertical, y el más corto es el perpendicular'),
        en('DIST-SIGNO-TERMINO', Math.abs(A * x - B * y + C) / n, `dividir entre ${n}`, 'el término con y se tomó con el signo contrario'),
        en('DIST-NO-PERP', val / p, 'reemplazar el punto en la ecuación', 'eso mide el camino horizontal, y el más corto es el perpendicular'),
      ].filter(e => e && e.valor > 0),
      solucion: [[`Se reemplaza el punto: ${f(A)} · ${par(x)} ${B < 0 ? '−' : '+'} ${f(q)} · ${par(y)}${mas(C)} = ${f(A * x + B * y + C)}.`], [`Se divide su valor absoluto entre √(${f(p)}² + ${f(q)}²) = ${n}: `, Tp(f(k)), ' km.']], _datos: { A, B, C, x, y },
    };
  }

  const CONSTRUIR = { tramo, perimetro, equidista, extremo, reparto, prolonga, baricentro, area, cuadrilatero, 'a-angulo': aAngulo, 'entre-puntos': entrePuntos, falta,
    leer, 'por-punto': porPunto, 'corte-x': corteX, perpendicular, angulo, paso, distancia: lejos };

  return { id: ID, titulo: 'La recta en el plano: práctica', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
