/*
 * El holograma (docs/holograma.md): luz que sale de un proyector puesto sobre la mesa del módulo, dibujada en un lienzo 2D.
 * No usa WebGL: el único contexto queda libre para el salón y los laboratorios, y así también anda en un celular sin WebGL.
 *
 * El fondo (mesa, módulo, proyector) es un render de Blender con su cámara guardada en CAMARAS; aquí se proyecta con esa
 * misma cámara, así que un punto en (0, 0, 0.0145) cae siempre en el centro de la lente. Metros; x a la derecha, y hacia
 * el fondo, z hacia arriba, con el origen en el centro del disco, a la altura de la mesa.
 *
 * Una escena es una lista de cuerpos { k, t, p, … }: k la identifica entre un estado y el siguiente, p son sus números. Al
 * cambiar de estado, el mismo k se mueve de sus números viejos a los nuevos; así una caja que se quita se ve salir.
 *   caja    p = [x, y, z, ancho, fondo, alto]        c color · txt letra en su cara · hueco (solo aristas, a trazos)
 *   cil     p = [x, y, z, radio abajo, radio arriba, alto]
 *   barra   p = [x1, z1, x2, z2, y, grueso]          (en un plano paralelo al alumno)
 *   linea   p = [x, y, z, x, y, z, …]                g grueso · guion · brillo
 *   lamina  p = [x, y, z, …] (polígono)              a relleno · borde
 *   punto   p = [x, y, z, r px]
 *   letra   p = [x, y, z]                            partes [{ t, c, i }] · tam px · ancla · siempre de frente
 *   poli    p = [x, y, z, …] (vértices)              caras [[i, j, k…]] (antihorarias vistas de afuera)
 *   esfera  p = [x, y, z, r]                         txt en el centro
 *   capsula p = [x, y, z, r, x, y, z, r]             enlaces, varillas y globos
 *   flecha  p = [x, y, z, x, y, z]                   g grueso, en metros de la escena
 *   helice  p = [x, y, z, r, desde, hasta, sube]     grados · plano 'v' (de pie, frente al alumno) o 'h' (echada) · punta
 *   asa     p = [x, y, z]                            mueve [{ control, dir }]: lo que se arrastra (docs/holograma.md)
 * Cualquiera acepta: op · hueco (a trazos) · vidrio (se ve a través) · toca · cuando [de, a] y arco (cómo viaja).
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CAMARAS = {
    celular: { pos: [0, -1.1389681, 0.4372089], incl: 0.36651914, foco: 1.525, sx: 0, sy: 0.012, an: 780, al: 1690 },
    pc: { pos: [0, -1.27645, 0.439517], incl: 0.33161256, foco: 1.92857138, sx: 0.235, sy: 0.2, an: 1920, al: 1080 },
  };
  const LENTE = { z: 0.0145, r: 0.138 };
  // Los colores de variable del tema oscuro (regla 4) en luz; «t» es la tinta.
  const COLOR = { t: [232, 241, 255], o: [255, 176, 92], i: [77, 222, 212], h: [255, 134, 151], d: [176, 226, 108], f: [190, 163, 255], luz: [176, 210, 255] };
  // De día la luz sumada no se ve sobre la madera clara: los cuerpos son bloques de color con su sombra, y la tinta va oscura.
  const DIA = { pig: { t: [236, 230, 216], o: [246, 170, 92], i: [78, 194, 184], h: [240, 128, 146], d: [158, 204, 88], f: [174, 148, 236], luz: [255, 255, 255] },
    tinta: { t: [34, 40, 52], o: [150, 72, 0], i: [4, 98, 93], h: [172, 32, 78], d: [52, 92, 8], f: [92, 48, 168], luz: [70, 90, 120] } };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a < 0 ? 0 : a > 1 ? 1 : +a.toFixed(3)})`;
  const mezcla = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const suave = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

  // ---------- cámara ----------
  // cuadro: cómo cae la imagen del fondo en la pantalla (cubrir, con la lente a la altura pedida). Todo lo demás sale de aquí.
  function camara(vista, an, al, altura) {
    const c = CAMARAS[vista], s = Math.max(an / c.an, al / c.al), co = Math.cos(c.incl), si = Math.sin(c.incl);
    const cruda = p => {
      const dx = p[0] - c.pos[0], dy = p[1] - c.pos[1], dz = p[2] - c.pos[2];
      const Z = dy * co - dz * si, Y = dy * si + dz * co;
      return [c.an / 2 + c.foco * c.al * dx / Z - c.sx * c.al, c.al / 2 - c.foco * c.al * Y / Z + c.sy * c.al, Z];
    };
    const l = cruda([0, 0, LENTE.z]), ox = Math.min(0, Math.max(an - c.an * s, vista === 'pc' ? an * (an < 1200 ? 0.33 : 0.37) - l[0] * s : (an - c.an * s) / 2));
    const oy = (altura === undefined ? l[1] / c.al : altura) * al - l[1] * s;   // si sube o baja, lo que falta queda a oscuras (estilos)
    const pr = p => { const q = cruda(p); return [q[0] * s + ox, q[1] * s + oy, q[2]]; };
    const lente = pr([0, 0, LENTE.z]);
    return { vista, s, ox, oy, an, al, img: [c.an * s, c.al * s], proyectar: pr, lente, f: c.foco * c.al * s, pos: c.pos, pxm: c.foco * c.al * s / lente[2] };
  }

  // ---------- estado y paso de un estado a otro ----------
  const clon = c => Object.assign({}, c, { p: c.p.slice() });
  // Mezcla dos escenas: lo que sigue se mueve, lo nuevo aparece y lo que ya no está se apaga.
  // guion (opcional): t es el tiempo parejo de 0 a 1 y cada cuerpo viaja en su tramo (`cuando`), con su arco. Primero se va
  // lo que sobra, después viaja lo que sigue y al final aparece lo nuevo: así se ve la causa antes que el efecto.
  // fundido: nada se traslada (movimiento reducido): lo que cambia se apaga donde estaba y aparece donde queda.
  function entre(a, b, t, modo) {
    if (!a || t >= 1) return b;
    const guion = modo === 'guion', fundido = modo === 'fundido', va = new Map(a.map(c => [c.k, c])), out = [];
    const tramo = (c, d) => { if (!guion) return t; const [x, y] = c.cuando || d; return suave((t - x) / (y - x)); };
    for (const c of b) {
      const v = va.get(c.k); let par = v && v.t === c.t && v.p.length === c.p.length; if (guion && c.t === 'poli' && par) par = v.caras.length === c.caras.length;
      if (par && fundido) par = v.p.every((n, i) => Math.abs(n - c.p[i]) < 1e-9) && v.txt === c.txt;
      if (!par && guion && c.viene) { const u = tramo(c, [0.05, 0.7]), p = c.p.slice(), m = c.t === 'capsula' ? 4 : 3, pares = c.t === 'poli' || c.t === 'linea' || c.t === 'lamina' || c.t === 'flecha' || c.t === 'capsula'; for (let i = 0; i < (pares ? p.length : 3); i += pares ? m : 3) for (let j = 0; j < 3; j++) p[i + j] += c.viene[j] * (1 - u); out.push(Object.assign({}, c, { p, op: op(c) * Math.min(1, u * 5) })); continue; }
      if (!par) { out.push(Object.assign({}, c, { op: op(c) * (fundido ? suave((t - 0.4) / 0.6) : tramo(c, [0.6, 1])) })); continue; }
      va.delete(c.k); const u = tramo(c, [0.08, 0.72]);
      const p = c.p.map((n, i) => v.p[i] + (n - v.p[i]) * u), al = c.arco && guion ? c.arco * 4 * u * (1 - u) : 0;
      if (al) { if (c.t === 'poli' || c.t === 'linea' || c.t === 'lamina') for (let i = 2; i < p.length; i += 3) p[i] += al; else p[2] += al; }
      out.push(Object.assign({}, c, { p, op: op(v) + (op(c) - op(v)) * u, hueco: u < 0.5 ? v.hueco : c.hueco, txt: u < 0.5 ? v.txt : c.txt, partes: u < 0.5 ? v.partes : c.partes }, v.c !== c.c ? { de: v.c || 't', u } : null));
    }
    for (const c of va.values()) out.push(Object.assign({}, c, { k: `${c.k}·`, op: op(c) * (1 - (fundido ? suave(t / 0.5) : tramo({ cuando: c.sale }, [0, 0.35]))), toca: undefined }));
    return out;
  }
  const op = c => (c.op === undefined ? 1 : c.op);

  // ---------- cuerpos a trazos de pantalla ----------
  // Gira alrededor del eje del proyector, se inclina hacia el alumno (vuelca: se ve más desde arriba) y escala desde la lente.
  function mundo(cam, giro, esc, alza, vuelca = 0) {
    const c = Math.cos(giro), s = Math.sin(giro), cv = Math.cos(vuelca), sv = Math.sin(vuelca);
    const rota = p => { const x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c; return [x, y * cv - p[2] * sv, p[2] * cv + y * sv]; };
    const pr = p => { const q = rota(p); return cam.proyectar([esc * q[0], esc * q[1], alza + esc * q[2]]); };
    pr.rota = rota; pr.esc = esc;
    if (cam.pos) { const w = [(cam.pos[0]) / esc, cam.pos[1] / esc, (cam.pos[2] - alza) / esc], y = w[1] * cv + w[2] * sv; pr.ojo = [w[0] * c + y * s, -w[0] * s + y * c, w[2] * cv - w[1] * sv]; }
    return pr;
  }
  const SEIS = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]];   // frente, lado, fondo, lado, tapa y base
  // Una caja puede venir girada sobre la mesa: p[6], en grados. Así una pieza que se voltea gira de verdad y no se encoge.
  const esquinas = ([x, y, z, w, d, h, g = 0]) => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); return [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(e => { const u = e[0] * w / 2, v = e[1] * d / 2; return [x + u * c - v * s, y + u * s + v * c, z + e[2] * h]; }); };
  const barraPts = ([x1, z1, x2, z2, y, g]) => { const L = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / L * g / 2, nz = (x2 - x1) / L * g / 2, e = g * 0.7;
    return [[x1 - nx, y - e, z1 - nz], [x2 - nx, y - e, z2 - nz], [x2 - nx, y + e, z2 - nz], [x1 - nx, y + e, z1 - nz], [x1 + nx, y - e, z1 + nz], [x2 + nx, y - e, z2 + nz], [x2 + nx, y + e, z2 + nz], [x1 + nx, y + e, z1 + nz]]; };
  const area = q => { let a = 0; for (let i = 0; i < q.length; i++) { const [x1, y1] = q[i], [x2, y2] = q[(i + 1) % q.length]; a += x1 * y2 - x2 * y1; } return a / 2; };
  function casco(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = l => { const h = []; for (const q of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
    return m(p).concat(m(p.reverse()));
  }

  // ---------- pintor ----------
  // Quién tapa a quién. Entre dos cuerpos separados por un plano de los ejes, tapa el que está del lado del ojo: no falla con
  // bloques pegados de tamaños distintos, que es lo que ordenar por la distancia al centro no sabe hacer.
  function apilar(l, ojo) {
    const n = l.length, faltan = new Array(n).fill(0), tapa = Array.from({ length: n }, () => []), E = 1e-6;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = l[i], b = l[j]; if (a.libre || b.libre) continue; let s = 0;
      for (let k = 0; k < 3 && !s; k++) { if (a.bb[k + 3] <= b.bb[k] + E) s = ojo[k] > (a.bb[k + 3] + b.bb[k]) / 2 ? 1 : -1; else if (b.bb[k + 3] <= a.bb[k] + E) s = ojo[k] > (b.bb[k + 3] + a.bb[k]) / 2 ? -1 : 1; }
      if (s > 0) { tapa[i].push(j); faltan[j]++; } else if (s < 0) { tapa[j].push(i); faltan[i]++; }
    }
    const ya = new Array(n).fill(false), out = [];
    for (let v = 0; v < n; v++) { let m = -1, r = -1; for (let i = 0; i < n; i++) { if (ya[i]) continue; if (!faltan[i] && (m < 0 || l[i].z > l[m].z)) m = i; if (r < 0 || l[i].z > l[r].z) r = i; } if (m < 0) m = r; ya[m] = true; out.push(l[m]); for (const j of tapa[m]) faltan[j]--; }
    return out;
  }
  const cajaDe = c => { const p = c.p, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], m = (x, y, z, r = 0) => { [x, y, z].forEach((v, i) => { b[i] = Math.min(b[i], v - r); b[i + 3] = Math.max(b[i + 3], v + r); }); };
    if (c.t === 'caja') for (const q of esquinas(p)) m(q[0], q[1], q[2]);
    else if (c.t === 'cil') { const r = Math.max(p[3], p[4]); m(p[0] - r, p[1] - r, p[2]); m(p[0] + r, p[1] + r, p[2] + p[5]); }
    else if (c.t === 'esfera') m(p[0], p[1], p[2], p[3]);
    else if (c.t === 'capsula') { m(p[0], p[1], p[2], p[3]); m(p[4], p[5], p[6], p[7]); }
    else if (c.t === 'helice') { const h = c.plano === 'h'; m(p[0] - p[3], h ? p[1] - p[3] : p[1], h ? p[2] : p[2] - p[3]); m(p[0] + p[3], h ? p[1] + p[3] : p[1] - (p[6] || 0), h ? p[2] + (p[6] || 0) : p[2] + p[3]); }
    else if (c.t === 'punto' || c.t === 'letra' || c.t === 'asa') m(p[0], p[1], p[2]); else if (c.t === 'barra') { m(p[0], p[4], p[1], p[5]); m(p[2], p[4], p[3], p[5]); }
    else for (let i = 0; i < p.length; i += 3) m(p[i], p[i + 1], p[i + 2]);
    return b; };
  // Los puntos de una hélice (un giro que se ve: cada vuelta queda delante de la anterior).
  function helice([x, y, z, r, a0, a1, sube = 0], plano) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 6)), out = [];
    for (let i = 0; i <= n; i++) { const u = i / n, g = (a0 + (a1 - a0) * u) * Math.PI / 180, c = r * Math.cos(g), s = r * Math.sin(g); out.push(plano === 'h' ? [x + c, y + s, z + sube * u] : [x + c, y - sube * u, z + s]); }
    return out;
  }
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = a => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return a.map(v => v / m); };
  const SOL = uno([-0.42, -0.38, 0.83]);
  // op: { dpr, giro, vuelca, esc, alza, enc (0..1, cuánto prendió), brillo, dia, orden }
  function pintar(ctx, cam, cuerpos, o) {
    const pr = mundo(cam, o.giro || 0, o.esc || 1, o.alza === undefined ? LENTE.z : o.alza, o.vuelca || 0), W = cam.an, H = cam.al, toques = [], dia = !!o.dia, T = dia ? DIA.pig : COLOR;
    const NEGRO = [7, 14, 26], color = c => { const x = T[c.c || 't'] || T.t; return c.de ? mezcla(T[c.de] || T.t, x, c.u) : x; }, tinta = c => { const x = DIA.tinta[c.c || 't'] || DIA.tinta.t; return c.de ? mezcla(DIA.tinta[c.de] || DIA.tinta.t, x, c.u) : x; };
    const camino = (q, cierra) => { ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (cierra) ctx.closePath(); };
    const vert = (q, c, a0, a1) => { let y0 = Infinity, y1 = -Infinity; for (const p of q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const g = ctx.createLinearGradient(0, y0, 0, y1 + 0.01); g.addColorStop(0, rgba(c, a0)); g.addColorStop(1, rgba(c, a1)); return g; };
    let ti = DIA.tinta.t; const filo = (c, a, g) => { ctx.strokeStyle = dia ? rgba(ti, a) : rgba(mezcla(c, [255, 255, 255], 0.35), a); ctx.lineWidth = g; ctx.lineJoin = ctx.lineCap = 'round'; };
    // Una cara con la luz de la ventana: arriba a la izquierda. De noche es vidrio encendido; de día, un bloque de color.
    const cara = (q, l, col, a, c) => { camino(q, 1); const v = c.vidrio;
      if (dia) { const k = l < 0.5 ? mezcla(mezcla(col, ti, 0.42), col, l * 2) : mezcla(col, [255, 255, 255], (l - 0.5) * 0.52); ctx.fillStyle = rgba(k, (v === undefined ? 0.95 : v) * a); ctx.fill(); }
      else { ctx.fillStyle = rgba(NEGRO, (v === undefined ? 0.66 : v * 0.5) * a); ctx.fill(); const b = 0.10 + 0.46 * l; ctx.fillStyle = vert(q, col, b * 0.8 * a * (c.lleno || 1), b * 1.35 * a * (c.lleno || 1)); ctx.fill(); }
      if (!c.sinFilo) { filo(col, (dia ? 0.72 : 0.92) * a, c.g || (dia ? 1.2 : 1.4)); ctx.stroke(); } };
    const luzDe = (a, b, c) => { const n = uno(cruz(resta(b, a), resta(c, a))); return 0.5 + 0.5 * (n[0] * SOL[0] + n[1] * SOL[1] + n[2] * SOL[2]); };
    const solido = (pts, caras, col, a, c) => {
      const q = pts.map(pr), rot = pts.map(pr.rota), fs = caras.map(f => { const r = f.map(i => q[i]); return { q: r, v: area(r) < 0, l: 0 , i: f }; });
      if (c.hueco) { ctx.setLineDash([4, 4]); for (const f of fs) if (f.v) { camino(f.q, 1); ctx.fillStyle = rgba(col, (dia ? 0.16 : 0.05) * a); ctx.fill(); filo(col, 0.75 * a, 1.3); ctx.stroke(); } ctx.setLineDash([]); return fs; }
      if (c.vidrio !== undefined || !dia) for (const f of fs) if (!f.v) { camino(f.q, 1); if (c.vidrio !== undefined) ctx.setLineDash([3, 4]); filo(col, (c.vidrio !== undefined ? 0.55 : 0.22) * a, 1.1); ctx.stroke(); ctx.setLineDash([]); }
      for (const f of fs) if (f.v) cara(f.q, luzDe(rot[f.i[0]], rot[f.i[1]], rot[f.i[2]]), col, a, c);
      return fs;
    };
    const lejos = c => { let z = 0, n = 0; const p = c.p; if (c.t === 'barra') return pr([(p[0] + p[2]) / 2, p[4], (p[1] + p[3]) / 2])[2]; if (c.t === 'caja' || c.t === 'cil') return pr([p[0], p[1], p[2] + p[5] / 2])[2]; if (c.t === 'punto' || c.t === 'letra' || c.t === 'asa') return pr(p)[2]; if (c.t === 'esfera' || c.t === 'helice') return pr(p)[2]; if (c.t === 'capsula') return (pr(p)[2] + pr([p[4], p[5], p[6]])[2]) / 2; for (let i = 0; i < p.length; i += 3) { z += pr([p[i], p[i + 1], p[i + 2]])[2]; n++; } return z / n; };
    let orden = cuerpos.filter(c => c.t !== 'letra' && c.t !== 'asa' && op(c) > 0.01).map(c => ({ c, z: lejos(c) + (c.atras || 0), libre: !!c.atras, bb: o.orden && !c.atras ? cajaDe(c) : null })).sort((a, b) => b.z - a.z);
    if (o.orden && pr.ojo && orden.length < 260) orden = apilar(orden, pr.ojo);
    const letras = [], grande = f => { let m = null, x = 0; for (const g of f) if (g.v) { const k = Math.abs(area(g.q)); if (k > x) { x = k; m = g; } } return m; }, centro = q => [q.reduce((s, r) => s + r[0], 0) / q.length, q.reduce((s, r) => s + r[1], 0) / q.length];
    const tocar = (c, h) => { if (c.toca && h.length) { const m = centro(h); toques.push({ id: c.toca, q: h, x: m[0], y: m[1] }); } };
    // Un cuerpo que se puede tocar o que se busca lleva un filo claro alrededor.
    const cerco = (h, a) => { camino(h, 1); ctx.strokeStyle = dia ? rgba(DIA.tinta.t, 0.9 * a) : rgba([255, 255, 255], 0.95 * a); ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke(); };
    for (const { c } of orden) {
      const a = op(c), col = color(c), p = c.p; ti = tinta(c);
      if (c.t === 'caja' || c.t === 'barra' || c.t === 'poli') {
        const pts = c.t === 'caja' ? esquinas(p) : c.t === 'barra' ? barraPts(p) : Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), v = solido(pts, c.t === 'poli' ? c.caras : SEIS, col, a, c);
        if (c.txt) { const m = c.t === 'poli' || c.cara === 'grande' ? grande(v) : c.cara === 'tapa' ? v[4] : v[0]; if (m) { const [x, y] = centro(m.q), ys = m.q.map(r => r[1]), al = Math.max(...ys) - Math.min(...ys); letras.push({ x, y, tam: c.tam || Math.max(14, al * 0.62), partes: [{ t: c.txt, c: c.ctxt || c.c, i: c.cur }], a, z: 0 }); } }
        if (c.toca || c.cerco) { const h = casco(v.flatMap(f => f.q)); tocar(c, h); if (c.cerco) cerco(h, a); }
      } else if (c.t === 'esfera') {
        const q = pr(p), r = Math.max(1, p[3] * pr.esc * cam.f / q[2]), g = ctx.createRadialGradient(q[0] - r * 0.35, q[1] - r * 0.42, r * 0.08, q[0], q[1], r); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7);
        if (c.hueco) { ctx.setLineDash([4, 4]); ctx.fillStyle = rgba(col, 0.1 * a); ctx.fill(); filo(col, 0.8 * a, 1.3); ctx.stroke(); ctx.setLineDash([]); }
        else { const v = (c.vidrio === undefined ? 0.97 : c.vidrio) * a; if (dia) { g.addColorStop(0, rgba(mezcla(col, [255, 255, 255], 0.75), v)); g.addColorStop(0.45, rgba(col, v)); g.addColorStop(1, rgba(mezcla(col, ti, 0.45), v)); } else { ctx.fillStyle = rgba(NEGRO, 0.75 * v); ctx.fill(); g.addColorStop(0, rgba(mezcla(col, [255, 255, 255], 0.65), 0.9 * v)); g.addColorStop(0.5, rgba(col, 0.42 * v)); g.addColorStop(1, rgba(col, 0.66 * v)); } ctx.fillStyle = g; ctx.fill(); filo(col, 0.75 * a, 1.2); ctx.stroke(); }
        if (c.cerco) { ctx.beginPath(); ctx.arc(q[0], q[1], r + 3, 0, 7); ctx.strokeStyle = dia ? rgba(DIA.tinta.t, 0.9 * a) : rgba([255, 255, 255], 0.95 * a); ctx.lineWidth = 2.6; ctx.stroke(); }
        if (c.txt) letras.push({ x: q[0], y: q[1], tam: c.tam || Math.max(13, Math.min(22, r * 1.05)), partes: [{ t: c.txt, c: c.ctxt || 't' }], a });
        tocar(c, Array.from({ length: 12 }, (_, i) => [q[0] + r * Math.cos(i * Math.PI / 6), q[1] + r * Math.sin(i * Math.PI / 6)]));
      } else if (c.t === 'capsula') {
        const q0 = pr(p), q1 = pr([p[4], p[5], p[6]]), r0 = Math.max(0.6, p[3] * pr.esc * cam.f / q0[2]), r1 = Math.max(0.6, p[7] * pr.esc * cam.f / q1[2]), ci = (q, r) => Array.from({ length: 22 }, (_, i) => [q[0] + r * Math.cos(i * Math.PI / 11), q[1] + r * Math.sin(i * Math.PI / 11)]), h = casco(ci(q0, r0).concat(ci(q1, r1)));
        let nx = -(q1[1] - q0[1]), ny = q1[0] - q0[0]; const m = Math.hypot(nx, ny) || 1, R = Math.max(r0, r1); nx = nx / m * R; ny = ny / m * R; if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; } const mx = (q0[0] + q1[0]) / 2, my = (q0[1] + q1[1]) / 2, g = m > 0.5 ? ctx.createLinearGradient(mx + nx, my + ny, mx - nx, my - ny) : ctx.createRadialGradient(mx - R * 0.3, my - R * 0.3, 1, mx, my, R);
        camino(h, 1); const v = (c.vidrio === undefined ? 0.97 : c.vidrio) * a;
        if (c.hueco) { ctx.setLineDash([4, 4]); ctx.fillStyle = rgba(col, 0.08 * a); ctx.fill(); filo(col, 0.8 * a, 1.2); ctx.stroke(); ctx.setLineDash([]); }
        else { if (dia) { g.addColorStop(0, rgba(mezcla(col, [255, 255, 255], 0.5), v)); g.addColorStop(0.5, rgba(col, v)); g.addColorStop(1, rgba(mezcla(col, ti, 0.4), v)); } else { ctx.fillStyle = rgba(NEGRO, 0.7 * v); ctx.fill(); g.addColorStop(0, rgba(mezcla(col, [255, 255, 255], 0.4), 0.8 * v)); g.addColorStop(0.5, rgba(col, 0.4 * v)); g.addColorStop(1, rgba(col, 0.55 * v)); } ctx.fillStyle = g; ctx.fill(); if (!c.sinFilo) { filo(col, 0.7 * a, 1.1); ctx.stroke(); } }
        if (c.txt) letras.push({ x: mx, y: my, tam: c.tam || 15, partes: [{ t: c.txt, c: c.ctxt || 't' }], a }); if (c.cerco) cerco(h, a); tocar(c, h);
      } else if (c.t === 'flecha') {
        const A = [p[0], p[1], p[2]], B = [p[3], p[4], p[5]], L = Math.hypot(...resta(B, A)); if (L < 1e-6) continue;
        const g = c.g || 0.006, u = uno(resta(B, A)), e1 = uno(cruz(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0])), e2 = cruz(u, e1), hl = Math.min(L * 0.55, g * 5), rh = Math.min(g * 1.9, hl * 0.42), an = (d, r) => Array.from({ length: 18 }, (_, i) => { const w = i * Math.PI / 9, cs = Math.cos(w) * r, sn = Math.sin(w) * r; return pr([0, 1, 2].map(k => A[k] + u[k] * d + e1[k] * cs + e2[k] * sn)); });
        const base = an(L - hl, rh), pt = pr(B), punta = casco(base.concat([pt])), rs = Math.min(g / 2, rh * 0.55), palo = casco(an(0, rs).concat(an(L - hl, rs)));
        const dib = q => { camino(q, 1); if (c.hueco) { ctx.setLineDash([4, 4]); ctx.fillStyle = rgba(col, 0.12 * a); ctx.fill(); filo(col, 0.85 * a, 1.2); ctx.stroke(); ctx.setLineDash([]); return; } ctx.fillStyle = dia ? rgba(col, a) : rgba(mezcla(col, [255, 255, 255], 0.12), 0.92 * a); ctx.fill(); filo(col, (dia ? 0.85 : 0.6) * a, 1); ctx.stroke(); };
        const lejosB = pr(B)[2] > pr(A)[2]; if (lejosB) { dib(punta); dib(palo); } else { dib(palo); dib(punta); camino(base, 1); }
        tocar(c, casco(palo.concat(punta)));
      } else if (c.t === 'cil') {
        const [x, y, z, r0, r1, h] = p, an = (r, zz) => Array.from({ length: 40 }, (_, i) => pr([x + r * Math.cos(i * Math.PI / 20), y + r * Math.sin(i * Math.PI / 20), zz])), b = an(r0, z), t = an(r1, z + h), cs = casco(b.concat(t));
        let x0 = Infinity, x1 = -Infinity; for (const q of cs) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); }
        if (c.hueco) { ctx.setLineDash([4, 4]); camino(cs, 1); ctx.fillStyle = rgba(col, 0.05 * a); ctx.fill(); filo(col, 0.75 * a, 1.3); ctx.stroke(); camino(t, 1); ctx.stroke(); ctx.setLineDash([]); }
        else if (dia) {
          const g = ctx.createLinearGradient(x0, 0, x1, 0), v = (c.vidrio === undefined ? 0.96 : Math.max(0.4, c.vidrio)) * a; [[0, 0.1], [0.28, 0.35], [0.6, 0], [1, -0.4]].forEach(([k, m]) => g.addColorStop(k, rgba(m >= 0 ? mezcla(col, [255, 255, 255], m) : mezcla(col, ti, -m), v)));
          camino(cs, 1); ctx.fillStyle = g; ctx.fill(); filo(col, 0.72 * a, c.g || 1.2); ctx.stroke(); camino(t, 1); ctx.fillStyle = rgba(mezcla(col, [255, 255, 255], 0.42), v); ctx.fill(); ctx.stroke();
        } else {
          const g = ctx.createLinearGradient(x0, 0, x1, 0); [[0, 0.62], [0.16, 0.30], [0.5, 0.14], [0.84, 0.30], [1, 0.62]].forEach(([k, v]) => g.addColorStop(k, rgba(col, v * a * (c.lleno || 1))));
          camino(cs, 1); ctx.fillStyle = rgba(NEGRO, (c.vidrio === undefined ? 0.62 : c.vidrio) * a); ctx.fill(); ctx.fillStyle = g; ctx.fill(); filo(col, 0.9 * a, c.g || 1.5); ctx.stroke();
          camino(t, 1); ctx.fillStyle = rgba(col, 0.34 * a * (c.lleno || 1)); ctx.fill(); ctx.stroke();
        }
        if (c.txt) { const m = pr([x, y - (r0 + r1) / 2, z + h * 0.48]); letras.push({ x: m[0], y: m[1], tam: c.tam || 14, partes: [{ t: c.txt, c: c.ctxt || c.c }], a }); }
        if (c.cerco) cerco(cs, a); if (c.toca) toques.push({ id: c.toca, q: cs, x: (x0 + x1) / 2, y: cs.reduce((s, r) => s + r[1], 0) / cs.length });
      } else if (c.t === 'linea' || c.t === 'helice') {
        const q = []; if (c.t === 'helice') { if (Math.abs(p[5] - p[4]) < 0.5) continue; for (const v of helice(p, c.plano)) q.push(pr(v)); } else for (let i = 0; i < p.length; i += 3) q.push(pr([p[i], p[i + 1], p[i + 2]]));
        const al = a * (c.a === undefined ? 1 : c.a), g = c.g || 2; if (c.guion) ctx.setLineDash(c.guion); camino(q); ctx.lineJoin = ctx.lineCap = 'round';
        if (dia) { ctx.strokeStyle = rgba([255, 255, 255], 0.55 * al); ctx.lineWidth = g + 2.4; ctx.stroke(); ctx.strokeStyle = rgba(ti, al); ctx.lineWidth = g; ctx.stroke(); }
        else { if (c.halo !== 0) { ctx.strokeStyle = rgba(col, 0.20 * al); ctx.lineWidth = g * 3.4; ctx.stroke(); } ctx.strokeStyle = rgba(c.pura ? col : mezcla(col, [255, 255, 255], 0.25), al); ctx.lineWidth = g; ctx.stroke(); }
        ctx.setLineDash([]);
        if (c.punta && q.length > 1) { const e = q[q.length - 1]; let k = q.length - 2; while (k > 0 && Math.hypot(e[0] - q[k][0], e[1] - q[k][1]) < 9) k--; const w = Math.atan2(e[1] - q[k][1], e[0] - q[k][0]), s = 6 + g * 2; ctx.beginPath(); ctx.moveTo(e[0] + Math.cos(w) * 3, e[1] + Math.sin(w) * 3); ctx.lineTo(e[0] - s * Math.cos(w - 0.45), e[1] - s * Math.sin(w - 0.45)); ctx.lineTo(e[0] - s * Math.cos(w + 0.45), e[1] - s * Math.sin(w + 0.45)); ctx.closePath(); ctx.fillStyle = dia ? rgba(ti, al) : rgba(mezcla(col, [255, 255, 255], 0.25), al); ctx.fill(); }
      } else if (c.t === 'lamina') {
        const q = []; for (let i = 0; i < p.length; i += 3) q.push(pr([p[i], p[i + 1], p[i + 2]])); const f = dia ? 2.1 : 1;
        camino(q, 1); if (c.tapa) { ctx.fillStyle = rgba(dia ? [250, 248, 243] : NEGRO, c.tapa * a); ctx.fill(); } ctx.fillStyle = vert(q, col, Math.min(1, (c.a0 === undefined ? c.a || 0.12 : c.a0) * f) * a, Math.min(1, (c.a || 0.12) * f) * a); ctx.fill();
        if (c.borde) { if (c.guion) ctx.setLineDash(c.guion); filo(col, c.borde * a, c.g || 1.2); ctx.stroke(); ctx.setLineDash([]); }
        if (c.txt) { const [x, y] = centro(q); letras.push({ x, y, tam: c.tam || 15, partes: [{ t: c.txt, c: c.ctxt || c.c }], a }); } if (c.cerco) cerco(q, a); tocar(c, q);
      } else if (c.t === 'punto') {
        const q = pr(p); ctx.beginPath(); ctx.arc(q[0], q[1], p[3] * (dia ? 1.7 : 2.4), 0, 7); ctx.fillStyle = dia ? rgba([255, 255, 255], 0.7 * a) : rgba(col, 0.22 * a); ctx.fill(); ctx.beginPath(); ctx.arc(q[0], q[1], p[3], 0, 7); ctx.fillStyle = c.hueco ? rgba(dia ? [255, 255, 255] : NEGRO, a) : dia ? rgba(ti, a) : rgba(mezcla(col, [255, 255, 255], 0.45), a); ctx.fill(); if (c.hueco) { ctx.strokeStyle = rgba(dia ? ti : col, a); ctx.lineWidth = 2; ctx.stroke(); }
        tocar(c, [[q[0] - 14, q[1] - 14], [q[0] + 14, q[1] - 14], [q[0] + 14, q[1] + 14], [q[0] - 14, q[1] + 14]]);
      }
    }
    for (const c of cuerpos) if (c.t === 'letra' && op(c) > 0.01) { const q = pr(c.p); letras.push({ x: q[0] + (c.dx || 0), y: q[1] + (c.dy || 0), tam: c.tam || 16, partes: c.partes, ancla: c.ancla, a: op(c), peso: c.peso, dentro: true, sola: !!o.orden }); }
    // Las asas: un anillo claro con dos puntas, en la dirección en que se puede jalar.
    const asas = []; for (const c of cuerpos) if (c.t === 'asa') {
      const q = pr(c.p), ejes = (c.mueve || []).map(m => { const r = pr(c.p.map((v, i) => v + m.dir[i])); return { control: m.control, dx: r[0] - q[0], dy: r[1] - q[1] }; }); asas.push({ x: q[0], y: q[1], ejes }); ti = tinta(c); const col = color(c);
      ctx.beginPath(); ctx.arc(q[0], q[1], 11, 0, 7); ctx.fillStyle = dia ? 'rgba(255,255,255,.95)' : 'rgba(10,18,30,.9)'; ctx.fill(); ctx.strokeStyle = dia ? rgba(ti, 1) : rgba(mezcla(col, [255, 255, 255], 0.4), 1); ctx.lineWidth = 2.6; ctx.stroke(); ctx.beginPath(); ctx.arc(q[0], q[1], 3.4, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
      for (const m of ejes) for (const s of [1, -1]) { const w = Math.atan2(m.dy * s, m.dx * s), x = q[0] + Math.cos(w) * 21, y = q[1] + Math.sin(w) * 21; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7 * Math.cos(w - 0.6), y - 7 * Math.sin(w - 0.6)); ctx.moveTo(x, y); ctx.lineTo(x - 7 * Math.cos(w + 0.6), y - 7 * Math.sin(w + 0.6)); ctx.lineCap = 'round'; ctx.lineWidth = 2.6; ctx.stroke(); }
    }
    return { toques, letras, asas, W, H };
  }
  // Las letras van después del resplandor, para que nada las lave. En una escena con orden, dos letras no se pisan: la que
  // llega después se corre hacia arriba o hacia abajo lo justo.
  function escribir(ctx, letras, W, fuente, dia, techo) {
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const puestas = [];
    for (const l of letras) {
      const f = p => `${p.i ? 'italic ' : ''}${p.peso || l.peso || 700} ${l.tam.toFixed(1)}px ${fuente}`, an = l.partes.map(p => { ctx.font = f(p); return ctx.measureText(p.t).width; }), w = an.reduce((a, b) => a + b, 0);
      let x = l.ancla === 'izq' ? l.x : l.ancla === 'der' ? l.x - w : l.x - w / 2, y = l.y; if (l.dentro) x = Math.max(10, Math.min(W - 10 - w, x));
      if (l.sola) { const h = l.tam * 1.12, choca = v => puestas.find(r => x < r[2] + 3 && x + w > r[0] - 3 && v - h / 2 < r[3] && v + h / 2 > r[1]); if (techo && y - h / 2 < techo) y = techo + h / 2; if (choca(y)) for (let d = 2; d < 44; d += 2) { if (!choca(y - d) && (!techo || y - d - h / 2 >= techo)) { y -= d; break; } if (!choca(y + d)) { y += d; break; } } }
      if (l.a > 0.3) puestas.push([x, y - l.tam * 0.56, x + w, y + l.tam * 0.56]);
      ctx.globalAlpha = l.a;
      l.partes.forEach((p, i) => { ctx.font = f(p); ctx.strokeStyle = dia ? 'rgba(255,253,248,.92)' : 'rgba(5,11,20,.82)'; ctx.lineWidth = 5; ctx.strokeText(p.t, x, y); ctx.fillStyle = dia ? rgba(DIA.tinta[p.c || 't'] || DIA.tinta.t, 1) : rgba(mezcla(COLOR[p.c || 't'] || COLOR.t, [255, 255, 255], p.c && p.c !== 't' ? 0.12 : 0), 1); ctx.fillText(p.t, x, y); x += an[i]; });
      ctx.globalAlpha = 1;
    }
  }
  // De día: la sombra suave de lo que está sobre el disco.
  function sombra(ctx, cam, rx, ry, f) {
    const [x, y] = cam.lente, a = rx * cam.pxm * 1.25, b = Math.max(10, ry * cam.pxm * 0.42); ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, b / a);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, `rgba(48,36,24,${0.42 * f})`); g.addColorStop(0.55, `rgba(48,36,24,${0.2 * f})`); g.addColorStop(1, 'rgba(48,36,24,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, a, 0, 7); ctx.fill(); ctx.restore();
  }
  // El haz: conos de luz que salen de la lente y se abren hasta lo que sostienen. Es lo que dice de dónde viene la figura.
  function haz(ctx, cam, alto, ancho, f, dia) {
    const pr = cam.proyectar, el = (r, z) => Array.from({ length: 32 }, (_, i) => pr([r * Math.cos(i * Math.PI / 16), r * 0.8 * Math.sin(i * Math.PI / 16), z])), y0 = cam.lente[1];
    ctx.save(); if (dia) f *= 0.55; else ctx.globalCompositeOperation = 'lighter';
    const luz = dia ? [255, 255, 255] : COLOR.luz; for (const [k, a] of [[1, 0.05], [0.8, 0.05], [0.58, 0.06], [0.36, 0.07], [0.16, 0.08]]) {
      const q = casco(el(LENTE.r * 0.94 * (0.25 + 0.75 * k), LENTE.z).concat(el(ancho * k, alto))), y1 = pr([0, 0, alto])[1], g = ctx.createLinearGradient(0, y0 + 8, 0, y1);
      g.addColorStop(0, rgba(luz, a * 2.1 * f)); g.addColorStop(0.35, rgba(luz, a * 0.9 * f)); g.addColorStop(1, rgba(luz, 0));
      ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  }
  const adentro = (q, x, y) => { let d = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) d = !d; return d; };
  const tocado = (toques, x, y) => {   // el de más adelante que contiene el punto; si no, el más cercano dentro de 26 px
    for (let i = toques.length - 1; i >= 0; i--) if (toques[i].q && adentro(toques[i].q, x, y)) return toques[i].id;
    let m = null, d = 26; for (const t of toques) { const e = Math.hypot(t.x - x, t.y - y); if (e < d) { d = e; m = t; } } return m && m.id;
  };
  // La escala con la que una escena { caja: [medio ancho, medio fondo, alto], vuelca } llena su sitio sin salirse, y a qué
  // altura queda para apoyar su borde de adelante sobre el disco.
  function encuadrar(cam, a, sitio) {
    const [w, f, h] = a.caja, v = a.vuelca || 0, cs = Math.cos(v), sn = Math.sin(v), y0 = cam.lente[1] - (sitio.pie || 6), pts = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [0, 1]) pts.push([i * w, j * f, k * h]);
    let lo = 1e-6, hi = 4 / Math.max(w, f, h, 1e-6); const cabe = e => { const al = LENTE.z + 0.004 + f * sn * e, pr = mundo(cam, 0, e, al, v); for (const p of pts) { const q = pr(p); if (Math.abs(q[0] - cam.lente[0]) > sitio.w / 2 || q[1] < sitio.techo || q[2] < 0.2) return false; } return true; };
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (cabe(m)) lo = m; else hi = m; }
    return { esc: lo, alza: LENTE.z + 0.004 + f * sn * lo, y0, cs };
  }
  return { CAMARAS, LENTE, COLOR, camara, entre, pintar, escribir, haz, sombra, encuadrar, apilar, tocado, suave, casco, clon };
});
