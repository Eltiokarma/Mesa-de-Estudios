/*
 * Pieza «geo-puntosnotables-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro lugares por encontrar en un
 * triángulo. Una placa que se equilibra en un dedo, una antena entre tres pueblos, un aspersor en un jardín con muros y
 * una estatua en una plaza de noche con una luz en cada esquina. No calcula geometría (regla 1): todo viene de
 * nucleo/puntosnotables3d.js; aquí solo se arma y se mueve.
 *
 * datos = escena(…).datos del motor: { caso, forma, A, B, C, P, t, valores, lineas, alt y lo propio de cada caso }.
 * Un color por esquina: A naranja, B turquesa y C rosado; en el jardín, cada distancia lleva el color de la esquina de
 * enfrente del muro (BC, el de A). Los objetos son de prueba, armados con código (data-prueba en el respaldo).
 * Los rótulos se separan solos en cada cuadro, también al girar con el dedo.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const COL = ['c-o', 'c-i', 'c-h'], NOM = ['A', 'B', 'C'];
  const OBJ = {
    mesa: '#c9b08e', placa: '#f2ead9', canto: '#b9a98c', piel: '#e8bd9c', manga: '#8a93b5', libro1: '#7183ad', libro2: '#d9c9a3', vaso: '#aab4bd', lapiz: '#efd36a',
    campo: '#b9cf9a', casa: '#f6efe2', techo: '#8d6a5f', arbol: '#7ba36c', tronco: '#6b5a4c', acero: '#8b95a1', luzRoja: '#ff6b5e',
    pasto: '#a6cf86', tierra: '#dccdb0', muro: '#d8cbbd', agua: '#5aa9e6', flor: '#f7d774',
    plaza: '#56536b', loseta: '#7b7791', piedra: '#cfcbd8', poste: '#33303f', apagado: '#8f8b9c',
  };
  const K = 0.27;
  const cen = d => [(Math.min(d.A[0], d.B[0], d.C[0]) + Math.max(d.A[0], d.B[0], d.C[0])) / 2, 3.6];
  // Del plano del motor (x a la derecha, y hacia el fondo, z hacia arriba) a la escena.
  const aEsc = (d, p) => { const c = cen(d); return [(p[0] - c[0]) * K, (p[2] || 0) * K - 0.35, -(p[1] - c[1]) * K]; };
  const VISTA = { placa: { giro: -24, inclinacion: 24 }, antena: { giro: -22, inclinacion: 34 }, aspersor: { giro: -20, inclinacion: 40 }, luces: { giro: -22, inclinacion: 42 } };
  const vistaDe = d => VISTA[d.caso];
  const n2 = v => String(Math.round(v * 10) / 10).replace('.', ',');
  const alt = d => d.alt || 'Un triángulo con un objeto por ubicar.';
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Una línea de luz recortada al redondel de la plaza (radio 11,5 alrededor del centro).
  const PLAZA = 11.5;
  function recorte(d, l) {
    const c = cen(d), dx = l[1][0] - l[0][0], dy = l[1][1] - l[0][1], fx = l[0][0] - c[0], fy = l[0][1] - c[1];
    const a = dx * dx + dy * dy, b = 2 * (fx * dx + fy * dy), q = fx * fx + fy * fy - (PLAZA - 0.3) ** 2;
    if (a < 1e-9) return [l[0], l[0]];
    const D = b * b - 4 * a * q; if (D <= 0) return [l[0], l[0]];
    const s = Math.sqrt(D), u0 = Math.max(0, (-b - s) / (2 * a)), u1 = Math.min(1, (-b + s) / (2 * a));
    return [[l[0][0] + dx * u0, l[0][1] + dy * u0], [l[0][0] + dx * u1, l[0][1] + dy * u1]];
  }
  // Los rótulos de cada caso: [{ p, texto, color }], siempre los mismos y en el mismo orden (la animación solo los mueve).
  function rotulos(d) {
    const g = [(d.A[0] + d.B[0] + d.C[0]) / 3, (d.A[1] + d.B[1] + d.C[1]) / 3], V = [d.A, d.B, d.C];
    const afuera = (Q, k) => { const L = Math.hypot(Q[0] - g[0], Q[1] - g[1]); return [Q[0] + (Q[0] - g[0]) / L * k, Q[1] + (Q[1] - g[1]) / L * k]; };
    if (d.caso === 'placa') return V.map((Q, i) => ({ p: [d.puntas[i][0], d.puntas[i][1], d.puntas[i][2] + 1], texto: NOM[i], color: COL[i] }));
    if (d.caso === 'antena') return V.map((Q, i) => ({ p: [...afuera(Q, 1.5), 1.9], texto: `${NOM[i]}: ${n2(d.valores[i])} km`, color: COL[i] }));
    if (d.caso === 'luces') return V.map((Q, i) => ({ p: [...afuera(Q, 1.2), 2.4], texto: NOM[i], color: COL[i] }));
    return V.map((Q, i) => ({ p: [...afuera(Q, 1.1), 0.9], texto: NOM[i], color: null }))
      .concat(d.lineas.map((l, i) => ({ p: [(l[0][0] + l[1][0] * 2) / 3, (l[0][1] + l[1][1] * 2) / 3, 1.2], texto: `${n2(d.valores[i])} m`, color: COL[i], oculta: !d.dentro })));
  }

  // ---------- Respaldo plano ----------
  const r1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 50;
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [r1(W / 2 + q[0] * E), r1(H / 2 - q[1] * E)]; };
    const pts = l => l.map(p => p2(p).join(',')).join(' '), out = [];
    const redondo = (c, r, z, at) => `<polygon points="${pts(Array.from({ length: 40 }, (_, i) => [c[0] + r * Math.cos(i * Math.PI / 20), c[1] + r * Math.sin(i * Math.PI / 20), z || 0]))}" ${at}/>`;
    const piso = { placa: 'mesa', antena: 'campo', aspersor: 'tierra', luces: 'plaza' }[d.caso];
    out.push(redondo(cen(d), PLAZA, 0, `fill="${OBJ[piso]}"`));
    const tri = d.caso === 'placa' ? d.puntas : [d.A, d.B, d.C];
    out.push(`<polygon class="kit-triangulo" points="${pts(tri)}" fill="${{ placa: OBJ.placa, antena: 'none', aspersor: OBJ.pasto, luces: OBJ.loseta }[d.caso]}" stroke="currentColor" stroke-width="1.5"/>`);
    if (d.radio) out.push(redondo(d.P, d.radio, 0, `fill="${OBJ.agua}" fill-opacity="0.45"`));
    (d.lineas || []).forEach((l, i) => {
      if (d.caso === 'aspersor' && !d.dentro) return;
      const [a, b] = d.caso === 'luces' ? recorte(d, l) : l, q = p2(a), w = p2(b);
      out.push(`<line class="kit-linea" x1="${q[0]}" y1="${q[1]}" x2="${w[0]}" y2="${w[1]}" stroke="var(--${COL[i]}, ${VAR[COL[i]]})" stroke-width="3"/>`);
    });
    const b = p2(d.P), al = p2([d.P[0], d.P[1], d.caso === 'placa' ? d.dedo : 2.4]);
    out.push(`<line data-prueba="1" x1="${b[0]}" y1="${b[1]}" x2="${al[0]}" y2="${al[1]}" stroke="${{ placa: OBJ.piel, antena: OBJ.acero, aspersor: OBJ.acero, luces: OBJ.piedra }[d.caso]}" stroke-width="7" stroke-linecap="round"/>`);
    for (const e of rotulos(d)) if (!e.oculta) { const q = p2(e.p); out.push(`<text x="${q[0]}" y="${q[1]}" text-anchor="middle" font-size="12" font-weight="700" fill="${e.color ? `var(--${e.color}, ${VAR[e.color]})` : 'currentColor'}">${esc(e.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.forma]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: () => 9.6,
    forma,
    construir(T, grupo, d, e, h) {
      const color = c => h.varCss(`--${c}`, VAR[c]), mat = (c, o) => h.material(c, o);
      const V = p => new T.Vector3(...aEsc(d, p)), VS = [d.A, d.B, d.C], c0 = cen(d);
      const pon = (geo, c, p, o, donde) => { const m = new T.Mesh(geo, mat(c, o)); if (p) m.position.copy(V(p)); (donde || grupo).add(m); return m; };
      const cil = (r0, r1b, alto, seg) => new T.CylinderGeometry(r0 * K, r1b * K, alto * K, seg || h.SEG);
      const caja = (x, y, z) => new T.BoxGeometry(x * K, y * K, z * K);
      // Muchos objetos iguales en una sola malla: [[x, y, z, escala, giro]…].
      const varios = (geo, c, l) => {
        const m = new T.InstancedMesh(geo, mat(c), l.length), o = new T.Object3D();
        l.forEach((q, i) => { o.position.copy(V(q)); o.scale.setScalar(q[3] || 1); o.rotation.y = q[4] || 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
        grupo.add(m); return m;
      };
      const q = { et: [] };
      const piso = { placa: 'mesa', antena: 'campo', aspersor: 'tierra', luces: 'plaza' }[d.caso];
      const suelo = pon(cil(PLAZA, PLAZA, 0.5, 48), OBJ[piso], [c0[0], c0[1], -0.26]);
      // El triángulo como losa de poco alto; `z` es la altura de su cara de abajo.
      const losa = alto => {
        const s = new T.Shape(); VS.forEach((p, i) => { const v = aEsc(d, p); if (i) s.lineTo(v[0], -v[2]); else s.moveTo(v[0], -v[2]); });
        const g = new T.ExtrudeGeometry(s, { depth: alto * K, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
      };
      const movil = new T.Group(); grupo.add(movil); q.movil = movil;
      const arbol = (l) => { varios(cil(0.12, 0.16, 0.9, 6), OBJ.tronco, l.map(p => [p[0], p[1], 0.45 * (p[3] || 1), p[3]])); varios(new T.ConeGeometry(0.7 * K, 2 * K, 8), OBJ.arbol, l.map(p => [p[0], p[1], 1.8 * (p[3] || 1), p[3]])); };
      if (d.caso === 'placa') {
        q.placa = new T.Group(); const m = new T.Mesh(losa(0.25), mat(OBJ.placa)); q.placa.add(m); grupo.add(q.placa);
        q.placa.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: new T.Color(OBJ.canto) })));
        VS.forEach((p, i) => { const b = new T.Mesh(new T.SphereGeometry(0.32 * K, 16, 10), mat(color(COL[i]))); b.position.copy(V(p)); b.position.y += 0.2 * K; q.placa.add(b); });
        // La mano: puño, manga y el dedo que apunta arriba.
        const pieza = (g, c, y, x) => { const w = new T.Mesh(g, mat(c)); w.position.set((x || 0) * K, y * K, 0); movil.add(w); return w; };
        pieza(cil(0.42, 0.5, d.dedo - 0.45, 16), OBJ.piel, (d.dedo - 0.45) / 2); pieza(new T.SphereGeometry(0.42 * K, 16, 12), OBJ.piel, d.dedo - 0.45);
        const pu = pieza(new T.SphereGeometry(0.95 * K, 18, 12), OBJ.piel, 0.75, 0.35); pu.scale.set(1.15, 0.85, 1);
        const mg = pieza(cil(0.8, 0.95, 2, 16), OBJ.manga, 0.75, 2); mg.rotation.z = Math.PI / 2;
        const x = c0[0] + 7, y = c0[1] + 7;
        pon(caja(3.6, 0.6, 2.4), OBJ.libro1, [x - 0.3, y, 0.3]); pon(caja(3.2, 0.5, 2.2), OBJ.libro2, [x - 0.4, y, 0.85]);
        pon(cil(0.8, 0.7, 2), OBJ.vaso, [c0[0] - 7.5, y - 0.5, 1]);
        for (const s of [-1, 1]) { const l = pon(cil(0.12, 0.12, 3, 6), OBJ.lapiz, [c0[0] - 7.5 + s * 0.3, y - 0.5, 2.2]); l.rotation.z = -s * 0.18; }
      }
      if (d.caso === 'antena') {
        const g = [(d.A[0] + d.B[0] + d.C[0]) / 3, (d.A[1] + d.B[1] + d.C[1]) / 3], casas = [];
        for (const p of VS) { const w = Math.atan2(p[1] - g[1], p[0] - g[0]); for (const [a, r, s] of [[0, 1, 1], [1.3, 1.1, 0.8], [-1.3, 1.1, 0.85]]) casas.push([p[0] + Math.cos(w + a) * r, p[1] + Math.sin(w + a) * r, 0, s, w + a]); }
        varios(caja(0.9, 0.8, 0.9), OBJ.casa, casas.map(k => [k[0], k[1], 0.4 * k[3], k[3], k[4]]));
        varios(new T.ConeGeometry(0.8 * K, 0.6 * K, 4), OBJ.techo, casas.map(k => [k[0], k[1], 1.1 * k[3], k[3], k[4] + Math.PI / 4]));
        q.faros = VS.map((p, i) => pon(new T.SphereGeometry(0.3 * K, 16, 10), color(COL[i]), [p[0], p[1], 0.3]));
        arbol([[-8, 5], [-7, 7, 0, 0.8], [-5, 9, 0, 1.1], [7, 8.4], [8.5, 6, 0, 0.8], [9.5, 1, 0, 0.9], [-9.8, 1], [4, -9, 0, 0.8], [-5, -8.5, 0, 0.9]].map(p => [p[0] + c0[0], p[1] + c0[1], 0, p[3] || 1]));
        // La torre: tres patas, cuatro anillos y la luz de la punta.
        for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3; movil.add(h.barra(new T.Vector3(Math.cos(a) * 0.7 * K, 0, Math.sin(a) * 0.7 * K), new T.Vector3(0, 4.2 * K, 0), 0.07 * K, OBJ.acero)); }
        for (const z of [0.8, 1.6, 2.4, 3.2]) { const a = new T.Mesh(new T.TorusGeometry((0.7 * (1 - z / 4.2) + 0.04) * K, 0.05 * K, 6, 12), mat(OBJ.acero)); a.rotation.x = Math.PI / 2; a.position.y = z * K; movil.add(a); }
        const l = new T.Mesh(new T.SphereGeometry(0.24 * K, 12, 8), mat(OBJ.luzRoja)); l.position.y = 4.3 * K; movil.add(l);
        q.onda = new T.Group(); grupo.add(q.onda);
        q.onda.add(new T.Mesh(new T.SphereGeometry(1, h.SEG, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color('#ffffff'), transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide })));
        const an = new T.Mesh(new T.RingGeometry(0.965, 1, 64), new T.MeshBasicMaterial({ color: new T.Color('#ffffff'), side: T.DoubleSide })); an.rotation.x = -Math.PI / 2; q.onda.add(an);
      }
      if (d.caso === 'aspersor') {
        pon(losa(0.12), OBJ.pasto).position.y = -0.35;
        [[d.B, d.C], [d.C, d.A], [d.A, d.B]].forEach(([X, Y]) => {
          const L = Math.hypot(Y[0] - X[0], Y[1] - X[1]), nx = (Y[1] - X[1]) / L, ny = -(Y[0] - X[0]) / L;      // hacia afuera
          const m = pon(caja(L, 0.7, 0.3), OBJ.muro, [(X[0] + Y[0]) / 2 + nx * 0.15, (X[1] + Y[1]) / 2 + ny * 0.15, 0.35]); m.rotation.y = Math.atan2(Y[1] - X[1], Y[0] - X[0]);
        });
        q.toques = d.lineas.map((l, i) => pon(new T.SphereGeometry(0.34 * K, 16, 10), color(COL[i])));
        arbol([[-9, 4], [-8, 6.5, 0, 0.8], [8, 6.5], [9.4, 3.5, 0, 0.8], [6, 8.6, 0, 1.1], [-6, 8.4, 0, 0.9]].map(p => [p[0] + c0[0], p[1] + c0[1], 0, p[3] || 1]));
        varios(new T.SphereGeometry(0.22 * K, 8, 6), OBJ.flor, Array.from({ length: 14 }, (_, i) => [c0[0] - 8 + i * 1.2, -1.4 - (i % 3) * 0.6 , 0.2]).filter(p => Math.hypot(p[0] - c0[0], p[1] - c0[1]) < PLAZA - 0.5));
        const tubo = new T.Mesh(cil(0.14, 0.2, 0.8, 12), mat(OBJ.poste)); tubo.position.y = 0.4 * K; movil.add(tubo);
        const cab = new T.Mesh(cil(0.36, 0.36, 0.24, 16), mat(OBJ.acero)); cab.position.y = 0.85 * K; movil.add(cab);
        q.charco = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: new T.Color(OBJ.agua), transparent: true, opacity: 0.5, depthWrite: false })); q.charco.rotation.x = -Math.PI / 2; grupo.add(q.charco);
        q.gotas = new T.InstancedMesh(new T.SphereGeometry(0.13 * K, 6, 5), mat(OBJ.agua), 96); q.gotas.frustumCulled = false; grupo.add(q.gotas);
      }
      if (d.caso === 'luces') {
        pon(losa(0.1), OBJ.loseta).position.y = -0.35;
        VS.forEach((p, i) => { pon(cil(0.14, 0.22, 1.9, 10), OBJ.poste, [p[0], p[1], 0.95]); pon(new T.SphereGeometry(0.42 * K, 16, 12), color(COL[i]), [p[0], p[1], 1.95]); });
        q.hojas = VS.map((p, i) => { const m = new T.Mesh(new T.BoxGeometry(1, 1.5 * K, 0.08 * K), new T.MeshBasicMaterial({ color: new T.Color(color(COL[i])), transparent: true, opacity: 0.4, depthWrite: false })); grupo.add(m); return m; });
        // La raya del piso, más clara que su luz para que se vea en lo oscuro.
        q.rayas = VS.map((p, i) => pon(caja(1 / K, 0.06, 0.2), '#' + new T.Color(color(COL[i])).lerp(new T.Color('#ffffff'), 0.35).getHexString()));
        // La estatua: pedestal con tres aros (uno por luz) y una persona de piedra.
        const parte = (g, c, y) => { const m = new T.Mesh(g, mat(c)); m.position.y = y * K; movil.add(m); return m; };
        parte(cil(0.75, 0.85, 0.3, 24), OBJ.piedra, 0.15);
        q.aros = VS.map((p, i) => ({ si: parte(cil(0.66, 0.66, 0.26, 24), color(COL[i]), 0.45 + i * 0.3), no: parte(cil(0.65, 0.65, 0.25, 24), OBJ.apagado, 0.45 + i * 0.3) }));
        parte(cil(0.3, 0.5, 1.4, 16), OBJ.piedra, 1.95); parte(new T.SphereGeometry(0.36 * K, 16, 12), OBJ.piedra, 2.95);
        for (const s of [-1, 1]) { const b = parte(cil(0.1, 0.13, 1.1, 8), OBJ.piedra, 2.75); b.position.x = s * 0.62 * K; b.rotation.z = -s * 0.7; }
      }
      if (d.caso === 'antena' || d.caso === 'aspersor') q.tubos = VS.map((p, i) => { const m = new T.Mesh(new T.CylinderGeometry(0.11 * K, 0.11 * K, 1, 8), mat(color(COL[i]))); grupo.add(m); return m; });
      q.et = rotulos(d).map(r => ({ el: h.etiqueta(V(r.p), r.texto, r.color ? { color: r.color } : {}), base: V(r.p), oculta: !!r.oculta }));
      // Antes de cada cuadro (también al girar con el dedo) se separan los rótulos que se pisan.
      suelo.onBeforeRender = (rd, es, cam) => {
        const W = rd.domElement.clientWidth || 1, H = rd.domElement.clientHeight || 1, inv = new T.Matrix4().copy(grupo.matrixWorld).invert();
        const l = q.et.filter(r => !r.oculta).map(r => { const v = r.base.clone().applyMatrix4(grupo.matrixWorld).project(cam); return { r, z: v.z, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, w: r.el.offsetWidth || 24, h: r.el.offsetHeight || 18 }; });
        for (const o of l) { o.x = Math.max(o.w / 2 + 2, Math.min(W - o.w / 2 - 2, o.x)); o.y = Math.max(o.h / 2 + 2, Math.min(H - o.h / 2 - 2, o.y)); }
        separar(l, H);
        for (const o of l) h.moverEtiqueta(o.r.el, new T.Vector3(o.x / W * 2 - 1, 1 - o.y / H * 2, o.z).unproject(cam).applyMatrix4(inv));
      };
      movil.userData.dice = true;
      q.logrado = null; grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [movil], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0);
      q.movil.position.copy(V(d.P)); q.movil.userData.texto = alt(d);
      if (q.placa) {
        // Gira alrededor de la yema: el eje es horizontal y perpendicular a la dirección en que cae.
        const eje = new T.Vector3(-d.hacia[1], 0, -d.hacia[0]), giro = new T.Quaternion();
        if (eje.length() > 0) giro.setFromAxisAngle(eje.normalize(), -d.angulo);
        const p0 = V(d.P); p0.y = 0; q.placa.quaternion.copy(giro);
        const base = V([d.P[0], d.P[1], d.alto]); q.placa.children.forEach((m, i) => { if (i < 2) m.position.set(0, 0, 0); });
        // Los puntos de la losa están en coordenadas de la escena (y = 0 abajo): se rota alrededor de (P, 0).
        q.placa.position.copy(base).sub(p0.clone().applyQuaternion(giro));
        if (!q.bolas) { q.bolas = q.placa.children.slice(2); q.bolas.forEach(b => { b.position.y = 0.2 * K; }); }
      }
      (q.tubos || []).forEach((m, i) => {
        const a = V([...d.lineas[i][0], 0.22]), b = V([...d.lineas[i][1], 0.22]), v = b.clone().sub(a), L = v.length();
        m.visible = L > 1e-6 && (d.caso !== 'aspersor' || d.dentro); if (!m.visible) return;
        m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1);
      });
      if (q.onda) {
        q.onda.position.copy(V([...d.P, 0.06])); q.onda.scale.setScalar(Math.max(0.001, d.frente * K));
        q.faros.forEach((m, i) => { const on = d.llego[i]; m.scale.setScalar(on ? 1.9 : 1); m.position.copy(V([...[d.A, d.B, d.C][i], on ? 0.57 : 0.3])); });
      }
      if (q.charco) {
        q.charco.visible = q.gotas.visible = d.radio > 1e-6; q.charco.position.copy(V([...d.P, 0.15])); q.charco.scale.setScalar(Math.max(0.001, d.radio * K));
        q.toques.forEach((m, i) => { m.visible = d.toca[i]; m.position.copy(V([...d.lineas[i][1], 0.4])); });
        // Chorros a 45°: la gota va por z = s · (1 − s / alcance).
        const o = new T.Object3D(), R = d.radio;
        for (let i = 0; i < 96; i++) { const a = (i % 16) * Math.PI / 8, u = (Math.floor(i / 16) / 6 + d.t * 3) % 1, s = u * R; o.position.copy(V([d.P[0] + Math.cos(a) * s, d.P[1] + Math.sin(a) * s, 0.9 * (1 - u) + 0.15 + s * (1 - u)])); o.updateMatrix(); q.gotas.setMatrixAt(i, o.matrix); }
        q.gotas.instanceMatrix.needsUpdate = true;
      }
      if (q.hojas) q.hojas.forEach((m, i) => {
        const [a, b] = recorte(d, d.lineas[i]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = q.rayas[i];
        m.visible = w.visible = L > 1e-6; if (!m.visible) return;
        for (const [o, z] of [[m, 0.85], [w, 0.13]]) { o.position.copy(V([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z])); o.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); o.scale.x = L * K; }
        const on = d.da[i] && d.avance >= 1; q.aros[i].si.visible = on; q.aros[i].no.visible = !on;
      });
      rotulos(d).forEach((r, i) => { const x = q.et[i]; x.base.copy(V(r.p)); x.oculta = !!r.oculta; x.el.style.visibility = r.oculta ? 'hidden' : ''; h.moverEtiqueta(x.el, x.base, r.texto); });
      const ya = d.logrado && d.t > 0.75;
      if (q.logrado === false && ya && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.movil);
      q.logrado = ya;
      return true;
    },
  };
  // Cajas { x, y, w, h } (centro y tamaño, en px): las que se pisan se apartan a lo alto, sin salir de 0 a H.
  function separar(l, H) {
    for (let v = 0; v < 12; v++) {
      let choca = false;
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
        const a = l[i], b = l[j], dy = (a.h + b.h) / 2 + 2 - Math.abs(a.y - b.y);
        if (Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 2 || dy <= 0.01) continue;
        choca = true; const s = a.y <= b.y ? 1 : -1; a.y -= s * dy / 2; b.y += s * dy / 2;
      }
      for (const o of l) o.y = Math.max(o.h / 2 + 2, Math.min(H - o.h / 2 - 2, o.y));
      if (!choca) break;
    }
    return l;
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'geo-puntosnotables-3d', dibujar, alt, montar, girar, forma, rotulos, separar, recorte, OBJ, VAR };
});
