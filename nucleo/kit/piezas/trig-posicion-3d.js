/*
 * Pieza «trig-posicion-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un ángulo en posición normal en cuatro lugares
 * reales. Un faro que barre el mar, una grúa torre, un molino de viento y un brazo robótico. No calcula (regla 1): los
 * puntos, los rótulos y el codo del robot los da nucleo/posicion3d.js.
 *
 * datos = { escena, caso, vertical, sinLado, llego, P: [x, y], vivo: [px, py], r, ang, codo, rotulos, vista, alt }
 * Los ejes llevan nombre y punta en su lado positivo y cada cuadrante su número (22 dic, auditoría): girar la escena
 * cambia qué queda «a la izquierda» o «al fondo», pero no el cuadrante.
 * Colores de la unidad: x turquesa (c-i), y naranja (c-o), θ carmín (c-h), r tinta. Los objetos son de prueba.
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
  const VAR = { 'c-i': '#07746e', 'c-o': '#a95300', 'c-h': '#c02a5c' };
  const OBJ = {
    mar: '#a9cbe0', marOsc: '#3f5a70', isla: '#cdbf9f', blanco: '#f4f1ec', rojo: '#d98a80', acero: '#9aa4ae', aceroOsc: '#4b525b',
    obra: '#dcd3c6', obraOsc: '#6d665f', grua: '#e9c64f', pasto: '#c3d3a4', pastoOsc: '#5f6b4c', piedra: '#cfc6ba', techo: '#8a6f68', lona: '#f2ead8',
    mesa: '#d9d4e2', mesaOsc: '#5d576b', robot: '#b9bfd6', luz: '#fff0b0', caja: '#b59ac0', madera: '#c9a272',
  };
  // Escala, centro y piso de cada caso (en unidades del plano).
  const CFG = {
    faro: { k: 0.42, cen: [0, 0.5, 0], dist: 8.6 }, grua: { k: 0.4, cen: [0, 1.4, 0], dist: 9.7 },
    molino: { k: 0.36, cen: [0, -0.6, 0], dist: 9 }, robot: { k: 0.42, cen: [0, 0.5, 0], dist: 9.5 },
  };
  const cfg = d => CFG[d.caso] || CFG.faro;
  // (u, v) del plano y h de separación (alto en los planos horizontales; hacia el que mira en el molino).
  const p3 = (d, u, v, h) => (d.vertical ? [u, v, h || 0] : [u, h || 0, -v]);
  const aEsc = (d, p) => { const { k, cen } = cfg(d); return [(p[0] - cen[0]) * k, (p[1] - cen[1]) * k, (p[2] - cen[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un ángulo en posición normal en 3D: se gira con el dedo.';
  const forma = d => JSON.stringify([d.escena, d.caso]);
  const LIM = 5, H0 = 0.12;
  // Los cuatro cuadrantes: número y signos de x e y.
  const CUADS = [['I', 1, 1], ['II', -1, 1], ['III', -1, -1], ['IV', 1, -1]];

  // ---------- Respaldo plano: el plano de frente, con los mismos números ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const E = 24, O = [160, 140], q = (u, v) => [O[0] + u * E, O[1] - v * E], [u, v] = d.vivo, [a, b] = q(u, v);
    const col = c => `var(--${c}, ${VAR[c]})`, lin = (p, s, c, g) => `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(s[0])}" y2="${n(s[1])}" stroke="${c}" stroke-width="${g}" stroke-linecap="round"/>`;
    const txt = (x, y, t, c, an) => `<text x="${n(x)}" y="${n(y)}" fill="${c}" font-size="13" font-weight="700" text-anchor="${an || 'middle'}">${esc(t)}</text>`;
    let s = lin(q(-LIM, 0), q(LIM, 0), 'currentColor', 1) + lin(q(0, -LIM), q(0, LIM), 'currentColor', 1);
    // Nombre y punta de cada eje en su lado positivo, y el número de cada cuadrante en su esquina.
    s += `<path d="M${n(q(LIM, 0)[0] + 7)} ${O[1]} l-8 -4 v8 z M${O[0]} ${n(q(0, LIM)[1] - 7)} l-4 8 h8 z" fill="currentColor"/>`;
    s += txt(q(LIM, 0)[0] + 16, O[1] + 4, 'x', col('c-i')) + txt(O[0] + 12, q(0, LIM)[1] - 2, 'y', col('c-o'));
    CUADS.forEach(([t, a, b]) => { const [X, Y] = q(a * 4.7, b * 4.7); s += `<text x="${n(X)}" y="${n(Y + 4)}" fill="currentColor" fill-opacity="0.7" font-size="11" font-weight="700" text-anchor="middle">${t}</text>`; });
    if (!d.sinLado) {
      const g = rad(d.ang), R = 26, lg = d.ang > 180 ? 1 : 0;
      s += lin(O, [a, O[1]], col('c-i'), 4) + lin([a, O[1]], [a, b], col('c-o'), 4) + lin(O, [a, b], 'currentColor', 3);
      if (d.ang > 0.5) s += `<path d="M${O[0] + R} ${O[1]} A${R} ${R} 0 ${lg} 0 ${n(O[0] + R * Math.cos(g))} ${n(O[1] - R * Math.sin(g))}" fill="none" stroke="${col('c-h')}" stroke-width="3"/>`;
      s += txt((O[0] + a) / 2, O[1] + (v >= 0 ? 18 : -8), d.rotulos.x, col('c-i')) + txt(a + (u >= 0 ? 6 : -6), (O[1] + b) / 2, d.rotulos.y, col('c-o'), u >= 0 ? 'start' : 'end')
        + txt((O[0] + a) / 2 - (u * v >= 0 ? 24 : -24), (O[1] + b) / 2 - 8, d.rotulos.r, 'currentColor');
    }
    s += `<circle class="kit-cuerpo" data-prueba="1" cx="${n(q(...d.P)[0])}" cy="${n(q(...d.P)[1])}" r="6" fill="${OBJ.caja}" stroke="currentColor" stroke-width="1.5"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 280" width="320" height="280" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s}</svg>`;
  }

  // Sube los rótulos que se pisan (coordenadas de pantalla, y hacia abajo).
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - 2;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.escena,
    distancia: d => cfg(d).dist,
    construir(T, grupo, d, e, h) {
      const { k } = cfg(d), osc = h.oscuro(), tinta = h.varCss('--ink', '#2d2340');
      const V = p => new T.Vector3(...aEsc(d, p)), W = (u, v, a) => V(p3(d, u, v, a));
      const pon = (geo, c, p, en, o) => { const m = new T.Mesh(geo, h.material(c, o)); if (p) m.position.copy(en ? new T.Vector3(p[0] * k, p[1] * k, p[2] * k) : V(p)); (en || grupo).add(m); return m; };
      const caja = (x, y, z) => new T.BoxGeometry(x * k, y * k, z * k);
      const cil = (a, b, al, s) => new T.CylinderGeometry(a * k, b * k, al * k, s || h.SEG);
      const grupoEn = p => { const g = new T.Group(); g.position.copy(V(p)); grupo.add(g); return g; };
      const q = {}, objs = [];
      const c = d.caso;
      // --- Escenario y objeto que gira (rotor: a lo largo de +u; se rota con el ángulo) ---
      let rotor, P;
      if (c === 'faro') {
        pon(cil(6, 6, 0.3, 48), osc ? OBJ.marOsc : OBJ.mar, [0, -0.17, 0]);
        pon(cil(0.75, 1, 0.24), OBJ.isla, [0, 0.05, 0]);
        [[0.5, 0.44, 0.65, OBJ.blanco], [0.44, 0.38, 0.65, OBJ.rojo], [0.38, 0.32, 0.65, OBJ.blanco]].forEach(([b, a, al, cc], i) => pon(cil(a, b, al), cc, [0, 0.45 + i * 0.65, 0]));
        pon(cil(0.45, 0.45, 0.08), OBJ.aceroOsc, [0, 2.12, 0]); pon(cil(0.24, 0.24, 0.4), OBJ.luz, [0, 2.35, 0]); pon(cil(0, 0.36, 0.35), OBJ.rojo, [0, 2.72, 0]);
        rotor = grupoEn([0, 0, 0]);
        q.haz = new T.Mesh(new T.CylinderGeometry(0.12 * k, 0.45 * k, 1, h.SEG, 1, true), new T.MeshBasicMaterial({ color: new T.Color(osc ? '#ffe9a0' : '#f0c850'), transparent: true, opacity: osc ? 0.38 : 0.55, depthWrite: false, side: T.DoubleSide }));
        rotor.add(q.haz);
        P = grupoEn([0, 0, 0]); P.scale.setScalar(1.5);
        pon(caja(0.9, 0.26, 0.4), OBJ.rojo, [0, 0.12, 0], P); pon(caja(0.4, 0.26, 0.3), OBJ.blanco, [-0.1, 0.38, 0], P); pon(cil(0.03, 0.03, 0.6, 8), OBJ.aceroOsc, [0.2, 0.5, 0], P);
      } else if (c === 'grua') {
        pon(caja(11.4, 0.2, 11.4), osc ? OBJ.obraOsc : OBJ.obra, [0, -0.12, 0]);
        // Edificio a medio hacer y material, fuera de la zona de P.
        for (let i = 0; i < 3; i++) pon(caja(1.1, 0.1, 1.1), OBJ.piedra, [-4.95, 0.35 + i * 0.7, -4.95]);
        for (const x of [-5.4, -4.5]) for (const z of [-5.4, -4.5]) pon(caja(0.12, 1.9, 0.12), OBJ.piedra, [x, 0.9, z]);
        pon(caja(0.9, 0.3, 0.6), OBJ.madera, [5, 0.13, 5]);
        pon(caja(1.1, 0.2, 1.1), OBJ.aceroOsc, [0, 0.05, 0]);
        for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) pon(caja(0.07, 4.4, 0.07), OBJ.grua, [x, 2.3, z]);
        for (let i = 0; i < 6; i++) { const m = pon(caja(0.62, 0.05, 0.42), OBJ.grua, [0, 0.55 + i * 0.7, 0]); m.rotation.z = i % 2 ? 0.75 : -0.75; }
        rotor = grupoEn([0, 4.6, 0]);
        pon(caja(7.8, 0.14, 0.24), OBJ.grua, [2.1, 0, 0], rotor); pon(caja(6, 0.06, 0.06), OBJ.grua, [2.9, 0.36, 0], rotor);
        for (let i = 0; i < 6; i++) { const m = pon(caja(0.05, 0.42, 0.05), OBJ.grua, [0.5 + i, 0.18, 0], rotor); m.rotation.z = 0.5; }
        pon(caja(0.7, 0.6, 0.5), OBJ.aceroOsc, [-1.4, -0.3, 0], rotor); pon(caja(0.45, 0.5, 0.45), OBJ.blanco, [0, -0.3, 0.35], rotor);
        q.carro = new T.Group(); rotor.add(q.carro);
        pon(caja(0.4, 0.14, 0.34), OBJ.aceroOsc, [0, -0.14, 0], q.carro); pon(cil(0.025, 0.025, 3.7, 8), OBJ.aceroOsc, [0, -2, 0], q.carro); pon(caja(0.6, 0.45, 0.6), OBJ.caja, [0, -4, 0], q.carro);
        P = grupoEn([0, 0, 0]);
        pon(cil(0.55, 0.55, 0.04), OBJ.caja, [0, 0.02, 0], P); pon(cil(0.38, 0.38, 0.05), OBJ.blanco, [0, 0.025, 0], P);
      } else if (c === 'molino') {
        pon(cil(4.6, 4.6, 0.24, 48), osc ? OBJ.pastoOsc : OBJ.pasto, [0, -6.7, -1.6]);
        pon(cil(0.95, 1.5, 6.6), OBJ.piedra, [0, -3.3, -1.7]); pon(cil(0, 1.2, 1.2), OBJ.techo, [0, 0.6, -1.7]);
        pon(caja(0.7, 1.2, 0.1), OBJ.techo, [0, -6, -0.28]); pon(caja(0.5, 0.5, 0.1), OBJ.techo, [0, -2.9, -0.62]);
        const eje = pon(cil(0.16, 0.16, 1), OBJ.aceroOsc, [0, 0, -0.6]); eje.rotation.x = Math.PI / 2;
        rotor = grupoEn([0, 0, -0.22]);
        for (let i = 0; i < 4; i++) {
          const a = new T.Group(); a.rotation.z = i * Math.PI / 2; rotor.add(a);
          pon(caja(5.9, 0.12, 0.08), OBJ.madera, [2.95, 0, 0], a); pon(caja(4.4, 0.75, 0.04), OBJ.lona, [3.6, -0.42, 0], a);
          for (const x of [2.2, 3.6, 5]) pon(caja(0.05, 0.75, 0.07), OBJ.madera, [x, -0.42, 0], a);
        }
        const cu = pon(cil(0.3, 0.3, 0.3), OBJ.aceroOsc, [0, 0, 0], rotor); cu.rotation.x = Math.PI / 2;
        q.carro = new T.Group(); rotor.add(q.carro);
        pon(caja(0.36, 0.42, 0.2), OBJ.caja, [0, 0, 0.08], q.carro);
        P = grupoEn([0, 0, 0]);
      } else {
        pon(caja(11, 0.24, 11), osc ? OBJ.mesaOsc : OBJ.mesa, [0, -0.14, 0]);
        for (const x of [-4.9, 4.9]) for (const z of [-4.9, 4.9]) pon(caja(0.4, 0.8, 0.4), OBJ.aceroOsc, [x, -0.65, z]);
        pon(cil(0.6, 0.75, 0.35), OBJ.aceroOsc, [0, 0.17, 0]); pon(cil(0.36, 0.42, 0.8), OBJ.robot, [0, 0.7, 0]);
        rotor = grupoEn([0, 0, 0]);
        q.tramos = [0, 1].map(() => pon(new T.CylinderGeometry(0.17 * k, 0.2 * k, 1, h.SEG), OBJ.robot, [0, 0, 0], rotor));
        q.juntas = [0, 1, 2].map(i => { const m = pon(cil(0.27 - i * 0.03, 0.27 - i * 0.03, 0.5), OBJ.aceroOsc, [0, 0, 0], rotor); m.rotation.x = Math.PI / 2; return m; });
        q.pinza = new T.Group(); rotor.add(q.pinza);
        for (const z of [-0.24, 0.24]) pon(caja(0.1, 0.45, 0.06), OBJ.aceroOsc, [0, -0.25, z], q.pinza);
        P = grupoEn([0, 0, 0]);
        pon(caja(0.42, 0.42, 0.42), OBJ.caja, [0, 0.2, 0], P);
      }
      // --- Cuadrícula y ejes del plano (tonos neutros) ---
      const gris = osc ? '#d8d2e0' : '#6f6878', pts = [];
      const zg = d.vertical ? -0.1 : 0.03;
      if (!d.vertical) for (let i = -LIM; i <= LIM; i++) if (i) {
        const m = c === 'faro' ? Math.sqrt(33 - i * i) : LIM;   // en el mar, la cuadrícula termina en su borde redondo
        pts.push(W(i, -m, zg), W(i, m, zg), W(-m, i, zg), W(m, i, zg));
      }
      if (pts.length) grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: new T.Color(gris), transparent: true, opacity: 0.35 })));
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      const LE = d.vertical ? 6 : 5.4;
      // Cada eje termina en punta en su lado positivo (auditoría del 22 dic: no se sabía hacia dónde crecen x e y).
      for (const [a, b] of [[[-LE, 0], [LE + 0.35, 0]], [[0, -LE], [0, LE + 0.35]]]) {
        const fl = h.flecha(W(...a, zg), W(...b, zg), 0.014, gris);
        if (d.vertical) fl.children.forEach(m => { sobre(m).renderOrder = 8; });
        grupo.add(fl);
      }
      // --- Las variables: x, y, r (siempre encima) y el arco de θ ---
      const barra = (col, g) => { const m = sobre(new T.Mesh(new T.CylinderGeometry(g, g, 1, 12), h.material(col))); grupo.add(m); return m; };
      q.bx = barra(h.varCss('--c-i', VAR['c-i']), 0.045); q.by = barra(h.varCss('--c-o', VAR['c-o']), 0.045); q.br = barra(tinta, 0.035);
      q.punto = sobre(new T.Mesh(new T.SphereGeometry(0.075, 16, 12), h.material(tinta))); grupo.add(q.punto);
      // Arco: 18 cuentas, una cada 20°; se muestran las ya recorridas.
      const cH = h.varCss('--c-h', VAR['c-h']);
      q.cuentas = Array.from({ length: 18 }, () => { const m = sobre(new T.Mesh(new T.SphereGeometry(0.036, 8, 6), h.material(cH))); grupo.add(m); return m; });
      const et = (t, col) => { const w = { el: h.etiqueta(new T.Vector3(), t, col ? { color: col } : {}), pos: new T.Vector3() }; objs.push(w); return w; };
      q.ex = et(d.rotulos.x, 'c-i'); q.ey = et(d.rotulos.y, 'c-o'); q.er = et(d.rotulos.r); q.et = et('θ', 'c-h');
      // Nombre de cada eje en su punta positiva y número de cada cuadrante en su esquina, fuera del alcance de P (±4).
      const fijo = (t, p, col, chico) => { const w = et(t, col); w.pos.copy(p); h.moverEtiqueta(w.el, p);
        if (chico) Object.assign(w.el.style, { fontSize: '12px', padding: '1px 4px' }); return w; };
      const za = zg + 0.12, LQ = c === 'faro' ? 4.15 : 4.85;
      fijo('x', W(LE + 0.75, 0, za), 'c-i'); fijo('y', W(0, LE + 0.75, za), 'c-o');
      CUADS.forEach(([t, a, b]) => fijo(t, W(a * LQ, b * LQ, za), null, true));
      // Ningún rótulo de esta mesa se atenúa cuando un objeto queda delante: las barras de x, y y r ya se dibujan siempre
      // encima, y al girar la escena los nombres de los ejes y los cuadrantes son lo que dice dónde está cada signo.
      for (const w of objs) w.el.style.opacity = '1';
      // En cada cuadro, también al girar con el dedo: se separan los rótulos que se pisan.
      q.punto.frustumCulled = false; q.br.frustumCulled = false;
      const antes = (r, es, camara) => {
        const w = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!w || !H) return;
        const vis = objs.filter(o => o.el.style.visibility !== 'hidden'), nd = [];
        const cs = vis.map((o, i) => {
          const an = o.el.offsetWidth, al = o.el.offsetHeight, v = nd[i] = grupo.localToWorld(o.pos.clone()).project(camara);
          return { x: Math.max(an / 2 + 2, Math.min(w - an / 2 - 2, (v.x + 1) / 2 * w)), y: Math.max(al / 2 + 2, Math.min(H - al / 2 - 2, (1 - v.y) / 2 * H)), w: an, h: al };
        });
        separar(cs).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      // Lo que no se esconde nunca: el piso del escenario (la primera malla).
      grupo.children.find(o => o.isMesh).onBeforeRender = antes;
      rotor.userData.dice = true; P.userData.dice = true;
      Object.assign(q, { rotor, P, llego: null });
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [rotor, P], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const { k } = cfg(d), W = (u, v, a) => new T.Vector3(...aEsc(d, p3(d, u, v, a))), arriba = new T.Vector3(0, 1, 0);
      const tubo = (m, a, b) => { const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-4 && !d.sinLado; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      const [u, v] = d.vivo, a0 = rad(d.ang), zv = d.vertical ? 0.2 : H0;
      if (d.vertical) q.rotor.rotation.z = a0; else q.rotor.rotation.y = a0;
      q.P.position.copy(W(d.P[0], d.P[1], 0));
      q.rotor.userData.texto = q.P.userData.texto = d.alt;
      if (q.carro) q.carro.position.set(d.r * k, 0, 0);
      if (q.haz) {
        q.haz.visible = !d.sinLado;
        // Del foco (a 2,35 de alto) al agua, a la distancia r del pie del faro.
        const A = new T.Vector3(0, 2.35 * k, 0), B = new T.Vector3(d.r * k, 0.05 * k, 0), dir = A.clone().sub(B), L = dir.length();
        q.haz.position.copy(A).add(B).multiplyScalar(0.5); q.haz.quaternion.setFromUnitVectors(arriba, dir.normalize()); q.haz.scale.set(1, L, 1);
      }
      if (q.tramos) {
        const c = d.codo || { u: 0.6, h: 4 }, S = new T.Vector3(0, 1.1 * k, 0), C = new T.Vector3(c.u * k, c.h * k, 0), M = new T.Vector3(d.r * k, 0.75 * k, 0);
       
        [[S, C], [C, M]].forEach(([a, b], i) => { tubo(q.tramos[i], a, b); if (d.sinLado) q.tramos[i].visible = false; });
        [S, C, M].forEach((p, i) => { q.juntas[i].position.copy(p); q.juntas[i].visible = !d.sinLado; });
        q.pinza.position.copy(M); q.pinza.visible = !d.sinLado;
      }
      const O = W(0, 0, zv), F = W(u, 0, zv), Q = W(u, v, zv);
      tubo(q.bx, O, F); tubo(q.by, F, Q); tubo(q.br, O, Q); q.punto.position.copy(Q);
      const Ra = 1.15;
      q.cuentas.forEach((m, i) => { const g = (i + 1) * 20 - 10; m.visible = !d.sinLado && g <= d.ang + 1e-6; if (m.visible) m.position.copy(W(Ra * Math.cos(rad(g)), Ra * Math.sin(rad(g)), zv)); });
      // Un rótulo sin texto (el punto que viaja pasa por un eje) no se muestra.
      const pone = (w, p, t, ver) => { w.el.style.visibility = ver && t && !d.sinLado ? '' : 'hidden'; w.pos.copy(p); h.moverEtiqueta(w.el, p, t); };
      const su = u >= 0 ? 1 : -1, sv = v >= 0 ? 1 : -1, al = zv + 0.1;
      pone(q.ex, W(u / 2, -0.7 * sv, al), d.rotulos.x, true);
      pone(q.ey, W(u + 1 * su, v / 2, al), d.rotulos.y, true);
      const L = d.r || 1; // el rótulo de r, al lado opuesto de los catetos
      const kr = !d.vertical && v > 0 ? 0.85 : 0.62;   // al fondo, lejos de la torre para que no lo tape
      pone(q.er, W(u * kr - su * Math.abs(v) / L * 1.1, v * kr + sv * Math.abs(u) / L * 1.1, al), d.rotulos.r, true);
      const m = Math.min(a0 / 2, rad(40)); pone(q.et, W(1.75 * Math.cos(m), 1.75 * Math.sin(m), al), 'θ', d.ang > 20);
      // Al llegar a P, late una vez: señala el instante, no cambia ninguna medida.
      if (q.llego === false && d.llego && !d.sinLado && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.carro || q.P);
      q.llego = d.llego;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-posicion-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR, SPEC };
});
