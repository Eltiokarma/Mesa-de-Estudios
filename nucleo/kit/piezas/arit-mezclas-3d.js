/*
 * Pieza «arit-mezclas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): la media como una regla en equilibrio, en cuatro
 * lugares: una tostaduría, una juguería, una tienda de pinturas y el taller de un joyero. En cada punta se apilan las
 * unidades del ingrediente (dos de ancho por dos de fondo: de frente, las de atrás no se ven); delante, el recipiente con
 * la mezcla, del tono que le toca. No calcula nada (regla 1): los datos llegan de nucleo/mezclas3d.js. Objetos de prueba.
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
  // Los dos ingredientes, la pared y el mueble de cada lugar.
  const OBJ = {
    cafe: { a: '#d9bf94', b: '#6a4934', pared: '#e4d5c0', mesa: '#a58a70' },
    jugo: { a: '#c3e2ee', b: '#f3c53d', pared: '#d9e6d8', mesa: '#c9b69a' },
    pintura: { a: '#a6bfde', b: '#2f6fc4', pared: '#e6e2da', mesa: '#a8a49c' },   // celeste (al 20 % de azul) y azul (al 50 %): ninguna es blanca
    oro: { a: '#cfa98c', b: '#f5cd45', pared: '#c9c4cf', mesa: '#75655c' },
  };
  const REGLA = '#eadfc8', MARCA = '#4a4038', ACERO = '#8d969f', H = 1.15, PASO = 0.36, VISTA = { giro: -13, inclinacion: 19 };
  const alt = d => d.alt || 'Una regla sobre un apoyo con dos ingredientes en sus puntas.';
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  // El tono de la mezcla: entre el de los dos ingredientes, según cuánto hay de cada uno.
  const tono = d => { const o = OBJ[d.caso], a = hex(o.a), b = hex(o.b), f = d.c2 / (d.c1 + d.c2); return '#' + a.map((x, i) => Math.round(x + (b[i] - x) * f).toString(16).padStart(2, '0')).join(''); };
  // Dónde va la unidad i de una pila: dos de ancho, dos de fondo, y hacia arriba.
  const lugar = i => [((i % 2) - 0.5) * PASO, 0.2 + Math.floor(i / 4) * PASO, (Math.floor(i / 2) % 2 ? -0.5 : 0.5) * PASO];
  const altoPila = c => 0.2 + Math.ceil(c / 4) * PASO;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const n = x => Math.round(x * 10) / 10;

  function dibujar(d) {
    const E = 62, cx = 160, cy = 178, o = OBJ[d.caso], a = -d.tilt, px = cx + d.apoyo * E, col = c => `var(--${c}, ${VAR[c]})`;
    const T = (x, y, t, c) => `<text x="${n(x)}" y="${n(y)}" fill="${col(c)}" font-size="13" font-weight="700" text-anchor="middle">${esc(t)}</text>`;
    const pila = (x, c, color) => Array.from({ length: c }, (_, i) => { const p = lugar(i); return `<rect class="kit-unidad" data-prueba="1" x="${n(x + p[0] * E - 9 + (p[2] < 0 ? 5 : 0))}" y="${n(cy - 8 - p[1] * E - (p[2] < 0 ? 5 : 0))}" width="18" height="18" rx="5" fill="${color}" stroke="currentColor"/>`; }).reverse().join('');
    const x1 = cx - d.X * E, x2 = cx + d.X * E, marcas = Array.from({ length: d.divisiones + 1 }, (_, i) => { const x = x1 + (x2 - x1) * i / d.divisiones; return `<line x1="${n(x)}" y1="${cy}" x2="${n(x)}" y2="${cy + 6}" stroke="${MARCA}"/>`; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="320" height="260" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g transform="rotate(${n(a)} ${n(px)} ${cy + 8})">${pila(x1, d.c1, o.a)}${pila(x2, d.c2, o.b)}<rect x="${n(x1 - 12)}" y="${cy}" width="${n(x2 - x1 + 24)}" height="8" fill="${REGLA}" stroke="currentColor"/>${marcas}`
      + `${T(x1, cy - 20 - altoPila(d.c1) * E, d.rotulos.c1, 'c-o')}${T(x2, cy - 20 - altoPila(d.c2) * E, d.rotulos.c2, 'c-o')}${T(x1, cy + 24, d.rotulos.p1, 'c-i')}${T(x2, cy + 24, d.rotulos.p2, 'c-i')}</g>`
      + `<polygon points="${n(px)},${cy + 8} ${n(px - 14)},${cy + 44} ${n(px + 14)},${cy + 44}" fill="${col('c-f')}"/>${T(px, cy + 60, d.rotulos.media, 'c-f')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, d.c1, d.c2]);
  // Separa los rótulos que se pisan: el de más abajo cede (y crece hacia abajo, en píxeles).
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - cajas[i].x) < (cajas[q].w + cajas[i].w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + cajas[i].h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + cajas[i].h) / 2 + 2;
      }
      puestos.push(i);
    });
    return y;
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d), vista: () => VISTA, clave: d => d.caso, distancia: () => 8.6,
    construir(T, grupo, d, e, h) {
      const o = OBJ[d.caso], raiz = new T.Group(); raiz.position.y = -1.15; grupo.add(raiz);
      const mat = (c, op) => h.material(c, op), S = h.SEG, tinta = c => h.varCss('--' + c, VAR[c]);
      const pon = (g, geo, c, p, op) => { const m = new T.Mesh(geo, mat(c, op)); m.position.set(...p); g.add(m); return m; };
      const caja = (g, t, c, p, op) => pon(g, new T.BoxGeometry(...t), c, p, op);
      const cil = (g, a, b, l, c, p, op) => pon(g, new T.CylinderGeometry(a, b, l, S), c, p, op);
      const bola = (g, r, c, p, s) => { const m = pon(g, new T.SphereGeometry(r, 16, 12), c, p); if (s) m.scale.set(...s); return m; };
      const mezcla = tono(d), dice = (m, t) => { m.userData.texto = t; m.userData.dice = true; tocables.push(m); return m; }, tocables = [];
      // El lugar: mesa de trabajo, pared (de una sola cara: por detrás no se ve) y repisa.
      caja(raiz, [5.2, 0.14, 3.6], o.mesa, [0, -0.07, 0.1]);
      const fondo = new T.Group(); raiz.add(fondo);
      pon(fondo, new T.PlaneGeometry(5.2, 3.3), o.pared, [0, 1.65, -1.66], { side: T.FrontSide }); caja(fondo, [4.6, 0.08, 0.4], o.mesa, [0, 2.3, -1.45]);
      if (d.caso === 'cafe') {                        // tostadora con tolva, y frascos de granos
        cil(raiz, 0.42, 0.42, 0.8, '#5c6168', [0.1, 0.72, -1.15]).rotation.z = Math.PI / 2; cil(raiz, 0.34, 0.1, 0.4, '#b98a4a', [0.1, 1.3, -1.15]); caja(raiz, [0.9, 0.3, 0.6], '#43484f', [0.1, 0.15, -1.15]);
        [-1.7, -1.2, 1.2, 1.7].forEach((x, i) => cil(fondo, 0.17, 0.17, 0.4, i % 2 ? o.a : o.b, [x, 2.55, -1.45]));
      } else if (d.caso === 'jugo') {                 // licuadora y mangos
        caja(raiz, [0.5, 0.35, 0.5], '#55606a', [0.1, 0.18, -1.15]); cil(raiz, 0.3, 0.2, 0.75, '#ffffff', [0.1, 0.74, -1.15], { transparent: true, opacity: 0.4 }); cil(raiz, 0.24, 0.19, 0.4, o.b, [0.1, 0.57, -1.15]); cil(raiz, 0.31, 0.31, 0.08, '#55606a', [0.1, 1.15, -1.15]);
        [-1.7, -1.3, 0.9, 1.3, 1.7].forEach((x, i) => bola(fondo, 0.18, i % 2 ? '#e8a93a' : '#a9b84a', [x, 2.52, -1.45], [1.25, 1, 1]));
      } else if (d.caso === 'pintura') {              // la muestra pintada en la pared y la carta de tonos
        pon(fondo, new T.PlaneGeometry(1.7, 1.15), mezcla, [0, 1.45, -1.64], { side: T.FrontSide });
        [0, 0.25, 0.5, 0.75, 1].forEach((f, i) => cil(fondo, 0.17, 0.17, 0.36, tono({ caso: d.caso, c1: 1 - f, c2: f }), [-1.5 + i * 0.75, 2.53, -1.45]));
      } else {                                        // horno encendido, con su chimenea
        caja(raiz, [1.2, 0.95, 0.8], '#8f5f4d', [0.1, 0.48, -1.2]); caja(raiz, [0.6, 0.45, 0.04], '#ff9a3c', [0.1, 0.45, -0.79]); caja(raiz, [0.32, 0.25, 0.05], '#ffe08a', [0.1, 0.38, -0.78]); cil(raiz, 0.16, 0.2, 1.2, '#5c5560', [0.1, 1.5, -1.2]);
        [-1.6, -1.1, 1.1, 1.6].forEach((x, i) => { pon(fondo, new T.TorusGeometry(0.15, 0.04, 8, 24), i % 2 ? o.a : o.b, [x, 2.53, -1.4]); });
      }
      // El recipiente con la mezcla, delante: sube según las unidades que tiene.
      const z = 1.25, lleno = 0.12 + 0.5 * (d.c1 + d.c2) / 18, tx = `La mezcla: ${d.c1 + d.c2} unidades, del tono que resulta de juntar las dos partes.`;
      if (d.caso === 'cafe') { cil(raiz, 0.5, 0.42, 0.66, '#cbb994', [0, 0.33, z], { side: T.DoubleSide }).geometry = new T.CylinderGeometry(0.5, 0.42, 0.66, S, 1, true); }
      else if (d.caso === 'oro') { const c = cil(raiz, 0.5, 0.34, 0.66, '#5f5a5c', [0, 0.33, z], { side: T.DoubleSide }); c.geometry = new T.CylinderGeometry(0.5, 0.34, 0.66, S, 1, true); }
      else if (d.caso === 'pintura') { const c = cil(raiz, 0.48, 0.44, 0.68, ACERO, [0, 0.34, z], { side: T.DoubleSide }); c.geometry = new T.CylinderGeometry(0.48, 0.44, 0.68, S, 1, true); }
      const vaso = d.caso === 'jugo';
      const [ab, ar, al] = { cafe: [0.42, 0.5, 0.66], oro: [0.34, 0.5, 0.66], pintura: [0.44, 0.48, 0.68], jugo: [0.44, 0.44, 0.75] }[d.caso];
      dice(cil(raiz, ab + (ar - ab) * lleno / al - 0.03, ab - 0.03, lleno, mezcla, [0, lleno / 2 + 0.01, z]), tx);
      if (vaso) { cil(raiz, 0.44, 0.44, 0.75, '#dfeef2', [0, 0.38, z], { transparent: true, opacity: 0.3, depthWrite: false }); pon(raiz, new T.TorusGeometry(0.2, 0.04, 8, 20), '#b9d3da', [0.6, 0.4, z]); }
      // La regla con sus marcas y las dos pilas: un solo cuerpo que se inclina sobre el apoyo.
      const viga = new T.Group(), dentro = new T.Group(); viga.add(dentro); raiz.add(viga);
      caja(dentro, [2 * d.X + 0.9, 0.08, 0.34], REGLA, [0, 0.04, 0]);
      const mk = []; for (let i = 0; i <= d.divisiones; i++) { const x = -d.X + 2 * d.X * i / d.divisiones; mk.push(new T.Vector3(x, 0.085, 0.175), new T.Vector3(x, 0.085, 0), new T.Vector3(x, 0.08, 0.175), new T.Vector3(x, 0, 0.175)); }
      dentro.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(mk), new T.LineBasicMaterial({ color: new T.Color(MARCA) })));
      const geo = d.caso === 'cafe' ? new T.SphereGeometry(0.18, 14, 10) : d.caso === 'oro' ? new T.BoxGeometry(0.31, 0.2, 0.3) : new T.CylinderGeometry(0.16, d.caso === 'jugo' ? 0.12 : 0.16, 0.31, 18);
      [[-d.X, d.c1, o.a], [d.X, d.c2, o.b]].forEach(([x, c, color], j) => {
        caja(dentro, [0.86, 0.05, 0.86], ACERO, [x, 0.105, 0]);
        const im = new T.InstancedMesh(geo, mat(color), c), ob = new T.Object3D();
        const tapa = d.caso === 'pintura' ? new T.InstancedMesh(new T.CylinderGeometry(0.165, 0.165, 0.04, 18), mat(ACERO), c) : d.caso === 'cafe' ? new T.InstancedMesh(new T.ConeGeometry(0.07, 0.12, 10), mat('#8a6b45'), c) : null;
        for (let i = 0; i < c; i++) {
          const p = lugar(i), y = p[1] + 0.12; ob.position.set(x + p[0], y, p[2]); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix);
          if (tapa) { ob.position.y = y + (d.caso === 'cafe' ? 0.17 : 0.15); ob.updateMatrix(); tapa.setMatrixAt(i, ob.matrix); }
        }
        dentro.add(im); if (tapa) dentro.add(tapa);
        { const p = j ? d.rotulos.p2 : d.rotulos.p1; dice(im, `${j ? d.rotulos.c2 : d.rotulos.c1}, ${/%$/.test(p) ? 'al' : 'a'} ${p}.`); }   // «2 L, al 20 %.», «3 kg, a S/ 24.»
      });
      const cuna = new T.Mesh(new T.CylinderGeometry(0.02, 0.3, H, 4), mat(tinta('c-f'))); cuna.rotation.y = Math.PI / 4; raiz.add(cuna);
      const R = d.rotulos, V0 = new T.Vector3();
      const rot = [['c1', 'c-o', [-d.X, altoPila(d.c1) + 0.4, 0]], ['c2', 'c-o', [d.X, altoPila(d.c2) + 0.4, 0]], ['p1', 'c-i', [-d.X, -0.25, 0.45]], ['p2', 'c-i', [d.X, -0.25, 0.45]], ['media', 'c-f', null]]
        .map(([id, c, p]) => ({ id, p, pos: new T.Vector3(), el: h.etiqueta(V0, id === 'media' && !d.nivel ? '?' : R[id], { color: c }) }));
      cuna.onBeforeRender = (r, esc3, cam) => {
        const W = r.domElement.clientWidth, A = r.domElement.clientHeight; if (!W || !A) return;
        const nd = [], cs = rot.map((q, i) => { const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(cam), w = q.el.offsetWidth, al = q.el.offsetHeight;
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(al / 2 + 2, Math.min(A - al / 2 - 2, (1 - v.y) / 2 * A)), w, h: al }; });
        separar(cs).forEach((y, i) => { if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(rot[i].el, rot[i].pos); return; } nd[i].y = 1 - 2 * y / A; h.moverEtiqueta(rot[i].el, grupo.worldToLocal(nd[i].unproject(cam))); });
      };
      grupo.userData.vivos = { viga, dentro, cuna, rot, nivel: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const a = d.tilt * Math.PI / 180;
      q.viga.position.set(d.apoyo, H, 0); q.viga.rotation.z = a; q.dentro.position.x = -d.apoyo; q.cuna.position.set(d.apoyo, H / 2, 0);
      q.rot.forEach(w => {
        if (w.p) { const x = w.p[0] - d.apoyo, y = w.p[1]; w.pos.set(d.apoyo + x * Math.cos(a) - y * Math.sin(a), H - 1.15 + x * Math.sin(a) + y * Math.cos(a), w.p[2]); }
        else w.pos.set(d.apoyo, H - 1.15 + 0.42, 0);
        h.moverEtiqueta(w.el, w.pos, d.rotulos[w.id]);
      });
      if (q.nivel === false && d.nivel && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.cuna);
      q.nivel = d.nivel;
      return true;
    },
  };
  return { id: 'arit-mezclas-3d', dibujar, alt, montar: (el, op) => Kit.vivo3d.montar(el, SPEC, op), forma, tono, lugar, separar, OBJ, VAR, SPEC };
});
