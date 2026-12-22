/*
 * Pieza «geo-circunferencia-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): la circunferencia en cinco lugares: un
 * anfiteatro, una carreta en un camino, un puente de piedra en arco, una bola de helado en su cono y una faja entre dos
 * poleas. No calcula geometría (regla 1): puntos, largos y ángulos llegan de nucleo/circunferencia3d.js; aquí solo se
 * arma el lugar y se mueve.
 *
 * datos = { caso, vista, distancia, centro, escala, alt,
 *   lineas: [{ id, de, a, color, rotulo, etq, grosor }], arcos: [{ id, pts, color, grosor }],
 *   rotulos: [{ p, t, color }], puntos: [p…]  y lo propio de cada caso (P, giro, bote, T, dientes…) }
 * Las líneas de medida se ven a través de los objetos. Los rótulos son HTML y se separan en cada cuadro, también al girar
 * con el dedo. Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const OBJ = {
    piedra: '#cbbfae', piedraOsc: '#8d8171', arena: '#e3d6bd', tablas: '#c9a272', maderaOsc: '#5a4a3e', gente1: '#7f8fae', gente2: '#d9cba6', gente3: '#8a7f95',
    pasto: '#a9bd8a', tierra: '#cdb48f', cerro: '#a3a9b8', agua: '#86b4d6', casco: '#f0e6d2', vela: '#fbf7ee', barquillo: '#dcb679', barquilloOsc: '#5a4a3e',
    vainilla: '#f6ecc9', acero: '#9aa4ae', aceroOsc: '#41474f', hierro: '#7a8094', caucho: '#4a4650', diente: '#e7dfcf', mesa: '#d8c6a8',
  };
  const NOMBRE = { teatro: 'el anfiteatro', carreta: 'la carreta', puente: 'el puente en arco', helado: 'el helado', faja: 'la faja y sus poleas' };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 14 };
  const aEsc = (d, p) => { const k = d.escala || 1, c = d.centro || [0, 0, 0]; return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una circunferencia en un lugar real, en 3D: se gira con el dedo.';

  // ---------- Respaldo plano: el contorno redondo del objeto y las líneas de medida ----------
  const n = x => Math.round(x * 10) / 10, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const aro = (c, r, plano) => Array.from({ length: 49 }, (_, i) => { const g = Math.PI * 2 * i / 48, x = r * Math.cos(g), y = r * Math.sin(g); return plano === 'xz' ? [c[0] + x, c[1], c[2] + y] : [c[0] + x, c[1] + y, c[2]]; });
  function contornos(d) {
    if (d.caso === 'teatro') return [aro(d.O, 10, 'xz')];
    if (d.caso === 'carreta') return [aro(d.O, d.radio)];
    if (d.caso === 'helado') return [aro(d.O, d.radio), aro([0, d.T[1], 0], Math.hypot(d.T[0], d.T[2]), 'xz')];
    if (d.caso === 'faja') return [aro(d.O1, d.r1), aro(d.O2, 20)];
    return [[[-17, -1.5, 2.6], [-12, -1.5, 2.6]].concat(d.arco, [[12, -1.5, 2.6], [17, -1.5, 2.6], [17, d.flecha + 1.5, 2.6], [-17, d.flecha + 1.5, 2.6], [-17, -1.5, 2.6]])];
  }
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 56, p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => p2(p).map(n).join(',')).join(' '), partes = [];
    for (const c of contornos(d)) partes.push(`<polyline data-prueba="1" class="kit-escenario" points="${pts(c)}" fill="${OBJ.piedra}" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/>`);
    for (const l of lista(d.lineas)) partes.push(`<polyline points="${pts([l.de, l.a])}" fill="none" stroke="${col(l.color)}" stroke-width="2.5" stroke-linecap="round"/>`);
    for (const a of lista(d.arcos)) partes.push(`<polyline points="${pts(a.pts)}" fill="none" stroke="${col(a.color)}" stroke-width="2.5"/>`);
    for (const r of rotulosDe(d)) { const q = p2(r.p); partes.push(`<text x="${n(q[0])}" y="${n(q[1])}" text-anchor="middle" fill="${col(r.color)}" font-size="12" font-weight="700">${esc(r.t)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }
  // Todos los rótulos: los sueltos y el de cada línea, en su medio más el corrimiento que pide.
  const rotulosDe = d => lista(d.rotulos).concat(lista(d.lineas).filter(l => l.rotulo).map(l => ({ p: [0, 1, 2].map(i => (l.de[i] + l.a[i]) / 2 + l.etq[i]), t: l.rotulo, color: l.color })));

  // Separa cajas { x, y, w, h } corriéndolas lo menos posible arriba o abajo, sin salir del alto dado.
  function separar(cajas, alto) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.forEach((c, i) => {
      const libre = v => v - c.h / 2 >= 0 && v + c.h / 2 <= (alto || Infinity) && puestos.every(j => Math.abs(cajas[j].x - c.x) >= (cajas[j].w + c.w) / 2 + 2 || Math.abs(y[j] - v) >= (cajas[j].h + c.h) / 2 + 1);
      if (!libre(y[i])) {
        const op = puestos.flatMap(j => [y[j] - (cajas[j].h + c.h) / 2 - 2, y[j] + (cajas[j].h + c.h) / 2 + 2]).filter(libre).sort((a, b) => Math.abs(a - c.y) - Math.abs(b - c.y));
        if (op.length) y[i] = op[0];
      }
      puestos.push(i);
    });
    return y;
  }
  const forma = d => JSON.stringify([d.caso, d.medida, lista(d.lineas).map(l => [l.id, l.rotulo]), lista(d.rotulos).map(r => r.color || '')]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: d => d.distancia || 8.6,
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), osc = h.oscuro(), mat = (c, o) => h.material(c, o);
      const tinta = h.varCss('--ink', '#2d2340'), color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const pon = (geo, m, p, padre) => { const x = new T.Mesh(geo, m); x.position.copy(p ? V(p) : new T.Vector3()); (padre || grupo).add(x); return x; };
      const caja = (p, t, c, o) => pon(new T.BoxGeometry(t[0] * k, t[1] * k, t[2] * k), mat(c, o), p);
      const cil = (p, r1, r2, alto, c, o) => pon(new T.CylinderGeometry(r1 * k, r2 * k, alto * k, h.SEG), mat(c, o), p);
      const acostar = m => { m.rotation.x = Math.PI / 2; return m; };
      // Copias de una misma forma en una sola malla: [{ p, r: [x, y, z], s }]
      const aux = new T.Object3D();
      const copias = (geo, c, xs, padre, local) => {
        const m = new T.InstancedMesh(geo, mat(c), xs.length); m.frustumCulled = false;
        xs.forEach((q, i) => { aux.position.copy(local ? new T.Vector3(...q.p.map(x => x * k)) : V(q.p)); aux.rotation.set(...(q.r || [0, 0, 0])); aux.scale.setScalar(q.s || 1); aux.updateMatrix(); m.setMatrixAt(i, aux.matrix); });
        (padre || grupo).add(m); return m;
      };
      const rayas = (pares, c, padre) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pares), new T.LineBasicMaterial({ color: new T.Color(c) })); (padre || grupo).add(l); return l; };
      const vivos = { ruedas: [], tocables: [] };
      const nombra = (o, texto) => { o.userData.texto = texto; vivos.tocables.push(o); return o; };
      // Rueda con rayos, centrada en su grupo y de cara a z.
      const rueda = (r, ancho, llanta, aroC, rayoC, nr) => {
        const g = new T.Group(), a = new T.Mesh(new T.TorusGeometry((r - llanta) * k, llanta * k, 8, h.SEG * 2), mat(aroC)); a.scale.z = ancho / (2 * llanta); g.add(a);
        copias(new T.BoxGeometry(2 * (r - llanta) * k, llanta * 0.9 * k, llanta * 0.9 * k), rayoC, Array.from({ length: nr }, (_, i) => ({ p: [0, 0, 0], r: [0, 0, Math.PI * i / nr] })), g, true);
        const cubo = new T.Mesh(new T.CylinderGeometry(r * 0.13 * k, r * 0.13 * k, ancho * 1.15 * k, h.SEG), mat(aroC)); cubo.rotation.x = Math.PI / 2; g.add(cubo);
        grupo.add(g); return g;
      };

      if (d.caso === 'teatro') {
        cil([0, -0.25, 0], 14.6, 14.9, 0.3, osc ? OBJ.piedraOsc : OBJ.arena);
        // Gradas: un perfil escalonado que da casi media vuelta alrededor del público.
        const perfil = [[10.5, -0.1], [10.5, 0.5], [11.5, 0.5], [11.5, 1], [12.5, 1], [12.5, 1.5], [13.5, 1.5], [13.5, 2], [14.5, 2], [14.5, -0.1]].map(([x, y]) => new T.Vector2(x * k, y * k));
        pon(new T.LatheGeometry(perfil, h.SEG * 2, rad(-98), rad(196)), mat(OBJ.piedra, { side: T.DoubleSide, flatShading: true }), [0, 0, 0]);
        const gente = [[], [], []];
        for (let fila = 0; fila < 4; fila++) for (let j = 0; j < 22; j++) { if ((j * 7 + fila * 5) % 11 < 4) continue; const g = rad(-90 + 180 * (j + 0.5) / 22), r = 11 + fila; gente[(j + fila * 2) % 3].push({ p: [r * Math.sin(g), 0.85 + fila * 0.5, r * Math.cos(g)] }); }
        gente.forEach((xs, i) => copias(new T.CylinderGeometry(0.16 * k, 0.32 * k, 0.75 * k, 8), OBJ[`gente${i + 1}`], xs));
        copias(new T.SphereGeometry(0.22 * k, 8, 6), OBJ.gente2, gente.flat().map(q => ({ p: [q.p[0], q.p[1] + 0.5, q.p[2]] })));
        // El escenario va detrás de la cuerda AB: tablado, columnas y dintel, sin pared que tape desde atrás.
        const ancho = d.B[0] - d.A[0], zz = d.A[2] - 1.5;
        caja([0, 0.05, zz], [ancho, 0.3, 2.6], OBJ.tablas);
        const nc = 4; copias(new T.CylinderGeometry(0.22 * k, 0.28 * k, 3 * k, 12), OBJ.piedra, Array.from({ length: nc }, (_, i) => ({ p: [d.A[0] + 0.3 + (ancho - 0.6) * i / (nc - 1), 1.7, zz - 1] })));
        caja([0, 3.35, zz - 1], [ancho + 0.4, 0.4, 0.8], OBJ.piedra);
        copias(new T.CylinderGeometry(0.15 * k, 0.4 * k, 1.2 * k, 10), OBJ.maderaOsc, [{ p: [-0.7, 0.8, zz + 0.3] }, { p: [0.8, 0.8, zz] }]);
        copias(new T.SphereGeometry(0.26 * k, 10, 8), OBJ.gente2, [{ p: [-0.7, 1.6, zz + 0.3] }, { p: [0.8, 1.6, zz] }]);
        // Quien mira desde P.
        const g = new T.Group(); const cu = new T.Mesh(new T.CylinderGeometry(0.2 * k, 0.42 * k, 1 * k, 12), mat(OBJ.gente3)); cu.position.y = 0.5 * k; g.add(cu);
        const ca = new T.Mesh(new T.SphereGeometry(0.3 * k, 12, 10), mat(OBJ.gente2)); ca.position.y = 1.2 * k; g.add(ca); grupo.add(g); vivos.mira = nombra(g, 'Quien mira desde P');
      } else if (d.caso === 'carreta') {
        const u = d.u, nn = d.n, b = Math.atan2(u[1], u[0]), sobre = (s, a, z) => [u[0] * s + nn[0] * a, u[1] * s + nn[1] * a, z];
        const suelo = (a, alto, z, ancho, c) => { const m = caja(sobre(0, a, z), [300, alto, ancho], c); m.rotation.z = b; return m; };
        suelo(-4, 8, -10, 150, osc ? OBJ.maderaOsc : OBJ.tierra); suelo(-3.6, 8, -112, 54, OBJ.pasto); suelo(-3.6, 8, 78, 26, OBJ.pasto);
        const postes = Array.from({ length: 7 }, (_, i) => ({ p: sobre(-138 + 46 * i, 18, -96) }));
        copias(new T.BoxGeometry(5 * k, 40 * k, 5 * k), OBJ.maderaOsc, postes);
        for (const a of [16, 30]) { const m = caja(sobre(0, a, -92.5), [290, 4, 2], OBJ.tablas); m.rotation.z = b; }
        copias(new T.IcosahedronGeometry(4 * k, 0), OBJ.piedraOsc, [[-110, 52], [-62, 48], [30, 56], [96, 50], [118, -72], [-88, -70], [12, -74]].map(([s, z], i) => ({ p: sobre(s, 1, z), s: 0.7 + (i % 3) * 0.3 })));
        vivos.ruedas = [[rueda(40, 7, 3, OBJ.maderaOsc, OBJ.tablas, 5), 0, 'giro'], [rueda(40, 7, 3, OBJ.maderaOsc, OBJ.tablas, 5), -80, 'giro']];
        // La caja de la carreta: se mueve con el eje y se inclina con el camino. La rueda de adelante queda a la vista.
        const c = new T.Group(), par = (p, t, cc, r) => { const m = new T.Mesh(new T.BoxGeometry(...t.map(x => x * k)), mat(cc)); m.position.set(...p.map(x => x * k)); if (r) m.rotation.z = r; c.add(m); };
        const eje = new T.Mesh(new T.CylinderGeometry(2.5 * k, 2.5 * k, 92 * k, 10), mat(OBJ.aceroOsc)); eje.rotation.x = Math.PI / 2; eje.position.z = -40 * k; c.add(eje);
        par([0, 8, -40], [104, 4, 62], OBJ.tablas); par([0, 19, -10], [104, 16, 3], OBJ.tablas); par([0, 19, -70], [104, 16, 3], OBJ.tablas); par([-51, 19, -40], [3, 16, 60], OBJ.tablas); par([51, 19, -40], [3, 16, 60], OBJ.tablas);
        for (const z of [-14, -66]) par([78, 6, z], [56, 4, 4], OBJ.maderaOsc);
        for (const [x, z] of [[-24, -40], [14, -36]]) { const m = new T.Mesh(new T.SphereGeometry(17 * k, 14, 10), mat(OBJ.gente2)); m.scale.y = 0.8; m.position.set(x * k, 26 * k, z * k); c.add(m); }
        c.rotation.z = b; grupo.add(c); vivos.carga = nombra(c, 'La carreta: su eje pasa por el centro de las dos ruedas');
      } else if (d.caso === 'puente') {
        // El río corre a lo largo de z, bajo el arco; a los lados, las dos orillas.
        caja([0, -2, 0], [24, 0.6, 30], OBJ.agua, { transparent: true, opacity: 0.58 });
        for (const x of [-1, 1]) { caja([x * 15.6, -1.5, 0], [7.2, 2.2, 30], OBJ.pasto); }
        copias(new T.ConeGeometry(1.5 * k, 4 * k, 9), '#8aa073', [[-15, -8], [-17, -12], [16, -9], [14.5, -13], [17.5, 9], [-17, 10]].map(([x, z], i) => ({ p: [x, 2.4, z], s: 0.8 + (i % 3) * 0.2 })));
        const alto = d.flecha + 1.5, sh = new T.Shape(), q = (x, y) => aEsc(d, [x, y, 0]);
        [[-17, -1.5], [-12, -1.5]].concat(d.arco.map(p => [p[0], p[1]]), [[12, -1.5], [17, -1.5], [17, alto], [-17, alto]]).forEach(([x, y], i) => { const p = q(x, y); if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); });
        const geo = new T.ExtrudeGeometry(sh, { depth: 5.2 * k, bevelEnabled: false }); geo.translate(0, 0, -2.6 * k); grupo.add(new T.Mesh(geo, mat(OBJ.piedra)));
        // Dovelas: las juntas de piedra apuntan al centro del arco.
        const js = []; for (const z of [2.62, -2.62]) for (let i = 0; i < d.arco.length; i += 2) { const p = d.arco[i], w = [(p[0] - d.O[0]) / d.radio, (p[1] - d.O[1]) / d.radio]; js.push(V([p[0], p[1], z]), V([p[0] + w[0] * 1.1, p[1] + w[1] * 1.1, z])); }
        rayas(js, OBJ.piedraOsc);
        for (const z of [-2.35, 2.35]) caja([0, alto + 0.4, z], [34, 0.8, 0.5], OBJ.piedra);
        copias(new T.BoxGeometry(0.9 * k, 1.3 * k, 0.8 * k), OBJ.piedraOsc, [-16, -8, 0, 8, 16].flatMap(x => [-2.35, 2.35].map(z => ({ p: [x, alto + 0.55, z] }))));
        // Bote que pasa por debajo, a lo largo del río.
        const bo = new T.Group(), casco = new T.Mesh(new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(OBJ.casco, { side: T.DoubleSide })); casco.scale.set(1.3 * k, 0.9 * k, 2.8 * k); bo.add(casco);
        const banca = new T.Mesh(new T.BoxGeometry(2.2 * k, 0.15 * k, 0.6 * k), mat(OBJ.maderaOsc)); banca.position.y = -0.15 * k; bo.add(banca);
        const re = new T.Mesh(new T.CylinderGeometry(0.25 * k, 0.45 * k, 1 * k, 10), mat(OBJ.gente1)); re.position.y = 0.3 * k; bo.add(re);
        const cz = new T.Mesh(new T.SphereGeometry(0.32 * k, 10, 8), mat(OBJ.gente2)); cz.position.y = 1 * k; bo.add(cz);
        grupo.add(bo); vivos.bote = nombra(bo, 'Un bote pasa por debajo del arco');
      } else if (d.caso === 'helado') {
        const m = Math.atan2(Math.hypot(d.T[0], d.T[2]), d.T[1]), tan = Math.tan(m), alto = d.T[1] + 0.35, r = alto * tan;
        const bola = pon(new T.SphereGeometry(3 * k, h.SEG * 2, h.SEG), mat(OBJ.vainilla, { transparent: true, opacity: 0.92 }), d.O); nombra(bola, 'La bola de helado: 3 cm de radio');
        // El cono, con su punta en V, translúcido para ver dónde roza la bola.
        pon(new T.CylinderGeometry(r * k, 0, alto * k, h.SEG * 2, 1, true), mat(OBJ.barquillo, { transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }), [0, alto / 2, 0]);
        const js = [], pt = (y, g) => V([y * tan * Math.cos(g), y, y * tan * Math.sin(g)]);
        for (let i = 0; i < 14; i++) for (const s of [-1, 1]) for (let j = 0; j < 8; j++) { const g = Math.PI * 2 * i / 14, a = j / 8, b = (j + 1) / 8; js.push(pt(alto * a, g + s * a * 1.3), pt(alto * b, g + s * b * 1.3)); }
        rayas(js, OBJ.barquilloOsc);
        // Donde la bola roza al cono: una circunferencia completa de puntos de tangencia.
        const roce = pon(new T.TorusGeometry(d.T[1] * tan * k, 0.05 * k, 6, h.SEG * 2), mat(OBJ.barquilloOsc), [0, d.T[1], 0]); roce.rotation.x = Math.PI / 2;
        // Soporte de alambre sobre la mesada, con una taza y una cuchara al fondo.
        const ya = d.T[1] * 0.55, ra = ya * tan + 0.12, ar = pon(new T.TorusGeometry(ra * k, 0.12 * k, 8, h.SEG * 2), mat(OBJ.acero), [0, ya, 0]); ar.rotation.x = Math.PI / 2;
        for (let i = 0; i < 3; i++) { const g = Math.PI * 2 * i / 3 + 0.5; grupo.add(h.barra(V([ra * Math.cos(g), ya, ra * Math.sin(g)]), V([(ra + 0.8) * Math.cos(g), -1.4, (ra + 0.8) * Math.sin(g)]), 0.1 * k, OBJ.acero)); }
        cil([0, -1.55, 0], 6.2, 6.2, 0.3, osc ? OBJ.maderaOsc : OBJ.mesa);
        cil([-3.9, -0.4, -3], 1.1, 0.8, 2, OBJ.hierro); cil([3.6, -0.9, -3.4], 1.3, 1.3, 1, OBJ.vela);
      } else {
        // Taller: banco de madera, dos soportes de hierro, el motor detrás de la polea chica y la faja de caucho.
        caja([40, -112, -10], [290, 8, 90], OBJ.mesa);
        for (const x of [0, 130]) { caja([x, -54, -20], [14, 108, 8], OBJ.hierro); caja([x, -105, -20], [46, 6, 30], OBJ.hierro); }
        const mo = acostar(cil([130, 0, -48], 17, 17, 46, OBJ.acero)); nombra(mo, 'El motor hace girar la polea chica');
        for (const x of [0, 130]) acostar(cil([x, 0, -12], 4, 4, 38, OBJ.aceroOsc));
        caja([-68, -98, -30], [40, 20, 28], OBJ.barquillo);
        const banda = (dr, hueco) => { const xs = d.contorno.map(c => [c.p[0] + c.n[0] * dr, c.p[1] + c.n[1] * dr]); return hueco ? xs.reverse() : xs; };
        const traza = (o, xs) => { xs.forEach(([x, y], i) => { const p = aEsc(d, [x, y, 0]); if (i) o.lineTo(p[0], p[1]); else o.moveTo(p[0], p[1]); }); return o; };
        const sh = traza(new T.Shape(), banda(2.6)); sh.holes.push(traza(new T.Path(), banda(0, true)));
        const geo = new T.ExtrudeGeometry(sh, { depth: 14 * k, bevelEnabled: false }); geo.translate(0, 0, -7 * k); grupo.add(new T.Mesh(geo, mat(OBJ.caucho)));
        vivos.ruedas = [[rueda(d.r1, 13, 3.2, OBJ.hierro, OBJ.acero, 3), 0, 'giro1'], [rueda(20, 13, 3.2, OBJ.hierro, OBJ.acero, 3), 0, 'giro2']];
        vivos.dientes = copias(new T.BoxGeometry(6 * k, 1.6 * k, 14.2 * k), OBJ.diente, d.dientes.map(x => ({ p: x.p })));
      }

      // Medidas: líneas y arcos que se ven a través de los objetos, puntos y rótulos.
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      vivos.lineas = lista(d.lineas).map(l => { const r = 0.024 * (l.grosor || 1), m = sobre(new T.Mesh(new T.CylinderGeometry(r, r, 1, 8), mat(color(l.color)))); grupo.add(m); return m; });
      vivos.arcos = lista(d.arcos).map(a => { const m = sobre(new T.Mesh(new T.BufferGeometry(), mat(color(a.color)))); grupo.add(m); return { m, de: '' }; });
      vivos.puntos = lista(d.puntos).map(() => { const m = sobre(new T.Mesh(new T.SphereGeometry(0.05, 10, 8), mat(tinta))); m.renderOrder = 11; grupo.add(m); return m; });
      vivos.rotulos = rotulosDe(d).map(r => h.etiqueta(V(r.p), r.t, r.color && VAR[r.color] ? { color: r.color } : {}));
      // Al terminar cada cuadro (también si se gira con el dedo) la base ubica los rótulos; justo después se separan.
      if (vivos.lineas[0]) vivos.lineas[0].onAfterRender = () => { if (!vivos.pend) { vivos.pend = true; Promise.resolve().then(() => { vivos.pend = false; acomodar(vivos.rotulos); }); } };
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h);
      vivos.tocables.forEach(o => { o.userData.dice = true; });
      return { tocables: vivos.tocables, aria: alt(d) };
    },
    tocar: o => { while (o && !(o.userData && o.userData.texto)) o = o.parent; return o ? o.userData.texto : ''; },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), eje = new T.Vector3(0, 1, 0);
      lista(d.lineas).forEach((l, i) => { const m = q.lineas[i], a = V(l.de), v = V(l.a).sub(a), L = v.length(); m.visible = L > 1e-6; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(eje, v.normalize()); m.scale.set(1, L, 1); });
      lista(d.arcos).forEach((a, i) => {
        const w = q.arcos[i], clave = JSON.stringify(a.pts); if (w.de === clave) return; w.de = clave;
        // Recta por tramos: la escuadra de 90° conserva su esquina.
        const pts = a.pts.map(V), n1 = pts.length, tramo = new T.CatmullRomCurve3(pts, false, 'catmullrom', n1 === 3 ? 0 : 0.5);
        w.m.geometry.dispose(); w.m.geometry = new T.TubeGeometry(tramo, n1 === 3 ? 16 : n1 - 1, 0.024 * (a.grosor || 1), 6, false);
      });
      lista(d.puntos).forEach((p, i) => q.puntos[i].position.copy(V(p)));
      rotulosDe(d).forEach((r, i) => h.moverEtiqueta(q.rotulos[i], V(r.p), r.t));
      if (d.caso === 'teatro') { const g = Math.atan2(d.P[2], d.P[0]); q.mira.position.copy(V([d.P[0] + 0.5 * Math.cos(g), 0, d.P[2] + 0.5 * Math.sin(g)])); }
      if (d.caso === 'carreta') { q.carga.position.copy(V(d.O)); q.ruedas.forEach(([g, z, c]) => { g.position.copy(V([d.O[0], d.O[1], z])); g.rotation.z = d[c]; }); }
      if (d.caso === 'puente') q.bote.position.copy(V([0, -1.35, d.bote]));
      if (d.caso === 'faja') {
        q.ruedas.forEach(([g, , c], i) => { const o = i ? d.O2 : d.O1; g.position.copy(V([o[0], o[1], 0])); g.rotation.z = d[c]; });
        const o = new T.Object3D(); d.dientes.forEach((x, i) => { o.position.copy(V([x.p[0] + x.n[0] * 2.2, x.p[1] + x.n[1] * 2.2, 0])); o.rotation.set(0, 0, x.g); o.updateMatrix(); q.dientes.setMatrixAt(i, o.matrix); }); q.dientes.instanceMatrix.needsUpdate = true;
      }
      return true;
    },
  };
  function acomodar(els) {
    const vis = els.filter(x => x && x.isConnected && x.style.display !== 'none'); if (!vis.length) return;
    const cs = vis.map(x => { const m = /translate\((-?\d+(?:\.\d+)?)px, (-?\d+(?:\.\d+)?)px\)/.exec(x.style.transform || ''); return { x: m ? +m[1] : 0, y: m ? +m[2] : 0, w: x.offsetWidth, h: x.offsetHeight }; });
    const alto = vis[0].parentElement ? vis[0].parentElement.clientHeight : 0;
    separar(cs, alto).forEach((y, i) => { if (y !== cs[i].y) vis[i].style.transform = `translate(${Math.round(cs[i].x)}px, ${Math.round(y)}px) translate(-50%, -50%)`; });
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-circunferencia-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR, NOMBRE, SPEC };
});
