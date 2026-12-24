/*
 * Generador «Cónicas»: la práctica de las seis ideas de trigonometria.conicas (contenido/teoria/trigonometria/conicas.js).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['conicas-practica']) y en
 * Node (require). No usa ningún motor ni el código de la teoría.
 *
 * Propuesta: docs/etapa20/propuesta-trigonometria.conicas.md. Tipos por idea (NIVEL: 1 un paso, 2 dos pasos, 3 de examen).
 * generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   lugar-geometrico            radio (1) · diametro (2) · cercano (3)
 *   lugar-parabola              foco (1) · ancho (2) · arco (3)
 *   elipse                      focal (1) · cuerda (2) · orbita (3)
 *   hiperbola                   centro-foco (1) · estaciones (2) · asintota (3)
 *   recta-tangente              cortes (1) · tangente (2) · contacto (3)
 *   rotacion-ecuacion-general   indicador (1) · clase (2) · semieje (3)
 *
 * Toda cónica generada existe: en la elipse a > c y b es real, en la hipérbola c > a, p no vale 0. Colores, solo en la
 * solución: lo pedido violeta (p: f). Datos (contrato, punto 13): definiciones y reglas, nunca el paso hecho. Errores: los
 * códigos son los de la teoría, hipótesis sin medir. La práctica no repite ninguna Predice de la unidad.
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
  const ID = 'conicas-practica';
  const TEO = 'contenido/teoria/trigonometria/conicas.js';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const pt = (a, b) => `(${f(a)}; ${f(b)})`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const frac = (p, q) => { const g = mcd(p, q) || 1, s = q < 0 ? -1 : 1, a = s * p / g, b = s * q / g; return b === 1 ? f(a) : `${f(a)}/${f(b)}`; };
  const cuad = (l, h) => (h ? `(${l}${mas(-h)})²` : `${l}²`);
  const circ = (h, k, r2) => `${cuad('x', h)} + ${cuad('y', k)} = ${f(r2)}`;
  const coef = (n, l) => (n === 1 ? l : n === -1 ? `−${l}` : `${f(n)}${l}`);
  function suma(ts) {
    const l = ts.filter(t => t[0]);
    return l.map(([w, s], i) => { const ab = Math.abs(w), c = s ? (ab === 1 ? s : `${f(ab)}${s}`) : f(ab); return i ? ` ${w < 0 ? '−' : '+'} ${c}` : `${w < 0 ? '−' : ''}${c}`; }).join('');
  }

  const VARS = { p: { nombre: 'lo que se pide', color: 'f' } };
  const Tp = t => v('p', t);

  // ---- Errores ----  «Bien …. Pero …; así sale <la alternativa>.»
  const frase = (t, bien, pero) => `Bien ${bien}. Pero ${pero}; así sale ${t}.`;
  const R = { respaldo: 'hipotesis', fuente: TEO };
  const et = (id, texto, bien, pero) => Object.assign({ id, clave: texto, texto, explicacion: frase(texto, bien, pero) }, R);
  const en = (id, valor, bien, pero) => (Number.isFinite(valor) && Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-9 ? Object.assign({ id, valor, texto: f(valor), explicacion: frase(f(valor), bien, pero) }, R) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    circ: 'Circunferencia de centro (h; k) y radio r: (x − h)² + (y − k)² = r²',
    cuadrado: 'Completar el cuadrado: x² + bx = (x + b/2)² − (b/2)²',
    dist: 'La distancia es la raíz de la suma de los cuadrados de los dos avances',
    medio: 'El punto medio promedia las coordenadas de los dos extremos',
    parab: 'Parábola con vértice en el origen: x² = 4py, con foco (0; p) y directriz y = −p',
    lado: 'El lado recto es la cuerda que pasa por el foco, paralela a la directriz',
    elipse: 'Elipse: x²/a² + y²/b² = 1 con b² = a² − c², y los focos a c del centro',
    suma: 'En la elipse, las distancias de cada punto a los dos focos suman 2a',
    exc: 'Excentricidad: e = c/a',
    extremos: 'Las distancias menor y mayor a un foco están en los extremos del eje mayor',
    hip: 'Hipérbola: x²/a² − y²/b² = 1 con c² = a² + b², y los focos a c del centro',
    dif: 'En la hipérbola, las distancias de cada punto a los dos focos se diferencian en 2a',
    asin: 'Las asíntotas de x²/a² − y²/b² = 1 son y = (b/a)x e y = −(b/a)x',
    sust: 'Para cortar una recta con una curva, se reemplaza la recta en la ecuación de la curva',
    disc: 'Una ecuación de segundo grado tiene una raíz doble si su discriminante vale 0',
    gen: 'Ecuación general: Ax² + Bxy + Cy² + Dx + Ey + G = 0',
    clase: 'Con I = B² − 4AC: si I < 0, elipse; si I = 0, parábola; si I > 0, hipérbola',
    g45: 'Con un giro de 45°: x² + y² = x′² + y′² y xy = (x′² − y′²)/2',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    'lugar-geometrico': ['radio', 'diametro', 'cercano'],
    'lugar-parabola': ['foco', 'ancho', 'arco'],
    elipse: ['focal', 'cuerda', 'orbita'],
    hiperbola: ['centro-foco', 'estaciones', 'asintota'],
    'recta-tangente': ['cortes', 'tangente', 'contacto'],
    'rotacion-ecuacion-general': ['indicador', 'clase', 'semieje'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'radio', 'papel-2': 'foco', 'papel-3': 'focal', 'papel-4': 'centro-foco', 'papel-5': 'tangente',
    'papel-6': 'clase', 'papel-7': 'arco', 'papel-8': 'orbita' };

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
  const sg = rng => rng.elegir([1, -1]);
  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];

  // ======================= Idea 1: lugar geométrico y circunferencia =======================
  function radio(rng) {
    const r = rng.entero(2, 9), h = noCero(rng, -6, 6), k = noCero(rng, -6, 6), Dd = -2 * h, E = -2 * k, G = h * h + k * k - r * r;
    if (!G) return null;
    const ec = `${suma([[1, 'x²'], [1, 'y²'], [Dd, 'x'], [E, 'y'], [G, '']])} = 0`;
    return {
      enunciado: [`El borde de una mesa redonda, dibujado en un plano con medidas en decímetros, cumple ${ec}.`], pregunta: ['¿Cuánto mide el radio de la mesa?'], datos: [D.cuadrado, D.circ], correcta: r, despues: ' dm',
      errores: [
        en('H-RADIO', r * r, 'completar los dos cuadrados', 'ese número es r², y falta sacar la raíz'),
        en('H-DIAM', 2 * r, 'hallar el radio', 'se duplicó, y eso es el diámetro'),
        en('H-SIGNO', Math.sqrt(h * h + k * k + G), 'completar los cuadrados', `el ${f(G)} pasó al otro lado sin cambiar de signo`),
        en('H-CENTRO', Math.abs(h) + Math.abs(k), 'ubicar el centro', 'se sumaron sus coordenadas, y eso no mide el radio'),
        en('H-SUELTO', Math.sqrt(Math.abs(G)), 'buscar una raíz', 'se usó solo el número suelto, sin completar los cuadrados'),
      ].filter(e => e && e.valor > 0),
      solucion: [[`Al completar los cuadrados queda ${circ(h, k, r * r)}.`], ['El radio es la raíz de ', `${f(r * r)}: `, Tp(f(r)), ' dm.']], _datos: { Dd, E, G },
    };
  }
  function diametro(rng) {
    const [p, q, r] = rng.elegir(TERNAS.slice(0, 6)), h = rng.entero(-5, 5), k = rng.entero(-5, 5), A = [h - p, k - q], B = [h + p, k + q];
    if (h === 3 && k === -2 && r === 5) return null;   // es la Predice de la unidad
    return {
      enunciado: [`Una fuente circular tiene un diámetro que va de ${pt(...A)} a ${pt(...B)}, con las coordenadas en metros.`], pregunta: ['¿Qué ecuación cumple su borde?'], datos: [D.medio, D.dist, D.circ], correcta: circ(h, k, r * r),
      errores: [
        et('H-DIAM', circ(h, k, 4 * r * r), 'hallar el centro', `se usó el diámetro, ${f(2 * r)}, como radio`),
        et('H-RADIO', circ(h, k, r), `hallar el radio, ${f(r)}`, 'falta elevarlo al cuadrado'),
        h || k ? et('H-SIGNO', circ(-h, -k, r * r), `hallar el centro ${pt(h, k)}`, 'se escribieron sus coordenadas con el signo cambiado') : null,
        et('H-CENTRO', circ(A[0], A[1], 4 * r * r), 'medir el diámetro', 'se tomó un extremo como centro'),
      ],
      solucion: [['El centro es el punto medio: ', `${pt(h, k)}. El radio es la mitad del diámetro: √(${f(2 * p)}² + ${f(2 * q)}²) ÷ 2 = ${f(r)}.`], ['La ecuación es ', Tp(circ(h, k, r * r)), '.']], _datos: { A, B },
    };
  }
  function cercano(rng) {
    const [p, q, d0] = rng.elegir(TERNAS), t = rng.entero(1, 2), d = d0 * t, r = rng.entero(1, d - 1), h = rng.entero(-4, 4), k = rng.entero(-4, 4), Q = [h + sg(rng) * p * t, k + sg(rng) * q * t];
    return {
      enunciado: [`Un faro alumbra hasta el borde ${circ(h, k, r * r)}, con las medidas en kilómetros. Un bote está en ${pt(...Q)}.`], pregunta: ['¿Cuánto le falta al bote, como mínimo, para llegar a la zona alumbrada?'], datos: [D.circ, D.dist, 'El camino más corto a una circunferencia va por la recta que pasa por el centro'], correcta: d - r, despues: ' km',
      errores: [
        en('H-CENTRO', d, `medir la distancia al centro, ${f(d)}`, 'falta restar el radio'),
        en('H-LEJOS', d + r, 'pasar por el centro', 'se sumó el radio, y eso llega al punto más lejano del borde'),
        en('H-TANG', Math.sqrt(d * d - r * r), 'usar el radio y la distancia al centro', 'eso mide hasta donde una recta tangente toca el borde, no lo más corto'),
        en('H-RADIO', d - r * r, 'restar algo a la distancia al centro', `se restó r² = ${f(r * r)}, y va el radio`),
      ].filter(e => e && e.valor > 0),
      solucion: [[`Del bote al centro ${pt(h, k)} hay √(${f(p * t)}² + ${f(q * t)}²) = ${f(d)} km, y el radio mide ${f(r)} km.`], [`Lo más corto es ${f(d)} − ${f(r)} = `, Tp(f(d - r)), ' km.']], _datos: { h, k, r, Q },
    };
  }

  // ======================= Idea 2: la parábola =======================
  const ecP = (pp, eje) => (eje === 'y' ? `x² = ${coef(4 * pp, 'y')}` : `y² = ${coef(4 * pp, 'x')}`);
  function foco(rng) {
    const pp = sg(rng) * rng.entero(1, 7), eje = rng.elegir(['x', 'y']), F = (q, e) => (e === 'y' ? pt(0, q) : pt(q, 0));
    if (pp === -2 && eje === 'y') return null;   // x² = −8y es la Predice de la unidad
    return {
      enunciado: [`El perfil de un horno solar sigue la parábola ${ecP(pp, eje)}, con las medidas en decímetros.`], pregunta: ['¿Dónde está el foco, donde se concentra la luz?'], datos: [D.parab, 'Con el foco en el eje x, la parábola es y² = 4px'], correcta: F(pp, eje),
      errores: [
        et('H-FOCO', F(4 * pp, eje), `ubicar el foco sobre el eje ${eje}`, `${f(4 * pp)} es 4p, y el foco está a p del vértice`),
        et('H-SIGNO', F(-pp, eje), `hallar p con su tamaño, ${f(Math.abs(pp))}`, 'se cambió el lado: el foco va hacia donde abre la curva'),
        et('D-EJE', F(pp, eje === 'y' ? 'x' : 'y'), `hallar p = ${f(pp)}`, `la letra sin cuadrado es ${eje}, así que el foco está sobre el eje ${eje}`),
        et('H-MITAD', F(2 * pp, eje), `ubicar el foco sobre el eje ${eje}`, 'se dividió 4p entre 2, y va entre 4'),
      ],
      solucion: [[`El número que acompaña a ${eje} es 4p = ${f(4 * pp)}, así que p = ${f(pp)}.`], ['El foco es ', Tp(F(pp, eje)), '.']], _datos: { p: pp, eje },
    };
  }
  function ancho(rng) {
    const pp = rng.entero(1, 6), t = rng.entero(1, 3), hgt = pp * t * t, w = 4 * pp * t;
    return {
      enunciado: [`Una antena, vista de lado, tiene el perfil x² = ${coef(4 * pp, 'y')}, con las medidas en centímetros y el vértice abajo.`], pregunta: [`¿Qué ancho tiene la antena a ${f(hgt)} cm de altura?`], datos: [D.parab, 'El ancho va de un punto de la curva a su reflejo'], correcta: w, despues: ' cm',
      errores: [
        en('H-MITAD', w / 2, `reemplazar y = ${f(hgt)}`, 'esa es la x de un solo lado, y falta el reflejo'),
        en('H-RADIO', 4 * pp * hgt, 'reemplazar la altura', 'ese número es x², y falta sacar la raíz'),
        en('H-LADO', 4 * pp, 'pensar en una cuerda horizontal', 'ese es el lado recto, que pasa por el foco y no a esa altura'),
        en('H-ALTURA', 2 * hgt, 'buscar un ancho', 'se duplicó la altura, y el ancho sale de la ecuación'),
      ].filter(e => e && e.valor > 0),
      solucion: [[`A esa altura, x² = ${f(4 * pp)} · ${f(hgt)} = ${f(4 * pp * hgt)}, así que x = ${f(w / 2)} o x = −${f(w / 2)}.`], ['El ancho es ', Tp(f(w)), ' cm.']], _datos: { p: pp, y: hgt },
    };
  }
  function arco(rng) {
    const w = rng.elegir([4, 5, 6, 8, 10]), H = rng.elegir([4, 5, 6, 8, 9, 10, 12]), s = rng.entero(1, w - 1), x = w - s, y = H - H * x * x / (w * w);
    if (Math.abs(y * 100 - Math.round(y * 100)) > 1e-9) return null;
    return {
      enunciado: [`Un arco parabólico mide ${f(2 * w)} m de ancho en el suelo y ${f(H)} m de alto en el centro.`], pregunta: [`¿A qué altura está el arco a ${f(s)} m de uno de sus pies?`], datos: [D.parab, 'Si el vértice está en (h; k), x pasa a x − h e y, a y − k'], correcta: y, despues: ' m',
      errores: [
        en('H-RECTA', H * s / w, 'medir desde el pie', 'se supuso que el arco sube en línea recta'),
        en('H-BAJA', H * x * x / (w * w), 'reemplazar en la ecuación', 'eso es lo que baja el arco desde el centro, y falta restarlo de la altura'),
        x !== s ? en('H-CENTRO', H - H * s * s / (w * w), 'reemplazar en la ecuación', `se midió ${f(s)} m desde el centro, y es desde el pie`) : null,
        en('H-ALTURA', H, 'leer la altura del centro', 'esa es la del vértice, no la de ese punto'),
      ].filter(e => e && e.valor > 0 && e.valor < H + 1),
      solucion: [[`Con el vértice en (0; ${f(H)}), el arco pasa por (${f(w)}; 0), así que x² = 4p(y − ${f(H)}) con 4p = −${frac(w * w, H)}.`], [`A ${f(s)} m del pie, x = ${f(x)}, y la altura es `, Tp(f(y)), ' m.']], _datos: { w, H, s },
    };
  }

  // ======================= Idea 3: la elipse =======================
  const ecE = (A, B) => `x²/${f(A)} + y²/${f(B)} = 1`;
  function focal(rng) {
    const [a, b, c] = rng.elegir([[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [17, 15, 8], [17, 8, 15]]), vert = rng.entero(0, 1) === 1;
    if (vert && a === 5 && b === 3) return null;   // x²/9 + y²/25 = 1 es la Predice de la unidad
    return {
      enunciado: [`Una pista de patinaje tiene forma de elipse: ${vert ? ecE(b * b, a * a) : ecE(a * a, b * b)}, en metros. En sus focos hay dos luces.`], pregunta: ['¿Qué distancia separa las dos luces?'], datos: [D.elipse], correcta: 2 * c, despues: ' m',
      errores: [
        en('H-MITAD', c, `hallar c = ${f(c)}`, 'esa es la distancia de una luz al centro, y falta la otra'),
        en('H-SUMA', 2 * Math.sqrt(a * a + b * b), 'duplicar al final', 'se sumaron los dos números, y en la elipse c² = a² − b²'),
        en('ELI-EJE', 2 * a, 'buscar una medida de la elipse', 'ese es el eje mayor, de punta a punta'),
        en('ELI-C', 2 * b, 'buscar una medida de la elipse', 'ese es el eje menor'),
      ].filter(Boolean),
      solucion: [[`El número mayor es a² = ${f(a * a)} y el menor, b² = ${f(b * b)}: c² = ${f(a * a)} − ${f(b * b)} = ${f(c * c)}.`], [`c = ${f(c)}, y las luces están a 2c = `, Tp(f(2 * c)), ' m.']], _datos: { a, b, vert },
    };
  }
  function cuerda(rng) {
    const [c, b, a] = rng.elegir(TERNAS), k = rng.entero(1, 3);
    return {
      enunciado: [`Para trazar un cantero elíptico, una jardinera clava dos estacas a ${f(2 * c * k)} dm una de otra. Quiere que el cantero mida ${f(2 * b * k)} dm de ancho en su parte más angosta.`], pregunta: ['¿Cuánto debe medir la cuerda que amarra a las estacas?'], datos: [D.suma, D.elipse], correcta: 2 * a * k, despues: ' dm',
      errores: [
        en('H-MITAD', a * k, 'hallar el semieje mayor', 'ese es a, y la cuerda mide 2a'),
        en('H-SUMA', 2 * (b + c) * k, 'usar el ancho y la separación', 'se sumaron b y c, y van por Pitágoras'),
        en('ELI-RESTA', 2 * Math.sqrt(Math.abs(b * b - c * c)) * k, 'usar Pitágoras', 'se restaron los cuadrados, y en la elipse a² = b² + c²'),
        en('ELI-C', 2 * b * k, 'pensar en el ancho', 'eso es el eje menor, y la cuerda mide el eje mayor'),
      ].filter(e => e && e.valor > 0),
      solucion: [[`Cada estaca está a c = ${f(c * k)} del centro, y b = ${f(b * k)}: a² = ${f(b * k)}² + ${f(c * k)}² = ${f(a * a * k * k)}.`], [`a = ${f(a * k)}, y la cuerda mide 2a = `, Tp(f(2 * a * k)), ' dm.']], _datos: { a: a * k, b: b * k, c: c * k },
    };
  }
  function orbita(rng) {
    const a = rng.elegir([100, 120, 150, 200, 250, 300, 400]), e = rng.elegir([0.1, 0.2, 0.25, 0.4, 0.5, 0.6]), c = a * e;
    return {
      enunciado: [`Un asteroide gira alrededor del Sol en una elipse de semieje mayor ${f(a)} millones de km y excentricidad ${f(e)}. El Sol está en un foco.`], pregunta: ['¿Cuánto mide su menor distancia al Sol?'], datos: [D.exc, D.extremos], correcta: a - c, despues: ' millones de km',
      errores: [
        en('D-DIF', c, `hallar c = ${f(c)}`, 'esa es la distancia del Sol al centro de la elipse'),
        en('H-LEJOS', a + c, `hallar c = ${f(c)}`, 'se sumó, y eso es la mayor distancia'),
        en('H-SEMIEJE', a, 'usar el semieje mayor', 'esa es la distancia del centro al extremo, y el Sol no está en el centro'),
        en('H-RESTA', a - e, 'restar algo al semieje', 'se restó la excentricidad, y va c = a · e'),
      ].filter(e2 => e2 && e2.valor > 0),
      solucion: [[`c = e · a = ${f(e)} · ${f(a)} = ${f(c)}.`], [`La menor distancia es a − c = ${f(a)} − ${f(c)} = `, Tp(f(a - c)), ' millones de km.']], _datos: { a, e },
    };
  }

  // ======================= Idea 4: la hipérbola =======================
  function centroFoco(rng) {
    const [c, a, b] = rng.elegir(TERNAS.map(([x, y, z]) => [z, x, y])), vert = rng.entero(0, 1) === 1, A = a * a, B = b * b;
    return {
      enunciado: [`Un espejo tiene el corte de la hipérbola ${vert ? `y²/${f(A)} − x²/${f(B)}` : `x²/${f(A)} − y²/${f(B)}`} = 1, en centímetros.`], pregunta: ['¿A qué distancia del centro está cada foco?'], datos: [D.hip], correcta: c, despues: ' cm',
      errores: [
        en('ELI-RESTA', Math.sqrt(Math.abs(A - B)), 'usar los dos números', 'se restaron, como en la elipse; en la hipérbola se suman'),
        en('H-RADIO', A + B, 'sumar los dos números', 'eso es c², y falta sacar la raíz'),
        en('H-VERTICE', a, 'buscar una medida de la curva', 'esa es la distancia al vértice'),
        en('H-SUMA', a + b, 'usar a y b', 'se sumaron a y b, y lo que se suma son sus cuadrados'),
      ].filter(e => e && e.valor > 0),
      solucion: [[`En la hipérbola, c² = ${f(A)} + ${f(B)} = ${f(c * c)}.`], ['Cada foco está a ', Tp(f(c)), ' cm del centro.']], _datos: { A, B },
    };
  }
  function estaciones(rng) {
    const c = rng.elegir([100, 150, 200, 250, 300]), Dd = rng.elegir([40, 60, 80, 100, 120]), lado = sg(rng);
    if (Dd >= 2 * c) return null;
    const x = lado * Dd / 2;
    return {
      enunciado: [`Dos estaciones de radio están en (−${f(c)}; 0) y (${f(c)}; 0), en km. Un barco que navega sobre el eje x está ${f(Dd)} km más cerca de la ${lado > 0 ? 'segunda' : 'primera'} que de la ${lado > 0 ? 'primera' : 'segunda'}.`], pregunta: ['¿Cuál es la coordenada x del barco?'], datos: [D.dif, 'Sobre el eje x, entre las dos estaciones, las distancias son c + x y c − x'], correcta: x,
      errores: [
        en('H-RAMA', -x, 'buscar un punto a esa distancia del centro', 'quedó del otro lado: más cerca de la otra estación'),
        en('H-MITAD', lado * Dd, 'ubicarlo del lado correcto', `se tomó la diferencia entera, ${f(Dd)}, y el barco está a la mitad de ella del centro`),
        en('D-DIF', lado * (c - Dd), 'ubicarlo del lado correcto', 'se restó la diferencia a la distancia al centro'),
        en('D-DIF', lado * (c - Dd / 2), 'ubicarlo del lado correcto', 'se midió desde la estación, y la x se mide desde el centro'),
      ].filter(e => e && e.valor !== x),
      solucion: [[`Con x la posición, las distancias son ${f(c)} + x y ${f(c)} − x, y su diferencia es 2x en valor absoluto.`], [`2 · |x| = ${f(Dd)}, y el barco queda del lado de la estación cercana: x = `, Tp(f(x)), '.']], _datos: { c, D: Dd, lado },
    };
  }
  function asintota(rng) {
    const [c, a, b] = rng.elegir(TERNAS.map(([x, y, z]) => [z, x, y])), k = rng.entero(1, 2);
    return {
      enunciado: [`Una hipérbola tiene los vértices en (${f(a * k)}; 0) y (−${f(a * k)}; 0) y los focos en (${f(c * k)}; 0) y (−${f(c * k)}; 0).`], pregunta: ['¿Cuál es la pendiente positiva de sus asíntotas?'], datos: [D.hip, D.asin], correcta: frac(b, a),
      errores: [
        et('D-RAZON', frac(a, b), `hallar b = ${f(b * k)}`, 'se invirtió el cociente: la pendiente es b entre a'),
        et('H-EXC', frac(c, a), 'dividir entre a', 'se usó c, y eso da la excentricidad'),
        et('H-RADIO', frac(b * b, a * a), 'dividir en el orden correcto', 'se dividieron los cuadrados, y van sus raíces'),
        et('D-RAZON', frac(b, c), `hallar b = ${f(b * k)}`, 'se dividió entre c, y va entre a'),
      ],
      solucion: [[`a = ${f(a * k)} y c = ${f(c * k)}, así que b² = ${f(c * c * k * k)} − ${f(a * a * k * k)} = ${f(b * b * k * k)} y b = ${f(b * k)}.`], ['La pendiente es b/a = ', Tp(frac(b, a)), '.']], _datos: { a: a * k, c: c * k },
    };
  }

  // ======================= Idea 5: la recta tangente =======================
  function cortes(rng) {
    const r = rng.entero(2, 9), clase = rng.entero(0, 2), k = sg(rng) * (clase === 0 ? rng.entero(r + 1, r + 4) : clase === 1 ? r : rng.entero(1, r - 1));
    const t = ['ninguno', 'uno', 'dos'], bien = t[clase];
    return {
      enunciado: [`El borde de una rueda cumple x² + y² = ${f(r * r)}, y una tabla sigue la recta y = ${f(k)}.`], pregunta: ['¿Cuántos puntos comparten?'], datos: [D.sust, 'x² = un número negativo no tiene solución; x² = 0 tiene una sola'], correcta: bien,
      errores: [0, 1, 2].filter(j => j !== clase).map(j => et(j === 1 ? 'H-TANG' : 'H-DISC', t[j], `reemplazar la recta y llegar a x² = ${f(r * r - k * k)}`, `se pensó que esa ecuación tiene ${['ninguna solución', 'una sola solución', 'dos soluciones'][j]}`))
        .concat([et('H-CLASE', 'infinitos', 'comparar las dos ecuaciones', 'una recta y una circunferencia comparten a lo más dos puntos')]),
      solucion: [[`Al reemplazar y = ${f(k)}: x² = ${f(r * r)} − ${f(k * k)} = ${f(r * r - k * k)}.`], [`Esa ecuación ${['no tiene solución', 'tiene una sola solución', 'tiene dos soluciones'][clase]}: la respuesta es `, Tp(bien), '.']], _datos: { r, k },
    };
  }
  function tangente(rng) {
    const k = rng.entero(1, 6), r2 = 2 * k * k, n = 2 * k;
    return {
      enunciado: [`Una regla sigue la recta y = x + n y se apoya en un disco de borde x² + y² = ${f(r2)}, por encima del centro.`], pregunta: ['¿Cuánto vale n?'], datos: [D.sust, D.disc], correcta: n,
      errores: [
        en('H-TANG', n * n, 'llegar a Δ = 0', 'ese número es n², y falta sacar la raíz'),
        en('H-RADIO', r2, 'pensar en el radio', 'se usó r² como si fuera n'),
        en('H-MITAD', k, 'sustituir la recta', 'se tomó la mitad del valor que da Δ = 0'),
        en('H-DISC', 4 * k, 'sustituir la recta', 'en Δ se olvidó el 2 que acompaña a x²'),
      ].filter(e => e && e.valor !== n),
      solucion: [[`Al reemplazar: x² + (x + n)² = ${f(r2)}, es decir, 2x² + 2nx + n² − ${f(r2)} = 0.`], [`Δ = 4n² − 8(n² − ${f(r2)}) = 0 da n² = ${f(n * n)}, y por encima del centro n = `, Tp(f(n)), '.']], _datos: { r2 },
    };
  }
  function contacto(rng) {
    const m = rng.elegir([1, 2, -1, -2]), t = rng.entero(1, 4), pp = m * m * t, n = pp / m;
    return {
      enunciado: [`La recta y = ${coef(m, 'x')}${mas(n)} es tangente a la parábola y² = ${coef(4 * pp, 'x')}.`], pregunta: ['¿En qué punto la toca?'], datos: [D.sust, 'En una raíz doble, x = −(coef. de x) ÷ (2 · coef. de x²)'], correcta: pt(t, 2 * m * t),
      errores: [
        et('H-ORDEN', pt(2 * m * t, t), 'hallar la raíz doble', 'se cambió el orden de las coordenadas'),
        et('H-SIGNO', pt(t, -2 * m * t), `hallar x = ${f(t)}`, 'la y salió con el signo cambiado'),
        et('H-SIGNO', pt(-t, -2 * m * t), 'sustituir la recta', 'la raíz doble salió con el signo cambiado'),
        et('H-DOS', pt(t, m * t), `hallar x = ${f(t)}`, `al reemplazar en la recta se olvidó el ${f(n)}`),
      ],
      solucion: [[`Al reemplazar: ${suma([[m * m, 'x²'], [-2 * pp, 'x'], [n * n, '']])} = 0, con raíz doble x = ${f(t)}.`], [`En la recta, y = ${f(m * t)}${mas(n)} = ${f(2 * m * t)}. El punto es `, Tp(pt(t, 2 * m * t)), '.']], _datos: { m, n, p: pp },
    };
  }

  // ======================= Idea 6: ecuación general y giro =======================
  const ecG = (A, B, C, G) => `${suma([[A, 'x²'], [B, 'xy'], [C, 'y²'], [G, '']])} = 0`;
  function indicador(rng) {
    const A = noCero(rng, -5, 6), B = noCero(rng, -8, 8), C = noCero(rng, -5, 6), I = B * B - 4 * A * C;
    if (A === 1 && B === 4 && C === 1) return null;
    // La curva existe (segunda auditoría, 24 dic): con el número suelto negativo, I = 0 da dos rectas o nada, y una
    // elipse (I < 0) con A negativo no tiene ningún punto.
    if (I === 0 || (I < 0 && A < 0)) return null;
    return {
      enunciado: [`Una curva cumple ${ecG(A, B, C, -rng.entero(1, 9))}.`], pregunta: ['¿Cuánto vale I = B² − 4AC?'], datos: [D.gen], correcta: I,
      errores: [
        en('H-SIGNO', B * B + 4 * A * C, 'leer A, B y C', 'se sumó 4AC en lugar de restarlo'),
        en('H-SIN4', B * B - A * C, 'leer A, B y C', 'falta el 4 que multiplica a AC'),
        en('H-CUADRADO', B - 4 * A * C, 'restar 4AC', 'falta elevar B al cuadrado'),
        en('H-ORDEN', 4 * A * C - B * B, 'calcular los dos términos', 'se restaron al revés'),
      ].filter(e => e && e.valor !== I),
      solucion: [[`A = ${f(A)}, B = ${f(B)} y C = ${f(C)}.`], [`I = ${f(B * B)} − ${4 * A * C < 0 ? `(${f(4 * A * C)})` : f(4 * A * C)} = `, Tp(f(I)), '.']], _datos: { A, B, C },
    };
  }
  function clase(rng) {
    const cl = rng.entero(0, 2); let A, B, C, E = 0, G;
    if (cl === 0) { A = rng.entero(2, 6); C = rng.entero(2, 6); B = sg(rng) * rng.entero(1, Math.floor(Math.sqrt(4 * A * C - 1))); G = -rng.entero(2, 9); }
    else if (cl === 1) { const s = rng.entero(1, 3), t = sg(rng) * rng.entero(1, 3); A = s * s; C = t * t; B = 2 * s * t; E = noCero(rng, -6, 6); G = rng.entero(-5, 5); }
    else { A = noCero(rng, -4, 4); C = noCero(rng, -4, 4); B = sg(rng) * rng.entero(Math.floor(Math.sqrt(Math.max(0, 4 * A * C))) + 1, Math.floor(Math.sqrt(Math.max(0, 4 * A * C))) + 4); G = noCero(rng, -9, 9); }
    if (A === 1 && B === 4 && C === 1) return null;   // x² + 4xy + y² = 1 es la Predice de la unidad
    const I = B * B - 4 * A * C, N = ['una elipse', 'una parábola', 'una hipérbola'], ec = `${suma([[A, 'x²'], [B, 'xy'], [C, 'y²'], [E, 'y'], [G, '']])} = 0`;
    return {
      enunciado: [`El contorno de una pieza cumple ${ec}.`], pregunta: ['¿Qué cónica es?'], datos: [D.gen, D.clase], correcta: N[cl],
      errores: [0, 1, 2].filter(j => j !== cl).map(j => et('H-CLASE', N[j], `calcular I = ${f(I)}`, `se leyó como si fuera ${['negativo', 'cero', 'positivo'][j]}`))
        .concat([et('H-CLASE', 'una circunferencia', 'mirar los números de x² y de y²', `el término ${coef(B, 'xy')} no aparece en una circunferencia`)]),
      solucion: [[`I = ${f(B * B)} − ${4 * A * C < 0 ? `(${f(4 * A * C)})` : f(4 * A * C)} = ${f(I)}.`], [`I es ${I < 0 ? 'negativo' : I > 0 ? 'positivo' : 'cero'}: es `, Tp(N[cl]), '.']], _datos: { A, B, C, E, G },
    };
  }
  function semieje(rng) {
    const s1 = rng.entero(1, 3), s2 = rng.entero(s1 + 1, 4), g = (s1 + s2) % 2 ? 2 : 1, u = s2 * s2 * g, w = s1 * s1 * g, K = s1 * s1 * s2 * s2 * g, A = (u + w) / 2, h = (u - w) / 2, B = 2 * h * sg(rng);
    return {
      enunciado: [`Una pieza ovalada cumple ${suma([[A, 'x²'], [B, 'xy'], [A, 'y²']])} = ${f(K)}, en centímetros.`], pregunta: ['¿Cuánto mide su semieje mayor?'], datos: [D.g45, D.elipse], correcta: s2, despues: ' cm',
      errores: [
        en('H-MENOR', s1, 'girar los ejes 45°', 'ese es el semieje menor'),
        en('H-RADIO', s2 * s2, 'girar y dividir', 'ese número es a², y falta sacar la raíz'),
        en('H-EJE', 2 * s2, 'hallar el semieje mayor', 'se duplicó, y eso es el eje entero'),
        en('H-SINGIRO', Math.sqrt(K / A), 'dividir entre el número de x²', 'se ignoró el término xy, y la elipse está girada'),
      ].filter(e => e && e.valor !== s2),
      solucion: [[`Con un giro de 45° queda ${suma([[A + Math.abs(h), 'x′²'], [A - Math.abs(h), 'y′²']])} = ${f(K)}, es decir, x′²/${f(K / (A + Math.abs(h)))} + y′²/${f(K / (A - Math.abs(h)))} = 1.`], ['El semieje mayor es √', `${f(s2 * s2)} = `, Tp(f(s2)), ' cm.']], _datos: { A, B, K },
    };
  }

  const CONSTRUIR = { radio, diametro, cercano, foco, ancho, arco, focal, cuerda, orbita, 'centro-foco': centroFoco, estaciones, asintota, cortes, tangente, contacto, indicador, clase, semieje };

  return { id: ID, titulo: 'Cónicas: práctica', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
