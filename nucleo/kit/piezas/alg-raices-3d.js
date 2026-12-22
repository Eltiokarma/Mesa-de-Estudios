/*
 * Pieza «alg-raices-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2 y §7): un objeto cuyo volumen depende de x (bandeja, jardinera,
 * lata bajo un cono, pecera) y, al lado, un tubo que compara lo que cabe (azul) con el volumen pedido (raya ocre).
 * No calcula (regla 1): datos = nucleo/raices3d.js, escena().datos. Colores: x en turquesa mientras se prueba y en violeta
 * cuando es raíz; el volumen pedido, que es un coeficiente, en ocre. El tubo no está a escala del objeto (lo dice la consigna).
 * Los objetos son de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, () => (nodo ? require('../../raices3d.js') : root.Raices3D));
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const OBJ = { lleno: '#4f93d1', mesa: '#c9a272', mesaOsc: '#7a6350', carton: '#e3c79b', recorte: '#d3b27e', madera: '#a9794c', papel: '#e58fa8', lata: '#a9b2bb', vidrio: '#b9cfdb', tijera: '#5b6570', tijeraOsc: '#aab4bf', mango: '#b8574f', hoja: '#5f9a57', pez: '#f0b13c', arena: '#e8d9b5' };
  const ESC = { bandeja: 0.08, jardinera: 0.15, lata: 0.13, pecera: 0.175 };   // unidades de la escena por cm
  const PISOS = { bandeja: -0.85, jardinera: -1.15, lata: -1.25, pecera: -1.25 }, TX = 2.1, TALTO = 2.3, TRAD = 0.24, MIN = 0.012, CX = -0.6, REG = 0.7;
  const VISTA = { bandeja: { giro: -24, inclinacion: 32 }, jardinera: { giro: -30, inclinacion: 26 }, lata: { giro: -20, inclinacion: 14 }, pecera: { giro: -18, inclinacion: 14 } };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const n = v => Math.round(v * 10) / 10;
  const alt = d => d.alt;
  const med = (d, id) => (d.medidas.find(m => m.id === id) || {}).v;
  const altoTubo = (d, V) => TALTO * 0.88 * V / d.mayor;

  // Rótulos: posición en cm del objeto (x, alto, z) y texto. x va en violeta cuando cumple el pedido.
  function rotulos(d) {
    const cx = d.cumple ? 'c-f' : 'c-i', c = v => motor().num(v), x = d.x;
    const m = id => d.medidas.find(q => q.id === id), W = id => med(d, id) / 2;
    const r = (en, id) => ({ en, texto: `${id}${m(id).de === 'x' ? ' x =' : ''} ${c(m(id).v)} cm`, color: m(id).de === 'x' ? cx : null });
    const vol = (y, texto) => ({ en: [0, y, 0], texto: `V = ${texto}`, color: null });
    if (d.caso === 'bandeja') return [vol(Math.max(15, x + 9), 'x(48 − 2x)(30 − 2x)'), r([0, 0, 18], 'largo'), r([-27, 0, 0], 'ancho'), r([W('largo') + 1.5, x / 2, W('ancho') + 1.5], 'alto')];
    if (d.caso === 'jardinera') return [vol(18, 'x(x + 9)(15 − x)'), r([0, 0, W('ancho') + 2], 'largo'), r([W('largo') + 2, 0, 0], 'ancho'), r([-W('largo') - 1.5, med(d, 'alto') / 2, W('ancho') + 1.5], 'alto')];
    if (d.caso === 'lata') return [vol(23.5, 'πx²(21 − 2x)'), r([0, -1, 11], 'radio'), r([-10, Math.max(1.5, Math.min(21, med(d, 'alto')) * 0.55) + 2, 0], 'alto')];
    return [vol(17, 'πx²(22,5 − x) / 3'), { en: [-9.5, Math.max(1.5, x), 0], texto: `agua x = ${c(x)} cm`, color: cx }, { en: [0, -0.8, 7.8], texto: 'radio 7,5 cm', color: null }];
  }
  // Los del tubo, en unidades de la escena.
  function rotulosTubo(d) {
    const PISO = PISOS[d.caso];
    const r = (y, texto, color) => ({ en: [TX, PISO + TALTO + y, 0], texto, color });
    return [r(0.62, d.posible ? `cabe ${d.textoV}` : 'no hay lata', null), r(0.24, `pide ${d.textoK}`, 'c-o')];
  }

  // Sube o baja los rótulos que se pisan (cajas en píxeles) hasta que ninguno toque a otro.
  function separar(cajas, H) {
    const y = cajas.map(c => c.y), puestos = [];
    const choca = (i, v) => puestos.some(q => Math.abs(cajas[q].x - cajas[i].x) < (cajas[q].w + cajas[i].w) / 2 + 3 && Math.abs(y[q] - v) < (cajas[q].h + cajas[i].h) / 2 + 2);
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const m = cajas[i].h / 2 + 2, libre = v => v >= m && v <= H - m && !choca(i, v);
      for (let k = 0; k < 80 && !libre(y[i]); k++) { const p = (k >> 1) * 3 + 3; y[i] = Math.max(m, Math.min(H - m, cajas[i].y + (k % 2 ? p : -p))); }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano: el objeto visto un poco desde arriba ----------
  function dibujar(d) {
    const E = d.caso === 'bandeja' ? 3.6 : d.caso === 'pecera' ? 8 : 6.6, X0 = 112, Y0 = 196, L = 60;
    const P = (x, y, z) => [n(X0 + (x - z * 0.45) * E), n(Y0 - (y - z * 0.4) * E)];
    const pol = (ps, c, o, cl) => `<polygon${cl ? ` class="${cl}"` : ''} points="${ps.map(p => p.join()).join(' ')}" fill="${c}" fill-opacity="${o}" stroke="currentColor" stroke-width="1"/>`;
    const s = [];
    const caja = (a, b, h, c, o) => { const [x, z] = [a / 2, b / 2];
      s.push(pol([P(-x, 0, z), P(x, 0, z), P(x, h, z), P(-x, h, z)], c, o, 'kit-cuerpo'), pol([P(x, 0, z), P(x, 0, -z), P(x, h, -z), P(x, h, z)], c, o), pol([P(-x, h, z), P(x, h, z), P(x, h, -z), P(-x, h, -z)], c, o)); };
    if (d.caso === 'bandeja') { const q = [P(-24, 0, 15), P(24, 0, 15), P(24, 0, -15), P(-24, 0, -15)]; s.push(`<polygon points="${q.map(p => p.join()).join(' ')}" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>`); }
    if (!d.posible) s.push(`<text x="${X0}" y="${Y0 - 20}" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">Esa lata no existe</text>`);
    else if (d.caso === 'lata') { const r = d.x * E, h = med(d, 'alto') * E;
      s.push(`<path class="kit-cuerpo" d="M${n(X0 - r)} ${n(Y0 - h)}V${Y0}A${n(r)} ${n(r * 0.25)} 0 0 0 ${n(X0 + r)} ${Y0}V${n(Y0 - h)}" fill="${OBJ.lleno}" fill-opacity="0.6" stroke="currentColor"/><ellipse cx="${X0}" cy="${n(Y0 - h)}" rx="${n(r)}" ry="${n(r * 0.25)}" fill="${OBJ.lata}" stroke="currentColor"/>`); }
    else if (d.caso === 'pecera') { const R = 7.5 * E, cy = Y0 - R, y = Y0 - d.x * E, w = Math.sqrt(Math.max(0, d.x * (15 - d.x))) * E;
      s.push(`<path class="kit-cuerpo" d="M${n(X0 - w)} ${n(y)}A${R} ${R} 0 ${d.x > 7.5 ? 1 : 0} 0 ${n(X0 + w)} ${n(y)}Z" fill="${OBJ.lleno}" fill-opacity="0.6"/><circle cx="${X0}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="1.5"/>`); }
    else caja(med(d, 'largo'), med(d, 'ancho'), med(d, 'alto'), OBJ.lleno, 0.45);
    if (d.caso === 'lata') s.push(`<polygon points="${X0 - 10.5 * E},${Y0} ${X0 + 10.5 * E},${Y0} ${X0},${Y0 - 21 * E}" fill="${OBJ.papel}" fill-opacity="0.18" stroke="currentColor"/>`);
    const T = v => n(Y0 - altoTubo(d, v) * L), xt = 262;
    if (d.posible) s.push(`<rect class="kit-tubo" x="${xt - 13}" y="${T(d.V)}" width="26" height="${n(Y0 - T(d.V))}" fill="${OBJ.lleno}" fill-opacity="0.7"/>`);
    s.push(`<rect x="${xt - 13}" y="${n(Y0 - TALTO * L)}" width="26" height="${n(TALTO * L)}" fill="none" stroke="currentColor"/>`, `<line class="kit-pedido" x1="${xt - 20}" y1="${T(d.K)}" x2="${xt + 20}" y2="${T(d.K)}" stroke="var(--c-o, ${VAR['c-o']})" stroke-width="3.5"/>`);
    const rot = rotulos(d).map((r, i) => ({ r, x: X0, y: 214 + 15 * i })).concat(rotulosTubo(d).map((r, i) => ({ r, x: xt, y: 214 + 15 * i })));
    s.push(...rot.map(q => `<text x="${q.x}" y="${q.y}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${q.r.color ? `var(--${q.r.color}, ${VAR[q.r.color]})` : 'currentColor'}">${esc(q.r.texto)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 250" width="320" height="250" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d), vista: d => VISTA[d.caso], clave: d => d.caso, distancia: () => 8,
    construir(T, grupo, d, e, h) {
      const PISO = PISOS[d.caso], osc = h.oscuro(), k = ESC[d.caso], C3 = c => new T.Color(c), linea = osc ? '#efe7da' : '#4d4036';
      const cv = c => h.varCss(`--${c}`, VAR[c]), gris = osc ? OBJ.tijeraOsc : OBJ.tijera;   // el gris oscuro se perdía en tema oscuro
      const V3 = p => new T.Vector3(CX + p[0] * k, PISO + p[1] * k, p[2] * k);
      const poner = (geo, c, p, o) => { const m = new T.Mesh(geo, h.material(c, o)); m.raycast = () => {}; if (p) m.position.copy(p); grupo.add(m); return m; };   // sin raycast: ningún rótulo se atenúa
      const g = v => Math.max(MIN, v * k);                                       // una medida 0 queda como lámina fina
      const caja = (t, p, c, o) => poner(new T.BoxGeometry(g(t[0]), g(t[1]), g(t[2])), c, V3(p), o);
      const bordes = (m, c) => { const l = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: C3(c || linea) })); l.position.copy(m.position); l.quaternion.copy(m.quaternion); grupo.add(l); return l; };
      const traza = (ps, c) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(ps), new T.LineBasicMaterial({ color: C3(c || linea) })); grupo.add(l); };
      const cil = (r1, r2, a, p, c, o, seg) => poner(new T.CylinderGeometry(r1, r2, a, seg || h.SEG * 2), c, p, o);
      const lleno = { transparent: true, opacity: 0.72 }, claro = o => ({ transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
      // Mesada redonda: sin paredes, así nada tapa la figura al girar.
      cil(3, 3, 0.12, new T.Vector3(0, PISO - 0.09, 0), osc ? OBJ.mesaOsc : OBJ.mesa, undefined, 48).scale.z = 0.68;

      if (d.caso === 'bandeja') {
        const L = med(d, 'largo'), A = med(d, 'ancho'), x = d.x, gr = 0.5;
        // La cartulina de partida, punteada, y los cuatro cuadrados cortados en sus esquinas.
        traza([[-24, -15], [24, -15], [24, -15], [24, 15], [24, 15], [-24, 15], [-24, 15], [-24, -15]].map(([a, b]) => V3([a, 0.15, b])));
        if (x > 0) for (const a of [-1, 1]) for (const b of [-1, 1]) bordes(caja([x, 0.1, x], [a * (24 - x / 2), 0.1, b * (15 - x / 2)], OBJ.recorte, claro(0.55)));
        caja([L, 0.4, A], [0, 0.2, 0], OBJ.carton);
        if (x > 0) {
          for (const b of A > 0 ? [-1, 1] : [0]) bordes(caja([L, x, gr], [0, x / 2, b * (A / 2 - gr / 2)], OBJ.carton));
          if (A > 0) for (const a of [-1, 1]) bordes(caja([gr, x, A], [a * (L / 2 - gr / 2), x / 2, 0], OBJ.carton));
          if (A > 0) caja([L - 2 * gr, x - 0.4, A - 2 * gr], [0, x / 2, 0], OBJ.lleno);
        }
        // Tijeras, al costado de la cartulina.
        for (const [i, s] of [[0, 1], [1, -1]]) { const m = caja([13, 0.4, 1.1], [14, 0.5 + i * 0.4, 21.5], gris); m.rotation.y = s * 0.2; }
        for (const s of [-1, 1]) { const m = poner(new T.TorusGeometry(2 * k, 0.55 * k, 8, 20), OBJ.mango, V3([5.4, 0.7, 21.5 + s * 2.2])); m.rotation.x = Math.PI / 2; }
      } else if (d.caso === 'jardinera') {
        const L = med(d, 'largo'), A = med(d, 'ancho'), H = med(d, 'alto'), gr = 0.5;
        if (H > 0 && A > 0) {
          for (const b of [-1, 1]) bordes(caja([L, H, gr], [0, H / 2, b * (A / 2 + gr / 2)], OBJ.madera));
          for (const a of [-1, 1]) bordes(caja([gr, H, A], [a * (L / 2 + gr / 2), H / 2, 0], OBJ.madera));
          caja([L, H * 0.97, A], [0, H * 0.485, 0], OBJ.lleno);
          // Juntas de las tablas en las dos caras largas.
          for (const y of [1 / 3, 2 / 3]) for (const b of [-1, 1]) traza([V3([-L / 2, H * y, b * (A / 2 + gr + 0.05)]), V3([L / 2, H * y, b * (A / 2 + gr + 0.05)])]);
        } else bordes(caja([L, H, A], [0, H / 2, 0], OBJ.madera));
        // Regadera, para reconocer que es del jardín. Va delante y achicada (REG): la jardinera más grande llega a z = 8 y su
        // línea de medida a z = 9, así que no la toca con ningún x, y queda dentro de la mesada, que no la corta al girar.
        const rg = [8, 0, 11.2], q = REG * k;
        cil(2.3 * q, 2.8 * q, 5 * q, V3([rg[0], 2.5 * REG, rg[2]]), OBJ.hoja);
        const pico = cil(0.4 * q, 0.6 * q, 6 * q, V3([rg[0] - 4.4 * REG, 3.8 * REG, rg[2]]), OBJ.hoja, undefined, 10); pico.rotation.z = 0.9;
        poner(new T.TorusGeometry(2 * q, 0.35 * q, 8, 20), OBJ.hoja, V3([rg[0] + 2.4 * REG, 3.4 * REG, rg[2]]));
      } else if (d.caso === 'lata') {
        const { r: R, h: HC } = motor().CONO, x = d.x, H = med(d, 'alto');
        if (d.posible) {
          if (x > 0) {
            cil(g(x) * 0.97, g(x) * 0.97, g(H), V3([0, H / 2, 0]), OBJ.lleno, lleno);
            for (const y of H > 0 ? [0, H] : [0]) { const a = poner(new T.TorusGeometry(g(x), 0.022, 8, 48), OBJ.lata, V3([0, y, 0])); a.rotation.x = Math.PI / 2; }
            const p = new T.Mesh(new T.CylinderGeometry(g(x), g(x), g(H), 48, 1, true), h.material(OBJ.lata, claro(0.25))); p.raycast = () => {}; p.position.copy(V3([0, H / 2, 0])); grupo.add(p);
            // El radio, dibujado en la base.
            const b = h.barra(V3([0, 0.15, 0]), V3([0, 0.15, x]), 0.03, cv(d.cumple ? 'c-f' : 'c-i')); b.raycast = () => {}; grupo.add(b);
          } else cil(0.02, 0.02, g(H), V3([0, H / 2, 0]), OBJ.lata);
        }
        const cono = poner(new T.CylinderGeometry(0, R * k, HC * k, 48, 1, true), OBJ.papel, V3([0, HC / 2, 0]), claro(0.26)); cono.renderOrder = 4;
        const base = poner(new T.TorusGeometry(R * k, 0.02, 8, 48), OBJ.papel, V3([0, 0, 0])); base.rotation.x = Math.PI / 2;
        traza([0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => { const a = i * Math.PI / 4; return [V3([R * Math.cos(a), 0, R * Math.sin(a)]), V3([0, HC, 0])]; }), OBJ.papel);
        poner(new T.SphereGeometry(0.1, 16, 12), OBJ.pez, V3([0, HC + 0.6, 0]));
      } else {
        const R = motor().ESFERA, x = d.x, c = V3([0, R, 0]);
        if (x > 0) {
          const pts = []; const a1 = Math.acos((R - x) / R);
          for (let i = 0; i <= 28; i++) { const a = a1 * i / 28; pts.push(new T.Vector2(Math.max(0, R * Math.sin(a)) * k * 0.985, -R * Math.cos(a) * k * 0.985)); }
          pts.push(new T.Vector2(0, (x - R) * k * 0.985));
          poner(new T.LatheGeometry(pts, h.SEG * 2), OBJ.lleno, c, { transparent: true, opacity: 0.6, side: T.DoubleSide });
          const w = Math.sqrt(Math.max(0, x * (2 * R - x)));
          if (w > 0.2) { const o = poner(new T.TorusGeometry(w * k, 0.02, 8, 48), cv(d.cumple ? 'c-f' : 'c-i'), V3([0, x, 0])); o.rotation.x = Math.PI / 2; }
        }
        if (x >= 5) {
          const p = poner(new T.SphereGeometry(1.1 * k, 16, 12), OBJ.pez, V3([1.5, x * 0.5, 1])); p.scale.set(1.5, 1, 0.6);
          const q = poner(new T.ConeGeometry(0.9 * k, 1.4 * k, 12), OBJ.pez, V3([-0.7, x * 0.5, 1])); q.rotation.z = -Math.PI / 2; q.scale.z = 0.4;
        }
        const v = poner(new T.SphereGeometry(R * k, 32, 24), OBJ.vidrio, c, claro(0.2)); v.renderOrder = 4;
        const pie = poner(new T.TorusGeometry(2.6 * k, 0.05, 8, 40), gris, V3([0, 0.4, 0])); pie.rotation.x = Math.PI / 2;
        // Regla vertical pegada a la pecera: una raya cada 5 cm.
        traza([[-R, 0, -0.01], [-R, 15, -0.01], ...[0, 5, 10, 15].flatMap(y => [[-R, y, 0], [-R + 0.8, y, 0]])].map(V3));
      }

      // El tubo: lo que cabe, en azul; lo que se pide, en la raya ocre.
      const tb = y => new T.Vector3(TX, y, 0);
      if (d.posible && d.V > 0) cil(TRAD * 0.9, TRAD * 0.9, altoTubo(d, d.V), tb(PISO + altoTubo(d, d.V) / 2), OBJ.lleno);
      const tubo = poner(new T.CylinderGeometry(TRAD, TRAD, TALTO, h.SEG * 2, 1, true), OBJ.vidrio, tb(PISO + TALTO / 2), claro(0.28)); tubo.renderOrder = 4;
      for (const y of [PISO, PISO + TALTO]) { const a = poner(new T.TorusGeometry(TRAD, 0.02, 8, 32), gris, tb(y)); a.rotation.x = Math.PI / 2; }
      const raya = poner(new T.TorusGeometry(TRAD + 0.03, 0.04, 8, 32), cv('c-o'), tb(PISO + altoTubo(d, d.K))); raya.rotation.x = Math.PI / 2;

      // Líneas de medida de la bandeja y la jardinera, junto a la arista que miden y del color de su rótulo.
      if (d.caso === 'bandeja' || d.caso === 'jardinera') {
        const L = med(d, 'largo') / 2, A = med(d, 'ancho') / 2, H = med(d, 'alto'), b = d.caso === 'bandeja', rs = rotulos(d).slice(1);
        const lz = b ? 16.5 : A + 1.5, ax = b ? -25.5 : L + 1.5, hx = (b ? 1 : -1) * (L + 1.2);
        [[[-L, 0.3, lz], [L, 0.3, lz]], [[ax, 0.3, -A], [ax, 0.3, A]], [[hx, 0, A + 1.2], [hx, H, A + 1.2]]].forEach(([p, q], i) => {
          if (V3(p).distanceTo(V3(q)) < 0.02) return;
          const m = h.barra(V3(p), V3(q), 0.018, rs[i].color ? cv(rs[i].color) : linea); m.raycast = () => {}; grupo.add(m);
        });
      }

      const rots = rotulos(d).map(r => ({ r, pos: V3(r.en) })).concat(rotulosTubo(d).map(r => ({ r, pos: new T.Vector3(...r.en) })))
        .map(q => Object.assign(q, { el: h.etiqueta(q.pos, q.r.texto, q.r.color ? { color: q.r.color } : {}) }));
      tubo.onBeforeRender = (rr, es, camara) => {
        const W = rr.domElement.clientWidth, H = rr.domElement.clientHeight; if (!W || !H) return;
        const nd = [], cs = rots.map((q, i) => { const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          // La fórmula (el primer rótulo) no mide ningún sitio: va fija arriba a la izquierda, y así no tapa el objeto visto desde arriba.
          if (i === 0) { v.x = 2 * (w / 2 + 6) / W - 1; return { x: w / 2 + 6, y: a / 2 + 6, w, h: a }; }
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a }; });
        separar(cs, H).forEach((y, i) => { nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(rots[i].el, grupo.worldToLocal(nd[i].unproject(camara))); });
      };
      return { tocables: [], aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-raices-3d', dibujar, alt, montar, rotulos, rotulosTubo, separar, OBJ, VAR };
});
