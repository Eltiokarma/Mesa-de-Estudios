/*
 * Teoría de «Funciones trigonométricas inversas» (trigonometria.funciones-trigonometricas-inversas), para 5.º de
 * secundaria y preuniversitario. Fuente del contenido: la propuesta docs/etapa12/propuesta-trigonometria.md (Etapa 12,
 * 3 dic; Gerson delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y
 * rigurosa: una inversa elige un solo giro, el de su rama; fuera de la rama, función e inversa no se deshacen.
 *
 * Seis ideas: `rama-arcoseno` (elegir un tramo de media vuelta donde ninguna altura se repita: arcsen),
 * `tres-ramas` (arccos: la mitad de arriba; arccos(−u) = π − arccos u; arcsen u + arccos u = π/2), `arcotangente`
 * (cualquier número entra; el rango no llega a ±π/2), `otras-tres` (arcsec, arccsc y arccot con el recíproco; las
 * parejas suman π/2), `grafica-reflejo` (dominio, rango y gráfica de una inversa transformada) y `componer`
 * (sen(arcsen u) = u siempre; arcsen(sen θ) = θ solo en la rama; composiciones cruzadas con un triángulo).
 * Objeto de cada primera pantalla (piezas de la rama, sin cambios; dibujos de prueba): una rueda de la fortuna
 * (trig-pos), la misma rueda, una lámpara frente a una pared (trig-ct), la lámpara en la esquina de un cuarto, la rueda
 * con su rama y la rueda con una «máquina» que va del giro al seno y vuelve.
 *
 * Convención de ramas (la de las academias del Perú, la de plantillas/funciones-trig-inversas/motor.js): arcsen
 * [−π/2; π/2], arccos [0; π], arctan ⟨−π/2; π/2⟩, arccot ⟨0; π⟩, arcsec u = arccos(1/u) en [0; π] sin π/2, arccsc u =
 * arcsen(1/u) en [−π/2; π/2] sin 0. Se declara al alumno en la regla de la idea 4.
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, decidida en Circunferencia trigonométrica):
 *   - carmín (h): θ, el ángulo (el giro), su arco y el valor de una inversa;
 *   - naranja (o): el valor de sen, tan y csc (la altura, la mancha) y u cuando entra en arcsen, arctan o arccsc;
 *   - turquesa (i): el valor de cos, cot y sec (el avance, el largo del haz) y u cuando entra en arccos, arccot o arcsec;
 *   - violeta (f): la rama (el rango de la inversa) y el rango cuando es lo que se pide (la franja);
 *   - tinta: a, b, c, d, x, ejes, objetos y la regla de alturas.
 *   Verde: no se usa. Lo comprueba funciones-trigonometricas-inversas.test.js.
 * Letras (propuesta §5, campo `letras`): θ el ángulo; u el número que entra en una inversa; x la variable de una función
 * como y = arcsen(2x − 1) (idea 5, como en el examen); y su valor; a, b, c, d los números de y = a · arcsen(bx + c) + d;
 * P la canastilla.
 * Lo que no entra: la solución general (todos los θ con sen θ = u) es de «Ecuaciones trigonométricas»; arcos
 * compuestos y dobles son de Identidades.
 * Errores: IN1 a IN29 (hipótesis; anexo de docs/investigacion/trigonometria-ideas-erroneas.md), IN5 parcial (BT15, Mesa
 * y TMCC 2014); hipótesis nuevas INV-AGUDO, INV-RANGO, INV-ANGULO-POR-X, INV-ABIERTO e INV-SIGNO-RAIZ (propuesta,
 * decisión 8).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: una inversa devuelve un solo ángulo, el de su rama; fuera de la rama, función e inversa no se cancelan.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: evalúa las seis inversas, da el dominio y el rango de una inversa transformada, usa las
 *     propiedades en ecuaciones y compone sin cancelar a ciegas.
 *   Orden de atención: 1.º el objeto (rueda, lámpara) · 2.º la rama violeta · acción: girar o mover el tramo · fondo: el plano.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué arcsen(−1/2) da −π/6 y no 7π/6, y por qué arccos(cos(−π/3)) no es −π/3?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-pos.js'), require('../../../nucleo/kit/piezas/trig-ct.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-pos'], root.Kit.piezas['trig-ct']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TPOS, TCT) {
  'use strict';

  // ======================= Ayudas de la unidad rehecha (Etapa 12) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180, deg = r => r * 180 / PI;
  const fx = (v, d = 2) => Kit.formatear(v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const TH = dH('θ');
  // u lleva el color de la familia de la función que la recibe (propuesta, decisión 5).
  const FAM = { sen: 'o', tan: 'o', csc: 'o', cos: 'i', cot: 'i', sec: 'i' };
  const dU = (fn, t = 'u') => ({ v: `c-${FAM[fn]}`, t });
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // k·π/d como se escribe: «7π/6», «−π/2», «0».
  function piQ(k, d = 1) {
    if (d < 0) { k = -k; d = -d; }
    const g = mcd(k, d) || 1; k /= g; d /= g;
    if (k === 0) return '0';
    return `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}π${d === 1 ? '' : '/' + d}`;
  }
  const piG = g => piQ(Math.round(g), 180);               // grados enteros → radianes («−30» → «−π/6»)
  const GR = g => `${String(Math.round(g * 10) / 10).replace('-', '−').replace('.', ',')}°`;
  const qt = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return `${p < 0 ? '−' : ''}${Math.abs(p / g)}${q / g === 1 ? '' : '/' + q / g}`; };
  const ent = n => (n < 0 ? `−${-n}` : `${n}`);
  // k · (ángulo) sin «1 ·» ni «+ −1 ·» (lecciones e10-e11, 2): con k = 1 queda el ángulo; con −1, el signo menos.
  const vez = (k, a) => (Math.abs(k) === 1 ? `${k < 0 ? '−' : ''}(${a})` : `${ent(k)} · (${a})`);
  const masVez = (k, a) => (k < 0 ? ` − ${vez(-k, a)}` : ` + ${vez(k, a)}`);
  const kx = (k, x) => (k === 1 ? x : k === -1 ? `−${x}` : `${ent(k)}${/^[a-z]$/.test(x) ? '' : ' · '}${x}`);
  const masAng = g => (Math.abs(g) < 1e-9 ? '' : g < 0 ? ` − ${piG(-g)}` : ` + ${piG(g)}`);
  // Valores exactos de los notables (seno, coseno, tangente y sus recíprocas).
  const EXA = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2'], [2 * Math.sqrt(3) / 3, '2√3/3'], [Math.SQRT2, '√2']];
  const exactoDe = v => { const e = EXA.find(([n]) => Math.abs(Math.abs(v) - n) < 1e-9); return e ? (v < -1e-9 ? '−' : '') + e[1] : null; };
  const valTxt = v => exactoDe(v) || `≈ ${fx(v)}`;
  // Los valores de u que se usan, con su número.
  const U = { '0': 0, '1/2': 0.5, '−1/2': -0.5, '√2/2': Math.SQRT2 / 2, '−√2/2': -Math.SQRT2 / 2, '√3/2': Math.sqrt(3) / 2, '−√3/2': -Math.sqrt(3) / 2,
    '1': 1, '−1': -1, '√3': Math.sqrt(3), '−√3': -Math.sqrt(3), '√3/3': Math.sqrt(3) / 3, '−√3/3': -Math.sqrt(3) / 3, '2': 2, '−2': -2,
    '√2': Math.SQRT2, '−√2': -Math.SQRT2, '2√3/3': 2 * Math.sqrt(3) / 3, '−2√3/3': -2 * Math.sqrt(3) / 3 };
  // Las seis inversas, en grados (la convención de la cabecera).
  const ARC = {
    sen: v => (Math.abs(v) <= 1 + 1e-12 ? deg(Math.asin(Math.max(-1, Math.min(1, v)))) : NaN),
    cos: v => (Math.abs(v) <= 1 + 1e-12 ? deg(Math.acos(Math.max(-1, Math.min(1, v)))) : NaN),
    tan: v => deg(Math.atan(v)),
    cot: v => 90 - deg(Math.atan(v)),
    sec: v => (Math.abs(v) >= 1 - 1e-12 ? deg(Math.acos(Math.max(-1, Math.min(1, 1 / v)))) : NaN),
    csc: v => (Math.abs(v) >= 1 - 1e-12 ? deg(Math.asin(Math.max(-1, Math.min(1, 1 / v)))) : NaN),
  };
  const redondo = a => Math.round(a * 1e6) / 1e6;
  const NOMBRE = { sen: 'arcsen', cos: 'arccos', tan: 'arctan', cot: 'arccot', sec: 'arcsec', csc: 'arccsc' };
  const RAMA = { sen: '[−π/2; π/2]', cos: '[0; π]', tan: '⟨−π/2; π/2⟩', cot: '⟨0; π⟩', sec: '[0; π] sin π/2', csc: '[−π/2; π/2] sin 0' };
  function azar(sem) {
    let q = (sem * 2654435761 + 771177) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja).
  function opcionesFI(correcta, distractores) {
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
  // La rueda de la fortuna de radio 1 (trig-pos), sin los nombres de los ejes (x es otra cosa en esta unidad).
  const VR = { x: [-1.75, 1.75], y: [-1.45, 1.45] };
  const RUEDA = (extra = {}) => Object.assign({ ventana: VR, nombres: ['', ''], objeto: { tipo: 'rueda', r: 1 } }, extra);
  const figR = datos => ({ pieza: 'trig-pos', datos, estado: {} });
  const figC = datos => ({ pieza: 'trig-ct', datos, estado: {} });
  const P_ = (g, extra = {}) => Object.assign({ x: Math.cos(rad(g)), y: Math.sin(rad(g)) }, extra);
  // La rama de una inversa: un arco violeta sobre la rueda; con huecos si sus bordes no se alcanzan.
  const RAMAS = { sen: [-90, 90], cos: [0, 180], tan: [-90, 90], cot: [0, 180], sec: [0, 180], csc: [-90, 90] };
  function ramaArco(fn, extra = {}) {
    const [a, b] = RAMAS[fn];
    return Object.assign({ de: a, a: b, r: 1, espiral: 0, flecha: false, color: 'f' }, extra);
  }
  const huecosRama = (fn, extra = {}) => ({ tan: [-90, 90], cot: [0, 180], sec: [90], csc: [0] }[fn] || []).map(h => P_(h, Object.assign({ color: 'f', abierto: true }, extra)));
  // El arco carmín del giro θ desde la derecha, con su rótulo.
  // Lado del rótulo de un punto de la rueda: siempre arriba (la canastilla cuelga debajo y la recta de la altura pasa a su
  // misma altura), hacia afuera según la mitad.
  const ladoDe = g => (Math.cos(rad(g)) >= -1e-9 ? 'ne' : 'no');
  const giro = (g, extra = {}) => Object.assign({ de: 0, a: g, r: 0.36, espiral: 0, flecha: false, color: 'h', rotulo: GR(g) }, extra);
  const altura = (g, extra = {}) => Object.assign({ de: [Math.cos(rad(g)), 0], a: [Math.cos(rad(g)), Math.sin(rad(g))], color: 'o' }, extra);
  const avance = (g, extra = {}) => Object.assign({ de: [0, Math.sin(rad(g))], a: [Math.cos(rad(g)), Math.sin(rad(g))], color: 'i' }, extra);

  // ======================= Idea 1: arco seno, una sola respuesta =======================
  // Cambia: el inicio del tramo de media vuelta. · Permanece: la rueda de radio 1 y la regla de alturas. · Progresa: las
  // alturas que el tramo alcanza (una vez, dos veces o ninguna). · Se reserva: un giro con altura negativa (la
  // predicción). · Debe verse: solo la mitad derecha o la izquierda dan cada altura una sola vez.
  // La predicción no se ve en el juego: el juego mueve tramos, no pregunta por el giro de una altura dada.
  const XR = 1.38;   // la regla de alturas, a la derecha de la rueda
  // Cuántas veces sale cada altura h en el tramo [a; a + 180] (cerrado), contando los giros con sen θ = h.
  function vecesAltura(a, h) {
    const s = deg(Math.asin(Math.max(-1, Math.min(1, h)))), cands = [s, 180 - s];
    const sol = new Set();
    for (const c of cands) for (let k = -3; k <= 3; k++) { const t = c + 360 * k; if (t >= a - 1e-9 && t <= a + 180 + 1e-9) sol.add(Math.round(t * 1e6)); }
    return sol.size;
  }
  // La regla de alturas: tramos de la regla que el tramo de giros alcanza una vez (un trazo) o dos (dos trazos).
  function reglaAlturas(a) {
    const N = 80, seg = [];
    for (let i = 0; i < N; i++) {
      const h0 = -1 + 2 * i / N, h1 = -1 + 2 * (i + 1) / N, n = vecesAltura(a, (h0 + h1) / 2);
      if (n >= 1) seg.push({ de: [XR, h0], a: [XR, h1], color: 'f' });
      if (n >= 2) seg.push({ de: [XR + 0.12, h0], a: [XR + 0.12, h1], color: 'f' });
    }
    return seg;
  }
  function tramo1(a) {
    return RUEDA({
      arcos: [{ de: a, a: a + 180, r: 1, espiral: 0, flecha: false, color: 'f' }],
      segmentos: [{ de: [XR, -1], a: [XR, 1], grosor: 'contorno' }, ...reglaAlturas(a)],
      puntos: [P_(a, { color: 'h' }), P_(a + 180, { color: 'h' })],
      rotulos: [{ x: XR + 0.06, y: 1.3, texto: 'alturas' }, { x: XR - 0.1, y: 0.92, texto: '1', ancla: 'end' }, { x: XR - 0.1, y: -1.02, texto: '−1', ancla: 'end' }],
      alt: `Rueda de la fortuna de radio 1 con un tramo violeta de media vuelta, de ${GR(a)} a ${GR(a + 180)}; a la derecha, la regla de alturas con las que ese tramo alcanza`,
    });
  }
  function lectura1(a) {
    const s = Math.abs(Math.sin(rad(a))), m = exactoDe(s) || fx(s);
    if (s > 1 - 1e-9) return ['Cada altura de −1 a 1 sale una sola vez'];
    // Si el tramo pasa por arriba (su mitad está en 90°), se repiten las alturas de arriba y faltan las de abajo.
    const arriba = Math.sin(rad(a + 90)) > 0, mm = s < 1e-9 ? '0' : '−' + m;
    return arriba ? [`Repetidas: de ${m} a 1. Faltan: de −1 a ${mm}.`] : [`Repetidas: de −1 a ${mm}. Faltan: de ${m} a 1.`];
  }
  const D1 = {
    def: 'arcsen u es el ángulo entre −π/2 y π/2 cuyo seno es u.',
    notables: 'sen(π/6) = 1/2; sen(π/4) = √2/2; sen(π/3) = √3/2; sen(π/2) = 1.',
    signo: 'sen(−θ) = −sen θ.',
    rango: 'sen θ siempre está entre −1 y 1.',
    radian: 'π rad = 180°.',
    // En grados, con la equivalencia aparte: así el dato no trae la respuesta en radianes (lector en frío, 3 dic).
    notablesG: 'sen 30° = 1/2; sen 45° = √2/2; sen 60° = √3/2; sen 90° = 1.',
  };
  const RUEDA_U = (u, extra = {}) => RUEDA(Object.assign({ rectas: [{ y: u, color: 'o' }] }, extra));
  // Ejemplos de la idea 1 (cuentas rehechas aparte, scratchpad e12/trigonometria/cuentas-ejemplos.js, con Math.asin).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Arco seno de 1/2', enunciado: '¿Cuánto vale arcsen(1/2), en radianes?',
      datos: [D1.def, D1.notablesG, D1.radian],
      figura: figR(RUEDA_U(0.5, { arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha en violeta y una recta naranja a la altura 1/2' })),
      solucion: [{ texto: 'Se busca el ángulo de la mitad derecha cuya altura es 1/2. Entre −π/2 y π/2, ese ángulo es π/6:', ecuacion: [dO('sen'), '(π/6) = 1/2'] }],
      respuesta: ['arcsen(1/2) = ', dH('π/6')] },
    { nivel: 1, titulo: 'Un valor negativo', enunciado: '¿Cuánto vale arcsen(−√2/2), en radianes?',
      datos: [D1.def, D1.notablesG, D1.radian, D1.signo],
      figura: figR(RUEDA_U(-Math.SQRT2 / 2, { arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha en violeta y una recta naranja bajo el eje' })),
      solucion: [{ texto: 'El seno de π/4 es √2/2; con el signo menos, el ángulo de la rama queda debajo del eje:', ecuacion: [dO('sen'), '(−π/4) = −√2/2'] }],
      respuesta: ['arcsen(−√2/2) = ', dH('−π/4')] },
    { nivel: 1, titulo: 'La altura máxima', enunciado: '¿Cuánto vale arcsen(1), en radianes?',
      datos: [D1.def, D1.notablesG, D1.radian],
      figura: figR(RUEDA_U(1, { arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha en violeta y una recta naranja que toca la rueda arriba' })),
      solucion: [{ texto: 'La altura 1 se alcanza solo arriba del todo, en el borde de arriba de la rama:', ecuacion: [dO('sen'), '(π/2) = 1'] }],
      respuesta: ['arcsen(1) = ', dH('π/2')] },
    { nivel: 1, titulo: 'Una altura imposible', enunciado: '¿Existe arcsen(3/2)?',
      datos: [D1.def, D1.rango, '3/2 = 1,5.'],
      figura: figR(RUEDA_U(1.25, { ventana: { x: [-1.75, 1.75], y: [-1.45, 1.6] }, arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha en violeta y una recta naranja por encima de la rueda, sin tocarla' })),
      solucion: [{ texto: 'Ningún punto de una rueda de radio 1 sube más de 1 sobre el eje, así que ningún ángulo tiene seno 1,5:', ecuacion: ['3/2 > 1'] }],
      respuesta: [neg('No existe'), ': 3/2 se sale de [−1; 1]'] },
    { nivel: 1, titulo: 'Altura cero', enunciado: '¿Cuánto vale arcsen(0)?',
      datos: [D1.def, 'sen 0 = 0 y sen π = 0.'],
      solucion: [{ texto: 'La altura 0 se tiene en 0 y en π, pero solo 0 está entre −π/2 y π/2:', ecuacion: [dO('sen'), ' 0 = 0'] }],
      respuesta: ['arcsen(0) = ', dH('0')] },
    { nivel: 2, titulo: 'En grados, con signo', enunciado: '¿Cuánto vale arcsen(−√3/2), en grados?',
      datos: ['arcsen u es el ángulo entre −90° y 90° cuyo seno es u.', 'sen 60° = √3/2.', D1.signo],
      figura: figR(RUEDA_U(-Math.sqrt(3) / 2, { arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha en violeta y una recta naranja cerca de la parte de abajo' })),
      solucion: [{ texto: 'Sin el signo, el ángulo cuyo seno es √3/2 es 60°.' },
        { texto: 'El seno es negativo, así que el ángulo de la rama queda debajo del eje, del mismo tamaño:', ecuacion: [dO('sen'), '(−60°) = −√3/2'] }],
      respuesta: ['arcsen(−√3/2) = ', dH('−60°')] },
    { nivel: 2, titulo: 'Dos alturas opuestas', enunciado: 'Calcula arcsen(1/2) + arcsen(−1/2).',
      datos: [D1.def, D1.notables, D1.signo],
      figura: figR(RUEDA({ arcos: [ramaArco('sen')], rectas: [{ y: 0.5, color: 'o' }, { y: -0.5, color: 'o' }], alt: 'Rueda de radio 1 con la mitad derecha en violeta y dos rectas naranjas, una a 1/2 sobre el eje y otra a 1/2 debajo' })),
      solucion: [{ texto: 'Cada arco seno sale de la mitad derecha:', ecuacion: ['arcsen(1/2) = π/6', SEP, 'arcsen(−1/2) = −π/6'] },
        { texto: 'Los dos ángulos son opuestos, así que se anulan:', ecuacion: ['π/6 + (−π/6) = 0'] }],
      respuesta: [dH('0')] },
    { nivel: 2, titulo: 'La canastilla bajo el eje', enunciado: 'Un sensor ve la canastilla de una rueda de radio 1 a 1/2 debajo del eje, del lado derecho. ¿Qué giro informa, si usa el arco seno?',
      datos: ['La altura de la canastilla sobre el eje es sen θ.', 'arcsen u es el ángulo entre −90° y 90° cuyo seno es u.', 'sen 30° = 1/2.'],
      figura: figR(RUEDA_U(-0.5, { objeto: { tipo: 'rueda', r: 1, cabina: -30 }, alt: 'Rueda de la fortuna de radio 1 con una canastilla del lado derecho, debajo del eje, y una recta naranja a su altura' })),
      solucion: [{ texto: 'La altura es −1/2, porque está debajo del eje.' },
        { texto: 'En la rama, de −90° a 90°, el ángulo con seno −1/2 es −30°:', ecuacion: ['arcsen(−1/2) = −30°'] }],
      respuesta: [dH('−30°'), ', es decir, ', dH('−π/6')] },
    { nivel: 2, titulo: 'Una resta', enunciado: 'Calcula arcsen(√2/2) − arcsen(−1), en radianes.',
      datos: [D1.def, D1.notables, D1.signo],
      solucion: [{ texto: 'Primero cada arco seno:', ecuacion: ['arcsen(√2/2) = π/4', SEP, 'arcsen(−1) = −π/2'] },
        { texto: 'Restar un número negativo es sumar su opuesto:', ecuacion: ['π/4 − (−π/2) = π/4 + 2π/4 = 3π/4'] }],
      respuesta: [dH('3π/4')] },
    { nivel: 2, titulo: '¿Qué ángulo puede salir?', enunciado: '¿Puede arcsen u valer 2π/3 para algún número u?',
      datos: [D1.def, '2π/3 = 120°.'],
      figura: figR(RUEDA({ arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha, de −90° a 90°, en violeta' })),
      solucion: [{ texto: 'El arco seno solo devuelve ángulos de la mitad derecha, de −π/2 a π/2.' },
        { texto: '2π/3, unos 120°, está en la mitad izquierda: el arco seno de su seno, √3/2, es π/3, no 2π/3.' }],
      respuesta: [neg('No'), ': 2π/3 pasa de π/2'] },
    { nivel: 3, titulo: 'Una suma con dobles', enunciado: 'Calcula E = 2 · arcsen(−1/2) + arcsen(√3/2).',
      alternativas: ['0', '2π/3', '−2π/3', '8π/3', 'π/6'],
      datos: [D1.def, D1.notables, D1.signo],
      solucion: [{ texto: 'Cada arco seno sale de la mitad derecha:', ecuacion: ['arcsen(−1/2) = −π/6', SEP, 'arcsen(√3/2) = π/3'] },
        { texto: 'Se reemplaza y se suma:', ecuacion: ['E = 2 · (−π/6) + π/3 = −π/3 + π/3 = 0'] },
        { texto: '2π/3 olvida el signo de −1/2: 2 · π/6 + π/3. 8π/3 usa 7π/6 en vez de −π/6: 2 · 7π/6 + π/3. −2π/3 resta en vez de sumar: −π/3 − π/3. π/6 olvida el 2: −π/6 + π/3.' }],
      respuesta: [neg('A'), ': ', dH('0')] },
    { nivel: 3, titulo: 'El ángulo que no sale', enunciado: '¿Cuál de estos ángulos no puede ser el valor de arcsen u, para ningún u?',
      alternativas: ['π/3', '−π/2', '−π/6', '5π/6', 'π/4'],
      datos: [D1.def, D1.rango],
      solucion: [{ texto: 'El arco seno solo devuelve ángulos entre −π/2 y π/2, bordes incluidos.' },
        { texto: '5π/6 pasa de π/2: tiene el mismo seno que π/6, y para ese seno el arco seno devuelve π/6.' },
        { texto: 'π/3, −π/2, −π/6 y π/4 están en la rama: son arcsen(√3/2), arcsen(−1), arcsen(−1/2) y arcsen(√2/2).' }],
      respuesta: [neg('D'), ': ', dH('5π/6')] },
    { nivel: 3, titulo: 'Rueda de 8 m', enunciado: 'En una rueda de la fortuna de 8 m de radio, una canastilla del lado derecho está 4 m debajo del eje. Un sensor da el giro con el arco seno de la altura entre el radio. ¿Qué giro da?',
      alternativas: ['π/6', '−π/6', '7π/6', '11π/6', '−π/3'],
      datos: ['La altura sobre el eje es R · sen θ, con R el radio.', 'arcsen u es el ángulo entre −π/2 y π/2 cuyo seno es u.', 'sen(π/6) = 1/2.'],
      figura: figR(RUEDA_U(-0.5, { objeto: { tipo: 'rueda', r: 1, cabina: -30 }, alt: 'Rueda de la fortuna con una canastilla del lado derecho, debajo del eje; el dibujo no está a escala' })),
      solucion: [{ texto: 'La altura entre el radio, con el signo de «debajo»:', ecuacion: ['−4/8 = −1/2'] },
        { texto: 'En la rama, el ángulo con seno −1/2 es −π/6:', ecuacion: ['arcsen(−1/2) = −π/6'] },
        { texto: 'π/6 pierde el signo; 7π/6 es el otro giro con esa altura, fuera de la rama; 11π/6 suma una vuelta; −π/3 toma √3/2 por 1/2.' }],
      respuesta: [neg('B'), ': ', dH('−π/6')] },
    { nivel: 3, titulo: 'Despeja el número', enunciado: 'Si arcsen(2u − 1) = π/6, ¿cuánto vale u?',
      alternativas: ['1/2', 'π/12', '1/4', '3/4', '7/12'],
      datos: [D1.def, D1.notables],
      solucion: [{ texto: 'Si el arco seno de algo es π/6, ese algo es el seno de π/6:', ecuacion: ['2u − 1 = ', dO('sen'), '(π/6) = 1/2'] },
        { texto: 'Se despeja:', ecuacion: ['2u = 3/2', SEP, 'u = 3/4'] },
        { texto: '1/2 toma el seno, 1/2, como si fuera u. 1/4 olvida el −1; π/12 usa el ángulo en vez del seno y olvida el −1; 7/12 lee π/6 como 1/6:', ecuacion: ['1/4: 2u = 1/2', SEP, 'π/12: 2u = π/6', SEP, '7/12: 2u − 1 = 1/6'] }],
      respuesta: [neg('D'), ': ', dO('u'), ' = 3/4'] },
    { nivel: 3, titulo: 'Tres arcos seno', enunciado: 'Calcula E = arcsen(1) − arcsen(−√2/2) + arcsen(−1).',
      alternativas: ['0', '−π/4', 'π/4', '5π/4', '3π/4'],
      datos: [D1.def, D1.notables, D1.signo],
      solucion: [{ texto: 'Cada arco seno de la rama:', ecuacion: ['arcsen(1) = π/2', SEP, 'arcsen(−√2/2) = −π/4', SEP, 'arcsen(−1) = −π/2'] },
        { texto: 'Se reemplaza con cuidado de los signos:', ecuacion: ['E = π/2 + π/4 − π/2 = π/4'] },
        { texto: '−π/4 resta el segundo sin cambiar su signo: π/2 − π/4 − π/2. 0 olvida el término del medio: π/2 − π/2. 5π/4 le quita el signo al último: π/2 + π/4 + π/2. 3π/4 olvida el último: π/2 + π/4.' }],
      respuesta: [neg('C'), ': ', dH('π/4')] },
  ];

  // «Ahora tú» de la idea 1: el valor (1), qué ángulo puede devolver (2) y una suma de examen (3).
  const SEN_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2', '1', '−1'];
  const datosSen = () => [D1.def, D1.notablesG, D1.radian, D1.signo];
  function casoValorSen(rr) {
    const ut = rr.uno(SEN_U), t = ARC.sen(U[ut]), ok = piG(t);
    return {
      pregunta: ['¿Cuánto vale arcsen(', dU('sen', ut), '), en radianes?'],
      datos: datosSen(),
      opciones: opcionesFI(ok, [
        { id: 'otro', texto: piG(180 - t), error: 'IN1', siFuera: `${piG(180 - t)} también tiene seno ${ut}, pero está en la mitad izquierda. El arco seno solo devuelve ángulos entre −π/2 y π/2.` },
        { id: 'vuelta', texto: t < 0 ? piG(t + 360) : null, error: 'IN4', siFuera: `Es el mismo lado del giro con una vuelta más, y tiene seno ${ut}. Pero pasa de π/2: no es de la rama.` },
        { id: 'signo', texto: piG(-t), error: 'IN29', siFuera: `El tamaño del ángulo está bien, pero su seno es ${exactoDe(-U[ut])}. Con u negativo, el ángulo de la rama queda debajo del eje.` },
        { id: 'cos', texto: piG(90 - t), error: 'IN7', siFuera: `Ese es el ángulo cuyo coseno vale ${ut}: el complemento. Aquí se pide el seno.` },
      ]),
      solucion: { texto: 'Se busca el ángulo de la mitad derecha, entre −π/2 y π/2, cuyo seno es ese número.', ecuacion: ['arcsen(', dU('sen', ut), ') = ', dH(ok)] },
    };
  }
  const DENTRO_SEN = [['π/3', 60], ['−π/4', -45], ['π/6', 30], ['−π/2', -90], ['−π/3', -60], ['π/4', 45], ['−π/6', -30], ['π/2', 90]];
  const FUERA_SEN = [['2π/3', 120, 'IN1'], ['5π/6', 150, 'IN1'], ['3π/4', 135, 'IN1'], ['7π/6', 210, 'IN1'], ['11π/6', 330, 'IN4'], ['5π/3', 300, 'IN4'], ['π', 180, 'INV-RANGO'], ['−2π/3', -120, 'IN1']];
  function casoPuedeSen(rr) {
    const [ok] = rr.uno(DENTRO_SEN), malos = [];
    while (malos.length < 3) { const m = rr.uno(FUERA_SEN); if (!malos.includes(m)) malos.push(m); }
    return {
      pregunta: ['¿Cuál de estos ángulos puede ser el valor de arcsen ', dU('sen'), ' para algún número ', dU('sen'), '?'],
      datos: [D1.def, D1.radian],
      opciones: opcionesFI(ok, malos.map(([t, g, e]) => ({ id: `f${g}`, texto: t, error: e,
        siFuera: e === 'IN4' ? `${t} tiene el mismo lado final que ${piG(g - 360)}, pero pasa de π/2: el arco seno nunca devuelve más de π/2.`
          : g === 180 ? 'π tiene seno 0, pero el arco seno de 0 es 0: π está fuera de la mitad derecha.'
            : `${t} sí tiene un seno, ${valTxt(Math.sin(rad(g)))}, pero está fuera de la mitad derecha; para ese seno el arco seno devuelve ${piG(ARC.sen(Math.sin(rad(g))))}.` }))),
      solucion: { texto: `El arco seno solo devuelve ángulos de −π/2 a π/2, y ${ok} está en ese tramo.`, ecuacion: ['−π/2 ≤ ', dH(ok), ' ≤ π/2'] },
    };
  }
  // E = m · arcsen(u₁) + n · arcsen(u₂), en π.
  function sumaSen(m, u1, n, u2) {
    const t1 = ARC.sen(U[u1]), t2 = ARC.sen(U[u2]);
    return { t1, t2, E: m * t1 + n * t2 };
  }
  const coefTxt = m => (m === 1 ? '' : m === -1 ? '−' : `${m} · `);
  function enunSuma(m, u1, n, u2) {
    // La cuenta va en palabras («más», «menos»): en el celular el renglón se parte en un espacio, no junto a un signo.
    return [coefTxt(m), 'arcsen(', dU('sen', u1), n < 0 ? ') menos ' : ') más ', Math.abs(n) === 1 ? '' : `${Math.abs(n)} · `, 'arcsen(', dU('sen', u2), ')'];
  }
  function casoSumaSen(rr) {
    let m, n, u1, u2;
    do { m = rr.uno([1, 2, 3, -1]); n = rr.uno([1, -1, 2]); u1 = rr.uno(SEN_U); u2 = rr.uno(SEN_U); } while (u1 === u2 || (U[u1] >= 0 && U[u2] >= 0));
    const { t1, t2, E } = sumaSen(m, u1, n, u2);
    const conOtro = (t, u) => (U[u] < 0 ? t + 360 : 180 - t);
    const malo1 = m * conOtro(t1, u1) + n * t2, sinSigno = m * Math.abs(t1) + n * Math.abs(t2), sinCoef = t1 + t2 * Math.sign(n);
    return {
      pregunta: ['Calcula ', ...enunSuma(m, u1, n, u2), '.'],
      datos: datosSen(),
      opciones: opcionesFI(piG(E), [
        { id: 'signo', texto: piG(sinSigno), error: 'IN29', siFuera: `Los tamaños de los ángulos están bien, pero arcsen de un número negativo es negativo. Sin los signos sale ${piG(sinSigno)}.` },
        { id: 'otro', texto: piG(malo1), error: U[u1] < 0 ? 'IN4' : 'IN1', siFuera: `Ese ángulo tiene el seno pedido, pero no está en la rama de −π/2 a π/2. Con él sale ${piG(malo1)}.` },
        { id: 'coef', texto: piG(sinCoef), error: 'INV-COEF', siFuera: `Los arcos seno están bien, pero falta multiplicarlos por sus números. Sin ellos sale ${piG(sinCoef)}.` },
        { id: 'resta', texto: piG(m * t1 - n * t2), error: 'INV-COEF', siFuera: `Los arcos seno están bien, pero el segundo término va con el signo del enunciado. Cambiado, sale ${piG(m * t1 - n * t2)}.` },
      ]),
      solucion: { texto: 'Cada arco seno sale de la rama, con su signo; después se multiplica y se suma.', ecuacion: [`${vez(m, piG(t1))}${masVez(n, piG(t2))} = `, dH(piG(E))] },
    };
  }
  // «Así se resuelve» de la idea 1: una suma de dos arcos seno de una lista propia (la prueba comprueba que no repite).
  const RES1 = [[2, '−1/2', 1, '√3/2'], [1, '√2/2', -1, '−1/2'], [3, '−√3/2', 2, '1/2'], [-1, '−1', 2, '√2/2'], [2, '1/2', 1, '−1'], [1, '−√3/2', -2, '−1/2'],
    [3, '1/2', -1, '−√2/2'], [2, '−√2/2', 1, '1'], [1, '√3/2', 2, '−√3/2'], [-1, '1/2', 1, '−√2/2']];
  function resuelveSumaSen(m, u1, n, u2) {
    const { t1, t2, E } = sumaSen(m, u1, n, u2);
    return {
      enunciado: ['Calcula ', ...enunSuma(m, u1, n, u2), '.'],
      datos: datosSen(),
      dibujo: figR(RUEDA({ arcos: [ramaArco('sen')], rectas: [{ y: U[u1], color: 'o' }, { y: U[u2], color: 'o' }], alt: `Rueda de radio 1 con la rama del arco seno en violeta y dos rectas naranjas, a las alturas ${u1} y ${u2}` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor de una suma de arcos seno, cada uno multiplicado por un número.'] },
        { tipo: 'datos', texto: [`Hay dos alturas: ${u1} y ${u2}. Cada una cae en un solo punto de la mitad derecha de la rueda.`] },
        { tipo: 'regla', texto: ['El arco seno da el ángulo entre −π/2 y π/2 con ese seno; si el número es negativo, el ángulo también lo es.'], ecuacion: ['arcsen(−', dO('u'), ') = −arcsen ', dO('u')] },
        { tipo: 'cuentas', texto: ['Cada arco seno, y después la suma:'], ecuacion: [`arcsen(${u1}) = ${piG(t1)}`, SEP, `arcsen(${u2}) = ${piG(t2)}`] },
        { tipo: 'sentido', texto: ['Con los números de adelante se multiplica y se suma. Ningún ángulo pasó de π/2 en tamaño: los dos son de la rama.'], ecuacion: [`${vez(m, piG(t1))}${masVez(n, piG(t2))} = `, dH(piG(E))] },
      ],
      respuesta: [dH(piG(E))],
    };
  }

  // «En el mundo» de la idea 1: el sensor de inclinación de un solo eje.
  const MUNDO1 = {
    hecho: 'Un sensor de un eje no distingue 30° de 150°',
    parrafos: [
      'Muchos celulares y máquinas miden su inclinación con un acelerómetro. El más simple mide en un solo eje cuánto de la gravedad cae a lo largo de él: la gravedad por el seno del ángulo de inclinación.',
      ['Para volver de esa lectura al ángulo, el programa usa el arco seno:',
        { linea: [dH('θ'), ' = arcsen(lectura entre g)'] },
        'Por eso solo informa ángulos de −90° a 90°. Un aparato inclinado 30° y otro casi de cabeza, a 150°, dan la misma lectura y el sensor dice 30° en los dos casos.'],
    ],
    pregunta: {
      texto: 'Si la lectura es la mitad de la gravedad, pero hacia abajo (−1/2 de g), ¿qué ángulo informa el sensor?',
      opciones: [
        { id: 'c', texto: '−30°', correcta: true },
        { id: 'otro', texto: '210°', error: 'IN1', siFuera: 'Es cierto que 210° tiene seno −1/2, pero el arco seno solo devuelve ángulos de −90° a 90°: el sensor no puede decir 210°.' },
        { id: 'signo', texto: '30°', error: 'IN29', siFuera: 'El tamaño del ángulo está bien, pero la lectura es negativa: el arco seno de un número negativo es negativo.' },
      ],
      porque: 'El arco seno de −1/2 es el ángulo de la rama, de −90° a 90°, cuyo seno es −1/2: −30°. El sensor no puede informar 210°.',
    },
    fuente: 'Analog Devices, «AN-1057: Using an Accelerometer for Inclination Sensing» (inclinación de un eje con arcoseno).',
  };

  const ramaSeno = {
    id: 'rama-arcoseno',
    titulo: 'Arco seno: una sola respuesta',
    pregunta: '¿Cómo vuelve el arco seno de una altura a un solo giro?',
    temas: ['Arco seno, arco coseno y arco tangente'],
    pieza: 'trig-pos',
    aprendizaje: 'arcsen u es el único ángulo entre −π/2 y π/2 cuyo seno es u; existe solo si u está entre −1 y 1.',
    actividad: 'Mover un tramo de media vuelta en la rueda hasta que ninguna altura se repita.',
    lee: {
      tarjetas: [
        { titulo: 'La rueda y su altura', texto: ['En una rueda de la fortuna de radio 1, la canastilla P gira un ángulo ', TH, ' desde la derecha. Su altura sobre el eje es sen θ. Con el seno vas del giro a la altura.'],
          pieza: 'trig-pos', dibujo: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 30 }, arcos: [giro(30, { rotulo: undefined })], segmentos: [altura(30)], puntos: [P_(30, { color: 'h', rotulo: 'P: 30°', lado: 'ne' })], alt: 'Rueda de la fortuna de radio 1: la canastilla giró 30° desde la derecha; un trazo naranja marca su altura sobre el eje' }), estado: {} } },
        { titulo: 'El camino de vuelta', texto: 'Si solo conoces la altura de la canastilla P, ¿puedes decir cuánto giró? Una función que hace ese camino de vuelta es una función inversa: recibe la altura y devuelve el ángulo. La del seno se llama arco seno y se escribe arcsen.' },
        { titulo: 'Un problema', texto: 'Dos giros de una vuelta pueden tener la misma altura: 30° y 150° dejan la canastilla a 1/2 del eje. Una función da una sola salida, así que el arco seno tiene que quedarse con un tramo de giros.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve un tramo violeta de media vuelta. A la derecha, la regla de alturas marca las que alcanza ese tramo: con un trazo si salen una vez y con dos si salen dos veces.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'El arco seno solo puede usar media vuelta de giros. Busca dónde ponerla para que cada altura le dé un solo giro.',
      mision: {
        texto: 'Mueve el tramo hasta que cada altura de −1 a 1 salga una sola vez.',
        logrado: val => val.a === -90 || val.a === 90,
        bien: 'Listo: aquí cada altura sale una sola vez. Sirven la mitad derecha y la izquierda.',
      },
      voz: '¿Qué alturas se repiten, y cuáles faltan?',
      leyenda: [
        { s: dF('tramo'), t: 'media vuelta de giros, en violeta' },
        { s: dF('regla'), t: 'alturas que alcanza el tramo' },
        { s: dH('inicio'), t: 'giro donde empieza el tramo' },
        { s: 'radio 1', t: 'la rueda mide 1 de radio' },
      ],
      controles: [{ id: 'a', etiqueta: 'inicio del tramo', color: 'c-h', min: -180, max: 180, paso: 15, inicio: 0, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: tramo1(val.a), estado: {} }),
      lectura: val => lectura1(val.a),
      minimo: 3,
    },
    predice: {
      pregunta: 'La calculadora usa la mitad derecha de la rueda, de −90° a 90°. ¿Qué giro devuelve el arco seno para la altura −1/2?',
      datos: ['sen 30° = 1/2.', 'Debajo del eje, la altura es negativa.'],
      voz: 'Ubica la altura −1/2 y mira qué corte cae en la mitad derecha.',
      opciones: [
        { id: 'c', texto: '−30°', correcta: true },
        { id: 'otro', texto: '210°', error: 'IN1', siFuera: 'Es cierto que 210° deja la canastilla a 1/2 debajo del eje, pero está en la mitad izquierda: la calculadora no lo usa.' },
        { id: 'vuelta', texto: '330°', error: 'IN4', siFuera: '330° tiene seno −1/2 y es −30° con una vuelta más. Pero pasa de 90°: no está en el tramo de la calculadora.' },
        { id: 'signo', texto: '30°', error: 'IN29', siFuera: 'El tamaño del ángulo está bien, pero 30° deja la canastilla arriba del eje. Una altura negativa pide un giro debajo del eje.' },
      ],
      dibujo: { datos: RUEDA_U(-0.5, { arcos: [ramaArco('sen')], alt: 'Rueda de radio 1 con la mitad derecha en violeta y una recta naranja a 1/2 debajo del eje' }), estado: {} },
      revelar: { datos: RUEDA_U(-0.5, { arcos: [ramaArco('sen'), giro(-30)], puntos: [P_(-30, { color: 'h' }), P_(210, { abierto: true })], alt: 'La recta naranja corta la rueda en −30° y en 210°; solo −30° está en la mitad derecha' }), estado: {} },
      coincide: 'Coincide: el corte de la mitad derecha está debajo del eje, en −30°.',
      noCoincide: 'Revisemos: la recta corta en dos puntos, y solo el de −30° está en la mitad derecha.',
    },
    mira: {
      haz: ['Corta a la altura −1/2', 'Quédate con el de la rama', 'Prueba la altura opuesta', 'Prueba con altura 2'],
      pieza: 'trig-pos',
      datos: RUEDA({
        arcos: [ramaArco('sen', { desde: 1 }), giro(-30, { desde: 3 }), giro(30, { desde: 4, r: 0.45 })],
        rectas: [{ y: -0.5, color: 'o', desde: 2 }, { y: 0.5, color: 'o', desde: 4 }],
        puntos: [P_(-30, { color: 'h', desde: 3 }), P_(210, { abierto: true, desde: 2 }), P_(30, { color: 'h', desde: 4 })],
        alt: 'La mitad derecha de la rueda en violeta; la altura −1/2 da −30° en la rama y 210° fuera de ella; la altura 1/2 da 30°',
      }),
      voz: 'Primero la rama; después, el único corte que cae en ella.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La calculadora usa la mitad derecha: ahí la canastilla pasa una sola vez por cada altura, de −1 a 1.', ecuacion: ['−90° ≤ ', TH, ' ≤ 90°'] },
        { estado: { corte: 2 }, texto: 'La altura −1/2 corta la rueda en dos puntos: uno a la derecha y otro a la izquierda, en 210°.', ecuacion: [dO('sen'), ' ', TH, ' = −1/2'] },
        { estado: { corte: 3 }, texto: 'En la rama queda uno solo: −30°, que en radianes es −π/6.', ecuacion: ['arcsen(−1/2) = ', dH('−π/6')] },
        { estado: { corte: 4 }, texto: 'La altura opuesta, 1/2, da el giro opuesto: la rama es igual arriba y abajo del eje.', ecuacion: ['arcsen(1/2) = π/6', SEP, 'arcsen(−', dO('u'), ') = −arcsen ', dO('u')] },
        { estado: { corte: 4 }, texto: 'Una altura de 2 no corta la rueda: ningún ángulo tiene seno 2, y arcsen(2) no existe.', ecuacion: ['−1 ≤ ', dO('u'), ' ≤ 1'] },
      ],
    },
    regla: {
      texto: 'El arco seno devuelve un solo ángulo: arcsen u es el ángulo θ de la mitad derecha, entre −π/2 y π/2, cuyo seno vale u. Si u es negativo, el ángulo también lo es. Desde aquí los ángulos van en radianes, como en el examen: π/2 es 90°.',
      ecuacion: [TH, ' = arcsen ', dO('u'), '  ⟺  ', dO('sen'), ' ', TH, ' = ', dO('u'), SEP, 'con −π/2 ≤ ', TH, ' ≤ π/2', SEP, 'arcsen(−', dO('u'), ') = −arcsen ', dO('u')],
      condicion: 'u está entre −1 y 1, bordes incluidos: fuera de ese tramo ningún ángulo tiene ese seno y arcsen u no existe.',
      voz: 'Una altura, un solo giro: el de la mitad derecha.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ arcos: [ramaArco('sen'), giro(30, { rotulo: undefined }), giro(-30, { r: 0.55, rotulo: undefined })], rectas: [{ y: 0.5, color: 'o' }, { y: -0.5, color: 'o' }], puntos: [P_(30, { color: 'h', rotulo: '30°', lado: 'ne' }), P_(-30, { color: 'h', rotulo: '−30°', lado: 'se' })],
        alt: 'La rama del arco seno, de −90° a 90°, en violeta; las alturas 1/2 y −1/2 dan 30° y −30°' }), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveSumaSen(...RES1[((sem % RES1.length) + RES1.length) % RES1.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Busca el ángulo de la mitad derecha, con su signo.',
      generar(sem) { return sinRepetir([casoValorSen, casoPuedeSen, casoSumaSen][((sem % 3) + 3) % 3], sem, ramaSeno); },
    },
  };

  // ======================= Idea 2: arco coseno, el avance =======================
  // Cambia: el giro θ dentro de la rama del arco seno. · Permanece: la rueda y la rama violeta de −90° a 90°. · Progresa:
  // el avance turquesa de P. · Se reserva: el tramo que usa el arco coseno (la predicción). · Debe verse: en la mitad
  // derecha dos giros opuestos tienen el mismo avance.
  // La predicción no se ve en el juego: el juego solo mueve θ entre −90° y 90° y no pinta otro tramo.
  function avance2(g) {
    const c = Math.cos(rad(g));
    return RUEDA({
      objeto: { tipo: 'rueda', r: 1, cabina: g },
      // Arco más grande, con lugar para su rótulo (lector en frío, 3 dic: con −30° el rótulo quedaba a 65 px de su arco).
      arcos: [ramaArco('sen', { r: 1.08 }), giro(g, { r: 0.5 })],
      rectas: [{ x: 0.5, color: 'i' }],
      segmentos: [avance(g)],
      puntos: [P_(g, { color: 'h', rotulo: 'P' })],
      alt: `Rueda de radio 1 con la canastilla P girada ${GR(g)}; un trazo turquesa marca su avance a la derecha del eje, ${valTxt(c)}; la recta punteada marca el avance 1/2`,
    });
  }
  function lectura2(g) {
    const c = Math.cos(rad(g)), v = exactoDe(c) || fx(c), igual = exactoDe(c) ? ' = ' : ' ≈ ';
    if (Math.abs(c) < 1e-9) return [dI('cos'), `(${GR(g)}) = 0: P está sobre el eje`];
    return [dI('cos'), `(${GR(g)})${igual}${v}: P avanza ${v} a la derecha`];
  }
  const D2 = {
    def: 'arccos u es el ángulo entre 0 y π cuyo coseno es u.',
    notables: 'cos 0 = 1; cos(π/6) = √3/2; cos(π/4) = √2/2; cos(π/3) = 1/2; cos(π/2) = 0.',
    supl: 'cos(π − θ) = −cos θ.',
    comp: 'arcsen u + arccos u = π/2, para u entre −1 y 1.',
    neg: 'arccos(−u) = π − arccos u.',
    senNot: 'sen(π/6) = 1/2; sen(π/4) = √2/2; sen(π/3) = √3/2.',
    notablesG: 'cos 0° = 1; cos 30° = √3/2; cos 45° = √2/2; cos 60° = 1/2; cos 90° = 0.',
  };
  const RUEDA_X = (u, extra = {}) => RUEDA(Object.assign({ rectas: [{ x: u, color: 'i' }] }, extra));
  // Ejemplos de la idea 2 (cuentas rehechas aparte, con Math.acos y Math.asin).
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Arco coseno de 1/2', enunciado: '¿Cuánto vale arccos(1/2), en radianes?',
      datos: [D2.def, D2.notablesG, D1.radian],
      figura: figR(RUEDA_X(0.5, { arcos: [ramaArco('cos')], alt: 'Rueda de radio 1 con la mitad de arriba en violeta y una recta turquesa vertical a 1/2 a la derecha del eje' })),
      solucion: [{ texto: 'Se busca el ángulo de la mitad de arriba con avance 1/2. Entre 0 y π es π/3:', ecuacion: [dI('cos'), '(π/3) = 1/2'] }],
      respuesta: ['arccos(1/2) = ', dH('π/3')] },
    { nivel: 1, titulo: 'Lo más a la izquierda', enunciado: '¿Cuánto vale arccos(−1), en radianes?',
      datos: [D2.def, 'cos π = −1.'],
      figura: figR(RUEDA_X(-1, { arcos: [ramaArco('cos')], alt: 'Rueda de radio 1 con la mitad de arriba en violeta y una recta turquesa que toca la rueda a la izquierda' })),
      solucion: [{ texto: 'El avance −1 se tiene solo con la canastilla lo más a la izquierda, a media vuelta:', ecuacion: [dI('cos'), ' π = −1'] }],
      respuesta: ['arccos(−1) = ', dH('π')] },
    { nivel: 1, titulo: 'Avance cero', enunciado: '¿Cuánto vale arccos(0)?',
      datos: [D2.def, D2.notablesG, D1.radian],
      solucion: [{ texto: 'El avance es 0 arriba y abajo del todo; de esos dos giros, solo π/2 está entre 0 y π:', ecuacion: [dI('cos'), '(π/2) = 0'] }],
      respuesta: ['arccos(0) = ', dH('π/2')] },
    { nivel: 1, titulo: 'Arco coseno de √2/2', enunciado: '¿Cuánto vale arccos(√2/2), en radianes?',
      datos: [D2.def, D2.notablesG, D1.radian],
      solucion: [{ texto: 'En la mitad de arriba, el ángulo con coseno √2/2 es π/4:', ecuacion: [dI('cos'), '(π/4) = √2/2'] }],
      respuesta: ['arccos(√2/2) = ', dH('π/4')] },
    { nivel: 1, titulo: 'Un avance imposible', enunciado: '¿Existe arccos(−2)?',
      datos: [D2.def, 'cos θ siempre está entre −1 y 1.'],
      figura: figR(RUEDA_X(-1.4, { arcos: [ramaArco('cos')], alt: 'Rueda de radio 1 y una recta turquesa vertical a la izquierda, fuera de la rueda' })),
      solucion: [{ texto: 'Ningún punto de una rueda de radio 1 se aparta más de 1 del eje: ningún ángulo tiene coseno −2.', ecuacion: ['−2 < −1'] }],
      respuesta: [neg('No existe'), ': −2 se sale de [−1; 1]'] },
    { nivel: 2, titulo: 'En grados, negativo', enunciado: '¿Cuánto vale arccos(−√3/2), en grados?',
      datos: ['arccos u es el ángulo entre 0° y 180° cuyo coseno es u.', 'cos 30° = √3/2.', 'cos(180° − θ) = −cos θ.'],
      figura: figR(RUEDA_X(-Math.sqrt(3) / 2, { arcos: [ramaArco('cos')], alt: 'Rueda de radio 1 con la mitad de arriba en violeta y una recta turquesa vertical cerca del borde izquierdo' })),
      solucion: [{ texto: 'Sin el signo, el ángulo con coseno √3/2 es 30°.' },
        { texto: 'Con avance negativo, el giro de la mitad de arriba queda a la izquierda: 180° menos 30°.', ecuacion: ['180° − 30° = 150°'] }],
      respuesta: ['arccos(−√3/2) = ', dH('150°')] },
    { nivel: 2, titulo: 'Avances opuestos', enunciado: 'Calcula arccos(−1/2) − arccos(1/2).',
      datos: [D2.def, D2.notables, D2.supl],
      solucion: [{ texto: 'Cada arco coseno sale de la mitad de arriba:', ecuacion: ['arccos(1/2) = π/3', SEP, 'arccos(−1/2) = 2π/3'] },
        { texto: 'Se restan:', ecuacion: ['2π/3 − π/3 = π/3'] }],
      respuesta: [dH('π/3')] },
    { nivel: 2, titulo: 'El complemento', enunciado: 'Si arcsen u = π/5, ¿cuánto vale arccos u?',
      datos: [D2.comp],
      solucion: [{ texto: 'El arco seno y el arco coseno del mismo número suman π/2:', ecuacion: ['arccos u = π/2 − π/5'] },
        { texto: 'Con denominador común:', ecuacion: ['5π/10 − 2π/10 = 3π/10'] }],
      respuesta: ['arccos u = ', dH('3π/10')] },
    { nivel: 2, titulo: 'La canastilla a la izquierda', enunciado: 'La canastilla de una rueda de radio 1 está arriba del eje, 1/2 a la izquierda de él. Un sensor usa el arco coseno del avance. ¿Qué giro informa?',
      datos: ['El avance a la derecha del eje es cos θ; a la izquierda es negativo.', 'arccos u es el ángulo entre 0° y 180° cuyo coseno es u.', 'cos 60° = 1/2.'],
      figura: figR(RUEDA_X(-0.5, { objeto: { tipo: 'rueda', r: 1, cabina: 120 }, alt: 'Rueda de la fortuna con una canastilla arriba del eje, a la izquierda, y una recta turquesa vertical a su altura' })),
      solucion: [{ texto: 'El avance es −1/2, porque está a la izquierda.' },
        { texto: 'En la mitad de arriba, el giro con avance −1/2 es 180° menos 60°:', ecuacion: ['arccos(−1/2) = 120°'] }],
      respuesta: [dH('120°'), ', es decir, ', dH('2π/3')] },
    { nivel: 2, titulo: '¿Puede ser negativo?', enunciado: '¿Puede arccos u ser un ángulo negativo, para algún u?',
      datos: [D2.def],
      figura: figR(RUEDA({ arcos: [ramaArco('cos')], alt: 'Rueda de radio 1 con la mitad de arriba en violeta' })),
      solucion: [{ texto: 'El arco coseno solo devuelve ángulos de la mitad de arriba, de 0 a π. Ninguno es negativo.' },
        { texto: 'Con u negativo, el ángulo pasa de π/2, pero sigue siendo positivo.' }],
      respuesta: [neg('No'), ': siempre queda entre 0 y π'] },
    { nivel: 3, titulo: 'Coseno y seno con signos', enunciado: 'Calcula E = arccos(−√2/2) + 2 · arcsen(−√2/2).',
      alternativas: ['5π/4', '−π/4', '3π/4', '−3π/4', 'π/4'],
      datos: [D2.def, D1.def, D2.notables, D2.supl],
      solucion: [{ texto: 'Cada inversa con su rama:', ecuacion: ['arccos(−√2/2) = 3π/4', SEP, 'arcsen(−√2/2) = −π/4'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = 3π/4 + 2 · (−π/4) = 3π/4 − 2π/4 = π/4'] },
        { texto: '5π/4 pone +π/4 en el arco seno: 3π/4 + π/2. −π/4 le quita el signo al arco coseno: π/4 − π/2. 3π/4 olvida el segundo término. −3π/4 usa −π/4 también para el arco coseno: −π/4 − π/2.' }],
      respuesta: [neg('E'), ': ', dH('π/4')] },
    { nivel: 3, titulo: 'El opuesto dentro', enunciado: 'Si arccos u = 2π/7, ¿cuánto vale arccos(−u)?',
      alternativas: ['−2π/7', '5π/7', '3π/14', '2π/7', '9π/7'],
      datos: [D2.def, D2.supl],
      solucion: [{ texto: 'Cambiar el signo de u lleva la canastilla al otro lado, en la mitad de arriba: el ángulo es lo que le falta a 2π/7 para llegar a π.', ecuacion: ['arccos(−u) = π − 2π/7 = 5π/7'] },
        { texto: '−2π/7 usa la regla del arco seno; 3π/14 resta de π/2; 2π/7 olvida el signo; 9π/7 suma π.' }],
      respuesta: [neg('B'), ': ', dH('5π/7')] },
    { nivel: 3, titulo: 'Seno igual a coseno', enunciado: 'Halla x si arcsen x = arccos x.',
      alternativas: ['π/4', '1/2', '√2/2', '√3/2', '1'],
      datos: [D2.comp, D2.senNot],
      solucion: [{ texto: 'Como los dos suman π/2 y son iguales, cada uno vale la mitad:', ecuacion: ['2 · arcsen x = π/2', SEP, 'arcsen x = π/4'] },
        { texto: 'Entonces x es el seno de π/4:', ecuacion: ['x = ', dO('sen'), '(π/4) = √2/2'] },
        { texto: 'π/4 es el ángulo, no el número x; 1/2 y √3/2 son los senos de π/6 y π/3; 1 toma la suma como π en vez de π/2.' }],
      respuesta: [neg('C'), ': x = √2/2'] },
    { nivel: 3, titulo: 'Sin calculadora', enunciado: 'Calcula E = arcsen(1/3) + arccos(1/3).',
      alternativas: ['π/2', 'π', '0', '2/3', 'π/3'],
      datos: [D2.comp],
      solucion: [{ texto: 'Ninguno de los dos es un ángulo notable, pero no hace falta calcularlos: el arco seno y el arco coseno del mismo número suman π/2.', ecuacion: ['E = π/2'] },
        { texto: 'π los cree suplementarios, como si sumaran media vuelta. 0 cree que los dos se anulan. 2/3 suma los números, 1/3 + 1/3, en vez de los ángulos. π/3 cambia 1/3 por 1/2 y da solo arccos(1/2).' }],
      respuesta: [neg('A'), ': ', dH('π/2')] },
    // Otros números que tri-25 de la prueba del curso (auditoría, 3 dic: el ejemplo era el mismo ítem, ya resuelto).
    { nivel: 3, titulo: 'Una resta que vale π/2', enunciado: 'Halla x si arccos x − arcsen x = π/2.',
      alternativas: ['1', '−1', 'π/2', '0'],
      datos: [D2.comp, D2.notables],
      solucion: [{ texto: 'Se cambia arcsen x por π/2 − arccos x:', ecuacion: ['arccos x − (π/2 − arccos x) = π/2'] },
        { texto: 'Se despeja el arco coseno:', ecuacion: ['2 · arccos x = π', SEP, 'arccos x = π/2'] },
        { texto: 'x es el coseno de π/2:', ecuacion: ['x = ', dI('cos'), '(π/2) = 0'] },
        { texto: '1 resta al revés y despeja el arco seno; −1 no divide entre 2; π/2 es el ángulo, no el número x:', ecuacion: ['1: arcsen x = π/2', SEP, '−1: arccos x = π'] }],
      respuesta: [neg('D'), ': x = 0'] },
  ];

  // «Ahora tú» de la idea 2: el valor (1), las dos propiedades (2) y una ecuación con inversas (3).
  const COS_U = ['1/2', '−1/2', '√2/2', '−√2/2', '√3/2', '−√3/2', '0', '−1'];
  function casoValorCos(rr) {
    const ut = rr.uno(COS_U), t = ARC.cos(U[ut]), ok = piG(t);
    return {
      pregunta: ['¿Cuánto vale arccos(', dU('cos', ut), '), en radianes?'],
      datos: [D2.def, D2.notablesG, D1.radian, D2.supl],
      opciones: opcionesFI(ok, [
        { id: 'neg', texto: U[ut] < 0 ? piG(-ARC.cos(-U[ut])) : null, error: 'IN2', siFuera: `El tamaño de π − ${piG(t)} está bien, pero el arco coseno no copia el signo como el arco seno: nunca da negativos.` },
        { id: 'otro', texto: Math.abs(t) > 1e-9 && t < 180 - 1e-9 ? piG(360 - t) : null, error: 'IN1', siFuera: `${piG(360 - t)} también tiene coseno ${ut}, pero está en la mitad de abajo; el arco coseno usa la de arriba.` },
        { id: 'sen', texto: piG(90 - t), error: 'IN7', siFuera: `Ese es el ángulo cuyo seno vale ${ut}: el arco seno. Los dos suman π/2, pero aquí se pide el coseno.` },
        { id: 'signo', texto: U[ut] < 0 ? piG(180 - t) : null, error: 'IN29', siFuera: `Es el arco coseno de ${exactoDe(-U[ut])}: con avance negativo, el giro pasa de π/2.` },
        { id: 'vuelta', texto: piG(t + 180), error: 'IN1', siFuera: `${piG(t + 180)} tiene el coseno opuesto, ${exactoDe(-U[ut])}, y además está fuera de la mitad de arriba.` },
      ]),
      solucion: { texto: 'Se busca el ángulo de la mitad de arriba, entre 0 y π, con ese coseno.', ecuacion: ['arccos(', dU('cos', ut), ') = ', dH(ok)] },
    };
  }
  const QS = [5, 7, 8, 9, 10, 12];
  function casoPropiedad(rr) {
    const q = rr.uno(QS);
    let p; do { p = rr.ent(1, q - 1); } while (mcd(p, q) !== 1 || 2 * p >= q);
    if (rr() < 0.5) {
      const ok = piQ(q - 2 * p, 2 * q);
      return {
        pregunta: [`Si arcsen `, dU('sen'), ` = ${piQ(p, q)}, ¿cuánto vale arccos `, dU('cos'), '?'],
        datos: [D2.comp],
        opciones: opcionesFI(ok, [
          { id: 'igual', texto: piQ(p, q), error: 'IN13', siFuera: 'Los dos son ángulos del mismo número, pero no son iguales: el arco seno y el arco coseno se reparten π/2.' },
          { id: 'supl', texto: piQ(q - p, q), error: 'IN11', siFuera: `Restar de algo está bien, pero suman π/2, no π. Con π sale ${piQ(q - p, q)}.` },
          { id: 'opuesto', texto: piQ(-p, q), error: 'IN12', siFuera: 'Los dos ángulos no son opuestos: suman π/2, y el arco coseno nunca es negativo.' },
          { id: 'doble', texto: piQ(q + 2 * p, 2 * q), error: 'INV-SUMA', siFuera: `Usar π/2 está bien, pero hay que restarle ${piQ(p, q)}, no sumárselo.` },
        ]),
        solucion: { texto: 'El arco seno y el arco coseno del mismo número suman π/2.', ecuacion: [`arccos u = π/2 − ${piQ(p, q)} = `, dH(ok)] },
      };
    }
    const ok = piQ(q - p, q);
    return {
      pregunta: [`Si arccos `, dU('cos'), ` = ${piQ(p, q)}, ¿cuánto vale arccos(−`, dU('cos'), ')?'],
      datos: [D2.def, D2.supl],
      opciones: opcionesFI(ok, [
        { id: 'neg', texto: piQ(-p, q), error: 'IN2', siFuera: 'Copiar el signo sirve en el arco seno, pero el arco coseno nunca es negativo: el ángulo pasa al otro lado de la mitad de arriba.' },
        { id: 'igual', texto: piQ(p, q), error: 'IN29', siFuera: 'El tamaño de partida está bien, pero con −u la canastilla está del otro lado: el ángulo cambia.' },
        { id: 'comp', texto: piQ(q - 2 * p, 2 * q), error: 'IN7', siFuera: `Restar está bien, pero de π, no de π/2: π/2 − ${piQ(p, q)} es el arco seno de u.` },
        { id: 'mas', texto: piQ(q + p, q), error: 'IN1', siFuera: `Ese ángulo pasa de π: está en la mitad de abajo, que el arco coseno no usa.` },
      ]),
      solucion: { texto: 'Con −u, el giro de la mitad de arriba es lo que le falta al de u para llegar a π.', ecuacion: [`arccos(−u) = π − ${piQ(p, q)} = `, dH(ok)] },
    };
  }
  // Ecuaciones con arcsen x y arccos x: cada forma da el valor S de arcsen x (en grados) con la propiedad, y el que
  // saldría si se tomara la suma como π (IN11).
  const FORMAS2 = {
    A: m => ({ txt: [`${m === 1 ? '' : m + ' · '}arcsen x = arccos x`], S: 90 / (m + 1), S11: 180 / (m + 1) }),
    B: m => ({ txt: [`arcsen x = ${m === 1 ? '' : m + ' · '}arccos x`], S: 90 * m / (m + 1), S11: 180 * m / (m + 1) }),
    C: r => ({ txt: [`arcsen x − arccos x = ${piG(r)}`], S: (r + 90) / 2, S11: (r + 180) / 2 }),
    D: c => ({ txt: [`arcsen x + 2 · arccos x = ${piG(c)}`], S: 180 - c, S11: 360 - c }),
    E: r => ({ txt: [`arccos x − arcsen x = ${piG(r)}`], S: (90 - r) / 2, S11: (180 - r) / 2 }),
  };
  const CASOS2 = [['A', 1], ['A', 2], ['B', 1], ['B', 2], ['C', 30], ['C', -30], ['C', 90], ['C', -90], ['C', 0], ['D', 150], ['D', 120], ['D', 135], ['D', 180], ['E', 30], ['E', -30], ['E', 90], ['E', 150], ['E', 210]];
  function ecuacion2(forma, k) {
    const F = FORMAS2[forma](k), x = Math.sin(rad(F.S)), xt = exactoDe(x);
    const x11 = Math.abs(F.S11) <= 90 + 1e-9 ? exactoDe(Math.sin(rad(F.S11))) : null;
    return { F, x, xt, x11, cosT: exactoDe(Math.cos(rad(F.S))) };
  }
  function casoEcuacion2(rr) {
    // Fuera A1 (un ejemplo) y E30 y C30, que son tri-25 de la prueba del curso (auditoría, 3 dic).
    const [forma, k] = rr.uno(CASOS2.filter(([f, kk]) => !(f === 'A' && kk === 1) && !((f === 'E' || f === 'C') && kk === 30)));
    const { F, xt, x11, cosT } = ecuacion2(forma, k);
    return {
      pregunta: ['Halla x si ', ...F.txt, '.'],
      datos: [D2.comp, D2.senNot],
      opciones: opcionesFI(xt, [
        { id: 'angulo', texto: piG(F.S), error: 'INV-ANGULO-POR-X', siFuera: `Despejar el arco seno está bien: vale ${piG(F.S)}. Pero eso es un ángulo; x es su seno.` },
        { id: 'cos', texto: cosT !== xt ? cosT : null, error: 'IN7', siFuera: `El ángulo ${piG(F.S)} está bien, pero x es su seno, no su coseno.` },
        { id: 'pi', texto: x11 !== xt ? x11 : null, error: 'IN11', siFuera: 'Reemplazar una inversa por la otra está bien, pero arcsen x + arccos x vale π/2, no π.' },
        { id: 'signo', texto: xt !== '0' ? exactoDe(-Math.sin(rad(F.S))) : null, error: 'IN29', siFuera: `El tamaño está bien, pero el arco seno vale ${piG(F.S)}${F.S >= 0 ? ', que es positivo: x también lo es' : ', negativo: x también lo es'}.` },
      ]),
      solucion: { texto: 'Se cambia arccos x por π/2 − arcsen x, se despeja el arco seno y x es su seno.', ecuacion: [`arcsen x = ${piG(F.S)}`, SEP, `x = ${xt}`] },
    };
  }
  const RES2 = [['C', -90], ['D', 150], ['B', 2], ['E', 150], ['C', -30], ['D', 120], ['B', 1], ['A', 2]];
  function resuelveEcuacion2(forma, k) {
    const { F, xt } = ecuacion2(forma, k);
    return {
      enunciado: ['Halla x si ', ...F.txt, '.'],
      datos: [D2.comp, D2.senNot],
      pasos: [
        { tipo: 'pide', texto: ['Piden el número x. En la ecuación aparecen su arco seno y su arco coseno.'] },
        { tipo: 'datos', texto: ['Para el mismo x, los dos ángulos se reparten π/2: conociendo uno, se conoce el otro.'] },
        { tipo: 'regla', texto: ['Se reemplaza el arco coseno por π/2 menos el arco seno, y queda una ecuación con una sola incógnita: arcsen x.'], ecuacion: ['arccos x = π/2 − arcsen x'] },
        { tipo: 'cuentas', texto: ['Se despeja el arco seno; x es el seno de ese ángulo:'], ecuacion: [`arcsen x = ${piG(F.S)}`, SEP, `x = `, dO('sen'), `(${piG(F.S)}) = ${xt}`] },
        { tipo: 'sentido', texto: [`Se comprueba: ${piG(F.S)} está entre −π/2 y π/2, y su arco coseno es ${piG(90 - F.S)}; con esos dos valores la ecuación se cumple.`] },
      ],
      respuesta: ['x = ', dO(xt)],
    };
  }

  // «En el mundo» de la idea 2: el ángulo entre dos direcciones en un videojuego.
  const MUNDO2 = {
    hecho: 'El ángulo entre dos direcciones no dice el sentido',
    parrafos: [
      'Los programas que mueven personajes en un videojuego necesitan saber cuánto debe girar uno para mirar a otro. Con las dos direcciones, dibujadas como flechas de largo 1, sacan un número u, el coseno del ángulo entre ellas, y le aplican el arco coseno.',
      ['El arco coseno devuelve un giro de la mitad de arriba:',
        { linea: ['0 ≤ arccos ', dI('u'), ' ≤ π'] },
        'Por eso el resultado nunca pasa de media vuelta y no dice si hay que girar a la izquierda o a la derecha. Esos programas traen otra función aparte para saber el sentido.'],
    ],
    pregunta: {
      texto: 'Si el coseno del ángulo entre las dos direcciones es −√3/2, ¿qué giro da el programa?',
      opciones: [
        { id: 'c', texto: '150°', correcta: true },
        { id: 'neg', texto: '−30°', error: 'IN2', siFuera: 'Es cierto que 30° es el ángulo de referencia, pero el arco coseno no copia el signo: nunca da giros negativos.' },
        { id: 'otro', texto: '210°', error: 'IN1', siFuera: 'Es cierto que 210° tiene coseno −√3/2, pero pasa de media vuelta: el programa nunca lo da.' },
      ],
      porque: 'El arco coseno de −√3/2 es el giro de la mitad de arriba con ese coseno: media vuelta menos 30°, o sea 150°.',
    },
    fuente: 'Unity, referencia de programación: «Vector3.Angle» (ángulo sin signo, de 0° a 180°) y «Vector3.SignedAngle».',
  };

  const arcoCoseno = {
    id: 'tres-ramas',
    titulo: 'Arco coseno: el avance',
    pregunta: '¿Qué tramo de giros usa el arco coseno?',
    temas: ['Arco seno, arco coseno y arco tangente', 'Propiedades'],
    pieza: 'trig-pos',
    aprendizaje: 'arccos u es el ángulo entre 0 y π cuyo coseno es u; arccos(−u) = π − arccos u y arcsen u + arccos u = π/2.',
    actividad: 'Girar la canastilla en la mitad derecha y comparar sus avances.',
    lee: {
      tarjetas: [
        { titulo: 'El avance', texto: ['La misma rueda de radio 1. Además de la altura, la canastilla tiene un avance: cuánto se aparta a la derecha del eje. Es cos θ, y a la izquierda es negativo.'],
          pieza: 'trig-pos', dibujo: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 50 }, arcos: [giro(50, { rotulo: undefined })], segmentos: [avance(50)], puntos: [P_(50, { color: 'h', rotulo: 'P: 50°', lado: 'ne' })], alt: 'Rueda de la fortuna de radio 1: la canastilla giró 50°; un trazo turquesa marca su avance a la derecha del eje' }), estado: {} } },
        { titulo: 'Otra inversa', texto: 'Ahora solo se conoce el avance de P y se quiere el giro. Esa inversa es el arco coseno, arccos: recibe un avance, de −1 a 1, y devuelve un ángulo.' },
        { titulo: 'Qué mirar al jugar', texto: 'La rama violeta es la del arco seno, de −90° a 90°. Gira la canastilla dentro de ella y mira si dos giros pueden tener el mismo avance.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Prueba la rama del arco seno con el avance de la canastilla P. ¿Cada avance le da un solo giro?',
      mision: {
        texto: ['Busca un giro ', TH, ' negativo con avance 1/2.'],
        logrado: val => val.g === -60,
        bien: 'Listo: −60° y 60° tienen el mismo avance, 1/2. Aquí los avances se repiten.',
      },
      voz: '¿Qué giros dejan la canastilla con el mismo avance?',
      leyenda: [
        { s: TH, t: 'el giro de la canastilla P' },
        { s: dI('cos θ'), t: 'avance de P a la derecha del eje' },
        { s: dF('rama'), t: 'la del arco seno, de −90° a 90°' },
        { s: dI('punteada'), t: 'avance 1/2, el de la misión' },
        { s: 'P', t: 'la canastilla' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: -90, max: 90, paso: 15, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: avance2(val.g), estado: {} }),
      lectura: val => lectura2(val.g),
      minimo: 3,
    },
    predice: {
      pregunta: 'En la mitad derecha los avances se repiten. ¿Qué tramo de media vuelta le sirve al arco coseno para que cada avance de −1 a 1 salga una sola vez?',
      datos: ['El avance va de −1, lo más a la izquierda, a 1, lo más a la derecha.', 'Un giro de 0° deja la canastilla lo más a la derecha.'],
      voz: 'Piensa dónde está la canastilla al empezar y a media vuelta.',
      opciones: [
        { id: 'c', texto: 'De 0° a 180°', correcta: true },
        { id: 'seno', texto: 'De −90° a 90°, el mismo del arco seno', error: 'IN2', siFuera: 'Ese tramo sirve para las alturas, pero en él 60° y −60° tienen el mismo avance, como viste. Para el avance hace falta otro.' },
        { id: 'agudo', texto: 'De 0° a 90°', error: 'INV-AGUDO', siFuera: 'En ese tramo ningún avance se repite, pero solo llega a los positivos: le faltan los avances de la izquierda.' },
        { id: 'izq', texto: 'De 90° a 270°', error: 'IN17', siFuera: 'Es media vuelta, pero queda a la izquierda: ahí los avances se repiten arriba y abajo, y faltan los positivos.' },
      ],
      dibujo: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 0 }, alt: 'Rueda de la fortuna de radio 1 con la canastilla lo más a la derecha, en 0°' }), estado: {} },
      revelar: { datos: RUEDA({ arcos: [ramaArco('cos')], puntos: [P_(0, { color: 'i', rotulo: 'avance 1' }), P_(180, { color: 'i', rotulo: 'avance −1', lado: 'no' })], alt: 'La mitad de arriba en violeta: de 0°, con avance 1, a 180°, con avance −1' }), estado: {} },
      coincide: 'Coincide: en la mitad de arriba la canastilla va de un lado al otro y pasa una vez por cada avance.',
      noCoincide: 'Revisemos: en la mitad de arriba la canastilla va del avance 1 al −1 sin volver atrás.',
    },
    mira: {
      haz: ['Corta en el avance −1/2', 'Quédate con el de arriba', 'Prueba el avance opuesto', 'Suma los dos arcos'],
      pieza: 'trig-pos',
      datos: RUEDA({
        arcos: [ramaArco('cos', { desde: 1 }), giro(120, { desde: 3, rotulo: undefined }), giro(60, { desde: 4, r: 0.52, rotulo: undefined }), { de: 60, a: 90, r: 0.75, espiral: 0, flecha: false, color: 'o', desde: 5 }],
        rectas: [{ x: -0.5, color: 'i', desde: 2 }, { x: 0.5, color: 'i', desde: 4 }],
        puntos: [P_(120, { color: 'h', rotulo: '120°', lado: 'no', desde: 3 }), P_(240, { abierto: true, desde: 2 }), P_(60, { color: 'h', rotulo: '60°', lado: 'ne', desde: 4 })],
        alt: 'La mitad de arriba en violeta; el avance −1/2 da 120° en la rama y 240° fuera; el avance 1/2 da 60°, y de 60° a 90° faltan 30°',
      }),
      voz: 'Arriba, cada avance una sola vez.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El arco coseno usa la mitad de arriba: ahí la canastilla va del avance 1 al −1 y pasa una vez por cada uno.', ecuacion: ['0 ≤ ', TH, ' ≤ π'] },
        { estado: { corte: 2 }, texto: 'El avance −1/2 corta la rueda en dos puntos: uno arriba y otro abajo, en 240°.', ecuacion: [dI('cos'), ' ', TH, ' = −1/2'] },
        { estado: { corte: 3 }, texto: 'En la mitad de arriba queda 120°, que en radianes es 2π/3. Un avance negativo da un giro mayor que π/2, nunca un giro negativo.', ecuacion: ['arccos(−1/2) = ', dH('2π/3')] },
        { estado: { corte: 4 }, texto: 'El avance opuesto, 1/2, da 60°: los dos giros suman media vuelta.', ecuacion: ['arccos(−', dI('u'), ') = π − arccos ', dI('u')] },
        { estado: { corte: 5 }, texto: 'De 60° a 90° faltan 30°, y 30° es el arco seno de 1/2: el arco seno y el arco coseno del mismo número suman π/2.', ecuacion: ['arcsen ', dI('u'), ' + arccos ', dI('u'), ' = π/2'] },
      ],
    },
    regla: {
      texto: 'El arco coseno usa la mitad de arriba: arccos u es el ángulo θ entre 0 y π, de 0° a 180°, cuyo coseno vale u. Nunca es negativo: con u negativo, el ángulo es lo que le falta al de −u para llegar a π. El arco seno y el arco coseno de un mismo número suman π/2.',
      ecuacion: [TH, ' = arccos ', dI('u'), '  ⟺  ', dI('cos'), ' ', TH, ' = ', dI('u'), SEP, 'con 0 ≤ ', TH, ' ≤ π', SEP, 'arccos(−', dI('u'), ') = π − arccos ', dI('u'), SEP, 'arcsen ', dI('u'), ' + arccos ', dI('u'), ' = π/2'],   // u en turquesa en toda la regla: un color por variable
      condicion: 'u está entre −1 y 1, bordes incluidos, como en el arco seno; fuera de ese tramo ningún ángulo tiene ese coseno.',
      voz: 'Un avance, un solo giro: el de la mitad de arriba.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ arcos: [ramaArco('cos'), giro(60, { rotulo: undefined }), giro(120, { r: 0.55, rotulo: undefined })], rectas: [{ x: 0.5, color: 'i' }, { x: -0.5, color: 'i' }], puntos: [P_(60, { color: 'h', rotulo: '60°', lado: 'ne' }), P_(120, { color: 'h', rotulo: '120°', lado: 'no' })],
        alt: 'La rama del arco coseno, de 0° a 180°, en violeta; los avances 1/2 y −1/2 dan 60° y 120°' }), estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveEcuacion2(...RES2[((sem % RES2.length) + RES2.length) % RES2.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'El arco coseno nunca es negativo: mira la mitad de arriba.',
      generar(sem) { return sinRepetir([casoValorCos, casoPropiedad, casoEcuacion2][((sem % 3) + 3) % 3], sem, arcoCoseno); },
    },
  };

  // ======================= Idea 3: arco tangente, la luz en la pared =======================
  // Cambia: el giro θ de la lámpara, de −180° a 180°. · Permanece: la pared a 1 m. · Progresa: la mancha de luz T y su
  // altura con signo. · Se reserva: qué giros devuelve el arco tangente (la predicción). · Debe verse: que dos giros
  // opuestos (θ y θ ± 180°) ponen la mancha en el mismo sitio, y que con el haz paralelo a la pared no hay mancha.
  const VL = { x: [-1.5, 1.8], y: [-2.3, 2.3] };
  // La recta de los dos haces, recortada a la ventana sin cambiar su dirección.
  function haces(g, v = VL, extra = {}) {
    const c = Math.cos(rad(g)), s = Math.sin(rad(g));
    const cabe = sg => { let l = 8; for (const [lo, hi, d] of [[v.x[0], v.x[1], c], [v.y[0], v.y[1], s]]) if (Math.abs(d) > 1e-9) l = Math.min(l, (sg * d > 0 ? hi : lo) / (sg * d)); return Math.max(0, l - 0.03); };
    return Object.assign({ de: [-cabe(-1) * c, -cabe(-1) * s], a: [cabe(1) * c, cabe(1) * s], grosor: 'contorno', discontinua: true }, extra);
  }
  const tanG = g => (Math.abs(Math.cos(rad(g))) < 1e-9 ? NaN : Math.tan(rad(g)));
  function lampara3(g, o = {}) {
    const t = tanG(g), seg = [haces(g)], pts = [];
    if (Number.isFinite(t) && Math.abs(t) <= VL.y[1] - 0.15) {
      if (Math.abs(t) > 0.05) seg.push({ de: [1, 0], a: [1, t], color: 'o' });
      pts.push({ x: 1, y: t, color: 'o', rotulo: 'T', lado: t >= 0 ? 'ne' : 'se' });
    }
    return Object.assign({ ventana: VL, nombres: ['', ''], objeto: { tipo: 'pared', paredes: ['x'], lampara: g },
      arcos: g ? [giro(g, { r: 0.42 })] : [], segmentos: seg, puntos: pts,
      alt: `Lámpara de dos haces vista desde arriba, a 1 m de una pared, girada ${GR(g)}; ${Number.isFinite(t) ? `la mancha T queda ${valTxt(Math.abs(t))} m ${t >= 0 ? 'arriba' : 'abajo'} del centro de la pared` : 'el haz va paralelo a la pared y no hay mancha'}` }, o);
  }
  function lectura3(g) {
    const t = tanG(g);
    if (!Number.isFinite(t)) return ['Haz paralelo a la pared: no hay mancha'];
    const v = exactoDe(t) || fx(t), igual = exactoDe(t) ? ' = ' : ' ≈ ';
    if (Math.abs(t) < 1e-9) return [dO('tan'), `(${GR(g)}) = 0: T está frente a la lámpara`];
    return [dO('tan'), `(${GR(g)})${igual}${v}: T a ${exactoDe(Math.abs(t)) || fx(Math.abs(t))} m ${t > 0 ? 'arriba' : 'abajo'}`];
  }
  const D3 = {
    def: 'arctan u es el ángulo mayor que −π/2 y menor que π/2 cuya tangente es u.',
    notables: 'tan(π/6) = √3/3; tan(π/4) = 1; tan(π/3) = √3.',
    notablesG: 'tan 30° = √3/3; tan 45° = 1; tan 60° = √3.',
    signo: 'tan(−θ) = −tan θ.',
  };
  // La lámpara apunta a la mancha (lector en frío, 3 dic: con la lámpara horizontal y T 1 m más abajo, el haz no llegaba a T).
  const LAMP_U = (u, extra = {}) => Object.assign({ ventana: VL, nombres: ['', ''], objeto: { tipo: 'pared', paredes: ['x'], lampara: deg(Math.atan(u)) },
    puntos: Math.abs(u) <= 2.15 ? [{ x: 1, y: u, color: 'o', rotulo: 'T' }] : [], segmentos: Math.abs(u) <= 2.15 && Math.abs(u) > 0.05 ? [{ de: [1, 0], a: [1, u], color: 'o' }] : [] }, extra);
  // Ejemplos de la idea 3 (cuentas rehechas aparte, con Math.atan).
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Arco tangente de 1', enunciado: '¿Cuánto vale arctan(1), en radianes?',
      datos: [D3.def, D3.notablesG, D1.radian],
      figura: figC(LAMP_U(1, { alt: 'Lámpara a 1 m de una pared, apuntando a la mancha T, a 1 m sobre el centro de la pared' })),
      solucion: [{ texto: 'Se busca el giro de la rama con tangente 1: el haz que sube 1 m en 1 m de avance.', ecuacion: [dO('tan'), '(π/4) = 1'] }],
      respuesta: ['arctan(1) = ', dH('π/4')] },
    { nivel: 1, titulo: 'Una tangente negativa', enunciado: '¿Cuánto vale arctan(−√3), en radianes?',
      datos: [D3.def, D3.notablesG, D1.radian, D3.signo],
      figura: figC(LAMP_U(-Math.sqrt(3), { alt: 'Lámpara a 1 m de una pared y la mancha T debajo del centro de la pared' })),
      solucion: [{ texto: 'El ángulo con tangente √3 es π/3; con el signo menos, el de la rama queda debajo del eje:', ecuacion: [dO('tan'), '(−π/3) = −√3'] }],
      respuesta: ['arctan(−√3) = ', dH('−π/3')] },
    { nivel: 1, titulo: 'Tangente cero', enunciado: '¿Cuánto vale arctan(0)?',
      datos: [D3.def],
      solucion: [{ texto: 'La tangente vale 0 en 0 y en π; de los dos, solo 0 está entre −π/2 y π/2:', ecuacion: [dO('tan'), ' 0 = 0'] }],
      respuesta: ['arctan(0) = ', dH('0')] },
    { nivel: 1, titulo: 'Arco tangente de √3/3', enunciado: '¿Cuánto vale arctan(√3/3), en radianes?',
      datos: [D3.def, D3.notablesG, D1.radian],
      solucion: [{ texto: 'En la rama, el ángulo con tangente √3/3 es π/6:', ecuacion: [dO('tan'), '(π/6) = √3/3'] }],
      respuesta: ['arctan(√3/3) = ', dH('π/6')] },
    { nivel: 1, titulo: 'Un número muy grande', enunciado: '¿Existe arctan(1000)?',
      datos: [D3.def, 'La tangente toma todos los valores reales.'],
      solucion: [{ texto: 'Sí: la tangente toma cualquier número, así que hay un ángulo de la rama con tangente 1000. Está muy cerca de π/2, sin llegar.' }],
      respuesta: [neg('Sí'), ': un ángulo un poco menor que π/2'] },
    { nivel: 2, titulo: 'En grados, negativo', enunciado: '¿Cuánto vale arctan(−1), en grados?',
      datos: ['arctan u es el ángulo mayor que −90° y menor que 90° cuya tangente es u.', 'tan 45° = 1.', 'tan(−θ) = −tan θ.'],
      figura: figC(LAMP_U(-1, { alt: 'Lámpara a 1 m de una pared y la mancha T a 1 m debajo del centro' })),
      solucion: [{ texto: 'Sin el signo, el ángulo con tangente 1 es 45°.' }, { texto: 'La tangente es negativa: el ángulo de la rama queda debajo del eje.', ecuacion: [dO('tan'), '(−45°) = −1'] }],
      respuesta: ['arctan(−1) = ', dH('−45°')] },
    { nivel: 2, titulo: 'Dos manchas opuestas', enunciado: 'Calcula arctan(√3) + arctan(−√3).',
      datos: [D3.def, D3.notables, D3.signo],
      solucion: [{ texto: 'Cada arco tangente sale de la rama:', ecuacion: ['arctan(√3) = π/3', SEP, 'arctan(−√3) = −π/3'] },
        { texto: 'Son opuestos y se anulan:', ecuacion: ['π/3 + (−π/3) = 0'] }],
      respuesta: [dH('0')] },
    { nivel: 2, titulo: 'La mancha baja', enunciado: 'Una lámpara está a 1 m de una pared. Su mancha queda 1 m debajo del punto de la pared que tiene enfrente. ¿Qué giro da el arco tangente?',
      datos: ['La mancha queda a tan θ metros del punto de enfrente; debajo, es negativa.', 'arctan u es el ángulo mayor que −90° y menor que 90° cuya tangente es u.', 'tan 45° = 1.'],
      figura: figC(LAMP_U(-1, { alt: 'Lámpara a 1 m de una pared y la mancha T a 1 m debajo del punto de enfrente' })),
      solucion: [{ texto: 'La mancha está a −1 m. En la rama, el ángulo con tangente −1 es −45°:', ecuacion: ['arctan(−1) = −45°'] },
        { texto: 'El haz de atrás con 135° da en el mismo punto, pero 135° no es de la rama.' }],
      respuesta: [dH('−45°'), ', es decir, ', dH('−π/4')] },
    { nivel: 2, titulo: 'Una resta', enunciado: 'Calcula arctan(√3) − arctan(−1), en radianes.',
      datos: [D3.def, D3.notables, D3.signo],
      solucion: [{ texto: 'Primero cada arco tangente:', ecuacion: ['arctan(√3) = π/3', SEP, 'arctan(−1) = −π/4'] },
        { texto: 'Restar un negativo es sumar:', ecuacion: ['π/3 + π/4 = 4π/12 + 3π/12 = 7π/12'] }],
      respuesta: [dH('7π/12')] },
    { nivel: 2, titulo: '¿Puede valer π/2?', enunciado: '¿Puede arctan u valer π/2 para algún número u?',
      datos: [D3.def, 'tan(π/2) no existe.'],
      figura: figC(LAMP_U(5, { objeto: { tipo: 'pared', paredes: ['x'], lampara: 90 }, segmentos: [haces(90)], alt: 'Lámpara a 1 m de una pared con el haz paralelo a la pared: no hay mancha' })),
      solucion: [{ texto: 'Con un giro de π/2 el haz va paralelo a la pared y no hay mancha: la tangente no existe.' },
        { texto: 'Por eso el arco tangente nunca devuelve π/2; se le acerca cuanto se quiera con números grandes.' }],
      respuesta: [neg('No'), ': la rama no incluye ±π/2'] },
    { nivel: 3, titulo: 'Tres inversas', enunciado: 'Calcula E = arctan(−1) + arccos(−1/2).',
      alternativas: ['11π/12', '5π/12', '−5π/12', '13π/12', 'π/12'],
      datos: [D3.def, D2.def, D3.notables, D2.notables, D2.supl],
      solucion: [{ texto: 'Cada inversa con su rama:', ecuacion: ['arctan(−1) = −π/4', SEP, 'arccos(−1/2) = 2π/3'] },
        { texto: 'Se suman:', ecuacion: ['E = −3π/12 + 8π/12 = 5π/12'] },
        { texto: '11π/12 olvida el signo de la tangente: π/4 + 2π/3. −5π/12 cambia el signo de los dos: π/4 − 2π/3. 13π/12 usa 4π/3 para el arco coseno: −π/4 + 4π/3. π/12 toma π/3 para el arco coseno: −π/4 + π/3.' }],
      respuesta: [neg('B'), ': ', dH('5π/12')] },
    { nivel: 3, titulo: 'Doble y resta', enunciado: 'Calcula E = 2 · arctan(√3/3) − arcsen(−1/2).',
      alternativas: ['π/6', '0', '5π/6', 'π/2', '−5π/6'],
      datos: [D3.def, D1.def, D3.notables, D1.notables],
      solucion: [{ texto: 'Cada inversa:', ecuacion: ['arctan(√3/3) = π/6', SEP, 'arcsen(−1/2) = −π/6'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = 2 · π/6 − (−π/6) = 2π/6 + π/6 = π/2'] },
        { texto: 'π/6 resta sin cambiar el signo: π/3 − π/6. 0 olvida el 2 y resta: π/6 − π/6. 5π/6 usa π/3, la de √3, para la tangente: 2π/3 + π/6. −5π/6 usa 7π/6 para el arco seno: π/3 − 7π/6.' }],
      respuesta: [neg('D'), ': ', dH('π/2')] },
    { nivel: 3, titulo: 'Lámpara a 3 m', enunciado: 'Una lámpara está a 3 m de una pared y su mancha queda 3√3 m sobre el punto de enfrente. ¿Qué giro da el arco tangente?',
      alternativas: ['π/3', 'π/6', '4π/3', '√3', '2π/3'],
      datos: ['La altura de la mancha entre la distancia a la pared es tan θ.', D3.def, D3.notables],
      figura: figC(LAMP_U(Math.sqrt(3), { alt: 'Lámpara frente a una pared y la mancha T arriba; el dibujo no está a escala' })),
      solucion: [{ texto: 'La tangente del giro es la altura entre la distancia:', ecuacion: ['3√3 / 3 = √3'] },
        { texto: 'En la rama, el ángulo con tangente √3 es π/3:', ecuacion: ['arctan(√3) = π/3'] },
        { texto: 'π/6 invierte la división; 4π/3 es el haz de atrás, fuera de la rama; √3 es la tangente, no el ángulo; 2π/3 tiene tangente −√3.' }],
      respuesta: [neg('A'), ': ', dH('π/3')] },
    { nivel: 3, titulo: 'Despeja el número', enunciado: 'Halla u si arctan(2u − 1) = −π/4.',
      alternativas: ['−1/2', '1/2', '1', '0', '−π/8'],
      datos: [D3.def, D3.notables, D3.signo],
      solucion: [{ texto: 'Si el arco tangente de algo es −π/4, ese algo es la tangente de −π/4:', ecuacion: ['2u − 1 = ', dO('tan'), '(−π/4) = −1'] },
        { texto: 'Se despeja:', ecuacion: ['2u = 0', SEP, 'u = 0'] },
        { texto: '−1/2 olvida el −1; 1/2 olvida el −1 y el signo de la tangente; 1 olvida el signo; −π/8 usa el ángulo en vez de la tangente y olvida el −1:', ecuacion: ['−1/2: 2u = −1', SEP, '1/2: 2u = 1', SEP, '1: 2u − 1 = 1', SEP, '−π/8: 2u = −π/4'] }],
      respuesta: [neg('D'), ': ', dO('u'), ' = 0'] },
    { nivel: 3, titulo: 'El ángulo que no sale', enunciado: '¿Cuál de estos ángulos no puede ser el valor de arctan u, para ningún u?',
      alternativas: ['−π/3', 'π/4', '2π/5', 'π/2', '−5π/12'],
      datos: [D3.def],
      solucion: [{ texto: 'El arco tangente devuelve ángulos mayores que −π/2 y menores que π/2, sin los bordes.' },
        { texto: 'π/2 es un borde: ahí el haz va paralelo a la pared y la tangente no existe.' },
        { texto: '−π/3, π/4, 2π/5 y −5π/12 sí están adentro.' }],
      respuesta: [neg('D'), ': ', dH('π/2')] },
  ];

  // «Ahora tú» de la idea 3: el valor (1), qué ángulo puede devolver (2) y una suma de tres inversas (3).
  const TAN_U = ['1', '−1', '√3', '−√3', '√3/3', '−√3/3'];
  function casoValorTan(rr) {
    const ut = rr.uno(TAN_U), t = ARC.tan(U[ut]), ok = piG(t);
    return {
      pregunta: ['¿Cuánto vale arctan(', dU('tan', ut), '), en radianes?'],
      datos: [D3.def, D3.notablesG, D1.radian, D3.signo],
      opciones: opcionesFI(ok, [
        { id: 'atras', texto: piG(t + 180), error: 'IN1', siFuera: `${piG(t + 180)} también tiene tangente ${ut}: es el haz de atrás. Pero pasa de π/2: no es de la rama.` },
        { id: 'vuelta', texto: t < 0 ? piG(t + 360) : null, error: 'IN4', siFuera: `Es el mismo giro con una vuelta más. Tiene tangente ${ut}, pero pasa de π/2.` },
        { id: 'signo', texto: piG(-t), error: 'IN29', siFuera: `El tamaño está bien, pero la tangente de ${piG(-t)} es ${exactoDe(-U[ut])}: el signo de u pasa al ángulo.` },
        { id: 'cot', texto: piG(90 - t), error: 'IN26', siFuera: `Ese es el ángulo cuya cotangente vale ${ut}. Aquí se pide la tangente.` },
      ]),
      solucion: { texto: 'Se busca el ángulo entre −π/2 y π/2, sin los bordes, con esa tangente.', ecuacion: ['arctan(', dU('tan', ut), ') = ', dH(ok)] },
    };
  }
  const DENTRO_TAN = ['−2π/5', 'π/3', '−π/12', '5π/12', '−π/4', '3π/8'];
  const FUERA_TAN = [['π/2', 'IN18', 'Es el borde de la rama: con ese giro el haz va paralelo a la pared y no hay tangente.'],
    ['−π/2', 'IN18', 'Es el borde de abajo: con ese giro el haz va paralelo a la pared y no hay tangente.'],
    ['3π/4', 'IN26', 'Ese ángulo está en la rama del arco cotangente, entre 0 y π; el arco tangente no pasa de π/2.'],
    ['5π/6', 'IN26', 'Está entre 0 y π, la rama de otra inversa; el arco tangente no pasa de π/2.'],
    ['5π/4', 'IN1', 'Es el giro del haz de atrás: tiene la misma tangente que π/4, y el arco tangente devuelve π/4.'],
    ['2π/3', 'IN1', 'Tiene tangente −√3, pero el arco tangente de −√3 es −π/3: 2π/3 está fuera de la rama.']];
  function casoPuedeTan(rr) {
    const ok = rr.uno(DENTRO_TAN), malos = [];
    while (malos.length < 3) { const m = rr.uno(FUERA_TAN); if (!malos.includes(m)) malos.push(m); }
    return {
      pregunta: ['¿Cuál de estos ángulos puede ser el valor de arctan ', dU('tan'), ' para algún número ', dU('tan'), '?'],
      datos: [D3.def],
      opciones: opcionesFI(ok, malos.map(([t, e, sf]) => ({ id: `f${t}`, texto: t, error: e, siFuera: sf }))),
      solucion: { texto: `El arco tangente devuelve ángulos entre −π/2 y π/2, sin los bordes, y ${ok} está adentro.`, ecuacion: ['−π/2 < ', dH(ok), ' < π/2'] },
    };
  }
  // E = arctan(u₁) ± arccos(u₂) ± arcsen(u₃), en π.
  const signoT = s => (s > 0 ? ' + ' : ' − ');
  const signoP = s => (s > 0 ? ' más ' : ' menos ');
  function casoTres(rr) {
    let u1, u2, u3, s2, s3;
    do { u1 = rr.uno(TAN_U); u2 = rr.uno(COS_U); u3 = rr.uno(SEN_U); s2 = rr.uno([1, -1]); s3 = rr.uno([1, -1]); } while (U[u1] > 0 && U[u2] >= 0 && U[u3] >= 0);
    const a = ARC.tan(U[u1]), b = ARC.cos(U[u2]), c = ARC.sen(U[u3]), E = a + s2 * b + s3 * c;
    const enun = ['arctan(', dU('tan', u1), ')', signoP(s2), 'arccos(', dU('cos', u2), ')', signoP(s3), 'arcsen(', dU('sen', u3), ')'];
    const bNeg = U[u2] < 0 ? -ARC.cos(-U[u2]) : null;
    return {
      pregunta: ['Calcula ', ...enun, '.'],
      datos: ['Ramas: arcsen, [−π/2; π/2]; arccos, [0; π]; arctan, ⟨−π/2; π/2⟩.', D3.notables, 'sen(π/6) = cos(π/3) = 1/2; sen(π/3) = cos(π/6) = √3/2.', 'sen y cos de π/4: √2/2; sen(π/2) = 1; cos(π/2) = 0.', D2.supl],
      opciones: opcionesFI(piG(E), [
        { id: 'cosneg', texto: bNeg !== null ? piG(a + s2 * bNeg + s3 * c) : null, error: 'IN2', siFuera: 'Los arcos tangente y seno están bien, pero el arco coseno de un número negativo no es negativo: es π menos el de su opuesto.' },
        { id: 'tanatras', texto: U[u1] < 0 ? piG(a + 180 + s2 * b + s3 * c) : piG(-a + s2 * b + s3 * c), error: U[u1] < 0 ? 'IN1' : 'IN29', siFuera: 'Los otros dos están bien, pero el arco tangente sale de la rama entre −π/2 y π/2, con el signo de u.' },
        { id: 'sensig', texto: piG(a + s2 * b - s3 * c), error: 'INV-COEF', siFuera: 'Cada inversa está bien, pero el último término va con el signo del enunciado.' },
        { id: 'cossen', texto: piG(a + s2 * (90 - b) + s3 * c), error: 'IN7', siFuera: 'Los demás están bien, pero ese valor usa el arco seno donde va el arco coseno: suman π/2, no son iguales.' },
      ]),
      solucion: { texto: 'Cada inversa sale de su rama, con su signo; después se suma.', ecuacion: [`${piG(a)}${signoT(s2)}${piG(b)}${signoT(s3)}(${piG(c)}) = `, dH(piG(E))] },
    };
  }
  const RES3 = [['−1', '−1/2', 1, '√3/2', -1], ['√3', '1/2', -1, '−1/2', 1], ['−√3/3', '−√3/2', 1, '1', -1], ['1', '0', 1, '−√2/2', 1], ['−√3', '√2/2', 1, '1/2', -1],
    ['√3/3', '−1', -1, '−1', 1], ['−1', '√3/2', 1, '−√3/2', -1], ['√3', '−√2/2', -1, '1/2', 1]];
  function resuelveTres(u1, u2, s2, u3, s3) {
    const a = ARC.tan(U[u1]), b = ARC.cos(U[u2]), c = ARC.sen(U[u3]), E = a + s2 * b + s3 * c;
    return {
      enunciado: ['Calcula arctan(', dU('tan', u1), ')', signoP(s2), 'arccos(', dU('cos', u2), ')', signoP(s3), 'arcsen(', dU('sen', u3), ').'],
      datos: ['Ramas: arcsen, [−π/2; π/2]; arccos, [0; π]; arctan, ⟨−π/2; π/2⟩.', D3.notables, 'sen(π/6) = cos(π/3) = 1/2; sen(π/3) = cos(π/6) = √3/2.', 'sen y cos de π/4: √2/2; sen(π/2) = 1; cos(π/2) = 0.', D2.supl],
      pasos: [
        { tipo: 'pide', texto: ['Piden una suma de tres inversas distintas, cada una con su propia rama.'] },
        { tipo: 'datos', texto: [`Entran ${u1} en el arco tangente, ${u2} en el arco coseno y ${u3} en el arco seno.`] },
        { tipo: 'regla', texto: ['El arco tangente y el arco seno copian el signo de u; el arco coseno no: con u negativo da π menos el de su opuesto.'], ecuacion: ['arccos(−', dI('u'), ') = π − arccos ', dI('u')] },
        { tipo: 'cuentas', texto: ['Cada inversa:'], ecuacion: [`arctan(${u1}) = ${piG(a)}`, SEP, `arccos(${u2}) = ${piG(b)}`, SEP, `arcsen(${u3}) = ${piG(c)}`] },
        { tipo: 'sentido', texto: ['Se suma con los signos del enunciado. Cada ángulo quedó dentro de su rama, así que el resultado es seguro.'], ecuacion: [`${piG(a)}${signoT(s2)}${piG(b)}${signoT(s3)}(${piG(c)}) = `, dH(piG(E))] },
      ],
      respuesta: [dH(piG(E))],
    };
  }

  // «En el mundo» de la idea 3: la pendiente de una calle en porcentaje.
  const MUNDO3 = {
    hecho: 'Una pendiente de 100 % no es una pared',
    parrafos: [
      'Las señales de las carreteras dan la pendiente en porcentaje: cuántos metros se sube por cada 100 m de avance. Una pendiente de 100 % sube 100 m en 100 m de avance, y su ángulo con el suelo es solo 45°.',
      ['El ángulo sale del arco tangente del porcentaje entre 100:',
        { linea: [TH, ' = arctan(porcentaje / 100)'] },
        'El arco tangente nunca llega a 90°: ningún porcentaje describe una pared vertical. En 2019, Guinness nombró la calle más empinada del mundo a una de Harlech (Gales), de 37,45 %: unos 20,5°. En 2020, tras una revisión, el título volvió a una de Nueva Zelanda, de unos 35 %.'],
    ],
    pregunta: {
      texto: 'Una señal en la carretera dice 8 %. ¿Cuál es, más o menos, el ángulo del camino con el suelo?',
      opciones: [
        { id: 'c', texto: 'Unos 4,6°', correcta: true },
        { id: 'grados', texto: 'Unos 8°', error: 'INV-PORCENTAJE', siFuera: 'Es cierto que el porcentaje dice qué tan empinado es, pero no son grados: el ángulo sale del arco tangente de 0,08.' },
        { id: 'noventa', texto: 'Unos 7,2°', error: 'INV-PORCENTAJE', siFuera: 'Repartir 90° está bien pensado, pero el ángulo no es el 8 % de 90°: sale del arco tangente de 0,08.' },
      ],
      porque: 'El ángulo es el arco tangente de 8 entre 100, o sea de 0,08: unos 4,6°. En pendientes chicas el ángulo es menor que el número del porcentaje.',
    },
    // Auditoría (3 dic): el récord de Harlech duró de julio de 2019 a abril de 2020; se dice el cambio. Verificado en resúmenes
    // de prensa (la página de Guinness no se pudo abrir desde la sesión): por eso «unos 35 %» para Baldwin Street.
    fuente: 'Guinness World Records (julio de 2019): Ffordd Pen Llech, 37,45 %; en abril de 2020 el título volvió a Baldwin Street (Dunedin).',
  };

  const arcoTangente = {
    id: 'arcotangente',
    titulo: 'Arco tangente: luz en la pared',
    pregunta: '¿Qué giros puede devolver el arco tangente?',
    temas: ['Arco seno, arco coseno y arco tangente', 'Dominio, rango y gráfica'],
    pieza: 'trig-ct',
    aprendizaje: 'arctan u acepta cualquier número u y da un ángulo entre −π/2 y π/2 sin llegar a los bordes; arctan(−u) = −arctan u.',
    actividad: 'Girar una lámpara de dos haces y ver dónde da la mancha en la pared.',
    lee: {
      tarjetas: [
        { titulo: 'La lámpara y la pared', texto: ['Una lámpara de dos haces, vista desde arriba, está a 1 m de una pared. Gira un ángulo ', TH, ' y su mancha de luz T queda a tan θ metros del punto que tiene enfrente: arriba es positivo y abajo, negativo.'],
          pieza: 'trig-ct', dibujo: { datos: lampara3(30), estado: {} } },
        { titulo: 'De la mancha al giro', texto: 'Si alguien ve dónde está la mancha, ¿puede decir cuánto giró la lámpara? Esa inversa es el arco tangente, arctan: recibe la posición de la mancha y devuelve un ángulo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la lámpara toda una vuelta. Mira qué haz da en la pared, qué pasa cuando un haz va paralelo a ella y si dos giros dejan la mancha en el mismo sitio.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'La lámpara está a 1 m de la pared. Gírala y sigue la mancha T: cualquiera de sus dos haces puede dar en la pared.',
      mision: {
        texto: ['Pon la mancha 1 m arriba con un giro ', TH, ' negativo.'],
        logrado: val => val.g === -135,
        bien: 'Listo: con −135° el haz de atrás da donde daba el de 45°.',
      },
      voz: '¿Qué pasa con la mancha cerca de 90°?',
      leyenda: [
        { s: TH, t: 'el giro de la lámpara' },
        { s: 'T', t: 'la mancha de luz en la pared' },
        { s: dO('tan θ'), t: 'altura de T, en metros' },
        { s: '1 m', t: 'distancia de la lámpara a la pared' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: -180, max: 180, paso: 15, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: lampara3(val.g), estado: {} }),
      lectura: val => lectura3(val.g),
      minimo: 3,
    },
    predice: {
      pregunta: 'El arco tangente elige un solo giro para cada posición de la mancha, de un tramo de media vuelta. ¿Qué giros puede devolver?',
      datos: ['La pared está a 1 m de la lámpara.', 'Con un giro de 89°, la mancha queda a unos 57 m del punto de enfrente.'],
      voz: 'Piensa qué pasa justo en 90°.',
      opciones: [
        { id: 'c', texto: 'Entre −90° y 90°, sin llegar a ninguno de los dos', correcta: true },
        { id: 'cerrado', texto: 'De −90° a 90°, con los dos bordes', error: 'IN18', siFuera: 'El tramo está bien elegido, pero en 90° y en −90° el haz va paralelo a la pared: no hay mancha que dé esos giros.' },
        { id: 'cot', texto: 'Entre 0° y 180°, sin los bordes', error: 'IN26', siFuera: 'Es media vuelta, pero ningún giro de ese tramo deja la mancha justo enfrente: 0° y 180° quedaron fuera.' },
        { id: 'vuelta', texto: 'De 0° a 360°', error: 'IN28', siFuera: 'En una vuelta entera cada mancha sale dos veces, una con cada haz: el arco tangente no sabría cuál dar.' },
      ],
      dibujo: { datos: lampara3(0, { arcos: [], alt: 'Lámpara a 1 m de una pared, con los haces hacia la pared y hacia atrás' }), estado: {} },
      revelar: { datos: Object.assign(lampara3(0, { arcos: [ramaArco('tan', { r: 1 })] }), { puntos: huecosRama('tan'), alt: 'La rama del arco tangente: la mitad derecha, de −90° a 90°, con los dos bordes huecos' }), estado: {} },
      coincide: 'Coincide: la media vuelta del haz que mira a la pared, sin los dos bordes, porque ahí no hay mancha.',
      noCoincide: 'Revisemos: el haz que mira a la pared barre de −90° a 90°, y en los bordes va paralelo a ella.',
    },
    mira: {
      haz: ['Baja la mancha a −√3', 'Quédate con el de la rama', 'Lleva la mancha más lejos'],
      pieza: 'trig-ct',
      datos: Object.assign(lampara3(0, { arcos: [] }), {
        objeto: { tipo: 'pared', paredes: ['x'], lampara: -60 },
        arcos: [ramaArco('tan', { r: 1, desde: 1 }), giro(-60, { desde: 3, r: 0.42 })],
        segmentos: [haces(-60, VL, { desde: 2 }), { de: [1, 0], a: [1, -Math.sqrt(3)], color: 'o', desde: 2 }],
        puntos: [...huecosRama('tan', { desde: 1 }), { x: 1, y: -Math.sqrt(3), color: 'o', rotulo: 'T', desde: 2 }, P_(-60, { color: 'h', desde: 3 }), P_(120, { abierto: true, desde: 2 })],
        alt: 'La rama del arco tangente, de −90° a 90° con los bordes huecos; la mancha a −√3 m sale con −60°, en la rama, y con 120°, el haz de atrás',
      }),
      voz: 'Una mancha, un solo giro: el del haz que mira a la pared.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El arco tangente usa la mitad derecha, sin sus dos bordes: en ±90° el haz va paralelo a la pared y no hay mancha.', ecuacion: ['−π/2 < ', TH, ' < π/2'] },
        { estado: { corte: 2 }, texto: 'Una mancha a √3 m debajo del punto de enfrente sale con dos giros: el del haz que mira a la pared y el del haz de atrás, a 120°.', ecuacion: [dO('tan'), ' ', TH, ' = −√3'] },
        { estado: { corte: 3 }, texto: 'De la rama sale −60°, que en radianes es −π/3. Como en el arco seno, el signo de u pasa al ángulo.', ecuacion: ['arctan(−√3) = ', dH('−π/3'), SEP, 'arctan(−', dO('u'), ') = −arctan ', dO('u')] },
        { estado: { corte: 3 }, texto: 'Cualquier número da una mancha: un u muy grande pone la mancha muy lejos y el giro cerca de π/2, sin llegar nunca.', ecuacion: ['arctan(1000) ≈ 1,5698 < π/2'] },
      ],
    },
    regla: {
      texto: 'El arco tangente acepta cualquier número: arctan u es el ángulo θ mayor que −π/2 y menor que π/2, es decir, entre −90° y 90°, cuya tangente vale u. Nunca llega a ±π/2, porque ahí la tangente no existe. Con u negativo, el ángulo es negativo.',
      ecuacion: [TH, ' = arctan ', dO('u'), '  ⟺  ', dO('tan'), ' ', TH, ' = ', dO('u'), SEP, 'con −π/2 < ', TH, ' < π/2', SEP, 'arctan(−', dO('u'), ') = −arctan ', dO('u')],
      condicion: 'u es cualquier número real; su rango es abierto, ⟨−π/2; π/2⟩, sin los bordes.',
      voz: 'Cualquier mancha, un solo giro, sin llegar a 90°.',
      dibujo: { pieza: 'trig-ct', datos: Object.assign(lampara3(45, { arcos: [ramaArco('tan', { r: 1 }), giro(45, { r: 0.42, rotulo: undefined })] }), { rotulos: [{ x: 0.5, y: 0.13, texto: '45°', color: 'h', ancla: 'start' }], puntos: [...huecosRama('tan'), { x: 1, y: 1, color: 'o', rotulo: 'T' }], alt: 'La rama del arco tangente con los bordes huecos; la mancha a 1 m sale con 45°' }), estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelveTres(...RES3[((sem % RES3.length) + RES3.length) % RES3.length]) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'La rama del arco tangente no tiene bordes.',
      generar(sem) { return sinRepetir([casoValorTan, casoPuedeTan, casoTres][((sem % 3) + 3) % 3], sem, arcoTangente); },
    },
  };

  // ======================= Idea 4: arco cotangente, secante y cosecante =======================
  // Cambia: el giro θ de la lámpara, de 0° a 65°. · Permanece: la lámpara en la esquina, a 1 m de la pared de enfrente. ·
  // Progresa: el largo del haz hasta esa pared, sec θ. · Se reserva: la otra pared y la cosecante (la predicción). ·
  // Debe verse: que el haz siempre mide 1 m o más, y que su largo da el giro.
  const VE = { x: [-0.9, 1.8], y: [-0.6, 2.3] };
  function esquina4(g, o = {}) {
    const t = Math.tan(rad(g)), L = 1 / Math.cos(rad(g));
    return Object.assign({ ventana: VE, nombres: ['', ''], objeto: { tipo: 'pared', paredes: o.paredes || ['x'], lampara: g },
    // El largo va junto al punto donde el haz toca la pared, del otro lado (lector en frío, 3 dic: «1,06 m» encima del
    // arco del giro se leía «1)06.m», y junto al haz cruzaba el eje).
      arcos: g ? [giro(g, { r: 0.4 })] : [],
      segmentos: [{ de: [0, 0], a: [1, t], color: 'i' }],
      rotulos: o.rotulo === false || t > VE.y[1] - 0.1 ? [] : [{ x: 1.2, y: t - 0.06, texto: `${exactoDe(L) || fx(L)} m`, color: 'i', ancla: 'start' }],
      puntos: [{ x: 1, y: t, color: 'i' }],
      alt: `Lámpara vista desde arriba en la esquina de un cuarto, a 1 m de la pared de enfrente; el haz girado ${GR(g)} mide ${valTxt(L)} m hasta esa pared` }, o.extra || {});
  }
  function lectura4(g) {
    const L = 1 / Math.cos(rad(g)), v = exactoDe(L) || fx(L), igual = exactoDe(L) ? ' = ' : ' ≈ ';
    return [dI('sec'), `(${GR(g)})${igual}${v}: el haz mide ${v} m`];
  }
  const D4 = {
    sec: 'arcsec u es el ángulo de [0; π] sin π/2 cuya secante es u; vale arccos(1/u).',
    csc: 'arccsc u es el ángulo de [−π/2; π/2] sin 0 cuya cosecante es u; vale arcsen(1/u).',
    cot: 'arccot u es el ángulo de ⟨0; π⟩ cuya cotangente es u; vale π/2 − arctan u.',
    rec: 'sec θ = 1/cos θ; csc θ = 1/sen θ; cot θ = 1/tan θ.',
    pares: 'arcsec u + arccsc u = π/2; arctan u + arccot u = π/2.',
    notCos: 'cos(π/6) = √3/2; cos(π/4) = √2/2; cos(π/3) = 1/2.',
  };
  // Ejemplos de la idea 4 (cuentas rehechas aparte: arcsec u = Math.acos(1/u), arccsc u = Math.asin(1/u),
  // arccot u = π/2 − Math.atan(u)).
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Arco secante de 2', enunciado: '¿Cuánto vale arcsec(2), en radianes?',
      datos: [D4.sec, D2.notables],
      figura: figC(esquina4(0, { rotulo: false, extra: { segmentos: [], puntos: [], arcos: [], alt: 'Lámpara en la esquina de un cuarto, a 1 m de la pared de enfrente' } })),
      solucion: [{ texto: 'Si la secante es 2, el coseno es 1/2. En la rama del arco coseno, ese ángulo es π/3:', ecuacion: ['arcsec(2) = arccos(1/2) = π/3'] }],
      respuesta: ['arcsec(2) = ', dH('π/3')] },
    { nivel: 1, titulo: 'Cosecante negativa', enunciado: '¿Cuánto vale arccsc(−2), en radianes?',
      datos: [D4.csc, D1.notables, D1.signo],
      solucion: [{ texto: 'Si la cosecante es −2, el seno es −1/2. En la rama del arco seno, ese ángulo es −π/6:', ecuacion: ['arccsc(−2) = arcsen(−1/2) = −π/6'] }],
      respuesta: ['arccsc(−2) = ', dH('−π/6')] },
    { nivel: 1, titulo: 'Arco cotangente de 1', enunciado: '¿Cuánto vale arccot(1), en radianes?',
      datos: [D4.cot, D3.notables],
      solucion: [{ texto: 'Con la definición:', ecuacion: ['arccot(1) = π/2 − arctan(1) = π/2 − π/4 = π/4'] }],
      respuesta: ['arccot(1) = ', dH('π/4')] },
    { nivel: 1, titulo: 'Cotangente negativa', enunciado: '¿Cuánto vale arccot(−√3), en radianes?',
      datos: [D4.cot, D3.notables, D3.signo],
      solucion: [{ texto: 'El arco tangente de −√3 es −π/3:', ecuacion: ['arccot(−√3) = π/2 − (−π/3) = 5π/6'] }],
      respuesta: ['arccot(−√3) = ', dH('5π/6')] },
    { nivel: 1, titulo: 'Un número que no entra', enunciado: '¿Existe arcsec(1/2)?',
      datos: [D4.sec, 'cos θ siempre está entre −1 y 1.'],
      solucion: [{ texto: 'La secante de un ángulo nunca está entre −1 y 1: arcsec(1/2) pediría un coseno igual a 2.', ecuacion: ['1/(1/2) = 2 > 1'] }],
      respuesta: [neg('No existe')] },
    { nivel: 2, titulo: 'Secante negativa', enunciado: '¿Cuánto vale arcsec(−2), en radianes?',
      datos: [D4.sec, D2.notables, D2.supl],
      solucion: [{ texto: 'La secante es −2, así que el coseno es −1/2:', ecuacion: ['arcsec(−2) = arccos(−1/2)'] },
        { texto: 'En la mitad de arriba, el ángulo con coseno −1/2 es π − π/3:', ecuacion: ['π − π/3 = 2π/3'] }],
      respuesta: ['arcsec(−2) = ', dH('2π/3')] },
    { nivel: 2, titulo: 'En grados', enunciado: '¿Cuánto vale arccot(−1), en grados?',
      datos: ['arccot u es el ángulo entre 0° y 180° cuya cotangente es u; vale 90° − arctan u.', 'tan 45° = 1.'],
      solucion: [{ texto: 'El arco tangente de −1 es −45°.' }, { texto: 'Con la definición:', ecuacion: ['90° − (−45°) = 135°'] }],
      respuesta: ['arccot(−1) = ', dH('135°')] },
    { nivel: 2, titulo: 'Una pareja que suma', enunciado: 'Calcula arcsec(√2) + arccsc(√2).',
      datos: [D4.sec, D4.csc, D2.notables, D1.notables],
      solucion: [{ texto: 'El recíproco de √2 es 1/√2, que es √2/2. Cada uno con su recíproco:', ecuacion: ['arcsec(√2) = arccos(√2/2) = π/4', SEP, 'arccsc(√2) = arcsen(√2/2) = π/4'] },
        { texto: 'Se suman:', ecuacion: ['π/4 + π/4 = π/2'] }],
      respuesta: [dH('π/2')] },
    { nivel: 2, titulo: 'Con racionalizar', enunciado: '¿Cuánto vale arccsc(2√3/3), en radianes?',
      datos: [D4.csc, D1.notables, '√3 · √3 = 3.'],
      solucion: [{ texto: 'El recíproco de 2√3/3 es 3/(2√3). Se multiplica arriba y abajo por √3:', ecuacion: ['3/(2√3) = 3√3/6 = √3/2'] },
        { texto: 'Entonces:', ecuacion: ['arccsc(2√3/3) = arcsen(√3/2)'] },
        { texto: 'En la mitad derecha, el ángulo con seno √3/2 es π/3.' }],
      respuesta: ['arccsc(2√3/3) = ', dH('π/3')] },
    { nivel: 2, titulo: 'El haz de √2 m', enunciado: 'Una lámpara está a 1 m de una pared, y su haz mide √2 m hasta ella. ¿Qué giro da el arco secante del largo?',
      datos: ['El largo del haz hasta la pared, en metros, es sec θ.', D4.sec, D2.notables],
      figura: figC(esquina4(45, { rotulo: false, extra: { arcos: [], segmentos: [{ de: [0, 0], a: [1, 1], color: 'i', rotulo: '√2 m' }], puntos: [{ x: 1, y: 1, color: 'i' }], alt: 'Lámpara a 1 m de la pared; el haz mide √2 m hasta ella' } })),
      solucion: [{ texto: 'El largo es la secante del giro:', ecuacion: ['arcsec(√2) = arccos(1/√2) = arccos(√2/2)'] }, { texto: 'En la mitad de arriba, ese ángulo es π/4.' }],
      respuesta: [dH('π/4'), ', es decir, ', dH('45°')] },
    { nivel: 3, titulo: 'Dos ramas raras', enunciado: 'Calcula E = arcsec(−√2) + arccot(−1).',
      alternativas: ['0', 'π/2', '3π/2', '−π/2', 'π'],
      datos: [D4.sec, D4.cot, D2.notables, D3.notables, D2.supl],
      solucion: [{ texto: 'El arco secante pasa al recíproco, y en la mitad de arriba el ángulo con coseno −√2/2 es 3π/4:', ecuacion: ['arcsec(−√2) = arccos(−√2/2)'] },
        { texto: 'El arco cotangente, con su definición:', ecuacion: ['arccot(−1) = π/2 − (−π/4) = 3π/4'] },
        { texto: 'Se suman:', ecuacion: ['E = 3π/4 + 3π/4 = 3π/2'] },
        { texto: '0 toma −3π/4 para la secante: −3π/4 + 3π/4. π/2 usa −π/4 para la cotangente: 3π/4 − π/4. −π/2 usa −3π/4 para la secante y π/4 para la cotangente. π toma π/4 para la secante: π/4 + 3π/4.' }],
      respuesta: [neg('C'), ': ', dH('3π/2')] },
    { nivel: 3, titulo: 'Arco cotangente de −1', enunciado: '¿Cuánto vale arccot(−1)?',
      alternativas: ['−π/4', '3π/4', 'π/4', '5π/4', '7π/4'],
      datos: [D4.cot, D3.notables, D3.signo],
      solucion: [{ texto: 'Con la definición de la rama ⟨0; π⟩:', ecuacion: ['arccot(−1) = π/2 − arctan(−1) = π/2 + π/4 = 3π/4'] },
        { texto: '−π/4 calcula arctan(1/u), que con u negativo cae fuera de ⟨0; π⟩; π/4 olvida el signo; 5π/4 y 7π/4 pasan de π.' }],
      respuesta: [neg('B'), ': ', dH('3π/4')] },
    { nivel: 3, titulo: 'Una ecuación con la pareja', enunciado: 'Halla x si arcsec(3x − 1) + arccsc(x + 5) = π/2.',
      alternativas: ['5/2', '−1', '2', '3', '3/2'],
      datos: [D4.pares, D4.sec, D4.csc],
      solucion: [{ texto: 'La pareja suma π/2 cuando las dos entran con el mismo número u, con u ≤ −1 o u ≥ 1. Entonces:', ecuacion: ['3x − 1 = x + 5'] },
        { texto: 'Se despeja y se comprueba:', ecuacion: ['2x = 6', SEP, 'x = 3', SEP, '3 · 3 − 1 = 8 ≥ 1'] },
        { texto: '5/2 olvida el −1; −1 iguala uno con el opuesto del otro; 2 resta el 1 en vez de sumarlo; 3/2 suma las x en vez de restarlas:', ecuacion: ['5/2: 2x = 5', SEP, '−1: 3x − 1 = −(x + 5)', SEP, '2: 2x = 4', SEP, '3/2: 4x = 6'] }],
      respuesta: [neg('D'), ': x = 3'] },
    { nivel: 3, titulo: 'Cotangente y tangente', enunciado: 'Calcula E = arccot(−√3/3) + arctan(−√3/3).',
      alternativas: ['−π/2', '0', '5π/6', 'π/2', 'π/6'],
      datos: [D4.pares],
      solucion: [{ texto: 'Para el mismo número, el arco tangente y el arco cotangente suman π/2, también con números negativos:', ecuacion: ['E = π/2'] },
        { texto: 'Se comprueba con cada inversa:', ecuacion: ['arccot(−√3/3) = 2π/3', SEP, 'arctan(−√3/3) = −π/6', SEP, '2π/3 − π/6 = π/2'] },
        { texto: '−π/2 usa arctan(1/u) para la cotangente: −π/3 − π/6. 0 cree que se anulan. 5π/6 olvida el signo del arco tangente: 2π/3 + π/6. π/6 toma la cotangente sin signo: π/3 − π/6.' }],
      respuesta: [neg('D'), ': ', dH('π/2')] },
    { nivel: 3, titulo: '¿Cuál no entra?', enunciado: '¿Cuál de estos números no puede entrar en el arco secante?',
      alternativas: ['2', '−1', '−3', '√2', '1/2'],
      datos: [D4.sec],
      solucion: [{ texto: 'El arco secante pide u ≤ −1 o u ≥ 1, porque 1/u tiene que ser un coseno.' },
        { texto: '1/2 está entre −1 y 1: su recíproco, 2, no es el coseno de ningún ángulo. 2, −1, −3 y √2 sí entran.' }],
      respuesta: [neg('E'), ': 1/2'] },
  ];

  // «Ahora tú» de la idea 4: el valor (1), qué número puede entrar (2) y la ecuación de la pareja (3).
  const OTRAS_U = { sec: ['2', '−2', '√2', '−√2', '2√3/3', '−2√3/3', '1', '−1'], csc: ['2', '−2', '√2', '−√2', '2√3/3', '−2√3/3', '1', '−1'], cot: ['1', '−1', '√3', '−√3', '√3/3', '−√3/3'] };
  function casoValorOtras(rr) {
    const fn = rr.uno(['sec', 'csc', 'cot']), ut = rr.uno(OTRAS_U[fn]), t = ARC[fn](U[ut]), ok = piG(t);
    const d = [];
    if (fn === 'cot') {
      d.push({ id: 'inv', texto: U[ut] < 0 ? piG(deg(Math.atan(1 / U[ut]))) : null, error: 'IN19', siFuera: `Tomar arctan(1/u) está bien si u es positivo, pero con u negativo cae entre −π/2 y 0, fuera de la rama ⟨0; π⟩.` });
      d.push({ id: 'tan', texto: piG(ARC.tan(U[ut])), error: 'IN26', siFuera: `Ese es el arco tangente de ${ut}. El arco cotangente es π/2 menos ese ángulo.` });
      d.push({ id: 'signo', texto: piG(ARC.cot(-U[ut])), error: 'IN29', siFuera: `Es el arco cotangente de ${exactoDe(-U[ut])}: falta el signo de u.` });
    } else {
      const base = fn === 'sec' ? 'cos' : 'sen';
      d.push({ id: 'comp', texto: piG(90 - t), error: 'IN7', siFuera: `Ese ángulo tiene ${fn === 'sec' ? 'cosecante' : 'secante'} ${ut}: es la otra de la pareja, que suma π/2.` });
      d.push({ id: 'signo', texto: U[ut] < 0 ? piG(ARC[fn](-U[ut])) : null, error: 'IN29', siFuera: `El recíproco está bien, pero falta el signo: ese es el arco de ${exactoDe(-U[ut])}.` });
      d.push({ id: 'sinRec', texto: Math.abs(U[ut]) <= 1 ? null : 'No existe', error: 'IN5', siFuera: `Es cierto que ${NOMBRE[base]}(${ut}) no existe, pero arc${fn} no es «1 entre ${NOMBRE[base]}»: se usa el recíproco del número, 1/u.` });
      d.push({ id: 'neg', texto: fn === 'sec' && U[ut] < 0 ? piG(-ARC.cos(-1 / U[ut])) : fn === 'csc' && U[ut] < 0 ? piG(180 - t) : null, error: fn === 'sec' ? 'IN2' : 'IN1', siFuera: fn === 'sec' ? 'El arco secante usa la rama del arco coseno: nunca da negativos.' : 'Ese ángulo tiene la cosecante pedida, pero está fuera de la rama del arco seno.' });
    }
    return {
      pregunta: [`¿Cuánto vale ${NOMBRE[fn]}(`, dU(fn, ut), '), en radianes?'],
      // Con 2√3/3, un hecho para racionalizar (lector en frío, 3 dic: «hay que racionalizar y nadie lo recuerda»).
      datos: (fn === 'cot' ? [D4.cot, D3.notables, D3.signo] : fn === 'sec' ? [D4.sec, D2.notables, D2.supl] : [D4.csc, D1.notables, D1.signo]).concat(/√3\/3/.test(ut) && fn !== 'cot' ? ['√3 · √3 = 3.'] : []),
      opciones: opcionesFI(ok, d),
      solucion: { texto: fn === 'cot' ? 'π/2 menos el arco tangente: queda en ⟨0; π⟩.' : `Se pasa al recíproco y se usa la rama de ${NOMBRE[fn === 'sec' ? 'cos' : 'sen']}.`, ecuacion: [`${NOMBRE[fn]}(`, dU(fn, ut), ') = ', dH(ok)] },
    };
  }
  const ENTRAN = ['2', '−1', '−3', '√2', '5/2', '−√3', '1', '−4/3'];
  const NO_ENTRAN = [['1/2', 0.5], ['−2/3', -2 / 3], ['0', 0], ['√2/2', Math.SQRT2 / 2], ['−1/3', -1 / 3], ['0,9', 0.9]];
  const ENT_V = { '2': 2, '−1': -1, '−3': -3, '√2': Math.SQRT2, '5/2': 2.5, '−√3': -Math.sqrt(3), '1': 1, '−4/3': -4 / 3 };
  const recTxt = v => exactoDe(1 / v) || numTxt(1 / v);
  function casoEntraOtras(rr) {
    const fn = rr.uno(['sec', 'csc']), [no, nv] = rr.uno(NO_ENTRAN), buenos = [], razon = fn === 'sec' ? 'coseno' : 'seno';
    while (buenos.length < 3) { const b = rr.uno(ENTRAN); if (!buenos.includes(b)) buenos.push(b); }
    return {
      pregunta: [`¿Cuál de estos números no puede entrar en ${NOMBRE[fn]} `, dU(fn), '?'],
      datos: [fn === 'sec' ? D4.sec : D4.csc],
      opciones: opcionesFI(no, buenos.map(b => ({ id: `e${b}`, texto: b, error: 'INV-RANGO',
        siFuera: `Pensar en el recíproco está bien. El de ${b} es ${recTxt(ENT_V[b])}, que es un ${razon} posible: ${b} sí entra.` }))),
      solucion: { texto: `${no} está entre −1 y 1: ${nv === 0 ? 'no tiene recíproco' : `su recíproco, ${recTxt(nv)}, no es un ${razon}`}.`, ecuacion: [dU(fn), ' ≤ −1  o  ', dU(fn), ' ≥ 1'] },
    };
  }
  // arcsec(px + q) + arccsc(rx + s) = π/2 (o arctan + arccot): las dos entran con el mismo número.
  function ecuacionPar(p, q, r, s, tipo) {
    const x = (s - q) / (p - r), u = p * x + q;
    return { x, u, ok: tipo === 'tc' || Math.abs(u) >= 1 - 1e-9 };
  }
  const lin = (p, q) => `${p === 1 ? '' : p === -1 ? '−' : ent(p)}x${q ? (q > 0 ? ` + ${q}` : ` − ${-q}`) : ''}`;
  const numTxt = v => { for (let d = 1; d <= 12; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-9) return qt(n, d); } return fx(v); };
  function casoPar(rr) {
    for (;;) {
      const tipo = rr.uno(['sc', 'sc', 'tc']), p = rr.uno([2, 3, 4, -1]), r = rr.uno([1, -2, 5]), q = rr.ent(-6, 6), s = rr.ent(-6, 6);
      if (p === r) continue;
      const E = ecuacionPar(p, q, r, s, tipo);
      if (!E.ok || Math.abs(E.x * 2 - Math.round(E.x * 2)) > 1e-9 || Math.abs(E.x) > 9) continue;
      const fa = tipo === 'sc' ? ['arcsec', 'arccsc'] : ['arctan', 'arccot'];
      const xOp = (-s - q) / (p + r), xSum = (s + q) / (p - r);
      const ops = opcionesFI(numTxt(E.x), [
        { id: 'opuesto', texto: Number.isFinite(xOp) ? numTxt(xOp) : null, error: 'IN12', siFuera: 'Igualar las dos entradas es la idea, pero no con signo cambiado: la pareja suma π/2 cuando entra el mismo número.' },
        { id: 'signo', texto: numTxt(xSum), error: 'IN15', siFuera: 'Igualar las entradas está bien, pero al pasar los números de lado cambia el signo.' },
        { id: 'mitad', texto: numTxt(E.x / 2), error: 'IN16', siFuera: `Igualar está bien, pero al final hay que dividir entre ${Math.abs(p - r)}, no entre ${2 * Math.abs(p - r)}.` },
        { id: 'olvida', texto: numTxt(-q / (p - r)), error: 'INV-DESPEJE', siFuera: `Igualar las entradas está bien, pero al despejar se perdió el ${ent(s)} del segundo lado.` },
      ]);
      if (ops.length < 4) continue;
      return {
        pregunta: ['Halla x si ', `${fa[0]}(${lin(p, q)}) + ${fa[1]}(${lin(r, s)}) = π/2.`],
        datos: [D4.pares, tipo === 'sc' ? D4.sec : D3.def, tipo === 'sc' ? D4.csc : D4.cot],
        opciones: ops,
        solucion: { texto: `La pareja suma π/2 cuando entra el mismo número: ${lin(p, q)} = ${lin(r, s)}.${tipo === 'sc' ? ` Ese número, ${numTxt(E.u)}, cumple u ≤ −1 o u ≥ 1.` : ''}`, ecuacion: ['x = ', numTxt(E.x)] },
      };
    }
  }
  const RES4 = [[2, 1, 1, 4, 'sc'], [3, -2, 1, 6, 'sc'], [2, -3, -1, 3, 'tc'], [4, 1, 1, 7, 'sc'], [3, 5, 5, 1, 'tc'], [2, 5, -2, -3, 'sc'], [-1, 6, 1, 2, 'tc'], [3, 0, 1, 4, 'sc']];
  function resuelvePar(p, q, r, s, tipo) {
    const E = ecuacionPar(p, q, r, s, tipo), fa = tipo === 'sc' ? ['arcsec', 'arccsc'] : ['arctan', 'arccot'];
    return {
      enunciado: ['Halla x si ', `${fa[0]}(${lin(p, q)}) + ${fa[1]}(${lin(r, s)}) = π/2.`],
      datos: [D4.pares, tipo === 'sc' ? D4.sec : D3.def, tipo === 'sc' ? D4.csc : D4.cot],
      pasos: [
        { tipo: 'pide', texto: ['Piden el número x que hace que la suma de las dos inversas valga π/2.'] },
        { tipo: 'datos', texto: [`Las dos inversas forman pareja: ${fa[0]} y ${fa[1]}, que suman π/2 cuando entra el mismo número.`] },
        { tipo: 'regla', texto: ['Para que sumen π/2, las dos entradas tienen que ser iguales.'], ecuacion: [`${lin(p, q)} = ${lin(r, s)}`] },
        { tipo: 'cuentas', texto: ['Se despeja x:'], ecuacion: [`${kx(p - r, 'x')} = ${ent(s - q)}`, SEP, 'x = ', numTxt(E.x)] },
        { tipo: 'sentido', texto: [tipo === 'sc' ? `Con x = ${numTxt(E.x)} las dos entradas valen ${numTxt(E.u)}, que es ≤ −1 o ≥ 1: las dos inversas existen.` : `Con x = ${numTxt(E.x)} las dos entradas valen ${numTxt(E.u)}; el arco tangente y el arco cotangente aceptan cualquier número.`] },
      ],
      respuesta: ['x = ', numTxt(E.x)],
    };
  }

  // «En el mundo» de la idea 4: la regla de la escalera.
  const MUNDO4 = {
    hecho: 'La regla de la escalera da unos 75°',
    parrafos: [
      'Las guías de seguridad para escaleras de mano piden apoyar el pie a un cuarto del largo de la escalera, medido desde la pared. Así la escalera no resbala por abajo ni se va hacia atrás al subir.',
      ['El largo de la escalera es 4 veces la distancia del pie a la pared, y esa razón es la secante del ángulo con el suelo:',
        { linea: [TH, ' = arcsec(4) = arccos(1/4) ≈ 75,5°'] },
        'Es justo el ángulo con el que la norma de Estados Unidos prueba la carga de una escalera.'],
    ],
    pregunta: {
      texto: 'Si alguien apoya una escalera con el pie a un tercio de su largo de la pared, ¿qué ángulo forma con el suelo?',
      opciones: [
        { id: 'c', texto: 'Unos 70,5°', correcta: true },
        { id: 'comp', texto: 'Unos 19,5°', error: 'IN7', siFuera: 'El arco está bien buscado, pero ese es el ángulo con la pared: el arco cosecante de 3. Con el suelo es el arco secante.' },
        { id: 'prop', texto: 'Unos 30°', error: 'INV-PROPORCION', siFuera: 'Un tercio está en el dato, pero el ángulo no es un tercio de 90°: sale del arco secante de 3.' },
      ],
      porque: 'El largo es 3 veces la distancia del pie a la pared: la secante del ángulo es 3, y arcsec(3) es arccos(1/3), unos 70,5°. Queda más echada que con la regla.',
    },
    fuente: 'OSHA 3124, «Stairways and Ladders» (pie a un cuarto del largo); 29 CFR 1926.1053 (prueba de carga a 75,5°).',
  };

  const otrasTres = {
    id: 'otras-tres',
    titulo: 'Arco cotangente, secante y cosecante',
    pregunta: '¿Cómo se calculan las otras tres inversas?',
    temas: ['Arco cotangente, arco secante y arco cosecante', 'Propiedades'],
    pieza: 'trig-ct',
    aprendizaje: 'arcsec u = arccos(1/u) y arccsc u = arcsen(1/u), con |u| ≥ 1; arccot va de 0 a π; cada pareja suma π/2.',
    actividad: 'Girar la lámpara de la esquina hasta que el haz tenga un largo dado.',
    lee: {
      tarjetas: [
        { titulo: 'El largo del haz', texto: ['La lámpara está a 1 m de una pared que tiene enfrente. Si gira un ángulo ', TH, ', su haz mide sec θ metros hasta la pared. Si la pared estuviera arriba de la lámpara en el dibujo, también a 1 m, el haz mediría csc θ.'],
          pieza: 'trig-ct', dibujo: { datos: esquina4(35, { rotulo: false }), estado: {} } },
        { titulo: 'Tres inversas más', texto: 'El arco secante (arcsec) recibe una secante y devuelve el giro; el arco cosecante (arccsc), una cosecante; el arco cotangente (arccot), una cotangente. Cada una necesita su propio tramo de giros.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la lámpara y mira el largo del haz hasta la pared de enfrente. ¿Puede medir menos de 1 m?' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La lámpara está a 1 m de la pared de enfrente. Gírala y mira cuánto mide el haz hasta esa pared.',
      mision: {
        texto: 'Haz que el haz mida 2 m hasta la pared.',
        logrado: val => val.g === 60,
        bien: 'Listo: con 60° el haz mide 2 m, el doble de la distancia a la pared.',
      },
      voz: '¿El haz puede medir menos de 1 m?',
      leyenda: [
        { s: TH, t: 'el giro de la lámpara' },
        { s: dI('sec θ'), t: 'largo del haz hasta la pared, en metros' },
        { s: '1 m', t: 'distancia de la lámpara a la pared' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 65, paso: 5, inicio: 20, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: esquina4(val.g), estado: {} }),
      lectura: val => lectura4(val.g),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la pared está arriba de la lámpara en el dibujo, a 1 m, en la dirección del haz que no ha girado: el largo del haz hasta ella es la cosecante del giro. ¿Cuánto vale arccsc(2)?',
      datos: ['sen 30° = 1/2 y sen 60° = √3/2.', 'La pared está a 1 m de la lámpara.'],
      voz: 'Una cosecante grande es un seno chico.',
      opciones: [
        { id: 'c', texto: '30°', correcta: true },
        { id: 'comp', texto: '60°', error: 'IN7', siFuera: 'Con 60° el haz mide 2 m hasta una pared de enfrente: esa es la secante. Hasta la pared de arriba mide 2 m con 30°.' },
        { id: 'rec', texto: 'No existe: arcsen(2) no existe', error: 'IN5', siFuera: 'Es cierto que arcsen(2) no existe, pero arccsc(2) no es «1 entre arcsen(2)»: es el giro cuya cosecante vale 2, y ese giro sí existe.' },
        { id: 'num', texto: '1/2', error: 'IN6', siFuera: '1/2 es el recíproco del número, no un ángulo. Ese recíproco es un seno, y hay que buscar el giro que lo tiene.' },
      ],
      dibujo: { datos: esquina4(0, { paredes: ['y'], rotulo: false, extra: { arcos: [], segmentos: [], puntos: [], alt: 'Lámpara a 1 m de una pared que queda arriba en el dibujo, paralela al haz sin girar' } }), estado: {} },
      revelar: { datos: esquina4(30, { paredes: ['y'], rotulo: false, extra: { arcos: [giro(30, { r: 0.4 })], segmentos: [{ de: [0, 0], a: [Math.sqrt(3), 1], color: 'o', rotulo: '2 m' }], puntos: [{ x: Math.sqrt(3), y: 1, color: 'o' }], alt: 'Con un giro de 30°, el haz mide 2 m hasta la pared de arriba' } }), estado: {} },
      coincide: 'Coincide: con 30° el haz mide 2 m hasta la pared de arriba.',
      noCoincide: 'Revisemos: una cosecante de 2 es un seno de 1/2, y en la rama del arco seno ese giro es 30°.',
    },
    mira: {
      haz: ['Busca su rama', 'Pasa a la secante', 'Suma los dos arcos', 'Pasa a la cotangente'],
      pieza: 'trig-ct',
      datos: esquina4(30, { paredes: ['y'], rotulo: false, extra: {
        ventana: { x: [-1.3, 2], y: [-1.3, 1.6] },
        arcos: [giro(30, { r: 0.4, desde: 1 }), ramaArco('csc', { r: 1, desde: 2 })],
        segmentos: [{ de: [0, 0], a: [Math.sqrt(3), 1], color: 'o', rotulo: 'csc θ = 2', desde: 1 }],
        puntos: [{ x: Math.sqrt(3), y: 1, color: 'o', desde: 1 }, ...huecosRama('csc', { desde: 2 })],
        alt: 'Con 30°, el haz mide 2 m hasta la pared de arriba; la rama del arco cosecante, de −90° a 90° sin 0°, en violeta' } }),
      voz: 'Cada una vuelve a una que ya conoces.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Una cosecante de 2 es un seno de 1/2: el recíproco. Así, arccsc(2) se calcula con el arco seno.', ecuacion: ['arccsc(2) = arcsen(1/2) = π/6'] },
        { estado: { corte: 2 }, texto: 'Por eso el arco cosecante usa la rama del arco seno, sin el 0: ninguna cosecante vale 1/0.', ecuacion: ['arccsc ', dO('u'), ' = arcsen(1/', dO('u'), ')'] },
        { estado: { corte: 3 }, texto: 'El arco secante usa el arco coseno y su mitad de arriba, sin π/2. Una secante de 2 es un coseno de 1/2.', ecuacion: ['arcsec(2) = arccos(1/2) = π/3'] },
        { estado: { corte: 3 }, texto: 'Con el mismo número, el arco secante y el arco cosecante suman π/2, como el arco coseno y el arco seno.', ecuacion: ['π/3 + π/6 = π/2'] },
        { estado: { corte: 3 }, texto: 'El arco cotangente usa la mitad de arriba, sin los bordes. Con −1 da 3π/4, no −π/4: se calcula como π/2 menos el arco tangente.', ecuacion: ['arccot(−1) = π/2 − (−π/4) = 3π/4'] },
      ],
    },
    regla: {
      // Convención dicha como convención (auditoría, 3 dic); u en tinta: aquí entra en dos familias a la vez y un color
      // por variable pide uno solo (lector en frío, 3 dic: u turquesa en arcsec y naranja en arccsc).
      texto: 'Las otras tres se calculan con las de antes: arcsec u es arccos(1/u) y arccsc u es arcsen(1/u). El arco cotangente da un ángulo entre 0 y π, de 0° a 180°, sin los bordes. Cada pareja suma π/2. Estas ramas son una convención, la de los exámenes del Perú; otros libros eligen otras.',
      ecuacion: ['arcsec u = arccos(1/u)', SEP, 'arccsc u = arcsen(1/u)', SEP, 'arccot u = π/2 − arctan u', SEP, 'arcsec u + arccsc u = π/2'],
      condicion: 'u ≤ −1 o u ≥ 1 en el arco secante y el arco cosecante; en el arco cotangente, u es cualquier número real.',
      voz: 'Primero el recíproco; después, la rama que ya conoces.',
    },
    mundo: MUNDO4,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelvePar(...RES4[((sem % RES4.length) + RES4.length) % RES4.length]) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'Pasa al recíproco y usa una rama que ya conoces.',
      generar(sem) { return sinRepetir([casoValorOtras, casoEntraOtras, casoPar][((sem % 3) + 3) % 3], sem, otrasTres); },
    },
  };

  // ======================= Idea 5: dominio, rango y gráfica =======================
  // Cambia: a y d de y = a · arcsen x + d. · Permanece: el dominio [−1; 1] y la curva de arcsen x, punteada. · Progresa:
  // la franja violeta del rango. · Se reserva: el dominio cuando x va acompañado (la predicción). · Debe verse: a estira
  // el rango y d lo sube o lo baja; el dominio no cambia.
  // La gráfica va en un plano propio: el eje y en múltiplos de π (una unidad del dibujo es π), así caben los rangos.
  const VG = { x: [-1.7, 1.7], y: [-1.65, 1.65] };
  const yp = y => y / PI;                                   // de radianes a la altura del dibujo
  const muestra = (f, a, b, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, yp(f(x))]; });
  const marcasY = (lo = -1.5, hi = 1.5) => [-1.5, -1, -0.5, 0.5, 1, 1.5].filter(v => v >= lo - 1e-9 && v <= hi + 1e-9).map(v => ({ x: -0.09, y: v - 0.04, texto: piG(v * 180), ancla: 'end' }));
  const marcasX = [{ x: -1.06, y: -0.22, texto: '−1', ancla: 'end' }, { x: 1.06, y: -0.22, texto: '1', ancla: 'start' }];
  // El reflejo en escala real (Lee y la regla): la rama del seno, punteada, y su reflejo, el arco seno, cada uno con nombre.
  const REFLEJO = () => ({ ventana: { x: [-1.8, 1.8], y: [-1.8, 1.8] }, nombres: ['x', 'y'], segmentos: [{ de: [-1.7, -1.7], a: [1.7, 1.7], grosor: 'contorno', discontinua: true }],
    curvas: [{ puntos: Array.from({ length: 41 }, (_, i) => { const t = -PI / 2 + PI * i / 40; return [t, Math.sin(t)]; }), color: 'o', discontinua: true, rotulo: 'y = sen x', en: [0.9, Math.sin(0.9)], lado: 'se' },
      { puntos: Array.from({ length: 41 }, (_, i) => { const u = -1 + i / 20; return [u, Math.asin(u)]; }), color: 'o', rotulo: 'y = arcsen x', en: [1, PI / 2], lado: 'o' }],
    puntos: [{ x: PI / 6, y: 0.5, color: 'o', abierto: true }, { x: 0.5, y: PI / 6, color: 'o' }],
    rotulos: [{ x: -0.8, y: -1.5, texto: 'y = x', ancla: 'start' }],
    alt: 'La rama del seno, punteada, y la gráfica del arco seno, llena, son reflejos en la recta y = x: el punto (π/6; 1/2) pasa a (1/2; π/6)' });
  const GRAF = (extra = {}) => Object.assign({ ventana: VG, nombres: ['x', 'y'],
    segmentos: [{ de: [-1, -0.04], a: [-1, 0.04], grosor: 'contorno' }, { de: [1, -0.04], a: [1, 0.04], grosor: 'contorno' }],
    rotulos: [...marcasX, ...marcasY()] }, extra);
  const FX = { sen: x => Math.asin(Math.max(-1, Math.min(1, x))), cos: x => Math.acos(Math.max(-1, Math.min(1, x))), tan: Math.atan };
  const franjaY = (lo, hi, extra = {}) => Object.assign({ puntos: [[1.3, yp(lo)], [1.55, yp(lo)], [1.55, yp(hi)], [1.3, yp(hi)]], color: 'f' }, extra);
  const franjaX = (lo, hi, extra = {}) => Object.assign({ puntos: [[lo, -0.05], [hi, -0.05], [hi, 0.05], [lo, 0.05]] }, extra);
  const base = (fn = 'sen', extra = {}) => Object.assign({ puntos: fn === 'tan' ? muestra(FX.tan, -1.7, 1.7) : muestra(FX[fn], -1, 1), color: FAM[fn], discontinua: true }, extra);
  function trans5(a, d) {
    const f = x => a * Math.asin(x) + rad(d), lo = Math.min(f(-1), f(1)), hi = Math.max(f(-1), f(1));
    return GRAF({
      curvas: [base('sen'), { puntos: muestra(f, -1, 1), color: 'o' }],
      poligonos: [franjaY(lo, hi)],
      alt: `Gráfica de y = ${a === 1 ? '' : a === -1 ? '−' : ent(a) + ' · '}arcsen x${d ? (d > 0 ? ' + ' : ' − ') + piG(Math.abs(d)) : ''}; su rango, la franja violeta, va de ${piG(deg(lo))} a ${piG(deg(hi))}`,
    });
  }
  const txtFun = (a, d, fn = 'sen') => `y = ${a === 1 ? '' : a === -1 ? '−' : ent(a) + ' · '}${NOMBRE[fn]} x${d ? (d > 0 ? ' + ' : ' − ') + piG(Math.abs(d)) : ''}`;
  function lectura5(a, d) {
    const lo = Math.min(-90 * a + d, 90 * a + d), hi = Math.max(-90 * a + d, 90 * a + d);
    return [`y va de ${piG(lo)} a ${piG(hi)}: ese es el `, dF('rango')];
  }
  const D5 = {
    dom: 'arcsen y arccos aceptan números de −1 a 1; arctan acepta cualquier número.',
    rango: 'Rangos: arcsen, [−π/2; π/2]; arccos, [0; π]; arctan, ⟨−π/2; π/2⟩.',
    neg: 'Al multiplicar una desigualdad por un número negativo, el orden se invierte.',
    comp: D2.comp,
  };
  // Ejemplos de la idea 5 (cuentas rehechas aparte: dominios despejando, rangos con barridos de x).
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'El dominio se corre', enunciado: '¿Cuál es el dominio de y = arcsen(x − 1)?',
      datos: [D5.dom],
      figura: figC(GRAF({ curvas: [base('sen')], alt: 'La gráfica de y = arcsen x, punteada, con x de −1 a 1' })),
      solucion: [{ texto: 'Lo que entra en el arco seno tiene que estar entre −1 y 1:', ecuacion: ['−1 ≤ x − 1 ≤ 1'] },
        { texto: 'Se suma 1 en las tres partes:', ecuacion: ['0 ≤ x ≤ 2'] }],
      respuesta: ['Dominio: [0; 2]'] },
    { nivel: 1, titulo: 'Rango del arco coseno', enunciado: '¿Cuál es el rango de y = arccos x?',
      datos: ['arccos x es el ángulo entre 0 y π cuyo coseno es x.'],
      figura: figC(GRAF({ curvas: [base('cos', { discontinua: false })], alt: 'La gráfica de y = arccos x, de x = −1 a x = 1' })),
      solucion: [{ texto: 'El arco coseno devuelve los ángulos de su rama, la mitad de arriba: todos los de 0 a π.' }],
      respuesta: ['Rango: ', dF('[0; π]')] },
    { nivel: 1, titulo: 'El doble', enunciado: '¿Cuál es el rango de y = 2 · arcsen x?',
      datos: [D5.rango],
      figura: figC(GRAF({ curvas: [base('sen')], alt: 'La gráfica de y = arcsen x, punteada' })),
      solucion: [{ texto: 'El arco seno va de −π/2 a π/2; al multiplicar por 2, cada borde se duplica:', ecuacion: ['2 · (−π/2) = −π', SEP, '2 · π/2 = π'] }],
      respuesta: ['Rango: ', dF('[−π; π]')] },
    { nivel: 1, titulo: 'x entre 2', enunciado: '¿Cuál es el dominio de y = arccos(x/2)?',
      datos: [D5.dom],
      solucion: [{ texto: 'x/2 tiene que estar entre −1 y 1; se multiplica todo por 2:', ecuacion: ['−1 ≤ x/2 ≤ 1', SEP, '−2 ≤ x ≤ 2'] }],
      respuesta: ['Dominio: [−2; 2]'] },
    { nivel: 1, titulo: 'Tangente subida', enunciado: '¿Cuál es el rango de y = arctan x + π/2?',
      datos: [D5.rango],
      figura: figC(GRAF({ curvas: [base('tan')], alt: 'La gráfica de y = arctan x, punteada, para x de −1,7 a 1,7' })),
      solucion: [{ texto: 'El arco tangente va de −π/2 a π/2 sin los bordes; al sumar π/2, los dos bordes suben:', ecuacion: ['−π/2 + π/2 = 0', SEP, 'π/2 + π/2 = π'] }],
      respuesta: ['Rango: ', dF('⟨0; π⟩')] },
    { nivel: 2, titulo: 'Con 3x + 1', enunciado: '¿Cuál es el dominio de y = arcsen(3x + 1)?',
      datos: [D5.dom],
      solucion: [{ texto: 'Lo de adentro, 3x + 1, tiene que estar entre −1 y 1. Se resta 1 en las tres partes:', ecuacion: ['−2 ≤ 3x ≤ 0'] },
        { texto: 'Se divide entre 3:', ecuacion: ['−2/3 ≤ x ≤ 0'] }],
      respuesta: ['Dominio: [−2/3; 0]'] },
    { nivel: 2, titulo: 'Estira y baja', enunciado: '¿Cuál es el rango de y = 3 · arccos x − π?',
      datos: [D5.rango],
      figura: figC(GRAF({ curvas: [base('cos')], alt: 'La gráfica de y = arccos x, punteada' })),
      solucion: [{ texto: 'El arco coseno va de 0 a π; se multiplica por 3:', ecuacion: ['0 ≤ 3 · arccos x ≤ 3π'] },
        { texto: 'Se resta π:', ecuacion: ['−π ≤ y ≤ 2π'] }],
      respuesta: ['Rango: ', dF('[−π; 2π]')] },
    { nivel: 2, titulo: 'Con un menos', enunciado: '¿Cuál es el rango de y = π/2 − arcsen x?',
      datos: [D5.rango, D5.neg],
      solucion: [{ texto: 'Se parte del rango del arco seno:', ecuacion: ['−π/2 ≤ arcsen x ≤ π/2'] },
        { texto: 'Al multiplicar por −1, el orden se invierte: el borde de la derecha pasa a la izquierda.', ecuacion: ['−π/2 ≤ −arcsen x ≤ π/2'] },
        { texto: 'Se suma π/2:', ecuacion: ['0 ≤ y ≤ π'] }],
      respuesta: ['Rango: ', dF('[0; π]')] },
    { nivel: 2, titulo: 'Una fracción dentro', enunciado: '¿Cuál es el dominio de y = arccos((x − 1)/4)?',
      datos: [D5.dom],
      solucion: [{ texto: 'Lo de adentro, (x − 1)/4, tiene que estar entre −1 y 1. Se multiplica por 4:', ecuacion: ['−4 ≤ x − 1 ≤ 4'] },
        { texto: 'Se suma 1:', ecuacion: ['−3 ≤ x ≤ 5'] }],
      respuesta: ['Dominio: [−3; 5]'] },
    { nivel: 2, titulo: 'El punto reflejado', enunciado: 'La gráfica de y = arcsen x pasa por (1/2; π/6). ¿Por qué punto pasa la gráfica de y = sen x, con x entre −π/2 y π/2?',
      datos: ['La gráfica de una inversa es el reflejo de la de su función en la recta y = x.', 'Reflejar en y = x cambia (a; b) por (b; a).'],
      solucion: [{ texto: 'Reflejar en la recta y = x intercambia las dos coordenadas:', ecuacion: ['(1/2; π/6) → (π/6; 1/2)'] },
        { texto: 'Se comprueba: el seno de π/6 es 1/2.' }],
      respuesta: ['(π/6; 1/2)'] },
    { nivel: 3, titulo: 'Seno y coseno juntos', enunciado: '¿Cuál es el rango de y = 2 · arcsen x + arccos x?',
      alternativas: ['[−π; 2π]', '[−π/2; 3π/2]', '[−π; π]', '[π/2; 3π/2]', '[0; π]'],
      datos: [D5.comp, D5.rango],
      solucion: [{ texto: 'Se cambia arccos x por π/2 − arcsen x:', ecuacion: ['y = 2 · arcsen x + π/2 − arcsen x = arcsen x + π/2'] },
        { texto: 'El arco seno va de −π/2 a π/2; sumando π/2:', ecuacion: ['0 ≤ y ≤ π'] },
        { texto: '[−π; 2π] suma los rangos de cada término por separado. [−π/2; 3π/2] cambia el arco coseno por π/2 sin restar el arco seno. [−π; π] olvida el arco coseno. [π/2; 3π/2] suma π en vez de π/2.' }],
      respuesta: [neg('E'), ': ', dF('[0; π]')] },
    { nivel: 3, titulo: 'Dos condiciones', enunciado: '¿Cuál es el dominio de y = arcsen(2x − 3) + arccos x?',
      alternativas: ['Solo x = 1', '[1; 2]', '[−1; 1]', '[−1; 2]', 'Ningún número'],
      datos: [D5.dom, 'Una suma existe donde existen sus dos términos a la vez.'],
      solucion: [{ texto: 'El primer término pide que 2x − 3 esté entre −1 y 1; el segundo, que x esté entre −1 y 1:', ecuacion: ['1 ≤ x ≤ 2', SEP, '−1 ≤ x ≤ 1'] },
        { texto: 'Los dos a la vez: el único número que está en los dos tramos es 1.', ecuacion: ['[1; 2] ∩ [−1; 1] = {1}'] },
        { texto: '[1; 2] y [−1; 1] miran un solo término; [−1; 2] junta los dos tramos; «ningún número» no ve que comparten el 1.' }],
      respuesta: [neg('A'), ': solo x = 1'] },
    { nivel: 3, titulo: 'Tangente al revés', enunciado: '¿Cuál es el rango de y = π/2 − 2 · arctan x?',
      alternativas: ['[−π/2; 3π/2]', '⟨−π; π⟩', '⟨0; 2π⟩', '⟨0; π⟩', '⟨−π/2; 3π/2⟩'],
      datos: [D5.rango, D5.neg],
      solucion: [{ texto: 'El arco tangente va de −π/2 a π/2, sin los bordes. Por −2, el orden se invierte:', ecuacion: ['−π < −2 · arctan x < π'] },
        { texto: 'Se suma π/2:', ecuacion: ['−π/2 < y < 3π/2'] },
        { texto: '[−π/2; 3π/2] pone bordes que no se alcanzan. ⟨−π; π⟩ olvida el π/2. ⟨0; 2π⟩ multiplica también el π/2 por 2. ⟨0; π⟩ olvida el 2.' }],
      respuesta: [neg('E'), ': ', dF('⟨−π/2; 3π/2⟩')] },
    { nivel: 3, titulo: 'Enteros del dominio', enunciado: '¿Cuánto suman los números enteros del dominio de y = arccos((x + 1)/3)?',
      alternativas: ['−3', '0', '−7', '7', '−5'],
      datos: [D5.dom],
      solucion: [{ texto: 'Lo de adentro, (x + 1)/3, tiene que estar entre −1 y 1. Se multiplica por 3 y se resta 1:', ecuacion: ['−3 ≤ x + 1 ≤ 3', SEP, '−4 ≤ x ≤ 2'] },
        { texto: 'Los enteros son −4, −3, −2, −1, 0, 1 y 2, que suman −7.', ecuacion: ['−4 − 3 − 2 − 1 + 0 + 1 + 2 = −7'] },
        { texto: '−3 deja fuera el −4. 0 suma solo −1, 0 y 1. 7 cambia el signo del 1: con x − 1, los enteros van de −2 a 4. −5 olvida el −2.' }],
      respuesta: [neg('C'), ': −7'] },
    { nivel: 3, titulo: 'Arma el rango', enunciado: 'La función y = a · arcsen x + d, con a positivo, tiene rango [−π/2; 3π/2]. ¿Cuánto valen a y d?',
      alternativas: ['a = 1, d = π/2', 'a = 2, d = π/2', 'a = 2, d = π', 'a = 4, d = π/2', 'a = 1, d = π'],
      datos: [D5.rango],
      solucion: [{ texto: 'El rango pedido mide 2π, y el de arcsen x mide π: hay que estirarlo al doble.', ecuacion: ['3π/2 − (−π/2) = 2π', SEP, 'a = 2'] },
        { texto: 'Con a = 2 el rango sería [−π; π]; para que empiece en −π/2 hay que subirlo π/2:', ecuacion: ['d = π/2'] },
        { texto: 'a = 1 no estira; a = 4 estira el doble; d = π sube de más.' }],
      respuesta: [neg('B'), ': a = 2 y d = π/2'] },
  ];

  // «Ahora tú» de la idea 5: el dominio (1), el rango de a · arcfn x + d (2) y el de p · arcsen x + q · arccos x (3).
  const lin5 = (b, c) => `${b === 1 ? '' : b === -1 ? '−' : ent(b)}x${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''}`;
  const intervalo = (lo, hi) => `[${numTxt(lo)}; ${numTxt(hi)}]`;
  function casoDominio(rr) {
    let fn, b, c;
    // Fuera el de la predicción (arcsen(2x − 1)) y los de tri-24 de la prueba del curso (auditoría, 3 dic).
    do { fn = rr.uno(['sen', 'cos']); b = rr.uno([2, 3, 4, -2, -3]); c = rr.ent(-4, 4); } while ((fn === 'sen' && b === 2 && c === -1) || (fn === 'sen' && b === 3 && c === -2) || (fn === 'cos' && b === 2 && c === 3));
    const p1 = (-1 - c) / b, p2 = (1 - c) / b, ok = intervalo(Math.min(p1, p2), Math.max(p1, p2));
    const q1 = (-1 + c) / b, q2 = (1 + c) / b;
    return {
      pregunta: ['¿Cuál es el dominio de y = ', `${NOMBRE[fn]}(${lin5(b, c)})?`],
      datos: [D5.dom, D5.neg],
      opciones: opcionesFI(ok, [
        { id: 'copia', texto: '[−1; 1]', error: 'IN14', siFuera: `Es cierto que lo de adentro va de −1 a 1, pero lo de adentro es ${lin5(b, c)}, no x: falta despejar x.` },
        { id: 'signo', texto: intervalo(Math.min(q1, q2), Math.max(q1, q2)), error: 'IN15', siFuera: `Despejar está bien, pero al pasar el ${ent(c)} se cambia su signo.` },
        { id: 'divide', texto: intervalo(Math.min(-1 - c, 1 - c), Math.max(-1 - c, 1 - c)), error: 'IN16', siFuera: `Pasar el ${ent(c)} está bien, pero falta dividir entre ${b}.` },
        { id: 'orden', texto: b < 0 ? null : intervalo(-1 / b - c, 1 / b - c), error: 'INV-DESPEJE', siFuera: 'Hay que restar primero y dividir después; en otro orden el tramo cambia.' },
      ]),
      solucion: { texto: `Lo de adentro va de −1 a 1; se despeja x${b < 0 ? ' (al dividir entre un negativo, el orden se invierte)' : ''}.`, ecuacion: [`−1 ≤ ${lin5(b, c)} ≤ 1`, SEP, `x en ${ok}`] },
    };
  }
  const RAMA_G = { sen: [-90, 90], cos: [0, 180], tan: [-90, 90] };
  function rangoTxt(fn, a, d) {
    const [r0, r1] = RAMA_G[fn], lo = Math.min(a * r0, a * r1) + d, hi = Math.max(a * r0, a * r1) + d;
    return fn === 'tan' ? `⟨${piG(lo)}; ${piG(hi)}⟩` : `[${piG(lo)}; ${piG(hi)}]`;
  }
  function casoRango(rr) {
    const fn = rr.uno(['sen', 'cos', 'tan']), a = rr.uno([2, 3, -1, -2]), d = rr.uno([-180, -90, -45, 45, 90, 180]);
    const ok = rangoTxt(fn, a, d), otra = fn === 'cos' ? 'sen' : 'cos';
    return {
      pregunta: ['¿Cuál es el rango de ', txtFun(a, d, fn), '?'],
      datos: [D5.rango, D5.neg],
      opciones: opcionesFI(ok, [
        { id: 'sinD', texto: rangoTxt(fn, a, 0), error: 'INV-RANGO-D', siFuera: `Estirar la rama está bien, pero falta sumarle ${piG(d)} a los dos bordes.` },
        { id: 'sinA', texto: rangoTxt(fn, 1, d), error: 'INV-RANGO-A', siFuera: `Sumar ${piG(d)} está bien, pero antes hay que multiplicar los bordes de la rama por ${a}.` },
        { id: 'rama', texto: fn === 'tan' ? ok.replace('⟨', '[').replace('⟩', ']') : rangoTxt(otra, a, d), error: fn === 'tan' ? 'IN18' : 'IN7', siFuera: fn === 'tan' ? 'Los bordes están bien, pero el arco tangente no los alcanza: el rango es abierto.' : `La cuenta está bien, pero esa es la rama del ${NOMBRE[otra]}, no la del ${NOMBRE[fn]}.` },
        { id: 'menos', texto: rangoTxt(fn, -a, d), error: 'IN29', siFuera: `Sumar ${piG(d)} está bien, pero el número que multiplica es ${a}, con su signo.` },
      ]),
      solucion: { texto: `Se toman los bordes de la rama, se multiplican por ${a}${a < 0 ? ' (el orden se invierte)' : ''} y se les suma ${piG(d)}.`, ecuacion: ['Rango: ', dF(ok)] },
    };
  }
  function rangoPQ(p, q) {
    const k = p - q, lo = Math.min(-90 * k, 90 * k) + 90 * q, hi = Math.max(-90 * k, 90 * k) + 90 * q;
    return [lo, hi];
  }
  const txtPQ = (p, q) => `y = ${p === 1 ? '' : p + ' · '}arcsen x ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q) + ' · '}arccos x`;
  function casoPQ(rr) {
    let p, q; do { p = rr.uno([1, 2, 3, 4]); q = rr.uno([1, 2, 3, -1]); } while (p === q || (p === 2 && q === 1));
    const [lo, hi] = rangoPQ(p, q), ok = `[${piG(lo)}; ${piG(hi)}]`;
    const sLo = Math.min(-90 * p, 90 * p) + Math.min(0, 180 * q), sHi = Math.max(-90 * p, 90 * p) + Math.max(0, 180 * q);
    const k = p - q, l11 = Math.min(-90 * k, 90 * k) + 180 * q, h11 = Math.max(-90 * k, 90 * k) + 180 * q;
    const kk = p + q, l2 = Math.min(-90 * kk, 90 * kk) + 90 * q, h2 = Math.max(-90 * kk, 90 * kk) + 90 * q;
    return {
      pregunta: ['¿Cuál es el rango de ', txtPQ(p, q), '?'],
      datos: [D5.comp, D5.rango, D5.neg],
      opciones: opcionesFI(ok, [
        { id: 'suma', texto: `[${piG(sLo)}; ${piG(sHi)}]`, error: 'INV-SUMA-RANGOS', siFuera: 'Cada rango por separado está bien, pero los dos términos dependen del mismo x: no llegan a sus bordes a la vez.' },
        { id: 'pi', texto: `[${piG(l11)}; ${piG(h11)}]`, error: 'IN11', siFuera: 'Reemplazar el arco coseno está bien, pero los dos suman π/2, no π.' },
        { id: 'solo', texto: `[${piG(-90 * p)}; ${piG(90 * p)}]`, error: 'INV-SUMA-RANGOS', siFuera: `El arco seno por ${p} está bien, pero falta el término del arco coseno, que también cambia el rango.` },
        { id: 'signo', texto: kk === 0 ? null : `[${piG(l2)}; ${piG(h2)}]`, error: 'INV-SIGNO', siFuera: `Usar π/2 − arcsen x está bien, pero ese menos multiplica: queda ${kx(p - q, 'arcsen x')}, no ${kx(p + q, 'arcsen x')}.` },
      ]),
      solucion: { texto: 'Se cambia el arco coseno por π/2 menos el arco seno, y queda una sola inversa:', ecuacion: [p === q ? `y = ${piG(90 * q)}` : `y = ${kx(p - q, 'arcsen x')}${masAng(90 * q)}`, SEP, 'Rango: ', dF(ok)] },
    };
  }
  const RES5 = [['cos', 2, -90], ['sen', -2, 90], ['tan', 2, 90], ['sen', 3, 0], ['cos', -1, 180], ['tan', -1, 45], ['cos', -2, 180], ['sen', 2, 45]];
  function resuelveRango(fn, a, d) {
    const [r0, r1] = RAMA_G[fn], ok = rangoTxt(fn, a, d), f = x => a * FX[fn](x) + rad(d);
    const xs = fn === 'tan' ? [-1.7, 1.7] : [-1, 1], vals = xs.map(f), lo = Math.min(...vals), hi = Math.max(...vals);
    return {
      enunciado: ['¿Cuál es el rango de ', txtFun(a, d, fn), '?'],
      datos: [D5.rango, D5.neg],
      dibujo: figC(GRAF({ curvas: [base(fn)], alt: `La gráfica de y = ${NOMBRE[fn]} x, punteada` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden todos los valores que toma y cuando x recorre su dominio.'] },
        { tipo: 'datos', texto: [`La función es el ${NOMBRE[fn]} de x, multiplicado por ${a} y con ${piG(d)} sumado.`] },
        { tipo: 'regla', texto: [`Se parte del rango de ${NOMBRE[fn]} x y se le hace lo mismo que a la función: multiplicar por ${a}${a < 0 ? ', que invierte el orden,' : ''} y sumar ${piG(d)}.`], ecuacion: [`${fn === 'tan' ? '−π/2 <' : piG(r0) + ' ≤'} ${NOMBRE[fn]} x ${fn === 'tan' ? '< π/2' : '≤ ' + piG(r1)}`] },
        { tipo: 'cuentas', texto: ['Los bordes, por el número de adelante y más el que se suma:'], ecuacion: [`${vez(a, piG(r0))}${masAng(d)} = ${piG(a * r0 + d)}`, SEP, `${vez(a, piG(r1))}${masAng(d)} = ${piG(a * r1 + d)}`],
          dibujo: figC(GRAF({ curvas: [base(fn), { puntos: fn === 'tan' ? muestra(f, -1.7, 1.7) : muestra(f, -1, 1), color: FAM[fn] }], poligonos: [franjaY(Math.max(-1.6 * PI, Math.min(lo, hi)), Math.min(1.6 * PI, Math.max(lo, hi)))], alt: `La gráfica de ${txtFun(a, d, fn)} y su rango en violeta` })) },
        { tipo: 'sentido', texto: [fn === 'tan' ? 'El arco tangente no llega a sus bordes, así que el rango es abierto.' : 'Los bordes se alcanzan en x = −1 y en x = 1, así que el rango es cerrado.'] },
      ],
      respuesta: ['Rango: ', dF(ok)],
    };
  }

  // «En el mundo» de la idea 5: la mayor distancia por la superficie de la Tierra.
  const MUNDO5 = {
    hecho: 'Ningún lugar está a más de 20 000 km',
    parrafos: [
      'Una fórmula clásica para medir la distancia entre dos ciudades por la superficie de la Tierra, la ley de los cosenos de la esfera, calcula primero el ángulo entre las dos, visto desde el centro de la Tierra, con un arco coseno.',
      ['La distancia es ese ángulo por el radio de la Tierra:',
        { linea: ['d = R · arccos(…)'] },
        'El arco coseno va de 0 a π, así que la distancia va de 0 a π veces el radio. Con unos 6371 km de radio, nada queda a más de unos 20 000 km por la superficie: media vuelta.'],
    ],
    pregunta: {
      texto: 'Si se hiciera lo mismo en la Luna, de unos 1737 km de radio, ¿cuál sería la mayor distancia posible?',
      opciones: [
        { id: 'c', texto: 'Unos 5457 km', correcta: true },
        { id: 'vuelta', texto: 'Unos 10 914 km', error: 'IN28', siFuera: 'Multiplicar por el radio está bien, pero el ángulo llega a π, media vuelta: con 2π se contaría la vuelta entera.' },
        { id: 'cuarto', texto: 'Unos 2728 km', error: 'IN7', siFuera: 'Multiplicar por el radio está bien, pero π/2 es el borde del arco seno; el arco coseno llega a π.' },
      ],
      porque: 'El rango de d = R · arccos(…) va de 0 a π · R. Con un radio de 1737 km, el borde es de unos 5457 km.',
    },
    fuente: 'Distancia por la ley de los cosenos esférica (C. Veness, movable-type.co.uk); radios medios: Tierra 6371 km, Luna 1737 km (NASA).',
  };

  const graficaReflejo = {
    id: 'grafica-reflejo',
    titulo: 'Dominio, rango y gráfica',
    pregunta: '¿Qué números entran y qué ángulos salen de una inversa?',
    temas: ['Dominio, rango y gráfica'],
    pieza: 'trig-ct',
    aprendizaje: 'La gráfica de una inversa es el reflejo de su rama; el dominio sale de lo que acepta y el rango, de su rama movida.',
    actividad: 'Estirar y subir la gráfica del arco seno hasta que su rango cambie.',
    lee: {
      tarjetas: [
        { titulo: 'De la rueda a la gráfica', texto: ['Cada punto de la mitad derecha de la rueda tiene un giro ', TH, ' y una altura u. El arco seno los junta al revés: a cada altura u le da su giro. Si se anotan como puntos (u; θ), sale la gráfica del arco seno.'],
          pieza: 'trig-pos', dibujo: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 40 }, arcos: [ramaArco('sen'), giro(40, { rotulo: undefined })], segmentos: [altura(40)], puntos: [P_(40, { color: 'h', rotulo: 'P: 40°', lado: 'ne' })], alt: 'Rueda de radio 1 con la mitad derecha en violeta; la canastilla giró 40° y su altura está marcada en naranja' }), estado: {} } },
        { titulo: 'Un reflejo', texto: 'La gráfica de y = sen x en su rama y la de y = arcsen x son reflejos en la recta y = x, como en un espejo: el punto (π/6; 1/2) de una pasa a (1/2; π/6) en la otra.',
          pieza: 'trig-ct', dibujo: { datos: REFLEJO(), estado: {} } },
        { titulo: 'Las letras del examen', texto: 'En el examen se escribe y = arcsen x: ahí x es el número que entra (lo que antes llamamos u) y y es el ángulo que sale. El dominio son los x que entran; el rango, los y que salen.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número que multiplica al arco seno y el que se le suma. Mira qué le pasa a la franja violeta, el rango, y si cambia el tramo de x.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'La gráfica es la del arco seno, multiplicada por a y subida d. El eje y va en múltiplos de π.',
      mision: {
        texto: 'Haz que el rango sea [0; π].',
        logrado: val => val.d === 90 && Math.abs(val.a) === 1,
        bien: 'Listo: el rango mide π, como el del arco seno, y empieza en 0.',
      },
      voz: '¿Cambia el tramo de x cuando mueves a y d?',
      leyenda: [
        { s: 'a', t: 'el número que multiplica al arco seno' },
        { s: 'd', t: 'el número que se suma' },
        { s: dF('franja'), t: 'el rango: los valores de y' },
        { s: dO('punteada'), t: 'la gráfica de y = arcsen x' },
      ],
      controles: [
        { id: 'a', etiqueta: 'a', opciones: [{ valor: -1, texto: '−1' }, { valor: 1, texto: '1' }, { valor: 2, texto: '2' }], inicio: 2 },
        { id: 'd', etiqueta: 'd', opciones: [{ valor: -90, texto: '−π/2' }, { valor: 0, texto: '0' }, { valor: 90, texto: 'π/2' }], inicio: 0 },
      ],
      dibujo: val => ({ datos: trans5(val.a, val.d), estado: {} }),
      lectura: val => lectura5(val.a, val.d),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora el número cambia por dentro: y = arcsen(2x − 1). ¿Para qué valores de x existe y?',
      datos: ['El arco seno acepta números de −1 a 1.'],
      voz: 'Lo que entra en el arco seno ya no es x.',
      opciones: [
        { id: 'c', texto: 'De 0 a 1', correcta: true },
        { id: 'copia', texto: 'De −1 a 1', error: 'IN14', siFuera: 'El arco seno sí acepta de −1 a 1, pero lo que entra es 2x − 1. Con x = 1/2 ya vale 0, y con x = −1 vale −3.' },
        { id: 'signo', texto: 'De −1 a 0', error: 'IN15', siFuera: 'Despejar está bien pensado, pero el −1 se pasa sumando: con x = −1, 2x − 1 vale −3 y no entra.' },
        { id: 'divide', texto: 'De 0 a 2', error: 'IN16', siFuera: 'Sumar 1 está bien, pero falta dividir entre 2: con x = 2, 2x − 1 vale 3 y no entra.' },
      ],
      dibujo: { datos: GRAF({ curvas: [base('sen')], alt: 'La gráfica de y = arcsen x, punteada, con x de −1 a 1' }), estado: {} },
      revelar: { datos: GRAF({ curvas: [base('sen'), { puntos: muestra(x => Math.asin(2 * x - 1), 0, 1), color: 'o' }], poligonos: [franjaX(0, 1)], alt: 'La gráfica de y = arcsen(2x − 1) existe solo para x de 0 a 1, marcado en el eje' }), estado: {} },
      coincide: 'Coincide: 2x − 1 va de −1 a 1 justo cuando x va de 0 a 1.',
      noCoincide: 'Revisemos: se pide −1 ≤ 2x − 1 ≤ 1; sumando 1 y dividiendo entre 2, x va de 0 a 1.',
    },
    mira: {
      haz: ['Pon 2x − 1 adentro', 'Estira y sube el rango', 'Prueba con los otros arcos'],
      pieza: 'trig-ct',
      datos: GRAF({
        curvas: [base('sen', { desde: 1 }), { puntos: muestra(x => Math.asin(2 * x - 1), 0, 1), color: 'o', desde: 2 }, { puntos: muestra(x => 2 * Math.asin(2 * x - 1) + PI / 2, 0, 1), color: 'o', desde: 3 }],
        poligonos: [franjaX(-1, 1, { desde: 1, hasta: 1 }), franjaX(0, 1, { desde: 2 }), franjaY(-PI / 2, 3 * PI / 2, { desde: 3 })],
        alt: 'La gráfica de arcsen x; la de arcsen(2x − 1), con x de 0 a 1; y la de 2 arcsen(2x − 1) + π/2, con rango de −π/2 a 3π/2',
      }),
      voz: 'Lo de adentro mueve el dominio; lo de afuera, el rango.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La gráfica de y = arcsen x existe de x = −1 a x = 1 y sube de −π/2 a π/2: ese es su rango.', ecuacion: ['Dominio: [−1; 1]', SEP, 'Rango: ', dF('[−π/2; π/2]')] },
        { estado: { corte: 2 }, texto: 'Si adentro va 2x − 1, ese número es el que va de −1 a 1. Al despejar x, el dominio queda de 0 a 1.', ecuacion: ['−1 ≤ 2x − 1 ≤ 1', SEP, '0 ≤ x ≤ 1'] },
        { estado: { corte: 3 }, texto: 'Lo de afuera mueve el rango: por 2 se estira a [−π; π] y con + π/2 sube a [−π/2; 3π/2]. El dominio no cambia.', ecuacion: ['y = 2 · arcsen(2x − 1) + π/2', SEP, 'Rango: ', dF('[−π/2; 3π/2]')] },
        { estado: { corte: 3 }, texto: 'Con el arco coseno se parte de [0; π] y con el arco tangente, de ⟨−π/2; π/2⟩, que acepta cualquier x. Si a es negativo, los bordes se cambian de lugar.', ecuacion: ['Rango de arccos x: ', dF('[0; π]')] },
      ],
    },
    regla: {
      texto: 'La gráfica de una inversa es el reflejo de su rama en la recta y = x. En y = a · arcsen(bx + c) + d, el dominio sale de pedir que bx + c esté entre −1 y 1, y el rango, de multiplicar por a los bordes de la rama y sumarles d. Si a es negativo, los bordes cambian de lugar.',
      ecuacion: ['−1 ≤ bx + c ≤ 1', SEP, 'arcsen: ', dF('[−π/2; π/2]'), SEP, 'arccos: ', dF('[0; π]'), SEP, 'arctan: ', dF('⟨−π/2; π/2⟩')],
      condicion: 'lo que entra cumple lo que acepta la inversa: de −1 a 1 en el arco seno y en el arco coseno, y cualquier número en el arco tangente.',
      voz: 'Adentro, el dominio; afuera, el rango.',
      // La regla habla del reflejo: se ven la recta y = x, la rama del seno y su reflejo, con nombre (lector en frío, 3 dic:
      // antes había tres gráficas sin la recta y = x, una punteada sin nombre y «arccos» encimado con la marca π).
      dibujo: { pieza: 'trig-ct', datos: REFLEJO(), estado: {} },
    },
    mundo: MUNDO5,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelveRango(...RES5[((sem % RES5.length) + RES5.length) % RES5.length]) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'Primero mira qué entra; después, qué sale.',
      generar(sem) { return sinRepetir([casoDominio, casoRango, casoPQ][((sem % 3) + 3) % 3], sem, graficaReflejo); },
    },
  };

  // ======================= Idea 6: componer sin cancelar a ciegas =======================
  // Cambia: el giro θ de la canastilla, de −180° a 360°. · Permanece: la rueda y la rama del arco seno. · Progresa: el
  // giro Q que devuelve la máquina «seno y después arco seno». · Se reserva: la máquina del coseno (la predicción). ·
  // Debe verse: la máquina devuelve θ solo si θ está en la rama; si no, otro giro con la misma altura.
  // La predicción no se ve en el juego: el juego solo usa la máquina del seno.
  const red = a => Math.round(a * 1e6) / 1e6;
  const vuelta6 = g => ARC.sen(Math.sin(rad(g)));
  function maquina6(g) {
    const q = red(vuelta6(g)), h = Math.sin(rad(g)), mismo = Math.abs(q - g) < 1e-6, enRama = !mismo && Math.abs(Math.cos(rad(q)) - Math.cos(rad(g))) < 1e-9;
    return RUEDA({
      objeto: { tipo: 'rueda', r: 1, cabina: g },
      // El ángulo va junto a su punto (lector en frío, 3 dic: «150°» quedaba pegado a Q y «30°» junto al eje).
      arcos: [ramaArco('sen'), giro(g, { r: 0.3, espiral: 6, rotulo: undefined }), ...(mismo ? [] : [{ de: 0, a: q, r: 0.6, espiral: 0, flecha: false, color: 'f' }])],
      rectas: [{ y: h, color: 'o' }],
      // Si P y Q caen en el mismo punto (300° y −60°), un solo rótulo para los dos.
      puntos: [P_(g, { color: 'h', rotulo: mismo ? `P = Q: ${GR(g)}` : enRama ? `P: ${GR(g)}; Q: ${GR(q)}` : `P: ${GR(g)}`, lado: ladoDe(g), abierto: !mismo }),
        ...(mismo || enRama ? [] : [P_(q, { color: 'f', rotulo: `Q: ${GR(q)}`, lado: ladoDe(q) })])],
      alt: `Rueda de radio 1: la canastilla P giró ${GR(g)}; la máquina toma su altura, ${valTxt(h)}, y devuelve ${GR(q)}${mismo ? ', el mismo giro' : ', el punto Q de la rama violeta'}`,
    });
  }
  function lectura6(g) {
    const q = red(vuelta6(g)), mismo = Math.abs(q - g) < 1e-6;
    return [`arcsen(sen ${GR(g)}) = ${GR(q)}: `, mismo ? 'vuelve el mismo giro' : dF('vuelve otro giro')];
  }
  const D6 = {
    vuelve: 'arcsen(sen θ) es el ángulo de [−π/2; π/2] con el mismo seno que θ.',
    vuelveC: 'arccos(cos θ) es el ángulo de [0; π] con el mismo coseno que θ.',
    vuelveT: 'arctan(tan θ) es el ángulo de ⟨−π/2; π/2⟩ con la misma tangente que θ.',
    reduc: 'sen(π − θ) = sen θ; cos(−θ) = cos θ; tan(θ − π) = tan θ.',
    pita: 'En un triángulo rectángulo, el cuadrado de la hipotenusa es la suma de los cuadrados de los catetos.',
    razones: 'sen = opuesto/hipotenusa; cos = adyacente/hipotenusa; tan = opuesto/adyacente.',
    siempre: 'sen(arcsen u) = u y cos(arccos u) = u si u está entre −1 y 1.',
  };
  // Ejemplos de la idea 6 (cuentas rehechas aparte con Math: cada composición evaluada en coma flotante).
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Ida y vuelta', enunciado: '¿Cuánto vale sen(arcsen(2/5))?',
      datos: [D6.siempre],
      solucion: [{ texto: 'arcsen(2/5) es un ángulo cuyo seno es 2/5. Al tomar su seno, vuelve 2/5: 2/5 está entre −1 y 1.' }],
      respuesta: [dO('2/5')] },
    { nivel: 1, titulo: 'Dentro de la rama', enunciado: '¿Cuánto vale arcsen(sen(π/5))?',
      datos: [D6.vuelve],
      solucion: [{ texto: 'π/5 ya está entre −π/2 y π/2: es el ángulo de la rama con ese seno, así que vuelve el mismo.' }],
      respuesta: [dH('π/5')] },
    { nivel: 1, titulo: 'Coseno de vuelta', enunciado: '¿Cuánto vale cos(arccos(−0,3))?',
      datos: [D2.def],
      solucion: [{ texto: '−0,3 está entre −1 y 1: existe un ángulo con ese coseno, y su coseno es −0,3.' }],
      respuesta: [dI('−0,3')] },
    { nivel: 1, titulo: 'Tangente de vuelta', enunciado: '¿Cuánto vale arctan(tan(π/3))?',
      datos: [D6.vuelveT],
      solucion: [{ texto: 'π/3 está entre −π/2 y π/2: es el ángulo de la rama, y vuelve el mismo.' }],
      respuesta: [dH('π/3')] },
    { nivel: 1, titulo: 'Un número que no entra', enunciado: '¿Existe sen(arcsen(3))?',
      datos: ['arcsen u existe solo si u está entre −1 y 1.'],
      solucion: [{ texto: 'arcsen(3) no existe: ningún ángulo tiene seno 3. Sin ese ángulo, no hay seno que tomar.' }],
      respuesta: [neg('No existe')] },
    { nivel: 2, titulo: 'Fuera de la rama', enunciado: '¿Cuánto vale arcsen(sen(5π/6))?',
      datos: [D6.vuelve, D6.reduc],
      figura: figR(RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 150 }, arcos: [ramaArco('sen'), giro(150)], puntos: [P_(150, { color: 'h', rotulo: 'P' })], alt: 'Rueda de radio 1 con la canastilla P girada 150°, fuera de la mitad derecha violeta' })),
      solucion: [{ texto: '5π/6 no está en la rama. Con el mismo seno está π − 5π/6:', ecuacion: [dO('sen'), '(5π/6) = ', dO('sen'), '(π/6)'] },
        { texto: 'π/6 sí está en la rama: es el que devuelve el arco seno.' }],
      respuesta: [dH('π/6')] },
    { nivel: 2, titulo: 'Un giro negativo', enunciado: '¿Cuánto vale arccos(cos(−π/4))?',
      datos: [D6.vuelveC, D6.reduc],
      solucion: [{ texto: '−π/4 no está en [0; π]. Con el mismo coseno está π/4:', ecuacion: [dI('cos'), '(−π/4) = ', dI('cos'), '(π/4)'] },
        { texto: 'π/4 está en la mitad de arriba: es la respuesta.' }],
      respuesta: [dH('π/4')] },
    { nivel: 2, titulo: 'Con un triángulo', enunciado: '¿Cuánto vale cos(arcsen(3/5))?',
      datos: [D6.pita, D6.razones],
      solucion: [{ texto: 'El arco seno de 3/5 es un ángulo agudo θ con cateto opuesto 3 e hipotenusa 5. El cateto que falta mide 4:', ecuacion: ['√(5² − 3²) = √16 = 4'] },
        { texto: 'Entonces el coseno es el adyacente entre la hipotenusa:', ecuacion: [dI('cos'), ' θ = 4/5'] }],
      respuesta: [dI('4/5')] },
    { nivel: 2, titulo: 'Tangente del arco coseno', enunciado: '¿Cuánto vale tan(arccos(5/13))?',
      datos: [D6.pita, D6.razones],
      solucion: [{ texto: 'El arco coseno de 5/13 es un ángulo θ con adyacente 5 e hipotenusa 13. El opuesto mide 12:', ecuacion: ['√(13² − 5²) = √144 = 12'] },
        { texto: 'La tangente es el opuesto entre el adyacente:', ecuacion: [dO('tan'), ' θ = 12/5'] }],
      respuesta: [dO('12/5')] },
    { nivel: 2, titulo: 'Media vuelta de más', enunciado: '¿Cuánto vale arctan(tan(3π/4))?',
      datos: [D6.vuelveT, D6.reduc],
      solucion: [{ texto: '3π/4 no está en la rama. Media vuelta antes, la tangente es la misma:', ecuacion: ['3π/4 − π = −π/4'] },
        { texto: '−π/4 sí está entre −π/2 y π/2.' }],
      respuesta: [dH('−π/4')] },
    { nivel: 3, titulo: 'Dos que no se cancelan', enunciado: 'Calcula E = arcsen(sen(2π/3)) + arccos(cos(4π/3)).',
      alternativas: ['π', '2π', '0', '5π/3', '2π/3'],
      datos: [D6.vuelve, D6.vuelveC, 'sen(π − θ) = sen θ; cos(2π − θ) = cos θ.'],
      solucion: [{ texto: '2π/3 no está en [−π/2; π/2]; con el mismo seno está π/3. 4π/3 no está en [0; π]; con el mismo coseno está 2π/3.', ecuacion: ['arcsen(sen(2π/3)) = π/3', SEP, 'arccos(cos(4π/3)) = 2π/3'] },
        { texto: 'Se suman:', ecuacion: ['E = π/3 + 2π/3 = π'] },
        { texto: '2π cancela los dos a ciegas: 2π/3 + 4π/3. 0 cancela el seno a ciegas y usa −2π/3 para el coseno. 5π/3 solo arregla el seno: π/3 + 4π/3. 2π/3 toma cos(4π/3) como 1/2, sin el signo: π/3 + π/3.' }],
      respuesta: [neg('A'), ': ', dH('π')] },
    { nivel: 3, titulo: 'Coseno negativo dentro', enunciado: '¿Cuánto vale sen(arccos(−8/17))?',
      alternativas: ['−15/17', '8/17', '225/289', '15/17', '17/15'],
      datos: [D6.pita, D6.razones, 'arccos de un número negativo está entre π/2 y π.'],
      solucion: [{ texto: 'θ = arccos(−8/17) está en el segundo cuadrante, donde el seno es positivo.' },
        { texto: 'El triángulo de lados 8 y 17 tiene el otro cateto de 15:', ecuacion: ['√(17² − 8²) = √225 = 15'] },
        { texto: 'Entonces el seno es 15/17. −15/17 pone el signo del coseno; 8/17 cancela a ciegas; 225/289 olvida la raíz; 17/15 invierte la razón.' }],
      respuesta: [neg('D'), ': ', dO('15/17')] },
    { nivel: 3, titulo: 'Tangente con signo', enunciado: '¿Cuánto vale tan(arcsen(−5/13))?',
      alternativas: ['−5/13', '−5/12', '5/12', '−12/5', '−12/13'],
      datos: [D6.pita, D6.razones, 'arcsen de un número negativo está entre −π/2 y 0.'],
      solucion: [{ texto: 'θ = arcsen(−5/13) está en el cuarto cuadrante: seno negativo, coseno positivo.' },
        { texto: 'El triángulo de 5 y 13 tiene el otro cateto de 12, así que el coseno es 12/13:', ecuacion: [dO('tan'), ' θ = (−5/13) / (12/13) = −5/12'] },
        { texto: '−5/13 cancela a ciegas; 5/12 pierde el signo; −12/5 invierte la razón; −12/13 da el coseno con signo cambiado.' }],
      respuesta: [neg('B'), ': ', dO('−5/12')] },
    { nivel: 3, titulo: 'Dónde se cancela', enunciado: '¿Para qué valores de θ entre 0 y 2π se cumple arccos(cos θ) = θ?',
      alternativas: ['[0; π/2]', '[−π/2; π/2]', '[0; 2π]', '[π; 2π]', '[0; π]'],
      datos: [D6.vuelveC],
      solucion: [{ texto: 'El arco coseno devuelve el mismo θ solo si θ ya está en su rama, de 0 a π.' },
        { texto: '[0; π/2] se queda corto; [−π/2; π/2] es la rama del arco seno; [0; 2π] cancela a ciegas; en [π; 2π] devuelve 2π − θ.' }],
      respuesta: [neg('E'), ': ', dF('[0; π]')] },
    { nivel: 3, titulo: 'Suma de dos cruces', enunciado: 'Calcula E = cos(arctan(3/4)) + sen(arccos(4/5)).',
      alternativas: ['1', '7/5', '8/5', '12/25', '31/20'],
      datos: [D6.pita, D6.razones],
      solucion: [{ texto: 'arctan(3/4): opuesto 3, adyacente 4, hipotenusa 5; su coseno es 4/5.' },
        { texto: 'arccos(4/5): adyacente 4, hipotenusa 5, opuesto 3; su seno es 3/5.', ecuacion: ['E = 4/5 + 3/5 = 7/5'] },
        { texto: '1 confunde la suma con sen² + cos² = 1. 8/5 cancela a ciegas el segundo: 4/5 + 4/5. 12/25 multiplica en vez de sumar: 4/5 · 3/5. 31/20 cancela a ciegas los dos: 3/4 + 4/5.' }],
      respuesta: [neg('B'), ': 7/5'] },
  ];

  // «Ahora tú» de la idea 6: la inversa de la función fuera de la rama (1), una composición cruzada (2) y una suma de
  // examen (3).
  const FUERA6 = { sen: [120, 135, 150, 210, 240, -120, -150, 300, 330], cos: [-30, -60, -120, 210, 240, 300, 330, -45, 225], tan: [120, 135, 150, -120, 210, 240, -135, 300] };
  const vuelta = (fn, g) => (fn === 'sen' ? ARC.sen(Math.sin(rad(g))) : fn === 'cos' ? ARC.cos(Math.cos(rad(g))) : ARC.tan(Math.tan(rad(g))));
  function casoVuelta(rr) {
    const fn = rr.uno(['sen', 'cos', 'tan']), g = rr.uno(FUERA6[fn]), q = red(vuelta(fn, g)), ok = piG(q);
    const otra = fn === 'sen' ? red(180 - q) : fn === 'cos' ? red(-q) : red(q + 180);
    return {
      pregunta: [`¿Cuánto vale ${NOMBRE[fn]}(${fn}(${piG(g)}))?`],
      datos: [fn === 'sen' ? D6.vuelve : fn === 'cos' ? D6.vuelveC : D6.vuelveT, D6.reduc],
      opciones: opcionesFI(ok, [
        { id: 'cancela', texto: piG(g), error: 'IN3', siFuera: `Deshacer la función está bien pensado, pero ${piG(g)} no está en la rama de ${NOMBRE[fn]}: vuelve otro ángulo con el mismo valor.` },
        { id: 'otra', texto: piG(otra), error: 'IN1', siFuera: `Ese ángulo tiene el mismo ${fn === 'sen' ? 'seno' : fn === 'cos' ? 'coseno' : 'valor de tangente'}, pero tampoco es de la rama de ${NOMBRE[fn]}.` },
        { id: 'signo', texto: q !== 0 ? piG(-q) : null, error: 'IN24', siFuera: 'El tamaño del ángulo está bien, pero al reducir se puso un signo que no va.' },
        { id: 'resta', texto: piG(red(g - 360 * Math.round(g / 360))), error: 'IN4', siFuera: 'Quitar vueltas no basta: el ángulo que queda tiene que estar en la rama.' },
      ]),
      solucion: { texto: `${piG(g)} no está en la rama; se busca el ángulo de la rama con el mismo valor.`, ecuacion: [`${NOMBRE[fn]}(${fn}(${piG(g)})) = `, dH(ok)] },
    };
  }
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  // Composiciones cruzadas: externa(interna(±a/h)). Devuelve el valor exacto con su signo.
  const CRUCES = [['cos', 'sen'], ['sen', 'cos'], ['tan', 'cos'], ['tan', 'sen'], ['sen', 'tan'], ['cos', 'tan']];
  function cruce(ext, int, a, b, c, neg) {
    // interna: sen → a/c, cos → a/c, tan → a/b; el ángulo θ de su rama.
    const u = int === 'tan' ? a / b : a / c, uu = neg ? -u : u, th = rad(ARC[int](uu));
    const val = ext === 'sen' ? Math.sin(th) : ext === 'cos' ? Math.cos(th) : Math.tan(th);
    return { uTxt: (neg ? '−' : '') + (int === 'tan' ? qt(a, b) : qt(a, c)), val };
  }
  const fracDe = (v, dens) => { for (const d of dens) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-9) return qt(n, d); } return fx(v); };
  function casoCruce(rr) {
    const [ext, int] = rr.uno(CRUCES), [a, b, c] = rr.uno(TRIPLES), neg = rr() < 0.4;
    const C = cruce(ext, int, a, b, c, neg), dens = [a, b, c, c * c], ok = fracDe(C.val, dens);
    const uVal = neg ? -(int === 'tan' ? a / b : a / c) : (int === 'tan' ? a / b : a / c);
    return {
      pregunta: ['Si ', dU(int, 'u'), ` = ${C.uTxt}, ¿cuánto vale ${ext}(${NOMBRE[int]} `, dU(int, 'u'), ')?'],
      datos: [D6.pita, D6.razones, `${NOMBRE[int]} de un número ${neg ? 'negativo' : 'positivo'} está en ${int === 'cos' ? (neg ? '⟨π/2; π]' : '[0; π/2⟩') : neg ? '⟨−π/2; 0⟩' : '⟨0; π/2⟩'}.`],
      opciones: opcionesFI(ok, [
        { id: 'cancela', texto: fracDe(uVal, dens), error: 'IN8', siFuera: `Cancelar sirve cuando la función y la inversa son la misma; aquí son distintas (${ext} y ${NOMBRE[int]}): hay que armar el triángulo.` },
        { id: 'sinRaiz', texto: ext !== 'tan' && int !== 'tan' ? fracDe(Math.sign(C.val) * C.val * C.val, [c * c]) : null, error: 'IN9', siFuera: 'Usar Pitágoras está bien, pero el cateto que falta es la raíz de la resta, no la resta.' },
        { id: 'recip', texto: Math.abs(C.val) > 1e-9 ? fracDe(1 / C.val, dens) : null, error: 'IN10', siFuera: 'El triángulo está bien, pero la razón va al revés: queda la recíproca.' },
        { id: 'signo', texto: fracDe(-C.val, dens), error: 'INV-SIGNO-RAIZ', siFuera: `El triángulo está bien, pero el signo sale del cuadrante del ángulo: ${NOMBRE[int]}(${C.uTxt}) está ${int === 'cos' ? (neg ? 'en el segundo' : 'en el primero') : neg ? 'en el cuarto' : 'en el primero'}.` },
      ]),
      solucion: { texto: 'Se dibuja el triángulo del ángulo de adentro, se halla el lado que falta con Pitágoras y se pone el signo de su cuadrante.', ecuacion: [`${ext}(${NOMBRE[int]}(${C.uTxt})) = `, ext === 'cos' ? dI(ok) : dO(ok)] },
    };
  }
  const FUERA_S = [120, 135, 150, 210, 240, -120, -135, -150];
  const FUERA_C = [-60, -45, -120, 210, 240, 300, 315, 225];
  function casoSuma6(rr) {
    const a = rr.uno(FUERA_S), b = rr.uno(FUERA_C), qa = red(vuelta('sen', a)), qb = red(vuelta('cos', b)), E = qa + qb;
    return {
      pregunta: [`Calcula arcsen(sen(${piG(a)})) más arccos(cos(${piG(b)})).`],
      datos: [D6.vuelve, D6.vuelveC, D6.reduc],
      opciones: opcionesFI(piG(E), [
        { id: 'ambos', texto: piG(a + b), error: 'IN3', siFuera: 'Cancelar está bien pensado, pero los dos ángulos están fuera de sus ramas: no vuelven los mismos.' },
        { id: 'sen', texto: piG(a + qb), error: 'IN3', siFuera: 'El arco coseno está bien, pero el primer ángulo no está en la rama del arco seno: vuelve otro.' },
        { id: 'cos', texto: piG(qa + b), error: 'IN3', siFuera: 'El arco seno está bien, pero el segundo ángulo no está en la rama del arco coseno: vuelve otro.' },
        { id: 'signo', texto: piG(qa - qb), error: 'IN24', siFuera: 'Los dos ángulos de las ramas están bien, pero se suman, no se restan.' },
      ]),
      solucion: { texto: 'Cada ángulo se cambia por el de su rama con el mismo valor; después se suma.', ecuacion: [`${piG(qa)} + ${piG(qb)} = `, dH(piG(E))] },
    };
  }
  const RES6 = [['cos', 'sen', 3, 4, 5, false], ['tan', 'cos', 8, 15, 17, false], ['sen', 'cos', 5, 12, 13, true], ['cos', 'tan', 7, 24, 25, false], ['tan', 'sen', 3, 4, 5, true], ['sen', 'tan', 5, 12, 13, false], ['cos', 'sen', 8, 15, 17, true], ['sen', 'cos', 7, 24, 25, false]];
  function resuelveCruce(ext, int, a, b, c, neg) {
    const C = cruce(ext, int, a, b, c, neg), ok = fracDe(C.val, [a, b, c]);
    const lados = int === 'tan' ? `opuesto ${a} y adyacente ${b}` : int === 'sen' ? `opuesto ${a} e hipotenusa ${c}` : `adyacente ${a} e hipotenusa ${c}`;
    const falta = int === 'tan' ? `la hipotenusa mide ${c}` : int === 'sen' ? `el adyacente mide ${b}` : `el opuesto mide ${b}`;
    const cuad = int === 'cos' ? (neg ? 'segundo cuadrante: seno positivo, coseno y tangente negativos' : 'primer cuadrante: todo positivo') : neg ? 'cuarto cuadrante: coseno positivo, seno y tangente negativos' : 'primer cuadrante: todo positivo';
    return {
      enunciado: ['Si ', dU(int, 'u'), ` = ${C.uTxt}, ¿cuánto vale ${ext}(${NOMBRE[int]} `, dU(int, 'u'), ')?'],
      datos: [D6.pita, D6.razones],
      pasos: [
        { tipo: 'pide', texto: [`Piden el ${ext === 'sen' ? 'seno' : ext === 'cos' ? 'coseno' : 'valor de la tangente'} de un ángulo θ del que solo se sabe ${int === 'sen' ? 'el seno' : int === 'cos' ? 'el coseno' : 'la tangente'}.`] },
        { tipo: 'datos', texto: [`θ = ${NOMBRE[int]}(${C.uTxt}). Sin el signo, es un ángulo agudo de un triángulo con ${lados}.`] },
        { tipo: 'regla', texto: ['Con Pitágoras se halla el lado que falta; el signo sale del cuadrante en que cae θ, según la rama de la inversa.'], ecuacion: ['cateto² + cateto² = hipotenusa²'] },
        { tipo: 'cuentas', texto: [`El lado que falta: ${falta}. θ cae en el ${cuad}.`], ecuacion: [`${ext}(${NOMBRE[int]}(${C.uTxt})) = ${ok}`] },
        { tipo: 'sentido', texto: [`No es ${C.uTxt}: la función y la inversa son distintas y no se cancelan.`] },
      ],
      respuesta: [ext === 'cos' ? dI(ok) : dO(ok)],
    };
  }

  // «En el mundo» de la idea 6: la brújula del celular y el arco tangente.
  const MUNDO6 = {
    hecho: 'La brújula electrónica corrige al arco tangente',
    parrafos: [
      'Una brújula electrónica, como la de muchos celulares, sabe hacia dónde mira con un sensor magnético que mide dos números: cuánto del campo de la Tierra va hacia adelante y cuánto hacia el costado. El rumbo es el ángulo cuya tangente es el cociente de los dos.',
      ['Pero el arco tangente solo devuelve media vuelta:',
        { linea: ['arctan(tan 225°) = 45°'] },
        'Mirar al suroeste y mirar al noreste darían el mismo resultado. Por eso el programa de la brújula mira también los signos de los dos números y corrige el ángulo con media vuelta, 180°, cuando hace falta.'],
    ],
    pregunta: {
      texto: 'Los dos números del sensor son negativos y su cociente es 1. Si se ponen como un punto (x; y) del plano, ¿qué ángulo θ le corresponde, medido como en esta unidad?',
      opciones: [
        { id: 'c', texto: '225°', correcta: true },
        { id: 'cancela', texto: '45°', error: 'IN3', siFuera: 'Es cierto que arctan(1) = 45°, pero con los dos números negativos el punto está del otro lado: la brújula tiene que sumar 180°.' },
        { id: 'signo', texto: '−45°', error: 'IN29', siFuera: 'Mirar los signos está bien, pero el cociente es positivo: el arco tangente da 45°, y falta sumar 180°.' },
      ],
      porque: 'El arco tangente de 1 es 45°, pero con los dos números negativos el punto está en el tercer cuadrante, media vuelta más allá: 45° + 180° = 225°.',
    },
    fuente: 'M. J. Caruso, «Applications of Magnetic Sensors for Low Cost Compass Systems», Honeywell SSEC (2000).',
  };

  const componer = {
    id: 'componer',
    titulo: 'Componer sin cancelar a ciegas',
    pregunta: '¿Cuándo una inversa deshace a su función?',
    temas: ['Propiedades'],
    pieza: 'trig-pos',
    aprendizaje: 'sen(arcsen u) = u siempre; arcsen(sen θ) = θ solo si θ está en la rama; sen(arccos u) sale de un triángulo.',
    actividad: 'Girar la canastilla y ver qué giro devuelve la máquina del seno y el arco seno.',
    lee: {
      tarjetas: [
        { titulo: 'Una máquina de dos pasos', texto: ['Una máquina toma el giro ', TH, ' de la canastilla, mide su altura (el seno) y le aplica el arco seno. Hacer una función y después otra se llama componer.'],
          pieza: 'trig-pos', dibujo: { datos: maquina6(40), estado: {} } },
        { titulo: 'La pregunta', texto: '¿La máquina siempre devuelve el giro con el que empezó? Si el arco seno solo da giros de su rama, quizá no.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la canastilla P y mira el punto Q que devuelve la máquina, en la rama violeta. ¿Cuándo coinciden?' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'La máquina mide la altura de P y le aplica el arco seno. Q es el giro que devuelve.',
      mision: {
        texto: 'Busca un giro distinto de 30° que la máquina convierta en 30°.',
        logrado: val => val.g !== 30 && Math.abs(vuelta6(val.g) - 30) < 1e-6,
        bien: 'Listo: tiene la misma altura que 30°, y la máquina devuelve el de la rama.',
      },
      voz: '¿Cuándo vuelve el mismo giro?',
      leyenda: [
        { s: TH, t: 'el giro de la canastilla P' },
        { s: dF('Q'), t: 'el giro que devuelve la máquina' },
        { s: dO('altura'), t: 'la altura de P, su seno' },
        { s: dF('rama'), t: 'la del arco seno, de −90° a 90°' },
      ],
      controles: [{ id: 'g', etiqueta: 'θ', color: 'c-h', min: -180, max: 360, paso: 15, inicio: 60, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: maquina6(val.g), estado: {} }),
      lectura: val => lectura6(val.g),
      minimo: 3,
    },
    predice: {
      pregunta: 'Otra máquina mide el avance y le aplica el arco coseno. ¿Cuánto vale arccos(cos(−60°))?',
      datos: ['cos(−60°) = 1/2.', 'El arco coseno da giros de 0° a 180°.'],
      voz: '¿Está −60° en la rama del arco coseno?',
      opciones: [
        { id: 'c', texto: '60°', correcta: true },
        { id: 'cancela', texto: '−60°', error: 'IN3', siFuera: 'Deshacer es la idea, pero −60° no está entre 0° y 180°: el arco coseno no lo puede devolver.' },
        { id: 'vuelta', texto: '300°', error: 'IN4', siFuera: 'Es −60° con una vuelta más, y tiene coseno 1/2, pero pasa de 180°: no es de la rama.' },
        { id: 'otro', texto: '120°', error: 'IN1', siFuera: 'Está en la rama, pero su coseno es −1/2, no 1/2: su canastilla está a la izquierda.' },
      ],
      dibujo: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: -60 }, arcos: [giro(-60)], puntos: [P_(-60, { color: 'h', rotulo: 'P' })], alt: 'Rueda de radio 1 con la canastilla P girada −60°, debajo del eje' }), estado: {} },
      revelar: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: -60 }, arcos: [ramaArco('cos'), giro(-60, { rotulo: undefined }), { de: 0, a: 60, r: 0.6, espiral: 0, flecha: false, color: 'f' }], rectas: [{ x: 0.5, color: 'i' }], puntos: [P_(-60, { color: 'h', rotulo: 'P: −60°', lado: 'no', abierto: true }), P_(60, { color: 'f', rotulo: 'Q: 60°', lado: 'ne' })],
        alt: 'P girada −60° y Q en 60°, con el mismo avance 1/2; solo Q está en la mitad de arriba' }), estado: {} },
      coincide: 'Coincide: −60° no está en la mitad de arriba; con el mismo avance está 60°, y ese vuelve.',
      noCoincide: 'Revisemos: el avance es 1/2, y el giro de la mitad de arriba con avance 1/2 es 60°.',
    },
    mira: {
      haz: ['Busca en la rama', 'Mira el giro que sale', 'Cambia el orden', 'Mezcla dos funciones'],
      pieza: 'trig-pos',
      datos: RUEDA({
        objeto: { tipo: 'rueda', r: 1, cabina: -60 },
        arcos: [giro(-60, { desde: 1, rotulo: undefined }), ramaArco('cos', { desde: 2 }), { de: 0, a: 60, r: 0.6, espiral: 0, flecha: false, color: 'f', desde: 3 }],
        rectas: [{ x: 0.5, color: 'i', desde: 1 }],
        puntos: [P_(-60, { color: 'h', rotulo: 'P: −60°', lado: 'no', abierto: true, desde: 1 }), P_(60, { color: 'f', rotulo: 'Q: 60°', lado: 'ne', desde: 3 })],
        alt: 'P en −60° con avance 1/2; la mitad de arriba en violeta; Q en 60°, el giro de la rama con el mismo avance',
      }),
      voz: 'La inversa solo devuelve giros de su rama.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Primero la función: el coseno de −60° es el avance de P, 1/2.', ecuacion: [dI('cos'), '(−60°) = 1/2'] },
        { estado: { corte: 2 }, texto: 'Después la inversa: el arco coseno busca en su rama, la mitad de arriba. −60° no está ahí.', ecuacion: ['0 ≤ arccos ', dI('u'), ' ≤ π'] },
        { estado: { corte: 3 }, texto: 'En la rama, el giro con avance 1/2 es 60°: no vuelve el de partida.', ecuacion: ['arccos(cos(−60°)) = ', dH('60°')] },
        { estado: { corte: 3 }, texto: 'En el otro orden sí se deshace siempre: el arco coseno da un giro con coseno u, y su coseno es u.', ecuacion: [dI('cos'), '(arccos ', dI('u'), ') = ', dI('u')] },
        { estado: { corte: 3 }, texto: 'Con funciones distintas no se cancela nada: sen(arccos u) es el seno de un giro de la rama, y sale de un triángulo.', ecuacion: [dO('sen'), '(arccos(3/5)) = 4/5'] },
      ],
    },
    regla: {
      texto: 'La función tras su inversa deshace siempre: el seno del arco seno de u es u. La inversa tras la función deshace solo en la rama; si θ no está en ella, arcsen(sen θ) da el ángulo de la rama con el mismo seno. Con funciones distintas se arma un triángulo y se pone el signo del cuadrante.',
      // Cada condición en su renglón (lector en frío, 3 dic: «si −π/2 ≤» quedaba al final de una línea y «θ ≤ π/2» en la otra).
      ecuacion: [dO('sen'), '(arcsen ', dO('u'), ') = ', dO('u'), SEP, 'arcsen(', dO('sen'), ' ', TH, ') = ', TH, SEP, 'si −π/2 ≤ ', TH, ' ≤ π/2', SEP, 'arccos(', dI('cos'), ' ', TH, ') = ', TH, SEP, 'si 0 ≤ ', TH, ' ≤ π'],
      condicion: 'u está en el dominio de la inversa, y θ está en su rama si se quiere que la inversa devuelva el mismo θ.',
      voz: 'Antes de cancelar, mira la rama.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 150 }, arcos: [ramaArco('sen'), giro(150, { rotulo: undefined }), { de: 0, a: 30, r: 0.6, espiral: 0, flecha: false, color: 'f' }], rectas: [{ y: 0.5, color: 'o' }], puntos: [P_(150, { color: 'h', rotulo: 'P: 150°', lado: 'no', abierto: true }), P_(30, { color: 'f', rotulo: 'Q: 30°', lado: 'ne' })],
        alt: 'P en 150°, fuera de la rama del arco seno; la máquina devuelve Q en 30°, con la misma altura' }), estado: {} },
    },
    mundo: MUNDO6,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveCruce(...RES6[((sem % RES6.length) + RES6.length) % RES6.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Antes de cancelar, mira si el ángulo está en la rama.',
      generar(sem) { return sinRepetir([casoVuelta, casoCruce, casoSuma6][((sem % 3) + 3) % 3], sem, componer); },
    },
  };

  // ---------- Laboratorio (sin preguntas; con los colores de la unidad) ----------
  // Las tres mesas de antes conservan su id y casi todos sus retos (k pasa a llamarse u, x pasa a θ).
  // Mesa 1: cuatro inversas con u de −2 a 2, en una ventana más grande; si la recta no corta, no hay ángulo.
  const VLAB = { x: [-2.3, 2.3], y: [-2.2, 2.2] };
  const hay = (fn, v) => Number.isFinite(ARC[fn](v));
  function mesaRamas(fn, v) {
    const t = ARC[fn](v), d = RUEDA({ ventana: VLAB, arcos: [ramaArco(fn)], puntos: [...huecosRama(fn)], rectas: [], segmentos: [], rotulos: [] });
    if (fn === 'sen') d.rectas.push({ y: v, color: 'o' });
    else if (fn === 'cos') d.rectas.push({ x: v, color: 'i' });
    else if (fn === 'tan') { d.rectas.push({ x: 1, color: 'o' }); d.puntos.push({ x: 1, y: v, color: 'o', rotulo: `(1; ${fx(v, 1)})`, lado: 'e' }); }
    else { d.rectas.push({ y: 1, color: 'i' }); d.puntos.push({ x: v, y: 1, color: 'i', rotulo: `(${fx(v, 1)}; 1)`, lado: 'n' }); }
    if (Number.isFinite(t)) { d.arcos.push(giro(t, { r: 0.4 })); d.puntos.push(P_(t, { color: 'h' })); }
    else d.rotulos.push({ x: 0, y: -1.6, texto: 'no corta: no hay ángulo' });
    d.alt = Number.isFinite(t) ? `${NOMBRE[fn]}(${fx(v, 1)}) = ${GR(t)}: el giro de la rama violeta` : `${NOMBRE[fn]}(${fx(v, 1)}) no existe: la recta queda fuera de la rueda`;
    return d;
  }
  // Mesa 2: arcsen(sen θ), arccos(cos θ) y arctan(tan θ) con θ de −360° a 360°.
  const cancela = (fn, g) => {
    const sinDef = fn === 'tan' && Math.abs(Math.cos(rad(g))) < 1e-9;
    const t = sinDef ? NaN : red(vuelta(fn, g));
    return { t, sinDef, dentro: !sinDef && Math.abs(t - g) < 1e-6 };
  };
  function mesaCancela(fn, g) {
    const c = cancela(fn, g);
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: g },
      arcos: [ramaArco(fn), giro(g, { r: 0.3, espiral: 6 }), ...(c.dentro || c.sinDef ? [] : [{ de: 0, a: c.t, r: 0.6, espiral: 0, flecha: false, color: 'f', rotulo: GR(c.t) }])],
      puntos: [P_(g, { color: 'h', rotulo: 'P', abierto: !c.dentro }), ...(c.dentro || c.sinDef ? [] : [P_(c.t, { color: 'f', rotulo: 'Q' })])],
      alt: c.sinDef ? `θ = ${GR(g)}: la tangente no existe` : `θ = ${GR(g)}; ${NOMBRE[fn]}(${fn} θ) devuelve ${GR(c.t)}, en la rama violeta` });
  }
  // Mesa 3: las gráficas de arcsen, arccos y arctan como reflejo de su rama en y = x (escala real).
  const VREF = { x: [-1.8, 3.4], y: [-1.8, 3.4] };
  const mu = (a, b, h) => Array.from({ length: 65 }, (_, i) => { const t = a + (b - a) * i / 64; return [t, h(t)]; });
  const GRAFR = {
    sen: { rama: mu(-PI / 2, PI / 2, Math.sin), inv: Math.asin },
    cos: { rama: mu(0, PI, Math.cos), inv: Math.acos },
    tan: { rama: mu(Math.atan(-1.8), Math.atan(3.3), Math.tan), inv: Math.atan },
  };
  function mesaReflejo(fn, v) {
    const G = GRAFR[fn], t = G.inv(v);
    const inv = fn === 'tan' ? mu(-1.8, 3.4, Math.atan) : G.rama.map(([a, b]) => [b, a]);
    return { ventana: VREF, nombres: ['x', 'y'], numeros: 1,
      segmentos: [{ de: [-1.7, -1.7], a: [3.3, 3.3], grosor: 'contorno', discontinua: true }],
      rotulos: [{ x: 2.95, y: 2.35, texto: 'y = x' }],
      curvas: [{ puntos: G.rama, color: FAM[fn], discontinua: true }, { puntos: inv, color: FAM[fn] }],
      puntos: [{ x: v, y: t, color: 'h' }, { x: t, y: v, color: FAM[fn], abierto: true }],
      alt: `La rama de ${fn}, punteada, y su reflejo en y = x, la gráfica de ${NOMBRE[fn]}; el punto (${fx(v, 2)}; ${fx(t, 2)})` };
  }
  const mismo = (gd, v) => Object.keys(v).every(c => gd[c] === v[c]);
  const paso1 = v => Math.round(v * 10) / 10;
  const MAX_ARCCOS = (() => { let m = -Infinity; for (let i = -20; i <= 20; i++) m = Math.max(m, Math.acos(i / 20)); return m; })();
  const invitaciones = [
    [
      { texto: 'Con arcsen o arccos, busca el mayor u que todavía tiene ángulo.',
        logrado: v => (v.fn === 'sen' || v.fn === 'cos') && hay(v.fn, v.u) && !hay(v.fn, paso1(v.u + 0.1)),
        bien: 'Con u = 1 la recta apenas toca la rueda; un paso más y no corta.' },
      { texto: 'Haz que la inversa devuelva un ángulo negativo.',
        logrado: v => hay(v.fn, v.u) && ARC[v.fn](v.u) < -1e-9,
        bien: 'Solo arcsen y arctan dan negativos: sus ramas bajan del eje.' },
      { texto: 'Con arccot, consigue justo 135°.',
        logrado: v => v.fn === 'cot' && Math.abs(ARC.cot(v.u) - 135) < 1e-9,
        bien: 'cot 135° = −1: el punto (−1; 1) cae en la mitad de arriba.' },
      { texto: 'Guarda arcsen u y arccos u con el mismo u, y suma los dos ángulos.',
        logrado: (v, guardados) => guardados.some(gd => mismo(gd, v)) && (v.fn === 'sen' || v.fn === 'cos') && hay(v.fn, v.u)
          && guardados.some(gd => gd.u === v.u && gd.fn !== v.fn && (gd.fn === 'sen' || gd.fn === 'cos') && Math.abs(ARC[gd.fn](gd.u) + ARC[v.fn](v.u) - 90) < 1e-9),
        bien: 'Siempre suman 90°: arcsen u y arccos u se reparten un cuarto de vuelta.' },
    ],
    [
      { texto: 'Haz que la inversa devuelva el mismo θ.',
        logrado: v => cancela(v.fn, v.g).dentro,
        bien: 'θ estaba en la rama violeta: solo ahí la inversa deshace la función.' },
      { texto: 'Con arcsen, busca el θ más grande que todavía vuelve igual.',
        logrado: v => v.fn === 'sen' && cancela('sen', v.g).dentro && !cancela('sen', v.g + 15).dentro,
        bien: '90° es el borde de la rama; más allá, arcsen devuelve otro ángulo.' },
      { texto: 'Con arccos, elige un θ negativo y mira que devuelve −θ.',
        logrado: v => v.fn === 'cos' && v.g < 0 && v.g > -180 && Math.abs(cancela('cos', v.g).t + v.g) < 1e-6,
        bien: 'El coseno no ve el signo de θ; la rama de arriba devuelve −θ.' },
      { texto: 'Guarda dos θ distintos con los que la inversa devuelva el mismo ángulo.',
        logrado: (v, guardados) => guardados.some(gd => mismo(gd, v)) && !cancela(v.fn, v.g).sinDef
          && guardados.some(gd => gd.fn === v.fn && gd.g !== v.g && !cancela(gd.fn, gd.g).sinDef && Math.abs(cancela(gd.fn, gd.g).t - cancela(v.fn, v.g).t) < 1e-6),
        bien: 'Muchos giros, un solo ángulo de vuelta: la rama guarda uno por cada valor.' },
    ],
    [
      { texto: 'Haz que el punto carmín y su reflejo coincidan.',
        logrado: v => Math.abs(GRAFR[v.fn].inv(v.u) - v.u) < 1e-9,
        bien: 'Coinciden solo sobre la recta y = x: ahí el reflejo no se mueve.' },
      { texto: 'Con arccos, lleva el punto carmín lo más alto posible.',
        logrado: v => v.fn === 'cos' && Math.acos(v.u) > MAX_ARCCOS - 1e-9,
        bien: 'arccos(−1) = π: el techo de su rango, que va de 0 a π.' },
      { texto: 'Con arcsen, deja el punto carmín justo a la altura π/6.',
        logrado: v => v.fn === 'sen' && Math.abs(Math.asin(v.u) - PI / 6) < 1e-9,
        bien: 'π/6 rad es 30°: el ángulo cuyo seno es 1/2.' },
      { texto: 'Con arccos, guarda u y −u, y compara las dos alturas.',
        logrado: (v, guardados) => guardados.some(gd => mismo(gd, v)) && v.fn === 'cos' && v.u !== 0
          && guardados.some(gd => gd.fn === 'cos' && Math.abs(gd.u + v.u) < 1e-9),
        bien: 'Suman π: arccos(−u) es lo que le falta a arccos u para llegar a π.' },
    ],
  ];
  const LAB = [
    {
      id: 'cuatro-ramas', titulo: 'Cuatro inversas, u libre', pieza: 'trig-pos',
      consigna: 'Elige la inversa y mueve u entre −2 y 2. Mira qué corte cae en la rama violeta y cuándo ya no hay corte.',
      controles: [
        { id: 'fn', etiqueta: 'Inversa', opciones: [{ valor: 'sen', texto: 'arcsen' }, { valor: 'cos', texto: 'arccos' }, { valor: 'tan', texto: 'arctan' }, { valor: 'cot', texto: 'arccot' }], inicio: 'cos' },
        { id: 'u', etiqueta: 'u', min: -2, max: 2, paso: 0.1, inicio: -0.6, decimales: 1 },
      ],
      dibujo: val => ({ datos: mesaRamas(val.fn, val.u), estado: {} }),
      lectura: val => {
        const t = ARC[val.fn](val.u);
        return Number.isFinite(t) ? [`${NOMBRE[val.fn]}(${fx(val.u, 1)}) = `, dH(GR(t))]
          : [`${NOMBRE[val.fn]}(${fx(val.u, 1)}) no existe: ningún ${val.fn === 'sen' ? 'seno' : 'coseno'} ${val.u > 0 ? 'pasa de 1' : 'baja de −1'}`];
      },
      invitaciones: invitaciones[0],
    },
    {
      id: 'cancela-o-no', titulo: '¿Vuelve el mismo giro?', pieza: 'trig-pos',
      consigna: 'Elige la inversa y gira θ hasta una vuelta en cada sentido. La lectura dice si la inversa devuelve θ u otro giro.',
      controles: [
        { id: 'fn', etiqueta: 'Inversa', opciones: [{ valor: 'sen', texto: 'arcsen' }, { valor: 'cos', texto: 'arccos' }, { valor: 'tan', texto: 'arctan' }], inicio: 'cos' },
        { id: 'g', etiqueta: 'θ', color: 'c-h', min: -360, max: 360, paso: 15, inicio: 240, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: mesaCancela(val.fn, val.g), estado: {} }),
      lectura: val => {
        const c = cancela(val.fn, val.g);
        if (c.sinDef) return [`tan ${GR(val.g)} no existe: no hay nada que invertir`];
        return [`${NOMBRE[val.fn]}(${val.fn} ${GR(val.g)}) = ${GR(c.t)}: `, c.dentro ? 'el mismo giro' : dF('otro giro')];
      },
      invitaciones: invitaciones[1],
    },
    {
      id: 'tres-reflejos', titulo: 'Tres gráficas reflejadas', pieza: 'trig-ct',
      consigna: 'Elige la inversa y mueve u. El punto carmín recorre su gráfica; su reflejo hueco recorre la rama de la función.',
      controles: [
        { id: 'fn', etiqueta: 'Inversa', opciones: [{ valor: 'sen', texto: 'arcsen' }, { valor: 'cos', texto: 'arccos' }, { valor: 'tan', texto: 'arctan' }], inicio: 'cos' },
        { id: 'u', etiqueta: 'u', min: -1, max: 1, paso: 0.05, inicio: 0.5, decimales: 2 },
      ],
      dibujo: val => ({ datos: mesaReflejo(val.fn, val.u), estado: {} }),
      lectura: val => [`${NOMBRE[val.fn]}(${fx(val.u, 2)}) ≈ `, dH(`${fx(GRAFR[val.fn].inv(val.u), 2)} rad`)],
      invitaciones: invitaciones[2],
    },
  ];
  // ---------- Glosario (de 2 a 4 términos por idea, con simple y tres ejemplos) ----------
  const GLOSARIO = [
    { termino: 'función inversa', formas: ['función inversa', 'funciones inversas', 'inversa', 'inversas'],
      def: 'La que hace el camino de vuelta de otra: recibe su salida y devuelve una sola entrada que la produce.',
      simple: 'La que deshace lo que hizo otra función.',
      ejemplos: ['El seno va del giro a la altura; el arco seno, de la altura al giro.', 'sen(π/6) = 1/2, y de vuelta arcsen(1/2) = π/6.', 'Para tener una sola salida, a veces hay que elegir un tramo de entradas.'],
      ver: ['rama', 'arcoseno'] },
    { termino: 'rama', formas: ['rama', 'ramas'],
      def: 'Tramo de ángulos donde la función no repite valores; la inversa responde con uno de ellos. Es su rango.',
      simple: 'El tramo de giros que la inversa se reserva para responder.',
      ejemplos: ['La del arco seno es la mitad derecha de la rueda, de −π/2 a π/2.', 'Una vuelta entera no sirve de rama: repite alturas.', 'Un cuarto de vuelta tampoco: le faltan alturas.'],
      ver: ['función inversa'] },
    { termino: 'arcoseno', simbolo: 'arcsen', formas: ['arcoseno', 'arco seno', 'arcsen'],
      def: 'Para un número u entre −1 y 1, el ángulo entre −π/2 y π/2 cuyo seno es u.',
      simple: 'El giro de la mitad derecha que tiene una altura dada.',
      ejemplos: ['arcsen(√2/2) = π/4.', 'arcsen(−1) = −π/2.', 'arcsen(2) no existe: ningún seno pasa de 1.'],
      ver: ['rama'] },
    { termino: 'arcocoseno', simbolo: 'arccos', formas: ['arcocoseno', 'arco coseno', 'arccos'],
      def: 'Para un número u entre −1 y 1, el ángulo de su rama cuyo coseno es u.',
      simple: 'El giro que corresponde a un avance dado.',
      ejemplos: ['arccos(1) = 0.', 'arccos(√2/2) = π/4.', 'arccos(2) no existe: ningún coseno pasa de 1.'],
      ver: ['avance', 'arcoseno'] },
    { termino: 'avance', formas: ['avance', 'avances'],
      def: 'Cuánto se aparta a la derecha del eje de la rueda un punto que gira: es el coseno del giro.',
      simple: 'Lo que un punto se corre a la derecha del centro.',
      ejemplos: ['Con giro 0, el avance es 1.', 'A la izquierda del eje, el avance es negativo.', 'Arriba del todo, el avance es 0.'],
      ver: ['arcocoseno'] },
    { termino: 'arcotangente', simbolo: 'arctan', formas: ['arcotangente', 'arco tangente', 'arctan'],
      def: 'Para cualquier número u, el ángulo de su rama cuya tangente es u.',
      simple: 'El giro que pone la mancha de luz en un lugar dado.',
      ejemplos: ['arctan(1) = π/4.', 'arctan(0) = 0.', 'arctan(√3) = π/3.'],
      ver: ['mancha de luz'] },
    { termino: 'mancha de luz', formas: ['mancha de luz', 'mancha', 'manchas'],
      def: 'El punto donde el haz de una lámpara toca la pared.',
      simple: 'El círculo de luz que deja una linterna en la pared.',
      ejemplos: ['Con el haz de frente, la mancha queda justo enfrente.', 'Si el haz sube, la mancha sube.', 'Con el haz paralelo a la pared, no hay mancha.'],
      ver: ['arcotangente'] },
    { termino: 'recíproco', formas: ['recíproco', 'recíprocos', 'recíproca'],
      def: 'El número que multiplicado por otro da 1: es 1 entre ese número.',
      simple: 'El número dado vuelta: el de 2 es 1/2.',
      ejemplos: ['El recíproco de 4 es 1/4.', 'El de −2/3 es −3/2.', 'El 0 no tiene recíproco.'],
      ver: ['arcosecante', 'arcocosecante'] },
    { termino: 'arcosecante', simbolo: 'arcsec', formas: ['arcosecante', 'arco secante', 'arcsec'],
      def: 'Para u ≤ −1 o u ≥ 1, el ángulo de [0; π], sin π/2, cuya secante es u.',
      simple: 'El giro que da un largo de haz hasta la pared.',
      ejemplos: ['arcsec(1) = 0.', 'arcsec(−1) = π.', 'arcsec(1/2) no existe.'],
      ver: ['recíproco', 'arcocoseno'] },
    { termino: 'arcocosecante', simbolo: 'arccsc', formas: ['arcocosecante', 'arco cosecante', 'arccsc'],
      def: 'Para u ≤ −1 o u ≥ 1, el ángulo de [−π/2; π/2], sin 0, cuya cosecante es u.',
      simple: 'El giro que se halla con el recíproco y el arco seno.',
      ejemplos: ['arccsc(1) = π/2.', 'arccsc(−1) = −π/2.', 'arccsc(0) no existe.'],
      ver: ['recíproco', 'arcoseno'] },
    { termino: 'arcocotangente', simbolo: 'arccot', formas: ['arcocotangente', 'arco cotangente', 'arccot'],
      def: 'Para cualquier número u, el ángulo entre 0 y π, sin los bordes, cuya cotangente es u.',
      simple: 'El giro de la mitad de arriba con una cotangente dada.',
      ejemplos: ['arccot(1) = π/4.', 'arccot(0) = π/2.', 'arccot(√3) = π/6.'],
      ver: ['arcotangente'] },
    { termino: 'reflejo', formas: ['reflejo', 'reflejos', 'reflejada', 'reflejadas', 'refleja', 'reflejar'],
      def: 'Lo que se ve como en un espejo: cada punto pasa al otro lado de una recta, a igual distancia.',
      simple: 'Lo mismo, pero visto en un espejo.',
      ejemplos: ['Reflejar en y = x cambia (2; 5) por (5; 2).', 'El punto (0; 0) es su propio reflejo.', 'La gráfica de una inversa es el reflejo de la de su función.'],
      ver: ['función inversa'] },
    { termino: 'estirar', formas: ['estirar', 'estira', 'estirada', 'estiran', 'estirado'],
      def: 'Multiplicar los valores de una gráfica por un número mayor que 1: su tramo de valores crece.',
      simple: 'Hacer más alto un tramo, multiplicándolo.',
      ejemplos: ['Por 2, el tramo [−1; 1] pasa a [−2; 2].', 'Por 3, [0; π] pasa a [0; 3π].', 'Por 1, nada cambia.'],
      ver: ['reflejo'] },
    { termino: 'composición', formas: ['composición', 'componer', 'compone', 'compuesta', 'compuestas'],
      def: 'Aplicar una función al resultado de otra, empezando por la de adentro.',
      simple: 'Hacer una operación y después otra con lo que salió.',
      ejemplos: ['sen(arcsen(2/5)): primero el arco seno, después el seno.', 'arcsen(sen(π/5)) = π/5.', 'cos(arcsen(3/5)) = 4/5.'],
      ver: ['cancelar'] },
    { termino: 'cancelar', formas: ['cancelar', 'cancela', 'cancelan', 'se cancelan'],
      def: 'Que una operación deshaga a otra y deje el número de partida.',
      simple: 'Volver justo al punto de partida.',
      ejemplos: ['Sumar 3 y restar 3 se cancelan.', 'sen(arcsen u) = u: se cancelan.', 'arcsen(sen(5π/6)) = π/6: no se cancelan.'],
      ver: ['composición'] },
  ];

  return {
    unidad: 'trigonometria.funciones-trigonometricas-inversas',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: { 'θ': 'el ángulo: el giro que entra en sen, cos o tan y el que sale de una inversa', u: 'el número que entra en una inversa',
      x: 'la variable de una función como y = arcsen(2x − 1)', y: 'el valor de esa función: un ángulo',
      a: 'el número que multiplica a la inversa', b: 'el número que multiplica a x', c: 'el número que se suma a bx', d: 'el número que se suma al final',
      P: 'la canastilla de la rueda', g: 'la gravedad', R: 'el radio' },
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/nucleo/kit/piezas/trig-ct.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/app/sala/holo-ronda.js', '/contenido/escenas/trigonometria/funciones-trigonometricas-inversas.js'],
    glosario: GLOSARIO,
    laboratorio: LAB,
    historia: {
      texto: 'Buscar un ángulo a partir de una razón obligó a nombrar funciones nuevas. En el siglo XVIII, Daniel Bernoulli, Euler y Lagrange probaron varias notaciones; en 1813, John Herschel explicó la del exponente −1, que convivió con la forma «arc». Esa doble escritura todavía confunde: sen⁻¹ x es una inversa, no un recíproco.',
      pregunta: '¿Por qué un mismo símbolo puede significar dos cosas?',
      fuente: { titulo: 'Jeff Miller, «Earliest Uses of Symbols for Trigonometric and Hyperbolic Functions», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Miller/mathsym/trigonometry/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov).
    laboratorioIdeas: { 'cuatro-ramas': ['otras-tres'], 'cancela-o-no': ['componer'], 'tres-reflejos': ['grafica-reflejo'] },
    ideas: [ramaSeno, arcoCoseno, arcoTangente, otrasTres, graficaReflejo, componer],
  };
});
