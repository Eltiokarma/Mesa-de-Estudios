/*
 * Pieza «alg-factores-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): piezas de madera que se rearman solas hasta
 * formar un bloque cuyas medidas son los factores de un polinomio. Cinco lugares: el banco de un taller, un almacén, la
 * mesa de un escultor, un parque y una obra. No calcula nada (regla 1): qué piezas hay, dónde está cada una en t y
 * cuánto miden los factores lo da nucleo/factores3d.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   escena, caso: 'tablas' | 'caja' | 'esquina' | 'banca' | 'muesca', x, b, t (0 a 100)
 *   piezas: las del motor (pose(pieza, t) da su lugar)      falta: { min, tam, texto } | null, lo que se quitó (naranja)
 *   cotas: [{ de, a, color, texto, etq }]                   contorno: { color, puntos, texto?, en? } | null
 *   areas: [{ en, texto }], titulo: { en, texto } | null    suelto, armado, vista, centro, distancia, alt
 * }
 * Colores de la unidad: turquesa, el factor que se saca; violeta, el otro factor; naranja, lo que falta. La madera va en
 * cuatro tonos, uno por tipo de pieza, con una raya cada decímetro. Los objetos del lugar son de prueba, con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const motor = nodo ? () => require('../../factores3d.js') : () => root.Factores3D;
  const api = fabrica(Kit, motor);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-i': '#07746e', 'c-f': '#6b3dbd', 'c-o': '#a95300' };
  const MADERA = ['#ecd5ae', '#cda671', '#b9906b', '#dcc3a4'], VETA = '#5a4030';
  const OBJ = {
    banco: '#b3aaa0', bancoOsc: '#93877b', pared: '#e4ddd3', acero: '#b4bcc4', mango: '#6e3b3b', lata: '#8fa9bd', piso: '#cfcac3', carton: '#d3bb98', cinta: '#efe6d2',
    estante: '#7d8894', cielo: '#cfe3ef', marco: '#f4f1ec', tapete: '#a9b6c2', papel: '#f7f4ee', pasto: '#b9c9a3', camino: '#ddd2c0', tronco: '#9a8674', copa: '#93ac86',
    farol: '#454c55', luz: '#fbeec2', arena: '#d9cdb8', ladrillo: '#c98f7c', junta: '#e3d8cc', cono: '#e58a6a', franja: '#f7f3ec', saco: '#c9c5bd',
  };
  const K = 0.25;                                   // dm → escena
  const vistaDe = d => d.vista || { giro: -28, inclinacion: 24 };
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => { const c = cen(d); return p.map((v, i) => (v - c[i]) * K); };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Piezas de madera que forman un bloque: se gira con el dedo.';

  // ---------- El lugar de cada caso (en dm; el apoyo está en y = 0) ----------
  // { f: 'caja', en, tam } · { f: 'cil', en, r, r2?, h, eje? } · { f: 'bola', en, r } · { f: 'pared', en, tam: [ancho, alto] }
  // La pared mira hacia adelante y no se ve desde atrás: al girar no tapa las piezas.
  const caja = (mat, x, y, z, a, h, p) => ({ f: 'caja', mat, en: [x, y, z], tam: [a, h, p] });
  const cil = (mat, x, y, z, r, h, o) => Object.assign({ f: 'cil', mat, en: [x, y, z], r, h }, o || {});
  function lugar(caso) {
    if (caso === 'tablas') return [
      caja('banco', 5, -0.4, 2.5, 17, 0.8, 11), caja('bancoOsc', 5, -1.4, 2.5, 16, 1.2, 10), { f: 'pared', mat: 'pared', en: [5, 4.6, -3], tam: [17, 9.2] },
      caja('acero', 6.6, 7.4, -2.8, 4.4, 1, 0.1), caja('mango', 9.4, 7.4, -2.75, 1.3, 1.5, 0.3),                                  // serrucho
      caja('mango', 1.4, 6.2, -2.75, 0.4, 3.4, 0.3), caja('acero', 1.4, 8, -2.7, 1.9, 0.8, 0.6),                                    // martillo
      cil('lata', -1.7, 0.9, 5.6, 0.8, 1.8), cil('mango', -1.5, 2.3, 5.6, 0.12, 2.2), cil('cinta', -1.9, 2.2, 5.4, 0.12, 2),
    ];
    if (caso === 'caja') return [
      caja('piso', 4, -0.7, 3, 19, 0.4, 14), caja('bancoOsc', 3.6, -0.25, 0.8, 9.6, 0.5, 1), caja('bancoOsc', 3.6, -0.25, 7.6, 9.6, 0.5, 1), caja('bancoOsc', 3.6, -0.25, 4.2, 9.6, 0.5, 1),
      caja('estante', -3.4, 4, -3.2, 0.3, 9, 0.3), caja('estante', 11.6, 4, -3.2, 0.3, 9, 0.3), caja('estante', 4.1, 2.6, -3.2, 15.3, 0.25, 2.2), caja('estante', 4.1, 6.4, -3.2, 15.3, 0.25, 2.2),
      caja('carton', -1.2, 3.9, -3.2, 3, 2.3, 1.9), caja('cinta', -1.2, 3.9, -3.2, 0.5, 2.35, 1.95), caja('carton', 9.2, 3.6, -3.2, 3.4, 1.7, 1.9), caja('cinta', 9.2, 3.6, -3.2, 0.5, 1.75, 1.95),
      caja('carton', 1.6, 7.6, -3.2, 2.6, 2.1, 1.9), caja('cinta', 1.6, 7.6, -3.2, 0.5, 2.15, 1.95), caja('carton', 7.4, 7.5, -3.2, 3.6, 1.9, 1.9), caja('cinta', 7.4, 7.5, -3.2, 0.5, 1.95, 1.95),
    ];
    if (caso === 'esquina') return [
      caja('banco', 5.4, -0.45, 2.6, 18, 0.6, 11.5), caja('tapete', 5.4, -0.08, 2.6, 16, 0.15, 9.6), { f: 'pared', mat: 'pared', en: [5.4, 4.6, -3.1], tam: [18, 9.5] },
      caja('cielo', 5.4, 5.4, -3.05, 7, 5.6, 0.05), caja('marco', 5.4, 5.4, -3, 0.25, 5.6, 0.12), caja('marco', 5.4, 8.3, -3, 7.5, 0.3, 0.2), caja('marco', 5.4, 2.5, -3, 7.9, 0.35, 0.5), caja('marco', 1.8, 5.4, -3, 0.3, 5.8, 0.2), caja('marco', 9, 5.4, -3, 0.3, 5.8, 0.2),
      caja('papel', 11, 0.04, 5.4, 3, 0.06, 2.4), cil('mango', 11.2, 0.2, 5.6, 0.1, 2.6, { eje: 'x' }),
    ];
    if (caso === 'banca') return [
      cil('pasto', 4.5, -0.3, 2.4, 10, 0.5), caja('camino', 4.5, -0.02, 7.2, 14, 0.06, 2.2),
      cil('tronco', -2.6, 2.4, -2.8, 0.55, 5), { f: 'bola', mat: 'copa', en: [-2.6, 6.4, -2.8], r: 2.4 }, { f: 'bola', mat: 'copa', en: [-1, 5.4, -3.2], r: 1.6 }, { f: 'bola', mat: 'copa', en: [-4, 5.3, -2.4], r: 1.5 },
      cil('farol', 9.4, 3.6, -2.6, 0.16, 7.4), cil('farol', 9.4, 0.2, -2.6, 0.5, 0.5), { f: 'bola', mat: 'luz', en: [9.4, 7.8, -2.6], r: 0.75 }, cil('farol', 9.4, 8.6, -2.6, 0.75, 0.35, { r2: 0.2 }),
    ];
    const muro = [];
    for (let f = 0; f < 5; f++) for (let i = 0; i < 5; i++) muro.push(caja('ladrillo', -1.6 + i * 2.7 + (f % 2) * 1.35, 0.6 + f * 1.25, -3.2, 2.5, 1.08, 1.2));
    return [caja('arena', 4.4, -0.35, 2, 18, 0.7, 13), caja('junta', 4.4, 3.1, -3.2, 14, 6.2, 0.9)].concat(muro, [
      caja('cono', -0.9, 0.12, 7, 1.8, 0.24, 1.8), cil('cono', -0.9, 1.45, 7, 0.7, 2.5, { r2: 0.1 }), cil('franja', -0.9, 1.45, 7, 0.47, 0.55, { r2: 0.34 }),
      caja('saco', 10.4, 0.5, 0, 2.8, 1, 1.9), caja('saco', 10.5, 1.45, 0, 2.6, 0.9, 1.8),
    ]);
  }

  // Lo que está detrás de las piezas, y si se ve según hacia dónde apunta el frente de la escena (x a la derecha, z hacia
  // quien mira). Con el frente a la izquierda se deja más margen: por ahí llega girando la figura al abrir.
  const deFondo = q => q.en[2] < -2;
  const seVeFondo = (x, z) => z > (x > 0 ? 0.55 : 0.3);

  // ---------- Respaldo plano ----------
  const n = v => Math.round(v * 10) / 10;
  const col = c => `var(--${c}, ${VAR[c]})`;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const CARAS = [[0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 5, 4], [2, 3, 7, 6], [0, 1, 3, 2], [4, 5, 7, 6]];
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 58, F = motor();
    const p3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = p3(p); return [W / 2 + q[0] * E, H / 2 + 14 - q[1] * E]; };
    const media = l => [0, 1, 2].map(i => l.reduce((s, q) => s + q[i], 0) / l.length);
    const caras = [];
    for (const p of d.piezas) {
      const e = F.esquinas(p, d.t), c = p3(media(e));
      for (const f of CARAS) { const m = p3(media(f.map(i => e[i]))); if (m[2] > c[2] + 1e-6) caras.push({ z: m[2], puntos: f.map(i => p2(e[i])), tono: p.tono }); }
    }
    caras.sort((a, b) => a.z - b.z);
    return { W, H, caras, p2 };
  }
  // Los rótulos que se ven en t: los de las piezas sueltas o los del bloque armado.
  function rotulos(d) {
    const F = motor(), out = [];
    for (const p of d.piezas) if (p.rotulo) out.push({ id: `p-${p.id}`, texto: p.rotulo, color: null, en: enPieza(F, p, 0), ver: d.suelto });
    if (d.titulo) out.push({ id: 'titulo', texto: d.titulo.texto, color: null, en: d.titulo.en, ver: d.suelto });
    if (d.falta) out.push({ id: 'falta', texto: d.falta.texto, color: 'c-o', en: d.falta.min.map((m, i) => m + d.falta.tam[i] * (i === 0 ? 0.8 : i === 1 ? 1.15 : 0.8)), ver: d.suelto });
    d.cotas.forEach((c, i) => out.push({ id: `c${i}`, texto: c.texto, color: c.color, en: c.de.map((v, k) => (v + c.a[k]) / 2 + c.etq[k]), ver: d.armado }));
    if (d.contorno && d.contorno.texto) out.push({ id: 'contorno', texto: d.contorno.texto, color: d.contorno.color, en: d.contorno.en, ver: d.armado });
    d.areas.forEach((a, i) => out.push({ id: `a${i}`, texto: a.texto, color: 'c-f', en: a.en, ver: d.armado }));
    return out;
  }
  // En la cara de adelante de la pieza (donde está más cerca de quien mira).
  function enPieza(F, p, t) { const e = F.esquinas(p, t), q = F.pose(p, t).en; return [q[0], q[1], Math.max(...e.map(v => v[2]))]; }
  function dibujar(d) {
    const pl = plano(d), s = [], linea = (a, b, c, g) => { const p = pl.p2(a), q = pl.p2(b); return `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${col(c)}" stroke-width="${g}" stroke-linecap="round"/>`; };
    for (const c of pl.caras) s.push(`<polygon class="kit-pieza" data-prueba="1" points="${c.puntos.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${MADERA[c.tono]}" stroke="${VETA}" stroke-width="1" stroke-linejoin="round"/>`);
    if (d.armado) {
      for (const c of d.cotas) s.push(linea(c.de, c.a, c.color, 3));
      if (d.contorno) d.contorno.puntos.forEach((p, i, l) => s.push(linea(p, l[(i + 1) % l.length], d.contorno.color, 2.5)));
    }
    if (d.suelto && d.falta) for (const [a, b] of aristas(d.falta)) s.push(linea(a, b, 'c-o', 1.5));
    for (const r of rotulos(d)) if (r.ver) { const p = pl.p2(r.en); s.push(`<text x="${n(Math.max(40, Math.min(280, p[0])))}" y="${n(p[1] + 4)}" text-anchor="middle" fill="${r.color ? col(r.color) : 'currentColor'}" stroke="#fff" stroke-width="3" paint-order="stroke" font-size="12" font-weight="700">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }
  function aristas(c) {
    const e = Array.from({ length: 8 }, (_, i) => [0, 1, 2].map(k => c.min[k] + ((i >> k) & 1) * c.tam[k])), out = [];
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) out.push([e[i], e[i | b]]);
    return out;
  }

  const forma = d => JSON.stringify([d.caso, d.x, d.b]);
  const mallas = d => lugar(d.caso).length + d.piezas.length + d.cotas.length * 3 + (d.contorno ? d.contorno.puntos.length : 0) + (d.falta ? 12 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => d.distancia || 6.6,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aEsc(d, p)), color = c => h.varCss(`--${c}`, VAR[c]), arriba = new T.Vector3(0, 1, 0);
      const malla = (geo, c, o) => new T.Mesh(geo, h.material(c, o));
      // El fondo se retira cuando, al girar, quedaría delante de las piezas. Se decide al actualizar la matriz, justo
      // antes de dibujar: girar con el dedo no llama a mover.
      const fondo = new T.Group(), haciaMi = new T.Vector3(), base = fondo.updateMatrixWorld; grupo.add(fondo);
      fondo.updateMatrixWorld = function (forzar) { base.call(this, forzar); haciaMi.setFromMatrixColumn(this.matrixWorld, 2).normalize(); this.visible = seVeFondo(haciaMi.x, haciaMi.z); };
      for (const q of lugar(d.caso)) {
        let m;
        if (q.f === 'caja') m = malla(new T.BoxGeometry(...q.tam.map(v => v * K)), OBJ[q.mat]);
        else if (q.f === 'bola') m = malla(new T.SphereGeometry(q.r * K, h.SEG, Math.max(8, h.SEG / 2)), OBJ[q.mat]);
        else if (q.f === 'pared') m = malla(new T.PlaneGeometry(q.tam[0] * K, q.tam[1] * K), OBJ[q.mat], { emissive: new T.Color(OBJ[q.mat]).multiplyScalar(0.3) });
        else { m = malla(new T.CylinderGeometry((q.r2 === undefined ? q.r : q.r2) * K, q.r * K, q.h * K, h.SEG), OBJ[q.mat]); if (q.eje === 'x') m.rotation.z = Math.PI / 2; }
        m.position.copy(V(q.en)); (deFondo(q) ? fondo : grupo).add(m);
        // Retirado, el fondo tampoco atenúa los rótulos (el rayo que busca qué los tapa no mira si algo es visible).
        if (deFondo(q)) { const rayo = m.raycast; m.raycast = function (r, l) { if (fondo.visible) rayo.call(this, r, l); }; }
      }
      // Cada pieza: la madera, sus aristas y una raya cada decímetro en sus caras.
      const piezas = d.piezas.map(p => {
        const g = new T.Group(), s = p.tam.map(v => v * K), geo = new T.BoxGeometry(...s.map(v => v * 0.996));
        g.add(malla(geo, MADERA[p.tono]));
        const borde = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(...s)), new T.LineBasicMaterial({ color: new T.Color(VETA) })); g.add(borde);
        const l = [], q = 0.502;
        for (let k = 0; k < 3; k++) for (let i = 1; i < p.tam[k]; i++) {
          const c = (i - p.tam[k] / 2) * K, u = (k + 1) % 3, w = (k + 2) % 3;
          const P = (a, b) => { const r = [0, 0, 0]; r[k] = c; r[u] = a * s[u] * q; r[w] = b * s[w] * q; return new T.Vector3(...r); };
          const v = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)]; v.forEach((a, j) => l.push(a, v[(j + 1) % 4]));
        }
        if (l.length) g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(l), new T.LineBasicMaterial({ color: new T.Color(VETA), transparent: true, opacity: 0.22 })));
        g.userData.texto = `Pieza de ${p.tam.join(' × ')} dm: ${p.tam[0] * p.tam[1] * p.tam[2]} dm³.`;
        grupo.add(g); return g;
      });
      // Lo que falta (naranja), solo con las piezas sueltas; las medidas de los factores, solo con el bloque armado.
      const suelto = new T.Group(), armado = new T.Group(); grupo.add(suelto); grupo.add(armado);
      if (d.falta) for (const [a, b] of aristas(d.falta)) suelto.add(h.barra(V(a), V(b), 0.018, color('c-o')));
      for (const c of d.cotas) {
        const a = V(c.de), b = V(c.a); armado.add(h.barra(a, b, 0.022, color(c.color)));
        for (const q of [a, b]) { const m = malla(new T.CylinderGeometry(0.07, 0.07, 0.025, 14), color(c.color)); m.position.copy(q); m.quaternion.setFromUnitVectors(arriba, b.clone().sub(a).normalize()); armado.add(m); }
      }
      if (d.contorno) d.contorno.puntos.forEach((p, i, l) => armado.add(h.barra(V(p), V(l[(i + 1) % l.length]), 0.022, color(d.contorno.color))));
      const etqs = rotulos(d).map(r => h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}));
      grupo.userData.vivos = { piezas, suelto, armado, etqs, listo: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: piezas, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos, F = motor();
      if (!q) return false;
      const EJE = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
      d.piezas.forEach((p, i) => { const s = F.pose(p, d.t); q.piezas[i].position.set(...aEsc(d, s.en)); q.piezas[i].quaternion.setFromAxisAngle(EJE[s.eje || 'y'], s.ang); });
      q.suelto.visible = !!d.suelto; q.armado.visible = !!d.armado;
      rotulos(d).forEach((r, i) => { q.etqs[i].style.visibility = r.ver ? '' : 'hidden'; });
      // Al cerrarse el bloque, late una vez: señala el instante, no cambia ninguna medida.
      if (q.listo === false && d.armado && Kit.ambiente3d && Kit.ambiente3d.pulso) q.piezas.forEach(g => Kit.ambiente3d.pulso(g));
      q.listo = !!d.armado;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'alg-factores-3d', dibujar, alt, montar, plano, girar, forma, mallas, rotulos, lugar, deFondo, seVeFondo, OBJ, VAR, MADERA };
});
