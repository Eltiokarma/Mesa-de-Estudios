/*
 * Pieza «trig-solucion-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): un plano corta una espiral de radio 1 y cada
 * corte es una solución de la ecuación. Cuatro objetos: un resorte acostado y el agua (sen x = u), un tobogán que atraviesa
 * una pared (cos x = u), una escalera de caracol con una lámina de luz que pasa por su poste (tan x = u) y el hilo de un
 * carrete que da dos vueltas por cada una de la manivela (sen 2x = u). Por el eje se ven las direcciones; de costado, todas
 * las vueltas. No calcula (regla 1): cortes, puntos y rótulos salen de nucleo/soluciones3d.js.
 *
 * datos = los de Soluciones3D.escena(...).datos. Una unidad de la escena es el radio de la espiral.
 *
 * Colores (regla de la unidad): x, el tramo del intervalo y sus soluciones, carmín (c-h); u y su plano, naranja (c-o) con
 * seno y tangente y turquesa (c-i) con coseno; el resto, en tinta y tonos de objeto. Objetos de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? () => require('../../soluciones3d.js') : () => root.Soluciones3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, S) {
  'use strict';
  const PI = Math.PI, rad = g => g * PI / 180;
  const VAR = { 'c-h': '#c02a5c', 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = {
    acero: '#a3adb6', aceroOsc: '#5a4f56', vidrio: '#dcebf2', agua: '#58a4dc', madera: '#cfa873', maderaOsc: '#5e4638', pasto: '#a9c48a', arbol: '#7ea86a',
    tobogan: '#ecc94b', poste: '#5a4d58', piedra: '#cfc8be', piso: '#e4d8c8', luz: '#fff2c4', hilo: '#f3ead6', piel: '#c99a78', pelo: '#2b2422', polo: '#5f8fc4', pantalon: '#3b4a63',
    fuera: '#8f8a92',
  };
  const NOCHE = { aceroOsc: '#b3adb8', poste: '#aaa3ae', maderaOsc: '#b59a86' };
  const colorU = d => (d.fn === 'cos' ? 'c-i' : 'c-o');
  const alt = d => d.alt || 'Una espiral cortada por un plano: cada corte es una solución.';
  const TOPE = 1.75, LARGO = 2.15;                         // dónde va la medida de u en los ejes parados; medio largo del plano
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alfa = d => Math.atan(d.u) * 180 / PI;             // la inclinación del plano que pasa por el poste, vista desde arriba
  function vistaDe(d) {
    if (d.eje === 'x') return { eje: { giro: 90, inclinacion: 0 }, lado: { giro: 0, inclinacion: 3 }, libre: { giro: 38, inclinacion: 20 } }[d.mira];
    // De costado, la pared se ve de canto; la lámina de la escalera, de frente (de canto quedaría escondida tras el poste).
    return { eje: { giro: 0, inclinacion: 90 }, lado: { giro: d.fn === 'tan' ? -alfa(d) : 0, inclinacion: 3 }, libre: { giro: d.fn === 'tan' ? -8 : -28, inclinacion: 24 } }[d.mira];   // con −8, la lámina queda a 35° o más de verse de canto con los cinco valores de u
  }
  const distancia = d => (d.eje === 'x' ? { eje: 9, lado: 8.6, libre: 9.8 } : { eje: 9.6, lado: 8.6, libre: 9.8 })[d.mira];

  // Las cuatro esquinas del plano y la medida de u (de, a), en la escena.
  function plano3(d) {
    if (d.fn === 'sen') return { esquinas: [[-LARGO, d.u, 1.5], [LARGO, d.u, 1.5], [LARGO, d.u, -1.5], [-LARGO, d.u, -1.5]], mide: [[-LARGO, 0, 0], [-LARGO, d.u, 0]] };
    if (d.fn === 'cos') return { esquinas: [[d.u, -1.5, 1.6], [d.u, TOPE + 0.2, 1.6], [d.u, TOPE + 0.2, -1.6], [d.u, -1.5, -1.6]], mide: [[0, TOPE, 0], [d.u, TOPE, 0]] };
    const L = LARGO / Math.hypot(1, d.u), e = (s, y) => [s * L, y, -s * L * d.u];
    return { esquinas: [e(-1, -1.5), e(1, -1.5), e(1, TOPE), e(-1, TOPE)], uno: [[0, TOPE, 0], [1, TOPE, 0]], mide: [[1, TOPE, 0], [1, TOPE, -d.u]] };
  }
  // Los rótulos y dónde van. Los de los cortes, afuera de la espiral, en su misma dirección.
  function rotulos(d) {
    const p = plano3(d), P = (x, r, sube) => { const q = S().punto(d.caso, x, r); return [q[0], q[1] + (sube || 0), q[2]]; }, arriba = d.mira === 'eje' ? 0 : 0.2;
    const m = p.mide, med = m[0].map((c, i) => (c + m[1][i]) / 2), corr = d.fn === 'sen' ? [-0.12, 0, 0.42] : d.fn === 'cos' ? [0, 0.26, 0] : [0.38, 0.08, 0];
    const out = [{ id: 'u', texto: `u = ${d.uTxt}`, color: colorU(d), en: med.map((c, i) => c + corr[i]) }];
    if (p.uno) out.push({ id: 'uno', texto: '1', en: [0.5, TOPE + 0.2, 0] });
    const cerca = x => d.cortes.some(c => c.dentro && Math.abs(c.x - x) * d.m < 40);
    out.push({ id: 'cero', texto: '0°', en: P(0, 1.3), oculto: cerca(0) }, { id: 'b', texto: 'b', color: 'c-h', en: P(d.b, 1.3), oculto: cerca(d.b) });
    for (const c of d.cortes) out.push({ id: `x${c.x}`, texto: c.texto, color: 'c-h', en: P(c.x, 1.32, arriba), oculto: !c.dentro });
    return out;
  }
  // Acomoda rótulos (centro x, y; ancho w, alto h) para que no se pisen ni tapen los puntos: cada uno prueba lugares cada vez
  // más lejanos del suyo y se queda en el primero libre. Devuelve los centros nuevos.
  const PRUEBAS = [[0, 0]].concat(...[1, 1.6, 2.3, 3.1, 4].map(k => [[0, -k], [0, k], [k, 0], [-k, 0], [k * 0.7, -k * 0.7], [-k * 0.7, -k * 0.7], [k * 0.7, k * 0.7], [-k * 0.7, k * 0.7]]));
  function acomodar(cajas, puntos, W, H) {
    const puestos = [];
    for (const c of cajas) {
      let mejor = null, menos = Infinity;
      for (const [i, j] of PRUEBAS) {
        const x = Math.max(c.w / 2 + 2, Math.min(W - c.w / 2 - 2, c.x + i * (c.w * 0.6 + 6))), y = Math.max(c.h / 2 + 2, Math.min(H - c.h / 2 - 2, c.y + j * (c.h * 0.6 + 5)));
        const pisa = puestos.reduce((s, q) => s + (Math.abs(q.x - x) < (q.w + c.w) / 2 + 2 && Math.abs(q.y - y) < (q.h + c.h) / 2 + 1 ? 10 : 0), 0)
          + (puntos || []).reduce((s, q) => s + (Math.abs(q[0] - x) < c.w / 2 + 5 && Math.abs(q[1] - y) < c.h / 2 + 5 ? 1 : 0), 0);
        if (pisa < menos) { menos = pisa; mejor = { x, y, w: c.w, h: c.h }; }
        if (!pisa) break;
      }
      puestos.push(mejor);
    }
    return puestos.map(q => [q.x, q.y]);
  }

  // La rayita que une un rótulo con su corte, desde el borde del rótulo: así se sabe de quién es aunque se haya corrido.
  function guia(x, y, w, h, p) {
    const dx = p[0] - x, dy = p[1] - y, L = Math.hypot(dx, dy); if (!L) return { desde: 0, largo: 0, giro: 0 };
    const desde = Math.min(dx ? (w / 2) * L / Math.abs(dx) : Infinity, dy ? (h / 2) * L / Math.abs(dy) : Infinity);
    return { desde, largo: Math.max(0, L - desde), giro: Math.atan2(dy, dx) };
  }
  function guiar(q, caja, x, y, p) {
    if (!q.raya) {                                         // va debajo de todos los rótulos, para no tachar ninguno
      q.raya = document.createElement('i');
      q.raya.style.cssText = 'position:absolute;left:0;top:0;height:1.5px;background:var(--c-h);transform-origin:0 0;pointer-events:none';
      q.el.parentNode.insertBefore(q.raya, q.el.parentNode.firstChild);
    }
    const g = guia(x, y, caja.w, caja.h, p);
    q.raya.style.width = `${g.largo.toFixed(1)}px`; q.raya.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${g.giro.toFixed(3)}rad) translateX(${g.desde.toFixed(1)}px)`;
  }

  // ---------- Respaldo plano: el plano, la espiral, su tramo y los cortes ----------
  const n1 = x => Math.round(x * 10) / 10, pts = l => l.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const W = 320, H = 280, E = 58, v = vistaDe(d), p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 + 8 - q[1] * E]; };
    const cH = `var(--c-h, ${VAR['c-h']})`, cU = `var(--${colorU(d)}, ${VAR[colorU(d)]})`, p = plano3(d), T = S().HASTA;
    const hilo = hasta => Array.from({ length: Math.max(2, Math.ceil(hasta * d.m / 8)) + 1 }, (_, i, l) => p2(S().punto(d.caso, hasta * i / (Math.max(2, Math.ceil(hasta * d.m / 8))))));
    const linea = (l, extra) => `<polyline points="${pts(l)}" fill="none" ${extra}/>`;
    const eje = d.eje === 'x' ? [[-LARGO, 0, 0], [LARGO, 0, 0]] : [[0, -1.5, 0], [0, TOPE, 0]], o = [];
    o.push(`<polygon class="kit-plano" points="${pts(p.esquinas.map(p2))}" fill="${cU}" fill-opacity="0.16" stroke="${cU}" stroke-width="1.4"/>`);
    o.push(linea(eje.map(p2), 'stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6"'));
    o.push(linea(hilo(T), 'class="kit-escenario" data-prueba="1" stroke="currentColor" stroke-opacity="0.4" stroke-width="3"'), linea(hilo(d.b), `class="kit-tramo" stroke="${cH}" stroke-width="3"`));
    if (p.uno) o.push(linea(p.uno.map(p2), 'stroke="currentColor" stroke-width="2"'));
    o.push(linea(p.mide.map(p2), `stroke="${cU}" stroke-width="3"`));
    const puntos = d.cortes.map(c => p2(S().punto(d.caso, c.x)));
    d.cortes.forEach((c, i) => o.push(`<circle class="${c.dentro ? 'kit-corte' : 'kit-fuera'}" cx="${n1(puntos[i][0])}" cy="${n1(puntos[i][1])}" r="${c.dentro ? 5 : 3.5}" fill="${c.dentro ? cH : OBJ.fuera}"/>`));
    const rs = rotulos(d).filter(r => !r.oculto), corte = r => d.cortes.findIndex(c => `x${c.x}` === r.id), cajas = rs.map(r => { const q = p2(r.en); return { x: q[0], y: q[1], w: r.texto.length * 7 + 2, h: 14 }; });
    acomodar(cajas, puntos, W, H).forEach(([x, y], i) => {
      const k = corte(rs[i]), g = k < 0 ? null : guia(x, y, cajas[i].w, cajas[i].h, puntos[k]), en = L => [x + L * Math.cos(g.giro), y + L * Math.sin(g.giro)];
      if (g && g.largo > 6) o.push(linea([en(g.desde), en(g.desde + g.largo)], `stroke="${cH}" stroke-width="1"`));
      o.push(`<text x="${n1(x)}" y="${n1(y + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${rs[i].color ? `var(--${rs[i].color}, ${VAR[rs[i].color]})` : 'currentColor'}">${esc(rs[i].texto)}</text>`);
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${o.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, d.uTxt, d.mira]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => JSON.stringify([d.caso, d.mira, d.fn === 'tan' && d.mira === 'lado' ? d.uTxt : '']),
    distancia,
    construir(T, grupo, d, e, h) {
      // En tema oscuro, los postes y las maderas oscuras se aclaran para no perderse en el fondo.
      const OB = h.oscuro() ? Object.assign({}, OBJ, NOCHE) : OBJ;
      const seg = h.SEG, tinta = h.varCss('--ink', '#2d2340'), CH = h.varCss('--c-h', VAR['c-h']), cu = colorU(d), CU = h.varCss(`--${cu}`, VAR[cu]);
      const V = p => new T.Vector3(...p), P = (x, r) => S().punto(d.caso, x, r), total = S().HASTA;
      const pon = (geo, col, pos, donde, o) => { const m = new T.Mesh(geo, h.material(col, o)); if (pos) m.position.set(...pos); (donde || grupo).add(m); return m; };
      const cil = (r1, r2, alto, col, pos, donde, s) => pon(new T.CylinderGeometry(r1, r2, alto, s || seg), col, pos, donde);
      const caja = (tam, col, pos, donde, o) => pon(new T.BoxGeometry(...tam), col, pos, donde, o);
      const bola = (r, col, pos, donde) => pon(new T.SphereGeometry(r, 16, 10), col, pos, donde);
      const barra = (a, b, r, col, donde) => { const m = h.barra(V(a), V(b), r, col); (donde || grupo).add(m); return m; };
      const nada = m => { m.raycast = () => {}; return m; };                           // no atenúa rótulos
      const vidrio = (geo, col, op, pos, orden) => { const m = pon(geo, col, pos, grupo, { transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }); m.renderOrder = orden || 2; return nada(m); };
      const copias = (geo, col, lugares) => { const m = new T.InstancedMesh(geo, h.material(col), lugares.length), o = new T.Object3D(); lugares.forEach((l, i) => { o.position.set(...l.en); o.rotation.set(l.rx || 0, l.ry || 0, l.rz || 0); o.scale.set(...(l.s || [1, 1, 1])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); grupo.add(m); return m; };
      const espiral = (r, col) => {
        const n = 180 * d.m, camino = Array.from({ length: 48 * d.m + 1 }, (_, i) => V(P(total * i / (48 * d.m))));
        const m = nada(pon(new T.TubeGeometry(new T.CatmullRomCurve3(camino), n, r, 6), col)); m.userData.porCuadro = 6 * 6; m.userData.n = n; return m;
      };
      const ph = plano3(d), viajero = new T.Group(); grupo.add(viajero);
      let manivela = null;

      if (d.caso === 'resorte') {
        // Una pecera sobre una mesa: el agua llega hasta la altura u. Una varilla sostiene el resorte por sus dos puntas.
        caja([5.3, 0.14, 3.7], OB.madera, [0, -1.6, 0]);
        const alto = 3.45, base = -1.5;
        vidrio(new T.BoxGeometry(2 * LARGO, alto, 3), OB.vidrio, 0.12, [0, base + alto / 2, 0], 1);
        const l = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2 * LARGO, alto, 3)), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.55 })); l.position.y = base + alto / 2; grupo.add(l);
        const w = d.u - base; vidrio(new T.BoxGeometry(2 * LARGO - 0.02, w, 2.98), OB.agua, 0.26, [0, base + w / 2, 0], 3);
        nada(espiral(0.05, OB.acero)); nada(barra([-LARGO, 0, 0], [LARGO, 0, 0], 0.022, OB.aceroOsc));
        for (const x of [0, total]) nada(barra([S().avance(d.caso, x), 0, 0], P(x), 0.03, OB.aceroOsc));
        // Lo que lo recorre: una cuenta blanca ensartada en el alambre.
        bola(0.095, '#ffffff', [0, 0, 0], viajero);
      } else if (d.caso === 'carrete') {
        // Carrete transparente sobre dos parantes; la polea grande de la manivela mueve la chica del carrete con una faja.
        caja([5.3, 0.14, 3.9], OB.madera, [0, -1.6, 0]);
        const tubo = vidrio(new T.CylinderGeometry(0.94, 0.94, 3.6, 32, 1, true), OB.vidrio, 0.3, [0, 0, 0], 1); tubo.rotation.z = PI / 2;
        for (const s of [-1, 1]) { const a = pon(new T.TorusGeometry(1.14, 0.06, 8, 40), OB.maderaOsc, [s * 1.84, 0, 0]); a.rotation.y = PI / 2; nada(a); nada(caja([0.09, 1.6, 0.16], OB.maderaOsc, [s * 2, -0.78, 0])); }
        nada(barra([-LARGO, 0, 0], [2.3, 0, 0], 0.03, OB.aceroOsc)); nada(espiral(0.05, OB.hilo));
        const xe = 2.3, cz = 0.75, cy = -0.85, chica = cil(0.27, 0.27, 0.12, OB.maderaOsc, [xe, 0, 0]); chica.rotation.z = PI / 2;
        manivela = new T.Group(); manivela.position.set(xe, cy, cz); grupo.add(manivela);
        const gr = cil(0.54, 0.54, 0.12, OB.maderaOsc, null, manivela); gr.rotation.z = PI / 2;
        barra([0.1, 0, 0], [0.1, 0, 0.46], 0.045, OB.acero, manivela); barra([0.1, 0, 0.46], [0.42, 0, 0.46], 0.06, OB.tobogan, manivela);
        // La faja: las dos tangentes exteriores a las poleas de radios 0,27 y 0,54.
        const D = Math.hypot(cy, cz), a0 = Math.atan2(cy, cz), g0 = Math.acos((0.27 - 0.54) / D);
        for (const s of [-1, 1]) { const w = a0 + s * g0; barra([xe, 0.28 * Math.sin(w), 0.28 * Math.cos(w)], [xe, cy + 0.55 * Math.sin(w), cz + 0.55 * Math.cos(w)], 0.022, OB.aceroOsc); }
        // El aparato que proyecta la lámina de luz, a la altura u.
        cil(0.03, 0.03, 3.5, OB.aceroOsc, [-0.4, 0.2, -1.75], grupo, 8); caja([0.34, 0.2, 0.26], OB.poste, [-0.4, d.u, -1.72]);
        // La guía que pone el hilo.
        const g = pon(new T.TorusGeometry(0.12, 0.035, 8, 18), OB.aceroOsc, null, viajero); g.rotation.y = PI / 2;
      } else {
        const suelo = -1.5, col = d.caso === 'tobogan' ? OB.pasto : OB.piso;
        cil(2.5, 2.5, 0.1, col, [0, suelo - 0.05, 0], grupo, 48);
        cil(0.075, 0.075, TOPE - suelo, d.caso === 'tobogan' ? OB.poste : OB.aceroOsc, [0, (TOPE + suelo) / 2, 0]);
        if (d.caso === 'tobogan') {
          // La canaleta: una tira curva de 0,3 a cada lado de la espiral. Unos tubos la cuelgan del poste.
          const N = 96, perfil = [[-0.26, 0.09], [-0.22, -0.02], [-0.1, -0.07], [0.1, -0.07], [0.22, -0.02], [0.26, 0.09]], pos = [], idx = [];
          for (let i = 0; i <= N; i++) { const x = total * i / N; for (const [dr, dy] of perfil) { const q = P(x, 1 + dr); pos.push(q[0], q[1] + dy, q[2]); } }
          for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const a = i * 6 + j; idx.push(a, a + 6, a + 1, a + 1, a + 6, a + 7); }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
          pon(g, OB.tobogan, null, grupo, { side: T.DoubleSide });
          for (let x = 90; x < total; x += 180) { const q = P(x, 0.8); barra([0, q[1] - 0.1, 0], [q[0], q[1] - 0.06, q[2]], 0.03, OB.poste); }
          // Arbolitos del parque, al borde.
          for (const [a, r, s] of [[205, 2.15, 1], [160, 2.2, 0.75], [-70, 2.2, 0.6]]) { const q = [r * Math.cos(rad(a)), suelo, -r * Math.sin(rad(a))]; cil(0.05 * s, 0.06 * s, 0.4 * s, OB.maderaOsc, [q[0], suelo + 0.2 * s, q[2]], grupo, 8); pon(new T.ConeGeometry(0.32 * s, 0.85 * s, 12), OB.arbol, [q[0], suelo + 0.75 * s, q[2]]); }
          // Una niña que baja sentada, mirando hacia donde baja.
          const y = 0.0; caja([0.17, 0.09, 0.36], OB.pantalon, [0, y, 0.1], viajero); cil(0.085, 0.1, 0.26, OB.polo, [0, y + 0.16, -0.02], viajero, 12);
          bola(0.09, OB.piel, [0, y + 0.37, 0], viajero); bola(0.094, OB.pelo, [0, y + 0.395, -0.025], viajero);
        } else {
          // Peldaños de 30° en una sola malla y barrotes hasta el pasamanos, que es la espiral.
          const v = [], baja = 0.42, dy = S().CASO.escalera.paso / 12;
          for (let i = 0; i < 24; i++) {
            const m = 15 + i * 30, y1 = S().avance(d.caso, m) - baja, y0 = y1 - 0.05, q = (r, s, y) => [r * Math.cos(rad(m + s)), y, -r * Math.sin(rad(m + s))];
            const A = [q(0.07, -15, y1), q(1.04, -15, y1), q(1.06, 0, y1), q(1.04, 15, y1), q(0.07, 15, y1)], B = [q(0.07, -15, y0), q(1.04, -15, y0), q(1.06, 0, y0), q(1.04, 15, y0), q(0.07, 15, y0)];
            for (let j = 1; j < 4; j++) { v.push(A[0], A[j], A[j + 1]); v.push(B[0], B[j + 1], B[j]); }
            for (let j = 0; j < 5; j++) { const k = (j + 1) % 5; v.push(A[j], B[j], B[k], A[j], B[k], A[k]); }
          }
          const g = new T.BufferGeometry().setFromPoints(v.map(V)); g.computeVertexNormals(); pon(g, OB.piedra, null, grupo, { side: T.DoubleSide });
          nada(copias(new T.CylinderGeometry(0.014, 0.014, baja, 6), OB.aceroOsc, Array.from({ length: 48 }, (_, i) => { const q = P(7.5 + i * 15); return { en: [q[0], q[1] - baja / 2, q[2]] }; })));
          nada(espiral(0.035, OB.aceroOsc));
          // La lámpara de la lámina de luz, sobre el poste; y quien sube, junto al poste.
          cil(0.13, 0.13, 0.16, OB.luz, [0, TOPE + 0.08, 0]).material.emissive = new T.Color('#5c4a1c');
          const q = new T.Group(); q.position.set(-0.4, -baja, 0); viajero.add(q);
          cil(0.045, 0.04, 0.34, OB.pantalon, [-0.05, 0.17, 0.05], q, 10); cil(0.045, 0.04, 0.34, OB.pantalon, [0.05, 0.17, -0.05], q, 10);
          cil(0.1, 0.08, 0.3, OB.polo, [0, 0.47, 0], q, 14); bola(0.075, OB.piel, [0, 0.71, 0], q); bola(0.079, OB.pelo, [0, 0.73, 0.02], q);
        }
      }

      // ---------- El plano, la medida de u, el tramo del intervalo y los cortes ----------
      const E = ph.esquinas, geo = new T.BufferGeometry().setFromPoints([E[0], E[1], E[2], E[0], E[2], E[3]].map(V)); geo.computeVertexNormals();
      vidrio(geo, CU, h.oscuro() ? 0.3 : 0.24, null, 4);
      E.forEach((p, i) => nada(barra(p, E[(i + 1) % 4], 0.016, CU)));
      if (Math.abs(d.u) > 0) nada(barra(ph.mide[0], ph.mide[1], 0.04, CU));
      if (ph.uno) nada(barra(ph.uno[0], ph.uno[1], 0.03, tinta));
      const tramo = espiral(d.caso === 'tobogan' ? 0.045 : 0.062, CH), fin = nada(bola(0.075, CH));
      const cortes = d.cortes.map(c => { const g = new T.Group(); g.position.set(...P(c.x)); grupo.add(g); return { si: nada(bola(0.115, CH, null, g)), no: nada(bola(0.075, OBJ.fuera, null, g)), pos: V(P(c.x)) }; });

      const rs = rotulos(d).map(r => ({ id: r.id, el: h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}), pos: V(r.en), ver: true }));
      // Antes de cada cuadro (también al girar con el dedo), los rótulos se separan en la pantalla.
      tramo.frustumCulled = false;
      tramo.onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const aPx = v => [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H], vis = rs.filter(q => q.ver), nd = vis.map(q => grupo.localToWorld(q.pos.clone()).project(camara));
        const puntos = cortes.filter(c => c.si.visible).map(c => aPx(grupo.localToWorld(c.pos.clone()).project(camara)));
        const cajas = vis.map((q, i) => { const [x, y] = aPx(nd[i]); return { x, y, w: q.el.offsetWidth, h: q.el.offsetHeight }; });
        acomodar(cajas, puntos, W, H).forEach(([x, y], i) => {
          nd[i].x = 2 * x / W - 1; nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
          const k = d.cortes.findIndex(c => `x${c.x}` === vis[i].id);
          if (k >= 0) guiar(vis[i], cajas[i], x, y, aPx(grupo.localToWorld(cortes[k].pos.clone()).project(camara)));
        });
      };
      grupo.userData.vivos = { tramo, fin, cortes, rs, viajero, manivela };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const u = q.tramo.userData, P = x => S().punto(d.caso, x);
      q.tramo.geometry.setDrawRange(0, Math.round(u.n * d.b / S().HASTA) * u.porCuadro);
      q.fin.position.set(...P(d.b));
      d.cortes.forEach((c, i) => { q.cortes[i].si.visible = c.dentro; q.cortes[i].no.visible = !c.dentro; });
      q.viajero.position.set(...P(d.xt));
      if (d.eje === 'y') q.viajero.rotation.y = rad(d.xt);
      if (q.manivela) q.manivela.rotation.x = -rad(d.xt);
      rotulos(d).forEach((r, i) => { const w = q.rs[i]; w.pos.set(...r.en); w.ver = !r.oculto; w.el.style.visibility = r.oculto ? 'hidden' : ''; if (w.raya) w.raya.style.visibility = w.el.style.visibility; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-solucion-3d', dibujar, alt, montar, girar, forma, acomodar, guia, rotulos, plano3, OBJ, VAR, SPEC };
});
