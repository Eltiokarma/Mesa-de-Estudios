/*
 * Pieza «rm-recreativos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): dados y cerillas sobre una mesa de madera.
 * Una torre de cuatro dados que se abre, un dado en un rincón que se separa de las paredes, un dado que rueda por cuatro
 * casillas y nueve cerillas que se levantan hasta formar un tetraedro. No calcula: todo lo da nucleo/recreativos3d.js.
 *   datos = { caso, vista, distancia, centro, dados: [{ en, rot, dato: [caras en naranja], tapadas: [caras en violeta] }],
 *             palos: [[a, b]…], triangulos: [[a, b, c]…], rotulos: [{ en, texto, color, oculto, lado? }], alt }
 *             lado: { de, r } → en vivo, el rótulo se queda a la derecha de `de` en la pantalla aunque se gire la figura.
 * Los objetos son de prueba, armados con código (data-prueba en el respaldo).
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = { madera: '#cfae84', maderaOsc: '#80684f', dado: '#fbf7ee', borde: '#b9ae9c', punto: '#2d2a33', pared: '#dcd5cb', paredB: '#cdd6dc', palo: '#ecd3a0', cabeza: '#b5473c',
    casilla: '#f1e6cf', casillaB: '#b7cbd9', cubilete: '#8c5f43', caja: '#d8c25a', cinta: '#6d5b50', cara: '#bcd3e6' };
  const lista = x => (Array.isArray(x) ? x : []);
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => p.map((x, i) => x - cen(d)[i]);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Dados y cerillas en 3D: se giran con el dedo.';
  // Las caras del dado: normal y dos direcciones para sus puntos (1 arriba, 2 al frente, 4 a la derecha).
  const CARAS = { 1: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], 6: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], 2: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], 5: [[0, 0, -1], [1, 0, 0], [0, 1, 0]], 4: [[1, 0, 0], [0, 0, 1], [0, 1, 0]], 3: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]] };
  const Q = 0.26, PUNTOS = { 1: [[0, 0]], 2: [[-Q, Q], [Q, -Q]], 3: [[-Q, Q], [0, 0], [Q, -Q]], 4: [[-Q, Q], [Q, Q], [-Q, -Q], [Q, -Q]], 5: [[-Q, Q], [Q, Q], [0, 0], [-Q, -Q], [Q, -Q]], 6: [[-Q, Q], [-Q, 0], [-Q, -Q], [Q, Q], [Q, 0], [Q, -Q]] };
  const local = (v, [a, b], f = 0.5) => { const [n, u, w] = CARAS[v]; return n.map((x, i) => x * f + u[i] * a + w[i] * b); };
  const ap = (M, v) => M.map(f => f[0] * v[0] + f[1] * v[1] + f[2] * v[2]);
  const papel = (q, v) => (lista(q.dato).includes(v) ? 'c-o' : lista(q.tapadas).includes(v) ? 'c-f' : null);

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function dibujar(d) {
    const v = d.vista || { giro: -25, inclinacion: 25 }, W = 320, H = 280, E = 420 / (d.distancia || 9);
    const g3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = g3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => p2(p).map(n1).join(',')).join(' '), partes = [];
    const m = d.caso === 'cerillas' ? 3 : 1.8;
    partes.push(`<polygon class="kit-escenario" points="${pts([[-m, 0, m], [m, 0, m], [m, 0, -m], [-m, 0, -m]])}" fill="${OBJ.madera}" stroke="currentColor" stroke-opacity="0.4"/>`);
    if (d.caso === 'rueda') for (const x of [-1, 0]) for (const z of [-1, 0]) partes.push(`<polygon points="${pts([[x, 0, z], [x + 1, 0, z], [x + 1, 0, z + 1], [x, 0, z + 1]])}" fill="${(x + z) % 2 ? OBJ.casillaB : OBJ.casilla}" stroke="currentColor" stroke-opacity="0.4"/>`);
    for (const q of lista(d.dados).slice().sort((a, b) => g3(a.en)[2] - g3(b.en)[2])) for (let k = 1; k <= 6; k++) {
      if (girar(ap(q.rot, CARAS[k][0]), v.giro, v.inclinacion)[2] <= 0.01) continue;
      const w = p => ap(q.rot, p).map((x, i) => x + q.en[i]);
      partes.push(`<polygon class="kit-cara" data-prueba="1" points="${pts([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(c => w(local(k, c))))}" fill="${OBJ.dado}" stroke="${OBJ.borde}" stroke-width="1.2"/>`);
      const c = papel(q, k);
      for (const c0 of PUNTOS[k]) { const p = p2(w(local(k, c0))); partes.push(`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(E * 0.085)}" fill="${c ? col(c) : OBJ.punto}"/>`); }
    }
    for (const t of lista(d.triangulos)) partes.push(`<polygon class="kit-triangulo" points="${pts(t)}" fill="${OBJ.cara}" fill-opacity="0.4"/>`);
    for (const [a, b] of lista(d.palos)) { const p = p2(a), q = p2(b); partes.push(`<line class="kit-cerilla" data-prueba="1" x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${OBJ.maderaOsc}" stroke-width="4" stroke-linecap="round"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="4" fill="${OBJ.cabeza}"/>`); }
    for (const r of lista(d.rotulos)) if (!r.oculto) { const p = p2(r.en); partes.push(`<text x="${n1(p[0])}" y="${n1(p[1])}" text-anchor="middle" fill="${col(r.color)}" font-size="13" font-weight="700">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, lista(d.dados).map(q => [q.dato, q.tapadas]), lista(d.palos).length, lista(d.rotulos).map(r => r.color)]);
  // Mallas como máximo: escenario (12), tres por dado más el cubo, dos por cerilla y una por triángulo.
  const mallas = d => 12 + lista(d.dados).length * 4 + lista(d.palos).length * 2 + lista(d.triangulos).length;

  // ---------- En vivo ----------
  // Dónde va un rótulo «de lado» cuando el grupo está girado g radianes sobre el eje vertical: a r del punto, hacia la
  // derecha de la pantalla. Con g = 0 es el mismo sitio que dice el motor (`en`).
  const deLado = (l, g) => [l.de[0] + l.r * Math.cos(g), l.de[1], l.de[2] + l.r * Math.sin(g)];
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aEsc(d, p)), color = c => h.varCss(`--${c}`, VAR[c]), mat = (c, o) => h.material(c, o);
      const pon = (geo, c, p, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.copy(V(p)); grupo.add(m); return m; };
      const caja = (p, t, c, o) => pon(new T.BoxGeometry(...t), c, p, o);
      const lineas = (ps, c) => grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ps.map(V)), new T.LineBasicMaterial({ color: new T.Color(c) })));
      // Mesa de madera con sus tablas.
      const [cx, cz, lx, lz] = { torre: [0.3, 0, 5.4, 4.2], rincon: [1.7, 1.7, 3.4, 3.4], rueda: [0, 0, 5, 3.8], cerillas: [0, 0, 6, 5.2] }[d.caso];
      const tabla = caja([cx, -0.12, cz], [lx, 0.2, lz], OBJ.madera);
      const vetas = []; for (let i = 1; i < 5; i++) { const z = cz - lz / 2 + lz * i / 5; vetas.push([cx - lx / 2, -0.015, z], [cx + lx / 2, -0.015, z]); }
      lineas(vetas, OBJ.maderaOsc);
      const cubilete = (x, z) => {
        pon(new T.CylinderGeometry(0.62, 0.5, 1.3, h.SEG, 1, true), OBJ.cubilete, [x, 0.65, z], { side: T.DoubleSide });
        const aro = pon(new T.TorusGeometry(0.62, 0.05, 8, h.SEG), OBJ.cinta, [x, 1.3, z]); aro.rotation.x = Math.PI / 2;
      };
      if (d.caso === 'torre') cubilete(-1.6, -1.1);
      if (d.caso === 'rueda') {
        cubilete(-1.7, -1.15);
        for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) caja([x, -0.01, z], [0.97, 0.02, 0.97], x * z > 0 ? OBJ.casillaB : OBJ.casilla);
      }
      if (d.caso === 'rincon') {
        // Las paredes solo se ven por dentro: al pasar la cámara detrás, no tapan el dado.
        pon(new T.PlaneGeometry(3.4, 2.8), OBJ.pared, [1.7, 1.38, 0], { side: T.FrontSide });
        pon(new T.PlaneGeometry(3.4, 2.8), OBJ.paredB, [0, 1.38, 1.7], { side: T.FrontSide }).rotation.y = Math.PI / 2;
        lineas([[0, -0.02, 0], [0, 2.78, 0], [0, 0, 0], [3.4, 0, 0], [0, 0, 0], [0, 0, 3.4]], OBJ.maderaOsc);
      }
      if (d.caso === 'cerillas') {   // La caja de fósforos, a medio abrir.
        caja([-2.1, 0.2, -1.75], [1.3, 0.42, 0.8], OBJ.caja); caja([-1.4, 0.2, -1.75], [0.7, 0.32, 0.7], OBJ.pared); caja([-2.1, 0.2, -1.34], [1.3, 0.3, 0.02], OBJ.cinta);
      }
      // Dados: el cubo, sus aristas y sus puntos (una malla por color).
      const cubo = new T.BoxGeometry(0.985, 0.985, 0.985), aristas = new T.EdgesGeometry(cubo), disco = new T.CylinderGeometry(0.085, 0.085, 0.02, 14), aux = new T.Object3D(), Y = new T.Vector3(0, 1, 0);
      const dados = lista(d.dados).map(q => {
        const g = new T.Group(); g.add(new T.Mesh(cubo, mat(OBJ.dado))); g.add(new T.LineSegments(aristas, new T.LineBasicMaterial({ color: new T.Color(OBJ.borde) })));
        for (const c of [null, 'c-o', 'c-f']) {
          const ps = []; for (let k = 1; k <= 6; k++) if (papel(q, k) === c) for (const p of PUNTOS[k]) ps.push([k, p]);
          if (!ps.length) continue;
          const m = new T.InstancedMesh(disco, mat(c ? (h.oscuro() ? VAR[c] : color(c)) : OBJ.punto), ps.length); m.frustumCulled = false;
          ps.forEach(([k, p], i) => { aux.position.set(...local(k, p, 0.495)); aux.quaternion.setFromUnitVectors(Y, new T.Vector3(...CARAS[k][0])); aux.updateMatrix(); m.setMatrixAt(i, aux.matrix); });
          g.add(m);
        }
        g.userData.dice = true; grupo.add(g); return g;
      });
      const palos = lista(d.palos).map(() => {
        const g = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.86, 8), mat(OBJ.palo)), c = new T.Mesh(new T.SphereGeometry(0.085, 12, 8), mat(OBJ.cabeza));
        c.position.y = 0.9; c.scale.y = 1.4; g.add(p); g.add(c); g.userData.dice = true; grupo.add(g); return g;
      });
      const triangulos = lista(d.triangulos).map(() => {
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(new Array(9).fill(0), 3));
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(OBJ.cara), transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; grupo.add(m); return m;
      });
      const rotulos = lista(d.rotulos).map(r => h.etiqueta(V(r.en), r.texto, { color: r.color }));
      grupo.userData.vivos = { dados, palos, triangulos, rotulos };
      // Los rótulos «de lado» siguen a la cámara: antes de cada cuadro se reubican según el giro del grupo, para que
      // nunca queden encima de su dado (auditoría del 22 dic). La tabla siempre se dibuja, así que avisa de cada cuadro.
      tabla.frustumCulled = false;
      tabla.onBeforeRender = () => {
        const q = grupo.userData.vivos, dd = q && q.d; if (!dd) return;
        const g = grupo.rotation.y;
        dd.rotulos.forEach((r, i) => { if (r.lado) h.moverEtiqueta(q.rotulos[i], new T.Vector3(...aEsc(dd, deLado(r.lado, g)))); });
      };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: dados.concat(palos), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      q.d = d;
      const V = p => new T.Vector3(...aEsc(d, p)), M = new T.Matrix4(), Y = new T.Vector3(0, 1, 0);
      d.dados.forEach((x, i) => { const g = q.dados[i], r = x.rot; g.position.copy(V(x.en)); M.set(...r[0], 0, ...r[1], 0, ...r[2], 0, 0, 0, 0, 1); g.quaternion.setFromRotationMatrix(M); g.userData.texto = d.alt; });
      d.palos.forEach(([a, b], i) => { const g = q.palos[i], v = V(b).sub(V(a)); g.position.copy(V(a)).addScaledVector(v, 0.5); g.quaternion.setFromUnitVectors(Y, v.normalize()); g.userData.texto = d.alt; });
      d.triangulos.forEach((t, i) => { const p = q.triangulos[i].geometry.attributes.position; t.forEach((x, j) => p.setXYZ(j, ...aEsc(d, x))); p.needsUpdate = true; });
      d.rotulos.forEach((r, i) => { const el = q.rotulos[i]; el.style.visibility = r.oculto ? 'hidden' : ''; h.moverEtiqueta(el, V(r.lado ? deLado(r.lado, grupo.rotation.y) : r.en), r.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-recreativos-3d', dibujar, alt, montar, girar, forma, mallas, deLado, OBJ, VAR, CARAS, PUNTOS };
});
