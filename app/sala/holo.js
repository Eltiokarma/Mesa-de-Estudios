/*
 * El holograma (docs/holograma.md): luz que sale de un proyector puesto sobre la mesa del módulo, dibujada en un lienzo 2D.
 * No usa WebGL: el único contexto queda libre para el salón y los laboratorios, y así también anda en un celular sin WebGL.
 *
 * El fondo es el aula de verdad, quieta, vista con la cámara de CAMARAS (aula.js, sitio «holo»), o una foto suya hecha con la
 * misma cámara mientras el aula llega o si el equipo no tiene WebGL; aquí se proyecta con ella, así que un punto en (0, 0, 0.0145) cae siempre en el centro de la lente. Metros; x a la derecha, y hacia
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
  // Los colores de variable del tema claro (regla 4). De día la figura es tinta de color dentro de un haz blanco: «t» es la
  // tinta, «papel» lo que tapa lo que queda detrás y «luz» el haz.
  const COLOR = { t: [42, 33, 26], o: [169, 83, 0], i: [7, 116, 110], h: [192, 42, 92], d: [61, 107, 12], f: [107, 61, 189], luz: [255, 252, 244] };
  const PAPEL = [255, 253, 248], TINTA = COLOR.t, papel = a => rgba(PAPEL, a);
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
    return { vista, s, ox, oy, an, al, img: [c.an * s, c.al * s], proyectar: pr, lente, pxm: c.foco * c.al * s / lente[2] };
  }

  // ---------- estado y paso de un estado a otro ----------
  const clon = c => Object.assign({}, c, { p: c.p.slice() });
  // Mezcla dos escenas: lo que sigue se mueve, lo nuevo aparece y lo que ya no está se apaga.
  function entre(a, b, t) {
    if (!a || t >= 1) return b;
    const va = new Map(a.map(c => [c.k, c])), out = [];
    for (const c of b) {
      const v = va.get(c.k); va.delete(c.k);
      if (v && v.t === c.t && v.p.length === c.p.length) out.push(Object.assign({}, c, { p: c.p.map((n, i) => v.p[i] + (n - v.p[i]) * t), op: op(v) + (op(c) - op(v)) * t, hueco: t < 0.5 ? v.hueco : c.hueco }));
      else out.push(Object.assign({}, c, { op: op(c) * t }));
    }
    for (const c of va.values()) out.push(Object.assign({}, c, { op: op(c) * (1 - t) }));
    return out;
  }
  const op = c => (c.op === undefined ? 1 : c.op);

  // ---------- cuerpos a trazos de pantalla ----------
  // Gira alrededor del eje del proyector y escala desde la lente.
  function mundo(cam, giro, esc, alza) {
    const c = Math.cos(giro), s = Math.sin(giro);
    return p => cam.proyectar([esc * (p[0] * c - p[1] * s), esc * (p[0] * s + p[1] * c), alza + esc * p[2]]);
  }
  const CARAS = [[0, 1, 5, 4, 'frente'], [1, 2, 6, 5, 'lado'], [2, 3, 7, 6, 'fondo'], [3, 0, 4, 7, 'lado'], [4, 5, 6, 7, 'tapa'], [3, 2, 1, 0, 'base']];
  const LUZ = { frente: 0.17, lado: 0.32, tapa: 0.07, fondo: 0.05, base: 0.30 };      // de día la tapa es la más clara
  const esquinas = ([x, y, z, w, d, h]) => [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(e => [x + e[0] * w / 2, y + e[1] * d / 2, z + e[2] * h]);
  const barraPts = ([x1, z1, x2, z2, y, g]) => { const L = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / L * g / 2, nz = (x2 - x1) / L * g / 2, e = g * 0.7;
    return [[x1 - nx, y - e, z1 - nz], [x2 - nx, y - e, z2 - nz], [x2 - nx, y + e, z2 - nz], [x1 - nx, y + e, z1 - nz], [x1 + nx, y - e, z1 + nz], [x2 + nx, y - e, z2 + nz], [x2 + nx, y + e, z2 + nz], [x1 + nx, y + e, z1 + nz]]; };
  const area = q => { let a = 0; for (let i = 0; i < q.length; i++) { const [x1, y1] = q[i], [x2, y2] = q[(i + 1) % q.length]; a += x1 * y2 - x2 * y1; } return a / 2; };
  function casco(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = l => { const h = []; for (const q of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
    return m(p).concat(m(p.reverse()));
  }

  // ---------- pintor ----------
  // op: { dpr, giro, esc, alza, enc (0..1, cuánto prendió), brillo }
  function pintar(ctx, cam, cuerpos, o) {
    const pr = mundo(cam, o.giro || 0, o.esc || 1, o.alza === undefined ? LENTE.z : o.alza), W = cam.an, H = cam.al, toques = [];
    const camino = (q, cierra) => { ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (cierra) ctx.closePath(); };
    const vert = (q, c, a0, a1) => { let y0 = Infinity, y1 = -Infinity; for (const p of q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const g = ctx.createLinearGradient(0, y0, 0, y1 + 0.01); g.addColorStop(0, rgba(c, a0)); g.addColorStop(1, rgba(c, a1)); return g; };
    const filo = (c, a, g) => { ctx.strokeStyle = rgba(mezcla(c, TINTA, 0.12), a); ctx.lineWidth = g; ctx.lineJoin = ctx.lineCap = 'round'; };
    const caras = (pts, c, a, cu) => {
      const q = pts.map(pr), vis = CARAS.map(f => ({ q: [q[f[0]], q[f[1]], q[f[2]], q[f[3]]], n: f[4] })).map(f => Object.assign(f, { v: area(f.q) < 0 }));
      if (cu.hueco) { ctx.setLineDash([4, 4]); for (const f of vis) if (f.v) { camino(f.q, 1); ctx.fillStyle = rgba(c, 0.05 * a); ctx.fill(); filo(c, 0.75 * a, 1.3); ctx.stroke(); } ctx.setLineDash([]); return vis; }
      for (const f of vis) if (!f.v) { camino(f.q, 1); filo(c, 0.22 * a, 1); ctx.stroke(); }
      for (const f of vis) if (f.v) {
        const l = LUZ[f.n]; camino(f.q, 1); ctx.fillStyle = papel(0.86 * a); ctx.fill();
        ctx.fillStyle = vert(f.q, c, l * 0.9 * a, l * 1.7 * a); ctx.fill(); filo(c, 0.95 * a, cu.g || 1.5); ctx.stroke();
      }
      return vis;
    };
    const lejos = c => { let z = 0, n = 0; const p = c.p; if (c.t === 'barra') return pr([(p[0] + p[2]) / 2, p[4], (p[1] + p[3]) / 2])[2]; if (c.t === 'caja' || c.t === 'cil') return pr([p[0], p[1], p[2] + p[5] / 2])[2]; if (c.t === 'punto' || c.t === 'letra') return pr(p)[2]; for (let i = 0; i < p.length; i += 3) { z += pr([p[i], p[i + 1], p[i + 2]])[2]; n++; } return z / n; };
    const orden = cuerpos.filter(c => c.t !== 'letra' && op(c) > 0.01).map(c => [c, lejos(c) + (c.atras || 0)]).sort((a, b) => b[1] - a[1]);
    const letras = [];
    for (const [c] of orden) {
      const a = op(c), col = COLOR[c.c || 't'] || COLOR.t, p = c.p;
      if (c.t === 'caja' || c.t === 'barra') {
        const pts = c.t === 'caja' ? esquinas(p) : barraPts(p), v = caras(pts, col, a, c), fr = v[0].q;
        if (c.txt) letras.push({ x: (fr[0][0] + fr[2][0]) / 2, y: (fr[0][1] + fr[2][1]) / 2, tam: Math.max(14, Math.abs(fr[0][1] - fr[2][1]) * 0.62), partes: [{ t: c.txt, c: c.c, i: c.cur }], a, z: 0 });
        if (c.toca) { const h = casco(v.flatMap(f => f.q)); toques.push({ id: c.toca, q: h, x: h.reduce((s, r) => s + r[0], 0) / h.length, y: h.reduce((s, r) => s + r[1], 0) / h.length }); }
      } else if (c.t === 'cil') {
        const [x, y, z, r0, r1, h] = p, an = (r, zz) => Array.from({ length: 40 }, (_, i) => pr([x + r * Math.cos(i * Math.PI / 20), y + r * Math.sin(i * Math.PI / 20), zz])), b = an(r0, z), t = an(r1, z + h), cs = casco(b.concat(t));
        let x0 = Infinity, x1 = -Infinity; for (const q of cs) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); }
        if (c.hueco) { ctx.setLineDash([4, 4]); camino(cs, 1); ctx.fillStyle = rgba(col, 0.05 * a); ctx.fill(); filo(col, 0.75 * a, 1.3); ctx.stroke(); camino(t, 1); ctx.stroke(); ctx.setLineDash([]); }
        else {
          const g = ctx.createLinearGradient(x0, 0, x1, 0); [[0, 0.52], [0.16, 0.26], [0.42, 0.08], [0.84, 0.28], [1, 0.5]].forEach(([k, v]) => g.addColorStop(k, rgba(col, v * a * (c.lleno || 1))));
          camino(cs, 1); ctx.fillStyle = papel((c.vidrio === undefined ? 0.8 : c.vidrio) * a); ctx.fill(); ctx.fillStyle = g; ctx.fill(); filo(col, 0.9 * a, c.g || 1.5); ctx.stroke();
          camino(t, 1); ctx.fillStyle = rgba(col, 0.2 * a * (c.lleno || 1)); ctx.fill(); ctx.stroke();
        }
        if (c.txt) { const m = pr([x, y - (r0 + r1) / 2, z + h * 0.48]); letras.push({ x: m[0], y: m[1], tam: c.tam || 14, partes: [{ t: c.txt, c: c.c }], a }); }
        if (c.toca) toques.push({ id: c.toca, q: cs, x: (x0 + x1) / 2, y: cs.reduce((s, r) => s + r[1], 0) / cs.length });
      } else if (c.t === 'linea') {
        const q = []; for (let i = 0; i < p.length; i += 3) q.push(pr([p[i], p[i + 1], p[i + 2]]));
        if (c.guion) ctx.setLineDash(c.guion); camino(q);
        if (c.halo !== 0) { ctx.strokeStyle = rgba(col, 0.16 * a * (c.a || 1)); ctx.lineWidth = (c.g || 2) * 3.4; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); }
        ctx.strokeStyle = rgba(c.pura ? col : mezcla(col, TINTA, 0.08), a * (c.a === undefined ? 1 : c.a)); ctx.lineWidth = c.g || 2; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);
      } else if (c.t === 'lamina') {
        const q = []; for (let i = 0; i < p.length; i += 3) q.push(pr([p[i], p[i + 1], p[i + 2]]));
        camino(q, 1); if (c.tapa) { ctx.fillStyle = papel(c.tapa * a); ctx.fill(); } ctx.fillStyle = vert(q, col, (c.a0 === undefined ? c.a || 0.12 : c.a0) * a, (c.a || 0.12) * a); ctx.fill();
        if (c.borde) { filo(col, c.borde * a, c.g || 1.2); ctx.stroke(); }
      } else if (c.t === 'punto') {
        const q = pr(p); ctx.beginPath(); ctx.arc(q[0], q[1], p[3] * 2.4, 0, 7); ctx.fillStyle = rgba(col, 0.22 * a); ctx.fill(); ctx.beginPath(); ctx.arc(q[0], q[1], p[3], 0, 7); ctx.fillStyle = rgba(c.hueco ? PAPEL : col, a); ctx.fill(); if (c.hueco) { ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2; ctx.stroke(); }
      }
    }
    for (const c of cuerpos) if (c.t === 'letra' && op(c) > 0.01) { const q = pr(c.p); letras.push({ x: q[0] + (c.dx || 0), y: q[1] + (c.dy || 0), tam: c.tam || 16, partes: c.partes, ancla: c.ancla, a: op(c), peso: c.peso, dentro: true }); }
    return { toques, letras, W, H };
  }
  // Las letras van después del resplandor, para que nada las lave.
  function escribir(ctx, letras, W, fuente) {
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const l of letras) {
      const f = p => `${p.i ? 'italic ' : ''}${p.peso || l.peso || 700} ${l.tam.toFixed(1)}px ${fuente}`, an = l.partes.map(p => { ctx.font = f(p); return ctx.measureText(p.t).width; }), w = an.reduce((a, b) => a + b, 0);
      let x = l.ancla === 'izq' ? l.x : l.ancla === 'der' ? l.x - w : l.x - w / 2; if (l.dentro) x = Math.max(10, Math.min(W - 10 - w, x));
      ctx.globalAlpha = l.a;
      l.partes.forEach((p, i) => { ctx.font = f(p); ctx.strokeStyle = papel(0.9); ctx.lineWidth = 5; ctx.strokeText(p.t, x, l.y); ctx.fillStyle = rgba(COLOR[p.c || 't'] || COLOR.t, 1); ctx.fillText(p.t, x, l.y); x += an[i]; });
      ctx.globalAlpha = 1;
    }
  }
  // El haz: conos de luz que salen de la lente y se abren hasta lo que sostienen. Es lo que dice de dónde viene la figura.
  function haz(ctx, cam, alto, ancho, f) {
    const pr = cam.proyectar, el = (r, z) => Array.from({ length: 32 }, (_, i) => pr([r * Math.cos(i * Math.PI / 16), r * 0.8 * Math.sin(i * Math.PI / 16), z])), y0 = cam.lente[1];
    ctx.save();
    for (const [k, a] of [[1, 0.16], [0.8, 0.14], [0.58, 0.14], [0.36, 0.16], [0.16, 0.2]]) {
      const q = casco(el(LENTE.r * 0.94 * (0.25 + 0.75 * k), LENTE.z).concat(el(ancho * k, alto))), y1 = pr([0, 0, alto])[1], g = ctx.createLinearGradient(0, y0 + 8, 0, y1);
      g.addColorStop(0, rgba(COLOR.luz, a * 2.2 * f)); g.addColorStop(0.35, rgba(COLOR.luz, a * 1.5 * f)); g.addColorStop(0.8, rgba(COLOR.luz, a * f)); g.addColorStop(1, rgba(COLOR.luz, 0));
      ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  }
  const tocado = (toques, x, y) => {   // el más cercano dentro de 26 px, o el que contiene el punto
    let m = null, d = 26; for (const t of toques) { const e = Math.hypot(t.x - x, t.y - y); if (e < d) { d = e; m = t; } } return m && m.id;
  };
  return { CAMARAS, LENTE, COLOR, camara, entre, pintar, escribir, haz, tocado, suave, casco, clon };
});
