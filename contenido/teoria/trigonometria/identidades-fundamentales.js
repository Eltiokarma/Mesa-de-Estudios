/*
 * Teoría de «Identidades trigonométricas fundamentales» (trigonometria.identidades-fundamentales), para 5.º de secundaria
 * y preuniversitario. Fuente del contenido: la propuesta docs/etapa14/propuesta-trigonometria.md (Etapa 14, 3 dic; Gerson
 * delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja), cercana y rigurosa: una identidad
 * vale en todo su dominio; tres ángulos probados no la demuestran.
 *
 * Cinco ideas: `pitagoricas` (sen²x + cos²x = 1 para todo x; de un cuadrado salen dos valores y el cuadrante elige),
 * `reciprocas-division` (tan, cot, sec y csc con seno y coseno; cada par recíproco da 1 donde existe), `otras-pitagoricas`
 * (1 + tan²x = sec²x y 1 + cot²x = csc²x, dividiendo todos los términos), `simplificar-demostrar` (se demuestra
 * transformando; probar valores no basta; un contraejemplo refuta; el dominio no crece) y `auxiliares` (el término doble
 * de (sen x ± cos x)², las cuartas y los problemas condicionales).
 * Objeto de cada primera pantalla (piezas sin cambios; dibujos de prueba): la rueda de la fortuna con su canastilla P
 * (trig-pos, rueda), la lámpara de dos haces entre dos paredes a 1 m (trig-ct, pared), la misma lámpara con la pared de la
 * derecha, la rueda de la fortuna con dos fichas, y un vitral cuadrado de cuatro piezas (alg-baldosas).
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama, «colores por dirección»):
 *   - carmín (h): x, el ángulo, su arco y los ángulos excluidos;
 *   - naranja (o): lo vertical: sen x (la altura), tan x (la mancha T), csc x (el haz hasta Q) y sen²x;
 *   - turquesa (i): lo horizontal: cos x (el avance), cot x (la mancha Q), sec x (el haz hasta T) y cos²x;
 *   - violeta (f): lo que se pide (la respuesta) y, en el vitral, los dos rectángulos sen x cos x (el término doble);
 *   - tinta: el radio 1, n, m, E, ejes y objetos.
 *   Verde: no se usa. Lo comprueba identidades-fundamentales.test.js.
 * Letras (propuesta §5, campo `letras`): x el ángulo; P la canastilla; O el centro; T y Q las manchas en las paredes x = 1 e
 * y = 1; A el pie de la pared (1; 0); n un entero; m el número de una condición; E la expresión; a y b dos números.
 * Lo que no entra: arcos compuestos, ángulo doble (sen 2x no se nombra) y acotación de a sen x + b cos x.
 * Errores: TR11, TR12 y TR16 (docs/investigacion/trigonometria-ideas-erroneas.md), TRPN-INVERSA (de la rama); TRID-MUESTREO
 * (documentado, Gür 2009), TRID-REPARTE y TRID-DIVIDE (parciales, Castro y Cárcamo 2023); los demás TRID-* son hipótesis.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: las identidades salen de Pitágoras en la C.T. y de los cocientes; se usan con su dominio y su signo.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: halla una razón con su signo, pasa a seno y coseno, simplifica conservando el dominio, refuta
 *     con un contraejemplo y resuelve un problema condicional sin hallar x.
 *   Orden de atención: 1.º el objeto (rueda, lámpara, vitral) · 2.º los tramos con color · acción: girar x.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué sen²x + cos²x da 1 aunque los dos sean negativos, y por qué al simplificar quedan huecos?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-pos.js'), require('../../../nucleo/kit/piezas/trig-ct.js'), require('../../../nucleo/kit/piezas/alg-baldosas.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-pos'], root.Kit.piezas['trig-ct'], root.Kit.piezas['alg-baldosas']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TPOS, TCT, BALD) {
  'use strict';

  // ======================= Ayudas (Etapa 14) =======================
  const SEP = '   ·   ';
  const PI = Math.PI;
  const rad = g => g * PI / 180;
  const S = g => Math.sin(rad(g)), C = g => Math.cos(rad(g));
  const fx = (v, d = 2) => Kit.formatear(v, d);
  const dH = t => ({ v: 'c-h', t }), dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t });
  const neg = t => ({ negrita: [t] });
  const X = dH('x');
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
  const rT = a => fr(a[0], a[1]);
  // Una raíz cuadrada exacta o con radical simplificado: n → «7» o «2√3».
  function raizTxt(n) {
    let k = 1, r = n;
    for (let d = 2; d * d <= r; d++) while (r % (d * d) === 0) { r /= d * d; k *= d; }
    return r === 1 ? `${k}` : `${k === 1 ? '' : k}√${r}`;
  }
  const yLista = xs => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const signoTxt = s => (s > 0 ? 'positivo' : 'negativo');
  // Signo de sen y de cos en cada cuadrante.
  const SG = { 1: [1, 1], 2: [1, -1], 3: [-1, -1], 4: [-1, 1] };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  function azar(sem) {
    let q = (sem * 2654435761 + 1414141) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y los distractores sin repetir texto (la app las baraja).
  function opcionesIF(correcta, distractores) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || d.texto === null || d.texto === undefined || vistos.has(d.texto)) continue;
      vistos.add(d.texto);
      ops.push({ id: d.id, texto: d.texto, error: d.error, siFuera: typeof d.siFuera === 'function' ? d.siFuera(d.texto) : d.siFuera });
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
  const ladoDe = g => (C(g) >= -1e-9 ? (S(g) >= -1e-9 ? 'ne' : 'se') : (S(g) >= -1e-9 ? 'no' : 'so'));
  const P_ = (g, extra = {}) => Object.assign({ x: C(g), y: S(g), color: 'h', rotulo: 'P', lado: ladoDe(g) }, extra);
  const giro = (g, extra = {}) => Object.assign({ de: 0, a: g, r: 0.24, espiral: 0, flecha: false, color: 'h' }, extra);
  // El triángulo de P: el avance sobre el eje horizontal (turquesa), la altura (naranja) y el radio 1 (tinta). Los rótulos
  // van aparte (segs.rotulos), puestos a mano fuera del triángulo y lejos del arco del giro (lector en frío, 3 dic: el «1»
  // pisaba el avance, y «−1/2» y «cos x», el arco).
  function triangulo(g, o = {}) {
    const x = C(g), y = S(g), segs = [], rot = [];
    const sinRot = e => { const c = Object.assign({}, e || {}); delete c.rotulo; return c; };
    const vis = e => ({ desde: e.desde, hasta: e.hasta });
    if (Math.abs(x) > 1e-9) {
      segs.push(Object.assign({ de: [0, 0], a: [x, 0], color: 'i' }, sinRot(o.avance)));
      if (o.avance && o.avance.rotulo) rot.push(Object.assign({ x: x * 0.66, y: y >= 0 ? -0.16 : 0.2, texto: o.avance.rotulo, color: 'i' }, vis(o.avance)));
    }
    if (Math.abs(y) > 1e-9) {
      segs.push(Object.assign({ de: [x, 0], a: [x, y], color: 'o' }, sinRot(o.altura)));
      if (o.altura && o.altura.rotulo) rot.push(Object.assign({ x: x + (x >= 0 ? 0.07 : -0.07), y: y / 2, texto: o.altura.rotulo, color: 'o', ancla: x >= 0 ? 'start' : 'end' }, vis(o.altura)));
    }
    segs.push(Object.assign({ de: [0, 0], a: [x, y], grosor: 'contorno' }, sinRot(o.radio)));
    if (o.radio && o.radio.rotulo) {
      // Del lado del radio contrario al triángulo: el pie (x; 0) queda del lado de (−y; x) si −xy > 0.
      const k = -x * y > 0 ? -0.15 : 0.15;
      rot.push(Object.assign({ x: x / 2 - y * k, y: y / 2 + x * k, texto: o.radio.rotulo }, vis(o.radio)));
    }
    segs.rotulos = rot;
    return segs;
  }
  // La rueda de la fortuna (trig-pos, rueda) de radio 1, sin los nombres de los ejes.
  const VR = { x: [-1.6, 1.6], y: [-1.45, 1.35] };
  const RUEDA = (extra = {}) => {
    const r = Object.assign({ ventana: VR, nombres: ['', ''], objeto: { tipo: 'rueda', r: 1 } }, extra);
    if (extra.segmentos && extra.segmentos.rotulos) r.rotulos = (extra.rotulos || []).concat(extra.segmentos.rotulos);
    return r;
  };
  const figR = datos => ({ pieza: 'trig-pos', datos, estado: {} });


  // ---------- Dibujos de «En el mundo» (SVG propio, dibujos de prueba: data-prueba; lector en frío, 3 dic: arriba seguía
  // la rueda o la lámpara en vez de la consola, el poste o la rampa) ----------
  const r1 = v => Math.round(v * 10) / 10;
  const svgM = (vb, cuerpo) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="inherit" data-prueba="si">${cuerpo}</svg>`;
  const txtM = (x, y, t, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 16}" font-weight="700" style="fill:${o.c ? `var(--c-${o.c})` : 'currentColor'};stroke:var(--card)" stroke-width="4" paint-order="stroke">${t}</text>`;
  const linM = (x1, y1, x2, y2, o = {}) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" style="stroke:${o.c ? `var(--c-${o.c})` : 'currentColor'}" stroke-width="${o.w || 3}" stroke-linecap="round"${o.d ? ' stroke-dasharray="7 6"' : ''}/>`;
  const parlante = (x, y, lado) => `<rect x="${x}" y="${y}" width="56" height="84" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="${x + 28}" cy="${y + 26}" r="11" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="${x + 28}" cy="${y + 58}" r="17" fill="none" stroke="currentColor" stroke-width="2.5"/>${txtM(x + 28, y + 108, lado, { fs: 14 })}`;
  // 1. La consola: la perilla en x = 37° reparte la voz entre los dos parlantes.
  const FIG_M1 = (() => {
    const cx = 170, cy = 92, R = 30;
    return { svg: svgM('0 0 340 230', `${parlante(10, 30, 'izquierdo')}${parlante(274, 30, 'derecho')}
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="3"/>
      ${linM(cx, cy, cx + R * Math.cos(rad(127)), cy - R * Math.sin(rad(127)), { c: 'h', w: 4 })}
      ${txtM(cx, cy + 52, 'perilla', { fs: 14 })}${txtM(cx - 62, cy - 42, 'cos x', { c: 'i' })}${txtM(cx + 62, cy - 42, 'sen x', { c: 'o' })}
      ${linM(cx - 40, cy - 30, 76, 50, { c: 'i', d: true })}${linM(cx + 40, cy - 30, 264, 50, { c: 'o', d: true })}`),
      alt: 'Una perilla de consola entre dos parlantes: el izquierdo recibe cos x y el derecho, sen x' };
  })();
  // 2. El poste y su sombra con el Sol a 30°.
  const FIG_M2 = (() => {
    const x0 = 70, y0 = 190, h = 80, L = h * Math.sqrt(3);
    return { svg: svgM('0 0 340 230', `${linM(10, y0, 330, y0, { w: 2 })}
      ${linM(x0, y0, x0, y0 - h, { w: 6 })}${txtM(x0 - 12, y0 - h / 2, 'h', { a: 'end' })}
      ${linM(x0, y0, x0 + L, y0, { c: 'i', w: 6 })}${txtM(x0 + L / 2, y0 + 24, 'sombra', { c: 'i' })}
      ${linM(x0 - 26 * Math.sqrt(3), y0 - h - 26, x0 + L, y0, { d: true, w: 2 })}
      <path d="M${r1(x0 + L - 34)} ${y0} A34 34 0 0 1 ${r1(x0 + L - 34 * Math.cos(rad(30)))} ${r1(y0 - 34 * Math.sin(rad(30)))}" fill="none" style="stroke:var(--c-h)" stroke-width="3"/>
      ${txtM(x0 + L - 46, y0 - 8, 'x', { c: 'h', a: 'end' })}${txtM(x0 + 96, y0 - h - 6, 'rayo de Sol', { fs: 14, a: 'start' })}`),
      alt: 'Un poste de altura h y su sombra horizontal en el suelo; el rayo de Sol va de la punta del poste a la punta de la sombra y forma el ángulo x con el suelo' };
  })();
  // 3. La rampa, con la pendiente exagerada para que se vea.
  const FIG_M3 = (() => {
    const x0 = 30, y0 = 180, A = 270, H = 70;
    return { svg: svgM('0 0 340 230', `${linM(x0, y0, x0 + A, y0, { w: 2 })}
      ${linM(x0 + A, y0, x0 + A, y0 - H, { c: 'o', w: 4 })}${linM(x0, y0, x0 + A, y0 - H, { c: 'i', w: 6 })}
      ${txtM(x0 + A / 2, y0 + 24, 'avance: 6 m')}${txtM(x0 + A + 8, y0 - H / 2, 'sube', { c: 'o', a: 'start' })}
      ${txtM(x0 + A / 2 - 10, y0 - H / 2 - 18, 'superficie', { c: 'i' })}
      <path d="M${x0 + 46} ${y0} A46 46 0 0 0 ${r1(x0 + 46 * Math.cos(Math.atan(H / A)))} ${r1(y0 - 46 * Math.sin(Math.atan(H / A)))}" fill="none" style="stroke:var(--c-h)" stroke-width="3"/>
      ${txtM(x0 + 60, y0 - 6, 'x', { c: 'h', a: 'start' })}${txtM(170, 214, '(la pendiente está exagerada)', { fs: 13 })}`),
      alt: 'Una rampa vista de costado: el avance horizontal de 6 m, lo que sube en naranja y la superficie inclinada en turquesa, con el ángulo x abajo; la pendiente está exagerada' };
  })();
  // 5. En mono: los dos canales se juntan en un solo parlante.
  const FIG_M5 = (() => ({ svg: svgM('0 0 340 230', `${parlante(10, 20, 'izquierdo')}${parlante(274, 20, 'derecho')}
      <rect x="140" y="120" width="60" height="96" rx="10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="170" cy="150" r="13" fill="none" stroke="currentColor" stroke-width="2.5"/>
      ${linM(70, 70, 140, 140, { c: 'i', d: true })}${linM(270, 70, 200, 140, { c: 'o', d: true })}
      ${txtM(96, 128, 'cos x', { c: 'i', a: 'end' })}${txtM(244, 128, 'sen x', { c: 'o', a: 'start' })}${txtM(170, 100, 'un solo parlante', { fs: 14 })}`),
    alt: 'Los dos canales, cos x y sen x, se juntan en el único parlante de un celular' }))();

  // ======================= Idea 1: Pitágoras en la circunferencia =======================
  // Cambia: el giro x de la canastilla, de 0° a 90°. · Permanece: el radio 1. · Progresa: los cuadrados de la altura y del
  // avance, que suman 1. · Se reserva: los cuadrantes con signo negativo (la predicción, 240°) y volver del cuadrado al
  // valor (Mira). · Debe verse: que la suma de los cuadrados no cambia aunque cada uno sí.
  const D1 = {
    pit: 'sen²x + cos²x = 1, para todo ángulo x.',
    signos: 'Cuadrante I: sen y cos positivos. II: solo sen positivo. III: ninguno. IV: solo cos positivo.',
    raiz: 'Si a² = b, con b > 0, entonces a = √b o a = −√b.',
    cuad: 'sen²x es (sen x)²: el seno, al cuadrado.',
  };
  function rueda1(g) {
    const s2 = S(g) ** 2;
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: g },
      arcos: g ? [giro(g)] : [], segmentos: triangulo(g, { radio: { rotulo: '1' } }),
      puntos: [P_(g, { rotulo: `P: ${g}°` })],
      alt: `Rueda de la fortuna de radio 1: la canastilla P giró ${g}° desde la derecha; su altura (naranja) es sen x y su avance (turquesa), cos x; el cuadrado de la altura vale ${fx(s2)}` });
  }
  function lectura1(g) {
    const s2 = S(g) ** 2, c2 = C(g) ** 2;
    return ['sen²', X, ' + cos²', X, ` ≈ ${fx(s2)} + ${fx(c2)} = 1`];
  }
  // Ejemplos de la idea 1 (cuentas rehechas aparte en identidades-fundamentales.test.js: cada valor con Math.sin y
  // Math.cos en un ángulo que cumple los datos; cada alternativa incorrecta desde su error, en la tabla DISTRACTORES).
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Del seno al coseno', enunciado: 'Si sen²x = 0,36, ¿cuánto vale cos²x?',
      datos: [D1.pit],
      solucion: [{ texto: 'Se despeja el cuadrado del coseno:', ecuacion: ['cos²x = 1 − 0,36 = 0,64'] }],
      respuesta: ['cos²', X, ' = ', dF('0,64')] },
    { nivel: 1, titulo: 'Una suma que no cambia', enunciado: '¿Cuánto vale sen²37° + cos²37°?',
      datos: [D1.pit, 'sen 37° ≈ 0,6 y cos 37° ≈ 0,8 (valores redondeados que se usan en los problemas).'],
      solucion: [{ texto: 'Es la suma de los cuadrados del seno y del coseno de un mismo ángulo, x = 37°. Con los valores de academia también sale:', ecuacion: ['0,6² + 0,8² = 0,36 + 0,64 = 1'] }],
      respuesta: [dF('1')] },
    { nivel: 1, titulo: 'Uno menos el seno', enunciado: 'Simplifica E = 1 − sen²x.',
      datos: [D1.pit],
      solucion: [{ texto: 'Si se resta sen²x a los dos lados de la pitagórica, queda:', ecuacion: ['1 − sen²x = cos²x'] }],
      respuesta: ['E = ', dF('cos²x')] },
    { nivel: 1, titulo: 'Tres veces la suma', enunciado: '¿Cuánto vale E = 3 sen²x + 3 cos²x?',
      datos: [D1.pit],
      solucion: [{ texto: 'Se saca el 3 como factor común, y lo de adentro es la pitagórica:', ecuacion: ['E = 3(sen²x + cos²x) = 3 · 1 = 3'] }],
      respuesta: ['E = ', dF('3')] },
    { nivel: 1, titulo: 'El cuadrado del seno', enunciado: 'Si cos x = 2/3, ¿cuánto vale sen²x?',
      datos: [D1.pit],
      solucion: [{ texto: 'Primero el cuadrado del coseno, y después se resta de 1:', ecuacion: ['cos²x = 4/9', SEP, 'sen²x = 1 − 4/9 = 5/9'] }],
      respuesta: ['sen²', X, ' = ', dF('5/9')] },
    { nivel: 2, titulo: 'En el primer cuadrante', enunciado: 'Si sen x = 3/5 y x está en el cuadrante I, ¿cuánto vale cos x?',
      datos: [D1.pit, D1.signos],
      figura: figR(RUEDA({ segmentos: triangulo(36.87, { altura: { rotulo: '3/5' }, avance: { rotulo: '?' }, radio: { rotulo: '1' } }), puntos: [P_(36.87)], alt: 'Rueda de radio 1 con la canastilla P en el cuadrante I: la altura mide 3/5 y el avance está marcado con «?»' })),
      solucion: [{ texto: 'El cuadrado del coseno sale de la pitagórica:', ecuacion: ['cos²x = 1 − 9/25 = 16/25'] },
        { texto: 'Hay dos raíces, 4/5 y −4/5. En el cuadrante I el coseno es positivo.' }],
      respuesta: ['cos ', X, ' = ', dF('4/5')] },
    { nivel: 2, titulo: 'En el segundo cuadrante', enunciado: 'Si sen x = 12/13 y x está en el cuadrante II, ¿cuánto vale cos x?',
      datos: [D1.pit, D1.signos],
      figura: figR(RUEDA({ segmentos: triangulo(180 - 67.38, { altura: { rotulo: '12/13' }, avance: { rotulo: '?' } }), puntos: [P_(180 - 67.38)], alt: 'Rueda de radio 1 con la canastilla P en el cuadrante II: la altura mide 12/13 y el avance hacia la izquierda está marcado con «?»' })),
      solucion: [{ texto: 'Se despeja el cuadrado del coseno:', ecuacion: ['cos²x = 1 − 144/169 = 25/169'] },
        { texto: 'Sus raíces son 5/13 y −5/13. En el cuadrante II la canastilla está a la izquierda: el avance es negativo.' }],
      respuesta: ['cos ', X, ' = ', dF('−5/13')] },
    { nivel: 2, titulo: 'Coseno en el cuarto', enunciado: 'Si cos x = 8/17 y x está en el cuadrante IV, ¿cuánto vale sen x?',
      datos: [D1.pit, D1.signos],
      solucion: [{ texto: 'Se despeja el cuadrado del seno:', ecuacion: ['sen²x = 1 − 64/289 = 225/289'] },
        { texto: 'Sus raíces son 15/17 y −15/17. En el IV, abajo del eje, el seno es negativo.' }],
      respuesta: ['sen ', X, ' = ', dF('−15/17')] },
    { nivel: 2, titulo: 'Una expresión con cuadrados', enunciado: 'Si sen²x = 1/4, ¿cuánto vale E = 4 cos²x + 2?',
      datos: [D1.pit],
      solucion: [{ texto: 'Primero el cuadrado del coseno:', ecuacion: ['cos²x = 1 − 1/4 = 3/4'] },
        { texto: 'Después se reemplaza en E:', ecuacion: ['E = 4 · 3/4 + 2 = 3 + 2 = 5'] }],
      respuesta: ['E = ', dF('5')] },
    { nivel: 2, titulo: 'Una raíz que no es exacta', enunciado: 'Si cos x = −1/3 y x está en el cuadrante III, ¿cuánto vale sen x?',
      datos: [D1.pit, D1.signos, '√8 = 2√2.'],
      solucion: [{ texto: 'Se despeja el cuadrado del seno:', ecuacion: ['sen²x = 1 − 1/9 = 8/9'] },
        { texto: 'Su raíz positiva es √8/3 = 2√2/3. En el III el seno es negativo.' }],
      respuesta: ['sen ', X, ' = ', dF('−2√2/3')] },
    { nivel: 3, titulo: 'Seno y coseno juntos', enunciado: 'Si cos x = −0,8 y x está en el cuadrante II, ¿cuánto vale E = 5 sen x − 4 cos x?',
      alternativas: ['6,2', '0,2', '−0,2', '−6,2'],
      datos: [D1.pit, D1.signos],
      solucion: [{ texto: 'El seno sale de la pitagórica; en el II es positivo:', ecuacion: ['sen²x = 1 − 0,64 = 0,36', SEP, 'sen x = 0,6'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = 5 · 0,6 − 4 · (−0,8) = 3 + 3,2 = 6,2'] },
        { texto: '0,2 toma el seno negativo: −3 + 3,2. −0,2 olvida el signo del coseno: 3 − 3,2. −6,2 cambia los dos signos.' }],
      respuesta: [neg('A'), ': ', dF('6,2')] },
    { nivel: 3, titulo: '¿Pueden ser seno y coseno?', enunciado: 'Alguien dice que, para un mismo ángulo x, sen x = 0,6 y cos x = 0,7. ¿Puede ser?',
      alternativas: ['Sí: los dos están entre −1 y 1', 'No: sus cuadrados suman 0,85', 'Sí, si x está en el cuadrante I', 'No: 0,6 + 0,7 pasa de 1'],
      datos: [D1.pit],
      solucion: [{ texto: 'Sus cuadrados deberían sumar 1, y no suman 1:', ecuacion: ['0,6² + 0,7² = 0,36 + 0,49 = 0,85'] },
        { texto: [neg('A'), ' y ', neg('C'), ' miran cada valor por separado, pero los dos tienen que cumplir juntos la pitagórica. ', neg('D'), ' suma sin elevar al cuadrado: lo que suma 1 son los cuadrados.'] }],
      respuesta: [neg('B'), ': ', dF('No')] },
    { nivel: 3, titulo: 'Coseno con raíz', enunciado: 'Si sen x = 2/3 y x está en el cuadrante II, ¿cuánto vale E = √5 · cos x?',
      alternativas: ['5/3', '−√5/3', '−5/3', '−5√5/9'],
      datos: [D1.pit, D1.signos, '√5 · √5 = 5.'],
      solucion: [{ texto: 'El cuadrado del coseno y su raíz, negativa en el II:', ecuacion: ['cos²x = 1 − 4/9 = 5/9', SEP, 'cos x = −√5/3'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = √5 · (−√5/3) = −5/3'] },
        { texto: '5/3 olvida el signo del II. −√5/3 resta sin cuadrados: cos x = −(1 − 2/3) = −1/3. −5√5/9 no saca la raíz: usa cos x = −5/9.' }],
      respuesta: [neg('C'), ': ', dF('−5/3')] },
    { nivel: 3, titulo: 'Un producto notable', enunciado: 'Simplifica E = (1\u00a0−\u00a0sen\u00a0x)(1\u00a0+\u00a0sen\u00a0x) + sen²x.',
      alternativas: ['cos²x', '1 − 2 sen²x', '1 + 2 sen²x', '1'],
      datos: [D1.pit, '(a − b)(a + b) = a² − b².'],
      solucion: [{ texto: 'El producto es una diferencia de cuadrados:', ecuacion: ['E = 1 − sen²x + sen²x = 1'] },
        { texto: 'cos²x se queda en 1 − sen²x y olvida sumar sen²x. 1 + 2 sen²x toma el producto como 1 + sen²x. 1 − 2 sen²x resta sen²x en vez de sumarlo.' }],
      respuesta: [neg('D'), ': ', 'E = ', dF('1')] },
    { nivel: 3, titulo: 'En el cuarto cuadrante', enunciado: 'Si cos x = 0,28 y x está en el cuadrante IV, ¿cuánto vale E = 25 sen x?',
      alternativas: ['24', '−7', '−18', '−23,04', '−24'],
      datos: [D1.pit, D1.signos, '0,28² = 0,0784 y √0,9216 = 0,96.'],
      solucion: [{ texto: 'El seno sale de la pitagórica; en el IV es negativo:', ecuacion: ['sen²x = 1 − 0,0784 = 0,9216', SEP, 'sen x = −0,96'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = 25 · (−0,96) = −24'] },
        { texto: '24 olvida el signo del IV. −7 usa el coseno como si fuera el seno. −18 resta sin cuadrados: 1 − 0,28 = 0,72. −23,04 no saca la raíz: usa sen x = −0,9216.' }],
      respuesta: [neg('E'), ': ', 'E = ', dF('−24')] },
  ];

  // Mira de la idea 1: el cuadrante III (240°), el giro de 180° y la vuelta del cuadrado al valor.
  const P240 = { x: C(240), y: S(240) };
  const TRI1 = triangulo(240, { avance: { rotulo: '−1/2', desde: 1, hasta: 1 }, altura: { rotulo: '−√3/2', desde: 1, hasta: 1 }, radio: { rotulo: '1', desde: 1, hasta: 1 } });
  const MIRA1 = RUEDA({
    arcos: [giro(240, { r: 0.12, desde: 1, hasta: 1 }), giro(180, { r: 0.12, desde: 2, hasta: 2 }), giro(240, { r: 0.12, desde: 3 })],
    rotulos: TRI1.rotulos.concat([{ x: -0.6, y: 0.12, texto: '−1', color: 'i', desde: 2, hasta: 2 }]),
    segmentos: [
      ...TRI1,
      { de: [0, 0], a: [-1, 0], color: 'i', desde: 2, hasta: 2 },
      { de: [P240.x, 0], a: [P240.x, P240.y], color: 'o', desde: 3 },
      { de: [-P240.x, 0], a: [-P240.x, P240.y], color: 'o', discontinua: true, desde: 3 },
    ],
    puntos: [P_(240, { desde: 1, hasta: 1 }), P_(180, { rotulo: 'P: 180°', lado: 'no', desde: 2, hasta: 2 }), P_(240, { rotulo: '240°', desde: 3 }),
      { x: -P240.x, y: P240.y, color: 'h', abierto: true, rotulo: '300°', lado: 'se', desde: 3 }],
    alt: 'La canastilla en 240°, con avance −1/2 y altura −√3/2; después en 180°, con avance −1 y altura 0; al final, 240° y 300° a la misma altura, con avances opuestos',
  });
  const MUNDO1 = {
    hecho: 'Un sonido que viaja entre dos parlantes',
    figura: FIG_M1,
    parrafos: [
      'En una consola de sonido, una perilla mueve una voz del parlante izquierdo al derecho. Muchos programas de mezcla usan la ley de potencia constante: con la perilla en un ángulo x, de 0° a 90°, el canal izquierdo recibe cos x y el derecho, sen x.',
      ['Lo que el oído percibe como volumen depende del cuadrado de cada señal. Sumados, los dos canales dan siempre lo mismo:',
        { linea: [dI('cos²'), X, ' + ', dO('sen²'), X, ' = 1'] },
        'Por eso la voz no se apaga ni se infla cuando cruza el centro del escenario.'],
    ],
    pregunta: {
      texto: 'Con esa ley, la perilla deja el canal izquierdo en 0,6. ¿Cuánto recibe el derecho?',
      opciones: [
        { id: 'c', texto: '0,8', correcta: true },
        { id: 'lineal', texto: '0,4', error: 'TRID-LINEAL', siFuera: '0,4 completa 1 con los valores, 0,6 + 0,4. La ley pide que sumen 1 los cuadrados: 0,36 + 0,64.' },
        { id: 'raiz', texto: '0,64', error: 'TRID-SIN-RAIZ', siFuera: '0,64 es el cuadrado del canal derecho. Falta sacar la raíz: el canal recibe √0,64 = 0,8.' },
      ],
      porque: 'Los cuadrados suman 1. El del canal izquierdo es 0,36; al derecho le queda 1 − 0,36 = 0,64, y su raíz es 0,8. Es positiva, porque x está entre 0° y 90°.',
    },
    fuente: 'A. Øland y R. Dannenberg, «Loudness Concepts & Panning Laws», Carnegie Mellon University (paneo de potencia constante).',
  };
  // «Así se resuelve» de la idea 1: el seno desde el coseno y el cuadrante (ternas pitagóricas; lista propia).
  const RES1 = [[3, 4, 5, 3], [5, 12, 13, 4], [8, 15, 17, 2], [7, 24, 25, 4], [20, 21, 29, 3], [9, 40, 41, 2], [4, 3, 5, 4], [12, 5, 13, 2]];
  function resuelveSen1(a, b, c, q) {
    const [ss, sc] = SG[q], cosT = fr(sc * a, c), senT = fr(ss * b, c);
    return {
      enunciado: [`Si cos `, X, ` = ${cosT} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale sen `, X, '?'],
      datos: [D1.pit, D1.signos],
      dibujo: figR(RUEDA({ arcos: [giro(Math.atan2(ss * b, sc * a) * 180 / PI, { r: 0.12 })], segmentos: triangulo(Math.atan2(ss * b, sc * a) * 180 / PI, { avance: { rotulo: cosT }, altura: { rotulo: '?' } }), puntos: [P_(Math.atan2(ss * b, sc * a) * 180 / PI, { rotulo: 'P' })], alt: `La canastilla en el cuadrante ${ROM[q]}: el avance mide ${cosT} y la altura está marcada con «?»` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden el seno: la altura de la canastilla, con su signo.'] },
        { tipo: 'datos', texto: [`El avance es ${cosT} y el giro cae en el cuadrante ${ROM[q]}.`] },
        { tipo: 'regla', texto: ['La pitagórica da el cuadrado del seno:'], ecuacion: ['sen²', X, ' = 1 − cos²', X] },
        { tipo: 'cuentas', texto: ['Se reemplaza y se saca la raíz; salen dos valores:'], ecuacion: [`sen²x = 1 − ${a * a}/${c * c} = ${b * b}/${c * c}`, SEP, `sen x = ${b}/${c} o sen x = −${b}/${c}`],
          dibujo: figR(RUEDA({ segmentos: triangulo(Math.atan2(ss * b, sc * a) * 180 / PI, { avance: { rotulo: cosT } }), puntos: [P_(Math.atan2(ss * b, sc * a) * 180 / PI)], alt: `La canastilla en el cuadrante ${ROM[q]}, con avance ${cosT}` })) },
        { tipo: 'sentido', texto: [`En el cuadrante ${ROM[q]} la canastilla está ${ss > 0 ? 'arriba' : 'abajo'} del eje: el seno es ${signoTxt(ss)}.`] },
      ],
      respuesta: ['sen ', X, ' = ', dF(senT)],
    };
  }
  // ---------- «Ahora tú» de la idea 1 ----------
  // A: una razón desde la otra, con su signo. Errores: TR12 (signo), TRID-LINEAL, TRID-SIN-RAIZ, TR11 (cruza).
  function casoValor1(rr) {
    const [a, b, c] = rr.uno(TRIPLES), q = rr.ent(1, 4), daSen = rr.uno([true, false]);
    const [ss, sc] = SG[q], [p, r] = rr.uno([[a, b], [b, a]]);   // p: el cateto del dato; r: el que se pide
    const sd = daSen ? ss : sc, sp = daSen ? sc : ss, fd = daSen ? 'sen' : 'cos', fp = daSen ? 'cos' : 'sen';
    const dato = fr(sd * p, c), ok = fr(sp * r, c);
    return {
      pregunta: [`Si ${fd} `, X, ` = ${dato} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale ${fp} `, X, '?'],
      datos: [D1.pit, D1.signos],
      opciones: opcionesIF(ok, [
        { id: 'signo', texto: fr(-sp * r, c), error: 'TR12', siFuera: `El tamaño, ${r}/${c}, está bien. Pero en el cuadrante ${ROM[q]} el ${fp === 'sen' ? 'seno' : 'coseno'} es ${signoTxt(sp)}.` },
        { id: 'lineal', texto: fr(sp * (c - p), c), error: 'TRID-LINEAL', siFuera: `Restaste los valores: 1 − ${p}/${c}. Lo que suma 1 son los cuadrados: ${fp}²x = 1 − ${p * p}/${c * c}.` },
        { id: 'raiz', texto: fr(sp * r * r, c * c), error: 'TRID-SIN-RAIZ', siFuera: `${r * r}/${c * c} es ${fp}²x, el cuadrado. Falta la raíz: ${r}/${c}, con su signo.` },
        { id: 'cruza', texto: fr(sp * p, c), error: 'TR11', siFuera: `${p}/${c} es el tamaño del dato, el ${fd === 'sen' ? 'seno' : 'coseno'}. Se pide la otra razón: sale de 1 − ${p * p}/${c * c}.` },
      ]),
      solucion: { texto: `${fp}²x = 1 − ${p * p}/${c * c} = ${r * r}/${c * c}; en el cuadrante ${ROM[q]} el ${fp === 'sen' ? 'seno' : 'coseno'} es ${signoTxt(sp)}.`, ecuacion: [`${fp} `, X, ' = ', dF(ok)] },
    };
  }
  // B: p sen²x + q cos²x con sen²x dado. Errores: TRID-FACTOR (p + q), TRID-IGUALES (los dos cuadrados iguales), TR11.
  const FR1 = [[1, 4], [1, 3], [2, 5], [3, 4], [1, 5], [2, 3], [3, 5], [1, 6]];
  function casoExpresion1(rr) {
    const [u, v] = rr.uno(FR1), p = rr.ent(2, 6); let q = rr.ent(1, 6); if (q === p) q = p === 6 ? 1 : p + 1;
    const r = R(u, v), uno = rr.uno([true, false]);
    const f2 = uno ? 'sen' : 'cos', g2 = uno ? 'cos' : 'sen';
    const val = rS(rM(R(p), r), rM(R(q), rR(R(1), r)));
    return {
      pregunta: [`Si ${f2}²`, X, ` = ${rT(r)}, ¿cuánto vale E = ${p} ${f2}²`, X, ` + ${q} ${g2}²`, X, '?'],
      datos: [D1.pit],
      opciones: opcionesIF(rT(val), [
        { id: 'factor', texto: `${p + q}`, error: 'TRID-FACTOR', siFuera: `Sacar factor común sirve si los dos coeficientes son iguales. Aquí son ${p} y ${q}: hay que hallar ${g2}²x = 1 − ${rT(r)}.` },
        { id: 'iguales', texto: rT(rM(R(p + q), r)), error: 'TRID-IGUALES', siFuera: `Usaste ${rT(r)} para los dos cuadrados. ${g2}²x es lo que falta para 1: ${rT(rR(R(1), r))}.` },
        { id: 'cruza', texto: rT(rS(rM(R(q), r), rM(R(p), rR(R(1), r)))), error: 'TR11', siFuera: `Pusiste el dato en ${g2}²x y no en ${f2}²x: los coeficientes quedaron cambiados.` },
        { id: 'resta', texto: rT(rR(rM(R(p), r), rM(R(q), rR(R(1), r)))), error: 'TRID-SIGNO', siFuera: `Los cuadrados están bien, pero E suma los dos términos: ${p} · ${rT(r)} + ${q} · ${rT(rR(R(1), r))}.` },
      ]),
      solucion: { texto: `${g2}²x = 1 − ${rT(r)} = ${rT(rR(R(1), r))}; se reemplaza en E.`, ecuacion: [`E = ${p} · ${rT(r)} + ${q} · ${rT(rR(R(1), r))} = `, dF(rT(val))] },
    };
  }
  // C: k sen x + j cos x con un dato y su cuadrante. Errores: TR12 (signo del que se halla), TRID-LINEAL, TR11.
  function casoCombo1(rr) {
    const [a, b, c] = rr.uno(TRIPLES.slice(0, 4)), q = rr.ent(1, 4), [ss, sc] = SG[q];
    const k = rr.ent(1, 2), j = rr.ent(1, 3), daCos = rr.uno([true, false]);
    const sen = R(ss * b, c), cos = R(sc * a, c);
    const E = (sv, cv) => rS(rM(R(k * c), sv), rM(R(j * c), cv));
    const ok = E(sen, cos);
    const malSen = daCos ? E(R(-ss * b, c), cos) : E(sen, R(-sc * a, c));
    const lin = daCos ? E(R(ss * (c - a), c), cos) : E(sen, R(sc * (c - b), c));
    const cruz = daCos ? E(R(ss * a, c), cos) : E(sen, R(sc * b, c));
    const dato = daCos ? ['cos ', X, ` = ${fr(sc * a, c)}`] : ['sen ', X, ` = ${fr(ss * b, c)}`];
    const kk = k * c === 1 ? '' : `${k * c} `, jj = j * c === 1 ? '' : `${j * c} `;
    return {
      pregunta: ['Si ', ...dato, ' y ', X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale E = ${kk}sen `, X, ` + ${jj}cos `, X, '?'],
      datos: [D1.pit, D1.signos],
      opciones: opcionesIF(rT(ok), [
        { id: 'signo', texto: rT(malSen), error: 'TR12', siFuera: `La cuenta está bien, pero en el cuadrante ${ROM[q]} el ${daCos ? 'seno' : 'coseno'} es ${signoTxt(daCos ? ss : sc)}.` },
        { id: 'lineal', texto: rT(lin), error: 'TRID-LINEAL', siFuera: 'Restaste el dato de 1 sin elevar al cuadrado. La pitagórica junta los cuadrados.' },
        { id: 'cruza', texto: rT(cruz), error: 'TR11', siFuera: 'Usaste el mismo tamaño para el seno y el coseno. El que falta sale de la pitagórica.' },
      ]),
      solucion: { texto: `sen x = ${rT(sen)} y cos x = ${rT(cos)}; se reemplazan en E.`, ecuacion: ['E = ', dF(rT(ok))] },
    };
  }

  const pitagoricas = {
    id: 'pitagoricas',
    titulo: 'Pitágoras en la circunferencia',
    pregunta: '¿Por qué sen²x + cos²x da 1 en cualquier giro?',
    temas: ['Identidades pitagóricas'],
    pieza: 'trig-pos',
    aprendizaje: 'sen²x + cos²x = 1 para todo x; de un cuadrado salen dos valores y el cuadrante elige el signo.',
    actividad: 'Girar la canastilla de una rueda de la fortuna y sumar dos cuadrados.',
    lee: {
      tarjetas: [
        { titulo: 'La rueda de la fortuna', texto: ['En el dibujo, la rueda mide 1 de radio. La canastilla P gira un ángulo ', X, ' desde la derecha. Su altura sobre el centro es sen x, y su avance, a la derecha o a la izquierda del centro, es cos x.'],
          pieza: 'trig-pos', dibujo: { datos: rueda1(30), estado: {} } },
        { titulo: 'Un triángulo dentro', texto: 'El avance, la altura y el radio forman un triángulo rectángulo. El radio, que mide 1, es su lado más largo.' },
        { titulo: 'Seno al cuadrado', texto: 'sen²x se lee «seno al cuadrado de x»: es (sen x)², el seno multiplicado por sí mismo. Si sen x = 0,5, entonces sen²x = 0,25.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la canastilla en el primer cuarto de vuelta. Los cuadrados de la altura y del avance cambian; mira qué pasa con su suma.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Gira la canastilla P entre 0° y 90°. Abajo ves los cuadrados de su altura y de su avance.',
      mision: {
        texto: 'Deja la canastilla donde el cuadrado de su altura sea 0,75.',
        // Se acepta todo giro con sen²x = 0,75 (60°, 120°, 240° y 300°), aunque el control llegue solo a 90°.
        logrado: val => Math.abs(S(val.x) ** 2 - 0.75) < 1e-9,
        bien: 'Listo: en 60°, sen²x = 0,75 y cos²x = 0,25. Juntos, 1.',
      },
      voz: '¿La suma de los dos cuadrados cambia al girar?',
      leyenda: [
        { s: X, t: 'el giro de la canastilla' },
        { s: dO('altura'), t: 'sen x, sobre el centro' },
        { s: dI('avance'), t: 'cos x, desde el centro' },
        { s: 'radio 1', t: 'la rueda mide 1' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 90, paso: 5, inicio: 20, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda1(val.x), estado: {} }),
      lectura: val => lectura1(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'La canastilla sigue girando hasta x = 240°, debajo y a la izquierda del centro. ¿Cuánto vale ahí sen²x + cos²x?',
      datos: ['En el cuadrante III la altura y el avance de la canastilla son negativos.'],
      voz: 'Piensa en qué hace el cuadrado con un número negativo.',
      opciones: [
        { id: 'c', texto: '1, como en el primer cuarto', correcta: true },
        { id: 'signo', texto: '−1, porque los dos son negativos', error: 'TRID-SIGNO', siFuera: 'Los dos son negativos, pero se elevan al cuadrado: (−1/2)² = 1/4, positivo. La suma no puede ser negativa.' },
        { id: 'cambia', texto: 'Otro número: cambia con el giro', error: 'TRID-CAMBIA', siFuera: 'Cada cuadrado cambia con el giro, pero el radio sigue midiendo 1. Por Pitágoras, la suma es 1 en todo giro.' },
      ],
      dibujo: { datos: RUEDA({ arcos: [giro(240, { r: 0.12 })], segmentos: triangulo(240), puntos: [P_(240, { rotulo: 'P: 240°' })], alt: 'La canastilla en 240°: avance hacia la izquierda y altura hacia abajo, los dos negativos' }), estado: {} },
      revelar: { datos: RUEDA({ arcos: [giro(240, { r: 0.12 })], segmentos: triangulo(240, { avance: { rotulo: '−1/2' }, altura: { rotulo: '−√3/2' }, radio: { rotulo: '1' } }), puntos: [P_(240)], alt: 'En 240° el triángulo tiene catetos de tamaño 1/2 y √3/2 y su lado largo, el radio, mide 1' }), estado: {} },
      coincide: 'Coincide: los cuadrados borran los signos y la suma vuelve a dar 1.',
      noCoincide: 'Revisemos: al elevar al cuadrado, los signos se van; los cuadrados suman 1.',
    },
    mira: {
      haz: ['Prueba en 180°', 'Vuelve del cuadrado', 'Deja que elija el cuadrante'],
      pieza: 'trig-pos',
      datos: MIRA1,
      voz: 'Mira qué hace el cuadrado con los signos, y qué pasa al volver.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En 240°, la altura y el avance son negativos. Al elevarlos al cuadrado, los signos desaparecen.', ecuacion: ['(−√3/2)² + (−1/2)² = 3/4 + 1/4 = 1'] },
        { estado: { corte: 2 }, texto: 'En 180° no hay triángulo: la altura es 0 y el avance es −1. La suma de cuadrados también da 1.', ecuacion: ['sen²180° + cos²180° = 0² + (−1)² = 1'] },
        { estado: { corte: 3 }, texto: 'Al volver de un cuadrado salen dos valores. Si sen x = −√3/2, el avance puede ser 1/2 o −1/2: son 300° y 240°.', ecuacion: ['cos²', X, ' = 1 − 3/4 = 1/4', SEP, 'cos ', X, ' = 1/2 o cos ', X, ' = −1/2'] },
        { estado: { corte: 3 }, texto: 'El cuadrante elige. El giro de 240° está en el III, a la izquierda del centro: el avance es negativo.', ecuacion: ['cos 240° = ', dF('−1/2')] },
      ],
    },
    regla: {
      texto: 'Para todo ángulo x, el cuadrado del seno más el cuadrado del coseno da 1: es Pitágoras en el triángulo de radio 1. Es una identidad, la identidad pitagórica. Al volver de un cuadrado salen dos valores, con doble signo; el cuadrante del ángulo elige cuál.',
      ecuacion: [dO('sen²'), X, ' + ', dI('cos²'), X, ' = 1', SEP, 'cos ', X, ' = ±√(1 − sen²', X, ')', SEP, 'cos 240° = −√(1\u00a0−\u00a03/4) =\u00a0', dF('−1/2')],
      condicion: 'x es cualquier ángulo: ningún giro queda fuera.',
      voz: 'Los cuadrados suman 1; el signo lo pone el cuadrante.',
      dibujo: { pieza: 'trig-pos', datos: RUEDA({ arcos: [giro(240, { r: 0.12 })], segmentos: triangulo(240, { avance: { rotulo: 'cos x' }, altura: { rotulo: 'sen x' }, radio: { rotulo: '1' } }), puntos: [P_(240)], alt: 'La canastilla en 240°: el triángulo con catetos sen x y cos x y el radio 1 como lado largo' }), estado: {} },
    },
    mundo: MUNDO1,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelveSen1(...RES1[((sem % RES1.length) + RES1.length) % RES1.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Primero el cuadrado; después, el signo del cuadrante.',
      generar(sem) { return sinRepetir([casoValor1, casoExpresion1, casoCombo1][((sem % 3) + 3) % 3], sem, pitagoricas); },
    },
  };

  // ======================= Idea 2: recíprocas y cocientes =======================
  // Cambia: el giro x de la lámpara, de 25° a 65°. · Permanece: las dos paredes a 1 m. · Progresa: la altura de T
  // (tan x) y el corrimiento de Q (cot x), que se multiplican y dan 1. · Se reserva: el giro de 180°, donde Q no existe
  // (la predicción), y los haces sec x y csc x (Mira). · Debe verse: que una mancha crece cuando la otra se achica.
  const VL = { x: [-1.3, 2.4], y: [-1.3, 2.4] };
  const enV = (v, w, i) => Number.isFinite(v) && v >= w[i][0] + 0.1 && v <= w[i][1] - 0.1;
  const tanG = g => (Math.abs(C(g)) < 1e-12 ? Infinity : S(g) / C(g)), cotG = g => (Math.abs(S(g)) < 1e-12 ? Infinity : C(g) / S(g));
  const figL = datos => ({ pieza: 'trig-ct', datos, estado: {} });
  // La lámpara de dos haces en O, girada g grados, frente a las paredes x = 1 (con T) e y = 1 (con Q). Los rótulos van
  // aparte, puestos a mano (lector en frío, 3 dic: «sec x» pisaba el «1» y el haz; faltaban O y A).
  //   o.secante: el haz hasta T en turquesa, con su rótulo (true: «sec x»); o.cosec: el haz hasta Q en naranja (true: «csc x»).
  function lamp(g, o = {}) {
    const v = o.ventana || VL, paredes = o.paredes || ['x', 'y'], t = tanG(g), ct = cotG(g), seg = [], pts = [], rot = [];
    const verT = paredes.includes('x') && o.T !== false && enV(t, v, 'y'), verQ = paredes.includes('y') && o.Q !== false && enV(ct, v, 'x');
    // Rótulo de un haz de O a (a; b): a su mitad, corrido 0,17 hacia el lado que se le pida (+1: a la izquierda del haz).
    const rotHaz = (a, b, texto, color, lado) => { const L = Math.hypot(a, b); rot.push({ x: a / 2 - lado * 0.17 * b / L, y: b / 2 + lado * 0.17 * a / L, texto, color }); };
    if (verT) {
      if (o.secante) { seg.push({ de: [0, 0], a: [1, t], color: 'i' }); rotHaz(1, t, o.secante === true ? 'sec x' : o.secante, 'i', 1); }
      else seg.push({ de: [0, 0], a: [1, t], grosor: 'contorno', discontinua: true });
      if (Math.abs(t) > 1e-9) {
        seg.push({ de: [1, 0], a: [1, t], color: 'o' });
        const rt = o.rotT === undefined ? 'tan x' : o.rotT;
        if (rt) rot.push({ x: 1.08, y: t / 2, texto: rt, color: 'o', ancla: 'start' });
      }
      pts.push({ x: 1, y: t, color: 'o', rotulo: 'T', lado: t >= 0 ? 'ne' : 'se' });
    }
    if (verQ) {
      if (o.cosec) { seg.push({ de: [0, 0], a: [ct, 1], color: 'o' }); rotHaz(ct, 1, o.cosec === true ? 'csc x' : o.cosec, 'o', -1); }
      else if (!verT) seg.push({ de: [0, 0], a: [ct, 1], grosor: 'contorno', discontinua: true });
      if (Math.abs(ct) > 1e-9) {
        seg.push({ de: [0, 1], a: [ct, 1], color: 'i' });
        const rq = o.rotQ === undefined ? 'cot x' : o.rotQ;
        if (rq) rot.push({ x: ct / 2, y: 0.86, texto: rq, color: 'i' });
      }
      pts.push({ x: ct, y: 1, color: 'i', rotulo: 'Q', lado: ct >= 0 ? 'ne' : 'no' });
    }
    if (paredes.includes('x') && o.A !== false) {
      seg.push({ de: [0, 0], a: [1, 0], grosor: 'contorno' });
      if (o.uno !== false) rot.push({ x: 0.5, y: -0.17, texto: '1' });
      rot.push({ x: 0.9, y: -0.17, texto: 'A' });
    }
    rot.push({ x: -0.13, y: -0.17, texto: 'O' });
    return Object.assign({ ventana: v, nombres: ['', ''], objeto: { tipo: 'pared', paredes, lampara: g },
      arcos: g ? [giro(g, { r: 0.3 })] : [], segmentos: seg.concat(o.segmentos || []), puntos: pts.concat(o.puntos || []), rotulos: rot.concat(o.rotulos || []),
      alt: o.alt || `Lámpara en el centro O girada ${g}°, frente a ${paredes.length > 1 ? 'la pared de la derecha y la de arriba, las dos a 1 m' : 'la pared de la derecha, a 1 m'}` }, o.extra || {});
  }
  function lectura2(g) {
    const t = tanG(g), ct = cotG(g);
    return ['tan ', X, ` ${g === 45 ? '=' : '≈'} ${fx(t)}`, SEP, 'cot ', X, ` ${g === 45 ? '=' : '≈'} ${fx(ct)}`, SEP, 'producto: 1'];
  }
  const D2 = {
    coc: 'tan x = sen x / cos x, si cos x ≠ 0; cot x = cos x / sen x, si sen x ≠ 0.',
    rec: 'sec x = 1/cos x, si cos x ≠ 0; csc x = 1/sen x, si sen x ≠ 0.',
    prod: 'tan x · cot x = 1, sen x · csc x = 1 y cos x · sec x = 1, donde existen.',
    cero: 'sen x = 0 en 0° y 180°; cos x = 0 en 90° y 270°.',
  };
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'La tangente', enunciado: 'Si sen x = 3/5 y cos x = 4/5, ¿cuánto vale tan x?',
      datos: [D2.coc],
      solucion: [{ texto: 'Se divide el seno entre el coseno:', ecuacion: ['tan x = (3/5) ÷ (4/5) = 3/4'] }],
      respuesta: ['tan ', X, ' = ', dF('3/4')] },
    { nivel: 1, titulo: 'La secante', enunciado: 'Si cos x = 2/7, ¿cuánto vale sec x?',
      datos: [D2.rec],
      solucion: [{ texto: 'La secante es la recíproca del coseno: se invierte la fracción.', ecuacion: ['sec x = 1 ÷ (2/7) = 7/2'] }],
      respuesta: ['sec ', X, ' = ', dF('7/2')] },
    { nivel: 1, titulo: 'Un producto de recíprocas', enunciado: '¿Cuánto vale E = tan 50° · cot 50°?',
      datos: [D2.prod],
      solucion: [{ texto: 'tan 50° y cot 50° existen, y son recíprocas: su producto es 1, aunque no se conozca ninguna de las dos.', ecuacion: ['E = tan 50° · cot 50° = 1'] }],
      respuesta: ['E = ', dF('1')] },
    { nivel: 1, titulo: 'Pasar a seno y coseno', enunciado: 'Escribe E = cot x · sen x con seno y coseno, y redúcela.',
      datos: [D2.coc],
      solucion: [{ texto: 'Se cambia la cotangente por su cociente y se cancela sen x:', ecuacion: ['E = (cos x / sen x) · sen x = cos x'] },
        { texto: 'La cancelación pide sen x ≠ 0: en 0° y 180°, E no existe.' }],
      respuesta: ['E = ', dF('cos x'), ', con sen x ≠ 0'] },
    { nivel: 1, titulo: 'Donde no existe', enunciado: '¿En qué ángulos de [0°; 360°⟩ no existe sec x?',
      datos: [D2.rec, D2.cero],
      solucion: [{ texto: 'sec x divide entre cos x, y no se puede dividir entre 0. El coseno vale 0 en 90° y en 270°.' }],
      respuesta: [dH('90°'), ' y ', dH('270°')] },
    { nivel: 2, titulo: 'Cotangente con signo', enunciado: 'Si sen x = 12/13 y cos x = −5/13, ¿cuánto vale cot x?',
      datos: [D2.coc],
      solucion: [{ texto: 'Se divide el coseno entre el seno; los treceavos se cancelan:', ecuacion: ['cot x = (−5/13) ÷ (12/13) = −5/12'] }],
      respuesta: ['cot ', X, ' = ', dF('−5/12')] },
    { nivel: 2, titulo: 'Cosecante con signo', enunciado: 'Si sen x = −8/17, ¿cuánto vale csc x?',
      datos: [D2.rec],
      solucion: [{ texto: 'Se invierte el seno; el signo se conserva:', ecuacion: ['csc x = 1 ÷ (−8/17) = −17/8'] }],
      respuesta: ['csc ', X, ' = ', dF('−17/8')] },
    { nivel: 2, titulo: 'Una suma de recíprocas', enunciado: 'Si tan x = 2, ¿cuánto vale E = tan x + cot x?',
      datos: [D2.prod],
      solucion: [{ texto: 'La cotangente es la recíproca de la tangente:', ecuacion: ['cot x = 1/2'] },
        { texto: 'Se suman:', ecuacion: ['E = 2 + 1/2 = 5/2'] }],
      respuesta: ['E = ', dF('5/2')] },
    { nivel: 2, titulo: 'Dos productos', enunciado: 'Reduce E = sec x · cos x + tan x · cot x.',
      datos: [D2.prod],
      solucion: [{ texto: 'Cada producto es de recíprocas y vale 1:', ecuacion: ['E = 1 + 1 = 2'] },
        { texto: 'Vale donde existen los cuatro factores: cos x ≠ 0 y sen x ≠ 0.' }],
      respuesta: ['E = ', dF('2'), ', con sen x ≠ 0 y cos x ≠ 0'] },
    { nivel: 2, titulo: '¿Dónde vale?', enunciado: '¿En qué ángulos de [0°; 360°⟩ falla la igualdad sen x · csc x = 1?',
      datos: [D2.rec, D2.cero],
      solucion: [{ texto: 'csc x = 1/sen x no existe donde sen x = 0. En esos giros el producto no existe, y la igualdad falla.' }],
      respuesta: [dH('0°'), ' y ', dH('180°')] },
    { nivel: 3, titulo: 'Tangente más secante', enunciado: 'Si sen x = −3/5 y x está en el cuadrante III, ¿cuánto vale E = tan x + sec x?',
      alternativas: ['−1/2', '1/2', '1/12', '−11/12'],
      datos: [D2.coc, D2.rec, D1.pit, D1.signos],
      solucion: [{ texto: 'En el III el coseno es negativo:', ecuacion: ['cos²x = 1 − 9/25 = 16/25', SEP, 'cos x = −4/5'] },
        { texto: 'Se forman las razones y se suman:', ecuacion: ['tan x = (−3/5) ÷ (−4/5) = 3/4', SEP, 'sec x = −5/4', SEP, 'E = 3/4 − 5/4 = −1/2'] },
        { texto: '1/2 usa cos x = 4/5. 1/12 toma tan x como cos x ÷ sen x = 4/3. −11/12 usa 1 ÷ sen x en lugar de 1 ÷ cos x.' }],
      respuesta: [neg('A'), ': ', 'E = ', dF('−1/2')] },
    { nivel: 3, titulo: '¿Cuál es cierta?', enunciado: '¿Cuál de estas igualdades es verdadera?',
      alternativas: ['tan 90° · cot 90° = 1', 'sec 0° · cos 0° = 1', 'csc 180° · sen 180° = 1', 'cot 0° · tan 0° = 1'],
      datos: [D2.coc, D2.rec, D2.cero],
      solucion: [{ texto: 'cos 0° = 1 y sec 0° = 1: el producto existe y da 1.' },
        { texto: [neg('A'), ' usa tan 90°, que no existe. ', neg('C'), ' usa csc 180°, que no existe. ', neg('D'), ' usa cot 0°, que no existe. Una igualdad no puede valer donde un lado no existe.'] }],
      respuesta: [neg('B'), ': ', dF('sec 0° · cos 0° = 1')] },
    { nivel: 3, titulo: 'Un cociente que se cancela', enunciado: 'Reduce E = (sen x · sec x) ÷ tan x.',
      alternativas: ['tan²x', 'cos x', '1', 'cot²x'],
      datos: [D2.coc, 'sec x es la recíproca de cos x.'],
      solucion: [{ texto: 'sen x · sec x = sen x / cos x, que es tan x:', ecuacion: ['E = tan x ÷ tan x = 1'] },
        { texto: 'Vale con sen x ≠ 0 y cos x ≠ 0. tan²x multiplica por tan x en vez de dividir. cot²x invierte las dos tangentes. cos x olvida la secante: sen x ÷ tan x.' }],
      respuesta: [neg('C'), ': ', 'E = ', dF('1')] },
    { nivel: 3, titulo: 'Dividir entre el coseno', enunciado: 'Si tan x = −2, ¿cuánto vale E = (sen x + cos x) ÷ (sen x − cos x)?',
      alternativas: ['3', '−1/3', '−1', '1/3'],
      datos: [D2.coc],
      solucion: [{ texto: 'Se dividen el numerador y el denominador entre cos x, que no es 0 porque la tangente existe:', ecuacion: ['E = (tan x + 1) ÷ (tan x − 1)'] },
        { texto: 'Se reemplaza:', ecuacion: ['E = (−2 + 1) ÷ (−2 − 1) = (−1) ÷ (−3) = 1/3'] },
        { texto: '3 invierte la fracción. −1/3 usa la cotangente, −1/2. −1 se queda con el numerador, tan x + 1, y olvida el denominador.' }],
      respuesta: [neg('D'), ': ', 'E = ', dF('1/3')] },
    { nivel: 3, titulo: 'Desde la secante', enunciado: 'Si sec x = −13/5 y sen x > 0, ¿cuánto vale E = 5 tan x?',
      alternativas: ['12', '−13', '−25/12', '−60/13', '−12'],
      datos: [D2.coc, D2.rec, D1.pit],
      solucion: [{ texto: 'El coseno es el recíproco de la secante; el seno sale de la pitagórica y es positivo:', ecuacion: ['cos x = −5/13', SEP, 'sen x = 12/13'] },
        { texto: 'Se divide y se multiplica por 5:', ecuacion: ['tan x = (12/13) ÷ (−5/13) = −12/5', SEP, 'E = 5 · (−12/5) = −12'] },
        { texto: '12 olvida el signo del coseno. −13 usa la secante en lugar de la tangente. −25/12 usa la cotangente. −60/13 usa el seno, 12/13, en lugar de la tangente, con el signo de la tangente: 5 · (−12/13).' }],
      respuesta: [neg('E'), ': ', 'E = ', dF('−12')] },
  ];
  // Mira de la idea 2 en 30°. Una vertical y una horizontal con color en cada paso (lector en frío, 3 dic: «sen x» y
  // «tan x», los dos naranjas, se pisaban): paso 1, el triángulo chico en color y tan x en tinta; paso 2, tan x y cot x;
  // paso 3, solo los haces sec x y csc x; paso 4, el haz de 180°.
  const t30 = tanG(30), c30 = cotG(30);
  const MIRA2 = lamp(30, {
    T: false, Q: false, uno: false,
    segmentos: [
      { de: [0, 0], a: [C(30), 0], color: 'i', desde: 1, hasta: 1 },
      { de: [C(30), 0], a: [C(30), S(30)], color: 'o', desde: 1, hasta: 1 },
      { de: [0, 0], a: [1, t30], grosor: 'contorno', discontinua: true, desde: 1, hasta: 2 },
      { de: [1, 0], a: [1, t30], grosor: 'contorno', desde: 1, hasta: 1 },
      { de: [1, 0], a: [1, t30], color: 'o', desde: 2, hasta: 2 },
      { de: [0, 1], a: [c30, 1], color: 'i', desde: 2, hasta: 2 },
      { de: [0, 0], a: [1, t30], color: 'i', desde: 3, hasta: 3 },
      { de: [0, 0], a: [c30, 1], color: 'o', desde: 3, hasta: 3 },
      { de: [-1.2, 0], a: [1, 0], color: 'h', discontinua: true, rotulo: 'haz en 180°', desde: 4 },
    ],
    rotulos: [
      { x: 0.43, y: -0.17, texto: 'cos x', color: 'i', desde: 1, hasta: 1 },
      { x: 0.8, y: 0.22, texto: 'sen x', color: 'o', ancla: 'end', desde: 1, hasta: 1 },
      { x: 1.08, y: t30 / 2, texto: 'tan x', ancla: 'start', desde: 1, hasta: 1 },
      { x: 1.08, y: t30 / 2, texto: 'tan x', color: 'o', ancla: 'start', desde: 2, hasta: 2 },
      { x: 0.5, y: -0.17, texto: '1', desde: 2 },
      { x: c30 / 2, y: 0.86, texto: 'cot x', color: 'i', desde: 2, hasta: 2 },
      { x: 0.42, y: 0.44, texto: 'sec x', color: 'i', desde: 3, hasta: 3 },
      { x: 1.05, y: 0.82, texto: 'csc x', color: 'o', ancla: 'end', desde: 3, hasta: 3 },
    ],
    puntos: [{ x: C(30), y: S(30), color: 'h', rotulo: 'P', lado: 'no', desde: 1, hasta: 1 }, { x: 1, y: t30, color: 'o', rotulo: 'T', lado: 'ne', desde: 1, hasta: 3 },
      { x: c30, y: 1, color: 'i', rotulo: 'Q', lado: 'ne', desde: 2, hasta: 3 }],
    alt: 'La lámpara en 30°: el triángulo chico de catetos cos x y sen x y el grande de catetos 1 y tan x; después la mancha Q a cot x; los haces sec x y csc x; al final, el haz de 180° pegado al eje, que no llega a la pared de arriba',
  });
  const MUNDO2 = {
    hecho: 'Al amanecer, las sombras se estiran',
    figura: FIG_M2,
    parrafos: [
      'Si el Sol está a un ángulo x sobre el horizonte, un poste de altura h deja una sombra horizontal. El poste, la sombra y el rayo de luz forman un triángulo rectángulo.',
      ['La sombra es el cateto que está junto al ángulo x. Por eso su largo es la altura del poste por la cotangente:',
        { linea: ['sombra = h · ', dI('cot'), ' ', X] },
        'Cuando el Sol sube, cot x baja y la sombra se acorta. A 45°, la sombra mide lo mismo que el poste.'],
    ],
    pregunta: {
      texto: 'Un poste mide 6 m y el Sol está a 30° sobre el horizonte. ¿Cuánto mide su sombra?',
      opciones: [
        { id: 'c', texto: '6√3 m, unos 10,4 m', correcta: true },
        { id: 'tan', texto: '2√3 m, unos 3,5 m', error: 'TRPN-INVERSA', siFuera: 'Ese largo usa tan 30° = √3/3, la recíproca. La sombra está junto al ángulo: lleva cot 30° = √3.' },
        { id: 'haz', texto: '12 m', error: 'TRID-HAZ', siFuera: '12 m es el rayo de luz, de la punta del poste a la punta de la sombra: 6 · csc 30°. La sombra es más corta.' },
      ],
      porque: 'La sombra mide 6 · cot 30°, y cot 30° = √3. Da 6√3 ≈ 10,4 m: casi el doble del poste.',
    },
    fuente: 'Duffie y Beckman, Solar Engineering of Thermal Processes, cap. 1 (altura del Sol y sombras).',
  };
  // «Así se resuelve» de la idea 2: E = sec x + tan x desde el seno y el coseno con signo (lista propia).
  const RES2 = [[3, 5, 4, 5], [-3, 5, 4, 5], [5, 13, -12, 13], [-5, 13, 12, 13], [8, 17, 15, 17], [-8, 17, 15, 17], [-7, 25, 24, 25], [7, 25, -24, 25]];
  function resuelve2(sp, sq, cp, cq) {
    const sen = R(sp, sq), cos = R(cp, cq), tan = rD(sen, cos), sec = rD(R(1), cos), E = rS(sec, tan);
    return {
      enunciado: [`Si sen `, X, ` = ${rT(sen)} y cos `, X, ` = ${rT(cos)}, ¿cuánto vale E = sec `, X, ' + tan ', X, '?'],
      datos: [D2.coc, D2.rec],
      dibujo: figL(lamp(Math.round(Math.atan2(sp / sq, cp / cq) * 180 / PI), { Q: false, uno: false, alt: 'La lámpara frente a la pared de la derecha' })),
      pasos: [
        { tipo: 'pide', texto: ['Piden la suma de la secante y la tangente de un mismo ángulo.'] },
        { tipo: 'datos', texto: [`Se conocen el seno, ${rT(sen)}, y el coseno, ${rT(cos)}. El coseno no es 0: las dos razones existen.`] },
        { tipo: 'regla', texto: ['Las dos se escriben con seno y coseno:'], ecuacion: ['sec x = 1/cos x', SEP, 'tan x = sen x / cos x'] },
        { tipo: 'cuentas', texto: ['Se calculan y se suman:'], ecuacion: [`sec x = ${rT(sec)}`, SEP, `tan x = ${rT(tan)}`, SEP, `E = ${rT(sec)} + (${rT(tan)}) = ${rT(E)}`] },
        { tipo: 'sentido', texto: [`Otra forma: E = (1 + sen x) / cos x = ${rT(rS(R(1), sen))} ÷ (${rT(cos)}), que da lo mismo.`] },
      ],
      respuesta: ['E = ', dF(rT(E))],
    };
  }
  // ---------- «Ahora tú» de la idea 2 ----------
  // A: una razón desde el seno y el coseno. Errores: TRPN-INVERSA, TR12, TRID-DIVIDE, TR11, TRID-NO-INVIERTE.
  function casoRazon2(rr) {
    const [a, b, c] = rr.uno(TRIPLES), q = rr.ent(1, 4), [ss, sc] = SG[q], [p, r] = rr.uno([[a, b], [b, a]]);
    const sen = R(ss * p, c), cos = R(sc * r, c), f = rr.uno(['tan', 'cot', 'sec', 'csc']);
    const inv = x => rD(R(1), x), neg_ = x => R(-x[0], x[1]);
    const val = { tan: rD(sen, cos), cot: rD(cos, sen), sec: inv(cos), csc: inv(sen) }[f];
    const dis = {
      tan: [['inv', rD(cos, sen), 'TRPN-INVERSA', 'Esa es cos x ÷ sen x, la cotangente. La tangente pone el seno arriba.'], ['signo', neg_(val), 'TR12', 'La división está bien, pero el signo sale de dividir los dos signos.'], ['por', rM(sen, cos), 'TRID-DIVIDE', 'Multiplicaste el seno por el coseno. La tangente los divide.']],
      cot: [['inv', rD(sen, cos), 'TRPN-INVERSA', 'Esa es sen x ÷ cos x, la tangente. La cotangente pone el coseno arriba.'], ['signo', neg_(val), 'TR12', 'La división está bien, pero el signo sale de dividir los dos signos.'], ['por', rM(sen, cos), 'TRID-DIVIDE', 'Multiplicaste el seno por el coseno. La cotangente los divide.']],
      sec: [['cruza', inv(sen), 'TR11', 'Invertiste el seno: eso es la cosecante. La secante es 1 ÷ cos x.'], ['no', cos, 'TRID-NO-INVIERTE', 'Ese es el coseno mismo. La secante es su recíproca: se invierte la fracción.'], ['signo', neg_(val), 'TR12', 'Al invertir, el signo no cambia: la secante tiene el signo del coseno.']],
      csc: [['cruza', inv(cos), 'TR11', 'Invertiste el coseno: eso es la secante. La cosecante es 1 ÷ sen x.'], ['no', sen, 'TRID-NO-INVIERTE', 'Ese es el seno mismo. La cosecante es su recíproca: se invierte la fracción.'], ['signo', neg_(val), 'TR12', 'Al invertir, el signo no cambia: la cosecante tiene el signo del seno.']],
    }[f];
    const como = { tan: 'sen x ÷ cos x', cot: 'cos x ÷ sen x', sec: '1 ÷ cos x', csc: '1 ÷ sen x' }[f];
    return {
      pregunta: ['Si sen ', X, ` = ${rT(sen)} y cos `, X, ` = ${rT(cos)}, ¿cuánto vale ${f} `, X, '?'],
      datos: [D2.coc, D2.rec],
      opciones: opcionesIF(rT(val), dis.map(([id, v, e, s]) => ({ id, texto: rT(v), error: e, siFuera: s }))),
      solucion: { texto: `${f} x = ${como}.`, ecuacion: [`${f} `, X, ' = ', dF(rT(val))] },
    };
  }
  // B: dónde falla una igualdad de recíprocas o de cocientes. Errores: TRID-DOMINIO (vale siempre), TR11 (los otros ceros).
  const DOM2 = [
    ['sen x · csc x = 1', 's'], ['cos x · sec x = 1', 'c'], ['tan x · cot x = 1', 'sc'], ['tan x · cos x = sen x', 'c'],
    ['cot x · sen x = cos x', 's'], ['sec x · sen x = tan x', 'c'], ['csc x · cos x = cot x', 's'], ['sec x · csc x · sen x = sec x', 'sc'],
  ];
  const DOMTXT = { s: '0° y 180°', c: '90° y 270°', sc: '0°, 90°, 180° y 270°' };
  // La restricción que se anota al simplificar (el dominio no crece): s, sen x ≠ 0; c, cos x ≠ 0; sc, las dos.
  const COND = { s: 'sen x ≠ 0', c: 'cos x ≠ 0', sc: 'sen x ≠ 0 y cos x ≠ 0' };
  function casoDominio2(rr) {
    const [ig, k] = rr.uno(DOM2), ok = DOMTXT[k];
    const porque = { s: 'sen x = 0, y csc x o cot x dividen entre sen x', c: 'cos x = 0, y sec x o tan x dividen entre cos x', sc: 'sen x = 0 o cos x = 0, y alguna razón divide entre ellos' }[k];
    return {
      pregunta: [`¿En qué ángulos de [0°; 360°⟩ falla la igualdad ${ig}?`],
      datos: [D2.coc, D2.rec, D2.cero],
      opciones: opcionesIF(ok, [
        { id: 'siempre', texto: 'En ninguno: vale siempre', error: 'TRID-DOMINIO', siFuera: `Donde vale, vale; pero en ${ok} un factor divide entre 0 y no existe.` },
        { id: 'ds', texto: k !== 's' ? DOMTXT.s : null, error: 'TR11', siFuera: `En 0° y 180° el seno es 0. ${k === 'c' ? 'Aquí nada divide entre el seno.' : 'Pero también falla donde el coseno es 0.'}` },
        { id: 'dc', texto: k !== 'c' ? DOMTXT.c : null, error: 'TR11', siFuera: `En 90° y 270° el coseno es 0. ${k === 's' ? 'Aquí nada divide entre el coseno.' : 'Pero también falla donde el seno es 0.'}` },
        { id: 'sc', texto: k !== 'sc' ? DOMTXT.sc : null, error: 'TRID-DOMINIO-DE-MAS', siFuera: `Solo fallan los giros donde algún factor divide entre 0. Aquí son ${ok}.` },
      ]),
      solucion: { texto: `Falla donde ${porque}.`, ecuacion: [dH(ok)] },
    };
  }
  // C: reducir un producto. Errores: TRPN-INVERSA (el recíproco), TRID-CANCELA (cancela al revés), TRID-PRODUCTO-UNO.
  const RED2 = [
    ['tan x · cos x', 'sen x', 'csc x', 'cos x', '(sen x / cos x) · cos x', 'c'],
    ['cot x · sen x', 'cos x', 'sec x', 'sen x', '(cos x / sen x) · sen x', 's'],
    ['sen x · sec x', 'tan x', 'cot x', 'sen x', 'sen x · (1 / cos x)', 'c'],
    ['cos x · csc x', 'cot x', 'tan x', 'cos x', 'cos x · (1 / sen x)', 's'],
    ['tan x · csc x', 'sec x', 'cos x', 'csc x', '(sen x / cos x) · (1 / sen x)', 'sc'],
    ['cot x · sec x', 'csc x', 'sen x', 'sec x', '(cos x / sen x) · (1 / cos x)', 'sc'],
    ['tan x ÷ sec x', 'sen x', 'csc x', 'tan x', '(sen x / cos x) · cos x', 'c'],
    ['cot x ÷ csc x', 'cos x', 'sec x', 'cot x', '(cos x / sen x) · sen x', 's'],
  ];
  function casoReduce2(rr) {
    const [e, ok, inv, cancela, des, k] = rr.uno(RED2);
    return {
      pregunta: [`Reduce E = ${e}.`],
      datos: [D2.coc, D2.rec],
      opciones: opcionesIF(ok, [
        { id: 'inv', texto: inv, error: 'TRPN-INVERSA', siFuera: `${inv} es la recíproca del resultado. Con seno y coseno: E = ${des} = ${ok}.` },
        { id: 'cancela', texto: cancela, error: 'TRID-CANCELA', siFuera: `Se cancela lo que está arriba y abajo a la vez. E = ${des} = ${ok}.` },
        { id: 'uno', texto: '1', error: 'TRID-PRODUCTO-UNO', siFuera: `Da 1 el producto de dos recíprocas, como tan x · cot x. Aquí E = ${des} = ${ok}.` },
      ]),
      solucion: { texto: `Con seno y coseno: E = ${des}, con ${COND[k]}.`, ecuacion: ['E = ', dF(ok)] },
    };
  }

  const reciprocas = {
    id: 'reciprocas-division',
    titulo: 'Recíprocas y cocientes',
    pregunta: '¿Por qué tan x · cot x da 1, y cuándo no?',
    temas: ['Identidades recíprocas y por división'],
    pieza: 'trig-ct',
    aprendizaje: 'tan, cot, sec y csc se escriben con seno y coseno; cada par recíproco da 1 solo donde existen los dos.',
    actividad: 'Girar una lámpara de dos haces frente a dos paredes y multiplicar dos manchas.',
    lee: {
      tarjetas: [
        { titulo: 'Una lámpara entre paredes', texto: ['Vista desde arriba, una lámpara gira en el centro O con dos haces opuestos. A 1 m hay dos paredes: la de la derecha, x = 1, y la de arriba, y = 1. Los haces giran un ángulo ', X, ' desde la derecha.'],
          pieza: 'trig-ct', dibujo: { datos: lamp(30), estado: {} } },
        { titulo: 'Las dos manchas', texto: 'La luz deja una mancha T en la pared de la derecha y otra Q en la de arriba. La altura de T sobre el pie A es tan x. Lo que Q se corre desde el eje vertical es cot x.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la lámpara. Cuando una mancha sube, ¿qué hace la otra? Multiplica los dos números de abajo.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Gira la lámpara entre 25° y 65°. La mancha T marca tan x; la mancha Q, cot x.',
      mision: {
        texto: 'Gira hasta que las dos manchas marquen el mismo número.',
        logrado: val => Math.abs(tanG(val.x) - cotG(val.x)) < 1e-9,
        bien: 'Listo: en 45°, tan x = cot x = 1, y su producto es 1.',
      },
      voz: '¿Qué pasa con el producto cuando una mancha crece?',
      leyenda: [
        { s: X, t: 'el giro de la lámpara' },
        { s: dO('tan x'), t: 'la altura de T' },
        { s: dI('cot x'), t: 'el corrimiento de Q' },
        { s: '1', t: 'la distancia a cada pared' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 25, max: 65, paso: 5, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: lamp(val.x), estado: {} }),
      lectura: val => lectura2(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la lámpara gira hasta x = 180°: los haces quedan pegados al eje horizontal. ¿Cuánto vale ahí tan x · cot x?',
      datos: ['sen 180° = 0 y cos 180° = −1.', 'tan 180° = 0.'],
      voz: 'Mira a qué pared llegan los haces en 180°.',
      opciones: [
        { id: 'c', texto: 'No existe: cot 180° divide entre 0', correcta: true },
        { id: 'uno', texto: '1, como en todos los giros', error: 'TRID-DOMINIO', siFuera: 'El producto da 1 cuando existen las dos manchas. En 180° los haces no tocan la pared de arriba: Q no existe.' },
        { id: 'cero', texto: '0, porque tan 180° = 0', error: 'TRID-CERO', siFuera: 'Es cierto que tan 180° = 0: T queda en A. Pero cot 180° = −1 ÷ 0 no existe, y el producto tampoco.' },
        { id: 'enorme', texto: 'Un número enorme', error: 'TRID-INFINITO', siFuera: 'Cerca de 180°, Q se va muy lejos. Pero en 180° justo no hay mancha: no hay ningún número.' },
      ],
      dibujo: { datos: lamp(180, { alt: 'La lámpara en 180°: un haz llega a la pared de la derecha en A; ninguno llega a la pared de arriba' }), estado: {} },
      revelar: { datos: lamp(180, { rotulos: [{ x: 0.4, y: 1.25, texto: 'sin mancha Q' }], alt: 'En 180° los haces corren paralelos a la pared de arriba: no hay mancha Q' }), estado: {} },
      coincide: 'Coincide: sin mancha Q no hay cot 180°, y el producto no existe.',
      noCoincide: 'Revisemos: en 180° los haces no llegan a la pared de arriba. cot 180° no existe.',
    },
    mira: {
      haz: ['Mira la pared de arriba', 'Mide los haces', 'Prueba en 180°'],
      pieza: 'trig-ct',
      datos: MIRA2,
      voz: 'Compara el triángulo chico con el grande.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El triángulo chico, de catetos cos x y sen x, y el grande, de catetos 1 y tan x, tienen la misma forma. Por eso tan x = sen x / cos x.', ecuacion: ['tan 30° = (1/2) ÷ (√3/2) = √3/3 ≈ 0,58'] },
        { estado: { corte: 2 }, texto: 'Con la pared de arriba pasa lo mismo, con los catetos al revés: cot x = cos x / sen x. Es la recíproca de la tangente.', ecuacion: ['cot 30° = (√3/2) ÷ (1/2) = √3', SEP, 'tan 30° · cot 30° = 1'] },
        { estado: { corte: 3 }, texto: 'Los haces también miden algo. El que llega a T mide sec x = 1/cos x; el que llega a Q mide csc x = 1/sen x.', ecuacion: ['sec 30° = 2√3/3 ≈ 1,15', SEP, 'csc 30° = 2'] },
        { estado: { corte: 4 }, texto: 'En 180° el haz va pegado al eje: llega a A, pero nunca a la pared de arriba. cot 180° no existe, y el producto tampoco.', ecuacion: ['cot 180° = −1 ÷ 0', SEP, 'no existe'] },
      ],
    },
    regla: {
      texto: 'Las otras cuatro razones se escriben con seno y coseno. tan x y cot x son identidades por cociente; sec x y csc x, recíprocas del coseno y del seno. Cada par recíproco multiplica 1, pero cada igualdad vale solo en su dominio: donde ningún denominador es 0.',
      ecuacion: [dO('tan'), ' ', X, ' = ', { frac: [['sen ', X], ['cos ', X]] }, SEP, dI('cot'), ' ', X, ' = ', { frac: [['cos ', X], ['sen ', X]] }, SEP, 'sec ', X, ' = ', { frac: ['1', ['cos ', X]] }, SEP, 'csc ', X, ' = ', { frac: ['1', ['sen ', X]] }],
      condicion: 'el denominador no es 0: cos x ≠ 0 para tan y sec; sen x ≠ 0 para cot y csc.',
      voz: 'Todo se escribe con seno y coseno, sin dividir entre 0.',
      dibujo: { pieza: 'trig-ct', datos: lamp(35, { alt: 'La lámpara en 35°: la mancha T a tan x sobre A y la mancha Q a cot x del eje vertical' }), estado: {} },
    },
    mundo: MUNDO2,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelve2(...RES2[((sem % RES2.length) + RES2.length) % RES2.length]) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'Escríbelo con seno y coseno, y mira qué divide.',
      generar(sem) { return sinRepetir([casoRazon2, casoDominio2, casoReduce2][((sem % 3) + 3) % 3], sem, reciprocas); },
    },
  };

  // ======================= Idea 3: otras dos pitagóricas =======================
  // Cambia: el giro x de la lámpara, de 0° a 65°. · Permanece: la pared de la derecha a 1 m. · Progresa: el triángulo O, A,
  // T, de catetos 1 y tan x y lado largo sec x. · Se reserva: la pared de arriba y csc x (la predicción) y dividir entre
  // cos²x (Mira). · Debe verse: que el haz siempre es más largo que la altura de la mancha, y por cuánto.
  const igu = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? '=' : '≈');
  const VL3 = { x: [-1.3, 1.8], y: [-1.3, 2.4] };
  function lamp3(g, o = {}) {
    return lamp(g, Object.assign({ ventana: VL3, paredes: ['x'], secante: true }, o));
  }
  function lectura3(g) {
    const t2 = S(g) ** 2 / C(g) ** 2, s2 = 1 / C(g) ** 2;
    return ['sec²', X, ` ${igu(s2)} ${fx(s2)}`, SEP, 'tan²', X, ` ${igu(t2)} ${fx(t2)}`, SEP, 'resta: 1'];
  }
  const D3 = {
    sec: '1 + tan²x = sec²x, si cos x ≠ 0.',
    csc: '1 + cot²x = csc²x, si sen x ≠ 0.',
    signos: 'La secante tiene el signo del coseno; la cosecante, el del seno.',
  };
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'De la tangente a la secante', enunciado: 'Si tan x = 3/4, ¿cuánto vale sec²x?',
      datos: [D3.sec],
      solucion: [{ texto: 'Se suma 1 al cuadrado de la tangente:', ecuacion: ['sec²x = 1 + 9/16 = 25/16'] }],
      respuesta: ['sec²', X, ' = ', dF('25/16')] },
    { nivel: 1, titulo: 'Una resta fija', enunciado: 'Reduce E = sec²x − tan²x.',
      datos: [D3.sec],
      solucion: [{ texto: 'Si se resta tan²x a los dos lados de la identidad, queda 1:', ecuacion: ['sec²x − tan²x = 1'] },
        { texto: 'Vale donde cos x ≠ 0.' }],
      respuesta: ['E = ', dF('1'), ', con cos x ≠ 0'] },
    { nivel: 1, titulo: 'De la cotangente a la cosecante', enunciado: 'Si cot²x = 8, ¿cuánto vale csc²x?',
      datos: [D3.csc],
      solucion: [{ texto: 'Se suma 1:', ecuacion: ['csc²x = 1 + 8 = 9'] }],
      respuesta: ['csc²', X, ' = ', dF('9')] },
    { nivel: 1, titulo: 'Menos uno', enunciado: 'Reduce E = csc²x − 1.',
      datos: [D3.csc],
      solucion: [{ texto: 'Se resta 1 a los dos lados de 1\u00a0+\u00a0cot²x\u00a0=\u00a0csc²x:', ecuacion: ['csc²x − 1 = cot²x'] },
        { texto: 'Vale donde sen x ≠ 0.' }],
      respuesta: ['E = ', dF('cot²x'), ', con sen x ≠ 0'] },
    { nivel: 1, titulo: 'De la secante a la tangente', enunciado: 'Si sec²x = 5, ¿cuánto vale tan²x?',
      datos: [D3.sec],
      solucion: [{ texto: 'Se despeja el cuadrado de la tangente:', ecuacion: ['tan²x = 5 − 1 = 4'] }],
      respuesta: ['tan²', X, ' = ', dF('4')] },
    { nivel: 2, titulo: 'Secante con signo', enunciado: 'Si tan x = 5/12 y x está en el cuadrante III, ¿cuánto vale sec x?',
      datos: [D3.sec, D3.signos, D1.signos],
      solucion: [{ texto: 'El cuadrado de la secante:', ecuacion: ['sec²x = 1 + 25/144 = 169/144'] },
        { texto: 'Sus raíces son 13/12 y −13/12. En el III el coseno es negativo, y la secante también.' }],
      respuesta: ['sec ', X, ' = ', dF('−13/12')] },
    { nivel: 2, titulo: 'Cosecante con signo', enunciado: 'Si cot x = −4/3 y x está en el cuadrante II, ¿cuánto vale csc x?',
      datos: [D3.csc, D3.signos, D1.signos],
      solucion: [{ texto: 'El cuadrado de la cosecante:', ecuacion: ['csc²x = 1 + 16/9 = 25/9'] },
        { texto: 'Sus raíces son 5/3 y −5/3. En el II el seno es positivo, y la cosecante también.' }],
      respuesta: ['csc ', X, ' = ', dF('5/3')] },
    { nivel: 2, titulo: 'Un producto que se reduce', enunciado: 'Reduce E = (sec²x − 1) · cos²x.',
      datos: [D3.sec, D2.coc],
      solucion: [{ texto: 'El paréntesis es tan²x; después se escribe con seno y coseno:', ecuacion: ['E = tan²x · cos²x = (sen²x\u00a0/\u00a0cos²x) · cos²x =\u00a0sen²x'] }],
      respuesta: ['E = ', dF('sen²x'), ', con cos x ≠ 0'] },
    { nivel: 2, titulo: 'Otro producto', enunciado: 'Reduce E = (1 + cot²x) · sen²x.',
      datos: [D3.csc, D2.rec],
      solucion: [{ texto: 'El paréntesis es csc²x, la recíproca de sen²x:', ecuacion: ['E = csc²x · sen²x = 1'] }],
      respuesta: ['E = ', dF('1'), ', con sen x ≠ 0'] },
    { nivel: 2, titulo: 'Una raíz no exacta', enunciado: 'Si sec x = 3 y x está en el cuadrante IV, ¿cuánto vale tan x?',
      datos: [D3.sec, D1.signos, '√8 = 2√2.'],
      solucion: [{ texto: 'Se despeja el cuadrado de la tangente:', ecuacion: ['tan²x = 9 − 1 = 8'] },
        { texto: 'Su raíz positiva es 2√2. En el IV el seno es negativo y el coseno positivo: la tangente es negativa.' }],
      respuesta: ['tan ', X, ' = ', dF('−2√2')] },
    { nivel: 3, titulo: 'Suma y resta', enunciado: 'Si sec x + tan x = 3, ¿cuánto vale sec x − tan x?',
      alternativas: ['1/3', '3', '−1/3', '−2', '8'],
      datos: [D3.sec, '(a + b)(a − b) = a² − b².'],
      solucion: [{ texto: 'El producto de la suma por la resta es una diferencia de cuadrados, y esa diferencia vale 1:', ecuacion: ['(sec x + tan x)(sec x − tan x) = sec²x − tan²x = 1'] },
        { texto: 'Entonces la resta es el recíproco de 3:', ecuacion: ['sec x − tan x = 1/3'] },
        { texto: '3 cree que la resta da lo mismo que la suma. −1/3 cambia el signo. −2 resta 3 de 1. 8 eleva 3 al cuadrado y le quita 1.' }],
      respuesta: [neg('A'), ': ', dF('1/3')] },
    { nivel: 3, titulo: 'Del cuadrante al coseno', enunciado: 'Si tan x = 2√2 y x está en el cuadrante III, ¿cuánto vale E = 3 cos x?',
      alternativas: ['1', '−1', '−9', '−1/3'],
      datos: [D3.sec, D2.rec, D1.signos],
      solucion: [{ texto: 'La secante sale de la identidad y en el III es negativa:', ecuacion: ['sec²x = 1 + 8 = 9', SEP, 'sec x = −3'] },
        { texto: 'El coseno es su recíproco:', ecuacion: ['cos x = −1/3', SEP, 'E = 3 · (−1/3) = −1'] },
        { texto: '1 olvida el signo del III. −9 multiplica la secante en vez del coseno. −1/3 olvida multiplicar por 3.' }],
      respuesta: [neg('B'), ': ', 'E = ', dF('−1')] },
    { nivel: 3, titulo: 'Cuatro cuadrados', enunciado: 'Reduce E = tan²x − sec²x + csc²x − cot²x.',
      alternativas: ['2', '−2', '0', '1'],
      datos: [D3.sec, D3.csc],
      solucion: [{ texto: 'Se agrupan de dos en dos:', ecuacion: ['tan²x − sec²x = −1', SEP, 'csc²x − cot²x = 1'] },
        { texto: ['Suman 0, con sen x ≠ 0 y cos x ≠ 0. ', neg('A'), ' toma los dos grupos como 1. ', neg('B'), ' los toma como −1. ', neg('D'), ' cuenta solo un grupo.'] }],
      respuesta: [neg('C'), ': ', 'E = ', dF('0')] },
    { nivel: 3, titulo: 'Con la cosecante', enunciado: 'Si csc x − cot x = 1/4, ¿cuánto vale csc x + cot x?',
      alternativas: ['1/4', '−4', '3/4', '4'],
      datos: [D3.csc, '(a + b)(a − b) = a² − b².'],
      solucion: [{ texto: 'El producto de la resta por la suma vale 1:', ecuacion: ['(csc x − cot x)(csc x + cot x) = csc²x − cot²x = 1'] },
        { texto: 'Entonces la suma es el recíproco de 1/4:', ecuacion: ['csc x + cot x = 4'] },
        { texto: '1/4 repite el dato. −4 cambia el signo. 3/4 resta el dato de 1.' }],
      respuesta: [neg('D'), ': ', dF('4')] },
    { nivel: 3, titulo: 'Las dos identidades', enunciado: 'Si tan x = 2, ¿cuánto vale E = sec²x + csc²x?',
      alternativas: ['5', '1', '9/2', '17/4', '25/4'],
      datos: [D3.sec, D3.csc, D2.prod],
      solucion: [{ texto: 'Cada cuadrado sale de su identidad; cot x = 1/2:', ecuacion: ['sec²x = 1 + 4 = 5', SEP, 'csc²x = 1 + 1/4 = 5/4'] },
        { texto: 'Se suman:', ecuacion: ['E = 5 + 5/4 = 25/4'] },
        { texto: '5 olvida la cosecante. 1 confunde estas razones con seno y coseno. 9/2 suma 1 a la tangente y a la cotangente sin elevarlas al cuadrado. 17/4 olvida sumar 1 a cada cuadrado.' }],
      respuesta: [neg('E'), ': ', 'E = ', dF('25/4')] },
  ];
  const MIRA3 = lamp3(60, {
    segmentos: [
      { de: [0, -1.2], a: [0, 2.3], color: 'h', discontinua: true, rotulo: 'haz en 90°', desde: 4 },
    ],
    alt: 'La lámpara en 60°: el triángulo O, A, T de catetos 1 y tan x, y el haz hasta T, que mide sec x; al final, el haz de 90°, paralelo a la pared',
  });
  const MUNDO3 = {
    hecho: 'Una rampa es apenas más larga que su avance',
    figura: FIG_M3,
    parrafos: [
      'En el Perú, la Norma A.120 del Reglamento Nacional de Edificaciones fija cuánto pueden subir las rampas para sillas de ruedas. La pendiente es lo que la rampa sube por cada metro que avanza: es la tangente del ángulo x de la rampa.',
      ['Para saber cuánto mide la superficie inclinada, se multiplica el avance horizontal por la secante, y la secante sale de la tangente:',
        { linea: [dI('sec²'), X, ' = 1 + ', dO('tan²'), X] },
        'Con pendientes chicas, la superficie mide apenas un poco más que el avance.'],
    ],
    pregunta: {
      texto: 'Una rampa con pendiente de 8 % (tan x = 0,08) avanza 6 m en horizontal, y √1,0064 ≈ 1,0032. ¿Cuántos centímetros más que el avance mide su superficie?',
      opciones: [
        { id: 'c', texto: 'Unos 1,9 cm', correcta: true },
        { id: 'lineal', texto: '48 cm', error: 'TRID-LINEAL', siFuera: 'Sumaste la pendiente a 1 sin elevarla al cuadrado: la superficie saldría 6 · 1,08 = 6,48 m, 48 cm más. La secante sale de 1 + 0,08².' },
        { id: 'raiz', texto: 'Unos 3,8 cm', error: 'TRID-SIN-RAIZ', siFuera: 'Usaste sec²x, el cuadrado: 6 · 1,0064 ≈ 6,038 m, unos 3,8 cm más. Falta la raíz: sec x ≈ 1,0032.' },
      ],
      porque: '1 + 0,08² = 1,0064, y su raíz es casi 1,0032. La superficie mide 6 · 1,0032 ≈ 6,019 m: unos 1,9 cm más que el avance.',
    },
    fuente: 'Reglamento Nacional de Edificaciones del Perú, Norma A.120, Accesibilidad (pendientes de rampas).',
  };
  // «Así se resuelve» de la idea 3: la secante desde la tangente y el cuadrante (lista propia).
  const RES3 = [[3, 4, 3], [5, 12, 2], [15, 8, 1], [7, 24, 4], [21, 20, 3], [40, 9, 2], [8, 15, 4], [12, 5, 1]];
  function resuelve3(o, a, q) {
    const h = Math.round(Math.hypot(o, a)), [ss, sc] = SG[q], tT = fr(ss * sc * o, a), sT = fr(sc * h, a);
    return {
      enunciado: ['Si tan ', X, ` = ${tT} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale sec `, X, '?'],
      datos: [D3.sec, D3.signos, D1.signos],
      dibujo: figL(lamp3(((Math.atan2(ss * o, sc * a) * 180 / PI) + 360) % 360, { ventana: { x: VL3.x, y: [Math.min(VL3.y[0], ss * sc * o / a - 0.4), Math.max(VL3.y[1], ss * sc * o / a + 0.4)] }, secante: '?', rotT: tT, alt: `La lámpara girada al cuadrante ${ROM[q]}: uno de sus dos haces llega a la pared en T, a ${tT} sobre A; el largo del haz está marcado con «?»` })),
      pasos: [
        { tipo: 'pide', texto: ['Piden la secante: el largo del haz hasta la pared, con el signo del coseno.'] },
        { tipo: 'datos', texto: [`La tangente vale ${tT} y el giro cae en el cuadrante ${ROM[q]}.`] },
        { tipo: 'regla', texto: ['La identidad junta la tangente y la secante:'], ecuacion: ['sec²', X, ' = 1 + tan²', X] },
        { tipo: 'cuentas', texto: ['Se reemplaza y se saca la raíz:'], ecuacion: [`sec²x = 1 + ${o * o}/${a * a} = ${h * h}/${a * a}`, SEP, `sec x = ${h}/${a} o sec x = −${h}/${a}`] },
        { tipo: 'sentido', texto: [`En el cuadrante ${ROM[q]} el coseno es ${signoTxt(sc)}, y la secante tiene su signo.`] },
      ],
      respuesta: ['sec ', X, ' = ', dF(sT)],
    };
  }
  // ---------- «Ahora tú» de la idea 3 ----------
  // A: la secante (o la cosecante) desde la tangente (o la cotangente). Errores: TR12, TRID-SIN-RAIZ, TRID-LINEAL, TRPN-INVERSA.
  function casoSec3(rr) {
    const [o, a] = rr.uno([[3, 4], [4, 3], [5, 12], [12, 5], [8, 15], [15, 8], [7, 24], [20, 21]]), h = Math.round(Math.hypot(o, a));
    const q = rr.ent(1, 4), [ss, sc] = SG[q], conTan = rr.uno([true, false]);
    const fd = conTan ? 'tan' : 'cot', fp = conTan ? 'sec' : 'csc', sp = conTan ? sc : ss;
    const dato = fr(ss * sc * o, a), ok = fr(sp * h, a);
    return {
      pregunta: [`Si ${fd} `, X, ` = ${dato} y `, X, ` está en el cuadrante ${ROM[q]}, ¿cuánto vale ${fp} `, X, '?'],
      datos: [conTan ? D3.sec : D3.csc, D3.signos, D1.signos],
      opciones: opcionesIF(ok, [
        { id: 'signo', texto: fr(-sp * h, a), error: 'TR12', siFuera: `El tamaño, ${h}/${a}, está bien. En el cuadrante ${ROM[q]} el ${conTan ? 'coseno' : 'seno'} es ${signoTxt(sp)}, y la ${fp === 'sec' ? 'secante' : 'cosecante'} lleva su signo.` },
        { id: 'raiz', texto: fr(sp * h * h, a * a), error: 'TRID-SIN-RAIZ', siFuera: `${h * h}/${a * a} es ${fp}²x. Falta sacar la raíz.` },
        { id: 'lineal', texto: fr(sp * (a + o), a), error: 'TRID-LINEAL', siFuera: `Sumaste 1 al tamaño de la ${conTan ? 'tangente' : 'cotangente'} sin elevarla al cuadrado. La identidad usa ${fd}²x.` },
        { id: 'inv', texto: fr(sp * a, h), error: 'TRPN-INVERSA', siFuera: `${a}/${h} es la recíproca: el ${conTan ? 'coseno' : 'seno'}. Se pide la ${fp === 'sec' ? 'secante' : 'cosecante'}.` },
      ]),
      solucion: { texto: `${fp}²x = 1 + ${o * o}/${a * a} = ${h * h}/${a * a}; el signo es el del ${conTan ? 'coseno' : 'seno'} en el ${ROM[q]}.`, ecuacion: [`${fp} `, X, ' = ', dF(ok)] },
    };
  }
  // B: reducir con las dos identidades nuevas. Errores: TR11, TRID-PITAG, TRID-CANCELA, TRPN-INVERSA.
  const PISTA = {
    TR11: 'Se cambió el seno por el coseno, o la tangente por la cotangente.',
    'TRID-PITAG': 'Se usó la identidad al revés: sec²x − 1 es tan²x, y csc²x − 1 es cot²x.',
    'TRID-CANCELA': 'Falta cancelar o falta un factor.',
    'TRPN-INVERSA': 'Ese es el recíproco del resultado.',
    'TRID-RESTA': 'Falta uno de los términos.',
    'TRID-SUMA-POTENCIA': 'Sumar dos iguales los duplica; no los eleva al cuadrado.',
    'TRID-PRODUCTO-UNO': 'Da 1 el producto de dos recíprocas; aquí no lo son.',
    TR16: 'Falta el término doble: (a ± b)² no es a² + b².',
    'TRID-SIN-DOBLE': 'Falta el 2 del término doble.',
    'TRID-SIGNO-DOBLE': 'El término doble cambió de signo.',
    'TRID-CUARTAS': 'Las cuartas se factorizan como diferencia o suma de cuadrados de sen²x y cos²x.',
  };
  const RED3 = [
    ['(sec²x − 1) · cos²x', 'sen²x', 'tan²x · cos²x', [['cos²x', 'TR11'], ['1', 'TRID-PITAG'], ['tan²x', 'TRID-CANCELA']], 'c'],
    ['(csc²x − 1) · sen²x', 'cos²x', 'cot²x · sen²x', [['sen²x', 'TR11'], ['1', 'TRID-PITAG'], ['cot²x', 'TRID-CANCELA']], 's'],
    ['(1 + tan²x) · cos²x', '1', 'sec²x · cos²x', [['sen²x', 'TR11'], ['sec²x', 'TRID-CANCELA'], ['tan²x', 'TRID-RESTA']], 'c'],
    ['(1 + cot²x) · sen²x', '1', 'csc²x · sen²x', [['cos²x', 'TR11'], ['csc²x', 'TRID-CANCELA'], ['cot²x', 'TRID-RESTA']], 's'],
    ['(sec²x − 1) ÷ tan x', 'tan x', 'tan²x ÷ tan x', [['1', 'TRID-PITAG'], ['cot x', 'TRPN-INVERSA'], ['sec x', 'TRID-CANCELA']], 'sc'],
    ['(csc²x − 1) ÷ cot x', 'cot x', 'cot²x ÷ cot x', [['1', 'TRID-PITAG'], ['tan x', 'TRPN-INVERSA'], ['csc x', 'TRID-CANCELA']], 'sc'],
    ['tan²x · csc²x', 'sec²x', '(sen²x / cos²x) · (1 / sen²x)', [['cos²x', 'TRPN-INVERSA'], ['1', 'TRID-PRODUCTO-UNO'], ['csc²x', 'TRID-CANCELA']], 'sc'],
    ['sec²x − tan²x + csc²x − cot²x', '2', '1 + 1', [['0', 'TRID-PITAG'], ['1', 'TRID-RESTA'], ['−2', 'TRID-PITAG']], 'sc'],
  ];
  function casoReduceCon(rr, tabla, datos) {
    const [e, ok, des, dis, k] = rr.uno(tabla);
    return {
      pregunta: [`Reduce E = ${e}.`],
      datos,
      opciones: opcionesIF(ok, dis.map(([t, code], i) => ({ id: `d${i}`, texto: t, error: code, siFuera: `${PISTA[code]} E = ${des} = ${ok}.` }))),
      solucion: { texto: `E = ${des}${k ? `, con ${COND[k]}` : ''}.`, ecuacion: ['E = ', dF(ok)] },
    };
  }
  const casoReduce3 = rr => casoReduceCon(rr, RED3, [D3.sec, D3.csc, D2.coc]);
  // C: la pareja suma–resta. Errores: TRID-IGUALES, TR12, TRID-LINEAL.
  const MS3 = [[2, 1], [3, 1], [4, 1], [3, 2], [5, 2], [5, 3], [4, 3], [7, 2], [1, 2], [2, 5]];
  function casoPareja3(rr) {
    const [p, q] = rr.uno(MS3), m = R(p, q), inv = rD(R(1), m), sec = rr.uno([true, false]), suma = rr.uno([true, false]);
    const [f, g] = sec ? ['sec', 'tan'] : ['csc', 'cot'];
    const dado = `${f} x ${suma ? '+' : '−'} ${g} x`, pide = `${f} x ${suma ? '−' : '+'} ${g} x`;
    return {
      pregunta: [`Si ${dado} = ${rT(m)}, ¿cuánto vale ${pide}?`],
      datos: [sec ? D3.sec : D3.csc, '(a + b)(a − b) = a² − b².'],
      opciones: opcionesIF(rT(inv), [
        { id: 'igual', texto: rT(m), error: 'TRID-IGUALES', siFuera: `La suma y la resta no valen lo mismo: su producto es ${f}²x − ${g}²x = 1.` },
        { id: 'signo', texto: rT(R(-inv[0], inv[1])), error: 'TR12', siFuera: `El producto de las dos vale 1, positivo: la otra tiene el mismo signo que ${rT(m)}.` },
        { id: 'lineal', texto: rT(rR(R(1), m)), error: 'TRID-LINEAL', siFuera: 'Restaste el dato de 1. Las dos se multiplican, no se suman: su producto es 1.' },
      ]),
      solucion: { texto: `(${dado})(${pide}) = ${f}²x − ${g}²x = 1, así que ${pide} es el recíproco de ${rT(m)}.`, ecuacion: [pide, ' = ', dF(rT(inv))] },
    };
  }

  const otrasPitagoricas = {
    id: 'otras-pitagoricas',
    titulo: 'Otras dos pitagóricas',
    pregunta: '¿Qué relación hay entre la mancha en la pared y el largo del haz?',
    temas: ['Identidades pitagóricas'],
    pieza: 'trig-ct',
    aprendizaje: '1 + tan²x = sec²x y 1 + cot²x = csc²x salen de Pitágoras o de dividir la primera; cada una pide su denominador distinto de 0.',
    actividad: 'Girar una lámpara frente a una pared y medir su haz.',
    lee: {
      tarjetas: [
        { titulo: 'El haz hasta la pared', texto: ['La lámpara vuelve, ahora solo con la pared de la derecha, a 1 m. El haz que gira un ángulo ', X, ' llega a la mancha T. La mancha está a tan x sobre el pie A, y el haz mide sec x.'],
          pieza: 'trig-ct', dibujo: { datos: lamp3(30), estado: {} } },
        { titulo: 'Otro triángulo', texto: 'El centro O, el pie A y la mancha T forman un triángulo rectángulo: un cateto mide 1, el otro mide tan x y el lado largo es el haz.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la lámpara. Abajo ves los cuadrados del haz y de la altura de T: compara su diferencia en cada giro.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Gira la lámpara entre 0° y 65°. El haz turquesa mide sec x; la altura naranja de T, tan x.',
      mision: {
        texto: 'Gira hasta que el haz mida el doble que la distancia a la pared.',
        logrado: val => Math.abs(Math.abs(1 / C(val.x)) - 2) < 1e-9,
        bien: 'Listo: en 60°, sec x = 2 y tan x = √3. 4 − 3 = 1.',
      },
      voz: '¿Cuánto más largo es el cuadrado del haz?',
      leyenda: [
        { s: X, t: 'el giro de la lámpara' },
        { s: dI('sec x'), t: 'el largo del haz hasta T' },
        { s: dO('tan x'), t: 'la altura de T sobre A' },
        { s: '1', t: 'la distancia de O a la pared' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 65, paso: 5, inicio: 20, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: lamp3(val.x), estado: {} }),
      lectura: val => lectura3(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora se mira la pared de arriba: el haz hasta Q mide csc x y Q se corre cot x del eje vertical. ¿Cuánto vale csc²x − cot²x?',
      datos: ['La pared de arriba también está a 1 m de O.', 'El haz hasta Q es el lado largo del triángulo.'],
      voz: 'Es el mismo dibujo, con la pared girada.',
      opciones: [
        { id: 'c', texto: '1, en todo giro donde existan', correcta: true },
        { id: 'orden', texto: '−1', error: 'TRID-ORDEN', siFuera: 'Sería −1 si se restara al revés, cot²x − csc²x. El haz es el lado largo: su cuadrado es el mayor.' },
        { id: 'iguales', texto: '0', error: 'TRID-IGUALES', siFuera: 'El haz y el corrimiento de Q no miden lo mismo: entre los dos está el cateto de 1 m.' },
        { id: 'cambia', texto: 'Cambia con el giro', error: 'TRID-CAMBIA', siFuera: 'Cada uno cambia, pero el cateto que va de O a la pared sigue midiendo 1. Por Pitágoras, la diferencia es 1.' },
      ],
      dibujo: { datos: lamp(35, { ventana: VL3, paredes: ['y'], uno: false, cosec: true, alt: 'La lámpara en 35° frente a la pared de arriba, a 1 m: la mancha Q se corre cot x del eje vertical' }), estado: {} },
      revelar: { datos: lamp(35, { ventana: VL3, paredes: ['y'], cosec: true, segmentos: [{ de: [0, 0], a: [0, 1], grosor: 'contorno' }], rotulos: [{ x: -0.1, y: 0.5, texto: '1', ancla: 'end' }], alt: 'El triángulo de la pared de arriba: catetos 1 y cot x, lado largo csc x' }), estado: {} },
      coincide: 'Coincide: el triángulo de arriba tiene un cateto de 1, y la resta de cuadrados es 1.',
      noCoincide: 'Revisemos: el haz hasta Q es el lado largo, y el cateto vertical mide 1. La resta da 1.',
    },
    mira: {
      haz: ['Comprueba en 60°', 'Divide entre cos²x', 'Busca dónde no vale'],
      pieza: 'trig-ct',
      datos: MIRA3,
      voz: 'Primero Pitágoras en la pared; después, sin pared.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el triángulo O, A, T, los catetos miden 1 y tan x, y el lado largo, el haz, mide sec x. Por Pitágoras:', ecuacion: ['1 + ', dO('tan²'), X, ' = ', dI('sec²'), X] },
        { estado: { corte: 2 }, texto: 'En 60°, la mancha está a √3 sobre A y el haz mide 2.', ecuacion: ['1 + (√3)² = 1 + 3 = 4 = 2²'] },
        { estado: { corte: 3 }, texto: 'Lo mismo sale sin la pared: se dividen término a término los dos lados de sen²x + cos²x = 1 entre cos²x.', ecuacion: ['sen²x / cos²x + cos²x / cos²x = 1 / cos²x', SEP, 'tan²x + 1 = sec²x'] },
        { estado: { corte: 4 }, texto: 'Dividir entre cos²x pide cos x ≠ 0. En 90° el haz corre paralelo a la pared: no hay T. Esa es la restricción de la identidad.', ecuacion: ['cos 90° = 0', SEP, 'tan 90° y sec 90° no existen'] },
      ],
    },
    regla: {
      texto: 'Si se dividen término a término los dos lados de sen²x + cos²x = 1 entre cos²x, sale 1 + tan²x = sec²x. Si se dividen entre sen²x, sale 1 + cot²x = csc²x. Cada una lleva la restricción de lo que se dividió. En 60°, la mancha está a √3 sobre A y el haz mide 2.',
      ecuacion: ['1 + ', dO('tan²'), X, ' = ', dI('sec²'), X, SEP, '1 + cot²', X, ' = csc²', X, SEP, 'en 60°: 1 + (√3)² = 2²'],
      condicion: 'cos x ≠ 0 en la primera y sen x ≠ 0 en la segunda.',
      voz: 'Una pitagórica por pared: el haz es el lado largo.',
      dibujo: { pieza: 'trig-ct', datos: lamp3(60, { alt: 'La lámpara en 60°: catetos 1 y tan x = √3, haz sec x = 2' }), estado: {} },
    },
    mundo: MUNDO3,
    resuelve: { pieza: 'trig-ct', generar: sem => resuelve3(...RES3[((sem % RES3.length) + RES3.length) % RES3.length]) },
    ahoraTu: {
      pieza: 'trig-ct',
      voz: 'Elige la pitagórica que junta las dos razones.',
      generar(sem) { return sinRepetir([casoSec3, casoReduce3, casoPareja3][((sem % 3) + 3) % 3], sem, otrasPitagoricas); },
    },
  };

  // ======================= Idea 4: demostrar no es probar valores =======================
  // Cambia: el giro x de la canastilla, de 0° a 345°. · Permanece: dos fichas con dos expresiones. · Progresa: la
  // comparación giro por giro; las fichas coinciden salvo donde una no existe. · Se reserva: la igualdad de Ana, que pasa
  // dos pruebas y no es identidad (la predicción), y la transformación (Mira). · Debe verse: que probar giros no basta.
  const izq4 = g => (Math.abs(S(g)) < 1e-12 ? null : (1 - C(g) ** 2) / S(g));
  function rueda4(g, o = {}) {
    return RUEDA({ objeto: { tipo: 'rueda', r: 1, cabina: g }, arcos: g ? [giro(g)] : [],
      segmentos: Math.abs(S(g)) > 1e-9 ? [{ de: [C(g), 0], a: [C(g), S(g)], color: 'o', rotulo: 'sen x' }] : [],
      puntos: [P_(g, { rotulo: `P: ${g}°` })].concat(o.puntos || []),
      alt: o.alt || `Rueda de la fortuna de radio 1 con la canastilla P en ${g}°; un trazo naranja marca su altura, sen x` });
  }
  function lectura4(g) {
    const l = izq4(g), r = S(g);
    const der = ['ficha derecha: sen ', X, ` ${igu(r)} ${fx(r)}`];
    if (l === null) return ['ficha izquierda: 0 ÷ 0, no existe', SEP, ...der];
    return [`ficha izquierda ${igu(l)} ${fx(l)}`, SEP, ...der];
  }
  const D4 = {
    dem: 'Para demostrar una identidad se transforma un lado, con identidades ya probadas, hasta llegar al otro.',
    contra: 'Un contraejemplo es un giro donde los dos lados existen y dan distinto.',
    dom: 'Al simplificar, los giros excluidos siguen excluidos.',
  };
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Una cancelación', enunciado: 'Simplifica E = sen²x ÷ sen x.',
      datos: [D4.dom],
      solucion: [{ texto: 'Se cancela un sen x de arriba y de abajo:', ecuacion: ['E = sen x'] },
        { texto: 'E divide entre sen x: en 0° y 180° no existe, y eso no cambia al simplificar.' }],
      respuesta: ['E = ', dF('sen x'), ', con sen x ≠ 0'] },
    { nivel: 1, titulo: '¿Es identidad?', enunciado: '¿Es una identidad tan x = sen x?',
      datos: [D4.contra, 'tan 45° = 1 y sen 45° = √2/2 ≈ 0,71.'],
      solucion: [{ texto: 'En 45° los dos lados existen y dan distinto: 1 frente a 0,71. Ese giro es un contraejemplo.' }],
      respuesta: [dF('No'), ': 45° es un contraejemplo'] },
    { nivel: 1, titulo: 'Buscar el contraejemplo', enunciado: '¿Cuál de estos giros es un contraejemplo de cos x = 1 − sen x: 0°, 90° o 180°?',
      datos: [D4.contra, 'sen 0° = 0 y cos 0° = 1; sen 90° = 1 y cos 90° = 0.', 'sen 180° = 0 y cos 180° = −1.'],
      solucion: [{ texto: 'En 0° y en 90° se cumple: 1 = 1 − 0 y 0 = 1 − 1. En 180° no: el lado izquierdo es −1 y el derecho es 1.' }],
      respuesta: [dH('180°')] },
    { nivel: 1, titulo: 'Con la pitagórica', enunciado: 'Simplifica E = (1 − sen²x) ÷ cos x.',
      datos: [D1.pit, D4.dom],
      solucion: [{ texto: 'El numerador es cos²x; se cancela un cos x:', ecuacion: ['E = cos²x ÷ cos x = cos x'] },
        { texto: 'Sigue fuera donde cos x = 0: 90° y 270°.' }],
      respuesta: ['E = ', dF('cos x'), ', con cos x ≠ 0'] },
    { nivel: 1, titulo: 'Con un cociente', enunciado: 'Simplifica E = cos x · tan x.',
      datos: [D2.coc, D4.dom],
      solucion: [{ texto: 'Se escribe la tangente como cociente y se cancela:', ecuacion: ['E = cos x · (sen x / cos x) = sen x'] }],
      respuesta: ['E = ', dF('sen x'), ', con cos x ≠ 0'] },
    { nivel: 2, titulo: 'Demostrar con secante', enunciado: 'Demuestra que (sec x − cos x) · cot x = sen x.',
      datos: [D4.dem, D2.coc, D2.rec, D1.pit],
      solucion: [{ texto: 'Se pasa el paréntesis a un solo cociente:', ecuacion: ['sec x − cos x = (1 − cos²x) / cos x = sen²x / cos x'] },
        { texto: 'Se multiplica por cot x = cos x / sen x y se cancela:', ecuacion: ['(sen²x / cos x) · (cos x / sen x) = sen x'] }],
      respuesta: ['Llega a ', dF('sen x'), ', con sen x ≠ 0 y cos x ≠ 0'] },
    { nivel: 2, titulo: 'Demostrar con cosecante', enunciado: 'Demuestra que (csc x − sen x) · tan x = cos x.',
      datos: [D4.dem, D2.coc, D2.rec, D1.pit],
      solucion: [{ texto: 'Se pasa el paréntesis a un solo cociente:', ecuacion: ['csc x − sen x = (1 − sen²x) / sen x = cos²x / sen x'] },
        { texto: 'Se multiplica por tan x = sen x / cos x y se cancela:', ecuacion: ['(cos²x / sen x) · (sen x / cos x) = cos x'] }],
      respuesta: ['Llega a ', dF('cos x'), ', con sen x ≠ 0 y cos x ≠ 0'] },
    { nivel: 2, titulo: 'Dos pitagóricas', enunciado: 'Simplifica E = (1 − cos²x)(1 + cot²x).',
      datos: [D1.pit, D3.csc, D2.rec],
      solucion: [{ texto: 'Cada paréntesis es un cuadrado conocido:', ecuacion: ['E = sen²x · csc²x = 1'] },
        { texto: 'csc x pide sen x ≠ 0: en 0° y 180° la expresión no existe.' }],
      respuesta: ['E = ', dF('1'), ', con sen x ≠ 0'] },
    { nivel: 2, titulo: 'Una resta', enunciado: 'Simplifica E = sec x − sen x · tan x.',
      datos: [D2.coc, D2.rec, D1.pit],
      solucion: [{ texto: 'Todo sobre cos x:', ecuacion: ['E = 1 / cos x − sen²x / cos x = (1 − sen²x) / cos x'] },
        { texto: 'El numerador es cos²x:', ecuacion: ['E = cos²x / cos x = cos x'] }],
      respuesta: ['E = ', dF('cos x'), ', con cos x ≠ 0'] },
    { nivel: 2, titulo: 'Donde no vale', enunciado: '¿En qué giros de [0°; 360°⟩ no vale (1 − cos²x) ÷ sen x = sen x?',
      datos: [D4.dom, D2.cero],
      solucion: [{ texto: 'La transformación es correcta, pero el lado izquierdo divide entre sen x. Donde sen x = 0 no existe, aunque el derecho sí.' }],
      respuesta: [dH('0°'), ' y ', dH('180°')] },
    { nivel: 3, titulo: '¿Cuál es identidad?', enunciado: '¿Cuál de estas igualdades es una identidad?',
      alternativas: ['csc x · tan x = sec x', 'sen x + cos x = 1', 'tan x + 1 = sec x', 'sen²x − cos²x = 1'],
      datos: [D4.contra, D2.coc, D2.rec],
      solucion: [{ texto: 'csc x · tan x = (1 / sen x) · (sen x / cos x) = 1 / cos x = sec x, con sen x ≠ 0 y cos x ≠ 0.' },
        { texto: [neg('B'), ' falla en 45°: √2/2 + √2/2 = √2. ', neg('C'), ' falla en 45°: 1 + 1 = 2 y sec 45° = √2. ', neg('D'), ' falla en 0°: 0 − 1 = −1.'] }],
      respuesta: [neg('A'), ': ', dF('csc x · tan x = sec x')] },
    { nivel: 3, titulo: 'Tangente y cotangente', enunciado: 'Simplifica E = (tan x + cot x) · sen x · cos x.',
      alternativas: ['sen x cos x', '1', '2 sen x cos x', 'sen²x'],
      datos: [D2.coc, D1.pit],
      solucion: [{ texto: 'Se suman los cocientes con denominador sen x · cos x:', ecuacion: ['tan x + cot x = (sen²x\u00a0+\u00a0cos²x)\u00a0/\u00a0(sen\u00a0x\u00a0cos\u00a0x) = 1\u00a0/\u00a0(sen\u00a0x\u00a0cos\u00a0x)'] },
        { texto: 'Al multiplicar por sen x cos x queda 1, con sen x ≠ 0 y cos x ≠ 0.' },
        { texto: [neg('A'), ' toma tan x + cot x como 1. ', neg('C'), ' la toma como 2, su valor en 45°. ', neg('D'), ' multiplica solo la tangente: tan x · sen x cos x = sen²x.'] }],
      respuesta: [neg('B'), ': ', 'E = ', dF('1')] },
    { nivel: 3, titulo: 'Un contraejemplo', enunciado: '¿Cuál de estos giros es un contraejemplo de (sen x + cos x)² = 1?',
      alternativas: ['0°', '90°', '45°', '180°'],
      datos: [D4.contra, 'sen 0° = 0 y cos 0° = 1; sen 45° = cos 45° = √2/2.', 'sen 90° = 1 y cos 90° = 0; sen 180° = 0 y cos 180° = −1.'],
      solucion: [{ texto: 'En 45°: (√2/2 + √2/2)² = (√2)² = 2, y no 1.' },
        { texto: 'En 0°, 90° y 180° uno de los dos vale 0 y el otro vale ±1: el cuadrado da 1. Pasar esas pruebas no la hace identidad.' }],
      respuesta: [neg('C'), ': ', dH('45°')] },
    { nivel: 3, titulo: 'Secante por coseno', enunciado: 'Simplifica E = (1 + tan²x)(1 − sen²x).',
      alternativas: ['sec²x', 'cos²x', 'tan²x', '1'],
      datos: [D3.sec, D1.pit, D2.rec],
      solucion: [{ texto: 'Cada paréntesis es un cuadrado conocido:', ecuacion: ['E = sec²x · cos²x = 1'] },
        { texto: ['Vale con cos x ≠ 0. ', neg('A'), ' se queda en el primer paréntesis. ', neg('B'), ' se queda en el segundo. ', neg('C'), ' toma 1 + tan²x como tan²x.'] }],
      respuesta: [neg('D'), ': ', 'E = ', dF('1')] },
    { nivel: 3, titulo: 'El error de Pedro', enunciado: 'Pedro simplificó E = (sen x · cos x) ÷ sen x y escribió «E = cos x para todo x». ¿Qué le faltó?',
      alternativas: ['Nada: vale para todo x', 'E es sen x, no cos x', 'E vale 1', 'Decir que E no existe en 90° ni en 270°', 'Decir que E no existe en 0° ni en 180°'],
      datos: [D4.dom, D2.cero],
      solucion: [{ texto: 'La cancelación está bien: E = cos x. Pero E divide entre sen x, que vale 0 en 0° y 180°. Ahí E no existe, aunque cos x sí.' },
        { texto: [neg('A'), ' olvida que el dominio no crece. ', neg('B'), ' cancela el factor equivocado. ', neg('C'), ' cancela los dos factores. ', neg('D'), ' mira los ceros del coseno, pero el denominador es sen x.'] }],
      respuesta: [neg('E'), ': ', dF('E no existe en 0° ni en 180°')] },
  ];
  const TRI4 = triangulo(45, { avance: { rotulo: '√2/2', desde: 1, hasta: 1 }, altura: { rotulo: '√2/2', desde: 1, hasta: 1 }, radio: { desde: 1, hasta: 1 } });
  const MIRA4 = RUEDA({
    objeto: { tipo: 'rueda', r: 1 },
    arcos: [giro(45, { desde: 1, hasta: 1 }), giro(30, { desde: 2, hasta: 2 })],
    rotulos: TRI4.rotulos,
    segmentos: [
      ...TRI4,
      { de: [C(30), 0], a: [C(30), S(30)], color: 'o', rotulo: 'sen x', desde: 2, hasta: 2 },
    ],
    puntos: [P_(45, { desde: 1, hasta: 1 }), P_(30, { desde: 2, hasta: 2 }),
      { x: 1, y: 0, color: 'h', abierto: true, rotulo: '0°', lado: 'ne', desde: 3 }, { x: -1, y: 0, color: 'h', abierto: true, rotulo: '180°', lado: 'no', desde: 3 }],
    alt: 'La canastilla en 45°, con altura y avance de √2/2; después en 30°, con su altura; al final, dos huecos en 0° y en 180°, donde el lado izquierdo no existe',
  });
  const MUNDO4 = {
    hecho: 'Dos siglos de casos y un solo contraejemplo',
    parrafos: [
      'En 1769, Leonhard Euler conjeturó que, para que una suma de quintas potencias diera otra quinta potencia, hacían falta al menos cinco sumandos. Durante casi dos siglos, nadie encontró un caso que la contradijera.',
      ['En 1966, los matemáticos Lander y Parkin buscaron con una computadora y hallaron cuatro quintas potencias cuya suma es otra:',
        { linea: [{ sup: ['27', '5'] }, ' + ', { sup: ['84', '5'] }, ' + ', { sup: ['110', '5'] }, ' + ', { sup: ['133', '5'] }, ' = ', { sup: ['144', '5'] }] },
        'Ese único caso bastó para refutar la conjetura, y el artículo que lo cuenta ocupa una sola página.'],
    ],
    pregunta: {
      texto: '¿Qué hizo falta para refutar la conjetura de Euler?',
      opciones: [
        { id: 'c', texto: 'Un solo caso que la contradijera', correcta: true },
        { id: 'todos', texto: 'Probar que fallaba en todos los casos', error: 'TRID-TODOS', siFuera: 'Para refutar no hace falta que falle siempre: basta un caso donde no se cumple.' },
        { id: 'muchos', texto: 'Muchos casos que la cumplieran', error: 'TRID-MUESTREO', siFuera: 'Los casos que la cumplen no la demuestran ni la refutan: casi dos siglos de casos así no bastaron.' },
      ],
      porque: 'Una afirmación general cae con un contraejemplo. La de Euler cayó con una sola suma, la de 1966.',
    },
    fuente: 'L. J. Lander y T. R. Parkin (1966), «Counterexample to Euler’s conjecture on sums of like powers», Bull. AMS 72, p. 1079.',
  };
  // «Así se resuelve» de la idea 4: reducir y anotar el dominio (lista propia).
  const RES4 = [
    ['(1 − sen²x) · sec x', ['cos²x · (1 / cos x)', 'cos x'], 'cos x', 'cos x ≠ 0', g => (1 - S(g) ** 2) / C(g), C],
    ['(1 − cos²x) · csc x', ['sen²x · (1 / sen x)', 'sen x'], 'sen x', 'sen x ≠ 0', g => (1 - C(g) ** 2) / S(g), S],
    ['tan x · cos x + sen x', ['(sen x / cos x) · cos x + sen x', 'sen x + sen x'], '2 sen x', 'cos x ≠ 0', g => S(g) / C(g) * C(g) + S(g), g => 2 * S(g)],
    ['cot x · sen x + cos x', ['(cos x / sen x) · sen x + cos x', 'cos x + cos x'], '2 cos x', 'sen x ≠ 0', g => C(g) / S(g) * S(g) + C(g), g => 2 * C(g)],
    ['sec x · cos x − sen²x', ['1 − sen²x'], 'cos²x', 'cos x ≠ 0', g => 1 / C(g) * C(g) - S(g) ** 2, g => C(g) ** 2],
    ['csc x · sen x − cos²x', ['1 − cos²x'], 'sen²x', 'sen x ≠ 0', g => 1 / S(g) * S(g) - C(g) ** 2, g => S(g) ** 2],
    ['tan x · cot x + tan²x', ['1 + tan²x'], 'sec²x', 'sen x ≠ 0 y cos x ≠ 0', g => 1 + (S(g) / C(g)) ** 2, g => 1 / C(g) ** 2],
    ['sen x · csc x + cot²x', ['1 + cot²x'], 'csc²x', 'sen x ≠ 0', g => 1 + (C(g) / S(g)) ** 2, g => 1 / S(g) ** 2],
  ];
  function resuelve4(e, cadena, ok, cond, f, g) {
    const v1 = f(60), v2 = g(60);
    return {
      enunciado: [`Simplifica E = ${e} y di dónde vale.`],
      datos: [D4.dem, D4.dom, D2.coc, D2.rec],
      dibujo: figR(rueda4(60, { alt: 'Rueda de la fortuna con la canastilla en 60°' })),
      pasos: [
        { tipo: 'pide', texto: ['Piden escribir E con una sola razón y anotar los giros donde no existe.'] },
        { tipo: 'datos', texto: [`E = ${e}. ${cond.includes('y') ? 'Usa razones que dividen entre sen x y entre cos x.' : `Usa una razón que divide entre ${cond.replace(' ≠ 0', '')}.`}`] },
        { tipo: 'regla', texto: ['Se pasa todo a seno y coseno y se usan identidades ya probadas, sin probar giros.'] },
        { tipo: 'cuentas', texto: ['La cadena de igualdades:'], ecuacion: ['E = ', cadena.join(' = '), ' = ', dF(ok)] },
        { tipo: 'sentido', texto: [`Un control en 60°: E ${igu(v1)} ${fx(v1)} y ${ok} ${igu(v2)} ${fx(v2)}. El control no demuestra nada; la cadena, sí. Vale con ${cond}.`] },
      ],
      respuesta: ['E = ', dF(ok), `, con ${cond}`],
    };
  }
  // ---------- «Ahora tú» de la idea 4 ----------
  const RED4 = [
    ['(1 − cos²x) ÷ sen x', 'sen x', 'sen²x ÷ sen x', [['sen²x', 'TRID-CANCELA'], ['cos x', 'TR11'], ['csc x', 'TRPN-INVERSA']], 's'],
    ['(1 − sen²x) ÷ cos x', 'cos x', 'cos²x ÷ cos x', [['cos²x', 'TRID-CANCELA'], ['sen x', 'TR11'], ['sec x', 'TRPN-INVERSA']], 'c'],
    ['(1 − sen²x) · sec x', 'cos x', 'cos²x · (1 / cos x)', [['sen x', 'TR11'], ['sec x', 'TRPN-INVERSA'], ['cos²x', 'TRID-CANCELA']], 'c'],
    ['sec x − sen x · tan x', 'cos x', '(1 − sen²x) / cos x', [['sec x', 'TRID-RESTA'], ['sen x', 'TR11'], ['1', 'TRID-PITAG']], 'c'],
    ['csc x − cos x · cot x', 'sen x', '(1 − cos²x) / sen x', [['csc x', 'TRID-RESTA'], ['cos x', 'TR11'], ['1', 'TRID-PITAG']], 's'],
    ['tan x · cos x + sen x', '2 sen x', 'sen x + sen x', [['sen x', 'TRID-RESTA'], ['sen²x', 'TRID-SUMA-POTENCIA'], ['2 cos x', 'TR11']], 'c'],
    ['cot x · sen x + cos x', '2 cos x', 'cos x + cos x', [['cos x', 'TRID-RESTA'], ['cos²x', 'TRID-SUMA-POTENCIA'], ['2 sen x', 'TR11']], 's'],
    ['(1 + tan²x)(1 − sen²x)', '1', 'sec²x · cos²x', [['sec²x', 'TRID-CANCELA'], ['cos²x', 'TRID-RESTA'], ['tan²x', 'TRID-PITAG']], 'c'],
    ['(1 + cot²x)(1 − cos²x)', '1', 'csc²x · sen²x', [['csc²x', 'TRID-CANCELA'], ['sen²x', 'TRID-RESTA'], ['cot²x', 'TRID-PITAG']], 's'],
  ];
  const casoReduce4 = rr => {
    const c = casoReduceCon(rr, RED4, [D4.dom, D1.pit, D2.coc, D2.rec]);
    c.pregunta = [c.pregunta[0].replace('Reduce', 'Simplifica')];
    return c;
  };
  // B: cuál no es identidad. Las verdaderas valen en su dominio; la falsa trae su contraejemplo.
  const VERDADERAS = ['tan x · cot x = 1', 'sec²x − tan²x = 1', 'sen x · csc x = 1', '1 − cos²x = sen²x', 'cos x · tan x = sen x', 'csc²x = 1 + cot²x', 'cos x · sec x = 1', 'sen²x + cos²x = 1'];
  const FALSAS = [
    ['sen x + cos x = 1', 'en 45°: √2/2 + √2/2 = √2'], ['tan x + cot x = 1', 'en 45°: 1 + 1 = 2'], ['sen²x − cos²x = 1', 'en 0°: 0 − 1 = −1'],
    ['1 + tan x = sec x', 'en 45°: 1 + 1 = 2, y sec 45° = √2'], ['(sen x + cos x)² = 1', 'en 45°: (√2)² = 2'], ['sec x + csc x = 1', 'en 45°: √2 + √2 = 2√2'],
    ['tan²x − sec²x = 1', 'en 0°: 0 − 1 = −1'], ['sen x = 1 − cos x', 'en 45°: √2/2 y 1 − √2/2 dan distinto'],
  ];
  function casoNoIdentidad4(rr) {
    const [f, contra] = rr.uno(FALSAS), vs = VERDADERAS.slice();
    const tres = [];
    while (tres.length < 3) { const i = rr.ent(0, vs.length - 1); tres.push(vs.splice(i, 1)[0]); }
    return {
      pregunta: ['¿Cuál de estas igualdades no es una identidad?'],
      datos: [D4.contra, D1.pit, D2.coc, D2.rec],
      opciones: opcionesIF(f, tres.map((t, i) => ({ id: `v${i}`, texto: t, error: 'TRID-MUESTREO', siFuera: `${t} sí es identidad: se llega de un lado al otro con las que ya conoces, en todo giro donde existen los dos lados.` }))),
      solucion: { texto: `Tiene un contraejemplo, ${contra}.`, ecuacion: [dF(f)] },
    };
  }
  // C: un contraejemplo entre varios giros. Errores: TRID-MUESTREO (un giro que sí cumple; «es identidad»).
  const CONTRA4 = [
    ['sen x + cos x = 1', [0, 90, 360], [45, 60, 180, 30]],
    ['tan x = sen x', [0, 180, 360], [45, 60, 30]],
    ['sen²x = sen x', [0, 90, 180], [30, 270, 45]],
    ['cos²x = cos x', [0, 90, 270], [60, 180, 120]],
    ['(sen x + cos x)² = 1', [0, 90, 180, 270], [45, 30, 60]],
    ['sec x = cos x', [0, 180, 360], [60, 120, 45]],
    ['tan x = 1', [45, 225], [0, 60, 135]],
  ];
  function casoContra4(rr) {
    const [st, sí, no] = rr.uno(CONTRA4), ok = rr.uno(no), hold = sí.slice(0, 3);
    return {
      pregunta: [`¿Cuál de estos giros es un contraejemplo de ${st}?`],
      datos: [D4.contra, 'Ángulos notables: 30°, 45°, 60° y sus parientes en los otros cuadrantes.'],
      opciones: opcionesIF(`${ok}°`, hold.map((h, i) => ({ id: `s${i}`, texto: `${h}°`, error: 'TRID-MUESTREO', siFuera: `En ${h}° los dos lados dan lo mismo: ese giro cumple la igualdad. Un contraejemplo es un giro donde dan distinto.` }))
        .concat([{ id: 'ident', texto: 'Ninguno: es una identidad', error: 'TRID-MUESTREO', siFuera: `No es identidad: en ${ok}° los dos lados existen y dan distinto.` }])),
      solucion: { texto: `En ${ok}° los dos lados de ${st} existen y dan distinto.`, ecuacion: [dH(`${ok}°`)] },
    };
  }

  const demostrar = {
    id: 'simplificar-demostrar',
    titulo: 'Demostrar no es probar valores',
    pregunta: '¿Cuántos giros hay que probar para saber que una igualdad es identidad?',
    temas: ['Simplificación y demostración'],
    pieza: 'trig-pos',
    aprendizaje: 'Se demuestra transformando un lado en el otro; un contraejemplo refuta; al simplificar, el dominio no crece.',
    actividad: 'Comparar dos fichas en muchos giros de una rueda de la fortuna.',
    lee: {
      tarjetas: [
        { titulo: 'Dos fichas', texto: ['Al jugar, debajo de la rueda verás dos fichas con un número cada una. La ficha de la izquierda calcula (1 − cos²x) ÷ sen x; la de la derecha, sen x, la altura de la canastilla P. Las dos cambian con el giro ', X, '.'],
          pieza: 'trig-pos', dibujo: { datos: rueda4(30), estado: {} } },
        { titulo: 'Muchos giros', texto: 'Las dos fichas no se escriben igual. Gira la canastilla y compara sus valores en muchos giros, también abajo y a la izquierda.' },
        { titulo: 'Qué mirar al jugar', texto: 'Busca si hay algún giro donde las dos fichas no den lo mismo.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Gira la canastilla de 15° en 15°. Abajo ves el valor de cada ficha.',
      mision: {
        texto: 'Encuentra un giro donde las dos fichas no den lo mismo.',
        logrado: val => val.x % 180 === 0,
        bien: 'Listo: en 0° y 180° la ficha de la izquierda divide entre 0.',
      },
      voz: '¿Coinciden en todos los giros?',
      leyenda: [
        { s: X, t: 'el giro de la canastilla' },
        { s: dO('sen x'), t: 'la altura de P' },
        { s: 'fichas', t: 'izquierda, (1 − cos²x) ÷ sen x; derecha, sen x' },
      ],
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 30, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: rueda4(val.x), estado: {} }),
      lectura: val => lectura4(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ana prueba la igualdad sen x + cos x = 1 en 0° y en 90°, y en los dos giros se cumple. ¿Ya es una identidad?',
      datos: ['sen 0° = 0 y cos 0° = 1; sen 90° = 1 y cos 90° = 0.', 'Una identidad vale en todos los giros donde sus dos lados existen.'],
      voz: 'Piensa en un giro que Ana no probó.',
      opciones: [
        { id: 'c', texto: 'No: en otros giros no da 1', correcta: true },
        { id: 'dos', texto: 'Sí: ya se cumplió dos veces', error: 'TRID-MUESTREO', siFuera: 'Dos giros que cumplen no bastan. En 45° la suma es √2/2 + √2/2 = √2, que no es 1.' },
        { id: 'tres', texto: 'Sí, si también se cumple en 180°', error: 'TRID-MUESTREO', siFuera: 'En 180° da 0 + (−1) = −1: tampoco se cumple. Y aunque se cumpliera, faltarían todos los demás giros.' },
      ],
      dibujo: { datos: RUEDA({ puntos: [P_(0, { rotulo: '0°' }), P_(90, { rotulo: '90°' })], alt: 'La rueda con la canastilla marcada en 0° y en 90°, los dos giros que probó Ana' }), estado: {} },
      revelar: { datos: RUEDA({ arcos: [giro(45)], segmentos: triangulo(45, { avance: { rotulo: '√2/2' }, altura: { rotulo: '√2/2' } }), puntos: [P_(45)], alt: 'En 45° la altura y el avance miden √2/2 cada uno: suman √2, más que 1' }), estado: {} },
      coincide: 'Coincide: en 45° la suma es √2. Un giro así basta para decir que no.',
      noCoincide: 'Revisemos: en 45° la suma es √2, no 1. Dos giros buenos no la salvan.',
    },
    mira: {
      haz: ['Transforma un solo lado', 'Mira entre qué divides', 'Escribe su dominio'],
      pieza: 'trig-pos',
      datos: MIRA4,
      voz: 'Un giro malo refuta; para demostrar, se transforma.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En 45° la igualdad de Ana falla. Un solo giro así es un contraejemplo, y basta para refutarla.', ecuacion: ['sen 45° + cos 45° = √2/2 + √2/2 = √2\u00a0≈\u00a01,41'] },
        { estado: { corte: 2 }, texto: 'Para demostrar las fichas no sirve probar giros: se transforma un lado, con identidades ya probadas, hasta llegar al otro.', ecuacion: ['(1\u00a0−\u00a0cos²x) ÷ sen x = sen²x ÷ sen x =\u00a0sen\u00a0x'] },
        { estado: { corte: 3 }, texto: 'Pero la ficha de la izquierda divide entre sen x. En 0° y en 180° no existe, aunque sen x sí: al simplificar, esos giros siguen fuera.', ecuacion: ['sen x ≠ 0', SEP, 'x ≠ 0° y x ≠ 180°'] },
        { estado: { corte: 3 }, texto: 'La identidad queda completa con su dominio: todos los giros menos 0° y 180°.', ecuacion: ['(1 − cos²', X, ') ÷ sen ', X, ' = sen ', X, ', con sen ', X, ' ≠ 0'] },
      ],
    },
    regla: {
      texto: 'Para demostrar una identidad se transforma un lado, con identidades ya probadas, hasta llegar al otro. Probar giros no la demuestra; un contraejemplo, un giro donde los dos lados existen y dan distinto, la refuta. Al simplificar se anotan los giros excluidos: el dominio no crece.',
      ecuacion: ['(1 − cos²', X, ') ÷ sen ', X, ' = sen²', X, ' ÷ sen ', X, ' = ', dF('sen x'), SEP, 'sen ', X, ' ≠ 0'],
      condicion: 'los dos lados existen: ningún denominador vale 0.',
      voz: 'Se demuestra transformando, y se anota dónde vale.',
      dibujo: { pieza: 'trig-pos', datos: rueda4(30, { puntos: [{ x: 1, y: 0, color: 'h', abierto: true, rotulo: '0°', lado: 'se' }, { x: -1, y: 0, color: 'h', abierto: true, rotulo: '180°', lado: 'so' }], alt: 'La canastilla en 30° con su altura, y dos huecos en 0° y 180°, donde la ficha de la izquierda no existe' }), estado: {} },
    },
    mundo: MUNDO4,
    resuelve: { pieza: 'trig-pos', generar: sem => resuelve4(...RES4[((sem % RES4.length) + RES4.length) % RES4.length]) },
    ahoraTu: {
      pieza: 'trig-pos',
      voz: 'Transforma un lado con lo que ya sabes; para refutar, basta un contraejemplo.',
      generar(sem) { return sinRepetir([casoReduce4, casoNoIdentidad4, casoContra4][((sem % 3) + 3) % 3], sem, demostrar); },
    },
  };

  // ======================= Idea 5: el término doble =======================
  // Cambia: el giro x, de 5° a 85°, que cambia los lados del vitral. · Permanece: el vitral cuadrado de lado sen x + cos x.
  // · Progresa: las dos piezas violetas, 2 sen x cos x, que se suman a 1. · Se reserva: (sen x − cos x)² (la predicción),
  // las cuartas y el problema condicional (Mira). · Debe verse: que el cuadrado grande es 1 más las dos piezas violetas.
  function vitral(g, o = {}) {
    const s = S(g), c = C(g);
    return {
      anchos: [{ t: 'sen x', v: s, color: 'o' }, { t: 'cos x', v: c, color: 'i' }],
      altos: [{ t: 'sen x', v: s, color: 'o' }, { t: 'cos x', v: c, color: 'i' }],
      // El rótulo de cada pieza solo si cabe (lector en frío: en 30°, «sen x cos x» se salía del rectángulo angosto).
      // Escala mayor (lector en frío, 3 dic: el rectángulo de abajo salía sin rótulo en 30°): desde 0,47 de ancho cabe.
      celdas: [[{ t: s >= 0.25 ? 'sen²x' : '', color: 'o' }, { t: c >= 0.47 ? 'sen x cos x' : '', color: 'f' }],
        [{ t: s >= 0.47 ? 'sen x cos x' : '', color: 'f' }, { t: c >= 0.25 ? 'cos²x' : '', color: 'i' }]],
      total: { t: o.total || '(sen x + cos x)²' },
      escala: 185,
      alt: o.alt || `Vitral cuadrado de lado sen x + cos x con x = ${g}°: una pieza naranja sen²x, una turquesa cos²x y dos violetas sen x cos x`,
    };
  }
  const figV = (g, o) => ({ pieza: 'alg-baldosas', datos: vitral(g, o), estado: {} });
  function lectura5(g) {
    const q = (S(g) + C(g)) ** 2, d = 2 * S(g) * C(g);
    return ['(sen ', X, ' + cos ', X, `)² ${igu(q)} ${fx(q)}`, SEP, `piezas violetas ${igu(d)} ${fx(d)}`];
  }
  const D5 = {
    cuad: '(a + b)² = a² + 2ab + b² y (a − b)² = a² − 2ab + b².',
    aux: '(sen x ± cos x)² = 1 ± 2 sen x cos x, con el mismo signo a los dos lados.',
    cuartas: 'sen⁴x + cos⁴x = 1 − 2 sen²x cos²x.',
    tc: 'tan x + cot x = 1 / (sen x cos x), con sen x ≠ 0 y cos x ≠ 0.',
  };
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Desarrollar el cuadrado', enunciado: 'Desarrolla (sen x + cos x)².',
      datos: [D5.cuad, D1.pit],
      solucion: [{ texto: 'Es el cuadrado de una suma; los dos cuadrados juntos dan 1:', ecuacion: ['sen²x + 2 sen x cos x + cos²x = 1 + 2 sen x cos x'] }],
      respuesta: [dF('1 + 2 sen x cos x')] },
    { nivel: 1, titulo: 'Con el producto', enunciado: 'Si sen x cos x = 1/4, ¿cuánto vale (sen x + cos x)²?',
      datos: [D5.aux],
      solucion: [{ texto: 'Se reemplaza en la auxiliar:', ecuacion: ['1 + 2 · 1/4 = 1 + 1/2 = 3/2'] }],
      respuesta: [dF('3/2')] },
    { nivel: 1, titulo: 'Menos uno', enunciado: 'Reduce E = (sen x + cos x)² − 1.',
      datos: [D5.aux],
      solucion: [{ texto: 'El cuadrado es 1 + 2 sen x cos x; al restar 1 queda el término doble:', ecuacion: ['E = 2 sen x cos x'] }],
      respuesta: ['E = ', dF('2 sen x cos x')] },
    { nivel: 1, titulo: 'La resta al cuadrado', enunciado: 'Si sen x cos x = 1/3, ¿cuánto vale (sen x − cos x)²?',
      datos: [D5.aux],
      solucion: [{ texto: 'Con la resta, el término doble se resta:', ecuacion: ['1 − 2 · 1/3 = 1 − 2/3 = 1/3'] }],
      respuesta: [dF('1/3')] },
    { nivel: 1, titulo: 'Suma de los dos cuadrados', enunciado: 'Reduce E = (sen x + cos x)² + (sen x − cos x)².',
      datos: [D5.aux],
      solucion: [{ texto: 'Cada cuadrado se desarrolla con su término doble:', ecuacion: ['E = 1 + 2 sen x cos x + 1 − 2 sen x cos x'] },
        { texto: 'Los términos dobles se cancelan y quedan los dos unos:', ecuacion: ['E = 1 + 1 = 2'] }],
      respuesta: ['E = ', dF('2')] },
    { nivel: 2, titulo: 'Un problema condicional', enunciado: 'Si sen x + cos x = 1/2, ¿cuánto vale sen x cos x?',
      datos: [D5.aux],
      solucion: [{ texto: 'Se eleva al cuadrado la condición:', ecuacion: ['1 + 2 sen x cos x = 1/4'] },
        { texto: 'Se despeja el producto:', ecuacion: ['2 sen x cos x = −3/4', SEP, 'sen x cos x = −3/8'] }],
      respuesta: ['sen x cos x = ', dF('−3/8')] },
    { nivel: 2, titulo: 'Con la resta', enunciado: 'Si sen x − cos x = 1/3, ¿cuánto vale sen x cos x?',
      datos: [D5.aux],
      solucion: [{ texto: 'Se eleva al cuadrado la condición:', ecuacion: ['1 − 2 sen x cos x = 1/9'] },
        { texto: 'Se despeja el producto:', ecuacion: ['2 sen x cos x = 8/9', SEP, 'sen x cos x = 4/9'] }],
      respuesta: ['sen x cos x = ', dF('4/9')] },
    { nivel: 2, titulo: 'Las cuartas', enunciado: 'Si sen x cos x = 1/4, ¿cuánto vale sen⁴x + cos⁴x?',
      datos: [D5.cuartas],
      solucion: [{ texto: 'sen²x cos²x es el cuadrado del producto:', ecuacion: ['sen²x cos²x = 1/16'] },
        { texto: 'Se reemplaza:', ecuacion: ['sen⁴x + cos⁴x = 1 − 2/16 = 7/8'] }],
      respuesta: [dF('7/8')] },
    { nivel: 2, titulo: 'Tangente más cotangente', enunciado: 'Si sen x cos x = 2/5, ¿cuánto vale tan x + cot x?',
      datos: [D5.tc],
      solucion: [{ texto: 'La suma es el recíproco del producto:', ecuacion: ['tan x + cot x = 1 ÷ (2/5) = 5/2'] }],
      respuesta: [dF('5/2')] },
    { nivel: 2, titulo: 'Resta de los dos cuadrados', enunciado: 'Reduce E = (sen x + cos x)² − (sen x − cos x)².',
      datos: [D5.aux],
      solucion: [{ texto: 'Cada cuadrado se desarrolla. El menos de en medio cambia los dos signos del segundo:', ecuacion: ['E = 1 + 2 sen x cos x − 1 + 2 sen x cos x'] },
        { texto: 'Los unos se cancelan y los términos dobles se suman:', ecuacion: ['E = 2 sen x cos x + 2 sen x cos x = 4 sen x cos x'] }],
      respuesta: ['E = ', dF('4 sen x cos x')] },
    { nivel: 3, titulo: 'Condición con suma', enunciado: 'Si sen x + cos x = 4/3, ¿cuánto vale sen x cos x?',
      alternativas: ['7/18', '7/9', '8/9', '−7/18'],
      datos: [D5.aux],
      solucion: [{ texto: 'Se eleva al cuadrado:', ecuacion: ['1 + 2 sen x cos x = 16/9', SEP, '2 sen x cos x = 7/9', SEP, 'sen x cos x = 7/18'] },
        { texto: '7/9 olvida dividir entre 2. 8/9 olvida restar el 1: (16/9) ÷ 2. −7/18 cambia el signo del término doble.' }],
      respuesta: [neg('A'), ': ', dF('7/18')] },
    { nivel: 3, titulo: 'Cuartas desde una suma', enunciado: 'Si sen x + cos x = √6/2, ¿cuánto vale sen⁴x + cos⁴x?',
      alternativas: ['1/2', '7/8', '3/4', '15/16'],
      datos: [D5.aux, D5.cuartas, '(√6/2)² = 6/4 = 3/2.'],
      solucion: [{ texto: 'Primero el producto:', ecuacion: ['1 + 2 sen x cos x = 3/2', SEP, 'sen x cos x = 1/4'] },
        { texto: 'Después las cuartas:', ecuacion: ['sen⁴x + cos⁴x = 1 − 2 · (1/4)² = 1 − 1/8 = 7/8'] },
        { texto: '1/2 no eleva al cuadrado el producto: 1 − 2 · 1/4. 3/4 resta solo el producto. 15/16 olvida el 2.' }],
      respuesta: [neg('B'), ': ', dF('7/8')] },
    { nivel: 3, titulo: 'Al revés', enunciado: 'Si tan x + cot x = 4, ¿cuánto vale sen x cos x?',
      alternativas: ['4', '1/2', '1/4', '2'],
      datos: [D5.tc],
      solucion: [{ texto: 'La suma es el recíproco del producto:', ecuacion: ['1 / (sen x cos x) = 4', SEP, 'sen x cos x = 1/4'] },
        { texto: '4 no invierte. 1/2 confunde la suma con 2 / (sen x cos x): 2 ÷ 4. 2 divide 4 entre 2.' }],
      respuesta: [neg('C'), ': ', dF('1/4')] },
    { nivel: 3, titulo: 'De la resta a la suma', enunciado: 'Si sen x − cos x = 1/5 y x está en el cuadrante I, ¿cuánto vale sen x + cos x?',
      alternativas: ['−7/5', '4/5', '24/25', '7/5'],
      datos: [D5.aux, D1.signos, '(sen x + cos x)² + (sen x − cos x)² = 2.'],
      solucion: [{ texto: 'Los dos cuadrados suman 2:', ecuacion: ['(sen x + cos x)² = 2 − 1/25 = 49/25'] },
        { texto: 'En el I los dos son positivos: la suma es positiva.', ecuacion: ['sen x + cos x = 7/5'] },
        { texto: '−7/5 toma la raíz negativa. 4/5 resta el dato de 1. 24/25 es 2 sen x cos x: se detiene antes.' }],
      respuesta: [neg('D'), ': ', dF('7/5')] },
    { nivel: 3, titulo: 'Diferencia de cuartas', enunciado: 'Reduce E = sen⁴x − cos⁴x + 2 cos²x.',
      alternativas: ['sen²x − cos²x', '2 cos²x', 'sen²x − 3 cos²x', '1 + 2 cos²x', '1'],
      datos: [D1.pit, '(a² − b²) = (a + b)(a − b).'],
      solucion: [{ texto: 'La diferencia de cuartas se factoriza:', ecuacion: ['sen⁴x − cos⁴x = (sen²x + cos²x)(sen²x − cos²x) = sen²x − cos²x'] },
        { texto: 'Se suma 2 cos²x:', ecuacion: ['E = sen²x + cos²x = 1'] },
        { texto: [neg('A'), ' olvida sumar 2 cos²x. ', neg('B'), ' toma sen⁴x − cos⁴x como 0. ', neg('C'), ' resta 2 cos²x en vez de sumarlo: sen²x − cos²x − 2 cos²x. ', neg('D'), ' toma la diferencia de cuartas como 1.'] }],
      respuesta: [neg('E'), ': ', 'E = ', dF('1')] },
  ];
  const MUNDO5 = {
    hecho: 'En mono, la voz del centro suena más fuerte',
    figura: FIG_M5,
    parrafos: [
      'Con la ley de potencia constante, una voz en el centro, x = 45°, sale por los dos parlantes con la misma señal, de unos 0,71. Algunos equipos, como un celular con un solo parlante, juntan los dos canales en uno.',
      ['Entonces la señal es sen x + cos x, y el volumen que se oye va con su cuadrado. En el centro vale:',
        { linea: ['(', dO('sen 45°'), ' + ', dI('cos 45°'), ')² = (√2)² = 2'] },
        'Es el doble que en los extremos, donde vale 1. Por eso, al escuchar en mono, la voz del centro sobresale.'],
    ],
    pregunta: {
      texto: 'Una voz está en x = 37°, con los valores redondeados sen 37° ≈ 0,6 y cos 37° ≈ 0,8. En mono, ¿cuánto vale (sen x + cos x)²?',
      opciones: [
        { id: 'c', texto: 'Unos 1,96', correcta: true },
        { id: 'uno', texto: '1', error: 'TR16', siFuera: 'Ese 1 es sen²x + cos²x. Falta el término doble, 2 · 0,6 · 0,8, que es 0,96.' },
        { id: 'sin2', texto: 'Unos 1,48', error: 'TRID-SIN-DOBLE', siFuera: '1 + 0,6 · 0,8 da 1,48: olvida el 2 del término doble.' },
        { id: 'sincuad', texto: 'Unos 1,4', error: 'TRID-SIN-CUADRADO', siFuera: '0,6 + 0,8 da 1,4: esa es la señal. El volumen va con su cuadrado.' },
      ],
      porque: 'La señal es 0,6 + 0,8 = 1,4, y su cuadrado, 1,96. Con el término doble sale lo mismo: 1 + 2 · 0,6 · 0,8 = 1,96. Es «unos» porque 0,6 y 0,8 son valores redondeados.',
    },
    fuente: 'A. Øland y R. Dannenberg, «Loudness Concepts & Panning Laws», Carnegie Mellon University (el centro en mono).',
  };
  // «Así se resuelve» de la idea 5: el producto desde la suma o la resta (lista propia).
  const RES5 = [['+', 1, 3], ['+', 7, 5], ['+', 6, 5], ['−', 1, 2], ['−', 1, 5], ['+', 1, 5], ['−', 2, 3], ['+', 5, 4]];
  function resuelve5(sg, p, q) {
    const m = R(p, q), m2 = rM(m, m), mas = sg === '+';
    const dos = mas ? rR(m2, R(1)) : rR(R(1), m2), prod = rD(dos, R(2));
    return {
      enunciado: [`Si sen x ${sg} cos x = ${rT(m)}, ¿cuánto vale sen x cos x?`],
      datos: [D5.aux],
      dibujo: figV(40, { total: `(sen x ${sg} cos x)²`, alt: 'El vitral cuadrado de sen x y cos x con sus dos piezas violetas' }),
      pasos: [
        { tipo: 'pide', texto: ['Piden el producto sen x cos x, sin hallar el ángulo.'] },
        { tipo: 'datos', texto: [`Se conoce la ${mas ? 'suma' : 'resta'}: ${rT(m)}.`] },
        { tipo: 'regla', texto: ['Se eleva al cuadrado: aparece el término doble.'], ecuacion: [`(sen x ${sg} cos x)² = 1 ${sg} 2 sen x cos x`] },
        { tipo: 'cuentas', texto: ['Se reemplaza y se despeja:'], ecuacion: [`1 ${sg} 2 sen x cos x = ${rT(m2)}`, SEP, `2 sen x cos x = ${rT(dos)}`, SEP, `sen x cos x = ${rT(prod)}`] },
        { tipo: 'sentido', texto: [`El producto ${rT(prod)} está entre −1/2 y 1/2, como debe: sen x cos x nunca pasa de 1/2 en tamaño.`] },
      ],
      respuesta: ['sen x cos x = ', dF(rT(prod))],
    };
  }
  // ---------- «Ahora tú» de la idea 5 ----------
  // A: el producto desde la suma o la resta. Errores: TRID-MITAD, TRID-SIN-UNO, TRID-SIGNO-DOBLE, TRID-SIN-CUADRADO.
  const MC5 = [[1, 2], [1, 3], [4, 3], [6, 5], [7, 5], [1, 5], [2, 3], [5, 4], [3, 4], [2, 5], [5, 6], [9, 7]];
  function casoCond5(rr) {
    const [p, q] = rr.uno(MC5), m = R(p, q), m2 = rM(m, m), mas = rr.uno([true, false]), sg = mas ? '+' : '−';
    const dos = mas ? rR(m2, R(1)) : rR(R(1), m2), ok = rD(dos, R(2));
    return {
      pregunta: [`Si sen x ${sg} cos x = ${rT(m)}, ¿cuánto vale sen x cos x?`],
      datos: [D5.aux],
      opciones: opcionesIF(rT(ok), [
        { id: 'mitad', texto: rT(dos), error: 'TRID-MITAD', siFuera: `${rT(dos)} es 2 sen x cos x. Falta dividir entre 2.` },
        { id: 'sinuno', texto: rT(rD(m2, R(2))), error: 'TRID-SIN-UNO', siFuera: `Al elevar al cuadrado aparece sen²x + cos²x = 1, y hay que pasarlo al otro lado antes de dividir.` },
        { id: 'signo', texto: rT(R(-ok[0], ok[1])), error: 'TRID-SIGNO-DOBLE', siFuera: `Con ${mas ? 'la suma' : 'la resta'}, el término doble va con ${mas ? 'más' : 'menos'}: (sen x ${sg} cos x)² = 1 ${sg} 2 sen x cos x.` },
        { id: 'sincuad', texto: rT(rD(mas ? rR(m, R(1)) : rR(R(1), m), R(2))), error: 'TRID-SIN-CUADRADO', siFuera: `Falta elevar ${rT(m)} al cuadrado: el lado derecho es ${rT(m2)}.` },
      ]),
      solucion: { texto: `1 ${sg} 2 sen x cos x = ${rT(m2)}, así que 2 sen x cos x = ${rT(dos)}.`, ecuacion: ['sen x cos x = ', dF(rT(ok))] },
    };
  }
  // B: reducir con auxiliares.
  const RED5 = [
    ['(sen x + cos x)² − 1', '2 sen x cos x', '1 + 2 sen x cos x − 1', [['sen x cos x', 'TRID-SIN-DOBLE'], ['0', 'TR16'], ['−2 sen x cos x', 'TRID-SIGNO-DOBLE']]],
    ['1 − (sen x − cos x)²', '2 sen x cos x', '1 − (1 − 2 sen x cos x)', [['−2 sen x cos x', 'TRID-SIGNO-DOBLE'], ['0', 'TR16'], ['sen x cos x', 'TRID-SIN-DOBLE']]],
    ['(sen x + cos x)² + (sen x − cos x)²', '2', '(1 + 2 sen x cos x) + (1 − 2 sen x cos x)', [['4 sen x cos x', 'TRID-SIGNO-DOBLE'], ['1', 'TRID-RESTA'], ['2 + 4 sen x cos x', 'TRID-SIGNO-DOBLE']]],
    ['(sen x + cos x)² − (sen x − cos x)²', '4 sen x cos x', '(1 + 2 sen x cos x) − (1 − 2 sen x cos x)', [['2', 'TRID-SIGNO-DOBLE'], ['0', 'TR16'], ['2 sen x cos x', 'TRID-SIN-DOBLE']]],
    ['sen⁴x + cos⁴x + 2 sen²x cos²x', '1', '(sen²x + cos²x)²', [['1 + 2 sen²x cos²x', 'TRID-CUARTAS'], ['1 − 4 sen²x cos²x', 'TRID-SIGNO-DOBLE'], ['2', 'TR16']]],
    ['sen⁴x − cos⁴x', 'sen²x − cos²x', '(sen²x + cos²x)(sen²x − cos²x)', [['1', 'TRID-CUARTAS'], ['sen x − cos x', 'TRID-CUARTAS'], ['1 − 2 sen²x cos²x', 'TRID-SIGNO-DOBLE']]],
    ['(tan x + cot x) · sen x cos x', '1', '(1 / (sen x cos x)) · sen x cos x', [['sen x cos x', 'TRID-CANCELA'], ['2', 'TRID-PRODUCTO-UNO'], ['sen²x cos²x', 'TRID-CANCELA']], 'sc'],
  ];
  const casoReduce5 = rr => casoReduceCon(rr, RED5, [D5.aux, D5.cuad, D1.pit]);
  // C: tan x + cot x, las cuartas o la resta al cuadrado desde el producto p = sen x cos x.
  const P5 = [[1, 3], [1, 4], [1, 5], [2, 5], [-1, 3], [-1, 4], [3, 8], [-2, 5], [1, 6], [-1, 5]];
  function casoExamen5(rr) {
    const [a, b] = rr.uno(P5), p = R(a, b), tipo = rr.ent(0, 2), pT = rT(p);
    if (tipo === 0) {
      const ok = rD(R(1), p);
      return {
        pregunta: [`Si sen x cos x = ${pT}, ¿cuánto vale tan x + cot x?`], datos: [D5.tc],
        opciones: opcionesIF(rT(ok), [
          { id: 'noinv', texto: pT, error: 'TRID-NO-INVIERTE', siFuera: `tan x + cot x es 1 ÷ (sen x cos x): hay que invertir ${pT}.` },
          { id: 'doble', texto: rT(rM(R(2), ok)), error: 'TRID-DOBLE', siFuera: 'No aparece ningún 2: tan x + cot x = (sen²x + cos²x) ÷ (sen x cos x).' },
          { id: 'uno', texto: '1', error: 'TRID-PRODUCTO-UNO', siFuera: 'Da 1 el producto tan x · cot x, no la suma.' },
        ]),
        solucion: { texto: `tan x + cot x = 1 ÷ (${pT}).`, ecuacion: ['tan x + cot x = ', dF(rT(ok))] },
      };
    }
    if (tipo === 1) {
      const p2 = rM(p, p), ok = rR(R(1), rM(R(2), p2));
      return {
        pregunta: [`Si sen x cos x = ${pT}, ¿cuánto vale sen⁴x + cos⁴x?`], datos: [D5.cuartas],
        opciones: opcionesIF(rT(ok), [
          { id: 'sincuad', texto: rT(rR(R(1), rM(R(2), p))), error: 'TRID-SIN-CUADRADO', siFuera: `sen²x cos²x es el cuadrado de ${pT}: ${rT(p2)}.` },
          { id: 'sin2', texto: rT(rR(R(1), p2)), error: 'TRID-SIN-DOBLE', siFuera: 'Falta el 2: sen⁴x + cos⁴x = 1 − 2 sen²x cos²x.' },
          { id: 'signo', texto: rT(rS(R(1), rM(R(2), p2))), error: 'TRID-SIGNO-DOBLE', siFuera: 'El término doble se resta: (sen²x + cos²x)² − 2 sen²x cos²x.' },
        ]),
        solucion: { texto: `sen²x cos²x = ${rT(p2)}; se reemplaza en 1 − 2 sen²x cos²x.`, ecuacion: ['sen⁴x + cos⁴x = ', dF(rT(ok))] },
      };
    }
    const ok = rR(R(1), rM(R(2), p));
    return {
      pregunta: [`Si sen x cos x = ${pT}, ¿cuánto vale (sen x − cos x)²?`], datos: [D5.aux],
      opciones: opcionesIF(rT(ok), [
        { id: 'signo', texto: rT(rS(R(1), rM(R(2), p))), error: 'TRID-SIGNO-DOBLE', siFuera: 'Con la resta, el término doble va con menos: 1 − 2 sen x cos x.' },
        { id: 'uno', texto: '1', error: 'TR16', siFuera: 'Ese 1 es sen²x + cos²x. Falta el término doble.' },
        { id: 'sin2', texto: rT(rR(R(1), p)), error: 'TRID-SIN-DOBLE', siFuera: 'Falta el 2 del término doble.' },
      ]),
      solucion: { texto: `(sen x − cos x)² = 1 − 2 · ${pT.startsWith('−') ? `(${pT})` : pT}.`, ecuacion: ['(sen x − cos x)² = ', dF(rT(ok))] },
    };
  }

  const auxiliares = {
    id: 'auxiliares',
    titulo: 'El término doble',
    pregunta: '¿Qué queda al elevar al cuadrado sen x + cos x?',
    temas: ['Identidades auxiliares', 'Problemas condicionales'],
    pieza: 'alg-baldosas',
    aprendizaje: '(sen x ± cos x)² = 1 ± 2 sen x cos x; de ahí salen las cuartas y el producto desde una suma.',
    actividad: 'Armar un vitral cuadrado de lado sen x + cos x y medir sus piezas.',
    lee: {
      tarjetas: [
        { titulo: 'Un vitral cuadrado', texto: ['Un vitral cuadrado tiene de lado sen x + cos x, con ', X, ' entre 0° y 90°. Se arma con cuatro piezas: un cuadrado naranja, sen²x; uno turquesa, cos²x; y dos rectángulos violetas iguales, sen x cos x cada uno.'],
          pieza: 'alg-baldosas', dibujo: figV(30) },
        { titulo: 'Las piezas', texto: 'El área de cada pieza es su ancho por su alto. El área de todo el vitral es la suma de las cuatro piezas.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira el ángulo y compara el área del vitral con la de las dos piezas violetas. Las piezas naranja y turquesa juntas ya las conoces.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Mueve el ángulo entre 5° y 85°. El vitral cambia de tamaño; abajo ves su área y la de las piezas violetas.',
      mision: {
        texto: 'Gira hasta que las dos piezas violetas juntas valgan 1.',
        logrado: val => Math.abs(2 * S(val.x) * C(val.x) - 1) < 1e-9,
        bien: 'Listo: en 45°, 2 sen x cos x = 1 y el vitral vale 2.',
      },
      voz: '¿Cuánto vale el vitral sin las dos piezas violetas?',
      leyenda: [
        { s: X, t: 'el ángulo' },
        { s: dO('sen²x'), t: 'el cuadrado naranja' },
        { s: dI('cos²x'), t: 'el cuadrado turquesa' },
        { s: dF('sen x cos x'), t: 'cada rectángulo violeta' },
      ],
      controles: [{ id: 'x', etiqueta: 'ángulo x', color: 'c-h', min: 5, max: 85, paso: 5, inicio: 20, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: vitral(val.x), estado: {} }),
      lectura: val => lectura5(val.x),
      minimo: 3,
    },
    predice: {
      pregunta: 'En x = 30°, el área del vitral de la suma, (sen x + cos x)², es de unos 1,87. ¿Cuánto vale ahí el cuadrado de la resta, (sen x − cos x)²?',
      datos: ['sen 30° = 1/2 y cos 30° = √3/2.', 'En 30°, las dos piezas violetas suman √3/2, unos 0,87.'],
      voz: 'Piensa qué cambia cuando la suma se vuelve resta.',
      opciones: [
        { id: 'c', texto: '1 − √3/2, unos 0,13', correcta: true },
        { id: 'uno', texto: '1', error: 'TR16', siFuera: 'Elevar una resta al cuadrado no es elevar cada término: falta el término doble, que aquí se resta.' },
        { id: 'mas', texto: '1 + √3/2, unos 1,87, como la suma', error: 'TRID-SIGNO-DOBLE', siFuera: 'Ese es el cuadrado de la suma. Con la resta, las piezas violetas se quitan en vez de sumarse.' },
        { id: 'reparte', texto: '−1/2', error: 'TRID-REPARTE', siFuera: 'Eso es sen²30° − cos²30° = 1/4 − 3/4. El cuadrado no se reparte, y un cuadrado nunca es negativo.' },
      ],
      dibujo: figV(30, { alt: 'El vitral de la suma con x = 30°: una pieza naranja sen²x, una turquesa cos²x y dos violetas sen x cos x' }),
      revelar: figV(30, { total: 'resta: sen²x + cos²x − 2 sen x cos x ≈ 0,13', alt: 'El vitral: el cuadrado de la resta es la pieza naranja más la turquesa, menos las dos violetas: 1 − √3/2' }),
      coincide: 'Coincide: con la resta, las piezas violetas se quitan de 1.',
      noCoincide: 'Revisemos: con la resta, las piezas violetas se quitan de 1. Queda 1 − √3/2, unos 0,13.',
    },
    mira: {
      haz: ['Suma los dos cuadrados', 'Eleva la suma al cuadrado', 'Despeja el producto'],
      pieza: 'alg-baldosas',
      datos: vitral(30, { alt: 'El vitral de sen x y cos x con x = 30°: dos cuadrados y dos rectángulos violetas' }),
      voz: 'El término doble aparece en cada cuadrado.',
      pasos: [
        { estado: { corte: 1, separar: true }, texto: 'Con la resta, el término doble cambia de signo. Los dos cuadrados siguen sumando 1. En 30° queda 1 − 0,87.', ecuacion: ['(sen x − cos x)² = sen²x − 2 sen x cos x + cos²x = 1 − 2 sen x cos x'] },
        { estado: { corte: 2 }, texto: 'Si se suman los dos cuadrados, los términos dobles se cancelan. Es la identidad de Legendre.', ecuacion: ['(sen x + cos x)² + (sen x − cos x)² = 2'] },
        { estado: { corte: 3 }, texto: 'Las cuartas salen del cuadrado de sen²x + cos²x, que vale 1. El término doble es ahora 2 sen²x cos²x.', ecuacion: ['sen⁴x + cos⁴x = (sen²x + cos²x)² − 2 sen²x cos²x = 1 − 2 sen²x cos²x'] },
        { estado: { corte: 4 }, texto: 'Si se conoce la suma, sen x + cos x = m, el producto sale sin hallar el ángulo. Es un problema condicional.', ecuacion: ['m² = 1 + 2 sen x cos x', SEP, 'sen x cos x = (m² − 1) / 2'] },
      ],
    },
    regla: {
      texto: 'Al elevar al cuadrado sen x ± cos x, los cuadrados suman 1 y queda el término doble con el mismo signo. Son identidades auxiliares, como la de las cuartas y la de tan x + cot x. Resuelven un problema condicional: si la suma sen x + cos x vale m, el producto sale sin hallar x.',
      ecuacion: ['(sen ', X, ' ± cos ', X, ')² = 1 ± ', dF('2 sen x cos x'), SEP, 'sen⁴x + cos⁴x = 1 − 2 sen²x cos²x', SEP, 'tan x + cot x = 1 / (sen x cos x)', SEP, 'si sen x + cos x = m:', SEP, 'sen x cos x = (m² − 1) / 2'],
      condicion: 'sen x ≠ 0 y cos x ≠ 0 en la de tan x + cot x; las demás valen para todo x.',
      voz: 'El cuadrado de la suma deja el término doble.',
      dibujo: figV(45, { alt: 'El vitral con x = 45°: las dos piezas violetas suman 1 y el vitral vale 2' }),
    },
    mundo: MUNDO5,
    resuelve: { pieza: 'alg-baldosas', generar: sem => resuelve5(...RES5[((sem % RES5.length) + RES5.length) % RES5.length]) },
    ahoraTu: {
      pieza: 'alg-baldosas',
      voz: 'Eleva al cuadrado y busca el término doble.',
      generar(sem) { return sinRepetir([casoCond5, casoReduce5, casoExamen5][((sem % 3) + 3) % 3], sem, auxiliares); },
    },
  };

  // ---------- Glosario (de 2 a 4 términos por idea, con simple y tres ejemplos) ----------
  const LETRAS = {
    x: 'el ángulo: el giro de la canastilla o de la lámpara', P: 'la canastilla de la rueda de la fortuna', O: 'el centro de la rueda o de la lámpara',
    T: 'la mancha de luz en la pared de la derecha, x = 1', Q: 'la mancha de luz en la pared de arriba, y = 1', A: 'el pie de la pared de la derecha, el punto (1; 0)',
    n: 'un número entero', m: 'el número que da una condición, como sen x + cos x = m', E: 'la expresión que se calcula o se reduce',
    a: 'un número cualquiera', b: 'otro número cualquiera', h: 'la altura del poste',
  };
  const GLOSARIO = [
    { termino: 'identidad', formas: ['identidad', 'identidades'],
      def: 'Igualdad que se cumple para todo valor del ángulo en el que existen sus dos lados.',
      simple: 'Una igualdad que vale en todos los giros permitidos.',
      ejemplos: ['sen²x + cos²x = 1 es una identidad.', 'tan x · cot x = 1 es identidad donde existen las dos.', 'sen x = 1/2 no es identidad: vale solo en algunos giros.'],
      ver: ['identidad pitagórica', 'contraejemplo'] },
    { termino: 'identidad pitagórica', formas: ['identidad pitagórica', 'identidades pitagóricas', 'pitagórica', 'pitagóricas'],
      def: 'Identidad que sale de Pitágoras en la circunferencia de radio 1, como sen²x + cos²x = 1.',
      simple: 'La suma de cuadrados que siempre da 1.',
      ejemplos: ['sen²x + cos²x = 1.', '1 + tan²x = sec²x.', '1 + cot²x = csc²x.'],
      ver: ['identidad'] },
    { termino: 'doble signo', formas: ['doble signo'],
      def: 'Las dos raíces de un cuadrado, una positiva y otra negativa; se escribe ±.',
      simple: 'Un más o menos: dos valores posibles.',
      ejemplos: ['Si cos²x = 1/4, cos x = ±1/2.', 'El cuadrante elige el signo.', 'En el II, cos x lleva el menos.'],
      ver: ['identidad pitagórica'] },
    { termino: 'recíproca', formas: ['recíproca', 'recíprocas', 'recíproco', 'recíprocos'],
      def: 'Número que, multiplicado por otro, da 1: es 1 dividido entre ese otro.',
      simple: 'El número volteado: 2/3 y 3/2.',
      ejemplos: ['sec x es la recíproca de cos x.', 'csc x es la recíproca de sen x.', 'tan x y cot x son recíprocas.'],
      ver: ['dominio'] },
    { termino: 'identidad por cociente', formas: ['identidad por cociente', 'identidades por cociente', 'cociente', 'cocientes'],
      def: 'Identidad que escribe la tangente o la cotangente como división del seno y el coseno.',
      simple: 'La tangente es seno entre coseno.',
      ejemplos: ['tan x = sen x / cos x.', 'cot x = cos x / sen x.', 'tan 45° = (√2/2) ÷ (√2/2) = 1.'],
      ver: ['recíproca'] },
    { termino: 'dominio', formas: ['dominio'],
      def: 'Conjunto de ángulos en los que una expresión existe: los que no hacen 0 ningún denominador.',
      simple: 'Los giros donde la expresión se puede calcular.',
      ejemplos: ['El dominio de tan x excluye 90° y 270°.', 'El de cot x excluye 0° y 180°.', 'El de sen x son todos los ángulos.'],
      ver: ['restricción'] },
    { termino: 'término a término', formas: ['término a término'],
      def: 'Operar cada sumando de una igualdad por separado: dividir cada término entre lo mismo.',
      simple: 'Dividir cada pedazo por lo mismo.',
      ejemplos: ['sen²x/cos²x + cos²x/cos²x = 1/cos²x.', 'Entre sen²x: 1 + cot²x = csc²x.', 'Se divide a los dos lados.'],
      ver: ['identidad pitagórica'] },
    { termino: 'restricción', formas: ['restricción', 'restricciones'],
      def: 'Condición que deja fuera algunos valores del ángulo, como cos x ≠ 0.',
      simple: 'Los giros que quedan fuera.',
      ejemplos: ['1 + tan²x = sec²x tiene la restricción cos x ≠ 0.', 'cot x pide sen x ≠ 0.', 'sen²x + cos²x = 1 no tiene restricción.'],
      ver: ['dominio'] },
    { termino: 'demostrar', formas: ['demostrar', 'demostración', 'demostraciones', 'demuestra', 'demuestran'],
      def: 'Llegar de un lado de la igualdad al otro con pasos que ya se sabe que son ciertos.',
      simple: 'Probar que vale siempre, sin probar valores.',
      ejemplos: ['(1 − cos²x) ÷ sen x = sen²x ÷ sen x = sen x.', 'cos x · tan x = sen x.', 'Probar tres giros no demuestra.'],
      ver: ['contraejemplo'] },
    { termino: 'contraejemplo', formas: ['contraejemplo', 'contraejemplos'],
      def: 'Un caso en el que una afirmación general falla; basta uno para refutarla.',
      simple: 'Un caso que falla y tumba la afirmación.',
      ejemplos: ['45° es contraejemplo de sen x + cos x = 1.', '180° es contraejemplo de cos x = 1 − sen x.', 'La suma de Lander y Parkin refutó a Euler.'],
      ver: ['demostrar', 'identidad'] },
    { termino: 'simplificar', formas: ['simplificar', 'simplificación', 'simplificada', 'simplificado'],
      def: 'Escribir una expresión de forma más corta y equivalente, conservando los valores excluidos.',
      simple: 'Dejar la expresión más corta sin cambiar dónde vale.',
      ejemplos: ['sen²x ÷ sen x se vuelve sen x, con sen x ≠ 0.', 'cos x · sec x se vuelve 1, con cos x ≠ 0.', '1 − sen²x se vuelve cos²x.'],
      ver: ['dominio'] },
    { termino: 'término doble', formas: ['término doble', 'términos dobles'],
      def: 'El sumando 2ab que aparece al elevar al cuadrado una suma o una resta, (a ± b)².',
      simple: 'El 2ab del cuadrado de una suma.',
      ejemplos: ['En (sen x + cos x)², es 2 sen x cos x.', 'En (sen x − cos x)², es −2 sen x cos x.', 'En las cuartas, es 2 sen²x cos²x.'],
      ver: ['identidad auxiliar'] },
    // local: en Arcos compuestos «identidad auxiliar» es a sen x + b cos x = R sen(x + φ); aquí es el atajo de las pitagóricas.
    { termino: 'identidad auxiliar', local: true, formas: ['identidad auxiliar', 'identidades auxiliares'],
      def: 'Identidad que se obtiene de las pitagóricas y se usa como atajo en los problemas.',
      simple: 'Un atajo que sale de las pitagóricas.',
      ejemplos: ['(sen x + cos x)² = 1 + 2 sen x cos x.', 'sen⁴x + cos⁴x = 1 − 2 sen²x cos²x.', 'tan x + cot x = 1 / (sen x cos x).'],
      ver: ['término doble', 'problema condicional'] },
    { termino: 'problema condicional', formas: ['problema condicional', 'problemas condicionales', 'condicional', 'condicionales'],
      def: 'Problema que da una condición, como sen x + cos x = m, y pide otra expresión sin hallar x.',
      simple: 'Te dan un dato y piden otro, sin hallar x.',
      ejemplos: ['Si sen x + cos x = 1/2, sen x cos x = −3/8.', 'Si sen x cos x = 1/4, tan x + cot x = 4.', 'Si sec x + tan x = 3, sec x − tan x = 1/3.'],
      ver: ['identidad auxiliar'] },
  ];

  // ---------- Laboratorio ----------
  // Mesa «tres-triangulos»: la lámpara entre dos paredes con los tres triángulos de la unidad.
  function mesaTres(g) {
    return lamp(g, { secante: true, segmentos: [
      { de: [0, 0], a: [C(g), 0], color: 'i' }, { de: [C(g), 0], a: [C(g), S(g)], color: 'o' },
      ...(enV(cotG(g), VL, 'x') ? [{ de: [0, 0], a: [cotG(g), 1], color: 'o', rotulo: 'csc x' }] : []),
    ], puntos: [{ x: C(g), y: S(g), color: 'h', rotulo: 'P', lado: 'no' }],
    alt: `La lámpara en ${g}° entre dos paredes: el triángulo de sen x y cos x, el de tan x y sec x, y el de cot x y csc x` });
  }
  function lecturaTres(g) {
    const t = tanG(g), ct = cotG(g), se = 1 / C(g), cs = 1 / S(g), r = v => (Number.isFinite(v) && Math.abs(v) < 1e6 ? fx(v) : 'no existe');
    return [`tan ≈ ${r(t)}`, SEP, `sec ≈ ${r(se)}`, SEP, `cot ≈ ${r(ct)}`, SEP, `csc ≈ ${r(cs)}`];
  }
  const LADOS = {
    a: ['sen x + cos x = 1', g => S(g) + C(g), () => 1],
    b: ['(1 − cos²x) ÷ sen x = sen x', g => (Math.abs(S(g)) < 1e-12 ? null : (1 - C(g) ** 2) / S(g)), S],
    c: ['tan x · cot x = 1', g => (Math.abs(S(g)) < 1e-12 || Math.abs(C(g)) < 1e-12 ? null : 1), () => 1],
    d: ['(sen x + cos x)² = 1 + 2 sen x cos x', g => (S(g) + C(g)) ** 2, g => 1 + 2 * S(g) * C(g)],
  };
  const difiere = v => { const [, l, r] = LADOS[v.ig], a = l(v.x), b = r(v.x); return a !== null && b !== null && Math.abs(a - b) > 1e-9; };
  const noExiste = v => LADOS[v.ig][1](v.x) === null;
  const LAB = [
    {
      id: 'tres-triangulos', titulo: 'Tres triángulos, una lámpara', pieza: 'trig-ct',
      consigna: 'Gira la lámpara y mira sus tres triángulos: sen x y cos x; tan x y sec x; cot x y csc x.',
      controles: [{ id: 'x', etiqueta: 'giro x', color: 'c-h', min: 25, max: 65, paso: 5, inicio: 50, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: mesaTres(val.x), estado: {} }),
      lectura: val => lecturaTres(val.x),
      invitaciones: [
        { texto: 'Encuentra el giro donde tan x y cot x valen lo mismo.', logrado: v => v.x === 45, bien: 'En 45° los dos triángulos grandes son iguales: tan x = cot x = 1.' },
        { texto: 'Haz que el haz hasta T mida el doble que la distancia a la pared.', logrado: v => v.x === 60, bien: 'sec 60° = 2: el triángulo de la pared es medio triángulo equilátero.' },
        { texto: 'Haz que el haz hasta Q mida 2.', logrado: v => v.x === 30, bien: 'csc 30° = 2, porque sen 30° = 1/2.' },
        { texto: 'Busca un giro donde sec x sea menor que csc x.', logrado: v => v.x < 45, bien: 'Bajo 45° el coseno es mayor que el seno, y su recíproca, menor.' },
      ],
    },
    {
      id: 'dos-miembros', titulo: 'Dos miembros, muchos giros', pieza: 'trig-pos',
      consigna: 'Elige una igualdad y gira la canastilla. Compara los dos lados: ¿hay algún giro donde den distinto?',
      controles: [
        { id: 'ig', etiqueta: 'Igualdad', opciones: Object.entries(LADOS).map(([valor, [texto]]) => ({ valor, texto })), inicio: 'a' },
        { id: 'x', etiqueta: 'giro x', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 0, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: rueda4(val.x), estado: {} }),
      lectura: val => { const [, l, r] = LADOS[val.ig], a = l(val.x), b = r(val.x); return [`izquierda ${a === null ? 'no existe' : `${igu(a)} ${fx(a)}`}`, SEP, `derecha ${b === null ? 'no existe' : `${igu(b)} ${fx(b)}`}`]; },
      invitaciones: [
        { texto: 'Encuentra un contraejemplo de sen x + cos x = 1.', logrado: v => v.ig === 'a' && difiere(v), bien: 'Un giro donde los lados dan distinto basta: no es identidad.' },
        { texto: 'Con la segunda igualdad, busca un giro donde la izquierda no exista.', logrado: v => v.ig === 'b' && noExiste(v), bien: 'En 0° y 180° la izquierda divide entre 0: queda fuera del dominio.' },
        { texto: 'Con tan x · cot x = 1, encuentra un giro donde falle.', logrado: v => v.ig === 'c' && noExiste(v), bien: 'En los múltiplos de 90° una de las dos no existe, y el producto tampoco.' },
        { texto: 'Con la última, prueba un giro de abajo de la rueda. ¿La contradice?', logrado: v => v.ig === 'd' && v.x > 180, bien: 'No hay contraejemplo: se demuestra desarrollando el cuadrado, no probando giros.' },
      ],
    },
  ];

  return {
    unidad: 'trigonometria.identidades-fundamentales',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-pos.js', '/nucleo/kit/piezas/trig-ct.js', '/nucleo/kit/piezas/alg-baldosas.js', '/app/sala/holo-plano.js', '/app/sala/holo-noria.js', '/app/sala/holo-ronda.js', '/contenido/escenas/trigonometria/identidades-fundamentales.js'],
    glosario: GLOSARIO,
    laboratorio: LAB,
    historia: {
      texto: 'En el siglo X, Abu’l-Wafa hizo tablas trigonométricas y estudió cómo se relacionan las seis líneas de un mismo arco, para la astronomía y para el cálculo. Su obra pertenece a una tradición de lengua árabe que recibió y transformó resultados anteriores. Lo valioso fue convertir relaciones geométricas en instrumentos de cálculo, cuidando los valores para los que cada expresión tiene sentido.',
      pregunta: '¿Para qué sirve una relación entre las seis líneas de un arco?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Abu’l-Wafa», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Abul-Wafa/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov).
    laboratorioIdeas: { 'tres-triangulos': ['reciprocas-division', 'otras-pitagoricas'], 'dos-miembros': ['simplificar-demostrar'] },
    ideas: [pitagoricas, reciprocas, otrasPitagoricas, demostrar, auxiliares],
  };
});
