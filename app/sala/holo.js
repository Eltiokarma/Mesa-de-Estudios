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
 *                                                    clavada: no se corre si otra la pisa (las cifras de una cuenta en columnas)
 *   poli    p = [x, y, z, …] (vértices)              caras [[i, j, k…]] (antihorarias vistas de afuera)
 *   esfera  p = [x, y, z, r]                         txt en el centro
 *   capsula p = [x, y, z, r, x, y, z, r]             enlaces, varillas y globos
 *   flecha  p = [x, y, z, x, y, z]                   g grueso, en metros de la escena
 *   helice  p = [x, y, z, r, desde, hasta, sube]     grados · plano 'v' (de pie, frente al alumno) o 'h' (echada) · punta
 *   torno   p = [x, y, z, r, alto, r, alto, …]       cuerpo redondo de pie (vaso, botella, olla) · abierto: se le ve el borde
 *                                                    liso: true, o los aros donde cambia de forma (globo, matraz): sin un filo por tramo
 *   asa     p = [x, y, z]                            mueve [{ control, dir }]: lo que se arrastra (docs/holograma.md)
 * Cualquiera acepta: m material (madera, vidrio, cobre…: MATERIAL) en vez de c · junto (piezas de un mismo objeto, en orden) ·
 * adentro (lo que guarda ese objeto: se pinta primero, de atrás hacia adelante, y se ve a través de él).
 * También: op · hueco (a trazos) · vidrio (se ve a través) · toca · cuando [de, a] y arco (cómo viaja).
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
  // Los colores de variable del tema claro (regla 4). «t» es la tinta y «luz» el haz. PIEL es el mismo color en un bloque
  // iluminado: más claro, para que un rótulo encima se lea.
  const COLOR = { t: [42, 33, 26], o: [169, 83, 0], i: [7, 116, 110], h: [192, 42, 92], d: [61, 107, 12], f: [107, 61, 189], luz: [255, 252, 244] };
  const PIEL = { t: [236, 230, 216], o: [246, 170, 92], i: [78, 194, 184], h: [240, 128, 146], d: [158, 204, 88], f: [174, 148, 236] };
  // De qué está hecho un objeto de la vida real: [cara, filo, brillo]. Son tonos apagados a propósito: el color vivo queda para
  // las variables (regla 4) y nadie confunde un costal con una magnitud. holo.test.js mide la distancia.
  const MATERIAL = {
    madera: [[212, 182, 144], [92, 66, 42], 0], tabla: [[172, 138, 102], [74, 52, 34], 0], carton: [[204, 180, 146], [98, 74, 50], 0], papel: [[250, 246, 236], [96, 88, 78], 0], yute: [[208, 190, 158], [104, 84, 60], 0],
    vidrio: [[216, 230, 232], [82, 106, 114], 1], agua: [[168, 206, 222], [56, 100, 122], 0.8], sal: [[244, 243, 242], [128, 122, 118], 0], azucar: [[252, 247, 234], [142, 128, 106], 0], tiza: [[246, 244, 238], [128, 122, 114], 0],
    hierro: [[142, 149, 158], [44, 50, 58], 0.8], acero: [[202, 208, 214], [70, 78, 88], 1], bronce: [[190, 168, 116], [88, 70, 36], 0.9], cobre: [[190, 132, 104], [92, 50, 32], 0.9], carbon: [[78, 74, 72], [26, 24, 24], 0.2], plastico: [[226, 226, 220], [92, 92, 90], 0.5],
    barro: [[186, 134, 106], [92, 54, 38], 0.1], adobe: [[198, 170, 138], [102, 76, 54], 0], teja: [[170, 112, 90], [84, 46, 34], 0], cacao: [[134, 90, 66], [54, 32, 24], 0.12], pared: [[242, 236, 222], [112, 102, 88], 0], piedra: [[184, 180, 172], [84, 80, 74], 0], pista: [[128, 126, 122], [58, 56, 54], 0], losa: [[214, 209, 198], [118, 110, 98], 0],
    pasto: [[172, 186, 142], [84, 100, 62], 0], hoja: [[126, 148, 106], [58, 76, 44], 0], caucho: [[168, 166, 162], [58, 56, 54], 0], burro: [[172, 160, 148], [70, 58, 48], 0], naranja: [[226, 172, 112], [132, 82, 34], 0.2], queso: [[240, 222, 168], [136, 108, 54], 0.1], jabon: [[222, 230, 220], [98, 116, 104], 0.4], tela: [[190, 184, 196], [84, 78, 92], 0], noche: [[70, 84, 100], [30, 38, 48], 0.5], mojada: [[132, 128, 150], [58, 54, 72], 0],
    arena: [[222, 202, 166], [122, 98, 66], 0], aceite: [[232, 214, 152], [140, 112, 44], 0.7], chicha: [[214, 186, 130], [116, 86, 44], 0.5], hueso: [[240, 230, 208], [128, 112, 88], 0.1], ladrillo: [[190, 128, 104], [96, 52, 38], 0], oxido: [[158, 104, 80], [82, 46, 32], 0], piel: [[206, 164, 136], [108, 72, 52], 0], mercurio: [[176, 182, 190], [58, 64, 74], 1], llama: [[176, 202, 226], [84, 118, 152], 0.6],
    leche: [[246, 243, 234], [124, 118, 104], 0.2], sulfato: [[150, 188, 216], [48, 88, 120], 0.8], permanganato: [[158, 128, 164], [82, 54, 90], 0.6], azufre: [[232, 220, 160], [138, 122, 60], 0], turbia: [[188, 166, 132], [104, 82, 54], 0], vinagre: [[232, 222, 196], [128, 112, 78], 0.6], cartulina: [[236, 226, 206], [112, 98, 78], 0], goma: [[206, 176, 170], [104, 70, 66], 0.7],
  };
  // Los átomos llevan el color de su elemento, el mismo de toda la química (nucleo/elementos.js): la leyenda los nombra por él.
  const ELEMENTO = { H: [15, 118, 110], C: [107, 107, 107], N: [19, 108, 170], O: [196, 40, 78], Na: [63, 73, 72], Cl: [70, 109, 20], Si: [107, 58, 20], He: [179, 36, 107], Fe: [23, 104, 190] };
  const TINTA = COLOR.t, BLANCO = [255, 255, 255], papel = a => rgba([255, 253, 248], a);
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
      const a = l[i], b = l[j]; let s = 0;
      for (let k = 0; k < 3; k++) { const d = a.bb[k + 3] <= b.bb[k] + E ? (ojo[k] > (a.bb[k + 3] + b.bb[k]) / 2 ? 1 : -1) : b.bb[k + 3] <= a.bb[k] + E ? (ojo[k] > (b.bb[k + 3] + a.bb[k]) / 2 ? -1 : 1) : 0; if (d && s && d !== s) { s = 0; break; } s = s || d; }   // si dos planos dicen lo contrario, ninguno tapa al otro
      if (s > 0) { tapa[i].push(j); faltan[j]++; } else if (s < 0) { tapa[j].push(i); faltan[i]++; }
    }
    const ya = new Array(n).fill(false), out = [];
    for (let v = 0; v < n; v++) { let m = -1, r = -1; for (let i = 0; i < n; i++) { if (ya[i]) continue; if (!faltan[i] && (m < 0 || l[i].z > l[m].z)) m = i; if (r < 0 || l[i].z > l[r].z) r = i; } if (m < 0) m = r; ya[m] = true; out.push(l[m]); for (const j of tapa[m]) faltan[j]--; }
    return out;
  }
  const cajaDe = c => { const p = c.p, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], m = (x, y, z, r = 0) => { [x, y, z].forEach((v, i) => { b[i] = Math.min(b[i], v - r); b[i + 3] = Math.max(b[i + 3], v + r); }); };
    if (c.t === 'caja') for (const q of esquinas(p)) m(q[0], q[1], q[2]);
    else if (c.t === 'cil') { const r = Math.max(p[3], p[4]); m(p[0] - r, p[1] - r, p[2]); m(p[0] + r, p[1] + r, p[2] + p[5]); }
    else if (c.t === 'torno') for (let i = 3; i < p.length; i += 2) { m(p[0] - p[i], p[1] - p[i], p[2] + p[i + 1]); m(p[0] + p[i], p[1] + p[i], p[2] + p[i + 1]); }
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
  // op: { dpr, giro, vuelca, esc, alza, enc (0..1, cuánto prendió), orden }
  function pintar(ctx, cam, cuerpos, o) {
    const pr = mundo(cam, o.giro || 0, o.esc || 1, o.alza === undefined ? LENTE.z : o.alza, o.vuelca || 0), quieto = mundo(cam, 0, o.esc || 1, o.alza === undefined ? LENTE.z : o.alza, o.vuelca || 0), W = cam.an, H = cam.al, toques = [];   // letra con `fija`: la leyenda del borde, que no gira con el cuerpo
    const de = T => c => { if (c.el && ELEMENTO[c.el]) return T === PIEL ? mezcla(ELEMENTO[c.el], BLANCO, 0.16) : mezcla(ELEMENTO[c.el], TINTA, 0.35); if (c.m && !c.c) return MATERIAL[c.m][T === PIEL ? 0 : 1]; const x = T[c.c || 't'] || T.t; return c.de ? mezcla(T[c.de] || T.t, x, c.u) : x; }, color = de(PIEL), tinta = de(COLOR);
    const camino = (q, cierra) => { ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (cierra) ctx.closePath(); };
    const vert = (q, c, a0, a1) => { let y0 = Infinity, y1 = -Infinity; for (const p of q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const g = ctx.createLinearGradient(0, y0, 0, y1 + 0.01); g.addColorStop(0, rgba(c, a0)); g.addColorStop(1, rgba(c, a1)); return g; };
    let ti = TINTA; const filo = (a, g) => { ctx.strokeStyle = rgba(ti, a); ctx.lineWidth = g; ctx.lineJoin = ctx.lineCap = 'round'; };
    // Una cara con la luz de la ventana: arriba a la izquierda.
    const cara = (q, l, col, a, c) => { camino(q, 1); const v = c.vidrio;
      const k = l < 0.5 ? mezcla(mezcla(col, ti, 0.42), col, l * 2) : mezcla(col, BLANCO, (l - 0.5) * 0.52), al = (v === undefined ? 0.96 : v) * a, br = c.m ? MATERIAL[c.m][2] : 0;
      // El pie de cada cara queda un poco más oscuro (ahí llega menos luz); el metal y el vidrio llevan además una franja de reflejo.
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      const g = br ? ctx.createLinearGradient(x0, y0, x0 + (y1 - y0) * 0.5 + (x1 - x0) * 0.6, y1) : ctx.createLinearGradient(0, y0, 0, y1 + 0.01);
      if (br) { g.addColorStop(0, rgba(k, al)); g.addColorStop(0.28, rgba(mezcla(k, BLANCO, 0.6 * br), al)); g.addColorStop(0.42, rgba(k, al)); g.addColorStop(1, rgba(mezcla(k, ti, 0.2), al)); }
      else { g.addColorStop(0, rgba(mezcla(k, BLANCO, 0.12), al)); g.addColorStop(1, rgba(mezcla(k, ti, l > 0.85 ? 0.03 : 0.15), al)); }
      ctx.fillStyle = g; ctx.fill();
      if (!c.sinFilo) { filo((c.m ? 0.6 : 0.72) * a * (c.filo === undefined ? 1 : c.filo), c.g || (c.m ? 1 : 1.2)); ctx.stroke(); } };
    const luzDe = (a, b, c) => { const n = uno(cruz(resta(b, a), resta(c, a))); return 0.5 + 0.5 * (n[0] * SOL[0] + n[1] * SOL[1] + n[2] * SOL[2]); };
    const solido = (pts, caras, col, a, c) => {
      const q = pts.map(pr), rot = pts.map(pr.rota), fs = caras.map(f => { const r = f.map(i => q[i]); return { q: r, v: area(r) < 0, l: 0 , i: f }; });
      if (c.hueco) { ctx.setLineDash([4, 4]); for (const f of fs) if (f.v) { camino(f.q, 1); ctx.fillStyle = rgba(col, 0.16 * a); ctx.fill(); filo(0.75 * a, 1.3); ctx.stroke(); } ctx.setLineDash([]); return fs; }
      if (c.vidrio !== undefined && !c.sinFilo) for (const f of fs) if (!f.v) { camino(f.q, 1); ctx.setLineDash([3, 4]); filo(0.55 * a, 1.1); ctx.stroke(); ctx.setLineDash([]); }
      for (const f of fs) if (f.v) cara(f.q, luzDe(rot[f.i[0]], rot[f.i[1]], rot[f.i[2]]), col, a, c);
      return fs;
    };
    const lejos = c => { let z = 0, n = 0; const p = c.p; if (c.t === 'barra') return pr([(p[0] + p[2]) / 2, p[4], (p[1] + p[3]) / 2])[2]; if (c.t === 'caja' || c.t === 'cil') return pr([p[0], p[1], p[2] + p[5] / 2])[2]; if (c.t === 'torno') return pr([p[0], p[1], p[2] + p[p.length - 1] / 2])[2]; if (c.t === 'punto' || c.t === 'letra' || c.t === 'asa') return pr(p)[2]; if (c.t === 'esfera' || c.t === 'helice') return pr(p)[2]; if (c.t === 'capsula') return (pr(p)[2] + pr([p[4], p[5], p[6]])[2]) / 2; for (let i = 0; i < p.length; i += 3) { z += pr([p[i], p[i + 1], p[i + 2]])[2]; n++; } return z / n; };
    // Las piezas de un objeto (`junto`) se ordenan entre ellas y el objeto entero, con los demás.
    const juntas = l => { const g = new Map(), out = []; for (const x of l) { if (!x.c.junto || !x.bb) { out.push(x); continue; } let u = g.get(x.c.junto); if (!u) { u = { z: 0, bb: x.bb.slice(), de: [] }; g.set(x.c.junto, u); out.push(u); } u.de.push(x); for (let i = 0; i < 3; i++) { u.bb[i] = Math.min(u.bb[i], x.bb[i]); u.bb[i + 3] = Math.max(u.bb[i + 3], x.bb[i + 3]); } }
      for (const u of g.values()) { u.z = u.de.reduce((s, x) => s + x.z, 0) / u.de.length; const den = u.de.filter(x => x.c.adentro).sort((a, b) => b.z - a.z); u.de = [...den, ...apilar(u.de.filter(x => !x.c.adentro).sort((a, b) => a.i - b.i).map((x, i) => Object.assign({}, x, { z: -i })), pr.ojo)]; } return out; };
    // Un cuerpo con `piso` (la altura de su cara de arriba) recibe la sombra de lo que tiene encima; sin él, la recibe la mesa.
    const suelo = o.suelo || cuerpos.reduce((m, c) => c.piso || m, 0);
    let orden = cuerpos.filter(c => c.t !== 'letra' && c.t !== 'asa' && op(c) > 0.01).map((c, i) => ({ c, i, z: lejos(c) + (c.atras || 0), libre: !!c.atras, bb: o.orden && !c.atras ? cajaDe(c) : null })).sort((a, b) => b.z - a.z);
    if (o.orden && pr.ojo) { const hoja = x => !x.libre && x.c.t === 'caja' && x.bb[5] <= suelo + 1e-6, fondo = orden.filter(x => x.c.atras > 0 || hoja(x)), u = juntas(orden.filter(x => !x.libre && !hoja(x)));   // la hoja donde están las cosas va siempre debajo
      orden = [...fondo, ...(u.length < 260 ? apilar(u, pr.ojo) : u).flatMap(x => x.de || x), ...orden.filter(x => x.c.atras < 0)]; }   // `atras` manda: detrás de todo, o delante de todo
    const letras = [], grande = f => { let m = null, x = 0; for (const g of f) if (g.v) { const k = Math.abs(area(g.q)); if (k > x) { x = k; m = g; } } return m; }, centro = q => [q.reduce((s, r) => s + r[0], 0) / q.length, q.reduce((s, r) => s + r[1], 0) / q.length];
    const tocar = (c, h) => { if (c.toca && h.length) { const m = centro(h); toques.push({ id: c.toca, q: h, x: m[0], y: m[1] }); } };
    // Un cuerpo que se puede tocar o que se busca lleva un filo marcado alrededor.
    const cerco = (h, a) => { camino(h, 1); ctx.strokeStyle = rgba(TINTA, 0.9 * a); ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke(); };
    // La sombra que da cada cuerpo sobre la mesa, con el mismo sol que aclara sus caras: dice qué está apoyado y qué flota.
    const DA = { caja: 1, poli: 1, cil: 1, torno: 1, esfera: 1, capsula: 1, flecha: 1, barra: 1 };
    const puntosDe = c => { const p = c.p, aro = (x, y, z, r) => Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6), z]), bola = (x, y, z, r) => [...aro(x, y, z, r), [x, y, z + r], [x, y, z - r]];
      if (c.t === 'caja') return esquinas(p); if (c.t === 'barra') return barraPts(p); if (c.t === 'cil') return [...aro(p[0], p[1], p[2], p[3]), ...aro(p[0], p[1], p[2] + p[5], p[4])]; if (c.t === 'esfera') return bola(p[0], p[1], p[2], p[3]);
      if (c.t === 'capsula') return [...bola(p[0], p[1], p[2], p[3]), ...bola(p[4], p[5], p[6], p[7])]; const out = []; if (c.t === 'torno') { for (let i = 3; i < p.length; i += 2) out.push(...aro(p[0], p[1], p[2] + p[i + 1], p[i])); return out; }
      if (c.t === 'flecha') { const g = (c.g || 0.006) * 0.8, h = [p[3] - p[0], p[4] - p[1]], n = Math.hypot(...h) || 1; for (const e of [-g, g]) out.push([p[0] - h[1] / n * e, p[1] + h[0] / n * e, p[2]], [p[3] - h[1] / n * e * 0.4, p[4] + h[0] / n * e * 0.4, p[5]]); return out; }
      for (let i = 0; i < p.length; i += 3) out.push([p[i], p[i + 1], p[i + 2]]); return out; };
    const sombras = () => {
      const w = o.giro || 0, k = 0.8, sx = -SOL[0] / SOL[2] * k, sy = -SOL[1] / SOL[2] * k, dx = sx * Math.cos(w) + sy * Math.sin(w), dy = -sx * Math.sin(w) + sy * Math.cos(w), LEJOS = 6000, m = ctx.getTransform ? ctx.getTransform().a : o.dpr || 1; let hay = false; ctx.save(); ctx.beginPath();
      for (const { c } of orden) { if (!DA[c.t] || c.hueco || c.sinSombra || op(c) < 0.45 || (c.vidrio !== undefined && c.vidrio < 0.35 && c.m !== 'vidrio')) continue; const ps = puntosDe(c); if (Math.max(...ps.map(q => q[2])) < suelo + 0.004 / pr.esc) continue;
        const h = casco(ps.map(q => { const z = Math.max(0, q[2] - suelo), r = pr([q[0] + dx * z, q[1] + dy * z, suelo]); return [r[0], r[1]]; })); h.forEach((q, i) => (i ? ctx.lineTo(q[0] - LEJOS, q[1]) : ctx.moveTo(q[0] - LEJOS, q[1]))); ctx.closePath(); hay = true; }
      if (hay) { ctx.shadowColor = 'rgba(58,40,24,.34)'; ctx.shadowBlur = 7 * m; ctx.shadowOffsetX = LEJOS * m; ctx.shadowOffsetY = 0; ctx.fillStyle = '#000'; ctx.fill(); } ctx.restore();
    };
    // Va encima de la hoja o del tablero donde están las cosas y debajo de todo lo que se levanta de él.
    // Un tablero parado (más alto que hondo) también se levanta: la sombra no le cae encima.
    let faltaSombra = !!o.orden && !o.sinSombra; const parado = c => { const b = cajaDe(c); return b[5] - b[2] > 2 * (b[4] - b[1]); };
    for (const { c } of orden) {
      if (faltaSombra && (!(c.atras > 0) || parado(c)) && DA[c.t] && cajaDe(c)[5] > suelo + 0.004 / pr.esc) { faltaSombra = false; sombras(); }
      const a = op(c), col = color(c), p = c.p; ti = tinta(c);
      if (c.t === 'caja' || c.t === 'barra' || c.t === 'poli') {
        const pts = c.t === 'caja' ? esquinas(p) : c.t === 'barra' ? barraPts(p) : Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), v = solido(pts, c.t === 'poli' ? c.caras : SEIS, col, a, c);
        if (c.txt) { const m = c.t === 'poli' || c.cara === 'grande' ? grande(v) : c.cara === 'tapa' ? v[4] : v[0]; if (m) { const [x, y] = centro(m.q), ys = m.q.map(r => r[1]), al = Math.max(...ys) - Math.min(...ys); letras.push({ x, y, tam: c.tam || Math.max(14, al * 0.62), partes: [{ t: c.txt, c: c.ctxt || c.c, i: c.cur }], a, z: 0 }); } }
        if (c.toca || c.cerco) { const h = casco(v.flatMap(f => f.q)); tocar(c, h); if (c.cerco) cerco(h, a); }
      } else if (c.t === 'esfera') {
        const q = pr(p), r = Math.max(1, p[3] * pr.esc * cam.f / q[2]) * (c.lazo ? 0.84 : 1);
        // lazo: la envoltura de un caramelo, con sus dos puntas torcidas.
        if (c.lazo && !c.hueco) for (const s of [-1, 1]) { const u = [0.86 * s, -0.51 * s], w = [0.51, 0.86], pt = (d, e) => [q[0] + r * (u[0] * d + w[0] * e), q[1] + r * (u[1] * d + w[1] * e)]; camino([pt(0.8, -0.14), pt(1.62, -0.56), pt(1.42, -0.18), pt(1.68, 0.06), pt(1.42, 0.26), pt(1.56, 0.6), pt(0.8, 0.14)], 1); ctx.fillStyle = rgba(mezcla(col, BLANCO, 0.42), a); ctx.fill(); filo(0.6 * a, 1); ctx.stroke(); }
        const g = ctx.createRadialGradient(q[0] - r * 0.35, q[1] - r * 0.42, r * 0.08, q[0], q[1], r); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7);
        if (c.hueco) { ctx.setLineDash([4, 4]); ctx.fillStyle = rgba(col, 0.1 * a); ctx.fill(); filo(0.8 * a, 1.3); ctx.stroke(); ctx.setLineDash([]); }
        else { const v = (c.vidrio === undefined ? 0.97 : c.vidrio) * a; g.addColorStop(0, rgba(mezcla(col, BLANCO, 0.75), v)); g.addColorStop(0.45, rgba(col, v)); g.addColorStop(1, rgba(mezcla(col, ti, 0.45), v)); ctx.fillStyle = g; ctx.fill(); filo(0.75 * a, 1.2); ctx.stroke(); }
        if (c.cerco) { ctx.beginPath(); ctx.arc(q[0], q[1], r + 3, 0, 7); ctx.strokeStyle = rgba(TINTA, 0.9 * a); ctx.lineWidth = 2.6; ctx.stroke(); }
        if (c.txt) letras.push({ x: q[0], y: q[1], tam: c.tam || Math.max(13, Math.min(22, r * 1.05)), partes: [{ t: c.txt, c: c.ctxt || 't' }], a });
        tocar(c, Array.from({ length: 12 }, (_, i) => [q[0] + r * Math.cos(i * Math.PI / 6), q[1] + r * Math.sin(i * Math.PI / 6)]));
      } else if (c.t === 'capsula') {
        const q0 = pr(p), q1 = pr([p[4], p[5], p[6]]), r0 = Math.max(0.6, p[3] * pr.esc * cam.f / q0[2]), r1 = Math.max(0.6, p[7] * pr.esc * cam.f / q1[2]), ci = (q, r) => Array.from({ length: 22 }, (_, i) => [q[0] + r * Math.cos(i * Math.PI / 11), q[1] + r * Math.sin(i * Math.PI / 11)]), h = casco(ci(q0, r0).concat(ci(q1, r1)));
        let nx = -(q1[1] - q0[1]), ny = q1[0] - q0[0]; const m = Math.hypot(nx, ny) || 1, R = Math.max(r0, r1); nx = nx / m * R; ny = ny / m * R; if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; } const mx = (q0[0] + q1[0]) / 2, my = (q0[1] + q1[1]) / 2, g = m > 0.5 ? ctx.createLinearGradient(mx + nx, my + ny, mx - nx, my - ny) : ctx.createRadialGradient(mx - R * 0.3, my - R * 0.3, 1, mx, my, R);
        camino(h, 1); const v = (c.vidrio === undefined ? 0.97 : c.vidrio) * a;
        if (c.hueco) { ctx.setLineDash([4, 4]); ctx.fillStyle = rgba(col, 0.08 * a); ctx.fill(); filo(0.8 * a, 1.2); ctx.stroke(); ctx.setLineDash([]); }
        else { g.addColorStop(0, rgba(mezcla(col, BLANCO, 0.5), v)); g.addColorStop(0.5, rgba(col, v)); g.addColorStop(1, rgba(mezcla(col, ti, 0.4), v)); ctx.fillStyle = g; ctx.fill(); if (!c.sinFilo) { filo(0.7 * a, 1.1); ctx.stroke(); } }
        if (c.txt) letras.push({ x: mx, y: my, tam: c.tam || 15, partes: [{ t: c.txt, c: c.ctxt || 't' }], a }); if (c.cerco) cerco(h, a); tocar(c, h);
      } else if (c.t === 'flecha') {
        const A = [p[0], p[1], p[2]], B = [p[3], p[4], p[5]], L = Math.hypot(...resta(B, A)); if (L < 1e-6) continue;
        const g = c.g || 0.006, u = uno(resta(B, A)), e1 = uno(cruz(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0])), e2 = cruz(u, e1), hl = Math.min(L * 0.55, g * 5), rh = Math.min(g * 1.9, hl * 0.42), an = (d, r) => Array.from({ length: 18 }, (_, i) => { const w = i * Math.PI / 9, cs = Math.cos(w) * r, sn = Math.sin(w) * r; return pr([0, 1, 2].map(k => A[k] + u[k] * d + e1[k] * cs + e2[k] * sn)); });
        const base = an(L - hl, rh), pt = pr(B), punta = casco(base.concat([pt])), rs = Math.min(g / 2, rh * 0.55), palo = casco(an(0, rs).concat(an(L - hl, rs)));
        const dib = q => { camino(q, 1); if (c.hueco) { ctx.setLineDash([4, 4]); ctx.fillStyle = rgba(col, 0.12 * a); ctx.fill(); filo(0.85 * a, 1.2); ctx.stroke(); ctx.setLineDash([]); return; } ctx.fillStyle = rgba(col, a); ctx.fill(); filo(0.85 * a, 1); ctx.stroke(); };
        const lejosB = pr(B)[2] > pr(A)[2]; if (lejosB) { dib(punta); dib(palo); } else { dib(palo); dib(punta); camino(base, 1); }
        tocar(c, casco(palo.concat(punta)));
      } else if (c.t === 'torno') {
        // Un cuerpo de torno: los tramos del perfil comparten filo, así se lee como una sola pieza.
        const [x, y, z] = p, N = 30, an = (r, zz) => Array.from({ length: N }, (_, i) => pr([x + r * Math.cos(i * 2 * Math.PI / N), y + r * Math.sin(i * 2 * Math.PI / N), z + zz])), aros = []; for (let i = 3; i < p.length; i += 2) aros.push(an(Math.max(1e-6, p[i]), p[i + 1]));
        const tr = c.liso ? [0, ...(c.liso === true ? [] : c.liso)].map((d, i, l) => casco(aros.slice(d, (l[i + 1] === undefined ? aros.length - 1 : l[i + 1]) + 1).flat())) : aros.slice(1).map((b, i) => casco(aros[i].concat(b))), v = (c.vidrio === undefined ? 0.98 : c.vidrio) * a, br = c.m ? MATERIAL[c.m][2] : 0, tapa = aros[aros.length - 1], vid = c.vidrio !== undefined, unir = () => { ctx.beginPath(); for (const h of tr) { h.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); } };
        const tinte = h => { let x0 = Infinity, x1 = -Infinity; for (const q of h) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); } const g = ctx.createLinearGradient(x0, 0, x1, 0); for (const [k, m2] of br ? [[0, -0.22], [0.12, 0.1], [0.24, 0.75 * br], [0.36, 0.1], [0.66, -0.08], [0.9, -0.42], [1, -0.2]] : [[0, 0.02], [0.28, 0.3], [0.6, 0], [1, -0.36]]) g.addColorStop(k, rgba(m2 >= 0 ? mezcla(col, BLANCO, m2) : mezcla(col, ti, -m2), vid && k > 0.2 && k < 0.3 ? Math.min(1, v * 1.7) : v)); return g; };
        if (c.hueco) { ctx.setLineDash([4, 4]); unir(); ctx.fillStyle = rgba(col, 0.1 * a); ctx.fill(); filo(0.75 * a, 1.2); for (const h of c.liso ? tr : [aros[0], tapa]) { camino(h, 1); ctx.stroke(); } ctx.setLineDash([]); }
        else {
          if (!c.sinFilo) { filo(0.7 * a, (c.g || 1.1) * 2); unir(); if (vid) ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1; }
          if (vid) { unir(); ctx.fillStyle = tinte(tr.flat()); ctx.fill(); } else tr.forEach(h => { camino(h, 1); ctx.fillStyle = tinte(h); ctx.fill(); });
          if (p[p.length - 2] > 1e-5) { camino(tapa, 1); ctx.fillStyle = c.abierto ? rgba(vid ? BLANCO : mezcla(col, ti, 0.45), vid ? 0.18 * a : a) : rgba(mezcla(col, BLANCO, 0.35), v); ctx.fill(); if (!c.sinFilo) { filo(0.6 * a, 1); ctx.stroke(); } }
        }
        const cs = casco(tr.flat()); if (c.txt) { const m = pr([x, y - p[3], z + p[p.length - 1] * 0.48]); letras.push({ x: m[0], y: m[1], tam: c.tam || 14, partes: [{ t: c.txt, c: c.ctxt || 't' }], a }); } if (c.cerco) cerco(cs, a); tocar(c, cs);
      } else if (c.t === 'cil') {
        const [x, y, z, r0, r1, h] = p, an = (r, zz) => Array.from({ length: 40 }, (_, i) => pr([x + r * Math.cos(i * Math.PI / 20), y + r * Math.sin(i * Math.PI / 20), zz])), b = an(r0, z), t = an(r1, z + h), cs = casco(b.concat(t));
        let x0 = Infinity, x1 = -Infinity; for (const q of cs) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); }
        if (c.hueco) { ctx.setLineDash([4, 4]); camino(cs, 1); ctx.fillStyle = rgba(col, 0.05 * a); ctx.fill(); filo(0.75 * a, 1.3); ctx.stroke(); camino(t, 1); ctx.stroke(); ctx.setLineDash([]); }
        else {
          const g = ctx.createLinearGradient(x0, 0, x1, 0), v = (c.vidrio === undefined ? 0.96 : Math.max(0.4, c.vidrio)) * a; (c.m && MATERIAL[c.m][2] ? [[0, -0.2], [0.24, 0.7], [0.4, 0.05], [0.7, -0.1], [0.92, -0.45], [1, -0.2]] : [[0, 0.1], [0.28, 0.35], [0.6, 0], [1, -0.4]]).forEach(([k, m]) => g.addColorStop(k, rgba(m >= 0 ? mezcla(col, BLANCO, m) : mezcla(col, ti, -m), v)));
          camino(cs, 1); ctx.fillStyle = g; ctx.fill(); filo(0.72 * a, c.g || 1.2); ctx.stroke(); camino(t, 1); ctx.fillStyle = rgba(mezcla(col, BLANCO, 0.42), v); ctx.fill(); ctx.stroke();
        }
        if (c.txt) { const m = pr([x, y - (r0 + r1) / 2, z + h * 0.48]); letras.push({ x: m[0], y: m[1], tam: c.tam || 14, partes: [{ t: c.txt, c: c.ctxt || c.c }], a }); }
        if (c.cerco) cerco(cs, a); if (c.toca) toques.push({ id: c.toca, q: cs, x: (x0 + x1) / 2, y: cs.reduce((s, r) => s + r[1], 0) / cs.length });
      } else if (c.t === 'linea' || c.t === 'helice') {
        const q = []; if (c.t === 'helice') { if (Math.abs(p[5] - p[4]) < 0.5) continue; for (const v of helice(p, c.plano)) q.push(pr(v)); } else for (let i = 0; i < p.length; i += 3) q.push(pr([p[i], p[i + 1], p[i + 2]]));
        const al = a * (c.a === undefined ? 1 : c.a), g = c.g || 2; if (c.guion) ctx.setLineDash(c.guion); camino(q); ctx.lineJoin = ctx.lineCap = 'round';
        ctx.strokeStyle = rgba(BLANCO, 0.55 * al); ctx.lineWidth = g + 2.4; ctx.stroke(); ctx.strokeStyle = rgba(ti, al); ctx.lineWidth = g; ctx.stroke();
        ctx.setLineDash([]);
        if (c.punta && q.length > 1) { const e = q[q.length - 1]; let k = q.length - 2; while (k > 0 && Math.hypot(e[0] - q[k][0], e[1] - q[k][1]) < 9) k--; const w = Math.atan2(e[1] - q[k][1], e[0] - q[k][0]), s = 6 + g * 2; ctx.beginPath(); ctx.moveTo(e[0] + Math.cos(w) * 3, e[1] + Math.sin(w) * 3); ctx.lineTo(e[0] - s * Math.cos(w - 0.45), e[1] - s * Math.sin(w - 0.45)); ctx.lineTo(e[0] - s * Math.cos(w + 0.45), e[1] - s * Math.sin(w + 0.45)); ctx.closePath(); ctx.fillStyle = rgba(ti, al); ctx.fill(); }
      } else if (c.t === 'lamina') {
        const q = []; for (let i = 0; i < p.length; i += 3) q.push(pr([p[i], p[i + 1], p[i + 2]])); const f = 2.1;
        camino(q, 1); if (c.tapa) { ctx.fillStyle = papel(c.tapa * a); ctx.fill(); } ctx.fillStyle = vert(q, col, Math.min(1, (c.a0 === undefined ? c.a || 0.12 : c.a0) * f) * a, Math.min(1, (c.a || 0.12) * f) * a); ctx.fill();
        if (c.borde) { if (c.guion) ctx.setLineDash(c.guion); filo(c.borde * a, c.g || 1.2); ctx.stroke(); ctx.setLineDash([]); }
        if (c.txt) { const [x, y] = centro(q); letras.push({ x, y, tam: c.tam || 15, partes: [{ t: c.txt, c: c.ctxt || c.c }], a }); } if (c.cerco) cerco(q, a); tocar(c, q);
      } else if (c.t === 'punto') {
        const q = pr(p); ctx.beginPath(); ctx.arc(q[0], q[1], p[3] * 1.7, 0, 7); ctx.fillStyle = rgba(BLANCO, 0.7 * a); ctx.fill(); ctx.beginPath(); ctx.arc(q[0], q[1], p[3], 0, 7); ctx.fillStyle = c.hueco ? rgba(BLANCO, a) : rgba(ti, a); ctx.fill(); if (c.hueco) { ctx.strokeStyle = rgba(ti, a); ctx.lineWidth = 2; ctx.stroke(); }
        tocar(c, [[q[0] - 14, q[1] - 14], [q[0] + 14, q[1] - 14], [q[0] + 14, q[1] + 14], [q[0] - 14, q[1] + 14]]);
      }
    }
    // Un texto escrito sobre una hoja acostada (`cabe`: cuánto mide su renglón en la escena) crece y se achica con la hoja.
    const renglon = (c, q) => { const r = pr([c.p[0], c.p[1] + c.cabe, c.p[2]]); return Math.min(1.35, Math.max(0.74, (q[1] - r[1]) / (c.salto || 17))); };
    for (const c of cuerpos) if (c.t === 'letra' && op(c) > 0.01) { const q = (c.fija ? quieto : pr)(c.p); const f = c.cabe ? renglon(c, q) : c.pinta ? Math.abs(pr([c.p[0] + c.pinta, c.p[1], c.p[2]])[0] - q[0]) / (c.tam || 16) : 1; letras.push({ k: c.k, quieta: !!(c.dentro || c.fija || c.clavada || c.cabe || c.pinta), pinta: !!c.pinta, x: q[0] + (c.dx || 0), y: q[1] + (c.dy || 0) * f, tam: (c.tam || 16) * f, partes: c.partes, ancla: c.ancla, a: op(c), peso: c.peso, cabe: !!(c.cabe || c.pinta), dentro: true, sola: !!o.orden && !c.clavada }); }
    // Las asas: un anillo claro con dos puntas, en la dirección en que se puede jalar.
    const asas = []; for (const c of cuerpos) if (c.t === 'asa') {
      const q = pr(c.p), ejes = (c.mueve || []).map(m => { const r = pr(c.p.map((v, i) => v + m.dir[i])); return { control: m.control, dx: r[0] - q[0], dy: r[1] - q[1] }; }); asas.push({ x: q[0], y: q[1], ejes, ...(c.toma ? { toma: c.toma, en: c.en, base: c.base.map(b => { const r = pr(c.p.map((v, i) => v + b[i] * 10)); return [(r[0] - q[0]) / 10, (r[1] - q[1]) / 10]; }) } : null) }); ti = tinta(c);
      ctx.beginPath(); ctx.arc(q[0], q[1], 11, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill(); ctx.strokeStyle = rgba(ti, 1); ctx.lineWidth = 2.6; ctx.stroke(); ctx.beginPath(); ctx.arc(q[0], q[1], 3.4, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
      for (const m of ejes) for (const s of [1, -1]) { const w = Math.atan2(m.dy * s, m.dx * s), x = q[0] + Math.cos(w) * 21, y = q[1] + Math.sin(w) * 21; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7 * Math.cos(w - 0.6), y - 7 * Math.sin(w - 0.6)); ctx.moveTo(x, y); ctx.lineTo(x - 7 * Math.cos(w + 0.6), y - 7 * Math.sin(w + 0.6)); ctx.lineCap = 'round'; ctx.lineWidth = 2.6; ctx.stroke(); }
    }
    if (o.letra && o.letra !== 1) for (const l of letras) if (!l.cabe) l.tam *= o.letra;
    return { toques, letras, asas, W, H, orden: orden.map(x => x.c.k) };
  }
  // Dónde caben las letras. Antes de pintar una escena se mira dónde cae cada letra y cada línea; la letra que pisa a otra, o a la
  // que una línea le pasa por encima, se corre lo mínimo hasta un sitio libre. No se tocan las que van escritas en una cara
  // (dentro, fija, clavada, cabe, o un rótulo sobre un aparato chico). Devuelve { k: [dx, dy] }, que `mover` suma al escribir.
  const MUDO = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {}, width: 0 })), set: (t, k, v) => { t[k] = v; return true; } });
  function acomodar(ctx, cam, cuerpos, o, W, fuente, techo) {
    const sale = {}, letras = pintar(MUDO, cam, cuerpos, o).letras.filter(l => l.a > 0.3 && l.partes.some(p => String(p.t).trim())); if (!letras.length || !o.orden) return sale;
    const pr = mundo(cam, o.giro || 0, o.esc || 1, o.alza === undefined ? LENTE.z : o.alza, o.vuelca || 0), trazos = [], chicos = [], bolas = [], asas = [], de3 = (p, i) => pr([p[i], p[i + 1], p[i + 2]]);
    for (const c of cuerpos) { if (op(c) < 0.25) continue; const p = c.p;
      if (c.t === 'linea' && (c.g || 2) >= 1.6 || c.t === 'flecha') { const q = []; for (let i = 0; i + 2 < p.length; i += 3) q.push(de3(p, i)); trazos.push(q); }
      else if (c.t === 'capsula' && Math.max(p[3], p[7]) < 0.08) trazos.push([de3(p, 0), de3(p, 4)]);
      else if (c.t === 'asa') { const q = pr(p); asas.push([q[0] - 15, q[1] - 15, q[0] + 15, q[1] + 15]); }
      else if (c.t === 'esfera' && !c.vidrio) { const q = pr(p), z = pr([p[0] + p[3], p[1], p[2]]), R = Math.abs(z[0] - q[0]); if (R > 6 && R < 60) bolas.push([q[0] - R, q[1] - R, q[0] + R, q[1] + R]); }
      else if ((c.t === 'caja' || c.t === 'poli' || c.t === 'torno' || c.t === 'cil') && c.vidrio === undefined && !c.hueco) { const q = c.t === 'caja' ? esquinas(p).map(pr) : c.t === 'poli' ? p.reduce((a, _, i) => (i % 3 ? a : [...a, de3(p, i)]), []) : []; if (c.t === 'torno' || c.t === 'cil') { const R = c.t === 'cil' ? Math.max(p[3], p[4]) : Math.max(...p.filter((_, i) => i > 2 && i % 2)), h = p[p.length - 1]; for (const x of [-R, R]) for (const z of [0, h]) q.push(pr([p[0] + x, p[1], p[2] + z])); }
        const xs = q.map(v => v[0]), ys = q.map(v => v[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; if (b[2] - b[0] < 120 && b[3] - b[1] < 74) chicos.push(b); } }
    const f = (l, p) => `${p.i ? 'italic ' : ''}${p.peso || l.peso || 700} ${(p.sub ? l.tam * 0.64 : l.tam).toFixed(1)}px ${fuente}`, puestas = [];
    for (const l of letras) { l.w = l.partes.reduce((a, p) => { ctx.font = f(l, p); return a + ctx.measureText(p.t).width; }, 0); l.x0 = l.ancla === 'izq' ? l.x : l.ancla === 'der' ? l.x - l.w : l.x - l.w / 2; l.x0 = Math.max(10, Math.min(W - 10 - l.w, l.x0)); l.h = l.tam * 0.52; l.firme = l.quieta || !l.sola || chicos.some(b => l.x > b[0] && l.x < b[2] && l.y > b[1] && l.y < b[3] && b[2] - b[0] > l.w * 0.6); }
    const pisa = (l, x, y, r) => { const a = Math.min(x + l.w, r[2]) - Math.max(x, r[0]) + 3, b = Math.min(y + l.h, r[3]) - Math.max(y - l.h, r[1]) + 0.5; return a > 0 && b > 0 ? Math.min(a, 60) * b : 0; }, caja = l => [l.x0, l.y - l.h, l.x0 + l.w, l.y + l.h];
    // Cuántos px de línea pasan por dentro de la caja de la letra (se le quita el borde: tocarla apenas no estorba).
    const cruza = (x0, y0, x1, y1) => { let n = 0; for (const q of trazos) for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1], bx = q[i][0] - ax, by = q[i][1] - ay; let u = 0, v = 1; for (const [d, e, g] of [[bx, x0 - ax, x1 - ax], [by, y0 - ay, y1 - ay]]) { if (Math.abs(d) < 1e-6) { if (e > 0 || g < 0) { u = 2; break; } } else { const m = e / d, w = g / d; u = Math.max(u, Math.min(m, w)); v = Math.min(v, Math.max(m, w)); } } if (v > u) n += (v - u) * Math.hypot(bx, by); } return n; };
    for (const l of letras) if (l.firme) puestas.push(caja(l));
    for (const l of letras) { if (l.firme) continue; const nuevas = [...chicos, ...bolas].filter(b => !pisa(l, l.x0, l.y, b)), faltan = letras.filter(m => m !== l && !m.firme && !m.ya).map(caja), costo = (dx, dy) => { const x = l.x0 + dx, y = l.y + dy; if (x < 8 || x + l.w > W - 8 || (techo && y - l.h < techo)) return 1e6; let c = Math.abs(dx) * 0.7 + Math.abs(dy); for (const r of puestas) { const a = pisa(l, x, y, r); if (a) c += 60 + a; } for (const r of asas) if (pisa(l, x, y, r)) c += 40; for (const r of nuevas) if (pisa(l, x, y, r) > 40) c += 26; for (const r of faltan) { const a = pisa(l, x, y, r); if (a) c += 12 + a * 0.2; } const n = cruza(x + 2, y - l.h * 0.72, x + l.w - 2, y + l.h * 0.72); return n > 3 ? c + 14 + Math.min(n, 40) * 0.9 : c; };
      let mejor = [0, 0], m = costo(0, 0); if (m > 0) for (let dy = -30; dy <= 30; dy += 3) for (let dx = -64; dx <= 64; dx += 8) { if (Math.abs(dx) * 0.7 + Math.abs(dy) >= m) continue; const c = costo(dx, dy); if (c < m) { m = c; mejor = [dx, dy]; } }
      l.ya = true; l.x0 += mejor[0]; l.y += mejor[1]; puestas.push(caja(l)); if (mejor[0] || mejor[1]) sale[l.k] = mejor; }
    return sale;
  }
  // Cuántas parejas de letras se pisan todavía, ya acomodadas. Con esto la sala sabe si a la escena le falta alto (holo-sala.js, tallaDe).
  function pisados(ctx, cam, cuerpos, o, W, fuente, techo) {
    const letras = mover(pintar(MUDO, cam, cuerpos, o).letras, null, acomodar(ctx, cam, cuerpos, o, W, fuente, techo), 1).filter(l => l.a > 0.3 && l.partes.some(p => String(p.t).trim())), h = l => l.tam * 0.36; let n = 0;
    for (const l of letras) { l.w = l.partes.reduce((a, p) => { ctx.font = `${p.peso || l.peso || 700} ${(p.sub ? l.tam * 0.64 : l.tam).toFixed(1)}px ${fuente}`; return a + ctx.measureText(p.t).width; }, 0); l.x0 = l.ancla === 'izq' ? l.x : l.ancla === 'der' ? l.x - l.w : l.x - l.w / 2; }
    for (let i = 0; i < letras.length; i++) for (let j = i + 1; j < letras.length; j++) { const a = letras[i], b = letras[j]; if (Math.min(a.x0 + a.w, b.x0 + b.w) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y + h(a), b.y + h(b)) - Math.max(a.y - h(a), b.y - h(b)) > 1) n++; }
    return n;
  }
  // Suma lo que se corrió cada letra; de una escena a la siguiente pasa de un sitio al otro sin saltar (u de 0 a 1).
  const mover = (letras, a, b, u) => { for (const l of letras) { const v = (a && a[l.k]) || [0, 0], w = (b && b[l.k]) || (a && a[l.k] && !b ? v : [0, 0]); l.x += v[0] + (w[0] - v[0]) * u; l.y += v[1] + (w[1] - v[1]) * u; } return letras; };
  // Las letras van después del resplandor, para que nada las lave. En una escena con orden, dos letras no se pisan: la que
  // llega después se corre hacia arriba o hacia abajo lo justo.
  function escribir(ctx, letras, W, fuente, techo) {
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const puestas = [];
    for (const l of letras) {
      const f = p => `${p.i ? 'italic ' : ''}${p.peso || l.peso || 700} ${(p.sub ? l.tam * 0.64 : l.tam).toFixed(1)}px ${fuente}`, an = l.partes.map(p => { ctx.font = f(p); return ctx.measureText(p.t).width; }), w = an.reduce((a, b) => a + b, 0);
      let x = l.ancla === 'izq' ? l.x : l.ancla === 'der' ? l.x - w : l.x - w / 2, y = l.y; if (l.dentro) x = Math.max(10, Math.min(W - 10 - w, x));
      if (l.sola) { const h = l.tam * 1.12, choca = v => puestas.find(r => x < r[2] + 3 && x + w > r[0] - 3 && v - h / 2 < r[3] && v + h / 2 > r[1]); if (techo && y - h / 2 < techo) y = techo + h / 2; if (choca(y)) for (let d = 2; d < 44; d += 2) { if (!choca(y - d) && (!techo || y - d - h / 2 >= techo)) { y -= d; break; } if (!choca(y + d)) { y += d; break; } } }
      if (l.a > 0.3) puestas.push([x, y - l.tam * 0.56, x + w, y + l.tam * 0.56]);
      ctx.globalAlpha = l.a; if (l.pinta) { pintada(ctx, l, x, y, an, f); ctx.globalAlpha = 1; continue; }
      // Primero el halo de todas las partes y después las letras: así el halo de una no muerde la última letra de la anterior.
      const x0 = x;
      [0, 1].forEach(tinta => { x = x0; ctx.strokeStyle = papel(0.92); ctx.lineWidth = 5; l.partes.forEach((p, i) => { const b = y + (p.sub ? l.tam * 0.3 : 0); ctx.font = f(p); if (tinta) { ctx.fillStyle = rgba(COLOR[p.c || 't'] || TINTA, 1); ctx.fillText(p.t, x, b); if (p.vec) { const v = b - l.tam * 0.56, z = x + an[i] - 0.5; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 1, v); ctx.lineTo(z, v); ctx.moveTo(z - 3, v - 2.4); ctx.lineTo(z, v); ctx.lineTo(z - 3, v + 2.4); ctx.stroke(); } } else ctx.strokeText(p.t, x, b); x += an[i]; }); });
      ctx.globalAlpha = 1;
    }
  }
  // Una letra pintada sobre un papel: va sin halo. Un trozo puede llevar su resaltador (`marca`: i continuo, o a rayas, f a puntos;
  // con `solo: 'raya'`, solo el subrayado), su tacha y su propia fuerza (`op`).
  const TRAZO = { i: [], o: [5.5, 3.2], f: [0.1, 4.4] };
  function pintada(ctx, l, x, y, an, f) {
    const h = l.tam, g = ctx.globalAlpha, k = h / 13.4; let u = x;
    l.partes.forEach((p, i) => {
      const w = an[i]; ctx.font = f(p); const v = p.pre ? ctx.measureText(p.t.slice(0, p.pre)).width : 0; ctx.globalAlpha = g * (p.op === undefined ? 1 : p.op);
      if (p.marca) { const c = COLOR[p.marca]; if (p.solo !== 'raya') { ctx.fillStyle = rgba(c, 0.26); ctx.fillRect(u + v - 1.5 * k, y - h * 0.6, w - v + 3 * k, h * 1.16); } ctx.strokeStyle = rgba(c, 1); ctx.lineWidth = 2.1 * k; ctx.lineCap = p.marca === 'f' ? 'round' : 'butt'; ctx.setLineDash(TRAZO[p.marca].map(z => z * k)); ctx.beginPath(); ctx.moveTo(u + v, y + h * 0.54); ctx.lineTo(u + w, y + h * 0.54); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = rgba(COLOR[p.c || 't'] || TINTA, 1); ctx.fillText(p.t, u, y);
      if (p.tacha) { ctx.globalAlpha = g; ctx.strokeStyle = rgba(TINTA, 1); ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.moveTo(u + v - 1, y + h * 0.04); ctx.lineTo(u + w + 1, y + h * 0.04); ctx.stroke(); } u += w; });
  }
  // La sombra suave de lo que está sobre el disco.
  function sombra(ctx, cam, rx, ry, f) {
    const [x, y] = cam.lente, a = rx * cam.pxm * 1.25, b = Math.max(10, ry * cam.pxm * 0.42); ctx.save(); ctx.translate(x, y + 2); ctx.scale(1, b / a);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, `rgba(48,36,24,${0.42 * f})`); g.addColorStop(0.55, `rgba(48,36,24,${0.2 * f})`); g.addColorStop(1, 'rgba(48,36,24,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, a, 0, 7); ctx.fill(); ctx.restore();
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
    const al = LENTE.z + 0.004 + f * sn * lo, pr = mundo(cam, 0, lo, al, v); return { esc: lo, alza: al, y0, cs, px: Math.abs(pr([1, -f * 0.2, h / 2])[0] - pr([0, -f * 0.2, h / 2])[0]) };   // px: lo que mide en pantalla una unidad de la escena
  }
  // Los objetos de una escena tienen nombre (`actos`, holo-taller.js). `con` deja fuera los que todavía no salen: lo que no
  // pertenece a ningún objeto se ve siempre, y la escena no cambia de tamaño ni de sitio al ir apareciendo.
  function con(a, guardados) {
    if (!a || !a.actos || !guardados || !guardados.size) return a;
    const fuera = new Set(a.actos.filter(x => guardados.has(x[0])).flatMap(x => x[1])); return Object.assign({}, a, { cuerpos: a.cuerpos.filter(c => !fuera.has(c.k)) });
  }
  // Lo que cambia sin parar (un ángulo que gira solo, un control bajo el dedo) no se anima: se sigue. Con una transición
  // por cuadro, cada una empezaría de cero antes de avanzar y el dibujo se quedaría quieto mientras los números corren.
  const seguido = (u, t) => { u.racha = t - (u.antes === undefined ? -Infinity : u.antes) < 260 ? (u.racha || 0) + 1 : 0; u.antes = t; return u.racha >= 2; };
  return { CAMARAS, LENTE, COLOR, PIEL, MATERIAL, ELEMENTO, camara, entre, con, seguido, pintar, acomodar, pisados, mover, escribir, haz, sombra, encuadrar, apilar, tocado, suave, casco, clon };
});
