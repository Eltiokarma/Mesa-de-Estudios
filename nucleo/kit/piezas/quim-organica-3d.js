/*
 * Pieza «quim-organica-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una sustancia que se huele en casa sobre la mesa
 * de la cocina y, encima, su molécula ampliada en bolas y varillas. El grupo funcional va en turquesa (varillas y halo);
 * el resto de la cadena, en gris. No calcula química (regla 1): los átomos, el grupo y los rótulos vienen de
 * nucleo/organica3d.js, que usa el motor de plantillas/funciones-organicas.
 *
 * datos = { escena, caso: 'alcohol' | 'vinagre' | 'quitaesmalte' | 'platano' | 'pescado' | 'naranja', h, escala, vista, alt,
 *   atomos: [{ el, p, grupo }], enlaces: [{ de, a, o, grupo }], aroma: [{ p, tam, giro }],
 *   rotulos: [{ id, texto, color?, en }] }   (puntos en unidades de la escena)
 * Los átomos iguales van en una sola malla con instancias, así la molécula entera cuesta pocas mallas. Los objetos son de
 * prueba (data-prueba en el respaldo), armados con código. La pared se esconde cuando la cámara pasa detrás.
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
  const VAR = { 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-o': '#a95300' };
  const COLOR_EL = { O: 'c-h', N: 'c-o' };                 // como en las figuras planas de la unidad
  const ATOMO = { C: '#6f6a76', H: '#f3f0ec', varilla: '#a7a1ab' };
  const OBJ = {
    mesa: '#cfae84', canto: '#b08d63', pared: '#dfe3dc', junta: '#c6ccc3', vidrio: '#cfe3ee', tapa: '#f4f2ee', liquidoAlcohol: '#bcd9ef',
    etiqueta: '#fbfaf6', franja: '#5b8fd0', algodon: '#ffffff', vinagre: '#b98a4a', corcho: '#c9a071', lechuga: '#9ccb6a', tazon: '#eef0f2',
    acetona: '#f0bcd6', esmalte: '#e58fb4', tapaNegra: '#3a3640', platano: '#f2d350', punta: '#7a6238', plato: '#f3f4f6', borde: '#a9c3dc',
    pez: '#a9b9c6', vientre: '#dfe7ec', aleta: '#7f93a4', ojo: '#26242c', limon: '#dfe67a', naranja: '#f2a23a', pulpa: '#f9c46c', blanca: '#fdf1d8', hoja: '#7fb257',
  };
  const R = { C: 0.34, O: 0.33, N: 0.34, H: 0.22 };        // radio de cada bola (Å): bolas y varillas, no tamaño real
  const Y = -1.45;                                          // altura de la mesa
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -22, inclinacion: 14 };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una molécula en 3D: se gira con el dedo.';

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => `var(--${c}, ${VAR[c]})`;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const SILUETA = {
    alcohol: `<rect x="112" y="186" width="34" height="42" rx="5" fill="${OBJ.liquidoAlcohol}"/><rect x="121" y="174" width="16" height="12" fill="${OBJ.tapa}"/><circle cx="188" cy="219" r="10" fill="${OBJ.algodon}"/>`,
    vinagre: `<path d="M112 228v-34l9-12v-18h12v18l9 12v34z" fill="${OBJ.vinagre}"/><path d="M164 212h50q-4 16-16 16h-18q-12 0-16-16z" fill="${OBJ.tazon}"/>`,
    quitaesmalte: `<rect x="112" y="198" width="40" height="30" rx="5" fill="${OBJ.acetona}"/><rect x="122" y="186" width="20" height="12" fill="${OBJ.tapa}"/><rect x="180" y="212" width="18" height="16" rx="3" fill="${OBJ.esmalte}"/><rect x="185" y="192" width="8" height="20" fill="${OBJ.tapaNegra}"/>`,
    platano: `<path d="M112 200q20 34 92 18q-20 -4 -76 -26z" fill="${OBJ.platano}"/>`,
    pescado: `<ellipse cx="160" cy="224" rx="72" ry="8" fill="${OBJ.plato}"/><path d="M106 214q40-26 84 0l22-12v24l-22-12q-44 20-84 0z" fill="${OBJ.pez}"/><circle cx="120" cy="211" r="2.5" fill="${OBJ.ojo}"/>`,
    naranja: `<circle cx="134" cy="205" r="22" fill="${OBJ.naranja}"/><circle cx="188" cy="212" r="17" fill="${OBJ.pulpa}"/>`,
  };
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 52, k = d.escala || 0.5;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const s = [`<rect x="14" y="224" width="292" height="16" rx="4" fill="${OBJ.mesa}" stroke="currentColor" stroke-opacity="0.4"/>`,
      `<g class="kit-objeto" data-prueba="1" stroke="currentColor" stroke-opacity="0.5">${SILUETA[d.caso] || ''}</g>`];
    for (const e of lista(d.enlaces)) {
      const a = p2(e.de), b = p2(e.a), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * 3.5, ny = (b[0] - a[0]) / L * 3.5;
      for (const q of e.o === 2 ? [-1, 1] : [0]) s.push(`<line x1="${n(a[0] + nx * q)}" y1="${n(a[1] + ny * q)}" x2="${n(b[0] + nx * q)}" y2="${n(b[1] + ny * q)}" stroke="${e.grupo ? col('c-i') : ATOMO.varilla}" stroke-width="4"/>`);
    }
    for (const a of lista(d.atomos).map(x => ({ x, q: p2(x.p) })).sort((x, y) => x.q[2] - y.q[2])) {
      s.push(`<circle class="kit-atomo" cx="${n(a.q[0])}" cy="${n(a.q[1])}" r="${n(R[a.x.el] * k * E)}" fill="${COLOR_EL[a.x.el] ? col(COLOR_EL[a.x.el]) : ATOMO[a.x.el]}" stroke="${a.x.grupo ? col('c-i') : 'currentColor'}" stroke-width="${a.x.grupo ? 3 : 0.8}"/>`);
    }
    for (const r of lista(d.rotulos)) {
      const q = r.id === 'objeto' ? [W / 2, 254] : p2(r.en), medio = r.texto.length * 3.6;
      s.push(`<text x="${n(Math.max(medio + 4, Math.min(W - medio - 4, q[0])))}" y="${n(Math.max(14, q[1]))}" text-anchor="middle" font-size="13" font-weight="700" fill="${r.color ? col(r.color) : 'currentColor'}">${esc(r.texto)}</text>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.h, lista(d.atomos).length]);
  const PIEZAS = { alcohol: 9, vinagre: 9, quitaesmalte: 7, platano: 12, pescado: 11, naranja: 10 };
  const mallas = d => 4 + (PIEZAS[d.caso] || 0) + 9 + lista(d.aroma).length * 2;

  // ---------- Los objetos ----------
  function objeto(T, d, h) {
    const g = new T.Group(), S = h.SEG;
    const pon = (geo, c, p, o) => { const m = new T.Mesh(geo, h.material(c, o)); m.position.set(p[0], p[1] + Y, p[2]); g.add(m); return m; };
    const cil = (r1, r2, a, c, p, o) => pon(new T.CylinderGeometry(r1, r2, a, S), c, p, o);
    const bola = (r, c, p, e) => { const m = pon(new T.SphereGeometry(r, S, S / 2), c, p); if (e) m.scale.set(...e); return m; };
    const torno = (perfil, c, p, o) => pon(new T.LatheGeometry(perfil.map(q => new T.Vector2(q[0], q[1])), S), c, p, o);
    const vidrio = { transparent: true, opacity: 0.4 };
    if (d.caso === 'alcohol') {
      torno([[0, 0], [0.33, 0], [0.36, 0.04], [0.36, 0.72], [0.3, 0.84], [0.14, 0.9], [0.14, 1]], OBJ.vidrio, [-0.75, 0, 0], vidrio);
      cil(0.32, 0.32, 0.6, OBJ.liquidoAlcohol, [-0.75, 0.32, 0]);
      cil(0.365, 0.365, 0.34, OBJ.etiqueta, [-0.75, 0.38, 0]);
      cil(0.37, 0.37, 0.08, OBJ.franja, [-0.75, 0.47, 0]);
      cil(0.17, 0.17, 0.16, OBJ.tapa, [-0.12, 0.08, 0.5]);
      for (const [x, y, z, r] of [[0.7, 0.17, 0.1, 0.2], [0.95, 0.15, 0.3, 0.18], [0.62, 0.14, 0.42, 0.17], [0.8, 0.36, 0.25, 0.17]]) bola(r, OBJ.algodon, [x, y, z], [1, 0.88, 1]);
    } else if (d.caso === 'vinagre') {
      torno([[0, 0], [0.3, 0], [0.33, 0.04], [0.33, 0.62], [0.24, 0.84], [0.1, 1.0], [0.1, 1.3], [0.13, 1.32]], OBJ.vidrio, [-0.75, 0, 0], vidrio);
      torno([[0, 0.02], [0.29, 0.02], [0.29, 0.6], [0.21, 0.8], [0, 0.8]], OBJ.vinagre, [-0.75, 0, 0]);
      cil(0.1, 0.08, 0.2, OBJ.corcho, [-0.2, 0.08, 0.6]).rotation.z = Math.PI / 2;
      torno([[0, 0.02], [0.28, 0.02], [0.52, 0.2], [0.6, 0.42], [0.56, 0.42], [0.48, 0.22], [0, 0.1]], OBJ.tazon, [0.75, 0, 0.1], { side: T.DoubleSide });
      for (const [x, z, r] of [[0.55, 0.1, 0.24], [0.95, 0.15, 0.22], [0.75, -0.1, 0.25], [0.75, 0.34, 0.2]]) bola(r, OBJ.lechuga, [x, 0.38, z], [1, 0.55, 1]);
      bola(0.13, '#d9604c', [0.8, 0.53, 0.2]);
    } else if (d.caso === 'quitaesmalte') {
      torno([[0, 0], [0.4, 0], [0.43, 0.04], [0.43, 0.6], [0.2, 0.74], [0.2, 0.84]], OBJ.vidrio, [-0.6, 0, 0], vidrio);
      cil(0.38, 0.38, 0.5, OBJ.acetona, [-0.6, 0.28, 0]);
      cil(0.435, 0.435, 0.26, OBJ.etiqueta, [-0.6, 0.32, 0]);
      cil(0.24, 0.24, 0.16, OBJ.tapa, [0.05, 0.08, 0.6]);
      cil(0.2, 0.22, 0.34, OBJ.esmalte, [0.85, 0.17, 0.1]);
      cil(0.08, 0.11, 0.5, OBJ.tapaNegra, [0.85, 0.59, 0.1]);
      bola(0.2, OBJ.algodon, [0.55, 0.16, 0.65], [1, 0.8, 1]);
    } else if (d.caso === 'platano') {
      // Tres plátanos de una mano: se unen en el tallo y se abren; cada uno, un tubo curvo con sus dos puntas.
      for (const [k, z] of [[0, -0.36], [1, 0], [2, 0.36]]) {
        const p = [[-1.05, 0.62, z * 0.25], [-0.75, 0.34, z * 0.7], [-0.1, 0.19, z * 1.25], [0.55, 0.24, z * 1.5], [1.0, 0.52, z * 1.5]].map(q => new T.Vector3(...q));
        pon(new T.TubeGeometry(new T.CatmullRomCurve3(p), 20, 0.185, 10), OBJ.platano, [0, 0, 0]);
        bola(0.185, OBJ.platano, [p[4].x, p[4].y, p[4].z]);
        bola(0.08, OBJ.punta, [p[4].x + 0.12, p[4].y + 0.13, p[4].z]);
        bola(0.18, OBJ.platano, [p[0].x, p[0].y, p[0].z]);
      }
      cil(0.09, 0.15, 0.34, OBJ.punta, [-1.18, 0.82, 0]).rotation.z = 0.5;
    } else if (d.caso === 'pescado') {
      torno([[0, 0.03], [0.9, 0.03], [1.3, 0.12], [1.32, 0.15], [0.9, 0.07], [0, 0.07]], OBJ.plato, [0, 0, 0], { side: T.DoubleSide });
      const aro = pon(new T.TorusGeometry(1.31, 0.025, 6, S * 2), OBJ.borde, [0, 0.14, 0]); aro.rotation.x = Math.PI / 2;
      bola(0.4, OBJ.pez, [-0.12, 0.4, 0], [1.95, 0.78, 0.5]);
      bola(0.36, OBJ.vientre, [-0.14, 0.34, 0], [1.9, 0.72, 0.54]);
      const plana = (P, c, p) => { const s = new T.Shape(); P.forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q))); const geo = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); geo.translate(0, 0, -0.025); return pon(geo, c, p); };
      plana([[0, 0], [0.45, 0.34], [0.34, 0], [0.45, -0.28]], OBJ.aleta, [0.58, 0.42, 0]);
      plana([[-0.3, 0], [0.05, 0.22], [0.38, 0]], OBJ.aleta, [-0.1, 0.68, 0]);
      for (const z of [-1, 1]) bola(0.055, OBJ.ojo, [-0.66, 0.46, 0.13 * z]);
      const l = cil(0.24, 0.24, 0.07, OBJ.limon, [0.5, 0.13, 0.7]); l.rotation.x = 0.15;
      cil(0.2, 0.2, 0.075, OBJ.blanca, [0.5, 0.132, 0.7]).rotation.x = 0.15;
    } else if (d.caso === 'naranja') {
      bola(0.46, OBJ.naranja, [-0.6, 0.45, 0]);
      cil(0.03, 0.04, 0.1, OBJ.punta, [-0.6, 0.94, 0]);
      const hoja = bola(0.2, OBJ.hoja, [-0.42, 0.97, 0.02], [1, 0.16, 0.5]); hoja.rotation.z = 0.35;
      // Media naranja: la cáscara, la parte blanca y ocho gajos de cara al alumno.
      const m = new T.Group(); m.position.set(0.72, Y + 0.42, 0.25); m.rotation.set(1.05, 0, -0.15); g.add(m);
      const casco = new T.Mesh(new T.SphereGeometry(0.44, S, S / 2, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2), h.material(OBJ.naranja)); m.add(casco);
      const disco = (r, y, c) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, 0.02, S), h.material(c)); q.position.y = y; m.add(q); };
      disco(0.44, 0, OBJ.naranja); disco(0.4, 0.012, OBJ.blanca);
      const gajos = new T.InstancedMesh(new T.SphereGeometry(0.1, 10, 8), h.material(OBJ.pulpa), 8), M = new T.Matrix4();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; M.makeRotationY(-a); M.scale(new T.Vector3(1.55, 0.25, 0.85)); M.setPosition(0.21 * Math.cos(a), 0.022, 0.21 * Math.sin(a)); gajos.setMatrixAt(i, M); }
      m.add(gajos);
    }
    return g;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: d => d.distancia || 8.6,
    construir(T, grupo, d, e, h) {
      const color = c => h.varCss(`--${c}`, VAR[c]), V = p => new T.Vector3(...p), arriba = new T.Vector3(0, 1, 0), k = d.escala || 0.5;
      const oscuro = h.oscuro();
      // La cocina: la mesa y, al fondo, la pared de azulejos con sus juntas (se esconde vista desde atrás).
      const mesa = new T.Mesh(new T.BoxGeometry(4.4, 0.14, 2.7), h.material(OBJ.mesa)); mesa.position.set(0, Y - 0.07, 0); grupo.add(mesa);
      const canto = new T.Mesh(new T.BoxGeometry(4.3, 0.12, 2.6), h.material(OBJ.canto)); canto.position.set(0, Y - 0.2, 0); grupo.add(canto);
      const fondo = new T.Group(); grupo.add(fondo);
      const pared = new T.Mesh(new T.BoxGeometry(4.4, 1.5, 0.06), h.material(oscuro ? '#6a6f78' : OBJ.pared)); pared.position.set(0, Y + 0.75, -1.32); fondo.add(pared);
      const J = [];
      for (let x = -1.65; x < 2; x += 0.55) J.push(V([x, Y, -1.285]), V([x, Y + 1.5, -1.285]));
      for (let y = 0.5; y < 1.4; y += 0.5) J.push(V([-2.2, Y + y, -1.285]), V([2.2, Y + y, -1.285]));
      fondo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(J), new T.LineBasicMaterial({ color: new T.Color(oscuro ? '#868c96' : OBJ.junta) })));
      const mira = new T.Vector3();
      mesa.onBeforeRender = (r, s, cam) => { mira.set(0, 0, 1).transformDirection(grupo.matrixWorld); fondo.visible = mira.z > 0.05; };
      const cosa = objeto(T, d, h); cosa.userData.texto = alt(d); grupo.add(cosa);

      // La molécula: una malla con instancias por clase de bola y de varilla.
      const mol = new T.Group(); grupo.add(mol);
      const M = new T.Matrix4(), uno = new T.Vector3(1, 1, 1), q0 = new T.Quaternion();
      const bolas = (l, radio, c, o) => {
        if (!l.length) return null;
        const m = new T.InstancedMesh(new T.SphereGeometry(1, h.SEG, h.SEG / 2), h.material(c, o), l.length);
        l.forEach((a, i) => m.setMatrixAt(i, M.compose(V(a.p), q0, uno.clone().multiplyScalar(radio(a) * k)))); mol.add(m); return m;
      };
      const at = lista(d.atomos);
      for (const el of ['C', 'H', 'O', 'N']) bolas(at.filter(a => a.el === el), a => R[a.el], COLOR_EL[el] ? color(COLOR_EL[el]) : el === 'C' && oscuro ? '#8d8796' : ATOMO[el]);
      const halo = bolas(at.filter(a => a.grupo), a => R[a.el] * 1.55, color('c-i'), { transparent: true, opacity: 0.32, depthWrite: false });
      if (halo) halo.renderOrder = 5;
      // El doble enlace son dos varillas, separadas en el plano del grupo.
      const varillas = (l, c, r) => {
        const S = []; for (const b of l) { const de = V(b.de), a = V(b.a); if (b.o === 2) {
          const u = a.clone().sub(de).normalize(), otro = lista(d.enlaces).find(x => x !== b && [x.de, x.a].some(p => V(p).distanceTo(de) < 1e-6 || V(p).distanceTo(a) < 1e-6));
          const w = V(otro.a).sub(V(otro.de)), n2 = w.addScaledVector(u, -w.dot(u)).normalize().multiplyScalar(0.13 * k);
          S.push([de.clone().add(n2), a.clone().add(n2)], [de.clone().sub(n2), a.clone().sub(n2)]);
        } else S.push([de, a]); }
        if (!S.length) return;
        const m = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10), h.material(c), S.length);
        S.forEach(([p, q], i) => { const v = q.clone().sub(p), L = v.length(); m.setMatrixAt(i, M.compose(p.clone().addScaledVector(v, 0.5), new T.Quaternion().setFromUnitVectors(arriba, v.normalize()), new T.Vector3(r * k, L, r * k))); });
        mol.add(m);
      };
      varillas(lista(d.enlaces).filter(b => !b.grupo), ATOMO.varilla, 0.1);
      varillas(lista(d.enlaces).filter(b => b.grupo), color('c-i'), 0.12);

      // Las que suben con el olor: la misma molécula en chico, sin H (gris la cadena, turquesa el grupo).
      const pes = at.filter(a => a.el !== 'H'), c0 = [0, 1, 2].map(j => pes.reduce((s, a) => s + a.p[j], 0) / pes.length), chico = 0.2;
      const aroma = lista(d.aroma).map(() => {
        const g = new T.Group();
        for (const [gr, c] of [[false, ATOMO.varilla], [true, color('c-i')]]) {
          const l = pes.filter(a => a.grupo === gr); if (!l.length) continue;
          const m = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), h.material(c), l.length);
          l.forEach((a, i) => m.setMatrixAt(i, M.compose(V(a.p.map((x, j) => (x - c0[j]) * chico)), q0, uno.clone().multiplyScalar(0.05)))); g.add(m);
        }
        grupo.add(g); return g;
      });
      for (const r of lista(d.rotulos)) h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {});
      grupo.userData.vivos = { aroma };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [cosa], aria: alt(d) };
    },
    tocar: o => { for (let x = o; x; x = x.parent) if (x.userData && x.userData.texto) return x.userData.texto; return ''; },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      lista(d.aroma).forEach((a, i) => { const g = q.aroma[i]; if (!g) return; g.visible = a.tam > 0.01; g.position.set(...a.p); g.rotation.set(0.4, a.giro, a.giro * (i % 2 ? 1 : -1)); g.scale.setScalar(Math.max(0.01, a.tam)); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-organica-3d', dibujar, alt, montar, girar, forma, mallas, OBJ, VAR };
});
