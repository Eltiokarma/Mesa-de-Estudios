/*
 * Pieza «rm-rutas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una maqueta con su rosa de los vientos donde algo
 * avanza por tramos: un mototaxi entre manzanas, una lancha entre islas, un dron sobre chacras; y un poste al sol cuya
 * sombra señala los rumbos. No calcula nada (regla 1): recorrido, posición, Sol y sombra vienen de nucleo/rutas3d.js.
 *
 * datos = { caso, vista: { giro, inclinacion }, distancia, escala, centro, clave,
 *   legs: [{ de, a, medio, rumbo, oculta, rotulo }]   tramos ya recorridos (naranja, c-o)
 *   movil: { en, rumbo }, recta: [x, y, z], rotuloD, rectaOculta   flecha recta desde la salida (turquesa, c-i)
 *   sol, punta, rastro: [a, b], poste   solo en 'sombra';   alt }
 * Camino y flecha se ven a través de los objetos. Los objetos son de prueba (data-prueba en el respaldo).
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = { calle: '#b9b4ad', vereda: '#e4ddd2', muroA: '#e9c9a8', muroB: '#d9b7b0', muroC: '#c9cfda', muroD: '#efe3c4', ventana: '#5b6675', pasto: '#a9c98a', copa: '#86b56a',
    mar: '#8fbfe0', arena: '#ecdcae', faro: '#f6f1ea', techo: '#d0574a', vela: '#ffffff', casco: '#7a4a6b', chacraA: '#c3d79a', chacraB: '#dfd08f', chacraC: '#b8a07c',
    metal: '#3f4652', moto: '#e0b62e', patio: '#d8d2c8', linea: '#f7f4ee', sol: '#ffcf3a', sombra: '#4a4458', madera: '#5a4a3e' };
  const lista = x => (Array.isArray(x) ? x : []);
  const RUMBO = { N: 0, E: -90, O: 90, S: 180 };
  // Bordes de la maqueta: [x0, x1, z0, z1] (z = −norte).
  const BORDE = { ciudad: [-2.5, 4.5, -3.5, 0.5], barco: [-2.5, 4.5, -0.5, 3.5], dron: [-1.5, 4.5, -3.5, 0.5], sombra: [-2.6, 2.6, -1.6, 1.6] };
  const cardinales = c => { const [a, b, n, s] = BORDE[c], x = (a + b) / 2, z = (n + s) / 2; return [['N', [x, 0.05, n - 0.25]], ['S', [x, 0.05, s + 0.25]], ['E', [b + 0.25, 0.05, z]], ['O', [a - 0.25, 0.05, z]]]; };
  // Manzanas: centro y altura de sus casas; las alturas son fijas (no dependen de ningún dato). La de altura 0 es la plaza.
  const MANZANAS = (() => { const xs = []; for (let i = -2; i < 4; i++) for (let j = 0; j < 3; j++) xs.push({ en: [i + 0.5, -(j + 0.5)], alto: i === 1 && j === 1 ? 0 : 0.28 + ((i * 5 + j * 7 + 20) % 4) * 0.14, c: (i + 2 + j * 2) % 4 }); return xs; })();
  const ISLAS = [[3.7, 1.6, 0.34], [-1.7, 0.6, 0.3], [1.5, 1.1, 0.24]];
  const alt = d => d.alt || 'Una maqueta con una ruta: se gira con el dedo.';
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => p.map((x, i) => (x - cen(d)[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Sube los rótulos que se pisarían (misma idea que la pieza quim-mol-3d).
  function separar(cs) {
    const y = cs.map(c => c.y), puestos = [];
    cs.map((c, i) => i).sort((a, b) => cs[b].y - cs[a].y || a - b).forEach(i => {
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cs[q].x - cs[i].x) < (cs[q].w + cs[i].w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cs[q].h + cs[i].h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] - (cs[j].h + cs[i].h) / 2 - 2;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const W = 320, H = 260, E = d.caso === 'sombra' ? 55 : 68, p2 = p => { const q = girar(aEsc(d, p), d.vista.giro, d.vista.inclinacion); return [n(W / 2 + q[0] * E), n(H / 2 - q[1] * E)]; };
    const [a, b, c, s] = BORDE[d.caso], out = [];
    const pol = (pts, f, x = '') => out.push(`<polygon points="${pts.map(p => p2(p).join(',')).join(' ')}" fill="${f}" ${x}/>`);
    const lin = (p, q, f, w, x = '') => { const u = p2(p), v = p2(q); out.push(`<line x1="${u[0]}" y1="${u[1]}" x2="${v[0]}" y2="${v[1]}" stroke="${f}" stroke-width="${w}" stroke-linecap="round" ${x}/>`); };
    const txt = (p, t, f) => { const u = p2(p); out.push(`<text x="${u[0]}" y="${u[1]}" fill="${f}" font-size="12" font-weight="700" text-anchor="middle">${esc(t)}</text>`); };
    const col = v => `var(--${v}, ${VAR[v]})`;
    pol([[a, 0, c], [b, 0, c], [b, 0, s], [a, 0, s]], { ciudad: OBJ.calle, barco: OBJ.mar, dron: OBJ.chacraA, sombra: OBJ.patio }[d.caso], 'stroke="currentColor" stroke-opacity="0.4"');
    if (d.caso === 'ciudad') MANZANAS.forEach(m => { const [x, z] = m.en, r = 0.36; pol([[x - r, 0, z - r], [x + r, 0, z - r], [x + r, 0, z + r], [x - r, 0, z + r]], m.alto ? OBJ['muro' + 'ABCD'[m.c]] : OBJ.pasto, 'data-prueba="1"'); });
    if (d.caso === 'barco') ISLAS.forEach(([x, z, r]) => pol(Array.from({ length: 10 }, (_, i) => [x + r * Math.cos(i * Math.PI / 5), 0, z + r * Math.sin(i * Math.PI / 5)]), OBJ.arena, 'data-prueba="1"'));
    for (const [t, p] of cardinales(d.caso)) txt(p, t, 'currentColor');
    if (d.caso === 'sombra') {
      lin(d.rastro[0], d.rastro[1], col('c-o'), 2, 'stroke-dasharray="4 4"'); lin([0, 0, 0], d.punta, OBJ.sombra, 5); lin([0, 0, 0], [0, d.poste, 0], OBJ.madera, 5);
      const u = p2(d.sol); out.push(`<circle cx="${u[0]}" cy="${u[1]}" r="10" fill="${OBJ.sol}" stroke="currentColor"/>`);
    } else {
      for (const l of lista(d.legs)) if (!l.oculta) { lin(l.de, l.a, col('c-o'), 4); txt(l.medio, l.rotulo, col('c-o')); }
      if (!d.rectaOculta) { lin([0, 0, 0], d.recta, col('c-i'), 3); txt(d.recta.map(x => x / 2), d.rotuloD, col('c-i')); }
      const u = p2(d.movil.en); out.push(`<circle cx="${u[0]}" cy="${u[1]}" r="6" fill="${OBJ.moto}" stroke="currentColor"/>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }
  // La escala cambia con la vista y por eso rearma; mientras corre el tiempo, solo se mueve.
  const forma = d => JSON.stringify([d.caso, d.escala, lista(d.legs).map(l => l.rumbo)]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa', plano: d => dibujar(d), vista: d => d.vista, clave: d => d.clave, distancia: d => d.distancia || 8.4,
    construir(T, grupo, d, e, h) {
      const k = d.escala, osc = h.oscuro(), mundo = new T.Group(); mundo.scale.setScalar(k); grupo.add(mundo);
      const mat = (c, o) => h.material(c, o), color = v => h.varCss(`--${v}`, VAR[v]);
      const pon = (geo, c, p, g, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(...p); (g || mundo).add(m); return m; };
      const caja = (t, c, p, g) => pon(new T.BoxGeometry(...t), c, p, g);
      const cil = (r1, r2, al, c, p, g, s) => pon(new T.CylinderGeometry(r1, r2, al, s || h.SEG), c, p, g);
      // Muchas copias de una forma en una sola malla: [posición, tamaño, color].
      const copias = (geo, xs) => { const m = new T.InstancedMesh(geo, mat('#ffffff'), xs.length), o = new T.Object3D(); xs.forEach(([p, t, c], i) => { o.position.set(...p); o.scale.set(...t); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new T.Color(c)); }); m.frustumCulled = false; mundo.add(m); return m; };
      const [a, b, c, s] = BORDE[d.caso], cx = (a + b) / 2, cz = (c + s) / 2;
      caja([b - a + 0.16, 0.16, s - c + 0.16], OBJ.madera, [cx, -0.13, cz]);
      const tabla = caja([b - a, 0.08, s - c], { ciudad: OBJ.calle, barco: OBJ.mar, dron: OBJ.pasto, sombra: OBJ.patio }[d.caso], [cx, -0.04, cz]);
      const lineas = (pts, cc) => mundo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))), new T.LineBasicMaterial({ color: new T.Color(cc) })));
      const cubo = new T.BoxGeometry(1, 1, 1);
      if (d.caso === 'ciudad') {
        copias(cubo, MANZANAS.map(m => [[m.en[0], 0.02, m.en[1]], [0.78, 0.04, 0.78], m.alto ? OBJ.vereda : OBJ.pasto]));
        const casas = MANZANAS.filter(m => m.alto), xs = [], vs = [];
        casas.forEach(m => { for (const [dx, dz, f] of [[-0.17, -0.17, 1], [0.17, -0.17, 0.7], [-0.17, 0.17, 0.75], [0.17, 0.17, 0.9]]) {
          const al = m.alto * f; xs.push([[m.en[0] + dx, 0.04 + al / 2, m.en[1] + dz], [0.31, al, 0.31], OBJ['muro' + 'ABCD'[(m.c + (f === 0.7 ? 1 : 0)) % 4]]]);
          for (let y = 0.13; y < al - 0.02; y += 0.14) vs.push([[m.en[0] + dx, 0.04 + y, m.en[1] + dz], [0.316, 0.045, 0.22], OBJ.ventana], [[m.en[0] + dx, 0.04 + y, m.en[1] + dz], [0.22, 0.045, 0.316], OBJ.ventana]);
        } });
        copias(cubo, xs); copias(cubo, vs);
        copias(new T.ConeGeometry(0.1, 0.3, 8), [[1.3, -1.3], [1.7, -1.3], [1.3, -1.7], [1.7, -1.7]].map(([x, z]) => [[x, 0.19, z], [1, 1, 1], OBJ.copa]));
      }
      if (d.caso === 'barco') {
        const olas = []; for (let i = 0; i < 44; i++) { const x = a + 0.3 + (i * 37 % 64) / 10, z = c + 0.2 + (i * 23 % 36) / 10; olas.push([x, 0.006, z], [x + 0.2, 0.006, z]); } lineas(olas, OBJ.linea);
        const esf = new T.SphereGeometry(1, 16, 10);
        copias(esf, ISLAS.flatMap(([x, z, r]) => [[[x, 0, z], [r, r * 0.3, r], OBJ.arena], [[x, 0.05, z], [r * 0.65, r * 0.5, r * 0.6], OBJ.copa]]));
        // Muelle de la salida con su faro.
        caja([0.3, 0.08, 0.3], OBJ.arena, [-0.3, 0.02, -0.28]); cil(0.06, 0.09, 0.5, OBJ.faro, [-0.3, 0.3, -0.28]); cil(0.075, 0.075, 0.07, OBJ.techo, [-0.3, 0.3, -0.28]); cil(0, 0.09, 0.12, OBJ.techo, [-0.3, 0.61, -0.28]);
      }
      if (d.caso === 'dron') {
        const ch = [], pl = []; for (let i = -1; i < 4; i++) for (let j = 0; j < 3; j++) { const q = (i + 1 + j * 2) % 3; ch.push([[i + 0.5, 0.01, -(j + 0.5)], [0.92, 0.03, 0.92], [OBJ.chacraA, OBJ.chacraB, OBJ.chacraC][q]]); if (q === 0) for (let u = 0; u < 9; u++) pl.push([[i + 0.22 + (u % 3) * 0.28, 0.08, -(j + 0.22 + Math.floor(u / 3) * 0.28)], [1, 1, 1], OBJ.copa]); }
        copias(cubo, ch); copias(new T.ConeGeometry(0.07, 0.13, 7), pl);
        caja([0.36, 0.24, 0.3], OBJ.muroD, [-0.75, 0.12, 0.1]); const te = cil(0, 0.3, 0.18, OBJ.techo, [-0.75, 0.33, 0.1], null, 4); te.rotation.y = Math.PI / 4;
      }
      if (d.caso === 'sombra') {
        const j = []; for (let x = -2; x <= 2; x++) j.push([x, 0.003, c], [x, 0.003, s]); for (let z = -1; z <= 1; z++) j.push([a, 0.003, z], [b, 0.003, z]); lineas(j, OBJ.linea);
        cil(0.035, 0.035, d.poste, OBJ.madera, [0, d.poste / 2, 0]); cil(0.1, 0.13, 0.08, OBJ.calle, [0, 0.04, 0]);
      }
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      const tubo = (v, r) => sobre(cil(r, r, 1, color(v), [0, 0, 0], null, 10));
      const rotulos = [], rotular = (p, t, o) => { const q = { p, pos: new T.Vector3(...aEsc(d, p)), t, ver: true }; q.el = h.etiqueta(q.pos, t, o || {}); rotulos.push(q); return q; };
      cardinales(d.caso).forEach(([t, p]) => rotular(p, t));
      const q = { mundo, rotulos, legs: [], movil: null };
      if (d.caso === 'sombra') {
        q.sol = pon(new T.SphereGeometry(0.17, h.SEG, 12), OBJ.sol, d.sol, null, { emissive: new T.Color('#c98a00') }); q.sol.userData.texto = 'El Sol: en un equinoccio sale por el este y se pone por el oeste.';
        q.sombra = caja([1, 0.012, 0.07], OBJ.sombra, [0, 0.01, 0]); q.sombra.userData.texto = 'La sombra apunta al lado contrario del Sol.';
        q.rayo = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineDashedMaterial({ color: new T.Color(OBJ.moto), dashSize: 0.1, gapSize: 0.07 })); q.rayo.frustumCulled = false; mundo.add(q.rayo);
        q.rastro = tubo('c-o', 0.022); q.rP = rotular(d.punta, 'punta', { color: 'c-o' }); q.rS = rotular(d.sol, 'Sol');
      } else {
        const pin = cil(0.1, 0.1, 0.03, OBJ.linea, [0, 0.03, 0]); pin.userData.texto = 'La salida.';
        q.legs = d.legs.map(l => ({ m: tubo('c-o', 0.045), r: rotular(l.medio, l.rotulo, { color: 'c-o' }) }));
        q.recta = tubo('c-i', 0.035); q.cono = sobre(cil(0, 0.1, 0.24, color('c-i'), [0, 0, 0], null, 12)); q.rD = rotular(d.recta, d.rotuloD, { color: 'c-i' });
        const g = q.movil = new T.Group(); mundo.add(g);   // mira al norte (−z)
        if (d.caso === 'ciudad') {
          caja([0.2, 0.12, 0.22], OBJ.moto, [0, 0.12, 0.06], g); caja([0.21, 0.03, 0.25], OBJ.techo, [0, 0.25, 0.05], g); caja([0.05, 0.1, 0.16], OBJ.metal, [0, 0.1, -0.12], g);
          for (const [x, z] of [[-0.11, 0.1], [0.11, 0.1], [0, -0.19]]) cil(0.05, 0.05, 0.03, OBJ.metal, [x, 0.05, z], g, 12).rotation.z = Math.PI / 2;
        } else if (d.caso === 'barco') {
          caja([0.2, 0.1, 0.34], OBJ.casco, [0, 0.06, 0.05], g); const pr = cil(0, 0.14, 0.2, OBJ.casco, [0, 0.06, -0.22], g, 4); pr.rotation.x = -Math.PI / 2; pr.scale.set(1, 1, 0.5);
          cil(0.012, 0.012, 0.5, OBJ.madera, [0, 0.34, 0], g, 8); const ve = new T.Mesh(new T.BufferGeometry().setFromPoints([[0, 0.58, 0.01], [0, 0.16, 0.01], [0.04, 0.16, 0.27]].map(p => new T.Vector3(...p))), mat(OBJ.vela, { side: T.DoubleSide })); ve.geometry.computeVertexNormals(); g.add(ve);
        } else {
          caja([0.16, 0.06, 0.2], OBJ.moto, [0, 0.05, 0], g); caja([0.42, 0.02, 0.03], OBJ.metal, [0, 0.07, 0], g).rotation.y = Math.PI / 4; caja([0.42, 0.02, 0.03], OBJ.metal, [0, 0.07, 0], g).rotation.y = -Math.PI / 4;
          q.helices = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => caja([0.2, 0.01, 0.025], OBJ.metal, [x * 0.15, 0.1, z * 0.15], g));
          q.huella = cil(0.12, 0.12, 0.006, OBJ.sombra, [0, 0.04, 0]);
        }
        g.traverse(o => { if (o.isMesh) o.userData.texto = { ciudad: 'El mototaxi avanza por las calles.', barco: 'La lancha sigue el rumbo de cada tramo.', dron: 'El dron: su sombra en el suelo es lo que muestra el mapa.' }[d.caso]; });
      }
      // Antes de cada cuadro, también al girar con el dedo, se separan los rótulos que se pisarían.
      tabla.onBeforeRender = (r, es, cam) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(x => x.ver), nd = [];
        const cs = vis.map((x, i) => {
          if (!x.w) { x.w = x.el.offsetWidth; x.h = x.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(x.pos.clone()).project(cam);
          return { x: Math.max(x.w / 2 + 2, Math.min(W - x.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(x.h / 2 + 2, Math.min(H - x.h / 2 - 2, (1 - v.y) / 2 * H)), w: x.w, h: x.h };
        });
        separar(cs).forEach((y, i) => { const x = vis[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(x.el, x.pos); return; } nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(x.el, grupo.worldToLocal(nd[i].unproject(cam))); });
      };
      grupo.userData.vivos = q; SPEC.mover(T, grupo, d, e, h);
      const tocables = []; mundo.traverse(o => { if (o.userData.texto) tocables.push(o); });
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...p), arriba = V([0, 1, 0]);
      q.mundo.position.set(...cen(d).map(x => -x * d.escala));
      const tubo = (m, a, b) => { const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-4; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      const rot = (r, p, ver, t) => { r.p = p; r.ver = ver; r.el.style.visibility = ver ? '' : 'hidden'; if (t !== undefined && t !== r.t) { r.t = t; r.w = 0; h.moverEtiqueta(r.el, r.pos, t); } };
      if (d.caso === 'sombra') {
        q.sol.position.copy(V(d.sol));
        const L = Math.hypot(d.punta[0], d.punta[2]); q.sombra.scale.set(L, 1, 1); q.sombra.position.set(d.punta[0] / 2, 0.012, d.punta[2] / 2); q.sombra.rotation.y = -Math.atan2(d.punta[2], d.punta[0]);
        q.rayo.geometry.setFromPoints([V(d.sol), V(d.punta)]); q.rayo.computeLineDistances();
        tubo(q.rastro, V(d.rastro[0]), V(d.rastro[1]));
        rot(q.rP, [d.punta[0], 0.05, d.punta[2] + 0.3], true); rot(q.rS, [d.sol[0], d.sol[1] + 0.35, d.sol[2]], true);
      } else {
        const y0 = p => [p[0], p[1] + 0.06, p[2]];
        d.legs.forEach((l, i) => { const w = q.legs[i]; tubo(w.m, V(y0(l.de)), V(y0(l.a))); rot(w.r, [l.medio[0] + (l.rumbo === 'arriba' ? 0.35 : 0), l.medio[1] + 0.15, l.medio[2]], !l.oculta, l.rotulo); });
        const fin = V(y0(d.recta)), ini = V([0, 0.06, 0]), u = fin.clone().sub(ini), L = u.length(), ver = !d.rectaOculta && L > 0.3; u.normalize();
        tubo(q.recta, ini, ini.clone().addScaledVector(u, ver ? L - 0.22 : 0)); q.cono.visible = ver;
        q.cono.position.copy(fin).addScaledVector(u, -0.12); q.cono.quaternion.setFromUnitVectors(arriba, u);
        rot(q.rD, d.recta.map((x, i) => x * 0.55 + (i === 1 ? 0.12 : 0)), !d.rectaOculta, d.rotuloD);
        q.movil.position.copy(V(d.movil.en)); q.movil.rotation.y = rad(RUMBO[d.movil.rumbo] || 0);
        if (q.helices) { q.vuelta = (q.vuelta || 0) + 0.9; q.helices.forEach(m => { m.rotation.y = q.vuelta; }); q.huella.position.set(d.movil.en[0], 0.04, d.movil.en[2]); }
      }
      q.rotulos.forEach(r => { r.pos.set(...aEsc(d, r.p)); h.moverEtiqueta(r.el, r.pos); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-rutas-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR, MANZANAS };
});
