/*
 * Teoría de «Equilibrio químico» (quimica.equilibrio-quimico). Molde: docs/teoria.md y
 * contenido/teoria/quimica/materia-y-energia.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 13), docs/teoria/fuentes/historia-ecuaciones-2.pdf y las
 * precisiones de Química del expediente: «el sistema responde en contra» se reemplaza por comparar Q con K, con gas
 * inerte a V constante y catalizador como contrastes. Errores: docs/investigacion/equilibrio-acidos-electroquimica-
 * ideas-erroneas.md (EQ) y estequiometria (ES); los QM- son hipótesis nuevas.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: reconocer un equilibrio por sus rapideces, escribir K, usar el grado de reacción y predecir la respuesta
 *     a un cambio comparando Q con K.
 *   Persona y condiciones: postulante de 5.º, celular de gama baja a 360 px, sin audio, a veces sin conexión.
 *   Resultado observable: calcula Kc, Kp y concentraciones de equilibrio con α, y dice hacia dónde evoluciona una
 *     mezcla perturbada, incluidos los casos que no se desplazan.
 *   Orden de atención: 1.º la figura (curvas, partículas o la recta Q–K) · 2.º la lectura en vivo · acción: probar casos.
 *   Estados: juego sin tocar · casos probados · predicción abierta · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿en equilibrio todo es igual?, ¿se detuvo?, ¿todo cambio desplaza?, ¿el catalizador da más producto?
 *
 * Colores (regla 4): concentración [ ] naranja c-o, t tiempo turquesa c-i, r rapidez rojo c-h, K y Q verde c-d (en la
 * recta, K va en verde y Q en naranja porque es la concentración actual). Las partículas van en tinta: N lleno, O hueco.
 * El valor de K al calentar (4) es ilustrativo: solo dice que K baja en una reacción exotérmica.
 * Fuentes (no van al alumno): OpenStax Chemistry 2e §13.2 y §13.3; R = 0,082 atm·L/(mol·K).
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const t = { v: 'c-i', t: 't' }, r = { v: 'c-h', t: 'r' }, K = { v: 'c-d', t: 'K' }, Q = { v: 'c-d', t: 'Q' };
  const Kc = { sub: [K, 'c'] }, Kp = { sub: [K, 'p'] };
  const cc = x => ({ v: 'c-o', t: `[${x}]` });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.de = l => l[Math.floor(rr() * l.length)];
    return rr;
  }
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      const txt = fmt(d.valor);
      if (vistos.has(txt) || !Number.isFinite(d.valor)) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 4);
  }
  const muestra = (fn, a, b, k = 40) => Array.from({ length: k + 1 }, (_, i) => { const x = a + (b - a) * i / k; return [x, fn(x)]; });
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function cien(x, d = 2) {
    let e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
    if (Math.abs(+m.toFixed(d)) >= 10) { e += 1; m /= 10; }
    return `${f(m, d)} × 10${String(e).split('').map(c => SUP[c]).join('')}`;
  }
  const fijo = (x, d) => Math.round(x * 10 ** d) / 10 ** d;

  // ---------- Idea 1: equilibrio dinámico ----------
  // Cambia: el instante que se mira · Permanece: A ⇌ B con kd = 0,30 y ki = 0,15 por minuto, y sus ejes · Progresa: las
  // dos rapideces se acercan hasta igualarse · Se reserva: que las concentraciones no se igualan · Debe verse: las
  // curvas planas a distinta altura.
  const KD = 0.3, KI = 0.15, AEQ = KI / (KD + KI);
  const cA = x => AEQ + (1 - AEQ) * Math.exp(-(KD + KI) * x), cB = x => 1 - cA(x);
  const ejesEq = (extra = {}) => Object.assign({
    x: { min: 0, max: 10, paso: 2, nombre: 't', unidad: 'min', decimales: 0, color: 'i' },
    y: { min: 0, max: 1, paso: 0.2, nombre: '[ ]', unidad: 'mol/L', decimales: 1, color: 'o' },
    curvas: [{ puntos: muestra(cA, 0, 10), color: 'o', rotulo: 'A', en: [6, cA(6)] }, { puntos: muestra(cB, 0, 10), rotulo: 'B', en: [6, cB(6)] }],
    alt: `Reacción A ⇌ B que empieza solo con A (1 mol/L): A baja y B sube hasta quedar planas en ${f(AEQ, 2)} y ${f(1 - AEQ, 2)} mol/L.`,
  }, extra);
  // Animación (decisión de Gerson, 15 nov: química se mueve sola). El tiempo corre solo, 10 min en 5 s: las curvas se
  // dibujan hasta t (lo que falta va punteado) y las dos rapideces de la lectura se acercan hasta igualarse.
  const hastaT = (fn, tt, extra = {}) => [Object.assign({ puntos: muestra(fn, 0, tt) }, extra), Object.assign({ puntos: muestra(fn, tt, 10, 20), discontinua: true }, extra, { rotulo: undefined })];
  const dinamicoT = val => ejesEq({
    curvas: [...hastaT(cA, val.t, { color: 'o', rotulo: 'A', en: [6, cA(6)] }), ...hastaT(cB, val.t, { rotulo: 'B', en: [6, cB(6)] })],
    puntos: [{ x: val.t, y: cA(val.t), color: 'o', guias: true }, { x: val.t, y: cB(val.t) }],
  });
  const dinamico = {
    id: 'equilibrio-dinamico',
    titulo: 'Equilibrio: dos rapideces iguales',
    temas: ['Reacciones reversibles y equilibrio dinámico'],
    pieza: 'ejes',
    // Lee (fase 2): contexto y vocabulario. No dice cómo quedan las concentraciones (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Ida y vuelta', texto: 'El amoniaco de los abonos que llegan a las chacras del altiplano se fabrica con una reacción que va en los dos sentidos: parte del amoniaco vuelve a separarse. Es una reacción reversible.',
          ecuacion: ['N₂ + 3 H₂ ⇌ 2 NH₃'] },
        { titulo: 'Dos rapideces', texto: 'En A ⇌ B hay dos sentidos. La rapidez directa cuenta cuánto A pasa a B en cada minuto; la inversa, cuánto B vuelve a A. Cada una depende de cuánto hay de lo que reacciona.',
          ecuacion: [{ sub: [r, 'directa'] }, ': A → B', '   ·   ', { sub: [r, 'inversa'] }, ': B → A'] },
        { titulo: 'Qué mirar', texto: 'En el juego, el tiempo corre solo desde que hay puro A. Fíjate en los dos números de rapidez de la lectura: ¿qué les pasa mientras avanzan los minutos?' },
      ],
    },
    juega: {
      consigna: 'A ⇌ B empieza solo con A y avanza sola (10 min en 5 s). Compara la rapidez directa (A → B) con la inversa (B → A).',
      voz: 'Mira las dos rapideces, no solo las curvas.',
      controles: [{ id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 10, paso: 1, inicio: 0, unidad: 'min', decimales: 0, auto: { velocidad: 2 } }],
      dibujo: val => ({ datos: dinamicoT(val), estado: {} }),
      lectura: val => [r, ` directa ${f(KD * cA(val.t), 3)} · inversa ${f(KI * cB(val.t), 3)}\u00a0mol/(L·min)`],
      minimo: 3,
      // El punto de A se arrastra por su curva: el dedo elige el instante t (la inversa de X de la pieza ejes) y las dos
      // rapideces responden en la lectura.
      arrastres: [{ id: 'instante', etiqueta: 'instante sobre la curva de A', color: 'c-i',
        donde: val => { const g = Kit.piezas.ejes.geometria(ejesEq()); return { x: g.X(val.t), y: g.Y(cA(val.t)) }; },
        mover: pt => { const g = Kit.piezas.ejes.geometria(ejesEq()); return { t: (pt.x - g.X(0)) * 10 / (g.X(10) - g.X(0)) }; } }],
    },
    predice: {
      pregunta: 'A los 10 minutos las dos rapideces ya son iguales. ¿Cómo son en ese momento las concentraciones de A y de B?',
      voz: 'Anota tu predicción y después miramos las curvas.',
      opciones: [
        { id: 'c', texto: 'Constantes, pero distintas entre sí', correcta: true },
        { id: 'iguales', texto: 'Iguales: por eso se llama equilibrio', error: 'EQ1', siFuera: 'Lo que se iguala son las rapideces. Las cantidades quedan donde K lo dice.' },
        { id: 'cero', texto: 'Ya no cambian porque la reacción se detuvo', error: 'EQ3', siFuera: 'No cambian, bien visto. Pero las dos reacciones siguen ocurriendo al mismo ritmo.' },
        { id: 'oscilan', texto: 'Suben y bajan, turnándose', error: 'EQ2', siFuera: 'Se transforman en ambos sentidos a la vez, no por turnos; por eso se ven quietas.' },
      ],
      dibujo: { datos: ejesEq({ curvas: ejesEq().curvas.map(c => Object.assign({}, c, { puntos: c.puntos.filter(p => p[0] <= 4) })) }), estado: {} },
      revelar: { datos: ejesEq({ puntos: [{ x: 10, y: cA(10), color: 'o', rotulo: `${f(cA(10), 2)}` }, { x: 10, y: cB(10), rotulo: `${f(cB(10), 2)}` }] }), estado: {} },
      coincide: 'Coincide: las curvas se aplanan a distinta altura.',
      noCoincide: 'Las curvas se aplanan, cada una a su altura: B queda en el doble de A.',
    },
    mira: {
      datos: ejesEq({ puntos: [{ x: 0, y: 1, color: 'o', desde: 1 }, { x: 8, y: cA(8), color: 'o', rotulo: f(cA(8), 2), desde: 3 }, { x: 8, y: cB(8), rotulo: f(cB(8), 2), desde: 3 }] }),
      voz: 'Sigamos las dos rapideces.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Al inicio solo hay A: la directa va rápido y la inversa es cero.', ecuacion: [r, ' directa = 0,30 · 1 = 0,30'] },
        { estado: { corte: 2 }, texto: 'A baja y B sube: la directa se frena y la inversa crece.' },
        { estado: { corte: 3 }, texto: 'Cuando se igualan, las concentraciones dejan de cambiar.', ecuacion: [`0,30 · ${f(AEQ, 2)} = 0,15 · ${f(1 - AEQ, 2)} = ${f(KD * AEQ, 2)}`] },
        { estado: { corte: 3 }, texto: 'Las cantidades quedan distintas; su cociente es la constante K.', ecuacion: [K, ' = ', { frac: [cc('B'), cc('A')] }, ` = ${f((1 - AEQ) / AEQ, 0)}`] },
      ],
    },
    regla: {
      texto: 'En equilibrio, la reacción directa y la inversa siguen ocurriendo con la misma rapidez. Por eso las concentraciones no cambian, aunque no sean iguales.',
      ecuacion: [{ llave: [{ sub: [r, 'directa'] }], nota: 'A → B', color: 'c-h' }, ' = ', { llave: [{ sub: [r, 'inversa'] }], nota: 'B → A', color: 'c-h' }],
      condicion: 'en un sistema cerrado y a temperatura constante; se llega igual empezando desde los reactivos o desde los productos.',
      voz: 'Quieto por fuera, en movimiento por dentro.',
    },
    // Así se resuelve (fase 2): el mismo problema de «Ahora tú» (las mismas cuentas), con otra semilla.
    resuelve: {
      generar(s) {
        const R = azar(s + 900), k = R.de([1, 2, 3, 4, 9]), c0 = fijo(R.ent(2, 10) * 0.1, 1), b = c0 * k / (1 + k), a = c0 - b;
        return {
          enunciado: ['En A ⇌ B, ', K, ` = ${f(k, 0)}. Empiezas solo con A, a ${f(c0, 1)} mol/L. ¿Cuánto vale `, cc('B'), ' en el equilibrio?'],
          pasos: [
            { tipo: 'pide', texto: ['Piden ', cc('B'), ' cuando la mezcla ya llegó al equilibrio.'] },
            { tipo: 'datos', texto: [`Al inicio hay ${f(c0, 1)} mol/L de A y nada de B. La constante es `, K, ` = ${f(k, 0)}.`], ecuacion: [cc('A'), ' + ', cc('B'), ` = ${f(c0, 1)} mol/L`] },
            { tipo: 'regla', texto: ['En el equilibrio, B entre A da siempre K. Y lo que A pierde lo gana B: la suma no cambia.'], ecuacion: [K, ' = ', { frac: [cc('B'), cc('A')] }, '   →   ', cc('B'), ' = ', K, ' · ', cc('A')] },
            { tipo: 'cuentas', texto: ['Reemplazo ', cc('B'), ' en la suma: A más ', K, ' veces A da lo que había al inicio.'],
              ecuacion: [cc('A'), ` = ${f(c0, 1)} / ${f(1 + k, 0)} = ${f(a, 3)}   →   `, cc('B'), ` = ${f(k, 0)} · ${f(a, 3)} = ${f(b, 3)} mol/L`] },
            { tipo: 'sentido', texto: ['Compruebo: la suma da lo del inicio y el cociente da K. Queda algo de A: no se acabó.'], ecuacion: [`${f(a, 3)} + ${f(b, 3)} = ${f(a + b, 1)}   ·   ${f(b, 3)} / ${f(a, 3)} = ${f(b / a, 0)}`] },
          ],
          respuesta: [cc('B'), ` = ${f(b, 3)} mol/L`],
        };
      },
    },
    ahoraTu: {
      voz: 'Escribe K con las concentraciones de equilibrio.',
      generar(s) {
        const R = azar(s), k = R.de([1, 2, 3, 4, 9]), c0 = fijo(R.ent(2, 10) * 0.1, 1), b = c0 * k / (1 + k);
        return {
          pregunta: [`En A ⇌ B, `, K, ` = ${f(k, 0)}. Empiezas solo con A, a ${f(c0, 1)} mol/L. ¿Cuánto vale `, cc('B'), ' en el equilibrio?'],
          opciones: opciones(b, [
            { id: 'mitad', valor: c0 / 2, error: 'EQ1', siFuera: 'La mitad sería cierto solo con K = 1. Aquí K dice otra proporción.' },
            { id: 'todo', valor: c0, error: 'EQ3', siFuera: 'Eso supone que A se acaba. En equilibrio queda algo de A.' },
            { id: 'kc0', valor: k * c0 / (k + 2), error: 'QM-K', siFuera: 'Revisa la suma: [A] + [B] debe dar lo que había al inicio.' },
          ], x => `${f(x, 3)} mol/L`),
          solucion: { texto: `[B] = K·[A] y [A] + [B] = ${f(c0, 1)}.`, ecuacion: [cc('B'), ` = ${f(c0, 1)} · ${f(k, 0)} / ${f(1 + k, 0)} = ${f(b, 3)} mol/L`] },
        };
      },
    },
  };

  // ---------- Idea 2: Kc y Kp ----------
  // Cambia: la mezcla de equilibrio · Permanece: 2 NO₂ ⇌ N₂O₄ a la misma temperatura; cada bolita, 0,1 mol/L · Progresa:
  // más NO₂ y mucho más N₂O₄ · Se reserva: Kp y el Δn de gases · Debe verse: el cociente con exponente no cambia.
  const ATOMOS = { N: { estilo: 'lleno', r: 5 }, O: { estilo: 'hueco', r: 4.5 }, H: { estilo: 'punto', r: 4 }, P: { color: 'o', estilo: 'lleno', r: 5 }, Cl: { estilo: 'hueco', r: 4 } };
  const ESPECIES = {
    NO2: [['N', 0, -1], ['O', -6, 4], ['O', 6, 4]], N2O4: [['N', -3.5, 0], ['N', 3.5, 0], ['O', -8, -5], ['O', -8, 5], ['O', 8, -5], ['O', 8, 5]],
    N2: [['N', -4, 0], ['N', 4, 0]], H2: [['H', -3.5, 0], ['H', 3.5, 0]], NH3: [['N', 0, 0], ['H', -7, 5], ['H', 7, 5], ['H', 0, -8]],
    PCl5: [['P', 0, 0], ['Cl', -8, 0], ['Cl', 8, 0], ['Cl', 0, -8], ['Cl', -5, 7], ['Cl', 5, 7]], PCl3: [['P', 0, 0], ['Cl', -8, 2], ['Cl', 8, 2], ['Cl', 0, -8]], Cl2: [['Cl', -4, 0], ['Cl', 4, 0]],
  };
  const lupa = (cajas, extra = {}) => ({ datos: Object.assign({ atomos: ATOMOS, especies: ESPECIES, alto: 150, separacion: 24, cajas }, extra), estado: {} });
  const KN = 10;                                                   // Kc de 2 NO₂ ⇌ N₂O₄ en el modelo
  const MEZCLAS = { 1: [1, 1], 2: [2, 4], 3: [3, 9] };             // bolitas de NO₂ y de N₂O₄ (0,1 mol/L cada una)
  const mezcla = k => { const [a, b] = MEZCLAS[k]; return lupa([{ titulo: 'Equilibrio', forma: 'caja', particulas: [{ e: 'NO2', n: a }, { e: 'N2O4', n: b }], rotulo: `NO₂ ${f(a / 10, 1)} · N₂O₄ ${f(b / 10, 1)} mol/L` }], { separacion: 30 }); };
  // Animación: cada mezcla empieza solo con NO₂ (los mismos átomos de N) y llega sola a su equilibrio, 12 min en 5 s.
  // Avance: d[N₂O₄]/dt = KV·(K·[NO₂]² − [N₂O₄]), integrado con RK4 de paso fijo (función pura de t). KV = 0,1 por minuto
  // es una rapidez ilustrativa; K = 10 es la del modelo. Las bolitas se redondean a 0,1 mol/L conservando los N.
  const KV = 0.1;
  function avanza(no2, n2o4, k, tt) {
    const g = y => KV * (k * (no2 - 2 * y) ** 2 - (n2o4 + y));
    const n = Math.ceil(Math.max(0, tt) / 0.02), h = n ? tt / n : 0;
    let y = 0;
    for (let i = 0; i < n; i++) { const k1 = g(y), k2 = g(y + h * k1 / 2), k3 = g(y + h * k2 / 2), k4 = g(y + h * k3); y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; }
    return { no2: no2 - 2 * y, n2o4: n2o4 + y };
  }
  const llegada = val => { const [a, b] = MEZCLAS[val.k], c = avanza((a + 2 * b) / 10, 0, KN, val.t), nb = Math.round(10 * c.n2o4); return Object.assign(c, { nb, na: a + 2 * b - 2 * nb }); };
  const mezclaT = val => { const c = llegada(val); return lupa([{ titulo: `Mezcla ${val.k}, a los ${f(val.t, 1)} min`, forma: 'caja', particulas: [{ e: 'NO2', n: c.na }, { e: 'N2O4', n: c.nb }], rotulo: `NO₂ ${f(c.no2, 2)} · N₂O₄ ${f(c.n2o4, 2)} mol/L` }], { separacion: 24, agita: val.t, agitaAmp: 2 }); };
  const kc = {
    id: 'kc-kp',
    titulo: 'La constante: Kc y Kp',
    temas: ['Kc y Kp'],
    pieza: 'quim-particulas',
    // Lee: corchetes, K y presiones. No dice cómo se pasa de Kc a Kp (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'El gas pardo', texto: 'El NO₂ es el gas pardo que se forma con el humo de los tubos de escape y tiñe el aire de las ciudades con mucho tráfico. Dos NO₂ pueden juntarse en un N₂O₄, que no tiene color.',
          ecuacion: ['2 NO₂ ⇌ N₂O₄'] },
        { titulo: 'Los corchetes', texto: 'Una concentración en mol/L se escribe entre corchetes: [NO₂] se lee «concentración de NO₂». En el juego, cada bolita vale 0,1 mol/L.',
          ecuacion: [cc('NO₂'), ' = 0,3 mol/L'] },
        { titulo: 'Concentración o presión', texto: 'Con gases, también se puede decir cuánto hay con su presión parcial, en atmósferas. Por eso hay dos constantes: Kc, con concentraciones, y Kp, con presiones parciales.' },
        { titulo: 'Qué mirar', texto: 'Cada mezcla llega sola a su equilibrio, con concentraciones distintas. Compara la cuenta de la lectura en las tres mezclas y fíjate qué hace el exponente 2.' },
      ],
    },
    juega: {
      consigna: 'Cada mezcla empieza solo con NO₂ y llega sola al equilibrio de 2 NO₂ ⇌ N₂O₄ (12 min en 5 s). Compara el cociente final.',
      voz: 'Prueba con y sin el exponente 2.',
      controles: [
        { id: 'k', etiqueta: 'Mezcla', opciones: [1, 2, 3].map(k => ({ valor: k, texto: `Mezcla ${k}` })) },
        { id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 12, paso: 1, inicio: 0, unidad: 'min', decimales: 0, auto: { velocidad: 2.4 } },
      ],
      dibujo: val => mezclaT(val),
      lectura: val => { const c = llegada(val); return [cc('N₂O₄'), ' / ', { sup: [cc('NO₂'), '2'] }, ` = ${f(c.n2o4, 2)} / ${f(c.no2 ** 2, 3)} = ${f(c.n2o4 / c.no2 ** 2, 1)}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Para N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g), ¿cómo se relaciona ', Kp, ' con ', Kc, '?'],
      voz: 'Cuenta las moléculas de gas a cada lado.',
      opciones: [
        { id: 'c', texto: [Kp, ' = ', Kc, ' · ', { sup: ['(RT)', '−2'] }], correcta: true },
        { id: 'igual', texto: [Kp, ' = ', Kc, ', siempre'], error: 'QM-KP', siFuera: 'Son iguales solo si hay las mismas moléculas de gas a cada lado (Δn = 0).' },
        { id: 'signo', texto: [Kp, ' = ', Kc, ' · ', { sup: ['(RT)', '2'] }], error: 'QM-DN', siFuera: 'El 2 está bien. El signo sale de productos menos reactivos: 2 − 4.' },
        { id: 'todo', texto: [Kp, ' = ', Kc, ' · ', { sup: ['(RT)', '6'] }], error: 'QM-DN', siFuera: 'Eso suma todos los coeficientes. Δn resta reactivos de productos.' },
      ],
      dibujo: lupa([{ titulo: 'Reactivos', forma: 'caja', particulas: [{ e: 'N2', n: 1 }, { e: 'H2', n: 3 }] }, { titulo: 'Productos', forma: 'caja', particulas: [{ e: 'NH3', n: 2 }] }], { flechas: true }),
      revelar: lupa([{ titulo: 'Reactivos', forma: 'caja', particulas: [{ e: 'N2', n: 1 }, { e: 'H2', n: 3 }], rotulo: '4 moléculas de gas' }, { titulo: 'Productos', forma: 'caja', particulas: [{ e: 'NH3', n: 2 }], rotulo: '2 de gas' }], { flechas: true }),
      coincide: 'Coincide: Δn = 2 − 4 = −2.',
      noCoincide: 'Δn = 2 − 4 = −2: el exponente es −2.',
    },
    mira: {
      datos: mezcla(3).datos,
      voz: 'Escribamos K con orden: productos arriba, reactivos abajo.',
      pasos: [
        { estado: {}, texto: 'Kc: productos arriba y reactivos abajo, cada uno elevado a su coeficiente.', ecuacion: [Kc, ' = ', { frac: [cc('N₂O₄'), { sup: [cc('NO₂'), '2'] }] }] },
        { estado: {}, texto: 'En esta mezcla: 0,9 entre 0,3 al cuadrado.', ecuacion: [Kc, ` = 0,9 / 0,09 = ${f(0.9 / 0.09, 0)}`] },
        { estado: {}, texto: 'Sólidos y líquidos puros no entran en K.', ecuacion: ['CaCO₃(s) ⇌ CaO(s) + CO₂(g):   ', Kc, ' = ', cc('CO₂')] },
        { estado: {}, texto: 'Con gases, Kp usa presiones parciales; Δn = 1 − 2 = −1.', ecuacion: [Kp, ' = ', Kc, ' · ', { sup: ['(RT)', 'Δn'] }, ` = 10 · (0,082 · 298)⁻¹ = ${f(KN / (0.082 * 298), 3)}`] },
      ],
    },
    regla: {
      texto: 'K es el cociente de las concentraciones de equilibrio, productos sobre reactivos, cada una elevada a su coeficiente. Sólidos y líquidos puros no entran.',
      ecuacion: [{ llave: [Kp], nota: 'presiones', color: 'c-d' }, ' = ', { llave: [Kc], nota: 'en mol/L', color: 'c-d' }, ' · ', { sup: ['(RT)', 'Δn'] }],
      condicion: 'Δn: moles de gas de productos menos reactivos; R = 0,082 atm·L/(mol·K), T en kelvin. K solo cambia con T.',
      voz: 'Coeficientes como exponentes; sólidos fuera.',
    },
    // Así se resuelve: los tres tipos de «Ahora tú» (Kc del HI, Kc con sólidos, Kp desde Kc), con las mismas cuentas.
    resuelve: {
      generar(s) {
        const R = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const h2 = fijo(R.ent(1, 5) * 0.1, 1), i2 = fijo(R.ent(1, 5) * 0.1, 1), hi = fijo(R.ent(4, 12) * 0.1, 1), k = hi * hi / (h2 * i2);
          return {
            enunciado: [`En H₂ + I₂ ⇌ 2 HI, en equilibrio: [H₂] = ${f(h2, 1)}, [I₂] = ${f(i2, 1)} y [HI] = ${f(hi, 1)} mol/L. ¿Cuánto vale `, Kc, '?'],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', Kc, ', la constante con concentraciones.'] },
              { tipo: 'datos', texto: ['Tres concentraciones de equilibrio. El HI tiene coeficiente 2; el H₂ y el I₂, coeficiente 1.'], ecuacion: [cc('H₂'), ` = ${f(h2, 1)}   ·   `, cc('I₂'), ` = ${f(i2, 1)}   ·   `, cc('HI'), ` = ${f(hi, 1)}`] },
              { tipo: 'regla', texto: ['Arriba van los productos y abajo los reactivos. Cada concentración sube a su coeficiente.'], ecuacion: [Kc, ' = ', { sup: [cc('HI'), '2'] }, ' / (', cc('H₂'), ' · ', cc('I₂'), ')'] },
              { tipo: 'cuentas', texto: ['Elevo [HI] al cuadrado y divido entre el producto de los reactivos.'], ecuacion: [Kc, ` = ${f(hi * hi, 2)} / ${f(h2 * i2, 2)} = ${f(k, 2)}`] },
              { tipo: 'sentido', texto: ['Aquí K no tiene unidades: mol²/L² arriba y abajo. De vuelta, K por los reactivos da [HI]².'], ecuacion: [`${f(k, 2)} · ${f(h2 * i2, 2)} = ${f(k * h2 * i2, 2)} = ${f(hi, 1)}²`] },
            ],
            respuesta: [Kc, ` = ${f(k, 2)}`],
          };
        }
        if (tipo === 1) {
          const co2 = fijo(R.ent(1, 9) * 0.01, 2), g = R.ent(5, 50);
          return {
            enunciado: [`En CaCO₃(s) ⇌ CaO(s) + CO₂(g), en equilibrio hay [CO₂] = ${f(co2, 2)} mol/L y ${f(g, 0)} g de cada sólido. ¿Cuánto vale `, Kc, '?'],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', Kc, ' de la descomposición del CaCO₃, la caliza.'] },
              { tipo: 'datos', texto: [`Hay un gas, el CO₂, a ${f(co2, 2)} mol/L, y dos sólidos, con ${f(g, 0)} g de cada uno.`] },
              { tipo: 'regla', texto: ['Los sólidos puros no entran en K: su concentración no cambia aunque haya más o menos gramos. Solo queda el gas.'], ecuacion: [Kc, ' = ', cc('CO₂')] },
              { tipo: 'cuentas', texto: ['No hay nada que dividir: K es la concentración del CO₂.'], ecuacion: [Kc, ` = ${f(co2, 2)}`] },
              { tipo: 'sentido', texto: [`Los ${f(g, 0)} g no aparecen en la cuenta. K queda con las unidades del CO₂, mol/L.`] },
            ],
            respuesta: [Kc, ` = ${f(co2, 2)} (en mol/L)`],
          };
        }
        const T = R.de([300, 400, 500]), kcv = R.ent(2, 9);
        const [prod, reac, eq] = R.de([[1, 2, '2 NO₂ ⇌ N₂O₄'], [2, 1, 'PCl₅ ⇌ PCl₃ + Cl₂'], [2, 4, 'N₂ + 3 H₂ ⇌ 2 NH₃']]), dn = prod - reac;
        const rt = 0.082 * T, kp = kcv * rt ** dn, fk = x => (x >= 0.01 ? f(x, 3) : cien(x));
        return {
          enunciado: [`Para ${eq} (todos gases), `, Kc, ` = ${f(kcv, 0)} a ${f(T, 0)} K. ¿Cuánto vale `, Kp, '? (R = 0,082)'],
          pasos: [
            { tipo: 'pide', texto: ['Piden ', Kp, ', la constante con presiones parciales.'] },
            { tipo: 'datos', texto: [Kc, ` = ${f(kcv, 0)} y T = ${f(T, 0)} K. A la derecha hay ${prod} ${prod === 1 ? 'mol' : 'moles'} de gas; a la izquierda, ${reac}.`] },
            { tipo: 'regla', texto: ['De Kc a Kp se multiplica por RT elevado a Δn: los moles de gas de productos menos los de reactivos.'], ecuacion: [Kp, ' = ', Kc, ' · ', { sup: ['(RT)', 'Δn'] }] },
            { tipo: 'cuentas', texto: ['Primero Δn y RT; después, la potencia.'], ecuacion: [`Δn = ${prod} − ${reac} = ${f(dn, 0)}   ·   RT = 0,082 · ${f(T, 0)} = ${f(rt, 1)}   →   `, Kp, ` = ${f(kcv, 0)} · `, { sup: [f(rt, 1), f(dn, 0)] }, ` = ${fk(kp)}`] },
            { tipo: 'sentido', texto: [dn < 0 ? 'Δn es negativo: RT queda dividiendo, así que Kp sale menor que Kc. Cuadra.' : 'Δn es positivo: RT multiplica, así que Kp sale mayor que Kc. Cuadra.'], ecuacion: [Kp, ` = ${fk(kp)} ${kp < kcv ? '<' : '>'} `, Kc, ` = ${f(kcv, 0)}`] },
          ],
          respuesta: [Kp, ` = ${fk(kp)}`],
        };
      },
    },
    ahoraTu: {
      voz: 'Escribe primero la expresión de K.',
      generar(s) {
        const R = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const h2 = fijo(R.ent(1, 5) * 0.1, 1), i2 = fijo(R.ent(1, 5) * 0.1, 1), hi = fijo(R.ent(4, 12) * 0.1, 1), k = hi * hi / (h2 * i2);
          return {
            pregunta: [`En H₂ + I₂ ⇌ 2 HI, en equilibrio: [H₂] = ${f(h2, 1)}, [I₂] = ${f(i2, 1)} y [HI] = ${f(hi, 1)} mol/L. ¿Cuánto vale `, Kc, '?'],
            opciones: opciones(k, [
              { id: 'sin-exp', valor: hi / (h2 * i2), error: 'QM-EXP', siFuera: 'Falta elevar [HI] a su coeficiente, 2.' },
              { id: 'inv', valor: (h2 * i2) / (hi * hi), error: 'QM-INV', siFuera: 'Eso pone los reactivos arriba. K = productos / reactivos.' },
              { id: 'doble', valor: 2 * hi / (h2 * i2), error: 'QM-EXP', siFuera: 'El coeficiente va como exponente, no como factor.' },
            ], x => f(x, 2)),
            solucion: { texto: 'Productos arriba, reactivos abajo, con exponentes.', ecuacion: [Kc, ` = ${f(hi, 1)}² / (${f(h2, 1)} · ${f(i2, 1)}) = ${f(k, 2)}`] },
          };
        }
        if (tipo === 1) {
          const co2 = fijo(R.ent(1, 9) * 0.01, 2);
          return {
            pregunta: [`En CaCO₃(s) ⇌ CaO(s) + CO₂(g), en equilibrio hay [CO₂] = ${f(co2, 2)} mol/L y ${f(R.ent(5, 50), 0)} g de cada sólido. ¿Cuánto vale `, Kc, '?'],
            opciones: [
              { id: 'c', texto: `${f(co2, 2)}`, correcta: true },
              { id: 'falta', texto: 'No se puede: faltan las concentraciones de los sólidos', error: 'EQ13', siFuera: 'Los sólidos puros no entran en K: su «concentración» no cambia.' },
              { id: 'cuad', texto: `${f(co2 * co2, 4)}`, error: 'QM-EXP', siFuera: 'El coeficiente del CO₂ es 1: no se eleva al cuadrado.' },
            ],
            solucion: { texto: 'Solo el gas entra en la expresión.', ecuacion: [Kc, ` = [CO₂] = ${f(co2, 2)}`] },
          };
        }
        const T = R.de([300, 400, 500]), kcv = R.ent(2, 9);
        const dn = R.de([[-1, '2 NO₂ ⇌ N₂O₄'], [1, 'PCl₅ ⇌ PCl₃ + Cl₂'], [-2, 'N₂ + 3 H₂ ⇌ 2 NH₃']]);
        const kp = kcv * (0.082 * T) ** dn[0];
        return {
          pregunta: [`Para ${dn[1]} (todos gases), `, Kc, ` = ${f(kcv, 0)} a ${f(T, 0)} K. ¿Cuánto vale `, Kp, '? (R = 0,082)'],
          opciones: opciones(kp, [
            { id: 'igual', valor: kcv, error: 'QM-KP', siFuera: 'Serían iguales solo con Δn = 0.' },
            { id: 'signo', valor: kcv * (0.082 * T) ** -dn[0], error: 'QM-DN', siFuera: 'Ese es el signo de Δn al revés: productos menos reactivos.' },
          ], x => (x >= 0.01 ? f(x, 3) : cien(x))),
          solucion: { texto: `Δn = ${f(dn[0], 0)} (moles de gas de productos menos reactivos).`, ecuacion: [Kp, ` = ${f(kcv, 0)} · `, { sup: [`(0,082 · ${f(T, 0)})`, f(dn[0], 0)] }, ` = ${kp >= 0.01 ? f(kp, 3) : cien(kp)}`] },
        };
      },
    },
  };

  // ---------- Idea 3: el grado de reacción α ----------
  // Cambia: α · Permanece: 10 moléculas de N₂O₄ al inicio, en 1 L · Progresa: por cada N₂O₄ que se disocia aparecen dos
  // NO₂ · Se reserva: que el total de moléculas cambia · Debe verse: inicio y equilibrio lado a lado, contados.
  const grado = {
    id: 'grado-reaccion',
    titulo: 'El grado de reacción α',
    temas: ['Grado de reacción'],
    pieza: 'quim-particulas',
    // Lee: α y la tabla. No dice qué pasa con el total de moléculas (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'El color que avisa', texto: 'El N₂O₄ casi no tiene color y el NO₂ es pardo. Si una mezcla cerrada de los dos se oscurece al calentarla, es que más N₂O₄ se partió en NO₂.' },
        { titulo: 'Qué fracción reacciona', texto: 'El grado de reacción α dice qué fracción del reactivo llegó a reaccionar. α = 0,2 quiere decir que reaccionó el 20 %; α = 1, que reaccionó todo.',
          ecuacion: ['α = 0,2   →   20 %'] },
        { titulo: 'Tres filas', texto: 'Para no perderse, se arma una tabla: lo que había al inicio, lo que cambió y lo que queda en el equilibrio, con una columna por sustancia.' },
        { titulo: 'Qué mirar', texto: 'En el juego, α sube y baja solo. Cuenta cuántas N₂O₄ quedan en la caja «Equilibrio» y cuántos NO₂ aparecen por cada una que se rompe.' },
      ],
    },
    juega: {
      consigna: 'Empiezas con 10 moléculas de N₂O₄ ⇌ 2 NO₂. La fracción α que se disocia sube y baja sola: cuenta qué hay en el equilibrio.',
      voz: 'Por cada una que se rompe, aparecen dos.',
      // Animación: α barre su rango sola; las moléculas se cuentan con α redondeado a décimos (10 moléculas al inicio).
      controles: [{ id: 'a', etiqueta: 'α', min: 0.1, max: 0.9, paso: 0.1, inicio: 0.2, decimales: 1, auto: { velocidad: 0.2, modo: 'rebota' } }],
      dibujo: val => {
        const x = Math.round(10 * val.a);
        return lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'N2O4', n: 10 }], rotulo: '10 N₂O₄' },
          { titulo: 'Equilibrio', forma: 'caja', particulas: [{ e: 'N2O4', n: 10 - x }, { e: 'NO2', n: 2 * x }], rotulo: `${10 - x} N₂O₄ · ${2 * x} NO₂` }], { flechas: true, separacion: 25, agita: 5 * val.a, agitaAmp: 1.5 });
      },
      lectura: val => { const x = Math.round(10 * val.a); return [`α = ${f(x / 10, 1)}: quedan ${10 - x} N₂O₄ y hay ${2 * x} NO₂, ${10 + x} moléculas`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En un recipiente de 1 L hay 1 mol de PCl₅. Se disocia el 50 % según PCl₅ ⇌ PCl₃ + Cl₂. ¿Cuántos moles de gas hay en total en el equilibrio?',
      voz: 'Arma la cuenta de inicio, cambio y equilibrio.',
      opciones: [
        { id: 'c', texto: '1,5 mol', correcta: true },
        { id: 'uno', texto: '1 mol: los moles se conservan', error: 'ES14', siFuera: 'Se conservan los átomos, no las moléculas. Cada PCl₅ da dos moléculas.' },
        { id: 'medio', texto: '0,5 mol', error: 'QM-ALFA', siFuera: '0,5 mol es lo que queda de PCl₅. Falta sumar lo que se formó.' },
        { id: 'dos', texto: '2 mol', error: 'QM-ALFA', siFuera: 'Sería 2 si se disociara todo. Solo se disocia la mitad.' },
      ],
      dibujo: lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'PCl5', n: 6 }] }, { titulo: 'α = 0,5', forma: 'caja', particulas: [] }], { flechas: true }),
      revelar: lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'PCl5', n: 6 }], rotulo: '6 moléculas' }, { titulo: 'α = 0,5', forma: 'caja', particulas: [{ e: 'PCl5', n: 3 }, { e: 'PCl3', n: 3 }, { e: 'Cl2', n: 3 }], rotulo: '9 moléculas' }], { flechas: true }),
      coincide: 'Coincide: 0,5 + 0,5 + 0,5 = 1,5 mol.',
      noCoincide: 'Quedan 0,5 de PCl₅ y se forman 0,5 de PCl₃ y 0,5 de Cl₂: 1,5 mol.',
    },
    // Hallazgo 9: juego y «Mira» usan la misma lupa de inicio y equilibrio; «Mira» pasa al PCl₅ porque es la reacción que
    // la predicción acaba de abrir, y arma con ella la tabla inicio–cambio–equilibrio con letras.
    mira: {
      datos: lupa([{ titulo: 'Inicio', forma: 'caja', particulas: [{ e: 'PCl5', n: 6, desde: 1 }] }, { titulo: 'Equilibrio', forma: 'caja', particulas: [{ e: 'PCl5', n: 3, desde: 2 }, { e: 'PCl3', n: 3, desde: 3 }, { e: 'Cl2', n: 3, desde: 3 }] }], { flechas: true }).datos,
      voz: 'Tres filas: inicio, cambio y equilibrio.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Inicio: c mol/L de PCl₅ y nada de productos.', ecuacion: ['PCl₅: c', '   ·   ', 'PCl₃: 0', '   ·   ', 'Cl₂: 0'] },
        { estado: { corte: 2 }, texto: 'Se disocia la fracción α: el PCl₅ pierde cα.', ecuacion: ['PCl₅: c(1 − α)'] },
        { estado: { corte: 3 }, texto: 'Cada uno que se rompe da un PCl₃ y un Cl₂.', ecuacion: ['PCl₃: cα', '   ·   ', 'Cl₂: cα'] },
        { estado: { corte: 3 }, texto: 'Con c = 1 mol/L y α = 0,5 sale la constante.', ecuacion: [Kc, ' = ', { frac: ['cα · cα', 'c(1 − α)'] }, ` = ${f(1 * 0.25 / 0.5, 1)}`] },
      ],
    },
    regla: {
      texto: 'El grado de reacción α es la fracción del reactivo que reacciona hasta el equilibrio. Con él se arma la tabla inicio–cambio–equilibrio y se calcula K.',
      ecuacion: ['α = ', { frac: ['lo que reacciona', 'lo que había'] }],
      condicion: 'el cambio de cada especie sigue sus coeficientes; el número total de moléculas puede cambiar aunque los átomos se conserven.',
      voz: 'Inicio, cambio, equilibrio: una fila por especie.',
    },
    // Así se resuelve: los dos tipos de «Ahora tú» (Kc del PCl₅ con α y [NO₂] con α), con las mismas cuentas.
    resuelve: {
      generar(s) {
        const R = azar(s + 900), c0 = fijo(R.ent(2, 20) * 0.1, 1), a = fijo(R.ent(1, 9) * 0.1, 1), x = c0 * a, queda = c0 * (1 - a);
        if (s % 2) {
          const k = c0 * a * a / (1 - a);
          return {
            enunciado: [`PCl₅ ⇌ PCl₃ + Cl₂ empieza con ${f(c0, 1)} mol/L de PCl₅ y se disocia con α = ${f(a, 1)}. ¿Cuánto vale `, Kc, '?'],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', Kc, '. No dan las concentraciones de equilibrio: hay que hallarlas primero.'] },
              { tipo: 'datos', texto: [`Al inicio, c = ${f(c0, 1)} mol/L de PCl₅ y nada de productos. Se rompe la fracción α = ${f(a, 1)}.`] },
              { tipo: 'regla', texto: ['Lo que reacciona es α por lo que había. El PCl₅ pierde eso y cada producto gana lo mismo, porque sus coeficientes son 1.'], ecuacion: ['PCl₅: c(1 − α)   ·   PCl₃: cα   ·   Cl₂: cα'] },
              { tipo: 'cuentas', texto: ['Saco las tres concentraciones y las pongo en K.'], ecuacion: [`cα = ${f(c0, 1)} · ${f(a, 1)} = ${f(x, 2)}   ·   c(1 − α) = ${f(queda, 2)}   →   `, Kc, ` = ${f(x, 2)}² / ${f(queda, 2)} = ${f(k, 3)}`] },
              { tipo: 'sentido', texto: ['Compruebo los átomos de P: lo que queda de PCl₅ más el PCl₃ formado da lo del inicio.'], ecuacion: [`${f(queda, 2)} + ${f(x, 2)} = ${f(queda + x, 1)} mol/L`] },
            ],
            respuesta: [Kc, ` = ${f(k, 3)}`],
          };
        }
        return {
          enunciado: [`N₂O₄ ⇌ 2 NO₂ empieza con ${f(c0, 1)} mol/L de N₂O₄ y se disocia con α = ${f(a, 1)}. ¿Cuánto vale [NO₂] en el equilibrio?`],
          pasos: [
            { tipo: 'pide', texto: ['Piden ', cc('NO₂'), ' en el equilibrio.'] },
            { tipo: 'datos', texto: [`Al inicio, c = ${f(c0, 1)} mol/L de N₂O₄ y nada de NO₂. Se rompe la fracción α = ${f(a, 1)}.`] },
            { tipo: 'regla', texto: ['Lo que reacciona es α por lo que había. Cada N₂O₄ que se rompe da dos NO₂: el coeficiente 2 multiplica.'], ecuacion: ['N₂O₄: c(1 − α)   ·   NO₂: 2cα'] },
            { tipo: 'cuentas', texto: ['Primero lo que reacciona; después, el doble.'], ecuacion: [`cα = ${f(c0, 1)} · ${f(a, 1)} = ${f(x, 2)}   →   `, cc('NO₂'), ` = 2 · ${f(x, 2)} = ${f(2 * x, 2)} mol/L`] },
            { tipo: 'sentido', texto: ['Compruebo los átomos de N: dos por cada N₂O₄ que queda y uno por cada NO₂. Debe dar 2c.'], ecuacion: [`2 · ${f(queda, 2)} + ${f(2 * x, 2)} = ${f(2 * queda + 2 * x, 1)} = 2 · ${f(c0, 1)}`] },
          ],
          respuesta: [cc('NO₂'), ` = ${f(2 * x, 2)} mol/L`],
        };
      },
    },
    ahoraTu: {
      voz: 'Arma la tabla antes de reemplazar.',
      generar(s) {
        const R = azar(s), c0 = fijo(R.ent(2, 20) * 0.1, 1), a = fijo(R.ent(1, 9) * 0.1, 1);
        if (s % 2) {
          const k = c0 * a * a / (1 - a);
          return {
            pregunta: [`PCl₅ ⇌ PCl₃ + Cl₂ empieza con ${f(c0, 1)} mol/L de PCl₅ y se disocia con α = ${f(a, 1)}. ¿Cuánto vale `, Kc, '?'],
            opciones: opciones(k, [
              { id: 'sin-resta', valor: c0 * a * a, error: 'QM-ALFA', siFuera: 'Falta dividir entre lo que queda de PCl₅: c(1 − α).' },
              { id: 'alfa', valor: a / (1 - a), error: 'QM-ALFA', siFuera: 'Faltan las concentraciones: α es una fracción, no una concentración.' },
              { id: 'sin-cuad', valor: c0 * a / (1 - a), error: 'QM-EXP', siFuera: 'Arriba van dos productos: cα · cα.' },
            ], x => f(x, 3)),
            solucion: { texto: 'Productos cα cada uno; queda c(1 − α) de PCl₅.', ecuacion: [Kc, ` = ${f(c0 * a, 2)}² / ${f(c0 * (1 - a), 2)} = ${f(k, 3)}`] },
          };
        }
        return {
          pregunta: [`N₂O₄ ⇌ 2 NO₂ empieza con ${f(c0, 1)} mol/L de N₂O₄ y se disocia con α = ${f(a, 1)}. ¿Cuánto vale [NO₂] en el equilibrio?`],
          opciones: opciones(2 * c0 * a, [
            { id: 'sin-coef', valor: c0 * a, error: 'QM-COEF', siFuera: 'Cada N₂O₄ da dos NO₂: falta el coeficiente 2.' },
            { id: 'queda', valor: c0 * (1 - a), error: 'QM-ALFA', siFuera: 'Eso es lo que queda de N₂O₄.' },
          ], x => `${f(x, 2)} mol/L`),
          solucion: { texto: 'Se forman dos NO₂ por cada N₂O₄ que reacciona.', ecuacion: [`[NO₂] = 2 · ${f(c0, 1)} · ${f(a, 1)} = ${f(2 * c0 * a, 2)} mol/L`] },
        };
      },
    },
  };

  // ---------- Idea 4: Le Chatelier es comparar Q con K ----------
  // Cambia: la perturbación · Permanece: 2 NO₂ ⇌ N₂O₄ con K = 10 y la mezcla 0,3 / 0,9 mol/L · Progresa: Q se aleja de
  // K y la reacción vuelve hacia K · Se reserva: el gas inerte a V fijo (Q no cambia) y el catalizador · Debe verse:
  // de qué lado de K cae Q.
  const qDe = (no2, n2o4) => n2o4 / (no2 * no2);
  const CAMBIOS = {
    'mas-no2': { texto: 'Añadir NO₂', no2: 0.6, n2o4: 0.9 },
    'menos-n2o4': { texto: 'Retirar N₂O₄', no2: 0.3, n2o4: 0.45 },
    'mas-n2o4': { texto: 'Añadir N₂O₄', no2: 0.3, n2o4: 1.8 },
    comprimir: { texto: 'Reducir V a la mitad', no2: 0.6, n2o4: 1.8 },
    expandir: { texto: 'Duplicar V', no2: 0.15, n2o4: 0.45 },
    calentar: { texto: 'Calentar', no2: 0.3, n2o4: 0.9, K: 4 },
  };
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q08): los ejemplos de HI heredaban los
  // rótulos de NO₂/N₂O₄ en el texto alternativo; ahora cada sistema nombra sus propios productos y reactivos.
  const LADOS = { no2: ['N₂O₄', 'NO₂'], hi: ['HI', 'H₂ e I₂'] };
  const hacia = (q, k, r = 'no2') => (Math.abs(q - k) < 1e-9 ? 'no se desplaza' : q < k ? `hacia ${LADOS[r][0]} (productos)` : `hacia ${LADOS[r][1]} (reactivos)`);
  function rectaQK(q, k, extra = {}, r = 'no2') {
    const lejos = Math.abs(q - k) > 1e-9;
    return Object.assign({
      min: 0, max: 25, paso: 1, cada: 5, decimales: 1, variable: '', filas: 2,
      elementos: [
        { tipo: 'punto', x: k, color: 'd', rotulo: `K = ${f(k, 1)}`, fila: 2 },
        { tipo: 'punto', x: q, color: 'o', rotulo: `Q = ${f(q, 1)}`, fila: lejos ? 1 : 2, abierto: !lejos },
        ...(lejos ? [{ tipo: 'salto', a: q, b: k, color: 'o', fila: 1 }] : []),
      ],
      alt: `Recta numérica con K = ${f(k, 1)} y Q = ${f(q, 1)}: ${hacia(q, k, r)}.`,
    }, extra);
  }
  // Animación: tras el cambio, la mezcla vuelve sola al equilibrio (5 min en 5 s, cámara rápida) con el mismo avanza de
  // la idea 2; Q recorre la recta hasta K. Se da por llegada cuando Q queda a menos de 0,15 de K (la recta ya no los separa).
  const yaEn = (q, k) => Math.abs(q - k) < 0.15;
  const vuelta = val => { const C = CAMBIOS[val.k], k = C.K || KN, c = avanza(C.no2, C.n2o4, k, val.t); return { k, q: qDe(c.no2, c.n2o4) }; };
  const rectaVuelta = val => {
    // Al llegar, Q y K quedan en el mismo punto: un solo rótulo, «Q = K», para que no se encimen.
    const x = vuelta(val), base = rectaQK(x.q, x.k);
    if (yaEn(x.q, x.k)) base.elementos = [{ tipo: 'punto', x: x.k, color: 'd', rotulo: `Q = K = ${f(x.k, 0)}`, fila: 2 }];
    return base;
  };
  // Casos de «Ahora tú» y «Así se resuelve»: el sistema, el cambio y las concentraciones que quedan justo después
  // (`tras`). Q se calcula de `tras` con la expresión de cada reacción; así las dos partes usan la misma cuenta.
  const NO2 = { sis: '2 NO₂ ⇌ N₂O₄ (K = 10), con [NO₂] = 0,3 y [N₂O₄] = 0,9 mol/L', k: 10, r: 'no2' };
  const HI = { sis: 'H₂ + I₂ ⇌ 2 HI (K = 4), con [H₂] = [I₂] = 0,5 y [HI] = 1 mol/L', k: 4, r: 'hi' };
  const qLC = C => (C.r === 'no2' ? qDe(C.tras.no2, C.tras.n2o4) : C.tras.hi ** 2 / (C.tras.h2 * C.tras.i2));
  const CASOS_LC = [
    Object.assign({ acc: 'Añades NO₂ hasta 0,5 mol/L', tras: { no2: 0.5, n2o4: 0.9 } }, NO2),
    Object.assign({ acc: 'Añades N₂O₄ hasta 1,5 mol/L', tras: { no2: 0.3, n2o4: 1.5 } }, NO2),
    Object.assign({ acc: 'Agregas un catalizador', tras: { no2: 0.3, n2o4: 0.9 }, nota: 'El catalizador no cambia ninguna concentración.', cat: true }, NO2),
    Object.assign({ acc: 'Reduces el volumen a la mitad', tras: { h2: 1, i2: 1, hi: 2 }, nota: 'Con la mitad del volumen, cada concentración se duplica.' }, HI),
    Object.assign({ acc: 'Retiras HI hasta 0,5 mol/L', tras: { h2: 0.5, i2: 0.5, hi: 0.5 } }, HI),
    Object.assign({ acc: 'Añades HI hasta 2 mol/L', tras: { h2: 0.5, i2: 0.5, hi: 2 } }, HI),
    Object.assign({ acc: 'Duplicas el volumen', tras: { no2: 0.15, n2o4: 0.45 }, nota: 'Con el doble de volumen, cada concentración queda a la mitad.' }, NO2),
  ].map(C => Object.assign(C, { q: qLC(C) }));
  const dirLC = C => (Math.abs(C.q - C.k) < 1e-9 ? 'nada' : C.q < C.k ? 'prod' : 'reac');
  const NOM_LC = { prod: 'Avanza hacia productos', reac: 'Retrocede hacia reactivos', nada: 'No se desplaza' };
  const SI_LC = { prod: 'Avanzaría hacia productos si Q quedara menor que K.', reac: 'Retrocedería si Q quedara mayor que K.', nada: 'No se desplazaría si Q siguiera igual a K.' };
  const chatelier = {
    id: 'le-chatelier',
    titulo: 'Le Chatelier: compara Q con K',
    temas: ['Principio de Le Chatelier'],
    pieza: 'recta',
    // Lee: Q, un equilibrio cercano (la sangre en la altura) y qué mirar. No habla de gases inertes ni de presión total
    // (eso pregunta «Predice»).
    lee: {
      tarjetas: [
        { titulo: 'Un equilibrio en la sangre', texto: 'En la sangre, la hemoglobina se une al oxígeno en un equilibrio. En Juliaca, a 3800 m, el aire trae menos oxígeno y ese equilibrio cambia: por eso al llegar uno se cansa más rápido.' },
        { titulo: 'El cociente de este momento', texto: 'Q es la misma cuenta que K, pero con las concentraciones que hay ahora. Cuando la mezcla está en equilibrio, Q vale lo mismo que K.',
          ecuacion: [Q, ' = ', { frac: [cc('N₂O₄'), { sup: [cc('NO₂'), '2'] }] }] },
        { titulo: 'Qué mirar', texto: 'En el juego, elige un cambio y mira la recta: el punto naranja es Q y el verde es K. Fíjate de qué lado de K cae Q y hacia dónde viaja.' },
      ],
    },
    juega: {
      consigna: 'Equilibrio 2 NO₂ ⇌ N₂O₄ (0,3 y 0,9 mol/L, exotérmica). Elige un cambio: Q o K saltan y, en cámara rápida, Q vuelve hasta K.',
      voz: 'La flecha va de Q hacia K. Eso dice hacia dónde avanza.',
      controles: [
        { id: 'k', etiqueta: 'Cambio', opciones: Object.keys(CAMBIOS).map(k => ({ valor: k, texto: CAMBIOS[k].texto })) },
        { id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 5, paso: 0.25, inicio: 0, unidad: 'min', decimales: 2, auto: { velocidad: 1 } },
      ],
      dibujo: val => ({ datos: rectaVuelta(val), estado: {} }),
      lectura: val => { const x = vuelta(val); return [`${f(val.t, 1)} min: `, Q, ` = ${f(x.q, 1)}, `, K, ` = ${f(x.k, 0)}: ${yaEn(x.q, x.k) ? 'ya en equilibrio' : hacia(x.q, x.k)}`]; },
      minimo: 3,
    },
    predice: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q09): el gas inerte entra a volumen y
      // temperatura fijos; Q y K de esta idea se calculan con concentraciones.
      pregunta: 'A la misma mezcla en equilibrio le inyectas argón, que no reacciona, sin cambiar el volumen ni la temperatura. Sube la presión total. ¿Qué pasa?',
      voz: 'Revisa si cambia alguna concentración de la expresión de Q.',
      opciones: [
        { id: 'c', texto: 'No se desplaza: Q sigue igual a K', correcta: true },
        { id: 'productos', texto: 'Avanza hacia N₂O₄, porque subió la presión', error: 'EQ14', siFuera: 'Sería cierto al comprimir: ahí suben las concentraciones. El argón no cambia [NO₂] ni [N₂O₄].' },
        { id: 'reactivos', texto: 'Retrocede hacia NO₂', error: 'QM-INERTE', siFuera: 'Retrocedería si Q pasara a K. Con el volumen fijo, Q no cambia.' },
        { id: 'para', texto: 'La reacción se detiene', error: 'EQ3', siFuera: 'En equilibrio la reacción nunca se detiene: sigue en los dos sentidos.' },
      ],
      dibujo: { datos: rectaQK(KN, KN, { elementos: [{ tipo: 'punto', x: KN, color: 'd', rotulo: 'K = 10', fila: 2 }] }), estado: {} },
      revelar: { datos: rectaQK(KN, KN), estado: {} },
      coincide: 'Coincide: con V fijo, ninguna concentración cambia y Q sigue en K.',
      noCoincide: 'Con V fijo, el argón no cambia ninguna concentración: Q = K.',
    },
    mira: {
      datos: {
        min: 0, max: 25, paso: 1, cada: 5, decimales: 1, variable: '', filas: 3,
        elementos: [
          { tipo: 'punto', x: KN, color: 'd', rotulo: 'K = 10', fila: 3, desde: 1 },
          { tipo: 'punto', x: qDe(0.6, 0.9), color: 'o', rotulo: `con NO₂: Q = ${f(qDe(0.6, 0.9), 1)}`, fila: 2, desde: 2 },
          { tipo: 'salto', a: qDe(0.6, 0.9), b: KN, color: 'o', fila: 2, desde: 2 },
          { tipo: 'punto', x: 4, color: 'd', rotulo: 'caliente: K = 4', fila: 1, desde: 4 },
          { tipo: 'salto', a: KN, b: 4, color: 'o', fila: 1, desde: 4 },
        ],
        alt: 'Recta Q–K: al añadir NO₂, Q baja a 2,5 y la mezcla avanza hacia K = 10; al calentar, es K la que baja a 4 y la mezcla retrocede.',
      },
      voz: 'En cada cambio, primero calcula Q; después compáralo con K.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En equilibrio, el cociente de reacción Q vale lo mismo que K.', ecuacion: [Q, ' = ', { frac: [cc('N₂O₄'), { sup: [cc('NO₂'), '2'] }] }, ' = 0,9 / 0,09 = 10'] },
        { estado: { corte: 2 }, texto: 'Añadir NO₂ baja Q: la mezcla avanza hacia N₂O₄.', ecuacion: [Q, ` = 0,9 / 0,36 = ${f(qDe(0.6, 0.9), 1)} < `, K] },
        { estado: { corte: 3 }, texto: 'Un catalizador no cambia Q ni K: solo llega antes al equilibrio.' },
        { estado: { corte: 4 }, texto: 'Calentar a volumen fijo no cambia Q en el primer instante, porque las concentraciones siguen iguales: cambia K. Aquí K baja y la mezcla retrocede.', ecuacion: [Q, ' = 10 > ', K, ' = 4'] },
      ],
    },
    regla: {
      texto: 'Tras un cambio, compara Q con K. Si Q < K, avanza hacia productos; si Q > K, hacia reactivos; si Q = K, no se desplaza. Solo la temperatura cambia K.',
      ecuacion: [{ llave: [Q], nota: 'ahora' }, ' < ', { llave: [K], nota: 'equilibrio' }, ' →\u00a0productos', '   ·   ', Q, ' > ', K, ' →\u00a0reactivos'],
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q09): Q con concentraciones, gas inerte a V y T fijos.
      condicion: 'Q y K se calculan con concentraciones; un gas inerte agregado a volumen y temperatura fijos no cambia Q, y el catalizador acelera la llegada al equilibrio sin cambiar K.',
      voz: 'El sistema no decide nada: lo dice la comparación.',
    },
    // Así se resuelve: los mismos casos de «Ahora tú» (CASOS_LC, con Q calculado de las concentraciones de después),
    // corridos 900 lugares para que el caso de la misma semilla no sea el de «Ahora tú». La recta, como en su solución.
    resuelve: {
      pieza: 'recta',
      generar(s) {
        const C = CASOS_LC[(s + 900) % CASOS_LC.length], dir = dirLC(C), t = C.tras;
        const signo = dir === 'nada' ? '=' : dir === 'prod' ? '<' : '>';
        const ahora = C.r === 'no2' ? [cc('NO₂'), ` = ${f(t.no2, 2)}   ·   `, cc('N₂O₄'), ` = ${f(t.n2o4, 2)}`]
          : [cc('H₂'), ` = ${f(t.h2, 2)}   ·   `, cc('I₂'), ` = ${f(t.i2, 2)}   ·   `, cc('HI'), ` = ${f(t.hi, 2)}`];
        const cuenta = C.r === 'no2' ? [Q, ` = ${f(t.n2o4, 2)} / ${f(t.no2, 2)}² = ${f(C.q, 2)}`]
          : [Q, ` = ${f(t.hi, 2)}² / (${f(t.h2, 2)} · ${f(t.i2, 2)}) = ${f(C.q, 2)}`];
        const vuelve = { prod: `Al avanzar hacia productos, Q sube hasta llegar a K = ${f(C.k, 0)}. La flecha de la recta va de Q hacia K.`,
          reac: `Al retroceder hacia reactivos, Q baja hasta llegar a K = ${f(C.k, 0)}. La flecha de la recta va de Q hacia K.`,
          nada: 'Q ya es igual a K: no hay nada que corregir y las concentraciones se quedan como están.' }[dir];
        return {
          enunciado: `${C.sis}. ${C.acc}. ¿Hacia dónde evoluciona la mezcla?`,
          dibujo: { datos: rectaQK(C.k, C.k, { elementos: [{ tipo: 'punto', x: C.k, color: 'd', rotulo: `K = ${f(C.k, 0)}`, fila: 2 }] }, C.r), estado: {} },
          pasos: [
            { tipo: 'pide', texto: 'Piden hacia dónde se mueve la mezcla después del cambio: hacia productos, hacia reactivos o a ningún lado.' },
            { tipo: 'datos', texto: [K, ` = ${f(C.k, 0)}. ${C.nota || 'Justo después del cambio, las concentraciones son estas.'}`], ecuacion: ahora },
            { tipo: 'regla', texto: 'Calculo Q con las concentraciones de ahora y lo comparo con K. Si Q es menor, faltan productos; si es mayor, sobran; si es igual, nada cambia.' },
            { tipo: 'cuentas', texto: ['Productos arriba, reactivos abajo, con sus exponentes. Después, comparo con ', K, '.'], ecuacion: [...cuenta, `   ${signo}   `, K, ` = ${f(C.k, 0)}`],
              dibujo: { datos: rectaQK(Math.min(25, C.q), C.k, {}, C.r), estado: {} } },
            { tipo: 'sentido', texto: vuelve },
          ],
          respuesta: [NOM_LC[dir], ': ', Q, ` ${signo} `, K],
        };
      },
    },
    ahoraTu: {
      pieza: 'recta',
      voz: 'Calcula Q después del cambio y compáralo con K.',
      generar(s) {
        const C = CASOS_LC[s % CASOS_LC.length], dir = dirLC(C);
        return {
          pregunta: `${C.sis}. ${C.acc}. ¿Hacia dónde evoluciona la mezcla?`,
          // Errores reales (1 dic, mesa er-rehacer): EQ12 · BQ26. Con el catalizador, «Avanza hacia productos» es la idea
          // de que el catalizador da más producto al final; antes llevaba QM-QK, el código genérico de comparar Q con K.
          opciones: Object.keys(NOM_LC).map(k => (k === dir ? { id: 'c', texto: NOM_LC[k], correcta: true }
            : C.cat && k === 'prod' ? { id: k, texto: NOM_LC[k], error: 'EQ12', siFuera: 'Es cierto que el catalizador acelera la reacción hacia productos, pero acelera igual la inversa. Q sigue igual a K: la mezcla ya está en equilibrio y se queda como está.' }
              : { id: k, texto: NOM_LC[k], error: k === 'nada' ? 'EQ14' : 'QM-QK', siFuera: SI_LC[k] })),
          solucion: { texto: `Después del cambio, Q = ${f(C.q, 2)} y K = ${f(C.k, 0)}.`, ecuacion: [Q, ` = ${f(C.q, 2)} ${dir === 'nada' ? '=' : dir === 'prod' ? '<' : '>'} `, K, ` = ${f(C.k, 0)}`], dibujo: { datos: rectaQK(Math.min(25, C.q), C.k, {}, C.r), estado: {} } },
        };
      },
    },
  };

  // ---------- Laboratorio ----------
  const labRecta = (q, k) => rectaQK(q, k, { max: 50, cada: 2, paso: 5,
    alt: `Recta numérica de 0 a 50 con K = ${f(k, 1)} y Q = ${f(q, 1)}: ${hacia(q, k)}.` });
  // Animación de la mesa: la mezcla armada (círculo abierto, con la manija) evoluciona sola hacia el equilibrio, 5 min
  // en 5 s; el punto lleno es su Q en ese instante y la flecha va de él hasta K. La manija sigue en la Q del armado.
  // La mesa arranca fuera del equilibrio (0,5 y 0,9 mol/L: Q = 3,6) para que el viaje se vea al abrir.
  const labQt = val => { const c = avanza(val.a, val.b, val.T, val.t || 0); return qDe(c.no2, c.n2o4); };
  const labRectaT = val => {
    const q0 = qDe(val.a, val.b), qt = labQt(val), base = labRecta(q0, val.T);
    if (Math.abs(q0 - val.T) < 1e-9) return base;
    const llega = yaEn(qt, val.T);
    return Object.assign(base, {
      elementos: [
        { tipo: 'punto', x: val.T, color: 'd', rotulo: llega ? `Q = K = ${f(val.T, 0)}` : `K = ${f(val.T, 1)}`, fila: 2 },
        { tipo: 'punto', x: q0, color: 'o', abierto: true, fila: 1 },
        ...(llega ? [] : [{ tipo: 'salto', a: qt, b: val.T, color: 'o', fila: 1 }, { tipo: 'punto', x: qt, color: 'o', rotulo: `Q = ${f(qt, 1)}`, fila: 1 }]),
      ],
      alt: `Recta de 0 a 50: la mezcla armada tiene Q = ${f(q0, 1)}; a los ${f(val.t || 0, 1)} min, Q = ${f(qt, 1)} y K = ${f(val.T, 1)}.`,
    });
  };
  // A ⇌ B con [A] + [B] = 1 mol/L: [A](t) = Aeq + (A0 − Aeq)·e^(−(kd + ki)t), Aeq = ki/(kd + ki).
  const labA = (val, x) => { const aeq = val.ki / (val.kd + val.ki); return aeq + (val.a0 - aeq) * Math.exp(-(val.kd + val.ki) * x); };
  const labCurvas = val => {
    const A = x => labA(val, x), aeq = val.ki / (val.kd + val.ki);
    return { datos: ejesEq({
      // Animación: el instante avanza solo (10 min en 5 s); las curvas se dibujan hasta él y lo que falta va punteado.
      curvas: [...hastaT(A, val.t, { color: 'o', rotulo: 'A', en: [7, A(7)] }), ...hastaT(x => 1 - A(x), val.t, { rotulo: 'B', en: [7, 1 - A(7)] })],
      puntos: [{ x: val.t, y: A(val.t), color: 'o', guias: true }, { x: val.t, y: 1 - A(val.t) }],
      alt: `A ⇌ B con k de ida ${f(val.kd, 2)} y de vuelta ${f(val.ki, 2)} por minuto, empezando con ${f(val.a0, 1)} mol/L de A: se aplanan en ${f(aeq, 2)} de A y ${f(1 - aeq, 2)} de B.` }), estado: {} };
  };

  return {
    unidad: 'quimica.equilibrio-quimico',
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/recta.js'],
    historia: {
      texto: 'Algunas mezclas conservan su composición aunque la transformación no haya terminado. En 1864, Cato Guldberg y Peter Waage propusieron la ley de acción de masas, que después se revisó hasta su forma moderna. No basta con decir que un sistema «se opone» a un cambio: hacen falta variables, temperatura y una comparación con números.',
      pregunta: '¿Cómo puede algo estar quieto si por dentro sigue cambiando?',
      fuente: { titulo: 'OpenStax, Chemistry 2e, §13.2 y §13.3', url: 'https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle' },
    },
    // Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso. Los ejemplos se calculan aquí.
    glosario: [
      { termino: 'equilibrio químico', formas: ['equilibrio químico', 'equilibrio', 'equilibrios'],
        def: 'Estado en que la reacción directa y la inversa ocurren con la misma rapidez: las concentraciones dejan de cambiar.',
        ver: ['reacción reversible', 'constante de equilibrio'] },
      { termino: 'reacción reversible', formas: ['reacción reversible', 'reacciones reversibles', 'reversible'],
        def: 'Ocurre en los dos sentidos a la vez: los productos también vuelven a formar reactivos. Se escribe ⇌.',
        ver: ['reacción directa', 'reacción inversa'] },
      { termino: 'reacción directa', def: 'El sentido que va de reactivos a productos, de izquierda a derecha en la ecuación.',
        ver: ['reacción inversa'] },
      { termino: 'reacción inversa', formas: ['reacción inversa', 'reacciones inversas'], def: 'El sentido que va de productos a reactivos, de derecha a izquierda en la ecuación.',
        ver: ['reacción directa'] },
      { termino: 'constante de equilibrio', simbolo: 'K', formas: ['constante de equilibrio', 'constante K'],
        def: 'Cociente fijo de las concentraciones de equilibrio, productos sobre reactivos con sus exponentes. Solo cambia con la temperatura.',
        ejemplo: `2 NO₂ ⇌ N₂O₄ con 0,3 y 0,9 mol/L: Kc = 0,9 / 0,3² = ${f(qDe(0.3, 0.9), 0)}.`, ver: ['cociente de reacción', 'acción de masas'] },
      { termino: 'cociente de reacción', simbolo: 'Q', def: 'La misma cuenta que K, pero con las concentraciones de este momento. Se compara con K.',
        ejemplo: `Con 0,6 y 0,9 mol/L: Q = 0,9 / 0,6² = ${f(qDe(0.6, 0.9), 1)}, menor que 10: avanza a productos.`, ver: ['constante de equilibrio'] },
      { termino: 'acción de masas', formas: ['ley de acción de masas', 'acción de masas'], def: 'En equilibrio, productos sobre reactivos con sus exponentes da un número fijo a cada temperatura.',
        ver: ['constante de equilibrio'] },
      { termino: 'grado de reacción', simbolo: 'α', def: 'Fracción del reactivo que llega a reaccionar hasta el equilibrio; va de 0 a 1.',
        ejemplo: `De 10 moléculas de N₂O₄ se rompen 3: α = ${f(3 / 10, 1)}.`, ver: ['disociación', 'tabla inicio–cambio–equilibrio'] },
      { termino: 'disociación', formas: ['disociación', 'disocia', 'disocian', 'se disocia'],
        def: 'Ruptura de una molécula en otras más pequeñas, como el N₂O₄ que se separa en dos NO₂.', ver: ['grado de reacción'] },
      { termino: 'tabla inicio–cambio–equilibrio', def: 'Cuadro con lo que hay al inicio, lo que reacciona y lo que queda de cada sustancia.',
        ver: ['grado de reacción'] },
      { termino: 'principio de Le Châtelier', formas: ['principio de Le Châtelier', 'Le Châtelier'],
        def: 'Si se altera un equilibrio, la mezcla se desplaza en el sentido que contrarresta, en parte, ese cambio.',
        ver: ['cociente de reacción'] },
      { termino: 'hemoglobina', def: 'Proteína de la sangre que se une al oxígeno en los pulmones y lo suelta en el resto del cuerpo.',
        ver: ['equilibrio químico'] },
    ],
    // Laboratorio (docs/teoria.md §4b): mesas sin preguntas. La primera deja armar cualquier mezcla de NO₂ y N₂O₄ (y
    // calentar): el punto Q se arrastra por la recta y, desde la 0.2.0, la mezcla viaja sola hasta K. La segunda cambia las dos
    // constantes de rapidez y el punto de partida (solo A, solo B o mitad): se llega al mismo equilibrio desde cualquier
    // lado, que la idea 1 solo enuncia. Las lecturas dicen entradas y resultado, para que el caso guardado se lea solo.
    laboratorio: [
      {
        id: 'mezcla-libre', titulo: 'Arma la mezcla y compara', pieza: 'recta',
        consigna: 'Arma 2 NO₂ ⇌ N₂O₄ con [NO₂], [N₂O₄] y la temperatura. En cámara rápida, mira cómo Q viaja desde tu mezcla hasta K.',
        controles: [
          { id: 'a', etiqueta: '[NO₂]', color: 'c-o', min: 0.2, max: 0.6, paso: 0.05, inicio: 0.5, unidad: 'mol/L', decimales: 2 },
          { id: 'b', etiqueta: '[N₂O₄]', color: 'c-o', min: 0.1, max: 2, paso: 0.1, inicio: 0.9, unidad: 'mol/L', decimales: 1 },
          { id: 'T', etiqueta: 'T', opciones: [{ valor: 10, texto: 'Frío (K = 10)' }, { valor: 4, texto: 'Caliente (K = 4)' }] },
          { id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 5, paso: 0.25, inicio: 0, unidad: 'min', decimales: 2, auto: { velocidad: 1 } },
        ],
        dibujo: val => ({ datos: labRectaT(val), estado: {} }),
        lectura: val => { const q = labQt(val); return [`${f(val.a, 2)} y ${f(val.b, 1)} mol/L → `, Q, ` = ${f(q, 1)}: ${yaEn(q, val.T) ? 'ya en equilibrio' : hacia(q, val.T).split(' (')[0]}`]; },
        // Q se agarra y se corre: con [NO₂] fijo, mover Q es cambiar [N₂O₄] = Q·[NO₂]² (la inversa exacta de donde).
        arrastres: [{ id: 'q', etiqueta: 'Q de la mezcla: mueve el N₂O₄', color: 'c-o',
          donde: val => { const g = Kit.piezas.recta.geometria(labRecta(qDe(val.a, val.b), val.T)), q = qDe(val.a, val.b);
            return { x: g.x(q), y: g.filaY(Math.abs(q - val.T) > 1e-9 ? 1 : 2) }; },
          mover: (pt, val) => { const g = Kit.piezas.recta.geometria(labRecta(qDe(val.a, val.b), val.T)), q = (pt.x - g.x(0)) * 50 / (g.x(50) - g.x(0));
            return { b: q * val.a * val.a }; } }],
        // Retos (docs/teoria.md §4d): los comprueban qDe y la K de la temperatura, lo mismo que pinta la recta.
        invitaciones: [
          { texto: 'Calienta y arma una mezcla que ya esté en equilibrio.',
            logrado: val => val.T === 4 && Math.abs(qDe(val.a, val.b) - val.T) < 1e-9,
            bien: 'Con K = 4 hacen falta otras concentraciones: la temperatura movió la meta.' },
          { texto: 'En frío, arma una mezcla que tenga que retroceder hacia NO₂.',
            logrado: val => val.T === 10 && qDe(val.a, val.b) > val.T,
            bien: 'Sobra N₂O₄ para ese K y la mezcla lo deshace: principio de Le Châtelier.' },
          { texto: 'Lleva Q al valor más alto que permite la mesa.',
            logrado: val => Math.abs(qDe(val.a, val.b) - qDe(0.2, 2)) < 1e-9,
            bien: 'Poco NO₂ y mucho N₂O₄: el cuadrado de abajo pesa mucho.' },
          { texto: 'Guarda dos mezclas distintas, las dos en equilibrio en frío.',
            logrado: (val, guardados) => val.T === 10 && Math.abs(qDe(val.a, val.b) - val.T) < 1e-9
              && guardados.some(g => g.T === 10 && g.a !== val.a && Math.abs(qDe(g.a, g.b) - g.T) < 1e-9)
              && guardados.some(g => g.a === val.a && g.b === val.b && g.T === val.T),
            bien: 'Concentraciones distintas, el mismo K: el equilibrio no es un solo par de números.',
            // Testigo: con t animado la grilla crece y la muestra de pares no da con estas dos (0,2 y 0,4; 0,3 y 0,9).
            testigo: [{ a: 0.2, b: 0.4, T: 10, t: 0 }, { a: 0.3, b: 0.9, T: 10, t: 0 }] },
        ],
      },
      {
        id: 'desde-cualquier-lado', titulo: 'Desde cualquier lado', pieza: 'ejes',
        consigna: 'A ⇌ B avanza sola (10 min en 5 s). Cambia las rapideces de ida y de vuelta y desde dónde empieza: mira dónde se aplanan.',
        controles: [
          { id: 'kd', etiqueta: 'k ida', color: 'c-h', min: 0.1, max: 0.5, paso: 0.05, inicio: 0.3, unidad: '/min', decimales: 2 },
          { id: 'ki', etiqueta: 'k vuelta', color: 'c-h', min: 0.1, max: 0.5, paso: 0.05, inicio: 0.15, unidad: '/min', decimales: 2 },
          { id: 'a0', etiqueta: 'Empieza', opciones: [{ valor: 1, texto: 'Solo A' }, { valor: 0, texto: 'Solo B' }, { valor: 0.5, texto: 'Mitad y mitad' }] },
          { id: 't', etiqueta: 't', color: 'c-i', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'min', decimales: 0, auto: { velocidad: 2 } },
        ],
        dibujo: val => labCurvas(val),
        lectura: val => { const A = labA(val, val.t); return [K, ` = ${f(val.kd / val.ki, 2)} · a los ${f(val.t, 1)} min: A ${f(A, 2)}, B ${f(1 - A, 2)}`]; },
        arrastres: [{ id: 'instante', etiqueta: 'instante sobre la curva de A', color: 'c-i',
          donde: val => { const g = Kit.piezas.ejes.geometria(labCurvas(val).datos); return { x: g.X(val.t), y: g.Y(labA(val, val.t)) }; },
          mover: (pt, val) => { const g = Kit.piezas.ejes.geometria(labCurvas(val).datos); return { t: (pt.x - g.X(0)) * 10 / (g.X(10) - g.X(0)) }; } }],
        // Retos: los comprueba labA, la misma curva que se dibuja (labA en t → ∞ es el nivel donde se aplana).
        invitaciones: [
          { texto: 'Haz que A y B se aplanen en partes iguales.',
            logrado: val => Math.abs(labA(val, Infinity) - 0.5) < 1e-9 && val.a0 !== 0.5,
            bien: 'Reacción directa y reacción inversa igual de rápidas: K = 1. ¿Y desde solo B?' },
          { texto: 'Empieza solo con B y llega a un minuto donde haya más B que A.',
            logrado: val => val.a0 === 0 && val.t > 0 && 1 - labA(val, val.t) > labA(val, val.t) && labA(val, Infinity) < 0.5,
            bien: 'Aunque B se deshace, el equilibrio queda del lado de B: la ida le gana.' },
          { texto: 'Logra un equilibrio con menos de 0,2 mol/L de A.',
            logrado: val => labA(val, Infinity) < 0.2,
            bien: 'La ida tiene que ser más de cuatro veces la vuelta.' },
          { texto: 'Guarda dos casos con las mismas k: uno desde solo A y otro desde solo B.',
            logrado: (val, guardados) => (val.a0 === 0 || val.a0 === 1)
              && guardados.some(g => g.kd === val.kd && g.ki === val.ki && (g.a0 === 0 || g.a0 === 1) && g.a0 !== val.a0)
              && guardados.some(g => g.kd === val.kd && g.ki === val.ki && g.a0 === val.a0 && g.t === val.t),
            bien: 'Desde los dos lados se aplanan en el mismo nivel: es una reacción reversible.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'mezcla-libre': ['le-chatelier'],
      'desde-cualquier-lado': ['equilibrio-dinamico'],
    },
    ideas: [dinamico, kc, grado, chatelier],
  };
});
