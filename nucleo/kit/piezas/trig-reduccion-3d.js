/*
 * Pieza «trig-reduccion-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): P llega al primer cuadrante con un movimiento que
 * sale del plano. Cinco objetos: rampa de caracol, cuaderno, quiosco, mapa y servilleta. No calcula (regla 1): cada giro, cada
 * lugar y cada rótulo sale de nucleo/reduccion3d.js.
 *
 * datos = los de Reduccion3D.escena(...).datos. Todo se arma en el marco de la hoja (x, y, h) y ese marco se acuesta sobre
 * la mesa (o queda de pie, en el quiosco). Lo que se mueve cuelga de un trozo de hoja (zona) cuya matriz da el motor.
 *
 * Colores (los de la unidad): θ carmín (c-h), α violeta (c-f, sin flecha), x turquesa (c-i), y naranja (c-o); P y r en tinta.
 * Los objetos son de prueba (data-prueba), armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? () => require('../../reduccion3d.js') : () => root.Reduccion3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const rad = g => g * Math.PI / 180, TINTA = '#2d2340', TINTA_OSC = '#efe8fb';
  const VAR = { 'c-h': '#c02a5c', 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = {
    papel: '#fbf7ec', linea: '#cfc6b6', tapa: '#8b7f9c', madera: '#c79f72', maderaOsc: '#85705c', metal: '#8f979e', pared: '#d8c9a8', tabla: '#c8d3bd', tablaOsc: '#93a287',
    adentro: '#c4b49c', estante: '#a89378', concreto: '#cdc8c0', concretoOsc: '#a49d94', calle: '#8b8a8c', pasto: '#a9b890', rio: '#a9c6d6', camino: '#d9b98c', cerro: '#c5cfae',
    tela: '#f3e6dc', telaOsc: '#dcb9a6', mantel: '#c9d2dc', plato: '#ffffff', auto: '#e9e4da', vidrio: '#77706f', llanta: '#33302f', pan: '#cf9a56', lata: '#b9bfae', fruta: '#d8b04f',
  };
  // Con tema oscuro, los colores de las variables se aclaran: las hojas se oscurecen para que se sigan leyendo encima.
  const OBJ_OSC = {
    papel: '#3d374c', linea: '#5d556f', tapa: '#2b3345', madera: '#5a4635', maderaOsc: '#4a392c', pared: '#4d4638', tabla: '#3b4437', tablaOsc: '#596553', adentro: '#251d18', estante: '#5f4a37',
    concreto: '#6a6672', concretoOsc: '#585462', calle: '#3a3742', pasto: '#3c4a38', tela: '#4a3d42', telaOsc: '#6d5960', mantel: '#2f3743', plato: '#6d6878', pan: '#9c8468', fruta: '#a89c70', rio: '#42606f', camino: '#6f5a3f', cerro: '#46553f',
  };
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const alt = d => d.alt || 'Un objeto lleva a P hasta el primer cuadrante.';

  // Marco de la hoja → escena (sin escala ni centro): acostada sobre la mesa, o de pie en el quiosco.
  const aEscena = (d, p) => { const q = p.map((v, i) => (v - d.centro[i]) * d.escala); return d.parado ? q : [q[0], q[2], -q[1]]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const zonas = d => (d.caso === 'rampa' ? [] : d.caso === 'servilleta' ? [1, 2] : [1, 2, 3, 4]);
  const SIG = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] };
  const arco = (de, a, r, h, n) => Array.from({ length: n + 1 }, (_, i) => [...M().polar(de + (a - de) * i / n, r), h]);
  // El arco de θ: en la hoja, un arco; en la rampa, una cinta que sube con ella. Siempre por encima de la hoja.
  const arcoTheta = d => { const n = Math.max(8, Math.ceil(Math.abs(d.theta) / 7)); return d.caso === 'rampa' ? arco(0, d.theta, 7.6, 0, n).map((p, i) => [p[0], p[1], M().alturaRampa(d.theta * i / n) + 0.35]) : arco(0, d.theta, 3.6, 0.55, n); };
  // α, en la zona que se mueve: del cateto x al lado final, con el sentido más corto.
  const arcoAlfa = d => { const p = d.caso === 'rampa' ? d.Pf : d.P, de = p[0] < 0 ? 180 : 0, s = p[0] * p[1] > 0 ? 1 : -1; return arco(de, de + s * d.alfa, 2.5, 0.12, 12); };
  // Camino de P, de su lugar inicial al final.
  function camino(d) {
    const out = [];
    for (let i = 0; i <= 60; i++) { const g = M().girosDe(d.caso, 100 * i / 60); out.push(lugarP(d, g)); }
    return out;
  }
  function lugarP(d, g) {
    if (d.caso === 'rampa') { const a = d.theta - g[0]; return [...M().polar(a), M().alturaRampa(a) + 0.6]; }
    return M().lugar(d.caso, g, [d.P[0], d.P[1], 0], d.zona);
  }
  // Rótulos, en el marco de la hoja. En reposo dicen la coordenada con su signo; en el viaje, el largo del cateto, que no cambia.
  function rotulos(d) {
    const r = d.rotulos, L = (x, y, h) => (d.caso === 'rampa' ? [x, y, h || 0.4] : M().lugar(d.caso, d.giros, [x, y, h || 0.3], d.zona)), out = [];
    const fin = d.llego || d.caso === 'rampa', [px, py] = fin ? d.Pf : d.P, sx = Math.sign(px), sy = Math.sign(py);
    const en = fin ? (x, y) => [x, y, 0.4] : L;
    // Todos por fuera del triángulo: x, al otro lado de su cateto; y, más allá; α, frente a su vértice; θ, donde no llega nada.
    const p0 = lugarP(d, [0, 0]), p1 = lugarP(d, d.giros), sube = (p, k, dh) => [p[0] * k, p[1] * k, p[2] + dh], dh = d.caso === 'rampa' ? 2.2 : 0.9;
    // En el quiosco, mientras la tapa viaja, x queda fijo en la pared, del lado donde no está el triángulo, y α se calla: de
    // frente la tapa se ve como una franja y los rótulos la tapaban (revisión de la Mesa 8).
    const viaje = d.caso === 'quiosco' && !d.enInicio && !d.llego;
    out.push({ id: 'x', texto: fin ? r.xf : d.enInicio ? r.x : r.lx, color: 'c-i', en: cruza(d) ? [px / 2, py + 2.6, 0.4] : viaje ? [px / 2, d.giros[0] <= 90 ? 2.6 : -2.6, 0.4] : en(px / 2, -2.6 * sy) });
    out.push({ id: 'y', texto: fin ? r.yf : d.enInicio ? r.y : r.ly, color: 'c-o', en: cruza(d) ? [-4.9, py / 2, 0.4] : en(px + 4.9 * sx, py / 2) });
    out.push({ id: 'theta', texto: r.theta, color: 'c-h', en: d.caso === 'rampa' ? [...M().polar(530, 12.6), M().alturaRampa(530) + 1.5] : { cuaderno: [0, 13.4, 0.6], quiosco: [-6, -7, 0.6], mapa: [-6, 6.4, 0.6], servilleta: [0, 13.4, 0.6] }[d.caso] });
    const w = d.caso === 'rampa' ? d.Pf : p1, wo = d.caso === 'rampa' ? d.Pf : d.P, cw = cruza(d) ? [d.Pf[0], d.Pf[1]] : wo;
    // En la servilleta, al llegar, el triángulo quedó volteado y su ángulo toca el eje y: ahí ya no se rotula α, que se mide hasta el eje x.
    out.push({ id: 'alfa', texto: r.alfa, color: 'c-f', oculto: cruza(d) || viaje, en: [-5 * w[0] / Math.abs(cw[0]), -2.7 * w[1] / Math.abs(cw[1]), 0.4] });
    out.push({ id: 'P', texto: 'P', en: sube(p0, 1.1, dh) });
    out.push({ id: 'Pf', texto: 'P′', oculto: d.enInicio, en: sube(p1, 1.1, dh) });
    return out;
  }
  // Rótulos que se pisan: cada uno prueba su lugar y después más arriba o más abajo, el sitio libre más cercano dentro del lienzo.
  function separar(cajas, alto) {
    const puestos = [];
    return cajas.map(c => {
      const libre = y => puestos.every(q => Math.abs(q.x - c.x) >= (q.w + c.w) / 2 + 2 || Math.abs(q.y - y) >= (q.h + c.h) / 2 + 2);
      const dentro = y => !alto || (y >= c.h / 2 + 1 && y <= alto - c.h / 2 - 1);
      let y = c.y;
      for (let k = 0; k < 200 && !(libre(y) && dentro(y)); k++) y = c.y + (k % 2 ? 1 : -1) * 2 * (1 + Math.floor(k / 2));
      puestos.push({ x: c.x, y, w: c.w, h: c.h });
      return y;
    });
  }

  // ---------- Respaldo plano ----------
  function dibujar(d) {
    const W = 340, H = 270, E = 52, v = d.vista;
    const p2 = p => { const q = girar(aEscena(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const mv = p => (d.caso === 'rampa' ? p : M().lugar(d.caso, d.giros, p, d.zona));
    const pts = l => l.map(p => p2(p).map(n1).join(',')).join(' '), c = k => `var(--${k}, ${VAR[k]})`, o = [];
    const linea = (l, extra) => o.push(`<polyline points="${pts(l)}" fill="none" ${extra}/>`);
    const L = d.lado;
    if (d.caso === 'rampa') for (const r of [8.6, 11.6]) linea(Array.from({ length: 82 }, (_, i) => [...M().polar(i * 10, r), M().alturaRampa(i * 10)]), 'class="kit-escenario" data-prueba="1" stroke="currentColor" stroke-opacity="0.45"');
    for (const z of zonas(d)) { const [a, b] = SIG[z]; o.push(`<polygon class="kit-escenario" data-prueba="1" points="${pts([[0, 0, 0], [a * L, 0, 0], [a * L, b * L, 0], [0, b * L, 0]].map(p => M().lugar(d.caso, d.giros, p, z)))}" fill="${OBJ.papel}" fill-opacity="0.35" stroke="currentColor" stroke-opacity="0.45"/>`); }
    linea([[-12, 0, 0], [12, 0, 0]], 'stroke="currentColor" stroke-opacity="0.6"'); linea([[0, -12, 0], [0, 12, 0]], 'stroke="currentColor" stroke-opacity="0.6"');
    linea(camino(d), 'class="kit-camino" stroke="currentColor" stroke-dasharray="2 4"');
    const q = d.caso === 'rampa' ? d.Pf : d.P;
    linea([[0, 0, 0], [d.P[0], d.P[1], 0]], 'stroke="currentColor" stroke-dasharray="5 4"');
    linea([[0, 0, 0], [q[0], 0, 0]].map(mv), `stroke="${c(cruza(d) ? 'c-o' : 'c-i')}" stroke-width="3"`); linea([[q[0], 0, 0], [q[0], q[1], 0]].map(mv), `stroke="${c(cruza(d) ? 'c-i' : 'c-o')}" stroke-width="3"`);
    linea([[0, 0, 0], [q[0], q[1], 0]].map(mv), 'stroke="currentColor" stroke-width="2.4"');
    linea(arcoTheta(d), `class="kit-theta" stroke="${c('c-h')}" stroke-width="2.6"`); if (!cruza(d)) linea(arcoAlfa(d).map(mv), `class="kit-alfa" stroke="${c('c-f')}" stroke-width="2.6"`);
    const rs = rotulos(d).filter(r => !r.oculto), cs = rs.map(r => { const p = p2(r.en), w = r.texto.length * 7; return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, p[0])), y: p[1], w, h: 14 }; });
    separar(cs, H).forEach((y, i) => o.push(`<text x="${n1(cs[i].x)}" y="${n1(y + 4)}" text-anchor="middle" font-size="13" font-weight="700" fill="${rs[i].color ? c(rs[i].color) : 'currentColor'}">${esc(rs[i].texto)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${o.join('')}</svg>`;
  }
  // En la servilleta, al llegar, el cateto que estaba echado queda de pie: cada uno toma el color de lo que mide ahora.
  const cruza = d => d.caso === 'servilleta' && d.llego;
  // La escena se arma de nuevo solo si cambia el objeto o φ; el movimiento solo mueve.
  const forma = d => JSON.stringify([d.caso, d.phi]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: d => d.distancia,
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), O = osc ? Object.assign({}, OBJ, OBJ_OSC) : OBJ, tinta = osc ? TINTA_OSC : TINTA;
      const S = h.SEG, L = d.lado, C = Object.fromEntries(Object.keys(VAR).map(k => [k, h.varCss(`--${k}`, VAR[k])]));
      const V = p => new T.Vector3(p[0], p[1], p[2] || 0), EJE = new T.Vector3(0, 1, 0);
      const marco = new T.Group(), k = d.escala;
      marco.scale.set(k, k, k); if (!d.parado) marco.rotation.x = -Math.PI / 2;
      marco.position.set(...aEscena(d, [0, 0, 0])); grupo.add(marco);
      const pon = (geo, col, pos, donde, o) => { const m = new T.Mesh(geo, h.material(col, o)); if (pos) m.position.set(pos[0], pos[1], pos[2]); (donde || marco).add(m); return m; };
      const caja = (tam, col, pos, donde, o) => pon(new T.BoxGeometry(...tam), col, pos, donde, o);
      const bola = (r, col, pos, donde) => pon(new T.SphereGeometry(r, 14, 10), col, pos, donde);
      const cil = (r1, r2, alto, col, pos, donde, seg) => { const m = pon(new T.CylinderGeometry(r1, r2, alto, seg || S), col, pos, donde); m.rotation.x = Math.PI / 2; return m; };   // eje a lo largo de h; r1 arriba
      const barra = (a, b, r, col, donde) => { const A = V(a), v = V(b).sub(A), m = pon(new T.CylinderGeometry(r, r, v.length(), 8), col, null, donde); m.position.copy(A).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(EJE, v.normalize()); return m; };
      const tubo = (pts, r, col, donde) => pon(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)), Math.max(16, pts.length * 2), r, 6), col, null, donde);
      const lineas = (pares, col, donde) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pares.map(V)), new T.LineBasicMaterial({ color: new T.Color(col) })); (donde || marco).add(l); return l; };
      // Copias de una geometría en una sola malla.
      const copias = (geo, col, lugares, donde) => { const m = new T.InstancedMesh(geo, h.material(col), lugares.length), o = new T.Object3D(); lugares.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[4] || 0, 0, p[3] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); (donde || marco).add(m); return m; };
      const punteado = (pts, r, col) => copias(new T.SphereGeometry(r, 6, 5), col, pts);
      const entre = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a.map((x, j) => x + (b[j] - x) * i / n));
      const fondo = [];       // lo que se esconde cuando la cámara pasa detrás (o debajo) de la hoja
      const piso = m => { fondo.push(m); return m; };

      // ---------- Trozos de hoja ----------
      const zona = {};
      for (const z of zonas(d)) { const g = new T.Group(); g.matrixAutoUpdate = false; marco.add(g); zona[z] = g; }
      const cuadricula = (z, col) => { const [a, b] = SIG[z], l = []; for (const s of [0.05, -0.05]) for (let i = 1; i < L; i++) l.push([a * i, 0, s], [a * i, b * L, s], [0, b * i, s], [a * L, b * i, s]); lineas(l, col, zona[z]); };
      const trozo = (z, col, linea) => { const [a, b] = SIG[z]; caja([L, L, 0.05], col, [a * L / 2, b * L / 2, 0], zona[z]); if (linea) cuadricula(z, linea); };
      const mesa = col => { piso(caja([29, 26, 1], col, [0, 0, -0.95])); };

      if (d.caso === 'rampa') {
        // Rampa de caracol con baranda, columnas y calle. Es de concreto; el patio del centro queda abierto.
        const fin = 830, N = 84, v = [], ba = [];
        const q = (i, r, dh) => [...M().polar(fin * i / N, r), M().alturaRampa(fin * i / N) + dh];
        const cara = (a, b, c, e4) => v.push(a, b, c, a, c, e4);
        for (let i = 0; i < N; i++) { cara(q(i, 8.6, 0), q(i, 11.6, 0), q(i + 1, 11.6, 0), q(i + 1, 8.6, 0)); cara(q(i, 11.6, -0.35), q(i, 11.6, 0.55), q(i + 1, 11.6, 0.55), q(i + 1, 11.6, -0.35)); cara(q(i, 8.6, -0.35), q(i, 8.6, 0), q(i + 1, 8.6, 0), q(i + 1, 8.6, -0.35)); }
        const geo = new T.BufferGeometry().setFromPoints(v.map(V)); geo.computeVertexNormals();
        pon(geo, O.concreto, null, marco, { side: T.DoubleSide });
        for (let i = 0; i < N; i += 2) ba.push(q(i, 10.1, 0.05), q(i + 1, 10.1, 0.05));
        lineas(ba, '#ffffff');
        for (let a = 0; a < 360; a += 45) { const al = M().alturaRampa(a + (a + 720 <= fin ? 720 : 360)); cil(0.22, 0.22, al, O.concretoOsc, [...M().polar(a, 11.5), al / 2], marco, 8); }
        piso(cil(15.5, 15.5, 0.3, O.pasto, [0, 0, -0.55], marco, 48)); piso(cil(12.6, 12.6, 0.3, O.calle, [0, 0, -0.4], marco, 48)); piso(caja([9, 3.6, 0.3], O.calle, [15.5, -1.4, -0.4]));
        piso(cil(8.6, 8.6, 0.3, O.papel, [0, 0, -0.35], marco, 48));
        for (const [a, r] of [[60, 14.2], [150, 14.3], [215, 14.3], [300, 14.4]]) { const p = M().polar(a, r); cil(0.18, 0.22, 1.8, O.maderaOsc, [p[0], p[1], 0.4], marco, 8); bola(1.1, O.tablaOsc, [p[0], p[1], 1.9]); }
      } else if (d.caso === 'quiosco') {
        // Quiosco de pie: arriba, la pared; abajo, la abertura con lo que vende, tapada por la tapa de madera.
        const cara1 = (w, al, col, p) => piso(pon(new T.PlaneGeometry(w, al), col, p));
        cara1(2 * L, L, O.pared, [0, L / 2, -0.12]); for (const z of [1, 2]) cuadricula(z, O.concretoOsc);
        for (const s of [-1, 1]) piso(caja([1.4, 26, 1], O.maderaOsc, [s * 11.8, -2, -0.6]));
        piso(caja([26, 1.2, 4.4], O.maderaOsc, [0, 11.7, 0.6])); piso(caja([25, 1, 4], O.estante, [0, -11.6, 0.7])); piso(caja([24, 3, 0.8], O.pared, [0, -13.5, -0.4]));
        cara1(2 * L, L, O.adentro, [0, -L / 2, -4]);
        for (const y of [-7.3, -3.6]) piso(caja([2 * L, 0.3, 2.6], O.estante, [0, y, -2.7]));
        const lat = [], pan = [], fru = [];
        for (let i = 0; i < 11; i++) { lat.push([-9.8 + i * 1.9, -6.25, -2.6]); pan.push([-9.6 + i * 1.9, -10.4, -2.4]); fru.push([-9.8 + i * 1.9, -2.7, -2.6]); }
        piso(copias(new T.CylinderGeometry(0.62, 0.62, 1.8, 12), O.lata, lat)); piso(copias(new T.SphereGeometry(0.75, 10, 8), O.pan, pan)); piso(copias(new T.SphereGeometry(0.7, 10, 8), O.fruta, fru));
        for (const z of [3, 4]) trozo(z, O.tabla, O.tablaOsc);
        for (const x of [-9, -3, 3, 9]) barra([x - 0.8, 0, 0.1], [x + 0.8, 0, 0.1], 0.3, O.metal);
      } else if (d.caso === 'cuaderno') {
        mesa(O.madera);
        piso(caja([2 * L + 1, 2 * L + 1, 0.2], O.tapa, [0, 0, -0.32])); piso(caja([2 * L, 2 * L, 0.12], O.papel, [0, 0, -0.15]));
        const l = []; for (let i = 1; i < 2 * L; i++) l.push([-L, i - L, -0.07], [0, i - L, -0.07]); for (let i = 1; i < L; i++) l.push([-i, -L, -0.07], [-i, L, -0.07]);
        piso(lineas(l, O.linea));
        for (const z of [1, 2, 3, 4]) trozo(z, O.papel, O.linea);
        copias(new T.TorusGeometry(0.42, 0.07, 6, 14), O.metal, Array.from({ length: 22 }, (_, i) => [0, i - 10.5, 0, 0, Math.PI / 2]));
        const lap = piso(barra([12.5, -8, 0], [13.2, 3, 0], 0.42, O.fruta)); lap.renderOrder = 0; piso(barra([13.2, 3, 0], [13.29, 4.3, 0], 0.2, O.maderaOsc));
      } else if (d.caso === 'mapa') {
        mesa(O.maderaOsc);
        for (const z of [1, 2, 3, 4]) trozo(z, O.papel, O.linea);
        // Río, camino y cerros, por las dos caras del papel, cada tramo en su trozo.
        const cinta = (pts, col, r) => { for (const z of [1, 2, 3, 4]) { const [a, b] = SIG[z], t = pts.filter(p => p[0] * a >= 0 && p[1] * b >= 0); if (t.length > 1) for (const s of [0.03, -0.03]) { const m = tubo(t.map(p => [p[0], p[1], 0]), r, col, zona[z]); m.scale.z = 0.12; m.position.z = s; } } };
        cinta([[-11, 7], [-8, 5.6], [-5, 6], [-2, 4.4], [0, 3], [1.5, 1.6], [2.4, 0], [3, -2], [5, -4.4], [8, -5.4], [11, -8]], O.rio, 0.42);
        cinta([[-11, -9], [-7, -7.8], [-3.4, -8.4], [0, -7.6], [4, -9], [7, -8.6], [11, -10]], O.camino, 0.2);
        for (const [x, y, r] of [[-7, 9, 1.3], [7.6, 8.6, 1.5], [9, 6.6, 1], [-8.8, -2.2, 1.1]]) { const z = x > 0 ? 1 : y > 0 ? 2 : 3; const m = pon(new T.CylinderGeometry(r, r, 0.09, 18), O.cerro, [x, y, 0], zona[z]); m.rotation.x = Math.PI / 2; }
        // Una brújula en la mesa.
        piso(cil(1.4, 1.4, 0.5, O.fruta, [12.7, -3, -0.2])); piso(cil(1.15, 1.15, 0.1, O.papel, [12.7, -3, 0.1])); piso(barra([12.7, -3.9, 0.25], [12.7, -2.1, 0.25], 0.12, O.llanta));
      } else {
        mesa(O.mantel);
        for (const z of [1, 2]) { trozo(z, O.tela, O.telaOsc); const [a, b] = SIG[z]; for (const s of [1, 10]) { caja([0.5, L, 0.08], O.telaOsc, [a * s, b * L / 2, 0], zona[z]); caja([L, 0.5, 0.08], O.telaOsc, [a * L / 2, b * s, 0], zona[z]); } }
        // Plato, tenedor y cuchillo, delante de la servilleta.
        piso(cil(5, 3.6, 0.5, O.plato, [0, -7.4, -0.15], marco, 36)); piso(cil(3.4, 3.4, 0.1, O.papel, [0, -7.4, 0.12], marco, 36));
        piso(barra([-7, -11, -0.2], [-7, -6, -0.2], 0.2, O.metal)); for (const x of [-7.5, -7, -6.5]) piso(barra([x, -5.8, -0.2], [x, -3.8, -0.2], 0.11, O.metal)); piso(barra([-7.5, -5.8, -0.2], [-6.5, -5.8, -0.2], 0.12, O.metal));
        piso(barra([7, -11, -0.2], [7, -7.6, -0.2], 0.28, O.maderaOsc)); piso(caja([0.7, 4, 0.12], O.metal, [7, -5.6, -0.2]));
      }

      // ---------- Lo que se mide ----------
      const y0 = d.caso === 'servilleta' ? -0.6 : -12.3, h0 = 0.12;
      if (d.caso !== 'rampa') {
        barra([-12.3, 0, h0], [12.6, 0, h0], 0.07, tinta); barra([0, y0, h0], [0, 12.6, h0], 0.07, tinta);
        const cx = pon(new T.ConeGeometry(0.32, 0.9, 10), tinta, [12.9, 0, h0]); cx.rotation.z = -Math.PI / 2; pon(new T.ConeGeometry(0.32, 0.9, 10), tinta, [0, 12.9, h0]);
      } else {
        barra([-7.7, 0, -0.1], [7.7, 0, -0.1], 0.06, tinta); barra([0, -7.7, -0.1], [0, 7.7, -0.1], 0.06, tinta);
        cil(0.12, 0.12, M().alturaRampa(d.theta) + 1.4, O.metal, [0, 0, (M().alturaRampa(d.theta) + 1) / 2], marco, 10);
      }
      const at = arcoTheta(d); tubo(at, 0.16, C['c-h']);
      const fl = pon(new T.ConeGeometry(0.42, 1, 12), C['c-h'], at[at.length - 1]); fl.quaternion.setFromUnitVectors(EJE, V(at[at.length - 1]).sub(V(at[at.length - 2])).normalize());
      // El triángulo: x, y, r y α. En las hojas viaja con su trozo; en la rampa queda abajo, donde el auto llega.
      const tri = d.caso === 'rampa' ? marco : zona[d.zona], q = d.caso === 'rampa' ? d.Pf : d.P, z = d.caso === 'rampa' ? 0.1 : 0;
      const bx = barra([0, 0, z], [q[0], 0, z], 0.22, C['c-i'], tri), by = barra([q[0], 0, z], [q[0], q[1], z], 0.22, C['c-o'], tri);
      barra([0, 0, z], [q[0], q[1], z], 0.17, tinta, tri); const arcoA = tubo(arcoAlfa(d), 0.15, C['c-f'], tri);
      const puntoP = bola(0.42, tinta, [q[0], q[1], z], tri);
      // La huella: dónde estaba P al comienzo, y su camino punteado.
      const claro = osc ? '#cbbfe0' : tinta;
      let auto = null;
      if (d.caso === 'rampa') {
        const hP = M().alturaRampa(d.theta), a = lugarP(d, [0, 0]), b = lugarP(d, [720, 0]);
        punteado(entre([0, 0, hP], [d.P[0], d.P[1], hP + 0.1], 18), 0.14, claro); punteado(entre(a, b, 12), 0.16, claro);
        auto = new T.Group(); marco.add(auto);
        const cu = new T.Group(); cu.position.set(10, 0, 0); auto.add(cu);          // mira hacia donde baja: −y en su marco
        caja([1.8, 4.2, 0.7], O.auto, [0, 0, 0.75], cu); caja([1.5, 2.1, 0.6], O.vidrio, [0, 0.25, 1.35], cu); caja([1.35, 1.7, 0.1], O.auto, [0, 0.25, 1.68], cu);
        copias(new T.CylinderGeometry(0.38, 0.38, 0.3, 12), O.llanta, [[-0.85, 1.3, 0.38, Math.PI / 2], [0.85, 1.3, 0.38, Math.PI / 2], [-0.85, -1.3, 0.38, Math.PI / 2], [0.85, -1.3, 0.38, Math.PI / 2]], cu);
        caja([1.5, 0.08, 0.2], O.fruta, [0, -2.12, 0.8], cu);
        barra([0, 0, 0.1], [8.9, 0, 0.1], 0.13, tinta, auto);
      } else {
        const g = 0.16;
        punteado(entre([0, 0, g], [q[0], q[1], g], 20), 0.13, tinta); punteado(entre([q[0], 0, g], [q[0], q[1], g], Math.max(2, Math.round(Math.abs(q[1]) * 1.6))), 0.13, tinta);
        punteado(camino(d).filter((p, i) => i > 3 && i < 57), 0.13, claro);
      }

      const etq = rotulos(d).map(r => ({ id: r.id, ver: !r.oculto, pos: V(r.en), el: h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}) }));
      const nd = new T.Vector3();
      puntoP.frustumCulled = false;
      puntoP.onBeforeRender = (r, es, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const cam = marco.worldToLocal(nd.copy(camara.position)), ver = cam.z > 0; for (const m of fondo) m.visible = ver;
        const vis = etq.filter(x => x.ver), np = [];
        const cs = vis.map((x, i) => {
          const w = x.el.offsetWidth, a = x.el.offsetHeight, v = np[i] = marco.localToWorld(x.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        // z = 0,9 lo acerca a la cámara, delante de todo: ningún rótulo queda atenuado detrás de una hoja.
        separar(cs, H).forEach((y, i) => { np[i].y = 1 - 2 * y / H; np[i].z = 0.9; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(np[i].unproject(camara))); });
      };
      grupo.userData.vivos = { zona, etq, auto, bx, by, arcoA, C };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      for (const z of Object.keys(q.zona)) {
        const m = M().marco(d.caso, d.giros, +z);
        q.zona[z].matrix.makeBasis(new T.Vector3(...m.u), new T.Vector3(...m.v), new T.Vector3(...m.w)).setPosition(...m.o); q.zona[z].matrixWorldNeedsUpdate = true;
      }
      if (q.auto) { const a = d.theta - d.giros[0]; q.auto.rotation.z = rad(a); q.auto.position.z = M().alturaRampa(a) + 0.1; }
      const c = cruza(d); q.arcoA.visible = !c; q.bx.material.color.set(q.C[c ? 'c-o' : 'c-i']); q.by.material.color.set(q.C[c ? 'c-i' : 'c-o']);
      rotulos(d).forEach((r, i) => { const x = q.etq[i]; x.ver = !r.oculto; x.pos.set(...r.en); x.el.style.visibility = x.ver ? '' : 'hidden'; if (x.el.textContent !== r.texto) x.el.textContent = r.texto; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-reduccion-3d', dibujar, alt, montar, girar, forma, separar, rotulos, camino, OBJ, OBJ_OSC, VAR, SPEC };
});
