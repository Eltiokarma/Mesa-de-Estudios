/*
 * Pieza «rm-patrones-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco patrones que crecen y se desarman solos, cada
 * uno en su lugar: naranjas en un puesto de mercado, andenes frente a los cerros, un andamio en una obra, un cubo pintado en
 * el taller y una torre de cubos en el cuarto de juegos. No cuenta nada (regla 1): dónde va cada pieza, cuál es nueva y cuál
 * no se ve lo dice nucleo/patrones3d.js; aquí solo se dibuja.
 *
 * datos = lo que devuelve Patrones3d.escena: { caso, n, sep, ver, piezas, etiquetas, agrega, dentro, unidad, alt… }
 *   ver 'paso': lo que agregó el último paso, en turquesa (c-i). 'dentro': solo lo que no se ve; el resto queda transparente.
 * Los fondos (cerros, muros, repisas) son planos de una sola cara: al girar por detrás no tapan la figura.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  // Tonos de los objetos y del escenario; la prueba comprueba que ninguno se confunda con un color de variable.
  const OBJ = {
    naranja: '#f7a94b', piedra: '#c9b79c', pasto: '#9cbf6b', tubo: '#a9b1ba', crudo: '#ead2a8', pintura: '#5b8fd0', juguete: '#f0cf73',
    madera: '#cfa878', maderaOsc: '#5f4b3c', lona: '#e59a94', lonaClara: '#fbf3e6', cajon: '#b98f62', palta: '#6f8f4a', manzana: '#d9736b', pizarra: '#39443f',
    suelo: '#e2d8c8', tierra: '#c8ae88', cerro: '#a9b48c', cerroLejos: '#bfc4b4', nieve: '#f6f7f8', cielo: '#dcebf4', lana: '#f3ece0', chullo: '#c9707c',
    ladrillo: '#d3a08a', cemento: '#cbc8c2', ventana: '#aecbdc', cono: '#ef8f6a', pared: '#efe6da', lata: '#b8bec5', rosa: '#e6a3b4', alfombra: '#d6cfe6', libro: '#8fb0c9',
  };
  // Escala (unidades del patrón → escena) fija en cada caso: así se ve crecer la figura al cambiar n.
  const ESC = { naranjas: 0.47, andenes: 0.46, andamio: 0.5, cubo: 0.4, torre: 0.36 };
  const Y0 = -1.75;                                     // el piso de la escena
  const MESA = { naranjas: 0.35, cubo: 0.35 };          // estas dos se apoyan en una mesa
  const vistaDe = d => ({ giro: -28, inclinacion: { torre: 27, andenes: 24 }[d.caso] || 19 });
  const aEsc = (d, p) => { const k = ESC[d.caso]; return [p[0] * k, p[1] * k + Y0 + (MESA[d.caso] || 0), p[2] * k]; };
  const DIR3 = [[-1, 0, 0], [1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]];     // DIRS del motor, con y hacia arriba
  const natural = d => OBJ[{ naranjas: 'naranja', andenes: 'piedra', andamio: 'tubo', cubo: 'crudo', torre: 'juguete' }[d.caso]];
  // Cómo se pinta una pieza: 'nuevo' (turquesa), 'tenue' (transparente) o 'normal'.
  const modo = (d, q) => (d.ver === 'paso' && q.nuevo && d.n > 1 ? 'nuevo' : (d.ver === 'dentro' && !q.dentro) || (typeof d.ver === 'number' && q.libres !== undefined && q.libres !== d.ver) ? 'tenue' : 'normal');
  const alt = d => d.alt || 'Un patrón que crece, en 3D: se gira con el dedo.';
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Respaldo plano: las piezas de atrás hacia adelante ----------
  const r1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 56, k = ESC[d.caso] * E, out = [];
    const p3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = p3(p); return `${r1(W / 2 + q[0] * E)},${r1(H / 2 - q[1] * E)}`; };
    const B = 2.6 / ESC[d.caso] / 1.4;
    out.push(`<polygon class="kit-escenario" points="${[[-B, 0, B], [B, 0, B], [B, 0, -B], [-B, 0, -B]].map(p2).join(' ')}" fill="${OBJ.suelo}"/>`);
    const medio = q => q.p || q.de.map((x, i) => (x + q.a[i]) / 2);
    for (const q of d.piezas.slice().sort((a, b) => p3(medio(a))[2] - p3(medio(b))[2])) {
      const m = modo(d, q), c = m === 'nuevo' ? `var(--c-i, ${VAR['c-i']})` : natural(d), op = m === 'tenue' ? ' opacity="0.16"' : '';
      if (q.de) { const [a, b] = [p2(q.de).split(','), p2(q.a).split(',')]; out.push(`<line class="kit-pieza" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="4" stroke-linecap="round"${op}/>`); continue; }
      if (d.caso === 'naranjas') { const [x, y] = p2(q.p).split(','); out.push(`<circle class="kit-pieza" cx="${x}" cy="${y}" r="${r1(k / 2)}" fill="${c}" stroke="${OBJ.maderaOsc}" stroke-width="0.7"${op}/>`); continue; }
      // Las tres caras que miran al alumno: derecha, frente y arriba.
      const caras = [[1, [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], 0.82], [2, [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], 0.92], [5, [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], 1]];
      out.push(`<g class="kit-pieza"${op}>${caras.map(([i, es, luz]) => {
        const pint = d.caso === 'cubo' && m === 'normal' && (q.caras || []).includes(i);
        const pts = es.map(e => p2(q.p.map((x, j) => x + e[j] * 0.48))).join(' ');
        return `<polygon points="${pts}" fill="${pint ? OBJ.pintura : c}" stroke="${OBJ.maderaOsc}" stroke-width="0.6"/><polygon points="${pts}" fill="#000" opacity="${r1(1 - luz)}"/>`;
      }).join('')}</g>`);
    }
    for (const e of d.etiquetas) if (e.texto && e.guia) { const [a, b] = [p2(e.p).split(','), p2(e.guia).split(',')]; out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="currentColor" stroke-width="1"/>`); }
    for (const e of d.etiquetas) if (e.texto) { const [x, y] = p2(e.p).split(','); out.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-weight="700" fill="${e.color ? `var(--${e.color}, ${VAR[e.color]})` : 'currentColor'}">${esc(e.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // ---------- Los escenarios (en unidades de la escena; x derecha, y arriba, z hacia el alumno) ----------
  function escenario(T, g, d, h) {
    const mat = (c, o) => h.material(OBJ[c] || c, o);
    const pon = (geo, c, p, rot, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(p[0], p[1] + Y0, p[2]); if (rot) m.rotation.set(...rot); g.add(m); return m; };
    const caja = (c, tam, p, rot) => pon(new T.BoxGeometry(...tam), c, p, rot);
    const cil = (c, r1, r2, alto, p, rot, seg) => pon(new T.CylinderGeometry(r1, r2, alto, seg || 14), c, p, rot);
    const bola = (c, r, p) => pon(new T.SphereGeometry(r, 12, 8), c, p);
    // Fondos: color parejo (sin luz), más apagado en tema oscuro, y de una sola cara.
    const noche = h.oscuro() ? 0.55 : 1;
    const fondo = (geo, c, p) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(OBJ[c]).multiplyScalar(noche) })); m.position.set(p[0], p[1] + Y0, p[2]); g.add(m); return m; };
    const forma = (c, puntos, z) => { const s = new T.Shape(); puntos.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return fondo(new T.ShapeGeometry(s), c, [0, 0, z]); };
    const plano = (c, w, a, p) => fondo(new T.PlaneGeometry(w, a), c, p);
    // Muchas cajas iguales en una sola malla: lista de [x, y, z].
    const varias = (geo, c, ps) => { const im = new T.InstancedMesh(geo, mat(c), ps.length), m = new T.Matrix4(); ps.forEach((p, i) => im.setMatrixAt(i, m.makeTranslation(p[0], p[1] + Y0, p[2]))); g.add(im); return im; };
    const piso = (c, r) => pon(new T.CircleGeometry(r || 3.3, 40), c, [0, -0.01, 0], [-Math.PI / 2, 0, 0]);
    const mesa = (c, w, f) => { const a = MESA[d.caso]; caja(c, [w, 0.12, f], [0, a - 0.06, 0]); varias(new T.BoxGeometry(0.12, a - 0.12, 0.12), 'maderaOsc', [-1, 1].flatMap(x => [-1, 1].map(z => [x * (w / 2 - 0.12), (a - 0.12) / 2, z * (f / 2 - 0.12)]))); };
    if (d.caso === 'naranjas') {
      piso('suelo'); mesa('madera', 3.7, 3.2);
      // El toldo a rayas al fondo, con sus dos postes, y los cajones de otras frutas.
      varias(new T.CylinderGeometry(0.04, 0.04, 3.4, 8), 'maderaOsc', [[-2, 1.7, -2], [2, 1.7, -2]]);
      const rayas = Array.from({ length: 10 }, (_, i) => -1.98 + i * 0.44), tol = [0, 1].map(j => rayas.filter((_, i) => i % 2 === j).map(x => [x, 0, 0]));
      tol.forEach((ps, j) => { const im = varias(new T.BoxGeometry(0.44, 0.05, 1.1), j ? 'lonaClara' : 'lona', ps); im.position.set(0, 3.25, -1.75); im.rotation.x = 0.45; });
      caja('cajon', [1.1, 0.5, 0.7], [-1.35, 0.25, -2.25]); caja('cajon', [1.1, 0.5, 0.7], [1.35, 0.25, -2.25]);
      const monton = x => [-0.36, -0.12, 0.12, 0.36].flatMap(a => [-0.18, 0.08].map(b => [x + a, 0.56, -2.2 + b]));
      varias(new T.SphereGeometry(0.15, 10, 6), 'palta', monton(-1.35)); varias(new T.SphereGeometry(0.15, 10, 6), 'manzana', monton(1.35));
      caja('pizarra', [0.62, 0.4, 0.04], [-1.35, MESA.naranjas + 0.2, 1.42], [-0.2, 0, 0]); caja('lonaClara', [0.4, 0.05, 0.02], [-1.35, MESA.naranjas + 0.24, 1.45], [-0.2, 0, 0]);
    } else if (d.caso === 'andenes') {
      piso('pasto');
      plano('cielo', 8, 4.6, [0, 2.3, -3]);
      forma('cerroLejos', [[-4, 0], [-3.2, 2], [-2, 3.5], [-1, 2.3], [0.4, 3], [1.9, 4], [3, 2.6], [4, 1.6], [4, 0]], -2.9);
      forma('nieve', [[-2.45, 2.93], [-2, 3.5], [-1.5, 2.9], [-1.8, 3.05], [-2.05, 2.85]], -2.88); forma('nieve', [[1.25, 3.55], [1.9, 4], [2.4, 3.36], [2.05, 3.5], [1.75, 3.3]], -2.88);
      forma('cerro', [[-4, 0], [-4, 1.5], [-2.8, 1.9], [-1.3, 1.2], [0.6, 1.7], [2.4, 1.1], [4, 1.7], [4, 0]], -2.7);
      // Una llama a la izquierda y unas matas de ichu.
      const L = [-1.95, 0, 1.15], ll = (c, t, p) => caja(c, t, [L[0] + p[0], p[1], L[2] + p[2]]);
      ll('lana', [0.52, 0.26, 0.24], [0, 0.4, 0]); ll('lana', [0.12, 0.4, 0.13], [0.24, 0.68, 0]); ll('lana', [0.22, 0.13, 0.14], [0.3, 0.9, 0]); ll('chullo', [0.26, 0.03, 0.26], [-0.02, 0.54, 0]);
      varias(new T.BoxGeometry(0.07, 0.28, 0.07), 'lana', [[-0.2, 0.14, -0.08], [-0.2, 0.14, 0.08], [0.2, 0.14, -0.08], [0.2, 0.14, 0.08]].map(p => [L[0] + p[0], p[1], L[2] + p[2]]));
      varias(new T.BoxGeometry(0.03, 0.12, 0.03), 'maderaOsc', [[0.27, 1.01, -0.04], [0.27, 1.01, 0.04]].map(p => [L[0] + p[0], p[1], L[2] + p[2]]));
      varias(new T.ConeGeometry(0.13, 0.3, 7), 'juguete', [[2.2, 0.15, 1.2], [2.45, 0.15, 0.8], [-2.5, 0.15, -0.6], [-2.2, 0.15, -1.1], [1, 0.15, 2.4]]);
    } else if (d.caso === 'andamio') {
      piso('tierra');
      // El muro de ladrillo a medio levantar, con dos ventanas; una bolsa de cemento, ladrillos y un cono.
      plano('ladrillo', 4.6, 3.4, [0, 1.7, -1.5]);
      // Las juntas: tiras planas de una sola cara, para que tampoco se vean por detrás.
      const juntas = (w, a, ps) => { const im = varias(new T.PlaneGeometry(w, a), 'crudo', ps); im.material.dispose(); im.material = new T.MeshBasicMaterial({ color: new T.Color('#ecd5c9').multiplyScalar(noche) }); };
      const filas = Array.from({ length: 17 }, (_, y) => y);
      juntas(4.6, 0.025, filas.map(y => [0, y * 0.2, -1.49]));
      juntas(0.025, 0.2, filas.flatMap(y => Array.from({ length: 9 }, (_, x) => [-2.3 + 0.5 * x + (y % 2 ? 0.25 : 0.5), y * 0.2 + 0.1, -1.49])).filter(p => p[0] < 2.28));
      for (const x of [-1.35, 1.35]) { plano('cemento', 0.86, 1.1, [x, 1.9, -1.48]); plano('ventana', 0.7, 0.94, [x, 1.9, -1.47]); }
      caja('cemento', [0.6, 0.24, 0.4], [-1.6, 0.12, 0.6], [0, 0.4, 0]); caja('cemento', [0.56, 0.2, 0.38], [-1.62, 0.34, 0.58], [0, 0.2, 0]);
      varias(new T.BoxGeometry(0.3, 0.12, 0.16), 'ladrillo', [[1.5, 0.06, 0.7], [1.82, 0.06, 0.7], [1.5, 0.06, 0.88], [1.82, 0.06, 0.88], [1.6, 0.18, 0.78], [1.9, 0.18, 0.8]]);
      cil('cono', 0.03, 0.15, 0.42, [-1, 0.23, 1.6]); caja('cono', [0.38, 0.04, 0.38], [-1, 0.02, 1.6]); cil('nieve', 0.085, 0.115, 0.1, [-1, 0.22, 1.6]);
    } else if (d.caso === 'cubo') {
      piso('suelo'); mesa('madera', 4, 3.4);
      // La pared del taller con su repisa de latas; en la mesa, la lata de pintura abierta y la brocha.
      plano('pared', 5.6, 4, [0, 2, -2.4]);
      caja('maderaOsc', [3.4, 0.08, 0.4], [0, 2.75, -2.2]);
      [['lata', -1.3], ['rosa', -0.75], ['juguete', -0.2], ['lata', 0.9]].forEach(([c, x]) => { cil(c, 0.2, 0.2, 0.42, [x, 3, -2.2]); });
      varias(new T.BoxGeometry(0.1, 0.45, 0.28), 'libro', [[1.3, 3.02, -2.2], [1.43, 3.02, -2.2]]);
      const m = MESA.cubo; cil('lata', 0.24, 0.24, 0.4, [-1.62, m + 0.2, 1.1]); cil('pintura', 0.215, 0.215, 0.02, [-1.62, m + 0.405, 1.1]);
      caja('maderaOsc', [0.5, 0.06, 0.09], [-0.95, m + 0.03, 1.45], [0, 0.4, 0]); caja('lata', [0.1, 0.07, 0.17], [-1.2, m + 0.035, 1.56], [0, 0.4, 0]); caja('pintura', [0.2, 0.06, 0.17], [-1.34, m + 0.035, 1.62], [0, 0.4, 0]);
    } else {
      piso('madera'); pon(new T.CircleGeometry(2.75, 40), 'alfombra', [0, 0, 0], [-Math.PI / 2, 0, 0]);
      plano('pared', 6, 3.8, [0, 1.9, -2.7]); plano('nieve', 1.7, 1.5, [-1.4, 2.35, -2.69]); plano('ventana', 1.52, 1.32, [-1.4, 2.35, -2.68]);
      caja('nieve', [0.05, 1.32, 0.02], [-1.4, 2.35, -2.66]); caja('maderaOsc', [1.7, 0.07, 0.35], [1.35, 1.9, -2.5]);
      varias(new T.BoxGeometry(0.12, 0.5, 0.26), 'libro', [[0.75, 2.19, -2.5], [0.89, 2.19, -2.5], [1.17, 2.19, -2.5]]); varias(new T.BoxGeometry(0.12, 0.42, 0.26), 'rosa', [[1.03, 2.15, -2.5], [1.31, 2.15, -2.5]]);
      bola('rosa', 0.3, [2.05, 0.3, 1.35]); const aro = pon(new T.TorusGeometry(0.3, 0.025, 6, 20), 'nieve', [2.05, 0.3, 1.35], [0.5, 0.4, 0]); aro.scale.setScalar(1);
      // Un oso de peluche sentado al fondo.
      bola('cajon', 0.3, [1.75, 0.28, -1.5]); bola('cajon', 0.21, [1.75, 0.72, -1.48]); varias(new T.SphereGeometry(0.08, 8, 6), 'cajon', [[1.6, 0.9, -1.48], [1.9, 0.9, -1.48], [1.6, 0.09, -1.2], [1.9, 0.09, -1.2]]); bola('crudo', 0.09, [1.75, 0.67, -1.3]);
    }
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: 9.2,
    construir(T, grupo, d, e, h) {
      escenario(T, grupo, d, h);
      const k = ESC[d.caso], turquesa = h.varCss('--c-i', VAR['c-i']), mallas = [];
      const colores = { nuevo: turquesa, normal: natural(d), tenue: natural(d) };
      const seg = d.n < 5 ? [18, 12] : d.n === 5 ? [14, 9] : [12, 8];
      const TENUE = { transparent: true, opacity: 0.13, depthWrite: false };
      const inst = (geo, mat, lista, dir) => { const im = new T.InstancedMesh(geo, mat, lista.length); im.userData = { lista, dir }; grupo.add(im); mallas.push(im); return im; };
      for (const m of ['normal', 'nuevo', 'tenue']) {
        const xs = d.piezas.map((q, i) => i).filter(i => modo(d, d.piezas[i]) === m);
        if (!xs.length) continue;
        const geo = d.caso === 'naranjas' ? new T.SphereGeometry(0.5 * k, ...seg) : d.caso === 'andamio' ? new T.CylinderGeometry(0.055 * k, 0.055 * k, 1, 10) : new T.BoxGeometry(0.95 * k, 0.95 * k, 0.95 * k);
        const im = inst(geo, h.material(colores[m], m === 'tenue' ? TENUE : undefined), xs);
        im.userData.texto = m === 'nuevo' ? `Lo nuevo de la figura ${d.n}: ${d.agrega} ${d.unidad[d.agrega === 1 ? 0 : 1]}.` : alt(d);
        // Las caras de otro color: la pintura del cubo y el pasto de los andenes (solo en lo que se ve entero).
        if (m === 'tenue' || (d.caso !== 'cubo' && d.caso !== 'andenes') || (d.caso === 'andenes' && m === 'nuevo')) continue;
        const dirs = [], lista = [];
        for (const i of xs) for (const c of d.piezas[i].caras || []) if (d.caso === 'cubo' ? m === 'normal' : c === 5) { lista.push(i); dirs.push(c); }
        if (lista.length) inst(new T.PlaneGeometry(0.95 * k, 0.95 * k), h.material(d.caso === 'cubo' ? OBJ.pintura : OBJ.pasto), lista, dirs);
      }
      const V = p => new T.Vector3(...aEsc(d, p));
      const rotulos = d.etiquetas.map(q => h.etiqueta(V(q.p), q.texto || ' ', q.color ? { color: q.color } : {}));
      // Líneas guía: unen un rótulo que va afuera con la pieza que nombra.
      let guias = null;
      if (d.etiquetas.some(q => q.guia)) { guias = new T.LineSegments(new T.BufferGeometry().setFromPoints(d.etiquetas.flatMap(() => [new T.Vector3(), new T.Vector3()])), new T.LineBasicMaterial({ color: new T.Color(h.varCss('--ink', '#2d2340')) })); guias.frustumCulled = false; grupo.add(guias); }
      grupo.userData.vivos = { mallas, rotulos, guias };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: mallas.filter(m => m.userData.texto), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    // Mientras no cambien el caso, n ni lo que se muestra, desarmar solo mueve lo que ya está armado.
    forma: d => JSON.stringify([d.caso, d.n, d.ver]),
    mover(T, grupo, d, e, h) {
      const w = grupo.userData.vivos; if (!w) return false;
      const m = new T.Matrix4(), q = new T.Quaternion(), uno = new T.Vector3(1, 1, 1), arriba = new T.Vector3(0, 1, 0), frente = new T.Vector3(0, 0, 1), k = ESC[d.caso];
      const V = p => new T.Vector3(...aEsc(d, p));
      for (const im of w.mallas) {
        const { lista, dir } = im.userData;
        lista.forEach((i, j) => {
          const pz = d.piezas[i];
          if (pz.de) { const a = V(pz.de), b = V(pz.a), v = b.clone().sub(a), L = v.length(); m.compose(a.addScaledVector(v, 0.5), q.setFromUnitVectors(arriba, v.normalize()), new T.Vector3(1, L, 1)); }
          else if (dir) { const u = new T.Vector3(...DIR3[dir[j]]); m.compose(V(pz.p).addScaledVector(u, 0.482 * k), q.setFromUnitVectors(frente, u), uno); }
          else m.compose(V(pz.p), q.identity(), uno);
          im.setMatrixAt(j, m);
        });
        im.instanceMatrix.needsUpdate = true; im.boundingSphere = null; im.boundingBox = null;
      }
      if (w.guias) { const pos = w.guias.geometry.attributes.position; d.etiquetas.forEach((x, i) => { const a = V(x.p), b = x.texto && x.guia ? V(x.guia) : a; pos.setXYZ(2 * i, a.x, a.y, a.z); pos.setXYZ(2 * i + 1, b.x, b.y, b.z); }); pos.needsUpdate = true; }
      d.etiquetas.forEach((x, i) => { const el = w.rotulos[i]; if (!el) return; h.moverEtiqueta(el, V(x.p), x.texto || ' '); el.style.visibility = x.texto ? '' : 'hidden'; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-patrones-3d', dibujar, alt, montar, girar, modo, OBJ, VAR, SPEC };
});
