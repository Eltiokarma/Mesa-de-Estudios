/*
 * Pieza «alg-division-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): D(x) cubos que llegan por partes iguales y, al
 * final, los que quedan sueltos. Cuatro lugares: un almacén, una dulcería, una mesa de cumpleaños y un patio de camiones.
 * No calcula nada (regla 1): cuántos cubos hay, dónde van y cuánto valen D, d, q y r lo da nucleo/division3d.js.
 *
 * datos = {
 *   caso: 'torre' | 'vitrina' | 'torta' | 'camiones', x, k, t (0 a 100), lleno
 *   porciones: [{ u0, u1, desde, camion, dice, bloques: [{ en, tam, tono }] }]   sueltos: [{ en, giro, u0, u1 }]
 *   contorno: { color, puntos } | null    marcados: [bloques] | null    cotas: [{ de, a, color }]
 *   rotulos: [{ id, texto, color, en, ver }]    caja: { min, max }, medida: { W, H, F }    alt
 * }
 * Colores de la unidad: turquesa, el divisor; violeta, el cociente; naranja, el resto. Los objetos son de prueba, con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const motor = nodo ? () => require('../../division3d.js') : () => root.Division3D;
  const api = fabrica(Kit, motor);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const VAR = { 'c-i': '#07746e', 'c-f': '#6b3dbd', 'c-o': '#a95300' };
  // Tonos de los cubos en cada lugar (el tono de cada bloque lo da el motor).
  const CUBOS = {
    torre: ['#e6cfa6', '#d4b98c'], vitrina: ['#f3c9cf', '#fbe3d3', '#dfe6b8', '#f0ebc4'],
    torta: ['#f0d9a4', '#e6c98e', '', '', '#fbf6ee'], camiones: ['#e6cfa6', '#c9d7e2', '#efe0b8', '#d9c4cf'],
  };
  const LINEA = '#5a4030';
  const OBJ = {
    piso: '#cfcac3', pared: '#e4ddd3', cortina: '#b9c1c8', ranura: '#98a2ab', acero: '#8d979f', rueda: '#3d4046', cono: '#e58a6a', franja: '#f7f3ec', tarima: '#b08d63',
    mesada: '#d8c3b2', toldoA: '#e9a7a0', toldoB: '#f7f3ec', frasco: '#c9dfe8', tapa: '#a08a7a', dulceA: '#eec27a', dulceB: '#c7a5c9', dulceC: '#a9cf9f',
    mantel: '#e7dfea', plato: '#f7f3ec', globoA: '#efb0a8', globoB: '#a9c6e2', globoC: '#f0d58a', hilo: '#9a8f88', mango: '#6e3b3b',
    pista: '#9a9ca1', raya: '#f4f1ea', cielo: '#d3e4ec', cerroA: '#a9b79a', cerroB: '#c0c9ad', nieve: '#f7f7f5', cama: '#7f8a94', vidrio: '#cfe3ec',
  };
  const rad = g => g * Math.PI / 180;
  const VISTA = { torre: { giro: -30, inclinacion: 22 }, vitrina: { giro: -28, inclinacion: 30 }, torta: { giro: -38, inclinacion: 24 }, camiones: { giro: -30, inclinacion: 30 } };
  const vistaDe = d => VISTA[d.caso] || VISTA.torre;
  // El encuadre: la escala se ajusta para que la figura, con los sueltos, quepa siempre; al crecer x los cubos se ven más
  // chicos y la figura algo más grande.
  function marco(d) {
    const { min, max } = d.caja, w = max[0] - min[0], h = max[1] - min[1], f = max[2] - min[2];
    const S = Math.max((w + f * 0.6) * 0.8, h * 1.6), K = 4.6 / S * Math.pow(S / 14, 0.15);
    return { K, c: [(min[0] + max[0]) / 2, h * 0.5 + 0.3 / K, (min[2] + max[2]) / 2], suelo: -h * 0.5 * K - 0.3, atras: min[2] * K - (min[2] + max[2]) / 2 * K - 0.75 };
  }
  const aEsc = (m, p) => p.map((v, i) => (v - m.c[i]) * m.K);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Cubos que se reparten en partes iguales: se gira con el dedo.';

  // ---------- El lugar de cada caso, en unidades de la escena: s es el suelo y z0, el plano del fondo ----------
  // { f: 'caja' | 'cil' | 'bola' | 'pared' | 'cerro', mat, en, tam } · fondo: se retira al mirar desde atrás.
  const caja = (mat, x, y, z, a, h, p, o) => Object.assign({ f: 'caja', mat, en: [x, y, z], tam: [a, h, p] }, o || {});
  const cil = (mat, x, y, z, r, h, o) => Object.assign({ f: 'cil', mat, en: [x, y, z], tam: [r, h, r] }, o || {});
  function lugarDe(caso, s, z0) {
    const F = { fondo: true }, cono = (x, z) => [cil('cono', x, s + 0.22, z, 0.17, 0.42, { r2: 0.03 }), caja('cono', x, s + 0.02, z, 0.42, 0.04, 0.42), cil('franja', x, s + 0.24, z, 0.115, 0.1, { r2: 0.085 })];
    if (caso === 'torre') return [
      caja('piso', 0, s - 0.16, -0.1, 7.4, 0.1, 5.8), { f: 'pared', mat: 'pared', en: [0, s + 1.8, z0], tam: [7.4, 3.8], fondo: true },
      caja('cortina', 0.5, s + 1.3, z0 + 0.03, 3, 2.7, 0.05, F), ...[0.45, 0.9, 1.35, 1.8, 2.25].map(y => caja('ranura', 0.5, s + y, z0 + 0.07, 3, 0.05, 0.04, F)),
      caja('ranura', 0.5, s + 2.75, z0 + 0.12, 3.3, 0.28, 0.24, F), ...cono(2.7, z0 + 0.6).map(q => Object.assign(q, F)),
      caja('acero', -2.6, s + 0.95, z0 + 0.5, 0.06, 1.7, 0.06, F), caja('acero', -2.1, s + 0.95, z0 + 0.5, 0.06, 1.7, 0.06, F), caja('acero', -2.35, s + 1.8, z0 + 0.5, 0.56, 0.07, 0.07, F), caja('acero', -2.35, s + 1.2, z0 + 0.5, 0.5, 0.05, 0.05, F), caja('acero', -2.35, s + 0.08, z0 + 0.72, 0.62, 0.05, 0.45, F),
      cil('rueda', -2.35, s + 0.14, z0 + 0.45, 0.17, 0.75, { eje: 'x', fondo: true }),
    ];
    if (caso === 'vitrina') {
      const frasco = (x, m) => [cil(m, x, s + 0.42, z0 + 0.45, 0.27, 0.7, F), cil('tapa', x, s + 0.83, z0 + 0.45, 0.2, 0.13, F)];
      return [caja('mesada', 0, s - 0.17, -0.1, 7.2, 0.12, 5.2), { f: 'pared', mat: 'pared', en: [0, s + 1.8, z0], tam: [7.2, 3.8], fondo: true },
        ...Array.from({ length: 8 }, (_, i) => caja(i % 2 ? 'toldoB' : 'toldoA', -3.15 + i * 0.9, s + 3.15, z0 + 0.42, 0.9, 0.08, 0.95, { rx: 0.5, fondo: true })),
        ...frasco(-2.7, 'dulceA'), ...frasco(-1.9, 'dulceB'), ...frasco(1.9, 'dulceC'), ...frasco(2.7, 'dulceA')];
    }
    if (caso === 'torta') {
      const globo = (x, y, m) => [{ f: 'bola', mat: m, en: [x, y, z0 + 0.35], tam: [0.36, 0.43, 0.36], fondo: true }, cil('hilo', x, (y - 0.4 + s) / 2, z0 + 0.35, 0.012, y - 0.4 - s, F)];
      return [caja('mantel', 0, s - 0.17, -0.1, 7.2, 0.12, 5.2), { f: 'pared', mat: 'pared', en: [0, s + 1.8, z0], tam: [7.2, 3.8], fondo: true },
        ...Array.from({ length: 9 }, (_, i) => ({ f: 'bandera', mat: ['dulceA', 'globoB', 'globoA'][i % 3], en: [-2.8 + i * 0.7, s + 3.05 + 0.03 * (i - 4) ** 2, z0 + 0.05], tam: [0.5, 0.5, 1], fondo: true })),
        ...globo(-2.9, s + 1.75, 'globoA'), ...globo(-2.35, s + 2.2, 'globoB'), ...globo(2.9, s + 1.9, 'globoC')];
    }
    return [caja('pista', 0, s - 0.16, -0.1, 8, 0.1, 5.8), { f: 'pared', mat: 'cielo', en: [0, s + 1.8, z0 - 0.3], tam: [8, 3.8], fondo: true },
      { f: 'cerro', mat: 'cerroB', en: [-1.9, s + 0.95, z0 - 0.26], tam: [3.8, 1.9, 1], fondo: true }, { f: 'cerro', mat: 'cerroA', en: [1.7, s + 1.2, z0 - 0.22], tam: [4.4, 2.4, 1], fondo: true }, { f: 'cerro', mat: 'nieve', en: [1.7, s + 2.12, z0 - 0.2], tam: [1.03, 0.56, 1], fondo: true },
      ...[-2.4, -0.8, 0.8, 2.4].map(x => caja('raya', x, s - 0.1, 2.45, 0.9, 0.02, 0.1)), ...cono(2.8, z0 + 0.4).map(q => Object.assign(q, F))];
  }
  const seVeFondo = (x, z) => z > (x > 0 ? 0.5 : 0.25);
  // El piso que ocupa una parte: se dibuja debajo, del color del divisor (la torta va sobre un plato y no lo lleva).
  const conPiso = d => !!d.contorno && d.caso !== 'torta';

  // Separa los rótulos que se pisan (cajas con centro x, y, ancho w y alto h): sube el de más arriba; devuelve las y.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - 3;
      }
      puestos.push(i);
    });
    // Si el de más arriba se sale del lienzo, todos bajan lo mismo.
    const falta = Math.max(0, ...cajas.map((c, i) => c.h / 2 + 2 - y[i]));
    return falta > 0 ? y.map(v => v + falta) : y;
  }

  // Las rayas entre cubo y cubo, en las seis caras de un bloque (en coordenadas del bloque, desde su centro).
  function rayas(tam) {
    const l = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i <= tam[k]; i++) {
      const u = (k + 1) % 3, w = (k + 2) % 3, P = (a, b) => { const r = [0, 0, 0]; r[k] = i - tam[k] / 2; r[u] = a * tam[u] / 2; r[w] = b * tam[w] / 2; return r; };
      const v = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)]; v.forEach((a, j) => l.push([a, v[(j + 1) % 4]]));
    }
    return l;
  }
  const medio = b => b.en.map((v, i) => v + b.tam[i] / 2);

  // ---------- Respaldo plano ----------
  const n = v => Math.round(v * 10) / 10;
  const col = c => `var(--${c}, ${VAR[c]})`;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const CARAS = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
  function dibujar(d) {
    const v = vistaDe(d), m = marco(d), W = 320, H = 260, E = 54, G = motor();
    const p3 = p => girar(aEsc(m, p), v.giro, v.inclinacion), p2 = p => { const q = p3(p); return [W / 2 + q[0] * E, H / 2 + 10 - q[1] * E]; };
    const linea = (a, b, c, g) => { const p = p2(a), q = p2(b); return `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${c}" stroke-width="${g}" stroke-linecap="round"/>`; };
    const poligono = (l, relleno, o) => `<polygon class="kit-pieza" data-prueba="1" points="${l.map(p => p2(p).map(n).join(',')).join(' ')}" fill="${relleno}" ${o || ''}/>`;
    const s = [], bloques = [];
    if (conPiso(d)) s.push(poligono(d.contorno.puntos, col(d.contorno.color), 'fill-opacity=".35"'));
    for (const p of d.porciones) { const u = G.lugar(p, d.t); if (u.ver) for (const b of p.bloques) bloques.push({ en: b.en.map((q, i) => q + u.mover[i]), tam: b.tam, color: CUBOS[d.caso][b.tono] }); }
    for (const c of d.sueltos) { const u = G.lugar(c, d.t); if (u.ver) bloques.push({ en: c.en.map((q, i) => q + u.mover[i]), tam: [1, 1, 1], color: col('c-o') }); }
    // De atrás hacia adelante; de cada bloque, las tres caras que miran al alumno, con sus rayas.
    bloques.map(b => ({ b, z: p3(medio(b))[2] + b.en[1] * 1e-3 })).sort((a, b) => a.z - b.z).forEach(({ b }) => {
      const c = medio(b);
      for (const [k, sg] of CARAS) {
        const nor = [0, 0, 0]; nor[k] = sg; if (girar(nor, v.giro, v.inclinacion)[2] <= 0) continue;
        const u = (k + 1) % 3, w = (k + 2) % 3, P = (i, j) => { const r = c.slice(); r[k] += sg * b.tam[k] / 2; r[u] = b.en[u] + i; r[w] = b.en[w] + j; return r; };
        s.push(poligono([P(0, 0), P(b.tam[u], 0), P(b.tam[u], b.tam[w]), P(0, b.tam[w])], b.color, `stroke="${LINEA}" stroke-width=".8"`));
        for (let i = 1; i < b.tam[u]; i++) s.push(linea(P(i, 0), P(i, b.tam[w]), LINEA, 0.4));
        for (let j = 1; j < b.tam[w]; j++) s.push(linea(P(0, j), P(b.tam[u], j), LINEA, 0.4));
      }
    });
    for (const c of d.cotas) if (c.color !== 'c-f' || d.lleno) s.push(linea(c.de, c.a, col(c.color), 3));
    if (d.contorno && !conPiso(d) && d.lleno) d.contorno.puntos.forEach((p, i, l) => s.push(linea(p, l[(i + 1) % l.length], col(d.contorno.color), 2.5)));
    const rs = d.rotulos.filter(r => r.ver).map(r => { const p = p2(r.en), w = r.texto.length * 6.6; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, p[0])), y: Math.max(12, Math.min(H - 10, p[1])), w, h: 14 }; }), ys = separar(rs);
    rs.forEach((q, i) => s.push(`<text x="${n(q.x)}" y="${n(ys[i] + 4)}" text-anchor="middle" fill="${q.r.color ? col(q.r.color) : 'currentColor'}" font-size="12" font-weight="700">${esc(q.r.texto)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.x, d.k]);
  const PARTES_CAMION = 6;
  const paredes = d => (d.caso === 'vitrina' ? d.contorno.puntos.length : 0);
  const mallas = d => lugarDe(d.caso, 0, -2).length + d.porciones.reduce((s, p) => s + p.bloques.length + (p.camion ? PARTES_CAMION : 0), 0) + d.sueltos.length + d.cotas.length
    + (d.contorno ? (conPiso(d) ? 1 : d.contorno.puntos.length) : 0) + (d.marcados ? 1 : 0) + paredes(d) + (d.caso === 'torre' || d.caso === 'torta' ? 1 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: 8.6,
    construir(T, grupo, d, e, h) {
      const m = marco(d), K = m.K, V = p => new T.Vector3(...aEsc(m, p)), color = c => h.varCss(`--${c}`, VAR[c]);
      const malla = (geo, c, o) => new T.Mesh(geo, h.material(c, o));
      // El fondo se retira cuando, al girar, quedaría delante de la figura (se decide justo antes de dibujar).
      const fondo = new T.Group(), haciaMi = new T.Vector3(), base = fondo.updateMatrixWorld; grupo.add(fondo);
      fondo.updateMatrixWorld = function (forzar) { base.call(this, forzar); haciaMi.setFromMatrixColumn(this.matrixWorld, 2).normalize(); this.visible = seVeFondo(haciaMi.x, haciaMi.z); };
      for (const q of lugarDe(d.caso, m.suelo, m.atras)) {
        let g;
        const tri = arriba => { const s = new T.Shape(), a = arriba ? 1 : -1; s.moveTo(-q.tam[0] / 2, -a * q.tam[1] / 2); s.lineTo(q.tam[0] / 2, -a * q.tam[1] / 2); s.lineTo(0, a * q.tam[1] / 2); s.closePath(); return new T.ShapeGeometry(s); };
        if (q.f === 'caja') g = malla(new T.BoxGeometry(...q.tam), OBJ[q.mat]);
        else if (q.f === 'bola') { g = malla(new T.SphereGeometry(1, h.SEG, Math.max(8, h.SEG / 2)), OBJ[q.mat]); g.scale.set(...q.tam); }
        else if (q.f === 'cerro' || q.f === 'bandera') g = malla(tri(q.f === 'cerro'), OBJ[q.mat], { side: T.DoubleSide, emissive: new T.Color(OBJ[q.mat]).multiplyScalar(0.25) });
        else if (q.f === 'pared') g = malla(new T.PlaneGeometry(q.tam[0], q.tam[1]), OBJ[q.mat], { emissive: new T.Color(OBJ[q.mat]).multiplyScalar(0.3) });
        else { g = malla(new T.CylinderGeometry(q.r2 === undefined ? q.tam[0] : q.r2, q.tam[0], q.tam[1], h.SEG), OBJ[q.mat]); if (q.eje === 'x') g.rotation.z = Math.PI / 2; }
        if (q.rx) g.rotation.x = q.rx;
        g.position.set(...q.en); (q.fondo ? fondo : grupo).add(g);
        if (q.fondo) { const rayo = g.raycast; g.raycast = function (r, l) { if (fondo.visible) rayo.call(this, r, l); }; }
      }
      const linea = (pares, c, o) => new T.LineSegments(new T.BufferGeometry().setFromPoints(pares.flat()), new T.LineBasicMaterial(Object.assign({ color: new T.Color(c) }, o || {})));
      const deb = (min, tam, mat) => { const b = malla(new T.BoxGeometry(...tam.map(v => v * K)), OBJ[mat]); b.position.copy(V(min.map((v, i) => v + tam[i] / 2))); return b; };
      // Debajo del reparto: el piso del divisor (turquesa), la tarima o el plato.
      if (conPiso(d)) {
        const s = new T.Shape(); d.contorno.puntos.forEach((p, i) => { const q = V(p); if (i) s.lineTo(q.x, -q.z); else s.moveTo(q.x, -q.z); }); s.closePath();
        const g = new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
        const p = malla(g, color(d.contorno.color)); p.position.y = m.suelo - 0.075; grupo.add(p);
      }
      const M = d.medida;
      if (d.caso === 'torre') { const p = malla(new T.BoxGeometry((M.W + 0.7) * K, 0.05, (M.F + 0.7) * K), OBJ.tarima); p.position.copy(V([M.W / 2, 0, M.F / 2])); p.position.y = m.suelo - 0.09; grupo.add(p); }
      if (d.caso === 'torta') { const p = malla(new T.BoxGeometry((M.W + 0.8) * K, 0.06, (M.F + 0.6) * K), OBJ.plato); p.position.copy(V([M.W / 2, 0, M.F / 2])); p.position.y = m.suelo - 0.035; grupo.add(p); }
      // Cada parte igual: sus bloques, con una raya entre cubo y cubo; los camiones traen su carga.
      const porciones = d.porciones.map(p => {
        const g = new T.Group(), l = [];
        for (const b of p.bloques) {
          const c = V(medio(b)), geo = new T.BoxGeometry(...b.tam.map(v => v * K * 0.998)), q = malla(geo, CUBOS[d.caso][b.tono]); q.position.copy(c); g.add(q);
          for (const [a, z] of rayas(b.tam)) l.push([a, z].map(v => new T.Vector3(...v.map(w => w * K * 1.002)).add(c)));
        }
        g.add(linea(l, LINEA, { transparent: true, opacity: 0.55 }));
        if (p.camion) {
          const [x, y, z] = p.camion, a = d.x, tq = color('c-i');
          g.add(deb([x - 0.2, y - 0.35, z - 0.15], [a + 0.4, 0.33, a + 0.3], 'cama'));
          const cab = malla(new T.BoxGeometry(1.5 * K, 2.2 * K, (a + 0.1) * K), tq); cab.position.copy(V([x - 1.15, y + 0.75, z + a / 2])); g.add(cab);
          g.add(deb([x - 1.96, y + 0.9, z + 0.2], [0.12, 0.75, a - 0.4], 'vidrio')); g.add(deb([x - 1.6, y + 0.9, z + a - 0.05], [0.85, 0.75, 0.16], 'vidrio'));
          for (const u of [x - 1.1, x + a * 0.72]) { const r = malla(new T.CylinderGeometry(0.5 * K, 0.5 * K, (a + 0.2) * K, h.SEG), OBJ.rueda); r.rotation.x = Math.PI / 2; r.position.copy(V([u, 0.5, z + a / 2])); g.add(r); }
        }
        g.userData.texto = p.dice; grupo.add(g); return g;
      });
      const sueltos = d.sueltos.map(s => {
        const g = new T.Group(), q = malla(new T.BoxGeometry(K, K, K), color('c-o')); g.add(q);
        g.add(linea(rayas([1, 1, 1]).map(par => par.map(v => new T.Vector3(...v.map(w => w * K * 1.003)))), LINEA));
        g.rotation.y = s.giro; g.userData.texto = 'Un cubo suelto: es parte del resto.'; grupo.add(g); return g;
      });
      // Los vidrios de la vitrina siguen el borde del piso.
      if (d.caso === 'vitrina') d.contorno.puntos.forEach((p, i, l) => {
        const a = V(p), b = V(l[(i + 1) % l.length]), alto = (M.H + 0.35) * K, w = malla(new T.PlaneGeometry(a.distanceTo(b), alto), OBJ.frasco, { transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false });
        w.position.copy(a).lerp(b, 0.5); w.position.y = m.suelo + alto / 2; if (Math.abs(a.z - b.z) > 1e-6) w.rotation.y = Math.PI / 2; w.renderOrder = 4; grupo.add(w);
        grupo.add(linea([[a.clone().setY(m.suelo + alto), b.clone().setY(m.suelo + alto)], [a, a.clone().setY(m.suelo + alto)]], OBJ.acero));
      });
      // Las medidas: el divisor se ve siempre; el cociente, cuando ya llegaron todas las partes.
      const final = new T.Group(); grupo.add(final);
      for (const c of d.cotas) (c.color === 'c-f' ? final : grupo).add(h.barra(V(c.de), V(c.a), 0.03, color(c.color)));
      if (d.contorno && !conPiso(d)) d.contorno.puntos.forEach((p, i, l) => final.add(h.barra(V(p), V(l[(i + 1) % l.length]), 0.028, color(d.contorno.color))));
      if (d.marcados) {
        const l = d.marcados.flatMap(b => { const c = V(medio(b)); return rayas(b.tam).map(([a, z]) => [a, z].map(v => new T.Vector3(...v.map(w => w * K * 1.004)).add(c))); });
        final.add(linea(l, color('c-f')));
      }
      const rotulos = d.rotulos.map(r => ({ pos: V(r.en), ver: r.ver, el: h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}) }));
      // Antes de cada cuadro, también al girar con el dedo, los rótulos que se pisan se separan.
      const testigo = grupo.children.find(o => o.isMesh); testigo.frustumCulled = false;
      testigo.onBeforeRender = (rr, es, camara) => {
        const W = rr.domElement.clientWidth, H = rr.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs).forEach((y, i) => { nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara))); });
      };
      grupo.userData.vivos = { K, porciones, sueltos, final, rotulos, pos: d.sueltos.map(s => V(s.en.map(v => v + 0.5))), listo: null };
      SPEC.mover(T, grupo, d);
      return { tocables: [...porciones, ...sueltos], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos, G = motor();
      if (!q) return false;
      d.porciones.forEach((p, i) => { const u = G.lugar(p, d.t); q.porciones[i].visible = u.ver; q.porciones[i].position.set(...u.mover.map(v => v * q.K)); });
      d.sueltos.forEach((p, i) => { const u = G.lugar(p, d.t); q.sueltos[i].visible = u.ver; q.sueltos[i].position.copy(q.pos[i]).add(new T.Vector3(...u.mover.map(v => v * q.K))); });
      q.final.visible = !!d.lleno;
      d.rotulos.forEach((r, i) => { q.rotulos[i].ver = r.ver; q.rotulos[i].el.style.visibility = r.ver ? '' : 'hidden'; });
      // Al quedar todo repartido, los cubos sueltos laten una vez: señalan el resto, no cambian ninguna medida.
      if (q.listo === false && d.lleno && Kit.ambiente3d && Kit.ambiente3d.pulso) q.sueltos.forEach(g => Kit.ambiente3d.pulso(g));
      q.listo = !!d.lleno;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'alg-division-3d', dibujar, alt, montar, girar, forma, mallas, separar, lugarDe, seVeFondo, vistaDe, marco, rayas, OBJ, VAR, CUBOS };
});
