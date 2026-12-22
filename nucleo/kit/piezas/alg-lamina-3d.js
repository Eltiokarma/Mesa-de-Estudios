/*
 * Pieza «alg-lamina-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): una maqueta cuyo borde sigue la gráfica de f
 * (curva turquesa) y una lámina transparente con una copia roja de esa curva, que se voltea o da media vuelta delante de
 * ella. No calcula nada (regla 1): las curvas, el giro, el camino del punto y el texto vienen de nucleo/laminas3d.js.
 *
 * datos = los de Laminas3D.escena(v).datos: { caso, mov, g, P, Q, p, quieto, medio, eje, angulo, curva, camino, maqueta, figura,
 *          ejes, marcas, rotP, rotQ, alt }
 * Colores: f y el punto P turquesa (c-i), la copia de la lámina y su punto rojo (c-h), x naranja (c-o), el eje del
 * movimiento verde (c-d). La lámina es celeste de frente y amarilla por el reverso; su rótulo dice qué cara mira a la cámara.
 * Mientras no cambien la curva, el movimiento ni el punto, solo gira la lámina. Las maquetas son de prueba.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const OBJ = {
    pasto: '#c9d8b2', acero: '#9aa4ae', madera: '#cfae85', poste: '#a89a8c', tronco: '#8a6f5a', hoja: '#a5c48c', pino: '#a9bdb0', agua: '#a9cfe6', pista: '#8b8790', torre: '#c98f78',
    arena: '#ead9b5', plancha: '#d5dde4', nieve: '#eef2f5', vidrio: '#c9dfe8', losa: '#d9d1c5', carro: '#e0b04a', luna: '#4d5966', llanta: '#3b3440', piel: '#c99873', polo: '#8d9fc9', pantalon: '#56627a',
  };
  const FRENTE = '#a8d4ee', REVERSO = '#f0d88a', REJA = '#7f8b96', K = 0.4, Z0 = 0.24, CORTE = 1.5;
  const lista = x => (Array.isArray(x) ? x : []);
  const alt = d => d.alt || 'Una lámina transparente con una gráfica, que se voltea delante de una maqueta.';
  const forma = d => JSON.stringify([d.caso, d.mov, d.P]);
  // El contorno de la lámina: un cuadrado con las esquinas recortadas.
  const contorno = m => { const c = m - CORTE; return [[-c, -m], [c, -m], [m, -c], [m, c], [c, m], [-c, m], [-m, c], [-m, -c]]; };

  // Separa los rótulos que se pisan (cajas con centro x, y, ancho w y alto h); devuelve la nueva y de cada uno.
  function separar(cajas, alto) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      const c = cajas[i], choca = yy => puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - yy) < (cajas[q].h + c.h) / 2 + 1);
      const busca = dir => { let yy = c.y; for (let v = 0; v <= puestos.length; v++) { const j = choca(yy); if (j === undefined) return yy; yy = y[j] + dir * ((cajas[j].h + c.h) / 2 + 2); } return choca(yy) === undefined ? yy : NaN; };
      const cabe = yy => Number.isFinite(yy) && yy >= c.h / 2 && (!alto || yy <= alto - c.h / 2), ab = busca(1), ar = busca(-1);
      const op = [ab, ar].filter(cabe).sort((p, q) => Math.abs(p - c.y) - Math.abs(q - c.y));
      y[i] = op.length ? op[0] : Number.isFinite(ab) ? ab : c.y; puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano: la maqueta de frente y la lámina en su giro, con una vista algo ladeada ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function girar(p, eje, grados) {
    const t = grados * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), n = eje, v = [p[0], p[1], p[2] || 0], d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    const k = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
    return v.map((q, i) => q * c + k[i] * s + n[i] * d * (1 - c));
  }
  function dibujar(d) {
    const W = 320, H = 320, E = 23, p2 = p => [W / 2 + (p[0] + (p[2] || 0) * 0.35) * E, H / 2 + 4 - (p[1] - (p[2] || 0) * 0.18) * E];
    const pts = ps => ps.map(p => p2(p).map(n1).join(',')).join(' '), lam = p => girar(p, d.eje, d.angulo);
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : OBJ[c.mat] || OBJ.madera);
    const cuerpo = c => {
      if (c.tipo === 'barra') return `<polyline data-prueba="1" points="${pts([c.de, c.a])}" stroke="${col(c)}" stroke-width="${n1(Math.max(1, c.r * 2 * E))}" stroke-opacity="${c.opaco || 1}" fill="none"/>`;
      if (c.tipo === 'tubo') return `<polyline data-prueba="1" points="${pts(c.pts)}" stroke="${col(c)}" stroke-width="3" fill="none"/>`;
      if (c.tipo === 'esf') { const [x, y] = p2(c.en); return `<circle data-prueba="1" cx="${n1(x)}" cy="${n1(y)}" r="${n1(c.r * E)}" fill="${col(c)}"/>`; }
      if (c.tipo === 'cono') return `<polygon data-prueba="1" points="${pts([[c.en[0] - c.r, c.en[1] - c.alto / 2, c.en[2]], [c.en[0] + c.r, c.en[1] - c.alto / 2, c.en[2]], [c.en[0], c.en[1] + c.alto / 2, c.en[2]]])}" fill="${col(c)}"/>`;
      const cz = Math.cos(c.rz), sz = Math.sin(c.rz), [a, b, f] = c.tam.map(t => t / 2);
      const q = (u, v, w) => [c.en[0] + u * cz - v * sz, c.en[1] + u * sz + v * cz, c.en[2] + w];
      return `<polygon data-prueba="1" points="${pts([q(-a, -b, f), q(a, -b, f), q(a, b, f), q(-a, b, f)])}" fill="${col(c)}"/>`;
    };
    const linea = (ps, c, w, o) => `<polyline points="${pts(ps)}" fill="none" stroke="var(--${c}, ${VAR[c]})" stroke-width="${w}" ${o || ''}/>`;
    const punto = (p, c) => { const [x, y] = p2(p); return `<circle cx="${n1(x)}" cy="${n1(y)}" r="5" fill="var(--${c}, ${VAR[c]})"/>`; };
    const m = d.medio, ej = d.eje, rot = [[[m + 0.4, 0], d.ejes[0], 'c-o', 1], [[0, m + 0.4], d.ejes[1], 'c-i', 1], [[d.P[0], d.P[1] - 1], d.rotP, 'c-i'], [[d.Q[0], d.Q[1] + 0.7], d.rotQ, 'c-h']].filter(r => r[1])
      .map(r => { const [x, y] = p2(r[3] ? lam(r[0]) : r[0]), w = r[1].length * 7; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(12, Math.min(H - 8, y)), w, h: 14 }; });
    const ys = separar(rot, H), M = m + 0.3;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">`
      + lista(d.maqueta).concat(lista(d.figura)).map(cuerpo).join('') + linea(d.curva, 'c-i', 6)
      + (ej[2] ? '' : linea([ej.map(v => -v * M), ej.map(v => v * M)], 'c-d', 2, 'stroke-dasharray="6 4"'))
      + `<polygon points="${pts(contorno(m).map(lam))}" fill="${FRENTE}" fill-opacity="0.35" stroke="${REJA}"/>` + linea([[-m, 0], [m, 0]].map(lam), 'c-o', 1.5) + linea([[0, -m], [0, m]].map(lam), 'c-i', 1.5)
      + linea(d.curva.map(lam), 'c-h', 3) + punto(d.P, 'c-i') + punto(d.p, 'c-h')
      + rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i])}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--${q.r[2]}, ${VAR[q.r[2]]})">${esc(q.r[1])}</text>`).join('') + '</svg>';
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: () => ({ giro: 26, inclinacion: 14 }),
    clave: () => 'lamina',        // al cambiar de curva se conserva la vista: así se comparan desde el mismo lado
    distancia: 8.1,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(p[0] * K, p[1] * K, (p[2] || 0) * K), tono = c => h.varCss(`--${c}`, VAR[c]);
      const mat = c => h.material(c.color ? tono(c.color) : OBJ[c.mat] || OBJ.madera, c.opaco ? { transparent: true, opacity: c.opaco, depthWrite: false } : undefined);
      const alinea = (m, de, a) => { const v = a.clone().sub(de), L = Math.max(1e-4, v.length()); m.position.copy(de).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return L; };
      const barra = (de, a, r, m, caras) => { const o = new T.Mesh(new T.CylinderGeometry(r * K, r * K, V(a).sub(V(de)).length(), caras || 10), m); alinea(o, V(de), V(a)); return o; };
      const tubo = (pts, r, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)), pts.length, r * K, 8), m);
      const cuerpo = c => {
        if (c.tipo === 'barra') return barra(c.de, c.a, c.r, mat(c));
        if (c.tipo === 'tubo') return tubo(c.pts, c.r, mat(c));
        const g = c.tipo === 'esf' ? new T.SphereGeometry(c.r * K, 16, 12) : c.tipo === 'cono' ? new T.ConeGeometry(c.r * K, c.alto * K, 12) : new T.BoxGeometry(...c.tam.map(t => t * K));
        const m = new T.Mesh(g, mat(c)); m.position.copy(V(c.en)); if (c.rz) m.rotation.z = c.rz; return m;
      };
      for (const c of lista(d.maqueta).concat(lista(d.figura))) grupo.add(cuerpo(c));
      // Lo fijo: la curva de f, su punto y el eje del movimiento.
      grupo.add(tubo(d.curva, 0.15, h.material(tono('c-i'))));
      const P = new T.Mesh(new T.SphereGeometry(0.27 * K, 16, 12), h.material(tono('c-i'))); P.position.copy(V(d.P)); grupo.add(P);
      const M = d.medio + 0.55, verde = h.material(tono('c-d')), des = p => [p[0], p[1], (p[2] || 0) + Z0];
      grupo.add(d.eje[2] ? barra([0, 0, -0.5], [0, 0, 1.3], 0.13, verde) : barra(des(d.eje.map(v => -v * M)), des(d.eje.map(v => v * M)), 0.065, verde));
      if (d.camino.length) grupo.add(tubo(d.camino.map(des), 0.035, h.material(tono('c-h'), { transparent: true, opacity: 0.55 })));

      // La lámina: todo lo que gira junto.
      const lam = new T.Group(); lam.position.z = Z0 * K; grupo.add(lam);
      const S = new T.Shape(), b = contorno(d.medio);
      b.forEach((p, i) => (i ? S.lineTo(p[0] * K, p[1] * K) : S.moveTo(p[0] * K, p[1] * K))); S.closePath();
      const cara = (c, lado, op) => { const m = new T.Mesh(new T.ShapeGeometry(S), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: op, side: lado, depthWrite: false })); m.renderOrder = 4; lam.add(m); return m; };
      cara(FRENTE, T.FrontSide, 0.32); cara(REVERSO, T.BackSide, 0.24);
      const seg = [], une = (p, q) => seg.push(p[0] * K, p[1] * K, 0, q[0] * K, q[1] * K, 0);
      b.forEach((p, i) => une(p, b[(i + 1) % 8]));
      for (let i = -4; i <= 4; i++) { if (!i) continue; const l = Math.min(d.medio, 2 * d.medio - CORTE - Math.abs(i)); une([i, -l], [i, l]); une([-l, i], [l, i]); }
      const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(seg, 3));
      lam.add(new T.LineSegments(gr, new T.LineBasicMaterial({ color: new T.Color(REJA), transparent: true, opacity: 0.55 })));
      const flecha = (de, a, c) => { const g = h.flecha(V(de), V(a), 0.045 * K, tono(c)); lam.add(g); };
      flecha([-d.medio, 0], [d.medio + 0.2, 0], 'c-o'); flecha([0, -d.medio], [0, d.medio + 0.2], 'c-i');
      lam.add(tubo(d.curva, 0.08, h.material(tono('c-h'))));
      const Q = new T.Mesh(new T.SphereGeometry(0.21 * K, 16, 12), h.material(tono('c-h'))); Q.position.copy(V(d.P)); lam.add(Q);

      // La lámina es transparente y sus trazos, delgados: no atenúan los rótulos que quedan detrás.
      lam.traverse(o => { o.raycast = () => {}; });

      // Rótulos: los de la lámina guardan su lugar en ella (en: 'lam') y giran con ella.
      const rots = [];
      const rot = (id, p, texto, color, en) => { const r = { id, p: V(p), en, pos: V(p), el: h.etiqueta(V(p), texto || ' ', color ? { color } : {}) }; if (!color) r.el.style.fontSize = '13px'; rots.push(r); return r; };
      rot('x', [d.medio + 0.75, 0], d.ejes[0], 'c-o', lam); rot('y', [0, d.medio + 0.65], d.ejes[1], 'c-i', lam);
      rot('P', [d.P[0], d.P[1] - 0.8, 0.3], d.rotP, 'c-i'); rot('Q', [d.Q[0], d.Q[1] + 0.85, 0.3], d.rotQ, 'c-h');
      rot('m0', [-4, -0.6, 0.3], d.marcas[0]); rot('m1', [4, -0.6, 0.3], d.marcas[1]);
      const cr = rot('cara', [d.medio - 1.7, -d.medio + 0.5], 'frente', null, lam);

      const ojo = new T.Vector3(), nor = new T.Vector3(), q = new T.Quaternion(), cen = new T.Vector3();
      P.frustumCulled = false;
      P.onBeforeRender = (r, es, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        lam.getWorldPosition(cen); nor.set(0, 0, 1).applyQuaternion(lam.getWorldQuaternion(q)); ojo.copy(camara.position).sub(cen);
        const t = nor.dot(ojo) >= 0 ? 'frente' : 'reverso'; if (cr.el.textContent !== t) cr.el.textContent = t;
        const vis = rots.filter(w => w.el.style.visibility !== 'hidden'), nd = [];
        const cs = vis.map((w, i) => {
          const an = w.el.offsetWidth, al = w.el.offsetHeight, v = nd[i] = grupo.localToWorld(w.pos.clone()).project(camara);
          return { x: Math.max(an / 2 + 2, Math.min(W - an / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(al / 2 + 2, Math.min(H - al / 2 - 2, (1 - v.y) / 2 * H)), w: an, h: al };
        });
        separar(cs, H).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { lam, rots, eje: new T.Vector3(...d.eje) };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      q.lam.quaternion.setFromAxisAngle(q.eje, d.angulo * Math.PI / 180);
      for (const w of q.rots) {
        if (w.en) w.pos.copy(w.p).applyQuaternion(q.lam.quaternion).add(q.lam.position);
        if (w.id === 'Q') { w.el.style.visibility = d.rotQ ? '' : 'hidden'; if (d.rotQ) w.el.textContent = d.rotQ; }
      }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-lamina-3d', dibujar, alt, montar, forma, separar, girar, OBJ, VAR };
});
