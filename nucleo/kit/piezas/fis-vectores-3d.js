/*
 * Pieza «fis-vectores-3d» (Mesa 6, 17 dic 2026; docs/3d.md): cinco lugares donde los vectores viven en el espacio, con
 * la atmósfera de las mesas (ambiente: 'mesa'). Un salón de clases con su diagonal de rincón a rincón, un dron que vuela
 * sobre una plaza, un poste sostenido por tres cables, un cajón jalado por dos personas con sogas a 60° y un andamio
 * cúbico con tres diagonales de cara. En cada uno, A⃗ (naranja), B⃗ (turquesa) y C⃗ (verde) llegan cabeza con cola y al
 * final se forma R⃗ (violeta), que destella al cerrarse; en «caja», R⃗ se arma con sus tres componentes dentro de su
 * caja punteada; en «productos», cae la sombra de B⃗ sobre A⃗, se pinta el paralelogramo y sale A⃗ × B⃗.
 *
 * No calcula nada (regla 1): todo llega de nucleo/vectores3d.js (Vectores3D.escena), que usa el motor de la plantilla
 * vectores. Coordenadas de física, z hacia arriba; aquí se pasan a three.js (x, z, −y).
 *
 * datos = { escena, mirar, escenario: { tipo, k, centro, origen, … }, flechas: [{ id, color, de, a, rotulo, visible,
 *           grosor, copia, sinPunta, rotuloVisible, destello }], trazos: [{ puntos, color, alfa }], cara, arco, movil,
 *           vista, distancia, alt }
 * Los objetos del escenario son de prueba, armados con código (docs/plan-calidad.md, M4): Gerson decide si se reemplazan.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // Colores de los objetos (no de variables): neutros cálidos, maderas, metales, vidrio; lejos de los cinco de arriba.
  const OBJ = {
    piso: '#efe4d2', baldosa: '#cdbda6', pared: '#fbf4e6', paredBaja: '#e6cfa6', zocalo: '#9c7e5c', pizarra: '#fbfaf6', marco: '#9aa3ad',
    vidrio: '#b9d0de', madera: '#c99a62', maderaOscura: '#7a5a3e', metal: '#6f7782', acero: '#aab3bd', concreto: '#cfc9bf',
    adoquin: '#ddd3c3', junta: '#bfb3a1', asfalto: '#5d6168', fachada: '#e6d5bd', ventanas: '#7f98ad', techo: '#a8765a',
    copa: '#5f8f4a', tronco: '#7a5a3e', dron: '#3a3d44', helice: '#d7dde3', helipuerto: '#4b4f57', blanco: '#f7f3ea',
    tierra: '#dcc9a6', piel: '#d9a882', camisa1: '#4a6fa5', camisa2: '#8a7f72', pantalon: '#3b3f4a', soga: '#b08a58',
    cable: '#2f2b33', foco: '#f2d27a', ladrillo: '#b9826a',
  };
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 22 };
  const aTres = p => [p[0], p[2], -p[1]];
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const largo = (de, a) => Math.hypot(a[0] - de[0], a[1] - de[1], a[2] - de[2]);
  const visible = f => f.visible !== false && largo(f.de, f.a) > 1e-4;

  function alt(d) { return d.alt || 'Vectores en el espacio, en 3D: se gira con el dedo.'; }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 52;
    const p2 = p => { const q = girar(aTres(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return {
      W, H,
      flechas: d.flechas.filter(visible).map(f => ({ id: f.id, color: f.color, de: p2(f.de), a: p2(f.a), copia: !!f.copia, punta: !f.sinPunta,
        rotulo: f.rotulo && f.rotuloVisible !== false && !f.copia ? f.rotulo : '' })),
      trazos: d.trazos.filter(t => t.alfa > 0).map(t => ({ color: t.color, puntos: t.puntos.map(p2) })),
      cara: d.cara && d.cara.alfa > 0 ? d.cara.puntos.map(p2) : null,
      rotuloCara: d.cara && d.cara.rotuloVisible ? d.cara.rotulo : '',
      arco: d.arco ? d.arco.puntos.map(p2) : null,
      movil: d.movil ? p2(d.movil) : null,
    };
  }
  function flechaSVG(f) {
    const [a, b] = [f.de, f.a], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(9, L * 0.4);
    const op = f.copia ? ' stroke-opacity="0.5" fill-opacity="0.5"' : '';
    return `<g class="kit-flecha"${op}><line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${col(f.color)}" stroke-width="${f.id === 'R' ? 4 : 3}" stroke-linecap="round"/>`
      + (f.punta ? `<polygon points="${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.5)},${n(b[1] - uy * s + ux * s * 0.5)} ${n(b[0] - ux * s + uy * s * 0.5)},${n(b[1] - uy * s - ux * s * 0.5)}" fill="${col(f.color)}"/>` : '')
      + `</g>${f.rotulo ? `<text x="${n((a[0] + b[0]) / 2 + 5)}" y="${n((a[1] + b[1]) / 2 - 5)}" fill="${col(f.color)}" font-size="12" font-weight="700">${esc(f.rotulo)}</text>` : ''}`;
  }
  function dibujar(d) {
    const pl = plano(d), x = [];
    const pts = xs => xs.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    if (pl.cara) x.push(`<polygon points="${pts(pl.cara)}" fill="${col('c-f')}" fill-opacity="0.18"/>`);
    if (pl.cara && pl.rotuloCara) x.push(`<text x="${n((pl.cara[0][0] + pl.cara[2][0]) / 2)}" y="${n((pl.cara[0][1] + pl.cara[2][1]) / 2)}" fill="${col('c-f')}" font-size="12" font-weight="700" text-anchor="middle">${esc(pl.rotuloCara)}</text>`);
    for (const t of pl.trazos) x.push(`<polyline points="${pts(t.puntos)}" fill="none" stroke="${t.color === 'tinta' ? 'currentColor' : col(t.color)}" stroke-width="1.5" stroke-dasharray="4 4" stroke-opacity="0.7"/>`);
    if (pl.arco) x.push(`<polyline points="${pts(pl.arco)}" fill="none" stroke="${col('c-h')}" stroke-width="2"/>`);
    if (pl.arco && d.arco.rotulo) {
      // θ, un poco más allá del medio del arco (lejos de la esquina donde salen A⃗ y B⃗).
      const m = pl.arco[Math.floor(pl.arco.length / 2)], o = pl.arco[0], q = pl.arco[pl.arco.length - 1];
      const cx = m[0] + (m[0] - (o[0] + q[0]) / 2) * 1.6, cy = m[1] + (m[1] - (o[1] + q[1]) / 2) * 1.6;
      x.push(`<text x="${n(cx)}" y="${n(cy + 4)}" fill="${col('c-h')}" font-size="12" font-weight="700" text-anchor="middle">${esc(d.arco.rotulo)}</text>`);
    }
    if (pl.movil) x.push(`<rect x="${n(pl.movil[0] - 8)}" y="${n(pl.movil[1] - 3)}" width="16" height="6" rx="2" fill="${OBJ.dron}"/>`);
    for (const f of pl.flechas) x.push(flechaSVG(f));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit" data-prueba="1">${x.join('')}</svg>`;
  }

  // Qué se arma: el lugar y la manera de mirar. El tiempo solo mueve.
  const forma = d => JSON.stringify([d.escena, d.mirar]);

  // ---------- Escenarios ----------
  // Cada uno se arma en metros de física (z arriba) y pasa a la escena con k y el centro del caso.
  function escenario(T, grupo, d, h, nombra) {
    const e = d.escenario, k = e.k, c = e.centro, S = h.SEG;
    const V = (x, y, z) => new T.Vector3(...aTres([x * k - c[0], y * k - c[1], z * k - c[2]]));
    const M = (color, o) => h.material(color, o);
    const add = m => { grupo.add(m); return m; };
    // Caja entre dos esquinas (metros de física).
    const caja = (x0, y0, z0, x1, y1, z1, color, o) => {
      const m = add(new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0) * k, Math.abs(z1 - z0) * k, Math.abs(y1 - y0) * k), M(color, o)));
      m.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return m;
    };
    const barra = (a, b, r, color) => add(h.barra(V(...a), V(...b), r, color));
    const rejilla = (x0, x1, y0, y1, z, paso, color) => {
      const p = [];
      for (let x = x0; x <= x1 + 1e-9; x += paso) p.push(V(x, y0, z), V(x, y1, z));
      for (let y = y0; y <= y1 + 1e-9; y += paso) p.push(V(x0, y, z), V(x1, y, z));
      return add(new T.LineSegments(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color: new T.Color(color) })));
    };
    const arbol = (x, y, alto) => {
      barra([x, y, 0], [x, y, alto * 0.45], 0.035, OBJ.tronco);
      const copa = add(new T.Mesh(new T.IcosahedronGeometry(alto * 0.32 * k, 1), M(OBJ.copa, { flatShading: true })));
      copa.position.copy(V(x, y, alto * 0.62)); copa.scale.set(1, 1.15, 1);
    };
    if (e.tipo === 'salon') {
      const L = e.largo, W = e.ancho, H = e.alto;
      nombra(caja(-0.15, -0.6, -0.12, L + 0.6, W + 0.15, 0, OBJ.piso), 'El piso: el largo y el ancho del salón.');
      rejilla(0, L, 0, W, 0.01, 0.5, OBJ.baldosa);
      // Pared del fondo con su pizarra blanca y pared izquierda con su ventana (el salón se ve como una maqueta abierta).
      // Paredes en dos tonos, como en muchos colegios: abajo, un color que aguanta el roce; arriba, claro.
      nombra(caja(-0.15, W, 1.2, L, W + 0.15, H, OBJ.pared), 'La pared del fondo: R⃗ llega a su esquina de arriba.');
      caja(-0.15, -0.6, 1.2, 0, W, H, OBJ.pared);
      caja(-0.15, W, 0, L, W + 0.15, 1.2, OBJ.paredBaja); caja(-0.15, -0.6, 0, 0, W, 1.2, OBJ.paredBaja);
      caja(-0.02, -0.6, 1.16, 0.01, W, 1.22, OBJ.zocalo); caja(0, W - 0.02, 1.16, L, W + 0.01, 1.22, OBJ.zocalo);
      caja(1.6, W - 0.06, 1.0, 5.6, W, 2.3, OBJ.marco); caja(1.7, W - 0.09, 1.08, 5.5, W - 0.05, 2.22, OBJ.pizarra);
      caja(0, 1.0, 1.1, 0.04, 3.8, 2.5, OBJ.marco); caja(0.02, 1.1, 1.18, 0.07, 3.7, 2.42, OBJ.vidrio, { emissive: new T.Color('#3a4650') });
      // Carpetas: tablero de madera sobre su estructura de metal.
      for (const [x, y] of [[1.6, 1.2], [3.6, 1.2], [5.6, 1.2], [1.6, 2.9], [3.6, 2.9], [5.6, 2.9]]) {
        caja(x - 0.4, y - 0.3, 0.7, x + 0.4, y + 0.3, 0.76, OBJ.madera);
        caja(x - 0.36, y - 0.26, 0, x - 0.32, y + 0.26, 0.7, OBJ.metal); caja(x + 0.32, y - 0.26, 0, x + 0.36, y + 0.26, 0.7, OBJ.metal);
      }
      // El techo, abierto: solo su borde punteado y el fluorescente; la esquina de llegada lleva un punto.
      const borde = [V(0, 0, H), V(L, 0, H), V(L, W, H), V(0, W, H), V(0, 0, H)];
      const l = add(new T.Line(new T.BufferGeometry().setFromPoints(borde), new T.LineDashedMaterial({ color: new T.Color(h.varCss('--ink', '#2d2340')), dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.5 })));
      l.computeLineDistances();
      caja(2.5, 2.3, H - 0.08, 5, 2.7, H, OBJ.foco, { emissive: new T.Color('#6b5a20') });
      return { arriba: 0.3 };
    }
    if (e.tipo === 'dron') {
      nombra(caja(-10, -10, -1.5, 80, 46, 0, OBJ.adoquin), 'La plaza: el dron sale de la H.');
      rejilla(-10, 80, -10, 46, 0.05, 5, OBJ.junta);
      // Helipuerto: un disco oscuro con su H blanca encima.
      const disco = add(new T.Mesh(new T.CylinderGeometry(4.5 * k, 4.5 * k, 0.012, S * 2), M(OBJ.helipuerto)));
      disco.position.copy(V(0, 0, 0)).add(new T.Vector3(0, 0.006, 0));
      for (const [x0, y0, x1, y1] of [[-2, -2.4, -1.2, 2.4], [1.2, -2.4, 2, 2.4], [-1.2, -0.4, 1.2, 0.4]]) {
        const hb = caja(x0, y0, 0, x1, y1, 0.1, OBJ.blanco); hb.position.y = 0.014;
      }
      // Un edificio al fondo, a la derecha (el dron sube para quedar por encima de su azotea) y otro bajo, a la izquierda.
      nombra(caja(66, 36, 0, 78, 46, 22, OBJ.fachada), 'Un edificio de 22 m: el dron termina por encima de él.');
      caja(65.6, 35.6, 22, 78.4, 46.4, 23, OBJ.techo);
      for (const z of [4, 9, 14, 19]) caja(67, 35.8, z, 77, 36, z + 2.4, OBJ.ventanas);
      caja(-10, 34, 0, 4, 46, 10, OBJ.fachada); caja(-10.3, 33.7, 10, 4.3, 46.3, 10.8, OBJ.techo);
      arbol(-6, 14, 9); arbol(30, 40, 8); arbol(62, -6, 10);
      return { arriba: 0.2 };
    }
    if (e.tipo === 'poste') {
      // Una esquina del barrio: la vereda adoquinada (con su sardinel) donde está el poste, dos pistas con sus líneas
      // y un paso de cebra, y al frente, cruzando la pista, una fila de casas. La luminaria mira a la esquina.
      const Hh = e.alto, X1 = 7.5, Y1 = 7.5, P2 = 14.5;
      caja(-13, -11, -0.6, 19, 19, -0.15, OBJ.asfalto);
      nombra(caja(-13, -11, -0.6, X1, Y1, 0, OBJ.adoquin), 'La vereda de la esquina: los tres cables se anclan a 6 m del pie del poste.');
      rejilla(-12, 7, -10, 7, 0.01, 1.5, OBJ.junta);
      caja(X1 - 0.3, -11, -0.6, X1, Y1, 0.02, OBJ.concreto); caja(-13, Y1 - 0.3, -0.6, X1, Y1, 0.02, OBJ.concreto);
      caja(-13, P2, -0.6, 19, 19, 0, OBJ.adoquin); caja(P2, -11, -0.6, 19, P2, 0, OBJ.adoquin);
      // Pintura de la pista en una sola malla: líneas del medio, cortadas, y las franjas del paso de cebra.
      const rect = [];
      for (let x = -12; x < 6; x += 3.5) rect.push([x, 10.9, x + 1.8, 11.1]);
      for (let y = -10; y < 6; y += 3.5) rect.push([10.9, y, 11.1, y + 1.8]);
      for (let y = 8.1; y < 14; y += 1.1) rect.push([X1 + 0.8, y, X1 + 0.8 + 2.4, y + 0.55]);
      const pts = [];
      for (const [x0, y0, x1, y1] of rect) {
        const q = [V(x0, y0, -0.14), V(x1, y0, -0.14), V(x1, y1, -0.14), V(x0, y1, -0.14)];
        pts.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
      const pg = new T.BufferGeometry().setFromPoints(pts); pg.computeVertexNormals();
      add(new T.Mesh(pg, M(OBJ.blanco, { side: T.DoubleSide })));
      // Las casas de enfrente, con sus ventanas.
      [[-12, -4.5, 6.5, OBJ.fachada], [-4.5, 3, 8.5, OBJ.ladrillo], [3, 12, 6, OBJ.fachada]].forEach(([x0, x1, alto, color]) => {
        caja(x0, P2 + 1.5, 0, x1 - 0.2, 19, alto, color);
        caja(x0 - 0.1, P2 + 1.4, alto, x1 - 0.1, 19, alto + 0.35, OBJ.techo);
      });
      const vent = [];
      for (const [x0, x1, alto] of [[-12, -4.5, 6.5], [-4.5, 3, 8.5], [3, 12, 6]]) {
        for (let z = 1.2; z + 1.4 < alto; z += 2.8) for (let x = x0 + 1; x + 1.4 < x1; x += 2.4) {
          const q = [V(x, P2 + 1.45, z), V(x + 1.3, P2 + 1.45, z), V(x + 1.3, P2 + 1.45, z + 1.4), V(x, P2 + 1.45, z + 1.4)];
          vent.push(q[0], q[1], q[2], q[0], q[2], q[3]);
        }
      }
      add(new T.Mesh(new T.BufferGeometry().setFromPoints(vent), M(OBJ.ventanas, { side: T.DoubleSide })));
      arbol(-9, -7, 5.5);

      const poste = add(new T.Mesh(new T.CylinderGeometry(0.12 * k * 1.6, 0.2 * k * 1.6, Hh * k, S), M(OBJ.concreto)));
      poste.position.copy(V(0, 0, Hh / 2));
      nombra(poste, 'El poste: los cables lo jalan hacia abajo, a lo largo de su eje.');
      // La luminaria: un brazo que sale hacia la esquina y su farola encendida.
      barra([0, 0, Hh - 0.5], [1.7, 1.7, Hh + 0.1], 0.03, OBJ.acero);
      const farola = add(new T.Mesh(new T.BoxGeometry(0.9 * k, 0.22 * k, 0.5 * k), M(OBJ.foco, { emissive: new T.Color('#6b5a20') })));
      farola.position.copy(V(1.95, 1.95, Hh + 0.05)); farola.rotation.y = Math.PI / 4;
      nombra(farola, 'La luminaria alumbra la esquina.');
      for (const [x, y] of e.anclas) {
        barra([0, 0, Hh], [x, y, 0.2], 0.01, OBJ.cable).raycast = () => {};   // un cable tan fino no tapa rótulos
        caja(x - 0.35, y - 0.35, 0, x + 0.35, y + 0.35, 0.25, OBJ.concreto);
      }
      return { arriba: 0.25 };
    }
    if (e.tipo === 'fuerzas') {
      // Unidades de escena directas (k = 1). El cajón en el origen; las sogas siguen a A⃗ y B⃗ hasta dos personas.
      const Vs = (x, y, z) => new T.Vector3(...aTres([x - c[0], y - c[1], z - c[2]]));
      const piso = add(new T.Mesh(new T.BoxGeometry(5.4, 0.08, 4.2), M(OBJ.adoquin))); piso.position.copy(Vs(1.2, 1.0, -0.04));
      const lin = [];
      for (let x = -1.5; x <= 3.91; x += 0.45) lin.push(Vs(x, -1.1, 0.002), Vs(x, 3.1, 0.002));
      for (let y = -1.1; y <= 3.11; y += 0.45) lin.push(Vs(-1.5, y, 0.002), Vs(3.9, y, 0.002));
      add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lin), new T.LineBasicMaterial({ color: new T.Color(OBJ.junta) })));
      const caj = add(new T.Mesh(new T.BoxGeometry(0.62, 0.56, 0.62), M(OBJ.madera))); caj.position.copy(Vs(0, 0, 0.28));
      nombra(caj, 'El cajón: las dos sogas lo jalan a la vez; se mueve como si lo jalara solo R⃗.');
      for (const y of [0.1, 0.46]) { const t = add(new T.Mesh(new T.BoxGeometry(0.64, 0.05, 0.64), M(OBJ.maderaOscura))); t.position.copy(Vs(0, 0, y)); }
      const dirs = d.flechas.filter(f => f.id === 'A' || f.id === 'B').map(f => { const v = [f.a[0] - f.de[0], f.a[1] - f.de[1]], L = Math.hypot(...v); return [v[0] / L, v[1] / L]; });
      dirs.forEach(([ux, uy], j) => {
        const fin = [ux * e.soga, uy * e.soga];
        grupo.add(h.barra(Vs(ux * 0.31, uy * 0.31, 0.3), Vs(fin[0] - ux * 0.18, fin[1] - uy * 0.18, 0.62), 0.018, OBJ.soga));
        // Una persona que jala, inclinada hacia atrás.
        const p = new T.Group(); p.position.copy(Vs(fin[0], fin[1], 0)); p.rotation.y = Math.atan2(uy, ux);   // se inclina hacia afuera, lejos del cajón
        const cuerpo = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.5, S), M(j ? OBJ.camisa2 : OBJ.camisa1)); cuerpo.position.set(0.05, 0.72, 0); cuerpo.rotation.z = -0.25;
        const piernas = new T.Mesh(new T.CylinderGeometry(0.1, 0.08, 0.48, S), M(OBJ.pantalon)); piernas.position.set(0.0, 0.24, 0); piernas.rotation.z = -0.1;
        const cabeza = new T.Mesh(new T.SphereGeometry(0.1, S, S / 2), M(OBJ.piel)); cabeza.position.set(0.12, 1.06, 0);
        const brazo = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.34, 8), M(OBJ.piel)); brazo.position.set(-0.08, 0.72, 0); brazo.rotation.z = Math.PI / 2 - 0.3;
        p.add(cuerpo, piernas, cabeza, brazo); add(p);
        if (!j) nombra(cuerpo, 'Jala con 50 N; la otra persona, con 30 N, a 60° de la primera.');
      });
      return { arriba: 0.12 };
    }
    if (e.tipo === 'cubo') {
      // Andamio cúbico de 2 m: doce tubos, ocho uniones y un tablón arriba, sobre un patio de obra.
      const a = e.arista;
      nombra(caja(-1.2, -1.2, -0.25, a + 1.6, a + 1.4, 0, OBJ.tierra), 'El patio de la obra.');
      const P = [[0, 0, 0], [a, 0, 0], [a, a, 0], [0, a, 0], [0, 0, a], [a, 0, a], [a, a, a], [0, a, a]];
      const ar = [[0, 1], [3, 2], [4, 5], [7, 6], [0, 3], [1, 2], [5, 6], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      ar.forEach(([p, q], j) => { const b = barra(P[p], P[q], 0.022, OBJ.acero); if (!j) nombra(b, 'Una arista del andamio: mide 2 m.'); });
      P.forEach(p => { const s = add(new T.Mesh(new T.SphereGeometry(0.04, S / 2, S / 4), M(OBJ.metal))); s.position.copy(V(...p)); });
      caja(0.1, a * 0.55, a, a - 0.1, a - 0.1, a + 0.06, OBJ.madera);
      for (const p of P) caja(p[0] - 0.12, p[1] - 0.12, -0.04, p[0] + 0.12, p[1] + 0.12, 0, OBJ.maderaOscura);
      // Sin letras en las esquinas: «A» y «C» nombraban a la vez una esquina y una flecha (A⃗, C⃗), y sus rótulos se pisaban.
      return { arriba: 0.2 };
    }
    return { arriba: 0.2 };
  }

  // ---------- En vivo ----------
  function armar(T, grupo, d, h) {
    const tocables = [];
    const nombra = (o, texto) => { if (o) { o.userData.dice = texto; tocables.push(o); } return o; };
    const u = { forma: forma(d), flechas: {}, etq: {}, trazos: [], cara: null, arco: null, movil: null };
    escenario(T, grupo, d, h, nombra);
    const cv = c => (c === 'tinta' ? h.varCss('--ink', '#2d2340') : h.varCss(`--${c}`, VAR[c]));
    const arriba = new T.Vector3(0, 1, 0);
    // Flechas: un asta de largo 1 y una punta; ubicar las estira. Las copias, a media tinta.
    for (const f of d.flechas) {
      const r = 0.036 * (f.grosor || 1), o = f.copia ? { transparent: true, opacity: 0.5, depthWrite: false } : undefined;
      const g = new T.Group();
      const cuerpo = new T.Mesh(new T.CylinderGeometry(r, r, 1, Math.max(8, h.SEG / 2)), h.material(cv(f.color), o));
      const cono = new T.Mesh(new T.CylinderGeometry(0, r * 2.7, 1, Math.max(8, h.SEG / 2)), h.material(cv(f.color), o));
      g.add(cuerpo, cono); grupo.add(g);
      u.flechas[f.id] = { g, cuerpo, cono, r };
      if (f.rotulo && !f.copia) u.etq[f.id] = h.etiqueta(new T.Vector3(), f.rotulo, { color: f.color });
      if (f.id === 'R' || f.id === 'AxB') {
        // El destello: una esfera que se abre y se apaga cuando R⃗ (o A⃗ × B⃗) termina de llegar.
        const s = new T.Mesh(new T.SphereGeometry(0.16, h.SEG, h.SEG / 2), new T.MeshBasicMaterial({ color: new T.Color(cv(f.color)), transparent: true, opacity: 0, depthWrite: false }));
        s.raycast = () => {}; grupo.add(s); u.flechas[f.id].destello = s;
      }
      if (f.id === 'R') nombra(cuerpo, d.mirar === 'caja' ? 'R⃗: la diagonal de su caja.' : 'R⃗: va de la cola de la primera a la punta de la última.');
      if (f.id === 'AxB') nombra(cuerpo, 'A⃗ × B⃗: perpendicular a A⃗ y a B⃗. Gira de A⃗ a B⃗ con la mano derecha: el pulgar marca su sentido.');
    }
    for (const t of d.trazos) {
      const l = new T.Line(new T.BufferGeometry().setFromPoints(t.puntos.map(p => new T.Vector3(...aTres(p)))),
        new T.LineDashedMaterial({ color: new T.Color(cv(t.color)), dashSize: 0.07, gapSize: 0.05, transparent: true, opacity: 0 }));
      l.computeLineDistances(); grupo.add(l); u.trazos.push(l);
    }
    if (d.cara) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Array(18).fill(0), 3));
      u.cara = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(cv('c-f')), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      u.cara.raycast = () => {}; grupo.add(u.cara);
      u.etqCara = h.etiqueta(new T.Vector3(), d.cara.rotulo, { color: 'c-f' });
    }
    if (d.arco) {
      u.arco = new T.Line(new T.BufferGeometry().setFromPoints(d.arco.puntos.map(p => new T.Vector3(...aTres(p)).add(new T.Vector3(0, ALZA, 0)))), new T.LineBasicMaterial({ color: new T.Color(cv('c-h')) }));
      grupo.add(u.arco);
      u.etqArco = h.etiqueta(new T.Vector3(), d.arco.rotulo, { color: 'c-h' });
    }
    if (d.movil) {
      // El dron: cuerpo, cuatro brazos con sus hélices y su sombra en la plaza (dice a qué altura va).
      const m = new T.Group(), S = h.SEG; m.scale.setScalar(1.7);
      const cuerpo = new T.Mesh(new T.BoxGeometry(0.16, 0.06, 0.16), h.material(OBJ.dron)); m.add(cuerpo);
      for (let j = 0; j < 4; j++) {
        const a = Math.PI / 4 + j * Math.PI / 2, x = Math.cos(a) * 0.15, z = Math.sin(a) * 0.15;
        const brazo = new T.Mesh(new T.BoxGeometry(0.2, 0.02, 0.025), h.material(OBJ.dron)); brazo.position.set(x / 2, 0.01, z / 2); brazo.rotation.y = -a; m.add(brazo);
        const helice = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.006, S), h.material(OBJ.helice, { transparent: true, opacity: 0.75 })); helice.position.set(x, 0.035, z); m.add(helice);
      }
      const luz = new T.Mesh(new T.SphereGeometry(0.022, 8, 6), new T.MeshBasicMaterial({ color: new T.Color('#ffe9a8') })); luz.position.set(0.085, 0, 0); m.add(luz);
      grupo.add(m); u.movil = m; nombra(cuerpo, 'El dron: su desplazamiento total es R⃗, sin importar el camino.');
      const sombra = new T.Mesh(new T.CircleGeometry(0.1, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
      sombra.rotation.x = -Math.PI / 2; sombra.raycast = () => {}; grupo.add(sombra); u.sombraDron = sombra;
      u.pisoDron = -d.escenario.centro[2] + 0.004;
      const hilo = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 1, 0)]),
        new T.LineDashedMaterial({ color: new T.Color(cv('tinta')), dashSize: 0.05, gapSize: 0.04, transparent: true, opacity: 0.45 }));
      grupo.add(hilo); u.hilo = hilo;
    }
    u.arriba = arriba;
    grupo.userData.vec3d = u;
    return tocables;
  }

  // Lo que se mide va un poco por encima de pisos y aristas, para que no quede enterrado (en unidades de escena).
  const ALZA = 0.04;
  function ubicar(T, u, d, h) {
    const V = p => new T.Vector3(...aTres(p)).add(new T.Vector3(0, ALZA, 0));
    const arriba = u.arriba;
    // Centro de lo dibujado: los rótulos de las flechas se corren hacia afuera, lejos de él.
    const finales = d.flechas.filter(visible).flatMap(f => [V(f.de), V(f.a)]);
    const medio = finales.length ? finales.reduce((s, p) => s.add(p), new T.Vector3()).multiplyScalar(1 / finales.length) : new T.Vector3();
    for (const f of d.flechas) {
      const q = u.flechas[f.id]; if (!q) continue;
      const ve = visible(f); q.g.visible = ve;
      const el = u.etq[f.id];
      if (el) el.style.visibility = ve && f.rotuloVisible !== false ? '' : 'hidden';
      if (q.destello) {
        const s = f.destello || 0; q.destello.visible = s > 0 && s < 1;
        if (q.destello.visible) { q.destello.position.copy(V(f.a)); q.destello.scale.setScalar(0.4 + 1.8 * s); q.destello.material.opacity = 0.55 * (1 - s); }
      }
      if (!ve) continue;
      const de = V(f.de), a = V(f.a), v = a.clone().sub(de), L = v.length(), uu = v.clone().normalize();
      const punta = f.sinPunta ? 0 : Math.min(0.2, L * 0.4), fin = de.clone().addScaledVector(uu, L - punta);
      q.cuerpo.position.copy(de).add(fin).multiplyScalar(0.5); q.cuerpo.quaternion.setFromUnitVectors(arriba, uu);
      q.cuerpo.scale.set(1, Math.max(1e-4, L - punta), 1);
      q.cono.visible = punta > 0;
      q.cono.position.copy(fin).addScaledVector(uu, punta / 2); q.cono.quaternion.setFromUnitVectors(arriba, uu); q.cono.scale.set(1, Math.max(1e-4, punta), 1);
      if (el) {
        // En una cadena, a media flecha; si salen del mismo punto, cerca de la punta (ahí se separan). R⃗, al 62 %.
        // Se corre hacia afuera del dibujo, de costado (nunca hacia abajo: quedaría bajo el piso), y un poco hacia arriba.
        const junto = d.mirar === 'productos' || (d.mirar === 'suma' && d.escenario.tipo !== 'salon' && d.escenario.tipo !== 'dron');
        const enPoste = d.escenario.tipo === 'poste' && d.mirar !== 'productos';
        const pos = de.clone().addScaledVector(v, f.id === 'R' ? (enPoste ? 0.72 : 0.62) : enPoste ? 1 : f.id === 'sombra' ? 0.85 : junto ? 0.8 : d.mirar === 'caja' ? 0.3 : 0.55);
        // La sombra de B⃗ se rotula del lado de A⃗ contrario a B⃗ (del otro lado quedan θ y el paralelogramo).
        const lejosDe = f.id === 'sombra' ? V(d.flechas.find(x => x.id === 'B').a) : medio;
        const fuera = pos.clone().sub(lejosDe); fuera.addScaledVector(uu, -fuera.dot(uu)); if (f.id !== 'sombra') fuera.y = Math.max(0, fuera.y);
        if (enPoste) {
          // En el poste, cada rótulo se corre de costado, lejos del eje del poste: A⃗, B⃗ y C⃗ quedan a 120° y no se juntan.
          const eje = V(d.escenario.origen); fuera.set(pos.x - eje.x, 0, pos.z - eje.z);
        }
        if (f.rotuloAtras) { fuera.set(-fuera.x, fuera.y, -fuera.z); }
        if (fuera.lengthSq() < 1e-6) fuera.set(0, 1, 0);
        const ke = (d.distancia || 7) / 7;   // el corrimiento crece con la escena, para que se vea igual en pantalla
        pos.addScaledVector(fuera.normalize(), (f.id === 'sombra' ? 0.22 : enPoste ? 0.6 : junto ? 0.3 : 0.2) * ke).add(new T.Vector3(0, 0.08 * ke, 0));
        h.moverEtiqueta(el, pos);
      }
    }
    d.trazos.forEach((t, j) => {
      const l = u.trazos[j]; if (!l) return;
      l.visible = t.alfa > 0; l.material.opacity = Math.min(1, t.alfa) * (t.color === 'tinta' ? 0.6 : 0.9);
      const at = l.geometry.getAttribute('position');
      t.puntos.forEach((p, i) => { const w = V(p); at.setXYZ(i, w.x, w.y, w.z); }); at.needsUpdate = true;
      l.geometry.computeBoundingSphere(); l.computeLineDistances();
    });
    if (u.cara && d.cara) {
      const [p0, p1, p2, p3] = d.cara.puntos.map(V), at = u.cara.geometry.getAttribute('position');
      [p0, p1, p2, p0, p2, p3].forEach((p, i) => at.setXYZ(i, p.x, p.y, p.z)); at.needsUpdate = true; u.cara.geometry.computeBoundingSphere();
      u.cara.material.opacity = d.cara.alfa; u.cara.visible = d.cara.alfa > 0;
      u.etqCara.style.visibility = d.cara.rotuloVisible ? '' : 'hidden';
      // El área, pasado el medio de la diagonal (al 90 %): en el medio la tapaba el rótulo de θ.
      h.moverEtiqueta(u.etqCara, p0.clone().lerp(p2, 0.9));
    }
    if (u.arco && d.arco) h.moverEtiqueta(u.etqArco, V(d.arco.puntos[8]).multiplyScalar(1).add(V(d.arco.puntos[8]).sub(V(d.arco.puntos[0]).add(V(d.arco.puntos[16])).multiplyScalar(0.5)).multiplyScalar(2.6)));
    if (u.movil && d.movil) {
      const p = V(d.movil); u.movil.position.copy(p).add(new T.Vector3(0, 0.04, 0));
      u.sombraDron.position.set(p.x, u.pisoDron, p.z);
      const at = u.hilo.geometry.getAttribute('position'); at.setXYZ(0, p.x, p.y, p.z); at.setXYZ(1, p.x, u.pisoDron, p.z); at.needsUpdate = true;
      u.hilo.geometry.computeBoundingSphere(); u.hilo.computeLineDistances();
    }
    // Late una vez cuando R⃗ (o A⃗ × B⃗) termina de llegar (solo en vivo: en la grabación lo hace el destello).
    const cierra = d.flechas.find(f => f.late);
    const ya = !!cierra;
    if (ya && !u.yaCerro && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(u.flechas[cierra.id].cono);
    u.yaCerro = ya;
  }

  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => `${d.escena} ${d.mirar}`,   // cada manera de mirar tiene su mejor ángulo
    distancia: d => d.distancia || 7.2,
    forma: d => forma(d),
    tocar: o => (o && o.userData && o.userData.dice) || '',
    construir(T, grupo, d, e, h) {
      const tocables = armar(T, grupo, d, h);
      ubicar(T, grupo.userData.vec3d, d, h);
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.vec3d;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-vectores-3d', dibujar, alt, montar, plano, girar, aTres, forma, spec: SPEC };
});
