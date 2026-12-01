/*
 * Teoría de «Números reales e intervalos» (algebra.numeros-reales). Molde: docs/teoria.md.
 * Fuente del contenido: docs/teoria/matriz/algebra.json (unidad 2), expediente teoria-152-unidades (Álgebra) y
 * historia-ecuaciones (pp. 57–68). Errores: NR* de plantillas/numeros-reales (hipótesis), AL20 de
 * docs/investigacion/algebra-funciones-ideas-erroneas.md y TAL-* nuevos (hipótesis, rutinas/teoria-algebra.md).
 * Colores (regla 4): a y el intervalo A naranja (c-o), b y el intervalo B turquesa (c-i), resultado verde (c-d),
 * el factor c y lo que se descarta rojo (c-h).
 *
 * Ficha de tarea (diseno-y-animacion):
 * Promesa · decidir con la recta qué conserva el orden, qué entra en un intervalo y qué propiedad tiene una operación.
 * Persona y condiciones · 3.º de secundaria, celular de gama baja a 360 px, sin audio, en el aula o en casa.
 * Resultado observable · opera intervalos cuidando cada extremo, sabe cuándo se invierte una desigualdad y comprueba propiedades de una tabla.
 * Orden de atención · 1.º la recta o la tabla · 2.º el extremo o la casilla que cambia · acción: «Comprobar» · fondo: Nox.
 * Estados · juego sin tocar · arrastrando una manija · casos probados · predicción elegida · revelado · paso a paso · caso nuevo · «No sé».
 * Duda que resuelve · por qué (0, 1) no tiene máximo y por qué (−1, 3] ∩ (3, 5) es vacío.
 *
 * Ronda 2 (14 nov 2026): gesto directo en las cuatro ideas (se arrastran los puntos a y b y el punto c·b, el inicio
 * de B, el extremo b de S y la casilla de la tabla), llaves en las reglas y laboratorio con tres mesas: dos
 * intervalos con sus cuatro extremos, supremo e ínfimo con los dos extremos, y la tabla de la operación.
 * Hallazgo 9: el juego y «Mira» usan la misma pieza en las cuatro ideas.
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const a = { v: 'c-o', t: 'a' }, b = { v: 'c-i', t: 'b' }, c = { v: 'c-h', t: 'c' }, x = { v: 'c-o', t: 'x' }, y = { v: 'c-i', t: 'y' };
  const A = { v: 'c-o', t: 'A' }, B = { v: 'c-i', t: 'B' };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.mezclar = l => { const z = l.slice(); for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; } return z; };
    return r;
  }
  function distintas(ops) {
    const vistos = new Set(), out = [];
    for (const o of ops) { const t = Kit.plano(o.texto); if (vistos.has(t) || /NaN|undefined/.test(t)) continue; vistos.add(t); out.push(o); }
    return out;
  }

  // ---------- Intervalos: { a, b, ca, cb } con a o b null para el infinito; operaciones exactas ----------
  const vacio = I => !I || (I.a !== null && I.b !== null && (I.a > I.b || (I.a === I.b && !(I.ca && I.cb))));
  function inter(I, J) {
    let lo, clo, hi, chi;
    if (I.a === null) { lo = J.a; clo = J.ca; } else if (J.a === null || I.a > J.a) { lo = I.a; clo = I.ca; } else if (J.a > I.a) { lo = J.a; clo = J.ca; } else { lo = I.a; clo = I.ca && J.ca; }
    if (I.b === null) { hi = J.b; chi = J.cb; } else if (J.b === null || I.b < J.b) { hi = I.b; chi = I.cb; } else if (J.b < I.b) { hi = J.b; chi = J.cb; } else { hi = I.b; chi = I.cb && J.cb; }
    const R = { a: lo, b: hi, ca: lo === null ? false : clo, cb: hi === null ? false : chi };
    return vacio(R) ? null : R;
  }
  // Unión de dos intervalos: uno o dos trozos (se juntan si se cortan o se tocan con el punto incluido).
  function union(I, J) {
    const [P, Q] = (I.a === null || (J.a !== null && I.a <= J.a)) ? [I, J] : [J, I];
    const separados = P.b !== null && Q.a !== null && (P.b < Q.a || (P.b === Q.a && !P.cb && !Q.ca));
    if (separados) return [P, Q];
    const fin = P.b === null || Q.b === null ? { b: null, cb: false } : P.b > Q.b ? { b: P.b, cb: P.cb } : Q.b > P.b ? { b: Q.b, cb: Q.cb } : { b: P.b, cb: P.cb || Q.cb };
    const ini = P.a === Q.a && P.a !== null ? { a: P.a, ca: P.ca || Q.ca } : { a: P.a, ca: P.ca };
    return [{ a: ini.a, ca: ini.ca, b: fin.b, cb: fin.cb }];
  }
  const num = v => f(v);
  const texto = I => {
    if (!I) return '∅';
    if (I.a !== null && I.a === I.b) return `{${num(I.a)}}`;
    return `${I.a === null ? '(−∞' : (I.ca ? '[' : '(') + num(I.a)}, ${I.b === null ? '+∞)' : num(I.b) + (I.cb ? ']' : ')')}`;
  };
  const textoU = l => (l && l.length ? l.map(texto).join(' ∪ ') : '∅');
  // Gesto directo (docs/teoria.md §4b): la manija vive en las coordenadas de la recta; geometria(d).v convierte
  // píxeles en valor y el lector ajusta al paso y al rango del control.
  const RECTA = () => Kit.piezas.recta, TABLA = () => Kit.piezas['alg-tabla'];
  // Con un extremo de intervalo, la manija va media fila debajo: así se sigue viendo si el extremo es lleno o hueco.
  const enRecta = (datos, valor, fila, extremo) => { const g = RECTA().geometria(datos); return { x: g.x(valor), y: g.filaY(fila) + (extremo ? 17 : 0) }; };
  const deRecta = (datos, px) => RECTA().geometria(datos).v(px);
  const elem = (I, color, fila, rotulo, desde) => (I && I.a !== null && I.a === I.b
    ? { tipo: 'punto', x: I.a, color, fila, rotulo, desde }
    : { tipo: 'intervalo', a: I.a, b: I.b, ca: I.ca, cb: I.cb, color, fila, rotulo, desde });

  // ---------- Idea 1: un negativo voltea el orden ----------
  // Cambia: a, b y el factor c (se arrastran a, b y el punto c·b) · Permanece: la recta y el orden a < b · Progresa:
  // los puntos ca y cb · Se reserva: el factor negativo, que los cruza · Debe verse: por un negativo, el orden se refleja.
  const rectaOrden = (av, bv, cv) => {
    const ca = cv * av, cb = cv * bv;
    return {
      datos: {
        min: -10, max: 10, paso: 1, cada: 2, decimales: 0, variable: 'x', color: 'o', filas: 3,
        elementos: [
          { tipo: 'punto', x: av, color: 'o', rotulo: 'a', fila: 1 }, { tipo: 'punto', x: bv, color: 'i', rotulo: 'b', fila: 1 },
          { tipo: 'punto', x: ca, color: 'o', rotulo: 'ca', fila: 2 }, { tipo: 'punto', x: cb, color: 'i', rotulo: 'cb', fila: 2 },
        ],
        alt: `a = ${f(av)} y b = ${f(bv)}; multiplicados por ${f(cv)} quedan en ${f(ca)} y ${f(cb)}`,
      }, estado: {},
    };
  };
  const rel = (u, v) => (u < v ? '<' : u > v ? '>' : '=');
  const orden = {
    id: 'orden',
    titulo: 'Un negativo voltea el orden',
    temas: ['Axiomas de cuerpo y de orden', 'Desigualdades'],
    pieza: 'recta',
    // Lee (fase 2): comparar en la recta y los signos; no dice qué pasa al restar el mismo número (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Más frío, más a la izquierda', texto: 'Una madrugada de julio en Puno marca −8 °C y otra, −3 °C. La primera fue más fría. En la recta, el menor de dos números queda a la izquierda: −8 < −3.' },
        { titulo: 'Los signos', texto: '< se lee «menor que» y > se lee «mayor que». ≤ es «menor o igual». Una comparación con esos signos se llama desigualdad.' },
        { titulo: 'Qué mirar al jugar', texto: ['Abajo están ', a, ' y ', b, '; arriba, ', c, a, ' y ', c, b, '. Cambia el factor ', c, ' y mira si los puntos de arriba quedan en el mismo orden que los de abajo.'] },
      ],
    },
    juega: {
      consigna: 'Elige a < b y un factor c. Arriba quedan c·a y c·b. Mira si siguen en el mismo orden.',
      voz: 'Prueba un c positivo, uno negativo y el cero.',
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-o', min: -3, max: 1, paso: 1, inicio: -1, decimales: 0 },
        { id: 'b', etiqueta: 'b', color: 'c-i', min: 2, max: 3, paso: 1, inicio: 2, decimales: 0 },
        { id: 'c', etiqueta: 'c', color: 'c-h', min: -3, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: val => rectaOrden(val.a, val.b, val.c),
      lectura: val => [a, ' < ', b, ' → ', c, a, ` = ${f(val.c * val.a)} ${rel(val.c * val.a, val.c * val.b)} ${f(val.c * val.b)} = `, c, b],
      minimo: 3,
      // Arrastra a o b sobre la recta, o el punto c·b: moverlo cambia el factor c (c = posición / b, con b ≥ 2).
      arrastres: [
        { id: 'punto-a', etiqueta: 'punto a', color: 'c-o',
          donde: val => enRecta(rectaOrden(val.a, val.b, val.c).datos, val.a, 1),
          mover: (pt, val) => ({ a: deRecta(rectaOrden(val.a, val.b, val.c).datos, pt.x) }) },
        { id: 'punto-b', etiqueta: 'punto b', color: 'c-i',
          donde: val => enRecta(rectaOrden(val.a, val.b, val.c).datos, val.b, 1),
          mover: (pt, val) => ({ b: deRecta(rectaOrden(val.a, val.b, val.c).datos, pt.x) }) },
        { id: 'factor', etiqueta: 'punto c por b: cambia el factor c', color: 'c-h',
          donde: val => enRecta(rectaOrden(val.a, val.b, val.c).datos, val.c * val.b, 2),
          mover: (pt, val) => ({ c: deRecta(rectaOrden(val.a, val.b, val.c).datos, pt.x) / val.b }) },
      ],
    },
    predice: {
      pregunta: ['Si ', a, ' < ', b, ', ¿qué relación hay entre ', a, ' − 5 y ', b, ' − 5?'],
      opciones: [
        { id: 'c', texto: [a, ' − 5 < ', b, ' − 5'], correcta: true },
        { id: 'voltea', texto: [a, ' − 5 > ', b, ' − 5'], error: 'TAL-RESTA-VOLTEA', siFuera: 'El orden se invierte al multiplicar por un negativo. Restar 5 corre los dos puntos lo mismo.' },
        { id: 'depende', texto: 'Depende de los signos de a y b', error: 'TAL-DEPENDE', siFuera: 'Los signos importan al multiplicar. Al restar, los dos se corren 5 a la izquierda.' },
      ],
      dibujo: { datos: { min: -8, max: 4, paso: 1, cada: 2, decimales: 0, variable: 'x', color: 'o', filas: 2, elementos: [{ tipo: 'punto', x: -1, color: 'o', rotulo: 'a', fila: 1 }, { tipo: 'punto', x: 2, color: 'i', rotulo: 'b', fila: 1 }], alt: 'a = −1 y b = 2 en la recta' }, estado: {} },
      revelar: { datos: { min: -8, max: 4, paso: 1, cada: 2, decimales: 0, variable: 'x', color: 'o', filas: 2, elementos: [
        { tipo: 'punto', x: -1, color: 'o', rotulo: 'a', fila: 1 }, { tipo: 'punto', x: 2, color: 'i', rotulo: 'b', fila: 1 },
        { tipo: 'punto', x: -6, color: 'o', rotulo: 'a − 5', fila: 2 }, { tipo: 'punto', x: -3, color: 'i', rotulo: 'b − 5', fila: 2 },
      ], alt: 'a − 5 = −6 queda a la izquierda de b − 5 = −3, como antes' }, estado: {} },
      coincide: 'Coincide: restar 5 corre a y b igual; el de la izquierda sigue a la izquierda.',
    },
    mira: {
      datos: {
        min: -6, max: 6, paso: 1, cada: 2, decimales: 0, variable: 'x', color: 'o', filas: 3,
        elementos: [
          { tipo: 'punto', x: -1, color: 'o', rotulo: 'a', fila: 0 }, { tipo: 'punto', x: 2, color: 'i', rotulo: 'b', fila: 0 },
          { tipo: 'punto', x: 2, color: 'o', rotulo: 'a + 3', fila: 1, desde: 2 }, { tipo: 'punto', x: 5, color: 'i', rotulo: 'b + 3', fila: 1, desde: 2 },
          { tipo: 'punto', x: -2, color: 'o', rotulo: '2a', fila: 2, desde: 3 }, { tipo: 'punto', x: 4, color: 'i', rotulo: '2b', fila: 2, desde: 3 },
          { tipo: 'punto', x: 2, color: 'o', rotulo: '−2a', fila: 3, desde: 4 }, { tipo: 'punto', x: -4, color: 'i', rotulo: '−2b', fila: 3, desde: 4 },
        ],
        alt: 'a = −1 < b = 2; sumando 3 y multiplicando por 2 el orden se conserva; por −2 se invierte',
      },
      voz: 'Creo que el signo del factor decide. Comprobemos tres casos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Partimos de a = −1 y b = 2: a está a la izquierda.', ecuacion: ['−1 < 2'] },
        { estado: { corte: 2 }, texto: 'Sumar 3 corre los dos puntos lo mismo: el orden queda.', ecuacion: ['2 < 5'] },
        { estado: { corte: 3 }, texto: 'Multiplicar por 2 estira desde el 0: el orden queda.', ecuacion: ['−2 < 4'] },
        { estado: { corte: 4 }, texto: 'Multiplicar por −2 refleja en el 0: el orden se invierte.', ecuacion: ['2 > −4'] },
      ],
    },
    regla: {
      texto: 'Sumar o restar el mismo número conserva una desigualdad; multiplicar o dividir por un positivo también. Multiplicar o dividir por un negativo la invierte.',
      ecuacion: [{ llave: [c, ' < 0'], nota: 'negativo', color: 'c-h' }, '   ·   ', a, ' < ', b, ' ⇒ ', { llave: [c, a, ' > ', c, b], nota: 'se invierte', color: 'c-h' }],
      condicion: 'c distinto de 0: con c = 0 los dos lados quedan iguales. El 0 tampoco tiene inverso: no se divide entre 0.',
    },
    // Así se resuelve (fase 2): el tipo de «Ahora tú» (qué desigualdad sigue de x < y) con otras semillas: el mismo
    // factor k de la lista y el mismo término m; la comprobación usa un par de números de ejemplo.
    resuelve: {
      generar(s) {
        const r = azar(s + 900);
        const k = r.uno([-4, -3, -2, 2, 3, 5]);
        let m = r.ent(-5, 5); if (m === 0) m = 1;
        const xv = r.ent(-3, 1), yv = xv + r.ent(1, 3);
        const exp = v => [f(k), v, ` ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}`];
        const sig = k > 0 ? '<' : '>';
        const fp = v => (v < 0 ? `(${f(v)})` : f(v));
        const X = k * xv + m, Y = k * yv + m;
        const lo = Math.min(xv, yv, X, Y), hi = Math.max(xv, yv, X, Y), pas = hi - lo > 20 ? 5 : 1;
        const recta = conImagen => ({ datos: {
          min: Math.floor((lo - 2) / pas) * pas, max: Math.ceil((hi + 2) / pas) * pas, paso: pas, cada: 2, decimales: 0, variable: 'x', color: 'o', filas: 3,
          elementos: [{ tipo: 'punto', x: xv, color: 'o', rotulo: 'x', fila: 1 }, { tipo: 'punto', x: yv, color: 'i', rotulo: 'y', fila: 1 },
            ...(conImagen ? [{ tipo: 'punto', x: X, color: 'o', rotulo: `${f(k)}x ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}`, fila: 2 }, { tipo: 'punto', x: Y, color: 'i', rotulo: `${f(k)}y ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}`, fila: 3 }] : [])],
          alt: `Ejemplo x = ${f(xv)} < y = ${f(yv)}${conImagen ? `; ${f(k)}x ${m > 0 ? '+' : '−'} ${f(Math.abs(m))} = ${f(X)} y ${f(k)}y ${m > 0 ? '+' : '−'} ${f(Math.abs(m))} = ${f(Y)}` : ''}`,
        }, estado: {} });
        return {
          enunciado: ['Si ', x, ' < ', y, ', ¿qué signo va entre ', ...exp(x), ' y ', ...exp(y), ': < o >?'],
          dibujo: recta(false),
          pasos: [
            { tipo: 'pide', texto: ['Piden el signo que va entre ', ...exp(x), ' y ', ...exp(y), ', sabiendo solo que ', x, ' < ', y, '.'] },
            { tipo: 'datos', texto: ['A los dos lados de ', x, ' < ', y, ` se les hace lo mismo: multiplicar por ${f(k)} y después ${m > 0 ? 'sumar' : 'restar'} ${f(Math.abs(m))}.`] },
            { tipo: 'regla', texto: 'Sumar o restar lo mismo a los dos lados no cambia el sentido. Multiplicar por un positivo tampoco; por un negativo, lo voltea.' },
            { tipo: 'cuentas', texto: `Primero multiplico por ${f(k)}, que es ${k > 0 ? 'positivo: el signo se queda' : 'negativo: el signo se voltea'}. Después ${m > 0 ? 'sumo' : 'resto'} ${f(Math.abs(m))}: el signo no cambia.`,
              ecuacion: [x, ' < ', y, '   →   ', f(k), x, ` ${sig} `, f(k), y, '   →   ', ...exp(x), ` ${sig} `, ...exp(y)] },
            { tipo: 'sentido', texto: ['Pruebo con ', x, ` = ${f(xv)} e `, y, ` = ${f(yv)}: queda ${f(k)} · ${fp(xv)} ${m > 0 ? '+' : '−'} ${f(Math.abs(m))} = ${f(X)} y ${f(k)} · ${fp(yv)} ${m > 0 ? '+' : '−'} ${f(Math.abs(m))} = ${f(Y)}. Y ${f(X)} ${sig} ${f(Y)}.`], dibujo: recta(true) },
          ],
          respuesta: [...exp(x), ` ${sig} `, ...exp(y)],
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s);
        const ks = r.mezclar([-4, -3, -2, 2, 3, 5]).slice(0, 4), ms = [r.ent(-5, 5), r.ent(-5, 5), r.ent(-5, 5), r.ent(-5, 5)];
        const exp = (k, m, v) => [k === 1 ? '' : k === -1 ? '−' : f(k), v, m ? ` ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}` : ''];
        const cuerpo = (k, m, ok) => { const sig = (k > 0) === ok ? '<' : '>'; return [...exp(k, m, x), ` ${sig} `, ...exp(k, m, y)]; };
        const ops = ks.map((k, i) => (i === 0
          ? { id: 'c', texto: cuerpo(k, ms[i], true), correcta: true }
          : { id: `m${i}`, texto: cuerpo(k, ms[i], false), error: k < 0 ? 'AL20' : 'TAL-VOLTEA-POSITIVO', siFuera: k < 0 ? `Sería cierto con un factor positivo; ${f(k)} es negativo e invierte el orden.` : `Se invertiría con un factor negativo; ${f(k)} es positivo y conserva el orden.` }));
        const k0 = ks[0];
        return {
          pregunta: ['Si ', x, ' < ', y, ', ¿cuál de estas desigualdades es verdadera?'],
          opciones: ops,
          solucion: { texto: k0 > 0 ? `Por ${f(k0)}, positivo, el orden se conserva; sumar no lo cambia.` : `Por ${f(k0)}, negativo, el orden se invierte; sumar no lo cambia.`, ecuacion: ops[0].texto },
        };
      },
    },
  };

  // ---------- Idea 2: cada extremo se decide aparte ----------
  // Cambia: dónde empieza B (se arrastra) y la operación · Permanece: A = (−1, 3] · Progresa: el intervalo resultado
  // · Se reserva: el punto 3 que A incluye y B no · Debe verse: un extremo entra solo si entra donde se pide.
  const IA = { a: -1, b: 3, ca: false, cb: true };
  const rectaOp = (I, J, op, extra = []) => {
    const R = op === '∩' ? (inter(I, J) ? [inter(I, J)] : []) : union(I, J);
    return {
      min: -4, max: 7, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 3,
      elementos: [elem(I, 'o', 3, `A = ${texto(I)}`), elem(J, 'i', 2, `B = ${texto(J)}`), ...R.map((K, k) => elem(K, 'd', 1, k === 0 ? `A ${op} B` : '')), ...extra],
      alt: `A = ${texto(I)}, B = ${texto(J)}; A ${op} B = ${textoU(R)}`,
    };
  };
  const intervalos = {
    id: 'intervalos',
    titulo: 'Cada extremo se decide aparte',
    temas: ['Intervalos y sus operaciones'],
    pieza: 'recta',
    // Lee (fase 2): qué es un intervalo, la notación de sus extremos y los nombres ∪ y ∩; no resuelve (−1, 3] ∩ (3, 5).
    lee: {
      tarjetas: [
        { titulo: 'Tramos de números', texto: '«Para mayores de 15 años» o «temperaturas entre −5 °C y 18 °C», como en Juliaca, describen tramos de números. Un tramo sin saltos de la recta se llama intervalo.' },
        { titulo: 'Corchete o paréntesis', texto: ['[', a, ', ', b, ') va desde ', a, ', incluido, hasta ', b, ', sin incluir. El corchete mete al extremo y el paréntesis lo deja fuera. En la recta: punto lleno o punto hueco.'] },
        { titulo: 'Unir y cruzar', texto: [A, ' ∪ ', B, ', la unión, junta los números de los dos. ', A, ' ∩ ', B, ', la intersección, deja los que están en los dos. Al jugar, mira cada extremo del resultado verde: lleno o hueco.'] },
      ],
    },
    juega: {
      consigna: 'A = (−1, 3] queda fijo. Mueve el inicio de B = [m, 5) y elige la operación. Abajo, en verde, el resultado.',
      voz: 'Mira qué pasa con cada extremo, lleno o hueco.',
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-i', min: -3, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'op', etiqueta: 'Operación', opciones: [{ valor: '∩', texto: 'A ∩ B' }, { valor: '∪', texto: 'A ∪ B' }] },
      ],
      dibujo: val => ({ datos: rectaOp(IA, { a: val.m, b: 5, ca: true, cb: false }, val.op), estado: {} }),
      lectura: val => { const J = { a: val.m, b: 5, ca: true, cb: false }; return [A, ` ${val.op} `, B, ` = ${val.op === '∩' ? texto(inter(IA, J)) : textoU(union(IA, J))}`]; },
      minimo: 4,
      // Arrastra el extremo izquierdo de B, el corchete lleno en su fila.
      arrastres: [{ id: 'inicio-b', etiqueta: 'inicio m de B', color: 'c-i',
        donde: val => enRecta(rectaOp(IA, { a: val.m, b: 5, ca: true, cb: false }, val.op), val.m, 2, true),
        mover: (pt, val) => ({ m: deRecta(rectaOp(IA, { a: val.m, b: 5, ca: true, cb: false }, val.op), pt.x) }) }],
    },
    predice: {
      pregunta: [A, ' = (−1, 3] y ', B, ' = (3, 5). ¿Cuál es ', A, ' ∩ ', B, '?'],
      opciones: [
        { id: 'c', texto: '∅', correcta: true },
        { id: 'punto', texto: '{3}', error: 'NR4', siFuera: '{3} sería cierto si B incluyera al 3; su paréntesis lo deja fuera.' },
        { id: 'union', texto: '(−1, 5)', error: 'NR3', siFuera: '(−1, 5) es A ∪ B: lo que está en alguno. La intersección pide estar en los dos.' },
        { id: 'a', texto: '(−1, 3]', error: 'TAL-INTER-A', siFuera: 'Ese es todo A. Un número de A está en A ∩ B solo si también está en B.' },
      ],
      dibujo: { datos: rectaOp(IA, { a: 3, b: 5, ca: false, cb: false }, '∩'), estado: {} },
      revelar: { datos: rectaOp(IA, { a: 3, b: 5, ca: false, cb: false }, '∩', [{ tipo: 'punto', x: 3, color: 'h', abierto: true, rotulo: '3 ∉ B', fila: 0 }]), estado: {} },
      coincide: 'Coincide: el 3 está en A pero no en B, y no hay otro número en los dos.',
    },
    mira: {
      datos: (() => {
        const J = { a: 2, b: 5, ca: true, cb: false }, R = inter(IA, J), U = union(IA, J)[0];
        return {
          min: -4, max: 7, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 4,
          elementos: [elem(IA, 'o', 4, 'A = (−1, 3]'), elem(J, 'i', 3, 'B = [2, 5)', 1),
            { tipo: 'punto', x: 2, color: 'd', fila: 2, desde: 2 }, elem(R, 'd', 2, `A ∩ B = ${texto(R)}`, 3), elem(U, 'd', 1, `A ∪ B = ${texto(U)}`, 4)],
          alt: 'A = (−1, 3], B = [2, 5): la intersección es [2, 3] y la unión (−1, 5)',
        };
      })(),
      pasos: [
        { estado: { corte: 1 }, texto: 'A va de −1 (sin incluir) a 3 (incluido); B, de 2 a 5.', ecuacion: [A, ' = (−1, 3]', '   ·   ', B, ' = [2, 5)'] },
        { estado: { corte: 2 }, texto: 'La intersección empieza en el mayor inicio: 2, que está en los dos.', ecuacion: ['máx(−1, 2) = 2'] },
        { estado: { corte: 3 }, texto: 'Termina en el menor final: 3, que A incluye y B también.', ecuacion: [A, ' ∩ ', B, ` = ${texto(inter(IA, { a: 2, b: 5, ca: true, cb: false }))}`] },
        { estado: { corte: 4 }, texto: 'La unión va del menor inicio al mayor final, sin huecos.', ecuacion: [A, ' ∪ ', B, ` = ${textoU(union(IA, { a: 2, b: 5, ca: true, cb: false }))}`] },
      ],
    },
    regla: {
      texto: 'La intersección va del mayor inicio al menor final, y un extremo entra solo si entra en los dos. En la unión, un extremo entra si entra en alguno.',
      ecuacion: [{ llave: ['[', a], nota: 'entra', color: 'c-o' }, ', ', { llave: [b, ')'], nota: 'no entra', color: 'c-i' }, '   ·   ', a, ' ≤ ', x, ' < ', b],
      condicion: 'si el inicio queda después del final, o coinciden con un extremo abierto, la intersección es vacía.',
    },
    // Así se resuelve (fase 2): el problema de «Ahora tú» con otras semillas; inter() y union() hacen la cuenta.
    resuelve: {
      pieza: 'recta',
      generar(s) {
        const r = azar(s + 900);
        const intervalo = () => { const p = r.ent(-4, 3), q = p + r.ent(1, 4); return { a: p, b: q, ca: r() < 0.5, cb: r() < 0.5 }; };
        let I, J;
        do { I = intervalo(); J = intervalo(); } while (texto(I) === texto(J) || (s % 4 !== 1 && !inter(I, J)));
        const op = s % 3 === 1 ? '∪' : '∩';
        const lista = op === '∩' ? (inter(I, J) ? [inter(I, J)] : []) : union(I, J);
        const bien = textoU(lista);
        const borde = (v, c) => `${f(v)} ${c ? 'entra' : 'no entra'}`;
        const dice = (N, K) => [N, ` va de ${f(K.a)} a ${f(K.b)}: ${borde(K.a, K.ca)} y ${borde(K.b, K.cb)}.`];
        const esta = (v, K) => (v > K.a && v < K.b) || (v === K.a && K.ca) || (v === K.b && K.cb);
        const en = v => `${esta(v, I) ? 'está en A' : 'no está en A'} y ${esta(v, J) ? 'está en B' : 'no está en B'}`;
        let cuentas, sentido;
        if (op === '∩') {
          const ini = Math.max(I.a, J.a), fin = Math.min(I.b, J.b);
          cuentas = { texto: 'Busco el mayor de los inicios y el menor de los finales. Luego reviso si cada borde entra en los dos.',
            ecuacion: [`inicio: máx(${f(I.a)}, ${f(J.a)}) = ${f(ini)}   ·   final: mín(${f(I.b)}, ${f(J.b)}) = ${f(fin)}   →   `, A, ' ∩ ', B, ` = ${bien}`] };
          sentido = lista.length && ini === fin
            ? `Compruebo: el ${f(ini)} ${en(ini)}, y ningún otro número está en los dos. Por eso es un solo punto.`
            : lista.length
            ? `Compruebo: ${f((ini + fin) / 2)} ${en((ini + fin) / 2)}. El borde ${f(ini)} ${en(ini)}, así que ${lista[0].ca ? 'entra' : 'no entra'}.`
            : `Compruebo: el inicio ${f(ini)} ${ini > fin ? `queda después del final ${f(fin)}` : 'coincide con el final, pero no entra en los dos'}. No hay números comunes.`;
        } else {
          const separados = lista.length === 2;
          cuentas = { texto: separados ? 'Ordeno los tramos. No se tocan, así que la unión queda en dos trozos, cada uno con sus bordes.' : 'Ordeno los tramos. Se cruzan o se tocan, así que salen en un solo tramo, del menor inicio al mayor final.',
            ecuacion: [A, ' ∪ ', B, ` = ${bien}`] };
          const K = lista[0], g = Math.min(I.a, J.a);
          sentido = `Compruebo el borde ${f(g)}: ${en(g)}, así que ${esta(g, I) || esta(g, J) ? 'entra' : 'no entra'}.${separados ? ` Y entre ${f(K.b)} y ${f(lista[1].a)} no hay nada de A ni de B.` : ''}`;
        }
        return {
          enunciado: [A, ` = ${texto(I)} y `, B, ` = ${texto(J)}. ¿Cuál es `, A, ` ${op} `, B, '?'],
          dibujo: { datos: { min: -5, max: 8, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 3, elementos: [elem(I, 'o', 3, 'A'), elem(J, 'i', 2, 'B')], alt: `A = ${texto(I)} y B = ${texto(J)}` }, estado: {} },
          pasos: [
            { tipo: 'pide', texto: op === '∩' ? ['Piden ', A, ' ∩ ', B, ': los números que están en los dos intervalos a la vez.'] : ['Piden ', A, ' ∪ ', B, ': los números que están en al menos uno de los dos.'] },
            { tipo: 'datos', texto: [...dice(A, I), ' ', ...dice(B, J)] },
            { tipo: 'regla', texto: op === '∩'
              ? 'Para estar en los dos, un número debe quedar tras los dos inicios y antes de los dos finales. Un borde es lleno solo si lo es en los dos.'
              : 'Para la unión basta estar en uno. Un borde es lleno si es lleno en alguno; si los tramos no se tocan, quedan dos trozos.' },
            Object.assign({ tipo: 'cuentas', dibujo: { datos: rectaOp(I, J, op), estado: {} } }, cuentas),
            { tipo: 'sentido', texto: sentido },
          ],
          respuesta: [A, ` ${op} `, B, ` = ${bien}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'recta',
      generar(s) {
        const r = azar(s);
        const intervalo = () => { const p = r.ent(-4, 3), q = p + r.ent(1, 4); return { a: p, b: q, ca: r() < 0.5, cb: r() < 0.5 }; };
        let I, J;
        do { I = intervalo(); J = intervalo(); } while (texto(I) === texto(J) || (s % 4 !== 0 && !inter(I, J)));
        const op = s % 3 === 2 ? '∪' : '∩';
        const bien = op === '∩' ? textoU(inter(I, J) ? [inter(I, J)] : []) : textoU(union(I, J));
        const otra = op === '∩' ? textoU(union(I, J)) : textoU(inter(I, J) ? [inter(I, J)] : []);
        const flip = l => l.map(K => ({ ...K, ca: K.a !== null && !K.ca, cb: K.b !== null && !K.cb }));
        const lista = op === '∩' ? (inter(I, J) ? [inter(I, J)] : []) : union(I, J);
        const R = { a: Math.min(I.a, J.a), b: Math.max(I.b, J.b), ca: true, cb: true };
        return {
          pregunta: [A, ` = ${texto(I)} y `, B, ` = ${texto(J)}. ¿Cuál es `, A, ` ${op} `, B, '?'],
          dibujo: { datos: { min: -5, max: 8, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 3, elementos: [elem(I, 'o', 3, 'A'), elem(J, 'i', 2, 'B')], alt: `A = ${texto(I)} y B = ${texto(J)}` }, estado: {} },
          opciones: distintas([
            { id: 'c', texto: bien, correcta: true },
            { id: 'otra', texto: otra, error: 'NR3', siFuera: op === '∩' ? 'Eso sería A ∪ B: lo que está en alguno.' : 'Eso sería A ∩ B: lo que está en los dos.' },
            lista.length ? { id: 'extremos', texto: textoU(flip(lista)), error: 'NR4', siFuera: 'Esos extremos cambian de abierto a cerrado. Cada extremo entra según los intervalos dados.' }
              : { id: 'puente', texto: `[${f(Math.min(I.b, J.b))}, ${f(Math.max(I.a, J.a))}]`, error: 'TAL-HUECO', siFuera: 'Ese es el hueco entre los dos intervalos: no está en ninguno.' },
            { id: 'todo', texto: texto(R), error: 'TAL-EXTREMOS', siFuera: 'Ese tramo va del menor inicio al mayor final, con todo incluido. Revisa extremos y huecos.' },
          ]),
          solucion: {
            texto: op === '∩' ? 'Del mayor inicio al menor final; cada extremo, si está en los dos.' : 'Se junta todo; un extremo entra si está en alguno.',
            ecuacion: [A, ` ${op} `, B, ` = ${bien}`],
            dibujo: { datos: rectaOp(I, J, op), estado: {} },
          },
        };
      },
    },
  };

  // ---------- Idea 3: acotado no es tener máximo ----------
  // Cambia: el extremo b (se arrastra) y si entra · Permanece: el conjunto empieza en 0 · Progresa: los números cada vez más
  // cerca de 1 · Se reserva: el 1, que acota pero no pertenece · Debe verse: siempre hay otro entre x y 1.
  const rectaS = val => ({ min: -1, max: 7, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 3, elementos: [
    { tipo: 'intervalo', a: 0, b: val.b, ca: true, cb: val.cb === 'si', color: 'o', rotulo: 'S', fila: 1 },
    { tipo: 'intervalo', a: val.b, b: null, ca: true, cb: false, color: 'i', rotulo: 'cotas superiores', fila: 2 },
  ], alt: `S = [0, ${val.b}${val.cb === 'si' ? ']' : ')'}; sus cotas superiores son [${val.b}, +∞)` });
  const acotados = {
    id: 'acotados',
    titulo: 'Acotado no es tener máximo',
    temas: ['Conjuntos acotados y densidad'],
    pieza: 'recta',
    // Lee (fase 2): qué es una cota superior y un conjunto acotado; no dice si (0, 1) tiene mayor elemento.
    lee: {
      tarjetas: [
        { titulo: 'Topes de la vida diaria', texto: 'El ascensor de un edificio de Juliaca dice «carga: hasta 600 kg». Ese número es un tope: ninguna carga permitida lo pasa. En matemática, un tope así se llama cota superior.' },
        { titulo: 'Muchas cotas', texto: 'Si ningún elemento de S pasa de 4, tampoco pasa de 5 ni de 100: todos esos números son cotas superiores. Un conjunto con cotas arriba y abajo es acotado.' },
        { titulo: 'Qué mirar al jugar', texto: ['El tramo naranja es S y el turquesa, sus cotas superiores. Mueve ', { v: 'c-o', t: 'b' }, ', cambia si entra o no, y mira dónde empieza el tramo turquesa.'] },
      ],
    },
    juega: {
      consigna: 'S va de 0 a b. Elige b y si b entra. En turquesa, las cotas superiores: números que ningún elemento de S supera.',
      voz: 'Fíjate dónde empiezan las cotas superiores.',
      controles: [
        { id: 'b', etiqueta: 'b', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'cb', etiqueta: 'b en S', opciones: [{ valor: 'no', texto: 'no entra' }, { valor: 'si', texto: 'entra' }] },
      ],
      dibujo: val => ({ datos: rectaS(val), estado: {} }),
      lectura: val => [`S = [0, ${val.b}${val.cb === 'si' ? ']' : ')'} · cotas superiores: [${val.b}, +∞)`],
      minimo: 3,
      // Arrastra el extremo derecho de S: las cotas superiores lo siguen.
      arrastres: [{ id: 'extremo-b', etiqueta: 'extremo b de S', color: 'c-o',
        donde: val => enRecta(rectaS(val), val.b, 1, true), mover: (pt, val) => ({ b: deRecta(rectaS(val), pt.x) }) }],
    },
    predice: {
      pregunta: '¿Cuál es el mayor elemento del intervalo (0, 1)?',
      opciones: [
        { id: 'c', texto: 'No tiene mayor elemento', correcta: true },
        { id: 'uno', texto: '1', error: 'NR11', siFuera: '1 sería el mayor si el intervalo fuera (0, 1]; aquí el 1 no está.' },
        { id: 'nueves', texto: '0,999…', error: 'NR10', siFuera: '0,999… es otra forma de escribir 1, que no está en el intervalo.' },
        { id: 'casi', texto: '0,99', error: 'NR9', siFuera: `Entre 0,99 y 1 está ${f((0.99 + 1) / 2, 3)}, que también está en el intervalo.` },
      ],
      dibujo: { datos: { min: 0.8, max: 1.05, paso: 0.05, decimales: 2, variable: 'x', color: 'o', filas: 2, elementos: [{ tipo: 'intervalo', a: null, b: 1, cb: false, color: 'o', rotulo: '(0, 1) visto de cerca', fila: 1 }], alt: 'El final del intervalo (0, 1), visto de cerca' }, estado: {} },
      revelar: { datos: { min: 0.8, max: 1.05, paso: 0.05, decimales: 2, variable: 'x', color: 'o', filas: 2, elementos: [
        { tipo: 'intervalo', a: null, b: 1, cb: false, color: 'o', rotulo: '(0, 1)', fila: 2 },
        { tipo: 'punto', x: 0.99, color: 'h', rotulo: '0,99', fila: 1 }, { tipo: 'punto', x: 0.995, color: 'd', fila: 0 },
      ], alt: 'Entre 0,99 y 1 hay otro número del intervalo: 0,995' }, estado: {} },
      coincide: 'Coincide: para cualquier x menor que 1, hay otro número del intervalo más grande.',
    },
    mira: (() => {
      const xs = [0.8]; for (let k = 0; k < 3; k++) xs.push((xs[xs.length - 1] + 1) / 2);
      return {
        datos: { min: 0.7, max: 1.05, paso: 0.05, decimales: 2, variable: 'x', color: 'o', filas: 3, elementos: [
          { tipo: 'intervalo', a: null, b: 1, cb: false, color: 'o', rotulo: 'S = (0, 1)', fila: 3 },
          ...xs.map((v, k) => ({ tipo: 'punto', x: v, color: 'd', fila: 2 - (k % 2), rotulo: f(v, 4), desde: k + 1 })),
          { tipo: 'intervalo', a: 1, b: null, ca: true, cb: false, color: 'i', rotulo: 'cotas', fila: 0, desde: 4 },
        ], alt: 'Los puntos 0,8; 0,9; 0,95 y 0,975 se acercan a 1 sin llegar; las cotas superiores empiezan en 1' },
        pasos: [
          { estado: { corte: 1 }, texto: `Tomamos x = ${f(xs[0])}, que está en S.`, ecuacion: [x, ` = ${f(xs[0])}`] },
          { estado: { corte: 2 }, texto: 'El punto medio entre x y 1 también está en S, y es mayor.', ecuacion: [{ frac: [[x, ' + 1'], '2'] }, ` = ${f(xs[1])}`] },
          { estado: { corte: 3 }, texto: 'Se repite sin fin: siempre aparece otro más cerca de 1.', ecuacion: [`${f(xs[2])}`, '   ·   ', `${f(xs[3], 4)}`] },
          { estado: { corte: 4 }, texto: 'El 1 acota a S sin estar en S: supremo, no máximo.', ecuacion: ['sup S = 1', '   ·   ', 'máx S no existe'] },
        ],
      };
    })(),
    regla: {
      texto: 'Un conjunto acotado puede no tener máximo. En (0, 1), para cada x hay otro mayor, (x + 1)/2. La menor cota superior, el supremo, es 1.',
      ecuacion: [x, ' < ', { llave: [{ frac: [[x, ' + 1'], '2'] }], nota: 'otro mayor', color: 'c-d' }, ' < ', { llave: ['1'], nota: 'el supremo', color: 'c-i' }],
      condicion: 'el máximo tiene que pertenecer al conjunto; el supremo no. Entre dos reales distintos siempre hay otro: es la densidad.',
    },
    // Así se resuelve (fase 2): los tres tipos de «Ahora tú» (máximo, supremo, un número entre dos) con otras semillas.
    resuelve: {
      pieza: 'recta',
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const p = r.ent(-3, 2), q = p + r.ent(2, 5), ca = r() < 0.5, cb = s % 2 === 0;
        const S = `${ca ? '[' : '('}${f(p)}, ${f(q)}${cb ? ']' : ')'}`;
        const recta = (extra = [], cotas = false) => ({ datos: { min: p - 1, max: q + 2, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 2, elementos: [
          { tipo: 'intervalo', a: p, b: q, ca, cb, color: 'o', rotulo: 'S', fila: 1 },
          ...(cotas ? [{ tipo: 'intervalo', a: q, b: null, ca: true, cb: false, color: 'i', rotulo: 'cotas superiores', fila: 2 }] : []), ...extra,
        ], alt: `El intervalo S = ${S} en la recta${cotas ? `; sus cotas superiores van desde ${f(q)}` : ''}` }, estado: {} });
        const datos = `S va de ${f(p)} a ${f(q)}. El ${f(q)} ${cb ? 'tiene corchete: entra en S' : 'tiene paréntesis: no entra en S'}.`;
        if (tipo === 0) {
          const x0 = q - 0.5, med = (x0 + q) / 2;
          return {
            enunciado: `¿Cuál es el mayor elemento de S = ${S}?`,
            dibujo: recta(),
            pasos: [
              { tipo: 'pide', texto: 'Piden el mayor elemento de S: un número que esté en S y que ningún otro de S supere.' },
              { tipo: 'datos', texto: datos },
              { tipo: 'regla', texto: 'El mayor elemento tiene que estar dentro del conjunto. Si el borde de arriba no entra, siempre hay otro número de S más cerca de él.' },
              cb ? { tipo: 'cuentas', texto: `El ${f(q)} está en S, y todo número de S es menor o igual que ${f(q)}.`, ecuacion: [`máx S = ${f(q)}`],
                dibujo: recta([{ tipo: 'punto', x: q, color: 'd', rotulo: 'máx', fila: 2 }]) }
                : { tipo: 'cuentas', texto: [`Pruebo un candidato, `, x, ` = ${f(x0)}. El punto medio entre `, x, ` y ${f(q)} está en S y es mayor.`],
                  ecuacion: [{ frac: [`${f(x0)} + ${f(q)}`, '2'] }, ` = ${f(med)} > ${f(x0)}`],
                  dibujo: recta([{ tipo: 'punto', x: x0, color: 'h', rotulo: f(x0), fila: 2 }, { tipo: 'punto', x: med, color: 'd', fila: 2 }]) },
              { tipo: 'sentido', texto: cb ? `Comprueba: un número mayor que ${f(q)}, como ${f(q + 0.1)}, ya está fuera de S. Nada de S supera a ${f(q)}.`
                : `Comprueba: con cualquier candidato pasa lo mismo, y el ${f(q)} no sirve porque no está en S. No hay mayor elemento.` },
            ],
            respuesta: cb ? `El mayor elemento es ${f(q)}.` : 'S no tiene mayor elemento.',
          };
        }
        if (tipo === 1) {
          return {
            enunciado: `¿Cuál es el supremo de S = ${S}, es decir, la menor de sus cotas superiores?`,
            dibujo: recta(),
            pasos: [
              { tipo: 'pide', texto: 'Piden el supremo de S: la menor de sus cotas superiores, los números que ningún elemento de S supera.' },
              { tipo: 'datos', texto: datos },
              { tipo: 'regla', texto: 'Una cota superior deja a todo S por debajo o a su altura. El supremo es la menor de ellas, y no necesita estar en S.' },
              { tipo: 'cuentas', texto: `Ningún número de S pasa de ${f(q)}: las cotas superiores van desde ${f(q)} en adelante. La menor es ${f(q)}.`,
                ecuacion: [`cotas: [${f(q)}, +∞)   →   sup S = ${f(q)}`], dibujo: recta([], true) },
              { tipo: 'sentido', texto: `Comprueba: ${f(q - 0.5)} no es cota, porque ${f(q - 0.25)} está en S y lo supera. Ninguna cota es menor que ${f(q)}.` },
            ],
            respuesta: `sup S = ${f(q)}`,
          };
        }
        const u = r.ent(10, 98) / 100, v = Math.round((u + 0.01) * 100) / 100, m = Math.round((u + v) / 2 * 1000) / 1000;
        const zoom = extra => ({ datos: { min: Math.round((u - 0.005) * 1000) / 1000, max: Math.round((v + 0.005) * 1000) / 1000, paso: 0.005, decimales: 3, variable: 'x', color: 'o', filas: 2, elementos: [
          { tipo: 'punto', x: u, color: 'o', rotulo: f(u), fila: 1 }, { tipo: 'punto', x: v, color: 'i', rotulo: f(v), fila: 1 }, ...extra,
        ], alt: `Los números ${f(u)} y ${f(v)}, vistos de cerca${extra.length ? `; entre ellos, ${f(m, 3)}` : ''}` }, estado: {} });
        return {
          enunciado: `Halla un número que esté estrictamente entre ${f(u)} y ${f(v)}.`,
          dibujo: zoom([]),
          pasos: [
            { tipo: 'pide', texto: `Piden un número mayor que ${f(u)} y menor que ${f(v)}, sin ser ninguno de los dos.` },
            { tipo: 'datos', texto: 'Los dos números se diferencian en solo 0,01. Parece que no cabe nada entre ellos.' },
            { tipo: 'regla', texto: 'Entre dos reales distintos siempre hay otro. El punto medio sirve: queda a la misma distancia de los dos.' },
            { tipo: 'cuentas', texto: 'Sumo los dos números y divido entre 2.', ecuacion: [{ frac: [`${f(u)} + ${f(v)}`, '2'] }, ` = ${f(m, 3)}`],
              dibujo: zoom([{ tipo: 'punto', x: m, color: 'd', rotulo: f(m, 3), fila: 2 }]) },
            { tipo: 'sentido', texto: `Comprueba: ${f(u)} < ${f(m, 3)} < ${f(v)}. Y entre ${f(u)} y ${f(m, 3)} hay otro punto medio: la búsqueda no termina.` },
          ],
          respuesta: `${f(m, 3)}, por ejemplo`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), tipo = s % 3;
        const p = r.ent(-3, 2), q = p + r.ent(2, 5), ca = r() < 0.5, cb = s % 2 === 0;
        const S = `${ca ? '[' : '('}${f(p)}, ${f(q)}${cb ? ']' : ')'}`;
        if (tipo === 0) {
          return {
            pregunta: `¿Cuál es el mayor elemento de S = ${S}?`,
            opciones: distintas([
              { id: 'c', texto: cb ? f(q) : 'No tiene mayor elemento', correcta: true },
              cb ? { id: 'no', texto: 'No tiene mayor elemento', error: 'TAL-CERRADO', siFuera: `El corchete incluye a ${f(q)}: está en S y nada de S lo supera.` }
                : { id: 'q', texto: f(q), error: 'NR11', siFuera: `${f(q)} sería el mayor si el corchete fuera cerrado; aquí ${f(q)} no está en S.` },
              { id: 'casi', texto: f(q - 0.01), error: 'NR9', siFuera: `Entre ${f(q - 0.01)} y ${f(q)} hay otros números de S.` },
              { id: 'p', texto: f(p), error: 'TAL-EXTREMO-IZQ', siFuera: `${f(p)} es el extremo izquierdo, el menor; se pide el mayor.` },
            ]),
            solucion: { texto: cb ? `${f(q)} está en S y ningún elemento lo supera.` : `Para cada x de S, (x + ${f(q)})/2 está en S y es mayor.`, ecuacion: [cb ? `máx S = ${f(q)}` : `sup S = ${f(q)}, sin máximo`] },
          };
        }
        if (tipo === 1) {
          return {
            pregunta: `¿Cuál es el supremo de S = ${S}, es decir, la menor de sus cotas superiores?`,
            opciones: distintas([
              { id: 'c', texto: f(q), correcta: true },
              { id: 'no', texto: 'No tiene supremo', error: 'NR12', siFuera: `Aunque ${cb ? 'tenga' : 'no tenga'} máximo, las cotas superiores empiezan en ${f(q)}: ese es el supremo.` },
              { id: 'mas', texto: f(q + 1), error: 'TAL-COTA', siFuera: `${f(q + 1)} es una cota superior, pero ${f(q)} también lo es y es menor.` },
              { id: 'p', texto: f(p), error: 'TAL-EXTREMO-IZQ', siFuera: `${f(p)} es la mayor cota inferior, el ínfimo.` },
            ]),
            solucion: { texto: `Las cotas superiores son los números desde ${f(q)}: la menor es ${f(q)}.`, ecuacion: [`sup S = ${f(q)}`] },
          };
        }
        const u = r.ent(10, 98) / 100, v = Math.round((u + 0.01) * 100) / 100, m = Math.round((u + v) / 2 * 1000) / 1000;
        return {
          pregunta: `¿Cuál de estos números está estrictamente entre ${f(u)} y ${f(v)}?`,
          opciones: distintas([
            { id: 'c', texto: f(m, 3), correcta: true },
            { id: 'nada', texto: 'Ninguno: son seguidos', error: 'NR9', siFuera: `Dos reales distintos no son seguidos: su punto medio, ${f(m, 3)}, está entre ellos.` },
            { id: 'v', texto: f(v), error: 'TAL-ESTRICTO', siFuera: `${f(v)} es uno de los extremos; «estrictamente entre» lo deja fuera.` },
            { id: 'mas', texto: f(u + 0.1), error: 'TAL-DECIMAL', siFuera: `${f(u + 0.1)} es mayor que ${f(v)}: queda fuera.` },
          ]),
          solucion: { texto: 'El punto medio de dos reales distintos queda entre ellos.', ecuacion: [{ frac: [`${f(u)} + ${f(v)}`, '2'] }, ` = ${f(m, 3)}`] },
        };
      },
    },
  };

  // ---------- Idea 4: una tabla no se supone, se comprueba ----------
  // Cambia: la regla y la casilla elegida (se arrastra por la tabla) · Permanece: la muestra de 0 a 3 · Progresa: las propiedades que
  // se comprueban · Se reserva: el inverso de 3, que cae fuera de la muestra · Debe verse: la fila del neutro repite el encabezado.
  // Auditoría conceptual (1 dic, docs/investigacion/encargo-4/A-algebra.md, ficha A-ALG-008): las reglas no se quedan en {0, 1, 2, 3} (0 ★ 0 = −1 con a + b − 1), así que la
  // operación se define en los reales y la tabla de 0 a 3 es una muestra. En los reales, el inverso de 3 es −1.
  const C4 = [0, 1, 2, 3];
  const REGLAS = { 'a − 2b': (p, q) => p - 2 * q, 'a + b − 1': (p, q) => p + q - 1, 'el mayor': (p, q) => Math.max(p, q) };
  const tablaOp = (regla, extra = {}) => Object.assign({
    columnas: ['', ...C4.map(String)], colorCol: [null, 'i', 'i', 'i', 'i'],
    filas: C4.map(p => [{ t: String(p), color: 'o', fuerte: true }, ...C4.map(q => String(f(REGLAS[regla](p, q))))]),
    alt: `Muestra de la tabla de a ★ b = ${regla}, con a y b reales, de 0 a 3: filas a, columnas b`,
  }, extra);
  const tablaCasilla = val => tablaOp(val.regla, { resaltes: [{ f: val.a, c: val.b + 1, color: 'd' }, { f: val.b, c: val.a + 1, color: 'h' }] });
  const operaciones = {
    id: 'tabla-operacion',
    titulo: 'Una tabla se comprueba',
    temas: ['Operaciones binarias y tablas', 'Axiomas de cuerpo y de orden'],
    pieza: 'alg-tabla',
    // Lee (fase 2): operaciones inventadas, cómo leer la tabla, neutro e inverso; no dice cuál es el neutro de a + b − 1.
    lee: {
      tarjetas: [
        { titulo: 'Operaciones inventadas', texto: ['En el examen aparecen operaciones con símbolos nuevos, como ', a, ' ★ ', b, ' = 2', a, ' + ', b, '. No son la suma ni la resta: son reglas nuevas y se usan tal como están escritas.'] },
        { titulo: 'Leer la tabla', texto: ['En la tabla, ', a, ' ★ ', b, ' está en la fila de ', a, ' y en la columna de ', b, '. Así, 3 ★ 1 está en la fila del 3 y en la columna del 1.'] },
        { titulo: 'Neutro e inverso', texto: ['Un elemento neutro e deja igual a cualquier elemento: ', a, ' ★ e = ', a, '. El inverso de ', a, ' es el elemento que, operado con ', a, ', da el neutro.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Arrastra la casilla verde; la roja marca el caso con ', a, ' y ', b, ' cambiados. Busca una regla en la que las dos casillas muestren números distintos.'] },
      ],
    },
    juega: {
      consigna: 'Elige una regla para a ★ b y una casilla: fila a, columna b. Compara a ★ b con b ★ a.',
      voz: 'Busca una regla en la que el orden importe.',
      controles: [
        { id: 'regla', etiqueta: 'a ★ b =', opciones: Object.keys(REGLAS).map(t => ({ valor: t, texto: t === 'el mayor' ? 'el mayor de a y b' : t })) },
        { id: 'a', etiqueta: 'a', color: 'c-o', min: 0, max: 3, paso: 1, inicio: 3, decimales: 0 },
        { id: 'b', etiqueta: 'b', color: 'c-i', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: val => ({ datos: tablaCasilla(val), estado: {} }),
      lectura: val => [a, ' ★ ', b, ` = ${f(REGLAS[val.regla](val.a, val.b))} · `, b, ' ★ ', a, ` = ${f(REGLAS[val.regla](val.b, val.a))}`],
      minimo: 4,
      // Arrastra la casilla verde por la tabla: la fila es a y la columna es b. La roja, b ★ a, la sigue en espejo.
      // La manija va en el borde derecho de la casilla, para no tapar su número.
      arrastres: [{ id: 'casilla', etiqueta: 'casilla a ★ b: fila a, columna b', color: 'c-d',
        donde: val => { const g = TABLA().geometria(tablaCasilla(val)); return { x: g.xs[val.b + 2] - 1, y: g.cy(val.a) }; },
        mover: (pt, val) => {
          const g = TABLA().geometria(tablaCasilla(val)), alto = g.cy(1) - g.cy(0), borde = k => g.xs[k + 1] - 1;
          let col = 1; for (let k = 1; k <= 4; k++) if (Math.abs(pt.x - borde(k)) < Math.abs(pt.x - borde(col))) col = k;
          return { a: (pt.y - g.cy(0)) / alto, b: col - 1 };
        } }],
    },
    predice: {
      pregunta: ['Con ', a, ' ★ ', b, ' = ', a, ' + ', b, ' − 1, ¿qué elemento e cumple ', a, ' ★ e = ', a, ' para todo ', a, '?'],
      opciones: [
        { id: 'c', texto: '1', correcta: true },
        { id: 'cero', texto: '0', error: 'NR14', siFuera: `0 es el neutro de la suma; aquí 2 ★ 0 = ${f(REGLAS['a + b − 1'](2, 0))}, no 2.` },
        { id: 'menos', texto: '−1', error: 'TAL-NEUTRO', siFuera: `Con −1: 2 ★ (−1) = ${f(REGLAS['a + b − 1'](2, -1))}, no 2.` },
        { id: 'no', texto: 'No hay ninguno', error: 'NR23', siFuera: 'Sí hay: con e = 1 queda a + 1 − 1 = a.' },
      ],
      dibujo: { datos: tablaOp('a + b − 1'), estado: {} },
      revelar: { datos: tablaOp('a + b − 1', { resaltes: [{ f: 0, c: 2, alto: 4, color: 'd' }] }), estado: {} },
      coincide: 'Coincide: la columna del 1 repite los valores de a.',
    },
    mira: {
      datos: tablaOp('a + b − 1', { resaltes: [{ f: 1, c: 1, ancho: 4, color: 'd', desde: 1 }, { f: 0, c: 2, color: 'i', desde: 2 }, { f: 1, c: 1, color: 'i', desde: 2 }, { f: 2, c: 1, color: 'd', desde: 3 }, { f: 3, c: 1, color: 'h', desde: 4 }] }),
      voz: 'Creo que hay neutro. Comprobemos fila por fila.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La fila del 1 repite los encabezados: 1 es el neutro.', ecuacion: ['1 ★ ', b, ' = 1 + ', b, ' − 1 = ', b] },
        { estado: { corte: 2 }, texto: '0 ★ 1 y 1 ★ 0 dan lo mismo: la tabla es simétrica.', ecuacion: [a, ' ★ ', b, ' = ', b, ' ★ ', a] },
        { estado: { corte: 3 }, texto: 'El inverso de 2 es 0: 2 ★ 0 da el neutro.', ecuacion: [`2 ★ 0 = ${f(REGLAS['a + b − 1'](2, 0))}`] },
        { estado: { corte: 4 }, texto: 'El inverso de 3 es −1, porque 3 ★ (−1) da el neutro. No aparece en la tabla, que muestra solo de 0 a 3.', ecuacion: [`3 ★ (−1) = ${f(REGLAS['a + b − 1'](3, -1))}`] },
      ],
    },
    regla: {
      texto: 'Las propiedades de una operación binaria se comprueban. Es conmutativa si la tabla es simétrica respecto de la diagonal; e es neutro si deja igual a cada elemento.',
      ecuacion: [a, ' ★ ', { llave: ['e'], nota: 'el neutro', color: 'c-d' }, ' = e ★ ', a, ' = ', a],
      condicion: 'no se supone nada porque la regla se parezca a la suma. Aquí la operación vale para todos los reales, y la tabla de 0 a 3 es solo una muestra. En los reales, el 0 no tiene inverso multiplicativo.',
    },
    // Así se resuelve (fase 2): los tres tipos de «Ahora tú» (evaluar, dos operaciones seguidas, el neutro) con otras
    // semillas y la misma regla p·a + q·b + k. La tabla anota cada operación hecha.
    resuelve: {
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const p = r.uno([1, 2, 3]), q = r.uno([-1, 1, 2, 3].filter(v => v !== p)), k = r.ent(-3, 3);
        const op = (u, v) => p * u + q * v + k;
        const fp = v => (v < 0 ? `(${f(v)})` : f(v));
        const kTxt = k ? ` ${k > 0 ? '+' : '−'} ${f(Math.abs(k))}` : '';
        const regla = [p === 1 ? '' : f(p), a, q < 0 ? ' − ' : ' + ', Math.abs(q) === 1 ? '' : f(Math.abs(q)), b, kTxt];
        // La cuenta escrita: 2 · (−1) + 3 · 4 − 2 = 8.
        const cuenta = (u, v) => `${p === 1 ? fp(u) : `${f(p)} · ${fp(u)}`}${q < 0 ? ' − ' : ' + '}${Math.abs(q) === 1 ? fp(v) : `${f(Math.abs(q))} · ${fp(v)}`}${kTxt} = ${f(op(u, v))}`;
        const tabla = (filas, ver) => ({ datos: { columnas: ['a', 'b', 'a ★ b'], colorCol: ['o', 'i', 'd'],
          filas: filas.map(([u, v, w]) => [typeof u === 'number' ? f(u) : u, f(v), ver ? { t: f(w), color: 'd', fuerte: true } : '?']), alt: `Operaciones hechas: ${filas.map(([u, v]) => `${typeof u === 'number' ? f(u) : u} ★ ${f(v)}`).join(', ')}` }, estado: {} });
        if (tipo === 0) {
          const u = r.ent(1, 5), v = r.ent(-2, 4), fil = [[v, u, op(v, u)]];
          return {
            enunciado: ['Si ', a, ' ★ ', b, ' = ', ...regla, `, ¿cuánto vale ${fp(v)} ★ ${fp(u)}?`],
            dibujo: tabla(fil, false),
            pasos: [
              { tipo: 'pide', texto: `Piden ${fp(v)} ★ ${fp(u)}: el primer número va en el lugar de a y el segundo, en el de b.` },
              { tipo: 'datos', texto: ['Aquí ', a, ` = ${f(v)} y `, b, ` = ${f(u)}. La regla es `, ...regla, '.'] },
              { tipo: 'regla', texto: 'Una operación inventada se usa tal como está escrita: cada letra se cambia por su número, en su lugar. No se trata como una suma.' },
              { tipo: 'cuentas', texto: ['Reemplazo ', a, ' y ', b, ' en la regla y opero.'], ecuacion: [cuenta(v, u)], dibujo: tabla(fil, true) },
              { tipo: 'sentido', texto: op(u, v) !== op(v, u) ? `Comprueba el orden: ${fp(u)} ★ ${fp(v)} da ${f(op(u, v))}, otro número. Por eso no se pueden cambiar de lugar.`
                : `Comprueba: aquí ${fp(u)} ★ ${fp(v)} también da ${f(op(u, v))}, pero igual se respeta el orden de la regla.` },
            ],
            respuesta: `${fp(v)} ★ ${fp(u)} = ${f(op(v, u))}`,
          };
        }
        if (tipo === 1) {
          const u = r.ent(0, 3), v = r.ent(0, 3), w = r.ent(0, 2), m = op(u, v), izq = op(m, w), der = op(u, op(v, w));
          const fil = [[u, v, m], [m, w, izq]];
          return {
            enunciado: ['Si ', a, ' ★ ', b, ' = ', ...regla, `, ¿cuánto vale (${f(u)} ★ ${f(v)}) ★ ${f(w)}?`],
            dibujo: tabla([fil[0], ['?', w, izq]], false),
            pasos: [
              { tipo: 'pide', texto: `Piden (${f(u)} ★ ${f(v)}) ★ ${f(w)}: dos operaciones seguidas, empezando por el paréntesis.` },
              { tipo: 'datos', texto: ['La regla es ', ...regla, `. Los números son ${f(u)}, ${f(v)} y ${f(w)}, en ese orden.`] },
              { tipo: 'regla', texto: ['Primero se opera lo que está entre paréntesis; su resultado pasa a ser el nuevo ', a, '. Cada vez se reemplaza en la regla.'] },
              { tipo: 'cuentas', texto: `Primero ${f(u)} ★ ${f(v)}; después, ese resultado ★ ${f(w)}.`, ecuacion: [cuenta(u, v), '   →   ', cuenta(m, w)], dibujo: tabla(fil, true) },
              { tipo: 'sentido', texto: izq !== der ? `Comprueba: ${f(u)} ★ (${f(v)} ★ ${f(w)}) da ${f(der)}, otro número. El lugar del paréntesis cambia el resultado.`
                : `Comprueba: aquí ${f(u)} ★ (${f(v)} ★ ${f(w)}) también da ${f(der)}, pero no siempre pasa: se respeta el paréntesis.` },
            ],
            respuesta: `(${f(u)} ★ ${f(v)}) ★ ${f(w)} = ${f(izq)}`,
          };
        }
        const e = -k || 0, reg2 = [a, ' + ', b, kTxt], op2 = (u, v) => u + v + k;
        const fil = [0, 1, 2].map(u => [u, e, op2(u, e)]);
        return {
          enunciado: ['Si ', a, ' ★ ', b, ' = ', ...reg2, ', ¿qué elemento e cumple ', a, ' ★ e = ', a, ' para todo ', a, '?'],
          dibujo: { datos: { columnas: ['a', 'e', 'a ★ e'], colorCol: ['o', 'd', 'o'], filas: fil.map(([u]) => [f(u), '?', '?']), alt: 'Se busca e con a ★ e = a' }, estado: {} },
          pasos: [
            { tipo: 'pide', texto: ['Piden el elemento neutro e: el que, operado con cualquier ', a, ', lo deja igual.'] },
            { tipo: 'datos', texto: ['La regla es ', ...reg2, '. Busco e con ', a, ' ★ e = ', a, ', sea cual sea ', a, '.'] },
            { tipo: 'regla', texto: ['Escribo ', a, ' ★ e con la regla, lo igualo con ', a, ' y despejo e. Si el valor no depende de ', a, ', ese es el neutro.'] },
            { tipo: 'cuentas', texto: [a, ' ★ e queda ', a, ' + e', kTxt, '. Lo igualo con ', a, ' y despejo.'], ecuacion: [a, ` + e${kTxt} = `, a, `   →   e = ${f(e)}`],
              dibujo: { datos: { columnas: ['a', 'e', 'a ★ e'], colorCol: ['o', 'd', 'o'], filas: fil.map(([u, ee, w]) => [f(u), f(ee), { t: f(w), color: 'o', fuerte: true }]), alt: `Con e = ${f(e)}: 0 ★ e = 0, 1 ★ e = 1 y 2 ★ e = 2` }, estado: {} } },
            { tipo: 'sentido', texto: `Compruebo con a = 2: 2 ★ ${fp(e)} = 2 + ${fp(e)}${kTxt} = ${f(op2(2, e))}. Queda igual, y la regla da lo mismo al revés.` },
          ],
          respuesta: `e = ${f(e)}`,
        };
      },
    },
    ahoraTu: {
      generar(s) {
        const r = azar(s), tipo = s % 3;
        const p = r.uno([1, 2, 3]), q = r.uno([-1, 1, 2, 3].filter(v => v !== p)), k = r.ent(-3, 3);
        const op = (u, v) => p * u + q * v + k;
        const fp = v => (v < 0 ? `(${f(v)})` : f(v));
        const regla = [p === 1 ? '' : f(p), a, q < 0 ? ' − ' : ' + ', Math.abs(q) === 1 ? '' : f(Math.abs(q)), b, k ? ` ${k > 0 ? '+' : '−'} ${f(Math.abs(k))}` : ''];
        if (tipo === 0) {
          const u = r.ent(1, 5), v = r.ent(-2, 4);
          return {
            pregunta: ['Si ', a, ' ★ ', b, ' = ', ...regla, `, ¿cuánto vale ${fp(v)} ★ ${fp(u)}?`],
            opciones: distintas([
              { id: 'c', texto: f(op(v, u)), correcta: true },
              { id: 'orden', texto: f(op(u, v)), error: 'NR19', siFuera: `Eso es ${fp(u)} ★ ${fp(v)}. Aquí a = ${f(v)} y b = ${f(u)}: el orden importa.` },
              { id: 'sin-k', texto: f(op(v, u) - k), error: 'TAL-REGLA', siFuera: 'Falta el término independiente de la regla.' },
              { id: 'suma', texto: f(v + u), error: 'TAL-SUMA', siFuera: '★ no es la suma: se sigue su regla.' },
            ]),
            solucion: { texto: `Se reemplaza a = ${f(v)} y b = ${f(u)} en la regla.`, ecuacion: [`${fp(v)} ★ ${fp(u)} = ${f(op(v, u))}`] },
          };
        }
        if (tipo === 1) {
          const u = r.ent(0, 3), v = r.ent(0, 3), w = r.ent(0, 2);
          const izq = op(op(u, v), w), der = op(u, op(v, w));
          return {
            pregunta: ['Si ', a, ' ★ ', b, ' = ', ...regla, `, ¿cuánto vale (${f(u)} ★ ${f(v)}) ★ ${f(w)}?`],
            opciones: distintas([
              { id: 'c', texto: f(izq), correcta: true },
              { id: 'asoc', texto: f(der), error: 'TAL-ASOCIATIVA', siFuera: `Eso es ${f(u)} ★ (${f(v)} ★ ${f(w)}). Primero va el paréntesis dado.` },
              { id: 'uno', texto: f(op(u, v)), error: 'TAL-INCOMPLETO', siFuera: `Ese es solo ${f(u)} ★ ${f(v)}; falta operar con ${f(w)}.` },
              { id: 'suma', texto: f(u + v + w), error: 'TAL-SUMA', siFuera: '★ no es la suma: se sigue su regla.' },
            ]),
            solucion: { texto: `Primero ${f(u)} ★ ${f(v)} = ${f(op(u, v))}; luego, con ${f(w)}.`, ecuacion: [`${f(op(u, v))} ★ ${f(w)} = ${f(izq)}`] },
          };
        }
        // Neutro: con a ★ b = a + b + k, el neutro es −k.
        const reg2 = [a, ' + ', b, k ? ` ${k > 0 ? '+' : '−'} ${f(Math.abs(k))}` : ''];
        return {
          pregunta: ['Si ', a, ' ★ ', b, ' = ', ...reg2, ', ¿qué elemento e cumple ', a, ' ★ e = ', a, ' para todo ', a, '?'],
          opciones: distintas([
            { id: 'c', texto: f(-k), correcta: true },
            { id: 'cero', texto: f(k === 0 ? 1 : 0), error: 'NR14', siFuera: k === 0 ? 'Con 1, a ★ 1 = a + 1, no a.' : `0 es el neutro de la suma; aquí a ★ 0 = a ${k > 0 ? '+' : '−'} ${f(Math.abs(k))}.` },
            { id: 'k', texto: f(k === 0 ? -1 : k), error: 'TAL-NEUTRO', siFuera: `Con ese valor, a ★ e = a ${k === 0 ? '− 1' : `${k > 0 ? '+' : '−'} ${f(Math.abs(2 * k))}`}, no a.` },
            { id: 'no', texto: 'No tiene neutro', error: 'NR23', siFuera: `Sí tiene: con e = ${f(-k)}, a + e ${k ? `${k > 0 ? '+' : '−'} ${f(Math.abs(k))}` : ''} = a.` },
          ]),
          solucion: { texto: `Se pide a + e ${k >= 0 ? '+' : '−'} ${f(Math.abs(k))} = a, es decir, e = ${f(-k)}.`, ecuacion: [a, ' ★ ', `${fp(-k)} = `, a] },
        };
      },
    },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1, más rica que la idea 2: los dos intervalos con sus cuatro extremos arrastrables, cuál entra y la operación.
  // Si un extremo pasa al otro, el intervalo se lee de menor a mayor (la manija sigue en su punto).
  const ordena = (p, q, cp, cq) => (p <= q ? { a: p, b: q, ca: cp, cb: cq } : { a: q, b: p, ca: cq, cb: cp });
  const EXTREMOS = { ca: ['[ ]', '( )'], ac: ['( )', '[ ]'], cc: ['[ ]', '[ ]'], aa: ['( )', '( )'] };
  const dosI = val => {
    const [ea, eb] = EXTREMOS[val.ext], cA = ea === '[ ]', cB = eb === '[ ]';
    const I = ordena(val.a1, val.b1, cA, cA), J = ordena(val.a2, val.b2, cB, cB);
    const vI = vacio(I), vJ = vacio(J);
    const R = val.op === '∩' ? (vI || vJ ? [] : (inter(I, J) ? [inter(I, J)] : [])) : vI && vJ ? [] : vI ? [J] : vJ ? [I] : union(I, J);
    return { I, J, vI, vJ, R };
  };
  const rectaDosI = val => {
    const { I, J, vI, vJ, R } = dosI(val);
    return {
      min: -5, max: 7, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 3,
      elementos: [...(vI ? [] : [elem(I, 'o', 3, `A = ${texto(I)}`)]), ...(vJ ? [] : [elem(J, 'i', 2, `B = ${texto(J)}`)]), ...R.map((K, k) => elem(K, 'd', 1, k ? '' : `A ${val.op} B`))],
      alt: `A = ${vI ? '∅' : texto(I)}, B = ${vJ ? '∅' : texto(J)}; A ${val.op} B = ${textoU(R)}`,
    };
  };
  const extremoDe = (id, color, fila, etiqueta) => ({
    id: id.replace(/\d/, m => `-${m}`), etiqueta, color,
    donde: val => enRecta(rectaDosI(val), val[id], fila, true),
    mover: (pt, val) => ({ [id]: deRecta(rectaDosI(val), pt.x) }),
  });
  // Mesa 2: S con sus dos extremos, cada uno dentro o fuera; se leen a la vez ínfimo, mínimo, supremo y máximo.
  const rectaSupInf = val => {
    const cp = val.cp === 'si', cq = val.cq === 'si';
    return {
      min: -5, max: 7, paso: 1, decimales: 0, variable: 'x', color: 'o', filas: 3,
      elementos: [
        { tipo: 'intervalo', a: val.p, b: val.q, ca: cp, cb: cq, color: 'o', rotulo: 'S', fila: 1 },
        { tipo: 'intervalo', a: null, b: val.p, cb: true, color: 'd', rotulo: 'cotas inf.', fila: 2 },
        { tipo: 'intervalo', a: val.q, b: null, ca: true, color: 'i', rotulo: 'cotas sup.', fila: 2 },
      ],
      alt: `S = ${texto({ a: val.p, b: val.q, ca: cp, cb: cq })}: ínfimo ${f(val.p)}, supremo ${f(val.q)}`,
    };
  };
  // El neutro de una regla en {0, 1, 2, 3}: el e que deja igual a cada elemento por los dos lados (null si no hay).
  const neutroDe = regla => { const e = C4.find(e => C4.every(p => REGLAS[regla](p, e) === p && REGLAS[regla](e, p) === p)); return e === undefined ? null : e; };
  const LABORATORIO = [
    {
      id: 'dos-intervalos', titulo: 'Dos intervalos, cuatro extremos', pieza: 'recta',
      consigna: 'Arrastra los cuatro extremos de A y de B, elige cuáles entran y la operación. En verde, el resultado.',
      controles: [
        { id: 'a1', etiqueta: 'A desde', color: 'c-o', min: -5, max: 7, paso: 1, inicio: -1, decimales: 0 },
        { id: 'b1', etiqueta: 'A hasta', color: 'c-o', min: -5, max: 7, paso: 1, inicio: 3, decimales: 0 },
        { id: 'a2', etiqueta: 'B desde', color: 'c-i', min: -5, max: 7, paso: 1, inicio: 3, decimales: 0 },
        { id: 'b2', etiqueta: 'B hasta', color: 'c-i', min: -5, max: 7, paso: 1, inicio: 5, decimales: 0 },
        { id: 'ext', etiqueta: 'Extremos', opciones: Object.entries(EXTREMOS).map(([k, [ea, eb]]) => ({ valor: k, texto: `A ${ea}, B ${eb}` })) },
        { id: 'op', etiqueta: 'Operación', opciones: [{ valor: '∩', texto: 'A ∩ B' }, { valor: '∪', texto: 'A ∪ B' }] },
      ],
      dibujo: val => ({ datos: rectaDosI(val), estado: {} }),
      lectura: val => { const { I, J, vI, vJ, R } = dosI(val); return [`${vI ? '∅' : texto(I)} ${val.op} ${vJ ? '∅' : texto(J)} = ${textoU(R)}`]; },
      arrastres: [extremoDe('a1', 'c-o', 3, 'inicio de A'), extremoDe('b1', 'c-o', 3, 'final de A'), extremoDe('a2', 'c-i', 2, 'inicio de B'), extremoDe('b2', 'c-i', 2, 'final de B')],
      // Retos comprobados (docs/teoria.md §4d): miran el resultado que calcula dosI(), el mismo que pinta la recta.
      invitaciones: [
        { texto: 'Haz que A ∩ B sea un solo punto.',
          logrado: val => { const { R } = dosI(val); return val.op === '∩' && R.length === 1 && R[0].a === R[0].b; },
          bien: 'Se tocan en un extremo que entra en los dos: queda un solo número.' },
        { texto: 'Consigue que A ∪ B quede partida en dos trozos.',
          logrado: val => val.op === '∪' && dosI(val).R.length === 2,
          bien: 'Entre los trozos hay un hueco: la unión no siempre es un intervalo.' },
        { texto: 'Haz que A ∩ B sea igual a B, sin que A y B sean iguales.',
          logrado: val => { const { I, J, vJ, R } = dosI(val); return val.op === '∩' && !vJ && textoU(R) === texto(J) && texto(I) !== texto(J); },
          bien: 'B quedó dentro de A: cortar con A no le quita nada.' },
        { texto: 'Guarda dos casos con distinto A y la misma A ∩ B, sin que sea vacía.',
          logrado: (val, guardados) => {
            const r = dosI(val), mismo = g => ['a1', 'b1', 'a2', 'b2', 'ext', 'op'].every(k => g[k] === val[k]);
            return val.op === '∩' && r.R.length > 0 && guardados.some(mismo) && guardados.some(g => {
              const o = dosI(g);
              return g.op === '∩' && texto(o.I) !== texto(r.I) && textoU(o.R) === textoU(r.R);
            });
          },
          bien: 'Lo que A tiene fuera de B no cuenta en la intersección.' },
      ],
    },
    {
      id: 'supremo-infimo', titulo: 'Supremo, ínfimo, máximo y mínimo', pieza: 'recta',
      consigna: 'Arrastra los dos extremos de S y decide si cada uno entra. Mira cuándo el supremo es también máximo.',
      controles: [
        { id: 'p', etiqueta: 'S desde', color: 'c-o', min: -4, max: 1, paso: 1, inicio: 0, decimales: 0 },
        { id: 'q', etiqueta: 'S hasta', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, decimales: 0 },
        { id: 'cp', etiqueta: 'Inicio en S', opciones: [{ valor: 'si', texto: 'entra' }, { valor: 'no', texto: 'no entra' }] },
        { id: 'cq', etiqueta: 'Final en S', opciones: [{ valor: 'no', texto: 'no entra' }, { valor: 'si', texto: 'entra' }] },
      ],
      dibujo: val => ({ datos: rectaSupInf(val), estado: {} }),
      lectura: val => [`ínf ${f(val.p)}${val.cp === 'si' ? ' = mín' : ', sin mínimo'} · sup ${f(val.q)}${val.cq === 'si' ? ' = máx' : ', sin máximo'}`],
      arrastres: [
        { id: 'desde', etiqueta: 'inicio de S', color: 'c-o', donde: val => enRecta(rectaSupInf(val), val.p, 1, true), mover: (pt, val) => ({ p: deRecta(rectaSupInf(val), pt.x) }) },
        { id: 'hasta', etiqueta: 'final de S', color: 'c-o', donde: val => enRecta(rectaSupInf(val), val.q, 1, true), mover: (pt, val) => ({ q: deRecta(rectaSupInf(val), pt.x) }) },
      ],
      invitaciones: [
        { texto: 'Haz que S no tenga máximo ni mínimo.',
          logrado: val => val.cp === 'no' && val.cq === 'no',
          bien: 'Sin máximo ni mínimo, pero acotado: el supremo y el ínfimo siguen ahí.' },
        { texto: 'Consigue un ínfimo negativo que no sea mínimo.',
          logrado: val => val.p < 0 && val.cp === 'no',
          bien: 'El borde de abajo existe, pero no pertenece a S.' },
        { texto: 'Haz que el supremo sea también máximo, con S de largo 5.',
          logrado: val => val.cq === 'si' && val.q - val.p === 5,
          bien: 'El máximo es el supremo cuando ese borde entra en S.' },
        { texto: 'Guarda dos casos con el mismo supremo: uno con máximo y otro sin él.',
          logrado: (val, guardados) => guardados.some(g => g.q === val.q && g.cq !== val.cq) && guardados.some(g => g.q === val.q && g.cq === val.cq),
          bien: 'El supremo no cambió; solo cambió si pertenece a S.' },
      ],
    },
    Object.assign({ id: 'tabla-libre', titulo: 'La tabla de una operación', pieza: 'alg-tabla', invitaciones: [
      { texto: 'Elige una regla conmutativa y una casilla fuera de la diagonal.',
        logrado: val => val.a !== val.b && C4.every(p => C4.every(q => REGLAS[val.regla](p, q) === REGLAS[val.regla](q, p))),
        bien: 'La tabla es un espejo respecto de la diagonal: el orden no importa.' },
      { texto: 'Con a − 2b, busca la casilla que da el menor número de la tabla.',
        logrado: val => val.regla === 'a − 2b' && REGLAS[val.regla](val.a, val.b) === Math.min(...C4.flatMap(p => C4.map(q => REGLAS[val.regla](p, q)))),
        bien: 'a lo más chico y b lo más grande: restar 2b pesa el doble.' },
      { texto: 'Con a + b − 1, marca una casilla que dé el neutro.',
        logrado: val => val.regla === 'a + b − 1' && REGLAS[val.regla](val.a, val.b) === neutroDe(val.regla),
        bien: 'Esa fila y esa columna son inversos: juntos dan el neutro.' },
      { texto: 'Con el mayor de a y b, pon en la columna b el neutro.',
        logrado: val => val.regla === 'el mayor' && val.b === neutroDe(val.regla),
        bien: 'El 0 no le gana a nadie del conjunto: deja igual a cada uno.' },
    ] }, operaciones.juega),
  ];

  return {
    unidad: 'algebra.numeros-reales',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/alg-tabla.js'],
    laboratorio: LABORATORIO,
    // Glosario por tema (docs/teoria.md §4d): las palabras que esta unidad estrena en álgebra.
    glosario: [
      { termino: 'número real', formas: ['número real', 'números reales', 'reales'],
        def: 'Cualquier número que tiene su lugar en la recta: enteros, fracciones y los que no son fracción, como √2.',
        ver: ['intervalo', 'densidad'] },
      { termino: 'desigualdad', simbolo: '<, ≤', def: 'Comparación que dice cuál de dos cantidades es menor, como a < b o a ≤ b.',
        ejemplo: '2 < 5, pero al multiplicar por −1: −2 > −5.' },
      { termino: 'intervalo', def: 'Todos los números de la recta que hay entre dos bordes, sin saltarse ninguno.',
        ejemplo: '[−1, 3) va de −1, que entra, hasta 3, que no entra.', ver: ['extremo'] },
      { termino: 'extremo', def: 'Cada una de las dos puntas de algo: de un intervalo, de una lista o de una gráfica.',
        ejemplo: 'En [−1, 3), el −1 entra (corchete) y el 3 no (paréntesis).', ver: ['intervalo'] },
      { termino: 'cota superior', formas: ['cota superior', 'cotas superiores', 'cota', 'cotas'],
        def: 'Número que ningún elemento del conjunto supera.', ejemplo: 'Para [0, 1), el 1 y el 5 lo son.', ver: ['supremo'] },
      { termino: 'acotado', formas: ['acotado', 'acotada', 'acotados', 'acotadas'],
        def: 'Conjunto que tiene números que lo encierran por arriba y por abajo: no se va al infinito.', ver: ['cota superior'] },
      { termino: 'supremo', simbolo: 'sup', def: 'La menor de las cotas superiores. Puede no estar dentro del conjunto.',
        ejemplo: 'sup (0, 1) = 1, y el 1 no está en (0, 1).', ver: ['máximo', 'ínfimo'] },
      { termino: 'ínfimo', simbolo: 'ínf', def: 'La mayor de las cotas inferiores: el borde de abajo de un conjunto.', ver: ['mínimo', 'supremo'] },
      { termino: 'máximo', simbolo: 'máx', def: 'El mayor elemento de un conjunto. Tiene que pertenecer a él.',
        ejemplo: '[0, 3] tiene máximo 3; [0, 3) no tiene.', ver: ['supremo'] },
      { termino: 'mínimo', simbolo: 'mín', def: 'El menor elemento de un conjunto. Tiene que pertenecer a él.', ver: ['ínfimo'] },
      { termino: 'densidad', def: 'Propiedad de los reales: entre dos números distintos siempre hay otro.', ejemplo: 'Entre 0,9 y 1 está 0,95.' },
      { termino: 'operación binaria', formas: ['operación binaria', 'operaciones binarias'],
        def: 'Regla que a cada par de números a y b le asigna un resultado, a ★ b.', ver: ['conmutativa', 'elemento neutro'] },
      { termino: 'conmutativa', formas: ['conmutativa', 'conmutativas'], def: 'Así es una operación cuando el orden no cambia el resultado: a ★ b = b ★ a.',
        ejemplo: 'La suma lo es: 2 + 3 = 3 + 2. La resta no lo es.' },
      { termino: 'elemento neutro', formas: ['elemento neutro', 'neutro'], simbolo: 'e',
        def: 'El número que, operado con cualquier otro, lo deja igual: a ★ e = a.', ejemplo: 'En la suma es 0; en la multiplicación, 1.',
        ver: ['inverso'] },
      { termino: 'inverso', def: 'El número que, operado con otro, da el neutro.', ejemplo: 'En la suma, el de 5 es −5: 5 + (−5) = 0.',
        ver: ['elemento neutro'] },
    ],
    historia: {
      texto: 'Los irracionales se usaron mucho antes de saber construirlos con rigor. En el siglo XIX, varios matemáticos los fundaron con cortes de racionales o con sucesiones; Dedekind publicó su propuesta en 1872. No se trataba de añadir cifras misteriosas, sino de que el orden y los límites funcionaran sin huecos. Los intervalos de esta unidad usan ese lenguaje moderno.',
      pregunta: '¿Hay un número justo antes del 1?',
      fuente: { titulo: 'O’Connor y Robertson, The real numbers: Stevin to Hilbert — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Real_numbers_2/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'dos-intervalos': ['intervalos'],
      'supremo-infimo': ['acotados'],
      'tabla-libre': ['tabla-operacion'],
    },
    ideas: [orden, intervalos, acotados, operaciones],
  };
});
