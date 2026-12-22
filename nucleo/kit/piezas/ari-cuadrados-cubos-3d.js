/*
 * Pieza «ari-cuadrados-cubos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro obras hechas con N piezas iguales.
 * Un patio con losetas, unas gradas en esquina, un cubo de cajas en un almacén y un queso cortado en cubos que se abre en
 * capas. No calcula nada (regla 1): dónde va cada pieza y cuántas sobran lo da nucleo/cuadradoscubos3d.js.
 *
 * datos = { escena, caso, N, k, r, piezas: [{ p, tam, g, marco, ver }], guia: { de, a } | null, poste, rotulos, alto,
 *           izquierda, derecha, alt }      g: 0 del cuadrado o cubo, 1 sobra (carmín, el color del residuo)
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código. Las paredes son planos de una sola cara:
 * al mirar desde atrás desaparecen y no tapan la obra.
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
  const VAR = { 'c-f': '#6b3dbd', 'c-h': '#c02a5c' };
  const OBJ = {
    losetaA: '#e4d8c4', losetaB: '#c9b594', piedraA: '#c8c2b8', piedraB: '#a9a297', carton: '#d0ae7e', cinta: '#efe6d2', quesoA: '#f0d98c', quesoB: '#e6c96c',
    cesped: '#a9b88a', cemento: '#c9c4bb', tabla: '#b08a60', pared: '#e2d9cb', paredB: '#cdd3d6', puerta: '#7d6248', vidrio: '#a8c4d2', maceta: '#a8785c', hoja: '#7f9a68', metal: '#7d868f',
  };
  const PIEZA = { patio: ['losetaA', 'losetaB'], gradas: ['piedraA', 'piedraB'], cajas: ['carton', 'carton'], capas: ['quesoA', 'quesoB'] };
  const VISTA = { patio: { giro: -28, inclinacion: 34 }, gradas: { giro: 38, inclinacion: 30 }, cajas: { giro: -32, inclinacion: 22 }, capas: { giro: -26, inclinacion: 18 } };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || VISTA[d.caso] || VISTA.patio;
  // Encuadre: el ancho, el fondo y el alto de la obra entran siempre en el mismo cuadro.
  const K = d => 4 / Math.max(3.2, (d.derecha - d.izquierda) * 0.92 + 0.6, d.alto * 1.12 + 0.6);
  const aEsc = (d, p) => { const k = K(d); return [(p[0] - (d.derecha + d.izquierda) / 2) * k, (p[1] - d.alto * 0.45) * k, p[2] * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una obra hecha con piezas iguales, en 3D: se gira con el dedo.';

  // Escenario: cajas { en, tam, mat } y planos de pared { en, tam: [ancho, alto], mat } que miran hacia adelante.
  function escenario(d) {
    const m = d.k / 2, iz = d.izquierda - 1.3, de = d.derecha + 1.3, cx = (iz + de) / 2, w = de - iz, zf = -m - 1.9, za = m + 1.9, cz = (zf + za) / 2;
    const cajas = [], muros = [], alto = Math.max(3, d.alto + 0.8);
    const piso = mat => cajas.push({ en: [cx, -0.08, cz], tam: [w, 0.14, za - zf], mat });
    if (d.caso === 'patio' || d.caso === 'gradas') {
      piso('cesped');
      muros.push({ en: [cx, alto / 2, zf], tam: [w, alto], mat: 'pared' }, { en: [cx - w * 0.22, 1.1, zf + 0.03], tam: [1.2, 2.2], mat: 'puerta' }, { en: [cx + w * 0.2, 1.7, zf + 0.03], tam: [1.5, 1.1], mat: 'vidrio' });
      for (const x of d.caso === 'patio' ? [iz + 0.5] : [iz + 0.5, de - 0.5]) cajas.push({ en: [x, 0.3, zf + 0.6], tam: [0.6, 0.6, 0.6], mat: 'maceta' }, { en: [x, 0.95, zf + 0.6], tam: [0.8, 0.8, 0.8], mat: 'hoja', bola: true });
    } else if (d.caso === 'cajas') {
      piso('cemento');
      muros.push({ en: [cx, alto / 2, zf], tam: [w, alto], mat: 'paredB' });
      // Un estante de almacén pegado al muro.
      for (const y of [alto * 0.3, alto * 0.62]) cajas.push({ en: [cx, y, zf + 0.35], tam: [w * 0.86, 0.08, 0.6], mat: 'metal' });
      for (const s of [-1, 1]) cajas.push({ en: [cx + s * w * 0.42, alto * 0.36, zf + 0.35], tam: [0.1, alto * 0.72, 0.6], mat: 'metal' });
    } else {
      piso('tabla');
      // El cuchillo de cortar queso, sobre la tabla.
      cajas.push({ en: [cx - 0.5, 0.05, za - 0.5], tam: [1.7, 0.05, 0.3], mat: 'metal' }, { en: [cx + 0.75, 0.08, za - 0.5], tam: [0.9, 0.14, 0.24], mat: 'puerta' });
    }
    if (d.poste) {
      const p = d.poste, h = p.marcas * p.paso;
      cajas.push({ en: [p.en[0], h / 2, 0], tam: [0.1, h, 0.1], mat: 'metal' });
    }
    return { cajas, muros };
  }
  const aristas = g => {
    const [a, b] = [g.de, g.a], q = [];
    const P = (x, y, z) => [x ? b[0] : a[0], y ? b[1] : a[1], z ? b[2] : a[2]];
    for (const y of b[1] > a[1] ? [0, 1] : [0]) q.push([P(0, y, 0), P(1, y, 0)], [P(1, y, 0), P(1, y, 1)], [P(1, y, 1), P(0, y, 1)], [P(0, y, 1), P(0, y, 0)]);
    if (b[1] > a[1]) for (const [x, z] of [[0, 0], [1, 0], [1, 1], [0, 1]]) q.push([P(x, 0, z), P(x, 1, z)]);
    return q.map(l => l.map(p => [p[0], p[1] + 0.03, p[2]]));
  };

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const colorDe = (d, q) => (q.g ? VAR['c-h'] : OBJ[PIEZA[d.caso][q.marco % 2]]);
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 44, pr = p => girar(aEsc(d, p), v.giro, v.inclinacion), xy = q => `${n(W / 2 + q[0] * E)},${n(H / 2 - q[1] * E)}`;
    // Las tres caras visibles de cada caja, de atrás hacia adelante.
    const caras = (p, t) => { const s = Math.sin(rad(v.giro)) < 0 ? 1 : -1, C = (x, y, z) => pr([p[0] + x * t[0] / 2, p[1] + y * t[1] / 2, p[2] + z * t[2] / 2]);
      return [[[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[s, -1, -1], [s, -1, 1], [s, 1, 1], [s, 1, -1]]].map(f => f.map(c => xy(C(...c))).join(' ')); };
    const out = [];
    const pinta = (p, t, c, cls, borde) => caras(p, t).forEach((f, i) => out.push(`<polygon class="${cls}" points="${f}" fill="${c}" fill-opacity="${[1, 0.9, 0.8][i]}" stroke="currentColor" stroke-opacity="${borde}" stroke-width="0.7"/>`));
    const e = escenario(d); pinta(e.cajas[0].en, e.cajas[0].tam, OBJ[e.cajas[0].mat], 'kit-escenario', 0.2);
    for (const q of lista(d.piezas).filter(x => x.ver).sort((a, b) => pr(a.p)[2] - pr(b.p)[2])) { out.push(`<g class="kit-pieza${q.g ? ' kit-sobra' : ''}" data-prueba="1">`); pinta(q.p, q.tam, q.g ? `var(--c-h, ${VAR['c-h']})` : colorDe(d, q), 'kit-cara', 0.5); out.push('</g>'); }
    if (d.guia) for (const [a, b] of aristas(d.guia)) out.push(`<polyline points="${xy(pr(a))} ${xy(pr(b))}" fill="none" stroke="currentColor" stroke-dasharray="4 3" stroke-opacity="0.7"/>`);
    for (const r of lista(d.rotulos)) { const [x, y] = xy(pr(r.en)).split(','); out.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--${r.color}, ${VAR[r.color]})">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.N]);
  const mallas = d => { const e = escenario(d); return e.cajas.length + e.muros.length + 2 + (d.caso === 'cajas' ? 1 : 0) + (d.poste ? 1 : 0); };

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: () => 9.6,
    construir(T, grupo, d, e, h) {
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p)), tinta = h.varCss('--ink', '#2d2340');
      const carmin = h.varCss('--c-h', VAR['c-h']), esce = escenario(d);
      for (const c of esce.cajas) {
        const geo = c.bola ? new T.SphereGeometry(c.tam[0] * k / 2, h.SEG, 12) : new T.BoxGeometry(...c.tam.map(x => x * k));
        const m = new T.Mesh(geo, h.material(OBJ[c.mat])); m.position.copy(V(c.en)); grupo.add(m);
      }
      for (const c of esce.muros) { const m = new T.Mesh(new T.PlaneGeometry(c.tam[0] * k, c.tam[1] * k), h.material(OBJ[c.mat])); m.position.copy(V(c.en)); grupo.add(m); }
      // Las piezas: dos mallas repetidas (las de la obra y las que sobran).
      const caja = new T.BoxGeometry(1, 1, 1), grupos = [0, 1].map(g => {
        const qs = d.piezas.map((q, i) => [q, i]).filter(([q]) => q.g === g); if (!qs.length) return null;
        const im = new T.InstancedMesh(caja, h.material('#ffffff'), qs.length); im.frustumCulled = false;
        qs.forEach(([q], i) => im.setColorAt(i, new T.Color(g ? carmin : colorDe(d, q))));
        im.userData.texto = g ? `Sobran ${d.r}: no alcanzan para el siguiente.` : d.alt.split(':')[0] + '.';
        grupo.add(im); return { im, idx: qs.map(x => x[1]) };
      });
      // La cinta de embalaje de las cajas.
      let cinta = null;
      if (d.caso === 'cajas') { cinta = new T.InstancedMesh(caja, h.material(OBJ.cinta), d.piezas.length); cinta.frustumCulled = false; grupo.add(cinta); }
      const lineas = (segs, color) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(segs.flat().map(V)), new T.LineBasicMaterial({ color: new T.Color(color) })); grupo.add(l); return l; };
      if (d.guia) lineas(aristas(d.guia), tinta);
      if (d.poste) lineas(Array.from({ length: d.poste.marcas }, (_, i) => { const y = (i + 1) * d.poste.paso, x = d.poste.en[0]; return [[x - 0.25, y, 0.06], [x + 0.25, y, 0.06]]; }), tinta);
      const ets = lista(d.rotulos).map(r => ({ r, pos: V(r.en), el: h.etiqueta(V(r.en), r.texto, { color: r.color }) }));
      // Al girar, si los dos rótulos se pisan en la pantalla, el del residuo sube lo justo.
      if (ets.length > 1) grupos[0].im.onBeforeRender = (ren, esc3, cam) => {
        const [a, b] = ets, w = ren.domElement.clientWidth || 320, hh = ren.domElement.clientHeight || 320;
        const p = a.pos.clone().applyMatrix4(grupo.matrixWorld), q = b.pos.clone().applyMatrix4(grupo.matrixWorld), pa = p.project(cam), mundo = q.clone(), pb = q.project(cam);
        const dx = Math.abs(pa.x - pb.x) * w / 2, dy = (pb.y - pa.y) * hh / 2;
        if (dx < 74 && Math.abs(dy) < 30) { const pt = new T.Vector3(pb.x, pa.y + 32 * 2 / hh, pb.z).unproject(cam); h.moverEtiqueta(b.el, grupo.worldToLocal(pt)); } else h.moverEtiqueta(b.el, grupo.worldToLocal(mundo));
      };
      grupo.userData.vivos = { grupos, cinta };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: grupos.filter(Boolean).map(g => g.im), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = K(d), M = new T.Matrix4(), giro = new T.Quaternion(), nada = new T.Vector3(1e-5, 1e-5, 1e-5);
      const pon = (im, i, p, t, ver) => { M.compose(new T.Vector3(...aEsc(d, p)), giro, ver ? new T.Vector3(...t.map(x => x * k)) : nada); im.setMatrixAt(i, M); };
      for (const g of q.grupos) if (g) { g.idx.forEach((j, i) => { const z = d.piezas[j]; pon(g.im, i, z.p, z.tam, z.ver); }); g.im.instanceMatrix.needsUpdate = true; g.im.computeBoundingSphere(); }
      if (q.cinta) { d.piezas.forEach((z, i) => pon(q.cinta, i, z.p, [0.95, 0.95, 0.16], z.ver)); q.cinta.instanceMatrix.needsUpdate = true; }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-cuadrados-cubos-3d', dibujar, alt, montar, girar, forma, mallas, escenario, OBJ, VAR };
});
