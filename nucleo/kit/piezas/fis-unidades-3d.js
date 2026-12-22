/*
 * Pieza «fis-unidades-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2 y §7): cinco cuerpos con forma de caja (un cajón de madera,
 * un acuario, una zanja, un adobe y un trozo de hielo) que se llenan de cubos por filas, por capas o enteros. No cuenta
 * nada (regla 1): las medidas, el bloque y los rótulos llegan de nucleo/unidades3d.js.
 *
 * datos = { caso, vista, chica, medidas: [largo, ancho, alto], y0, bloque: { de, a, lado }, cotas: [{ eje, texto }], cubos, alt }
 *   en unidades grandes; x es el largo, z el ancho (el frente en z = ancho), y el alto.
 *
 * Los cubos no se arman uno por uno (serían hasta 24 000): el bloque es una sola caja con las juntas dibujadas en sus
 * caras, finas para la unidad chica y gruesas cada 10, donde termina una unidad grande. Las paredes y el terreno que
 * quedan entre la cámara y el cuerpo se esconden en cada cuadro, y las cotas pasan al borde que mira a la cámara.
 * Color: las medidas dadas, naranja (c-o); lo que se cuenta, violeta (c-f), como en toda la unidad. Objetos de prueba.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-f': '#6b3dbd' };
  const OBJ = {
    madera: '#c9a272', maderaOsc: '#8a6a4a', piso: '#d8d0c6', tierra: '#9c7a5b', tierraOsc: '#7d6048', pasto: '#a9b98a',
    adobe: '#b98f66', paja: '#dcc58f', vidrio: '#bcd9e6', marco: '#3c434b', arena: '#dccba4', pez: '#e58a5a', alga: '#6f9a78',
    hielo: '#cfe6f2', limon: '#e6df86', cascara: '#8fae56', tabla: '#c8a67c', piel: '#c99873', polo: '#7f93a8', jean: '#4d5b70',
    acero: '#9aa4ae', cono: '#d98a5c', blanco: '#f3efe8',
  };
  const TINTE = { cajon: 'madera', acuario: 'vidrio', zanja: 'tierra', adobe: 'adobe', hielo: 'hielo' };
  const K = { cajon: 0.86, acuario: 0.8, zanja: 0.82, adobe: 0.84, hielo: 0.72 };
  // Dónde queda el centro del cuadro: el cuerpo y lo que lo acompaña a la izquierda.
  const centro = d => { const [a, b, c] = d.medidas; return [{ cajon: a / 2 - 0.35, zanja: a / 2, hielo: a / 2 - 0.8 }[d.caso] ?? a / 2 - 0.15, d.y0 + c / 2 + (d.caso === 'zanja' ? 0.25 : 0), b / 2]; };
  const alt = d => d.alt || 'Un cuerpo con forma de caja, lleno de cubos: se gira con el dedo.';

  // ---------- Escenario (en unidades grandes) ----------
  // Cada cuerpo: { tipo, en, tam, mat, opaco?, cara?, rz? }. `cara` es la normal hacia afuera de una pared: se esconde
  // cuando la cámara la ve por fuera, para que nunca tape los cubos.
  function escenario(d) {
    const [a, b, c] = d.medidas, y0 = d.y0, out = [];
    const caja = (en, tam, mat, o) => out.push(Object.assign({ tipo: 'caja', en, tam, mat }, o));
    const cil = (en, tam, mat, o) => out.push(Object.assign({ tipo: 'cil', en, tam, mat }, o));
    const esf = (en, tam, mat, o) => out.push(Object.assign({ tipo: 'esf', en, tam, mat }, o));
    const aristas = (g, mat, sinTapa) => {
      for (const y of sinTapa ? [y0] : [y0, y0 + c]) { for (const z of [-g / 2, b + g / 2]) caja([a / 2, y, z], [a + 2 * g, g, g], mat); for (const x of [-g / 2, a + g / 2]) caja([x, y, b / 2], [g, g, b], mat); }
      for (const x of [-g / 2, a + g / 2]) for (const z of [-g / 2, b + g / 2]) caja([x, y0 + c / 2, z], [g, c + g, g], mat);
    };
    if (d.caso === 'cajon') {
      caja([a / 2 - 0.35, -0.09, b / 2], [a + 2.1, 0.08, b + 1], 'piso', { cara: [0, -1, 0] });
      aristas(0.05, 'maderaOsc');
      for (const [y, h] of [[0.16, 0.26], [0.5, 0.26], [0.84, 0.26]]) {
        caja([a / 2, y, -0.03], [a, h, 0.03], 'madera', { cara: [0, 0, -1] }); caja([a / 2, y, b + 0.03], [a, h, 0.03], 'madera', { cara: [0, 0, 1] });
        caja([-0.03, y, b / 2], [0.03, h, b], 'madera', { cara: [-1, 0, 0] }); caja([a + 0.03, y, b / 2], [0.03, h, b], 'madera', { cara: [1, 0, 0] });
      }
      // Una persona de 1,60 m, para sentir el tamaño del cajón.
      const x = -0.75, z = 0.35;
      for (const s of [-0.09, 0.09]) { cil([x + s, 0.36, z], [0.13, 0.76, 0.13], 'jean'); cil([x + s * 2.4, 1.02, z], [0.08, 0.58, 0.08], 'piel'); }
      cil([x, 1.04, z], [0.34, 0.6, 0.22], 'polo'); esf([x, 1.48, z], [0.2, 0.25, 0.22], 'piel'); esf([x, 1.54, z - 0.02], [0.22, 0.19, 0.24], 'marco');
    }
    if (d.caso === 'acuario') {
      caja([a / 2, -0.17, b / 2], [a + 1, 0.16, b + 0.9], 'madera', { cara: [0, -1, 0] });
      aristas(0.05, 'marco');
      // Peces y plantas: se ven a través del vidrio mientras los cubos no los cubren.
      for (const [x, y, z, s] of [[0.36, 1.6, 1.3, 1], [0.66, 2.3, 0.6, -1]]) { const f = a > 1 ? 1 : 0.7; esf([a * x, y, z], [0.46 * f, 0.26 * f, 0.14], 'pez'); out.push({ tipo: 'cono', en: [a * x - 0.29 * f * s, y, z], tam: [0.24 * f, 0.24 * f, 0.06], mat: 'pez', rz: -s * Math.PI / 2 }); }
      for (const [x, h] of [[0.14, 1.9], [0.24, 1.3], [0.86, 1.6]]) out.push({ tipo: 'cono', en: [a * x, h / 2, 0.22], tam: [0.13, h, 0.13], mat: 'alga' });
      caja([a / 2, 1.5, b / 2], [a, c, b], 'vidrio', { opaco: 0.16 });
    }
    if (d.caso === 'zanja') {
      const m = 0.7, h = c, y = -h / 2, t = 0.08;
      caja([a / 2, -h - 0.12, b / 2], [a + 2 * m, 0.16, b + 2 * m], 'tierraOsc', { cara: [0, -1, 0] });
      const lado = (en, tam, cara) => { caja([en[0], y - t / 2, en[1]], [tam[0], h - t, tam[1]], 'tierra', { cara }); caja([en[0], -t / 2, en[1]], [tam[0], t, tam[1]], 'pasto', { cara }); };
      lado([a / 2, -m / 2 - 0.01], [a, m], [0, 0, -1]); lado([a / 2, b + m / 2 + 0.01], [a, m], [0, 0, 1]);
      lado([-m / 2 - 0.01, b / 2], [m, b + 2 * m], [-1, 0, 0]); lado([a + m / 2 + 0.01, b / 2], [m, b + 2 * m], [1, 0, 0]);
      // La pala, clavada en el pasto de atrás, y el montón de tierra; se van con el terreno que los sostiene.
      const atras = { cara: [0, 0, -1] };
      cil([a * 0.3, 0.72, -0.35], [0.05, 0.9, 0.05], 'maderaOsc', atras); caja([a * 0.3, 0.2, -0.35], [0.24, 0.36, 0.03], 'acero', atras); caja([a * 0.3, 1.18, -0.35], [0.2, 0.05, 0.05], 'maderaOsc', atras);
      out.push({ tipo: 'cono', en: [a * 0.78, 0.2, -0.36], tam: [0.66, 0.42, 0.62], mat: 'tierraOsc', cara: [0, 0, -1] });
    }
    if (d.caso === 'adobe') {
      caja([a / 2, -0.09, b / 2 - 0.45], [a + 1.5, 0.14, b + 2.1], 'paja', { cara: [0, -1, 0] });
      // Atrás, un pedazo de muro con otros adobes ya secos, a soga y trabados.
      const L = 1.9, z = -0.85, w = a + 1;
      for (const [f, xs] of [[0, [0, 1]], [1, [0.5]]]) for (const i of xs) for (let x = -0.5 + i * L; x + L * 0.5 <= w + 0.4 && x < a + 0.2; x += 2 * L) caja([x + L / 2, 0.45 + f * 0.98, z], [L - 0.07, 0.92, 0.9], 'adobe', { cara: [0, 0, -1] });
      caja([a / 2, c / 2, b / 2], [a, c, b], 'adobe', { opaco: 0.3 });
    }
    if (d.caso === 'hielo') {
      caja([a / 2 - 1.2, -0.16, b / 2 - 0.22], [a + 4.1, 0.2, b + 1.95], 'tabla', { cara: [0, -1, 0] });
      cil([a / 2, -0.045, b / 2], [a + 0.9, 0.02, b + 0.8], 'hielo', { opaco: 0.7 });
      // Una rodaja de limón de 2,6 cm de ancho apoyada en la tabla: da la escala del hielo, que mide de 1 a 4 cm.
      const lx = -1.75, lz = 0.3;
      cil([lx, 0.02, lz], [2.6, 0.14, 2.6], 'cascara'); cil([lx, 0.05, lz], [2.3, 0.14, 2.3], 'limon');
      for (const g of [0, 60, 120]) caja([lx, 0.125, lz], [2.1, 0.015, 0.05], 'blanco', { ry: rad(g) });
      caja([a / 2, c / 2, b / 2], [a, c, b], 'hielo', { opaco: 0.42 });
    }
    // Con el cuerpo lleno, los cubos ya son el cuerpo: el volumen translúcido solo cambiaría su color.
    return d.cotas.length === 3 ? out.filter(x => !(x.opaco && x.tipo === 'caja')) : out;
  }
  // Una pared se esconde si la cámara (en las unidades del cuerpo) está del lado de afuera.
  const tapa = (c, cam) => !!c.cara && c.cara.reduce((s, n, i) => s + n * (cam[i] - c.en[i] - n * c.tam[i] / 2), 0) > 0;

  // Juntas del bloque: segmentos sobre sus seis caras. finas: cada cubo; gruesas: cada unidad grande y los bordes.
  function juntas(d) {
    const { de, a, lado } = d.bloque, finas = [], gruesas = [];
    for (let eje = 0; eje < 3; eje++) {
      const n = Math.round((a[eje] - de[eje]) / lado), [p, q] = [0, 1, 2].filter(i => i !== eje);
      for (let i = 0; i <= n; i++) {
        const v = de[eje] + i * lado, borde = i === 0 || i === n, grande = Math.abs(v - Math.round(v)) < 1e-6;
        const pt = (x, y) => { const r = [0, 0, 0]; r[eje] = v; r[p] = x; r[q] = y; return r; };
        const esq = [pt(de[p], de[q]), pt(a[p], de[q]), pt(a[p], a[q]), pt(de[p], a[q])];
        for (let j = 0; j < 4; j++) (borde || grande ? gruesas : finas).push([esq[j], esq[(j + 1) % 4]]);
      }
    }
    return { finas, gruesas };
  }
  // Las cotas van en el borde que mira a la cámara: largo y ancho abajo; el alto, en la arista de la izquierda o derecha.
  function cotas(d, cam) {
    const [a, b, c] = d.medidas, y0 = d.y0, g = 0.09, sx = cam[0] >= a / 2, sz = cam[2] >= b / 2;
    const z0 = d.cotas.length === 1 ? d.bloque.de[2] : 0;              // la fila está adelante: su cota va pegada a ella
    const x = s => (s ? a + g : -g), z = s => (s ? b + g : z0 - g), y = y0 - (d.caso === 'zanja' ? 0 : 0.02);
    return d.cotas.map(q => {
      if (q.eje === 'x') return { de: [0, y, z(sz)], a: [a, y, z(sz)], en: [a / 2, y - 0.2, z(sz) + (sz ? 0.2 : -0.2)], texto: q.texto };
      if (q.eje === 'z') return { de: [x(sx), y, 0], a: [x(sx), y, b], en: [x(sx) + (sx ? 0.3 : -0.3), y - 0.12, b / 2], texto: q.texto };
      return { de: [x(!sx), y0, z(sz)], a: [x(!sx), y0 + c, z(sz)], en: [x(!sx) + (sx ? -0.2 : 0.2), y0 + c / 2, z(sz)], texto: q.texto };
    });
  }
  const enCubos = d => { const { de, a } = d.bloque; return d.cotas.length === 1 ? [a[0] + 0.5, a[1] + 0.25, a[2]] : [(de[0] + a[0]) / 2, Math.min(a[1] + 1, d.y0 + d.medidas[2] + 0.35), (de[2] + a[2]) / 2]; };   // la fila es angosta: su rótulo va al final, para no taparla

  // Separa rótulos que se pisan: el de abajo baja lo justo (coordenadas de pantalla).
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((p, q) => cajas[p].y - cajas[q].y).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + c.h) / 2 + 2.5;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano ----------
  function girar(p, giro, inc) {
    const a = rad(giro), b = rad(inc), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const VUELTA = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) / 2, Math.sin(i * Math.PI / 6) / 2]);
  const PUNTOS = {
    caja: [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z]))),
    cil: VUELTA.flatMap(([x, z]) => [[x, -0.5, z], [x, 0.5, z]]),
    esf: VUELTA.flatMap(([p, q]) => [[p, q, 0], [p, 0, q], [0, p, q]]),
    cono: VUELTA.map(([x, z]) => [x, -0.5, z]).concat([[0, 0.5, 0]]),
  };
  function silueta(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = Q => { const s = []; for (const p of Q) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  function dibujar(d) {
    const W = 320, H = 280, E = 47 * K[d.caso], v = d.vista, c0 = centro(d);
    const gira = p => girar(p.map((x, i) => x - c0[i]), v.giro, v.inclinacion), p2 = p => { const q = gira(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    const ci = Math.cos(rad(v.inclinacion)), cam = [-Math.sin(rad(v.giro)) * ci, Math.sin(rad(v.inclinacion)), Math.cos(rad(v.giro)) * ci].map((x, i) => c0[i] + x * 100);
    const poli = c => {
      const cz = Math.cos(c.rz || 0), sz = Math.sin(c.rz || 0), cy = Math.cos(c.ry || 0), sy = Math.sin(c.ry || 0);
      const q = PUNTOS[c.tipo].map(b => { const x = b[0] * c.tam[0], y = b[1] * c.tam[1], z = b[2] * c.tam[2], x1 = x * cz - y * sz; return p2([c.en[0] + x1 * cy + z * sy, c.en[1] + x * sz + y * cz, c.en[2] - x1 * sy + z * cy]); });
      return `<polygon data-prueba="1" points="${pts(silueta(q))}" fill="${OBJ[c.mat]}"${c.opaco ? ` fill-opacity="${c.opaco}"` : ''} stroke="currentColor" stroke-opacity="0.35" stroke-width="0.7"/>`;
    };
    const cs = escenario(d).filter(c => !tapa(c, cam)).map(c => ({ c, z: (c.cara ? -50 : 0) + gira(c.en)[2] })).sort((p, q) => p.z - q.z);
    // El bloque: sus caras visibles y sus juntas (las de las caras que miran a la cámara).
    const { de, a } = d.bloque, caras = [], ve = [0, 1, 2].map(i => cam[i] >= c0[i]);
    for (let e = 0; e < 3; e++) { const [p, q] = [0, 1, 2].filter(i => i !== e), pt = (x, y) => { const r = [0, 0, 0]; r[e] = ve[e] ? a[e] : de[e]; r[p] = x; r[q] = y; return p2(r); }; caras.push([pt(de[p], de[q]), pt(a[p], de[q]), pt(a[p], a[q]), pt(de[p], a[q])]); }
    const enVista = s => [0, 1, 2].some(e => { const w = ve[e] ? a[e] : de[e]; return Math.abs(s[0][e] - w) < 1e-9 && Math.abs(s[1][e] - w) < 1e-9; });
    const J = juntas(d), traza = l => l.filter(enVista).map(s => { const [p, q] = s.map(p2); return `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`; }).join('');
    const lineas = cotas(d, cam), rot = lineas.map(q => ({ texto: q.texto, color: 'c-o', en: q.en })).concat([{ texto: d.cubos, color: 'c-f', en: enCubos(d) }])
      .map(r => { const w = r.texto.length * 6.6, [x, y] = p2(r.en); return { r, w, h: 13, x: Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x)), y: Math.max(14, Math.min(H - 30, y)) }; });
    const ys = separar(rot);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">`
      + cs.filter(x => !x.c.opaco).map(x => poli(x.c)).join('')
      + caras.map(q => `<polygon class="kit-cubos" points="${pts(q)}" fill="var(--c-f, ${VAR['c-f']})" fill-opacity="0.55"/>`).join('')
      + `<path d="${traza(J.finas)}" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="0.5"/><path d="${traza(J.gruesas)}" fill="none" stroke="currentColor" stroke-width="1.1"/>`
      + cs.filter(x => x.c.opaco).map(x => poli(x.c)).join('')
      + lineas.map(q => { const [p, r] = [q.de, q.a].map(p2); return `<line x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(r[0])}" y2="${n1(r[1])}" stroke="var(--c-o, ${VAR['c-o']})" stroke-width="3" stroke-linecap="round"/>`; }).join('')
      + rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--${q.r.color}, ${VAR[q.r.color]})">${esc(q.r.texto)}</text>`).join('') + '</svg>';
  }
  // Presupuesto (docs/3d.md §2): escenario, bloque, juntas (dos) y hasta tres cotas.
  const mallas = d => escenario(d).length + 3 + d.cotas.length;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: () => 7.7,
    construir(T, grupo, d, e, h) {
      const k = K[d.caso], c0 = centro(d), aE = p => p.map((x, i) => (x - c0[i]) * k), V = p => new T.Vector3(...aE(p));
      const oscuro = h.oscuro(), violeta = h.varCss('--c-f', VAR['c-f']), naranja = h.varCss('--c-o', VAR['c-o']);
      const enCuerpo = camara => { const p = grupo.worldToLocal(camara.position.clone()); return [p.x, p.y, p.z].map((x, i) => x / k + c0[i]); };
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG),
        esf: () => new T.SphereGeometry(0.5, h.SEG, 12), cono: () => new T.ConeGeometry(0.5, 1, h.SEG),
      };
      const nada = () => {};
      for (const c of escenario(d)) {
        const m = new T.Mesh(GEO[c.tipo](), h.material(OBJ[c.mat], c.opaco ? { transparent: true, opacity: c.opaco, depthWrite: false } : undefined));
        m.position.copy(V(c.en)); m.rotation.set(0, c.ry || 0, c.rz || 0);
        m.scale.set(...c.tam.map(x => x * k * (c.opaco ? 1.006 : 1)));
        if (c.opaco) m.renderOrder = 6;
        m.raycast = nada;                                              // el escenario no atenúa los rótulos
        if (c.cara) m.onBeforeRender = (r, es, cam) => { const ver = !tapa(c, enCuerpo(cam)); m.material.colorWrite = ver; m.material.depthWrite = ver; };
        grupo.add(m);
      }
      // El bloque de cubos: una caja violeta (con algo del color del objeto) y sus juntas.
      const { de, a } = d.bloque, tono = '#' + new T.Color(violeta).lerp(new T.Color(OBJ[TINTE[d.caso]]), 0.18).getHexString();
      const bloque = new T.Mesh(new T.BoxGeometry(...a.map((x, i) => (x - de[i]) * k)), h.material(tono, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
      bloque.position.copy(V(a.map((x, i) => (x + de[i]) / 2))); bloque.userData.texto = /^1 /.test(d.cubos) ? 'Un solo cubo.' : `${d.cubos} iguales, uno al lado del otro.`; grupo.add(bloque);
      const J = juntas(d), lineas = (l, op) => {
        if (!l.length) return;
        const g = new T.BufferGeometry().setFromPoints(l.flatMap(s => s.map(V)));
        const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(oscuro ? '#1d1330' : '#2d1a55'), transparent: true, opacity: op })); m.raycast = nada; grupo.add(m);
      };
      lineas(J.finas, 0.4); lineas(J.gruesas, 1);
      // Cotas: una barra naranja por cada dirección contada. En cada cuadro pasan al borde que mira a la cámara.
      const barras = d.cotas.map(() => { const m = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 10), h.material(naranja)); m.frustumCulled = false; m.raycast = nada; grupo.add(m); return m; });
      const rotulos = d.cotas.map(q => ({ el: h.etiqueta(new T.Vector3(), q.texto, { color: 'c-o' }) })).concat([{ el: h.etiqueta(new T.Vector3(), d.cubos, { color: 'c-f' }) }]);
      const arriba = new T.Vector3(0, 1, 0);
      const poner = cs => cs.forEach((q, i) => { const p = V(q.de), v = V(q.a).sub(p), L = v.length(), m = barras[i]; m.position.copy(p).addScaledVector(v, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(arriba, v.normalize()); });
      poner(cotas(d, [100, 100, 100]));
      barras.forEach((m, i) => {
        m.onBeforeRender = (r, es, cam) => {
          const cs = cotas(d, enCuerpo(cam)); poner(cs); m.updateMatrixWorld(true);
          if (i) return;
          const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
          const pos = cs.map(q => V(q.en)).concat([V(enCubos(d))]), nd = [];
          const cajas = rotulos.map((q, j) => { const w = q.el.offsetWidth, al = q.el.offsetHeight, v = nd[j] = grupo.localToWorld(pos[j].clone()).project(cam); return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(al / 2 + 2, Math.min(H - al / 2 - 2, (1 - v.y) / 2 * H)), w, h: al }; });
          separar(cajas).forEach((y, j) => { nd[j].y = 1 - 2 * y / H; h.moverEtiqueta(rotulos[j].el, grupo.worldToLocal(nd[j].unproject(cam))); });
        };
      });
      return { tocables: [bloque], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'fis-unidades-3d', dibujar, alt, montar, escenario, juntas, cotas, tapa, separar, mallas, OBJ, VAR };
});
