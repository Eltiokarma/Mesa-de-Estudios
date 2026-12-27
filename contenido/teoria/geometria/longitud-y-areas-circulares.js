/*
 * Teoría de «Longitud de la circunferencia y áreas circulares» (geometria.longitud-y-areas-circulares). Molde:
 * docs/teoria.md. Propuesta: docs/etapa13/propuesta-geometria.md (etapa 13, 3 dic 2026; criterio delegado). Fuentes:
 * Arquímedes, «Medida del círculo» (el círculo como triángulo de base L y altura r); Euclides, Elementos XII.2.
 * Compañera: Neri (nutria). Piezas: geo-figura y geo-objeto (escena «circular», bloque propio).
 *
 * Ficha de tarea
 *   Promesa: medir el borde y lo que cubre un círculo, la parte que toma un ángulo central (arco y sector), lo que queda
 *     al restar (corona y segmento) y las regiones armadas con varias piezas, sin radianes ni senos: con π, con la
 *     fracción del ángulo entre 360° y con los triángulos que ya se saben medir.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: calcula L = πd y S = πr² desde el radio o el diámetro y al revés; mide arcos y sectores con
 *     θ/360; mide coronas con π(R² − r²) y segmentos como sector menos triángulo; parte una región sombreada en piezas.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿por qué π?»: es lo que mide cualquier circunferencia por cada diámetro, siempre el mismo número.
 *
 * Notación (propuesta §5): r el radio (en la corona, el menor); R el radio mayor; d el diámetro; L la longitud de una
 * circunferencia entera; ℓ la de un arco; θ el ángulo central, en grados; S el área; n el número de vueltas o tajadas;
 * a el lado de un cuadrado; c una cuerda. π vale su valor real (≈ 3,1416); 3,14 o 22/7 solo donde los Datos lo dicen.
 * Colores (un color por magnitud en toda la unidad; propuesta §6): naranja (c-o) el radio r; turquesa (c-i) el radio
 * mayor R; carmín (c-h) el ángulo central θ; violeta (c-f) solo lo pedido, en el texto del resuelto y en la respuesta;
 * en las figuras lo pedido va con «?» en tinta. El diámetro, el lado, la cuerda y las vueltas van en tinta. Sin verde.
 * La prueba de la unidad lo comprueba.
 * Códigos: GE1, GE2 y GE4 documentados (GE1 en semejanza; aquí, su transferencia al círculo, BG13); GE19 y GE-LAC1 a
 * GE-LAC8, hipótesis (docs/investigacion/geometria-ideas-erroneas.md y la investigación de la etapa 13).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'), require('../../../nucleo/kit/piezas/geo-objeto.js'), require('../../../nucleo/kit/piezas/geo-redondos-3d.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura'], root.Kit.piezas['geo-objeto']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G, PO) {
  'use strict';
  const f = (x, d = 2) => Kit.formatear(x, d);
  const fx = x => Kit.formatear(x, 6);
  const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  // «=» si el número sale exacto con dos decimales; si no, «≈» (lección 1 de la etapa 5).
  const exacto = x => casi(Math.round(x * 100) / 100, x, 1e-9);
  const ig = x => (exacto(x) ? ' = ' : ' ≈ ');
  const r2 = x => Math.round(x * 100) / 100;
  const PI = Math.PI;
  // Un múltiplo de π, exacto: «π», «12π», «0,375π» (nunca «1π»; texto-crudo).
  const kp = k => (casi(k, 1) ? 'π' : `${fx(k)}π`);
  const ap = (x, u) => `${exacto(x) ? '' : '≈ '}${f(r2(x))}${u ? ` ${u}` : ''}`;
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t }), dF = t => ({ v: 'c-f', t });
  const sup = (x, k) => ({ sup: [x, k] });
  const sup2 = x => sup(x, '2');
  const frac = (a, b) => ({ frac: [a, b] });
  const sub = (x, k) => ({ sub: [x, k] });
  // Entre dos igualdades, «y» o una flecha (un «·» se leía como un producto; auditoría de Circunferencia, M3).
  const Y = '   y   ', FL = '   →   ';
  // En «La regla», cada igualdad en su propio renglón (Gerson): la app parte la regla grande en este separador.
  const RL = '   ·   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros (U+00A0). Los separadores (Y, FL,
  // RL) y todo tramo de varios espacios quedan con espacios normales: por ahí sí se parte la línea. Versión corregida del
  // 1 dic (relaciones-metricas.js); lo prueba contenido/teoria/geometria/junto.test.js.
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === RL ? x : x.replace(/(?<! ) (?! )/g, ' ')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  const GO = 'geo-objeto';
  const figO = (datos, estado = {}) => ({ pieza: GO, datos, estado });
  const NO_ESC = ' El dibujo no está a escala.';
  const enPantalla = (datos, p) => PO.aPantalla(datos, p);
  const alPlano = (datos, p) => PO.aPlano(datos, p);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Las opciones: la correcta y los errores que dan un valor distinto (positivo); siempre 4 si se puede. Un distractor a
  // menos del 2 % de la correcta no mide un error, confunde (auditoría de Relaciones métricas, 1 dic). El valor de cada
  // opción es el número que se compara (con π, su valor con π); el texto lo escribe fmt o la opción misma.
  function ops(correcta, distractores, fmt, n = 4) {
    const cv = typeof correcta === 'object' ? correcta : { valor: correcta, texto: fmt(correcta) };
    const vistos = new Set([cv.texto]);
    const out = [{ id: 'c', texto: cv.texto, correcta: true }];
    for (const d of distractores) {
      if (!Number.isFinite(d.valor) || d.valor <= 0) continue;
      if (Math.abs(d.valor - cv.valor) < 0.02 * Math.abs(cv.valor)) continue;
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
      // Un múltiplo de π con más de tres decimales no es un error que alguien escriba: se deja fuera (texto-crudo).
      if (/\d,\d{4,}π/.test(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return out.slice(0, n);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción (lección 8): firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:[   ]\d{3})*(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  // Un número con su unidad: «12 cm», «0,5 m».
  const u_ = u => x => `${f(x)} ${u}`;
  const cm = u_('cm'), m_ = u_('m'), mm = u_('mm'), cm2 = u_('cm²'), m2 = u_('m²');
  // Un múltiplo de π con su unidad y, si se pide, su valor aproximado: «12π cm ≈ 37,7 cm».
  const kpU = (k, u) => `${kp(k)} ${u}`;
  const kpAp = (k, u) => `${kp(k)} ${u} ≈ ${f(k * PI)} ${u}`;

  // ---------- Figuras: geo-figura dentro de la escena «circular» de geo-objeto ----------
  //   pts: { id: [x, y] }; letra: { id: texto | null } (sin entrada, la letra es el id; un id que empieza por «~» es de
  //   ayuda: sin punto ni letra); ver: { id: { …props } }; segs: [[de, a, { … }]]; circs, arcs, regs, curvas, angs (como
  //   en geo-figura); lados (rótulos de un lado entero); libres (rótulos sueltos); obj: { tipo, … }; vista (obligatoria),
  //   alto, alt, fijas: ids cuya letra no se acomoda.
  // Todo va dentro de la vista: aquí no se recorta (las circunferencias no se pueden cortar con una recta).
  function fc(o) {
    const puntos = [];
    for (const [id, p] of Object.entries(o.pts || {})) {
      const q = { id, x: p[0], y: p[1] }, ayuda = id[0] === '~';
      const letra = o.letra && Object.prototype.hasOwnProperty.call(o.letra, id) ? o.letra[id] : id;
      if (ayuda) q.sinPunto = true; else if (letra) Object.assign(q, { rotulo: letra, lado: 90 }); else q.sinPunto = true;
      Object.assign(q, (o.ver || {})[id] || {});
      puntos.push(q);
    }
    const segmentos = (o.segs || []).map(([de, a, x]) => Object.assign({ de, a }, x || {}));
    const angulos = (o.angs || []).map(a => Object.assign({ radio: 14, holgura: 6 }, a));
    const fig = { alt: o.alt, alto: o.alto || 230, puntos, segmentos, angulos, vista: o.vista };
    if (o.circs) fig.circulos = o.circs;
    if (o.arcs) fig.arcos = o.arcs;
    if (o.regs) fig.regiones = o.regs;
    if (o.curvas) fig.curvas = o.curvas;
    if (o.rotulos) fig.rotulos = o.rotulos;
    PO.acomodarLetras(fig, puntos.filter(q => q.rotulo && !(o.fijas || []).includes(q.id)).map(q => q.id), o.evita || {});
    const lados = o.lados || [], cotas = o.cotas || [];
    const F = Object.assign({ objeto: 'circular', tipo: 'examen' }, o.obj || {}, { figura: fig },
      lados.length ? { ladosRot: lados } : {}, o.libres ? { libres: o.libres } : {}, cotas.length ? { cotas } : {}, o.manija ? { manija: o.manija } : {});
    acomodarRotulos(F);
    for (let k = 0; k < 4 && cotas.length && !PO.escenaCabe(F, Infinity); k++) {
      const v = fig.vista, dy = (v.y[1] - v.y[0]) * 0.14;
      fig.vista = { x: v.x, y: [v.y[0] - dy, v.y[1]] }; fig.alto = Math.round(fig.alto * 1.12);
      acomodarRotulos(F);
    }
    return F;
  }
  // Si un rótulo de lado pisa algo, se prueban otros lugares (el otro costado, más cerca de una punta, más o menos aire),
  // hasta que todos caben (como en Áreas poligonales).
  function acomodarRotulos(F) {
    const rs = F.ladosRot || [];
    if (!rs.length) return F;
    const ok = n => { F.ladosRot = rs.slice(0, n); const r = PO.escenaCabe(F, Infinity); F.ladosRot = rs; return r; };
    if (ok(rs.length)) return F;
    const P = Object.fromEntries(F.figura.puntos.map(q => [q.id, [q.x, q.y]]));
    const opciones = rs.map(r => {
      const p = P[r.de], q = P[r.a]; if (!p || !q) return [{}];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], nn = [-(q[1] - p[1]), q[0] - p[0]], out = [];
      const ens = [r.en === undefined ? 0.5 : r.en, 0.5, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85, 0.08, 0.92], dists = [r.dist === undefined ? 5 : r.dist, 3, 8, 12, 16, 22];
      for (const dist of dists) for (const ref of [r.ref, [m[0] + nn[0], m[1] + nn[1]], [m[0] - nn[0], m[1] - nn[1]]]) for (const en of ens)
        if (ref !== undefined) out.push({ ref, en, dist });
      const pp = PO.aPantalla(F, p), qq = PO.aPantalla(F, q), Lpx = Math.hypot(qq.x - pp.x, qq.y - pp.y) || 1, w = 8 * String(r.texto).length + 6;
      for (const e of [8, 14]) for (const en of [1 + (w / 2 + e) / Lpx, -(w / 2 + e) / Lpx]) for (const ref of [r.ref, [m[0] + nn[0], m[1] + nn[1]], [m[0] - nn[0], m[1] - nn[1]]])
        if (ref !== undefined) out.push({ ref, en, dist: -6 });
      return out;
    });
    const base = rs.map(r => Object.assign({}, r));
    const solo = (k, x) => { F.ladosRot = [Object.assign({}, rs[k], x)]; const r = PO.escenaCabe(F, Infinity); F.ladosRot = rs; return r; };
    opciones.forEach((os, k) => { opciones[k] = os.filter(x => solo(k, x)); });
    let pasos = 0;
    const prueba = k => { if (k === rs.length) return true; for (const x of opciones[k]) { if (++pasos > 20000) return false; Object.assign(rs[k], x); if (ok(k + 1) && prueba(k + 1)) return true; } Object.assign(rs[k], base[k]); return false; };
    if (!prueba(0)) rs.forEach((r, k) => Object.assign(r, base[k]));
    return F;
  }
  const lado = (de, a, texto, o = {}) => Object.assign({ de, a, texto, dist: 5 }, o);
  // Puntos de un arco de centro c y radio r, de «de» a «a» grados (antihorario), para regiones y curvas.
  const polar = (c, r, g) => [c[0] + r * Math.cos(g * PI / 180), c[1] + r * Math.sin(g * PI / 180)];
  const arcoPts = (c, r, de, a, paso = 4) => { const n = Math.max(2, Math.ceil(Math.abs(a - de) / paso)); return Array.from({ length: n + 1 }, (_, i) => polar(c, r, de + (a - de) * i / n)); };
  const sectorPts = (c, r, de, a) => [c].concat(arcoPts(c, r, de, a));
  // La corona (o el trapecio circular) de r a R entre «de» y «a»: el arco de afuera de ida y el de adentro de vuelta.
  const coronaPts = (c, r, R, de = 0, a = 360) => arcoPts(c, R, de, a).concat(arcoPts(c, r, a, de));

  // ---------- Una circunferencia sola (la usan los ejemplos de todas las ideas) ----------
  //   circulo(o): centro O en o.c (por defecto [0, 0]), radio o.r; o.rT: rótulo del radio (naranja), hacia o.ang grados;
  //   o.dT: rótulo de un diámetro horizontal (tinta); o.O: escribe la letra O; o.relleno: sombrea el círculo; o.mas:
  //   lo que se agrega (pts, segs, circs, arcs, regs, lados, angs); o.obj, o.vista, o.alto, o.alt.
  function circulo(o) {
    const c = o.c || [0, 0], r = o.r, ang = o.ang === undefined ? 35 : o.ang, mas = o.mas || {};
    const pts = Object.assign({ O: c }, mas.pts || {}), letra = Object.assign({ O: o.O ? 'O' : null }, mas.letra || {});
    const segs = [], lados = [];
    if (o.rT) { pts['~r'] = polar(c, r, ang); segs.push(['O', '~r', { color: o.rT === '?' ? undefined : 'o', grosor: 'variable' }]); lados.push(lado('O', '~r', o.rT, { color: o.rT === '?' ? undefined : 'o' })); }
    if (o.dT) { pts['~d1'] = [c[0] - r, c[1]]; pts['~d2'] = [c[0] + r, c[1]]; segs.push(['~d1', '~d2', { grosor: 'contorno' }]); lados.push(lado('~d1', '~d2', o.dT, { en: 0.28 })); }
    const k = o.margen || 1.3;
    return fc({ pts, letra, segs: segs.concat(mas.segs || []), circs: [{ centro: 'O', r, grosor: 'contorno', relleno: !!o.relleno }].concat(mas.circs || []), arcs: mas.arcs, regs: mas.regs, angs: mas.angs,
      lados: lados.concat(mas.lados || []), libres: mas.libres, obj: o.obj, vista: o.vista || { x: [c[0] - r * k * 1.25, c[0] + r * k * 1.25], y: [c[1] - r * k, c[1] + r * k] }, alto: o.alto || 200, alt: o.alt });
  }

  // ======================= Idea 1: la longitud de la circunferencia =======================
  // Objeto de la primera pantalla: una rueda de bicicleta sobre el piso (escena «circular», tipo «rueda»; dibujo de
  // prueba). Cambia: el diámetro de la rueda. · Permanece: que la rueda no resbala. · Progresa: lo que avanza en una
  // vuelta, desenrollado en el piso. · Se reserva: muchas vueltas y el radio en vez del diámetro (la predicción). · Debe
  // verse: lo que avanza dividido entre el diámetro da siempre el mismo número, unas 3,14 veces.
  //   rueda(o): la rueda de diámetro o.d (en cm del plano) apoyada en el piso (y = 0), con su centro en x = 0. o.dT:
  //   rótulo del diámetro (tinta); o.rT: rótulo del radio (naranja); o.vuelta: desenrolla una vuelta en el piso, con su
  //   rótulo o.LT; o.marca: [x, texto] una marca en el piso; o.vista, o.alto, o.alt.
  function rueda(o) {
    const d = o.d, r = d / 2, C = [0, r], L = PI * d;
    const pts = { O: C, '~p': [0, 0] }, segs = [], lados = [], libres = [];
    if (o.dT) { pts['~d1'] = [-r, r]; pts['~d2'] = [r, r]; segs.push(['~d1', '~d2', { grosor: 'contorno' }]); lados.push(lado('~d1', '~d2', o.dT, { ref: [0, 0], dist: 4, desde: o.dDesde })); }
    // El radio sube hacia la izquierda, y su rótulo va fuera de la rueda, junto a su punta (adentro chocaba con los rayos).
    if (o.rT) { pts['~r'] = polar(C, r, 135); segs.push(['O', '~r', { color: 'o', grosor: 'variable' }]); libres.push({ en: '~r', dir: 135, dist: 7, texto: o.rT, color: 'o' }); }
    if (o.vuelta) {
      pts['~v'] = [L, 0];
      segs.push(['~p', '~v', { grosor: 'variable', desde: o.vDesde }]);
      if (o.LT) lados.push(lado('~p', '~v', o.LT, { ref: [L / 2, r * 2], dist: 6, desde: o.vDesde }));
    }
    if (o.marca) { pts['~m1'] = [o.marca[0], -0.06 * (o.vista.y[1] - o.vista.y[0])]; pts['~m2'] = [o.marca[0], 0.06 * (o.vista.y[1] - o.vista.y[0])]; segs.push(['~m1', '~m2', { grosor: 'contorno' }]); libres.push({ en: '~m2', dir: 90, dist: 9, texto: o.marca[1] }); }
    return fc({ pts, letra: { O: null }, segs, circs: [{ centro: 'O', r, grosor: 'contorno' }], lados, libres: libres.length ? libres : undefined,
      obj: Object.assign({ tipo: 'rueda', rueda: { centro: 'O', r }, piso: 0 }, o.carretilla ? { carretilla: true } : {}), vista: o.vista, alto: o.alto || 170, alt: o.alt });
  }
  const VISTA_J1 = { x: [-45, 268], y: [-14, 88] };
  const ruedaJuego = d => rueda({ d, dT: `d = ${d} cm`, vuelta: true, marca: [200, '2 m'], vista: VISTA_J1, alto: 170,
    alt: `Una rueda de bicicleta de ${d} cm de diámetro sobre el piso; a su derecha, lo que avanza en una vuelta, desenrollado en el piso, y una marca a 2 m.` });
  // Entre dos lecturas, «;» (lector en frío del 3 dic: el «·» se leía como una multiplicación).
  const SEP = ';   ';
  const lecturaRueda = v => [`L ≈ ${f(PI * v.d)} cm${SEP}`, junto(`L ÷ d ≈ ${f(PI, 4)}`)];

  // Datos de la idea 1 (una línea cada uno; herramientas, no el paso hecho).
  const D_L = ['Longitud de la circunferencia: ', junto(['L = π · d = 2π · ', dO('r')])];
  const D_D = 'El diámetro es el doble del radio.';
  const D_VUELTA = 'Una rueda que no resbala avanza en cada vuelta lo que mide su borde.';
  const D_314 = 'π ≈ 3,14';
  const D_CM = '1 m = 100 cm';

  // Los 15 ejemplos (cuentas rehechas aparte: e13/geometria/cuentas.js, idea 1): 28π ≈ 87,96 cm; 26π ≈ 81,68 cm;
  // 60π ≈ 188,5 cm; 50 cm; 219,8 m; 14 000π cm ≈ 439,82 m; 60 cm; 0,5π + 1 ≈ 2,57 m; 50 cm; 50 y 100 vueltas;
  // 500 vueltas (C); 1 cm (A); 24π cm (E); 72π cm (B); 100 + 20π cm (D).
  const EJ1 = [];
  EJ1.push({ nivel: 1, titulo: 'El borde de una tapa',
    figura: figO(circulo({ r: 14, rT: '14 cm', O: true, alt: 'La tapa de una olla: un círculo de 14 cm de radio.' })),
    enunciado: 'La tapa de una olla es un círculo de 14 cm de radio. ¿Cuánto mide su borde?',
    datos: [D_L],
    solucion: [{ texto: 'El borde es la circunferencia entera. Con el radio, la longitud es 2π por el radio:', ecuacion: junto(['L = 2π · 14 = 28π ≈ ', dF('87,96 cm')]) }],
    respuesta: [junto('L = 28π ≈ '), dF('87,96 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Con el diámetro',
    figura: figO(circulo({ r: 13, dT: '26 cm', O: true, alt: 'Un plato redondo de 26 cm de diámetro.' })),
    enunciado: 'Un plato redondo tiene 26 cm de diámetro. ¿Cuánto mide su borde?',
    datos: [D_L],
    solucion: [{ texto: 'Con el diámetro no hace falta el radio: la longitud es π por el diámetro.', ecuacion: junto(['L = π · 26 = 26π ≈ ', dF('81,68 cm')]) }],
    respuesta: [junto('L = 26π ≈ '), dF('81,68 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Una vuelta de la rueda',
    enunciado: 'Una rueda de 60 cm de diámetro da una vuelta completa sin resbalar. ¿Cuánto avanza?',
    datos: [D_L, D_VUELTA],
    solucion: [{ texto: 'En una vuelta, la rueda apoya todo su borde en el piso, una sola vez:', ecuacion: junto(['L = π · 60 = 60π ≈ ', dF('188,5 cm')]) }],
    respuesta: [junto('L = 60π ≈ '), dF('188,5 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Del borde al diámetro',
    enunciado: 'El borde de un aro mide 50π cm. ¿Cuánto mide su diámetro?',
    datos: [D_L],
    solucion: [{ texto: 'El borde es π por el diámetro. El diámetro es lo que, por π, da 50π:', ecuacion: junto(['π · d = 50π', FL, 'd = ', dF('50 cm')]) }],
    respuesta: [junto('d = '), dF('50 cm')] });
  EJ1.push({ nivel: 1, titulo: 'Con π ≈ 3,14',
    enunciado: 'Una pista circular tiene 35 m de radio. Con π ≈ 3,14, ¿cuánto camina quien da una vuelta completa por su borde?',
    datos: [D_L, D_314],
    solucion: [{ texto: 'Una vuelta por el borde es la longitud de la circunferencia. Con π ≈ 3,14, como pide el enunciado:', ecuacion: junto(['L = 2 · 3,14 · 35 = ', dF('219,8 m')]) }],
    respuesta: [junto('L = '), dF('219,8 m')] });

  EJ1.push({ nivel: 2, titulo: 'Doscientas vueltas',
    enunciado: 'Una rueda de 70 cm de diámetro da 200 vueltas sin resbalar. ¿Cuántos metros avanza?',
    datos: [D_L, D_VUELTA, D_CM],
    solucion: [{ texto: 'En una vuelta avanza lo que mide su borde:', ecuacion: junto('L = π · 70 = 70π cm') },
      { texto: 'En 200 vueltas, 200 veces eso:', ecuacion: junto('200 · 70π = 14 000π ≈ 43 982,3 cm') },
      { texto: 'En metros, se divide entre 100:', ecuacion: junto(['43 982,3 ÷ 100 ≈ ', dF('439,82 m')]) }],
    respuesta: [junto('14 000π cm ≈ '), dF('439,82 m')] });
  EJ1.push({ nivel: 2, titulo: 'El diámetro desde las vueltas',
    enunciado: 'Un ciclista recorre 1 884 m y la rueda de su bicicleta da 1 000 vueltas sin resbalar. Con π ≈ 3,14, ¿cuál es el diámetro de la rueda?',
    datos: [D_L, D_VUELTA, D_314, D_CM],
    solucion: [{ texto: 'Lo que avanza en una vuelta es el recorrido entre las vueltas:', ecuacion: junto('1 884 ÷ 1 000 = 1,884 m') },
      { texto: 'En centímetros:', ecuacion: junto('1,884 m = 188,4 cm') },
      { texto: 'Eso es π por el diámetro:', ecuacion: junto(['3,14 · d = 188,4', FL, 'd = 188,4 ÷ 3,14 = ', dF('60 cm')]) }],
    respuesta: [junto('d = '), dF('60 cm')] });
  EJ1.push({ nivel: 2, titulo: 'El contorno de una ventana semicircular',
    figura: figO(fc({ pts: { O: [0, 0], A: [-5, 0], B: [5, 0] }, letra: { O: null, A: null, B: null }, segs: [['A', 'B', { grosor: 'contorno' }]], arcs: [{ centro: 'O', r: 5, de: 0, a: 180, grosor: 'contorno' }],
      regs: [{ puntos: sectorPts([0, 0], 5, 0, 180), opacidad: 0.08 }], lados: [lado('A', 'B', '1 m', { ref: [0, -3] })], vista: { x: [-7.5, 7.5], y: [-2.5, 6.5] }, alto: 160,
      alt: 'Una ventana con forma de semicírculo: su base recta mide 1 m.' })),
    enunciado: 'Una ventana tiene forma de semicírculo, con su base recta de 1 m. ¿Cuánto mide su contorno, el borde curvo más la base?',
    datos: [D_L],
    solucion: [{ texto: 'El borde curvo es la mitad de una circunferencia de 1 m de diámetro:', ecuacion: junto('π · 1 ÷ 2 = 0,5π') },
      { texto: 'Se le suma la base recta:', ecuacion: junto(['0,5π + 1 ≈ ', dF('2,57 m')]) }],
    respuesta: [junto('0,5π + 1 ≈ '), dF('2,57 m')] });
  EJ1.push({ nivel: 2, titulo: 'El grosor de un tronco',
    enunciado: 'Una cinta da una vuelta justa alrededor de un tronco redondo y mide 1,57 m. Con π ≈ 3,14, ¿cuál es el diámetro del tronco, en centímetros?',
    datos: [D_L, D_314, D_CM],
    solucion: [{ texto: 'La cinta mide el borde del tronco, que es π por el diámetro:', ecuacion: junto(['3,14 · d = 1,57', FL, 'd = 1,57 ÷ 3,14 = 0,5 m']) },
      { texto: 'En centímetros:', ecuacion: junto(['0,5 · 100 = ', dF('50 cm')]) }],
    respuesta: [junto('d = '), dF('50 cm')] });
  EJ1.push({ nivel: 2, titulo: 'Las ruedas de un triciclo',
    enunciado: 'La rueda de adelante de un triciclo mide 40 cm de diámetro y las de atrás, 20 cm. El triciclo avanza 20π m. ¿Cuántas vueltas da la rueda de adelante y cuántas una de atrás?',
    datos: [D_L, D_VUELTA, D_CM],
    solucion: [{ texto: 'Se pasa el recorrido a centímetros, como los diámetros:', ecuacion: junto('20π · 100 = 2 000π cm') },
      { texto: 'La rueda de adelante avanza 40π cm por vuelta; la de atrás, 20π cm:', ecuacion: junto(['2 000π ÷ 40π = 50', Y, '2 000π ÷ 20π = 100']) },
      { texto: 'Con la mitad de diámetro, la rueda chica avanza la mitad por vuelta y da el doble de vueltas.' }],
    respuesta: [dF('50 y 100 vueltas')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: C, A, E, B, D).
  EJ1.push({ nivel: 3, titulo: 'Un kilómetro y cien metros',
    enunciado: 'Las ruedas de una bicicleta miden 70 cm de diámetro. ¿Cuántas vueltas da cada rueda en un recorrido de 1,1 km, sin resbalar? Usa π ≈ 22/7.',
    alternativas: ['250', '1 000', '500', '50', '1 571'],
    datos: ['Longitud de la circunferencia: L = π · d', 'π ≈ 22/7', '1 km = 1 000 m y 1 m = 100 cm'],
    solucion: [{ texto: 'Una vuelta avanza π por el diámetro:', ecuacion: junto('22 ÷ 7 · 70 = 220 cm') },
      { texto: 'El recorrido, en centímetros, es 1 100 m por 100:', ecuacion: junto(['110 000 ÷ 220 = ', dF('500')]) },
      { texto: '250 toma los 70 cm como radio; 1 000 usa el radio, 35 cm, en vez del diámetro; 50 pasa 1,1 km a 11 000 cm, con un cero de menos; 1 571 divide 1 100 m entre 0,7 m, sin π.' }],
    respuesta: [dF('500 vueltas')] });
  EJ1.push({ nivel: 3, titulo: 'La cinta alrededor de la pelota',
    figura: figO(fc({ pts: { O: [0, 0], '~a': [5, 0], '~b': [6, 0] }, letra: { O: null }, circs: [{ centro: 'O', r: 5, grosor: 'contorno', relleno: true }, { centro: 'O', r: 6, grosor: 'contorno', discontinua: true }],
      segs: [['~a', '~b', { grosor: 'fino' }]], lados: [lado('~a', '~b', '?', { ref: [5.5, -3] })], vista: { x: [-9, 9], y: [-7.2, 7.2] }, alto: 190,
      alt: 'Una pelota con una cinta alrededor, separada lo mismo en todo su contorno; la separación lleva «?».' + NO_ESC })),
    enunciado: 'Una cinta rodea justa una pelota. Si la cinta se alarga 2π cm y se separa de la pelota lo mismo en todo su contorno, ¿a qué distancia queda de la pelota?',
    alternativas: ['1 cm', '2 cm', 'Depende del tamaño de la pelota', '2π cm', '0,5 cm'],
    datos: ['Longitud de la circunferencia: L = 2π · r', 'La cinta separada es una circunferencia con el mismo centro que la pelota.'],
    solucion: [{ texto: 'Si la pelota tiene radio r y la cinta queda a una distancia x, la cinta es una circunferencia de radio r + x:', ecuacion: junto('2π · (r + x) = 2π · r + 2π · x') },
      { texto: 'Lo que se alargó la cinta es la parte 2π · x, y eso es 2π:', ecuacion: junto(['2π · x = 2π', FL, 'x = ', dF('1 cm')]) },
      { texto: 'El radio de la pelota se cancela: la respuesta «Depende del tamaño de la pelota» no vale, porque da lo mismo una canica que la Tierra. 2 cm es lo que crece el diámetro, no la separación; 2π cm copia el alargue; 0,5 cm divide entre 4π.' }],
    respuesta: [junto('x = '), dF('1 cm')] });
  EJ1.push({ nivel: 3, titulo: 'Tres semicircunferencias',
    figura: figO(fc({ pts: { A: [-12, 0], B: [12, 0], M: [0, 0] }, letra: { M: null }, segs: [['A', 'B', { grosor: 'fino', discontinua: true }]],
      arcs: [{ centro: 'M', r: 12, de: 0, a: 180, grosor: 'variable' }, { centro: [-6, 0], r: 6, de: 180, a: 360, grosor: 'variable' }, { centro: [6, 0], r: 6, de: 180, a: 360, grosor: 'variable' }],
      lados: [lado('A', 'B', '24 cm', { ref: [0, 8], en: 0.5 })], vista: { x: [-16, 16], y: [-9, 15] }, alto: 210,
      alt: 'Un camino de tres semicircunferencias: una grande de diámetro AB, de 24 cm, por arriba, y dos chicas de 12 cm de diámetro por abajo.' })),
    enunciado: 'Un camino va de A a B por arriba, por una semicircunferencia de diámetro AB = 24 cm, y vuelve por abajo por dos semicircunferencias iguales, cuyos diámetros parten AB en dos mitades. ¿Cuánto mide el camino completo?',
    alternativas: ['12π cm', '18π cm', '36π cm', '48π cm', '24π cm'],
    datos: [D_L],
    solucion: [{ texto: 'La semicircunferencia grande, de diámetro 24 cm, es la mitad de π por 24:', ecuacion: junto('π · 24 ÷ 2 = 12π') },
      { texto: 'Cada chica tiene 12 cm de diámetro:', ecuacion: junto('π · 12 ÷ 2 = 6π') },
      { texto: 'El camino suma las tres:', ecuacion: junto(['12π + 6π + 6π = 24π ≈ ', dF('75,4 cm')]) },
      { texto: '12π cm es solo la grande; 18π cm le suma una sola chica; 36π cm toma la circunferencia grande entera; 48π cm usa cada diámetro como radio.' }],
    respuesta: [junto('24π cm ≈ '), dF('75,4 cm')] });
  EJ1.push({ nivel: 3, titulo: 'La punta del minutero',
    enunciado: 'El minutero de un reloj mide 12 cm. ¿Cuánto recorre su punta en 3 horas?',
    alternativas: ['24π cm', '72π cm', '36π cm', '144π cm', '432π cm²'],
    datos: [D_L, 'El minutero da una vuelta completa en una hora.'],
    solucion: [{ texto: 'La punta gira en una circunferencia de radio 12 cm, y en cada hora da una vuelta:', ecuacion: junto('L = 2π · 12 = 24π') },
      { texto: 'En 3 horas, 3 vueltas:', ecuacion: junto(['3 · 24π = 72π ≈ ', dF('226,19 cm')]) },
      { texto: '24π cm es una sola hora; 36π cm toma los 12 cm como diámetro; 144π cm usa 24 cm como radio; 432π cm² es el área que barre en 3 vueltas, y lo pedido es un largo.' }],
    respuesta: [junto('72π cm ≈ '), dF('226,19 cm')] });
  EJ1.push({ nivel: 3, titulo: 'La correa de dos poleas',
    figura: figO(fc({ pts: { O: [0, 0], Q: [50, 0], '~a': [0, 10], '~b': [50, 10], '~c': [0, -10], '~d': [50, -10], '~r': polar([0, 0], 10, 215) }, letra: { O: null, Q: null },
      segs: [['~a', '~b', { grosor: 'variable' }], ['~c', '~d', { grosor: 'variable' }], ['O', 'Q', { grosor: 'fino', discontinua: true }], ['O', '~r', { color: 'o', grosor: 'variable' }]],
      circs: [{ centro: 'O', r: 10, grosor: 'variable' }, { centro: 'Q', r: 10, grosor: 'variable' }], lados: [lado('O', 'Q', '50 cm', { ref: [25, 20], en: 0.5 }), lado('O', '~r', '10 cm', { color: 'o', ref: [-10, 10] })],
      vista: { x: [-16, 66], y: [-16, 16] }, alto: 160, alt: 'Una correa que rodea dos poleas iguales de 10 cm de radio, con sus centros a 50 cm; los tramos rectos van arriba y abajo.' })),
    enunciado: 'Una correa rodea dos poleas iguales de 10 cm de radio, cuyos centros están a 50 cm. Sus dos tramos rectos son tangentes a las dos poleas. ¿Cuánto mide la correa?',
    alternativas: ['100 + 10π cm', '50 + 20π cm', '100 + 40π cm', '100 + 20π cm', '120 + 20π cm'],
    datos: [D_L, 'Una tangente es perpendicular al radio en el punto de tangencia.'],
    solucion: [{ texto: 'Los dos tramos rectos son tangentes a escuadra con los radios, así que miden lo mismo que la distancia entre los centros:', ecuacion: junto('2 · 50 = 100') },
      { texto: 'En cada polea, la correa da media vuelta; las dos medias forman una vuelta entera:', ecuacion: junto('L = 2π · 10 = 20π') },
      { texto: 'La correa suma los dos tramos y la vuelta:', ecuacion: junto(['100 + 20π ≈ ', dF('162,83 cm')]) },
      { texto: '100 + 10π cm cuenta una sola media vuelta; 50 + 20π cm, un solo tramo recto; 100 + 40π cm usa 20 cm, el diámetro, como radio; 120 + 20π cm suma además los dos radios a los tramos.' }],
    respuesta: [junto('100 + 20π cm ≈ '), dF('162,83 cm')] });

  // ---------- Predice de la idea 1 ----------
  const PRED1 = 'La rueda de una carretilla tiene 20 cm de radio. Si da 50 vueltas sin resbalar, ¿cuánto avanza?';
  const VISTA_P1 = { x: [-26, 138], y: [-12, 60] };
  const MIRA1 = rueda({ d: 40, rT: 'r = 20 cm', dT: 'd = 40 cm', dDesde: 0, vuelta: true, vDesde: 1, LT: '40π cm', vista: VISTA_P1, alto: 170,
    alt: 'La rueda de la carretilla, de 20 cm de radio y 40 cm de diámetro; en el piso, lo que avanza en una vuelta, 40π cm.' });

  // «Así se resuelve» (tres tipos; otro contexto que «Ahora tú»): el radio desde la longitud, las vueltas con π ≈ 3,14 y el
  // contorno de un semicírculo.
  function resuelvePi(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const R = r.ent(12, 60), k = 2 * R;
      return {
        enunciado: `El borde de una pista circular mide ${k}π m. ¿Cuánto mide su radio?`,
        datos: [D_L],
        dibujo: figO(circulo({ r: 5, rT: 'r = ?', O: true, alt: `Una pista circular cuyo borde mide ${k}π m; su radio lleva «?».` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el radio r de la pista.' },
          { tipo: 'datos', texto: `El borde, la circunferencia entera, mide ${k}π m.` },
          { tipo: 'regla', texto: 'La longitud de la circunferencia es 2π por el radio.', ecuacion: junto(['L = 2π · ', dO('r')]) },
          { tipo: 'cuentas', texto: `El radio es lo que, por 2π, da ${k}π:`, ecuacion: junto([`2π · r = ${k}π`, FL, `r = ${k} ÷ 2 = `, dF(m_(R))]) },
          { tipo: 'sentido', texto: `Se comprueba: 2π · ${R} = ${k}π. Si saliera ${m_(k)}, sería el diámetro.` },
        ],
        respuesta: [junto('r = '), dF(m_(R))],
      };
    }
    if (t === 1) {
      const d = r.de([25, 40, 50, 60, 75, 80]), n = 50 * r.ent(2, 18), una = 3.14 * d, cmT = n * una, mT = cmT / 100;
      return {
        enunciado: `La rueda de un coche de juguete a pedal mide ${d} cm de diámetro y avanza ${f(mT)} m sin resbalar. Con π ≈ 3,14, ¿cuántas vueltas da?`,
        datos: [D_L, D_VUELTA, D_314, D_CM],
        dibujo: figO(rueda({ d, dT: `${d} cm`, vista: { x: [-d * 0.75, d * 0.75], y: [-d * 0.15, d * 1.12] }, alto: 160, alt: `Una rueda de ${d} cm de diámetro sobre el piso.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el número de vueltas n.' },
          { tipo: 'datos', texto: `La rueda tiene ${d} cm de diámetro y avanza ${f(mT)} m. π ≈ 3,14, como pide el enunciado.` },
          { tipo: 'regla', texto: 'En cada vuelta avanza lo que mide su borde: π por el diámetro.', ecuacion: junto('L = π · d') },
          { tipo: 'cuentas', texto: 'Una vuelta, y después cuántas caben en el recorrido, en centímetros:', ecuacion: junto([`L = 3,14 · ${d} = ${f(una)} cm`, FL, `${f(cmT)} ÷ ${f(una)} = `, dF(`${n}`)]) },
          { tipo: 'sentido', texto: `Se comprueba: ${n} vueltas de ${f(una)} cm dan ${f(cmT)} cm, que son ${f(mT)} m.` },
        ],
        respuesta: [junto('n = '), dF(`${n} vueltas`)],
      };
    }
    const R = 5 * r.ent(4, 16), k = R, tot = R * PI + 2 * R;
    return {
      enunciado: `Un espejo tiene forma de semicírculo de ${R} cm de radio. Se le pone un marco por todo su contorno: el borde curvo y la base recta. ¿Cuánto mide el marco?`,
      datos: [D_L, D_D],
      dibujo: figO(fc({ pts: { O: [0, 0], A: [-5, 0], B: [5, 0], '~r': polar([0, 0], 5, 60) }, letra: { O: null, A: null, B: null }, segs: [['A', 'B', { grosor: 'contorno' }], ['O', '~r', { color: 'o', grosor: 'variable' }]],
        arcs: [{ centro: 'O', r: 5, de: 0, a: 180, grosor: 'contorno' }], regs: [{ puntos: sectorPts([0, 0], 5, 0, 180), opacidad: 0.08 }], lados: [lado('O', '~r', `${R} cm`, { color: 'o', ref: [5, 0] })],
        vista: { x: [-7.5, 7.5], y: [-2, 6.5] }, alto: 160, alt: `Un espejo con forma de semicírculo de ${R} cm de radio.` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el contorno del semicírculo: el arco más la base.' },
        { tipo: 'datos', texto: `El radio mide ${cm(R)}; la base recta es un diámetro, de ${cm(2 * R)}.` },
        { tipo: 'regla', texto: 'El arco es la mitad de la circunferencia: la mitad de 2π por el radio.', ecuacion: junto(['L = 2π · ', dO('r')]) },
        { tipo: 'cuentas', texto: 'El arco y, después, el arco más la base:', ecuacion: junto([`2π · ${R} ÷ 2 = ${kp(k)}`, FL, `${kp(k)} + ${2 * R} ≈ `, dF(cm(r2(tot)))]) },
        { tipo: 'sentido', texto: `Sin la base saldría ${kp(k)} cm, unos ${f(R * PI)} cm: el marco también rodea el lado recto.` },
      ],
      respuesta: [junto(`${kp(k)} + ${2 * R} ≈ `), dF(cm(r2(tot)))],
    };
  }
  // «Ahora tú» de la idea 1. Tipos: con el radio, con el diámetro, las vueltas con π ≈ 3,14, el radio desde el borde y el
  // contorno de un cuarto de círculo (examen).
  function casoRadio1(r) {
    const R = r.ent(3, 40);
    return { pregunta: `Un plato redondo tiene ${R} cm de radio. ¿Cuánto mide su borde?`,
      datos: [D_L],
      opciones: ops({ valor: 2 * R * PI, texto: kpU(2 * R, 'cm') }, [
        { id: 'diam', valor: R * PI, texto: kpU(R, 'cm'), error: 'GE19', siFuera: `Usar π está bien, pero ${R} cm es el radio: π va por el diámetro, de ${2 * R} cm, o 2π por el radio.` },
        { id: 'doble', valor: 4 * R * PI, texto: kpU(4 * R, 'cm'), error: 'GE19', siFuera: `2π por el radio está bien, pero el radio es ${R} cm, no el doble: con ${2 * R} cm como radio, la circunferencia crece al doble.` },
        { id: 'area', valor: R * R * PI, texto: kpU(R * R, 'cm²'), error: 'GE4', siFuera: 'π por el radio al cuadrado es lo que cubre el plato por dentro, su área. El borde es un largo, en centímetros.' },
        { id: 'sinpi', valor: 2 * R, texto: cm(2 * R), error: 'GE-LAC1', siFuera: `${cm(2 * R)} es el diámetro, el ancho del plato. El borde da la vuelta y mide π veces eso.` },
      ], null),
      solucion: { texto: 'El borde es 2π por el radio.', ecuacion: junto([`L = 2π · ${R} = `, dF(kpU(2 * R, 'cm'))]) } };
  }
  function casoDiam1(r) {
    const d = 2 * r.ent(10, 45);
    return { pregunta: `Una rueda de ${d} cm de diámetro da una vuelta sin resbalar. ¿Cuánto avanza?`,
      datos: [D_L, D_VUELTA],
      opciones: ops({ valor: d * PI, texto: kpU(d, 'cm') }, [
        { id: 'doble', valor: 2 * d * PI, texto: kpU(2 * d, 'cm'), error: 'GE19', siFuera: `2π va con el radio. ${d} cm es el diámetro: con él va π solo.` },
        { id: 'mitad', valor: d / 2 * PI, texto: kpU(d / 2, 'cm'), error: 'GE19', siFuera: `π por ${d / 2} cm usa el radio; π va por el diámetro entero, ${d} cm.` },
        { id: 'diam', valor: d, texto: cm(d), error: 'GE-LAC1', siFuera: `${cm(d)} es el diámetro de la rueda, de lado a lado. En una vuelta apoya todo su borde, que mide π veces el diámetro.` },
      ], null),
      solucion: { texto: 'En una vuelta avanza su borde: π por el diámetro.', ecuacion: junto([`L = π · ${d} = `, dF(kpU(d, 'cm'))]) } };
  }
  function casoVueltas1(r) {
    const d = r.de([30, 40, 50, 60, 70]), n = 100 * r.ent(2, 9), m = n * 3.14 * d / 100;
    return { pregunta: `Una rueda de ${d} cm de diámetro da ${n} vueltas sin resbalar. Con π ≈ 3,14, ¿cuántos metros avanza?`,
      datos: [D_L, D_VUELTA, D_314, D_CM],
      opciones: ops(m, [
        { id: 'radio', valor: m / 2, error: 'GE19', siFuera: `Multiplicar por las ${n} vueltas está bien, pero π va por el diámetro, ${d} cm, no por el radio.` },
        { id: 'doble', valor: 2 * m, error: 'GE19', siFuera: `2 · 3,14 va con el radio; con el diámetro de ${d} cm va 3,14 solo.` },
        { id: 'sinpi', valor: n * d / 100, error: 'GE-LAC1', siFuera: `Multiplicar por las vueltas está bien, pero cada vuelta avanza el borde, unas 3,14 veces el diámetro, no ${d} cm.` },
      ], m_),
      solucion: { texto: 'Cada vuelta avanza π por el diámetro; se multiplica por las vueltas y se pasa a metros.', ecuacion: junto([`${n} · 3,14 · ${d} ÷ 100 = `, dF(m_(m))]) } };
  }
  function casoRadioL1(r) {
    const R = r.ent(4, 45), k = 2 * R;
    return { pregunta: `El borde de una tapa redonda mide ${k}π cm. ¿Cuánto mide su radio?`,
      datos: [D_L],
      opciones: ops(R, [
        { id: 'diam', valor: k, error: 'GE19', siFuera: `π por ${k} da el borde: ${k} cm es el diámetro. El radio es la mitad.` },
        { id: 'por2', valor: 2 * k, error: 'GE19', siFuera: 'Para despejar el radio se divide entre 2π, no se multiplica.' },
        { id: 'conpi', valor: k * PI / 2, texto: kpU(k / 2, 'cm'), error: 'GE-LAC1', siFuera: `Dividir entre 2 está bien, pero falta dividir entre π: ${k}π es π veces ${k}.` },
      ], cm),
      solucion: { texto: 'El borde es 2π por el radio.', ecuacion: junto([`2π · r = ${k}π`, FL, `r = ${k} ÷ 2 = `, dF(cm(R))]) } };
  }
  function casoCuarto1(r) {
    const R = 2 * r.ent(2, 15), k = R / 2, tot = k * PI + 2 * R;
    const tx = (a, b) => `${kp(a)} + ${f(b)} m`;
    return { pregunta: `Un jardín tiene forma de cuarto de círculo de ${R} m de radio. ¿Cuánto mide su contorno, el borde curvo más los dos bordes rectos?`,
      datos: [D_L],
      opciones: ops({ valor: tot, texto: tx(k, 2 * R) }, [
        { id: 'sinrad', valor: k * PI, texto: kpU(k, 'm'), error: 'GE-LAC4', siFuera: `${kp(k)} m es el borde curvo solo. El contorno también lleva los dos radios, de ${m_(R)} cada uno.` },
        { id: 'unrad', valor: k * PI + R, texto: tx(k, R), error: 'GE-LAC4', siFuera: 'El borde curvo está bien, pero los bordes rectos son dos radios, no uno.' },
        { id: 'media', valor: R * PI + 2 * R, texto: tx(R, 2 * R), error: 'GE-LAC4', siFuera: `Los dos radios están bien, pero el borde curvo es la cuarta parte de la circunferencia, no la mitad: ${kp(k)} m.` },
      ], null),
      solucion: { texto: 'El borde curvo es la cuarta parte de 2π por el radio; se le suman los dos radios.', ecuacion: junto([`2π · ${R} ÷ 4 + 2 · ${R} = `, dF(tx(k, 2 * R))]) } };
  }

  // ======================= En el mundo: el ciclocomputador cuenta vueltas (idea 1) =======================
  // CatEye, manual del ciclocomputador (tabla «Tire circumference»): la llanta 700×23C da 2 096 mm por vuelta. Números
  // propios en la pregunta (660 mm de diámetro), no los de Predice.
  const MUNDO_PI = {
    hecho: 'El velocímetro de una bicicleta cuenta vueltas de la rueda',
    parrafos: [
      'Muchos ciclistas llevan en el timón un ciclocomputador, un aparato pequeño que marca la velocidad y la distancia recorrida. Un imán pegado a un rayo pasa frente a un sensor una vez por vuelta, y el aparato cuenta esas vueltas.',
      ['Para pasar de vueltas a metros, el ciclista le escribe el largo del borde de su rueda, en milímetros. Para una llanta de carrera común, el manual de la marca CatEye da 2 096 mm por vuelta:',
        { linea: junto('2 096 mm · 1 000 ≈ 2,1 km') },
        'Con ese número escrito, cada mil vueltas de la rueda suman un poco más de dos kilómetros en la pantalla.'],
    ],
    figura: figO(rueda({ d: 667, vuelta: true, LT: '2 096 mm', vista: { x: [-420, 2200], y: [-110, 740] }, alto: 150,
      alt: 'Una rueda de bicicleta de carrera y, en el piso, lo que avanza en una vuelta: 2 096 mm.' })),
    pregunta: {
      texto: 'Un ciclista se equivoca y le escribe al aparato 660 mm, el diámetro de su rueda, en vez del largo de su borde. ¿Qué distancia marcará?',
      opciones: [
        { id: 'c', texto: 'Unas tres veces menos que la real', correcta: true },
        { id: 'igual', texto: 'La real: el diámetro también sirve', error: 'GE-LAC1',
          siFuera: 'El aparato multiplica las vueltas por lo que se le escribe. En cada vuelta la rueda avanza su borde, no su ancho.' },
        { id: 'mitad', texto: 'La mitad de la real', error: 'GE19',
          siFuera: 'El borde no es el doble del diámetro: es π veces el diámetro, un poco más de tres veces.' },
        { id: 'mas', texto: 'Más de la real', error: 'GE-LAC1',
          siFuera: 'El diámetro es más corto que el borde. Con un número más chico por vuelta, el aparato marca menos.' },
      ],
      porque: 'El borde mide π veces el diámetro, unos 2 073 mm. Con 660 mm, cada vuelta cuenta poco más de la tercera parte de lo que avanza la rueda.',
    },
    fuente: 'CatEye, manual del ciclocomputador, tabla de circunferencia de llantas (700×23C: 2 096 mm).',
  };

  const ideaPi = {
    id: 'pi',
    titulo: 'Longitud de la circunferencia',
    pregunta: '¿Cuánto avanza una rueda en una vuelta?',
    temas: ['Número pi y longitud de la circunferencia'],
    pieza: GO,
    aprendizaje: 'El borde de cualquier circunferencia mide π veces su diámetro, unas 3,14 veces; una rueda que no resbala avanza eso en cada vuelta.',
    actividad: 'Cambiar el diámetro de una rueda y comparar lo que avanza en una vuelta.',
    // Lee: la rueda, el borde y el diámetro, y el nombre de π. No dice cuánto vale π (lo da el juego).
    lee: {
      tarjetas: [
        { titulo: 'Una rueda de bicicleta', texto: 'El borde de una rueda de bicicleta es una circunferencia, y la barra recta que la cruza por el centro es su diámetro. Cuando la rueda da una vuelta sin resbalar, todo su borde se apoya en el piso, una sola vez.',
          pieza: GO, dibujo: figO(rueda({ d: 50, dT: 'd = 50 cm', vista: { x: [-40, 40], y: [-6, 56] }, alto: 160, alt: 'Una rueda de bicicleta de 50 cm de diámetro, apoyada en el piso.' })) },
        { titulo: 'El largo del borde', texto: 'Lo que mide el borde entero se llama longitud de la circunferencia, y se escribe L. Es lo que avanza la rueda en una vuelta: el borde, desenrollado en el piso, queda recto.' },
        { titulo: 'Un número con nombre', texto: 'Al dividir la longitud entre el diámetro sale un número que tiene nombre propio: se llama pi y se escribe π. Al jugar, mira qué valor toma con cada rueda.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el diámetro de la rueda. Mira cuánto avanza en una vuelta y compara ese largo con la marca de 2 m del piso.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GO,
      consigna: 'Una rueda de bicicleta da una vuelta sin resbalar; en el piso queda marcado lo que avanzó.',
      mision: { texto: 'Agranda la rueda hasta que una vuelta pase de 2 m, con la más chica posible.', logrado: v => PI * v.d > 200 && PI * (v.d - 5) <= 200,
        bien: 'Listo: con 65 cm, una vuelta pasa de 2 m; con 60 cm no llegaba.' },
      voz: 'Cambia el diámetro y mira cuánto avanza en una vuelta.',
      leyenda: [
        { s: 'd', t: 'el diámetro de la rueda' },
        { s: 'L', t: 'lo que avanza la rueda en una vuelta' },
      ],
      controles: [{ id: 'd', etiqueta: 'diámetro de la rueda', min: 40, max: 80, paso: 5, inicio: 50, unidad: 'cm', decimales: 0 }],
      dibujo: v => ({ datos: ruedaJuego(v.d), estado: {} }),
      lectura: lecturaRueda,
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['El radio de la rueda mide 20 cm.', 'La rueda da 50 vueltas sin resbalar.', 'π vale unos 3,14.', 'Un metro tiene 100 cm.'],
      voz: 'En el juego viste una vuelta. ¿Y con el radio y 50 vueltas?',
      opciones: [
        { id: 'c', texto: '≈ 62,8 m', correcta: true },
        { id: 'radio', texto: '≈ 31,4 m', error: 'GE19', siFuera: 'Multiplicar por las 50 vueltas está bien, pero π va por el diámetro, que es el doble del radio: 40 cm, no 20 cm.' },
        { id: 'diam', texto: '20 m', error: 'GE-LAC1', siFuera: 'Una vuelta no avanza el diámetro, 40 cm: avanza el borde entero, π veces el diámetro.' },
        { id: 'doble', texto: '≈ 125,6 m', error: 'GE19', siFuera: 'El diámetro de 40 cm está bien, pero con el diámetro va π solo: 2π va con el radio.' },
      ],
      dibujo: figO(rueda({ d: 40, rT: '20 cm', carretilla: true, vista: { x: [-32, 82], y: [-6, 60] }, alto: 170, alt: 'La rueda de la carretilla, de 20 cm de radio, apoyada en el piso.' })),
      revelar: figO(rueda({ d: 40, rT: '20 cm', carretilla: true, vuelta: true, LT: 'una vuelta ≈ 125,6 cm', vista: VISTA_P1, alto: 170, alt: 'La misma rueda y, en el piso, lo que avanza en una vuelta: π por 40 cm, unos 125,6 cm.' })),
      coincide: 'Coincide: cada vuelta avanza π por 40 cm, y 50 vueltas, unos 62,8 m.',
      noCoincide: 'Revisemos: el diámetro es 40 cm, y una vuelta avanza 40π cm. Por 50 son 2 000π cm, unos 62,8 m.',
    },
    mira: {
      haz: ['Da una vuelta', 'Da 50 vueltas', 'Pásalo a metros'],
      pieza: GO,
      datos: MIRA1,
      voz: 'Una vuelta avanza el borde: π por el diámetro.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El radio mide 20 cm, y el diámetro es el doble:', ecuacion: junto([dO('r'), ' = 20 cm', FL, 'd = 2 · 20 = 40 cm']) },
        { estado: { corte: 1 }, texto: 'En una vuelta, la rueda apoya todo su borde: avanza π por el diámetro.', ecuacion: junto('L = π · 40 = 40π ≈ 125,66 cm') },
        { estado: { corte: 1 }, texto: 'En 50 vueltas avanza 50 veces eso:', ecuacion: junto('50 · 40π = 2 000π ≈ 6 283,19 cm') },
        { estado: { corte: 1 }, texto: 'En metros, se divide entre 100:', ecuacion: junto('2 000π ÷ 100 = 20π ≈ 62,83 m') },
      ],
    },
    regla: {
      texto: 'Toda circunferencia mide π veces su diámetro, sea grande o chica. Como el diámetro son dos radios, también mide 2π por el radio. π no es 3 ni 3,14: tiene infinitas cifras decimales, y 3,14 es solo una aproximación. Una rueda que no resbala avanza su longitud en cada vuelta.',
      ecuacion: [junto(['L = π · d']), RL, junto(['L = 2π · ', dO('r')])],
      condicion: 'd y L están en la misma unidad, y L es la circunferencia entera; la rueda no resbala para que avance L por vuelta.',
      voz: 'Una vuelta mide π veces el diámetro.',
      dibujo: figO(rueda({ d: 50, rT: 'r', dT: 'd', vuelta: true, LT: 'L', vista: { x: [-40, 172], y: [-12, 60] }, alto: 170,
        alt: 'Una rueda con su radio r y su diámetro d; en el piso, lo que avanza en una vuelta, L.' })),
    },
    mundo: MUNDO_PI,
    resuelve: { pieza: GO, generar: resuelvePi },
    ahoraTu: {
      pieza: GO,
      voz: 'Mira si te dan el radio o el diámetro.',
      generar(s) { return conCuatro([casoRadio1, casoDiam1, casoVueltas1, casoRadioL1, casoCuarto1][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: el área del círculo =======================
  // Objeto de la primera pantalla: una torta redonda en su plato, cortada en tajadas que se ponen en fila (escena
  // «circular», tipo «torta»; dibujo de prueba). Cambia: el número de tajadas. · Permanece: el radio de 10 cm. ·
  // Progresa: la fila se parece cada vez más a un rectángulo. · Se reserva: el radio doble (la predicción). · Debe verse:
  // la base de la fila se acerca a πr (media circunferencia) y su altura, a r.
  //   torta(n, o): la torta de radio 10 (cm del plano) con centro TC, en n tajadas; debajo, las n tajadas en fila,
  //   alternando la punta arriba y abajo. o.rT: rótulo del radio; o.base, o.alt0: rótulos de la base y la altura de la
  //   fila; o.alt.
  const RT = 10, TC = [16, 27];
  const filaDe = n => { const al = 360 / n, w = 2 * RT * Math.sin(al / 2 * PI / 180), h = RT * Math.cos(al / 2 * PI / 180); return { al, w, h, base: n * w / 2, x0: 16 - (n + 1) * w / 4 }; };
  function torta(n, o = {}) {
    const F = filaDe(n), pts = { O: TC }, segs = [], regs = [], libres = [];
    for (let k = 0; k < n; k++) {
      const a = 90 + k * F.al;
      // Los cortes son el borde de cada tajada (no un trazo aparte): así el rótulo del radio no choca con ellos.
      regs.push({ puntos: sectorPts(TC, RT, a, a + F.al), opacidad: k % 2 ? 0.2 : 0.07, sinBorde: false });
      // En la fila: la tajada k, con la punta arriba (k par) o abajo (k impar); la misma sombra que en la torta.
      const cx = F.x0 + k * F.w / 2 + F.w / 2;
      const ap0 = k % 2 ? [cx, 0] : [cx, F.h], de = k % 2 ? 90 - F.al / 2 : 270 - F.al / 2;
      regs.push({ puntos: sectorPts(ap0, RT, de, de + F.al), opacidad: k % 2 ? 0.2 : 0.07, sinBorde: false });
    }
    const lados = [];
    // El radio va hacia la izquierda, y su letra, fuera de la torta, junto a su punta.
    if (o.rT) { pts['~r'] = [TC[0] - RT, TC[1]]; segs.push(['O', '~r', { color: 'o', grosor: 'variable' }]); libres.push({ en: '~r', dir: 180, dist: 9, texto: o.rT, color: 'o' }); }
    if (o.base) { pts['~b1'] = [F.x0 + F.w / 2, F.h]; pts['~b2'] = [F.x0 + F.w / 2 + F.base, F.h]; lados.push(lado('~b1', '~b2', o.base, { ref: [16, 0], dist: -2 })); }
    if (o.alt0) { const x = F.x0 + (n + 1) * F.w / 2 + 1.2; pts['~h1'] = [x, 0]; pts['~h2'] = [x, F.h]; segs.push(['~h1', '~h2', { grosor: 'fino', discontinua: true }]); lados.push(lado('~h1', '~h2', o.alt0, { color: o.altC, ref: [0, F.h / 2] })); }
    return fc({ pts, letra: { O: null }, segs, regs, circs: [{ centro: 'O', r: RT, grosor: 'contorno' }], lados, libres: libres.length ? libres : undefined, obj: { tipo: 'torta', plato: { centro: 'O', r: 11.6 } },
      vista: o.vista || { x: [-5, 37], y: [-4, 39.5] }, alto: o.alto || 300, alt: o.alt || `Una torta redonda de 10 cm de radio cortada en ${n} tajadas; debajo, las mismas tajadas en fila, con las puntas alternadas arriba y abajo.` });
  }
  const lecturaTorta = v => { const F = filaDe(v.n); return [`base ≈ ${f(F.base)} cm${SEP}`, 'π · ', dO('r'), ` ≈ ${f(PI * RT)} cm${SEP}altura ≈ ${f(F.h)} cm`]; };

  const D_S = ['Área del círculo: ', junto(['S = π · ', sup2(dO('r'))])];
  const D_SD = ['Con el diámetro: ', junto(['S = π · ', sup2('d'), ' ÷ 4'])];

  // Los 15 ejemplos (cuentas rehechas aparte, idea 2): 49π ≈ 153,94 cm²; 400π ≈ 1 256,64 cm²; 2 826 m²; 9 cm; 9 veces;
  // 100π ≈ 314,16 cm²; 162π ≈ 508,94 cm²; 16π ≈ 50,27 m²; 8 m; 1,44 − 0,25π ≈ 0,65 m²; 125 % (B); 33 cm² (D);
  // 100π cm² (A); 2 cm (E); 5 cm (C).
  const EJ2 = [];
  EJ2.push({ nivel: 1, titulo: 'Una tapa redonda',
    figura: figO(circulo({ r: 7, rT: '7 cm', O: true, relleno: true, alt: 'Una tapa redonda de 7 cm de radio.' })),
    enunciado: 'Una tapa redonda tiene 7 cm de radio. ¿Cuánto mide su área?',
    datos: [D_S],
    solucion: [{ texto: 'El área es π por el radio al cuadrado:', ecuacion: junto(['S = π · 7² = 49π ≈ ', dF('153,94 cm²')]) }],
    respuesta: [junto('S = 49π ≈ '), dF('153,94 cm²')] });
  EJ2.push({ nivel: 1, titulo: 'Un espejo con su diámetro',
    figura: figO(circulo({ r: 20, dT: '40 cm', O: true, relleno: true, alt: 'Un espejo redondo de 40 cm de diámetro.' })),
    enunciado: 'Un espejo redondo tiene 40 cm de diámetro. ¿Cuánto vidrio tiene?',
    datos: [D_S, D_D],
    solucion: [{ texto: 'El radio es la mitad del diámetro, 20 cm. Con él:', ecuacion: junto(['S = π · 20² = 400π ≈ ', dF('1 256,64 cm²')]) }],
    respuesta: [junto('S = 400π ≈ '), dF('1 256,64 cm²')] });
  EJ2.push({ nivel: 1, titulo: 'Una plaza redonda',
    enunciado: 'Una plaza circular tiene 30 m de radio. Con π ≈ 3,14, ¿cuánto mide su área?',
    datos: [D_S, D_314],
    solucion: [{ texto: 'Primero el radio al cuadrado, y después por 3,14:', ecuacion: junto(['S = 3,14 · 900 = ', dF('2 826 m²')]) }],
    respuesta: [junto('S = '), dF('2 826 m²')] });
  EJ2.push({ nivel: 1, titulo: 'Del área al radio',
    enunciado: 'Un círculo mide 81π cm². ¿Cuánto mide su radio?',
    datos: [D_S],
    solucion: [{ texto: 'π por el radio al cuadrado es 81π. El radio al cuadrado es 81, y el radio, el número que por sí mismo da 81:', ecuacion: junto(['r² = 81', FL, 'r = ', dF('9 cm')]) }],
    respuesta: [junto('r = '), dF('9 cm')] });
  EJ2.push({ nivel: 1, titulo: 'Dos galletas',
    enunciado: 'Dos galletas redondas tienen el mismo grosor: una tiene 2 cm de radio y la otra, 6 cm. ¿Cuántas veces cubre la grande lo que cubre la chica?',
    datos: [D_S],
    solucion: [{ texto: 'Las dos áreas:', ecuacion: junto(['π · 2² = 4π', Y, 'π · 6² = 36π']) },
      { texto: 'Se divide la grande entre la chica:', ecuacion: junto(['36π ÷ 4π = ', dF('9')]) },
      { texto: 'El radio es 3 veces más grande, y el área, 3 · 3 = 9 veces.' }],
    respuesta: [dF('9 veces')] });

  EJ2.push({ nivel: 2, titulo: 'Del borde al área',
    enunciado: 'El borde de un círculo mide 20π cm. ¿Cuánto mide su área?',
    datos: [D_L, D_S],
    solucion: [{ texto: 'Primero el radio, desde la longitud:', ecuacion: junto(['2π · r = 20π', FL, 'r = 10']) },
      { texto: 'Con el radio, el área:', ecuacion: junto(['S = π · 10² = 100π ≈ ', dF('314,16 cm²')]) }],
    respuesta: [junto('S = 100π ≈ '), dF('314,16 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'Media pizza',
    figura: figO(fc({ pts: { O: [0, 0], A: [-9, 0], B: [9, 0] }, letra: { O: null, A: null, B: null }, segs: [['A', 'B', { grosor: 'contorno' }]], arcs: [{ centro: 'O', r: 9, de: 0, a: 180, grosor: 'contorno' }],
      regs: [{ puntos: sectorPts([0, 0], 9, 0, 180), opacidad: 0.12 }], lados: [lado('A', 'B', '36 cm', { ref: [0, -4] })], vista: { x: [-13, 13], y: [-4, 11] }, alto: 160,
      alt: 'Media pizza: un semicírculo cuyo corte recto mide 36 cm.' })),
    enunciado: 'Una pizza de 36 cm de diámetro se corta por la mitad. ¿Cuánto mide el área de una de las mitades?',
    datos: [D_S],
    solucion: [{ texto: 'El radio es 18 cm. La pizza entera:', ecuacion: junto('π · 18² = 324π') },
      { texto: 'La mitad:', ecuacion: junto(['324π ÷ 2 = 162π ≈ ', dF('508,94 cm²')]) }],
    respuesta: [junto('S = 162π ≈ '), dF('508,94 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'Un jardín en la esquina',
    figura: figO(fc({ pts: { O: [0, 0], A: [8, 0], B: [0, 8] }, letra: { O: null, A: null, B: null }, segs: [['O', 'A', { color: 'o', grosor: 'variable' }], ['O', 'B', { grosor: 'contorno' }]],
      arcs: [{ centro: 'O', r: 8, de: 0, a: 90, grosor: 'contorno' }], regs: [{ puntos: sectorPts([0, 0], 8, 0, 90), opacidad: 0.12 }], angs: [{ en: 'O', de: 'A', a: 'B', radio: 9 }],
      lados: [lado('O', 'A', '8 m', { color: 'o', ref: [4, -4] })], vista: { x: [-3, 11], y: [-3.2, 10] }, alto: 180,
      alt: 'Un jardín con forma de cuarto de círculo de 8 m de radio, en la esquina recta de un patio.' })),
    enunciado: 'Un jardín ocupa la esquina recta de un patio y tiene forma de cuarto de círculo de 8 m de radio. ¿Cuánto mide su área?',
    datos: [D_S],
    solucion: [{ texto: 'Es la cuarta parte de un círculo de 8 m de radio:', ecuacion: junto(['π · 8² ÷ 4 = 64π ÷ 4 = 16π ≈ ', dF('50,27 m²')]) }],
    respuesta: [junto('S = 16π ≈ '), dF('50,27 m²')] });
  EJ2.push({ nivel: 2, titulo: 'Del área al diámetro',
    enunciado: 'Un círculo mide 50,24 m². Con π ≈ 3,14, ¿cuánto mide su diámetro?',
    datos: [D_S, D_314, D_D],
    solucion: [{ texto: 'El radio al cuadrado es el área entre π:', ecuacion: junto(['r² = 50,24 ÷ 3,14 = 16', FL, 'r = 4']) },
      { texto: 'El diámetro es el doble del radio:', ecuacion: junto(['d = 2 · 4 = ', dF('8 m')]) }],
    respuesta: [junto('d = '), dF('8 m')] });
  EJ2.push({ nivel: 2, titulo: 'Lo que cuelga del mantel',
    figura: figO(fc({ pts: { O: [0, 0], A: [-6, -6], B: [6, -6], C: [6, 6], D: [-6, 6], '~d1': [-5, 0], '~d2': [5, 0] }, letra: { O: null, A: null, B: null, C: null, D: null },
      segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }], ['~d1', '~d2', { grosor: 'fino', discontinua: true }]],
      circs: [{ centro: 'O', r: 5, grosor: 'contorno' }], regs: [{ puntos: [[-6, -6], [6, -6], [6, 6], [-6, 6]].concat(arcoPts([0, 0], 5, 450, 90)), opacidad: 0.14 }],
      lados: [lado('A', 'B', '1,2 m', { ref: [0, 0] }), lado('~d1', '~d2', '1 m', { ref: [0, 4] })], vista: { x: [-9, 9], y: [-9.5, 8] }, alto: 210,
      alt: 'Un mantel cuadrado de 1,2 m de lado sobre una mesa redonda de 1 m de diámetro; la tela que queda fuera de la mesa está sombreada.' })),
    enunciado: 'Un mantel cuadrado de 1,2 m de lado se pone centrado sobre una mesa redonda de 1 m de diámetro. ¿Cuánta tela queda fuera de la mesa?',
    datos: [D_S, 'Área de un cuadrado de lado a: S = a²'],
    solucion: [{ texto: 'El mantel entero y la mesa, de 0,5 m de radio:', ecuacion: junto(['1,2² = 1,44', Y, 'π · 0,5² = 0,25π']) },
      { texto: 'Lo que queda fuera es la resta:', ecuacion: junto(['1,44 − 0,25π ≈ ', dF('0,65 m²')]) }],
    respuesta: [junto('1,44 − 0,25π ≈ '), dF('0,65 m²')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: B, D, A, E, C).
  EJ2.push({ nivel: 3, titulo: 'El radio crece la mitad',
    enunciado: 'Si el radio de un círculo aumenta en 50 %, ¿en qué porcentaje aumenta su área?',
    alternativas: ['50 %', '125 %', '225 %', '100 %', '25 %'],
    datos: [D_S],
    solucion: [{ texto: 'El radio nuevo es 1,5 veces el de antes. El área va con el radio al cuadrado:', ecuacion: junto('1,5² = 2,25') },
      { texto: 'El área nueva es 2,25 veces la de antes, 225 % de ella. Lo que aumentó es la diferencia con 100 %:', ecuacion: junto(['225 − 100 = ', dF('125')]) },
      { texto: '50 % copia el aumento del radio; 225 % es el área nueva, no lo que aumentó; 100 % duplica el 50 %; 25 % eleva al cuadrado solo el aumento, 0,5².' }],
    respuesta: [dF('125 %')] });
  EJ2.push({ nivel: 3, titulo: 'El mismo alambre',
    enunciado: 'Con un alambre de 44 cm se forma una circunferencia; después, con el mismo alambre, un cuadrado. ¿Cuántos centímetros cuadrados más encierra la circunferencia? Usa π ≈ 22/7.',
    alternativas: ['121 cm²', '154 cm²', '44 cm²', '33 cm²', '0 cm²'],
    datos: [D_L, D_S, 'π ≈ 22/7', 'Área de un cuadrado de lado a: S = a²'],
    solucion: [{ texto: 'La circunferencia de 44 cm tiene radio 7 cm, porque 2 · 22/7 · 7 da 44. Su área:', ecuacion: junto('S = 22 ÷ 7 · 7² = 154') },
      { texto: 'El cuadrado de 44 cm de contorno tiene lados de 11 cm:', ecuacion: junto('11² = 121') },
      { texto: 'La diferencia:', ecuacion: junto(['154 − 121 = ', dF('33')]) },
      { texto: '121 cm² es el cuadrado solo; 154 cm², el círculo solo; 44 cm² es el largo del alambre, no un área; 0 cm² supone que con el mismo contorno se encierra lo mismo, y no es así.' }],
    respuesta: [dF('33 cm²')] });
  EJ2.push({ nivel: 3, titulo: 'Cuatro círculos en un cuadrado',
    figura: figO(fc({ pts: { A: [0, 0], B: [20, 0], C: [20, 20], D: [0, 20] }, letra: { A: null, B: null, C: null, D: null },
      segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }]],
      circs: [[5, 5], [15, 5], [5, 15], [15, 15]].map(c => ({ centro: c, r: 5, grosor: 'contorno', relleno: true })), lados: [lado('A', 'B', '20 cm', { ref: [10, 10] })],
      vista: { x: [-4, 24], y: [-6, 23] }, alto: 220, alt: 'Un cuadrado de 20 cm de lado con cuatro círculos iguales adentro, en dos filas de dos, que se tocan entre sí y tocan los lados.' })),
    enunciado: 'En un cuadrado de 20 cm de lado caben justo cuatro círculos iguales, en dos filas de dos: se tocan entre sí y tocan los lados. ¿Cuánto suman sus áreas?',
    alternativas: ['100π cm²', '400π cm²', '25π cm²', '400 − 100π cm²', '40π cm²'],
    datos: [D_S],
    solucion: [{ texto: 'Dos diámetros llenan un lado: cada diámetro mide 10 cm, y cada radio, 5 cm. Un círculo:', ecuacion: junto('π · 5² = 25π') },
      { texto: 'Los cuatro:', ecuacion: junto(['4 · 25π = 100π ≈ ', dF('314,16 cm²')]) },
      { texto: '400π cm² usa 20 cm como diámetro de cada uno; 25π cm² es un solo círculo; 400 − 100π cm² es lo que queda libre en el cuadrado; 40π cm² suma los cuatro bordes, que son largos.' }],
    respuesta: [junto('100π cm² ≈ '), dF('314,16 cm²')] });
  EJ2.push({ nivel: 3, titulo: 'El mismo número',
    enunciado: 'En un círculo, el número de centímetros cuadrados de su área es igual al número de centímetros de su longitud. ¿Cuánto mide su radio?',
    alternativas: ['1 cm', 'π cm', '4 cm', '0,5 cm', '2 cm'],
    datos: [D_L, D_S],
    solucion: [{ texto: 'Se igualan los dos números:', ecuacion: junto(['π · ', sup2(dO('r')), ' = 2π · ', dO('r')]) },
      { texto: 'Se divide entre π · r, que no es cero:', ecuacion: junto([dO('r'), ' = ', dF('2 cm')]) },
      { texto: 'Se comprueba: el área es 4π y el borde, 4π. Con 1 cm no son iguales: π y 2π. π cm deja π en el radio, aunque se cancela. 4 cm es el diámetro, no el radio. 0,5 cm despeja al revés, 1 ÷ 2.' }],
    respuesta: [junto('r = '), dF('2 cm')] });
  EJ2.push({ nivel: 3, titulo: 'Juntar dos círculos',
    enunciado: 'Dos círculos tienen 3 cm y 4 cm de radio. ¿Cuál es el radio de un círculo cuya área es la suma de las áreas de los dos?',
    alternativas: ['7 cm', '12 cm', '5 cm', '25 cm', '3,5 cm'],
    datos: [D_S],
    solucion: [{ texto: 'La suma de las áreas:', ecuacion: junto('π · 3² + π · 4² = 9π + 16π = 25π') },
      { texto: 'El círculo nuevo cumple π · r² = 25π:', ecuacion: junto(['r² = 25', FL, 'r = ', dF('5 cm')]) },
      { texto: '7 cm suma los radios, y daría 49π; 12 cm los multiplica; 25 cm es el radio al cuadrado, sin sacar la raíz; 3,5 cm es el promedio de los radios.' }],
    respuesta: [junto('r = '), dF('5 cm')] });

  // ---------- Predice de la idea 2 ----------
  const PRED2 = 'Dos tortas redondas tienen el mismo alto. La chica tiene 10 cm de radio, y la grande, 20 cm. ¿Cuántas veces cubre la grande lo que cubre la chica?';
  const dosTortas = (o = {}) => fc({ pts: { P: [-21, -10], Q: [12, 0], '~a': [-21, 0], '~b': polar([12, 0], 20, 40) }, letra: { P: null, Q: null },
    segs: [['P', '~a', { color: 'o', grosor: 'variable', desde: o.desde }], ['Q', '~b', { color: 'o', grosor: 'variable', desde: o.desde }]],
    circs: [{ centro: 'P', r: 10, grosor: 'contorno', relleno: true }, { centro: 'Q', r: 20, grosor: 'contorno', relleno: true }],
    lados: (o.lados || [lado('P', '~a', '10 cm', { color: 'o', ref: [-10, -10] }), lado('Q', '~b', '20 cm', { color: 'o', ref: [12, -20] })]).concat(o.mas || []),
    obj: { tipo: 'torta', plato: [{ centro: 'P', r: 11.6 }, { centro: 'Q', r: 22.4 }] }, vista: { x: [-35, 36], y: [-24, 25] }, alto: 220,
    alt: o.alt || 'Dos tortas redondas del mismo alto, cada una en su plato: la chica de 10 cm de radio y la grande de 20 cm.' });
  const MIRA2 = dosTortas({ alt: 'Las dos tortas, de 10 cm y 20 cm de radio, con sus radios marcados.' });

  // «Así se resuelve» (tres tipos): el mantel que cuelga, la ventana de medio círculo y el diámetro desde el área.
  function resuelveArea(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const d = r.de([80, 100, 120, 140]), c = r.de([10, 15, 20, 25]), R = d / 2 + c, k = R * R;
      return {
        enunciado: `Una mesa redonda tiene ${d} cm de diámetro, y su mantel redondo cuelga ${c} cm por todo el borde. ¿Cuánta tela tiene el mantel?`,
        datos: [D_S, D_D],
        dibujo: figO(circulo({ r: 6, O: true, relleno: true, mas: { circs: [{ centro: [0, 0], r: 4.6, grosor: 'contorno', discontinua: true }], pts: { '~a': [4.6, 0], '~b': [6, 0], '~c': [-4.6, 0] },
          segs: [['~c', '~a', { grosor: 'fino' }], ['~a', '~b', { grosor: 'variable' }]], lados: [lado('~c', '~a', `${d} cm`, { ref: [0, 3] }), lado('~a', '~b', `${c} cm`, { ref: [5.3, -3] })] },
          alt: `Un mantel redondo sobre una mesa redonda de ${d} cm de diámetro (punteada); el mantel sobresale ${c} cm por todo el borde.` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área S del mantel.' },
          { tipo: 'datos', texto: `La mesa tiene ${cm(d)} de diámetro, o sea ${cm(d / 2)} de radio, y el mantel la pasa ${cm(c)} por todo el borde.` },
          { tipo: 'regla', texto: 'El mantel es un círculo con el mismo centro que la mesa. Su área es π por su radio al cuadrado.', ecuacion: junto(['S = π · ', sup2(dO('r'))]) },
          { tipo: 'cuentas', texto: 'El radio del mantel y su área:', ecuacion: junto([`r = ${d / 2} + ${c} = ${R}`, FL, `S = π · ${R}² = ${kp(k)} ≈ `, dF(cm2(r2(k * PI)))]) },
          { tipo: 'sentido', texto: `Con el radio de la mesa, ${cm(d / 2)}, faltaría la tela que cuelga; el mantel es más grande que la mesa.` },
        ],
        respuesta: [junto(`S = ${kp(k)} ≈ `), dF(cm2(r2(k * PI)))],
      };
    }
    if (t === 1) {
      const d = 20 * r.ent(2, 7), R = d / 2, k = R * R / 2;
      return {
        enunciado: `Una ventana tiene forma de medio círculo, con su lado recto de ${d} cm. ¿Cuánto vidrio tiene?`,
        datos: [D_S],
        dibujo: figO(fc({ pts: { O: [0, 0], A: [-5, 0], B: [5, 0] }, letra: { O: null, A: null, B: null }, segs: [['A', 'B', { grosor: 'contorno' }]], arcs: [{ centro: 'O', r: 5, de: 0, a: 180, grosor: 'contorno' }],
          regs: [{ puntos: sectorPts([0, 0], 5, 0, 180), opacidad: 0.12 }], lados: [lado('A', 'B', `${d} cm`, { ref: [0, -3] })], vista: { x: [-7.5, 7.5], y: [-2.5, 6.5] }, alto: 160,
          alt: `Una ventana de medio círculo cuyo lado recto mide ${d} cm.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área S de la ventana.' },
          { tipo: 'datos', texto: `El lado recto es un diámetro de ${cm(d)}: el radio mide ${cm(R)}.` },
          { tipo: 'regla', texto: 'La ventana es la mitad de un círculo: la mitad de π por el radio al cuadrado.', ecuacion: junto(['S = π · ', sup2(dO('r'))]) },
          { tipo: 'cuentas', texto: 'El círculo entero y su mitad:', ecuacion: junto([`π · ${R}² = ${kp(2 * k)}`, FL, `${kp(2 * k)} ÷ 2 = ${kp(k)} ≈ `, dF(cm2(r2(k * PI)))]) },
          { tipo: 'sentido', texto: `Con ${cm(d)} como radio saldría cuatro veces más: el lado recto es el diámetro.` },
        ],
        respuesta: [junto(`S = ${kp(k)} ≈ `), dF(cm2(r2(k * PI)))],
      };
    }
    const R = r.ent(3, 25), k = R * R;
    return {
      enunciado: `El área de un estanque redondo mide ${k}π m². ¿Cuánto mide su diámetro?`,
      datos: [D_S, D_D],
      dibujo: figO(circulo({ r: 5, O: true, relleno: true, dT: '?', obj: { tipo: 'pileta', agua: { centro: 'O', r: 5 } }, alt: `Un estanque redondo de ${k}π m²; su diámetro lleva «?».` + NO_ESC })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el diámetro d del estanque.' },
        { tipo: 'datos', texto: `El área es ${k}π m².` },
        { tipo: 'regla', texto: 'El área es π por el radio al cuadrado; el diámetro, el doble del radio.', ecuacion: junto(['S = π · ', sup2(dO('r'))]) },
        { tipo: 'cuentas', texto: 'El radio y el diámetro:', ecuacion: junto([`r² = ${k}`, FL, `r = ${R}`, FL, `d = 2 · ${R} = `, dF(m_(2 * R))]) },
        { tipo: 'sentido', texto: `Se comprueba: π · ${R}² = ${k}π. ${m_(R)} sería el radio; lo pedido es el doble.` },
      ],
      respuesta: [junto('d = '), dF(m_(2 * R))],
    };
  }
  // «Ahora tú» de la idea 2. Tipos: con el radio, con el diámetro, el radio desde el área, la razón de dos círculos y el
  // área desde la longitud (examen).
  function casoArea2(r) {
    const R = r.ent(2, 30);
    return { pregunta: `Una mesa redonda tiene ${R} dm de radio. ¿Cuánto mide su área?`,
      datos: [D_S],
      opciones: ops({ valor: R * R * PI, texto: kpU(R * R, 'dm²') }, [
        { id: 'long', valor: 2 * R * PI, texto: kpU(2 * R, 'dm'), error: 'GE4', siFuera: `2π por el radio es el borde de la mesa, un largo. El área es lo que cubre: π por ${R}².` },
        { id: 'diam', valor: 4 * R * R * PI, texto: kpU(4 * R * R, 'dm²'), error: 'GE19', siFuera: `π por un largo al cuadrado está bien, pero el largo es el radio, ${R} dm, no el diámetro.` },
        { id: 'sinpi', valor: R * R, texto: `${f(R * R)} dm²`, error: 'GE-LAC1', siFuera: `${R}² es el cuadrado de lado ${R} dm. El círculo es π veces eso.` },
        { id: 'sincuad', valor: R * PI, texto: kpU(R, 'dm²'), error: 'GE-LAC2', siFuera: 'π va por el radio al cuadrado, no por el radio solo.' },
      ], null),
      solucion: { texto: 'El área es π por el radio al cuadrado.', ecuacion: junto([`S = π · ${R}² = `, dF(kpU(R * R, 'dm²'))]) } };
  }
  function casoDiam2(r) {
    const R = r.ent(2, 25), d = 2 * R;
    return { pregunta: `Un disco tiene ${d} cm de diámetro. ¿Cuánto mide su área?`,
      datos: [D_S, D_D],
      opciones: ops({ valor: R * R * PI, texto: kpU(R * R, 'cm²') }, [
        { id: 'diam', valor: d * d * PI, texto: kpU(d * d, 'cm²'), error: 'GE19', siFuera: `π va por el radio al cuadrado; ${d} cm es el diámetro. El radio es ${cm(R)}.` },
        { id: 'long', valor: d * PI, texto: kpU(d, 'cm'), error: 'GE4', siFuera: `π por el diámetro es el borde del disco, un largo en centímetros. El área va en centímetros cuadrados.` },
        { id: 'mitad', valor: d * d / 2 * PI, texto: kpU(d * d / 2, 'cm²'), error: 'GE19', siFuera: `Partir algo entre 2 está bien, pero es el diámetro el que se parte: el radio, ${cm(R)}, va al cuadrado.` },
      ], null),
      solucion: { texto: 'El radio es la mitad del diámetro; el área, π por el radio al cuadrado.', ecuacion: junto([`S = π · ${R}² = `, dF(kpU(R * R, 'cm²'))]) } };
  }
  function casoRadioS2(r) {
    const R = r.ent(3, 20), k = R * R;
    return { pregunta: `Un círculo mide ${k}π m². ¿Cuánto mide su radio?`,
      datos: [D_S],
      opciones: ops(R, [
        { id: 'cuad', valor: k, error: 'GE-LAC2', siFuera: `${k} es el radio al cuadrado. Falta el número que, por sí mismo, da ${k}.` },
        { id: 'diam', valor: 2 * R, error: 'GE19', siFuera: `La raíz de ${k} está bien, pero da el radio; el doble es el diámetro.` },
        { id: 'mitad', valor: k / 2, error: 'GE-LAC2', siFuera: `El área no es 2π por el radio: eso es el borde. Aquí π va por el radio al cuadrado.` },
      ], m_),
      solucion: { texto: 'π por el radio al cuadrado es el área.', ecuacion: junto([`r² = ${k}`, FL, 'r = ', dF(m_(R))]) } };
  }
  function casoRazon2(r) {
    const a = r.ent(2, 9), k = r.de([3, 4, 5]), b = a * k;
    return { pregunta: `Una pizza redonda tiene ${a * 2} cm de diámetro y otra, del mismo grosor, ${b * 2} cm. ¿Cuántas veces cubre la grande lo que cubre la chica?`,
      datos: [D_S],
      opciones: ops(k * k, [
        { id: 'k', valor: k, error: 'GE1', siFuera: `El diámetro es ${k} veces más grande, pero el área crece por el largo y por el ancho: ${k} · ${k}.` },
        { id: 'k3', valor: k * k * k, error: 'GE2', siFuera: `${k} · ${k} · ${k} sería con un volumen, que tiene tres medidas. El área tiene dos: largo y ancho.` },
        { id: 'k2', valor: 2 * k, error: 'GE-LAC2', siFuera: `El área va con el radio al cuadrado: se multiplica ${k} por sí mismo, no por 2.` },
      ], x => `${f(x)} veces`),
      solucion: { texto: `El diámetro, y con él el radio, es ${k} veces más grande; el área, ${k} · ${k} veces.`, ecuacion: junto([`π · ${b}² ÷ (π · ${a}²) = ${b * b} ÷ ${a * a} = `, dF(`${k * k}`)]) } };
  }
  function casoDesdeL2(r) {
    const R = r.ent(3, 25);
    return { pregunta: `El borde de un círculo mide ${2 * R}π cm. ¿Cuánto mide su área?`,
      datos: [D_L, D_S],
      opciones: ops({ valor: R * R * PI, texto: kpU(R * R, 'cm²') }, [
        { id: 'diam', valor: 4 * R * R * PI, texto: kpU(4 * R * R, 'cm²'), error: 'GE19', siFuera: `π por ${2 * R} da el borde: ${2 * R} cm es el diámetro. Al cuadrado va el radio, ${cm(R)}.` },
        { id: 'copia', valor: 2 * R * PI, texto: kpU(2 * R, 'cm²'), error: 'GE4', siFuera: 'El borde y el área no miden lo mismo: el borde es un largo. Primero sale el radio, y con él el área.' },
        { id: 'sincuad', valor: R * PI, texto: kpU(R, 'cm²'), error: 'GE-LAC2', siFuera: `El radio de ${cm(R)} está bien, pero va al cuadrado.` },
      ], null),
      solucion: { texto: 'El radio sale del borde, y el área, del radio.', ecuacion: junto([`2π · r = ${2 * R}π`, FL, `r = ${R}`, FL, `S = π · ${R}² = `, dF(kpU(R * R, 'cm²'))]) } };
  }

  // ======================= En el mundo: la pupila del ojo (idea 2) =======================
  // Watson y Yellott, «A unified formula for light-adapted pupil size», Journal of Vision 12(10):12 (2012): el diámetro
  // de la pupila va de unos 2 mm con mucha luz a unos 8 mm en la oscuridad. Números propios (6 mm y 2 mm) en la pregunta.
  const MUNDO_AREA = {
    hecho: 'La pupila del ojo se agranda en la oscuridad',
    parrafos: [
      'La pupila es el agujero negro del centro del ojo, por donde entra la luz. Con mucha luz se cierra hasta unos 2 mm de diámetro, y en la oscuridad se abre hasta unos 8 mm.',
      ['La luz que entra depende del área del agujero, que es un círculo. Con 8 mm de diámetro, el radio es de 4 mm:',
        { linea: junto('π · 4² = 16π mm²') },
        'Con 2 mm de diámetro, el área es apenas π mm². Al salir de un cuarto oscuro al sol, la pupila se cierra en menos de un segundo.'],
    ],
    // Lector en frío del 3 dic: sin el contorno del ojo, los dos círculos parecían monedas. Ahora cada iris va dentro de su ojo.
    figura: figO(fc({ pts: { P: [-10.5, 0], Q: [10.5, 0], '~a': [-14.5, 0], '~b': [-6.5, 0], '~c': [9.5, 0], '~d': [11.5, 0], '~e': [-10.5, -6.2], '~f': [10.5, -6.2] }, letra: { P: null, Q: null }, obj: { tipo: 'ojo', ojos: [{ centro: 'P', r: 6.2 }, { centro: 'Q', r: 6.2 }] },
      circs: [{ centro: 'P', r: 4, grosor: 'contorno', relleno: true }, { centro: 'Q', r: 1, grosor: 'contorno', relleno: true }, { centro: 'P', r: 6.2, grosor: 'fino' }, { centro: 'Q', r: 6.2, grosor: 'fino' }],
      segs: [['~a', '~b', { grosor: 'fino' }], ['~c', '~d', { grosor: 'fino' }]], libres: [{ en: '~e', dir: 270, dist: 10, texto: '8 mm' }, { en: '~f', dir: 270, dist: 10, texto: '2 mm' }],
      vista: { x: [-20.5, 20.5], y: [-10.5, 9.5] }, alto: 190, alt: 'Dos ojos de frente: a la izquierda, la pupila abierta, de 8 mm de diámetro; a la derecha, cerrada, de 2 mm.' })),
    pregunta: {
      texto: 'Una pupila mide 6 mm de diámetro. Con una luz fuerte, baja a 2 mm. ¿Qué parte de la luz de antes entra ahora?',
      opciones: [
        { id: 'c', texto: 'La novena parte', correcta: true },
        { id: 'tercio', texto: 'La tercera parte', error: 'GE1',
          siFuera: 'El diámetro es la tercera parte, pero la luz va con el área: la tercera parte del largo y la tercera parte del ancho.' },
        { id: 'cubo', texto: 'La veintisieteava parte', error: 'GE2',
          siFuera: 'Dividir tres veces entre 3 sería con un volumen. El agujero es un círculo plano: su área tiene dos medidas.' },
        { id: 'por2', texto: 'La sexta parte', error: 'GE-LAC2',
          siFuera: 'Elevar al cuadrado no es multiplicar por 2: el área baja 3 · 3 veces, no 3 · 2.' },
      ],
      porque: 'El área va con el diámetro al cuadrado. Con un diámetro tres veces menor, entra 3 · 3 = 9 veces menos luz.',
    },
    fuente: 'Watson y Yellott, «A unified formula for light-adapted pupil size», Journal of Vision (2012).',
  };

  const ideaArea = {
    id: 'area-del-circulo',
    titulo: 'Área del círculo',
    pregunta: '¿Cuánto cubre un círculo si su radio se duplica?',
    temas: ['Área del círculo y sector circular'],
    pieza: GO,
    aprendizaje: 'El círculo, cortado en tajadas y puesto en fila, es casi un rectángulo de base πr y altura r: su área es πr².',
    actividad: 'Cortar una torta en más y más tajadas y ponerlas en fila.',
    // Lee: el círculo como región, la torta y la fila de tajadas. No dice qué pasa con el radio doble (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Borde y región', texto: 'La circunferencia es solo el borde. El círculo es todo lo que ese borde encierra, también lo de adentro. Su área es lo que cubre, y se mide en unidades cuadradas, como el cm².' },
        { titulo: 'Una torta en tajadas', texto: 'Una torta redonda se corta en tajadas iguales desde el centro. Si se ponen en fila, una con la punta arriba y la siguiente con la punta abajo, cubren lo mismo que la torta entera.',
          pieza: GO, dibujo: figO(torta(8, { alt: 'Una torta redonda cortada en 8 tajadas; debajo, las mismas tajadas en fila, con las puntas alternadas.' })) },
        { titulo: 'Qué mirar al jugar', texto: 'Corta la torta en más tajadas. Mira cómo se ve la fila, y compara su base y su altura con los números que da la lectura.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GO,
      consigna: 'Una torta de 10 cm de radio se corta en tajadas, y las tajadas se ponen en fila.',
      mision: { texto: 'Corta hasta que la altura de la fila quede a menos de 1 mm del radio.', logrado: v => RT - filaDe(v.n).h < 0.1,
        bien: 'Listo: con tantas tajadas, la fila ya casi es un rectángulo.' },
      voz: 'Corta en más tajadas y mira la fila.',
      leyenda: [
        { s: dO('r'), t: 'el radio de la torta' },
        { s: 'π', t: 'el número de la idea anterior' },
      ],
      controles: [{ id: 'n', etiqueta: 'tajadas', min: 4, max: 30, paso: 2, inicio: 8, unidad: '', decimales: 0 }],
      dibujo: v => ({ datos: torta(v.n, { rT: 'r' }), estado: {} }),
      lectura: lecturaTorta,
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['La torta chica tiene 10 cm de radio.', 'La grande tiene 20 cm de radio.', 'Las dos tienen el mismo alto.'],
      voz: 'La fila tenía base πr y altura r. ¿Y con el radio doble?',
      opciones: [
        { id: 'c', texto: '4 veces', correcta: true },
        { id: 'doble', texto: '2 veces', error: 'GE1', siFuera: 'El radio es el doble, pero el área no crece como el radio: en la fila, la base y la altura se duplican las dos.' },
        { id: 'ocho', texto: '8 veces', error: 'GE2', siFuera: 'Multiplicar tres veces por 2 sería con un volumen. Con el mismo alto, lo que cubre cada torta es un área: dos medidas.' },
        { id: 'cuad', texto: '400 veces', error: 'GE-LAC2', siFuera: 'Elevar al cuadrado está bien, pero se compara: 20² frente a 10², 400 entre 100.' },
      ],
      dibujo: figO(dosTortas({ alt: 'Dos tortas del mismo alto en sus platos: la chica, de 10 cm de radio, y la grande, de 20 cm.' })),
      revelar: figO(dosTortas({ lados: [lado('P', '~a', '100π cm²', { ref: [-10, -10] }), lado('Q', '~b', '400π cm²', { ref: [12, -20] })], alt: 'Las mismas tortas con lo que cubre cada una: 100π cm² la chica y 400π cm² la grande.' })),
      coincide: 'Coincide: con el radio doble, la base y la altura de la fila se duplican: 2 · 2 = 4.',
      noCoincide: 'Revisemos: la chica cubre 100π cm² y la grande 400π cm²: cuatro veces. El radio va al cuadrado.',
    },
    mira: {
      haz: ['Mide la torta grande', 'Divide las dos áreas', 'Mira qué se duplica'],
      pieza: GO,
      datos: MIRA2,
      voz: 'El área va con el radio al cuadrado.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La fila de tajadas de la chica tiende a un rectángulo de base π por 10 y altura 10:', ecuacion: junto('π · 10 · 10 = 100π cm²') },
        { estado: { corte: 0 }, texto: 'La de la grande, de base π por 20 y altura 20:', ecuacion: junto('π · 20 · 20 = 400π cm²') },
        { estado: { corte: 0 }, texto: 'Se dividen:', ecuacion: junto('400π ÷ 100π = 4') },
        { estado: { corte: 0 }, texto: 'Con el radio doble, la base y la altura de la fila se duplican las dos:', ecuacion: junto('2 · 2 = 4') },
      ],
    },
    regla: {
      texto: 'El área del círculo es π por el radio al cuadrado: sus tajadas, puestas en fila, forman casi un rectángulo de base πr, media circunferencia, y altura r. Con el diámetro, es π por el diámetro al cuadrado entre 4. Si el radio se multiplica por un número, el área se multiplica por ese número al cuadrado.',
      ecuacion: [junto(['S = π · ', sup2(dO('r'))]), RL, junto(['S = π · ', sup2('d'), ' ÷ 4'])],
      condicion: 'r es el radio del círculo, d su diámetro y S lo que cubre por dentro, en unidades cuadradas.',
      voz: 'Radio al cuadrado, por π.',
      dibujo: figO(torta(24, { rT: 'r', base: 'πr', alt0: 'r', altC: 'o', alt: 'La torta de radio r en 24 tajadas; la fila es casi un rectángulo de base πr y altura r.' })),
    },
    mundo: MUNDO_AREA,
    resuelve: { pieza: GO, generar: resuelveArea },
    ahoraTu: {
      pieza: GO,
      voz: 'Busca el radio y elévalo al cuadrado.',
      generar(s) { return conCuatro([casoArea2, casoDiam2, casoRadioS2, casoRazon2, casoDesdeL2][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: arco y sector circular =======================
  // Objeto de la primera pantalla: un jardín con un aspersor que gira entre dos topes (escena «circular», tipo «jardin»;
  // dibujo de prueba). Cambia: el ángulo entre los topes. · Permanece: el alcance de 6 m. · Progresa: el arco mojado y el
  // sector. · Se reserva: el arco de una tajada de pizza frente a su cuerda (la predicción). · Debe verse: con θ de 360°,
  // el arco y el sector son esa parte de la circunferencia y del círculo.
  //   sector(o): centro O(0; 0), radio o.r; el sector va de o.de a o.de + o.th grados. o.rT: rótulo del radio (naranja);
  //   o.thT: rótulo del ángulo (carmín); o.lT: rótulo del arco; o.lleno: dibuja la circunferencia entera punteada;
  //   o.cuerda: dibuja la cuerda AB; o.obj, o.vista, o.alto, o.alt; o.letras: escribe O, A y B.
  function sector(o) {
    const r = o.r, de = o.de === undefined ? 90 - o.th / 2 : o.de, a = de + o.th, C = [0, 0];
    const pts = { O: C, A: polar(C, r, de), B: polar(C, r, a), '~m': polar(C, r, de + o.th / 2) };
    const segs = [['O', 'A', { color: o.rT ? 'o' : undefined, grosor: o.rT ? 'variable' : 'contorno' }], ['O', 'B', { grosor: 'contorno' }]];
    if (o.cuerda) segs.push(['A', 'B', { grosor: 'contorno', discontinua: true, desde: o.cDesde }]);
    const circs = o.lleno ? [{ centro: 'O', r, grosor: 'fino', discontinua: true }] : [];
    const arcs = [{ centro: 'O', r, de, a, grosor: o.arcoGrueso ? 'variable' : 'contorno', desde: o.aDesde }];
    const lados = [], libres = [];
    if (o.rT) lados.push(lado('O', 'A', o.rT, { color: o.rT === '?' ? undefined : 'o', ref: pts['~m'] }));
    if (o.lT) libres.push({ en: '~m', dir: de + o.th / 2, dist: 8, texto: o.lT, desde: o.aDesde });
    const angs = o.thT ? [{ en: 'O', de: 'A', a: 'B', texto: o.thT, color: o.thT === '?' ? undefined : 'h', radio: o.radioAng || (o.th < 50 ? 28 : 16), mayor: o.th > 180 }] : [];
    const regs = [{ puntos: sectorPts(C, r, de, a), opacidad: 0.14 }];
    const k = r * 1.3;
    const F = fc({ pts, letra: o.letras ? { '~m': null } : { O: null, A: null, B: null }, segs, circs, arcs, regs, angs, lados, libres: libres.length ? libres : undefined,
      obj: o.obj, vista: o.vista || (o.th <= 60 && o.de === undefined ? { x: [-r * 0.95, r * 0.95], y: [-r * 0.3, r * 1.2] } : { x: [-k * 1.3, k * 1.3], y: [-k, k] }), alto: o.alto || (o.th <= 60 && o.de === undefined ? 240 : 210), alt: o.alt });
    // Si el rótulo del ángulo no cabe con su radio, se prueban otros (en un ángulo chico, el rótulo va más afuera).
    const an = F.figura.angulos[0];
    if (an && !o.radioAng) for (const rr of [an.radio, 16, 22, 28, 34, 40, 12]) { an.radio = rr; acomodarRotulos(F); if (PO.escenaCabe(F, Infinity)) break; }
    return F;
  }
  const RA = 6;
  const jardin = th => sector({ r: RA, th, rT: 'r = 6 m', thT: `${th}°`, lleno: true, arcoGrueso: true, obj: { tipo: 'jardin', aspersor: 'O', topes: ['A', 'B'] }, vista: { x: [-10.5, 10.5], y: [-8.2, 8.2] }, alto: 240,
    alt: `Un jardín con un aspersor en el centro, de 6 m de alcance; entre sus dos topes moja un sector de ${th}°, y su borde mojado es un arco.` });
  const lecturaJardin = v => [dH('θ'), ` = ${v.th}°${SEP}ℓ = ${kp(v.th / 30)} m${SEP}S = ${kp(v.th / 10)} m²`];

  // La fórmula va primero y su nombre después (lector en frío del 3 dic: con el nombre delante, la fórmula se partía en
  // dos renglones dentro de la caja de Datos).
  const D_ARCO = [junto(['ℓ = ', frac(dH('θ'), '360'), ' · 2π · ', dO('r')]), ': el arco de θ grados.'];
  const D_SEC = [junto(['S = ', frac(dH('θ'), '360'), ' · π · ', sup2(dO('r'))]), ': el sector de θ grados.'];
  const D_SLR = ['Sector con su arco ℓ: ', junto(['S = ℓ · ', dO('r'), ' ÷ 2'])];
  const D_PER = 'El contorno de un sector es su arco más sus dos radios.';

  // Los 15 ejemplos (cuentas rehechas aparte, idea 3): 4π ≈ 12,57 cm; 6π ≈ 18,85 m²; 8π ≈ 25,13 cm; 60π ≈ 188,5 cm²;
  // 4π ≈ 12,57 m²; 60°; 4π + 20 ≈ 32,57 cm; 12π ≈ 37,7 cm²; 6 cm; 250π ≈ 785,4 cm²; 75° (E); 8π/3 cm (C); 20π cm (B);
  // 20 cm² (D); 8 cm (A).
  const EJ3 = [];
  const ej3 = (o, alt) => figO(sector(Object.assign({ alt }, o)));
  EJ3.push({ nivel: 1, titulo: 'Un cuarto de vuelta',
    figura: ej3({ r: 8, th: 90, de: 0, rT: '8 cm', thT: '90°', lT: '?', arcoGrueso: true }, 'Un arco de 90° en una circunferencia de 8 cm de radio; el arco lleva «?».'),
    enunciado: 'En una circunferencia de 8 cm de radio, un ángulo central de 90° abarca un arco. ¿Cuánto mide el arco?',
    datos: [D_ARCO],
    solucion: [{ texto: '90° es la cuarta parte de 360°: el arco es la cuarta parte de la circunferencia.', ecuacion: junto(['ℓ = 90 ÷ 360 · 2π · 8 = 4π ≈ ', dF('12,57 cm')]) }],
    respuesta: [junto('ℓ = 4π ≈ '), dF('12,57 cm')] });
  EJ3.push({ nivel: 1, titulo: 'Un sector de 60°',
    figura: ej3({ r: 6, th: 60, rT: '6 m', thT: '60°', radioAng: 24 }, 'Un sector de 60° y 6 m de radio.'),
    enunciado: 'Un sector circular tiene 6 m de radio y un ángulo central de 60°. ¿Cuánto mide su área?',
    datos: [D_SEC],
    solucion: [{ texto: '60° es la sexta parte de 360°: el sector es la sexta parte del círculo.', ecuacion: junto(['S = 60 ÷ 360 · π · 6² = 6π ≈ ', dF('18,85 m²')]) }],
    respuesta: [junto('S = 6π ≈ '), dF('18,85 m²')] });
  EJ3.push({ nivel: 1, titulo: 'La punta del minutero',
    enunciado: 'El minutero de un reloj mide 12 cm. ¿Cuánto recorre su punta en 20 minutos?',
    datos: [D_ARCO, 'El minutero da una vuelta completa en 60 minutos.'],
    solucion: [{ texto: 'En 20 minutos da la tercera parte de una vuelta: 120°.', ecuacion: junto('20 ÷ 60 · 360 = 120') },
      { texto: 'El arco de 120°:', ecuacion: junto(['ℓ = 120 ÷ 360 · 2π · 12 = 8π ≈ ', dF('25,13 cm')]) }],
    respuesta: [junto('ℓ = 8π ≈ '), dF('25,13 cm')] });
  EJ3.push({ nivel: 1, titulo: 'Un sector grande',
    figura: ej3({ r: 12, th: 150, rT: '12 cm', thT: '150°' }, 'Un sector de 150° y 12 cm de radio.'),
    enunciado: 'Un sector circular tiene 12 cm de radio y un ángulo central de 150°. ¿Cuánto mide su área?',
    datos: [D_SEC],
    solucion: [{ texto: 'El círculo entero mide π · 12² = 144π, y el sector toma 150 de sus 360°:', ecuacion: junto(['S = 150 ÷ 360 · 144π = 60π ≈ ', dF('188,5 cm²')]) }],
    respuesta: [junto('S = 60π ≈ '), dF('188,5 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'El aspersor de la esquina',
    enunciado: 'Un aspersor en la esquina recta de un jardín moja un sector de 90° con 4 m de alcance. ¿Cuánto jardín moja?',
    datos: [D_SEC],
    solucion: [{ texto: 'Es la cuarta parte de un círculo de 4 m de radio:', ecuacion: junto(['S = 90 ÷ 360 · π · 4² = 4π ≈ ', dF('12,57 m²')]) }],
    respuesta: [junto('S = 4π ≈ '), dF('12,57 m²')] });

  EJ3.push({ nivel: 2, titulo: 'El ángulo desde el arco',
    figura: ej3({ r: 9, th: 60, de: 0, rT: '9 cm', thT: '?', lT: '3π cm', arcoGrueso: true }, 'Un arco de 3π cm en una circunferencia de 9 cm de radio; su ángulo central lleva «?».'),
    enunciado: 'En una circunferencia de 9 cm de radio, un arco mide 3π cm. ¿Cuánto mide su ángulo central?',
    datos: [D_ARCO],
    solucion: [{ texto: 'La circunferencia entera mide 2π · 9 = 18π. El arco es una parte de ella:', ecuacion: junto('3π ÷ 18π = 1/6') },
      { texto: 'El ángulo es esa parte de 360°:', ecuacion: junto(['θ = 360 ÷ 6 = ', dF('60°')]) }],
    respuesta: [junto('θ = '), dF('60°')] });
  EJ3.push({ nivel: 2, titulo: 'El contorno de una tajada',
    figura: ej3({ r: 10, th: 72, de: 0, rT: '10 cm', thT: '72°' }, 'Una tajada con forma de sector de 72° y 10 cm de radio.'),
    enunciado: 'Una tajada de torta tiene forma de sector de 72° y 10 cm de radio. ¿Cuánto mide su contorno?',
    datos: [D_ARCO, D_PER],
    solucion: [{ texto: '72° es la quinta parte de 360°. El arco:', ecuacion: junto('ℓ = 72 ÷ 360 · 2π · 10 = 4π') },
      { texto: 'El contorno suma los dos radios:', ecuacion: junto(['4π + 10 + 10 = 4π + 20 ≈ ', dF('32,57 cm')]) }],
    respuesta: [junto('4π + 20 ≈ '), dF('32,57 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Del arco al sector',
    enunciado: 'Un sector circular de 6 cm de radio tiene un arco de 4π cm. ¿Cuánto mide su área?',
    datos: [D_ARCO, D_SEC],
    solucion: [{ texto: 'La circunferencia entera mide 12π; el arco es la tercera parte:', ecuacion: junto(['4π ÷ 12π = 1/3', FL, 'θ = 120°']) },
      { texto: 'El sector es la tercera parte del círculo, que mide π · 6² = 36π:', ecuacion: junto(['S = 36π ÷ 3 = 12π ≈ ', dF('37,7 cm²')]) }],
    respuesta: [junto('S = 12π ≈ '), dF('37,7 cm²')] });
  EJ3.push({ nivel: 2, titulo: 'El radio desde el sector',
    enunciado: 'Un sector circular de 40° mide 4π cm². ¿Cuánto mide su radio?',
    datos: [D_SEC],
    solucion: [{ texto: '40° es la novena parte de 360°. El círculo entero mide nueve veces el sector:', ecuacion: junto('9 · 4π = 36π') },
      { texto: 'π por el radio al cuadrado es 36π:', ecuacion: junto(['r² = 36', FL, 'r = ', dF('6 cm')]) }],
    respuesta: [junto('r = '), dF('6 cm')] });
  EJ3.push({ nivel: 2, titulo: 'La tela de un abanico',
    figura: ej3({ r: 25, th: 144, rT: '25 cm', thT: '144°', obj: { tipo: 'examen' } }, 'Un abanico abierto 144°, con varillas de 25 cm.'),
    enunciado: 'Un abanico de varillas de 25 cm se abre 144° y su tela llega hasta la punta de las varillas. ¿Cuánta tela se ve?',
    datos: [D_SEC],
    solucion: [{ texto: '144 de 360 son 0,4 del círculo, que mide π · 25² = 625π:', ecuacion: junto(['S = 0,4 · 625π = 250π ≈ ', dF('785,4 cm²')]) }],
    respuesta: [junto('S = 250π ≈ '), dF('785,4 cm²')] });

  // Nivel 3 (letras de la correcta: E, C, B, D, A).
  EJ3.push({ nivel: 3, titulo: 'El ángulo de un arco',
    enunciado: 'En una circunferencia de 12 cm de radio, un arco mide 5π cm. ¿Cuánto mide su ángulo central?',
    alternativas: ['150°', '37,5°', '5°', '285°', '75°'],
    datos: [D_ARCO],
    solucion: [{ texto: 'La circunferencia entera:', ecuacion: junto('L = 2π · 12 = 24π') },
      { texto: 'El arco es 5π de 24π, y el ángulo, esa parte de 360°:', ecuacion: junto(['5 ÷ 24 · 360 = ', dF('75°')]) },
      { texto: '150° toma π · 12 como la vuelta entera; 37,5° usa 24 cm como radio; 5° toma el 5 del arco como grados; 285° es el ángulo del arco mayor, 360° − 75°.' }],
    respuesta: [junto('θ = '), dF('75°')] });
  EJ3.push({ nivel: 3, titulo: 'Del sector a su arco',
    enunciado: 'Un sector circular de 80° mide 8π cm². ¿Cuánto mide su arco?',
    alternativas: ['4π/3 cm', '16π/3 cm', '8π/3 cm', '8π cm', '12π cm'],
    datos: [D_ARCO, D_SEC],
    solucion: [{ texto: '80 de 360 son 2/9 del círculo, así que el círculo mide 8π · 9 ÷ 2 = 36π, y el radio es 6 cm.', ecuacion: junto(['r² = 36', FL, 'r = 6']) },
      { texto: 'El arco es 2/9 de la circunferencia, que mide 12π:', ecuacion: junto(['ℓ = 2 · 12π ÷ 9 = 8π/3 ≈ ', dF('8,38 cm')]) },
      { texto: '4π/3 cm toma π · r como la vuelta entera; 16π/3 cm usa 12 cm, el diámetro, como radio; 8π cm copia el número del área; 12π cm es la circunferencia entera.' }],
    respuesta: [junto('ℓ = 8π/3 cm ≈ '), dF('8,38 cm')] });
  EJ3.push({ nivel: 3, titulo: 'Ida y vuelta de un péndulo',
    enunciado: 'Un péndulo de 50 cm oscila 36° de un extremo al otro. ¿Cuánto recorre su punta en una ida y una vuelta?',
    alternativas: ['10π cm', '20π cm', '40π cm', '5π cm', '100π cm'],
    datos: [D_ARCO],
    solucion: [{ texto: 'En la ida, la punta recorre un arco de 36° y 50 cm de radio, la décima parte de la circunferencia:', ecuacion: junto('ℓ = 36 ÷ 360 · 2π · 50 = 10π') },
      { texto: 'Ida y vuelta, el doble:', ecuacion: junto(['2 · 10π = 20π ≈ ', dF('62,83 cm')]) },
      { texto: '10π cm es solo la ida; 40π cm usa 100 cm como radio; 5π cm toma 25 cm como radio y cuenta solo la ida; 100π cm es la circunferencia entera.' }],
    respuesta: [junto('20π cm ≈ '), dF('62,83 cm')] });
  EJ3.push({ nivel: 3, titulo: 'Un sector sin π',
    enunciado: 'Un sector circular de 5 cm de radio tiene 18 cm de contorno. ¿Cuánto mide su área?',
    alternativas: ['45 cm²', '25π cm²', '40 cm²', '20 cm²', '32,5 cm²'],
    datos: [D_PER, D_SLR],
    solucion: [{ texto: 'El contorno son los dos radios y el arco:', ecuacion: junto(['ℓ = 18 − 5 − 5 = 8']) },
      { texto: 'Con el arco y el radio:', ecuacion: junto(['S = 8 · 5 ÷ 2 = ', dF('20 cm²')]) },
      { texto: '45 cm² toma el contorno entero como arco; 25π cm² es el círculo entero; 40 cm² no divide entre 2; 32,5 cm² resta un solo radio.' }],
    respuesta: [junto('S = '), dF('20 cm²')] });
  EJ3.push({ nivel: 3, titulo: 'Dos arcos iguales',
    enunciado: 'Un arco de 120° en una circunferencia de 6 cm de radio mide lo mismo que un arco de 90° en otra circunferencia. ¿Cuánto mide el radio de la otra?',
    alternativas: ['8 cm', '4,5 cm', '6 cm', '24 cm', 'Falta saber cuánto mide el arco'],
    datos: [D_ARCO],
    solucion: [{ texto: 'El primer arco:', ecuacion: junto('120 ÷ 360 · 2π · 6 = 4π') },
      { texto: 'El de 90° es la cuarta parte de 2π · r, y mide 4π:', ecuacion: junto(['2π · r = 16π', FL, 'r = ', dF('8 cm')]) },
      { texto: '4,5 cm reparte al revés, 90 · 6 ÷ 120; 6 cm supone el mismo radio; 24 cm divide 120 · 6 entre 30, la diferencia de los ángulos; «Falta saber cuánto mide el arco» no vale: el arco sale del primero.' }],
    respuesta: [junto('r = '), dF('8 cm')] });

  // ---------- Predice de la idea 3 ----------
  const PRED3 = 'Una pizza de 30 cm de diámetro se corta desde el centro en 6 tajadas iguales. ¿Cuánto mide el borde curvo de una tajada?';
  const pizza = (o = {}) => {
    const pts = { O: [0, 0], '~d1': [-15, -17.5], '~d2': [15, -17.5], '~t': [0, 10] }, segs = [], C = [0, 0];
    for (let k = 0; k < 6; k++) { pts[`~c${k}`] = polar(C, 15, 60 * k); segs.push(['O', `~c${k}`, { grosor: 'fino' }]); }
    pts.A = polar(C, 15, 60); pts.B = polar(C, 15, 120); pts['~m'] = polar(C, 15, 90);
    if (o.cuerda) segs.push(['A', 'B', { grosor: 'contorno', discontinua: true, desde: o.cDesde }]);
    const libres = [];
    if (o.lT) libres.push({ en: '~m', dir: 90, dist: 8, texto: o.lT, desde: o.lDesde });
    return fc({ pts, letra: { O: null, A: null, B: null, '~m': null, '~t': null }, segs, circs: [{ centro: 'O', r: 15, grosor: 'contorno' }],
      arcs: o.arco ? [{ centro: 'O', r: 15, de: 60, a: 120, grosor: 'variable', desde: o.lDesde }] : undefined,
      regs: [{ puntos: sectorPts(C, 15, 60, 120), opacidad: 0.18 }], angs: o.thT ? [{ en: 'O', de: 'A', a: 'B', texto: o.thT, color: 'h', radio: 28 }] : undefined,
      cotas: o.dT ? [{ de: '~d1', a: '~d2', texto: o.dT, ref: '~t', dist: 4 }] : undefined, libres: libres.length ? libres : undefined,
      obj: { tipo: 'torta', plato: { centro: 'O', r: 17 } }, vista: { x: [-24, 24], y: [-25, 22] }, alto: 250, alt: o.alt });
  };
  const MIRA3 = pizza({ dT: '30 cm', thT: '60°', arco: true, lDesde: 2, lT: '5π cm', cuerda: true, cDesde: 3,
    alt: 'La pizza de 30 cm de diámetro en 6 tajadas; la tajada de arriba tiene un ángulo de 60°, su arco y su corte recto.' });

  // «Así se resuelve» (tres tipos): el ángulo desde el arco, el radio desde el sector y el contorno de un abanico.
  const PARES_ARCO = []; for (const th of [30, 40, 45, 60, 72, 90, 120, 135, 144, 150]) for (let r = 3; r <= 18; r++) if ((th * r / 180) % 1 === 0) PARES_ARCO.push([th, r]);
  const PARES_SEC = []; for (const th of [30, 40, 45, 60, 72, 90, 120, 135, 150]) for (let r = 2; r <= 14; r++) if ((th * r * r / 360) % 1 === 0) PARES_SEC.push([th, r]);
  function resuelveArco(s) {
    const q = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [th, r] = q.de(PARES_ARCO), k = th * r / 180;
      return {
        enunciado: `Una pista de patinaje tiene una curva con forma de arco de circunferencia de ${r} m de radio. El borde de la curva mide ${kp(k)} m. ¿Cuánto mide su ángulo central?`,
        datos: [D_ARCO],
        dibujo: figO(sector({ r: 6, th, rT: `${r} m`, thT: '?', lT: `${kp(k)} m`, arcoGrueso: true, alt: `Un arco de ${kp(k)} m en una circunferencia de ${r} m de radio; su ángulo central lleva «?».` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el ángulo central θ.' },
          { tipo: 'datos', texto: `El radio mide ${m_(r)} y el arco, ${kp(k)} m.` },
          { tipo: 'regla', texto: 'El arco es la parte θ de 360 de la circunferencia entera.', ecuacion: junto(['ℓ = ', frac(dH('θ'), '360'), ' · 2π · ', dO('r')]) },
          { tipo: 'cuentas', texto: 'La circunferencia entera y la parte que toma el arco:', ecuacion: junto([`L = 2π · ${r} = ${kp(2 * r)}`, FL, `θ = ${fx(k)} ÷ ${2 * r} · 360 = `, dF(`${th}°`)]) },
          { tipo: 'sentido', texto: `Se comprueba: ${th} ÷ 360 · ${kp(2 * r)} = ${kp(k)}.` },
        ],
        respuesta: [junto('θ = '), dF(`${th}°`)],
      };
    }
    if (t === 1) {
      const [th, r] = q.de(PARES_SEC), k = th * r * r / 360;
      return {
        enunciado: `Un sector circular de ${th}° mide ${kp(k)} cm². ¿Cuánto mide su radio?`,
        datos: [D_SEC],
        dibujo: figO(sector({ r: 6, th, rT: '?', thT: `${th}°`, alt: `Un sector de ${th}° y ${kp(k)} cm²; su radio lleva «?».` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el radio r del sector.' },
          { tipo: 'datos', texto: `El ángulo es de ${th}° y el área, ${kp(k)} cm².` },
          { tipo: 'regla', texto: 'El sector es la parte θ de 360 del círculo entero.', ecuacion: junto(['S = ', frac(dH('θ'), '360'), ' · π · ', sup2(dO('r'))]) },
          { tipo: 'cuentas', texto: 'El círculo entero, y de él el radio:', ecuacion: junto([`${kp(k)} · 360 ÷ ${th} = ${kp(r * r)}`, FL, `r² = ${r * r}`, FL, 'r = ', dF(cm(r))]) },
          { tipo: 'sentido', texto: `Se comprueba: ${th} ÷ 360 · π · ${r}² = ${kp(k)}.` },
        ],
        respuesta: [junto('r = '), dF(cm(r))],
      };
    }
    const [th, r] = q.de(PARES_ARCO.filter(([a, b]) => b >= 8)), k = th * r / 180, tot = k * PI + 2 * r;
    return {
      enunciado: `Un abanico tiene varillas de ${r} cm y se abre ${th}°. Se le cose una cinta por todo su contorno: el borde curvo y las dos varillas de los costados. ¿Cuánto mide la cinta?`,
      datos: [D_ARCO, D_PER],
      dibujo: figO(sector({ r: 6, th, rT: `${r} cm`, thT: `${th}°`, alt: `Un abanico abierto ${th}° con varillas de ${r} cm.` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el contorno del sector: el arco más los dos radios.' },
        { tipo: 'datos', texto: `El radio mide ${cm(r)} y el ángulo, ${th}°.` },
        { tipo: 'regla', texto: 'El arco es la parte θ de 360 de la circunferencia; el contorno le suma los dos radios.', ecuacion: junto(['ℓ = ', frac(dH('θ'), '360'), ' · 2π · ', dO('r')]) },
        { tipo: 'cuentas', texto: 'El arco y, después, el contorno:', ecuacion: junto([`ℓ = ${th} ÷ 360 · 2π · ${r} = ${kp(k)}`, FL, `${kp(k)} + ${2 * r} ≈ `, dF(cm(r2(tot)))]) },
        { tipo: 'sentido', texto: `Sin las varillas, la cinta mediría solo el arco, unos ${f(k * PI)} cm.` },
      ],
      respuesta: [junto(`${kp(k)} + ${2 * r} ≈ `), dF(cm(r2(tot)))],
    };
  }
  // «Ahora tú» de la idea 3. Tipos: el arco, el sector, el contorno, el ángulo desde el arco y el sector mayor (examen).
  function casoArco3(q) {
    const [th, r] = q.de(PARES_ARCO), k = th * r / 180;
    return { pregunta: `En una circunferencia de ${r} cm de radio, un ángulo central de ${th}° abarca un arco. ¿Cuánto mide el arco?`,
      datos: [D_ARCO],
      opciones: ops({ valor: k * PI, texto: kpU(k, 'cm') }, [
        { id: 'diam', valor: 2 * k * PI, texto: kpU(2 * k, 'cm'), error: 'GE19', siFuera: `Tomar ${th} de 360 está bien, pero la circunferencia es 2π · ${r}: con ${2 * r} cm como radio sale el doble.` },
        { id: 'media', valor: k / 2 * PI, texto: kpU(k / 2, 'cm'), error: 'GE19', siFuera: `Tomar ${th} de 360 está bien, pero de 2π · ${r}, la circunferencia entera, no de π · ${r}.` },
        { id: 'area', valor: th * r * r / 360 * PI, texto: kpU(th * r * r / 360, 'cm²'), error: 'GE4', siFuera: `π · ${r}² es el círculo: eso da el sector, una región. El arco es un largo.` },
      ], null),
      solucion: { texto: 'El arco es la parte θ de 360 de la circunferencia.', ecuacion: junto([`ℓ = ${th} ÷ 360 · 2π · ${r} = `, dF(kpU(k, 'cm'))]) } };
  }
  function casoSec3(q) {
    const [th, r] = q.de(PARES_SEC), k = th * r * r / 360;
    return { pregunta: `Un sector circular tiene ${r} m de radio y un ángulo central de ${th}°. ¿Cuánto mide su área?`,
      datos: [D_SEC],
      opciones: ops({ valor: k * PI, texto: kpU(k, 'm²') }, [
        { id: 'circ', valor: r * r * PI, texto: kpU(r * r, 'm²'), error: 'GE-LAC8', siFuera: `π · ${r}² es el círculo entero; el sector toma solo ${th} de sus 360°.` },
        { id: 'arco', valor: th * r / 180 * PI, texto: kpU(th * r / 180, 'm'), error: 'GE4', siFuera: 'Con 2π · r sale el arco, el borde curvo. El sector es la región, con π · r².' },
        { id: 'diam', valor: 4 * k * PI, texto: kpU(4 * k, 'm²'), error: 'GE19', siFuera: `Tomar ${th} de 360 está bien, pero el radio es ${m_(r)}: con el diámetro sale cuatro veces más.` },
      ], null),
      solucion: { texto: 'El sector es la parte θ de 360 del círculo.', ecuacion: junto([`S = ${th} ÷ 360 · π · ${r}² = `, dF(kpU(k, 'm²'))]) } };
  }
  function casoPer3(q) {
    const [th, r] = q.de(PARES_ARCO), k = th * r / 180, tx = (a, b) => `${kp(a)} + ${f(b)} cm`;
    return { pregunta: `Una tajada de pie tiene forma de sector de ${r} cm de radio y ${th}°. ¿Cuánto mide su contorno?`,
      datos: [D_ARCO, D_PER],
      opciones: ops({ valor: k * PI + 2 * r, texto: tx(k, 2 * r) }, [
        { id: 'sin', valor: k * PI, texto: kpU(k, 'cm'), error: 'GE-LAC4', siFuera: 'Ese es solo el borde curvo. El contorno también lleva los dos cortes rectos, que son radios.' },
        { id: 'uno', valor: k * PI + r, texto: tx(k, r), error: 'GE-LAC4', siFuera: `El arco está bien, pero los cortes rectos son dos radios, ${2 * r} cm en total.` },
        { id: 'diam', valor: 2 * k * PI + 2 * r, texto: tx(2 * k, 2 * r), error: 'GE19', siFuera: `Los dos radios están bien, pero el arco sale de 2π · ${r}, no de 2π · ${2 * r}.` },
      ], null),
      solucion: { texto: 'El contorno es el arco más los dos radios.', ecuacion: junto([`${th} ÷ 360 · 2π · ${r} + 2 · ${r} = `, dF(tx(k, 2 * r))]) } };
  }
  function casoAng3(q) {
    const [th, r] = q.de(PARES_ARCO), k = th * r / 180;
    return { pregunta: `Un columpio de cadenas de ${r} dm oscila, y el asiento recorre un arco de ${kp(k)} dm. ¿Cuánto mide el ángulo que barren las cadenas?`,
      datos: [D_ARCO],
      opciones: ops(th, [
        { id: 'diam', valor: th / 2, error: 'GE19', siFuera: `La circunferencia entera es 2π · ${r}, no 2π · ${2 * r}: el arco es una parte más grande de ella.` },
        { id: 'media', valor: 2 * th, error: 'GE19', siFuera: `La vuelta entera mide 2π · ${r}; tomar π · ${r} como vuelta duplica el ángulo.` },
        { id: 'mayor', valor: 360 - th, error: 'GE-LAC6', siFuera: `${360 - th}° es el resto de la vuelta, el arco que no recorre.` },
      ], x => `${f(x)}°`),
      solucion: { texto: 'El arco es la parte θ de 360 de la circunferencia.', ecuacion: junto([`θ = ${fx(k)} ÷ ${2 * r} · 360 = `, dF(`${th}°`)]) } };
  }
  function casoMayor3(q) {
    const [th, r] = q.de(PARES_SEC.filter(([a]) => a <= 120)), k = th * r * r / 360, km = r * r - k;
    return { pregunta: `De una pizza de ${r} dm de radio se come una tajada de ${th}°. ¿Cuánta pizza queda?`,
      datos: [D_SEC],
      opciones: ops({ valor: km * PI, texto: kpU(km, 'dm²') }, [
        { id: 'tajada', valor: k * PI, texto: kpU(k, 'dm²'), error: 'GE-LAC8', siFuera: `${kp(k)} dm² es la tajada que se comió; queda el resto del círculo.` },
        { id: 'entera', valor: r * r * PI, texto: kpU(r * r, 'dm²'), error: 'GE-LAC8', siFuera: 'Esa es la pizza entera. Falta restar la tajada.' },
        { id: 'arco', valor: (360 - th) * r / 180 * PI, texto: kpU((360 - th) * r / 180, 'dm'), error: 'GE4', siFuera: 'Con 2π · r sale el borde de lo que queda, un largo. Lo que queda de pizza es una región.' },
      ], null),
      solucion: { texto: `Queda el sector de 360° − ${th}° = ${360 - th}°.`, ecuacion: junto([`${360 - th} ÷ 360 · π · ${r}² = `, dF(kpU(km, 'dm²'))]) } };
  }

  // ======================= En el mundo: las salidas escalonadas del atletismo (idea 3) =======================
  // World Athletics, Technical Rules, regla 14.4: cada carril mide 1,22 m de ancho. En los 200 m se corre una curva,
  // media vuelta. Números propios en la pregunta (carril 4 frente al 2), no los de Predice.
  // Auditoría del 3 dic: el carril 1 se mide a 30 cm de su borde y los demás a 20 cm (Technical Rules, reglas 14.2 y 14.4), así que del
  // 1 al 2 el adelanto es unos 3,52 m; del 2 hacia afuera, cada carril suma π · 1,22 ≈ 3,83 m. Por eso la pregunta va del 2 al 4.
  const MUNDO_ARCO = {
    hecho: 'En los 200 m, los de afuera salen adelante',
    parrafos: [
      'En una pista de atletismo, cada carril mide 1,22 m de ancho, y las curvas son medias circunferencias. Quien corre por un carril de afuera da la curva con un radio más grande, así que su camino es más largo.',
      ['Para que todos corran lo mismo, la salida de cada carril de afuera se adelanta. Del carril 2 hacia afuera, en media vuelta, cada carril suma media circunferencia de 1,22 m de radio:',
        { linea: junto('π · 1,22 ≈ 3,83 m') },
        'Por eso, en los 200 m, desde el carril 2 cada corredor sale casi cuatro metros delante del que tiene a su lado por dentro.'],
    ],
    figura: figO(fc({ pts: { O: [0, 0] }, letra: { O: null }, arcs: [8, 9.22, 10.44, 11.66].map((r, k) => ({ centro: 'O', r, de: 90, a: 270, grosor: k === 0 || k === 3 ? 'contorno' : 'fino' })),
      segs: [], vista: { x: [-15, 6], y: [-12.5, 12.5] }, alto: 220, alt: 'Una curva de una pista de atletismo, vista desde arriba: media vuelta con tres carriles, el de adentro más corto que el de afuera.' })),
    pregunta: {
      texto: 'En los 200 m, ¿cuántos metros delante del carril 2 sale el carril 4?',
      opciones: [
        { id: 'c', texto: '≈ 7,7 m', correcta: true },
        { id: 'uno', texto: '≈ 3,8 m', error: 'GE19', siFuera: 'Eso es lo que suma un solo carril. Del 2 al 4 hay dos carriles, 2,44 m más de radio.' },
        { id: 'ancho', texto: '2,44 m', error: 'GE-LAC1', siFuera: '2,44 m es lo que crece el radio. El camino crece media circunferencia de ese radio: π veces más.' },
        { id: 'vuelta', texto: '≈ 15,3 m', error: 'GE-LAC8', siFuera: 'Esa sería una vuelta entera de 2,44 m de radio. En los 200 m se corre una sola curva: media vuelta.' },
      ],
      porque: 'Del carril 2 al 4 el radio crece 2 · 1,22 = 2,44 m, y media circunferencia de ese radio mide π · 2,44, unos 7,7 m.',
    },
    fuente: 'World Athletics, Technical Rules 14.2 y 14.4 (carriles de 1,22 m y línea de medida); IAAF Track and Field Facilities Manual (2008).',
  };

  const ideaArco = {
    id: 'arco-y-sector',
    titulo: 'Arco y sector circular',
    pregunta: '¿Qué parte de la vuelta toma un ángulo central?',
    temas: ['Longitud de arco', 'Área del círculo y sector circular'],
    pieza: GO,
    aprendizaje: 'Un ángulo central de θ grados toma θ partes de 360: su arco es esa parte de 2πr, y su sector, esa parte de πr².',
    actividad: 'Girar los topes de un aspersor y mirar el arco y el sector que moja.',
    lee: {
      tarjetas: [
        { titulo: 'Un aspersor que gira', texto: 'Un aspersor en el centro de un jardín gira entre dos topes y moja hasta 6 m. Lo que moja es un sector circular: la región entre dos radios y el arco que los une. Su borde mojado es un arco.',
          pieza: GO, dibujo: figO(jardin(90)) },
        { titulo: 'El ángulo central', texto: 'El ángulo entre los dos radios tiene su vértice en el centro: es un ángulo central, y se escribe θ. Una vuelta entera mide 360°.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira el tope. Mira qué parte de la vuelta toma el ángulo, y compara el arco y el sector con la circunferencia y el círculo enteros.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GO,
      consigna: 'El aspersor moja hasta 6 m y gira entre dos topes; el ángulo entre ellos se puede cambiar.',
      mision: { texto: 'Gira el tope hasta que el aspersor moje la tercera parte de su círculo.', logrado: v => v.th === 120,
        bien: 'Listo: 120° es la tercera parte de 360°.' },
      voz: 'Gira el tope y mira el arco y el sector.',
      leyenda: [
        { s: dH('θ'), t: 'el ángulo entre los topes' },
        { s: dO('r'), t: 'el alcance del aspersor' },
        { s: 'ℓ', t: 'el arco mojado' },
        { s: 'S', t: 'el sector mojado' },
      ],
      controles: [{ id: 'th', etiqueta: 'ángulo', min: 30, max: 330, paso: 30, inicio: 90, unidad: '°', decimales: 0, color: 'c-h' }],
      dibujo: v => ({ datos: jardin(v.th), estado: {} }),
      lectura: lecturaJardin,
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['La pizza tiene 30 cm de diámetro.', 'Se corta en 6 tajadas iguales, desde el centro.', 'π vale unos 3,14.'],
      voz: 'Cada tajada es un sector. ¿Cuánto mide su borde curvo?',
      opciones: [
        { id: 'c', texto: '≈ 15,7 cm', correcta: true },
        { id: 'cuerda', texto: '15 cm', error: 'GE-LAC6', siFuera: '15 cm es el corte recto entre las puntas del borde, la cuerda. El borde curvo es un poco más largo.' },
        { id: 'diam', texto: '≈ 31,4 cm', error: 'GE19', siFuera: 'Tomar la sexta parte está bien, pero de la circunferencia de 30 cm de diámetro: 30π, no 2π · 30.' },
        { id: 'area', texto: '≈ 117,8 cm²', error: 'GE4', siFuera: 'Eso es lo que cubre la tajada, su área. El borde curvo es un largo, en centímetros.' },
      ],
      dibujo: figO(pizza({ dT: '30 cm', alt: 'Una pizza de 30 cm de diámetro cortada en 6 tajadas iguales; una tajada está sombreada.' })),
      revelar: figO(pizza({ dT: '30 cm', thT: '60°', arco: true, lT: '5π ≈ 15,7 cm', alt: 'La misma pizza: la tajada tiene 60°, y su borde curvo mide 5π cm, unos 15,7 cm.' })),
      coincide: 'Coincide: la tajada toma 60° de 360°, la sexta parte de 30π cm.',
      noCoincide: 'Revisemos: la circunferencia mide 30π cm, y la tajada toma la sexta parte: 5π, unos 15,7 cm.',
    },
    mira: {
      haz: ['Mide toda la vuelta', 'Toma la sexta parte', 'Compara arco y cuerda', 'Mide lo que cubre la tajada'],
      pieza: GO,
      datos: MIRA3,
      voz: 'Cada tajada toma su parte de la vuelta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las 6 tajadas reparten los 360° de la vuelta:', ecuacion: junto([dH('θ'), ' = 360 ÷ 6 = 60°']) },
        { estado: { corte: 1 }, texto: 'La circunferencia entera, con el diámetro de 30 cm:', ecuacion: junto('L = π · 30 = 30π') },
        { estado: { corte: 2 }, texto: 'La tajada toma 60 de 360, la sexta parte:', ecuacion: junto('ℓ = 30π ÷ 6 = 5π ≈ 15,71 cm') },
        { estado: { corte: 3 }, texto: 'El corte recto entre sus puntas mide 15 cm: el triángulo de dos radios y 60° es equilátero. El arco, curvo, es un poco más largo que esa cuerda.' },
        // Lector en frío del 3 dic: S = ℓ · r ÷ 2 salía solo en Datos (ejemplo 14). Aquí se ve antes de la regla.
        { estado: { corte: 3 }, texto: 'Lo que cubre la tajada también sale de su arco: es como un triángulo de base el arco y altura el radio, 15 cm. El arco por el radio, entre 2:', ecuacion: junto('S = 5π · 15 ÷ 2 = 37,5π ≈ 117,81 cm²') },
      ],
    },
    regla: {
      texto: 'Un ángulo central de θ grados toma la parte θ de 360 de la vuelta. Su arco es esa parte de la circunferencia, y su sector, esa parte del círculo. El contorno del sector es el arco más sus dos radios. Si ya se sabe el arco, el sector es el arco por el radio, entre 2.',
      ecuacion: [junto(['ℓ = ', frac(dH('θ'), '360'), ' · 2π · ', dO('r')]), RL, junto(['S = ', frac(dH('θ'), '360'), ' · π · ', sup2(dO('r'))]), RL, junto(['S = ℓ · ', dO('r'), ' ÷ 2'])],
      condicion: 'θ es un ángulo central, con su vértice en el centro, medido en grados, y r es el radio del arco.',
      voz: 'La parte del ángulo es la parte del arco.',
      dibujo: figO(sector({ r: 6, th: 100, rT: 'r', thT: 'θ', lT: 'ℓ', arcoGrueso: true, alt: 'Un sector de radio r y ángulo central θ; su arco es ℓ.' })),
    },
    mundo: MUNDO_ARCO,
    resuelve: { pieza: GO, generar: resuelveArco },
    ahoraTu: {
      pieza: GO,
      voz: 'Primero, qué parte de 360° toma el ángulo.',
      generar(s) { return conCuatro([casoArco3, casoSec3, casoPer3, casoAng3, casoMayor3][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: corona y segmento circular =======================
  // Objeto de la primera pantalla: una pileta redonda con su vereda alrededor (escena «circular», tipo «pileta»; dibujo
  // de prueba). Cambia: el radio de afuera de la vereda. · Permanece: la pileta de 3 m de radio. · Progresa: la vereda
  // crece más rápido que su ancho. · Se reserva: el ancho como radio (la predicción). · Debe verse: la vereda es el
  // círculo grande menos la pileta.
  //   corona(o): centro O(0; 0), radios o.r y o.R. o.rT, o.RT: rótulos (naranja y turquesa); o.anchoT: rótulo del ancho;
  //   o.agua: la pileta con agua; o.reg: sombrea la corona; o.vista, o.alto, o.alt, o.obj.
  function corona(o) {
    const r = o.r, R = o.R, C = [0, 0];
    const pts = { O: C, '~r': polar(C, r, o.angR === undefined ? 200 : o.angR), '~R': polar(C, R, o.angRR === undefined ? 330 : o.angRR), '~a1': polar(C, r, 70), '~a2': polar(C, R, 70) };
    const segs = [], lados = [];
    if (o.rT) { segs.push(['O', '~r', { color: 'o', grosor: 'variable', desde: o.rDesde }]); lados.push(lado('O', '~r', o.rT, { color: 'o', desde: o.rDesde })); }
    // o.RFuera: el rótulo de R va fuera del círculo grande, junto a la punta (lector en frío del 3 dic: «R = 7 m» quedaba
    // dentro de la pileta, cruzado por la línea).
    const libres = [];
    if (o.RT) { segs.push(['O', '~R', { color: 'i', grosor: 'variable', desde: o.RDesde }]); if (o.RFuera) libres.push({ en: '~R', dir: o.angRR === undefined ? 330 : o.angRR, dist: 5, texto: o.RT, color: 'i', desde: o.RDesde }); else lados.push(lado('O', '~R', o.RT, { color: 'i', ref: [0, -R], desde: o.RDesde })); }
    if (o.anchoT) { segs.push(['~a1', '~a2', { grosor: 'contorno', desde: o.aDesde }]); lados.push(lado('~a1', '~a2', o.anchoT, { desde: o.aDesde })); }
    const regs = [];
    if (o.reg !== false) regs.push({ puntos: coronaPts(C, r, R), opacidad: 0.16, desde: o.regDesde });
    const k = R * 1.25;
    return fc({ pts, letra: { O: null }, segs, regs, circs: [{ centro: 'O', r, grosor: 'contorno' }, { centro: 'O', r: R, grosor: 'contorno' }], lados, libres: libres.length ? libres : undefined,
      obj: o.obj || { tipo: 'pileta', agua: { centro: 'O', r } }, vista: o.vista || { x: [-k * 1.3, k * 1.3], y: [-k, k] }, alto: o.alto || 220, alt: o.alt });
  }
  const PR = 3;
  const piletaJuego = R => corona({ r: PR, R, rT: 'r', RT: 'R', RFuera: true, vista: { x: [-10.5, 10.5], y: [-8.6, 8.6] }, alto: 250,
    alt: `Una pileta redonda de 3 m de radio con una vereda alrededor, hasta ${f(R)} m del centro.` });
  const lecturaPileta = v => [`vereda = ${kp(v.R * v.R - 9)} m²${SEP}pileta = 9π m²`];
  //   segmento(o): la circunferencia de radio o.r con la cuerda AB que abarca o.th grados (simétrica arriba); o.tri:
  //   dibuja el triángulo OAB; o.rT, o.thT, o.cT; o.obj (la ventana), o.alt.
  function segmento(o) {
    const r = o.r, th = o.th, C = [0, 0], de = 90 - th / 2, a = 90 + th / 2;
    const pts = { O: C, A: polar(C, r, de), B: polar(C, r, a) };
    const segs = [['A', 'B', { grosor: 'variable' }]], lados = [];
    if (o.tri) segs.push(['O', 'A', { color: o.rT ? 'o' : undefined, grosor: 'contorno', desde: o.tDesde }], ['O', 'B', { grosor: 'contorno', desde: o.tDesde }]);
    if (o.rT) lados.push(lado('O', 'A', o.rT, { color: 'o', ref: [-r, r], desde: o.tDesde }));
    if (o.cT) lados.push(lado('A', 'B', o.cT, { ref: [0, 0] }));
    const regs = [{ puntos: arcoPts(C, r, de, a), opacidad: 0.2 }];
    if (o.triReg) regs.push({ puntos: [C, pts.A, pts.B], opacidad: 0.08, desde: o.tDesde });
    const angs = o.thT ? [{ en: 'O', de: 'A', a: 'B', texto: o.thT, color: 'h', radio: 14, desde: o.tDesde }] : [];
    return fc({ pts, letra: o.letras ? {} : { O: null, A: null, B: null }, segs, regs, angs, circs: [{ centro: 'O', r, grosor: 'contorno' }], lados,
      obj: o.obj, vista: o.vista || { x: [-r * 1.45, r * 1.45], y: [-r * 1.12, r * 1.12] }, alto: o.alto || 240, alt: o.alt });
  }

  const D_COR = ['Corona de radios R y r: ', junto(['S = π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')'])];
  const D_SEG = 'Segmento circular: es su sector menos el triángulo que forman los dos radios y la cuerda.';
  const D_TRI = 'Área de un triángulo: base por altura entre 2.';
  const D_EQ = ['Triángulo equilátero de lado a: ', junto(['S = a² · √3 ÷ 4'])];
  const D_TAN = 'El radio que va al punto de tangencia es perpendicular a la cuerda tangente y la parte en dos mitades.';
  const D_PIT = 'Pitágoras: en un triángulo rectángulo, la hipotenusa al cuadrado es la suma de los cuadrados de los catetos.';

  // Los 15 ejemplos (cuentas rehechas aparte, idea 4): 16π ≈ 50,27 cm²; 35π ≈ 109,96 cm²; 9π ≈ 28,27 m²;
  // 9π − 18 ≈ 10,27 cm²; 64π ≈ 201,06 mm²; 3 m y 6 m; 25π ≈ 78,54 cm²; 6π − 9√3 ≈ 3,26 cm²; 8π ≈ 25,13 m²;
  // 12π − 9√3 ≈ 22,11 cm²; 80π cm² (A); 144π cm² (E); 25π − 50 cm² (D); 7π cm² (C); 11 cm (B).
  const EJ4 = [];
  EJ4.push({ nivel: 1, titulo: 'Una corona',
    figura: figO(corona({ r: 3, R: 5, rT: '3 cm', RT: '5 cm', obj: { tipo: 'examen' }, alt: 'Una corona circular entre dos circunferencias con el mismo centro, de 3 cm y 5 cm de radio.' })),
    enunciado: 'Dos circunferencias con el mismo centro tienen 3 cm y 5 cm de radio. ¿Cuánto mide la corona que queda entre ellas?',
    datos: [D_COR],
    solucion: [{ texto: 'Se elevan los radios y después se resta:', ecuacion: junto(['S = π · (5² − 3²) = π · (25 − 9) = 16π ≈ ', dF('50,27 cm²')]) }],
    respuesta: [junto('S = 16π ≈ '), dF('50,27 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Un disco con agujero',
    enunciado: 'Un disco tiene 12 cm de diámetro y un agujero en el centro de 2 cm de diámetro. ¿Cuánto mide su área?',
    datos: [D_COR, D_D],
    solucion: [{ texto: 'Los radios son 6 cm y 1 cm:', ecuacion: junto('6² − 1² = 36 − 1 = 35') },
      { texto: 'Por π:', ecuacion: junto(['S = 35π ≈ ', dF('109,96 cm²')]) }],
    respuesta: [junto('S = 35π ≈ '), dF('109,96 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Una vereda de 1 m',
    figura: figO(corona({ r: 4, R: 5, rT: '4 m', anchoT: '1 m', alt: 'Una pileta de 4 m de radio con una vereda de 1 m de ancho alrededor.' })),
    enunciado: 'Una pileta redonda tiene 4 m de radio, y la rodea una vereda de 1 m de ancho. ¿Cuánto mide la vereda?',
    datos: [D_COR],
    solucion: [{ texto: 'El radio de afuera es 4 m más 1 m:', ecuacion: junto('R = 4 + 1 = 5') },
      { texto: 'La vereda es la corona:', ecuacion: junto(['S = π · (5² − 4²) = 9π ≈ ', dF('28,27 m²')]) }],
    respuesta: [junto('S = 9π ≈ '), dF('28,27 m²')] });
  EJ4.push({ nivel: 1, titulo: 'Un segmento de 90°',
    figura: figO(segmento({ r: 6, th: 90, tri: true, rT: '6 cm', thT: '90°', alt: 'Un segmento circular entre una cuerda AB y su arco; los radios OA y OB, de 6 cm, forman 90°.' })),
    enunciado: 'En una circunferencia de 6 cm de radio, una cuerda une los extremos de dos radios perpendiculares. ¿Cuánto mide el segmento circular más chico que corta?',
    datos: [D_SEC, D_SEG, D_TRI],
    solucion: [{ texto: 'El sector de 90° es la cuarta parte del círculo:', ecuacion: junto('90 ÷ 360 · π · 6² = 9π') },
      { texto: 'El triángulo de los dos radios es rectángulo: un radio es la base y el otro la altura.', ecuacion: junto('6 · 6 ÷ 2 = 18') },
      { texto: 'El segmento es la resta:', ecuacion: junto(['9π − 18 ≈ ', dF('10,27 cm²')]) }],
    respuesta: [junto('9π − 18 ≈ '), dF('10,27 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Una arandela',
    enunciado: 'Una arandela metálica es una corona de 10 mm de radio exterior y 6 mm de radio interior. ¿Cuánto mide su área?',
    datos: [D_COR],
    solucion: [{ texto: 'Primero cada radio al cuadrado, después la resta:', ecuacion: junto(['S = π · (100 − 36) = 64π ≈ ', dF('201,06 mm²')]) }],
    respuesta: [junto('S = 64π ≈ '), dF('201,06 mm²')] });

  EJ4.push({ nivel: 2, titulo: 'Un radio el doble del otro',
    enunciado: 'Una corona mide 27π m², y su radio mayor es el doble del menor. ¿Cuánto mide cada radio?',
    datos: [D_COR],
    solucion: [{ texto: 'Si el radio menor es r, el mayor es 2r, y su cuadrado es 4r²:', ecuacion: junto('π · (4r² − r²) = 3π · r²') },
      { texto: 'Eso es 27π:', ecuacion: junto(['3r² = 27', FL, 'r² = 9', FL, 'r = 3']) },
      { texto: 'El radio mayor es el doble:', ecuacion: junto(['R = 2 · 3 = 6']) }],
    respuesta: [dF('r = 3 m y R = 6 m')] });
  EJ4.push({ nivel: 2, titulo: 'Una cuerda que toca la chica',
    figura: figO(fc({ pts: { O: [0, 0], A: [-5.12, 2], B: [5.12, 2], T: [0, 2] }, ver: { T: { lado: 225 } }, fijas: ['T'], letra: { O: null }, segs: [['A', 'B', { grosor: 'variable' }], ['O', 'T', { color: 'o', grosor: 'contorno' }], ['O', 'B', { color: 'i', grosor: 'contorno' }]],
      circs: [{ centro: 'O', r: 2, grosor: 'contorno' }, { centro: 'O', r: 5.5, grosor: 'contorno' }], regs: [{ puntos: coronaPts([0, 0], 2, 5.5), opacidad: 0.14 }], angs: [{ en: 'T', de: 'B', a: 'O', radio: 8 }],
      lados: [lado('A', 'B', '10 cm', { ref: [0, 0] })], vista: { x: [-8.5, 8.5], y: [-6.7, 7.5] }, alto: 210,
      alt: 'Dos circunferencias con el mismo centro O: la cuerda AB de la mayor, de 10 cm, toca a la menor en T.' + NO_ESC })),
    enunciado: 'En dos circunferencias con el mismo centro, la cuerda AB de la mayor mide 10 cm y toca a la menor en un solo punto T. ¿Cuánto mide la corona?',
    datos: [D_COR, D_TAN, D_PIT],
    solucion: [{ texto: 'OT es el radio menor, y cae a escuadra en el medio de AB: TB = 5. El triángulo OTB es rectángulo, con OB, el radio mayor, de hipotenusa:', ecuacion: junto('R² = r² + 5²') },
      { texto: 'Así, R² − r² es 25, aunque no se sepa cada radio:', ecuacion: junto(['S = π · (R² − r²) = 25π ≈ ', dF('78,54 cm²')]) }],
    respuesta: [junto('S = 25π ≈ '), dF('78,54 cm²')] });
  EJ4.push({ nivel: 2, titulo: 'Un segmento de 60°',
    figura: figO(segmento({ r: 6, th: 60, tri: true, rT: '6 cm', thT: '60°', alt: 'Un segmento circular cuya cuerda AB forma, con los radios OA y OB de 6 cm, un ángulo de 60° en O.' })),
    enunciado: 'En una circunferencia de 6 cm de radio, una cuerda abarca un ángulo central de 60°. ¿Cuánto mide el segmento circular que corta?',
    datos: [D_SEC, D_SEG, D_EQ, '√3 ≈ 1,732'],
    solucion: [{ texto: 'El sector de 60° es la sexta parte del círculo:', ecuacion: junto('60 ÷ 360 · π · 6² = 6π') },
      { texto: 'El triángulo de dos radios con 60° es equilátero, de lado 6:', ecuacion: junto('6² · √3 ÷ 4 = 9√3') },
      { texto: 'El segmento:', ecuacion: junto(['6π − 9√3 ≈ ', dF('3,26 cm²')]) }],
    respuesta: [junto('6π − 9√3 ≈ '), dF('3,26 cm²')] });
  EJ4.push({ nivel: 2, titulo: 'Media corona por sus diámetros',
    figura: figO(fc({ pts: { O: [0, 0], A: [-5, 0], B: [5, 0], C: [-3, 0], D: [3, 0], '~t': [0, 5] }, letra: { O: null, A: null, B: null, C: null, D: null }, segs: [['A', 'C', { grosor: 'contorno' }], ['D', 'B', { grosor: 'contorno' }]],
      arcs: [{ centro: 'O', r: 5, de: 0, a: 180, grosor: 'contorno' }, { centro: 'O', r: 3, de: 0, a: 180, grosor: 'contorno' }], regs: [{ puntos: coronaPts([0, 0], 3, 5, 0, 180), opacidad: 0.16 }],
      cotas: [{ de: 'A', a: 'B', texto: '10 m', ref: '~t', dist: 44 }, { de: 'C', a: 'D', texto: '6 m', ref: '~t' }], vista: { x: [-7, 7], y: [-3.5, 6] }, alto: 180,
      alt: 'Media corona: entre una semicircunferencia de 10 m de diámetro y otra de 6 m, con el mismo centro.' })),
    enunciado: 'Un camino tiene forma de media corona, entre dos semicircunferencias con el mismo centro, de 10 m y 6 m de diámetro. ¿Cuánto mide su área?',
    datos: [D_COR, D_D],
    solucion: [{ texto: 'Los radios son 5 m y 3 m. La corona entera:', ecuacion: junto('π · (5² − 3²) = 16π') },
      { texto: 'La mitad:', ecuacion: junto(['16π ÷ 2 = 8π ≈ ', dF('25,13 m²')]) }],
    respuesta: [junto('S = 8π ≈ '), dF('25,13 m²')] });
  EJ4.push({ nivel: 2, titulo: 'Un segmento de 120°',
    figura: figO(segmento({ r: 6, th: 120, tri: true, rT: '6 cm', thT: '120°', alt: 'Un segmento circular cuya cuerda AB abarca 120° en el centro O; los radios miden 6 cm.' })),
    enunciado: 'En una circunferencia de 6 cm de radio, una cuerda abarca un ángulo central de 120°. ¿Cuánto mide el segmento circular más chico que corta?',
    datos: [D_SEC, D_SEG, D_TRI, 'En el triángulo de dos radios con 120°, la altura sobre la cuerda mide medio radio, y la cuerda mide r · √3.', '√3 ≈ 1,732'],
    solucion: [{ texto: 'El sector de 120° es la tercera parte del círculo:', ecuacion: junto('120 ÷ 360 · π · 6² = 12π') },
      { texto: 'El triángulo tiene la cuerda 6√3 como base y medio radio, 3, de altura:', ecuacion: junto('6√3 · 3 ÷ 2 = 9√3') },
      { texto: 'El segmento:', ecuacion: junto(['12π − 9√3 ≈ ', dF('22,11 cm²')]) }],
    respuesta: [junto('12π − 9√3 ≈ '), dF('22,11 cm²')] });

  // Nivel 3 (letras de la correcta: A, E, D, C, B).
  EJ4.push({ nivel: 3, titulo: 'Radios en razón',
    enunciado: 'Los radios de dos circunferencias con el mismo centro están en la razón de 3 a 2 y suman 20 cm. ¿Cuánto mide la corona que forman?',
    alternativas: ['80π cm²', '16π cm²', '144π cm²', '208π cm²', '64π cm²'],
    datos: [D_COR],
    solucion: [{ texto: 'Los radios son 3 y 2 partes de las 5 que suman 20: cada parte mide 4.', ecuacion: junto(['R = 3 · 4 = 12', Y, 'r = 2 · 4 = 8']) },
      { texto: 'La corona:', ecuacion: junto(['π · (144 − 64) = 80π ≈ ', dF('251,33 cm²')]) },
      { texto: '16π cm² resta los radios antes de elevar, π · (12 − 8)²; 144π cm² es el círculo grande; 208π cm² suma los dos círculos; 64π cm² es el chico.' }],
    respuesta: [junto('80π cm² ≈ '), dF('251,33 cm²')], fuente: 'una pregunta parecida de San Marcos, admisión 2026-II (jardín con radios en razón).' });
  EJ4.push({ nivel: 3, titulo: 'La cuerda tangente',
    enunciado: 'En dos circunferencias con el mismo centro, una cuerda de la mayor mide 24 cm y es tangente a la menor. ¿Cuánto mide la corona?',
    alternativas: ['576π cm²', '12π cm²', '24π cm²', '288π cm²', '144π cm²'],
    datos: [D_COR, D_TAN, D_PIT],
    solucion: [{ texto: 'El radio menor cae a escuadra en el medio de la cuerda, que queda en dos mitades de 12 cm. Con el radio mayor forma un triángulo rectángulo:', ecuacion: junto('R² − r² = 12² = 144') },
      { texto: 'La corona:', ecuacion: junto(['S = π · 144 = 144π ≈ ', dF('452,39 cm²')]) },
      { texto: '576π cm² usa la cuerda entera en vez de su mitad; 12π cm² y 24π cm² no elevan al cuadrado; 288π cm² eleva 24 al cuadrado y lo parte entre 2.' }],
    respuesta: [junto('144π cm² ≈ '), dF('452,39 cm²')] });
  EJ4.push({ nivel: 3, titulo: 'El segmento de un cuarto',
    enunciado: 'En una circunferencia de 10 cm de radio, una cuerda abarca un ángulo central de 90°. ¿Cuánto mide el segmento circular más chico?',
    alternativas: ['25π cm²', '50 cm²', '100π − 50 cm²', '25π − 50 cm²', '75π + 50 cm²'],
    datos: [D_SEC, D_SEG, D_TRI],
    solucion: [{ texto: 'El sector de 90°:', ecuacion: junto('π · 10² ÷ 4 = 25π') },
      { texto: 'El triángulo rectángulo de los dos radios:', ecuacion: junto('10 · 10 ÷ 2 = 50') },
      { texto: 'El segmento es la resta:', ecuacion: junto(['25π − 50 ≈ ', dF('28,54 cm²')]) },
      { texto: '25π cm² es el sector entero; 50 cm² es el triángulo; 100π − 50 cm² resta el triángulo del círculo entero; 75π + 50 cm² es el segmento más grande, el resto del círculo.' }],
    respuesta: [junto('25π − 50 cm² ≈ '), dF('28,54 cm²')] });
  EJ4.push({ nivel: 3, titulo: 'Entre dos cuadrantes',
    figura: figO(fc({ pts: { O: [0, 0], A: [8, 0], B: [0, 8], C: [6, 0], D: [0, 6], '~t': [4, 4] }, letra: { O: 'O', A: null, B: null, C: null, D: null }, segs: [['O', 'A', { grosor: 'contorno' }], ['O', 'B', { grosor: 'contorno' }], ['O', 'C', { color: 'o', grosor: 'variable' }]],
      arcs: [{ centro: 'O', r: 8, de: 0, a: 90, grosor: 'contorno' }, { centro: 'O', r: 6, de: 0, a: 90, grosor: 'contorno' }], regs: [{ puntos: coronaPts([0, 0], 6, 8, 0, 90), opacidad: 0.16 }],
      // Lector en frío del 3 dic: sin letras A a D (se confundían con las alternativas), la llave de R desde O y con su color.
      angs: [{ en: 'O', de: 'A', a: 'B', radio: 8 }], cotas: [{ de: 'O', a: 'B', texto: '8 cm', color: 'i', ref: '~t' }], lados: [lado('O', 'C', '6 cm', { color: 'o', ref: '~t' })], vista: { x: [-4, 10], y: [-2.5, 10] }, alto: 210,
      alt: 'Dos cuadrantes con el mismo centro O, de 8 cm y 6 cm de radio; la franja entre ellos está sombreada.' })),
    enunciado: 'Dos cuartos de círculo tienen el mismo centro O y el mismo ángulo recto, con radios de 8 cm y 6 cm. ¿Cuánto mide la franja entre sus arcos?',
    alternativas: ['28π cm²', 'π cm²', '7π cm²', '14π cm²', '16π cm²'],
    datos: [D_COR],
    solucion: [{ texto: 'Es la cuarta parte de la corona de radios 8 y 6:', ecuacion: junto('π · (64 − 36) = 28π') },
      { texto: 'La cuarta parte:', ecuacion: junto(['28π ÷ 4 = 7π ≈ ', dF('21,99 cm²')]) },
      { texto: '28π cm² es la corona entera; π cm² resta los radios antes de elevar; 14π cm² toma la mitad; 16π cm² es el cuarto de círculo grande.' }],
    respuesta: [junto('7π cm² ≈ '), dF('21,99 cm²')], fuente: 'una pregunta parecida de San Marcos, admisión 2027-I.' });
  EJ4.push({ nivel: 3, titulo: 'Ancho y área',
    enunciado: 'Una corona tiene 6 cm de ancho y mide 96π cm². ¿Cuánto mide su radio mayor?',
    alternativas: ['≈ 9,8 cm', '11 cm', '16 cm', '8 cm', '5 cm'],
    datos: [D_COR, ['Diferencia de cuadrados: ', junto('R² − r² = (R − r) · (R + r)')]],
    solucion: [{ texto: 'La corona da R² − r² = 96, y el ancho es R − r = 6:', ecuacion: junto(['6 · (R + r) = 96', FL, 'R + r = 16']) },
      { texto: 'Dos radios que suman 16 y cuya diferencia es 6:', ecuacion: junto(['R = (16 + 6) ÷ 2 = ', dF('11 cm')]) },
      { texto: '≈ 9,8 cm toma 96 como R²; 16 cm es la suma de los radios; 8 cm es la mitad de esa suma; 5 cm es el radio menor.' }],
    respuesta: [junto('R = '), dF('11 cm')] });

  // ---------- Predice de la idea 4 ----------
  const PRED4 = 'Una vereda de 2 m de ancho rodea una pileta redonda de 5 m de radio. ¿Cuánto mide el área de la vereda?';
  const piletaPred = (o = {}) => corona(Object.assign({ r: 5, R: 7, rT: '5 m', anchoT: '2 m', vista: { x: [-11.5, 11.5], y: [-8.5, 8.5] }, alto: 230,
    alt: 'Una pileta redonda de 5 m de radio, rodeada por una vereda de 2 m de ancho.' }, o));
  const MIRA4 = piletaPred({ RT: 'R = 7 m', RFuera: true, RDesde: 0, rDesde: 2, alt: 'La pileta de 5 m de radio y la vereda hasta 7 m del centro: el círculo grande menos la pileta.' });

  // «Así se resuelve» (tres tipos): la media corona por diámetros, el segmento de 90° y la cuerda tangente.
  function resuelveCorona(s) {
    const q = azar(s + 900), t = s % 3;
    if (t === 0) {
      const R = q.ent(4, 12), r = q.ent(2, R - 1), k = (R * R - r * r) / 2;
      return {
        enunciado: `Una mesa tiene forma de media corona: su borde de afuera es una semicircunferencia de ${2 * R} dm de diámetro y el de adentro, otra de ${2 * r} dm, con el mismo centro. ¿Cuánto mide su área?`,
        datos: [D_COR, D_D],
        dibujo: figO(fc({ pts: { O: [0, 0], A: [-5, 0], B: [5, 0], C: [-5 * r / R, 0], D: [5 * r / R, 0], '~t': [0, 5] }, letra: { O: null, A: null, B: null, C: null, D: null }, segs: [['A', 'C', { grosor: 'contorno' }], ['D', 'B', { grosor: 'contorno' }]],
          arcs: [{ centro: 'O', r: 5, de: 0, a: 180, grosor: 'contorno' }, { centro: 'O', r: 5 * r / R, de: 0, a: 180, grosor: 'contorno' }], regs: [{ puntos: coronaPts([0, 0], 5 * r / R, 5, 0, 180), opacidad: 0.16 }],
          cotas: [{ de: 'A', a: 'B', texto: `${2 * R} dm`, ref: '~t', dist: 44 }, { de: 'C', a: 'D', texto: `${2 * r} dm`, ref: '~t' }], vista: { x: [-7, 7], y: [-3.5, 6] }, alto: 180,
          alt: `Una mesa con forma de media corona, entre semicircunferencias de ${2 * R} dm y ${2 * r} dm de diámetro.` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área de la media corona.' },
          { tipo: 'datos', texto: `Los diámetros miden ${2 * R} dm y ${2 * r} dm: los radios son ${R} dm y ${r} dm.` },
          { tipo: 'regla', texto: 'La corona entera es el círculo grande menos el chico; la mesa es la mitad.', ecuacion: junto(['S = π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')']) },
          { tipo: 'cuentas', texto: 'La corona entera y su mitad:', ecuacion: junto([`π · (${R}² − ${r}²) = ${kp(2 * k)}`, FL, `${kp(2 * k)} ÷ 2 = ${kp(k)} ≈ `, dF(`${f(k * PI)} dm²`)]) },
          { tipo: 'sentido', texto: 'Con los diámetros como radios saldría cuatro veces más: el radio es la mitad del diámetro.' },
        ],
        respuesta: [junto(`S = ${kp(k)} ≈ `), dF(`${f(k * PI)} dm²`)],
      };
    }
    if (t === 1) {
      const r = 2 * q.ent(5, 30), k = r * r / 4, tri = r * r / 2, val = k * PI - tri;
      return {
        enunciado: `Un travesaño recto une dos puntos del marco de una ventana redonda de ${r} cm de radio, y los radios a esos puntos forman 90°. ¿Cuánto vidrio queda entre el travesaño y el arco más chico?`,
        datos: [D_SEC, D_SEG, D_TRI],
        dibujo: figO(segmento({ r: 6, th: 90, tri: true, rT: `${r} cm`, thT: '90°', obj: { tipo: 'ventana', marco: { centro: 'O', r: 6 } }, vista: { x: [-10.5, 10.5], y: [-7.8, 7.8] }, alto: 220,
          alt: `Una ventana redonda de ${r} cm de radio con un travesaño recto; los radios a sus puntas forman 90°.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el segmento circular entre el travesaño y el arco.' },
          { tipo: 'datos', texto: `El radio mide ${cm(r)} y el ángulo central, 90°.` },
          { tipo: 'regla', texto: 'El segmento es el sector menos el triángulo de los dos radios y la cuerda.', ecuacion: junto(['S = ', frac(dH('θ'), '360'), ' · π · ', sup2(dO('r'))]) },
          { tipo: 'cuentas', texto: 'El sector de 90°, el triángulo rectángulo y la resta:', ecuacion: junto([`π · ${r}² ÷ 4 = ${kp(k)}`, FL, `${r} · ${r} ÷ 2 = ${f(tri)}`, FL, `${kp(k)} − ${f(tri)} ≈ `, dF(cm2(r2(val)))]) },
          { tipo: 'sentido', texto: `El segmento es menos de la tercera parte del sector, de unos ${f(k * PI)} cm²: casi todo el sector es triángulo.` },
        ],
        respuesta: [junto(`${kp(k)} − ${f(tri)} ≈ `), dF(cm2(r2(val)))],
      };
    }
    const c = 2 * q.ent(3, 20), h = c / 2, k = h * h;
    return {
      enunciado: `Dos circunferencias tienen el mismo centro. Una cuerda de la mayor, de ${c} m, toca a la menor en un solo punto. ¿Cuánto mide la corona entre ellas?`,
      datos: [D_COR, D_TAN, D_PIT],
      dibujo: figO(fc({ pts: { O: [0, 0], A: [-5.12, 2], B: [5.12, 2], T: [0, 2] }, ver: { T: { lado: 225 } }, fijas: ['T'], letra: { O: null }, segs: [['A', 'B', { grosor: 'variable' }], ['O', 'T', { color: 'o', grosor: 'contorno' }], ['O', 'B', { color: 'i', grosor: 'contorno' }]],
        circs: [{ centro: 'O', r: 2, grosor: 'contorno' }, { centro: 'O', r: 5.5, grosor: 'contorno' }], regs: [{ puntos: coronaPts([0, 0], 2, 5.5), opacidad: 0.14 }], angs: [{ en: 'T', de: 'B', a: 'O', radio: 8 }],
        lados: [lado('A', 'B', `${c} m`, { ref: [0, 0] })], vista: { x: [-8.5, 8.5], y: [-6.7, 7.5] }, alto: 210, alt: `Dos circunferencias con el mismo centro; la cuerda AB de la mayor, de ${c} m, toca a la menor en T.` + NO_ESC })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área de la corona.' },
        { tipo: 'datos', texto: `La cuerda mide ${m_(c)} y es tangente a la circunferencia menor. No se conoce ningún radio.` },
        { tipo: 'regla', texto: 'La corona es π por la diferencia de los cuadrados de los radios. El radio menor cae a escuadra en el medio de la cuerda, y con el radio mayor forma un triángulo rectángulo.', ecuacion: junto(['S = π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')']) },
        { tipo: 'cuentas', texto: 'Con Pitágoras en el triángulo, la diferencia de cuadrados es la media cuerda al cuadrado:', ecuacion: junto([`R² − r² = ${h}² = ${k}`, FL, `S = ${kp(k)} ≈ `, dF(m2(r2(k * PI)))]) },
        { tipo: 'sentido', texto: 'No hizo falta ningún radio: todas las coronas con esa cuerda tangente miden lo mismo.' },
      ],
      respuesta: [junto(`S = ${kp(k)} ≈ `), dF(m2(r2(k * PI)))],
    };
  }
  // «Ahora tú» de la idea 4. Tipos: la corona con sus radios, con su ancho, con radios en razón y suma (examen), el
  // segmento de 90° y el segmento de 60°.
  const D_COR1 = [D_COR];
  function corOps(R, r, u) {
    return [
      { id: 'resta', valor: (R - r) * (R - r) * PI, texto: kpU((R - r) * (R - r), u), error: 'GE-LAC3', siFuera: `Primero se eleva cada radio y después se resta: π · (${R}² − ${r}²), no π · (${R} − ${r})².` },
      { id: 'grande', valor: R * R * PI, texto: kpU(R * R, u), error: 'GE-LAC7', siFuera: `π · ${R}² es el círculo grande entero. Falta restarle el chico.` },
      { id: 'suma', valor: (R * R + r * r) * PI, texto: kpU(R * R + r * r, u), error: 'GE-LAC3', siFuera: 'El círculo chico es el hueco: se resta, no se suma.' },
    ];
  }
  function casoCor4(q) {
    const R = q.ent(4, 15), r = q.ent(2, R - 2), k = R * R - r * r;
    return { pregunta: `Dos circunferencias con el mismo centro tienen ${R} cm y ${r} cm de radio. ¿Cuánto mide la corona entre ellas?`,
      datos: D_COR1, opciones: ops({ valor: k * PI, texto: kpU(k, 'cm²') }, corOps(R, r, 'cm²'), null),
      solucion: { texto: 'Cada radio al cuadrado, y después la resta.', ecuacion: junto([`π · (${R}² − ${r}²) = `, dF(kpU(k, 'cm²'))]) } };
  }
  function casoAncho4(q) {
    const r = q.ent(3, 12), a = q.ent(1, 4), R = r + a, k = R * R - r * r;
    return { pregunta: `Alrededor de un estanque redondo de ${r} m de radio hay una franja de pasto de ${a} m de ancho. ¿Cuánto mide la franja?`,
      datos: D_COR1, opciones: ops({ valor: k * PI, texto: kpU(k, 'm²') }, [
        { id: 'ancho', valor: a * a * PI, texto: kpU(a * a, 'm²'), error: 'GE-LAC3', siFuera: `π · ${a}² es un círculo de ${m_(a)} de radio, chiquito. La franja da toda la vuelta: es la corona de ${m_(R)} a ${m_(r)}.` },
        { id: 'grande', valor: R * R * PI, texto: kpU(R * R, 'm²'), error: 'GE-LAC7', siFuera: `π · ${R}² es el estanque con su franja. Falta restar el estanque.` },
        { id: 'suma', valor: (R * R + r * r) * PI, texto: kpU(R * R + r * r, 'm²'), error: 'GE-LAC3', siFuera: 'El estanque se resta, no se suma.' },
      ], null),
      solucion: { texto: `El radio de afuera es ${r} + ${a} = ${R}; la franja es la corona.`, ecuacion: junto([`π · (${R}² − ${r}²) = `, dF(kpU(k, 'm²'))]) } };
  }
  function casoRazon4(q) {
    const [p, s] = q.de([[3, 2], [4, 3], [5, 3], [5, 4], [2, 1], [3, 1]]), u = q.ent(1, 4), R = p * u, r = s * u, k = R * R - r * r;
    return { pregunta: `Los radios de dos circunferencias con el mismo centro están en la razón de ${p} a ${s} y suman ${R + r} m. ¿Cuánto mide la corona entre ellas?`,
      datos: D_COR1, opciones: ops({ valor: k * PI, texto: kpU(k, 'm²') }, corOps(R, r, 'm²'), null),
      solucion: { texto: `Cada parte mide ${R + r} ÷ ${p + s} = ${u}: los radios son ${R} y ${r}.`, ecuacion: junto([`π · (${R}² − ${r}²) = `, dF(kpU(k, 'm²'))]) } };
  }
  function casoSeg90(q) {
    const r = 2 * q.ent(2, 15), k = r * r / 4, tri = r * r / 2, val = k * PI - tri;
    const tx = `${kp(k)} − ${f(tri)} cm²`;
    return { pregunta: `En una circunferencia de ${r} cm de radio, una cuerda une los extremos de dos radios perpendiculares. ¿Cuánto mide el segmento circular más chico?`,
      datos: [D_SEC, D_SEG, D_TRI],
      opciones: ops({ valor: val, texto: tx }, [
        { id: 'sector', valor: k * PI, texto: kpU(k, 'cm²'), error: 'GE-LAC8', siFuera: 'Ese es el sector entero. Falta restarle el triángulo de los dos radios.' },
        { id: 'tri', valor: tri, texto: cm2(tri), error: 'GE-LAC8', siFuera: 'Ese es el triángulo de los dos radios. El segmento es lo que queda del sector sin él.' },
        { id: 'circ', valor: r * r * PI - tri, texto: `${kp(r * r)} − ${f(tri)} cm²`, error: 'GE-LAC8', siFuera: 'Al triángulo se le resta del sector de 90°, no del círculo entero.' },
      ], null),
      solucion: { texto: 'El sector de 90° menos el triángulo rectángulo de los dos radios.', ecuacion: junto([`π · ${r}² ÷ 4 − ${r} · ${r} ÷ 2 = `, dF(tx)]) } };
  }
  function casoSeg60(q) {
    const r = 6 * q.ent(1, 5), k = r * r / 6, eq = r * r / 4, val = k * PI - eq * Math.sqrt(3);
    const tx = `${kp(k)} − ${fx(eq)}√3 cm²`;
    return { pregunta: `En una circunferencia de ${r} cm de radio, una cuerda abarca un ángulo central de 60°. ¿Cuánto mide el segmento circular que corta?`,
      datos: [D_SEC, D_SEG, D_EQ],
      opciones: ops({ valor: val, texto: tx }, [
        { id: 'sector', valor: k * PI, texto: kpU(k, 'cm²'), error: 'GE-LAC8', siFuera: 'Ese es el sector entero. Falta restarle el triángulo equilátero de los dos radios y la cuerda.' },
        { id: 'tri', valor: eq * Math.sqrt(3), texto: `${fx(eq)}√3 cm²`, error: 'GE-LAC8', siFuera: 'Ese es el triángulo equilátero. El segmento es el sector sin él.' },
        { id: 'recto', valor: k * PI - r * r / 2, texto: `${kp(k)} − ${fx(r * r / 2)} cm²`, error: 'GE-LAC8', siFuera: 'Restar un triángulo está bien, pero con 60° el triángulo es equilátero, no rectángulo: sus radios no son base y altura.' },
      ], null),
      solucion: { texto: 'El sector de 60° menos el triángulo equilátero de lado r.', ecuacion: junto([`60 ÷ 360 · π · ${r}² − ${r}² · √3 ÷ 4 = `, dF(tx)]) } };
  }

  // ======================= En el mundo: los andenes de Moray (idea 4) =======================
  // Ministerio de Cultura del Perú, Parque Arqueológico de Moray (Maras, Cusco); Earls (1989) sobre su posible uso
  // agrícola, que se dice con cautela («se cree»). Números propios en la pregunta (20, 24, 40 y 44 m).
  const MUNDO_COR = {
    hecho: 'Los andenes de Moray son anillos de piedra',
    parrafos: [
      'En Moray, cerca de Maras, en el Cusco, los incas construyeron andenes en forma de anillos, uno dentro de otro, alrededor de una hondonada. Vistos desde arriba, los muros de piedra parecen circunferencias con el mismo centro, como ondas en el agua.',
      'Cada andén, entre su muro y el muro del siguiente, es una corona circular. Se cree que los incas los usaban para probar cultivos, porque la temperatura cambia de un andén a otro, aunque los arqueólogos todavía lo discuten.',
    ],
    figura: figO(fc({ pts: { O: [0, 0] }, letra: { O: null }, circs: [6, 10, 14, 18].map(r => ({ centro: 'O', r, grosor: 'contorno' })), regs: [{ puntos: coronaPts([0, 0], 10, 14), opacidad: 0.16 }],
      obj: { tipo: 'andenes', anillos: { centro: 'O', radios: [6, 10, 14, 18] } }, vista: { x: [-26, 26], y: [-20.5, 20.5] }, alto: 220,
      alt: 'Los andenes de Moray vistos desde arriba: anillos de piedra con el mismo centro; uno de los andenes, una corona, está sombreado.' })),
    pregunta: {
      texto: 'Dos andenes tienen 4 m de ancho. Uno va de 20 m a 24 m del centro, y el otro, de 40 m a 44 m. ¿Cómo es el área del de afuera frente al de adentro?',
      opciones: [
        { id: 'c', texto: 'Casi el doble', correcta: true },
        { id: 'igual', texto: 'La misma: tienen el mismo ancho', error: 'GE-LAC3',
          siFuera: 'El ancho es el mismo, pero el de afuera da una vuelta más larga: es una corona más grande.' },
        { id: 'cuatro', texto: 'Cuatro veces: está al doble de distancia', error: 'GE1',
          siFuera: 'Con el radio doble, el círculo entero crece cuatro veces; pero la corona tiene el mismo ancho, y crece casi como su largo.' },
        { id: 'mitad', texto: 'La mitad', error: 'GE-LAC3',
          siFuera: 'El de afuera es el más grande: su vuelta es más larga y su ancho es el mismo.' },
      ],
      porque: 'El de adentro mide π · (24² − 20²) = 176π m², y el de afuera, π · (44² − 40²) = 336π m²: casi el doble.',
    },
    fuente: 'Ministerio de Cultura del Perú, Parque Arqueológico de Moray; Earls, «The character of Inca and Andean agriculture» (1989).',
  };

  const ideaCorona = {
    id: 'segmento-y-corona',
    titulo: 'Corona y segmento circular',
    pregunta: '¿Cuánto mide una vereda alrededor de una pileta redonda?',
    temas: ['Segmento y corona circular'],
    pieza: GO,
    aprendizaje: 'La corona es el círculo grande menos el chico, π(R² − r²), no π(R − r)²; el segmento es sector menos triángulo.',
    actividad: 'Ensanchar la vereda de una pileta y comparar lo que cubre con la pileta.',
    lee: {
      tarjetas: [
        { titulo: 'Una pileta con vereda', texto: 'La vereda que rodea una pileta redonda tiene forma de anillo: la limita una circunferencia grande por fuera y la de la pileta por dentro, con el mismo centro. Ese anillo se llama corona circular.',
          pieza: GO, dibujo: figO(corona({ r: 3, R: 5, rT: 'r', RT: 'R', RFuera: true, vista: { x: [-9, 9], y: [-6.5, 6.5] }, alto: 200, alt: 'Una pileta redonda de radio r con su vereda alrededor, hasta el radio R.' })) },
        { titulo: 'Una ventana redonda', texto: 'Un travesaño recto cruza una ventana redonda sin pasar por el centro. El pedazo de vidrio entre el travesaño y el borde curvo se llama segmento circular: lo limitan una cuerda y su arco. Se mide con dos piezas: el sector que va del centro a la cuerda, menos el triángulo de los dos radios y la cuerda.',
          pieza: GO, dibujo: figO(segmento({ r: 6, th: 100, obj: { tipo: 'ventana', marco: { centro: 'O', r: 6 } }, vista: { x: [-10.5, 10.5], y: [-7.8, 7.8] }, alto: 200, alt: 'Una ventana redonda con un travesaño recto; el vidrio entre el travesaño y el arco está sombreado.' })) },
        { titulo: 'Qué mirar al jugar', texto: 'Ensancha la vereda y compara lo que cubre con lo que cubre la pileta. Fíjate en cuánto crece la vereda cada vez que la ensanchas medio metro.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GO,
      consigna: 'Una pileta redonda de 3 m de radio tiene una vereda alrededor; el borde de afuera de la vereda se puede alejar.',
      mision: { texto: 'Ensancha la vereda hasta que cubra el triple que la pileta.', logrado: v => v.R === 6,
        bien: 'Listo: la vereda cubre 27π m², tres veces los 9π m² de la pileta.' },
      voz: 'Aleja el borde de afuera y compara la vereda con la pileta.',
      leyenda: [
        { s: dO('r'), t: 'el radio de la pileta' },
        { s: dI('R'), t: 'el radio del borde de afuera' },
      ],
      controles: [{ id: 'R', etiqueta: 'borde de afuera', min: 3.5, max: 8, paso: 0.5, inicio: 4, unidad: 'm', decimales: 1, color: 'c-i' }],
      dibujo: v => ({ datos: piletaJuego(v.R), estado: {} }),
      lectura: lecturaPileta,
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['La pileta tiene 5 m de radio.', 'La vereda tiene 2 m de ancho, igual en todo el contorno.'],
      voz: 'En el juego, la vereda creció rápido. ¿Cuánto mide esta?',
      opciones: [
        { id: 'c', texto: '24π m²', correcta: true },
        { id: 'ancho', texto: '4π m²', error: 'GE-LAC3', siFuera: 'π · 2² es un círculo de 2 m de radio. La vereda da toda la vuelta a la pileta: es mucho más grande.' },
        { id: 'grande', texto: '49π m²', error: 'GE-LAC7', siFuera: 'π · 7² es la pileta con su vereda. Falta restar la pileta.' },
        { id: 'suma', texto: '74π m²', error: 'GE-LAC3', siFuera: 'La pileta no es parte de la vereda: se resta, no se suma.' },
      ],
      dibujo: figO(piletaPred()),
      revelar: figO(piletaPred({ RT: 'R = 7 m', RFuera: true, alt: 'La misma pileta: el borde de afuera de la vereda está a 7 m del centro.' })),
      coincide: 'Coincide: la vereda es el círculo de 7 m menos la pileta de 5 m: 49π − 25π.',
      noCoincide: 'Revisemos: el borde de afuera está a 7 m. La vereda es π · 7² − π · 5² = 49π − 25π = 24π.',
    },
    mira: {
      haz: ['Mide el círculo grande', 'Mide la pileta', 'Resta', 'Evita el error del ancho'],
      pieza: GO,
      datos: MIRA4,
      voz: 'Primero el círculo grande, después se le quita la pileta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El borde de afuera está a 5 m más 2 m del centro:', ecuacion: junto([dI('R'), ' = 5 + 2 = 7 m']) },
        { estado: { corte: 1 }, texto: 'El círculo grande, con la pileta adentro:', ecuacion: junto('π · 7² = 49π') },
        { estado: { corte: 2 }, texto: 'La pileta:', ecuacion: junto('π · 5² = 25π') },
        { estado: { corte: 3 }, texto: 'La vereda es la resta:', ecuacion: junto('49π − 25π = 24π ≈ 75,4 m²') },
        { estado: { corte: 3 }, texto: 'Con el ancho como radio saldría 4π, π por 2 al cuadrado: un círculo chico, mucho menor que la vereda que da toda la vuelta.' },
      ],
    },
    regla: {
      texto: 'La corona es el círculo grande menos el chico: primero se eleva cada radio y después se resta. El segmento circular es su sector menos el triángulo de los dos radios y la cuerda: con 90°, ese triángulo es rectángulo, con un radio de base y el otro de altura; con 60°, es equilátero.',
      ecuacion: [junto(['S = π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')']), RL, junto('segmento = sector − triángulo')],
      condicion: 'las dos circunferencias tienen el mismo centro, y el triángulo del segmento tiene su vértice en el centro y su base en la cuerda.',
      voz: 'Elevar cada radio, y después restar.',
      dibujo: figO(fc({ pts: { O: [0, 0], '~r': [-2.4, 0], '~R': [4, 0], Q: [11, 0], A: polar([11, 0], 4, 45), B: polar([11, 0], 4, 135) }, letra: { O: null, Q: null, A: null, B: null },
        segs: [['O', '~r', { color: 'o', grosor: 'variable' }], ['O', '~R', { color: 'i', grosor: 'variable' }], ['A', 'B', { grosor: 'variable' }], ['Q', 'A', { grosor: 'contorno' }], ['Q', 'B', { grosor: 'contorno' }]],
        circs: [{ centro: 'O', r: 2.4, grosor: 'contorno' }, { centro: 'O', r: 4, grosor: 'contorno' }, { centro: 'Q', r: 4, grosor: 'contorno' }],
        regs: [{ puntos: coronaPts([0, 0], 2.4, 4), opacidad: 0.16 }, { puntos: arcoPts([11, 0], 4, 45, 135), opacidad: 0.24 }, { puntos: [[11, 0], polar([11, 0], 4, 45), polar([11, 0], 4, 135)], opacidad: 0.07 }],
        lados: [lado('O', '~r', 'r', { color: 'o', ref: [0, -5] }), lado('O', '~R', 'R', { color: 'i', ref: [0, 5] })],
        vista: { x: [-5.5, 16.5], y: [-5.5, 5.5] }, alto: 200, alt: 'A la izquierda, una corona entre los radios r y R. A la derecha, un segmento circular sobre su cuerda, con el triángulo de los dos radios debajo.' })),
    },
    mundo: MUNDO_COR,
    resuelve: { pieza: GO, generar: resuelveCorona },
    ahoraTu: {
      pieza: GO,
      voz: 'Eleva cada radio, y después resta.',
      generar(s) { return conCuatro([casoCor4, casoAncho4, casoRazon4, casoSeg90, casoSeg60][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Idea 5: regiones con varias piezas =======================
  // Objeto de la primera pantalla: un limpiaparabrisas sobre el vidrio de un auto (escena «circular», tipo «parabrisas»;
  // dibujo de prueba). Cambia: el ángulo que barre la plumilla. · Permanece: la goma, de 10 cm a 50 cm del eje.
  // · Progresa: lo que limpia crece con el ángulo, como un sector. · Se reserva: las lúnulas (la predicción).
  // · Debe verse: lo limpio es el sector grande menos el sector chico que la goma no toca.
  //   trapecio(o): centro O(0; 0), radios o.r y o.R, ángulo o.th (simétrico hacia arriba). o.rT, o.RT, o.thT: rótulos;
  //   o.radios: punteadas del eje a la goma; o.plumilla: los dos bordes rectos más gruesos; o.obj, o.vista, o.alto, o.alt.
  function trapecio(o) {
    const r = o.r, R = o.R, th = o.th, de = o.de === undefined ? 90 - th / 2 : o.de, a = de + th, C = [0, 0];
    const pts = { O: C, '~i1': polar(C, r, de), '~o1': polar(C, R, de), '~i2': polar(C, r, a), '~o2': polar(C, R, a), '~c': polar(C, (r + R) / 2, de + th / 2) };
    const g = o.plumilla ? 'variable' : 'contorno';
    const segs = [['~i1', '~o1', { grosor: g }], ['~i2', '~o2', { grosor: g }]];
    if (o.radios !== false) segs.push(['O', '~i1', { grosor: 'fino', discontinua: true }], ['O', '~i2', { grosor: 'fino', discontinua: true, color: o.rT ? 'o' : undefined }]);
    // r, en el radio punteado de la izquierda; R, en una llave turquesa que va del eje hasta el arco grande por fuera del
    // borde derecho (lector en frío del 3 dic: pegada al borde recto, la R se leía como su largo, R − r).
    const lados = [];
    if (o.rT) lados.push(lado('O', '~i2', o.rT, { color: 'o', ref: '~c' }));
    const cotas = o.RT ? [{ de: 'O', a: '~o1', texto: o.RT, color: 'i', ref: '~c', dist: 10 }] : [];
    const angs = o.thT ? [{ en: 'O', de: '~i1', a: '~i2', texto: o.thT, color: 'h', radio: o.radioAng || 14, mayor: th > 180 }] : [];
    // o.arcT: [rótulo del arco chico, rótulo del arco grande], junto a la mitad de cada arco: el chico, dentro de la pieza;
    // el grande, por fuera.
    const libres = [];
    if (o.arcT) { pts['~mi'] = polar(C, r, de + th / 2); pts['~mo'] = polar(C, R, de + th / 2); libres.push({ en: '~mi', dir: de + th / 2, dist: 5, texto: o.arcT[0] }, { en: '~mo', dir: de + th / 2, dist: 5, texto: o.arcT[1] }); }
    const k = R * 1.15;
    const F = fc({ pts, letra: { O: null }, segs, angs, lados, cotas, libres: libres.length ? libres : undefined, arcs: [{ centro: 'O', r, de, a, grosor: 'contorno' }, { centro: 'O', r: R, de, a, grosor: 'contorno' }],
      regs: [{ puntos: coronaPts(C, r, R, de, a), opacidad: 0.18 }],
      obj: o.obj, vista: o.vista || { x: [-k, k], y: [th > 180 ? -k : -R * 0.3, k] }, alto: o.alto || 210, alt: o.alt });
    const an = F.figura.angulos[0];
    if (an && !o.radioAng) for (const rr of [an.radio, 18, 24, 30, 10]) { an.radio = rr; acomodarRotulos(F); if (PO.escenaCabe(F, Infinity)) break; }
    return F;
  }
  const VIDRIO = [[-64, -8], [64, -8], [54, 57], [-54, 57]];
  const plumilla = th => trapecio({ r: 10, R: 50, th, rT: 'r', RT: 'R', thT: `${th}°`, plumilla: true,
    obj: { tipo: 'parabrisas', vidrio: VIDRIO, eje: 'O', brazo: { de: 'O', a: '~o2', goma: ['~i2', '~o2'] } }, vista: { x: [-68, 68], y: [-13, 61] }, alto: 240,
    alt: `Un limpiaparabrisas con el eje abajo: la goma va de 10 cm a 50 cm del eje y barre ${th}°; lo limpio está sombreado.` });
  const lecturaPlumilla = v => [dH('θ'), ` = ${v.th}°${SEP}limpia ${kp(v.th * 20 / 3)} cm²`];

  //   cuadro(a, tipo, o): un cuadrado ABCD de lado a, de (0; 0) a (a; a), con piezas circulares. tipo: «circulo» (el
  //   círculo inscrito; se sombrean las cuatro esquinas), «esquina» (un cuarto de círculo de radio a con centro en A; se
  //   sombra lo que queda), «esquinas» (cuatro cuartos de radio a/2; se sombrea el centro), «hoja» (cuartos de radio a con
  //   centro en A y en C; se sombrea la hoja) y «flor» (cuatro semicírculos hacia adentro; se sombrean los pétalos).
  function cuadro(a, tipo, o = {}) {
    const h = a / 2, A = [0, 0], B = [a, 0], Cc = [a, a], D = [0, a];
    const pts = { A, B, C: Cc, D, '~c': [h, h] };
    const segs = [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }]];
    let circs = [], arcs = [], regs = [];
    if (tipo === 'circulo') {
      circs = [{ centro: '~c', r: h, grosor: 'contorno' }];
      regs = [[0, 90, Cc], [90, 180, D], [180, 270, A], [270, 360, B]].map(([p, q, v]) => ({ puntos: arcoPts([h, h], h, p, q).concat([v]), opacidad: 0.2 }));
    } else if (tipo === 'esquina') {
      arcs = [{ centro: 'A', r: a, de: 0, a: 90, grosor: 'contorno' }];
      regs = [{ puntos: arcoPts(A, a, 0, 90).concat([Cc]), opacidad: 0.2 }];
    } else if (tipo === 'esquinas') {
      arcs = [[A, 0, 90], [B, 90, 180], [Cc, 180, 270], [D, 270, 360]].map(([c, p, q], i) => ({ centro: ['A', 'B', 'C', 'D'][i], r: h, de: p, a: q, grosor: 'contorno' }));
      regs = [{ puntos: arcoPts(B, h, 180, 90).concat(arcoPts(Cc, h, 270, 180), arcoPts(D, h, 360, 270), arcoPts(A, h, 90, 0)), opacidad: 0.2 }];
    } else if (tipo === 'hoja') {
      arcs = [{ centro: 'A', r: a, de: 0, a: 90, grosor: 'contorno' }, { centro: 'C', r: a, de: 180, a: 270, grosor: 'contorno' }];
      regs = [{ puntos: arcoPts(A, a, 0, 90).concat(arcoPts(Cc, a, 180, 270)), opacidad: 0.2 }];
    } else if (tipo === 'flor') {
      Object.assign(pts, { '~b': [h, 0], '~r': [a, h], '~t': [h, a], '~l': [0, h] });
      arcs = [['~b', 0, 180], ['~r', 90, 270], ['~t', 180, 360], ['~l', -90, 90]].map(([c, p, q]) => ({ centro: c, r: h, de: p, a: q, grosor: 'contorno' }));
      regs = [
        arcoPts([h, 0], h, 0, 90).concat(arcoPts([a, h], h, 180, 270)), arcoPts([a, h], h, 90, 180).concat(arcoPts([h, a], h, 270, 360)),
        arcoPts([h, a], h, 180, 270).concat(arcoPts([0, h], h, 0, 90)), arcoPts([0, h], h, 270, 360).concat(arcoPts([h, 0], h, 90, 180)),
      ].map(p => ({ puntos: p, opacidad: 0.2 }));
    }
    const lados = o.aT ? [lado('A', 'B', o.aT, { ref: [h, h] })] : [];
    return fc({ pts, letra: o.letras ? { '~c': null } : { A: null, B: null, C: null, D: null, '~c': null }, segs, circs, arcs, regs, lados,
      obj: o.obj || { tipo: 'examen' }, vista: o.vista || { x: [-a * 0.45, a * 1.45], y: [-a * 0.3, a * 1.12] }, alto: o.alto || 200, alt: o.alt });
  }
  //   lunulas(a, b, o): el triángulo rectángulo ACB de catetos a (AC) y b (BC), con la hipotenusa AB sobre el eje x; una
  //   semicircunferencia hacia afuera sobre cada cateto y otra sobre la hipotenusa, del lado de C. Cortes: o.hDesde (la
  //   hipotenusa con su rótulo), o.sDesde (los semicírculos chicos), o.gDesde (el grande), o.lDesde (las lúnulas).
  function lunulas(a, b, o = {}) {
    const c = Math.hypot(a, b), A = [-c / 2, 0], B = [c / 2, 0];
    const C = [A[0] + a * (a / c), a * (b / c)];
    const M1 = [(A[0] + C[0]) / 2, C[1] / 2], M2 = [(B[0] + C[0]) / 2, C[1] / 2];
    const g = x => x * 180 / PI;
    const a1 = g(Math.atan2(C[1] - M1[1], C[0] - M1[0])), b1 = g(Math.atan2(B[1] - M2[1], B[0] - M2[0])), gC = g(Math.atan2(C[1], C[0]));
    const pts = { A, B, C, '~m1': M1, '~m2': M2, '~o': [0, 0] };
    const segs = [['A', 'C', { grosor: 'contorno' }], ['C', 'B', { grosor: 'contorno' }], ['A', 'B', { grosor: 'contorno', desde: o.hDesde }]];
    const arcs = [{ centro: '~m1', r: a / 2, de: a1, a: a1 + 180, grosor: 'contorno', desde: o.sDesde }, { centro: '~m2', r: b / 2, de: b1, a: b1 + 180, grosor: 'contorno', desde: o.sDesde },
      { centro: '~o', r: c / 2, de: 0, a: 180, grosor: 'contorno', desde: o.gDesde }];
    const regs = [{ puntos: arcoPts(M1, a / 2, a1, a1 + 180).concat(arcoPts([0, 0], c / 2, 180, gC)), opacidad: 0.22, desde: o.lDesde },
      { puntos: arcoPts(M2, b / 2, b1, b1 + 180).concat(arcoPts([0, 0], c / 2, gC, 0)), opacidad: 0.22, desde: o.lDesde }];
    if (o.tri) regs.push({ puntos: [A, B, C], opacidad: 0.08, desde: o.tDesde });
    const lados = [];
    if (o.aT) lados.push(lado('A', 'C', o.aT, { ref: [0, 0] }));
    if (o.bT) lados.push(lado('C', 'B', o.bT, { ref: [0, 0] }));
    if (o.cT) lados.push(lado('A', 'B', o.cT, { ref: C, desde: o.hDesde }));
    const xs = [M1[0] - a / 2, M2[0] + b / 2, -c / 2, c / 2], ys = [M1[1] + a / 2, M2[1] + b / 2, c / 2];
    const x0 = Math.min(...xs) - c * 0.12, x1 = Math.max(...xs) + c * 0.12, y1 = Math.max(...ys) + c * 0.1;
    return fc({ pts, letra: o.letras ? { '~m1': null, '~m2': null, '~o': null } : { A: null, B: null, C: null }, segs, arcs, regs, lados,
      angs: [{ en: 'C', de: 'A', a: 'B', radio: 9 }], obj: o.obj || { tipo: 'examen' }, vista: o.vista || { x: [x0, x1], y: [-c * 0.2, y1] }, alto: o.alto || 220, alt: o.alt });
  }

  const D_TRAP = [junto(['S = ', frac(dH('θ'), '360'), ' · π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')']), ': el trapecio circular de ángulo θ.'];
  const D_CUA = ['Cuadrado de lado a: ', junto('S = a²')];
  // Qué región se pide en las lúnulas (auditoría del 3 dic: sin esta línea, solo la figura lo decía).
  const D_LUN = 'Las lúnulas son las partes de los semicírculos de los catetos que quedan fuera del semicírculo de la hipotenusa.';
  const D_RECT = 'Área de un rectángulo: base por altura.';
  const D_SEMI = 'Un semicírculo es la mitad de un círculo.';

  // Los 15 ejemplos (cuentas rehechas aparte, idea 5): 8π ≈ 25,13 cm²; 64 − 16π ≈ 13,73 cm²; 40 + 2π ≈ 46,28 dm²;
  // 36 − 9π ≈ 7,73 cm²; 21π ≈ 65,97 cm²; 50π − 100 ≈ 57,08 cm²; 14π ≈ 43,98 cm; 18π ≈ 56,55 cm²; 30 cm²;
  // 80 + 4π ≈ 92,57 m²; 8π − 16 (D); 24π (B); 4√3 − 2π ≈ 0,65 (C); 31,5π (A); 32π − 64 (E).
  const EJ5 = [];
  EJ5.push({ nivel: 1, titulo: 'Un trapecio circular',
    figura: figO(trapecio({ r: 3, R: 6, th: 90, rT: '2 cm', RT: '6 cm', thT: '90°', obj: { tipo: 'examen' }, alt: 'Un trapecio circular de 90° entre dos arcos con el mismo centro, de 2 cm y 6 cm de radio.' + NO_ESC })),
    enunciado: 'Un trapecio circular de 90° está entre dos arcos con el mismo centro, de 2 cm y 6 cm de radio. ¿Cuánto mide su área?',
    datos: [D_TRAP],
    solucion: [{ texto: 'Es la cuarta parte de la corona de radios 6 y 2:', ecuacion: junto('π · (36 − 4) = 32π') },
      { texto: 'La cuarta parte:', ecuacion: junto(['32π ÷ 4 = 8π ≈ ', dF('25,13 cm²')]) }],
    respuesta: [junto('S = 8π ≈ '), dF('25,13 cm²')] });
  EJ5.push({ nivel: 1, titulo: 'Las esquinas de un cuadrado',
    figura: figO(cuadro(8, 'circulo', { aT: '8 cm', alt: 'Un cuadrado de 8 cm de lado con un círculo dentro que toca sus cuatro lados; las cuatro esquinas que quedan fuera están sombreadas.' })),
    enunciado: 'Dentro de un cuadrado de 8 cm de lado hay un círculo que toca sus cuatro lados. ¿Cuánto mide la parte del cuadrado que queda fuera del círculo?',
    datos: [D_CUA, D_S],
    solucion: [{ texto: 'El círculo tiene de diámetro el lado: su radio es 4 cm.', ecuacion: junto('π · 4² = 16π') },
      { texto: 'El cuadrado menos el círculo:', ecuacion: junto(['8² − 16π = 64 − 16π ≈ ', dF('13,73 cm²')]) }],
    respuesta: [junto('64 − 16π ≈ '), dF('13,73 cm²')] });
  EJ5.push({ nivel: 1, titulo: 'Una puerta con arco',
    figura: figO(fc({ pts: { A: [0, 0], B: [4, 0], C: [4, 10], D: [0, 10], '~e': [2, 10] }, letra: { A: null, B: null, C: null, D: null }, segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }], ['C', 'D', { grosor: 'fino', discontinua: true }]],
      arcs: [{ centro: '~e', r: 2, de: 0, a: 180, grosor: 'contorno' }], regs: [{ puntos: [[0, 0], [4, 0], [4, 10]].concat(arcoPts([2, 10], 2, 0, 180)), opacidad: 0.16 }],
      lados: [lado('A', 'B', '4 dm', { ref: [2, 5] }), lado('B', 'C', '10 dm', { ref: [2, 5] })], vista: { x: [-5, 9], y: [-2.5, 13] }, alto: 260,
      alt: 'Una puerta: un rectángulo de 4 dm de ancho y 10 dm de alto con un semicírculo encima.' })),
    enunciado: 'Una puerta es un rectángulo de 4 dm de ancho y 10 dm de alto, con un semicírculo encima que tiene el ancho de la puerta como diámetro. ¿Cuánto mide su área?',
    datos: [D_RECT, D_S, D_SEMI],
    solucion: [{ texto: 'El rectángulo:', ecuacion: junto('4 · 10 = 40') },
      { texto: 'El semicírculo tiene 2 dm de radio:', ecuacion: junto('π · 2² ÷ 2 = 2π') },
      { texto: 'Se suman las dos piezas:', ecuacion: junto(['40 + 2π ≈ ', dF('46,28 dm²')]) }],
    respuesta: [junto('40 + 2π ≈ '), dF('46,28 dm²')] });
  EJ5.push({ nivel: 1, titulo: 'Un cuarto de círculo',
    figura: figO(cuadro(6, 'esquina', { aT: '6 cm', alt: 'Un cuadrado de 6 cm de lado con un cuarto de círculo de 6 cm de radio con centro en una esquina; lo que queda fuera está sombreado.' })),
    enunciado: 'En un cuadrado de 6 cm de lado se traza un cuarto de círculo con centro en una esquina y radio igual al lado. ¿Cuánto mide la parte del cuadrado que queda fuera?',
    datos: [D_CUA, D_SEC],
    solucion: [{ texto: 'El cuarto de círculo de radio 6:', ecuacion: junto('π · 6² ÷ 4 = 9π') },
      { texto: 'El cuadrado menos esa pieza:', ecuacion: junto(['36 − 9π ≈ ', dF('7,73 cm²')]) }],
    respuesta: [junto('36 − 9π ≈ '), dF('7,73 cm²')] });
  EJ5.push({ nivel: 1, titulo: 'Un trapecio de 135°',
    enunciado: 'Un trapecio circular de 135° está entre dos arcos con el mismo centro, de 9 cm y 5 cm de radio. ¿Cuánto mide su área?',
    datos: [D_TRAP],
    solucion: [{ texto: '135° es la parte 135 de 360, tres octavos de la vuelta:', ecuacion: junto('135 ÷ 360 · π · (81 − 25) = 3 ÷ 8 · 56π') },
      { texto: 'La cuenta:', ecuacion: junto(['3 · 56π ÷ 8 = 21π ≈ ', dF('65,97 cm²')]) }],
    respuesta: [junto('S = 21π ≈ '), dF('65,97 cm²')] });

  EJ5.push({ nivel: 2, titulo: 'La hoja',
    figura: figO(cuadro(10, 'hoja', { aT: '10 cm', alt: 'Un cuadrado de 10 cm de lado con dos cuartos de círculo de 10 cm de radio, con centro en dos esquinas opuestas; la hoja donde se cruzan está sombreada.' })),
    enunciado: 'En un cuadrado de 10 cm de lado se trazan dos cuartos de círculo de radio 10 cm, con centro en dos esquinas opuestas. Se cruzan y forman una hoja. ¿Cuánto mide la hoja?',
    datos: [D_CUA, D_SEC],
    solucion: [{ texto: 'Cada cuarto de círculo mide 25π, y entre los dos cubren el cuadrado entero, con la hoja contada dos veces:', ecuacion: junto('25π + 25π = 100 + hoja') },
      { texto: 'La hoja es lo que sobra:', ecuacion: junto(['50π − 100 ≈ ', dF('57,08 cm²')]) }],
    respuesta: [junto('50π − 100 ≈ '), dF('57,08 cm²')] });
  const arbelos = (d1, d2, o = {}) => {
    const R = (d1 + d2) / 2, P = [-R, 0], Q = [-R + d1, 0], T = [R, 0];
    return fc({ pts: { P, Q, T, '~o': [0, 0], '~1': [-R + d1 / 2, 0], '~2': [R - d2 / 2, 0], '~t': [0, R] }, letra: { P: null, Q: null, T: null, '~t': null },
      segs: [['P', 'T', { grosor: 'fino', discontinua: true }]],
      arcs: [{ centro: '~o', r: R, de: 0, a: 180, grosor: 'contorno' }, { centro: '~1', r: d1 / 2, de: 0, a: 180, grosor: 'contorno' }, { centro: '~2', r: d2 / 2, de: 0, a: 180, grosor: 'contorno' }],
      regs: [{ puntos: arcoPts([0, 0], R, 0, 180).concat(arcoPts([-R + d1 / 2, 0], d1 / 2, 180, 0), arcoPts([R - d2 / 2, 0], d2 / 2, 180, 0)), opacidad: 0.2 }],
      cotas: [{ de: 'P', a: 'Q', texto: o.t1, ref: '~t' }, { de: 'Q', a: 'T', texto: o.t2, ref: '~t' }],
      vista: { x: [-R * 1.15, R * 1.15], y: [-R * 0.42, R * 1.12] }, alto: 200, alt: o.alt });
  };
  EJ5.push({ nivel: 2, titulo: 'El contorno de un arbelos',
    figura: figO(arbelos(8, 6, { t1: '8 cm', t2: '6 cm', alt: 'Una semicircunferencia grande con dos chicas dentro, de 8 cm y 6 cm de diámetro, sobre el mismo diámetro; la región entre ellas está sombreada.' })),
    enunciado: 'Sobre un segmento de 14 cm se dibuja una semicircunferencia. Dentro, sobre el mismo segmento, van dos semicircunferencias de 8 cm y 6 cm de diámetro. ¿Cuánto mide el contorno de la región sombreada?',
    datos: [D_L],
    solucion: [{ texto: 'El contorno son tres semicircunferencias. Cada una mide la mitad de π por su diámetro: 14π ÷ 2, 8π ÷ 2 y 6π ÷ 2.', ecuacion: junto('7π + 4π + 3π') },
      { texto: 'Suman:', ecuacion: junto(['14π ≈ ', dF('43,98 cm')]) },
      { texto: 'Es lo mismo que una circunferencia entera de 14 cm de diámetro: las dos chicas miden juntas lo que la grande.' }],
    respuesta: [junto('14π ≈ '), dF('43,98 cm')] });
  const yinYang = figO(fc({ pts: { O: [0, 0], '~a': [0, 3], '~b': [0, -3], '~r': polar([0, 0], 6, 200) }, letra: { O: null },
    segs: [['O', '~r', { grosor: 'contorno' }]], circs: [{ centro: 'O', r: 6, grosor: 'contorno' }],
    arcs: [{ centro: '~a', r: 3, de: 90, a: 270, grosor: 'contorno' }, { centro: '~b', r: 3, de: -90, a: 90, grosor: 'contorno' }],
    regs: [{ puntos: arcoPts([0, 0], 6, -90, 90).concat(arcoPts([0, 3], 3, 90, 270), arcoPts([0, -3], 3, 90, -90)), opacidad: 0.3 }],
    lados: [lado('O', '~r', '6 cm', { ref: [0, 6] })], vista: { x: [-10.5, 10.5], y: [-7.2, 7.2] }, alto: 220,
    alt: 'Un círculo de 6 cm de radio partido en dos partes iguales por dos semicircunferencias de 3 cm de radio; una parte está sombreada.' }));
  EJ5.push({ nivel: 2, titulo: 'Dos mitades curvas',
    figura: yinYang,
    enunciado: 'Un círculo de 6 cm de radio se parte en dos con una línea hecha de dos semicircunferencias de 3 cm de radio, una hacia cada lado. ¿Cuánto mide la parte sombreada?',
    datos: [D_S, D_SEMI],
    solucion: [{ texto: 'La parte sombreada es medio círculo grande, más un semicírculo chico que se le pega, menos otro igual que se le quita:', ecuacion: junto('π · 6² ÷ 2 + π · 3² ÷ 2 − π · 3² ÷ 2') },
      { texto: 'Los semicírculos chicos se cancelan:', ecuacion: junto(['18π ≈ ', dF('56,55 cm²')]) },
      { texto: 'Es la mitad del círculo: las dos partes miden lo mismo, aunque su borde sea curvo.' }],
    respuesta: [junto('18π ≈ '), dF('56,55 cm²')] });
  EJ5.push({ nivel: 2, titulo: 'Lúnulas de catetos 5 y 12',
    figura: figO(lunulas(5, 12, { aT: '5 cm', bT: '12 cm', alt: 'Un triángulo rectángulo de catetos 5 cm y 12 cm con una semicircunferencia sobre cada lado; las dos lúnulas están sombreadas.' })),
    enunciado: 'Un triángulo rectángulo tiene catetos de 5 cm y 12 cm. Sobre cada cateto se dibuja una semicircunferencia hacia afuera, y sobre la hipotenusa, otra que pasa por el vértice del ángulo recto. ¿Cuánto miden las dos lúnulas juntas?',
    datos: [D_LUN, D_PIT, D_S, D_TRI],
    solucion: [{ texto: 'La hipotenusa mide 13. Los semicírculos chicos tienen radios 2,5 y 6, y el grande, 6,5:', ecuacion: junto('2,5² + 6² = 6,25 + 36 = 42,25 = 6,5²') },
      { texto: 'Los dos chicos suman lo mismo que el grande. Las lúnulas son los chicos más el triángulo menos el grande: miden lo mismo que el triángulo.', ecuacion: junto(['5 · 12 ÷ 2 = ', dF('30 cm²')]) }],
    respuesta: [junto('lúnulas = '), dF('30 cm²')] });
  EJ5.push({ nivel: 2, titulo: 'Una pista con curvas',
    figura: figO(fc({ pts: { A: [0, 0], B: [20, 0], C: [20, 4], D: [0, 4], '~e': [20, 2], '~f': [0, 2] }, letra: { A: null, B: null, C: null, D: null },
      segs: [['A', 'B', { grosor: 'contorno' }], ['D', 'C', { grosor: 'contorno' }], ['B', 'C', { grosor: 'fino', discontinua: true }], ['A', 'D', { grosor: 'fino', discontinua: true }]],
      arcs: [{ centro: '~e', r: 2, de: -90, a: 90, grosor: 'contorno' }, { centro: '~f', r: 2, de: 90, a: 270, grosor: 'contorno' }],
      regs: [{ puntos: [[0, 0], [20, 0]].concat(arcoPts([20, 2], 2, -90, 90), [[0, 4]], arcoPts([0, 2], 2, 90, 270)), opacidad: 0.16 }],
      lados: [lado('D', 'C', '20 m', { ref: [10, 0] }), lado('B', 'C', '4 m', { ref: [24, 2] })], vista: { x: [-4, 24], y: [-3.5, 8] }, alto: 170,
      alt: 'Una pista: un rectángulo de 20 m por 4 m con un semicírculo de 4 m de diámetro en cada extremo.' })),
    enunciado: 'Una pista tiene un tramo recto de 20 m de largo y 4 m de ancho, con un semicírculo de 4 m de diámetro en cada extremo. ¿Cuánto mide su área?',
    datos: [D_RECT, D_S, D_SEMI],
    solucion: [{ texto: 'El rectángulo:', ecuacion: junto('20 · 4 = 80') },
      { texto: 'Los dos semicírculos de 2 m de radio forman un círculo entero:', ecuacion: junto('π · 2² = 4π') },
      { texto: 'Se suman:', ecuacion: junto(['80 + 4π ≈ ', dF('92,57 m²')]) }],
    respuesta: [junto('80 + 4π ≈ '), dF('92,57 m²')] });

  // Nivel 3 (letras de la correcta: D, B, C, A, E).
  EJ5.push({ nivel: 3, titulo: 'La hoja de un cuadrado chico',
    enunciado: 'En un cuadrado de 4 cm de lado se trazan dos cuartos de círculo con centro en dos esquinas opuestas y radio igual al lado. ¿Cuánto mide la hoja donde se cruzan?',
    alternativas: ['16 − 4π cm²', '8π cm²', '16π − 16 cm²', '8π − 16 cm²', '4π − 8 cm²'],
    datos: [D_CUA, D_SEC],
    solucion: [{ texto: 'Los dos cuartos de círculo miden 4π cada uno; juntos cubren el cuadrado con la hoja contada dos veces:', ecuacion: junto('4π + 4π = 16 + hoja') },
      { texto: 'La hoja:', ecuacion: junto(['8π − 16 ≈ ', dF('9,13 cm²')]) },
      { texto: '16 − 4π cm² es una de las dos esquinas fuera de la hoja; 8π cm² son los dos cuartos sin restar el cuadrado; 16π − 16 cm² toma semicírculos en vez de cuartos de círculo; 4π − 8 cm² es media hoja.' }],
    respuesta: [junto('8π − 16 cm² ≈ '), dF('9,13 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'El arbelos',
    figura: figO(arbelos(8, 12, { t1: '8 cm', t2: '12 cm', alt: 'Una semicircunferencia grande con dos chicas dentro, de 8 cm y 12 cm de diámetro; la región entre ellas está sombreada.' })),
    enunciado: 'Dentro de una semicircunferencia, sobre su diámetro, se dibujan dos semicircunferencias de 8 cm y 12 cm de diámetro que llenan ese diámetro. ¿Cuánto mide la región sombreada entre las tres?',
    alternativas: ['50π cm²', '24π cm²', '26π cm²', '12π cm²', '76π cm²'],
    datos: [D_S, D_SEMI],
    solucion: [{ texto: 'El diámetro grande mide 8 + 12 = 20: su radio es 10. Los radios chicos son 4 y 6.', ecuacion: junto('π · 10² ÷ 2 = 50π') },
      { texto: 'Se le quitan los dos semicírculos chicos:', ecuacion: junto(['50π − 8π − 18π = 24π ≈ ', dF('75,40 cm²')]) },
      { texto: '50π cm² es el semicírculo grande sin quitar nada; 26π cm² son los dos chicos; 12π cm² parte la región en dos otra vez; 76π cm² suma los tres.' }],
    respuesta: [junto('24π cm² ≈ '), dF('75,40 cm²')], fuente: 'el «arbelos» de Arquímedes, Libro de los lemas.' });
  EJ5.push({ nivel: 3, titulo: 'Entre tres monedas',
    figura: figO(fc({ pts: { P: [0, 0], Q: [4, 0], T: [2, 2 * Math.sqrt(3)], '~r': polar([0, 0], 2, 210) }, letra: { P: null, Q: null, T: null },
      segs: [['P', 'Q', { grosor: 'fino', discontinua: true }], ['Q', 'T', { grosor: 'fino', discontinua: true }], ['T', 'P', { grosor: 'fino', discontinua: true }], ['P', '~r', { grosor: 'contorno' }]],
      circs: ['P', 'Q', 'T'].map(c => ({ centro: c, r: 2, grosor: 'contorno' })),
      regs: [{ puntos: arcoPts([4, 0], 2, 180, 120).concat(arcoPts([2, 2 * Math.sqrt(3)], 2, 300, 240), arcoPts([0, 0], 2, 60, 0)), opacidad: 0.3 }],
      lados: [lado('P', '~r', '2 cm', { ref: [0, 2] })], vista: { x: [-4.5, 8.5], y: [-2.6, 5.9] }, alto: 210,
      alt: 'Tres círculos de 2 cm de radio que se tocan de dos en dos; el hueco entre ellos está sombreado.' })),
    enunciado: 'Tres monedas de 2 cm de radio están sobre una mesa y cada una toca a las otras dos. ¿Cuánto mide el hueco que queda entre ellas?',
    alternativas: ['4√3 + 2π cm²', '16√3 − 2π cm²', '4√3 − 2π cm²', '8√3 − 2π cm²', '2π cm²'],
    datos: [D_EQ, D_SEC],
    solucion: [{ texto: 'Los centros forman un triángulo equilátero de lado 4:', ecuacion: junto('4² · √3 ÷ 4 = 4√3') },
      { texto: 'Cada moneda ocupa del triángulo un sector de 60°; los tres juntos son medio círculo:', ecuacion: junto('3 · 60 ÷ 360 · π · 2² = 2π') },
      { texto: 'El hueco:', ecuacion: junto(['4√3 − 2π ≈ ', dF('0,65 cm²')]) },
      { texto: '4√3 + 2π cm² suma los sectores; 16√3 − 2π cm² olvida dividir entre 4; 8√3 − 2π cm² toma base por altura sin dividir entre 2; 2π cm² son los sectores solos.' }],
    respuesta: [junto('4√3 − 2π cm² ≈ '), dF('0,65 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'Dos arcos y un trapecio',
    // Lector en frío del 3 dic: el nivel más difícil iba sin dibujo.
    figura: figO(trapecio({ r: 6, R: 15, th: 60, thT: '60°', arcT: ['2π cm', '5π cm'], radios: true, obj: { tipo: 'examen' }, vista: { x: [-10, 10], y: [-1.5, 17.5] }, alto: 280,
      alt: 'Un trapecio circular de 60°: su arco chico mide 2π cm y su arco grande, 5π cm.' + NO_ESC })),
    enunciado: 'Un trapecio circular de 60° tiene arcos que miden 2π cm y 5π cm. ¿Cuánto mide su área?',
    alternativas: ['31,5π cm²', '37,5π cm²', '189π cm²', '63π cm²', '13,5π cm²'],
    datos: [D_ARCO, D_TRAP],
    solucion: [{ texto: 'Un arco de 60° es la sexta parte de su circunferencia. Así salen los radios:', ecuacion: junto(['2πr ÷ 6 = 2π', FL, 'r = 6', Y, '2πR ÷ 6 = 5π', FL, 'R = 15']) },
      { texto: 'El trapecio:', ecuacion: junto(['60 ÷ 360 · π · (225 − 36) = 31,5π ≈ ', dF('98,96 cm²')]) },
      { texto: '37,5π cm² es el sector grande; 189π cm² es la corona entera; 63π cm² toma 60° como la tercera parte; 13,5π cm² resta los radios antes de elevar.' }],
    respuesta: [junto('31,5π cm² ≈ '), dF('98,96 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'La flor de cuatro pétalos',
    figura: figO(cuadro(8, 'flor', { aT: '8 cm', alt: 'Un cuadrado de 8 cm de lado con una semicircunferencia hacia adentro sobre cada lado; los cuatro pétalos donde se cruzan están sombreados.' })),
    enunciado: 'Sobre cada lado de un cuadrado de 8 cm se dibuja una semicircunferencia hacia adentro. Se cruzan y forman una flor de cuatro pétalos. ¿Cuánto mide la flor?',
    alternativas: ['32π cm²', '64 − 16π cm²', '16π − 32 cm²', '16π cm²', '32π − 64 cm²'],
    datos: [D_CUA, D_S, D_SEMI],
    solucion: [{ texto: 'Los cuatro semicírculos, de radio 4, miden 8π cada uno. Juntos cubren el cuadrado con cada pétalo contado dos veces:', ecuacion: junto('4 · 8π = 64 + flor') },
      { texto: 'La flor:', ecuacion: junto(['32π − 64 ≈ ', dF('36,53 cm²')]) },
      { texto: '32π cm² son los semicírculos sin restar el cuadrado; 64 − 16π cm² es el cuadrado menos un círculo; 16π − 32 cm² es media flor; 16π cm² son dos semicírculos.' }],
    respuesta: [junto('32π − 64 cm² ≈ '), dF('36,53 cm²')] });

  // ---------- Predice de la idea 5 ----------
  const PRED5 = 'Un triángulo rectángulo tiene catetos de 6 cm y 8 cm. Sobre cada cateto hay una semicircunferencia hacia afuera, y sobre la hipotenusa, otra que pasa por el vértice del ángulo recto. ¿Cuánto miden las dos lúnulas juntas?';
  const lunPred = (o = {}) => lunulas(6, 8, Object.assign({ aT: '6 cm', bT: '8 cm', alt: 'Un triángulo rectángulo de catetos 6 cm y 8 cm, con una semicircunferencia sobre cada lado; las dos lúnulas, fuera de la semicircunferencia grande, están sombreadas.' }, o));
  const MIRA5 = lunPred({ cT: '10 cm', hDesde: 0, sDesde: 1, gDesde: 2, lDesde: 3, tri: true, tDesde: 3,
    alt: 'El triángulo de catetos 6 cm y 8 cm y su hipotenusa de 10 cm; después, los semicírculos chicos, el grande y las lúnulas.' });

  // «Así se resuelve» (tres tipos): el abanico (trapecio circular), la baldosa con cuatro esquinas y la hoja.
  const TRIOS = []; for (const th of [90, 120, 135, 150, 180]) for (let r = 4; r <= 12; r++) for (let R = r + 6; R <= 30; R++) if ((th * (R * R - r * r) / 360) % 1 === 0) TRIOS.push([th, r, R]);
  function resuelveRegion(s) {
    const q = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [th, r, R] = q.de(TRIOS), k = th * (R * R - r * r) / 360;
      return {
        enunciado: `Un abanico de papel se abre ${th}°. El papel empieza a ${r} cm del eje y llega hasta ${R} cm. ¿Cuánto papel tiene?`,
        datos: [D_TRAP],
        dibujo: figO(trapecio({ r: 4.5, R: 8, th, rT: `${r} cm`, RT: `${R} cm`, thT: `${th}°`, alt: `Un abanico abierto ${th}°: el papel va de ${r} cm a ${R} cm del eje.` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área del papel, un trapecio circular.' },
          { tipo: 'datos', texto: `El ángulo mide ${th}°; los radios, ${cm(R)} y ${cm(r)}.` },
          { tipo: 'regla', texto: 'El trapecio circular es el sector grande menos el sector chico del mismo ángulo.', ecuacion: junto(['S = ', frac(dH('θ'), '360'), ' · π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')']) },
          { tipo: 'cuentas', texto: 'Con los números:', ecuacion: junto([`${th} ÷ 360 · π · (${f(R * R)} − ${f(r * r)}) = ${kp(k)} ≈ `, dF(cm2(r2(k * PI)))]) },
          { tipo: 'sentido', texto: 'El sector chico, junto al eje, no tiene papel: por eso se resta, y el papel mide menos que el sector grande.' },
        ],
        respuesta: [junto(`S = ${kp(k)} ≈ `), dF(cm2(r2(k * PI)))],
      };
    }
    if (t === 1) {
      const a = 2 * q.ent(5, 25), h = a / 2, k = h * h, val = a * a - k * PI;
      return {
        enunciado: `Una baldosa cuadrada de ${a} cm de lado tiene pintado en cada esquina un cuarto de círculo de ${h} cm de radio. ¿Cuánto mide la parte del centro, sin pintar?`,
        datos: [D_CUA, D_S],
        dibujo: figO(cuadro(10, 'esquinas', { aT: `${a} cm`, alt: `Una baldosa cuadrada de ${a} cm de lado con un cuarto de círculo de ${h} cm de radio en cada esquina; la parte del centro está sombreada.` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la parte del centro de la baldosa.' },
          { tipo: 'datos', texto: `El lado mide ${cm(a)}, y cada cuarto de círculo, ${cm(h)} de radio.` },
          { tipo: 'regla', texto: 'Cuatro cuartos del mismo radio forman un círculo entero. El centro es el cuadrado menos ese círculo.', ecuacion: junto(['S = a² − π · ', sup2(dO('r'))]) },
          { tipo: 'cuentas', texto: 'El cuadrado y el círculo:', ecuacion: junto([`${a}² − π · ${h}² = ${f(a * a)} − ${kp(k)} ≈ `, dF(cm2(r2(val)))]) },
          { tipo: 'sentido', texto: 'El centro es menos de la cuarta parte de la baldosa: los cuatro cuartos cubren casi el 79 %.' },
        ],
        respuesta: [junto(`${f(a * a)} − ${kp(k)} ≈ `), dF(cm2(r2(val)))],
      };
    }
    const a = q.ent(3, 24), k = a * a / 2, val = k * PI - a * a;
    return {
      enunciado: `En una loseta cuadrada de ${a} cm de lado se pintan dos cuartos de círculo con centro en dos esquinas opuestas y radio igual al lado. ¿Cuánto mide la hoja donde se cruzan?`,
      datos: [D_CUA, D_SEC],
      dibujo: figO(cuadro(10, 'hoja', { aT: `${a} cm`, alt: `Una loseta cuadrada de ${a} cm de lado con dos cuartos de círculo de ${a} cm de radio; la hoja donde se cruzan está sombreada.` + NO_ESC })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área de la hoja.' },
        { tipo: 'datos', texto: `El lado y el radio miden ${cm(a)}.` },
        { tipo: 'regla', texto: 'Los dos cuartos de círculo cubren el cuadrado entero, y la hoja queda contada dos veces. La hoja es lo que sobra.', ecuacion: junto(['hoja = 2 · ', frac('π · a²', '4'), ' − a²']) },
        { tipo: 'cuentas', texto: 'Los dos cuartos y la resta:', ecuacion: junto([`2 · π · ${a}² ÷ 4 = ${kp(k)}`, FL, `${kp(k)} − ${f(a * a)} ≈ `, dF(cm2(r2(val)))]) },
        { tipo: 'sentido', texto: 'La hoja ocupa algo más de la mitad del cuadrado: un 57 %.' },
      ],
      respuesta: [junto(`${kp(k)} − ${f(a * a)} ≈ `), dF(cm2(r2(val)))],
    };
  }

  // «Ahora tú» de la idea 5. Tipos: el trapecio circular, el cuadrado menos su círculo, la esquina, la hoja y las lúnulas.
  function casoTrap5(q) {
    const [th, r, R] = q.de(TRIOS.filter(([t, a, b]) => b <= 20)), k = th * (R * R - r * r) / 360;
    return { pregunta: `Un trapecio circular de ${th}° está entre arcos de ${r} cm y ${R} cm de radio, con el mismo centro. ¿Cuánto mide su área?`,
      datos: [D_TRAP],
      opciones: ops({ valor: k * PI, texto: kpU(k, 'cm²') }, [
        { id: 'resta', valor: th * (R - r) * (R - r) / 360 * PI, texto: kpU(th * (R - r) * (R - r) / 360, 'cm²'), error: 'GE-LAC3', siFuera: 'Primero se eleva cada radio y después se resta; no se eleva la diferencia de los radios.' },
        { id: 'grande', valor: th * R * R / 360 * PI, texto: kpU(th * R * R / 360, 'cm²'), error: 'GE-LAC8', siFuera: 'Ese es el sector grande entero. Falta quitarle el sector chico, que no es parte del trapecio.' },
        { id: 'corona', valor: (R * R - r * r) * PI, texto: kpU(R * R - r * r, 'cm²'), error: 'GE-LAC8', siFuera: `Esa es la corona entera. El trapecio toma solo la parte ${th} de 360.` },
      ], null),
      solucion: { texto: 'La parte θ de 360 de la corona.', ecuacion: junto([`${th} ÷ 360 · π · (${R}² − ${r}²) = `, dF(kpU(k, 'cm²'))]) } };
  }
  function casoCuadCirc5(q) {
    const a = 2 * q.ent(2, 15), h = a / 2, k = h * h, val = a * a - k * PI, tx = `${f(a * a)} − ${kp(k)} cm²`;
    return { pregunta: `Un círculo toca los cuatro lados de un cuadrado de ${a} cm de lado. ¿Cuánto mide la parte del cuadrado que queda fuera del círculo?`,
      datos: [D_CUA, D_S],
      opciones: ops({ valor: val, texto: tx }, [
        { id: 'circ', valor: k * PI, texto: kpU(k, 'cm²'), error: 'GE-LAC8', siFuera: 'Ese es el círculo. Piden lo que queda del cuadrado sin él.' },
        { id: 'suma', valor: a * a + k * PI, texto: `${f(a * a)} + ${kp(k)} cm²`, error: 'GE-LAC8', siFuera: 'El círculo está dentro del cuadrado: se resta, no se suma.' },
        { id: 'sinCuad', valor: a * a - h * PI, texto: `${f(a * a)} − ${kp(h)} cm²`, error: 'GE-LAC2', siFuera: `El área del círculo lleva el radio al cuadrado: π · ${h}², no π · ${h}.` },
      ], null),
      solucion: { texto: `El radio es la mitad del lado, ${h} cm.`, ecuacion: junto([`${a}² − π · ${h}² = `, dF(tx)]) } };
  }
  function casoEsq5(q) {
    const a = 2 * q.ent(2, 12), k = a * a / 4, val = a * a - k * PI, tx = `${f(a * a)} − ${kp(k)} cm²`;
    return { pregunta: `En un cuadrado de ${a} cm de lado se traza un cuarto de círculo con centro en una esquina y radio igual al lado. ¿Cuánto mide la parte del cuadrado fuera del cuarto de círculo?`,
      datos: [D_CUA, D_SEC],
      opciones: ops({ valor: val, texto: tx }, [
        { id: 'cuarto', valor: k * PI, texto: kpU(k, 'cm²'), error: 'GE-LAC8', siFuera: 'Ese es el cuarto de círculo. Piden lo que queda del cuadrado sin él.' },
        { id: 'mitadR', valor: a * a - a * a / 16 * PI, texto: `${f(a * a)} − ${kp(a * a / 16)} cm²`, error: 'GE1', siFuera: 'El radio del cuarto de círculo es el lado entero, no su mitad.' },
        { id: 'sinCuad', valor: a * a - a / 4 * PI, texto: `${f(a * a)} − ${kp(a / 4)} cm²`, error: 'GE-LAC2', siFuera: `El cuarto de círculo lleva el radio al cuadrado: π · ${a}² ÷ 4.` },
      ], null),
      solucion: { texto: 'El cuadrado menos la cuarta parte del círculo de radio a.', ecuacion: junto([`${a}² − π · ${a}² ÷ 4 = `, dF(tx)]) } };
  }
  function casoHoja5(q) {
    const a = q.ent(2, 20), k = a * a / 2, val = k * PI - a * a, tx = `${kp(k)} − ${f(a * a)} cm²`;
    return { pregunta: `En un cuadrado de ${a} cm de lado se trazan dos cuartos de círculo de radio ${a} cm, con centro en dos esquinas opuestas. ¿Cuánto mide la hoja donde se cruzan?`,
      datos: [D_CUA, D_SEC],
      opciones: ops({ valor: val, texto: tx }, [
        { id: 'dos', valor: k * PI, texto: kpU(k, 'cm²'), error: 'GE-LAC8', siFuera: 'Esos son los dos cuartos juntos. Cubren el cuadrado con la hoja dos veces: falta restar el cuadrado.' },
        { id: 'esquina', valor: a * a - k / 2 * PI, texto: `${f(a * a)} − ${kp(k / 2)} cm²`, error: 'GE-LAC8', siFuera: 'Esa es una de las dos esquinas fuera de la hoja, no la hoja.' },
        { id: 'media', valor: val / 2, texto: `${kp(k / 2)} − ${fx(a * a / 2)} cm²`, error: 'GE-LAC8', siFuera: 'Eso es media hoja: la parte de un cuarto de círculo que queda sobre la diagonal.' },
      ], null),
      solucion: { texto: 'Los dos cuartos menos el cuadrado: la hoja estaba contada dos veces.', ecuacion: junto([`2 · π · ${a}² ÷ 4 − ${a}² = `, dF(tx)]) } };
  }
  function casoLun5(q) {
    const [a, b] = q.de([[3, 4], [9, 12], [5, 12], [8, 15], [12, 16], [7, 24], [20, 21], [10, 24], [15, 20]]), c = Math.hypot(a, b), t = a * b / 2, g = c * c / 8;
    return { pregunta: `Un triángulo rectángulo tiene catetos de ${a} cm y ${b} cm. Sobre cada lado va una semicircunferencia: las de los catetos hacia afuera y la de la hipotenusa por el vértice recto. ¿Cuánto miden las dos lúnulas juntas?`,
      datos: [D_LUN, D_PIT, D_S, D_TRI],
      opciones: ops({ valor: t, texto: cm2(t) }, [
        { id: 'chicos', valor: g * PI, texto: kpU(g, 'cm²'), error: 'GE-LAC5', siFuera: 'Eso miden los dos semicírculos chicos juntos. Las lúnulas son solo la parte de ellos fuera del semicírculo grande.' },
        { id: 'resta', valor: g * PI - t, texto: `${kp(g)} − ${fx(t)} cm²`, error: 'GE-LAC5', siFuera: 'Esa resta da los dos pedazos curvos bajo el semicírculo grande, fuera del triángulo; las lúnulas están afuera de él.' },
        { id: 'sinmitad', valor: 2 * t, texto: cm2(2 * t), error: 'GE-LAC5', siFuera: `Las lúnulas miden lo mismo que el triángulo, pero el triángulo es ${a} · ${b} ÷ 2: ${fx(2 * t)} es el rectángulo de los catetos.` },
        { id: 'suma', valor: g * PI + t, texto: `${fx(t)} + ${kp(g)} cm²`, error: 'GE-LAC8', siFuera: 'Falta restar el semicírculo grande: los chicos y el triángulo lo cubren, y lo que sobra son las lúnulas.' },
      ], null),
      solucion: { texto: 'Los semicírculos chicos suman lo mismo que el grande; las lúnulas valen lo que el triángulo.', ecuacion: junto([`${a} · ${b} ÷ 2 = `, dF(cm2(t))]) } };
  }

  // ======================= En el mundo: latas en una caja (idea 5) =======================
  // Weisstein, «Circle Packing», MathWorld: en filas y columnas (empaque cuadrado) los círculos cubren π/4 ≈ 78,5 %; en
  // filas corridas (empaque hexagonal), π/(2√3) ≈ 90,7 %. La pregunta (latas de la mitad del diámetro) es propia.
  const MUNDO_REG = {
    hecho: 'En una caja de latas, una quinta parte es aire',
    parrafos: [
      'Las latas de leche o de atún se guardan en cajas, de pie, en filas y columnas. Vistas desde arriba son círculos dentro de un rectángulo, y entre lata y lata siempre queda un hueco con cuatro bordes curvos.',
      'Cada lata ocupa un cuadrado cuyo lado es su diámetro, y el círculo cubre π/4 de ese cuadrado: algo menos del 79 %. Si las filas se corren media lata, como en las vitrinas de algunas bodegas, el aire baja a menos de la décima parte.',
    ],
    figura: figO(fc({ pts: { '~a': [0, 0], '~b': [6, 0], '~c': [6, 4], '~d': [0, 4], '~1': [1, 1], '~2': [3, 1], '~3': [5, 1], '~4': [1, 3], '~5': [3, 3], '~6': [5, 3] },
      circs: ['~1', '~2', '~3', '~4', '~5', '~6'].map(c => ({ centro: c, r: 1, grosor: 'contorno' })),
      regs: [{ puntos: arcoPts([1, 1], 1, 0, 90).concat(arcoPts([1, 3], 1, 270, 360), arcoPts([3, 3], 1, 180, 270), arcoPts([3, 1], 1, 90, 180)), opacidad: 0.3 }],
      obj: { tipo: 'caja', caja: ['~a', '~b', '~c', '~d'] }, vista: { x: [-2, 8], y: [-0.8, 4.8] }, alto: 200,
      alt: 'Seis latas vistas desde arriba, en dos filas de tres dentro de una caja; uno de los huecos entre cuatro latas está sombreado.' })),
    pregunta: {
      texto: 'En la misma caja se acomodan latas de la mitad del diámetro, en filas y columnas. ¿Qué parte de la caja queda de aire?',
      opciones: [
        { id: 'c', texto: 'La misma parte que antes', correcta: true },
        { id: 'mitad', texto: 'La mitad que antes: las latas son más chicas', error: 'GE-LAC2',
          siFuera: 'Hay más huecos, pero cada uno es más chico: cada lata sigue cubriendo π/4 de su cuadrado.' },
        { id: 'doble', texto: 'El doble que antes: hay más huecos', error: 'GE-LAC2',
          siFuera: 'Entran cuatro veces más latas y cuatro veces más huecos, cada hueco cuatro veces más chico.' },
        { id: 'nada', texto: 'Casi nada: las latas chicas llenan los rincones', error: 'GE-LAC8',
          siFuera: 'En filas y columnas, cada lata chica deja su propio hueco, del mismo tipo que antes.' },
      ],
      porque: 'Cada lata cubre π/4 del cuadrado que ocupa, sea grande o chica: el aire sigue siendo 1 − π/4, algo más de la quinta parte.',
    },
    fuente: 'E. W. Weisstein, «Circle Packing», MathWorld (Wolfram Research).',
  };

  const ideaRegiones = {
    id: 'trapecio-circular-y-lunulas',
    titulo: 'Regiones con varias piezas',
    pregunta: '¿Cómo se mide una región armada con varias piezas curvas?',
    temas: ['Trapecio circular, lúnula y otras regiones'],
    pieza: GO,
    aprendizaje: 'Una región curva se mide sumando y restando piezas conocidas; el trapecio circular es sector grande menos sector chico.',
    actividad: 'Abrir un limpiaparabrisas y medir el vidrio que limpia.',
    lee: {
      tarjetas: [
        { titulo: 'Un limpiaparabrisas', texto: 'La goma de un limpiaparabrisas no empieza en el eje: empieza un poco más allá. Al girar, limpia la región entre dos arcos con el mismo centro y dos radios. Esa región se llama trapecio circular.',
          pieza: GO, dibujo: figO(plumilla(90)) },
        { titulo: 'Lúnulas y otras regiones', texto: 'Una lúnula es la región entre dos arcos que se cruzan, con forma de luna en cuarto creciente. Para medir una región así, se arma con piezas que ya sabes medir: círculos, sectores, triángulos y cuadrados, que se suman o se restan.' },
        { titulo: 'Qué mirar al jugar', texto: 'Abre la plumilla y mira cuánto vidrio limpia. Compara esa región con el sector grande que va hasta la punta y con el sector chico que la goma no toca.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GO,
      consigna: 'Un limpiaparabrisas barre el vidrio: su goma va de 10 cm a 50 cm del eje, y su abertura se puede cambiar.',
      mision: { texto: 'Abre la plumilla hasta que limpie 800π cm² de vidrio.', logrado: v => v.th === 120,
        bien: `Listo: 120° es la tercera parte de la vuelta, y la corona mide ${kp(2400)} cm².` },
      voz: 'Abre la plumilla y mira cuánto vidrio limpia.',
      leyenda: [
        { s: dO('r'), t: 'del eje al comienzo de la goma' },
        { s: dI('R'), t: 'del eje a la punta' },
        { s: dH('θ'), t: 'el ángulo que barre la plumilla' },
      ],
      controles: [{ id: 'th', etiqueta: 'abertura', min: 30, max: 180, paso: 15, inicio: 60, unidad: '°', decimales: 0, color: 'c-h' }],
      dibujo: v => ({ datos: plumilla(v.th), estado: {} }),
      lectura: lecturaPlumilla,
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['Los catetos miden 6 cm y 8 cm.', D_LUN],
      voz: 'Ahora, dos lúnulas. ¿Cuánto miden juntas?',
      opciones: [
        { id: 'c', texto: '24 cm²', correcta: true },
        { id: 'chicos', texto: '12,5π cm²', error: 'GE-LAC5', siFuera: 'Eso miden los dos semicírculos chicos juntos. Las lúnulas son solo la parte de ellos fuera del semicírculo grande.' },
        { id: 'resta', texto: '12,5π − 24 cm²', error: 'GE-LAC5', siFuera: 'Esa resta da los dos pedazos curvos bajo el semicírculo grande, fuera del triángulo. Las lúnulas están afuera de él.' },
        { id: 'sinmitad', texto: '48 cm²', error: 'GE-LAC5', siFuera: '6 · 8 = 48 es el rectángulo de los catetos. Las lúnulas miden lo mismo que el triángulo, que es la mitad.' },
      ],
      dibujo: figO(lunPred()),
      revelar: figO(lunPred({ cT: '10 cm', tri: true, alt: 'El mismo triángulo, con su hipotenusa de 10 cm: las lúnulas miden lo mismo que el triángulo.' })),
      coincide: 'Coincide: los semicírculos chicos suman lo mismo que el grande, y las lúnulas valen lo que el triángulo.',
      noCoincide: 'Revisemos: los chicos suman 4,5π + 8π = 12,5π, igual que el grande. Lo que queda es el triángulo: 6 · 8 ÷ 2 = 24.',
    },
    mira: {
      haz: ['Mide los semicírculos chicos', 'Mide el grande', 'Suma y resta las partes', 'Mira qué se cancela'],
      pieza: GO,
      datos: MIRA5,
      voz: 'Se suman las piezas de arriba, y se resta la que sobra.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con Pitágoras, la hipotenusa:', ecuacion: junto('√(6² + 8²) = √100 = 10 cm') },
        { estado: { corte: 1 }, texto: 'Los semicírculos chicos tienen radios 3 y 4:', ecuacion: junto('π · 3² ÷ 2 + π · 4² ÷ 2 = 12,5π') },
        { estado: { corte: 2 }, texto: 'El semicírculo grande tiene radio 5:', ecuacion: junto('π · 5² ÷ 2 = 12,5π') },
        { estado: { corte: 3 }, texto: 'Chicos más triángulo, menos el grande:', ecuacion: junto(['12,5π + 24 − 12,5π = ', dF('24 cm²')]) },
        { estado: { corte: 3 }, texto: 'Las partes con π se cancelan: las dos lúnulas juntas miden lo mismo que el triángulo.' },
      ],
    },
    regla: {
      texto: 'Una región curva se arma con piezas conocidas que se suman o se restan. El trapecio circular es el sector grande menos el chico del mismo ángulo. Con un semicírculo sobre cada lado de un triángulo rectángulo, los de los catetos suman lo que el de la hipotenusa, y las dos lúnulas juntas miden lo mismo que el triángulo.',
      ecuacion: [junto(['S = ', frac(dH('θ'), '360'), ' · π · (', sup2(dI('R')), ' − ', sup2(dO('r')), ')']), RL, junto('lúnulas = triángulo')],
      condicion: 'los dos arcos del trapecio tienen el mismo centro y el mismo ángulo central θ, en grados; las lúnulas son las de los dos catetos, fuera del semicírculo de la hipotenusa.',
      voz: 'Armar la región con piezas, y sumar o restar.',
      dibujo: figO(trapecio({ r: 3, R: 7, th: 110, rT: 'r', RT: 'R', thT: 'θ', obj: { tipo: 'examen' }, alt: 'Un trapecio circular entre los radios r y R, con ángulo central θ.' })),
    },
    mundo: MUNDO_REG,
    resuelve: { pieza: GO, generar: resuelveRegion },
    ahoraTu: {
      pieza: GO,
      voz: 'Arma la región con piezas que sabes medir.',
      generar(s) { return conCuatro([casoTrap5, casoCuadCirc5, casoEsq5, casoHoja5, casoLun5][s % 5], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas =======================
  // Mesa 1 (idea 3), más rica que su idea: el radio también cambia y el ángulo pasa de 180°. Se ve que el mismo arco sale
  // con más radio y menos ángulo.
  // En las mesas, la escena cambia con cada control: si un rótulo no cabe, se deja fuera (la lectura da el número), primero
  // el del ángulo y después los de los radios.
  const cabe = (hacer, o) => { for (const quita of [{}, { thT: undefined }, { thT: undefined, rT: undefined, RT: undefined }]) { const F = hacer(Object.assign({}, o, quita)); if (PO.escenaCabe(F, Infinity)) return F; } return hacer(Object.assign({}, o, { thT: undefined, rT: undefined, RT: undefined })); };
  const VISTA_LAB = { x: [-15, 15], y: [-11.5, 11.5] };
  const sectorLibre = (th, r) => cabe(sector, { r, th, rT: 'r', thT: `${th}°`, lleno: true, arcoGrueso: true, vista: VISTA_LAB, alto: 260,
    alt: `Un sector circular de ${th}° y radio ${r}.` });
  const mesaSector = {
    id: 'sector-libre', titulo: 'Ángulo y radio libres', pieza: GO,
    consigna: 'Cambia el ángulo y el radio. Busca sectores distintos con el mismo arco o con la misma área.',
    controles: [
      { id: 'th', etiqueta: 'ángulo central', min: 30, max: 330, paso: 15, inicio: 90, unidad: '°', decimales: 0, color: 'c-h' },
      { id: 'r', etiqueta: 'radio', min: 2, max: 10, paso: 1, inicio: 4, unidad: '', decimales: 0, color: 'c-o' },
    ],
    dibujo: v => ({ datos: sectorLibre(v.th, v.r), estado: {} }),
    lectura: v => [dH('θ'), ` = ${v.th}°${SEP}ℓ = ${kp(v.th * v.r / 180)}${SEP}S = ${kp(v.th * v.r * v.r / 360)}`],
    invitaciones: [
      { texto: 'Haz un sector de área 8π con radio 4.', logrado: v => v.r === 4 && v.th === 180,
        bien: 'Con radio 4, el círculo mide 16π; 8π es la mitad: 180°.' },
      { texto: 'Consigue un arco de 2π con el radio más grande que puedas.', logrado: v => v.r === 8 && v.th === 45,
        bien: 'Radio 8 y 45°: la octava parte de una vuelta de 16π.' },
      { texto: 'Guarda dos sectores distintos que tengan el mismo arco.',
        logrado: (v, guardados) => guardados.some(g => g.th * g.r === v.th * v.r && g.r !== v.r),
        bien: 'Más radio y menos ángulo: el arco se reparte entre los dos.' },
    ],
  };
  // Mesa 2 (ideas 4 y 5): corona y trapecio a la vez. Con 360°, la región es una corona entera; con menos, un trapecio.
  const VISTA_COR = { x: [-17, 17], y: [-13.5, 13.5] };
  const coronaLibre = (r, R, th) => (th >= 360
    ? cabe(corona, { r, R, rT: 'r', RT: 'R', obj: { tipo: 'examen' }, vista: VISTA_COR, alto: 270, alt: `Una corona circular de radios ${r} y ${R}.` })
    : cabe(trapecio, { r, R, th, rT: 'r', RT: 'R', thT: `${th}°`, obj: { tipo: 'examen' }, vista: VISTA_COR, alto: 270, alt: `Un trapecio circular de ${th}° y radios ${r} y ${R}.` }));
  const mesaCorona = {
    id: 'corona-y-trapecio', titulo: 'Corona y trapecio libres', pieza: GO,
    consigna: 'Cambia los dos radios y el ángulo. Con 360° tienes una corona; con menos, un trapecio circular.',
    controles: [
      { id: 'r', etiqueta: 'radio menor', min: 1, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'R', etiqueta: 'radio mayor', min: 7, max: 12, paso: 1, inicio: 8, unidad: '', decimales: 0, color: 'c-i' },
      { id: 'th', etiqueta: 'ángulo', min: 30, max: 360, paso: 30, inicio: 360, unidad: '°', decimales: 0, color: 'c-h' },
    ],
    dibujo: v => ({ datos: coronaLibre(v.r, v.R, v.th), estado: {} }),
    lectura: v => [dH('θ'), ` = ${v.th}°${SEP}S = ${kp(v.th * (v.R * v.R - v.r * v.r) / 360)}`],
    invitaciones: [
      { texto: 'Arma una corona entera de 40π.', logrado: v => v.th === 360 && v.R * v.R - v.r * v.r === 40,
        bien: 'Radios 7 y 3: 49π − 9π. Elevar cada radio, y después restar.' },
      { texto: 'Guarda dos coronas enteras de 4 de ancho y compáralas.',
        logrado: (v, guardados) => v.th === 360 && v.R - v.r === 4 && guardados.some(g => g.th === 360 && g.R - g.r === 4 && g.r !== v.r),
        bien: 'Mismo ancho, distinta área: la de afuera da una vuelta más larga.' },
      { texto: 'Haz un trapecio circular de 30π con un ángulo de 90°.', logrado: v => v.th === 90 && v.R * v.R - v.r * v.r === 120,
        bien: 'La cuarta parte de la corona de radios 11 y 1: 120π ÷ 4.' },
    ],
  };
  // Mesa 3 (idea 5): las lúnulas con cualquier par de catetos. Siempre miden lo que el triángulo.
  const lunLibre = (a, b) => lunulas(a, b, { tri: true, alto: 240,
    alt: `Un triángulo rectángulo de catetos ${a} y ${b}, con sus tres semicircunferencias y las dos lúnulas sombreadas.` });
  const mesaLunulas = {
    id: 'lunulas-libres', titulo: 'Lúnulas con catetos libres', pieza: GO,
    consigna: 'Cambia los catetos. Compara las lúnulas con el triángulo y los semicírculos chicos con el grande.',
    controles: [
      { id: 'a', etiqueta: 'cateto a', min: 1, max: 8, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'b', etiqueta: 'cateto b', min: 1, max: 8, paso: 1, inicio: 4, unidad: '', decimales: 0, color: 'c-i' },
    ],
    dibujo: v => ({ datos: lunLibre(v.a, v.b), estado: {} }),
    lectura: v => [`lúnulas = ${f(v.a * v.b / 2)}${SEP}triángulo = ${f(v.a * v.b / 2)}${SEP}chicos = ${kp((v.a * v.a + v.b * v.b) / 8)}${SEP}grande = ${kp((v.a * v.a + v.b * v.b) / 8)}`],
    invitaciones: [
      { texto: 'Haz que las dos lúnulas sumen 12.', logrado: v => v.a * v.b === 24,
        bien: 'Las lúnulas miden lo que el triángulo: un cateto por el otro, entre 2.' },
      { texto: 'Haz que las dos lúnulas sean iguales.', logrado: v => v.a === v.b,
        bien: 'Con catetos iguales, el triángulo es isósceles y las lúnulas, gemelas.' },
      { texto: 'Guarda dos triángulos con la misma hipotenusa y compara sus lúnulas.',
        logrado: (v, guardados) => guardados.some(g => g.a * g.a + g.b * g.b === v.a * v.a + v.b * v.b && Math.min(g.a, g.b) !== Math.min(v.a, v.b)),
        bien: 'Misma hipotenusa, lúnulas distintas: siguen al triángulo, no al semicírculo.' },
    ],
  };

  // Mesa 0, en 3D (Mesa 7, 22 dic 2026; docs/3d.md): cinco cosas redondas que se mueven solas. Todo sale de
  // nucleo/redondos3d.js (pieza geo-redondos-3d): la figura, la lectura y los retos usan el mismo número.
  const redondos3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/redondos3d.js') : self.Redondos3D);
  const m3 = v => redondos3d().medir(v);
  const mesaRedondos = {
    id: 'redondos-3d', titulo: 'Cinco cosas redondas', pieza: 'geo-redondos-3d',
    consigna: 'Elige una y mira cómo se mueve. Cambia r; en la colchoneta y la pista también cambia R. Gira la figura con el dedo.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: [{ valor: 'rueda', texto: 'Rueda' }, { valor: 'pizza', texto: 'Pizza' }, { valor: 'colchoneta', texto: 'Colchoneta' }, { valor: 'cabra', texto: 'Cabra atada' }, { valor: 'pista', texto: 'Pista' }], inicio: 'rueda' },
      { id: 'r', etiqueta: 'r', min: 2, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'R', etiqueta: 'R', min: 8, max: 10, paso: 1, inicio: 8, unidad: '', decimales: 0, color: 'c-i' },
      { id: 't', etiqueta: 'avance', min: 0, max: 1, paso: 0.02, inicio: 0, unidad: '', decimales: 2, auto: { velocidad: 0.13, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: redondos3d().escena(v).datos, estado: {} }),
    lectura: v => {
      const m = m3(v);
      if (v.caso === 'rueda') return ['Una vuelta: 2π · ', dO(`${v.r}`), ` = ${kp(m.LPi)} ≈ ${f(m.L, 1)} cm`];
      if (v.caso === 'pizza') return ['S = π · ', dO(`${v.r}`), `² = ${kp(m.SPi)} dm²`];
      if (v.caso === 'colchoneta') return [`Canto: ${kp(m.SPi)} cm²${SEP}largo ≈ ${f(m.largo, 0)} cm`];
      if (v.caso === 'cabra') return [`Pasto: S = ${kp(m.SPi)} m²`, m.dobla ? `${SEP}la cuerda dobla` : ''];
      return [`La vuelta de afuera: ${kp(m.difPi)} ≈ ${f(m.dif, 1)} m más`];
    },
    invitaciones: [
      { texto: 'Haz que la rueda avance más de 30 cm en una vuelta.', logrado: v => v.caso === 'rueda' && m3(v).L > 30,
        bien: 'Una vuelta avanza el borde, 2πr: con 5 cm de radio ya son unos 31,4 cm.', pista: 'Una vuelta avanza un poco más de 6 radios.' },
      { texto: 'Consigue una pizza que cubra 25π dm² y mira su fila.', logrado: v => v.caso === 'pizza' && m3(v).SPi === 25,
        bien: 'La fila mide casi 5π de base por 5 de altura: 25π.', pista: 'La fila tiene base πr y altura r. ¿Qué número por sí mismo da 25?' },
      { texto: 'Arma la colchoneta más larga que permiten los controles.', logrado: v => v.caso === 'colchoneta' && v.r === 2 && v.R === 10,
        bien: 'El canto cubre 100π − 4π = 96π cm². Entre 2 cm de grueso, unos 151 cm.', pista: 'Busca el rollo más grande con el tubo más chico.' },
      { texto: 'Haz que la cuerda de la cabra doble en otra esquina.', logrado: v => v.caso === 'cabra' && m3(v).dobla > 0,
        bien: 'La cuerda que sobra de la pared suma dos cuartos de círculo chicos.', pista: 'La cuerda tiene que medir más que la pared de 4 m.' },
      { texto: 'Guarda dos pistas de distinto r con igual diferencia entre sus dos vueltas.',
        logrado: (v, gs) => v.caso === 'pista' && gs.some(g => g.caso === 'pista' && g.r !== v.r && g.R - g.r === v.R - v.r),
        bien: 'Solo cuenta la separación de los carriles: 2π(R − r).', pista: 'Sube r y R lo mismo: la separación no cambia.' },
    ],
  };

  return {
    unidad: 'geometria.longitud-y-areas-circulares',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/kit/piezas/geo-objeto.js', '/nucleo/redondos3d.js', '/nucleo/kit/piezas/geo-redondos-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-maqueta.js', '/contenido/escenas/geometria/longitud-y-areas-circulares.js'],
    historia: {
      texto: 'Arquímedes, en Siracusa, encerró un círculo entre dos polígonos de 96 lados, uno por dentro y otro por fuera. Así probó que el borde mide entre 223/71 y 22/7 veces el diámetro: 22/7 es un poco más que π, no su valor. Siglos después, en China, Zu Chongzhi halló 355/113.',
      pregunta: '¿Cómo se mide algo curvo con piezas rectas?',
      fuente: { titulo: 'MacTutor History of Mathematics, «Archimedes of Syracuse» (Universidad de St Andrews)', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Archimedes/' },
    },
    // Tabla de letras (propuesta §5): cada letra con un solo significado en la unidad.
    letras: { r: 'el radio (en la corona y el trapecio circular, el radio menor)', R: 'el radio mayor de una corona o de un trapecio circular', d: 'el diámetro', L: 'la longitud de una circunferencia entera',
      'ℓ': 'la longitud de un arco', 'θ': 'el ángulo central, en grados', S: 'el área de la región que se pide', n: 'el número de vueltas o de tajadas', a: 'el lado de un cuadrado o un cateto', c: 'una cuerda', x: 'lo que se pide, un largo', O: 'el centro' },
    // Glosario (docs/teoria.md, 4d): lo que este tema estrena. Circunferencia, radio, diámetro, arco, cuerda, ángulo
    // central, tangente, concéntricas, pileta y abanico vienen de unidades anteriores y el lector los marca solos. Ningún
    // ejemplo trae la respuesta de una predicción (≈ 62,8 m; 4 veces; ≈ 15,7 cm; 24π m²; 24 cm²).
    glosario: [
      // Idea 1.
      { termino: 'número pi', simbolo: 'π', formas: ['pi', 'número pi'], def: 'Número que dice cuántas veces cabe el diámetro en la longitud de su circunferencia: 3,14159…, sin fin y sin repetirse.',
        simple: 'Cuántas veces es más largo el borde de un círculo que su diámetro.',
        ejemplos: ['Un plato de 20 cm de diámetro tiene un borde de 20π cm, unos 63 cm.', 'El número pi es el mismo para una moneda y para la Tierra.', 'En los exámenes se usa a veces 3,14 o 22/7 en lugar del número pi.'] },
      { termino: 'carretilla', formas: ['carretilla', 'carretillas'], def: 'Carro pequeño de una rueda y dos mangos, para llevar carga en una obra o una chacra.',
        simple: 'Un carrito de una rueda que se empuja con dos mangos.',
        ejemplos: ['El albañil lleva arena en la carretilla.', 'La rueda de la carretilla tiene una llanta de jebe.', 'Una carretilla cargada pesa más de lo que parece.'] },
      { termino: 'resbalar', formas: ['resbalar', 'resbala', 'resbalan', 'resbalara', 'resbalando'], def: 'Dicho de una rueda: deslizarse sobre el piso sin girar lo que avanza.',
        simple: 'Patinar: la rueda se arrastra en vez de rodar.',
        ejemplos: ['En el barro, la llanta resbala y la bicicleta no avanza.', 'Una rueda que no resbala avanza su borde en cada vuelta.', 'En una pista mojada, los neumáticos pueden resbalar al frenar.'] },
      // Idea 2.
      { termino: 'círculo', formas: ['círculo', 'círculos'], def: 'Región del plano encerrada por una circunferencia: la circunferencia y todo lo que queda dentro.',
        simple: 'Lo de adentro de una circunferencia: la tapa entera, no solo su borde.',
        ejemplos: ['La circunferencia es el borde; el círculo, la tapa entera.', 'Un círculo de 3 cm de radio cubre 9π cm².', 'El área se mide en el círculo; la longitud, en la circunferencia.'], ver: ['circunferencia'] },
      { termino: 'tajada', formas: ['tajada', 'tajadas'], def: 'Pedazo que se corta de un alimento; en una torta redonda, el que va del centro al borde.',
        simple: 'Un pedazo cortado, como el de una torta.',
        ejemplos: ['Una torta en 8 tajadas iguales.', 'Cada tajada tiene una punta en el centro.', 'Puestas en fila, las tajadas se parecen a un rectángulo.'] },
      { termino: 'pupila', formas: ['pupila', 'pupilas'], def: 'Abertura redonda y negra en el centro del ojo, por donde entra la luz.',
        simple: 'El círculo negro en el centro del ojo.',
        ejemplos: ['Con poca luz, la pupila se agranda.', 'Al salir al sol, la pupila se achica.', 'El oculista mira la pupila con una linterna.'] },
      // La mesa 3D del laboratorio.
      { termino: 'canto', formas: ['canto'], def: 'Lado delgado de una hoja, una tabla o una moneda, donde se ve su grueso.',
        simple: 'El borde angosto de algo plano.',
        ejemplos: ['La moneda rueda sobre su canto.', 'En el canto del libro se ven todas sus hojas.', 'El canto de la mesa tiene una cinta de madera.'] },
      // Idea 3.
      { termino: 'sector circular', formas: ['sector circular', 'sectores circulares', 'sector', 'sectores'], def: 'Parte del círculo entre dos radios y el arco que los une.',
        simple: 'Un pedazo de círculo con punta en el centro, como una tajada.',
        ejemplos: ['Un cuarto de círculo es un sector de 90°.', 'El abanico abierto tiene forma de sector circular.', 'Un sector de 60° es la sexta parte del círculo.'], ver: ['ángulo central', 'arco'] },
      { termino: 'aspersor', formas: ['aspersor', 'aspersores'], def: 'Aparato de riego que gira y echa agua en gotas sobre un área.',
        simple: 'Un regador que gira y moja el pasto alrededor.',
        ejemplos: ['El aspersor del parque riega de noche.', 'Un aspersor con topes moja solo una parte del círculo.', 'El alcance del aspersor es el radio de lo que moja.'] },
      { termino: 'tope', formas: ['tope', 'topes'], def: 'Pieza que detiene el movimiento de otra en un punto.',
        simple: 'Un freno que no deja pasar de cierto punto.',
        ejemplos: ['La puerta choca con el tope y no golpea la pared.', 'Los topes del aspersor marcan dónde da la vuelta.', 'El cajón tiene un tope para no salirse.'] },
      // Idea 4.
      { termino: 'corona circular', formas: ['corona circular', 'coronas circulares', 'corona', 'coronas'], def: 'Región entre dos circunferencias con el mismo centro: el círculo grande menos el chico.',
        simple: 'Un anillo: lo que queda entre dos círculos con el mismo centro.',
        ejemplos: ['Una arandela tiene forma de corona circular.', 'Con radios 5 y 3, la corona mide 25π − 9π = 16π.', 'El ancho de una corona es la diferencia de sus radios.'], ver: ['concéntricas'] },
      { termino: 'segmento circular', formas: ['segmento circular', 'segmentos circulares'], def: 'Parte del círculo entre una cuerda y su arco: el sector menos el triángulo de los dos radios.',
        simple: 'El pedazo que corta una recta en el borde de un círculo.',
        ejemplos: ['Un travesaño corta un segmento circular en la ventana.', 'Con radio 2 y 90°, el segmento mide π − 2.', 'Cada cuerda corta dos segmentos: uno chico y uno grande.'], ver: ['cuerda', 'sector circular'] },
      { termino: 'vereda', formas: ['vereda', 'veredas'], def: 'Camino pavimentado para peatones, al borde de una calle o alrededor de algo.',
        simple: 'El camino para caminar junto a la pista o alrededor de algo.',
        ejemplos: ['La vereda de la plaza es de losetas.', 'Una vereda rodea la pileta del parque.', 'Los niños juegan en la vereda.'] },
      { termino: 'travesaño', formas: ['travesaño', 'travesaños'], def: 'Pieza recta que cruza de un lado a otro un marco o una estructura.',
        simple: 'Un palo o barra que cruza de lado a lado.',
        ejemplos: ['La ventana redonda tiene un travesaño de madera.', 'El arco de fútbol tiene un travesaño arriba.', 'La escalera tiene travesaños para pisar.'] },
      // Idea 5.
      { termino: 'trapecio circular', formas: ['trapecio circular', 'trapecios circulares'], def: 'Parte de una corona entre dos radios: el sector grande menos el sector chico del mismo ángulo.',
        simple: 'Un pedazo de anillo, cortado por dos radios.',
        ejemplos: ['Lo que limpia un limpiaparabrisas es un trapecio circular.', 'Un abanico de papel con varillas es un trapecio circular.', 'Con 360°, el trapecio circular es la corona entera.'], ver: ['corona circular', 'sector circular'] },
      { termino: 'lúnula', formas: ['lúnula', 'lúnulas'], def: 'Región con forma de luna creciente, limitada por dos arcos de circunferencia que se cruzan.',
        simple: 'Una región con forma de luna en cuarto creciente.',
        ejemplos: ['La lúnula de una uña es la parte blanca junto a la piel.', 'Hipócrates de Quíos midió lúnulas hace unos 2 400 años.', 'Una lúnula se mide restando una pieza curva de otra.'] },
      { termino: 'plumilla', formas: ['plumilla', 'plumillas'], def: 'Brazo del limpiaparabrisas con la goma que barre el vidrio.',
        simple: 'El brazo con goma que limpia el vidrio del auto.',
        ejemplos: ['Con la lluvia, las plumillas van y vienen.', 'La goma de la plumilla se cambia cada año.', 'Una plumilla gastada deja rayas de agua.'] },
    ],
    laboratorio: [mesaRedondos, mesaSector, mesaCorona, mesaLunulas],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'redondos-3d': ['pi', 'area-del-circulo', 'arco-y-sector', 'segmento-y-corona', 'trapecio-circular-y-lunulas'],
      'sector-libre': ['arco-y-sector'],
      'corona-y-trapecio': ['segmento-y-corona', 'trapecio-circular-y-lunulas'],
      'lunulas-libres': ['trapecio-circular-y-lunulas'],
    },
    ideas: [ideaPi, ideaArea, ideaArco, ideaCorona, ideaRegiones],
  };
});
