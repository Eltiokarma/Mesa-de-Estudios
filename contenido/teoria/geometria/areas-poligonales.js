/*
 * Teoría de «Áreas de regiones triangulares y cuadrangulares» (geometria.areas-poligonales). Molde: docs/teoria.md.
 * Propuesta: docs/etapa12/propuesta-geometria.md (etapa 12, 3 dic 2026; criterio delegado). Fuentes: Euclides,
 * Elementos I.35–41 (paralelogramos y triángulos entre las mismas paralelas); papiro Rhind, problema 51.
 * Compañera: Neri (nutria). Piezas: geo-figura y geo-objeto (escena «area», bloque propio).
 *
 * Ficha de tarea
 *   Promesa: medir el área de triángulos y cuadriláteros con base y altura a escuadra (también fuera), comparar áreas
 *     que comparten altura, y partir paralelogramos, rombos, trapecios y cuadriláteros cualquiera en triángulos, sin
 *     senos: con la altura, Pitágoras y las diagonales.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: calcula el área de un triángulo con la altura dentro o fuera y la altura sobre otro lado;
 *     reparte áreas por la razón de las bases; mide paralelogramos, rombos, trapecios y cuadriláteros de diagonales
 *     perpendiculares; usa las mitades del punto interior, de los puntos medios y del trapecio.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿qué es la altura?»: la distancia a escuadra a la recta de la base, no un lado inclinado.
 *
 * Notación (propuesta §5): S el área (S₁, S₂ de dos partes); b la base (en el trapecio, la base menor); B la base mayor
 * del trapecio; h la altura; m y n los tramos de una base partida; d₁ y d₂ las diagonales.
 * Colores (un color por magnitud en toda la unidad; propuesta §6): naranja (c-o) la base b y el tramo m; turquesa (c-i)
 * la base mayor B y el tramo n; carmín (c-h) la altura h (ningún ángulo con color en la misma figura); violeta (c-f)
 * solo el área pedida, en el texto del resuelto y en la respuesta; en las figuras lo pedido va con «?» en tinta. Las
 * diagonales d₁ naranja y d₂ turquesa, nunca junto a una base con color. Lados inclinados en tinta. Sin verde. La prueba
 * de la unidad lo comprueba.
 * Códigos: GE7 y GE4 documentados; GE5 y GE6 parciales; GE-AR1 a GE-AR12, hipótesis
 * (docs/investigacion/geometria-ideas-erroneas.md; la razón de áreas y los cuadriláteros no tienen estudios).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'), require('../../../nucleo/kit/piezas/geo-objeto.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura'], root.Kit.piezas['geo-objeto']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G, PO) {
  'use strict';
  const f = (x, d = 2) => Kit.formatear(x, d);
  const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  // «=» si el número sale exacto con dos decimales; si no, «≈» (lección 1 de la etapa 5).
  const exacto = x => casi(Math.round(x * 100) / 100, x, 1e-9);
  const ig = x => (exacto(x) ? ' = ' : ' ≈ ');
  const r2 = x => Math.round(x * 100) / 100;
  const m_ = x => `${f(x)} m`, cm = x => `${f(x)} cm`, dm = x => `${f(x)} dm`, m2 = x => `${f(x)} m²`, cm2 = x => `${f(x)} cm²`, dm2 = x => `${f(x)} dm²`;
  const ap = (x, u) => `${exacto(x) ? '' : '≈ '}${f(r2(x))}${u ? ` ${u}` : ''}`;
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t }), dF = t => ({ v: 'c-f', t });
  const sup2 = x => ({ sup: [x, '2'] });
  const frac = (a, b) => ({ frac: [a, b] });
  const sub = (x, k) => ({ sub: [x, k] });
  const S1 = sub('S', '1'), S2 = sub('S', '2');
  // Las diagonales van en tinta: en naranja y turquesa se confundían con las bases b y B (lector del cierre, 3 dic).
  const d1 = { sub: ['d', '1'] }, d2 = { sub: ['d', '2'] };
  // Entre dos igualdades, «y» o una flecha (un «·» se leía como un producto; auditoría de Circunferencia, M3).
  const Y = '   y   ', FL = '   →   ';
  // En «La regla», cada igualdad en su propio renglón (Gerson): la app parte la regla grande en este separador.
  const RL = '   ·   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros (U+00A0). Los separadores (Y, FL,
  // RL) y todo tramo de varios espacios quedan con espacios normales: por ahí sí se parte la línea. Versión corregida del
  // 1 dic (relaciones-metricas.js); lo prueba contenido/teoria/geometria/junto.test.js.
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === RL ? x : x.replace(/(?<! ) (?! )/g, '\u00a0')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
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
  // menos del 2 % de la correcta no mide un error, confunde (auditoría de Relaciones métricas, 1 dic).
  function ops(correcta, distractores, fmt, n = 4) {
    const vistos = new Set([fmt(correcta)]);
    const out = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!d.texto && (!Number.isFinite(d.valor) || d.valor <= 0)) continue;
      if (!d.texto && Math.abs(d.valor - correcta) < 0.02 * Math.abs(correcta)) continue;
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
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
  // Área de un polígono por sus coordenadas (la usa el código para dibujar y comprobar; el alumno no la ve).
  const areaDe = V => Math.abs(V.reduce((s, p, k) => { const q = V[(k + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

  // ---------- Figuras: geo-figura dentro de la escena «area» de geo-objeto (como fg() de Polígonos regulares) ----------
  //   pts: { id: [x, y] }; letra: { id: texto | null } (sin entrada, la letra es el id; un id que empieza por «~» es de
  //   ayuda: sin punto ni letra); ver: { id: { …props } }; segs: [[de, a, { … }]]; angs; regiones; lados (rótulos de un
  //   lado entero); obj: { tipo, … }; vista, alto, alt, fijas: ids cuya letra no se acomoda.
  // Lo que queda fuera de la vista no se dibuja (el lienzo no recorta; lector en frío de Polígonos regulares, 2 dic).
  function recortaVista(o) {
    const v = o.vista, x0 = v.x[0], x1 = v.x[1], y0 = v.y[0], y1 = v.y[1], e = 1e-9;
    const dentro = p => p[0] >= x0 - e && p[0] <= x1 + e && p[1] >= y0 - e && p[1] <= y1 + e;
    const P = Object.assign({}, o.pts), fuera = Object.keys(P).filter(id => !dentro(P[id]));
    if (!fuera.length) return o;
    let k = 0;
    const nuevo = p => { const id = `~v${k++}`; P[id] = p; return id; };
    const corta = (a, b) => {
      let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
      for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
        if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
        const r = q / p;
        if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
      }
      return t1 - t0 > 1e-6 ? [t0, t1] : null;
    };
    const en = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    const segs = [];
    for (const s of o.segs || []) {
      const a = P[s[0]], b = P[s[1]];
      if (!a || !b || (dentro(a) && dentro(b))) { segs.push(s); continue; }
      const t = corta(a, b); if (!t) continue;
      segs.push([t[0] > 0 ? nuevo(en(a, b, t[0])) : s[0], t[1] < 1 ? nuevo(en(a, b, t[1])) : s[1], s[2]]);
    }
    const semi = (ps, fn) => { const out = []; for (let i = 0; i < ps.length; i++) { const p = ps[i], q = ps[(i + 1) % ps.length], fp = fn(p), fq = fn(q);
      if (fp >= 0) out.push(p); if ((fp >= 0) !== (fq >= 0)) out.push(en(p, q, fp / (fp - fq))); } return out; };
    const regiones = (o.regiones || []).map(r => {
      if (r.puntos.every(id => P[id] && dentro(P[id]))) return r;
      let ps = r.puntos.map(id => P[id]);
      for (const fn of [p => p[0] - x0, p => x1 - p[0], p => p[1] - y0, p => y1 - p[1]]) ps = semi(ps, fn);
      return ps.length >= 3 ? Object.assign({}, r, { puntos: ps.map(nuevo) }) : null;
    }).filter(Boolean);
    const letra = Object.assign({}, o.letra || {});
    for (const id of fuera) letra[id] = null;
    const obj = o.obj ? Object.assign({}, o.obj) : undefined;
    if (obj) for (const k2 of ['caminos']) if (obj[k2]) obj[k2] = obj[k2].map(([a, b]) => { const A = P[a], B = P[b]; if (!A || !B || (dentro(A) && dentro(B))) return [a, b]; const t = corta(A, B); return t ? [t[0] > 0 ? nuevo(en(A, B, t[0])) : a, t[1] < 1 ? nuevo(en(A, B, t[1])) : b] : null; }).filter(Boolean);
    return Object.assign({}, o, { pts: P, segs, letra, regiones: o.regiones ? regiones : undefined, obj });
  }
  function fg(o) {
    if (o.vista) o = recortaVista(o);
    const puntos = [];
    for (const [id, p] of Object.entries(o.pts)) {
      const q = { id, x: p[0], y: p[1] }, ayuda = id[0] === '~';
      const letra = o.letra && Object.prototype.hasOwnProperty.call(o.letra, id) ? o.letra[id] : id;
      if (ayuda) q.sinPunto = true; else if (letra) Object.assign(q, { rotulo: letra, lado: 90 }); else q.sinPunto = true;
      Object.assign(q, (o.ver || {})[id] || {});
      puntos.push(q);
    }
    const segmentos = (o.segs || []).map(([de, a, x]) => Object.assign({ de, a }, x || {}));
    const angulos = (o.angs || []).map(a => Object.assign({ radio: 9, holgura: 6 }, a));
    const fig = { alt: o.alt, alto: o.alto || 230, puntos, segmentos, angulos };
    if (o.regiones) fig.regiones = o.regiones;
    if (o.rotulos) fig.rotulos = o.rotulos;
    const xs = puntos.filter(q => q.id[0] !== '~').map(q => q.x), ys = puntos.filter(q => q.id[0] !== '~').map(q => q.y);
    fig.vista = o.vista || { x: [Math.min(...xs) - 1.2, Math.max(...xs) + 1.2], y: [Math.min(...ys) - 1.2, Math.max(...ys) + 1.2] };
    PO.acomodarLetras(fig, puntos.filter(q => q.rotulo && !(o.fijas || []).includes(q.id)).map(q => q.id), o.evita || {});
    // Un lado con otro punto encima (la base BC con el pie H adentro) lleva su medida en una cota que abarca el lado
    // entero: escrita bajo HC se leía como la medida de HC (lector en frío del cierre, 3 dic).
    const P0 = Object.fromEntries(puntos.map(q => [q.id, [q.x, q.y]]));
    const encima = l => { const p = P0[l.de], q = P0[l.a]; if (!p || !q) return false; const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return puntos.some(x => x.id !== l.de && x.id !== l.a && !x.sinPunto && (() => { const t = ((x.x - p[0]) * (q[0] - p[0]) + (x.y - p[1]) * (q[1] - p[1])) / (L * L);
        return t > 0.02 && t < 0.98 && Math.abs((q[0] - p[0]) * (x.y - p[1]) - (q[1] - p[1]) * (x.x - p[0])) / L < 1e-6 * Math.max(1, L); })()); };
    const lados = (o.lados || []).filter(l => !encima(l)), cotas = (o.cotas || []).concat((o.lados || []).filter(encima).map(l => ({ de: l.de, a: l.a, texto: l.texto, color: l.color, ref: l.ref, dist: 26, desde: l.desde, hasta: l.hasta })));
    const F = Object.assign({ objeto: 'area', tipo: 'examen' }, o.obj || {}, { figura: fig },
      lados.length ? { ladosRot: lados } : {}, cotas.length ? { cotas } : {}, o.manija ? { manija: o.manija } : {});
    acomodarRotulos(F);
    // La cota va debajo de las letras: si no entra, la vista crece hacia abajo (y el lienzo con ella).
    for (let k = 0; k < 4 && cotas.length && !PO.escenaCabe(F, Infinity); k++) {
      const v = fig.vista, dy = (v.y[1] - v.y[0]) * 0.14;
      fig.vista = { x: v.x, y: [v.y[0] - dy, v.y[1]] }; fig.alto = Math.round(fig.alto * 1.12);
      acomodarRotulos(F);
    }
    return F;
  }
  // Si un rótulo de lado pisa algo, se prueban otros lugares (el otro costado, más cerca de una punta, más o menos aire),
  // hasta que todos caben (como en Relaciones métricas).
  function acomodarRotulos(F) {
    const rs = F.ladosRot || [];
    if (!rs.length) return F;
    // Con los primeros n rótulos puestos: ¿cabe la escena? Así la búsqueda poda en cuanto un rótulo choca (cierre, 3 dic:
    // la versión que probaba todo junto se rendía en las cometas, los trapecios y la Mira del marco).
    const ok = n => { F.ladosRot = rs.slice(0, n); const r = PO.escenaCabe(F, Infinity); F.ladosRot = rs; return r; };
    if (ok(rs.length)) return F;
    const P = Object.fromEntries(F.figura.puntos.map(q => [q.id, [q.x, q.y]]));
    const opciones = rs.map(r => {
      const p = P[r.de], q = P[r.a]; if (!p || !q) return [{}];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], nn = [-(q[1] - p[1]), q[0] - p[0]], out = [];
      const ens = [r.en === undefined ? 0.5 : r.en, 0.5, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85, 0.08, 0.92], dists = [r.dist === undefined ? 5 : r.dist, 3, 8, 12, 16, 22].filter(x => !(F.manija && (r.de === F.manija || r.a === F.manija) && x < 16));   // la manija mide 13 de radio
      for (const dist of dists) for (const ref of [r.ref, [m[0] + nn[0], m[1] + nn[1]], [m[0] - nn[0], m[1] - nn[1]]]) for (const en of ens)
        if (ref !== undefined) out.push({ ref, en, dist });
      // Último recurso: el rótulo en la prolongación del trazo, pasada una de sus puntas (las diagonales de un rombo flaco
      // no tienen aire adentro).
      const pp = PO.aPantalla(F, p), qq = PO.aPantalla(F, q), Lpx = Math.hypot(qq.x - pp.x, qq.y - pp.y) || 1, w = 8 * String(r.texto).length + 6;
      for (const e of [8, 14]) for (const en of [1 + (w / 2 + e) / Lpx, -(w / 2 + e) / Lpx]) for (const ref of [r.ref, [m[0] + nn[0], m[1] + nn[1]], [m[0] - nn[0], m[1] - nn[1]]])
        if (ref !== undefined) out.push({ ref, en, dist: -6 });
      return out;
    });
    const base = rs.map(r => Object.assign({}, r));
    // Primero, los lugares donde cada rótulo cabe solo; después se combinan.
    const solo = (k, x) => { F.ladosRot = [Object.assign({}, rs[k], x)]; const r = PO.escenaCabe(F, Infinity); F.ladosRot = rs; return r; };
    opciones.forEach((os, k) => { opciones[k] = os.filter(x => solo(k, x)); });
    let pasos = 0;
    const prueba = k => { if (k === rs.length) return true; for (const x of opciones[k]) { if (++pasos > 20000) return false; Object.assign(rs[k], x); if (ok(k + 1) && prueba(k + 1)) return true; } Object.assign(rs[k], base[k]); return false; };
    if (!prueba(0)) rs.forEach((r, k) => Object.assign(r, base[k]));
    return F;
  }
  const lado = (de, a, texto, o = {}) => Object.assign({ de, a, texto, dist: 5 }, o);
  //   tri(o): una figura con puntos, contorno y alturas. o.pts; o.poli: [ids] del contorno; o.segs extra; o.lados;
  //   o.regiones; o.obj; o.vista; o.alto; o.alt.
  function tri(o) {
    const segs = [];
    const P = o.poli || [];
    P.forEach((id, k) => { if (k + 1 < P.length || P.length > 2) segs.push([id, P[(k + 1) % P.length], { grosor: 'contorno' }]); });
    for (const s of o.segs || []) segs.push(s);
    const angs = (o.angs || []).slice();
    const lados = (o.lados || []).slice();
    //   o.alturas: [{ v, pie, base, texto, ref, gris }]: la altura de v a la recta de la base (en carmín, o en tinta fina
    //   con gris), su escuadra en el pie (hacia «base») y su rótulo; o.prolongas: [[de, a]] las prolongaciones punteadas.
    for (const al of o.alturas || []) {
      segs.push([al.v, al.pie, al.gris ? { grosor: 'fino', discontinua: true } : { color: 'h', grosor: 'variable' }]);
      if (al.texto) lados.push(lado(al.v, al.pie, al.texto, { color: al.texto === '?' || al.gris ? undefined : 'h', ref: al.ref }));
      angs.push({ en: al.pie, de: al.base, a: al.v, radio: 8 });
    }
    for (const pr of o.prolongas || []) segs.push([pr[0], pr[1], { grosor: 'fino', discontinua: true }]);
    return fg(Object.assign({}, o, { segs, angs, lados }));
  }

  // ======================= Idea 1: base y altura del triángulo =======================
  // Objeto de la primera pantalla: una chacra triangular junto a un canal recto (escena «area», tipo «chacra»; dibujo de
  // prueba). El lindero BC va por el canal; la esquina A, en un camino paralelo al canal.
  // Cambia: dónde queda A en el camino. · Permanece: la base de 40 m y la distancia de 30 m del camino al canal. ·
  // Progresa: el largo del lindero AB. · Se reserva: la altura que cae fuera (la predicción y Mira). · Debe verse: el área
  // sigue en 600 m² mida lo que mida AB.
  //   chacra(o): B(0; 0) y C(c; 0) en el canal, A(ax; h) en el camino. o.c, o.h, o.ax; o.b, o.hT, o.ab, o.ac: rótulos de
  //   BC, la altura, AB y AC (sin entrada, sin rótulo); o.pie: dibuja la altura (por defecto, sí); o.reg: regiones extra.
  function chacra(o) {
    const c = o.c, h = o.h, ax = o.ax, fuera = ax < 0 || ax > c, pts = Object.assign({ A: [ax, h], B: [0, 0], C: [c, 0], H: [ax, 0] }, o.pts || {});
    const vx = o.vista ? o.vista.x : [Math.min(0, ax) - c * 0.14, Math.max(c, ax) + c * 0.14];
    pts['~c1'] = [vx[0], h]; pts['~c2'] = [vx[1], h]; pts['~k1'] = [vx[0], -h * 0.07]; pts['~k2'] = [vx[1], -h * 0.07];
    const lados = [], extra = (o.segs || []).slice();
    if (o.cotaC) { pts['~cc'] = [c, h]; extra.push(['C', '~cc', { grosor: 'fino', discontinua: true }]); lados.push(lado('C', '~cc', o.cotaC, { color: 'h', ref: [c + h, h / 2] })); }
    if (o.b) lados.push(lado('B', 'C', o.b, { color: o.b === '?' ? undefined : 'o', ref: 'A', dist: 9, en: ax > 0 && ax < c ? (ax / c > 0.5 ? ax / c / 2 : (1 + ax / c) / 2) : 0.5 }));
    if (o.ab) lados.push(lado('A', 'B', o.ab, { ref: ax < 0 ? 'H' : 'C' }));
    if (o.ac) lados.push(lado('A', 'C', o.ac, { ref: 'B' }));
    const alturas = o.pie === false ? [] : [{ v: 'A', pie: 'H', base: ax > c ? 'B' : 'C', texto: o.hT, ref: ax < 0 ? 'B' : ax > c ? 'C' : 'B' }];
    const lejos = ax === 0 || ax === c;
    return tri({ pts, letra: Object.assign({ H: o.pie === false || lejos ? null : 'H' }, o.letra || {}), poli: ['A', 'B', 'C'], segs: extra, alturas: lejos ? [] : alturas,
      angs: (lejos ? [{ en: ax === 0 ? 'B' : 'C', de: ax === 0 ? 'C' : 'B', a: 'A', radio: 8 }] : []).concat(o.angs || []),
      prolongas: fuera ? [[ax < 0 ? 'H' : 'C', ax < 0 ? 'B' : 'H']] : [], lados: lados.concat(o.lados || [], lejos && o.hT ? [lado('A', ax === 0 ? 'B' : 'C', o.hT, { color: 'h', ref: ax === 0 ? 'C' : 'B' })] : []),
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.06 }].concat(o.reg || []), manija: o.manija,
      obj: { tipo: 'chacra', lamina: ['A', 'B', 'C'], canal: ['~k1', '~k2'], caminos: [['~c1', '~c2']] },
      vista: o.vista || { x: vx, y: [-h * 0.25, h * 1.2] }, alto: o.alto || 220, alt: o.alt });
  }
  const CH = { c: 40, h: 30 };
  const chacraJuego = ax => chacra(Object.assign({ ax, b: 'b = 40 m', hT: 'h = 30 m', manija: 'A', vista: { x: [-6, 46], y: [-7, 36] }, alto: 230,
    alt: `La chacra triangular ABC: el lindero BC, de 40 m, va por el canal; la esquina A está en el camino, a 30 m del canal, sobre el punto que queda a ${f(ax)} m de B.` }, CH));
  const abDe = ax => Math.hypot(ax, 30);
  const lecturaCh = v => [junto(['S = 40 · 30 ÷ 2 = 600 m²']), `, con AB de ${ap(abDe(v.ax), 'm')}`];

  // Datos de la idea 1 (una línea cada uno; herramientas, no el paso hecho).
  const D_AREA = ['Área de un triángulo: ', junto(['S = ', frac([dO('b'), ' · ', dH('h')], '2')])];
  const D_ALT = 'Altura h: va del vértice opuesto a la recta de la base, a escuadra, aunque caiga fuera del lado.';
  const D_PIT = 'Pitágoras: en un triángulo rectángulo, la hipotenusa al cuadrado es la suma de los cuadrados de los catetos.';
  const D_30 = 'En un triángulo rectángulo con un ángulo de 30°, el cateto opuesto a 30° mide la mitad de la hipotenusa.';
  const D_DOS = ['Con dos lados como base, cada uno con su altura: ', junto(['a · ', sub(dH('h'), 'a'), ' = b · ', sub(dH('h'), 'b')])];
  const D_RECTO = 'En un triángulo rectángulo, cada cateto es la altura del otro.';
  const D_TRI1 = [D_AREA, D_ALT];

  // Los 15 ejemplos (cuentas rehechas aparte: e12/geometria/cuentas.js, idea 1): 35 cm²; 54 m²; 24 cm²; 300 m²; 14 m;
  // 72 m²; 4,8 cm; 84 cm²; 60 m²; 16√3 ≈ 27,71 cm²; 25 m² (C); 16,8 m (A); 72 m² (B); 12 m (D); 54 m² (E).
  const EJ1 = [];
  const ej1 = (o, alt) => figO(tri(Object.assign({ alt }, o)));
  EJ1.push({ nivel: 1, titulo: 'Un banderín triangular',
    figura: ej1({ pts: { A: [5, 7], B: [0, 0], C: [10, 0], H: [5, 0] }, letra: { A: null, B: null, C: null, H: null }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: '7 cm', ref: 'B' }], lados: [lado('B', 'C', '10 cm', { color: 'o', ref: 'A' , en: 0.75 })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 190 },
    'Un banderín triangular: su borde de arriba mide 10 cm y su punta está a 7 cm de ese borde, medidos a escuadra.'),
    enunciado: 'Un banderín triangular tiene un borde de 10 cm, y la punta opuesta está a 7 cm de ese borde, medidos a escuadra. ¿Cuánta tela tiene?',
    datos: D_TRI1,
    solucion: [{ texto: 'El borde de 10 cm es la base, y la distancia a escuadra de la punta, 7 cm, es la altura:', ecuacion: junto(['S = 10 · 7 ÷ 2 = ', dF('35 cm²')]) }],
    respuesta: [junto('S = '), dF('35 cm²')] });
  EJ1.push({ nivel: 1, titulo: 'La esquina recta de un huerto',
    figura: ej1({ pts: { A: [0, 9], B: [0, 0], C: [12, 0] }, letra: { A: null, B: null, C: null }, poli: ['A', 'B', 'C'], angs: [{ en: 'B', de: 'C', a: 'A', radio: 8 }],
      lados: [lado('B', 'C', '12 m', { color: 'o', ref: 'A' }), lado('A', 'B', '9 m', { color: 'h', ref: 'C' }), lado('A', 'C', '15 m', { ref: 'B' })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 190 },
    'Un huerto con forma de triángulo rectángulo: catetos de 12 m y 9 m, y el lado inclinado de 15 m.'),
    enunciado: 'Un huerto tiene forma de triángulo rectángulo: sus lados miden 9 m, 12 m y 15 m, y el ángulo recto está entre los de 9 m y 12 m. ¿Cuál es su área?',
    datos: [D_AREA, D_RECTO],
    solucion: [{ texto: 'El lado de 12 m sirve de base, y el de 9 m cae a escuadra sobre él: es la altura. El de 15 m está inclinado y no entra:', ecuacion: junto(['S = 12 · 9 ÷ 2 = ', dF('54 m²')]) }],
    respuesta: [junto('S = '), dF('54 m²')] });
  EJ1.push({ nivel: 1, titulo: 'La altura que cae fuera',
    figura: ej1({ pts: { A: [-3, 6], B: [0, 0], C: [8, 0], H: [-3, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'B', texto: '6 cm', ref: 'B' }], prolongas: [['H', 'B']], lados: [lado('B', 'C', '8 cm', { color: 'o', ref: 'A' })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 190 },
    'Un triángulo ABC con el ángulo B obtuso: BC mide 8 cm, y la altura desde A, de 6 cm, cae fuera, en H, sobre la prolongación de BC.'),
    enunciado: 'En el triángulo ABC, el ángulo B es obtuso. BC mide 8 cm, y la altura desde A cae fuera del lado, en H, y mide 6 cm. ¿Cuál es el área?',
    datos: D_TRI1,
    solucion: [{ texto: 'La altura se mide hasta la recta de BC, aunque caiga fuera. La base sigue siendo BC, de 8 cm, no BC más el tramo de fuera:', ecuacion: junto(['S = 8 · 6 ÷ 2 = ', dF('24 cm²')]) }],
    respuesta: [junto('S = '), dF('24 cm²')] });
  EJ1.push({ nivel: 1, titulo: 'Un terreno entre dos calles',
    figura: ej1({ pts: { A: [14, 20], B: [0, 0], C: [30, 0], H: [14, 0], '~c1': [-3, 20], '~c2': [33, 20], '~d1': [-3, 0], '~d2': [33, 0] }, letra: { H: null }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: '20 m', ref: 'B' }], lados: [lado('B', 'C', '30 m', { color: 'o', ref: 'A', dist: 9 })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }],
      obj: { tipo: 'lote', caminos: [['~c1', '~c2'], ['~d1', '~d2']] }, vista: { x: [-3, 33], y: [-5, 24] }, alto: 200 },
    'Un terreno triangular entre dos calles paralelas que están a 20 m: el lado BC, de 30 m, da a una calle, y la esquina A a la otra.'),
    enunciado: 'Dos calles paralelas están a 20 m una de otra. Un terreno triangular tiene su lado BC de 30 m sobre una calle y su esquina A sobre la otra. ¿Cuál es su área?',
    datos: D_TRI1,
    solucion: [{ texto: 'La altura desde A es la distancia entre las calles, 20 m, porque se mide a escuadra:', ecuacion: junto(['S = 30 · 20 ÷ 2 = ', dF('300 m²')]) }],
    respuesta: [junto('S = '), dF('300 m²')] });
  EJ1.push({ nivel: 1, titulo: 'La altura desde el área',
    enunciado: 'Un triángulo tiene 84 m² de área y una base de 12 m. ¿Cuánto mide la altura sobre esa base?',
    datos: [D_AREA],
    solucion: [{ texto: 'Base por altura entre 2 da el área. Así, base por altura es el doble del área:', ecuacion: junto(['12 · h = 2 · 84 = 168']) },
      { texto: 'La altura es lo que, por 12, da 168:', ecuacion: junto(['h = 168 ÷ 12 = ', dF('14 m')]) }],
    respuesta: [junto('h = '), dF('14 m')] });

  EJ1.push({ nivel: 2, titulo: 'Restar el triángulo de afuera',
    figura: ej1({ pts: { A: [-6, 8], B: [0, 0], C: [18, 0], H: [-6, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'], segs: [['A', 'H', { color: 'h', grosor: 'variable' }]],
      angs: [{ en: 'H', de: 'C', a: 'A', radio: 8 }], prolongas: [['H', 'B']],
      lados: [lado('B', 'C', '18 m', { color: 'o', ref: 'A' }), lado('A', 'H', '8 m', { color: 'h', ref: 'B' }), lado('H', 'B', '6 m', { ref: 'A' })],
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.1 }], alto: 190 },
    'H, B y C en una recta, con HB de 6 m y BC de 18 m; AH, de 8 m, es perpendicular a esa recta. El triángulo ABC está sombreado.'),
    enunciado: 'H, B y C están en una recta, en ese orden, con HB = 6 m y BC = 18 m. AH es perpendicular a esa recta y mide 8 m. ¿Cuál es el área del triángulo ABC?',
    datos: D_TRI1,
    solucion: [{ texto: 'El triángulo AHC tiene base HC, de 6 m más 18 m, y altura AH; contiene a ABC y a AHB:', ecuacion: junto(['24 · 8 ÷ 2 = 96']) },
      { texto: 'El triángulo AHB, que queda fuera de ABC:', ecuacion: junto(['6 · 8 ÷ 2 = 24']) },
      { texto: 'ABC es la resta. Da lo mismo que su base BC por la altura AH entre 2, porque AH también es la altura de ABC:', ecuacion: junto(['96 − 24 = ', dF('72 m²')]) }],
    respuesta: [junto('S = '), dF('72 m²')] });
  EJ1.push({ nivel: 2, titulo: 'La altura sobre la hipotenusa',
    figura: ej1({ pts: { A: [0, 6], B: [0, 0], C: [8, 0], H: [2.88, 3.84] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'B', pie: 'H', base: 'C', texto: '?', ref: 'A' }], angs: [{ en: 'B', de: 'C', a: 'A', radio: 8 }],
      lados: [lado('B', 'C', '8 cm', { color: 'o', ref: 'A' }), lado('A', 'B', '6 cm', { ref: 'C' }), lado('A', 'C', '10 cm', { ref: 'B', en: 0.75 })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 200 },
    'Un triángulo rectángulo en B, de catetos 6 cm y 8 cm e hipotenusa AC de 10 cm; la altura desde B cae sobre AC, en H, y lleva «?».'),
    enunciado: 'El triángulo ABC es rectángulo en B, con AB = 6 cm, BC = 8 cm y AC = 10 cm. ¿Cuánto mide la altura que cae desde B sobre AC?',
    datos: [D_AREA, D_RECTO, D_DOS],
    solucion: [{ texto: 'Con los catetos, uno como base y el otro como altura, sale el área:', ecuacion: junto('S = 8 · 6 ÷ 2 = 24') },
      { texto: 'La misma área con AC como base y la altura pedida:', ecuacion: junto(['10 · h ÷ 2 = 24', FL, 'h = 48 ÷ 10 = ', dF('4,8 cm')]) }],
    respuesta: [junto('BH = '), dF('4,8 cm')] });
  EJ1.push({ nivel: 2, titulo: 'Con Pitágoras, la altura',
    figura: ej1({ pts: { A: [6, 8], B: [0, 0], C: [21, 0], H: [6, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: '?', ref: 'C' }], lados: [lado('B', 'C', '21 cm', { color: 'o', ref: 'A' , en: 0.75 }), lado('A', 'B', '10 cm', { ref: 'C' }), lado('B', 'H', '6 cm', { ref: 'A', dist: 4 })],
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 180 },
    'Un triángulo ABC con BC de 21 cm y AB de 10 cm; la altura desde A cae en H, a 6 cm de B, y lleva «?».' + NO_ESC),
    enunciado: 'En el triángulo ABC, BC mide 21 cm y AB mide 10 cm. La altura desde A cae sobre BC en H, a 6 cm de B. ¿Cuál es el área del triángulo?',
    datos: [D_AREA, D_ALT, D_PIT],
    solucion: [{ texto: 'La altura AH no está; sale del triángulo rectángulo ABH, cuya hipotenusa es AB:', ecuacion: junto(['AH² = 10² − 6² = 64', FL, 'AH = 8']) },
      { texto: 'Con la base BC y esa altura:', ecuacion: junto(['S = 21 · 8 ÷ 2 = ', dF('84 cm²')]) }],
    respuesta: [junto('S = '), dF('84 cm²')] });
  EJ1.push({ nivel: 2, titulo: 'Un isósceles con su altura',
    figura: ej1({ pts: { A: [5, 12], B: [0, 0], C: [10, 0], H: [5, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: '?', ref: 'C' }], lados: [lado('B', 'C', '10 m', { color: 'o', ref: 'A', dist: 9 , en: 0.75 }), lado('A', 'B', '13 m', { ref: 'C' }), lado('A', 'C', '13 m', { ref: 'B' })],
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 220 },
    'Un triángulo isósceles con lados AB y AC de 13 m y base BC de 10 m; la altura desde A cae en el punto medio H y lleva «?».' + NO_ESC),
    enunciado: 'Un triángulo isósceles tiene sus dos lados iguales de 13 m y su base de 10 m. ¿Cuál es su área?',
    datos: [D_AREA, 'En un triángulo isósceles, la altura sobre la base cae en el punto medio de la base.', D_PIT],
    solucion: [{ texto: 'La altura parte la base en dos tramos de 5 m y forma un triángulo rectángulo con un lado de 13 m, la hipotenusa:', ecuacion: junto(['h² = 13² − 5² = 144', FL, 'h = 12']) },
      { texto: 'Con la base entera de 10 m:', ecuacion: junto(['S = 10 · 12 ÷ 2 = ', dF('60 m²')]) }],
    respuesta: [junto('S = '), dF('60 m²')] });
  EJ1.push({ nivel: 2, titulo: 'El triángulo equilátero',
    figura: ej1({ pts: { A: [4, 6.93], B: [0, 0], C: [8, 0], H: [4, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: 'h', ref: 'C', gris: true }], lados: [lado('B', 'C', '8 cm', { color: 'o', ref: 'A', dist: 9 , en: 0.75 })],
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 200 },
    'Un triángulo equilátero de lado 8 cm, con la altura h desde A que cae en el punto medio H de BC.'),
    enunciado: 'Un triángulo equilátero tiene lados de 8 cm. ¿Cuál es su área?',
    datos: [D_AREA, 'En un triángulo equilátero, la altura cae en el punto medio del lado.', D_PIT, '√3 ≈ 1,732'],
    solucion: [{ texto: 'La altura parte un lado en dos tramos de 4 cm, y con otro lado, de 8 cm, forma un triángulo rectángulo:', ecuacion: junto(['h² = 8² − 4² = 48', FL, 'h = √48 = 4√3']) },
      { texto: 'Con la base de 8 cm:', ecuacion: junto(['S = 8 · 4√3 ÷ 2 = 16√3 ≈ ', dF('27,71 cm²')]) }],
    respuesta: [junto('S = 16√3 ≈ '), dF('27,71 cm²')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: C, A, B, D, E).
  EJ1.push({ nivel: 3, titulo: 'Isósceles con 30° en la punta',
    figura: ej1({ pts: { A: [0, 0], B: [10 * Math.cos(Math.PI / 12) * 0 + 8.66, 5], C: [10, 0], H: [8.66, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'B', pie: 'H', base: 'A', texto: '?', ref: 'C' }], angs: [{ en: 'A', de: 'C', a: 'B', texto: '30°', radio: 22 }],
      lados: [lado('A', 'C', '10 m', { color: 'o', ref: 'B' }), lado('A', 'B', '10 m', { ref: 'C' })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 190 },
    'Un terreno isósceles ABC con AB = AC = 10 m y 30° en A; la altura desde B cae sobre AC, en H, y lleva «?».'),
    enunciado: 'Un terreno tiene forma de triángulo isósceles ABC, con AB = AC = 10 m y un ángulo de 30° en A. ¿Cuál es su área?',
    alternativas: ['50 m²', '43,3 m²', '25 m²', '100 m²', '12,5 m²'],
    datos: [D_AREA, D_ALT, D_30],
    solucion: [{ texto: 'Se toma AC como base. La altura desde B cae en H sobre AC, y el triángulo ABH es rectángulo con 30° en A: su cateto BH, opuesto a 30°, mide la mitad de AB:', ecuacion: junto('BH = 10 ÷ 2 = 5') },
      { texto: 'Con la base AC y esa altura:', ecuacion: junto(['S = 10 · 5 ÷ 2 = ', dF('25 m²')]) },
      { texto: '50 m² usa el lado AB como altura; 100 m² además no divide entre 2; 43,3 m² es el triángulo equilátero de lado 10 m; 12,5 m² divide entre 2 dos veces.' }],
    respuesta: [junto('S = '), dF('25 m²')], fuente: 'una pregunta parecida de San Marcos, admisión 2024-II (terreno isósceles con 30°).' });
  EJ1.push({ nivel: 3, titulo: 'La otra altura del triángulo',
    figura: ej1({ pts: { A: [9, 12], B: [0, 0], C: [21, 0], H: [9, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: '12 m', ref: 'C' }], lados: [lado('B', 'C', '21 m', { color: 'o', ref: 'A', dist: 9 , en: 0.75 }), lado('A', 'B', '15 m', { ref: 'C' })],
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 190 },
    'Un triángulo ABC con BC de 21 m, AB de 15 m y la altura desde A de 12 m.' + NO_ESC),
    enunciado: 'En el triángulo ABC, BC = 21 m, AB = 15 m y la altura desde A sobre BC mide 12 m. ¿Cuánto mide la altura que cae desde C sobre la recta AB?',
    alternativas: ['16,8 m', '12 m', '8,57 m', '6 m', '8,4 m'],
    datos: [D_AREA, D_DOS],
    solucion: [{ texto: 'El área sale de la base BC y su altura:', ecuacion: junto('S = 21 · 12 ÷ 2 = 126') },
      { texto: 'La misma área con AB como base, de 15 m, y la altura que se busca:', ecuacion: junto(['15 · h ÷ 2 = 126', FL, 'h = 252 ÷ 15 = ', dF('16,8 m')]) },
      { texto: '12 m copia la altura de A; 8,57 m reparte 15 por 12 entre 21, al revés; 6 m es la mitad de 12; 8,4 m divide el área entre 15 sin duplicarla.' }],
    respuesta: [junto('h = '), dF('16,8 m')] });
  EJ1.push({ nivel: 3, titulo: 'Un triángulo dentro de un cuadrado',
    figura: ej1({ pts: { A: [0, 0], B: [12, 0], C: [12, 12], D: [0, 12], M: [12, 6] }, letra: {}, poli: ['A', 'B', 'C', 'D'],
      segs: [['D', 'M', { grosor: 'contorno' }], ['A', 'M', { grosor: 'contorno' }]], regiones: [{ puntos: ['A', 'M', 'D'], opacidad: 0.14 }],
      lados: [lado('A', 'B', '12 m', { color: 'o', ref: 'D' })], alto: 220 },
    'Un piso cuadrado ABCD de 12 m de lado; M es el punto medio de BC, y el triángulo AMD está sombreado.'),
    enunciado: 'Un piso cuadrado ABCD tiene 12 m de lado, y M es el punto medio de BC. ¿Cuál es el área del triángulo AMD?',
    alternativas: ['36 m²', '72 m²', '144 m²', '108 m²'],
    datos: [D_AREA, D_ALT],
    solucion: [{ texto: 'Se toma AD como base, de 12 m. La altura desde M es la distancia a escuadra de M a la recta AD, que es el lado del cuadrado, 12 m, aunque M no esté frente al medio de AD:', ecuacion: junto(['S = 12 · 12 ÷ 2 = ', dF('72 m²')]) },
      { texto: '36 m² toma la altura como 6 m, la mitad del lado; 144 m² es el cuadrado entero; 108 m² le resta al cuadrado una sola de las dos esquinas, de 36 m² cada una.' }],
    respuesta: [junto('S = '), dF('72 m²')] });
  EJ1.push({ nivel: 3, titulo: 'Tres lados, dos alturas',
    figura: ej1({ pts: { A: [5, 12], B: [0, 0], C: [14, 0], H: [5, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C', texto: '?', ref: 'C' }], lados: [lado('B', 'C', '14 m', { color: 'o', ref: 'A', dist: 9 , en: 0.75 }), lado('A', 'B', '13 m', { ref: 'C' }), lado('A', 'C', '15 m', { ref: 'B' })],
      regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 210 },
    'Un triángulo con lados de 13 m, 14 m y 15 m; la altura desde A sobre el lado de 14 m lleva «?».' + NO_ESC),
    enunciado: 'Un terreno triangular tiene lados de 13 m, 14 m y 15 m. ¿Cuánto mide la altura que cae sobre el lado de 14 m?',
    alternativas: ['13 m', '6 m', '7 m', '12 m', '84 m'],
    datos: [D_AREA, ['Herón: ', junto(['S = ', { raiz: ['s(s − a)(s − b)(s − c)'] }])], 'En Herón, a, b y c son los lados, y s es el semiperímetro.'],
    solucion: [{ texto: 'Primero el semiperímetro y el área, con Herón:', ecuacion: junto(['s = (13 + 14 + 15) ÷ 2 = 21']) },
      { texto: 'Las restas son 8, 7 y 6:', ecuacion: junto(['S = √(21 · 8 · 7 · 6) = √7 056 = 84']) },
      { texto: 'Con el lado de 14 m como base:', ecuacion: junto(['14 · h ÷ 2 = 84', FL, 'h = 168 ÷ 14 = ', dF('12 m')]) },
      { texto: '13 m toma un lado como altura; 6 m divide 84 entre 14 sin el doble; 7 m es la mitad de la base; 84 m es el área, no un largo.' }],
    respuesta: [junto('h = '), dF('12 m')] });
  EJ1.push({ nivel: 3, titulo: 'Chacras con la misma base',
    figura: ej1({ pts: { A: [-5, 9], P: [9, 9], B: [0, 0], C: [12, 0], '~c1': [-7, 9], '~c2': [15, 9], '~k1': [-7, -0.6], '~k2': [15, -0.6] }, letra: {}, poli: ['A', 'B', 'C'],
      segs: [['P', 'B', { grosor: 'contorno', discontinua: true }], ['P', 'C', { grosor: 'contorno', discontinua: true }]], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }],
      lados: [lado('B', 'C', '12 m', { color: 'o', ref: 'A', dist: 9 })], obj: { tipo: 'chacra', canal: ['~k1', '~k2'], caminos: [['~c1', '~c2']] }, vista: { x: [-7, 15], y: [-2.5, 11] }, alto: 190 },
    'Dos chacras con el mismo lindero BC de 12 m sobre el canal y sus esquinas A y P en el mismo camino, paralelo al canal.'),
    enunciado: 'Dos chacras triangulares, ABC y PBC, comparten el lindero BC de 12 m sobre un canal recto, y sus esquinas A y P están en un camino paralelo al canal. ABC mide 54 m². ¿Cuánto mide PBC?',
    alternativas: ['108 m²', '27 m²', '9 m²', 'Falta saber dónde está P', '54 m²'],
    datos: [D_AREA, D_ALT],
    solucion: [{ texto: 'Las dos tienen la misma base BC. Sus alturas son la distancia del camino al canal, la misma para A y para P, porque el camino es paralelo al canal:', ecuacion: junto(['12 · h ÷ 2 = 54', FL, 'h = 9']) },
      { texto: 'Misma base y misma altura dan la misma área: las dos chacras son equivalentes, aunque tengan otra forma.', ecuacion: junto(['S = 12 · 9 ÷ 2 = ', dF('54 m²')]) },
      { texto: '108 m² no divide entre 2; 27 m² toma la mitad; 9 m² confunde la altura con el área; no falta saber dónde está P: cualquier punto del camino da la misma altura.' }],
    respuesta: [junto('S = '), dF('54 m²')] });

  // ---------- Predice de la idea 1 ----------
  const PRED1 = 'Otra chacra: el lindero BC, sobre el canal, mide 24 m, y el lindero AB mide 20 m. El camino de A va paralelo al canal, a 16 m, y A queda más allá de B. ¿Cuál es el área?';
  const chPred = (o = {}) => chacra(Object.assign({ c: 24, h: 16, ax: -12, b: '24 m', ab: '20 m', vista: { x: [-15, 27], y: [-4, 18.5] }, alto: 190 }, o));
  const MIRA1 = chPred({ hT: '16 m', lados: [lado('H', 'B', '12 m', { ref: 'A', desde: 1 })], segs: [['A', 'H', { color: 'h', grosor: 'variable' }]], reg: [{ puntos: ['A', 'H', 'C'], color: 'i', opacidad: 0.1, desde: 2 }, { puntos: ['A', 'H', 'B'], color: 'o', opacidad: 0.22, desde: 3 }],
    alt: 'La chacra ABC con la altura desde A, de 16 m, que cae fuera en H, sobre la prolongación del lindero BC; el triángulo AHC la contiene, y AHB queda fuera.' });

  // Ternas pitagóricas (tramo del pie al vértice de la base, altura, lado inclinado): para que todo largo sea entero.
  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20], [7, 24, 25], [20, 15, 25], [15, 20, 25], [10, 24, 26]];
  // «Así se resuelve» (tres tipos; otro contexto y otras ternas que «Ahora tú»): la altura fuera, la otra altura y el
  // isósceles con 30° en la punta.
  const TER_RES = TERNAS.filter((t, k) => k % 2 === 0), TER_AHORA = TERNAS.filter((t, k) => k % 2 === 1).concat(TERNAS.filter((t, k) => k % 2 === 0));
  function resuelveTri(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [p, h, L] = r.de(TER_RES), b = 2 * r.ent(4, 12), S = b * h / 2;
      return {
        enunciado: `Una chacra triangular ABC tiene su lindero BC de ${m_(b)} junto a un canal recto. La esquina A está a ${m_(h)} del canal, más allá de B, y AB mide ${m_(L)}. ¿Cuál es su área?`,
        datos: D_TRI1,
        dibujo: figO(chacra({ c: b, h, ax: -p, b: m_(b), ab: m_(L), hT: m_(h), alt: `La chacra ABC: BC de ${m_(b)} sobre el canal y AB de ${m_(L)}; la altura desde A, de ${m_(h)}, cae fuera, más allá de B.` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área S de la chacra.' },
          { tipo: 'datos', texto: `La base es el lindero BC, de ${m_(b)}. La esquina A está a ${m_(h)} del canal, medidos a escuadra; AB, de ${m_(L)}, va inclinado.` },
          { tipo: 'regla', texto: 'El área es base por altura entre 2. La altura cae a escuadra sobre la recta del canal, aunque caiga fuera de la chacra.', ecuacion: junto(['S = ', frac([dO('b'), ' · ', dH('h')], '2')]) },
          { tipo: 'cuentas', texto: `La altura es la distancia de A al canal, ${m_(h)}:`, ecuacion: junto([`S = ${b} · ${h} ÷ 2 = `, dF(m2(S))]) },
          { tipo: 'sentido', texto: `Con AB como altura saldría ${m2(b * L / 2)}, de más: un lado inclinado es más largo que la altura.` },
        ],
        respuesta: [junto('S = '), dF(m2(S))],
      };
    }
    if (t === 1) {
      const [p, h, L] = r.de(TER_RES), b = p + r.ent(3, 12), S = b * h / 2, hc = 2 * S / L;
      return {
        enunciado: `En el triángulo ABC, BC mide ${cm(b)}, AB mide ${cm(L)} y la altura desde A sobre BC mide ${cm(h)}. ¿Cuánto mide la altura desde C sobre la recta AB?`,
        datos: [D_AREA, D_DOS],
        dibujo: figO(tri({ pts: { A: [p, h], B: [0, 0], C: [b, 0], H: [p, 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'], alturas: [{ v: 'A', pie: 'H', base: 'C', texto: cm(h), ref: 'C' }],
          lados: [lado('B', 'C', cm(b), { color: 'o', ref: 'A', dist: 9 }), lado('A', 'B', cm(L), { ref: 'C' })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 200,
          alt: `El triángulo ABC con BC de ${cm(b)}, AB de ${cm(L)} y la altura desde A de ${cm(h)}.` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la altura que cae desde C sobre la recta AB.' },
          { tipo: 'datos', texto: `Con BC como base, la altura es de ${cm(h)}. Con AB como base, de ${cm(L)}, la altura es la que se busca.` },
          { tipo: 'regla', texto: 'El área es la misma con cualquier lado como base: cada lado por su altura da el doble del área.', ecuacion: junto(['a · ', sub(dH('h'), 'a'), ' = b · ', sub(dH('h'), 'b')]) },
          { tipo: 'cuentas', texto: 'Se igualan los dos productos:', ecuacion: junto([`${L} · h = ${b} · ${h} = ${b * h}`, FL, `h = ${b * h} ÷ ${L}`, ig(hc), dF(ap(hc, 'cm').replace(/^≈ /, ''))]) },
          { tipo: 'sentido', texto: `Se comprueba: ${f(L)} por ${f(r2(hc))} da unos ${f(b * h)}, lo mismo que ${f(b)} por ${f(h)}, así que las dos bases dan la misma área.` },
        ],
        respuesta: [junto(`h${ig(hc)}`), dF(cm(r2(hc)))],
      };
    }
    const L = 2 * r.ent(3, 15), S = L * L / 4;
    return {
      enunciado: `Un banderín tiene forma de triángulo isósceles, con sus dos lados iguales de ${cm(L)} y un ángulo de 30° entre ellos. ¿Cuánta tela tiene?`,
      datos: [D_AREA, D_ALT, D_30],
      dibujo: figO(tri({ pts: { A: [0, 0], B: [L * Math.cos(Math.PI / 6), L / 2], C: [L, 0], H: [L * Math.cos(Math.PI / 6), 0] }, letra: { H: 'H' }, poli: ['A', 'B', 'C'],
        alturas: [{ v: 'B', pie: 'H', base: 'A', texto: '?', ref: 'C' }], angs: [{ en: 'A', de: 'C', a: 'B', texto: '30°', radio: 22 }],
        lados: [lado('A', 'C', cm(L), { color: 'o', ref: 'B' }), lado('A', 'B', cm(L), { ref: 'C' })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.08 }], alto: 180,
        alt: `Un banderín isósceles ABC con AB = AC = ${cm(L)} y 30° en A; la altura desde B cae sobre AC y lleva «?».` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área S del banderín.' },
        { tipo: 'datos', texto: `Dos lados de ${cm(L)} con 30° entre ellos. No hay ninguna altura escrita.` },
        { tipo: 'regla', texto: 'Se toma un lado igual como base. La altura desde el otro extremo forma un triángulo rectángulo con 30°, y es el cateto opuesto a 30°: la mitad de la hipotenusa.', ecuacion: junto(['S = ', frac([dO('b'), ' · ', dH('h')], '2')]) },
        { tipo: 'cuentas', texto: 'La altura es la mitad del otro lado, y con ella el área:', ecuacion: junto([`h = ${L} ÷ 2 = ${L / 2}`, FL, `S = ${L} · ${L / 2} ÷ 2 = `, dF(cm2(S))]) },
        { tipo: 'sentido', texto: `Con el lado como altura saldría ${cm2(L * L / 2)}, el doble: el lado está inclinado a 30° y no cae a escuadra.` },
      ],
      respuesta: [junto('S = '), dF(cm2(S))],
    };
  }
  // «Ahora tú» de la idea 1. Tipos: la altura dentro (con el lado inclinado a la vista), la altura fuera, la otra
  // altura, el triángulo rectángulo y el isósceles con 30° (examen).
  const fm2 = x => ap(x, 'm²');
  function casoDentro(r) {
    const [p, h, L] = r.de(TER_AHORA), b = p + r.ent(2, 14), S = b * h / 2;
    return { pregunta: `En el triángulo ABC, BC mide ${m_(b)} y AB mide ${m_(L)}. La altura desde A cae dentro de BC y mide ${m_(h)}. ¿Cuál es el área?`,
      datos: D_TRI1,
      opciones: ops(S, [
        { id: 'lado', valor: b * L / 2, error: 'GE7', siFuera: `Usar base por altura entre 2 está bien, pero AB, de ${m_(L)}, está inclinado: la altura es la que cae a escuadra, ${m_(h)}.` },
        { id: 'sin2', valor: b * h, error: 'GE-AR4', siFuera: `${b} · ${h} está bien elegido, pero eso es el rectángulo de base y altura: el triángulo es la mitad.` },
        { id: 'otra', valor: L * h / 2, error: 'GE-AR10', siFuera: `La altura de ${m_(h)} está bien, pero es la de la base BC, no la de AB: con ella va BC, de ${m_(b)}.` },
      ], fm2),
      solucion: { texto: 'La base es BC y la altura es la que cae a escuadra sobre ella.', ecuacion: junto([`S = ${b} · ${h} ÷ 2 = `, dF(m2(S))]) } };
  }
  function casoFuera(r) {
    const [p, h, L] = r.de(TER_AHORA), b = 2 * r.ent(3, 14), S = b * h / 2;
    return { pregunta: `En el triángulo ABC, el ángulo B es obtuso. BC mide ${m_(b)} y AB mide ${m_(L)}; la altura desde A cae fuera de BC, a ${m_(p)} de B, y mide ${m_(h)}. ¿Cuál es el área?`,
      datos: D_TRI1,
      opciones: ops(S, [
        { id: 'lado', valor: b * L / 2, error: 'GE7', siFuera: `Base por altura entre 2 está bien, pero AB está inclinado: no es la altura. La altura cae a escuadra y mide ${m_(h)}.` },
        { id: 'resta', valor: b > p ? (b - p) * h / 2 : NaN, error: 'GE-AR1', siFuera: `La altura de ${m_(h)} está bien, pero el tramo de ${m_(p)} que queda fuera no se le resta a la base: la base es BC entera.` },
        { id: 'prolonga', valor: (b + p) * h / 2, error: 'GE-AR1', siFuera: `La altura de ${m_(h)} está bien, pero la base es BC, de ${m_(b)}: el tramo de ${m_(p)} que queda fuera no es de la base.` },
        { id: 'cuarto', valor: b * h / 4, error: 'GE-AR4', siFuera: 'La base y la altura están bien elegidas, pero base por altura se divide entre 2 una sola vez.' },
        { id: 'sin2', valor: b * h, error: 'GE-AR4', siFuera: 'La base y la altura están bien elegidas, pero falta dividir entre 2: base por altura es el rectángulo.' },
      ], fm2),
      solucion: { texto: 'La altura cae fuera, pero la base sigue siendo BC.', ecuacion: junto([`S = ${b} · ${h} ÷ 2 = `, dF(m2(S))]) } };
  }
  function casoOtra(r) {
    const [p, h, L] = r.de(TER_AHORA), b = p + r.ent(2, 15), hc = b * h / L;
    return { pregunta: `En el triángulo ABC, BC mide ${m_(b)}, AB mide ${m_(L)} y la altura desde A sobre BC mide ${m_(h)}. ¿Cuánto mide la altura desde C sobre la recta AB?`,
      datos: [D_AREA, D_DOS],
      opciones: ops(hc, [
        { id: 'igual', valor: h, error: 'GE-AR8', siFuera: `${m_(h)} es la altura sobre BC. Cada lado tiene su propia altura; la de AB sale de que las dos dan la misma área.` },
        { id: 'mitad', valor: b * h / (2 * L), error: 'GE-AR9', siFuera: `Dividir entre AB está bien, pero lo que se divide es el doble del área, ${b * h}: el área sola da la mitad de la altura.` },
        { id: 'reves', valor: L * h / b, error: 'GE-AR9', siFuera: 'Usar los dos lados y la altura está bien, pero al revés: el lado más largo tiene la altura más corta, porque los dos productos son iguales.' },
      ], x => ap(x, 'm')),
      solucion: { texto: 'Cada lado por su altura da el mismo número, el doble del área.', ecuacion: junto([`${L} · h = ${b} · ${h}`, FL, 'h', ig(hc), dF(m_(r2(hc)))]) } };
  }
  function casoRecto(r) {
    const [a, c, k] = r.de(TER_AHORA), u = r.de([1, 2, 3]), A = a * u, C = c * u, K = k * u, S = A * C / 2;
    return { pregunta: `Un triángulo rectángulo tiene catetos de ${m_(A)} y ${m_(C)}, y su hipotenusa mide ${m_(K)}. ¿Cuál es su área?`,
      datos: [D_AREA, D_RECTO],
      opciones: ops(S, [
        { id: 'hip', valor: A * K / 2, error: 'GE7', siFuera: `Un cateto como base está bien, pero su altura es el otro cateto, que cae a escuadra; la hipotenusa, de ${m_(K)}, está inclinada.` },
        { id: 'sin2', valor: A * C, error: 'GE-AR4', siFuera: 'Los dos catetos están bien elegidos, pero su producto es el rectángulo: el triángulo es la mitad.' },
        { id: 'per', valor: A + C + K, error: 'GE4', siFuera: `${f(A + C + K)} es lo que mide el borde, el perímetro: un largo. El área es lo que cubre por dentro.` },
      ], fm2),
      solucion: { texto: 'En el triángulo rectángulo, un cateto es la altura del otro.', ecuacion: junto([`S = ${A} · ${C} ÷ 2 = `, dF(m2(S))]) } };
  }
  function casoTreinta(r) {
    const L = 2 * r.ent(4, 20), S = L * L / 4;
    return { pregunta: `Un terreno tiene forma de triángulo isósceles, con dos lados iguales de ${m_(L)} y un ángulo de 30° entre ellos. ¿Cuál es su área?`,
      datos: [D_AREA, D_ALT, D_30],
      opciones: ops(S, [
        { id: 'lado', valor: L * L / 2, error: 'GE7', siFuera: 'Tomar un lado igual como base está bien, pero el otro está inclinado a 30°: la altura es el cateto opuesto a 30°, la mitad de ese lado.' },
        { id: 'equi', valor: L * L * Math.sqrt(3) / 4, error: 'GE-AR11', siFuera: 'Eso sería un triángulo equilátero, con 60° en cada esquina. Aquí la punta mide 30°, y la altura es la mitad del lado.' },
        { id: 'doble', valor: L * L / 8, error: 'GE-AR4', siFuera: `La altura de ${m_(L / 2)} está bien, pero el área se divide entre 2 una sola vez.` },
      ], fm2),
      solucion: { texto: 'La altura desde un extremo es la mitad del otro lado, por el ángulo de 30°.', ecuacion: junto([`h = ${L / 2}`, FL, `S = ${L} · ${L / 2} ÷ 2 = `, dF(m2(S))]) } };
  }

  // ======================= En el mundo: el campo triangular del papiro Rhind (idea 1) =======================
  // MacTutor, «An overview of Egyptian mathematics»; R. Gardner (ETSU), notas de geometría, figura 1.12: el problema 51
  // da un triángulo de base 4 y altura 10, con área 20. Una parte de los historiadores discute si el 10 era la altura o
  // un lado (estudio de Oxford sobre el problema 51): se dice con cautela. Números propios (4 y 10), no los de Predice.
  const MUNDO_TRI = {
    hecho: 'Un escriba egipcio midió un campo triangular',
    parrafos: [
      'El papiro Rhind es un rollo egipcio de hace más de 3 500 años, lleno de problemas resueltos. En su problema 51, un escriba calcula cuánta tierra tiene un campo triangular con dos medidas: una base de 4 y otra medida de 10, en las unidades de su época.',
      ['El escriba toma la mitad de la base y la multiplica por el 10:',
        { linea: junto('4 ÷ 2 · 10 = 20') },
        'Si ese 10 es la altura, la cuenta es justo la de la regla. La palabra egipcia del 10 se traduce unas veces como «lado» y otras como «altura», y los historiadores todavía discuten cuál era.'],
    ],
    // La altura de 10 va en su propia cota, a la derecha y a escuadra: escrita junto a un trazo del campo se leía como el
    // lado inclinado, que es justo lo que se discute (lector en frío del cierre).
    figura: figO(tri({ pts: { A: [2, 10], B: [0, 0], C: [4, 0], H: [2, 0], '~a': [5.6, 10], '~b': [5.6, 0], '~a0': [2.3, 10] }, letra: { A: null, B: null, C: null, H: null }, poli: ['A', 'B', 'C'],
      alturas: [{ v: 'A', pie: 'H', base: 'C' }], segs: [['~a', '~b', { color: 'h', grosor: 'variable' }], ['~a0', '~a', { grosor: 'fino', discontinua: true }]],
      lados: [lado('B', 'C', '4', { color: 'o', ref: 'A' }), lado('~a', '~b', '10', { color: 'h', ref: 'A' })], regiones: [{ puntos: ['A', 'B', 'C'], opacidad: 0.1 }],
      vista: { x: [-2.5, 8.5], y: [-1.5, 11] }, alto: 220, alt: 'El campo triangular del problema 51: base de 4 y, a la derecha, su altura de 10, medida a escuadra desde la punta hasta la recta de la base.' })),
    pregunta: {
      texto: 'Si el 10 del escriba hubiera sido un lado inclinado del campo, y no su altura, ¿cuánto mediría el campo de verdad?',
      opciones: [
        { id: 'c', texto: 'Menos de 20: la altura sería más corta que 10', correcta: true },
        { id: 'igual', texto: 'Justo 20: la cuenta sería la misma', error: 'GE7',
          siFuera: 'La cuenta con 4 y 10 sí da 20, pero el área pide la altura: si el 10 es un lado inclinado, la altura de verdad es más corta.' },
        { id: 'mas', texto: 'Más de 20: el lado inclinado alarga el campo', error: 'GE7',
          siFuera: 'Es cierto que el lado inclinado es largo, pero el área no lo usa: usa la altura, que cae a escuadra y es más corta que el lado.' },
        { id: 'sin2', texto: '40: con un lado ya no se divide entre 2', error: 'GE-AR4',
          siFuera: 'Con la base y la altura se divide entre 2 siempre, sea cual sea el triángulo; y la altura sería menor que 10.' },
      ],
      porque: 'El área usa la altura, que cae a escuadra. Un lado inclinado de 10 es más largo que la altura, así que la altura sería menor que 10 y el área, menor que 20.',
    },
    fuente: 'Peet, The Rhind Mathematical Papyrus (1923), problema 51; Hollings, «Triangulating ancient Egyptian mathematics» (2025).',
  };

  const ideaTri = {
    id: 'area-del-triangulo',
    titulo: 'Base y altura del triángulo',
    pregunta: '¿Qué altura se usa cuando cae fuera del triángulo?',
    temas: ['Área del triángulo con distintos datos'],
    pieza: GO,
    aprendizaje: 'El área del triángulo es base por altura entre 2; la altura cae a escuadra sobre la recta de la base, aunque caiga fuera.',
    actividad: 'Correr la esquina de una chacra por un camino paralelo al canal y mirar su área.',
    // Lee: la chacra, qué es la base y qué es la altura, y que cada lado tiene su altura. No dice qué pasa cuando la
    // altura cae fuera (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Una chacra junto al canal', texto: 'Esta chacra tiene forma de triángulo. Su lindero BC va por el borde de un canal recto, y la esquina A está en un camino que corre paralelo al canal. Lo que la chacra cubre por dentro es su área, y se mide en metros cuadrados.',
          pieza: GO, dibujo: figO(chacra(Object.assign({ ax: 12, b: '40 m', pie: false, vista: { x: [-6, 46], y: [-7, 36] }, alt: 'Una chacra triangular ABC: el lindero BC va por el canal y la esquina A está en un camino paralelo al canal.' }, CH))) },
        { titulo: 'Base y altura', texto: 'Para medir el área se elige un lado como base; aquí, el lindero junto al canal. La altura es la distancia de la esquina de enfrente a la recta de esa base, medida a escuadra, como cae una plomada sobre el piso.' },
        { titulo: 'Cada lado tiene su altura', texto: 'Cualquier lado puede hacer de base, y cada uno tiene su propia altura: la que le cae a escuadra desde el vértice de enfrente. Al cambiar de lado cambian la base y la altura, pero el área del triángulo es la misma.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre la esquina A por el camino. Mira cómo cambia el largo del lindero AB, y fíjate en lo que dice la lectura sobre el área.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GO,
      consigna: 'Una chacra de Juliaca tiene su lindero BC junto a un canal recto; la esquina A está en un camino paralelo al canal.',
      mision: { texto: 'Corre la esquina A hasta que el lindero AC caiga a escuadra sobre el canal.', logrado: v => v.ax === 40,
        bien: 'Listo: AC cae a escuadra sobre el canal: es la altura, de 30 m.' },
      voz: 'Mueve A por el camino. Mira el lindero AB y el área.',
      leyenda: [
        { s: 'A, B, C', t: 'las esquinas de la chacra' },
        { s: dO('b'), t: 'la base: el lindero junto al canal' },
        { s: dH('h'), t: 'la altura: del camino al canal' },
        { s: 'S', t: 'el área de la chacra' },
      ],
      controles: [{ id: 'ax', etiqueta: 'A en el camino', min: 0, max: 40, paso: 5, inicio: 10, unidad: 'm', decimales: 0 }],
      dibujo: v => ({ datos: chacraJuego(v.ax), estado: {} }),
      // Se agarra A, que corre por el camino paralelo al canal: la altura no cambia.
      arrastres: [{ id: 'esquina-a', etiqueta: 'esquina A', donde: v => enPantalla(chacraJuego(v.ax), [v.ax, 30]),
        mover: (q, v) => ({ ax: alPlano(chacraJuego(v.ax), q)[0] }) }],
      lectura: lecturaCh,
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['El lindero BC, sobre el canal, mide 24 m.', 'El lindero AB mide 20 m.', 'El camino de A va paralelo al canal, a 16 m de él.'],
      voz: 'En el juego, el área usó la distancia al canal. ¿Y si A queda fuera?',
      opciones: [
        { id: 'c', texto: '192 m²', correcta: true },
        { id: 'lado', texto: '240 m²', error: 'GE7', siFuera: 'Usar base por altura entre 2 está bien, pero el lindero AB, de 20 m, está inclinado: no es la altura. La altura es la distancia del camino al canal, 16 m.' },
        { id: 'prolonga', texto: '288 m²', error: 'GE-AR1', siFuera: 'Medir la altura de 16 m está bien, pero la base es el lindero BC, de 24 m: no se le suma el tramo de 12 m que queda entre B y el pie de la altura.' },
        { id: 'nada', texto: 'No se puede: la altura cae fuera', error: 'GE7', siFuera: 'Es cierto que la altura cae fuera de la chacra, pero igual se mide: llega a escuadra a la prolongación de BC y mide lo que hay del camino al canal.' },
      ],
      dibujo: figO(chPred({ pie: false, cotaC: '16 m', alt: 'La chacra ABC: BC de 24 m sobre el canal, AB de 20 m inclinado, y la esquina A en el camino paralelo al canal, más allá de B.' })),
      revelar: figO(chPred({ hT: '16 m', alt: 'La misma chacra con su altura desde A: cae fuera, en H, sobre la prolongación de BC, y mide 16 m.' })),
      coincide: 'Coincide: la base es BC, de 24 m, y la altura, de 16 m, cae fuera de la chacra.',
      noCoincide: 'Revisemos: la altura cae fuera, en la prolongación de BC, y mide 16 m. La base sigue siendo BC: 24 · 16 ÷ 2 = 192.',
    },
    mira: {
      haz: ['Usa Pitágoras en AHB', 'Mide el triángulo grande', 'Mide el que queda fuera', 'Resta y compara'],
      pieza: GO,
      datos: MIRA1,
      voz: 'La altura se mide hasta la recta del canal, aunque caiga fuera.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La altura sale de A y cae a escuadra sobre la recta del canal. Cae fuera de la chacra, en H, y mide lo mismo que hay del camino al canal.', ecuacion: junto([dH('h'), ' = 16 m']) },
        { estado: { corte: 1 }, texto: 'AB, de 20 m, está inclinado. Con la altura y el tramo HB forma un triángulo rectángulo:', ecuacion: junto(['HB² = 20² − 16² = 144', FL, 'HB = 12']) },
        { estado: { corte: 2 }, texto: 'El triángulo grande AHC tiene base HC, de 12 m más 24 m, y la misma altura:', ecuacion: junto('36 · 16 ÷ 2 = 288') },
        { estado: { corte: 3 }, texto: 'El triángulo AHB, que queda fuera de la chacra, tiene base HB, de 12 m:', ecuacion: junto('12 · 16 ÷ 2 = 96') },
        { estado: { corte: 3 }, texto: 'La chacra es la resta, y da lo mismo que su base BC por la altura entre 2:', ecuacion: junto(['288 − 96 = 192', Y, '24 · 16 ÷ 2 = 192']) },
      ],
    },
    regla: {
      texto: 'El área de un triángulo es base por altura entre 2. La altura sale del vértice opuesto a la base y cae a escuadra sobre la recta de la base, también cuando cae fuera del lado. Cualquier lado sirve de base, cada uno con su propia altura, y todos dan la misma área.',
      // La segunda igualdad nombra los dos lados del dibujo: b con su altura h, y a con la suya, hₐ (antes decía a · hₐ =
      // b · h_b y la «a» no estaba en el dibujo; lector del cierre).
      ecuacion: [junto(['S = ', frac([dO('b'), ' · ', dH('h')], '2')]), RL, junto(['a · ', sub(dH('h'), 'a'), ' = ', dO('b'), ' · ', dH('h')])],
      condicion: 'h es perpendicular a la recta que contiene a la base b, y hₐ, a la recta del lado a. En un triángulo rectángulo, un cateto es la altura del otro. Un lado inclinado no es altura: siempre es más largo.',
      voz: 'La altura cae a escuadra, aunque caiga fuera.',
      dibujo: figO(chacra({ c: 24, h: 16, ax: -12, b: 'b', hT: 'h', pts: { G: [-12 + 36 * 688 / 1552, 16 - 16 * 688 / 1552] }, letra: { G: null },
        segs: [['B', 'G', { color: 'h', grosor: 'fino' }]], angs: [{ en: 'G', de: 'C', a: 'B', radio: 6 }], lados: [lado('A', 'C', 'a', { ref: 'B', en: 0.75 }), lado('B', 'G', 'hₐ', { color: 'h', ref: 'C', dist: 4 })],
        vista: { x: [-15, 27], y: [-4, 18.5] }, alto: 190, alt: 'Una chacra triangular con la base b sobre el canal y la altura h que cae fuera, a escuadra sobre la prolongación de la base; el lado AC es a, y su altura hₐ baja a escuadra desde B.' })),
    },
    mundo: MUNDO_TRI,
    resuelve: { pieza: GO, generar: resuelveTri },
    ahoraTu: {
      pieza: GO,
      voz: 'Busca la base y la altura que le cae a escuadra.',
      generar(s) { return conCuatro([casoDentro, casoFuera, casoOtra, casoRecto, casoTreinta][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: triángulos con la misma altura =======================
  // Objeto de la primera pantalla: un terreno triangular de herencia partido por una cerca desde la esquina A hasta el
  // lindero BC (escena «area», tipo «terreno»; dibujo de prueba): el lote de Rosa (S₁) y el de Juan (S₂).
  // Cambia: el pie D de la cerca. · Permanece: la esquina A y la base BC de 60 m. · Progresa: las dos áreas y sus dos
  // tramos. · Se reserva: dos cercas seguidas (la predicción y Mira). · Debe verse: las áreas van en la razón de los tramos.
  //   terreno(o): B(0; 0), C(c; 0), A(ax; h) y la cerca AD con D(t; 0). o.m, o.n: rótulos de BD y DC; o.s1, o.s2: rótulos
  //   de las dos áreas; o.alt.
  function terreno(o) {
    const c = o.c || 60, h = o.h || 30, ax = o.ax === undefined ? 18 : o.ax, t = o.t, A = [ax, h], D = [t, 0];
    const cen = (p, q, r) => [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3];
    const g1 = cen(A, [0, 0], D), g2 = cen(A, D, [c, 0]);
    const rot = [];
    if (o.s1) rot.push({ x: g1[0], y: g1[1] - h * 0.08, texto: o.s1, color: 'o' });
    if (o.s2) rot.push({ x: g2[0], y: g2[1] - h * 0.08, texto: o.s2, color: 'i' });
    const lados = [];
    // En el juego, más aire: la manija de D, de radio 13, tapaba «m = 15 m» (lector del cierre).
    if (o.m) lados.push(lado('B', 'D', o.m, { color: 'o', ref: 'A', dist: o.manija ? 17 : 8 }));
    if (o.n) lados.push(lado('D', 'C', o.n, { color: 'i', ref: 'A', dist: o.manija ? 17 : 8 }));
    return fg({ pts: { A, B: [0, 0], C: [c, 0], D }, ver: { D: { lado: t < c / 2 ? 60 : 120 } }, fijas: ['D'], segs: [['A', 'B', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'D', { color: 'o', grosor: 'variable' }], ['D', 'C', { color: 'i', grosor: 'variable' }], ['A', 'D', { grosor: 'contorno' }]],
      regiones: [{ puntos: ['A', 'B', 'D'], color: 'o', opacidad: 0.16 }, { puntos: ['A', 'D', 'C'], color: 'i', opacidad: 0.16 }], rotulos: rot, lados, manija: o.manija,
      obj: { tipo: 'terreno', lamina: ['A', 'B', 'C'], estacas: ['A', 'B', 'C', 'D'] }, vista: { x: [-c * 0.08, c * 1.08], y: [-h * 0.3, h * 1.22] }, alto: o.alto || 210, alt: o.alt });
  }
  const terrJuego = t => terreno({ t, m: `m = ${m_(t)}`, n: `n = ${m_(60 - t)}`, s1: 'S₁', s2: 'S₂', manija: 'D',
    alt: `El terreno ABC partido por la cerca AD: el tramo BD mide ${m_(t)} y el tramo DC, ${m_(60 - t)}. El lote de Rosa es ABD y el de Juan, ADC.` });
  const lecturaTe = v => [dO(m2(15 * v.t)), ' y ', dI(m2(15 * (60 - v.t))), `: razón de ${v.t} a ${60 - v.t}`];

  // Datos de la idea 2.
  const D_RAZ = ['Misma altura: ', junto([frac(S1, S2), ' = ', frac(dO('m'), dI('n'))]), ', con m y n las bases'];
  const D_RAZH = ['Misma base: ', junto([frac(S1, S2), ' = ', frac(sub(dH('h'), '1'), sub(dH('h'), '2'))]), ', con las alturas'];
  const D_MED = 'Una mediana va de un vértice al punto medio del lado de enfrente.';
  const D_CEV = 'Dos triángulos con el mismo vértice y sus bases en una misma recta tienen la misma altura.';
  const D_RAZ2 = [D_CEV, D_RAZ];

  // Los 15 ejemplos (cuentas.js, idea 2): 420 m²; 60 m²; 45 m²; 30 cm²; 16 m²; 98 m²; 60 cm²; 12 cm²; 60 m²; 6 m;
  // 10 cm² (B); 75 m² (C); 60 m² (D); 800 m² (E); 24 cm² (A).
  const EJ2 = [];
  const ej2 = (o, alt) => figO(fg(Object.assign({ alt, alto: 190 }, o)));
  const triCev = (o) => { const A = o.A || [4, 6], B = [0, 0], C = o.C || [10, 0]; return Object.assign({}, o, { pts: Object.assign({ A, B, C }, o.mas || {}), segs: [['A', 'B', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }]].concat(o.segs || []) }); };
  EJ2.push({ nivel: 1, titulo: 'Una cerca al punto medio',
    figura: ej2(triCev({ mas: { M: [5, 0] }, segs: [['A', 'M', { grosor: 'contorno' }]], regiones: [{ puntos: ['A', 'B', 'M'], color: 'o', opacidad: 0.16 }, { puntos: ['A', 'M', 'C'], color: 'i', opacidad: 0.16 }],
      lados: [lado('B', 'M', 'm', { color: 'o', ref: 'A' }), lado('M', 'C', 'n', { color: 'i', ref: 'A' })] }), 'Un terreno triangular ABC con una cerca de A al punto medio M de BC: los dos tramos de la base son iguales.'),
    enunciado: 'Un terreno triangular mide 840 m². Una cerca va de una esquina al punto medio del lindero de enfrente. ¿Cuánto mide cada lote?',
    datos: [D_MED, D_CEV, D_RAZ],
    solucion: [{ texto: 'Los dos lotes comparten la esquina, así que tienen la misma altura, y sus bases son iguales. Se reparten el terreno por mitades:', ecuacion: junto(['840 ÷ 2 = ', dF('420 m²')]) }],
    respuesta: [dF('420 m²'), ' cada uno'] });
  EJ2.push({ nivel: 1, titulo: 'Tramos de 12 y 8',
    figura: ej2(triCev({ A: [3, 7], C: [10, 0], mas: { D: [6, 0] }, segs: [['A', 'D', { grosor: 'contorno' }]], regiones: [{ puntos: ['A', 'B', 'D'], color: 'o', opacidad: 0.16 }, { puntos: ['A', 'D', 'C'], color: 'i', opacidad: 0.16 }],
      lados: [lado('B', 'D', '12 m', { color: 'o', ref: 'A' }), lado('D', 'C', '8 m', { color: 'i', ref: 'A' })] }), 'Un triángulo ABC de 100 m² con D en BC: BD de 12 m y DC de 8 m.'),
    enunciado: 'El triángulo ABC mide 100 m². D está en BC, con BD = 12 m y DC = 8 m. ¿Cuánto mide el triángulo ABD?',
    datos: D_RAZ2,
    solucion: [{ texto: 'ABD y ADC tienen la misma altura desde A. La base entera mide 20 m, y ABD se lleva 12 de esos 20:', ecuacion: junto(['100 · ', frac('12', '20'), ' = ', dF('60 m²')]) }],
    respuesta: [junto('S = '), dF('60 m²')] });
  EJ2.push({ nivel: 1, titulo: 'Bases de 6 y 9',
    enunciado: 'Dos triángulos tienen la misma altura. El primero tiene base de 6 m y área de 30 m². El segundo tiene base de 9 m. ¿Cuál es su área?',
    datos: [D_RAZ],
    solucion: [{ texto: 'Con la misma altura, las áreas van como las bases. La base pasa de 6 a 9, una vez y media:', ecuacion: junto(['30 · ', frac('9', '6'), ' = ', dF('45 m²')]) }],
    respuesta: [junto('S = '), dF('45 m²')] });
  EJ2.push({ nivel: 1, titulo: 'La misma base, otra altura',
    figura: ej2({ pts: { A: [3, 8], P: [7, 6], B: [0, 0], C: [10, 0], H: [3, 0], K: [7, 0] }, letra: { H: null, K: null }, segs: [['A', 'B', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'C', { color: 'o', grosor: 'variable' }], ['P', 'B', { grosor: 'contorno', discontinua: true }], ['P', 'C', { grosor: 'contorno', discontinua: true }],
      ['A', 'H', { color: 'h', grosor: 'fino' }], ['P', 'K', { color: 'h', grosor: 'fino' }]], angs: [{ en: 'H', de: 'C', a: 'A', radio: 7 }, { en: 'K', de: 'C', a: 'P', radio: 7 }] }, 'Dos triángulos con la misma base BC: ABC con altura de 8 cm y PBC con altura de 6 cm.'),
    enunciado: 'Los triángulos ABC y PBC tienen la misma base BC. La altura desde A mide 8 cm y la altura desde P, 6 cm. ABC mide 40 cm². ¿Cuánto mide PBC?',
    datos: [D_RAZH],
    solucion: [{ texto: 'Con la misma base, las áreas van como las alturas:', ecuacion: junto(['40 · ', frac('6', '8'), ' = ', dF('30 cm²')]) }],
    respuesta: [junto('S = '), dF('30 cm²')] });
  EJ2.push({ nivel: 1, titulo: 'Un lote de cada cuatro',
    enunciado: 'Una cerca desde una esquina parte el lindero de enfrente en dos tramos, uno el triple del otro. El terreno mide 64 m². ¿Cuánto mide el lote más chico?',
    datos: D_RAZ2,
    solucion: [{ texto: 'Los tramos están como 1 a 3: la base entera tiene 4 partes, y el lote chico se lleva una de ellas:', ecuacion: junto(['64 · ', frac('1', '4'), ' = ', dF('16 m²')]) }],
    respuesta: [junto('S = '), dF('16 m²')] });

  EJ2.push({ nivel: 2, titulo: 'Del lote al terreno entero',
    figura: ej2(triCev({ A: [3, 7], C: [7, 0], mas: { D: [3, 0] }, segs: [['A', 'D', { grosor: 'contorno' }]], regiones: [{ puntos: ['A', 'B', 'D'], color: 'o', opacidad: 0.16 }],
      lados: [lado('B', 'D', '3k', { color: 'o', ref: 'A' }), lado('D', 'C', '4k', { color: 'i', ref: 'A' })], rotulos: [{ x: 2, y: 2.2, texto: '42', color: 'o' }] }), 'Un triángulo ABC con D en BC: BD y DC en razón de 3 a 4; el triángulo ABD mide 42 cm².'),
    enunciado: 'D está en el lado BC del triángulo ABC, y BD y DC están en la razón de 3 a 4. El triángulo ABD mide 42 cm². ¿Cuánto mide ABC?',
    datos: D_RAZ2,
    solucion: [{ texto: 'Con k la medida de una parte, BD = 3k y DC = 4k. Con la misma altura desde A, cada parte de la base aporta lo mismo de área:', ecuacion: junto('42 ÷ 3 = 14') },
      { texto: 'ABC tiene las 7 partes:', ecuacion: junto(['7 · 14 = ', dF('98 cm²')]) }],
    respuesta: [junto('S = '), dF('98 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'La base en tres tramos',
    figura: ej2(triCev({ A: [3, 6], C: [9, 0], mas: { D: [3, 0], E: [6, 0] }, segs: [['A', 'D', { grosor: 'contorno' }], ['A', 'E', { grosor: 'contorno' }]], regiones: [{ puntos: ['A', 'B', 'E'], color: 'o', opacidad: 0.16 }] }),
      'Un triángulo ABC con D y E que parten BC en tres tramos iguales; el triángulo ABE está sombreado.'),
    enunciado: 'D y E parten el lado BC del triángulo ABC en tres tramos iguales, BD = DE = EC. ABC mide 90 cm². ¿Cuánto mide el triángulo ABE?',
    datos: D_RAZ2,
    solucion: [{ texto: 'ABE y AEC tienen la misma altura desde A. BE tiene dos de los tres tramos de BC:', ecuacion: junto(['90 · ', frac('2', '3'), ' = ', dF('60 cm²')]) }],
    respuesta: [junto('S = '), dF('60 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'Un punto sobre la mediana',
    figura: ej2(triCev({ A: [3, 9], C: [10, 0], mas: { M: [5, 0], E: [13 / 3, 3] }, segs: [['A', 'M', { grosor: 'contorno' }], ['B', 'E', { grosor: 'contorno' }]], regiones: [{ puntos: ['B', 'E', 'M'], color: 'o', opacidad: 0.2 }] }),
      'Un triángulo ABC con la mediana AM y un punto E en AM, con AE el doble de EM; el triángulo BEM está sombreado.'),
    enunciado: 'En el triángulo ABC de 72 cm², AM es una mediana y E está en AM, con AE el doble de EM. ¿Cuánto mide el triángulo BEM?',
    datos: [D_MED, D_CEV, D_RAZ],
    solucion: [{ texto: 'La mediana parte ABC en dos mitades; ABM mide:', ecuacion: junto('72 ÷ 2 = 36') },
      { texto: 'En ABM, mirado desde B, los triángulos BAE y BEM tienen la misma altura, y sus bases AE y EM están como 2 a 1. BEM se lleva un tercio:', ecuacion: junto(['36 · ', frac('1', '3'), ' = ', dF('12 cm²')]) }],
    respuesta: [junto('S = '), dF('12 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'Un triángulo en un rectángulo',
    figura: ej2({ pts: { A: [0, 0], B: [12, 0], C: [12, 10], D: [0, 10], P: [4, 10] }, segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }], ['P', 'A', { grosor: 'contorno' }], ['P', 'B', { grosor: 'contorno' }]],
      regiones: [{ puntos: ['A', 'B', 'P'], color: 'o', opacidad: 0.16 }] }, 'Un patio rectangular ABCD con un punto P en el lado CD; el triángulo ABP está sombreado.'),
    enunciado: 'Un patio rectangular ABCD mide 120 m². P es un punto cualquiera del lado CD. ¿Cuánto mide el triángulo ABP?',
    datos: [D_AREA, 'Área de un rectángulo: base por altura.'],
    solucion: [{ texto: 'El triángulo ABP y el rectángulo tienen la misma base AB, y la altura del triángulo desde P es el ancho del rectángulo, sea donde sea que esté P en CD.' },
      { texto: 'Por eso el triángulo es la mitad del rectángulo:', ecuacion: junto(['120 ÷ 2 = ', dF('60 m²')]) }],
    respuesta: [junto('S = '), dF('60 m²')] });
  EJ2.push({ nivel: 2, titulo: 'De las áreas a los tramos',
    enunciado: 'D está en el lado BC del triángulo ABC, que mide 16 m. Los triángulos ABD y ADC miden 24 m² y 40 m². ¿Cuánto mide BD?',
    datos: D_RAZ2,
    solucion: [{ texto: 'Con la misma altura desde A, los tramos van como las áreas: BC se reparte como 24 a 40, en 64 partes de área:', ecuacion: junto(['16 · ', frac('24', '64'), ' = ', dF('6 m')]) }],
    respuesta: [junto('BD = '), dF('6 m')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: B, C, D, E, A).
  EJ2.push({ nivel: 3, titulo: 'La hoja con lados en tercios',
    figura: ej2(triCev({ A: [4, 9], C: [12, 0], mas: { D: [8 / 3, 6], E: [16 / 3, 6] }, segs: [['D', 'E', { grosor: 'contorno' }], ['D', 'C', { grosor: 'fino', discontinua: true }]], regiones: [{ puntos: ['A', 'D', 'E'], color: 'o', opacidad: 0.22 }] }),
      'Una hoja triangular ABC: D en AB a un tercio desde A, E en AC a un tercio desde A, y el triángulo ADE sombreado; la recta DC punteada.'),
    enunciado: 'Una hoja triangular ABC mide 90 cm². D está en AB, con AD un tercio de AB, y E está en AC, con AE un tercio de AC. ¿Cuánto mide el triángulo ADE?',
    alternativas: ['30 cm²', '10 cm²', '45 cm²', '20 cm²', '60 cm²'],
    datos: D_RAZ2,
    solucion: [{ texto: 'Se traza DC. Desde C, los triángulos ADC y DBC tienen la misma altura, y AD es un tercio de AB:', ecuacion: junto(['90 · ', frac('1', '3'), ' = 30']) },
      { texto: 'Desde D, en el triángulo ADC, los triángulos ADE y DEC tienen la misma altura, y AE es un tercio de AC:', ecuacion: junto(['30 · ', frac('1', '3'), ' = ', dF('10 cm²')]) },
      { texto: '30 cm² se queda en el primer paso; 45 cm² parte en mitades; 20 cm² usa dos tercios en el segundo paso; 60 cm² es la parte DBC.' }],
    respuesta: [junto('S = '), dF('10 cm²')], fuente: 'una pregunta parecida de San Marcos, admisión 2019-II (hoja triangular con lados en tercios).' });
  EJ2.push({ nivel: 3, titulo: 'El enchape que falta',
    figura: ej2({ pts: { A: [0, 0], B: [20, 0], C: [20, 12], D: [0, 12], E: [20, 6], F: [15, 12] }, segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }], ['A', 'E', { grosor: 'contorno' }], ['E', 'F', { grosor: 'contorno' }], ['F', 'A', { grosor: 'contorno' }]],
      regiones: [{ puntos: ['A', 'E', 'F'], color: 'o', opacidad: 0.2 }], lados: [lado('A', 'B', '20 m', { ref: 'D' }), lado('A', 'D', '12 m', { ref: 'B' })], alto: 200 }, 'Un piso rectangular ABCD de 20 m por 12 m; E es el punto medio de BC y F está en CD, a 5 m de C; el triángulo AEF está sombreado.'),
    enunciado: 'Un piso rectangular ABCD mide 20 m por 12 m. E es el punto medio de BC y F está en CD, con CF = 5 m. ¿Cuánto mide el triángulo AEF?',
    alternativas: ['60 m²', '90 m²', '75 m²', '120 m²', '165 m²'],
    datos: [D_AREA, 'Área de un rectángulo: base por altura.'],
    solucion: [{ texto: 'Al rectángulo se le quitan tres triángulos rectángulos de las esquinas, cada uno con sus catetos como base y altura:', ecuacion: junto('ABE: 20 · 6 ÷ 2 = 60') },
      { texto: 'Los otros dos, con CE = 6 m y DF = 15 m:', ecuacion: junto(['ECF: 6 · 5 ÷ 2 = 15', Y, 'FDA: 15 · 12 ÷ 2 = 90']) },
      { texto: 'Lo que queda es el triángulo:', ecuacion: junto(['240 − 60 − 15 − 90 = ', dF('75 m²')]) },
      { texto: '60 m² y 90 m² son dos de las esquinas; 120 m² es la mitad del piso; 165 m² es lo que suman las tres esquinas.' }],
    respuesta: [junto('S = '), dF('75 m²')], fuente: 'una pregunta parecida de San Marcos, admisión 2024-I (piso rectangular con una parte por enchapar).' });
  EJ2.push({ nivel: 3, titulo: 'Dos medianas seguidas',
    figura: ej2(triCev({ A: [4, 9], C: [12, 0], mas: { M: [6, 0], N: [2, 4.5] }, segs: [['A', 'M', { grosor: 'contorno' }], ['M', 'N', { grosor: 'contorno' }]], regiones: [{ puntos: ['A', 'N', 'M', 'C'], color: 'i', opacidad: 0.18 }] }),
      'Un triángulo ABC con M punto medio de BC y N punto medio de AB; el cuadrilátero ANMC está sombreado.'),
    enunciado: 'En el triángulo ABC de 80 m², M es el punto medio de BC y N es el punto medio de AB. ¿Cuánto mide el cuadrilátero ANMC?',
    alternativas: ['40 m²', '20 m²', '70 m²', '60 m²', '30 m²'],
    datos: [D_MED, D_CEV, D_RAZ],
    solucion: [{ texto: 'AM es mediana: ABM mide la mitad, 40 m². En ABM, MN es mediana desde M: BMN mide la mitad de 40:', ecuacion: junto('40 ÷ 2 = 20') },
      { texto: 'El cuadrilátero es el triángulo menos BMN:', ecuacion: junto(['80 − 20 = ', dF('60 m²')]) },
      { texto: '40 m² es una sola mitad; 20 m² es BMN; 70 m² resta la mitad de 20; 30 m² suma dos partes de más.' }],
    respuesta: [junto('S = '), dF('60 m²')], fuente: 'una pregunta parecida de San Marcos, admisión 2025-I (medianas de dos triángulos).' });
  EJ2.push({ nivel: 3, titulo: 'Un lindero paralelo',
    figura: ej2(triCev({ A: [4, 9], C: [12, 0], mas: { D: [8 / 3, 6], E: [20 / 3, 6] }, segs: [['D', 'E', { grosor: 'contorno' }]], regiones: [{ puntos: ['D', 'B', 'C', 'E'], color: 'i', opacidad: 0.18 }] }),
      'Un terreno triangular ABC con un lindero DE paralelo a BC; AD es un tercio de AB; el trapecio DBCE está sombreado.'),
    enunciado: 'Un terreno triangular ABC mide 900 m². Un lindero DE, paralelo a BC, corta AB en D y AC en E, con AD un tercio de AB. ¿Cuánto mide la parte DBCE?',
    alternativas: ['600 m²', '300 m²', '100 m²', '450 m²', '800 m²'],
    datos: ['Los triángulos ADE y ABC son semejantes, porque DE es paralelo a BC.', 'Si dos triángulos son semejantes con razón k, sus áreas están en razón k².'],
    solucion: [{ texto: 'ADE es la copia de ABC a un tercio. Su área es un noveno, porque las áreas van como el cuadrado de la razón:', ecuacion: junto(['900 · ', frac('1', '9'), ' = 100']) },
      { texto: 'La parte de abajo es lo que queda:', ecuacion: junto(['900 − 100 = ', dF('800 m²')]) },
      { texto: '300 m² y 600 m² reparten el área en tercios, como si fuera un largo; 100 m² es ADE; 450 m² parte en mitades.' }],
    respuesta: [junto('S = '), dF('800 m²')], fuente: 'una pregunta parecida de San Marcos, admisión 2023-II (lindero que forma un triángulo semejante).' });
  EJ2.push({ nivel: 3, titulo: 'La bisectriz reparte el área',
    figura: ej2({ pts: { A: [0, 6], B: [0, 0], C: [8, 0], D: [3, 0] }, segs: [['A', 'B', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'D', { color: 'o', grosor: 'variable' }], ['D', 'C', { color: 'i', grosor: 'variable' }], ['A', 'D', { grosor: 'contorno' }]],
      angs: [{ en: 'B', de: 'C', a: 'A', radio: 8 }], regiones: [{ puntos: ['A', 'B', 'D'], color: 'o', opacidad: 0.18 }],
      lados: [lado('A', 'B', '6 cm', { ref: 'C' }), lado('A', 'C', '10 cm', { ref: 'B' })] }, 'Un triángulo rectángulo en B, con AB de 6 cm y AC de 10 cm; la bisectriz del ángulo A llega a BC en D; el triángulo ABD está sombreado.'),
    enunciado: 'En el triángulo ABC, rectángulo en B, AB = 6 cm y AC = 10 cm. La bisectriz del ángulo A corta BC en D. ¿Cuánto mide el triángulo ABD?',
    alternativas: ['9 cm²', '24 cm²', '12 cm²', '15 cm²', '4,5 cm²'],
    datos: [D_CEV, D_RAZ, 'Teorema de la bisectriz: BD ÷ DC = AB ÷ AC.', D_PIT],
    solucion: [{ texto: 'El otro cateto sale de Pitágoras, y con los dos catetos, el área:', ecuacion: junto(['BC² = 10² − 6² = 64', FL, 'BC = 8', FL, 'S = 8 · 6 ÷ 2 = 24']) },
      { texto: 'La bisectriz parte BC como 6 a 10, y ABD y ADC tienen la misma altura desde A. ABD se lleva 6 de 16 partes:', ecuacion: junto(['24 · ', frac('6', '16'), ' = ', dF('9 cm²')]) },
      { texto: '24 cm² es el triángulo entero; 12 cm² lo parte en mitades, como una mediana; 15 cm² es la parte ADC; 4,5 cm² divide otra vez entre 2.' }],
    respuesta: [junto('S = '), dF('9 cm²')], fuente: 'una pregunta parecida de San Marcos, admisión 2025-I (región partida por una bisectriz).' });

  // ---------- Predice de la idea 2 ----------
  const PRED2 = 'Otro terreno triangular ABC mide 1 200 m². Una cerca va de A al punto medio M de BC, y otra va de M al punto medio N de AB. ¿Cuánto mide el lote BMN?';
  const dosCercas = (o = {}) => fg(Object.assign({ pts: { A: [14, 30], B: [0, 0], C: [44, 0], M: [22, 0], N: [7, 15] },
    segs: [['A', 'B', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['A', 'M', { grosor: 'contorno' }], ['M', 'N', { grosor: 'contorno' }]],
    obj: { tipo: 'terreno', lamina: ['A', 'B', 'C'], estacas: ['A', 'B', 'C', 'M', 'N'] }, vista: { x: [-4, 48], y: [-6, 35] }, alto: 220 }, o));
  const MIRA2 = dosCercas({ regiones: [{ puntos: ['A', 'B', 'M'], color: 'o', opacidad: 0.14, desde: 0, hasta: 0 }, { puntos: ['A', 'M', 'C'], color: 'i', opacidad: 0.14, desde: 0, hasta: 0 },
    { puntos: ['B', 'M', 'N'], color: 'o', opacidad: 0.24, desde: 1 }, { puntos: ['N', 'M', 'A'], color: 'i', opacidad: 0.24, desde: 1 }],
    alt: 'El terreno ABC con la cerca AM a la mitad de BC y la cerca MN a la mitad de AB: primero ABM y AMC, después BMN y NMA.' });

  // «Así se resuelve» (tres tipos, otro contexto que «Ahora tú»): el lote de una razón, el total desde un lote y dos
  // cercas seguidas.
  function resuelveRaz(s) {
    const r = azar(s + 900), t = s % 3, p = r.ent(1, 4), q = r.de([2, 3, 5].filter(x => x !== p)), u = r.ent(3, 12) * 10, S = (p + q) * u;
    if (t === 0) {
      const S1v = S * p / (p + q);
      return {
        enunciado: `Un terreno triangular de ${m2(S)} se reparte con una cerca desde una esquina. La cerca parte el lindero de enfrente en tramos que están como ${p} a ${q}. ¿Cuánto mide el lote del tramo de ${p} ${(p) === 1 ? 'parte' : 'partes'}?`,
        datos: D_RAZ2,
        dibujo: figO(terreno({ t: 60 * p / (p + q), m: `${p}k`, n: `${q}k`, s1: '?', alt: `Un terreno triangular partido por una cerca: los tramos de la base están como ${p} a ${q}; el lote del primer tramo lleva «?».` })),
        pasos: [
          { tipo: 'pide', texto: `Piden el área del lote que tiene el tramo de ${p} ${(p) === 1 ? 'parte' : 'partes'}.` },
          { tipo: 'datos', texto: `El terreno entero mide ${m2(S)}, y la base se parte en ${p} y ${q} ${(q) === 1 ? 'parte' : 'partes'}, ${p + q} en total.` },
          { tipo: 'regla', texto: 'Los dos lotes salen de la misma esquina: tienen la misma altura, y sus áreas van como sus bases.', ecuacion: junto([frac(S1, S2), ' = ', frac(dO('m'), dI('n'))]) },
          { tipo: 'cuentas', texto: 'Cada parte de la base aporta lo mismo de área:', ecuacion: junto([`${f(S)} ÷ ${p + q} = ${f(u)}`, FL, `${p} · ${f(u)} = `, dF(m2(S1v))]) },
          { tipo: 'sentido', texto: `El otro lote mide ${m2(S - S1v)}; juntos dan ${m2(S)}, y están como ${p} a ${q}.` },
        ],
        respuesta: [junto('S = '), dF(m2(S1v))],
      };
    }
    if (t === 1) {
      const S1v = p * u;
      return {
        enunciado: `Una cerca desde la esquina A parte el lindero BC de un terreno en BD y DC, que están como ${p} a ${q}. El lote ABD mide ${m2(S1v)}. ¿Cuánto mide el terreno entero?`,
        datos: D_RAZ2,
        dibujo: figO(terreno({ t: 60 * p / (p + q), m: `${p}k`, n: `${q}k`, s1: f(S1v), alt: `El terreno ABC con la cerca AD: BD y DC como ${p} a ${q}, y el lote ABD de ${m2(S1v)}.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área del terreno entero, ABC.' },
          { tipo: 'datos', texto: `El lote ABD tiene ${p} ${(p) === 1 ? 'parte' : 'partes'} de la base y mide ${m2(S1v)}; el terreno tiene ${p + q} ${(p + q) === 1 ? 'parte' : 'partes'}.` },
          { tipo: 'regla', texto: 'Con la misma altura desde A, cada parte de la base aporta la misma área.', ecuacion: junto([frac(S1, S2), ' = ', frac(dO('m'), dI('n'))]) },
          { tipo: 'cuentas', texto: 'Primero una parte, después las de todo el terreno:', ecuacion: junto([`${f(S1v)} ÷ ${p} = ${f(u)}`, FL, `${p + q} · ${f(u)} = `, dF(m2(S))]) },
          { tipo: 'sentido', texto: `El terreno sale mayor que el lote, como debe, y el otro lote mide ${m2(S - S1v)}.` },
        ],
        respuesta: [junto('S = '), dF(m2(S))],
      };
    }
    const T4 = 4 * r.ent(5, 30) * 10;
    return {
      enunciado: `Un terreno triangular ABC mide ${m2(T4)}. Una cerca va de A al punto medio M de BC, y otra de M al punto medio N de AC. ¿Cuánto mide el lote MNC?`,
      datos: [D_MED, D_CEV, D_RAZ],
      dibujo: figO(fg({ pts: { A: [14, 30], B: [0, 0], C: [44, 0], M: [22, 0], N: [29, 15] }, segs: [['A', 'B', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['A', 'M', { grosor: 'contorno' }], ['M', 'N', { grosor: 'contorno' }]],
        regiones: [{ puntos: ['M', 'N', 'C'], color: 'o', opacidad: 0.2 }], obj: { tipo: 'terreno', lamina: ['A', 'B', 'C'], estacas: ['A', 'B', 'C', 'M', 'N'] }, vista: { x: [-4, 48], y: [-6, 35] }, alto: 210,
        alt: 'El terreno ABC con la cerca AM a la mitad de BC y la cerca MN a la mitad de AC; el lote MNC está sombreado.' })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área del lote MNC.' },
        { tipo: 'datos', texto: `El terreno mide ${m2(T4)}. M es el punto medio de BC, y N, el de AC.` },
        { tipo: 'regla', texto: 'Una cerca a un punto medio parte en dos mitades el triángulo de donde sale, porque las dos partes tienen la misma altura y bases iguales.', ecuacion: junto([frac(S1, S2), ' = ', frac(dO('m'), dI('n'))]) },
        { tipo: 'cuentas', texto: 'AM parte ABC en mitades; después MN parte AMC en mitades:', ecuacion: junto([`${f(T4)} ÷ 2 = ${f(T4 / 2)}`, FL, `${f(T4 / 2)} ÷ 2 = `, dF(m2(T4 / 4))]) },
        { tipo: 'sentido', texto: 'Dos cortes por la mitad dejan un cuarto del terreno.' },
      ],
      respuesta: [junto('S = '), dF(m2(T4 / 4))],
    };
  }
  // «Ahora tú» de la idea 2. Tipos: el lote de una razón, el total desde un lote, la mediana, la misma base con otra
  // altura y una cerca con un punto en ella (examen).
  function casoCev(r) {
    const p = r.ent(1, 5), q = r.ent(1, 6), u = r.ent(2, 9), S = (p + q) * u * 2;
    if (p === q) return null;
    return { pregunta: `En el triángulo ABC de ${m2(S)}, D está en BC, con BD y DC en la razón de ${p} a ${q}. ¿Cuánto mide el triángulo ABD?`,
      datos: D_RAZ2,
      opciones: ops(S * p / (p + q), [
        { id: 'mitad', valor: S / 2, error: 'GE-AR2', siFuera: 'La mitad sería justa si D fuera el punto medio. Aquí los tramos no son iguales: el área se reparte como ellos.' },
        { id: 'otro', valor: S * q / (p + q), error: 'GE-AR12', siFuera: `Repartir por la razón está bien, pero esa es la parte de DC, el tramo de ${q} ${(q) === 1 ? 'parte' : 'partes'}. ABD tiene el de ${p}.` },
        { id: 'razon', valor: S * p / q, error: 'GE-AR12', siFuera: `La razón ${p} a ${q} se reparte sobre el total de ${p + q} ${(p + q) === 1 ? 'parte' : 'partes'}, no sobre ${q}.` },
      ], m2),
      solucion: { texto: 'Misma altura desde A: el área se reparte como la base.', ecuacion: junto([`${f(S)} · ${p} ÷ ${p + q} = `, dF(m2(S * p / (p + q)))]) } };
  }
  function casoTotal(r) {
    const p = r.ent(1, 5), q = r.ent(1, 6), u = r.ent(2, 15);
    if (p === q) return null;
    const S1v = p * u, S = (p + q) * u;
    return { pregunta: `D está en el lado BC del triángulo ABC, con BD y DC en la razón de ${p} a ${q}. El triángulo ABD mide ${cm2(S1v)}. ¿Cuánto mide ABC?`,
      datos: D_RAZ2,
      opciones: ops(S, [
        { id: 'otro', valor: q * u, error: 'GE-AR12', siFuera: `${cm2(q * u)} es lo que mide ADC, la otra parte. Falta sumarle ABD.` },
        { id: 'doble', valor: 2 * S1v, error: 'GE-AR2', siFuera: 'El doble sería cierto si D fuera el punto medio. Aquí los tramos no son iguales.' },
        { id: 'reves', valor: S1v * (p + q) / q, error: 'GE-AR12', siFuera: `ABD se lleva ${p} ${(p) === 1 ? 'parte' : 'partes'}, no ${q}: cada parte vale el área de ABD entre ${p}.` },
      ], cm2),
      solucion: { texto: `Cada parte de la base aporta ${cm2(u)}, y ABC tiene ${p + q} ${(p + q) === 1 ? 'parte' : 'partes'}.`, ecuacion: junto([`${f(S1v)} ÷ ${p} · ${p + q} = `, dF(cm2(S))]) } };
  }
  function casoMed(r) {
    const S = 2 * r.ent(8, 90);
    return { pregunta: `En el triángulo ABC, AM es una mediana y el triángulo ABM mide ${m2(S / 2)}. ¿Cuánto mide ABC?`,
      datos: [D_MED, D_CEV, D_RAZ],
      opciones: ops(S, [
        { id: 'igual', valor: S / 2, error: 'GE-AR2', siFuera: `${m2(S / 2)} es ABM, una sola de las dos mitades. ABC tiene las dos.` },
        { id: 'cuarto', valor: S / 4, error: 'GE-AR3', siFuera: 'La mediana no parte a ABM: parte a ABC en dos. ABC es el doble de ABM, no la mitad.' },
        { id: 'cuatro', valor: 2 * S, error: 'GE-AR3', siFuera: 'Una sola mediana parte el triángulo en dos, no en cuatro: ABC es el doble de ABM.' },
      ], m2),
      solucion: { texto: 'La mediana parte el triángulo en dos de igual área.', ecuacion: junto([`2 · ${f(S / 2)} = `, dF(m2(S))]) } };
  }
  function casoAlt(r) {
    const h1 = r.ent(3, 12), h2 = r.ent(2, 14), u = r.ent(2, 9);
    if (h1 === h2) return null;
    const X = h1 * u * 2, Y2 = h2 * u * 2;
    return { pregunta: `Los triángulos ABC y PBC tienen la misma base BC. La altura desde A mide ${cm(h1)} y la altura desde P, ${cm(h2)}. ABC mide ${cm2(X)}. ¿Cuánto mide PBC?`,
      datos: [D_RAZH],
      opciones: ops(Y2, [
        { id: 'igual', valor: X, error: 'GE6', siFuera: 'Tener la misma base no basta: con otra altura, el área cambia en la misma razón que la altura.' },
        { id: 'mitad', valor: Y2 / 2, error: 'GE-AR4', siFuera: 'Usar la razón de las alturas está bien, pero el área de ABC ya trae su «entre 2»: no se divide otra vez.' },
        { id: 'doble', valor: 2 * Y2, error: 'GE-AR4', siFuera: 'Usar la razón de las alturas está bien, pero las áreas van justo como las alturas, sin multiplicar por 2.' },
      ], cm2),
      solucion: { texto: 'Con la misma base, las áreas van como las alturas.', ecuacion: junto([`${f(X)} · ${h2} ÷ ${h1} = `, dF(cm2(Y2))]) } };
  }
  function casoPunto(r) {
    const p = r.ent(1, 4), q = r.ent(1, 4), k = r.ent(1, 3), j = r.ent(1, 3), u = r.ent(1, 6);
    const S = (p + q) * (k + j) * u * 2, V = S * q / (p + q) * j / (k + j);
    return { pregunta: `En el triángulo ABC de ${m2(S)}, D está en BC con BD y DC como ${p} a ${q}, y E está en AD con AE y ED como ${k} a ${j}. ¿Cuánto mide el triángulo EDC?`,
      datos: D_RAZ2,
      opciones: ops(V, [
        { id: 'uno', valor: S * q / (p + q), error: 'GE-AR3', siFuera: 'El primer reparto está bien: así sale ADC. Falta el segundo: desde C, EDC se lleva solo su parte de AD.' },
        { id: 'otra', valor: S * p / (p + q) * j / (k + j), error: 'GE-AR12', siFuera: 'Los dos repartos están bien, pero ese es EBD, del lado de B. EDC está del lado de C.' },
        { id: 'mal', valor: S * q / (p + q) * k / (k + j), error: 'GE-AR12', siFuera: 'Repartir ADC está bien, pero EDC tiene el tramo ED, no AE.' },
      ], m2),
      solucion: { texto: 'Primero ADC con la razón de BD a DC; después EDC con la de AE a ED.', ecuacion: junto([`${f(S)} · ${q} ÷ ${p + q} · ${j} ÷ ${k + j} = `, dF(m2(V))]) } };
  }

  // ======================= En el mundo: una herencia repartida con cercas rectas (idea 2) =======================
  // Código Civil del Perú, art. 818: «Todos los hijos tienen iguales derechos sucesorios respecto de sus padres». Cuando
  // la familia reparte un terreno en lotes del mismo tamaño, la regla dice por dónde van las cercas: si salen de una
  // esquina, los lotes tienen la misma altura y sus áreas van como sus bases. Reemplaza al tangram en el cierre (3 dic):
  // el tangram era un objeto que se mide, más cerca de un problema vestido que de una consecuencia. Números propios
  // (cuatro hermanos, 120 m), no los del juego (60 m) ni los de Predice (1 200 m²).
  const HER = { A: [4.5, 8], B: [0, 0], C: [12, 0], D: [4, 0], E: [8, 0] };
  const MUNDO_RAZ = {
    hecho: 'Una herencia se reparte en partes iguales con cercas rectas',
    parrafos: [
      'En el Perú, el Código Civil dice que todos los hijos tienen iguales derechos a heredar de sus padres. Si la familia decide repartir un terreno en lotes del mismo tamaño, hay que saber por dónde pasan las cercas.',
      ['Si el terreno es triangular, las cercas pueden salir de una misma esquina. Los lotes tienen sus bases en el lindero de enfrente y la misma altura, así que sus áreas van como sus bases:',
        { linea: junto([frac(S1, S2), ' = ', frac(dO('m'), dI('n'))]) },
        'Por eso basta partir el lindero de enfrente en tramos iguales, uno por cada hijo, aunque los lotes se vean distintos.'],
    ],
    figura: figO(fg({ pts: HER, letra: { A: null, B: null, C: null, D: null, E: null },
      segs: [['A', 'B'], ['B', 'C'], ['C', 'A']].map(x => [x[0], x[1], { grosor: 'contorno' }]).concat([['A', 'D', { grosor: 'variable' }], ['A', 'E', { grosor: 'variable' }]]),
      regiones: [{ puntos: ['A', 'B', 'D'], color: 'o', opacidad: 0.22 }, { puntos: ['A', 'D', 'E'], color: 'i', opacidad: 0.22 }, { puntos: ['A', 'E', 'C'], color: 'o', opacidad: 0.12 }],
      obj: { tipo: 'terreno' }, vista: { x: [-1, 13], y: [-1.4, 9.2] }, alto: 200,
      alt: 'Un terreno triangular repartido entre tres hijos: dos cercas salen de la esquina de arriba y parten el lindero de abajo en tres tramos iguales. Los tres lotes se ven distintos y miden lo mismo.' })),
    pregunta: {
      texto: 'Cuatro hermanos heredan un terreno triangular. Su lindero del fondo mide 120 m, y las cercas saldrán de la esquina de enfrente. ¿Cómo se marcan los lotes en el fondo?',
      opciones: [
        { id: 'c', texto: 'Un tramo de 30 m para cada hermano', correcta: true },
        { id: 'cercas', texto: 'Un tramo de 40 m para cada hermano', error: 'GE-AR3',
          siFuera: 'Repartir el fondo en tramos iguales está bien, pero 120 entre 3 cuenta las cercas, que son tres. Los lotes son cuatro: 120 entre 4.' },
        { id: 'angulo', texto: 'Partir la esquina en cuatro ángulos iguales', error: 'GE8',
          siFuera: 'Es cierto que las cercas salen de esa esquina, pero ángulos iguales no dan tramos iguales en el fondo: lo que manda es el largo de cada base.' },
        { id: 'forma', texto: 'Solo con tramos iguales si el terreno es isósceles', error: 'GE6',
          siFuera: 'Los lotes de un terreno torcido se ven distintos, pero todos tienen la misma altura desde la esquina: con bases iguales miden igual, sea cual sea su forma.' },
      ],
      porque: 'Los cuatro lotes comparten la esquina y tienen la misma altura, así que sus áreas van como sus tramos del fondo. Tramos iguales de 30 m, la cuarta parte de 120 m, dan lotes iguales.',
    },
    fuente: 'Código Civil del Perú, art. 818 (igualdad de derechos sucesorios de los hijos).',
  };

  const ideaRaz = {
    id: 'razon-de-areas',
    titulo: 'Triángulos con la misma altura',
    pregunta: '¿Cómo se reparte el área cuando una cerca sale de una esquina?',
    temas: ['Relación entre áreas de triángulos'],
    pieza: GO,
    aprendizaje: 'Triángulos con el mismo vértice y bases en una misma recta tienen igual altura: sus áreas van como sus bases.',
    actividad: 'Correr una cerca que parte un terreno en dos lotes y comparar sus áreas.',
    // Lee: el terreno y la cerca, la altura común y el caso de la misma base. No dice qué pasa con dos cercas seguidas.
    lee: {
      tarjetas: [
        { titulo: 'Un terreno para dos', texto: 'Rosa y Juan heredan un terreno triangular. Una cerca recta va de la esquina A hasta el lindero BC y lo parte en dos lotes: el de Rosa, S₁, y el de Juan, S₂.',
          pieza: GO, dibujo: figO(terreno({ t: 25, s1: 'S₁', s2: 'S₂', alt: 'Un terreno triangular ABC partido por una cerca AD: el lote ABD de Rosa y el lote ADC de Juan.' })) },
        { titulo: 'La misma altura', texto: 'Los dos lotes tienen la esquina A en común, y sus bases, los tramos BD y DC, están en la misma recta. Por eso los dos tienen la misma altura: la distancia de A a esa recta.' },
        { titulo: 'Si la base es la misma', texto: 'También puede pasar al revés: dos triángulos con la misma base y sus vértices a distinta altura. Entonces lo que cambia de uno a otro es la altura, y no la base.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre el pie D de la cerca por el lindero BC. Compara en la lectura las dos áreas con los dos tramos de la base.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GO,
      consigna: 'Rosa y Juan heredan un terreno triangular en Cabanillas. Una cerca desde la esquina A lo parte en dos lotes.',
      mision: { texto: 'Corre la cerca hasta que el lote de Rosa mida el doble que el de Juan.', logrado: v => v.t === 40,
        bien: 'Listo: el tramo de Rosa mide el doble que el de Juan, y su lote también.' },
      voz: 'Corre el pie de la cerca. Compara áreas y tramos.',
      leyenda: [
        { s: S1, t: 'el lote de Rosa, ABD' },
        { s: S2, t: 'el lote de Juan, ADC' },
        { s: dO('m'), t: 'el tramo BD de la base' },
        { s: dI('n'), t: 'el tramo DC de la base' },
      ],
      controles: [{ id: 't', etiqueta: 'D en el lindero', min: 5, max: 55, paso: 5, inicio: 15, unidad: 'm', decimales: 0 }],
      dibujo: v => ({ datos: terrJuego(v.t), estado: {} }),
      arrastres: [{ id: 'pie-d', etiqueta: 'pie D de la cerca', donde: v => enPantalla(terrJuego(v.t), [v.t, 0]),
        mover: (q, v) => ({ t: alPlano(terrJuego(v.t), q)[0] }) }],
      lectura: lecturaTe,
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['El terreno ABC mide 1 200 m².', 'M es el punto medio de BC.', 'N es el punto medio de AB.'],
      voz: 'Ahora son dos cercas, una después de la otra.',
      opciones: [
        { id: 'c', texto: '300 m²', correcta: true },
        { id: 'mitad', texto: '600 m²', error: 'GE-AR2', siFuera: 'Partir en mitades está bien: la primera cerca deja 600 m² en ABM. Pero la segunda vuelve a partir ABM en dos.' },
        { id: 'tercio', texto: '400 m²', error: 'GE6', siFuera: 'Los tres lotes se ven parecidos, pero no miden igual: dos de ellos salen de partir ABM, y el otro es la mitad entera AMC.' },
        { id: 'octavo', texto: '150 m²', error: 'GE-AR3', siFuera: 'Partir a la mitad en cada cerca está bien, pero son solo dos cercas: dos mitades, un cuarto del terreno.' },
      ],
      dibujo: figO(dosCercas({ regiones: [{ puntos: ['B', 'M', 'N'], opacidad: 0.12 }], rotulos: [{ x: 9.5, y: 4, texto: '?' }], alt: 'El terreno ABC con la cerca AM al punto medio de BC y la cerca MN al punto medio de AB; el lote BMN lleva «?».' })),
      revelar: figO(dosCercas({ regiones: [{ puntos: ['A', 'M', 'C'], color: 'i', opacidad: 0.14 }, { puntos: ['B', 'M', 'N'], color: 'o', opacidad: 0.24 }, { puntos: ['N', 'M', 'A'], color: 'o', opacidad: 0.12 }],
        alt: 'El terreno partido: AMC es la mitad, y ABM se parte en BMN y NMA, un cuarto cada uno.' })),
      coincide: 'Coincide: cada cerca a un punto medio parte en dos; BMN es la mitad de la mitad.',
      noCoincide: 'Revisemos: AM deja 600 m² en ABM, y MN parte ABM en dos lotes iguales de 300 m².',
    },
    mira: {
      haz: ['Mira ABM desde la esquina M', 'Compara BMN con el terreno'],
      pieza: GO,
      datos: MIRA2,
      voz: 'Cada cerca a un punto medio parte en dos el triángulo de donde sale.',
      pasos: [
        { estado: { corte: 0 }, texto: 'AM llega al punto medio de BC. ABM y AMC tienen la misma altura desde A y bases iguales: se reparten el terreno por mitades.', ecuacion: junto('1 200 ÷ 2 = 600') },
        { estado: { corte: 1 }, texto: 'Ahora se mira ABM desde la esquina M. MN llega al punto medio de AB, así que BMN y NMA tienen la misma altura desde M y bases iguales.', ecuacion: junto('600 ÷ 2 = 300') },
        { estado: { corte: 1 }, texto: 'BMN es la mitad de la mitad: un cuarto del terreno.', ecuacion: junto(['1 200 · ', frac('1', '4'), ' = 300']) },
      ],
    },
    regla: {
      texto: 'Dos triángulos con el mismo vértice y sus bases en una misma recta tienen la misma altura, así que sus áreas están en la razón de sus bases. Una mediana, que va al punto medio del lado de enfrente, parte el triángulo en dos de igual área. Si tienen la misma base, sus áreas van como sus alturas.',
      ecuacion: [junto([frac(S1, S2), ' = ', frac(dO('m'), dI('n'))]), RL, junto([frac(S1, S2), ' = ', frac(sub(dH('h'), '1'), sub(dH('h'), '2'))])],
      condicion: 'en la primera, S₁ y S₂ comparten el vértice y sus bases m y n están en la misma recta; en la segunda, tienen la misma base, con alturas h₁ y h₂.',
      voz: 'Busca lo que comparten: la altura o la base.',
      dibujo: figO(terreno({ t: 22, m: 'm', n: 'n', s1: 'S₁', s2: 'S₂', alt: 'Un triángulo partido desde un vértice: S₁ sobre el tramo m y S₂ sobre el tramo n, con la misma altura.' })),
    },
    mundo: MUNDO_RAZ,
    resuelve: { pieza: GO, generar: resuelveRaz },
    ahoraTu: {
      pieza: GO,
      voz: 'Mira qué comparten los dos triángulos: la altura o la base.',
      generar(s) { return conCuatro([casoCev, casoTotal, casoMed, casoAlt, casoPunto][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: paralelogramo y rombo =======================
  // Objeto de la primera pantalla: un lote entre dos avenidas paralelas (escena «area», tipo «lote»; dibujo de prueba),
  // con el frente AB sobre una avenida y el fondo DC sobre la otra.
  // Cambia: cuánto se corre el lindero de arriba. · Permanece: la base de 25 m y las avenidas a 16 m. · Progresa: el
  // largo del lado inclinado AD. · Se reserva: los mismos lados con otra altura (la predicción) y el rombo (Mira). · Debe
  // verse: el área sigue en base por altura mida lo que mida el lado inclinado.
  //   par(o): A(0; 0), B(b; 0), C(b + s; h), D(s; h). o.bT, o.hT, o.lT: rótulos de la base, la altura (desde D, con su
  //   pie H) y el lado AD; o.lote: con las avenidas; o.reg, o.segs, o.pts, o.letra, o.vista, o.alto, o.alt.
  function par(o) {
    const b = o.b, h = o.h, s = o.s, pts = Object.assign({ A: [0, 0], B: [b, 0], C: [b + s, h], D: [s, h], H: [s, 0] }, o.pts || {});
    const lados = [], alturas = [], vx = o.vista ? o.vista.x : [Math.min(0, s) - b * 0.12, Math.max(b, b + s) + b * 0.12];
    if (o.bT) lados.push(lado('A', 'B', o.bT, { color: o.bT === '?' ? undefined : 'o', ref: 'D', dist: 9, en: s > 0 && s < b ? (s / b > 0.5 ? s / b / 2 : (1 + s / b) / 2) : 0.5 }));
    if (o.lT) lados.push(lado('A', 'D', o.lT, { ref: 'B' }));
    if (o.hT && s !== 0) alturas.push({ v: 'D', pie: 'H', base: s > 0 ? 'B' : 'A', texto: o.hT, ref: s > 0 ? 'A' : [s - 5, h / 2] });
    if (o.hT && s === 0) lados.push(lado('A', 'D', o.hT, { color: 'h', ref: 'B' }));
    const obj = o.lote ? { tipo: 'lote', caminos: [['~c1', '~c2'], ['~d1', '~d2']] } : o.obj;
    if (o.lote) Object.assign(pts, { '~c1': [vx[0], h], '~c2': [vx[1], h], '~d1': [vx[0], 0], '~d2': [vx[1], 0] });
    return tri({ pts, letra: Object.assign({ H: o.hT && s !== 0 && s !== b ? 'H' : null }, o.letra || {}), poli: ['A', 'B', 'C', 'D'], segs: o.segs, alturas,
      angs: (s === 0 && o.hT ? [{ en: 'A', de: 'B', a: 'D', radio: 8 }] : []).concat(o.angs || []), prolongas: s < 0 ? [['H', 'A']] : [], lados: lados.concat(o.lados || []),
      regiones: [{ puntos: ['A', 'B', 'C', 'D'], opacidad: 0.07 }].concat(o.reg || []), obj, manija: o.manija, rotulos: o.rotulos,
      vista: o.vista || { x: vx, y: [-h * 0.3, h * 1.25] }, alto: o.alto || 200, alt: o.alt });
  }
  const loteJuego = s => par({ b: 25, h: 16, s, bT: 'b = 25 m', hT: 'h = 16 m', lote: true, manija: 'D', vista: { x: [-21, 43], y: [-5, 21] }, alto: 200,
    alt: `Un lote entre dos avenidas paralelas a 16 m: el frente AB mide 25 m y el lindero de arriba está corrido ${f(s)} m${s === 0 ? ': el lote es un rectángulo' : ''}.` });
  const lecturaLote = v => [junto('S = 25 · 16 = 400 m²'), `, con AD de ${ap(Math.hypot(v.s, 16), 'm')}`];

  // Datos de la idea 3.
  const D_PAR = ['Área de un paralelogramo: ', junto(['S = ', dO('b'), ' · ', dH('h')])];
  const D_PALT = 'Altura h del paralelogramo: la distancia a escuadra entre la base y el lado opuesto.';
  const D_ROM = ['Área de un rombo: ', junto(['S = ', frac([d1, ' · ', d2], '2')]), ', con sus diagonales'];
  const D_ROMD = 'Las diagonales de un rombo se cortan a escuadra y se parten por la mitad.';
  const D_PAR2 = [D_PAR, D_PALT];

  // Los 15 ejemplos (cuentas.js, idea 3): 60 cm²; 40 cm²; 120 m²; 18 cm²; 8 cm; 120 cm²; 8 cm; 48 m²; 12 cm; 30 dm²;
  // 50√3 ≈ 86,6 cm² (B); 60 m² (C); 120 cm² (A); 10 cm (E); 80 cm² (D).
  const EJ3 = [];
  const ej3 = (o, alt) => figO(par(Object.assign({ alt, alto: 180 }, o)));
  //   rombo(d1, d2, o): el rombo de diagonales d1 (horizontal) y d2 (vertical), centro O. o.t1, o.t2: rótulos de las
  //   diagonales; o.caja: el rectángulo de las diagonales (desde ese corte); o.lT: rótulo de un lado; o.dx: corrimiento.
  function rombo(D1, D2, o = {}) {
    const x = o.dx || 0, P = { A: [x - D1 / 2, 0], B: [x, -D2 / 2], C: [x + D1 / 2, 0], D: [x, D2 / 2], O: [x, 0] };
    const segs = [['A', 'C', { grosor: 'variable', desde: o.desde || 0 }], ['B', 'D', { grosor: 'variable', desde: o.desde || 0 }]];
    const reg = [];
    if (o.caja !== undefined) { Object.assign(P, { '~k1': [x - D1 / 2, -D2 / 2], '~k2': [x + D1 / 2, -D2 / 2], '~k3': [x + D1 / 2, D2 / 2], '~k4': [x - D1 / 2, D2 / 2] });
      ['~k1', '~k2', '~k3', '~k4'].forEach((k, i, a) => segs.push([k, a[(i + 1) % 4], { grosor: 'fino', discontinua: true, desde: o.caja }])); reg.push({ puntos: ['~k1', '~k2', '~k3', '~k4'], color: 'i', opacidad: 0.06, desde: o.caja }); }
    const lados = [];
    // El rótulo va en la diagonal entera, lejos del cruce: en la mitad OC se leía como si esa mitad midiera la diagonal
    // (cierre, 3 dic).
    if (o.t1) lados.push(lado('A', 'C', o.t1, { ref: 'D', dist: 5, en: 0.8, desde: o.desde || 0 }));
    if (o.t2) lados.push(lado('B', 'D', o.t2, { ref: 'C', dist: 5, en: 0.8, desde: o.desde || 0 }));
    if (o.lT) lados.push(lado('C', 'D', o.lT, { ref: 'O' }));
    return { pts: P, segs, reg, lados, angs: [{ en: 'O', de: 'C', a: 'D', radio: 6, desde: o.desde || 0 }] };
  }
  const figRombo = (D1, D2, o = {}) => { const R = rombo(D1, D2, o); return figO(tri({ pts: R.pts, letra: Object.assign({ O: null }, o.letra || { A: null, B: null, C: null, D: null }), poli: ['A', 'B', 'C', 'D'], segs: R.segs, angs: R.angs,
    lados: R.lados, regiones: [{ puntos: ['A', 'B', 'C', 'D'], opacidad: 0.1 }].concat(R.reg), vista: { x: [-D1 / 2 - D1 * 0.3, D1 / 2 + D1 * 0.3], y: [-D2 / 2 - D2 * 0.32, D2 / 2 + D2 * 0.32] }, alto: o.alto || 180, alt: o.alt })); };
  EJ3.push({ nivel: 1, titulo: 'Base por altura',
    figura: ej3({ b: 12, h: 5, s: 3, bT: '12 cm', hT: '5 cm' }, 'Un paralelogramo de base 12 cm con su altura de 5 cm, a escuadra sobre la base.'),
    enunciado: 'Un paralelogramo tiene base de 12 cm, y la distancia a escuadra entre esa base y el lado de enfrente es de 5 cm. ¿Cuál es su área?',
    datos: D_PAR2,
    solucion: [{ texto: 'La distancia a escuadra entre la base y el lado de enfrente es la altura:', ecuacion: junto(['S = 12 · 5 = ', dF('60 cm²')]) }],
    respuesta: [junto('S = '), dF('60 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'Las diagonales de un rombo',
    figura: figRombo(10, 8, { t1: '10 cm', t2: '8 cm', alt: 'Un rombo con sus diagonales de 10 cm y 8 cm, que se cortan a escuadra.' }),
    enunciado: 'Las diagonales de un rombo miden 10 cm y 8 cm. ¿Cuál es su área?',
    datos: [D_ROM],
    solucion: [{ texto: 'El rombo es la mitad del rectángulo que forman sus diagonales:', ecuacion: junto(['S = 10 · 8 ÷ 2 = ', dF('40 cm²')]) }],
    respuesta: [junto('S = '), dF('40 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'El lado inclinado sobra',
    figura: ej3({ b: 15, h: 8, s: 6, bT: '15 m', hT: '8 m', lT: '10 m' }, 'Un paralelogramo de base 15 m, lado inclinado de 10 m y altura de 8 m.'),
    enunciado: 'Un terreno con forma de paralelogramo tiene un frente de 15 m y un costado inclinado de 10 m. La distancia a escuadra entre el frente y el fondo es de 8 m. ¿Cuál es su área?',
    datos: D_PAR2,
    solucion: [{ texto: 'El costado de 10 m está inclinado: no es la altura. La altura es la de 8 m:', ecuacion: junto(['S = 15 · 8 = ', dF('120 m²')]) }],
    respuesta: [junto('S = '), dF('120 m²')] });
  EJ3.push({ nivel: 1, titulo: 'Un cuadrado visto como rombo',
    figura: figRombo(6, 6, { t1: '6 cm', alt: 'Un cuadrado girado, con sus diagonales iguales de 6 cm.' }),
    enunciado: 'Una loseta cuadrada, girada como rombo, tiene su diagonal de 6 cm. ¿Cuál es su área?',
    datos: [D_ROM, 'Un cuadrado es un rombo con sus dos diagonales iguales.'],
    solucion: [{ texto: 'Sus dos diagonales miden 6 cm:', ecuacion: junto(['S = 6 · 6 ÷ 2 = ', dF('18 cm²')]) }],
    respuesta: [junto('S = '), dF('18 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'La altura desde el área',
    enunciado: 'Un paralelogramo mide 72 cm² y su base, 9 cm. ¿Cuánto mide la altura sobre esa base?',
    datos: [D_PAR],
    solucion: [{ texto: 'Base por altura es el área; la altura es lo que, por 9, da 72:', ecuacion: junto(['h = 72 ÷ 9 = ', dF('8 cm')]) }],
    respuesta: [junto('h = '), dF('8 cm')] });

  EJ3.push({ nivel: 2, titulo: 'Rombo con lado y diagonal',
    figura: figRombo(24, 10, { t1: '24 cm', lT: '13 cm', alt: 'Un rombo de lado 13 cm con su diagonal mayor de 24 cm; la otra diagonal no tiene medida.' }),
    enunciado: 'Un rombo tiene lados de 13 cm y una diagonal de 24 cm. ¿Cuál es su área?',
    datos: [D_ROM, D_ROMD, D_PIT],
    solucion: [{ texto: 'Las diagonales se cortan a escuadra y por la mitad: un lado, media diagonal de 12 cm y la otra media diagonal forman un triángulo rectángulo:', ecuacion: junto(['x² = 13² − 12² = 25', FL, 'x = 5']) },
      { texto: 'La otra diagonal mide el doble, 10 cm:', ecuacion: junto(['S = 24 · 10 ÷ 2 = ', dF('120 cm²')]) }],
    respuesta: [junto('S = '), dF('120 cm²')] });
  EJ3.push({ nivel: 2, titulo: 'La altura sobre el otro lado',
    figura: ej3({ b: 10, h: 4.8, s: 3.6, bT: '10 cm', hT: '4,8 cm', lT: '6 cm' }, 'Un paralelogramo de lados 10 cm y 6 cm, con la altura de 4,8 cm sobre el lado de 10 cm.'),
    enunciado: 'Un paralelogramo tiene lados de 10 cm y 6 cm. Su altura sobre el lado de 10 cm mide 4,8 cm. ¿Cuánto mide su altura sobre el lado de 6 cm?',
    datos: [D_PAR, 'Cualquier lado sirve de base, con la altura que le cae a escuadra.'],
    solucion: [{ texto: 'Con la base de 10 cm, el área es:', ecuacion: junto('S = 10 · 4,8 = 48') },
      { texto: 'La misma área con la base de 6 cm:', ecuacion: junto(['6 · h = 48', FL, 'h = ', dF('8 cm')]) }],
    respuesta: [junto('h = '), dF('8 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Un ángulo de 30°',
    figura: ej3({ b: 12, h: 4, s: 4 * Math.sqrt(3), bT: '12 m', lT: '8 m', angs: [{ en: 'A', de: 'B', a: 'D', texto: '30°', radio: 22 }] }, 'Un paralelogramo de lados 12 m y 8 m con un ángulo de 30° en A.'),
    enunciado: 'Un paralelogramo tiene lados de 12 m y 8 m, y el ángulo entre ellos mide 30°. ¿Cuál es su área?',
    datos: [D_PAR, D_PALT, D_30],
    solucion: [{ texto: 'La altura desde D cae sobre la base de 12 m y forma un triángulo rectángulo con 30° en A. Es el cateto opuesto a 30°:', ecuacion: junto('h = 8 ÷ 2 = 4') },
      { texto: 'Con la base y la altura:', ecuacion: junto(['S = 12 · 4 = ', dF('48 m²')]) }],
    respuesta: [junto('S = '), dF('48 m²')] });
  EJ3.push({ nivel: 2, titulo: 'La diagonal que falta',
    enunciado: 'Un rombo mide 96 cm² y una de sus diagonales mide 16 cm. ¿Cuánto mide la otra diagonal?',
    datos: [D_ROM],
    solucion: [{ texto: 'El producto de las diagonales es el doble del área:', ecuacion: junto('16 · x = 2 · 96 = 192') },
      { texto: 'La otra diagonal es lo que, por 16, da 192:', ecuacion: junto(['x = 192 ÷ 16 = ', dF('12 cm')]) }],
    respuesta: [junto('x = '), dF('12 cm')] });
  EJ3.push({ nivel: 2, titulo: 'El marco que se tuerce',
    figura: ej3({ b: 10, h: 3, s: Math.sqrt(27), bT: '10 dm', lT: '6 dm', hT: '3 dm' }, 'Un marco de 10 dm por 6 dm torcido como paralelogramo: el lado de arriba quedó a 3 dm del de abajo.'),
    enunciado: 'Un marco de 10 dm por 6 dm se tuerce: sus lados siguen midiendo lo mismo, pero el de arriba queda a 3 dm del de abajo. ¿Cuánta área pierde por dentro?',
    datos: [D_PAR, 'Área de un rectángulo: base por altura.'],
    solucion: [{ texto: 'Antes era un rectángulo, y ahora es un paralelogramo de base 10 dm y altura 3 dm:', ecuacion: junto(['10 · 6 = 60', Y, '10 · 3 = 30']) },
      { texto: 'La diferencia es lo que pierde:', ecuacion: junto(['60 − 30 = ', dF('30 dm²')]) }],
    respuesta: [dF('30 dm²')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: B, C, A, E, D).
  EJ3.push({ nivel: 3, titulo: 'Un rombo con 60°',
    figura: figRombo(10 * Math.sqrt(3), 10, { lT: '10 cm', alt: 'Un rombo de lado 10 cm con un ángulo de 60°, con sus dos diagonales.' }),
    enunciado: 'Un rombo tiene lados de 10 cm y uno de sus ángulos mide 60°. ¿Cuál es su área?',
    alternativas: ['100 cm²', '≈ 86,6 cm²', '50 cm²', '≈ 173,2 cm²', '≈ 43,3 cm²'],
    datos: [D_ROM, D_ROMD, 'Un triángulo con dos lados iguales y 60° entre ellos es equilátero.', D_PIT, '√3 ≈ 1,732'],
    solucion: [{ texto: 'La diagonal que une los dos vértices vecinos al ángulo de 60° forma un triángulo equilátero con dos lados: mide 10 cm. Su mitad, 5 cm, y un lado dan la otra media diagonal:', ecuacion: junto(['x² = 10² − 5² = 75', FL, 'x = 5√3']) },
      { texto: 'La otra diagonal mide 10√3, y el área:', ecuacion: junto(['S = 10 · 10√3 ÷ 2 = 50√3 ≈ ', dF('86,6 cm²')]) },
      { texto: '100 cm² toma los lados como base y altura; 50 cm² es base por la mitad del lado; ≈ 173,2 cm² no divide entre 2; ≈ 43,3 cm² es un solo triángulo equilátero.' }],
    respuesta: [junto('S = 50√3 ≈ '), dF('86,6 cm²')] });
  EJ3.push({ nivel: 3, titulo: 'Una diagonal a escuadra',
    figura: ej3({ b: 5, h: 12, s: 5, bT: '5 m', lT: '13 m', segs: [['B', 'D', { grosor: 'contorno' }]], angs: [{ en: 'B', de: 'A', a: 'D', radio: 8 }] }, 'Un paralelogramo ABCD con AB de 5 m y AD de 13 m; la diagonal BD cae a escuadra sobre AB.'),
    enunciado: 'En el paralelogramo ABCD, AB = 5 m y AD = 13 m, y la diagonal BD es perpendicular a AB. ¿Cuál es el área de ABCD?',
    alternativas: ['65 m²', '30 m²', '60 m²', '78 m²', '120 m²'],
    datos: [D_PAR, D_PALT, D_PIT],
    solucion: [{ texto: 'El triángulo ABD es rectángulo en B, con hipotenusa AD:', ecuacion: junto(['BD² = 13² − 5² = 144', FL, 'BD = 12']) },
      { texto: 'BD cae a escuadra sobre AB y llega al lado de enfrente: es la altura sobre la base AB:', ecuacion: junto(['S = 5 · 12 = ', dF('60 m²')]) },
      { texto: '65 m² usa el lado inclinado AD como altura; 30 m² es solo el triángulo ABD; 78 m² multiplica 13 por la mitad de 12; 120 m² duplica el área.' }],
    respuesta: [junto('S = '), dF('60 m²')] });
  EJ3.push({ nivel: 3, titulo: 'Rombo por su perímetro',
    enunciado: 'Un rombo tiene 52 cm de perímetro y una de sus diagonales mide 10 cm. ¿Cuál es su área?',
    alternativas: ['120 cm²', '240 cm²', '130 cm²', '60 cm²', '169 cm²'],
    datos: [D_ROM, D_ROMD, D_PIT, 'El rombo tiene sus cuatro lados iguales.'],
    solucion: [{ texto: 'Cada lado mide la cuarta parte del perímetro, y con media diagonal sale la otra media diagonal:', ecuacion: junto(['52 ÷ 4 = 13', FL, 'x² = 13² − 5² = 144', FL, 'x = 12']) },
      { texto: 'La otra diagonal mide 24 cm:', ecuacion: junto(['S = 10 · 24 ÷ 2 = ', dF('120 cm²')]) },
      { texto: '240 cm² no divide entre 2; 130 cm² toma el lado como altura sobre la diagonal; 60 cm² usa la media diagonal; 169 cm² es el cuadrado de lado 13.' }],
    respuesta: [junto('S = '), dF('120 cm²')] });
  EJ3.push({ nivel: 3, titulo: 'De una altura a la otra',
    figura: ej3({ b: 15, h: 6, s: Math.sqrt(45), bT: '15 cm', lT: '9 cm', hT: '6 cm' }, 'Un paralelogramo de lados 15 cm y 9 cm, con la altura de 6 cm sobre el lado de 15 cm.'),
    enunciado: 'Un paralelogramo tiene lados de 15 cm y 9 cm, y su altura sobre el lado de 15 cm mide 6 cm. ¿Cuánto mide la distancia entre los lados de 9 cm?',
    alternativas: ['6 cm', '3,6 cm', '5 cm', '90 cm', '10 cm'],
    datos: [D_PAR, 'Cualquier lado sirve de base, con la altura que le cae a escuadra.'],
    solucion: [{ texto: 'El área con la base de 15 cm:', ecuacion: junto('S = 15 · 6 = 90') },
      { texto: 'La distancia entre los lados de 9 cm es la altura sobre esa base:', ecuacion: junto(['9 · h = 90', FL, 'h = ', dF('10 cm')]) },
      { texto: '6 cm copia la otra altura; 3,6 cm pone 9 por 6 entre 15, al revés; 5 cm divide 90 entre 2 y entre 9; 90 cm es el área.' }],
    respuesta: [junto('h = '), dF('10 cm')] });
  EJ3.push({ nivel: 3, titulo: 'La loseta que se aplasta',
    figura: ej3({ b: 20, h: 16, s: 12, bT: '20 cm', lT: '20 cm', hT: '16 cm' }, 'Una loseta de lado 20 cm aplastada como rombo: el lado de arriba quedó a 16 cm del de abajo.'),
    enunciado: 'Una loseta flexible es un cuadrado de 20 cm de lado. Se aplasta hasta quedar como rombo, con el lado de arriba a 16 cm del de abajo. ¿Cuánta área perdió?',
    alternativas: ['0 cm²', '400 cm²', '320 cm²', '80 cm²', '40 cm²'],
    datos: [D_PAR, D_PALT],
    solucion: [{ texto: 'Antes medía 20 por 20; aplastada, el rombo es un paralelogramo de base 20 cm y altura 16 cm:', ecuacion: junto(['20 · 20 = 400', Y, '20 · 16 = 320']) },
      { texto: 'Perdió la diferencia:', ecuacion: junto(['400 − 320 = ', dF('80 cm²')]) },
      { texto: '0 cm² cree que los mismos lados dan la misma área; 400 cm² y 320 cm² son las áreas, no lo que perdió; 40 cm² divide entre 2 de más.' }],
    respuesta: [dF('80 cm²')] });

  // ---------- Predice de la idea 3 ----------
  const PRED3 = 'Un marco de 8 dm por 5 dm se tuerce: sus lados siguen midiendo 8 dm y 5 dm, pero el lado de arriba queda a 4 dm del de abajo. ¿Cuál es ahora su área?';
  const marco = (o = {}) => par(Object.assign({ b: 8, h: 4, s: 3, bT: '8 dm', lT: '5 dm', obj: { tipo: 'marco', marco: ['A', 'B', 'C', 'D'] }, vista: { x: [-1.5, 12.5], y: [-1.8, 5.6] }, alto: 200 }, o));
  const MIRA3 = par({ b: 8, h: 4, s: 3, bT: '8 dm', hT: '4 dm', obj: { tipo: 'marco', marco: ['A', 'B', 'C', 'D'] }, vista: { x: [-1.5, 12.5], y: [-8.4, 5.4] }, alto: 330,
    pts: Object.assign({ K: [11, 0] }, Object.fromEntries(Object.entries(rombo(6, 4, { dx: 5.5, caja: 4 }).pts).map(([k, p]) => [`r${k}`, [p[0], p[1] - 5.8]]))),
    letra: { K: null, rA: null, rB: null, rC: null, rD: null, rO: null, 'r~k1': null, 'r~k2': null, 'r~k3': null, 'r~k4': null },
    segs: [['C', 'K', { grosor: 'fino', discontinua: true, desde: 1 }], ['B', 'K', { grosor: 'fino', discontinua: true, desde: 1 }],
      ['rA', 'rB', { grosor: 'contorno', desde: 3 }], ['rB', 'rC', { grosor: 'contorno', desde: 3 }], ['rC', 'rD', { grosor: 'contorno', desde: 3 }], ['rD', 'rA', { grosor: 'contorno', desde: 3 }],
      ['rA', 'rC', { grosor: 'variable', desde: 3 }], ['rB', 'rD', { grosor: 'variable', desde: 3 }],
      ['r~k1', 'r~k2', { grosor: 'fino', discontinua: true, desde: 4 }], ['r~k2', 'r~k3', { grosor: 'fino', discontinua: true, desde: 4 }], ['r~k3', 'r~k4', { grosor: 'fino', discontinua: true, desde: 4 }], ['r~k4', 'r~k1', { grosor: 'fino', discontinua: true, desde: 4 }]],
    reg: [{ puntos: ['A', 'H', 'D'], color: 'o', opacidad: 0.25, desde: 1, hasta: 1 }, { puntos: ['B', 'K', 'C'], color: 'o', opacidad: 0.25, desde: 1 }, { puntos: ['H', 'K', 'C', 'D'], color: 'i', opacidad: 0.14, desde: 2 },
      { puntos: ['rA', 'rB', 'rC', 'rD'], opacidad: 0.12, desde: 3 }],
    lados: [lado('rA', 'rC', '6 dm', { ref: 'rD', dist: 5, en: 0.8, desde: 3 }), lado('rB', 'rD', '4 dm', { ref: 'rC', dist: 5, en: 0.8, desde: 3 })],
    alt: 'El marco torcido: el triángulo de un costado se corta y se pega en el otro, y queda un rectángulo de 8 dm por 4 dm. A la derecha, un rombo de diagonales 6 dm y 4 dm dentro del rectángulo de sus diagonales.' });

  // «Así se resuelve» (tres tipos, otro contexto que «Ahora tú»): el lado y 30°, el rombo con lado y diagonal, y la otra
  // altura.
  const ROMBOS = [[3, 4, 5], [5, 12, 13], [8, 6, 10], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [12, 5, 13], [6, 8, 10], [4, 3, 5], [16, 12, 20]];
  function resuelvePar(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const b = 2 * r.ent(3, 9), a = r.ent(Math.max(6, b - 4), Math.min(20, 2 * b)), S = a * b / 2;   // ni tan chato que no quepan sus rótulos (cierre)
      return {
        enunciado: `Un estacionamiento tiene forma de paralelogramo, con lados de ${m_(a)} y ${m_(b)} y un ángulo de 30° entre ellos. ¿Cuál es su área?`,
        datos: [D_PAR, D_PALT, D_30],
        dibujo: figO(par({ b: a, h: b / 2, s: b / 2 * Math.sqrt(3), bT: m_(a), lT: m_(b), hT: '?', letra: { H: null }, vista: { x: [-a * 0.4, a + b / 2 * Math.sqrt(3) + a * 0.12], y: [-b / 2 * 0.6, b / 2 * 1.25] }, angs: [{ en: 'A', de: 'B', a: 'D', texto: '30°', radio: 22, sector: [190, 250] }], alt: `Un paralelogramo de lados ${m_(a)} y ${m_(b)} con 30° en A; la altura desde D lleva «?».` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área S del estacionamiento.' },
          { tipo: 'datos', texto: `Lados de ${m_(a)} y ${m_(b)}, con 30° entre ellos. La altura no está escrita.` },
          { tipo: 'regla', texto: 'El área es base por altura. Con 30°, la altura desde D es el cateto opuesto a 30° de un triángulo rectángulo cuya hipotenusa es el lado inclinado.', ecuacion: junto(['S = ', dO('b'), ' · ', dH('h')]) },
          { tipo: 'cuentas', texto: 'La altura es la mitad del lado inclinado, y la base es el otro lado:', ecuacion: junto([`h = ${b} ÷ 2 = ${b / 2}`, FL, `S = ${a} · ${b / 2} = `, dF(m2(S))]) },
          { tipo: 'sentido', texto: `Con los lados como base y altura saldría ${m2(a * b)}, el doble: el lado inclinado no cae a escuadra.` },
        ],
        respuesta: [junto('S = '), dF(m2(S))],
      };
    }
    if (t === 1) {
      const [p, q, L] = r.de(ROMBOS.slice(0, 6)), u = r.de([1, 2]), D1 = 2 * p * u, D2 = 2 * q * u, LL = L * u, S = D1 * D2 / 2;
      return {
        enunciado: `Un vitral con forma de rombo tiene lados de ${cm(LL)} y su diagonal mayor mide ${cm(D1)}. ¿Cuánto vidrio tiene?`,
        datos: [D_ROM, D_ROMD, D_PIT],
        dibujo: figRombo(D1, D2, { t1: cm(D1), lT: cm(LL), alt: `Un rombo de lado ${cm(LL)} con su diagonal de ${cm(D1)}; la otra diagonal no tiene medida.` }),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área del rombo, el vidrio del vitral.' },
          { tipo: 'datos', texto: `Lado de ${cm(LL)} y una diagonal de ${cm(D1)}; falta la otra diagonal.` },
          { tipo: 'regla', texto: 'Las diagonales del rombo se cortan a escuadra y por la mitad: un lado y las dos medias diagonales forman un triángulo rectángulo.', ecuacion: junto(['S = ', frac([d1, ' · ', d2], '2')]) },
          { tipo: 'cuentas', texto: 'La otra media diagonal, con Pitágoras, y después el área:', ecuacion: junto([`x² = ${LL}² − ${D1 / 2}² = ${(D2 / 2) ** 2}`, FL, `x = ${D2 / 2}`, FL, `S = ${D1} · ${D2} ÷ 2 = `, dF(cm2(S))]) },
          { tipo: 'sentido', texto: `El rombo cabe en un rectángulo de ${f(D1)} por ${f(D2)}, de ${cm2(D1 * D2)}, y ocupa justo la mitad.` },
        ],
        respuesta: [junto('S = '), dF(cm2(S))],
      };
    }
    const [p, h, L] = r.de(ROMBOS.slice(6)), b = L + r.ent(2, 10), S = b * h;
    return {
      enunciado: `Un lote con forma de paralelogramo tiene lados de ${m_(b)} y ${m_(L)}. La distancia entre los lados de ${m_(b)} es de ${m_(h)}. ¿Cuál es la distancia entre los lados de ${m_(L)}?`,
      datos: [D_PAR, 'Cualquier lado sirve de base, con la altura que le cae a escuadra.'],
      dibujo: figO(par({ b, h, s: p, bT: m_(b), lT: m_(L), hT: m_(h), alt: `Un paralelogramo de lados ${m_(b)} y ${m_(L)}, con la altura de ${m_(h)} sobre el lado de ${m_(b)}.` + NO_ESC })),
      pasos: [
        { tipo: 'pide', texto: `Piden la altura sobre el lado de ${m_(L)}.` },
        { tipo: 'datos', texto: `Con la base de ${m_(b)}, la altura es de ${m_(h)}.` },
        { tipo: 'regla', texto: 'El área no cambia con la base que se elija: cada lado por su altura da el área.', ecuacion: junto(['S = ', dO('b'), ' · ', dH('h')]) },
        { tipo: 'cuentas', texto: 'El área, y después la otra altura:', ecuacion: junto([`S = ${b} · ${h} = ${S}`, FL, `h = ${S} ÷ ${L}`, ig(S / L), dF(m_(r2(S / L)))]) },
        { tipo: 'sentido', texto: `La altura nueva no pasa de ${m_(b)}, el lado inclinado que llega a esa base.` },
      ],
      respuesta: [junto(`h${ig(S / L)}`), dF(m_(r2(S / L)))],
    };
  }
  // «Ahora tú» de la idea 3. Tipos: el paralelogramo con su lado inclinado a la vista, el rombo por sus diagonales, la
  // otra altura, el ángulo de 30° y el rombo con lado y diagonal (examen).
  function casoPar(r) {
    const [p, h, L] = r.de(TER_AHORA), b = r.ent(6, 30), S = b * h;
    return { pregunta: `Un paralelogramo tiene base de ${cm(b)} y lados inclinados de ${cm(L)}. La distancia a escuadra entre la base y el lado de enfrente es ${cm(h)}. ¿Cuál es su área?`,
      datos: D_PAR2,
      opciones: ops(S, [
        { id: 'lado', valor: b * L, error: 'GE5', siFuera: `Base por altura está bien, pero el lado de ${cm(L)} está inclinado: la altura es la distancia a escuadra, ${cm(h)}.` },
        { id: 'mitad', valor: b * h / 2, error: 'GE-AR4', siFuera: 'La base y la altura están bien, pero el paralelogramo no se divide entre 2: es el triángulo el que es la mitad.' },
        { id: 'per', valor: 2 * (b + L), error: 'GE4', siFuera: `${cm(2 * (b + L))} es lo que mide el borde, el perímetro. El área es lo que cubre por dentro.` },
      ], cm2),
      solucion: { texto: 'Base por la altura a escuadra; el lado inclinado no entra.', ecuacion: junto([`S = ${b} · ${h} = `, dF(cm2(S))]) } };
  }
  function casoRomD(r) {
    const [p, q, L] = r.de(ROMBOS), u = r.de([1, 2, 3]), D1 = 2 * p * u, D2 = 2 * q * u, S = D1 * D2 / 2;
    return { pregunta: `Las diagonales de un rombo miden ${m_(D1)} y ${m_(D2)}. ¿Cuál es su área?`,
      datos: [D_ROM],
      opciones: ops(S, [
        { id: 'prod', valor: D1 * D2, error: 'GE-AR4', siFuera: 'El producto de las diagonales está bien, pero es el rectángulo que encierra al rombo: el rombo es la mitad.' },
        { id: 'cuarto', valor: D1 * D2 / 4, error: 'GE-AR6', siFuera: 'Partir en triángulos está bien, pero así sale la mitad del rombo: son cuatro triángulos, no dos.' },
        { id: 'lado', valor: (L * u) ** 2, error: 'GE-AR5', siFuera: `${m2((L * u) ** 2)} es el lado al cuadrado: sería un cuadrado, con lados a escuadra. Los lados del rombo no lo están.` },
      ], m2),
      solucion: { texto: 'El rombo es la mitad del rectángulo de sus diagonales.', ecuacion: junto([`S = ${D1} · ${D2} ÷ 2 = `, dF(m2(S))]) } };
  }
  function casoParAlt(r) {
    const [p, h, L] = r.de(TER_AHORA), b = L + r.ent(1, 12), S = b * h, hb = S / L;
    return { pregunta: `Un paralelogramo tiene lados de ${cm(b)} y ${cm(L)}, y su altura sobre el lado de ${cm(b)} mide ${cm(h)}. ¿Cuánto mide su altura sobre el lado de ${cm(L)}?`,
      datos: [D_PAR, 'Cualquier lado sirve de base, con la altura que le cae a escuadra.'],
      opciones: ops(hb, [
        { id: 'igual', valor: h, error: 'GE-AR8', siFuera: `${cm(h)} es la altura sobre el otro lado. Cada lado tiene su altura, y las dos dan la misma área.` },
        { id: 'doble', valor: 2 * S / L, error: 'GE-AR4', siFuera: 'Dividir el área entre el lado está bien, pero el paralelogramo no es un triángulo: su área es lado por altura, sin el «entre 2».' },
        { id: 'reves', valor: L * h / b, error: 'GE-AR9', siFuera: 'Usar los dos lados está bien, pero al revés: el lado más corto tiene la altura más larga.' },
        { id: 'mitad', valor: S / (2 * L), error: 'GE-AR4', siFuera: 'El paralelogramo no lleva el «entre 2» del triángulo: lado por altura es el área entera.' },
      ], x => ap(x, 'cm')),
      solucion: { texto: 'Los dos productos de lado por altura dan la misma área.', ecuacion: junto([`${L} · h = ${b} · ${h}`, FL, 'h', ig(hb), dF(cm(r2(hb)))]) } };
  }
  function casoPar30(r) {
    const a = r.ent(5, 25), b = 2 * r.ent(2, 12), S = a * b / 2;
    return { pregunta: `Un paralelogramo tiene lados de ${m_(a)} y ${m_(b)}, con un ángulo de 30° entre ellos. ¿Cuál es su área?`,
      datos: [D_PAR, D_PALT, D_30],
      opciones: ops(S, [
        { id: 'lados', valor: a * b, error: 'GE5', siFuera: 'Multiplicar dos lados da el área solo si forman ángulo recto. Con 30°, la altura es la mitad del lado inclinado.' },
        { id: 'cuarto', valor: a * b / 4, error: 'GE-AR4', siFuera: `La altura de ${m_(b / 2)} está bien, pero el paralelogramo no se divide entre 2.` },
        { id: 'equi', valor: a * b * Math.sqrt(3) / 2, error: 'GE-AR11', siFuera: 'Eso usa la altura de un triángulo equilátero, de 60°. Con 30°, la altura es justo la mitad del lado inclinado.' },
      ], fm2),
      solucion: { texto: 'La altura es el cateto opuesto a 30°: la mitad del lado inclinado.', ecuacion: junto([`h = ${b / 2}`, FL, `S = ${a} · ${b / 2} = `, dF(m2(S))]) } };
  }
  function casoRomL(r) {
    const [p, q, L] = r.de(ROMBOS), u = r.de([1, 2]), D1 = 2 * p * u, D2 = 2 * q * u, LL = L * u, S = D1 * D2 / 2;
    return { pregunta: `Un rombo tiene lados de ${cm(LL)} y una diagonal de ${cm(D1)}. ¿Cuál es su área?`,
      datos: [D_ROM, D_ROMD, D_PIT],
      opciones: ops(S, [
        { id: 'lado', valor: LL * D1 / 2, error: 'GE7', siFuera: 'Usar la diagonal está bien, pero la otra no es el lado: el lado va inclinado. Sale de Pitágoras con las medias diagonales.' },
        { id: 'prod', valor: D1 * D2, error: 'GE-AR4', siFuera: `La otra diagonal, de ${cm(D2)}, está bien hallada; falta dividir entre 2.` },
        { id: 'media', valor: D1 * D2 / 4, error: 'GE-AR6', siFuera: `Pitágoras da media diagonal, ${cm(D2 / 2)}: la diagonal entera es el doble.` },
      ], cm2),
      solucion: { texto: 'Pitágoras da media diagonal; con las dos diagonales, el área.', ecuacion: junto([`(d ÷ 2)² = ${LL}² − ${D1 / 2}²`, FL, `S = ${D1} · ${D2} ÷ 2 = `, dF(cm2(S))]) } };
  }

  // ======================= En el mundo: la caja de cartón que viaja plana (idea 3) =======================
  // FEFCO, International Fibreboard Case Code: el estilo 0201 (caja de solapas, la más común) es un tubo de cuatro
  // paredes con dobleces en las esquinas; ASTM D5118 lo describe entregado plano («knocked down») al que lo arma, lo
  // llena y lo cierra. La regla lo explica: la boca del tubo es un paralelogramo de lados fijos cuya altura baja hasta
  // cero. Reemplaza a Cavalieri en el cierre (3 dic): era historia, no una consecuencia. Números propios (40 cm y
  // 30 cm), no los del juego (25 m y 16 m) ni los de Predice (8 dm y 5 dm).
  const CAJA = { A: [11, 0], B: [19, 0], C: [19 + 4.47, 4], D: [15.47, 4], H: [15.47, 0], E: [0, 0], F: [8, 0], G: [8, 6], K: [0, 6] };
  const MUNDO_PAR = {
    hecho: 'Las cajas de cartón viajan planas desde la fábrica',
    parrafos: [
      'Las cajas de cartón corrugado salen de la fábrica dobladas y planas, y se arman recién donde se llenan. La más común, la caja de solapas, es un tubo de cuatro paredes con dobleces en las esquinas.',
      ['Vista desde arriba, la boca de ese tubo es un paralelogramo. Al empujarla de costado, sus paredes no cambian de largo, pero la distancia a escuadra entre dos paredes opuestas se achica:',
        { linea: junto(['S = ', dO('b'), ' · ', dH('h')]) },
        'Cuando esa distancia llega a cero, la boca ya no encierra nada y la caja queda plana, lista para apilarse con otras.'],
    ],
    figura: figO(fg({ pts: CAJA, letra: { A: null, B: null, C: null, D: null, H: null, E: null, F: null, G: null, K: null },
      segs: [['E', 'F'], ['F', 'G'], ['G', 'K'], ['K', 'E']].map(x => [x[0], x[1], { grosor: 'contorno' }])
        .concat([['A', 'B', { color: 'o', grosor: 'variable' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }], ['D', 'H', { color: 'h', grosor: 'variable' }]]),
      angs: [{ en: 'H', de: 'B', a: 'D', radio: 7 }],
      lados: [lado('A', 'B', 'b', { color: 'o', ref: 'D', dist: 6, en: 0.7 }), lado('D', 'H', 'h', { color: 'h', ref: 'A', dist: 4 })],
      regiones: [{ puntos: ['E', 'F', 'G', 'K'], opacidad: 0.1 }, { puntos: ['A', 'B', 'C', 'D'], opacidad: 0.1 }],
      obj: { tipo: 'marco', marco: ['A', 'B', 'C', 'D'] }, vista: { x: [-1, 24.5], y: [-2, 7.2] }, alto: 160,
      alt: 'La boca de una caja de cartón vista desde arriba: a la izquierda, armada, un rectángulo; a la derecha, empujada de costado, un paralelogramo con las mismas paredes, su base b y su altura h, más baja.' })),
    pregunta: {
      texto: 'Una caja tiene una boca de 40 cm por 30 cm. Al aplastarla, sus paredes no cambian de largo. ¿Por qué al final la boca ya no encierra nada?',
      opciones: [
        { id: 'c', texto: 'La distancia entre dos paredes opuestas llega a cero', correcta: true },
        { id: 'encoge', texto: 'Sus paredes se encogen al doblarse', error: 'GE5',
          siFuera: 'Es cierto que la caja cambia de forma, pero cada pared sigue midiendo lo mismo: lo que baja es la distancia a escuadra entre dos paredes opuestas.' },
        { id: 'borde', texto: 'El borde de la boca llega a cero', error: 'GE4',
          siFuera: 'Pensar en el borde es natural, pero el borde mide 140 cm todo el tiempo: es el perímetro. Lo que llega a cero es la altura, y con ella el área.' },
        { id: 'forma', texto: 'Deja de ser rectángulo, y su área ya no se mide', error: 'GE-AR5',
          siFuera: 'Es cierto que deja de ser rectángulo, pero un paralelogramo sí tiene área: base por altura, y esa altura baja hasta cero.' },
      ],
      porque: 'El área de la boca es una pared de base por la distancia a escuadra hasta la pared de enfrente. Al aplastar la caja, esa distancia baja hasta cero, y el área también.',
    },
    fuente: 'FEFCO, International Fibreboard Case Code, estilo 0201 (caja de solapas); ASTM D5118 (cajas entregadas planas).',
  };

  const ideaPar = {
    id: 'paralelogramos-y-rombos',
    titulo: 'Paralelogramo y rombo',
    pregunta: '¿Por qué un marco torcido encierra menos aunque sus lados no cambien?',
    temas: ['Área de paralelogramos y rombos'],
    pieza: GO,
    aprendizaje: 'El paralelogramo mide base por su altura a escuadra, no por el lado inclinado; el rombo es la mitad del rectángulo de sus diagonales.',
    actividad: 'Correr el fondo de un lote entre dos avenidas y mirar su área.',
    // Lee: el lote entre avenidas, la altura del paralelogramo y qué mirar. No dice qué pasa al torcer un marco.
    lee: {
      tarjetas: [
        { titulo: 'Un lote entre dos avenidas', texto: 'Este lote está entre dos avenidas paralelas. Su frente AB da a una avenida y su fondo DC, a la otra. Como frente y fondo son paralelos, y los costados también, el lote es un paralelogramo.',
          pieza: GO, dibujo: figO(par({ b: 25, h: 16, s: 10, bT: '25 m', lote: true, vista: { x: [-13, 43], y: [-5, 21] }, alt: 'Un lote con forma de paralelogramo entre dos avenidas paralelas; su frente AB mide 25 m.' })) },
        { titulo: 'La altura del paralelogramo', texto: 'En un paralelogramo, la altura es la distancia a escuadra entre la base y el lado de enfrente. Aquí es la distancia entre las dos avenidas, y no el largo del costado.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre el lindero de arriba por la avenida. Mira cómo cambia el largo del costado AD, y fíjate qué dice la lectura del área.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GO,
      consigna: 'Un lote de Juliaca está entre dos avenidas paralelas a 16 m; su frente AB mide 25 m.',
      mision: { texto: 'Corre el lindero de arriba hasta que el lote sea un rectángulo.', logrado: v => v.s === 0,
        bien: 'Listo: el costado AD cae a escuadra y es la altura, de 16 m.' },
      voz: 'Corre el fondo del lote. Mira el costado y el área.',
      leyenda: [
        { s: 'A, B, C, D', t: 'las esquinas del lote' },
        { s: dO('b'), t: 'la base: el frente AB' },
        { s: dH('h'), t: 'la altura: entre las dos avenidas' },
        { s: 'S', t: 'el área del lote' },
      ],
      controles: [{ id: 's', etiqueta: 'fondo corrido', min: -10, max: 15, paso: 5, inicio: 10, unidad: 'm', decimales: 0 }],
      dibujo: v => ({ datos: loteJuego(v.s), estado: {} }),
      arrastres: [{ id: 'esquina-d', etiqueta: 'esquina D', donde: v => enPantalla(loteJuego(v.s), [v.s, 16]), mover: (q, v) => ({ s: alPlano(loteJuego(v.s), q)[0] }) }],
      lectura: lecturaLote,
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['El marco mide 8 dm por 5 dm.', 'Torcido, sus lados siguen midiendo 8 dm y 5 dm.', 'El lado de arriba queda a 4 dm del de abajo.'],
      voz: 'En el juego cambiaba el costado. Aquí el costado no cambia.',
      opciones: [
        { id: 'c', texto: '32 dm²', correcta: true },
        { id: 'igual', texto: '40 dm², como antes', error: 'GE5', siFuera: 'Es cierto que los lados no cambiaron, pero el área no depende de los lados: depende de la base y de la altura, y la altura bajó a 4 dm.' },
        { id: 'tri', texto: '16 dm²', error: 'GE-AR4', siFuera: 'Usar la base y la altura de 4 dm está bien, pero el marco no es un triángulo: no se divide entre 2.' },
        { id: 'per', texto: '26 dm²', error: 'GE4', siFuera: '26 es lo que mide el borde, dos lados de 8 y dos de 5: es el perímetro, un largo, no lo que cubre por dentro.' },
      ],
      dibujo: figO(marco({ hT: '4 dm', alt: 'Un marco de 8 dm por 5 dm torcido como paralelogramo: sus lados siguen midiendo 8 dm y 5 dm, el de arriba quedó a 4 dm del de abajo; punteado, el marco antes de torcerse.' })),
      revelar: figO(marco({ hT: '4 dm', reg: [{ puntos: ['A', 'H', 'D'], color: 'o', opacidad: 0.25 }], alt: 'El marco torcido, con el triángulo de un costado sombreado: se corta y se pega en el otro costado.' })),
      coincide: 'Coincide: base de 8 dm por altura de 4 dm; el lado de 5 dm está inclinado.',
      noCoincide: 'Revisemos: la altura bajó a 4 dm. 8 · 4 = 32: el marco encierra 8 dm² menos que antes.',
    },
    mira: {
      haz: ['Corta el triángulo del costado', 'Mide el rectángulo', 'Pasa a un rombo', 'Enciérralo en un rectángulo'],
      pieza: GO,
      datos: MIRA3,
      voz: 'Corta un triángulo de un costado y pégalo en el otro.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al torcerse, los lados siguen midiendo 8 dm y 5 dm, pero el lado de arriba baja: ahora está a 4 dm del de abajo.', ecuacion: junto([dH('h'), ' = 4 dm']) },
        { estado: { corte: 1 }, texto: 'Se corta el triángulo de un costado y se pega en el otro costado: no se pierde ni se gana nada de adentro.' },
        { estado: { corte: 2 }, texto: 'Queda un rectángulo de 8 dm por 4 dm. El lado de 5 dm, inclinado, no aparece en la cuenta:', ecuacion: junto('8 · 4 = 32') },
        { estado: { corte: 3 }, texto: 'Un rombo es un paralelogramo de cuatro lados iguales. Sus diagonales se cortan a escuadra y lo parten en cuatro triángulos iguales.' },
        { estado: { corte: 4 }, texto: 'El rectángulo de sus diagonales, de 6 dm por 4 dm, tiene ocho de esos triángulos. El rombo tiene cuatro, la mitad:', ecuacion: junto('6 · 4 ÷ 2 = 12') },
      ],
    },
    regla: {
      texto: 'El área de un paralelogramo es su base por su altura, la distancia a escuadra entre la base y el lado de enfrente. El lado inclinado no es la altura: con los mismos lados, el área baja si se tuerce. En el rombo, cuyas diagonales se cortan a escuadra, el área es además la mitad del producto de sus diagonales.',
      ecuacion: [junto(['S = ', dO('b'), ' · ', dH('h')]), RL, junto(['S = ', frac([d1, ' · ', d2], '2')])],
      condicion: 'h es perpendicular a la base b y llega al lado de enfrente; d₁ y d₂ son las dos diagonales del rombo.',
      voz: 'Lado inclinado no es altura.',
      // Con el rombo y sus diagonales al lado: la regla da su fórmula y antes no había ningún rombo dibujado (lector del
      // cierre; en Mira el rombo sale recién en el paso 4).
      dibujo: figO(par({ b: 8, h: 4, s: 3, bT: 'b', hT: 'h', vista: { x: [-1, 20.5], y: [-2.6, 5.4] }, alto: 170,
        pts: Object.fromEntries(Object.entries(rombo(5, 6, { dx: 16.5 }).pts).map(([k, p]) => [`r${k}`, [p[0], p[1] + 2]])),
        letra: { rA: null, rB: null, rC: null, rD: null, rO: null },
        segs: [['rA', 'rB', { grosor: 'contorno' }], ['rB', 'rC', { grosor: 'contorno' }], ['rC', 'rD', { grosor: 'contorno' }], ['rD', 'rA', { grosor: 'contorno' }],
          ['rA', 'rC', { grosor: 'variable' }], ['rB', 'rD', { grosor: 'variable' }]],
        angs: [{ en: 'rO', de: 'rC', a: 'rD', radio: 6 }],
        reg: [{ puntos: ['rA', 'rB', 'rC', 'rD'], opacidad: 0.1 }],
        lados: [lado('rA', 'rC', 'd₁', { ref: 'rD', dist: 4, en: 0.8 }), lado('rB', 'rD', 'd₂', { ref: 'rC', dist: 4, en: 0.85 })],
        alt: 'A la izquierda, un paralelogramo con su base b y su altura h, a escuadra sobre la base. A la derecha, un rombo con sus dos diagonales, d₁ y d₂, que se cortan a escuadra.' })),
    },
    mundo: MUNDO_PAR,
    resuelve: { pieza: GO, generar: resuelvePar },
    ahoraTu: {
      pieza: GO,
      voz: 'Busca la medida que cae a escuadra.',
      generar(s) { return conCuatro([casoPar, casoRomD, casoParAlt, casoPar30, casoRomL][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: trapecio y cuadrilátero cualquiera =======================
  // Objeto de la primera pantalla: un lote con forma de trapecio, con su frente sobre una avenida y su fondo paralelo
  // (escena «area», tipo «lote»; dibujo de prueba). Los vértices no llevan letra: B es aquí la base mayor.
  // Cambia: el frente B. · Permanece: el fondo b de 12 m y la profundidad de 20 m. · Progresa: la mediana y el área. ·
  // Se reserva: el cuadrilátero sin lados paralelos (la predicción y Mira). · Debe verse: el área es la mediana por la altura.
  //   trap(o): frente B abajo, fondo b arriba, altura h, corrido d (0: isósceles). o.BT, o.bT, o.hT; o.med: la mediana
  //   punteada; o.lote; o.ladoT: rótulo de un costado; o.vista, o.alto, o.alt.
  function trap(o) {
    const B = o.B, b = o.b, h = o.h, x0 = o.d === undefined ? (B - b) / 2 : o.d, pts = { P: [0, 0], Q: [B, 0], R: [x0 + b, h], T: [x0, h], H: [x0, 0], M1: [x0 / 2, h / 2], M2: [(B + x0 + b) / 2, h / 2] };
    const vx = o.vista ? o.vista.x : [Math.min(0, x0) - B * 0.1, Math.max(B, x0 + b) + B * 0.1];
    const lados = [];
    if (o.BT) lados.push(lado('P', 'Q', o.BT, { color: o.BT === '?' ? undefined : 'i', ref: 'T', dist: 9, en: x0 > 0 && x0 < B * 0.5 ? 0.66 : 0.5 }));
    if (o.bT) lados.push(lado('T', 'R', o.bT, { color: o.bT === '?' ? undefined : 'o', ref: 'P', dist: 9 }));
    if (o.ladoT) lados.push(lado('R', 'Q', o.ladoT, { ref: 'T' }));
    const segs = o.med ? [['M1', 'M2', { grosor: 'fino', discontinua: true }]] : [];
    if (o.medT) lados.push(lado('M1', 'M2', o.medT, { ref: 'P', dist: 3, en: 0.66 }));
    const obj = o.lote ? { tipo: 'lote', caminos: [['~d1', '~d2']] } : o.obj;
    if (o.lote) Object.assign(pts, { '~d1': [vx[0], -h * 0.12], '~d2': [vx[1], -h * 0.12] });
    return tri({ pts, letra: { P: null, Q: null, R: null, T: null, H: null, M1: null, M2: null }, poli: ['P', 'Q', 'R', 'T'], segs: segs.concat(o.segs || []),
      alturas: o.hT ? [{ v: 'T', pie: 'H', base: 'Q', texto: o.hT, ref: 'Q' }] : [], lados, regiones: [{ puntos: ['P', 'Q', 'R', 'T'], opacidad: 0.08 }].concat(o.reg || []),
      obj, manija: o.manija, vista: o.vista || { x: vx, y: [-h * 0.3, h * 1.2] }, alto: o.alto || 200, alt: o.alt });
  }
  const loteTrap = B => trap({ B, b: 12, h: 20, BT: `B = ${m_(B)}`, bT: 'b = 12 m', hT: 'h = 20 m', med: true, medT: m_((B + 12) / 2), lote: true, vista: { x: [-2, 32], y: [-5, 24] }, alto: 210,
    alt: `Un lote con forma de trapecio: el frente sobre la avenida mide ${m_(B)}, el fondo paralelo mide 12 m y la profundidad es de 20 m; la mediana va punteada.` });
  const lecturaTrap = v => [junto(`S = ${f((v.B + 12) / 2)} · 20 = ${f((v.B + 12) * 10)} m²`), ': mediana por altura'];

  // Datos de la idea 4.
  // En una sola fracción: con «· h» después de la fracción, la h caía sola al renglón siguiente (lector del cierre).
  const D_TRAP = [junto(['S = ', frac(['(', dI('B'), ' + ', dO('b'), ') · ', dH('h')], '2')]), ' es el área de un trapecio'];
  const D_TALT = 'Altura h del trapecio: la distancia a escuadra entre sus dos bases paralelas.';
  const D_DIAG = [junto(['S = ', frac([d1, ' · ', d2], '2')]), ', si las diagonales son perpendiculares'];
  const D_PART = 'Una diagonal parte un cuadrilátero en dos triángulos; su área es la suma de los dos.';
  const D_TRAP2 = [D_TRAP, D_TALT];

  // Los 15 ejemplos (cuentas.js, idea 4): 32 cm²; 625 m²; 70 cm²; 45 m²; 48 m²; 12 cm; 132 m²; 96 m²; 900 cm²; 17 m;
  // 9 cm² (B); 96 cm² (C); 98 cm² (D); 300 m² (E); 84 m² (A).
  const EJ4 = [];
  const ej4 = (o, alt) => figO(trap(Object.assign({ alt, alto: 180 }, o)));
  //   cuad(o): un cuadrilátero partido por la diagonal horizontal PQ, con R abajo y T arriba (alturas hR y hT sobre PQ).
  function cuad(o) {
    const L = o.L, pts = { P: [0, 0], Q: [L, 0], R: [o.xR, -o.hR], T: [o.xT, o.hT], K: [o.xR, 0], J: [o.xT, 0] };
    const segs = [['P', 'Q', { color: 'o', grosor: 'variable' }]].concat(o.perp ? [['R', 'T', { grosor: 'variable' }]] : []);
    const alturas = o.alturas ? [{ v: 'R', pie: 'K', base: 'Q', texto: o.alturas[0], ref: 'P' }, { v: 'T', pie: 'J', base: 'Q', texto: o.alturas[1], ref: 'P' }] : [];
    const lados = [];
    if (o.LT) lados.push(lado('P', 'Q', o.LT, { color: 'o', ref: 'T', dist: 7, en: 0.2 }));
    if (o.qT) lados.push(lado(o.xT === o.xR ? 'K' : 'R', 'T', o.qT, { ref: 'Q', dist: 7, en: 0.72 }));
    return tri(Object.assign({ pts, letra: Object.assign({ K: null, J: null }, o.letra || { P: null, Q: null, R: null, T: null }), poli: ['P', 'R', 'Q', 'T'], segs, alturas, lados,
      angs: o.perp ? [{ en: 'K', de: 'Q', a: 'T', radio: 7 }] : [], regiones: [{ puntos: ['P', 'R', 'Q', 'T'], opacidad: 0.08 }].concat(o.reg || []),
      vista: { x: [-L * 0.12, L * 1.12], y: [-o.hR - Math.max(o.hR * 0.25, L * 0.1), o.hT + Math.max(o.hT * 0.25, L * 0.1)] }, alto: o.alto || 190 }, o.mas || {}));
  }
  EJ4.push({ nivel: 1, titulo: 'Un trapecio de libro',
    figura: ej4({ B: 10, b: 6, h: 4, BT: '10 cm', bT: '6 cm', hT: '4 cm' }, 'Un trapecio de bases 10 cm y 6 cm y altura de 4 cm.'),
    enunciado: 'Un trapecio tiene bases de 10 cm y 6 cm, y su altura mide 4 cm. ¿Cuál es su área?',
    datos: D_TRAP2,
    solucion: [{ texto: 'La semisuma de las bases es la mediana, y se multiplica por la altura:', ecuacion: junto(['S = ', frac('10 + 6', '2'), ' · 4 = 8 · 4 = ', dF('32 cm²')]) }],
    respuesta: [junto('S = '), dF('32 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Un lote con frente y fondo',
    figura: ej4({ B: 30, b: 20, h: 25, BT: '30 m', bT: '20 m', hT: '25 m', lote: true, vista: { x: [-3, 33], y: [-6, 29] } }, 'Un lote con forma de trapecio: frente de 30 m sobre la avenida, fondo paralelo de 20 m y profundidad de 25 m.'),
    enunciado: 'Un lote tiene forma de trapecio: su frente mide 30 m, su fondo, paralelo al frente, mide 20 m, y entre los dos hay 25 m a escuadra. ¿Cuál es su área?',
    datos: D_TRAP2,
    solucion: [{ texto: 'Frente y fondo son las bases; los 25 m a escuadra, la altura:', ecuacion: junto(['S = ', frac('30 + 20', '2'), ' · 25 = 25 · 25 = ', dF('625 m²')]) }],
    respuesta: [junto('S = '), dF('625 m²')] });
  EJ4.push({ nivel: 1, titulo: 'Diagonales a escuadra',
    figura: figO(cuad({ L: 14, xR: 5, hR: 4, xT: 5, hT: 6, perp: true, LT: '14 cm', qT: '10 cm', alt: 'Un cuadrilátero con sus diagonales de 14 cm y 10 cm cruzadas a escuadra.' })),
    enunciado: 'Las diagonales de un cuadrilátero miden 14 cm y 10 cm y se cortan a escuadra. ¿Cuál es su área?',
    datos: [D_DIAG],
    solucion: [{ texto: 'Con diagonales perpendiculares, el área es la mitad de su producto:', ecuacion: junto(['S = 14 · 10 ÷ 2 = ', dF('70 cm²')]) }],
    respuesta: [junto('S = '), dF('70 cm²')] });
  EJ4.push({ nivel: 1, titulo: 'Con la mediana',
    enunciado: 'La mediana de un trapecio mide 9 m y su altura, 5 m. ¿Cuál es su área?',
    datos: [D_TRAP, 'La mediana del trapecio mide la semisuma de sus bases.'],
    solucion: [{ texto: 'La semisuma de las bases ya es la mediana:', ecuacion: junto(['S = 9 · 5 = ', dF('45 m²')]) }],
    respuesta: [junto('S = '), dF('45 m²')] });
  EJ4.push({ nivel: 1, titulo: 'Partido por una diagonal',
    figura: figO(cuad({ L: 12, xR: 4, hR: 3, xT: 8, hT: 5, LT: '12 m', alturas: ['3 m', '5 m'], alt: 'Un cuadrilátero partido por una diagonal de 12 m; los otros dos vértices están a 3 m y a 5 m de ella.' })),
    enunciado: 'Una diagonal de 12 m parte un terreno de cuatro lados en dos triángulos. Los otros dos vértices están a 3 m y a 5 m de esa diagonal. ¿Cuál es el área?',
    datos: [D_PART, D_AREA],
    solucion: [{ texto: 'Cada triángulo tiene la diagonal como base:', ecuacion: junto(['12 · 3 ÷ 2 = 18', Y, '12 · 5 ÷ 2 = 30']) },
      { texto: 'El terreno es la suma:', ecuacion: junto(['18 + 30 = ', dF('48 m²')]) }],
    respuesta: [junto('S = '), dF('48 m²')] });

  EJ4.push({ nivel: 2, titulo: 'La altura desde el área',
    enunciado: 'Un trapecio mide 84 cm² y sus bases, 9 cm y 5 cm. ¿Cuánto mide su altura?',
    datos: [D_TRAP],
    solucion: [{ texto: 'La mediana mide:', ecuacion: junto(['(9 + 5) ÷ 2 = 7']) },
      { texto: 'La altura es lo que, por la mediana, da el área:', ecuacion: junto(['h = 84 ÷ 7 = ', dF('12 cm')]) }],
    respuesta: [junto('h = '), dF('12 cm')] });
  EJ4.push({ nivel: 2, titulo: 'Un trapecio isósceles',
    figura: ej4({ B: 16, b: 6, h: 12, BT: '16 m', bT: '6 m', hT: '?', ladoT: '13 m' }, 'Un trapecio isósceles de bases 16 m y 6 m y costados de 13 m; la altura lleva «?».' + NO_ESC),
    enunciado: 'Un trapecio isósceles tiene bases de 16 m y 6 m, y sus costados miden 13 m. ¿Cuál es su área?',
    datos: [D_TRAP, D_TALT, D_PIT, 'En el trapecio isósceles, las alturas desde la base menor dejan dos tramos iguales a los lados de la base mayor.'],
    solucion: [{ texto: 'Cada tramo de los lados mide la mitad de lo que le sobra a la base mayor; con un costado, forma un triángulo rectángulo:', ecuacion: junto(['(16 − 6) ÷ 2 = 5', FL, 'h² = 13² − 5² = 144', FL, 'h = 12']) },
      { texto: 'Con la altura:', ecuacion: junto(['S = ', frac('16 + 6', '2'), ' · 12 = ', dF('132 m²')]) }],
    respuesta: [junto('S = '), dF('132 m²')] });
  EJ4.push({ nivel: 2, titulo: 'Un trapecio rectángulo',
    figura: ej4({ B: 15, b: 9, h: 8, d: 0, BT: '15 m', bT: '9 m', ladoT: '10 m', hT: '?' }, 'Un trapecio rectángulo de bases 15 m y 9 m y costado inclinado de 10 m; el costado recto lleva «?».' + NO_ESC),
    enunciado: 'Un trapecio rectángulo tiene bases de 15 m y 9 m, y su costado inclinado mide 10 m. ¿Cuál es su área?',
    datos: [D_TRAP, D_TALT, D_PIT],
    solucion: [{ texto: 'Desde la punta de la base menor se baja la altura: deja abajo un tramo, y forma un triángulo rectángulo con el costado inclinado:', ecuacion: junto(['15 − 9 = 6', FL, 'h² = 10² − 6² = 64', FL, 'h = 8']) },
      { texto: 'Con la altura:', ecuacion: junto(['S = ', frac('15 + 9', '2'), ' · 8 = ', dF('96 m²')]) }],
    respuesta: [junto('S = '), dF('96 m²')] });
  EJ4.push({ nivel: 2, titulo: 'Una cometa de dos varillas',
    figura: figO(cuad({ L: 50, xR: 15, hR: 10, xT: 15, hT: 26, perp: true, LT: '50 cm', qT: '36 cm', alt: 'Una cometa con sus dos varillas cruzadas a escuadra, de 50 cm y 36 cm; la corta no cruza en el medio de la larga.' })),
    enunciado: 'Las dos varillas de una cometa miden 50 cm y 36 cm y se cruzan a escuadra, pero no por su punto medio. El papel va de punta a punta. ¿Cuánto papel tiene?',
    datos: [D_DIAG, D_PART],
    solucion: [{ texto: 'Las varillas son las diagonales del cuadrilátero de papel, y se cortan a escuadra. Dónde se cruzan no cambia el área:', ecuacion: junto(['S = 50 · 36 ÷ 2 = ', dF('900 cm²')]) }],
    respuesta: [junto('S = '), dF('900 cm²')] });
  EJ4.push({ nivel: 2, titulo: 'La base que falta',
    enunciado: 'Un trapecio mide 150 m², su base menor mide 8 m y su altura, 12 m. ¿Cuánto mide su base mayor?',
    datos: [D_TRAP],
    solucion: [{ texto: 'El área entre la altura da la mediana:', ecuacion: junto('150 ÷ 12 = 12,5') },
      { texto: 'La mediana es la semisuma de las bases: las dos suman el doble, 25 m:', ecuacion: junto(['B = 25 − 8 = ', dF('17 m')]) }],
    respuesta: [junto('B = '), dF('17 m')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: B, C, D, E, A).
  EJ4.push({ nivel: 3, titulo: 'El triángulo de arriba',
    figura: figO(fg({ pts: { A: [3, 9], D: [9, 9], B: [0, 0], C: [12, 0], O: [6, 6] }, segs: [['A', 'D', { color: 'o', grosor: 'variable' }], ['B', 'C', { color: 'i', grosor: 'variable' }], ['A', 'B', { grosor: 'contorno' }], ['D', 'C', { grosor: 'contorno' }], ['A', 'C', { grosor: 'contorno' }], ['B', 'D', { grosor: 'contorno' }]],
      regiones: [{ puntos: ['A', 'O', 'D'], opacidad: 0.2 }], lados: [lado('A', 'D', '6 cm', { color: 'o', ref: 'O' }), lado('B', 'C', '12 cm', { color: 'i', ref: 'O' })], alto: 190,
      alt: 'Un trapecio ABCD de bases AD de 6 cm y BC de 12 cm, con sus diagonales que se cortan en O; el triángulo AOD está sombreado.' })),
    enunciado: 'El trapecio ABCD tiene bases AD = 6 cm y BC = 12 cm, y altura de 9 cm. Sus diagonales se cortan en O. ¿Cuánto mide el triángulo AOD?',
    alternativas: ['27 cm²', '9 cm²', '18 cm²', '13,5 cm²', '81 cm²'],
    datos: [D_AREA, 'Los triángulos AOD y COB son semejantes, con razón AD ÷ BC.', 'En dos triángulos semejantes, las alturas están en la razón de semejanza.'],
    solucion: [{ texto: 'AOD y COB son semejantes con razón 6 ÷ 12, un medio: la altura de AOD es la mitad de la de COB. Entre las dos suman la altura del trapecio, 9 cm, en 1 + 2 partes:', ecuacion: junto('9 ÷ 3 = 3') },
      { texto: 'AOD tiene base 6 cm y altura 3 cm:', ecuacion: junto(['S = 6 · 3 ÷ 2 = ', dF('9 cm²')]) },
      { texto: '27 cm² usa toda la altura del trapecio; 18 cm² no divide entre 2; 13,5 cm² parte la altura por la mitad; 81 cm² es el trapecio entero.' }],
    respuesta: [junto('S = '), dF('9 cm²')], fuente: 'una pregunta parecida de San Marcos, admisión 2026-II (triángulo de la base menor y las diagonales).' });
  EJ4.push({ nivel: 3, titulo: 'Un cuadrilátero que no es rombo',
    figura: figO(cuad({ L: 16, xR: 6, hR: 4, xT: 6, hT: 8, perp: true, LT: '16 cm', qT: '12 cm', alt: 'Un cuadrilátero sin lados paralelos, con sus diagonales de 16 cm y 12 cm cruzadas a escuadra.' })),
    enunciado: 'Un cuadrilátero sin lados paralelos tiene diagonales de 16 cm y 12 cm que se cortan a escuadra. ¿Cuál es su área?',
    alternativas: ['192 cm²', '48 cm²', '96 cm²', '80 cm²', '24 cm²'],
    datos: [D_DIAG, D_PART],
    solucion: [{ texto: 'No hace falta que sea rombo: la diagonal de 16 cm lo parte en dos triángulos, y sus alturas son los dos tramos de la otra diagonal, que suman 12 cm:', ecuacion: junto(['S = 16 · 12 ÷ 2 = ', dF('96 cm²')]) },
      { texto: '192 cm² no divide entre 2; 48 cm² divide entre 4; 80 cm² suma en vez de multiplicar; 24 cm² es la cuarta parte de 96.' }],
    respuesta: [junto('S = '), dF('96 cm²')] });
  EJ4.push({ nivel: 3, titulo: 'Diagonales iguales y a escuadra',
    enunciado: 'Las diagonales de un trapecio isósceles miden 14 cm cada una y se cortan a escuadra. ¿Cuál es su área?',
    alternativas: ['196 cm²', '49 cm²', '70 cm²', '98 cm²', '140 cm²'],
    datos: [D_DIAG, 'Las dos diagonales de un trapecio isósceles miden lo mismo.'],
    solucion: [{ texto: 'Sus diagonales se cortan a escuadra, así que vale la regla de las diagonales, con las dos de 14 cm:', ecuacion: junto(['S = 14 · 14 ÷ 2 = ', dF('98 cm²')]) },
      { texto: '196 cm² no divide entre 2; 49 cm² divide entre 4; 70 cm² multiplica 14 por la mitad de 10; 140 cm² usa 14 por 10 sin razón.' }],
    respuesta: [junto('S = '), dF('98 cm²')] });
  EJ4.push({ nivel: 3, titulo: 'Un terreno de cuatro lados',
    figura: figO(cuad({ L: 30, xR: 9, hR: 8, xT: 20, hT: 12, LT: '30 m', alturas: ['8 m', '12 m'], alt: 'Un terreno de cuatro lados partido por su diagonal de 30 m; los otros dos vértices están a 8 m y a 12 m de ella.' })),
    enunciado: 'Un terreno de cuatro lados tiene una diagonal de 30 m. Los dos vértices que no toca están a 8 m y a 12 m de ella, a cada lado. ¿Cuál es su área?',
    alternativas: ['150 m²', '600 m²', '120 m²', '180 m²', '300 m²'],
    datos: [D_PART, D_AREA],
    solucion: [{ texto: 'La diagonal es la base de los dos triángulos, y sus alturas son 8 m y 12 m:', ecuacion: junto(['30 · 8 ÷ 2 = 120', Y, '30 · 12 ÷ 2 = 180']) },
      { texto: 'La suma:', ecuacion: junto(['120 + 180 = ', dF('300 m²')]) },
      { texto: '120 m² y 180 m² son un solo triángulo; 600 m² no divide entre 2; 150 m² vuelve a dividir entre 2.' }],
    respuesta: [junto('S = '), dF('300 m²')] });
  EJ4.push({ nivel: 3, titulo: 'Un trapecio con 45°',
    figura: ej4({ B: 20, b: 8, h: 6, BT: '20 m', bT: '8 m', hT: '?' }, 'Un trapecio isósceles de bases 20 m y 8 m, con ángulos de 45° en la base mayor; la altura lleva «?».' + NO_ESC),
    enunciado: 'Un trapecio isósceles tiene bases de 20 m y 8 m, y sus ángulos en la base mayor miden 45°. ¿Cuál es su área?',
    alternativas: ['84 m²', '168 m²', '120 m²', '72 m²', '96 m²'],
    datos: [D_TRAP, D_TALT, 'En un triángulo rectángulo con un ángulo de 45°, los dos catetos miden lo mismo.'],
    solucion: [{ texto: 'Las alturas desde la base menor dejan a cada lado un tramo de la base mayor, y forman triángulos rectángulos con 45°, de catetos iguales:', ecuacion: junto(['(20 − 8) ÷ 2 = 6', FL, 'h = 6']) },
      { texto: 'Con la altura:', ecuacion: junto(['S = ', frac('20 + 8', '2'), ' · 6 = ', dF('84 m²')]) },
      { texto: '168 m² no divide entre 2; 120 m² usa la base mayor como si fuera un rectángulo; 72 m² resta las bases; 96 m² toma 8 m de altura.' }],
    respuesta: [junto('S = '), dF('84 m²')] });

  // ---------- Predice de la idea 4 ----------
  const PRED4 = 'Una cometa tiene dos varillas que se cruzan a escuadra: la larga mide 90 cm y la corta, 60 cm. Ninguna cruza por el medio de la otra. ¿Cuánto papel cubre?';
  const cometa = (o = {}) => fg(Object.assign({ pts: { P: [0, 0], Q: [0, 90], R: [-20, 60], T: [40, 60], K: [0, 60] }, letra: { P: null, Q: null, R: null, T: null, K: null },
    segs: [['P', 'R', { grosor: 'contorno' }], ['R', 'Q', { grosor: 'contorno' }], ['Q', 'T', { grosor: 'contorno' }], ['T', 'P', { grosor: 'contorno' }], ['P', 'Q', { color: 'o', grosor: 'variable' }], ['R', 'T', { grosor: 'variable' }]],
    angs: [{ en: 'K', de: 'T', a: 'Q', radio: 7 }], obj: { tipo: 'cometa', papel: ['P', 'R', 'Q', 'T'], cola: 'P' },
    lados: [lado('K', 'P', '90 cm', { color: 'o', ref: 'R', dist: 5, en: 0.4 }), lado('K', 'T', '60 cm', { ref: 'Q', dist: 4, en: 0.55 })],
    vista: { x: [-40, 60], y: [-28, 98] }, alto: 260 }, o));
  const MIRA4 = cometa({ regiones: [{ puntos: ['P', 'R', 'Q'], color: 'o', opacidad: 0.18, desde: 1 }, { puntos: ['P', 'Q', 'T'], color: 'i', opacidad: 0.18, desde: 2 }],
    lados: [lado('K', 'P', '90 cm', { color: 'o', ref: 'R', dist: 5, en: 0.4 }), lado('R', 'K', '20 cm', { color: 'i', ref: 'Q', dist: 4, desde: 1 }), lado('K', 'T', '40 cm', { color: 'i', ref: 'Q', dist: 4, desde: 2 })],
    alt: 'La cometa partida por la varilla larga en dos triángulos de base 90 cm; sus alturas son los dos tramos de la varilla corta, de 20 cm y 40 cm.' });

  // «Así se resuelve» (tres tipos, otro contexto que «Ahora tú»): el trapecio rectángulo, la cometa y el terreno partido.
  function resuelveTrap(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const [p, h, L] = r.de(TER_RES), b = r.ent(4, 15), B = b + p, S = (B + b) * h / 2;
      return {
        enunciado: `Una rampa vista de costado es un trapecio rectángulo: sus bases miden ${dm(B)} y ${dm(b)}, y su costado inclinado, ${dm(L)}. ¿Cuál es su área?`,
        datos: [D_TRAP, D_TALT, D_PIT],
        dibujo: figO(trap({ B, b, h, d: 0, BT: dm(B), bT: dm(b), ladoT: dm(L), hT: '?', alt: `Un trapecio rectángulo de bases ${dm(B)} y ${dm(b)} y costado inclinado de ${dm(L)}; la altura lleva «?».` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área S del trapecio.' },
          { tipo: 'datos', texto: `Las bases miden ${dm(B)} y ${dm(b)}; el costado inclinado, ${dm(L)}. Falta la altura.` },
          { tipo: 'regla', texto: 'El área del trapecio es la semisuma de las bases por la altura. La altura sale de un triángulo rectángulo con el costado inclinado.', ecuacion: junto(['S = ', frac([dI('B'), ' + ', dO('b')], '2'), ' · ', dH('h')]) },
          { tipo: 'cuentas', texto: `La altura baja desde la base menor y deja un tramo de ${dm(p)}:`, ecuacion: junto([`h² = ${L}² − ${p}² = ${h * h}`, FL, `h = ${h}`, FL, `S = (${B} + ${b}) ÷ 2 · ${h} = `, dF(dm2(S))]) },
          { tipo: 'sentido', texto: `Con el costado inclinado como altura saldría ${dm2((B + b) * L / 2)}, de más.` },
        ],
        respuesta: [junto('S = '), dF(dm2(S))],
      };
    }
    if (t === 1) {
      const p = 10 * r.ent(4, 12), q = 10 * r.ent(3, 8), S = p * q / 2;
      return {
        enunciado: `Las varillas de una cometa miden ${cm(p)} y ${cm(q)} y se cruzan a escuadra, pero la corta no cruza a la larga por el medio. ¿Cuánto papel tiene la cometa?`,
        datos: [D_DIAG, D_PART],
        dibujo: figO(cuad({ L: p, xR: p * 0.35, hR: q * 0.4, xT: p * 0.35, hT: q * 0.6, perp: true, LT: cm(p), qT: cm(q), alt: `Una cometa con sus varillas de ${cm(p)} y ${cm(q)} cruzadas a escuadra.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área del papel: el cuadrilátero que tiene a las varillas como diagonales.' },
          { tipo: 'datos', texto: `Las diagonales miden ${cm(p)} y ${cm(q)} y son perpendiculares.` },
          { tipo: 'regla', texto: 'La varilla larga parte el papel en dos triángulos; sus alturas son los dos tramos de la corta, que suman la corta entera.', ecuacion: junto(['S = ', frac([d1, ' · ', d2], '2')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: junto([`S = ${p} · ${q} ÷ 2 = `, dF(cm2(S))]) },
          { tipo: 'sentido', texto: `Es la mitad del rectángulo de ${f(p)} por ${f(q)}, como pasa con cualquier cuadrilátero de diagonales perpendiculares.` },
        ],
        respuesta: [junto('S = '), dF(cm2(S))],
      };
    }
    const L = 2 * r.ent(6, 20), h1 = r.ent(Math.max(3, Math.ceil(L / 7)), 12), h2 = r.ent(Math.max(3, Math.ceil(L / 7)), 14), S = L * (h1 + h2) / 2;   // sin alturas tan chicas que no quepa su rótulo (cierre)
    return {
      enunciado: `Una chacra de cuatro lados se mide con una diagonal de ${m_(L)}. Las otras dos esquinas están a ${m_(h1)} y a ${m_(h2)} de esa diagonal, una a cada lado. ¿Cuál es su área?`,
      datos: [D_PART, D_AREA],
      dibujo: figO(cuad({ L, xR: L * 0.3, hR: h1, xT: L * 0.65, hT: h2, LT: m_(L), alturas: [m_(h1), m_(h2)], alt: `Una chacra de cuatro lados con su diagonal de ${m_(L)}; las otras dos esquinas están a ${m_(h1)} y a ${m_(h2)} de ella.` + NO_ESC })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área de la chacra.' },
        { tipo: 'datos', texto: `Una diagonal de ${m_(L)}, y las distancias a escuadra de las otras esquinas a ella.` },
        { tipo: 'regla', texto: 'La diagonal parte la chacra en dos triángulos, cada uno con la diagonal como base.', ecuacion: junto(['S = ', frac([dO('b'), ' · ', dH('h')], '2')]) },
        { tipo: 'cuentas', texto: 'Los dos triángulos y su suma:', ecuacion: junto([`${L} · ${h1} ÷ 2 = ${L * h1 / 2}`, Y, `${L} · ${h2} ÷ 2 = ${L * h2 / 2}`, FL, `S = `, dF(m2(S))]) },
        { tipo: 'sentido', texto: 'Da lo mismo que la diagonal por la suma de las dos distancias, entre 2.' },
      ],
      respuesta: [junto('S = '), dF(m2(S))],
    };
  }
  // «Ahora tú» de la idea 4. Tipos: el trapecio, su altura desde el área, el trapecio isósceles (examen), el cuadrilátero
  // de diagonales perpendiculares y el cuadrilátero partido por una diagonal (examen).
  function casoTrap(r) {
    const b = r.ent(3, 15), B = b + r.ent(2, 16), h = r.ent(2, 14), S = (B + b) * h / 2;
    return { pregunta: `Un trapecio tiene bases de ${m_(B)} y ${m_(b)}, y su altura mide ${m_(h)}. ¿Cuál es su área?`,
      datos: D_TRAP2,
      opciones: ops(S, [
        { id: 'sin2', valor: (B + b) * h, error: 'GE-AR4', siFuera: 'Sumar las bases está bien, pero esa suma se divide entre 2: la mediana es la semisuma.' },
        { id: 'mayor', valor: B * h, error: 'GE-AR10', siFuera: 'Con la base mayor sola saldría un rectángulo que se sale del trapecio. Hay que promediar las dos bases.' },
        { id: 'resta', valor: (B - b) * h / 2, error: 'GE-AR12', siFuera: 'Las bases no se restan: la mediana es la semisuma, no la semidiferencia.' },
      ], fm2),
      solucion: { texto: 'La mediana por la altura.', ecuacion: junto([`S = (${B} + ${b}) ÷ 2 · ${h} = `, dF(m2(S))]) } };
  }
  function casoTrapH(r) {
    const b = r.ent(3, 15), B = b + 2 * r.ent(1, 8), h = r.ent(2, 14), S = (B + b) * h / 2;
    return { pregunta: `Un trapecio mide ${cm2(S)} y sus bases, ${cm(B)} y ${cm(b)}. ¿Cuánto mide su altura?`,
      datos: [D_TRAP],
      opciones: ops(h, [
        { id: 'suma', valor: S / (B + b), error: 'GE-AR4', siFuera: 'Dividir el área está bien, pero entre la semisuma de las bases, no entre la suma: así sale la mitad de la altura.' },
        { id: 'mayor', valor: S / B, error: 'GE-AR10', siFuera: 'Dividir entre la base mayor trata al trapecio como un rectángulo; se divide entre la mediana.' },
        { id: 'doble', valor: 2 * S / b, error: 'GE-AR10', siFuera: 'Eso lo trata como un triángulo de base menor. El trapecio usa las dos bases.' },
      ], x => ap(x, 'cm')),
      solucion: { texto: 'El área entre la mediana da la altura.', ecuacion: junto([`h = ${f(S)} ÷ ${f((B + b) / 2)} = `, dF(cm(h))]) } };
  }
  function casoTrapIso(r) {
    const [p, h, L] = r.de(TER_AHORA), b = r.ent(3, 14), B = b + 2 * p, S = (B + b) * h / 2;
    return { pregunta: `Un trapecio isósceles tiene bases de ${m_(B)} y ${m_(b)}, y sus costados miden ${m_(L)}. ¿Cuál es su área?`,
      datos: [D_TRAP, D_TALT, D_PIT],
      opciones: ops(S, [
        { id: 'lado', valor: (B + b) * L / 2, error: 'GE7', siFuera: `La semisuma de las bases está bien, pero el costado de ${m_(L)} está inclinado: la altura sale de Pitágoras.` },
        { id: 'menor', valor: b * h, error: 'GE-AR10', siFuera: `La altura de ${m_(h)} está bien, pero con la base menor sola sale un rectángulo más chico que el trapecio.` },
        { id: 'tramo', valor: (B + b) * (B - b) / 2, error: 'GE-AR12', siFuera: `Para la altura se usa el tramo de ${m_(p)}, la mitad de lo que sobra a la base mayor, como cateto, no como resultado.` },
        { id: 'sin2', valor: (B + b) * h, error: 'GE-AR4', siFuera: `La altura de ${m_(h)} está bien; falta dividir la suma de las bases entre 2.` },
      ], fm2),
      solucion: { texto: 'El tramo de cada lado es la mitad de la diferencia de bases; con el costado, Pitágoras da la altura.', ecuacion: junto([`h² = ${L}² − ${p}²`, FL, `h = ${h}`, FL, `S = `, dF(m2(S))]) } };
  }
  function casoDiagP(r) {
    const p = r.ent(4, 30), q = r.ent(4, 30), S = p * q / 2;
    return { pregunta: `Un cuadrilátero que no es rombo tiene diagonales de ${cm(p)} y ${cm(q)}, que se cortan a escuadra. ¿Cuál es su área?`,
      datos: [D_DIAG, D_PART],
      opciones: ops(S, [
        { id: 'prod', valor: p * q, error: 'GE-AR4', siFuera: 'El producto de las diagonales está bien, pero es el rectángulo que lo encierra: el cuadrilátero es la mitad.' },
        { id: 'nada', texto: 'No se puede: no es rombo', error: 'GE-AR5', siFuera: 'La regla no pide que sea rombo: basta que las diagonales sean perpendiculares, porque una diagonal lo parte en dos triángulos.' },
        { id: 'cuarto', valor: p * q / 4, error: 'GE-AR6', siFuera: 'Partir en triángulos está bien, pero con la diagonal entera como base son dos triángulos que suman la mitad, no un cuarto.' },
      ], cm2),
      solucion: { texto: 'Con diagonales perpendiculares, la mitad de su producto.', ecuacion: junto([`S = ${p} · ${q} ÷ 2 = `, dF(cm2(S))]) } };
  }
  function casoPartido(r) {
    const L = 2 * r.ent(4, 25), h1 = r.ent(2, 15), h2 = r.ent(2, 15), S = L * (h1 + h2) / 2;
    if (h1 === h2) return null;
    return { pregunta: `Una diagonal de ${m_(L)} parte un terreno de cuatro lados en dos triángulos. Las otras dos esquinas están a ${m_(h1)} y a ${m_(h2)} de ella. ¿Cuál es el área?`,
      datos: [D_PART, D_AREA],
      opciones: ops(S, [
        { id: 'uno', valor: L * Math.max(h1, h2) / 2, error: 'GE-AR3', siFuera: 'Un triángulo está bien calculado, pero el terreno tiene dos: falta sumar el otro.' },
        { id: 'sin2', valor: L * (h1 + h2), error: 'GE-AR4', siFuera: 'Sumar las dos alturas está bien, pero cada triángulo es base por altura entre 2.' },
        { id: 'prod', valor: L * h1 * h2 / 2, error: 'GE-AR12', siFuera: 'Las dos distancias no se multiplican: cada una es la altura de su triángulo, y los triángulos se suman.' },
      ], fm2),
      solucion: { texto: 'Dos triángulos con la diagonal como base; se suman.', ecuacion: junto([`S = ${L} · ${h1} ÷ 2 + ${L} · ${h2} ÷ 2 = `, dF(m2(S))]) } };
  }

  // ======================= En el mundo: los canales de riego de sección trapecial (idea 4) =======================
  // FAO, Irrigation Water Management, Training Manual 7: Canals (1992), cap. 3: la forma más usada es el trapecio, para
  // canales de tierra o revestidos; el talud depende del suelo (más tendido en suelo arenoso); el caudal es Q = A · V,
  // con A el área del corte mojado. Números propios (1 m de fondo, 0,6 m de agua, bocas de 1,6 m y 2,2 m).
  const MUNDO_TRAP = {
    hecho: 'Los canales de riego se cavan con corte de trapecio',
    parrafos: [
      'El manual de canales de riego de la FAO, el organismo de las Naciones Unidas para la agricultura, dice que la forma más usada para el corte de un canal es el trapecio. Las paredes van en talud, inclinadas, porque la tierra de una pared recta se derrumba con el agua.',
      ['El agua que pasa cada segundo depende del área del corte mojado, y ese corte es un trapecio, con el fondo y la boca del agua como bases:',
        { linea: junto(['S = ', frac([dI('B'), ' + ', dO('b')], '2'), ' · ', dH('h')]) },
        'En suelo arenoso la pared tiene que ir más tendida, y con el mismo fondo el canal se abre más arriba.'],
    ],
    figura: figO(fg({ pts: { A: [-1.4, 0.9], P1: [-0.5, 0], P2: [0.5, 0], D: [1.4, 0.9], Q1: [-1.1, 0.6], Q2: [1.1, 0.6], H: [-0.5, 0.6] }, letra: { A: null, P1: null, P2: null, D: null, Q1: null, Q2: null, H: null },
      segs: [['A', 'P1', { grosor: 'contorno' }], ['P1', 'P2', { color: 'o', grosor: 'variable' }], ['P2', 'D', { grosor: 'contorno' }], ['Q1', 'Q2', { color: 'i', grosor: 'variable' }], ['H', 'P1', { color: 'h', grosor: 'variable' }]],
      angs: [{ en: 'P1', de: 'P2', a: 'H', radio: 7 }],
      lados: [lado('P1', 'P2', '1 m', { color: 'o', ref: 'H', dist: 6 }), lado('Q1', 'Q2', '2,2 m', { color: 'i', ref: 'P1', dist: 5 }), lado('H', 'P1', '0,6 m', { color: 'h', ref: 'P2', dist: 4 })],
      obj: { objeto: 'parcela', tipo: 'canal', borde: ['A', 'P1', 'P2', 'D'], agua: ['P1', 'P2', 'Q2', 'Q1'] },
      vista: { x: [-1.7, 1.7], y: [-0.35, 1.05] }, alto: 180, alt: 'El corte de un canal de riego con paredes en talud: fondo de 1 m, el agua a 0,6 m de alto y la boca del agua de 2,2 m.' })),
    pregunta: {
      texto: 'Dos canales tienen el mismo fondo de 1 m y el agua a 0,6 m de alto. En uno la boca del agua mide 1,6 m y en el otro, 2,2 m. ¿Cuál tiene más área mojada?',
      opciones: [
        { id: 'c', texto: 'El de 2,2 m: 0,96 m² frente a 0,78 m²', correcta: true },
        { id: 'fondo', texto: 'Los dos igual: tienen el mismo fondo', error: 'GE-AR10', siFuera: 'Es cierto que el fondo es el mismo, pero el área usa las dos bases: el fondo y la boca del agua.' },
        { id: 'recto', texto: 'El de 1,6 m: sus paredes son más rectas', error: 'GE5', siFuera: 'Sus paredes son más rectas, pero eso no le da más área: con la misma altura, gana el que tiene la boca más ancha.' },
        { id: 'alto', texto: 'Los dos igual: el agua tiene la misma altura', error: 'GE-AR10', siFuera: 'La altura es la misma, pero el área también depende de la semisuma de las bases, y las bocas son distintas.' },
      ],
      porque: 'Con la misma altura, el área sigue a la semisuma de las bases: (1 + 2,2) ÷ 2 · 0,6 da 0,96, y (1 + 1,6) ÷ 2 · 0,6 da 0,78.',
    },
    fuente: 'FAO, Irrigation Water Management, Training Manual 7: Canals (1992): forma del corte, talud y caudal del canal.',
  };

  const ideaTrap = {
    id: 'trapecios-y-trapezoides',
    titulo: 'Trapecio y cuadrilátero cualquiera',
    pregunta: '¿Cómo se mide un cuadrilátero que no tiene lados paralelos?',
    temas: ['Área de trapecios y trapezoides'],
    pieza: GO,
    aprendizaje: 'El trapecio mide la semisuma de las bases por la altura; un cuadrilátero de diagonales perpendiculares mide la mitad de su producto.',
    actividad: 'Cambiar el frente de un lote con forma de trapecio y mirar su área.',
    // Lee: el lote, las dos bases y la altura, la mediana, y qué mirar. No dice qué pasa con un cuadrilátero sin lados
    // paralelos (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un lote con forma de trapecio', texto: 'El frente de este lote da a una avenida y su fondo es paralelo al frente. Los costados no son paralelos: el lote es un trapecio, con el frente y el fondo como bases.',
          // Los mismos números y colores que el juego al abrir: frente de 16 m (turquesa), fondo de 12 m (naranja) y 20 m de
          // profundidad (carmín). Antes el frente decía 20 m en turquesa, y en el juego 20 m era la altura (lector del cierre).
          pieza: GO, dibujo: figO(trap({ B: 16, b: 12, h: 20, BT: '16 m', bT: '12 m', hT: '20 m', lote: true, vista: { x: [-2, 32], y: [-5, 24] }, alt: 'Un lote con forma de trapecio: frente de 16 m sobre la avenida, fondo paralelo de 12 m y 20 m de profundidad, medidos a escuadra.' })) },
        { titulo: 'Dos bases y una altura', texto: 'Los dos lados paralelos son las bases: B, la mayor, y b, la menor. La altura h es la distancia a escuadra entre ellas, y no el largo de un costado.' },
        { titulo: 'La mediana del trapecio', texto: 'La mediana une los puntos medios de los dos costados. Ya la viste en otro tema: es paralela a las bases y mide su semisuma, la mitad de lo que suman.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el frente del lote. Mira cuánto mide la mediana, la punteada, y compárala con el área de la lectura.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GO,
      consigna: 'Un lote de Juliaca tiene forma de trapecio: su fondo mide 12 m y está a 20 m de la avenida.',
      mision: { texto: 'Cambia el frente hasta que el lote mida lo que un cuadrado de 20 m.', logrado: v => v.B === 28,
        bien: 'Listo: la mediana mide 20 m, y por la altura da lo que el cuadrado.' },
      voz: 'Cambia el frente. Mira la mediana y el área.',
      leyenda: [
        { s: dI('B'), t: 'la base mayor: el frente del lote' },
        { s: dO('b'), t: 'la base menor: el fondo' },
        { s: dH('h'), t: 'la altura: del fondo a la avenida' },
        { s: 'S', t: 'el área del lote' },
      ],
      controles: [{ id: 'B', etiqueta: 'frente', min: 12, max: 30, paso: 2, inicio: 16, unidad: 'm', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: loteTrap(v.B), estado: {} }),
      lectura: lecturaTrap,
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['La varilla larga mide 90 cm y la corta, 60 cm.', 'Las varillas se cruzan a escuadra.', 'El papel va de punta a punta de las varillas.'],
      voz: 'Esta cometa no tiene lados paralelos. ¿Se puede medir igual?',
      opciones: [
        { id: 'c', texto: '2 700 cm²', correcta: true },
        { id: 'prod', texto: '5 400 cm²', error: 'GE-AR4', siFuera: 'Multiplicar las varillas está bien pensado, pero eso es el rectángulo que encierra a la cometa: la cometa es la mitad.' },
        { id: 'nada', texto: 'No se puede: no es un rombo', error: 'GE-AR5', siFuera: 'Es cierto que no es rombo, pero las varillas a escuadra bastan: la larga la parte en dos triángulos que se pueden medir.' },
        { id: 'cuarto', texto: '1 350 cm²', error: 'GE-AR6', siFuera: 'Partirla en triángulos está bien, pero son dos triángulos con la varilla larga entera como base: suman la mitad del rectángulo, no un cuarto.' },
      ],
      dibujo: figO(cometa({ alt: 'Una cometa de papel con su varilla larga de 90 cm y la corta de 60 cm, cruzadas a escuadra, sin cruzarse por el medio.' })),
      revelar: figO(cometa({ regiones: [{ puntos: ['P', 'R', 'Q'], color: 'o', opacidad: 0.18 }, { puntos: ['P', 'Q', 'T'], color: 'i', opacidad: 0.18 }], alt: 'La cometa partida por la varilla larga en dos triángulos.' })),
      coincide: 'Coincide: la varilla larga la parte en dos triángulos, y sus alturas suman la varilla corta.',
      noCoincide: 'Revisemos: dos triángulos de base 90 cm, con alturas que suman 60 cm. 90 · 60 ÷ 2 = 2 700.',
    },
    mira: {
      haz: ['Mide el primer triángulo', 'Mide el segundo', 'Junta los dos'],
      pieza: GO,
      datos: MIRA4,
      voz: 'Una diagonal parte cualquier cuadrilátero en dos triángulos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La varilla larga parte la cometa en dos triángulos, uno a cada lado, y los dos la tienen de base.' },
        { estado: { corte: 1 }, texto: 'Como las varillas se cruzan a escuadra, la altura de cada triángulo es el tramo de la varilla corta de su lado. El primero:', ecuacion: junto('90 · 20 ÷ 2 = 900') },
        { estado: { corte: 2 }, texto: 'El segundo, con el otro tramo:', ecuacion: junto('90 · 40 ÷ 2 = 1 800') },
        { estado: { corte: 2 }, texto: 'Los dos tramos suman la varilla corta entera, así que el total es la mitad del producto de las varillas, crucen donde crucen:', ecuacion: junto(['900 + 1 800 = 2 700', Y, '90 · 60 ÷ 2 = 2 700']) },
      ],
    },
    regla: {
      texto: 'El área de un trapecio es la semisuma de sus bases por su altura: la mediana por la altura. Un cuadrilátero cualquiera se parte con una diagonal en dos triángulos, y su área es su suma. Si sus diagonales se cortan a escuadra, el área es la mitad del producto de las diagonales, sea o no un rombo.',
      ecuacion: [junto(['S = ', frac([dI('B'), ' + ', dO('b')], '2'), ' · ', dH('h')]), RL, junto(['S = ', frac([d1, ' · ', d2], '2')])],
      condicion: 'B y b son las bases paralelas del trapecio y h, la distancia a escuadra entre ellas; la segunda pide que d₁ y d₂ se corten a escuadra.',
      voz: 'Sin lados paralelos, una diagonal hace el trabajo.',
      dibujo: figO(trap({ B: 20, b: 12, h: 12, BT: 'B', bT: 'b', hT: 'h', alt: 'Un trapecio con su base mayor B, su base menor b y su altura h.' })),
    },
    mundo: MUNDO_TRAP,
    resuelve: { pieza: GO, generar: resuelveTrap },
    ahoraTu: {
      pieza: GO,
      voz: '¿Tiene bases paralelas o diagonales? Elige la regla.',
      generar(s) { return conCuatro([casoTrap, casoTrapH, casoTrapIso, casoDiagP, casoPartido][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Idea 5: mitades escondidas en cuadriláteros =======================
  // Objeto de la primera pantalla: una plaza con forma de paralelogramo, con una pileta P y cuatro caminos de la pileta a
  // las esquinas que la parten en cuatro jardines (escena «area», tipo «plaza»; dibujo de prueba).
  // Cambia: dónde está la pileta. · Permanece: la plaza de 600 m². · Progresa: los jardines PAB y PCD. · Se reserva: los
  // puntos medios de un cuadrilátero cualquiera (la predicción y Mira). · Debe verse: PAB y PCD suman siempre 300 m².
  const PL = { A: [0, 0], B: [30, 0], C: [36, 20], D: [6, 20] };
  //   plaza(px, py, o): la plaza ABCD con la pileta P. o.s1, o.s2: rótulos de los jardines PAB y PCD; o.alt.
  function plaza(px, py, o = {}) {
    const P = [px, py], g1 = [(px + 30) / 3, py / 3], g2 = [(px + 42) / 3, (py + 40) / 3];
    const rot = [];
    if (o.s1) rot.push({ x: g1[0], y: g1[1] - 1.2, texto: o.s1, color: 'o' });
    if (o.s2) rot.push({ x: g2[0], y: g2[1] - 0.6, texto: o.s2, color: 'i' });
    return fg({ pts: Object.assign({ P }, PL), ver: { P: { lado: 200 } }, fijas: ['P'],
      segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'A', { grosor: 'contorno' }]].concat(['A', 'B', 'C', 'D'].map(v => ['P', v, { grosor: 'fino' }])),
      regiones: [{ puntos: ['P', 'A', 'B'], color: 'o', opacidad: 0.22 }, { puntos: ['P', 'C', 'D'], color: 'i', opacidad: 0.22 }, { puntos: ['P', 'B', 'C'], opacidad: 0.06 }, { puntos: ['P', 'D', 'A'], opacidad: 0.06 }],
      rotulos: rot, manija: o.manija, obj: { tipo: 'plaza', pileta: 'P' }, vista: o.vista || { x: [-2, 38], y: [-3, 23] }, alto: o.alto || 210, alt: o.alt });
  }
  const plazaJuego = (px, py) => plaza(px, py, { s1: 'S₁', s2: 'S₂', manija: 'P', alt: `Una plaza con forma de paralelogramo ABCD de 600 m², con la pileta P a ${f(py)} m del lado AB; cuatro caminos de P a las esquinas la parten en cuatro jardines.` });
  const lecturaPlaza = v => [dO(m2(15 * v.py)), ' + ', dI(m2(15 * (20 - v.py))), ' = 300 m², la mitad'];

  // Datos de la idea 5.
  const D_PINT = ['P dentro de un paralelogramo de área S: los triángulos sobre dos lados opuestos suman la mitad, ', junto([S1, ' + ', S2, ' = ', frac('S', '2')])];
  const D_VAR = ['Puntos medios de un cuadrilátero de área S: forman un paralelogramo de área ', junto(frac('S', '2'))];
  const D_TRL = 'En un trapecio, las diagonales dejan dos triángulos en los costados con la misma área.';
  const D_MEDIO = 'El segmento que une los puntos medios de dos lados de un triángulo deja arriba un triángulo de un cuarto del área.';

  // Los 15 ejemplos (cuentas.js, idea 5): 60 m²; 48 m²; 11 m²; 18 cm²; 24 cm²; 25 m²; 70 m²; 16 cm²; 28 cm²; 50 cm²;
  // 240 m² (C); 18 m² (A); 35 cm² (E); 18 cm² (B); 60 m² (D).
  const EJ5 = [];
  const ej5 = (o, alt) => figO(fg(Object.assign({ alt, alto: 190 }, o)));
  const conSegs = (o, segs) => Object.assign(o, { segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(x => [x[0], x[1], { grosor: 'contorno' }]).concat(segs) });
  //   medios(Q, o): el cuadrilátero de vértices Q (A, B, C, D) con sus puntos medios M, N, R, T y el de adentro.
  function medios(Q, o = {}) {
    const [A, B, C, D] = Q, M = medio(A, B), N = medio(B, C), R = medio(C, D), T = medio(D, A);
    const pts = { A, B, C, D, M, N, R, T };
    const segs = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(x => [x[0], x[1], { grosor: 'contorno' }])
      .concat([['M', 'N'], ['N', 'R'], ['R', 'T'], ['T', 'M']].map(x => [x[0], x[1], { grosor: 'contorno', discontinua: !o.lleno, desde: o.dentro || 0 }]))
      .concat(o.diag ? [['B', 'D', { grosor: 'fino', discontinua: true, desde: o.diag[0] }], ['A', 'C', { grosor: 'fino', discontinua: true, desde: o.diag[1] }]] : [], o.segs || []);
    const xs = Q.map(p => p[0]), ys = Q.map(p => p[1]), mx = (Math.max(...xs) - Math.min(...xs)) * 0.08, my = (Math.max(...ys) - Math.min(...ys)) * 0.1;
    return fg(Object.assign({ pts, segs, letra: o.letra, regiones: o.regiones, rotulos: o.rotulos,
      obj: o.obj || { tipo: 'terreno', lamina: ['A', 'B', 'C', 'D'], estacas: ['M', 'N', 'R', 'T'] }, vista: { x: [Math.min(...xs) - mx, Math.max(...xs) + mx], y: [Math.min(...ys) - my, Math.max(...ys) + my] }, alto: o.alto || 210, alt: o.alt }));
  }
  EJ5.push({ nivel: 1, titulo: 'Dos jardines enfrentados',
    figura: ej5(conSegs({ pts: Object.assign({ P: [14, 8] }, PL), vista: { x: [-2, 38], y: [-3, 23] }, regiones: [{ puntos: ['P', 'A', 'B'], color: 'o', opacidad: 0.22 }, { puntos: ['P', 'C', 'D'], color: 'i', opacidad: 0.22 }] },
      ['A', 'B', 'C', 'D'].map(v => ['P', v, { grosor: 'fino' }])), 'Un paralelogramo ABCD con un punto P adentro; los triángulos PAB y PCD están sombreados.'),
    enunciado: 'Un patio con forma de paralelogramo ABCD mide 120 m². P es un punto cualquiera dentro del patio. ¿Cuánto suman los triángulos PAB y PCD?',
    datos: [D_PINT],
    solucion: [{ texto: 'PAB y PCD tienen bases en dos lados opuestos y paralelos, y sus alturas desde P suman la distancia entre esos lados. Juntos son la mitad:', ecuacion: junto(['120 ÷ 2 = ', dF('60 m²')]) }],
    respuesta: [dF('60 m²')] });
  EJ5.push({ nivel: 1, titulo: 'Las estacas del medio',
    figura: figO(medios([[0, 0], [12, 1], [10, 9], [2, 7]], { letra: { M: null, N: null, R: null, T: null }, alt: 'Un terreno de cuatro lados con una estaca en el medio de cada lindero, unidas por una línea punteada.' })),
    enunciado: 'Un terreno de cuatro lados mide 96 m². Se pone una estaca en el punto medio de cada lindero y se unen las cuatro. ¿Cuánto encierran?',
    datos: [D_VAR],
    solucion: [{ texto: 'Los puntos medios de un cuadrilátero forman un paralelogramo con la mitad del área:', ecuacion: junto(['96 ÷ 2 = ', dF('48 m²')]) }],
    respuesta: [dF('48 m²')] });
  EJ5.push({ nivel: 1, titulo: 'El otro jardín',
    enunciado: 'P está dentro del paralelogramo ABCD, que mide 50 m². El triángulo PAB mide 14 m². ¿Cuánto mide el triángulo PCD?',
    datos: [D_PINT],
    solucion: [{ texto: 'PAB y PCD suman la mitad del paralelogramo, 25 m²:', ecuacion: junto(['25 − 14 = ', dF('11 m²')]) }],
    respuesta: [junto('S = '), dF('11 m²')] });
  EJ5.push({ nivel: 1, titulo: 'Los costados del trapecio',
    figura: ej5({ pts: { A: [3, 9], D: [9, 9], B: [0, 0], C: [12, 0], O: [6, 6] }, segs: [['A', 'D'], ['D', 'C'], ['C', 'B'], ['B', 'A'], ['A', 'C'], ['B', 'D']].map(x => [x[0], x[1], { grosor: 'contorno' }]),
      regiones: [{ puntos: ['A', 'O', 'B'], color: 'o', opacidad: 0.22 }, { puntos: ['D', 'O', 'C'], opacidad: 0.12 }], rotulos: [{ x: 2.6, y: 4.2, texto: '18', color: 'o' }, { x: 9.4, y: 4.2, texto: '?' }] },
      'Un trapecio ABCD con AD paralelo a BC y sus diagonales cruzadas en O; el triángulo AOB mide 18 cm² y DOC lleva «?».'),
    enunciado: 'En el trapecio ABCD, AD es paralelo a BC y las diagonales se cortan en O. El triángulo AOB mide 18 cm². ¿Cuánto mide el triángulo DOC?',
    datos: [D_TRL],
    solucion: [{ texto: 'AOB y DOC son los triángulos de los costados: miden lo mismo.', ecuacion: junto(['S(DOC) = ', dF('18 cm²')]) }],
    respuesta: [junto('S = '), dF('18 cm²')] });
  EJ5.push({ nivel: 1, titulo: 'Un rombo dentro de un rectángulo',
    figura: figO(medios([[0, 0], [8, 0], [8, 6], [0, 6]], { lleno: true, letra: { M: null, N: null, R: null, T: null }, obj: { tipo: 'examen' }, regiones: [{ puntos: ['M', 'N', 'R', 'T'], opacidad: 0.15 }], alt: 'Un rectángulo de 8 cm por 6 cm con el rombo de sus puntos medios.' })),
    enunciado: 'Un rectángulo mide 8 cm por 6 cm. Se unen los puntos medios de sus cuatro lados. ¿Cuál es el área de la figura de adentro?',
    datos: [D_VAR, 'Área de un rectángulo: base por altura.'],
    solucion: [{ texto: 'El rectángulo mide 48 cm², y la figura de sus puntos medios, la mitad:', ecuacion: junto(['8 · 6 ÷ 2 = ', dF('24 cm²')]) }],
    respuesta: [junto('S = '), dF('24 cm²')] });

  EJ5.push({ nivel: 2, titulo: 'El cuarto jardín',
    figura: ej5(conSegs({ pts: Object.assign({ P: [17, 9] }, PL), vista: { x: [-2, 38], y: [-3, 23] }, rotulos: [{ x: 15.5, y: 2.6, texto: '20', color: 'o' }, { x: 27, y: 9, texto: '25' }, { x: 20, y: 15.5, texto: '30', color: 'i' }, { x: 8.5, y: 9.5, texto: '?' }] },
      ['A', 'B', 'C', 'D'].map(v => ['P', v, { grosor: 'fino' }])), 'Un paralelogramo partido desde un punto P en cuatro triángulos: PAB de 20, PBC de 25, PCD de 30 y PDA con «?».' + NO_ESC),
    enunciado: 'P está dentro del paralelogramo ABCD. Los triángulos PAB, PBC y PCD miden 20 m², 25 m² y 30 m². ¿Cuánto mide PDA?',
    datos: [D_PINT],
    solucion: [{ texto: 'PAB y PCD suman la mitad del paralelogramo, y PBC y PDA, la otra mitad. Las dos mitades son iguales:', ecuacion: junto('20 + 30 = 50') },
      { texto: 'PDA es lo que le falta a PBC para llegar a 50:', ecuacion: junto(['50 − 25 = ', dF('25 m²')]) }],
    respuesta: [junto('S = '), dF('25 m²')] });
  EJ5.push({ nivel: 2, titulo: 'De adentro hacia afuera',
    enunciado: 'Las estacas del medio de los cuatro linderos de un terreno encierran 35 m². ¿Cuánto mide el terreno?',
    datos: [D_VAR],
    solucion: [{ texto: 'Lo de adentro es la mitad del terreno, así que el terreno es el doble:', ecuacion: junto(['2 · 35 = ', dF('70 m²')]) }],
    respuesta: [dF('70 m²')] });
  EJ5.push({ nivel: 2, titulo: 'El triángulo de los puntos medios',
    figura: ej5({ pts: { A: [4, 8], B: [0, 0], C: [12, 0], M: [2, 4], N: [8, 4], K: [6, 0] }, letra: { K: 'K' }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['M', 'N'], ['N', 'K'], ['K', 'M']].map(x => [x[0], x[1], { grosor: 'contorno' }]),
      regiones: [{ puntos: ['M', 'N', 'K'], opacidad: 0.18 }] }, 'Un triángulo ABC con los puntos medios M, N y K de sus lados unidos: queda partido en cuatro triángulos.'),
    enunciado: 'Un triángulo ABC mide 64 cm². M, N y K son los puntos medios de AB, AC y BC. ¿Cuánto mide el triángulo MNK?',
    datos: [D_MED, D_CEV, D_RAZ],
    solucion: [{ texto: 'Desde A, el triángulo AKC es la mitad de ABC; desde K, el triángulo KNC es la mitad de AKC. Igual en cada esquina: cada una mide un cuarto:', ecuacion: junto(['64 · ', frac('1', '4'), ' = 16']) },
      { texto: 'Las tres esquinas se llevan tres cuartos, y queda MNK:', ecuacion: junto(['64 − 3 · 16 = ', dF('16 cm²')]) }],
    respuesta: [junto('S = '), dF('16 cm²')] });
  EJ5.push({ nivel: 2, titulo: 'Un costado desde la diagonal',
    enunciado: 'En el trapecio ABCD, AD es paralelo a BC y las diagonales se cortan en O. El triángulo ABD mide 40 cm² y AOD mide 12 cm². ¿Cuánto mide DOC?',
    datos: [D_TRL],
    solucion: [{ texto: 'ABD está hecho de AOD y AOB, así que AOB es la resta:', ecuacion: junto('40 − 12 = 28') },
      { texto: 'DOC es el otro costado, y mide lo mismo que AOB:', ecuacion: junto(['S(DOC) = ', dF('28 cm²')]) }],
    respuesta: [junto('S = '), dF('28 cm²')] });
  EJ5.push({ nivel: 2, titulo: 'Un cuadrado dentro de otro',
    figura: figO(medios([[0, 0], [10, 0], [10, 10], [0, 10]], { lleno: true, letra: { M: null, N: null, R: null, T: null }, obj: { tipo: 'examen' }, regiones: [{ puntos: ['M', 'N', 'R', 'T'], opacidad: 0.15 }], alt: 'Un cuadrado de 10 cm de lado con el cuadrado girado de sus puntos medios.' })),
    enunciado: 'Una loseta cuadrada de 10 cm de lado tiene dibujado el cuadrado que une los puntos medios de sus lados. ¿Cuál es el área del cuadrado de adentro?',
    datos: [D_VAR, 'Área de un cuadrado: lado por lado.'],
    solucion: [{ texto: 'La loseta mide 100 cm², y lo de adentro, la mitad:', ecuacion: junto(['10 · 10 ÷ 2 = ', dF('50 cm²')]) }],
    respuesta: [junto('S = '), dF('50 cm²')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: C, A, E, B, D).
  EJ5.push({ nivel: 3, titulo: 'Un triángulo entre paralelas',
    figura: ej5(conSegs({ pts: Object.assign({ E: [33, 10] }, PL), vista: { x: [-2, 38], y: [-3, 23] }, regiones: [{ puntos: ['A', 'E', 'D'], opacidad: 0.2 }] }, [['A', 'E', { grosor: 'contorno' }], ['E', 'D', { grosor: 'contorno' }]]),
      'Un terreno con forma de paralelogramo ABCD con un punto E en el lado BC; el triángulo AED está sombreado.'),
    enunciado: 'Un terreno con forma de paralelogramo ABCD mide 480 m². E es un punto cualquiera del lindero BC. ¿Cuánto mide el triángulo AED?',
    alternativas: ['120 m²', '480 m²', '240 m²', '160 m²', '360 m²'],
    datos: [D_AREA, D_PAR],
    solucion: [{ texto: 'AED tiene la base AD, igual a la del paralelogramo, y su altura desde E es la distancia entre AD y BC, que son paralelos: la misma altura del paralelogramo.', ecuacion: junto(['480 ÷ 2 = ', dF('240 m²')]) },
      { texto: '120 m² es un cuarto; 480 m² es el terreno entero; 160 m² es un tercio; 360 m² son tres cuartos.' }],
    respuesta: [junto('S = '), dF('240 m²')], fuente: 'una pregunta parecida de San Marcos, admisión 2027-I (triángulos de igual base entre paralelas).' });
  EJ5.push({ nivel: 3, titulo: 'Un punto en un rectángulo',
    enunciado: 'P está dentro de un rectángulo ABCD de 96 m². Los triángulos PAB y PBC miden 20 m² y 30 m². ¿Cuánto mide PDA?',
    alternativas: ['18 m²', '30 m²', '28 m²', '48 m²', '20 m²'],
    datos: [D_PINT],
    solucion: [{ texto: 'PAB y PCD suman la mitad, 48 m², así que PCD mide 28 m². PBC y PDA suman la otra mitad:', ecuacion: junto(['48 − 30 = ', dF('18 m²')]) },
      { texto: '30 m² copia PBC; 28 m² es PCD; 48 m² es la mitad entera; 20 m² copia PAB.' }],
    respuesta: [junto('S = '), dF('18 m²')] });
  EJ5.push({ nivel: 3, titulo: 'Puntos medios y diagonales',
    figura: figO(medios([[0, 0], [9, -3], [14, 2], [5, 11]], { letra: { M: null, N: null, R: null, T: null }, obj: { tipo: 'examen' }, diag: [0, 0], alt: 'Un cuadrilátero con sus diagonales punteadas y el paralelogramo de sus puntos medios.' })),
    enunciado: 'Un cuadrilátero tiene diagonales de 10 cm y 14 cm, que se cortan a escuadra. ¿Cuál es el área del paralelogramo que forman los puntos medios de sus lados?',
    alternativas: ['70 cm²', '17,5 cm²', '140 cm²', '24 cm²', '35 cm²'],
    datos: [D_DIAG, D_VAR],
    solucion: [{ texto: 'Con diagonales a escuadra, el cuadrilátero mide la mitad de su producto:', ecuacion: junto('S = 10 · 14 ÷ 2 = 70') },
      { texto: 'El paralelogramo de los puntos medios tiene la mitad:', ecuacion: junto(['70 ÷ 2 = ', dF('35 cm²')]) },
      { texto: '70 cm² es el cuadrilátero entero; 17,5 cm² divide entre 2 otra vez; 140 cm² es el rectángulo de las diagonales; 24 cm² suma las diagonales.' }],
    respuesta: [junto('S = '), dF('35 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'Los costados del trapecio',
    figura: ej5({ pts: { A: [3, 9], D: [9, 9], B: [0, 0], C: [12, 0], O: [6, 6] }, segs: [['A', 'D', { color: 'o', grosor: 'variable' }], ['B', 'C', { color: 'i', grosor: 'variable' }], ['D', 'C'], ['B', 'A'], ['A', 'C'], ['B', 'D']].map(x => [x[0], x[1], x[2] || { grosor: 'contorno' }]),
      regiones: [{ puntos: ['A', 'O', 'B'], opacidad: 0.2 }], lados: [lado('A', 'D', '6 cm', { color: 'o', ref: 'O' }), lado('B', 'C', '12 cm', { color: 'i', ref: 'O' })] },
      'Un trapecio ABCD de bases AD de 6 cm y BC de 12 cm, con sus diagonales cruzadas en O; el triángulo AOB está sombreado.'),
    enunciado: 'El trapecio ABCD tiene bases AD = 6 cm y BC = 12 cm, y altura de 9 cm. Sus diagonales se cortan en O, y el triángulo AOD mide 9 cm². ¿Cuánto mide AOB?',
    alternativas: ['36 cm²', '18 cm²', '9 cm²', '27 cm²', '24 cm²'],
    datos: [D_TRAP, D_TRL, D_AREA, 'Los triángulos AOD y COB son semejantes, con razón AD ÷ BC.'],
    solucion: [{ texto: 'COB es la copia de AOD al doble: su altura mide el doble que la de AOD, y las dos suman 9 cm, así que la de COB es 6 cm:', ecuacion: junto(['S(COB) = 12 · 6 ÷ 2 = 36']) },
      { texto: 'El trapecio entero, con la semisuma de sus bases por la altura:', ecuacion: junto(['(6 + 12) ÷ 2 · 9 = 81']) },
      { texto: 'Los dos costados miden lo mismo y se reparten lo que queda:', ecuacion: junto(['81 − 9 − 36 = 36', FL, '36 ÷ 2 = ', dF('18 cm²')]) },
      { texto: '36 cm² es COB o los dos costados juntos; 9 cm² copia AOD; 27 cm² es AOD más un costado; 24 cm² reparte el trapecio de otra forma.' }],
    respuesta: [junto('S = '), dF('18 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'Tres jardines conocidos',
    enunciado: 'Una plaza con forma de paralelogramo mide 200 m². Una pileta P adentro la parte en cuatro jardines: PAB mide 40 m² y PBC, 50 m². ¿Cuánto mide PCD?',
    alternativas: ['40 m²', '50 m²', '100 m²', '60 m²', '70 m²'],
    datos: [D_PINT],
    solucion: [{ texto: 'PAB y PCD son de lados opuestos, y suman la mitad, 100 m²:', ecuacion: junto(['100 − 40 = ', dF('60 m²')]) },
      { texto: '40 m² copia PAB; 50 m² copia PBC; 100 m² es la mitad entera; 70 m² resta de 100 la diferencia que no es.' }],
    respuesta: [junto('S = '), dF('60 m²')] });

  // ---------- Predice de la idea 5 ----------
  const PRED5 = 'Un terreno de cuatro lados cualquiera mide 800 m². Se pone una estaca en el punto medio de cada lindero y se unen las cuatro estacas. ¿Cuánto mide el terreno del medio?';
  const QV = [[0, 0], [36, 4], [30, 26], [6, 20]];
  // DM y MT, que nombra el primer paso, se ven en ese paso y el siguiente (lector del cierre: no estaban trazadas).
  const MIRA5 = medios(QV, { dentro: 3, letra: {}, diag: [0, 2], segs: [['D', 'M', { grosor: 'fino', hasta: 1 }], ['M', 'T', { grosor: 'fino', hasta: 1 }]],
    regiones: [{ puntos: ['A', 'M', 'T'], color: 'o', opacidad: 0.28, desde: 1 }, { puntos: ['C', 'R', 'N'], color: 'o', opacidad: 0.28, desde: 1 }, { puntos: ['B', 'N', 'M'], color: 'i', opacidad: 0.28, desde: 2 }, { puntos: ['D', 'T', 'R'], color: 'i', opacidad: 0.28, desde: 2 }, { puntos: ['M', 'N', 'R', 'T'], opacidad: 0.12, desde: 3 }],
    alt: 'El terreno ABCD con sus diagonales punteadas y las estacas M, N, R y T en el medio de cada lindero: las cuatro esquinas recortadas y el paralelogramo del medio.' });

  // «Así se resuelve» (tres tipos, otro contexto que «Ahora tú»): el jardín que falta, el terreno de las estacas y el
  // costado del trapecio.
  function resuelveRel(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const S = 20 * r.ent(10, 40), a = r.ent(2, S / 2 / 10 - 1) * 10, c = S / 2 - a;
      return {
        enunciado: `Una plaza con forma de paralelogramo ABCD mide ${m2(S)}. Su pileta P parte la plaza en cuatro jardines, y el jardín PAB mide ${m2(a)}. ¿Cuánto mide el jardín PCD?`,
        datos: [D_PINT],
        dibujo: figO(plaza(14, 20 * a / (S / 2), { s1: f(a), s2: '?', alt: `La plaza ABCD con la pileta P; el jardín PAB mide ${m2(a)} y el jardín PCD lleva «?».` + NO_ESC })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el jardín PCD.' },
          { tipo: 'datos', texto: `La plaza mide ${m2(S)}, y el jardín PAB, del lado opuesto, ${m2(a)}.` },
          { tipo: 'regla', texto: 'PAB y PCD tienen sus bases en dos lados opuestos de igual largo, y sus alturas desde P suman la altura de la plaza: juntos son la mitad.', ecuacion: junto([S1, ' + ', S2, ' = ', frac('S', '2')]) },
          { tipo: 'cuentas', texto: 'La mitad de la plaza, menos PAB:', ecuacion: junto([`${f(S)} ÷ 2 = ${f(S / 2)}`, FL, `${f(S / 2)} − ${f(a)} = `, dF(m2(c))]) },
          { tipo: 'sentido', texto: 'Si la pileta se corre hacia AB, PAB se achica y PCD crece, pero los dos siguen sumando la mitad.' },
        ],
        respuesta: [junto('S = '), dF(m2(c))],
      };
    }
    if (t === 1) {
      const S = 40 * r.ent(10, 60);
      return {
        enunciado: `Un terreno de cuatro lados mide ${m2(S)}. Con estacas en el medio de cada lindero se marca un corral. ¿Cuánto mide el corral?`,
        datos: [D_VAR],
        dibujo: figO(medios(QV, { letra: { M: null, N: null, R: null, T: null }, alt: 'Un terreno de cuatro lados con estacas en el medio de cada lindero; el corral las une.' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área del corral, el cuadrilátero de las estacas.' },
          { tipo: 'datos', texto: `El terreno mide ${m2(S)}, y las estacas están en los puntos medios de sus linderos.` },
          { tipo: 'regla', texto: 'Los puntos medios de un cuadrilátero forman un paralelogramo con la mitad de su área: las cuatro esquinas recortadas suman la otra mitad.', ecuacion: junto(['S(medios) = ', frac('S', '2')]) },
          { tipo: 'cuentas', texto: 'La mitad del terreno:', ecuacion: junto([`${f(S)} ÷ 2 = `, dF(m2(S / 2))]) },
          { tipo: 'sentido', texto: 'No hizo falta conocer los linderos: la mitad vale para cualquier forma.' },
        ],
        respuesta: [junto('S = '), dF(m2(S / 2))],
      };
    }
    const u = r.ent(3, 15), T = u + r.ent(4, 30);
    return {
      enunciado: `Una ventana con forma de trapecio ABCD, con AD paralelo a BC, tiene dos varillas en sus diagonales, que se cruzan en O. El triángulo ABD mide ${dm2(T)} y AOD, ${dm2(u)}. ¿Cuánto mide DOC?`,
      datos: [D_TRL],
      dibujo: figO(fg({ pts: { A: [3, 9], D: [9, 9], B: [0, 0], C: [12, 0], O: [6, 6] }, segs: [['A', 'D'], ['D', 'C'], ['C', 'B'], ['B', 'A'], ['A', 'C'], ['B', 'D']].map(x => [x[0], x[1], { grosor: 'contorno' }]),
        regiones: [{ puntos: ['A', 'O', 'D'], opacidad: 0.12 }, { puntos: ['D', 'O', 'C'], opacidad: 0.22 }], alto: 190, alt: 'Una ventana con forma de trapecio ABCD con sus dos diagonales cruzadas en O; el triángulo DOC está sombreado.' })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el triángulo DOC, uno de los costados.' },
        { tipo: 'datos', texto: `ABD mide ${dm2(T)}; AOD, el de arriba, mide ${dm2(u)}.` },
        { tipo: 'regla', texto: 'En el trapecio, los triángulos de los costados miden lo mismo: AOB y DOC.', ecuacion: junto(['S(AOB) = S(DOC)']) },
        { tipo: 'cuentas', texto: 'ABD está hecho de AOD y AOB:', ecuacion: junto([`${f(T)} − ${f(u)} = ${f(T - u)}`, FL, 'S(DOC) = ', dF(dm2(T - u))]) },
        { tipo: 'sentido', texto: 'Es menor que ABD, porque es una parte de ACD, que mide lo mismo que ABD.' },
      ],
      respuesta: [junto('S = '), dF(dm2(T - u))],
    };
  }
  // «Ahora tú» de la idea 5. Tipos: el punto dentro, el cuarto triángulo, Varignon, Varignon al revés y el costado del
  // trapecio (examen).
  function casoPdentro(r) {
    const S = 4 * r.ent(6, 60), a = r.ent(1, S / 2 - 1);
    if (Math.abs(a - S / 4) < 1e-9) return null;
    return { pregunta: `P está dentro del paralelogramo ABCD de ${m2(S)}. El triángulo PAB mide ${m2(a)}. ¿Cuánto mide el triángulo PCD?`,
      datos: [D_PINT],
      opciones: ops(S / 2 - a, [
        { id: 'igual', valor: a, error: 'GE-AR7', siFuera: 'Serían iguales solo con P a la misma distancia de AB y de CD. Lo que se sabe es que juntos suman la mitad.' },
        { id: 'resto', valor: S - a, error: 'GE-AR7', siFuera: 'Restar del total está bien pensado, pero PAB y PCD juntos son solo la mitad: faltan PBC y PDA.' },
        { id: 'cuarto', valor: S / 4, error: 'GE-AR7', siFuera: 'Un cuarto sería cierto con P a media altura. Aquí PAB ya dice dónde está P.' },
      ], m2),
      solucion: { texto: 'PAB y PCD suman la mitad del paralelogramo.', ecuacion: junto([`${f(S)} ÷ 2 − ${f(a)} = `, dF(m2(S / 2 - a))]) } };
  }
  function casoCuatro(r) {
    const a = r.ent(5, 40), c = r.ent(5, 40), b = r.ent(5, Math.min(a + c - 3, 60)), d = a + c - b;
    if (d <= 0 || b === d) return null;
    return { pregunta: `P está dentro del paralelogramo ABCD. Los triángulos PAB, PBC y PCD miden ${m2(a)}, ${m2(b)} y ${m2(c)}. ¿Cuánto mide PDA?`,
      datos: [D_PINT],
      opciones: ops(d, [
        { id: 'copia', valor: b, error: 'GE-AR7', siFuera: 'PBC y PDA no tienen por qué ser iguales: lo que se iguala son las dos sumas, PAB + PCD y PBC + PDA.' },
        { id: 'mal', valor: a + b - c, error: 'GE-AR7', siFuera: 'Sumar y restar está bien, pero los que van juntos son los de lados opuestos: PAB con PCD, y PBC con PDA.' },
        { id: 'prom', valor: (a + b + c) / 3, error: 'GE6', siFuera: 'Los triángulos no miden lo mismo: se reparten según dónde esté P. Lo que se conserva son las sumas de los opuestos.' },
      ], x => ap(x, 'm²')),
      solucion: { texto: 'Los triángulos de lados opuestos suman lo mismo: la mitad.', ecuacion: junto([`${a} + ${c} − ${b} = `, dF(m2(d))]) } };
  }
  function casoVar(r) {
    const S = 2 * r.ent(10, 400);
    return { pregunta: `Un cuadrilátero mide ${cm2(S)}. ¿Cuál es el área del paralelogramo que forman los puntos medios de sus lados?`,
      datos: [D_VAR],
      opciones: ops(S / 2, [
        { id: 'cuarto', valor: S / 4, error: 'GE-AR7', siFuera: 'Un cuarto es lo que recortan dos esquinas opuestas. Las cuatro esquinas juntas recortan la mitad.' },
        { id: 'igual', valor: S, error: 'GE-AR7', siFuera: 'El paralelogramo queda adentro: le faltan las cuatro esquinas.' },
        { id: 'tres', valor: 3 * S / 4, error: 'GE-AR7', siFuera: 'Las cuatro esquinas suman la mitad, no un cuarto: queda la mitad.' },
      ], x => ap(x, 'cm²')),
      solucion: { texto: 'El paralelogramo de los puntos medios mide la mitad.', ecuacion: junto([`${f(S)} ÷ 2 = `, dF(cm2(S / 2))]) } };
  }
  function casoVarInv(r) {
    const X = r.ent(8, 300);
    return { pregunta: `Las estacas del medio de los cuatro linderos de un terreno encierran ${m2(X)}. ¿Cuánto mide el terreno?`,
      datos: [D_VAR],
      opciones: ops(2 * X, [
        { id: 'igual', valor: X, error: 'GE-AR7', siFuera: `${m2(X)} es lo de adentro; el terreno tiene además las cuatro esquinas.` },
        { id: 'cuatro', valor: 4 * X, error: 'GE-AR7', siFuera: 'Cuatro veces sería si lo de adentro fuera un cuarto, como el triángulo de los puntos medios. En el cuadrilátero es la mitad.' },
        { id: 'mitad', valor: 1.5 * X, error: 'GE-AR7', siFuera: 'Las esquinas no son la mitad de lo de adentro: suman tanto como lo de adentro.' },
      ], m2),
      solucion: { texto: 'Lo de adentro es la mitad del terreno.', ecuacion: junto([`2 · ${f(X)} = `, dF(m2(2 * X))]) } };
  }
  function casoTrapLat(r) {
    const u = r.ent(3, 20), T = u + r.ent(4, 40);
    return { pregunta: `En el trapecio ABCD, AD es paralelo a BC y las diagonales se cortan en O. El triángulo ABD mide ${cm2(T)} y AOD mide ${cm2(u)}. ¿Cuánto mide DOC?`,
      datos: [D_TRL],
      opciones: ops(T - u, [
        { id: 'arriba', valor: u, error: 'GE-AR12', siFuera: 'AOD es el triángulo de arriba, no un costado. Los costados son AOB y DOC.' },
        { id: 'entero', valor: T, error: 'GE-AR12', siFuera: `ABD está hecho de AOD y AOB: falta quitarle los ${cm2(u)} de AOD.` },
        { id: 'mitad', valor: T / 2, error: 'GE-AR2', siFuera: 'O no es el punto medio de BD, así que BD no parte en mitades: se resta AOD.' },
      ], cm2),
      solucion: { texto: 'AOB es ABD menos AOD, y DOC mide lo mismo que AOB.', ecuacion: junto([`${f(T)} − ${f(u)} = `, dF(cm2(T - u))]) } };
  }

  // ======================= En el mundo: las esquinas dobladas al centro (idea 5) =======================
  // El doblez de las cuatro esquinas al centro (en inglés, «blintz fold»; Origami Resource Center) empieza muchas figuras
  // de origami. Sus dobleces unen los puntos medios de los lados, y la regla dice por qué las cuatro solapas tapan justo
  // el cuadrado que queda: es la mitad del papel. Se comprueba con una hoja. Reemplaza a Varignon en el cierre (3 dic):
  // era historia, no una consecuencia. Números propios (20 cm), no los de Predice (800 m²).
  const PAPEL = { A: [0, 0], B: [8, 0], C: [8, 8], D: [0, 8], M: [4, 0], N: [8, 4], R: [4, 8], T: [0, 4], O: [4, 4] };
  const MUNDO_VAR = {
    hecho: 'Cuatro esquinas dobladas al centro tapan justo la mitad',
    parrafos: [
      'En el origami, el arte japonés de doblar papel, muchas figuras empiezan igual: se llevan las cuatro esquinas de un papel cuadrado hasta su centro. Los dobleces pasan por los puntos medios de los lados, y queda un cuadrado más chico con dos capas de papel.',
      ['Ese cuadrado chico es el que forman los puntos medios de los lados, así que mide la mitad del papel:',
        { linea: junto(['S(medios) = ', frac('S', '2')]) },
        'Por eso las cuatro esquinas dobladas lo tapan justo, sin dejar huecos y sin que una solapa pise a otra.'],
    ],
    figura: figO(fg({ pts: PAPEL, letra: { A: null, B: null, C: null, D: null, M: null, N: null, R: null, T: null, O: null },
      segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(x => [x[0], x[1], { grosor: 'contorno' }])
        .concat([['M', 'N'], ['N', 'R'], ['R', 'T'], ['T', 'M']].map(x => [x[0], x[1], { grosor: 'fino', discontinua: true }]),
          [['A', 'O'], ['B', 'O'], ['C', 'O'], ['D', 'O']].map(x => [x[0], x[1], { grosor: 'fino', discontinua: true }])),
      regiones: [{ puntos: ['A', 'M', 'T'], color: 'o', opacidad: 0.22 }, { puntos: ['B', 'N', 'M'], color: 'i', opacidad: 0.22 }, { puntos: ['C', 'R', 'N'], color: 'o', opacidad: 0.22 },
        { puntos: ['D', 'T', 'R'], color: 'i', opacidad: 0.22 }, { puntos: ['M', 'N', 'R', 'T'], opacidad: 0.06 }],
      vista: { x: [-1, 9], y: [-1, 9] }, alto: 210,
      alt: 'Un papel cuadrado con los dobleces punteados que unen los puntos medios de sus lados; las cuatro esquinas, sombreadas, se doblan hasta el centro y tapan el cuadrado del medio.' })),
    pregunta: {
      texto: 'Un papel cuadrado de 20 cm de lado se dobla llevando sus cuatro esquinas al centro. ¿Cuánto mide el cuadrado que queda?',
      opciones: [
        { id: 'c', texto: '200 cm²', correcta: true },
        { id: 'cuarto', texto: '100 cm²', error: 'GE-AR7',
          siFuera: 'Un cuarto es lo que pasa con los puntos medios de un triángulo. En el cuadrado, las cuatro esquinas suman la mitad del papel, y lo que queda es la otra mitad.' },
        { id: 'igual', texto: '400 cm²', error: 'GE-AR7',
          siFuera: 'Es cierto que no se corta nada del papel, pero el cuadrado que queda es más chico: las esquinas se doblaron encima de él, en dos capas.' },
        { id: 'medir', texto: 'No se sabe sin medir los dobleces', error: 'GE6',
          siFuera: 'Los dobleces se ven inclinados, pero pasan por los puntos medios de los lados, y eso ya dice que encierran la mitad del papel.' },
      ],
      porque: 'Los dobleces unen los puntos medios de los lados, y lo que encierran es la mitad del papel: el papel mide 400 cm², y su mitad, 200 cm².',
    },
    fuente: 'Origami Resource Center, «Blintz fold» (las cuatro esquinas al centro); se comprueba doblando una hoja.',
  };

  const ideaRel = {
    id: 'relaciones-cuadrilateros',
    titulo: 'Mitades escondidas en cuadriláteros',
    pregunta: '¿Qué parte de un cuadrilátero encierran los puntos medios de sus lados?',
    temas: ['Relaciones entre áreas de cuadriláteros'],
    pieza: GO,
    aprendizaje: 'Un punto dentro de un paralelogramo forma con dos lados opuestos triángulos que suman la mitad; los puntos medios de un cuadrilátero encierran la mitad.',
    actividad: 'Mover la pileta de una plaza y mirar dos de sus cuatro jardines.',
    // Lee: la plaza, los dos jardines enfrentados, los costados del trapecio y qué mirar. No dice nada de los puntos
    // medios (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Una plaza con cuatro jardines', texto: 'Esta plaza tiene forma de paralelogramo, con una pileta P adentro. De la pileta salen cuatro caminos a las esquinas, que la parten en cuatro jardines triangulares.',
          pieza: GO, dibujo: figO(plaza(14, 8, { alt: 'Una plaza con forma de paralelogramo ABCD con una pileta P y cuatro caminos a las esquinas.' })) },
        { titulo: 'Dos jardines enfrentados', texto: 'Los jardines PAB y PCD tienen sus bases en dos lados opuestos de la plaza, que son paralelos y miden lo mismo. Sus alturas son las distancias de la pileta a cada uno de esos lados.' },
        { titulo: 'Los costados de un trapecio', texto: 'En un trapecio ABCD, con AD paralelo a BC, los triángulos ABD y ACD tienen la misma base AD y la misma altura. Si a los dos se les quita el triángulo de arriba, AOD, quedan los triángulos de los costados, AOB y DOC, que miden lo mismo.',
          pieza: GO, dibujo: figO(fg({ pts: { A: [3, 9], D: [9, 9], B: [0, 0], C: [12, 0], O: [6, 6] }, segs: [['A', 'D'], ['D', 'C'], ['C', 'B'], ['B', 'A'], ['A', 'C'], ['B', 'D']].map(x => [x[0], x[1], { grosor: 'contorno' }]),
            regiones: [{ puntos: ['A', 'O', 'B'], color: 'o', opacidad: 0.22 }, { puntos: ['D', 'O', 'C'], color: 'o', opacidad: 0.22 }], alto: 180, alt: 'Un trapecio ABCD con sus diagonales cruzadas en O; los triángulos de los costados, AOB y DOC, están sombreados.' })) },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve la pileta por la plaza. Mira cuánto mide cada uno de los dos jardines enfrentados, y cuánto suman juntos.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GO,
      consigna: 'La plaza de un barrio de Juliaca tiene forma de paralelogramo y mide 600 m². Su pileta P la parte en cuatro jardines.',
      mision: { texto: 'Mueve la pileta hasta que el jardín de abajo mida el triple que el de arriba.', logrado: v => v.py === 15,
        bien: 'Listo: 225 m² abajo y 75 m² arriba. Juntos, 300 m².' },
      voz: 'Mueve la pileta. Suma los dos jardines enfrentados.',
      leyenda: [
        { s: 'P', t: 'la pileta' },
        { s: S1, t: 'el jardín de abajo, PAB' },
        { s: S2, t: 'el jardín de arriba, PCD' },
        { s: 'A, B, C, D', t: 'las esquinas de la plaza' },
      ],
      controles: [
        { id: 'px', etiqueta: 'P a lo ancho', min: 8, max: 28, paso: 2, inicio: 14, unidad: 'm', decimales: 0 },
        { id: 'py', etiqueta: 'P a lo alto', min: 2, max: 18, paso: 1, inicio: 6, unidad: 'm', decimales: 0 },
      ],
      dibujo: v => ({ datos: plazaJuego(v.px, v.py), estado: {} }),
      arrastres: [{ id: 'pileta-p', etiqueta: 'pileta P', donde: v => enPantalla(plazaJuego(v.px, v.py), [v.px, v.py]),
        mover: (q, v) => { const p = alPlano(plazaJuego(v.px, v.py), q); return { px: p[0], py: p[1] }; } }],
      lectura: lecturaPlaza,
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['El terreno mide 800 m².', 'Las estacas M, N, R y T están en el punto medio de cada lindero.'],
      voz: 'Ahora no es un paralelogramo: es un terreno cualquiera.',
      opciones: [
        { id: 'c', texto: '400 m²', correcta: true },
        { id: 'cuarto', texto: '200 m²', error: 'GE-AR7', siFuera: 'Un cuarto pasa en un triángulo con los puntos medios de sus lados. Aquí las cuatro esquinas que se recortan suman la mitad, no tres cuartos.' },
        { id: 'igual', texto: '800 m²', error: 'GE-AR7', siFuera: 'El terreno del medio queda adentro: le faltan las cuatro esquinas que se recortan.' },
        { id: 'depende', texto: 'Depende de la forma', error: 'GE6', siFuera: 'Su forma depende del terreno, pero su área no: las esquinas recortadas siempre suman lo mismo, por la diagonal que las parte.' },
      ],
      dibujo: figO(medios(QV, { rotulos: [{ x: 18, y: 12, texto: '?' }], alt: 'Un terreno de cuatro lados ABCD con estacas M, N, R y T en el medio de cada lindero, unidas por una línea punteada; el terreno del medio lleva «?».' })),
      revelar: figO(medios(QV, { lleno: true, regiones: [{ puntos: ['M', 'N', 'R', 'T'], opacidad: 0.16 }], alt: 'El terreno del medio, el paralelogramo MNRT, sombreado: es la mitad del terreno.' })),
      coincide: 'Coincide: las cuatro esquinas recortadas suman la mitad, y el terreno del medio es la otra mitad.',
      noCoincide: 'Revisemos: con cada diagonal, dos esquinas suman un cuarto. Las cuatro suman la mitad: quedan 400 m².',
    },
    mira: {
      haz: ['Mira la esquina de C', 'Traza la otra diagonal', 'Suma las cuatro esquinas'],
      pieza: GO,
      datos: MIRA5,
      voz: 'Una diagonal parte el problema en triángulos conocidos.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Se traza la diagonal BD. La esquina AMT es la mitad de la mitad de ABD: DM parte ABD en dos, y MT parte AMD en dos.', ecuacion: junto(['S(AMT) = ', frac('1', '4'), ' · S(ABD)']) },
        { estado: { corte: 1 }, texto: 'Lo mismo pasa con la esquina CRN en el triángulo CBD. Las dos esquinas juntas son un cuarto de todo el terreno:', ecuacion: junto(['800 · ', frac('1', '4'), ' = 200']) },
        { estado: { corte: 2 }, texto: 'Con la diagonal AC, las esquinas de B y de D también suman un cuarto: otros 200 m².' },
        { estado: { corte: 3 }, texto: 'Las cuatro esquinas suman la mitad del terreno, y el terreno del medio es la otra mitad:', ecuacion: junto('800 − 400 = 400') },
      ],
    },
    regla: {
      texto: 'Si P está dentro de un paralelogramo, los triángulos que forma con dos lados opuestos suman la mitad de su área. Los puntos medios de los lados de cualquier cuadrilátero forman un paralelogramo con la mitad de su área. En un trapecio, las diagonales dejan dos triángulos en los costados que miden lo mismo.',
      // La tercera igualdad es la del trapecio de «Lee» (antes la frase no tenía fórmula; lector del cierre).
      ecuacion: [junto([S1, ' + ', S2, ' = ', frac('S', '2')]), RL, junto(['S(medios) = ', frac('S', '2')]), RL, junto('S(AOB) = S(DOC)')],
      condicion: 'S es el área del paralelogramo o del cuadrilátero. En la primera, P está dentro y S₁ y S₂ son los triángulos sobre dos lados opuestos. En la tercera, ABCD es un trapecio con AD paralelo a BC, y sus diagonales se cortan en O.',
      voz: 'Una diagonal o un lado opuesto esconden la mitad.',
      dibujo: figO(plaza(14, 8, { s1: 'S₁', s2: 'S₂', alt: 'Un paralelogramo con un punto P adentro: S₁ sobre un lado y S₂ sobre el lado opuesto.' })),
    },
    mundo: MUNDO_VAR,
    resuelve: { pieza: GO, generar: resuelveRel },
    ahoraTu: {
      pieza: GO,
      voz: 'Busca la mitad escondida: lados opuestos o puntos medios.',
      generar(s) { return conCuatro([casoPdentro, casoCuatro, casoVar, casoVarInv, casoTrapLat][s % 5], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas =======================
  // Mesa «Superficies que se cortan» (Mesa 7, 22 dic 2026; docs/3d.md): cinco superficies reales en su lugar, cada una en
  // su propio plano. Al ponerla de frente se ve su forma verdadera; el corte mueve piezas rígidas hasta armar un
  // rectángulo de la misma área. Todo sale de nucleo/areas3d.js (pieza geo-areas-3d). La cometa de la mesa es un rombo
  // (auditoría del 22 dic 2026): sus varillas d₁ y d₂ se cruzan por el medio, que es la regla de la idea 3. La cometa de
  // la Predice de la idea 4 no se cruza por el medio y aquí no se ve. Por eso d₁ y d₂ tienen sus controles, y b y h
  // quedan apagados en la cometa (Teoria.actuan).
  const areas3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/areas3d.js') : self.Areas3d);
  const a3 = v => areas3d().escena(v);
  const entero3 = v => v.corte >= 0.85;
  const mesaCortes = {
    id: 'superficies-3d', titulo: 'Superficies que se cortan', pieza: 'geo-areas-3d',
    consigna: 'Elige una superficie y mira cómo se corta y se arma como rectángulo. Gírala, o ponla de frente para ver su forma verdadera.',
    controles: [
      { id: 'caso', etiqueta: 'Superficie', opciones: [{ valor: 'carpa', texto: 'Carpa' }, { valor: 'techo', texto: 'Techo' }, { valor: 'vela', texto: 'Vela' }, { valor: 'cometa', texto: 'Cometa' }, { valor: 'mural', texto: 'Mural' }], inicio: 'carpa' },
      { id: 'mira', etiqueta: 'Vista', opciones: [{ valor: 'lugar', texto: 'En su lugar' }, { valor: 'frente', texto: 'De frente' }], inicio: 'lugar' },
      { id: 'b', etiqueta: 'b', color: 'c-o', min: 3, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 },
      { id: 'h', etiqueta: 'h', color: 'c-h', min: 3, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 },
      { id: 'd1', etiqueta: 'd₁', color: 'c-o', min: 3, max: 6, paso: 1, inicio: 6, unidad: '', decimales: 0 },
      { id: 'd2', etiqueta: 'd₂', color: 'c-i', min: 3, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0 },
      { id: 'corte', etiqueta: 'Corte', min: 0, max: 1, paso: 0.05, inicio: 0, unidad: '', decimales: 2, auto: { velocidad: 0.2, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: a3(v).datos, estado: {} }),
    lectura: v => {
      const S = `${f(a3(v).S)} ${a3(v).unidad}`;
      if (v.caso === 'techo') return ['S = (', dI(f(v.b + 4)), ' + ', dO(f(v.b)), ') ÷ 2 · ', dH(f(v.h)), ` = ${S}`];
      if (v.caso === 'cometa') return ['S = ', dO(f(a3(v).datos.b)), ' · ', dI(f(a3(v).datos.h)), ` ÷ 2 = ${S}`];
      return ['S = ', dO(f(v.b)), ' · ', dH(f(v.h)), v.caso === 'mural' ? ` = ${S}` : ` ÷ 2 = ${S}`];
    },
    invitaciones: [
      { texto: 'Pon de frente la carpa y consigue que su cara mida 10 m².',
        logrado: v => v.caso === 'carpa' && v.mira === 'frente' && casi(a3(v).S, 10),
        bien: 'Esa altura va por la tela inclinada. El mástil, vertical, mide menos.',
        pista: 'La base por la altura tiene que dar 20.' },
      { texto: 'Pausa el corte del techo cuando la cara ya sea un rectángulo.',
        logrado: v => v.caso === 'techo' && entero3(v),
        bien: 'El rectángulo tiene la misma altura, y su base es la semisuma de B y b.',
        pista: 'Lleva el control «Corte» hasta 1.' },
      { texto: 'Guarda una vela y un mural en que el mural tenga justo el doble de área.',
        logrado: (v, gs) => ['vela', 'mural'].includes(v.caso) && gs.some(g => a3(g).S === a3(v).S && g.caso === v.caso) && gs.some(g => g.caso !== v.caso && ['vela', 'mural'].includes(g.caso) && casi(a3(g.caso === 'mural' ? g : v).S, 2 * a3(g.caso === 'mural' ? v : g).S)),
        bien: 'Con el mismo producto b · h, el paralelogramo mide el doble que el triángulo.',
        pista: 'Guarda una vela, cambia solo la superficie a «Mural» y guarda otra vez.' },
      { texto: 'Haz una cometa y pausa cuando sus dos piezas estén a medio voltear.',
        logrado: v => v.caso === 'cometa' && v.corte > 0.35 && v.corte < 0.65,
        bien: 'Las piezas se voltean como una hoja: cambian de lugar, no de área.',
        pista: 'Lleva el control «Corte» cerca de 0,5.' },
      { texto: 'Guarda dos techos de distintas medidas y la misma área.',
        logrado: (v, gs) => v.caso === 'techo' && gs.some(g => g.caso === 'techo' && g.b === v.b && g.h === v.h) && gs.some(g => g.caso === 'techo' && g.h !== v.h && casi(a3(g).S, a3(v).S)),
        bien: 'Uno es más ancho y el otro, más alto: semisuma por altura da lo mismo.',
        pista: 'Prueba con b = 4 y h = 4. Después baja h a 3 y busca b.' },
    ],
  };

  // Mesa 1 (idea 1), más rica que su idea: A se mueve en las dos direcciones (cambia la altura) y C estira la base. Se ve
  // que el área depende solo de la base y de la altura, también con la altura fuera.
  const triLibre = (ax, ay, cx) => chacra({ c: cx, h: ay, ax, b: 'b', hT: 'h', vista: { x: [-5, 13], y: [-1.5, 7] }, alto: 220,
    alt: `Un triángulo de base ${f(cx)} y altura ${f(ay)}${ax < 0 || ax > cx ? ', con la altura fuera del lado' : ''}.` });
  const areaTri = v => areaDe([[v.ax, v.ay], [0, 0], [v.cx, 0]]);
  const alturaFuera = v => v.ax < 0 || v.ax > v.cx;
  const MAX_TRI = (() => { let m = 0; for (let ay = 0.5; ay <= 6; ay += 0.5) for (let cx = 1; cx <= 8; cx += 0.5) m = Math.max(m, areaTri({ ax: 1, ay, cx })); return m; })();
  const mesaTri = {
    id: 'triangulo-libre', titulo: 'Base y altura libres', pieza: GO,
    consigna: 'Arrastra A a cualquier lado y C por la base. Busca dos triángulos distintos con la misma área.',
    controles: [
      { id: 'ax', etiqueta: 'A a lo ancho', min: -4, max: 12, paso: 0.5, inicio: 1, unidad: '', decimales: 1 },
      { id: 'ay', etiqueta: 'A a lo alto', min: 0.5, max: 6, paso: 0.5, inicio: 3, unidad: '', decimales: 1, color: 'c-h' },
      { id: 'cx', etiqueta: 'base BC', min: 1, max: 8, paso: 0.5, inicio: 4, unidad: '', decimales: 1, color: 'c-o' },
    ],
    dibujo: v => ({ datos: triLibre(v.ax, v.ay, v.cx), estado: {} }),
    arrastres: [
      { id: 'vertice-a', etiqueta: 'vértice A', donde: v => enPantalla(triLibre(v.ax, v.ay, v.cx), [v.ax, v.ay]),
        mover: (q, v) => { const p = alPlano(triLibre(v.ax, v.ay, v.cx), q); return { ax: p[0], ay: p[1] }; } },
      { id: 'vertice-c', etiqueta: 'vértice C', color: 'c-o', donde: v => enPantalla(triLibre(v.ax, v.ay, v.cx), [v.cx, 0]),
        mover: (q, v) => ({ cx: alPlano(triLibre(v.ax, v.ay, v.cx), q)[0] }) },
    ],
    lectura: v => [dO('b'), ` = ${f(v.cx)}   ·   `, dH('h'), ` = ${f(v.ay)}   ·   S = ${f(v.cx * v.ay / 2)}`],
    invitaciones: [
      { texto: 'Consigue área 12 con la altura cayendo fuera del lado.',
        logrado: v => alturaFuera(v) && Math.abs(areaTri(v) - 12) < 1e-9,
        bien: 'Afuera también vale: la altura llega a la recta de la base.' },
      { texto: 'Busca el triángulo de mayor área que permite la mesa.',
        logrado: v => areaTri(v) > MAX_TRI - 1e-9,
        bien: 'Base y altura al máximo. ¿Importa dónde quede A a lo ancho?' },
      { texto: 'Haz un triángulo rectángulo en B que tenga área 8.',
        logrado: v => Math.abs(v.ax) < 1e-9 && Math.abs(areaTri(v) - 8) < 1e-9,
        bien: 'En el rectángulo, un cateto hace de base y el otro de altura.' },
      { texto: 'Guarda dos triángulos de igual área: altura dentro en uno, fuera en otro.',
        logrado: (v, guardados) => guardados.some(g => alturaFuera(g) !== alturaFuera(v) && Math.abs(areaTri(g) - areaTri(v)) < 1e-9),
        bien: 'Misma base y misma altura: el área no mira dónde cae la altura.' },
    ],
  };

  // Mesa 2 (idea 5), más rica que su idea: un cuadrilátero que se deforma con C y D libres, también hasta hundir una
  // esquina. El paralelogramo de los puntos medios sigue en la mitad; la idea solo lo muestra con una figura fija.
  const cuadDe = v => [[0, 0], [8, 0], [v.cx, v.cy], [v.dx, v.dy]];
  const mediosDe = Q => Q.map((p, i) => medio(p, Q[(i + 1) % 4]));
  const corteSeg = (p1, p2, p3, p4) => { const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]); if (Math.abs(d) < 1e-12) return false;
    const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d, u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
    return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9; };
  const seCruza = Q => corteSeg(Q[0], Q[1], Q[2], Q[3]) || corteSeg(Q[1], Q[2], Q[3], Q[0]);
  const simple = Q => !seCruza(Q) && Math.hypot(Q[2][0] - Q[3][0], Q[2][1] - Q[3][1]) > 1e-9 && areaDe(Q) > 1e-9;
  const concavo = Q => { const g = Q.map((p, i) => { const a = Q[(i + 1) % 4], b = Q[(i + 2) % 4]; return Math.sign((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])); }); return g.some(x => x > 0) && g.some(x => x < 0); };
  const varLibre = v => medios(cuadDe(v), { lleno: true, letra: { M: null, N: null, R: null, T: null }, obj: { tipo: 'examen' }, regiones: [{ puntos: ['M', 'N', 'R', 'T'], color: 'o', opacidad: 0.25 }],
    alt: `Un cuadrilátero ABCD de área ${f(areaDe(cuadDe(v)))} con el paralelogramo de sus puntos medios.` });
  const varLibreV = v => Object.assign(varLibre(v), {});
  const mesaVarignon = {
    id: 'puntos-medios-libres', titulo: 'Puntos medios en cualquier cuadrilátero', pieza: GO,
    consigna: 'Arrastra C y D. Deforma el cuadrilátero, hasta hundir una esquina, y compara su área con la del paralelogramo de sus puntos medios.',
    controles: [
      { id: 'cx', etiqueta: 'C a lo ancho', min: 2, max: 11, paso: 0.5, inicio: 9, unidad: '', decimales: 1 },
      { id: 'cy', etiqueta: 'C a lo alto', min: 1, max: 7, paso: 0.5, inicio: 5, unidad: '', decimales: 1 },
      { id: 'dx', etiqueta: 'D a lo ancho', min: -3, max: 6, paso: 0.5, inicio: 1, unidad: '', decimales: 1 },
      { id: 'dy', etiqueta: 'D a lo alto', min: 1, max: 7, paso: 0.5, inicio: 4, unidad: '', decimales: 1 },
    ],
    dibujo: v => ({ datos: varLibreV(v), estado: {} }),
    arrastres: [
      { id: 'vertice-c', etiqueta: 'vértice C', donde: v => enPantalla(varLibreV(v), [v.cx, v.cy]), mover: (q, v) => { const p = alPlano(varLibreV(v), q); return { cx: p[0], cy: p[1] }; } },
      { id: 'vertice-d', etiqueta: 'vértice D', donde: v => enPantalla(varLibreV(v), [v.dx, v.dy]), mover: (q, v) => { const p = alPlano(varLibreV(v), q); return { dx: p[0], dy: p[1] }; } },
    ],
    // Si los lados se cruzan, el área con signo deja de ser un área: se avisa en vez de dar un número falso.
    lectura: v => { const Q = cuadDe(v); return seCruza(Q) ? ['los lados se cruzan: no es un cuadrilátero'] : [`ABCD = ${f(areaDe(Q))}   ·   `, dO('medios'), ` = ${f(areaDe(mediosDe(Q)))}`]; },
    invitaciones: [
      { texto: 'Hunde una esquina hasta volverlo cóncavo, sin que los lados se crucen.',
        logrado: v => { const Q = cuadDe(v); return simple(Q) && concavo(Q); },
        bien: 'Hundido y todo, el paralelogramo sigue en la mitad. ¿Y si se cruzan?' },
      { texto: 'Arma un cuadrilátero de área 40 y mira su paralelogramo.',
        logrado: v => { const Q = cuadDe(v); return simple(Q) && Math.abs(areaDe(Q) - 40) < 1e-9; },
        bien: '40 y 20: la mitad, ahora con tu figura.' },
      { texto: 'Haz que el paralelogramo de los puntos medios sea un rectángulo.',
        logrado: v => { const Q = cuadDe(v), M = mediosDe(Q); return simple(Q) && Math.abs((M[1][0] - M[0][0]) * (M[3][0] - M[0][0]) + (M[1][1] - M[0][1]) * (M[3][1] - M[0][1])) < 1e-9; },
        bien: 'Sale rectángulo cuando las diagonales son perpendiculares. ¿Y para un rombo?' },
      { texto: 'Guarda dos cuadriláteros distintos de igual área y compara sus paralelogramos.',
        logrado: (v, guardados) => { const Q = cuadDe(v); return simple(Q) && guardados.some(g => { const P = cuadDe(g);
          return simple(P) && (g.cx !== v.cx || g.cy !== v.cy || g.dx !== v.dx || g.dy !== v.dy) && Math.abs(areaDe(P) - areaDe(Q)) < 1e-9; }); },
        bien: 'Formas distintas y misma área: sus paralelogramos también miden igual.' },
    ],
  };

  // Mesa 3 (idea 5), el caso que la idea no deja probar: la pileta también fuera de la plaza. Dentro, PAB + PCD es la
  // mitad; fuera, la mitad pasa a ser la diferencia.
  const plazaLibre = (px, py) => plaza(px, py, { vista: { x: [-6, 44], y: [-9, 29] }, alto: 240, alt: `La plaza ABCD con el punto P en (${f(px)}; ${f(py)}).` });
  const dosAreas = v => { const P = [v.px, v.py]; return [areaDe([P, PL.A, PL.B]), areaDe([P, PL.C, PL.D])]; };
  const dentroDe = v => v.py > 0 && v.py < 20 && v.px > 0.3 * v.py && v.px < 30 + 0.3 * v.py;
  const mesaP = {
    id: 'punto-p-libre', titulo: 'P dentro y fuera', pieza: GO,
    consigna: 'Arrastra P por dentro y después sácalo por arriba o por abajo. Compara la suma y la diferencia con 300.',
    controles: [
      { id: 'px', etiqueta: 'P a lo ancho', min: -4, max: 42, paso: 2, inicio: 14, unidad: '', decimales: 0 },
      { id: 'py', etiqueta: 'P a lo alto', min: -8, max: 28, paso: 2, inicio: 6, unidad: '', decimales: 0 },
    ],
    dibujo: v => ({ datos: plazaLibre(v.px, v.py), estado: {} }),
    arrastres: [{ id: 'punto-p', etiqueta: 'punto P', donde: v => enPantalla(plazaLibre(v.px, v.py), [v.px, v.py]),
      mover: (q, v) => { const p = alPlano(plazaLibre(v.px, v.py), q); return { px: p[0], py: p[1] }; } }],
    lectura: v => { const [a, c] = dosAreas(v); return [dO(f(a)), ' + ', dI(f(c)), ` = ${f(a + c)}   ·   `, { abs: [dO(f(a)), ' − ', dI(f(c))] }, ` = ${f(Math.abs(a - c))}   ·   ${dentroDe(v) ? 'dentro' : 'fuera'}`]; },
    invitaciones: [
      { texto: 'Deja P dentro con PAB y PCD del mismo tamaño.',
        logrado: v => { const [a, c] = dosAreas(v); return dentroDe(v) && Math.abs(a - c) < 1e-9; },
        bien: 'Iguales a media altura: 150 y 150. ¿Cambia algo si lo corres a lo ancho?' },
      { texto: 'Pon P donde uno de los dos triángulos desaparezca.',
        logrado: v => Math.min(...dosAreas(v)) < 1e-9,
        bien: 'Sobre la recta del lado, ese triángulo se aplana; el otro vale 300.' },
      { texto: 'Saca P por arriba o por abajo y mira la diferencia de los dos.',
        logrado: v => { const [a, c] = dosAreas(v); return (v.py > 20 || v.py < 0) && Math.abs(Math.abs(a - c) - 300) < 1e-9; },
        bien: 'Fuera de la franja, la mitad de la plaza pasa a ser la diferencia.' },
      { texto: 'Guarda dos P a la misma altura y distinto ancho. Compara PAB.',
        logrado: (v, guardados) => dosAreas(v)[0] > 1e-9 && guardados.some(g => g.py === v.py && g.px !== v.px && Math.abs(dosAreas(g)[0] - dosAreas(v)[0]) < 1e-9),
        bien: 'PAB no cambia: la misma base AB y la misma altura desde P.' },
    ],
  };

  return {
    unidad: 'geometria.areas-poligonales',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/kit/piezas/geo-objeto.js', '/nucleo/areas3d.js', '/nucleo/kit/piezas/geo-areas-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-maqueta.js', '/contenido/escenas/geometria/areas-poligonales.js'],
    historia: {
      texto: 'Los Elementos de Euclides comparan áreas sin medirlas. Un paralelogramo y un triángulo con la misma base y entre las mismas dos paralelas cumplen siempre lo mismo: el paralelogramo es el doble del triángulo. De ahí salen todas las áreas de este tema.',
      pregunta: '¿Cómo sabes que dos figuras distintas tienen la misma área?',
      fuente: { titulo: 'Euclides, Elementos I.35–41 (edición de D. E. Joyce)', url: 'https://mathcs.clarku.edu/~djoyce/elements/bookI/propI41.html' },
    },
    // Tabla de letras (propuesta §5): cada letra con un solo significado en la unidad.
    letras: { S: 'el área', S_1: 'el área de una de dos partes', S_2: 'el área de la otra parte', b: 'la base (en el trapecio, la base menor)', B: 'la base mayor del trapecio',
      h: 'la altura, a escuadra sobre la recta de la base', h_a: 'la altura sobre el lado a', h_b: 'la altura sobre el lado b', h_1: 'la altura de un triángulo', h_2: 'la altura del otro triángulo',
      a: 'otro lado, tomado como base', m: 'un tramo de la base partida', n: 'el otro tramo de la base partida', d: 'una diagonal (d₁ y d₂, las dos)', d_1: 'una diagonal', d_2: 'la otra diagonal', s: 'el semiperímetro, en la fórmula de Herón',
      k: 'la medida de una parte, en una razón', x: 'lo que se pide, un largo', P: 'un punto dentro de la figura', O: 'el cruce de las diagonales', H: 'el pie de la altura', M: 'un punto medio' },
    // Glosario: lo que este tema estrena. Área, altura, base media, paralelogramo, rombo, trapecio, mediana del trapecio,
    // semisuma, diagonal, cateto y semejanza vienen de unidades anteriores y el lector los marca solos. Ningún ejemplo
    // trae la respuesta de una predicción (192 m²; 300 m²; 32 dm²; 2 700 cm²; 400 m²).
    glosario: [
      // Idea 1.
      { termino: 'lindero', formas: ['lindero', 'linderos'], def: 'Borde de un terreno, el límite con el terreno de al lado o con un camino.',
        simple: 'El borde de un terreno, donde empieza el de al lado.',
        ejemplos: ['Una chacra triangular tiene tres linderos.', 'El lindero junto al canal se mide con wincha.', 'En el catastro, cada lindero lleva su medida.'] },
      { termino: 'plomada', formas: ['plomada', 'plomadas'], def: 'Pesa colgada de un hilo que, quieta, marca la vertical.',
        simple: 'Una pesa en un hilo que cae derecho hacia abajo.',
        ejemplos: ['El albañil usa la plomada para levantar una pared derecha.', 'El hilo de la plomada cae a escuadra sobre un piso plano.', 'Se hace con una tuerca y un cordel.'] },
      { termino: 'canal', formas: ['canal', 'canales'], def: 'Zanja o cauce por donde se lleva el agua para regar.',
        simple: 'Una zanja larga por donde corre el agua de riego.',
        ejemplos: ['En Juliaca, muchas chacras se riegan con agua de un canal.', 'Un canal recto sirve de lindero.', 'Su corte suele tener forma de trapecio.'] },
      { termino: 'equivalente', formas: ['equivalente', 'equivalentes'], def: 'Dicho de dos figuras o dos sólidos: tienen la misma área o el mismo volumen, aunque su forma sea distinta.',
        simple: 'Que mide lo mismo por dentro, aunque tenga otra forma.',
        ejemplos: ['Un triángulo de base 4 y altura 3 y otro de base 6 y altura 2 son equivalentes.', 'Un cuadrado de lado 4 y un rectángulo de 2 por 8 son equivalentes.', 'Dos figuras equivalentes pueden tener perímetros distintos.'], ver: ['lindero'] },
      // Idea 2.
      { termino: 'lote', formas: ['lote', 'lotes'], def: 'Cada parte en que se divide un terreno.',
        simple: 'Un pedazo de terreno, separado de los demás.',
        ejemplos: ['Una cerca parte un terreno en dos lotes.', 'Un lote de 10 m por 20 m mide 200 m².', 'Cada lote tiene su propio dueño.'] },
      { termino: 'heredar', formas: ['heredan', 'heredar', 'hereda', 'herencia'], def: 'Recibir los bienes de una persona cuando muere.',
        simple: 'Recibir lo que era de un familiar que murió.',
        ejemplos: ['Tres hermanos heredan una chacra y la reparten.', 'Una herencia puede ser un terreno o una casa.', 'El terreno se parte con cercas o con estacas.'] },
      // Idea 3.
      { termino: 'avenida', formas: ['avenida', 'avenidas'], def: 'Calle ancha de una ciudad.',
        simple: 'Una calle ancha, por donde pasan muchos carros.',
        ejemplos: ['Dos avenidas paralelas no se cruzan nunca.', 'El frente de un lote da a una avenida.', 'Entre dos avenidas paralelas, la distancia es la misma en todas partes.'] },
      { termino: 'marco', formas: ['marco', 'marco torcido'], def: 'Borde de madera o metal que rodea una ventana, una puerta o un cuadro.',
        simple: 'El borde que sostiene una ventana o un cuadro.',
        ejemplos: ['Un marco de ventana tiene cuatro lados.', 'Si sus uniones se aflojan, el marco se tuerce.', 'Un marco torcido ya no tiene ángulos rectos.'] },
      // Idea 4.
      { termino: 'cometa', formas: ['cometa', 'cometas'], def: 'Juguete de papel o tela sobre dos varillas cruzadas, que se eleva con el viento atado a un hilo.',
        simple: 'Un juguete de papel que vuela con el viento, atado a un hilo.',
        ejemplos: ['En agosto, los niños vuelan cometas por el viento.', 'Una cometa lleva dos varillas cruzadas.', 'Su cola la ayuda a volar derecha.'], ver: ['varilla'] },
      { termino: 'varilla', formas: ['varilla', 'varillas'], def: 'Palito largo y delgado, de caña, madera o metal.',
        simple: 'Un palito largo y delgado.',
        ejemplos: ['Las varillas de una cometa son de carrizo.', 'Una varilla de 50 cm se cruza con otra.', 'Las varillas sostienen el papel.'], ver: ['cometa'] },
      // Idea 5.
      { termino: 'mástil', formas: ['mástil', 'mástiles'], def: 'Palo vertical que sostiene la tela de una carpa o las velas de un bote.',
        simple: 'El palo parado que sostiene una carpa o una vela.',
        ejemplos: ['El mástil de una carpa va del suelo a la punta.', 'La vela de un bote se amarra al mástil.', 'El mástil es vertical, aunque la tela esté inclinada.'] },
      { termino: 'mural', formas: ['mural', 'murales'], def: 'Pintura grande hecha sobre una pared.',
        simple: 'Un dibujo grande pintado en una pared.',
        ejemplos: ['El colegio pintó un mural junto a la escalera.', 'Para comprar la pintura de un mural se calcula su área.', 'Un mural puede seguir la inclinación de una escalera.'] },
      { termino: 'pileta', formas: ['pileta', 'piletas'], def: 'Fuente o estanque de agua de una plaza o un jardín.',
        simple: 'La fuente de agua de una plaza.',
        ejemplos: ['La plaza de armas tiene una pileta en el centro.', 'De la pileta salen caminos a las esquinas.', 'Una pileta puede estar fuera del centro.'] },
      { termino: 'estaca', formas: ['estaca', 'estacas'], def: 'Palo con punta que se clava en el suelo para marcar un punto.',
        simple: 'Un palo que se clava en la tierra para marcar un sitio.',
        ejemplos: ['Las esquinas de un terreno se marcan con estacas.', 'Entre dos estacas se tiende un cordel.', 'Una estaca en el medio de un lindero marca su punto medio.'] },
    ],
    // Laboratorio: la primera corta superficies reales en 3D (ideas 1, 3 y 4); las otras tres son más ricas que sus ideas (triángulo con altura y base libres, cuadrilátero libre con
    // sus puntos medios y la pileta dentro y fuera de la plaza). Las ideas 2, 3 y 4 aportan su juego.
    laboratorio: [mesaCortes, mesaTri, mesaVarignon, mesaP],
    laboratorioIdeas: {
      'superficies-3d': ['area-del-triangulo', 'paralelogramos-y-rombos', 'trapecios-y-trapezoides'],
      'triangulo-libre': ['area-del-triangulo'],
      'puntos-medios-libres': ['relaciones-cuadrilateros'],
      'punto-p-libre': ['relaciones-cuadrilateros'],
    },
    ideas: [ideaTri, ideaRaz, ideaPar, ideaTrap, ideaRel],
  };
});
