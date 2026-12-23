/*
 * Generador «Funciones y sus gráficas»: la práctica de las seis ideas de algebra.funciones
 * (contenido/teoria/algebra/funciones.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['funciones-practica']) y en Node (require). No usa ningún motor ni el código de la teoría.
 *
 * Propuesta: docs/tanda-b1/propuesta-algebra.md. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   dominio-rango  entrada (1) · dominio-raiz (2) · rango-tramo (3)
 *   cuadratica     pendiente (1) · eje (2) · altura-max (3)
 *   especiales     piso-suma (1) · abs-raiz (2) · horas-completas (3)
 *   composicion    dos-pasos (1) · operar (2) · hallar-a (3)
 *   traslaciones   punto (1) · desde-vertice (2) · rango-volteado (3)
 *   polinomial     corte-y (1) · cruces (2) · coeficiente (3)
 *
 * Colores, solo en la solución y los de la teoría: entrada y dominio naranja (x: o), salida y rango turquesa (y: i), punto
 * clave o número de la regla violeta (p: f). Ni carmín ni verde. Datos (contrato, punto 13): definiciones y reglas, nunca el
 * paso hecho. Errores: AL22 y AL28 con la fuente del catálogo de ideas erróneas; los TAL-* son hipótesis de diseño de la
 * teoría. La práctica no repite ninguna Predice de la unidad. Cuentas rehechas por otro camino en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'funciones-practica';
  const TEO = 'contenido/teoria/algebra/funciones.js';
  const CAT = 'docs/investigacion/algebra-funciones-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const SUP = ['', '', '²', '³', '⁴', '⁵'];
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const xm = w => `x${mas(-w)}`;                                      // x − w
  const lin = (m, b) => `${m === 1 ? '' : m === -1 ? '−' : f(m)}x${mas(b)}`;
  const par = w => (w < 0 ? `(${f(w)})` : f(w));
  const pt = (a, b) => `(${f(a)}; ${f(b)})`;
  const factor = (r, m) => `${r ? `(${xm(r)})` : 'x'}${SUP[m]}`;
  const delante = L => (L === 1 ? '' : L === -1 ? '−' : f(L));
  const cerrado = (a, b) => `[${f(a)}; ${f(b)}]`;

  const VARS = { x: { nombre: 'la entrada o el dominio', color: 'o' }, y: { nombre: 'la salida o el rango', color: 'i' }, p: { nombre: 'el punto clave o el número de la regla', color: 'f' } };
  const Tx = t => v('x', t), Ty = t => v('y', t), Tp = t => v('p', t);

  // ---- Errores ----  «Bien …. Pero …; así sale <la alternativa>.»
  const DOC = { AL22: 'parcial', AL28: 'parcial' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const frase = (t, bien, pero) => `Bien ${bien}. Pero ${pero}; así sale ${t}.`;
  const et = (id, texto, bien, pero) => Object.assign({ id, clave: texto, texto, explicacion: frase(texto, bien, pero) }, resp(id));
  const en = (id, valor, bien, pero) => (Number.isFinite(valor) ? Object.assign({ id, valor, texto: f(valor), explicacion: frase(f(valor), bien, pero) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    fx: 'f(x) es la salida de f cuando entra x',
    raiz: 'Lo de adentro de una raíz cuadrada tiene que ser 0 o más',
    intervalo: 'Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra; ∞ siempre va con ⟨ o ⟩',
    rango: 'El rango reúne las salidas que de verdad aparecen',
    cuadrado: 'Un cuadrado nunca es negativo; vale 0 cuando lo que se eleva vale 0',
    pendiente: 'La pendiente es lo que cambia y entre lo que cambia x',
    simetria: 'La parábola es simétrica respecto de la vertical que pasa por su vértice',
    vertice: 'Vértice de y = ax² + bx + c: está en x = −b/(2a)',
    piso: '⌊x⌋ es el mayor entero que no pasa de x',
    abs: '|x| es la distancia de x al 0',
    raizDef: '√x es el número que no es negativo y que, al cuadrado, da x',
    comp: '(f∘g)(x) = f(g(x))',
    oper: '(f − g)(x) = f(x) − g(x) y (f · g)(x) = f(x) · g(x)',
    mover: 'y = f(x − h) + k mueve la gráfica h en horizontal y k en vertical',
    voltear: '−f(x) cambia el signo de cada salida',
    corteY: 'La gráfica corta el eje y donde x = 0',
    multi: 'Exponente impar en un factor: la gráfica cruza. Exponente par: toca y rebota',
    punto: 'Un punto está en la gráfica si, al reemplazar su x, sale su y',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    'dominio-rango': ['entrada', 'dominio-raiz', 'rango-tramo'],
    cuadratica: ['pendiente', 'eje', 'altura-max'],
    especiales: ['piso-suma', 'abs-raiz', 'horas-completas'],
    composicion: ['dos-pasos', 'operar', 'hallar-a'],
    traslaciones: ['punto', 'desde-vertice', 'rango-volteado'],
    polinomial: ['corte-y', 'cruces', 'coeficiente'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'entrada', 'papel-2': 'pendiente', 'papel-3': 'piso-suma', 'papel-4': 'punto', 'papel-5': 'dominio-raiz',
    'papel-6': 'cruces', 'papel-7': 'hallar-a', 'papel-8': 'altura-max' };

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


  // ======================= Idea 1: dominio y rango =======================
  function entrada(rng) {
    const m = rng.elegir([2, 3, 4, 5, -2, -3]), b = noCero(rng, -9, 9), a = noCero(rng, -6, 8), y = m * a + b;
    return {
      enunciado: [`Una función tiene la regla f(x) = ${lin(m, b)}.`], pregunta: [`¿Con qué entrada sale ${f(y)}?`], datos: [D.fx], correcta: a,
      errores: [
        en('TAL-ENTRA-SALE', m * y + b, `usar la regla`, `${f(y)} es la salida, y se puso como entrada`),
        en('TAL-DESPEJE-SIGNO', (y + b) / m, `dividir entre ${f(m)}`, `el ${f(Math.abs(b))} pasó con el mismo signo`),
        en('TAL-DESPEJE-RESTA', y - b - m, `quitar primero el ${f(Math.abs(b))}`, `el ${f(m)} multiplica a la x: se divide, no se resta`),
        en('TAL-DESPEJE-MEDIO', y - b, `quitar el ${f(Math.abs(b))}`, `falta dividir entre ${f(m)}`),
        en('TAL-SIGNO-FINAL', -a, 'despejar la x', 'al dividir se perdió un signo'),
      ],
      solucion: [[`${lin(m, b)} = ${f(y)}, así que ${lin(m, 0)} = ${f(y - b)}.`], ['La entrada es ', Tx(f(a)), '.']], _datos: { m, b, y },
    };
  }
  function dominioRaiz(rng) {
    const m = rng.elegir([2, 3, 4, -2, -3]), p = noCero(rng, -6, 7), b = -m * p, sube = m > 0, q = noCero(rng, -6, 6);
    if (Math.abs(q) === Math.abs(p)) return null;
    const lado = (z, der, ab) => (der ? `${ab ? '⟨' : '['}${f(z)}; +∞⟩` : `⟨−∞; ${f(z)}${ab ? '⟩' : ']'}`);
    return {
      enunciado: [`Una función tiene la regla y = √(${lin(m, b)})${mas(q)}.`], pregunta: ['¿Cuál es su dominio?'], datos: [D.raiz, D.intervalo], correcta: lado(p, sube),
      errores: [
        et('TAL-DOM-SIGNO', lado(-p, sube), 'mirar lo de adentro de la raíz', `${lin(m, b)} vale 0 en x = ${f(p)}, y se cambió el signo`),
        et('TAL-RANGO-SENTIDO', lado(p, !sube), `el borde ${f(p)}`, sube ? 'se tomó el lado donde adentro queda un negativo' : 'al dividir entre un negativo la desigualdad se invierte, y se dejó igual'),
        et('TAL-BORDE', lado(p, sube, true), `el borde ${f(p)}`, 'ahí la raíz es √0 = 0, que sí existe, y se dejó fuera'),
        et('TAL-DESPEJE-MEDIO', lado(-b, sube), `pasar el ${f(Math.abs(b))}`, `falta dividir entre ${f(m)}`),
        et('TAL-DOM-RAN', lado(q, sube), 'buscar un borde', `${f(q)} está afuera de la raíz: mueve las salidas, no las entradas`),
      ],
      solucion: [[`${lin(m, b)} ≥ 0, así que ${lin(m, 0)} ≥ ${f(-b)} y x ${sube ? '≥' : '≤'} ${f(p)}.`], ['El dominio es ', Tx(lado(p, sube)), '.']], _datos: { m, b, q },
    };
  }
  function rangoTramo(rng) {
    const h = noCero(rng, -3, 4), k = noCero(rng, -5, 6), iz = rng.entero(1, 4), de = rng.entero(1, 4); if (iz === de) return null;
    const a = h - iz, b = h + de, ya = iz * iz + k, yb = de * de + k, M = Math.max(ya, yb);
    return {
      enunciado: [`En y = (${xm(h)})²${mas(k)}, x va de ${f(a)} a ${f(b)}, con los dos bordes.`], pregunta: ['¿Cuál es el rango?'], datos: [D.rango, D.cuadrado, D.intervalo], correcta: cerrado(k, M),
      errores: [
        et('TAL-RANGO-BORDES', cerrado(Math.min(ya, yb), M), 'probar los dos bordes', `entre ellos, en x = ${f(h)}, la salida es menor`),
        et('TAL-RANGO-CORTO', cerrado(k, Math.min(ya, yb)), `la menor salida, ${f(k)}`, `el otro borde está más lejos de ${f(h)} y da una salida mayor`),
        et('TAL-RANGO-R', `[${f(k)}; +∞⟩`, `la menor salida, ${f(k)}`, 'las entradas se acaban en los bordes, y se dejó seguir la curva'),
        et('TAL-DOM-RAN', cerrado(a, b), 'leer los bordes', 'eso son las entradas, no las salidas'),
        et('TAL-RANGO-BASE', cerrado(0, M - k), 'elevar al cuadrado', `falta el ${f(Math.abs(k))} de afuera`),
      ],
      solucion: [[`La menor salida está en x = ${f(h)}: es ${f(k)}. En los bordes salen ${f(ya)} y ${f(yb)}.`], ['El rango es ', Ty(cerrado(k, M)), '.']], _datos: { h, k, a, b },
    };
  }

  // ======================= Idea 2: lineal y cuadrática =======================
  function pendiente(rng) {
    const m = rng.elegir([2, 3, 4, 5, -2, -3, -4]), x1 = noCero(rng, -4, 4), d = rng.entero(2, 4), x2 = x1 + d, y1 = noCero(rng, -7, 9), y2 = y1 + m * d; if (!x2 || !y2) return null;
    return {
      enunciado: [`Una recta pasa por los puntos ${pt(x1, y1)} y ${pt(x2, y2)}.`], pregunta: ['¿Cuál es su pendiente?'], datos: [D.pendiente], correcta: m,
      errores: [
        en('TAL-SALTO-IGUAL', y2 - y1, 'hallar cuánto cambia y', `ese cambio es para ${f(d)} pasos, y falta dividir`),
        en('TAL-PENDIENTE-SIGNO', -m, 'dividir los dos cambios', 'se restó en un orden arriba y en el otro abajo'),
        en('TAL-PENDIENTE-REVES', d / (y2 - y1), 'hallar los dos cambios', 'se dividió al revés: va el cambio de y arriba'),
        en('TAL-PENDIENTE-SUMA', y2 - y1 - d, 'hallar los dos cambios', 'se restaron, y toca dividirlos'),
        en('TAL-PENDIENTE-X', d, 'hallar un cambio', 'es el de x, y falta el de y'),
      ].filter(z => z && Math.abs(z.valor * 100 - Math.round(z.valor * 100)) < 1e-9),
      solucion: [[`y cambia ${f(y2 - y1)} mientras x aumenta ${f(d)}.`], ['La pendiente es ', Tp(f(m)), '.']], _datos: { x1, y1, x2, y2 },
    };
  }
  function eje(rng) {
    const h = noCero(rng, -5, 7), d = rng.entero(1, 5), a = h - d, b = h + d, k = noCero(rng, -8, 9); if (!a || !b || (a === 1 && b === 5)) return null;
    return {
      enunciado: [`Una parábola y = ax² + bx + c pasa por ${pt(a, k)} y por ${pt(b, k)}.`], pregunta: ['¿En qué valor de x está su vértice?'], datos: [D.simetria], correcta: h,
      errores: [
        en('TAL-MITAD-SUMA', a + b, 'sumar los dos valores de x', 'falta dividir entre 2'),
        en('TAL-MITAD-RESTA', d, 'hallar la mitad de la separación', `esa mitad se cuenta desde ${f(a)}, no desde el 0`),
        en('TAL-VERTICE-SIGNO', -h, 'buscar el punto medio', 'se cambió su signo'),
        en('TAL-VERTICE-XY', k, 'ver que los dos puntos comparten un número', 'esa es su altura, no la x del vértice'),
        en('TAL-MITAD-RESTA', b - a, 'usar los dos puntos', 'eso es la distancia entre ellos'),
        en('TAL-BORDE', b, 'mirar los dos puntos', 'el vértice está entre los dos, no en uno de ellos'),
      ],
      solucion: [[`Los dos puntos tienen la misma altura: el vértice está al medio, (${f(a)} + ${par(b)}) ÷ 2.`], ['Está en x = ', Tp(f(h)), '.']], _datos: { a, b, k },
    };
  }
  const LANZA = ['Desde un balcón se lanza una pelota', 'Un cohete de agua sale de una plataforma', 'Un voleibolista golpea la pelota hacia arriba'];
  function alturaMax(rng) {
    const t = rng.entero(1, 4), c = rng.entero(1, 12), B = 10 * t, M = 5 * t * t + c, L = rng.elegir(LANZA);
    return {
      enunciado: [`${L}. Su altura es y = −5x² + ${f(B)}x + ${f(c)}, con x en segundos y y en metros.`], pregunta: ['¿Cuál es su altura máxima?'], datos: [D.vertice], correcta: M, despues: ' m',
      errores: [
        en('TAL-VERTICE-XY', t, 'hallar el vértice', 'ese es el tiempo en que llega, no la altura'),
        en('TAL-CORTE-Y', c, 'usar la función', 'esa es la altura al salir, con x = 0'),
        en('TAL-CUADRADO-SIGNO', 5 * t * t + B * t + c, `reemplazar x por ${f(t)}`, `el término −5x² resta, y se sumó`),
        en('TAL-SIN-INICIO', M - c, `reemplazar x por ${f(t)}`, `falta sumar la altura del inicio, ${f(c)}`),
        en('TAL-CUADRADO-OLVIDO', B * t + c, `reemplazar x por ${f(t)}`, 'falta restar el término con x²'),
      ],
      solucion: [[`El vértice está en x = −${f(B)} ÷ (−10) = ${f(t)}. Ahí, y = −5 · ${f(t)}² + ${f(B)} · ${f(t)} + ${f(c)}.`], ['La altura máxima es ', Ty(f(M)), ' m.']], _datos: { B, c },
    };
  }

  // ======================= Idea 3: cuatro funciones especiales =======================
  function pisoSuma(rng) {
    const A = -rng.entero(11, 79) / 10, N = rng.entero(2, 9), pi = Math.floor(A), V = pi + N; if (Number.isInteger(A) || A === -1.2) return null;
    return {
      enunciado: [`La expresión es ⌊${f(A)}⌋ + ${f(N)}.`], pregunta: ['¿Cuánto vale?'], datos: [D.piso], correcta: V,
      errores: [
        en('TAL-PISO-TRUNCA', pi + 1 + N, 'querer un entero', `quitar los decimales da ${f(pi + 1)}, que es mayor que ${f(A)}`),
        en('TAL-PISO-ENTERO', A + N, `sumar ${f(N)}`, 'falta el piso, que siempre es un entero'),
        en('AL22', -pi + N, `llegar al ${f(-pi)}`, 'el piso no quita el signo'),
        en('TAL-RESTA-SIGNO', pi - N, `⌊${f(A)}⌋ = ${f(pi)}`, `después se restó ${f(N)} en vez de sumarlo`),
        en('AL22', -(pi + 1) + N, 'quitar los decimales', 'con un negativo el piso es el entero de la izquierda, y no pierde el signo'),
      ],
      solucion: [[`${f(A)} está entre ${f(pi)} y ${f(pi + 1)}: su piso es ${f(pi)}.`], [`${f(pi)} + ${f(N)} = `, Ty(f(V)), '.']], _datos: { A, N },
    };
  }
  function absRaiz(rng) {
    const p = rng.entero(1, 7), q = p + rng.entero(2, 8), c = rng.entero(2, 9), d = q - p, V = d - c; if (!V) return null;
    return {
      enunciado: [`La expresión es |${f(p)} − ${f(q)}| − √${f(c * c)}.`], pregunta: ['¿Cuánto vale?'], datos: [D.abs, D.raizDef], correcta: V,
      errores: [
        en('AL22', -d - c, `restar adentro: da ${f(-d)}`, 'las barras le quitan el signo, y se dejó negativo'),
        en('TAL-RAIZ-MITAD', d - c * c / 2, `|${f(p)} − ${f(q)}| = ${f(d)}`, 'sacar la raíz no es dividir entre 2'),
        en('TAL-RAIZ-SIGNO', d + c, `|${f(p)} − ${f(q)}| = ${f(d)}`, `√${f(c * c)} es ${f(c)}, no ${f(-c)}, y se resta`),
        en('TAL-BARRAS-SUMA', p + q - c, `√${f(c * c)} = ${f(c)}`, 'las barras no cambian la resta de adentro por una suma'),
        en('TAL-SIN-RAIZ', d - c * c, `|${f(p)} − ${f(q)}| = ${f(d)}`, 'falta sacar la raíz'),
      ],
      solucion: [[`|${f(-d)}| = ${f(d)} y √${f(c * c)} = ${f(c)}.`], [`${f(d)} − ${f(c)} = `, Ty(f(V)), '.']], _datos: { p, q, c },
    };
  }
  const COBROS = [['Una cochera cobra', 'al entrar', 'hora completa', 'Un auto se queda'], ['Un local de bicicletas cobra', 'de inscripción', 'hora completa', 'Una bicicleta se alquila'], ['Una cancha cobra', 'de reserva', 'hora completa', 'Un equipo juega']];
  function horasCompletas(rng) {
    const C = rng.elegir(COBROS), A = rng.entero(2, 6), B = rng.entero(2, 8), H = rng.entero(2, 5), mi = rng.elegir([15, 30, 45]), V = A + B * H;
    return {
      enunciado: [`${C[0]} S/ ${f(A)} ${C[1]} y S/ ${f(B)} por cada ${C[2]}: y = ${f(A)} + ${f(B)}⌊x⌋. ${C[3]} ${f(H)} horas y ${f(mi)} minutos.`], pregunta: ['¿Cuánto se paga?'], datos: [D.piso], correcta: V, antes: 'S/ ',
      errores: [
        en('TAL-PISO-TECHO', V + B, `sumar los S/ ${f(A)} fijos`, 'se cobró la hora que no se completó'),
        en('TAL-SIN-INICIO', B * H, `contar ${f(H)} horas completas`, `faltan los S/ ${f(A)} fijos`),
        en('TAL-PISO-ENTERO', A + B * (H + mi / 60), `sumar los S/ ${f(A)} fijos`, 'también se cobraron los minutos'),
        en('TAL-SUMA-TODO', (A + B) * H, `contar ${f(H)} horas completas`, `los S/ ${f(A)} se cobran una sola vez, no en cada hora`),
        en('TAL-UNA-HORA', A + B, 'sumar los dos precios', `falta contar las ${f(H)} horas completas`),
      ],
      solucion: [[`Hay ${f(H)} horas completas: el piso es ${f(H)}.`], [`${f(A)} + ${f(B)} · ${f(H)} = `, Ty(f(V)), '. Se pagan S/ ', f(V), '.']], _datos: { A, B, H, mi },
    };
  }

  // ======================= Idea 4: función compuesta =======================
  function dosPasos(rng) {
    const m = rng.elegir([2, 3, 4, 5]), p = noCero(rng, -8, 8), q = noCero(rng, -6, 7), a = noCero(rng, -4, 6), med = a + q, V = m * med + p;
    return {
      enunciado: [`Las reglas son f(x) = ${lin(m, p)} y g(x) = ${lin(1, q)}.`], pregunta: [`¿Cuánto vale (f∘g)(${f(a)})?`], datos: [D.comp], correcta: V,
      errores: [
        en('TAL-COMP-ORDEN', m * a + p + q, 'encadenar las dos funciones', 'actuó primero f, y va primero g'),
        en('TAL-COMP-PROD', (m * a + p) * med, `evaluar las dos en ${f(a)}`, 'se multiplicaron las salidas, y componer no es multiplicar'),
        en('TAL-COMP-MEDIO', med, `empezar por g`, `falta pasar ${f(med)} por f`),
        en('TAL-COMP-SUMA', m * a + p + med, `evaluar las dos en ${f(a)}`, 'se sumaron las salidas, y componer no es sumar'),
        en('TAL-COMP-SOLO', m * a + p, 'usar la regla de f', `en f entra lo que sale de g, no ${f(a)}`),
      ],
      solucion: [[`Primero g: g(${f(a)}) = ${f(med)}. Después f: ${f(m)} · ${par(med)}${mas(p)}.`], ['Vale ', Ty(f(V)), '.']], _datos: { m, p, q, a },
    };
  }
  function operar(rng) {
    const m = rng.entero(2, 5), p = noCero(rng, -7, 7), q = noCero(rng, -6, 6), a = noCero(rng, -4, 4), F = m * a + p, G = a * a + q, prod = rng.entero(0, 1) === 1, V = prod ? F * G : F - G; if (!F || !G) return null;
    return {
      enunciado: [`Las reglas son f(x) = ${lin(m, p)} y g(x) = x²${mas(q)}.`], pregunta: [`¿Cuánto vale (f ${prod ? '·' : '−'} g)(${f(a)})?`], datos: [D.oper], correcta: V,
      errores: [
        en('TAL-COMP-ORDEN', m * G + p, `hallar g(${f(a)}) = ${f(G)}`, 'no hay cadena: las dos funciones reciben la misma x'),
        en('TAL-OPERACION', F + G, `hallar las salidas ${f(F)} y ${f(G)}`, 'se sumaron'),
        en('TAL-OPERACION', prod ? F - G : F * G, `hallar las salidas ${f(F)} y ${f(G)}`, prod ? 'se restaron, y piden el producto' : 'se multiplicaron, y piden la resta'),
        en('TAL-RESTA-ORDEN', prod ? -V : G - F, `hallar las salidas ${f(F)} y ${f(G)}`, prod ? 'se perdió un signo al multiplicar' : 'se restó al revés'),
        en('TAL-CUADRADO-SIGNO', prod ? F * (q - a * a) : F - (q - a * a), `hallar f(${f(a)}) = ${f(F)}`, `el cuadrado de ${f(a)} es positivo, y se tomó negativo`),
      ],
      solucion: [[`f(${f(a)}) = ${f(F)} y g(${f(a)}) = ${f(G)}.`], [`${f(F)} ${prod ? '·' : '−'} ${par(G)} = `, Ty(f(V)), '.']], _datos: { m, p, q, a, prod },
    };
  }
  function hallarA(rng) {
    const m = rng.elegir([2, 3, 4, 5]), q = noCero(rng, -5, 6), t = noCero(rng, -3, 5), A = noCero(rng, -9, 9), med = t + q, V = m * med + A; if (!med) return null;
    return {
      enunciado: [`Las reglas son f(x) = ${lin(m, 0)} + a y g(x) = ${lin(1, q)}. Se sabe que (f∘g)(${f(t)}) = ${f(V)}.`], pregunta: ['¿Cuánto vale a?'], datos: [D.comp], correcta: A,
      errores: [
        en('TAL-COMP-SOLO', V - m * t, `igualar a ${f(V)}`, `en f entra g(${f(t)}) = ${f(med)}, y se puso ${f(t)}`),
        en('TAL-COMP-ORDEN', V - m * t - q, 'usar las dos reglas', 'actuó primero f, y va primero g'),
        en('TAL-DESPEJE-SIGNO', -A, `llegar a ${f(m * med)} + a = ${f(V)}`, 'se restó al revés'),
        en('TAL-DESPEJE-SUMA', V + m * med, `llegar a ${f(m * med)} + a = ${f(V)}`, `el ${f(m * med)} pasó sumando`),
        en('TAL-COMP-MEDIO', V - med, `hallar g(${f(t)}) = ${f(med)}`, `falta multiplicarlo por ${f(m)} al entrar en f`),
      ],
      solucion: [[`g(${f(t)}) = ${f(med)}, y f(${f(med)}) = ${f(m * med)} + a. Entonces ${f(m * med)} + a = ${f(V)}.`], ['a = ', Tp(f(A)), '.']], _datos: { m, q, t, V },
    };
  }

  // ======================= Idea 5: mover y voltear =======================
  function punto(rng) {
    const p = noCero(rng, -6, 6), q = noCero(rng, -6, 6), h = noCero(rng, -5, 5), k = noCero(rng, -5, 5); if (Math.abs(h) === Math.abs(k)) return null;
    return {
      enunciado: [`El punto ${pt(p, q)} está en la gráfica de y = f(x).`], pregunta: [`¿A qué punto pasa en la gráfica de y = f(${xm(h)})${mas(k)}?`], datos: [D.mover], correcta: pt(p + h, q + k),
      errores: [
        et('AL28', pt(p - h, q + k), `mover ${f(Math.abs(k))} a lo alto`, `${xm(h)} lleva la gráfica hacia la ${h > 0 ? 'derecha' : 'izquierda'}, y se movió al otro lado`),
        et('TAL-K-SIGNO', pt(p + h, q - k), `mover ${f(Math.abs(h))} a lo ancho`, `el ${mas(k).trim()} de afuera ${k > 0 ? 'sube' : 'baja'} la gráfica, y se hizo al revés`),
        et('TAL-HK-CRUCE', pt(p + k, q + h), 'usar los dos números', 'el de adentro mueve a lo ancho y el de afuera, a lo alto, y se cambiaron'),
        et('AL28', pt(p - h, q - k), 'usar los dos números en su lugar', 'los dos se movieron al revés'),
      ],
      solucion: [[`h = ${f(h)} y k = ${f(k)}: ${f(p)} + ${par(h)} = ${f(p + h)} y ${f(q)} + ${par(k)} = ${f(q + k)}.`], ['Pasa a ', Tp(pt(p + h, q + k)), '.']], _datos: { p, q, h, k },
    };
  }
  function desdeVertice(rng) {
    const H = noCero(rng, -6, 6), K = noCero(rng, -6, 6), ab = rng.entero(0, 1) === 1; if (Math.abs(H) === Math.abs(K)) return null;
    const e = (s, u, w) => `y = ${s ? '−' : ''}(${xm(u)})²${mas(w)}`;
    return {
      enunciado: [`Una parábola con la misma forma que y = x² abre hacia ${ab ? 'abajo' : 'arriba'} y tiene su vértice en ${pt(H, K)}.`], pregunta: ['¿Cuál es su ecuación?'], datos: [D.mover, D.voltear], correcta: e(ab, H, K),
      errores: [
        et('AL28', e(ab, -H, K), 'el número de afuera', `adentro tiene que salir 0 en x = ${f(H)}, y el signo quedó al revés`),
        et('TAL-REFLEJO-NADA', e(!ab, H, K), 'ubicar el vértice', `${ab ? 'falta el menos de adelante' : 'sobra el menos de adelante'}, y abre hacia el otro lado`),
        et('TAL-K-SIGNO', e(ab, H, -K), 'el número de adentro', 'la altura del vértice se escribe afuera con su mismo signo'),
        et('TAL-HK-CRUCE', e(ab, K, H), 'usar los dos números del vértice', 'están cambiados de lugar'),
        et('AL28', e(!ab, -H, K), 'el número de afuera', 'fallan el signo de adentro y el de adelante'),
      ],
      solucion: [[`Adentro va ${xm(H)}, que vale 0 en x = ${f(H)}; afuera, ${mas(K).trim()}. ${ab ? 'El menos de adelante la abre hacia abajo.' : 'Sin menos delante, abre hacia arriba.'}`], ['La ecuación es ', Tp(e(ab, H, K)), '.']], _datos: { H, K, ab },
    };
  }
  function rangoVolteado(rng) {
    const r = rng.entero(-6, 3), s = r + rng.entero(2, 7), k = noCero(rng, -6, 7); if (r + s === 0 || !r || !s) return null;
    return {
      enunciado: [`Una función f tiene rango ${cerrado(r, s)}.`], pregunta: [`¿Cuál es el rango de y = −f(x)${mas(k)}?`], datos: [D.voltear, D.rango], correcta: cerrado(k - s, k - r),
      errores: [
        et('TAL-REFLEJO-NADA', cerrado(r + k, s + k), `sumar ${par(k)} a los bordes`, 'falta el menos de adelante'),
        et('TAL-SIN-K', cerrado(-s, -r), 'cambiar el signo de las salidas', `falta el ${mas(k).trim()} de afuera`),
        et('TAL-ORDEN-REFLEJO', cerrado(-s - k, -r - k), 'voltear y mover', `el menos es solo de f, no del ${f(Math.abs(k))}`),
        et('TAL-DOM-RAN', cerrado(r, s), 'mirar el rango de f', 'el menos y el número de afuera sí cambian las salidas'),
        et('TAL-REFLEJO-MEDIO', cerrado(Math.min(r, k - s), Math.max(s, k - r)), `el borde ${f(r < k - s ? k - r : k - s)}`, 'se juntaron salidas de f con las nuevas'),
      ].filter(z => z.texto !== cerrado(k - s, k - r)),
      solucion: [[`Las salidas ${f(r)} y ${f(s)} pasan a ${f(-r)}${mas(k)} = ${f(k - r)} y ${f(-s)}${mas(k)} = ${f(k - s)}.`], ['El rango es ', Ty(cerrado(k - s, k - r)), '.']], _datos: { r, s, k },
    };
  }

  // ======================= Idea 6: raíces y extremos =======================
  const raices = (rng, n) => { const l = rng.barajar([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, n); return l.sort((a, b) => a - b); };
  function corteY(rng) {
    const rs = raices(rng, 3), L = rng.elegir([1, 2, -1, -2]), Pp = rs.reduce((q, r) => q * -r, 1), V = L * Pp; if (Math.abs(Pp) > 40) return null;
    return {
      enunciado: [`La función es y = ${delante(L)}${rs.map(r => factor(r, 1)).join('')}.`], pregunta: ['¿A qué altura corta el eje y?'], datos: [D.corteY], correcta: V,
      errores: [
        en('TAL-CORTE-SIGNO', -V, 'multiplicar los tres números', 'se perdió un signo'),
        en('TAL-SIN-LIDER', Pp, 'poner x = 0 en los factores', `falta ${L === -1 ? 'el menos' : `el ${f(L)}`} de adelante`),
        en('TAL-CORTE-SUMA', L * rs.reduce((q, r) => q - r, 0), 'poner x = 0 en los factores', 'los factores se multiplican, y se sumaron'),
        en('TAL-CORTE-RAIZ', rs[0], 'buscar un corte', 'esa es una raíz: corta el eje x, no el eje y'),
        en('TAL-SIN-LIDER', 2 * V, 'multiplicar los tres números', 'el número de adelante se usó de más'),
        en('TAL-CORTE-RAIZ', rs[2], 'buscar un corte', 'esa es una raíz: corta el eje x, no el eje y'),
      ].filter(z => z.valor !== V && !(z.id === 'TAL-SIN-LIDER' && L === 1)),
      solucion: [[`Con x = 0 queda ${L === 1 ? '' : `${f(L)} · `}${rs.map(r => par(-r)).join(' · ')}.`], ['Corta en y = ', Ty(f(V)), '.']], _datos: { rs, L },
    };
  }
  function cruces(rng) {
    const n = rng.entero(3, 5), rs = raices(rng, n), ms = rs.map(() => rng.entero(1, 4)), imp = ms.filter(m => m % 2).length, pares = n - imp; if (!(pares >= 1 && imp > pares)) return null;
    const g = ms.reduce((a, b) => a + b, 0), esc = ms.filter(m => m > 1).length;
    return {
      enunciado: [`La función es y = ${rs.map((r, i) => factor(r, ms[i])).join('')}.`], pregunta: ['¿En cuántos puntos cruza el eje x?'], datos: [D.multi], correcta: imp,
      errores: [
        en('TAL-MULT', n, 'contar las raíces', 'se contaron también las que rebotan'),
        en('TAL-MULT', pares, 'separar los exponentes pares de los impares', 'se contaron los que rebotan'),
        en('TAL-GRADO', g, 'mirar los exponentes', 'se sumaron, y eso da el grado'),
        en('TAL-MULT-ESCRITO', esc, 'mirar los exponentes', 'se contaron los factores con exponente escrito'),
        en('TAL-MULT-UNO', ms.filter(m => m === 1).length, 'contar los factores sin exponente escrito', 'el exponente 3 también es impar'),
      ].filter(z => z.valor !== imp && z.valor > 0),
      solucion: [[`Los exponentes son ${ms.join(', ')}. Cruza donde el exponente es impar.`], ['Cruza en ', Tp(f(imp)), ' puntos.']], _datos: { rs, ms },
    };
  }
  function coeficiente(rng) {
    const A = rng.elegir([2, 3, -2, -3, 4]), [r1, r2] = rng.barajar(raices(rng, 2)), p = rng.entero(-4, 5), u = p - r1, w = p - r2, q = A * u * w * w; if (!u || !w || !p || Math.abs(w) === 1 || Math.abs(q) > 200) return null;
    const K = u * w * w;
    return {
      enunciado: [`La gráfica de y = a${factor(r1, 1)}${factor(r2, 2)} pasa por el punto ${pt(p, q)}.`], pregunta: ['¿Cuánto vale a?'], datos: [D.punto], correcta: A,
      errores: [
        en('TAL-SIN-EXPONENTE', q / (u * w), `reemplazar x por ${f(p)}`, `falta elevar al cuadrado el ${f(w)}`),
        en('TAL-CORTE-SIGNO', -A, `reemplazar x por ${f(p)}`, 'se perdió un signo al dividir'),
        en('TAL-DESPEJE-RESTA', q - K, `llegar a ${f(K)}a = ${f(q)}`, `el ${f(K)} multiplica a la a: se divide, no se resta`),
        en('TAL-CORTE-ES-A', q, 'usar el punto que dan', 'esa es su altura, no el número de adelante'),
        en('TAL-DESPEJE-MEDIO', K, `reemplazar x por ${f(p)}`, `falta dividir ${f(q)} entre ese número`),
      ],
      solucion: [[`${f(q)} = a · ${par(u)} · ${par(w)}² = ${f(K)}a.`], ['a = ', Tp(f(A)), '.']], _datos: { r1, r2, p, q },
    };
  }

  const CONSTRUIR = { entrada, 'dominio-raiz': dominioRaiz, 'rango-tramo': rangoTramo, pendiente, eje, 'altura-max': alturaMax, 'piso-suma': pisoSuma, 'abs-raiz': absRaiz,
    'horas-completas': horasCompletas, 'dos-pasos': dosPasos, operar, 'hallar-a': hallarA, punto, 'desde-vertice': desdeVertice, 'rango-volteado': rangoVolteado, 'corte-y': corteY, cruces, coeficiente };

  return { id: ID, titulo: 'Funciones y sus gráficas', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
