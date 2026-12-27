/*
 * Teoría de «Relaciones métricas» (geometria.relaciones-metricas). Molde: docs/teoria.md.
 * Propuesta: docs/etapa10/propuesta-geometria.md (etapa 10, 1 dic 2026; criterio delegado). Fuente: Euclides, Elementos
 * VI.8 (altura en el triángulo rectángulo), II.12–13 (proyección), III.35–36 (cuerdas, secantes y tangente); Herón,
 * Métrica I.8; Ptolomeo, Almagesto I.10. «Viète» se usa como en las academias: el cociente de las diagonales del
 * cuadrilátero inscrito, siempre con su enunciado.
 * Compañera: Neri (nutria). Piezas: geo-figura y geo-objeto (escena «metrica», bloque propio).
 *
 * Ficha de tarea
 *   Promesa: elegir la relación métrica por lo que la figura garantiza (ángulo recto, ángulo agudo u obtuso, una
 *     ceviana, solo los tres lados, rectas que cortan una circunferencia, cuatro puntos en una circunferencia) y
 *     comprobar esa condición antes de calcular.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: calcula alturas, catetos y proyecciones; lados frente a ángulos agudos u obtusos y la clase de
 *     un triángulo por sus lados; medianas, bisectrices y cevianas; áreas con Herón; tramos de cuerdas, secantes y
 *     tangentes; diagonales de un cuadrilátero inscrito.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿qué fórmula uso?»: la que corresponde a lo que la figura garantiza.
 *
 * Notación (propuesta §5): triángulo ABC con a = BC, b = CA y c = AB; en la idea 1, recto en B (b es la hipotenusa), la
 * altura BH = h y las proyecciones m = AH y n = HC; en la idea 2, m es la proyección de c sobre la recta de a. En
 * Stewart, los segmentos van por sus puntos (BD, AD, DC), para que m y n sigan siendo solo proyecciones.
 * Colores (un color por papel en toda la unidad; propuesta §6): naranja (c-o) el tramo o la proyección que toca A (m, AH,
 * AD, PA) y el par AB, CD de Ptolomeo; turquesa (c-i) el que toca C (n, HC, DC, PB) y el par AD, BC; carmín (c-h) los
 * ángulos; violeta (c-f) solo lo pedido, en el texto del resuelto y en la respuesta; en las figuras lo pedido va con «?»
 * en tinta. Sin verde. La prueba de la unidad lo comprueba en todas las figuras.
 * Códigos: GE7, GE4 y GE11 (con la ficha BG08) documentados o parciales; GE18 y GE-SEG-diferencia de la investigación;
 * GE-RM, GE-EUC, GE-MED, GE-HER, GE-POT y GE-PTO, hipótesis (docs/investigacion/geometria-ideas-erroneas.md).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  if (nodo) require('../../../nucleo/kit/piezas/geo-metricas-3d.js');
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'), require('../../../nucleo/kit/piezas/geo-objeto.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura'], root.Kit.piezas['geo-objeto']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G, PO) {
  'use strict';
  const U = G.util;
  const f = (x, d = 2) => Kit.formatear(x, d);
  const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  // «=» si el número sale exacto con dos decimales; si no, «≈» (lección 1 de la etapa 5).
  const exacto = x => casi(Math.round(x * 100) / 100, x, 1e-9);
  const ig = x => (exacto(x) ? ' = ' : ' ≈ ');
  const m_ = x => `${f(x)} m`, cm = x => `${f(x)} cm`, m2 = x => `${f(x)} m²`, cm2 = x => `${f(x)} cm²`, km = x => `${f(x)} km`;
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t }), dF = t => ({ v: 'c-f', t });
  const sup2 = x => ({ sup: [x, '2'] });
  const frac = (a, b) => ({ frac: [a, b] });
  const raiz = x => ({ raiz: [x] });
  // Entre dos igualdades, «y» o una flecha (un «·» se leía como un producto; auditoría de Circunferencia, M3).
  const Y = '   y   ', FL = '   →   ';
  // En «La regla», cada igualdad en su propio renglón (Gerson): la app parte la regla grande en este separador.
  const RL = '   ·   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros.
  // Auditoría del 1 dic: antes cambiaba un espacio por otro espacio igual (no hacía nada) y las cadenas se partían
  // después de «=». Los separadores (Y, FL, RL) y todo tramo de varios espacios dentro de una cadena quedan con espacios
  // normales: por ahí sí se parte la línea. Lo prueba contenido/teoria/geometria/junto.test.js.
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === RL ? x : x.replace(/(?<! ) (?! )/g, '\u00a0')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  const GO = 'geo-objeto';
  const figO = (datos, estado = {}) => ({ pieza: GO, datos, estado });
  const NO_ESC = ' El dibujo no está a escala.';
  const enPantalla = (datos, p) => PO.aPantalla(datos, p);
  const alPlano = (datos, p) => PO.aPlano(datos, p);
  // Raíz como texto: «6», «2√13» o «√97»; el número que la acompaña se calcula (regla 1).
  function rz(n2) {
    const r = Math.round(Math.sqrt(n2));
    if (r * r === n2) return String(r);
    let k = 1, q = n2;
    for (let i = Math.floor(Math.sqrt(n2)); i > 1; i--) if (n2 % (i * i) === 0) { k = i; q = n2 / (i * i); break; }
    return k > 1 ? `${k}√${q}` : `√${q}`;
  }
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Las opciones: la correcta y los errores que dan un valor distinto (positivo); siempre 4 si se puede.
  function ops(correcta, distractores, fmt, n = 4) {
    const vistos = new Set([fmt(correcta)]);
    const out = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!Number.isFinite(d.valor) || d.valor <= 0) continue;
      // Auditoría del 1 dic: un distractor a menos del 2 % de la correcta (13,41 junto a 13,42) no mide un error, confunde.
      if (Math.abs(d.valor - correcta) < 0.02 * Math.abs(correcta)) continue;
      const txt = fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return out.slice(0, n);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción (lección 8): firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:[ \u00a0\u202f]\d{3})*(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  // Una figura de geo-figura dentro de la escena «metrica» de geo-objeto (como nt() de Puntos notables).
  //   pts: { id: [x, y] }; letra: { id: texto | null } (sin entrada, la letra es el id; un id que empieza por «~» es de
  //   ayuda: sin punto ni letra); ver: { id: { …props } }; segs: [[de, a, { … }]]; angs; circs; regiones; lados (rótulos
  //   de un lado entero), llaves, libres; obj: { tipo, … }; vista, alto, alt, fijas: ids cuya letra no se acomoda.
  function fg(o) {
    const puntos = [];
    for (const [id, p] of Object.entries(o.pts)) {
      const q = { id, x: p[0], y: p[1] }, ayuda = id[0] === '~';
      const letra = o.letra && Object.prototype.hasOwnProperty.call(o.letra, id) ? o.letra[id] : id;
      if (ayuda) q.sinPunto = true; else if (letra) Object.assign(q, { rotulo: letra, lado: 90 });
      Object.assign(q, (o.ver || {})[id] || {});
      puntos.push(q);
    }
    const segmentos = (o.segs || []).map(([de, a, x]) => Object.assign({ de, a }, x || {}));
    const angulos = (o.angs || []).map(a => Object.assign({ radio: 16, holgura: 6 }, a));
    const fig = { alt: o.alt, alto: o.alto || 230, puntos, segmentos, angulos };
    if (o.regiones) fig.regiones = o.regiones;
    if (o.circs) fig.circulos = o.circs;
    if (o.arcos) fig.arcos = o.arcos;
    const xs = puntos.filter(q => q.id[0] !== '~').map(q => q.x), ys = puntos.filter(q => q.id[0] !== '~').map(q => q.y);
    fig.vista = o.vista || { x: [Math.min(...xs) - 1.2, Math.max(...xs) + 1.2], y: [Math.min(...ys) - 1.2, Math.max(...ys) + 1.2] };
    PO.acomodarLetras(fig, puntos.filter(q => q.rotulo && !(o.fijas || []).includes(q.id)).map(q => q.id), o.evita || {});
    const F = Object.assign({ objeto: 'metrica', tipo: 'examen' }, o.obj || {}, { figura: fig },
      o.llaves ? { llaves: o.llaves } : {}, o.lados ? { ladosRot: o.lados } : {}, o.cotas && o.cotas.length ? { cotas: o.cotas } : {}, o.libres ? { libres: o.libres } : {}, o.manija ? { manija: o.manija } : {});
    return acomodarRotulos(F);
  }
  // Si un rótulo de lado pisa algo, se prueban otros lugares (el otro costado, más cerca de una punta, más o menos aire),
  // hasta que todos caben (como en Puntos notables).
  function acomodarRotulos(F) {
    const rs = F.ladosRot || [];
    if (!rs.length) return F;
    const cortes = () => { const c = new Set([Infinity]); for (const r of rs) if (r.desde !== undefined) c.add(r.desde); return [...c]; };
    const ok = () => cortes().every(k => PO.escenaCabe(F, k));
    if (ok()) return F;
    const P = Object.fromEntries(F.figura.puntos.map(q => [q.id, [q.x, q.y]]));
    const opciones = rs.map(r => {
      const p = P[r.de], q = P[r.a]; if (!p || !q) return [Object.assign({}, r)];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], nn = [-(q[1] - p[1]), q[0] - p[0]], out = [];
      for (const ref of [r.ref, [m[0] + nn[0], m[1] + nn[1]], [m[0] - nn[0], m[1] - nn[1]]]) for (const en of [r.en === undefined ? 0.5 : r.en, 0.3, 0.7, 0.2, 0.8]) for (const dist of [r.dist === undefined ? 5 : r.dist, 2, 9])
        out.push({ ref, en, dist });
      return out;
    });
    const base = rs.map(r => Object.assign({}, r));
    const prueba = k => { if (k === rs.length) return ok(); for (const x of opciones[k]) { Object.assign(rs[k], x); if (prueba(k + 1)) return true; } Object.assign(rs[k], base[k]); return false; };
    if (rs.length <= 3) prueba(0);
    return F;
  }
  // Un triángulo con la base AC en el eje x: A(0, 0), C(b, 0) y B arriba, con BA = c y BC = a.
  const triBase = (a, b, c) => { const x = (c * c - a * a + b * b) / (2 * b); return { A: [0, 0], C: [b, 0], B: [x, Math.sqrt(Math.max(0, c * c - x * x))] }; };
  const existe = (a, b, c) => a < b + c && b < a + c && c < a + b;
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [20, 21, 29]];
  const lado = (de, a, texto, o = {}) => Object.assign({ de, a, texto, dist: 5 }, o);

  // ======================= Idea 1: la altura y sus proyecciones =======================
  // Objeto de la primera pantalla: el tijeral de un techo (escena «metrica», tipo «techo»; dibujo de prueba). Las vigas AB
  // y BC se cruzan en ángulo recto en la cumbrera B, el tirante AC es la hipotenusa y el pendolón BH, la altura.
  // Cambia: dónde está la cumbrera (AH). · Permanece: el tirante de 10 m y el ángulo recto en B. · Progresa: AH ÷ BH frente
  // a BH ÷ HC. · Se reserva: el cuadrado (BH² = AH · HC) y los catetos (la predicción y «Mira»). · Debe verse: las dos
  // razones son siempre iguales.
  //   figRec(m, n, o): triángulo rectángulo en B con AH = m y HC = n. o.dib = [m', n'] lo dibuja con otras medidas (no a
  //   escala); o.rot = { AH, HC, BH, AB, BC, AC } los rótulos («?» en tinta); o.techo: con el tijeral y la casa; o.tri:
  //   sombrea ABH y BCH desde ese corte; o.vista, o.alto, o.alt.
  function figRec(m, n, o = {}) {
    const [dm, dn] = o.dib || (o.noEscala ? dibOtro(m, n) : [m, n]), b = dm + dn, h = Math.sqrt(dm * dn);
    const pts = { A: [0, 0], B: [dm, h], C: [b, 0], H: [dm, 0] };
    const rot = o.rot || {}, col = (k, c) => (rot[k] === '?' && k !== 'BH' ? undefined : c);
    const segs = [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['A', 'H', { color: col('AH', 'o'), grosor: 'variable' }],
      ['H', 'C', { color: col('HC', 'i'), grosor: 'variable' }], ['B', 'H', { color: 'h', grosor: 'variable' }]];
    const lados = [];
    const L = (k, de, a, ref, c, x = {}) => { if (rot[k] !== undefined) lados.push(lado(de, a, rot[k], Object.assign({ ref, color: col(k, c) }, x))); };
    L('AH', 'A', 'H', 'B', 'o'); L('HC', 'H', 'C', 'B', 'i'); L('BH', 'B', 'H', o.bhRef || 'A', 'h', { en: 0.45 });
    L('AB', 'A', 'B', 'C', undefined); L('BC', 'B', 'C', 'A', undefined);
    const cotas = rot.AC !== undefined ? [{ de: 'A', a: 'C', texto: rot.AC, ref: 'B', dist: 30 }] : [];
    const regiones = o.tri !== undefined ? [{ puntos: ['A', 'B', 'H'], color: 'o', opacidad: 0.14, desde: o.tri }, { puntos: ['B', 'C', 'H'], color: 'i', opacidad: 0.14, desde: o.tri }] : undefined;
    const mx = b * 0.09, abajo = o.techo ? b * 0.3 : rot.AC !== undefined ? b * 0.22 : b * 0.12;
    const arcos = o.semi ? [{ centro: [b / 2, 0], r: b / 2, de: 0, a: 180, grosor: 'fino' }] : undefined;
    return fg({ pts, segs, lados, cotas, regiones, arcos, letra: o.letras || {},
      angs: [{ en: 'B', de: 'A', a: 'C' }, { en: 'H', de: 'C', a: 'B', radio: 10 }],
      ver: { A: { lado: 200 }, C: { lado: 340 }, B: { lado: 90 }, H: { lado: 270 } }, fijas: ['A', 'B', 'C'],
      obj: o.techo ? { tipo: 'techo', vigas: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['B', 'H']], pared: ['A', 'C'] } : { tipo: 'examen' },
      vista: o.vista || { x: [-mx, b + mx], y: [-abajo, Math.max(h, b * 0.25) + mx] }, alto: o.alto || 230, manija: o.manija,
      alt: o.alt || `Un triángulo rectángulo en B; la altura BH parte la hipotenusa AC en AH y HC.` });
  }
  // Otras proporciones para dibujar (lo pedido no se mide en el dibujo; lección 5 de la etapa 5).
  function dibOtro(m, n) { const b = m + n, r = m / b, r2 = Math.abs(r - 0.3) > 0.14 ? 0.3 : 0.64; return [b * r2, b * (1 - r2)]; }
  const VJ1 = { x: [-0.8, 10.8], y: [-2.8, 5.9] };
  const techoJ = m => figRec(m, 10 - m, { techo: true, vista: VJ1, manija: 'B', rot: Object.assign({}, m >= 2.5 ? { AH: m_(m) } : {}, 10 - m >= 2.5 ? { HC: m_(10 - m) } : {}),
    alt: `El tijeral de un techo con el tirante AC de 10 m: las vigas inclinadas se cruzan en ángulo recto en la cumbrera B, y el pendolón BH cae a ${m_(m)} de A.` });
  // Lo que dice la lectura: el pendolón y las dos razones, iguales (con «≈» cuando no salen exactas).
  function lecturaRec(v) {
    const m = v.m, n = 10 - m, h = Math.sqrt(m * n), r = m / h;
    return [dH('BH'), ig(h), m_(h), '; ', dO('AH'), ' ÷ ', dH('BH'), ' = ', dH('BH'), ' ÷ ', dI('HC'), ig(r), f(r)];
  }

  // Datos de la idea 1 (una línea cada uno; herramientas, no el paso hecho).
  const D_REC = 'En un triángulo rectángulo en B, la altura BH = h parte la hipotenusa AC = b en m = AH y n = HC.';
  const D_LADOS = 'Los catetos son c = AB, que toca a A, y a = BC, que toca a C.';
  const D_RELh = ['La altura: ', junto([sup2('h'), ' = m · n'])];
  const D_RELc = ['Los catetos: ', junto([sup2('c'), ' = b · m']), Y, junto([sup2('a'), ' = b · n'])];
  const D_RELx = ['Cateto por cateto: ', junto('a · c = b · h')];
  const D_REL = [D_RELh, D_RELc, D_RELx];
  const D_PIT = 'Pitágoras: en un triángulo rectángulo, la suma de los cuadrados de los catetos es el cuadrado de la hipotenusa.';
  const D_AREA = 'Área de un triángulo: base por altura, entre 2.';
  const D_SEMI = 'Un ángulo inscrito que abarca una semicircunferencia es recto.';
  const D_REC1 = [D_REC, D_LADOS, ...D_REL];

  // Los 15 ejemplos (cuentas rehechas aparte en el scratchpad: e10/geometria/cuentas.py, idea 1).
  const EJ1 = [];
  const ej1 = (m, n, rot, alt, o = {}) => figO(figRec(m, n, Object.assign({ rot, alt, noEscala: Object.values(rot).includes('?') }, o)));
  EJ1.push({ nivel: 1, titulo: 'La altura con dos tramos',
    figura: ej1(2, 8, { AH: '2 cm', HC: '8 cm', BH: '?' }, 'Triángulo rectángulo en B; la altura BH parte AC en AH = 2 cm y HC = 8 cm.'),
    enunciado: 'En el triángulo ABC, recto en B, la altura BH parte la hipotenusa en AH = 2 cm y HC = 8 cm. ¿Cuánto mide BH?',
    datos: D_REC1,
    solucion: [{ texto: 'La altura al cuadrado es el producto de las dos proyecciones:', ecuacion: junto(['BH² = 2 · 8 = 16', FL, 'BH = ', dF('4 cm')]) }],
    respuesta: [junto('BH = '), dF('4 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Un cateto y su proyección',
    enunciado: 'En el triángulo ABC, recto en B, la hipotenusa AC mide 25 cm y la proyección de AB sobre ella mide AH = 9 cm. ¿Cuánto mide AB?',
    datos: D_REC1,
    solucion: [{ texto: 'El cateto AB toca a A, así que va con su proyección AH:', ecuacion: junto(['AB² = 25 · 9 = 225', FL, 'AB = ', dF('15 cm')]) }],
    respuesta: [junto('AB = '), dF('15 cm')] });
  EJ1.push({ nivel: 1, titulo: 'El cateto de la derecha',
    figura: ej1(10, 8, { HC: '8 cm', AC: 'AC = 18 cm', BC: '?' }, 'Triángulo rectángulo en B con la hipotenusa AC de 18 cm y HC = 8 cm.'),
    enunciado: 'En el triángulo ABC, recto en B, la hipotenusa AC mide 18 cm y la altura BH deja HC = 8 cm. ¿Cuánto mide BC?',
    datos: D_REC1,
    solucion: [{ texto: 'BC toca a C, así que va con la proyección HC:', ecuacion: junto(['BC² = 18 · 8 = 144', FL, 'BC = ', dF('12 cm')]) }],
    respuesta: [junto('BC = '), dF('12 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Cateto por cateto',
    enunciado: 'Un triángulo rectángulo tiene catetos de 6 cm y 8 cm, y su hipotenusa mide 10 cm. ¿Cuánto mide la altura que va a la hipotenusa?',
    datos: D_REC1,
    solucion: [{ texto: 'Cateto por cateto es hipotenusa por altura:', ecuacion: junto(['6 · 8 = 10 · h', FL, 'h = 48 ÷ 10 = ', dF('4,8 cm')]) }],
    respuesta: [junto('h = '), dF('4,8 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Las vigas del techo',
    figura: ej1(25 / 13, 144 / 13, { AB: '5 m', BC: '12 m', AC: '?' }, 'El tijeral de un techo con las vigas AB de 5 m y BC de 12 m, en ángulo recto en B.', { techo: true }),
    enunciado: 'Las vigas inclinadas de un techo se cruzan en ángulo recto en la cumbrera B y miden AB = 5 m y BC = 12 m. ¿Cuánto mide el tirante AC?',
    datos: [D_PIT],
    solucion: [{ texto: 'El tirante es la hipotenusa del triángulo ABC:', ecuacion: junto(['AC² = 25 + 144 = 169', FL, 'AC = ', dF('13 m')]) }],
    respuesta: [junto('AC = '), dF('13 m')] });

  EJ1.push({ nivel: 2, titulo: 'Primero la hipotenusa',
    figura: ej1(5, 15, { AH: '5 cm', HC: '15 cm', AB: '?' }, 'Triángulo rectángulo en B; AH = 5 cm y HC = 15 cm.'),
    enunciado: 'En el triángulo ABC, recto en B, la altura BH parte la hipotenusa en AH = 5 cm y HC = 15 cm. ¿Cuánto mide AB?',
    datos: D_REC1,
    solucion: [{ texto: 'Primero, la hipotenusa entera:', ecuacion: junto('AC = 5 + 15 = 20') },
      { texto: 'AB toca a A y va con AH:', ecuacion: junto(['AB² = 20 · 5 = 100', FL, 'AB = ', dF('10 cm')]) }],
    respuesta: [junto('AB = '), dF('10 cm')] });
  EJ1.push({ nivel: 2, titulo: 'Altura desde los catetos',
    enunciado: 'Los catetos de un triángulo rectángulo miden 15 cm y 20 cm. ¿Cuánto mide la altura que va a la hipotenusa?',
    datos: [D_PIT, ...D_REC1],
    solucion: [{ texto: 'Con Pitágoras, la hipotenusa:', ecuacion: junto(['b² = 225 + 400 = 625', FL, 'b = 25']) },
      { texto: 'Cateto por cateto es hipotenusa por altura:', ecuacion: junto(['15 · 20 = 25 · h', FL, 'h = ', dF('12 cm')]) }],
    respuesta: [junto('h = '), dF('12 cm')] });
  EJ1.push({ nivel: 2, titulo: 'La proyección que falta',
    figura: ej1(3, 12, { AH: '3 cm', BH: '6 cm', AC: '?' }, 'Triángulo rectángulo en B con la altura BH = 6 cm y AH = 3 cm.'),
    enunciado: 'En el triángulo ABC, recto en B, la altura BH mide 6 cm y AH = 3 cm. ¿Cuánto mide la hipotenusa AC?',
    datos: D_REC1,
    solucion: [{ texto: 'La otra proyección sale de la altura:', ecuacion: junto(['36 = 3 · HC', FL, 'HC = 12']) },
      { texto: 'La hipotenusa es la suma de las dos proyecciones:', ecuacion: junto(['AC = 3 + 12 = ', dF('15 cm')]) }],
    respuesta: [junto('AC = '), dF('15 cm')] });
  EJ1.push({ nivel: 2, titulo: 'Proyección desde los catetos',
    enunciado: 'Un triángulo ABC es recto en B, con AB = 12 cm y BC = 9 cm. ¿Cuánto mide la proyección AH de AB sobre la hipotenusa?',
    datos: [D_PIT, ...D_REC1],
    solucion: [{ texto: 'Con Pitágoras, la hipotenusa:', ecuacion: junto(['AC² = 144 + 81 = 225', FL, 'AC = 15']) },
      { texto: 'AB va con AH:', ecuacion: junto(['144 = 15 · AH', FL, 'AH = ', dF('9,6 cm')]) }],
    respuesta: [junto('AH = '), dF('9,6 cm')] });
  EJ1.push({ nivel: 2, titulo: 'El pendolón de 3 m',
    figura: ej1(1.6, 8.4, { BH: '3 m', AC: 'AC = 10 m', AH: '?' }, 'El tijeral de un techo con el tirante de 10 m y el pendolón de 3 m.', { techo: true }),
    enunciado: 'Un techo con la cumbrera en ángulo recto tiene un tirante de 10 m y un pendolón de 3 m. El pendolón queda más cerca de A. ¿Cuánto mide AH?',
    datos: D_REC1,
    solucion: [{ texto: 'Se llama x a AH. HC es lo que falta para 10, y el producto de los tramos es 3²:', ecuacion: junto(['AH = x', Y, 'HC = 10 − x', FL, 'x(10 − x) = 9']) },
      { texto: 'Los números que suman 10 y multiplicados dan 9 son 1 y 9; el más chico es AH:', ecuacion: junto(['AH = ', dF('1 m')]) }],
    respuesta: [junto('AH = '), dF('1 m')] });

  EJ1.push({ nivel: 3, titulo: 'Área en una semicircunferencia',
    figura: ej1(4, 12, { AH: '4 cm', AC: 'AC = 16 cm' }, 'Una semicircunferencia de diámetro AC = 16 cm; B en el arco y su proyección H con AH = 4 cm.', { semi: true }),
    enunciado: 'B está en una semicircunferencia de diámetro AC = 16 cm, y la perpendicular desde B cae en H con AH = 4 cm. ¿Cuál es el área del triángulo ABC?',
    alternativas: ['64 cm²', '32√3 cm²', '16√3 cm²', '64√3 cm²', '48 cm²'],
    datos: [D_SEMI, D_REC, ...D_REL, D_AREA],
    solucion: [{ texto: 'B ve el diámetro en ángulo recto, y BH es la altura: HC = 12 cm.', ecuacion: junto(['BH² = 4 · 12 = 48', FL, 'BH = 4√3']) },
      { texto: 'Con la base AC y la altura BH:', ecuacion: junto(['16 · 4√3 ÷ 2 = ', dF('32√3 cm²')]) },
      { texto: '64 cm² usa el lado AB = 8 cm como altura; 16√3 cm² divide entre 4; 64√3 cm² olvida el ÷ 2; 48 cm² usa h² en vez de h.' }],
    respuesta: [dF('32√3 cm²')] });
  EJ1.push({ nivel: 3, titulo: 'Dos tangentes paralelas',
    figura: figO(fg({ pts: { O: [0, 0], A: [0, -3], B: [0, 3], P: [2, -3], Q: [4.5, 3], T: [2 + 2 * 0.3846153846, -3 + 2 * 0.9230769231] },
      segs: [['A', 'B', { discontinua: true }], ['P', 'Q'], ['A', 'P', { grosor: 'variable', color: 'o' }], ['B', 'Q', { grosor: 'variable', color: 'i' }], ['O', 'T', { grosor: 'fino' }], ['O', 'P', { grosor: 'fino' }], ['O', 'Q', { grosor: 'fino' }]],
      circs: [{ centro: 'O', r: 3 }], lados: [lado('A', 'P', '3 cm', { ref: 'B', color: 'o', en: 0.4 }), lado('B', 'Q', '12 cm', { ref: 'A', color: 'i' })],
      ver: { O: { lado: 180 }, A: { lado: 270 }, B: { lado: 90 }, P: { lado: 0 }, Q: { lado: 0 }, T: { lado: 20 } }, fijas: ['O', 'A', 'B', 'P', 'Q', 'T'],
      vista: { x: [-4.2, 6.8], y: [-4.4, 4.4] }, alto: 230,
      alt: 'Una circunferencia de diámetro AB con las tangentes en A y en B, paralelas; una tercera tangente la toca en T y corta a las otras en P y Q.' })),
    enunciado: 'AB es diámetro de una circunferencia de centro O. Las tangentes en A y en B son paralelas, y una tercera tangente las corta en P y Q, con PA = 3 cm y QB = 12 cm. ¿Cuánto mide AB?',
    alternativas: ['6 cm', '12 cm', '15 cm', '7,5 cm', '18 cm'],
    datos: ['Las dos tangentes trazadas desde un punto miden igual.', 'OP y OQ son bisectrices de los ángulos en P y en Q, y el ángulo POQ es recto.', 'En un triángulo rectángulo, el cuadrado de la altura a la hipotenusa es el producto de las dos proyecciones.'],
    solucion: [{ texto: 'Desde P y desde Q, las tangentes miden igual: PT = 3 y TQ = 12. En el triángulo POQ, recto en O, OT es la altura.', ecuacion: junto(['OT² = 3 · 12 = 36', FL, 'OT = 6']) },
      { texto: 'OT es un radio, y AB es el diámetro:', ecuacion: junto(['AB = 2 · 6 = ', dF('12 cm')]) },
      { texto: '6 cm es el radio; 15 cm suma 3 y 12; 7,5 cm es su promedio; 18 cm es 3 · 12 ÷ 2.' }],
    respuesta: [junto('AB = '), dF('12 cm')] });
  EJ1.push({ nivel: 3, titulo: 'Un cateto desde la altura',
    figura: ej1(9, 16, { AB: '15 cm', BH: '12 cm', BC: '?' }, 'Triángulo rectángulo en B con AB = 15 cm y la altura BH = 12 cm.'),
    enunciado: 'En el triángulo ABC, recto en B, AB = 15 cm y la altura BH mide 12 cm. ¿Cuánto mide BC?',
    datos: [D_PIT, ...D_REC1],
    solucion: [{ texto: 'En el triángulo ABH, recto en H, Pitágoras da AH:', ecuacion: junto(['AH² = 225 − 144 = 81', FL, 'AH = 9']) },
      { texto: 'La altura da HC, y con eso la hipotenusa:', ecuacion: junto(['144 = 9 · HC', FL, 'HC = 16', FL, 'AC = 25']) },
      { texto: 'BC toca a C y va con HC:', ecuacion: junto(['BC² = 25 · 16 = 400', FL, 'BC = ', dF('20 cm')]) }],
    respuesta: [junto('BC = '), dF('20 cm')] });
  // Lector en frío (1 dic): sin dibujo no se veía «la paralela». Figura sin escala (diagonales iguales en el dibujo).
  EJ1.push({ nivel: 3, titulo: 'Trapecio de diagonales perpendiculares',
    figura: figO(fg({ pts: (() => { const B = [1, 8], C = [7, 8], D = [1 + 64 / 7, 0], sP = 6 / (7 + 64 / 7);
        return { A: [0, 0], B, C, D, E: [C[0] + D[0] - B[0], 0], H: [7, 0], '~o': [B[0] + sP * (D[0] - B[0]), 8 - 8 * sP] }; })(), letra: {},
      segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['A', 'D', { grosor: 'contorno' }],
        ['A', 'C', { grosor: 'variable' }], ['B', 'D', { grosor: 'variable' }], ['C', 'E', { discontinua: true, grosor: 'fino' }], ['D', 'E', { discontinua: true, grosor: 'fino' }],
        ['C', 'H', { color: 'h', grosor: 'variable', discontinua: true }]],
      angs: [{ en: '~o', de: 'C', a: 'D', radio: 10 }, { en: 'H', de: 'D', a: 'C', radio: 9 }],
      lados: [lado('C', 'H', '?', { ref: 'D', color: 'h', en: 0.4 })],
      ver: { A: { lado: 210 }, B: { lado: 130 }, C: { lado: 50 }, D: { lado: 300 }, E: { lado: 330 }, H: { lado: 240 } }, fijas: ['A', 'B', 'C', 'D', 'E', 'H'],
      vista: { x: [-1.6, 17.6], y: [-2.2, 9.8] }, alto: 240,
      alt: 'El trapecio ABCD, con bases BC y AD y sus diagonales AC y BD, que se cruzan en ángulo recto. Por C, en punteado, la paralela a BD llega a E en la prolongación de AD, y la altura CH cae sobre AD.' })),
    enunciado: 'Las diagonales de un trapecio son perpendiculares y miden 15 cm y 20 cm. ¿Cuánto mide su altura? El dibujo no está a escala.',
    alternativas: ['12 cm', '17,5 cm', '25 cm', '9 cm', '16 cm'],
    datos: ['Por C se traza la paralela a BD hasta la prolongación de AD, en E: BCED es un paralelogramo y CE = BD.', D_PIT, D_RELx],
    solucion: [{ texto: 'CE es paralela a BD, y BD es perpendicular a AC: el triángulo ACE es rectángulo en C, con catetos AC = 15 y CE = 20.', ecuacion: junto(['AE² = 225 + 400 = 625', FL, 'AE = 25']) },
      { texto: 'AE está en la recta de la base AD, así que la altura del trapecio, CH, es la altura de ACE. Cateto por cateto:', ecuacion: junto(['15 · 20 = 25 · h', FL, 'h = ', dF('12 cm')]) },
      { texto: '17,5 cm es el promedio de las diagonales; 25 cm es la hipotenusa; 9 cm y 16 cm son las proyecciones.' }],
    respuesta: [junto('h = '), dF('12 cm')] });
  EJ1.push({ nivel: 3, titulo: 'Un punto dentro del rectángulo',
    enunciado: 'P está dentro del rectángulo ABCD, con PA = 4 cm, PB = 5 cm y PC = 6 cm. ¿Cuánto mide PD?',
    datos: [['Teorema de Marlen: si P está dentro de un rectángulo ABCD, ', junto('PA² + PC² = PB² + PD²'), '.'], 'Sale de aplicar Pitágoras con las proyecciones de P sobre los lados.'],
    solucion: [{ texto: 'PA y PC van a vértices opuestos, igual que PB y PD:', ecuacion: junto('16 + 36 = 25 + PD²') },
      { texto: 'Despejando:', ecuacion: junto(['PD² = 27', FL, 'PD = 3√3 ≈ ', dF('5,2 cm')]) }],
    respuesta: [junto('PD = '), dF('3√3 cm ≈ 5,2 cm')] });

  const PRED1 = 'Otro techo con la cumbrera en ángulo recto: el pendolón parte el tirante en AH = 4 m y HC = 9 m. ¿Cuánto mide el pendolón BH? El dibujo no está a escala.';

  // Así se resuelve (tres tipos, de otra lista que «Ahora tú»): el par desde el tirante y AH; el pendolón desde los dos
  // pares; dónde cae el pendolón con el tirante y un par.
  const CAT_BM = [[10, 2.5], [8, 2], [9, 1], [12, 3], [25, 16], [18, 8], [16, 4], [20, 5], [13, 1], [26, 8]];
  function resuelveRec(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [b, m] = r.de(CAT_BM), c = Math.sqrt(b * m);
      return {
        enunciado: `Un techo con la cumbrera B en ángulo recto tiene un tirante AC de ${f(b)} m, y el pendolón cae a ${f(m)} m de A. ¿Cuánto mide la viga AB?${NO_ESC}`,
        datos: D_REC1,
        dibujo: figO(figRec(m, b - m, { techo: true, noEscala: true, rot: { AH: m_(m), AB: '?' }, alt: `El tijeral de un techo con el tirante de ${m_(b)} y AH = ${m_(m)}.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la viga AB, que es un cateto del triángulo ABC, recto en B.' },
          { tipo: 'datos', texto: `La hipotenusa es el tirante, AC = ${f(b)} m, y la proyección de AB sobre ella es AH = ${f(m)} m.` },
          { tipo: 'regla', texto: 'Cada cateto al cuadrado es la hipotenusa por la proyección que lo toca; AB toca a A, así que va con AH.', ecuacion: junto([sup2('c'), ' = b · ', dO('m')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz:', ecuacion: junto([`AB² = ${f(b)} · ${f(m)} = ${f(b * m)}`, FL, 'AB = ', dF(m_(c))]) },
          { tipo: 'sentido', texto: `AB = ${f(c)} m es menor que el tirante de ${f(b)} m, como debe ser un cateto, y mayor que AH = ${f(m)} m.` },
        ],
        respuesta: [junto('AB = '), dF(m_(c))],
      };
    }
    if (t === 1) {
      const [p, q, h] = r.de(TRIPLES.slice(0, 7)), k = r.de([1, 2]), a = p * k, c = q * k, b = h * k, x = a * c / b;
      return {
        enunciado: `Las vigas inclinadas de un techo se cruzan en ángulo recto y miden AB = ${c} m y BC = ${a} m. ¿Cuánto mide el pendolón BH?${NO_ESC}`,
        datos: [D_PIT, ...D_REC1],
        dibujo: figO(figRec(c * c / b, a * a / b, { techo: true, noEscala: true, rot: { AB: m_(c), BC: m_(a), BH: '?' }, alt: `El tijeral de un techo con las vigas de ${m_(c)} y ${m_(a)}.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el pendolón BH, la altura que va a la hipotenusa AC.' },
          { tipo: 'datos', texto: `Los catetos miden c = ${c} m y a = ${a} m; falta la hipotenusa.` },
          { tipo: 'regla', texto: 'Con Pitágoras sale la hipotenusa, y cateto por cateto es hipotenusa por altura.', ecuacion: junto('a · c = b · h') },
          { tipo: 'cuentas', texto: 'Primero la hipotenusa, con Pitágoras:', ecuacion: junto([`b² = ${f(c * c)} + ${f(a * a)} = ${f(b * b)}`, FL, `b = ${b}`]) },
          { tipo: 'cuentas', texto: 'Después, cateto por cateto:', ecuacion: junto([`${a} · ${c} = ${b} · h`, FL, 'h = ', dF(m_(x))]) },
          { tipo: 'sentido', texto: `El pendolón, de ${f(x)} m, es más corto que las dos vigas, porque cada viga es una hipotenusa de un triángulo más chico.` },
        ],
        respuesta: [junto('BH = '), dF(m_(x))],
      };
    }
    const [p, q, h] = r.de(TRIPLES), k = r.de([1, 2, 3]), c = p * k, b = h * k, m = c * c / b;
    return {
      enunciado: `Un techo con la cumbrera en ángulo recto tiene un tirante de ${b} m y la viga AB mide ${c} m. ¿A qué distancia de A cae el pendolón?${NO_ESC}`,
      datos: D_REC1,
      dibujo: figO(figRec(m, b - m, { techo: true, noEscala: true, rot: { AB: m_(c), AH: '?' }, alt: `El tijeral de un techo con el tirante de ${m_(b)} y la viga AB de ${m_(c)}.` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden AH, la proyección dla viga AB sobre el tirante.' },
        { tipo: 'datos', texto: `La hipotenusa mide b = ${b} m y el cateto que toca a A, c = ${c} m.` },
        { tipo: 'regla', texto: 'El cateto al cuadrado es la hipotenusa por su proyección:', ecuacion: junto([sup2('c'), ' = b · ', dO('m')]) },
        { tipo: 'cuentas', texto: 'Se despeja la proyección:', ecuacion: junto([`${f(c * c)} = ${b} · AH`, FL, 'AH = ', dF(m_(m))]) },
        { tipo: 'sentido', texto: `AH = ${f(m)} m es menor que AB = ${c} m: la proyección es más corta que el lado inclinado.` },
      ],
      respuesta: [junto('AH = '), dF(m_(m))],
    };
  }
  // «Ahora tú» de la idea 1. Tipos: la altura (h² = m · n); un cateto con m y n; la otra proyección; la cuerda en una
  // semicircunferencia; el área con m y n.
  const PARES_H = [[1, 4], [1, 9], [2, 8], [3, 12], [4, 16], [9, 16], [1, 16], [2, 18], [3, 27], [4, 25], [8, 18], [5, 20], [6, 24], [9, 25], [16, 25], [12, 27], [2, 32]];
  function casoH(r) {
    const [m, n] = r.de(PARES_H), h = Math.sqrt(m * n);
    return { pregunta: `En el triángulo ABC, recto en B, la altura BH parte la hipotenusa en AH = ${m} cm y HC = ${n} cm. ¿Cuánto mide BH?`,
      datos: D_REC1,
      opciones: ops(h, [
        { id: 'prom', valor: (m + n) / 2, error: 'GE18', siFuera: `Partir de AH y HC está bien, pero ${f((m + n) / 2)} cm es su promedio. La altura al cuadrado es su producto: h² = m · n.` },
        { id: 'pit', valor: Math.hypot(m, n), error: 'GE11', siFuera: 'Pensar en Pitágoras es natural, pero AH y HC no son catetos de ningún triángulo: están en la misma recta, la hipotenusa.' },
        { id: 'cuad', valor: m * n, error: 'GE18', siFuera: `El producto ${m} · ${n} = ${f(m * n)} está bien, pero es h², no h: falta sacar la raíz.` },
      ], cm),
      solucion: { texto: 'La altura al cuadrado es el producto de las proyecciones.', ecuacion: junto([`h² = ${m} · ${n} = ${f(m * n)}`, FL, 'h = ', dF(cm(h))]) } };
  }
  const PARES_C = [[1, 3], [4, 5], [9, 16], [2, 6], [3, 9], [8, 10], [4, 12], [5, 15], [9, 7], [16, 9], [1, 8], [2, 16], [4, 21], [9, 40]];
  function casoCat(r) {
    const [m, n] = r.de(PARES_C), b = m + n, c = Math.sqrt(m * b);
    return { pregunta: `En el triángulo ABC, recto en B, la altura BH deja AH = ${m} cm y HC = ${n} cm. ¿Cuánto mide el cateto AB?`,
      datos: D_REC1,
      opciones: ops(c, [
        { id: 'otra', valor: Math.sqrt(n * b), error: 'GE-RM1', siFuera: `Usar cateto² = b · proyección está bien, pero con HC sale BC. AB toca a A y va con AH = ${m} cm.` },
        { id: 'altura', valor: Math.sqrt(m * n), error: 'GE18', siFuera: `√(${m} · ${n}) está bien calculado, pero es la altura BH, no el cateto AB.` },
        { id: 'pit', valor: Math.sqrt(b * b - m * m), error: 'GE11', siFuera: `Pitágoras con la hipotenusa de ${b} cm está bien pensado, pero AH no es un cateto del triángulo ABC: es una proyección.` },
      ], cm),
      solucion: { texto: 'La hipotenusa es la suma de los dos tramos, y AB va con AH.', ecuacion: junto([`b = ${m} + ${n} = ${b}`, FL, `AB² = ${b} · ${m} = ${f(b * m)}`, FL, 'AB', ig(c), dF(cm(c))]) } };
  }
  const PARES_N = [[6, 3], [4, 2], [12, 9], [10, 5], [6, 2], [8, 4], [12, 8], [15, 9], [12, 6], [10, 4], [9, 3], [20, 16]];
  function casoN(r) {
    const [h, m] = r.de(PARES_N), n = h * h / m;
    return { pregunta: `En el triángulo ABC, recto en B, la altura BH mide ${h} cm y AH = ${m} cm. ¿Cuánto mide HC?`,
      datos: D_REC1,
      opciones: ops(n, [
        { id: 'medio', valor: m, error: 'GE8', siFuera: `Pensar que la altura cae en el medio de AC es natural, pero eso pasa solo si AB = BC. Aquí h² = m · n da otro HC.` },
        { id: 'resta', valor: h - m, error: 'GE-SEG-diferencia', siFuera: `Restar ${h} − ${m} no da un tramo: h y AH no están en la misma recta.` },
        { id: 'cateto', valor: Math.hypot(h, m), error: 'GE-RM3', siFuera: `Pitágoras en el triángulo ABH está bien hecho, pero da AB, no HC.` },
      ], cm),
      solucion: { texto: 'La altura al cuadrado es AH por HC.', ecuacion: junto([`${f(h * h)} = ${m} · HC`, FL, 'HC = ', dF(cm(n))]) } };
  }
  const SEMI = [[16, 4], [25, 9], [20, 5], [18, 2], [9, 1], [32, 2], [12, 3], [27, 3], [36, 4], [50, 2]];
  function casoSemi(r) {
    const [d, m] = r.de(SEMI), c = Math.sqrt(d * m);
    return { pregunta: `B está en una semicircunferencia de diámetro AC = ${d} cm; la perpendicular desde B a AC cae en H, con AH = ${m} cm. ¿Cuánto mide la cuerda AB?`,
      datos: [D_SEMI, ...D_REC1],
      opciones: ops(c, [
        { id: 'altura', valor: Math.sqrt(m * (d - m)), error: 'GE18', siFuera: `√(${m} · ${d - m}) está bien calculado, pero es BH, la altura. La cuerda AB es un cateto: va con la hipotenusa entera.` },
        { id: 'otra', valor: Math.sqrt((d - m) * d), error: 'GE-RM1', siFuera: 'Ver el ángulo recto en B está bien, pero con HC sale BC. AB toca a A y va con AH.' },
        { id: 'pit', valor: Math.sqrt(d * d - m * m), error: 'GE11', siFuera: 'Pitágoras con el diámetro está bien pensado, pero AH no es un cateto del triángulo ABC.' },
      ], cm),
      solucion: { texto: 'El ángulo B es recto, así que el cateto AB va con la hipotenusa AC y su proyección AH.', ecuacion: junto([`AB² = ${d} · ${m} = ${f(d * m)}`, FL, 'AB = ', dF(cm(c))]) } };
  }
  const AREA_MN = [[4, 16], [2, 8], [1, 9], [9, 16], [3, 12], [4, 9], [8, 18], [5, 20], [1, 4]];
  function casoArea(r) {
    const [m, n] = r.de(AREA_MN), b = m + n, h = Math.sqrt(m * n), c = Math.sqrt(b * m), S = b * h / 2;
    return { pregunta: `En el triángulo ABC, recto en B, la altura BH deja AH = ${m} cm y HC = ${n} cm. ¿Cuál es el área del triángulo ABC?`,
      datos: [...D_REC1, D_AREA],
      opciones: ops(S, [
        { id: 'lado', valor: b * c / 2, error: 'GE7', siFuera: `Base por altura entre 2 está bien, pero AB no es la altura de la base AC: está inclinado. La altura es BH.` },
        { id: 'sin2', valor: b * h, error: 'GE-RM4', siFuera: `AC · BH = ${f(b * h)} está bien, pero falta dividir entre 2.` },
        { id: 'hcuad', valor: b * m * n / 2, error: 'GE18', siFuera: `Usaste h² = ${f(m * n)} como si fuera la altura; falta sacar la raíz.` },
      ], cm2),
      solucion: { texto: `La base es AC, de ${b} cm, y la altura BH sale de los dos tramos:`, ecuacion: junto([`BH = √(${m} · ${n}) = ${f(h)}`, FL, `S = ${b} · ${f(h)} ÷ 2 = `, dF(cm2(S))]) } };
  }

  // ======================= En el mundo (Gerson, 28 nov; docs/teoria.md, 4k) =======================
  // Idea 1: la viga más fuerte que sale de un tronco. Fuente: Cyclopedia of Carpentry and Building (American Technical
  // Society, 1909), vol. 1, «Conversion of timber into lumber»: «divide the diameter into three equal parts and then draw
  // perpendiculars to this diameter at the division points» (verificado en la transcripción de chestofbooks.com, 1 dic);
  // P. N. Hasluck, Cassell's Carpentry and Joinery (1907), figura 152 «Strongest beam from a round log». La regla
  // de la idea lo explica: cada lado de la viga es un cateto del triángulo rectángulo inscrito en el diámetro, con
  // proyección d/3 o 2d/3; alto ÷ ancho = √2 ≈ 1,41 (Machinists' and Draftsmen's Handbook da 1,41). Pregunta con otro
  // tronco (30 cm): el lado corto es √(30 · 10); los errores salen de las opciones de la idea (altura, otra proyección,
  // la proyección como lado). Ningún número de la Predice (4, 9, 6).
  const TR = 30, TRm = TR / 3;
  const MUNDO_REC = {
    hecho: 'La viga más fuerte que sale de un tronco',
    parrafos: [
      'Una viga de madera aguanta más peso si es más alta que ancha, pero un tronco redondo pone un límite. ' +
        'Los manuales de carpintería dan una receta para sacar la viga más fuerte: se parte el diámetro del tronco en tres partes iguales y, en las dos marcas, se trazan perpendiculares hasta el borde, una hacia cada lado.',
      ['Los cuatro puntos del borde son las esquinas de la viga. Cada lado es un cateto de un triángulo rectángulo con el diámetro d como hipotenusa, y su proyección es un tercio o dos tercios de d:',
        { linea: junto(['ancho² = d · ', frac('d', '3')]) },
        { linea: junto(['alto² = d · ', frac('2d', '3')]) },
        'Por eso el alto queda unas 1,41 veces el ancho, que es la forma que más resiste con ese tronco.'],
    ],
    figura: figO(fg({
      // La viga de pie, como se aserra: ABCD es un rectángulo y el diámetro AC queda en diagonal (ancho √12, alto √24).
      pts: (() => { const w = Math.sqrt(3), h = Math.sqrt(6), A = [-w, -h], C = [w, h], u = [(C[0] - A[0]) / 6, (C[1] - A[1]) / 6];
        return { O: [0, 0], A, B: [w, -h], C, D: [-w, h], H: [A[0] + 2 * u[0], A[1] + 2 * u[1]], K: [A[0] + 4 * u[0], A[1] + 4 * u[1]] }; })(),
      letra: { O: null, H: null, K: null },
      regiones: [{ puntos: ['A', 'B', 'C', 'D'], opacidad: 0.14 }],
      segs: [['A', 'C', { discontinua: true }], ['A', 'B', { color: 'o', grosor: 'variable' }], ['B', 'C', { color: 'i', grosor: 'variable' }], ['C', 'D', { color: 'o', grosor: 'variable' }], ['D', 'A', { color: 'i', grosor: 'variable' }],
        ['B', 'H', { grosor: 'fino' }], ['D', 'K', { grosor: 'fino' }]],
      angs: [{ en: 'H', de: 'C', a: 'B', radio: 9 }, { en: 'K', de: 'A', a: 'D', radio: 9 }],
      obj: { tipo: 'tronco', redondo: { centro: [0, 0], r: 3 } },
      ver: { A: { lado: 225 }, C: { lado: 45 }, B: { lado: 315 }, D: { lado: 135 } }, fijas: ['A', 'B', 'C', 'D'],
      vista: { x: [-4.2, 4.2], y: [-3.8, 3.8] }, alto: 230,
      alt: 'El corte de un tronco con la viga ABCD de pie, sombreada; su diagonal AC es un diámetro partido en tres partes iguales, y desde las marcas salen perpendiculares hasta las esquinas B y D.',
    })),
    pregunta: {
      texto: `Con esta receta, ¿cuánto mide el lado corto de la viga que sale de un tronco de ${TR} cm de diámetro?`,
      opciones: [
        { id: 'c', texto: `Unos ${cm(Math.sqrt(TR * TRm))}`, correcta: true },
        { id: 'altura', texto: `Unos ${cm(Math.sqrt(TRm * (TR - TRm)))}`, error: 'GE18',
          siFuera: `Es cierto que la perpendicular desde la marca mide √(${TRm} · ${TR - TRm}) ≈ ${f(Math.sqrt(TRm * (TR - TRm)))} cm, porque es una altura. Pero el lado de la viga es un cateto: va con el diámetro entero.` },
        { id: 'otra', texto: `Unos ${cm(Math.sqrt(TR * (TR - TRm)))}`, error: 'GE-RM1',
          siFuera: `Usar cateto² = d · proyección está bien, pero con la proyección de ${TR - TRm} cm sale el lado largo de la viga, no el corto.` },
        { id: 'proy', texto: cm(TRm), error: 'GE-RM2',
          siFuera: `Es cierto que la primera marca queda a ${TRm} cm del borde. Pero esa es la proyección del lado sobre el diámetro, no el lado, que sube inclinado hasta el borde.` },
      ],
      porque: `El lado corto toca la proyección de ${TRm} cm, un tercio del diámetro. Su cuadrado es ${TR} · ${TRm} = ${f(TR * TRm)}, así que mide √${f(TR * TRm)} ≈ ${f(Math.sqrt(TR * TRm))} cm.`,
    },
    fuente: 'Cyclopedia of Carpentry and Building (1909), «Conversion of timber into lumber»; Cassell’s Carpentry and Joinery (1907), fig. 152.',
  };

  const ideaRec = {
    id: 'triangulo-rectangulo',
    titulo: 'La altura y sus proyecciones',
    pregunta: '¿Cuánto mide el pendolón de un techo que tiene la cumbrera en ángulo recto?',
    temas: ['Teorema de Pitágoras y relaciones en el triángulo rectángulo'],
    pieza: GO,
    aprendizaje: 'En el triángulo rectángulo en B, la altura cumple h² = m · n; cada cateto, c² = b · m; y a · c = b · h.',
    actividad: 'Correr la cumbrera de un techo y comparar el pendolón con los dos tramos del tirante.',
    // Lee: el tijeral, por qué B está en una semicircunferencia y qué mirar. No dice cuánto vale el pendolón ni la relación.
    lee: {
      tarjetas: [
        { titulo: 'Un techo con tijeral', texto: 'El tijeral sostiene un techo a dos aguas. Las dos vigas inclinadas, AB y BC, suben desde las paredes y se juntan arriba, en la cumbrera B. El tirante AC los amarra por abajo, y el pendolón BH baja a plomo desde B hasta el tirante.',
          pieza: GO, dibujo: figO(techoJ(5)) },
        { titulo: 'Ángulo recto en la cumbrera', texto: 'En este techo las vigas inclinadas se cruzan en ángulo recto. Por eso la cumbrera B está en una semicircunferencia que tiene al tirante AC como diámetro: un ángulo inscrito que abarca media circunferencia es recto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre la cumbrera por esa semicircunferencia. El pendolón parte el tirante en dos tramos, AH y HC. Mira cuántas veces cabe AH en el pendolón y cuántas veces cabe el pendolón en HC.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GO,
      consigna: 'Un techo tiene un tirante de 10 m, y sus vigas inclinadas se cruzan en ángulo recto en la cumbrera B.',
      mision: { texto: 'Corre la cumbrera hasta que HC mida cuatro veces AH.', logrado: v => casi(10 - v.m, 4 * v.m),
        bien: 'Listo: el tirante quedó en 2 m y 8 m. Compara ahora las dos razones.' },
      voz: 'Corre la cumbrera y compara las dos razones de la lectura.',
      leyenda: [
        { s: 'AC', t: 'el tirante, de 10 m' },
        { s: 'AB, BC', t: 'las vigas inclinadas, en ángulo recto en B' },
        { s: dH('BH'), t: 'el pendolón, a plomo desde la cumbrera' },
        { s: dO('AH'), t: 'el tramo del tirante que toca a A' },
        { s: dI('HC'), t: 'el tramo del tirante que toca a C' },
      ],
      controles: [{ id: 'm', etiqueta: 'AH', min: 1.5, max: 8.5, paso: 0.5, inicio: 5, unidad: 'm', decimales: 1, color: 'c-o' }],
      dibujo: v => ({ datos: techoJ(v.m), estado: {} }),
      arrastres: [{ id: 'cumbrera', etiqueta: 'cumbrera B', color: 'c-o',
        donde: v => enPantalla(techoJ(v.m), [v.m, Math.sqrt(v.m * (10 - v.m))]),
        mover: (p, v) => ({ m: Math.min(8.5, Math.max(1.5, alPlano(techoJ(v.m), p)[0])) }) }],
      lectura: lecturaRec,
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['AH = 4 m y HC = 9 m.', 'Las vigas inclinadas se cruzan en ángulo recto en B.'],
      voz: 'En el juego comparaste dos razones. ¿Cómo quedan aquí?',
      opciones: [
        { id: 'c', texto: '6 m', correcta: true },
        { id: 'prom', texto: '6,5 m', error: 'GE18', siFuera: 'Buscar un número entre 4 y 9 está bien, pero 6,5 m es el promedio. Con 6,5, la razón 4 ÷ 6,5 no es igual a 6,5 ÷ 9, como pedía el juego.' },
        { id: 'pit', texto: '≈ 9,85 m', error: 'GE11', siFuera: 'Pensar en un triángulo rectángulo está bien, pero AH y HC no son catetos: están en la misma recta, el tirante. √(4² + 9²) no es el pendolón.' },
        { id: 'cuad', texto: '36 m', error: 'GE18', siFuera: 'De la proporción sale BH · BH = 4 · 9 = 36, bien. Pero 36 es BH², no BH: un pendolón no mide más que el tirante de 13 m.' },
      ],
      dibujo: figO(figRec(4, 9, { techo: true, dib: [1.6, 8.4], rot: { AH: '4 m', HC: '9 m', BH: '?' }, alt: 'Otro techo con la cumbrera en ángulo recto; el pendolón BH deja AH = 4 m y HC = 9 m.' })),
      revelar: figO(figRec(4, 9, { techo: true, rot: { AH: '4 m', HC: '9 m', BH: '6 m' }, alt: 'El mismo techo: el pendolón BH mide 6 m.' })),
      coincide: 'Coincide: 4 ÷ 6 = 6 ÷ 9, así que el pendolón mide 6 m.',
      noCoincide: 'Revisemos: AH ÷ BH = BH ÷ HC, así que BH · BH = 4 · 9 = 36, y BH = 6 m.',
    },
    mira: {
      haz: ['Mira los dos que quedan', 'Compara corto con largo', 'Multiplica en cruz', 'Compara ABH con ABC', 'Haz lo mismo con BC'],
      pieza: GO,
      datos: figRec(4, 9, { techo: true, tri: 1, rot: { AH: '4 m', HC: '9 m' }, alt: 'El techo con AH = 4 m y HC = 9 m: los triángulos ABH y BCH, sombreados, son semejantes al triángulo ABC.' }),
      voz: 'Dos triángulos chicos con los mismos ángulos que el grande.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las vigas inclinadas se cruzan en ángulo recto en B, y el pendolón cae a plomo: BH es la altura del triángulo ABC.' },
        { estado: { corte: 1 }, texto: 'Quedan dos triángulos, ABH y BCH. Los dos tienen un ángulo recto en H y otro igual a uno de ABC: los tres son semejantes.' },
        { estado: { corte: 1 }, texto: 'En ABH y BCH, el lado corto se compara con el largo:', ecuacion: [frac(dO('AH'), dH('BH')), ' = ', frac(dH('BH'), dI('HC'))] },
        { estado: { corte: 1 }, texto: 'Multiplicando en cruz, el pendolón al cuadrado es el producto de los dos tramos: es su media geométrica.', ecuacion: junto(['BH² = 4 · 9 = 36', FL, 'BH = 6 m']) },
        { estado: { corte: 1 }, texto: 'Con ABH y ABC sale la viga AB: su cuadrado es el tirante entero por AH.', ecuacion: junto('AB² = 13 · 4 = 52') },
        { estado: { corte: 1 }, texto: 'Igual con BC y HC. Y al sumar las dos vigas aparece Pitágoras.', ecuacion: junto(['BC² = 13 · 9 = 117', Y, '52 + 117 = 169 = ', sup2('13')]) },
      ],
    },
    regla: {
      texto: 'En un triángulo rectángulo en B, la altura h baja de B a la hipotenusa b y la parte en dos proyecciones: m, junto a A, y n, junto a C. La altura al cuadrado es m por n; cada cateto al cuadrado es la hipotenusa por la proyección que lo toca; y cateto por cateto es hipotenusa por altura.',
      ecuacion: [junto([sup2(dH('h')), ' = ', dO('m'), ' · ', dI('n')]), RL, junto([sup2('c'), ' = b · ', dO('m')]), RL, junto([sup2('a'), ' = b · ', dI('n')]), RL, junto(['a · c = b · ', dH('h')])],
      condicion: 'el ángulo B es recto, b es la hipotenusa, y el cateto c, el que toca a A, va con m, el tramo que también toca a A.',
      voz: 'Primero, el ángulo recto; después, qué tramo toca a cada cateto.',
      dibujo: figO(figRec(3.2, 6.8, { rot: { AH: 'm', HC: 'n', BH: 'h', AB: 'c', BC: 'a', AC: 'b' }, alt: 'El triángulo rectángulo en B con sus letras: catetos c = AB y a = BC, hipotenusa b = AC, altura h = BH y proyecciones m = AH y n = HC.' })),
    },
    mundo: MUNDO_REC,
    resuelve: { pieza: GO, generar: resuelveRec },
    ahoraTu: {
      pieza: GO,
      voz: 'Ubica el ángulo recto y la proyección que toca a cada cateto.',
      generar(s) { return conCuatro([casoH, casoCat, casoN, casoSemi, casoArea][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: Pitágoras sin ángulo recto (Euclides) =======================
  // Objeto de la primera pantalla: la lámpara de escritorio con codo (escena «metrica», tipo «lampara»; dibujo de prueba):
  // la base C sobre la mesa, el brazo CB de 30 cm, el codo B y el brazo BA de 40 cm con el foco en A.
  // Cambia: la abertura del codo (∠B). · Permanece: los brazos de 30 cm y 40 cm. · Progresa: AC² frente a BC² + BA². ·
  // Se reserva: la corrección 2a · m (Mira) y la clase de un triángulo por sus lados (la predicción). · Debe verse: codo
  // agudo, AC² menor; recto, igual; obtuso, mayor.
  const LA = 30, LC = 40;
  const lamPts = t => { const B = U.polar([0, 0], LA, 100), A = U.polar(B, LC, 280 + t); return { C: [0, 0], B, A, H: U.pie(A, [0, 0], B) }; };
  const ac2 = t => LA * LA + LC * LC - 2 * LA * LC * Math.cos(U.rad(t));
  const VJ2 = { x: [-18, 46], y: [-10, 73] };
  // La lámpara con el codo a t grados. o.proy: la perpendicular desde A y la proyección BH = m (naranja); o.sinAng: sin el
  // rótulo del ángulo; o.manija.
  function lamFig(t, o = {}) {
    const P = lamPts(t), pts = { C: P.C, B: P.B, A: P.A };
    const segs = [['C', 'B', { grosor: 'contorno' }], ['B', 'A', { grosor: 'contorno' }], ['A', 'C', { discontinua: true, grosor: 'fino' }]];
    const angs = [{ en: 'B', de: 'C', a: 'A', color: 'h', texto: o.sinAng ? undefined : `${f(t, 0)}°`, radio: 14 }];
    if (o.proy && Math.abs(t - 90) > 1e-9) {
      pts.H = P.H;
      segs.push(['B', 'H', { color: 'o', grosor: 'variable' }], ['A', 'H', { discontinua: true, grosor: 'fino' }]);
      angs.push({ en: 'H', de: t < 90 ? 'C' : 'B', a: 'A', radio: 9 });
    }
    return fg({ pts, segs, angs, letra: { H: o.proy ? 'H' : null },
      ver: { C: { lado: 270 }, B: { lado: 135 }, A: { lado: 45 }, H: { lado: 200 } }, fijas: ['C', 'B', 'A', 'H'],
      obj: { tipo: 'lampara', vigas: [['C', 'B'], ['B', 'A']], mesa: 'C', foco: ['A', 'B'] }, vista: VJ2, alto: 240, manija: o.manija,
      alt: o.alt || `Una lámpara de escritorio: la base C, el brazo CB de 30 cm, el codo B abierto a ${f(t, 0)}° y el brazo BA de 40 cm hasta el foco A.` });
  }
  const claseCodo = t => (t < 90 ? 'agudo' : t > 90 ? 'obtuso' : 'recto');
  function lecturaLam(v) {
    const x = ac2(v.B), s = LA * LA + LC * LC, rel = casi(x, s, 1e-6) ? '=' : x < s ? '<' : '>';
    return ['AC²', ig(x), f(x), ` ${rel} BC² + BA² = ${s}: codo ${claseCodo(v.B)}`];
  }
  // Las varillas sueltas de la predicción (sin armar: armadas, el dibujo diría la clase) y el triángulo que forman.
  const VARILLAS = [12, 18, 20];
  const figVarillas = () => fg({
    pts: { P0: [0, 0], P1: [12, 0], Q0: [0, -3.2], Q1: [18, -3.2], R0: [0, -6.4], R1: [20, -6.4], '~z': [10, -10] },
    letra: { P0: null, P1: null, Q0: null, Q1: null, R0: null, R1: null },
    segs: [['P0', 'P1', { grosor: 'contorno' }], ['Q0', 'Q1', { grosor: 'contorno' }], ['R0', 'R1', { grosor: 'contorno' }]],
    lados: [lado('P0', 'P1', '12 cm', { ref: 'Q0' }), lado('Q0', 'Q1', '18 cm', { ref: 'R0' }), lado('R0', 'R1', '20 cm', { ref: '~z' })],
    obj: { tipo: 'techo', vigas: [['P0', 'P1'], ['Q0', 'Q1'], ['R0', 'R1']] }, vista: { x: [-1.5, 21.5], y: [-9, 3] }, alto: 160,
    alt: 'Tres varillas sueltas, de 12 cm, 18 cm y 20 cm, todavía sin unir.' });
  const T12 = triBase(18, 20, 12);
  const figArmado = () => fg({ pts: T12, segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'A', { grosor: 'contorno' }]],
    angs: [{ en: 'B', de: 'C', a: 'A', color: 'h', texto: `≈ ${f(U.angulo(T12.B, T12.C, T12.A), 0)}°`, radio: 20 }],
    lados: [lado('A', 'B', '12 cm', { ref: 'C' }), lado('B', 'C', '18 cm', { ref: 'A' }), lado('C', 'A', '20 cm', { ref: 'B' })],
    ver: { A: { lado: 210 }, B: { lado: 90 }, C: { lado: 330 } }, fijas: ['A', 'B', 'C'], obj: { tipo: 'techo', vigas: [['A', 'B'], ['B', 'C'], ['C', 'A']] },
    alt: 'Las tres varillas unidas: el ángulo mayor, frente a la de 20 cm, mide unos 81°, menos que un recto.' });
  // «Mira»: los dos casos lado a lado (contrato, punto 4): el codo a 60° (H cae sobre el brazo) y a 120° (H cae fuera).
  const M2 = (() => {
    const B1 = [0, 0], C1 = [30, 0], A1 = U.polar(B1, 40, 60), H1 = [A1[0], 0];
    const B2 = [84, 0], C2 = [114, 0], A2 = U.polar(B2, 40, 120), H2 = [A2[0], 0];
    return fg({ pts: { B1, C1, A1, H1, B2, C2, A2, H2 },
      letra: { B1: 'B', C1: 'C', A1: 'A', H1: 'H', B2: 'B', C2: 'C', A2: 'A', H2: 'H' },
      ver: { B1: { lado: 225 }, C1: { lado: 315 }, A1: { lado: 90 }, H1: { lado: 60, desde: 1 }, B2: { lado: 300, desde: 2 }, C2: { lado: 315, desde: 2 }, A2: { lado: 90, desde: 2 }, H2: { lado: 180, desde: 3 } },
      fijas: ['B1', 'C1', 'A1', 'H1', 'B2', 'C2', 'A2', 'H2'],
      segs: [['B1', 'C1', { grosor: 'contorno' }], ['B1', 'A1', { grosor: 'contorno' }], ['A1', 'C1', { discontinua: true }],
        ['A1', 'H1', { discontinua: true, grosor: 'fino', desde: 1 }], ['B1', 'H1', { color: 'o', grosor: 'variable', desde: 1 }],
        ['B2', 'C2', { grosor: 'contorno', desde: 2 }], ['B2', 'A2', { grosor: 'contorno', desde: 2 }], ['A2', 'C2', { discontinua: true, desde: 2 }],
        ['A2', 'H2', { discontinua: true, grosor: 'fino', desde: 3 }], ['H2', 'B2', { color: 'o', grosor: 'variable', desde: 3 }]],
      angs: [{ en: 'B1', de: 'C1', a: 'A1', color: 'h', radio: 12 }, { en: 'B2', de: 'C2', a: 'A2', color: 'h', radio: 12, desde: 2 }],
      lados: [lado('B1', 'H1', 'm', { ref: [10, 30], color: 'o', desde: 1, en: 0.55 }), lado('H2', 'B2', 'm', { ref: [70, 30], color: 'o', desde: 3, en: 0.5 })],
      vista: { x: [-6, 118], y: [-9, 42] }, alto: 220,
      alt: 'Dos triángulos con BC = 30 y BA = 40: a la izquierda el codo a 60°, con la proyección m = BH sobre el brazo; a la derecha el codo a 120°, con H fuera, más allá de B.' });
  })();

  // Datos de la idea 2.
  const D_EUA = ['Frente a un ángulo B agudo: ', junto([sup2('b'), ' = ', sup2('a'), ' + ', sup2('c'), ' − 2a · m'])];
  const D_EUO = ['Frente a un ángulo B obtuso: ', junto([sup2('b'), ' = ', sup2('a'), ' + ', sup2('c'), ' + 2a · m'])];
  const D_M = 'm es la proyección de c = AB sobre la recta de a = BC, medida desde B.';
  const D_CL1 = 'La clase de un triángulo sale de comparar el lado mayor al cuadrado con la suma de los otros dos al cuadrado.';
  const D_CL2 = 'Si es menor, el triángulo es acutángulo; si es igual, rectángulo; si es mayor, obtusángulo.';
  const D_DES = 'Tres segmentos forman un triángulo si cada uno es menor que la suma de los otros dos.';
  const D_MAY = 'En un triángulo, frente al lado mayor está el ángulo mayor.';
  const D_30 = 'En el triángulo rectángulo de 30° y 60°, el cateto frente a 30° es la mitad de la hipotenusa.';
  const D_EU = [D_EUA, D_EUO, D_M];

  const EJ2 = [];
  const ejEu = (a, c, t, rot, alt) => {
    const B = [0, 0], C = [a, 0], A = U.polar(B, c, t), H = [A[0], 0], pts = { B, C, A };
    const segs = [['B', 'C', { grosor: 'contorno' }], ['B', 'A', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }]];
    if (rot.m) { pts.H = H; segs.push(['A', 'H', { discontinua: true, grosor: 'fino' }], ['B', 'H', { color: rot.m === '?' ? undefined : 'o', grosor: 'variable' }]); }
    const lados = rot.m ? [lado('B', 'A', rot.c, { ref: 'C' })] : [lado('B', 'C', rot.a, { ref: 'A' }), lado('B', 'A', rot.c, { ref: 'C' })];
    const cotas = rot.m ? [{ de: 'B', a: 'C', texto: rot.a, ref: 'A', dist: 30 }] : [];
    if (rot.b) lados.push(lado('A', 'C', rot.b, { ref: 'B' }));
    if (rot.m) lados.push(lado('B', 'H', rot.m, { ref: 'A', color: rot.m === '?' ? undefined : 'o', dist: 4 }));
    const xs = [B[0], C[0], A[0]], ys = [0, A[1]], mx = Math.max(a, c) * 0.12;
    return figO(fg({ pts, segs, lados, cotas, angs: rot.m ? [{ en: 'H', de: t < 90 ? 'C' : 'B', a: 'A', radio: 8 }] : [],
      ver: { B: { lado: t > 90 ? 300 : 225 }, C: { lado: 315 }, A: { lado: 90 }, H: { lado: 250 } }, fijas: ['A', 'B', 'C', 'H'],
      vista: { x: [Math.min(...xs) - mx, Math.max(...xs) + mx], y: [-mx * (rot.m ? 2.6 : 1.6), Math.max(...ys) + mx] }, alto: 210, alt }));
  };
  EJ2.push({ nivel: 1, titulo: 'Frente a un ángulo agudo',
    figura: ejEu(10, 9, 48, { a: '10 cm', c: '9 cm', m: '3 cm', b: '?' }, 'Triángulo con BC = 10 cm, AB = 9 cm y el ángulo B agudo; la proyección de AB sobre BC mide 3 cm.'),
    enunciado: 'En el triángulo ABC, a = BC = 10 cm, c = AB = 9 cm, el ángulo B es agudo y la proyección de AB sobre BC mide 3 cm. ¿Cuánto mide AC?',
    datos: D_EU,
    solucion: [{ texto: 'B es agudo: se resta 2a · m.', ecuacion: junto(['b² = 100 + 81 − 2 · 10 · 3 = 121', FL, 'b = ', dF('11 cm')]) }],
    respuesta: [junto('AC = '), dF('11 cm')] });
  EJ2.push({ nivel: 1, titulo: 'Frente a un ángulo obtuso',
    figura: ejEu(8, 5, 135, { a: '8 cm', c: '5 cm', m: '2 cm', b: '?' }, 'Triángulo con BC = 8 cm, AB = 5 cm y el ángulo B obtuso; la proyección de AB cae fuera de BC y mide 2 cm.'),
    enunciado: 'En el triángulo ABC, a = BC = 8 cm, c = AB = 5 cm y el ángulo B es obtuso. La proyección de AB sobre la recta BC mide 2 cm. ¿Cuánto mide AC?',
    datos: D_EU,
    solucion: [{ texto: 'B es obtuso: se suma 2a · m.', ecuacion: junto(['b² = 64 + 25 + 2 · 8 · 2 = 121', FL, 'b = ', dF('11 cm')]) }],
    respuesta: [junto('AC = '), dF('11 cm')] });
  EJ2.push({ nivel: 1, titulo: 'Lados de 5, 6 y 8',
    enunciado: 'Un triángulo tiene lados de 5 cm, 6 cm y 8 cm. ¿Es acutángulo, rectángulo u obtusángulo?',
    datos: [D_CL1, D_CL2],
    solucion: [{ texto: 'El lado mayor es 8 cm. Se compara su cuadrado con la suma de los otros dos:', ecuacion: junto('8² = 64   y   5² + 6² = 61') },
      { texto: '64 es mayor que 61, así que el ángulo frente a 8 cm es obtuso.' }],
    respuesta: [dF('Obtusángulo')] });
  EJ2.push({ nivel: 1, titulo: 'Lados de 7, 8 y 10',
    enunciado: 'Un triángulo tiene lados de 7 cm, 8 cm y 10 cm. ¿Es acutángulo, rectángulo u obtusángulo?',
    datos: [D_CL1, D_CL2],
    solucion: [{ texto: 'El lado mayor es 10 cm:', ecuacion: junto('10² = 100   y   7² + 8² = 113') },
      { texto: '100 es menor que 113: el ángulo mayor es agudo, y entonces los tres lo son.' }],
    respuesta: [dF('Acutángulo')] });
  EJ2.push({ nivel: 1, titulo: 'Lados de 9, 40 y 41',
    enunciado: 'Un triángulo tiene lados de 9 cm, 40 cm y 41 cm. ¿Es acutángulo, rectángulo u obtusángulo?',
    datos: [D_CL1, D_CL2],
    solucion: [{ texto: 'El lado mayor es 41 cm:', ecuacion: junto('41² = 1 681   y   9² + 40² = 81 + 1 600 = 1 681') },
      { texto: 'Son iguales: el ángulo frente a 41 cm es recto.' }],
    respuesta: [dF('Rectángulo')] });

  EJ2.push({ nivel: 2, titulo: 'La proyección desde tres lados',
    enunciado: 'En el triángulo ABC, a = BC = 12 cm, c = AB = 8 cm y b = AC = 16 cm. ¿Cuánto mide la proyección de AB sobre la recta BC?',
    datos: [...D_EU, D_MAY],
    solucion: [{ texto: 'Se compara el cuadrado del lado de enfrente con la suma de los cuadrados de los otros dos:', ecuacion: junto(['16² = 256', Y, '12² + 8² = 208']) },
      { texto: '256 es mayor que 208: el ángulo B es obtuso, y se usa la suma.', ecuacion: junto('256 = 144 + 64 + 2 · 12 · m') },
      { texto: 'Se despeja m:', ecuacion: junto(['24m = 48', FL, 'm = ', dF('2 cm')]) }],
    respuesta: [junto('m = '), dF('2 cm')] });
  EJ2.push({ nivel: 2, titulo: 'Proyección con el ángulo agudo',
    enunciado: 'En el triángulo ABC, a = BC = 14 cm, c = AB = 10 cm y b = AC = 12 cm. ¿Cuánto mide la proyección de AB sobre BC?',
    datos: [...D_EU, D_MAY],
    solucion: [{ texto: 'Se compara el cuadrado del lado de enfrente con la suma de los cuadrados de los otros dos:', ecuacion: junto(['12² = 144', Y, '14² + 10² = 296']) },
      { texto: '144 es menor que 296: B es agudo, y se usa la resta.', ecuacion: junto('144 = 196 + 100 − 2 · 14 · m') },
      { texto: 'Se despeja m:', ecuacion: junto(['28m = 152', FL, 'm ≈ ', dF('5,43 cm')]) }],
    respuesta: [junto('m ≈ '), dF('5,43 cm')] });
  EJ2.push({ nivel: 2, titulo: 'La altura desde la proyección',
    figura: ejEu(21, 10, 53.13, { a: '21 cm', c: '10 cm', b: '17 cm' }, 'Triángulo de lados BC = 21 cm, AB = 10 cm y AC = 17 cm.'),
    enunciado: 'Un triángulo tiene a = BC = 21 cm, c = AB = 10 cm y b = AC = 17 cm. ¿Cuánto mide la altura que baja de A a BC?',
    datos: [...D_EU, D_PIT],
    solucion: [{ texto: 'Se compara el cuadrado del lado de enfrente con la suma de los cuadrados de los otros dos:', ecuacion: junto(['17² = 289', Y, '21² + 10² = 541']) },
      { texto: '289 es menor que 541: B es agudo.', ecuacion: junto(['289 = 441 + 100 − 42m', FL, 'm = 6']) },
      { texto: 'En el triángulo rectángulo que forman AB, la altura y m:', ecuacion: junto(['h² = 100 − 36 = 64', FL, 'h = ', dF('8 cm')]) }],
    respuesta: [junto('h = '), dF('8 cm')] });
  EJ2.push({ nivel: 2, titulo: 'El codo abierto de la lámpara',
    enunciado: 'Los brazos de una lámpara miden BC = 30 cm y BA = 40 cm, y el foco quedó a AC = 60 cm de la base. ¿Cuánto mide la proyección de BA sobre la recta del brazo BC?',
    datos: [...D_EU, D_CL1, D_CL2],
    solucion: [{ texto: 'Se compara el cuadrado del lado de enfrente con la suma de los cuadrados de los otros dos:', ecuacion: junto(['60² = 3 600', Y, '30² + 40² = 2 500']) },
      { texto: '3 600 es mayor que 2 500: el codo está obtuso, y se usa la suma.', ecuacion: junto('3 600 = 900 + 1 600 + 2 · 30 · m') },
      { texto: 'Se despeja m:', ecuacion: junto(['60m = 1 100', FL, 'm ≈ ', dF('18,33 cm')]) }],
    respuesta: [junto('m ≈ '), dF('18,33 cm')] });
  EJ2.push({ nivel: 2, titulo: 'Diferencia de cuadrados',
    enunciado: 'En el triángulo ABC, la altura BH cae sobre AC, que mide 10 cm. Además, AB² − BC² = 40 cm². ¿Cuánto mide AH?',
    datos: ['Si BH es la altura, Pitágoras en ABH y en CBH da AB² − BC² = AH² − HC².', 'Una diferencia de cuadrados: x² − y² = (x − y)(x + y).'],
    solucion: [{ texto: 'La diferencia de cuadrados se factoriza, y AH + HC es AC, de 10 cm:', ecuacion: junto(['AH² − HC² = (AH − HC) · 10 = 40', FL, 'AH − HC = 4']) },
      { texto: 'Dos números que suman 10 y se diferencian en 4 son 7 y 3:', ecuacion: junto(['AH = ', dF('7 cm')]) }],
    respuesta: [junto('AH = '), dF('7 cm')] });

  EJ2.push({ nivel: 3, titulo: 'Con un ángulo de 120°',
    figura: ejEu(5, 4.6, 120, { a: '5 cm', c: '3 cm', b: '?' }, 'Triángulo con BC = 5 cm, AB = 3 cm y el ángulo B de 120°.'),
    enunciado: 'En el triángulo ABC, BC = 5 cm, AB = 3 cm y el ángulo B mide 120°. ¿Cuánto mide AC?',
    alternativas: ['7 cm', '√19 cm', '√34 cm', '8 cm', '6 cm'],
    datos: [...D_EU, D_30],
    solucion: [{ texto: 'B es obtuso. Con la perpendicular desde A, el ángulo junto a B mide 60°, y AB = 3 es la hipotenusa del triángulo de 30° y 60°:', ecuacion: junto('m = 3 ÷ 2 = 1,5') },
      { texto: 'Se suma la corrección:', ecuacion: junto(['b² = 25 + 9 + 2 · 5 · 1,5 = 49', FL, 'b = ', dF('7 cm')]) },
      { texto: '√19 cm resta en vez de sumar; √34 cm es Pitágoras sin ángulo recto; 8 cm suma los lados; 6 cm suma sin el 2.' }],
    respuesta: [junto('AC = '), dF('7 cm')] });
  EJ2.push({ nivel: 3, titulo: 'El menor entero obtusángulo',
    enunciado: 'Un triángulo tiene lados de 6 cm, 8 cm y x cm, y x es el lado mayor. ¿Cuál es el menor valor entero de x para que sea obtusángulo?',
    alternativas: ['10', '14', '13', '11', '12'],
    datos: [D_CL1, D_CL2, D_DES],
    solucion: [{ texto: 'Obtusángulo con x el mayor: x² tiene que pasar de 6² + 8².', ecuacion: junto(['x² > 100', FL, 'x > 10']) },
      { texto: 'Y para que exista el triángulo, x no llega a 6 + 8:', ecuacion: junto(['x < 14', FL, 'x = ', dF('11')]) },
      { texto: '10 da un triángulo rectángulo; 12 y 13 también sirven, pero no son el menor; 14 ya no forma triángulo.' }],
    respuesta: [junto('x = '), dF('11')] });
  EJ2.push({ nivel: 3, titulo: 'Una plataforma en una corona',
    figura: figO(fg({ pts: { O: [0, 0], A: [1, -Math.sqrt(24)], B: [5, -Math.sqrt(24)], H: [0, -Math.sqrt(24)] },
      letra: { O: 'O' }, segs: [['O', 'A', { grosor: 'fino' }], ['O', 'B', { grosor: 'fino' }], ['A', 'B', { grosor: 'contorno' }], ['O', 'H', { discontinua: true, grosor: 'fino' }], ['H', 'A', { discontinua: true, grosor: 'fino' }]],
      angs: [{ en: 'H', de: 'A', a: 'O', radio: 7 }],
      circs: [{ centro: 'O', r: 5, grosor: 'fino' }, { centro: 'O', r: 7, grosor: 'fino' }],
      lados: [lado('A', 'B', '?', { ref: 'O' })], ver: { O: { lado: 90 }, A: { lado: 60 }, B: { lado: 20 }, H: { lado: 200 } }, fijas: ['O', 'A', 'B', 'H'],
      vista: { x: [-8.4, 8.4], y: [-8.2, 8.4] }, alto: 220, alt: 'Dos circunferencias de centro O; A está en la de radio 5 y B en la de radio 7, unidos por la plataforma AB.' })),
    enunciado: 'Dos circunferencias de centro O tienen radios de 5 m y 7 m. A está en la chica, B en la grande, el ángulo OAB es obtuso y AH = 1 m. ¿Cuánto mide AB?',
    datos: ['H es el pie de la perpendicular desde O a la recta AB.', 'Frente a un ángulo obtuso, se suman los cuadrados de los dos lados que lo forman.', 'Se agrega 2 · un lado · la proyección del otro sobre su recta: da el cuadrado del lado de enfrente.'],
    solucion: [{ texto: 'En el triángulo OAB, el lado OB está frente al ángulo obtuso A, y la proyección de OA sobre la recta AB mide 1:', ecuacion: junto('7² = 5² + AB² + 2 · AB · 1') },
      { texto: 'Queda una ecuación de segundo grado; la medida es la raíz positiva:', ecuacion: junto(['AB² + 2AB − 24 = 0', FL, '(AB + 6)(AB − 4) = 0', FL, 'AB = ', dF('4 m')]) }],
    respuesta: [junto('AB = '), dF('4 m')] });
  EJ2.push({ nivel: 3, titulo: 'La tijera de jardín',
    enunciado: 'Una tijera de jardín abre sus hojas desde el eje B: BA = 13 cm y BC = 12 cm, y las puntas A y C quedan a 11 cm. ¿Cuánto mide la proyección de BA sobre la recta BC?',
    datos: D_EU,
    solucion: [{ texto: 'Frente a B está AC. Se compara el cuadrado del lado de enfrente con la suma de los cuadrados de los otros dos:', ecuacion: junto(['11² = 121', Y, '12² + 13² = 313']) },
      { texto: '121 es menor que 313: el ángulo en B es agudo.', ecuacion: junto('121 = 144 + 169 − 2 · 12 · m') },
      { texto: 'Se despeja m:', ecuacion: junto(['24m = 192', FL, 'm = ', dF('8 cm')]) }],
    respuesta: [junto('m = '), dF('8 cm')] });
  EJ2.push({ nivel: 3, titulo: 'Proyección y clase',
    enunciado: 'Los lados de un triángulo miden 4 cm, 5 cm y 6 cm. ¿Cuánto mide la proyección del lado de 4 cm sobre el lado de 6 cm, y qué clase de triángulo es?',
    datos: [D_CL1, D_CL2, 'Si el ángulo entre los lados a y c es agudo, el lado b de enfrente cumple b² = a² + c² − 2a · m.', D_M],
    solucion: [{ texto: 'Para saber la clase del triángulo, se compara el cuadrado del lado mayor con la suma de los cuadrados de los otros dos:', ecuacion: junto(['6² = 36', Y, '4² + 5² = 41']) },
      { texto: '36 es menor que 41: es acutángulo. El ángulo entre los lados de 4 y 6 está frente al lado de 5:', ecuacion: junto('25 = 36 + 16 − 2 · 6 · m') },
      { texto: 'Se despeja m:', ecuacion: junto(['12m = 27', FL, 'm = ', dF('2,25 cm')]) }],
    respuesta: [dF('2,25 cm'), '; acutángulo'] });

  const PRED2 = 'Tres varillas de 12 cm, 18 cm y 20 cm se unen por sus puntas. ¿Qué triángulo forman?';
  // Así se resuelve (tres tipos): el foco de una lámpara con el codo agudo; la clase de un triángulo por sus lados; la
  // altura desde la proyección.
  const EU_AG = [], EU_OB = [];
  for (let a = 4; a <= 15; a++) for (let c = 3; c <= 15; c++) for (let m = 1; m < c; m++) for (const ob of [false, true]) {
    const b2 = a * a + c * c + (ob ? 2 : -2) * a * m, b = Math.round(Math.sqrt(b2));
    if (b * b === b2 && b !== a && b !== c && existe(a, b, c) && (ob || m < a)) (ob ? EU_OB : EU_AG).push([a, c, m, b]);
  }
  const CLASES = [[4, 6, 7], [5, 7, 9], [6, 9, 10], [8, 10, 13], [7, 9, 12], [5, 8, 9], [9, 10, 14], [10, 12, 15], [6, 8, 11], [8, 9, 11], [12, 35, 37], [11, 60, 61], [7, 10, 12], [9, 12, 16]];
  const clase = (p, q, r) => { const [x, y, z] = [p, q, r].sort((u, w) => u - w); return z * z < x * x + y * y ? 'acutángulo' : z * z === x * x + y * y ? 'rectángulo' : 'obtusángulo'; };
  const ALT_EU = [];
  for (const [a, c, m, b] of EU_AG) { const h2 = c * c - m * m, h = Math.round(Math.sqrt(h2)); if (h * h === h2 && m < a) ALT_EU.push([a, c, b, m, h]); }
  function resuelveEu(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [a, c, m, b] = r.de(EU_AG.filter(x => x[0] * 2 <= 30));
      return {
        enunciado: `Los brazos de una lámpara miden BC = ${a} dm y BA = ${c} dm. El codo B está agudo, y la proyección de BA sobre BC mide ${m} dm. ¿A qué distancia de la base C está el foco?`,
        datos: D_EU,
        pasos: [
          { tipo: 'pide', texto: 'Piden AC, el lado del triángulo ABC que queda frente al codo B.' },
          { tipo: 'datos', texto: `a = BC = ${a} dm, c = BA = ${c} dm y la proyección de c sobre la recta de a mide m = ${m} dm.` },
          { tipo: 'regla', texto: 'Frente a un ángulo agudo, el lado al cuadrado es la suma de los otros dos al cuadrado menos 2a · m.', ecuacion: junto([sup2('b'), ' = ', sup2('a'), ' + ', sup2('c'), ' − 2a · ', dO('m')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz:', ecuacion: junto([`b² = ${f(a * a)} + ${f(c * c)} − 2 · ${a} · ${m} = ${f(b * b)}`, FL, 'b = ', dF(`${b} dm`)]) },
          { tipo: 'sentido', texto: `${f(b * b)} es menor que ${f(a * a + c * c)}, la suma de ${f(a * a)} y ${f(c * c)}, como corresponde a un codo agudo.` },
        ],
        respuesta: [junto('AC = '), dF(`${b} dm`)],
      };
    }
    if (t === 1) {
      const [p, q, z] = r.de(CLASES), k = clase(p, q, z), s2 = p * p + q * q;
      return {
        enunciado: `Un carpintero une tres listones de ${p} cm, ${q} cm y ${z} cm por sus puntas. ¿Qué clase de triángulo forman: acutángulo, rectángulo u obtusángulo?`,
        datos: [D_CL1, D_CL2],
        pasos: [
          { tipo: 'pide', texto: 'Piden la clase del triángulo, que la decide su ángulo mayor.' },
          { tipo: 'datos', texto: `Los lados miden ${p} cm, ${q} cm y ${z} cm; el mayor es ${z} cm, y frente a él está el ángulo mayor.` },
          { tipo: 'regla', texto: 'Se compara el cuadrado del lado mayor con la suma de los cuadrados de los otros dos.' },
          { tipo: 'cuentas', texto: 'Las dos cuentas:', ecuacion: junto([`${z}² = ${f(z * z)}`, Y, `${p}² + ${q}² = ${f(s2)}`]) },
          { tipo: 'sentido', texto: `${f(z * z)} es ${z * z < s2 ? 'menor que' : z * z === s2 ? 'igual a' : 'mayor que'} ${f(s2)}: el ángulo mayor es ${z * z < s2 ? 'agudo' : z * z === s2 ? 'recto' : 'obtuso'}, y el triángulo es ${k}.` },
        ],
        respuesta: [dF(k[0].toUpperCase() + k.slice(1))],
      };
    }
    const [a, c, b, m, h] = r.de(ALT_EU);
    return {
      enunciado: `Un triángulo tiene a = BC = ${a} cm, c = AB = ${c} cm y b = AC = ${b} cm. ¿Cuánto mide la altura que baja de A a BC?`,
      datos: [...D_EU, D_PIT],
      pasos: [
        { tipo: 'pide', texto: 'Piden la altura desde A. Su pie está en la recta BC, y deja la proyección m de AB.' },
        { tipo: 'datos', texto: `Los tres lados: a = ${a} cm, c = ${c} cm y b = ${b} cm.` },
        { tipo: 'regla', texto: `${b}² es ${f(b * b)}, menor que ${a}² + ${c}², que es ${f(a * a + c * c)}: B es agudo y se usa la resta; después, Pitágoras.`, ecuacion: junto([sup2('b'), ' = ', sup2('a'), ' + ', sup2('c'), ' − 2a · ', dO('m')]) },
        { tipo: 'cuentas', texto: 'Primero la proyección m:', ecuacion: junto([`${f(b * b)} = ${f(a * a)} + ${f(c * c)} − ${f(2 * a)}m`, FL, `m = ${m}`]) },
        { tipo: 'cuentas', texto: 'Después la altura, con Pitágoras:', ecuacion: junto([`h² = ${f(c * c)} − ${f(m * m)} = ${f(h * h)}`, FL, 'h = ', dF(cm(h))]) },
        { tipo: 'sentido', texto: `La altura, de ${h} cm, es menor que AB = ${c} cm, porque es un cateto del triángulo que tiene a AB como hipotenusa.` },
      ],
      respuesta: [junto('h = '), dF(cm(h))],
    };
  }
  // «Ahora tú» de la idea 2. Tipos: el lado frente a un agudo; frente a un obtuso; la proyección desde tres lados; la
  // clase de un triángulo (con el error documentado BG08); la altura desde tres lados.
  function casoAg(r) {
    const [a, c, m, b] = r.de(EU_AG);
    return { pregunta: `En el triángulo ABC, a = BC = ${a} cm, c = AB = ${c} cm, el ángulo B es agudo y la proyección de AB sobre BC mide ${m} cm. ¿Cuánto mide AC?`,
      datos: D_EU,
      opciones: ops(b, [
        { id: 'signo', valor: Math.sqrt(a * a + c * c + 2 * a * m), error: 'GE-EUC1', siFuera: 'Corregir a Pitágoras está bien, pero con B agudo la corrección se resta: H cae sobre el lado, no fuera.' },
        { id: 'pit', valor: Math.hypot(a, c), error: 'GE11', siFuera: 'a² + c² sería cierto solo con B recto. Aquí B es agudo, y falta restar 2a · m.' },
        { id: 'sin2', valor: Math.sqrt(a * a + c * c - a * m), error: 'GE-EUC2', siFuera: `Restar está bien, pero la corrección es 2a · m = ${f(2 * a * m)}, no a · m.` },
      ], cm),
      solucion: { texto: 'B es agudo: se resta 2a · m.', ecuacion: junto([`b² = ${f(a * a)} + ${f(c * c)} − 2 · ${a} · ${m} = ${f(b * b)}`, FL, 'b = ', dF(cm(b))]) } };
  }
  function casoOb(r) {
    const [a, c, m, b] = r.de(EU_OB);
    return { pregunta: `En el triángulo ABC, a = BC = ${a} cm, c = AB = ${c} cm y el ángulo B es obtuso. La proyección de AB sobre la recta BC mide ${m} cm. ¿Cuánto mide AC?`,
      datos: D_EU,
      opciones: ops(b, [
        { id: 'signo', valor: Math.sqrt(a * a + c * c - 2 * a * m), error: 'GE-EUC1', siFuera: 'Corregir a Pitágoras está bien, pero con B obtuso la proyección cae fuera y la corrección se suma.' },
        { id: 'pit', valor: Math.hypot(a, c), error: 'GE11', siFuera: 'a² + c² sería cierto solo con B recto. Con B obtuso, AC es más largo: se suma 2a · m.' },
        { id: 'sin2', valor: Math.sqrt(a * a + c * c + a * m), error: 'GE-EUC2', siFuera: `Sumar está bien, pero la corrección es 2a · m = ${f(2 * a * m)}, no a · m.` },
      ], cm),
      solucion: { texto: 'B es obtuso: se suma 2a · m.', ecuacion: junto([`b² = ${f(a * a)} + ${f(c * c)} + 2 · ${a} · ${m} = ${f(b * b)}`, FL, 'b = ', dF(cm(b))]) } };
  }
  function casoProy(r) {
    const ob = r() < 0.5, [a, c, m, b] = r.de(ob ? EU_OB : EU_AG);
    return { pregunta: `En el triángulo ABC, a = BC = ${a} cm, c = AB = ${c} cm y b = AC = ${b} cm. ¿Cuánto mide la proyección de AB sobre la recta BC?`,
      datos: [...D_EU, D_CL1, D_CL2],
      opciones: ops(m, [
        { id: 'mitad', valor: m / 2, error: 'GE-EUC2', siFuera: `Despejar está bien, pero el término es 2a · m: al dividir entre ${a} queda 2m, no m.` },
        { id: 'sinsigno', valor: Math.abs(a * a + c * c - b * b) / a, error: 'GE-EUC2', siFuera: `La diferencia ${f(Math.abs(a * a + c * c - b * b))} está bien, pero es 2a · m: hay que dividirla entre 2 · ${a}.` },
        { id: 'pit', valor: Math.abs(b * b - c * c) / (2 * a), error: 'GE-EUC1', siFuera: 'Usar la fórmula está bien, pero falta a² en la cuenta: b² se compara con a² + c².' },
        { id: 'lado', valor: a - m, error: 'GE-SEG-diferencia', siFuera: `${a - m} cm es lo que queda de BC; la proyección de AB se mide desde B.` },
      ], cm),
      solucion: { texto: `${f(b * b)} es ${ob ? 'mayor' : 'menor'} que ${f(a * a + c * c)}, la suma de ${f(a * a)} y ${f(c * c)}: B es ${ob ? 'obtuso' : 'agudo'}.`, ecuacion: junto([`${f(b * b)} = ${f(a * a + c * c)} ${ob ? '+' : '−'} ${f(2 * a)}m`, FL, 'm = ', dF(cm(m))]) } };
  }
  const CLASE_AT = [[12, 18, 20], [6, 7, 9], [5, 9, 10], [9, 11, 15], [8, 13, 14], [10, 14, 17], [7, 11, 12], [6, 10, 11], [8, 15, 17], [20, 21, 29], [7, 9, 11], [11, 12, 16], [10, 11, 13], [5, 12, 13], [9, 10, 12]];
  function casoClase(r) {
    const [p, q, z] = r.de(CLASE_AT.slice(1)), k = clase(p, q, z), s2 = p * p + q * q;
    const T = { 'acutángulo': 'Acutángulo', 'rectángulo': 'Rectángulo', 'obtusángulo': 'Obtusángulo' };
    const otras = [
      { id: 'no', texto: 'No forman triángulo', error: 'GE11', siFuera: k === 'rectángulo' ? 'Revisar Pitágoras está bien, y aquí sí se cumple: el triángulo existe y es rectángulo.' : `Es cierto que ${p}² + ${q}² no da ${z}², pero eso solo dice que no es rectángulo. Los tres cierran, porque ${z} < ${p} + ${q}.` },
      { id: 'acu', texto: 'Acutángulo', error: 'GE-EUC1', siFuera: `Comparar ${z}² con ${p}² + ${q}² está bien: ${f(z * z)} contra ${f(s2)}. Si el lado mayor al cuadrado es mayor, el ángulo de enfrente es obtuso.` },
      { id: 'rec', texto: 'Rectángulo', error: 'GE-EUC3', siFuera: `Ver que el ángulo mayor está frente a ${z} cm está bien, pero sería recto solo si ${f(z * z)} fuera igual a ${f(s2)}.` },
      { id: 'obt', texto: 'Obtusángulo', error: 'GE-EUC1', siFuera: `Comparar ${z}² con ${p}² + ${q}² está bien: ${f(z * z)} contra ${f(s2)}. Si el lado mayor al cuadrado es menor, el ángulo de enfrente es agudo.` },
    ].filter(o => o.texto !== T[k]);
    return { pregunta: `Un triángulo tiene lados de ${p} cm, ${q} cm y ${z} cm. ¿Qué clase de triángulo es?`,
      datos: [D_CL1, D_CL2],
      opciones: [{ id: 'c', texto: T[k], correcta: true }, ...otras],
      solucion: { texto: `El lado mayor es ${z} cm.`, ecuacion: junto([`${z}² = ${f(z * z)}`, Y, `${p}² + ${q}² = ${f(s2)}`, FL, T[k]]) } };
  }
  function casoAltEu(r) {
    const [a, c, b, m, h] = r.de(ALT_EU);
    return { pregunta: `Un triángulo tiene a = BC = ${a} cm, c = AB = ${c} cm y b = AC = ${b} cm. ¿Cuánto mide la altura que baja de A a BC?`,
      datos: [...D_EU, D_PIT],
      opciones: ops(h, [
        { id: 'proy', valor: m, error: 'GE-RM2', siFuera: `m = ${m} cm está bien calculado, pero es la proyección de AB, no la altura: falta Pitágoras.` },
        { id: 'lado', valor: c, error: 'GE7', siFuera: 'AB llega desde A hasta la recta BC, pero inclinado: no es la altura, que cae a escuadra.' },
        { id: 'pit', valor: Math.sqrt(c * c + m * m), error: 'GE11', siFuera: 'Usar Pitágoras está bien, pero AB es la hipotenusa: se resta m², no se suma.' },
      ], cm),
      solucion: { texto: 'B es agudo: primero m, después la altura con Pitágoras.', ecuacion: junto([`${f(b * b)} = ${f(a * a)} + ${f(c * c)} − ${f(2 * a)}m`, FL, `m = ${m}`, FL, `h² = ${f(c * c)} − ${f(m * m)}`, FL, 'h = ', dF(cm(h))]) } };
  }

  // Idea 2: el codo de un brazo robótico de dos tramos (cinemática inversa). Fuente: J. J. Craig, Introduction to Robotics:
  // Mechanics and Control, 3.ª ed. (2005), cap. 4, §4.4 «Algebraic vs. geometric»: en la solución geométrica del brazo
  // plano, «we can apply the "law of cosines" to solve for θ2» (el codo). Auditoría del 1 dic: la página exacta no se pudo
  // abrir desde esta sesión (red cerrada); se cita la sección. Lo mismo en K. M. Lynch y F. C. Park, Modern Robotics
  // (Cambridge, 2017), cap. 6, el brazo de dos tramos: el ángulo del codo sale de la ley de cosenos.
  // La regla de la idea lo explica sin coseno: el lado frente al codo al cuadrado, comparado con la suma de los otros dos,
  // dice si el codo queda agudo, recto u obtuso. Otros números que los de la lámpara (30, 40) y la Predice (12, 18, 20).
  const RB = { a: 25, c: 35, d: 40 };
  const MUNDO_EU = {
    hecho: 'Un brazo robótico calcula cuánto doblar el codo',
    parrafos: [
      'Muchos brazos robóticos de las fábricas tienen dos tramos rectos unidos por un codo, como el brazo de una persona. ' +
        'Para tomar una pieza, el robot conoce la distancia del hombro a la pieza y tiene que decidir cuánto abrir el codo antes de moverse.',
      'Los tramos y esa distancia forman un triángulo, con el codo frente a la distancia. ' +
        'El ángulo exacto sale con trigonometría, pero antes se sabe cómo queda el codo comparando el cuadrado de la distancia con la suma de los cuadrados de los tramos. Si es menor, el codo queda agudo; si es igual, recto; si es mayor, obtuso.',
    ],
    figura: (() => { const B = U.polar([0, 0], 25, 95), A = U.polar(B, 35, 275 + 75);
      return figO(fg({ pts: { C: [0, 0], B, A }, letra: { C: 'hombro', B: 'codo', A: 'pinza' },
        segs: [['C', 'B', { grosor: 'contorno' }], ['B', 'A', { grosor: 'contorno' }], ['C', 'A', { discontinua: true, grosor: 'fino' }]],
        angs: [{ en: 'B', de: 'C', a: 'A', color: 'h', radio: 16 }],
        ver: { C: { lado: 270 }, B: { lado: 120 }, A: { lado: 20 } }, fijas: ['C', 'B', 'A'],
        obj: { tipo: 'lampara', vigas: [['C', 'B'], ['B', 'A']], mesa: 'C' }, vista: { x: [-12, 40], y: [-8, 34] }, alto: 210,
        alt: 'Un brazo robótico sobre una mesa: el tramo del hombro al codo, el del codo a la pinza y, en punteado, la distancia del hombro a la pinza.' })); })(),
    pregunta: {
      texto: `Un brazo robótico tiene ${RB.a} cm del hombro al codo y ${RB.c} cm del codo a la pinza. Para tomar una pieza a ${RB.d} cm del hombro, ¿cómo queda el codo?`,
      opciones: [
        { id: 'c', texto: 'Agudo', correcta: true },
        { id: 'obt', texto: 'Obtuso, porque la pieza está lejos', error: 'GE-EUC1',
          siFuera: `Es cierto que ${RB.d} cm es más que cada tramo. Pero se compara con la suma de los cuadrados: ${f(RB.d * RB.d)} es menor que ${f(RB.a * RB.a + RB.c * RB.c)}.` },
        { id: 'rec', texto: 'Recto, como en Pitágoras', error: 'GE-EUC3',
          siFuera: `Pensar en Pitágoras está bien, pero el codo sería recto solo si ${RB.d}² fuera igual a ${RB.a}² + ${RB.c}², y no lo es.` },
        { id: 'no', texto: 'No alcanza: los tramos no cumplen Pitágoras', error: 'GE11',
          siFuera: `Es cierto que ${RB.a}² + ${RB.c}² no da ${RB.d}², pero eso solo dice que el codo no es recto. Sí alcanza, porque ${RB.d} < ${RB.a} + ${RB.c}.` },
      ],
      porque: `${RB.d}² = ${f(RB.d * RB.d)} queda por debajo de ${RB.a}² + ${RB.c}² = ${f(RB.a * RB.a + RB.c * RB.c)}: como pasaba con el codo cerrado de la lámpara, el codo queda agudo.`,
    },
    fuente: 'J. J. Craig, Introduction to Robotics, 3.ª ed., §4.4; K. M. Lynch y F. C. Park, Modern Robotics, cap. 6.',
  };

  const ideaEu = {
    id: 'euclides',
    titulo: 'Pitágoras sin ángulo recto',
    pregunta: '¿Qué pasa con Pitágoras cuando el ángulo no es recto?',
    temas: ['Teorema de Euclides o de la proyección'],
    pieza: GO,
    aprendizaje: 'Frente a B agudo, b² = a² + c² − 2a · m; frente a B obtuso, se suma. El lado mayor dice la clase del triángulo.',
    actividad: 'Abrir y cerrar el codo de una lámpara y comparar la distancia al foco con Pitágoras.',
    lee: {
      tarjetas: [
        { titulo: 'Una lámpara con codo', texto: 'La lámpara de escritorio tiene la base C sobre la mesa, un brazo CB de 30 cm, el codo B y otro brazo BA de 40 cm que termina en el foco A. Al abrir o cerrar el codo, el foco se aleja o se acerca a la base.',
          pieza: GO, dibujo: figO(lamFig(60)) },
        { titulo: 'Tres clases de ángulo', texto: 'Un ángulo es agudo si mide menos de 90°, recto si mide 90° y obtuso si mide más de 90°. Con el codo recto, el triángulo CBA es rectángulo y vale Pitágoras: el cuadrado de AC es la suma de los cuadrados de BC y BA. Con el codo agudo u obtuso, el triángulo es oblicuángulo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Abre y cierra el codo. La lectura compara AC² con BC² + BA² y dice cómo está el codo. Fíjate qué número es mayor en cada caso.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GO,
      consigna: 'Los brazos de esta lámpara miden 30 cm y 40 cm, y el codo B se abre y se cierra.',
      mision: { texto: 'Abre el codo hasta que AC² sea justo BC² + BA².', logrado: v => v.B === 90,
        bien: 'Listo: con el codo recto, AC = 50 cm, como dice Pitágoras. Ahora ábrelo y ciérralo.' },
      voz: 'Mira qué número gana cuando el codo se cierra y cuando se abre.',
      leyenda: [
        { s: 'C', t: 'la base, sobre la mesa' },
        { s: 'B', t: 'el codo' },
        { s: 'A', t: 'el foco' },
        { s: dH('∠B'), t: 'la abertura del codo' },
        { s: 'AC', t: 'la distancia de la base al foco' },
      ],
      controles: [{ id: 'B', etiqueta: '∠B', min: 50, max: 150, paso: 10, inicio: 60, unidad: '°', decimales: 0, color: 'c-h' }],
      dibujo: v => ({ datos: lamFig(v.B, { manija: 'A', sinAng: true }), estado: {} }),
      arrastres: [{ id: 'foco', etiqueta: 'foco A', color: 'c-h',
        donde: v => enPantalla(lamFig(v.B, { manija: 'A', sinAng: true }), lamPts(v.B).A),
        mover: (p, v) => { const z = alPlano(lamFig(v.B, { manija: 'A', sinAng: true }), p), P = lamPts(v.B); return { B: Math.min(150, Math.max(50, U.angulo(P.B, P.C, z))) }; } }],
      lectura: lecturaLam,
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['Las varillas miden 12 cm, 18 cm y 20 cm.', D_MAY],
      voz: 'Piensa en el codo de la lámpara: ¿qué número ganaba?',
      opciones: [
        { id: 'c', texto: 'Un triángulo acutángulo', correcta: true },
        { id: 'no', texto: 'No forman triángulo', error: 'GE11', siFuera: 'Es cierto que 12² + 18² no da 20². Pero eso solo dice que no hay ángulo recto: las varillas cierran, porque 20 es menor que 12 + 18.' },
        { id: 'obt', texto: 'Un triángulo obtusángulo', error: 'GE-EUC1', siFuera: 'Comparar 20² con 12² + 18² está bien: 400 contra 468. Pero el lado mayor al cuadrado es menor, como con el codo cerrado.' },
        { id: 'rec', texto: 'Un triángulo rectángulo', error: 'GE-EUC3', siFuera: 'Es cierto que el ángulo mayor está frente a 20 cm. Pero sería recto solo si 20² fuera igual a 12² + 18².' },
      ],
      dibujo: figO(figVarillas()),
      revelar: figO(figArmado()),
      coincide: 'Coincide: 20² = 400 es menor que 12² + 18² = 468, y el ángulo mayor queda agudo.',
      noCoincide: 'Revisemos: frente a 20 cm está el ángulo mayor, y 400 es menor que 468, como con el codo cerrado: ese ángulo es agudo, y los otros también.',
    },
    mira: {
      haz: ['Mide la proyección BH', 'Usa Pitágoras dos veces', 'Reemplaza', 'Abre el codo a 120°', 'Prueba con el codo recto'],
      pieza: GO,
      datos: M2,
      voz: 'Dos triángulos rectángulos escondidos en cada caso.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con el codo a 60°, baja una perpendicular desde A hasta la recta BC. Su pie es H.' },
        { estado: { corte: 1 }, texto: 'BH = m es la proyección de BA sobre esa recta. En el triángulo de 30° y 60°, m es la mitad de BA:', ecuacion: junto(['m = 40 ÷ 2 = 20', Y, 'HC = 30 − 20 = 10']) },
        { estado: { corte: 1 }, texto: 'Pitágoras dos veces, en los triángulos rectángulos ABH y AHC:', ecuacion: junto(['AH² = 40² − 20²', Y, 'AC² = AH² + HC²']) },
        { estado: { corte: 1 }, texto: 'Al reemplazar, los m² se cancelan y queda una resta:', ecuacion: junto(['AC² = 900 + 1 600 − 2 · 30 · 20 = 1 300']) },
        { estado: { corte: 3 }, texto: 'Con el codo a 120°, H cae fuera, más allá de B, y HC es 30 más 20: ahora la corrección se suma.', ecuacion: junto(['AC² = 900 + 1 600 + 2 · 30 · 20 = 3 700']) },
        { estado: { corte: 3 }, texto: 'Con el codo recto, m vale 0 y queda Pitágoras. Por eso el lado mayor dice la clase. Con las varillas, 400 es menor que 468:', ecuacion: junto(['20² = 400', Y, '12² + 18² = 468']) },
      ],
    },
    regla: {
      texto: 'Teorema de Euclides: frente a un ángulo B agudo, b al cuadrado es lo de Pitágoras menos dos veces a por m, la proyección de c sobre a; frente a uno obtuso, se suma. Así, el cuadrado del lado mayor frente a la suma de los otros dos cuadrados dice la clase: acutángulo (menor), rectángulo (igual) u obtusángulo (mayor).',
      ecuacion: [junto([sup2('b'), ' = ', sup2('a'), ' + ', sup2('c'), ' − 2a · ', dO('m')]), RL, junto([sup2('b'), ' = ', sup2('a'), ' + ', sup2('c'), ' + 2a · ', dO('m')])],
      condicion: 'b es el lado frente al ángulo B, y m se mide en la recta de a desde B: la resta, con B agudo; la suma, con B obtuso.',
      voz: 'Mira primero el ángulo: él decide el signo.',
      dibujo: figO(M2, { corte: 3 }),
    },
    mundo: MUNDO_EU,
    resuelve: { pieza: GO, generar: resuelveEu },
    ahoraTu: {
      pieza: GO,
      voz: 'Decide primero si el ángulo es agudo u obtuso.',
      generar(s) { return conCuatro([casoAg, casoOb, casoProy, casoClase, casoAltEu][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: el largo de una ceviana (Stewart, mediana y bisectriz) =======================
  // Objeto de la primera pantalla: la chacra triangular con su canal de riego (escena «metrica», tipo «chacra»; dibujo de
  // prueba). El canal sale de la toma B y llega al cerco AC en D.
  // Cambia: dónde llega el canal (AD). · Permanece: la chacra de 50, 70 y 80 m. · Progresa: el largo del canal y el
  // reparto del área. · Se reserva: el largo de la mediana (la predicción) y Stewart (Mira). · Debe verse: las áreas se
  // reparten como AD : DC, y el canal al punto medio parte la chacra en dos iguales.
  const CH = triBase(70, 80, 50);
  const aprox = x => (exacto(x) ? x : x);
  const lg = (x, u = 'm') => `${exacto(x) ? '' : '≈ '}${f(x)} ${u}`;
  // Una ceviana BD en el triángulo ABC (base AC en el eje x). o.rot = { BA, BC, AC, AD, DC, BD } (rótulos; «?» en
  // tinta); o.chacra: con la chacra y el canal; o.marcas: AD y DC con su rayita (D en el punto medio); o.bis: los dos
  // ángulos iguales en B; o.vista, o.alto, o.alt, o.manija, o.sinD.
  function figCev(T, d, o = {}) {
    const D = [d, 0], pts = { A: T.A, B: T.B, C: T.C, D }, rot = o.rot || {}, col = (k, c) => (rot[k] === '?' ? undefined : c);
    const segs = [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }],
      ['A', 'D', { color: col('AD', 'o'), grosor: 'variable', marcas: o.marcas ? 1 : 0 }], ['D', 'C', { color: col('DC', 'i'), grosor: 'variable', marcas: o.marcas ? 1 : 0 }],
      ['B', 'D', { grosor: 'variable' }]];
    const lados = [];
    const L = (k, de, a, ref, c, x = {}) => { if (rot[k] !== undefined) lados.push(lado(de, a, rot[k], Object.assign({ ref, color: col(k, c) }, x))); };
    L('BA', 'A', 'B', 'C'); L('BC', 'B', 'C', 'A'); L('AD', 'A', 'D', 'B', 'o'); L('DC', 'D', 'C', 'B', 'i'); L('BD', 'B', 'D', o.bdRef || 'C', undefined, { en: 0.55 });
    const cotas = rot.AC !== undefined ? [{ de: 'A', a: 'C', texto: rot.AC, ref: 'B', dist: 30 }] : [];
    const angs = o.bis ? [{ en: 'B', de: 'A', a: 'D', rayita: 1, radio: 18 }, { en: 'B', de: 'D', a: 'C', rayita: 1, radio: 18 }] : [];
    const b = T.C[0], mx = b * 0.08;
    return fg({ pts, segs, lados, cotas, angs, letra: { D: o.letraD || 'D' },
      ver: { A: { lado: 200 }, C: { lado: 340 }, B: { lado: 90 }, D: { lado: o.ladoD || 270 } }, fijas: o.ladoD ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C'],
      obj: o.chacra ? { tipo: 'chacra', lamina: ['A', 'B', 'C'], canal: ['B', 'D'] } : { tipo: 'examen' },
      vista: o.vista || { x: [Math.min(0, T.B[0]) - mx, Math.max(b, T.B[0]) + mx], y: [-b * (rot.AC !== undefined ? 0.3 : 0.2), T.B[1] + mx] }, alto: o.alto || 220, manija: o.manija,
      alt: o.alt || 'Un triángulo ABC con la ceviana BD, que llega a D en el lado AC.' });
  }
  const VJ3 = { x: [-6, 86], y: [-12, 50] };
  const chacraJ = d => figCev(CH, d, { chacra: true, vista: VJ3, manija: 'D', rot: Object.assign({ BA: '50 m', BC: '70 m' }, d >= 20 ? { AD: m_(d) } : {}, 80 - d >= 20 ? { DC: m_(80 - d) } : {}),
    alt: `La chacra triangular ABC, con AB = 50 m, BC = 70 m y AC = 80 m; el canal BD llega al cerco AC a ${m_(d)} de A.` });
  function lecturaCh(v) {
    const d = v.d, bd = U.dist(CH.B, [d, 0]);
    return ['canal BD ', lg(bd), '; áreas ABD : DBC = ', dO('AD'), ' : ', dI('DC'), ` = ${d} : ${80 - d}`];
  }

  const D_CEV = 'Una ceviana es un segmento que va de un vértice a un punto del lado de enfrente.';
  // Lector en frío (1 dic): con «− AD · DC» después de la fracción, a 390 px ese término bajaba solo al otro renglón.
  const ST_EC = junto(['BD² + AD · DC = ', frac('BA² · DC + BC² · AD', 'AC')]);
  const D_ST = ['Stewart, con D en AC: ', ST_EC];
  const D_MED = ['Mediana, con M punto medio de AC: ', junto(['BA² + BC² = 2 · BM² + ', frac('AC²', '2')])];
  const D_BIS = ['Bisectriz BD: ', junto('BD² = BA · BC − AD · DC')];
  const D_RAZ = ['La bisectriz desde B parte AC en la razón de los lados vecinos: ', junto('AD ÷ DC = BA ÷ BC')];
  const D_TRES = [D_ST, D_MED, D_BIS];

  const EJ3 = [];
  const T576 = triBase(7, 6, 5), T698 = triBase(9, 8, 7), T8_12 = triBase(12, 10, 8), T61012 = triBase(12, 12, 6);
  const ej3 = (T, d, rot, alt, o = {}) => figO(figCev(T, d, Object.assign({ rot, alt }, o)));
  EJ3.push({ nivel: 1, titulo: 'Una mediana con tres lados',
    figura: ej3(triBase(8, 10, 4.5), 5, { BA: '5 cm', BC: '7 cm', AC: '6 cm', BD: '?' }, 'Triángulo con BA = 5 cm, BC = 7 cm y AC = 6 cm; la mediana BM llega al punto medio de AC.', { marcas: true, letraD: 'M' }),
    enunciado: 'En el triángulo ABC, BA = 5 cm, BC = 7 cm y AC = 6 cm. M es el punto medio de AC. ¿Cuánto mide la mediana BM?',
    datos: [D_MED],
    solucion: [{ texto: 'Se reemplaza en el teorema de la mediana:', ecuacion: junto(['25 + 49 = 2 · BM² + ', frac('36', '2')]) },
      { texto: 'Se despeja:', ecuacion: junto(['2 · BM² = 56', FL, 'BM² = 28', FL, 'BM = 2√7 ≈ ', dF('5,29 cm')]) }],
    respuesta: [junto('BM = 2√7 ≈ '), dF('5,29 cm')] });
  EJ3.push({ nivel: 1, titulo: 'Bisectriz con sus tramos',
    enunciado: 'En el triángulo ABC, la bisectriz BD parte AC en AD = 4 cm y DC = 6 cm, y los lados BA y BC miden 6 cm y 9 cm. ¿Cuánto mide BD?',
    datos: [D_BIS],
    solucion: [{ texto: 'Lados vecinos por lados vecinos, menos tramo por tramo:', ecuacion: junto(['BD² = 6 · 9 − 4 · 6 = 30', FL, 'BD = √30 ≈ ', dF('5,48 cm')]) }],
    respuesta: [junto('BD = √30 ≈ '), dF('5,48 cm')] });
  EJ3.push({ nivel: 1, titulo: 'Stewart con un punto cualquiera',
    figura: ej3(triBase(9, 8, 4), 2.4, { BA: '5 cm', BC: '7 cm', AD: '3 cm', DC: '5 cm', BD: '?' }, 'Triángulo con BA = 5 cm, BC = 7 cm; D parte AC en AD = 3 cm y DC = 5 cm.'),
    enunciado: 'En el triángulo ABC, BA = 5 cm y BC = 7 cm. D está en AC, con AD = 3 cm y DC = 5 cm. ¿Cuánto mide BD?',
    datos: [D_ST],
    solucion: [{ texto: 'AC mide 3 + 5, o sea 8 cm. Para no trabajar con la fracción, se multiplica toda la regla por AC:', ecuacion: junto('BD² · AC = BA² · DC + BC² · AD − AC · AD · DC') },
      { texto: 'BA va con DC, y BC con AD; en el último término van AC, AD y DC:', ecuacion: junto(['BD² · 8 = 25 · 5 + 49 · 3 − 8 · 3 · 5', FL, 'BD² · 8 = 152']) },
      { texto: 'Se divide entre 8:', ecuacion: junto(['BD² = 19', FL, 'BD = √19 ≈ ', dF('4,36 cm')]) }],
    respuesta: [junto('BD = √19 ≈ '), dF('4,36 cm')] });
  EJ3.push({ nivel: 1, titulo: 'La mediana a la hipotenusa',
    enunciado: 'Un triángulo rectángulo en B tiene catetos BA = 6 cm y BC = 8 cm, y su hipotenusa AC mide 10 cm. ¿Cuánto mide la mediana BM?',
    datos: [D_MED],
    solucion: [{ texto: 'Con el teorema de la mediana:', ecuacion: junto(['36 + 64 = 2 · BM² + ', frac('100', '2'), FL, 'BM² = 25', FL, 'BM = ', dF('5 cm')]) },
      { texto: 'Sale la mitad de la hipotenusa, como ya se sabía del triángulo rectángulo.' }],
    respuesta: [junto('BM = '), dF('5 cm')] });
  EJ3.push({ nivel: 1, titulo: 'La suma de dos cuadrados',
    enunciado: 'En el triángulo ABC, la mediana BM mide 5 cm y AC mide 8 cm. ¿Cuánto vale BA² + BC²?',
    datos: [D_MED],
    solucion: [{ texto: 'El teorema de la mediana da justo esa suma:', ecuacion: junto(['BA² + BC² = 2 · 25 + ', frac('64', '2'), ' = ', dF('82 cm²')]) }],
    respuesta: [junto('BA² + BC² = '), dF('82 cm²')] });

  EJ3.push({ nivel: 2, titulo: 'Un lado desde la mediana',
    figura: ej3(triBase(12, 8, 7), 4, { BA: '7 cm', AC: '8 cm', BD: '7 cm', BC: '?' }, 'Triángulo con BA = 7 cm, AC = 8 cm y la mediana BM de 7 cm.', { marcas: true, letraD: 'M' }),
    enunciado: 'En el triángulo ABC, BA = 7 cm, AC = 8 cm y la mediana BM, que va al punto medio de AC, mide 7 cm. ¿Cuánto mide BC?',
    datos: [D_MED],
    solucion: [{ texto: 'Se reemplaza lo que se conoce:', ecuacion: junto(['49 + BC² = 2 · 49 + ', frac('64', '2'), ' = 130']) },
      { texto: 'Se despeja:', ecuacion: junto(['BC² = 81', FL, 'BC = ', dF('9 cm')]) }],
    respuesta: [junto('BC = '), dF('9 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Bisectriz desde los lados',
    figura: ej3(triBase(12, 10, 5), 3, { BA: '6 cm', BC: '12 cm', AC: '12 cm', BD: '?' }, 'Triángulo con BA = 6 cm, BC = 12 cm y AC = 12 cm; BD es la bisectriz del ángulo B.', { bis: true }),
    enunciado: 'En el triángulo ABC, BA = 6 cm, BC = 12 cm y AC = 12 cm. BD es la bisectriz del ángulo B. ¿Cuánto mide BD?',
    datos: [D_RAZ, D_BIS],
    solucion: [{ texto: 'Los tramos están en la razón de los lados, y suman AC:', ecuacion: junto(['AD ÷ DC = 6 ÷ 12 = 1 ÷ 2', Y, 'AD + DC = 12', FL, 'AD = 4', Y, 'DC = 8']) },
      { texto: 'Con la bisectriz:', ecuacion: junto(['BD² = 6 · 12 − 4 · 8 = 40', FL, 'BD = 2√10 ≈ ', dF('6,32 cm')]) }],
    respuesta: [junto('BD = 2√10 ≈ '), dF('6,32 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Los tramos y la bisectriz',
    figura: ej3(triBase(12, 12, 7), 4, { BA: '8 cm', BC: '12 cm', AC: '10 cm', BD: '?' }, 'Triángulo con BA = 8 cm, BC = 12 cm y AC = 10 cm; BD es la bisectriz del ángulo B.', { bis: true }),
    enunciado: 'En el triángulo ABC, BA = 8 cm, BC = 12 cm y AC = 10 cm. ¿Cuánto mide la bisectriz BD del ángulo B?',
    datos: [D_RAZ, D_BIS],
    solucion: [{ texto: 'Los tramos están en la razón de los lados, y suman AC:', ecuacion: junto(['AD ÷ DC = 8 ÷ 12 = 2 ÷ 3', Y, 'AD + DC = 10', FL, 'AD = 4', Y, 'DC = 6']) },
      { texto: 'Con la bisectriz:', ecuacion: junto(['BD² = 8 · 12 − 4 · 6 = 72', FL, 'BD = 6√2 ≈ ', dF('8,49 cm')]) }],
    respuesta: [junto('BD = 6√2 ≈ '), dF('8,49 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Una ceviana de largo exacto',
    enunciado: 'En el triángulo ABC, BA = 10 cm, BC = 17 cm y AC = 21 cm. D está en AC, con AD = 6 cm. ¿Cuánto mide BD?',
    datos: [D_ST],
    solucion: [{ texto: 'DC es lo que queda de AC, 21 − 6, o sea 15 cm. BA va con DC, y BC con AD:', ecuacion: junto(['BD² · 21 = 100 · 15 + 289 · 6 − 21 · 6 · 15', FL, 'BD² · 21 = 1 344']) },
      { texto: 'Se divide entre 21:', ecuacion: junto(['BD² = 64', FL, 'BD = ', dF('8 cm')]) }],
    respuesta: [junto('BD = '), dF('8 cm')] });
  EJ3.push({ nivel: 2, titulo: 'El canal al punto medio',
    figura: ej3(CH, 40, { BA: '40 m', BC: '60 m', AC: '80 m', BD: '?' }, 'Una chacra con BA = 40 m, BC = 60 m y AC = 80 m; el canal BM llega al punto medio de AC.', { chacra: true, marcas: true, letraD: 'M' }),
    enunciado: 'Una chacra triangular tiene BA = 40 m, BC = 60 m y AC = 80 m. Un canal va de B al punto medio M de AC y la parte en dos parcelas iguales. ¿Cuánto mide?',
    datos: [D_MED],
    solucion: [{ texto: 'Con el teorema de la mediana:', ecuacion: junto(['1 600 + 3 600 = 2 · BM² + ', frac('6 400', '2')]) },
      { texto: 'Se despeja:', ecuacion: junto(['2 · BM² = 2 000', FL, 'BM² = 1 000', FL, 'BM ≈ ', dF('31,62 m')]) }],
    respuesta: [junto('BM ≈ '), dF('31,62 m')] });

  EJ3.push({ nivel: 3, titulo: 'Las diagonales del paralelogramo',
    enunciado: 'Un paralelogramo tiene lados de 5 cm y 7 cm, y una diagonal de 8 cm. ¿Cuánto mide la otra diagonal?',
    alternativas: ['6 cm', '12 cm', '2√21 cm', '√10 cm', '2√37 cm'],
    datos: ['Las diagonales de un paralelogramo se cortan en su punto medio.', D_MED],
    solucion: [{ texto: 'En el triángulo de lados 5, 7 y 8, la mitad de la otra diagonal es la mediana que va al lado de 8:', ecuacion: junto(['25 + 49 = 2 · BM² + ', frac('64', '2'), FL, 'BM² = 21']) },
      { texto: 'La diagonal es el doble de BM:', ecuacion: junto(['BM = √21', FL, 'diagonal = ', dF('2√21 cm'), ' ≈ 9,17 cm']) },
      { texto: '6 cm es el promedio de los lados; 12 cm los suma; √10 cm resta los cuadrados; 2√37 cm olvida restar 64.' }],
    respuesta: [dF('2√21 cm')] });
  EJ3.push({ nivel: 3, titulo: 'La mediana al lado menor',
    enunciado: 'Un triángulo tiene lados de 4 cm, 6 cm y 8 cm. ¿Cuánto mide la mediana que va al lado de 4 cm?',
    alternativas: ['√10 cm', '√46 cm', '7 cm', '√31 cm', '√50 cm'],
    datos: [D_MED],
    solucion: [{ texto: 'Los otros dos lados son 6 y 8, y el lado partido mide 4:', ecuacion: junto(['36 + 64 = 2 · BM² + ', frac('16', '2')]) },
      { texto: 'Se despeja:', ecuacion: junto(['BM² = 46', FL, 'BM = ', dF('√46 cm'), ' ≈ 6,78 cm']) },
      { texto: '√31 cm es la mediana al lado de 6 cm, y √10 cm la del lado de 8 cm; 7 cm es el promedio de 6 y 8; √50 cm no resta 16 ÷ 2.' }],
    respuesta: [dF('√46 cm')] });
  EJ3.push({ nivel: 3, titulo: 'El lado desde la bisectriz',
    enunciado: 'En el triángulo ABC, BA = 6 cm, BC = 9 cm y la bisectriz BD del ángulo B mide 6 cm. ¿Cuánto mide AC?',
    datos: [D_RAZ, D_BIS],
    solucion: [{ texto: 'Los tramos están en la razón de los lados, 6 a 9, o sea 2 a 3:', ecuacion: junto(['AD = 2k', Y, 'DC = 3k']) },
      { texto: 'Con la bisectriz:', ecuacion: junto(['36 = 54 − 2k · 3k', FL, '6k² = 18', FL, 'k = √3']) },
      { texto: 'AC tiene 5 partes de k:', ecuacion: junto(['AC = 5√3 ≈ ', dF('8,66 cm')]) }],
    respuesta: [junto('AC = 5√3 ≈ '), dF('8,66 cm')] });
  // Lector en frío (1 dic): la versión anterior era la 3 con otros números. Ahora se pide el tramo: Stewart da AD · DC y
  // la suma AD + DC = AC cierra el par (4 y 10).
  EJ3.push({ nivel: 3, titulo: 'Ceviana en un isósceles',
    figura: ej3(triBase(10, 12, 10), 4.5, { BA: '11 cm', BC: '11 cm', AD: '?', AC: '14 cm', BD: '9 cm' }, 'Triángulo isósceles con BA = BC = 11 cm y AC = 14 cm; la ceviana BD mide 9 cm y llega a AC más cerca de A.', { bdRef: 'A' }),
    enunciado: 'En el triángulo ABC, BA = BC = 11 cm y AC = 14 cm. La ceviana BD mide 9 cm, y D está en AC, más cerca de A que de C. ¿Cuánto mide AD? El dibujo no está a escala.',
    alternativas: ['10 cm', '7 cm', '4 cm', '2,86 cm', '6,32 cm'],
    datos: [D_ST, 'AD + DC = AC.'],
    solucion: [{ texto: 'Con BA = BC = 11, los dos primeros términos de Stewart, multiplicado por AC, suman 121 por DC + AD, o sea 121 por 14:', ecuacion: junto('81 · 14 = 121 · 14 − 14 · AD · DC') },
      { texto: 'Se divide entre 14 y se despeja el producto:', ecuacion: junto(['AD · DC = 121 − 81 = 40', Y, 'AD + DC = 14']) },
      { texto: 'Dos números que suman 14 y multiplican 40 son 4 y 10. D está más cerca de A:', ecuacion: junto(['AD = ', dF('4 cm')]) },
      { texto: '10 cm es DC, el tramo lejano; 7 cm pone D en el punto medio, y ahí BD mediría √72; 2,86 cm divide 40 entre 14; 6,32 cm es √40, como si AD · DC fuera AD².' }],
    respuesta: [junto('AD = '), dF('4 cm')] });
  EJ3.push({ nivel: 3, titulo: 'Mediana y suma de lados',
    enunciado: 'En el triángulo ABC, la mediana BM mide 6 cm, AC mide 8 cm y BA + BC = 14 cm. ¿Cuánto vale BA · BC?',
    datos: [D_MED, 'Un binomio al cuadrado: (x + y)² = x² + 2xy + y².'],
    solucion: [{ texto: 'Con la mediana sale la suma de los cuadrados:', ecuacion: junto(['BA² + BC² = 2 · 36 + ', frac('64', '2'), ' = 104']) },
      { texto: 'El cuadrado de BA + BC, 14² o 196, es esa suma más 2 · BA · BC:', ecuacion: junto(['196 = 104 + 2 · BA · BC', FL, '2 · BA · BC = 92', FL, 'BA · BC = ', dF('46 cm²')]) }],
    respuesta: [junto('BA · BC = '), dF('46 cm²')] });

  const PRED3 = 'Otra chacra tiene AB = 70 m, BC = 110 m y AC = 140 m. Un canal va de B al punto medio M de AC. ¿Cuánto mide el canal BM? El dibujo no está a escala.';
  const T7_11 = triBase(110, 140, 70);

  // Así se resuelve (tres tipos): el canal al punto medio; la bisectriz con su razón; Stewart con un punto cualquiera.
  // Listas de casos (búsqueda en la carga): cada una con números enteros en los datos.
  const MEDS = [], BISS = [], STEWS = [];
  for (let ba = 3; ba <= 16; ba++) for (let bc = ba + 1; bc <= 18; bc++) for (let ac = bc - ba + 1; ac < ba + bc; ac++) {
    const q = 2 * ba * ba + 2 * bc * bc - ac * ac;
    if (q > 0 && q % 4 === 0 && ac % 2 === 0) MEDS.push([ba, bc, ac, q / 4]);
    if ((ac * ba) % (ba + bc) === 0) { const ad = ac * ba / (ba + bc), dc = ac - ad; BISS.push([ba, bc, ac, ad, dc, ba * bc - ad * dc]); }
    for (let ad = 1; ad < ac; ad++) { const dc = ac - ad, num = ba * ba * dc + bc * bc * ad - ac * ad * dc; if (num > 0 && num % ac === 0 && ad !== dc) STEWS.push([ba, bc, ac, ad, dc, num / ac]); }
  }
  const raizTxt = (n2, u) => { const t = rz(n2), x = Math.sqrt(n2); return t.includes('√') ? `${t} ≈ ${f(x)} ${u}` : `${t} ${u}`; };
  function resuelveCev(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [ba, bc, ac, bm2] = r.de(MEDS.filter(x => x[2] >= 6)), k = 10;
      const BA = ba * k, BC = bc * k, AC = ac * k, BM2 = bm2 * k * k;
      return {
        enunciado: `Una chacra triangular tiene BA = ${BA} m, BC = ${BC} m y AC = ${AC} m. Un canal va de B al punto medio M de AC. ¿Cuánto mide el canal?`,
        datos: [D_MED],
        pasos: [
          { tipo: 'pide', texto: 'Piden BM, la mediana que va del vértice B al punto medio de AC.' },
          { tipo: 'datos', texto: `Los lados que salen de B miden ${BA} m y ${BC} m, y el lado partido, AC = ${AC} m.` },
          { tipo: 'regla', texto: 'El teorema de la mediana junta los dos lados que salen de B con la mediana y el lado partido.', ecuacion: junto(['BA² + BC² = 2 · BM² + ', frac('AC²', '2')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza y se despeja:', ecuacion: junto([`${f(BA * BA)} + ${f(BC * BC)} = 2 · BM² + ${f(AC * AC / 2)}`, FL, `BM² = ${f(BM2)}`, FL, 'BM = ', dF(raizTxt(BM2, 'm'))]) },
          { tipo: 'sentido', texto: `El canal, de unos ${f(Math.sqrt(BM2))} m, es más corto que el lado más largo que sale de B, ${BC} m.` },
        ],
        respuesta: [junto('BM = '), dF(raizTxt(BM2, 'm'))],
      };
    }
    if (t === 1) {
      const [ba, bc, ac, ad, dc, bd2] = r.de(BISS);
      return {
        enunciado: `En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm. ¿Cuánto mide la bisectriz BD del ángulo B?`,
        datos: [D_RAZ, D_BIS],
        pasos: [
          { tipo: 'pide', texto: 'Piden BD, la bisectriz del ángulo B, que llega a D en AC.' },
          { tipo: 'datos', texto: `Los lados vecinos miden BA = ${ba} cm y BC = ${bc} cm, y AC = ${ac} cm.` },
          { tipo: 'regla', texto: 'Primero, la bisectriz parte AC en la razón de los lados vecinos; después, la fórmula de su largo.', ecuacion: junto('BD² = BA · BC − AD · DC') },
          { tipo: 'cuentas', texto: `Los tramos están en la razón ${ba} a ${bc} y suman ${ac}: AD mide ${ad} cm y DC, ${dc} cm. Con la bisectriz:`, ecuacion: junto([`BD² = ${ba} · ${bc} − ${ad} · ${dc} = ${bd2}`, FL, 'BD = ', dF(raizTxt(bd2, 'cm'))]) },
          { tipo: 'sentido', texto: `AD es el tramo junto al lado corto, BA; por eso AD = ${ad} cm es menor que DC = ${dc} cm.` },
        ],
        respuesta: [junto('BD = '), dF(raizTxt(bd2, 'cm'))],
      };
    }
    const [ba, bc, ac, ad, dc, bd2] = r.de(STEWS);
    return {
      enunciado: `En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm. D está en AC, con AD = ${ad} cm. ¿Cuánto mide BD?`,
      datos: [D_ST],
      pasos: [
        { tipo: 'pide', texto: 'Piden la ceviana BD, que va de B al punto D de AC.' },
        { tipo: 'datos', texto: `AD mide ${ad} cm, y DC es lo que queda de AC:`, ecuacion: junto(`DC = ${ac} − ${ad} = ${dc} cm`) },
        { tipo: 'regla', texto: 'Stewart: cada lado que sale de B va con el tramo que no lo toca, BA con DC y BC con AD.', ecuacion: ST_EC },
        { tipo: 'cuentas', texto: `Con toda la regla multiplicada por AC, y después se divide entre ${ac}:`, ecuacion: junto([`BD² · ${ac} = ${f(ba * ba)} · ${dc} + ${f(bc * bc)} · ${ad} − ${ac} · ${ad} · ${dc} = ${f(bd2 * ac)}`, FL, `BD² = ${bd2}`, FL, 'BD = ', dF(raizTxt(bd2, 'cm'))]) },
        { tipo: 'sentido', texto: `BD queda entre ${Math.min(ba, bc)} cm y ${Math.max(ba, bc)} cm, como un segmento que sale de B hacia un punto del lado AC.` },
      ],
      respuesta: [junto('BD = '), dF(raizTxt(bd2, 'cm'))],
    };
  }
  // «Ahora tú» de la idea 3. Tipos: la mediana; un lado desde la mediana; la bisectriz; Stewart; las diagonales de un
  // paralelogramo. Las opciones van con «≈» y dos decimales cuando la raíz no es exacta.
  const fx = x => `${exacto(x) ? '' : '≈ '}${f(x)} cm`;
  function casoMed(r) {
    const [ba, bc, ac, bm2] = r.de(MEDS);
    return { pregunta: `En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm. ¿Cuánto mide la mediana BM, que va al punto medio de AC?`,
      datos: [D_MED],
      opciones: ops(Math.sqrt(bm2), [
        { id: 'prom', valor: (ba + bc) / 2, error: 'GE-MED1', siFuera: `Buscar un largo entre ${ba} y ${bc} es razonable, pero la mediana no es su promedio: depende también de AC.` },
        { id: 'sinac', valor: Math.sqrt((ba * ba + bc * bc) / 2), error: 'GE-MED2', siFuera: 'Despejar está bien, pero faltó restar AC² ÷ 2 antes de dividir entre 2.' },
        { id: 'mitad', valor: ac / 2, error: 'GE-MED4', siFuera: `La mediana mide la mitad de AC solo si el ángulo B es recto, y aquí ${ba}² + ${bc}² no da ${ac}².` },
        { id: 'sin2', valor: Math.sqrt(ba * ba + bc * bc - ac * ac / 2), error: 'GE-MED2', siFuera: 'Restar AC² ÷ 2 está bien, pero la mediana va multiplicada por 2: falta dividir entre 2.' },
      ], fx),
      solucion: { texto: 'Con el teorema de la mediana:', ecuacion: junto([`${f(ba * ba)} + ${f(bc * bc)} = 2 · BM² + ${f(ac * ac / 2)}`, FL, `BM² = ${f(bm2)}`, FL, 'BM = ', dF(raizTxt(bm2, 'cm'))]) } };
  }
  function casoLadoMed(r) {
    const [ba, bc, ac, bm2] = r.de(MEDS.filter(x => Number.isInteger(Math.sqrt(x[3]))));
    const bm = Math.sqrt(bm2);
    return { pregunta: `En el triángulo ABC, BA = ${ba} cm, AC = ${ac} cm y la mediana BM, que va al punto medio de AC, mide ${bm} cm. ¿Cuánto mide BC?`,
      datos: [D_MED],
      opciones: ops(bc, [
        { id: 'sin2', valor: Math.sqrt(bm2 + ac * ac / 2 - ba * ba), error: 'GE-MED2', siFuera: 'Despejar BC² está bien, pero la mediana entra multiplicada por 2: 2 · BM².' },
        { id: 'sinac', valor: Math.sqrt(2 * bm2 - ba * ba), error: 'GE-MED2', siFuera: 'Usar 2 · BM² está bien, pero falta sumar AC² ÷ 2 antes de restar BA².' },
        { id: 'doble', valor: 2 * bm - ba, error: 'GE-MED1', siFuera: `Pensar que BM es el promedio de BA y BC da ${f(2 * bm - ba)} cm, pero la mediana no es un promedio de lados.` },
      ], fx),
      solucion: { texto: 'Con el teorema de la mediana:', ecuacion: junto([`${f(ba * ba)} + BC² = 2 · ${f(bm2)} + ${f(ac * ac / 2)}`, FL, `BC² = ${f(bc * bc)}`, FL, 'BC = ', dF(cm(bc))]) } };
  }
  function casoBis(r) {
    const [ba, bc, ac, ad, dc, bd2] = r.de(BISS);
    return { pregunta: `En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm. ¿Cuánto mide la bisectriz BD del ángulo B?`,
      datos: [D_RAZ, D_BIS],
      opciones: ops(Math.sqrt(bd2), [
        { id: 'mitad', valor: Math.sqrt(ba * bc - ac * ac / 4), error: 'GE8', siFuera: `Usar BD² = BA · BC − AD · DC está bien, pero la bisectriz no parte AC por la mitad: AD ÷ DC = ${ba} ÷ ${bc}.` },
        { id: 'sinmn', valor: Math.sqrt(ba * bc), error: 'GE-MED2', siFuera: `√(${ba} · ${bc}) olvida restar AD · DC = ${ad} · ${dc}.` },
        { id: 'med', valor: Math.sqrt((2 * ba * ba + 2 * bc * bc - ac * ac) / 4), error: 'GE8', siFuera: 'Ese es el largo de la mediana: la bisectriz llega a otro punto de AC, salvo que BA = BC.' },
        { id: 'prom', valor: (ba + bc) / 2, error: 'GE-MED1', siFuera: `Un largo entre ${ba} y ${bc} es razonable, pero la bisectriz no es el promedio de los lados.` },
      ], fx),
      solucion: { texto: `Los tramos están en la razón ${ba} a ${bc}: AD mide ${ad} cm y DC, ${dc} cm.`, ecuacion: junto([`BD² = ${f(ba * bc)} − ${f(ad * dc)} = ${bd2}`, FL, 'BD = ', dF(raizTxt(bd2, 'cm'))]) } };
  }
  function casoStew(r) {
    const [ba, bc, ac, ad, dc, bd2] = r.de(STEWS);
    return { pregunta: `En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm. D está en AC con AD = ${ad} cm. ¿Cuánto vale BD²?`,
      datos: [D_ST],
      opciones: ops(bd2, [
        { id: 'cruz', valor: (ba * ba * ad + bc * bc * dc) / ac - ad * dc, error: 'GE-MED3', siFuera: 'Usar Stewart está bien, pero los tramos van cruzados: BA va con DC, el tramo que no lo toca.' },
        { id: 'sinmn', valor: (ba * ba * dc + bc * bc * ad) / ac, error: 'GE-MED2', siFuera: 'Pesar cada lado con su tramo está bien, pero falta restar AD · DC.' },
        { id: 'prom', valor: (ba * ba + bc * bc) / 2, error: 'GE-MED1', siFuera: 'Promediar los cuadrados no usa dónde está D; Stewart sí lo usa.' },
      ], x => f(x)),
      solucion: { texto: `DC = ${dc}. BA² con DC y BC² con AD:`, ecuacion: junto([`(${f(ba * ba)} · ${dc} + ${f(bc * bc)} · ${ad}) ÷ ${ac} − ${ad} · ${dc} = `, dF(f(bd2))]) } };
  }
  const PARAL = [[5, 7, 8], [4, 6, 8], [6, 8, 10], [5, 9, 12], [7, 9, 10], [6, 7, 9], [4, 7, 9], [8, 9, 13], [3, 5, 6], [6, 9, 11]];
  function casoParal(r) {
    const [p, q, d] = r.de(PARAL), e2 = 2 * (p * p + q * q) - d * d;
    return { pregunta: `Un paralelogramo tiene lados de ${p} cm y ${q} cm, y una diagonal de ${d} cm. ¿Cuánto mide la otra diagonal?`,
      datos: ['Las diagonales de un paralelogramo se cortan en su punto medio.', D_MED],
      opciones: ops(Math.sqrt(e2), [
        { id: 'mitad', valor: Math.sqrt(e2) / 2, error: 'GE-MED5', siFuera: 'La mediana del triángulo está bien calculada, pero es solo la mitad de la diagonal.' },
        { id: 'sinr', valor: Math.sqrt(2 * (p * p + q * q)), error: 'GE-MED2', siFuera: `Usar la suma de los cuadrados está bien, pero falta restar ${d}².` },
        { id: 'prom', valor: (p + q) / 2, error: 'GE-MED1', siFuera: 'Un promedio de los lados no da una diagonal: hay que usar la mediana.' },
      ], fx),
      solucion: { texto: `La mitad de la otra diagonal es una mediana del triángulo de lados ${p}, ${q} y ${d}.`, ecuacion: junto([`diagonal² = 2 · (${f(p * p)} + ${f(q * q)}) − ${f(d * d)} = ${e2}`, FL, dF(raizTxt(e2, 'cm'))]) } };
  }

  // Idea 3: la línea de comprobación del levantamiento con cinta. Fuente: manuales de topografía, levantamiento con
  // cadena: «a check line (proof line) joins the apex of a triangle to a fixed point on the opposite side; it is measured
  // to check the accuracy of the framework». Auditoría del 1 dic: el mismo texto en el manual de laboratorio CE 104
  // «Practical Surveying» de la Ahsanullah University of Science and Technology (levantamiento con cadena, «check
  // lines»): «the length of the check line measured in the field must agree with its length on the plan». En el campo se
  // compara con el plano; que el largo también se calcule con Stewart es nuestro y el texto lo dice así.
  // Números propios (50, 65, 70 y D a 30 m), no los del juego (50, 70, 80) ni los de la Predice (70, 110, 140).
  const LC3 = { ba: 50, bc: 65, ac: 70, ad: 30 };
  LC3.dc = LC3.ac - LC3.ad;
  LC3.bd2 = (LC3.ba ** 2 * LC3.dc + LC3.bc ** 2 * LC3.ad) / LC3.ac - LC3.ad * LC3.dc;
  const MUNDO_CEV = {
    hecho: 'Una línea de más comprueba un terreno medido con cinta',
    parrafos: [
      'Cuando un terreno se levanta solo con cinta, el equipo lo parte en triángulos y mide sus tres lados, porque tres lados bastan para dibujar cada triángulo. ' +
        'Para saber si no se equivocó al medir, mide además una línea de comprobación, que va de un vértice a un punto marcado en el lado de enfrente.',
      'Esa línea es una ceviana: su largo se lee en el plano dibujado con los tres lados, y también sale con Stewart a partir de los lados y de los dos tramos. ' +
        'Si la cinta da casi lo mismo, el levantamiento está bien; si no, alguna medida está mal y hay que volver a medir.',
    ],
    figura: figO(figCev(triBase(LC3.bc, LC3.ac, LC3.ba), LC3.ad, { rot: { BA: m_(LC3.ba), BC: m_(LC3.bc), AD: m_(LC3.ad), DC: m_(LC3.dc) }, chacra: true,
      alt: 'Un terreno triangular ABC medido con cinta, y la línea de comprobación BD que va de B a un punto D del lado AC.' })),
    pregunta: {
      texto: `Un equipo midió BA = ${LC3.ba} m, BC = ${LC3.bc} m y AC = ${LC3.ac} m, y marcó D en AC a ${LC3.ad} m de A. ¿Cuánto debería medir la línea BD?`,
      opciones: [
        { id: 'c', texto: `Unos ${m_(Math.sqrt(LC3.bd2))}`, correcta: true },
        { id: 'cruz', texto: `Unos ${m_(Math.sqrt((LC3.ba ** 2 * LC3.ad + LC3.bc ** 2 * LC3.dc) / LC3.ac - LC3.ad * LC3.dc))}`, error: 'GE-MED3',
          siFuera: 'Usar Stewart está bien, pero BA va con DC, el tramo que no lo toca, y BC con AD.' },
        { id: 'sinmn', texto: `Unos ${m_(Math.sqrt((LC3.ba ** 2 * LC3.dc + LC3.bc ** 2 * LC3.ad) / LC3.ac))}`, error: 'GE-MED2',
          siFuera: `Pesar cada lado con su tramo está bien, pero falta restar AD · DC = ${f(LC3.ad * LC3.dc)}.` },
        { id: 'prom', texto: m_((LC3.ba + LC3.bc) / 2), error: 'GE-MED1',
          siFuera: `Un largo entre ${LC3.ba} y ${LC3.bc} m es razonable, pero la línea no es el promedio de los lados: depende de dónde está D.` },
      ],
      porque: `DC = ${LC3.dc} m. Stewart: BD² · ${LC3.ac} = ${f(LC3.ba ** 2)} · ${LC3.dc} + ${f(LC3.bc ** 2)} · ${LC3.ad} − ${LC3.ac} · ${LC3.ad} · ${LC3.dc}, así que BD² ≈ ${f(LC3.bd2)} y BD ≈ ${f(Math.sqrt(LC3.bd2))} m.`,
    },
    fuente: 'Líneas de comprobación («check lines») del levantamiento con cadena: AUST, CE 104 Practical Surveying, manual de laboratorio.',
  };

  const ideaCev = {
    id: 'stewart',
    titulo: 'El largo de una ceviana',
    pregunta: '¿Cuánto mide un canal que va de una esquina de la chacra al cerco de enfrente?',
    temas: ['Teoremas de Stewart y de la mediana', 'Longitud de la bisectriz'],
    pieza: GO,
    aprendizaje: 'Stewart da el largo de una ceviana BD con los lados y los tramos AD y DC; de él salen la mediana y la bisectriz.',
    actividad: 'Correr la llegada de un canal de riego hasta partir una chacra en dos parcelas iguales.',
    lee: {
      tarjetas: [
        { titulo: 'Una chacra y su canal', texto: 'Esta chacra triangular tiene la toma de agua en la esquina B. El canal de riego sale de B en línea recta y llega al cerco AC en un punto D, que parte el cerco en dos tramos: AD y DC.',
          pieza: GO, dibujo: figO(chacraJ(20)) },
        { titulo: 'Qué es una ceviana', texto: 'Un segmento que va de un vértice a un punto del lado de enfrente se llama ceviana. La mediana, que llega al punto medio, y la bisectriz, que parte el ángulo en dos iguales, son cevianas especiales.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre el punto D por el cerco. La lectura da el largo del canal y cómo se reparten las áreas de las dos parcelas. Busca dónde quedan iguales.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GO,
      consigna: 'Una chacra triangular tiene BA = 50 m, BC = 70 m y el cerco AC de 80 m. Un canal de riego sale de B.',
      mision: { texto: 'Corre la llegada del canal hasta que las dos parcelas tengan la misma área.', logrado: v => v.d === 40,
        bien: 'Listo: D quedó en el punto medio del cerco. Ese canal es una mediana.' },
      voz: 'Corre D y mira cómo se reparte el área.',
      leyenda: [
        { s: 'B', t: 'la toma de agua' },
        { s: 'AC', t: 'el cerco, de 80 m' },
        { s: 'BD', t: 'el canal de riego' },
        { s: dO('AD'), t: 'el tramo del cerco que toca a A' },
        { s: dI('DC'), t: 'el tramo del cerco que toca a C' },
      ],
      controles: [{ id: 'd', etiqueta: 'AD', min: 10, max: 70, paso: 5, inicio: 20, unidad: 'm', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: chacraJ(v.d), estado: {} }),
      arrastres: [{ id: 'llegada', etiqueta: 'llegada D del canal', color: 'c-o',
        donde: v => enPantalla(chacraJ(v.d), [v.d, 0]),
        mover: (p, v) => ({ d: Math.min(70, Math.max(10, alPlano(chacraJ(v.d), p)[0])) }) }],
      lectura: lecturaCh,
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['AB = 70 m, BC = 110 m y AC = 140 m.', 'M está en la mitad del cerco, a 70 m de A y a 70 m de C.'],
      voz: 'Piensa si el canal depende solo de AB y BC, o también del cerco.',
      opciones: [
        { id: 'c', texto: '60 m', correcta: true },
        { id: 'prom', texto: '90 m', error: 'GE-MED1', siFuera: 'Buscar un largo entre 70 y 110 m es razonable, pero 90 m es el promedio de AB y BC, y el canal también depende del cerco AC.' },
        { id: 'mitad', texto: '70 m', error: 'GE-MED4', siFuera: 'La mitad del cerco sería el canal si el ángulo B fuera recto. Aquí 70² + 110² no da 140².' },
        { id: 'sinac', texto: '≈ 92,2 m', error: 'GE-MED2', siFuera: 'Partir de 70² y 110² está bien, pero falta restar la parte del cerco, AC² ÷ 2, antes de despejar.' },
      ],
      dibujo: figO(figCev(CH, 40, { chacra: true, marcas: true, letraD: 'M', rot: { BA: '70 m', BC: '110 m', AC: '140 m', BD: '?' }, alt: 'Otra chacra con AB = 70 m, BC = 110 m y AC = 140 m; el canal BM llega al punto medio del cerco.' })),
      revelar: figO(figCev(T7_11, 70, { chacra: true, marcas: true, letraD: 'M', rot: { BA: '70 m', BC: '110 m', AC: '140 m', BD: '60 m' }, alt: 'La misma chacra, a escala: el canal BM mide 60 m.' })),
      coincide: 'Coincide: con 70 m, 110 m y 140 m, el canal al punto medio mide 60 m.',
      noCoincide: 'Revisemos: 70² + 110² = 2 · BM² + (140² ÷ 2), así que 2 · BM² = 7 200 y BM = 60 m.',
    },
    mira: {
      haz: ['Lleva el canal al medio', 'Despeja el canal', 'Escríbelo con letras', 'Prueba con la bisectriz'],
      pieza: GO,
      datos: figCev(T7_11, 70, { chacra: true, marcas: true, letraD: 'M', rot: { BA: '70 m', BC: '110 m', AC: '140 m' }, alt: 'La chacra con AB = 70 m, BC = 110 m y AC = 140 m, y el canal BM al punto medio del cerco.' }),
      voz: 'Una sola regla para cualquier canal, y dos casos especiales.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Para un punto D cualquiera de AC, el teorema de Stewart junta los lados que salen de B con los tramos: BA va con DC, y BC con AD.', ecuacion: ST_EC },
        { estado: { corte: 0 }, texto: 'Con el canal al punto medio, AD = DC = 70 m:', ecuacion: junto('BM² · 140 = 4 900 · 70 + 12 100 · 70 − 140 · 70 · 70') },
        { estado: { corte: 0 }, texto: 'Se divide todo entre 70 y se despeja:', ecuacion: junto(['2 · BM² = 4 900 + 12 100 − 9 800 = 7 200', FL, 'BM = 60 m']) },
        { estado: { corte: 0 }, texto: 'Hecho con letras, ese caso da el teorema de la mediana:', ecuacion: junto(['BA² + BC² = 2 · BM² + ', frac('AC²', '2')]) },
        { estado: { corte: 0 }, texto: 'Si BD es la bisectriz de B, los tramos AD y DC están en la misma razón que BA y BC, y Stewart se reduce a algo más corto:', ecuacion: junto('BD² = BA · BC − AD · DC') },
      ],
    },
    regla: {
      texto: 'Si D está en el lado AC, la ceviana BD cumple el teorema de Stewart. Con D en el punto medio M sale el teorema de la mediana, y si BD es la bisectriz del ángulo B, su cuadrado es BA por BC menos AD por DC.',
      ecuacion: [ST_EC, RL, junto(['BA² + BC² = 2 · BM² + ', frac('AC²', '2')]), RL, junto('BD² = BA · BC − AD · DC')],
      condicion: 'D está en AC, y cada lado que sale de B va con el tramo que no lo toca: BA con DC, BC con AD.',
      voz: 'Antes de reemplazar, empareja cada lado con su tramo.',
      dibujo: figO(figCev(triBase(7, 8, 5), 3, { rot: { BA: 'BA', BC: 'BC', AD: 'AD', DC: 'DC', BD: 'BD' }, alt: 'Un triángulo ABC con la ceviana BD: BA va con el tramo DC y BC con el tramo AD.' })),
    },
    mundo: MUNDO_CEV,
    resuelve: { pieza: GO, generar: resuelveCev },
    ahoraTu: {
      pieza: GO,
      voz: 'Decide si es mediana, bisectriz o una ceviana cualquiera.',
      generar(s) { return conCuatro([casoMed, casoLadoMed, casoBis, casoStew, casoParal][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: área con los tres lados (Herón) =======================
  // Objeto de la primera pantalla: el terreno triangular con una laguna en medio (escena «metrica», tipo «terreno»;
  // dibujo de prueba): los lados se miden con wincha, pero la altura cruza el agua.
  // Cambia: los lados AB y AC. · Permanece: la base BC de 12 m. · Progresa: la altura y el área. · Se reserva: el área
  // con solo los lados (la predicción y Herón). · Debe verse: un lado es la altura solo si forma ángulo recto con la base.
  const BH4 = 12;
  // Triángulo con la base BC en el eje x: B(0, 0), C(a, 0) y A arriba, con AB = c y AC = b (null si no cierra).
  const triBC = (a, b, c) => { if (!existe(a, b, c)) return null; const x = (c * c - b * b + a * a) / (2 * a); return { B: [0, 0], C: [a, 0], A: [x, Math.sqrt(c * c - x * x)] }; };
  const heron = (a, b, c) => { const s = (a + b + c) / 2; return { s, S: Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c))) }; };
  // El terreno: o.rot = { a, b, c, h } (rótulos de BC, AC, AB y de la altura; «?» en tinta); o.laguna; o.altura (la
  // altura punteada desde A); o.dib = [a, b, c] lo dibuja con otras medidas; o.vista, o.alto, o.alt, o.manija.
  function figTer(a, b, c, o = {}) {
    const [da, db, dc] = o.dib || [a, b, c], T = triBC(da, db, dc) || { B: [0, 0], C: [da, 0], A: [Math.min(dc, da), 0] };
    const H = [T.A[0], 0], pts = { A: T.A, B: T.B, C: T.C }, rot = o.rot || {};
    const segs = [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'A', { grosor: 'contorno' }]];
    const angs = [];
    if (o.altura && T.A[1] > 1e-9 && Math.abs(T.A[0]) > 1e-9 && Math.abs(T.A[0] - da) > 1e-9) {
      pts.H = H; segs.push(['A', 'H', { discontinua: true, grosor: 'variable', color: 'h' }]);
      if (H[0] < -1e-9) segs.push(['H', 'B', { discontinua: true, grosor: 'fino' }]);
      if (H[0] > da + 1e-9) segs.push(['C', 'H', { discontinua: true, grosor: 'fino' }]);
      if (Math.abs(H[0]) > 1e-9 && Math.abs(H[0] - da) > 1e-9) angs.push({ en: 'H', de: H[0] < da ? 'C' : 'B', a: 'A', radio: 8 });
    }
    const lados = [];
    const cotas = [];
    if (rot.a !== undefined) { if (o.altura) cotas.push({ de: 'B', a: 'C', texto: rot.a, ref: 'A', dist: 30 }); else lados.push(lado('B', 'C', rot.a, { ref: 'A' })); }
    if (rot.b !== undefined) lados.push(lado('C', 'A', rot.b, { ref: 'B' }));
    if (rot.c !== undefined) lados.push(lado('A', 'B', rot.c, { ref: 'C' }));
    if (rot.h !== undefined && pts.H) lados.push(lado('A', 'H', rot.h, { ref: H[0] > da / 2 ? 'C' : 'B', en: 0.45, color: 'h' }));
    const lag = o.laguna && T.A[1] > 1e-9 ? { centro: [T.A[0], T.A[1] * 0.45], rx: Math.min(da * 0.12, T.A[1] * 0.22), ry: T.A[1] * 0.16 } : undefined;
    const xs = [0, da, T.A[0]], mx = da * 0.1;
    return fg({ pts, segs, angs, lados, cotas, letra: { H: pts.H ? 'H' : null },
      ver: { A: { lado: 90 }, B: { lado: 225 }, C: { lado: 315 }, H: { lado: 270 } }, fijas: ['A', 'B', 'C'],
      obj: o.laguna !== undefined ? { tipo: 'terreno', lamina: ['A', 'B', 'C'], estacas: ['A', 'B', 'C'], laguna: lag } : { tipo: 'examen' },
      vista: o.vista || { x: [Math.min(...xs) - mx, Math.max(...xs) + mx], y: [-da * (o.altura ? 0.24 : 0.14), Math.max(T.A[1], da * 0.3) + mx] }, alto: o.alto || 220, manija: o.manija,
      alt: o.alt || 'Un triángulo ABC con sus tres lados.' });
  }
  const VJ4 = { x: [-4, 17], y: [-5.4, 15.6] };
  const terrenoJ = (b, c) => figTer(BH4, b, c, { laguna: true, altura: true, vista: VJ4, manija: 'A', rot: { a: '12 m', b: m_(b), c: m_(c) },
    alt: existe(BH4, b, c) ? `Un terreno triangular con BC = 12 m, AC = ${m_(b)} y AB = ${m_(c)}; la altura desde A cruza una laguna.` : `Con AC = ${m_(b)} y AB = ${m_(c)}, los lados no cierran un terreno sobre la base de 12 m.` });
  function lecturaTer(v) {
    if (!existe(BH4, v.b, v.c)) return [v.b + v.c <= BH4 ? `AB + AC = ${v.b + v.c} m no pasa de 12 m: los lados no cierran el terreno.` : 'Un lado es muy largo: los otros dos no lo alcanzan.'];
    const h = 2 * heron(BH4, v.b, v.c).S / BH4, S = BH4 * h / 2;
    return [dH('altura'), ig(h), m_(h), '; área', ig(S), `12 · ${f(h)} ÷ 2`, ig(S), m2(S)];
  }

  const D_HER = ['Herón: ', junto(['S = ', raiz('s(s − a)(s − b)(s − c)')])];
  const D_SP = 'Semiperímetro: s = (a + b + c) ÷ 2, la mitad del perímetro.';
  const D_INR = 'Área con el inradio: S = r · s.';
  const D_H4 = [D_HER, D_SP];

  const EJ4 = [];
  const ej4 = (a, b, c, rot, alt, o = {}) => figO(figTer(a, b, c, Object.assign({ rot, alt }, o)));
  EJ4.push({ nivel: 1, titulo: 'Lados de 5, 5 y 6',
    figura: ej4(6, 5, 5, { a: '6 cm', b: '5 cm', c: '5 cm' }, 'Triángulo de lados 5 cm, 5 cm y 6 cm.'),
    enunciado: 'Un triángulo tiene lados de 5 cm, 5 cm y 6 cm. ¿Cuál es su área?',
    datos: D_H4,
    solucion: [{ texto: 'El semiperímetro es la mitad de 16:', ecuacion: junto('s = 16 ÷ 2 = 8') },
      { texto: 'Con Herón:', ecuacion: junto(['S = √(8 · 3 · 3 · 2) = √144 = ', dF('12 cm²')]) }],
    respuesta: [junto('S = '), dF('12 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Lados de 9, 10 y 17',
    enunciado: 'Un triángulo tiene lados de 9 cm, 10 cm y 17 cm. ¿Cuál es su área?',
    datos: D_H4,
    solucion: [{ texto: 'El semiperímetro es la mitad de 36, o sea 18, y las restas son 9, 8 y 1:', ecuacion: junto(['S = √(18 · 9 · 8 · 1) = √1 296', FL, 'S = ', dF('36 cm²')]) }],
    respuesta: [junto('S = '), dF('36 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Cuando un lado es altura',
    figura: ej4(8, 10, 6, { a: '8 cm', b: '10 cm', c: '6 cm' }, 'Triángulo rectángulo en B, con AB = 6 cm, BC = 8 cm y AC = 10 cm.'),
    enunciado: 'Un triángulo tiene lados AB = 6 cm, BC = 8 cm y AC = 10 cm, con el ángulo B recto. ¿Cuál es su área?',
    datos: [D_AREA, ...D_H4],
    solucion: [{ texto: 'Con B recto, AB cae a escuadra sobre BC: aquí un lado sí es la altura.', ecuacion: junto(['S = 8 · 6 ÷ 2 = ', dF('24 cm²')]) },
      { texto: 'Herón da lo mismo, con s = 12:', ecuacion: junto('S = √(12 · 4 · 6 · 2) = √576 = 24') }],
    respuesta: [junto('S = '), dF('24 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Altura desde el área',
    enunciado: 'Un triángulo tiene 36 cm² de área, y uno de sus lados mide 9 cm. ¿Cuánto mide la altura que cae sobre ese lado?',
    datos: [D_AREA],
    solucion: [{ texto: 'Base por altura entre 2 es el área:', ecuacion: junto(['9 · h ÷ 2 = 36', FL, 'h = 72 ÷ 9 = ', dF('8 cm')]) }],
    respuesta: [junto('h = '), dF('8 cm')] });
  EJ4.push({ nivel: 1, titulo: 'El triángulo equilátero',
    enunciado: 'Un triángulo equilátero tiene lados de 6 cm. ¿Cuál es su área?',
    datos: D_H4,
    solucion: [{ texto: 's = 9, y cada resta da 3:', ecuacion: junto(['S = √(9 · 3 · 3 · 3) = √243 = 9√3 ≈ ', dF('15,59 cm²')]) }],
    respuesta: [junto('S = 9√3 ≈ '), dF('15,59 cm²')] });

  EJ4.push({ nivel: 2, titulo: 'La altura relativa a un lado',
    figura: ej4(21, 20, 13, { a: '21 cm', b: '20 cm', c: '13 cm', h: '?' }, 'Triángulo de lados BC = 21 cm, AC = 20 cm y AB = 13 cm, con la altura desde A.', { altura: true, dib: [21, 15, 17] }),
    enunciado: 'Un triángulo tiene lados AB = 13 cm, AC = 20 cm y BC = 21 cm. ¿Cuánto mide la altura que baja de A a BC?',
    datos: [...D_H4, D_AREA],
    solucion: [{ texto: 's = 27, y las restas son 6, 7 y 14:', ecuacion: junto('S = √(27 · 6 · 7 · 14) = √15 876 = 126') },
      { texto: 'Con la base BC:', ecuacion: junto(['21 · h ÷ 2 = 126', FL, 'h = ', dF('12 cm')]) }],
    respuesta: [junto('h = '), dF('12 cm')] });
  EJ4.push({ nivel: 2, titulo: 'Otra altura relativa',
    enunciado: 'Un triángulo tiene lados de 17 cm, 25 cm y 28 cm. ¿Cuánto mide la altura que cae sobre el lado de 28 cm?',
    datos: [...D_H4, D_AREA],
    solucion: [{ texto: 's = 35, y las restas son 18, 10 y 7:', ecuacion: junto(['S = √(35 · 18 · 10 · 7) = √44 100', FL, 'S = 210']) },
      { texto: 'Con la base de 28 cm:', ecuacion: junto(['28 · h ÷ 2 = 210', FL, 'h = ', dF('15 cm')]) }],
    respuesta: [junto('h = '), dF('15 cm')] });
  EJ4.push({ nivel: 2, titulo: 'Un terreno de dos triángulos',
    figura: figO(fg({ pts: { A: [0, 0], B: [3, -4], C: [6, 0], D: [6, 8] }, letra: {},
      segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }], ['A', 'C', { grosor: 'fino', discontinua: true }]],
      lados: [lado('A', 'B', '5 m', { ref: 'C' }), lado('B', 'C', '5 m', { ref: 'A' }), lado('C', 'D', '8 m', { ref: 'A' }), lado('D', 'A', '10 m', { ref: 'C' }), lado('A', 'C', '6 m', { ref: 'B', en: 0.7 })],
      ver: { A: { lado: 180 }, B: { lado: 270 }, C: { lado: 0 }, D: { lado: 90 } }, fijas: ['A', 'B', 'C', 'D'],
      obj: { tipo: 'terreno', lamina: ['A', 'B', 'C', 'D'] }, vista: { x: [-2.4, 8.4], y: [-5.6, 9.4] }, alto: 230,
      alt: 'El terreno ABCD partido por la diagonal AC, de 6 m: el triángulo ABC, con AB = BC = 5 m, y el triángulo ACD, con CD = 8 m y AD = 10 m.' })),
    enunciado: 'La diagonal AC = 6 m parte un terreno ABCD en dos triángulos: ABC, de lados 5 m, 5 m y 6 m, y ACD, de 6 m, 8 m y 10 m. ¿Cuál es el área del terreno?',
    datos: D_H4,
    solucion: [{ texto: 'ABC, con s = 8:', ecuacion: junto('√(8 · 3 · 3 · 2) = 12') },
      { texto: 'ACD, con s = 12:', ecuacion: junto('√(12 · 6 · 4 · 2) = 24') },
      { texto: 'Se suman las dos partes:', ecuacion: junto(['12 + 24 = ', dF('36 m²')]) }],
    respuesta: [dF('36 m²')] });
  EJ4.push({ nivel: 2, titulo: 'Los lados al doble',
    enunciado: 'Un triángulo de lados 5 cm, 5 cm y 6 cm tiene 12 cm² de área. ¿Cuál es el área de otro con lados de 10 cm, 10 cm y 12 cm?',
    datos: D_H4,
    solucion: [{ texto: 'Para el nuevo triángulo, s = 16, y las restas son 6, 6 y 4:', ecuacion: junto('S = √(16 · 6 · 6 · 4) = √2 304 = 48') },
      { texto: 'Con los lados al doble, el área queda cuatro veces mayor:', ecuacion: junto(['48 = 4 · 12', FL, 'S = ', dF('48 cm²')]) }],
    respuesta: [junto('S = '), dF('48 cm²')] });
  EJ4.push({ nivel: 2, titulo: 'El radio de la inscrita',
    enunciado: 'Un triángulo tiene lados de 9 cm, 12 cm y 15 cm. ¿Cuánto mide el radio de su circunferencia inscrita?',
    datos: [...D_H4, D_INR],
    solucion: [{ texto: 's = 18, y las restas son 9, 6 y 3:', ecuacion: junto('S = √(18 · 9 · 6 · 3) = √2 916 = 54') },
      { texto: 'El área es el inradio por el semiperímetro:', ecuacion: junto(['S = r · s', FL, '54 = r · 18', FL, 'r = ', dF('3 cm')]) }],
    respuesta: [junto('r = '), dF('3 cm')] });

  EJ4.push({ nivel: 3, titulo: 'Un terreno con laguna',
    figura: ej4(20, 13, 11, { a: '20 m', b: '13 m', c: '11 m' }, 'Un terreno triangular de lados 11 m, 13 m y 20 m, con una laguna en medio.', { laguna: true }),
    enunciado: 'Un terreno triangular tiene lados de 11 m, 13 m y 20 m, y una laguna en medio impide medir sus alturas. ¿Cuál es su área?',
    alternativas: ['110 m²', '44 m²', '130 m²', '66 m²', '4 356 m²'],
    datos: [...D_H4, D_AREA],
    solucion: [{ texto: 's = 22, y las restas son 11, 9 y 2:', ecuacion: junto(['S = √(22 · 11 · 9 · 2) = √4 356', FL, 'S = ', dF('66 m²')]) },
      { texto: '110 m² y 130 m² usan un lado como altura; 44 m² es el perímetro; 4 356 m² olvida la raíz.' }],
    respuesta: [dF('66 m²')] });
  EJ4.push({ nivel: 3, titulo: 'La altura más corta',
    enunciado: 'Un triángulo tiene lados de 13 cm, 20 cm y 21 cm. ¿Cuánto mide su altura más corta?',
    alternativas: ['19,38 cm', '13 cm', '12,6 cm', '6 cm', '12 cm'],
    datos: [...D_H4, D_AREA],
    solucion: [{ texto: 'Con s = 27, Herón da el área:', ecuacion: junto('S = √(27 · 14 · 7 · 6) = 126') },
      { texto: 'La altura más corta cae sobre el lado más largo:', ecuacion: junto(['21 · h ÷ 2 = 126', FL, 'h = ', dF('12 cm')]) },
      { texto: '12,6 cm y 19,38 cm son las otras alturas; 13 cm es un lado, no una altura; 6 cm divide entre 21 sin el 2.' }],
    respuesta: [junto('h = '), dF('12 cm')] });
  EJ4.push({ nivel: 3, titulo: 'El radio de la circunscrita',
    enunciado: 'Un triángulo tiene lados de 5 cm, 5 cm y 6 cm. ¿Cuánto mide el radio de la circunferencia que pasa por sus tres vértices?',
    datos: [...D_H4, 'Circunradio: R = a · b · c ÷ (4S).'],
    solucion: [{ texto: 'Con s = 8, Herón da el área:', ecuacion: junto('S = √(8 · 3 · 3 · 2) = 12') },
      { texto: 'Con el circunradio:', ecuacion: junto(['R = 5 · 5 · 6 ÷ (4 · 12) = 150 ÷ 48', FL, 'R = ', dF('3,125 cm')]) }],
    respuesta: [junto('R = '), dF('3,125 cm')] });
  // Lector en frío (1 dic): el área con raíz sola era más fácil que el terreno de dos triángulos del nivel 2. Ahora,
  // con la raíz, se pide además una altura.
  EJ4.push({ nivel: 3, titulo: 'Una altura con raíz',
    enunciado: 'Un triángulo tiene lados de 4 cm, 5 cm y 7 cm. ¿Cuánto mide la altura que cae sobre el lado de 7 cm?',
    datos: [...D_H4, 'Área de un triángulo: base por altura entre 2.'],
    solucion: [{ texto: 's = 8, y las restas son 4, 3 y 1:', ecuacion: junto('S = √(8 · 4 · 3 · 1) = √96 = 4√6') },
      { texto: 'Con la base de 7 cm, el área también es 7 · h ÷ 2:', ecuacion: junto(['7 · h = 2 · 4√6', FL, 'h = ', frac('8√6', '7')]) },
      { texto: 'Con √6 ≈ 2,449:', ecuacion: junto(['h ≈ ', dF('2,8 cm')]) }],
    respuesta: [junto(['h = ', frac('8√6', '7'), ' ≈ ']), dF('2,8 cm')] });
  EJ4.push({ nivel: 3, titulo: 'Dos triángulos con Herón',
    enunciado: 'El cuadrilátero ABCD tiene AB = 13 m, BC = 14 m, CD = 12 m, DA = 9 m y la diagonal AC = 15 m. ¿Cuál es su área?',
    datos: D_H4,
    solucion: [{ texto: 'ABC, de lados 13, 14 y 15, con s = 21:', ecuacion: junto('√(21 · 8 · 7 · 6) = √7 056 = 84') },
      { texto: 'ACD, de lados 15, 12 y 9, con s = 18:', ecuacion: junto('√(18 · 3 · 6 · 9) = √2 916 = 54') },
      { texto: 'Se suman:', ecuacion: junto(['84 + 54 = ', dF('138 m²')]) }],
    respuesta: [dF('138 m²')] });

  const PRED4 = 'Otro terreno, también con una laguna en medio, tiene lados de 13 m, 14 m y 15 m. ¿Cuál es su área? El dibujo no está a escala.';
  const HER = [[5, 5, 6], [5, 5, 8], [9, 10, 17], [7, 15, 20], [10, 13, 13], [5, 12, 13], [8, 15, 17], [9, 12, 15], [6, 25, 29], [13, 20, 21],
    [10, 17, 21], [13, 13, 24], [12, 17, 25], [17, 25, 28], [15, 15, 24], [11, 13, 20], [25, 29, 36], [3, 25, 26], [7, 24, 25], [6, 8, 10], [16, 25, 39]];
  // Así se resuelve (tres tipos): el área de un terreno; una altura desde el área; el inradio.
  // Sin triángulos rectángulos (lector en frío, 1 dic: con 9, 12 y 15 la altura es un lado y sí se puede medir).
  const esRect = ([a, b, c]) => a * a + b * b === c * c;
  const HER_RES = HER.slice(0, 18).filter(x => !esRect(x));
  function resuelveHer(s) {
    const r = azar(s + 900), t = s % 3, [a, b, c] = r.de(HER_RES), { s: sp, S } = heron(a, b, c);
    const restas = `${sp - a}, ${sp - b} y ${sp - c}`, cuenta = `√(${sp} · ${sp - a} · ${sp - b} · ${sp - c}) = ${f(S)}`;
    if (t === 0) return {
      enunciado: `Un terreno triangular tiene lados de ${a} m, ${b} m y ${c} m, y su altura no se puede medir. ¿Cuál es su área?`,
      datos: D_H4,
      pasos: [
        { tipo: 'pide', texto: 'Piden el área del terreno, y solo se conocen sus tres lados.' },
        { tipo: 'datos', texto: `Lados de ${a} m, ${b} m y ${c} m: perímetro ${a + b + c} m.` },
        { tipo: 'regla', texto: 'Herón da el área con los tres lados y el semiperímetro, sin ninguna altura.', ecuacion: junto(['S = ', raiz('s(s − a)(s − b)(s − c)')]) },
        { tipo: 'cuentas', texto: `El semiperímetro es la mitad de ${a + b + c}, ${sp}, y las restas son ${restas}:`, ecuacion: junto(['S = ', cuenta.replace(/ = [^=]+$/, ' = '), dF(m2(S))]) },
        { tipo: 'sentido', texto: `El área es menor que la de un rectángulo de ${Math.max(a, b, c)} m por ${Math.min(a, b, c)} m, que encierra al terreno.` },
      ],
      respuesta: [junto('S = '), dF(m2(S))],
    };
    if (t === 1) {
      const L = Math.max(a, b, c), h = 2 * S / L;
      return {
        enunciado: `Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm. ¿Cuánto mide la altura que cae sobre el lado de ${L} cm?`,
        datos: [...D_H4, D_AREA],
        pasos: [
          { tipo: 'pide', texto: `Piden la altura relativa al lado de ${L} cm.` },
          { tipo: 'datos', texto: `Se conocen los tres lados: ${a} cm, ${b} cm y ${c} cm.` },
          { tipo: 'regla', texto: 'Primero el área con Herón; después, base por altura entre 2 es el área.', ecuacion: junto('S = base · h ÷ 2') },
          { tipo: 'cuentas', texto: `Con s = ${sp}, Herón da el área; después, con la base de ${L} cm:`, ecuacion: junto([`S = ${cuenta}`, FL, `${L} · h ÷ 2 = ${f(S)}`, FL, 'h = ', dF(cm(h))]) },
          { tipo: 'sentido', texto: `La altura, de ${f(h)} cm, es menor que los otros dos lados, que llegan inclinados al mismo lado.` },
        ],
        respuesta: [junto('h = '), dF(cm(h))],
      };
    }
    const rr = S / sp;
    return {
      enunciado: `Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm. ¿Cuánto mide el radio de su circunferencia inscrita?`,
      datos: [...D_H4, D_INR],
      pasos: [
        { tipo: 'pide', texto: 'Piden el inradio r, el radio de la circunferencia que toca los tres lados.' },
        { tipo: 'datos', texto: `Lados de ${a} cm, ${b} cm y ${c} cm; el semiperímetro es s = ${sp} cm.` },
        { tipo: 'regla', texto: 'El área sale con Herón, y también es r · s: se igualan.', ecuacion: junto('S = r · s') },
        { tipo: 'cuentas', texto: 'Herón da el área, y el área es el inradio por el semiperímetro:', ecuacion: junto([`S = ${cuenta}`, FL, 'S = r · s', FL, `${f(S)} = r · ${sp}`, FL, 'r = ', dF(cm(rr))]) },
        { tipo: 'sentido', texto: `El radio, de ${f(rr)} cm, es menor que la mitad de cualquier altura, como toda circunferencia que cabe adentro.` },
      ],
      respuesta: [junto('r = '), dF(cm(rr))],
    };
  }
  // «Ahora tú» de la idea 4. Tipos: el área; una altura; los lados por k; el inradio.
  function casoHer(r) {
    const [a, b, c] = r.de(HER), { S } = heron(a, b, c);
    return { pregunta: `Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm. ¿Cuál es su área?`,
      datos: D_H4,
      opciones: ops(S, [
        { id: 'lado', valor: a * b / 2, error: 'GE7', siFuera: `Base por altura entre 2 está bien, pero ${b} cm es un lado inclinado, no la altura de la base de ${a} cm.` },
        { id: 'lado2', valor: b * c / 2, error: 'GE7', siFuera: `Base por altura entre 2 está bien, pero ${c} cm es un lado, no la altura de la base de ${b} cm.` },
        { id: 'per', valor: a + b + c, error: 'GE4', siFuera: `${a + b + c} cm es el perímetro: mide el borde, no la región.` },
        { id: 'sinr', valor: S * S, error: 'GE-HER2', siFuera: `El producto s(s − a)(s − b)(s − c) = ${f(S * S)} está bien, pero es S²: falta la raíz.` },
      ], cm2),
      solucion: { texto: `s = ${(a + b + c) / 2}.`, ecuacion: junto([`S = √(${(a + b + c) / 2} · ${(b + c - a) / 2} · ${(a + c - b) / 2} · ${(a + b - c) / 2}) = `, dF(cm2(S))]) } };
  }
  function casoAltH(r) {
    const [a, b, c] = r.de(HER), { S } = heron(a, b, c), L = r.de([a, b, c]), h = 2 * S / L;
    return { pregunta: `Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm. ¿Cuánto mide la altura que cae sobre el lado de ${L} cm?`,
      datos: [...D_H4, D_AREA],
      opciones: ops(h, [
        { id: 'sin2', valor: S / L, error: 'GE-HER1', siFuera: `El área ${f(S)} cm² está bien, pero base por altura va entre 2: h = 2S ÷ ${L}.` },
        { id: 'area', valor: S, error: 'GE4', siFuera: `${f(S)} es el área en cm², no una altura: falta dividir por la base.` },
        { id: 'otra', valor: 2 * S / [a, b, c].find(x => x !== L), error: 'GE-HER1', siFuera: 'Usar 2S ÷ base está bien, pero dividiste por otro lado: la base es el lado donde cae la altura.' },
      ], x => `${exacto(x) ? '' : '≈ '}${cm(x)}`),
      solucion: { texto: `Con Herón, S = ${f(S)} cm².`, ecuacion: junto([`h = 2 · ${f(S)} ÷ ${L}`, ig(h), dF(cm(h))]) } };
  }
  function casoEsc(r) {
    const [a, b, c] = r.de(HER.filter(x => x[2] <= 21)), k = r.de([2, 3]), { S } = heron(a, b, c);
    return { pregunta: `Un triángulo de lados ${a} cm, ${b} cm y ${c} cm tiene ${f(S)} cm² de área. ¿Cuál es el área de otro con lados de ${f(k * a)} cm, ${f(k * b)} cm y ${f(k * c)} cm?`,
      datos: D_H4,
      opciones: ops(k * k * S, [
        { id: 'k', valor: k * S, error: 'GE1', siFuera: `Es cierto que los lados se multiplicaron por ${k}. Pero el área no crece igual: s y cada resta crecen ${k} veces, y bajo la raíz quedan ${k}⁴.` },
        { id: 'k3', valor: k * k * k * S, error: 'GE2', siFuera: `Ver que el área crece más que los lados está bien, pero ${k}³ es para volúmenes; un área va por ${k}².` },
        { id: 'suma', valor: S + k, error: 'GE-HER2', siFuera: 'Sumar no sirve: al alargar los lados, el área se multiplica.' },
      ], cm2),
      solucion: { texto: `Con Herón, s = ${k * (a + b + c) / 2}, y cada resta queda ${k} veces mayor.`, ecuacion: junto([`S = ${f(k * k)} · ${f(S)} = `, dF(cm2(k * k * S))]) } };
  }
  function casoInr(r) {
    const [a, b, c] = r.de(HER), { s: sp, S } = heron(a, b, c), rr = S / sp;
    return { pregunta: `Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm. ¿Cuánto mide el radio de su circunferencia inscrita?`,
      datos: [...D_H4, D_INR],
      opciones: ops(rr, [
        { id: 'per', valor: S / (a + b + c), error: 'GE-HER3', siFuera: `S = r · s usa el semiperímetro ${sp}, no el perímetro ${a + b + c}.` },
        { id: 'area', valor: S, error: 'GE4', siFuera: `${f(S)} es el área; falta dividirla entre s.` },
        { id: 'doble', valor: 2 * S / sp, error: 'GE-HER1', siFuera: 'Igualar el área con r · s está bien, pero no lleva 2: r = S ÷ s.' },
      ], x => `${exacto(x) ? '' : '≈ '}${cm(x)}`),
      solucion: { texto: `s = ${sp} y S = ${f(S)} cm².`, ecuacion: junto([`r = ${f(S)} ÷ ${sp}`, ig(rr), dF(cm(rr))]) } };
  }

  // Idea 4: el área de una chacra con solo una wincha. Fuente: FAO, Training Series «Measurement of areas» (x6707e,
  // cap. 10): se divide el terreno en triángulos, se miden sus tres lados y el área de cada uno sale de su semiperímetro;
  // Auditoría del 1 dic: el manual es FAO Training Series 16/1, Simple methods for aquaculture: Topography (1989), y su
  // cap. 10 da el método de los tres lados entre otros (franjas, cuadrícula); no dice que sea el recomendado, y es para
  // terrenos de piscigranjas: el texto ya no dice «recomiendan» ni «para medir chacras». Números propios (25, 39, 56 → 420 m²), no los de la Predice
  // (13, 14, 15 → 84) ni los del juego.
  const FAO = [25, 39, 56], FAOh = heron(...FAO);
  const MUNDO_HER = {
    hecho: 'Una chacra se mide con una wincha y sin escuadra',
    parrafos: [
      'En el campo es difícil trazar una altura: hace falta una escuadra grande, y a veces hay una acequia, un árbol o agua en medio. ' +
        'Por eso un manual de la FAO para medir terrenos enseña otra manera: partir el terreno en triángulos y medir solo sus lados con una wincha.',
      ['Con los tres lados de cada triángulo y su semiperímetro sale el área, sin ninguna altura:',
        { linea: [junto(['S = ', raiz('s(s − a)(s − b)(s − c)')])] },
        'Al final se suman las áreas de todos los triángulos, y así se obtiene el área de una chacra de cualquier forma.'],
    ],
    figura: figO(figTer(FAO[2], FAO[1], FAO[0], { laguna: true, rot: { a: '56 m', b: '39 m', c: '25 m' }, alt: 'Una chacra triangular de lados 25 m, 39 m y 56 m, con agua en medio.' })),
    pregunta: {
      texto: `Una chacra triangular tiene lados de ${FAO[0]} m, ${FAO[1]} m y ${FAO[2]} m. ¿Cuál es su área?`,
      opciones: [
        { id: 'c', texto: m2(FAOh.S), correcta: true },
        { id: 'lado', texto: m2(FAO[0] * FAO[1] / 2), error: 'GE7', siFuera: 'Base por altura entre 2 está bien, pero 25 m es un lado inclinado: solo sería la altura con un ángulo recto.' },
        { id: 'per', texto: m2(FAO[0] + FAO[1] + FAO[2]), error: 'GE4', siFuera: `${FAO[0] + FAO[1] + FAO[2]} m es lo que mide el borde de la chacra, no el terreno que encierra.` },
        { id: 'sinr', texto: m2(FAOh.S ** 2), error: 'GE-HER2', siFuera: `s(s − a)(s − b)(s − c) = ${f(FAOh.S ** 2)} está bien calculado, pero es el área al cuadrado: falta la raíz.` },
      ],
      porque: `s = ${FAOh.s}, y las restas son ${FAOh.s - FAO[0]}, ${FAOh.s - FAO[1]} y ${FAOh.s - FAO[2]}. Su producto con s es ${f(FAOh.S ** 2)}, y la raíz da ${f(FAOh.S)} m².`,
    },
    fuente: 'FAO, Training Series 16/1, Simple methods for aquaculture: Topography (1989), cap. 10, «Measurement of areas».',
  };

  const ideaHer = {
    id: 'heron',
    titulo: 'Área con los tres lados',
    pregunta: '¿Cómo se calcula el área de un terreno si no se puede medir su altura?',
    temas: ['Teorema de Herón'],
    pieza: GO,
    aprendizaje: 'Con los lados y el semiperímetro s, el área es √(s(s − a)(s − b)(s − c)); un lado es altura solo con ángulo recto.',
    actividad: 'Cambiar dos lados de un terreno y comparar su altura con sus lados.',
    lee: {
      tarjetas: [
        { titulo: 'Un terreno con laguna', texto: 'Este terreno triangular tiene una laguna en medio. Sus tres lados se pueden medir con una wincha, caminando por el borde, pero la altura desde A cruza el agua.',
          pieza: GO, dibujo: figO(terrenoJ(10, 8)) },
        { titulo: 'Base por altura', texto: 'El área de un triángulo es base por altura entre 2. La altura sale de un vértice y cae a escuadra sobre la recta de la base: no es un lado inclinado, aunque llegue al mismo lugar.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los lados AB y AC. La lectura da la altura desde A y el área. Compara la altura con los lados que salen de A.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GO,
      consigna: 'Un terreno triangular tiene una base BC de 12 m. Sus otros dos lados se pueden cambiar.',
      mision: { texto: 'Consigue un terreno de 30 m² de área.', logrado: v => existe(BH4, v.b, v.c) && casi(heron(BH4, v.b, v.c).S, 30, 1e-6),
        bien: 'Listo: ahora un lado cae a escuadra sobre BC, y ese lado es la altura.' },
      voz: 'Mira si la altura coincide con algún lado.',
      leyenda: [
        { s: 'BC', t: 'la base, de 12 m' },
        { s: 'AB, AC', t: 'los otros lados, medidos con wincha' },
        { s: dH('AH'), t: 'la altura desde A' },
      ],
      controles: [
        { id: 'c', etiqueta: 'AB', min: 5, max: 15, paso: 1, inicio: 8, unidad: 'm', decimales: 0 },
        { id: 'b', etiqueta: 'AC', min: 5, max: 15, paso: 1, inicio: 10, unidad: 'm', decimales: 0 },
      ],
      dibujo: v => ({ datos: terrenoJ(v.b, v.c), estado: {} }),
      arrastres: [{ id: 'esquina', etiqueta: 'esquina A', color: 'c-o',
        donde: v => { const T = triBC(BH4, v.b, v.c); return enPantalla(terrenoJ(v.b, v.c), T ? T.A : [Math.min(v.c, BH4), 0]); },
        mover: (p, v) => { const z = alPlano(terrenoJ(v.b, v.c), p); return { c: Math.min(15, Math.max(5, Math.hypot(z[0], z[1]))), b: Math.min(15, Math.max(5, Math.hypot(z[0] - BH4, z[1]))) }; } }],
      lectura: lecturaTer,
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['Los lados miden 13 m, 14 m y 15 m.'],
      voz: '¿Algún lado sirve de altura? Piensa en lo que viste.',
      opciones: [
        { id: 'c', texto: '84 m²', correcta: true },
        { id: 'l1', texto: '91 m²', error: 'GE7', siFuera: 'Base por altura entre 2 está bien, pero 13 m es un lado inclinado: solo sería la altura con el ángulo recto, y aquí no lo hay.' },
        { id: 'l2', texto: '105 m²', error: 'GE7', siFuera: 'Base por altura entre 2 está bien, pero 15 m es un lado inclinado, no la altura sobre la base de 14 m.' },
        { id: 'per', texto: '42 m²', error: 'GE4', siFuera: '13 + 14 + 15 = 42 es el borde del terreno, en metros; el área mide lo que hay adentro.' },
      ],
      dibujo: figO(figTer(14, 15, 13, { laguna: true, dib: [14, 10, 8], rot: { a: '14 m', b: '15 m', c: '13 m' }, alt: 'Otro terreno con una laguna en medio; sus lados miden 13 m, 14 m y 15 m.' })),
      revelar: figO(figTer(14, 15, 13, { laguna: true, altura: true, rot: { a: '14 m', b: '15 m', c: '13 m', h: '12 m' }, alt: 'El mismo terreno, a escala: la altura desde A sobre el lado de 14 m mide 12 m.' })),
      coincide: 'Coincide: la altura sobre el lado de 14 m mide 12 m, y 14 · 12 ÷ 2 = 84.',
      noCoincide: 'Revisemos: ningún lado es la altura. Con Pitágoras dos veces, la altura sobre el lado de 14 m mide 12 m, y 14 · 12 ÷ 2 = 84.',
    },
    mira: {
      haz: ['Usa Pitágoras en los dos', 'Mide la altura', 'Saca el semiperímetro', 'Resta y saca la raíz'],
      pieza: GO,
      datos: figTer(14, 15, 13, { altura: true, rot: { a: '14 m', b: '15 m', c: '13 m', h: 'h' }, alt: 'El triángulo de lados 13 m, 14 m y 15 m con su altura h desde A, que cae en H sobre BC.' }),
      voz: 'Primero el camino largo; después, el atajo de Herón.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La altura AH cae sobre la base BC, de 14 m, y la parte en dos tramos, BH y HC:', ecuacion: junto(['BH = x', Y, 'HC = 14 − x']) },
        { estado: { corte: 0 }, texto: 'Pitágoras en los dos triángulos rectángulos, que comparten la altura:', ecuacion: junto(['169 − x² = 225 − (14 − x)²', FL, 'x = 5']) },
        { estado: { corte: 0 }, texto: 'La altura y el área:', ecuacion: junto(['h² = 169 − 25 = 144', FL, 'h = 12', Y, 'S = 14 · 12 ÷ 2 = 84']) },
        { estado: { corte: 0 }, texto: 'Herón hace todo eso de una vez, solo con los lados. Primero, el semiperímetro:', ecuacion: junto('s = (13 + 14 + 15) ÷ 2 = 21') },
        { estado: { corte: 0 }, texto: 'Después, las tres restas y la raíz:', ecuacion: junto(['S = ', raiz('21 · 8 · 7 · 6'), ' = ', raiz('7 056'), ' = 84']) },
      ],
    },
    regla: {
      texto: 'Con los lados a, b y c, y el semiperímetro s, el área es la raíz del producto de s por sus tres restas con los lados, sin medir ninguna altura. Con el área se halla cualquier altura, porque base por altura entre 2 es el área. Un lado sirve de altura solo si forma ángulo recto con la base.',
      ecuacion: [junto(['S = ', raiz('s(s − a)(s − b)(s − c)')]), RL, junto('s = (a + b + c) ÷ 2')],
      condicion: 'a, b y c forman un triángulo: cada lado es menor que la suma de los otros dos.',
      voz: 'Sin altura a la mano, Herón te la ahorra.',
      dibujo: figO(figTer(14, 15, 13, { rot: { a: 'a', b: 'b', c: 'c' }, alt: 'Un triángulo con sus lados a, b y c.' })),
    },
    mundo: MUNDO_HER,
    resuelve: { pieza: GO, generar: resuelveHer },
    ahoraTu: {
      pieza: GO,
      voz: 'Calcula s primero; después, las tres restas.',
      generar(s) { return conCuatro([casoHer, casoAltH, casoEsc, casoInr][s % 4], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Idea 5: cuerdas, secantes y tangente (potencia de un punto) =======================
  // Objeto de la primera pantalla: el jardín redondo de una plaza con dos senderos rectos que se cruzan en P (escena
  // «metrica», tipo «jardin»; dibujo de prueba). Jardín de 10 m de radio, P a 5 m del centro.
  // Cambia: la dirección del sendero AB. · Permanece: P y el sendero CD. · Progresa: PA · PB. · Se reserva: P fuera, con
  // la tangente (la predicción). · Debe verse: el producto de los dos tramos es siempre 75 m², el de CD.
  const R5 = 10, P5 = [-5, 0], T_CD = 75;
  // Los dos cortes de la recta que pasa por P con dirección t (grados): [A, B] con PA ≤ PB a lo largo de la recta.
  const cortes = (P, t, r = R5) => { const u = [Math.cos(U.rad(t)), Math.sin(U.rad(t))], pu = P[0] * u[0] + P[1] * u[1], dd = Math.sqrt(Math.max(0, pu * pu - (P[0] ** 2 + P[1] ** 2 - r * r)));
    return [-pu - dd, -pu + dd].map(l => [P[0] + l * u[0], P[1] + l * u[1]]); };
  function figJardin(t, o = {}) {
    const [A, B] = cortes(P5, t), [C, D] = cortes(P5, T_CD);
    return fg({ pts: { O: [0, 0], P: P5, A, B, C, D }, letra: { O: 'O' },
      segs: [['P', 'A', { color: 'o', grosor: 'variable' }], ['P', 'B', { color: 'i', grosor: 'variable' }], ['C', 'D', { grosor: 'fino' }]],
      circs: [{ centro: 'O', r: R5 }],
      ver: { O: { lado: 315 }, P: { lado: 250 }, A: { lado: U.grados(Math.atan2(A[1], A[0])) }, B: { lado: U.grados(Math.atan2(B[1], B[0])) }, C: { lado: U.grados(Math.atan2(C[1], C[0])) }, D: { lado: U.grados(Math.atan2(D[1], D[0])) } },
      fijas: ['O', 'P', 'A', 'B', 'C', 'D'],
      obj: { tipo: 'jardin', redondo: { centro: [0, 0], r: R5 }, senderos: [['A', 'B'], ['C', 'D']] },
      vista: { x: [-12.6, 12.6], y: [-11.8, 11.8] }, alto: 230, manija: o.manija,
      alt: `El jardín redondo de una plaza, de 10 m de radio, con dos senderos rectos que se cruzan en P, a 5 m del centro O.` });
  }
  const jardinJ = t => figJardin(t, { manija: 'B' });
  function lecturaJar(v) {
    const [A, B] = cortes(P5, v.t), pa = U.dist(P5, A), pb = U.dist(P5, B);
    return [dO('PA'), ' · ', dI('PB'), ' = ', `${f(pa)} · ${f(pb)} = ${f(pa * pb, 0)} m²`, ', igual que PC · PD'];
  }
  // P fuera: la secante PAB y la tangente PT. Sin o.escala se dibuja con otras medidas (radio 3, OP = 5) y PA, PB que
  // no guardan la escala de los rótulos; con o.escala, a escala (radio 6, OP = 10, la secante por el centro).
  function figFuera(o = {}) {
    let r, P, A, B;
    if (o.escala) { r = 6; P = [-10, 0]; A = [-6, 0]; B = [6, 0]; }
    // Sin escala, la secante baja y la tangente sube: así no quedan casi paralelas (lector en frío, 1 dic).
    else { r = 3; P = [-5, 0]; const t = U.rad(-22), u = [Math.cos(t), Math.sin(t)], k = -(P[0] * u[0]), dd = Math.sqrt(k * k - (P[0] * P[0] - r * r));
      A = [P[0] + (k - dd) * u[0], P[1] + (k - dd) * u[1]]; B = [P[0] + (k + dd) * u[0], P[1] + (k + dd) * u[1]]; }
    const OP = Math.hypot(...P), g = U.grados(Math.acos(r / OP)), T = U.polar([0, 0], r, 180 - g);
    const rot = o.rot || {}, col = (k, c) => (rot[k] === '?' ? undefined : c);
    const segs = [['P', 'A', { color: col('PA', 'o'), grosor: 'variable' }], ['A', 'B', { color: col('AB', 'i'), grosor: 'variable' }], ['P', 'T', { grosor: 'variable' }]];
    if (o.tri !== undefined) segs.push(['T', 'A', { grosor: 'fino', desde: o.tri }], ['T', 'B', { grosor: 'fino', desde: o.tri }]);
    const lados = [];
    if (rot.PA !== undefined) lados.push(lado('P', 'A', rot.PA, { ref: 'T', color: col('PA', 'o') }));
    if (rot.AB !== undefined) lados.push(lado('A', 'B', rot.AB, { ref: 'T', color: col('AB', 'i') }));
    if (rot.PT !== undefined) lados.push(lado('P', 'T', rot.PT, { ref: 'A' }));
    const regiones = o.tri !== undefined ? [{ puntos: ['P', 'T', 'A'], color: 'o', opacidad: 0.16, desde: o.tri + 1 }, { puntos: ['P', 'B', 'T'], color: 'i', opacidad: 0.1, desde: o.tri + 1 }] : undefined;
    const angs = o.tri !== undefined ? [{ en: 'T', de: 'P', a: 'A', rayita: 1, radio: 18, desde: o.tri }, { en: 'B', de: 'P', a: 'T', rayita: 1, radio: 18, desde: o.tri }] : [];
    return fg({ pts: { O: [0, 0], P, A, B, T }, letra: { O: null }, segs, lados, regiones, angs,
      circs: [{ centro: 'O', r }], ver: { P: { lado: 180 }, A: { lado: 250 }, B: { lado: 330 }, T: { lado: 100 } }, fijas: ['P', 'A', 'B', 'T'],
      obj: { tipo: 'jardin', redondo: { centro: [0, 0], r }, senderos: [['P', 'B'], ['P', 'T']] },
      vista: { x: [P[0] - r * 0.4, r * 1.3], y: [-r * 1.25, r * 1.3] }, alto: 220,
      alt: o.alt || 'La entrada P, fuera del jardín redondo: un sendero lo cruza en A y en B, y otro apenas lo toca en T.' });
  }

  const D_POT = ['Cuerdas que se cortan en P: ', junto('PA · PB = PC · PD')];
  const D_SEC = ['Dos secantes desde P: ', junto('PA · PB = PC · PD'), ' (exterior por entera)'];
  const D_TAN = ['Tangente PT y secante PAB: ', junto(['PT² = PA · PB'])];
  const D_TR = 'Los tramos se miden desde P hasta cada punto de corte.';
  const D_RT = 'La tangente es perpendicular al radio en el punto de tangencia.';

  const EJ5 = [];
  // Figuras de examen: dos cuerdas que se cortan en P (dentro), con otras medidas que las del enunciado.
  const cuerdasFig = (rot, alt) => { const P = [1.2, -0.6], [A, B] = cortes(P, 25, 3), [C, D] = cortes(P, 115, 3);
    return figO(fg({ pts: { O: [0, 0], P, A, B, C, D }, letra: { O: null },
      segs: [['P', 'A', { color: rot.PA === '?' ? undefined : 'o', grosor: 'variable' }], ['P', 'B', { color: rot.PB === '?' ? undefined : 'i', grosor: 'variable' }], ['P', 'C', { grosor: 'variable' }], ['P', 'D', { grosor: 'variable' }]],
      circs: [{ centro: 'O', r: 3 }], lados: Object.entries(rot).map(([k, t]) => lado('P', k[1], t, { ref: { A: 'D', B: 'C', C: 'A', D: 'B' }[k[1]], color: t === '?' ? undefined : k === 'PA' ? 'o' : k === 'PB' ? 'i' : undefined, en: 0.68 })),
      ver: { P: { lado: 300 }, A: { lado: 200 }, B: { lado: 25 }, C: { lado: 290 }, D: { lado: 115 } }, fijas: ['P', 'A', 'B', 'C', 'D'],
      vista: { x: [-4.2, 4.2], y: [-4, 4] }, alto: 210, alt })); };
  // Dos secantes desde P, afuera (lector en frío, 1 dic: las tarjetas de dos secantes no tenían dibujo). Sin escala.
  const corteFuera = (P, t, r) => { const u = [Math.cos(U.rad(t)), Math.sin(U.rad(t))], k = -(P[0] * u[0] + P[1] * u[1]), dd = Math.sqrt(k * k - (P[0] ** 2 + P[1] ** 2 - r * r));
    return [[P[0] + (k - dd) * u[0], P[1] + (k - dd) * u[1]], [P[0] + (k + dd) * u[0], P[1] + (k + dd) * u[1]]]; };
  const secantesFig = (rot, alt) => { const P = [-6.5, 0], [A, B] = corteFuera(P, 16, 3), [C, D] = corteFuera(P, -20, 3);
    const lados = [];
    if (rot.PA) lados.push(lado('P', 'A', rot.PA, { ref: 'C', color: rot.PA === '?' ? undefined : 'o' }));
    if (rot.AB) lados.push(lado('A', 'B', rot.AB, { ref: 'C', color: rot.AB === '?' ? undefined : 'i' }));
    if (rot.PC) lados.push(lado('P', 'C', rot.PC, { ref: 'A' }));
    if (rot.CD) lados.push(lado('C', 'D', rot.CD, { ref: 'A' }));
    return figO(fg({ pts: { O: [0, 0], P, A, B, C, D }, letra: { O: null },
      segs: [['P', 'A', { color: rot.PA === '?' ? undefined : 'o', grosor: 'variable' }], ['A', 'B', { color: rot.AB === '?' ? undefined : 'i', grosor: 'variable' }], ['P', 'C', { grosor: 'variable' }], ['C', 'D', { grosor: 'variable' }]],
      circs: [{ centro: 'O', r: 3 }], lados,
      ver: { P: { lado: 180 }, A: { lado: 110 }, B: { lado: 40 }, C: { lado: 250 }, D: { lado: 320 } }, fijas: ['P', 'A', 'B', 'C', 'D'],
      vista: { x: [-7.6, 3.8], y: [-4.2, 4.2] }, alto: 200, alt })); };
  // Dos circunferencias que se cortan en A y B, su tangente común ST y la recta AB, que la corta en P. Las tangentes
  // desde P son iguales: P queda en el medio de ST en cualquier dibujo verdadero; por eso la figura no lleva medidas.
  const tanComFig = (() => {
    const O1 = [-2.2, 0], r1 = 2.4, O2 = [2.4, -0.6], r2 = 3.3;
    // Tangente exterior de arriba: recta n·X = c con |n| = 1 y n·O1 − c = −r1, n·O2 − c = −r2 (los centros abajo).
    const dx = O2[0] - O1[0], dy = O2[1] - O1[1], L = Math.hypot(dx, dy), e = [dx / L, dy / L], cs = (r1 - r2) / L, sn = Math.sqrt(1 - cs * cs);
    const n = [e[0] * cs - e[1] * sn, e[1] * cs + e[0] * sn], nn = n[1] < 0 ? [-n[0], -n[1]] : n;
    const c1 = nn[0] * O1[0] + nn[1] * O1[1] + r1, S = [O1[0] + nn[0] * r1, O1[1] + nn[1] * r1], T = [O2[0] + nn[0] * r2, O2[1] + nn[1] * r2];
    // Cortes de las dos circunferencias (eje radical) y P en la recta AB y en ST.
    const a = (L * L + r1 * r1 - r2 * r2) / (2 * L), hh = Math.sqrt(r1 * r1 - a * a), M = [O1[0] + e[0] * a, O1[1] + e[1] * a];
    const A = [M[0] - e[1] * hh, M[1] + e[0] * hh], B = [M[0] + e[1] * hh, M[1] - e[0] * hh];
    const w = [A[0] - B[0], A[1] - B[1]], lam = (c1 - (nn[0] * B[0] + nn[1] * B[1])) / (nn[0] * w[0] + nn[1] * w[1]), P = [B[0] + lam * w[0], B[1] + lam * w[1]];
    return figO(fg({ pts: { O1, O2, S, T, A, B, P }, letra: { O1: null, O2: null },
      segs: [['S', 'T', { grosor: 'variable' }], ['P', 'B', { grosor: 'fino', discontinua: true }]],
      circs: [{ centro: 'O1', r: r1, grosor: 'fino' }, { centro: 'O2', r: r2, grosor: 'fino' }],
      cotas: [{ de: 'S', a: 'T', texto: '?', ref: 'O1', dist: 30 }],
      ver: { S: { lado: 200 }, T: { lado: 0 }, P: { lado: 60 }, A: { lado: 200 }, B: { lado: 270 } }, fijas: ['S', 'T', 'P', 'A', 'B'],
      vista: { x: [-5.8, 6.4], y: [-3.4, 5.6] }, alto: 220,
      alt: 'Dos circunferencias que se cortan en A y en B; una recta las toca por arriba, en S y en T, y la recta AB, prolongada, la corta en P, entre S y T.' }));
  })();
  EJ5.push({ nivel: 1, titulo: 'Dos cuerdas que se cruzan',
    figura: cuerdasFig({ PA: '3 cm', PB: '8 cm', PC: '4 cm', PD: '?' }, 'Dos cuerdas AB y CD que se cortan en P: PA = 3 cm, PB = 8 cm y PC = 4 cm.'),
    enunciado: 'Las cuerdas AB y CD de una circunferencia se cortan en P. PA = 3 cm, PB = 8 cm y PC = 4 cm. ¿Cuánto mide PD?',
    datos: [D_POT, D_TR],
    solucion: [{ texto: 'Los productos de los tramos son iguales:', ecuacion: junto(['3 · 8 = 4 · PD', FL, 'PD = 24 ÷ 4 = ', dF('6 cm')]) }],
    respuesta: [junto('PD = '), dF('6 cm')] });
  EJ5.push({ nivel: 1, titulo: 'La tangente desde afuera',
    enunciado: 'Desde P, fuera de una circunferencia, una secante la corta en A y B con PA = 2 cm y PB = 18 cm, y PT es tangente. ¿Cuánto mide PT?',
    datos: [D_TAN, D_TR],
    solucion: [{ texto: 'La tangente al cuadrado es el producto:', ecuacion: junto(['PT² = 2 · 18 = 36', FL, 'PT = ', dF('6 cm')]) }],
    respuesta: [junto('PT = '), dF('6 cm')] });
  EJ5.push({ nivel: 1, titulo: 'Dos secantes desde un punto',
    figura: secantesFig({ PA: '5 cm', PC: '6 cm' }, 'Desde P, afuera, dos secantes: una corta la circunferencia en A y en B; la otra, en C y en D.'),
    enunciado: 'Desde P salen dos secantes. Una corta en A y B con PA = 5 cm y PB = 12 cm; la otra corta en C y D con PC = 6 cm. ¿Cuánto mide PD? El dibujo no está a escala.',
    datos: [D_SEC, D_TR],
    solucion: [{ texto: 'Exterior por entera en las dos:', ecuacion: junto(['5 · 12 = 6 · PD', FL, 'PD = ', dF('10 cm')]) }],
    respuesta: [junto('PD = '), dF('10 cm')] });
  EJ5.push({ nivel: 1, titulo: 'El tramo que falta',
    enunciado: 'Dos cuerdas se cortan en P. Una queda en PA = 6 cm y PB = 4 cm; la otra tiene PC = 8 cm. ¿Cuánto mide PD?',
    datos: [D_POT, D_TR],
    solucion: [{ texto: 'Se igualan los productos:', ecuacion: junto(['6 · 4 = 8 · PD', FL, 'PD = ', dF('3 cm')]) }],
    respuesta: [junto('PD = '), dF('3 cm')] });
  EJ5.push({ nivel: 1, titulo: 'La secante desde la tangente',
    enunciado: 'Desde P se traza la tangente PT = 12 cm y una secante que corta en A y B, con PA = 8 cm. ¿Cuánto mide PB?',
    datos: [D_TAN, D_TR],
    solucion: [{ texto: 'PT² es el producto de los tramos:', ecuacion: junto(['144 = 8 · PB', FL, 'PB = ', dF('18 cm')]) }],
    respuesta: [junto('PB = '), dF('18 cm')] });

  EJ5.push({ nivel: 2, titulo: 'La secante entera, no la cuerda',
    figura: figO(figFuera({ rot: { PA: '4 cm', AB: '5 cm', PT: '?' }, alt: 'Desde P, una secante con PA = 4 cm y la cuerda AB = 5 cm, y la tangente PT.' })),
    enunciado: 'Desde P, fuera de una circunferencia, una secante la corta en A y B, con PA = 4 cm y AB = 5 cm. PT es tangente. ¿Cuánto mide PT?',
    datos: [D_TAN, D_TR],
    solucion: [{ texto: 'Primero la secante entera, desde P:', ecuacion: junto('PB = 4 + 5 = 9') },
      { texto: 'La tangente:', ecuacion: junto(['PT² = 4 · 9 = 36', FL, 'PT = ', dF('6 cm')]) }],
    respuesta: [junto('PT = '), dF('6 cm')] });
  EJ5.push({ nivel: 2, titulo: 'La cuerda entera',
    enunciado: 'Dos cuerdas AB y CD se cortan en P. PA = 2 cm, PB = 12 cm y PC = 3 cm. ¿Cuánto mide la cuerda CD?',
    datos: [D_POT, D_TR],
    solucion: [{ texto: 'Primero PD:', ecuacion: junto(['2 · 12 = 3 · PD', FL, 'PD = 8']) },
      { texto: 'La cuerda entera:', ecuacion: junto(['CD = 3 + 8 = ', dF('11 cm')]) }],
    respuesta: [junto('CD = '), dF('11 cm')] });
  EJ5.push({ nivel: 2, titulo: 'Dos secantes y una cuerda',
    figura: secantesFig({ PA: '4 cm', AB: '6 cm', PC: '5 cm', CD: '?' }, 'Desde P, afuera, dos secantes: PA = 4 cm y la cuerda AB = 6 cm en una; PC = 5 cm en la otra, y la cuerda CD.'),
    enunciado: 'Desde P salen dos secantes: una con PA = 4 cm y AB = 6 cm; la otra con PC = 5 cm. ¿Cuánto mide la cuerda CD? El dibujo no está a escala.',
    datos: [D_SEC, D_TR],
    solucion: [{ texto: 'Las secantes enteras: PB = 10 y PD desconocida:', ecuacion: junto(['4 · 10 = 5 · PD', FL, 'PD = 8']) },
      { texto: 'La cuerda es lo que queda:', ecuacion: junto(['CD = 8 − 5 = ', dF('3 cm')]) }],
    respuesta: [junto('CD = '), dF('3 cm')] });
  EJ5.push({ nivel: 2, titulo: 'La tangente con el radio',
    enunciado: 'Un punto P está a 13 cm del centro de una circunferencia de 5 cm de radio. ¿Cuánto mide la tangente PT?',
    datos: [D_RT, D_PIT],
    solucion: [{ texto: 'El radio OT y la tangente forman un ángulo recto, y OP es la hipotenusa:', ecuacion: junto(['PT² = 169 − 25 = 144', FL, 'PT = ', dF('12 cm')]) }],
    respuesta: [junto('PT = '), dF('12 cm')] });
  EJ5.push({ nivel: 2, titulo: 'Secante por el centro',
    enunciado: 'Desde P, a 10 cm del centro de una circunferencia de 6 cm de radio, se traza la secante que pasa por el centro. ¿Cuánto mide la tangente PT?',
    datos: [D_TAN, D_TR],
    solucion: [{ texto: 'La secante corta en A, del lado de P, y en B, del otro lado del centro:', ecuacion: junto(['PA = 10 − 6 = 4', Y, 'PB = 10 + 6 = 16']) },
      { texto: 'La tangente:', ecuacion: junto(['PT² = 4 · 16 = 64', FL, 'PT = ', dF('8 cm')]) }],
    respuesta: [junto('PT = '), dF('8 cm')] });

  EJ5.push({ nivel: 3, titulo: 'Una cuerda con incógnita',
    figura: cuerdasFig({ PA: 'x', PB: 'x + 5', PC: '4 cm', PD: '6 cm' }, 'Dos cuerdas que se cortan en P: PA = x, PB = x + 5, PC = 4 cm y PD = 6 cm.'),
    enunciado: 'Las cuerdas AB y CD se cortan en P. PA = x cm, PB = (x + 5) cm, PC = 4 cm y PD = 6 cm. ¿Cuánto mide la cuerda AB?',
    alternativas: ['3 cm', '8 cm', '11 cm', '10 cm', '13 cm'],
    datos: [D_POT, D_TR],
    solucion: [{ texto: 'Se igualan los productos:', ecuacion: junto(['x(x + 5) = 24', FL, 'x² + 5x − 24 = 0', FL, '(x + 8)(x − 3) = 0']) },
      { texto: 'x es una medida, así que vale 3, y PB mide 3 + 5, o sea 8:', ecuacion: junto(['AB = 3 + 8 = ', dF('11 cm')]) },
      { texto: '3 cm es x, y 8 cm es PB; 10 cm es la cuerda CD; 13 cm suma x + 5 + 5.' }],
    respuesta: [junto('AB = '), dF('11 cm')] });
  EJ5.push({ nivel: 3, titulo: 'Tangente y secante con x',
    enunciado: 'Desde P se trazan la tangente PT = 6 cm y una secante que corta en A y B, con PA = x cm y AB = 5 cm. ¿Cuánto mide PA?',
    alternativas: ['4 cm', '9 cm', '1 cm', '6 cm', '5 cm'],
    datos: [D_TAN, D_TR],
    solucion: [{ texto: 'La secante entera mide x + 5:', ecuacion: junto(['36 = x(x + 5)', FL, '(x + 9)(x − 4) = 0']) },
      { texto: 'La medida positiva es', ecuacion: junto(['PA = ', dF('4 cm')]) },
      { texto: '9 cm es la secante entera PB; 1 cm sale de restar 6 − 5; 6 cm iguala PA con la tangente; 5 cm es la cuerda.' }],
    respuesta: [junto('PA = '), dF('4 cm')] });
  EJ5.push({ nivel: 3, titulo: 'Un punto dentro del círculo',
    enunciado: 'P está dentro de una circunferencia de 7 cm de radio, a 5 cm del centro. ¿Cuánto vale PA · PB para cualquier cuerda AB que pase por P?',
    datos: [D_POT, D_TR, 'El diámetro que pasa por P también es una cuerda por P.'],
    solucion: [{ texto: 'El diámetro por P queda partido en dos tramos:', ecuacion: junto(['7 − 5 = 2', Y, '7 + 5 = 12']) },
      { texto: 'Toda cuerda por P da el mismo producto:', ecuacion: junto(['PA · PB = 2 · 12 = ', dF('24 cm²')]) }],
    respuesta: [junto('PA · PB = '), dF('24 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'La tangente común',
    figura: tanComFig,
    enunciado: 'Dos circunferencias se cortan en A y B. La recta AB corta en P a una tangente común, que las toca en S y en T. Si PS = 6 cm, ¿cuánto mide ST? El dibujo no está a escala.',
    datos: [D_TAN, D_TR],
    solucion: [{ texto: 'La recta PAB corta a las dos circunferencias en los mismos puntos A y B. Desde P, en cada una, la tangente al cuadrado es PA · PB:', ecuacion: junto('PS² = PA · PB = PT²') },
      { texto: 'Así PS = PT = 6, y P es el punto medio de ST:', ecuacion: junto(['ST = 2 · 6 = ', dF('12 cm')]) }],
    respuesta: [junto('ST = '), dF('12 cm')] });
  EJ5.push({ nivel: 3, titulo: 'La flecha de un arco',
    enunciado: 'Un arco de puerta es parte de una circunferencia. La cuerda de su base mide 16 dm y la flecha, del medio de la cuerda al arco, mide 4 dm. ¿Cuánto mide el radio?',
    datos: [D_POT, 'La flecha sigue al diámetro que pasa por el medio de la cuerda.'],
    solucion: [{ texto: 'La cuerda y el diámetro se cortan en el medio de la cuerda: 8 · 8 es la flecha por el resto del diámetro.', ecuacion: junto(['64 = 4 · (2R − 4)', FL, '2R − 4 = 16']) },
      { texto: 'Se despeja:', ecuacion: junto(['2R = 20', FL, 'R = ', dF('10 dm')]) }],
    respuesta: [junto('R = '), dF('10 dm')] });

  const PRED5 = 'Ahora P es una entrada fuera del jardín. Un sendero lo cruza en A y B, con PA = 4 m y AB = 12 m; otro solo lo toca en T. ¿Cuánto mide PT? No está a escala.';
  // Así se resuelve (tres tipos): dos senderos que se cruzan en el jardín; la tangente desde una secante; dos secantes.
  function resuelvePot(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      let pa, pb, pc, pd; do { pa = r.ent(2, 9); pb = r.ent(3, 12); pc = r.ent(2, 9); pd = pa * pb / pc; } while (!Number.isInteger(pd) || pc === pa || pc === pb);
      return {
        enunciado: `En un jardín redondo, dos senderos rectos se cruzan en P. Uno queda partido en PA = ${pa} m y PB = ${pb} m; el otro tiene PC = ${pc} m. ¿Cuánto mide PD?`,
        datos: [D_POT, D_TR],
        pasos: [
          { tipo: 'pide', texto: 'Piden PD, el otro tramo del segundo sendero.' },
          { tipo: 'datos', texto: `P está dentro del jardín: PA = ${pa} m, PB = ${pb} m y PC = ${pc} m.` },
          { tipo: 'regla', texto: 'Con P dentro, el producto de los dos tramos de una cuerda es el mismo para la otra.', ecuacion: junto('PA · PB = PC · PD') },
          { tipo: 'cuentas', texto: 'Se reemplaza y se despeja:', ecuacion: junto([`${pa} · ${pb} = ${pc} · PD`, FL, 'PD = ', dF(m_(pd))]) },
          { tipo: 'sentido', texto: `${pc} por ${pd} da ${f(pa * pb)}, el mismo producto que ${pa} por ${pb}.` },
        ],
        respuesta: [junto('PD = '), dF(m_(pd))],
      };
    }
    if (t === 1) {
      let pt, divs; do { pt = r.ent(4, 12); divs = []; for (let d = 1; d < pt; d++) if ((pt * pt) % d === 0 && 4 * d >= pt) divs.push(d); } while (!divs.length);
      const pa = r.de(divs), pb = pt * pt / pa;
      return {
        enunciado: `Desde la entrada P, fuera de un jardín redondo, un sendero lo cruza en A y B con PA = ${pa} m y AB = ${pb - pa} m. ¿Cuánto mide el sendero PT que apenas toca el borde en T?`,
        datos: [D_TAN, D_TR],
        pasos: [
          { tipo: 'pide', texto: 'Piden PT, que toca el jardín en un solo punto: es una tangente.' },
          { tipo: 'datos', texto: `El tramo exterior mide PA = ${pa} m, y la secante entera suma la cuerda:`, ecuacion: junto(`PB = ${pa} + ${pb - pa} = ${pb} m`) },
          { tipo: 'regla', texto: 'La tangente al cuadrado es el tramo exterior por la secante entera.', ecuacion: junto('PT² = PA · PB') },
          { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz:', ecuacion: junto([`PT² = ${pa} · ${pb} = ${f(pt * pt)}`, FL, 'PT = ', dF(m_(pt))]) },
          { tipo: 'sentido', texto: `PT = ${pt} m queda entre PA = ${pa} m y PB = ${pb} m, como un tramo que solo roza el borde.` },
        ],
        respuesta: [junto('PT = '), dF(m_(pt))],
      };
    }
    let pa, ab, pc, pd; do { pa = r.ent(2, 8); ab = r.ent(2, 10); pc = r.ent(2, 9); pd = pa * (pa + ab) / pc; } while (!Number.isInteger(pd) || pc * pc >= pa * (pa + ab) || pc === pa || pd > 2 * (pa + ab));
    return {
      enunciado: `Desde P, fuera de una circunferencia, salen dos secantes: una con PA = ${pa} cm y AB = ${ab} cm; la otra con PC = ${pc} cm. ¿Cuánto mide la cuerda CD?`,
      datos: [D_SEC, D_TR],
      pasos: [
        { tipo: 'pide', texto: 'Piden la cuerda CD: lo que queda de la segunda secante dentro de la circunferencia.' },
        { tipo: 'datos', texto: `En la primera, PA = ${pa} cm y la secante entera suma la cuerda; en la segunda, PC = ${pc} cm.`, ecuacion: junto(`PB = ${pa} + ${ab} = ${pa + ab} cm`) },
        { tipo: 'regla', texto: 'Con dos secantes, tramo exterior por secante entera es igual en las dos.', ecuacion: junto('PA · PB = PC · PD') },
        { tipo: 'cuentas', texto: 'Exterior por entera en las dos, y la cuerda es lo que queda:', ecuacion: junto([`${pa} · ${pa + ab} = ${pc} · PD`, FL, `PD = ${pd}`, FL, `CD = ${pd} − ${pc} = `, dF(cm(pd - pc))]) },
        { tipo: 'sentido', texto: `PD = ${pd} cm es más largo que PC = ${pc} cm, como debe ser la secante entera.` },
      ],
      respuesta: [junto('CD = '), dF(cm(pd - pc))],
    };
  }
  // «Ahora tú» de la idea 5. Tipos: cuerdas; la tangente desde PA y AB; dos secantes (PD); la tangente con el radio;
  // la cuerda desde la tangente.
  function casoCuer(r) {
    let pa, pb, pc, pd; do { pa = r.ent(2, 9); pb = r.ent(2, 12); pc = r.ent(1, 9); pd = pa * pb / pc; } while (pd * 100 % 1 !== 0 || pc === pa || pc === pb);
    return { pregunta: `Dos cuerdas se cortan en P. Una queda en PA = ${pa} cm y PB = ${pb} cm; la otra tiene PC = ${pc} cm. ¿Cuánto mide PD?`,
      datos: [D_POT, D_TR],
      opciones: ops(pd, [
        { id: 'suma', valor: pa + pb - pc, error: 'GE-POT3', siFuera: 'Comparar las dos cuerdas está bien, pero no miden igual: lo que se iguala son los productos de sus tramos.' },
        { id: 'razon', valor: pa * pc / pb, error: 'GE-POT3', siFuera: `Armar una proporción está bien, pero los tramos van así: ${pa} · ${pb} = ${pc} · PD.` },
        { id: 'prom', valor: (pa + pb) / 2, error: 'GE-POT1', siFuera: 'El promedio de PA y PB no aparece en esta regla: se multiplican los tramos.' },
      ], cm),
      solucion: { texto: 'El producto de los tramos de cada cuerda es el mismo.', ecuacion: junto([`${pa} · ${pb} = ${pc} · PD`, FL, 'PD = ', dF(cm(pd))]) } };
  }
  function casoTanS(r) {
    let pt, divs; do { pt = r.ent(3, 14); divs = []; for (let d = 1; d < pt; d++) if ((pt * pt) % d === 0 && 4 * d >= pt) divs.push(d); } while (!divs.length);
    const pa = r.de(divs), pb = pt * pt / pa, ab = pb - pa;
    return { pregunta: `Desde P, fuera de una circunferencia, una secante la corta en A y B con PA = ${pa} cm y AB = ${ab} cm. ¿Cuánto mide la tangente PT?`,
      datos: [D_TAN, D_TR],
      opciones: ops(pt, [
        { id: 'cuerda', valor: Math.sqrt(pa * ab), error: 'GE-POT2', siFuera: `Multiplicar está bien, pero con la secante entera PB = ${pb} cm, no con la cuerda AB.` },
        { id: 'prom', valor: (pa + pb) / 2, error: 'GE-POT1', siFuera: `Buscar un valor entre ${pa} y ${pb} está bien, pero la tangente no es su promedio: PT² = PA · PB.` },
        { id: 'sinr', valor: pa * pb, error: 'GE-POT1', siFuera: `${pa} · ${pb} = ${f(pa * pb)} es PT², no PT: falta la raíz.` },
        { id: 'ab', valor: ab, error: 'GE-SEG-diferencia', siFuera: `${ab} cm es la cuerda AB, lo que va de A a B; la tangente es otro segmento.` },
      ], x => `${exacto(x) ? '' : '≈ '}${cm(x)}`),
      solucion: { texto: 'La secante entera suma el tramo exterior y la cuerda.', ecuacion: junto([`PB = ${pa} + ${ab} = ${pb}`, FL, `PT² = ${pa} · ${pb} = ${f(pt * pt)}`, FL, 'PT = ', dF(cm(pt))]) } };
  }
  function casoSec(r) {
    let pa, ab, pc, pd; do { pa = r.ent(2, 8); ab = r.ent(2, 10); pc = r.ent(2, 9); pd = (pa * (pa + ab)) / pc; } while (pd * 100 % 1 !== 0 || pc * pc >= pa * (pa + ab) || pc === pa || pd > 2 * (pa + ab));
    return { pregunta: `Desde P salen dos secantes: una corta en A y B con PA = ${pa} cm y AB = ${ab} cm; la otra corta en C y D con PC = ${pc} cm. ¿Cuánto mide PD?`,
      datos: [D_SEC, D_TR],
      opciones: ops(pd, [
        { id: 'cuerda', valor: pa * ab / pc, error: 'GE-POT2', siFuera: `Igualar productos está bien, pero con la secante entera PB = ${pa + ab}, no con la cuerda AB.` },
        { id: 'cd', valor: pd - pc, error: 'GE-SEG-diferencia', siFuera: `${f(pd - pc)} cm es la cuerda CD; la pregunta es por PD, la secante entera.` },
        { id: 'suma', valor: pa + ab + pa - pc, error: 'GE-POT3', siFuera: 'Igualar las secantes enteras no vale: se igualan los productos.' },
      ], cm),
      solucion: { texto: 'Exterior por entera en las dos.', ecuacion: junto([`${pa} · ${pa + ab} = ${pc} · PD`, FL, 'PD = ', dF(cm(pd))]) } };
  }
  const TAN_R = [[5, 13], [6, 10], [8, 17], [9, 15], [7, 25], [12, 13], [3, 5], [20, 29], [15, 17], [12, 20], [24, 25], [12, 15]];
  function casoTanR(r) {
    const [rr, op] = r.de(TAN_R), pt = Math.sqrt(op * op - rr * rr);
    return { pregunta: `Un punto P está a ${op} cm del centro de una circunferencia de ${rr} cm de radio. ¿Cuánto mide la tangente PT?`,
      datos: [D_RT, D_PIT, D_TAN],
      opciones: ops(pt, [
        { id: 'suma', valor: Math.hypot(op, rr), error: 'GE11', siFuera: 'Usar Pitágoras está bien, pero la hipotenusa es OP: se resta r², no se suma.' },
        { id: 'resta', valor: op - rr, error: 'GE-SEG-diferencia', siFuera: `${op - rr} cm es lo que va de P a la circunferencia por el centro, no la tangente.` },
        { id: 'prod', valor: Math.sqrt(op * rr), error: 'GE-POT2', siFuera: 'Multiplicar está bien pensado, pero los tramos de la secante por el centro son OP − r y OP + r.' },
      ], cm),
      solucion: { texto: 'El radio OT es perpendicular a la tangente.', ecuacion: junto([`PT² = ${f(op * op)} − ${f(rr * rr)} = ${f(pt * pt)}`, FL, 'PT = ', dF(cm(pt))]) } };
  }
  function casoCuerT(r) {
    let pt, divs; do { pt = r.ent(4, 14); divs = []; for (let d = 1; d < pt; d++) if ((pt * pt) % d === 0 && 4 * d >= pt) divs.push(d); } while (!divs.length);
    const pa = r.de(divs), pb = pt * pt / pa;
    return { pregunta: `Desde P se trazan la tangente PT = ${pt} cm y una secante que corta en A y B, con PA = ${pa} cm. ¿Cuánto mide la cuerda AB?`,
      datos: [D_TAN, D_TR],
      opciones: ops(pb - pa, [
        { id: 'pb', valor: pb, error: 'GE-SEG-diferencia', siFuera: `${pb} cm es la secante entera PB; la cuerda AB es lo que queda al restar PA.` },
        { id: 'resta', valor: pt - pa, error: 'GE-POT3', siFuera: 'Restar la tangente y el tramo no da la cuerda: PT² = PA · PB.' },
        { id: 'sinsq', valor: pt / pa, error: 'GE-POT1', siFuera: `La tangente va al cuadrado: ${pt}² = ${pa} · PB.` },
      ], cm),
      solucion: { texto: 'Con la tangente se halla la secante entera, y la cuerda es lo que queda:', ecuacion: junto([`${f(pt * pt)} = ${pa} · PB`, FL, `PB = ${pb}`, FL, `AB = ${pb} − ${pa} = `, dF(cm(pb - pa))]) } };
  }

  // Idea 5: la flecha de los rieles curvos (método de Hallade). Fuente: «Hallade method» (Wikipedia: se miden flechas
  // sobre cuerdas, de 20 o 30 m); Indian Railways Permanent Way Manual, cap. IV, párr. 401 «Determination of radius»:
  // «for measuring versines of a curve, 20 metres overlapping chords should normally be used with stations at 10 metres
  // intervals» (auditoría del 1 dic: el texto oficial no se pudo abrir desde esta sesión; la cita sale de la búsqueda).
  // Con R = 1 000 m, la flecha es 20² ÷ (8 · 1 000) = 0,05 m: los 50 mm de la regla india V = 125 C² ÷ R. La regla lo explica: la cuerda y el diámetro que pasa por su centro se cortan en él, y
  // (c/2) · (c/2) = f · (2R − f). Números propios (cuerda de 20 m, flecha de 5 cm → R ≈ 1000 m), no los del juego (75)
  // ni la Predice (4, 12 → 8).
  const RIEL = { c: 20, fl: 0.05 };
  RIEL.R = ((RIEL.c / 2) ** 2 / RIEL.fl + RIEL.fl) / 2;
  const MUNDO_POT = {
    hecho: 'Una cuerda y su flecha revisan las curvas del tren',
    parrafos: [
      'En una curva, los rieles del tren siguen un arco de circunferencia muy grande. ' +
        'Para revisarla, los ferroviarios tienden una cuerda de 20 m entre dos puntos del riel y miden en su centro la flecha: lo que el riel se separa de la cuerda.',
      ['La cuerda y el diámetro que pasa por su centro se cortan en ese punto. Por la regla de las cuerdas, media cuerda por media cuerda es la flecha f por el resto del diámetro:',
        { linea: [junto('10 · 10 = f · (2R − f)')] },
        'Con la flecha sale el radio R; si las flechas cambian de un punto a otro, la curva está deformada y se corrige.'],
    ],
    figura: figO(fg({ pts: { A: [-6, 8], B: [6, 8], M: [0, 8], F: [0, 10], '~c': [0, 4.6] },
      letra: { M: null, F: null },
      segs: [['A', 'B', { grosor: 'fino' }], ['M', 'F', { color: 'o', grosor: 'variable' }], ['M', '~c', { discontinua: true, grosor: 'fino' }]],
      arcos: [{ centro: [0, 0], r: 10, de: 25, a: 155, grosor: 'contorno' }],
      lados: [lado('A', 'M', '10 m', { ref: 'F' }), lado('M', 'B', '10 m', { ref: 'F' }), lado('M', 'F', 'f', { ref: 'B', color: 'o' })],
      ver: { A: { lado: 200 }, B: { lado: 340 } }, fijas: ['A', 'B'], vista: { x: [-9.6, 9.6], y: [4, 10.9] }, alto: 160,
      alt: 'Un tramo de riel curvo con la cuerda AB de 20 m; desde el medio de la cuerda, la flecha f llega al riel, y en punteado sigue el diámetro hacia el centro.' })),
    pregunta: {
      texto: `En una curva, la cuerda de ${RIEL.c} m tiene una flecha de 5 cm, que es 0,05 m. ¿Cuál es, más o menos, el radio de la curva?`,
      opciones: [
        { id: 'c', texto: `Unos ${f(Math.round(RIEL.R), 0)} m`, correcta: true },
        { id: 'diam', texto: `Unos ${f(Math.round(2 * RIEL.R), 0)} m`, error: 'GE19', siFuera: `Es cierto que 100 = 0,05 · (2R − 0,05) da unos ${f(Math.round(2 * RIEL.R), 0)}. Pero ese número es 2R, el diámetro: el radio es la mitad.` },
        { id: 'sinf', texto: 'Unos 100 m', error: 'GE-POT1', siFuera: 'Es cierto que media cuerda por media cuerda da 100. Pero ese producto todavía hay que repartirlo: es la flecha por el resto del diámetro.' },
        { id: 'media', texto: 'Unos 10 m', error: 'GE19', siFuera: 'Es cierto que la media cuerda mide 10 m, pero no es un radio: el centro de la curva queda mucho más lejos.' },
      ],
      porque: `Con f = 0,05 m, 100 = 0,05 · (2R − 0,05), así que 2R − 0,05 = 2 000 y R mide unos ${f(Math.round(RIEL.R), 0)} m.`,
    },
    fuente: 'Método de Hallade; Indian Railways Permanent Way Manual, cap. IV, párr. 401: cuerdas de 20 m cada 10 m.',
  };

  const ideaPot = {
    id: 'potencia',
    titulo: 'Cuerdas, secantes y tangente',
    pregunta: '¿Qué queda igual cuando dos senderos rectos cruzan un jardín redondo?',
    temas: ['Cuerdas, secantes y tangente'],
    pieza: GO,
    aprendizaje: 'Desde P, el producto de los dos tramos de cualquier recta que corta la circunferencia es el mismo; con la tangente, es PT².',
    actividad: 'Girar un sendero que cruza un jardín redondo y comparar los productos de sus tramos.',
    lee: {
      tarjetas: [
        { titulo: 'Un jardín con dos senderos', texto: 'La plaza tiene un jardín redondo de 10 m de radio. Dos senderos rectos lo cruzan y se encuentran en P, a 5 m del centro O. Cada sendero va de borde a borde: es una cuerda del jardín.',
          pieza: GO, dibujo: figO(jardinJ(40)) },
        { titulo: 'Cuerda, secante y tangente', texto: 'Una cuerda une dos puntos de la circunferencia. Una secante es la recta que la corta en dos puntos. Una tangente la toca en un solo punto, y es perpendicular al radio que llega a ese punto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira el sendero AB alrededor de P. Uno de sus tramos crece y el otro se achica. La lectura los multiplica: compara ese producto con el del otro sendero.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GO,
      consigna: 'Dos senderos rectos cruzan un jardín redondo y se encuentran en P. El sendero AB gira alrededor de P.',
      mision: { texto: 'Gira el sendero hasta que P quede justo en su mitad.', logrado: v => v.t === 90,
        bien: 'Listo: los dos tramos miden lo mismo. El producto no cambió.' },
      voz: 'Un tramo crece y el otro se achica. Mira el producto.',
      leyenda: [
        { s: 'O', t: 'el centro del jardín' },
        { s: 'P', t: 'donde se cruzan los senderos' },
        { s: dO('PA'), t: 'un tramo del sendero que gira' },
        { s: dI('PB'), t: 'el otro tramo del mismo sendero' },
        { s: 'PC, PD', t: 'los tramos del sendero fijo' },
      ],
      controles: [{ id: 't', etiqueta: 'giro del sendero', min: 0, max: 170, paso: 10, inicio: 40, unidad: '°', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: jardinJ(v.t), estado: {} }),
      arrastres: [{ id: 'extremo-b', etiqueta: 'extremo B del sendero', color: 'c-i',
        donde: v => enPantalla(jardinJ(v.t), cortes(P5, v.t)[1]),
        mover: (p, v) => { const z = alPlano(jardinJ(v.t), p); let g = U.grados(Math.atan2(z[1] - P5[1], z[0] - P5[0])); if (g < 0) g += 180; return { t: Math.min(170, g) }; } }],
      lectura: lecturaJar,
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['PA = 4 m y AB = 12 m.', 'El sendero PT toca el borde del jardín solo en T.'],
      voz: 'Una tangente es como una secante con A y B juntos.',
      opciones: [
        { id: 'c', texto: '8 m', correcta: true },
        { id: 'cuerda', texto: '≈ 6,93 m', error: 'GE-POT2', siFuera: 'Multiplicar dos tramos está bien, pero 4 · 12 usa la cuerda AB. Los tramos se miden desde P: PA = 4 m y PB = 16 m.' },
        { id: 'prom', texto: '10 m', error: 'GE-POT1', siFuera: 'Buscar un valor entre 4 m y 16 m está bien, pero 10 m es su promedio, y la regla del juego multiplicaba los tramos.' },
        { id: 'ab', texto: '12 m', error: 'GE-SEG-diferencia', siFuera: '12 m es la cuerda AB, el tramo de A a B. La tangente sale de P y es otro segmento.' },
      ],
      dibujo: figO(figFuera({ rot: { PA: '4 m', AB: '12 m', PT: '?' } })),
      revelar: figO(figFuera({ escala: true, rot: { PA: '4 m', AB: '12 m', PT: '8 m' }, alt: 'La entrada P, a escala: PA = 4 m, PB = 16 m y la tangente PT mide 8 m.' })),
      coincide: 'Coincide: PT² = 4 · 16 = 64, así que PT = 8 m.',
      noCoincide: 'Revisemos: desde P, la secante entera mide 4 + 12 = 16 m, y PT² = PA · PB = 64, así que PT = 8 m.',
    },
    mira: {
      haz: ['Compara el ángulo en T con B', 'Compara los dos triángulos', 'Multiplica en cruz', 'Mete P en el círculo'],
      pieza: GO,
      datos: figFuera({ escala: true, tri: 1, rot: { PA: '4 m', AB: '12 m' }, alt: 'La entrada P con la secante PAB y la tangente PT: los triángulos PTA y PBT, sombreados, tienen el ángulo P común y otro ángulo igual.' }),
      voz: 'Dos triángulos con el ángulo P en común.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Desde P, la secante corta en A y B, y la tangente toca en T. La secante entera suma el tramo exterior y la cuerda:', ecuacion: junto(['PA = 4 m', Y, 'PB = 4 + 12 = 16 m']) },
        { estado: { corte: 1 }, texto: 'El ángulo entre la tangente y la cuerda TA es semiinscrito; mide igual que el ángulo inscrito en B, porque los dos abarcan el arco TA.' },
        { estado: { corte: 2 }, texto: 'Con el ángulo P común, los triángulos PTA y PBT son semejantes:', ecuacion: [frac('PT', dO('PA')), ' = ', frac('PB', 'PT')] },
        { estado: { corte: 2 }, texto: 'Multiplicando en cruz:', ecuacion: junto(['PT² = 4 · 16 = 64', FL, 'PT = 8 m']) },
        { estado: { corte: 2 }, texto: 'Con P dentro pasa algo parecido: los triángulos de dos cuerdas que se cortan son semejantes, y por eso:', ecuacion: junto('PA · PB = PC · PD') },
      ],
    },
    regla: {
      texto: 'Desde un punto P, el producto de los dos tramos de cualquier recta que corta la circunferencia es el mismo: es la potencia de P. Si P está dentro, son los tramos de cada cuerda; si está fuera, el tramo exterior por la secante entera; y con una tangente PT, ese producto es PT².',
      ecuacion: [junto([dO('PA'), ' · ', dI('PB'), ' = PC · PD']), RL, junto(['PT² = ', dO('PA'), ' · ', dI('PB')])],
      condicion: 'los tramos se miden desde P hasta cada corte: con P fuera, PB es la secante entera, no la cuerda AB.',
      voz: 'Mide siempre desde P: ahí está la trampa.',
      dibujo: figO(figFuera({ escala: true, rot: { PA: 'PA', AB: 'AB', PT: 'PT' }, alt: 'La entrada P con el tramo exterior PA, la cuerda AB y la tangente PT.' })),
    },
    mundo: MUNDO_POT,
    resuelve: { pieza: GO, generar: resuelvePot },
    ahoraTu: {
      pieza: GO,
      voz: 'Mide cada tramo desde P, hasta cada punto donde la recta corta la circunferencia.',
      generar(s) { return conCuatro([casoCuer, casoTanS, casoSec, casoTanR, casoCuerT][s % 5], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ======================= Idea 6: diagonales del cuadrilátero inscrito (Ptolomeo y Viète) =======================
  // Objeto de la primera pantalla: la mesa redonda con cuatro sillas A, B, C y D en su borde (escena «metrica», tipo
  // «mesa»; dibujo de prueba). Mesa de 60 cm de radio; A y C opuestas.
  // Cambia: dónde está la silla D. · Permanece: A, B y C. · Progresa: AC · BD frente a AB · CD + AD · BC. · Se reserva: D
  // fuera del borde (la predicción) y el rectángulo (la misión). · Debe verse: la igualdad se cumple en todo el borde.
  const R6 = 60, en6 = g => U.polar([0, 0], R6, g);
  const SILLA = { A: en6(180), B: en6(110), C: en6(0) };
  const prods = D => { const L = (p, q) => U.dist(p, q), { A, B, C } = SILLA;
    return { izq: L(A, C) * L(B, D), der: L(A, B) * L(C, D) + L(A, D) * L(B, C) }; };
  // La mesa: o.D (la silla D, dentro o fuera del borde); o.rot = { AB, BC, CD, DA, AC, BD }; o.diag: diagonales.
  function figMesa(D, o = {}) {
    const pts = { O: [0, 0], A: SILLA.A, B: SILLA.B, C: SILLA.C, D }, rot = o.rot || {}, h = o.luego === undefined ? {} : { hasta: o.luego - 1 };
    const segs = [['A', 'B', { color: 'o', grosor: 'variable' }], ['C', 'D', Object.assign({ color: 'o', grosor: 'variable' }, h)], ['B', 'C', { color: 'i', grosor: 'variable' }], ['D', 'A', Object.assign({ color: 'i', grosor: 'variable' }, h)],
      ['A', 'C', { grosor: 'fino' }], ['B', 'D', Object.assign({ grosor: 'fino' }, h)]];
    // o.luego: desde ese corte, la silla D vuelve al borde, enfrente de B (el rectángulo), como el punto E con la letra D.
    if (o.luego !== undefined) { pts.E = en6(290); segs.push(['C', 'E', { color: 'o', grosor: 'variable', desde: o.luego }], ['E', 'A', { color: 'i', grosor: 'variable', desde: o.luego }], ['B', 'E', { grosor: 'fino', desde: o.luego }]); }
    const lados = Object.entries(rot).map(([k, t]) => lado(k[0], k[1], t, { ref: 'O' }));
    const fuera = Math.abs(Math.hypot(...D) - R6) > 1e-6;
    return fg({ pts, segs, lados, letra: { O: null, E: 'D' },
      ver: Object.assign({ A: { lado: 180 }, B: { lado: 110 }, C: { lado: 0 }, D: Object.assign({ lado: U.grados(Math.atan2(D[1], D[0])) }, h) }, o.luego !== undefined ? { E: { lado: 290, desde: o.luego } } : {}), fijas: ['A', 'B', 'C', 'D', 'E'],
      obj: { tipo: 'mesa', redondo: { centro: [0, 0], r: R6 }, sillas: ['A', 'B', 'C', ...(fuera ? [] : ['D'])] },
      vista: o.vista || { x: [-84, 84], y: [-104, 80] }, alto: 240, manija: o.manija,
      alt: o.alt || `Una mesa redonda de 60 cm de radio con las sillas A, B y C en su borde${fuera ? ', y la silla D separada del borde' : ' y la silla D también en el borde'}.` });
  }
  const mesaJ = g => figMesa(en6(g), { manija: 'D', alt: `Una mesa redonda de 60 cm de radio con cuatro sillas en su borde; la silla D está a ${f(g, 0)}° en la vuelta.` });
  function lecturaMesa(v) {
    const q = prods(en6(v.g));
    return ['AC · BD', ig(q.izq), `${f(q.izq, 0)} y `, dO('AB · CD'), ' + ', dI('AD · BC'), ig(q.der), `${f(q.der, 0)} cm²`];
  }
  const DFUERA = U.polar([0, 0], 88, 290), QF = prods(DFUERA);

  const D_PTO = ['Ptolomeo: ', junto('AC · BD = AB · CD + AD · BC')];
  const D_VIE = ['Viète: ', junto([frac('AC', 'BD'), ' = ', frac('AB · AD + CB · CD', 'BA · BC + DA · DC')])];
  const D_INS = 'ABCD está inscrito en una circunferencia, con los vértices en el orden A, B, C, D.';
  const D_DIAM = 'Un ángulo inscrito que abarca un diámetro es recto.';

  const EJ6 = [];
  // Un cuadrilátero inscrito con el diámetro AC (B y D a los dos lados) para las figuras de examen; otras medidas que las
  // del enunciado si o.noEscala.
  const cuadFig = (rot, alt, o = {}) => { const r = 3, A = [-r, 0], C = [r, 0], B = U.polar([0, 0], r, o.gB || 115), D = U.polar([0, 0], r, o.gD || 300);
    return figO(fg({ pts: { O: [0, 0], A, B, C, D }, letra: { O: null },
      segs: [['A', 'B', { color: 'o', grosor: 'variable' }], ['C', 'D', { color: 'o', grosor: 'variable' }], ['B', 'C', { color: 'i', grosor: 'variable' }], ['D', 'A', { color: 'i', grosor: 'variable' }],
        ['A', 'C', { grosor: 'fino' }], ['B', 'D', { grosor: 'fino' }]],
      circs: [{ centro: 'O', r, grosor: 'fino' }], lados: Object.entries(rot).map(([k, t]) => lado(k[0], k[1], t, k === 'AC' ? { ref: 'D', en: 0.22 } : k === 'BD' ? { ref: 'A', en: 0.72 } : { ref: 'O' })),
      ver: { A: { lado: 180 }, B: { lado: o.gB || 115 }, C: { lado: 0 }, D: { lado: o.gD || 300 } }, fijas: ['A', 'B', 'C', 'D'],
      vista: { x: [-4.4, 4.4], y: [-4.2, 4.2] }, alto: 220, alt })); };
  EJ6.push({ nivel: 1, titulo: 'Un rectángulo de 6 por 8',
    enunciado: 'Un rectángulo ABCD inscrito en una circunferencia tiene AB = CD = 6 cm y BC = DA = 8 cm. Con Ptolomeo, ¿cuánto mide cada diagonal?',
    datos: [D_INS, D_PTO, 'Las diagonales de un rectángulo miden igual.'],
    solucion: [{ texto: 'AC = BD, así que el producto de las diagonales es AC²:', ecuacion: junto(['AC² = 6 · 6 + 8 · 8 = 100', FL, 'AC = ', dF('10 cm')]) },
      { texto: 'Es Pitágoras: en un rectángulo, Ptolomeo dice lo mismo.' }],
    respuesta: [junto('AC = BD = '), dF('10 cm')] });
  EJ6.push({ nivel: 1, titulo: 'La otra diagonal',
    figura: cuadFig({ AB: '7', BC: '24', CD: '20', DA: '15', BD: '?' }, 'Cuadrilátero ABCD inscrito, con AB = 7, BC = 24, CD = 20 y DA = 15; la diagonal AC mide 25.'),
    enunciado: 'ABCD está inscrito en una circunferencia, con AB = 7 cm, BC = 24 cm, CD = 20 cm, DA = 15 cm y AC = 25 cm. ¿Cuánto mide BD?',
    datos: [D_PTO],
    solucion: [{ texto: 'Diagonal por diagonal es la suma de los productos de lados opuestos:', ecuacion: junto(['25 · BD = 7 · 20 + 15 · 24 = 500', FL, 'BD = ', dF('20 cm')]) }],
    respuesta: [junto('BD = '), dF('20 cm')] });
  EJ6.push({ nivel: 1, titulo: 'Diagonal del trapecio isósceles',
    enunciado: 'Un trapecio isósceles inscrito tiene bases de 21 cm y 11 cm, y sus lados no paralelos miden 13 cm. ¿Cuánto mide cada diagonal?',
    datos: [D_PTO, 'Un trapecio isósceles se puede inscribir en una circunferencia, y sus diagonales miden igual.'],
    solucion: [{ texto: 'Las diagonales son iguales, y los lados opuestos son las dos bases y los dos lados iguales:', ecuacion: junto(['d² = 21 · 11 + 13 · 13 = 400', FL, 'd = ', dF('20 cm')]) }],
    respuesta: [junto('d = '), dF('20 cm')] });
  EJ6.push({ nivel: 1, titulo: 'Un punto en el arco',
    enunciado: 'ABC es un triángulo equilátero inscrito, y P está en el arco BC que no contiene a A. PB = 3 cm y PC = 5 cm. ¿Cuánto mide PA?',
    datos: [D_PTO, 'ABPC es un cuadrilátero inscrito, y AB = BC = CA.'],
    solucion: [{ texto: 'En ABPC, las diagonales son AP y BC:', ecuacion: junto('PA · BC = AB · PC + AC · PB') },
      { texto: 'Como los tres lados del equilátero miden igual, se simplifican:', ecuacion: junto(['PA = 5 + 3 = ', dF('8 cm')]) }],
    respuesta: [junto('PA = '), dF('8 cm')] });
  EJ6.push({ nivel: 1, titulo: 'El cociente de las diagonales',
    enunciado: 'ABCD está inscrito en una circunferencia, con AB = 7 cm, BC = 24 cm, CD = 20 cm y DA = 15 cm. ¿Cuánto vale AC ÷ BD?',
    datos: [D_VIE],
    solucion: [{ texto: 'Arriba, los productos de los lados que salen de A y de C; abajo, los de B y de D:', ecuacion: junto(['7 · 15 + 24 · 20 = 585', Y, '7 · 24 + 15 · 20 = 468']) },
      { texto: 'El cociente:', ecuacion: junto(['585 ÷ 468 = ', dF('1,25')]) }],
    respuesta: [junto('AC ÷ BD = '), dF('1,25')] });

  EJ6.push({ nivel: 2, titulo: 'La diagonal del cuadrado',
    enunciado: 'Un cuadrado ABCD de 4 cm de lado está inscrito en una circunferencia. Con Ptolomeo, ¿cuánto mide su diagonal?',
    datos: [D_INS, D_PTO, 'Las diagonales de un cuadrado miden igual.'],
    solucion: [{ texto: 'Con las dos diagonales iguales, d:', ecuacion: junto('d · d = 4 · 4 + 4 · 4 = 32') },
      { texto: 'Se saca la raíz:', ecuacion: junto(['d = 4√2 ≈ ', dF('5,66 cm')]) }],
    respuesta: [junto('d = 4√2 ≈ '), dF('5,66 cm')] });
  EJ6.push({ nivel: 2, titulo: 'Un lado desde las diagonales',
    figura: cuadFig({ AB: '15', BC: '20', DA: '7', BD: '20', CD: '?' }, 'Cuadrilátero ABCD inscrito, con AB = 15, BC = 20, DA = 7 y las diagonales AC = 25 y BD = 20.', { gB: 125, gD: 290 }),
    enunciado: 'ABCD está inscrito, con AB = 15 cm, BC = 20 cm, DA = 7 cm y diagonales AC = 25 cm y BD = 20 cm. ¿Cuánto mide CD? El dibujo no está a escala.',
    datos: [D_PTO],
    solucion: [{ texto: 'Con Ptolomeo, CD va con AB:', ecuacion: junto('25 · 20 = 15 · CD + 7 · 20') },
      { texto: 'Se despeja:', ecuacion: junto(['15 · CD = 360', FL, 'CD = ', dF('24 cm')]) }],
    respuesta: [junto('CD = '), dF('24 cm')] });
  EJ6.push({ nivel: 2, titulo: 'La base mayor del trapecio',
    enunciado: 'Un trapecio isósceles inscrito tiene la base menor de 9 cm, lados no paralelos de 10 cm y diagonales de 17 cm. ¿Cuánto mide la base mayor?',
    datos: [D_PTO, 'Un trapecio isósceles se puede inscribir en una circunferencia, y sus diagonales miden igual.'],
    solucion: [{ texto: 'Ptolomeo con las bases como un par de lados opuestos:', ecuacion: junto('17 · 17 = B · 9 + 10 · 10') },
      { texto: 'Se despeja:', ecuacion: junto(['9B = 189', FL, 'B = ', dF('21 cm')]) }],
    respuesta: [junto('B = '), dF('21 cm')] });
  EJ6.push({ nivel: 2, titulo: 'Desde el punto del arco',
    enunciado: 'ABC es un triángulo equilátero inscrito y P está en el arco BC que no contiene a A. Si PA = 10 cm y PB = 4 cm, ¿cuánto mide PC?',
    datos: [D_PTO, 'ABPC es un cuadrilátero inscrito, y AB = BC = CA.'],
    solucion: [{ texto: 'Ptolomeo en ABPC con los lados del equilátero iguales:', ecuacion: junto('PA = PB + PC') },
      { texto: 'Se despeja:', ecuacion: junto(['PC = 10 − 4 = ', dF('6 cm')]) }],
    respuesta: [junto('PC = '), dF('6 cm')] });
  EJ6.push({ nivel: 2, titulo: 'Con un diámetro de 65',
    enunciado: 'ABCD está inscrito en una circunferencia de diámetro AC = 65 cm, con AB = 16 cm, BC = 63 cm, CD = 60 cm y DA = 25 cm. ¿Cuánto mide BD?',
    datos: [D_PTO],
    solucion: [{ texto: 'Se reemplaza en Ptolomeo:', ecuacion: junto('65 · BD = 16 · 60 + 25 · 63 = 2 535') },
      { texto: 'Se divide entre 65:', ecuacion: junto(['BD = ', dF('39 cm')]) }],
    respuesta: [junto('BD = '), dF('39 cm')] });

  EJ6.push({ nivel: 3, titulo: 'El heptágono regular',
    enunciado: 'En el heptágono regular ABCDEFG, las diagonales cumplen 1 ÷ AC + 1 ÷ AD = 1 ÷ 4, en centímetros. ¿Cuál es su perímetro?',
    alternativas: ['24 cm', '14 cm', '28 cm', '56 cm', '32 cm'],
    datos: ['En el heptágono regular, Ptolomeo en un cuadrilátero de sus vértices da 1 ÷ AC + 1 ÷ AD = 1 ÷ AB.'],
    solucion: [{ texto: 'Comparando con el dato, el lado AB mide 4 cm.' },
      { texto: 'El heptágono tiene siete lados iguales:', ecuacion: junto(['7 · 4 = ', dF('28 cm')]) },
      { texto: '24 cm y 32 cm cuentan seis u ocho lados; 14 cm toma un lado de 2 cm; 56 cm, uno de 8 cm.' }],
    respuesta: [dF('28 cm')] });
  EJ6.push({ nivel: 3, titulo: 'Trapecio inscrito con alternativas',
    enunciado: 'Un trapecio isósceles inscrito tiene bases de 21 m y 11 m, y lados no paralelos de 13 m. ¿Cuánto mide su diagonal?',
    alternativas: ['16 m', '√290 m', '13 m', '√231 m', '20 m'],
    datos: [D_PTO, 'Un trapecio isósceles se puede inscribir en una circunferencia, y sus diagonales miden igual.'],
    solucion: [{ texto: 'Ptolomeo, con las diagonales iguales:', ecuacion: junto(['d · d = 21 · 11 + 13 · 13 = 400', FL, 'd = ', dF('20 m')]) },
      { texto: '16 m es el promedio de las bases; √290 m usa Pitágoras con 13 y 11; 13 m es un lado; √231 m olvida sumar 13 · 13.' }],
    respuesta: [junto('d = '), dF('20 m')] });
  EJ6.push({ nivel: 3, titulo: 'El hexágono regular',
    enunciado: 'El hexágono regular ABCDEF tiene lados de 6 cm, y sus diagonales cortas, AC y BD, miden 6√3 cm. Con Ptolomeo en ABCD, ¿cuánto mide AD?',
    datos: [D_PTO, 'Los vértices de un polígono regular están en una circunferencia.'],
    solucion: [{ texto: 'En ABCD, los lados opuestos son AB con CD y AD con BC:', ecuacion: junto('6√3 · 6√3 = 6 · 6 + AD · 6') },
      { texto: 'Se despeja:', ecuacion: junto(['108 = 36 + 6 · AD', FL, 'AD = ', dF('12 cm')]) }],
    respuesta: [junto('AD = '), dF('12 cm')] });
  // Lector en frío (1 dic): con AC dada, Ptolomeo daba BD de una vez y Viète sobraba. Ahora solo se dan los lados:
  // Ptolomeo da el producto AC · BD, Viète el cociente AC ÷ BD, y su producto es AC².
  EJ6.push({ nivel: 3, titulo: 'Ptolomeo y Viète juntos',
    enunciado: 'ABCD está inscrito en una circunferencia, con AB = 33 cm, BC = 56 cm, CD = 39 cm y DA = 52 cm. ¿Cuánto mide la diagonal AC?',
    datos: [D_PTO, D_VIE],
    solucion: [{ texto: 'Ptolomeo da el producto de las diagonales:', ecuacion: junto('AC · BD = 33 · 39 + 56 · 52 = 4 199') },
      { texto: 'Viète da su cociente, arriba los lados que salen de A y de C, abajo los de B y D:', ecuacion: junto(['AC ÷ BD = ', frac('3 900', '3 876')]) },
      { texto: 'Al multiplicar las dos igualdades, BD se va:', ecuacion: junto(['AC² = 4 199 · ', frac('3 900', '3 876'), ' = 4 225']) },
      { texto: 'Se saca la raíz:', ecuacion: junto(['AC = ', dF('65 cm')]) }],
    respuesta: [junto('AC = '), dF('65 cm')] });
  EJ6.push({ nivel: 3, titulo: 'Tres pasos hasta la diagonal',
    figura: cuadFig({ AB: '15', BC: '20', DA: '7', BD: '?' }, 'Cuadrilátero ABCD inscrito, con AC diámetro; AB = 15, BC = 20 y DA = 7.', { gB: 140, gD: 300 }),
    enunciado: 'ABCD está inscrito en una circunferencia de diámetro AC, con AB = 15 cm, BC = 20 cm y DA = 7 cm. ¿Cuánto mide BD? El dibujo no está a escala.',
    datos: [D_DIAM, D_PIT, D_PTO],
    solucion: [{ texto: 'B y D ven el diámetro en ángulo recto. Con Pitágoras en ABC:', ecuacion: junto(['AC² = 225 + 400 = 625', FL, 'AC = 25']) },
      { texto: 'En ADC:', ecuacion: junto(['CD² = 625 − 49 = 576', FL, 'CD = 24']) },
      { texto: 'Con Ptolomeo:', ecuacion: junto(['25 · BD = 15 · 24 + 7 · 20 = 500', FL, 'BD = ', dF('20 cm')]) }],
    respuesta: [junto('BD = '), dF('20 cm')] });

  const PRED6 = 'Ahora la silla D se separa del borde de la mesa, y A, B y C siguen en él. ¿Cómo queda AC · BD frente a AB · CD + AD · BC?';
  // Cuadriláteros inscritos con el diámetro AC (B y D a los dos lados) y lados enteros: dos ternas con la misma hipotenusa.
  const TERNAS_H = { 5: [[3, 4]], 10: [[6, 8]], 13: [[5, 12]], 25: [[7, 24], [15, 20]], 65: [[16, 63], [33, 56], [25, 60], [39, 52]], 85: [[13, 84], [36, 77], [40, 75], [51, 68]] };
  const CUADS = [];
  for (const [h, ts] of Object.entries(TERNAS_H)) for (const [p, q] of ts) for (const [u, w] of ts) for (const [ab, bc] of [[p, q], [q, p]]) for (const [ad, cd] of [[u, w], [w, u]])
    if (!(ab === ad && bc === cd)) CUADS.push({ ac: +h, ab, bc, cd, da: ad, bd: (ab * cd + ad * bc) / +h });
  const TRAPS = [];
  for (let h = 3; h <= 12; h++) for (let k = 1; k <= 9; k++) { const l = Math.hypot(h, k); if (!Number.isInteger(l)) continue; for (let b = 2; b <= 14; b++) TRAPS.push({ B: b + 2 * k, b, l, d2: l * l + (b + 2 * k) * b }); }
  // Así se resuelve (tres tipos): la diagonal con Ptolomeo; la diagonal de un trapecio isósceles; el punto del arco.
  function resuelvePto(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const q = r.de(CUADS.filter(x => x.ac <= 25 && Number.isInteger(x.bd * 100)));
      return {
        enunciado: `Cuatro sillas A, B, C y D están en el borde de una mesa redonda. AB = ${q.ab} dm, BC = ${q.bc} dm, CD = ${q.cd} dm, DA = ${q.da} dm y AC = ${q.ac} dm. ¿Cuánto mide BD?`,
        datos: [D_INS, D_PTO],
        pasos: [
          { tipo: 'pide', texto: 'Piden BD, una de las dos diagonales del cuadrilátero ABCD.' },
          { tipo: 'datos', texto: `Los cuatro lados, ${q.ab}, ${q.bc}, ${q.cd} y ${q.da} dm, y la otra diagonal, AC = ${q.ac} dm.` },
          { tipo: 'regla', texto: 'Las cuatro sillas están en la misma circunferencia: vale Ptolomeo.', ecuacion: junto('AC · BD = AB · CD + AD · BC') },
          { tipo: 'cuentas', texto: 'Se reemplaza y se divide entre AC:', ecuacion: junto([`${q.ac} · BD = ${q.ab} · ${q.cd} + ${q.da} · ${q.bc} = ${f(q.ab * q.cd + q.da * q.bc)}`, FL, 'BD = ', dF(`${f(q.bd)} dm`)]) },
          { tipo: 'sentido', texto: `BD = ${f(q.bd)} dm no pasa del diámetro de la mesa, AC = ${q.ac} dm, que es la cuerda más larga.` },
        ],
        respuesta: [junto('BD = '), dF(`${f(q.bd)} dm`)],
      };
    }
    if (t === 1) {
      const q = r.de(TRAPS);
      return {
        enunciado: `Un trapecio isósceles inscrito tiene bases de ${q.B} cm y ${q.b} cm, y sus lados no paralelos miden ${q.l} cm. ¿Cuánto mide cada diagonal?`,
        datos: [D_PTO, 'Un trapecio isósceles se puede inscribir en una circunferencia, y sus diagonales miden igual.'],
        pasos: [
          { tipo: 'pide', texto: 'Piden la diagonal del trapecio; las dos miden igual.' },
          { tipo: 'datos', texto: `Bases de ${q.B} cm y ${q.b} cm, que son lados opuestos; y los lados iguales, de ${q.l} cm, que también lo son.` },
          { tipo: 'regla', texto: 'Ptolomeo, con las dos diagonales iguales a d:', ecuacion: junto('d · d = B · b + l · l') },
          { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz:', ecuacion: junto([`d² = ${q.B} · ${q.b} + ${q.l} · ${q.l} = ${q.d2}`, FL, 'd = ', dF(raizTxt(q.d2, 'cm'))]) },
          { tipo: 'sentido', texto: `La diagonal, de unos ${f(Math.sqrt(q.d2))} cm, es más larga que el lado no paralelo de ${q.l} cm, porque d² le suma ${q.B} · ${q.b} a l².` },
        ],
        respuesta: [junto('d = '), dF(raizTxt(q.d2, 'cm'))],
      };
    }
    const pb = r.ent(2, 9), pc = r.ent(2, 9);
    return {
      enunciado: `ABC es un triángulo equilátero inscrito y P está en el arco BC que no contiene a A, con PB = ${pb} cm y PC = ${pc} cm. ¿Cuánto mide PA?`,
      datos: [D_PTO, 'ABPC es un cuadrilátero inscrito, y AB = BC = CA.'],
      pasos: [
        { tipo: 'pide', texto: 'Piden PA, que es una diagonal del cuadrilátero inscrito ABPC.' },
        { tipo: 'datos', texto: `PB = ${pb} cm y PC = ${pc} cm; los lados del equilátero miden igual, aunque no se sabe cuánto.` },
        { tipo: 'regla', texto: 'Ptolomeo en ABPC, con las diagonales PA y BC:', ecuacion: junto('PA · BC = AB · PC + AC · PB') },
        { tipo: 'cuentas', texto: 'Como BC = AB = AC, se divide todo entre ese lado:', ecuacion: junto([`PA = ${pc} + ${pb} = `, dF(cm(pb + pc))]) },
        { tipo: 'sentido', texto: 'El lado del equilátero se canceló: PA no depende de cuánto mide el triángulo, solo de PB y PC.' },
      ],
      respuesta: [junto('PA = '), dF(cm(pb + pc))],
    };
  }
  // «Ahora tú» de la idea 6. Tipos: la diagonal con Ptolomeo; el cociente con Viète; la diagonal del trapecio isósceles;
  // el lado con el punto del arco.
  function casoPto(r) {
    const q = r.de(CUADS.filter(x => Number.isInteger(x.bd * 100)));
    return { pregunta: `ABCD está inscrito en una circunferencia: AB = ${q.ab} cm, BC = ${q.bc} cm, CD = ${q.cd} cm, DA = ${q.da} cm y la diagonal AC = ${q.ac} cm. ¿Cuánto mide BD?`,
      datos: [D_PTO],
      opciones: ops(q.bd, [
        { id: 'consec', valor: (q.ab * q.bc + q.cd * q.da) / q.ac, error: 'GE-PTO2', siFuera: 'Multiplicar pares de lados está bien, pero Ptolomeo usa lados opuestos (AB con CD), no consecutivos.' },
        { id: 'sindiv', valor: q.ab * q.cd + q.da * q.bc, error: 'GE-PTO2', siFuera: `${f(q.ab * q.cd + q.da * q.bc)} es la suma de productos, bien; falta dividir entre AC = ${q.ac}.` },
        { id: 'igual', valor: q.ac, error: 'GE-PTO3', siFuera: 'Las diagonales miden igual solo en casos especiales, como el rectángulo o el trapecio isósceles.' },
      ], cm),
      solucion: { texto: 'Diagonal por diagonal es lado opuesto por lado opuesto, sumado.', ecuacion: junto([`${q.ac} · BD = ${q.ab} · ${q.cd} + ${q.da} · ${q.bc}`, FL, 'BD = ', dF(cm(q.bd))]) } };
  }
  function casoVie(r) {
    const q = r.de(CUADS.filter(x => Number.isInteger(x.ac / x.bd * 100) && x.ac !== x.bd)), v = q.ac / q.bd;
    return { pregunta: `ABCD está inscrito en una circunferencia, con AB = ${q.ab} cm, BC = ${q.bc} cm, CD = ${q.cd} cm y DA = ${q.da} cm. ¿Cuánto vale AC ÷ BD?`,
      datos: [D_VIE],
      opciones: ops(v, [
        { id: 'inv', valor: 1 / v, error: 'GE-PTO2', siFuera: 'El armado está bien, pero al revés: arriba van los lados que salen de A y de C, los extremos de AC.' },
        { id: 'uno', valor: 1, error: 'GE-PTO3', siFuera: 'El cociente vale 1 solo si las diagonales miden igual, y aquí los lados no lo permiten.' },
        { id: 'op', valor: (q.ab * q.cd) / (q.da * q.bc), error: 'GE-PTO2', siFuera: 'Comparar productos de lados está bien, pero Viète suma los productos de los lados que comparten un vértice con cada diagonal.' },
      ], x => f(x)),
      solucion: { texto: 'Arriba, los lados que salen de A y de C; abajo, los de B y D.', ecuacion: junto([`(${q.ab} · ${q.da} + ${q.bc} · ${q.cd}) ÷ (${q.ab} · ${q.bc} + ${q.da} · ${q.cd}) = `, dF(f(v))]) } };
  }
  function casoTrap(r) {
    const q = r.de(TRAPS), d = Math.sqrt(q.d2);
    return { pregunta: `Un trapecio isósceles inscrito tiene bases de ${q.B} cm y ${q.b} cm, y lados no paralelos de ${q.l} cm. ¿Cuánto mide su diagonal?`,
      datos: [D_PTO, 'Un trapecio isósceles se puede inscribir en una circunferencia, y sus diagonales miden igual.'],
      opciones: ops(d, [
        { id: 'pit', valor: Math.hypot(q.l, q.b), error: 'GE11', siFuera: 'Pensar en Pitágoras es natural, pero el lado y la base menor no forman un ángulo recto: Ptolomeo sí sirve aquí.' },
        { id: 'sinl', valor: Math.sqrt(q.B * q.b), error: 'GE-PTO2', siFuera: `Multiplicar las bases está bien, pero falta sumar ${q.l} · ${q.l}, el producto del otro par de lados opuestos.` },
        { id: 'prom', valor: (q.B + q.b) / 2, error: 'GE-PTO4', siFuera: `${f((q.B + q.b) / 2)} cm es la mediana del trapecio, que une los puntos medios de los lados: no es una diagonal.` },
      ], x => `${exacto(x) ? '' : '≈ '}${cm(x)}`),
      solucion: { texto: 'Las diagonales son iguales, y Ptolomeo junta las dos bases y los dos lados iguales.', ecuacion: junto([`d² = ${f(q.B * q.b)} + ${f(q.l * q.l)} = ${q.d2}`, FL, 'd = ', dF(raizTxt(q.d2, 'cm'))]) } };
  }
  function casoArco(r) {
    const pb = r.ent(2, 12), pc = r.ent(2, 12), pa = pb + pc;
    return { pregunta: `ABC es un triángulo equilátero inscrito y P está en el arco BC que no contiene a A. PA = ${pa} cm y PB = ${pb} cm. ¿Cuánto mide PC?`,
      datos: [D_PTO, 'ABPC es un cuadrilátero inscrito, y AB = BC = CA.'],
      opciones: ops(pc, [
        { id: 'suma', valor: pa + pb, error: 'GE-PTO2', siFuera: 'Usar Ptolomeo está bien, pero PA es la diagonal: PA = PB + PC, así que PC = PA − PB.' },
        { id: 'pit', valor: Math.sqrt(pa * pa - pb * pb), error: 'GE11', siFuera: 'El triángulo PAB no es rectángulo: Pitágoras no sirve aquí.' },
        { id: 'igual', valor: pb, error: 'GE-PTO3', siFuera: 'PB y PC miden igual solo si P está en el medio del arco BC.' },
      ], cm),
      solucion: { texto: 'Ptolomeo en ABPC; los lados del equilátero son iguales y se cancelan.', ecuacion: junto(['PA = PB + PC', FL, `PC = ${pa} − ${pb} = `, dF(cm(pc))]) } };
  }

  // Idea 6: la red de caminos más corta entre tres pueblos (punto de Fermat). Auditoría del 1 dic: el problema de los
  // tres pueblos y sus caminos a 120° está en R. Courant y H. Robbins, What Is Mathematics? (1941), cap. VII, §5
  // «Steiner's problem»; TD = TB + TC es Ptolomeo en el cuadrilátero inscrito TBDC (teorema de van Schooten), y de ahí
  // TA + TB + TC = AD: lo explica la regla de la idea, no solo el punto de Fermat. Antes: «Fermat point» (Wikipedia):
  // minimiza la suma de distancias a los tres vértices y los caminos se cortan a 120°; la construcción con el equilátero
  // exterior BCD y la recta AD, y la igualdad TD = TB + TC por Ptolomeo, en cut-the-knot («The Fermat Point and
  // Generalizations») y en la discusión de Art of Problem Solving. Números propios de la pregunta (4 y 6 km → 10 km).
  const FA = [3.5, 10], FB = [0, 0], FC = [10, 0], FD = [5, -5 * Math.sqrt(3)];
  const FO = [5, -5 * Math.sqrt(3) / 3], FR = 10 / Math.sqrt(3);
  const FT = (() => { const u = [FA[0] - FD[0], FA[1] - FD[1]], L = Math.hypot(...u), e = [u[0] / L, u[1] / L], w = [FD[0] - FO[0], FD[1] - FO[1]], b = w[0] * e[0] + w[1] * e[1], c = w[0] ** 2 + w[1] ** 2 - FR * FR, t = -b + Math.sqrt(b * b - c);
    return [FD[0] + t * e[0], FD[1] + t * e[1]]; })();
  const MUNDO_PTO = {
    hecho: 'La red más corta entre tres pueblos tiene un cruce',
    parrafos: [
      'Para unir tres pueblos con la menor cantidad de camino, conviene un cruce T donde los tres caminos se junten formando ángulos de 120°. ' +
        'Una manera de encontrarlo: se dibuja hacia afuera un triángulo equilátero BCD sobre el lado BC, y se une D con el pueblo A.',
      ['T queda en la circunferencia que pasa por B, C y D, así que TBDC es un cuadrilátero inscrito. Como BCD es equilátero, en Ptolomeo se cancela su lado:',
        { linea: [junto('TD = TB + TC')] },
        'Por eso la red entera, TA + TB + TC, mide lo mismo que el segmento AD, y basta medir AD para saber cuánto camino hace falta.'],
    ],
    figura: figO(fg({ pts: { A: FA, B: FB, C: FC, D: FD, T: FT, '~o': FO }, letra: {},
      segs: [['T', 'A', { grosor: 'variable' }], ['T', 'B', { color: 'o', grosor: 'variable' }], ['T', 'C', { color: 'i', grosor: 'variable' }], ['B', 'D', { discontinua: true, grosor: 'fino' }], ['C', 'D', { discontinua: true, grosor: 'fino' }], ['B', 'C', { discontinua: true, grosor: 'fino' }], ['T', 'D', { discontinua: true, grosor: 'fino' }]],
      circs: [{ centro: '~o', r: FR, grosor: 'fino', discontinua: true }],
      ver: { A: { lado: 90 }, B: { lado: 180 }, C: { lado: 0 }, D: { lado: 270 }, T: { lado: 40 } }, fijas: ['A', 'B', 'C', 'D', 'T'],
      vista: { x: [-2.4, 12.4], y: [-10.6, 11.6] }, alto: 260,
      alt: 'Tres pueblos A, B y C unidos por caminos que se juntan en el cruce T; hacia afuera, el triángulo equilátero BCD y la circunferencia que pasa por B, C, D y T.' })),
    pregunta: {
      texto: 'En una red así, el cruce T quedó a 4 km del pueblo B y a 6 km del pueblo C. ¿Cuánto mide TD?',
      opciones: [
        { id: 'c', texto: km(10), correcta: true },
        { id: 'pit', texto: `Unos ${km(Math.hypot(4, 6))}`, error: 'GE11', siFuera: 'Pensar en Pitágoras es natural, pero el ángulo en T entre TB y TC mide 120°, no 90°.' },
        { id: 'prom', texto: km(5), error: 'GE-PTO4', siFuera: 'Buscar un valor entre 4 y 6 es razonable, pero Ptolomeo no da un promedio: los productos de lados se suman.' },
        { id: 'prod', texto: km(24), error: 'GE-PTO2', siFuera: 'Multiplicar está en Ptolomeo, pero cada producto lleva un lado del equilátero, que se cancela: queda una suma.' },
      ],
      porque: 'En TBDC, Ptolomeo da TD · BC = TB · CD + TC · BD. Como BC = CD = BD, se cancela y queda TD = 4 + 6 = 10 km.',
    },
    fuente: 'Courant y Robbins, What Is Mathematics? (1941), cap. VII, «Steiner’s problem»; cut-the-knot, «The Fermat Point».',
  };

  const ideaPto = {
    id: 'ptolomeo',
    titulo: 'Diagonales del cuadrilátero inscrito',
    pregunta: '¿Qué cumplen las distancias entre cuatro sillas puestas al borde de una mesa redonda?',
    temas: ['Teoremas de Ptolomeo y Viette'],   // el nombre del tema en el catálogo (con «Viète» cuando lo cambie la sesión)
    pieza: GO,
    aprendizaje: 'Con los cuatro vértices en una circunferencia, AC · BD = AB · CD + AD · BC (Ptolomeo); Viète da AC ÷ BD.',
    actividad: 'Correr una silla por el borde de una mesa redonda y comparar dos productos de distancias.',
    lee: {
      tarjetas: [
        { titulo: 'Cuatro sillas en una mesa', texto: 'Alrededor de una mesa redonda hay cuatro sillas, A, B, C y D, pegadas al borde. De una silla a la de al lado hay un lado del cuadrilátero ABCD; de una silla a la de enfrente, una diagonal.',
          pieza: GO, dibujo: figO(mesaJ(250)) },
        { titulo: 'Lados opuestos', texto: 'En el cuadrilátero ABCD, AB y CD son lados opuestos, y AD y BC también. Un cuadrilátero con sus cuatro vértices en una circunferencia se llama inscrito.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre la silla D por el borde. La lectura multiplica las dos diagonales y, aparte, suma los productos de los lados opuestos. Compara los dos números.' },
      ],
    },
    ejemplos: EJ6,
    juega: {
      pieza: GO,
      consigna: 'Cuatro sillas están al borde de una mesa redonda de 60 cm de radio; A y C quedan una frente a la otra.',
      mision: { texto: 'Corre la silla D hasta que las cuatro sillas formen un rectángulo.', logrado: v => v.g === 290,
        bien: 'Listo: ahora las dos diagonales son diámetros de la mesa, y ABCD es un rectángulo.' },
      voz: 'Corre la silla D y compara los dos números.',
      leyenda: [
        { s: 'A, B, C, D', t: 'las sillas, al borde de la mesa' },
        { s: 'AC, BD', t: 'las diagonales, de silla a silla' },
        { s: dO('AB · CD'), t: 'un par de lados opuestos' },
        { s: dI('AD · BC'), t: 'el otro par de lados opuestos' },
      ],
      controles: [{ id: 'g', etiqueta: 'silla D', min: 200, max: 340, paso: 10, inicio: 250, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: mesaJ(v.g), estado: {} }),
      arrastres: [{ id: 'silla-d', etiqueta: 'silla D', color: 'c-o',
        donde: v => enPantalla(mesaJ(v.g), en6(v.g)),
        mover: (p, v) => { const z = alPlano(mesaJ(v.g), p); let g = U.grados(Math.atan2(z[1], z[0])); if (g < 0) g += 360; return { g: Math.min(340, Math.max(200, g)) }; } }],
      lectura: lecturaMesa,
      minimo: 3,
    },
    predice: {
      pregunta: PRED6,
      datos: ['La silla D quedó a 28 cm del borde de la mesa, hacia afuera.'],
      voz: 'La igualdad pedía las cuatro sillas en el borde. ¿Qué pasa si una se va?',
      opciones: [
        { id: 'c', texto: 'Menor que la suma', correcta: true },
        { id: 'igual', texto: 'Igual, como antes', error: 'GE-PTO1', siFuera: 'En el juego eran iguales, es cierto, pero las cuatro sillas estaban en el borde. Con D afuera, la igualdad se pierde.' },
        { id: 'mayor', texto: 'Mayor que la suma', error: 'GE-PTO1', siFuera: 'Ver que la igualdad se pierde está bien, pero el producto de las diagonales nunca supera la suma: queda menor.' },
        { id: 'depende', texto: 'Depende de cuánto se aleje', error: 'GE-PTO3', siFuera: 'Es cierto que la diferencia crece al alejarse. Pero el sentido no cambia: el producto de las diagonales queda siempre menor.' },
      ],
      dibujo: figO(figMesa(DFUERA, { alt: 'La mesa con A, B y C en el borde y la silla D separada del borde, hacia afuera.' })),
      revelar: figO(figMesa(DFUERA, { alt: `La silla D fuera del borde: AC · BD ≈ ${f(QF.izq, 0)} cm² y AB · CD + AD · BC ≈ ${f(QF.der, 0)} cm².` })),
      coincide: `Coincide: con D fuera, AC · BD ≈ ${f(QF.izq, 0)} cm², menos que la suma, ≈ ${f(QF.der, 0)} cm².`,
      noCoincide: `Revisemos: con D fuera, AC · BD ≈ ${f(QF.izq, 0)} cm² y la suma ≈ ${f(QF.der, 0)} cm². La igualdad solo vale con las cuatro en el borde.`,
    },
    mira: {
      haz: ['Mira cuándo vale la igualdad', 'Prueba con un rectángulo', 'Compara las diagonales'],
      pieza: GO,
      datos: figMesa(DFUERA, { luego: 2, alt: 'La mesa con la silla D separada del borde; después, D vuelve al borde, enfrente de B, y las cuatro sillas forman un rectángulo cuyas diagonales son diámetros.' }),
      voz: 'La igualdad pide las cuatro sillas en la misma circunferencia.',
      pasos: [
        { estado: { corte: 0 }, texto: `Con D fuera del borde, las cuentas no coinciden: AC · BD ≈ ${f(QF.izq, 0)} cm² y la suma ≈ ${f(QF.der, 0)} cm².` },
        { estado: { corte: 1 }, texto: 'La igualdad de Ptolomeo pide los cuatro vértices en una circunferencia, en orden. Si uno sale de ella, AC · BD queda menor.' },
        { estado: { corte: 2 }, texto: 'Un caso que se reconoce: el rectángulo. Sus diagonales son diámetros y sus lados opuestos, iguales:', ecuacion: junto(['AC · AC = AB · AB + BC · BC', FL, 'Pitágoras']) },
        { estado: { corte: 2 }, texto: 'Viète da el cociente de las diagonales: arriba, los lados que salen de A y de C; abajo, los de B y D.', ecuacion: [frac('AC', 'BD'), ' = ', frac('AB · AD + CB · CD', 'BA · BC + DA · DC')] },
      ],
    },
    regla: {
      texto: 'Si A, B, C y D están en una circunferencia, en ese orden, el producto de las diagonales es la suma de los productos de los lados opuestos (Ptolomeo), y su cociente sale de los lados que tocan sus extremos (Viète). Si un vértice sale de la circunferencia, AC · BD queda menor.',
      ecuacion: [junto(['AC · BD = ', dO('AB · CD'), ' + ', dI('AD · BC')]), RL, [frac('AC', 'BD'), ' = ', frac('AB · AD + CB · CD', 'BA · BC + DA · DC')]],
      condicion: 'los cuatro vértices están en una misma circunferencia, en el orden A, B, C, D, y AC y BD son las diagonales.',
      voz: 'Primero, que sea inscrito; después, los pares opuestos.',
      dibujo: figO(figMesa(en6(250), { alt: 'Un cuadrilátero ABCD inscrito: los lados opuestos AB y CD, y AD y BC; las diagonales AC y BD.' })),
    },
    mundo: MUNDO_PTO,
    resuelve: { pieza: GO, generar: resuelvePto },
    ahoraTu: {
      pieza: GO,
      voz: 'Escribe los pares de lados opuestos antes de operar.',
      generar(s) { return conCuatro([casoPto, casoVie, casoTrap, casoArco][s % 4], azar(s + 7), firmasDe(EJ6, [PRED6])); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas =======================
  // Las tres mesas de la versión 0.2.0 (sus ids se quedan), con los colores de la unidad (sin verde: la proyección m en
  // naranja, el ángulo en carmín, los pares de lados opuestos en naranja y turquesa, lo demás en tinta). Usan su propia
  // circunferencia de radio 3 y geo-figura.
  const sep = ';   ';
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1] }, o);
  const angSup = (x, y) => { const g = U.grados(Math.atan2(y, x)); return g >= 0 ? g : g < -90 ? 180 : 0; };
  const RL5 = 3, RL6 = 3, enL = g => U.polar([0, 0], RL6, g);
  const cuadL = (D, o = {}) => {
    const A = enL(210), Bq = enL(120), C = enL(30), L = (p, q) => U.dist(p, q);
    const izq = L(A, C) * L(Bq, D), der = L(A, Bq) * L(C, D) + L(A, D) * L(Bq, C);
    return {
      d: {
        alt: o.alt || `Cuadrilátero ABCD: AC · BD = ${f(izq)} y AB · CD + AD · BC = ${f(der)}`,
        vista: { x: [-3.8, 3.8], y: [-3.8, 3.6] },
        puntos: [pt('O', [0, 0], { sinPunto: true }), pt('A', A, { rotulo: 'A', lado: 210 }), pt('B', Bq, { rotulo: 'B', lado: 120 }), pt('C', C, { rotulo: 'C', lado: 30 }), pt('D', D, { rotulo: 'D', lado: -60 })],
        circulos: [{ centro: 'O', r: RL6, grosor: 'fino' }],
        regiones: [{ puntos: ['A', 'B', 'C', 'D'], color: 'i', opacidad: 0.08 }],
        segmentos: [{ de: 'A', a: 'B', color: 'o' }, { de: 'B', a: 'C', color: 'i' }, { de: 'C', a: 'D', color: 'o' }, { de: 'D', a: 'A', color: 'i' }, { de: 'A', a: 'C', grosor: 'variable' }, { de: 'B', a: 'D', grosor: 'variable' }],
      },
      izq, der,
    };
  };
  const potLibre = (px, py, t) => {
    const P = [px, py], u = [Math.cos(U.rad(t)), Math.sin(U.rad(t))], pu = px * u[0] + py * u[1];
    const OP2 = px * px + py * py, d2 = pu * pu - (OP2 - RL5 * RL5), corta = d2 >= 0;
    const timon = [px + 2.6 * u[0], py + 2.6 * u[1]];
    const puntos = [pt('O', [0, 0], { rotulo: 'O', lado: -90 }), pt('P', P, { rotulo: 'P', lado: t + 180 }), pt('R', timon, { sinPunto: true })];
    const segmentos = [{ de: 'P', a: 'R', recta: true, grosor: 'fino', discontinua: true }];
    if (corta) {
      const A = U.mezcla(P, [px + u[0], py + u[1]], -pu - Math.sqrt(d2)), Bq = U.mezcla(P, [px + u[0], py + u[1]], -pu + Math.sqrt(d2));
      puntos.push(pt('A', A, { rotulo: 'A', lado: t + 90 }), pt('B', Bq, { rotulo: 'B', lado: t - 90 }));
      segmentos.push({ de: 'P', a: 'A', color: 'o', grosor: 'variable' }, { de: 'P', a: 'B', color: 'i', grosor: 'variable' });
    }
    if (OP2 > RL5 * RL5 + 1e-9) {
      // Tangente desde P: T en la circunferencia con OT ⟂ PT.
      const gT = U.grados(Math.atan2(py, px)) + U.grados(Math.acos(RL5 / Math.sqrt(OP2)));
      puntos.push(pt('T', U.polar([0, 0], RL5, gT), { rotulo: 'T', lado: gT }));
      segmentos.push({ de: 'P', a: 'T', grosor: 'variable' }, { de: 'O', a: 'T', grosor: 'fino', discontinua: true });
    }
    return {
      alt: `P a ${f(Math.sqrt(OP2))} del centro de una circunferencia de radio 3${corta ? `: PA · PB = ${f(Math.abs(OP2 - 9))}` : ': la recta no la corta'}`,
      vista: { x: [-8.4, 8.4], y: [-5.8, 5.8] },
      puntos, circulos: [{ centro: 'O', r: RL5 }], segmentos,
    };
  };
  const potLectura = v => {
    const OP2 = v.px * v.px + v.py * v.py, pot = OP2 - 9;
    const u = [Math.cos(U.rad(v.t)), Math.sin(U.rad(v.t))], pu = v.px * u[0] + v.py * u[1], corta = pu * pu - pot >= 0;
    const PAPB = [{ v: 'c-o', t: 'PA' }, ' · ', { v: 'c-i', t: 'PB' }];
    if (Math.abs(pot) < 1e-9) return ['P en la circunferencia: ', ...PAPB, ' = 0'];
    if (pot < 0) return [...PAPB, ` = ${f(-pot)}`, sep, `P dentro`];
    return corta ? [...PAPB, ` = ${f(pot)} = `, sup2('PT')] : ['la recta no corta', sep, sup2('PT'), ` = ${f(pot)}`];
  };
  const mesaPotencia = {
    id: 'potencia-libre', titulo: 'Punto P donde quieras', pieza: 'geo-figura',
    consigna: 'Arrastra P dentro, sobre y fuera de la circunferencia. Gira la recta con su timón y mira si el producto cambia.',
    controles: [
      { id: 'px', etiqueta: 'P a lo ancho', min: -5.5, max: 5.5, paso: 0.5, inicio: -4.5, unidad: '', decimales: 1 },
      { id: 'py', etiqueta: 'P a lo alto', min: -3, max: 3, paso: 0.5, inicio: 1, unidad: '', decimales: 1 },
      { id: 't', etiqueta: 'giro de la recta', min: 0, max: 175, paso: 5, inicio: 10, unidad: '°', decimales: 0, color: 'c-i' },
    ],
    dibujo: v => ({ datos: potLibre(v.px, v.py, v.t), estado: {} }),
    arrastres: [
      { id: 'punto-p', etiqueta: 'punto P', color: 'c-o',
        donde: v => G.aPantalla(potLibre(v.px, v.py, v.t), [v.px, v.py]),
        mover: (q, v) => { const z = G.aPlano(potLibre(v.px, v.py, v.t), q); return { px: z[0], py: z[1] }; } },
      // El timón es un punto de la recta discontinua a 2,6 de P: la recta se gira por ahí, corte o no corte la circunferencia.
      { id: 'timon', etiqueta: 'timón de la recta', color: 'c-i',
        donde: v => G.aPantalla(potLibre(v.px, v.py, v.t), [v.px + 2.6 * Math.cos(U.rad(v.t)), v.py + 2.6 * Math.sin(U.rad(v.t))]),
        mover: (q, v) => { const z = G.aPlano(potLibre(v.px, v.py, v.t), q); let g = U.grados(Math.atan2(z[1] - v.py, z[0] - v.px)); if (g < 0) g += 180; if (g > 177.5) g -= 180; return { t: g }; } },
    ],
    lectura: potLectura,
    // Retos comprobados con potMesa(), la misma cuenta de potLibre y potLectura (potencia OP² − r² y corte de la recta).
    invitaciones: [
      { texto: 'Pon P justo sobre la circunferencia: el producto se vuelve cero.',
        logrado: v => Math.abs(potMesa(v).pot) < 1e-9,
        bien: 'Sobre la curva, uno de los tramos mide cero. Sácalo un paso y compara.' },
      { texto: 'Con P fuera, gira la recta hasta que toque la circunferencia en un solo punto.',
        logrado: v => { const m = potMesa(v); return m.pot > 1e-9 && Math.abs(m.d2) < 1e-9; },
        bien: 'Tangente: A y B se juntaron en T, y PA · PB se volvió PT².' },
      { texto: 'Consigue una tangente PT que mida justo 4.',
        logrado: v => Math.abs(potMesa(v).pot - 16) < 1e-9,
        bien: 'PT = 4 con P a 5 del centro: el triángulo OTP es 3, 4, 5.' },
      { texto: 'Con P dentro, busca el mayor producto PA · PB posible.',
        logrado: v => { const m = potMesa(v); return m.pot < 0 && Math.abs(m.pot - POT_MIN) < 1e-9; },
        bien: 'P en el centro: cada tramo es un radio, 3 · 3. ¿Puede crecer más?' },
      { texto: 'Guarda dos puntos P distintos con el mismo PA · PB y compara su distancia a O.',
        logrado: (v, guardados) => guardados.some((g, i) => guardados.some((h, j) => j > i && (g.px !== h.px || g.py !== h.py)
          && potMesa(g).corta && potMesa(h).corta && Math.abs(potMesa(g).pot - potMesa(h).pot) < 1e-9)),
        bien: 'Mismo producto, misma distancia al centro: la potencia solo mira OP.' },
    ],
  };
  // Potencia de P (OP² − r²) y si la recta corta (d2 ≥ 0), como en potLibre; POT_MIN: la menor potencia de la grilla.
  function potMesa(v) {
    const u = [Math.cos(U.rad(v.t)), Math.sin(U.rad(v.t))], pu = v.px * u[0] + v.py * u[1], pot = v.px * v.px + v.py * v.py - RL5 * RL5;
    return { pot, d2: pu * pu - pot, corta: pu * pu - pot >= 0 };
  }
  const POT_MIN = (() => { let m = Infinity; for (let i = 0; i <= 22; i++) for (let j = 0; j <= 12; j++) m = Math.min(m, potMesa({ px: -5.5 + 0.5 * i, py: -3 + 0.5 * j, t: 0 }).pot); return m; })();

  // Mesa 2, más rica que la idea 2: A va a cualquier lado y C se corre, así B (y también C) puede ser agudo, recto u
  // obtuso; la lectura muestra el signo de la corrección 2am y el valor de m con su signo.
  const eucLibre = (ax, ay, a) => {
    const A = [ax, ay], c = Math.hypot(ax, ay), b = U.dist(A, [a, 0]), P = [ax, 0];
    return {
      alt: `Lados a = ${f(a)} y c = ${f(c)}; la proyección de c sobre la recta de a mide ${f(Math.abs(ax))}${ax < 0 ? ' y cae fuera' : ''}; b mide ${f(b)}`,
      vista: { x: [-4.6, 9.6], y: [-1.2, 6.4] },
      puntos: [pt('B', [0, 0], { rotulo: 'B', lado: ax < 0 ? -40 : -140 }), pt('C', [a, 0], { rotulo: 'C', lado: -60 }), pt('A', A, { rotulo: 'A', lado: 90 }), pt('P', P, { rotulo: 'P', lado: ax < 0 ? -140 : -40, sinPunto: ax === 0 })],
      regiones: [{ puntos: ['A', 'B', 'C'], color: 'i', opacidad: 0.08 }],
      segmentos: [{ de: 'B', a: 'C', grosor: 'variable', texto: `a = ${f(a)}`, lado: -1 }, { de: 'B', a: 'A', grosor: 'variable' }, { de: 'A', a: 'C', grosor: 'variable' },
        ...(ax !== 0 ? [{ de: 'A', a: 'P', discontinua: true, grosor: 'fino' }, { de: 'B', a: 'P', color: 'o', grosor: 'variable', lado: 1 }] : [])],
      angulos: [{ en: 'B', de: 'C', a: 'A', color: 'h', texto: `${f(U.angulo([0, 0], [a, 0], A), 0)}°`, radio: 20 }, ...(ax !== 0 ? [{ en: 'P', de: ax > 0 ? 'C' : 'B', a: 'A' }] : [])],
    };
  };
  const mesaEuclides = {
    id: 'euclides-libre', titulo: 'Proyección con signo', pieza: 'geo-figura',
    consigna: 'Arrastra A y C. Haz el ángulo B agudo, recto y obtuso, y mira qué signo toma 2am en el teorema de Euclides.',
    controles: [
      { id: 'ax', etiqueta: 'A a lo ancho', min: -4, max: 9, paso: 0.5, inicio: 2, unidad: '', decimales: 1 },
      { id: 'ay', etiqueta: 'A a lo alto', min: 0.5, max: 6, paso: 0.5, inicio: 4, unidad: '', decimales: 1 },
      { id: 'a', etiqueta: 'Lado BC', min: 2, max: 9, paso: 0.5, inicio: 8, unidad: '', decimales: 1 },
    ],
    dibujo: v => ({ datos: eucLibre(v.ax, v.ay, v.a), estado: {} }),
    arrastres: [
      { id: 'vertice-a', etiqueta: 'vértice A', color: 'c-h',
        donde: v => G.aPantalla(eucLibre(v.ax, v.ay, v.a), [v.ax, v.ay]),
        mover: (q, v) => { const z = G.aPlano(eucLibre(v.ax, v.ay, v.a), q); return { ax: z[0], ay: z[1] }; } },
      { id: 'vertice-c', etiqueta: 'vértice C', color: 'c-i',
        donde: v => G.aPantalla(eucLibre(v.ax, v.ay, v.a), [v.a, 0]),
        mover: (q, v) => ({ a: G.aPlano(eucLibre(v.ax, v.ay, v.a), q)[0] }) },
    ],
    lectura: v => {
      const c2 = v.ax * v.ax + v.ay * v.ay, base = v.a * v.a + c2, corr = 2 * v.a * Math.abs(v.ax);
      const signo = v.ax > 0 ? ' − ' : v.ax < 0 ? ' + ' : ' ± ';
      return [{ v: 'c-o', t: 'm' }, ` = ${f(v.ax)}`, sep, sup2('b'), ` = ${f(base)}${signo}${f(corr)} = ${f(base - 2 * v.a * v.ax)}`];
    },
    // Retos comprobados con la figura de la mesa: ∠B con U.angulo y b² = a² + c² − 2a·m (m = ax, con su signo).
    invitaciones: [
      { texto: 'Deja el ángulo B recto, justo: que b² sea a² + c².',
        logrado: v => Math.abs(angB(v) - 90) < 1e-6,
        bien: 'Con B recto la proyección se anula y queda Pitágoras. Abre B y compara.' },
      { texto: 'Haz que la proyección de AB caiga fuera de BC, más allá de B.',
        logrado: v => v.ax < 0,
        bien: 'Cayó fuera: B es obtuso y 2am se suma. Compruébalo en b².' },
      { texto: 'Pon A justo encima de C, con el ángulo C recto.',
        logrado: v => Math.abs(U.angulo([v.a, 0], [0, 0], [v.ax, v.ay]) - 90) < 1e-6,
        bien: 'Ahora m mide todo BC, y b² = c² − a². Comprueba la cuenta.' },
      { texto: 'Con BC = 9, busca el triángulo de lado b más largo.',
        logrado: v => v.a === 9 && Math.abs(b2(v) - B2_MAX) < 1e-9,
        bien: 'A lejos y del lado opuesto a C: B muy obtuso y 2am sumando al máximo.' },
      { texto: 'Guarda dos triángulos con el mismo b: uno con B agudo y otro con B obtuso.',
        logrado: (v, guardados) => guardados.some(g => g.ax < 0 && guardados.some(h => h.ax > 0 && Math.abs(b2(g) - b2(h)) < 1e-9)),
        bien: 'El mismo b por dos caminos: c y m cambiaron y la corrección compensó.' },
    ],
  };
  const angB = v => U.angulo([0, 0], [v.a, 0], [v.ax, v.ay]);
  const b2 = v => v.a * v.a + v.ax * v.ax + v.ay * v.ay - 2 * v.a * v.ax;
  const B2_MAX = (() => { let m = 0; for (let i = 0; i <= 26; i++) for (let j = 0; j <= 11; j++) m = Math.max(m, b2({ a: 9, ax: -4 + 0.5 * i, ay: 0.5 + 0.5 * j })); return m; })();

  // Mesa 3, el caso raro de la idea 6: D se suelta de la circunferencia y va a cualquier punto (también dentro o
  // fuera). La lectura dice si Ptolomeo se cumple con igualdad y a qué distancia del centro quedó D.
  const ptoLibre = (dx, dy) => {
    const q = cuadL([dx, dy]);
    return Object.assign({}, q.d, { circulos: [{ centro: 'O', r: RL6, grosor: 'fino', discontinua: Math.abs(Math.hypot(dx, dy) - RL6) > 1e-9 }], vista: { x: [-4.6, 4.6], y: [-4.6, 3.8] } });
  };
  const mesaPtolomeo = {
    id: 'ptolomeo-libre', titulo: 'D fuera de la circunferencia', pieza: 'geo-figura',
    consigna: 'Arrastra D a cualquier punto. Compara el producto de diagonales con la suma. Prueba D en (1,8; −2,4), sobre la circunferencia.',
    controles: [
      { id: 'dx', etiqueta: 'D a lo ancho', min: -1.5, max: 4.4, paso: 0.1, inicio: 1, unidad: '', decimales: 1, color: 'c-o' },
      { id: 'dy', etiqueta: 'D a lo alto', min: -4.4, max: 0.5, paso: 0.1, inicio: -1.5, unidad: '', decimales: 1, color: 'c-o' },
    ],
    dibujo: v => ({ datos: ptoLibre(v.dx, v.dy), estado: {} }),
    arrastres: [{ id: 'vertice-d', etiqueta: 'vértice D', color: 'c-o',
      donde: v => G.aPantalla(ptoLibre(v.dx, v.dy), [v.dx, v.dy]),
      mover: (q, v) => { const z = G.aPlano(ptoLibre(v.dx, v.dy), q); return { dx: z[0], dy: z[1] }; } }],
    lectura: v => {
      const q = cuadL([v.dx, v.dy]), rel = Math.abs(q.izq - q.der) < 0.005 ? '=' : '<';
      return ['AC · BD', ` = ${f(q.izq)} ${rel} ${f(q.der)}`, sep, `OD = ${f(Math.hypot(v.dx, v.dy))}`];
    },
    // Retos comprobados con cuadL(): la igualdad con la misma tolerancia de la lectura; «sobre la circunferencia», a 0,01.
    invitaciones: [
      { texto: 'Lleva D hasta que el producto de diagonales iguale la suma.',
        logrado: v => { const q = cuadL([v.dx, v.dy]); return Math.abs(q.izq - q.der) < 0.005; },
        bien: 'La igualdad pide D en la circunferencia. Comprueba que OD quedó cerca de 3.' },
      { texto: 'Saca D fuera del círculo y compara el producto con la suma.',
        logrado: v => Math.hypot(v.dx, v.dy) > RL6 + 0.1,
        bien: 'Fuera, la suma gana: la igualdad pide los cuatro en la circunferencia.' },
      { texto: 'Con D sobre la circunferencia, busca la diagonal BD más larga.',
        logrado: v => sobreC(v) && Math.abs(bdMesa(v) - BD_MAX) < 1e-9,
        bien: 'BD casi 6, un diámetro: ABCD es un rectángulo y Ptolomeo, Pitágoras.' },
    ],
  };
  const sobreC = v => Math.abs(Math.hypot(v.dx, v.dy) - RL6) < 0.01;
  const bdMesa = v => U.dist(enL(120), [v.dx, v.dy]);
  const BD_MAX = (() => { let m = 0; for (let i = 0; i < 60; i++) for (let j = 0; j < 50; j++) { const v = { dx: +(-1.5 + 0.1 * i).toFixed(1), dy: +(-4.4 + 0.1 * j).toFixed(1) }; if (sobreC(v)) m = Math.max(m, bdMesa(v)); } return m; })();


  // Mesa «Cinco lugares y sus medidas» (Mesa 7, 22 dic 2026; docs/3d.md): cada relación de la unidad en un lugar en 3D. Todo
  // sale de nucleo/metricas3d.js (pieza geo-metricas-3d): la figura, la lectura y los retos usan el mismo número. Los
  // tramos llegan a 8 m: así la mesa no da las medidas de las predicciones (4 y 9; PA = 4 y AB = 12).
  const m3 = v => (typeof module === 'object' && module.exports ? require('../../../nucleo/metricas3d.js') : self.Metricas3D).escena(v);
  const mesaLugares = {
    id: 'metricas-3d', titulo: 'Cinco lugares y sus medidas', pieza: 'geo-metricas-3d',
    consigna: 'Elige un lugar y cambia los dos tramos. Gira la figura y mira qué cuenta los une. El faro está en un mundo en miniatura.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'pozas', texto: 'Tres pozas' }, { valor: 'techo', texto: 'Techo' }, { valor: 'cuarto', texto: 'Cuarto' }, { valor: 'faro', texto: 'Faro' }, { valor: 'bola', texto: 'Bola de vidrio' }], inicio: 'pozas' },
      { id: 'm', etiqueta: 'Primer tramo', color: 'c-o', min: 1, max: 8, paso: 1, inicio: 3, unidad: 'm', decimales: 0 },
      { id: 'n', etiqueta: 'Segundo tramo', color: 'c-i', min: 1, max: 8, paso: 1, inicio: 4, unidad: 'm', decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.01, inicio: 0, decimales: 2, auto: { velocidad: 0.12, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: m3(v).datos, estado: {} }),
    lectura: v => {
      const r = m3(v), p = v.m * v.n;
      if (r.caso === 'pozas') return ['b² = ', dO(f(v.m * v.m)), ' + ', dI(f(v.n * v.n)), ` = ${f(r.b * r.b)}: b${ig(r.b)}${m_(r.b)}`];
      if (r.caso === 'techo') return ['h² = ', dO(f(v.m)), ' · ', dI(f(v.n)), ` = ${f(p)}: h${ig(r.h)}${m_(r.h)}`];
      if (r.caso === 'cuarto') return ['d² = ', dO(f(v.m * v.m)), ' + ', dI(f(v.n * v.n)), ` + 9 = ${f(r.d * r.d)}: d${ig(r.d)}${m_(r.d)}`];
      if (r.caso === 'faro') return ['PT² = ', dO(f(v.m)), ' · ', dI(f(r.PB)), ` = ${f(v.m * r.PB)}: PT${ig(r.PT)}${m_(r.PT)}`];
      return ['PC · PD = PA · PB = ', dO(f(v.m)), ' · ', dI(f(v.n)), ` = ${f(p)}`];
    },
    // Retos comprobados con el motor. Con 1 a 8 m: 6 y 8 dan 10; 2 · 8 = 4 · 4 = 16; 4 + 36 + 9 = 49; 2 · (2 + 6) = 16.
    invitaciones: [
      { texto: 'En las tres pozas, consigue que la poza grande tenga 10 m de lado.',
        logrado: v => v.caso === 'pozas' && casi(m3(v).b, 10),
        bien: '36 + 64 = 100: el agua de las dos pozas llena la grande.',
        pista: 'Los cuadrados de los dos tramos tienen que sumar 100.' },
      { texto: 'En el techo, consigue un pendolón de justo 4 m con dos tramos distintos.',
        logrado: v => v.caso === 'techo' && v.m !== v.n && casi(m3(v).h, 4),
        bien: '2 · 8 = 16 = 4 · 4. El promedio, 5, no es la altura.',
        pista: 'Busca dos números distintos que multiplicados den 16.' },
      { texto: 'En el cuarto, consigue que la diagonal mida justo 7 m.',
        logrado: v => v.caso === 'cuarto' && casi(m3(v).d, 7),
        bien: '4 + 36 = 40 en el piso, y 40 + 9 = 49 = 7 · 7.',
        pista: 'La pared ya pone 9. Los cuadrados de los dos tramos tienen que sumar 40.' },
      { texto: 'En el faro, consigue que la vista hasta el mar mida justo 4 m.',
        logrado: v => v.caso === 'faro' && casi(m3(v).PT, 4),
        bien: 'PA · PB = 2 · 8 = 16. Gira la figura: en todas las direcciones mide lo mismo.',
        pista: 'PB es el faro más el diámetro. Prueba con un faro de 2 m.' },
      { texto: 'Guarda un techo y una bola de vidrio con los mismos dos tramos.',
        logrado: (v, gs) => gs.some(a => a.caso === 'techo' && gs.some(b => b.caso === 'bola' && a.m === b.m && a.n === b.n)),
        bien: 'El mismo producto: h² en el techo vale PC · PD en la bola.',
        pista: 'Guarda el techo, cambia solo el lugar y guarda la bola.' },
    ],
  };

  // Toda figura de ejemplo con lo pedido («?») se dibuja con otras medidas que las del enunciado, y el enunciado lo dice
  // (lección 5 de la etapa 5); la prueba de la unidad mide que lo pedido no se lea en el dibujo.
  for (const EJ of [EJ1, EJ2, EJ3, EJ4, EJ5, EJ6]) for (const e of EJ) {
    if (e.figura && /"texto":"\?"/.test(JSON.stringify(e.figura)) && !/a escala/.test(e.enunciado)) e.enunciado += NO_ESC;
  }

  return {
    unidad: 'geometria.relaciones-metricas',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/kit/piezas/geo-objeto.js', '/nucleo/metricas3d.js', '/nucleo/kit/piezas/geo-metricas-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-maqueta.js', '/contenido/escenas/geometria/relaciones-metricas.js'],
    historia: {
      texto: 'La tablilla babilónica YBC 7289, en Yale, dibuja un cuadrado con sus diagonales y anota una aproximación muy precisa de la raíz de dos. Muestra una práctica de cálculo anterior a los textos griegos, pero no una demostración general. Resolver un caso, tener una regla y justificarla para todos los triángulos rectángulos son tres cosas distintas.',
      pregunta: '¿Qué agrega una demostración a un cálculo que ya funciona?',
      fuente: { titulo: 'Euclides, Elementos I.47 (edición de D. E. Joyce)', url: 'https://math.clarku.edu/~djoyce/java/elements/bookI/propI47.html' },
    },
    // Tabla de letras de la unidad (propuesta §5): una letra, un significado.
    letras: { a: 'el lado BC', b: 'el lado CA; en un triángulo rectángulo en B, la hipotenusa', c: 'el lado AB', h: 'una altura', m: 'una proyección (en el triángulo rectángulo, AH)',
      n: 'la otra proyección, HC', H: 'el pie de una altura', D: 'el punto donde una ceviana llega al lado', M: 'el punto medio de un lado',
      S: 'el área de un triángulo', s: 'el semiperímetro', P: 'el punto por donde pasan las rectas que cortan la circunferencia', T: 'el punto de tangencia',
      O: 'el centro de la circunferencia', r: 'el radio de la circunferencia inscrita', R: 'el radio de una circunferencia', x: 'lo que se pide, un número',
      k: 'una parte de un segmento', d: 'el diámetro o una diagonal', f: 'la flecha de un arco', B: 'la base mayor de un trapecio', l: 'un lado no paralelo del trapecio' },
    // Glosario: lo que este tema estrena. Pitágoras, cateto, hipotenusa, ceviana, mediana, bisectriz, cuerda, secante,
    // tangente, semiperímetro y cuadrilátero inscrito vienen de unidades anteriores. Ningún ejemplo trae la respuesta de
    // una predicción (6 m, acutángulo, 60 m, 84 m², 8 m, menor).
    glosario: [
      { termino: 'proyección', formas: ['proyección', 'proyecciones'],
        simple: 'La sombra de un segmento sobre una recta, con la luz cayendo a escuadra.',
        def: 'Tramo de una recta entre los pies de las perpendiculares bajadas desde los extremos de un segmento.',
        ejemplos: ['En el techo, AH es la proyección del par AB sobre el tirante.', 'Un segmento paralelo a la recta tiene una proyección igual a él.', 'Un segmento perpendicular a la recta tiene proyección cero.'],
        ver: ['media geométrica', 'teorema de Euclides'] },
      { termino: 'media geométrica', formas: ['media geométrica', 'medias geométricas'],
        simple: 'El número que, multiplicado por sí mismo, da el producto de otros dos.',
        def: 'La raíz cuadrada del producto de dos números positivos. No es el promedio.',
        ejemplos: ['De 2 y 8 es 4, porque 4 · 4 = 2 · 8.', 'De 1 y 25 es 5.', 'De 3 y 27 es 9; su promedio sería 15.'],
        ver: ['proyección'] },
      { termino: 'pendolón', formas: ['pendolón', 'pendolones'],
        simple: 'El palo que baja a plomo desde la cumbrera hasta el tirante.',
        def: 'Pieza vertical de un tijeral que une la cumbrera con el tirante.',
        ejemplos: ['En un techo a dos aguas parejo, cae en el medio del tirante.', 'Si la cumbrera se corre, el pendolón también se corre.', 'Es la altura del triángulo que forma el tijeral.'],
        ver: ['cumbrera'] },
      { termino: 'teorema de Euclides', formas: ['teorema de Euclides', 'Euclides'],
        simple: 'Pitágoras con una corrección cuando el ángulo no es recto.',
        def: 'Frente a un ángulo agudo, el cuadrado del lado opuesto es Pitágoras menos una corrección; frente a uno obtuso, más.',
        ejemplos: ['Con a = 10, c = 9, m = 3 y B agudo, b² = 121.', 'Con B obtuso, la corrección se suma.', 'Con B recto, m = 0 y queda Pitágoras.'],
        ver: ['proyección', 'oblicuángulo'] },
      { termino: 'oblicuángulo', formas: ['oblicuángulo', 'oblicuángulos', 'oblicuángula'],
        simple: 'Un triángulo que no tiene ningún ángulo recto.',
        def: 'Triángulo que no es rectángulo: puede ser acutángulo u obtusángulo.',
        ejemplos: ['Uno de lados 5, 6 y 8 cm.', 'Un triángulo equilátero.', 'Uno con un ángulo de 120°.'],
        ver: ['teorema de Euclides'] },
      { termino: 'teorema de Stewart', formas: ['teorema de Stewart', 'Stewart'],
        simple: 'La cuenta que da el largo de una ceviana con los lados y tramos.',
        def: 'Relación entre los lados de un triángulo, una de sus cevianas y los dos tramos en que parte su lado.',
        ejemplos: ['Con BA = 5, BC = 7, AD = 3 y DC = 5, BD² = 19.', 'De él salen las fórmulas de la mediana y de la bisectriz.', 'Usa solo longitudes, ningún ángulo.'],
        ver: ['ceviana', 'teorema de la mediana'] },
      { termino: 'teorema de la mediana', formas: ['teorema de la mediana'],
        simple: 'La cuenta del segmento de un vértice al medio del lado de enfrente.',
        def: 'Si M es el punto medio de AC: BA² + BC² = 2 · BM² + AC² ÷ 2.',
        ejemplos: ['Con lados de 5, 7 y 6 cm, la mediana al lado de 6 mide 2√7 cm.', 'En un triángulo rectángulo, la mediana a la hipotenusa mide la mitad de ella.', 'Con la mediana y AC sale la suma BA² + BC².'],
        ver: ['teorema de Stewart', 'mediana'] },
      { termino: 'fórmula de Herón', formas: ['fórmula de Herón', 'Herón'],
        simple: 'El área de un triángulo sacada solo de sus tres lados.',
        def: 'Con los lados a, b, c y el semiperímetro s, el área es √(s(s − a)(s − b)(s − c)).',
        ejemplos: ['Lados de 5, 5 y 6 cm: área de 12 cm².', 'Lados de 9, 10 y 17 cm: área de 36 cm².', 'Lados de 6, 8 y 10 cm: 24 cm², igual que con base y altura.'],
        ver: ['semiperímetro', 'altura relativa'] },
      { termino: 'altura relativa', formas: ['altura relativa', 'alturas relativas'],
        simple: 'La altura que cae sobre el lado elegido como base.',
        def: 'Segmento perpendicular trazado desde un vértice hasta la recta del lado de enfrente, que hace de base.',
        ejemplos: ['Cada triángulo tiene tres, una por lado.', 'La relativa al lado mayor es la más corta.', 'En un triángulo rectángulo, dos de ellas son los catetos.'],
        ver: ['fórmula de Herón'] },
      { termino: 'potencia de un punto', formas: ['potencia de un punto', 'potencia'],
        simple: 'Lo que dan los dos tramos de P multiplicados, igual en toda recta.',
        def: 'Producto PA · PB de los tramos de una recta por P que corta la circunferencia en A y B.',
        ejemplos: ['Con PA = 3 y PB = 7, vale 21.', 'Con una tangente PT de 5, vale 25.', 'Si P está sobre la circunferencia, vale 0.'],
        ver: ['tramo exterior', 'tangente', 'secante'] },
      { termino: 'tramo exterior', formas: ['tramo exterior', 'tramos exteriores'],
        simple: 'La parte de la secante que queda fuera del círculo.',
        def: 'En una secante desde un punto P exterior, el segmento PA, de P al primer corte.',
        ejemplos: ['En la secante PAB, el tramo exterior es PA.', 'La secante entera es el tramo exterior más la cuerda AB.', 'Si P está dentro, no hay tramo exterior.'],
        ver: ['potencia de un punto'] },
      { termino: 'teorema de Ptolomeo', formas: ['teorema de Ptolomeo', 'Ptolomeo'],
        simple: 'Diagonal por diagonal es la suma de lado por lado opuesto.',
        def: 'En un cuadrilátero inscrito ABCD: AC · BD = AB · CD + AD · BC.',
        ejemplos: ['Rectángulo de 6 por 8: 10 · 10 = 6 · 6 + 8 · 8.', 'Con AB = 7, BC = 24, CD = 20, DA = 15 y AC = 25, BD = 20.', 'Pide los cuatro vértices en una circunferencia.'],
        ver: ['teorema de Viète', 'cuadrilátero inscrito'] },
      { termino: 'teorema de Viète', formas: ['teorema de Viète', 'Viète'],
        simple: 'El cociente de las dos diagonales de un cuadrilátero inscrito.',
        def: 'Da el cociente de las diagonales de un cuadrilátero inscrito con productos de sus lados.',
        ejemplos: ['Con AB = 7, BC = 24, CD = 20 y DA = 15, AC ÷ BD = 1,25.', 'En un rectángulo, el cociente vale 1.', 'Usa los lados que salen de los extremos de cada diagonal.'],
        ver: ['teorema de Ptolomeo'] },
    ],
    // Laboratorio: la mesa 3D va primera; las otras tres son más ricas que sus ideas (P libre con tangente, A y C libres con el signo de 2am, y D
    // suelto de la circunferencia).
    laboratorio: [mesaLugares, mesaPotencia, mesaEuclides, mesaPtolomeo],
    laboratorioIdeas: { 'metricas-3d': ['triangulo-rectangulo', 'potencia'], 'potencia-libre': ['potencia'], 'euclides-libre': ['euclides'], 'ptolomeo-libre': ['ptolomeo'] },
    ideas: [ideaRec, ideaEu, ideaCev, ideaHer, ideaPot, ideaPto],
  };
});
