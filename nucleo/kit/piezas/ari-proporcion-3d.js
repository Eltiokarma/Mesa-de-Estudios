/*
 * Pieza «ari-proporcion-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro parejas de magnitudes que cambian
 * juntas. Un tanque de azotea con caños, dos engranajes en un taller, un muro con su bloque de trabajo (obreros × horas ×
 * días) y una linterna frente a una pared. No calcula (regla 1): los números y los puntos los da nucleo/proporcion3d.js.
 *
 * datos = { escena, caso, n, t, rotulos: [x, y, k], alt } y, según el caso: nivel, abierto · dientes, radios, angulos ·
 *         h, dias, cubos, hechas · cuadros, rayos
 * Colores: lo que se elige, c-o; lo que responde, c-i; lo que no cambia, c-h; las horas al día, c-d.
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c' };
  const OBJ = { piso: '#cfc7bb', muroBajo: '#b9aea0', vidrio: '#a9c4d4', agua: '#4f93d1', cano: '#7d8791', madera: '#c9a272', maderaOsc: '#5a4a3e',
    acero: '#a7b0b9', laton: '#d8bd74', aceroOsc: '#4a525c', ladrillo: '#b98a78', casco: '#e7c34a', overol: '#5d7899', pared: '#59627a', luz: '#ffe28a' };
  const VISTA = { tanque: [-25, 20], engranajes: [-28, 14], muro: [-32, 24], linterna: [38, 16] };
  const DIST = { tanque: 8, engranajes: 8.4, muro: 8.6, linterna: 8.8 };
  const COLS = { tanque: ['c-o', 'c-i', 'c-h'], engranajes: ['c-o', 'c-i', null], muro: ['c-o', 'c-i', 'c-d'], linterna: ['c-o', 'c-i', null] };
  const vistaDe = d => ({ giro: VISTA[d.caso][0], inclinacion: VISTA[d.caso][1] });
  const alt = d => d.alt || 'Dos magnitudes que cambian juntas, en 3D: se gira con el dedo.';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const r1 = x => Math.round(x * 10) / 10;

  // Medidas de la escena, compartidas por el plano y el 3D.
  const TQ = { r: 0.85, y0: -0.95, alto: 1.7 };                       // tanque
  const EN = { contacto: -0.45, mesa: -1.2 };                          // engranajes: x del contacto
  const MU = { x0: -1.4, y0: -0.85, z: 0.45, paso: 0.13, fila: 0.17 }; // bloque de trabajo
  const LI = { pared: 1.45, metro: 0.45, cuadro: 0.3, y: 0.1 };        // linterna

  // Contorno de una rueda dentada, centrada en el origen: `z` dientes, radio `r` (donde se tocan las ruedas).
  function rueda(z, r) {
    const out = [], p = 2 * Math.PI / z, a = 0.045;
    for (let i = 0; i < z; i++) for (const [q, s] of [[-0.3, -1], [-0.14, 1], [0.14, 1], [0.3, -1]]) { const g = (i + q) * p; out.push([(r + s * a) * Math.cos(g), (r + s * a) * Math.sin(g)]); }
    return out;
  }
  // El ángulo que encaja un hueco de la segunda rueda con un diente de la primera, en el punto de contacto.
  const desfase = z => Math.PI + Math.PI / z;

  // ---------- Respaldo plano ----------
  function plano(d) {
    const X = x => r1(160 + x * 78), Y = y => r1(125 - y * 78), s = [];
    const caja = (x, y, w, h, c, o = '') => s.push(`<rect data-prueba="1" x="${X(x)}" y="${Y(y + h)}" width="${r1(w * 78)}" height="${r1(h * 78)}" fill="${c}" stroke="currentColor" stroke-opacity="0.45"${o}/>`);
    if (d.caso === 'tanque') {
      caja(-1.7, TQ.y0 - 0.12, 3.4, 0.12, OBJ.piso);
      caja(-TQ.r, TQ.y0, TQ.r * 2, TQ.alto, OBJ.vidrio, ' fill-opacity="0.3"');
      caja(-TQ.r, TQ.y0, TQ.r * 2, TQ.alto * d.nivel, OBJ.agua);
      for (let i = 0; i < d.n; i++) { caja(-0.68 + i * 0.25, 0.85, 0.1, 0.3, OBJ.cano); if (d.abierto) caja(-0.65 + i * 0.25, TQ.y0 + TQ.alto * d.nivel, 0.04, 1.8 - TQ.alto * d.nivel, OBJ.agua); }
    } else if (d.caso === 'engranajes') {
      caja(-1.7, EN.mesa - 0.12, 3.5, 0.12, OBJ.madera);
      d.dientes.forEach((z, i) => {
        const r = d.radios[i], cx = EN.contacto + (i ? r : -r), g = d.angulos[i] + (i ? desfase(z) : 0);
        const p = rueda(z, r).map(([x, y]) => `${X(cx + x * Math.cos(g) - y * Math.sin(g))},${Y(x * Math.sin(g) + y * Math.cos(g))}`).join(' ');
        s.push(`<polygon data-prueba="1" points="${p}" fill="${i ? OBJ.laton : OBJ.acero}" stroke="currentColor"/>`);
      });
    } else if (d.caso === 'muro') {
      for (const [q, w] of d.cubos.slice(0, d.hechas).filter(c => c[2] === d.n - 1)) caja(MU.x0 + q * MU.paso, MU.y0 + w * MU.paso, 0.115, 0.115, `var(--c-h, ${VAR['c-h']})`);
      caja(MU.x0, MU.y0, Math.ceil(d.dias) * MU.paso, d.h * MU.paso, 'none');
    } else {
      const xl = LI.pared - d.n * LI.metro, m = d.n * LI.cuadro / 2;
      caja(LI.pared, LI.y - 0.9, 0.06, 1.8, OBJ.pared); caja(xl - 0.4, LI.y - 0.08, 0.4, 0.16, OBJ.aceroOsc);
      s.push(`<polygon points="${X(xl)},${Y(LI.y)} ${X(LI.pared)},${Y(LI.y + m)} ${X(LI.pared)},${Y(LI.y - m)}" fill="${OBJ.luz}" fill-opacity="0.6" stroke="currentColor"/>`);
    }
    d.rotulos.forEach((t, i) => { const c = COLS[d.caso][i]; s.push(`<text x="10" y="${20 + i * 17}" font-size="13" font-weight="700" fill="${c ? `var(--${c}, ${VAR[c]})` : 'currentColor'}">${esc(t)}</text>`); });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 250" width="320" height="250" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.n, d.caso === 'muro' ? d.h : 0]);
  // Dónde va cada rótulo: a alturas separadas, para que no se pisen al girar.
  function sitios(d) {
    if (d.caso === 'tanque') return [[0, 1.55, 0], [0, -1.35, 0], [0, 0.35, TQ.r]];
    if (d.caso === 'engranajes') return [[EN.contacto + d.radios[1], d.radios[1] + 0.25, 0], [EN.contacto + d.radios[1], -0.02, 0.25], [EN.contacto - d.radios[0], -0.85, 0.2]];
    if (d.caso === 'muro') return [[MU.x0 - 0.3, MU.y0 + 0.7, MU.z], [MU.x0 + Math.ceil(d.dias) * MU.paso / 2, MU.y0 - 0.28, MU.z + d.n * MU.fila / 2 + 0.1], [MU.x0 + Math.ceil(d.dias) * MU.paso + 0.3, MU.y0 + d.h * MU.paso + 0.12, MU.z]];
    return [[LI.pared - d.n * LI.metro / 2, -1.25, 0], [LI.pared, 1.5, 0], [LI.pared, 1.2, 0]];
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => plano(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => DIST[d.caso],
    construir(T, grupo, d, e, h) {
      const mat = (c, o) => h.material(c, o), V = (x, y, z) => new T.Vector3(x, y, z), color = c => h.varCss(`--${c}`, VAR[c]);
      const pon = (geo, c, p, o, padre) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(...p); (padre || grupo).add(m); return m; };
      const caja = (p, t, c, o, padre) => pon(new T.BoxGeometry(...t), c, p, o, padre);
      const cil = (p, r, a, c, o, padre) => pon(new T.CylinderGeometry(r, r, a, h.SEG), c, p, o, padre);
      const barra = (a, b, r, c) => { const m = h.barra(V(...a), V(...b), r, c); grupo.add(m); return m; };
      const varias = (geo, c, puntos) => { const m = new T.InstancedMesh(geo, mat(c), puntos.length), M = new T.Matrix4(); puntos.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(...p))); m.frustumCulled = false; grupo.add(m); return m; };
      const lineas = (pts, c) => { const m = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: new T.Color(c) })); grupo.add(m); return m; };
      const q = { tocables: [] };
      if (d.caso === 'tanque') {
        // La azotea: losa y murete en dos lados.
        caja([0, TQ.y0 - 0.1, 0], [3.4, 0.16, 2.8], OBJ.piso);
        caja([0, TQ.y0 + 0.16, -1.34], [3.4, 0.36, 0.12], OBJ.muroBajo); caja([-1.64, TQ.y0 + 0.16, 0], [0.12, 0.36, 2.7], OBJ.muroBajo);
        const medio = TQ.y0 + TQ.alto / 2;
        q.agua = cil([0, 0, 0], TQ.r - 0.03, 1, OBJ.agua);
        const vidrio = pon(new T.CylinderGeometry(TQ.r, TQ.r, TQ.alto, h.SEG, 1, true), OBJ.vidrio, [0, medio, 0], { transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false });
        vidrio.renderOrder = 3;
        for (const y of [TQ.y0, TQ.y0 + TQ.alto]) { const a = pon(new T.TorusGeometry(TQ.r, 0.03, 8, h.SEG), OBJ.aceroOsc, [0, y, 0]); a.rotation.x = Math.PI / 2; }
        q.chorros = [];
        // Los caños rodean el borde: al girar se cuentan todos.
        for (let i = 0; i < d.n; i++) {
          const a = 2 * Math.PI * i / d.n + 0.5, c = Math.cos(a), s = Math.sin(a), R = TQ.r + 0.12, y = TQ.y0 + TQ.alto + 0.22;
          barra([c * R, TQ.y0, s * R], [c * R, y, s * R], 0.035, color('c-o')); barra([c * (R + 0.03), y, s * (R + 0.03)], [c * 0.55, y, s * 0.55], 0.045, color('c-o'));
          q.chorros.push(cil([c * 0.58, 0, s * 0.58], 0.028, 1, OBJ.agua));
        }
      } else if (d.caso === 'engranajes') {
        caja([0.1, EN.mesa - 0.06, 0], [3.7, 0.12, 1.5], OBJ.madera);
        for (const x of [-1.55, 1.75]) for (const z of [-0.55, 0.55]) caja([x, EN.mesa - 0.25, z], [0.12, 0.28, 0.12], OBJ.maderaOsc);
        q.ruedas = d.dientes.map((z, i) => {
          const r = d.radios[i], cx = EN.contacto + (i ? r : -r), g = new T.Group(), sh = new T.Shape();
          rueda(z, r).forEach(([x, y], k) => (k ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
          const geo = new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }); geo.translate(0, 0, -0.08);
          pon(geo, i ? OBJ.laton : OBJ.acero, [0, 0, 0], null, g);
          const cubo = cil([0, 0, 0.02], Math.min(0.11, r * 0.4), 0.3, OBJ.aceroOsc, null, g); cubo.rotation.x = Math.PI / 2;
          // Una marca pintada junto al borde: con ella se cuentan las vueltas.
          const marca = pon(new T.CylinderGeometry(0.045, 0.045, 0.2, 16), color(i ? 'c-o' : 'c-h'), [r - 0.11, 0, 0], null, g); marca.rotation.x = Math.PI / 2;
          g.position.set(cx, 0, 0); grupo.add(g);
          caja([cx, EN.mesa / 2, -0.24], [0.14, -EN.mesa, 0.1], OBJ.maderaOsc);
          const eje = cil([cx, 0, -0.18], 0.05, 0.3, OBJ.aceroOsc); eje.rotation.x = Math.PI / 2;
          if (!i) { const mz = caja([0.17, 0, 0.2], [0.42, 0.07, 0.05], OBJ.aceroOsc, null, g), p = cil([0.34, 0, 0.32], 0.04, 0.24, OBJ.madera, null, g); mz.renderOrder = 0; p.rotation.x = Math.PI / 2; }
          return g;
        });
      } else if (d.caso === 'muro') {
        caja([0.05, MU.y0 - 0.08, -0.1], [3.9, 0.14, 2.6], OBJ.piso);
        // El bloque: un cubo por hora-obrero; los días se alternan en dos tonos para contarlos.
        const c0 = new T.Color(color('c-h')).lerp(new T.Color('#ffffff'), 0.3), c1 = c0.clone().lerp(new T.Color('#ffffff'), 0.4), P = MU.paso;
        const zDe = o => MU.z + (o - (d.n - 1) / 2) * MU.fila;
        q.bloque = varias(new T.BoxGeometry(0.115, 0.115, 0.15), '#ffffff', d.cubos.map(([dia, hora, o]) => [MU.x0 + (dia + 0.5) * P, MU.y0 + (hora + 0.5) * P, zDe(o)]));
        d.cubos.forEach((c, i) => q.bloque.setColorAt(i, c[0] % 2 ? c1 : c0));
        const L = Math.ceil(d.dias) * P, A = d.h * P, z1 = MU.z + d.n * MU.fila / 2, z0 = MU.z - d.n * MU.fila / 2, x0 = MU.x0, y0 = MU.y0 + 0.01;
        const borde = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(L, A, z1 - z0)), new T.LineBasicMaterial({ color: new T.Color(h.varCss('--ink', '#2d2340')) }));
        borde.position.set(x0 + L / 2, y0 + A / 2, MU.z); grupo.add(borde);
        // Sus tres medidas, cada una con el color de su magnitud.
        barra([x0, y0, z1 + 0.06], [x0 + L, y0, z1 + 0.06], 0.022, color('c-i')); barra([x0 + L + 0.05, y0, z1], [x0 + L + 0.05, y0 + A, z1], 0.022, color('c-d')); barra([x0 - 0.06, y0, z0], [x0 - 0.06, y0, z1], 0.022, color('c-o'));
        // Un obrero al comienzo de su fila.
        const ob = Array.from({ length: d.n }, (_, o) => [x0 - 0.24, zDe(o)]);
        varias(new T.CylinderGeometry(0.05, 0.06, 0.26, 12), OBJ.overol, ob.map(([x, z]) => [x, MU.y0 + 0.13, z]));
        varias(new T.SphereGeometry(0.05, 12, 10), '#b98660', ob.map(([x, z]) => [x, MU.y0 + 0.3, z]));
        varias(new T.CylinderGeometry(0.035, 0.066, 0.05, 12), color('c-o'), ob.map(([x, z]) => [x, MU.y0 + 0.36, z]));
        // El muro, atrás: 96 bloques de ladrillo, uno por hora-obrero, en hiladas trabadas.
        q.muro = varias(new T.BoxGeometry(0.225, 0.13, 0.16), OBJ.ladrillo, d.cubos.map((_, i) => { const f = Math.floor(i / 12); return [-1.3 + (i % 12) * 0.235 + (f % 2) * 0.11, MU.y0 + 0.07 + f * 0.14, -1.05]; }));
      } else {
        const xl = LI.pared - d.n * LI.metro, lado = d.n * LI.cuadro, y = LI.y, alPiso = -0.95;
        caja([0, alPiso - 0.06, 0], [3.4, 0.1, 2.1], OBJ.piso);
        // La pared solo se ve de frente (cara de un lado): desde atrás no tapa la luz.
        const pared = pon(new T.PlaneGeometry(2.1, 2.1), OBJ.pared, [LI.pared + 0.01, y, 0]); pared.rotation.y = -Math.PI / 2;
        const luz = new T.Mesh(new T.PlaneGeometry(lado, lado), new T.MeshBasicMaterial({ color: new T.Color(OBJ.pared).lerp(new T.Color(OBJ.luz), 0.3 + 0.7 / (d.n * d.n)) }));
        luz.rotation.y = -Math.PI / 2; luz.position.set(LI.pared, y, 0); grupo.add(luz);
        const red = []; for (let i = -3; i <= 3; i++) { const w = i * LI.cuadro, m = 3 * LI.cuadro, x = LI.pared - 0.008; const o = d.n % 2 ? LI.cuadro / 2 : 0; if (Math.abs(w + o) <= m) red.push(V(x, y + w + o, -m), V(x, y + w + o, m), V(x, y - m, w + o), V(x, y + m, w + o)); }
        if (d.n % 2) red.push(V(LI.pared - 0.008, y - 0.75, -0.9), V(LI.pared - 0.008, y - 0.75, 0.9), V(LI.pared - 0.008, y - 0.9, -0.75), V(LI.pared - 0.008, y + 0.9, -0.75));
        lineas(red, '#dfe4f0');
        const haz = pon(new T.CylinderGeometry(0, lado / Math.SQRT2, d.n * LI.metro, 4, 1, true), OBJ.luz, [0, 0, 0], { transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false });
        haz.rotation.set(0, 0, Math.PI / 2); haz.geometry.rotateY(Math.PI / 4); haz.position.set((xl + LI.pared) / 2, y, 0);
        const fin = d.rayos.map(([a, b]) => [LI.pared - 0.02, y + a * lado, b * lado]);
        lineas(fin.flatMap(p => [V(xl, y, 0), V(...p)]), '#d9a93a');
        varias(new T.SphereGeometry(0.022, 8, 6), color('c-i'), fin);
        q.viajan = varias(new T.SphereGeometry(0.026, 8, 6), OBJ.casco, fin); q.fin = fin; q.origen = [xl, y, 0];
        // La linterna en su trípode y una raya en el piso por cada metro.
        const cu = cil([xl - 0.25, y, 0], 0.07, 0.3, OBJ.aceroOsc); cu.rotation.z = Math.PI / 2;
        const boca = pon(new T.CylinderGeometry(0.07, 0.12, 0.12, h.SEG), OBJ.casco, [xl - 0.06, y, 0]); boca.rotation.z = Math.PI / 2;
        for (const a of [0, 2.1, 4.2]) barra([xl - 0.25, y - 0.05, 0], [xl - 0.25 + 0.2 * Math.cos(a), alPiso, 0.2 * Math.sin(a)], 0.018, OBJ.aceroOsc);
        barra([xl, alPiso + 0.02, 0.75], [LI.pared, alPiso + 0.02, 0.75], 0.022, color('c-o'));
        for (let i = 0; i <= d.n; i++) caja([LI.pared - i * LI.metro, alPiso + 0.03, 0.75], [0.03, 0.05, 0.16], color('c-o'));
      }
      const st = sitios(d);
      q.rot = d.rotulos.map((t, i) => { const c = COLS[d.caso][i]; return h.etiqueta(V(...st[i]), t, c ? { color: c } : {}); });
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      if (d.caso === 'tanque') {
        const a = Math.max(0.001, TQ.alto * d.nivel), arriba = TQ.y0 + TQ.alto + 0.2, L = arriba - TQ.y0 - a;
        q.agua.scale.y = a; q.agua.position.y = TQ.y0 + a / 2;
        for (const c of q.chorros) { c.visible = d.abierto; c.scale.y = L; c.position.y = arriba - L / 2; }
      } else if (d.caso === 'engranajes') q.ruedas.forEach((g, i) => { g.rotation.z = d.angulos[i] + (i ? desfase(d.dientes[1]) : 0); });
      else if (d.caso === 'muro') { for (const m of [q.bloque, q.muro]) { m.count = d.hechas; m.visible = d.hechas > 0; } }
      else { const M = new T.Matrix4(); q.fin.forEach((p, i) => q.viajan.setMatrixAt(i, M.makeTranslation(...p.map((v, j) => q.origen[j] + (v - q.origen[j]) * d.t)))); q.viajan.instanceMatrix.needsUpdate = true; }
      const st = sitios(d);
      q.rot.forEach((el, i) => h.moverEtiqueta(el, new T.Vector3(...st[i]), d.rotulos[i]));
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'ari-proporcion-3d', dibujar: plano, alt, montar, forma, rueda, desfase, sitios, OBJ, VAR };
});
