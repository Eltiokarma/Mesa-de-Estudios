/*
 * Teoría de «Ecuaciones trigonométricas» (trigonometria.ecuaciones-trigonometricas), para 5.º de secundaria y
 * preuniversitario. Fuente del contenido: la propuesta docs/etapa13/propuesta-trigonometria.md (Etapa 13, 3 dic; Gerson
 * delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y rigurosa: la calculadora
 * da un solo ángulo; la ecuación pide todos los del intervalo.
 *
 * Seis ideas: `cortes-recta` (sen x = u en una vuelta: α y 180° − α; una con u = ±1; ninguna fuera de [−1; 1]),
 * `coseno-tangente` (cos x = u: α y 360° − α; tan x = u: α y α + 180°), `solucion-general` (las familias con k entero),
 * `extremos` (las soluciones de un intervalo, con sus extremos; cuántas y cuánto suman), `argumento` (sen 2x = u: se
 * resuelve para 2x y se despeja x en todo, también el salto) y `factorizar` (un producto vale 0 si un factor vale 0; no se
 * divide entre sen x; de una cuadrática en sen x se descartan los valores fuera de [−1; 1]).
 * Objeto de cada primera pantalla (piezas de la rama, sin cambios; dibujos de prueba): la rueda trasera de una bicicleta
 * volteada en el taller, con su válvula P (trig-pos, bici); la misma rueda con una cinta vertical y la lámpara de dos haces
 * (trig-ct, pared); la rueda junto a su gráfica (trig-fn, bici); la rueda de la fortuna junto a su gráfica (trig-fn,
 * rueda); la bicicleta con plato y piñón (trig-fn, bici con B = 2); la rueda con dos cintas.
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, «colores por dirección»):
 *   - carmín (h): x, el ángulo que se busca, sus marcas en el eje, el tramo pintado de un intervalo y la respuesta-ángulo;
 *   - naranja (o): lo vertical: el valor de sen y tan (la altura, la mancha), la cinta horizontal y u con sen o tan;
 *   - turquesa (i): lo horizontal: el valor de cos (el avance), la cinta vertical, c y u con cos;
 *   - violeta (f): α, el valor principal (un punto de la rama de la inversa);
 *   - tinta: k, a, b, t, ejes, objetos y los conteos.
 *   Verde: no se usa. Lo comprueba ecuaciones-trigonometricas.test.js.
 * Letras (propuesta §5, campo `letras`): x el ángulo que se busca; α el valor principal; u el valor de la razón; k un
 * entero; a y b los extremos de un intervalo; c el número del segundo factor (idea 6); t el valor de sen x al cambiar de
 * variable; P la válvula.
 * Lo que no entra: identidades de arcos compuestos, múltiples y de transformación; inecuaciones; sistemas de dos incógnitas.
 * Errores: TR12, TR16, TR21 y TR22 (parciales; docs/investigacion/trigonometria-ideas-erroneas.md, BT16); hipótesis
 * ECU-* de la propuesta (decisión 8), DESP y BORD (de la investigación de ChatGPT, sin respaldo propio).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: resolver una ecuación trigonométrica es hallar todos los ángulos del intervalo que la cumplen.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: lista las soluciones de una vuelta, escribe la solución general, cuenta y suma las de un
 *     intervalo, resuelve con 2x adentro y factoriza sin perder soluciones.
 *   Orden de atención: 1.º el objeto (rueda, lámpara) · 2.º la cinta y sus cortes · acción: girar o mover el tramo.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué la calculadora da un solo ángulo si la ecuación tiene dos por vuelta, uno o ninguno?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-pos.js'), require('../../../nucleo/kit/piezas/trig-ct.js'), require('../../../nucleo/kit/piezas/trig-fn.js'), require('../../../nucleo/kit/piezas/trig-solucion-3d.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-pos'], root.Kit.piezas['trig-ct'], root.Kit.piezas['trig-fn']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TPOS, TCT, TFN) {
  'use strict';

  // ======================= Ayudas (Etapa 13) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180, deg = r => r * 180 / PI;
  const fx = (v, d = 2) => Kit.formatear(v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const X = dH('x'), AL = dF('α');
  // u lleva el color de la dirección de su función: naranja con sen y tan (vertical), turquesa con cos (horizontal).
  const DIR = { sen: 'o', tan: 'o', cos: 'i' };
  const dU = (fn, t = 'u') => ({ v: `c-${DIR[fn]}`, t });
  const red = a => Math.round(a * 1e6) / 1e6;
  const m360 = g => red(((g % 360) + 360) % 360);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Un ángulo en grados como se escribe: «−30°», «22,5°».
  const GR = g => `${String(red(g) * 1).replace('-', '−').replace('.', ',')}°`;
  // k·π/d como se escribe: «7π/6», «−π/2», «0».
  function piQ(k, d = 1) {
    if (d < 0) { k = -k; d = -d; }
    const g = mcd(k, d) || 1; k /= g; d /= g;
    if (k === 0) return '0';
    return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`;
  }
  const piG = g => piQ(Math.round(g * 2), 360);   // grados (enteros o medios) → radianes («−30» → «−π/6»)
  const ent = n => (n < 0 ? `−${-n}` : `${n}`);
  // Una lista de ángulos como se dice: «30° y 150°», «0°, 180° y 360°».
  const yLista = xs => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  // Valores exactos de los notables.
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2']];
  const exactoDe = v => { const e = EXA.find(([n]) => Math.abs(Math.abs(v) - n) < 1e-9); return e ? (v < -1e-9 ? '−' : '') + e[1] : null; };
  const U = { '0': 0, '1/2': 0.5, '−1/2': -0.5, '√2/2': Math.SQRT2 / 2, '−√2/2': -Math.SQRT2 / 2, '√3/2': Math.sqrt(3) / 2, '−√3/2': -Math.sqrt(3) / 2,
    '1': 1, '−1': -1, '√3': Math.sqrt(3), '−√3': -Math.sqrt(3), '√3/3': Math.sqrt(3) / 3, '−√3/3': -Math.sqrt(3) / 3 };
  const NOMF = { sen: 'seno', cos: 'coseno', tan: 'tangente' };
  const FN = { sen: g => Math.sin(rad(g)), cos: g => Math.cos(rad(g)), tan: g => Math.tan(rad(g)) };
  // El valor principal (grados), con las ramas de la unidad anterior.
  const ARC = {
    sen: v => (Math.abs(v) <= 1 + 1e-12 ? red(deg(Math.asin(Math.max(-1, Math.min(1, v))))) : NaN),
    cos: v => (Math.abs(v) <= 1 + 1e-12 ? red(deg(Math.acos(Math.max(-1, Math.min(1, v))))) : NaN),
    tan: v => red(deg(Math.atan(v))),
  };
  // Las soluciones de fn x = v en [0°; 360°⟩, ordenadas (con la regla de cada función).
  function vuelta(fn, v) {
    const a = ARC[fn](v);
    if (!Number.isFinite(a)) return [];
    const c = fn === 'sen' ? [a, 180 - a] : fn === 'cos' ? [a, 360 - a] : [a, a + 180];
    return [...new Set(c.map(m360))].sort((p, q) => p - q);
  }
  // Todas las soluciones de fn(x) = v con x en [lo; hi] (o ⟨…⟩ si abierto), sumando vueltas a las de la primera.
  function enTramo(fn, v, lo, hi, abiertoLo = false, abiertoHi = false) {
    const paso = 360, out = new Set();
    for (const s of vuelta(fn, v)) for (let q = -6; q <= 6; q++) {
      const t = red(s + paso * q);
      if ((abiertoLo ? t > lo + 1e-9 : t >= lo - 1e-9) && (abiertoHi ? t < hi - 1e-9 : t <= hi + 1e-9)) out.add(t);
    }
    return [...out].sort((p, q) => p - q);
  }
  function azar(sem) {
    let q = (sem * 2654435761 + 913913) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja).
  function opcionesET(correcta, distractores) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || d.texto === null || d.texto === undefined || vistos.has(d.texto)) continue;
      vistos.add(d.texto);
      ops.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 5);
  }
  // Un caso de «Ahora tú» que no repite un ejemplo, la predicción ni «Así se resuelve» de su idea.
  const firma = x => Kit.plano(x).replace(/\s+/g, ' ').trim();
  function sinRepetir(caso, sem, idea) {
    const previos = new Set((idea.ejemplos || []).map(e => firma(e.enunciado)).concat([firma(idea.predice.pregunta)]));
    const deRes = new Set();
    if (idea.resuelve) for (let s = 0; s < 12; s++) deRes.add(firma(idea.resuelve.generar(s).enunciado));
    for (let i = 0; i < 300; i++) {
      const c = caso(azar(sem * 7 + 17 + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(firma(c.pregunta)) && !deRes.has(firma(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }

  // ---------- Figuras ----------
  // La rueda trasera de una bicicleta volteada (trig-pos, bici) de radio 1, sin los nombres de los ejes.
  const VR = { x: [-1.75, 1.75], y: [-1.45, 1.45] };
  const BICI = (extra = {}) => Object.assign({ ventana: VR, nombres: ['', ''], objeto: { tipo: 'bici', r: 1 } }, extra);
  const figR = datos => ({ pieza: 'trig-pos', datos, estado: {} });
  const figC = datos => ({ pieza: 'trig-ct', datos, estado: {} });
  const figF = datos => ({ pieza: 'trig-fn', datos, estado: {} });
  const P_ = (g, extra = {}) => Object.assign({ x: Math.cos(rad(g)), y: Math.sin(rad(g)) }, extra);
  // Lado del rótulo de un punto de la rueda: hacia afuera, arriba o abajo según la mitad (cada ángulo en su punto).
  const ladoDe = g => (Math.cos(rad(g)) >= -1e-9 ? (Math.sin(rad(g)) >= -1e-9 ? 'ne' : 'se') : (Math.sin(rad(g)) >= -1e-9 ? 'no' : 'so'));
  const sol = (g, extra = {}) => P_(g, Object.assign({ color: 'h', rotulo: GR(g), lado: ladoDe(g) }, extra));
  const giro = (g, extra = {}) => Object.assign({ de: 0, a: g, r: 0.3, espiral: 0, flecha: false, color: 'h' }, extra);
  const altura = (g, extra = {}) => Object.assign({ de: [Math.cos(rad(g)), 0], a: [Math.cos(rad(g)), Math.sin(rad(g))], color: 'o' }, extra);
  const avance = (g, extra = {}) => Object.assign({ de: [0, Math.sin(rad(g))], a: [Math.cos(rad(g)), Math.sin(rad(g))], color: 'i' }, extra);
  const cintaH = (u, extra = {}) => Object.assign({ y: u, color: 'o' }, extra);
  const cintaV = (u, extra = {}) => Object.assign({ x: u, color: 'i' }, extra);
  // La rueda con una cinta horizontal a la altura u (las soluciones, solo si se piden).
  const RUEDA_H = (u, extra = {}) => BICI(Object.assign({ rectas: Math.abs(u) <= 1.4 ? [cintaH(u)] : [] }, extra));
  const RUEDA_V = (u, extra = {}) => BICI(Object.assign({ rectas: Math.abs(u) <= 1.7 ? [cintaV(u)] : [] }, extra));
  // Muestra de una función para las gráficas de trig-fn (x en radianes).
  const muestra = (h, a, b, n = 240) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [t, h(t)]; });

  // ======================= Idea 1: seno, una altura y dos giros =======================
  // Cambia: el giro x de la válvula, de 0° a 345°. · Permanece: la rueda de radio 1 y la cinta a la altura 1/2. ·
  // Progresa: la altura de la válvula frente a la cinta (arriba, en la cinta o abajo). · Se reserva: la cinta debajo del
  // eje (la predicción) y las cintas a 1 y a 3/2 (Mira). · Debe verse: la cinta se toca dos veces por vuelta.
  const D1 = {
    notables: 'sen 30° = 1/2; sen 45° = √2/2; sen 60° = √3/2; sen 90° = 1.',
    espejo: 'sen(180° − x) = sen x.',
    signo: 'Debajo del eje la altura es negativa: sen 210° = −1/2.',
    signoG: 'sen(−x) = −sen x.',
    arc: 'arcsen u es el ángulo entre −90° y 90° cuyo seno es u.',
    rango: 'sen x siempre está entre −1 y 1.',
    vuelta: '[0°; 360°⟩ es una vuelta: incluye 0° y deja fuera 360°.',
    dosGiros: 'En [0°; 360°⟩, sen x = u da α y 180° − α (α = arcsen u); un α negativo se escribe α + 360°.',
  };
  function rueda1(g) {
    const u = 0.5, s = Math.sin(rad(g)), toca = Math.abs(s - u) < 1e-9;
    return BICI({ objeto: { tipo: 'bici', r: 1, valvula: g },
      rectas: [cintaH(u)], arcos: g ? [giro(g, { r: 0.26 })] : [], segmentos: Math.abs(s) > 0.04 ? [altura(g)] : [],
      puntos: [P_(g, { color: 'h', rotulo: `P: ${GR(g)}`, lado: ladoDe(g) })],
      alt: `Rueda de bicicleta volteada, de radio 1: la válvula P giró ${GR(g)} desde la derecha; la cinta naranja marca la altura 1/2 y la válvula ${toca ? 'la toca' : s > u ? 'queda arriba de ella' : 'queda debajo de ella'}` });
  }
  function lectura1(g) {
    const s = Math.sin(rad(g)), v = exactoDe(s), txt = v ? ` = ${v}` : ` ≈ ${fx(s)}`;
    const donde = Math.abs(s - 0.5) < 1e-9 ? 'P toca la cinta' : s > 0.5 ? 'P está arriba de la cinta' : 'P está debajo de la cinta';
    return [dO('sen'), ` ${GR(g)}${txt}: ${donde}`];
  }
  // Ejemplos de la idea 1 (cuentas rehechas aparte, scratchpad e13/trigonometria/cuentas-ejemplos.js: cada solución con
  // Math.sin en un barrido de 0,5° de la vuelta; cada distractor desde su error en ecuaciones-trigonometricas.test.js).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Seno igual a 1/2', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen sen x = 1/2?',
      datos: [D1.notables, D1.espejo],
      figura: figR(RUEDA_H(0.5, { alt: 'Rueda de radio 1 con una cinta naranja a la altura 1/2' })),
      solucion: [{ texto: 'La cinta a 1/2 corta la rueda en dos puntos, uno a cada lado del eje vertical. El de la derecha es 30°:', ecuacion: ['sen 30° = 1/2'] },
        { texto: 'El de la izquierda es su espejo, con la misma altura:', ecuacion: ['180° − 30° = 150°'] }],
      respuesta: [X, ' = ', dH('30°'), ' o ', X, ' = ', dH('150°')] },
    { nivel: 1, titulo: 'La cinta en la cima', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen sen x = 1?',
      datos: ['sen 90° = 1.', D1.rango],
      figura: figR(RUEDA_H(1, { alt: 'Rueda de radio 1 con una cinta naranja que toca la rueda arriba' })),
      solucion: [{ texto: 'La altura 1 es la más alta de la rueda: la cinta solo la toca arriba del todo, en un punto. Los dos giros de siempre se juntan en uno:', ecuacion: ['sen 90° = 1'] }],
      respuesta: [X, ' = ', dH('90°'), ', una sola'] },
    { nivel: 1, titulo: 'Más alto que la rueda', enunciado: '¿Cuántas soluciones tiene sen x = 2 en [0°; 360°⟩?',
      datos: [D1.rango],
      solucion: [{ texto: 'Ningún seno pasa de 1, y aquí el seno tendría que valer 2:', ecuacion: ['2 > 1'] }],
      respuesta: [neg('Ninguna')] },
    { nivel: 1, titulo: 'Altura cero', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen sen x = 0?',
      datos: ['sen 0° = 0.', D1.espejo, D1.vuelta],
      figura: figR(RUEDA_H(0, { alt: 'Rueda de radio 1 con una cinta naranja a la altura del eje' })),
      solucion: [{ texto: 'La cinta a la altura del eje corta la rueda a la derecha, en 0°, y a la izquierda:', ecuacion: ['180° − 0° = 180°'] },
        { texto: '360° no entra: es el mismo punto que 0° y la vuelta lo deja fuera.' }],
      respuesta: [X, ' = ', dH('0°'), ' o ', X, ' = ', dH('180°')] },
    { nivel: 1, titulo: 'Abajo del todo', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen sen x = −1?',
      datos: ['sen 270° = −1.', D1.rango],
      figura: figR(RUEDA_H(-1, { alt: 'Rueda de radio 1 con una cinta naranja que toca la rueda abajo' })),
      solucion: [{ texto: 'La altura −1 es la más baja: la cinta toca la rueda solo abajo del todo:', ecuacion: ['sen 270° = −1'] }],
      respuesta: [X, ' = ', dH('270°'), ', una sola'] },
    { nivel: 2, titulo: 'Con un signo menos', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen sen x = −√2/2?',
      datos: [D1.notables, D1.arc, D1.signoG],
      figura: figR(RUEDA_H(-Math.SQRT2 / 2, { alt: 'Rueda de radio 1 con una cinta naranja debajo del eje' })),
      solucion: [{ texto: 'La calculadora da el valor principal, que queda fuera de la vuelta:', ecuacion: [AL, ' = arcsen(−√2/2) = −45°'] },
        { texto: 'Los dos giros de la vuelta son el espejo de α y α más una vuelta:', ecuacion: ['180° − (−45°) = 225°', SEP, '−45° + 360° = 315°'] }],
      respuesta: [X, ' = ', dH('225°'), ' o ', X, ' = ', dH('315°')] },
    { nivel: 2, titulo: 'Despejar primero', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen 2 sen x − √3 = 0?',
      datos: [D1.notables, D1.espejo],
      solucion: [{ texto: 'Primero se despeja el seno:', ecuacion: ['2 sen x = √3', SEP, 'sen x = √3/2'] },
        { texto: 'El giro de la derecha es 60°, y su espejo:', ecuacion: ['180° − 60° = 120°'] }],
      respuesta: [X, ' = ', dH('60°'), ' o ', X, ' = ', dH('120°')] },
    { nivel: 2, titulo: 'Una rueda de 40 cm', enunciado: 'La rueda de una bicicleta mide 40 cm de radio. ¿En qué giros de [0°; 360°⟩ la válvula queda 20√2 cm sobre el eje?',
      datos: ['La altura de la válvula sobre el eje es 40 · sen x, en centímetros.', D1.notables, D1.espejo],
      figura: figR(RUEDA_H(Math.SQRT2 / 2, { alt: 'Rueda de bicicleta con una cinta naranja sobre el eje; el dibujo no está a escala' })),
      solucion: [{ texto: 'La altura entre el radio da el seno:', ecuacion: ['sen x = 20√2 ÷ 40 = √2/2'] },
        { texto: 'El giro de la derecha es 45°, y su espejo:', ecuacion: ['180° − 45° = 135°'] }],
      respuesta: [X, ' = ', dH('45°'), ' o ', X, ' = ', dH('135°')] },
    { nivel: 2, titulo: 'Un seno que no existe', enunciado: '¿Cuántas soluciones tiene 3 sen x − 4 = 0 en [0°; 360°⟩?',
      datos: [D1.rango],
      solucion: [{ texto: 'Se despeja el seno:', ecuacion: ['3 sen x = 4', SEP, 'sen x = 4/3'] },
        { texto: '4/3 es más que 1, y ningún seno pasa de 1: la cinta queda por encima de la rueda.' }],
      respuesta: [neg('Ninguna')] },
    { nivel: 2, titulo: 'La mayor de la vuelta', enunciado: '¿Cuál es la mayor solución de 2 sen x + √3 = 0 en [0°; 360°⟩?',
      datos: [D1.notables, D1.arc, D1.signoG],
      solucion: [{ texto: 'Se despeja y se busca el valor principal:', ecuacion: ['sen x = −√3/2', SEP, AL, ' = arcsen(−√3/2) = −60°'] },
        { texto: 'Los dos giros de la vuelta, y el mayor:', ecuacion: ['180° − (−60°) = 240°', SEP, '−60° + 360° = 300°'] }],
      respuesta: [X, ' = ', dH('300°')] },
    { nivel: 3, titulo: 'Suma de las soluciones', enunciado: '¿Cuánto suman las soluciones de 2 sen x + 1 = 0 en [0°; 360°⟩?',
      alternativas: ['180°', '210°', '360°', '540°'],
      datos: [D1.notables, D1.arc, D1.signoG],
      solucion: [{ texto: 'Se despeja y se busca el valor principal:', ecuacion: ['sen x = −1/2', SEP, AL, ' = arcsen(−1/2) = −30°'] },
        { texto: 'Los dos giros de la vuelta son 210° y 330°, y su suma:', ecuacion: ['180° − (−30°) = 210°', SEP, '−30° + 360° = 330°', SEP, '210° + 330° = 540°'] },
        { texto: '180° usa 1/2 en vez de −1/2, y suma 30° y 150°. 210° deja solo el primer giro. 360° usa la regla del coseno, con 330° y 30°:', ecuacion: ['30° + 150° = 180°', SEP, '330° + 30° = 360°'] }],
      respuesta: [neg('D'), ': ', dH('540°')] },
    { nivel: 3, titulo: '¿Cuántas en la vuelta?', enunciado: '¿Cuántas soluciones tiene 5 sen x − 5 = 0 en [0°; 360°⟩?',
      alternativas: ['Infinitas', 'Ninguna', 'Una', 'Dos'],
      datos: ['sen 90° = 1.', D1.rango],
      solucion: [{ texto: 'Se despeja el seno:', ecuacion: ['5 sen x = 5', SEP, 'sen x = 1'] },
        { texto: 'La altura 1 solo se alcanza arriba del todo, en 90°: una sola solución en la vuelta.' },
        { texto: '«Dos» supone que siempre hay dos; con 1 los dos giros se juntan. «Ninguna» deja fuera el borde, y el 1 sí se alcanza. «Infinitas» cuenta todas las vueltas, no solo una.' }],
      respuesta: [neg('C'), ': ', neg('una'), ', ', X, ' = ', dH('90°')] },
    { nivel: 3, titulo: 'Rueda de la fortuna', enunciado: 'Una rueda de la fortuna de 20 m de radio tiene su eje a 22 m del suelo. ¿En qué giros de [0°; 360°⟩, desde la derecha, está la canastilla a 32 m del suelo?',
      alternativas: ['Solo 30°', '30° y 330°', 'En ninguno', '30° y 150°'],
      datos: ['Altura sobre el eje = 20 · sen x, en metros.', D1.notables, D1.espejo, D1.rango],
      solucion: [{ texto: 'La altura sobre el eje es 32 − 22 = 10 m. Entre el radio da el seno:', ecuacion: ['sen x = 10 ÷ 20 = 1/2'] },
        { texto: 'El giro de la derecha es 30°, y su espejo, 150°.' },
        { texto: '«En ninguno» mide desde el suelo: 32 ÷ 20 = 1,6, que pasa de 1. «Solo 30°» olvida el espejo. «30° y 330°» usa la regla del coseno, 360° − 30°.' }],
      respuesta: [neg('D'), ': ', dH('30°'), ' y ', dH('150°')] },
    { nivel: 3, titulo: 'La mayor, con √2', enunciado: '¿Cuál es la mayor solución de √2 · sen x + 1 = 0 en [0°; 360°⟩?',
      alternativas: ['315°', '225°', '135°', '−45°', '45°'],
      datos: [D1.notables, D1.signoG, D1.dosGiros],
      solucion: [{ texto: 'Se despeja el seno y se busca el valor principal:', ecuacion: ['sen x = −1/√2 = −√2/2', SEP, AL, ' = arcsen(−√2/2) = −45°'] },
        { texto: 'Los dos giros de la vuelta son 225° y 315°; el mayor es 315°.' },
        { texto: '225° es el menor. 135° y 45° salen de quitar el signo: sen x = √2/2 da 45° y 135°. −45° es el de la calculadora, que no está en la vuelta.' }],
      respuesta: [neg('A'), ': ', dH('315°')] },
    { nivel: 3, titulo: 'Arriba o abajo', enunciado: 'La válvula de una rueda de 30 cm de radio debe quedar a 15 cm del eje, arriba o abajo. ¿Cuántos giros de [0°; 360°⟩ lo cumplen?',
      alternativas: ['Cuatro', 'Uno', 'Dos'],
      datos: ['Altura sobre el eje = 30 · sen x, en centímetros.', D1.notables, D1.espejo, D1.signoG],
      solucion: [{ texto: 'Arriba, sen x = 15 ÷ 30 = 1/2: dos giros, 30° y 150°. Abajo, sen x = −1/2: otros dos, 210° y 330°.' },
        { texto: 'En total, cuatro. «Dos» cuenta solo los de arriba; «Uno» se queda con el giro de la calculadora, 30°.' }],
      respuesta: [neg('A'), ': ', neg('cuatro')] },
  ];

  // «Ahora tú» de la idea 1: las soluciones de un notable (1), cuántas tiene una ecuación despejada (2) y la suma (3).
  const SEN_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2'];
  const par = xs => yLista(xs.map(GR));
  // Sin −1/2: es el caso de la Predice (lector en frío, 3 dic).
  function casoParSen(rr) {
    const ut = rr.uno(SEN_U.filter(t => t !== '−1/2')), u = U[ut], s = vuelta('sen', u), a = ARC.sen(u);
    const signo = vuelta('sen', -u), cosP = [m360(a), m360(-a)].sort((p, q) => p - q);
    return {
      pregunta: ['¿Qué ángulos de [0°; 360°⟩ cumplen ', dO('sen'), ' ', X, ' = ', dU('sen', ut), '?'],
      datos: [D1.notables, D1.arc, D1.signoG],
      opciones: opcionesET(par(s), [
        { id: 'signo', texto: par(signo), error: 'TR12', siFuera: `Los dos espejos están bien elegidos, pero su seno es ${exactoDe(-u)}: tienen el signo cambiado. ${u < 0 ? 'Con u negativo los giros van debajo del eje.' : 'Con u positivo van arriba del eje.'}` },
        { id: 'una', texto: `Solo ${GR(s[0])}`, error: 'TR22', siFuera: `${GR(s[0])} sí cumple, pero la rueda vuelve a esa altura en ${GR(s[1])} antes de completar la vuelta.` },
        { id: 'patron', texto: par(cosP), error: 'ECU-PATRON', siFuera: `${GR(s[0])} está bien, pero 360° − α es el espejo del coseno. Para el seno, el segundo giro es 180° − α.` },
        { id: 'fuera', texto: a < 0 ? yLista([GR(a), GR(180 - a)]) : null, error: 'ECU-FUERA', siFuera: `${GR(a)} cumple la ecuación, pero no está entre 0° y 360°. En esa vuelta es ${GR(a + 360)}.` },
      ]),
      solucion: { texto: `El valor principal es α = ${GR(a)}; los giros de la vuelta son 180° − α y α${a < 0 ? ' + 360°' : ''}.`, ecuacion: [X, ` = ${yLista(s.map(GR)).replace(' y ', ' o ')}`] },
    };
  }
  const CUANTAS = [[2, 1, 2], [2, -1, 0], [3, 3, 0], [4, 2, 4], [2, 3, 2], [3, -1, 2], [2, 2, 3], [5, 2, -3], [4, -1, 3], [2, -3, -1], [3, 1, -2], [2, 1, -3], [5, 1, 6], [4, 3, 1], [3, 2, 7], [2, -1, 3], [4, 1, 9]];
  const masB = b => (b < 0 ? ` − ${-b}` : ` + ${b}`);
  function casoCuantasSen(rr) {
    const [a, b, c] = rr.uno(CUANTAS), u = (c - b) / a, n = vuelta('sen', u).length;
    const txt = n === 0 ? 'Ninguna' : n === 1 ? 'Una' : 'Dos';
    const uTxt = (() => { const g = mcd(Math.round(c - b), a) || 1; const p = (c - b) / g, q = a / g; return q === 1 ? ent(p) : `${ent(p)}/${q}`; })();
    return {
      pregunta: ['¿Cuántas soluciones tiene ', `${a} `, dO('sen'), ' ', X, masB(b), ` = ${ent(c)}`, ' en [0°; 360°⟩?'],
      datos: [D1.rango, 'sen 90° = 1 y sen 270° = −1.'],
      opciones: opcionesET(txt, [
        { id: 'cero', texto: n ? 'Ninguna' : null, error: 'ECU-RANGO', siFuera: `Despejar está bien: sen x = ${uTxt}. Ese valor está entre −1 y 1, así que la cinta sí toca la rueda.` },
        { id: 'dos', texto: n !== 2 ? 'Dos' : null, error: 'ECU-SIEMPRE-DOS', siFuera: n === 1 ? `Con sen x = ${uTxt} la cinta toca la rueda en un solo punto: los dos giros se juntan.` : `Dos habría si el seno estuviera entre −1 y 1. Aquí sen x = ${uTxt}, fuera de ese tramo.` },
        { id: 'una', texto: n !== 1 ? 'Una' : null, error: n === 2 ? 'TR22' : 'ECU-RANGO', siFuera: n === 2 ? `Una es la que da la calculadora. Con sen x = ${uTxt}, la rueda pasa dos veces por esa altura.` : `sen x = ${uTxt} pasa de 1 en tamaño: no hay ningún giro, ni siquiera uno.` },
        { id: 'inf', texto: 'Infinitas', error: 'ECU-INFINITAS', siFuera: 'Infinitas serían si se contaran todas las vueltas. Aquí se pide una sola vuelta, de 0° a 360°.' },
      ]),
      solucion: { texto: n === 0 ? 'El seno despejado se sale de [−1; 1]: la cinta no toca la rueda.' : n === 1 ? 'El seno despejado es 1 o −1: la cinta toca la rueda en un solo punto.' : 'El seno despejado está entre −1 y 1: la cinta corta la rueda dos veces.', ecuacion: ['sen ', X, ` = ${uTxt}`] },
    };
  }
  function casoSumaSen(rr) {
    const a = rr.uno([2, 2, 4, 6]), ut = rr.uno(SEN_U);
    const u = U[ut], s = vuelta('sen', u), al = ARC.sen(u), S = s[0] + s[1];
    // a sen x + b = 0 con b = −a·u, escrito con su radical: k = a/2 por 1, √2 o √3.
    const k = a / 2, num = ut.replace('−', '').replace('/2', ''), bTxt = num === '1' ? `${k}` : `${k === 1 ? '' : k}${num}`;
    const enun = [`${a} `, dO('sen'), ' ', X, u > 0 ? ` − ${bTxt}` : ` + ${bTxt}`, ' = 0'];
    const signo = vuelta('sen', -u), cosP = [m360(al), m360(-al)];
    return {
      pregunta: ['¿Cuánto suman las soluciones de ', ...enun, ' en [0°; 360°⟩?'],
      datos: [D1.notables, D1.arc, D1.signoG],
      opciones: opcionesET(GR(S), [
        { id: 'signo', texto: GR(signo[0] + signo[1]), error: 'TR12', siFuera: `Despejar y sumar está bien, pero con el signo cambiado: sen x vale ${ut}, y sus giros son ${par(s)}.` },
        { id: 'una', texto: GR(s[0]), error: 'TR22', siFuera: `${GR(s[0])} es una solución, pero falta la otra, ${GR(s[1])}: la suma tiene dos términos.` },
        { id: 'patron', texto: GR(cosP[0] + cosP[1]), error: 'ECU-PATRON', siFuera: `Despejar está bien, pero esa suma usa la regla del coseno, α y 360° − α. Para el seno, los giros son ${par(s)}.` },
        { id: 'fuera', texto: al < 0 ? GR(al + 180 - al) : null, error: 'ECU-FUERA', siFuera: `Sumar α y su espejo está bien, pero α = ${GR(al)} no está en la vuelta. En la vuelta, ese giro es ${GR(al + 360)}.` },
      ]),
      solucion: { texto: `Se despeja sen x = ${ut}; los giros de la vuelta son ${par(s)}, y se suman.`, ecuacion: [`${GR(s[0])} + ${GR(s[1])} = `, dH(GR(S))] },
    };
  }
  // «Así se resuelve» de la idea 1: las soluciones de a sen x + b = 0, de una lista propia (con radicales y fracciones).
  const RES1 = [['2', '−1', '1/2'], ['2', '+ √2', '−√2/2'], ['2', '− √3', '√3/2'], ['4', '+ 2', '−1/2'], ['2', '+ √3', '−√3/2'], ['2', '− √2', '√2/2'], ['6', '− 3', '1/2'], ['4', '+ 2√3', '−√3/2']];
  function resuelveSen(a, b, ut) {
    const u = U[ut], al = ARC.sen(u), s = vuelta('sen', u);
    const otro = al < 0 ? [`180° − (${GR(al)}) = ${GR(180 - al)}`, SEP, `${GR(al)} + 360° = ${GR(al + 360)}`] : [`180° − ${GR(al)} = ${GR(180 - al)}`];
    const bb = b.replace('−1', '− 1');
    return {
      enunciado: ['Halla las soluciones de ', `${a} `, dO('sen'), ' ', X, ` ${bb} = 0`, ' en [0°; 360°⟩.'],
      datos: [D1.notables, D1.arc, D1.signoG],
      dibujo: figR(RUEDA_H(u, { alt: `Rueda de radio 1 con una cinta naranja a la altura ${ut}` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los giros de una vuelta, de 0° a 360° sin el 360°, que cumplen la ecuación.'] },
        { tipo: 'datos', texto: ['Al despejar, el seno queda en un número entre −1 y 1, así que la cinta corta la rueda dos veces.'], ecuacion: ['sen ', X, ` = ${ut}`] },
        { tipo: 'regla', texto: ['Con α = arcsen u, los giros son α y 180° − α. Si α es negativo, en la vuelta se escribe α + 360°.'], ecuacion: [AL, ` = arcsen(${ut}) = ${GR(al)}`] },
        { tipo: 'cuentas', texto: ['Los dos giros de la vuelta:'], ecuacion: otro, dibujo: figR(RUEDA_H(u, { puntos: s.map(g => sol(g)), alt: `La cinta a ${ut} corta la rueda en ${par(s)}` })) },
        { tipo: 'sentido', texto: [`Los dos están entre 0° y 360°, a la misma altura y a los lados del eje vertical, como espejos.`], ecuacion: [X, ` = ${GR(s[0])} o `, X, ` = ${GR(s[1])}`] },
      ],
      respuesta: [X, ' = ', dH(GR(s[0])), ' o ', X, ' = ', dH(GR(s[1]))],
    };
  }

  // «En el mundo» de la idea 1: la declinación del Sol se repite dos días al año.
  const MUNDO1 = {
    hecho: 'Cada lugar del Sol se repite dos días al año',
    parrafos: [
      'A lo largo del año, el Sol del mediodía se corre hacia el norte y hacia el sur. Ese corrimiento se llama declinación, y quienes diseñan paneles solares lo calculan casi como un seno.',
      ['La fórmula que usan da la declinación con un ángulo x que avanza una vuelta en 365 días:',
        { linea: ['declinación ≈ 23,44° · ', dO('sen'), ' ', X] },
        'Como el seno toma cada valor en dos giros de la vuelta, cada declinación entre −23,44° y 23,44° se repite dos días al año. Las de los bordes, en los solsticios, caen en un solo día.'],
    ],
    pregunta: {
      texto: '¿En cuántos días del año la declinación del Sol vale 30°?',
      opciones: [
        { id: 'c', texto: 'En ninguno', correcta: true },
        { id: 'dos', texto: 'En dos, como casi todas', error: 'ECU-SIEMPRE-DOS', siFuera: 'Es cierto que casi todas se repiten dos veces. Pero 30° pasa de 23,44°: el seno tendría que valer más de 1.' },
        { id: 'uno', texto: 'En uno, como en un solsticio', error: 'ECU-RANGO', siFuera: 'Un solo día le toca a 23,44°, el borde. 30° está más allá del borde: el seno tendría que pasar de 1.' },
      ],
      porque: 'Para 30° haría falta que sen x valiera 30 ÷ 23,44 ≈ 1,28, y ningún seno pasa de 1. Por eso el Sol nunca tiene esa declinación.',
    },
    fuente: 'Cooper (1969), Solar Energy 12; Duffie y Beckman, Solar Engineering of Thermal Processes (declinación con un seno).',
  };

  const senoDosGiros = {
    id: 'cortes-recta',
    titulo: 'Seno: una altura, dos giros',
    pregunta: '¿Cuántos giros de una vuelta dejan la válvula a la misma altura?',
    temas: ['Ecuaciones elementales'],
    pieza: 'trig-pos',
    aprendizaje: 'En [0°; 360°⟩, sen x = u tiene dos soluciones, α y 180° − α, si −1 < u < 1; una si u = ±1; ninguna fuera.',
    actividad: 'Girar la rueda de una bicicleta hasta que su válvula toque una cinta.',
    lee: {
      tarjetas: [
        { titulo: 'La rueda en el taller', texto: ['En el taller, la rueda de una bicicleta gira en el aire, montada en su eje. La válvula P gira un ángulo ', X, ' desde la derecha, medido en grados. La rueda mide 1 de radio, así que la altura de P sobre el eje es sen x.'],
          pieza: 'trig-pos', dibujo: { datos: BICI({ objeto: { tipo: 'bici', r: 1, valvula: 40 }, arcos: [giro(40, { r: 0.26 })], segmentos: [altura(40)], puntos: [P_(40, { color: 'h', rotulo: 'P: 40°', lado: 'ne' })], alt: 'Rueda de bicicleta volteada, de radio 1: la válvula P giró 40° desde la derecha; un trazo naranja marca su altura sobre el eje' }), estado: {} } },
        { titulo: 'Una ecuación', texto: 'Una cinta pegada en la pared marca una altura. Buscar los giros que dejan la válvula justo en la cinta es resolver una ecuación trigonométrica, como sen x = 1/2. La incógnita es el ángulo x.' },
        { titulo: 'Una vuelta', texto: 'Por ahora se mira una sola vuelta, de 0° a 360°. El 360° no se cuenta, porque deja la válvula donde estaba en 0°. Esa vuelta se escribe [0°; 360°⟩: el corchete incluye el 0° y el otro signo deja fuera el 360°.' },
        { titulo: 'Qué mirar al jugar', texto: 'La cinta está a 1/2 sobre el eje. Gira la rueda de 15° en 15° y fíjate en qué giros la válvula toca la cinta.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Una cinta en la pared marca la altura 1/2 sobre el eje. Gira la rueda y mira cuándo la válvula P la toca.',
      mision: {
        texto: 'Haz que la válvula toque la cinta con un giro mayor que 90°.',
        logrado: val => val.x === 150,
        bien: 'Listo: con 150° la válvula vuelve a la cinta, como con 30°.',
      },
      voz: '¿La válvula toca la cinta una sola vez por vuelta?',
      leyenda: [
        { s: X, t: 'el giro de la válvula, en grados' },
        { s: dO('cinta'), t: 'la altura 1/2 sobre el eje' },
        { s: 'P', t: 'la válvula de la rueda' },
        { s: 'radio 1', t: 'la rueda mide 1 de radio' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 0, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda1(val.x), estado: {} }),
      lectura: val => lectura1(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la cinta está a 1/2 debajo del eje: la altura es −1/2. ¿Qué giros de una vuelta, [0°; 360°⟩, dejan la válvula en la cinta?',
      datos: ['sen 30° = 1/2.', 'Debajo del eje, la altura es negativa.', 'Una vuelta va de 0° a 360°, sin el 360°.'],
      voz: 'Ubica la cinta debajo del eje y mira dónde corta la rueda.',
      opciones: [
        { id: 'c', texto: '210° y 330°', correcta: true },
        { id: 'signo', texto: '30° y 150°', error: 'TR12', siFuera: 'Esos giros dejan la válvula a 1/2 del eje, pero arriba. La cinta está abajo: la altura es negativa.' },
        { id: 'una', texto: 'Solo 210°', error: 'TR22', siFuera: 'Es cierto que 210° toca la cinta. Pero la rueda sigue girando y vuelve a bajar a −1/2 antes de completar la vuelta.' },
        { id: 'fuera', texto: '−30° y 210°', error: 'ECU-FUERA', siFuera: 'Con −30° la válvula sí queda en la cinta, pero −30° no está entre 0° y 360°: en esta vuelta ese giro es 330°.' },
      ],
      dibujo: { datos: RUEDA_H(-0.5, { alt: 'Rueda de radio 1 con una cinta naranja a 1/2 debajo del eje' }), estado: {} },
      revelar: { datos: RUEDA_H(-0.5, { puntos: [sol(210), sol(330)], alt: 'La cinta a −1/2 corta la rueda en 210° y en 330°' }), estado: {} },
      coincide: 'Coincide: la cinta de abajo corta la rueda en 210° y en 330°.',
      noCoincide: 'Revisemos: la cinta de abajo corta la rueda en dos puntos, 210° y 330°.',
    },
    mira: {
      haz: ['Baja la cinta a −1/2', 'Sube la cinta a 1', 'Sube la cinta un poco más'],
      pieza: 'trig-pos',
      datos: BICI({
        rectas: [cintaH(0.5, { desde: 1, hasta: 1 }), cintaH(-0.5, { desde: 2, hasta: 2 }), cintaH(1, { desde: 3, hasta: 3 }), cintaH(1.3, { desde: 4 })],
        arcos: [giro(-30, { color: 'f', r: 0.3, desde: 2, hasta: 2 })],
        puntos: [sol(30, { desde: 1, hasta: 1 }), sol(150, { desde: 1, hasta: 1 }), sol(210, { desde: 2, hasta: 2 }), sol(330, { desde: 2, hasta: 2 }), sol(90, { desde: 3, hasta: 3, lado: 'ne' })],
        rotulos: [{ x: 0, y: -1.3, texto: 'no toca la rueda', desde: 4 }],
        alt: 'Cuatro cintas sobre la rueda: a 1/2 corta en 30° y 150°; a −1/2, en 210° y 330°; a 1 toca solo en 90°; más arriba no la toca',
      }),
      voz: 'Sube y baja la cinta, y cuenta los cortes en cada altura.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con la cinta a 1/2, la válvula la toca dos veces, en 30° y en 150°. Los dos puntos son espejos, a los lados del eje vertical.', ecuacion: ['sen ', X, ' = 1/2:  ', X, ' = 30° o ', X, ' = 180° − 30° = 150°'] },
        { estado: { corte: 2 }, texto: 'Con la cinta a −1/2, la calculadora da −30°, que no está en la vuelta. Los giros de la vuelta son su espejo y −30° más una vuelta.', ecuacion: [AL, ' = arcsen(−1/2) = −30°', SEP, '180° − (−30°) = 210°', SEP, '−30° + 360° = 330°'] },
        { estado: { corte: 3 }, texto: 'Con la cinta a 1, los dos cortes se juntan arriba del todo: una sola solución.', ecuacion: ['sen ', X, ' = 1:  ', X, ' = 90°'] },
        { estado: { corte: 4 }, texto: 'Con la cinta más arriba que 1, no hay corte: ningún seno pasa de 1, y la ecuación no tiene solución.', ecuacion: ['−1 ≤ sen ', X, ' ≤ 1'] },
      ],
    },
    regla: {
      texto: 'En una vuelta, [0°; 360°⟩, sen x = u tiene dos soluciones si u está entre −1 y 1: α y 180° − α, con α = arcsen u. Si α es negativo, en la vuelta se escribe α + 360°. Con u = 1 hay una sola, 90°; con u = −1, 270°. Si u pasa de 1 o baja de −1, no hay ninguna.',
      ecuacion: ['sen ', X, ' = ', dO('u'), SEP, X, ' = ', AL, '  o  ', X, ' = 180° − ', AL, SEP, AL, ' = arcsen ', dO('u'), SEP, 'sen ', X, ' = 1/2', SEP, X, ' = 30° o ', X, ' = 150°'],
      condicion: 'u está entre −1 y 1, sin llegar a −1 ni a 1.',
      voz: 'Una altura, dos giros: el de la calculadora y su espejo.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA_H(0.5, { arcos: [giro(30, { color: 'f', r: 0.3 })], puntos: [sol(30), sol(150)], rotulos: [{ x: 0.42, y: 0.16, texto: 'α', color: 'f' }],
        alt: 'La cinta a 1/2 corta la rueda en 30° y en 150°; el arco violeta α marca los 30° que da la calculadora' }), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveSen(...RES1[((sem % RES1.length) + RES1.length) % RES1.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Primero el giro de la calculadora; después, su espejo.',
      generar(sem) { return sinRepetir([casoParSen, casoCuantasSen, casoSumaSen][((sem % 3) + 3) % 3], sem, senoDosGiros); },
    },
  };

  // ======================= Idea 2: coseno y tangente, el otro giro =======================
  // Cambia: el giro x de la válvula. · Permanece: la rueda de radio 1 y la cinta vertical a 1/2 del eje. · Progresa: el
  // avance de la válvula frente a la cinta. · Se reserva: la tangente con la lámpara (la predicción y Mira). · Debe verse:
  // los dos giros del coseno son espejos arriba y abajo del eje horizontal.
  const D2 = {
    notablesC: 'cos 30° = √3/2; cos 45° = √2/2; cos 60° = 1/2; cos 90° = 0.',
    notablesT: 'tan 30° = √3/3; tan 45° = 1; tan 60° = √3.',
    espejoC: 'cos(360° − x) = cos x.',
    mediaT: 'tan(x + 180°) = tan x.',
    suplem: 'cos(180° − x) = −cos x.',
    arcC: 'arccos u es el ángulo entre 0° y 180° cuyo coseno es u.',
    arcT: 'arctan u es el ángulo mayor que −90° y menor que 90° cuya tangente es u.',
    rangoC: 'cos x siempre está entre −1 y 1.',
    signoT: 'tan(−x) = −tan x.',
  };
  // Lo que falta en Datos para llegar a f x = u (auditoría del 3 dic): el valor en los ejes (0, ±1) o la regla del
  // signo cuando u es negativo. conExtra junta las líneas sin repetir; en radianes, la del coseno va con π.
  const EJES = { sen: { 0: 'sen 0° = 0.', 1: 'sen 90° = 1.', '-1': 'sen 270° = −1.' }, cos: { 1: 'cos 0° = 1.', 0: 'cos 90° = 0.', '-1': 'cos 180° = −1.' }, tan: { 0: 'tan 0° = 0.' } };
  const EJES_R = { sen: { 0: 'sen 0 = 0.', 1: 'sen(π/2) = 1.', '-1': 'sen(3π/2) = −1.' }, cos: { 1: 'cos 0 = 1.', 0: 'cos(π/2) = 0.', '-1': 'cos π = −1.' }, tan: { 0: 'tan 0 = 0.' } };
  function extraDe(fn, u, enRad = false) {
    const k = [0, 1, -1].find(e => Math.abs(u - e) < 1e-9);
    const ejes = enRad ? EJES_R : EJES;
    if (k !== undefined && ejes[fn][k]) return [ejes[fn][k]];
    if (u >= 0) return [];
    return [fn === 'sen' ? D1.signoG : fn === 'tan' ? D2.signoT : enRad ? 'cos(π − x) = −cos x.' : D2.suplem];
  }
  const conExtra = (datos, ...pares) => [...new Set([...datos, ...pares.flatMap(([fn, u, r]) => extraDe(fn, u, r))])];
  // La lámpara de dos haces (trig-ct) a 1 m de la pared, vista desde arriba; la mancha T a tan x del centro.
  const VL = { x: [-1.7, 1.7], y: [-1.9, 1.9] };
  function haces(g) {
    const c = Math.cos(rad(g)), s = Math.sin(rad(g)), v = VL;
    const cabe = sg => { let l = 8; for (const [lo, hi, d] of [[v.x[0], v.x[1], c], [v.y[0], v.y[1], s]]) if (Math.abs(d) > 1e-9) l = Math.min(l, (sg * d > 0 ? hi : lo) / (sg * d)); return Math.max(0, l - 0.03); };
    return { de: [-cabe(-1) * c, -cabe(-1) * s], a: [cabe(1) * c, cabe(1) * s], grosor: 'contorno', discontinua: true };
  }
  function LAMP(g, extra = {}) {
    const t = Math.abs(Math.cos(rad(g))) < 1e-9 ? NaN : Math.tan(rad(g)), seg = [haces(g)], pts = [];
    if (Number.isFinite(t) && Math.abs(t) <= VL.y[1] - 0.15) {
      if (Math.abs(t) > 0.05) seg.push({ de: [1, 0], a: [1, t], color: 'o' });
      pts.push({ x: 1, y: t, color: 'o', rotulo: 'T', lado: t >= 0 ? 'ne' : 'se' });
    }
    return Object.assign({ ventana: VL, nombres: ['', ''], objeto: { tipo: 'pared', paredes: ['x'], lampara: g }, arcos: [], segmentos: seg, puntos: pts,
      alt: `Lámpara de dos haces vista desde arriba, a 1 m de una pared, girada ${GR(g)}` }, extra);
  }
  function rueda2(g) {
    const u = 0.5, c = Math.cos(rad(g)), toca = Math.abs(c - u) < 1e-9;
    return BICI({ objeto: { tipo: 'bici', r: 1, valvula: g },
      rectas: [cintaV(u)], arcos: g ? [giro(g, { r: 0.26 })] : [], segmentos: Math.abs(c) > 0.04 ? [avance(g)] : [],
      puntos: [P_(g, { color: 'h', rotulo: `P: ${GR(g)}`, lado: ladoDe(g) })],
      alt: `Rueda de bicicleta volteada, de radio 1: la válvula P giró ${GR(g)}; la cinta vertical turquesa marca el avance 1/2 y la válvula ${toca ? 'la toca' : c > u ? 'queda a su derecha' : 'queda a su izquierda'}` });
  }
  function lectura2(g) {
    const c = Math.cos(rad(g)), v = exactoDe(c), txt = v ? ` = ${v}` : ` ≈ ${fx(c)}`;
    const donde = Math.abs(c - 0.5) < 1e-9 ? 'P toca la cinta' : c > 0.5 ? 'P a la derecha de la cinta' : 'P a la izquierda de la cinta';
    return [dI('cos'), ` ${GR(g)}${txt}: ${donde}`];
  }
  // Ejemplos de la idea 2 (cuentas rehechas aparte, cuentas-ejemplos.js, con Math.cos y Math.tan en un barrido de 0,5°).
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Coseno igual a 1/2', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen cos x = 1/2?',
      datos: [D2.notablesC, D2.espejoC],
      figura: figR(RUEDA_V(0.5, { alt: 'Rueda de radio 1 con una cinta vertical turquesa a 1/2 a la derecha del eje' })),
      solucion: [{ texto: 'La cinta vertical corta la rueda en dos puntos, uno arriba y otro abajo del eje horizontal. El de arriba es 60°:', ecuacion: ['cos 60° = 1/2'] },
        { texto: 'El de abajo es su espejo:', ecuacion: ['360° − 60° = 300°'] }],
      respuesta: [X, ' = ', dH('60°'), ' o ', X, ' = ', dH('300°')] },
    { nivel: 1, titulo: 'Avance cero', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen cos x = 0?',
      datos: ['cos 90° = 0.', D2.espejoC],
      figura: figR(RUEDA_V(0, { alt: 'Rueda de radio 1 con una cinta vertical turquesa sobre el eje vertical' })),
      solucion: [{ texto: 'Avance cero es estar justo sobre el eje vertical: arriba, en 90°, y abajo, en su espejo:', ecuacion: ['360° − 90° = 270°'] }],
      respuesta: [X, ' = ', dH('90°'), ' o ', X, ' = ', dH('270°')] },
    { nivel: 1, titulo: 'Tangente igual a 1', enunciado: 'Una lámpara de dos haces está a 1 m de una pared, y su mancha queda a tan x metros del centro. ¿Qué ángulos de [0°; 360°⟩ cumplen tan x = 1?',
      datos: [D2.notablesT, D2.mediaT],
      figura: figC(LAMP(45, { alt: 'Lámpara de dos haces a 1 m de una pared, girada 45°, con la mancha T a 1 m sobre el centro' })),
      solucion: [{ texto: 'Con 45° el haz de adelante pone la mancha a 1 m. Media vuelta después, el haz de atrás la pone en el mismo lugar:', ecuacion: ['45° + 180° = 225°'] }],
      respuesta: [X, ' = ', dH('45°'), ' o ', X, ' = ', dH('225°')] },
    { nivel: 1, titulo: 'Coseno de −1', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen cos x = −1?',
      datos: ['cos 180° = −1.', D2.rangoC],
      figura: figR(RUEDA_V(-1, { alt: 'Rueda de radio 1 con una cinta vertical turquesa que toca la rueda a la izquierda' })),
      solucion: [{ texto: 'El avance −1 es el más a la izquierda: la cinta toca la rueda en un solo punto.', ecuacion: ['cos 180° = −1'] }],
      respuesta: [X, ' = ', dH('180°'), ', una sola'] },
    { nivel: 1, titulo: 'Tangente cero', enunciado: 'Una lámpara de dos haces está a 1 m de una pared, y su mancha queda a tan x metros del centro. ¿Qué ángulos de [0°; 360°⟩ cumplen tan x = 0?',
      datos: ['tan 0° = 0.', D2.mediaT],
      figura: figC(LAMP(0, { alt: 'Lámpara de dos haces a 1 m de una pared, sin girar: la mancha T queda frente a la lámpara' })),
      solucion: [{ texto: 'Sin girar, la mancha queda frente a la lámpara. Media vuelta después, el haz de atrás vuelve al mismo lugar:', ecuacion: ['0° + 180° = 180°'] }],
      respuesta: [X, ' = ', dH('0°'), ' o ', X, ' = ', dH('180°')] },
    { nivel: 2, titulo: 'Coseno negativo', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen cos x = −√2/2?',
      datos: [D2.notablesC, D2.suplem, D2.espejoC],
      figura: figR(RUEDA_V(-Math.SQRT2 / 2, { alt: 'Rueda de radio 1 con una cinta vertical turquesa a la izquierda del eje' })),
      solucion: [{ texto: 'El giro de arriba está en la mitad izquierda, a 45° de 180°:', ecuacion: ['180° − 45° = 135°'] },
        { texto: 'El de abajo es su espejo:', ecuacion: ['360° − 135° = 225°'] }],
      respuesta: [X, ' = ', dH('135°'), ' o ', X, ' = ', dH('225°')] },
    { nivel: 2, titulo: 'Tangente negativa', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen tan x = −√3?',
      datos: [D2.notablesT, D2.arcT, D2.signoT, D2.mediaT],
      solucion: [{ texto: 'La calculadora da un valor principal negativo, fuera de la vuelta:', ecuacion: [AL, ' = arctan(−√3) = −60°'] },
        { texto: 'Se le suma media vuelta y una vuelta:', ecuacion: ['−60° + 180° = 120°', SEP, '−60° + 360° = 300°'] }],
      respuesta: [X, ' = ', dH('120°'), ' o ', X, ' = ', dH('300°')] },
    { nivel: 2, titulo: 'Despejar el coseno', enunciado: '¿Qué ángulos de [0°; 360°⟩ cumplen 2 cos x + √3 = 0?',
      datos: [D2.notablesC, D2.suplem, D2.espejoC],
      solucion: [{ texto: 'Se despeja:', ecuacion: ['cos x = −√3/2'] },
        { texto: 'El de arriba está a 30° de 180°, y el de abajo es su espejo:', ecuacion: ['180° − 30° = 150°', SEP, '360° − 150° = 210°'] }],
      respuesta: [X, ' = ', dH('150°'), ' o ', X, ' = ', dH('210°')] },
    { nivel: 2, titulo: 'La mancha baja', enunciado: 'Una lámpara de dos haces está a 1 m de una pared. ¿Qué giros de [0°; 360°⟩ dejan la mancha 1 m debajo del centro de la pared?',
      datos: ['La mancha queda a tan x metros del centro; debajo, es negativa.', D2.notablesT, D2.mediaT],
      figura: figC(LAMP(-45, { alt: 'Lámpara de dos haces a 1 m de una pared, con la mancha T a 1 m debajo del centro' })),
      solucion: [{ texto: 'La mancha pide tan x = −1. En la vuelta, el primer giro con esa tangente apunta atrás y arriba:', ecuacion: ['180° − 45° = 135°'] },
        { texto: 'El otro está media vuelta después:', ecuacion: ['135° + 180° = 315°'] }],
      respuesta: [X, ' = ', dH('135°'), ' o ', X, ' = ', dH('315°')] },
    { nivel: 2, titulo: 'Un coseno muy grande', enunciado: '¿Cuántas soluciones tiene 2 cos x = 3 en [0°; 360°⟩?',
      datos: [D2.rangoC],
      solucion: [{ texto: 'Se despeja el coseno:', ecuacion: ['cos x = 3/2'] },
        { texto: '3/2 es más que 1, y ningún coseno pasa de 1: la cinta queda a la derecha de la rueda, sin tocarla.' }],
      respuesta: [neg('Ninguna')] },
    { nivel: 3, titulo: 'Suma con el coseno', enunciado: '¿Cuánto suman las soluciones de 2 cos x + √2 = 0 en [0°; 360°⟩?',
      alternativas: ['360°', '450°', '135°', '180°'],
      datos: [D2.notablesC, D2.arcC, D2.espejoC],
      solucion: [{ texto: 'Se despeja y se busca el valor principal:', ecuacion: ['cos x = −√2/2', SEP, AL, ' = arccos(−√2/2) = 135°'] },
        { texto: 'Su espejo y la suma:', ecuacion: ['360° − 135° = 225°', SEP, '135° + 225° = 360°'] },
        { texto: '180° usa el espejo del seno, 180° − 135° = 45°. 450° usa el de la tangente, 135° + 180° = 315°. 135° deja solo el primero:', ecuacion: ['135° + 45° = 180°', SEP, '135° + 315° = 450°'] }],
      respuesta: [neg('A'), ': ', dH('360°')] },
    { nivel: 3, titulo: 'La menor positiva', enunciado: '¿Cuál es la menor solución positiva de tan x + √3 = 0?',
      alternativas: ['300°', '−60°', '60°', '240°', '120°'],
      datos: [D2.notablesT, D2.arcT, D2.signoT, D2.mediaT],
      solucion: [{ texto: 'Se despeja y se busca el valor principal:', ecuacion: ['tan x = −√3', SEP, AL, ' = arctan(−√3) = −60°'] },
        { texto: '−60° no es positiva. Media vuelta después llega la siguiente, y es la menor positiva:', ecuacion: ['−60° + 180° = 120°'] },
        { texto: '−60° es el de la calculadora. 300° es positiva, pero no la menor. 60° quita el signo. 240° usa el espejo del seno:', ecuacion: ['180° − (−60°) = 240°'] }],
      respuesta: [neg('E'), ': ', dH('120°')] },
    { nivel: 3, titulo: 'Dos condiciones a la vez', enunciado: 'Un ángulo x de [0°; 360°⟩ cumple sen x = −1/2 y también cos x = √3/2. ¿Cuánto vale x?',
      alternativas: ['30°', '330°', 'Ninguno', '210°'],
      datos: ['sen 30° = 1/2; cos 30° = √3/2.', 'sen(180° − x) = sen x.', D1.signoG, D2.espejoC],
      solucion: [{ texto: 'sen x = −1/2 da 210° y 330°. cos x = √3/2 da 30° y 330°.' },
        { texto: 'Las dos se cumplen a la vez solo en el giro que está en las dos listas: 330°.' },
        { texto: '210° cumple solo la primera, y 30° solo la segunda. «Ninguno» no busca el giro que comparten.' }],
      respuesta: [neg('B'), ': ', dH('330°')] },
    { nivel: 3, titulo: 'A la izquierda y abajo', enunciado: 'La válvula de una rueda de radio 1 queda 1/2 a la izquierda del eje vertical, y debajo del eje horizontal. ¿Qué giro de [0°; 360°⟩ tiene?',
      alternativas: ['300°', '120°', '240°', '210°'],
      datos: ['El avance de la válvula es cos x; a la izquierda, es negativo.', 'cos 60° = 1/2.', D2.suplem, D2.espejoC],
      figura: figR(RUEDA_V(-0.5, { alt: 'Rueda de radio 1 con una cinta vertical turquesa a 1/2 a la izquierda del eje' })),
      solucion: [{ texto: 'El avance pide cos x = −1/2: arriba, 180° − 60° = 120°, y abajo, su espejo, 360° − 120° = 240°.' },
        { texto: 'Debajo del eje queda 240°.' },
        { texto: '120° olvida que va abajo. 300° toma el avance 1/2, a la derecha. 210° usa el seno: es el giro con altura −1/2.' }],
      respuesta: [neg('C'), ': ', dH('240°')] },
    { nivel: 3, titulo: 'Una o la otra', enunciado: '¿Cuántos ángulos de [0°; 360°⟩ cumplen tan x = 1 o cos x = −1?',
      alternativas: ['Dos', 'Cuatro', 'Tres'],
      datos: ['tan 45° = 1; cos 180° = −1.', D2.mediaT, D2.rangoC],
      solucion: [{ texto: 'tan x = 1 da 45° y 225°. cos x = −1 da solo 180°. Ninguno se repite.' },
        { texto: 'Con «o» sirve cualquiera de las dos: son tres giros. «Cuatro» le da dos a cos x = −1; «Dos» deja solo la tangente.' }],
      respuesta: [neg('C'), ': ', neg('tres')] },
  ];

  // «Ahora tú» de la idea 2: los giros del coseno (1), los de la tangente (2) y dos condiciones a la vez (3).
  const COS_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2'];
  const TAN_U = ['√3/3', '−√3/3', '1', '−1', '√3', '−√3'];
  function casoParCos(rr) {
    const ut = rr.uno(COS_U), u = U[ut], s = vuelta('cos', u), a = ARC.cos(u);
    return {
      pregunta: ['¿Qué ángulos de [0°; 360°⟩ cumplen ', dI('cos'), ' ', X, ' = ', dU('cos', ut), '?'],
      datos: conExtra([D2.notablesC, D2.arcC, D2.espejoC], ['cos', u]),
      opciones: opcionesET(par(s), [
        { id: 'seno', texto: par([a, 180 - a].map(m360).sort((p, q) => p - q)), error: 'ECU-PATRON', siFuera: `${GR(a)} está bien, pero 180° − α es el espejo del seno. El coseno repite su avance abajo: 360° − α.` },
        { id: 'tan', texto: par([a, a + 180].map(m360).sort((p, q) => p - q)), error: 'ECU-PATRON', siFuera: `${GR(a)} está bien, pero sumar 180° es la regla de la tangente. El coseno repite su avance en 360° − α.` },
        { id: 'signo', texto: par(vuelta('cos', -u)), error: 'TR12', siFuera: `Los dos espejos están bien elegidos, pero su coseno es ${exactoDe(-u)}: el avance tiene el signo cambiado.` },
        { id: 'una', texto: `Solo ${GR(a)}`, error: 'TR22', siFuera: `${GR(a)} cumple, pero la válvula vuelve a ese avance abajo del eje, en ${GR(360 - a)}.` },
      ]),
      solucion: { texto: `El valor principal es α = ${GR(a)}; el otro giro es su espejo, 360° − α.`, ecuacion: [X, ` = ${GR(s[0])} o `, X, ` = ${GR(s[1])}`] },
    };
  }
  function casoTan(rr) {
    const ut = rr.uno(TAN_U), u = U[ut], s = vuelta('tan', u), a = ARC.tan(u);
    return {
      pregunta: ['¿Qué ángulos de [0°; 360°⟩ cumplen ', dO('tan'), ' ', X, ' = ', dU('tan', ut), '?'],
      datos: [D2.notablesT, D2.arcT, D2.mediaT, ...(u < 0 ? [D2.signoT] : [])],
      opciones: opcionesET(par(s), [
        { id: 'seno', texto: par([a, 180 - a].map(m360).sort((p, q) => p - q)), error: 'ECU-PATRON', siFuera: 'Buscar un segundo giro está bien, pero 180° − α es el espejo del seno. Los dos haces de la lámpara están a media vuelta: α + 180°.' },
        { id: 'cos', texto: par([a, -a].map(m360).sort((p, q) => p - q)), error: 'ECU-PATRON', siFuera: 'Buscar un segundo giro está bien, pero 360° − α es el espejo del coseno. La tangente se repite media vuelta después: α + 180°.' },
        { id: 'una', texto: `Solo ${GR(s[0])}`, error: 'TR22', siFuera: `${GR(s[0])} cumple, pero media vuelta después el otro haz deja la mancha en el mismo lugar: ${GR(s[1])}.` },
        { id: 'fuera', texto: a < 0 ? par([a, a + 180]) : null, error: 'ECU-FUERA', siFuera: `Sumar media vuelta está bien, pero ${GR(a)} no está en la vuelta: ahí es ${GR(a + 360)}.` },
      ]),
      solucion: { texto: `El valor principal es α = ${GR(a)}; el otro giro está media vuelta después${a < 0 ? ', y α se escribe α + 360°' : ''}.`, ecuacion: [X, ` = ${GR(s[0])} o `, X, ` = ${GR(s[1])}`] },
    };
  }
  // Dos condiciones a la vez: un giro de 30° en 30° o de 45° en 45° fuera de los ejes.
  const GIROS2 = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
  function casoDosCond(rr) {
    const g = rr.uno(GIROS2), st = exactoDe(Math.sin(rad(g))), ct = exactoDe(Math.cos(rad(g)));
    const sS = vuelta('sen', Math.sin(rad(g))), sC = vuelta('cos', Math.cos(rad(g)));
    const soloS = sS.find(t => t !== g), soloC = sC.find(t => t !== g);
    return {
      pregunta: ['Un ángulo ', X, ' de [0°; 360°⟩ cumple ', dO('sen'), ' ', X, ` = ${st} y también `, dI('cos'), ' ', X, ` = ${ct}. ¿Cuánto vale `, X, '?'],
      datos: conExtra([D1.notables, D2.notablesC, D1.espejo, D2.espejoC], ['sen', Math.sin(rad(g))], ['cos', Math.cos(rad(g))]),
      opciones: opcionesET(GR(g), [
        { id: 'seno', texto: GR(soloS), error: 'ECU-SIS-PRIMERA', siFuera: `${GR(soloS)} cumple la del seno, pero su coseno es ${exactoDe(Math.cos(rad(soloS)))}. Tienen que cumplirse las dos a la vez.` },
        { id: 'cos', texto: GR(soloC), error: 'ECU-SIS-PRIMERA', siFuera: `${GR(soloC)} cumple la del coseno, pero su seno es ${exactoDe(Math.sin(rad(soloC)))}. Tienen que cumplirse las dos a la vez.` },
        { id: 'vacio', texto: 'Ninguno', error: 'ECU-SIS-VACIO', siFuera: `Buscar en las dos listas está bien: la del seno (${par(sS)}) y la del coseno (${par(sC)}) sí comparten un giro.` },
      ]),
      solucion: { texto: `sen x da ${par(sS)}; cos x da ${par(sC)}. El único giro en las dos listas es el que cumple a la vez.`, ecuacion: [X, ' = ', dH(GR(g))] },
    };
  }
  // «Así se resuelve» de la idea 2: las soluciones de a cos x + b = 0, de una lista propia.
  // Sin ±1/2: cos x = 1/2 y −1/2 son los casos de Mira (lector en frío, 3 dic).
  const RES2 = [['2', '− √2', '√2/2'], ['2', '+ √2', '−√2/2'], ['2', '− √3', '√3/2'], ['4', '+ 2√3', '−√3/2'], ['6', '− 3√2', '√2/2'], ['2', '+ √3', '−√3/2'], ['4', '− 2√3', '√3/2'], ['6', '+ 3√2', '−√2/2']];
  function resuelveCos(a, b, ut) {
    const u = U[ut], al = ARC.cos(u), s = vuelta('cos', u);
    return {
      enunciado: ['Halla las soluciones de ', `${a} `, dI('cos'), ' ', X, ` ${b} = 0`, ' en [0°; 360°⟩.'],
      datos: conExtra([D2.notablesC, D2.arcC, D2.espejoC], ['cos', u]),
      dibujo: figR(RUEDA_V(u, { alt: `Rueda de radio 1 con una cinta vertical turquesa en el avance ${ut}` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los giros de una vuelta que cumplen la ecuación.'] },
        { tipo: 'datos', texto: ['Al despejar, el coseno queda en un número entre −1 y 1: la cinta vertical corta la rueda dos veces.'], ecuacion: ['cos ', X, ` = ${ut}`] },
        { tipo: 'regla', texto: ['Con α = arccos u, entre 0° y 180°, los giros son α y su espejo de abajo, 360° − α.'], ecuacion: [AL, ` = arccos(${ut}) = ${GR(al)}`] },
        { tipo: 'cuentas', texto: ['El espejo de abajo:'], ecuacion: [`360° − ${GR(al)} = ${GR(360 - al)}`], dibujo: figR(RUEDA_V(u, { puntos: s.map(g => sol(g)), alt: `La cinta en el avance ${ut} corta la rueda en ${par(s)}` })) },
        { tipo: 'sentido', texto: ['Los dos tienen el mismo avance, uno arriba y otro abajo del eje horizontal, y los dos están en la vuelta.'], ecuacion: [X, ` = ${GR(s[0])} o `, X, ` = ${GR(s[1])}`] },
      ],
      respuesta: [X, ' = ', dH(GR(s[0])), ' o ', X, ' = ', dH(GR(s[1]))],
    };
  }

  // «En el mundo» de la idea 2: el brazo robot de dos tramos, con el codo arriba o abajo.
  const MUNDO2 = {
    hecho: 'Un brazo robot llega con el codo arriba o abajo',
    parrafos: [
      'Muchos brazos robot de las fábricas tienen dos tramos, como un brazo humano: hombro, codo y mano. Para llevar la mano a un punto, el programa calcula cuánto se dobla el codo desde el brazo estirado.',
      ['Con los largos de los tramos y la distancia al punto, una cuenta de geometría da un número entre −1 y 1, y ese giro x del codo debe cumplir:',
        { linea: [dI('cos'), ' ', X, ' = ese número'] },
        'Como el coseno toma cada valor en dos giros, x y su espejo, hay dos posturas, con el codo arriba o abajo, y el programa elige la que no choca.'],
    ],
    pregunta: {
      texto: 'Si para llegar a un punto el codo debe cumplir cos x = 1, ¿cuántas posturas hay?',
      opciones: [
        { id: 'c', texto: 'Una sola, con el brazo estirado', correcta: true },
        { id: 'dos', texto: 'Dos, con el codo arriba o abajo', error: 'ECU-SIEMPRE-DOS', siFuera: 'Es cierto que casi siempre hay dos. Pero con cos x = 1 el único giro de la vuelta es 0°: arriba y abajo coinciden.' },
        { id: 'cero', texto: 'Ninguna: el punto está lejos', error: 'ECU-RANGO', siFuera: 'Un coseno de 1 sí existe: es el de 0°. Un punto fuera del alcance daría un número mayor que 1.' },
      ],
      porque: 'En la vuelta, cos x = 1 solo se cumple con x = 0°: el codo no se dobla y el brazo queda estirado, en una sola postura.',
    },
    fuente: 'J. J. Craig, Introduction to Robotics, cap. 4 (brazo plano de dos tramos: soluciones con el codo arriba y abajo).',
  };

  const cosenoTangente = {
    id: 'coseno-tangente',
    titulo: 'Coseno y tangente: el otro giro',
    pregunta: '¿Dónde está el segundo giro con el mismo coseno o la misma tangente?',
    temas: ['Ecuaciones elementales', 'Sistemas de ecuaciones trigonométricas'],
    pieza: 'trig-pos',
    aprendizaje: 'cos x = u da α y 360° − α; tan x = u da α y α + 180°. Cada función pone su otro giro en otro lugar.',
    actividad: 'Girar la rueda hasta que la válvula toque una cinta vertical.',
    lee: {
      tarjetas: [
        { titulo: 'El avance', texto: ['Ahora importa el avance de la válvula P: cuánto se corre a la derecha del eje vertical. Es el trazo turquesa. Con radio 1, ese avance es cos ', X, '; a la izquierda del eje es negativo.'],
          pieza: 'trig-pos', dibujo: { datos: BICI({ objeto: { tipo: 'bici', r: 1, valvula: 50 }, arcos: [giro(50, { r: 0.26 })], segmentos: [avance(50)], puntos: [P_(50, { color: 'h', rotulo: 'P: 50°', lado: 'ne' })], alt: 'Rueda de bicicleta volteada: la válvula P giró 50°; un trazo turquesa marca su avance a la derecha del eje' }), estado: {} } },
        { titulo: 'La lámpara', texto: 'Una lámpara de dos haces, uno adelante y otro atrás, gira en un cuarto a 1 m de una pared. Cuando gira x, la mancha de luz queda a tan x metros del centro de la pared: arriba si es positiva, abajo si es negativa.',
          pieza: 'trig-ct', dibujo: { datos: LAMP(40, { arcos: [giro(40, { r: 0.4 })], alt: 'Lámpara de dos haces vista desde arriba, a 1 m de una pared, girada 40°: la mancha T queda arriba del centro' }), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'La cinta vertical está a 1/2 del eje. Gira la rueda y busca en qué giros la válvula la toca. Fíjate si el segundo giro está donde estaba con el seno.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Una cinta vertical marca el avance 1/2, a la derecha del eje. Gira la rueda y mira cuándo la válvula P la toca.',
      mision: {
        texto: 'Haz que la válvula toque la cinta con un giro mayor que 180°.',
        logrado: val => val.x === 300,
        bien: 'Listo: 300° toca la cinta, como 60°. Uno arriba y otro abajo.',
      },
      voz: '¿Dónde está el segundo giro: a la izquierda o abajo?',
      leyenda: [
        { s: X, t: 'el giro de la válvula, en grados' },
        { s: dI('cinta'), t: 'el avance 1/2 desde el eje' },
        { s: 'P', t: 'la válvula de la rueda' },
        { s: 'radio 1', t: 'la rueda mide 1 de radio' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 0, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda2(val.x), estado: {} }),
      lectura: val => lectura2(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'La lámpara está a 1 m de la pared. Gira 30° y su mancha queda a √3/3 m sobre el centro de la pared. ¿Qué otro giro de una vuelta, [0°; 360°⟩, deja la mancha en el mismo lugar?',
      datos: ['tan 30° = √3/3.', 'La lámpara tiene dos haces opuestos: uno adelante y otro atrás.', 'Una vuelta va de 0° a 360°, sin el 360°.'],
      voz: 'Piensa en el haz de atrás.',
      opciones: [
        { id: 'c', texto: '210°', correcta: true },
        { id: 'seno', texto: '150°', error: 'ECU-PATRON', siFuera: 'Buscar un segundo giro está bien, pero 150° es el espejo del seno. Con 150°, el haz que llega a la pared baja: la mancha queda debajo del centro.' },
        { id: 'coseno', texto: '330°', error: 'ECU-PATRON', siFuera: 'Buscar un segundo giro está bien, pero 330° es el espejo del coseno. Con 330°, el haz de adelante baja: la mancha queda debajo del centro.' },
        { id: 'una', texto: 'Ningún otro', error: 'TR22', siFuera: 'Es cierto que la calculadora da un solo giro. Pero al girar media vuelta, el haz de atrás llega al mismo lugar de la pared.' },
      ],
      dibujo: { datos: LAMP(30, { arcos: [giro(30, { r: 0.4 })], alt: 'Lámpara de dos haces girada 30°: la mancha T queda a √3/3 m sobre el centro de la pared' }), estado: {}, pieza: 'trig-ct' },
      revelar: { datos: LAMP(210, { arcos: [giro(210, { r: 0.4 })], alt: 'Lámpara girada 210°: el haz de atrás deja la mancha T en el mismo lugar que con 30°' }), estado: {}, pieza: 'trig-ct' },
      coincide: 'Coincide: con 210° el haz de atrás llega al mismo lugar.',
      noCoincide: 'Revisemos: media vuelta después, el haz de atrás pone la mancha en el mismo lugar, con 210°.',
    },
    mira: {
      haz: ['Lleva la cinta a −1/2', 'Lleva la cinta a 1', 'Cambia la cinta por la lámpara', 'Aleja la mancha'],
      pieza: 'trig-pos',
      datos: BICI({
        rectas: [cintaV(0.5, { desde: 1, hasta: 1 }), cintaV(-0.5, { desde: 2, hasta: 2 }), cintaV(1, { desde: 3, hasta: 3 }), { x: 1, desde: 4, color: 'o' }],
        segmentos: [{ de: [-1.1 * Math.cos(rad(30)), -1.1 * Math.sin(rad(30))], a: [1, Math.sqrt(3) / 3], grosor: 'contorno', discontinua: true, desde: 4 }],
        arcos: [giro(120, { color: 'f', r: 0.3, desde: 2, hasta: 2 })],
        puntos: [sol(60, { desde: 1, hasta: 1 }), sol(300, { desde: 1, hasta: 1 }), sol(120, { desde: 2, hasta: 2 }), sol(240, { desde: 2, hasta: 2 }), sol(0, { desde: 3, hasta: 3, lado: 'ne' }),
          sol(30, { desde: 4 }), sol(210, { desde: 4 }), { x: 1, y: Math.sqrt(3) / 3, color: 'o', rotulo: 'T', lado: 'e', desde: 4 }],
        alt: 'Cintas verticales: en el avance 1/2 cortan la rueda en 60° y 300°; en −1/2, en 120° y 240°; en 1, solo en 0°. Después, una recta por el centro: 30° y 210° dan la misma mancha T',
      }),
      voz: 'Primero el coseno, espejo de abajo; después la tangente, media vuelta.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con la cinta vertical a 1/2, la válvula la toca en 60° y en 300°. Son espejos, uno arriba y otro abajo del eje horizontal.', ecuacion: ['cos ', X, ' = 1/2:  ', X, ' = 60° o ', X, ' = 360° − 60° = 300°'] },
        { estado: { corte: 2 }, texto: 'Con la cinta a −1/2, la calculadora da 120°, que sí está en la vuelta; su espejo de abajo es 240°.', ecuacion: [AL, ' = arccos(−1/2) = 120°', SEP, '360° − 120° = 240°'] },
        { estado: { corte: 3 }, texto: 'Con la cinta a 1, la toca solo en 0°: una solución. Más allá de 1, ninguna, como con el seno.', ecuacion: ['cos ', X, ' = 1:  ', X, ' = 0°'] },
        { estado: { corte: 4 }, texto: 'La tangente es distinta: los haces de la lámpara son opuestos, a media vuelta. Por eso 30° y 210° dejan la mancha T en el mismo lugar.', ecuacion: ['tan ', X, ' = √3/3:  ', X, ' = 30° o ', X, ' = 30° + 180° = 210°'] },
        { estado: { corte: 4 }, texto: 'La tangente no tiene tope: cualquier número es la mancha de algún giro, y siempre hay dos por vuelta.', ecuacion: ['tan ', X, ' = 5:  ', X, ' ≈ 78,7° o ', X, ' ≈ 258,7°'] },
      ],
    },
    regla: {
      texto: 'En una vuelta, cos x = u da dos soluciones si u está entre −1 y 1: α y 360° − α, con α = arccos u. Con u = ±1 hay una sola; fuera de [−1; 1], ninguna. La tangente acepta cualquier u y da α y α + 180°, con α = arctan u; si α es negativo, α + 180° y α + 360°.',
      ecuacion: ['cos ', X, ' = u', SEP, X, ' = ', AL, ' o ', X, ' = 360° − ', AL, SEP, 'tan ', X, ' = u', SEP, X, ' = ', AL, ' o ', X, ' = ', AL, ' + 180°', SEP, 'cos ', X, ' = 1/2', SEP, X, ' = 60° o ', X, ' = 300°'],
      condicion: 'para el coseno, u está entre −1 y 1; para la tangente, u puede ser cualquier número. Los giros se cuentan en [0°; 360°⟩.',
      voz: 'Seno: espejo a los lados. Coseno: espejo abajo. Tangente: media vuelta.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA_V(0.5, { arcos: [giro(60, { color: 'f', r: 0.3 })], puntos: [sol(60), sol(300)], rotulos: [{ x: 0.36, y: 0.3, texto: 'α', color: 'f' }],
        alt: 'La cinta vertical en el avance 1/2 corta la rueda en 60° y en 300°; el arco violeta α marca los 60° que da la calculadora' }), estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveCos(...RES2[((sem % RES2.length) + RES2.length) % RES2.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Cada función pone su otro giro en un lugar distinto.',
      generar(sem) { return sinRepetir([casoParCos, casoTan, casoDosCond][((sem % 3) + 3) % 3], sem, cosenoTangente); },
    },
  };

  // ======================= Idea 3: todas las vueltas, la solución general =======================
  // Cambia: el giro x, de −360° a 720°. · Permanece: la rueda, la cinta a 1/2 y la gráfica de la altura. · Progresa: los
  // cortes de la cinta en cada vuelta, a la izquierda y a la derecha. · Se reserva: el coseno con vueltas (la predicción)
  // y la forma compacta (Mira). · Debe verse: cada corte se repite cada 360°, también con giros negativos.
  const D3 = {
    vuelta: 'Sumar o restar 360° deja la válvula en el mismo lugar: sen(x + 360°) = sen x.',
    vueltaR: 'Una vuelta mide 360° = 2π; media vuelta, 180° = π.',
    k: 'k es un entero: …, −2, −1, 0, 1, 2, …',
    senG: 'sen x = u: x = α + 360°k o x = 180° − α + 360°k, con α = arcsen u.',
    cosG: 'cos x = u: x = 360°k ± α, con α = arccos u.',
    tanG: 'tan x = u: x = 180°k + α, con α = arctan u.',
    senR: 'sen x = u: x = kπ + (−1)ᵏα, con α = arcsen u.',
    cosR: 'cos x = u: x = 2kπ ± α, con α = arccos u.',
    tanR: 'tan x = u: x = kπ + α, con α = arctan u.',
    notR: 'sen(π/6) = 1/2; sen(π/4) = √2/2; sen(π/3) = √3/2.',
    notRt: 'tan(π/6) = √3/3; tan(π/4) = 1; tan(π/3) = √3.',
    notRc: 'cos(π/6) = √3/2; cos(π/4) = √2/2; cos(π/3) = 1/2; cos(π/2) = 0.',
  };
  const VX3 = { min: -2 * PI, max: 4 * PI, cada: 1 }, VY = { min: -1.6, max: 1.6, paso: 1 };
  const curvaSen = (a, b) => muestra(Math.sin, a, b, 360);
  const curvaCos = (a, b) => muestra(Math.cos, a, b, 360);
  function graf3(g) {
    const x = rad(g), y = Math.sin(x);
    return { x: VX3, y: VY, objeto: { tipo: 'bici', B: 1, ang: g }, enlace: { x, y },
      curvas: [{ puntos: curvaSen(-2 * PI, 4 * PI), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
      puntos: [{ x, y, color: 'o' }], marcas: [{ x, color: 'h' }],
      alt: `Rueda de bicicleta con su válvula y, a la derecha, la gráfica de su altura sen x para giros de −360° a 720°; la cinta a la altura 1/2; ahora el giro es ${GR(g)}` };
  }
  function lectura3(g) {
    const s = Math.sin(rad(g)), toca = Math.abs(s - 0.5) < 1e-9, v = exactoDe(s);
    return [X, ` = ${GR(g)} = ${piG(g)}: `, dO('sen'), ' ', X, ` ${v ? '= ' + v : '≈ ' + fx(s)}${toca ? ', en la cinta' : ''}`];
  }
  // Ejemplos de la idea 3 (cuentas rehechas aparte, cuentas-ejemplos.js: cada familia comprobada con Math en k de −5 a 5,
  // y que no falta ninguna solución de [−720°; 720°] en un barrido de 0,5°).
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Una vuelta más', enunciado: '¿Es 390° una solución de sen x = 1/2?',
      datos: ['sen 30° = 1/2.', D3.vuelta],
      solucion: [{ texto: '390° es 30° más una vuelta: deja la válvula en el mismo lugar que 30°.', ecuacion: ['390° − 360° = 30°'] }],
      respuesta: [neg('Sí'), ': ', X, ' = ', dH('390°'), ' es solución'] },
    { nivel: 1, titulo: 'Todas las del coseno', enunciado: 'Escribe todas las soluciones de cos x = 1/2, en grados.',
      datos: ['cos 60° = 1/2.', D2.espejoC, D3.k],
      solucion: [{ texto: 'En una vuelta son 60° y −60° (su espejo, que en la vuelta es 300°). Cada una se repite al sumar vueltas enteras:', ecuacion: [X, ' = 360°k + 60°  o  ', X, ' = 360°k − 60°'] }],
      respuesta: [X, ' = ', dH('360°k ± 60°'), ', con k entero'] },
    { nivel: 1, titulo: 'Todas las de la tangente', enunciado: 'Escribe todas las soluciones de tan x = 1, en grados.',
      datos: ['tan 45° = 1.', D2.mediaT, D3.k],
      solucion: [{ texto: 'La tangente se repite cada media vuelta, así que basta una familia que avanza de 180° en 180°:', ecuacion: [X, ' = 180°k + 45°'] }],
      respuesta: [X, ' = ', dH('180°k + 45°'), ', con k entero'] },
    { nivel: 1, titulo: 'La cima, en todas las vueltas', enunciado: 'Escribe todas las soluciones de sen x = 1, en grados.',
      datos: ['sen 90° = 1.', D3.vuelta, D3.k],
      solucion: [{ texto: 'En cada vuelta la válvula pasa una sola vez por la cima, en 90°. Las demás soluciones suman vueltas:', ecuacion: [X, ' = 90° + 360°k'] }],
      respuesta: [X, ' = ', dH('90° + 360°k'), ', con k entero'] },
    { nivel: 1, titulo: 'Con k = −1', enunciado: 'En la familia x = 360°k + 60°, ¿qué ángulo da k = −1?',
      datos: [D3.k],
      solucion: [{ texto: 'Se reemplaza k por −1:', ecuacion: ['360° · (−1) + 60° = −300°'] }],
      respuesta: [X, ' = ', dH('−300°')] },
    { nivel: 2, titulo: 'Dos familias del seno', enunciado: 'Escribe todas las soluciones de sen x = √2/2, en grados.',
      datos: ['sen 45° = √2/2.', D1.espejo, D3.vuelta, D3.k],
      solucion: [{ texto: 'En la vuelta son 45° y su espejo, 180° − 45° = 135°. Cada una con sus vueltas:', ecuacion: [X, ' = 45° + 360°k  o  ', X, ' = 135° + 360°k'] },
        { texto: 'Juntas: con k par sale 45° más vueltas; con k impar, 180° − 45° más vueltas:', ecuacion: [X, ' = 180°k + (−1)ᵏ · 45°'] }],
      respuesta: [X, ' = ', dH('180°k + (−1)ᵏ · 45°'), ', con k entero'] },
    { nivel: 2, titulo: 'En radianes', enunciado: 'Escribe todas las soluciones de cos x = −1/2, en radianes.',
      datos: [D3.cosR, D3.notRc, 'cos(π − x) = −cos x.'],
      solucion: [{ texto: 'El valor principal está en la mitad izquierda, a π/3 de π:', ecuacion: [AL, ' = π − π/3 = 2π/3'] },
        { texto: 'Con su espejo y las vueltas:', ecuacion: [X, ' = 2kπ ± 2π/3'] }],
      respuesta: [X, ' = ', dH('2kπ ± 2π/3'), ', con k entero'] },
    { nivel: 2, titulo: 'Tangente negativa', enunciado: 'Escribe todas las soluciones de tan x = −1, en radianes.',
      datos: [D3.tanR, D3.notRt, D2.signoT],
      solucion: [{ texto: 'El valor principal es negativo:', ecuacion: [AL, ' = arctan(−1) = −π/4'] },
        { texto: 'La familia avanza de media vuelta en media vuelta, π:', ecuacion: [X, ' = kπ − π/4'] }],
      respuesta: [X, ' = ', dH('kπ − π/4'), ', con k entero'] },
    { nivel: 2, titulo: '¿Es solución?', enunciado: '¿Es 7π/6 una solución de cos x = √3/2?',
      datos: [D3.cosR, D3.notRc],
      solucion: [{ texto: 'Las soluciones son 2kπ ± π/6. 7π/6 no es π/6 ni −π/6 más vueltas enteras: le sobra media vuelta.', ecuacion: ['7π/6 − π/6 = π'] },
        { texto: 'Media vuelta cambia el signo del coseno: cos(7π/6) = −√3/2.' }],
      respuesta: [neg('No'), ': su coseno es −√3/2'] },
    { nivel: 2, titulo: 'Seno cero', enunciado: 'Escribe todas las soluciones de sen x = 0, en radianes.',
      datos: [D3.senR, 'sen 0 = 0.'],
      solucion: [{ texto: 'El valor principal es α = 0. En la forma de la academia, el término (−1)ᵏα vale 0:', ecuacion: [X, ' = kπ + (−1)ᵏ · 0 = kπ'] },
        { texto: 'Son todos los múltiplos de π: 0, π, 2π, −π…' }],
      respuesta: [X, ' = ', dH('kπ'), ', con k entero'] },
    { nivel: 3, titulo: 'La forma de la academia', enunciado: '¿Cuál es la solución general de 2 sen x − 1 = 0? (k es entero)',
      alternativas: ['2kπ ± π/6', 'kπ + (−1)ᵏπ/6', 'kπ + π/6', '2kπ + π/6', 'kπ + (−1)ᵏπ/3'],
      datos: [D3.senR, D3.cosR, D3.tanR, D3.notR, D3.notRc],
      solucion: [{ texto: 'Se despeja: sen x = 1/2, y el valor principal es π/6. Para el seno:', ecuacion: [X, ' = kπ + (−1)ᵏπ/6'] },
        { texto: '2kπ ± π/6, la del coseno, trae −π/6, con seno −1/2. kπ + π/6, la de la tangente, trae 7π/6. 2kπ + π/6 olvida la familia de 5π/6. kπ + (−1)ᵏπ/3 usa π/3, con seno √3/2.' }],
      respuesta: [neg('B'), ': ', X, ' = ', dH('kπ + (−1)ᵏπ/6')] },
    { nivel: 3, titulo: 'El que no es solución', enunciado: '¿Cuál de estos ángulos no es solución de cos x = 1/2?',
      alternativas: ['−π/3', '7π/3', '5π/3', '−5π/3', '2π/3'],
      datos: [D3.cosR, D3.notRc],
      solucion: [{ texto: 'Las soluciones son 2kπ ± π/3:', ecuacion: ['−π/3 = 0 − π/3', SEP, '7π/3 = 2π + π/3', SEP, '5π/3 = 2π − π/3', SEP, '−5π/3 = −2π + π/3'] },
        { texto: '2π/3 = π − π/3 es el espejo del seno: su coseno es −1/2. No es solución.' }],
      respuesta: [neg('E'), ': ', dH('2π/3')] },
    { nivel: 3, titulo: 'Tangente con despeje', enunciado: '¿Cuál es la solución general de √3 · tan x + 3 = 0? (k es entero)',
      alternativas: ['kπ − π/3', 'kπ + π/3', '2kπ − π/3', 'kπ − π/6', 'kπ + (−1)ᵏ(−π/3)'],
      datos: [D3.senR, D3.tanR, D3.notRt, D2.signoT],
      solucion: [{ texto: 'Se despeja y se racionaliza:', ecuacion: ['tan x = −3/√3 = −√3'] },
        { texto: 'El valor principal es −π/3, y la familia avanza de media vuelta en media vuelta:', ecuacion: [X, ' = kπ − π/3'] },
        { texto: 'kπ + π/3 quita el signo. 2kπ − π/3 avanza una vuelta entera y pierde 2π/3. kπ − π/6 toma √3/3 por √3. kπ + (−1)ᵏ(−π/3) es la forma del seno: trae 4π/3, cuya tangente es √3.' }],
      respuesta: [neg('A'), ': ', X, ' = ', dH('kπ − π/3')] },
    { nivel: 3, titulo: 'Qué vuelta es', enunciado: 'En la familia x = 360°k + 50°, ¿qué valor de k da x = 1490°?',
      alternativas: ['5', '4', '1440', '≈ 4,14'],
      datos: [D3.k],
      solucion: [{ texto: 'Se iguala y se despeja k:', ecuacion: ['360°k + 50° = 1490°', SEP, '360°k = 1440°', SEP, 'k = 1440 ÷ 360 = 4'] },
        { texto: '1440 olvida dividir entre 360. ≈ 4,14 divide 1490 entre 360 sin restar los 50°, y 5 redondea ese número hacia arriba. k tiene que ser entero.' }],
      respuesta: [neg('B'), ': ', 'k = 4'] },
    { nivel: 3, titulo: 'La más baja, siempre', enunciado: '¿Cuál es la solución general de sen x = −1? (k es entero)',
      alternativas: ['kπ − π/2', '2kπ ± π/2', 'kπ + (−1)ᵏπ/2', '2kπ − π/2'],
      datos: [D3.senR, D3.cosR, 'sen(−π/2) = −1.'],
      solucion: [{ texto: 'En cada vuelta, la válvula pasa una sola vez por lo más bajo, en −π/2 (o 3π/2). Las demás soluciones suman vueltas enteras:', ecuacion: [X, ' = 2kπ − π/2'] },
        { texto: 'kπ − π/2 salta media vuelta y trae π/2, con seno 1. 2kπ ± π/2 también trae π/2. kπ + (−1)ᵏπ/2 usa α = π/2: es la de sen x = 1.' }],
      respuesta: [neg('D'), ': ', X, ' = ', dH('2kπ − π/2')] },
  ];

  // «Ahora tú» de la idea 3: la familia en grados (1), cuál ángulo es solución (2) y la solución general en radianes (3).
  const GEN = [['sen', '1/2', 30], ['sen', '√3/2', 60], ['sen', '√2/2', 45], ['cos', '√3/2', 30], ['cos', '√2/2', 45], ['cos', '1/2', 60], ['cos', '−1/2', 120], ['tan', '√3', 60], ['tan', '−1', -45], ['tan', '√3/3', 30], ['cos', '−√2/2', 135], ['tan', '−√3', -60]];
  const famG = (fn, a) => (fn === 'sen' ? `180°k + (−1)ᵏ · ${a < 0 ? `(${GR(a)})` : GR(a)}` : fn === 'cos' ? `360°k ± ${GR(Math.abs(a))}` : `180°k ${a < 0 ? '−' : '+'} ${GR(Math.abs(a))}`);
  const dFn = fn => (fn === 'cos' ? dI('cos') : dO(fn));
  function casoFamilia(rr) {
    const [fn, ut, a] = rr.uno(GEN), ok = famG(fn, a);
    const otras = { sen: ['cos', 'tan'], cos: ['sen', 'tan'], tan: ['sen', 'cos'] }[fn];
    return {
      pregunta: ['¿Cuál es la solución general de ', dFn(fn), ' ', X, ' = ', dU(fn, ut), ', en grados? (k es entero)'],
      datos: [D3.senG, D3.cosG, D3.tanG, fn === 'cos' ? D2.notablesC : fn === 'tan' ? D2.notablesT : D1.notables, ...(fn === 'cos' && a > 90 ? [D2.suplem] : fn === 'tan' && a < 0 ? [D2.signoT] : [])],
      opciones: opcionesET(ok, [
        ...otras.map(o => ({ id: o, texto: famG(o, a), error: 'ECU-PATRON', siFuera: `El valor principal, ${GR(a)}, está bien, pero esa es la forma ${o === 'sen' ? 'del seno' : o === 'cos' ? 'del coseno' : 'de la tangente'}. Trae ángulos con otro ${NOMF[fn]}.` })),
        { id: 'familia', texto: fn === 'tan' ? `360°k ${a < 0 ? '−' : '+'} ${GR(Math.abs(a))}` : `360°k + ${GR(a)}`, error: 'TR22', siFuera: fn === 'tan' ? 'Sumar vueltas está bien, pero la tangente se repite cada media vuelta: con 360°k se pierde la mitad de las soluciones.' : 'Esa familia está bien, pero falta la otra: la del espejo. Cada vuelta tiene dos soluciones.' },
      ]),
      solucion: { texto: `El valor principal es α = ${GR(a)}; la forma ${fn === 'sen' ? 'del seno' : fn === 'cos' ? 'del coseno' : 'de la tangente'} junta todas las vueltas.`, ecuacion: [X, ' = ', dH(ok)] },
    };
  }
  function casoEsSol(rr) {
    const fn = rr.uno(['sen', 'cos']), a = rr.uno([30, 60]), ut = exactoDe(FN[fn](a));
    const k = rr.uno([-2, -1, 1, 2]), buena = fn === 'sen' ? rr.uno([a, 180 - a]) + 360 * k : rr.uno([a, -a]) + 360 * k;
    const malS = fn === 'sen' ? -a + 360 * k : 180 - a + 360 * k;   // el espejo de la otra función
    const malT = a + 180 + 360 * k, malV = (fn === 'sen' ? 90 - a : 90 - a) + 360 * k;
    return {
      pregunta: ['¿Cuál de estos ángulos es solución de ', dFn(fn), ' ', X, ' = ', dU(fn, ut), '?'],
      datos: [fn === 'sen' ? D3.senG : D3.cosG, fn === 'sen' ? D1.notables : D2.notablesC],
      opciones: opcionesET(GR(buena), [
        { id: 'espejo', texto: GR(malS), error: 'ECU-PATRON', siFuera: `Sumar vueltas está bien, pero ${GR(malS)} sale del espejo ${fn === 'sen' ? 'del coseno' : 'del seno'}: su ${NOMF[fn]} vale ${exactoDe(FN[fn](malS))}.` },
        { id: 'media', texto: GR(malT), error: 'ECU-MEDIA-VUELTA', siFuera: `Partir de ${GR(a)} está bien, pero media vuelta más cambia el signo: el ${NOMF[fn]} de ${GR(malT)} es ${exactoDe(FN[fn](malT))}.` },
        { id: 'otra', texto: GR(malV), error: 'VALO', siFuera: `Sumar vueltas está bien, pero ${GR(90 - a)} es el ángulo con ${fn === 'sen' ? 'coseno' : 'seno'} ${ut}: su ${NOMF[fn]} es ${exactoDe(FN[fn](malV))}.` },
      ]),
      solucion: { texto: `${GR(buena)} es un ángulo de la familia: le quitas ${Math.abs(k)} ${Math.abs(k) === 1 ? 'vuelta' : 'vueltas'} y queda una solución de la primera vuelta.`, ecuacion: [`${fn} ${GR(buena)} = ${ut}`] },
    };
  }
  // a fn x + b = 0 con su valor principal en radianes.
  const GENR = [['cos', '2', '+ √3', '−√3/2'], ['cos', '2', '− √2', '√2/2'], ['cos', '2', '+ 1', '−1/2'], ['sen', '2', '− √3', '√3/2'], ['sen', '2', '+ 1', '−1/2'], ['sen', '2', '+ √2', '−√2/2'],
    ['tan', '3', '− √3', '√3/3'], ['tan', '1', '+ 1', '−1'], ['cos', '2', '− √3', '√3/2'], ['sen', '2', '− √2', '√2/2'], ['tan', '1', '− √3', '√3']];
  const famR = (fn, a) => {
    const ar = piG(a), sg = a < 0 ? '−' : '+', abs = piG(Math.abs(a));
    return fn === 'sen' ? `kπ + (−1)ᵏ${a < 0 ? `(${ar})` : ar}` : fn === 'cos' ? `2kπ ± ${abs}` : `kπ ${sg} ${abs}`;
  };
  function casoGeneralR(rr) {
    const [fn, a, b, ut] = rr.uno(GENR), u = U[ut], al = ARC[fn](u), ok = famR(fn, al);
    const sinSigno = ARC[fn](-u), otras = { sen: ['cos', 'tan'], cos: ['sen', 'tan'], tan: ['sen', 'cos'] }[fn];
    const pat = otras.map(o => ({ o, t: famR(o, al) }));
    return {
      pregunta: ['¿Cuál es la solución general de ', a === '1' ? '' : `${a} `, dFn(fn), ' ', X, ` ${b} = 0? (k es entero)`],
      datos: [D3.senR, D3.cosR, D3.tanR, fn === 'sen' ? D3.notR : fn === 'cos' ? D3.notRc : D3.notRt, fn === 'cos' ? 'arccos(−u) = π − arccos u.' : `arc${fn}(−u) = −arc${fn} u.`],
      opciones: opcionesET(ok, [
        ...pat.map(p => ({ id: p.o, texto: p.t, error: 'ECU-PATRON', siFuera: `El valor principal, ${piG(al)}, está bien, pero esa es la forma ${p.o === 'sen' ? 'del seno' : p.o === 'cos' ? 'del coseno' : 'de la tangente'}: trae ángulos que no cumplen.` })),
        { id: 'signo', texto: famR(fn, sinSigno), error: 'TR12', siFuera: `La forma es la correcta, pero con el signo cambiado: ${fn} x vale ${ut}, y su valor principal es ${piG(al)}.` },
      ]),
      solucion: { texto: `Se despeja: ${fn} x = ${ut}; el valor principal es ${piG(al)}, y se usa la forma ${fn === 'sen' ? 'del seno' : fn === 'cos' ? 'del coseno' : 'de la tangente'}.`, ecuacion: [X, ' = ', dH(ok)] },
    };
  }
  // «Así se resuelve» de la idea 3: la familia y cuatro soluciones (k = −1, 0, 1, 2), de una lista propia.
  const RES3 = [['sen', '√3/2', 60], ['cos', '−√3/2', 150], ['tan', '−√3/3', -30], ['sen', '−√2/2', -45], ['cos', '√2/2', 45], ['tan', '1', 45], ['sen', '−1/2', -30], ['cos', '0', 90]];
  function resuelveFamilia(fn, ut, a) {
    const lista = fn === 'sen' ? [-1, 0, 1, 2].map(k => 180 * k + (k % 2 ? -1 : 1) * a) : fn === 'cos' ? [-1, 0, 1].flatMap(k => [360 * k - a, 360 * k + a]).slice(1, 5) : [-1, 0, 1, 2].map(k => 180 * k + a);
    const fam = famG(fn, a), nom = fn === 'sen' ? 'del seno' : fn === 'cos' ? 'del coseno' : 'de la tangente';
    return {
      enunciado: ['Escribe todas las soluciones de ', dFn(fn), ' ', X, ' = ', dU(fn, ut), ' en grados, y da cuatro de ellas.'],
      datos: conExtra([fn === 'sen' ? D3.senG : fn === 'cos' ? D3.cosG : D3.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT, D3.k], [fn, U[ut]]),
      dibujo: figF({ x: VX3, y: VY, curvas: [{ puntos: (fn === 'cos' ? curvaCos : fn === 'sen' ? curvaSen : (p, q) => muestra(t => (Math.abs(Math.cos(t)) < 0.06 ? NaN : Math.tan(t)), p, q, 720))(-2 * PI, 4 * PI), color: DIR[fn] }],
        rectas: [{ y: U[ut], color: DIR[fn] }], alt: `La gráfica de ${fn} x de −2π a 4π con la recta a la altura ${ut}` }),
      pasos: [
        { tipo: 'pide', texto: ['Piden todas las soluciones, de todas las vueltas, escritas con un entero k, y cuatro ejemplos.'] },
        { tipo: 'datos', texto: [`El valor principal es α = ${GR(a)}.`], ecuacion: [AL, ` = arc${fn}(${ut}) = ${GR(a)}`] },
        { tipo: 'regla', texto: [`Se usa la forma ${nom}, con k entero.`], ecuacion: [X, ` = ${fam}`] },
        { tipo: 'cuentas', texto: ['Se dan valores a k, uno por uno:'], ecuacion: [yLista(lista.map(GR))] },
        { tipo: 'sentido', texto: [`Cada uno tiene el mismo ${NOMF[fn]} que α, y entre cada pareja hay vueltas enteras o el espejo de la función.`] },
      ],
      respuesta: [X, ' = ', dH(fam)],
    };
  }

  // «En el mundo» de la idea 3: las ventanas para viajar a Marte se repiten cada unos 26 meses.
  const MUNDO3 = {
    hecho: 'Las naves salen hacia Marte cada unos 26 meses',
    parrafos: [
      'La Tierra da una vuelta al Sol en un año y Marte, más lejos, en casi dos. La Tierra le saca ventaja: visto desde el Sol, el ángulo entre los dos planetas avanza una vuelta entera cada unos 780 días.',
      ['Para viajar con poco combustible, ese ángulo x tiene que valer un ángulo fijo α al despegar. Como una vuelta más deja a los planetas igual, sirven todos los ángulos',
        { linea: [X, ' = ', AL, ' + 360°k'] },
        'y de uno al siguiente pasan unos 780 días, unos 26 meses. Perseverance salió en julio de 2020, y la ventana siguiente se abrió en 2022.'],
    ],
    pregunta: {
      texto: 'Si una ventana hacia Marte se abre en enero de un año, ¿cuándo se abre la siguiente, más o menos?',
      opciones: [
        { id: 'c', texto: 'En marzo, dos años después', correcta: true },
        { id: 'uno', texto: 'En enero del año siguiente', error: 'ECU-VUELTA-PROPIA', siFuera: 'Es cierto que la Tierra vuelve a su lugar en un año. Pero Marte también se movió: el ángulo entre ellos todavía no dio la vuelta.' },
        { id: 'dos', texto: 'En enero, dos años después', error: 'ECU-VUELTA-PROPIA', siFuera: 'Dos años casi alcanzan, pero el ángulo tarda unos 780 días en dar la vuelta: unos dos meses más que dos años.' },
      ],
      porque: 'El ángulo entre la Tierra y Marte da una vuelta cada unos 780 días, unos 26 meses: dos años y dos meses después de enero es marzo.',
    },
    fuente: 'NASA Mars Exploration: ventanas de lanzamiento cada 26 meses (período sinódico de Marte, unos 780 días).',
  };

  const solucionGeneral = {
    id: 'solucion-general',
    titulo: 'Todas las vueltas: solución general',
    pregunta: '¿Cómo se escriben las soluciones de todas las vueltas?',
    temas: ['Solución general y particular'],
    pieza: 'trig-fn',
    aprendizaje: 'Sumar vueltas enteras da más soluciones: x = 180°k + (−1)ᵏα, x = 360°k ± α y x = 180°k + α, con k entero.',
    actividad: 'Girar la rueda varias vueltas, también al revés, y seguir su gráfica.',
    lee: {
      tarjetas: [
        { titulo: 'Más de una vuelta', texto: ['La rueda no se detiene en 360°: puede dar dos, tres o más vueltas, y también girar al revés, con ángulos negativos. Aquí el plato y el piñón son del mismo tamaño: la rueda gira lo mismo que el pedal. A la derecha, una gráfica anota la altura sen ', X, ' para cada giro.'],
          pieza: 'trig-fn', dibujo: { datos: { x: VX3, y: VY, objeto: { tipo: 'bici', B: 1, ang: 40 }, enlace: { x: rad(40), y: Math.sin(rad(40)) }, curvas: [{ puntos: curvaSen(-2 * PI, 4 * PI), color: 'o' }], puntos: [{ x: rad(40), y: Math.sin(rad(40)), color: 'o' }], marcas: [{ x: rad(40), color: 'h' }],
            alt: 'Rueda de bicicleta con la válvula a 40° y, a la derecha, la gráfica de su altura para giros de −360° a 720°' }, estado: {} } },
        { titulo: 'El eje en radianes', texto: 'El eje de la gráfica está en radianes: π es media vuelta, 180°, y 2π es una vuelta, 360°. Así se escriben los ángulos en el examen.' },
        { titulo: 'Un entero', texto: 'Para contar vueltas se usa un número entero k: puede ser 0, 1, 2… o negativo, −1, −2… Con k vueltas, el giro cambia en 360° · k.' },
        { titulo: 'Qué mirar al jugar', texto: 'La cinta sigue a la altura 1/2. Gira más allá de una vuelta y hacia atrás, y fíjate en qué giros la válvula vuelve a la cinta.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'La rueda gira varias vueltas, en los dos sentidos. A la derecha, la gráfica anota la altura de la válvula en cada giro.',
      mision: {
        texto: 'Haz que la válvula toque la cinta con un giro negativo.',
        logrado: val => val.x < 0 && Math.abs(Math.sin(rad(val.x)) - 0.5) < 1e-9,
        bien: 'Listo: al girar al revés, la válvula también pasa por la cinta.',
      },
      voz: 'Una vuelta más, o una menos, y la válvula vuelve al mismo lugar.',
      leyenda: [
        { s: X, t: 'el giro en grados; π es 180°' },
        { s: dO('sen x'), t: 'la altura de la válvula' },
        { s: dO('cinta'), t: 'la altura 1/2' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: -360, max: 720, paso: 15, inicio: 0, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: graf3(val.x), estado: {} }),
      lectura: val => lectura3(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'La calculadora da arccos(1/2) = 60°. ¿Cuál de estas listas tiene solo soluciones de cos x = 1/2?',
      datos: ['cos 60° = 1/2.', D2.espejoC, 'Una vuelta mide 360°.'],
      voz: 'Piensa en el espejo del coseno y en las vueltas.',
      opciones: [
        { id: 'c', texto: '60°, 300° y 420°', correcta: true },
        { id: 'seno', texto: '60°, 120° y 420°', error: 'ECU-PATRON', siFuera: '60° y 420° están bien: una vuelta más no cambia nada. Pero 120° es el espejo del seno, y su coseno es −1/2.' },
        { id: 'tan', texto: '60°, 240° y 420°', error: 'ECU-PATRON', siFuera: '60° y 420° están bien. Pero 240° es 60° más media vuelta: tiene la misma tangente, y su coseno es −1/2.' },
        { id: 'media', texto: '60°, 300° y 480°', error: 'ECU-MEDIA-VUELTA', siFuera: '60° y 300° están bien. Pero 480° es 300° más media vuelta, y media vuelta cambia el signo del coseno.' },
      ],
      dibujo: { pieza: 'trig-fn', datos: { x: VX3, y: VY, curvas: [{ puntos: curvaCos(-2 * PI, 4 * PI), color: 'i' }], rectas: [{ y: 0.5, color: 'i' }], alt: 'La gráfica del coseno de −2π a 4π y la recta a la altura 1/2' }, estado: {} },
      revelar: { pieza: 'trig-fn', datos: { x: VX3, y: VY, curvas: [{ puntos: curvaCos(-2 * PI, 4 * PI), color: 'i' }], rectas: [{ y: 0.5, color: 'i' }],
        puntos: [60, 300, 420].map(g => ({ x: rad(g), y: 0.5, color: 'h', rotulo: GR(g), lado: 'n' })), alt: 'La recta a 1/2 corta el coseno en 60°, 300° y 420°, entre otros' }, estado: {} },
      coincide: 'Coincide: 60° y su espejo 300°, y 60° más una vuelta.',
      noCoincide: 'Revisemos: el coseno repite su valor en el espejo de abajo, 300°, y en cada vuelta entera, como 420°.',
    },
    mira: {
      haz: ['Suma y quita vueltas', 'Junta las dos familias', 'Prueba con k par e impar', 'Pasa al coseno y la tangente'],
      pieza: 'trig-fn',
      datos: { x: VX3, y: VY, curvas: [{ puntos: curvaSen(-2 * PI, 4 * PI), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
        puntos: [
          { x: rad(30), y: 0.5, color: 'h', rotulo: '30°', lado: 'n', desde: 1 }, { x: rad(150), y: 0.5, color: 'h', rotulo: '150°', lado: 'n', desde: 1 },
          { x: rad(390), y: 0.5, color: 'h', desde: 2 }, { x: rad(510), y: 0.5, color: 'h', desde: 2 }, { x: rad(-210), y: 0.5, color: 'h', desde: 2 }, { x: rad(-330), y: 0.5, color: 'h', desde: 2 }],
        alt: 'La gráfica de sen x de −2π a 4π y la recta a 1/2: en la primera vuelta la corta en π/6 y 5π/6, y en cada vuelta se repiten los dos cortes' },
      voz: 'Dos cortes por vuelta, y las vueltas no se acaban.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En la primera vuelta, la cinta a 1/2 corta en 30° y 150°, que son π/6 y 5π/6.', ecuacion: ['sen ', X, ' = 1/2:  ', X, ' = 30° o ', X, ' = 150°'] },
        { estado: { corte: 2 }, texto: 'Cada vuelta, hacia adelante o hacia atrás, repite los dos cortes: 390°, 510°, −210°, −330°… Son dos familias, cada una con su entero k.', ecuacion: [X, ' = 30° + 360°k', SEP, X, ' = 150° + 360°k'] },
        { estado: { corte: 2 }, texto: 'Los libros y el examen juntan las dos familias en una sola forma, la forma compacta. En ella, k cuenta medias vueltas.', ecuacion: [X, ' = 180°k + (−1)ᵏ · 30°'] },
        { estado: { corte: 2 }, texto: '(−1)ᵏ vale 1 si k es par y −1 si k es impar. Con k par sale 30° más vueltas; con k impar, 180° − 30° más vueltas.', ecuacion: ['k = 0:  0° + 30° = 30°', SEP, 'k = 1:  180° − 30° = 150°', SEP, 'k = 2:  360° + 30° = 390°'] },
        { estado: { corte: 2 }, texto: 'El coseno junta α y su espejo −α en cada vuelta; la tangente se repite cada media vuelta.', ecuacion: ['cos ', X, ' = 1/2:  ', X, ' = 360°k ± 60°', SEP, 'tan ', X, ' = 1:  ', X, ' = 180°k + 45°'] },
      ],
    },
    regla: {
      texto: 'Con α, el valor principal, todas las soluciones salen de sumar vueltas enteras (k entero). El seno junta α + 360°k y 180° − α + 360°k en la forma compacta: (−1)ᵏ vale 1 con k par y −1 con k impar. El coseno usa α y −α; la tangente se repite cada media vuelta. En radianes, 180° es π.',
      ecuacion: ['sen ', X, ' = u:  ', X, ' = 180°k + (−1)ᵏ', AL, SEP, 'cos ', X, ' = u:  ', X, ' = 360°k ± ', AL, SEP, 'tan ', X, ' = u:  ', X, ' = 180°k + ', AL, SEP, 'sen ', X, ' = 1/2:  ', X, ' = 180°k + (−1)ᵏ · 30°', SEP, 'k = 1:  180° − 30° = 150°', SEP, 'k = 2:  360° + 30° = 390°'],
      condicion: 'k es entero: positivo, negativo o cero. α es arcsen u, arccos u o arctan u; para seno y coseno, u está entre −1 y 1.',
      voz: 'Una familia guarda las soluciones de todas las vueltas.',
      dibujo: { pieza: 'trig-fn', datos: { x: VX3, y: VY, curvas: [{ puntos: curvaSen(-2 * PI, 4 * PI), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
        // Sin rótulos: con seis cortes juntos, el rótulo se corría a otro punto (lección de la rama: cada ángulo en su punto).
        puntos: [-330, -210, 30, 150, 390, 510].map(g => ({ x: rad(g), y: 0.5, color: 'h' })),
        alt: 'La recta a 1/2 corta sen x dos veces por vuelta, en π/6 + 2kπ y 5π/6 + 2kπ: seis cortes de −2π a 4π' }, estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: 'trig-fn', generar: sem => resuelveFamilia(...RES3[((sem % RES3.length) + RES3.length) % RES3.length]) },
    ahoraTu: {
      pieza: 'trig-fn',
      voz: 'Primero el valor principal; después, la forma de su función.',
      generar(sem) { return sinRepetir([casoFamilia, casoEsSol, casoGeneralR][((sem % 3) + 3) % 3], sem, solucionGeneral); },
    },
  };

  // ======================= Idea 4: las soluciones de un intervalo =======================
  // Cambia: el final b del tramo [0°; b]. · Permanece: la rueda de la fortuna, la altura 1/2 y la gráfica de dos vueltas. ·
  // Progresa: los cortes que entran al tramo. · Se reserva: sen x = 0 con los dos extremos (la predicción). · Debe verse:
  // cuántas entran depende del intervalo, y un extremo que cae en un corte cuenta si tiene corchete.
  const D4 = {
    cerrado: '[a; b] incluye a y b; ⟨a; b⟩ no incluye ninguno; [a; b⟩ incluye a y no b.',
    k: D3.k,
    senG: D3.senG, cosG: D3.cosG, tanG: D3.tanG, senR: D3.senR, cosR: D3.cosR, tanR: D3.tanR,
  };
  const VX4 = { min: 0, max: 4 * PI, cada: 2 };
  // La rueda de la fortuna (trig-fn) de radio 1 con su gráfica de dos vueltas; el tramo [0; b] en carmín tenue.
  function graf4(bG, u = 0.5) {
    const todos = enTramo('sen', u, 0, 720), dentro = todos.filter(g => g <= bG + 1e-9);
    return { x: VX4, y: VY, objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 30, suelo: -1.6 },
      franjas: [{ de: 0, a: rad(bG), eje: 'x', color: 'h' }],
      curvas: [{ puntos: curvaSen(0, 4 * PI), color: 'o' }], rectas: [{ y: u, color: 'o' }],
      puntos: todos.map(g => ({ x: rad(g), y: u, color: 'h', abierto: !(g <= bG + 1e-9) })),
      marcas: [{ x: rad(bG), color: 'h', rotulo: 'b' }],
      alt: `Rueda de la fortuna y la gráfica de la altura sen x en dos vueltas; el tramo pintado va de 0° a ${GR(bG)} y deja dentro ${dentro.length} de los cortes con la altura 1/2` };
  }
  const cuenta4 = bG => enTramo('sen', 0.5, 0, bG).length;
  // Ejemplos de la idea 4 (cuentas rehechas aparte, cuentas-ejemplos.js: cada intervalo barrido de 0,25° en 0,25°, con
  // los extremos probados aparte).
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Dos vueltas', enunciado: '¿Cuántas soluciones tiene sen x = 1/2 en [0°; 720°⟩?',
      datos: [D4.senG, 'sen 30° = 1/2.', D4.cerrado],
      solucion: [{ texto: 'En cada vuelta hay dos: 30° y 150°. En la segunda, las mismas más 360°:', ecuacion: ['30° + 360° = 390°', SEP, '150° + 360° = 510°'] },
        { texto: '720° no entra, pero tampoco es solución.' }],
      respuesta: [neg('Cuatro'), ': 30°, 150°, 390° y 510°'] },
    { nivel: 1, titulo: 'El extremo entra', enunciado: '¿Qué soluciones tiene cos x = 1 en [0°; 360°]?',
      datos: ['cos 0° = 1.', D4.cosG, D4.cerrado],
      solucion: [{ texto: 'cos x = 1 se cumple en 0° y en cada vuelta entera: 360°k. Con los corchetes entran los dos extremos, 0° y 360°.' }],
      respuesta: [X, ' = ', dH('0°'), ' o ', X, ' = ', dH('360°')] },
    { nivel: 1, titulo: 'Los extremos no entran', enunciado: '¿Cuántas soluciones tiene cos x = 1 en ⟨0°; 360°⟩?',
      datos: ['cos 0° = 1.', D4.cosG, D4.cerrado],
      solucion: [{ texto: 'Las soluciones son 360°k: 0°, 360°, 720°… Dentro del intervalo solo podrían estar 0° y 360°, y los dos extremos quedan fuera.' }],
      respuesta: [neg('Ninguna')] },
    { nivel: 1, titulo: 'Media vuelta', enunciado: '¿Qué soluciones tiene tan x = 1 en [0°; 180°]?',
      datos: ['tan 45° = 1.', D4.tanG, D4.cerrado],
      solucion: [{ texto: 'Las soluciones son 180°k + 45°: −135°, 45°, 225°… En [0°; 180°] solo cae 45°.' }],
      respuesta: [X, ' = ', dH('45°')] },
    { nivel: 1, titulo: 'Hacia atrás', enunciado: '¿Qué soluciones tiene sen x = 1/2 en [−360°; 0°]?',
      datos: ['sen 30° = 1/2.', D4.senG, D4.cerrado],
      solucion: [{ texto: 'Se resta una vuelta a las de la primera vuelta, 30° y 150°:', ecuacion: ['30° − 360° = −330°', SEP, '150° − 360° = −210°'] }],
      respuesta: [X, ' = ', dH('−330°'), ' o ', X, ' = ', dH('−210°')] },
    { nivel: 2, titulo: 'Con la tangente', enunciado: '¿Qué soluciones tiene tan x = √3 en [0°; 720°⟩?',
      datos: [D2.notablesT, D4.tanG, D4.cerrado],
      solucion: [{ texto: 'Las soluciones son 180°k + 60°. Se dan valores a k desde 0 hasta que se pase de 720°:', ecuacion: ['k = 0, 1, 2, 3:  60°, 240°, 420°, 600°'] },
        { texto: 'Con k = 4 sale 780°, que ya no entra.' }],
      respuesta: [X, ' = ', dH('60°'), ', ', dH('240°'), ', ', dH('420°'), ' o ', dH('600°')] },
    { nivel: 2, titulo: 'Suma en una vuelta', enunciado: '¿Cuánto suman las soluciones de tan x = −1 en [0; 2π⟩?',
      datos: [D4.tanR, 'tan(π/4) = 1.', D2.signoT, D4.cerrado],
      solucion: [{ texto: 'Las soluciones son kπ − π/4. En [0; 2π⟩ entran k = 1 y k = 2:', ecuacion: ['π − π/4 = 3π/4', SEP, '2π − π/4 = 7π/4'] },
        { texto: 'Su suma:', ecuacion: ['3π/4 + 7π/4 = 10π/4 = 5π/2'] }],
      respuesta: [dH('5π/2')] },
    { nivel: 2, titulo: 'La segunda vez', enunciado: '¿Cuál es la segunda solución positiva de cos x = 1/2, en grados?',
      datos: ['cos 60° = 1/2.', D4.cosG],
      solucion: [{ texto: 'Las soluciones son 360°k ± 60°. Las positivas, de menor a mayor:', ecuacion: ['60°, 300°, 420°, 660°…'] },
        { texto: 'La segunda es 300°.' }],
      respuesta: [X, ' = ', dH('300°')] },
    { nivel: 2, titulo: 'Entre −π y π', enunciado: '¿Qué soluciones tiene sen x = −√2/2 en [−π; π]?',
      datos: [D4.senR, D3.notR, 'arcsen(−u) = −arcsen u.', D4.cerrado],
      solucion: [{ texto: 'El valor principal es −π/4, que ya está en el intervalo. La otra solución de la vuelta es su espejo:', ecuacion: ['π − (−π/4) = 5π/4'] },
        { texto: '5π/4 pasa de π. Una vuelta antes sí entra:', ecuacion: ['5π/4 − 2π = −3π/4'] }],
      respuesta: [X, ' = ', dH('−3π/4'), ' o ', X, ' = ', dH('−π/4')] },
    { nivel: 2, titulo: 'Ceros del seno', enunciado: '¿Cuántas soluciones tiene sen x = 0 en [0; 3π]?',
      datos: [D4.senR, 'sen 0 = 0.', D4.cerrado],
      solucion: [{ texto: 'Las soluciones son kπ. Con los dos extremos dentro, entran k = 0, 1, 2 y 3:', ecuacion: ['0, π, 2π, 3π'] }],
      respuesta: [neg('Cuatro')] },
    { nivel: 3, titulo: 'Un tramo largo', enunciado: '¿Cuántas soluciones tiene cos x = 1 en [−2π; 3π]?',
      alternativas: ['1', '2', '3', '5'],
      datos: [D4.cosR, 'cos 0 = 1.', D4.cerrado],
      solucion: [{ texto: 'Las soluciones son 2kπ. Se busca qué enteros k cumplen −2π ≤ 2kπ ≤ 3π:', ecuacion: ['−1 ≤ k ≤ 1,5', SEP, 'k = −1, 0, 1'] },
        { texto: 'Son −2π, 0 y 2π: tres. 2 deja fuera el extremo −2π, que tiene corchete. 1 cuenta solo [0; 2π⟩. 5 supone dos por vuelta en dos vueltas y media.' }],
      respuesta: [neg('C'), ': ', neg('tres')] },
    { nivel: 3, titulo: 'Suma en dos vueltas', enunciado: '¿Cuánto suman las soluciones de 2 sen x + 1 = 0 en [0; 4π⟩?',
      alternativas: ['3π', '6π', '10π', '8π'],
      datos: [D4.senR, D3.notR, 'arcsen(−u) = −arcsen u.', D4.cerrado],
      solucion: [{ texto: 'sen x = −1/2. En la primera vuelta: π + π/6 = 7π/6 y 2π − π/6 = 11π/6. En la segunda, las mismas más 2π: 19π/6 y 23π/6.' },
        { texto: 'Su suma:', ecuacion: ['(7π + 11π + 19π + 23π)/6 = 60π/6 = 10π'] },
        { texto: '3π suma solo la primera vuelta. 6π quita el signo: suma π/6, 5π/6, 13π/6 y 17π/6. 8π usa la forma del coseno: π/6, 11π/6, 13π/6 y 23π/6.' }],
      respuesta: [neg('C'), ': ', dH('10π')] },
    { nivel: 3, titulo: 'Por tercera vez', enunciado: 'La canastilla de una rueda de la fortuna tiene avance cos x. ¿En qué giro positivo pasa por tercera vez por el avance −1/2?',
      alternativas: ['240°', '480°', '600°', '840°'],
      datos: ['cos 120° = −1/2.', D4.cosG],
      solucion: [{ texto: 'Las soluciones son 360°k ± 120°. Las positivas, en orden:', ecuacion: ['120°, 240°, 480°, 600°…'] },
        { texto: 'La tercera es 480°. 240° es la segunda y 600° la cuarta. 840° usa solo la familia de 120°: 120°, 480° y 840°.' }],
      respuesta: [neg('B'), ': ', dH('480°')] },
    { nivel: 3, titulo: 'Sin los extremos', enunciado: '¿Cuántas soluciones tiene tan x = 0 en ⟨−π; 2π⟩?',
      alternativas: ['3', '1', '4', '2'],
      datos: [D4.tanR, 'tan 0 = 0.', D4.cerrado],
      solucion: [{ texto: 'Las soluciones son kπ: −π, 0, π, 2π… Con los signos ⟨ ⟩, −π y 2π quedan fuera:', ecuacion: ['−π < kπ < 2π', SEP, 'k = 0, 1'] },
        { texto: 'Son 0 y π: dos. 4 mete los dos extremos y 3 mete uno. 1 se queda con la de la calculadora, 0.' }],
      respuesta: [neg('D'), ': ', neg('dos')] },
    { nivel: 3, titulo: 'Dos condiciones en un tramo', enunciado: '¿Cuántos ángulos de [0; 2π] cumplen a la vez sen x = 0 y cos x = 1?',
      alternativas: ['2', '3', '1', '5'],
      datos: ['sen x = 0 en x = kπ; cos x = 1 en x = 2kπ.', D4.cerrado],
      solucion: [{ texto: 'sen x = 0 da 0, π y 2π. cos x = 1 da 0 y 2π. Las dos a la vez: 0 y 2π.' },
        { texto: '3 junta las dos listas en vez de buscar las comunes. 1 deja fuera el extremo 2π. 5 suma las dos cuentas, 3 + 2.' }],
      respuesta: [neg('A'), ': ', neg('dos')] },
  ];

  // «Ahora tú» de la idea 4: cuántas en un intervalo (1), la suma en un intervalo en radianes (2) y la n-ésima positiva (3).
  const TRAMOS = [[0, 720, false, true], [-180, 180, false, false], [0, 540, false, false], [-360, 360, true, true], [0, 1080, false, true], [-90, 450, false, false], [180, 900, true, false]];
  const iv = (a, b, ab, bb) => `${ab ? '⟨' : '['}${GR(a)}; ${GR(b)}${bb ? '⟩' : ']'}`;
  const CUENTA_U = [['sen', '1/2'], ['sen', '−√3/2'], ['cos', '1/2'], ['cos', '−√2/2'], ['tan', '1'], ['tan', '−√3'], ['sen', '0'], ['cos', '1'], ['sen', '1'], ['cos', '−1']];
  function casoContar(rr) {
    for (let i = 0; i < 50; i++) {
      const [fn, ut] = rr.uno(CUENTA_U), [a, b, ab, bb] = rr.uno(TRAMOS), u = U[ut];
      const n = enTramo(fn, u, a, b, ab, bb).length, todo = enTramo(fn, u, a, b).length, nada = enTramo(fn, u, a, b, true, true).length;
      const una = vuelta(fn, u).length, dosV = Math.round(2 * (b - a) / 360);
      if (n === todo && n === nada) continue;   // que los extremos importen
      const dis = [
        { id: 'borde', texto: String(n === todo ? nada : todo), error: 'BORD', siFuera: n === todo ? 'Los valores de k están bien, pero los corchetes dejan entrar los extremos que son solución.' : 'Los valores de k están bien, pero un extremo con ⟨ o ⟩ no entra, aunque sea solución.' },
        { id: 'vuelta', texto: String(una), error: 'ECU-UNA-VUELTA', siFuera: `${una} son las de una sola vuelta. El intervalo es más largo: hay que dar más valores a k.` },
        { id: 'dos', texto: String(dosV), error: 'ECU-SIEMPRE-DOS', siFuera: `Suponer dos por vuelta da ${dosV}, pero hay que listar las soluciones: los extremos y los valores ±1 cambian la cuenta.` },
      ].filter(d => d.texto !== String(n));
      if (new Set(dis.map(d => d.texto)).size < 2) continue;
      return {
        pregunta: ['¿Cuántas soluciones tiene ', dFn(fn), ' ', X, ' = ', dU(fn, ut), ` en ${iv(a, b, ab, bb)}?`],
        datos: conExtra([fn === 'sen' ? D4.senG : fn === 'cos' ? D4.cosG : D4.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT, D4.cerrado], [fn, u]),
        opciones: opcionesET(String(n), dis),
        solucion: { texto: 'Se dan valores enteros a k en cada familia y se guardan los x del intervalo, con cuidado en los extremos.', ecuacion: [X, ` = ${yLista(enTramo(fn, u, a, b, ab, bb).map(GR))}`] },
      };
    }
    return null;
  }
  // Sin tan x = ±√3/3 ni √3: la suma de esas es el ítem tri-27 de la prueba del curso.
  const SUMA_U = [['sen', '1/2'], ['sen', '−√2/2'], ['cos', '−1/2'], ['cos', '√3/2'], ['tan', '1'], ['tan', '−√3'], ['cos', '−√3/2'], ['sen', '√2/2']];
  function casoSumaR(rr) {
    const [fn, ut] = rr.uno(SUMA_U), u = U[ut], hasta = rr.uno([360, 720]);
    const s = enTramo(fn, u, 0, hasta, false, true), S = s.reduce((p, q) => p + q, 0);
    const una = vuelta(fn, u).reduce((p, q) => p + q, 0);
    const sg = enTramo(fn, -u, 0, hasta, false, true).reduce((p, q) => p + q, 0);
    const otraF = fn === 'cos' ? 'sen' : 'cos', pat = enTramo(otraF, Math.abs(u) <= 1 ? FN[otraF](vuelta(fn, u)[0]) : 0, 0, hasta, false, true).reduce((p, q) => p + q, 0);
    return {
      pregunta: ['¿Cuánto suman las soluciones de ', dFn(fn), ' ', X, ' = ', dU(fn, ut), ` en [0; ${hasta === 360 ? '2π' : '4π'}⟩?`],
      datos: conExtra([fn === 'sen' ? D4.senR : fn === 'cos' ? D4.cosR : D4.tanR, fn === 'sen' ? D3.notR : fn === 'cos' ? D3.notRc : D3.notRt, D4.cerrado], [fn, u, true]),
      opciones: opcionesET(piG(S), [
        { id: 'vuelta', texto: hasta === 720 ? piG(una) : null, error: 'ECU-UNA-VUELTA', siFuera: `${piG(una)} es la suma de la primera vuelta. El intervalo tiene dos vueltas: faltan las de la segunda.` },
        { id: 'signo', texto: piG(sg), error: 'TR12', siFuera: `Listar y sumar está bien, pero con el signo cambiado: ${fn} x vale ${ut}.` },
        { id: 'una', texto: piG(s[0]), error: 'TR22', siFuera: `${piG(s[0])} es solo la primera. La pregunta pide la suma de todas las del intervalo.` },
        { id: 'patron', texto: piG(pat), error: 'ECU-PATRON', siFuera: `Ese resultado usa otra lista de giros, la que tiene el mismo ${otraF === 'sen' ? 'seno' : 'coseno'} que el primero. Para ${NOMF[fn] === 'tangente' ? 'la' : 'el'} ${NOMF[fn]}, las soluciones son otras.` },
      ]),
      solucion: { texto: `Las soluciones del intervalo son ${yLista(s.map(piG))}, y se suman.`, ecuacion: [s.map(piG).join(' + '), ' = ', dH(piG(S))] },
    };
  }
  const NESIMA_U = [['cos', '1/2'], ['cos', '−√3/2'], ['sen', '√2/2'], ['sen', '−1/2'], ['tan', '−1'], ['cos', '√2/2'], ['sen', '√3/2'], ['tan', '√3']];
  const ORD = { 2: 'segunda', 3: 'tercera', 4: 'cuarta' };
  function casoNesima(rr) {
    const [fn, ut] = rr.uno(NESIMA_U), u = U[ut], n = rr.uno([2, 3, 4]);
    const pos = enTramo(fn, u, 0, 1800, true, false), ok = pos[n - 1];
    const v0 = pos[0], fam = pos.filter(g => Math.abs(m360(g - v0)) < 1e-6 || (fn === 'tan' && false));
    const unaFam = fn === 'tan' ? null : v0 + 360 * (n - 1);
    return {
      pregunta: ['¿Cuál es la ', ORD[n], ' solución positiva de ', dFn(fn), ' ', X, ' = ', dU(fn, ut), ', en grados?'],
      datos: [fn === 'sen' ? D4.senG : fn === 'cos' ? D4.cosG : D4.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT, fn === 'cos' ? D2.suplem : fn === 'tan' ? D2.signoT : D1.signoG],
      opciones: opcionesET(GR(ok), [
        { id: 'antes', texto: GR(pos[n - 2]), error: 'ECU-CUENTA', siFuera: `${GR(pos[n - 2])} es la ${ORD[n - 1] || 'primera'}: la lista en orden empieza en ${GR(pos[0])}.` },
        { id: 'despues', texto: GR(pos[n]), error: 'ECU-CUENTA', siFuera: `${GR(pos[n])} es solución, pero viene después: en orden, la ${ORD[n]} es la n.º ${n}.` },
        { id: 'familia', texto: unaFam !== null && Math.abs(unaFam - ok) > 1e-6 ? GR(unaFam) : null, error: 'TR22', siFuera: `Sumar vueltas a ${GR(v0)} está bien, pero se olvida la otra familia: entre vuelta y vuelta hay otra solución.` },
        { id: 'vuelta', texto: GR(v0 + 360 * n), error: 'ECU-CUENTA', siFuera: `Ese giro es ${GR(v0)} más ${n} vueltas: cuenta las vueltas, no las soluciones en orden.` },
      ]),
      solucion: { texto: 'Se listan las soluciones positivas de menor a mayor, con las dos familias, y se toma la pedida.', ecuacion: [`${pos.slice(0, n + 1).map(GR).join(', ')}…`] },
    };
  }
  // «Así se resuelve» de la idea 4: listar las soluciones de un intervalo con extremos, de una lista propia.
  const RES4 = [['tan', '−1', -180, 360, true, false], ['sen', '√3/2', -360, 360, false, false], ['cos', '0', 0, 720, false, true], ['sen', '−1', -360, 540, false, false], ['cos', '√2/2', -180, 540, true, true], ['tan', '√3/3', 0, 540, false, false]];
  function resuelveTramo(fn, ut, a, b, ab, bb) {
    const u = U[ut], s = enTramo(fn, u, a, b, ab, bb), al = ARC[fn](u);
    return {
      enunciado: ['Lista las soluciones de ', dFn(fn), ' ', X, ' = ', dU(fn, ut), ` en ${iv(a, b, ab, bb)}.`],
      datos: conExtra([fn === 'sen' ? D4.senG : fn === 'cos' ? D4.cosG : D4.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT, D4.cerrado], [fn, u]),
      dibujo: figF({ x: { min: rad(a), max: rad(b), cada: 2 }, y: VY, franjas: [{ de: rad(a), a: rad(b), eje: 'x', color: 'h' }],
        curvas: [{ puntos: (fn === 'cos' ? curvaCos : fn === 'sen' ? curvaSen : (p, q) => muestra(t => (Math.abs(Math.cos(t)) < 0.06 ? NaN : Math.tan(t)), p, q, 720))(rad(a), rad(b)), color: DIR[fn] }],
        rectas: [{ y: u, color: DIR[fn] }], alt: `La gráfica de ${fn} x en el intervalo y la recta a la altura ${ut}` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden todos los giros entre ${GR(a)} y ${GR(b)} que cumplen la ecuación, con cuidado en los extremos.`] },
        { tipo: 'datos', texto: [`El valor principal es ${GR(al)}. ${ab ? 'El extremo izquierdo no entra' : 'El extremo izquierdo entra'}; ${bb ? 'el derecho, no' : 'el derecho, sí'}.`] },
        { tipo: 'regla', texto: [`Se escribe la solución general y se dan valores enteros a k.`], ecuacion: [X, ` = ${famG(fn, al)}`] },
        { tipo: 'cuentas', texto: ['Se guardan los valores del intervalo:'], ecuacion: [yLista(s.map(GR))] },
        { tipo: 'sentido', texto: [`Son ${s.length}. El valor siguiente de cada lado ya se sale del intervalo.`] },
      ],
      respuesta: [X, ` = ${yLista(s.map(GR)).replace(' y ', ' o ')}`],
    };
  }

  // «En el mundo» de la idea 4: algunos años tienen trece lunas llenas.
  const MUNDO4 = {
    hecho: 'Algunos años tienen trece lunas llenas',
    parrafos: [
      'La Luna se ve llena cuando el ángulo entre ella y el Sol, visto desde la Tierra, vale 180°. Ese ángulo avanza una vuelta entera cada 29,53 días, así que las lunas llenas forman una familia.',
      ['Si la primera luna llena del año cae el día d (el 1 de enero es el día 1), las siguientes caen en los días',
        { linea: ['d + 29,53 · k'] },
        'y se cuentan las que caben hasta el día 365. De la primera a la decimotercera pasan unos 354 días: si la primera cae antes del 11 de enero, la decimotercera todavía cae en diciembre.'],
    ],
    pregunta: {
      texto: 'Si la primera luna llena de un año cae el 20 de enero, ¿cuántas lunas llenas tiene ese año?',
      opciones: [
        { id: 'c', texto: '12', correcta: true },
        { id: 'trece', texto: '13', error: 'BORD', siFuera: 'Es cierto que algunos años tienen 13. Pero desde el día 20, doce meses lunares de 29,53 días llevan la decimotercera al día 374, y el año tiene 365.' },
        { id: 'once', texto: '11', error: 'ECU-CUENTA', siFuera: 'Contar los meses lunares está bien, 11 caben en el año, pero falta la primera luna, la de k = 0: son 12.' },
      ],
      porque: 'Las lunas llenas caen en los días 20 + 29,53 · k, con k = 0, 1, …, 11. La de k = 12 caería el día 374, y el año tiene 365: ya es el año siguiente.',
    },
    fuente: 'NASA Science, fases de la Luna y «Blue Moon» (mes sinódico de 29,53 días).',
  };

  const extremos = {
    id: 'extremos',
    titulo: 'Las soluciones de un intervalo',
    pregunta: '¿Cuántas soluciones caen en el intervalo, y cuánto suman?',
    temas: ['Solución general y particular', 'Sistemas de ecuaciones trigonométricas'],
    pieza: 'trig-fn',
    aprendizaje: 'Se dan valores enteros a k y se guardan los x del intervalo; un extremo con corchete entra si cumple, uno con ⟨ ⟩ no.',
    actividad: 'Correr el final de un tramo de giros y contar los cortes que entran.',
    lee: {
      tarjetas: [
        { titulo: 'La rueda de la fortuna', texto: ['La canastilla de una rueda de la fortuna gira ', X, ' desde la derecha, y su altura sobre el eje es sen x, con radio 1. Una cámara toma una foto cada vez que la canastilla pasa por la altura 1/2.'],
          pieza: 'trig-fn', dibujo: { datos: { x: VX4, y: VY, objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 30, suelo: -1.6 }, curvas: [{ puntos: curvaSen(0, 4 * PI), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
            alt: 'Rueda de la fortuna y, a la derecha, la gráfica de la altura de su canastilla en dos vueltas, con la altura 1/2 marcada' }, estado: {} } },
        { titulo: 'Un intervalo', texto: 'Un intervalo es un tramo de giros. [a; b] incluye sus dos extremos, a y b; ⟨a; b⟩ no incluye ninguno; [a; b⟩ incluye a y deja fuera b. En la gráfica, el tramo va pintado.' },
        { titulo: 'Contar y sumar', texto: 'El examen pregunta cuántas soluciones caen en un intervalo, o cuánto suman. Cada valor de k da una solución particular, y hay que listarlas todas, sin repetir ninguna y sin dejar ninguna fuera.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre el final b del tramo [0°; b] y cuenta los cortes que quedan dentro. Fíjate en lo que pasa cuando b cae justo sobre un corte.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La cámara fotografía la canastilla a la altura 1/2. Corre el final b del tramo [0°; b] y cuenta las fotos.',
      mision: {
        texto: 'Deja exactamente tres soluciones en el tramo, con el menor b posible.',
        logrado: val => val.b === 390,
        bien: 'Listo: b cae justo sobre un corte, y el corchete lo deja entrar.',
      },
      voz: '¿Entra el corte que cae justo en el borde?',
      leyenda: [
        { s: X, t: 'el giro, en grados; π es 180°' },
        { s: dH('tramo'), t: 'el intervalo [0°; b]' },
        { s: dO('sen x'), t: 'la altura de la canastilla' },
        { s: 'b', t: 'el final del tramo' },
      ],
      controles: [{ id: 'b', etiqueta: 'final b', color: 'c-h', min: 30, max: 720, paso: 30, inicio: 120, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: graf4(val.b), estado: {} }),
      lectura: val => { const n = cuenta4(val.b); return [dO('sen'), ` x = 1/2 en [0°; ${GR(val.b)}]: ${n} ${n === 1 ? 'solución' : 'soluciones'}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuántas soluciones tiene sen x = 0 en [0°; 720°]?',
      datos: ['sen 0° = 0 y sen 180° = 0.', '[a; b] incluye a y b.', '720° son dos vueltas.'],
      voz: 'Lista las soluciones y mira los dos extremos.',
      opciones: [
        { id: 'c', texto: '5', correcta: true },
        { id: 'borde', texto: '4', error: 'BORD', siFuera: 'Contar dos por vuelta está bien, pero el corchete de 720° lo deja entrar, y sen 720° = 0.' },
        { id: 'vuelta', texto: '2', error: 'ECU-UNA-VUELTA', siFuera: '0° y 180° son las de la primera vuelta. El intervalo tiene dos vueltas, y también entra 720°.' },
        { id: 'repite', texto: '6', error: 'ECU-REPITE', siFuera: 'Listar por vueltas está bien, pero 360° se contó dos veces: como fin de la primera y como inicio de la segunda.' },
      ],
      dibujo: { pieza: 'trig-fn', datos: { x: VX4, y: VY, franjas: [{ de: 0, a: 4 * PI, eje: 'x', color: 'h' }], curvas: [{ puntos: curvaSen(0, 4 * PI), color: 'o' }], alt: 'La gráfica de sen x de 0° a 720°, con todo el tramo pintado' }, estado: {} },
      revelar: { pieza: 'trig-fn', datos: { x: VX4, y: VY, franjas: [{ de: 0, a: 4 * PI, eje: 'x', color: 'h' }], curvas: [{ puntos: curvaSen(0, 4 * PI), color: 'o' }],
        puntos: [0, 180, 360, 540, 720].map(g => ({ x: rad(g), y: 0, color: 'h' })), alt: 'sen x vale 0 en 0°, 180°, 360°, 540° y 720°: cinco cortes, los dos extremos incluidos' }, estado: {} },
      coincide: 'Coincide: 0°, 180°, 360°, 540° y 720°, con los dos extremos.',
      noCoincide: 'Revisemos: son 0°, 180°, 360°, 540° y 720°. El 720° entra por el corchete.',
    },
    mira: {
      haz: ['Prueba los valores de k', 'Quita los extremos', 'Suma la lista'],
      pieza: 'trig-fn',
      datos: { x: VX4, y: VY, franjas: [{ de: 0, a: 4 * PI, eje: 'x', color: 'h' }], curvas: [{ puntos: curvaSen(0, 4 * PI), color: 'o' }],
        puntos: [0, 180, 360, 540, 720].map((g, i) => ({ x: rad(g), y: 0, color: 'h', abierto: false, desde: 1, hasta: i === 0 || i === 4 ? 2 : undefined })).concat([0, 720].map(g => ({ x: rad(g), y: 0, color: 'h', abierto: true, desde: 3 }))),
        alt: 'sen x = 0 de 0° a 720°: cinco cortes con los extremos; con el intervalo abierto, los extremos quedan huecos y entran tres' },
      voz: 'Primero la familia; después, el intervalo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'sen x = 0 se cumple en 0° y 180° de cada vuelta. En [0°; 720°] eso da 0°, 180°, 360°, 540° y 720°: cinco, con los dos extremos.', ecuacion: [X, ' = 180°k'] },
        { estado: { corte: 2 }, texto: 'Con la familia: k = 0, 1, 2, 3 y 4 caen en el intervalo; k = 5 da 900°, que se sale, y k = −1 da −180°.', ecuacion: ['0° ≤ 180°k ≤ 720°  ⟹  k = 0, 1, 2, 3, 4'] },
        { estado: { corte: 3 }, texto: 'Si el intervalo fuera ⟨0°; 720°⟩, los extremos no entrarían: quedan 180°, 360° y 540°, tres soluciones.', ecuacion: ['0° < 180°k < 720°  ⟹  k = 1, 2, 3'] },
        { estado: { corte: 2 }, texto: 'Para sumar, se suman todas las de la lista, cada una una sola vez.', ecuacion: ['0° + 180° + 360° = 540°', SEP, '540° + 540° + 720° = 1800°'] },
      ],
    },
    regla: {
      texto: 'Para hallar las soluciones de un intervalo, escribe la solución general, da valores enteros a k en cada familia y guarda los x que caen dentro. Un extremo con corchete entra si es solución; uno con ⟨ o ⟩ no entra. Después cuenta o suma, sin repetir ninguna.',
      ecuacion: ['a ≤ ', X, ' ≤ b', SEP, 'sen ', X, ' = 0 en [0°; 720°]:  ', X, ' = 180°k  con  k = 0, 1, 2, 3, 4'],
      condicion: 'k es entero, y cada familia se recorre por separado. Un mismo ángulo que sale de dos familias se cuenta una sola vez.',
      voz: 'La familia da infinitas; el intervalo elige cuáles.',
      dibujo: { pieza: 'trig-fn', datos: { x: VX4, y: VY, franjas: [{ de: 0, a: 4 * PI, eje: 'x', color: 'h' }], curvas: [{ puntos: curvaSen(0, 4 * PI), color: 'o' }],
        puntos: [0, 180, 360, 540, 720].map(g => ({ x: rad(g), y: 0, color: 'h' })), marcas: [{ x: 0, color: 'h', rotulo: 'k = 0' }, { x: 4 * PI, color: 'h', rotulo: 'k = 4' }],
        alt: 'sen x = 0 en [0°; 720°]: cinco cortes, de k = 0 a k = 4' }, estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: 'trig-fn', generar: sem => resuelveTramo(...RES4[((sem % RES4.length) + RES4.length) % RES4.length]) },
    ahoraTu: {
      pieza: 'trig-fn',
      voz: 'Lista las soluciones con k y mira cada extremo.',
      generar(sem) { return sinRepetir([casoContar, casoSumaR, casoNesima][((sem % 3) + 3) % 3], sem, extremos); },
    },
  };

  // ======================= Idea 5: el ángulo de adentro, sen 2x =======================
  // Cambia: el giro x del pedal. · Permanece: la bicicleta con plato y piñón (la rueda da 2 vueltas por vuelta del pedal),
  // la cinta a 1/2 y la gráfica de sen 2x. · Progresa: los cortes de la cinta en una vuelta del pedal. · Se reserva: el
  // piñón de 3 vueltas (la predicción). · Debe verse: con 2x adentro hay el doble de soluciones por vuelta del pedal.
  const D5 = {
    senG: D3.senG, cosG: D3.cosG, tanG: D3.tanG, senR: D3.senR, cosR: D3.cosR, tanR: D3.tanR,
    pedal: 'Por cada vuelta del pedal, la rueda da 2: si el pedal gira x, la rueda gira 2x.',
  };
  const VX5 = { min: 0, max: 2 * PI, cada: 2 };
  const curvaN = (n, h = Math.sin) => muestra(t => h(n * t), 0, 2 * PI, 360);
  function graf5(g) {
    const x = rad(g), y = Math.sin(2 * x);
    return { x: VX5, y: VY, objeto: { tipo: 'bici', B: 2, ang: g }, enlace: { x, y },
      curvas: [{ puntos: curvaN(2), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
      puntos: [{ x, y, color: 'o' }], marcas: [{ x, color: 'h' }],
      alt: `Bicicleta: el pedal giró ${GR(g)} y la rueda, el doble; a la derecha, la gráfica de la altura de la válvula, sen 2x, en una vuelta del pedal, con la cinta a 1/2` };
  }
  function lectura5(g) {
    const s = Math.sin(rad(2 * g)), v = exactoDe(s), toca = Math.abs(s - 0.5) < 1e-9;
    return [`pedal ${GR(g)}, rueda ${GR(2 * g)}: `, dO('sen'), ` 2x ${v ? '= ' + v : '≈ ' + fx(s)}${toca ? ', en la cinta' : ''}`];
  }
  // Ejemplos de la idea 5 (cuentas rehechas aparte, cuentas-ejemplos.js: cada solución con Math.sin, Math.cos o Math.tan
  // de n·x en un barrido de 0,25°, y cada familia en k de −5 a 5).
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'El ángulo de adentro', enunciado: '¿Qué soluciones tiene sen 2x = 1 en [0°; 180°⟩?',
      datos: ['sen 90° = 1.', D3.senG],
      solucion: [{ texto: 'Si x va de 0° a 180°, el ángulo de adentro, 2x, va de 0° a 360°. Ahí, el seno vale 1 solo en 90°:', ecuacion: ['2x = 90°', SEP, 'x = 45°'] }],
      respuesta: [X, ' = ', dH('45°')] },
    { nivel: 1, titulo: 'Coseno de 3x', enunciado: 'Escribe todas las soluciones de cos 3x = 1, en grados.',
      datos: ['cos 0° = 1.', D3.cosG, D3.k],
      solucion: [{ texto: 'El ángulo de adentro es 3x, y cumple la familia de siempre. Después se divide todo entre 3:', ecuacion: ['3x = 360°k', SEP, 'x = 120°k'] }],
      respuesta: [X, ' = ', dH('120°k'), ', con k entero'] },
    { nivel: 1, titulo: 'Tangente de 2x', enunciado: 'Escribe todas las soluciones de tan 2x = 1, en grados.',
      datos: ['tan 45° = 1.', D3.tanG, D3.k],
      solucion: [{ texto: 'Para el ángulo de adentro, y después se divide todo entre 2, también el salto:', ecuacion: ['2x = 45° + 180°k', SEP, 'x = 22,5° + 90°k'] }],
      respuesta: [X, ' = ', dH('22,5° + 90°k'), ', con k entero'] },
    { nivel: 1, titulo: 'Un corrimiento', enunciado: '¿Qué soluciones tiene sen(x + 30°) = 1 en [0°; 360°⟩?',
      datos: ['sen 90° = 1.', D3.senG],
      solucion: [{ texto: 'El ángulo de adentro, x + 30°, tiene que valer 90° (más vueltas). Se resta 30°:', ecuacion: ['x + 30° = 90°', SEP, 'x = 60°'] },
        { texto: 'Con una vuelta más sale 420°, que no entra.' }],
      respuesta: [X, ' = ', dH('60°')] },
    { nivel: 1, titulo: 'La mitad', enunciado: 'Escribe todas las soluciones de cos(x/2) = −1, en grados.',
      datos: ['cos 180° = −1.', D3.cosG, D3.k],
      solucion: [{ texto: 'El ángulo de adentro es x/2. Se resuelve y se multiplica todo por 2:', ecuacion: ['x/2 = 180° + 360°k', SEP, 'x = 360° + 720°k'] }],
      respuesta: [X, ' = ', dH('360° + 720°k'), ', con k entero'] },
    { nivel: 2, titulo: 'Dos familias divididas', enunciado: 'Escribe todas las soluciones de sen 2x = √3/2, en grados.',
      datos: [D1.notables, D3.senG, D3.k],
      solucion: [{ texto: 'Para el ángulo de adentro, las dos familias del seno:', ecuacion: ['2x = 60° + 360°k  o  2x = 120° + 360°k'] },
        { texto: 'Se divide todo entre 2:', ecuacion: ['x = 30° + 180°k  o  x = 60° + 180°k'] }],
      respuesta: [X, ' = ', dH('30° + 180°k'), ' o ', X, ' = ', dH('60° + 180°k')] },
    { nivel: 2, titulo: 'Cuatro en la vuelta', enunciado: '¿Qué soluciones tiene cos 2x = 0 en [0°; 360°⟩?',
      datos: ['cos 90° = 0.', D3.cosG],
      solucion: [{ texto: 'Si x va de 0° a 360°, 2x va de 0° a 720°. Ahí el coseno vale 0 en:', ecuacion: ['2x = 90°, 270°, 450° o 630°'] },
        { texto: 'Se divide entre 2:', ecuacion: ['x = 45°, 135°, 225° o 315°'] }],
      respuesta: [X, ' = ', dH('45°'), ', ', dH('135°'), ', ', dH('225°'), ' o ', dH('315°')] },
    { nivel: 2, titulo: 'La válvula arriba', enunciado: 'La rueda de una bicicleta da 2 vueltas por vuelta del pedal, y su válvula está a la altura sen 2x, con x el giro del pedal. ¿En qué giros de [0°; 360°⟩ queda arriba del todo?',
      datos: ['sen 90° = 1.', D3.senG, D5.pedal],
      solucion: [{ texto: 'Arriba del todo es sen 2x = 1. La rueda gira 2x, de 0° a 720°: pasa dos veces por arriba.', ecuacion: ['2x = 90° o 2x = 450°'] },
        { texto: 'Se divide entre 2:', ecuacion: ['x = 45° o x = 225°'] }],
      respuesta: [X, ' = ', dH('45°'), ' o ', X, ' = ', dH('225°')] },
    { nivel: 2, titulo: 'Corrimiento con coseno', enunciado: '¿Qué soluciones tiene cos(x − 60°) = 1/2 en [0°; 360°⟩?',
      datos: ['cos 60° = 1/2.', D3.cosG],
      solucion: [{ texto: 'Para el ángulo de adentro:', ecuacion: ['x − 60° = 360°k ± 60°'] },
        { texto: 'Se suma 60°: x = 360°k + 120° o x = 360°k. En la vuelta, con k = 0:', ecuacion: ['x = 0° o x = 120°'] }],
      respuesta: [X, ' = ', dH('0°'), ' o ', X, ' = ', dH('120°')] },
    { nivel: 2, titulo: 'En radianes', enunciado: 'Escribe todas las soluciones de tan 3x = √3, en radianes.',
      datos: [D3.tanR, D3.notRt, D3.k],
      solucion: [{ texto: 'Para el ángulo de adentro, y después se divide todo entre 3:', ecuacion: ['3x = kπ + π/3', SEP, 'x = kπ/3 + π/9'] }],
      respuesta: [X, ' = ', dH('kπ/3 + π/9'), ', con k entero'] },
    { nivel: 3, titulo: 'Cuántas con 3x', enunciado: '¿Cuántas soluciones tiene sen 3x = 1/2 en [0°; 360°⟩?',
      alternativas: ['2', '3', '6', '12'],
      datos: [D1.notables, D3.senG],
      solucion: [{ texto: 'Si x va de 0° a 360°, 3x va de 0° a 1080°: tres vueltas, con dos soluciones en cada una.', ecuacion: ['3x = 30°, 150°, 390°, 510°, 750° o 870°'] },
        { texto: 'Son seis. 2 resuelve como si fuera sen x. 3 toma una por vuelta. 12 multiplica el 6 otra vez por 2.' }],
      respuesta: [neg('C'), ': ', neg('seis')] },
    { nivel: 3, titulo: 'Divide el salto', enunciado: '¿Cuál es la solución general de cos 2x = −1/2, en grados? (k es entero)',
      alternativas: ['360°k ± 60°', '180°k ± 60°', '360°k ± 120°', '180°k + 60°', '720°k ± 240°'],
      datos: [D2.notablesC, D2.suplem, D3.cosG],
      solucion: [{ texto: 'Para el ángulo de adentro, con α = 120°:', ecuacion: ['2x = 360°k ± 120°'] },
        { texto: 'Se divide todo entre 2:', ecuacion: ['x = 180°k ± 60°'] },
        { texto: '360°k ± 60° divide el ángulo y no el salto. 360°k ± 120° no divide nada. 180°k + 60° pierde el signo menos y la familia de −60°. 720°k ± 240° multiplica en vez de dividir.' }],
      respuesta: [neg('B'), ': ', X, ' = ', dH('180°k ± 60°')] },
    { nivel: 3, titulo: 'Suma con 2x', enunciado: '¿Cuánto suman las soluciones de 2 sen 2x − 1 = 0 en [0; 2π⟩?',
      alternativas: ['π/2', 'π', '5π', '3π'],
      datos: [D3.senR, D3.notR],
      solucion: [{ texto: 'sen 2x = 1/2, y 2x va de 0 a 4π:', ecuacion: ['2x = π/6, 5π/6, 13π/6 o 17π/6'] },
        { texto: 'Se divide entre 2 y se suma:', ecuacion: ['(π + 5π + 13π + 17π)/12 = 36π/12 = 3π'] },
        { texto: 'π/2 suma solo π/12 y 5π/12: deja 2x en una vuelta. π suma los ángulos de 2x sin dividir: π/6 + 5π/6. 5π quita el signo y usa sen 2x = −1/2.' }],
      respuesta: [neg('D'), ': ', dH('3π')] },
    { nivel: 3, titulo: 'Con corrimiento', enunciado: '¿Cuál es la menor solución positiva de tan(2x − 30°) = 1?',
      alternativas: ['75°', '7,5°', '22,5°', '127,5°', '37,5°'],
      datos: ['tan 45° = 1.', D3.tanG],
      solucion: [{ texto: 'Para el ángulo de adentro:', ecuacion: ['2x − 30° = 45° + 180°k'] },
        { texto: 'Se suma 30° y se divide todo entre 2:', ecuacion: ['2x = 75° + 180°k', SEP, 'x = 37,5° + 90°k'] },
        { texto: 'Con k = 0 sale 37,5°. 75° no divide. 7,5° resta los 30° en vez de sumarlos. 22,5° olvida los 30°. 127,5° es la segunda, con k = 1.' }],
      respuesta: [neg('E'), ': ', dH('37,5°')] },
    { nivel: 3, titulo: 'Tres vueltas por pedal', enunciado: 'Con otro piñón, la rueda da 3 vueltas por vuelta del pedal, y la altura de la válvula es sen 3x. ¿En cuántos giros del pedal de [0°; 360°⟩ queda la válvula arriba del todo?',
      alternativas: ['1', '3', '6'],
      datos: ['sen 90° = 1.', D3.senG],
      solucion: [{ texto: 'Arriba del todo es sen 3x = 1, y 3x va de 0° a 1080°:', ecuacion: ['3x = 90°, 450° o 810°'] },
        { texto: 'Son tres: 30°, 150° y 270°. 1 resuelve como si fuera sen x. 6 supone dos por cada vuelta de la rueda, pero arriba del todo hay una.' }],
      respuesta: [neg('B'), ': ', neg('tres')] },
  ];

  // «Ahora tú» de la idea 5: la familia con el ángulo de adentro (1), cuántas en una vuelta (2) y la suma (3).
  const ARGF = [['cos', 2, '1/2'], ['cos', 3, '−1/2'], ['tan', 2, '√3'], ['tan', 3, '1'], ['cos', 2, '√2/2'], ['tan', 2, '−√3/3'], ['sen', 2, '1/2'], ['sen', 3, '1/2'], ['cos', 4, '√3/2'], ['tan', 4, '−1']];
  const nx = (n, fn) => `${n}x`;
  const fam5 = (fn, a, salto) => (fn === 'sen' ? `${GR(salto / 2).replace('°', '')}°k + (−1)ᵏ · ${GR(a)}`.replace('°k', '°k') : fn === 'cos' ? `${GR(salto)}k ± ${GR(Math.abs(a))}` : `${GR(salto)}k ${a < 0 ? '−' : '+'} ${GR(Math.abs(a))}`);
  function casoFamArg(rr) {
    const [fn, n, ut] = rr.uno(ARGF), a = ARC[fn](U[ut]), base = fn === 'tan' ? 180 : 360;
    const salto = fn === 'sen' ? 360 : base;   // para el seno, fam5 usa la mitad del salto (180°k)
    const ok = fam5(fn, a / n, salto / n);
    return {
      pregunta: ['¿Cuál es la solución general de ', dFn(fn), ` ${nx(n, fn)} = `, dU(fn, ut), ', en grados? (k es entero)'],
      datos: [fn === 'sen' ? D3.senG : fn === 'cos' ? D3.cosG : D3.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT, ...(fn === 'cos' && a > 90 ? [D2.suplem] : fn === 'tan' && a < 0 ? [D2.signoT] : []), D3.k],
      opciones: opcionesET(ok, [
        { id: 'desp', texto: fam5(fn, a / n, salto), error: 'DESP', siFuera: `Dividir el ángulo entre ${n} está bien, pero el salto también se divide: si ${n}x salta ${GR(base)}, x salta ${GR(base / n)}.` },
        { id: 'nada', texto: fam5(fn, a, salto), error: 'ECU-SIN-DIVIDIR', siFuera: `Esa es la solución para el ángulo de adentro, ${n}x. Falta dividir todo entre ${n} para tener x.` },
        { id: 'solo-salto', texto: fam5(fn, a, salto / n), error: 'DESP', siFuera: `Dividir el salto está bien, pero también el valor principal se divide entre ${n}.` },
        { id: 'multiplica', texto: fam5(fn, a * n, salto * n), error: 'ECU-MULTIPLICA', siFuera: `Despejar está bien pensado, pero ${n}x = algo se resuelve dividiendo entre ${n}, no multiplicando.` },
      ]),
      solucion: { texto: `Se resuelve para ${n}x con su forma, y después se divide todo entre ${n}, también el salto.`, ecuacion: [X, ' = ', dH(ok)] },
    };
  }
  // Las soluciones de fn(n·x) = u en [0°; 360°⟩: las del ángulo de adentro en [0°; 360°·n⟩, divididas entre n.
  const conN = (fn, u, n) => enTramo(fn, u, 0, 360 * n, false, true).map(t => red(t / n));
  const CUANT5 = [['sen', 2, '√3/2'], ['cos', 3, '1/2'], ['sen', 3, '−1/2'], ['cos', 2, '−√2/2'], ['tan', 2, '1'], ['tan', 3, '√3'], ['sen', 4, '1/2'], ['cos', 4, '0']];
  function casoCuantasArg(rr) {
    const [fn, n, ut] = rr.uno(CUANT5), m = conN(fn, U[ut], n).length, una = vuelta(fn, U[ut]).length;
    return {
      pregunta: ['¿Cuántas soluciones tiene ', dFn(fn), ` ${n}x = `, dU(fn, ut), ' en [0°; 360°⟩?'],
      datos: conExtra([fn === 'sen' ? D3.senG : fn === 'cos' ? D3.cosG : D3.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT], [fn, U[ut]]),
      opciones: opcionesET(String(m), [
        { id: 'como-x', texto: String(una), error: 'DESP', siFuera: `${una} son las de ${fn} x en una vuelta. Con ${n}x adentro, el ángulo de adentro da ${n} vueltas mientras x da una.` },
        { id: 'una-por', texto: String(n), error: 'TR22', siFuera: `Contar las ${n} vueltas del ángulo de adentro está bien, pero en cada una hay ${una} soluciones, no una.` },
        { id: 'doble', texto: String(2 * m), error: 'ECU-MULTIPLICA', siFuera: `Multiplicar por ${n} las de una vuelta está bien, y da ${m}. Multiplicar otra vez por 2 cuenta dos veces cada una.` },
      ]),
      solucion: { texto: `Si x va de 0° a 360°, ${n}x va de 0° a ${GR(360 * n)}: ${n} vueltas con ${una} soluciones cada una.`, ecuacion: [`${n} · ${una} = `, neg(String(m))] },
    };
  }
  const SUMA5 = [['cos', 2, '1/2'], ['sen', 2, '−√2/2'], ['cos', 2, '−√3/2'], ['tan', 2, '√3'], ['sen', 2, '√3/2'], ['cos', 3, '−1'], ['tan', 3, '−1'], ['sen', 3, '1']];
  function casoSumaArg(rr) {
    const [fn, n, ut] = rr.uno(SUMA5), u = U[ut], s = conN(fn, u, n), S = s.reduce((p, q) => p + q, 0);
    const vu = vuelta(fn, u), desp = vu.map(t => t / n), nada = vu;
    const sg = conN(fn, -u, n).reduce((p, q) => p + q, 0);
    const a = n === 2 ? 'a' : '';
    return {
      pregunta: ['¿Cuánto suman las soluciones de ', dFn(fn), ` ${n}x = `, dU(fn, ut), ' en [0; 2π⟩?'],
      datos: conExtra([fn === 'sen' ? D3.senR : fn === 'cos' ? D3.cosR : D3.tanR, fn === 'sen' ? D3.notR : fn === 'cos' ? D3.notRc : D3.notRt, 'Si x va de 0 a 2π, nx va de 0 a 2nπ.'], [fn, u, true]),
      opciones: opcionesET(piG(S), [
        { id: 'desp', texto: piG(desp.reduce((p, q) => p + q, 0)), error: 'DESP', siFuera: `Dividir entre ${n} está bien, pero solo se tomaron las de una vuelta de ${n}x. Si x da una vuelta, ${n}x da ${n}.` },
        { id: 'nada', texto: piG(nada.reduce((p, q) => p + q, 0)), error: 'ECU-SIN-DIVIDIR', siFuera: `Esos son los ángulos de ${n}x en una vuelta, sin dividir. Falta pasar a x y sumar las de todas las vueltas.` },
        { id: 'signo', texto: piG(sg), error: 'TR12', siFuera: `Dividir y sumar está bien, pero con el signo cambiado: ${fn} ${n}x vale ${ut}.` },
        { id: 'una', texto: piG(s[0]), error: 'TR22', siFuera: `${piG(s[0])} es solo la primera. Se pide la suma de todas.` },
      ]),
      solucion: { texto: `Se resuelve para ${n}x en [0; ${n * 2}π⟩, se divide entre ${n} y se suma.`, ecuacion: [s.map(piG).join(' + '), ' = ', dH(piG(S))] },
    };
  }
  // «Así se resuelve» de la idea 5: listar las soluciones de fn(n·x) = u en [0°; 360°⟩, de una lista propia.
  const RES5 = [['sen', 2, '−1/2'], ['cos', 2, '√3/2'], ['tan', 2, '−1'], ['sen', 3, '−1'], ['cos', 3, '0'], ['sen', 2, '√2/2'], ['tan', 3, '√3/3'], ['cos', 2, '−1']];
  function resuelveArg(fn, n, ut) {
    const u = U[ut], dentro = enTramo(fn, u, 0, 360 * n, false, true), s = dentro.map(t => red(t / n)), al = ARC[fn](u);
    const h = { sen: Math.sin, cos: Math.cos, tan: t => (Math.abs(Math.cos(t)) < 0.08 ? NaN : Math.tan(t)) }[fn];
    return {
      enunciado: ['Halla las soluciones de ', dFn(fn), ` ${n}x = `, dU(fn, ut), ' en [0°; 360°⟩.'],
      datos: conExtra([fn === 'sen' ? D3.senG : fn === 'cos' ? D3.cosG : D3.tanG, fn === 'sen' ? D1.notables : fn === 'cos' ? D2.notablesC : D2.notablesT], [fn, u]),
      dibujo: figF({ x: VX5, y: VY, curvas: [{ puntos: muestra(t => h(n * t), 0, 2 * PI, 720), color: DIR[fn] }], rectas: [{ y: Math.max(-1.5, Math.min(1.5, u)), color: DIR[fn] }],
        alt: `La gráfica de ${fn} ${n}x en una vuelta de x, con la recta a la altura ${ut}` }),
      pasos: [
        { tipo: 'pide', texto: [`Piden los x de una vuelta. El ángulo de adentro, ${n}x, recorre ${n} vueltas: de 0° a ${GR(360 * n)}.`] },
        { tipo: 'datos', texto: [`El valor principal es ${GR(al)}.`], ecuacion: [AL, ` = arc${fn}(${ut}) = ${GR(al)}`] },
        { tipo: 'regla', texto: [`Primero las soluciones del ángulo de adentro, en sus ${n} vueltas:`], ecuacion: [`${n}x = ${yLista(dentro.map(GR))}`] },
        { tipo: 'cuentas', texto: [`Se divide cada una entre ${n}:`], ecuacion: [X, ` = ${yLista(s.map(GR))}`] },
        { tipo: 'sentido', texto: [`Son ${s.length}, todas entre 0° y 360°: ${n} veces las de una vuelta de ${fn} x.`] },
      ],
      respuesta: [X, ` = ${yLista(s.map(GR)).replace(' y ', ' o ')}`],
    };
  }

  // «En el mundo» de la idea 5: un motor de cuatro polos gira a 1800 vueltas por minuto.
  // Auditoría (3 dic): el motor de 60 Hz repetía el hecho de los focos de «Funciones trigonométricas» (la corriente de
  // 60 Hz del Perú y un factor 2). El reloj usa el ángulo de adentro y divide el salto. Decidido por la sesión, Gerson revisa.
  const MUNDO5 = {
    hecho: 'Las agujas del reloj no se juntan cada hora',
    parrafos: [
      'En un reloj de agujas, el minutero da 12 vueltas mientras el horario da una. Si el horario giró un ángulo x desde las 12, el minutero giró 12x: le lleva 11x de ventaja.',
      ['Se juntan cuando esa ventaja es un número entero de vueltas, es decir, cuando el coseno del ángulo entre ellas vale 1:',
        { linea: [dI('cos'), ' 11', X, ' = 1  ⟹  11', X, ' = 360°k  ⟹  ', X, ' = (360°/11) · k'] },
        'El salto también se divide entre 11: entre un encuentro y otro, el horario avanza unos 32,7°, algo más de una hora. Por eso, tras las 12:00, se juntan hacia la 1:05.'],
    ],
    pregunta: {
      texto: 'Desde la medianoche hasta justo antes de la medianoche siguiente, ¿cuántas veces se juntan el horario y el minutero?',
      opciones: [
        { id: 'c', texto: '22', correcta: true },
        { id: 'hora', texto: '24', error: 'DESP', siFuera: 'Una vez por hora sería si el horario se quedara quieto. Pero también avanza: el minutero tarda algo más de una hora en alcanzarlo.' },
        { id: 'vuelta', texto: '11', error: 'ECU-UNA-VUELTA', siFuera: 'Once son las de 12 horas, una vuelta del horario. En un día el horario da dos vueltas.' },
      ],
      porque: 'En un día el horario gira 720°. x = (360°/11) · k queda en [0°; 720°⟩ con k = 0, 1, …, 21: son 22 encuentros.',
    },
    fuente: 'Cuenta con las vueltas de las agujas: el minutero da 12 vueltas por cada vuelta del horario (se comprueba en cualquier reloj de agujas).',
  };

  const argumento = {
    id: 'argumento',
    titulo: 'El ángulo de adentro: sen 2x',
    pregunta: '¿Cómo se resuelve sen 2x = u sin perder soluciones?',
    temas: ['Ecuaciones no elementales', 'Solución general y particular'],
    pieza: 'trig-fn',
    aprendizaje: 'Si la función recibe 2x, se resuelve para 2x con su solución general y se despeja x en todo: el salto también se divide.',
    actividad: 'Girar el pedal de una bicicleta cuya rueda da dos vueltas por cada vuelta.',
    lee: {
      tarjetas: [
        { titulo: 'Plato y piñón', texto: ['En esta bicicleta, la cadena une el plato del pedal con un piñón más chico: por cada vuelta del pedal, la rueda da dos. Si el pedal gira ', X, ', la rueda gira 2x, y la altura de su válvula es sen 2x.'],
          pieza: 'trig-fn', dibujo: { datos: { x: VX5, y: VY, objeto: { tipo: 'bici', B: 2, ang: 40 }, enlace: { x: rad(40), y: Math.sin(rad(80)) }, curvas: [{ puntos: curvaN(2), color: 'o' }], puntos: [{ x: rad(40), y: Math.sin(rad(80)), color: 'o' }], marcas: [{ x: rad(40), color: 'h' }],
            alt: 'Bicicleta con plato y piñón: el pedal giró 40° y la rueda 80°; a la derecha, la gráfica de la altura de la válvula, sen 2x' }, estado: {} } },
        { titulo: 'El ángulo de adentro', texto: 'En sen 2x, el seno no recibe x: recibe 2x. En sen(x + 30°), recibe x + 30°. A ese ángulo, el que está dentro del seno, lo llamamos ángulo de adentro. Las reglas de las ideas anteriores valen para él.' },
        { titulo: 'Qué mirar al jugar', texto: 'La cinta sigue a la altura 1/2. Gira el pedal una vuelta entera y cuenta cuántas veces la válvula toca la cinta.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'La rueda gira el doble que el pedal, y la gráfica anota la altura de la válvula. Gira el pedal y busca la cinta.',
      mision: {
        texto: 'Haz que la válvula toque la cinta con el pedal pasado de 180°.',
        logrado: val => val.x > 180 && Math.abs(Math.sin(rad(2 * val.x)) - 0.5) < 1e-9,
        bien: 'Listo: en la segunda mitad del pedal, la rueda da otra vuelta.',
      },
      voz: 'Una vuelta del pedal, dos vueltas de la rueda.',
      leyenda: [
        { s: X, t: 'el giro del pedal, en grados' },
        { s: dO('sen 2x'), t: 'la altura de la válvula' },
        { s: dO('cinta'), t: 'la altura 1/2' },
        { s: 'π', t: '180° en el eje' },
      ],
      controles: [{ id: 'x', etiqueta: 'pedal x', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 0, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: graf5(val.x), estado: {} }),
      lectura: val => lectura5(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'Con otro piñón, la rueda da 3 vueltas por cada vuelta del pedal. En una vuelta del pedal, ¿cuántas veces toca la válvula la cinta a la altura 1/2?',
      datos: ['Por cada vuelta del pedal, la rueda da 3.', 'sen 30° = 1/2.'],
      voz: '¿Cuántas vueltas da la rueda, y cuántas veces toca en cada una?',
      opciones: [
        { id: 'c', texto: '6', correcta: true },
        { id: 'como-x', texto: '2', error: 'DESP', siFuera: 'Dos es lo que pasa en una vuelta de la rueda. Pero la rueda da tres vueltas mientras el pedal da una.' },
        { id: 'una-por', texto: '3', error: 'TR22', siFuera: 'Contar las tres vueltas de la rueda está bien, pero en cada vuelta la válvula toca la cinta dos veces.' },
        { id: 'juego', texto: '4', error: 'ECU-COPIA', siFuera: 'Cuatro es lo que pasaba con el piñón del juego, de dos vueltas. Con tres vueltas de la rueda, hay más.' },
      ],
      dibujo: { pieza: 'trig-fn', datos: { x: VX5, y: VY, objeto: { tipo: 'bici', B: 3, ang: 0 }, rectas: [{ y: 0.5, color: 'o' }], alt: 'Bicicleta con un piñón más chico: la rueda da tres vueltas por vuelta del pedal; la cinta a la altura 1/2' }, estado: {} },
      revelar: { pieza: 'trig-fn', datos: { x: VX5, y: VY, objeto: { tipo: 'bici', B: 3, ang: 0 }, curvas: [{ puntos: curvaN(3), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
        puntos: conN('sen', 0.5, 3).map(g => ({ x: rad(g), y: 0.5, color: 'h' })), alt: 'La gráfica de sen 3x corta la cinta a 1/2 seis veces en una vuelta del pedal' }, estado: {} },
      coincide: 'Coincide: tres vueltas de la rueda, dos toques en cada una.',
      noCoincide: 'Revisemos: la rueda da tres vueltas, y en cada una la válvula toca la cinta dos veces: seis.',
    },
    mira: {
      haz: ['Resuelve para 2x', 'Despeja x', 'Cuenta los valores de k', 'Agrega una suma adentro'],
      pieza: 'trig-fn',
      datos: { x: VX5, y: VY, curvas: [{ puntos: curvaN(3), color: 'o', hasta: 1 }, { puntos: curvaN(2), color: 'o', desde: 2 }], rectas: [{ y: 0.5, color: 'o' }],
        puntos: conN('sen', 0.5, 3).map(g => ({ x: rad(g), y: 0.5, color: 'h', hasta: 1 })).concat(conN('sen', 0.5, 2).map(g => ({ x: rad(g), y: 0.5, color: 'h', desde: 4 }))),
        marcas: conN('sen', 0.5, 2).map(g => ({ x: rad(g), color: 'h', rotulo: GR(g).replace('°', '°'), desde: 4 })),
        alt: 'Primero sen 3x con seis cortes en la cinta; después sen 2x, con sus cuatro cortes en 15°, 75°, 195° y 255°' },
      voz: 'Primero el ángulo de adentro; después, x.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con el piñón de tres vueltas, la rueda gira 3x: de 0° a 1080° en una vuelta del pedal. Toca la cinta dos veces por vuelta: seis.', ecuacion: ['0° ≤ ', X, ' < 360°  ⟹  0° ≤ 3', X, ' < 1080°'] },
        { estado: { corte: 2 }, texto: 'Para resolver sen 2x = 1/2, se resuelve primero para el ángulo de adentro, 2x, con sus dos familias.', ecuacion: ['2', X, ' = 30° + 360°k  o  2', X, ' = 150° + 360°k'] },
        { estado: { corte: 3 }, texto: 'Después se despeja x en todo, también en el salto: una vuelta de la rueda es media vuelta del pedal.', ecuacion: [X, ' = 15° + 180°k  o  ', X, ' = 75° + 180°k'] },
        { estado: { corte: 4 }, texto: 'En una vuelta del pedal entran k = 0 y k = 1: cuatro soluciones.', ecuacion: [X, ' = 15°, 75°, 195° o 255°'] },
        { estado: { corte: 4 }, texto: 'Si el ángulo de adentro trae una suma, como x + 30°, se resuelve igual y se resta al final.', ecuacion: ['sen(', X, ' + 30°) = 1  ⟹  ', X, ' = 60° + 360°k'] },
      ],
    },
    regla: {
      texto: 'Si la función recibe un ángulo como 2x o x + 30°, primero se resuelve para ese ángulo de adentro, con su solución general. Después se despeja x en toda la fórmula, también en el salto: si 2x salta 360°, x salta 180°. Así, sen 2x tiene el doble de soluciones por vuelta que sen x.',
      ecuacion: ['sen 2', X, ' = 1/2', SEP, '2', X, ' = 30° + 360°k  o  2', X, ' = 150° + 360°k', SEP, X, ' = 15° + 180°k  o  ', X, ' = 75° + 180°k', SEP, X, ' = 15°, 75°, 195° o 255°'],
      condicion: 'el número que multiplica a x divide a todo, también a 360°k. El intervalo se revisa al final, con los valores de x.',
      voz: 'Lo de adentro primero; el salto también se divide.',
      dibujo: { pieza: 'trig-fn', datos: { x: VX5, y: VY, curvas: [{ puntos: curvaN(2), color: 'o' }], rectas: [{ y: 0.5, color: 'o' }],
        puntos: [15, 75, 195, 255].map(g => ({ x: rad(g), y: 0.5, color: 'h' })),
        alt: 'sen 2x corta la cinta a 1/2 en 15°, 75°, 195° y 255°: cuatro soluciones en una vuelta de x' }, estado: {} },
    },
    mundo: MUNDO5,
    resuelve: { pieza: 'trig-fn', generar: sem => resuelveArg(...RES5[((sem % RES5.length) + RES5.length) % RES5.length]) },
    ahoraTu: {
      pieza: 'trig-fn',
      voz: 'Resuelve para el ángulo de adentro y después divide todo.',
      generar(sem) { return sinRepetir([casoFamArg, casoCuantasArg, casoSumaArg][((sem % 3) + 3) % 3], sem, argumento); },
    },
  };

  // ======================= Idea 6: factorizar sin dividir =======================
  // Cambia: el número c de sen x · (cos x − c) = 0. · Permanece: la rueda y la cinta horizontal del eje (sen x = 0). ·
  // Progresa: cuántos giros distintos aporta la cinta vertical (dos, uno repetido o ninguno). · Se reserva: dividir entre
  // sen x (la predicción) y la cuadrática con t (Mira). · Debe verse: cada factor aporta sus giros; los repetidos cuentan
  // una vez; un factor imposible no aporta.
  const D6 = {
    prod: 'Si A · B = 0, entonces A = 0 o B = 0.',
    pit: 'sen²x + cos²x = 1.',
    cuad: 'sen²x es (sen x)².',
    tan: 'tan x = sen x / cos x, y no existe si cos x = 0.',
    t: 'Con t = sen x (o t = cos x), la ecuación queda en t.',
  };
  const solsC = cv => [...new Set([0, 180, ...vuelta('cos', cv)])].sort((p, q) => p - q);
  function rueda6(cv) {
    const sc = vuelta('cos', cv), rep = sc.filter(g => g === 0 || g === 180);
    return BICI({ ventana: { x: [-1.8, 1.8], y: [-1.45, 1.45] },
      rectas: [cintaH(0), ...(Math.abs(cv) <= 1.75 ? [cintaV(cv)] : [])],
      puntos: [sol(0, { lado: 'ne' }), sol(180, { lado: 'no' }), ...sc.filter(g => !rep.includes(g)).map(g => sol(g))],
      alt: `Rueda de radio 1 con la cinta del eje, que corta en 0° y 180°, y una cinta vertical en el avance ${fx(cv)}: ${sc.length ? `aporta ${yLista(sc.map(GR))}` : 'no toca la rueda'}` });
  }
  function lectura6(cv) {
    const s = solsC(cv);
    return [dI('c'), ` = ${fx(cv)}: ${yLista(s.map(GR))}, `, neg(`${s.length} soluciones`)];
  }
  // Ejemplos de la idea 6 (cuentas rehechas aparte, cuentas-ejemplos.js: cada ecuación barrida de 0,25° en 0,25° con
  // Math, cada raíz de t con la fórmula de la cuadrática, y la tangente descartada donde cos x = 0).
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Un factor vale cero', enunciado: '¿Qué soluciones tiene sen x · cos x = 0 en [0°; 360°⟩?',
      datos: [D6.prod, 'sen 0° = sen 180° = 0; cos 90° = cos 270° = 0.'],
      solucion: [{ texto: 'El producto vale cero si sen x = 0 o si cos x = 0. El primero da 0° y 180°; el segundo, 90° y 270°.' }],
      respuesta: [X, ' = ', dH('0°'), ', ', dH('90°'), ', ', dH('180°'), ' o ', dH('270°')] },
    { nivel: 1, titulo: 'Un factor sin solución', enunciado: '¿Qué soluciones tiene (sen x − 1)(cos x + 2) = 0 en [0°; 360°⟩?',
      datos: [D6.prod, 'sen 90° = 1.', 'cos x siempre está entre −1 y 1.'],
      solucion: [{ texto: 'sen x − 1 = 0 da sen x = 1: solo 90°. cos x + 2 = 0 pide cos x = −2, y ningún coseno baja de −1: ese factor no aporta.' }],
      respuesta: [X, ' = ', dH('90°')] },
    { nivel: 1, titulo: 'Sacar factor común', enunciado: '¿Qué soluciones tiene sen x · cos x − sen x = 0 en [0°; 360°⟩?',
      datos: [D6.prod, 'sen 0° = sen 180° = 0; cos 0° = 1.'],
      solucion: [{ texto: 'Se saca sen x como factor común:', ecuacion: ['sen x · (cos x − 1) = 0'] },
        { texto: 'sen x = 0 da 0° y 180°. cos x = 1 da 0°, que ya estaba: se cuenta una vez.' }],
      respuesta: [X, ' = ', dH('0°'), ' o ', X, ' = ', dH('180°')] },
    { nivel: 1, titulo: 'Un cuadrado', enunciado: '¿Qué soluciones tiene sen²x = 1/4 en [0°; 360°⟩?',
      datos: [D6.cuad, 'sen 30° = 1/2.', 'Si t² = 1/4, entonces t = 1/2 o t = −1/2.'],
      solucion: [{ texto: 'sen x = 1/2 da 30° y 150°. sen x = −1/2 da 210° y 330°.' }],
      respuesta: [X, ' = ', dH('30°'), ', ', dH('150°'), ', ', dH('210°'), ' o ', dH('330°')] },
    { nivel: 1, titulo: 'Cambiar de variable', enunciado: 'Con t = cos x, la ecuación 2 cos²x − cos x = 0 queda 2t² − t = 0. ¿Qué valores tiene t?',
      datos: [D6.prod],
      solucion: [{ texto: 'Se saca t como factor común:', ecuacion: ['t · (2t − 1) = 0'] },
        { texto: 'Un factor vale cero: t = 0 o 2t − 1 = 0, es decir, t = 1/2.' }],
      respuesta: ['t = 0 o t = 1/2'] },
    { nivel: 2, titulo: 'Cuadrática en seno', enunciado: '¿Qué soluciones tiene 2 sen²x + sen x − 1 = 0 en [0°; 360°⟩?',
      datos: [D6.t, D6.prod, D1.notables, 'sen 270° = −1.'],
      solucion: [{ texto: 'Con t = sen x se factoriza:', ecuacion: ['2t² + t − 1 = (2t − 1)(t + 1) = 0'] },
        { texto: 't = 1/2 da 30° y 150°; t = −1 da 270°.' }],
      respuesta: [X, ' = ', dH('30°'), ', ', dH('150°'), ' o ', dH('270°')] },
    { nivel: 2, titulo: 'Una raíz se descarta', enunciado: '¿Qué soluciones tiene cos²x + cos x − 2 = 0 en [0°; 360°⟩?',
      datos: [D6.t, D6.prod, 'cos 0° = 1.', 'cos x siempre está entre −1 y 1.'],
      solucion: [{ texto: 'Con t = cos x se factoriza:', ecuacion: ['t² + t − 2 = (t − 1)(t + 2) = 0'] },
        { texto: 't = 1 da 0°. t = −2 se descarta: ningún coseno vale −2.' }],
      respuesta: [X, ' = ', dH('0°')] },
    { nivel: 2, titulo: 'No dividir', enunciado: '¿Qué soluciones tiene 2 sen x · cos x = sen x en [0°; 360°⟩?',
      datos: [D6.prod, 'cos 60° = 1/2.', 'sen 0° = sen 180° = 0.'],
      solucion: [{ texto: 'Se pasa todo a un lado y se saca sen x:', ecuacion: ['sen x · (2 cos x − 1) = 0'] },
        { texto: 'sen x = 0 da 0° y 180°; cos x = 1/2 da 60° y 300°. Si se dividiera entre sen x, se perderían 0° y 180°.' }],
      respuesta: [X, ' = ', dH('0°'), ', ', dH('60°'), ', ', dH('180°'), ' o ', dH('300°')] },
    { nivel: 2, titulo: 'Con la identidad', enunciado: '¿Qué soluciones tiene sen²x + cos x + 1 = 0 en [0°; 360°⟩?',
      datos: [D6.pit, D6.t, D6.prod, 'cos 180° = −1.'],
      solucion: [{ texto: 'Se cambia sen²x por 1 − cos²x, y con t = cos x:', ecuacion: ['1 − t² + t + 1 = 0', SEP, 't² − t − 2 = (t − 2)(t + 1) = 0'] },
        { texto: 't = 2 se descarta. t = −1 da 180°.' }],
      respuesta: [X, ' = ', dH('180°')] },
    { nivel: 2, titulo: 'Tangente y coseno', enunciado: '¿Qué soluciones tiene tan x · cos x = 0 en [0°; 360°⟩?',
      datos: [D6.prod, D6.tan, 'sen 0° = sen 180° = 0.'],
      solucion: [{ texto: 'tan x = 0 da 0° y 180°. cos x = 0 daría 90° y 270°, pero ahí la tangente no existe: se quitan.' }],
      respuesta: [X, ' = ', dH('0°'), ' o ', X, ' = ', dH('180°')] },
    { nivel: 3, titulo: 'Suma con cuadrática', enunciado: '¿Cuánto suman las soluciones de 2 cos²x + 3 cos x + 1 = 0 en [0; 2π⟩?',
      alternativas: ['π', '2π', '3π', '4π'],
      datos: [D6.t, D6.prod, D3.notRc, 'cos π = −1; cos(π − x) = −cos x.'],
      solucion: [{ texto: 'Con t = cos x:', ecuacion: ['2t² + 3t + 1 = (2t + 1)(t + 1) = 0'] },
        { texto: 't = −1/2 da 2π/3 y 4π/3; t = −1 da π. La suma:', ecuacion: ['2π/3 + 4π/3 + π = 3π'] },
        { texto: '2π suma solo las de t = −1/2. π deja solo la de t = −1. 4π cuenta π dos veces, como si t = −1 diera dos giros.' }],
      respuesta: [neg('C'), ': ', dH('3π')] },
    { nivel: 3, titulo: 'Cuántas, con identidad', enunciado: '¿Cuántas soluciones tiene 2 sen²x + 3 cos x − 3 = 0 en [0; 2π⟩?',
      alternativas: ['2', '3', '4'],
      datos: [D6.pit, D6.t, D6.prod, D3.notRc],
      solucion: [{ texto: 'Se cambia sen²x por 1 − cos²x, y con t = cos x:', ecuacion: ['2 − 2t² + 3t − 3 = 0', SEP, '2t² − 3t + 1 = (2t − 1)(t − 1) = 0'] },
        { texto: 't = 1/2 da π/3 y 5π/3; t = 1 da solo 0. Son tres. 4 le da dos giros a t = 1; 2 olvida la raíz t = 1.' }],
      respuesta: [neg('B'), ': ', neg('tres')] },
    { nivel: 3, titulo: 'Donde la tangente no existe', enunciado: '¿Cuántas soluciones tiene tan x · (sen x − 1) = 0 en [0°; 360°⟩?',
      alternativas: ['3', '4', '2'],
      datos: [D6.prod, D6.tan, 'sen 90° = 1.'],
      solucion: [{ texto: 'tan x = 0 da 0° y 180°. sen x = 1 daría 90°, pero ahí cos x = 0 y la tangente no existe: se quita.' },
        { texto: 'Son dos. 3 no revisa la tangente en 90°. 4 supone dos por factor.' }],
      respuesta: [neg('C'), ': ', neg('dos')] },
    { nivel: 3, titulo: 'Un factor que no aporta', enunciado: '¿Cuánto suman las soluciones de (2 sen x − 1)(cos x − 3) = 0 en [0°; 360°⟩?',
      alternativas: ['No tiene', '180°', '30°', '360°'],
      datos: [D6.prod, D1.notables, D1.espejo, 'cos x siempre está entre −1 y 1.'],
      solucion: [{ texto: 'sen x = 1/2 da 30° y 150°. cos x = 3 no da nada: ningún coseno pasa de 1. La suma:', ecuacion: ['30° + 150° = 180°'] },
        { texto: '«No tiene» exige que los dos factores valgan cero a la vez. 30° deja solo el primer giro. 360° usa el espejo del coseno: 30° + 330°.' }],
      respuesta: [neg('B'), ': ', dH('180°')] },
    { nivel: 3, titulo: 'Tangente al cuadrado', enunciado: '¿Cuántas soluciones tiene tan²x − 3 = 0 en [0°; 360°⟩?',
      alternativas: ['1', '2', '4'],
      datos: [D2.notablesT, D2.mediaT, 'Si t² = 3, entonces t = √3 o t = −√3.'],
      solucion: [{ texto: 'tan x = √3 da 60° y 240°. tan x = −√3 da 120° y 300°. Son cuatro.' },
        { texto: '2 olvida la raíz negativa, −√3. 1 se queda con 60°, el de la calculadora.' }],
      respuesta: [neg('C'), ': ', neg('cuatro')] },
  ];

  // «Ahora tú» de la idea 6: un producto (1), una cuadrática en sen x o cos x (2) y la suma con la identidad (3).
  const PROD = [['sen', 'cos', '2 cos x − 1', 0.5], ['cos', 'sen', '2 sen x − 1', 0.5], ['sen', 'cos', '2 cos x + √2', -Math.SQRT2 / 2], ['cos', 'sen', '2 sen x − √3', Math.sqrt(3) / 2],
    ['tan', 'cos', '2 cos x + √3', -Math.sqrt(3) / 2], ['cos', 'sen', 'sen x − 1', 1], ['sen', 'cos', 'cos x − 1', 1], ['tan', 'sen', '2 sen x + 1', -0.5], ['sen', 'cos', '2 cos x + 1', -0.5]];
  const solF = (fn, v) => vuelta(fn, v);
  const CEROS = { sen: 'sen 0° = sen 180° = 0.', cos: 'cos 90° = cos 270° = 0.', tan: 'tan 0° = tan 180° = 0.' };
  function casoProducto(rr) {
    const [f1, f2, segundo, v] = rr.uno(PROD);
    const s1 = solF(f1, 0), s2 = solF(f2, v).filter(g => f1 !== 'tan' || Math.abs(Math.cos(rad(g))) > 1e-9);
    const todas = [...new Set([...s1, ...s2])], comunes = s1.filter(g => s2.includes(g));
    return {
      pregunta: ['¿Cuántas soluciones tiene ', dFn(f1), ' ', X, ` · (${segundo}) = 0 en [0°; 360°⟩?`],
      datos: conExtra([D6.prod, CEROS[f1], f2 === 'cos' ? D2.notablesC : D1.notables, ...(f1 === 'tan' ? [D6.tan] : [])], [f2, v]),
      opciones: opcionesET(String(todas.length), [
        { id: 'divide', texto: String(s2.length), error: 'TR21', siFuera: `Resolver el segundo factor está bien, pero ${f1} x = 0 también hace cero el producto: dividir entre ${f1} x pierde ${yLista(s1.map(GR))}.` },
        { id: 'repite', texto: String(s1.length + s2.length), error: 'ECU-REPITE', siFuera: 'Resolver cada factor está bien, pero un giro que sale de los dos factores se cuenta una sola vez.' },
        { id: 'ambos', texto: String(comunes.length), error: 'PROD', siFuera: 'Basta con que un factor valga cero: no hace falta que valgan cero los dos a la vez.' },
        { id: 'borde', texto: todas.includes(0) ? String(todas.length + 1) : null, error: 'BORD', siFuera: 'Juntar los giros de los dos factores está bien, pero 360° no entra en [0°; 360°⟩: es el mismo punto que 0°.' },
        { id: 'uno', texto: String(new Set([s1[0], ...s2]).size), error: 'ECU-CERO-UNA', siFuera: `Ver los dos factores está bien, pero ${f1} x = 0 da dos giros en la vuelta, ${yLista(s1.map(GR))}, no uno.` },
      ]),
      solucion: { texto: 'Cada factor se iguala a cero, y se juntan los giros sin repetir.', ecuacion: [X, ` = ${yLista(todas.sort((p, q) => p - q).map(GR))}`] },
    };
  }
  // 2t² + bt + c = 0 con t = sen x o cos x: raíces r1 y r2 (una puede salirse de [−1; 1]).
  const CUAD = [['sen', 0.5, -1], ['cos', 1, -0.5], ['sen', -0.5, -1], ['cos', 0.5, -1], ['cos', 0.5, -2], ['cos', -0.5, 2], ['cos', 0.5, 1], ['sen', 1, -2], ['cos', -1, 2]];
  const coefTxt = (r1, r2) => { const b = -2 * (r1 + r2), c = 2 * r1 * r2; return { b, c }; };
  const masT = (n, t) => (n === 0 ? '' : `${n < 0 ? ' − ' : ' + '}${Math.abs(n) === 1 ? '' : Math.abs(n) + ' '}${t}`.replace('  ', ' '));
  function cuadTxt(fn, r1, r2) {
    const { b, c } = coefTxt(r1, r2);
    return `2 ${fn}²x${masT(b, `${fn} x`)}${c === 0 ? '' : c < 0 ? ` − ${-c}` : ` + ${c}`} = 0`;
  }
  function casoCuadratica(rr) {
    const [fn, r1, r2] = rr.uno(CUAD), a1 = solF(fn, r1), a2 = solF(fn, r2), n = new Set([...a1, ...a2]).size;
    const imposible = Math.abs(r1) > 1 ? r1 : Math.abs(r2) > 1 ? r2 : null;
    const dosCada = 2 * [r1, r2].filter(r => Math.abs(r) <= 1).length;
    return {
      pregunta: ['¿Cuántas soluciones tiene ', cuadTxt(fn, r1, r2), ' en [0°; 360°⟩?'],
      datos: conExtra([D6.t, D6.prod, fn === 'sen' ? D1.notables : D2.notablesC, `${fn} x siempre está entre −1 y 1.`], ...[r1, r2].filter(r => Math.abs(r) <= 1).map(r => [fn, r])),
      opciones: opcionesET(String(n), [
        { id: 'rango', texto: imposible !== null ? String(n + 2) : null, error: 'ECU-RANGO', siFuera: `Factorizar está bien, pero t = ${fx(imposible)} se descarta: ningún ${NOMF[fn]} vale eso, así que no aporta giros.` },
        { id: 'dos', texto: dosCada !== n ? String(dosCada) : null, error: 'ECU-SIEMPRE-DOS', siFuera: 'Factorizar está bien, pero un valor 1 o −1 da un solo giro por vuelta, no dos.' },
        { id: 'una-raiz', texto: String(a1.length), error: 'TR22', siFuera: `Las de t = ${exactoDe(r1)} están bien, pero la otra raíz, t = ${exactoDe(r2) || fx(r2)}, también se revisa.` },
        { id: 'raices', texto: String([r1, r2].filter(r => Math.abs(r) <= 1).length), error: 'TR22', siFuera: 'Cada valor de t no es una solución: cada uno da sus giros en la vuelta.' },
      ]),
      solucion: { texto: `Con t = ${fn} x, las raíces son t = ${exactoDe(r1) || fx(r1)} y t = ${exactoDe(r2) || fx(r2)}; se cuentan los giros de cada una que existe, sin repetir.`, ecuacion: [X, ` = ${yLista([...new Set([...a1, ...a2])].sort((p, q) => p - q).map(GR))}`] },
    };
  }
  // 2cos²x + B sen x + C = 0 (o 2sen²x + B cos x + C = 0): con la identidad queda 2t² − Bt − (2 + C) = 0.
  const IDEN = [['sen', 0.5, 1], ['sen', -0.5, 1], ['sen', 0.5, -1], ['sen', -0.5, -1], ['sen', 0.5, 2], ['cos', 0.5, 1], ['cos', -0.5, 1], ['cos', -0.5, -1], ['cos', 0.5, -2], ['cos', -0.5, 2]];
  function casoIdentidad(rr) {
    const [fn, r1, r2] = rr.uno(IDEN), B = 2 * (r1 + r2), C = -2 - 2 * r1 * r2, otra = fn === 'sen' ? 'cos' : 'sen';
    const s = [...new Set([...solF(fn, r1), ...solF(fn, r2)])].sort((p, q) => p - q), S = s.reduce((p, q) => p + q, 0);
    const soloR1 = solF(fn, r1).reduce((p, q) => p + q, 0), sg = [...new Set([...solF(fn, -r1), ...solF(fn, -r2)])].reduce((p, q) => p + q, 0);
    const pat = [...new Set([...solF(otra, r1), ...solF(otra, r2)])].reduce((p, q) => p + q, 0);
    const enun = `2 ${otra}²x${masT(B, `${fn} x`)}${C < 0 ? ` − ${-C}` : ` + ${C}`} = 0`;
    return {
      pregunta: ['¿Cuánto suman las soluciones de ', enun, ' en [0; 2π⟩?'],
      datos: [D6.pit, D6.t, D6.prod, fn === 'sen' ? D3.notR : D3.notRc, fn === 'sen' ? 'sen(π + x) = −sen x.' : 'cos(π − x) = −cos x.'],
      opciones: opcionesET(piG(S), [
        { id: 'una', texto: piG(soloR1), error: 'TR22', siFuera: `Las de t = ${exactoDe(r1)} están bien, pero la otra raíz también aporta${Math.abs(r2) > 1 ? '…, salvo que se salga de [−1; 1]' : ''}.` },
        { id: 'signo', texto: piG(sg), error: 'TR12', siFuera: 'Factorizar está bien, pero los valores de t tienen el signo cambiado: revisa la identidad, sen²x = 1 − cos²x.' },
        { id: 'patron', texto: piG(pat), error: 'ECU-PATRON', siFuera: `Las raíces de t están bien, pero son valores de ${NOMF[fn]}: los giros salen de ${fn} x = t, no de ${otra} x = t.` },
      ]),
      solucion: { texto: `Con ${otra}²x = 1 − ${fn}²x y t = ${fn} x, queda una cuadrática con raíces ${exactoDe(r1) || fx(r1)} y ${exactoDe(r2) || fx(r2)}; se suman los giros de las que existen.`, ecuacion: [s.map(piG).join(' + '), ' = ', dH(piG(S))] },
    };
  }
  // «Así se resuelve» de la idea 6: listar las soluciones de una cuadrática en seno o coseno, de una lista propia.
  const RES6 = [['cos', 1, -0.5], ['sen', -1, 0.5], ['cos', -1, 0.5], ['sen', 1, 0.5], ['cos', 0.5, 2], ['sen', -0.5, 2], ['cos', -0.5, -1], ['sen', 0.5, 2]];
  function resuelveCuad(fn, r1, r2) {
    const a1 = solF(fn, r1), a2 = solF(fn, r2), s = [...new Set([...a1, ...a2])].sort((p, q) => p - q);
    const rt = r => exactoDe(r) || fx(r), fac = r => (r < 0 ? `(t + ${rt(-r)})` : `(t − ${rt(r)})`);
    return {
      enunciado: ['Halla las soluciones de ', cuadTxt(fn, r1, r2), ' en [0°; 360°⟩.'],
      datos: conExtra([D6.t, D6.prod, fn === 'sen' ? D1.notables : D2.notablesC, `${fn} x siempre está entre −1 y 1.`], ...[r1, r2].filter(r => Math.abs(r) <= 1).map(r => [fn, r])),
      dibujo: figR(BICI({ rectas: [r1, r2].filter(r => Math.abs(r) <= 1).map(r => (fn === 'sen' ? cintaH(r) : cintaV(r))), alt: `Rueda de radio 1 con las cintas de los valores de ${fn} x que existen` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden los giros de una vuelta que cumplen la ecuación, sin perder ninguno.'] },
        { tipo: 'datos', texto: [`Es una cuadrática en ${fn} x. Con t = ${fn} x:`], ecuacion: [cuadTxt(fn, r1, r2).replace(new RegExp(`${fn}²x`), 't²').replace(new RegExp(`${fn} x`), 't')] },
        { tipo: 'regla', texto: ['Se factoriza y cada factor se iguala a cero:'], ecuacion: [`2${fac(r1)}${fac(r2)} = 0  ⟹  t = ${rt(r1)} o t = ${rt(r2)}`] },
        { tipo: 'cuentas', texto: [[r1, r2].some(r => Math.abs(r) > 1) ? `Un valor se sale de [−1; 1] y se descarta. Los giros de los otros:` : 'Los giros de cada valor:'], ecuacion: [X, ` = ${yLista(s.map(GR))}`],
          dibujo: figR(BICI({ rectas: [r1, r2].filter(r => Math.abs(r) <= 1).map(r => (fn === 'sen' ? cintaH(r) : cintaV(r))), puntos: s.map(g => sol(g)), alt: `Las cintas cortan la rueda en ${yLista(s.map(GR))}` })) },
        { tipo: 'sentido', texto: [`Son ${s.length}. Cada uno, puesto en la ecuación, la cumple, y ninguno se repite.`] },
      ],
      respuesta: [X, ` = ${yLista(s.map(GR)).replace(/ y /, ' o ')}`],
    };
  }

  // «En el mundo» de la idea 6: la luz de un CD se abre en pocos colores a cada lado.
  const MUNDO6 = {
    hecho: 'Un CD abre la luz en pocos arcoíris',
    parrafos: [
      ['Las pistas de un CD están a 1,6 micrómetros una de otra, y la luz que rebota en ellas sale abierta en colores. Un color de largo de onda λ sale en las direcciones x que cumplen',
        { linea: ['1,6 · ', dO('sen'), ' ', X, ' = m · λ'] },
        'con m entero. Es una ecuación para cada m, y las de m · λ mayor que 1,6 piden un seno mayor que 1.'],
      'Para la luz roja, de 0,65 micrómetros, m = 1 y m = 2 dan dirección; m = 3 pide un seno de unos 1,22, que no existe. Como con los factores, cada m da su ecuación, y la que pide un seno fuera de [−1; 1] se descarta. Así, la luz roja de un CD sale en dos direcciones a cada lado.',
    ],
    pregunta: {
      texto: 'En un DVD las pistas están a 0,74 micrómetros. ¿En cuántas direcciones sale la luz roja, de 0,65 micrómetros, a cada lado?',
      opciones: [
        { id: 'c', texto: 'En una', correcta: true },
        { id: 'copia', texto: 'En dos, como en el CD', error: 'ECU-COPIA', siFuera: 'En el CD caben dos. Con pistas de 0,74, m = 2 pide un seno de unos 1,76, y ningún seno pasa de 1.' },
        { id: 'cero', texto: 'En ninguna', error: 'ECU-RANGO', siFuera: 'Con m = 1, el seno vale 0,65 ÷ 0,74 ≈ 0,88, que sí está entre −1 y 1: esa dirección sí existe.' },
      ],
      porque: 'Con m = 1 el seno vale unos 0,88, y existe; con m = 2 vale unos 1,76, y no existe. Queda una sola dirección a cada lado.',
    },
    fuente: 'ECMA-130 (CD, pistas a 1,6 µm) y ECMA-267 (DVD, 0,74 µm); ecuación de la red de difracción.',
  };

  const factorizar = {
    id: 'factorizar',
    titulo: 'Factorizar sin dividir',
    pregunta: '¿Cómo se resuelve una ecuación con productos o cuadrados sin perder soluciones?',
    temas: ['Ecuaciones no elementales'],
    pieza: 'trig-pos',
    aprendizaje: 'Un producto vale 0 si un factor vale 0; no se divide entre sen x; en una cuadrática se descartan valores fuera de [−1; 1].',
    actividad: 'Mover una cinta vertical y contar los giros que aporta cada factor.',
    lee: {
      tarjetas: [
        { titulo: 'Un producto que vale cero', texto: 'Si dos números se multiplican y dan cero, uno de los dos tiene que ser cero: 3 · 0 = 0, y no hay otra forma. Cada parte que se multiplica es un factor.' },
        { titulo: 'Dos cintas', texto: ['En sen x · (cos x − c) = 0 hay dos factores. El primero vale cero cuando la válvula está a la altura del eje: la cinta horizontal. El segundo, cuando su avance es ', dI('c'), ': la cinta vertical.'],
          pieza: 'trig-pos', dibujo: { datos: BICI({ objeto: { tipo: 'bici', r: 1, valvula: 0 }, rectas: [cintaH(0), cintaV(0.5)], puntos: [P_(0, { color: 'h', rotulo: 'P: 0°', lado: 'ne' })], alt: 'Rueda de radio 1 con su válvula P en 0°, sobre la cinta horizontal del eje, y una cinta vertical en el avance 0,5' }), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve c y cuenta las soluciones distintas de la vuelta. Si un mismo giro sale de las dos cintas, se cuenta una sola vez.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'Ecuación: sen x · (cos x − c) = 0. Cada cinta marca los giros de un factor. Mueve c y cuenta las soluciones de la vuelta.',
      mision: {
        texto: 'Sin salir de −1 a 1, deja la ecuación con solo dos soluciones.',
        logrado: val => Math.abs(Math.abs(val.c) - 1) < 1e-9,
        bien: 'Listo: con c en un borde, el segundo factor repite un giro.',
      },
      voz: '¿Qué pasa cuando la cinta vertical llega al borde de la rueda?',
      leyenda: [
        { s: X, t: 'giro donde una cinta corta la rueda' },
        { s: dO('cinta'), t: 'sen x = 0: la altura del eje' },
        { s: dI('c'), t: 'el avance de la cinta vertical' },
        { s: 'radio 1', t: 'la rueda mide 1 de radio' },
      ],
      controles: [{ id: 'c', etiqueta: 'c', color: 'c-i', min: -1.5, max: 1.5, paso: 0.25, inicio: 0.5, decimales: 2 }],
      dibujo: val => ({ datos: rueda6(val.c), estado: {} }),
      lectura: val => lectura6(val.c),
      minimo: 3,
    },
    predice: {
      pregunta: 'Para resolver 2 sen²x = sen x, alguien divide entre sen x, llega a sen x = 1/2 y halla 30° y 150°. ¿Cuántas soluciones tiene la ecuación en [0°; 360°⟩?',
      datos: ['sen 30° = 1/2.', 'sen 0° = 0 y sen 180° = 0.', 'sen²x es (sen x)².'],
      voz: '¿Qué pasa con los giros donde sen x vale cero?',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'divide', texto: '2', error: 'TR21', siFuera: '30° y 150° sí cumplen. Pero en 0° y 180° los dos lados valen 0, y también cumplen: dividir entre sen x los borró.' },
        { id: 'cero', texto: '3', error: 'ECU-CERO-UNA', siFuera: 'Ver que sen x = 0 aporta está bien, pero da dos giros en la vuelta, 0° y 180°, no uno.' },
        { id: 'borde', texto: '5', error: 'BORD', siFuera: 'Sumar los giros de sen x = 0 está bien, pero 360° no entra en [0°; 360°⟩: es el mismo punto que 0°.' },
      ],
      dibujo: { datos: BICI({ rectas: [cintaH(0.5), cintaH(0)], puntos: [sol(30), sol(150)], alt: 'Rueda con la cinta a 1/2, que corta en 30° y 150°, y la cinta del eje' }), estado: {} },
      revelar: { datos: BICI({ rectas: [cintaH(0.5), cintaH(0)], puntos: [sol(30), sol(150), sol(0, { lado: 'ne' }), sol(180, { lado: 'no' })], alt: 'Las dos cintas: 30° y 150°, y también 0° y 180° en el eje' }), estado: {} },
      coincide: 'Coincide: 30° y 150°, y también 0° y 180°.',
      noCoincide: 'Revisemos: además de 30° y 150°, cumplen 0° y 180°, donde sen x vale cero.',
    },
    mira: {
      haz: ['Iguala cada factor a cero', 'Mira qué borra dividir', 'Factoriza una cuadrática', 'Descarta la que se sale'],
      pieza: 'trig-pos',
      datos: BICI({
        rectas: [cintaH(0, { hasta: 3 }), cintaH(0.5, { hasta: 4 }), cintaH(1, { desde: 4 })],
        puntos: [sol(0, { lado: 'ne', desde: 2, hasta: 3 }), sol(180, { lado: 'no', desde: 2, hasta: 3 }), sol(30, { hasta: 4 }), sol(150, { hasta: 4 }), sol(90, { desde: 4, lado: 'ne' })],
        rotulos: [{ x: 0, y: -1.3, texto: 't = −2: ninguna cinta', desde: 5 }],
        alt: 'Cintas de los factores: en el eje (0° y 180°) y a 1/2 (30° y 150°); después la cinta a 1 (90°); una raíz −2 no tiene cinta',
      }),
      voz: 'Cada factor, su cinta; nunca se divide.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Se pasa todo a un lado y se saca sen x como factor común.', ecuacion: ['2 sen²x − sen x = 0', SEP, 'sen x · (2 sen x − 1) = 0'] },
        { estado: { corte: 2 }, texto: 'Cada factor se iguala a cero: sen x = 0 da 0° y 180°; sen x = 1/2 da 30° y 150°. Son cuatro.', ecuacion: [X, ' = 0°, 30°, 150° o 180°'] },
        { estado: { corte: 3 }, texto: 'Dividir entre sen x borra 0° y 180°: justo los giros donde sen x vale cero, y entre cero no se divide.' },
        { estado: { corte: 4 }, texto: 'Una cuadrática en sen x se factoriza igual. Con t = sen x, cada raíz es una cinta: t = 1/2 da 30° y 150°; t = 1, solo 90°.', ecuacion: ['2t² − 3t + 1 = (2t − 1)(t − 1) = 0'] },
        { estado: { corte: 5 }, texto: 'Si una raíz se sale de [−1; 1], se descarta: no hay cinta a esa altura.', ecuacion: ['t² + t − 2 = (t − 1)(t + 2) = 0  ⟹  t = 1 o t = −2'] },
      ],
    },
    regla: {
      texto: 'Pasa todo a un lado y factoriza: un producto vale cero si un factor vale cero. Cada factor da una ecuación elemental, y sus soluciones se juntan sin repetir. No dividas entre sen x ni cos x: se pierden los giros donde valen cero. En una cuadrática, halla t = sen x y descarta los t fuera de [−1; 1].',
      ecuacion: ['A · B = 0  ⟹  A = 0  o  B = 0', SEP, 'sen ', X, ' · (2 sen ', X, ' − 1) = 0:  ', X, ' = 0°, 30°, 150° o 180°'],
      condicion: 'cada factor existe en esos giros. Si hay una tangente o una fracción, se quitan los x que dejan un denominador en cero.',
      voz: 'Factor por factor, y ninguno se pierde.',
      dibujo: { pieza: 'trig-pos', datos: BICI({ rectas: [cintaH(0), cintaH(0.5)], puntos: [sol(0, { lado: 'ne' }), sol(180, { lado: 'no' }), sol(30), sol(150)],
        alt: 'La cinta del eje corta en 0° y 180°, y la cinta a 1/2 en 30° y 150°: las cuatro soluciones de sen x · (2 sen x − 1) = 0' }), estado: {} },
    },
    mundo: MUNDO6,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveCuad(...RES6[((sem % RES6.length) + RES6.length) % RES6.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Factoriza, iguala cada factor a cero y no dividas.',
      generar(sem) { return sinRepetir([casoProducto, casoCuadratica, casoIdentidad][((sem % 3) + 3) % 3], sem, factorizar); },
    },
  };

  // ---------- Glosario (de 2 a 4 términos por idea, con simple y tres ejemplos) ----------
  const LETRAS = { x: 'el ángulo que se busca: el giro de la válvula, del pedal o de la canastilla', 'α': 'el valor principal: el ángulo que devuelve arcsen, arccos o arctan',
    u: 'el valor que debe tomar la razón', k: 'un número entero que cuenta vueltas', a: 'el extremo izquierdo de un intervalo', b: 'el extremo derecho de un intervalo',
    c: 'el número del segundo factor, el avance de la cinta vertical', t: 'el valor de sen x o de cos x al cambiar de variable', P: 'la válvula de la rueda', m: 'un número entero', A: 'un factor', B: 'otro factor' };
  const GLOSARIO = [
    { termino: 'ecuación trigonométrica', formas: ['ecuación trigonométrica', 'ecuaciones trigonométricas'],
      def: 'Igualdad cuya incógnita es un ángulo que está dentro de un seno, un coseno o una tangente.',
      simple: 'Una pregunta por los giros que cumplen una condición.',
      ejemplos: ['sen x = 1/2 pide los giros con altura 1/2.', 'cos x = 0 pide los giros con avance 0.', 'sen x = 2 es una ecuación sin solución.'],
      ver: ['solución'] },
    { termino: 'solución', formas: ['solución', 'soluciones'],
      def: 'Valor de la incógnita que hace verdadera la igualdad.',
      simple: 'Un giro que cumple lo que pide la ecuación.',
      ejemplos: ['45° es solución de sen x = √2/2.', '0° no es solución de sen x = 1.', 'Una ecuación puede tener varias soluciones o ninguna.'],
      ver: ['ecuación trigonométrica'] },
    { termino: 'valor principal', simbolo: 'α', formas: ['valor principal', 'valores principales'],
      def: 'El ángulo que devuelve la inversa (arcsen, arccos o arctan): el de su rama.',
      simple: 'El giro que te da la calculadora.',
      ejemplos: ['Para sen x = −1/2, α = −30°.', 'Para cos x = 0, α = 90°.', 'Para tan x = 1, α = 45°.'],
      ver: ['solución'] },
    { termino: 'sistema de ecuaciones', formas: ['sistema de ecuaciones', 'sistemas de ecuaciones', 'a la vez'],
      def: 'Varias igualdades que deben cumplirse al mismo tiempo: sirven solo los valores comunes a todas.',
      simple: 'Varias condiciones que se piden juntas.',
      ejemplos: ['sen x = √3/2 y cos x = 1/2: solo 60°.', 'sen x = 0 y cos x = −1: solo 180°.', 'sen x = 1 y cos x = 1: ningún giro.'],
      ver: ['intersección'] },
    { termino: 'intersección', formas: ['intersección', 'en las dos listas', 'comunes'],
      def: 'Lo que dos conjuntos tienen en común: los elementos que están en los dos a la vez.',
      simple: 'Lo que se repite en dos listas.',
      ejemplos: ['{60°, 120°} y {60°, 300°} comparten 60°.', '{0°, 180°} y {90°, 270°} no comparten nada.', '{30°} y {30°, 150°} comparten 30°.'],
      ver: ['sistema de ecuaciones'] },
    { termino: 'solución general', formas: ['solución general', 'soluciones generales'],
      def: 'Fórmula con un entero k que reúne todas las soluciones, de todas las vueltas.',
      simple: 'Una receta que da todas las respuestas a la vez.',
      ejemplos: ['tan x = 1: x = 180°k + 45°.', 'cos x = 1: x = 360°k.', 'sen x = 0: x = kπ.'],
      ver: ['familia de soluciones', 'solución particular'] },
    { termino: 'familia de soluciones', formas: ['familia de soluciones', 'familias de soluciones', 'familia', 'familias'],
      def: 'Ángulos que salen de uno solo al sumarle o restarle una misma cantidad, como 360°k.',
      simple: 'Un ángulo y todos sus repetidos, vuelta tras vuelta.',
      ejemplos: ['10° + 360°k da 10°, 370°, −350°…', '45° + 180°k da 45°, 225°, −135°…', 'Un seno tiene dos familias; una tangente, una.'],
      ver: ['solución general'] },
    { termino: 'forma compacta', formas: ['forma compacta'],
      def: 'Las dos familias del seno escritas en una sola fórmula: x = 180°k + (−1)ᵏα.',
      simple: 'Las dos familias del seno en una sola fórmula.',
      ejemplos: ['(−1)ᵏ vale 1 si k es par y −1 si k es impar.', 'sen x = √2/2: k = 0 da 45°; k = 1, 180° − 45° = 135°.', 'En radianes: x = kπ + (−1)ᵏα.'],
      ver: ['familia de soluciones', 'solución general'] },
    { termino: 'solución particular', formas: ['solución particular', 'soluciones particulares'],
      def: 'Cada ángulo que sale de la solución general al darle un valor a k.',
      simple: 'Una de las respuestas, ya escrita con su número.',
      ejemplos: ['Con k = 1, 360°k + 60° da 420°.', 'Con k = 0, 180°k + 45° da 45°.', 'Con k = −1, kπ da −π.'],
      ver: ['solución general'] },
    { termino: 'intervalo', formas: ['intervalo', 'intervalos'],
      def: 'Tramo de valores entre dos extremos; [ ] incluye el extremo y ⟨ ⟩ lo deja fuera.',
      simple: 'El tramo de giros donde se buscan las soluciones.',
      ejemplos: ['[0°; 360°⟩ es una vuelta, sin repetir 360°.', '[0; π] incluye 0 y π.', '⟨−π; π⟩ no incluye −π ni π.'],
      ver: ['extremo'] },
    { termino: 'extremo', formas: ['extremo', 'extremos'],
      def: 'Cada uno de los dos bordes de un intervalo.',
      simple: 'Donde empieza o termina el tramo.',
      ejemplos: ['En [0°; 720°] los extremos son 0° y 720°.', 'Con corchete, el extremo entra.', 'Con ⟨ o ⟩, el extremo queda fuera.'],
      ver: ['intervalo'] },
    { termino: 'ángulo de adentro', formas: ['ángulo de adentro', 'ángulos de adentro'],
      def: 'El ángulo que recibe la función: en sen 2x es 2x; en cos(x + 30°), x + 30°.',
      simple: 'Lo que está escrito dentro del seno o del coseno.',
      ejemplos: ['En sen 3x, el de adentro es 3x.', 'En tan(x/2), es x/2.', 'En sen x, es el mismo x.'],
      ver: ['salto'] },
    { termino: 'salto', formas: ['salto', 'saltos'],
      def: 'Lo que se suma de una solución a la siguiente de su familia: 360°k, 180°k o una parte de ellos.',
      simple: 'Cuánto hay que girar para repetir una respuesta.',
      ejemplos: ['En 360°k + 60°, el salto es 360°.', 'En 180°k + 45°, es 180°.', 'En 90°k + 15°, es 90°.'],
      ver: ['ángulo de adentro', 'familia de soluciones'] },
    { termino: 'factor', formas: ['factor', 'factores'],
      def: 'Cada una de las partes que se multiplican en un producto.',
      simple: 'Cada parte de una multiplicación.',
      ejemplos: ['En 3 · 5, los factores son 3 y 5.', 'En sen x · cos x hay dos factores.', 'En (t − 1)(t + 2), son t − 1 y t + 2.'],
      ver: ['factorizar'] },
    { termino: 'factorizar', formas: ['factorizar', 'factoriza', 'se factoriza', 'factorizando'],
      def: 'Escribir una expresión como un producto, para igualar a cero cada factor por separado.',
      simple: 'Partir una expresión en piezas que se multiplican.',
      ejemplos: ['sen x · cos x − sen x = sen x · (cos x − 1).', 't² − t = t · (t − 1).', '2t² − 3t + 1 = (2t − 1)(t − 1).'],
      ver: ['factor'] },
    { termino: 'cambio de variable', formas: ['cambio de variable', 'cambiar de variable'],
      def: 'Llamar t a una expresión, como sen x, para resolver una ecuación más simple en t.',
      simple: 'Ponerle un nombre corto a algo largo.',
      ejemplos: ['Con t = sen x, 2 sen²x − sen x queda 2t² − t.', 'Con t = cos x, cos²x = 1 queda t² = 1.', 'Al final, t se vuelve a cambiar por sen x.'],
      ver: ['factorizar'] },
  ];

  // ---------- Laboratorio (sin preguntas; con los colores de la unidad) ----------
  // La primera mesa es la 3D («plano-espiral»). Las tres mesas de antes conservan su id y la mayoría de sus retos (k pasa a llamarse u; θ pasa a x).
  // Mesa 1: seno, coseno o tangente con u de −2 a 2 en la rueda: cinta horizontal, vertical o la mancha de la lámpara.
  const VLAB = { x: [-2.3, 2.3], y: [-2.2, 2.2] };
  function mesaTres(fn, v) {
    const s = vuelta(fn, v), d = BICI({ ventana: VLAB, rectas: [], segmentos: [], rotulos: [], puntos: s.map(g => sol(g)) });
    if (fn === 'sen') d.rectas.push(cintaH(v));
    else if (fn === 'cos') d.rectas.push(cintaV(v));
    else { d.rectas.push({ x: 1, color: 'o' }); d.puntos.push({ x: 1, y: v, color: 'o', rotulo: 'T', lado: 'e' }); d.segmentos.push({ de: [-1.2 * Math.cos(rad(s[0])), -1.2 * Math.sin(rad(s[0]))], a: [1, v], grosor: 'contorno', discontinua: true }); }
    if (!s.length) d.rotulos.push({ x: 0, y: -1.6, texto: 'no corta: sin solución' });
    d.alt = `${NOMF[fn]} x = ${fx(v, 1)}: ${s.length ? yLista(s.map(GR)) : 'ninguna solución'} en una vuelta`;
    return d;
  }
  // Mesa 2: el tramo [0°; b] sobre la gráfica de sen o cos, con u libre: los cortes se cuentan solos.
  function mesaFranja(fn, v, b) {
    const todos = enTramo(fn, v, 0, 720);
    return { x: VX4, y: VY, franjas: [{ de: 0, a: rad(b), eje: 'x', color: 'h' }], curvas: [{ puntos: fn === 'sen' ? curvaSen(0, 4 * PI) : curvaCos(0, 4 * PI), color: DIR[fn] }],
      rectas: [{ y: v, color: DIR[fn] }], puntos: todos.map(g => ({ x: rad(g), y: v, color: 'h', abierto: g > b + 1e-9 })),
      alt: `La gráfica de ${NOMF[fn]} x en dos vueltas, la recta a ${fx(v)} y el tramo [0°; ${GR(b)}]: ${enTramo(fn, v, 0, b).length} cortes dentro` };
  }
  const cuentaFranja = (fn, v, b) => enTramo(fn, v, 0, b).length;
  const INV_LAB = [
    [
      { texto: 'Con seno, busca un u que dé una sola solución en la vuelta.',
        logrado: v => v.fn === 'sen' && vuelta('sen', v.u).length === 1,
        bien: 'Con u = ±1 la cinta solo toca la rueda: los giros se juntan.' },
      { texto: 'Con seno, consigue que 210° sea una de las soluciones.',
        logrado: v => v.fn === 'sen' && vuelta('sen', v.u).some(g => Math.abs(g - 210) < 1e-6),
        bien: 'La calculadora diría −30°; en la vuelta son 210° y 330°.' },
      { texto: 'Con coseno, logra dos soluciones que sumen 360°.',
        logrado: v => { const s = vuelta(v.fn, v.u); return v.fn === 'cos' && s.length === 2 && Math.abs(s[0] + s[1] - 360) < 1e-6; },
        bien: 'El coseno repite su valor en α y en 360° − α. ¿Pasa con todo u?' },
      { texto: 'Con tangente, lleva u a un extremo y cuenta las soluciones.',
        logrado: v => v.fn === 'tan' && Math.abs(Math.abs(v.u) - 2) < 1e-9,
        bien: 'La tangente no tiene tope: siempre dos por vuelta, a media vuelta una de otra.' },
    ],
    [
      { texto: 'Consigue cinco soluciones dentro del tramo.',
        logrado: v => cuentaFranja(v.fn, v.u, v.b) === 5,
        bien: 'Cinco: el final b cayó sobre un corte, o la recta pasa por una cresta.' },
      { texto: 'Con seno, pon el final b justo sobre un corte.',
        logrado: v => v.fn === 'sen' && enTramo('sen', v.u, 0, 720).some(g => g > 0 && Math.abs(g - v.b) < 1e-9),
        bien: 'Con corchete, ese corte entra. ¿Y si el intervalo fuera abierto en b?' },
      { texto: 'Con u distinto de 0, 1 y −1, logra un número impar de soluciones.',
        logrado: v => Math.abs(v.u) > 1e-9 && Math.abs(Math.abs(v.u) - 1) > 1e-9 && cuentaFranja(v.fn, v.u, v.b) % 2 === 1,
        bien: 'El final b partió una pareja de cortes: solo cuenta lo que queda dentro.' },
      { texto: 'Guarda dos casos con el mismo b y distinta cantidad de soluciones.',
        logrado: (v, guardados) => guardados.some(p => guardados.some(q => p.b === q.b && cuentaFranja(p.fn, p.u, p.b) !== cuentaFranja(q.fn, q.u, q.b))),
        bien: 'El mismo intervalo, otra recta: cuántas caben depende de la función y de u.' },
    ],
    [
      { texto: 'Consigue la mayor cantidad posible de soluciones distintas.',
        logrado: v => solsC(v.c).length === 4,
        bien: 'Cada factor aportó dos giros y ninguno se repitió.' },
      { texto: 'Haz que el segundo factor no aporte nada.',
        logrado: v => Math.abs(v.c) > 1 + 1e-9,
        bien: 'Con c fuera de [−1; 1], la cinta vertical no toca la rueda.' },
      { texto: 'Consigue que 120° sea solución del segundo factor.',
        logrado: v => vuelta('cos', v.c).some(g => Math.abs(g - 120) < 1e-6),
        bien: 'cos 120° = −1/2: el segundo factor aporta 120° y 240°.' },
      { texto: 'Guarda dos casos con distinta c y las mismas soluciones.',
        logrado: (v, guardados) => guardados.some(p => guardados.some(q => Math.abs(p.c - q.c) > 1e-9 && solsC(p.c).join() === solsC(q.c).join())),
        bien: 'Dos ecuaciones distintas, la misma lista: el segundo factor no sumó nada nuevo.' },
    ],
  ];
  // Mesa 3D (Mesa 8, 22 dic; pieza trig-solucion-3d con nucleo/soluciones3d.js): un plano corta una espiral de radio 1 y
  // cada corte es una solución. Los valores de u no repiten los de ninguna Predice (sin ±1/2, 0 ni √3/3).
  const S3 = () => (typeof require === 'function' && typeof module === 'object' ? require('../../../nucleo/soluciones3d.js') : self.Soluciones3D);
  const s3 = v => S3().escena(v);
  const deCaso = (v, caso) => v.caso === caso;
  const mesaEspiral = {
    id: 'plano-espiral', titulo: 'El plano que corta la espiral', pieza: 'trig-solucion-3d',
    consigna: 'Cada corte del plano con la espiral es una solución. Mírala por el eje y de costado.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'resorte', texto: 'Resorte' }, { valor: 'tobogan', texto: 'Tobogán' }, { valor: 'escalera', texto: 'Escalera' }, { valor: 'carrete', texto: 'Carrete' }], inicio: 'resorte' },
      { id: 'u', etiqueta: 'u', opciones: ['−1', '−√2/2', '√2/2', '1', '√3'].map(valor => ({ valor, texto: valor })), inicio: '√2/2' },
      { id: 'b', etiqueta: 'b', color: 'c-h', min: 90, max: 720, paso: 90, inicio: 360, unidad: '°', decimales: 0 },
      { id: 'mira', etiqueta: 'Mirar', opciones: [{ valor: 'libre', texto: 'En 3D' }, { valor: 'eje', texto: 'Por el eje' }, { valor: 'lado', texto: 'De costado' }], inicio: 'libre' },
      { id: 't', etiqueta: 'Recorrido', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.1, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: s3(v).datos, estado: {} }),
    lectura: v => { const { datos: d, n } = s3(v); return [`${d.fn} ${d.m === 1 ? '' : d.m}`, X, ' = ', dU(d.fn, v.u), ` en [0°;\u00a0${GR(v.b)}]: ${n === 0 ? 'ninguna solución' : n === 1 ? '1 solución' : `${n} soluciones`}`]; },
    invitaciones: [
      { texto: 'Con el resorte, consigue tres soluciones.',
        logrado: v => deCaso(v, 'resorte') && s3(v).n === 3,
        bien: 'El intervalo terminó entre dos cortes: el gris que sigue ya no cuenta.',
        pista: 'Deja u = √2/2 y mueve b hasta que el tramo carmín termine entre dos cortes.' },
      { texto: 'Busca una pared que el tobogán no pueda tocar.',
        logrado: v => deCaso(v, 'tobogan') && Math.abs(S3().VALOR[v.u]) > 1 + 1e-9,   // no basta n = 0: con b corto, una pared que sí toca también da cero
        bien: 'La pared está a √3 del poste, más lejos que el radio, que mide 1.',
        pista: 'Compara u con el radio de la espiral, que mide 1.' },
      { texto: 'Haz que la pared solo roce el tobogán, sin partirlo en dos.',
        logrado: v => deCaso(v, 'tobogan') && Math.abs(Math.abs(S3().VALOR[v.u]) - 1) < 1e-9,
        bien: 'La pared está justo a un radio del poste. Míralo por el eje.',
        pista: 'La pared debe quedar a la misma distancia del poste que la espiral.' },
      { texto: 'Mira la escalera por el eje y consigue dos soluciones en la misma dirección.',
        logrado: v => { const xs = s3(v).dentro; return deCaso(v, 'escalera') && v.mira === 'eje' && xs.some(a => xs.some(c => Math.abs(c - a - 360) < 1e-6)); },
        bien: 'Ahora mírala de costado: están a distinta altura, con una vuelta entera entre ellas.',
        pista: 'Alarga el intervalo hasta pasar de una vuelta.' },
      { texto: 'Guarda el resorte y el carrete con iguales u y b, y compara sus cortes.',
        logrado: (v, gs) => gs.some(p => deCaso(p, 'resorte') && s3(p).n > 0 && gs.some(q => deCaso(q, 'carrete') && q.u === p.u && q.b === p.b)),
        bien: 'La ecuación del carrete pregunta por x, pero el hilo gira 2x.',
        pista: 'Guarda el resorte, cambia solo el objeto y vuelve a guardar.' },
    ],
  };
  const LAB = [
    mesaEspiral,
    {
      id: 'tres-funciones', titulo: 'Seno, coseno y tangente', pieza: 'trig-pos',
      consigna: 'Elige la función y mueve u entre −2 y 2. Cuenta los giros de la vuelta: la tangente se comporta distinto.',
      controles: [
        { id: 'fn', etiqueta: 'Función', opciones: [{ valor: 'sen', texto: 'sen' }, { valor: 'cos', texto: 'cos' }, { valor: 'tan', texto: 'tan' }], inicio: 'sen' },
        { id: 'u', etiqueta: 'u', min: -2, max: 2, paso: 0.1, inicio: 1.2, decimales: 1 },
      ],
      dibujo: val => ({ datos: mesaTres(val.fn, val.u), estado: {} }),
      lectura: val => { const s = vuelta(val.fn, val.u); return [`${val.fn} x = ${fx(val.u, 1)}: `, s.length ? [X, ` = ${s.map(GR).join(' o ')}`] : 'sin solución'].flat(); },
      invitaciones: INV_LAB[0],
    },
    {
      id: 'franja-libre', titulo: 'El tramo y la recta', pieza: 'trig-fn',
      consigna: 'Elige seno o coseno, sube o baja la recta y corre el final b. Prueba u = 1, u = 0 y b justo sobre un corte.',
      controles: [
        { id: 'fn', etiqueta: 'Función', opciones: [{ valor: 'sen', texto: 'sen' }, { valor: 'cos', texto: 'cos' }], inicio: 'cos' },
        { id: 'u', etiqueta: 'u', min: -1, max: 1, paso: 0.25, inicio: 0.5, decimales: 2 },
        { id: 'b', etiqueta: 'b', color: 'c-h', min: 30, max: 720, paso: 30, inicio: 300, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: mesaFranja(val.fn, val.u, val.b), estado: {} }),
      lectura: val => { const m = cuentaFranja(val.fn, val.u, val.b); return [`${val.fn} x = ${fx(val.u)} en [0°; ${GR(val.b)}]: ${m} ${m === 1 ? 'solución' : 'soluciones'}`]; },
      invitaciones: INV_LAB[1],
    },
    {
      id: 'factor-fuera', titulo: 'Un factor que no aporta', pieza: 'trig-pos',
      consigna: 'Ecuación: sen x · (cos x − c) = 0. Lleva c más allá de 1, y también justo a 1 o a −1.',
      controles: [{ id: 'c', etiqueta: 'c', color: 'c-i', min: -1.5, max: 1.5, paso: 0.1, inicio: 1, decimales: 1 }],
      dibujo: val => ({ datos: rueda6(val.c), estado: {} }),
      lectura: val => lectura6(val.c),
      invitaciones: INV_LAB[2],
    },
  ];

  return {
    unidad: 'trigonometria.ecuaciones-trigonometricas',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/nucleo/kit/piezas/trig-ct.js', '/nucleo/kit/piezas/trig-fn.js', '/nucleo/soluciones3d.js', '/nucleo/kit/piezas/trig-solucion-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/app/sala/holo-ronda.js', '/contenido/escenas/trigonometria/ecuaciones-trigonometricas.js'],
    glosario: GLOSARIO,
    laboratorio: LAB,
    historia: {
      texto: 'En 1593, Adriaan van Roomen desafió a los matemáticos con una ecuación de grado cuarenta y cinco. François Viète vio que escondía una relación entre un ángulo y su múltiplo, y en 1595 publicó sus soluciones. Mirar la ecuación como un problema de ángulos le mostró soluciones que el álgebra sola ocultaba.',
      pregunta: '¿Cuántas soluciones puede ocultar una sola ecuación?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «François Viète», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Viete/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov).
    laboratorioIdeas: { 'plano-espiral': ['solucion-general', 'argumento'], 'tres-funciones': ['coseno-tangente'], 'franja-libre': ['extremos'], 'factor-fuera': ['factorizar'] },
    ideas: [senoDosGiros, cosenoTangente, solucionGeneral, extremos, argumento, factorizar],
  };
});
