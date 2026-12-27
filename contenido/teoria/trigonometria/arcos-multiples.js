/*
 * Teoría de «Ángulo doble, mitad y triple» (trigonometria.arcos-multiples), para 5.º de secundaria y preuniversitario.
 * Fuente del contenido: la propuesta docs/etapa16/propuesta-trigonometria.md (Etapa 16, 10 dic 2026; Gerson delegó el
 * criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y rigurosa: duplicar, partir o
 * triplicar el ángulo no hace lo mismo con su seno.
 *
 * Cinco ideas: `angulo-doble` (sen 2x = 2 sen x cos x; cos 2x = cos²x − sen²x y sus otras dos formas), `tangente-doble`
 * (tan 2x = 2 tan x/(1 − tan²x), dónde no existe, y sen 2x y cos 2x con tan x), `degradacion` (sen²x = (1 − cos 2x)/2 y
 * cos²x = (1 + cos 2x)/2), `angulo-mitad` (sen(x/2) y cos(x/2) con ±, el signo por el cuadrante de x/2, y
 * tan(x/2) = (1 − cos x)/sen x) y `angulo-triple` (sen 3x = 3 sen x − 4 sen³x; cos 3x = 4 cos³x − 3 cos x).
 * Objeto de cada primera pantalla (piezas sin cambios; dibujos de prueba): la rueda de la fortuna de radio 1 con dos
 * canastillas (trig-pos, rueda): P gira x y la otra gira el doble (D), la mitad (M) o el triple (R); en la idea 2, la
 * lámpara frente a la pared a 1 m (trig-ct, pared) con las manchas T (haz en x) y U (haz en 2x).
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, «colores por dirección», igual que en Identidades
 * fundamentales):
 *   - carmín (h): los ángulos x, 2x, x/2 y 3x, y sus arcos;
 *   - naranja (o): lo vertical: la altura (el seno de cada giro) y las manchas en la pared (tan x y tan 2x);
 *   - turquesa (i): lo horizontal: el avance (el coseno de cada giro);
 *   - violeta (f): lo que se pide (la respuesta);
 *   - tinta: el radio 1, n, E, ejes y objetos.
 *   Verde: no se usa. Lo comprueba arcos-multiples.test.js.
 * Letras (propuesta §5, campo `letras`): x el ángulo; P, D, M y R las canastillas que giran x, 2x, x/2 y 3x; O el centro;
 * A el punto (1; 0); T y U las manchas de los haces en x y en 2x; n un entero; E la expresión; a y b dos números.
 * Lo que no entra: suma a producto, ecuaciones con ángulo doble y la tangente del triple.
 * Errores: TR12 (docs/investigacion/trigonometria-ideas-erroneas.md); los TRAM-* son hipótesis (E01, E02, E07, E08 y E09
 * de docs/investigacion/etapa16/trigonometria.arcos-multiples.md, que no los mide).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: duplicar, partir o triplicar un ángulo cambia su seno con una regla propia, nunca multiplicando el valor.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: calcula razones del doble, la mitad y el triple, baja potencias y elige el signo de la raíz.
 *   Orden de atención: 1.º el objeto (rueda, lámpara) · 2.º las dos canastillas y sus tramos con color · acción: girar x.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué sen 120° no es 2 sen 60°, y quién decide el signo de sen(x/2)?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-pos.js'), require('../../../nucleo/kit/piezas/trig-ct.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-pos'], root.Kit.piezas['trig-ct']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';

  // ======================= Ayudas (Etapa 16) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180;
  const S = g => Math.sin(rad(g)), C = g => Math.cos(rad(g));
  const fx = (v, d = 2) => Kit.formatear(Math.abs(v) < 5e-10 ? 0 : v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const X = dH('x'), X2 = dH('2x'), XM = dH('x/2'), X3 = dH('3x');
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Fracción simplificada como texto: (−3, 5) → «−3/5»; (4, 2) → «2».
  function fr(p, q) {
    if (q < 0) { p = -p; q = -q; }
    if (p === 0) return '0';
    const m = mcd(p, q), a = Math.abs(p / m), b = q / m;
    return `${p < 0 ? '−' : ''}${a}${b === 1 ? '' : '/' + b}`;
  }
  // Racionales exactos [p, q] para las cuentas de «Ahora tú».
  const R = (p, q = 1) => { const m = mcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / m, s * q / m]; };
  const rS = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), rR = (a, b) => rS(a, [-b[0], b[1]]);
  const rM = (a, b) => R(a[0] * b[0], a[1] * b[1]), rD = (a, b) => R(a[0] * b[1], a[1] * b[0]);
  const rN = a => [-a[0], a[1]];
  const rT = a => fr(a[0], a[1]);
  const rP = a => (a[0] < 0 ? `(${rT(a)})` : rT(a));   // con paréntesis si es negativo
  const rV = a => a[0] / a[1];
  const signoTxt = s => (s > 0 ? 'positivo' : 'negativo');
  const nomF = f => ({ sen: 'seno', cos: 'coseno', tan: 'tangente' })[f];
  // Signo de sen y de cos en cada cuadrante.
  const SG = { 1: [1, 1], 2: [1, -1], 3: [-1, -1], 4: [-1, 1] };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  function azar(sem) {
    let q = (sem * 2654435761 + 1616161) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Valor de un texto exacto («−3/5», «√3/2», «2 − √3», «0,28») para descartar distractores a menos del 2 % de la correcta.
  function aNum(t) {
    const s = String(t).replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (!/^[-+\d./√()]+$/.test(s)) return null;
    try { return Function(`"use strict";return (${s.replace(/(\d|\))(?=√|\()/g, '$1*').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)').replace(/√\(/g, 'Math.sqrt(')});`)(); } catch (e) { return null; }
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto ni quedar a menos del 3 % de la correcta
  // (la app las baraja). Era 2 %: 7/48 contra 1/7 y 107/216 contra 13/27 se confundían (auditoría, 10 dic).
  function opcionesAM(correcta, distractores) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }], vc = aNum(correcta);
    for (const d of distractores) {
      if (!d || d.texto === null || d.texto === undefined || vistos.has(d.texto)) continue;
      const vd = aNum(d.texto);
      if (vc !== null && vd !== null && Math.abs(vd - vc) <= 0.03 * Math.max(Math.abs(vc), 1e-9)) continue;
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
  const ciclo = (xs, sem) => xs[((sem % xs.length) + xs.length) % xs.length];

  // Valores notables exactos, como texto, y sus mitades, dobles y opuestos.
  const SENT = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1', 120: '√3/2', 135: '√2/2', 150: '1/2', 180: '0', 210: '−1/2', 225: '−√2/2', 240: '−√3/2', 270: '−1', 300: '−√3/2', 315: '−√2/2', 330: '−1/2', 360: '0' };
  const senT = g => SENT[((g % 360) + 360) % 360], cosT = g => senT(g + 90);
  const opT = t => (t === '0' ? '0' : t.startsWith('−') ? t.slice(1) : '−' + t);
  const mitadT = t => ({ '1/2': '1/4', '√3/2': '√3/4', '√2/2': '√2/4', 1: '1/2', 0: '0' })[t.replace('−', '')] && (t.startsWith('−') ? '−' : '') + ({ '1/2': '1/4', '√3/2': '√3/4', '√2/2': '√2/4', 1: '1/2', 0: '0' })[t.replace('−', '')];
  const dobleT = t => (t.startsWith('−') ? '−' : '') + ({ '1/2': '1', '√3/2': '√3', '√2/2': '√2', 1: '2', 0: '0' })[t.replace('−', '')];

  // ---------- Figuras ----------
  const ladoDe = g => (C(g) >= -1e-9 ? (S(g) >= -1e-9 ? 'ne' : 'se') : (S(g) >= -1e-9 ? 'no' : 'so'));
  const pt = (g, rotulo, extra = {}) => Object.assign({ x: C(g), y: S(g), color: 'h', rotulo, lado: ladoDe(g) }, extra);
  const giro = (g, extra = {}) => Object.assign({ de: 0, a: g, r: 0.24, espiral: 0, flecha: false, color: 'h' }, extra);
  const altura = (g, extra = {}) => Object.assign({ de: [C(g), 0], a: [C(g), S(g)], color: 'o' }, extra);
  const avance = (g, extra = {}) => Object.assign({ de: [0, 0], a: [C(g), 0], color: 'i' }, extra);
  const radio = (g, extra = {}) => Object.assign({ de: [0, 0], a: [C(g), S(g)], grosor: 'contorno' }, extra);
  const nivel = (y, extra = {}) => Object.assign({ de: [-1.5, y], a: [1.5, y], grosor: 'contorno', discontinua: true }, extra);   // una horizontal de tinta (las rectas de la pieza salen verdes)
  const conLargo = segs => segs.filter(s => Math.hypot(s.a[0] - s.de[0], s.a[1] - s.de[1]) > 1e-9);
  const PA = (extra = {}) => Object.assign({ x: 1, y: 0, rotulo: 'A', lado: 'se' }, extra);
  // La rueda de la fortuna (trig-pos, rueda) de radio 1, sin los nombres de los ejes.
  const VR = { x: [-1.6, 1.6], y: [-1.45, 1.35] };
  const RUEDA = (extra = {}) => {
    const r = Object.assign({ ventana: VR, nombres: ['', ''], objeto: { tipo: 'rueda', r: 1 } }, extra);
    if (r.segmentos) r.segmentos = conLargo(r.segmentos);
    return r;
  };
  const figR = datos => ({ pieza: 'trig-pos', datos, estado: {} });
  // Figura de un ejemplo con cuadrante (auditoría, 10 dic: 1 de 75 ejemplos traía figura): la rueda con el cuadrante
  // donde queda la canastilla P sombreado en carmín y la letra P (con «x» se leía como si x fuera todo el gajo: lector, 10 dic). No se dibuja la canastilla en su sitio exacto, porque en la rueda a
  // escala se mediría lo que se pide; tampoco el cuadrante de x/2 ni el de 2x, que son el paso que se practica.
  const figCuad = (q, alt, o = {}) => figR(RUEDA({
    sectores: [{ de: (q - 1) * 90, a: q * 90, r: 1, color: 'h' }], arcos: o.arcos || [],
    rotulos: [{ x: 0.6 * C((q - 0.5) * 90), y: 0.6 * S((q - 0.5) * 90) - 0.06, texto: o.rot || 'P', color: 'h' }].concat(o.rotulos || []), alt }));
  // La rueda con la canastilla P en g y otra (D, M o R) en k·g, cada una con lo que se le pida: 'alt' o 'av'.
  function dosCanastillas(g, k, letra, o = {}) {
    const g2 = k * g, segs = [radio(g), radio(g2)];
    for (const [ang, que] of [[g, o.deP], [g2, o.deOtra]]) {
      if (que === 'alt' || que === 'los dos') segs.push(altura(ang));
      if (que === 'av' || que === 'los dos') segs.push(avance(ang));
    }
    const ladoP = o.ladoP || (g % 360 < 25 ? 'e' : ladoDe(g));
    return RUEDA(Object.assign({ objeto: { tipo: 'rueda', r: 1, cabina: g },
      arcos: g ? [giro(g, { r: 0.2 })] : [], segmentos: segs.concat(o.segmentos || []),
      puntos: [pt(g, o.rotP || 'P', { lado: ladoP }), pt(g2, o.rotOtra || letra, { lado: o.ladoOtra || ladoDe(g2) })].concat(o.puntos || []),
      rotulos: o.rotulos || [], alt: o.alt }, o.extra || {}));
  }

  // ---------- Dibujos de «En el mundo» (SVG propio, dibujos de prueba: data-prueba) ----------
  const r1 = v => Math.round(v * 10) / 10;
  const svgM = (vb, cuerpo) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="inherit" data-prueba="si">${cuerpo}</svg>`;
  const txtM = (x, y, t, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 16}" font-weight="700" style="fill:${o.c ? `var(--c-${o.c})` : 'currentColor'};stroke:var(--card)" stroke-width="4" paint-order="stroke">${t}</text>`;
  const linM = (x1, y1, x2, y2, o = {}) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" style="stroke:${o.c ? `var(--c-${o.c})` : 'currentColor'}" stroke-width="${o.w || 3}" stroke-linecap="round"${o.d ? ' stroke-dasharray="7 6"' : ''}/>`;
  const arcoM = (cx, cy, r, a, b, o = {}) => `<path d="M${r1(cx + r * Math.cos(rad(a)))} ${r1(cy - r * Math.sin(rad(a)))} A${r} ${r} 0 0 0 ${r1(cx + r * Math.cos(rad(b)))} ${r1(cy - r * Math.sin(rad(b)))}" fill="none" style="stroke:${o.c ? `var(--c-${o.c})` : 'currentColor'}" stroke-width="${o.w || 3}"/>`;
  // 1. Dos chorros de agua que salen del mismo aspersor, a 20° y a 70°, y caen en el mismo sitio.
  const FIG_M1 = (() => {
    const x0 = 40, y0 = 196, L = 250;
    const chorro = (g, d) => `<path d="M${x0} ${y0} Q${x0 + L / 2} ${r1(y0 - L * Math.tan(rad(g)) / 2)} ${x0 + L} ${y0}" fill="none" stroke="currentColor" stroke-width="3"${d ? ' stroke-dasharray="3 7" stroke-linecap="round"' : ''}/>`;
    return { svg: svgM('0 0 340 230', `${linM(10, y0, 330, y0, { w: 2 })}
      <path d="M${x0 - 14} ${y0}h28l-4 -5h-20z" fill="currentColor"/><line x1="${x0}" y1="${y0 - 5}" x2="${x0}" y2="${y0 - 14}" stroke="currentColor" stroke-width="4"/><circle cx="${x0}" cy="${y0 - 16}" r="5" fill="currentColor"/>${chorro(20, true)}${chorro(70, true)}
      ${arcoM(x0, y0, 46, 0, 20, { c: 'h' })}${arcoM(x0, y0, 30, 0, 70, { c: 'h' })}
      ${txtM(x0 + 64, y0 - 8, '20°', { c: 'h', a: 'start' })}${txtM(x0 + 18, y0 - 52, '70°', { c: 'h', a: 'start' })}
      ${txtM(x0 + L, y0 + 24, 'caen aquí')}${txtM(x0, y0 + 24, 'aspersor', { fs: 14 })}`),
      alt: 'Dos chorros de agua salen del mismo aspersor, uno a 20° del suelo y otro a 70°, y caen en el mismo punto' };
  })();

  // ======================= Idea 1: el doble del ángulo =======================
  // Cambia: el giro x de la canastilla P, de 10° a 45°. · Permanece: la rueda de radio 1 y que D gira siempre el doble.
  // Progresa: la altura de D, que se aleja de dos veces la de P. · Se reserva: los giros en que D ya pasó lo más alto (la
  // predicción, 60° y 120°) y el triángulo O, A, D (Mira). · Debe verse: que D no sube el doble que P.
  const D1 = {
    sen2: 'sen 2x = 2 sen x cos x.',
    cos2: 'cos 2x = cos²x − sen²x = 1 − 2\u00a0sen²x = 2\u00a0cos²x − 1.',   // espacio fijo: «2 / sen²x» se partía (lector, 10 dic)
    pit: 'sen²x + cos²x = 1.',
    signos: 'Cuadrante I: sen y cos positivos. II: solo sen positivo. III: ninguno. IV: solo cos positivo.',
    bin: '(a + b)² = a² + 2ab + b² y (a − b)² = a² − 2ab + b².',
    suma: 'sen(a + b) = sen a cos b + cos a sen b; cos(a + b) = cos a cos b − sen a sen b.',
  };
  function rueda1(g) {
    return dosCanastillas(g, 2, 'D', { deP: 'alt', deOtra: 'alt', ladoOtra: 2 * g > 75 ? 'n' : 'ne', puntos: [PA()],
      alt: `Rueda de la fortuna de radio 1: la canastilla P giró ${g}° desde A y la canastilla D, el doble, ${2 * g}°; en naranja, la altura de cada una sobre el centro` });
  }
  const lectura1 = g => ['sen ', X2, ` ≈ ${fx(S(2 * g))}`, SEP, '2 sen ', X, ` ≈ ${fx(2 * S(g))}`];
  // Ejemplos de la idea 1 (cuentas rehechas aparte en arcos-multiples.test.js, con el juez de plantillas/trig-multiples:
  // cada valor con Math.sin y Math.cos en los ángulos que cumplen los datos; cada alternativa incorrecta desde su error,
  // en la tabla DISTRACTORES).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Con el seno y el coseno', enunciado: 'Si sen x = 3/5 y cos x = 4/5, ¿cuánto vale sen 2x?',
      datos: [D1.sen2],
      solucion: [{ texto: 'Se reemplazan los dos valores en la fórmula del seno del doble:', ecuacion: ['sen 2x = 2 · 3/5 · 4/5 = 24/25'] }],
      respuesta: ['sen ', X2, ' = ', dF('24/25')] },
    { nivel: 1, titulo: 'Coseno del doble con el seno', enunciado: 'Si sen x = 1/3, ¿cuánto vale cos 2x?',
      datos: [D1.cos2],
      solucion: [{ texto: 'Se conoce el seno: conviene la forma que solo lleva seno.', ecuacion: ['cos 2x = 1 − 2 · (1/3)² = 1 − 2/9 = 7/9'] }],
      respuesta: ['cos ', X2, ' = ', dF('7/9')] },
    { nivel: 1, titulo: 'Coseno del doble con el coseno', enunciado: 'Si cos x = 3/4, ¿cuánto vale cos 2x?',
      datos: [D1.cos2],
      solucion: [{ texto: 'Se conoce el coseno: conviene la forma que solo lleva coseno.', ecuacion: ['cos 2x = 2 · (3/4)² − 1 = 9/8 − 1 = 1/8'] }],
      respuesta: ['cos ', X2, ' = ', dF('1/8')] },
    { nivel: 1, titulo: 'Un producto que se junta', enunciado: '¿Cuánto vale 2 sen 15° cos 15°?',
      datos: [D1.sen2, 'sen 30° = 1/2, sen 45° = √2/2 y sen 60° = √3/2.'],
      solucion: [{ texto: 'Es la fórmula del seno del doble leída de derecha a izquierda, con x = 15°:', ecuacion: ['2 sen 15° cos 15° = sen 30° = 1/2'] }],
      respuesta: [dF('1/2')] },
    { nivel: 1, titulo: 'Una resta de cuadrados', enunciado: '¿Cuánto vale cos²15° − sen²15°?',
      datos: [D1.cos2, 'cos 30° = √3/2, cos 45° = √2/2 y cos 60° = 1/2.'],
      solucion: [{ texto: 'Es la primera forma del coseno del doble, con x = 15°:', ecuacion: ['cos²15° − sen²15° = cos 30° = √3/2'] }],
      respuesta: [dF('√3/2')] },
    { nivel: 2, titulo: 'En el segundo cuadrante', enunciado: 'Si sen x = 5/13 y x está en el cuadrante II, ¿cuánto vale sen 2x?',
      datos: [D1.sen2, D1.pit, D1.signos],
      figura: figR(RUEDA({ arcos: [giro(157.38, { r: 0.14 })], segmentos: [radio(157.38), altura(157.38), avance(157.38)], puntos: [pt(157.38, 'P')],
        rotulos: [{ x: -1.05, y: 0.12, texto: '5/13', color: 'o', ancla: 'end' }, { x: -0.5, y: -0.17, texto: '?', color: 'i' }],
        alt: 'Rueda de radio 1 con la canastilla P en el cuadrante II: la altura mide 5/13 y el avance hacia la izquierda está marcado con «?»' })),
      solucion: [{ texto: 'Falta el coseno. Sale de la pitagórica, y en el cuadrante II es negativo:', ecuacion: ['cos²x = 1 − 25/169 = 144/169', SEP, 'cos x = −12/13'] },
        { texto: 'Se reemplaza en el seno del doble:', ecuacion: ['sen 2x = 2 · 5/13 · (−12/13)', SEP, 'sen 2x = −120/169'] }],
      respuesta: ['sen ', X2, ' = ', dF('−120/169')] },
    { nivel: 2, titulo: 'En el tercer cuadrante', enunciado: 'Si cos x = −3/5 y x está en el cuadrante III, ¿cuánto vale sen 2x?',
      figura: figCuad(3, 'Rueda de radio 1 con el cuadrante III sombreado: la canastilla P está en algún punto de ese cuadrante'),
      datos: [D1.sen2, D1.pit, D1.signos],
      solucion: [{ texto: 'El seno sale de la pitagórica, y en el cuadrante III es negativo:', ecuacion: ['sen²x = 1 − 9/25 = 16/25', SEP, 'sen x = −4/5'] },
        { texto: 'Dos negativos dan un producto positivo:', ecuacion: ['sen 2x = 2 · (−4/5) · (−3/5) = 24/25'] }],
      respuesta: ['sen ', X2, ' = ', dF('24/25')] },
    { nivel: 2, titulo: 'Cuatro veces el producto', enunciado: '¿Cuánto vale E = 4 sen 75° cos 75°?',
      datos: [D1.sen2, 'u es un ángulo cualquiera: sen(180° − u) = sen u.', 'sen 30° = 1/2, sen 45° = √2/2 y sen 60° = √3/2.'],
      solucion: [{ texto: 'Se separa un 2 para armar el seno del doble de 75°:', ecuacion: ['E = 2 · (2 sen 75° cos 75°) = 2 sen 150°'] },
        { texto: '150° es 180° − 30°, y los dos tienen el mismo seno:', ecuacion: ['sen 150° = sen 30° = 1/2', SEP, 'E = 2 · 1/2 = 1'] }],
      respuesta: ['E = ', dF('1')] },
    { nivel: 2, titulo: '¿Dónde cae el doble?', enunciado: 'Si sen x = 0,8 y x es agudo, ¿cuánto vale cos 2x? ¿En qué cuadrante cae 2x?',
      figura: figCuad(1, 'Rueda de radio 1 con el cuadrante I sombreado: la canastilla P está en algún punto de ese cuadrante; la canastilla D no está dibujada'),
      datos: [D1.cos2, D1.signos],
      solucion: [{ texto: 'Con el seno, la forma que solo lleva seno:', ecuacion: ['cos 2x = 1 − 2 · 0,8² = 1 − 1,28 = −0,28'] },
        { texto: 'Como x es agudo, 2x está entre 0° y 180°. Su coseno es negativo: 2x cae en el cuadrante II.' }],
      respuesta: ['cos ', X2, ' = ', dF('−0,28'), '; cuadrante II'] },
    { nivel: 2, titulo: 'De la suma al doble', enunciado: 'Si sen x + cos x = 1,2, ¿cuánto vale sen 2x?',
      datos: [D1.sen2, D1.pit, D1.bin],
      solucion: [{ texto: 'Se eleva la suma al cuadrado. Aparecen la pitagórica y el seno del doble:', ecuacion: ['(sen x + cos x)² = 1 + 2 sen x cos x', SEP, '(sen x + cos x)² = 1 + sen 2x'] },
        { texto: 'Se reemplaza el dato y se despeja:', ecuacion: ['1 + sen 2x = 1,2² = 1,44', SEP, 'sen 2x = 0,44'] }],
      respuesta: ['sen ', X2, ' = ', dF('0,44')] },
    { nivel: 3, titulo: 'Con una raíz y un signo', enunciado: 'Si cos x = 1/3 y x está en el cuadrante IV, ¿cuánto vale E = 9 sen 2x?',
      alternativas: ['−4√2', '4√2', '−2√2', '−12√2'],
      figura: figCuad(4, 'Rueda de radio 1 con el cuadrante IV sombreado: la canastilla P está en algún punto de ese cuadrante'),
      datos: [D1.sen2, D1.pit, D1.signos, '√8 = 2√2.'],
      solucion: [{ texto: 'El seno sale de la pitagórica; en el cuadrante IV es negativo:', ecuacion: ['sen²x = 1 − 1/9 = 8/9', SEP, 'sen x = −2√2/3'] },
        { texto: 'Se arma el seno del doble y se multiplica por 9:', ecuacion: ['sen 2x = 2 · (−2√2/3) · 1/3', SEP, 'sen 2x = −4√2/9', SEP, 'E = −4√2'] },
        { texto: '4√2 olvida el signo del cuadrante IV. −2√2 olvida el 2 de la fórmula. −12√2 calcula 9 · 2 sen x, sin el coseno.' }],
      respuesta: [neg('A'), ': E = ', dF('−4√2')] },
    { nivel: 3, titulo: 'Un cuadrado que esconde el doble', enunciado: 'Simplifica E = (sen x + cos x)² − 1.',
      alternativas: ['cos 2x', 'sen 2x', '2 sen 2x', '0'],
      datos: [D1.sen2, D1.pit, D1.bin],
      solucion: [{ texto: 'Se desarrolla el cuadrado y se junta la pitagórica:', ecuacion: ['E = sen²x + 2 sen x cos x + cos²x − 1', SEP, 'E = 2 sen x cos x'] },
        { texto: 'Ese producto es el seno del doble:', ecuacion: ['E = sen 2x'] },
        { texto: '0 eleva cada sumando por separado y pierde el término doble. 2 sen 2x deja el 2 después de usar la fórmula. cos 2x es cos²x − sen²x, otra expresión.' }],
      respuesta: [neg('B'), ': E = ', dF('sen 2x')] },
    { nivel: 3, titulo: 'Una resta de cuartas', enunciado: 'Si sen x = 1/4, ¿cuánto vale E = cos⁴x − sen⁴x?',
      alternativas: ['15/16', '1/2', '7/8', '−7/8'],
      datos: [D1.cos2, D1.pit, 'a² − b² = (a − b)(a + b).'],
      solucion: [{ texto: 'Es una diferencia de cuadrados; uno de sus factores es la pitagórica:', ecuacion: ['E = (cos²x − sen²x)(cos²x + sen²x)', SEP, 'E = cos 2x · 1'] },
        { texto: 'Con el seno:', ecuacion: ['E = 1 − 2 · (1/4)² = 1 − 1/8 = 7/8'] },
        { texto: '15/16 olvida el 2: calcula 1 − 1/16. 1/2 no eleva al cuadrado: 1 − 2 · 1/4. −7/8 resta al revés.' }],
      respuesta: [neg('C'), ': E = ', dF('7/8')] },
    { nivel: 3, titulo: 'El área de un banderín', enunciado: 'Un banderín triangular tiene dos lados de 10 cm, y cada uno forma con el tercer lado un ángulo x con cos x = 4/5. ¿Cuál es su área?',
      alternativas: ['24 cm²', '30 cm²', '60 cm²', '48 cm²'],
      figura: { pieza: 'trig-plano', estado: {}, datos: { ventana: { x: [-1, 1], y: [-0.25, 0.8] }, ejes: false, numeros: 0, segmentos: [{ de: [-0.8, 0], a: [0.8, 0], grosor: 'contorno' }, { de: [-0.8, 0], a: [0, 0.6], grosor: 'contorno' }, { de: [0.8, 0], a: [0, 0.6], grosor: 'contorno' }], arcos: [{ de: 0, a: 36.87, r: 0.2, cx: -0.8, cy: 0, flecha: false, color: 'h' }, { de: 143.13, a: 180, r: 0.2, cx: 0.8, cy: 0, flecha: false, color: 'h' }], rotulos: [{ x: -0.5, y: 0.035, texto: 'x', color: 'h' }, { x: 0.5, y: 0.035, texto: 'x', color: 'h' }, { x: -0.52, y: 0.4, texto: '10 cm', ancla: 'end' }, { x: 0.52, y: 0.4, texto: '10 cm', ancla: 'start' }], alt: 'Banderín triangular: dos lados de 10 cm y, entre cada uno y el tercer lado, el ángulo x' } },
      datos: [D1.sen2, D1.pit, 'Área de un triángulo: la mitad del producto de dos lados por el seno del ángulo entre ellos.', 'sen(180° − 2x) = sen 2x.'],
      solucion: [{ texto: 'Los tres ángulos suman 180°: entre los lados iguales queda 180° − 2x, y su seno es sen 2x. Como x es agudo, sen x = 3/5.', ecuacion: ['sen 2x = 2 · 3/5 · 4/5 = 24/25'] },
        { texto: 'El área:', ecuacion: ['área = 1/2 · 10 · 10 · 24/25 = 48 cm²'] },
        { texto: '30 cm² usa sen x en vez de sen 2x. 60 cm² toma sen 2x como 2 sen x. 24 cm² olvida el 2 de la fórmula.' }],
      respuesta: [neg('D'), ': ', dF('48 cm²')] },
    { nivel: 3, titulo: 'El mayor valor de un producto', enunciado: '¿Cuál es el mayor valor que puede tomar E = 6 sen x cos x?',
      alternativas: ['6', '12', '3/2', '1', '3'],
      datos: [D1.sen2, 'El seno de cualquier ángulo vale 1 como máximo.'],
      solucion: [{ texto: 'Se arma el seno del doble:', ecuacion: ['E = 3 · (2 sen x cos x) = 3 sen 2x'] },
        { texto: 'El mayor valor de sen 2x es 1, cuando 2x = 90°. Entonces el mayor valor de E es 3.' },
        { texto: '6 supone que sen x y cos x valen 1 a la vez, y nunca pasa. 12 multiplica por 2 en vez de separar el 2. 3/2 divide entre 2 dos veces. 1 da el máximo del seno y olvida el 3.' }],
      respuesta: [neg('E'), ': ', dF('3')] },
  ];

  // Mira de la idea 1: 60° y 120° a la misma altura; el triángulo O, A, D medido de dos maneras; el coseno del doble.
  const MID = [(1 + C(120)) / 2, S(120) / 2];   // el punto medio de la cuerda AD
  const MIRA1 = RUEDA({
    arcos: [giro(60, { r: 0.16, desde: 1, hasta: 1 }), giro(60, { r: 0.16, desde: 3, hasta: 4 })],
    segmentos: [
      nivel(S(60), { desde: 1, hasta: 1 }),
      radio(60, { desde: 1, hasta: 1 }), radio(120, { desde: 1, hasta: 1 }), altura(60, { desde: 1, hasta: 1 }), altura(120, { desde: 1, hasta: 1 }),
      { de: [0, 0], a: [1, 0], grosor: 'contorno', desde: 2, hasta: 4 }, radio(120, { desde: 2, hasta: 4 }), { de: [1, 0], a: [C(120), S(120)], grosor: 'contorno', desde: 2, hasta: 2 },
      altura(120, { desde: 2, hasta: 2 }),
      { de: [1, 0], a: MID, color: 'o', desde: 3, hasta: 4 }, { de: MID, a: [C(120), S(120)], grosor: 'contorno', desde: 3, hasta: 4 }, { de: [0, 0], a: MID, color: 'i', desde: 3, hasta: 4 },
      radio(60, { desde: 5 }), radio(120, { desde: 5 }), avance(60, { desde: 5 }), { de: [0, 0.05], a: [C(120), 0.05], color: 'i', desde: 5 },
    ],
    puntos: [pt(60, 'P: 60°', { desde: 1, hasta: 1 }), pt(120, 'D: 120°', { desde: 1, hasta: 1 }),
      PA({ desde: 2, hasta: 4 }), pt(120, 'D', { desde: 2, hasta: 4 }), pt(60, 'P', { desde: 3, hasta: 4 }),
      pt(60, 'P', { desde: 5 }), pt(120, 'D', { desde: 5 })],
    rotulos: [
      { x: 0.5, y: -0.17, texto: '1', desde: 2, hasta: 4 }, { x: C(120) - 0.08, y: 0.45, texto: 'sen 2x', color: 'o', ancla: 'end', desde: 2, hasta: 2 },
      { x: 0.78, y: 0.3, texto: 'sen x', color: 'o', ancla: 'start', desde: 3, hasta: 4 }, { x: 0.02, y: 0.34, texto: 'cos x', color: 'i', ancla: 'end', desde: 3, hasta: 4 },
      { x: 0.3, y: -0.17, texto: '1/2', color: 'i', desde: 5 }, { x: -0.3, y: 0.22, texto: '−1/2', color: 'i', desde: 5 },
    ],
    alt: 'P en 60° y D en 120°, a la misma altura; después el triángulo de vértices O, A y D, con base 1 y la altura de D, cortado por el radio de P en dos mitades iguales: media cuerda mide sen x y del centro a la cuerda hay cos x; al final, los avances de P y de D, 1/2 y −1/2',
  });
  const MUNDO1 = {
    hecho: 'Dos tiros distintos caen en el mismo sitio',
    figura: FIG_M1,
    parrafos: [
      'En 1638, Galileo escribió que el tiro que llega más lejos es el que sale a 45°. Agregó que dos tiros que se pasan de 45° o se quedan cortos en la misma cantidad llegan igual de lejos. Vale para un chorro de agua o una pelota, mientras el aire frene poco.',
      ['Con la misma rapidez de salida, el alcance es proporcional al producto del seno por el coseno del ángulo de salida x. Por la regla de esta idea, ese producto es la mitad del seno del doble:',
        { linea: [dO('sen '), X, ' · ', dI('cos '), X, ' = sen ', X2, ' ÷ 2'] },
        'Un chorro a 20° y otro a 70° caen juntos, porque los senos de 40° y de 140° valen lo mismo.'],
    ],
    pregunta: {
      texto: 'Un aspersor lanza el agua a 15° del suelo. Con la misma rapidez de salida, ¿con qué otro ángulo llegaría igual de lejos?',
      opciones: [
        { id: 'c', texto: '75°', correcta: true },
        { id: 'doble', texto: '30°', error: 'TRAM-LINEAL', siFuera: 'Con 30°, el seno del doble pasa de sen 30° a sen 60°, que es mayor: el agua llegaría más lejos, no igual.' },
        { id: 'max', texto: '45°', error: 'TRAM-MAXIMO', siFuera: 'Con 45° el seno del doble es sen 90°, el mayor de todos: ese chorro llega más lejos que cualquier otro.' },
      ],
      porque: 'El alcance depende de sen 2x. Con 15° es sen 30°; con 75° es sen 150°, que vale lo mismo. Los dos ángulos se alejan 30° de los 45°.',
    },
    fuente: 'Galileo Galilei, «Discursos y demostraciones matemáticas en torno a dos nuevas ciencias» (1638), jornada cuarta.',
  };
  // «Así se resuelve» de la idea 1: el seno del doble con una razón y el cuadrante (lista propia: [a, b, c, cuadrante, daSen];
  // el dato usa el cateto a; «Ahora tú» descarta estos casos).
  const RES1 = [[3, 4, 5, 2, true], [12, 5, 13, 3, false], [8, 15, 17, 4, true], [24, 7, 25, 2, false], [20, 21, 29, 3, true], [4, 3, 5, 4, false], [5, 12, 13, 1, true], [15, 8, 17, 2, false]];
  function resuelve1(a, b, c, q, daSen) {
    const [ss, sc] = SG[q], sen = daSen ? R(ss * a, c) : R(ss * b, c), cos = daSen ? R(sc * b, c) : R(sc * a, c);
    const fd = daSen ? 'sen' : 'cos', fo = daSen ? 'cos' : 'sen', dato = daSen ? sen : cos, otro = daSen ? cos : sen, so = daSen ? sc : ss;
    const ok = rM(R(2), rM(sen, cos)), g = Math.atan2(rV(sen), rV(cos)) * 180 / PI;
    // El rótulo de la altura va a su lado, afuera del aro: adentro chocaba con el radio, el aro o una cabina (10 dic).
    const yb = S(g) / 2 - 0.07, xa = Math.sqrt(1 - Math.min(Math.abs(yb), Math.abs(yb + 0.15)) ** 2) + 0.06;
    const fig = (rot) => figR(RUEDA({ ventana: { x: [-1.75, 1.75], y: VR.y }, arcos: [giro(g, { r: 0.14 })], segmentos: [radio(g), altura(g), avance(g)], puntos: [pt(g, 'P')],
      rotulos: [{ x: C(g) >= 0 ? xa : -xa, y: yb, texto: rot[0], color: 'o', ancla: C(g) >= 0 ? 'start' : 'end' }, { x: C(g) / 2, y: S(g) >= 0 ? -0.17 : 0.2, texto: rot[1], color: 'i' }],
      alt: `La canastilla P en el cuadrante ${ROM[q]}: la altura es ${rot[0] === '?' ? 'lo que falta' : rot[0]} y el avance, ${rot[1] === '?' ? 'lo que falta' : rot[1]}` }));
    return {
      enunciado: [`Si ${fd} `, X, ` = ${rT(dato)} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale sen `, X2, '?'],
      datos: [D1.sen2, D1.pit, D1.signos],
      dibujo: fig(daSen ? [rT(sen), '?'] : ['?', rT(cos)]),
      pasos: [
        { tipo: 'pide', texto: ['Piden el seno del ángulo doble: la altura de una canastilla que giró el doble que P.'] },
        { tipo: 'datos', texto: [`Se conoce el ${nomF(fd)} de x, ${rT(dato)}, y que el giro cae en el cuadrante ${ROM[q]}. Falta el ${nomF(fo)}.`] },
        { tipo: 'regla', texto: ['El seno del doble necesita el seno y el coseno de x:'], ecuacion: ['sen ', X2, ' = 2 ', dO('sen '), X, ' ', dI('cos '), X] },
        { tipo: 'cuentas', texto: [`El ${nomF(fo)} sale de la pitagórica; en el cuadrante ${ROM[q]} es ${signoTxt(so)}:`],
          ecuacion: [`${fo}²x = 1 − ${a * a}/${c * c} = ${b * b}/${c * c}`, SEP, `${fo} x = ${rT(otro)}`], dibujo: fig([rT(sen), rT(cos)]) },
        { tipo: 'cuentas', texto: ['Se reemplazan los dos valores:'], ecuacion: [`sen 2x = 2 · ${rP(sen)} · ${rP(cos)}`, SEP, `sen 2x = ${rT(ok)}`] },
        { tipo: 'sentido', texto: [`El resultado está entre −1 y 1, como todo seno. Es ${signoTxt(ok[0])} porque el seno y el coseno de x tienen ${ss === sc ? 'el mismo signo' : 'signos contrarios'}.`] },
      ],
      respuesta: ['sen ', X2, ' = ', dF(rT(ok))],
    };
  }
  // ---------- «Ahora tú» de la idea 1 ----------
  // A: sen 2x con una razón y el cuadrante. Errores: TRAM-LINEAL (2 · dato), TR12 (signo), TRAM-SIN-DOS, TRAM-POTENCIA.
  function casoSenDoble(rr) {
    const [a, b, c] = rr.uno(TRIPLES), q = rr.ent(1, 4), daSen = rr.uno([true, false]), [p, r] = rr.uno([[a, b], [b, a]]);
    const [ss, sc] = SG[q], sen = R(ss * (daSen ? p : r), c), cos = R(sc * (daSen ? r : p), c);
    const fd = daSen ? 'sen' : 'cos', fo = daSen ? 'cos' : 'sen', dato = daSen ? sen : cos, otro = daSen ? cos : sen, so = daSen ? sc : ss;
    const ok = rM(R(2), rM(sen, cos));
    return {
      pregunta: [`Si ${fd} `, X, ` = ${rT(dato)} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale sen `, X2, '?'],
      datos: [D1.sen2, D1.pit, D1.signos],
      opciones: opcionesAM(rT(ok), [
        { id: 'lineal', texto: rT(rM(R(2), dato)), error: 'TRAM-LINEAL', siFuera: `Duplicaste el dato. El seno del doble no es el doble del ${nomF(fd)}: hay que hallar el ${nomF(fo)} y multiplicar 2 sen x cos x.` },
        { id: 'signo', texto: rT(rN(ok)), error: 'TR12', siFuera: `El tamaño, ${rT(R(Math.abs(ok[0]), ok[1]))}, está bien. Pero en el cuadrante ${ROM[q]} el ${nomF(fo)} es ${signoTxt(so)}, y el producto sale ${signoTxt(ok[0])}.` },
        { id: 'sindos', texto: rT(rM(sen, cos)), error: 'TRAM-SIN-DOS', siFuera: 'Hallaste bien el seno y el coseno, y los multiplicaste. Falta el 2 de la fórmula: sen 2x = 2 sen x cos x.' },
        { id: 'potencia', texto: rT(rM(dato, dato)), error: 'TRAM-POTENCIA', siFuera: `Elevaste el dato al cuadrado. Eso es ${fd}²x, el cuadrado de un valor; en sen 2x, el 2 duplica el ángulo.` },
      ]),
      solucion: { texto: `El ${nomF(fo)} sale de la pitagórica; en el cuadrante ${ROM[q]} es ${signoTxt(so)}. Después se reemplaza en el seno del doble.`, ecuacion: [`${fo}²x = 1 − ${p * p}/${c * c} = ${r * r}/${c * c}`, SEP, `${fo} x = ${rT(otro)}`, SEP, 'sen ', X2, ` = 2 · ${rP(sen)} · ${rP(cos)}`, SEP, 'sen ', X2, ' = ', dF(rT(ok))] },
    };
  }
  // B: cos 2x con una sola razón (sin cuadrante: el cuadrado borra el signo). Errores: TRAM-CRUZA, TRAM-SIN-DOS,
  // TRAM-LINEAL, TRAM-SIN-CUADRADO.
  const FR1 = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [2, 7], [3, 7]];
  function casoCosDoble(rr) {
    const [u, v] = rr.uno(FR1), daSen = rr.uno([true, false]), s = R(rr.uno([1, 1, -1]) * u, v), s2 = rM(s, s);
    const fd = daSen ? 'sen' : 'cos', ok = daSen ? rR(R(1), rM(R(2), s2)) : rR(rM(R(2), s2), R(1));
    return {
      pregunta: [`Si ${fd} `, X, ` = ${rT(s)}, ¿cuánto vale cos `, X2, '?'],
      datos: [D1.cos2],
      opciones: opcionesAM(rT(ok), [
        { id: 'cruza', texto: rT(rN(ok)), error: 'TRAM-CRUZA', siFuera: `Usaste la forma del ${daSen ? 'coseno' : 'seno'} con el dato del ${nomF(fd)}. Con ${fd} x va cos 2x = ${daSen ? '1 − 2 sen²x' : '2 cos²x − 1'}.` },
        { id: 'sindos', texto: rT(daSen ? rR(R(1), s2) : rR(s2, R(1))), error: 'TRAM-SIN-DOS', siFuera: `Elevaste bien al cuadrado: ${rT(s2)}. Falta el 2 que multiplica al cuadrado en la fórmula.` },
        { id: 'lineal', texto: rT(rM(R(2), s)), error: 'TRAM-LINEAL', siFuera: `Duplicaste el dato. El coseno del doble no es el doble del ${nomF(fd)}: usa ${daSen ? '1 − 2 sen²x' : '2 cos²x − 1'}.` },
        { id: 'sincuadrado', texto: rT(daSen ? rR(R(1), rM(R(2), s)) : rR(rM(R(2), s), R(1))), error: 'TRAM-SIN-CUADRADO', siFuera: `La forma es la correcta, pero lleva ${fd}²x: el dato va al cuadrado, ${rT(s2)}, antes de multiplicar por 2.` },
      ]),
      solucion: { texto: `Con el ${nomF(fd)} conviene la forma que solo lleva ${nomF(fd)}; el cuadrado del dato es ${rT(s2)}.`,
        ecuacion: ['cos ', X2, daSen ? ` = 1 − 2 · ${rT(s2)} = ` : ` = 2 · ${rT(s2)} − 1 = `, dF(rT(ok))] },
    };
  }
  // C: un producto o una resta con ángulos de 15°, 75°, 105° o 165°, que se junta en un valor notable. Errores:
  // TRAM-CRUZA (seno por coseno del doble), TR12 (signo), TRAM-SIN-DOS, TRAM-PITAGORICA (lee la resta como suma).
  function casoNotable1(rr) {
    const A = rr.uno([15, 75, 105, 165]), forma = rr.ent(0, 4), s = senT(2 * A), c = cosT(2 * A);
    const txt = [`2 sen ${A}° cos ${A}°`, `cos²${A}° − sen²${A}°`, `1 − 2 sen²${A}°`, `2 cos²${A}° − 1`, `sen ${A}° cos ${A}°`][forma];
    const esSen = forma === 0 || forma === 4, ok = forma === 4 ? mitadT(s) : esSen ? s : c;
    const notables = 'sen 30° = 1/2 y cos 30° = √3/2.';
    const dist = esSen ? [
      { id: 'cruza', texto: forma === 4 ? mitadT(c) : c, error: 'TRAM-CRUZA', siFuera: `Ese valor sale del coseno de ${2 * A}°. El producto sen x cos x arma el seno del doble, no el coseno.` },
      { id: 'signo', texto: opT(ok), error: 'TR12', siFuera: `El tamaño está bien. Pero ${2 * A}° cae en el cuadrante ${ROM[Math.floor(2 * A / 90) + 1]}, donde el seno es ${signoTxt(S(2 * A))}.` },
      forma === 0 ? { id: 'sindos', texto: mitadT(s), error: 'TRAM-SIN-DOS', siFuera: `Dividiste entre 2, y no hacía falta: 2 sen x cos x ya es sen 2x entero, sen ${2 * A}°.` }
        : { id: 'entero', texto: s, error: 'TRAM-SIN-DOS', siFuera: `Ese es sen ${2 * A}° entero. Aquí falta el 2 delante: sen x cos x es la mitad de sen 2x.` },
      { id: 'doble', texto: dobleT(s), error: 'TRAM-LINEAL', siFuera: forma === 0 ? 'El 2 ya está usado en la fórmula: 2 sen x cos x = sen 2x, sin otro 2 delante.' : 'Multiplicaste por 2 en vez de dividir: sen x cos x es la mitad de sen 2x.' },
    ] : [
      { id: 'cruza', texto: s, error: 'TRAM-CRUZA', siFuera: `Ese es sen ${2 * A}°. Estas tres formas son del coseno del doble: cos ${2 * A}°.` },
      { id: 'signo', texto: opT(c), error: 'TR12', siFuera: `El tamaño está bien. Pero ${2 * A}° cae en el cuadrante ${ROM[Math.floor(2 * A / 90) + 1]}, donde el coseno es ${signoTxt(C(2 * A))}.` },
      { id: 'uno', texto: '1', error: 'TRAM-PITAGORICA', siFuera: 'La pitagórica suma los dos cuadrados y da 1. Aquí la expresión es otra: una de las formas de cos 2x.' },
      { id: 'mitad', texto: mitadT(c), error: 'TRAM-SIN-DOS', siFuera: `Dividiste entre 2 sin motivo: la expresión ya es cos 2x entero, cos ${2 * A}°.` },
    ];
    return {
      pregunta: [`¿Cuánto vale ${txt}?`],
      datos: [esSen ? D1.sen2 : D1.cos2, notables, D1.signos],
      opciones: opcionesAM(ok, dist),
      solucion: { texto: `Con x = ${A}°, el doble es ${2 * A}°: la expresión es ${forma === 4 ? 'la mitad de ' : ''}${esSen ? 'sen' : 'cos'} ${2 * A}°.`, ecuacion: [`${txt} = `, dF(ok)] },
    };
  }
  // D: sen 2x con la suma o la resta de seno y coseno (nivel de examen). Errores: TRAM-SIGNO-DOBLE, TRAM-SIN-DOS (se
  // queda en el producto), TRAM-SIN-UNO, TRAM-LINEAL.
  const SUMAS1 = [['+', 7, 5], ['+', 6, 5], ['+', 5, 4], ['+', 4, 3], ['+', 1, 2], ['+', 1, 3], ['−', 1, 5], ['−', 1, 2], ['−', 1, 3], ['−', 3, 4], ['+', 1, 5], ['−', 2, 3], ['+', 3, 4], ['−', 2, 5]];
  function casoSuma1(rr) {
    const [op, u, v] = rr.uno(SUMAS1), m = R(u, v), m2 = rM(m, m), mas = op === '+';
    const ok = mas ? rR(m2, R(1)) : rR(R(1), m2);
    return {
      pregunta: ['Si sen ', X, ` ${op} cos `, X, ` = ${rT(m)}, ¿cuánto vale sen `, X2, '?'],
      datos: [D1.sen2, D1.pit, D1.bin],
      opciones: opcionesAM(rT(ok), [
        { id: 'signo', texto: rT(rN(ok)), error: 'TRAM-SIGNO-DOBLE', siFuera: `Elevaste bien al cuadrado: ${rT(m2)}. Pero el cuadrado de una ${mas ? 'suma' : 'resta'} da 1 ${mas ? '+' : '−'} sen 2x: revisa el signo al despejar.` },
        { id: 'producto', texto: rT(rD(ok, R(2))), error: 'TRAM-SIN-DOS', siFuera: 'Ese es el producto sen x cos x. Se pide sen 2x, que es dos veces ese producto.' },
        { id: 'sinuno', texto: rT(m2), error: 'TRAM-SIN-UNO', siFuera: `Elevaste bien al cuadrado: ${rT(m2)}. Falta el 1 que dejan sen²x + cos²x al desarrollar.` },
        { id: 'lineal', texto: rT(rM(R(2), m)), error: 'TRAM-LINEAL', siFuera: 'Duplicaste el dato. Para que aparezca sen 2x hay que elevar la condición al cuadrado.' },
      ]),
      solucion: { texto: `Al elevar al cuadrado queda 1 ${mas ? '+' : '−'} 2 sen x cos x, que es 1 ${mas ? '+' : '−'} sen 2x; el cuadrado del dato es ${rT(m2)}.`,
        ecuacion: ['sen ', X2, mas ? ` = ${rT(m2)} − 1 = ` : ` = 1 − ${rT(m2)} = `, dF(rT(ok))] },
    };
  }

  const anguloDoble = {
    id: 'angulo-doble',
    titulo: 'El doble del ángulo',
    pregunta: '¿Girar el doble sube la canastilla al doble?',
    temas: ['Identidades del ángulo doble'],
    pieza: 'trig-pos',
    aprendizaje: 'sen 2x = 2 sen x cos x y cos 2x = cos²x − sen²x: duplicar el ángulo no duplica el seno ni el coseno.',
    actividad: 'Girar dos canastillas de una rueda: una gira siempre el doble que la otra.',
    lee: {
      tarjetas: [
        { titulo: 'Dos canastillas', texto: ['La rueda mide 1 de radio. Las dos canastillas parten de A, a la derecha del centro. P gira un ángulo ', X, '; D gira siempre el doble, ', X2, '.'],
          pieza: 'trig-pos', dibujo: { datos: rueda1(25), estado: {} } },
        { titulo: 'Altura y avance', texto: 'La altura de una canastilla sobre el centro es el seno de su giro. Su avance, a la derecha o a la izquierda del centro, es el coseno.' },
        { titulo: 'Cómo se lee', texto: 'sen 2x se lee «seno de dos equis»: primero se duplica el ángulo y después se halla el seno. En cambio, 2 sen x es el seno de x multiplicado por 2.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira P entre 10° y 45°. Abajo ves la altura de D y dos veces la altura de P. Compara los dos números.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Gira la canastilla P. La canastilla D gira siempre el doble. En naranja ves la altura de cada una.',
      mision: {
        texto: 'Sube la canastilla D hasta lo más alto de la rueda.',
        logrado: val => Math.abs(S(2 * val.x) - 1) < 1e-9,
        bien: 'Listo: D llegó arriba. Dos veces la altura de P sería más que el radio.',
      },
      voz: '¿La altura de D es dos veces la de P?',
      leyenda: [
        { s: X, t: 'el giro de la canastilla P' },
        { s: X2, t: 'el giro de D, el doble' },
        { s: dO('altura'), t: 'el seno de cada giro' },
        { s: 'A', t: 'de donde parten las dos' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 10, max: 45, paso: 5, inicio: 20, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda1(val.x), estado: {} }),
      lectura: val => lectura1(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'P gira hasta x = 60° y D llega a 120°, el doble. ¿Cómo queda la altura de D comparada con la de P?',
      datos: ['Con x = 60°, la altura de P es √3/2 ≈ 0,87.'],
      voz: 'Imagina a D en 120° antes de elegir.',
      opciones: [
        { id: 'c', texto: 'Igual: quedan a la misma altura', correcta: true },
        { id: 'doble', texto: 'El doble: D queda dos veces más alta', error: 'TRAM-LINEAL', siFuera: 'Dos veces 0,87 pasa de 1, y ninguna canastilla sube más que el radio. El seno del doble no es el doble del seno.' },
        { id: 'sigue', texto: 'Más alta, pero menos del doble', error: 'TRAM-SIGUE', siFuera: 'Así pasó en el juego, hasta 45°. Pero D ya pasó lo más alto y viene bajando: 120° y 60° están igual de lejos de la vertical.' },
        { id: 'baja', texto: 'Más baja que P', error: 'TRAM-BAJA', siFuera: 'Es verdad que D ya viene bajando. Pero 120° está tan lejos de la vertical como 60°: todavía no baja más que P.' },
      ],
      dibujo: { datos: RUEDA({ arcos: [giro(60, { r: 0.16 })], segmentos: [radio(60), altura(60)], puntos: [pt(60, 'P: 60°')],
        rotulos: [{ x: C(60) + 0.045, y: 0.05, texto: '0,87', color: 'o', ancla: 'start' }],
        alt: 'La canastilla P en 60°, con su altura de 0,87; la canastilla D, que gira 120°, no está dibujada' }), estado: {} },
      revelar: { datos: RUEDA({ segmentos: [nivel(S(60)), radio(60), radio(120), altura(60), altura(120)], puntos: [pt(60, 'P: 60°'), pt(120, 'D: 120°'), PA()],
        alt: 'P en 60° y D en 120°: las dos canastillas quedan a la misma altura, a cada lado de la vertical' }), estado: {} },
      coincide: 'Coincide: en 120°, D está a la misma altura que P en 60°.',
      noCoincide: 'Revisemos: 120° y 60° están igual de lejos de la vertical; las alturas son iguales.',
    },
    mira: {
      haz: ['Halla el área con la base OA', 'Halla el área con el lado AD', 'Iguala las dos áreas', 'Saca el coseno del doble'],
      pieza: 'trig-pos',
      datos: MIRA1,
      voz: 'El triángulo O, A, D se mide de dos maneras.',
      pasos: [
        { estado: { corte: 1 }, texto: 'P en 60° y D en 120° quedan a la misma altura. Duplicar el ángulo no duplicó el seno.', ecuacion: ['sen 120° = sen 60° = √3/2'] },
        { estado: { corte: 2 }, texto: 'Une O, A y D. La base OA mide 1 y la altura del triángulo es la de D, sen 2x. El área es media base por altura.', ecuacion: ['área = 1/2 · 1 · ', dO('sen '), X2] },
        { estado: { corte: 3 }, texto: 'El radio de P corta el lado AD por la mitad y en ángulo recto. Cada mitad de AD mide sen x; del centro a AD hay cos x.', ecuacion: ['área = 1/2 · (2 ', dO('sen '), X, ') · ', dI('cos '), X, SEP, 'área = ', dO('sen '), X, ' ', dI('cos '), X] },
        { estado: { corte: 4 }, texto: 'Las dos cuentas miden la misma área. Al igualarlas sale el seno del doble. Con x = 60° da la altura que viste.', ecuacion: ['sen ', X2, ' = 2 sen ', X, ' cos ', X, SEP, '2 · (√3/2) · (1/2) = √3/2'] },
        { estado: { corte: 5 }, texto: 'El coseno del doble sale de la fórmula del coseno de una suma, con los dos ángulos iguales. Con x = 60° da el avance de D.', ecuacion: ['cos(x + x) = cos x cos x − sen x sen x', SEP, 'cos ', X2, ' = cos²', X, ' − sen²', X, SEP, '1/4 − 3/4 = −1/2'] },
      ],
    },
    regla: {
      texto: 'El seno del ángulo doble es dos veces el seno por el coseno. El coseno del doble es el cuadrado del coseno menos el cuadrado del seno; con la pitagórica se escribe solo con seno o solo con coseno. Duplicar el ángulo no duplica el seno ni el coseno.',
      ecuacion: ['sen ', X2, ' = 2 ', dO('sen '), X, ' ', dI('cos '), X, SEP, 'cos ', X2, ' = ', dI('cos²'), X, ' − ', dO('sen²'), X, SEP, 'cos ', X2, ' = 1 − 2 ', dO('sen²'), X, SEP, 'cos ', X2, ' = 2 ', dI('cos²'), X, ' − 1', SEP, 'sen 120° = 2 · (√3/2) · (1/2) = ', dF('√3/2')],
      condicion: 'x es cualquier ángulo: ningún giro queda fuera.',
      voz: 'El 2 de sen 2x duplica el ángulo, no el valor.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ arcos: [giro(60, { r: 0.16 })], segmentos: [radio(60), radio(120), altura(120), avance(60), altura(60)], puntos: [pt(60, 'P: 60°'), pt(120, 'D: 120°')],
        rotulos: [{ x: C(60) + 0.08, y: 0.6, texto: 'sen x', color: 'o', ancla: 'start' }, { x: 0.3, y: -0.24, texto: 'cos x', color: 'i' }, { x: C(120) - 0.08, y: 0.6, texto: 'sen 2x', color: 'o', ancla: 'end' }],
        alt: 'P en 60°, con su altura sen x y su avance cos x, y D en 120°, con su altura sen 2x' }), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelve1(...ciclo(RES1, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Primero decide qué fórmula pide el dato.',
      generar(sem) { return sinRepetir(ciclo([casoSenDoble, casoCosDoble, casoNotable1, casoSuma1], sem), sem, anguloDoble); },
    },
  };

  // ======================= Idea 2: la tangente del doble =======================
  // Cambia: el giro x de la lámpara, de 10° a 30°. · Permanece: la pared a 1 m. · Progresa: la altura de U (tan 2x), que
  // crece más que el doble de la de T. · Se reserva: los giros en que el haz doble pasa la vertical (la predicción, 60°
  // y 120°) y el denominador 1 − tan²x (Mira). · Debe verse: que la mancha U no sube el doble que T.
  const tanE = g => S(g) / C(g);
  const D2 = {
    tan2: 'tan 2x = 2 tan x ÷ (1 − tan²x), si tan²x ≠ 1.',
    sc2: 'sen 2x = 2 tan x ÷ (1 + tan²x) y cos 2x = (1 − tan²x) ÷ (1 + tan²x).',
    coc: 'tan x = sen x ÷ cos x y cot x = cos x ÷ sen x.',
    sigT: 'La tangente es positiva en los cuadrantes I y III, y negativa en el II y el IV.',
  };
  const VL = { x: [-0.7, 2.1], y: [-0.5, 2.1] }, VL2 = { x: [-1.2, 2.1], y: [-2.1, 2.1] };
  const figL = datos => ({ pieza: 'trig-ct', datos, estado: {} });
  // La lámpara en O frente a la pared x = 1: el primer haz, girado g, deja la mancha T; el segundo, girado 2g, la mancha U.
  function lamp2(g, o = {}) {
    const t = tanE(g), u = tanE(2 * g), seg = [{ de: [0, 0], a: [1, 0], grosor: 'contorno' }], pts = [], rot = [{ x: -0.27, y: -0.22, texto: 'O' }, { x: 1.12, y: -0.17, texto: 'A' }, { x: 0.5, y: -0.17, texto: '1 m' }];
    if (o.T !== false) { seg.push({ de: [0, 0], a: [1, t], grosor: 'contorno', discontinua: true }); pts.push({ x: 1, y: t, color: 'o', rotulo: o.rotT || 'T', lado: 'e' }); }
    if (o.U !== false) {
      if (2 * g > 90) seg.push({ de: [0, 0], a: [0.9 * C(2 * g), 0.9 * S(2 * g)], grosor: 'contorno' });
      seg.push({ de: [0, 0], a: [1, u], grosor: 'contorno', discontinua: true }, { de: [1, 0], a: [1, u], color: 'o' });
      pts.push({ x: 1, y: u, color: 'o', rotulo: o.rotU || 'U', lado: 'e' });
    } else if (o.T !== false) seg.push({ de: [1, 0], a: [1, t], color: 'o' });
    return { ventana: o.ventana || VL, nombres: ['', ''], objeto: { tipo: 'pared', paredes: ['x'], lampara: o.lampara === undefined ? g : o.lampara },
      arcos: [giro(g, { r: 0.3 })], segmentos: conLargo(seg.concat(o.segmentos || [])), puntos: pts.concat(o.puntos || []), rotulos: rot.concat(o.rotulos || []),
      alt: o.alt || `Lámpara en O frente a una pared a 1 m: el haz girado ${g}° deja la mancha T y el haz girado ${2 * g}°, la mancha U, más arriba` };
  }
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'La tangente del doble', enunciado: 'Si tan x = 1/2, ¿cuánto vale tan 2x?',
      datos: [D2.tan2],
      solucion: [{ texto: 'Arriba va dos veces la tangente; abajo, 1 menos su cuadrado:', ecuacion: ['tan 2x = 2 · (1/2) ÷ (1 − 1/4) = 1 ÷ (3/4) = 4/3'] }],
      respuesta: ['tan ', X2, ' = ', dF('4/3')] },
    { nivel: 1, titulo: 'Con una tangente grande', enunciado: 'Si tan x = 3, ¿cuánto vale tan 2x?',
      datos: [D2.tan2],
      solucion: [{ texto: 'El cuadrado de 3 pasa de 1: el denominador sale negativo.', ecuacion: ['tan 2x = 2 · 3 ÷ (1 − 9)', SEP, 'tan 2x = 6 ÷ (−8) = −3/4'] }],
      respuesta: ['tan ', X2, ' = ', dF('−3/4')] },
    { nivel: 1, titulo: 'Una fracción que se junta', enunciado: '¿Cuánto vale 2 tan 15° ÷ (1 − tan²15°)?',
      datos: [D2.tan2, 'tan 30° = √3/3, tan 45° = 1 y tan 60° = √3.'],
      solucion: [{ texto: 'Es la tangente del doble de 15°, leída de derecha a izquierda:', ecuacion: ['2 tan 15° ÷ (1 − tan²15°) = tan 30° = √3/3'] }],
      respuesta: [dF('√3/3')] },
    { nivel: 1, titulo: 'Cuando el denominador es cero', enunciado: 'Si tan x = 1, ¿existe tan 2x?',
      datos: [D2.tan2, 'tan 45° = 1; tan 90° no existe.'],
      solucion: [{ texto: 'El denominador de la fórmula se anula, y no se puede dividir entre 0:', ecuacion: ['1 − tan²x = 1 − 1 = 0'] },
        { texto: 'Con x = 45°, el doble es 90°: el haz queda paralelo a la pared y no deja mancha.' }],
      respuesta: [dF('No existe')] },
    { nivel: 1, titulo: 'Seno del doble con la tangente', enunciado: 'Si tan x = 1/3, ¿cuánto vale sen 2x?',
      datos: [D2.sc2],
      solucion: [{ texto: 'Para el seno del doble, el denominador lleva el signo más:', ecuacion: ['sen 2x = 2 · (1/3) ÷ (1 + 1/9) = (2/3) ÷ (10/9) = 3/5'] }],
      respuesta: ['sen ', X2, ' = ', dF('3/5')] },
    { nivel: 2, titulo: 'Fracción sobre fracción', enunciado: 'Si tan x = 2/3, ¿cuánto vale tan 2x?',
      datos: [D2.tan2],
      solucion: [{ texto: 'Primero el numerador y el denominador, por separado:', ecuacion: ['2 · 2/3 = 4/3', SEP, '1 − 4/9 = 5/9'] },
        { texto: 'Después se dividen:', ecuacion: ['tan 2x = (4/3) ÷ (5/9) = 12/5'] }],
      respuesta: ['tan ', X2, ' = ', dF('12/5')] },
    { nivel: 2, titulo: 'Coseno del doble con la tangente', enunciado: 'Si tan x = 2, ¿cuánto vale cos 2x?',
      datos: [D2.sc2],
      solucion: [{ texto: 'Arriba va 1 menos el cuadrado; abajo, 1 más el cuadrado:', ecuacion: ['cos 2x = (1 − 4) ÷ (1 + 4) = −3/5'] },
        { texto: 'Es negativo: con tan x = 2, el ángulo x pasa de 45° y su doble pasa de 90°.' }],
      respuesta: ['cos ', X2, ' = ', dF('−3/5')] },
    { nivel: 2, titulo: 'Desde el seno y el cuadrante', enunciado: 'Si sen x = 5/13 y x está en el cuadrante II, ¿cuánto vale tan 2x?',
      figura: figCuad(2, 'Rueda de radio 1 con el cuadrante II sombreado: ahí termina el giro x'),
      datos: [D2.tan2, D2.coc, D1.pit, D1.signos],
      solucion: [{ texto: 'En el cuadrante II el coseno es negativo: cos x = −12/13. Entonces:', ecuacion: ['tan x = (5/13) ÷ (−12/13) = −5/12'] },
        { texto: 'Se reemplaza en la tangente del doble:', ecuacion: ['2 tan x = 2 · (−5/12) = −5/6', SEP, '1 − tan²x = 1 − 25/144 = 119/144', SEP, 'tan 2x = (−5/6) ÷ (119/144) = −120/119'] }],
      respuesta: ['tan ', X2, ' = ', dF('−120/119')] },
    { nivel: 2, titulo: 'Duplicar dos veces', enunciado: 'Si tan x = 1/2, ¿cuánto vale tan 4x?',
      datos: [D2.tan2],
      solucion: [{ texto: '4x es el doble de 2x. Primero, la tangente de 2x:', ecuacion: ['tan 2x = 1 ÷ (3/4) = 4/3'] },
        { texto: 'Se usa la misma fórmula, ahora con 4/3:', ecuacion: ['tan 4x = (8/3) ÷ (1 − 16/9) = (8/3) ÷ (−7/9) = −24/7'] }],
      respuesta: ['tan ', dH('4x'), ' = ', dF('−24/7')] },
    { nivel: 2, titulo: 'Dos veces la cotangente', enunciado: 'Si tan x = 1/2, ¿cuánto vale 2 cot 2x?',
      datos: [D2.tan2, 'cot 2x = 1 ÷ tan 2x.'],
      solucion: [{ texto: 'La tangente del doble y su inversa:', ecuacion: ['tan 2x = 4/3', SEP, 'cot 2x = 3/4'] },
        { texto: 'Se multiplica por 2:', ecuacion: ['2 cot 2x = 2 · 3/4 = 3/2'] }],
      respuesta: [dF('3/2')] },
    { nivel: 3, titulo: 'Cotangente menos tangente', enunciado: 'Simplifica E = cot x − tan x.',
      alternativas: ['2 tan 2x', 'cot 2x', '2 cot 2x', '2 csc 2x'],
      datos: [D2.coc, D1.sen2, D1.cos2],
      solucion: [{ texto: 'Se pasa a seno y coseno y se resta con denominador común:', ecuacion: ['E = (cos²x − sen²x) ÷ (sen x cos x)'] },
        { texto: 'Arriba queda cos 2x; abajo, la mitad de sen 2x:', ecuacion: ['E = cos 2x ÷ (sen 2x ÷ 2) = 2 cot 2x'] },
        { texto: 'cot 2x olvida que sen x cos x es solo la mitad de sen 2x. 2 tan 2x voltea la fracción. 2 csc 2x es la suma tan x + cot x, no la resta.' }],
      respuesta: [neg('C'), ': E = ', dF('2 cot 2x')] },
    { nivel: 3, titulo: 'Tangente más cotangente', enunciado: 'Si sen 2x = 2/5, ¿cuánto vale E = tan x + cot x?',
      alternativas: ['5', '5/2', '4/5', '2/5'],
      datos: [D2.coc, D1.sen2, D1.pit],
      solucion: [{ texto: 'Con denominador común, arriba queda la pitagórica:', ecuacion: ['E = (sen²x + cos²x) ÷ (sen x cos x) = 1 ÷ (sen x cos x)'] },
        { texto: 'El producto es la mitad de sen 2x, o sea 1/5:', ecuacion: ['E = 1 ÷ (1/5) = 5'] },
        { texto: '5/2 divide 1 entre sen 2x, sin sacarle la mitad. 4/5 calcula 2 sen 2x. 2/5 repite el dato.' }],
      respuesta: [neg('A'), ': E = ', dF('5')] },
    { nivel: 3, titulo: 'Dos rampas de patinaje', enunciado: 'Una rampa de patinaje sube con pendiente de 25 %: tan x = 0,25. Otra sube con el doble de ángulo. ¿Cuál es la pendiente de la segunda?',
      alternativas: ['50 %', '47,1 %', '6,25 %', '26,7 %', '53,3 %'],
      datos: [D2.tan2, 'Pendiente: la tangente del ángulo de subida, escrita como porcentaje.'],
      solucion: [{ texto: 'Se pide la tangente del ángulo doble:', ecuacion: ['tan 2x = 2 · 0,25 ÷ (1 − 0,0625) = 0,5 ÷ 0,9375 ≈ 0,533'] },
        { texto: 'Como porcentaje, 53,3 %: más del doble de la primera.' },
        { texto: '50 % duplica la tangente. 47,1 % pone 1 + tan²x abajo, que es la fórmula del seno. 6,25 % eleva al cuadrado. 26,7 % olvida el 2 de arriba.' }],
      respuesta: [neg('E'), ': ', dF('53,3 %')] },
    { nivel: 3, titulo: 'De vuelta al ángulo simple', enunciado: 'Si tan 2x = 3/4 y x es agudo, ¿cuánto vale tan x?',
      alternativas: ['3/8', '1/3', '3', '−3'],
      // Los Datos traen la fórmula general, no las soluciones de la ecuación (auditoría, 10 dic: regalaban la respuesta).
      datos: [D2.tan2, 'Si p·a² + q·a + r = 0, con p ≠ 0, entonces a = (−q ± √(q² − 4pr)) ÷ (2p).'],
      solucion: [{ texto: 'Se escribe la fórmula con el dato y se multiplica en cruz:', ecuacion: ['2 tan x ÷ (1 − tan²x) = 3/4', SEP, '8 tan x = 3 − 3 tan²x'] },
        { texto: 'Queda una ecuación de segundo grado en tan x. Se resuelve con la fórmula general:', ecuacion: ['3 tan²x + 8 tan x − 3 = 0', SEP, 'tan x = (−8 ± √100) ÷ 6 = (−8 ± 10) ÷ 6', SEP, 'tan x = 1/3 o tan x = −3'] },
        { texto: 'Un ángulo agudo tiene tangente positiva: tan x = 1/3. 3/8 toma la mitad del dato. −3 es la otra solución, que no es de un ángulo agudo. 3 le cambia el signo.' }],
      respuesta: [neg('B'), ': tan ', X, ' = ', dF('1/3')] },
    { nivel: 3, titulo: 'Un ángulo escondido', enunciado: 'Si x es agudo y tan x = √2 − 1, ¿cuánto mide x?',
      alternativas: ['15°', '30°', '45°', '22°30′'],
      datos: [D2.tan2, '(√2 − 1)² = 3 − 2√2.', 'tan 45° = 1.'],
      solucion: [{ texto: 'Se calcula la tangente del doble. El denominador:', ecuacion: ['1 − (3 − 2√2) = 2√2 − 2 = 2(√2 − 1)'] },
        { texto: 'Arriba queda lo mismo, y la fracción vale 1:', ecuacion: ['tan 2x = 2(√2 − 1) ÷ 2(√2 − 1) = 1'] },
        { texto: 'Entonces 2x = 45° y x = 22°30′. 45° es el doble, no x. 15° y 30° tienen otras tangentes: 2 − √3 y √3/3.' }],
      respuesta: [neg('D'), ': ', X, ' = ', dF('22°30′')] },
  ];
  const MIRA2 = lamp2(60, { ventana: VL2, lampara: 120, T: false, U: false,
    segmentos: [
      { de: [0, 0], a: [1, tanE(60)], grosor: 'contorno', discontinua: true, desde: 1, hasta: 1 }, { de: [1, 0], a: [1, tanE(60)], color: 'o', desde: 1, hasta: 1 },
      { de: [0, 0], a: [0.9 * C(120), 0.9 * S(120)], grosor: 'contorno', desde: 2, hasta: 3 }, { de: [0, 0], a: [1, -tanE(60)], grosor: 'contorno', discontinua: true, desde: 2, hasta: 3 }, { de: [1, 0], a: [1, -tanE(60)], color: 'o', desde: 2, hasta: 3 },
      { de: [0, 0], a: [0, 1.9], grosor: 'contorno', discontinua: true, desde: 4 }, { de: [0, 0], a: [1, 1], grosor: 'contorno', discontinua: true, desde: 4 }, { de: [1, 0], a: [1, 1], color: 'o', desde: 4 },
    ],
    puntos: [{ x: 1, y: tanE(60), color: 'o', rotulo: 'T', lado: 'e', desde: 1, hasta: 1 }, { x: 1, y: -tanE(60), color: 'o', rotulo: 'U', lado: 'e', desde: 2, hasta: 3 }, { x: 1, y: 1, color: 'o', rotulo: 'T', lado: 'e', desde: 4 }],
    rotulos: [{ x: 1.5, y: 1.3, texto: '√3', color: 'o', desde: 1, hasta: 1 }, { x: 1.5, y: -1.3, texto: '−√3', color: 'o', desde: 2, hasta: 3 }, { x: 0.35, y: 1.7, texto: 'haz doble', desde: 4 }],
    alt: 'La lámpara girada 60° deja la mancha T a √3 de altura; girada 120°, el haz apunta hacia atrás y su recta corta la pared debajo de A, en −√3; al final, con x = 45°, el haz doble queda paralelo a la pared y no deja mancha' });
  const MUNDO2 = {
    hecho: 'Cien cifras de π duplicando un ángulo',
    parrafos: [
      'En 1706 se publicaron las primeras 100 cifras decimales de π, que el inglés John Machin había calculado a mano. Partió de un ángulo x pequeño, de tangente 1/5, con el que las cuentas son fáciles, y lo duplicó dos veces con la regla de la tangente del doble.',
      ['Después de duplicarlo dos veces, la tangente del ángulo 4x queda apenas por encima de 1:',
        { linea: ['tan ', dH('4x'), ' = 120/119'] },
        'Como la tangente de 45° vale 1, el ángulo 4x es casi 45°, y la pequeña diferencia se corrige aparte. Con fórmulas de este tipo se calculó π durante más de dos siglos.'],
    ],
    pregunta: {
      texto: 'Machin partió de tan x = 1/5. ¿Cuánto vale tan 2x, el primer paso de su cuenta?',
      opciones: [
        { id: 'c', texto: '5/12', correcta: true },
        { id: 'lineal', texto: '2/5', error: 'TRAM-LINEAL', siFuera: 'Duplicar la tangente da solo el numerador. Falta dividir entre 1 − tan²x, que aquí es 24/25.' },
        { id: 'den', texto: '5/13', error: 'TRAM-DENOMINADOR', siFuera: 'Con 1 + tan²x abajo sale el seno del doble. La tangente lleva 1 − tan²x, que aquí es 24/25.' },
      ],
      porque: 'Arriba queda dos veces 1/5, que es 2/5. Abajo, 1 menos 1/25, que es 24/25. Al dividir 2/5 entre 24/25 sale 5/12.',
    },
    fuente: 'J. J. O’Connor y E. F. Robertson, «John Machin», MacTutor, University of St Andrews; fórmula de Machin (1706).',
  };
  const RES2 = [[1, 2], [3, 1], [2, 3], [1, 4], [4, 1], [3, 4], [1, 5], [5, 2]];
  const tan2De = t => rD(rM(R(2), t), rR(R(1), rM(t, t)));
  function resuelve2(p, q) {
    const t = R(p, q), t2 = rM(t, t), num = rM(R(2), t), den = rR(R(1), t2), ok = rD(num, den);
    return {
      enunciado: ['Si tan ', X, ` = ${rT(t)}, ¿cuánto vale tan `, X2, '?'],
      datos: [D2.tan2],
      pasos: [
        { tipo: 'pide', texto: ['Piden la tangente del ángulo doble: la altura de la mancha del haz que gira dos veces.'] },
        { tipo: 'datos', texto: [`Se conoce la tangente de x, ${rT(t)}. No hace falta hallar el ángulo.`] },
        { tipo: 'regla', texto: ['La tangente del doble se arma solo con la tangente de x:'], ecuacion: ['tan ', X2, ' = ', { frac: [['2 tan ', X], ['1 − tan²', X]] }] },
        { tipo: 'cuentas', texto: ['Primero el numerador y el denominador, por separado:'], ecuacion: [`2 · ${rT(t)} = ${rT(num)}`, SEP, `1 − ${rT(t2)} = ${rT(den)}`] },
        { tipo: 'cuentas', texto: ['Después se dividen:'], ecuacion: [`tan 2x = ${rP(num)} ÷ ${rP(den)} = ${rT(ok)}`] },
        { tipo: 'sentido', texto: [`El denominador es ${signoTxt(den[0])}, porque tan²x es ${den[0] > 0 ? 'menor' : 'mayor'} que 1. Por eso tan 2x sale ${signoTxt(ok[0])}, y no es el doble de ${rT(t)}.`] },
      ],
      respuesta: ['tan ', X2, ' = ', dF(rT(ok))],
    };
  }
  // A: tan 2x con tan x. Errores: TRAM-LINEAL, TRAM-DENOMINADOR (1 + tan²x), TRAM-RESTA-AL-REVES, TRAM-SIN-DOS, TRAM-POTENCIA.
  const TAN2 = [[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 1], [3, 1], [1, 5], [3, 2], [4, 3], [5, 12], [-1, 2], [-2, 1], [-1, 3], [2, 5], [-3, 4], [5, 1], [-3, 1], [3, 5], [4, 1], [5, 2], [-2, 3]];
  function casoTanDoble(rr) {
    const t = R(...rr.uno(TAN2)), t2 = rM(t, t), num = rM(R(2), t), den = rR(R(1), t2), ok = rD(num, den);
    return {
      pregunta: ['Si tan ', X, ` = ${rT(t)}, ¿cuánto vale tan `, X2, '?'],
      datos: [D2.tan2],
      opciones: opcionesAM(rT(ok), [
        { id: 'lineal', texto: rT(num), error: 'TRAM-LINEAL', siFuera: `Duplicaste la tangente: ese es solo el numerador. Falta dividir entre 1 − tan²x, que aquí es ${rT(den)}.` },
        { id: 'den', texto: rT(rD(num, rS(R(1), t2))), error: 'TRAM-DENOMINADOR', siFuera: `El numerador está bien. Pero con 1 + tan²x abajo sale sen 2x; la tangente lleva 1 − tan²x: ${rT(den)}.` },
        { id: 'reves', texto: rT(rN(ok)), error: 'TRAM-RESTA-AL-REVES', siFuera: `El tamaño está bien. Pero el denominador es 1 − tan²x, en ese orden: ${rT(den)}, que es ${signoTxt(den[0])}.` },
        { id: 'sindos', texto: rT(rD(t, den)), error: 'TRAM-SIN-DOS', siFuera: `El denominador, ${rT(den)}, está bien. Arriba falta el 2: el numerador es 2 tan x.` },
      ]),
      solucion: { texto: 'El numerador es 2 tan x y el denominador, 1 − tan²x. Después se divide.', ecuacion: [`2 · ${rP(t)} = ${rT(num)}`, SEP, `1 − ${rT(t2)} = ${rT(den)}`, SEP, 'tan ', X2, ` = ${rP(num)} ÷ ${rP(den)} = `, dF(rT(ok))] },
    };
  }
  // B: sen 2x o cos 2x con tan x. Errores: TRAM-DENOMINADOR (cruza con la tangente), TRAM-LINEAL, TRAM-SIN-DOS,
  // TRAM-RESTA-AL-REVES, TRAM-VOLTEA, TRAM-CRUZA.
  function casoDobleConTan(rr) {
    const t = R(...rr.uno(TAN2)), t2 = rM(t, t), mas = rS(R(1), t2), men = rR(R(1), t2), num = rM(R(2), t), pideSen = rr.uno([true, false]);
    const ok = pideSen ? rD(num, mas) : rD(men, mas);
    return {
      pregunta: ['Si tan ', X, ` = ${rT(t)}, ¿cuánto vale ${pideSen ? 'sen' : 'cos'} `, X2, '?'],
      datos: [D2.sc2],
      opciones: opcionesAM(rT(ok), pideSen ? [
        { id: 'den', texto: rT(rD(num, men)), error: 'TRAM-DENOMINADOR', siFuera: `Ese valor es tan 2x: usaste 1 − tan²x abajo. El seno del doble lleva 1 + tan²x: ${rT(mas)}.` },
        { id: 'lineal', texto: rT(num), error: 'TRAM-LINEAL', siFuera: `Ese es solo el numerador, 2 tan x. Falta dividir entre 1 + tan²x, que aquí es ${rT(mas)}.` },
        { id: 'sindos', texto: rT(rD(t, mas)), error: 'TRAM-SIN-DOS', siFuera: `El denominador, ${rT(mas)}, está bien. Arriba falta el 2: el numerador es 2 tan x.` },
        { id: 'cruza', texto: rT(rD(men, mas)), error: 'TRAM-CRUZA', siFuera: 'Ese es cos 2x: arriba pusiste 1 − tan²x. El seno del doble lleva arriba 2 tan x.' },
      ] : [
        { id: 'reves', texto: rT(rN(ok)), error: 'TRAM-RESTA-AL-REVES', siFuera: `El tamaño está bien. Pero arriba va 1 − tan²x, en ese orden: ${rT(men)}.` },
        { id: 'voltea', texto: rT(rD(mas, men)), error: 'TRAM-VOLTEA', siFuera: `Volteaste la fracción. Arriba va 1 − tan²x, ${rT(men)}, y abajo 1 + tan²x, ${rT(mas)}: un coseno nunca pasa de 1.` },
        { id: 'cruza', texto: rT(rD(num, mas)), error: 'TRAM-CRUZA', siFuera: 'Ese es sen 2x: arriba pusiste 2 tan x. El coseno del doble lleva arriba 1 − tan²x.' },
        { id: 'sindiv', texto: rT(men), error: 'TRAM-SIN-DIVIDIR', siFuera: `Ese es solo el numerador, 1 − tan²x. Falta dividir entre 1 + tan²x, que aquí es ${rT(mas)}.` },
      ]),
      solucion: { texto: `tan²x = ${rT(t2)}: arriba queda ${rT(pideSen ? num : men)} y abajo, ${rT(mas)}.`, ecuacion: [`${pideSen ? 'sen' : 'cos'} `, X2, ` = ${rP(pideSen ? num : men)} ÷ ${rT(mas)} = `, dF(rT(ok))] },
    };
  }
  // C: una fracción con tangentes de 15°, 75°, 105° o 165° que se junta en la tangente (o la cotangente) del doble.
  // Errores: TR12 (signo), TRAM-VOLTEA, TRAM-CRUZA (da el seno).
  const TANT = { 30: '√3/3', 150: '−√3/3', 210: '√3/3', 330: '−√3/3' }, COTT = { 30: '√3', 150: '−√3', 210: '√3', 330: '−√3' };
  function casoNotable2(rr) {
    const A = rr.uno([15, 75, 105, 165]), dir = rr.uno([true, false]), ok = (dir ? TANT : COTT)[2 * A], otra = (dir ? COTT : TANT)[2 * A];
    const txt = dir ? `2 tan ${A}° ÷ (1 − tan²${A}°)` : `(1 − tan²${A}°) ÷ (2 tan ${A}°)`, cuad = ROM[Math.floor(2 * A / 90) + 1];
    return {
      pregunta: [`¿Cuánto vale ${txt}?`],
      datos: [D2.tan2, 'tan 30° = √3/3 y cot 30° = √3.', D2.sigT],
      opciones: opcionesAM(ok, [
        { id: 'signo', texto: opT(ok), error: 'TR12', siFuera: `El tamaño está bien. Pero ${2 * A}° cae en el cuadrante ${cuad}, donde la tangente y la cotangente son ${signoTxt(tanE(2 * A)).replace(/o$/, 'a')}s.` },
        { id: 'voltea', texto: otra, error: 'TRAM-VOLTEA', siFuera: `Ese valor es la ${dir ? 'cotangente' : 'tangente'} de ${2 * A}°. La fracción, tal como está escrita, es la ${dir ? 'tangente' : 'cotangente'} del doble.` },
        { id: 'voltea2', texto: opT(otra), error: 'TRAM-VOLTEA', siFuera: `La fracción, tal como está escrita, es la ${dir ? 'tangente' : 'cotangente'} de ${2 * A}°: revisa cuál va arriba y el signo del cuadrante ${cuad}.` },
        { id: 'cruza', texto: senT(2 * A), error: 'TRAM-CRUZA', siFuera: `Ese es el seno de ${2 * A}°. La fracción con tangentes arma la ${dir ? 'tangente' : 'cotangente'} del doble.` },
      ]),
      solucion: { texto: `Con x = ${A}°, el doble es ${2 * A}°, del cuadrante ${cuad}: la fracción es su ${dir ? 'tangente' : 'cotangente'}, con el valor de 30° y el signo de ese cuadrante.`, ecuacion: [`${dir ? 'tan' : 'cot'} ${2 * A}° = `, dF(ok)] },
    };
  }
  const tangenteDoble = {
    id: 'tangente-doble',
    titulo: 'La tangente del doble',
    pregunta: '¿Dónde cae la mancha si la lámpara gira el doble?',
    temas: ['Identidades del ángulo doble'],
    pieza: 'trig-ct',
    aprendizaje: 'tan 2x = 2 tan x / (1 − tan²x): no es el doble de tan x, y no existe si tan²x = 1.',
    actividad: 'Girar una lámpara frente a una pared y comparar dos manchas de luz.',
    lee: {
      tarjetas: [
        { titulo: 'Una lámpara y una pared', texto: ['Vista desde arriba, una lámpara gira en O frente a una pared que está a 1 m. Su haz gira un ángulo ', X, ' y deja la mancha T. Un segundo haz gira el doble, ', X2, ', y deja la mancha U.'],
          pieza: 'trig-ct', dibujo: { datos: lamp2(20), estado: {} } },
        { titulo: 'La tangente en la pared', texto: 'La altura de una mancha sobre el pie A de la pared es la tangente del giro de su haz. La de T es tan x y la de U, tan 2x.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la lámpara entre 10° y 30°. Abajo ves la altura de U y dos veces la altura de T. Compara los dos números.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Gira la lámpara. El primer haz deja la mancha T; el segundo, que gira el doble, deja la mancha U.',
      mision: {
        texto: 'Haz que la mancha U quede tres veces más alta que T.',
        logrado: val => Math.abs(tanE(2 * val.x) - 3 * tanE(val.x)) < 1e-9,
        bien: 'Listo: la altura de U es el triple de la de T, no el doble.',
      },
      voz: '¿U sube el doble que T, o más?',
      leyenda: [
        { s: X, t: 'el giro del primer haz' },
        { s: X2, t: 'el giro del segundo haz' },
        { s: dO('tan'), t: 'altura de la mancha sobre A' },
        { s: 'T, U', t: 'las manchas de los dos haces' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 10, max: 30, paso: 5, inicio: 15, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: lamp2(val.x), estado: {} }),
      lectura: val => [dO('tan '), X2, ` ≈ ${fx(tanE(2 * val.x))}`, SEP, '2 ', dO('tan '), X, ` ≈ ${fx(2 * tanE(val.x))}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La lámpara gira x = 60° y la mancha T sube a 1,73 m. El segundo haz apunta a 120°. ¿Qué pasa con tan 2x?',
      datos: ['tan 60° = √3 ≈ 1,73.', 'La lámpara alumbra hacia adelante y hacia atrás: la mancha cae donde la recta del haz corta la pared.'],
      voz: 'Imagina el segundo haz en 120° antes de elegir.',
      opciones: [
        { id: 'c', texto: 'Es negativa: la mancha cae debajo de A', correcta: true },
        { id: 'doble', texto: 'Vale el doble de tan x: unos 3,46', error: 'TRAM-LINEAL', siFuera: 'El doble de 1,73 sería una mancha más arriba. Pero el haz ya pasó la vertical y apunta hacia atrás: su recta corta la pared debajo de A.' },
        { id: 'sigue', texto: 'Es positiva y mayor que 3,46', error: 'TRAM-SIGUE', siFuera: 'Así pasó en el juego: U subía más del doble. Pero eso duró hasta que el haz quedó vertical; después su recta corta la pared por debajo.' },
        { id: 'noexiste', texto: 'No existe: el haz no toca la pared', error: 'TRAM-NO-EXISTE', siFuera: 'No existe cuando el haz queda paralelo a la pared, en 90°. En 120° ya pasó: la recta del haz sí corta la pared, debajo de A.' },
      ],
      dibujo: { datos: lamp2(60, { ventana: VL2, U: false, lampara: 60, alt: 'La lámpara girada 60°: la mancha T está a 1,73 m sobre A; el segundo haz, a 120°, no está dibujado' }), estado: {} },
      revelar: { datos: lamp2(60, { ventana: VL2, T: false, lampara: 120, alt: 'El segundo haz apunta a 120°, hacia atrás; su recta corta la pared en la mancha U, 1,73 m debajo de A' }), estado: {} },
      coincide: 'Coincide: la mancha U cae 1,73 m debajo de A; tan 120° es negativa.',
      noCoincide: 'Revisemos: pasada la vertical, la recta del haz corta la pared debajo de A.',
    },
    mira: {
      haz: ['Gira el segundo haz', 'Divide entre cos²x', 'Reemplaza tan 60°', 'Prueba con 45°', 'Escribe todo con tangente'],
      pieza: 'trig-ct',
      datos: MIRA2,
      voz: 'Mira hacia dónde apunta cada haz.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con x = 60°, la mancha T queda a √3 de altura: es la tangente de 60°.', ecuacion: ['tan 60° = √3 ≈ 1,73'] },
        { estado: { corte: 2 }, texto: 'El segundo haz apunta a 120°, hacia atrás. Su recta corta la pared debajo de A: la tangente es negativa.', ecuacion: ['tan 120° = −√3'] },
        { estado: { corte: 2 }, texto: 'La tangente es seno entre coseno. Con las fórmulas del doble, y dividiendo arriba y abajo entre cos²x, queda solo la tangente.', ecuacion: ['tan ', X2, ' = ', { frac: [['2 sen ', X, ' cos ', X], ['cos²', X, ' − sen²', X]] }, ' = ', { frac: [['2 tan ', X], ['1 − tan²', X]] }] },
        { estado: { corte: 3 }, texto: 'Con tan 60° = √3, el cuadrado es 3 y el denominador sale negativo. Por eso el resultado cambia de signo.', ecuacion: ['2√3 ÷ (1 − 3) = −√3'] },
        { estado: { corte: 4 }, texto: 'Con x = 45°, tan x = 1 y el denominador es 0: el haz doble queda paralelo a la pared y tan 90° no existe.', ecuacion: ['1 − tan²45° = 1 − 1 = 0'] },
        // Lo que la regla dice del seno y el coseno del doble con la tangente se ve hecho antes (auditoría, 10 dic).
        { estado: { corte: 4 }, texto: 'El seno y el coseno del doble también se escriben con la tangente. Se divide entre sen²x + cos²x, que vale 1, y después arriba y abajo entre cos²x.',
          ecuacion: ['sen ', X2, ' = ', { frac: [['2 sen ', X, ' cos ', X], ['sen²', X, ' + cos²', X]] }, ' = ', { frac: [['2 tan ', X], ['1 + tan²', X]] }, SEP,
            'cos ', X2, ' = ', { frac: [['cos²', X, ' − sen²', X], ['sen²', X, ' + cos²', X]] }, ' = ', { frac: [['1 − tan²', X], ['1 + tan²', X]] }] },
      ],
    },
    regla: {
      texto: 'La tangente del doble es dos veces la tangente, dividida entre 1 menos su cuadrado. No es el doble de la tangente. Con la tangente también se escriben el seno y el coseno del doble; en ellos el denominador es 1 más el cuadrado.',
      ecuacion: ['tan ', X2, ' = ', { frac: [['2 ', dO('tan '), X], ['1 − ', dO('tan²'), X]] }, SEP, 'sen ', X2, ' = ', { frac: [['2 ', dO('tan '), X], ['1 + ', dO('tan²'), X]] }, SEP, 'cos ', X2, ' = ', { frac: [['1 − ', dO('tan²'), X], ['1 + ', dO('tan²'), X]] }, SEP, 'tan 60° = (2√3/3) ÷ (1 − 1/3) = ', dF('√3')],
      condicion: 'tan x existe y tan²x ≠ 1. Si tan²x = 1, el ángulo doble cae en 90° o en 270° y su tangente no existe.',
      voz: 'Arriba, dos veces la tangente; abajo, 1 menos su cuadrado.',
      dibujo: { pieza: 'trig-ct', datos: lamp2(30, { rotulos: [{ x: 1.25, y: tanE(30) - 0.02, texto: 'tan x', color: 'o', ancla: 'start' }, { x: 1.25, y: tanE(60) - 0.02, texto: 'tan 2x', color: 'o', ancla: 'start' }],
        alt: 'La lámpara girada 30°: la mancha T, a la altura tan x, y la mancha U del haz doble, a la altura tan 2x, tres veces más arriba' }), estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelve2(...ciclo(RES2, sem)) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'Mira el signo del denominador antes de dividir.',
      generar(sem) { return sinRepetir(ciclo([casoTanDoble, casoDobleConTan, casoNotable2], sem), sem, tangenteDoble); },
    },
  };
  const GLOS2 = [
    { termino: 'tangente del doble', formas: ['tangente del doble', 'tangente del ángulo doble'],
      def: 'La tangente del ángulo 2x. Es dos veces la tangente de x, dividida entre 1 menos su cuadrado.',
      simple: 'La altura de la mancha del haz que gira dos veces.',
      ejemplos: ['Con tan x = 1/2, vale 1 ÷ (3/4) = 4/3.', 'Con tan x = 1 no existe: el denominador es 0.', 'Con tan x = 3 es negativa: −3/4.'],
      ver: ['ángulo doble'] },
    { termino: 'haz doble', formas: ['haz doble', 'segundo haz'],
      def: 'En la lámpara de esta unidad, el haz que gira el ángulo 2x: el doble que el primero.',
      simple: 'El rayo de luz que gira dos veces lo mismo.',
      ejemplos: ['Si el primer haz gira 20°, el haz doble gira 40°.', 'Su mancha en la pared es U.', 'En x = 45° queda paralelo a la pared.'],
      ver: ['tangente del doble'] },
  ];

  // ======================= Idea 3: bajar la potencia =======================
  // Cambia: el giro x de P, de 0° a 90°. · Permanece: que D gira el doble. · Progresa: el cuadrado de la altura de P y el
  // avance de D, que juntos dan siempre 1. · Se reserva: la vuelta entera (la predicción) y el despeje (Mira).
  // Debe verse: que el cuadrado del seno de x se lee en el avance de la canastilla que gira el doble.
  const D3 = {
    sen2: 'sen²x = (1 − cos 2x) ÷ 2.',
    cos2: 'cos²x = (1 + cos 2x) ÷ 2.',
    not: 'cos 30° = √3/2 y cos 45° = √2/2.',
  };
  function rueda3(g) {
    return dosCanastillas(g, 2, 'D', { deP: 'alt', deOtra: 'av', ladoOtra: 2 * g > 75 && 2 * g < 105 ? 'n' : ladoDe(2 * g), puntos: [PA()],
      alt: `La canastilla P giró ${g}° y D, el doble, ${2 * g}°; en naranja, la altura de P; en turquesa, el avance de D` });
  }
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'El cuadrado del seno', enunciado: 'Si cos 2x = 1/2, ¿cuánto vale sen²x?',
      datos: [D3.sen2],
      solucion: [{ texto: 'El seno lleva el signo menos:', ecuacion: ['sen²x = (1 − 1/2) ÷ 2 = 1/4'] }],
      respuesta: ['sen²', X, ' = ', dF('1/4')] },
    { nivel: 1, titulo: 'El cuadrado del coseno', enunciado: 'Si cos 2x = −1/3, ¿cuánto vale cos²x?',
      datos: [D3.cos2],
      solucion: [{ texto: 'El coseno lleva el signo más; el dato entra con su signo:', ecuacion: ['cos²x = (1 − 1/3) ÷ 2 = 1/3'] }],
      respuesta: ['cos²', X, ' = ', dF('1/3')] },
    { nivel: 1, titulo: 'Un ángulo que no es notable', enunciado: '¿Cuánto vale sen²15°?',
      datos: [D3.sen2, 'cos 30° = √3/2.'],
      solucion: [{ texto: 'El doble de 15° es 30°, que sí es notable:', ecuacion: ['sen²15° = (1 − √3/2) ÷ 2', SEP, 'sen²15° = (2 − √3)/4'] }],
      respuesta: [dF('(2 − √3)/4')] },
    { nivel: 1, titulo: 'Sin exponente, con seno', enunciado: '¿A qué es igual 6 sen²x?',
      datos: [D3.sen2],
      solucion: [{ texto: 'Se cambia el cuadrado por su forma con el ángulo doble:', ecuacion: ['6 sen²x = 6 · (1 − cos 2x) ÷ 2 = 3 − 3 cos 2x'] }],
      respuesta: ['6 sen²', X, ' = ', dF('3 − 3 cos 2x')] },
    { nivel: 1, titulo: 'Sin exponente, con coseno', enunciado: '¿A qué es igual 2 cos²x?',
      datos: [D3.cos2],
      solucion: [{ texto: 'El 2 de afuera se va con el 2 que divide:', ecuacion: ['2 cos²x = 2 · (1 + cos 2x) ÷ 2', SEP, '2 cos²x = 1 + cos 2x'] }],
      respuesta: ['2 cos²', X, ' = ', dF('1 + cos 2x')] },
    { nivel: 2, titulo: 'Con minutos', enunciado: '¿Cuánto vale cos²22°30′?',
      datos: [D3.cos2, 'cos 45° = √2/2.'],
      solucion: [{ texto: 'El doble de 22°30′ es 45°:', ecuacion: ['cos²22°30′ = (1 + √2/2) ÷ 2'] },
        { texto: 'Se multiplica arriba y abajo por 2 para quitar la fracción de adentro:', ecuacion: ['cos²22°30′ = (2 + √2)/4'] }],
      respuesta: [dF('(2 + √2)/4')] },
    { nivel: 2, titulo: 'Dos cuadrados a la vez', enunciado: 'Si cos 2x = 1/4, ¿cuánto vale E = 4 sen²x + 2 cos²x?',
      datos: [D3.sen2, D3.cos2],
      solucion: [{ texto: 'Se degrada cada cuadrado:', ecuacion: ['E = 2(1 − cos 2x) + (1 + cos 2x)', SEP, 'E = 3 − cos 2x'] },
        { texto: 'Se reemplaza el dato:', ecuacion: ['E = 3 − 1/4 = 11/4'] }],
      respuesta: ['E = ', dF('11/4')] },
    { nivel: 2, titulo: 'Del doble al seno', enunciado: 'Si cos 2x = 7/25 y x está en el cuadrante II, ¿cuánto vale sen x?',
      figura: figCuad(2, 'Rueda de radio 1 con el cuadrante II sombreado: la canastilla P está en algún punto de ese cuadrante'),
      datos: [D3.sen2, D1.signos],
      solucion: [{ texto: 'Primero el cuadrado del seno:', ecuacion: ['sen²x = (1 − 7/25) ÷ 2 = 9/25'] },
        { texto: 'Sus raíces son 3/5 y −3/5. En el cuadrante II el seno es positivo.' }],
      respuesta: ['sen ', X, ' = ', dF('3/5')] },
    { nivel: 2, titulo: 'Con otro ángulo adentro', enunciado: '¿A qué es igual sen²3x?',
      datos: ['u es un ángulo cualquiera: sen²u = (1 − cos 2u) ÷ 2.'],
      solucion: [{ texto: 'La fórmula vale para cualquier ángulo. Aquí el ángulo es 3x, y su doble es 6x:', ecuacion: ['sen²3x = (1 − cos 6x) ÷ 2'] },
        { texto: 'El exponente se fue y el ángulo se duplicó: de 3x a 6x.' }],
      respuesta: ['sen²', X3, ' = ', dF('(1 − cos 6x) ÷ 2')] },
    { nivel: 2, titulo: 'Un producto de cuadrados', enunciado: 'Si sen 2x = 2/3, ¿cuánto vale sen²x cos²x?',
      datos: [D1.sen2],
      solucion: [{ texto: 'El producto sen x cos x es la mitad de sen 2x:', ecuacion: ['sen x cos x = (2/3) ÷ 2 = 1/3'] },
        { texto: 'Se eleva al cuadrado:', ecuacion: ['sen²x cos²x = (1/3)² = 1/9'] }],
      respuesta: [dF('1/9')] },
    { nivel: 3, titulo: 'Bajar una cuarta potencia', enunciado: '¿A qué es igual sen⁴x?',
      alternativas: ['(1 − cos 4x) ÷ 2', '(1 − 2 cos 2x + cos 4x) ÷ 4', '(1 − cos 2x)² ÷ 2', '(3 − 4 cos 2x + cos 4x) ÷ 8'],
      datos: [D3.sen2, 'u es un ángulo cualquiera: cos²u = (1 + cos 2u) ÷ 2.', D1.bin],
      solucion: [{ texto: 'sen⁴x es el cuadrado de sen²x:', ecuacion: ['sen⁴x = (1 − 2 cos 2x + cos²2x) ÷ 4'] },
        { texto: 'Queda un cuadrado, cos²2x, que se degrada otra vez: (1 + cos 4x) ÷ 2. Al juntar todo:', ecuacion: ['sen⁴x = (3 − 4 cos 2x + cos 4x) ÷ 8'] },
        { texto: [neg('A'), ' duplica el ángulo dos veces sin desarrollar el cuadrado. ', neg('B'), ' cambia cos²2x por cos 4x directamente. ', neg('C'), ' eleva al cuadrado solo el numerador.'] }],
      respuesta: [neg('D'), ': ', dF('(3 − 4 cos 2x + cos 4x) ÷ 8')] },
    { nivel: 3, titulo: 'Cada cuánto se repite', enunciado: 'Al girar x, ¿cada cuántos grados se repiten los valores de sen²x?',
      alternativas: ['360°', '180°', '90°', '720°'],
      datos: [D3.sen2, 'Los valores del coseno de un ángulo se repiten cada 360° de ese ángulo.'],
      solucion: [{ texto: 'Sin exponente, sen²x depende solo de cos 2x:', ecuacion: ['sen²x = (1 − cos 2x) ÷ 2'] },
        { texto: 'cos 2x se repite cuando 2x avanza 360°, es decir, cuando x avanza 180°.' },
        { texto: '360° es lo que tarda sen x, no su cuadrado. 90° divide entre 2 dos veces. 720° multiplica por 2 en vez de dividir.' }],
      respuesta: [neg('B'), ': ', dF('180°')] },
    { nivel: 3, titulo: 'Hasta el ángulo cuádruple', enunciado: 'Si cos 4x = 1/3, ¿cuánto vale E = 8 sen²x cos²x?',
      alternativas: ['2/3', '4/3', '1/3', '8/9'],
      datos: [D1.sen2, 'u es un ángulo cualquiera: sen²u = (1 − cos 2u) ÷ 2.'],
      solucion: [{ texto: 'El producto sen x cos x es la mitad de sen 2x; al cuadrado:', ecuacion: ['E = 8 · sen²2x ÷ 4 = 2 sen²2x'] },
        { texto: 'Se degrada sen²2x: el doble de 2x es 4x.', ecuacion: ['E = 1 − cos 4x = 1 − 1/3 = 2/3'] },
        { texto: '4/3 degrada con el signo más. 1/3 se queda en sen²2x y olvida el 2. 8/9 reemplaza el dato en lugar de cada cuadrado.' }],
      respuesta: [neg('A'), ': E = ', dF('2/3')] },
    { nivel: 3, titulo: 'Un cociente que se simplifica', enunciado: 'Si tan x = 3, ¿cuánto vale E = (1 − cos 2x) ÷ (1 + cos 2x)?',
      alternativas: ['3', '1/9', '−9', '6', '9'],
      datos: [D3.sen2, D3.cos2, D2.coc],
      solucion: [{ texto: 'De las dos fórmulas: 1 − cos 2x = 2 sen²x y 1 + cos 2x = 2 cos²x.', ecuacion: ['E = 2 sen²x ÷ (2 cos²x) = tan²x'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = 3² = 9'] },
        { texto: '3 olvida el cuadrado. 1/9 voltea el cociente. −9 pone un signo que un cuadrado no tiene. 6 duplica en vez de elevar.' }],
      respuesta: [neg('E'), ': E = ', dF('9')] },
    { nivel: 3, titulo: 'Con el signo del cuadrante', enunciado: 'Si cos 2x = −7/25 y x está en el cuadrante III, ¿cuánto vale E = 5 cos x?',
      alternativas: ['3', '−4', '−3', '−9/5'],
      figura: figCuad(3, 'Rueda de radio 1 con el cuadrante III sombreado: la canastilla P está en algún punto de ese cuadrante'),
      datos: [D3.cos2, D3.sen2, D1.signos],
      solucion: [{ texto: 'El cuadrado del coseno:', ecuacion: ['cos²x = (1 − 7/25) ÷ 2 = 9/25'] },
        { texto: 'En el cuadrante III el coseno es negativo:', ecuacion: ['cos x = −3/5', SEP, 'E = 5 · (−3/5) = −3'] },
        { texto: '3 olvida el signo del cuadrante III. −4 usa la fórmula del seno: (1 + 7/25) ÷ 2. −9/5 no saca la raíz.' }],
      respuesta: [neg('C'), ': E = ', dF('−3')] },
  ];
  const MIRA3 = RUEDA({
    segmentos: [radio(90, { desde: 1, hasta: 2 }), altura(90, { desde: 1, hasta: 2 }), { de: [0, -0.05], a: [-1, -0.05], color: 'i', desde: 1, hasta: 2 },
      radio(30, { desde: 3 }), altura(30, { desde: 3 }), radio(60, { desde: 3 }), avance(60, { desde: 3 })],
    puntos: [pt(90, 'P: 90°', { lado: 'ne', desde: 1, hasta: 2 }), pt(180, 'D: 180°', { lado: 'no', desde: 1, hasta: 2 }), pt(270, 'P', { lado: 'e', abierto: true, desde: 1, hasta: 2 }),
      pt(30, 'P: 30°', { lado: 'e', desde: 3 }), pt(60, 'D: 60°', { desde: 3 })],
    rotulos: [{ x: -0.6, y: 0.1, texto: '−1', color: 'i', desde: 1, hasta: 2 }, { x: 0.25, y: -0.2, texto: '1/2', color: 'i', desde: 3 }, { x: C(30) - 0.07, y: 0.24, texto: '1/2', color: 'o', ancla: 'end', desde: 3 }],
    alt: 'P en 90° y en 270°, arriba y abajo de la rueda, y en los dos casos D sobre el eje, a la izquierda, con avance −1; después P en 30°, con altura 1/2, y D en 60°, con avance 1/2',
  });
  const MUNDO3 = {
    hecho: 'Dos pleamares en un solo día',
    parrafos: [
      'En casi todas las costas hay dos mareas altas, o pleamares, en poco más de un día. Sin embargo, la Luna, que es la que más jala el agua del mar, pasa una sola vez sobre cada lugar en ese tiempo.',
      ['En el modelo más simple, la altura de la marea depende del cuadrado del coseno de x, el ángulo entre el lugar y el punto que tiene la Luna encima. Al bajar esa potencia aparece el coseno del ángulo doble:',
        { linea: [dI('cos²'), X, ' = (1 + ', dI('cos '), X2, ') ÷ 2'] },
        'Mientras la Tierra da una vuelta, el ángulo 2x da dos vueltas: por eso llegan dos pleamares.'],
    ],
    pregunta: {
      texto: 'El día lunar, de un paso de la Luna al siguiente, dura unas 24 horas y 50 minutos. ¿Cada cuánto llega una pleamar?',
      opciones: [
        { id: 'c', texto: 'Cada 12 horas y 25 minutos, más o menos', correcta: true },
        { id: 'una', texto: 'Cada 24 horas y 50 minutos', error: 'TRAM-CUADRADO-SIGNO', siFuera: 'Así sería si la marea siguiera al coseno de x. Pero sigue a su cuadrado, que se repite cada media vuelta de la Tierra.' },
        { id: 'cuarto', texto: 'Cada 6 horas y 12 minutos', error: 'TRAM-CUENTA-CEROS', siFuera: 'Ese es el tiempo entre una pleamar y la bajamar siguiente. De una pleamar a la otra, el ángulo 2x tiene que dar una vuelta entera.' },
      ],
      porque: 'El cuadrado del coseno se repite cada 180°, porque el coseno del doble da una vuelta completa cuando x avanza media. En un día lunar caben dos pleamares.',
    },
    fuente: 'NOAA, National Ocean Service, «Tides and Water Levels»: frecuencia de las mareas y día lunar de 24 h 50 min.',
  };
  const RES3 = [[1, 2, true], [1, 3, false], [-1, 4, true], [3, 5, false], [-2, 3, true], [1, 5, false], [-3, 4, false], [2, 5, true]];
  function resuelve3(p, q, pideSen) {
    const c = R(p, q), num = pideSen ? rR(R(1), c) : rS(R(1), c), ok = rD(num, R(2)), f = pideSen ? 'sen' : 'cos';
    return {
      enunciado: ['Si cos ', X2, ` = ${rT(c)}, ¿cuánto vale ${f}²`, X, '?'],
      datos: [D3.sen2, D3.cos2],
      pasos: [
        { tipo: 'pide', texto: [`Piden el cuadrado del ${nomF(f)} de x, sin conocer x.`] },
        { tipo: 'datos', texto: [`Se conoce el coseno del ángulo doble: ${rT(c)}.`] },
        { tipo: 'regla', texto: [`Para el ${nomF(f)}, la fórmula lleva el signo ${pideSen ? 'menos' : 'más'}:`], ecuacion: [`${f}²`, X, ` = (1 ${pideSen ? '−' : '+'} cos `, X2, ') ÷ 2'] },
        { tipo: 'cuentas', texto: ['Se reemplaza el dato, con su signo, y se divide entre 2:'], ecuacion: [`${f}²x = (1 ${pideSen ? '−' : '+'} ${rP(c)}) ÷ 2`, SEP, `${f}²x = ${rT(num)} ÷ 2 = ${rT(ok)}`] },
        { tipo: 'sentido', texto: [`El resultado está entre 0 y 1, como todo cuadrado de un ${nomF(f)}. El otro cuadrado vale ${rT(rR(R(1), ok))}: juntos suman 1.`] },
      ],
      respuesta: [`${f}²`, X, ' = ', dF(rT(ok))],
    };
  }
  // A: sen²x o cos²x con cos 2x. Errores: TRAM-SIGNO-DEGRADA, TRAM-SIN-DIVIDIR, TRAM-LINEAL (la mitad del dato).
  const FR3 = [[1, 2], [1, 3], [1, 4], [3, 5], [2, 3], [1, 5], [3, 4], [2, 5], [7, 25], [1, 9], [4, 5], [5, 13]];
  function casoDegrada(rr) {
    const [u, v] = rr.uno(FR3), c = R(rr.uno([1, -1]) * u, v), pideSen = rr.uno([true, false]), f = pideSen ? 'sen' : 'cos';
    const num = pideSen ? rR(R(1), c) : rS(R(1), c), otro = pideSen ? rS(R(1), c) : rR(R(1), c), ok = rD(num, R(2));
    return {
      pregunta: ['Si cos ', X2, ` = ${rT(c)}, ¿cuánto vale ${f}²`, X, '?'],
      datos: [D3.sen2, D3.cos2],
      opciones: opcionesAM(rT(ok), [
        { id: 'signo', texto: rT(rD(otro, R(2))), error: 'TRAM-SIGNO-DEGRADA', siFuera: `Dividiste bien entre 2, pero ese es el cuadrado del ${pideSen ? 'coseno' : 'seno'}. El ${nomF(f)} lleva 1 ${pideSen ? '−' : '+'} cos 2x.` },
        { id: 'sindiv', texto: rT(num), error: 'TRAM-SIN-DIVIDIR', siFuera: `El numerador, ${rT(num)}, está bien. Falta dividirlo entre 2.` },
        { id: 'mitad', texto: rT(rD(c, R(2))), error: 'TRAM-LINEAL', siFuera: 'Tomaste la mitad del dato. La mitad va después de sumar o restar el dato a 1.' },
        { id: 'sindiv2', texto: rT(otro), error: 'TRAM-SIGNO-DEGRADA', siFuera: `Revisa el signo y la división: el ${nomF(f)} lleva 1 ${pideSen ? '−' : '+'} cos 2x, y todo se divide entre 2.` },
      ]),
      solucion: { texto: `El ${nomF(f)} lleva el signo ${pideSen ? 'menos' : 'más'}; el dato entra con su propio signo.`, ecuacion: [`${f}²`, X, ` = (1 ${pideSen ? '−' : '+'} ${rP(c)}) ÷ 2 = `, dF(rT(ok))] },
    };
  }
  // B: el cuadrado del seno o del coseno de 15°, 75°, 105°, 165°, 22°30′ o 67°30′. Errores: TRAM-SIGNO-DEGRADA,
  // TRAM-SIN-DIVIDIR, TRAM-LINEAL.
  const NOT3 = [['15°', 30, 3], ['75°', 150, 3], ['105°', 210, 3], ['165°', 330, 3], ['22°30′', 45, 2], ['67°30′', 135, 2]];
  function casoNotable3(rr) {
    const [A, doble, k] = rr.uno(NOT3), pideSen = rr.uno([true, false]), f = pideSen ? 'sen' : 'cos', sc = C(doble) > 0 ? 1 : -1;
    const mas = (pideSen ? -sc : sc) > 0, ok = `(2 ${mas ? '+' : '−'} √${k})/4`, cosTxt = `${sc > 0 ? '' : '−'}√${k}/2`;
    return {
      pregunta: [`¿Cuánto vale ${f}²${A}?`],
      datos: [pideSen ? D3.sen2 : D3.cos2, D3.not, D1.signos],
      opciones: opcionesAM(ok, [
        { id: 'signo', texto: `(2 ${mas ? '−' : '+'} √${k})/4`, error: 'TRAM-SIGNO-DEGRADA', siFuera: `La forma es la correcta, pero revisa los signos: el ${nomF(f)} lleva 1 ${pideSen ? '−' : '+'} cos 2x, y cos ${doble}° = ${cosTxt}.` },
        { id: 'sindiv', texto: `(2 ${mas ? '+' : '−'} √${k})/2`, error: 'TRAM-SIN-DIVIDIR', siFuera: `Reemplazaste bien cos ${doble}°. Falta dividir entre 2 todo el paréntesis.` },
        { id: 'mitad', texto: `√${k}/4`, error: 'TRAM-LINEAL', siFuera: `Tomaste la mitad de √${k}/2. Antes de dividir entre 2 hay que ${pideSen ? 'restar ese coseno de' : 'sumar ese coseno a'} 1.` },
      ]),
      solucion: { texto: `El doble de ${A} es ${doble}°, y cos ${doble}° = ${cosTxt}. Se reemplaza y se multiplica arriba y abajo por 2.`, ecuacion: [`${f}²${A} = `, dF(ok)] },
    };
  }
  // C: un cociente con 1 ± cos 2x y sen 2x que se simplifica. Errores: TRAM-VOLTEA, TRAM-EXPONENTE, TRAM-QUEDA-DOBLE.
  const SIM3 = [['(1 − cos 2x) ÷ (1 + cos 2x)', 'tan²x'], ['(1 + cos 2x) ÷ (1 − cos 2x)', 'cot²x'], ['(1 − cos 2x) ÷ sen 2x', 'tan x'], ['sen 2x ÷ (1 + cos 2x)', 'tan x'], ['(1 + cos 2x) ÷ sen 2x', 'cot x'], ['sen 2x ÷ (1 − cos 2x)', 'cot x']];
  function casoSimplifica3(rr) {
    const [e, ok] = rr.uno(SIM3), cuad = ok.includes('²'), esTan = ok.startsWith('tan');
    const volt = (esTan ? 'cot' : 'tan') + (cuad ? '²x' : ' x'), expo = (esTan ? 'tan' : 'cot') + (cuad ? ' x' : '²x'), ambos = (esTan ? 'cot' : 'tan') + (cuad ? ' x' : '²x');
    const base = '1 − cos 2x es 2 sen²x; 1 + cos 2x es 2 cos²x; sen 2x es 2 sen x cos x.';
    return {
      pregunta: [`¿A qué es igual ${e}, donde existe?`],
      datos: [D3.sen2, D3.cos2, D1.sen2, D2.coc],
      opciones: opcionesAM(ok, [
        { id: 'voltea', texto: volt, error: 'TRAM-VOLTEA', siFuera: `Cambiaste bien cada parte, pero volteaste el cociente. ${base}` },
        { id: 'expo', texto: expo, error: 'TRAM-EXPONENTE', siFuera: `El cociente va en la dirección correcta; revisa el exponente al simplificar. ${base}` },
        { id: 'ambos', texto: ambos, error: 'TRAM-VOLTEA', siFuera: `Reemplaza cada parte y simplifica con cuidado. ${base}` },
        { id: 'doble', texto: 'tan 2x', error: 'TRAM-QUEDA-DOBLE', siFuera: `El ángulo doble desaparece al reemplazar: queda una razón de x. ${base}` },
      ]),
      solucion: { texto: `${base} Al reemplazar y simplificar queda una razón de x.`, ecuacion: [`${e} = `, dF(ok)] },
    };
  }
  // D: k sen²x cos²x con cos 4x (nivel de examen). Errores: TRAM-SIGNO-DEGRADA, TRAM-SIN-DOS, TRAM-LINEAL.
  function casoCuarto3(rr) {
    const [u, v] = rr.uno(FR3.slice(0, 8)), c = R(rr.uno([1, -1]) * u, v), k = rr.uno([8, 16, 4]), ok = rM(R(k, 8), rR(R(1), c));
    return {
      pregunta: ['Si cos ', dH('4x'), ` = ${rT(c)}, ¿cuánto vale E = ${k} sen²`, X, ' cos²', X, '?'],
      datos: [D1.sen2, 'u es un ángulo cualquiera: sen²u = (1 − cos 2u) ÷ 2.'],
      opciones: opcionesAM(rT(ok), [
        { id: 'signo', texto: rT(rM(R(k, 8), rS(R(1), c))), error: 'TRAM-SIGNO-DEGRADA', siFuera: 'Llegaste bien a sen²2x. Pero el cuadrado de un seno se degrada con el signo menos: (1 − cos 4x) ÷ 2.' },
        { id: 'sen2', texto: rT(rD(rR(R(1), c), R(2))), error: 'TRAM-SIN-DOS', siFuera: `Ese valor es sen²2x. Pero ${k} sen²x cos²x es ${k / 4} veces sen²2x: falta ese factor.` },
        { id: 'doble', texto: rT(rM(R(k, 4), rR(R(1), c))), error: 'TRAM-SIN-DIVIDIR', siFuera: 'Degradaste con el signo correcto, pero falta dividir entre 2: sen²2x = (1 − cos 4x) ÷ 2.' },
        { id: 'dato', texto: rT(rM(R(k), rM(c, c))), error: 'TRAM-LINEAL', siFuera: 'Pusiste el dato en lugar de cada razón. cos 4x no es sen x ni cos x: hay que pasar por sen 2x.' },
      ]),
      solucion: { texto: `sen x cos x es la mitad de sen 2x: E = ${k / 4 === 1 ? '' : k / 4 + ' '}sen²2x. Después se degrada sen²2x con cos 4x.`, ecuacion: [`E = ${k / 4} · (1 − ${rP(c)}) ÷ 2 = `, dF(rT(ok))] },
    };
  }
  const degradacion = {
    id: 'degradacion',
    titulo: 'Bajar la potencia',
    pregunta: '¿Cómo se le quita el cuadrado a sen²x?',
    temas: ['Degradación de potencias'],
    pieza: 'trig-pos',
    aprendizaje: 'sen²x = (1 − cos 2x)/2 y cos²x = (1 + cos 2x)/2: un cuadrado se cambia por el coseno del doble, sin exponente.',
    actividad: 'Girar dos canastillas y comparar el cuadrado de una altura con un avance.',
    lee: {
      tarjetas: [
        { titulo: 'La misma rueda', texto: ['Otra vez las dos canastillas: P gira ', X, ' y D gira el doble, ', X2, '. Ahora se mira la altura de P, que es sen x, y el avance de D, que es cos 2x.'],
          pieza: 'trig-pos', dibujo: { datos: rueda3(25), estado: {} } },
        { titulo: 'Una potencia', texto: 'sen²x es una potencia: el seno multiplicado por sí mismo. En muchos problemas estorba, porque no se puede sumar con senos y cosenos sin exponente.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira P entre 0° y 90°. Bajo la rueda, la lectura da dos veces el cuadrado de la altura de P y el avance de D. Suma los dos números en cada giro.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Gira la canastilla P. Bajo la rueda, la lectura da dos veces el cuadrado de su altura y el avance de D.',
      mision: {
        // La misión usa lo que se lee en pantalla (2 sen²x y cos 2x); antes pedía sen²x = 0,25, que no se veía (lector, 10 dic).
        texto: 'Haz que los dos números de la lectura sean iguales.',
        logrado: val => Math.abs(2 * S(val.x) ** 2 - C(2 * val.x)) < 1e-9,
        bien: 'Listo: en 30°, los dos valen 0,50.',
      },
      voz: '¿Cuánto suman los dos números de abajo?',
      leyenda: [
        { s: X, t: 'el giro de la canastilla P' },
        { s: X2, t: 'el giro de D, el doble' },
        { s: dO('sen'), t: 'la altura de P' },
        { s: dI('cos'), t: 'el avance de D' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 90, paso: 5, inicio: 10, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda3(val.x), estado: {} }),
      lectura: val => ['2 ', dO('sen²'), X, ` ≈ ${fx(2 * S(val.x) ** 2)}`, SEP, dI('cos '), X2, ` ≈ ${fx(C(2 * val.x))}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La canastilla P da una vuelta entera, de 0° a 360°. ¿Cuántas veces llega a valer 1 el cuadrado de su altura, sen²x?',
      datos: ['En una vuelta, sen x vale 1 en 90° y −1 en 270°.'],
      voz: 'Piensa en qué hace el cuadrado con un negativo.',
      opciones: [
        { id: 'c', texto: 'Dos veces', correcta: true },
        { id: 'una', texto: 'Una vez, igual que sen x', error: 'TRAM-CUADRADO-SIGNO', siFuera: 'Es cierto que sen x llega a 1 una sola vez, en 90°. Pero en 270° vale −1, y su cuadrado también es 1.' },
        { id: 'cuatro', texto: 'Cuatro veces', error: 'TRAM-CUENTA-CEROS', siFuera: 'En una vuelta, sen²x toca sus extremos cuatro veces, pero dos de ellas son el valor 0, en 0° y 180°. El valor 1 sale en 90° y 270°.' },
      ],
      dibujo: { datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: 0 }, arcos: [giro(350, { r: 0.3, flecha: true })], puntos: [pt(0, 'P', { lado: 'ne' })], alt: 'La canastilla P en el punto de partida; una flecha indica que dará una vuelta entera' }), estado: {} },
      revelar: { datos: RUEDA({ segmentos: [altura(90), altura(270)], puntos: [pt(90, 'P: 90°', { lado: 'ne' }), pt(270, 'P: 270°', { lado: 'se' })], alt: 'La canastilla P arriba, en 90°, y abajo, en 270°: en las dos posiciones el cuadrado de su altura vale 1' }), estado: {} },
      coincide: 'Coincide: arriba y abajo, el cuadrado de la altura vale 1.',
      noCoincide: 'Revisemos: en 270° la altura es −1, y su cuadrado es 1.',
    },
    mira: {
      haz: ['Despeja el cuadrado', 'Prueba con 30°', 'Haz lo mismo con el coseno'],
      pieza: 'trig-pos',
      datos: MIRA3,
      voz: 'Del avance de D sale el cuadrado de la altura de P.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Arriba y abajo, sen²x vale 1, y D está en el mismo sitio, con avance −1. Media vuelta de P es una vuelta entera de D: sen²x se repite cada 180°.', ecuacion: ['sen²90° = 1² = 1', SEP, 'sen²270° = (−1)² = 1'] },
        { estado: { corte: 2 }, texto: 'En el juego, dos veces sen²x más cos 2x daba siempre 1: es la segunda forma del coseno del doble. Se despeja el cuadrado.', ecuacion: ['cos ', X2, ' = 1 − 2 sen²', X, SEP, 'sen²', X, ' = ', { frac: [['1 − cos ', X2], '2'] }] },
        { estado: { corte: 3 }, texto: 'Con x = 30°, D está en 60° y su avance es 1/2. El cuadrado de la altura de P sale sin elevar nada.', ecuacion: ['sen²30° = (1 − 1/2) ÷ 2 = 1/4'] },
        { estado: { corte: 3 }, texto: 'Con la tercera forma, cos 2x = 2 cos²x − 1, se despeja igual el cuadrado del coseno. Cambia un signo.', ecuacion: ['cos²', X, ' = ', { frac: [['1 + cos ', X2], '2'] }, SEP, 'cos²30° = (1 + 1/2) ÷ 2 = 3/4'] },
      ],
    },
    regla: {
      texto: 'Un cuadrado de seno o de coseno se cambia por el coseno del ángulo doble, ya sin exponente. Eso es degradar, o bajar la potencia. El seno lleva el signo menos y el coseno, el más. Los dos cuadrados se repiten cada 180°.',
      ecuacion: [dO('sen²'), X, ' = ', { frac: [['1 − ', dI('cos '), X2], '2'] }, SEP, dI('cos²'), X, ' = ', { frac: [['1 + ', dI('cos '), X2], '2'] }, SEP, 'sen²30° = (1 − 1/2) ÷ 2 = ', dF('1/4')],
      condicion: 'x es cualquier ángulo. La fórmula sirve con otro ángulo en lugar de x, siempre que al otro lado vaya su doble.',
      voz: 'El exponente se va y el ángulo se duplica.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ segmentos: [radio(30), altura(30), radio(60), avance(60)], puntos: [pt(30, 'P: 30°', { lado: 'e' }), pt(60, 'D: 60°')],
        rotulos: [{ x: 0.06, y: -0.22, texto: 'cos 2x', color: 'i', ancla: 'start' }, { x: 1.06, y: 0.1, texto: 'sen x', color: 'o', ancla: 'start' }],
        alt: 'P en 30°, con su altura sen x, y D en 60°, con su avance cos 2x' }), estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelve3(...ciclo(RES3, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Seno, menos; coseno, más. Y todo entre 2.',
      generar(sem) { return sinRepetir(ciclo([casoDegrada, casoNotable3, casoSimplifica3, casoCuarto3], sem), sem, degradacion); },
    },
  };
  const GLOS3 = [
    { termino: 'degradar', formas: ['degradar', 'degrada', 'degradación', 'bajar la potencia'],
      def: 'Cambiar el cuadrado de un seno o de un coseno por una expresión sin exponente, con el coseno del doble.',
      simple: 'Quitar el exponente a cambio de duplicar el ángulo.',
      ejemplos: ['sen²x pasa a (1 − cos 2x) ÷ 2.', 'cos²x pasa a (1 + cos 2x) ÷ 2.', '2 cos²15° pasa a 1 + cos 30°.'],
      ver: ['coseno del doble'] },
    { termino: 'potencia', formas: ['potencia', 'potencias'],
      def: 'Un valor multiplicado por sí mismo varias veces. En sen²x, el seno se multiplica por sí mismo.',
      simple: 'Un número multiplicado por sí mismo.',
      ejemplos: ['sen²x es (sen x) · (sen x).', 'Si cos x = 1/2, cos²x = 1/4.', 'sen²x no es sen 2x: en uno se eleva el valor; en el otro se duplica el ángulo.'],
      ver: ['degradar'] },
  ];

  // ======================= Idea 4: el signo de la mitad =======================
  // Cambia: el giro x de P, de 0° a 360°. · Permanece: que M gira la mitad. · Progresa: el avance de M, cuyo cuadrado
  // sigue al avance de P. · Se reserva: la segunda vuelta de P (la predicción, 400°) y la raíz con su signo (Mira).
  // Debe verse: que P no distingue una vuelta de más, y M sí.
  const D4 = {
    sen: 'sen²(x/2) = (1 − cos x) ÷ 2.',
    cos: 'cos²(x/2) = (1 + cos x) ÷ 2.',
    tan: 'tan(x/2) = (1 − cos x) ÷ sen x, si sen x ≠ 0.',
    not: 'sen 30° = 1/2 y cos 30° = √3/2; sen 45° = cos 45° = √2/2.',
  };
  function rueda4(g, o = {}) {
    const m = g / 2;
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: g }, arcos: g ? [giro(g, { r: 0.2 })] : [],
      segmentos: [radio(g), radio(m), avance(g), { de: [C(m), 0], a: [C(m), S(m)], grosor: 'contorno', discontinua: true }, { de: [0, -0.07], a: [C(m), -0.07], color: 'i' }],
      puntos: [pt(g, o.rotP || 'P', { lado: g % 360 < 25 ? 'e' : ladoDe(g) }), pt(m, o.rotM || 'M', { lado: g % 360 < 25 ? 'n' : ladoDe(m) })],
      alt: o.alt || `La canastilla P giró ${g}° y la canastilla M, la mitad, ${m}°; en turquesa, el avance de cada una` });
  }
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'El seno de la mitad', enunciado: 'Si cos x = 7/25 y x es agudo, ¿cuánto vale sen(x/2)?',
      datos: [D4.sen],
      solucion: [{ texto: 'Primero el cuadrado. Como x es agudo, x/2 también lo es, y su seno es positivo:', ecuacion: ['sen²(x/2) = (1 − 7/25) ÷ 2 = 9/25', SEP, 'sen(x/2) = 3/5'] }],
      respuesta: ['sen(', XM, ') = ', dF('3/5')] },
    { nivel: 1, titulo: 'El coseno de la mitad', enunciado: 'Si cos x = 1/8 y x es agudo, ¿cuánto vale cos(x/2)?',
      datos: [D4.cos],
      solucion: [{ texto: 'El coseno lleva el signo más. La mitad de un ángulo agudo es aguda: coseno positivo.', ecuacion: ['cos²(x/2) = (1 + 1/8) ÷ 2 = 9/16', SEP, 'cos(x/2) = 3/4'] }],
      respuesta: ['cos(', XM, ') = ', dF('3/4')] },
    { nivel: 1, titulo: 'La tangente de 15°', enunciado: '¿Cuánto vale tan 15°?',
      datos: [D4.tan, 'sen 30° = 1/2 y cos 30° = √3/2.'],
      solucion: [{ texto: '15° es la mitad de 30°. La tangente de la mitad no necesita raíz:', ecuacion: ['tan 15° = (1 − √3/2) ÷ (1/2)', SEP, 'tan 15° = 2 − √3'] }],
      respuesta: [dF('2 − √3')] },
    { nivel: 1, titulo: 'Dónde cae la mitad', enunciado: 'Si x = 260°, ¿en qué cuadrante cae x/2?',
      datos: ['Cuadrante I: de 0° a 90°. II: de 90° a 180°. III: de 180° a 270°. IV: de 270° a 360°.'],
      solucion: [{ texto: 'Se divide el ángulo, no su cuadrante:', ecuacion: ['260° ÷ 2 = 130°'] },
        { texto: '130° está entre 90° y 180°. Aunque x cae en el cuadrante III, su mitad cae en el II.' }],
      respuesta: [dF('Cuadrante II')] },
    { nivel: 1, titulo: 'Solo el cuadrado', enunciado: 'Si cos x = −0,6, ¿cuánto vale sen²(x/2)?',
      datos: [D4.sen],
      solucion: [{ texto: 'El dato entra con su signo: restar un negativo es sumar.', ecuacion: ['sen²(x/2) = (1 + 0,6) ÷ 2 = 0,8'] }],
      respuesta: ['sen²(', XM, ') = ', dF('0,8')] },
    { nivel: 2, titulo: 'Desde el tercer cuadrante', enunciado: 'Si cos x = −7/25 y 180° < x < 270°, ¿cuánto vale sen(x/2)?',
      figura: figCuad(3, 'Rueda de radio 1 con el cuadrante III sombreado: la canastilla P está en algún punto de ese cuadrante; la canastilla M no está dibujada'),
      datos: [D4.sen, D1.signos],
      solucion: [{ texto: 'El cuadrado:', ecuacion: ['sen²(x/2) = (1 + 7/25) ÷ 2 = 16/25'] },
        { texto: 'x está entre 180° y 270°: su mitad, entre 90° y 135°, en el cuadrante II. Ahí el seno es positivo, aunque sen x sea negativo.' }],
      respuesta: ['sen(', XM, ') = ', dF('4/5')] },
    { nivel: 2, titulo: 'Desde el cuarto cuadrante', enunciado: 'Si cos x = 7/25 y 270° < x < 360°, ¿cuánto vale cos(x/2)?',
      figura: figCuad(4, 'Rueda de radio 1 con el cuadrante IV sombreado: la canastilla P está en algún punto de ese cuadrante; la canastilla M no está dibujada'),
      datos: [D4.cos, D1.signos],
      solucion: [{ texto: 'El cuadrado:', ecuacion: ['cos²(x/2) = (1 + 7/25) ÷ 2 = 16/25'] },
        { texto: 'x está entre 270° y 360°: su mitad, entre 135° y 180°, en el cuadrante II. Ahí el coseno es negativo, aunque cos x sea positivo.' }],
      respuesta: ['cos(', XM, ') = ', dF('−4/5')] },
    { nivel: 2, titulo: 'La tangente, sin raíz', enunciado: 'Si sen x = 3/5 y x está en el cuadrante II, ¿cuánto vale tan(x/2)?',
      figura: figCuad(2, 'Rueda de radio 1 con el cuadrante II sombreado: la canastilla P está en algún punto de ese cuadrante; la canastilla M no está dibujada'),
      datos: [D4.tan, D1.pit, D1.signos],
      solucion: [{ texto: 'En el cuadrante II el coseno es negativo: cos x = −4/5.' },
        { texto: 'Se reemplaza; el signo sale solo, sin elegir nada:', ecuacion: ['tan(x/2) = (1 + 4/5) ÷ (3/5) = (9/5) ÷ (3/5) = 3'] }],
      respuesta: ['tan(', XM, ') = ', dF('3')] },
    { nivel: 2, titulo: 'La tangente de 22°30′', enunciado: '¿Cuánto vale tan 22°30′?',
      datos: [D4.tan, 'sen 45° = cos 45° = √2/2.', '2 ÷ √2 = √2.'],
      solucion: [{ texto: '22°30′ es la mitad de 45°:', ecuacion: ['tan 22°30′ = (1 − √2/2) ÷ (√2/2) = (2 − √2) ÷ √2'] },
        { texto: 'Se divide cada término entre √2:', ecuacion: ['tan 22°30′ = √2 − 1'] }],
      respuesta: [dF('√2 − 1')] },
    { nivel: 2, titulo: 'Una raíz que no es exacta', enunciado: 'Si sen x = −5/13 y 180° < x < 270°, ¿cuánto vale cos(x/2)?',
      figura: figCuad(3, 'Rueda de radio 1 con el cuadrante III sombreado: la canastilla P está en algún punto de ese cuadrante; la canastilla M no está dibujada'),
      datos: [D4.cos, D1.pit, D1.signos, '1/√26 = √26/26.'],
      solucion: [{ texto: 'En el cuadrante III, cos x = −12/13. El cuadrado del coseno de la mitad:', ecuacion: ['cos²(x/2) = (1 − 12/13) ÷ 2 = 1/26'] },
        { texto: 'La mitad de x cae entre 90° y 135°, en el cuadrante II: coseno negativo.' }],
      respuesta: ['cos(', XM, ') = ', dF('−√26/26')] },
    { nivel: 3, titulo: 'Una vuelta de más', enunciado: 'Si cos x = 7/25 y 360° < x < 450°, ¿cuánto vale sen(x/2)?',
      alternativas: ['3/5', '−3/5', '−4/5', '4/5'],
      figura: figCuad(1, 'Rueda de radio 1: una flecha en espiral da una vuelta entera y sigue hasta el cuadrante I, sombreado, donde queda la canastilla P; la canastilla M no está dibujada', { arcos: [{ de: 0, a: 405, r: 0.22, espiral: 9, flecha: true, color: 'h' }] }),
      datos: [D4.sen, D1.signos],
      solucion: [{ texto: 'El cuadrado no depende de las vueltas:', ecuacion: ['sen²(x/2) = (1 − 7/25) ÷ 2 = 9/25'] },
        { texto: 'El signo sí: x/2 está entre 180° y 225°, en el cuadrante III, donde el seno es negativo.' },
        { texto: '3/5 trata a x como un ángulo agudo y olvida la vuelta. 4/5 y −4/5 usan la fórmula del coseno, con el signo más.' }],
      respuesta: [neg('B'), ': ', dF('−3/5')] },
    { nivel: 3, titulo: 'Una raíz nunca es negativa', enunciado: '¿A qué es igual √((1 + cos 400°) ÷ 2)?',
      alternativas: ['cos 200°', 'sen 20°', 'cos 40°', 'cos 20°'],
      datos: [D4.cos, 'El símbolo √ da la raíz que no es negativa.', 'cos 200° = −cos 20°.'],
      solucion: [{ texto: 'Adentro está el cuadrado del coseno de la mitad de 400°:', ecuacion: ['(1 + cos 400°) ÷ 2 = cos²200°'] },
        { texto: 'La raíz da el tamaño de cos 200°, sin su signo negativo: cos 20°.' },
        { texto: 'cos 200° es negativo, y una raíz no lo es. cos 40° no divide el ángulo: 400° y 40° comparten el coseno, no la mitad. sen 20° cambia de razón.' }],
      respuesta: [neg('D'), ': ', dF('cos 20°')] },
    { nivel: 3, titulo: 'De la mitad al ángulo entero', enunciado: 'Si csc x − cot x = 2/3, ¿cuánto vale tan x?',
      alternativas: ['4/3', '3/2', '12/5', '−12/5'],
      datos: [D4.tan, 'csc x = 1 ÷ sen x y cot x = cos x ÷ sen x.', 'u es un ángulo cualquiera: tan 2u = 2 tan u ÷ (1 − tan²u).'],
      solucion: [{ texto: 'La resta, con denominador común, es la tangente de la mitad:', ecuacion: ['csc x − cot x = (1 − cos x) ÷ sen x = tan(x/2) = 2/3'] },
        { texto: 'x es el doble de x/2: se usa la tangente del doble.', ecuacion: ['tan x = (4/3) ÷ (1 − 4/9) = (4/3) ÷ (5/9) = 12/5'] },
        { texto: '4/3 duplica la tangente de la mitad. 3/2 la voltea. −12/5 resta al revés en el denominador.' }],
      respuesta: [neg('C'), ': tan ', X, ' = ', dF('12/5')] },
    { nivel: 3, titulo: 'Con la tangente de la mitad', enunciado: 'Si tan(x/2) = 1/2, ¿cuánto vale sen x?',
      alternativas: ['4/5', '3/5', '1', '4/3'],
      datos: ['u es un ángulo cualquiera: sen 2u = 2 tan u ÷ (1 + tan²u).'],
      solucion: [{ texto: 'x es el doble de x/2. Se usa el seno del doble escrito con la tangente:', ecuacion: ['sen x = 2 · (1/2) ÷ (1 + 1/4) = 1 ÷ (5/4) = 4/5'] },
        { texto: '3/5 es el coseno: pone 1 − tan² arriba. 1 duplica la tangente y no divide. 4/3 es tan x: usa 1 − tan² abajo.' }],
      respuesta: [neg('A'), ': sen ', X, ' = ', dF('4/5')] },
    { nivel: 3, titulo: 'Seno y coseno de la mitad', enunciado: 'Si cos x = −1/9 y 180° < x < 270°, ¿cuánto vale E = 3 cos(x/2) − 3√5 sen(x/2)?',
      alternativas: ['7', '3', '−3', '−2', '−7'],
      figura: figCuad(3, 'Rueda de radio 1 con el cuadrante III sombreado: la canastilla P está en algún punto de ese cuadrante; la canastilla M no está dibujada'),
      datos: [D4.sen, D4.cos, D1.signos],
      solucion: [{ texto: 'Los dos cuadrados:', ecuacion: ['cos²(x/2) = (1 − 1/9) ÷ 2 = 4/9', SEP, 'sen²(x/2) = (1 + 1/9) ÷ 2 = 5/9'] },
        { texto: 'x/2 cae en el cuadrante II: coseno negativo y seno positivo.', ecuacion: ['E = 3 · (−2/3) − 3√5 · (√5/3)', SEP, 'E = −2 − 5 = −7'] },
        { texto: '−3 toma el coseno positivo. 3 les pone a los dos el signo del cuadrante III. 7 cambia los dos signos. −2 olvida el segundo término.' }],
      respuesta: [neg('E'), ': E = ', dF('−7')] },
  ];
  const MIRA4 = RUEDA({
    segmentos: [radio(40, { desde: 1, hasta: 1 }), radio(200, { desde: 1, hasta: 1 }), radio(20, { discontinua: true, desde: 1, hasta: 1 }),
      radio(120, { desde: 2 }), radio(60, { desde: 2 }), avance(120, { desde: 2 }), { de: [0, -0.07], a: [C(60), -0.07], color: 'i', desde: 2 }, { de: [C(60), 0], a: [C(60), S(60)], grosor: 'contorno', discontinua: true, desde: 2 }],
    puntos: [pt(40, 'P: 400°', { desde: 1, hasta: 1 }), pt(200, 'M: 200°', { desde: 1, hasta: 1 }), pt(20, 'M antes', { abierto: true, lado: 'e', desde: 1, hasta: 1 }),
      pt(120, 'P: 120°', { desde: 2 }), pt(60, 'M: 60°', { desde: 2 })],
    rotulos: [{ x: -0.25, y: 0.14, texto: '−1/2', color: 'i', desde: 2 }, { x: 0.25, y: -0.26, texto: '1/2', color: 'i', desde: 2 }],
    alt: 'P en 400°, en el mismo sitio que en 40°, y M en 200°, en el punto opuesto al que tenía antes, 20°; después P en 120°, con avance −1/2, y M en 60°, con avance 1/2',
  });
  const MUNDO4 = {
    hecho: 'Distancias en el mapa con medio ángulo',
    parrafos: [
      'Para saber cuántos kilómetros hay entre dos puntos del mapa, muchos programas usan la fórmula del semiverseno. El semiverseno de un ángulo x es el cuadrado del seno de su mitad, y los navegantes ya lo traían en sus tablas en el siglo XIX.',
      ['Por la regla de esta idea, ese cuadrado es lo mismo que una resta dividida entre 2:',
        { linea: [dO('sen²'), '(', XM, ') = (1 − ', dI('cos '), X, ') ÷ 2'] },
        'Para dos lugares cercanos, x es muy pequeño y su coseno es casi 1: al restar se pierden casi todas las cifras. Calcular con el seno de la mitad evita esa resta y conserva la precisión.'],
    ],
    pregunta: {
      texto: 'El coseno de un ángulo x vale 0,98. ¿Cuánto vale su semiverseno, el cuadrado del seno de x/2?',
      opciones: [
        { id: 'c', texto: '0,01', correcta: true },
        { id: 'sindiv', texto: '0,02', error: 'TRAM-SIN-DIVIDIR', siFuera: 'Restaste bien: 1 − 0,98 = 0,02. Pero falta dividir entre 2.' },
        { id: 'signo', texto: '0,99', error: 'TRAM-SIGNO-DEGRADA', siFuera: 'Dividiste bien entre 2, pero con el signo más: ese es el cuadrado del coseno de la mitad. El seno lleva la resta.' },
        { id: 'mitad', texto: '0,49', error: 'TRAM-LINEAL', siFuera: 'Tomaste la mitad del coseno. La mitad va después de restar el coseno de 1.' },
      ],
      porque: 'Con la regla, se resta el coseno de 1 y queda 0,02; su mitad es 0,01. Es un número pequeño, como corresponde a un ángulo pequeño.',
    },
    fuente: 'R. W. Sinnott, «Virtues of the Haversine», Sky and Telescope 68 (2), 1984, p. 159.',
  };
  // Cosenos cuya mitad sale exacta: [num, den, raíz del seno de la mitad, raíz del coseno de la mitad] (null: no es exacta).
  const MIT = [[7, 25, [3, 5], [4, 5]], [-7, 25, [4, 5], [3, 5]], [119, 169, [5, 13], [12, 13]], [-119, 169, [12, 13], [5, 13]], [1, 8, null, [3, 4]], [-1, 8, [3, 4], null],
    [7, 9, [1, 3], null], [-7, 9, null, [1, 3]], [1, 9, [2, 3], null], [-1, 9, null, [2, 3]], [17, 25, [2, 5], null], [-17, 25, null, [2, 5]], [23, 25, [1, 5], null], [-23, 25, null, [1, 5]]];
  // El intervalo de x: cuadrante q (1 a 4), con una vuelta de más si extra. Devuelve [lo, hi, texto, cuadrante de x/2].
  function intervalo(q, extra) {
    const lo = 90 * (q - 1) + (extra ? 360 : 0), hi = lo + 90, cm = Math.floor(((lo + hi) / 4) / 90) + 1;
    return [lo, hi, `${lo}° < x < ${hi}°`, cm];   // siempre el intervalo: el cuadrante solo no decide el signo de x/2 (lector, 10 dic)
  }
  function datosMitad(i, q, extra, pideSen) {
    const [n, d, rs, rc] = MIT[i], c = R(n, d), [lo, hi, txt, cm] = intervalo(q, extra), f = pideSen ? 'sen' : 'cos';
    const raiz = R(...(pideSen ? rs : rc)), sg = SG[cm][pideSen ? 0 : 1], cuad = rM(raiz, raiz), ok = R(sg * raiz[0], raiz[1]);
    return { c, lo, hi, txt, cm, f, raiz, sg, cuad, ok, otra: pideSen ? rc : rs };
  }
  const RES4 = [[0, 4, false, false], [1, 3, false, true], [2, 1, false, true], [3, 2, false, false], [4, 4, false, false], [5, 3, false, true], [0, 1, true, true], [1, 2, false, false]];
  function resuelve4(i, q, extra, pideSen) {
    const k = datosMitad(i, q, extra, pideSen);
    return {
      enunciado: ['Si cos ', X, ` = ${rT(k.c)} y ${k.txt}, ¿cuánto vale ${k.f}(`, XM, ')?'],
      datos: [pideSen ? D4.sen : D4.cos, D1.signos],
      pasos: [
        { tipo: 'pide', texto: [`Piden el ${nomF(k.f)} de la mitad del ángulo, con su signo.`] },
        { tipo: 'datos', texto: [`Se conoce cos x = ${rT(k.c)} y que x está entre ${k.lo}° y ${k.hi}°.`] },
        { tipo: 'regla', texto: [`El cuadrado del ${nomF(k.f)} de la mitad sale del coseno del ángulo entero:`], ecuacion: [`${k.f}²(`, XM, `) = (1 ${pideSen ? '−' : '+'} cos `, X, ') ÷ 2'] },
        { tipo: 'cuentas', texto: ['Se reemplaza el dato, con su signo:'], ecuacion: [`${k.f}²(x/2) = (1 ${pideSen ? '−' : '+'} ${rP(k.c)}) ÷ 2`, SEP, `${k.f}²(x/2) = ${rT(k.cuad)}`] },
        { tipo: 'cuentas', texto: [`Las raíces son ${rT(k.raiz)} y −${rT(k.raiz)}. La mitad de x está entre ${k.lo / 2}° y ${k.hi / 2}°, en el cuadrante ${ROM[k.cm]}: ahí el ${nomF(k.f)} es ${signoTxt(k.sg)}.`] },
        { tipo: 'sentido', texto: ['El signo lo decide el cuadrante de x/2, no el de x: por eso primero se divide el intervalo entre 2.'] },
      ],
      respuesta: [`${k.f}(`, XM, ') = ', dF(rT(k.ok))],
    };
  }
  // A: sen(x/2) o cos(x/2) con cos x y el cuadrante (a veces con una vuelta de más). Errores: TRAM-CUADRANTE-ENTERO
  // (signo), TRAM-CRUZA, TRAM-SIN-RAIZ, TRAM-LINEAL.
  function casoMitad(rr) {
    const i = rr.ent(0, MIT.length - 1), [n, , rs, rc] = MIT[i], pideSen = rs && rc ? rr.uno([true, false]) : !!rs;
    const q = n > 0 ? rr.uno([1, 4]) : rr.uno([2, 3]), extra = rr() < 0.3, k = datosMitad(i, q, extra, pideSen);
    return {
      pregunta: ['Si cos ', X, ` = ${rT(k.c)} y ${k.txt}, ¿cuánto vale ${k.f}(`, XM, ')?'],
      datos: [pideSen ? D4.sen : D4.cos, D1.signos],
      opciones: opcionesAM(rT(k.ok), [
        { id: 'signo', texto: rT(rN(k.ok)), error: 'TRAM-CUADRANTE-ENTERO', siFuera: `El tamaño, ${rT(k.raiz)}, está bien. Pero el signo lo pone x/2, que cae en el cuadrante ${ROM[k.cm]}: ahí el ${nomF(k.f)} es ${signoTxt(k.sg)}.` },
        { id: 'sinraiz', texto: rT(R(k.sg * k.cuad[0], k.cuad[1])), error: 'TRAM-SIN-RAIZ', siFuera: `${rT(k.cuad)} es el cuadrado. Falta sacar la raíz: ${rT(k.raiz)}, con el signo del cuadrante de x/2.` },
        { id: 'mitad', texto: rT(rD(k.c, R(2))), error: 'TRAM-LINEAL', siFuera: 'Tomaste la mitad del coseno. La mitad del ángulo no da la mitad del valor: va la fórmula con 1 y la raíz.' },
        k.otra ? { id: 'cruza', texto: rT(R(k.sg * k.otra[0], k.otra[1])), error: 'TRAM-CRUZA', siFuera: `Ese tamaño es el del ${pideSen ? 'coseno' : 'seno'} de la mitad. El ${nomF(k.f)} lleva 1 ${pideSen ? '−' : '+'} cos x.` } : null,
        { id: 'sindiv', texto: rT(pideSen ? rR(R(1), k.c) : rS(R(1), k.c)), error: 'TRAM-SIN-DIVIDIR', siFuera: 'Sumaste o restaste bien el coseno a 1. Falta dividir entre 2 y sacar la raíz, con su signo.' },
      ]),
      solucion: { texto: `Primero el cuadrado, después la raíz. La mitad de x está entre ${k.lo / 2}° y ${k.hi / 2}°, en el cuadrante ${ROM[k.cm]}: ${nomF(k.f)} ${signoTxt(k.sg)}.`, ecuacion: [`${k.f}²(x/2) = (1 ${pideSen ? '−' : '+'} ${rP(k.c)}) ÷ 2`, SEP, `${k.f}²(x/2) = ${rT(k.cuad)}`, SEP, `${k.f}(`, XM, ') = ', dF(rT(k.ok))] },
    };
  }
  // B: tan(x/2) con una razón y el cuadrante. Errores: TR12 (signo del coseno), TRAM-LINEAL (la mitad de tan x), TRAM-CRUZA.
  function casoTanMitad(rr) {
    const [a, b, c] = rr.uno(TRIPLES.slice(0, 4)), q = rr.ent(1, 4), [ss, sc] = SG[q], [p, r] = rr.uno([[a, b], [b, a]]), daSen = rr.uno([true, false]);
    const sen = R(ss * p, c), cos = R(sc * r, c), ok = rD(rR(R(1), cos), sen), dato = daSen ? sen : cos, fd = daSen ? 'sen' : 'cos';
    return {
      pregunta: [`Si ${fd} `, X, ` = ${rT(dato)} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale tan(`, XM, ')?'],
      datos: [D4.tan, D1.pit, D1.signos],
      opciones: opcionesAM(rT(ok), [
        { id: 'signocos', texto: rT(rD(rS(R(1), cos), sen)), error: 'TR12', siFuera: `Esa cuenta suma el coseno a 1, o le cambia el signo. Arriba va 1 − cos x, con cos x = ${rT(cos)} en el cuadrante ${ROM[q]}.` },
        { id: 'mitad', texto: rT(rD(rD(sen, cos), R(2))), error: 'TRAM-LINEAL', siFuera: 'Tomaste la mitad de tan x. La tangente de la mitad no es la mitad de la tangente: va (1 − cos x) ÷ sen x.' },
        { id: 'signo', texto: rT(rN(ok)), error: 'TR12', siFuera: `El tamaño está bien. Pero en el cuadrante ${ROM[q]}, sen x = ${rT(sen)}: el signo del cociente es ${signoTxt(ok[0])}.` },
        { id: 'cruza', texto: rT(rD(rR(R(1), sen), cos)), error: 'TRAM-CRUZA', siFuera: 'Cruzaste los papeles: arriba va 1 menos el coseno y abajo, el seno.' },
      ]),
      solucion: { texto: `En el cuadrante ${ROM[q]}, sen x = ${rT(sen)} y cos x = ${rT(cos)}. Arriba va 1 − cos x y abajo, sen x.`, ecuacion: [`1 − ${rP(cos)} = ${rT(rR(R(1), cos))}`, SEP, 'tan(', XM, `) = ${rT(rR(R(1), cos))} ÷ ${rP(sen)} = `, dF(rT(ok))] },
    };
  }
  // C: la tangente de la mitad de un ángulo notable. Errores: TRAM-SIGNO-DEGRADA (1 + cos), TRAM-LINEAL, TR12.
  const NOT4 = [['15°', 30, '2 − √3', '2 + √3', '√3/6', '√3 − 2'], ['75°', 150, '2 + √3', '2 − √3', '−√3/6', '−2 − √3'], ['22°30′', 45, '√2 − 1', '√2 + 1', '1/2', '1 − √2'], ['67°30′', 135, '√2 + 1', '√2 − 1', '−1/2', '−√2 − 1'],
    ['105°', 210, '−2 − √3', '√3 − 2', '√3/6', '2 + √3'], ['165°', 330, '√3 − 2', '−2 − √3', '−√3/6', '2 − √3']];
  function casoNotable4(rr) {
    const [A, doble, ok, conj, mitad, opuesto] = rr.uno(NOT4);
    return {
      pregunta: [`¿Cuánto vale tan ${A}?`],
      datos: [D4.tan, D4.not, D1.signos],
      opciones: opcionesAM(ok, [
        { id: 'conj', texto: conj, error: 'TRAM-SIGNO-DEGRADA', siFuera: `La forma es la correcta, pero arriba va 1 − cos ${doble}°, con el signo que tiene ese coseno en su cuadrante.` },
        { id: 'mitad', texto: mitad, error: 'TRAM-LINEAL', siFuera: `Tomaste la mitad de tan ${doble}°. La tangente de la mitad no es la mitad de la tangente.` },
        { id: 'signo', texto: opuesto, error: 'TR12', siFuera: `El tamaño está bien. Pero ${A} cae en el cuadrante ${doble < 180 ? 'I' : 'II'}, donde la tangente es ${signoTxt(tanE(doble / 2)).replace(/o$/, 'a')}.` },
      ]),
      solucion: { texto: `${A} es la mitad de ${doble}°. Se reemplazan su seno y su coseno, con sus signos, y se simplifica.`, ecuacion: [`tan ${A} = (1 − cos ${doble}°) ÷ sen ${doble}° = `, dF(ok)] },
    };
  }
  const anguloMitad = {
    id: 'angulo-mitad',
    titulo: 'El signo de la mitad',
    pregunta: '¿Quién decide el signo del seno de la mitad?',
    temas: ['Ángulo mitad'],
    pieza: 'trig-pos',
    aprendizaje: 'sen²(x/2) = (1 − cos x)/2 y cos²(x/2) = (1 + cos x)/2; el signo lo pone el cuadrante de x/2.',
    actividad: 'Girar dos canastillas: una gira siempre la mitad que la otra.',
    lee: {
      tarjetas: [
        { titulo: 'La canastilla lenta', texto: ['Ahora la segunda canastilla es M, que gira siempre la mitad que P. Si P gira ', X, ', M gira ', XM, ', que se lee «equis medios».'],
          pieza: 'trig-pos', dibujo: { datos: rueda4(100), estado: {} } },
        { titulo: 'El ángulo mitad', texto: 'A x/2 se le llama ángulo mitad. Su coseno es el avance de M: cuánto queda a la derecha o a la izquierda del centro.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira P casi una vuelta entera. Abajo ves el avance de P y dos veces el cuadrado del avance de M. Resta los dos números en cada giro.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Gira la canastilla P. La canastilla M gira siempre la mitad. En turquesa ves el avance de cada una.',
      mision: {
        texto: 'Deja a la canastilla M con un avance de 0,5.',
        logrado: val => Math.abs(C(val.x / 2) - 0.5) < 1e-9,
        bien: 'Listo: M está en 60°, con avance 0,5, y P va en 120°.',
      },
      voz: '¿En cuánto se diferencian los dos números de abajo?',
      leyenda: [
        { s: X, t: 'el giro de la canastilla P' },
        { s: XM, t: 'el giro de M, la mitad' },
        { s: dI('cos'), t: 'el avance de cada canastilla' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 340, paso: 20, inicio: 40, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda4(val.x), estado: {} }),
      lectura: val => ['2 ', dI('cos²'), '(', XM, `) ≈ ${fx(2 * C(val.x / 2) ** 2)}`, SEP, dI('cos '), X, ` ≈ ${fx(C(val.x))}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'P está en 40° y M, en 20°. P da una vuelta más: su giro es ahora 400° y queda en el mismo sitio. ¿Dónde queda M?',
      datos: ['Una vuelta completa mide 360°.'],
      voz: 'M gira la mitad de todo lo que gira P.',
      opciones: [
        { id: 'c', texto: 'En el punto opuesto de la rueda', correcta: true },
        { id: 'vuelta', texto: 'En el mismo sitio de antes', error: 'TRAM-VUELTA', siFuera: 'P sí vuelve a su sitio, porque giró una vuelta entera. Pero M gira la mitad: de esa vuelta le toca solo media.' },
        { id: 'cuarto', texto: 'Un cuarto de vuelta más adelante', error: 'TRAM-MITAD-DE-MITAD', siFuera: 'Es cierto que M avanza menos que P. Pero la mitad de una vuelta entera es media vuelta, no un cuarto.' },
      ],
      dibujo: { datos: rueda4(40, { rotP: 'P: 40°', rotM: 'M: 20°', alt: 'La canastilla P en 40° y la canastilla M en 20°, antes de que P dé una vuelta más' }), estado: {} },
      revelar: { datos: RUEDA({ segmentos: [radio(40), radio(200), radio(20, { discontinua: true })], puntos: [pt(40, 'P: 400°'), pt(200, 'M: 200°'), pt(20, 'M antes', { abierto: true, lado: 'e' })],
        alt: 'P en 400°, en el mismo sitio que en 40°; M en 200°, en el punto opuesto al de antes' }), estado: {} },
      coincide: 'Coincide: M pasó de 20° a 200°, justo al otro lado de la rueda.',
      noCoincide: 'Revisemos: la mitad de 400° es 200°; M quedó al otro lado.',
    },
    mira: {
      haz: ['Lee la resta con x/2', 'Prueba con 120°', 'Elige el signo', 'Saca la tangente sin raíz'],
      pieza: 'trig-pos',
      datos: MIRA4,
      voz: 'El cuadrado sale del ángulo entero; el signo, de la mitad.',
      pasos: [
        { estado: { corte: 1 }, texto: 'P no distingue 40° de 400°: mismo seno y mismo coseno. M sí: pasó al punto opuesto, y su seno y su coseno cambiaron de signo.', ecuacion: ['400° ÷ 2 = 200°'] },
        { estado: { corte: 2 }, texto: 'En el juego, la resta de los dos números daba siempre 1. Es la degradación, leída con x/2: el doble de x/2 es x.', ecuacion: ['cos²(', XM, ') = ', { frac: [['1 + cos ', X], '2'] }, SEP, 'sen²(', XM, ') = ', { frac: [['1 − cos ', X], '2'] }] },
        { estado: { corte: 2 }, texto: 'Con x = 120°, el avance de P es −1/2. El cuadrado del avance de M:', ecuacion: ['cos²60° = (1 + (−1/2)) ÷ 2 = 1/4'] },
        { estado: { corte: 2 }, texto: 'Las raíces son 1/2 y −1/2. Elige el cuadrante de x/2: 60° está en el I, coseno positivo. Con x = 480°, la mitad sería 240° y valdría −1/2.', ecuacion: ['cos 60° = ', dF('1/2')] },
        { estado: { corte: 2 }, texto: 'La tangente de la mitad se escribe sin raíz, y el signo sale solo. Con x = 120°:', ecuacion: ['tan(', XM, ') = ', { frac: [['1 − cos ', X], ['sen ', X]] }, SEP, '(1 + 1/2) ÷ (√3/2) = √3'] },
      ],
    },
    regla: {
      texto: 'Los cuadrados del seno y del coseno de la mitad salen del coseno del ángulo entero. Al sacar la raíz hay dos signos: elige el cuadrante donde cae x/2, no el de x. La tangente de la mitad se escribe sin raíz.',
      ecuacion: ['sen(', XM, ') = ±', { raiz: [{ frac: [['1 − ', dI('cos '), X], '2'] }] }, SEP, 'cos(', XM, ') = ±', { raiz: [{ frac: [['1 + ', dI('cos '), X], '2'] }] }, SEP, 'tan(', XM, ') = ', { frac: [['1 − ', dI('cos '), X], [dO('sen '), X]] }, SEP, 'cos²60° = (1 + (−1/2)) ÷ 2 = 1/4', SEP, 'cos 60° = ', dF('1/2')],
      condicion: 'x es cualquier ángulo, con todas sus vueltas, en el seno y el coseno de la mitad; en la tangente de la mitad, además, sen x ≠ 0.',
      voz: 'Primero divide el ángulo; después mira su cuadrante.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ segmentos: [radio(120), radio(60), avance(120), { de: [0, -0.07], a: [C(60), -0.07], color: 'i' }, { de: [C(60), 0], a: [C(60), S(60)], grosor: 'contorno', discontinua: true }],
        puntos: [pt(120, 'P: 120°'), pt(60, 'M: 60°')], rotulos: [{ x: -0.06, y: -0.26, texto: 'cos x', color: 'i', ancla: 'end' }, { x: 0.06, y: -0.26, texto: 'cos(x/2)', color: 'i', ancla: 'start' }],
        alt: 'P en 120°, con su avance cos x hacia la izquierda, y M en 60°, con su avance cos(x/2) hacia la derecha' }), estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelve4(...ciclo(RES4, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Divide el intervalo entre 2 antes de elegir el signo.',
      generar(sem) { return sinRepetir(ciclo([casoMitad, casoTanMitad, casoNotable4], sem), sem, anguloMitad); },
    },
  };
  const GLOS4 = [
    { termino: 'ángulo mitad', formas: ['ángulo mitad', 'ángulos mitad', 'mitad del ángulo'],
      def: 'El ángulo x/2: el que, girado dos veces seguidas, da el ángulo x.',
      simple: 'Girar solo la mitad del camino.',
      ejemplos: ['El ángulo mitad de 130° es 65°.', 'Si P gira 400°, M gira 200°.', 'El ángulo mitad de 260° cae en el cuadrante II.'],
      ver: ['ángulo doble'] },
    { termino: 'tangente de la mitad', formas: ['tangente de la mitad', 'tangente del ángulo mitad'],
      def: 'La tangente del ángulo x/2. Sin raíz: 1 menos el coseno de x, dividido entre el seno de x.',
      simple: 'Una tangente que sale sin raíz ni doble signo.',
      ejemplos: ['tan 15° = (1 − cos 30°) ÷ sen 30° = 2 − √3.', 'Es igual a csc x − cot x.', 'Con sen x = 3/5 y cos x = 4/5, vale 1/3.'],
      ver: ['ángulo mitad'] },
  ];

  // ======================= Idea 5: el triple y su cubo =======================
  // Cambia: el giro x de P, de 5° a 30°. · Permanece: que R gira el triple. · Progresa: la altura de R, que se aleja de
  // tres veces la de P. · Se reserva: los giros en que R ya pasó lo más alto (la predicción, 60° y 180°) y la suma
  // 3x = 2x + x (Mira). · Debe verse: que R no sube el triple que P.
  const D5 = {
    sen3: 'sen 3x = 3 sen x − 4 sen³x.',
    cos3: 'cos 3x = 4 cos³x − 3 cos x.',
    prodS: 'sen 3x = 4 sen x · sen(60° − x) · sen(60° + x).',
    prodC: 'cos 3x = 4 cos x · cos(60° − x) · cos(60° + x).',
    not: 'sen 30° = cos 60° = 1/2 y sen 60° = cos 30° = √3/2.',
  };
  function rueda5(g) {
    return dosCanastillas(g, 3, 'R', { deP: 'alt', deOtra: 'alt', ladoOtra: 3 * g > 75 ? 'n' : 'ne', puntos: [PA()],
      alt: `La canastilla P giró ${g}° y la canastilla R, el triple, ${3 * g}°; en naranja, la altura de cada una sobre el centro` });
  }
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'El seno del triple', enunciado: 'Si sen x = 1/2, ¿cuánto vale sen 3x?',
      datos: [D5.sen3],
      solucion: [{ texto: 'Tres veces el seno, menos cuatro veces su cubo:', ecuacion: ['sen 3x = 3 · 1/2 − 4 · 1/8 = 3/2 − 1/2 = 1'] }],
      respuesta: ['sen ', X3, ' = ', dF('1')] },
    { nivel: 1, titulo: 'El coseno del triple', enunciado: 'Si cos x = 1/2, ¿cuánto vale cos 3x?',
      datos: [D5.cos3],
      solucion: [{ texto: 'En el coseno, el cubo va primero:', ecuacion: ['cos 3x = 4 · 1/8 − 3 · 1/2 = 1/2 − 3/2 = −1'] }],
      respuesta: ['cos ', X3, ' = ', dF('−1')] },
    { nivel: 1, titulo: 'Una resta que se junta', enunciado: '¿Cuánto vale 3 sen 10° − 4 sen³10°?',
      datos: [D5.sen3, 'sen 30° = 1/2, sen 45° = √2/2 y sen 60° = √3/2.'],
      solucion: [{ texto: 'Es el seno del triple de 10°, leído de derecha a izquierda:', ecuacion: ['3 sen 10° − 4 sen³10° = sen 30° = 1/2'] }],
      respuesta: [dF('1/2')] },
    { nivel: 1, titulo: 'Con una fracción', enunciado: 'Si sen x = 1/3, ¿cuánto vale sen 3x?',
      datos: [D5.sen3],
      solucion: [{ texto: 'El cubo de 1/3 es 1/27:', ecuacion: ['sen 3x = 3 · 1/3 − 4 · 1/27 = 1 − 4/27 = 23/27'] }],
      respuesta: ['sen ', X3, ' = ', dF('23/27')] },
    { nivel: 1, titulo: 'El cubo no es el triple', enunciado: '¿Cuánto vale sen³30°?',
      datos: ['sen 30° = 1/2.', 'sen³x es (sen x)³: el seno, al cubo.'],
      solucion: [{ texto: 'Se eleva al cubo el valor del seno; el ángulo no cambia:', ecuacion: ['sen³30° = (1/2)³ = 1/8'] },
        { texto: 'En cambio, sen(3 · 30°) es sen 90°, que vale 1: otro número.' }],
      respuesta: [dF('1/8')] },
    { nivel: 2, titulo: 'Con un coseno negativo', enunciado: 'Si cos x = −1/3, ¿cuánto vale cos 3x?',
      datos: [D5.cos3],
      solucion: [{ texto: 'El cubo de un negativo es negativo:', ecuacion: ['(−1/3)³ = −1/27'] },
        { texto: 'Se reemplaza, cuidando los signos:', ecuacion: ['cos 3x = 4 · (−1/27) − 3 · (−1/3) = −4/27 + 1 = 23/27'] }],
      respuesta: ['cos ', X3, ' = ', dF('23/27')] },
    { nivel: 2, titulo: 'Con quintos', enunciado: 'Si sen x = 3/5, ¿cuánto vale sen 3x?',
      datos: [D5.sen3],
      solucion: [{ texto: 'El cubo:', ecuacion: ['(3/5)³ = 27/125'] },
        { texto: 'Se reemplaza y se lleva todo a denominador 125:', ecuacion: ['sen 3x = 9/5 − 108/125 = 225/125 − 108/125 = 117/125'] }],
      respuesta: ['sen ', X3, ' = ', dF('117/125')] },
    { nivel: 2, titulo: 'Un triple que pasa de 90°', enunciado: '¿Cuánto vale 4 cos³40° − 3 cos 40°?',
      datos: [D5.cos3, 'u es un ángulo cualquiera: cos(180° − u) = −cos u.', 'cos 30° = √3/2, cos 45° = √2/2 y cos 60° = 1/2.'],
      solucion: [{ texto: 'Es el coseno del triple de 40°:', ecuacion: ['4 cos³40° − 3 cos 40° = cos 120°'] },
        { texto: '120° es 180° − 60°, en el cuadrante II, donde el coseno es negativo:', ecuacion: ['cos 120° = −cos 60° = −1/2'] }],
      respuesta: [dF('−1/2')] },
    { nivel: 2, titulo: 'Del seno al coseno del triple', enunciado: 'Si sen x = 12/13 y x está en el cuadrante II, ¿cuánto vale cos 3x?',
      figura: figCuad(2, 'Rueda de radio 1 con el cuadrante II sombreado: la canastilla P está en algún punto de ese cuadrante'),
      datos: [D5.cos3, D1.pit, D1.signos],
      solucion: [{ texto: 'En el cuadrante II el coseno es negativo: cos x = −5/13. Su cubo es −125/2197.' },
        { texto: 'Se reemplaza:', ecuacion: ['cos 3x = −500/2197 + 15/13 = −500/2197 + 2535/2197 = 2035/2197'] }],
      respuesta: ['cos ', X3, ' = ', dF('2035/2197')] },
    { nivel: 2, titulo: 'Un cociente con el triple', enunciado: 'Si sen x = 1/4, ¿cuánto vale sen 3x ÷ sen x?',
      datos: [D5.sen3],
      solucion: [{ texto: 'Al dividir la fórmula entre sen x, cada término pierde un factor:', ecuacion: ['sen 3x ÷ sen x = 3 − 4 sen²x'] },
        { texto: 'Se reemplaza:', ecuacion: ['3 − 4 · 1/16 = 3 − 1/4 = 11/4'] }],
      respuesta: [dF('11/4')] },
    { nivel: 3, titulo: 'Lo que queda del cubo', enunciado: 'Simplifica E = (3 sen x − sen 3x) ÷ sen³x.',
      alternativas: ['3', '1', '4 sen x', '−4', '4'],
      datos: [D5.sen3],
      solucion: [{ texto: 'Se reemplaza sen 3x en el numerador:', ecuacion: ['3 sen x − (3 sen x − 4 sen³x) = 4 sen³x'] },
        { texto: 'Se divide entre sen³x, donde no vale 0:', ecuacion: ['E = 4'] },
        { texto: '−4 no cambia el signo al quitar el paréntesis. 4 sen x divide entre sen²x. 3 y 1 se quedan con otro coeficiente de la fórmula.' }],
      respuesta: [neg('E'), ': E = ', dF('4')] },
    { nivel: 3, titulo: 'Triple y doble juntos', enunciado: 'Si cos 2x = 1/3, ¿cuánto vale cos 3x ÷ cos x?',
      alternativas: ['3', '1/3', '−1/3', '−5/3'],
      datos: [D5.cos3, D3.cos2],
      solucion: [{ texto: 'Al dividir la fórmula entre cos x:', ecuacion: ['cos 3x ÷ cos x = 4 cos²x − 3'] },
        { texto: 'Se degrada el cuadrado: 4 cos²x = 2(1 + cos 2x).', ecuacion: ['2(1 + 1/3) − 3 = 8/3 − 3 = −1/3'] },
        { texto: '3 cree que el coseno del triple es el triple del coseno. 1/3 pierde el signo. −5/3 pone cos 2x en el lugar de cos²x.' }],
      respuesta: [neg('C'), ': ', dF('−1/3')] },
    { nivel: 3, titulo: 'Un producto de tres senos', enunciado: '¿Cuánto vale E = 8 sen 20° sen 40° sen 80°?',
      alternativas: ['√3/2', '1', '2√3', '√3'],
      datos: [D5.prodS, 'sen 60° = √3/2.'],
      solucion: [{ texto: 'Con x = 20°, los otros dos ángulos son 60° − x y 60° + x:', ecuacion: ['4 sen 20° sen 40° sen 80° = sen 60°'] },
        { texto: 'E tiene un 8, el doble de ese 4:', ecuacion: ['E = 2 sen 60° = 2 · √3/2 = √3'] },
        { texto: '√3/2 olvida que el 8 es dos veces 4. 2√3 multiplica por 4 en vez de por 2. 1 toma sen 60° como 1/2.' }],
      respuesta: [neg('D'), ': E = ', dF('√3')] },
    { nivel: 3, titulo: 'El seno de 18°', enunciado: '¿Cuánto vale sen 18°?',
      alternativas: ['(√5 + 1)/4', '(√5 − 1)/4', '(√5 − 1)/2', '1/4'],
      // Los Datos traen el hecho (seno y coseno de ángulos que suman 90°) y la fórmula general, no el paso ni las
      // soluciones (auditoría, 10 dic).
      datos: ['Si dos ángulos suman 90°, el seno de uno es igual al coseno del otro.', D1.sen2, D5.cos3, D1.pit, 'Si p·a² + q·a + r = 0, con p ≠ 0, entonces a = (−q ± √(q² − 4pr)) ÷ (2p).', '√20 = 2√5.'],
      solucion: [{ texto: 'Con x = 18°, 2x = 36° y 3x = 54° suman 90°: sen 2x = cos 3x. Se escribe con las dos fórmulas y se divide entre cos x:', ecuacion: ['2 sen x cos x = 4 cos³x − 3 cos x', SEP, '2 sen x = 4 cos²x − 3'] },
        { texto: 'Con cos²x = 1 − sen²x queda una ecuación de segundo grado en sen x:', ecuacion: ['4 sen²x + 2 sen x − 1 = 0', SEP, 'sen x = (−2 ± √20) ÷ 8 = (−1 ± √5)/4'] },
        { texto: 'El seno de 18° es positivo: vale (√5 − 1)/4. (√5 + 1)/4 cambia un signo; (√5 − 1)/2 olvida un 2 del denominador; 1/4 no resuelve la ecuación.' }],
      respuesta: [neg('B'), ': ', dF('(√5 − 1)/4')] },
    { nivel: 3, titulo: 'La temperatura de un vivero', enunciado: 'En un vivero, la temperatura en °C es T = 20 + 8 cos x cos(60° − x) cos(60° + x), donde x cambia con la hora. ¿Cuál es la temperatura mínima?',
      alternativas: ['18 °C', '12 °C', '19 °C', '22 °C'],
      datos: [D5.prodC, 'El coseno de cualquier ángulo vale −1 como mínimo.', 'T: la temperatura del vivero.'],
      solucion: [{ texto: 'El producto de los tres cosenos es la cuarta parte de cos 3x:', ecuacion: ['T = 20 + 8 · (cos 3x ÷ 4)', SEP, 'T = 20 + 2 cos 3x'] },
        { texto: 'El menor valor de cos 3x es −1:', ecuacion: ['T = 20 − 2 = 18 °C'] },
        { texto: '12 °C supone que el producto de los tres cosenos llega a −1. 22 °C es la máxima. 19 °C divide entre 8 en vez de entre 4.' }],
      respuesta: [neg('A'), ': ', dF('18 °C')] },
  ];
  const MIRA5 = RUEDA({
    segmentos: [radio(60), radio(180), altura(60, { desde: 1, hasta: 1 }), radio(120, { desde: 2 })],
    arcos: [giro(60, { r: 0.3, desde: 2 }), { de: 60, a: 120, r: 0.42, espiral: 0, flecha: false, color: 'h', desde: 2 }, { de: 120, a: 180, r: 0.54, espiral: 0, flecha: false, color: 'h', desde: 2 }],
    puntos: [pt(60, 'P: 60°'), pt(180, 'R: 180°', { lado: 'no' }), pt(120, 'D: 120°', { desde: 2 })],
    alt: 'P en 60° y R en 180°, sobre el eje, a la izquierda, con altura 0; después se marca también D en 120°: el giro de R es el de D más el de P',
  });
  const MUNDO5 = {
    hecho: 'Ningún compás parte un ángulo en tres',
    parrafos: [
      'Con regla y compás es fácil partir cualquier ángulo en dos partes iguales. Partirlo en tres fue un problema abierto durante más de dos mil años, hasta que en 1837 el francés Pierre Wantzel demostró que, en general, es imposible.',
      ['La razón está en la regla de esta idea: para sacar 20° de un ángulo de 60° hay que construir el número c, el coseno de 20°, que cumple:',
        { linea: ['4c³ − 3c = cos 60°'] },
        'Es una ecuación de tercer grado. La regla y el compás solo construyen sumas, restas, productos, cocientes y raíces cuadradas, y con esas operaciones su solución no se alcanza.'],
    ],
    pregunta: {
      // La pregunta no es la igualdad del párrafo (con 20° la respuesta, cos 60°, ya estaba escrita; auditoría, 10 dic):
      // partir 150° en tres pide el coseno de 50° (40° ya es el ejemplo 8).
      texto: 'Para partir un ángulo de 150° en tres hay que construir el coseno de 50°. ¿Cuánto vale 4 cos³50° − 3 cos 50°?',
      opciones: [
        { id: 'c', texto: '−√3/2', correcta: true },
        { id: 'signo', texto: '√3/2', error: 'TR12', siFuera: 'Ese es el coseno de 30°. El triple de 50° es 150°, que cae en el cuadrante II, donde el coseno es negativo.' },
        { id: 'cruza', texto: '1/2', error: 'TRAM-CRUZA', siFuera: 'Ese es el seno de 150°. La expresión 4 cos³50° − 3 cos 50° tiene la forma del coseno del triple, no del seno.' },
      ],
      porque: 'Por la regla, cuatro veces el cubo del coseno menos tres veces el coseno da el coseno del triple. El triple de 50° es 150°, y su coseno es −√3/2.',
    },
    fuente: 'P. L. Wantzel, Journal de Mathématiques Pures et Appliquées 2 (1837), pp. 366-372: la trisección con regla y compás.',
  };
  const tripleDe = (s, esSen) => { const s3 = rM(s, rM(s, s)); return esSen ? rR(rM(R(3), s), rM(R(4), s3)) : rR(rM(R(4), s3), rM(R(3), s)); };
  const RES5 = [[1, 3, true], [2, 3, false], [1, 4, true], [3, 4, false], [2, 5, true], [1, 5, false], [-1, 2, true], [-2, 3, false]];
  function resuelve5(p, q, esSen) {
    const s = R(p, q), s3 = rM(s, rM(s, s)), f = esSen ? 'sen' : 'cos', ok = tripleDe(s, esSen), t3 = rM(R(3), s), t4 = rM(R(4), s3);
    return {
      enunciado: [`Si ${f} `, X, ` = ${rT(s)}, ¿cuánto vale ${f} `, X3, '?'],
      datos: [esSen ? D5.sen3 : D5.cos3],
      pasos: [
        { tipo: 'pide', texto: [`Piden el ${nomF(f)} del ángulo triple, sin conocer x.`] },
        { tipo: 'datos', texto: [`Se conoce el ${nomF(f)} de x: ${rT(s)}.`] },
        { tipo: 'regla', texto: [esSen ? 'En el seno del triple, primero va el término simple:' : 'En el coseno del triple, primero va el cubo:'], ecuacion: esSen ? ['sen ', X3, ' = 3 sen ', X, ' − 4 sen³', X] : ['cos ', X3, ' = 4 cos³', X, ' − 3 cos ', X] },
        { tipo: 'cuentas', texto: ['Primero el cubo del dato, con su signo:'], ecuacion: [`${rP(s)}³ = ${rT(s3)}`] },
        { tipo: 'cuentas', texto: ['Se reemplaza:'], ecuacion: [esSen ? `sen 3x = ${rT(t3)} − ${rP(t4)} = ${rT(ok)}` : `cos 3x = ${rT(t4)} − ${rP(t3)} = ${rT(ok)}`] },
        { tipo: 'sentido', texto: [`El resultado está entre −1 y 1, como todo ${nomF(f)}. El triple del dato sería ${rT(t3)}, otro número.`] },
      ],
      respuesta: [`${f} `, X3, ' = ', dF(rT(ok))],
    };
  }
  // A: sen 3x o cos 3x con la misma razón de x. Errores: TRAM-LINEAL, TRAM-POTENCIA, TRAM-CRUZA-FORMULA, TRAM-SIN-CUATRO.
  const FR5 = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 2], [1, 6]];
  function casoTriple(rr) {
    const [u, v] = rr.uno(FR5), s = R(rr.uno([1, 1, -1]) * u, v), esSen = rr.uno([true, false]), f = esSen ? 'sen' : 'cos', s3 = rM(s, rM(s, s)), ok = tripleDe(s, esSen);
    return {
      pregunta: [`Si ${f} `, X, ` = ${rT(s)}, ¿cuánto vale ${f} `, X3, '?'],
      datos: [esSen ? D5.sen3 : D5.cos3],
      opciones: opcionesAM(rT(ok), [
        { id: 'lineal', texto: rT(rM(R(3), s)), error: 'TRAM-LINEAL', siFuera: `Triplicaste el dato. El ${nomF(f)} del triple no es el triple del ${nomF(f)}: falta el término con el cubo.` },
        { id: 'potencia', texto: rT(s3), error: 'TRAM-POTENCIA', siFuera: `Elevaste el dato al cubo. Eso es ${f}³x, el cubo de un valor; en ${f} 3x, el 3 triplica el ángulo.` },
        { id: 'cruza', texto: rT(rN(ok)), error: 'TRAM-CRUZA-FORMULA', siFuera: `Las cuentas están bien, pero con el orden de la otra fórmula. En el ${nomF(f)}, ${esSen ? 'el término simple va primero: 3 sen x − 4 sen³x' : 'el cubo va primero: 4 cos³x − 3 cos x'}.` },
        { id: 'sincuatro', texto: rT(esSen ? rR(rM(R(3), s), s3) : rR(s3, rM(R(3), s))), error: 'TRAM-SIN-CUATRO', siFuera: `El cubo, ${rT(s3)}, está bien. Falta el 4 que lo multiplica en la fórmula.` },
      ]),
      solucion: { texto: `El cubo del dato es ${rT(s3)}; ${esSen ? 'tres veces el seno menos cuatro veces el cubo' : 'cuatro veces el cubo menos tres veces el coseno'}.`,
        ecuacion: [`${f} `, X3, esSen ? ` = ${rT(rM(R(3), s))} − ${rP(rM(R(4), s3))} = ` : ` = ${rT(rM(R(4), s3))} − ${rP(rM(R(3), s))} = `, dF(rT(ok))] },
    };
  }
  // B: la fórmula con 10°, 20°, 40°, 50°, 70° u 80°, que se junta en un valor notable. Errores: TRAM-CRUZA, TR12.
  function casoNotable5(rr) {
    const A = rr.uno([10, 20, 40, 50, 70, 80]), esSen = rr.uno([true, false]), ok = esSen ? senT(3 * A) : cosT(3 * A), otra = esSen ? cosT(3 * A) : senT(3 * A);
    const txt = esSen ? `3 sen ${A}° − 4 sen³${A}°` : `4 cos³${A}° − 3 cos ${A}°`, cuad = ROM[Math.floor(3 * A / 90) + 1], f = esSen ? 'sen' : 'cos';
    return {
      pregunta: [`¿Cuánto vale ${txt}?`],
      datos: [esSen ? D5.sen3 : D5.cos3, D5.not, D1.signos],
      opciones: opcionesAM(ok, [
        { id: 'signo', texto: opT(ok), error: 'TR12', siFuera: `El tamaño está bien. Pero ${3 * A}° cae en el cuadrante ${cuad}, donde el ${nomF(f)} es ${signoTxt(esSen ? S(3 * A) : C(3 * A))}.` },
        { id: 'cruza', texto: otra, error: 'TRAM-CRUZA', siFuera: `Ese es el ${esSen ? 'coseno' : 'seno'} de ${3 * A}°. La expresión, tal como está escrita, es el ${nomF(f)} del triple.` },
        { id: 'cruza2', texto: opT(otra), error: 'TRAM-CRUZA', siFuera: `La expresión es el ${nomF(f)} de ${3 * A}°: revisa qué razón es y el signo del cuadrante ${cuad}.` },
      ]),
      solucion: { texto: `Con x = ${A}°, el triple es ${3 * A}°, del cuadrante ${cuad}: la expresión es su ${nomF(f)}.`, ecuacion: [`${f} ${3 * A}° = `, dF(ok)] },
    };
  }
  // C: sen 3x ÷ sen x o cos 3x ÷ cos x con cos 2x (nivel de examen). Errores: TRAM-LINEAL (da 3), TRAM-SIN-DEGRADAR,
  // TRAM-CRUZA-FORMULA, TRAM-SIN-UNO.
  function casoCociente5(rr) {
    const [u, v] = rr.uno(FR3), c = R(rr.uno([1, -1]) * u, v), esSen = rr.uno([true, false]), f = esSen ? 'sen' : 'cos';
    const ok = esSen ? rS(R(1), rM(R(2), c)) : rR(rM(R(2), c), R(1));
    return {
      pregunta: ['Si cos ', X2, ` = ${rT(c)}, ¿cuánto vale ${f} `, X3, ` ÷ ${f} `, X, '?'],
      datos: [esSen ? D5.sen3 : D5.cos3, esSen ? D3.sen2 : D3.cos2],
      opciones: opcionesAM(rT(ok), [
        { id: 'lineal', texto: '3', error: 'TRAM-LINEAL', siFuera: `El cociente daría 3 si el ${nomF(f)} del triple fuera el triple del ${nomF(f)}. Al dividir la fórmula queda ${esSen ? '3 − 4 sen²x' : '4 cos²x − 3'}.` },
        { id: 'sindeg', texto: rT(esSen ? rR(R(3), rM(R(4), c)) : rR(rM(R(4), c), R(3))), error: 'TRAM-SIN-DEGRADAR', siFuera: `Dividiste bien la fórmula. Pero pusiste cos 2x en el lugar de ${f}²x: antes hay que degradar el cuadrado.` },
        { id: 'cruza', texto: rT(esSen ? rR(rM(R(2), c), R(1)) : rS(R(1), rM(R(2), c))), error: 'TRAM-CRUZA-FORMULA', siFuera: `Ese es el cociente de los ${esSen ? 'cosenos' : 'senos'}. Con ${f} queda ${esSen ? '3 − 4 sen²x = 1 + 2 cos 2x' : '4 cos²x − 3 = 2 cos 2x − 1'}.` },
        { id: 'sinuno', texto: rT(rM(R(2), c)), error: 'TRAM-SIN-UNO', siFuera: `El término 2 cos 2x está bien. Falta ${esSen ? 'sumar' : 'restar'} el 1 que queda al juntar los números.` },
      ]),
      solucion: { texto: esSen ? 'Al dividir queda 3 − 4 sen²x. Se degrada: 4 sen²x = 2(1 − cos 2x), y queda 1 + 2 cos 2x.' : 'Al dividir queda 4 cos²x − 3. Se degrada: 4 cos²x = 2(1 + cos 2x), y queda 2 cos 2x − 1.',
        ecuacion: [esSen ? `1 + 2 · ${rP(c)} = ` : `2 · ${rP(c)} − 1 = `, dF(rT(ok))] },
    };
  }
  const anguloTriple = {
    id: 'angulo-triple',
    titulo: 'El triple y su cubo',
    pregunta: '¿El seno del triple es el triple del seno?',
    temas: ['Ángulo triple'],
    pieza: 'trig-pos',
    aprendizaje: 'sen 3x = 3 sen x − 4 sen³x y cos 3x = 4 cos³x − 3 cos x: el triple del ángulo trae un cubo.',
    actividad: 'Girar dos canastillas: una gira siempre el triple que la otra.',
    lee: {
      tarjetas: [
        { titulo: 'La canastilla rápida', texto: ['La segunda canastilla es ahora R, que gira siempre el triple que P. Si P gira ', X, ', R gira ', X3, '.'],
          pieza: 'trig-pos', dibujo: { datos: rueda5(20), estado: {} } },
        { titulo: 'Triple y cubo', texto: 'sen 3x es el seno del ángulo triple. No lo confundas con sen³x, que se lee «seno al cubo de x»: el seno multiplicado tres veces por sí mismo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira P entre 5° y 30°. Abajo ves la altura de R y tres veces la altura de P. Compara los dos números.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Gira la canastilla P. La canastilla R gira siempre el triple. En naranja ves la altura de cada una.',
      mision: {
        texto: 'Sube la canastilla R hasta lo más alto de la rueda.',
        logrado: val => Math.abs(S(3 * val.x) - 1) < 1e-9,
        bien: 'Listo: R llegó arriba. Tres veces la altura de P sería más que el radio.',
      },
      voz: '¿La altura de R es tres veces la de P?',
      leyenda: [
        { s: X, t: 'el giro de la canastilla P' },
        { s: X3, t: 'el giro de R, el triple' },
        { s: dO('altura'), t: 'el seno de cada giro' },
        { s: 'A', t: 'de donde parten las dos' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 5, max: 30, paso: 5, inicio: 10, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda5(val.x), estado: {} }),
      lectura: val => ['sen ', X3, ` ≈ ${fx(S(3 * val.x))}`, SEP, '3 sen ', X, ` ≈ ${fx(3 * S(val.x))}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'P gira hasta x = 60° y R llega a 180°, el triple. ¿Cuánto vale sen 3x, la altura de R?',
      datos: ['Con x = 60°, la altura de P es √3/2 ≈ 0,87.'],
      voz: 'Ubica primero dónde queda R.',
      opciones: [
        { id: 'c', texto: '0: R queda a la altura del centro', correcta: true },
        { id: 'triple', texto: 'Cerca de 2,6: el triple de 0,87', error: 'TRAM-LINEAL', siFuera: 'Ninguna canastilla sube más que el radio, que mide 1. El seno del triple no es el triple del seno.' },
        { id: 'cubo', texto: 'Cerca de 0,65: el cubo de 0,87', error: 'TRAM-POTENCIA', siFuera: 'El cubo de 0,87 es sen³x: el valor multiplicado tres veces, con el ángulo quieto en 60°. Aquí el que se triplica es el ángulo.' },
        { id: 'igual', texto: '0,87: la misma altura que P', error: 'TRAM-IGUAL', siFuera: 'Eso pasó con el doble: 120° queda a la altura de 60°. Con el triple, R llega a 180° y queda sobre el eje.' },
      ],
      dibujo: { datos: RUEDA({ arcos: [giro(60, { r: 0.16 })], segmentos: [radio(60), altura(60)], puntos: [pt(60, 'P: 60°')],
        rotulos: [{ x: C(60) + 0.045, y: 0.05, texto: '0,87', color: 'o', ancla: 'start' }],
        alt: 'La canastilla P en 60°, con su altura de 0,87; la canastilla R, que gira 180°, no está dibujada' }), estado: {} },
      revelar: { datos: RUEDA({ segmentos: [radio(60), radio(180), altura(60)], puntos: [pt(60, 'P: 60°'), pt(180, 'R: 180°', { lado: 'no' })], alt: 'P en 60° y R en 180°: R queda sobre el eje, a la izquierda, a la altura del centro' }), estado: {} },
      coincide: 'Coincide: R dio media vuelta y quedó a la altura del centro.',
      noCoincide: 'Revisemos: el triple de 60° es 180°, y ahí la altura es 0.',
    },
    mira: {
      haz: ['Parte 3x en 2x + x', 'Deja todo con sen x', 'Prueba con 60°', 'Haz lo mismo con el coseno'],
      pieza: 'trig-pos',
      datos: MIRA5,
      voz: 'El giro triple es el doble más otro giro x.',
      pasos: [
        { estado: { corte: 1 }, texto: 'R dio media vuelta y quedó sobre el eje: su altura es 0. No es el triple de 0,87 ni su cubo.', ecuacion: ['sen 180° = 0'] },
        { estado: { corte: 2 }, texto: 'El giro triple es el doble más uno: 3x = 2x + x. Se usa la fórmula del seno de una suma.', ecuacion: ['sen ', X3, ' = sen 2x cos x + cos 2x sen x'] },
        { estado: { corte: 2 }, texto: 'Se reemplazan el seno y el coseno del doble por sus fórmulas en sen x y cos x, y después cos²x por la pitagórica. Todo queda con sen x.', ecuacion: ['sen ', X3, ' = 3 sen ', X, ' − 4 sen³', X] },
        { estado: { corte: 2 }, texto: 'Con x = 60°, el seno es √3/2 y su cubo, 3√3/8. Los dos términos se anulan.', ecuacion: ['3 · (√3/2) − 4 · (3√3/8) = 0'] },
        { estado: { corte: 2 }, texto: 'Con el coseno de una suma sale la otra fórmula. Con x = 60° da el avance de R.', ecuacion: ['cos ', X3, ' = 4 cos³', X, ' − 3 cos ', X, SEP, '4 · (1/8) − 3 · (1/2) = −1'] },
      ],
    },
    regla: {
      texto: 'El seno del triple es tres veces el seno menos cuatro veces su cubo. El coseno del triple es cuatro veces el cubo del coseno menos tres veces el coseno. El cubo se aplica al valor; el 3 de sen 3x, al ángulo.',
      ecuacion: ['sen ', X3, ' = 3 ', dO('sen '), X, ' − 4 ', dO('sen³'), X, SEP, 'cos ', X3, ' = 4 ', dI('cos³'), X, ' − 3 ', dI('cos '), X, SEP, 'sen 180° = 3 · (√3/2) − 4 · (3√3/8) = ', dF('0')],
      condicion: 'x es cualquier ángulo: ningún giro queda fuera.',
      voz: 'En el seno, el 3 va primero; en el coseno, el cubo.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ arcos: [giro(60, { r: 0.16 })], segmentos: [radio(60), radio(180), altura(60)], puntos: [pt(60, 'P: 60°'), pt(180, 'R: 180°', { lado: 'no' })],
        rotulos: [{ x: C(60) + 0.08, y: 0.6, texto: 'sen x', color: 'o', ancla: 'start' }],
        alt: 'P en 60°, con su altura sen x, y R en 180°, sobre el eje: sen 3x vale 0' }), estado: {} },
    },
    mundo: MUNDO5,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelve5(...ciclo(RES5, sem)) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Calcula primero el cubo, con su signo.',
      generar(sem) { return sinRepetir(ciclo([casoTriple, casoNotable5, casoCociente5], sem), sem, anguloTriple); },
    },
  };
  const GLOS5 = [
    { termino: 'ángulo triple', formas: ['ángulo triple', 'triple del ángulo'],
      def: 'El ángulo 3x: el que resulta de girar tres veces seguidas el mismo ángulo x.',
      simple: 'Girar tres veces lo mismo.',
      ejemplos: ['El ángulo triple de 20° es 60°.', 'Si P gira 30°, R gira 90°.', 'sen 3x no es 3 sen x.'],
      ver: ['ángulo doble'] },
    { termino: 'cubo', formas: ['cubo', 'cubos', 'al cubo'],
      def: 'Un valor multiplicado tres veces por sí mismo, como sen³x, que es sen x · sen x · sen x.',
      simple: 'Un número por sí mismo, tres veces.',
      ejemplos: ['El cubo de 1/2 es 1/8.', 'sen³30° = 1/8.', 'El cubo de un negativo es negativo: (−1/3)³ = −1/27.'],
      ver: ['potencia', 'ángulo triple'] },
  ];


  // ---------- Glosario (de 2 a 4 términos por idea, con simple y tres ejemplos) ----------
  const LETRAS = {
    x: 'el ángulo: el giro de la canastilla P o de la lámpara', P: 'la canastilla que gira x', D: 'la canastilla que gira el doble, 2x',
    M: 'la canastilla que gira la mitad, x/2', R: 'la canastilla que gira el triple, 3x', O: 'el centro de la rueda o la lámpara',
    A: 'el punto (1; 0): de donde parten las canastillas y el pie de la pared', T: 'la mancha del haz girado x en la pared', U: 'la mancha del haz girado 2x en la pared',
    n: 'un número entero', E: 'la expresión que se calcula o se simplifica', a: 'un número cualquiera', b: 'otro número cualquiera', u: 'un ángulo cualquiera en una fórmula', c: 'el número cos 20°',
  };
  const GLOSARIO = GLOS2.concat(GLOS3, GLOS4, GLOS5, [
    { termino: 'ángulo doble', formas: ['ángulo doble', 'ángulos dobles', 'doble del ángulo'],
      def: 'El ángulo 2x: el que resulta de girar dos veces seguidas el mismo ángulo x.',
      simple: 'Girar dos veces lo mismo.',
      ejemplos: ['El ángulo doble de 25° es 50°.', 'Si P gira 40°, D gira 80°.', 'sen 2x es el seno del ángulo doble, no 2 sen x.'],
      ver: ['seno del doble'] },
    { termino: 'seno del doble', formas: ['seno del doble', 'seno del ángulo doble'],
      def: 'El seno del ángulo 2x. Es igual a dos veces el seno de x por el coseno de x.',
      simple: 'La altura de la canastilla que gira dos veces.',
      ejemplos: ['sen 2x = 2 sen x cos x.', 'sen 30° = 2 sen 15° cos 15°.', 'Con sen x = 3/5 y cos x = 4/5, sen 2x = 24/25.'],
      ver: ['ángulo doble', 'coseno del doble'] },
    { termino: 'coseno del doble', formas: ['coseno del doble', 'coseno del ángulo doble'],
      def: 'El coseno del ángulo 2x. Tiene tres formas: cos²x − sen²x, 1 − 2 sen²x y 2 cos²x − 1.',
      simple: 'El avance de la canastilla que gira dos veces.',
      ejemplos: ['cos 2x = cos²x − sen²x.', 'Con sen x = 1/3, cos 2x = 1 − 2/9 = 7/9.', 'cos 30° = 2 cos²15° − 1.'],
      ver: ['seno del doble'] },
  ]);

  // ---------- Laboratorio ----------
  // Mesa «doble-y-mitad»: P, D y M en la misma rueda, hasta dos vueltas.
  function mesaTres(g) {
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: g },
      segmentos: [radio(g), radio(2 * g), radio(g / 2), altura(g), altura(2 * g), altura(g / 2)],
      puntos: [pt(g, 'P', { lado: ladoDe(g) === 'ne' ? 'e' : ladoDe(g) }), pt(2 * g, 'D', { lado: S(2 * g) >= 0 ? 'n' : 's' }), pt(g / 2, 'M', { lado: C(g / 2) >= 0 ? 'e' : 'o' })],
      alt: `La rueda con tres canastillas: P giró ${g}°, D giró el doble, ${2 * g}°, y M giró la mitad, ${g / 2}°; en naranja, la altura de cada una` });
  }
  const tanG = g => (Math.abs(C(g)) < 1e-9 ? null : S(g) / C(g));
  const LADOS = {
    a: ['sen 2x = 2 sen x', g => S(2 * g), g => 2 * S(g)],
    b: ['sen 2x = 2 sen x cos x', g => S(2 * g), g => 2 * S(g) * C(g)],
    c: ['tan 2x = 2 tan x ÷ (1 − tan²x)', g => tanG(2 * g), g => { const t = tanG(g); return t === null || Math.abs(1 - t * t) < 1e-9 ? null : 2 * t / (1 - t * t); }],
    d: ['sen 3x = 3 sen x − 4 sen³x', g => S(3 * g), g => 3 * S(g) - 4 * S(g) ** 3],
  };
  const ladosDe = v => { const [, l, r] = LADOS[v.ig]; return [l(v.x), r(v.x)]; };
  const igu = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? '=' : '≈');
  const LAB = [
    {
      id: 'doble-y-mitad', titulo: 'El doble y la mitad', pieza: 'trig-pos',
      consigna: 'Gira la canastilla P hasta dos vueltas. D gira el doble y M, la mitad. Compara las tres alturas.',
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 720, paso: 10, inicio: 100, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: mesaTres(val.x), estado: {} }),
      lectura: val => ['sen ', X, ` ${igu(S(val.x))} ${fx(S(val.x))}`, SEP, 'sen ', X2, ` ${igu(S(2 * val.x))} ${fx(S(2 * val.x))}`, SEP, 'sen ', XM, ` ${igu(S(val.x / 2))} ${fx(S(val.x / 2))}`],
      invitaciones: [
        { texto: 'Busca un giro, distinto de 0°, donde sen 2x sea igual a 2 sen x.', logrado: v => v.x !== 0 && Math.abs(S(2 * v.x) - 2 * S(v.x)) < 1e-9, bien: 'Solo pasa cuando las dos alturas valen 0: duplicar el ángulo casi nunca duplica el seno.' },
        { texto: 'Deja a P y a D a la misma altura, sin que sea 0.', logrado: v => Math.abs(S(v.x)) > 1e-9 && Math.abs(S(2 * v.x) - S(v.x)) < 1e-9, bien: 'Ahí cos x = 1/2, y 2 sen x cos x vuelve a ser sen x.' },
        { texto: 'Busca el primer giro en que M queda debajo del centro.', logrado: v => S(v.x / 2) < -1e-9 && !(S((v.x - 10) / 2) < -1e-9), bien: 'Recién en la segunda vuelta: x/2 pasa de 180° cuando x pasa de 360°.' },
        { texto: 'Deja a P donde está en 40°, pero con M abajo.', logrado: v => v.x % 360 === 40 && S(v.x / 2) < -1e-9, bien: 'P no distingue 40° de 400°; M sí: la mitad pide el giro completo.' },
      ],
    },
    {
      id: 'dos-lados', titulo: 'Dos lados, muchos giros', pieza: 'trig-pos',
      consigna: 'Elige una igualdad y gira la canastilla P. Compara los dos lados: ¿hay algún giro donde den distinto?',
      controles: [
        { id: 'ig', etiqueta: 'Igualdad', opciones: Object.entries(LADOS).map(([valor, [texto]]) => ({ valor, texto })), inicio: 'a' },
        { id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 0, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: val.x }, arcos: val.x ? [giro(val.x, { r: 0.16 })] : [], segmentos: [radio(val.x), altura(val.x), avance(val.x)], puntos: [pt(val.x, 'P')],
        alt: `La canastilla P giró ${val.x}°: en naranja su altura y en turquesa su avance` }), estado: {} }),
      lectura: val => { const [a, b] = ladosDe(val); return [`izquierda ${a === null ? 'no existe' : `${igu(a)} ${fx(a)}`}`, SEP, `derecha ${b === null ? 'no existe' : `${igu(b)} ${fx(b)}`}`]; },
      invitaciones: [
        { texto: 'Encuentra un giro donde sen 2x = 2 sen x falle.', logrado: v => { const [a, b] = ladosDe(v); return v.ig === 'a' && Math.abs(a - b) > 1e-9; }, bien: 'Un giro donde los lados dan distinto basta: no es una identidad.' },
        { texto: 'Con la segunda igualdad, prueba un giro de abajo de la rueda.', logrado: v => v.ig === 'b' && v.x > 180, bien: 'No falla en ningún giro: es el seno del doble, y vale para todo ángulo.' },
        { texto: 'Con la tangente, busca un giro donde la derecha no exista y la izquierda sí.', logrado: v => { const [a, b] = ladosDe(v); return v.ig === 'c' && a !== null && b === null; }, bien: 'Ahí tan x no existe y la fórmula no sirve, pero tan 2x vale 0.' },
        { texto: 'Con la tangente, busca un giro donde no exista ningún lado.', logrado: v => { const [a, b] = ladosDe(v); return v.ig === 'c' && a === null && b === null; }, bien: 'Ahí tan²x = 1: el denominador es 0 y el haz doble queda vertical.' },
      ],
    },
  ];

  return {
    unidad: 'trigonometria.arcos-multiples',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/nucleo/kit/piezas/trig-ct.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/contenido/escenas/trigonometria/arcos-multiples.js'],
    glosario: GLOSARIO,
    laboratorio: LAB,
    historia: {
      texto: 'En el siglo XV, al-Kashi calculaba en Samarcanda con una precisión enorme para la astronomía. Para obtener el seno de un grado partió del seno de tres grados y de la relación del ángulo triple: una ecuación de tercer grado que resolvió por aproximaciones sucesivas. Una identidad le sirvió para producir un número nuevo, no solo para reescribir.',
      pregunta: 'Si conoces sen 3°, ¿cómo encontrarías sen 1°?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Ghiyath al-Din Jamshid al-Kashi», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Kashi/' },
    },
    laboratorioIdeas: { 'doble-y-mitad': ['angulo-doble', 'angulo-mitad'], 'dos-lados': ['angulo-doble', 'tangente-doble', 'angulo-triple'] },
    ideas: [anguloDoble, tangenteDoble, degradacion, anguloMitad, anguloTriple],
  };
});
