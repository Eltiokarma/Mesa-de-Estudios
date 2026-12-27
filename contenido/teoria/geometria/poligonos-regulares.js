/*
 * Teoría de «Polígonos regulares» (geometria.poligonos-regulares). Molde: docs/teoria.md.
 * Propuesta: docs/etapa11/propuesta-geometria.md (etapa 11, 1 dic 2026; criterio delegado). Fuente: Euclides, Elementos
 * IV.15 (hexágono inscrito: su lado es el radio), XIII.8–10 (diagonal del pentágono y lado del decágono en sección
 * áurea); Ptolomeo, Almagesto I.10; Liu Hui, comentario a los Nueve capítulos (duplicar lados).
 * Compañera: Neri (nutria). Piezas: geo-figura y geo-objeto (escena «regular», bloque propio).
 *
 * Ficha de tarea
 *   Promesa: ver el polígono regular como n triángulos isósceles iguales alrededor del centro, y sacar de ahí el ángulo
 *     central y el interior, la apotema y el área, los lados de los inscritos notables, el paso de n a 2n lados y la
 *     razón áurea del pentágono, sin senos ni cosenos: con el triángulo central y Pitágoras.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: calcula ángulos central, interior y de la base; apotema, radio y área; lado y apotema del
 *     triángulo, el cuadrado y el hexágono inscritos; el lado del octógono y del dodecágono; la diagonal del pentágono y
 *     el lado del decágono.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿radio o apotema?»: el radio llega a la esquina; la apotema, al medio del lado.
 *
 * Notación (propuesta §5): n lados; O el centro; R el radio (de O a un vértice); a la apotema (de O al punto medio de un
 * lado); ℓ el lado (ℓₙ el del polígono de n lados, aₙ su apotema); θ el ángulo central; α el interior; S el área; d la
 * diagonal del pentágono; φ la razón áurea.
 * Colores (un color por magnitud en toda la unidad; propuesta §6): naranja (c-o) el radio R; turquesa (c-i) la apotema a;
 * carmín (c-h) los ángulos; violeta (c-f) solo lo pedido, en el texto del resuelto y en la respuesta; en las figuras lo
 * pedido va con «?» en tinta. Lados y diagonales en tinta. Sin verde. En la idea 5, la parte mayor de un corte áureo va
 * en naranja y la menor en turquesa (en la wincha no hay radio ni apotema). La prueba de la unidad lo comprueba.
 * Códigos: GE7 y GE4 documentados; GE-PC-solo-lados (BG09) y GE9 parciales; GE-REG1 a GE-REG12 y GE-AUR1 a GE-AUR3,
 * hipótesis (docs/investigacion/geometria-ideas-erroneas.md; la apotema y la sección áurea no tienen estudios).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'), require('../../../nucleo/kit/piezas/geo-objeto.js'), () => require('../../../nucleo/poligonos3d.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura'], root.Kit.piezas['geo-objeto'], () => root.Poligonos3D);
  if (nodo) require('../../../nucleo/kit/piezas/geo-poligonos-3d.js');
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G, PO, poligonos3d) {
  'use strict';
  const f = (x, d = 2) => Kit.formatear(x, d);
  const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  // «=» si el número sale exacto con dos decimales; si no, «≈» (lección 1 de la etapa 5).
  const exacto = x => casi(Math.round(x * 100) / 100, x, 1e-9);
  const ig = x => (exacto(x) ? ' = ' : ' ≈ ');
  const r2 = x => Math.round(x * 100) / 100;
  const cm = x => `${f(x)} cm`, m_ = x => `${f(x)} m`, dm = x => `${f(x)} dm`, cm2 = x => `${f(x)} cm²`, m2 = x => `${f(x)} m²`, gr = x => `${f(x)}°`;
  // El área que sale de medidas redondeadas (la apotema 7,24 de un octógono) no es la del polígono: lleva «≈» salvo que
  // coincida con la de verdad hasta el centésimo (cierre, 2 dic: «S = 173,76» cuando el octógono tiene 173,82).
  const areaReal = (n, R) => n * R * R * Math.sin(2 * Math.PI / n) / 2;
  const igS = (S, n, R) => (exacto(S) && casi(r2(areaReal(n, R)), r2(S), 1e-9) ? ' = ' : ' ≈ ');
  const ap = x => `${exacto(x) ? '' : '≈ '}${f(x)}`;
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t }), dF = t => ({ v: 'c-f', t });
  const sup2 = x => ({ sup: [x, '2'] });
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
  // Un número con raíz: k√m como texto («6√3», «√2», «5»); valor numérico aparte (regla 1: lo calcula el código).
  const rz = (k, m) => (m === 1 ? f(k) : `${k === 1 ? '' : f(k)}√${m}`);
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
      if (!Number.isFinite(d.valor) || d.valor <= 0) continue;
      if (Math.abs(d.valor - correcta) < 0.02 * Math.abs(correcta)) continue;
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return out.slice(0, n);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción (lección 8): firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:[   ]\d{3})*(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }

  // ---------- Figuras: geo-figura dentro de la escena «regular» de geo-objeto (como fg() de Relaciones métricas) ----------
  //   pts: { id: [x, y] }; letra: { id: texto | null } (sin entrada, la letra es el id; un id que empieza por «~» es de
  //   ayuda: sin punto ni letra); ver: { id: { …props } }; segs: [[de, a, { … }]]; angs; circs; regiones; lados (rótulos
  //   de un lado entero); cotas; obj: { tipo, … }; vista, alto, alt, fijas: ids cuya letra no se acomoda.
  // Lo que queda fuera de la vista no se dibuja (el lienzo no recorta: kit.css deja el svg con overflow visible, y en
  // Mira el decágono de cerca tapaba el título; lector en frío, 2 dic). Cada trazo se corta en el borde de la vista con
  // puntos de ayuda; las regiones, con Sutherland–Hodgman; una letra fuera de la vista se calla; un objeto o una
  // circunferencia que no cabe se quita.
  function recortaVista(o) {
    const v = o.vista, x0 = v.x[0], x1 = v.x[1], y0 = v.y[0], y1 = v.y[1], e = 1e-9;
    const dentro = p => p[0] >= x0 - e && p[0] <= x1 + e && p[1] >= y0 - e && p[1] <= y1 + e;
    const P = Object.assign({}, o.pts), fuera = Object.keys(P).filter(id => !dentro(P[id]));
    const circFuera = c => { const p = P[c.centro]; return !p || p[0] - c.r < x0 - e || p[0] + c.r > x1 + e || p[1] - c.r < y0 - e || p[1] + c.r > y1 + e; };
    const rd = o.obj && o.obj.redondo, cRd = rd && (typeof rd.centro === 'string' ? P[rd.centro] : rd.centro);
    const objFuera = !!o.obj && ((o.obj.borde || []).some(id => P[id] && !dentro(P[id]))
      || (!!cRd && (cRd[0] - rd.r < x0 - e || cRd[0] + rd.r > x1 + e || cRd[1] - rd.r < y0 - e || cRd[1] + rd.r > y1 + e)));
    if (!fuera.length && !objFuera && !(o.circs || []).some(circFuera)) return o;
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
    const semi = (ps, f) => { const out = []; for (let i = 0; i < ps.length; i++) { const p = ps[i], q = ps[(i + 1) % ps.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p); if ((fp >= 0) !== (fq >= 0)) out.push(en(p, q, fp / (fp - fq))); } return out; };
    const regiones = (o.regiones || []).map(r => {
      if (r.puntos.every(id => P[id] && dentro(P[id]))) return r;
      let ps = r.puntos.map(id => P[id]);
      for (const f of [p => p[0] - x0, p => x1 - p[0], p => p[1] - y0, p => y1 - p[1]]) ps = semi(ps, f);
      return ps.length >= 3 ? Object.assign({}, r, { puntos: ps.map(nuevo) }) : null;
    }).filter(Boolean);
    const letra = Object.assign({}, o.letra || {});
    for (const id of fuera) letra[id] = null;
    return Object.assign({}, o, { pts: P, segs, letra, regiones: o.regiones ? regiones : undefined,
      obj: objFuera ? undefined : o.obj, circs: o.circs ? o.circs.filter(c => !circFuera(c)) : undefined });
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
    const angulos = (o.angs || []).map(a => Object.assign({ radio: 16, holgura: 6 }, a));
    const fig = { alt: o.alt, alto: o.alto || 230, puntos, segmentos, angulos };
    if (o.regiones) fig.regiones = o.regiones;
    if (o.circs) fig.circulos = o.circs;
    if (o.arcos) fig.arcos = o.arcos;
    const xs = puntos.filter(q => q.id[0] !== '~').map(q => q.x), ys = puntos.filter(q => q.id[0] !== '~').map(q => q.y);
    fig.vista = o.vista || { x: [Math.min(...xs) - 1.2, Math.max(...xs) + 1.2], y: [Math.min(...ys) - 1.2, Math.max(...ys) + 1.2] };
    PO.acomodarLetras(fig, puntos.filter(q => q.rotulo && !(o.fijas || []).includes(q.id)).map(q => q.id), o.evita || {});
    const F = Object.assign({ objeto: 'regular', tipo: 'examen' }, o.obj || {}, { figura: fig },
      o.lados ? { ladosRot: o.lados } : {}, o.cotas && o.cotas.length ? { cotas: o.cotas } : {}, o.manija ? { manija: o.manija } : {});
    return acomodarRotulos(F);
  }
  // Si un rótulo de lado pisa algo, se prueban otros lugares (el otro costado, más cerca de una punta, más o menos aire),
  // hasta que todos caben (como en Relaciones métricas).
  function acomodarRotulos(F) {
    const rs = F.ladosRot || [];
    if (!rs.length) return F;
    const ok = () => PO.escenaCabe(F, Infinity);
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
  const lado = (de, a, texto, o = {}) => Object.assign({ de, a, texto, dist: 5 }, o);
  const rad = g => g * Math.PI / 180;
  const polar = (R, g, c = [0, 0]) => [c[0] + R * Math.cos(rad(g)), c[1] + R * Math.sin(rad(g))];
  // Medidas del polígono regular (las usa el código para dibujar y para calcular; ningún texto dice seno ni coseno).
  const ladoDe = (n, R) => 2 * R * Math.sin(Math.PI / n), apoDe = (n, R) => R * Math.cos(Math.PI / n);
  // Vértices V0…V(n−1) en sentido horario; el lado de abajo, V0–V(n−1), queda horizontal.
  const vert = (n, R, giro = 0) => Array.from({ length: n }, (_, k) => polar(R, 270 - 180 / n - 360 * k / n + giro));
  //   figPol(n, R, o): el polígono regular con su centro O. o.letras: letras de los vértices desde V0 (o null); o.radios:
  //   'todos' (las n varillas finas) o nada; o.R, o.a, o.l: rótulos del radio O–V0, la apotema O–M y el lado de abajo;
  //   o.th: rótulo del ángulo central de abajo; o.base: el ángulo de la base en V0; o.alfa: el ángulo interior en V0;
  //   o.tri: sombrea el triángulo central de abajo; o.medio: sombrea la mitad O–M–V0; o.circ: la circunferencia;
  //   o.obj: el objeto debajo (con borde y centro ya puestos); o.vista, o.alto, o.alt; o.sinR, o.sinA: sin esos trazos;
  //   o.zoom: la vista se acerca al triángulo central de abajo (para que quepan sus ángulos).
  function figPol(n, R, o = {}) {
    const V = vert(n, R, o.giro || 0), ids = V.map((_, k) => `V${k}`), M = [(V[0][0] + V[n - 1][0]) / 2, (V[0][1] + V[n - 1][1]) / 2];
    const pts = { O: [0, 0] }, letra = { O: o.sinO ? null : 'O', M: o.letraM || null };
    V.forEach((p, k) => { pts[ids[k]] = p; letra[ids[k]] = o.letras ? o.letras[k] || null : null; });
    pts.M = M;
    const segs = [];
    V.forEach((_, k) => segs.push([ids[k], ids[(k + 1) % n], { grosor: 'contorno' }]));
    if (o.radios === 'todos') V.forEach((_, k) => { if (k !== 0 || o.sinR) segs.push(['O', ids[k], { grosor: 'fino' }]); });
    if (!o.sinR) segs.push(['O', 'V0', { color: 'o', grosor: 'variable' }]);
    // o.radio2: el otro radio del ángulo central de abajo, para que el arco de θ tenga sus dos lados (lector en frío, 2 dic).
    if (o.radio2 && o.radios !== 'todos') segs.push(['O', ids[n - 1], { grosor: 'fino' }]);
    if (!o.sinA) segs.push(['O', 'M', { color: 'i', grosor: 'variable' }]);
    const lados = [];
    if (o.R !== undefined) lados.push(lado('O', 'V0', o.R, { ref: o.refR || ids[n - 1], color: o.R === '?' ? undefined : 'o', en: 0.55 }));
    if (o.a !== undefined && !o.sinA) lados.push(lado('O', 'M', o.a, { ref: 'V0', color: o.a === '?' ? undefined : 'i', en: 0.5 }));
    if (o.l !== undefined) lados.push(lado('V0', ids[n - 1], o.l, { ref: 'O', dist: 6 }));
    const angs = [], ds = o.desde || {}, cd = (x, k) => (ds[k] !== undefined ? Object.assign(x, { desde: ds[k] }) : x);
    if (o.th !== undefined) angs.push(cd({ en: 'O', de: ids[n - 1], a: 'V0', texto: o.th, color: 'h', radio: o.radioTh || 24 }, 'th'));
    if (o.base !== undefined) angs.push(cd(Object.assign({ en: 'V0', de: ids[n - 1], a: 'O', texto: o.base, color: 'h', radio: 20 }, o.base2 !== undefined ? { rayita: 1 } : {}), 'base'));
    if (o.base2 !== undefined) angs.push(cd({ en: ids[n - 1], de: 'O', a: 'V0', color: 'h', radio: 20, rayita: 1 }, 'base'));
    if (o.base3 !== undefined) angs.push(cd({ en: 'V0', de: 'O', a: ids[1], texto: o.base3, color: 'h', radio: 20 }, 'alfa'));
    if (o.alfa !== undefined) angs.push(cd(o.alfaEnBase ? { en: 'V0', de: ids[n - 1], a: ids[1], texto: o.alfa, color: 'h', radio: 22 } : { en: ids[1], de: 'V0', a: ids[2 % n], texto: o.alfa, color: 'h', radio: 20 }, 'alfa'));
    if (!o.sinA && o.recto !== false) angs.push({ en: 'M', de: ids[n - 1], a: 'O', radio: 8 });
    const regiones = [];
    if (o.tri !== undefined) regiones.push({ puntos: ['O', 'V0', ids[n - 1]], color: 'h', opacidad: 0.12, desde: o.tri });
    if (o.medio !== undefined) regiones.push({ puntos: ['O', 'M', 'V0'], color: 'i', opacidad: 0.14, desde: o.medio });
    const circs = o.circ ? [{ centro: 'O', r: R, grosor: 'fino', discontinua: true }] : undefined;
    const mx = R * (o.margen || 0.12);
    const obj = o.obj ? Object.assign({ borde: ids, centro: 'O' }, o.obj) : undefined;
    return fg({ pts, letra, segs, lados, angs, regiones: regiones.length ? regiones : undefined, circs, obj,
      ver: Object.assign({ O: { lado: 90 } }, o.ver || {}), fijas: ['O'],
      vista: o.vista || (o.zoom ? { x: [-R * 0.62, R * 0.62], y: [-R * 1.06, R * 0.12] } : { x: [-R - mx, R + mx], y: [-R - mx, R + mx] }), alto: o.alto || (o.zoom ? 240 : 260),
      alt: o.alt || `Un polígono regular de ${n} lados con su centro O.` });
  }

  // ======================= Idea 1: ángulo central y ángulo interior =======================
  // Objeto de la primera pantalla: una sombrilla vista desde arriba (escena «regular», tipo «sombrilla»; dibujo de prueba).
  // Las varillas van del centro O a las puntas, y cada paño es un triángulo central.
  // Cambia: el número de varillas n. · Permanece: el largo de las varillas. · Progresa: lo que abre cada paño en el centro.
  // · Se reserva: los ángulos de la punta (la predicción) y el interior (Mira). · Debe verse: n paños iguales dan una vuelta.
  const sombrilla = (n, o = {}) => figPol(n, 3, Object.assign({ radios: 'todos', sinA: true, R: 'R', th: 'θ', tri: 0, radioTh: n <= 3 ? 14 : 24, obj: { tipo: 'sombrilla' },
    alt: `Una sombrilla abierta vista desde arriba, con ${n} varillas iguales; sus puntas forman un polígono regular de ${n} lados, y un paño está sombreado.` }, o));
  const lecturaSomb = v => { const t = 360 / v.n; return [dH('θ'), ` = 360° ÷ ${v.n}`, ig(t), gr(t), `: ${v.n} paños dan una vuelta`]; };

  // Datos de la idea 1 (una línea cada uno; herramientas, no el paso hecho).
  const D_REG = 'Polígono regular: tiene todos sus lados iguales y también todos sus ángulos iguales.';
  const D_TRI = 'Uniendo el centro O con los n vértices, el polígono regular queda partido en n triángulos isósceles iguales.';
  const D_CEN = ['Ángulo central: ', junto([dH('θ'), ' = ', frac('360°', 'n')])];
  const D_INT = ['Ángulo interior: ', junto([dH('α'), ' = 180° − ', dH('θ')])];
  const D_SUM = 'Los tres ángulos de un triángulo suman 180°.';
  const D_VUELTA = 'Los ángulos que rodean un punto suman 360°.';
  const D_ANG1 = [D_REG, D_TRI, D_CEN, D_INT];

  // Los 15 ejemplos (cuentas rehechas aparte: e11/geometria/cuentas.js, idea 1). 30°; 15; 140°; 22,5°; no; 75°; 20; 108°;
  // 8; 9; 10 (B); 8 (D); 36° (E); 9 (A); 3 (B).
  const EJ1 = [];
  EJ1.push({ nivel: 1, titulo: 'El ángulo central con 12 lados',
    figura: figO(figPol(12, 3, { radios: 'todos', sinA: true, th: '?', tri: 0, alt: 'Un polígono regular de 12 lados con su centro O, partido en 12 triángulos iguales; el ángulo central de abajo lleva «?».' })),
    enunciado: 'Un polígono regular tiene 12 lados. ¿Cuánto mide su ángulo central?',
    datos: [D_TRI, D_VUELTA],
    solucion: [{ texto: 'Los 12 ángulos centrales son iguales y juntos dan una vuelta alrededor de O; se reparte la vuelta entre 12:', ecuacion: junto(['θ = 360° ÷ 12 = ', dF('30°')]) }],
    respuesta: [junto('θ = '), dF('30°')] });
  EJ1.push({ nivel: 1, titulo: 'Los lados desde el central',
    enunciado: 'El ángulo central de un polígono regular mide 24°. ¿Cuántos lados tiene?',
    datos: [D_TRI, D_CEN],
    solucion: [{ texto: 'Cada lado aporta un ángulo central de 24°, y todos juntos dan 360°. Se ve cuántas veces cabe 24° en la vuelta:', ecuacion: junto(['n = 360° ÷ 24° = ', dF('15')]) }],
    respuesta: [junto('n = '), dF('15 lados')] });
  EJ1.push({ nivel: 1, titulo: 'Del central al interior',
    enunciado: 'El ángulo central de un polígono regular mide 40°. ¿Cuánto mide cada uno de sus ángulos interiores?',
    datos: [D_INT],
    solucion: [{ texto: 'El interior es lo que le falta al central para llegar a 180°:', ecuacion: junto(['α = 180° − 40° = ', dF('140°')]) }],
    respuesta: [junto('α = '), dF('140°')] });
  EJ1.push({ nivel: 1, titulo: 'La rueda de la fortuna',
    figura: figO(figPol(16, 3, { radios: 'todos', sinA: true, sinR: true, th: '?', alt: 'Una rueda de la fortuna con 16 brazos iguales; los extremos forman un polígono regular de 16 lados. El ángulo entre dos brazos seguidos lleva «?».' })),
    enunciado: 'Una rueda de la fortuna tiene 16 brazos iguales, y en sus extremos cuelgan las cabinas, repartidas en partes iguales. ¿Qué ángulo forman dos brazos seguidos?',
    datos: [D_VUELTA],
    solucion: [{ texto: 'Los 16 brazos parten la vuelta en 16 ángulos iguales, los ángulos centrales del polígono de 16 lados:', ecuacion: junto(['θ = 360° ÷ 16 = ', dF('22,5°')]) }],
    respuesta: [junto('θ = '), dF('22,5°')] });
  EJ1.push({ nivel: 1, titulo: 'Un rectángulo que no es regular',
    enunciado: 'Un rectángulo de 4 cm por 6 cm tiene sus cuatro ángulos de 90°. ¿Es un polígono regular?',
    datos: [D_REG],
    solucion: [{ texto: 'Sus ángulos sí son iguales, pero dos de sus lados miden 4 cm y los otros dos, 6 cm. Regular pide las dos igualdades a la vez, así que no lo es.' }],
    respuesta: [dF('No'), ': sus ángulos son iguales, pero sus lados no.'] });

  EJ1.push({ nivel: 2, titulo: 'El ángulo en la punta',
    figura: figO(figPol(12, 3, { zoom: true, sinA: true, th: '30°', base: '?', tri: 0, alt: 'Un polígono regular de 12 lados con el triángulo central de abajo sombreado: su ángulo en O mide 30° y el ángulo en el vértice lleva «?».' })),
    enunciado: 'En un polígono regular de 12 lados, de centro O, ¿cuánto mide el ángulo que forman, en un vértice, un radio y un lado?',
    datos: [D_TRI, D_CEN, D_SUM],
    solucion: [{ texto: 'El triángulo central tiene un ángulo de 30° en O, y sus otros dos ángulos son iguales porque es isósceles:', ecuacion: junto(['θ = 360° ÷ 12 = 30°']) },
      { texto: 'Los dos ángulos de la base se reparten lo que falta para 180°:', ecuacion: junto([frac('180° − 30°', '2'), ' = ', dF('75°')]) }],
    respuesta: [dF('75°')] });
  EJ1.push({ nivel: 2, titulo: 'Del interior a los lados',
    enunciado: 'Cada ángulo interior de un polígono regular mide 162°. ¿Cuántos lados tiene?',
    datos: [D_CEN, D_INT],
    solucion: [{ texto: 'Primero el ángulo central, que es lo que le falta al interior para 180°:', ecuacion: junto('θ = 180° − 162° = 18°') },
      { texto: 'Después se ve cuántas veces cabe en la vuelta:', ecuacion: junto(['n = 360° ÷ 18° = ', dF('20')]) }],
    respuesta: [junto('n = '), dF('20 lados')] });
  EJ1.push({ nivel: 2, titulo: 'Dos vértices separados',
    figura: figO(figPol(10, 3, { letras: 'ABCDEFGHIJ'.split(''), radios: 'todos', sinA: true, sinR: true, alt: 'Un polígono regular de 10 lados, ABCDEFGHIJ, con su centro O y sus diez radios.' })),
    enunciado: 'ABCDEFGHIJ es un polígono regular de 10 lados y centro O. ¿Cuánto mide el ángulo AOD?',
    datos: [D_TRI, D_CEN],
    solucion: [{ texto: 'Cada ángulo central mide:', ecuacion: junto('θ = 360° ÷ 10 = 36°') },
      { texto: 'De A a D hay tres lados, AB, BC y CD, así que el ángulo AOD junta tres ángulos centrales:', ecuacion: junto(['3 · 36° = ', dF('108°')]) }],
    respuesta: [junto('m∠AOD = '), dF('108°')] });
  EJ1.push({ nivel: 2, titulo: 'El interior es el triple',
    enunciado: 'En un polígono regular, el ángulo interior mide el triple que el central. ¿Cuántos lados tiene?',
    datos: [D_CEN, D_INT],
    solucion: [{ texto: 'El interior y el central suman 180°. Si el interior es el triple, entre los dos hay cuatro veces el central:', ecuacion: junto(['4 · θ = 180°', FL, 'θ = 45°']) },
      { texto: 'Con el central, los lados:', ecuacion: junto(['n = 360° ÷ 45° = ', dF('8')]) }],
    respuesta: [junto('n = '), dF('8 lados')] });
  EJ1.push({ nivel: 2, titulo: 'Cien grados de diferencia',
    enunciado: 'En un polígono regular, el ángulo interior mide 100° más que el central. ¿Cuántos lados tiene?',
    datos: [D_CEN, D_INT],
    solucion: [{ texto: 'Se escribe el interior de dos maneras: como 180° menos el central, y como el central más 100°:', ecuacion: junto(['180° − θ = θ + 100°', FL, '2 · θ = 80°', FL, 'θ = 40°']) },
      { texto: 'Con el central, los lados:', ecuacion: junto(['n = 360° ÷ 40° = ', dF('9')]) }],
    respuesta: [junto('n = '), dF('9 lados')] });

  // Nivel 3 (tipo examen, con alternativas; letras de la correcta: B, D, E, A, B).
  EJ1.push({ nivel: 3, titulo: 'Fichas pentagonales en anillo',
    figura: figO(anilloFichas()),
    enunciado: 'Se ponen fichas iguales con forma de pentágono regular en anillo: cada una toca a la siguiente por un lado, y adentro queda un hueco con forma de polígono regular. ¿Cuántos lados tiene el hueco?',
    alternativas: ['5', '10', '20', '36', '72'],
    datos: [D_CEN, D_INT, D_VUELTA, 'En cada vértice del hueco se juntan dos fichas y una esquina del hueco.'],
    solucion: [{ texto: 'Primero, el ángulo interior de cada ficha, que tiene 5 lados:', ecuacion: junto(['360° ÷ 5 = 72°', FL, '180° − 72° = 108°']) },
      { texto: 'En un vértice del hueco, dos fichas de 108° y la esquina del hueco rodean el punto:', ecuacion: junto(['α = 360° − 2 · 108° = 144°']) },
      { texto: 'El central del hueco es lo que le falta a 144° para 180°, y de ahí los lados:', ecuacion: junto(['θ = 36°', FL, 'n = 360° ÷ 36° = ', dF('10')]) },
      { texto: '5 copia los lados de la ficha; 20 cuenta dos esquinas por ficha; 36 es el ángulo central del hueco; 72 es el central de la ficha.' }],
    respuesta: [dF('10'), ' lados'], fuente: 'una pregunta parecida de San Marcos, admisión 2020-I (fichas alrededor de un hueco).' });
  EJ1.push({ nivel: 3, titulo: 'Dos lados más',
    enunciado: 'Si un polígono regular tuviera 2 lados más, su ángulo central mediría 9° menos. ¿Cuántos lados tiene?',
    alternativas: ['10', '6', '40', '8', '80'],
    datos: [D_CEN],
    solucion: [{ texto: 'Los dos ángulos centrales se restan y dan 9°:', ecuacion: junto([frac('360°', 'n'), ' − ', frac('360°', 'n + 2'), ' = 9°']) },
      { texto: 'Se multiplica por n(n + 2) y se divide entre 9; queda un producto de dos números que se diferencian en 2:', ecuacion: junto(['n(n + 2) = 80 = 8 · 10', FL, 'n = ', dF('8')]) },
      { texto: '10 es el polígono con 2 lados más; 6 resta los 2 lados; 40 toma 9° como ángulo central; 80 es el producto n(n + 2).' }],
    respuesta: [dF('8'), ' lados'] });
  EJ1.push({ nivel: 3, titulo: 'Entre dos diagonales',
    figura: figO(pentaAng()),
    enunciado: 'ABCDE es un pentágono regular. ¿Cuánto mide el ángulo CAD, entre las diagonales AC y AD?',
    alternativas: ['72°', '54°', '108°', '18°', '36°'],
    datos: [D_CEN, D_INT, D_SUM, 'En un triángulo isósceles, los ángulos opuestos a los lados iguales son iguales.'],
    solucion: [{ texto: 'Primero, el ángulo interior del pentágono:', ecuacion: junto(['360° ÷ 5 = 72°', FL, '180° − 72° = 108°']) },
      { texto: 'El triángulo ABC es isósceles, con AB = BC, y sus ángulos en A y en C son iguales:', ecuacion: junto(['m∠BAC = ', frac('180° − 108°', '2'), ' = 36°']) },
      { texto: 'Igual, en el triángulo AED, m∠EAD = 36°. Al ángulo de 108° en A se le quitan esos dos:', ecuacion: junto(['m∠CAD = 108° − 36° − 36° = ', dF('36°')]) },
      { texto: '72° es el ángulo central; 54° es la mitad del interior; 108° es el interior entero; 18° es la mitad de la respuesta.' }],
    respuesta: [junto('m∠CAD = '), dF('36°')] });
  EJ1.push({ nivel: 3, titulo: 'Interior y central en razón',
    enunciado: 'En un polígono regular, el ángulo interior y el central están en la razón 7 : 2. ¿Cuántos lados tiene el polígono?',
    alternativas: ['9', '7', '18', '40', '140'],
    datos: [D_CEN, D_INT],
    solucion: [{ texto: 'El interior vale 7 partes y el central, 2. Juntos suman 180°, así que 9 partes son 180°:', ecuacion: junto(['9 · k = 180°', FL, 'k = 20°', FL, 'θ = 2 · 20° = 40°']) },
      { texto: 'Con el central, los lados:', ecuacion: junto(['n = 360° ÷ 40° = ', dF('9')]) },
      { texto: '7 copia la razón; 18 toma una sola parte, 20°, como ángulo central; 40 es el ángulo central; 140 es el interior.' }],
    respuesta: [dF('9'), ' lados'] });
  EJ1.push({ nivel: 3, titulo: 'Cuatro losetas en una esquina',
    enunciado: 'En una esquina de un piso se juntan, sin huecos, un hexágono regular, dos cuadrados y una loseta con forma de otro polígono regular. ¿Cuántos lados tiene esa loseta?',
    alternativas: ['4', '3', '6', '12'],
    datos: [D_INT, D_CEN, D_VUELTA],
    solucion: [{ texto: 'El hexágono tiene ángulo interior de 120°, y cada cuadrado, de 90°. Lo que falta para la vuelta es el ángulo de la loseta:', ecuacion: junto('α = 360° − 120° − 90° − 90° = 60°') },
      { texto: 'Su central es 120°, y de ahí sus lados:', ecuacion: junto(['θ = 180° − 60° = 120°', FL, 'n = 360° ÷ 120° = ', dF('3')]) },
      { texto: '4 copia el cuadrado; 6 toma 60° como ángulo central; 12 usa 30°, la mitad de 60°, como central.' }],
    respuesta: [dF('3'), ' lados: un triángulo equilátero'] });

  // Figuras de los ejemplos de nivel 3.
  // El anillo de fichas: diez pentágonos alrededor de un hueco decagonal, dibujados con sus medidas reales.
  function anilloFichas() {
    const R10 = 2, l = ladoDe(10, R10), pts = {}, regiones = [], segs = [];
    const H = vert(10, R10);
    H.forEach((p, k) => { pts[`H${k}`] = p; });
    for (let k = 0; k < 10; k++) {
      // Cada pentágono se apoya en el lado Hk–H(k+1) del hueco, hacia afuera.
      const p = H[k], q = H[(k + 1) % 10], u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], nn = [u[1], -u[0]];
      const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], hacia = mid[0] * nn[0] + mid[1] * nn[1] > 0 ? 1 : -1, w = [nn[0] * hacia, nn[1] * hacia];
      const ap5 = l / 2 / Math.tan(Math.PI / 5), c = [mid[0] + w[0] * ap5, mid[1] + w[1] * ap5], r5 = l / 2 / Math.sin(Math.PI / 5);
      const ang0 = Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI, P5 = Array.from({ length: 5 }, (_, j) => polar(r5, ang0 + 72 * j, c));
      P5.forEach((x, j) => { pts[`~P${k}${j}`] = x; });
      regiones.push({ puntos: P5.map((_, j) => `~P${k}${j}`), opacidad: 0.12 });
      P5.forEach((_, j) => segs.push([`~P${k}${j}`, `~P${k}${(j + 1) % 5}`, { grosor: 'fino' }]));
    }
    regiones.push({ puntos: H.map((_, k) => `H${k}`), opacidad: 0.03 });
    H.forEach((_, k) => segs.push([`H${k}`, `H${(k + 1) % 10}`, { grosor: 'contorno' }]));
    const letra = Object.fromEntries(Object.keys(pts).map(id => [id, null]));
    return fg({ pts, letra, segs, regiones, vista: { x: [-5.2, 5.2], y: [-5.2, 5.2] }, alto: 240,
      alt: 'Un anillo de fichas iguales con forma de pentágono regular; cada una toca a la siguiente por un lado, y adentro queda un hueco sombreado.' });
  }
  // El pentágono regular ABCDE con las diagonales AC y AD, y el ángulo CAD con «?».
  function pentaAng() {
    const P = vert(5, 3), L = ['A', 'B', 'C', 'D', 'E'];
    // Se reordena para que A quede arriba y los demás sigan en sentido horario.
    const top = P.reduce((m, p, k) => (p[1] > P[m][1] ? k : m), 0), pts = {};
    for (let k = 0; k < 5; k++) pts[L[k]] = P[(top + k) % 5];
    return fg({ pts, segs: [['A', 'B', { grosor: 'contorno' }], ['B', 'C', { grosor: 'contorno' }], ['C', 'D', { grosor: 'contorno' }], ['D', 'E', { grosor: 'contorno' }], ['E', 'A', { grosor: 'contorno' }], ['A', 'C'], ['A', 'D']],
      angs: [{ en: 'A', de: 'C', a: 'D', texto: '?', color: 'h', radio: 26 }], ver: { A: { lado: 90 } },
      vista: { x: [-4, 4], y: [-3.6, 4] }, alt: 'Un pentágono regular ABCDE con las diagonales AC y AD; el ángulo CAD lleva «?».' });
  }

  const PRED1 = 'Otra sombrilla tiene 10 varillas iguales, y sus puntas forman un polígono regular. ¿Cuánto mide, en una punta, el ángulo entre la varilla y el borde del paño?';
  // «Así se resuelve» (tres tipos, de otras listas que «Ahora tú»): el interior desde n; los lados desde el ángulo de la
  // base; el ángulo entre los radios de dos vértices separados.
  function resuelveAng(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const n = r.de([5, 9, 15, 18, 24, 30, 36, 40]), th = 360 / n, al = 180 - th;
      return {
        enunciado: `¿Cuánto mide cada ángulo interior de un polígono regular de ${n} lados?`,
        datos: D_ANG1,
        dibujo: figO(figPol(n, 3, { radios: n <= 12 ? 'todos' : undefined, sinA: true, sinR: true, alfa: '?', alt: `Un polígono regular de ${n} lados; el ángulo interior de un vértice lleva «?».` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el ángulo interior α: el que forman, en un vértice, los dos lados que llegan a él.' },
          { tipo: 'datos', texto: `El polígono es regular y tiene ${n} lados: se parte en ${n} triángulos centrales iguales.` },
          { tipo: 'regla', texto: 'Primero el ángulo central, que reparte la vuelta entre los n triángulos; el interior es lo que le falta al central para 180°.', ecuacion: junto([dH('α'), ' = 180° − ', dH('θ')]) },
          { tipo: 'cuentas', texto: 'Se calcula el central y después el interior:', ecuacion: junto([`θ = 360° ÷ ${n} = ${gr(th)}`, FL, `α = 180° − ${gr(th)} = `, dF(gr(al))]) },
          { tipo: 'sentido', texto: `Con más lados, el polígono se parece más a una circunferencia y sus ángulos se abren: ${gr(al)} está cerca de 180°, como debe ser con ${n} lados.` },
        ],
        respuesta: [junto('α = '), dF(gr(al))],
      };
    }
    if (t === 1) {
      const [b, n] = r.de([[54, 5], [60, 6], [67.5, 8], [70, 9], [72, 10], [75, 12], [80, 18], [81, 20]]), th = 360 / n;
      return {
        enunciado: `En un polígono regular de centro O, el ángulo entre un radio y un lado, en un vértice, mide ${gr(b)}. ¿Cuántos lados tiene?`,
        datos: [D_TRI, D_CEN, D_SUM],
        dibujo: figO(figPol(n, 3, { zoom: n >= 8, sinA: true, base: gr(b), th: '?', tri: 0, alt: `Un polígono regular con un triángulo central sombreado; el ángulo de la base mide ${gr(b)} y el central lleva «?».` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el número de lados n. Para eso basta el ángulo central.' },
          { tipo: 'datos', texto: `El triángulo central es isósceles: sus dos ángulos de la base miden ${gr(b)} cada uno.` },
          { tipo: 'regla', texto: 'Los tres ángulos del triángulo central suman 180°, y los n ángulos centrales dan una vuelta.', ecuacion: junto([dH('θ'), ' = ', frac('360°', 'n')]) },
          { tipo: 'cuentas', texto: 'El central es lo que dejan los dos ángulos de la base; después se ve cuántas veces cabe en 360°:', ecuacion: junto([`θ = 180° − 2 · ${gr(b)} = ${gr(th)}`, FL, `n = 360° ÷ ${gr(th)} = `, dF(String(n))]) },
          { tipo: 'sentido', texto: `Compruebo: ${n} ángulos de ${gr(th)} suman 360°. Y cuanto más cerca de 90° está el ángulo de la base, más lados tiene el polígono.` },
        ],
        respuesta: [junto('n = '), dF(`${n} lados`)],
      };
    }
    const [n, k] = r.de([[12, 4], [10, 4], [9, 2], [15, 4], [18, 5], [20, 6], [8, 3], [12, 5]]), th = 360 / n, L = 'ABCDEFGHIJKLMNOPQRST';
    return {
      enunciado: `En un polígono regular de ${n} lados, de centro O, los vértices ${L[0]} y ${L[k]} están separados por ${k} lados. ¿Cuánto mide el ángulo ${L[0]}O${L[k]}?`,
      datos: [D_TRI, D_CEN],
      dibujo: figO(figPol(n, 3, { sinA: true, sinR: true, radios: 'todos', alt: `Un polígono regular de ${n} lados con su centro O y sus radios.` })),
      pasos: [
        { tipo: 'pide', texto: `Piden el ángulo en O entre los radios que van a ${L[0]} y a ${L[k]}.` },
        { tipo: 'datos', texto: `Entre ${L[0]} y ${L[k]} hay ${k} lados, así que ese ángulo junta ${k} ángulos centrales.` },
        { tipo: 'regla', texto: 'Cada ángulo central reparte la vuelta entre los n lados.', ecuacion: junto([dH('θ'), ' = ', frac('360°', 'n')]) },
        { tipo: 'cuentas', texto: 'Se calcula un ángulo central y se multiplica por los lados que hay entre los dos vértices:', ecuacion: junto([`θ = 360° ÷ ${n} = ${gr(th)}`, FL, `${k} · ${gr(th)} = `, dF(gr(k * th))]) },
        { tipo: 'sentido', texto: `${gr(k * th)} es menos de 180° porque ${k} lados son menos de la mitad del polígono.` },
      ],
      respuesta: [junto(`m∠${L[0]}O${L[k]} = `), dF(gr(k * th))],
    };
  }
  // «Ahora tú» de la idea 1. Tipos: el central desde n; los lados desde el interior; el ángulo de la base; ¿es regular?
  // (rombo; mesa er-nuevas, 1 dic); dos polígonos con k lados de diferencia (examen).
  function casoCen(r) {
    const n = r.de([5, 8, 9, 10, 15, 18, 20, 24, 36]), th = 360 / n;
    return { pregunta: `¿Cuánto mide el ángulo central de un polígono regular de ${n} lados?`,
      datos: [D_TRI, D_VUELTA],
      opciones: ops(th, [
        { id: 'interior', valor: 180 - th, error: 'GE-REG8', siFuera: `Partir en triángulos está bien, pero ${gr(180 - th)} es el ángulo interior, el de un vértice. El central se mide en O: la vuelta entre ${n}.` },
        { id: 'mitad', valor: 180 / n, error: 'GE-REG3', siFuera: `Repartir entre ${n} está bien, pero alrededor de O hay una vuelta entera, 360°, no 180°. ${gr(180 / n)} es la mitad del central.` },
        { id: 'base', valor: (180 - th) / 2, error: 'GE-REG3', siFuera: `Mirar el triángulo central está bien, pero ${gr((180 - th) / 2)} es uno de sus ángulos de la base, en un vértice. El central es el de la punta en O.` },
      ], gr),
      solucion: { texto: `Los ${n} ángulos centrales son iguales y juntos dan una vuelta alrededor de O.`, ecuacion: junto([`θ = 360° ÷ ${n} = `, dF(gr(th))]) } };
  }
  function casoLados(r) {
    const n = r.de([6, 8, 10, 12, 18, 20, 24, 30, 36]), th = 360 / n, al = 180 - th;
    const nn = x => `${f(x)} lados`;
    return { pregunta: `Cada ángulo interior de un polígono regular mide ${gr(al)}. ¿Cuántos lados tiene?`,
      datos: [D_CEN, D_INT],
      opciones: ops(n, [
        { id: 'exterior', valor: th, error: 'GE-POL20', siFuera: `Restar de 180° está bien: así sale el central, ${gr(th)}. Pero ese es un ángulo, no los lados: falta ver cuántas veces cabe en 360°.` },
        { id: 'ciento80', valor: 180 / th, error: 'GE-REG3', siFuera: `Sacar el central, ${gr(th)}, está bien, pero los centrales dan una vuelta entera: se reparte 360°, no 180°.` },
        { id: 'divide', valor: al / th, error: 'GE-POL21', siFuera: `Comparar el interior con el central está bien pensado, pero ${f(al)} ÷ ${f(th)} no cuenta lados: los lados salen de 360° ÷ θ.` },
      ], nn),
      solucion: { texto: 'El central es lo que le falta al interior para 180°, y los lados son las veces que cabe en la vuelta.', ecuacion: junto([`θ = 180° − ${gr(al)} = ${gr(th)}`, FL, `n = 360° ÷ ${gr(th)} = `, dF(String(n))]) } };
  }
  function casoBase(r) {
    const n = r.de([5, 6, 8, 9, 10, 15, 18, 20, 24]), th = 360 / n, b = (180 - th) / 2;
    return { pregunta: `En un polígono regular de ${n} lados, de centro O, ¿cuánto mide el ángulo que forman, en un vértice, un radio y un lado?`,
      datos: [D_TRI, D_CEN, D_SUM],
      opciones: ops(b, [
        { id: 'central', valor: th, error: 'GE-REG3', siFuera: `Repartir la vuelta entre ${n} está bien: ${gr(th)} es el ángulo del triángulo central en O. El que piden está en el vértice, en la base de ese triángulo.` },
        { id: 'interior', valor: 180 - th, error: 'GE-REG8', siFuera: `${gr(180 - th)} es el ángulo interior entero. En el vértice se juntan dos triángulos centrales; el radio lo parte en dos mitades.` },
        { id: 'mitad', valor: th / 2, error: 'GE-REG3', siFuera: `Partir en dos está bien pensado, pero ${gr(th / 2)} es la mitad del central. Los dos ángulos de la base se reparten lo que falta para 180°.` },
      ], gr),
      solucion: { texto: 'El triángulo central es isósceles: sus dos ángulos de la base se reparten lo que falta para 180°.', ecuacion: junto([`θ = 360° ÷ ${n} = ${gr(th)}`, FL, `(180° − ${gr(th)}) ÷ 2 = `, dF(gr(b))]) } };
  }
  // Rombo ABCD apoyado en la punta A, de lado L y ángulo al en A: los cuatro lados con la misma rayita y m∠A.
  const rombo = (L, al) => {
    const h = L * Math.cos(rad(al / 2)), w = L * Math.sin(rad(al / 2));
    return fg({ pts: { A: [0, -h], B: [w, 0], C: [0, h], D: [-w, 0] }, ver: { A: { lado: 270 }, B: { lado: 0 }, C: { lado: 90 }, D: { lado: 180 } }, fijas: ['A', 'B', 'C', 'D'],
      segs: [['A', 'B', { grosor: 'contorno', marcas: 1 }], ['B', 'C', { grosor: 'contorno', marcas: 1 }], ['C', 'D', { grosor: 'contorno', marcas: 1 }], ['D', 'A', { grosor: 'contorno', marcas: 1 }]],
      lados: [lado('A', 'B', `${L} cm`, { ref: 'D' })], angs: [{ en: 'A', de: 'B', a: 'D', texto: `${al}°`, color: 'h', radio: 18 }],
      regiones: [{ puntos: ['A', 'B', 'C', 'D'], opacidad: 0.06 }], vista: { x: [-w - 1.6, w + 1.6], y: [-h - 1.4, h + 1.4] },
      alt: `Un rombo ABCD apoyado en la punta A, con sus cuatro lados de ${L} cm marcados iguales; el ángulo en A mide ${al}°.` });
  };
  // Errores reales (1 dic, mesa er-nuevas): GE-PC-solo-lados · BG09. Un rombo con los cuatro lados iguales no es regular:
  // la condición de la regla pide también ángulos iguales. Fujita y Jones (2007), Escocia, futuros maestros: 80 de las 98
  // definiciones incorrectas del cuadrado omitieron los ángulos (cifra extranjera, de definiciones escritas). Cuenta
  // rehecha aparte: si fuera regular, cada ángulo mediría 360° ÷ 4 = 90°.
  function casoRombo(r) {
    const L = r.ent(3, 9), al = r.de([50, 60, 70, 80, 100, 110, 120]);
    return { pregunta: `Los cuatro lados de ABCD miden ${L} cm y m∠A = ${al}°, como en el dibujo. ¿ABCD es un polígono regular?`,
      datos: [D_REG, 'Los cuatro ángulos de un cuadrilátero suman 360°.'],
      dibujo: figO(rombo(L, al)),
      opciones: [
        { id: 'c', texto: 'No: sus lados son iguales, pero sus ángulos no', correcta: true },
        { id: 'solo-lados', texto: 'Sí: sus cuatro lados son iguales', error: 'GE-PC-solo-lados',
          siFuera: `Ver los cuatro lados iguales está bien, pero regular pide también ángulos iguales. Si lo fuera, cada ángulo mediría 90°, y m∠A mide ${al}°: es un rombo, no un cuadrado.` },
        { id: 'girar', texto: 'Sí, si se lo gira hasta apoyarlo sobre un lado', error: 'GE9',
          siFuera: `Mirar la figura desde otra posición está bien, pero girarla no cambia sus lados ni sus ángulos. Apoyada como sea, m∠A sigue midiendo ${al}°.` },
        { id: 'paralelos', texto: 'Sí: sus lados opuestos son paralelos', error: 'GE-REG2',
          siFuera: 'Es cierto que sus lados opuestos son paralelos, pero eso lo cumple cualquier rombo, y también un rectángulo. No dice nada de si sus ángulos son iguales.' },
      ],
      solucion: { texto: `Si fuera regular, sus cuatro ángulos serían iguales y cada uno mediría 90°. Como m∠A = ${al}°, no lo es.`, ecuacion: junto(`360° ÷ 4 = 90°`) } };
  }
  const MAS = [[5, 1, 12], [8, 1, 5], [9, 1, 4], [4, 1, 18], [10, 2, 6], [8, 2, 9], [6, 4, 24], [8, 4, 15], [12, 3, 6], [12, 6, 10], [6, 3, 20]];
  function casoMas(r) {
    const [n, k, d] = r.de(MAS), nn = x => `${f(x)} lados`;
    return { pregunta: `Si un polígono regular tuviera ${k} ${k === 1 ? 'lado' : 'lados'} más, su ángulo central mediría ${d}° menos. ¿Cuántos lados tiene?`,
      datos: [D_CEN],
      opciones: ops(n, [
        { id: 'mayor', valor: n + k, error: 'GE-POL16', siFuera: `Plantear los dos polígonos está bien, pero ${n + k} es el que tiene ${k} más. Piden el de antes.` },
        { id: 'central', valor: 360 / d, error: 'GE-REG3', siFuera: `Dividir 360° está bien pensado, pero ${d}° no es un ángulo central: es la diferencia entre los dos.` },
        { id: 'producto', valor: n * (n + k), error: 'GE-REG11', siFuera: `Llegar a n(n + ${k}) = ${n * (n + k)} está bien, pero ese es el producto de los lados de los dos polígonos, no n.` },
      ], nn),
      solucion: { texto: `Los dos centrales se restan y dan ${d}°; al despejar queda un producto de dos números que se diferencian en ${k}.`, ecuacion: junto([`n(n + ${k}) = 360 · ${k} ÷ ${d} = ${n * (n + k)}`, FL, 'n = ', dF(String(n))]) } };
  }

  // ======================= En el mundo: los pisos de losetas regulares (idea 1) =======================
  // Grünbaum y Shephard, Tilings and Patterns (1987), §2.1: solo tres mosaicos regulares (triángulos, cuadrados,
  // hexágonos); entre los arquimedianos, el de octógonos y cuadrados (4.8.8). La regla de la idea lo explica: el interior
  // es 180° − 360°/n y tiene que caber un número entero de veces en 360°. Pentágono: 108°, tres suman 324° (queda un
  // hueco de 36°). Pregunta con octógonos (135° + 135° = 270°; faltan 90°): ningún número de la Predice (10, 36°, 72°).
  const MUNDO_ANG = {
    hecho: 'Solo tres polígonos regulares cubren un piso sin huecos',
    parrafos: [
      'En un piso de losetas no puede quedar ningún hueco: en cada esquina donde se juntan varias losetas, sus ángulos tienen que sumar justo una vuelta de 360°. ' +
        'Con losetas regulares todas iguales, eso solo se logra con triángulos equiláteros, con cuadrados o con hexágonos regulares.',
      ['El ángulo interior de una loseta sale de su ángulo central, y tiene que caber un número entero de veces en 360°. En el pentágono regular, el interior mide 108°, y no cabe:',
        { linea: junto('3 · 108° = 324°') },
        'Tres pentágonos suman 324° y cuatro ya se montan, así que siempre sobra un hueco. Por eso los pisos de octógonos regulares llevan cuadraditos entre ellos.'],
    ],
    figura: figO(tresPentagonos()),
    pregunta: {
      texto: 'En un piso, dos octógonos regulares se juntan en una esquina con una loseta de otra forma. ¿Qué ángulo debe tener esa loseta en la esquina?',
      opciones: [
        { id: 'c', texto: '90°, la esquina de un cuadrado', correcta: true },
        { id: 'central', texto: '45°, el ángulo central del octógono', error: 'GE-REG3',
          siFuera: 'Es cierto que el central del octógono mide 45°, pero en la esquina del piso se juntan ángulos interiores, no centrales. Cada octógono pone 135°.' },
        { id: 'igual', texto: '135°, como los octógonos', error: 'GE-REG12',
          siFuera: 'Pensar en tres ángulos iguales es natural, pero tres octógonos suman 405°: se montan. Lo que falta después de dos octógonos es menos.' },
        { id: 'tercio', texto: '120°, un tercio de la vuelta', error: 'GE-REG12',
          siFuera: 'Repartir la vuelta entre tres losetas sirve si las tres son iguales. Aquí dos octógonos ya ponen 135° cada uno, y la tercera completa lo que falta.' },
      ],
      porque: 'Cada octógono tiene ángulo interior de 180° − 45° = 135°. Dos suman 270°, y para la vuelta faltan 90°: justo la esquina de un cuadrado.',
    },
    fuente: 'Grünbaum y Shephard, Tilings and Patterns (1987), §1.3 y §2.1: los tres mosaicos regulares y el de octógonos con cuadrados.',
  };
  // Tres pentágonos regulares alrededor de un punto: queda un hueco de 36° (sombreado, sin rótulo de valor).
  function tresPentagonos() {
    const l = 2.4, pts = { V: [0, 0] }, regiones = [], segs = [];
    for (let k = 0; k < 3; k++) {
      const a0 = -90 - 54 + 108 * k + 18;   // cada pentágono toma 108° alrededor de V
      const p = [[0, 0]]; let dir = a0;
      for (let j = 0; j < 4; j++) { const q = p[p.length - 1]; p.push([q[0] + l * Math.cos(rad(dir)), q[1] + l * Math.sin(rad(dir))]); dir += 72; }
      p.slice(1).forEach((x, j) => { pts[`~${k}${j}`] = x; });
      const ids = ['V', ...p.slice(1).map((_, j) => `~${k}${j}`)];
      regiones.push({ puntos: ids, opacidad: 0.12 });
      ids.forEach((id, j) => segs.push([id, ids[(j + 1) % 5], { grosor: 'contorno' }]));
    }
    // El hueco: la cuña de 36° entre el primer pentágono y el tercero, sombreada en carmín sin rótulo (el dibujo salía
    // chico y el hueco no se veía; encargo del cierre, 2 dic).
    regiones.push({ puntos: ['V', '~23', '~00'], color: 'h', opacidad: 0.25 });
    const xs = Object.values(pts).map(p => p[0]), ys = Object.values(pts).map(p => p[1]);
    return fg({ pts, letra: Object.fromEntries(Object.keys(pts).map(id => [id, null])), segs, regiones,
      vista: { x: [Math.min(...xs) - 0.3, Math.max(...xs) + 0.3], y: [Math.min(...ys) - 0.3, Math.max(...ys) + 0.3] }, alto: 300,
      alt: 'Tres losetas con forma de pentágono regular juntas en una esquina; entre la primera y la tercera queda un hueco.' });
  }

  const ideaAng = {
    id: 'central-y-apotema',
    titulo: 'Ángulo central y ángulo interior',
    pregunta: '¿Cuánto abre, en el centro y en cada punta, el paño de una sombrilla?',
    temas: ['Ángulo central y apotema'],
    pieza: GO,
    aprendizaje: 'Un polígono regular de n lados son n triángulos isósceles iguales: el central mide 360° entre n, y el interior, 180° menos el central.',
    actividad: 'Cambiar las varillas de una sombrilla y medir cuánto abre cada paño en el centro.',
    // Lee: qué es regular, la sombrilla y qué mirar. No dice cuánto mide el ángulo de la punta (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Lados y ángulos iguales', texto: 'Un polígono es regular cuando tiene todos sus lados iguales y, además, todos sus ángulos iguales. Hacen falta las dos cosas: un rombo tiene sus cuatro lados iguales, pero sus ángulos no lo son, así que no es regular. El cuadrado sí lo es.' },
        { titulo: 'Una sombrilla vista desde arriba', texto: 'Mira una sombrilla abierta desde arriba. Todas sus varillas miden igual y sus puntas forman un polígono regular. Cada paño, entre dos varillas seguidas, es un triángulo con una punta en el centro O y las otras dos en el borde.',
          pieza: GO, dibujo: figO(sombrilla(8, { th: undefined })) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de varillas. Mira cuánto abre cada paño en el centro, el ángulo en carmín, y qué le pasa a ese ángulo cuando la sombrilla tiene más varillas.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GO,
      consigna: 'Las varillas de esta sombrilla miden igual y se reparten parejas: sus puntas forman un polígono regular.',
      mision: { texto: 'Cambia el número de varillas hasta que cada paño abra 45° en el centro.', logrado: v => v.n === 8,
        bien: 'Listo: con 8 varillas, cada paño abre 45°, y los 8 paños dan la vuelta entera.' },
      voz: 'Más varillas, paños más angostos. Mira el ángulo en el centro.',
      leyenda: [
        { s: 'O', t: 'el centro, donde se juntan las varillas' },
        { s: dO('R'), t: 'una varilla, del centro a una punta' },
        { s: dH('θ'), t: 'lo que abre un paño en el centro' },
        { s: 'n', t: 'el número de varillas y de lados' },
      ],
      controles: [{ id: 'n', etiqueta: 'n', min: 3, max: 12, paso: 1, inicio: 6, unidad: 'varillas', decimales: 0 }],
      dibujo: v => ({ datos: sombrilla(v.n), estado: {} }),
      lectura: lecturaSomb,
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['Las 10 varillas miden igual, y los 10 bordes también.', 'Una vuelta completa mide 360°.', 'Los tres ángulos de un triángulo suman 180°.'],
      voz: 'En el juego viste lo que abre el paño en el centro. ¿Y en la punta?',
      opciones: [
        { id: 'c', texto: '72°', correcta: true },
        { id: 'central', texto: '36°', error: 'GE-REG3', siFuera: 'Repartir la vuelta entre 10 está bien: 36° es lo que abre el paño en el centro. En la punta el ángulo es otro: el paño es un triángulo, y sus tres ángulos suman 180°.' },
        { id: 'interior', texto: '144°', error: 'GE-REG8', siFuera: 'Es cierto que en una punta el polígono abre 144°, pero ahí se juntan dos paños. Entre la varilla y el borde de un solo paño queda la mitad.' },
        { id: 'mitad', texto: '18°', error: 'GE-REG3', siFuera: 'Partir el ángulo del centro en dos sirve para otra cosa: 18° es la mitad de lo que abre el paño en O. El de la punta completa los 180° del triángulo.' },
      ],
      dibujo: figO(sombrilla(10, { th: undefined, base: '?', alt: 'Otra sombrilla, de 10 varillas, vista desde arriba; en una punta, el ángulo entre la varilla y el borde del paño lleva «?».' })),
      revelar: figO(sombrilla(10, { zoom: true, th: '36°', base: '72°', alt: 'La misma sombrilla: el paño abre 36° en el centro, y en la punta, 72°.' })),
      coincide: 'Coincide: el paño abre 36° en el centro, y los dos ángulos de la punta se reparten 144°: 72° cada uno.',
      noCoincide: 'Revisemos: el paño abre 360° ÷ 10 = 36° en el centro; los otros dos ángulos son iguales y suman 144°: 72° cada uno.',
    },
    mira: {
      haz: ['Reparte la vuelta', 'Mira los ángulos de la punta', 'Junta dos paños'],
      pieza: GO,
      datos: figPol(10, 3, { zoom: true, radios: 'todos', sinA: true, R: 'R', th: '36°', base: '72°', base2: '72°', base3: '72°', tri: 0, desde: { th: 1, base: 2, alfa: 3 }, obj: { tipo: 'sombrilla' },
        alt: 'De cerca, un paño de la sombrilla de 10 varillas: abre 36° en el centro y 72° en cada punta; en una punta, el paño vecino pone otros 72°.' }),
      voz: 'Un paño es un triángulo isósceles. Ahí está todo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las diez varillas miden igual, así que cada paño es un triángulo isósceles: dos de sus lados son varillas.' },
        { estado: { corte: 1 }, texto: 'Los diez paños rodean el centro y dan una vuelta: cada uno abre lo mismo en O.', ecuacion: junto('θ = 360° ÷ 10 = 36°') },
        { estado: { corte: 2 }, texto: 'Los dos ángulos de la punta son iguales, porque el triángulo es isósceles, y se reparten lo que falta para 180°.', ecuacion: junto([frac('180° − 36°', '2'), ' = 72°']) },
        { estado: { corte: 3 }, texto: 'En cada punta se juntan dos paños. Así, el ángulo interior del polígono es el doble de 72°, que es lo mismo que 180° menos el central.', ecuacion: junto('α = 2 · 72° = 144° = 180° − 36°') },
      ],
    },
    regla: {
      texto: 'Un polígono regular tiene un centro O a la misma distancia de todos sus vértices. Al unir O con los vértices quedan n triángulos isósceles iguales, y sus ángulos en O dan una vuelta: el central θ es 360° entre n. El interior α junta dos ángulos de la base de esos triángulos, y mide 180° menos el central.',
      ecuacion: [junto([dH('θ'), ' = ', frac('360°', 'n')]), RL, junto([dH('α'), ' = 180° − ', dH('θ')])],
      condicion: 'el polígono tiene todos sus lados y todos sus ángulos iguales. Si solo sus lados son iguales, como en un rombo, no hay un centro que esté a la misma distancia de los vértices, y los ángulos no salen de n.',
      voz: 'Primero el centro: n triángulos iguales dan una vuelta.',
      dibujo: figO(figPol(8, 3, { radios: 'todos', sinA: true, th: 'θ', alfa: 'α', alfaEnBase: true, tri: 0, alt: 'Un polígono regular con su centro O y sus radios: el ángulo central θ en O y el interior α en un vértice.' })),
    },
    mundo: MUNDO_ANG,
    resuelve: { pieza: GO, generar: resuelveAng },
    ahoraTu: {
      pieza: GO,
      voz: 'Primero mira si es regular; después, arma el triángulo central.',
      generar(s) { return conCuatro([casoCen, casoLados, casoBase, casoRombo, casoMas][s % 5], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: radio, apotema y área =======================
  // Objeto de la primera pantalla: la pileta de una plaza con borde de polígono regular y el surtidor en el centro
  // (escena «regular», tipo «pileta»; dibujo de prueba).
  // Cambia: el número de lados. · Permanece: el radio, 5 m del surtidor a cada esquina. · Progresa: la apotema frente a
  // medio lado. · Se reserva: el área (la predicción y Mira). · Debe verse: radio, apotema y medio lado forman un
  // triángulo rectángulo con el ángulo recto en el medio del lado.
  const RP = 5;
  const pileta = (n, o = {}) => figPol(n, RP, Object.assign({ R: 'R', a: 'a', medio: 0, obj: { tipo: 'pileta' }, margen: 0.2,
    alt: `La pileta de una plaza con borde de ${n} lados iguales; del surtidor O salen el radio R a una esquina y la apotema a al medio de un borde.` }, o));
  function lecturaPil(v) {
    const a = apoDe(v.n, RP), m = ladoDe(v.n, RP) / 2;
    return [dI('a'), ig(a), m_(a), ', ℓ ÷ 2', ig(m), m_(m), ': ', `${f(r2(a))}² + ${f(r2(m))}² ≈ 5²`];
  }

  // Datos de la idea 2.
  const D_APO = 'Apotema a: va del centro O al punto medio de un lado, y es perpendicular a ese lado.';
  const D_PIT = ['Radio, apotema y medio lado: ', junto([sup2(dO('R')), ' = ', sup2(dI('a')), ' + (ℓ ÷ 2)²'])];
  const D_AREA = ['Área: ', junto(['S = n · ', frac(['ℓ · ', dI('a')], '2')])];
  const D_TRIA = 'Área de un triángulo: base por altura, entre 2.';
  const D_APO2 = [D_APO, D_PIT, D_AREA];

  // Polígonos que no son notables: el lado y la apotema se escriben con dos decimales, y solo se usan los casos en que
  // esos números redondeados dan, por Pitágoras, lo mismo que el polígono de verdad (ninguno dice «un polígono regular de
  // lado 10 y radio 13», que no existe). Cuentas comprobadas en la prueba de la unidad.
  const medidas = (n, R) => ({ n, R, l: r2(ladoDe(n, R)), a: r2(apoDe(n, R)) });
  const sirve = q => r2(Math.sqrt(q.R * q.R - (q.l / 2) ** 2)) === q.a && r2(Math.sqrt(q.a * q.a + (q.l / 2) ** 2)) === q.R;
  const NO_NOT = [];
  for (const n of [5, 7, 8, 9, 10, 12, 18, 20]) for (const R of [4, 5, 8, 10, 12, 15, 20]) { const q = medidas(n, R); if (sirve(q)) NO_NOT.push(q); }
  const nombreN = { 5: 'pentágono', 7: 'heptágono', 8: 'octógono', 9: 'eneágono', 10: 'decágono', 12: 'dodecágono', 18: 'polígono de 18 lados', 20: 'polígono de 20 lados' };
  const deN = n => (n >= 13 ? nombreN[n] : `${nombreN[n]} regular`);

  // Los 15 ejemplos (cuentas.js, idea 2): ≈ 7,07 cm; 173,76 cm²; ≈ 9,51 cm; 166,32 cm²; 44,76 m²; ≈ 11,76 cm;
  // ≈ 282,74 cm²; ≈ 293,86 cm²; ≈ 2,24 cm; 75 m²; 1 200 m² (B); 144 cm² (C); 58,8 cm (A); 173,76 cm² (E); ≈ 5,57 m² (D).
  const EJ2 = [];
  const ej2 = (n, R, o, alt) => figO(figPol(n, R, Object.assign({ alt, margen: 0.2 }, o)));
  EJ2.push({ nivel: 1, titulo: 'El radio del cuadrado',
    figura: ej2(4, 3, { R: '?', a: 'a', l: 'ℓ' }, 'Un cuadrado con su centro O: la apotema a llega al medio del lado ℓ, y el radio lleva «?».'),
    enunciado: 'Un cuadrado tiene lado 10 cm, y su apotema mide 5 cm. ¿Cuánto mide su radio, del centro a una esquina?',
    datos: [D_APO, D_PIT],
    solucion: [{ texto: 'El radio es la hipotenusa del triángulo que forma con la apotema y medio lado, que mide 5 cm:', ecuacion: junto(['R² = 5² + 5² = 50', FL, 'R = 5√2 ≈ ', dF('7,07 cm')]) }],
    respuesta: [junto('R = 5√2 ≈ '), dF('7,07 cm')] });
  EJ2.push({ nivel: 1, titulo: 'El área del octógono',
    enunciado: 'Un octógono regular tiene lado 6 cm, y del centro al medio de cada lado hay 7,24 cm. ¿Cuál es su área?',
    datos: [D_APO, D_AREA],
    solucion: [{ texto: 'Son 8 triángulos de base 6 cm y altura 7,24 cm, la apotema:', ecuacion: junto(['S = 8 · 6 · 7,24 ÷ 2 = ', dF('173,76 cm²')]) }],
    respuesta: [junto('S ≈ '), dF('173,76 cm²')] });
  EJ2.push({ nivel: 1, titulo: 'La apotema del decágono',
    figura: ej2(10, 3, { R: 'R', a: '?', l: 'ℓ' }, 'Un decágono regular con su centro O: el radio R, el lado ℓ y la apotema con «?».'),
    enunciado: 'Un decágono regular tiene radio 10 cm y lado de 6,18 cm. ¿Cuánto mide su apotema?',
    datos: [D_APO, D_PIT],
    solucion: [{ texto: 'La apotema es un cateto: al cuadrado del radio se le resta el de medio lado, 3,09 cm.', ecuacion: junto(['a² = 10² − 3,09² = 90,4519', FL, 'a ≈ ', dF('9,51 cm')]) }],
    respuesta: [junto('a ≈ '), dF('9,51 cm')] });
  EJ2.push({ nivel: 1, titulo: 'El área del hexágono',
    enunciado: 'Un hexágono regular tiene lado 8 cm y apotema de 6,93 cm. ¿Cuál es su área?',
    datos: [D_AREA],
    solucion: [{ texto: 'Son 6 triángulos centrales de base 8 cm y altura 6,93 cm:', ecuacion: junto(['S = 6 · 8 · 6,93 ÷ 2 = ', dF('166,32 cm²')]) }],
    respuesta: [junto('S ≈ '), dF('166,32 cm²')] });
  EJ2.push({ nivel: 1, titulo: 'Una pileta de doce lados',
    figura: ej2(12, 3, { sinR: true, a: '3,73 m', l: '2 m', obj: { tipo: 'pileta' } }, 'Una pileta con borde de dodecágono regular: cada lado mide 2 m y del surtidor al medio de un borde hay 3,73 m.'),
    enunciado: 'El borde de una pileta es un dodecágono regular de lado 2 m, y del surtidor al medio de cada borde hay 3,73 m. ¿Cuál es el área del agua?',
    datos: [D_APO, D_AREA],
    solucion: [{ texto: 'Del surtidor salen 12 triángulos de base 2 m; su altura es la apotema, 3,73 m:', ecuacion: junto(['S = 12 · 2 · 3,73 ÷ 2 = ', dF('44,76 m²')]) }],
    respuesta: [junto('S ≈ '), dF('44,76 m²')] });

  EJ2.push({ nivel: 2, titulo: 'El lado del pentágono',
    figura: ej2(5, 3, { R: 'R', a: 'a', l: '?' }, 'Un pentágono regular con su centro O: el radio R, la apotema a y el lado con «?».'),
    enunciado: 'Un pentágono regular tiene radio 10 cm y apotema de 8,09 cm. ¿Cuánto mide su lado?',
    datos: [D_APO, D_PIT],
    solucion: [{ texto: 'Medio lado es el otro cateto del triángulo del radio y la apotema:', ecuacion: junto(['(ℓ ÷ 2)² = 10² − 8,09² = 34,5519', FL, 'ℓ ÷ 2 ≈ 5,88']) },
      { texto: 'El lado entero es el doble:', ecuacion: junto(['ℓ ≈ 2 · 5,88 = ', dF('11,76 cm')]) }],
    respuesta: [junto('ℓ ≈ '), dF('11,76 cm')] });
  EJ2.push({ nivel: 2, titulo: 'Área desde el radio',
    enunciado: 'Un octógono regular tiene radio 10 cm y lado de 7,65 cm. ¿Cuál es su área?',
    datos: D_APO2,
    solucion: [{ texto: 'Falta la apotema, que es el cateto que queda junto a medio lado, 3,825 cm:', ecuacion: junto(['a² = 10² − 3,825² ≈ 85,37', FL, 'a ≈ 9,24']) },
      { texto: 'Con 8 triángulos de base 7,65 cm y altura 9,24 cm:', ecuacion: junto(['S = 8 · 7,65 · 9,24 ÷ 2 ≈ ', dF('282,74 cm²')]) }],
    respuesta: [junto('S ≈ '), dF('282,74 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'El agua de un decágono',
    figura: ej2(10, 3, { R: '10 m', a: 'a', l: '6,18 m', obj: { tipo: 'pileta' } }, 'Una pileta con borde de decágono regular: del surtidor a cada esquina hay 10 m, cada lado mide 6,18 m, y la apotema a va al medio de un borde.'),
    enunciado: 'Una pileta tiene borde de decágono regular, con 10 m del surtidor a cada esquina y lados de 6,18 m. ¿Cuál es el área del agua?',
    datos: D_APO2,
    solucion: [{ texto: 'Primero la apotema, con el radio y medio lado, 3,09 m:', ecuacion: junto(['a² = 10² − 3,09² = 90,4519', FL, 'a ≈ 9,51']) },
      { texto: 'Después, los 10 triángulos:', ecuacion: junto(['S = 10 · 6,18 · 9,51 ÷ 2 ≈ ', dF('293,86 m²')]) }],
    respuesta: [junto('S ≈ '), dF('293,86 m²')] });
  EJ2.push({ nivel: 2, titulo: 'La subida de un lápiz',
    figura: figO(lapiz({ a: 'a', R: 'R' })),
    enunciado: 'Un lápiz de seis caras iguales tiene caras de 4 mm de ancho, y su centro está a 3,46 mm de cada cara. ¿Cuánto sube el centro cuando el lápiz rueda sobre una arista?',
    datos: [D_APO, D_PIT, 'Apoyado en una cara, el centro está a la altura de la apotema; sobre una arista, a la del radio.'],
    solucion: [{ texto: 'El radio es la hipotenusa, con la apotema y medio lado, 2 mm:', ecuacion: junto(['R² = 3,46² + 2² = 15,9716', FL, 'R ≈ 4']) },
      { texto: 'El centro pasa de la altura de la apotema a la del radio:', ecuacion: junto(['4 − 3,46 = ', dF('0,54 mm')]) }],
    respuesta: [junto('Sube unos '), dF('0,54 mm')] });
  EJ2.push({ nivel: 2, titulo: 'Un cuadrado desde su radio',
    enunciado: 'Un cuadrado tiene 5√2 m del centro a cada esquina. ¿Cuál es su área?',
    datos: [D_APO, D_PIT, D_AREA, 'En un cuadrado, la apotema mide lo mismo que medio lado.'],
    solucion: [{ texto: 'En el cuadrado, la apotema y medio lado son iguales. Si cada uno mide x, Pitágoras da:', ecuacion: junto(['x² + x² = (5√2)² = 50', FL, 'x = 5']) },
      { texto: 'El lado es 10 m y la apotema, 5 m; son 4 triángulos:', ecuacion: junto(['S = 4 · 10 · 5 ÷ 2 = ', dF('100 m²')]) }],
    respuesta: [junto('S = '), dF('100 m²')] });

  // Nivel 3 (letras de la correcta: B, C, A, E, D).
  EJ2.push({ nivel: 3, titulo: 'Un parque de doce lados',
    figura: figO(doceParque()),
    enunciado: 'Un parque tiene forma de dodecágono regular, con sus doce esquinas en una circunferencia de 20 m de radio. ¿Cuál es su área?',
    alternativas: ['2 400 m²', '1 200 m²', '600 m²', '1 039,23 m²', '4 800 m²'],
    datos: [D_TRI, D_TRIA, 'En un triángulo rectángulo con un ángulo de 30°, el cateto opuesto a 30° mide la mitad de la hipotenusa.'],
    solucion: [{ texto: 'Cada triángulo central tiene dos lados de 20 m y abre 30° en O. Su altura, desde una esquina sobre el otro radio, es el cateto opuesto a 30°:', ecuacion: junto('h = 20 ÷ 2 = 10') },
      { texto: 'Cada triángulo tiene base 20 m y altura 10 m; son 12:', ecuacion: junto(['12 · 20 · 10 ÷ 2 = ', dF('1 200 m²')]) },
      { texto: '2 400 m² usa el radio como altura; 600 m² divide dos veces entre 2; 1 039,23 m² es el hexágono inscrito; 4 800 m² usa el radio como altura y no divide.' }],
    respuesta: [junto('S = '), dF('1 200 m²')], fuente: 'una pregunta parecida de San Marcos, admisión 2026-II (un parque de doce lados).' });
  EJ2.push({ nivel: 3, titulo: 'El cuadrado inscrito',
    enunciado: 'Un cuadrado está inscrito en una circunferencia de 6√2 cm de radio. ¿Cuál es su área?',
    alternativas: ['72 cm²', '36 cm²', '144 cm²', '288 cm²', '144√2 cm²'],
    datos: [D_APO, D_PIT, D_AREA, 'En un cuadrado, la apotema mide lo mismo que medio lado.'],
    solucion: [{ texto: 'El radio de la circunferencia es el del cuadrado. Si la apotema y medio lado miden x:', ecuacion: junto(['2 · x² = (6√2)² = 72', FL, 'x = 6']) },
      { texto: 'El lado mide 12 cm y la apotema 6 cm:', ecuacion: junto(['S = 4 · 12 · 6 ÷ 2 = ', dF('144 cm²')]) },
      { texto: '72 cm² toma la apotema como lado; 36 cm² es un solo triángulo central; 288 cm² no divide entre 2; 144√2 cm² usa el radio como altura.' }],
    respuesta: [junto('S = '), dF('144 cm²')] });
  EJ2.push({ nivel: 3, titulo: 'Del área al perímetro',
    enunciado: 'Un pentágono regular tiene un área de 237,85 cm², y su apotema mide 8,09 cm. ¿Cuál es su perímetro?',
    alternativas: ['58,8 cm', '29,4 cm', '117,6 cm', '11,76 cm', '47,57 cm'],
    datos: [D_APO, D_AREA],
    solucion: [{ texto: 'El área es el perímetro por la apotema entre 2, porque n · ℓ es el perímetro:', ecuacion: junto(['237,85 = P · 8,09 ÷ 2']) },
      { texto: 'Se despeja el perímetro:', ecuacion: junto(['P = 2 · 237,85 ÷ 8,09 = ', dF('58,8 cm')]) },
      { texto: '29,4 cm olvida multiplicar por 2; 117,6 cm multiplica dos veces; 11,76 cm es el lado; 47,57 cm reparte el área entre los 5 lados.' }],
    respuesta: [junto('P ≈ '), dF('58,8 cm')] });
  EJ2.push({ nivel: 3, titulo: 'Primero los lados',
    enunciado: 'Un polígono regular tiene ángulos interiores de 135° y lados de 6 cm; su apotema mide 7,24 cm. ¿Cuál es su área?',
    alternativas: ['86,88 cm²', '347,52 cm²', '130,32 cm²', '48 cm²', '173,76 cm²'],
    datos: [D_CEN, D_INT, D_AREA],
    solucion: [{ texto: 'Primero los lados: el central es lo que le falta al interior para 180°.', ecuacion: junto(['θ = 180° − 135° = 45°', FL, 'n = 360° ÷ 45° = 8']) },
      { texto: 'Son 8 triángulos de base 6 cm y altura 7,24 cm:', ecuacion: junto(['S = 8 · 6 · 7,24 ÷ 2 = ', dF('173,76 cm²')]) },
      { texto: '86,88 cm² usa 4 lados; 347,52 cm² no divide entre 2; 130,32 cm² usa 6 lados; 48 cm² copia el perímetro, 48 cm, como si fuera un área.' }],
    respuesta: [junto('S ≈ '), dF('173,76 cm²')] });
  EJ2.push({ nivel: 3, titulo: 'El mismo cerco, otra forma',
    enunciado: 'Con 24 m de cerco se arma un corral cuadrado o uno hexagonal regular. El cuadrado tiene apotema 3 m y el hexágono, 2√3 m. ¿Cuánta área más encierra el hexágono?',
    alternativas: ['0 m²', '≈ 11,14 m²', '≈ 41,57 m²', '≈ 5,57 m²', '≈ 77,57 m²'],
    datos: [D_AREA, '√3 ≈ 1,732'],
    solucion: [{ texto: 'En los dos, n · ℓ es el cerco, 24 m. El área de cada uno es el cerco por su apotema entre 2:', ecuacion: junto(['24 · 3 ÷ 2 = 36', Y, '24 · 2√3 ÷ 2 = 24√3 ≈ 41,57']) },
      { texto: 'La diferencia:', ecuacion: junto(['41,57 − 36 = ', dF('5,57 m²')]) },
      { texto: '0 m² cree que el mismo cerco da la misma área; 11,14 m² no divide entre 2; 41,57 m² es el hexágono entero; 77,57 m² suma las dos.' }],
    respuesta: [junto('Unos '), dF('5,57 m²'), ' más'] });

  // El lápiz hexagonal visto de punta, sobre la mesa: apoyado en una cara, el centro está a la altura de la apotema.
  function lapiz(o = {}) {
    const R = 2.2, V = vert(6, R), pts = { O: [0, 0], M: [0, -apoDe(6, R)] };
    V.forEach((p, k) => { pts[`V${k}`] = p; });
    const y0 = -apoDe(6, R);
    pts['~m0'] = [-4.2, y0]; pts['~m1'] = [4.2, y0];
    const segs = V.map((_, k) => [`V${k}`, `V${(k + 1) % 6}`, { grosor: 'contorno' }]);
    segs.push(['~m0', '~m1', { grosor: 'contorno' }], ['O', 'M', { color: 'i', grosor: 'variable' }], ['O', 'V0', { color: 'o', grosor: 'variable' }]);
    const lados = [];
    if (o.a) lados.push(lado('O', 'M', o.a, { ref: 'V5', color: 'i' }));
    if (o.R) lados.push(lado('O', 'V0', o.R, { ref: 'V1', color: o.R === '?' ? undefined : 'o', en: 0.6 }));
    const letra = { O: 'O', M: null }; V.forEach((_, k) => { letra[`V${k}`] = null; });
    return fg({ pts, letra, segs, lados, regiones: [{ puntos: V.map((_, k) => `V${k}`), opacidad: 0.14 }], angs: [{ en: 'M', de: 'V5', a: 'O', radio: 8 }],
      circs: [{ centro: 'O', r: 0.45, relleno: true, grosor: 'fino' }],
      vista: { x: [-4.4, 4.4], y: [y0 - 1, 3.2] }, alto: 200,
      alt: o.alt || 'Un lápiz de seis caras visto de punta, apoyado en una cara sobre la mesa: del centro O sale la apotema a hasta la mesa y el radio R hasta una arista.' });
  }
  // El parque de doce lados con el triángulo central de abajo y la altura desde una esquina sobre el otro radio.
  function doceParque() {
    const R = 3, V = vert(12, R), pts = { O: [0, 0] };
    V.forEach((p, k) => { pts[`V${k}`] = p; });
    const q = V[11], u = [V[0][0] / R, V[0][1] / R], t = q[0] * u[0] + q[1] * u[1]; pts.K = [u[0] * t, u[1] * t];
    const segs = V.map((_, k) => [`V${k}`, `V${(k + 1) % 12}`, { grosor: 'contorno' }]);
    segs.push(['O', 'V0', { color: 'o', grosor: 'variable' }], ['O', 'V11', { color: 'o', grosor: 'variable' }], ['V11', 'K', { discontinua: true }]);
    const letra = { O: 'O', K: null }; V.forEach((_, k) => { letra[`V${k}`] = null; });
    return fg({ pts, letra, segs, lados: [lado('O', 'V0', '20 m', { ref: 'V11', color: 'o' })], angs: [{ en: 'O', de: 'V11', a: 'V0', texto: '30°', color: 'h', radio: 40 }, { en: 'K', de: 'O', a: 'V11', radio: 7 }],
      regiones: [{ puntos: ['O', 'V0', 'V11'], color: 'h', opacidad: 0.1 }, { puntos: V.map((_, k) => `V${k}`), opacidad: 0.06 }],
      vista: { x: [-2.2, 2.2], y: [-3.2, 0.6] }, alt: 'Un parque con forma de dodecágono regular, visto de cerca; el triángulo central de abajo tiene dos radios de 20 m y abre 30° en O, con la altura punteada desde una esquina.' });
  }

  const PRED2 = 'Otra pileta tiene borde de octógono regular, con lados de 4 m. ¿Cuál es el área del agua?';
  // «Así se resuelve» (tres tipos, de otras listas que «Ahora tú»): la apotema con R y ℓ; el área con ℓ y a; el área con
  // R y ℓ (dos pasos).
  const RES2 = NO_NOT.filter(q => q.R % 2 === 1 || q.R === 4 || q.R === 12);
  function resuelveApo(s) {
    const r = azar(s + 900), t = s % 3, q = r.de(RES2.length ? RES2 : NO_NOT), n = q.n, aa = r2(Math.sqrt(q.R * q.R - (q.l / 2) ** 2));
    if (t === 0) {
      return {
        enunciado: `Un ${deN(n)} tiene radio ${cm(q.R)} y lado de ${cm(q.l)}. ¿Cuánto mide su apotema?`,
        datos: [D_APO, D_PIT],
        dibujo: figO(figPol(n, 3, { R: 'R', a: '?', l: 'ℓ', medio: 0, alt: `Un ${deN(n)} con su centro O: el radio R, el lado ℓ y la apotema con «?».` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la apotema a: la distancia del centro al punto medio de un lado.' },
          { tipo: 'datos', texto: `El radio mide ${cm(q.R)} y el lado, ${cm(q.l)}; la apotema parte el lado en dos mitades de ${cm(q.l / 2)}.` },
          { tipo: 'regla', texto: 'El radio, la apotema y medio lado forman un triángulo rectángulo; el radio es la hipotenusa, porque está frente al ángulo recto.', ecuacion: junto([sup2(dO('R')), ' = ', sup2(dI('a')), ' + (ℓ ÷ 2)²']) },
          { tipo: 'cuentas', texto: 'La apotema es un cateto: se resta y se saca la raíz.', ecuacion: junto([`a² = ${f(q.R)}² − ${f(q.l / 2, 3)}² = ${f(q.R * q.R - (q.l / 2) ** 2, 4)}`, FL, 'a ≈ ', dF(cm(aa))]) },
          { tipo: 'sentido', texto: `La apotema, de ${cm(aa)}, es un cateto: sale menor que el radio, de ${cm(q.R)}, que es la hipotenusa.` },
        ],
        respuesta: [junto('a ≈ '), dF(cm(aa))],
      };
    }
    if (t === 1) {
      const S = n * q.l * q.a / 2;
      return {
        enunciado: `Un ${deN(n)} tiene lado de ${cm(q.l)} y apotema de ${cm(q.a)}. ¿Cuál es su área?`,
        datos: [D_APO, D_AREA],
        dibujo: figO(figPol(n, 3, { sinR: true, a: cm(q.a), l: cm(q.l), tri: 0, alt: `Un ${deN(n)} partido en ${n} triángulos desde su centro: lado de ${cm(q.l)} y apotema de ${cm(q.a)}.` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el área S del polígono.' },
          { tipo: 'datos', texto: `Tiene ${n} lados de ${cm(q.l)}, y la apotema mide ${cm(q.a)}.` },
          { tipo: 'regla', texto: 'Desde el centro, el polígono se parte en n triángulos iguales. Cada uno tiene por base un lado y por altura la apotema, que cae perpendicular a ese lado.', ecuacion: junto(['S = n · ', frac(['ℓ · ', dI('a')], '2')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: junto([`S = ${n} · ${f(q.l)} · ${f(q.a)} ÷ 2`, ig(S), dF(cm2(S))]) },
          { tipo: 'sentido', texto: `Un solo triángulo tiene unos ${cm2(q.l * q.a / 2)}; ${n} de ellos dan el área. Usar el radio como altura daría de más, porque el radio está inclinado.` },
        ],
        respuesta: [junto(`S${igS(S, n, q.R)}`), dF(cm2(S))],
      };
    }
    const S = n * q.l * aa / 2;
    return {
      enunciado: `Un ${deN(n)} tiene radio ${cm(q.R)} y lado de ${cm(q.l)}. ¿Cuál es su área?`,
      datos: D_APO2,
      dibujo: figO(figPol(n, 3, { R: cm(q.R), a: 'a', l: cm(q.l), medio: 0, alt: `Un ${deN(n)} con su centro O: radio de ${cm(q.R)} y lado de ${cm(q.l)}.` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el área S. Para eso hace falta la apotema, que es la altura de cada triángulo central.' },
        { tipo: 'datos', texto: `Hay ${n} lados de ${cm(q.l)} y un radio de ${cm(q.R)}, pero no está la apotema.` },
        { tipo: 'regla', texto: 'La apotema sale del triángulo rectángulo del radio y medio lado; el área es n triángulos de base ℓ y altura a.', ecuacion: junto(['S = n · ', frac(['ℓ · ', dI('a')], '2')]) },
        { tipo: 'cuentas', texto: 'Primero la apotema:', ecuacion: junto([`a² = ${f(q.R)}² − ${f(q.l / 2, 3)}² = ${f(q.R * q.R - (q.l / 2) ** 2, 4)}`, FL, `a ≈ ${f(aa)}`]) },
        { tipo: 'cuentas', texto: 'Después, los triángulos:', ecuacion: junto([`S = ${n} · ${f(q.l)} · ${f(aa)} ÷ 2`, ig(S), dF(cm2(S))]) },
        { tipo: 'sentido', texto: 'El radio no sirve de altura: está inclinado respecto del lado. Con él, el área saldría mayor.' },
      ],
      respuesta: [junto(`S${igS(S, n, q.R)}`), dF(cm2(S))],
    };
  }
  // «Ahora tú» de la idea 2. Tipos: la apotema con R y ℓ; el radio con a y ℓ; el área con ℓ y a; el lado con R y a;
  // el área con R y ℓ (examen, dos pasos).
  const AHORA2 = NO_NOT.filter(q => !RES2.includes(q)).concat(NO_NOT.filter(q => RES2.includes(q)));
  const DUO = NO_NOT.filter(q => r2(2 * Math.sqrt(q.R * q.R - q.a * q.a)) === q.l);
  function casoApo(r) {
    const q = r.de(AHORA2), aa = r2(Math.sqrt(q.R * q.R - (q.l / 2) ** 2));
    return { pregunta: `Un ${deN(q.n)} tiene radio ${cm(q.R)} y lado de ${cm(q.l)}. ¿Cuánto mide su apotema?`,
      datos: [D_APO, D_PIT],
      opciones: ops(aa, [
        { id: 'resta', valor: q.R - q.l / 2, error: 'GE-REG14', siFuera: `Usar el radio y medio lado está bien, pero las medidas no se restan así: se restan sus cuadrados, porque forman un triángulo rectángulo.` },
        { id: 'suma', valor: Math.sqrt(q.R * q.R + (q.l / 2) ** 2), error: 'GE11', siFuera: 'Pitágoras está bien elegido, pero la hipotenusa es el radio: la apotema es un cateto, y a un cateto se llega restando cuadrados, no sumándolos.' },
        { id: 'entero', valor: q.R > q.l ? Math.sqrt(q.R * q.R - q.l * q.l) : NaN, error: 'GE-REG6', siFuera: `Restar cuadrados está bien, pero la apotema parte el lado en dos: el cateto es medio lado, ${cm(q.l / 2)}, no el lado entero.` },
        { id: 'cuad', valor: q.R * q.R - (q.l / 2) ** 2, error: 'GE-REG10', siFuera: `${f(q.R * q.R - (q.l / 2) ** 2)} está bien calculado, pero es a², no a: falta sacar la raíz.` },
      ], x => `≈ ${cm(r2(x))}`),
      solucion: { texto: 'La apotema es un cateto del triángulo del radio y medio lado.', ecuacion: junto([`a² = ${f(q.R)}² − ${f(q.l / 2, 3)}²`, FL, 'a ≈ ', dF(cm(aa))]) } };
  }
  function casoRad(r) {
    const q = r.de(AHORA2);
    return { pregunta: `Un ${deN(q.n)} tiene lado de ${cm(q.l)} y apotema de ${cm(q.a)}. ¿Cuánto mide su radio?`,
      datos: [D_APO, D_PIT],
      opciones: ops(q.R, [
        { id: 'suma', valor: q.a + q.l / 2, error: 'GE-REG14', siFuera: 'Juntar la apotema con medio lado está bien pensado, pero las medidas no se suman así: se suman sus cuadrados, porque forman un triángulo rectángulo.' },
        { id: 'entero', valor: Math.sqrt(q.a * q.a + q.l * q.l), error: 'GE-REG6', siFuera: `Sumar cuadrados está bien, pero el cateto es medio lado, ${cm(q.l / 2)}: la apotema cae en el medio del lado.` },
        { id: 'apo', valor: q.a, error: 'GE-REG1', siFuera: `${cm(q.a)} es la apotema, que llega al medio del lado. El radio llega a la esquina y es más largo.` },
        { id: 'cuad', valor: q.a * q.a + (q.l / 2) ** 2, error: 'GE-REG10', siFuera: 'Sumar los cuadrados está bien, pero eso es R², no R: falta sacar la raíz.' },
      ], x => (exacto(x) ? cm(x) : `≈ ${cm(r2(x))}`)),
      solucion: { texto: 'El radio es la hipotenusa del triángulo de la apotema y medio lado.', ecuacion: junto([`R² = ${f(q.a)}² + ${f(q.l / 2, 3)}²`, FL, 'R ≈ ', dF(cm(q.R))]) } };
  }
  function casoArea(r) {
    const q = r.de(AHORA2), n = q.n, S = n * q.l * q.a / 2;
    return { pregunta: `Un ${deN(n)} tiene lado de ${cm(q.l)} y apotema de ${cm(q.a)}. ¿Cuál es su área?`,
      datos: [D_APO, D_AREA],
      opciones: ops(S, [
        { id: 'radio', valor: n * q.l * q.R / 2, error: 'GE7', siFuera: `Partir en ${n} triángulos está bien, pero su altura es la apotema. Usaste el radio, ${cm(q.R)}, que está inclinado respecto del lado.` },
        { id: 'sin2', valor: n * q.l * q.a, error: 'GE-REG4', siFuera: `Multiplicar ${n} · ${f(q.l)} · ${f(q.a)} está bien, pero cada triángulo tiene la mitad de ese rectángulo: falta dividir entre 2.` },
        { id: 'uno', valor: q.l * q.a / 2, error: 'GE-REG12', siFuera: `${cm2(q.l * q.a / 2)} es el área de un solo triángulo central. Son ${n}, uno por lado.` },
      ], x => `${x === S ? (igS(S, n, q.R) === ' = ' ? '' : '≈ ') : exacto(x) ? '' : '≈ '}${cm2(r2(x))}`),
      solucion: { texto: `Son ${n} triángulos de base ${cm(q.l)} y altura ${cm(q.a)}.`, ecuacion: junto([`S = ${n} · ${f(q.l)} · ${f(q.a)} ÷ 2`, ig(S), dF(cm2(S))]) } };
  }
  function casoLadoA(r) {
    const q = r.de(DUO.length ? DUO : AHORA2), m = Math.sqrt(q.R * q.R - q.a * q.a);
    return { pregunta: `Un ${deN(q.n)} tiene radio ${cm(q.R)} y apotema de ${cm(q.a)}. ¿Cuánto mide su lado?`,
      datos: [D_APO, D_PIT],
      opciones: ops(q.l, [
        { id: 'medio', valor: m, error: 'GE-REG6', siFuera: `Restar cuadrados está bien: así sale medio lado, ${cm(r2(m))}. El lado entero es el doble.` },
        { id: 'resta', valor: q.R - q.a, error: 'GE-REG9', siFuera: `${cm(r2(q.R - q.a))} es lo que le falta a la apotema para llegar al radio: no es un lado. El lado sale de Pitágoras.` },
        { id: 'suma', valor: 2 * Math.sqrt(q.R * q.R + q.a * q.a), error: 'GE11', siFuera: 'Pitágoras está bien elegido, pero el radio es la hipotenusa: medio lado es un cateto y sale restando cuadrados.' },
      ], x => `≈ ${cm(r2(x))}`),
      solucion: { texto: 'Medio lado es el cateto que falta, y el lado es el doble.', ecuacion: junto([`(ℓ ÷ 2)² = ${f(q.R)}² − ${f(q.a)}²`, FL, `ℓ ≈ 2 · ${f(r2(m))} = `, dF(cm(r2(2 * r2(m))))]) } };
  }
  function casoAreaR(r) {
    const q = r.de(AHORA2), n = q.n, aa = r2(Math.sqrt(q.R * q.R - (q.l / 2) ** 2)), S = n * q.l * aa / 2;
    return { pregunta: `Un ${deN(n)} tiene radio ${cm(q.R)} y lado de ${cm(q.l)}. ¿Cuál es su área?`,
      datos: D_APO2,
      opciones: ops(S, [
        { id: 'radio', valor: n * q.l * q.R / 2, error: 'GE7', siFuera: `Partir en ${n} triángulos está bien, pero su altura no es el radio, que está inclinado: es la apotema, que sale de Pitágoras.` },
        { id: 'sin2', valor: n * q.l * aa, error: 'GE-REG4', siFuera: `Sacar la apotema, ${cm(aa)}, está bien; falta dividir entre 2 el área de cada triángulo.` },
        { id: 'resta', valor: n * q.l * (q.R - q.l / 2) / 2, error: 'GE-REG14', siFuera: 'Buscar la apotema está bien, pero no es el radio menos medio lado: se restan sus cuadrados.' },
      ], x => `≈ ${cm2(r2(x))}`),
      solucion: { texto: 'Primero la apotema, con Pitágoras; después los triángulos centrales.', ecuacion: junto([`a ≈ ${f(aa)}`, FL, `S = ${n} · ${f(q.l)} · ${f(aa)} ÷ 2`, ig(S), dF(cm2(S))]) } };
  }

  // ======================= En el mundo: el lápiz de seis caras (idea 2) =======================
  // Faber-Castell, «Company history» (fuente verificada en el cierre, 2 dic; Petroski no se pudo abrir): la forma hexagonal se impuso, entre otras
  // razones, porque no rueda con facilidad por la mesa (por verificar la página). La regla lo explica: apoyado en una cara,
  // el centro está a la altura de la apotema; para pasar a la cara siguiente tiene que subir hasta la del radio. Con más
  // caras, medio lado se achica y la apotema se acerca al radio (R² = a² + (ℓ ÷ 2)²). Pregunta con 6 y 12 caras del mismo
  // radio, sin números de la Predice (octógono, 4 m).
  const MUNDO_APO = {
    hecho: 'Un lápiz de seis caras no rueda como uno redondo',
    parrafos: [
      'La mayoría de los lápices de madera tienen seis caras planas iguales. Faber-Castell, una de las fábricas de lápices más antiguas, cuenta por qué dejó los lápices redondos: se caían rodando de las mesas, y el de seis caras se queda quieto.',
      ['Apoyado en una cara, el centro del lápiz está a la altura de la apotema. Para girar sobre una arista y pasar a la cara siguiente, el centro tiene que subir hasta la altura del radio:',
        { linea: junto(['subida = ', dO('R'), ' − ', dI('a')]) },
        'Esa subida le cuesta un empujón. Un lápiz redondo no tiene que subir nada, y por eso rueda con el menor empujón.'],
    ],
    figura: figO(lapiz({ a: 'a', R: 'R' })),
    pregunta: {
      texto: 'Dos lápices tienen el mismo radio: uno de 6 caras y otro de 12 caras. ¿Cuál tiene que subir más su centro para rodar a la cara siguiente?',
      opciones: [
        { id: 'c', texto: 'El de 6 caras: su apotema queda más lejos del radio', correcta: true },
        { id: 'doce', texto: 'El de 12 caras: tiene más aristas por pasar', error: 'GE-REG12',
          siFuera: 'Es cierto que tiene más aristas, pero en cada arista sube menos: sus caras son más angostas, y su apotema queda casi tan larga como el radio.' },
        { id: 'igual', texto: 'Los dos igual: tienen el mismo radio', error: 'GE-REG1',
          siFuera: 'Mirar el radio está bien, pero la subida depende también de la apotema, y la apotema cambia con el número de caras aunque el radio sea el mismo.' },
        { id: 'nada', texto: 'Ninguno: el centro no se mueve al rodar', error: 'GE-REG1',
          siFuera: 'En un lápiz redondo el centro no sube, pero en uno de caras planas sí: pasa de la altura de la apotema a la del radio, que es mayor.' },
      ],
      porque: 'La subida es el radio menos la apotema. Con 12 caras, medio lado es más corto, así que la apotema queda más cerca del radio y la subida es menor.',
    },
    fuente: 'Faber-Castell, «Company history»: el lápiz de madera pasó de redondo a hexagonal porque los redondos rodaban de la mesa.',
  };

  const ideaApo = {
    id: 'apotema-y-area',
    titulo: 'Radio, apotema y área',
    pregunta: '¿Qué tan lejos está el surtidor del borde de una pileta, y cuánta agua cubre?',
    temas: ['Ángulo central y apotema'],
    pieza: GO,
    aprendizaje: 'La apotema parte cada triángulo central en dos triángulos rectángulos: R² = a² + (ℓ ÷ 2)², y el área es n triángulos de altura a.',
    actividad: 'Cambiar los lados de una pileta y comparar la apotema con medio lado.',
    // Lee: radio y apotema en la pileta, el triángulo rectángulo y qué mirar. No dice cuánta área cubre (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Dos distancias desde el surtidor', texto: 'Esta pileta tiene su borde en forma de polígono regular y el surtidor en el centro O. Del surtidor a cada esquina hay la misma distancia: es el radio R. Del surtidor al medio de cada borde hay otra distancia, más corta: es la apotema a, que llega perpendicular al borde.',
          pieza: GO, dibujo: figO(pileta(6)) },
        { titulo: 'Un triángulo rectángulo', texto: 'La apotema cae justo en el punto medio del lado y lo parte en dos mitades iguales. Así, el radio, la apotema y medio lado forman un triángulo rectángulo, con el ángulo recto en el medio del lado. El radio queda frente al ángulo recto.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de lados de la pileta. Mira cómo cambian la apotema y medio lado, y fíjate en la suma de sus cuadrados de la lectura.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GO,
      consigna: 'La pileta de una plaza tiene borde de polígono regular, y cada esquina está a 5 m del surtidor.',
      mision: { texto: 'Cambia el número de lados hasta que la apotema mida lo mismo que medio lado.', logrado: v => v.n === 4,
        bien: 'Listo: con 4 lados, la apotema y medio lado miden unos 3,54 m: dos catetos iguales.' },
      voz: 'Radio a la esquina, apotema al medio del borde. Compara los dos catetos.',
      leyenda: [
        { s: 'O', t: 'el surtidor, en el centro' },
        { s: dO('R'), t: 'el radio, del surtidor a una esquina' },
        { s: dI('a'), t: 'la apotema, del surtidor al medio del borde' },
        { s: 'ℓ', t: 'el lado: un tramo del borde' },
      ],
      controles: [{ id: 'n', etiqueta: 'lados', min: 3, max: 12, paso: 1, inicio: 6, unidad: '', decimales: 0 }],
      dibujo: v => ({ datos: pileta(v.n, { l: 'ℓ' }), estado: {} }),
      lectura: lecturaPil,
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['Del surtidor a cada esquina hay unos 5,23 m.', 'Del surtidor al medio de cada borde hay unos 4,83 m.', 'El borde tiene 8 lados de 4 m.'],
      voz: 'En el juego partiste la pileta en triángulos. Úsalos.',
      opciones: [
        { id: 'c', texto: 'Unos 77 m²', correcta: true },
        { id: 'radio', texto: 'Unos 84 m²', error: 'GE7', siFuera: 'Partir en 8 triángulos de base 4 m está bien, pero su altura no es la distancia a la esquina, que va inclinada. La altura cae perpendicular al borde: 4,83 m.' },
        { id: 'sin2', texto: 'Unos 155 m²', error: 'GE-REG4', siFuera: 'Usar 8 triángulos con base 4 m y altura 4,83 m está bien, pero el área de cada uno es base por altura entre 2: falta dividir.' },
        { id: 'perimetro', texto: '32 m²', error: 'GE4', siFuera: '32 es lo que mide el borde entero, 8 lados de 4 m: es el perímetro, un largo. El área es lo que cubre el agua, adentro.' },
      ],
      dibujo: figO(pileta(8, { R: '≈ 5,23 m', a: '≈ 4,83 m', l: '4 m', margen: 0.2, alt: 'Una pileta con borde de octógono regular: lados de 4 m, unos 5,23 m del surtidor a cada esquina y unos 4,83 m al medio de cada borde.' })),
      revelar: figO(pileta(8, { R: 'R', a: 'a', l: '4 m', radios: 'todos', tri: 0, margen: 0.2, alt: 'La misma pileta partida en 8 triángulos desde el surtidor: cada uno de base 4 m y altura 4,83 m.' })),
      coincide: 'Coincide: son 8 triángulos de base 4 m y altura 4,83 m, unos 77 m² en total.',
      noCoincide: 'Revisemos: la altura de cada triángulo es la apotema. 8 · 4 · 4,83 ÷ 2 = 77,28: unos 77 m².',
    },
    mira: {
      haz: ['Mira un triángulo', 'Junta los ocho', 'Prueba con el radio'],
      pieza: GO,
      datos: pileta(8, { R: 'R', a: 'a', l: '4 m', radios: 'todos', tri: 1, medio: 3, margen: 0.2, alt: 'La pileta octogonal partida en 8 triángulos: la apotema es la altura de cada uno, y con medio lado y el radio forma un triángulo rectángulo.' }),
      voz: 'La altura de cada triángulo es la apotema, no el radio.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Desde el surtidor, la pileta se parte en 8 triángulos iguales, uno por cada lado del borde.' },
        { estado: { corte: 1 }, texto: 'En cada triángulo la base es un lado, de 4 m. Su altura es la apotema, porque cae perpendicular a esa base.', ecuacion: junto('4 · 4,83 ÷ 2 = 9,66') },
        { estado: { corte: 2 }, texto: 'Los 8 triángulos juntos dan el área del agua:', ecuacion: junto('8 · 9,66 = 77,28') },
        { estado: { corte: 3 }, texto: 'El radio no sirve de altura: está inclinado. Con la apotema y medio lado forma un triángulo rectángulo, y Pitágoras lo comprueba.', ecuacion: junto('√(4,83² + 2²) ≈ 5,23') },
      ],
    },
    regla: {
      texto: 'La apotema a va del centro al punto medio de un lado y es perpendicular a él. Con el radio R y medio lado forma un triángulo rectángulo cuya hipotenusa es el radio, así que vale Pitágoras. Además, el polígono son n triángulos de base ℓ y altura a, y su área es n veces ℓ por a entre 2.',
      ecuacion: [junto([sup2(dO('R')), ' = ', sup2(dI('a')), ' + (ℓ ÷ 2)²']), RL, junto(['S = n · ', frac(['ℓ · ', dI('a')], '2')])],
      condicion: 'el polígono es regular, R llega a un vértice y a llega perpendicular al punto medio de un lado. Si se usa el radio como altura de los triángulos, el área sale de más, porque el radio está inclinado.',
      voz: 'Radio a la esquina, apotema al medio del lado.',
      dibujo: figO(figPol(6, 3, { R: 'R', a: 'a', l: 'ℓ', medio: 0, alt: 'Un polígono regular con su centro O: el radio R a un vértice, la apotema a al punto medio del lado ℓ, en ángulo recto.' })),
    },
    mundo: MUNDO_APO,
    resuelve: { pieza: GO, generar: resuelveApo },
    ahoraTu: {
      pieza: GO,
      voz: 'Ubica el triángulo rectángulo: radio, apotema y medio lado.',
      generar(s) { return conCuatro([casoApo, casoRad, casoArea, casoLadoA, casoAreaR][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: triángulo, cuadrado y hexágono inscritos =======================
  // Objeto de la primera pantalla: un tablero redondo de madera, el corte de un tronco (escena «regular», tipo «tablero»:
  // el tronco de «metrica»; dibujo de prueba), del que se saca una mesita con las esquinas en el borde.
  // Cambia: la forma de la mesita (3, 4 o 6 lados). · Permanece: el radio, 30 cm. · Progresa: cuántas veces cabe el radio
  // en el lado. · Se reserva: la apotema (la predicción y Mira). · Debe verse: en el hexágono el lado es el radio.
  const RT = 3;
  const tablero = (n, o = {}) => figPol(n, RT, Object.assign({ sinA: true, R: 'R', l: 'ℓ', circ: true, obj: { tipo: 'tablero', redondo: { centro: [0, 0], r: RT } }, margen: 0.42,
    alt: `Un tablero redondo de madera, cortado de un tronco, con una mesita de ${n} lados iguales marcada adentro: sus esquinas tocan el borde.` }, o));
  const FORMA = { 3: 'triángulo', 4: 'cuadrado', 6: 'hexágono' };
  function lecturaTab(v) {
    const l = ladoDe(v.n, 30), k = l / 30;
    return v.n === 6 ? ['ℓ = 30 cm: el lado mide igual que ', dO('R')] : ['ℓ', ig(l), cm(l), ': ', f(k), ' veces ', dO('R')];
  }
  // Los notables: lado y apotema como k√m de R (el texto) y su valor (las cuentas).
  const NOT = {
    3: { l: R => [R, 3], a: R => [R / 2, 1], ln: 'R√3', an: 'R ÷ 2', th: '120°' },
    4: { l: R => [R, 2], a: R => [R / 2, 2], ln: 'R√2', an: 'R√2 ÷ 2', th: '90°' },
    6: { l: R => [R, 1], a: R => [R / 2, 3], ln: 'R', an: 'R√3 ÷ 2', th: '60°' },
  };
  const vr = ([k, m]) => k * Math.sqrt(m), tr = ([k, m]) => rz(k, m);

  // Datos de la idea 3.
  const D_INS = 'Inscrito: sus vértices están en la circunferencia, y su radio es el de la circunferencia.';
  // Cada relación en su línea de Datos (a 390 px, dos en una línea se partían después de «=»).
  const D_L3 = [['Triángulo equilátero inscrito: ', junto([sub('ℓ', '3'), ' = R√3'])], ['Su apotema: ', junto([sub('a', '3'), ' = ', frac('R', '2')])]];
  const D_L4 = [['Cuadrado inscrito: ', junto([sub('ℓ', '4'), ' = R√2'])], ['Su apotema: ', junto([sub('a', '4'), ' = ', frac('R√2', '2')])]];
  const D_L6 = [['Hexágono regular inscrito: ', junto([sub('ℓ', '6'), ' = R'])], ['Su apotema: ', junto([sub('a', '6'), ' = ', frac('R√3', '2')])]];
  const D_NOT = [...D_L3, ...D_L4, ...D_L6];
  const D_RAIZ = '√2 ≈ 1,414 y √3 ≈ 1,732';
  // Los tres notables en una línea cada uno (en los ejemplos de nivel 1 se elige entre ellos: lector en frío, 2 dic, los
  // Datos con solo la fórmula pedida regalaban la respuesta; el recuadro admite hasta 6 líneas).
  // Con barra y no con fracción: a 390 px, «a₄ = » quedaba solo al final del renglón (ecuaciones-ancho.js).
  const D_TRES = [['Triángulo equilátero inscrito: ', junto([sub('ℓ', '3'), ' = R√3']), ' y ', junto([sub('a', '3'), ' = R/2'])],
    ['Cuadrado inscrito: ', junto([sub('ℓ', '4'), ' = R√2']), ' y ', junto([sub('a', '4'), ' = R√2/2'])],
    ['Hexágono regular inscrito: ', junto([sub('ℓ', '6'), ' = R']), ' y ', junto([sub('a', '6'), ' = R√3/2'])]];

  // Los 15 ejemplos (cuentas.js, idea 3): 7 cm; 4√2 cm; 10√3 cm; 6√3 cm; 9√2 cm; 4√3 cm; 3√3 cm; 6√3 cm; 50√2 cm;
  // 12√3 cm; 8√2 cm (C); 3√3 cm (E); √3/2 (B); 6 cm (D); 27√3 cm² (A).
  const EJ3 = [];
  const ej3 = (n, o, alt) => figO(figPol(n, 3, Object.assign({ sinA: o.a === undefined, circ: true, margen: 0.42, alt }, o)));
  EJ3.push({ nivel: 1, titulo: 'El lado del hexágono',
    figura: ej3(6, { R: 'R', l: '?' }, 'Un hexágono regular inscrito en una circunferencia de radio R; el lado lleva «?».'),
    enunciado: 'Un hexágono regular está inscrito en una circunferencia de 7 cm de radio. ¿Cuánto mide su lado?',
    datos: [D_INS, ...D_TRES, D_RAIZ],
    solucion: [{ texto: 'En el hexágono, cada triángulo central es equilátero: el lado mide lo mismo que el radio.', ecuacion: junto([sub('ℓ', '6'), ' = R = ', dF('7 cm')]) }],
    respuesta: [junto('ℓ = '), dF('7 cm')] });
  EJ3.push({ nivel: 1, titulo: 'La apotema del cuadrado',
    enunciado: 'Un cuadrado está inscrito en una circunferencia de 8 cm de radio. ¿Cuánto mide su apotema?',
    datos: [D_INS, ...D_TRES, D_RAIZ],
    solucion: [{ texto: 'La apotema del cuadrado inscrito es la mitad de R√2:', ecuacion: junto([sub('a', '4'), ' = 8√2 ÷ 2 = 4√2 ≈ ', dF('5,66 cm')]) }],
    respuesta: [junto('a = 4√2 ≈ '), dF('5,66 cm')] });
  EJ3.push({ nivel: 1, titulo: 'El lado del triángulo',
    figura: ej3(3, { R: 'R', l: '?' }, 'Un triángulo equilátero inscrito en una circunferencia de radio R; el lado lleva «?».'),
    enunciado: 'Un triángulo equilátero está inscrito en una circunferencia de 10 cm de radio. ¿Cuánto mide su lado?',
    datos: [D_INS, ...D_TRES, D_RAIZ],
    solucion: [{ texto: 'El lado del triángulo inscrito es el radio por √3:', ecuacion: junto([sub('ℓ', '3'), ' = 10√3 ≈ ', dF('17,32 cm')]) }],
    respuesta: [junto('ℓ = 10√3 ≈ '), dF('17,32 cm')] });
  EJ3.push({ nivel: 1, titulo: 'La apotema del hexágono',
    enunciado: 'Un hexágono regular está inscrito en una circunferencia de 12 cm de radio. ¿Cuánto mide su apotema?',
    datos: [D_INS, ...D_TRES, D_RAIZ],
    solucion: [{ texto: 'La apotema del hexágono es la altura de un triángulo equilátero de lado R:', ecuacion: junto([sub('a', '6'), ' = 12√3 ÷ 2 = 6√3 ≈ ', dF('10,39 cm')]) }],
    respuesta: [junto('a = 6√3 ≈ '), dF('10,39 cm')] });
  EJ3.push({ nivel: 1, titulo: 'El lado del cuadrado',
    enunciado: 'Un cuadrado está inscrito en una circunferencia de 9 cm de radio. ¿Cuánto mide su lado?',
    datos: [D_INS, ...D_TRES, D_RAIZ],
    solucion: [{ texto: 'La diagonal del cuadrado es el diámetro, y el lado es el radio por √2:', ecuacion: junto([sub('ℓ', '4'), ' = 9√2 ≈ ', dF('12,73 cm')]) }],
    respuesta: [junto('ℓ = 9√2 ≈ '), dF('12,73 cm')] });

  EJ3.push({ nivel: 2, titulo: 'El radio desde el lado',
    enunciado: 'El lado de un triángulo equilátero inscrito mide 12 cm. ¿Cuánto mide el radio de la circunferencia?',
    datos: [D_INS, ...D_L3, D_RAIZ],
    solucion: [{ texto: 'Se despeja R del lado del triángulo inscrito:', ecuacion: junto(['R√3 = 12', FL, 'R = 12 ÷ √3']) },
      { texto: 'Para no dejar la raíz abajo, se multiplica arriba y abajo por √3:', ecuacion: junto(['R = 12√3 ÷ 3 = 4√3 ≈ ', dF('6,93 cm')]) }],
    respuesta: [junto('R = 4√3 ≈ '), dF('6,93 cm')] });
  EJ3.push({ nivel: 2, titulo: 'La apotema desde el lado',
    figura: ej3(3, { R: 'R', a: '?', l: 'ℓ' }, 'Un triángulo equilátero inscrito: el radio R, el lado ℓ y la apotema con «?».'),
    enunciado: 'Un triángulo equilátero inscrito en una circunferencia tiene lado 18 cm. ¿Cuánto mide su apotema?',
    datos: [D_INS, ...D_L3, D_RAIZ],
    solucion: [{ texto: 'Primero el radio, que sale del lado:', ecuacion: junto(['R = 18 ÷ √3 = 6√3']) },
      { texto: 'La apotema del triángulo es la mitad del radio:', ecuacion: junto(['a = 6√3 ÷ 2 = 3√3 ≈ ', dF('5,2 cm')]) }],
    respuesta: [junto('a = 3√3 ≈ '), dF('5,2 cm')] });
  EJ3.push({ nivel: 2, titulo: 'La diagonal corta del hexágono',
    figura: figO(hexDiag()),
    enunciado: 'ABCDEF es un hexágono regular de lado 6 cm. ¿Cuánto mide la diagonal AC?',
    datos: [D_INS, ...D_L3, ...D_L6, D_RAIZ],
    solucion: [{ texto: 'El hexágono está inscrito en una circunferencia de radio igual a su lado, 6 cm. A, C y E son vértices salteados: forman un triángulo equilátero inscrito en la misma circunferencia.' },
      { texto: 'AC es un lado de ese triángulo:', ecuacion: junto(['AC = 6√3 ≈ ', dF('10,39 cm')]) }],
    respuesta: [junto('AC = 6√3 ≈ '), dF('10,39 cm')] });
  EJ3.push({ nivel: 2, titulo: 'La mesa cuadrada más grande',
    figura: figO(tablero(4, { R: 'R', l: '?', alt: 'Un tablero redondo de madera con un cuadrado marcado adentro: sus esquinas tocan el borde; el lado lleva «?».' })),
    enunciado: 'De un tablero redondo de 1 m de diámetro se quiere sacar la mesa cuadrada más grande. ¿Cuánto mide su lado?',
    datos: [D_INS, ...D_L4, D_RAIZ, '1 m = 100 cm'],
    solucion: [{ texto: 'El cuadrado más grande tiene sus cuatro esquinas en el borde: es el inscrito. El radio es la mitad del diámetro:', ecuacion: junto('R = 100 ÷ 2 = 50') },
      { texto: 'El lado del cuadrado inscrito:', ecuacion: junto(['ℓ = 50√2 ≈ ', dF('70,71 cm')]) }],
    respuesta: [junto('ℓ = 50√2 ≈ '), dF('70,71 cm')] });
  EJ3.push({ nivel: 2, titulo: 'El perímetro del triángulo',
    enunciado: 'Un triángulo equilátero está inscrito en una circunferencia de 4 cm de radio. ¿Cuál es su perímetro?',
    datos: [D_INS, ...D_L3, D_RAIZ],
    solucion: [{ texto: 'Primero el lado del triángulo inscrito:', ecuacion: junto(['ℓ = 4√3']) },
      { texto: 'Los tres lados son iguales:', ecuacion: junto(['3 · 4√3 = 12√3 ≈ ', dF('20,78 cm')]) }],
    respuesta: [junto('12√3 ≈ '), dF('20,78 cm')] });

  // Nivel 3 (letras de la correcta: C, E, B, D, A).
  EJ3.push({ nivel: 3, titulo: 'Hexágono y cuadrado juntos',
    figura: figO(dosInscritos(6, 4)),
    enunciado: 'En una circunferencia se inscriben un hexágono regular de lado 8 cm y un cuadrado. ¿Cuánto mide el lado del cuadrado?',
    alternativas: ['8 cm', '4√2 cm', '8√2 cm', '8√3 cm', '16 cm'],
    datos: [D_INS, ...D_L4, ...D_L6],
    solucion: [{ texto: 'El lado del hexágono es el radio: R = 8 cm. El cuadrado está en la misma circunferencia:', ecuacion: junto([sub('ℓ', '4'), ' = ', dF('8√2 cm')]) },
      { texto: '8 cm copia el lado del hexágono; 4√2 cm es la apotema del cuadrado; 8√3 cm es el lado del triángulo inscrito; 16 cm es el diámetro.' }],
    respuesta: [junto('ℓ = '), dF('8√2 cm')] });
  EJ3.push({ nivel: 3, titulo: 'Triángulo y hexágono juntos',
    enunciado: 'En una circunferencia se inscriben un triángulo equilátero de lado 9 cm y un hexágono regular. ¿Cuánto mide el lado del hexágono?',
    alternativas: ['9 cm', '9√3 cm', '4,5 cm', '6√3 cm', '3√3 cm'],
    datos: [D_INS, ...D_L3, ...D_L6],
    solucion: [{ texto: 'Del lado del triángulo sale el radio, que es el lado del hexágono:', ecuacion: junto(['R√3 = 9', FL, 'R = 9 ÷ √3 = ', dF('3√3 cm')]) },
      { texto: '9 cm copia el lado del triángulo; 9√3 cm multiplica por √3 en vez de dividir; 4,5 cm es la mitad del lado; 6√3 cm es el diámetro.' }],
    respuesta: [junto('ℓ = '), dF('3√3 cm')] });
  EJ3.push({ nivel: 3, titulo: 'Dos perímetros en razón',
    enunciado: 'En una misma circunferencia se inscriben un triángulo equilátero y un hexágono regular. ¿Cuánto vale el perímetro del triángulo entre el del hexágono?',
    alternativas: ['1/2', '√3/2', '2/√3', '√3', '1'],
    datos: [D_INS, ...D_L3, ...D_L6],
    solucion: [{ texto: 'Con el mismo radio R, los perímetros son tres lados de R√3 y seis lados de R:', ecuacion: junto([frac('3R√3', '6R'), ' = ', dF('√3/2')]) },
      { texto: '1/2 compara 3 lados con 6 sin mirar su largo; 2/√3 es la razón al revés; √3 compara un lado con otro; 1 cree que el mismo radio da el mismo perímetro.' }],
    respuesta: [dF('√3/2')] });
  EJ3.push({ nivel: 3, titulo: 'El radio desde una diagonal',
    figura: figO(hexDiag()),
    enunciado: 'ABCDEF es un hexágono regular inscrito en una circunferencia, y su diagonal AC mide 6√3 cm. ¿Cuánto mide el radio?',
    alternativas: ['6√3 cm', '3 cm', '12 cm', '6 cm', '3√3 cm'],
    datos: [D_INS, ...D_L3, ...D_L6],
    solucion: [{ texto: 'A, C y E forman un triángulo equilátero inscrito en la misma circunferencia, y AC es su lado:', ecuacion: junto(['R√3 = 6√3', FL, 'R = ', dF('6 cm')]) },
      { texto: '6√3 cm copia la diagonal; 3 cm es la apotema de ese triángulo; 12 cm es el diámetro; 3√3 cm divide la diagonal entre 2.' }],
    respuesta: [junto('R = '), dF('6 cm')], fuente: 'una pregunta parecida de San Marcos, admisión 2021 (radio de un hexágono inscrito).' });
  EJ3.push({ nivel: 3, titulo: 'El área del triángulo inscrito',
    enunciado: 'Un triángulo equilátero está inscrito en una circunferencia de 6 cm de radio. ¿Cuál es su área?',
    alternativas: ['27√3 cm²', '54√3 cm²', '9√3 cm²', '36√3 cm²', '18√3 cm²'],
    datos: [D_INS, ...D_L3, D_AREA],
    solucion: [{ texto: 'El lado y la apotema del triángulo inscrito:', ecuacion: junto(['ℓ = 6√3', Y, 'a = 6 ÷ 2 = 3']) },
      { texto: 'Son 3 triángulos centrales:', ecuacion: junto(['S = 3 · 6√3 · 3 ÷ 2 = ', dF('27√3 cm²')]) },
      { texto: '54√3 cm² no divide entre 2 (y es también el hexágono); 9√3 cm² es un solo triángulo central; 36√3 cm² usa la apotema del hexágono; 18√3 cm² usa 2 triángulos.' }],
    respuesta: [junto('S = '), dF('27√3 cm²')] });

  // El hexágono ABCDEF con la diagonal AC (y el triángulo ACE punteado).
  function hexDiag() {
    const V = vert(6, 3, 30), L = 'ABCDEF', pts = { O: [0, 0] };
    const top = V.reduce((m, p, k) => (p[1] > V[m][1] + 1e-9 || (casi(p[1], V[m][1], 1e-9) && p[0] < V[m][0]) ? k : m), 0);
    for (let k = 0; k < 6; k++) pts[L[k]] = V[(top + k) % 6];
    const segs = [...L].map((x, k) => [x, L[(k + 1) % 6], { grosor: 'contorno' }]);
    segs.push(['A', 'C', { grosor: 'variable' }], ['C', 'E', { discontinua: true }], ['E', 'A', { discontinua: true }]);
    return fg({ pts, segs, circs: [{ centro: 'O', r: 3, grosor: 'fino', discontinua: true }], ver: { O: { lado: 270 } },
      vista: { x: [-4.3, 4.3], y: [-4.1, 4.1] }, alt: 'Un hexágono regular ABCDEF inscrito en una circunferencia, con la diagonal AC; A, C y E forman un triángulo punteado.' });
  }
  // Dos polígonos inscritos en la misma circunferencia (sin medidas).
  function dosInscritos(n1, n2) {
    const pts = { O: [0, 0] }, segs = [], letra = { O: 'O' };
    const A = vert(n1, 3), B = vert(n2, 3, 45 / 2);
    A.forEach((p, k) => { pts[`P${k}`] = p; letra[`P${k}`] = null; });
    B.forEach((p, k) => { pts[`Q${k}`] = p; letra[`Q${k}`] = null; });
    A.forEach((_, k) => segs.push([`P${k}`, `P${(k + 1) % n1}`, { grosor: 'contorno' }]));
    B.forEach((_, k) => segs.push([`Q${k}`, `Q${(k + 1) % n2}`, { discontinua: true }]));
    return fg({ pts, letra, segs, circs: [{ centro: 'O', r: 3, grosor: 'fino' }], vista: { x: [-4, 4], y: [-3.8, 3.8] },
      alt: `Un ${FORMA[n1]} regular y un ${FORMA[n2]} inscritos en la misma circunferencia de centro O.` });
  }

  const PRED3 = 'En otro tablero redondo, de 6 dm de radio, se marca un triángulo equilátero con sus tres esquinas en el borde. ¿Cuánto mide su apotema?';
  // «Así se resuelve» (tres tipos, de otras listas que «Ahora tú»): el lado desde R; la apotema desde el lado; dos
  // polígonos en la misma circunferencia.
  function resuelveIns(s) {
    const r = azar(s + 900), t = s % 3, n = [3, 4, 6][Math.floor(s / 3) % 3];
    if (t === 0) {
      const R = r.de([14, 16, 22, 26, 30]), L = NOT[n].l(R);
      return {
        enunciado: `Un ${FORMA[n]}${n === 3 ? ' equilátero' : n === 6 ? ' regular' : ''} está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide su lado?`,
        datos: D_NOT,
        dibujo: figO(figPol(n, 3, { sinA: true, R: 'R', l: '?', circ: true, margen: 0.2, alt: `Un ${FORMA[n]} inscrito en una circunferencia de radio R; su ángulo central mide ${NOT[n].th} y el lado lleva «?».` })),
        pasos: [
          { tipo: 'pide', texto: `Piden el lado del ${FORMA[n]} inscrito.` },
          { tipo: 'datos', texto: `Está inscrito en una circunferencia de radio ${R} cm: su radio también es ${R} cm, y su ángulo central mide ${NOT[n].th}.` },
          { tipo: 'regla', texto: `Es uno de los tres notables: el lado del ${FORMA[n]} inscrito sale directo del radio.`, ecuacion: junto([sub('ℓ', String(n)), ` = ${NOT[n].ln}`]) },
          { tipo: 'cuentas', texto: 'Se reemplaza el radio:', ecuacion: L[1] === 1 ? junto(['ℓ = ', dF(cm(R))]) : junto([`ℓ = ${tr(L)} ≈ `, dF(cm(vr(L)))]) },
          { tipo: 'sentido', texto: n === 3 ? 'El triángulo tiene el lado más largo de los tres notables: con solo tres lados, cada uno abarca un arco grande.' : n === 4 ? 'El lado del cuadrado queda entre el del hexágono, que es el radio, y el del triángulo.' : 'En el hexágono, cada triángulo central es equilátero: por eso el lado es el radio.' },
        ],
        respuesta: L[1] === 1 ? [junto('ℓ = '), dF(cm(R))] : [junto(`ℓ = ${tr(L)} ≈ `), dF(cm(vr(L)))],
      };
    }
    if (t === 1) {
      const R = r.de([8, 10, 14, 16, 20]), L = NOT[n].l(R), A = NOT[n].a(R);
      const nombre = n === 3 ? 'triángulo equilátero' : n === 4 ? 'cuadrado' : 'hexágono regular';
      return {
        enunciado: `Un ${nombre} inscrito tiene lado ${tr(L)} cm. ¿Cuánto mide su apotema?`,
        datos: D_NOT,
        dibujo: figO(figPol(n, 3, { R: 'R', a: '?', l: 'ℓ', circ: true, margen: 0.42, alt: `Un ${nombre} inscrito: el radio R, el lado ℓ y la apotema con «?».` })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la apotema, del centro al medio de un lado.' },
          { tipo: 'datos', texto: `Dan el lado del ${FORMA[n]}, ${tr(L)} cm, pero no el radio.` },
          { tipo: 'regla', texto: 'Las dos medidas de un inscrito notable salen del radio: primero se despeja R del lado, y después se calcula la apotema.', ecuacion: junto([sub('ℓ', String(n)), ` = ${NOT[n].ln}`, Y, sub('a', String(n)), ` = ${NOT[n].an}`]) },
          { tipo: 'cuentas', texto: 'Primero el radio:', ecuacion: junto([`R = ${R}`]) },
          { tipo: 'cuentas', texto: 'Después la apotema:', ecuacion: A[1] === 1 ? junto(['a = ', dF(cm(vr(A)))]) : junto([`a = ${tr(A)} ≈ `, dF(cm(vr(A)))]) },
          { tipo: 'sentido', texto: `La apotema, unos ${cm(vr(A))}, es menor que el radio, ${R} cm, como debe ser un cateto frente a su hipotenusa.` },
        ],
        respuesta: A[1] === 1 ? [junto('a = '), dF(cm(vr(A)))] : [junto(`a = ${tr(A)} ≈ `), dF(cm(vr(A)))],
      };
    }
    const [p, q] = r.de([[4, 3], [3, 4], [6, 4]]), k = r.de([5, 7, 11]), Rq = { 3: [k, 3], 4: [k, 2], 6: [k, 1] }[p], R = k;
    const Lq = NOT[q].l(R), nombre = { 3: 'triángulo equilátero', 4: 'cuadrado', 6: 'hexágono regular' };
    return {
      enunciado: `En una circunferencia se inscriben un ${nombre[p]} de lado ${tr(Rq)} cm y un ${nombre[q]}. ¿Cuánto mide el lado del ${FORMA[q]}?`,
      datos: D_NOT,
      dibujo: figO(dosInscritos(p, q)),
      pasos: [
        { tipo: 'pide', texto: `Piden el lado del ${FORMA[q]}.` },
        { tipo: 'datos', texto: `Dan el lado del ${FORMA[p]}, ${tr(Rq)} cm. Los dos están en la misma circunferencia: tienen el mismo radio.` },
        { tipo: 'regla', texto: 'El radio es el puente: se saca del polígono que se conoce y se usa en el otro.', ecuacion: junto([sub('ℓ', String(p)), ` = ${NOT[p].ln}`, Y, sub('ℓ', String(q)), ` = ${NOT[q].ln}`]) },
        { tipo: 'cuentas', texto: `Del lado del ${FORMA[p]} sale el radio:`, ecuacion: junto(`R = ${R}`) },
        { tipo: 'cuentas', texto: `El lado del ${FORMA[q]}:`, ecuacion: junto(['ℓ = ', dF(`${tr(Lq)} cm`)]) },
        { tipo: 'sentido', texto: 'Con el mismo radio, el polígono de menos lados tiene el lado más largo.' },
      ],
      respuesta: [junto('ℓ = '), dF(`${tr(Lq)} cm`)],
    };
  }
  // «Ahora tú» de la idea 3. Tipos: el lado desde R; la apotema desde R; el radio desde el lado; la apotema desde el
  // lado; dos polígonos en la misma circunferencia (examen).
  const RS3 = [4, 6, 8, 10, 12, 18, 20, 24];
  const opR = (val, txt) => ({ valor: vr(val), texto: `${tr(val)} cm` });
  function casoLado3(r) {
    const n = r.de([3, 4, 6]), R = r.de(RS3), L = NOT[n].l(R);
    const otros = { 3: [[[R, 2], 'GE-REG5', `${tr([R, 2])} cm es el lado del cuadrado inscrito, que tiene cuatro lados. El triángulo, con tres, tiene el lado más largo.`], [[R, 1], 'GE-REG5', `${R} cm, igual al radio, es el lado del hexágono. El triángulo abarca arcos más grandes: su lado es más largo.`], [[R / 2, 3], 'GE-REG1', `${tr([R / 2, 3])} cm es la apotema del hexágono, no un lado.`]],
      4: [[[R, 3], 'GE-REG5', `${tr([R, 3])} cm es el lado del triángulo inscrito. El cuadrado tiene un lado más corto.`], [[R, 1], 'GE-REG5', `${R} cm, igual al radio, es el lado del hexágono, no el del cuadrado.`], [[R / 2, 2], 'GE-REG1', `${tr([R / 2, 2])} cm es la apotema del cuadrado, del centro al medio del lado.`]],
      6: [[[R, 3], 'GE-REG5', `${tr([R, 3])} cm es el lado del triángulo inscrito. En el hexágono, el lado es el radio.`], [[R, 2], 'GE-REG5', `${tr([R, 2])} cm es el lado del cuadrado inscrito.`], [[2 * R, 1], 'GE-REG6', `${2 * R} cm es el diámetro, la diagonal más larga del hexágono, no un lado.`]] }[n];
    return { pregunta: `Un ${FORMA[n]}${n === 3 ? ' equilátero' : n === 6 ? ' regular' : ''} está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide su lado?`,
      datos: D_NOT,
      opciones: ops(vr(L), otros.map(([v, e, sf], k) => Object.assign(opR(v), { id: `o${k}`, error: e, siFuera: `Usar un notable está bien, pero ${sf}` })), () => `${tr(L)} cm`),
      solucion: { texto: `El lado del ${FORMA[n]} inscrito sale directo del radio.`, ecuacion: junto([sub('ℓ', String(n)), ` = ${NOT[n].ln} = `, dF(`${tr(L)} cm`)]) } };
  }
  function casoApo3(r) {
    const n = r.de([3, 4, 6]), R = r.de(RS3), A = NOT[n].a(R);
    const otros = { 3: [[[R / 2, 3], 'GE-REG5', `${tr([R / 2, 3])} cm es la apotema del hexágono inscrito. En el triángulo, O parte cada altura en 2 a 1, y la apotema es la parte corta.`], [[R, 1], 'GE-REG1', `${R} cm es el radio: llega a la esquina, no al medio del lado.`], [[3 * R / 2, 1], 'GE-REG5', `${f(3 * R / 2)} cm es la altura entera del triángulo: el radio más la apotema.`]],
      4: [[[R / 2, 1], 'GE-REG5', `${f(R / 2)} cm es la apotema del triángulo inscrito.`], [[R, 2], 'GE-REG1', `${tr([R, 2])} cm es el lado del cuadrado; la apotema es la mitad de ese lado.`], [[R, 1], 'GE-REG1', `${R} cm es el radio: llega a la esquina, no al medio del lado.`]],
      6: [[[R / 2, 1], 'GE-REG5', `${f(R / 2)} cm es la apotema del triángulo inscrito.`], [[R, 1], 'GE-REG1', `${R} cm es el radio, igual al lado del hexágono; la apotema es la altura de un triángulo central.`], [[R, 3], 'GE-REG5', `${tr([R, 3])} cm es el lado del triángulo inscrito.`]] }[n];
    return { pregunta: `Un ${FORMA[n]}${n === 3 ? ' equilátero' : n === 6 ? ' regular' : ''} está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide su apotema?`,
      datos: D_NOT,
      opciones: ops(vr(A), otros.map(([v, e, sf], k) => Object.assign(opR(v), { id: `o${k}`, error: e, siFuera: `Partir del radio está bien, pero ${sf}` })), () => `${tr(A)} cm`),
      solucion: { texto: `La apotema del ${FORMA[n]} inscrito sale directo del radio.`, ecuacion: junto([sub('a', String(n)), ` = ${NOT[n].an} = `, dF(`${tr(A)} cm`)]) } };
  }
  function casoRad3(r) {
    const n = r.de([3, 4]), R = r.de([5, 7, 9, 11, 13]), L = NOT[n].l(R), m = L[1];
    return { pregunta: `Un ${FORMA[n]}${n === 3 ? ' equilátero' : ''} inscrito en una circunferencia tiene lado ${tr(L)} cm. ¿Cuánto mide el radio?`,
      datos: D_NOT,
      opciones: ops(R, [
        { id: 'por', valor: R * m, texto: `${R * m} cm`, error: 'GE-REG10', siFuera: `Usar ℓ = ${NOT[n].ln} está bien, pero para despejar R se divide entre √${m}; multiplicar da ${R * m} cm.` },
        { id: 'copia', valor: vr(L), texto: `${tr(L)} cm`, error: 'GE-REG5', siFuera: `${tr(L)} cm es el lado. Solo en el hexágono el lado mide lo mismo que el radio.` },
        { id: 'mitad', valor: vr(L) / 2, texto: `${tr([R / 2, m])} cm`, error: 'GE-REG6', siFuera: 'Partir el lado en dos da medio lado, un cateto del triángulo de la apotema; el radio es la hipotenusa.' },
        { id: 'apo', valor: vr(NOT[n].a(R)), texto: `${tr(NOT[n].a(R))} cm`, error: 'GE-REG1', siFuera: `Despejar está bien pensado, pero ${tr(NOT[n].a(R))} cm es la apotema, no el radio.` },
      ], x => `${f(x)} cm`),
      solucion: { texto: `Se despeja R del lado del ${FORMA[n]} inscrito.`, ecuacion: junto([`R√${m} = ${tr(L)}`, FL, 'R = ', dF(`${R} cm`)]) } };
  }
  function casoApoL(r) {
    const n = r.de([3, 6]), R = r.de([6, 8, 10, 14, 16]), L = NOT[n].l(R), A = NOT[n].a(R);
    const nombre = n === 3 ? 'triángulo equilátero' : 'hexágono regular';
    return { pregunta: `Un ${nombre} inscrito tiene lado ${tr(L)} cm. ¿Cuánto mide su apotema?`,
      datos: D_NOT,
      opciones: ops(vr(A), [
        { id: 'mitadL', valor: vr(L) / 2, texto: `${tr([R / 2, n === 3 ? 3 : 1])} cm`, error: 'GE-REG6', siFuera: 'La apotema cae en el medio del lado, pero no mide medio lado: es el otro cateto del triángulo con el radio.' },
        { id: 'radio', valor: R, texto: `${R} cm`, error: 'GE-REG1', siFuera: `Sacar el radio, ${R} cm, está bien; falta el último paso: la apotema es la distancia al medio del lado, más corta.` },
        n === 3 ? { id: 'altura', valor: 3 * R / 2, texto: `${f(3 * R / 2)} cm`, error: 'GE-REG5', siFuera: 'Ir del centro hasta el vértice de enfrente y sumar está bien pensado, pero eso es la altura entera: el radio más la apotema.' }
          : { id: 'caras', valor: R * Math.sqrt(3), texto: `${tr([R, 3])} cm`, error: 'GE-REG6', siFuera: `${tr([R, 3])} cm es la distancia entre dos lados opuestos del hexágono: el doble de la apotema.` },
      ], () => `${tr(A)} cm`),
      solucion: { texto: 'Primero el radio, que sale del lado; después, la apotema.', ecuacion: junto([`R = ${R}`, FL, `a = ${NOT[n].an} = `, dF(`${tr(A)} cm`)]) } };
  }
  function casoDos(r) {
    const [p, q] = r.de([[6, 3], [3, 6], [4, 6], [6, 4], [3, 4]]), R = r.de([6, 8, 10, 12]), Lp = NOT[p].l(R), Lq = NOT[q].l(R);
    const nombre = { 3: 'triángulo equilátero', 4: 'cuadrado', 6: 'hexágono regular' };
    return { pregunta: `En una circunferencia se inscriben un ${nombre[p]} de lado ${tr(Lp)} cm y un ${nombre[q]}. ¿Cuánto mide el lado del ${FORMA[q]}?`,
      datos: D_NOT,
      opciones: ops(vr(Lq), [
        { id: 'copia', valor: vr(Lp), texto: `${tr(Lp)} cm`, error: 'GE-REG5', siFuera: `Usar la misma circunferencia está bien, pero lo que comparten es el radio, no el lado: ${tr(Lp)} cm es el lado del ${FORMA[p]}.` },
        { id: 'radio', valor: R, texto: `${R} cm`, error: 'GE-REG5', siFuera: `Sacar el radio, ${R} cm, está bien; falta pasar al ${FORMA[q]}${q === 6 ? ', aunque en el hexágono coinciden' : ''}.` },
        { id: 'diam', valor: 2 * R, texto: `${2 * R} cm`, error: 'GE-REG6', siFuera: `${2 * R} cm es el diámetro: ningún lado de un polígono inscrito llega a medir tanto.` },
        { id: 'apo', valor: vr(NOT[q].a(R)), texto: `${tr(NOT[q].a(R))} cm`, error: 'GE-REG1', siFuera: `${tr(NOT[q].a(R))} cm es la apotema del ${FORMA[q]}, no su lado.` },
      ], () => `${tr(Lq)} cm`),
      solucion: { texto: `Del lado del ${FORMA[p]} sale el radio, que es el mismo para el ${FORMA[q]}.`, ecuacion: junto([`R = ${R}`, FL, `ℓ = ${NOT[q].ln} = `, dF(`${tr(Lq)} cm`)]) } };
  }

  // ======================= En el mundo: los espejos hexagonales del telescopio Webb (idea 3) =======================
  // NASA, James Webb Space Telescope, «Mirrors» (webb.nasa.gov): 18 segmentos hexagonales de berilio cubiertos de oro,
  // cada uno de 1,32 m entre caras opuestas; el espejo primario mide 6,5 m. Entre caras va el doble de la apotema; entre
  // esquinas, el doble del radio, que en el hexágono es igual al lado: a = 0,66 m, R = 2a ÷ √3 ≈ 0,76 m, y de punta a
  // punta unos 1,52 m. Pregunta con 2 m entre esquinas (R = 1): entre caras R√3 ≈ 1,73 m. Ningún número de la Predice
  // (6 dm, 3 dm).
  const MUNDO_INS = {
    hecho: 'Los espejos del telescopio James Webb son hexágonos',
    parrafos: [
      'El telescopio espacial James Webb junta la luz con un espejo de 6,5 m de ancho, hecho de 18 piezas hexagonales de berilio cubierto de oro. Los hexágonos encajan unos con otros sin dejar huecos y, juntos, forman un espejo casi redondo.',
      ['Cada pieza mide 1,32 m entre dos caras opuestas, que es el doble de su apotema. Entre dos esquinas opuestas mide el doble del radio, y en el hexágono el radio sale de la apotema:',
        { linea: junto([dI('a'), ' = 1,32 ÷ 2 = 0,66 m']) },
        { linea: junto([dO('R'), ' = 2 · 0,66 ÷ √3 ≈ 0,76 m']) },
        'Por eso cada pieza mide unos 1,52 m de una esquina a la opuesta, más que entre caras.'],
    ],
    figura: figO(webb()),
    pregunta: {
      texto: 'Si una pieza hexagonal midiera 2 m entre dos esquinas opuestas, ¿cuánto mediría entre dos caras opuestas?',
      opciones: [
        { id: 'c', texto: 'Unos 1,73 m', correcta: true },
        { id: 'igual', texto: '2 m, igual que entre esquinas', error: 'GE-REG1',
          siFuera: 'Es cierto que las dos medidas cruzan el hexágono por el centro, pero entre caras se llega al medio de un lado, que está más cerca: es el doble de la apotema, no del radio.' },
        { id: 'radio', texto: '1 m, lo mismo que el lado', error: 'GE-REG1',
          siFuera: 'Ver que el lado mide 1 m está bien, porque es el radio. Pero entre caras va el doble de la apotema, y la apotema del hexágono es casi el radio.' },
        { id: 'reves', texto: 'Unos 2,31 m', error: 'GE-REG5',
          siFuera: 'Usar √3 está bien, pero al revés: así se pasa de caras a esquinas. Entre caras la pieza mide menos que entre esquinas, no más.' },
      ],
      porque: 'Entre esquinas va el doble del radio: R = 1 m. La apotema del hexágono es R√3 ÷ 2 ≈ 0,87 m, y entre caras va el doble: unos 1,73 m.',
    },
    fuente: 'NASA, James Webb Space Telescope, «Mirrors»: 18 piezas hexagonales de 1,32 m entre caras opuestas.',
  };
  // El espejo del Webb: 18 hexágonos en dos anillos alrededor de un hueco central; una pieza con su apotema y su radio.
  function webb() {
    const s = 1, h = Math.sqrt(3), pts = { O: [0, 0] }, regiones = [], segs = [], letra = { O: null };
    // Centros de una rejilla de hexágonos con un lado arriba (apotema h/2 · 2 = h entre centros vecinos).
    const cen = [];
    for (let q = -2; q <= 2; q++) for (let k = -2; k <= 2; k++) {
      const x = 1.5 * s * q, y = h * s * (k + q / 2), dd = Math.max(Math.abs(q), Math.abs(k), Math.abs(-q - k));
      if (dd === 1 || dd === 2) cen.push([x, y]);
    }
    cen.forEach((c, i) => {
      const ids = Array.from({ length: 6 }, (_, j) => `~h${i}${j}`);
      ids.forEach((id, j) => { pts[id] = polar(s * 0.96, 60 * j, c); });
      regiones.push({ puntos: ids, opacidad: 0.14 });
      ids.forEach((id, j) => segs.push([id, ids[(j + 1) % 6], { grosor: 'fino' }]));
    });
    delete pts.O; delete letra.O;
    return fg({ pts, letra, segs, regiones, vista: { x: [-4.6, 4.6], y: [-4.6, 4.6] }, alto: 240,
      alt: 'El espejo del telescopio James Webb: 18 piezas hexagonales en dos anillos alrededor de un hueco en el centro.' });
  }

  const ideaIns = {
    id: 'inscritos-notables',
    titulo: 'Triángulo, cuadrado y hexágono inscritos',
    pregunta: '¿Cuánto mide el lado de un triángulo, un cuadrado o un hexágono inscritos?',
    temas: ['Polígonos regulares inscritos notables'],
    pieza: GO,
    aprendizaje: 'Inscritos en radio R: triángulo, ℓ = R√3 y a = R ÷ 2; cuadrado, R√2 y R√2 ÷ 2; hexágono, R y R√3 ÷ 2.',
    actividad: 'Sacar mesitas de un tablero redondo y comparar su lado con el radio.',
    // Lee: el tablero, por qué el radio manda y qué mirar. No dice cuánto mide la apotema del triángulo (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Una mesita de un tablero redondo', texto: 'Un carpintero tiene un tablero redondo, cortado de un tronco. Quiere sacar de él una mesita con forma de polígono regular, con todas sus esquinas justo en el borde. Así, el polígono queda inscrito en la circunferencia del tablero.',
          pieza: GO, dibujo: figO(tablero(4, { l: undefined })) },
        { titulo: 'El mismo radio para todo', texto: 'El centro del tablero es el centro del polígono, y el radio del tablero llega a cada esquina. Por eso, en un polígono inscrito, el lado y la apotema salen del radio y del ángulo central: 120° en el triángulo, 90° en el cuadrado y 60° en el hexágono.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la forma de la mesita. Mira cuántas veces cabe el radio en el lado, y busca la forma en que los dos miden lo mismo.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GO,
      consigna: 'Un carpintero saca una mesita de un tablero redondo de 30 cm de radio. Las esquinas de la mesita tocan el borde.',
      mision: { texto: 'Elige la mesita cuyo lado mida lo mismo que el radio del tablero.', logrado: v => v.n === 6,
        bien: 'Listo: en el hexágono, el lado mide 30 cm, igual que el radio.' },
      voz: 'Compara el lado con el radio: ¿cuántas veces cabe?',
      leyenda: [
        { s: 'O', t: 'el centro del tablero y de la mesita' },
        { s: dO('R'), t: 'el radio del tablero' },
        { s: 'ℓ', t: 'el lado de la mesita' },
      ],
      controles: [{ id: 'n', etiqueta: 'mesita', opciones: [{ valor: 3, texto: 'triángulo' }, { valor: 4, texto: 'cuadrado' }, { valor: 6, texto: 'hexágono' }], inicio: 3 }],
      dibujo: v => ({ datos: tablero(v.n), estado: {} }),
      lectura: lecturaTab,
      minimo: 2,
    },
    predice: {
      pregunta: PRED3,
      datos: ['El tablero tiene 6 dm de radio.', 'El triángulo tiene sus tres lados iguales, y sus tres esquinas tocan el borde.',
        'En un triángulo equilátero, el centro es su baricentro, donde se cruzan sus medianas.', 'El baricentro parte cada mediana en dos tramos: el que llega al vértice mide el doble que el otro.'],
      voz: 'Su centro es el centro del tablero. ¿Qué punto del triángulo es ese?',
      opciones: [
        { id: 'c', texto: '3 dm', correcta: true },
        { id: 'hex', texto: 'Unos 5,2 dm', error: 'GE-REG5', siFuera: 'Unos 5,2 dm es la apotema del hexágono, que tiene seis lados cortos y queda casi pegado al borde. El triángulo tiene lados largos: su apotema es mucho más corta.' },
        { id: 'radio', texto: '6 dm', error: 'GE-REG1', siFuera: 'Es cierto que las dos medidas salen del centro, pero 6 dm es el radio, que llega a la esquina. La apotema llega al medio del lado, más cerca.' },
        { id: 'altura', texto: '9 dm', error: 'GE-REG5', siFuera: 'Ir del centro hasta el borde opuesto está bien pensado, pero 9 dm es la altura entera del triángulo: el radio más la apotema.' },
      ],
      dibujo: figO(tablero(3, { l: undefined, sinA: true, alt: 'Otro tablero redondo con un triángulo equilátero marcado adentro, con sus tres esquinas en el borde; el radio R va del centro a una esquina.' })),
      revelar: figO(tablero(3, { l: undefined, sinA: false, a: '3 dm', R: '6 dm', alt: 'El mismo tablero: la apotema del triángulo mide 3 dm, la mitad del radio.' })),
      coincide: 'Coincide: el centro del triángulo es su baricentro, que parte cada altura en 2 a 1. La apotema es la parte corta: 3 dm.',
      noCoincide: 'Revisemos: el centro del triángulo es su baricentro. El radio es la parte larga de la altura, y la apotema, la corta: 6 ÷ 2 = 3 dm.',
    },
    mira: {
      haz: ['Ubica el radio y la apotema', 'Saca medio lado', 'Dobla el medio lado'],
      pieza: GO,
      datos: tablero(3, { sinA: false, R: 'R = 6 dm', refR: [3, -1.5], a: '3 dm', l: 'ℓ', medio: 2, desde: {}, alt: 'El triángulo equilátero inscrito en el tablero de 6 dm: el centro es el baricentro, la apotema mide 3 dm, y con el radio y medio lado se forma un triángulo rectángulo.' }),
      voz: 'Un notable a la vez: aquí, el triángulo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En el triángulo equilátero, las alturas y las medianas son las mismas líneas. Su centro O es el baricentro, que parte cada mediana en dos tramos, uno el doble del otro.' },
        { estado: { corte: 1 }, texto: 'El radio va del centro a una esquina: es el tramo largo. La apotema va al medio del lado de enfrente: es el tramo corto.', ecuacion: junto(['R = 2 · a', FL, 'a = 6 ÷ 2 = 3']) },
        { estado: { corte: 2 }, texto: 'Con el radio y la apotema sale medio lado, por Pitágoras:', ecuacion: junto('(ℓ ÷ 2)² = 6² − 3² = 27') },
        { estado: { corte: 2 }, texto: 'Así, medio lado mide 3√3 y el lado entero es el radio por √3:', ecuacion: junto(['ℓ = 2 · 3√3 = 6√3', FL, 'ℓ = R√3']) },
      ],
    },
    regla: {
      texto: 'El triángulo equilátero, el cuadrado y el hexágono inscritos en una circunferencia de radio R abren 120°, 90° y 60° en el centro. Con la apotema salen sus medidas: en el triángulo, O es el baricentro y la apotema es R entre 2; en el cuadrado, la diagonal es el diámetro; en el hexágono, el lado es R.',
      ecuacion: [junto([sub('ℓ', '3'), ' = ', dO('R'), '√3']), RL, junto([sub(dI('a'), '3'), ' = ', frac(dO('R'), '2')]), RL, junto([sub('ℓ', '4'), ' = ', dO('R'), '√2']), RL, junto([sub(dI('a'), '4'), ' = ', frac([dO('R'), '√2'], '2')]), RL, junto([sub('ℓ', '6'), ' = ', dO('R')]), RL, junto([sub(dI('a'), '6'), ' = ', frac([dO('R'), '√3'], '2')])],
      condicion: 'el polígono es regular y sus vértices están en la circunferencia de radio R. Si un vértice no toca la circunferencia, R ya no llega a todas las esquinas y estas medidas no valen.',
      voz: 'Tres notables, seis medidas. Todas salen del radio.',
      dibujo: figO(tablero(3, { sinA: false, R: 'R', a: 'a', l: 'ℓ', obj: undefined, alt: 'Un triángulo equilátero inscrito en una circunferencia de radio R: el radio R, la apotema a y el lado ℓ.' })),
    },
    mundo: MUNDO_INS,
    resuelve: { pieza: GO, generar: resuelveIns },
    ahoraTu: {
      pieza: GO,
      voz: 'Reconoce el polígono, saca el radio y fíjate si piden lado o apotema.',
      generar(s) { return conCuatro([casoLado3, casoApo3, casoRad3, casoApoL, casoDos][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: de n lados a 2n lados =======================
  // Objeto de la primera pantalla: un reloj de pared (escena «regular», tipo «reloj»; dibujo de prueba). Las marcas de
  // las horas pares forman un hexágono; con todas las horas, un dodecágono.
  // Cambia: dónde está P, entre la marca de las 12 (A) y la de las 2 (B). · Permanece: el radio, 12 cm, y el lado AB.
  // · Progresa: el camino por P frente a AB. · Se reserva: el lado del polígono nuevo con una cuenta (la predicción y
  // Mira). · Debe verse: con P en el medio del arco, AP y PB son lados del polígono de 12 lados.
  const RR = 3, RCM = 12;
  // figReloj(g, o): A en las 12, B en las 2, P a g grados de A por el borde. o.apo: la apotema OM; o.flecha: el tramo de M
  // al arco; o.hex: el hexágono de las horas pares; o.rot: rótulos { AP, PB, AB, OM, MF }.
  function figReloj(g, o = {}) {
    const H = Array.from({ length: 6 }, (_, k) => polar(RR, 90 - 60 * k)), A = H[0], B = H[1], P = polar(RR, 90 - g), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], F = polar(RR, 60);
    const pts = { O: [0, 0], A, B, P, M, F };
    H.slice(2).forEach((p, k) => { pts[`~H${k}`] = p; });
    const letra = { O: 'O', A: 'A', B: 'B', P: o.sinP ? null : 'P', M: o.apo ? 'M' : null, F: null };
    const segs = [];
    if (o.hex !== false) { const ids = ['A', 'B', '~H0', '~H1', '~H2', '~H3']; ids.forEach((id, k) => segs.push([id, ids[(k + 1) % 6], { grosor: k === 0 ? 'contorno' : 'fino' }])); }
    if (!o.sinP) segs.push(['A', 'P', { grosor: 'variable' }], ['P', 'B', { grosor: 'variable' }]);
    if (o.apo) segs.push(['O', 'M', { color: 'i', grosor: 'variable' }], ['O', 'A', { color: 'o', grosor: 'variable' }]);
    if (o.flecha) segs.push(['M', 'F', { discontinua: true }]);
    const rot = o.rot || {}, lados = [];
    if (rot.AP) lados.push(lado('A', 'P', rot.AP, { ref: 'O', dist: 6 }));
    if (rot.PB) lados.push(lado('P', 'B', rot.PB, { ref: 'O', dist: 6 }));
    if (rot.OM) lados.push(lado('O', 'M', rot.OM, { ref: 'B', color: 'i' }));
    if (rot.OA) lados.push(lado('O', 'A', rot.OA, { ref: 'B', color: 'o' }));
    // Las letras del borde, hacia afuera del reloj, y M hacia adentro (lector en frío, 2 dic: A, M, P, B y el «12» se
    // encimaban arriba); el reloj, más grande.
    return fg({ pts, letra, segs, lados, obj: { tipo: 'reloj', redondo: { centro: [0, 0], r: RR } },
      ver: { O: { lado: 250 }, A: { lado: 135 }, B: { lado: 20 }, P: { lado: 90 - g / 2 }, M: { lado: 195 } }, fijas: ['O', 'A', 'B', 'P', 'M'],
      angs: o.apo ? [{ en: 'M', de: 'B', a: 'O', radio: 7 }] : undefined,
      vista: { x: [-3.7, 3.7], y: [-3.7, 3.9] }, alto: 300,
      alt: o.alt || 'Un reloj de pared: A es la marca de las 12 y B, la de las 2; las horas pares forman un hexágono, y P está en el borde, entre A y B.' });
  }
  const relojJ = g => figReloj(g, { alt: `Un reloj de pared de 12 cm de radio: A es la marca de las 12, B la de las 2, y P está en el borde a ${g}° de A.` });
  const cuerda = (R, g) => 2 * R * Math.sin(rad(g / 2));
  function lecturaRel(v) {
    const a = cuerda(RCM, v.g), b = cuerda(RCM, 60 - v.g);
    return [`AP + PB ≈ ${f(a)} + ${f(b)} ≈ ${f(a + b)} cm, más que AB`];
  }
  // El cuadrado y el octógono en un plato (la predicción y Mira): A y B vértices del cuadrado, P en el medio del arco AB.
  function figPlato(o = {}) {
    const R = 3, V = [polar(R, 135), polar(R, 45), polar(R, -45), polar(R, -135)], P = polar(R, 90), M = [0, V[0][1]];
    const pts = { O: [0, 0], A: V[0], B: V[1], '~C': V[2], '~D': V[3], P, M };
    const letra = { O: 'O', A: 'A', B: 'B', P: 'P', M: o.apo ? 'M' : null };
    const segs = [['A', 'B', { grosor: 'contorno' }], ['B', '~C', { grosor: 'fino' }], ['~C', '~D', { grosor: 'fino' }], ['~D', 'A', { grosor: 'fino' }], ['A', 'P', { grosor: 'variable' }]];
    if (o.pb) segs.push(['P', 'B', { grosor: 'fino' }]);
    // La recta OP, fina y punteada desde el primer paso de Mira, que la nombra (lector en frío, 2 dic).
    if (o.apo) segs.push(['O', 'P', { grosor: 'fino', discontinua: true }], ['O', 'M', { color: 'i', grosor: 'variable', desde: o.desde || 0 }], ['O', 'A', { color: 'o', grosor: 'variable' }], ['M', 'P', { discontinua: true, desde: o.desde2 || 0 }]);
    const lados = [lado('A', 'P', o.ap || '?', { ref: 'B', dist: 6 })];
    if (o.rot) for (const [k, t] of Object.entries(o.rot)) lados.push(lado(k[0] === 'O' ? 'O' : k[0], k.slice(-1) === 'M' ? 'M' : k.slice(-1), t, { ref: k === 'OM' ? 'B' : 'O', color: k === 'OM' ? 'i' : k === 'OA' ? 'o' : undefined, desde: k === 'MP' ? (o.desde2 || 0) : undefined }));
    return fg({ pts, letra, segs, lados, circs: [{ centro: 'O', r: R, grosor: 'contorno' }], angs: o.apo ? [{ en: 'M', de: 'A', a: 'O', radio: 7 }] : undefined,
      ver: { O: { lado: 270 }, P: { lado: 90 }, M: { lado: 320 } }, fijas: ['O', 'P', 'M'], vista: o.zoom ? { x: [-3.4, 3.4], y: [-0.7, 3.8] } : { x: [-4.1, 4.1], y: [-3.6, 4.4] }, alto: o.zoom ? 220 : 230,
      alt: o.alt || 'Un plato redondo con un cuadrado inscrito ABCD; P está en el medio del arco AB, y el lado AP del octógono lleva «?».' });
  }

  // Datos de la idea 4.
  const D_2N = ['Lado de 2n desde el de n: ', junto([sup2(sub('ℓ', '2n')), ' = 2', sup2(dO('R')), ' − 2', dO('R'), ' · ', dI('aₙ')])];
  const D_2NP = 'P está en el medio del arco AB, y la recta OP corta el segmento AB en su punto medio M.';
  const D_PITN = ['En el triángulo AMP, recto en M: ', junto(['AP² = AM² + MP²'])];
  const D_L4b = ['Cuadrado inscrito: ', junto([sub('a', '4'), ' = ', frac('R√2', '2')])];
  const D_L6b = D_L6;
  const D_L3b = ['Triángulo inscrito: ', junto([sub('a', '3'), ' = ', frac('R', '2')])];

  // Los 15 ejemplos (cuentas.js, idea 4): ≈ 4,59 cm; ≈ 1,34 cm; ≈ 4,14 cm; 9 cm; ≈ 6,18 cm; ≈ 5,41 cm; ≈ 122,46 cm;
  // ≈ 7,76 cm; ≈ 6,12 cm; ≈ 12,36 cm; ≈ 37,27 cm (D); ≈ 3,9 cm (B); ≈ 0,85 cm (C); 30 cm (E; antes cuerda de 14 cm, se cambió el 2 dic para que el dibujo no apiñara las letras); R√(2 − √2) (A).
  const EJ4 = [];
  EJ4.push({ nivel: 1, titulo: 'Del cuadrado al octógono',
    figura: figO(figPlato({ alt: 'Un cuadrado inscrito ABCD y P en el medio del arco AB: AP es un lado del octógono, con «?».' })),
    enunciado: 'Un cuadrado está inscrito en una circunferencia de 6 cm de radio. ¿Cuánto mide el lado del octógono regular inscrito en la misma circunferencia?',
    datos: [D_2N, D_L4b, '√2 ≈ 1,414'],
    solucion: [{ texto: 'La apotema del cuadrado es 3√2. Se reemplaza en la regla, con n = 4:', ecuacion: junto(['ℓ₈² = 2 · 36 − 2 · 6 · 3√2 = 72 − 36√2 ≈ 21,09', FL, 'ℓ₈ ≈ ', dF('4,59 cm')]) }],
    respuesta: [junto('ℓ₈ ≈ '), dF('4,59 cm')] });
  EJ4.push({ nivel: 1, titulo: 'La flecha del hexágono',
    figura: figO(figReloj(30, { sinP: true, apo: true, flecha: true, rot: {}, alt: 'Un reloj con el lado AB del hexágono, su apotema OM y, punteada, la flecha de M al borde.' })),
    enunciado: 'Un hexágono regular está inscrito en una circunferencia de 10 cm de radio. ¿Cuánto hay del punto medio de un lado hasta el arco, por la recta que viene del centro?',
    datos: [...D_L6b, '√3 ≈ 1,732', 'Flecha: el tramo que queda entre el punto medio del lado y el arco; mide R − a.'],
    solucion: [{ texto: 'La flecha es el radio menos la apotema del hexágono, 5√3:', ecuacion: junto(['10 − 5√3 ≈ 10 − 8,66 = ', dF('1,34 cm')]) }],
    respuesta: [junto('Unos '), dF('1,34 cm')] });
  EJ4.push({ nivel: 1, titulo: 'Del hexágono al dodecágono',
    figura: figO(figHexDoce({ preg: true, alt: 'Un hexágono regular inscrito en una circunferencia de radio R y, entre cada dos de sus vértices, un vértice nuevo en el medio del arco; un lado del dodecágono lleva «?».' })),
    enunciado: 'Un hexágono regular está inscrito en una circunferencia de 8 cm de radio. ¿Cuánto mide el lado del dodecágono regular inscrito en la misma circunferencia?',
    datos: [D_2N, ...D_L6b, '√3 ≈ 1,732'],
    solucion: [{ texto: 'La apotema del hexágono es 4√3. Con n = 6:', ecuacion: junto(['ℓ₁₂² = 2 · 64 − 2 · 8 · 4√3 = 128 − 64√3 ≈ 17,15', FL, 'ℓ₁₂ ≈ ', dF('4,14 cm')]) }],
    respuesta: [junto('ℓ₁₂ ≈ '), dF('4,14 cm')] });
  EJ4.push({ nivel: 1, titulo: 'Del triángulo al hexágono',
    enunciado: 'Un triángulo equilátero está inscrito en una circunferencia de 9 cm de radio. Con la regla de 2n lados, ¿cuánto mide el lado del hexágono inscrito?',
    datos: [D_2N, D_L3b],
    solucion: [{ texto: 'La apotema del triángulo es la mitad del radio, 4,5 cm. Con n = 3:', ecuacion: junto(['ℓ₆² = 2 · 81 − 2 · 9 · 4,5 = 81', FL, 'ℓ₆ = ', dF('9 cm')]) }],
    respuesta: [junto('ℓ₆ = '), dF('9 cm'), ', igual al radio'] });
  EJ4.push({ nivel: 1, titulo: 'Con la apotema escrita',
    enunciado: 'Un pentágono regular inscrito en una circunferencia de 10 cm de radio tiene apotema de 8,09 cm. ¿Cuánto mide el lado del decágono regular inscrito?',
    datos: [D_2N],
    solucion: [{ texto: 'Con n = 5 y la apotema del pentágono:', ecuacion: junto(['ℓ₁₀² = 2 · 100 − 2 · 10 · 8,09 = 38,2', FL, 'ℓ₁₀ ≈ ', dF('6,18 cm')]) }],
    respuesta: [junto('ℓ₁₀ ≈ '), dF('6,18 cm')] });

  EJ4.push({ nivel: 2, titulo: 'Desde el lado del cuadrado',
    enunciado: 'Un cuadrado inscrito en una circunferencia tiene lado 10 cm. ¿Cuánto mide el lado del octógono regular inscrito en la misma circunferencia?',
    datos: [D_2N, ...D_L4, '√2 ≈ 1,414'],
    solucion: [{ texto: 'Primero el radio y la apotema del cuadrado:', ecuacion: junto(['R = 10 ÷ √2 = 5√2', Y, 'a₄ = 5']) },
      { texto: 'Con la regla, n = 4:', ecuacion: junto(['ℓ₈² = 2 · 50 − 2 · 5√2 · 5 = 100 − 50√2 ≈ 29,29', FL, 'ℓ₈ ≈ ', dF('5,41 cm')]) }],
    respuesta: [junto('ℓ₈ ≈ '), dF('5,41 cm')] });
  EJ4.push({ nivel: 2, titulo: 'El perímetro del octógono',
    enunciado: 'Un octógono regular está inscrito en una circunferencia de 20 cm de radio. ¿Cuál es su perímetro?',
    datos: [D_2N, D_L4b, '√2 ≈ 1,414'],
    solucion: [{ texto: 'El octógono sale del cuadrado, cuya apotema es 10√2:', ecuacion: junto(['ℓ₈² = 800 − 2 · 20 · 10√2 = 800 − 400√2 ≈ 234,31', FL, 'ℓ₈ ≈ 15,307']) },
      { texto: 'Los ocho lados:', ecuacion: junto(['8 · 15,307 ≈ ', dF('122,46 cm')]) }],
    respuesta: [junto('Unos '), dF('122,46 cm')] });
  EJ4.push({ nivel: 2, titulo: 'De las 12 a la 1',
    figura: figO(figReloj(30, { rot: { AP: '?' }, alt: 'Un reloj con A en las 12, B en las 2 y P en la marca de la 1; AP lleva «?».' })),
    enunciado: 'Las marcas de las horas de un reloj de 15 cm de radio están en el borde: A en las 12, P en la 1 y B en las 2. ¿Cuánto mide el tramo recto AP?',
    datos: [D_2N, ...D_L6b, '√3 ≈ 1,732'],
    solucion: [{ texto: 'Las horas pares forman un hexágono inscrito, de apotema 7,5√3; las doce horas, un dodecágono. De las 12 a la 1 hay un lado del dodecágono:', ecuacion: junto('ℓ₁₂² = 450 − 2 · 15 · 7,5√3 = 450 − 225√3 ≈ 60,29') },
      { texto: 'Se saca la raíz:', ecuacion: junto(['ℓ₁₂ ≈ ', dF('7,76 cm')]) }],
    respuesta: [junto('Unos '), dF('7,76 cm')] });
  EJ4.push({ nivel: 2, titulo: 'Con la flecha y Pitágoras',
    figura: figO(figPlato({ apo: true, alt: 'Un cuadrado inscrito: la apotema OM, el radio OA y la flecha MP; el lado AP del octógono lleva «?».' })),
    enunciado: 'Un cuadrado ABCD está inscrito en una circunferencia de 8 cm de radio, y P es el punto medio del arco AB. ¿Cuánto mide AP?',
    datos: [D_2NP, D_PITN, ...D_L4, '√2 ≈ 1,414'],
    solucion: [{ texto: 'AM es medio lado, 4√2, y la flecha MP es el radio menos la apotema, que también mide 4√2:', ecuacion: junto(['MP = 8 − 4√2 ≈ 2,343']) },
      { texto: 'En el triángulo AMP, recto en M:', ecuacion: junto(['AP² = 32 + 2,343² ≈ 37,49', FL, 'AP ≈ ', dF('6,12 cm')]) }],
    respuesta: [junto('AP ≈ '), dF('6,12 cm')] });
  EJ4.push({ nivel: 2, titulo: 'Un decágono más grande',
    enunciado: 'Un pentágono regular inscrito en una circunferencia de 20 cm de radio tiene apotema de 16,18 cm. ¿Cuál es el perímetro del decágono regular inscrito?',
    datos: [D_2N],
    solucion: [{ texto: 'Con n = 5 y la apotema del pentágono, el lado del decágono:', ecuacion: junto(['ℓ₁₀² = 800 − 2 · 20 · 16,18 = 152,8', FL, 'ℓ₁₀ ≈ 12,36']) },
      { texto: 'Los diez lados:', ecuacion: junto(['10 · 12,36 = ', dF('123,6 cm')]) }],
    respuesta: [junto('Unos '), dF('123,6 cm')] });

  // Nivel 3 (letras de la correcta: D, B, C, E, A).
  EJ4.push({ nivel: 3, titulo: 'El perímetro del dodecágono',
    enunciado: 'Un dodecágono regular está inscrito en una circunferencia de 6 cm de radio. ¿Cuál es su perímetro?',
    alternativas: ['≈ 36 cm', '≈ 72 cm', '≈ 9,65 cm', '≈ 37,27 cm', '≈ 12,42 cm'],
    datos: [D_2N, ...D_L6b, '√3 ≈ 1,732'],
    solucion: [{ texto: 'El dodecágono sale del hexágono, de apotema 3√3:', ecuacion: junto(['ℓ₁₂² = 72 − 2 · 6 · 3√3 = 72 − 36√3 ≈ 9,65', FL, 'ℓ₁₂ ≈ 3,106']) },
      { texto: 'Los doce lados:', ecuacion: junto(['12 · 3,106 ≈ ', dF('37,27 cm')]) },
      { texto: '36 cm usa medio lado del hexágono como lado; 72 cm usa el lado del hexágono; 9,65 cm es ℓ₁₂², sin sacar la raíz; 12,42 cm es el perímetro de cuatro lados.' }],
    respuesta: [junto('Unos '), dF('37,27 cm')] });
  EJ4.push({ nivel: 3, titulo: 'Doblar otra vez',
    enunciado: 'Un octógono regular inscrito en una circunferencia de 10 cm de radio tiene apotema de 9,24 cm. ¿Cuánto mide el lado del polígono regular inscrito de 16 lados?',
    alternativas: ['≈ 7,65 cm', '≈ 3,9 cm', '≈ 0,76 cm', '≈ 15,2 cm', '≈ 1,95 cm'],
    datos: [D_2N],
    solucion: [{ texto: 'Ahora n = 8: el de 16 lados sale del octógono y su apotema.', ecuacion: junto(['ℓ₁₆² = 200 − 2 · 10 · 9,24 = 15,2', FL, 'ℓ₁₆ ≈ ', dF('3,9 cm')]) },
      { texto: '7,65 cm es el lado del octógono; 0,76 cm es la flecha; 15,2 cm es el cuadrado del lado, sin la raíz; 1,95 cm es la mitad de la respuesta.' }],
    respuesta: [junto('ℓ₁₆ ≈ '), dF('3,9 cm')] });
  EJ4.push({ nivel: 3, titulo: 'Más lados, más perímetro',
    enunciado: 'En una circunferencia de 4 cm de radio se inscriben un hexágono y un dodecágono regulares. ¿Cuánto más largo es el perímetro del dodecágono?',
    alternativas: ['0 cm', '≈ 24,85 cm', '≈ 0,85 cm', '24 cm', '≈ 6,43 cm'],
    datos: [D_2N, ...D_L6b, '√3 ≈ 1,732'],
    solucion: [{ texto: 'El hexágono tiene 6 lados de 4 cm: 24 cm. El dodecágono sale con la apotema 2√3:', ecuacion: junto(['ℓ₁₂² = 32 − 16√3 ≈ 4,287', FL, 'ℓ₁₂ ≈ 2,0706']) },
      { texto: 'Su perímetro y la diferencia:', ecuacion: junto(['12 · 2,0706 ≈ 24,85', FL, '24,85 − 24 = ', dF('0,85 cm')]) },
      { texto: '0 cm cree que en la misma circunferencia el perímetro no cambia; 24,85 cm es el perímetro entero; 24 cm es el del hexágono; 6,43 cm suma doce flechas.' }],
    respuesta: [junto('Unos '), dF('0,85 cm'), ' más'] });
  EJ4.push({ nivel: 3, titulo: 'Una cuerda cualquiera',
    figura: figO(cuerdaArco()),
    enunciado: 'En una circunferencia de 25 cm de radio, una cuerda AB mide 48 cm, y P es el punto medio del arco AB menor. ¿Cuánto mide AP?',
    alternativas: ['24 cm', '18 cm', '7 cm', '42 cm', '30 cm'],
    datos: [D_2NP, 'La distancia del centro a la cuerda y su mitad forman, con el radio, un triángulo rectángulo.', D_2N],
    solucion: [{ texto: 'La regla vale para cualquier cuerda, con su distancia al centro en lugar de la apotema:', ecuacion: junto(['OM² = 625 − 576 = 49', FL, 'OM = 7']) },
      { texto: 'Con el radio y esa distancia:', ecuacion: junto(['AP² = 2 · 625 − 2 · 25 · 7 = 900', FL, 'AP = ', dF('30 cm')]) },
      { texto: '24 cm es media cuerda; 18 cm es la flecha; 7 cm es la distancia al centro; 42 cm suma los dos catetos en vez de usar Pitágoras.' }],
    respuesta: [junto('AP = '), dF('30 cm')] });
  EJ4.push({ nivel: 3, titulo: 'El octógono en letras',
    enunciado: 'Un cuadrado y un octógono regular están inscritos en una circunferencia de radio R. ¿Cuánto mide el lado del octógono?',
    alternativas: ['R√(2 − √2)', 'R√2 ÷ 2', 'R(2 − √2)', 'R√(2 + √2)', 'R√2 − R'],
    datos: [D_2N, D_L4b],
    solucion: [{ texto: 'Se reemplaza la apotema del cuadrado en la regla y se saca R² de factor común:', ecuacion: junto(['ℓ₈² = 2R² − 2R · R√2 ÷ 2', FL, 'ℓ₈² = R²(2 − √2)']) },
      { texto: 'Al sacar la raíz:', ecuacion: junto(['ℓ₈ = ', dF('R√(2 − √2)')]) },
      { texto: 'R√2 ÷ 2 es medio lado del cuadrado; R(2 − √2) olvida la raíz; R√(2 + √2) suma en vez de restar; R√2 − R resta lados en vez de cuadrados.' }],
    respuesta: [junto('ℓ₈ = '), dF('R√(2 − √2)')] });

  // Una cuerda AB que no es lado de un polígono notable, con su distancia OM al centro y P en el medio del arco.
  function cuerdaArco() {
    const R = 3, t = Math.asin(24 / 25) * 180 / Math.PI, A = polar(R, 90 + t), B = polar(R, 90 - t), P = polar(R, 90), M = [0, A[1]];
    return fg({ pts: { O: [0, 0], A, B, P, M }, letra: { M: 'M' }, segs: [['A', 'B', { grosor: 'contorno' }], ['O', 'M', { grosor: 'fino' }], ['M', 'P', { discontinua: true }], ['A', 'P', { grosor: 'variable' }], ['O', 'A', { color: 'o', grosor: 'variable' }]],
      circs: [{ centro: 'O', r: R, grosor: 'fino' }], angs: [{ en: 'M', de: 'B', a: 'O', radio: 7 }], ver: { O: { lado: 270 }, P: { lado: 90 }, M: { lado: 45 } }, fijas: ['O', 'P', 'M'],
      vista: { x: [-3.8, 3.8], y: [-3.5, 4.1] }, alt: 'Una circunferencia de centro O con una cuerda AB, su distancia OM al centro y P en el medio del arco AB; AP une A con P.' });
  }

  const PRED4 = 'En un plato de 10 cm de radio se inscribe un cuadrado, y después un octógono regular con un vértice en el medio de cada arco del cuadrado. ¿Cuánto mide el lado del octógono?';
  // «Así se resuelve» (tres tipos, de otras listas que «Ahora tú»): el octógono desde R; el hexágono desde el triángulo;
  // el de 2n con la apotema escrita.
  const GEN4 = [[5, 6], [5, 20], [6, 5], [6, 20], [8, 8], [8, 15], [8, 20], [10, 8], [10, 20], [12, 20]].map(([n, R]) => ({ n, R, a: r2(apoDe(n, R)) }))
    .filter(q => r2(Math.sqrt(2 * q.R * q.R - 2 * q.R * q.a)) === r2(ladoDe(2 * q.n, q.R)));
  const nombreP = { 3: 'triángulo equilátero', 4: 'cuadrado', 5: 'pentágono regular', 6: 'hexágono regular', 8: 'octógono regular', 10: 'decágono regular', 12: 'dodecágono regular' };
  const nombre2n = { 6: 'hexágono regular', 8: 'octógono regular', 10: 'decágono regular', 12: 'dodecágono regular', 16: 'polígono regular de 16 lados', 20: 'polígono regular de 20 lados', 24: 'polígono regular de 24 lados' };
  function resuelve2n(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const R = r.de([3, 7, 9, 11, 14, 16]), l2 = R * R * (2 - Math.SQRT2), l = Math.sqrt(l2);
      return {
        enunciado: `Un cuadrado está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide el lado del octógono regular inscrito en la misma circunferencia?`,
        datos: [D_2N, D_L4b, '√2 ≈ 1,414'],
        dibujo: figO(figPlato({ alt: 'Un cuadrado inscrito ABCD y P en el medio del arco AB: AP es un lado del octógono, con «?».' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el lado del octógono: el tramo AP, desde un vértice del cuadrado hasta el medio de su arco.' },
          { tipo: 'datos', texto: `El radio mide ${R} cm, y el cuadrado inscrito tiene apotema R√2 ÷ 2, que aquí es ${rz(R / 2, 2)}.` },
          { tipo: 'regla', texto: 'El octógono tiene el doble de lados que el cuadrado: se usa la regla de 2n lados con n = 4.', ecuacion: junto([sup2(sub('ℓ', '8')), ' = 2', sup2(dO('R')), ' − 2', dO('R'), ' · ', dI('a₄')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz:', ecuacion: junto([`ℓ₈² = 2 · ${R * R} − 2 · ${R} · ${rz(R / 2, 2)} = ${f(2 * R * R)} − ${rz(R * R, 2)}`, ' ≈ ', f(l2), FL, 'ℓ₈ ≈ ', dF(cm(l))]) },
          { tipo: 'sentido', texto: `El lado del octógono, unos ${cm(l)}, es más corto que el del cuadrado, ${rz(R, 2)} cm ≈ ${cm(R * Math.SQRT2)}, pero más largo que su mitad: sube hasta el arco.` },
        ],
        respuesta: [junto('ℓ₈ ≈ '), dF(cm(l))],
      };
    }
    if (t === 1) {
      const R = r.de([5, 7, 11, 13, 15, 16]);
      return {
        enunciado: `Un triángulo equilátero está inscrito en una circunferencia de ${R} cm de radio. Con la regla de 2n lados, ¿cuánto mide el lado del hexágono regular inscrito?`,
        datos: [D_2N, D_L3b],
        dibujo: figO(figPol(3, 3, { sinR: false, R: 'R', a: 'a', circ: true, margen: 0.4, alt: 'Un triángulo equilátero inscrito, con su radio R y su apotema a.' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden el lado del hexágono, que tiene el doble de lados que el triángulo.' },
          { tipo: 'datos', texto: `El radio mide ${R} cm, y la apotema del triángulo es la mitad: ${cm(R / 2)}.` },
          { tipo: 'regla', texto: 'Regla de 2n lados con n = 3:', ecuacion: junto([sup2(sub('ℓ', '6')), ' = 2', sup2(dO('R')), ' − 2', dO('R'), ' · ', dI('a₃')]) },
          { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: junto([`ℓ₆² = 2 · ${R * R} − 2 · ${R} · ${f(R / 2)} = ${R * R}`, FL, 'ℓ₆ = ', dF(cm(R))]) },
          { tipo: 'sentido', texto: 'Sale igual al radio, como ya se sabía del hexágono: la regla de 2n lados lo confirma.' },
        ],
        respuesta: [junto('ℓ₆ = '), dF(cm(R))],
      };
    }
    const q = r.de(GEN4.filter((_, k) => k % 2 === 0)), l2 = 2 * q.R * q.R - 2 * q.R * q.a, l = Math.sqrt(l2);
    return {
      enunciado: `Un ${nombreP[q.n]} inscrito en una circunferencia de ${q.R} cm de radio tiene apotema de ${cm(q.a)}. ¿Cuánto mide el lado del ${nombre2n[2 * q.n]} inscrito?`,
      datos: [D_2N],
      dibujo: figO(figPol(q.n, 3, { R: 'R', a: 'a', circ: true, margen: 0.4, alt: `Un polígono regular de ${q.n} lados inscrito, con su radio R y su apotema a.` })),
      pasos: [
        { tipo: 'pide', texto: `Piden el lado del polígono de ${2 * q.n} lados, el doble que el de ${q.n}.` },
        { tipo: 'datos', texto: `El radio mide ${q.R} cm y la apotema del de ${q.n} lados, ${cm(q.a)}.` },
        { tipo: 'regla', texto: `Regla de 2n lados con n = ${q.n}:`, ecuacion: D_2N[1] },
        { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz:', ecuacion: junto([`ℓ² = 2 · ${q.R * q.R} − 2 · ${q.R} · ${f(q.a)} = ${f(l2)}`, FL, 'ℓ ≈ ', dF(cm(l))]) },
        { tipo: 'sentido', texto: `Con el doble de lados, cada lado es más corto: unos ${cm(l)}.` },
      ],
      respuesta: [junto('ℓ ≈ '), dF(cm(l))],
    };
  }
  // «Ahora tú» de la idea 4. Tipos: el octógono desde R; el dodecágono desde R; el de 2n con la apotema escrita; la
  // flecha; el perímetro del dodecágono (examen).
  function caso8(r) {
    const R = r.de([4, 5, 8, 12, 15, 20]), l2 = R * R * (2 - Math.SQRT2), l = Math.sqrt(l2);
    return { pregunta: `Un cuadrado está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide el lado del octógono regular inscrito en la misma circunferencia?`,
      datos: [D_2N, D_L4b, '√2 ≈ 1,414'],
      opciones: ops(l, [
        { id: 'medio', valor: R * Math.SQRT2 / 2, error: 'GE-REG6', siFuera: 'Partir el lado del cuadrado en dos está bien para empezar, pero medio lado se queda en la cuerda: el lado del octógono sube hasta el arco y es más largo.' },
        { id: 'flecha', valor: R - R * Math.SQRT2 / 2, error: 'GE-REG9', siFuera: 'Calcular el radio menos la apotema está bien: es la flecha, el tramo hasta el arco. Pero el lado nuevo es la hipotenusa de ese tramo con medio lado.' },
        { id: 'cuadrado', valor: R * Math.SQRT2, error: 'GE-REG5', siFuera: 'Ese es el lado del cuadrado. El octógono tiene el doble de lados, así que cada uno es más corto.' },
        { id: 'sinraiz', valor: l2, error: 'GE-REG10', siFuera: `Reemplazar en la regla está bien, pero ${f(l2)} es ℓ₈², no ℓ₈: falta la raíz.` },
      ], x => `≈ ${cm(x)}`),
      solucion: { texto: 'La apotema del cuadrado es R√2 ÷ 2; se reemplaza en la regla con n = 4.', ecuacion: junto([`ℓ₈² = ${f(2 * R * R)} − ${rz(R * R, 2)} ≈ ${f(l2)}`, FL, 'ℓ₈ ≈ ', dF(cm(l))]) } };
  }
  function caso12(r) {
    const R = r.de([4, 6, 8, 12, 14, 20]), l2 = R * R * (2 - Math.sqrt(3)), l = Math.sqrt(l2);
    return { pregunta: `Un hexágono regular está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide el lado del dodecágono regular inscrito en la misma circunferencia?`,
      datos: [D_2N, ...D_L6b, '√3 ≈ 1,732'],
      opciones: ops(l, [
        { id: 'medio', valor: R / 2, error: 'GE-REG6', siFuera: 'Partir el lado del hexágono en dos está bien para empezar, pero medio lado se queda en la cuerda: el lado nuevo sube hasta el arco.' },
        { id: 'flecha', valor: R - R * Math.sqrt(3) / 2, error: 'GE-REG9', siFuera: 'Calcular la flecha, el radio menos la apotema, está bien. Pero el lado nuevo es la hipotenusa de la flecha con medio lado.' },
        { id: 'hex', valor: R, error: 'GE-REG5', siFuera: `${cm(R)} es el lado del hexágono, igual al radio. El dodecágono tiene el doble de lados: cada uno es más corto.` },
        { id: 'sinraiz', valor: l2, error: 'GE-REG10', siFuera: `Reemplazar en la regla está bien, pero ${f(l2)} es ℓ₁₂², no ℓ₁₂: falta la raíz.` },
      ], x => `≈ ${cm(x)}`),
      solucion: { texto: 'La apotema del hexágono es R√3 ÷ 2; se reemplaza en la regla con n = 6.', ecuacion: junto([`ℓ₁₂² = ${f(2 * R * R)} − ${rz(R * R, 3)} ≈ ${f(l2)}`, FL, 'ℓ₁₂ ≈ ', dF(cm(l))]) } };
  }
  function caso2n(r) {
    const q = r.de(GEN4.filter((_, k) => k % 2 === 1)), l2 = 2 * q.R * q.R - 2 * q.R * q.a, l = Math.sqrt(l2);
    return { pregunta: `Un polígono regular de ${q.n} lados inscrito en una circunferencia de ${q.R} cm de radio tiene apotema de ${cm(q.a)}. ¿Cuánto mide el lado del polígono regular inscrito de ${2 * q.n} lados?`,
      datos: [D_2N],
      opciones: ops(l, [
        { id: 'sin2', valor: Math.sqrt(2 * q.R * q.R - q.R * q.a), error: 'GE-REG10', siFuera: 'Usar la regla está bien, pero el segundo término es 2R por la apotema: faltó el 2.' },
        { id: 'flecha', valor: q.R - q.a, error: 'GE-REG9', siFuera: `${cm(r2(q.R - q.a))} es la flecha, el radio menos la apotema. El lado nuevo es más largo.` },
        { id: 'viejo', valor: 2 * Math.sqrt(q.R * q.R - q.a * q.a), error: 'GE-REG5', siFuera: `Ese es el lado del polígono de ${q.n} lados, que sale con Pitágoras. Piden el de ${2 * q.n}, más corto.` },
        { id: 'sinraiz', valor: l2, error: 'GE-REG10', siFuera: `${f(l2)} es el cuadrado del lado: falta sacar la raíz.` },
      ], x => `≈ ${cm(x)}`),
      solucion: { texto: `Se reemplaza el radio y la apotema del de ${q.n} lados en la regla.`, ecuacion: junto([`ℓ² = 2 · ${q.R * q.R} − 2 · ${q.R} · ${f(q.a)} = ${f(l2)}`, FL, 'ℓ ≈ ', dF(cm(l))]) } };
  }
  function casoFlecha(r) {
    const n = r.de([3, 4, 6]), R = r.de([6, 8, 10, 12, 16, 20]), a = { 3: R / 2, 4: R * Math.SQRT2 / 2, 6: R * Math.sqrt(3) / 2 }[n];
    const txtA = { 3: f(R / 2), 4: rz(R / 2, 2), 6: rz(R / 2, 3) }[n];
    return { pregunta: `Un ${FORMA[n]}${n === 3 ? ' equilátero' : n === 6 ? ' regular' : ''} está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto hay del punto medio de un lado hasta el arco, por la recta que viene del centro?`,
      datos: [...{ 3: D_L3, 4: D_L4, 6: D_L6 }[n], 'Flecha: el tramo entre el punto medio del lado y el arco; mide R − a.', '√2 ≈ 1,414 y √3 ≈ 1,732'],
      opciones: ops(R - a, [
        { id: 'apo', valor: a, error: 'GE-REG1', siFuera: `${cm(r2(a))} es la apotema, del centro al medio del lado. Lo que piden sigue desde ahí hasta el arco.` },
        { id: 'radio', valor: R, error: 'GE-REG1', siFuera: `${cm(R)} es el radio entero, del centro al arco. Lo que piden empieza en el medio del lado.` },
        { id: 'suma', valor: R + a, error: 'GE-REG9', siFuera: 'Juntar el radio y la apotema está bien pensado, pero la apotema ya está dentro del radio: se resta, no se suma.' },
      ], x => `≈ ${cm(x)}`),
      solucion: { texto: 'Del centro al arco hay un radio; de ese radio, la apotema llega hasta el medio del lado.', ecuacion: junto([`${R} − ${txtA}`, ' ≈ ', dF(cm(R - a))]) } };
  }
  function casoPer12(r) {
    const R = r.de([5, 10, 12, 15, 20]), l = R * Math.sqrt(2 - Math.sqrt(3));
    return { pregunta: `Un dodecágono regular está inscrito en una circunferencia de ${R} cm de radio. ¿Cuál es su perímetro?`,
      datos: [D_2N, ...D_L6b, '√3 ≈ 1,732'],
      opciones: ops(12 * l, [
        { id: 'medio', valor: 6 * R, error: 'GE-REG6', siFuera: 'Usar medio lado del hexágono como lado del dodecágono se queda corto: el lado nuevo sube hasta el arco. Además, 6R es el perímetro del hexágono.' },
        { id: 'hex', valor: 12 * R, error: 'GE-REG5', siFuera: `Contar 12 lados está bien, pero ${cm(R)} es el lado del hexágono, no el del dodecágono.` },
        { id: 'flechas', valor: 12 * (R - R * Math.sqrt(3) / 2), error: 'GE-REG9', siFuera: 'Calcular la flecha está bien, pero el lado del dodecágono es la hipotenusa de la flecha con medio lado del hexágono, no la flecha.' },
      ], x => `≈ ${cm(x)}`),
      solucion: { texto: 'El lado sale del hexágono con la regla; el perímetro es doce veces ese lado.', ecuacion: junto([`ℓ₁₂ ≈ ${f(l, 3)}`, FL, `12 · ${f(l, 3)}`, ' ≈ ', dF(cm(12 * l))]) } };
  }

  // ======================= En el mundo: Liu Hui calcula π duplicando lados (idea 4) =======================
  // Liu Hui, comentario a los Nueve capítulos (263 d. C.); MacTutor History of Mathematics, «Liu Hui» (J. J. O'Connor y
  // E. F. Robertson): parte del hexágono inscrito (lado = radio), duplica a 12, 24, 48, 96 y 192 lados con Pitágoras
  // (medio lado → apotema → flecha → lado nuevo) y obtiene π ≈ 3,14; después sigue hasta 3 072 lados (3,1416). Pregunta
  // con R = 10 (hexágono → dodecágono): ℓ₁₂² = 200 − 2 · 10 · 8,66 = 26,8, ℓ₁₂ ≈ 5,18. Ningún número de la Predice
  // (cuadrado y octógono de 10 cm: 7,65 cm).
  const MUNDO_2N = {
    hecho: 'Liu Hui calculó π duplicando los lados de un polígono',
    parrafos: [
      'En el año 263, el matemático chino Liu Hui explicó cómo calcular π con polígonos regulares inscritos en un círculo. Empezó con un hexágono, cuyo lado es igual al radio, y fue duplicando los lados: 12, 24, 48, 96 y 192.',
      ['En cada paso hizo lo mismo que la regla: con medio lado y Pitágoras sacó la apotema, después la flecha, y con otra vez Pitágoras, el lado nuevo. Con esos lados calculó el área de cada polígono, y con 192 lados propuso:',
        { linea: junto('π ≈ 3,14') },
        'Siguió hasta 3 072 lados y llegó a 3,1416: cada polígono se pega más al círculo.'],
    ],
    figura: figO(figHexDoce()),
    pregunta: {
      texto: 'Liu Hui empezó con un radio de 10 y el hexágono inscrito, de apotema 8,66. ¿Cuánto mide el lado del dodecágono que sale de él?',
      opciones: [
        { id: 'c', texto: 'Unos 5,18', correcta: true },
        { id: 'medio', texto: '5, la mitad del lado del hexágono', error: 'GE-REG6',
          siFuera: 'Es cierto que medio lado del hexágono mide 5, pero ese tramo se queda en la cuerda. El lado nuevo sube hasta el arco: es un poco más largo.' },
        { id: 'flecha', texto: 'Unos 1,34', error: 'GE-REG9',
          siFuera: 'Calcular la flecha, el radio menos la apotema, está bien: mide unos 1,34. Pero el lado nuevo es la hipotenusa de esa flecha con medio lado.' },
        { id: 'cuad', texto: 'Unos 26,8', error: 'GE-REG10',
          siFuera: 'Reemplazar en la regla está bien: 200 − 173,2 da 26,8. Pero ese número es el lado al cuadrado: falta sacar la raíz.' },
      ],
      porque: 'Con la regla, ℓ₁₂² = 200 − 2 · 10 · 8,66 = 26,8, y la raíz da unos 5,18: un poco más que medio lado del hexágono.',
    },
    fuente: 'Liu Hui, comentario a los Nueve capítulos (263); MacTutor History of Mathematics, «Liu Hui».',
  };
  // Un hexágono (contorno) y el dodecágono que sale de él (fino), en la misma circunferencia.
  function figHexDoce(o = {}) {
    const pts = { O: [0, 0] }, segs = [], letra = { O: 'O' };
    const D = Array.from({ length: 12 }, (_, k) => polar(3, 90 - 30 * k));
    D.forEach((p, k) => { pts[`D${k}`] = p; letra[`D${k}`] = null; });
    for (let k = 0; k < 12; k++) segs.push([`D${k}`, `D${(k + 1) % 12}`, { grosor: 'fino' }]);
    for (let k = 0; k < 12; k += 2) segs.push([`D${k}`, `D${(k + 2) % 12}`, { grosor: 'contorno' }]);
    // o.preg: el radio R hasta un vértice del hexágono y «?» en un lado del dodecágono (ejemplo 3, lector en frío, 2 dic).
    if (o.preg) segs.push(['O', 'D0', { color: 'o', grosor: 'variable' }], ['D0', 'D1', { grosor: 'variable' }]);
    const lados = o.preg ? [lado('O', 'D0', 'R', { ref: 'D11', color: 'o' }), lado('D0', 'D1', '?', { ref: 'O', dist: 6 })] : undefined;
    return fg({ pts, letra, segs, lados, circs: [{ centro: 'O', r: 3, grosor: 'fino', discontinua: true }], ver: { O: { lado: 270 } }, vista: { x: [-3.9, 3.9], y: [-3.8, 3.8] }, alto: o.preg ? 280 : 220,
      alt: o.alt || 'Un hexágono regular inscrito en una circunferencia y, entre cada dos de sus vértices, un vértice nuevo en el medio del arco: el dodecágono.' });
  }

  const ideaDoble = {
    id: 'dos-n-lados',
    titulo: 'De n lados a 2n lados',
    pregunta: '¿Cuánto mide el lado del octógono si conoces el del cuadrado?',
    temas: ['Polígono de 2n lados'],
    pieza: GO,
    aprendizaje: 'El lado del polígono de 2n lados sale del de n: su cuadrado es 2R² − 2R · aₙ; así salen el octógono y el dodecágono.',
    actividad: 'Correr un punto por el borde de un reloj, entre dos marcas, y comparar dos caminos.',
    // Lee: el reloj, la flecha y qué mirar. No dice cuánto mide el lado del octógono (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Un reloj de pared', texto: 'En un reloj, las marcas de las 12, las 2, las 4, las 6, las 8 y las 10 son los vértices de un hexágono regular inscrito. Si se suman las horas impares, cada arco queda partido en dos y aparece un dodecágono regular: el doble de lados.',
          pieza: GO, dibujo: figO(figReloj(30, { sinP: true, alt: 'Un reloj de pared: las marcas de las horas pares forman un hexágono regular inscrito.' })) },
        { titulo: 'La flecha', texto: 'Entre la marca de las 12 y la de las 2 va un lado del hexágono. La apotema baja del centro al medio de ese lado, y de ahí al borde del reloj queda un tramo corto, que se llama flecha: es el radio menos la apotema.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre el punto P por el borde, desde la marca de las 12 hasta la de las 2. Compara el camino que pasa por P con el lado AB del hexágono.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GO,
      consigna: 'Un reloj de pared tiene 12 cm de radio. A es la marca de las 12 y B, la de las 2.',
      mision: { texto: 'Corre P por el borde hasta que quede igual de lejos de A que de B.', logrado: v => v.g === 30,
        bien: 'Listo: P quedó en la marca de la 1. AP y PB son lados del dodecágono.' },
      voz: 'Por P, el camino es más largo que AB. ¿Dónde queda parejo?',
      leyenda: [
        { s: 'O', t: 'el centro del reloj' },
        { s: 'A, B', t: 'las marcas de las 12 y las 2' },
        { s: 'AB', t: 'un lado del hexágono, de 12 cm' },
        { s: 'P', t: 'un punto que corre por el borde' },
      ],
      controles: [{ id: 'g', etiqueta: 'P desde A', min: 5, max: 55, paso: 5, inicio: 10, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: relojJ(v.g), estado: {} }),
      arrastres: [{ id: 'punto-p', etiqueta: 'punto P', color: 'c-o',
        donde: v => enPantalla(relojJ(v.g), polar(RR, 90 - v.g)),
        mover: (p, v) => { const q = alPlano(relojJ(v.g), p); const g = 90 - Math.atan2(q[1], q[0]) * 180 / Math.PI; return { g: Math.min(55, Math.max(5, g)) }; } }],
      lectura: lecturaRel,
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['El plato tiene 10 cm de radio.', 'El cuadrado tiene lado de unos 14,14 cm y apotema de unos 7,07 cm.', 'Un cuarto del borde del plato mide unos 15,71 cm.'],
      voz: 'En el juego, el vértice nuevo quedó en el medio del arco. ¿Cuánto sube?',
      opciones: [
        { id: 'c', texto: 'Unos 7,65 cm', correcta: true },
        { id: 'medio', texto: 'Unos 7,07 cm', error: 'GE-REG6', siFuera: 'Partir el lado del cuadrado en dos está bien para empezar: 7,07 cm es medio lado. Pero ese tramo se queda en la cuerda, y el lado nuevo sube hasta el arco.' },
        { id: 'flecha', texto: 'Unos 2,93 cm', error: 'GE-REG9', siFuera: 'Ver el tramo que va del medio del lado hasta el arco está bien: mide 10 − 7,07. Pero el lado nuevo no es ese tramo, sino la hipotenusa que lo junta con medio lado.' },
        { id: 'arco', texto: 'Unos 7,85 cm', error: 'GE-REG7', siFuera: 'Partir el arco en dos está bien pensado: 7,85 cm es medio cuarto del borde. Pero el lado es recto y corta camino: siempre mide un poco menos que su arco.' },
      ],
      dibujo: figO(figPlato()),
      revelar: figO(figPlato({ zoom: true, ap: '≈ 7,65 cm', apo: true, alt: 'El mismo plato: con la apotema OM y la flecha MP, el lado AP del octógono mide unos 7,65 cm.' })),
      coincide: 'Coincide: AP es la hipotenusa de medio lado, 7,07 cm, y la flecha, 2,93 cm: unos 7,65 cm.',
      noCoincide: 'Revisemos: AP es la hipotenusa del triángulo con medio lado, 7,07 cm, y la flecha, 10 − 7,07 = 2,93 cm. Da unos 7,65 cm.',
    },
    mira: {
      haz: ['Mide OM y AM', 'Mide la flecha MP', 'Mira el triángulo AMP', 'Escríbelo para todo n'],
      pieza: GO,
      datos: figPlato({ zoom: true, apo: true, desde: 1, desde2: 2, rot: {}, alt: 'El cuadrado inscrito en el plato de 10 cm: la apotema OM, la flecha MP y el triángulo AMP, recto en M, cuya hipotenusa es el lado del octógono.' }),
      voz: 'El lado nuevo es la hipotenusa de un triángulo chico.',
      pasos: [
        { estado: { corte: 0 }, texto: 'P está en el medio del arco AB. La recta que va del centro O a P corta el lado AB justo en su punto medio M.' },
        { estado: { corte: 1 }, texto: 'OM es la apotema del cuadrado, y AM es medio lado: los dos miden unos 7,07 cm.' },
        { estado: { corte: 2 }, texto: 'De M al arco queda la flecha MP, que es el radio menos la apotema:', ecuacion: junto('MP = 10 − 7,07 = 2,93') },
        { estado: { corte: 2 }, texto: 'El triángulo AMP es recto en M, y AP es su hipotenusa: es el lado del octógono.', ecuacion: junto(['AP² = 7,07² + 2,93² ≈ 58,57', FL, 'AP ≈ 7,65']) },
        { estado: { corte: 2 }, texto: 'En general, medio lado al cuadrado es R² menos aₙ². Al sumar el cuadrado de la flecha, aₙ² se cancela y queda la regla:', ecuacion: junto([sup2(sub('ℓ', '2n')), ' = 2', sup2('R'), ' − 2R · ', sub('a', 'n')]) },
      ],
    },
    regla: {
      texto: 'Para pasar de n a 2n lados, se marca el punto medio P de cada arco. El lado nuevo AP es la hipotenusa de un triángulo rectángulo con catetos medio lado viejo y la flecha, el radio menos la apotema vieja. Con Pitágoras, su cuadrado es 2R² menos 2R por aₙ. Del cuadrado sale el octógono; del hexágono, el dodecágono.',
      ecuacion: [junto([sup2(sub('ℓ', '2n')), ' = 2', sup2(dO('R')), ' − 2', dO('R'), ' · ', dI('aₙ')]), RL, junto([sub('ℓ', '8'), ' = R√(2 − √2)']), RL, junto([sub('ℓ', '12'), ' = R√(2 − √3)'])],
      condicion: 'los dos polígonos son regulares y están inscritos en la misma circunferencia de radio R, y aₙ es la apotema del de n lados. Con la apotema del polígono nuevo, o con otro radio, la cuenta no da.',
      voz: 'Del lado viejo al nuevo: medio lado, flecha y Pitágoras.',
      dibujo: figO(figReloj(30, { apo: true, flecha: true, rot: { OA: 'R', OM: 'aₙ' }, alt: 'Un reloj: el lado AB del hexágono, su apotema OM, el radio OA, la flecha de M al borde y los dos lados nuevos AP y PB.' })),
    },
    mundo: MUNDO_2N,
    resuelve: { pieza: GO, generar: resuelve2n },
    ahoraTu: {
      pieza: GO,
      voz: 'Saca la apotema del polígono de n lados y reemplázala en la regla.',
      generar(s) { return conCuatro([caso8, caso12, caso2n, casoFlecha, casoPer12][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Idea 5: la razón áurea del pentágono =======================
  // Objeto de la primera pantalla: una wincha de 100 cm con una marca P (escena «regular», tipo «wincha»; dibujo de
  // prueba). La predicción usa un parche de una pelota de fútbol (tipo «pelota»).
  // Cambia: dónde está la marca P. · Permanece: la wincha de 100 cm. · Progresa: total ÷ mayor frente a mayor ÷ menor.
  // · Se reserva: el pentágono (la predicción y Mira). · Debe verse: hay un solo corte en que las dos razones coinciden.
  const PHI = (1 + Math.sqrt(5)) / 2, AUR = (Math.sqrt(5) - 1) / 2;
  // figWincha(x, o): la wincha AB de 100 cm y la marca P a x cm de A; AP (naranja) es la parte mayor si x ≥ 50.
  function figWincha(x, o = {}) {
    const P = x / 10, mayorA = x >= 50;
    const pts = { A: [0, 0], B: [10, 0], P: [P, 0] };
    const segs = [['A', 'P', { color: mayorA ? 'o' : 'i', grosor: 'variable' }], ['P', 'B', { color: mayorA ? 'i' : 'o', grosor: 'variable' }]];
    const lados = o.rot === false ? [] : [lado('A', 'P', o.ap || `${f(x)} cm`, { ref: [P / 2, 5], color: mayorA ? 'o' : 'i', dist: 14 }), lado('P', 'B', o.pb || `${f(100 - x)} cm`, { ref: [(P + 10) / 2, 5], color: mayorA ? 'i' : 'o', dist: 14 })];
    return fg({ pts, segs, lados, obj: { tipo: 'wincha', cinta: ['A', 'B'] }, ver: { A: { lado: 90 }, B: { lado: 90 }, P: { lado: 90 } }, fijas: ['A', 'B', 'P'],
      vista: { x: [-3.4, 10.8], y: [-2.6, 2.2] }, alto: 160,
      alt: o.alt || `Una wincha de 100 cm, de A a B, con una marca P a ${f(x)} cm de A: la parte AP y la parte PB.` });
  }
  const razones = x => { const M = Math.max(x, 100 - x), m = Math.min(x, 100 - x); return { tm: 100 / M, mm: M / m }; };
  const X_GRILLA = Array.from({ length: 81 }, (_, k) => 50 + 0.5 * k);
  const DIF_MIN = Math.min(...X_GRILLA.map(x => { const q = razones(x); return Math.abs(q.tm - q.mm); }));
  function lecturaWin(v) {
    const q = razones(v.x);
    return [`100 ÷ `, dO(f(v.x)), ig(q.tm), f(q.tm), ' y ', dO(f(v.x)), ' ÷ ', dI(f(100 - v.x)), ig(q.mm), f(q.mm)];
  }
  // El pentágono regular ABCDE (A arriba) con lo que pida o: diagonales, el cruce P de AC y BE, rótulos y la pelota.
  function figPenta(o = {}) {
    const V = vert(5, o.pelota ? 2.7 : 2.2), L = 'ABCDE', pts = {};
    for (let k = 0; k < 5; k++) pts[L[k]] = V[(2 + k) % 5];
    const segs = [...L].map((x, k) => [x, L[(k + 1) % 5], { grosor: 'contorno' }]), lados = [], angs = [];
    const diags = o.diags || [];
    for (const dg of diags) segs.push([dg[0], dg[1], Object.assign({ grosor: dg === 'AC' ? 'variable' : 'fino' }, dg === 'AC' && o.dAC ? { desde: o.dAC } : {}, dg === 'BE' && o.dBE !== undefined ? { desde: o.dBE } : {})]);
    if (o.cruce) {
      const A = pts.A, Cc = pts.C, B = pts.B, E = pts.E, den = (A[0] - Cc[0]) * (B[1] - E[1]) - (A[1] - Cc[1]) * (B[0] - E[0]);
      const t = ((A[0] - B[0]) * (B[1] - E[1]) - (A[1] - B[1]) * (B[0] - E[0])) / den;
      pts.P = [A[0] + t * (Cc[0] - A[0]), A[1] + t * (Cc[1] - A[1])];
    }
    if (o.l) lados.push(lado('C', 'D', o.l, { ref: 'A', dist: 6 }));
    if (o.d) lados.push(o.dBEr ? lado('B', 'E', o.d, { ref: 'D', dist: 4, en: 0.5 }) : lado('A', 'C', o.d, { ref: 'B', dist: 6, en: 0.4 }));
    for (const a of o.angs || []) angs.push(Object.assign({ color: 'h', radio: 18 }, a));
    const letra = { P: o.cruce ? 'P' : null };
    const verP = o.cruce && o.dBE !== undefined ? { desde: o.dBE } : {};
    const obj = o.pelota ? { tipo: 'pelota', borde: ['A', 'B', 'C', 'D', 'E'], redondo: { centro: [0, 0.25], r: 5.3 } } : undefined;
    return fg({ pts, letra, segs, lados, angs, obj, ver: { A: { lado: 90 }, P: Object.assign({ lado: 320 }, verP) }, fijas: ['A', 'P'],
      vista: o.pelota ? { x: [-5.6, 5.6], y: [-5.3, 5.8] } : { x: [-2.7, 2.7], y: [-2.3, 2.75] }, alto: o.alto || (o.pelota ? 320 : 240),
      alt: o.alt || 'Un pentágono regular ABCDE.' });
  }

  // Datos de la idea 5.
  const D_AUR = ['Sección áurea: P parte AB de modo que ', junto([frac('AB', 'AP'), ' = ', frac('AP', 'PB')]), ', con AP la parte mayor.'];
  const D_AP = ['Parte mayor: ', junto(['AP = AB · ', frac('√5 − 1', '2')])];
  const D_PHI = ['Razón áurea: ', junto(['φ = ', frac('1 + √5', '2'), ' ≈ 1,618'])];
  const D_PEN = ['Pentágono regular: ', junto(['d = φ · ℓ'])];
  const D_DEC = ['Decágono regular inscrito: ', junto([sub('ℓ', '10'), ' = R(√5 − 1)/2'])];
  const D_R5 = '√5 ≈ 2,236';

  // Los 15 ejemplos (cuentas.js, idea 5): ≈ 6,18 cm; ≈ 9,71 cm; ≈ 7,42 cm; no (1,625 y 1,6); ≈ 6,18 cm; ≈ 7,64 cm;
  // ≈ 6,47 cm; ≈ 6,18 cm; ≈ 32,36 cm; ≈ 2,618; 4 cm (B); 2 cm (E); ≈ 11,76 cm (A); ≈ 16,18 cm (D); √5 − 1 (C).
  const EJ5 = [];
  EJ5.push({ nivel: 1, titulo: 'La parte mayor de 10 cm',
    figura: figO(figWincha(61.8, { rot: false, alt: 'Un segmento AB partido por P en una parte mayor AP y una menor PB.' })),
    enunciado: 'Un listón AB de 10 cm se parte en sección áurea con un punto P. ¿Cuánto mide la parte mayor AP?',
    datos: [D_AUR, D_AP, D_R5],
    solucion: [{ texto: 'La parte mayor es el total por (√5 − 1) ÷ 2:', ecuacion: junto(['AP = 10 · ', frac('√5 − 1', '2'), ' = 5(√5 − 1) ≈ ', dF('6,18 cm')]) }],
    respuesta: [junto('AP ≈ '), dF('6,18 cm')] });
  EJ5.push({ nivel: 1, titulo: 'La diagonal del pentágono',
    enunciado: 'Un pentágono regular tiene lado 6 cm. ¿Cuánto mide su diagonal?',
    datos: [D_PEN, D_PHI],
    solucion: [{ texto: 'La diagonal es φ veces el lado:', ecuacion: junto(['d = 6 · (1 + √5) ÷ 2 = 3(1 + √5) ≈ ', dF('9,71 cm')]) }],
    respuesta: [junto('d ≈ '), dF('9,71 cm')] });
  EJ5.push({ nivel: 1, titulo: 'El lado del decágono',
    enunciado: 'Un decágono regular está inscrito en una circunferencia de 12 cm de radio. ¿Cuánto mide su lado?',
    datos: [D_AUR, D_AP, 'El lado del decágono regular inscrito es la parte mayor de su radio partido en sección áurea.', D_R5],
    solucion: [{ texto: 'El lado del decágono es la parte mayor del radio partido en sección áurea:', ecuacion: junto(['ℓ₁₀ = 12 · ', frac('√5 − 1', '2'), ' = 6(√5 − 1) ≈ ', dF('7,42 cm')]) }],
    respuesta: [junto('ℓ₁₀ ≈ '), dF('7,42 cm')] });
  EJ5.push({ nivel: 1, titulo: '¿Es un corte áureo?',
    enunciado: 'Una varilla de 13 cm se corta en dos partes de 8 cm y 5 cm. ¿Es un corte en sección áurea?',
    datos: [D_AUR],
    solucion: [{ texto: 'Se comparan las dos razones:', ecuacion: junto(['13 ÷ 8 = 1,625', Y, '8 ÷ 5 = 1,6']) },
      { texto: 'Están muy cerca, pero no son iguales: es casi áureo, no exactamente.' }],
    respuesta: [dF('No exactamente'), ': 1,625 y 1,6 casi coinciden.'] });
  EJ5.push({ nivel: 1, titulo: 'El lado desde la diagonal',
    enunciado: 'La diagonal de un pentágono regular mide 10 cm. ¿Cuánto mide su lado?',
    datos: [D_PEN, D_PHI, 'Al dividir entre φ se multiplica por (√5 − 1) ÷ 2, unos 0,618.'],
    solucion: [{ texto: 'Se despeja el lado: es la diagonal entre φ.', ecuacion: junto(['ℓ = 10 ÷ φ = 10 · 0,618 ≈ ', dF('6,18 cm')]) }],
    respuesta: [junto('ℓ ≈ '), dF('6,18 cm')] });

  EJ5.push({ nivel: 2, titulo: 'La parte menor',
    enunciado: 'Un segmento AB de 20 cm se parte en sección áurea con un punto P, y AP es la parte mayor. ¿Cuánto mide la parte menor PB?',
    datos: [D_AUR, D_AP, D_R5],
    solucion: [{ texto: 'Primero la parte mayor:', ecuacion: junto(['AP = 20 · ', frac('√5 − 1', '2'), ' = 10(√5 − 1) ≈ 12,36']) },
      { texto: 'La menor es lo que queda:', ecuacion: junto(['PB = 20 − 12,36 = ', dF('7,64 cm')]) }],
    respuesta: [junto('PB ≈ '), dF('7,64 cm')] });
  EJ5.push({ nivel: 2, titulo: 'El radio desde el decágono',
    enunciado: 'Un decágono regular inscrito tiene lado 4 cm. ¿Cuánto mide el radio de la circunferencia?',
    datos: [D_DEC, D_PHI, '(√5 − 1) ÷ 2 y φ son inversos: su producto es 1.'],
    solucion: [{ texto: 'Se despeja R. Dividir entre (√5 − 1) ÷ 2 es lo mismo que multiplicar por φ:', ecuacion: junto(['R = 4 · φ = 2(1 + √5) ≈ ', dF('6,47 cm')]) }],
    respuesta: [junto('R ≈ '), dF('6,47 cm')] });
  EJ5.push({ nivel: 2, titulo: 'Un tramo de la estrella',
    figura: figO(figPenta({ diags: ['AC', 'BE'], cruce: true, alt: 'Un pentágono regular ABCDE con las diagonales AC y BE, que se cruzan en P.' })),
    enunciado: 'En un pentágono regular ABCDE de lado 10 cm, las diagonales AC y BE se cortan en P, y PC mide lo mismo que el lado. ¿Cuánto mide AP?',
    datos: [D_PEN, D_PHI],
    solucion: [{ texto: 'Primero la diagonal AC:', ecuacion: junto('AC = 10 · 1,618 = 16,18') },
      { texto: 'AP es lo que le queda a la diagonal después de PC, que es un lado:', ecuacion: junto(['AP = 16,18 − 10 = ', dF('6,18 cm')]) }],
    respuesta: [junto('AP ≈ '), dF('6,18 cm')] });
  EJ5.push({ nivel: 2, titulo: 'Hilo para una estrella',
    enunciado: 'Se borda una estrella con las cinco diagonales de un pentágono regular de 4 cm de lado. ¿Cuánto hilo se usa en las cinco diagonales?',
    datos: [D_PEN, D_PHI],
    solucion: [{ texto: 'Cada diagonal es φ veces el lado:', ecuacion: junto('d = 4 · 1,618 = 6,472') },
      { texto: 'Son cinco diagonales:', ecuacion: junto(['5 · 6,472 = ', dF('32,36 cm')]) }],
    respuesta: [junto('Unos '), dF('32,36 cm')] });
  EJ5.push({ nivel: 2, titulo: 'El cuadrado de la razón',
    enunciado: 'En un pentágono regular, ¿cuántas veces cabe el cuadrado del lado en el cuadrado de la diagonal?',
    datos: [D_PEN, D_PHI, ['Cuadrado de un binomio: ', junto('(1 + √5)² = 6 + 2√5')]],
    solucion: [{ texto: 'd² ÷ ℓ² es φ², y se calcula con el binomio:', ecuacion: junto('φ² = (6 + 2√5) ÷ 4 = (3 + √5) ÷ 2') },
      { texto: 'Su valor, que es justo φ + 1:', ecuacion: junto(['(3 + 2,236) ÷ 2 = ', dF('2,618')]) }],
    respuesta: [dF('φ² ≈ 2,618'), ', que es φ + 1'] });

  // Nivel 3 (letras de la correcta: B, E, A, D, C).
  EJ5.push({ nivel: 3, titulo: 'El radio de un decágono',
    enunciado: 'El lado de un decágono regular inscrito mide 2(√5 − 1) cm. ¿Cuánto mide el radio de la circunferencia?',
    alternativas: ['2 cm', '4 cm', '(√5 − 1) cm', '8 cm', '2(1 + √5) cm'],
    datos: [D_DEC],
    solucion: [{ texto: 'Se iguala con la regla del decágono:', ecuacion: junto(['R · ', frac('√5 − 1', '2'), ' = 2(√5 − 1)', FL, 'R ÷ 2 = 2', FL, 'R = ', dF('4 cm')]) },
      { texto: '2 cm olvida multiplicar por 2; (√5 − 1) cm es la mitad del lado; 8 cm multiplica por 2 dos veces; 2(1 + √5) cm multiplica el lado por φ dos veces.' }],
    respuesta: [junto('R = '), dF('4 cm')] });
  EJ5.push({ nivel: 3, titulo: 'El lado desde la diagonal',
    enunciado: 'La diagonal de un pentágono regular mide (1 + √5) cm. ¿Cuánto mide su lado?',
    alternativas: ['(1 + √5) ÷ 2 cm', '1 cm', '(3 + √5) cm', '√5 cm', '2 cm'],
    datos: [D_PEN, D_PHI],
    solucion: [{ texto: 'La diagonal es φ veces el lado; se despeja el lado:', ecuacion: junto(['ℓ = d ÷ φ = (1 + √5) · ', frac('2', '1 + √5'), ' = ', dF('2 cm')]) },
      { texto: '(1 + √5) ÷ 2 cm divide entre 2 en vez de entre φ; 1 cm divide dos veces; (3 + √5) cm multiplica por φ en vez de dividir; √5 cm quita el 1.' }],
    respuesta: [junto('ℓ = '), dF('2 cm')] });
  EJ5.push({ nivel: 3, titulo: 'Pentágono, hexágono y decágono',
    enunciado: 'En una circunferencia de 10 cm de radio se inscriben un hexágono, un decágono y un pentágono regulares. ¿Cuánto mide el lado del pentágono?',
    alternativas: ['≈ 11,76 cm', '≈ 16,18 cm', '≈ 6,18 cm', '≈ 12,36 cm', '≈ 7,64 cm'],
    datos: [D_DEC, ['Lado del pentágono inscrito: ', junto([sup2(sub('ℓ', '5')), ' = ', sup2(sub('ℓ', '6')), ' + ', sup2(sub('ℓ', '10'))])], 'El lado del hexágono inscrito es el radio.', D_R5],
    solucion: [{ texto: 'El lado del hexágono es 10 cm, y el del decágono, la parte mayor del radio:', ecuacion: junto('ℓ₁₀ = 5(√5 − 1) ≈ 6,18') },
      { texto: 'Con la relación de Euclides:', ecuacion: junto(['ℓ₅² = 100 + 6,18² = 138,1924', FL, 'ℓ₅ ≈ ', dF('11,76 cm')]) },
      { texto: '16,18 cm suma los lados sin elevar; 6,18 cm es el decágono; 12,36 cm es el doble del decágono; 7,64 cm es la parte menor del radio.' }],
    respuesta: [junto('ℓ₅ ≈ '), dF('11,76 cm')] });
  EJ5.push({ nivel: 3, titulo: 'El triángulo áureo',
    figura: figO(trianguloAureo()),
    enunciado: 'Un triángulo isósceles tiene ángulos de 36°, 72° y 72°, y su base, frente al ángulo de 36°, mide 10 cm. Es el que forman dos diagonales y un lado del pentágono regular. ¿Cuánto mide cada lado igual?',
    alternativas: ['10 cm', '≈ 6,18 cm', '20 cm', '≈ 16,18 cm', '≈ 26,18 cm'],
    datos: [D_PEN, D_PHI],
    solucion: [{ texto: 'En el pentágono, ese triángulo tiene por base un lado y por lados iguales dos diagonales. Cada lado igual es una diagonal:', ecuacion: junto(['d = 10 · 1,618 = ', dF('16,18 cm')]) },
      { texto: '10 cm lo cree equilátero; 6,18 cm divide entre φ; 20 cm toma dos bases; 26,18 cm suma la base y la diagonal.' }],
    respuesta: [junto('d ≈ '), dF('16,18 cm')] });
  EJ5.push({ nivel: 3, titulo: 'La ecuación del corte',
    enunciado: 'P parte un segmento AB de 2 cm en sección áurea, con AP = x la parte mayor. Entonces x² = 2(2 − x). ¿Cuánto vale x?',
    alternativas: ['1 + √5', '1', '√5 − 1', '2√5 − 2', '√5'],
    datos: [D_AUR, ['Fórmula general: si x² + bx + c = 0, ', junto(['x = ', frac('−b ± √(b² − 4c)', '2')])]],
    solucion: [{ texto: 'Se pasa todo a un lado:', ecuacion: junto('x² + 2x − 4 = 0') },
      { texto: 'Con la fórmula general, con b igual a 2 y c igual a −4, se queda la raíz positiva:', ecuacion: junto(['x = (−2 + √20) ÷ 2 = ', dF('√5 − 1')]) },
      { texto: '1 + √5 cambia el signo de b; 1 es la mitad de AB; 2√5 − 2 olvida dividir entre 2; √5 olvida restar 1.' }],
    respuesta: [junto('x = '), dF('√5 − 1'), ' ≈ 1,24 cm'] });

  // El triángulo 36°–72°–72° (sin medidas a escala de la respuesta: la base con su rótulo y los lados iguales con «?»).
  function trianguloAureo() {
    const b = 2.4, h = b / 2 * Math.tan(rad(72));
    return fg({ pts: { A: [0, h], B: [-b / 2, 0], C: [b / 2, 0] }, segs: [['A', 'B', { grosor: 'contorno', marcas: 1 }], ['A', 'C', { grosor: 'contorno', marcas: 1 }], ['B', 'C', { grosor: 'contorno' }]],
      lados: [lado('B', 'C', '10 cm', { ref: 'A' }), lado('A', 'C', '?', { ref: 'B' })], angs: [{ en: 'A', de: 'B', a: 'C', texto: '36°', color: 'h', radio: 24 }, { en: 'B', de: 'C', a: 'A', texto: '72°', color: 'h', rayita: 1 }, { en: 'C', de: 'A', a: 'B', color: 'h', rayita: 1 }],
      ver: { A: { lado: 90 }, B: { lado: 200 }, C: { lado: 340 } }, fijas: ['A', 'B', 'C'], vista: { x: [-2.6, 2.6], y: [-0.9, h + 0.7] }, alto: 320,
      alt: 'Un triángulo isósceles ABC con 36° en A y 72° en B y en C; la base BC mide 10 cm y el lado AC lleva «?».' });
  }

  const PRED5 = 'Un parche de una pelota de fútbol es un pentágono regular de 4,5 cm de lado. ¿Cuánto mide una de sus diagonales?';
  // «Así se resuelve» (tres tipos, de otras listas que «Ahora tú»): la parte menor; la diagonal desde el lado; el radio
  // desde el lado del decágono.
  function resuelveAur(s) {
    const r = azar(s + 900), t = s % 3;
    if (t === 0) {
      const AB = r.de([6, 14, 18, 30, 40]), AP = AB * AUR, PB = AB - AP;
      return {
        enunciado: `Un segmento AB de ${AB} cm se parte en sección áurea con un punto P, y AP es la parte mayor. ¿Cuánto mide la parte menor PB?`,
        datos: [D_AUR, D_AP, D_R5],
        dibujo: figO(figWincha(61.8, { rot: false, alt: 'Un segmento AB partido por P en sección áurea: la parte mayor AP y la menor PB.' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la parte menor PB.' },
          { tipo: 'datos', texto: `El segmento entero mide ${AB} cm, y el corte es áureo, con la parte mayor junto a A.` },
          { tipo: 'regla', texto: 'La parte mayor es el total por (√5 − 1) ÷ 2, unos 0,618; la menor es lo que sobra.', ecuacion: D_AP[1] },
          { tipo: 'cuentas', texto: 'Primero la mayor, después la resta:', ecuacion: junto([`AP = ${AB} · 0,618 ≈ ${f(AP)}`, FL, `PB = ${AB} − ${f(AP)} = `, dF(cm(r2(AB - r2(AP))))]) },
          { tipo: 'sentido', texto: `Compruebo: ${AB} ÷ ${f(AP)} y ${f(AP)} ÷ ${f(r2(AB - r2(AP)))} dan los dos unos 1,62. Las razones coinciden.` },
        ],
        respuesta: [junto('PB ≈ '), dF(cm(r2(AB - r2(AP))))],
      };
    }
    if (t === 1) {
      const l = r.de([3, 7, 9, 12, 15]), d = l * PHI;
      return {
        enunciado: `Un pentágono regular tiene lado ${l} cm. ¿Cuánto mide una de sus diagonales?`,
        datos: [D_PEN, D_PHI],
        dibujo: figO(figPenta({ diags: ['AC'], l: 'ℓ', d: '?', alt: 'Un pentágono regular ABCDE con su lado ℓ y la diagonal AC con «?».' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la diagonal d: une dos vértices que no son vecinos.' },
          { tipo: 'datos', texto: `El pentágono es regular y su lado mide ${l} cm.` },
          { tipo: 'regla', texto: 'En el pentágono regular, la diagonal es φ veces el lado.', ecuacion: junto(['d = φ · ℓ']) },
          { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: junto([`d = ${l} · 1,618`, ' ≈ ', dF(cm(d))]) },
          { tipo: 'sentido', texto: `La diagonal, unos ${cm(d)}, es más larga que un lado pero más corta que dos, ${2 * l} cm: es un atajo entre dos lados.` },
        ],
        respuesta: [junto('d ≈ '), dF(cm(d))],
      };
    }
    const l = r.de([3, 5, 6, 8, 10]), R = l * PHI;
    return {
      enunciado: `Un decágono regular inscrito tiene lado ${l} cm. ¿Cuánto mide el radio de la circunferencia?`,
      datos: [D_DEC, D_PHI, '(√5 − 1) ÷ 2 y φ son inversos: su producto es 1.'],
      dibujo: figO(figPol(10, 3, { sinA: true, radio2: true, alto: 300, R: '?', l: 'ℓ', circ: true, th: '36°', alt: 'Un decágono regular inscrito: su ángulo central mide 36°, el lado es ℓ y el radio lleva «?».' })),
      pasos: [
        { tipo: 'pide', texto: 'Piden el radio R de la circunferencia.' },
        { tipo: 'datos', texto: `El decágono está inscrito y su lado mide ${l} cm.` },
        { tipo: 'regla', texto: 'El lado del decágono es la parte mayor del radio partido en sección áurea.', ecuacion: D_DEC[1] },
        { tipo: 'cuentas', texto: 'Para despejar R se divide entre (√5 − 1) ÷ 2, que es lo mismo que multiplicar por φ:', ecuacion: junto([`R = ${l} · 1,618`, ' ≈ ', dF(cm(R))]) },
        { tipo: 'sentido', texto: 'El radio es la parte entera y el lado es solo la parte mayor: el radio tiene que salir más largo, y así es.' },
      ],
      respuesta: [junto('R ≈ '), dF(cm(R))],
    };
  }
  // «Ahora tú» de la idea 5. Tipos: la parte mayor; la diagonal desde el lado; el lado desde la diagonal; el lado del
  // decágono; el tramo de la estrella (examen).
  const dec = x => `≈ ${cm(x)}`;
  function casoMayor(r) {
    const AB = r.de([4, 8, 12, 16, 24, 50]), AP = AB * AUR;
    return { pregunta: `Un segmento AB de ${AB} cm se parte en sección áurea con un punto P, y AP es la parte mayor. ¿Cuánto mide AP?`,
      datos: [D_AUR, D_AP, D_R5],
      opciones: ops(AP, [
        { id: 'menor', valor: AB - AP, error: 'GE-AUR2', siFuera: `Hacer el corte áureo está bien, pero ${cm(r2(AB - AP))} es la parte menor, la que queda junto a B. La mayor es casi dos tercios del total.` },
        { id: 'phi', valor: AB * PHI, error: 'GE-AUR3', siFuera: 'Usar la razón áurea está bien, pero multiplicar por 1,618 da más que el segmento entero. Una parte se saca multiplicando por 0,618.' },
        { id: 'mitad', valor: AB / 2, error: 'GE-AUR2', siFuera: 'Cortar por la mitad deja dos partes iguales: ahí total ÷ parte da 2 y parte ÷ parte da 1. Las razones no coinciden.' },
      ], dec),
      solucion: { texto: 'La parte mayor es el total por (√5 − 1) ÷ 2.', ecuacion: junto([`AP = ${AB} · `, frac('√5 − 1', '2'), ' ≈ ', dF(cm(AP))]) } };
  }
  function casoDiag(r) {
    const l = r.de([2, 5, 8, 10, 14, 20]), d = l * PHI;
    return { pregunta: `Un pentágono regular tiene lado ${l} cm. ¿Cuánto mide una de sus diagonales?`,
      datos: [D_PEN, D_PHI],
      opciones: ops(d, [
        { id: 'doble', valor: 2 * l, error: 'GE-AUR1', siFuera: `Pensar en dos lados es natural, pero la diagonal es un atajo: une los mismos vértices en línea recta y mide menos que ${2 * l} cm.` },
        { id: 'cuad', valor: l * Math.SQRT2, error: 'GE-AUR1', siFuera: `${cm(r2(l * Math.SQRT2))} sería la diagonal de un cuadrado de ese lado. El ángulo del pentágono, 108°, es más abierto: su diagonal es más larga.` },
        { id: 'inv', valor: l * AUR, error: 'GE-AUR3', siFuera: 'Usar la razón áurea está bien, pero al revés: así sale un tramo más corto que el lado. La diagonal es más larga que el lado.' },
      ], dec),
      solucion: { texto: 'La diagonal es φ veces el lado.', ecuacion: junto([`d = ${l} · 1,618`, ' ≈ ', dF(cm(d))]) } };
  }
  function casoLadoD(r) {
    const d = r.de([5, 12, 16, 20, 30]), l = d * AUR;
    return { pregunta: `La diagonal de un pentágono regular mide ${d} cm. ¿Cuánto mide su lado?`,
      datos: [D_PEN, D_PHI, 'Al dividir entre φ se multiplica por (√5 − 1) ÷ 2, unos 0,618.'],
      opciones: ops(l, [
        { id: 'por', valor: d * PHI, error: 'GE-AUR3', siFuera: 'Usar φ está bien, pero para pasar de la diagonal al lado se divide entre φ. Multiplicar da un lado más largo que la diagonal.' },
        { id: 'mitad', valor: d / 2, error: 'GE-AUR1', siFuera: 'Pensar que la diagonal vale dos lados es natural, pero es un atajo más corto: el lado es más de la mitad de la diagonal.' },
        { id: 'menor', valor: d - d * AUR, error: 'GE-AUR2', siFuera: `${cm(r2(d - d * AUR))} es la parte menor de la diagonal partida en sección áurea. El lado es la parte mayor.` },
      ], dec),
      solucion: { texto: 'Se despeja el lado: la diagonal entre φ.', ecuacion: junto([`ℓ = ${d} · 0,618`, ' ≈ ', dF(cm(l))]) } };
  }
  function casoDec(r) {
    const R = r.de([6, 8, 10, 16, 20, 30]), l = R * AUR;
    return { pregunta: `Un decágono regular está inscrito en una circunferencia de ${R} cm de radio. ¿Cuánto mide su lado?`,
      datos: [D_AUR, D_AP, 'El lado del decágono regular inscrito es la parte mayor de su radio partido en sección áurea.', D_R5],
      opciones: ops(l, [
        { id: 'hex', valor: R, error: 'GE-REG5', siFuera: `${cm(R)}, igual al radio, es el lado del hexágono. El decágono tiene más lados: cada uno es más corto.` },
        { id: 'phi', valor: R * PHI, error: 'GE-AUR3', siFuera: 'Usar la razón áurea está bien, pero multiplicar por 1,618 da un lado más largo que el radio. El lado es la parte mayor del radio.' },
        { id: 'menor', valor: R - R * AUR, error: 'GE-AUR2', siFuera: `${cm(r2(R - R * AUR))} es la parte menor del radio. El lado del decágono es la parte mayor.` },
      ], dec),
      solucion: { texto: 'El lado del decágono es la parte mayor del radio partido en sección áurea.', ecuacion: junto([`ℓ₁₀ = ${R} · `, frac('√5 − 1', '2'), ' ≈ ', dF(cm(l))]) } };
  }
  function casoEstrella(r) {
    const l = r.de([4, 6, 8, 12, 15, 20]), d = l * PHI, ap = d - l;
    return { pregunta: `En un pentágono regular ABCDE de lado ${l} cm, las diagonales AC y BE se cortan en P, y PC mide lo mismo que el lado. ¿Cuánto mide AP?`,
      datos: [D_PEN, D_PHI],
      opciones: ops(ap, [
        { id: 'diag', valor: d, error: 'GE-AUR2', siFuera: `${cm(r2(d))} es la diagonal AC entera. AP es solo el tramo que queda después de PC.` },
        { id: 'lado', valor: l, error: 'GE-AUR2', siFuera: 'Ese es PC, que mide lo mismo que el lado. AP es el otro tramo de la diagonal, más corto.' },
        { id: 'mitad', valor: d / 2, error: 'GE-AUR1', siFuera: 'Pensar que las diagonales se cortan en su punto medio es natural, pero aquí no: el cruce parte AC en sección áurea.' },
      ], dec),
      solucion: { texto: 'La diagonal es φ veces el lado; AP es lo que le queda después de PC.', ecuacion: junto([`AC = ${l} · 1,618 ≈ ${f(d)}`, FL, `AP ≈ ${f(d)} − ${l}`, ' ≈ ', dF(cm(r2(d) - l))]) } };
  }

  // ======================= En el mundo: la tabla de cuerdas de Ptolomeo (idea 5) =======================
  // Ptolomeo, Almagesto I.10 (trad. G. J. Toomer, 1984): con el radio de 60 partes, la cuerda de 36° (el lado del
  // decágono, por Elementos XIII.9) vale 37p 4′ 55″ ≈ 37,08, y de ahí la de 72° (el lado del pentágono); desde esas cuerdas
  // arma la tabla de cuerdas para la astronomía. La regla de la idea lo explica: el lado del decágono es la parte mayor
  // del radio en sección áurea, 60 · 0,618 ≈ 37,08. Pregunta con radio 20 cm (≈ 12,36 cm). Ningún número de la Predice
  // (4,5 cm; 7,28 cm).
  const MUNDO_AUR = {
    hecho: 'Ptolomeo armó su tabla de cuerdas con el decágono',
    parrafos: [
      'Hace unos 1 900 años, en Alejandría, Claudio Ptolomeo necesitaba una tabla con el largo de la cuerda de un círculo para cada ángulo. Con ella calculaba dónde estarían el Sol, la Luna y los planetas en el cielo.',
      ['Empezó por la cuerda de 36°, que es el lado del decágono regular inscrito: la parte mayor del radio partido en sección áurea. Con un radio de 60 partes le salió:',
        { linea: junto([sub('ℓ', '10'), ' = 60 · ', frac('√5 − 1', '2'), ' ≈ 37,08']) },
        'De ahí sacó la cuerda de 72°, el lado del pentágono, y con unas pocas cuerdas más y teoremas sobre cuerdas armó las demás.'],
    ],
    figura: figO(figPol(10, 3, { sinA: true, radio2: true, alto: 300, R: 'R', l: 'cuerda', th: '36°', circ: true, alt: 'Un círculo con un decágono regular inscrito: la cuerda que abarca 36° es un lado del decágono.' })),
    pregunta: {
      texto: 'En un círculo de 20 cm de radio, ¿cuánto mide la cuerda que abarca un ángulo central de 36°?',
      opciones: [
        { id: 'c', texto: 'Unos 12,36 cm', correcta: true },
        { id: 'phi', texto: 'Unos 32,36 cm', error: 'GE-AUR3',
          siFuera: 'Usar la razón áurea está bien, pero 20 · 1,618 da una cuerda más larga que el radio, y una cuerda de 36° es corta. Se multiplica por 0,618.' },
        { id: 'menor', texto: 'Unos 7,64 cm', error: 'GE-AUR2',
          siFuera: 'Partir el radio en sección áurea está bien, pero 7,64 cm es la parte menor. La cuerda de 36° es la parte mayor.' },
        { id: 'radio', texto: '20 cm, igual al radio', error: 'GE-REG5',
          siFuera: 'Es cierto que en el hexágono la cuerda mide igual que el radio, pero esa cuerda abarca 60°. Una de 36° es más corta.' },
      ],
      porque: 'La cuerda de 36° es el lado del decágono inscrito, la parte mayor del radio: 20 · 0,618, unos 12,36 cm.',
    },
    fuente: 'Ptolomeo, Almagesto I.10 (trad. G. J. Toomer, 1984): la cuerda de 36° vale 37p 4′ 55″ con radio de 60 partes.',
  };

  const ideaAur = {
    id: 'seccion-aurea',
    titulo: 'La razón áurea del pentágono',
    pregunta: '¿Cuánto más larga que el lado es la diagonal de un pentágono regular?',
    temas: ['Sección áurea'],
    pieza: GO,
    aprendizaje: 'Un corte es áureo si el total es a la mayor como la mayor a la menor; la diagonal del pentágono regular mide φ lados.',
    actividad: 'Correr una marca por una wincha hasta que dos razones queden casi iguales.',
    // Lee: el corte de la wincha, el pentágono y qué mirar. No dice cuánto mide la diagonal (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Partir una wincha', texto: 'Una wincha de 100 cm se parte con una marca P en una parte mayor y una menor. Hay muchas maneras de partirla, pero hay un corte especial: aquel en que el total es a la parte mayor como la parte mayor es a la menor. Se llama sección áurea.',
          pieza: GO, dibujo: figO(figWincha(75)) },
        { titulo: 'El pentágono y su estrella', texto: 'En un pentágono regular, las cinco diagonales forman una estrella. Cada diagonal une dos vértices que no son vecinos y es más larga que el lado. Más adelante vas a ver qué tiene que ver la estrella con el corte de la wincha.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre la marca P. Mira las dos razones de la lectura: el total entre la parte mayor, y la parte mayor entre la menor. Busca dónde se parecen más.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GO,
      consigna: 'Una wincha de 100 cm se parte con una marca P: de un lado queda la parte mayor y del otro, la menor.',
      mision: { texto: 'Corre la marca hasta que las dos razones queden lo más parecidas.', logrado: v => { const q = razones(v.x); return Math.abs(Math.abs(q.tm - q.mm) - DIF_MIN) < 1e-12; },
        bien: 'Listo: con 62 cm y 38 cm, las dos razones rozan 1,62: la razón áurea.' },
      voz: 'Mueve la marca y compara: total entre mayor, mayor entre menor.',
      leyenda: [
        { s: 'AB', t: 'la wincha entera, de 100 cm' },
        { s: 'P', t: 'la marca que la parte' },
        { s: dO('AP'), t: 'la parte mayor' },
        { s: dI('PB'), t: 'la parte menor' },
      ],
      controles: [{ id: 'x', etiqueta: 'AP', min: 50, max: 90, paso: 0.5, inicio: 75, unidad: 'cm', decimales: 1, color: 'c-o' }],
      dibujo: v => ({ datos: figWincha(v.x), estado: {} }),
      arrastres: [{ id: 'marca', etiqueta: 'marca P', color: 'c-o',
        donde: v => enPantalla(figWincha(v.x), [v.x / 10, 0]),
        mover: (p, v) => ({ x: Math.min(90, Math.max(50, alPlano(figWincha(v.x), p)[0] * 10)) }) }],
      lectura: lecturaWin,
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['El parche tiene sus cinco lados de 4,5 cm y sus cinco ángulos iguales.', 'Cada ángulo interior del pentágono regular mide 108°.',
        'La diagonal de un cuadrado de 4,5 cm de lado mide unos 6,36 cm.', 'En un triángulo, cada lado mide menos que la suma de los otros dos.'],
      voz: 'Un atajo entre dos lados. ¿Más largo o más corto que en el cuadrado?',
      opciones: [
        { id: 'c', texto: 'Unos 7,28 cm', correcta: true },
        { id: 'doble', texto: '9 cm', error: 'GE-AUR1', siFuera: 'Pensar en dos lados es natural, pero 9 cm es el camino por el borde. La diagonal une los mismos vértices en línea recta y es más corta.' },
        { id: 'cuad', texto: 'Unos 6,36 cm', error: 'GE-AUR1', siFuera: 'Unos 6,36 cm sería la diagonal de un cuadrado de 4,5 cm. El ángulo del pentágono, 108°, es más abierto que 90°: su diagonal es más larga.' },
        { id: 'inv', texto: 'Unos 2,78 cm', error: 'GE-AUR3', siFuera: 'Buscar una razón está bien pensado, pero 2,78 cm es más corto que el lado, y una diagonal siempre es más larga que el lado del pentágono.' },
      ],
      dibujo: figO(figPenta({ pelota: true, diags: ['BE'], d: '?', dBEr: true, alt: 'Un parche pentagonal de una pelota de fútbol, ABCDE, con la diagonal BE y «?».' })),
      revelar: figO(figPenta({ pelota: true, diags: ['BE'], d: 'd', dBEr: true, alt: 'El mismo parche: la diagonal BE, d, mide unos 7,28 cm.' })),
      coincide: 'Coincide: la diagonal es φ veces el lado, 4,5 · 1,618, unos 7,28 cm.',
      noCoincide: 'Revisemos: la diagonal parte en sección áurea y es φ veces el lado: 4,5 · 1,618 ≈ 7,28 cm.',
    },
    mira: {
      haz: ['Cruza la diagonal BE', 'Compara APB con ABC', 'Mira cómo queda la diagonal', 'Mide con el lado de 4,5 cm'],
      pieza: GO,
      datos: figPenta({ alto: 300, diags: ['AC', 'BE'], cruce: true, dBE: 1, angs: [{ en: 'B', de: 'A', a: 'C', texto: '108°', radio: 10, holgura: 2, hasta: 0 }, { en: 'B', de: 'C', a: 'E', texto: '72°', desde: 1, radio: 16 }],
        alt: 'El pentágono regular ABCDE de lado 4,5 cm con las diagonales AC y BE, que se cruzan en P: el triángulo ABC tiene 36° en A y en C, y PC mide lo mismo que el lado.' }),
      voz: 'Dos triángulos con los mismos ángulos dan la razón.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada ángulo del pentágono mide 108°. El triángulo ABC es isósceles, porque AB y BC son lados, y sus otros dos ángulos son iguales:', ecuacion: junto('(180° − 108°) ÷ 2 = 36°') },
        { estado: { corte: 1 }, texto: 'La diagonal BE corta a AC en P. En el triángulo BPC, los ángulos en B y en P miden 72°: es isósceles, y PC mide lo mismo que el lado.', ecuacion: junto(['108° − 36° = 72°', FL, 'PC = BC = ℓ']) },
        { estado: { corte: 2 }, texto: 'Los triángulos APB y ABC tienen los mismos ángulos, 36°, 36° y 108°: son semejantes, y sus lados guardan la razón:', ecuacion: junto([frac('AC', 'AB'), ' = ', frac('AB', 'AP')]) },
        { estado: { corte: 2 }, texto: 'Como AB y PC miden lo mismo que el lado, P parte la diagonal en sección áurea: el total AC es a PC como PC es a AP.', ecuacion: junto([frac('AC', 'PC'), ' = ', frac('PC', 'AP')]) },
        { estado: { corte: 2 }, texto: 'Esa razón es φ. Con el lado de 4,5 cm, la diagonal mide:', ecuacion: junto(['d = 4,5 · ', frac('1 + √5', '2'), ' ≈ 7,28']) },
      ],
    },
    regla: {
      texto: 'P parte AB en sección áurea si el total es a la parte mayor AP como AP es a la menor PB. Así, AP es unos 0,618 del total, y el total, φ veces AP, con φ ≈ 1,618. En el pentágono regular, la diagonal es φ veces el lado; el lado del decágono inscrito es la parte mayor del radio.',
      ecuacion: [junto([frac('AB', dO('AP')), ' = ', frac(dO('AP'), dI('PB'))]), RL, junto([dO('AP'), ' = AB · ', frac('√5 − 1', '2')]), RL, junto(['d = φ · ℓ']), RL, junto([sub('ℓ', '10'), ' = ', dO('R'), ' · ', frac('√5 − 1', '2')])],
      condicion: 'P está dentro del segmento y AP es la parte mayor; el pentágono y el decágono son regulares, y el decágono está inscrito en la circunferencia de radio R. Si el corte queda al revés, la parte mayor es PB.',
      voz: 'φ no es una medida: es una razón. Úsala con su lado.',
      dibujo: figO(figWincha(61.8, { ap: 'AP', pb: 'PB', alt: 'Un segmento AB partido por P en sección áurea: la parte mayor AP y la menor PB.' })),
    },
    mundo: MUNDO_AUR,
    resuelve: { pieza: GO, generar: resuelveAur },
    ahoraTu: {
      pieza: GO,
      voz: 'Decide qué parte piden: la mayor sale con 0,618; el todo, con 1,618.',
      generar(s) { return conCuatro([casoMayor, casoDiag, casoLadoD, casoDec, casoEstrella][s % 5], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas =======================
  // Mesa 1 (idea 4), más rica que su idea: n llega a 24 y el radio se arrastra. La lectura da el lado, la apotema y el
  // perímetro entre el diámetro, que se acerca a π sin alcanzarlo (lo que buscaba Liu Hui).
  const regLibre = (n, R) => figPol(n, R, { radios: n <= 12 ? 'todos' : undefined, sinA: n > 16, recto: false, circ: true,
    vista: { x: [-4.5, 4.5], y: [-4.5, 4.5] }, alt: `Un polígono regular de ${n} lados con radio ${f(R, 1)}, inscrito en su circunferencia.` });
  // Mesa «Cuatro objetos y su centro» (Mesa 7, 22 dic 2026; docs/3d.md): radio, apotema y lado en cuatro objetos que se
  // mueven solos. Todo sale de nucleo/poligonos3d.js (pieza geo-poligonos-3d). k solo cambia las losetas.
  const e3 = v => poligonos3d().escena(v);
  const igual3 = (p, q) => p.caso === q.caso && p.n === q.n && casi(p.l, q.l);
  const mesaObjetos3d = {
    id: 'poligonos-3d', titulo: 'Cuatro objetos y su centro', pieza: 'geo-poligonos-3d',
    consigna: 'Elige un objeto y cambia sus lados. Mira cuándo manda el radio y cuándo la apotema. Las losetas se cambian con k.',
    controles: [
      { id: 'caso', etiqueta: 'Objeto', opciones: [{ valor: 'lapiz', texto: 'Lápiz' }, { valor: 'tuerca', texto: 'Tuerca y llave' }, { valor: 'glorieta', texto: 'Glorieta' }, { valor: 'losetas', texto: 'Losetas' }], inicio: 'lapiz' },
      { id: 'n', etiqueta: 'n', min: 3, max: 8, paso: 1, inicio: 6, unidad: 'lados', decimales: 0 },
      { id: 'l', etiqueta: 'ℓ', min: 1, max: 3, paso: 0.5, inicio: 2, unidad: '', decimales: 1 },
      { id: 'k', etiqueta: 'k', min: 3, max: 6, paso: 1, inicio: 3, unidad: 'losetas', decimales: 0 },
      { id: 't', etiqueta: 'avance', min: 0, max: 1, paso: 0.02, inicio: 0, unidad: '', decimales: 2, auto: { velocidad: 0.14, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: e3(v).datos, estado: {} }),
    lectura: v => {
      const r = e3(v);
      if (r.caso === 'lapiz') return [`Centro a ${f(r.altura)} cm del papel: entre `, dI('a'), ' y ', dO('R')];
      if (r.caso === 'tuerca') return r.par ? ['La llave abre 2 · ', dI('a'), ig(2 * r.a), cm(2 * r.a)] : [`Con ${r.n} lados no hay caras paralelas: la llave se sale`];
      if (r.caso === 'glorieta') return [`Hasta el centro: ${m_(r.distancia)}. Piso`, ig(r.area), m2(r.area)];
      if (!r.cabe) return [`${r.k} · ${gr(r.interior)} pasa de 360°: solo caben ${r.puestas}`];
      return r.cierra ? [`${r.k} · ${gr(r.interior)} = ${gr(r.suma)}: ${r.cerrado ? `nace un ${r.poliedro}` : `hueco de ${gr(r.hueco)}`}`] : [`${r.k} · ${gr(r.interior)} = 360°: encajan sin hueco`];
    },
    invitaciones: [
      { texto: 'Con el lápiz, pausa cuando su centro esté a un radio del papel.',
        // Vale desde que la lectura ya muestra el radio (mismo redondeo): con «avance» en 0,48 decía «2 cm» y no se cumplía.
        logrado: v => v.caso === 'lapiz' && f(e3(v).altura) === f(e3(v).R),
        bien: 'Está parado sobre una arista: el centro queda a un radio, lo más alto que llega.',
        pista: 'Pausa y lleva «avance» a 0,5: ahí el lápiz se apoya en una sola arista.' },
      { texto: 'Con igual ℓ, guarda dos lápices: uno que suba y baje mucho, y otro poco.',
        logrado: (v, gs) => { const h = q => e3(q).R - e3(q).a; return v.caso === 'lapiz' && gs.some(q => igual3(q, v)) && gs.some(q => q.caso === 'lapiz' && casi(q.l, v.l) && Math.max(h(q), h(v)) >= 2 * Math.min(h(q), h(v))); },
        bien: 'Con más lados, el radio y la apotema se parecen más: por eso rueda más parejo.',
        pista: 'Deja ℓ como está, guarda uno de pocos lados y otro de muchos.' },
      { texto: 'Consigue una tuerca que la llave no pueda apretar.',
        logrado: v => v.caso === 'tuerca' && v.n % 2 === 1,
        bien: 'Con un número impar de lados, frente a cada cara hay una esquina, no otra cara.',
        pista: 'La llave necesita dos caras paralelas, una frente a la otra.' },
      { texto: 'Arma una glorieta con un piso de más de 40 m².',
        logrado: v => v.caso === 'glorieta' && e3(v).area > 40,
        bien: 'Son n triángulos de base ℓ y altura a: crecen los tres a la vez.',
        pista: 'Más lados y lados más largos: las dos cosas alejan el borde del centro.' },
      { texto: 'Rodea un punto con losetas sin dejar hueco.',
        logrado: v => v.caso === 'losetas' && e3(v).cabe && !e3(v).cierra,
        bien: 'Sus ángulos interiores suman 360°: cubren el piso y no se pueden doblar.',
        pista: 'Los ángulos que se juntan en el punto tienen que sumar una vuelta.' },
      { texto: 'Haz que las losetas dobladas cierren la esquina de un poliedro.',
        logrado: v => v.caso === 'losetas' && e3(v).cerrado,
        bien: 'El hueco permite doblar: sin hueco no hay esquina. Las líneas completan el poliedro.',
        pista: 'Deja un hueco en el piso y lleva el avance hasta 1.' },
    ],
  };
  const pSobreD = n => n * ladoDe(n, 1) / 2;
  const DIST_PI = (() => { let m = Infinity; for (let n = 3; n <= 24; n++) m = Math.min(m, Math.abs(pSobreD(n) - Math.PI)); return m; })();
  const mesaPoligono = {
    id: 'poligono-libre', titulo: 'Polígono que se vuelve círculo', pieza: GO,
    consigna: 'Sube los lados hasta 24 y arrastra un vértice para cambiar el radio. Mira el perímetro entre el diámetro.',
    controles: [
      { id: 'n', etiqueta: 'lados', min: 3, max: 24, paso: 1, inicio: 6, unidad: '', decimales: 0 },
      { id: 'R', etiqueta: 'R', min: 2, max: 4, paso: 0.5, inicio: 3, unidad: '', decimales: 1, color: 'c-o' },
    ],
    dibujo: v => ({ datos: regLibre(v.n, v.R), estado: {} }),
    arrastres: [{ id: 'vertice-radio', etiqueta: 'vértice del radio', color: 'c-o',
      donde: v => enPantalla(regLibre(v.n, v.R), vert(v.n, v.R)[0]),
      mover: (q, v) => { const z = alPlano(regLibre(v.n, v.R), q); return { R: Math.hypot(z[0], z[1]) }; } }],
    lectura: v => ['ℓ', ig(ladoDe(v.n, v.R)), f(ladoDe(v.n, v.R)), '; ', dI('a'), ig(apoDe(v.n, v.R)), f(apoDe(v.n, v.R)), '; perímetro ÷ diámetro', ig(pSobreD(v.n)), f(pSobreD(v.n), 3)],
    invitaciones: [
      { texto: 'Acerca lo más posible el perímetro entre el diámetro a π.',
        logrado: v => Math.abs(Math.abs(pSobreD(v.n) - Math.PI) - DIST_PI) < 1e-12,
        bien: 'Con 24 lados, 3,133. Más lados acercan, pero ningún polígono llega a π.' },
      { texto: 'Haz que el lado mida justo el doble de la apotema.',
        logrado: v => Math.abs(ladoDe(v.n, v.R) - 2 * apoDe(v.n, v.R)) < 1e-9,
        bien: 'El cuadrado: su ángulo central es recto. ¿Por qué solo él?' },
      { texto: 'Consigue una apotema que mida justo la mitad del radio.',
        logrado: v => Math.abs(apoDe(v.n, v.R) - v.R / 2) < 1e-9,
        bien: 'El triángulo equilátero: O parte su altura en 2 a 1, como el baricentro.' },
      { texto: 'Haz que la apotema pase del 99 % del radio.',
        logrado: v => apoDe(v.n, v.R) > 0.99 * v.R,
        bien: 'El polígono casi se pega a la circunferencia: radio y apotema casi se juntan.' },
      { texto: 'Guarda dos polígonos con los mismos lados y distinto radio; compara el perímetro entre el diámetro.',
        logrado: (v, guardados) => guardados.some(g => guardados.some(h => g.n === h.n && g.R !== h.R)),
        bien: 'Mismos lados, misma razón: el tamaño cambia, la forma no.' },
    ],
  };
  // Mesa 2 (idea 3): además de elegir el polígono, el radio se arrastra; la lectura da la fórmula y su valor.
  const insLibre = (n, R) => figPol(n, R, { circ: true, recto: false, vista: { x: [-4.5, 4.5], y: [-4.5, 4.5] }, alt: `Un ${FORMA[n]} regular inscrito en una circunferencia de radio ${f(R, 1)}, con su radio, su apotema y su lado.` });
  const mesaInscritos = {
    id: 'inscritos-con-radio', titulo: 'Inscritos con radio libre', pieza: GO,
    consigna: 'Elige el polígono y arrastra un vértice para cambiar R. Compara el lado y la apotema con R.',
    controles: [
      { id: 'n', etiqueta: 'polígono', opciones: [{ valor: 3, texto: 'triángulo' }, { valor: 4, texto: 'cuadrado' }, { valor: 6, texto: 'hexágono' }] },
      { id: 'R', etiqueta: 'R', min: 2, max: 4, paso: 0.5, inicio: 2.5, unidad: '', decimales: 1, color: 'c-o' },
    ],
    dibujo: v => ({ datos: insLibre(v.n, v.R), estado: {} }),
    arrastres: [{ id: 'vertice-radio', etiqueta: 'vértice del radio', color: 'c-o',
      donde: v => enPantalla(insLibre(v.n, v.R), vert(v.n, v.R)[0]),
      mover: (q, v) => { const z = alPlano(insLibre(v.n, v.R), q); return { R: Math.hypot(z[0], z[1]) }; } }],
    lectura: v => [`ℓ = ${NOT[v.n].ln}`, ig(ladoDe(v.n, v.R)), f(ladoDe(v.n, v.R)), '; ', dI('a'), ` = ${NOT[v.n].an}`, ig(apoDe(v.n, v.R)), f(apoDe(v.n, v.R))],
    invitaciones: [
      { texto: 'Consigue un lado que mida exactamente 4.',
        logrado: v => Math.abs(ladoDe(v.n, v.R) - 4) < 1e-9,
        bien: 'Solo el hexágono: su lado es el radio. Los otros llevan raíz.' },
      { texto: 'Consigue una apotema que mida justo 2.',
        logrado: v => Math.abs(apoDe(v.n, v.R) - 2) < 1e-9,
        bien: 'Triángulo con R = 4: la apotema es la mitad del radio. ¿Qué radio pediría el cuadrado?' },
      { texto: 'Con R = 4, busca la apotema más larga de los tres.',
        logrado: v => v.R === 4 && Math.abs(apoDe(v.n, 4) - Math.max(...[3, 4, 6].map(k => apoDe(k, 4)))) < 1e-9,
        bien: 'El hexágono: con más lados, la apotema se acerca más al radio.' },
      { texto: 'Guarda un triángulo y un hexágono con el mismo radio; compara sus lados.',
        logrado: (v, guardados) => guardados.some(g => g.n === 3 && guardados.some(h => h.n === 6 && h.R === g.R)),
        bien: 'Mismo R: el lado del triángulo es √3 veces el del hexágono.' },
    ],
  };
  // Mesa 3 (idea 5): la marca recorre casi toda la wincha (la idea la deja entre 50 y 90 cm), así aparecen los dos
  // cortes áureos; la lectura compara total ÷ mayor con mayor ÷ menor, sea cual sea la parte mayor.
  const X_LIBRE = Array.from({ length: 161 }, (_, k) => 10 + 0.5 * k);
  const DIF_LIBRE = Math.min(...X_LIBRE.map(x => { const q = razones(x); return Math.abs(q.tm - q.mm); }));
  const MM_MAX = Math.max(...X_LIBRE.map(x => razones(x).mm));
  const mesaCorte = {
    id: 'corte-libre', titulo: 'Los dos cortes áureos', pieza: GO,
    consigna: 'Corre la marca P por toda la wincha. Busca dónde total ÷ mayor y mayor ÷ menor coinciden. Hay dos lugares.',
    controles: [{ id: 'x', etiqueta: 'AP', min: 10, max: 90, paso: 0.5, inicio: 50, unidad: 'cm', decimales: 1, color: 'c-o' }],
    dibujo: v => ({ datos: figWincha(v.x), estado: {} }),
    arrastres: [{ id: 'marca', etiqueta: 'marca P', color: 'c-o',
      donde: v => enPantalla(figWincha(v.x), [v.x / 10, 0]),
      mover: (q, v) => ({ x: Math.min(90, Math.max(10, alPlano(figWincha(v.x), q)[0] * 10)) }) }],
    lectura: v => { const q = razones(v.x); return [`total ÷ mayor${ig(q.tm)}${f(q.tm, 3)}; mayor ÷ menor${ig(q.mm)}${f(q.mm, 3)}`]; },
    invitaciones: [
      { texto: 'Encuentra un corte en que total ÷ mayor y mayor ÷ menor queden lo más iguales posible.',
        logrado: v => { const q = razones(v.x); return Math.abs(Math.abs(q.tm - q.mm) - DIF_LIBRE) < 1e-9; },
        bien: 'Las dos rozan 1,618: es φ, la sección áurea. ¿Dónde está el otro corte?' },
      { texto: 'Haz que mayor ÷ menor valga justo 1,5.',
        logrado: v => Math.abs(razones(v.x).mm - 1.5) < 1e-9,
        bien: 'Partes de 60 y 40: mayor ÷ menor da 1,5 y total ÷ mayor, 1,667. No coinciden.' },
      { texto: 'Corta de modo que la parte mayor sea más del doble de la menor.',
        logrado: v => razones(v.x).mm > 2,
        bien: 'Mayor ÷ menor pasó de 2 y total ÷ mayor no llega a 1,5: lejos de φ.' },
      { texto: 'Lleva mayor ÷ menor a su valor más grande.',
        logrado: v => Math.abs(razones(v.x).mm - MM_MAX) < 1e-9,
        bien: 'En el borde, nueve veces. Total ÷ mayor apenas pasa de 1: las dos se separan.' },
    ],
  };

  return {
    unidad: 'geometria.poligonos-regulares',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/kit/piezas/geo-objeto.js', '/nucleo/poligonos3d.js', '/nucleo/kit/piezas/geo-poligonos-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-maqueta.js', '/contenido/escenas/geometria/poligonos-regulares.js'],
    historia: {
      texto: 'Los polígonos regulares juntan dos preguntas: medirlos y construirlos con regla y compás. Los Elementos de Euclides construyen el triángulo, el cuadrado, el pentágono y el hexágono inscritos. Siglos después, Gauss demostró que también se puede construir el de diecisiete lados. En China, Liu Hui duplicó lados hasta 3 072 para calcular π.',
      pregunta: '¿Por qué más lados acercan el polígono al círculo sin igualarlo?',
      fuente: { titulo: 'Euclides, Elementos, libro IV (edición de D. E. Joyce)', url: 'https://math.clarku.edu/~djoyce/java/elements/bookIV/bookIV.html' },
    },
    // Tabla de letras (propuesta §5): cada letra con un solo significado en la unidad.
    letras: { n: 'el número de lados (igual al de vértices)', O: 'el centro del polígono y de su circunferencia', R: 'el radio, de O a un vértice',
      a: 'la apotema, de O al punto medio de un lado', 'ℓ': 'el lado del polígono', 'θ': 'el ángulo central', 'α': 'el ángulo interior', S: 'el área del polígono',
      d: 'la diagonal del pentágono', 'φ': 'la razón áurea, (1 + √5) ÷ 2', x: 'lo que se pide, un número', k: 'una parte, en una razón', h: 'una altura',
      M: 'el punto medio de un lado', P: 'un punto que se mueve o el punto donde se cortan dos diagonales', 'ℓ_n': 'el lado del polígono de n lados',
      a_n: 'la apotema del polígono de n lados', 'ℓ_2n': 'el lado del polígono de 2n lados' },
    // Glosario: lo que este tema estrena. Ángulo central, polígono regular, hexágono, isósceles, inscrito, perímetro,
    // diagonal, baricentro y radio vienen de unidades anteriores y el lector los marca solos. Ningún ejemplo trae la
    // respuesta de una predicción (72°; unos 77 m²; 3 dm; unos 7,65 cm; unos 7,28 cm).
    glosario: [
      // Idea 1.
      { termino: 'centro del polígono', formas: ['centro del polígono', 'centro O'], def: 'En un polígono regular, el punto que está a la misma distancia de todos los vértices.',
        simple: 'El punto del medio, igual de lejos de todas las esquinas.',
        ejemplos: ['En una sombrilla abierta, es la punta donde se juntan las varillas.', 'En un cuadrado, es el cruce de sus dos diagonales.', 'Un rombo que no es cuadrado no tiene un punto así.'], ver: ['triángulo central'] },
      { termino: 'triángulo central', formas: ['triángulo central', 'triángulos centrales'], def: 'Cada uno de los triángulos isósceles iguales que salen al unir el centro de un polígono regular con sus vértices.',
        simple: 'Cada tajada en que el centro reparte un polígono regular.',
        ejemplos: ['Un hexágono regular se parte en 6 triángulos centrales.', 'En una sombrilla, cada paño es un triángulo central.', 'Sus dos lados que salen del centro son radios.'], ver: ['centro del polígono'] },
      { termino: 'paño', formas: ['paño', 'paños'], def: 'Cada pedazo de tela de una sombrilla, entre dos varillas seguidas.',
        simple: 'Un pedazo de la tela, entre dos varillas.',
        ejemplos: ['Una sombrilla de 8 varillas tiene 8 paños.', 'Los paños de una sombrilla regular son todos iguales.', 'Cada paño abre un ángulo en el centro.'] },
      // Idea 2.
      { termino: 'apotema', simbolo: 'a', formas: ['apotema', 'apotemas'], def: 'Segmento del centro de un polígono regular al punto medio de un lado, perpendicular a ese lado.',
        simple: 'La distancia del centro al medio de un lado, en línea recta.',
        ejemplos: ['En un cuadrado de lado 6 cm, la apotema mide 3 cm.', 'La apotema es más corta que el radio.', 'Es la altura de cada triángulo central.'], ver: ['triángulo central'] },
      { termino: 'surtidor', formas: ['surtidor'], def: 'Tubo por el que sale el chorro de agua en el centro de una pileta.',
        simple: 'Por donde sale el chorro de una pileta.',
        ejemplos: ['El surtidor de la pileta de la plaza está en el centro.', 'Del surtidor a cada esquina hay la misma distancia.', 'Del surtidor al medio de un borde hay menos.'] },
      // Mesa 3D.
      { termino: 'glorieta', formas: ['glorieta', 'glorietas'], def: 'Construcción abierta de un parque, con techo sobre columnas y piso en forma de polígono.',
        simple: 'El quiosco con techo que hay en algunos parques.',
        ejemplos: ['La glorieta de la plaza tiene ocho columnas.', 'La banda toca en la glorieta los domingos.', 'Su piso suele ser un hexágono o un octógono regular.'] },
      // Idea 3.
      { termino: 'polígono notable', formas: ['polígonos notables', 'polígono notable', 'notables', 'notable'], def: 'El triángulo, el cuadrado o el hexágono regular inscritos: su lado y su apotema salen del radio.',
        simple: 'Un inscrito cuyas medidas se sacan directo del radio.',
        ejemplos: ['El hexágono inscrito tiene el lado igual al radio.', 'El cuadrado inscrito tiene la diagonal igual al diámetro.', 'El pentágono no es notable: sus medidas llevan raíces dentro de raíces.'], ver: ['tablero'] },
      { termino: 'tablero', formas: ['tablero', 'tableros'], def: 'Pieza plana y ancha de madera, como la de una mesa.',
        simple: 'Una tabla grande y plana, como la de una mesa.',
        ejemplos: ['Un tablero redondo se corta de un tronco grueso.', 'De un tablero redondo se puede sacar una mesita cuadrada.', 'El borde del tablero es una circunferencia.'] },
      // Idea 4.
      { termino: 'flecha', formas: ['flecha', 'flechas'], def: 'Tramo entre el punto medio de una cuerda y su arco, sobre la recta que viene del centro.',
        simple: 'Lo que sube el arco por encima de su cuerda, en el medio.',
        ejemplos: ['En un arco muy abierto, la flecha es grande.', 'Con más lados, la flecha de cada lado se achica.', 'En un círculo de radio 5 cm, una cuerda a 3 cm del centro tiene flecha de 2 cm.'], ver: ['octógono'] },
      { termino: 'polígono de 2n lados', formas: ['polígono de 2n lados', 'polígonos de 2n lados', '2n lados'], def: 'El polígono regular que sale de uno de n lados al marcar el punto medio de cada arco.',
        simple: 'El que tiene el doble de lados, con un vértice nuevo en cada arco.',
        ejemplos: ['Del triángulo sale el hexágono.', 'Del cuadrado sale el octógono.', 'Del hexágono sale el dodecágono.'], ver: ['flecha'] },
      { termino: 'octógono', formas: ['octógono', 'octógonos'], def: 'Polígono de ocho lados.',
        simple: 'Una figura de ocho lados, como la señal de «Pare».',
        ejemplos: ['La señal de «Pare» es un octógono regular.', 'Un octógono regular tiene ángulo central de 45°.', 'Sale de un cuadrado al partir cada arco en dos.'] },
      { termino: 'dodecágono', formas: ['dodecágono', 'dodecágonos'], def: 'Polígono de doce lados.',
        simple: 'Una figura de doce lados, como las marcas de un reloj.',
        ejemplos: ['Las doce horas de un reloj marcan un dodecágono.', 'Un dodecágono regular tiene ángulo central de 30°.', 'Sale de un hexágono al partir cada arco en dos.'] },
      // Idea 5.
      { termino: 'sección áurea', formas: ['sección áurea', 'secciones áureas', 'corte áureo', 'cortes áureos'], def: 'Corte de un segmento en que el total es a la parte mayor como esta es a la menor.',
        simple: 'Partir algo de modo que el todo y sus partes guarden una misma razón.',
        ejemplos: ['Un listón de 10 cm cortado en sección áurea deja una parte de unos 6,18 cm.', 'Cortar por la mitad no es sección áurea.', 'Un corte de 8 y 5 en 13 casi lo es.'], ver: ['razón áurea'] },
      { termino: 'razón áurea', simbolo: 'φ', formas: ['razón áurea', 'razones áureas'], def: 'El número (1 + √5) ÷ 2, unos 1,618: total entre parte mayor en una sección áurea.',
        simple: 'Un número, unos 1,618, que sale de un corte especial.',
        ejemplos: ['En un pentágono de lado 1 cm, la diagonal mide unos 1,618 cm.', 'Su cuadrado es la misma razón más 1.', 'Su inverso, unos 0,618, es la razón áurea menos 1.'], ver: ['sección áurea', 'decágono'] },
      { termino: 'decágono', formas: ['decágono', 'decágonos'], def: 'Polígono de diez lados.',
        simple: 'Una figura de diez lados.',
        ejemplos: ['Un decágono regular tiene ángulo central de 36°.', 'Su ángulo interior mide 144°.', 'El lado del decágono inscrito es la parte mayor del radio.'] },
      { termino: 'wincha', formas: ['wincha', 'winchas'], def: 'Cinta métrica que se enrolla dentro de una caja.',
        simple: 'La cinta para medir que se enrolla en su cajita.',
        ejemplos: ['Una wincha de 5 m sirve para medir un cuarto.', 'Sus rayitas marcan centímetros y milímetros.', 'En la obra se mide con wincha.'] },
    ],
    // Laboratorio: las tres mesas son más ricas que sus ideas (n hasta 24 con radio libre, inscritos con radio libre y el
    // corte en toda la wincha). Las ideas 1 y 2 aportan su juego.
    laboratorio: [mesaObjetos3d, mesaPoligono, mesaInscritos, mesaCorte],
    laboratorioIdeas: {
      'poligonos-3d': ['central-y-apotema', 'apotema-y-area'],
      'poligono-libre': ['dos-n-lados'],
      'inscritos-con-radio': ['inscritos-notables'],
      'corte-libre': ['seccion-aurea'],
    },
    ideas: [ideaAng, ideaApo, ideaIns, ideaDoble, ideaAur],
  };
});
