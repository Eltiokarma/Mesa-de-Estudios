/*
 * Generador «Geometría analítica»: la práctica de las seis ideas de geometria.geometria-analitica
 * (contenido/teoria/geometria/geometria-analitica.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['geometria-analitica-practica']) y en Node (require). No usa ningún motor ni el código de la teoría.
 *
 * Propuesta: docs/tanda-b2/propuesta-geometria.md. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   distancia-y-division   tramo (1) · fraccion (2) · coordenada (3)
 *   pendiente-y-recta      pendiente (1) · alineados (2) · triangulo-ejes (3)
 *   distancia-punto-recta  a-recta (1) · paralelas (2) · area (3)
 *   circunferencia         leer (1) · radio-general (2) · tangente (3)
 *   parabola               foco-directriz (1) · directriz (2) · hondo (3)
 *   elipse                 suma (1) · focal (2) · ecuacion (3)
 *
 * Colores, solo en la solución y los de la teoría: lo ancho naranja (x: o), lo alto turquesa (y: i), distancia o número
 * pedido violeta (p: f). Ni carmín ni verde. Datos (contrato, punto 13): definiciones y reglas, nunca el paso hecho.
 * Errores: los GE-AN* son hipótesis de diseño de la teoría. La práctica no repite ninguna Predice de la unidad. Cuentas
 * rehechas por otro camino en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geometria-analitica-practica';
  const TEO = 'contenido/teoria/geometria/geometria-analitica.js';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const par = w => (w < 0 ? `(${f(w)})` : f(w));
  const pt = (a, b) => `(${f(a)}; ${f(b)})`;
  const cuad = (l, h) => (h ? `(${l}${mas(-h)})²` : `${l}²`);
  const circ = (h, k, r2) => `${cuad('x', h)} + ${cuad('y', k)} = ${f(r2)}`;
  const ter = (n, l) => `${Math.abs(n) === 1 ? '' : f(Math.abs(n))}${l}`;
  const recta = (A, B, C) => `${A < 0 ? '−' : ''}${ter(A, 'x')} ${B < 0 ? '−' : '+'} ${ter(B, 'y')}${mas(C)} = 0`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const elip = (a2, b2) => `x²/${f(a2)} + y²/${f(b2)} = 1`;

  const VARS = { x: { nombre: 'lo que va a lo ancho', color: 'o' }, y: { nombre: 'lo que va a lo alto', color: 'i' }, p: { nombre: 'la distancia o el número pedido', color: 'f' } };
  const Tx = t => v('x', t), Ty = t => v('y', t), Tp = t => v('p', t);

  // ---- Errores ----  «Bien …. Pero …; así sale <la alternativa>.»
  const frase = (t, bien, pero) => `Bien ${bien}. Pero ${pero}; así sale ${t}.`;
  const R = { respaldo: 'hipotesis', fuente: TEO };
  const et = (id, texto, bien, pero) => Object.assign({ id, clave: texto, texto, explicacion: frase(texto, bien, pero) }, R);
  const en = (id, valor, bien, pero) => (Number.isFinite(valor) && Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-9 ? Object.assign({ id, valor, texto: f(valor), explicacion: frase(f(valor), bien, pero) }, R) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    dist: 'La distancia es la raíz de la suma de los cuadrados de los dos avances',
    avance: 'Avance: coordenada de llegada menos coordenada de partida',
    pend: 'La pendiente es lo que cambia y entre lo que cambia x',
    recta1: 'En una recta, la pendiente es la misma entre dos puntos cualesquiera',
    ejes: 'En el eje x, y vale 0; en el eje y, x vale 0',
    area: 'Área de un triángulo: base por altura, entre 2',
    dpr: 'Distancia de (x; y) a Ax + By + C = 0: |Ax + By + C| entre √(A² + B²)',
    circ: 'Centro (h; k) y radio r: (x − h)² + (y − k)² = r²',
    completar: 'x² + 2hx + h² = (x + h)²',
    tang: 'La tangente es perpendicular al radio en el punto de contacto',
    par: 'Vértice en el origen, abre hacia arriba: x² = 4py; p va del vértice al foco',
    part: 'Vértice en (h; k), abre hacia arriba: (x − h)² = 4p(y − k)',
    dire: 'La directriz está a p del vértice, del lado contrario al foco',
    elip: 'En la elipse, c² = a² − b²; a es el semieje mayor y c va del centro a un foco',
    suma: 'Las distancias de un punto de la elipse a los dos focos suman 2a',
    exc: 'La excentricidad es c/a',
    ecel: 'Elipse con centro en el origen: x²/(semieje en x)² + y²/(semieje en y)² = 1',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    'distancia-y-division': ['tramo', 'fraccion', 'coordenada'],
    'pendiente-y-recta': ['pendiente', 'alineados', 'triangulo-ejes'],
    'distancia-punto-recta': ['a-recta', 'paralelas', 'area'],
    circunferencia: ['leer', 'radio-general', 'tangente'],
    parabola: ['foco-directriz', 'directriz', 'hondo'],
    elipse: ['suma', 'focal', 'ecuacion'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'tramo', 'papel-2': 'leer', 'papel-3': 'foco-directriz', 'papel-4': 'fraccion', 'papel-5': 'alineados',
    'papel-6': 'focal', 'papel-7': 'area', 'papel-8': 'tangente' };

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
  const NORMAL = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]];
  const sg = rng => rng.elegir([1, -1]);

  // ======================= Idea 1: distancia y división =======================
  const VIAJES = [['Un dron vuela en línea recta de', 'a', 'm'], ['En un plano, el poste está en', 'y la casa, en', 'm'], ['Una paloma vuela en línea recta de', 'a', 'km']];
  function tramo(rng) {
    const [p, q, d] = rng.elegir(TERNAS), A = [noCero(rng, -7, 7), noCero(rng, -7, 7)], s = sg(rng), t = sg(rng), B = [A[0] + s * p, A[1] + t * q], [a, m, u] = rng.elegir(VIAJES);
    return {
      enunciado: [`${a} ${pt(...A)} ${m} ${pt(...B)}, con las coordenadas en ${u}.`], pregunta: ['¿Qué distancia hay entre los dos puntos?'], datos: [D.dist], correcta: d, despues: ` ${u}`,
      errores: [
        en('GE-AN1', p + q, `hallar los avances ${f(p)} y ${f(q)}`, 'se sumaron, como si se caminara en escalera'),
        en('GE-AN1', d * d, 'usar Pitágoras', 'falta sacar la raíz'),
        en('GE-AN1', Math.abs(p - q), `hallar los avances ${f(p)} y ${f(q)}`, 'se restaron entre sí'),
        en('GE-AN1', Math.max(p, q), 'hallar un avance', 'falta el otro, y juntarlos con Pitágoras'),
        en('GE-AN1', Math.min(p, q), 'hallar un avance', 'falta el otro, y juntarlos con Pitágoras'),
      ],
      solucion: [[`Los avances son ${f(s * p)} y ${f(t * q)}, y ${f(p)}² + ${f(q)}² = ${f(d * d)}.`], ['La distancia es ', Tp(f(d)), ` ${u}.`]], _datos: { A, B },
    };
  }
  function fraccion(rng) {
    const n = rng.elegir([3, 4, 5, 6]), k = rng.entero(1, n - 1); if (mcd(n, k) !== 1 || 2 * k === n || (n === 3 && k === 1)) return null;
    const A = [noCero(rng, -6, 6), noCero(rng, -6, 6)], a = noCero(rng, -3, 3), b = noCero(rng, -3, 3), B = [A[0] + n * a, A[1] + n * b], w = n - k; if (Math.abs(a) === Math.abs(b)) return null;
    return {
      enunciado: [`Un bus va en línea recta del paradero A${pt(...A)} al paradero B${pt(...B)}. Ya recorrió ${f(k)}/${f(n)} del camino.`], pregunta: ['¿En qué punto está?'], datos: [D.avance], correcta: pt(A[0] + k * a, A[1] + k * b),
      errores: [
        et('GE-AN2', pt(A[0] + w * a, A[1] + w * b), 'partir el camino', `esa parte se contó desde B, y el bus salió de A`),
        et('GE-AN2', pt(k * a, k * b), `tomar ${f(k)}/${f(n)} de cada avance`, 'falta sumarlo al punto de partida'),
        et('GE-AN2', pt(A[0] + k * a, B[1]), 'hallar lo que avanzó a lo ancho', 'a lo alto también avanzó solo una parte'),
        et('GE-AN2', pt(A[0] + a, A[1] + b), `partir el camino en ${f(n)}`, `se contó una sola parte, y son ${f(k)}`),
        et('GE-AN2', pt(B[0], A[1] + k * b), 'hallar lo que avanzó a lo alto', 'a lo ancho también avanzó solo una parte'),
      ],
      solucion: [[`De A a B se avanza ${f(n * a)} y ${f(n * b)}. ${f(k)}/${f(n)} de eso es ${f(k * a)} y ${f(k * b)}.`], ['Está en (', Tx(f(A[0] + k * a)), '; ', Ty(f(A[1] + k * b)), ').']], _datos: { A, B, n, k },
    };
  }
  function coordenada(rng) {
    const [p, q, d] = rng.elegir(TERNAS), a = noCero(rng, -8, 8), b = noCero(rng, -6, 6), t = sg(rng), der = rng.entero(0, 1) === 1, V = der ? a + p : a - p; if (!V) return null;
    return {
      enunciado: [`Los puntos A${pt(a, b)} y B(x; ${f(b + t * q)}) están a ${f(d)} de distancia, y B está a la ${der ? 'derecha' : 'izquierda'} de A.`], pregunta: ['¿Cuánto vale x?'], datos: [D.dist], correcta: V,
      errores: [
        en('GE-AN1', der ? a - p : a + p, `hallar el avance ${f(p)}`, `ese punto queda al otro lado de A`),
        en('GE-AN1', der ? p : -p, `hallar el avance ${f(p)}`, `falta contarlo desde la x de A, ${f(a)}`),
        en('GE-AN1', der ? a + d - q : a - (d - q), 'partir de la x de A', 'se restaron las medidas, y hay que restar sus cuadrados'),
        en('GE-AN1', der ? a + d : a - d, 'partir de la x de A', `se avanzaron los ${f(d)} a lo ancho, y una parte va a lo alto`),
        en('GE-AN1', der ? a + q : a - q, 'partir de la x de A', `${f(q)} es el avance a lo alto`),
      ],
      solucion: [[`A lo alto se avanza ${f(q)}. A lo ancho, √(${f(d)}² − ${f(q)}²) = ${f(p)}.`], [`x = ${f(a)} ${der ? '+' : '−'} ${f(p)} = `, Tx(f(V)), '.']], _datos: { a, b, y: b + t * q, d, der },
    };
  }

  // ======================= Idea 2: pendiente y recta =======================
  function pendiente(rng) {
    const m = rng.elegir([2, 3, 4, 5, -2, -3, -4]), d = rng.entero(2, 4), x = noCero(rng, -5, 4), y = noCero(rng, -7, 7), X = x + d, Y = y + m * d; if (!X || !Y) return null;
    return {
      enunciado: [`Un camino recto pasa por los puntos ${pt(x, y)} y ${pt(X, Y)} de un corte del cerro.`], pregunta: ['¿Cuál es su pendiente?'], datos: [D.pend], correcta: m,
      errores: [
        en('GE-AN3', -m, 'dividir los dos avances', 'se restó en un orden arriba y en el otro abajo'),
        en('GE-AN3', m * d, 'hallar lo que cambia y', `eso ocurre en ${f(d)} de avance, y falta dividir`),
        en('GE-AN3', 1 / m, 'hallar los dos avances', 'se dividió al revés'),
        en('GE-AN3', d, 'hallar un avance', 'es el de x, y falta el de y'),
        en('GE-AN3', m * d - d, 'hallar los dos avances', 'se restaron, y toca dividirlos'),
        en('GE-AN3', -m * d, 'mirar lo que cambia y', 'se restó al revés y falta dividir'),
      ],
      solucion: [[`y cambia ${f(m * d)} mientras x aumenta ${f(d)}.`], ['La pendiente es ', Tp(f(m)), '.']], _datos: { A: [x, y], B: [X, Y] },
    };
  }
  function alineados(rng) {
    const q = rng.elegir([1, 2, 3]), p = noCero(rng, -4, 4), x = noCero(rng, -4, 4), y = noCero(rng, -6, 6), u = rng.entero(1, 3), w = rng.entero(1, 4); if (mcd(p, q) !== 1 || u === w) return null;
    const B = [x + q * u, y + p * u], X = B[0] + q * w, V = B[1] + p * w; if (!V || !X || !B[0] || !B[1]) return null;
    return {
      enunciado: [`Los puntos ${pt(x, y)}, ${pt(...B)} y (${f(X)}; k) están en una misma recta.`], pregunta: ['¿Cuánto vale k?'], datos: [D.pend, D.recta1], correcta: V,
      errores: [
        en('GE-AN3', B[1] - p * w, 'hallar cuánto cambia y', `al seguir hacia la derecha la recta ${p > 0 ? 'sube' : 'baja'}, y se fue al revés`),
        en('GE-AN3', B[1] + p * u, 'seguir desde el segundo punto', 'se repitió el mismo cambio, y el nuevo avance no mide lo mismo'),
        en('GE-AN3', y + p * w, 'hallar cuánto cambia y', `ese cambio va desde el segundo punto, no desde el primero`),
        en('GE-AN3', p * w, 'hallar cuánto cambia y', `falta sumarlo a la y del segundo punto`),
        en('GE-AN3', B[1] + q * w, 'seguir desde el segundo punto', 'se sumó el avance de x como si fuera el de y'),
      ],
      solucion: [[`De un punto al otro, y cambia ${f(p * u)} mientras x aumenta ${f(q * u)}. En los ${f(q * w)} que siguen, y cambia ${f(p * w)}.`], [`k = ${f(B[1])}${mas(p * w)} = `, Ty(f(V)), '.']], _datos: { A: [x, y], B, X },
    };
  }
  function trianguloEjes(rng) {
    const a = noCero(rng, -9, 9), b = noCero(rng, -9, 9), g = mcd(a, b), S = Math.abs(a * b) / 2; if (Math.abs(a) === Math.abs(b) || Math.abs(a * b) < 4) return null;
    const A = b / g * (b < 0 ? -1 : 1), B = a / g * (b < 0 ? -1 : 1), C = -a * b / g * (b < 0 ? -1 : 1);   // bx + ay − ab = 0, entre su mcd
    return {
      enunciado: [`La recta ${recta(A, B, C)} forma un triángulo con los dos ejes.`], pregunta: ['¿Cuál es su área?'], datos: [D.ejes, D.area], correcta: S,
      errores: [
        en('GE-AN3', 2 * S, 'hallar los dos cortes con los ejes', 'falta dividir entre 2'),
        en('GE-AN3', Math.abs(A * B) / 2, 'multiplicar y dividir entre 2', 'se usaron los números que van con x y con y, no los cortes'),
        en('GE-AN3', Math.abs(a) + Math.abs(b), 'hallar los dos cortes con los ejes', 'se sumaron los dos lados'),
        en('GE-AN3', Math.abs(C) / 2, 'usar la ecuación', 'se tomó la mitad del número suelto, sin hallar los cortes'),
        en('GE-AN3', Math.abs(C), 'usar la ecuación', 'ese es el número suelto, no un área'),
        en('GE-AN3', (Math.abs(a) + Math.abs(b)) / 2, 'hallar los dos cortes con los ejes', 'los lados se multiplican, y se sumaron'),
      ],
      solucion: [[`Corta los ejes en ${pt(a, 0)} y ${pt(0, b)}: los lados miden ${f(Math.abs(a))} y ${f(Math.abs(b))}.`], [`${f(Math.abs(a))} · ${f(Math.abs(b))} ÷ 2 = `, Tp(f(S)), '.']], _datos: { A, B, C },
    };
  }

  // ======================= Idea 3: distancia de un punto a una recta =======================
  function aRecta(rng) {
    const [n1, n2, N] = rng.elegir(NORMAL), A = n1, B = sg(rng) * n2, x = noCero(rng, -6, 6), y = noCero(rng, -6, 6), d = rng.entero(1, 6), s = sg(rng), C = s * d * N - A * x - B * y; if (!C || Math.abs(C) > 90) return null;
    if ((N === 10 && C % 2 === 0) || (A === 3 && B === 4 && C === -12)) return null;   // ni simplificable ni la recta de la Predice
    return {
      enunciado: [`Un poste está en ${pt(x, y)} y un cable va por la recta ${recta(A, B, C)}. Las coordenadas están en m.`], pregunta: ['¿A qué distancia del cable está el poste?'], datos: [D.dpr], correcta: d, despues: ' m',
      errores: [
        en('GE-AN6', d * N, 'reemplazar el punto en la recta', `falta dividir entre √(${f(A)}² + ${f(n2)}²) = ${f(N)}`),
        en('GE-AN6', s * d * N / (n1 + n2), 'reemplazar el punto en la recta', `se dividió entre ${f(n1)} + ${f(n2)}, y va la raíz de la suma de los cuadrados`),
        en('GE-AN6', Math.abs(A * x + B * y - C) / N, 'dividir entre la raíz', `el número suelto se usó con el signo cambiado`),
        en('GE-AN6', Math.abs(A * x + B * y) / N, 'dividir entre la raíz', `falta sumar el ${f(C)}`),
        en('GE-AN6', Math.abs(A * x - B * y + C) / N, 'dividir entre la raíz', `se cambió el signo del término con y`),
        en('GE-AN6', -d, 'dividir entre la raíz', 'una distancia no es negativa: van las barras'),
        en('GE-AN6', d * N / Math.max(n1, n2), 'reemplazar el punto en la recta', `se dividió entre ${f(Math.max(n1, n2))}, y va la raíz de la suma de los cuadrados`),
      ],
      solucion: [[`${f(A)} · ${par(x)} ${B < 0 ? '−' : '+'} ${f(n2)} · ${par(y)}${mas(C)} = ${f(s * d * N)}, y √(${f(n1)}² + ${f(n2)}²) = ${f(N)}.`], [`${f(d * N)} ÷ ${f(N)} = `, Tp(f(d)), '. Está a ', f(d), ' m.']], _datos: { A, B, C, x, y },
    };
  }
  function paralelas(rng) {
    const [n1, n2, N] = rng.elegir(NORMAL), A = n1, B = sg(rng) * n2, d = rng.entero(1, 6), C1 = noCero(rng, -30, 30), C2 = C1 - d * N; if (!C2 || Math.abs(C1) === Math.abs(C2) || (N === 10 && C1 % 2 === 0)) return null;
    return {
      enunciado: [`Los bordes de una pista siguen las rectas ${recta(A, B, C1)} y ${recta(A, B, C2)}, con las coordenadas en m.`], pregunta: ['¿Cuánto mide el ancho de la pista?'], datos: [D.dpr, 'La distancia entre dos paralelas es la de un punto de una a la otra'], correcta: d, despues: ' m',
      errores: [
        en('GE-AN6', d * N, 'restar los números sueltos', `falta dividir entre √(${f(n1)}² + ${f(n2)}²) = ${f(N)}`),
        en('GE-AN6', Math.abs(C1 + C2) / N, 'dividir entre la raíz', 'los números sueltos se sumaron, y se restan con su signo'),
        en('GE-AN6', d * N / (n1 + n2), 'restar los números sueltos', `se dividió entre ${f(n1)} + ${f(n2)}, y va la raíz de la suma de los cuadrados`),
        en('GE-AN6', Math.abs(C1) / N, 'dividir entre la raíz', 'esa es la distancia del origen a una de las rectas'),
        en('GE-AN6', Math.abs(C2) / N, 'dividir entre la raíz', 'esa es la distancia del origen a una de las rectas'),
        en('GE-AN6', d * N / 2, 'restar los números sueltos', 'se dividió entre 2, y va la raíz de la suma de los cuadrados'),
      ],
      solucion: [[`La resta de los números sueltos es ${f(C1)} − ${par(C2)} = ${f(d * N)}, y √(${f(n1)}² + ${f(n2)}²) = ${f(N)}.`], [`${f(d * N)} ÷ ${f(N)} = `, Tp(f(d)), '. La pista mide ', f(d), ' m.']], _datos: { A, B, C1, C2 },
    };
  }
  function area(rng) {
    const [n1, n2, N] = rng.elegir(NORMAL), A = n1, B = sg(rng) * n2, x = noCero(rng, -5, 5), y = noCero(rng, -5, 5), d = rng.entero(2, 6), s = sg(rng), C = s * d * N - A * x - B * y, L = rng.entero(3, 12), S = L * d / 2; if (!C || Math.abs(C) > 90 || (N === 10 && C % 2 === 0)) return null;
    return {
      enunciado: [`Un triángulo tiene un vértice en ${pt(x, y)}. El lado opuesto mide ${f(L)} y está en la recta ${recta(A, B, C)}.`], pregunta: ['¿Cuál es el área del triángulo?'], datos: [D.dpr, D.area], correcta: S,
      errores: [
        en('GE-AN6', 2 * S, `hallar la altura, ${f(d)}`, 'falta dividir entre 2'),
        en('GE-AN6', d, 'hallar la distancia del vértice a la recta', 'esa es la altura, y falta el área'),
        en('GE-AN6', L * d * N / 2, 'multiplicar base por altura', `a la altura le falta dividir entre ${f(N)}`),
        en('GE-AN6', L + d, `hallar la altura, ${f(d)}`, 'base y altura se multiplican, y se sumaron'),
        en('GE-AN6', L * Math.abs(A * x + B * y) / N / 2, 'usar base por altura entre 2', `en la altura falta el número suelto, ${f(C)}`),
        en('GE-AN6', (L + d) / 2, `hallar la altura, ${f(d)}`, 'base y altura se multiplican, y se sumaron'),
      ],
      solucion: [[`La altura es la distancia del vértice a la recta: ${f(d * N)} ÷ ${f(N)} = ${f(d)}.`], [`${f(L)} · ${f(d)} ÷ 2 = `, Tp(f(S)), '.']], _datos: { A, B, C, x, y, L },
    };
  }

  // ======================= Idea 4: la circunferencia =======================
  function leer(rng) {
    const h = noCero(rng, -7, 7), k = noCero(rng, -7, 7), r = rng.entero(2, 9), t = (a, b, c) => `${pt(a, b)} y ${f(c)}`; if (Math.abs(h) === Math.abs(k)) return null;
    return {
      enunciado: [`El borde de una pileta circular sigue la ecuación ${circ(h, k, r * r)}.`], pregunta: ['¿Cuáles son su centro y su radio?'], datos: [D.circ], correcta: t(h, k, r),
      errores: [
        et('GE-AN4', t(-h, -k, r), 'sacar la raíz del número de la derecha', 'en el paréntesis se resta el centro, así que sus signos son los contrarios'),
        et('GE-AN4', t(h, k, r * r), 'leer el centro', 'ese número es el radio al cuadrado, y falta la raíz'),
        et('GE-AN4', t(k, h, r), 'sacar la raíz del número de la derecha', 'la x y la y del centro están cambiadas'),
        et('GE-AN4', t(-h, -k, r * r), 'mirar los números de los paréntesis', 'fallan los signos del centro y la raíz'),
        et('GE-AN4', t(-h, k, r), 'sacar la raíz del número de la derecha', `el paréntesis de x vale 0 en x = ${f(h)}`),
      ],
      solucion: [[`Los paréntesis valen 0 en x = ${f(h)} e y = ${f(k)}, y √${f(r * r)} = ${f(r)}.`], ['El centro es (', Tx(f(h)), '; ', Ty(f(k)), ') y el radio, ', Tp(f(r)), '.']], _datos: { h, k, r },
    };
  }
  function radioGeneral(rng) {
    const h = noCero(rng, -6, 6), k = noCero(rng, -6, 6), r = rng.entero(2, 9), q = h * h + k * k - r * r; if (!q || (h === 2 && k === -3)) return null;
    const s = h * h + k * k;
    return {
      enunciado: [`Una circunferencia tiene la ecuación x² + y²${mas(-2 * h).replace(/\d+$/, z => `${z}x`)}${mas(-2 * k).replace(/\d+$/, z => `${z}y`)}${mas(q)} = 0.`], pregunta: ['¿Cuánto mide su radio?'], datos: [D.circ, D.completar], correcta: r,
      errores: [
        en('GE-AN4', r * r, 'completar los cuadrados', 'ese es el radio al cuadrado, y falta la raíz'),
        en('GE-AN4', Math.sqrt(s), 'completar los cuadrados', `falta pasar el ${f(q)} al otro lado`),
        en('GE-AN4', Math.sqrt(s + q), 'completar los cuadrados', `el ${f(q)} pasó al otro lado con el mismo signo`),
        en('GE-AN4', Math.sqrt(-q), 'pasar el número suelto', 'faltan los cuadrados que se completaron'),
        en('GE-AN4', Math.abs(h) + Math.abs(k), 'tomar las mitades', 'se sumaron sin elevarlas al cuadrado'),
        en('GE-AN4', Math.abs(q), 'mirar el número suelto', 'ese número no es el radio: faltan los cuadrados'),
        en('GE-AN4', r * r / 2, `llegar a ${f(r * r)}`, 'sacar la raíz no es dividir entre 2'),
        en('GE-AN4', Math.abs(Math.abs(h) - Math.abs(k)), 'tomar las mitades', 'se restaron, y se suman sus cuadrados'),
      ],
      solucion: [[`${cuad('x', h)} + ${cuad('y', k)} = ${f(-q)} + ${f(h * h)} + ${f(k * k)} = ${f(r * r)}.`], [`√${f(r * r)} = `, Tp(f(r)), '. El radio mide ', f(r), '.']], _datos: { D: -2 * h, E: -2 * k, q },
    };
  }
  function tangente(rng) {
    const [r, T, d] = rng.elegir(TERNAS.filter(z => z[0] !== z[1])), [p, q] = rng.elegir({ 5: [[3, 4], [4, 3]], 10: [[6, 8], [8, 6]], 13: [[5, 12], [12, 5]], 15: [[9, 12], [12, 9]], 17: [[8, 15], [15, 8]] }[d]);
    const h = noCero(rng, -6, 6), k = noCero(rng, -6, 6), X = [h + sg(rng) * p, k + sg(rng) * q];
    return {
      enunciado: [`Desde el punto ${pt(...X)} se traza una tangente a la circunferencia ${circ(h, k, r * r)}.`], pregunta: ['¿Cuánto mide el tramo del punto al contacto?'], datos: [D.circ, D.tang, D.dist], correcta: T,
      errores: [
        en('GE-AN4', d, 'hallar la distancia al centro', 'esa es la hipotenusa, y se pide un cateto'),
        en('GE-AN4', d - r, `hallar la distancia al centro, ${f(d)}`, 'se restó el radio, y hay que restar los cuadrados'),
        en('GE-AN4', r, 'sacar la raíz del número de la derecha', 'ese es el radio, el otro cateto'),
        en('GE-AN4', d + r, `hallar la distancia al centro, ${f(d)}`, 'se sumó el radio'),
        en('GE-AN4', T * T, 'restar los cuadrados', 'falta sacar la raíz'),
      ],
      solucion: [[`Del punto al centro hay ${f(d)}, y el radio es ${f(r)}. Son la hipotenusa y un cateto.`], [`√(${f(d)}² − ${f(r)}²) = `, Tp(f(T)), '.']], _datos: { h, k, r, X },
    };
  }

  // ======================= Idea 5: la parábola =======================
  function focoDirectriz(rng) {
    const p = rng.elegir([1, 1.5, 2.5, 3, 4, 5, 6, 7]);
    return {
      enunciado: [`Una parábola tiene la ecuación x² = ${f(4 * p)}y.`], pregunta: ['¿Cuánto mide el camino más corto del foco a la directriz?'], datos: [D.par, D.dire], correcta: 2 * p,
      errores: [
        en('GE-AN5', p, 'dividir entre 4', 'eso va del vértice al foco, y falta el tramo hasta la directriz'),
        en('GE-AN5', 4 * p, 'mirar el número de la ecuación', 'ese número es 4p, y falta dividir'),
        en('GE-AN5', 8 * p, 'duplicar', `se duplicó 4p, y va el doble de p`),
        en('GE-AN5', 3 * p, 'dividir entre 4', 'hay p a cada lado del vértice: dos tramos, no tres'),
        en('GE-AN5', p / 2, 'dividir el número de la ecuación', 'se dividió entre 8'),
      ],
      solucion: [[`4p = ${f(4 * p)}, así que p = ${f(p)}. El vértice está a la mitad entre el foco y la directriz.`], [`2 · ${f(p)} = `, Tp(f(2 * p)), '.']], _datos: { p },
    };
  }
  function directriz(rng) {
    const h = noCero(rng, -6, 6), k = noCero(rng, -6, 6), p = rng.entero(1, 5), V = k - p; if (Math.abs(h) === Math.abs(k)) return null;
    const L = z => `y = ${f(z)}`;
    return {
      enunciado: [`El corte de una antena sigue la parábola ${cuad('x', h)} = ${f(4 * p)}(y${mas(-k)}).`], pregunta: ['¿Cuál es su directriz?'], datos: [D.part, D.dire], correcta: L(V),
      errores: [
        et('GE-AN5', L(k + p), `hallar p = ${f(p)}`, 'esa altura es la del foco, al otro lado del vértice'),
        et('GE-AN5', L(k - 4 * p), 'bajar desde el vértice', `se bajó ${f(4 * p)}, que es 4p`),
        et('GE-AN5', L(-p), `hallar p = ${f(p)}`, 'el vértice no está en el origen'),
        et('GE-AN5', L(-k - p), `hallar p = ${f(p)}`, `el vértice está a la altura ${f(k)}, y se cambió su signo`),
        et('GE-AN5', `x = ${f(h - p)}`, `hallar p = ${f(p)}`, 'la curva abre hacia arriba, y su directriz es horizontal'),
      ],
      solucion: [[`El vértice es ${pt(h, k)} y 4p = ${f(4 * p)}, así que p = ${f(p)}.`], [`Está ${f(p)} debajo del vértice: y = `, Ty(f(V)), '.']], _datos: { h, k, p },
    };
  }
  const PLATOS = ['Un plato de antena', 'Una cocina solar', 'El reflector de una linterna de faro'];
  function hondo(rng) {
    const p = rng.elegir([1, 2, 3, 4, 5]), w = rng.elegir([1, 2, 3, 4, 5, 6]), z = w * w / (4 * p); if (z >= w || Math.abs(z * 100 - Math.round(z * 100)) > 1e-9 || (w === 4 && p === 4)) return null;
    return {
      enunciado: [`${rng.elegir(PLATOS)} tiene como corte una parábola. Mide ${f(2 * w)} m de ancho y su foco está a ${f(p)} m del fondo.`], pregunta: ['¿Cuánto mide su profundidad?'], datos: [D.par], correcta: z, despues: ' m',
      errores: [
        en('GE-AN5', w * w / p, `usar la mitad del ancho, ${f(w)} m`, 'el número de la ecuación es 4p, y se dividió solo entre p'),
        en('GE-AN5', w / (4 * p), `usar la mitad del ancho, ${f(w)} m`, 'falta elevarla al cuadrado'),
        en('GE-AN5', w * w / (2 * p), `usar la mitad del ancho, ${f(w)} m`, 'el número de la ecuación es 4p, y se dividió entre 2p'),
        en('GE-AN5', p / 2, 'mirar el foco', 'el foco no está al doble de la profundidad: hay que usar el borde'),
        en('GE-AN5', w / 4, 'partir del borde', 'falta usar la ecuación de la parábola'),
        en('GE-AN5', z / 2, 'usar el borde del plato', 'se dividió entre 2 de más'),
        en('GE-AN5', w * w / 4, `elevar ${f(w)} al cuadrado`, `falta dividir también entre p`),
      ],
      solucion: [[`Con el origen en el fondo, el borde es (${f(w)}; y). Entonces ${f(w)}² = 4 · ${f(p)} · y.`], [`y = ${f(w * w)} ÷ ${f(4 * p)} = `, Ty(f(z)), '. La profundidad es ', f(z), ' m.']], _datos: { w, p },
    };
  }

  // ======================= Idea 6: la elipse =======================
  const ELIPSES = [[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [15, 12, 9], [15, 9, 12], [17, 15, 8], [17, 8, 15]];   // a, b, c
  function suma(rng) {
    const a = rng.entero(4, 12), b = rng.entero(2, a - 1), vert = rng.entero(0, 1) === 1, e = vert ? elip(b * b, a * a) : elip(a * a, b * b); if (a === 5 && b === 3) return null;
    return {
      enunciado: [`Un punto está en la elipse ${e}.`], pregunta: ['¿Cuánto suman sus distancias a los dos focos?'], datos: [D.suma], correcta: 2 * a,
      errores: [
        en('GE-AN5', a, 'hallar el semieje mayor', 'la suma es el doble'),
        en('GE-AN5', 2 * b, 'duplicar un semieje', 'se usó el menor, y va el mayor'),
        en('GE-AN5', a + b, 'sacar las dos raíces', 'se sumaron los semiejes'),
        en('GE-AN5', a * a, 'mirar el número mayor', 'ese es a², y falta la raíz y duplicar'),
        en('GE-AN5', 2 * a * a, 'duplicar', `se duplicó ${f(a * a)}, que es a², sin sacar la raíz`),
      ],
      solucion: [[`El número mayor es ${f(a * a)}, así que a = ${f(a)}.`], [`2 · ${f(a)} = `, Tp(f(2 * a)), '.']], _datos: { a, b },
    };
  }
  function focal(rng) {
    const [a, b, c] = rng.elegir(ELIPSES), vert = rng.entero(0, 1) === 1; if (a === 5 && b === 3) return null;
    return {
      enunciado: [`En un parque hay una pista con forma de elipse, de ecuación ${vert ? elip(b * b, a * a) : elip(a * a, b * b)}, con las medidas en m. En cada foco hay un farol.`], pregunta: ['¿Qué distancia hay entre los dos faroles?'], datos: [D.elip], correcta: 2 * c, despues: ' m',
      errores: [
        en('GE-AN5', c, `hallar c = ${f(c)}`, 'eso va del centro a un farol, y falta duplicar'),
        en('GE-AN5', 2 * a, 'duplicar una medida', 'ese es el eje mayor, de punta a punta'),
        en('GE-AN5', 2 * b, 'duplicar una medida', 'ese es el eje menor'),
        en('GE-AN5', 2 * (a - b), 'duplicar', 'para c se restaron los semiejes, y hay que restar sus cuadrados'),
        en('GE-AN5', c * c, 'restar los cuadrados', 'falta sacar la raíz y duplicar'),
        en('GE-AN5', a + b, 'hallar los dos semiejes', 'se sumaron, y c sale de restar sus cuadrados'),
      ],
      solucion: [[`c² = ${f(a * a)} − ${f(b * b)} = ${f(c * c)}, así que c = ${f(c)}.`], [`2 · ${f(c)} = `, Tp(f(2 * c)), '. Hay ', f(2 * c), ' m.']], _datos: { a, b },
    };
  }
  function ecuacion(rng) {
    const [a, b, c] = rng.elegir(ELIPSES), g = mcd(c, a); if (a === 5 && b === 3) return null;
    return {
      enunciado: [`Una elipse con centro en el origen tiene eje mayor horizontal de ${f(2 * a)} y excentricidad ${f(c / g)}/${f(a / g)}.`], pregunta: ['¿Cuál es su ecuación?'], datos: [D.elip, D.exc, D.ecel], correcta: elip(a * a, b * b),
      errores: [
        et('GE-AN5', elip(b * b, a * a), 'hallar los dos semiejes', 'el eje mayor es horizontal, así que el número mayor va con x²'),
        et('GE-AN5', elip(a * a, c * c), `hallar a = ${f(a)} y c = ${f(c)}`, 'con y² va b², y se puso c²'),
        et('GE-AN5', elip(4 * a * a, b * b), 'hallar el semieje menor', `se usó todo el eje, ${f(2 * a)}, en lugar de su mitad`),
        et('GE-AN5', elip(a, b), 'hallar los dos semiejes', 'faltan los cuadrados'),
        et('GE-AN5', elip(a * a, a * a + c * c), `hallar a = ${f(a)} y c = ${f(c)}`, 'los cuadrados se restan, y se sumaron'),
      ],
      solucion: [[`a = ${f(a)} y c = ${f(c)}. Entonces b² = ${f(a * a)} − ${f(c * c)} = ${f(b * b)}.`], ['La ecuación es ', Tp(elip(a * a, b * b)), '.']], _datos: { a, e: [c / g, a / g] },
    };
  }

  const CONSTRUIR = { tramo, fraccion, coordenada, pendiente, alineados, 'triangulo-ejes': trianguloEjes, 'a-recta': aRecta, paralelas, area, leer, 'radio-general': radioGeneral, tangente,
    'foco-directriz': focoDirectriz, directriz, hondo, suma, focal, ecuacion };

  return { id: ID, titulo: 'Geometría analítica: práctica', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
