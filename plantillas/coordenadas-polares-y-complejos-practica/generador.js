/*
 * Generador «Coordenadas polares y complejos»: la práctica de las cinco ideas de trigonometria.coordenadas-polares-y-complejos
 * (contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['coordenadas-polares-y-complejos-practica']) y en Node (require). No usa
 * ningún motor ni el código de la teoría.
 *
 * Propuesta: docs/tanda-b3/propuesta-coordenadas-polares-y-complejos.md. Tipos por idea (NIVEL: 1 un paso, 2 dos pasos,
 * 3 de examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   polar-punto   cartesianas (1) · otro-nombre (2) · paseo (3)
 *   argumento     binomica (1) · trigonometrica (2) · falta-parte (3)
 *   multiplicar   producto (1) · cociente (2) · mezcla (3)
 *   de-moivre     potencia (1) · menor (2) · potencia-binomica (3)
 *   exponencial   exp-binomica (1) · exp-operar (2) · exp-cierre (3)
 *
 * Colores, solo en la solución y los de la teoría: los largos naranja (r: o), los giros carmín (h: h), las coordenadas y las
 * partes turquesa (x: i) y lo pedido violeta (p: f). Datos (contrato, punto 13): definiciones y reglas, nunca el paso hecho.
 * Ángulos en grados, salvo en la idea exponencial. La práctica escribe la potencia como e^(iθ), porque el texto de un
 * problema no lleva superíndices con fracción, y su recuadro «Datos» lo explica.
 * Errores: los códigos son los de la teoría, hipótesis sin medir, y cada uno nombra un solo error.
 * La práctica no repite ninguna Predice de la unidad ni los casos de algebra.numeros-complejos.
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
  const ID = 'coordenadas-polares-y-complejos-practica';
  const TEO = 'contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Números exactos (p/q)·√s, con s en {1, 2, 3}: [p, q, s] ----
  const rad = g => g * Math.PI / 180, mod = x => ((x % 360) + 360) % 360, gr = x => `${f(x)}°`;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const simp = ([p, q, s]) => { if (!p) return [0, 1, 1]; const m = mcd(p, q); return [p / m * Math.sign(q), Math.abs(q / m), s]; };
  const REF = { 0: [1, 1, 1], 30: [1, 2, 3], 45: [1, 2, 2], 60: [1, 2, 1], 90: [0, 1, 1] };
  const refDe = t => { const u = mod(t); return u <= 90 ? u : u <= 180 ? 180 - u : u <= 270 ? u - 180 : 360 - u; };
  const cosE = t => { const [p, q, s] = REF[refDe(t)]; return simp([Math.cos(rad(t)) < -1e-12 ? -p : p, q, s]); };
  const senE = t => cosE(90 - t);
  const por = (k, [p, q, s]) => simp([k * p, q, s]), abs = ([p, q, s]) => [Math.abs(p), q, s], neg = w => por(-1, w);
  const txt = ([p, q, s]) => { const a = Math.abs(p); return p ? `${p < 0 ? '−' : ''}${s === 1 ? f(a) : `${a === 1 ? '' : f(a)}√${s}`}${q === 1 ? '' : `/${q}`}` : '0'; };
  const conI = w => { const t = txt(abs(w)); return t === '1' ? 'i' : w[1] === 1 ? `${t}${w[2] === 1 ? '' : '\u00a0'}i` : `(${t})i`; };
  // Un complejo a + bi y un par (x; y), escritos como en la teoría.
  const bin = (A, B) => (!B[0] ? txt(A) : !A[0] ? `${B[0] < 0 ? '−' : ''}${conI(B)}` : `${txt(A)} ${B[0] < 0 ? '−' : '+'} ${conI(B)}`);
  const par = (A, B) => `(${txt(A)}; ${txt(B)})`;
  const pol = (r, t) => `(${typeof r === 'string' ? r : f(r)}; ${gr(t)})`;
  const cis = (r, t) => `${String(r) === '1' ? '' : `${typeof r === 'string' ? r : f(r)}\u00a0`}cis\u00a0${gr(mod(t))}`;
  const frac = (p, q) => { const g = mcd(p, q); return q === g ? f(p / g) : `${f(p / g)}/${f(q / g)}`; };
  // k · π/12 en radianes: «π/3», «7π/12». ex(r, k): «6e^(iπ/3)».
  const pi = k => { const m = mcd(k, 12), p = Math.abs(k) / m, q = 12 / m; return k ? `${k < 0 ? '−' : ''}${p === 1 ? '' : f(p)}π${q === 1 ? '' : `/${q}`}` : '0'; };
  const ex = (r, k) => { const t = typeof r === 'string' ? r : f(r); return k % 24 === 0 ? t : `${t === '1' ? '' : t}e^(${k < 0 ? '−' : ''}i${pi(Math.abs(k))})`; };
  const CUAD = t => ['I', 'II', 'III', 'IV'][Math.floor(mod(t) / 90)];
  const SUP = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const NOTABLES = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];

  const VARS = { r: { nombre: 'el largo', color: 'o' }, h: { nombre: 'el giro', color: 'h' }, x: { nombre: 'la coordenada o la parte', color: 'i' }, p: { nombre: 'lo que se pide', color: 'f' } };
  const Tr = t => v('r', t), Th = t => v('h', t), Tx = t => v('x', t), Tp = t => v('p', t);

  // ---- Errores ----  «Bien …. Pero …; así sale <la alternativa>.»
  const frase = (t, bien, pero) => `Bien ${bien}. Pero ${pero}; así sale ${t}.`;
  const R = { respaldo: 'hipotesis', fuente: TEO };
  const et = (id, texto, bien, pero) => Object.assign({ id, clave: texto, texto, explicacion: frase(texto, bien, pero) }, R);
  const en = (id, valor, bien, pero) => (Number.isInteger(valor) && valor > 0 ? Object.assign({ id, valor, texto: f(valor), explicacion: frase(f(valor), bien, pero) }, R) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    xy: 'x = r cos θ, y = r sen θ',
    not: 'sen 30° = cos 60° = 1/2, sen 45° = cos 45° = √2/2, sen 60° = cos 30° = √3/2',
    tan: 'tan 30° = √3/3, tan 45° = 1, tan 60° = √3',
    ref: 'Con ángulo de referencia α, θ es 180° − α (II), 180° + α (III) o 360° − α (IV)',
    neg: 'Con r negativo, se avanza al revés de donde apunta el rayo de θ',
    vuelta: 'Un giro de 360° deja todo en el mismo lugar',
    dist: 'La distancia de (x; y) al origen es la raíz de x² + y²',
    cis: 'cis θ = cos θ + i sen θ',
    mod: '|a + bi| es la raíz de a² + b²',
    prod: 'Al multiplicar, los módulos se multiplican y los argumentos se suman',
    coc: 'Al dividir, los módulos se dividen y los argumentos se restan',
    dm: '(r cis θ)ⁿ = rⁿ cis nθ',
    aguja: 'cis θ = 1 solo si θ es un número entero de vueltas',
    exp: 'e^(iθ) es e elevado a iθ, y r · e^(iθ) = r cis θ, con θ en radianes',
    pi: 'π rad = 180°',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    'polar-punto': ['cartesianas', 'otro-nombre', 'paseo'],
    argumento: ['binomica', 'trigonometrica', 'falta-parte'],
    multiplicar: ['producto', 'cociente', 'mezcla'],
    'de-moivre': ['potencia', 'menor', 'potencia-binomica'],
    exponencial: ['exp-binomica', 'exp-operar', 'exp-cierre'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'cartesianas', 'papel-2': 'producto', 'papel-3': 'exp-binomica', 'papel-4': 'otro-nombre', 'papel-5': 'trigonometrica',
    'papel-6': 'menor', 'papel-7': 'paseo', 'papel-8': 'potencia-binomica' };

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

  // ---- 1 · polar-punto ----
  function cartesianas(rng) {
    const r = 2 * rng.entero(2, 12), t = rng.elegir(NOTABLES), A = por(r, cosE(t)), B = por(r, senE(t)), Q = CUAD(t), a = refDe(t);
    const [quien, u] = rng.elegir([['El radar de un puerto ve un barco en', 'km'], ['Un brazo robótico deja una caja en', 'cm'], ['Una cámara que gira ubica a un jugador en', 'm']]);
    return {
      enunciado: [`${quien} el punto polar ${pol(r, t)}, con la distancia en ${u} y el aparato en el polo.`], pregunta: ['¿Cuáles son sus coordenadas cartesianas?'], datos: [D.xy, D.not, D.ref], correcta: par(A, B),
      errores: [
        et('TR11', par(B, A), 'hallar los dos productos', 'x va con el coseno y se puso el del seno'),
        Q !== 'I' && et('CX18', par(abs(A), abs(B)), `usar el ángulo de referencia, ${gr(a)}`, `falta poner los signos del cuadrante ${Q}`),
        et('POL-CUADRANTE', par(neg(A), B), 'hallar los dos tamaños', `con el signo de x cambiado, el punto no queda en el cuadrante ${Q}`),
        et('POL-SIGNO-Y', par(A, neg(B)), 'hallar los dos tamaños', `con el signo de y cambiado, el punto no queda en el cuadrante ${Q}`),
        et('CP14', par(cosE(t), senE(t)), 'hallar el coseno y el seno', `falta multiplicarlos por ${f(r)}`),
      ],
      solucion: [['x = ', Tr(f(r)), ' · cos ', Th(gr(t)), ` = ${txt(A)}, con el signo del cuadrante ${Q}.`], ['y = ', Tr(f(r)), ' · sen ', Th(gr(t)), ` = ${txt(B)}. El punto es `, Tp(par(A, B)), '.']], _datos: { r, t },
    };
  }
  function otroNombre(rng) {
    const r = rng.entero(3, 15), t = 5 * rng.entero(1, 71); if ([90, 180, 270].includes(t)) return null;
    const c = mod(t + 180);
    return {
      enunciado: [`En un mapa polar, una estación de bus está en ${pol(-r, t)}.`], pregunta: ['¿Qué par polar, con r positivo y θ entre 0° y 360°, nombra el mismo punto?'], datos: [D.neg, D.vuelta], correcta: pol(r, c),
      errores: [
        et('CP3', pol(r, t), 'poner r positivo', 'al quitarle el signo sin mover el rayo se pasa al punto opuesto'),
        et('CP4', pol(r, mod(-t)), 'mover el rayo', 'cambiar el signo de θ refleja el punto en el eje horizontal, y hacía falta media vuelta'),
        et('CP5', pol(r, mod(180 - t)), 'usar 180°', 'restarle θ refleja el punto en el eje vertical, y la media vuelta se suma'),
        et('POL-CUARTO', pol(r, mod(t + 90)), 'mover el rayo', 'se movió un cuarto de vuelta, y el punto opuesto está a media vuelta'),
      ],
      solucion: [['Con r negativo se avanza al revés, y eso equivale a dar media vuelta al rayo.'], [t < 180 ? `${gr(t)} + 180° = ` : `${gr(t)} + 180° − 360° = `, Th(gr(c)), '. El par es ', Tp(pol(r, c)), '.']], _datos: { r: -r, t },
    };
  }
  // Un paseo paralelo a un eje: los puntos comparten una coordenada y tienen giros notables.
  function paseo(rng) {
    const k = rng.entero(2, 6), hor = rng.entero(0, 1) === 1, s = rng.elegir([1, -1]), [m0, m1] = [rng.elegir([-3, -1, 1, 3]), rng.elegir([-3, -1, 1, 3])]; if (m0 === m1) return null;
    const pt = m => (hor ? [[m * k, 1, 1], [s * k, 1, 3]] : [[s * k, 1, 3], [m * k, 1, 1]]), giro = m => { const [X, Y] = pt(m); return Math.round(mod(Math.atan2(Y[0] * Math.sqrt(Y[2]), X[0] * Math.sqrt(X[2])) * 180 / Math.PI)); };
    const largo = m => (Math.abs(m) === 1 ? f(2 * k) : `${f(2 * k)}√3`), d = Math.abs(m1 - m0) * k, [r0, t0, r1, t1] = [largo(m0), giro(m0), largo(m1), giro(m1)];
    const hacia = hor ? (m1 > m0 ? 'este' : 'oeste') : m1 > m0 ? 'norte' : 'sur', [X, Y] = pt(m0), [U, W] = pt(m1), a = refDe(t1);
    return {
      enunciado: [`En un mapa con el polo en una plaza y el eje polar hacia el este, Lucía está en ${pol(r0, t0)}, con la distancia en metros. Camina ${f(d)} m hacia el ${hacia}.`], pregunta: ['¿En qué punto polar termina?'],
      datos: [D.xy, D.not, D.tan, D.dist, D.ref], correcta: pol(r1, t1),
      errores: [
        et('POL-GIRO-VIEJO', pol(r1, t0), 'hallar la nueva distancia', 'el giro se quedó en el del punto de partida, y también cambia'),
        et('CX18', pol(r1, a), 'hallar la nueva distancia', `${gr(a)} es el ángulo con el eje horizontal, y falta contarlo desde el eje polar`),
        et('POL-CUADRANTE', pol(r1, mod(180 - t1)), 'hallar la nueva distancia', 'ese giro lleva al lado contrario del eje vertical'),
        et('POL-SIGNO-Y', pol(r1, mod(-t1)), 'hallar la nueva distancia', 'ese giro lleva al lado contrario del eje horizontal'),
        et('POL-COMPLEMENTO', pol(r1, mod(90 - t1)), 'hallar la nueva distancia', 'el ángulo se midió desde el eje vertical'),
      ],
      solucion: [[`En cartesianas, parte de ${par(X, Y)} y llega a `, Tx(par(U, W)), '.'], ['Su distancia al polo es ', Tr(`${r1} m`), ` y el punto está en el cuadrante ${CUAD(t1)}, con referencia ${gr(a)}. Termina en `, Tp(pol(r1, t1)), '.']], _datos: { k, hor, s, m0, m1, r0, t0, d, hacia },
    };
  }

  // ---- 2 · argumento ----
  const aBinomica = (rng, L) => {
    const r = 2 * rng.entero(2, 12), t = rng.elegir(NOTABLES), A = por(r, cosE(t)), B = por(r, senE(t)), Q = CUAD(t), a = refDe(t);
    if (r === 4 && t === 60 || r === 2) return null;
    return {
      enunciado: [`Un complejo está escrito como z = ${L.exp ? ex(r, t / 15) : cis(r, t)}.`], pregunta: ['¿Cuál es z en la forma a + bi?'], datos: L.exp ? [D.exp, D.pi, D.not] : [D.cis, D.not, D.ref], correcta: bin(A, B),
      errores: [
        et('TR11', bin(B, A), 'hallar los dos productos', 'la parte real lleva el coseno, y se puso el seno'),
        Q !== 'I' && et('CX18', bin(abs(A), abs(B)), `usar la referencia de ${gr(a)}`, `faltan los signos del cuadrante ${Q}`),
        et('POL-CONJUGADO', bin(A, neg(B)), 'hallar los dos tamaños', 'el signo de la parte imaginaria va al revés, y eso es el conjugado'),
        et('POL-CUADRANTE', bin(neg(A), B), 'hallar los dos tamaños', `con el signo de la parte real cambiado, z no queda en el cuadrante ${Q}`),
        et('CP14', bin(cosE(t), senE(t)), 'hallar el coseno y el seno', `falta multiplicar por ${f(r)}`),
      ],
      solucion: [...(L.exp ? [['El exponente es un giro de ', Th(`${pi(t / 15)} rad`), ` = ${gr(t)}.`]] : []), ['z = ', Tr(f(r)), ` (cos ${gr(t)} + i sen ${gr(t)}), en el cuadrante ${Q}.`], ['z = ', Tp(bin(A, B)), '.']], _datos: { r, t },
    };
  };
  const binomica = rng => aBinomica(rng, {});
  function trigonometrica(rng) {
    const k = rng.entero(2, 9), t = rng.elegir(NOTABLES), a = refDe(t), r = a === 45 ? `${f(k)}√2` : 2 * k, R2 = a === 45 ? 2 * k * k : 4 * k * k, m = a === 45 ? null : 2 * k;
    const A = a === 45 ? [k * Math.sign(Math.cos(rad(t))), 1, 1] : por(m, cosE(t)), B = a === 45 ? [k * Math.sign(Math.sin(rad(t))), 1, 1] : por(m, senE(t)), z = bin(A, B), Q = CUAD(t);
    if (YA.has(z)) return null;
    const otro = (id, g, pero) => et(id, cis(r, g), 'hallar el módulo', pero);
    return {
      enunciado: [`La posición de un dron, vista desde su base, es z = ${z}.`], pregunta: ['¿Cuál es z en la forma r cis θ, con θ entre 0° y 360°?'], datos: [D.mod, D.tan, D.ref], correcta: cis(r, t),
      errores: [
        Q !== 'I' && otro('CX18', a, `${gr(a)} es el ángulo con el eje real, y falta contarlo desde el lado positivo`),
        otro('POL-CUADRANTE', 180 - t, 'ese giro lleva al lado contrario del eje imaginario'), otro('POL-SIGNO-Y', -t, 'ese giro lleva al lado contrario del eje real'),
        otro('CP3', t + 180, 'ese giro apunta al lado opuesto'),
        a !== 45 && otro('POL-COMPLEMENTO', 90 - t, 'el ángulo se midió desde el eje imaginario'),
      ],
      solucion: [['El módulo es la raíz de ', Tx(f(R2)), ': ', Tr(typeof r === 'string' ? r : f(r)), '.'], [`z está en el cuadrante ${Q} y su ángulo de referencia es ${gr(a)}, así que θ = `, Th(gr(t)), '.'], ['z = ', Tp(cis(r, t)), '.']], _datos: { a: A, b: B },
    };
  }
  function faltaParte(rng) {
    const t = rng.elegir([30, 60, 120, 150, 210, 240, 300, 330]), pideB = rng.entero(0, 1) === 1, k = rng.entero(2, 9), c = pideB ? cosE(t) : senE(t), o = pideB ? senE(t) : cosE(t);
    // El dato es entero: k si su razón es 1/2, 3k si es √3/2. El módulo es 2k o 2k√3.
    const largo = c[2] === 3, dato = Math.sign(c[0]) * (largo ? 3 * k : k), X = [Math.sign(o[0]) * k * (largo ? 1 : 1), 1, 3], M = largo ? `${f(2 * k)}√3` : f(2 * k), Q = CUAD(t);
    const [n1, n2] = pideB ? ['real', 'imaginaria'] : ['imaginaria', 'real'];
    return {
      enunciado: [`Un complejo z tiene argumento ${gr(t)}, y su parte ${n1} es ${f(dato)}.`], pregunta: [`¿Cuánto vale ${pideB ? 'b, si z = a + bi' : 'a, si z = a + bi'}?`], datos: [D.xy.replace('x =', 'a =').replace('y =', 'b ='), D.not, D.ref], correcta: txt(X),
      errores: [
        et('POL-SIGNO-PARTE', txt(neg(X)), 'hallar el tamaño', `en el cuadrante ${Q}, la parte ${n2} ${X[0] < 0 ? 'es negativa' : 'es positiva'}`),
        et('POL-TAN-INVERSA', txt(largo ? [Math.sign(X[0]) * 3 * k, 1, 3] : simp([Math.sign(X[0]) * k, 3, 3])), 'poner el signo', 'las dos partes se relacionan por la tangente, y se usó su inversa'),
        et('POL-ES-MODULO', M, 'hallar el módulo', `eso es la distancia al origen, y piden la parte ${n2}`),
        et('POL-PARTES-IGUALES', f(Math.sign(X[0]) * Math.abs(dato)), 'poner el signo', 'las dos partes miden lo mismo solo con referencia de 45°'),
        et('POL-SIGNO-DATO', f(-Math.sign(X[0]) * Math.abs(dato)), 'usar el dato', `se repitió su tamaño con otro signo, y la parte ${n2} sale del módulo`),
      ],
      solucion: [[`r · ${pideB ? 'cos' : 'sen'} ${gr(t)} = ${f(dato)}, así que r = `, Tr(M), '.'], [`${pideB ? 'b' : 'a'} = ${M} · ${pideB ? 'sen' : 'cos'} ${gr(t)} = `, Tp(txt(X)), `, con el signo del cuadrante ${Q}.`]], _datos: { t, pideB, dato },
    };
  }

  // ---- 3 · multiplicar ----
  const giro5 = (rng, a, b) => 5 * rng.entero(a / 5, b / 5);
  function producto(rng) {
    const [r1, r2] = [rng.entero(2, 9), rng.entero(2, 9)], [t1, t2] = [giro5(rng, 10, 300), giro5(rng, 10, 170)]; if (r1 * r2 === r1 + r2 || PRODUCTOS_YA.has(`${r1},${t1},${r2},${t2}`)) return null;
    const M = r1 * r2, T = t1 + t2;
    return {
      enunciado: [`z = ${cis(r1, t1)} y w = ${cis(r2, t2)}.`], pregunta: ['¿Cuánto vale z · w, con el argumento entre 0° y 360°?'], datos: [D.prod, D.vuelta], correcta: cis(M, T),
      errores: [
        et('CX19', cis(r1 + r2, T), 'sumar los giros', 'los módulos también se sumaron, y se multiplican'),
        et('CX21', cis(M, t1 - t2), 'multiplicar los módulos', 'los giros se restaron, y eso es para dividir'),
        et('CX20', cis(M, t1 * t2), 'multiplicar los módulos', 'los giros también se multiplicaron, y se suman'),
        et('POL-CRUZADO', cis(r1 + r2, t1 * t2), 'usar módulos y giros por separado', 'las operaciones están cambiadas: los módulos se multiplican y los giros se suman'),
      ],
      solucion: [[`Los módulos se multiplican: ${r1} · ${r2} = `, Tr(f(M)), '.'], [`Los giros se suman: ${gr(t1)} + ${gr(t2)}${T >= 360 ? ' − 360°' : ''} = `, Th(gr(mod(T))), '.'], ['z · w = ', Tp(cis(M, T)), '.']], _datos: { r1, t1, r2, t2 },
    };
  }
  function cociente(rng) {
    const r2 = rng.entero(2, 8), q = rng.entero(2, 9), r1 = r2 * q, [t1, t2] = [giro5(rng, 10, 350), giro5(rng, 10, 350)]; if (t1 === t2 || r1 - r2 === q || PRODUCTOS_YA.has(`${r1},${t1},${r2},${t2}`)) return null;
    const T = t1 - t2;
    return {
      enunciado: [`z = ${cis(r1, t1)} y w = ${cis(r2, t2)}.`], pregunta: ['¿Cuánto vale z ÷ w, con el argumento entre 0° y 360°?'], datos: [D.coc, D.vuelta], correcta: cis(q, T),
      errores: [
        et('CX22', cis(q, t1 + t2), 'dividir los módulos', 'los giros se sumaron, y eso es para multiplicar'),
        et('CX23', cis(r1 - r2, T), 'restar los giros', 'los módulos también se restaron, y se dividen'),
        et('CX24', cis(q, -T), 'dividir los módulos', 'la resta va al revés: es el giro de z menos el de w'),
        et('POL-INVERTIDO', cis(`(${frac(r2, r1)})`, -T), 'dividir y restar', 'eso es w ÷ z, y piden z ÷ w'),
        et('POL-TODO-RESTADO', cis(r1 - r2, -T), 'hallar la diferencia de los giros', 'los módulos se dividen, y al giro de z se le resta el de w'),
      ],
      solucion: [[`Los módulos se dividen: ${f(r1)} ÷ ${r2} = `, Tr(f(q)), '.'], [`Los giros se restan: ${gr(t1)} − ${gr(t2)}${T < 0 ? ' + 360°' : ''} = `, Th(gr(mod(T))), '.'], ['z ÷ w = ', Tp(cis(q, T)), '.']], _datos: { r1, t1, r2, t2 },
    };
  }
  function mezcla(rng) {
    const [a, b, c] = [rng.entero(2, 6), rng.entero(2, 6), rng.entero(2, 4)], [r1, r2, r3] = [a * c, b, c], [t1, t2, t3] = [giro5(rng, 20, 200), giro5(rng, 20, 200), giro5(rng, 20, 160)], M = a * b, N = r1 * r2, T = t1 + t2 - t3;
    return {
      enunciado: [`Un editor de fotos aplica a una imagen los cambios z = ${cis(r1, t1)} y w = ${cis(r2, t2)}, y después deshace el cambio u = ${cis(r3, t3)}.`], pregunta: ['¿Qué complejo hace todo de una vez, con el argumento entre 0° y 360°?'], datos: [D.prod, D.coc, 'Deshacer un cambio es dividir entre él'], correcta: cis(M, T),
      errores: [
        et('POL-SOLO-PRODUCTO', cis(N, t1 + t2), 'multiplicar z por w', 'falta deshacer u, que es dividir entre él'),
        et('POL-FALTA-MODULO', cis(N, T), 'hallar el giro', `al módulo le falta dividirse entre ${r3}`),
        et('POL-FALTA-GIRO', cis(M, t1 + t2), 'hallar el módulo', `al giro le falta restar ${gr(t3)}`),
        et('CX22', cis(M, t1 + t2 + t3), 'hallar el módulo', 'el giro de u se sumó, y al dividir se resta'),
        et('POL-NO-DESHACE', cis(N * r3, t1 + t2 + t3), 'multiplicar los módulos y sumar los giros', 'u también se aplicó, y se pedía deshacerlo'),
      ],
      solucion: [[`Primero, z · w = ${cis(N, t1 + t2)}.`], [`Se divide entre u: ${f(N)} ÷ ${r3} = `, Tr(f(M)), ` y ${gr(mod(t1 + t2))} − ${gr(t3)}${mod(t1 + t2) < t3 ? ' + 360°' : ''} = `, Th(gr(mod(T))), '.'], ['El cambio completo es ', Tp(cis(M, T)), '.']], _datos: { r1, t1, r2, t2, r3, t3 },
    };
  }

  // ---- 4 · de-moivre ----
  function potencia(rng) {
    const [r, n] = rng.elegir([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [3, 5], [4, 3], [4, 4], [5, 3], [5, 4], [6, 3], [10, 3], [10, 4]]), t = giro5(rng, 5, 175), M = r ** n, T = n * t;
    if (T % 360 === 0 || r === 2 && (n === 3 && t === 30 || n === 4 && t === 15)) return null;
    return {
      enunciado: [`z = ${cis(r, t)}.`], pregunta: [`¿Cuánto vale z${SUP(n)}, con el argumento entre 0° y 360°?`], datos: [D.dm, D.vuelta], correcta: cis(M, T),
      errores: [
        et('CX30', cis(r, T), 'multiplicar el giro por el exponente', 'el módulo también se eleva'),
        et('CX31', cis(n * r, T), 'multiplicar el giro por el exponente', `el módulo se multiplicó por ${n}, y se eleva a la ${n}`),
        et('POL-ARG-FIJO', cis(M, t), 'elevar el módulo', `el giro se quedó igual, y se repite ${n} veces`),
        et('POL-SUMA-REPETIDA', cis(n * r, t), `repetir z ${n} veces`, 'eso es sumar z consigo mismo, y la potencia lo multiplica'),
        et('POL-ARG-MAS-N', cis(M, t + n), 'elevar el módulo', `al giro se le sumó ${n}, y se multiplica por ${n}`),
      ],
      solucion: [[`El módulo se eleva: ${r}${SUP(n)} = `, Tr(f(M)), '.'], [`El giro se multiplica: ${n} · ${gr(t)} = ${gr(T)}${T >= 360 ? `, que es lo mismo que ${gr(mod(T))}` : ''}.`], [`z${SUP(n)} = `, Tp(cis(M, T)), '.']], _datos: { r, t, n },
    };
  }
  function menor(rng) {
    const t = rng.elegir([16, 25, 27, 28, 32, 35, 48, 50, 54, 63, 64, 70, 75, 80, 81, 84, 96, 100, 105, 108, 110, 112, 126, 135, 140, 144, 150, 160, 162, 165, 168, 192, 200, 210, 216, 225, 250, 252, 270, 288]), n = 360 / mcd(360, t), w = n * t / 360, casi = Math.floor(360 / t);
    if (w < 2) return null;
    const [cosa, vez] = rng.elegir([['Una mesa giratoria', 'cada orden'], ['La antena de un radar', 'cada impulso'], ['El plato de un microondas', 'cada paso'], ['Una ruleta', 'cada jugada']]);
    return {
      enunciado: [`${cosa} avanza ${gr(t)} con ${vez}, siempre en el mismo sentido.`], pregunta: ['¿Cuál es el menor número de avances, mayor que cero, que la deja como al inicio?'.replace('la deja', /^El /.test(cosa) ? 'lo deja' : 'la deja')], datos: [`Tras n avances, la posición es (cis ${gr(t)})ⁿ`, D.aguja], correcta: n,
      errores: [
        en('POL-CASI', casi, 'buscar una vuelta', `con ${f(casi)} ${casi === 1 ? 'avance' : 'avances'} se llega a ${gr(casi * t)}, y falta para cerrar la vuelta`),
        en('POL-VUELTAS', w, `ver que se cierran ${f(w)} vueltas`, 'preguntan por los avances, no por las vueltas'),
        en('POL-MEDIA', n / 2, 'buscar un múltiplo del giro', `con ${f(n / 2)} avances queda media vuelta de más`),
        en('POL-NO-MENOR', 2 * n, 'buscar vueltas enteras', `ya había vuelto antes, en el avance ${f(n)}`),
        n !== 360 && en('POL-CUALQUIERA', 360, 'buscar un número que siempre sirve', `ya había vuelto en el avance ${f(n)}, y piden el menor`),
      ],
      solucion: [[`n · ${gr(t)} debe ser un número entero de vueltas de 360°.`], [`El primer múltiplo común es ${gr(n * t)}, que son ${f(w)} vueltas.`], [`${f(n * t)} ÷ ${f(t)} = `, Tp(f(n)), ' avances.']], _datos: { t },
    };
  }
  // Lo que ya salió en Álgebra, en la Predice y en los ejemplos de la teoría.
  const PRODUCTOS_YA = new Set(['2,20,3,40', '4,75,2,15', '4,200,2,250', '2,300,3,120', '8,100,2,40', '6,30,3,120', '6,150,2,30']);

  const YA = new Set(['1 + i', '1 − i', '−1 + √3\u00a0i', '−3 − 3√3\u00a0i', '−2 − 2i', '−1 + i']);
  const POT_YA = new Set(['1 + i|10', '1 + i|8', '1 + i|4', '1 − i|6', '−1 − i|4', '1 − i|4', '√3 + i|6', '√3 + i|8', '√3 + i|9', '√3 + i|3', '1 + √3\u00a0i|3', '1 + √3\u00a0i|5', '−1 − i|6']);
  function potenciaBinomica(rng) {
    const [ra, rb] = rng.elegir([[1, 1], [1, 3], [3, 1]]), sa = rng.elegir([1, -1]), sb = rng.elegir([1, -1]), n = rng.entero(3, ra === rb ? 9 : 7), A = [sa, 1, ra], B = [sb, 1, rb], z = bin(A, B); if (z === '−1 + i' || POT_YA.has(`${z}|${n}`)) return null;
    const a = ra === rb ? 45 : rb === 3 ? 60 : 30, t = mod(sa > 0 ? sb * a : 180 - sb * a), par2 = ra === rb, r2 = par2 ? 2 : 4; if (par2 && n % 2) return null;
    const M = par2 ? 2 ** (n / 2) : 2 ** n, T = mod(n * t), X = por(M, cosE(T)), Y = por(M, senE(T)), rt = par2 ? '√2' : '2';
    // Cada parte elevada por su lado: (±√k)ⁿ + (±√h)ⁿ iⁿ, si queda escrito con una sola raíz por parte.
    const alaN = (s, k) => (k === 1 ? [s ** n, 1, 1] : n % 2 ? [s * k ** ((n - 1) / 2), 1, k] : [k ** (n / 2), 1, 1]), pa = alaN(sa, ra), pb = alaN(sb, rb), i4 = n % 4;
    const rep = i4 === 1 ? bin(pa, pb) : i4 === 3 ? bin(pa, neg(pb)) : null, otra = k => bin(por(k, cosE(T)), por(k, senE(T)));
    return {
      enunciado: [`z = ${z}.`], pregunta: [`¿Cuánto vale z${SUP(n)}, en la forma a + bi?`], datos: [D.mod, D.tan, D.ref, D.dm, D.not], correcta: bin(X, Y),
      errores: [
        rep && et('POL-REPARTE', rep, 'elevar cada parte', 'la potencia de una suma no es la suma de las potencias'),
        !par2 && et('CX30', otra(2), 'multiplicar el giro', 'el módulo también se eleva'), !par2 && et('CX31', otra(2 * n), 'multiplicar el giro', `el módulo se multiplicó por ${n} en lugar de elevarse`),
        par2 && et('CX11', otra(2 ** n), 'multiplicar el giro', 'el módulo de z es √2, sin elevar, y se usó 2'),
        et('TR11', bin(Y, X), 'elevar el módulo', 'la parte real lleva el coseno, y se puso el seno'),
        et('POL-SIGNO-FINAL', bin(neg(X), neg(Y)), 'elevar el módulo', `${gr(T)} apunta al lado opuesto`),
        et('POL-CONJUGADO', bin(X, neg(Y)), 'elevar el módulo', 'la parte imaginaria tiene el signo contrario'),
      ],
      solucion: [[`El módulo es la raíz de ${r2}, o sea `, Tr(rt), `, y el argumento, en el cuadrante ${CUAD(t)}, es `, Th(gr(t)), '.'], [`z${SUP(n)} = ${f(M)} cis (${n} · ${gr(t)}) = ${cis(M, T)}.`], [`z${SUP(n)} = `, Tp(bin(X, Y)), '.']], _datos: { a: A, b: B, n },
    };
  }

  // ---- 5 · exponencial ----  Los giros van en doceavos de π: k · π/12.
  const expBinomica = rng => aBinomica(rng, { exp: true });
  const KS = [2, 3, 4, 6, 8, 9, 10, 14, 15, 16];
  // Las fracciones sumadas de arriba con arriba y de abajo con abajo.
  const partesPi = k => { const m = mcd(k, 12); return [k / m, 12 / m]; };
  const malFrac = (k1, k2) => { const [p, q] = partesPi(k1), [s, t] = partesPi(k2), g = mcd(p + s, q + t), a = (p + s) / g, b = (q + t) / g; return `i${a === 1 ? '' : a}π${b === 1 ? '' : `/${b}`}`; };
  function expOperar(rng) {
    const div = rng.entero(0, 1) === 1, k1 = rng.elegir(KS), k2 = rng.elegir(KS), r2 = rng.entero(2, 6), r1 = div ? r2 * rng.entero(2, 6) : rng.entero(2, 8); if (k1 === k2 || (div ? k1 < k2 || r1 / r2 === r1 - r2 : k1 + k2 >= 24 || r1 * r2 === r1 + r2)) return null;
    if (div && k1 - k2 === 12) return null;   // media vuelta: al revés da lo mismo
    const M = div ? r1 / r2 : r1 * r2, K = div ? k1 - k2 : k1 + k2, mf = malFrac(k1, k2);
    return {
      enunciado: [`z = ${ex(r1, k1)} y w = ${ex(r2, k2)}.`], pregunta: [`¿Cuánto vale z ${div ? '÷' : '·'} w?`], datos: [`Al ${div ? 'dividir' : 'multiplicar'} potencias de la misma base, los exponentes se ${div ? 'restan' : 'suman'}`, D.exp], correcta: ex(M, K),
      errores: div ? [
        et('CX22', ex(M, k1 + k2), 'dividir los números de delante', 'los exponentes se sumaron, y se restan'), et('CX23', ex(r1 - r2, K), 'restar los exponentes', 'los números de delante también se restaron, y se dividen'),
        et('CX24', ex(M, -K), 'dividir los números de delante', 'la resta de los exponentes va al revés'), et('POL-INVERTIDO', ex(`(${frac(r2, r1)})`, -K), 'dividir y restar', 'eso es w ÷ z, y piden z ÷ w'),
        et('POL-TODO-RESTADO', ex(r1 - r2, -K), 'hallar la diferencia de los exponentes', 'los números de delante se dividen, y al exponente de z se le resta el de w'),
      ] : [
        et('CX19', ex(r1 + r2, K), 'sumar los exponentes', 'los números de delante también se sumaron, y se multiplican'), et('CX21', ex(M, k1 - k2), 'multiplicar los números de delante', 'los exponentes se restaron, y se suman'),
        et('POL-FRACCION', `${f(M)}e^(${mf})`, 'multiplicar los números de delante', 'las fracciones se sumaron de arriba con arriba y de abajo con abajo'),
        et('POL-SITIO', `${f(r1 + r2)}e^(${mf})`, 'ver que los exponentes se suman', 'se sumó cada número con el de su sitio, también los de delante'),
      ],
      solucion: [[`Los números de delante se ${div ? 'dividen' : 'multiplican'}: ${f(r1)} ${div ? '÷' : '·'} ${r2} = `, Tr(f(M)), '.'], [`Los exponentes se ${div ? 'restan' : 'suman'}: ${pi(k1)} ${div ? '−' : '+'} ${pi(k2)} = `, Th(pi(K)), '.'], [`z ${div ? '÷' : '·'} w = `, Tp(ex(M, K)), '.']], _datos: { r1, k1, r2, k2, div },
    };
  }
  function expCierre(rng) {
    const k1 = rng.entero(1, 11), k2 = rng.entero(1, 11), K = k1 + k2, r1 = rng.entero(2, 6), r2 = 2 * rng.entero(1, 3); if (![2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22].includes(K) || k1 === k2 || [k1, k2].every(k => k % 2 === 0) || r1 * r2 === r1 + r2) return null;
    const T = K * 15, M = r1 * r2, X = por(M, cosE(T)), Y = por(M, senE(T)), Q = CUAD(T), s = r1 + r2;
    return {
      enunciado: [`z = ${ex(r1, k1)} y w = ${ex(r2, k2)}.`], pregunta: ['¿Cuánto vale z · w, en la forma a + bi?'], datos: ['Al multiplicar potencias de la misma base, los exponentes se suman', D.exp, D.pi, D.not], correcta: bin(X, Y),
      errores: [
        et('CX19', bin(por(s, cosE(T)), por(s, senE(T))), 'sumar los exponentes', 'los números de delante también se sumaron, y se multiplican'),
        et('TR11', bin(Y, X), 'hallar el producto', 'la parte real lleva el coseno, y se puso el seno'),
        Q !== 'I' && et('CX18', bin(abs(X), abs(Y)), `usar la referencia de ${gr(refDe(T))}`, `faltan los signos del cuadrante ${Q}`),
        et('POL-CONJUGADO', bin(X, neg(Y)), 'hallar el producto', 'el signo de la parte imaginaria va al revés, y eso es el conjugado'),
        et('POL-CUADRANTE', bin(neg(X), Y), 'hallar los dos tamaños', `con el signo de la parte real cambiado, el producto no queda en el cuadrante ${Q}`),
      ],
      solucion: [[`z · w = ${r1} · ${r2} · e^(i(${pi(k1)} + ${pi(k2)})) = ${ex(M, K)}.`], ['El giro es ', Th(`${pi(K)} rad`), ` = ${gr(T)}, en el cuadrante ${Q}.`], [`z · w = ${f(M)} (cos ${gr(T)} + i sen ${gr(T)}) = `, Tp(bin(X, Y)), '.']], _datos: { r1, k1, r2, k2 },
    };
  }

  const CONSTRUIR = { cartesianas, 'otro-nombre': otroNombre, paseo, binomica, trigonometrica, 'falta-parte': faltaParte, producto, cociente, mezcla,
    potencia, menor, 'potencia-binomica': potenciaBinomica, 'exp-binomica': expBinomica, 'exp-operar': expOperar, 'exp-cierre': expCierre };

  return { id: ID, titulo: 'Coordenadas polares y complejos: práctica', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
