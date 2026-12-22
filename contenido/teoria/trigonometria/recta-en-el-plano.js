/*
 * Teoría de «Plano cartesiano y la recta» (trigonometria.recta-en-el-plano), 4.º de secundaria.
 * Fuente del contenido: docs/teoria/matriz/trigonometria.json (unidad 5) y docs/teoria/fuentes/historia-ecuaciones.pdf
 * (pp. 86–87). Forma: angulo-trigonometrico.js.
 * Compañera: Mara (coneja), cercana y rigurosa: primero las diferencias de coordenadas, con su signo; después la fórmula.
 * Colores (regla 4): el avance horizontal Δx en turquesa (c-i), la subida Δy en rojo (c-h), las distancias y las
 * áreas que se miden (d, A) en verde (c-d) y la pendiente m con su inclinación θ en naranja (c-o; la recta cuya
 * pendiente se estudia también va en naranja).
 * Ronda 2 (14 nov, noche): manijas en las seis ideas (el punto B, el vértice C, la punta del avance y la subida,
 * el corte b y un punto de la recta, y un punto de la recta naranja que gira), llaves en las reglas, separadores
 * «   ·   » entre relaciones y laboratorio de cuatro mesas. Las seis ideas usan la misma pieza en «Juega» y en «Mira»;
 * los datos de «Mira» son otro caso de la misma figura (hallazgo 9: ver el comentario de cada mira).
 * Errores: ninguno documentado en docs/investigacion/ para esta unidad. Hipótesis de distractor (sin medir):
 * DIST-SUMA, DIST-SIN-RAIZ, DIST-SIGNO, DIV-PESOS, DIV-MEDIO, DIV-TERCIO, AREA-MITAD, AREA-SIN-ABS, AREA-CAJA,
 * BAR-MITAD, BAR-SUMA, BAR-MEDIO-LADO, PEND-VERT-CERO, PEND-SOLO-DY, PEND-INFINITO, PEND-INVERSA, PEND-SIGNO,
 * INCL-NEGATIVA, INCL-COMPLEMENTO, ECU-B-PUNTO, ECU-INVIERTE, ECU-SIGNO, ECU-M-GENERAL, PAR-PERP, PERP-INVERSA,
 * PERP-SIGNO, DIST-SIN-NORMA, DIST-SUMA-COEF, DIST-CORTE. PERP-HORIZONTAL es el error objetivo de la matriz
 * («usar −1/m con una recta horizontal sin tratar la vertical»): va en la condición de la idea 6 y en su Ahora tú.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: en el plano, distancias, áreas y rectas salen de diferencias de coordenadas con signo.
 *   Persona y condiciones: postulante de 4.º, celular de 360 px de gama baja, con o sin conexión, en el aula o en casa.
 *   Resultado observable: calcula distancia, punto de división, baricentro, área, pendiente, ecuación de una recta,
 *     paralelas, perpendiculares y distancia de un punto a una recta.
 *   Orden de atención: 1.º los dos puntos · 2.º el avance y la subida · 3.º lo que se calcula · acción: mover un punto o la pendiente.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué la pendiente de una recta vertical no es un número, y por qué el área lleva valor absoluto?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/recta3d.js') : root.Recta3D));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, recta3d) {
  'use strict';
  const f = (x, dd = 2) => Kit.formatear(x, dd);
  const dx = { v: 'c-i', t: 'Δx' }, dy = { v: 'c-h', t: 'Δy' }, d = { v: 'c-d', t: 'd' }, A = { v: 'c-d', t: 'A' };
  const m = { v: 'c-o', t: 'm' }, th = { v: 'c-o', t: 'θ' };
  const sub = (x, i) => ({ sub: [x, i] }), cuad = x => ({ sup: [x, '2'] });
  const GRA = 180 / Math.PI;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const P = (x, y) => `(${f(x)}; ${f(y)})`;
  // y = mx + b escrita sin «1x» ni «0x»: y = x − 1, y = −2.
  const ecRecta = (mm, bb) => {
    const t = mm === 0 ? '' : `${mm === 1 ? '' : mm === -1 ? '−' : f(mm)}x`;
    return `y = ${t}${t ? (bb ? ` ${bb < 0 ? '−' : '+'} ${f(Math.abs(bb))}` : '') : f(bb)}`;
  };
  const par = v => (v < 0 ? `(${f(v)})` : f(v));
  const menos = (letra, v) => (v === 0 ? letra : `${letra} ${v < 0 ? '+' : '−'} ${f(Math.abs(v))}`);
  // Fracción exacta p/q simplificada, con el signo adelante.
  const fr = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return q / g === 1 ? f(p / g) : `${p < 0 ? '−' : ''}${Math.abs(p / g)}/${q / g}`; };
  // Raíz exacta: √n simplificada como k√r.
  function raiz(n) {
    let k = 1, r = n;
    for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; r = n / (i * i); break; }
    return r === 1 ? `${k}` : `${k === 1 ? '' : k}√${r}`;
  }
  function azar(sem) {
    let q = (sem * 2654435761 + 12345) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    rr.sg = () => (rr() < 0.5 ? -1 : 1);
    return rr;
  }
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const x of distractores) {
      if (typeof x.valor === 'number' && !Number.isFinite(x.valor)) continue;
      const txt = fmt(x.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      ops.push({ id: x.id, texto: txt, error: x.error, siFuera: x.siFuera });
    }
    return ops.slice(0, 4);
  }

  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de la pieza (enPx y delPx).
  const TP = () => Kit.piezas['trig-plano'];
  const aPx = (dat, x, y) => TP().enPx(dat, x, y), dePx = (dat, pt) => TP().delPx(dat, pt);
  // Plano cuadriculado de la unidad (una sola escala) y una recta y = mx + b (o x = k) recortada a la ventana.
  const VEN = { x: [-6, 6], y: [-6, 6] };
  const plano = (o = {}) => Object.assign({ ventana: o.ventana || VEN, numeros: o.numeros === undefined ? 1 : o.numeros, segmentos: [], puntos: [], rotulos: [] }, o.extra || {});
  function recta(mv, bv, ven = VEN, o = {}) {
    if (mv === null) return Object.assign({ de: [bv, ven.y[0]], a: [bv, ven.y[1]] }, o);
    const pts = [];
    for (const x of ven.x) { const y = mv * x + bv; if (y >= ven.y[0] - 1e-9 && y <= ven.y[1] + 1e-9) pts.push([x, y]); }
    if (mv !== 0) for (const y of ven.y) { const x = (y - bv) / mv; if (x > ven.x[0] && x < ven.x[1]) pts.push([x, y]); }
    pts.sort((p, q) => p[0] - q[0]);
    return Object.assign({ de: pts[0] || [ven.x[0], bv], a: pts[pts.length - 1] || [ven.x[1], bv] }, o);
  }

  // Ventana cuadrada que contiene unos puntos con margen (para los ejemplos de «Así se resuelve»), siempre con el origen
  // a la vista; los números de los ejes se espacian si la ventana es grande.
  function ventanaDe(pts, margen = 1.5) {
    const xs = pts.map(p => p[0]).concat(0), ys = pts.map(p => p[1]).concat(0);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const L = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + margen;
    return { ventana: { x: [cx - L, cx + L], y: [cy - L, cy + L] }, numeros: L > 9 ? 5 : L > 5 ? 2 : 1 };
  }

  // ---------- Idea 1: la distancia es una hipotenusa ----------
  // Cambia: el punto B. · Permanece: A = (1; 1) y la cuadrícula. · Progresa: el triángulo de catetos Δx y Δy.
  // Se reserva: puntos con coordenadas negativas en distinto cuadrante (la predicción).
  // Debe verse: que d es la hipotenusa del triángulo que forman las diferencias de coordenadas.
  const triDist = (x1, y1, x2, y2, o = {}) => plano({
    ventana: o.ventana, numeros: o.numeros,
    extra: {
      segmentos: [
        { de: [x1, y1], a: [x2, y1], color: 'i', rotulo: o.rx || `Δx = ${f(x2 - x1)}`, desde: o.p1 },
        { de: [x2, y1], a: [x2, y2], color: 'h', rotulo: o.ry || `Δy = ${f(y2 - y1)}`, desde: o.p2 },
        { de: [x1, y1], a: [x2, y2], color: 'd', rotulo: o.rd === undefined ? `d ≈ ${f(Math.hypot(x2 - x1, y2 - y1))}` : o.rd, lado: 'adentro', desde: o.p3 },
      ],
      puntos: [{ x: x1, y: y1, rotulo: `A${P(x1, y1)}`, lado: o.ladoA || 'so' }, { x: x2, y: y2, rotulo: `B${P(x2, y2)}`, lado: o.ladoB || 'ne' }],
      alt: `Puntos A ${P(x1, y1)} y B ${P(x2, y2)}: catetos de ${f(Math.abs(x2 - x1))} y ${f(Math.abs(y2 - y1))}, distancia ${f(Math.hypot(x2 - x1, y2 - y1))}`,
    },
  });
  const dist1 = v => triDist(1, 1, v.x, v.y, { ventana: { x: [-1, 7.5], y: [-1, 7.5] }, ladoA: 'se' });
  const distancia = {
    id: 'distancia',
    titulo: 'La distancia es una hipotenusa',
    temas: ['Distancia entre dos puntos'],
    pieza: 'trig-plano',
    // Lee (fase 2): cómo se escribe un punto y qué es restar coordenadas; la distancia del caso con negativos es la predicción.
    lee: {
      tarjetas: [
        { titulo: 'Un mapa con cuadrícula', texto: 'El plano cartesiano funciona como un mapa cuadriculado. Cada punto se ubica con dos números, (x; y): primero cuánto va a la derecha o a la izquierda del origen, después cuánto sube o baja.' },
        { titulo: 'Restar coordenadas', texto: ['El avance ', dx, ' es la x del punto final menos la del inicial; la subida ', dy, ', lo mismo con las y. Si un punto está a la izquierda o abajo, su coordenada es negativa, y la resta la lleva.'],
          ecuacion: [dx, ' = ', sub('x', '2'), ' − ', sub('x', '1'), '   ·   ', dy, ' = ', sub('y', '2'), ' − ', sub('y', '1')] },
        { titulo: 'Qué mirar al jugar', texto: ['Mueve B y cuenta los cuadritos del avance turquesa y de la subida roja. Mira qué figura forman con la distancia ', d, ', el tramo verde.'] },
      ],
    },
    juega: {
      consigna: 'A = (1; 1) queda fijo. Mueve el punto B y mira el triángulo que forman el avance Δx, la subida Δy y la distancia d.',
      voz: 'Cuenta los cuadritos de cada cateto antes de mirar la lectura.',
      controles: [
        { id: 'x', etiqueta: 'x de B', color: 'c-i', min: 2, max: 6, paso: 1, inicio: 4, decimales: 0 },
        { id: 'y', etiqueta: 'y de B', color: 'c-h', min: 2, max: 6, paso: 1, inicio: 4, decimales: 0 },
      ],
      dibujo: v => ({ datos: dist1(v), estado: {} }),
      lectura: v => [d, ` = √(${f(v.x - 1)}² + ${f(v.y - 1)}²) ≈ ${f(Math.hypot(v.x - 1, v.y - 1))}`],
      minimo: 3,
      // Se arrastra el punto B: los dos catetos y la hipotenusa lo siguen.
      arrastres: [{ id: 'punto-b', etiqueta: 'punto B',
        donde: v => aPx(dist1(v), v.x, v.y),
        mover: (pt, v) => { const q = dePx(dist1(v), pt); return { x: q.x, y: q.y }; } }],
    },
    predice: {
      pregunta: '¿Cuánto mide la distancia entre A = (−2; 3) y B = (4; −5)?',
      voz: 'Cuida el signo al restar coordenadas negativas.',
      opciones: [
        { id: 'c', texto: '10', correcta: true },
        { id: 'suma', texto: '14', error: 'DIST-SUMA', siFuera: '6 + 8 es lo que caminas por la cuadrícula. La distancia va en línea recta: la hipotenusa.' },
        { id: 'signo', texto: `2√2 ≈ ${f(2 * Math.SQRT2)}`, error: 'DIST-SIGNO', siFuera: 'Restar coordenadas está bien; 4 − (−2) es 6, no 2: restar un negativo suma.' },
        { id: 'raiz', texto: '100', error: 'DIST-SIN-RAIZ', siFuera: '36 + 64 = 100 está bien; eso es d². Falta la raíz.' },
      ],
      dibujo: { datos: plano({ ventana: { x: [-4, 6], y: [-7, 5] }, extra: { puntos: [{ x: -2, y: 3, rotulo: 'A(−2; 3)', lado: 'ne' }, { x: 4, y: -5, rotulo: 'B(4; −5)', lado: 'e' }], alt: 'Puntos A (−2; 3) y B (4; −5) en el plano' } }), estado: {} },
      revelar: { datos: triDist(-2, 3, 4, -5, { ventana: { x: [-4, 6], y: [-7, 5] }, rd: 'd = 10', ladoA: 'no', ladoB: 'e', numeros: 0 }), estado: {} },
      coincide: 'Coincide: catetos de 6 y 8, hipotenusa 10.',
      noCoincide: 'Revisemos los catetos: miden 6 y 8 cuadritos.',
    },
    // Hallazgo 9: «Mira» usa la misma figura del juego (el triángulo de catetos), con el caso de la predicción.
    mira: {
      datos: triDist(-2, 3, 4, -5, { ventana: { x: [-4, 6], y: [-7, 5] }, rd: 'd = 10', ladoA: 'no', ladoB: 'e', p1: 1, p2: 2, p3: 3, numeros: 0 }),
      voz: 'Primero los dos catetos, con su signo; después Pitágoras.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El avance horizontal es la resta de las x.', ecuacion: [dx, ' = 4 − (−2) = 6'] },
        { estado: { corte: 2 }, texto: 'La subida es la resta de las y; aquí baja.', ecuacion: [dy, ' = −5 − 3 = −8'] },
        { estado: { corte: 3 }, texto: 'La distancia es la hipotenusa; el cuadrado borra el signo.', ecuacion: [d, ' = ', { raiz: ['6² + (−8)²'] }, ' = ', { raiz: ['100'] }, ' = 10'] },
      ],
    },
    regla: {
      texto: 'La distancia entre dos puntos es la hipotenusa del triángulo rectángulo que forman la diferencia de las x y la diferencia de las y.',
      ecuacion: [d, ' = ', { raiz: [cuad({ llave: [dx], nota: 'avance', color: 'c-i' }), ' + ', cuad({ llave: [dy], nota: 'subida', color: 'c-h' })] }],
      condicion: 'Δx = x₂ − x₁ y Δy = y₂ − y₁, con ejes perpendiculares de igual escala. El orden de los puntos no importa.',
      voz: 'Resta con cuidado; Pitágoras hace el resto.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (mismos catetos y mismas cuentas), con otra semilla.
    resuelve: {
      generar(sem) {
        const rr = azar(sem + 900), [p, q] = rr.uno([[3, 4], [6, 8], [5, 12], [1, 1], [1, 2], [2, 3], [8, 15]]);
        const [ex, ey] = rr.ent(0, 1) ? [p, q] : [q, p];
        const x1 = rr.ent(-6, 2), y1 = rr.ent(-6, 2), x2 = x1 + rr.sg() * ex, y2 = y1 + rr.sg() * ey;
        const ax = x2 - x1, ay = y2 - y1, n2 = ax * ax + ay * ay, dv = Math.sqrt(n2), exacta = Number.isInteger(dv);
        const vd = ventanaDe([[x1, y1], [x2, y2]]);
        const lados = { ladoA: x1 <= x2 ? 'so' : 'se', ladoB: x2 >= x1 ? 'ne' : 'no' };
        return {
          enunciado: [`¿Cuánto mide la distancia entre A = ${P(x1, y1)} y B = ${P(x2, y2)}?`],
          dibujo: { datos: plano({ ventana: vd.ventana, numeros: vd.numeros, extra: { puntos: [{ x: x1, y: y1, rotulo: `A${P(x1, y1)}`, lado: lados.ladoA }, { x: x2, y: y2, rotulo: `B${P(x2, y2)}`, lado: lados.ladoB }], alt: `Puntos A ${P(x1, y1)} y B ${P(x2, y2)} en el plano` } }), estado: {} },
          pasos: [
            { tipo: 'pide', texto: ['Piden la distancia ', d, ' de A a B, en línea recta.'] },
            { tipo: 'datos', texto: 'Las coordenadas de los dos puntos, con su signo.', ecuacion: [`A = ${P(x1, y1)}`, '   ·   ', `B = ${P(x2, y2)}`] },
            { tipo: 'regla', texto: ['La distancia es la hipotenusa del triángulo rectángulo cuyos catetos son el avance ', dx, ' y la subida ', dy, ': Pitágoras.'],
              ecuacion: [d, ' = ', { raiz: [cuad(dx), ' + ', cuad(dy)] }] },
            { tipo: 'cuentas', texto: 'Se restan las coordenadas en el mismo orden; al elevar al cuadrado, el signo se va.',
              ecuacion: [dx, ` = ${f(x2)} − ${par(x1)} = ${f(ax)}`, '   ·   ', dy, ` = ${f(y2)} − ${par(y1)} = ${f(ay)}`, '   ·   ', d, ' = ', { raiz: [`${par(ax)}² + ${par(ay)}²`] }, ` = ${raiz(n2)}`],
              dibujo: { datos: triDist(x1, y1, x2, y2, Object.assign({ ventana: vd.ventana, numeros: vd.numeros, rd: `d = ${raiz(n2)}` }, lados)), estado: {} } },
            { tipo: 'sentido', texto: [d, `${exacta ? ' = ' : ' ≈ '}${f(dv)} es mayor que el cateto más largo, ${Math.max(ex, ey)}, y menor que la suma de los dos, ${ex + ey}. Cuadra con un camino recto.`] },
          ],
          respuesta: [d, ` = ${raiz(n2)}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'trig-plano',
      voz: 'Escribe Δx y Δy con su signo antes de elevar.',
      generar(sem) {
        const rr = azar(sem), [p, q] = rr.uno([[3, 4], [6, 8], [5, 12], [1, 1], [1, 2], [2, 3], [8, 15]]);
        const [ex, ey] = rr.ent(0, 1) ? [p, q] : [q, p];
        const x1 = rr.ent(-6, 2), y1 = rr.ent(-6, 2), x2 = x1 + rr.sg() * ex, y2 = y1 + rr.sg() * ey;
        const n2 = ex * ex + ey * ey;
        const signo = (x2 + x1) ** 2 + (y2 + y1) ** 2;
        return {
          pregunta: [`¿Cuánto mide la distancia entre A = ${P(x1, y1)} y B = ${P(x2, y2)}?`],
          opciones: opciones(raiz(n2), [
            { id: 'suma', valor: f(ex + ey), error: 'DIST-SUMA', siFuera: 'Sumar los catetos es caminar por la cuadrícula. La distancia es la hipotenusa.' },
            { id: 'raiz', valor: f(n2), error: 'DIST-SIN-RAIZ', siFuera: `La suma de cuadrados, ${n2}, está bien; eso es d². Falta la raíz.` },
            { id: 'signo', valor: signo > 0 ? raiz(signo) : '0', error: 'DIST-SIGNO', siFuera: 'Eso suma las coordenadas. La distancia usa sus diferencias.' },
          ], x => x),
          solucion: { texto: `Los catetos miden ${ex} y ${ey}.`, ecuacion: [d, ' = ', { raiz: [`${ex}² + ${ey}²`] }, ` = ${raiz(n2)}`] },
        };
      },
    },
  };

  // ---------- Idea 2: dividir un segmento ----------
  // Cambia: el punto B (A fijo). · Permanece: A y la cuadrícula. · Progresa: el punto medio M, promedio de A y B.
  // Se reserva: una división 1:3, que no es el promedio simple (la predicción).
  // Debe verse: que el punto que divide en m:n está más cerca del extremo que pesa más.
  const segmento = (x1, y1, x2, y2, extra = {}) => plano({ ventana: extra.ventana, extra: Object.assign({
    segmentos: [{ de: [x1, y1], a: [x2, y2], grosor: 'contorno' }],
    puntos: [{ x: x1, y: y1, rotulo: `A${P(x1, y1)}`, lado: 'so' }, { x: x2, y: y2, rotulo: `B${P(x2, y2)}`, lado: 'ne' }],
    alt: `Segmento de A ${P(x1, y1)} a B ${P(x2, y2)}`,
  }, extra.datos || {}) });
  const medio2 = v => {
    const mx = (-4 + v.x) / 2, my = (-4 + v.y) / 2;
    return segmento(-4, -4, v.x, v.y, { datos: { puntos: [{ x: -4, y: -4, rotulo: 'A(−4; −4)', lado: 'e' }, { x: v.x, y: v.y, rotulo: 'B', lado: 'ne' }, { x: mx, y: my, color: 'd', rotulo: `M${P(mx, my)}`, lado: 'no' }] } });
  };
  const division = {
    id: 'division',
    titulo: 'Promedio con pesos cruzados',
    temas: ['División de un segmento y punto medio'],
    pieza: 'trig-plano',
    // Lee (fase 2): cómo se lee AP : PB; no dice cuántas partes tiene AB ni qué extremo pesa más (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un punto en el camino', texto: 'Piensa en una avenida recta de Juliaca entre dos paraderos, A y B. Un punto P del camino lo parte en dos trozos: AP, que va de A hasta P, y PB, que va de P hasta B.' },
        { titulo: 'Cómo se lee la razón', texto: 'AP : PB = 2 : 1 se lee «AP es a PB como 2 es a 1»: el trozo AP mide el doble que PB. Cuando la razón es 1 : 1, los dos trozos miden igual y P es el punto medio.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve B y mira el punto medio M. Compara la x de M con las x de A y de B; después haz lo mismo con las y.' },
      ],
    },
    juega: {
      consigna: 'A queda fijo. Mueve B y mira el punto medio M: cada coordenada de M es el promedio de las de A y B.',
      voz: 'Compara M con los dos extremos: queda a la misma distancia.',
      controles: [
        { id: 'x', etiqueta: 'x de B', color: 'c-i', min: -2, max: 4, paso: 2, inicio: 2, decimales: 0 },
        { id: 'y', etiqueta: 'y de B', color: 'c-h', min: -2, max: 4, paso: 2, inicio: 0, decimales: 0 },
      ],
      dibujo: v => ({ datos: medio2(v), estado: {} }),
      lectura: v => ['M = ', P((-4 + v.x) / 2, (-4 + v.y) / 2), ' = promedio de A y B'],
      minimo: 3,
      // Se arrastra el extremo B: el punto medio M recorre la mitad del camino.
      arrastres: [{ id: 'punto-b', etiqueta: 'extremo B',
        donde: v => aPx(medio2(v), v.x, v.y),
        mover: (pt, v) => { const q = dePx(medio2(v), pt); return { x: q.x, y: q.y }; } }],
    },
    predice: {
      pregunta: 'A = (1; 2) y B = (9; 6). El punto P está en el segmento AB con AP : PB = 1 : 3. ¿Cuáles son las coordenadas de P?',
      voz: 'Piensa de qué extremo queda más cerca P.',
      opciones: [
        { id: 'c', texto: '(3; 3)', correcta: true },
        { id: 'pesos', texto: '(7; 5)', error: 'DIV-PESOS', siFuera: 'Ponderar está bien; el peso 3 va a A, el extremo más cercano a P.' },
        { id: 'medio', texto: '(5; 4)', error: 'DIV-MEDIO', siFuera: 'Ese es el punto medio: la división 1 : 1. Aquí AP es la cuarta parte.' },
        { id: 'tercio', texto: `(${f(11 / 3)}; ${f(10 / 3)})`, error: 'DIV-TERCIO', siFuera: 'Eso toma AP como un tercio de AB. Con 1 : 3, AB tiene 4 partes.' },
      ],
      dibujo: { datos: segmento(1, 2, 9, 6, { ventana: { x: [-1, 11], y: [-1, 8] } }), estado: {} },
      revelar: { datos: segmento(1, 2, 9, 6, { ventana: { x: [-1, 11], y: [-1, 8] }, datos: { puntos: [{ x: 1, y: 2, rotulo: 'A', lado: 'so' }, { x: 9, y: 6, rotulo: 'B', lado: 'ne' }, { x: 3, y: 3, color: 'd', rotulo: 'P(3; 3)', lado: 'se' }, { x: 5, y: 4, abierto: true }, { x: 7, y: 5, abierto: true }] } }), estado: {} },
      coincide: 'Coincide: P está a un cuarto del camino, cerca de A.',
      noCoincide: 'Revisemos: AB tiene 4 partes iguales y P está en la primera.',
    },
    // Hallazgo 9: «Mira» es el mismo segmento del juego, ahora partido en m + n partes (el caso de la predicción).
    mira: {
      datos: segmento(1, 2, 9, 6, { ventana: { x: [-1, 11], y: [-1, 8] }, datos: {
        segmentos: [{ de: [1, 2], a: [9, 6], grosor: 'contorno' }, { de: [1, 2], a: [3, 3], color: 'd', rotulo: '1 parte', desde: 2 }, { de: [3, 3], a: [9, 6], grosor: 'variable', rotulo: '3 partes', lado: 'adentro', desde: 2 }],
        puntos: [{ x: 1, y: 2, rotulo: 'A', lado: 'so' }, { x: 9, y: 6, rotulo: 'B', lado: 'ne' }, { x: 5, y: 4, abierto: true, desde: 1 }, { x: 7, y: 5, abierto: true, desde: 1 }, { x: 3, y: 3, color: 'd', rotulo: 'P(3; 3)', lado: 's', desde: 2 }],
        alt: 'Segmento de A (1; 2) a B (9; 6) partido en 4 partes iguales; P está en la primera, en (3; 3)',
      } }),
      voz: 'Partes iguales primero; las coordenadas, después.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con AP : PB = 1 : 3, el segmento tiene 1 + 3 = 4 partes iguales.', ecuacion: ['AB = 4 partes'] },
        { estado: { corte: 2 }, texto: 'P avanza un cuarto del camino desde A.', ecuacion: ['P = A + ', { frac: ['1', '4'] }, '(B − A) = (1; 2) + (2; 1) = (3; 3)'] },
        { estado: { corte: 2 }, texto: 'Es un promedio con pesos cruzados: A pesa 3 y B pesa 1.', ecuacion: ['P = ', { frac: ['3 · A + 1 · B', '4'] }, ' = ', { frac: ['(3; 6) + (9; 6)', '4'] }, ' = (3; 3)'] },
      ],
    },
    regla: {
      texto: 'Si AP : PB = m : n, P es un promedio con pesos cruzados: A pesa n y B pesa m. El punto medio es el caso m = n.',
      ecuacion: ['P = ', { llave: [{ frac: ['n · A + m · B', 'm + n'] }], nota: 'pesos cruzados', color: 'c-d' }],
      condicion: 'P entre A y B, con m y n positivos. Se calcula con las x y con las y por separado.',
      voz: 'El extremo más cercano pesa más.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (P que divide AB en m : n), con otra semilla.
    resuelve: {
      generar(sem) {
        const rr = azar(sem + 900), mm = rr.ent(1, 3), nn = rr.uno([1, 2, 3, 4].filter(x => x !== mm)), vx = rr.sg() * rr.ent(1, 2), vy = rr.sg() * rr.ent(1, 2);
        const px0 = rr.ent(-3, 3), py0 = rr.ent(-3, 3), x1 = px0 - mm * vx, y1 = py0 - mm * vy, x2 = px0 + nn * vx, y2 = py0 + nn * vy;
        // P sale de la fórmula de pesos cruzados (no del punto con que se armó el caso); el paso «sentido» lo comprueba.
        const px = (nn * x1 + mm * x2) / (mm + nn), py = (nn * y1 + mm * y2) / (mm + nn);
        const ap = Math.hypot(px - x1, py - y1), pb = Math.hypot(x2 - px, y2 - py);
        const vd = ventanaDe([[x1, y1], [x2, y2]]);
        const base = extra => segmento(x1, y1, x2, y2, { ventana: vd.ventana, datos: Object.assign({ puntos: [{ x: x1, y: y1, rotulo: `A${P(x1, y1)}`, lado: 'so' }, { x: x2, y: y2, rotulo: `B${P(x2, y2)}`, lado: 'ne' }].concat(extra || []) }) });
        return {
          enunciado: [`A = ${P(x1, y1)} y B = ${P(x2, y2)}. P está en el segmento AB con AP : PB = ${mm} : ${nn}. ¿Cuáles son las coordenadas de P?`],
          dibujo: { datos: Object.assign(base(), { numeros: vd.numeros }), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden las coordenadas de P, el punto que parte el segmento AB en dos trozos.' },
            { tipo: 'datos', texto: `Los extremos y la razón: el trozo AP tiene ${mm} parte${mm === 1 ? '' : 's'} y el trozo PB, ${nn}.`, ecuacion: [`A = ${P(x1, y1)}`, '   ·   ', `B = ${P(x2, y2)}`, '   ·   ', `AP : PB = ${mm} : ${nn}`] },
            { tipo: 'regla', texto: `P es un promedio con pesos cruzados: A pesa ${nn} y B pesa ${mm}. El extremo más cercano a P pesa más.`,
              ecuacion: ['P = ', { frac: [`${nn} · A + ${mm} · B`, `${mm + nn}`] }] },
            { tipo: 'cuentas', texto: 'Se hace la cuenta con las x y, aparte, con las y.',
              ecuacion: ['x = ', { frac: [`${nn} · ${par(x1)} + ${mm} · ${par(x2)}`, `${mm + nn}`] }, ` = ${f(px)}`, '   ·   ', 'y = ', { frac: [`${nn} · ${par(y1)} + ${mm} · ${par(y2)}`, `${mm + nn}`] }, ` = ${f(py)}`],
              dibujo: { datos: Object.assign(base([{ x: px, y: py, color: 'd', rotulo: `P${P(px, py)}`, lado: 'e' }]), { numeros: vd.numeros }), estado: {} } },
            { tipo: 'sentido', texto: `Comprueba: AP ≈ ${f(ap)} y PB ≈ ${f(pb)}, y AP ÷ PB ≈ ${f(ap / pb)}, lo mismo que ${mm} ÷ ${nn}. P queda más cerca de ${ap < pb ? 'A' : 'B'}.` },
          ],
          respuesta: [`P = ${P(px, py)}`],
        };
      },
    },
    ahoraTu: {
      voz: 'Decide primero de qué extremo queda más cerca P.',
      generar(sem) {
        const rr = azar(sem), mm = rr.ent(1, 3), nn = rr.uno([1, 2, 3, 4].filter(x => x !== mm)), vx = rr.sg() * rr.ent(1, 2), vy = rr.sg() * rr.ent(1, 2);
        const px = rr.ent(-3, 3), py = rr.ent(-3, 3), x1 = px - mm * vx, y1 = py - mm * vy, x2 = px + nn * vx, y2 = py + nn * vy;
        const no = [(mm * x1 + nn * x2) / (mm + nn), (mm * y1 + nn * y2) / (mm + nn)];
        return {
          pregunta: [`A = ${P(x1, y1)} y B = ${P(x2, y2)}. P está en el segmento AB con AP : PB = ${mm} : ${nn}. ¿Cuáles son las coordenadas de P?`],
          opciones: opciones(P(px, py), [
            { id: 'pesos', valor: P(no[0], no[1]), error: 'DIV-PESOS', siFuera: 'Ponderar está bien; los pesos van cruzados: el extremo más cercano pesa más.' },
            { id: 'medio', valor: P((x1 + x2) / 2, (y1 + y2) / 2), error: 'DIV-MEDIO', siFuera: `Ese es el punto medio, la división 1 : 1. Aquí es ${mm} : ${nn}.` },
            { id: 'tercio', valor: P(x1 + (x2 - x1) * mm / nn, y1 + (y2 - y1) * mm / nn), error: 'DIV-TERCIO', siFuera: `Eso compara AP con PB, no con AB. AB tiene ${mm + nn} partes.` },
          ], x => x),
          solucion: { texto: `AB tiene ${mm + nn} partes; P avanza ${mm} desde A.`, ecuacion: ['P = ', { frac: [`${nn} · A + ${mm} · B`, `${mm + nn}`] }, ` = ${P(px, py)}`] },
        };
      },
    },
  };

  // ---------- Idea 3: baricentro y área con coordenadas ----------
  // Cambia: el vértice C de un triángulo con base AB horizontal. · Permanece: A y B.
  // Progresa: el área (base por altura entre 2) y el baricentro G. · Se reserva: un triángulo sin lados horizontales
  // ni verticales, que pide la caja o el determinante (la predicción). · Debe verse: caja menos tres triángulos.
  const triangulo = (pts, o = {}) => plano({ ventana: o.ventana, extra: {
    segmentos: pts.map((p, k) => ({ de: p, a: pts[(k + 1) % 3], color: 'd' })).concat(o.segmentos || []),
    puntos: pts.map((p, k) => ({ x: p[0], y: p[1], rotulo: o.nombres ? `${o.nombres[k]}${P(p[0], p[1])}` : '', lado: o.lados ? o.lados[k] : 'n' })).concat(o.puntos || []),
    rotulos: o.rotulos || [],
    alt: o.alt || `Triángulo de vértices ${pts.map(p => P(p[0], p[1])).join(', ')}`,
  } });
  const det = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  const PQR = [[1, 1], [2, 6], [5, 2]];
  const tri3 = v => triangulo([[-3, -3], [3, -3], [v.x, v.y]], { nombres: ['A', 'B', 'C'], lados: ['so', 'se', 'n'], puntos: [{ x: v.x / 3, y: (v.y - 6) / 3, color: 'o', rotulo: 'G', lado: 'e' }] });
  const area = {
    id: 'baricentro-area',
    titulo: 'Caja menos esquinas',
    temas: ['Baricentro y área con coordenadas'],
    pieza: 'trig-plano',
    // Lee (fase 2): para qué sirve el área con coordenadas y qué es el baricentro; no da el método de la caja (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Medir sin pisar', texto: 'Quien mide un terreno en el altiplano anota las coordenadas de sus esquinas. Con esos números, sin volver a caminar el terreno, se puede calcular su área en la oficina.' },
        { titulo: 'El punto de equilibrio', texto: 'El baricentro G de un triángulo es su punto de equilibrio: un triángulo de cartón se sostiene sobre un dedo puesto justo en G. Sus coordenadas salen de las de los tres vértices.' },
        { titulo: 'Qué mirar al jugar', texto: ['Aquí la base AB es horizontal, así que la altura se cuenta en cuadritos. Mueve el vértice C y mira cómo cambian el área ', A, ' y el punto G.'] },
      ],
    },
    juega: {
      consigna: 'A y B quedan en una recta horizontal. Mueve C: la lectura da el área y el baricentro G, el promedio de los tres vértices.',
      voz: 'Con la base horizontal, la altura se cuenta en cuadritos.',
      controles: [
        { id: 'x', etiqueta: 'x de C', color: 'c-i', min: -3, max: 3, paso: 3, inicio: 0, decimales: 0 },
        { id: 'y', etiqueta: 'y de C', color: 'c-h', min: 0, max: 3, paso: 3, inicio: 0, decimales: 0 },
      ],
      dibujo: v => ({ datos: tri3(v), estado: {} }),
      lectura: v => [A, ` = 6 · ${f(v.y + 3)} ÷ 2 = ${f(3 * (v.y + 3))} · G = ${P(v.x / 3, (v.y - 6) / 3)}`],
      minimo: 3,
      // Se arrastra el vértice C (salta de 3 en 3 para que G caiga en la cuadrícula).
      arrastres: [{ id: 'vertice-c', etiqueta: 'vértice C',
        donde: v => aPx(tri3(v), v.x, v.y),
        mover: (pt, v) => { const q = dePx(tri3(v), pt); return { x: q.x, y: q.y }; } }],
    },
    predice: {
      pregunta: '¿Cuál es el área del triángulo de vértices P = (1; 1), Q = (2; 6) y R = (5; 2)?',
      voz: 'Ningún lado es horizontal: busca otra figura que lo contenga.',
      opciones: [
        { id: 'c', texto: '9,5', correcta: true },
        { id: 'mitad', texto: '19', error: 'AREA-MITAD', siFuera: 'El determinante, 19 en valor absoluto, está bien; el área es su mitad.' },
        { id: 'abs', texto: '−9,5', error: 'AREA-SIN-ABS', siFuera: 'Con P, Q, R en ese orden el determinante sale negativo; el área es su valor absoluto.' },
        { id: 'caja', texto: '20', error: 'AREA-CAJA', siFuera: '20 es el rectángulo que lo contiene. Falta quitarle las tres esquinas.' },
      ],
      dibujo: { datos: triangulo(PQR, { ventana: { x: [-1, 7], y: [-1, 8] }, nombres: ['P', 'Q', 'R'], lados: ['so', 'n', 'e'] }), estado: {} },
      revelar: { datos: triangulo(PQR, { ventana: { x: [-1, 7], y: [-1, 8] }, nombres: ['P', 'Q', 'R'], lados: ['so', 'n', 'e'], rotulos: [{ x: 2.8, y: 3, texto: 'A = 9,5', color: 'd' }], segmentos: [{ de: [1, 1], a: [5, 1], discontinua: true }, { de: [5, 1], a: [5, 6], discontinua: true }, { de: [5, 6], a: [1, 6], discontinua: true }, { de: [1, 6], a: [1, 1], discontinua: true }] }), estado: {} },
      coincide: 'Coincide: la caja de 20 menos tres esquinas que suman 10,5.',
      noCoincide: 'Revisemos: la caja punteada mide 20 y las esquinas suman 10,5.',
    },
    // Hallazgo 9: el juego tiene base horizontal y se cuenta la altura; «Mira» toma el triángulo sin lados
    // horizontales de la predicción, en la misma pieza, porque ahí la altura ya no se cuenta y hace falta la caja.
    mira: {
      datos: triangulo(PQR, {
        ventana: { x: [-1, 7], y: [-1, 8] }, nombres: ['P', 'Q', 'R'], lados: ['so', 'n', 'e'],
        segmentos: [{ de: [1, 1], a: [5, 1], discontinua: true, desde: 1 }, { de: [5, 1], a: [5, 6], discontinua: true, desde: 1 }, { de: [5, 6], a: [1, 6], discontinua: true, desde: 1 }, { de: [1, 6], a: [1, 1], discontinua: true, desde: 1 }],
        rotulos: [{ x: 1.3, y: 4.2, texto: '2,5', desde: 2 }, { x: 4.2, y: 5.3, texto: '6', desde: 2 }, { x: 3.6, y: 1.35, texto: '2', desde: 2 }, { x: 2.65, y: 4.1, texto: '9,5', color: 'd', desde: 3 }],
        puntos: [{ x: 8 / 3, y: 3, color: 'o', rotulo: 'G', lado: 's', desde: 4 }],
        alt: 'Triángulo P (1; 1), Q (2; 6), R (5; 2) dentro de una caja de 4 por 5: la caja menos tres esquinas da 9,5; el baricentro G está en (8/3; 3)',
      }),
      voz: 'Una figura fácil, menos lo que sobra.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La caja que lo contiene mide 4 por 5.', ecuacion: ['4 · 5 = 20'] },
        { estado: { corte: 2 }, texto: 'Las tres esquinas son triángulos rectángulos.', ecuacion: [{ frac: ['1 · 5', '2'] }, ' + ', { frac: ['3 · 4', '2'] }, ' + ', { frac: ['4 · 1', '2'] }, ' = 10,5'] },
        { estado: { corte: 3 }, texto: 'El triángulo es lo que queda; es la mitad del determinante.', ecuacion: [A, ' = 20 − 10,5 = ', { frac: ['|1 · 1 − 5 · 4|', '2'] }, ' = 9,5'] },
        { estado: { corte: 4 }, texto: 'El baricentro promedia los tres vértices.', ecuacion: ['G = ', { par: [{ frac: ['1 + 2 + 5', '3'] }, '; ', { frac: ['1 + 6 + 2', '3'] }] }, ' = (8/3; 3)'] },
      ],
    },
    regla: {
      texto: 'Con dos lados que salen de un mismo vértice, el área es la mitad del valor absoluto de su determinante. El baricentro promedia los tres vértices.',
      ecuacion: [A, ' = ', { frac: [{ llave: [{ abs: [sub(dx, '1'), sub(dy, '2'), ' − ', sub(dx, '2'), sub(dy, '1')] }], nota: 'determinante sin signo', color: 'c-d', arriba: true }, '2'] }, '   ·   ', 'G = ', { llave: [{ frac: ['P + Q + R', '3'] }], nota: 'promedio', color: 'c-o' }],
      condicion: 'Δx₁, Δy₁ y Δx₂, Δy₂ son los dos lados que salen del mismo vértice. El valor absoluto quita el signo del orden.',
      voz: 'El signo dice el orden de los vértices; el área no lo lleva.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (área con el determinante o baricentro), con otra semilla.
    resuelve: {
      generar(sem) {
        const rr = azar(sem + 900);
        for (;;) {
          const pts = [0, 1, 2].map(() => [rr.ent(-4, 4), rr.ent(-4, 4)]);
          const D = det(pts[0], pts[1], pts[2]);
          const sx = pts[0][0] + pts[1][0] + pts[2][0], sy = pts[0][1] + pts[1][1] + pts[2][1];
          if (Math.abs(D) < 4) continue;
          const nombres = `P = ${P(...pts[0])}, Q = ${P(...pts[1])} y R = ${P(...pts[2])}`;
          const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
          const VR = { x: [-5.5, 5.5], y: [-5.5, 5.5] }, lados = ['so', 'n', 'e'];
          const dib = extra => ({ datos: triangulo(pts, Object.assign({ ventana: VR, nombres: ['P', 'Q', 'R'], lados }, extra || {})), estado: {} });
          const datos = { tipo: 'datos', texto: 'Los tres vértices, con sus coordenadas.', ecuacion: [`P = ${P(...pts[0])}`, '   ·   ', `Q = ${P(...pts[1])}`, '   ·   ', `R = ${P(...pts[2])}`] };
          if (sem % 2 === 1) {
            const [a1, b1] = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], [a2, b2] = [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]];
            const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
            return {
              enunciado: [`¿Cuál es el área del triángulo de vértices ${nombres}?`],
              dibujo: dib(),
              pasos: [
                { tipo: 'pide', texto: ['Piden el área ', A, ' del triángulo PQR. Ningún dato da su altura directamente.'] },
                datos,
                { tipo: 'regla', texto: 'Con los dos lados que salen de P, el área es la mitad del valor absoluto de su determinante.',
                  ecuacion: [A, ' = ', { frac: [{ abs: [sub(dx, '1'), sub(dy, '2'), ' − ', sub(dx, '2'), sub(dy, '1')] }, '2'] }] },
                { tipo: 'cuentas', texto: 'Lado PQ y lado PR, restando desde P.',
                  ecuacion: ['PQ: ', sub(dx, '1'), ` = ${f(a1)}, `, sub(dy, '1'), ` = ${f(b1)}`, '   ·   ', 'PR: ', sub(dx, '2'), ` = ${f(a2)}, `, sub(dy, '2'), ` = ${f(b2)}`] },
                { tipo: 'cuentas', texto: 'El determinante cruza los productos; el valor absoluto le quita el signo.',
                  ecuacion: [`${par(a1)} · ${par(b2)} − ${par(a2)} · ${par(b1)} = ${f(D)}`, '   ·   ', A, ' = ', { frac: [`|${f(D)}|`, '2'] }, ` = ${f(Math.abs(D) / 2)}`],
                  dibujo: dib({ rotulos: [{ x: sx / 3, y: sy / 3, texto: f(Math.abs(D) / 2), color: 'd' }] }) },
                { tipo: 'sentido', texto: `El triángulo cabe en una caja de ${w} por ${h}, de área ${w * h}. Ocupa a lo más la mitad, ${f(w * h / 2)}: cuadra con ${f(Math.abs(D) / 2)}.` },
              ],
              respuesta: [A, ` = ${f(Math.abs(D) / 2)}`],
            };
          }
          if (sx % 3 || sy % 3) continue;
          const gx = sx / 3, gy = sy / 3;
          return {
            enunciado: [`¿Cuál es el baricentro del triángulo de vértices ${nombres}?`],
            dibujo: dib(),
            pasos: [
              { tipo: 'pide', texto: 'Piden el baricentro G, el punto de equilibrio del triángulo PQR.' },
              datos,
              { tipo: 'regla', texto: 'El baricentro promedia los tres vértices: se suman las tres x y se divide entre 3; lo mismo con las y.',
                ecuacion: ['G = ', { frac: ['P + Q + R', '3'] }] },
              { tipo: 'cuentas', texto: 'Las x por un lado y las y por otro.',
                ecuacion: ['G = ', { par: [{ frac: [`${xs.map(par).join(' + ')}`, '3'] }, '; ', { frac: [`${ys.map(par).join(' + ')}`, '3'] }] }, ` = ${P(gx, gy)}`],
                dibujo: dib({ puntos: [{ x: gx, y: gy, color: 'o', rotulo: 'G', lado: 's' }] }) },
              { tipo: 'sentido', texto: `G cae dentro del triángulo: su x, ${f(gx)}, está entre ${f(Math.min(...xs))} y ${f(Math.max(...xs))}, y su y, ${f(gy)}, entre ${f(Math.min(...ys))} y ${f(Math.max(...ys))}.` },
            ],
            respuesta: [`G = ${P(gx, gy)}`],
          };
        }
      },
    },
    ahoraTu: {
      pieza: 'trig-plano',
      voz: 'Elige un vértice y resta coordenadas desde él.',
      generar(sem) {
        const rr = azar(sem);
        for (;;) {
          const pts = [0, 1, 2].map(() => [rr.ent(-4, 4), rr.ent(-4, 4)]);
          const D = det(pts[0], pts[1], pts[2]);
          const sx = pts[0][0] + pts[1][0] + pts[2][0], sy = pts[0][1] + pts[1][1] + pts[2][1];
          if (Math.abs(D) < 4) continue;
          const nombres = `P = ${P(...pts[0])}, Q = ${P(...pts[1])} y R = ${P(...pts[2])}`;
          const dib = { datos: triangulo(pts, { nombres: ['P', 'Q', 'R'] }), estado: {} };
          if (sem % 2 === 0) {
            const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
            return {
              pregunta: [`¿Cuál es el área del triángulo de vértices ${nombres}?`],
              opciones: opciones(Math.abs(D) / 2, [
                { id: 'mitad', valor: Math.abs(D), error: 'AREA-MITAD', siFuera: `El determinante, ${f(Math.abs(D))} en valor absoluto, está bien; el área es su mitad.` },
                { id: 'abs', valor: D / 2, error: 'AREA-SIN-ABS', siFuera: 'El determinante salió negativo por el orden de los vértices; el área es su valor absoluto.' },
                { id: 'caja', valor: (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)), error: 'AREA-CAJA', siFuera: 'Esa es la caja que lo contiene; falta quitarle las esquinas.' },
              ], x => f(x)),
              solucion: { texto: 'Lados desde P; la mitad del valor absoluto del determinante.', ecuacion: [A, ' = ', { frac: [`|${f(D)}|`, '2'] }, ` = ${f(Math.abs(D) / 2)}`], dibujo: dib },
            };
          }
          if (sx % 3 || sy % 3) continue;
          return {
            pregunta: [`¿Cuál es el baricentro del triángulo de vértices ${nombres}?`],
            opciones: opciones(P(sx / 3, sy / 3), [
              { id: 'mitad', valor: P(sx / 2, sy / 2), error: 'BAR-MITAD', siFuera: 'Sumar los tres vértices está bien; son tres: se divide entre 3.' },
              { id: 'suma', valor: P(sx, sy), error: 'BAR-SUMA', siFuera: 'Esa es la suma de los vértices; falta dividir entre 3.' },
              { id: 'medio', valor: P((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2), error: 'BAR-MEDIO-LADO', siFuera: 'Ese es el punto medio de PQ. El baricentro usa los tres vértices.' },
            ], x => x),
            solucion: { texto: 'Se promedian las x y las y de los tres vértices.', ecuacion: ['G = ', { par: [{ frac: [`${sx}`, '3'] }, '; ', { frac: [`${sy}`, '3'] }] }, ` = ${P(sx / 3, sy / 3)}`], dibujo: { datos: triangulo(pts, { nombres: ['P', 'Q', 'R'], puntos: [{ x: sx / 3, y: sy / 3, color: 'o', rotulo: 'G', lado: 's' }] }), estado: {} } },
          };
        }
      },
    },
  };

  // ---------- Idea 4: pendiente e inclinación ----------
  // Cambia: la subida Δy y el avance Δx de una recta. · Permanece: la cuadrícula y el punto (1; −3).
  // Progresa: la pendiente m y el ángulo θ que la recta forma con el eje x. · Se reserva: la recta vertical,
  // con Δx = 0 (la predicción). · Debe verse: m = Δy/Δx = tan θ, y que θ va de 0° a 180°.
  const inclinada = (ddx, ddy, o = {}) => {
    const x0 = o.x0 === undefined ? 1 : o.x0, y0 = o.y0 === undefined ? -3 : o.y0, V4 = { x: [-2, 6], y: [-7.5, 2.5] };
    const mv = ddx === 0 ? null : ddy / ddx, ang = ddx === 0 ? 90 : ((Math.atan2(ddy, ddx) * GRA) + 180) % 180;
    return plano({ ventana: V4, extra: {
      segmentos: [recta(mv, mv === null ? x0 : y0 - mv * x0, V4, { color: 'o' }), { de: [x0, y0], a: [x0 + ddx, y0], color: 'i', rotulo: o.rx === undefined ? `Δx = ${f(ddx)}` : o.rx }, { de: [x0 + ddx, y0], a: [x0 + ddx, y0 + ddy], color: 'h', rotulo: o.ry === undefined ? `Δy = ${f(ddy)}` : o.ry }],
      arcos: [{ cx: x0, cy: y0, de: 0, a: ang, r: 0.9, espiral: 0, flecha: false, color: 'o', rotulo: o.rt === undefined ? `θ ≈ ${f(ang, 1)}°` : o.rt }],
      puntos: [{ x: x0, y: y0 }, { x: x0 + ddx, y: y0 + ddy, color: 'o' }],
      alt: o.alt || `Recta que avanza ${f(ddx)} y sube ${f(ddy)}: inclinación de ${f(ang, 1)} grados`,
    } });
  };
  const pendiente = {
    id: 'pendiente',
    titulo: 'Lo que sube por paso',
    temas: ['Pendiente e inclinación'],
    pieza: 'trig-plano',
    // Lee (fase 2): qué es la pendiente y desde dónde se mide θ; no habla de la recta vertical (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Calles que suben', texto: 'Subiendo al mirador del cerro Huajsapata, en Puno, se siente la pendiente: cuánto subes por cada paso que avanzas. En el plano se mide igual: la subida comparada con el avance.' },
        { titulo: 'La inclinación', texto: ['La inclinación ', th, ' es el ángulo que forma la recta con el eje x positivo, medido en sentido antihorario. Una recta horizontal tiene ', th, ' = 0°; las demás llegan casi hasta 180°.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Prueba subidas positivas y negativas. Mira hacia dónde se abre ', th, ' y qué signo tiene la pendiente ', m, ' cuando la recta baja.'] },
      ],
    },
    juega: {
      consigna: 'Desde el punto (1; −3), elige cuánto avanza, Δx, y cuánto sube, Δy. La lectura da la pendiente y la inclinación θ.',
      voz: 'Prueba subidas negativas: mira hacia dónde se abre θ.',
      controles: [
        { id: 'x', etiqueta: 'Δx', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'y', etiqueta: 'Δy', color: 'c-h', min: -4, max: 4, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: inclinada(v.x, v.y, { rt: '' }), estado: {} }),
      lectura: v => [m, ` = ${fr(v.y, v.x)} · `, th, ` ≈ ${f(((Math.atan2(v.y, v.x) * GRA) + 180) % 180, 1)}°`],
      minimo: 3,
      // Se arrastra la punta del escalón: a la derecha cambia el avance Δx; arriba y abajo, la subida Δy.
      arrastres: [{ id: 'punta-escalon', etiqueta: 'punta del avance y la subida', color: 'c-o',
        donde: v => aPx(inclinada(v.x, v.y), 1 + v.x, -3 + v.y),
        mover: (pt, v) => { const q = dePx(inclinada(v.x, v.y), pt); return { x: q.x - 1, y: q.y + 3 }; } }],
    },
    predice: {
      pregunta: '¿Cuál es la pendiente de la recta que pasa por (2; 1) y (2; 5)?',
      voz: 'Antes de dividir, mira cuánto avanza.',
      opciones: [
        { id: 'c', texto: 'No tiene: la recta es vertical', correcta: true },
        { id: 'cero', texto: '0', error: 'PEND-VERT-CERO', siFuera: '0 es la pendiente de una horizontal, que no sube. Esta no avanza: Δx = 0.' },
        { id: 'dy', texto: '4', error: 'PEND-SOLO-DY', siFuera: 'Δy = 4 está bien; falta dividir entre Δx, y Δx vale 0.' },
        { id: 'inf', texto: '∞, un número muy grande', error: 'PEND-INFINITO', siFuera: 'Cerca de vertical la pendiente crece sin tope; pero ∞ no es un número: no hay pendiente.' },
      ],
      dibujo: { datos: plano({ extra: { puntos: [{ x: 2, y: 1, rotulo: '(2; 1)', lado: 'e' }, { x: 2, y: 5, rotulo: '(2; 5)', lado: 'e' }], alt: 'Dos puntos con la misma x: (2; 1) y (2; 5)' } }), estado: {} },
      revelar: { datos: plano({ extra: { segmentos: [recta(null, 2, VEN, { color: 'o' }), { de: [2, 1], a: [2, 5], color: 'h', rotulo: 'Δy = 4' }], arcos: [{ cx: 2, cy: 0, de: 0, a: 90, r: 1, espiral: 0, flecha: false, color: 'o', rotulo: 'θ = 90°' }], puntos: [{ x: 2, y: 1 }, { x: 2, y: 5 }], rotulos: [{ x: 3.6, y: -2.5, texto: 'Δx = 0', color: 'i' }], alt: 'Recta vertical x = 2: inclinación de 90 grados y avance cero' } }), estado: {} },
      coincide: 'Coincide: Δx = 0 y no se puede dividir entre 0.',
      noCoincide: 'Revisemos: los dos puntos tienen la misma x, así que Δx = 0.',
    },
    // Hallazgo 9: el juego arma una recta con su escalón; «Mira» pone varias rectas en el mismo plano para
    // compararlas (más empinada, vertical, bajando). Es la misma pieza; el escalón ya se vio al jugar.
    mira: {
      datos: plano({ extra: {
        segmentos: [recta(1, 0, VEN, { color: 'o', discontinua: true, desde: 1, hasta: 1 }), recta(3, 0, VEN, { color: 'o', discontinua: true, desde: 1, hasta: 1 }), recta(null, 0.02, VEN, { color: 'o', desde: 2, hasta: 2 }), recta(-1, 0, VEN, { color: 'o', desde: 3 })],
        arcos: [{ de: 0, a: 135, r: 1.2, espiral: 0, flecha: false, color: 'o', rotulo: 'θ = 135°', desde: 3 }],
        rotulos: [{ x: 3.4, y: 4.8, texto: 'm = 1', color: 'o', desde: 1, hasta: 1 }, { x: 0.9, y: 5.2, texto: 'm = 3', color: 'o', desde: 1, hasta: 1 }, { x: 1.4, y: 5.2, texto: 'x = 0', color: 'o', desde: 2, hasta: 2 }, { x: -4, y: 5, texto: 'm = −1', color: 'o', desde: 3 }],
        alt: 'Rectas por el origen: al empinarse la pendiente crece; la vertical no tiene pendiente; la de pendiente −1 se inclina 135 grados',
      } }),
      voz: 'La inclinación siempre se mide desde el eje x positivo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Cuanto más empinada, mayor la pendiente: sube más por cada paso.', ecuacion: [m, ' = ', { frac: [dy, dx] }, ' = tan ', th] },
        { estado: { corte: 2 }, texto: 'La vertical no avanza: Δx = 0 y no hay división.', ecuacion: [dx, ' = 0', '   ·   ', th, ' = 90°', '   ·   ', 'sin pendiente'] },
        { estado: { corte: 3 }, texto: 'Si baja, la pendiente es negativa y θ es obtuso.', ecuacion: [m, ' = −1 = tan 135°'] },
      ],
    },
    regla: {
      texto: 'La pendiente es lo que sube la recta por cada unidad que avanza, y es la tangente de su inclinación θ, medida desde el eje x positivo.',
      ecuacion: [m, ' = ', { frac: [{ llave: [dy], nota: 'subida', color: 'c-h', arriba: true }, { llave: [dx], nota: 'avance', color: 'c-i' }] }, ' = tan ', { llave: [th], nota: 'inclinación', color: 'c-o' }],
      condicion: 'Δx ≠ 0 y 0° ≤ θ < 180°. Una recta vertical tiene θ = 90° y no tiene pendiente.',
      voz: 'Primero el avance: si es cero, no hay pendiente.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (pendiente por dos puntos o inclinación), con otra semilla.
    resuelve: {
      generar(sem) {
        const rr = azar(sem + 900);
        if (sem % 2 === 1) {
          const x1 = rr.ent(-5, 3), y1 = rr.ent(-5, 3), ax = rr.ent(1, 5) * rr.sg(), ay = rr.ent(1, 6) * rr.sg();
          const x2 = x1 + ax, y2 = y1 + ay, mv = ay / ax;
          const vd = ventanaDe([[x1, y1], [x2, y2]]);
          const dib = conEscalon => ({ datos: plano({ ventana: vd.ventana, numeros: vd.numeros, extra: {
            segmentos: [recta(mv, y1 - mv * x1, vd.ventana, { color: 'o' })].concat(conEscalon ? [{ de: [x1, y1], a: [x2, y1], color: 'i', rotulo: `Δx = ${f(ax)}` }, { de: [x2, y1], a: [x2, y2], color: 'h', rotulo: `Δy = ${f(ay)}` }] : []),
            puntos: [{ x: x1, y: y1, rotulo: P(x1, y1), lado: 'so' }, { x: x2, y: y2, rotulo: P(x2, y2), lado: 'ne' }],
            alt: `Recta por ${P(x1, y1)} y ${P(x2, y2)}${conEscalon ? `: avanza ${f(ax)} y sube ${f(ay)}` : ''}`,
          } }), estado: {} });
          return {
            enunciado: [`¿Cuál es la pendiente de la recta que pasa por ${P(x1, y1)} y ${P(x2, y2)}?`],
            dibujo: dib(false),
            pasos: [
              { tipo: 'pide', texto: ['Piden la pendiente ', m, ' de la recta que pasa por los dos puntos.'] },
              { tipo: 'datos', texto: 'Dos puntos de la recta; los dos tienen x distinta, así que no es vertical.', ecuacion: [`${P(x1, y1)}`, '   ·   ', `${P(x2, y2)}`] },
              { tipo: 'regla', texto: 'La pendiente es lo que sube la recta por cada paso que avanza: la subida entre el avance, restando en el mismo orden.',
                ecuacion: [m, ' = ', { frac: [dy, dx] }] },
              { tipo: 'cuentas', texto: 'Del primer punto al segundo, arriba y abajo.',
                ecuacion: [m, ' = ', { frac: [`${f(y2)} − ${par(y1)}`, `${f(x2)} − ${par(x1)}`] }, ' = ', { frac: [f(ay), f(ax)] }, ` = ${fr(ay, ax)}`], dibujo: dib(true) },
              { tipo: 'sentido', texto: `De izquierda a derecha la recta ${mv > 0 ? 'sube' : 'baja'}: por eso la pendiente es ${mv > 0 ? 'positiva' : 'negativa'}.` },
            ],
            respuesta: [m, ` = ${fr(ay, ax)}`],
          };
        }
        const [mt, ang] = rr.uno([['1', 45], ['−1', 135], ['√3', 60], ['−√3', 120], ['√3/3', 30], ['−√3/3', 150], ['0', 0]]);
        const mv = Math.tan(ang / GRA), b0 = 0;
        const dib = { datos: plano({ extra: {
          segmentos: [recta(Math.abs(mv) < 1e-12 ? 0 : mv, b0, VEN, { color: 'o' })],
          arcos: ang ? [{ de: 0, a: ang, r: 1.2, espiral: 0, flecha: false, color: 'o', rotulo: `θ = ${ang}°` }] : [],
          alt: `Recta por el origen con pendiente ${mt} e inclinación de ${ang} grados`,
        } }), estado: {} };
        return {
          enunciado: [`Una recta tiene pendiente ${mt}. ¿Cuál es su inclinación θ, entre 0° y 180°?`],
          pasos: [
            { tipo: 'pide', texto: ['Piden la inclinación ', th, ', el ángulo que forma la recta con el eje x positivo.'] },
            { tipo: 'datos', texto: 'Solo se conoce la pendiente.', ecuacion: [m, ` = ${mt}`] },
            { tipo: 'regla', texto: ['La pendiente es la tangente de la inclinación, y ', th, ' se toma entre 0° y 180°.'], ecuacion: [m, ' = tan ', th] },
            { tipo: 'cuentas', texto: 'Se busca en los notables el ángulo de ese intervalo con esa tangente.',
              ecuacion: ['tan ', th, ` = ${mt}  ⇒  `, th, ` = ${ang}°`], dibujo: dib },
            { tipo: 'sentido', texto: ang === 0 ? 'Pendiente 0: la recta no sube ni baja, es horizontal, y su inclinación es 0°.'
              : ang > 90 ? `Pendiente negativa: la recta baja, así que ${th.t} es obtuso. ${ang}° lo es.` : `Pendiente positiva: la recta sube, así que ${th.t} es agudo. ${ang}° lo es.` },
          ],
          respuesta: [th, ` = ${ang}°`],
        };
      },
    },
    ahoraTu: {
      voz: 'Resta en el mismo orden arriba y abajo.',
      generar(sem) {
        const rr = azar(sem);
        if (sem % 2 === 0) {
          const x1 = rr.ent(-5, 3), y1 = rr.ent(-5, 3), ax = rr.ent(1, 5) * rr.sg(), ay = rr.ent(1, 6) * rr.sg();
          const x2 = x1 + ax, y2 = y1 + ay;
          // Errores reales (1 dic, mesa er-rehacer): PEND-ORIGEN-CERO · BT05. Si la recta pasa por el origen, el «0» de
          // quien cree que pasar por (0; 0) da pendiente cero (Birgin, 2012) reemplaza a la suma de coordenadas (DIST-SIGNO).
          const porOrigen = x1 * ay === y1 * ax;
          return {
            pregunta: [`¿Cuál es la pendiente de la recta que pasa por ${P(x1, y1)} y ${P(x2, y2)}?`],
            opciones: opciones(fr(ay, ax), [
              { id: 'inversa', valor: fr(ax, ay), error: 'PEND-INVERSA', siFuera: 'Los dos números están bien, pero invertidos: arriba va lo que sube.' },
              { id: 'signo', valor: fr(-ay, ax), error: 'PEND-SIGNO', siFuera: 'El tamaño está bien; el signo no: se restó en distinto orden arriba y abajo.' },
              porOrigen ? { id: 'origen', valor: '0', error: 'PEND-ORIGEN-CERO', siFuera: `Es cierto que la recta pasa por el origen. Pero eso no la vuelve horizontal: pendiente 0 tiene la recta que no sube, y esta ${ay * ax > 0 ? 'sube' : 'baja'} de izquierda a derecha.` }
                : { id: 'suma', valor: fr(y2 + y1, x2 + x1 || 1), error: 'DIST-SIGNO', siFuera: 'Eso suma coordenadas. La pendiente divide diferencias.' },
            ], x => x),
            solucion: { texto: 'Δy entre Δx, restando en el mismo orden.', ecuacion: [m, ' = ', { frac: [`${f(y2)} − ${par(y1)}`, `${f(x2)} − ${par(x1)}`] }, ` = ${fr(ay, ax)}`] },
          };
        }
        const [mt, ang] = rr.uno([['1', 45], ['−1', 135], ['√3', 60], ['−√3', 120], ['√3/3', 30], ['−√3/3', 150], ['0', 0]]);
        return {
          pregunta: [`Una recta tiene pendiente ${mt}. ¿Cuál es su inclinación θ, entre 0° y 180°?`],
          opciones: opciones(ang, [
            { id: 'negativa', valor: ang > 90 ? ang - 180 : 180 - ang, error: 'INCL-NEGATIVA', siFuera: ang > 90 ? 'Ese ángulo tiene la tangente pedida, pero θ se toma entre 0° y 180°.' : 'Ese ángulo tiene la tangente con el signo contrario.' },
            { id: 'comp', valor: 90 - ang, error: 'INCL-COMPLEMENTO', siFuera: 'Eso mide la inclinación desde el eje y. θ se mide desde el eje x positivo.' },
            { id: 'otro', valor: ang === 0 ? 180 : ang === 45 ? 30 : 45, error: 'PEND-INVERSA', siFuera: 'Revisa qué ángulo tiene esa tangente en la tabla de notables.' },
          ].filter(o => o.valor >= 0 && o.valor < 180), x => `${f(x)}°`),
          solucion: { texto: 'Se busca el ángulo entre 0° y 180° cuya tangente es m.', ecuacion: ['tan ', th, ` = ${mt}  ⇒  `, th, ` = ${ang}°`] },
        };
      },
    },
  };

  // ---------- Idea 5: tres ecuaciones, una recta ----------
  // Cambia: la pendiente m y el corte b con el eje y. · Permanece: la cuadrícula.
  // Progresa: la recta y = mx + b. · Se reserva: la recta dada por un punto que no es el corte (la predicción).
  // Debe verse: que punto-pendiente, ordenada al origen y general son la misma recta.
  const paso5 = v => (Math.abs(2 * v.m + v.b) <= 5.5 ? 2 : 1);
  const recta5 = v => plano({ extra: {
    segmentos: [recta(v.m, v.b, VEN, { color: 'o' })],
    puntos: [{ x: 0, y: v.b, rotulo: `(0; ${f(v.b)})`, lado: v.m > 0 ? 'no' : 'ne' }, { x: paso5(v), y: v.m * paso5(v) + v.b, color: 'o' }],
    alt: `Recta ${ecRecta(v.m, v.b)}`,
  } });
  const ecuaciones = {
    id: 'ecuaciones',
    titulo: 'Tres ecuaciones, una recta',
    temas: ['Ecuaciones de la recta'],
    pieza: 'trig-plano',
    // Lee (fase 2): qué dice una ecuación de la recta y qué son m y b; no dice cómo hallar b desde otro punto (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Una regla para cada punto', texto: 'Una recta es una fila de puntos que cumplen la misma regla. La ecuación y = mx + b es esa regla: le das una x y te dice la y del punto que está en la recta.' },
        { titulo: 'Dos números la fijan', texto: ['En y = ', m, 'x + b, ', m, ' es la pendiente y b es el intercepto: donde la recta corta al eje y. Un recibo de luz tiene esa forma: un cargo fijo más un monto por cada kilovatio hora.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia ', m, ' y b por separado. Mira qué le hace cada uno a la recta naranja y en qué punto corta al eje y.'] },
      ],
    },
    juega: {
      consigna: 'Elige m y b en la ecuación de la recta y = mx + b. La recta corta al eje y en b.',
      voz: 'Mira dónde cruza el eje y cuando cambias b.',
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-o', min: -2, max: 2, paso: 0.5, inicio: 1, decimales: 1 },
        { id: 'b', etiqueta: 'b', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => ({ datos: recta5(v), estado: {} }),
      lectura: v => [ecRecta(v.m, v.b)],
      minimo: 3,
      // Se arrastran el corte (0; b), que sube o baja la recta, y un punto de ella a 2 pasos (o a 1, si a 2 se
      // sale), que la inclina: la pendiente es lo que sube ese punto sobre el corte, por paso.
      arrastres: [
        { id: 'inclinar', etiqueta: 'punto de la recta: cambia m', color: 'c-o',
          donde: v => aPx(recta5(v), paso5(v), v.m * paso5(v) + v.b),
          mover: (pt, v) => ({ m: (dePx(recta5(v), pt).y - v.b) / paso5(v) }) },
        { id: 'corte-b', etiqueta: 'corte con el eje y: cambia b',
          donde: v => aPx(recta5(v), 0, v.b),
          mover: (pt, v) => ({ b: dePx(recta5(v), pt).y }) },
      ],
    },
    predice: {
      pregunta: 'Una recta tiene pendiente 3 y pasa por el punto (2; 1). ¿Cuál es su ecuación?',
      voz: 'El punto dado no tiene por qué estar sobre el eje y.',
      opciones: [
        { id: 'c', texto: 'y = 3x − 5', correcta: true },
        { id: 'b', texto: 'y = 3x + 1', error: 'ECU-B-PUNTO', siFuera: 'Usar el punto está bien; pero 1 es su y. El corte con el eje y está en x = 0.' },
        { id: 'invierte', texto: 'y − 2 = 3(x − 1)', error: 'ECU-INVIERTE', siFuera: 'La forma punto-pendiente está bien; se cambiaron la x y la y del punto.' },
        { id: 'signo', texto: '3x + y − 5 = 0', error: 'ECU-SIGNO', siFuera: 'La forma general está bien pensada; al pasar y, cambia de signo: 3x − y − 5 = 0.' },
      ],
      dibujo: { datos: plano({ extra: { puntos: [{ x: 2, y: 1, rotulo: '(2; 1)', lado: 'e' }], alt: 'El punto (2; 1)' } }), estado: {} },
      revelar: { datos: plano({ extra: { segmentos: [recta(3, -5, VEN, { color: 'o' })], puntos: [{ x: 2, y: 1, rotulo: '(2; 1)', lado: 'e' }, { x: 0, y: -5, color: 'o', rotulo: '(0; −5)', lado: 'e' }], alt: 'Recta de pendiente 3 que pasa por (2; 1) y corta al eje y en −5' } }), estado: {} },
      coincide: 'Coincide: al retroceder 2 pasos desde x = 2, baja 6: llega a −5.',
      noCoincide: 'Revisemos: desde (2; 1), retroceder 2 en x baja 6 en y.',
    },
    // Hallazgo 9: «Mira» es la misma pieza y la misma recta naranja del juego, con el caso de la predicción.
    mira: {
      datos: plano({ ventana: { x: [-4, 6], y: [-7, 4] }, extra: {
        segmentos: [recta(3, -5, { x: [-4, 6], y: [-7, 4] }, { color: 'o', desde: 1 }), { de: [0, -5], a: [2, -5], color: 'i', rotulo: 'Δx = 2', desde: 2 }, { de: [2, -5], a: [2, 1], color: 'h', rotulo: 'Δy = 6', desde: 2 }],
        puntos: [{ x: 2, y: 1, rotulo: '(2; 1)', lado: 'e' }, { x: 0, y: -5, color: 'o', desde: 2 }],
        rotulos: [{ x: -1.7, y: -5.3, texto: '(0; −5)', color: 'o', desde: 2 }],
        alt: 'Recta de pendiente 3 por (2; 1): retrocediendo 2 en x, baja 6, hasta (0; −5)',
      } }),
      voz: 'Una sola recta escrita de tres maneras.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Desde (2; 1), la recta sube 3 por cada paso.', ecuacion: ['y − 1 = 3(x − 2)'] },
        { estado: { corte: 2 }, texto: 'Despejando y aparece el corte con el eje y: −5.', ecuacion: ['y = 3x − 5'] },
        { estado: { corte: 2 }, texto: 'Pasando todo a un lado queda la forma general.', ecuacion: ['3x − y − 5 = 0', '   ·   ', m, ' = −', { frac: ['A', 'B'] }, ' = −', { frac: ['3', '−1'] }, ' = 3'] },
      ],
    },
    regla: {
      texto: 'Una recta no vertical queda fija con un punto y su pendiente. Las formas punto-pendiente, y = mx + b y general describen la misma recta.',
      ecuacion: [{ llave: ['y − ', sub('y', '0'), ' = ', m, '(x − ', sub('x', '0'), ')'], nota: 'punto y pendiente', color: 'c-o' }, '   ·   ', 'y = ', m, 'x + ', { llave: ['b'], nota: 'corte en y' }, '   ·   ', 'Ax + By + C = 0'],
      condicion: 'm existe: una recta vertical se escribe x = k. En la forma general, m = −A/B si B ≠ 0.',
      voz: 'Elige la forma que use los datos que tienes.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (ecuación por punto y pendiente, o pendiente de la
    // forma general), con otra semilla.
    resuelve: {
      generar(sem) {
        const rr = azar(sem + 900), mv = rr.sg() * rr.ent(1, 4), x0 = rr.ent(-4, 4) || 2, y0 = rr.ent(-4, 4), bv = y0 - mv * x0;
        const ec = (mm, bb) => `y = ${mm === 1 ? '' : mm === -1 ? '−' : f(mm)}x${bb ? ` ${bb < 0 ? '−' : '+'} ${f(Math.abs(bb))}` : ''}`;
        if (sem % 2 === 1) {
          const dib = conRecta => ({ datos: plano({ extra: {
            segmentos: conRecta ? [recta(mv, bv, VEN, { color: 'o' })] : [],
            puntos: [{ x: x0, y: y0, rotulo: P(x0, y0), lado: 'e' }],
            alt: conRecta ? `Recta ${ec(mv, bv)} que pasa por ${P(x0, y0)}` : `El punto ${P(x0, y0)}`,
          } }), estado: {} });
          return {
            enunciado: [`Una recta tiene pendiente ${f(mv)} y pasa por ${P(x0, y0)}. ¿Cuál es su ecuación?`],
            dibujo: dib(false),
            pasos: [
              { tipo: 'pide', texto: 'Piden la ecuación de la recta, escrita como y = mx + b.' },
              { tipo: 'datos', texto: `Un punto de la recta y su pendiente. Ojo: el punto no está sobre el eje y, porque su x es ${f(x0)}.`, ecuacion: [m, ` = ${f(mv)}`, '   ·   ', `(x₀; y₀) = ${P(x0, y0)}`] },
              { tipo: 'regla', texto: 'Con un punto y la pendiente se escribe la forma punto-pendiente. Después se despeja y para ver el corte con el eje y.',
                ecuacion: ['y − ', sub('y', '0'), ' = ', m, '(x − ', sub('x', '0'), ')'] },
              { tipo: 'cuentas', texto: 'Se reemplaza el punto, se reparte la pendiente y se despeja y.',
                ecuacion: [`${menos('y', y0)} = ${f(mv)}(${menos('x', x0)})  ⇒  ${ec(mv, bv)}`], dibujo: dib(true) },
              { tipo: 'sentido', texto: `Comprueba con el punto: si x = ${f(x0)}, y = ${f(mv)} · ${par(x0)} ${bv < 0 ? '−' : '+'} ${f(Math.abs(bv))} = ${f(mv * x0 + bv)}. Es la y del punto.` },
            ],
            respuesta: [ec(mv, bv)],
          };
        }
        const Av = mv, Bv = rr.uno([1, 2, 3]) * rr.sg(), Cv = rr.ent(-6, 6);
        const coef = (c, letra) => `${c < 0 ? '−' : '+'} ${Math.abs(c) === 1 ? '' : f(Math.abs(c))}${letra}`;
        const general = `${Av === 1 ? '' : Av === -1 ? '−' : f(Av)}x ${coef(Bv, 'y')}${Cv ? ` ${coef(Cv, '')}` : ''} = 0`;
        const y0c = fr(-Cv, Bv), y1c = fr(-Cv - Av * Math.abs(Bv), Bv), sube = fr(-Av * Math.abs(Bv), Bv);
        return {
          enunciado: [`¿Cuál es la pendiente de la recta ${general}?`],
          dibujo: { datos: plano({ extra: { segmentos: [recta(-Av / Bv, -Cv / Bv, VEN, { color: 'o' })], alt: `Recta ${general}` } }), estado: {} },
          pasos: [
            { tipo: 'pide', texto: ['Piden la pendiente ', m, ' de una recta escrita en forma general, Ax + By + C = 0.'] },
            { tipo: 'datos', texto: 'Los coeficientes de x y de y.', ecuacion: [`A = ${f(Av)}`, '   ·   ', `B = ${f(Bv)}`] },
            { tipo: 'regla', texto: ['Si se despeja y, el número que queda multiplicando a x es la pendiente. Hecho en general, da ', m, ' = −A/B.'],
              ecuacion: [m, ' = −', { frac: ['A', 'B'] }] },
            { tipo: 'cuentas', texto: 'Se reemplazan los coeficientes, con su signo.', ecuacion: [m, ' = −', { frac: [f(Av), f(Bv)] }, ` = ${fr(-Av, Bv)}`] },
            { tipo: 'sentido', texto: `Comprueba con dos puntos: con x = 0, y = ${y0c}; con x = ${Math.abs(Bv)}, y = ${y1c}. Sube ${sube} en ${Math.abs(Bv)} paso${Math.abs(Bv) === 1 ? '' : 's'}: ${fr(-Av * Math.abs(Bv), Bv * Math.abs(Bv))} por paso.` },
          ],
          respuesta: [m, ` = ${fr(-Av, Bv)}`],
        };
      },
    },
    ahoraTu: {
      voz: 'Escribe primero la forma punto-pendiente.',
      generar(sem) {
        const rr = azar(sem), mv = rr.sg() * rr.ent(1, 4), x0 = rr.ent(-4, 4) || 2, y0 = rr.ent(-4, 4), bv = y0 - mv * x0;
        const ec = (mm, bb) => `y = ${mm === 1 ? '' : mm === -1 ? '−' : f(mm)}x${bb ? ` ${bb < 0 ? '−' : '+'} ${f(Math.abs(bb))}` : ''}`;
        if (sem % 2 === 0) {
          return {
            pregunta: [`Una recta tiene pendiente ${f(mv)} y pasa por ${P(x0, y0)}. ¿Cuál es su ecuación?`],
            opciones: opciones(ec(mv, bv), [
              { id: 'b', valor: ec(mv, y0), error: 'ECU-B-PUNTO', siFuera: `${f(y0)} es la y del punto cuando x = ${f(x0)}; b es el corte con el eje y, en x = 0.` },
              { id: 'signo', valor: ec(mv, y0 + mv * x0), error: 'ECU-SIGNO', siFuera: 'La forma punto-pendiente está bien; al despejar, el signo de m·x₀ cambió.' },
              { id: 'invierte', valor: ec(mv, x0 - mv * y0), error: 'ECU-INVIERTE', siFuera: 'Se cambiaron la x y la y del punto al reemplazar.' },
            ], x => x),
            solucion: { texto: 'Punto-pendiente y después se despeja y.', ecuacion: [`${menos('y', y0)} = ${f(mv)}(${menos('x', x0)})  ⇒  ${ec(mv, bv)}`] },
          };
        }
        const Av = mv, Bv = rr.uno([1, 2, 3]) * rr.sg(), Cv = rr.ent(-6, 6);
        return {
          pregunta: [`¿Cuál es la pendiente de la recta ${f(Av)}x ${Bv < 0 ? '−' : '+'} ${f(Math.abs(Bv))}y ${Cv < 0 ? '−' : '+'} ${f(Math.abs(Cv))} = 0?`],
          opciones: opciones(fr(-Av, Bv), [
            { id: 'sin-signo', valor: fr(Av, Bv), error: 'ECU-M-GENERAL', siFuera: 'Dividir A entre B está bien; al despejar y aparece un signo menos: m = −A/B.' },
            { id: 'invierte', valor: fr(-Bv, Av), error: 'PEND-INVERSA', siFuera: 'Los coeficientes son los correctos, pero invertidos: m = −A/B.' },
            { id: 'A', valor: f(Av), error: 'ECU-M-GENERAL', siFuera: 'El coeficiente de x es la pendiente solo si el de y es −1.' },
          ], x => x),
          solucion: { texto: 'Se despeja y: la pendiente queda −A/B.', ecuacion: [m, ' = −', { frac: [f(Av), f(Bv)] }, ` = ${fr(-Av, Bv)}`] },
        };
      },
    },
  };

  // ---------- Idea 6: paralelas, perpendiculares y distancia a una recta ----------
  // Cambia: la pendiente m₂ de una segunda recta. · Permanece: la recta fija de pendiente 1/2.
  // Progresa: el producto m₁·m₂ y el ángulo entre las rectas. · Se reserva: la distancia de un punto a una recta,
  // que se mide por la perpendicular (la predicción). · Debe verse: el segmento más corto forma 90° con la recta.
  const M1 = 0.5;
  const entre = m2 => { const a = Math.abs(Math.atan(m2) - Math.atan(M1)) * GRA; return Math.min(a, 180 - a); };
  const RECTA34 = { x: [-1, 5], y: [-1, 4.4] };
  const dos6 = v => plano({ extra: {
    segmentos: [recta(M1, 1, VEN, { grosor: 'contorno' }), recta(v.m, -2, VEN, { color: 'o' })],
    puntos: [{ x: 0, y: -2 }, { x: 1.5, y: 1.5 * v.m - 2, color: 'o' }],
    alt: `Recta fija de pendiente 1/2 y recta naranja de pendiente ${f(v.m)}: forman ${f(entre(v.m), 1)} grados`,
  } });
  const perpendicular = {
    id: 'paralelas-perpendiculares',
    titulo: 'Paralelas, perpendiculares y distancia',
    temas: ['Paralelas, perpendiculares y distancia a una recta'],
    pieza: 'trig-plano',
    // Lee (fase 2): qué son paralelas y perpendiculares; no dice cómo se mide la distancia a una recta (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Rieles y esquinas', texto: 'Los dos rieles del tren que llega a Juliaca nunca se cruzan: son paralelos. Dos calles que forman una esquina en escuadra son perpendiculares: se cortan formando 90°.' },
        { titulo: 'Dos rectas, dos pendientes', texto: ['Cada recta tiene su pendiente. En el juego hay dos: la gris, fija, con ', sub(m, '1'), ' = 1/2, y la naranja, con ', sub(m, '2'), ', que tú cambias.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Busca primero cuándo las dos rectas no se cortan y después cuándo forman 90°. En cada caso, mira el producto ', sub(m, '1'), ' · ', sub(m, '2'), ' que da la lectura.'] },
      ],
    },
    juega: {
      consigna: 'La recta gris tiene pendiente 1/2. Elige la pendiente m₂ de la naranja y busca cuándo son paralelas y cuándo forman 90°.',
      voz: 'Mira el producto de las pendientes cuando forman 90°.',
      controles: [{ id: 'm', etiqueta: 'm₂', color: 'c-o', min: -3, max: 3, paso: 0.5, inicio: 2, decimales: 1 }],
      dibujo: v => ({ datos: dos6(v), estado: {} }),
      lectura: v => [sub(m, '1'), ' · ', sub(m, '2'), ` = ${f(M1 * v.m)} · ángulo ≈ ${f(entre(v.m), 1)}°`],
      minimo: 3,
      // Se arrastra un punto de la recta naranja: la recta gira alrededor de su corte (0; −2).
      arrastres: [{ id: 'girar-recta', etiqueta: 'punto de la recta naranja: cambia m₂', color: 'c-o',
        donde: v => aPx(dos6(v), 1.5, 1.5 * v.m - 2),
        mover: (pt, v) => { const q = dePx(dos6(v), pt), ax = Math.abs(q.x) < 0.3 ? (q.x < 0 ? -0.3 : 0.3) : q.x; return { m: (q.y + 2) / ax }; } }],
    },
    predice: {
      pregunta: '¿Cuál es la distancia del origen a la recta 3x + 4y − 10 = 0?',
      voz: 'De todos los caminos hasta la recta, busca el más corto.',
      opciones: [
        { id: 'c', texto: '2', correcta: true },
        { id: 'norma', texto: '10', error: 'DIST-SIN-NORMA', siFuera: '|−10| es el comienzo correcto; falta dividir entre √(3² + 4²) = 5.' },
        { id: 'coef', texto: `10/7 ≈ ${f(10 / 7)}`, error: 'DIST-SUMA-COEF', siFuera: 'Dividir 10 está bien; entre √(3² + 4²) = 5, no entre 3 + 4.' },
        { id: 'corte', texto: '2,5', error: 'DIST-CORTE', siFuera: '2,5 es el camino vertical hasta el corte con el eje y. El más corto es perpendicular.' },
      ],
      dibujo: { datos: plano({ ventana: RECTA34, extra: { segmentos: [recta(-0.75, 2.5, RECTA34, { grosor: 'contorno' })], puntos: [{ x: 0, y: 0, rotulo: 'O', lado: 'so' }], alt: 'Recta 3x + 4y − 10 = 0 y el origen' } }), estado: {} },
      revelar: { datos: plano({ ventana: RECTA34, extra: { segmentos: [recta(-0.75, 2.5, RECTA34, { grosor: 'contorno' }), { de: [0, 0], a: [1.2, 1.6], color: 'd', rotulo: 'd = 2' }, { de: [0, 0], a: [0, 2.5], discontinua: true }], rotulos: [{ x: -0.45, y: 1.25, texto: '2,5' }], puntos: [{ x: 0, y: 0, rotulo: 'O', lado: 'so' }, { x: 1.2, y: 1.6, color: 'd', rotulo: 'H', lado: 'ne' }], alt: 'El camino perpendicular del origen a la recta mide 2; el vertical, 2,5' } }), estado: {} },
      coincide: 'Coincide: el camino perpendicular mide 2, menos que cualquier otro.',
      noCoincide: 'Revisemos: el segmento verde, perpendicular a la recta, mide 2.',
    },
    // Hallazgo 9: el juego compara dos rectas; «Mira» pasa a la distancia punto-recta de la predicción, que se
    // mide justo por la perpendicular que el alumno buscó al jugar. Misma pieza, otro caso.
    mira: {
      datos: plano({ ventana: RECTA34, extra: {
        segmentos: [recta(-0.75, 2.5, RECTA34, { grosor: 'contorno' }), { de: [0, 0], a: [0, 2.5], discontinua: true, rotulo: '2,5', desde: 1, hasta: 1 }, { de: [0, 0], a: [10 / 3, 0], discontinua: true, rotulo: '3,33', desde: 1, hasta: 1 }, { de: [0, 0], a: [1.2, 1.6], color: 'd', rotulo: 'd = 2', desde: 2 }],
        puntos: [{ x: 0, y: 0, rotulo: 'O', lado: 'so' }, { x: 1.2, y: 1.6, color: 'd', rotulo: 'H(1,2; 1,6)', lado: 'ne', desde: 2 }],
        alt: 'Del origen a la recta 3x + 4y = 10: los caminos por los ejes miden 2,5 y 3,33; el perpendicular, 2',
      } }),
      voz: 'Compara varios caminos; el perpendicular gana.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Hay muchos caminos del origen a la recta; aquí, dos por los ejes.', ecuacion: ['2,5 y ', { frac: ['10', '3'] }] },
        { estado: { corte: 2 }, texto: 'El más corto es perpendicular a la recta, de pendiente 4/3.', ecuacion: [sub(m, '1'), ' · ', sub(m, '2'), ' = −', { frac: ['3', '4'] }, ' · ', { frac: ['4', '3'] }, ' = −1'] },
        { estado: { corte: 2 }, texto: 'Llega a H = (1,2; 1,6), a distancia 2 del origen.', ecuacion: [d, ' = ', { raiz: ['1,2² + 1,6²'] }, ' = 2'] },
        { estado: { corte: 2 }, texto: 'La fórmula hace esa cuenta de una vez.', ecuacion: [d, ' = ', { frac: [{ abs: ['3 · 0 + 4 · 0 − 10'] }, { raiz: ['3² + 4²'] }] }, ' = ', { frac: ['10', '5'] }, ' = 2'] },
      ],
    },
    regla: {
      texto: 'Las paralelas tienen la misma pendiente; las perpendiculares, pendientes cuyo producto es −1. La distancia de un punto a una recta se mide por la perpendicular.',
      ecuacion: [{ llave: [sub(m, '1'), ' = ', sub(m, '2')], nota: 'paralelas', color: 'c-o' }, '   ·   ', { llave: [sub(m, '1'), ' · ', sub(m, '2'), ' = −1'], nota: 'perpendiculares', color: 'c-o' }, '   ·   ', d, ' = ', { frac: [{ abs: ['A', sub('x', '0'), ' + B', sub('y', '0'), ' + C'] }, { raiz: [{ sup: ['A', '2'] }, ' + ', { sup: ['B', '2'] }] }] }],
      condicion: 'm₁·m₂ = −1 vale si ninguna es vertical. Una horizontal y una vertical también son perpendiculares.',
      voz: 'Perpendicular: invierte y cambia el signo.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (distancia a una recta, perpendicular a una horizontal,
    // o pendiente paralela o perpendicular), con otra semilla.
    resuelve: {
      generar(sem) {
        const rr = azar(sem + 900), tipo = (sem + 1) % 3;
        if (tipo === 2) {
          const [a0, b0, c0] = rr.uno([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
          const x0 = rr.ent(-3, 3), y0 = rr.ent(-3, 3), dist = rr.ent(1, 4), sg = rr.sg();
          const Cv = sg * dist * c0 - a0 * x0 - b0 * y0;
          const valor = a0 * x0 + b0 * y0 + Cv, nume = Math.abs(valor), dv = nume / Math.hypot(a0, b0);
          // Pie de la perpendicular: H = P − valor/(A² + B²) · (A, B). La recta, con y = −(A x + C)/B.
          const t = valor / (a0 * a0 + b0 * b0), hx = x0 - t * a0, hy = y0 - t * b0;
          const vd = ventanaDe([[x0, y0], [hx, hy]], 2.5);
          const ectxt = `${a0}x + ${b0}y ${Cv < 0 ? '−' : '+'} ${f(Math.abs(Cv))} = 0`;
          const dib = conPie => ({ datos: plano({ ventana: vd.ventana, numeros: vd.numeros, extra: {
            segmentos: [recta(-a0 / b0, -Cv / b0, vd.ventana, { grosor: 'contorno' })].concat(conPie ? [{ de: [x0, y0], a: [hx, hy], color: 'd', rotulo: `d = ${f(dv)}` }] : []),
            puntos: [{ x: x0, y: y0, rotulo: P(x0, y0), lado: 'so' }].concat(conPie ? [{ x: hx, y: hy, color: 'd', rotulo: 'H', lado: 'ne' }] : []),
            alt: conPie ? `El camino perpendicular de ${P(x0, y0)} a la recta mide ${f(dv)}` : `Recta ${ectxt} y el punto ${P(x0, y0)}`,
          } }), estado: {} });
          return {
            enunciado: [`¿Cuál es la distancia del punto ${P(x0, y0)} a la recta ${ectxt}?`],
            dibujo: dib(false),
            pasos: [
              { tipo: 'pide', texto: ['Piden la distancia ', d, ' del punto a la recta: el camino más corto entre los dos.'] },
              { tipo: 'datos', texto: 'El punto y los tres coeficientes de la recta.', ecuacion: [`${P(x0, y0)}`, '   ·   ', `A = ${a0}, B = ${b0}, C = ${f(Cv)}`] },
              { tipo: 'regla', texto: 'La distancia se mide por la perpendicular. La fórmula reemplaza el punto en la ecuación y divide entre la raíz de A² + B².',
                ecuacion: [d, ' = ', { frac: [{ abs: ['A', sub('x', '0'), ' + B', sub('y', '0'), ' + C'] }, { raiz: [{ sup: ['A', '2'] }, ' + ', { sup: ['B', '2'] }] }] }] },
              { tipo: 'cuentas', texto: 'Arriba, el punto reemplazado en la ecuación; abajo, la raíz de los cuadrados.',
                ecuacion: [d, ' = ', { frac: [`|${a0} · ${par(x0)} + ${b0} · ${par(y0)} ${Cv < 0 ? '−' : '+'} ${f(Math.abs(Cv))}|`, { raiz: [`${a0}² + ${b0}²`] }] }, ' = ', { frac: [f(nume), f(Math.hypot(a0, b0))] }, ` = ${f(dv)}`],
                dibujo: dib(true) },
              { tipo: 'sentido', texto: `El camino vertical del punto hasta la recta mide ${fr(nume, b0)} ≈ ${f(nume / b0)}. El perpendicular, ${f(dv)}, es más corto, como debe ser.` },
            ],
            respuesta: [d, ` = ${f(dv)}`],
          };
        }
        if (tipo === 0 && sem % 4 === 3) {
          const yk = rr.ent(-4, 4), px = rr.ent(-4, 4), py = yk + rr.sg() * rr.ent(1, 2);
          const dib = conPerp => ({ datos: plano({ extra: {
            segmentos: [recta(0, yk, VEN, { grosor: 'contorno' })].concat(conPerp ? [recta(null, px, VEN, { color: 'o' })] : []),
            puntos: [{ x: px, y: py, rotulo: P(px, py), lado: 'e' }].concat(conPerp ? [{ x: px, y: yk, color: 'o' }] : []),
            alt: conPerp ? `Recta horizontal y = ${f(yk)} y su perpendicular vertical x = ${f(px)}` : `Recta horizontal y = ${f(yk)} y el punto ${P(px, py)}`,
          } }), estado: {} });
          return {
            enunciado: [`Una recta es horizontal: y = ${f(yk)}. ¿Cómo es la recta perpendicular a ella que pasa por ${P(px, py)}?`],
            dibujo: dib(false),
            pasos: [
              { tipo: 'pide', texto: 'Piden la recta que corta a la horizontal formando 90° y pasa por el punto dado.' },
              { tipo: 'datos', texto: `La recta dada no sube ni baja: su pendiente es 0. El punto es ${P(px, py)}.`, ecuacion: [sub(m, '1'), ' = 0'] },
              { tipo: 'regla', texto: 'La regla de invertir y cambiar el signo vale si la pendiente no es 0. Con pendiente 0, la perpendicular es vertical.' },
              { tipo: 'cuentas', texto: 'Una recta vertical tiene la misma x en todos sus puntos: la del punto dado.', ecuacion: [`x = ${f(px)}`], dibujo: dib(true) },
              { tipo: 'sentido', texto: `x = ${f(px)} pasa por ${P(px, py)} y corta a y = ${f(yk)} en ${P(px, yk)}, en escuadra.` },
            ],
            respuesta: [`x = ${f(px)}, una recta vertical`],
          };
        }
        const p = rr.sg() * rr.ent(1, 4), q = rr.ent(1, 4), dada = fr(p, q), esPar = tipo === 0, m2 = esPar ? p / q : -q / p;
        const m2txt = esPar ? dada : fr(-q, p);
        const dib = { datos: plano({ extra: {
          segmentos: [recta(p / q, 1, VEN, { grosor: 'contorno' }), recta(m2, -2, VEN, { color: 'o' })],
          alt: `Recta gris de pendiente ${dada} y recta naranja ${esPar ? 'paralela' : 'perpendicular'}, de pendiente ${m2txt}`,
        } }), estado: {} };
        return {
          enunciado: [`Una recta tiene pendiente ${dada}. ¿Qué pendiente tiene una recta ${esPar ? 'paralela' : 'perpendicular'} a ella?`],
          pasos: [
            { tipo: 'pide', texto: ['Piden la pendiente ', sub(m, '2'), ` de una recta ${esPar ? 'paralela' : 'perpendicular'} a la dada.`] },
            { tipo: 'datos', texto: 'La pendiente de la recta dada.', ecuacion: [sub(m, '1'), ` = ${dada}`] },
            { tipo: 'regla', texto: esPar ? 'Las paralelas tienen la misma pendiente: suben lo mismo por cada paso.' : 'Las perpendiculares tienen pendientes cuyo producto es −1: se invierte la pendiente y se le cambia el signo.',
              ecuacion: esPar ? [sub(m, '1'), ' = ', sub(m, '2')] : [sub(m, '1'), ' · ', sub(m, '2'), ' = −1'] },
            { tipo: 'cuentas', texto: esPar ? 'Se copia la pendiente.' : 'Se invierte y se cambia el signo.',
              ecuacion: esPar ? [sub(m, '2'), ` = ${dada}`] : [`${dada} · `, sub(m, '2'), ' = −1  ⇒  ', sub(m, '2'), ` = ${m2txt}`], dibujo: dib },
            { tipo: 'sentido', texto: esPar ? ['Comprueba: ', sub(m, '1'), ' − ', sub(m, '2'), ` = ${f(p / q - m2)}: suben lo mismo y nunca se cortan.`] : ['Comprueba: ', sub(m, '1'), ' · ', sub(m, '2'), ` = ${dada} · ${m2txt.startsWith('−') ? `(${m2txt})` : m2txt} = ${fr(-p * q, q * p)}, como pide la regla.`] },
          ],
          respuesta: [sub(m, '2'), ` = ${m2txt}`],
        };
      },
    },
    ahoraTu: {
      voz: 'Primero la pendiente de la recta dada; después la que se pide.',
      generar(sem) {
        const rr = azar(sem), tipo = sem % 3;
        if (tipo === 2) {
          const [a0, b0, c0] = rr.uno([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
          const x0 = rr.ent(-3, 3), y0 = rr.ent(-3, 3), dist = rr.ent(1, 4), sg = rr.sg();
          const Cv = sg * dist * c0 - a0 * x0 - b0 * y0;
          const nume = Math.abs(a0 * x0 + b0 * y0 + Cv);
          return {
            pregunta: [`¿Cuál es la distancia del punto ${P(x0, y0)} a la recta ${a0}x + ${b0}y ${Cv < 0 ? '−' : '+'} ${f(Math.abs(Cv))} = 0?`],
            opciones: opciones(dist, [
              { id: 'norma', valor: nume, error: 'DIST-SIN-NORMA', siFuera: `|${nume}| está bien; falta dividir entre √(A² + B²) = ${c0}.` },
              { id: 'coef', valor: Math.round(nume / (a0 + b0) * 100) / 100, error: 'DIST-SUMA-COEF', siFuera: `Dividir ${nume} está bien; entre √(A² + B²) = ${c0}, no entre A + B.` },
              { id: 'origen', valor: Math.round(Math.abs(Cv) / c0 * 100) / 100, error: 'DIST-CORTE', siFuera: 'Eso mide la distancia desde el origen. Hay que reemplazar el punto dado.' },
            ], x => f(x)),
            solucion: { texto: 'Se reemplaza el punto y se divide entre √(A² + B²).', ecuacion: [d, ' = ', { frac: [`|${a0}(${f(x0)}) + ${b0}(${f(y0)}) ${Cv < 0 ? '−' : '+'} ${f(Math.abs(Cv))}|`, `${c0}`] }, ` = ${dist}`] },
          };
        }
        const p = rr.sg() * rr.ent(1, 4), q = rr.ent(1, 4);
        if (tipo === 0 && sem % 4 === 0) {
          return {
            pregunta: ['Una recta es horizontal: y = 3. ¿Cómo es la recta perpendicular a ella que pasa por (2; 5)?'],
            opciones: [
              { id: 'c', texto: 'x = 2, una recta vertical', correcta: true },
              { id: 'horizontal', texto: 'y = 5', error: 'PAR-PERP', siFuera: 'y = 5 pasa por el punto, pero es paralela a y = 3, no perpendicular.' },
              { id: 'formula', texto: 'Su pendiente es −1/0', error: 'PERP-HORIZONTAL', siFuera: '−1/m vale si m ≠ 0. Con m = 0 no se divide: la perpendicular es vertical.' },
              { id: 'menos', texto: 'y = −x + 7', error: 'PERP-SIGNO', siFuera: 'Esa recta pasa por (2; 5), pero forma 45° con la horizontal, no 90°.' },
            ],
            solucion: { texto: 'La perpendicular a una horizontal es vertical: x = constante.', ecuacion: ['x = 2'] },
          };
        }
        const dada = fr(p, q), par = tipo === 0;
        return {
          pregunta: [`Una recta tiene pendiente ${dada}. ¿Qué pendiente tiene una recta ${par ? 'paralela' : 'perpendicular'} a ella?`],
          opciones: opciones(par ? dada : fr(-q, p), (par ? [
            { id: 'perp', valor: fr(-q, p), error: 'PAR-PERP', siFuera: 'Invertir y cambiar el signo da la perpendicular. Una paralela conserva la pendiente.' },
            { id: 'signo', valor: fr(-p, q), error: 'PERP-SIGNO', siFuera: 'Cambiar el signo da otra dirección. Las paralelas tienen la misma pendiente.' },
          ] : [
            { id: 'inversa', valor: fr(q, p), error: 'PERP-INVERSA', siFuera: 'Invertir está bien; también cambia el signo: el producto debe dar −1.' },
            { id: 'signo', valor: fr(-p, q), error: 'PERP-SIGNO', siFuera: 'Cambiar el signo está bien; también se invierte: el producto debe dar −1.' },
            { id: 'par', valor: dada, error: 'PAR-PERP', siFuera: 'La misma pendiente da una paralela, no una perpendicular.' },
          ]), x => x),
          solucion: { texto: par ? 'Las paralelas tienen la misma pendiente.' : 'Se invierte y se cambia el signo: el producto da −1.', ecuacion: par ? [sub(m, '2'), ` = ${dada}`] : [`${dada} · `, sub(m, '2'), ' = −1  ⇒  ', sub(m, '2'), ` = ${fr(-q, p)}`] },
        };
      },
    },
  };

  // ---------- Laboratorio ----------
  // Mesa 1: dos puntos libres en los cuatro cuadrantes: distancia, pendiente (también la vertical) y punto medio.
  const VLAB = { x: [-6, 7.5], y: [-6, 6] };     // más espacio a la derecha para los rótulos de Δy
  // Distancia AB de la mesa 1 y distancia de P a la recta de la mesa 2: las usan dibujo, lectura y retos.
  const distAB = v => Math.hypot(v.x2 - v.x1, v.y2 - v.y1);
  const pendAB = v => (v.x2 === v.x1 ? null : (v.y2 - v.y1) / (v.x2 - v.x1));
  const distRP = v => Math.abs(v.m * v.px - v.py + v.b) / Math.hypot(1, v.m);
  const casi = (x, y) => Math.abs(x - y) < 1e-9;
  function dosPuntos(v) {
    const ax = v.x2 - v.x1, ay = v.y2 - v.y1, mx = (v.x1 + v.x2) / 2, my = (v.y1 + v.y2) / 2;
    const linea = ax === 0 && ay === 0 ? [] : [recta(ax === 0 ? null : ay / ax, ax === 0 ? v.x1 : v.y1 - (ay / ax) * v.x1, VLAB, { color: 'o', grosor: 'contorno', discontinua: true })];
    return plano({ ventana: VLAB, extra: {
      segmentos: linea.concat([
        { de: [v.x1, v.y1], a: [v.x2, v.y1], color: 'i', rotulo: ax ? `Δx = ${f(ax)}` : '' },
        { de: [v.x2, v.y1], a: [v.x2, v.y2], color: 'h', rotulo: ay ? `Δy = ${f(ay)}` : '' },
        { de: [v.x1, v.y1], a: [v.x2, v.y2], color: 'd' },
      ]),
      puntos: [{ x: v.x1, y: v.y1, rotulo: 'A', lado: 'so' }, { x: v.x2, y: v.y2, rotulo: 'B', lado: 'ne' }, { x: mx, y: my, color: 'd', rotulo: 'M', lado: 'no' }],
      alt: `A ${P(v.x1, v.y1)} y B ${P(v.x2, v.y2)}: distancia ${f(distAB(v))}, punto medio ${P(mx, my)}`,
    } });
  }
  // Mesa 2: una recta y un punto: el pie de la perpendicular H y la distancia d (y el caso d = 0).
  const pasoLab = v => (Math.abs(2 * v.m + v.b) <= 5.5 ? 2 : 1);
  function rectaPunto(v) {
    const t = (v.px + (v.py - v.b) * v.m) / (1 + v.m * v.m), hx = t, hy = v.b + v.m * t;
    const dd = distRP(v);
    return plano({ extra: {
      segmentos: [recta(v.m, v.b, VEN, { color: 'o' })].concat(dd > 1e-9 ? [{ de: [v.px, v.py], a: [hx, hy], color: 'd', rotulo: `d ≈ ${f(dd)}` }] : []),
      puntos: [{ x: 0, y: v.b }, { x: pasoLab(v), y: v.m * pasoLab(v) + v.b, color: 'o' }, { x: hx, y: hy, color: 'd', rotulo: 'H', lado: 'se', abierto: true }, { x: v.px, y: v.py, rotulo: 'P', lado: 'ne' }],
      alt: `Recta ${ecRecta(v.m, v.b)} y punto P ${P(v.px, v.py)}: distancia ${f(dd)} por la perpendicular`,
    } });
  }
  // Mesa 3: tres vértices libres: el determinante con su signo (sentido de recorrido), el área y el baricentro.
  const triLab = v => [[v.ax, v.ay], [v.bx, v.by], [v.cx, v.cy]];
  function triLibre(v) {
    const pts = triLab(v), g = [(v.ax + v.bx + v.cx) / 3, (v.ay + v.by + v.cy) / 3];
    return triangulo(pts, { puntos: pts.map((q, k) => ({ x: q[0], y: q[1], rotulo: 'PQR'[k], lado: ['so', 'n', 'e'][k] })).concat([{ x: g[0], y: g[1], color: 'o', rotulo: 'G', lado: 's' }]),
      alt: `Triángulo ${pts.map(q => P(q[0], q[1])).join(', ')}: área ${f(Math.abs(det(...pts)) / 2)}` });
  }
  const manijaPunto = (id, etiqueta, dib, kx, ky) => ({ id, etiqueta,
    donde: v => aPx(dib(v), v[kx], v[ky]),
    mover: (pt, v) => { const q = dePx(dib(v), pt); return { [kx]: q.x, [ky]: q.y }; } });
  const coord = (id, etiqueta, inicio) => ({ id, etiqueta, min: -5, max: 5, paso: 1, inicio, decimales: 0 });
  // Mesa «La pendiente en cinco lugares» (Mesa 7, 22 dic 2026; docs/3d.md): m = Δy ÷ Δx = tan θ en un teleférico, una
  // escalera eléctrica (con su pasamanos paralelo), un tobogán, una carretera con señal de porcentaje y dos vigas
  // perpendiculares. Todo sale de nucleo/recta3d.js (pieza trig-pendiente-3d): la figura, la lectura y los retos usan el
  // mismo número. Al girar, la inclinación aparente cambia y m no. Lo que se mueve va a paso parejo: no es dinámica.
  const LUGARES = [{ valor: 'teleferico', texto: 'Teleférico' }, { valor: 'escalera', texto: 'Escalera eléctrica' }, { valor: 'tobogan', texto: 'Tobogán' },
    { valor: 'carretera', texto: 'Carretera' }, { valor: 'vigas', texto: 'Vigas del techo' }];
  const r3 = v => recta3d().escena(v);
  const mesaPendiente3d = {
    id: 'pendiente-3d', titulo: 'La pendiente en cinco lugares', pieza: 'trig-pendiente-3d',
    // La consigna da la escala de los dos lugares donde un paso del control no vale 1 m (22 dic, auditoría del laboratorio).
    // Que la cabina y el auto van agrandados lo dice la figura al tocarlos; el aviso de la vista desde atrás, la pieza.
    consigna: 'Cambia Δx y Δy. Un paso vale 100 m en el teleférico; en la carretera, 10 m de avance y 1 m de subida.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: LUGARES, inicio: 'teleferico' },
      { id: 'dx', etiqueta: 'Δx', color: 'c-i', min: 0, max: 6, paso: 1, inicio: 5, decimales: 0 },
      { id: 'dy', etiqueta: 'Δy', color: 'c-h', min: -4, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 't', etiqueta: 'Recorrido', min: 0, max: 1, paso: 0.01, inicio: 0, decimales: 2, auto: { velocidad: 0.16, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: r3(v).datos, estado: {} }),
    lectura: v => {
      const r = r3(v);
      if (r.punto) return ['Sin avance ni subida no hay recta: es un punto'];
      // La vertical se describe y no se resuelve: si hay o no pendiente lo pregunta la Predice de la idea «pendiente».
      if (r.m === null) return [dx, ' = 0: la recta es vertical y ', th, ' = 90°'];
      if (r.caso === 'carretera') return [m, ` = ${f(r.subida)} ÷ ${f(r.avance)} ${casi(r.m * 1e4, Math.round(r.m * 1e4)) ? '=' : '≈'} ${f(r.m, 4)}: ${f(Math.abs(r.porcentaje), 0)} %${r.m < 0 ? ' de bajada' : r.m > 0 ? ' de subida' : ', plana'}`];
      if (r.caso === 'vigas') return r.m2 === null ? ['Una viga horizontal y otra vertical: 90° entre ellas'] : [sub(m, '1'), ' · ', sub(m, '2'), ` = ${fr(v.dy, v.dx)} · ${fr(-v.dx, v.dy).replace(/^(−.*)$/, '($1)')} = ${f(r.m * r.m2)}`];
      // En la escalera eléctrica la figura rotula m₁ (la escalera) y m₂ (el pasamanos): la lectura usa el mismo nombre.
      // En el teleférico la figura rotula en metros (un paso, 100 m): la lectura muestra esa misma división.
      return [r.caso === 'escalera' ? sub(m, '1') : m, ' = ', dy, ' ÷ ', dx, ` = ${r.caso === 'teleferico' && v.dy ? `${f(r.subida)} ÷ ${f(r.avance)} = ` : ''}${fr(v.dy, v.dx)} ${casi(r.theta, Math.round(r.theta)) ? '=' : '≈'} tan ${f(r.theta, 0)}°`];
    },
    // Retos: m, m2 y porcentaje son los de nucleo/recta3d.js, los mismos que dibuja la pieza.
    invitaciones: [
      { texto: 'Haz que el cable del teleférico suba tanto como avanza.',
        logrado: v => v.caso === 'teleferico' && r3(v).m !== null && casi(r3(v).m, 1),
        bien: 'Sube 1 por cada 1 que avanza: m = 1 y θ = 45°.', pista: 'Iguala Δx y Δy.' },
      { texto: 'En el tobogán, consigue una pendiente de −0,5.',
        logrado: v => v.caso === 'tobogan' && r3(v).m !== null && casi(r3(v).m, -0.5),
        bien: 'Baja 1 por cada 2 que avanza: m es negativa y θ, obtuso.', pista: 'Δy tiene que ser negativa y medir la mitad que Δx.' },
      // Reto 3 (22 dic): antes pedía «una recta que no tenga pendiente» y explicaba por qué: era la respuesta de la Predice
      // de la idea «pendiente». Ahora pide armar la vertical donde es creíble y deja la división al alumno. Misma posición.
      { texto: 'En las vigas del techo, pon la primera viga vertical, como un poste.',
        logrado: v => { const r = r3(v); return v.caso === 'vigas' && r.m === null && !r.punto; },
        bien: 'La viga sube sin avanzar. Intenta dividir Δy entre Δx con esos números.', pista: 'Lleva Δx a 0 y deja Δy distinta de 0.' },
      { texto: 'Haz que la señal de la carretera marque 10 %, de subida o de bajada.',
        logrado: v => v.caso === 'carretera' && r3(v).m !== null && casi(Math.abs(r3(v).m), 0.1),
        bien: 'La altura cambia 10 m por cada 100 m de avance.', pista: 'Cada paso de Δx son 10 m y cada paso de Δy, 1 m.' },
      { texto: 'Haz que la segunda viga del techo tenga pendiente −2.',
        logrado: v => v.caso === 'vigas' && r3(v).m2 !== null && casi(r3(v).m2, -2),
        bien: 'La primera tiene pendiente 1/2: en rectas perpendiculares, el producto de pendientes es −1.', pista: 'La primera viga tiene que subir 1 por cada 2 que avanza.' },
      { texto: 'Guarda dos casos con distinto Δx y la misma pendiente, que no sea 0.',
        logrado: (v, gs) => gs.some(a => gs.some(b => a.dx !== b.dx && r3(a).m && r3(b).m && casi(r3(a).m, r3(b).m))),
        bien: 'La pendiente no depende del largo: solo de cuánto sube por cada paso que avanza.', pista: 'Duplica Δx y también Δy.' },
    ],
  };
  const laboratorio = [
    mesaPendiente3d,
    {
      id: 'dos-puntos', titulo: 'Dos puntos en cualquier cuadrante', pieza: 'trig-plano',
      consigna: 'Arrastra A y B por los cuatro cuadrantes. Mira cómo cambian la distancia, la pendiente y el punto medio.',
      controles: [coord('x1', 'x de A', -3), coord('y1', 'y de A', -2), coord('x2', 'x de B', 3), coord('y2', 'y de B', 4)],
      dibujo: v => ({ datos: dosPuntos(v), estado: {} }),
      lectura: v => {
        const ax = v.x2 - v.x1, ay = v.y2 - v.y1;
        // Con A y B en la misma vertical se muestra Δx = 0 y no se dice qué pasa con m (lo pregunta la Predice de «pendiente»).
        return [d, ` ≈ ${f(distAB(v))} · `, ...(ax ? [m, ` = ${fr(ay, ax)}`] : [dx, ' = 0']), ` · M = ${P((v.x1 + v.x2) / 2, (v.y1 + v.y2) / 2)}`];
      },
      // Retos: distAB y pendAB son las cuentas de dosPuntos (el segmento verde y la recta naranja).
      invitaciones: [
        { texto: 'Pon A y B en la misma vertical, a 4 unidades de distancia.',
          logrado: v => v.x1 === v.x2 && pendAB(v) === null && casi(distAB(v), 4),
          bien: 'El avance Δx vale 0: la distancia es el tamaño de Δy.' },
        { texto: 'Deja A y B a distancia 5 exacta, sin alinearlos en la cuadrícula.',
          logrado: v => v.x1 !== v.x2 && v.y1 !== v.y2 && casi(distAB(v), 5),
          bien: 'Avance 3 y subida 4, o al revés: Pitágoras da 5 exactos.' },
        { texto: 'Haz que el punto medio M caiga en el origen.',
          logrado: v => v.x1 + v.x2 === 0 && v.y1 + v.y2 === 0 && distAB(v) > 0,
          bien: 'A y B quedaron opuestos respecto al origen: cada coordenada cambió de signo.' },
        { texto: 'Pon A y B lo más lejos posible uno del otro.',
          logrado: v => casi(distAB(v), distAB({ x1: -5, y1: -5, x2: 5, y2: 5 })),
          bien: `En esquinas opuestas: √(10² + 10²) ≈ ${f(distAB({ x1: -5, y1: -5, x2: 5, y2: 5 }))}, la diagonal del tablero.` },
        { texto: 'Guarda dos casos con la misma distancia y distinta pendiente.',
          logrado: (v, gs) => gs.some(a => gs.some(b => casi(distAB(a), distAB(b)) && distAB(a) > 0 && pendAB(a) !== pendAB(b))),
          bien: 'Misma distancia, otra inclinación: d no dice hacia dónde va la recta.' },
      ],
      arrastres: [manijaPunto('punto-a', 'punto A', dosPuntos, 'x1', 'y1'), manijaPunto('punto-b', 'punto B', dosPuntos, 'x2', 'y2')],
    },
    {
      id: 'recta-y-punto', titulo: 'El camino más corto', pieza: 'trig-plano',
      consigna: 'Mueve el punto P, el corte y la inclinación de la recta. El segmento verde es perpendicular: el camino más corto hasta ella.',
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-o', min: -3, max: 3, paso: 0.5, inicio: 0.5, decimales: 1 },
        { id: 'b', etiqueta: 'b', min: -3, max: 3, paso: 1, inicio: -1, decimales: 0 },
        coord('px', 'x de P', -2), coord('py', 'y de P', 3),
      ],
      dibujo: v => ({ datos: rectaPunto(v), estado: {} }),
      lectura: v => {
        const dd = distRP(v);
        return [`${ecRecta(v.m, v.b)} · P${P(v.px, v.py)} · `, d, dd > 1e-9 ? ` ≈ ${f(dd)}` : ' = 0: P está en la recta'];
      },
      // Retos: distRP es la cuenta con que rectaPunto dibuja el segmento verde.
      invitaciones: [
        { texto: 'Pon el punto P justo sobre la recta.',
          logrado: v => distRP(v) < 1e-9,
          bien: 'd = 0: P cumple la ecuación y el segmento verde desaparece.' },
        { texto: 'Haz la recta horizontal y deja P a distancia 4 de ella.',
          logrado: v => v.m === 0 && casi(distRP(v), 4),
          bien: 'Con la recta horizontal, la perpendicular es vertical: d es una resta de las y.' },
        { texto: 'Sin mover la recta, lleva P lo más lejos posible de ella.',
          logrado: v => v.m === 0.5 && v.b === -1
            && casi(distRP(v), Math.max(...[[-5, -5], [-5, 5], [5, -5], [5, 5]].map(([x, y]) => distRP({ m: 0.5, b: -1, px: x, py: y })))),
          bien: 'Una esquina del tablero: siempre se mide por la perpendicular, no por los ejes.' },
        { texto: 'Guarda dos rectas paralelas, una a cada lado de P, a la misma distancia.',
          logrado: (v, gs) => gs.some(a => gs.some(c => a.m === c.m && a.b !== c.b && a.px === c.px && a.py === c.py
            && distRP(a) > 1e-9 && casi(distRP(a), distRP(c)))),
          bien: 'Paralelas: misma pendiente. P quedó justo en medio de las dos.' },
      ],
      arrastres: [
        manijaPunto('punto-p', 'punto P', rectaPunto, 'px', 'py'),
        { id: 'inclinar', etiqueta: 'punto de la recta: cambia m', color: 'c-o',
          donde: v => aPx(rectaPunto(v), pasoLab(v), v.m * pasoLab(v) + v.b),
          mover: (pt, v) => ({ m: (dePx(rectaPunto(v), pt).y - v.b) / pasoLab(v) }) },
        { id: 'corte-b', etiqueta: 'corte con el eje y: cambia b',
          donde: v => aPx(rectaPunto(v), 0, v.b),
          mover: (pt, v) => ({ b: dePx(rectaPunto(v), pt).y }) },
      ],
    },
    {
      id: 'triangulo-libre', titulo: 'Tres vértices y el signo', pieza: 'trig-plano',
      consigna: 'Arrastra P, Q y R. El determinante cambia de signo si los recorres al revés; el área no. Prueba ponerlos en línea.',
      controles: [coord('ax', 'x de P', -3), coord('ay', 'y de P', -2), coord('bx', 'x de Q', 0), coord('by', 'y de Q', 4), coord('cx', 'x de R', 4), coord('cy', 'y de R', -1)],
      dibujo: v => ({ datos: triLibre(v), estado: {} }),
      lectura: v => {
        const D = det(...triLab(v));
        return [A, ` = ${f(Math.abs(D) / 2)} · det = ${f(D)} · `, D > 0 ? 'P, Q, R antihorario' : D < 0 ? 'P, Q, R horario' : 'en línea, sin área'];
      },
      // Retos: det es la cuenta con que la lectura da el área y el sentido; el baricentro, el G que dibuja triLibre.
      invitaciones: [
        { texto: 'Pon los tres vértices en línea: el área tiene que dar 0.',
          logrado: v => det(...triLab(v)) === 0,
          bien: 'En línea no hay triángulo: el determinante vale 0 y el área también.' },
        { texto: 'Arma un triángulo de área exacta 6.',
          logrado: v => Math.abs(det(...triLab(v))) / 2 === 6,
          bien: 'Área 6: el determinante vale 12 o −12, según el orden de los vértices.' },
        { texto: 'Recorre P, Q y R en sentido antihorario: haz positivo el determinante.',
          logrado: v => det(...triLab(v)) > 0,
          bien: 'Antihorario, signo positivo. ¿Qué pasa con el área si intercambias Q y R?' },
        { texto: 'Haz que el baricentro G caiga en el origen.',
          logrado: v => v.ax + v.bx + v.cx === 0 && v.ay + v.by + v.cy === 0 && det(...triLab(v)) !== 0,
          bien: 'G promedia los tres vértices: las x suman cero y las y también.' },
      ],
      arrastres: [manijaPunto('vertice-p', 'vértice P', triLibre, 'ax', 'ay'), manijaPunto('vertice-q', 'vértice Q', triLibre, 'bx', 'by'), manijaPunto('vertice-r', 'vértice R', triLibre, 'cx', 'cy')],
    },
  ];

  return {
    unidad: 'trigonometria.recta-en-el-plano',
    version: '0.1.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/recta3d.js', '/nucleo/kit/piezas/trig-pendiente-3d.js'],
    // Laboratorio: la pendiente en cinco lugares en 3D, dos puntos libres (incluida la vertical), recta y punto con la perpendicular (y d = 0), y
    // un triángulo de vértices libres con el signo del determinante (incluidos los vértices en línea).
    laboratorio,
    // Glosario (docs/teoria.md §4d): las palabras que esta unidad estrena en el curso. Distancia, vertical,
    // horizontal y despejar vienen de «Resolución de triángulos rectángulos»; cuadrante, de «Ángulos en posición normal».
    glosario: [
      { termino: 'plano cartesiano', def: 'Plano con dos rectas numeradas que se cruzan en ángulo recto; cada punto queda fijado por dos números.',
        formas: ['plano cartesiano', 'planos cartesianos'], ver: ['coordenadas', 'origen'] },
      { termino: 'coordenadas', def: 'Par de números (x; y) que ubica un punto: cuánto se corre de lado y cuánto sube desde el origen.',
        formas: ['coordenadas', 'coordenada'], ejemplo: '(−2; 3): 2 a la izquierda y 3 hacia arriba.', ver: ['plano cartesiano', 'origen'] },
      { termino: 'origen', def: 'Punto donde se cruzan los dos ejes numerados: el (0; 0), desde donde se cuentan x e y.',
        formas: ['origen'], ejemplo: 'De él a (3; 4) hay √(3² + 4²) = 5.', ver: ['coordenadas'] },
      { termino: 'segmento', def: 'Trozo de recta entre dos puntos, que son sus extremos.',
        formas: ['segmento', 'segmentos'], ejemplo: 'El que va de (1; 2) a (9; 6) mide √(8² + 4²) ≈ 8,94.', ver: ['punto medio', 'distancia entre dos puntos'] },
      { termino: 'distancia entre dos puntos', simbolo: 'd', def: 'Largo del segmento que los une; sale de Pitágoras con la resta de las x y la de las y.',
        formas: ['distancia entre dos puntos'], ejemplo: 'De (−2; 3) a (4; −5): √(6² + 8²) = 10.', ver: ['segmento', 'coordenadas'] },
      { termino: 'punto medio', simbolo: 'M', def: 'Punto de un segmento que queda a igual distancia de sus dos extremos; promedia sus coordenadas.',
        formas: ['punto medio', 'puntos medios'], ejemplo: 'De (1; 2) a (9; 6): M = (5; 4).', ver: ['segmento'] },
      { termino: 'baricentro', simbolo: 'G', def: 'Punto de equilibrio de un triángulo: sus coordenadas son el promedio de las de los tres vértices.',
        ejemplo: '(1; 1), (2; 6) y (5; 2): G = (8/3; 3).', ver: ['coordenadas'] },
      { termino: 'determinante', def: 'Número Δx₁·Δy₂ − Δx₂·Δy₁ hecho con dos lados que salen de un vértice. Su signo dice el sentido de recorrido.',
        formas: ['determinante', 'determinantes'], ejemplo: 'P(1; 1), Q(2; 6), R(5; 2): 1 · 1 − 4 · 5 = −19; área 19/2 = 9,5.', ver: ['valor absoluto'] },
      { termino: 'valor absoluto', def: 'Lo que vale un número sin su signo: su distancia al cero en la recta numérica.',
        formas: ['valor absoluto', 'valores absolutos'], ejemplo: '|−19| = 19 y |19| = 19.', ver: ['determinante'] },
      { termino: 'pendiente', simbolo: 'm', def: 'Lo que sube una recta por cada unidad que avanza hacia la derecha: Δy entre Δx.',
        formas: ['pendiente', 'pendientes'], ejemplo: 'De (2; 1) a (4; 7): m = 6/2 = 3.', ver: ['ángulo de inclinación'] },
      { termino: 'ángulo de inclinación', simbolo: 'θ', def: 'Ángulo que forma una recta con el eje x positivo, medido hacia arriba, entre 0° y 180°.',
        formas: ['ángulo de inclinación', 'ángulos de inclinación', 'inclinación'], ejemplo: 'Pendiente −1: como tan 135° = −1, θ = 135°.', ver: ['pendiente'] },
      { termino: 'ecuación de la recta', def: 'Igualdad entre x e y que cumplen todos los puntos de una recta, y ningún otro punto.',
        formas: ['ecuación de la recta', 'ecuaciones de la recta'], ejemplo: 'y = 3x − 5 y 3x − y − 5 = 0 son la misma recta.', ver: ['pendiente', 'intercepto'] },
      { termino: 'intercepto', simbolo: 'b', def: 'Punto donde una recta cruza el eje vertical; ahí x = 0 e y vale b.',
        formas: ['intercepto', 'corte con el eje y', 'cortes con el eje y'], ejemplo: 'y = 3x − 5 lo tiene en (0; −5).', ver: ['ecuación de la recta'] },
      { termino: 'rectas paralelas', def: 'Rectas de un plano que nunca se cruzan. Si no son verticales, tienen la misma pendiente.',
        formas: ['rectas paralelas', 'paralelas', 'paralela', 'paralelos', 'paralelo'], ejemplo: 'y = 2x + 1 e y = 2x − 3: pendiente 2 las dos.', ver: ['rectas perpendiculares', 'pendiente'] },
      { termino: 'rectas perpendiculares', def: 'Rectas que se cruzan formando ángulo recto. Si ninguna es vertical, sus pendientes multiplicadas dan −1.',
        formas: ['rectas perpendiculares', 'perpendiculares', 'perpendicular'], ejemplo: 'Pendientes −3/4 y 4/3: (−3/4) · (4/3) = −1.', ver: ['rectas paralelas', 'pendiente'] },
    ],
    historia: {
      texto: 'En el siglo XVII, Fermat estudió lugares geométricos con relaciones algebraicas y los compartió por cartas, al mismo tiempo que Descartes desarrollaba su geometría. El plano cartesiano no nació de una sola ocurrencia. La idea clave: todos los puntos de una recta cumplen una misma relación entre x e y, y la pendiente la resume.',
      pregunta: '¿Qué tienen en común todos los puntos de una misma recta?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Pierre de Fermat», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Fermat/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'pendiente-3d': ['pendiente'],
      'dos-puntos': ['pendiente'],
      'recta-y-punto': ['paralelas-perpendiculares'],
      'triangulo-libre': ['baricentro-area'],
    },
    ideas: [distancia, division, area, pendiente, ecuaciones, perpendicular],
  };
});
