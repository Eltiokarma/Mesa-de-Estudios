/*
 * Pieza «quim-biomoleculas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un alimento sobre la mesada y, al lado, la
 * maqueta de su molécula sobre un pie. Papa y almidón, apio y celulosa, carne y hélice α, mantequilla y grasa saturada,
 * aceite y grasa insaturada, fresa y ADN. No calcula nada (regla 1): las posiciones, en nm, vienen de nucleo/biomoleculas3d.js.
 * datos = { caso, n, k (nm → escena), alto, L, bolas, anillos, tubos, cintas, listo, rotulos: { L, unidad, une, comida }, alt }
 * Colores: unidad turquesa c-i, enlace que une verde c-d, largo L violeta c-f. Los objetos usan tonos apagados.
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
  const VAR = { 'c-i': '#07746e', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const COLOR = { unidad: 'c-i', une: 'c-d', largo: 'c-f' };
  const OBJ = { mesa: '#cdb592', pie: '#8a7a6c', tabla: '#e3d3b6', plato: '#f3efe8', brazo: '#d8d2cb', puente: '#c98f9a', cadena: '#a9b0b8', glicerol: '#d9b36a', doble: '#f0a43c',
    hebra: '#93a3d8', baseA: '#e9a15b', baseT: '#f3d37a', baseG: '#c98fb0', baseC: '#9cc7e6', papa: '#c79a5e', pulpa: '#f1e2a9', apio: '#a9cf8a', hoja: '#83b566', carne: '#c9736b', veta: '#f4ddd2',
    mantequilla: '#f6dc83', papel: '#eceff2', aceite: '#e3bd3f', vidrio: '#dbe7ea', corcho: '#b98d5f', fresa: '#e2616a', pepa: '#f6dfa0' };
  const CHICA = { brazo: 1, puente: 1 };          // bolitas con menos caras
  const PISO = -2.15, BASE = -1.7, CX = 0.6;
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 13 };
  const aEsc = (d, p) => [CX + p[0] * d.k, BASE + p[1] * d.k, p[2] * d.k];
  function girar(p, giro, inc) {
    const a = giro * Math.PI / 180, b = inc * Math.PI / 180, x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un alimento y la maqueta de una de sus moléculas en 3D: se gira con el dedo.';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const css = c => (COLOR[c] ? `var(--${COLOR[c]}, ${VAR[COLOR[c]]})` : OBJ[c]);
  const ancho = d => (d.caso === 'proteina' ? 0.42 : d.caso === 'almidon' ? 0.75 : d.caso === 'insaturada' ? 1 : 1.15);
  // Medida L: una regla a la derecha de la molécula, con sus dos topes. En las grasas mide desde el primer carbono.
  function regla(d) {
    const x = ancho(d) + 0.12 / d.k, grasa = d.caso === 'saturada' || d.caso === 'insaturada', y1 = grasa ? d.alto - 0.3 : d.L;
    return [[x, y1 - d.L, 0], [x, y1, 0]];
  }
  function anclas(d) {
    const r = regla(d), y = d.alto;
    return { L: { p: r[1], c: 'c-f' }, unidad: { p: [0, y * 0.98, 0], c: 'c-i' }, une: { p: [0, y * 0.7, 0], c: 'c-d' } };
  }
  const n1 = x => Math.round(x * 10) / 10;

  function dibujar(d) {
    const v = vistaDe(d), E = 48, pr = q => { const g = girar(q, v.giro, v.inclinacion); return [160 + g[0] * E, 130 - g[1] * E, g[2]]; }, p2 = p => pr(aEsc(d, p)), s = [];
    const linea = (a, b, c, w) => `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    s.push([-99, `<polygon points="${[[-2.7, PISO, -1.5], [2.7, PISO, -1.5], [2.7, PISO, 1.5], [-2.7, PISO, 1.5]].map(p => pr(p).slice(0, 2).map(n1).join(',')).join(' ')}" fill="${OBJ.mesa}"/>`]);
    const co = pr([-1.7, PISO + 0.35, 0.5]), tono = { almidon: 'papa', celulosa: 'apio', proteina: 'carne', saturada: 'mantequilla', insaturada: 'aceite', adn: 'fresa' }[d.caso];
    s.push([-98, `<ellipse data-prueba="1" cx="${n1(co[0])}" cy="${n1(co[1])}" rx="30" ry="18" fill="${OBJ[tono]}" stroke="currentColor" stroke-opacity="0.4"/>`]);
    for (const c of d.cintas) c.slice(1).forEach((q, i) => { const a = p2(c[i]), b = p2(q); s.push([a[2], linea(a, b, OBJ.hebra, 4)]); });
    for (const t of d.tubos) if (t.tam > 0.05) { const a = p2(t.de), b = p2(t.a); s.push([(a[2] + b[2]) / 2, linea(a, b, css(t.color), 2.5)]); }
    for (const b of d.bolas.concat(d.anillos.map(q => ({ en: q.en, r: 0.24, tam: q.tam, color: 'unidad' })))) if (b.tam > 0.05) {
      const q = p2(b.en); s.push([q[2], `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(b.r * b.tam * d.k * E)}" fill="${css(b.color)}"/>`]);
    }
    s.sort((a, b) => a[0] - b[0]);
    const r = regla(d).map(p2), A = anclas(d), T = d.rotulos || {};
    const tx = Object.keys(A).filter(k => T[k]).map(k => { const q = p2(A[k].p); return `<text x="${n1(Math.max(4, Math.min(316, q[0] + (k === 'L' ? 5 : -ancho(d) * d.k * E - 4))))}" y="${n1(q[1])}" text-anchor="${k === 'L' ? 'start' : 'end'}" fill="var(--${A[k].c}, ${VAR[A[k].c]})" font-size="11" font-weight="700">${esc(T[k])}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="320" height="260" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.map(x => x[1]).join('')}${linea(r[0], r[1], css('largo'), 2.5)}${tx.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.n]);
  // Rótulos que se pisan: el de abajo baja lo justo (como en quim-mol-3d).
  function separar(cs) {
    const y = cs.map(c => c.y), puestos = [];
    cs.map((_, i) => i).sort((a, b) => cs[a].y - cs[b].y || a - b).forEach(i => {
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cs[q].x - cs[i].x) < (cs[q].w + cs[i].w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cs[q].h + cs[i].h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] + (cs[j].h + cs[i].h) / 2 + 3;
      }
      puestos.push(i);
    });
    return y;
  }
  const grupos = l => l.reduce((m, x, i) => { (m[x.color] = m[x.color] || []).push(i); return m; }, {});

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d), vista: vistaDe, clave: d => d.caso, distancia: d => d.distancia || 8.8,
    construir(T, grupo, d, e, h) {
      const tono = c => (COLOR[c] ? h.varCss(`--${COLOR[c]}`, VAR[COLOR[c]]) : OBJ[c]), mat = (c, o) => h.material(tono(c), o);
      const pon = (geo, c, p, o, en) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(...p); (en || grupo).add(m); return m; };
      const caja = (t, c, p, o, en) => pon(new T.BoxGeometry(...t), c, p, o, en), cil = (r1, r2, a, c, p, o, en) => pon(new T.CylinderGeometry(r1, r2, a, h.SEG), c, p, o, en);
      const bolaG = (r, c, p, esc3, en) => { const m = pon(new T.SphereGeometry(r, h.SEG, 14), c, p, undefined, en); m.scale.set(...(esc3 || [1, 1, 1])); return m; };
      // Mesada, pie de la maqueta y tabla de picar.
      const mesa = caja([5.4, 0.14, 3], 'mesa', [0, PISO - 0.07, 0]);
      cil(0.75, 0.85, 0.14, 'pie', [CX, PISO + 0.07, 0]); cil(0.06, 0.06, 0.34, 'pie', [CX, PISO + 0.28, 0]);
      const comida = new T.Group(); comida.position.set(-1.75, PISO, 0.55); comida.userData.texto = (d.rotulos || {}).comida || ''; comida.userData.dice = true; grupo.add(comida);
      const C = (...x) => caja(...x, undefined, comida), Z = (a, b, l, c, p, o) => cil(a, b, l, c, p, o, comida), B = (r, c, p, s) => bolaG(r, c, p, s, comida);
      if (d.caso !== 'insaturada') C([1.5, 0.08, 1.1], 'tabla', [0, 0.04, 0]);
      if (d.caso === 'almidon') {
        B(0.42, 'papa', [-0.22, 0.38, -0.15], [1.25, 0.8, 0.9]);
        const m = Z(0.3, 0.3, 0.1, 'papa', [0.42, 0.13, 0.22]); m.scale.set(1.1, 1, 0.85); const q = Z(0.27, 0.27, 0.11, 'pulpa', [0.42, 0.135, 0.22]); q.scale.set(1.1, 1, 0.85);
      } else if (d.caso === 'celulosa') {
        for (const [z, y] of [[-0.22, 0.17], [0, 0.19], [0.22, 0.17]]) { const m = Z(0.1, 0.13, 1.1, 'apio', [0.08, y, z]); m.rotation.z = Math.PI / 2; B(0.17, 'hoja', [-0.6, y + 0.06, z], [1.2, 0.8, 0.9]); }
      } else if (d.caso === 'proteina') {
        const m = Z(0.55, 0.55, 0.24, 'carne', [0, 0.2, 0]); m.scale.set(1.15, 1, 0.8); const g = pon(new T.TorusGeometry(0.55, 0.06, 8, h.SEG), 'veta', [0, 0.2, 0], undefined, comida); g.rotation.x = Math.PI / 2; g.scale.set(1.15, 0.8, 1.6);
        for (const x of [-0.25, 0.1]) { const v = C([0.05, 0.02, 0.5], 'veta', [x, 0.325, 0]); v.rotation.y = 0.5; }
      } else if (d.caso === 'saturada') {
        C([1.15, 0.03, 0.75], 'papel', [0, 0.1, 0]); C([0.75, 0.36, 0.42], 'mantequilla', [-0.12, 0.3, 0]); const r = C([0.08, 0.36, 0.42], 'mantequilla', [0.42, 0.2, 0]); r.rotation.z = -1.1;
      } else if (d.caso === 'insaturada') {
        const vid = { transparent: true, opacity: 0.4, depthWrite: false };
        Z(0.26, 0.26, 0.62, 'aceite', [0, 0.33, 0]); Z(0.3, 0.3, 0.95, 'vidrio', [0, 0.48, 0], vid); Z(0.1, 0.3, 0.25, 'vidrio', [0, 1.08, 0], vid); Z(0.1, 0.1, 0.25, 'vidrio', [0, 1.32, 0], vid); Z(0.09, 0.08, 0.16, 'corcho', [0, 1.5, 0]);
      } else {
        const per = [[0, 0], [0.12, 0.05], [0.3, 0.32], [0.34, 0.5], [0.24, 0.66], [0, 0.7]].map(p => new T.Vector2(...p));
        pon(new T.LatheGeometry(per, h.SEG), 'fresa', [-0.1, 0.08, 0], undefined, comida);
        const pe = new T.InstancedMesh(new T.SphereGeometry(0.022, 6, 5), mat('pepa'), 30), o = new T.Object3D();
        for (let i = 0; i < 30; i++) { const y = 0.18 + 0.4 * (i % 5) / 4, r = 0.18 + (y - 0.18) * 0.42, g = i * 2.4; o.position.set(-0.1 + r * 1.08 * Math.cos(g), y + 0.05, r * 1.08 * Math.sin(g)); o.updateMatrix(); pe.setMatrixAt(i, o.matrix); }
        comida.add(pe); const hj = pon(new T.ConeGeometry(0.3, 0.12, 6), 'hoja', [-0.1, 0.82, 0], undefined, comida); hj.rotation.y = 0.3;
      }
      // Tres puntos que van del alimento a la maqueta: «míralo más de cerca».
      [[-1.25, -1.05, 0.07], [-0.85, -0.65, 0.1], [-0.45, -0.3, 0.13]].forEach(([x, y, r]) => pon(new T.SphereGeometry(r, 10, 7), 'brazo', [x, y, 0.3]));
      // La molécula: una malla instanciada por color.
      const geoB = new T.SphereGeometry(1, 8, 6), geoC = new T.SphereGeometry(1, 6, 4), geoT = new T.CylinderGeometry(1, 1, 1, 7), geoA = new T.CylinderGeometry(1, 1, 1, 6), q = { bolas: [], tubos: [] };
      for (const [tipo, geo] of [['bolas', geoB], ['tubos', geoT]]) for (const [c, ids] of Object.entries(grupos(d[tipo]))) { const m = new T.InstancedMesh(tipo === 'bolas' && CHICA[c] ? geoC : geo, mat(c), ids.length); m.frustumCulled = false; grupo.add(m); q[tipo].push({ m, ids }); }
      if (d.anillos.length) { q.anillos = new T.InstancedMesh(geoA, mat('unidad'), d.anillos.length); q.anillos.frustumCulled = false; grupo.add(q.anillos); }
      q.cintas = d.cintas.map(() => { const m = new T.Mesh(new T.BufferGeometry(), mat('hebra')); m.frustumCulled = false; grupo.add(m); return m; });
      q.ancho = ancho(d) * d.k; q.regla = [0, 1, 2].map(() => pon(new T.CylinderGeometry(0.022, 0.022, 1, 8), 'largo', [0, 0, 0]));
      const A = anclas(d), R = d.rotulos || {};
      q.rot = Object.keys(A).filter(k => R[k]).map(k => ({ k, pos: new T.Vector3(), el: h.etiqueta(new T.Vector3(...aEsc(d, A[k].p)), R[k], { color: A[k].c }) }));
      mesa.onBeforeRender = (r, _, cam) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const nd = [], cs = q.rot.map((x, i) => {
          // Los nombres van a la izquierda de la figura desde cualquier vista, y L, encima de su regla. Se acercan a la cámara
          // para que la molécula no los atenúe.
          const m = grupo.localToWorld(x.pos.clone()), der = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), w = x.el.offsetWidth, a = x.el.offsetHeight;
          const v = nd[i] = (x.k === 'L' ? m.clone() : m.clone().addScaledVector(der, -(q.ancho + 0.1))).project(cam);
          v.x -= x.k === 'L' ? 0 : w / W; v.y += x.k === 'L' ? (a + 10) / H : 0; v.z = m.lerp(cam.position, 0.35).project(cam).z;
          return { x: Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 3, Math.min(H - a / 2 - 3, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs).forEach((y, i) => { nd[i].x = 2 * cs[i].x / W - 1; nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.rot[i].el, grupo.worldToLocal(nd[i].unproject(cam))); });
      };
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [comida], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), o = new T.Object3D(), Y = new T.Vector3(0, 1, 0), mz = new T.Matrix4(), k = d.k;
      const min = x => Math.max(1e-4, x);
      const barra = (de, a, r) => { const v = a.clone().sub(de), L = v.length(); o.position.copy(de).addScaledVector(v, 0.5); o.quaternion.setFromUnitVectors(Y, v.normalize()); o.scale.set(r, min(L), r); };
      for (const { m, ids } of q.bolas) { ids.forEach((id, i) => { const b = d.bolas[id]; o.position.copy(V(b.en)); o.quaternion.identity(); o.scale.setScalar(min(b.r * b.tam * k)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
      for (const { m, ids } of q.tubos) { ids.forEach((id, i) => { const t = d.tubos[id]; barra(V(t.de), V(t.a), t.r * k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
      if (q.anillos) {
        d.anillos.forEach((a, i) => { const y = new T.Vector3(...a.normal), z = new T.Vector3(...a.hacia), x = y.clone().cross(z); mz.makeBasis(x, y, z); o.quaternion.setFromRotationMatrix(mz); o.position.copy(V(a.en)); o.scale.set(min(0.2 * k * a.tam), min(0.09 * k * a.tam), min(0.2 * k * a.tam)); o.updateMatrix(); q.anillos.setMatrixAt(i, o.matrix); });
        q.anillos.instanceMatrix.needsUpdate = true;
      }
      const sello = JSON.stringify([d.cintas.length && d.cintas[0][1]]);
      if (d.cintas.length && sello !== q.sello) { q.sello = sello; q.cintas.forEach((m, i) => { m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(d.cintas[i].map(V)), 80, 0.09 * k, 7, false); }); }
      const [a, b] = regla(d).map(V), w = new T.Vector3(0.1, 0, 0);
      [[a, b], [a.clone().sub(w), a.clone().add(w)], [b.clone().sub(w), b.clone().add(w)]].forEach(([p, r], i) => { barra(p, r, 1); q.regla[i].position.copy(o.position); q.regla[i].quaternion.copy(o.quaternion); q.regla[i].scale.copy(o.scale); });
      const A = anclas(d);
      q.rot.forEach(x => { x.pos.copy(V(A[x.k].p)); h.moverEtiqueta(x.el, x.pos, d.rotulos[x.k]); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  // Presupuesto (docs/3d.md): mallas fijas (mesada, pie, comida, puntos, regla) más una por color de la molécula.
  const mallas = d => 3 + 11 + 3 + 3 + Object.keys(grupos(d.bolas)).length + Object.keys(grupos(d.tubos)).length + (d.anillos.length ? 1 : 0) + d.cintas.length;
  const COMIDA = { almidon: 2000, celulosa: 2800, proteina: 700, saturada: 100, insaturada: 500, adn: 1900 };
  const triangulos = d => 900 + COMIDA[d.caso] + d.bolas.reduce((s, b) => s + (CHICA[b.color] ? 36 : 80), 0) + d.tubos.length * 28 + d.anillos.length * 24 + d.cintas.length * 1120;
  return { id: 'quim-biomoleculas-3d', dibujar, alt, montar, girar, forma, separar, mallas, triangulos, OBJ, VAR, SPEC };
});
