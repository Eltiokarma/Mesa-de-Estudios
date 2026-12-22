/*
 * Pieza «rm-despliegue-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un cuarto, una lata y una caja de cartón que se
 * despliegan. No calcula nada (regla 1): los puntos de cada superficie, camino y objeto vienen de nucleo/caminos3d.js.
 * datos = { caso, vista, distancia, escala, centro, superficies: [{ id, mat, puntos[fila][columna] }], cajas, cilindros,
 *           lineas: [{ id, color, grosor, puntos, oculta }], bichos: [{ tipo, en, normal, tam }], rotulos, alt }
 * Los objetos son de prueba, armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = { parquet: '#d3b48c', pared: '#efe3cf', zocalo: '#fbf7ef', cielo: '#a9d3ec', alfombra: '#dba39a', madera: '#c39b70', florero: '#e2b9a4',
    etiqueta: '#f6e6b4', franja: '#e39a86', acero: '#b4bcc4', aceroOsc: '#89929b', carton: '#d9b98c', cartonLado: '#e4c79d', recorte: '#f3e6cf', bicho: '#2b2430', ala: '#e8f1f7', miel: '#eeb02c' };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 28 };
  const aEsc = (d, p) => { const k = d.escala || 0.3, c = d.centro || [0, 0, 0]; return p.map((v, i) => (v - c[i]) * k); };
  function girar(p, giro, inc) {
    const a = giro * Math.PI / 180, b = inc * Math.PI / 180, x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una superficie que se despliega en 3D: se gira con el dedo.';
  const n = x => Math.round(x * 10) / 10, col = c => (c ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---------- Respaldo plano ----------
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 56;
    const g = p => girar(aEsc(d, p), v.giro, v.inclinacion), xy = p => { const q = g(p); return `${n(W / 2 + q[0] * E)},${n(H / 2 - q[1] * E)}`; };
    const caras = [];
    for (const s of lista(d.superficies)) for (let j = 0; j + 1 < s.puntos.length; j++) for (let i = 0; i + 1 < s.puntos[j].length; i++) {
      const c = [s.puntos[j][i], s.puntos[j][i + 1], s.puntos[j + 1][i + 1], s.puntos[j + 1][i]];
      caras.push({ z: c.reduce((a, p) => a + g(p)[2], 0) / 4, t: `<polygon points="${c.map(xy).join(' ')}" fill="${OBJ[s.mat]}" stroke="${OBJ[s.mat]}" stroke-width="0.6"/>` });
    }
    if (d.caso !== 'cuarto') caras.sort((a, b) => a.z - b.z);
    const partes = caras.map(c => c.t);
    for (const l of lista(d.lineas)) if (!l.oculta) partes.push(`<polyline class="kit-${l.id}" points="${l.puntos.map(xy).join(' ')}" fill="none" stroke="${col(l.color)}" stroke-width="3.5" stroke-linecap="round"/>`);
    for (const b of lista(d.bichos)) { const q = xy(b.en).split(','); partes.push(`<circle data-prueba="1" cx="${q[0]}" cy="${q[1]}" r="6" fill="${b.tipo === 'miel' ? OBJ.miel : OBJ.bicho}"/>`); }
    for (const r of lista(d.rotulos)) if (!r.oculto) { const q = xy(r.en).split(','); partes.push(`<text x="${q[0]}" y="${q[1]}" text-anchor="middle" fill="${col(r.color)}" font-size="12" font-weight="700">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, lista(d.superficies).map(s => s.id), lista(d.lineas).map(l => l.puntos.length), lista(d.rotulos).map(r => r.color || '')]);
  const mallas = d => lista(d.superficies).length + lista(d.cajas).length + lista(d.cilindros).length + lista(d.lineas).length + lista(d.bichos).length * 5;

  // ---------- En vivo ----------
  const LADOS = 7;
  const SPEC = {
    ambiente: 'mesa', plano: d => dibujar(d), vista: vistaDe, clave: d => d.caso, distancia: d => d.distancia || 8, forma,
    tocar: o => (o && o.userData && o.userData.texto) || '',
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), pon = (g, m) => { const x = new T.Mesh(g, m); grupo.add(x); return x; };
      const geo = (nv, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(nv * 3), 3)); g.setIndex(idx); return g; };
      for (const c of lista(d.cajas)) pon(new T.BoxGeometry(...c.tam.map(v => v * k)), h.material(OBJ[c.mat])).position.copy(V(c.en));
      for (const c of lista(d.cilindros)) pon(new T.CylinderGeometry(c.r * k, c.r * k, c.alto * k, h.SEG), h.material(OBJ[c.mat])).position.copy(V(c.en));
      const sup = d.superficies.map(s => {
        const f = s.puntos.length, c = s.puntos[0].length, idx = [];
        for (let j = 0; j + 1 < f; j++) for (let i = 0; i + 1 < c; i++) { const a = j * c + i; idx.push(a, a + 1, a + c, a + 1, a + c + 1, a + c); }
        return pon(geo(f * c, idx), h.material(OBJ[s.mat], { side: T.DoubleSide, emissive: new T.Color(OBJ[s.mat]).multiplyScalar(0.12) }));
      });
      const lin = d.lineas.map(l => {
        const m = l.puntos.length, idx = [];
        for (let i = 0; i + 1 < m; i++) for (let j = 0; j < LADOS; j++) { const a = i * LADOS + j, b = i * LADOS + (j + 1) % LADOS; idx.push(a, b, a + LADOS, b, b + LADOS, a + LADOS); }
        return pon(geo(m * LADOS, idx), h.material(h.varCss(`--${l.color}`, VAR[l.color]), { side: T.DoubleSide }));
      });
      const bichos = d.bichos.map(b => {
        const g = new T.Group(), t = b.tam * k, bola = (r, p, c, esc3) => { const m = new T.Mesh(new T.SphereGeometry(r * t, 14, 10), h.material(c)); m.position.set(...p.map(v => v * t)); if (esc3) m.scale.set(...esc3); g.add(m); };
        if (b.tipo === 'miel') bola(1, [0, 0.1, 0], OBJ.miel, [1, 0.45, 1]);
        else {
          bola(0.5, [-0.45, 0.45, 0], OBJ.bicho); bola(0.33, [0.25, 0.42, 0], OBJ.bicho);
          if (b.tipo === 'hormiga') bola(0.3, [0.8, 0.45, 0], OBJ.bicho);
          if (b.tipo === 'mosca') for (const s of [-1, 1]) bola(0.6, [-0.5, 0.85, s * 0.5], OBJ.ala, [1, 0.12, 0.5]);
          const pat = b.tipo === 'arana' ? 4 : 3, pp = [];
          for (let i = 0; i < pat; i++) for (const s of [-1, 1]) { const x = 0.45 - i * 0.25, w = (i - (pat - 1) / 2) * -0.6; const q = [[x, 0.4, 0], [x + w * 0.6, 0.9, s * 0.75], [x + w, 0, s * 1.3]].map(a => new T.Vector3(...a.map(z => z * t))); pp.push(q[0], q[1], q[1], q[2]); }
          g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pp), new T.LineBasicMaterial({ color: new T.Color(OBJ.bicho) })));
        }
        g.userData.dice = true; g.userData.texto = alt(d); grupo.add(g); return g;
      });
      const rot = d.rotulos.map(r => h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}));
      grupo.userData.vivos = { sup, lin, bichos, rot };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: bichos, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0);
      const cierra = g => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
      d.superficies.forEach((s, i) => { const a = q.sup[i].geometry.attributes.position; s.puntos.flat().forEach((p, j) => a.setXYZ(j, ...aEsc(d, p))); cierra(q.sup[i].geometry); });
      d.lineas.forEach((l, i) => {
        const m = q.lin[i], a = m.geometry.attributes.position, P = l.puntos.map(V), r = l.grosor * d.escala;
        m.visible = !l.oculta;
        P.forEach((p, j) => {
          const t = P[Math.min(j + 1, P.length - 1)].clone().sub(P[Math.max(j - 1, 0)]); if (t.length() < 1e-9) t.set(1, 0, 0); t.normalize();
          const u = new T.Vector3(...(Math.abs(t.y) > 0.9 ? [1, 0, 0] : [0, 1, 0])).cross(t).normalize(), w = t.clone().cross(u);
          for (let s = 0; s < LADOS; s++) { const g = s / LADOS * 2 * Math.PI, z = p.clone().addScaledVector(u, r * Math.cos(g)).addScaledVector(w, r * Math.sin(g)); a.setXYZ(j * LADOS + s, z.x, z.y, z.z); }
        });
        cierra(m.geometry);
      });
      d.bichos.forEach((b, i) => { q.bichos[i].position.copy(V(b.en)); q.bichos[i].quaternion.setFromUnitVectors(arriba, new T.Vector3(...b.normal)); });
      d.rotulos.forEach((r, i) => { q.rot[i].style.visibility = r.oculto ? 'hidden' : ''; h.moverEtiqueta(q.rot[i], V(r.en), r.texto); });
      return true;
    },
  };
  return { id: 'rm-despliegue-3d', dibujar, alt, montar: (el, op) => Kit.vivo3d.montar(el, SPEC, op), girar, forma, mallas, OBJ, VAR };
});
