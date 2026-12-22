/*
 * Pieza «fis-rectilineo-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una pista recta y, tendida a su lado, la
 * gráfica x–t que va dejando cada móvil. El eje x de la gráfica es el mismo de la pista y el tiempo corre hacia el que
 * mira: vista de lado se ve de dónde sale cada punto; vista desde arriba (giro 90°) es la gráfica x–t de siempre, con t a
 * la derecha y x hacia arriba. Escenarios: carretera con dos buses, tren y túnel, piscina, faja de aeropuerto.
 * No calcula física (regla 1): todo sale de nucleo/rectilineo3d.js, que describe `datos`.
 * Colores de la unidad: violeta la posición (x, sus rectas, Δx), turquesa el tiempo, naranja la velocidad, tinta la
 * distancia recorrida. Dos móviles: el mismo violeta, trazo continuo y discontinuo.
 * Los vehículos y las personas se dibujan más grandes que su escala (la consigna lo dice); el tren y el túnel, a escala
 * en su largo. Objetos de prueba (data-prueba en el respaldo), armados con código.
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
  const OBJ = {
    asfalto: '#77747a', raya: '#f3ead2', pasto: '#bccb9d', arbol: '#8fae7c', tronco: '#8a7460', cerro: '#cdbb9c', cerro2: '#b9ab92',
    busA: '#f2ede4', busB: '#e6c65a', vidrio: '#39424d', rueda: '#34323a', tren: '#c96f6a', vagon: '#e9e2d6', riel: '#8d8a92', durmiente: '#a08a72',
    piedra: '#aaa39a', agua: '#8cc6e6', borde: '#efe9dd', corcho: '#e58f8a', piel: '#c99572', gorro: '#e6c65a', ropaA: '#e8e2d8', ropaB: '#e6c65a', pantalon: '#4b5463',
    faja: '#5b5f68', flecha: '#d9dce2', piso: '#dcd6cc', muro: '#cfd8de', tablero: '#fffaf0', tableroOsc: '#3a3148',
  };
  const K = 0.5, C = [0, 0.3, 0.55], ANCHO = 8.4, Z0 = 0, ZT = 3.7, ZP = -1.25, PARTES = 30;
  const f = x => Kit.formatear(x, 1);
  const X = (d, x) => -ANCHO / 2 + ANCHO * (x - d.rango[0]) / (d.rango[1] - d.rango[0]);
  const Z = (d, t) => Z0 + (ZT - Z0) * t / d.T;
  const zMovil = m => ZP + (m.carril || 0) * 0.38;
  const vistaDe = d => d.vista || { giro: -18, inclinacion: 38 };
  const alt = d => d.alt || 'Una pista recta con su gráfica x–t al lado: se gira con el dedo.';
  const marcasX = d => ({ tren: [0, 90, 180, 270], nado: [0, 5, 10, 15, 20, 25], faja: [0, 10, 20, 30, 40] })[d.caso] || [0, 60, 120, 180, 240];
  const marcasT = [10, 20, 30];
  const pos = (tr, t) => { for (let i = 1; i < tr.length; i++) if (t <= tr[i][0]) return tr[i - 1][1] + (tr[i][1] - tr[i - 1][1]) * (t - tr[i - 1][0]) / (tr[i][0] - tr[i - 1][0]); return tr[tr.length - 1][1]; };
  // Los trozos que forman la recta ya recorrida: PARTES por serie, cortados en cada quiebre y en el instante t.
  function trozos(d, m) {
    const fin = m.tramos[m.tramos.length - 1][0], out = [], n = PARTES / (m.tramos.length - 1);
    for (let i = 1; i < m.tramos.length; i++) for (let j = 0; j < n; j++) {
      const a = m.tramos[i - 1][0], b = m.tramos[i][0], t0 = a + (b - a) * j / n, t1 = Math.min(d.t, fin, a + (b - a) * (j + (m.punteada ? 0.5 : 1)) / n);
      out.push(t1 > t0 + 1e-9 ? [[t0, pos(m.tramos, t0)], [t1, pos(m.tramos, t1)]] : null);
    }
    return out;
  }
  // Los rótulos que se pisan se separan de arriba abajo (cajas en px: x, y al centro; w, h).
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

  // ---------- Respaldo plano: la gráfica x–t con la pista de pie a la izquierda ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const col = c => `var(--${c}, ${VAR[c]})`;
  const SUELO = { frente: 'asfalto', alcance: 'asfalto', tren: 'durmiente', nado: 'agua', faja: 'faja' };
  function dibujar(d) {
    const W = 320, H = 260, px = t => 92 + 210 * t / d.T, py = x => 226 - 200 * (x - d.rango[0]) / (d.rango[1] - d.rango[0]), p = [];
    p.push(`<rect data-prueba="1" x="42" y="26" width="26" height="200" fill="${OBJ[SUELO[d.caso]]}"/>`);
    for (const b of d.bandas) p.push(`<rect x="42" y="${n(py(b.a))}" width="${px(d.T) - 42}" height="${n(py(b.de) - py(b.a))}" fill="${OBJ.piedra}" fill-opacity="0.35"/>`);
    p.push(`<path d="M92 20V226H308" fill="none" stroke="currentColor" stroke-width="1.5"/>`);
    for (const x of marcasX(d)) p.push(`<text x="36" y="${n(py(x) + 4)}" text-anchor="end" font-size="11" fill="${col('c-f')}">${f(x)}</text>`);
    for (const t of [0].concat(marcasT)) p.push(`<text x="${n(px(t))}" y="241" text-anchor="middle" font-size="11" fill="${col('c-i')}">${t}</text>`);
    p.push(`<text x="96" y="16" font-size="12" font-weight="700" fill="${col('c-f')}">x (m)</text><text x="312" y="256" text-anchor="end" font-size="12" font-weight="700" fill="${col('c-i')}">t (s)</text>`);
    for (const m of d.moviles) {
      const fin = Math.min(d.t, m.tramos[m.tramos.length - 1][0]), l = m.tramos.filter(q => q[0] < fin).concat([[fin, pos(m.tramos, fin)]]);
      p.push(`<polyline class="kit-recta" points="${l.map(q => `${n(px(q[0]))},${n(py(q[1]))}`).join(' ')}" fill="none" stroke="${col('c-f')}" stroke-width="3"${m.punteada ? ' stroke-dasharray="6 4"' : ''}/>`);
      p.push(`<circle cx="55" cy="${n(py(m.x))}" r="6" fill="${col('c-f')}"/><circle cx="${n(px(fin))}" cy="${n(py(m.x))}" r="4.5" fill="${col('c-f')}"/>`);
    }
    p.push(`<line x1="${n(px(d.t))}" x2="${n(px(d.t))}" y1="26" y2="226" stroke="${col('c-i')}" stroke-width="1.5"/>`);
    if (d.marca.ver) p.push(`<text x="${n(Math.min(px(d.marca.t) + 6, 230))}" y="${n(py(d.marca.x) - 8)}" font-size="12" font-weight="700" fill="${col('c-f')}">${esc(d.marca.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${p.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.escena, d.largo, d.moviles.map(m => m.tramos)]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.escena,
    distancia: d => d.distancia || 8.6,
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), violeta = h.varCss('--c-f', VAR['c-f']), turq = h.varCss('--c-i', VAR['c-i']), naranja = h.varCss('--c-o', VAR['c-o']), tinta = h.varCss('--ink', '#2d2340');
      const g = new T.Group(); g.scale.setScalar(K); g.position.set(-C[0] * K, -C[1] * K, -C[2] * K); grupo.add(g);
      const V = (x, y, z) => new T.Vector3((x - C[0]) * K, (y - C[1]) * K, (z - C[2]) * K);
      const mat = (c, o) => h.material(c, o), vidrio = o => ({ transparent: true, opacity: o, depthWrite: false });
      const pon = (padre, geo, c, p, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(...p); padre.add(m); return m; };
      const caja = (padre, p, t, c, o) => pon(padre, new T.BoxGeometry(...t), c, p, o);
      const O = new T.Object3D();
      const varias = (padre, geo, c, ps, o) => {
        const m = new T.InstancedMesh(geo, mat(c, o), ps.length); m.frustumCulled = false;
        ps.forEach((p, i) => { O.position.set(p[0], p[1], p[2]); O.rotation.set(0, 0, 0); O.scale.setScalar(p[3] || 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); });
        padre.add(m); return m;
      };
      const lineas = (pts, c, o) => g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))), new T.LineBasicMaterial(Object.assign({ color: new T.Color(c) }, o))));
      const rotulos = [];
      const rotular = (p, texto, color) => { const v = V(...p), q = { el: h.etiqueta(v, texto, color ? { color } : {}), pos: v, ver: true }; rotulos.push(q); return q; };
      const x0 = -ANCHO / 2, x1 = ANCHO / 2, camino = d.caso === 'frente' || d.caso === 'alcance', fondo = new T.Group(); g.add(fondo);

      // El tablero de la gráfica: el piso junto a la pista, con su cuadrícula.
      const tabla = caja(g, [0, -0.06, (Z0 + ZT) / 2], [ANCHO + 0.3, 0.1, ZT - Z0 + 0.3], osc ? OBJ.tableroOsc : OBJ.tablero);
      const cuad = [];
      for (const x of marcasX(d)) cuad.push([X(d, x), 0, Z0], [X(d, x), 0, ZT]);
      for (let t = 5; t <= d.T; t += 5) cuad.push([x0, 0, Z(d, t)], [x1, 0, Z(d, t)]);
      lineas(cuad, osc ? '#a99fbd' : '#b5aa98', { transparent: true, opacity: 0.7 });
      caja(g, [0, 0.005, Z0], [ANCHO, 0.03, 0.04], violeta); caja(g, [x0, 0.005, (Z0 + ZT) / 2], [0.04, 0.03, ZT - Z0], turq);
      for (const x of marcasX(d)) if (marcasX(d).length < 6 || x % 10 === 5 || !x) rotular([X(d, x), 0, ZT + 0.35], f(x) + (x === marcasX(d)[marcasX(d).length - 1] ? ' m' : ''), 'c-f');
      for (const t of marcasT) rotular([x0 + 0.45, 0, Z(d, t) - (t === 30 ? 0.3 : 0)], `${t} s`, 'c-i');

      // Pista y escenario de cada caso.
      const y0 = -0.06;
      if (camino || d.caso === 'tren') {
        caja(g, [0, y0 - 0.02, -1.95], [ANCHO + 0.3, 0.08, 3.5], osc ? '#7f8f6b' : OBJ.pasto);
        for (const [x, r, a, c] of [[-2.6, 1.5, 1.5, 'cerro'], [0.3, 1.9, 2, 'cerro2'], [3, 1.3, 1.3, 'cerro']]) { const m = pon(fondo, new T.ConeGeometry(r, a, 7), OBJ[c], [x, a / 2 - 0.05, -3.4]); m.scale.z = 0.35; }
        const arb = [-3.8, -1.3, -0.6, 1.7, 2.2, 4].map((x, i) => [x, 0, -2.55 - (i % 2) * 0.2, 0.85 + (i % 3) * 0.12]);
        varias(fondo, new T.CylinderGeometry(0.04, 0.05, 0.3, 6), OBJ.tronco, arb.map(a => [a[0], 0.12, a[2]]));
        varias(fondo, new T.IcosahedronGeometry(0.24, 1), OBJ.arbol, arb.map(a => [a[0], 0.42, a[2], a[3]]));
      }
      if (camino) {
        caja(g, [0, 0, ZP], [ANCHO + 0.3, 0.04, 1.6], OBJ.asfalto);
        varias(g, new T.BoxGeometry(0.35, 0.01, 0.05), OBJ.raya, Array.from({ length: 12 }, (_, i) => [x0 + 0.35 + i * 0.7, 0.027, ZP]));
      } else if (d.caso === 'tren') {
        varias(g, new T.BoxGeometry(0.09, 0.05, 0.9), OBJ.durmiente, Array.from({ length: 30 }, (_, i) => [x0 + 0.14 + i * 0.28, 0, ZP]));
        varias(g, new T.BoxGeometry(ANCHO + 0.2, 0.05, 0.05), OBJ.riel, [[0, 0.05, ZP - 0.27], [0, 0.05, ZP + 0.27]]);
        const a = X(d, 0), b = X(d, d.largo), L = b - a;
        // El túnel: paredes y techo de roca que dejan ver el tren, con un marco de piedra en cada boca.
        const bov = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, L, h.SEG, 1, true, 0, Math.PI), mat(OBJ.cerro2, Object.assign(vidrio(0.45), { side: T.DoubleSide })));
        bov.rotation.z = Math.PI / 2; bov.position.set((a + b) / 2, 0.2, ZP); bov.renderOrder = 3; g.add(bov);
        for (const x of [a, b]) { const m = pon(g, new T.TorusGeometry(0.74, 0.09, 8, 18, Math.PI), OBJ.piedra, [x, 0.2, ZP]); m.rotation.y = Math.PI / 2; varias(g, new T.BoxGeometry(0.18, 0.24, 0.18), OBJ.piedra, [[x, 0.1, ZP - 0.74], [x, 0.1, ZP + 0.74]]); }
        caja(g, [(a + b) / 2, 0.002, (Z0 + ZT) / 2], [L, 0.012, ZT - Z0], OBJ.piedra, vidrio(0.35));
        rotular([(a + b) / 2, 1.2, ZP], `túnel: ${f(d.largo)} m`);
      } else if (d.caso === 'nado') {
        const a = X(d, 0), b = X(d, d.largo), L = b - a;
        caja(g, [0, -0.09, -1.75], [ANCHO + 0.3, 0.06, 3.2], OBJ.piso);
        caja(g, [(a + b) / 2, 0.02, ZP], [L, 0.12, 1.3], OBJ.agua, { transparent: true, opacity: 0.85 });
        for (const z of [ZP - 0.72, ZP + 0.72]) caja(g, [(a + b) / 2, 0.05, z], [L + 0.24, 0.22, 0.12], OBJ.borde);
        for (const x of [a - 0.07, b + 0.07]) caja(g, [x, 0.05, ZP], [0.12, 0.22, 1.5], OBJ.borde);
        for (const z of [ZP - 0.36, ZP + 0.36]) varias(g, new T.SphereGeometry(0.035, 8, 6), OBJ.corcho, Array.from({ length: 40 }, (_, i) => [a + L * (i + 0.5) / 40, 0.1, z]));
        caja(g, [a - 0.05, 0.27, ZP], [0.22, 0.24, 0.34], OBJ.muro);
        for (let i = 0; i < 3; i++) caja(fondo, [0, 0.1 + i * 0.22, -2.55 - i * 0.28], [6.6, 0.22, 0.3], i % 2 ? OBJ.muro : OBJ.borde);
        varias(fondo, new T.SphereGeometry(0.11, 10, 8), OBJ.piel, [-2.7, -1.6, -1.1, 0.4, 1.5, 2.6].map((x, i) => [x, 0.55 + (i % 3) * 0.22, -2.55 - (i % 3) * 0.28]));
        varias(fondo, new T.CylinderGeometry(0.09, 0.13, 0.24, 8), OBJ.ropaB, [-2.7, -1.6, -1.1, 0.4, 1.5, 2.6].map((x, i) => [x, 0.33 + (i % 3) * 0.22, -2.55 - (i % 3) * 0.28]));
      } else {
        const a = X(d, 0), b = X(d, d.largo), L = b - a;
        caja(g, [0, -0.09, -1.75], [ANCHO + 0.3, 0.06, 3.2], OBJ.piso);
        caja(g, [(a + b) / 2, 0.03, ZP + 0.38], [L, 0.12, 0.6], OBJ.faja);
        for (const z of [ZP + 0.06, ZP + 0.7]) caja(g, [(a + b) / 2, 0.26, z], [L, 0.36, 0.03], OBJ.muro, vidrio(0.4));
        // Ventanal del aeropuerto con un avión detrás.
        caja(fondo, [0, 0.95, -3.1], [ANCHO, 1.9, 0.04], OBJ.muro, vidrio(0.35));
        varias(fondo, new T.BoxGeometry(0.07, 1.9, 0.1), OBJ.riel, [-4.2, -2.1, 0, 2.1, 4.2].map(x => [x, 0.95, -3.05]));
        const fu = pon(fondo, new T.CylinderGeometry(0.26, 0.26, 3.2, 14), OBJ.busA, [0.6, 0.85, -3.7]); fu.rotation.z = Math.PI / 2;
        pon(fondo, new T.SphereGeometry(0.26, 14, 10), OBJ.busA, [2.2, 0.85, -3.7]);
        caja(fondo, [0.5, 0.75, -3.6], [0.6, 0.05, 1.5], OBJ.muro); caja(fondo, [-0.85, 1.3, -3.7], [0.4, 0.7, 0.06], OBJ.corcho);
      }
      // Rayas de la faja: avanzan con ella, a su velocidad.
      const rayas = d.caso === 'faja' ? varias(g, new T.BoxGeometry(0.05, 0.012, 0.5), OBJ.flecha, Array.from({ length: d.largo / 2 }, (_, i) => [X(d, i * 2), 0.098, ZP + 0.38])) : null;

      // Los móviles. El punto que cuenta (x) es el centro del dibujo; en el tren, su frente.
      const cuerpos = d.moviles.map(m => {
        const b = new T.Group(); g.add(b); if (m.tipo !== 'tren') b.scale.setScalar(1.35); const extra = {};
        if (m.tipo === 'bus' || m.tipo === 'bus2') {
          const c = m.tipo === 'bus' ? OBJ.busA : OBJ.busB, s = m.v < 0 ? -1 : 1;
          caja(b, [0, 0.29, 0], [0.95, 0.38, 0.34], c); caja(b, [0.02 * s, 0.35, 0], [0.86, 0.14, 0.35], OBJ.vidrio); caja(b, [0.46 * s, 0.33, 0], [0.05, 0.2, 0.3], OBJ.vidrio);
          const r = varias(b, new T.CylinderGeometry(0.085, 0.085, 0.38, 14), OBJ.rueda, [[-0.28, 0.1, 0], [0.28, 0.1, 0]]);
          for (let i = 0; i < 2; i++) { O.position.set(i ? 0.28 : -0.28, 0.1, 0); O.rotation.set(Math.PI / 2, 0, 0); O.scale.setScalar(1); O.updateMatrix(); r.setMatrixAt(i, O.matrix); }
        } else if (m.tipo === 'tren') {
          const L = ANCHO * d.largoTren / (d.rango[1] - d.rango[0]), w = L / 4;
          for (let i = 0; i < 4; i++) {
            const cx = -w * (i + 0.5);
            caja(b, [cx, 0.34, 0], [w - 0.05, 0.44, 0.5], i ? OBJ.vagon : OBJ.tren); caja(b, [cx, 0.42, 0], [w - 0.13, 0.14, 0.51], OBJ.vidrio);
          }
          varias(b, new T.SphereGeometry(0.07, 8, 6), OBJ.rueda, Array.from({ length: 16 }, (_, i) => [-w * (Math.floor(i / 2) + 0.5) / 2, 0.12, i % 2 ? 0.25 : -0.25]));
        } else if (m.tipo === 'nadador') {
          const s = pon(b, new T.SphereGeometry(0.16, 14, 10), OBJ.piel, [-0.18, 0.1, 0]); s.scale.set(1.9, 0.6, 0.9);
          pon(b, new T.SphereGeometry(0.12, 14, 10), OBJ.gorro, [0.2, 0.16, 0]);
          extra.brazos = [-1, 1].map(l => { const p = new T.Group(); p.position.set(0, 0.12, 0.17 * l); const q = pon(p, new T.CylinderGeometry(0.035, 0.03, 0.36, 8), OBJ.piel, [0, 0.18, 0]); q.userData.l = l; b.add(p); return p; });
        } else if (m.tipo) {
          const y = m.id === 'faja' ? 0.09 : -0.06;
          pon(b, new T.CylinderGeometry(0.1, 0.14, 0.38, 12), m.tipo === 'persona' ? OBJ.ropaA : OBJ.ropaB, [0, y + 0.55, 0]); pon(b, new T.SphereGeometry(0.12, 14, 10), OBJ.piel, [0, y + 0.87, 0]);
          extra.piernas = [-1, 1].map(l => { const p = new T.Group(); p.position.set(0, y + 0.38, 0.06 * l); pon(p, new T.CylinderGeometry(0.05, 0.045, 0.38, 8), OBJ.pantalon, [0, -0.19, 0]); b.add(p); return p; });
        }
        return { b, extra };
      });
      // La recta x–t ya recorrida, en trozos: crece con el reloj (lo que falta no se dibuja).
      const series = d.moviles.map(() => { const m = new T.InstancedMesh(new T.BoxGeometry(1, 0.05, 0.085), mat(violeta), PARTES); m.frustumCulled = false; g.add(m); return m; });
      const puntos = d.moviles.map(() => pon(g, new T.SphereGeometry(0.1, 14, 10), violeta, [0, 0.05, 0]));
      // El hilo que baja de cada móvil a su punto de la gráfica: misma x.
      const hilos = d.moviles.map(() => caja(g, [0, 0.03, 0], [0.025, 0.02, 1], violeta));
      const reloj = caja(g, [0, 0.03, 0], [ANCHO, 0.03, 0.045], turq);
      const flechas = d.moviles.map(m => {
        if (!m.tipo) return null;
        const q = new T.Group(); caja(q, [0.2, 0, 0], [0.4, 0.05, 0.05], naranja);
        const c = pon(q, new T.ConeGeometry(0.09, 0.2, 12), naranja, [0.5, 0, 0]); c.rotation.z = -Math.PI / 2; g.add(q); return q;
      });
      const rv = d.moviles.map(m => (m.tipo ? rotular([0, 1, 0], '', 'c-o') : null));
      const rt = rotular([0, 0, 0], '', 'c-i'), rm = rotular([0, 0, 0], d.marca.texto, 'c-f');
      const anillo = pon(g, new T.TorusGeometry(0.2, 0.035, 8, h.SEG), violeta, [X(d, d.marca.x), 0.06, Z(d, d.marca.t)]); anillo.rotation.x = Math.PI / 2;
      let franjas = null;
      if (d.nado) franjas = { dx: caja(g, [0, 0.2, ZP + 0.72], [1, 0.05, 0.08], violeta), ida: caja(g, [0, 0.2, ZP - 0.68], [1, 0.05, 0.07], tinta), vuelta: caja(g, [0, 0.2, ZP - 0.8], [1, 0.05, 0.07], tinta), rdx: rotular([0, 0, 0], '', 'c-f'), rd: rotular([0, 0, 0], '') };

      // El fondo se esconde cuando la cámara pasa detrás: se decide en la escena, antes de que three.js junte las mallas.
      let raiz = grupo; while (raiz.parent) raiz = raiz.parent;
      raiz.onBeforeRender = (r, esc3, camara) => { fondo.visible = g.worldToLocal(camara.position.clone()).z > -1; };
      // Antes de cada cuadro, con la vista del momento, los rótulos se separan.
      tabla.onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          if (q.texto !== q.el.textContent) { q.texto = q.el.textContent; q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => { nd[i].x = 2 * cs[i].x / W - 1; nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara))); });
      };
      cuerpos.forEach((c, i) => { c.b.userData.dice = true; });
      grupo.userData.vivos = { V, O, cuerpos, series, puntos, hilos, reloj, flechas, rv, rt, rm, anillo, franjas, rayas, llego: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: cuerpos.map(c => c.b), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const { V, O } = q, zt = Z(d, d.t);
      const mostrar = (r, si) => { r.ver = si; r.el.style.visibility = si ? '' : 'hidden'; };
      const decir = (r, p, texto) => { r.pos.copy(V(...p)); if (r.el.textContent !== texto) r.el.textContent = texto; };
      d.moviles.forEach((m, i) => {
        const x = X(d, m.x), z = zMovil(m), c = q.cuerpos[i], dir = m.vAhora < 0 || (d.caso === 'nado' && m.tramos.length > 2 && d.t > m.tramos[1][0]) ? -1 : 1;
        c.b.position.set(x, 0, z); if (m.tipo === 'nadador') c.b.rotation.y = dir < 0 ? Math.PI : 0;
        c.b.userData.texto = `A los ${f(d.t)} s está en x = ${f(m.x)} m.`;
        const anda = m.vAhora !== 0;
        if (c.extra.brazos) c.extra.brazos.forEach((p, j) => { p.rotation.z = anda ? -d.t * 4 + j * Math.PI : -1.5; });
        if (c.extra.piernas) c.extra.piernas.forEach((p, j) => { p.rotation.z = anda ? 0.45 * Math.sin(d.t * 5 + j * Math.PI) : 0; });
        trozos(d, m).forEach((s, j) => {
          if (!s) O.scale.setScalar(1e-6);
          else {
            const a = [X(d, s[0][1]), Z(d, s[0][0])], b = [X(d, s[1][1]), Z(d, s[1][0])], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
            O.position.set((a[0] + b[0]) / 2, 0.04, (a[1] + b[1]) / 2); O.rotation.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0); O.scale.set(L + (m.punteada ? 0 : 0.02), 1, 1);
          }
          O.updateMatrix(); q.series[i].setMatrixAt(j, O.matrix);
        });
        q.series[i].instanceMatrix.needsUpdate = true;
        const fin = Math.min(d.t, m.tramos[m.tramos.length - 1][0]), zp = Z(d, fin);
        q.puntos[i].position.set(x, 0.05, zp);
        q.hilos[i].position.set(x, 0.04, (z + zp) / 2); q.hilos[i].scale.z = Math.max(1e-3, zp - z);
        if (q.flechas[i]) {
          const alto = m.tipo === 'nadador' ? 0.75 : m.tipo.startsWith('bus') ? 0.85 : m.tipo === 'tren' ? 0.78 : 1.55, l = 0.5 + 0.7 * Math.abs(m.vAhora) / ({ nado: 2, faja: 2.5 }[d.caso] || 20), xx = x - (m.tipo === 'tren' ? 0.6 : 0);
          q.flechas[i].visible = anda; q.flechas[i].position.set(xx, alto, z); q.flechas[i].scale.x = l * (m.vAhora < 0 ? -1 : 1);
          mostrar(q.rv[i], anda); decir(q.rv[i], [xx, alto + 0.5, z], `${f(m.vAhora)} m/s`);
        }
      });
      q.reloj.position.z = zt; decir(q.rt, [ANCHO / 2 + 0.1, 0, zt], `t = ${f(d.t)} s`);
      q.anillo.visible = d.marca.ver; mostrar(q.rm, d.marca.ver); decir(q.rm, [X(d, d.marca.x), 0.1, Z(d, d.marca.t) + 1.15], d.marca.texto);
      if (q.franjas) {
        const F = q.franjas, a = X(d, 0), u = X(d, 1) - a, w = d.nado, bar = (m, de, l) => { m.visible = l > 1e-3; m.scale.x = Math.max(1e-3, l * u); m.position.x = a + (de + l / 2) * u; };
        bar(F.dx, 0, w.dx); bar(F.ida, 0, w.ida); bar(F.vuelta, d.largo - w.vuelta, w.vuelta);
        decir(F.rdx, [a, 0.2, ZP + 0.75], `Δx = ${f(w.dx)} m`); decir(F.rd, [a + 0.3, 0.3, ZP - 0.8], `recorrido: ${f(w.d)} m`);
      }
      if (q.rayas) {
        const n2 = d.largo / 2;
        for (let i = 0; i < n2; i++) { O.position.set(X(d, (i * 2 + d.t) % d.largo), 0.098, ZP + 0.38); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); q.rayas.setMatrixAt(i, O.matrix); }
        q.rayas.instanceMatrix.needsUpdate = true;
      }
      if (q.llego === false && d.marca.ver && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.anillo);
      q.llego = d.marca.ver;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'fis-rectilineo-3d', dibujar, alt, montar, forma, separar, trozos, X, Z, OBJ, VAR, SPEC };
});
