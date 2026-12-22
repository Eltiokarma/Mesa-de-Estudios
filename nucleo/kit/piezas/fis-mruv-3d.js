/*
 * Pieza «fis-mruv-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco movimientos con aceleración constante en su
 * lugar (un balcón, un patio, un pozo abierto por delante, la Luna y una pista), con una foto cada cierto tiempo. Las
 * fotos se apartan hacia el que mira según su instante: de frente se ve la trayectoria; de costado, la gráfica
 * posición–tiempo. No calcula física (regla 1): todo punto y todo largo viene de nucleo/mruv3d.js, en unidades de la
 * escena.
 *
 * datos = lo que da Mruv3D.escena(...).datos:
 *   { caso, op, dt, k, centro, vista, distancia, alto, en, horizontal, quieto, alt,
 *     flechas: [{ id, de, a, color, rotulo, oculta }], fotos: [{ t, v, en, punta, vista }], vara: { de, a, rotulo }, riel: { de, a, ahora, rotulo, marcas } }
 * Colores: v naranja (c-o), a carmín (c-h), t turquesa (c-i) y la altura o distancia violeta (c-f), como en la unidad.
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código. Las paredes son planos de una sola cara:
 * vistas desde atrás desaparecen y no tapan la figura.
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
  const rad = g => g * Math.PI / 180, lista = x => (Array.isArray(x) ? x : []);
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-f': '#6b3dbd' };
  const OBJ = {
    muro: '#ead9b8', ventana: '#8fb4cc', marco: '#f7f3ea', vereda: '#c9c4bb', losa: '#b9b2a6', baranda: '#41474f', maceta: '#dba184', planta: '#7fae6a',
    patio: '#a9bfa4', pared: '#dfe6e6', tablero: '#f4f4f0', aro: '#e59a8f', poste: '#a7adb4', pelota: '#f0cf5a', piel: '#d9a784', polo: '#7da3d0', buzo: '#39405a',
    tierra: '#cdb48c', ladrillo: '#c7a58f', agua: '#5e9bcb', piedra: '#a3a19c', madera: '#b99a70',
    luna: '#b9bac0', crater: '#9c9ca4', cielo: '#262b42', estrella: '#ffffff', oro: '#e3c56b', modulo: '#d8dbe0', planeta: '#5b94d6', mango: '#d8bd8c', cabeza: '#a4a8ae',
    pista: '#9a9da3', raya: '#f6f4ec', pasto: '#9dbb84', carro: '#8fc3e6', vidrio: '#33404e', rueda: '#2b2e33', tronco: '#a89684', copa: '#7aa368',
  };
  const CUERPO = { balcon: 'maceta', pelota: 'pelota', pozo: 'piedra', luna: 'cabeza', auto: 'carro' };
  const MARCA = 0.08;                        // alto de cada marca del riel del tiempo, una por foto: parada, se ve de frente y de costado
  const RADIO = 0.085;                       // tamaño de los cuerpos chicos en la escena (agrandados; la consigna lo dice)
  const N_ALT = d => d.alt || 'Un movimiento con aceleración constante, con sus fotos a intervalos iguales.';
  const X = (d, x) => (x - d.centro[0]) * d.k, Y = (d, y) => (y - d.centro[1]) * d.k;
  const suelo = d => Y(d, d.caso === 'pelota' ? -1.2 : d.caso === 'pozo' ? 0 : 0);

  // Cajas de cada lugar, [centro, tamaño] en unidades de la escena; las usan el plano y el 3D.
  function escenario(d) {
    const y0 = suelo(d), c = [], caja = (mat, en, tam) => c.push({ mat, en, tam });
    if (d.caso === 'balcon') {
      const yb = Y(d, d.alto);
      caja('vereda', [0, y0 - 0.05, 0.35], [2.5, 0.08, 2.3]);
      caja('losa', [-0.72, yb - 0.03, -0.42], [0.86, 0.06, 0.5]);
      caja('baranda', [-0.72, yb + 0.24, -0.18], [0.86, 0.025, 0.025]); caja('baranda', [-0.72, yb + 0.13, -0.18], [0.86, 0.015, 0.015]);
      caja('baranda', [-1.14, yb + 0.12, -0.18], [0.025, 0.25, 0.025]); caja('baranda', [-0.3, yb + 0.12, -0.18], [0.025, 0.25, 0.025]);
      caja('losa', [-0.16, yb - 0.03, -0.1], [0.3, 0.03, 0.14]);
    } else if (d.caso === 'pelota') {
      caja('patio', [0, y0 - 0.05, 0.35], [2.7, 0.08, 2.3]);
      caja('poste', [0.95, y0 + 0.75, -0.6], [0.05, 1.5, 0.05]); caja('tablero', [0.95, y0 + 1.62, -0.55], [0.62, 0.4, 0.03]);
      caja('buzo', [-0.36, y0 + 0.2, 0], [0.13, 0.4, 0.13]); caja('polo', [-0.36, y0 + 0.52, 0], [0.2, 0.28, 0.14]); caja('piel', [-0.2, y0 + 0.54, 0], [0.28, 0.05, 0.05]);
    } else if (d.caso === 'pozo') {
      caja('madera', [-0.42, 1.27, 0], [0.05, 0.54, 0.05]); caja('madera', [0.42, 1.27, 0], [0.05, 0.54, 0.05]); caja('madera', [0, 1.55, 0], [1.0, 0.05, 0.07]);
    } else if (d.caso === 'luna') {
      const yb = Y(d, d.alto);
      caja('modulo', [-0.75, y0 + 0.62, -0.5], [0.42, 0.34, 0.42]); caja('oro', [-0.75, y0 + 0.32, -0.5], [0.62, 0.3, 0.6]);
      caja('cabeza', [-0.3, (y0 + yb) / 2 + 0.12, -0.35], [0.035, yb - y0 + 0.24, 0.035]); caja('cabeza', [-0.15, yb + 0.22, -0.18], [0.03, 0.03, 0.4]);
    } else {
      caja('pasto', [0, y0 - 0.07, 0.5], [3.5, 0.06, 3]); caja('pista', [0, y0 - 0.03, 0.45], [3.5, 0.05, 2.5]);
    }
    return c;
  }

  // ---------- Respaldo plano ----------
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const n = x => Math.round(x * 10) / 10, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const W = 320, H = 290, E = 84, p2 = p => { const q = girar(p, d.vista.giro, d.vista.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const col = c => `var(--${c}, ${VAR[c]})`, out = [];
    const silueta = (en, tam) => {
      const P = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) P.push(p2([en[0] + a * tam[0] / 2, en[1] + b * tam[1] / 2, en[2] + c * tam[2] / 2]));
      P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = q => { const r = []; for (const p of q) { while (r.length >= 2 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1); };
      return media(P).concat(media(P.slice().reverse())).map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    };
    const linea = (a, b, c, g) => { const p = p2(a), q = p2(b); return `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${c}" stroke-width="${g}" stroke-linecap="round"/>`; };
    const letra = (p, t, c, dx = 6) => { const q = p2(p); return `<text x="${n(Math.max(4, Math.min(W - 78, q[0] + dx)))}" y="${n(q[1])}" fill="${col(c)}" font-size="13" font-weight="700">${esc(t)}</text>`; };
    for (const c of escenario(d)) out.push(`<polygon points="${silueta(c.en, c.tam)}" fill="${OBJ[c.mat]}" stroke="currentColor" stroke-opacity="0.4"/>`);
    if (d.caso === 'pozo') out.push(`<polygon points="${silueta([0, -0.11, 0], [0.8, 2.22, 0.05])}" fill="${OBJ.ladrillo}" stroke="currentColor" stroke-opacity="0.4"/>`);
    out.push(linea(d.vara.de, d.vara.a, col('c-f'), 3), linea(d.riel.de, d.riel.ahora, col('c-i'), 3));
    for (const m of lista(d.riel.marcas)) out.push(linea([m[0], m[1] - MARCA / 2, m[2]], [m[0], m[1] + MARCA / 2, m[2]], col('c-i'), 1.5));
    for (const f of d.fotos.filter(x => x.vista)) { const q = p2(f.en); out.push(`<circle class="kit-foto" cx="${n(q[0])}" cy="${n(q[1])}" r="5" fill="${OBJ[CUERPO[d.caso]]}" stroke="currentColor"/>`); }
    const q = p2(d.en);
    out.push(`<circle class="kit-cuerpo" data-prueba="1" cx="${n(q[0])}" cy="${n(q[1])}" r="9" fill="${OBJ[CUERPO[d.caso]]}" stroke="currentColor" stroke-width="1.5"/>`);
    for (const f of d.flechas.filter(x => !x.oculta)) {
      const a = p2(f.de), b = p2(f.a), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, s = Math.min(8, L * 0.5);
      out.push(linea(f.de, f.a, col(f.color), 3), `<polygon points="${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s / 2)},${n(b[1] - uy * s + ux * s / 2)} ${n(b[0] - ux * s + uy * s / 2)},${n(b[1] - uy * s - ux * s / 2)}" fill="${col(f.color)}"/>`, letra(f.a, f.rotulo, f.color, f.id === 'a' ? -84 : 8));
    }
    out.push(letra(d.vara.de.map((x, i) => (x + d.vara.a[i]) / 2), d.vara.rotulo, 'c-f', -70), letra(d.riel.ahora, d.riel.rotulo, 'c-i'));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(N_ALT(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // Mientras no cambien el caso, la salida ni el intervalo, la animación solo mueve.
  const forma = d => JSON.stringify([d.caso, d.op, d.dt, d.fotos.length]);
  const PROPIAS = { balcon: 5, pelota: 5, pozo: 6, luna: 9, auto: 6 };       // mallas de cada lugar además de las cajas, con su cuerpo
  const mallas = d => escenario(d).length + PROPIAS[d.caso] + d.fotos.reduce((s, f) => s + (Math.abs(f.v) < 1e-6 ? 1 : 3), 0) + d.flechas.length * 2 + 4;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d), vista: d => d.vista, distancia: d => d.distancia, forma: d => forma(d),
    clave: d => d.caso,
    construir(T, grupo, d, e, h) {
      const deNoche = d.caso === 'luna';
      // En la Luna, las flechas y la vara van sobre un cielo oscuro: el mismo color, más claro. El riel de t va sobre el suelo claro y no cambia.
      const color = c => { const q = new T.Color(h.varCss(`--${c}`, VAR[c])); return '#' + (deNoche && c !== 'c-i' && !h.oscuro() ? q.lerp(new T.Color('#ffffff'), 0.42) : q).getHexString(); };
      const V = p => new T.Vector3(...p), y0 = suelo(d);
      const malla = (geo, c, pos, o, donde) => { const m = new T.Mesh(geo, h.material(c, o)); if (pos) m.position.set(...pos); (donde || grupo).add(m); return m; };
      const varias = (geo, c, puntos) => { const m = new T.InstancedMesh(geo, h.material(c), puntos.length), M = new T.Matrix4(); puntos.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(...p))); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; grupo.add(m); return m; };
      for (const c of escenario(d)) malla(new T.BoxGeometry(...c.tam), OBJ[c.mat], c.en);
      const acostado = m => { m.rotation.x = -Math.PI / 2; return m; };
      if (d.caso === 'balcon') {
        const yb = Y(d, d.alto);
        malla(new T.PlaneGeometry(2.5, 2.6), OBJ.muro, [0, y0 + 1.29, -0.68]);
        varias(new T.PlaneGeometry(0.4, 0.42), OBJ.ventana, [[0.35, y0 + 0.62, -0.665], [0.9, y0 + 0.62, -0.665], [0.35, y0 + 1.36, -0.665], [0.9, y0 + 1.36, -0.665], [0.35, y0 + 2.1, -0.665], [0.9, y0 + 2.1, -0.665]]);
        malla(new T.PlaneGeometry(0.36, 0.56), OBJ.ventana, [-0.75, yb + 0.28, -0.664]);
      } else if (d.caso === 'pelota') {
        malla(new T.PlaneGeometry(2.7, 1.1), OBJ.pared, [0, y0 + 0.54, -0.79]);
        acostado(malla(new T.TorusGeometry(0.13, 0.014, 8, h.SEG), OBJ.aro, [0.95, y0 + 1.5, -0.38]));
        acostado(malla(new T.RingGeometry(0.62, 0.65, h.SEG), OBJ.raya, [0.2, y0 - 0.005, 0.3]));
        malla(new T.SphereGeometry(0.09, h.SEG, 12), OBJ.piel, [-0.36, y0 + 0.77, 0]);
      } else if (d.caso === 'pozo') {
        // Paredes con solo la cara de adentro: la mitad que da al que mira no se dibuja, desde cualquier lado.
        const alto = 2.22;
        malla(new T.CylinderGeometry(0.4, 0.4, alto, h.SEG, 12, true), OBJ.ladrillo, [0, 1 - alto / 2, 0], { side: T.BackSide });
        const aros = []; for (let i = 1; i < 12; i++) for (let j = 0; j < 24; j++) for (const q of [j, j + 1]) aros.push(new T.Vector3(0.397 * Math.cos(q * Math.PI / 12), 1 - i * d.k, 0.397 * Math.sin(q * Math.PI / 12)));
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(aros), new T.LineBasicMaterial({ color: new T.Color('#8d6f5e'), transparent: true, opacity: 0.45 })));
        acostado(malla(new T.CircleGeometry(0.4, h.SEG), OBJ.agua, [0, 1 - alto, 0]));
        malla(new T.CylinderGeometry(0.45, 0.45, 0.16, h.SEG, 1, true), OBJ.piedra, [0, 1.06, 0], { side: T.BackSide });
        acostado(malla(new T.RingGeometry(0.45, 1.15, h.SEG, 1, 0, Math.PI), OBJ.pasto, [0, 0.985, 0], { side: T.DoubleSide }));
        const techo = malla(new T.ConeGeometry(0.72, 0.3, 4), OBJ.tierra, [0, 1.72, 0]); techo.rotation.y = Math.PI / 4;
      } else if (d.caso === 'luna') {
        malla(new T.PlaneGeometry(3.3, 2.9), OBJ.cielo, [0, y0 + 1.3, -1.02]);
        const est = []; for (let i = 0; i < 70; i++) est.push(new T.Vector3((Math.abs(Math.sin(i * 12.9898 + 1) * 43758.5) % 1 - 0.5) * 3.2, y0 + 0.2 + (Math.abs(Math.sin(i * 78.233 + 2) * 12543.1) % 1) * 2.4, -1.0));
        grupo.add(new T.Points(new T.BufferGeometry().setFromPoints(est), new T.PointsMaterial({ color: new T.Color(OBJ.estrella), size: 0.022 })));
        malla(new T.SphereGeometry(0.2, h.SEG, 14), OBJ.planeta, [1.0, y0 + 2.2, -0.8]);
        malla(new T.CylinderGeometry(1.65, 1.6, 0.1, h.SEG), OBJ.luna, [0, y0 - 0.06, 0.3]);
        varias(new T.CylinderGeometry(0.17, 0.12, 0.012, h.SEG), OBJ.crater, [[0.75, y0 - 0.005, -0.4], [-0.95, y0 - 0.005, 0.75], [0.95, y0 - 0.005, 0.85], [0.1, y0 - 0.005, -0.75]]);
        varias(new T.CylinderGeometry(0.02, 0.05, 0.2, 8), OBJ.oro, [[-1.02, y0 + 0.09, -0.24], [-0.48, y0 + 0.09, -0.24], [-1.02, y0 + 0.09, -0.76], [-0.48, y0 + 0.09, -0.76]]);
      } else {
        const r = [], tr = [], co = []; for (let i = 0; i < 9; i++) r.push([-1.5 + i * 0.375, y0, -0.27]);
        for (let i = 0; i < 6; i++) { const x = -1.5 + i * 0.6; tr.push([x, y0 + 0.12, -0.92]); co.push([x, y0 + 0.38, -0.92]); }
        varias(new T.BoxGeometry(0.2, 0.012, 0.03), OBJ.raya, r);
        varias(new T.CylinderGeometry(0.025, 0.03, 0.3, 8), OBJ.tronco, tr); varias(new T.DodecahedronGeometry(0.17), OBJ.copa, co);
      }
      // El cuerpo, y las fotos: su misma silueta, más chica.
      const cuerpo = new T.Group(); grupo.add(cuerpo);
      const geoFoto = { balcon: () => new T.CylinderGeometry(0.06, 0.04, 0.09, 14), pelota: () => new T.SphereGeometry(0.055, 14, 10), pozo: () => new T.DodecahedronGeometry(0.06), luna: () => new T.BoxGeometry(0.13, 0.06, 0.06), auto: () => new T.BoxGeometry(0.42, 0.09, 0.045) }[d.caso];
      if (d.caso === 'balcon') {
        malla(new T.CylinderGeometry(RADIO, RADIO * 0.7, 0.13, h.SEG), OBJ.maceta, null, null, cuerpo);
        malla(new T.IcosahedronGeometry(0.085, 1), OBJ.planta, [0, 0.11, 0], null, cuerpo);
      } else if (d.caso === 'pelota') malla(new T.SphereGeometry(RADIO, h.SEG, 16), OBJ.pelota, null, null, cuerpo);
      else if (d.caso === 'pozo') malla(new T.DodecahedronGeometry(0.1), OBJ.piedra, null, null, cuerpo);
      else if (d.caso === 'luna') {
        malla(new T.BoxGeometry(0.2, 0.085, 0.085), OBJ.cabeza, null, null, cuerpo);
        malla(new T.CylinderGeometry(0.018, 0.018, 0.27, 10), OBJ.mango, [0, 0.16, 0], null, cuerpo);
      } else {
        malla(new T.BoxGeometry(0.74, 0.13, 0.32), OBJ.carro, [0, 0.12, 0], null, cuerpo); malla(new T.BoxGeometry(0.38, 0.12, 0.28), OBJ.vidrio, [-0.03, 0.24, 0], null, cuerpo);
        const ru = varias(new T.CylinderGeometry(0.06, 0.06, 0.34, 14).rotateX(Math.PI / 2), OBJ.rueda, [[-0.23, 0.05, 0], [0.23, 0.05, 0]]); cuerpo.add(ru);
      }
      cuerpo.userData.dice = true;
      const arriba = new T.Vector3(0, 1, 0);
      const tubo = (m, a, b) => { const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-6; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      const encima = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      // Una flecha: asta y punta, que se estiran con su valor.
      const flecha = (r, c, sobre) => { const g = new T.Group(), as = malla(new T.CylinderGeometry(r, r, 1, 10), c, null, null, g), pu = malla(new T.CylinderGeometry(0, r * 2.9, 1, 12), c, null, null, g); if (sobre) { encima(as); encima(pu); } grupo.add(g);
        return { g, poner(de, a) { const v = a.clone().sub(de), L = v.length(); if (L < 1e-6) { g.visible = false; return; } const u = v.normalize(), pt = Math.min(0.13, L * 0.5); tubo(as, de, de.clone().addScaledVector(u, L - pt)); pu.position.copy(de).addScaledVector(u, L - pt / 2); pu.quaternion.setFromUnitVectors(arriba, u); pu.scale.set(1, pt, 1); } }; };
      const fotos = d.fotos.map(f => {
        const g = new T.Group(); grupo.add(g);
        malla(geoFoto(), OBJ[CUERPO[d.caso]], d.horizontal ? [f.en[0], f.en[1] + 0.09, f.en[2]] : f.en, null, g);
        if (Math.abs(f.v) > 1e-6) { const w = flecha(0.011, color('c-o')), alza = d.horizontal ? 0.09 : 0; w.poner(V([f.en[0], f.en[1] + alza, f.en[2]]), V([f.punta[0], f.punta[1] + alza, f.punta[2]])); g.add(w.g); }
        return g;
      });
      const flechas = d.flechas.map(f => Object.assign(flecha(0.024, color(f.color), true), { el: h.etiqueta(V(f.a), f.rotulo, { color: f.color }) }));
      const barra = (c, r) => malla(new T.CylinderGeometry(r, r, 1, 10), color(c));
      const vara = barra('c-f', 0.016); tubo(vara, V(d.vara.de), V(d.vara.a));
      const riel = barra('c-i', 0.009); tubo(riel, V(d.riel.de), V(d.riel.a));
      const ahora = barra('c-i', 0.022);
      if (lista(d.riel.marcas).length) varias(new T.BoxGeometry(0.016, MARCA, 0.016), color('c-i'), d.riel.marcas);
      const eVara = h.etiqueta(V(d.vara.de).add(V(d.vara.a)).multiplyScalar(0.5), d.vara.rotulo, { color: 'c-f' }), eRiel = h.etiqueta(V(d.riel.ahora), d.riel.rotulo, { color: 'c-i' });
      const q = grupo.userData.vivos = { cuerpo, fotos, flechas, ahora, eVara, eRiel, tubo, quieto: null, metas: [] };
      // Rótulos que no se pisan: justo antes de ubicarlos, en cada cuadro (también al girar con el dedo), se proyectan
      // las metas y el que choca baja o sube lo que haga falta en la pantalla.
      ahora.frustumCulled = vara.frustumCulled = false;
      vara.onBeforeRender = (r, esc3, cam) => {
        const cv = r.domElement, w = cv.clientWidth, hh = cv.clientHeight, puestos = [];
        if (!w) return;
        for (const m of q.metas) {
          if (m.el.style.visibility === 'hidden') continue;
          const v = m.pos.clone().applyMatrix4(grupo.matrixWorld).project(cam), mw = m.el.offsetWidth / 2, mh = m.el.offsetHeight / 2;
          const x = Math.max(mw + 2, Math.min(w - mw - 2, (v.x + 1) / 2 * w + (m.dx || 0) * (mw + 8))), y = Math.max(mh + 2, Math.min(hh - mh - 2, (1 - v.y) / 2 * hh));
          const libre = yy => yy >= mh + 2 && yy <= hh - mh - 2 && puestos.every(p => Math.abs(p.x - x) >= p.mw + mw + 3 || Math.abs(p.y - yy) >= p.mh + mh + 3);
          let yy = y; for (let s = 0; s < 40; s++) { const c = y + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * 5; if (libre(c)) { yy = c; break; } }
          puestos.push({ x, y: yy, mw, mh });
          const p = new T.Vector3(x / w * 2 - 1, 1 - yy / hh * 2, v.z).unproject(cam);
          h.moverEtiqueta(m.el, grupo.worldToLocal(p));
        }
      };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [cuerpo], aria: N_ALT(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...p);
      q.cuerpo.position.set(...d.en); q.cuerpo.userData.texto = d.alt;
      d.fotos.forEach((f, i) => { q.fotos[i].visible = f.vista; });
      d.flechas.forEach((f, i) => {
        const w = q.flechas[i]; w.g.visible = !f.oculta; w.el.style.visibility = f.oculta ? 'hidden' : '';
        if (!f.oculta) w.poner(V(f.de), V(f.a));
        w.el.textContent = f.rotulo;
      });
      q.tubo(q.ahora, V(d.riel.de), V(d.riel.ahora)); q.eRiel.textContent = d.riel.rotulo;
      // Metas de los rótulos, por orden de importancia; dx: hacia qué lado del punto queda el rótulo (en medios anchos).
      // Al llegar al piso, la punta de la flecha queda debajo de él y su rótulo se atenuaba: la meta no baja del piso. En
      // la pista, el rótulo de d va por encima del techo del auto, que al detenerse lo tapaba.
      const piso = d.caso === 'balcon' || d.caso === 'luna' ? suelo(d) + 0.1 : -Infinity, sobrePiso = p => { const v = V(p); v.y = Math.max(v.y, piso); return v; };
      q.metas = d.flechas.map((f, i) => ({ el: q.flechas[i].el, pos: sobrePiso(f.a), dx: f.id === 'a' ? -1 : 1 }))
        .concat([{ el: q.eVara, pos: d.horizontal ? V(d.vara.a).add(new T.Vector3(0, 0.46, 0)) : V(d.vara.de).add(V(d.vara.a)).multiplyScalar(0.5), dx: d.horizontal ? 0 : -1 }, { el: q.eRiel, pos: V(d.riel.ahora).add(new T.Vector3(0, MARCA / 2 + 0.03, 0)), dx: 1 }]);   // sobre la marca, que si no lo tapa
      if (q.quieto === false && d.quieto && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.cuerpo);
      q.quieto = !!d.quieto;
      return true;
    },
  };
  return { id: 'fis-mruv-3d', dibujar, alt: N_ALT, montar: (el, op) => Kit.vivo3d.montar(el, SPEC, op), girar, forma, mallas, escenario, OBJ, VAR, SPEC };
});
