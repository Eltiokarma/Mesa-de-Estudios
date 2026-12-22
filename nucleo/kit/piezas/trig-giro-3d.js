/*
 * Pieza «trig-giro-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): el ángulo trigonométrico de varias vueltas, en cinco
 * objetos que giran: escalera de caracol, tornillo, danzante, caño y minutero. Una cinta carmín acompaña el giro y se
 * levanta en espiral: por el eje, 30° y 390° terminan en la misma dirección; de costado se ve que no son el mismo giro.
 * No calcula (regla 1): los ángulos, las alturas y los rótulos salen de nucleo/giro3d.js; aquí solo se arma y se mueve.
 *
 * datos = los de Giro3D.escena(...).datos. Se arma todo en el marco propio del caso (eje de giro = y, en sus unidades) y ese
 * marco se escala; en el reloj, además, se acuesta para que el eje mire al alumno.
 *
 * Colores (regla de la unidad): el giro θ y su cinta, carmín (c-h); lo que el objeto sube o baja de verdad, naranja (c-o),
 * porque es un largo; lado inicial y lado final, en tinta. Los objetos son de prueba (data-prueba), armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? () => require('../../giro3d.js') : () => root.Giro3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, G) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-h': '#c02a5c', 'c-o': '#a95300' };
  const OBJ = {
    muro: '#d9c3b0', piedra: '#cfc8be', piedraOsc: '#9a9288', cielo: '#bcdcec', poste: '#5d646c', madera: '#cfa873', maderaOsc: '#6b5646', banco: '#a39a90',
    acero: '#a3adb6', aceroOsc: '#4a5159', piel: '#c99a78', pelo: '#2b2422', pollera: '#3f62ad', pollera2: '#e6c04a', blanco: '#f7f3ea', chaleco: '#2f3f66',
    pantalon: '#3b4a63', polo: '#7fa7c9', bronce: '#d8b765', loseta: '#dfe9ea', agua: '#58a4dc', pared: '#c5d6cf', esfera: '#fbf6ea', aro: '#4a4038',
  };
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const alt = d => d.alt || 'Un objeto que gira, con una cinta en espiral que cuenta sus vueltas.';
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Respaldo plano: el círculo de partida, los dos lados, la cinta y la silueta del objeto ----------
  function siluetas(d) {
    const P = (r, a, h) => G().punto(d, r, a, h), aro = (r, h) => Array.from({ length: 37 }, (_, i) => P(r, i * 10, h)), ga = d.ga, y = d.altoObjeto;
    if (d.caso === 'escalera') {
      const l = [[P(0, 0, Math.min(0, d.altoFinal) - 0.6), P(0, 0, Math.max(0, d.altoFinal) + 1)]];
      for (let a = Math.min(0, d.g); a <= Math.max(0, d.g); a += 30) { const h = a * d.cinta.paso / 360; l.push([P(0, 0, h), P(1.35, a - 15, h), P(1.35, a + 15, h), P(0, 0, h)]); }
      return l.concat([[P(0.85, ga, y), P(0.85, ga, y + 1.4)], Array.from({ length: 13 }, (_, i) => { const q = P(0.85, ga, y + 1.55), w = i * Math.PI / 6; return [q[0] + 0.1 * Math.cos(w), q[1] + 0.1 * Math.sin(w), q[2]]; })]);
    }
    if (d.caso === 'tornillo') return [[P(38, 180, 0), P(38, 0, 0), P(38, 0, -28), P(38, 180, -28), P(38, 180, 0)], [P(4, 180, 10 + y), P(4, 180, -24 + y), P(0, 0, -29 + y), P(4, 0, -24 + y), P(4, 0, 10 + y)], Array.from({ length: 7 }, (_, i) => P(8.5, ga + i * 60, 16 + y))];
    if (d.caso === 'danza') return [aro(0.62, 0.45), [P(0.62, 180, 0.45), P(0.13, 180, 1), P(0.13, 0, 1), P(0.62, 0, 0.45)], [P(0.62, ga, 1.45), P(0, 0, 1.25), P(0.62, ga + 180, 1.45)], aro(0.12, 1.45)];
    if (d.caso === 'cano') return [[P(1, 180, 3), P(1, 180, -2), P(1, 0, -2), P(1, 0, 3)], [P(4, ga, 4), P(4, ga + 180, 4)], [P(4, ga + 90, 4), P(4, ga - 90, 4)]];
    return [aro(14, 0), [P(0, 0, 0.6), P(8, -210 + d.horario, 0.6)], [P(0, 0, 1), P(13, ga, 1)]].concat(Array.from({ length: 12 }, (_, i) => [P(12.2, i * 30, 0), P(13.5, i * 30, 0)]));
  }
  function plano(d) {
    const W = 320, H = 260, E = d.caso === 'escalera' ? 46 : 54, v = d.vista;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const c = d.cinta, P = (r, a, h) => p2(G().punto(d, r, a, h));
    return { W, H, siluetas: siluetas(d).map(l => l.map(p2)), aro: Array.from({ length: 49 }, (_, i) => P(c.r, i * 7.5, c.h0)),
      inicial: [P(0, 0, c.h0), P(c.r, 0, c.h0)], final: [P(0, 0, c.h0 + d.altoObjeto), P(c.r, d.ga, c.h0 + d.altoObjeto)],
      cinta: G().cinta(d, d.ga, Math.max(2, Math.ceil(Math.abs(d.ga) / 7.5))).map(p2), sube: [P(c.r, d.ga, c.h0), P(c.r, d.ga, c.h0 + d.alto)] };
  }
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function dibujar(d) {
    const p = plano(d), H = `var(--c-h, ${VAR['c-h']})`, O = `var(--c-o, ${VAR['c-o']})`, o = [];
    const linea = (l, extra) => `<polyline points="${pts(l)}" fill="none" ${extra}/>`;
    for (const s of p.siluetas) o.push(linea(s, 'class="kit-escenario" data-prueba="1" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.3"'));
    o.push(linea(p.aro, 'stroke="currentColor" stroke-opacity="0.35" stroke-width="1"'), linea(p.inicial, 'class="kit-inicial" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4"'), linea(p.final, 'class="kit-final" stroke="currentColor" stroke-width="2.4"'));
    if (d.ga) {
      o.push(linea(p.sube, d.cinta.real ? `stroke="${O}" stroke-width="2.4"` : 'stroke="currentColor" stroke-opacity="0.6" stroke-width="1"'), linea(p.cinta, `class="kit-cinta" stroke="${H}" stroke-width="3"`));
      const b = p.cinta[p.cinta.length - 1], a = p.cinta[p.cinta.length - 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L;
      o.push(`<polygon points="${pts([[b[0] + x * 5, b[1] + y * 5], [b[0] - x * 5 - y * 5, b[1] - y * 5 + x * 5], [b[0] - x * 5 + y * 5, b[1] - y * 5 - x * 5]])}" fill="${H}"/>`);
    }
    o.push(`<text x="10" y="20" fill="${H}" font-size="14" font-weight="700">${esc(d.rotulo)}</text>`);
    if (d.rotuloSube) o.push(`<text x="10" y="38" fill="${O}" font-size="13" font-weight="700">${esc(d.rotuloSube)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.W} ${p.H}" width="${p.W}" height="${p.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${o.join('')}</svg>`;
  }
  // La escena se arma de nuevo solo si cambia el caso o el giro pedido; el tiempo y la vista solo mueven.
  const forma = d => JSON.stringify([d.caso, d.g]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => JSON.stringify([d.caso, d.mira]),
    distancia: d => d.distancia,
    construir(T, grupo, d, e, h) {
      // Las líneas van sobre muros y pisos claros también en tema oscuro: ahí siguen en tinta oscura. Las del tornillo
      // quedan sobre el fondo de la tarjeta y toman la tinta del tema.
      const tinta = d.caso === 'tornillo' ? h.varCss('--ink', '#2d2340') : '#2d2340', CH = h.varCss('--c-h', VAR['c-h']), CO = h.varCss('--c-o', VAR['c-o']);
      const k = d.escala, c = d.cinta, S = h.SEG, mat = (col, o) => h.material(col, o);
      const marco = new T.Group(), gira = new T.Group(), cen = d.centro;
      marco.scale.set(k, k, k); marco.position.set(-cen[0] * k, -cen[1] * k, -cen[2] * k);
      if (d.caso === 'reloj') marco.rotation.x = Math.PI / 2;
      grupo.add(marco); marco.add(gira);
      const pon = (geo, col, pos, donde, o) => { const m = new T.Mesh(geo, mat(col, o)); if (pos) m.position.set(...pos); (donde || marco).add(m); return m; };
      const cil = (r1, r2, alto, col, pos, donde, seg) => pon(new T.CylinderGeometry(r1, r2, alto, seg || S), col, pos, donde);
      const caja = (tam, col, pos, donde) => pon(new T.BoxGeometry(...tam), col, pos, donde);
      const bola = (r, col, pos, donde) => pon(new T.SphereGeometry(r, S, Math.max(8, S / 2)), col, pos, donde);
      // Barra de a hasta b (marco propio).
      const barra = (a, b, r, col, donde) => { const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), m = cil(r, r, v.length(), col, null, donde, 10); m.position.copy(A).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return m; };
      const lineas = (pares, col) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pares.map(p => new T.Vector3(...p))), new T.LineBasicMaterial({ color: new T.Color(col) })); marco.add(l); return l; };
      const pol = (r, a, y) => [r * Math.cos(rad(a)), y, -r * Math.sin(rad(a))];
      // Copias de una misma caja, en una sola malla.
      const copias = (geo, col, lugares) => { const m = new T.InstancedMesh(geo, mat(col), lugares.length), o = new T.Object3D(); lugares.forEach((l, i) => { o.position.set(...l.en); o.rotation.set(l.rx || 0, l.ry || 0, l.rz || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); marco.add(m); return m; };
      let agua = null, hora = null;

      if (d.caso === 'escalera') {
        // Peldaños: cuñas de 30° en una sola malla. Llegan hasta donde sube la persona (nada le tapa la cabeza) y siguen hacia abajo.
        const de = Math.min(0, d.g) / 30 - 8, a = Math.max(0, d.g) / 30, v = [];
        for (let i = Math.ceil(de); i <= a; i++) {
          const y1 = i * c.paso / 12, y0 = y1 - 0.07, m = i * 30, p = (r, s, y) => pol(r, m + s, y);
          const A = [p(0.1, -14.5, y1), p(1.38, -14.5, y1), p(1.42, 0, y1), p(1.38, 14.5, y1), p(0.1, 14.5, y1)], B = [p(0.1, -14.5, y0), p(1.38, -14.5, y0), p(1.42, 0, y0), p(1.38, 14.5, y0), p(0.1, 14.5, y0)];
          for (let j = 1; j < 4; j++) { v.push(A[0], A[j], A[j + 1]); v.push(B[0], B[j + 1], B[j]); }
          for (let j = 0; j < 5; j++) { const q = (j + 1) % 5; v.push(A[j], B[j], B[q], A[j], B[q], A[q]); }
        }
        const geo = new T.BufferGeometry().setFromPoints(v.map(p => new T.Vector3(...p))); geo.computeVertexNormals();
        pon(geo, OBJ.piedra, null, marco, { side: T.DoubleSide });
        const abajo = de * c.paso / 12 - 0.1, arriba = Math.max(0, d.altoFinal) + 1.1;
        cil(0.11, 0.11, arriba - abajo, OBJ.poste, [0, (arriba + abajo) / 2, 0]); bola(0.17, OBJ.bronce, [0, arriba, 0]);
        // La torre: solo se ve su cara de adentro, así que nunca tapa la escalera. Hiladas de piedra y ventanas.
        const alto = arriba - abajo + 0.6, medio = (arriba + abajo) / 2 + 0.2;
        pon(new T.CylinderGeometry(2.25, 2.25, alto, 40, 1, true), OBJ.muro, [0, medio, 0], marco, { side: T.BackSide });
        cil(2.25, 2.25, 0.08, OBJ.piedraOsc, [0, abajo, 0]);
        for (let i = 0; i < 6; i++) {
          const y = abajo + 1.4 + (alto - 2.2) * i / 6, w = i * 100 + 60, g = new T.Group();
          pon(new T.PlaneGeometry(0.62, 1.02), OBJ.blanco, [0, 0, 0], g); pon(new T.PlaneGeometry(0.46, 0.86), OBJ.cielo, [0, 0, 0.02], g);
          g.position.set(...pol(2.15, w, y)); g.rotation.y = rad(w) - Math.PI / 2; marco.add(g);
        }
        // La persona, de frente hacia donde sube (sentido antihorario), con mochila.
        const q = new T.Group(); q.position.set(0.85, 0, 0); gira.add(q);
        const mira = d.g < 0 ? 1 : -1;
        cil(0.075, 0.065, 0.78, OBJ.pantalon, [-0.09, 0.4, 0.08 * mira], q, 10); cil(0.075, 0.065, 0.62, OBJ.pantalon, [0.09, 0.5, 0.14 * mira], q, 10);
        const t = cil(0.2, 0.15, 0.58, OBJ.polo, [0, 1.06, 0], q); t.scale.z = 0.75;
        bola(0.125, OBJ.piel, [0, 1.5, 0], q); bola(0.13, OBJ.pelo, [0, 1.54, -0.035 * mira], q);
        caja([0.27, 0.4, 0.16], OBJ.pollera2, [0, 1.1, -0.21 * mira], q);
        barra([0.2, 1.28, 0], [0.3, 0.95, 0.2 * mira], 0.045, OBJ.piel, q); barra([-0.2, 1.28, 0], [-0.28, 0.92, 0.1 * mira], 0.045, OBJ.piel, q);
      } else if (d.caso === 'tornillo') {
        // Bloque cortado por la mitad: se ve la parte del tornillo que está dentro. Abajo, el banco de taller.
        caja([76, 30, 30], OBJ.madera, [0, -15, -15.2]); caja([92, 4, 62], OBJ.banco, [0, -32, -4]);
        const veta = []; for (const y of [-5, -11, -18, -25]) for (let x = -38; x < 38; x += 4) veta.push([x, y + Math.sin(x / 9 + y) * 1.2, -0.1], [x + 4, y + Math.sin((x + 4) / 9 + y) * 1.2, -0.1]);
        lineas(veta, OBJ.maderaOsc);
        cil(3.1, 3.1, 34, OBJ.acero, [0, -7, 0], gira); const pu = cil(3.1, 0.2, 6, OBJ.acero, [0, -27, 0], gira);
        pu.userData.punta = true;
        const ros = []; for (let a = 0; a <= 360 * 7.5; a += 24) ros.push(new T.Vector3(...pol(3.5, a, -27 + a * c.paso / 360)));
        pon(new T.TubeGeometry(new T.CatmullRomCurve3(ros), 200, 0.75, 5), OBJ.aceroOsc, null, gira);
        cil(8.5, 8.5, 6, OBJ.acero, [0, 13, 0], gira, 6); cil(10.5, 10.5, 1.2, OBJ.aceroOsc, [0, 9.4, 0], gira);
        // La llave: abraza la cabeza y su mango es el lado final.
        const ll = pon(new T.TorusGeometry(10.6, 2, 8, S), OBJ.aceroOsc, [0, 13, 0], gira); ll.rotation.x = Math.PI / 2;
        caja([20, 2.6, 5], OBJ.aceroOsc, [21, 13, 0], gira); 
        // Viruta y un lápiz de carpintero, en primer plano.
        const lap = cil(1.3, 1.3, 34, OBJ.pollera2, [16, -28.6, 17], marco, 6); lap.rotation.z = Math.PI / 2; lap.rotation.y = 0.35;
      } else if (d.caso === 'danza') {
        // La plaza: losas en anillos y, al fondo, un muro bajo de adobe con banderines (solo se ve su cara de adentro).
        cil(1.75, 1.75, 0.06, OBJ.piedra, [0, -0.03, 0], marco, 48);
        const j = []; for (const r of [0.6, 1.1, 1.6]) for (let a = 0; a < 360; a += 10) j.push(pol(r, a, 0.004), pol(r, a + 10, 0.004));
        for (let a = 0; a < 360; a += 30) j.push(pol(0.6, a, 0.004), pol(1.6, a, 0.004));
        lineas(j, OBJ.piedraOsc);
        pon(new T.CylinderGeometry(1.75, 1.75, 0.62, 48, 1, true), OBJ.muro, [0, 0.31, 0], marco, { side: T.BackSide });
        // Pollera, fustán, blusa, trenzas, montera y un pañuelo en la mano que marca el lado final.
        const falda = (p, col) => pon(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), S), col, null, gira, { side: T.DoubleSide });
        falda([[0.6, 0.4], [0.46, 0.52], [0.26, 0.74], [0.13, 1]], OBJ.pollera); falda([[0.56, 0.33], [0.44, 0.45], [0.2, 0.7]], OBJ.blanco);
        const fr = pon(new T.TorusGeometry(0.53, 0.018, 6, S), OBJ.pollera2, [0, 0.46, 0], gira); fr.rotation.x = Math.PI / 2;
        cil(0.045, 0.035, 0.42, OBJ.piel, [-0.08, 0.24, 0], gira, 10); cil(0.045, 0.035, 0.42, OBJ.piel, [0.08, 0.24, 0], gira, 10);
        caja([0.08, 0.05, 0.17], OBJ.pelo, [-0.08, 0.03, 0.03], gira); caja([0.08, 0.05, 0.17], OBJ.pelo, [0.08, 0.03, 0.03], gira);
        const t = cil(0.17, 0.12, 0.33, OBJ.chaleco, [0, 1.14, 0], gira); t.scale.z = 0.72;
        bola(0.11, OBJ.piel, [0, 1.43, 0], gira); bola(0.114, OBJ.pelo, [0, 1.45, -0.025], gira);
        cil(0.21, 0.24, 0.035, OBJ.pelo, [0, 1.53, 0], gira); cil(0.1, 0.12, 0.08, OBJ.pollera2, [0, 1.58, 0], gira);
        barra([-0.06, 1.4, -0.1], [-0.08, 1.05, -0.13], 0.022, OBJ.pelo, gira); barra([0.06, 1.4, -0.1], [0.08, 1.05, -0.13], 0.022, OBJ.pelo, gira);
        barra([0.15, 1.25, 0], [0.62, 1.42, 0], 0.036, OBJ.blanco, gira); barra([-0.15, 1.25, 0], [-0.55, 1.12, 0], 0.036, OBJ.blanco, gira);
        bola(0.045, OBJ.piel, [0.65, 1.43, 0], gira); bola(0.045, OBJ.piel, [-0.58, 1.11, 0], gira);
        const pa = pon(new T.ConeGeometry(0.13, 0.27, 4), OBJ.blanco, [0.75, 1.33, 0], gira); pa.scale.z = 0.35;
      } else if (d.caso === 'cano') {
        // Pared de losetas (solo de frente), cuerpo de bronce, pico, chorro y un lavadero con agua.
        pon(new T.PlaneGeometry(22, 17), OBJ.loseta, [0, -0.5, -7.5], marco, { emissive: new T.Color(OBJ.loseta), emissiveIntensity: 0.3 });
        const j = []; for (let x = -11; x <= 11; x += 4.4) j.push([x, -9, -7.45], [x, 8, -7.45]); for (let y = -9; y <= 8; y += 4.25) j.push([-11, y, -7.45], [11, y, -7.45]);
        lineas(j, OBJ.piedraOsc);
        barra([0, -0.6, -7.5], [0, -0.6, 4.2], 0.85, OBJ.bronce); cil(1.6, 1.6, 0.4, OBJ.bronce, [0, -0.6, -7.2]).rotation.x = Math.PI / 2;
        cil(1.25, 1.45, 3, OBJ.bronce, [0, 0.4, 0]); bola(0.86, OBJ.bronce, [0, -0.6, 4.2]); cil(0.85, 0.75, 1.8, OBJ.bronce, [0, -1.5, 4.2]);
        caja([13, 0.6, 9.4], OBJ.piedraOsc, [0, -8.7, 1.5]);
        for (const [tam, pos] of [[[13, 2.4, 0.6], [0, -7.4, 6]], [[13, 2.4, 0.6], [0, -7.4, -3]], [[0.6, 2.4, 9.4], [-6.3, -7.4, 1.5]], [[0.6, 2.4, 9.4], [6.3, -7.4, 1.5]]]) caja(tam, OBJ.piedra, pos);
        caja([12, 0.3, 8.6], OBJ.agua, [0, -7.2, 1.5]);
        agua = cil(1, 1, 1, OBJ.agua, [0, -4.8, 4.2]);
        // La manija: vástago, cubo y cuatro brazos; el brazo del lado final lleva la perilla oscura.
        cil(0.42, 0.42, 3, OBJ.aceroOsc, [0, 2.8, 0], gira); cil(0.95, 0.95, 1, OBJ.acero, [0, 4, 0], gira);
        barra([-3.7, 4, 0], [3.7, 4, 0], 0.4, OBJ.acero, gira); barra([0, 4, -3.7], [0, 4, 3.7], 0.4, OBJ.acero, gira);
        bola(0.75, OBJ.aceroOsc, [3.9, 4, 0], gira); for (const p of [[-3.9, 4, 0], [0, 4, 3.9], [0, 4, -3.9]]) bola(0.62, OBJ.acero, p, gira);
      } else {
        // Reloj de pared: el marco está acostado, así que y sale de la pared hacia el alumno.
        const w = pon(new T.PlaneGeometry(50, 44), OBJ.pared, [0, -2.2, 0], marco, { emissive: new T.Color(OBJ.pared), emissiveIntensity: 0.3 }); w.rotation.x = -Math.PI / 2;
        const z = pon(new T.PlaneGeometry(50, 5), OBJ.madera, [0, -2.1, 19.5]); z.rotation.x = -Math.PI / 2;
        cil(14.2, 14.2, 2, OBJ.esfera, [0, -1.1, 0], marco, 48).material.emissive = new T.Color('#6b675e');
        const aro = pon(new T.TorusGeometry(14.3, 0.8, 10, 48), OBJ.aro, [0, -0.6, 0]); aro.rotation.x = Math.PI / 2;
        const m = (r, L, an, lista) => copias(new T.BoxGeometry(L, 0.2, an), OBJ.aro, lista.map(a => ({ en: pol(r, a, 0), ry: rad(a) })));
        m(12.1, 2, 0.7, Array.from({ length: 12 }, (_, i) => i * 30)); m(12.8, 0.7, 0.22, Array.from({ length: 60 }, (_, i) => i * 6).filter(a => a % 30));
        hora = new T.Group(); caja([8.4, 0.35, 1], OBJ.aro, [3.2, 0.5, 0], hora); marco.add(hora);
        caja([14, 0.35, 0.62], OBJ.aceroOsc, [5.4, 1, 0], gira); cil(0.8, 0.8, 1.4, OBJ.bronce, [0, 0.7, 0]);
      }

      // ---------- Lo que se mide: nivel de partida, lado inicial, lado final, cinta y altura ----------
      const u = 1 / k, lado = (r, donde, y) => barra([0, y, 0], [c.r, y, 0], r * u, tinta, donde);
      const nivel = pon(new T.TorusGeometry(c.r, 0.009 * u, 6, 64), tinta, [0, c.h0, 0], marco, { transparent: true, opacity: 0.55 }); nivel.rotation.x = Math.PI / 2;
      lineas(Array.from({ length: 22 }, (_, i) => [c.r * i / 21, c.h0, 0]), tinta).rotation.y = rad(d.inicio);
      const ini = new T.Group(); ini.rotation.y = rad(d.inicio); marco.add(ini); pon(new T.SphereGeometry(0.05 * u, 12, 8), tinta, [c.r, c.h0, 0], ini);
      lado(0.02, gira, c.h0);
      const N = Math.max(2, Math.ceil(Math.abs(d.g) / 5)); let cinta = null, punta = null;
      const brazo = new T.Group(); marco.add(brazo);
      if (d.g) {
        const camino = Array.from({ length: Math.max(4, Math.ceil(Math.abs(d.g) / 15)) + 1 }, (_, i, l) => { const a = d.g * i / (Math.max(4, Math.ceil(Math.abs(d.g) / 15))); return new T.Vector3(...pol(c.r, a + d.inicio, c.h0 + G().alturaCinta(d.caso, a))); });
        cinta = pon(new T.TubeGeometry(new T.CatmullRomCurve3(camino), N, 0.042 * u, 8), CH);
        punta = pon(new T.ConeGeometry(0.11 * u, 0.26 * u, 16), CH, [c.r, 0, 0], brazo); punta.rotation.x = d.g > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
      const alza = pon(new T.CylinderGeometry(1, 1, 1, 10), c.real ? CO : tinta, [c.r, 0, 0], brazo); const ra = (c.real ? 0.032 : 0.012) * u;
      const E = (r, a, y) => new T.Vector3(...G().punto(d, r, a, y));
      const eI = h.etiqueta(E(c.r, 0, c.h0), 'lado inicial');
      const eT = h.etiqueta(E(c.r, 0, c.h0), d.rotulo, { color: 'c-h' }), eS = d.rotuloSube ? h.etiqueta(E(c.r, 0, c.h0), d.rotuloSube, { color: 'c-o' }) : null;
      gira.userData.texto = d.alt;
      grupo.userData.vivos = { gira, brazo, cinta, punta, alza, ra, N, eI, eT, eS, agua, hora, E, llego: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [gira], aria: alt(d) };
    },
    tocar: o => { while (o) { if (o.userData && o.userData.texto) return o.userData.texto; o = o.parent; } return ''; },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const c = d.cinta, w = rad(d.ga + d.inicio), y = c.h0 + d.alto;
      q.gira.rotation.y = w; q.gira.position.y = d.altoObjeto; q.brazo.rotation.y = w;
      if (q.cinta) q.cinta.geometry.setDrawRange(0, Math.round(q.N * d.p) * 8 * 6);
      if (q.punta) { q.punta.visible = d.p > 0; q.punta.position.y = y; }
      const L = Math.abs(d.alto); q.alza.visible = L > 1e-6;
      if (L > 1e-6) { q.alza.position.y = c.h0 + d.alto / 2; q.alza.scale.set(q.ra, L, q.ra); }
      if (q.agua) { const r = 0.62 * Math.sqrt(Math.max(0, d.abierto) / 4); q.agua.visible = r > 1e-3; if (q.agua.visible) q.agua.scale.set(r, 4.8, r); }
      if (q.hora) q.hora.rotation.y = rad(-210 + d.horario);
      const dy = 0.3 / d.escala;
      // Rótulos: arriba de la punta y debajo del lado inicial (al revés si baja); por el eje (y en el reloj), afuera de la cinta y a los lados,
      // para que no se encimen cuando los dos lados quedan cerca. Por el eje la altura no se ve: su rótulo se oculta. En el tornillo
      // va fijo sobre la madera, donde la llave nunca lo tapa.
      const eje = d.mira === 'eje', plano2 = eje || d.caso === 'reloj', s = d.g < 0 ? -1 : 1;
      if (plano2) { h.moverEtiqueta(q.eI, q.E(c.r * 1.14, -16 * s, eje ? Math.max(y, c.h0) : c.h0)); h.moverEtiqueta(q.eT, q.E(c.r * 1.14, d.ga + 16 * s, y), d.rotulo); }
      else {
        h.moverEtiqueta(q.eI, d.caso === 'danza' ? q.E(c.r * 1.12, -20, c.h0 + 0.04) : q.E(c.r * 0.92, 0, c.h0 + (d.alto >= 0 ? -0.36 : d.caso === 'tornillo' ? -0.62 : 0.3) / d.escala));
        h.moverEtiqueta(q.eT, q.E(c.r, d.ga, d.caso === 'tornillo' ? Math.max(y, c.h0) + dy : y + (d.alto < 0 ? -1.2 * dy : dy)), d.rotulo);
      }
      if (q.eS) { q.eS.style.visibility = eje ? 'hidden' : ''; h.moverEtiqueta(q.eS, d.caso === 'tornillo' ? q.E(21, -4, -12) : q.E(c.r * 0.72, d.ga, c.h0 + d.alto / 2), d.rotuloSube); }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-giro-3d', dibujar, alt, montar, plano, girar, forma, OBJ, VAR, SPEC };
});
