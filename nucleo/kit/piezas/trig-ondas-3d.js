/*
 * Pieza «trig-ondas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro lugares donde algo sube y baja según
 * y = A sen(Bx + C) + D, y un papel que avanza detrás y guarda la onda. Un muelle con su marea y una lancha, una bicicleta
 * en su soporte con un foco atado a un rayo, un bloque que cuelga de un resorte y una cuerda de guitarra sobre el mástil.
 * De costado se ve la onda en el papel; de canto, solo el vaivén (o la vuelta de la rueda); desde arriba, la forma de la
 * cuerda; por detrás, el papel es un velo y la onda se ve al revés, con el lugar al fondo. No calcula nada (regla 1): las alturas y los puntos vienen de nucleo/ondas3d.js.
 *
 * datos = lo que devuelve Ondas3D.escena(…).datos: { caso, A, B, C, D, x, y, T, largo, zPapel, altoPapel, foco, giro,
 *   puntos, helice, cuerdas, anchoT, marca, textos: { A, D, T, C, y }, alt }
 * Colores: A naranja (de la línea media a la cresta), D verde (del piso a la línea media), T violeta (lo que ocupa una onda
 * en el papel; lo decide B) y C turquesa (la altura en x = 0). La curva va en tinta. Los objetos son de prueba.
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
  const OBJ = {
    papel: '#fffaf0', raya: '#cfc6b8', tinta: '#2d2340', rodillo: '#8a7f78', piso: '#d9d2c7',
    agua: '#5aa7de', arena: '#dcc9a0', arenaSeca: '#eadcb9', taller: '#cfd3d6', mesada: '#e3c9a4', laton: '#d9b65c', vidrio: '#cfe6ec', liquido: '#7cc4dd', marco: '#4a7fd0', asiento: '#33363c', pilote: '#5e4a3c', tabla: '#c2a27c', casco: '#f3f1ec', franja: '#e2645a', cabina: '#bfe0ee',
    corcho: '#f08a7c', llanta: '#33363c', aro: '#c4ccd4', acero: '#9aa4ae', aceroOsc: '#41474f', caja: '#e2645a', luz: '#ffd23f',
    bloque: '#7f9fc4', resorte: '#aab4be', mastil: '#5b3a2a', traste: '#d8dde2', cuerpo: '#e0ac6a', boca: '#3a2a22', cuerda: '#f0d9a0', cuerdaOsc: '#b8924a', lamina: '#f2c97a', hueso: '#f6f0e0',
  };
  const VISTA = { giro: 30, inclinacion: 15 }, K = 0.48, CEN = [-2.35, 3.3, -0.9];
  const vistaDe = d => d.vista || VISTA;
  const aEsc = p => [(p[0] - CEN[0]) * K, (p[1] - CEN[1]) * K, (p[2] - CEN[2]) * K];
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Algo sube y baja, y un papel que avanza detrás guarda la onda.';
  const R_RUEDA = 2.3;
  const VELO = 0.3;   // opacidad del papel visto por detrás

  // Cajas fijas de cada lugar [centro, tamaño, material]; las comparten el plano y el 3D.
  function escenario(d) {
    const L = d.largo, z = d.zPapel, H = d.altoPapel;
    const c = [{ en: [-L / 2, H / 2, z - 0.06], tam: [L, H, 0.06], mat: 'papel' }];
    const caja = (en, tam, mat) => c.push({ en, tam, mat });
    // El suelo del lugar, bajo el objeto y el papel: arena, taller, mesada o mesa de madera.
    const hondo = d.caso === 'cuerda' ? -1 : d.caso === 'marea' ? -0.5 : -0.34;
    const ancho = d.caso === 'cuerda' ? 5.6 : 3.4;
    caja([-2.75, hondo, ancho / 2 - 3.15], [10.2, 0.2, ancho], { marea: 'arenaSeca', rueda: 'taller', resorte: 'mesada', cuerda: 'mesada' }[d.caso]);
    if (d.caso === 'marea') {
      caja([0.65, -0.2, -0.1], [3.1, 0.4, 4.6], 'arena');
      for (const x of [1.15, 2]) for (const zz of [-1.9, 0, 1.9]) caja([x, 3.3, zz], [0.2, 6.6, 0.2], 'pilote');
      caja([1.58, 6.7, 0], [1.3, 0.18, 4.6], 'tabla');
      caja([2, 7.4, -1.9], [0.1, 1.3, 0.1], 'aceroOsc');
      caja([1.65, 7.1, 0.9], [0.6, 0.6, 0.6], 'caja'); caja([1.75, 7.02, 1.75], [0.45, 0.45, 0.45], 'tabla');
      for (const y of [1, 2, 3, 4, 5, 6]) caja([0.98, y, 1.9], [0.06, 0.07, 0.5], 'casco');   // regla de mareas: una marca por metro
    } else if (d.caso === 'rueda') {
      caja([0.6, -0.12, 0], [3, 0.24, 4.8], 'piso');
      caja([0.75, d.D / 2, 0], [0.16, d.D, 0.24], 'aceroOsc'); caja([0.75, 0.08, 0], [0.7, 0.16, 2.4], 'aceroOsc');
      caja([1.6, 0.35, -1.3], [0.7, 0.7, 1.2], 'caja'); caja([1.6, 0.8, -1.3], [0.12, 0.12, 0.6], 'aceroOsc');
    } else if (d.caso === 'resorte') {
      caja([0.6, -0.12, 0], [3, 0.24, 4.8], 'tabla');
      caja([1.3, 0.1, 0], [1.2, 0.2, 2], 'aceroOsc'); caja([1.6, 3.9, 0], [0.16, 7.6, 0.16], 'acero');
      caja([0.75, 7.6, 0], [1.9, 0.16, 0.16], 'acero');
      for (let y = 1; y <= 6; y++) caja([1.45, y, 0], [0.24, 0.04, 0.24], 'aceroOsc');
    } else {
      caja([0.8, -0.35, -1.2], [2.3, 0.7, 2.9], 'mastil');
      c.push({ en: [0.8, -0.5, 1.2], tam: [3.8, 0.7, 3.8], mat: 'cuerpo', redondo: true }, { en: [0.8, -0.13, 1.1], tam: [1.5, 0.02, 1.5], mat: 'boca', redondo: true });
      for (const zz of [-2.1, -1.5, -0.9, -0.3]) caja([0.8, 0.03, zz], [2.3, 0.08, 0.07], 'traste');
      // Cada cuerda se apoya en dos postes: la cejilla, al fondo, y el puente, adelante.
      for (const zz of [-2.4, 2.4]) for (const x of [0, 0.55, 1.1, 1.65]) caja([x, d.D / 2 - 0.05, zz], [0.12, d.D - 0.1, 0.12], 'hueso');
    }
    return c;
  }
  // Medidas fijas junto al borde izquierdo del papel, y las que dependen de los datos.
  // Los rótulos de A y D van detrás del papel y el de T, delante: así no se tapan cuando la escena se mira de canto.
  function medidas(d) {
    const x = -d.largo - 0.35, z = d.zPapel + 0.1;
    return [
      { id: 'D', de: [x, 0, z], a: [x, d.D, z], color: 'c-d', rotulo: d.textos.D, etq: [x, d.D * 0.4, z - 1.3] },
      { id: 'A', de: [x, d.D, z], a: [x, d.D + d.A, z], color: 'c-o', rotulo: d.textos.A, etq: [x, d.D + d.A / 2 + 0.1, z - 1.3] },
      { id: 'T', de: [-d.anchoT, 0.3, z], a: [0, 0.3, z], color: 'c-f', rotulo: d.textos.T, etq: [-Math.max(d.anchoT / 2, 2.1), 0.1, z + 1.8] },
    ];
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => `var(--${c}, ${VAR[c]})`;
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 58;
    const p2 = p => { const q = girar(aEsc(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const silueta = pts => {
      const P = pts.map(p2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], hi = [];
      for (const p of P) { while (lo.length >= 2 && cruz(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of P.slice().reverse()) { while (hi.length >= 2 && cruz(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      return lo.slice(0, -1).concat(hi.slice(0, -1));
    };
    const esq = (en, tam) => { const o = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) o.push([en[0] + a * tam[0] / 2, en[1] + b * tam[1] / 2, en[2] + c * tam[2] / 2]); return o; };
    const rueda = d.caso === 'rueda' ? Array.from({ length: 25 }, (_, k) => p2([0, d.D + R_RUEDA * Math.sin(rad(15 * k)), R_RUEDA * Math.cos(rad(15 * k))])) : null;
    return { W, H, cajas: escenario(d).map(c => ({ puntos: silueta(esq(c.en, c.tam)), mat: c.mat })), rueda,
      agua: d.caso === 'marea' ? silueta(esq([0.65, d.y / 2, -0.1], [2.9, d.y, 4.4])) : null,
      onda: d.puntos.map(p2), helice: d.helice.map(p2), cuerda: d.cuerdas.length ? d.cuerdas[0].map(p2) : null,
      foco: p2(d.foco), marca: p2(d.marca), medidas: medidas(d).map(m => Object.assign({}, m, { de: p2(m.de), a: p2(m.a), etq: p2(m.etq) })) };
  }
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function dibujar(d) {
    const p = plano(d), s = [];
    for (const c of p.cajas) s.push(`<polygon class="kit-escenario" data-prueba="1" points="${pts(c.puntos)}" fill="${OBJ[c.mat]}" stroke="currentColor" stroke-opacity="0.35" stroke-width="0.8"/>`);
    s.push(`<polyline class="kit-onda" points="${pts(p.onda)}" fill="none" stroke="${OBJ.tinta}" stroke-width="2.5"/>`);
    if (p.agua) s.push(`<polygon class="kit-agua" points="${pts(p.agua)}" fill="${OBJ.agua}" fill-opacity="0.6"/>`);
    if (p.rueda) s.push(`<polyline class="kit-rueda" points="${pts(p.rueda)}" fill="none" stroke="${OBJ.llanta}" stroke-width="4"/><polyline class="kit-helice" points="${pts(p.helice)}" fill="none" stroke="${OBJ.luz}" stroke-width="2"/>`);
    if (p.cuerda) s.push(`<polyline class="kit-cuerda" points="${pts(p.cuerda)}" fill="none" stroke="${OBJ.cuerda}" stroke-width="3"/>`);
    for (const m of p.medidas) s.push(`<line x1="${n(m.de[0])}" y1="${n(m.de[1])}" x2="${n(m.a[0])}" y2="${n(m.a[1])}" stroke="${col(m.color)}" stroke-width="3"/><text x="${n(Math.max(4, m.etq[0] - 14))}" y="${n(m.etq[1])}" fill="${col(m.color)}" font-size="12" font-weight="700">${esc(m.rotulo)}</text>`);
    s.push(`<circle cx="${n(p.marca[0])}" cy="${n(p.marca[1])}" r="4" fill="${col('c-i')}"/><text x="${n(p.marca[0] + 5)}" y="${n(p.marca[1] - 6)}" fill="${col('c-i')}" font-size="12" font-weight="700">${esc(d.textos.C)}</text>`);
    s.push(`<circle class="kit-foco" cx="${n(p.foco[0])}" cy="${n(p.foco[1])}" r="5" fill="${OBJ.luz}" stroke="${OBJ.tinta}"/><text x="${n(p.foco[0] - 10)}" y="${n(p.foco[1] - 10)}" fill="currentColor" font-size="12" font-weight="700">${esc(d.textos.y)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.W} ${p.H}" width="${p.W}" height="${p.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // Mientras corre x solo se mueve; se rearma si cambia el lugar o uno de los números de la onda.
  const forma = d => JSON.stringify([d.caso, d.A, d.B, d.C, d.D]);
  const PROPIAS = { marea: 9, rueda: 15, resorte: 10, cuerda: 8 };
  const mallas = d => escenario(d).length + 1 + 2 + 1 + 3 * 3 + 2 + 1 + PROPIAS[d.caso];   // velo del papel, rodillos, curva, medidas, línea media y marca, punta

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: () => 9.4,
    construir(T, grupo, d, e, h) {
      const color = c => h.varCss(`--${c}`, VAR[c]), V = p => new T.Vector3(...aEsc(p));
      const pon = (geo, c, p, o, padre) => { const m = new T.Mesh(geo, h.material(c, o)); if (p) m.position.copy(padre ? new T.Vector3(p[0] * K, p[1] * K, p[2] * K) : V(p)); (padre || grupo).add(m); return m; };
      const cub = (t, c, p, o, padre) => pon(new T.BoxGeometry(t[0] * K, t[1] * K, t[2] * K), c, p, o, padre);
      const cil = (r1, r2, l, c, p, padre, o) => pon(new T.CylinderGeometry(r1 * K, r2 * K, l * K, h.SEG), c, p, o, padre);
      const lineas = (a, c) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(a), new T.LineBasicMaterial({ color: new T.Color(c) })); l.frustumCulled = false; grupo.add(l); return l; };
      for (const c of escenario(d)) {
        if (c.redondo) cil(c.tam[0] / 2, c.tam[0] / 2, c.tam[1], OBJ[c.mat], c.en);
        else if (c.mat === 'papel') {
          // El papel tiene dos caras (auditoría del 22 dic: al girar más de un cuarto de vuelta tapaba la onda y el objeto,
          // y la escena parecía vacía). De frente es opaco; por detrás es un velo que deja ver la onda y el lugar.
          const geo = new T.PlaneGeometry(c.tam[0] * K, c.tam[1] * K), en = V([c.en[0], c.en[1], c.en[2] + c.tam[2] / 2]);
          const cara = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(OBJ.papel), side: T.FrontSide }));
          const velo = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(OBJ.papel), side: T.BackSide, transparent: true, opacity: VELO, depthWrite: false }));
          for (const m of [cara, velo]) { m.position.copy(en); grupo.add(m); }
        }
        else cub(c.tam, OBJ[c.mat], c.en);
      }
      const z = d.zPapel, L = d.largo, Hp = d.altoPapel, vivos = {};
      // El papel pasa entre dos rodillos; sus rayas de cada unidad de altura no se mueven, las de cada 90° de x, sí.
      for (const x of [0.08, -L - 0.08]) cil(0.13, 0.13, Hp + 0.5, OBJ.rodillo, [x, Hp / 2, z - 0.06]);
      const rayas = []; for (let y = 1; y <= 6; y++) rayas.push(V([-L, y, z]), V([0, y, z]));
      lineas(rayas, OBJ.raya);
      vivos.pasan = lineas(Array.from({ length: 8 }, () => new T.Vector3()), OBJ.raya);
      // Un tubo cuya geometría se vuelve a llenar en cada cuadro: seis lados por punto.
      const LADOS = 6;
      const tubo = (N, r, c) => {
        const g = new T.BufferGeometry(), idx = [];
        g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N * LADOS * 3), 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(N * LADOS * 3), 3));
        for (let i = 0; i < N - 1; i++) for (let j = 0; j < LADOS; j++) { const a = i * LADOS + j, b = i * LADOS + (j + 1) % LADOS; idx.push(a, a + LADOS, b, b, a + LADOS, b + LADOS); }
        g.setIndex(idx);
        const m = new T.Mesh(g, h.material(c, { side: T.DoubleSide })); m.frustumCulled = false; m.userData.r = r * K; grupo.add(m); return m;
      };
      vivos.onda = tubo(d.puntos.length, 0.075, OBJ.tinta);
      // Medidas: barra con un tope en cada extremo (en T, los topes marcan una onda del papel).
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 8; return m; };
      for (const m of medidas(d)) {
        const hor = m.id === 'T', l = Math.hypot(m.a[0] - m.de[0], m.a[1] - m.de[1]), mid = m.de.map((q, i) => (q + m.a[i]) / 2);
        sobre(cub(hor ? [l, 0.11, 0.06] : [0.11, l, 0.06], color(m.color), mid));
        for (const q of [m.de, m.a]) sobre(cub(hor ? [0.08, 0.5, 0.06] : [0.5, 0.08, 0.06], color(m.color), q));
        // Las barras de A, D y T se dibujan siempre encima: sus rótulos tampoco se atenúan cuando el trazo pasa delante.
        h.etiqueta(V(m.etq), m.rotulo, { color: m.color }).style.opacity = '1';
      }
      cub([L, 0.05, 0.02], color('c-d'), [-L / 2, d.D, z + 0.01]);
      vivos.marca = pon(new T.SphereGeometry(0.17 * K, h.SEG, 12), color('c-i'));
      vivos.raya0 = lineas([new T.Vector3(), new T.Vector3()], color('c-i'));
      vivos.eC = h.etiqueta(V(d.marca), d.textos.C, { color: 'c-i' });
      vivos.eY = h.etiqueta(V(d.foco), d.textos.y, {});
      // Con la escena girada el lugar queda delante de estos rótulos: se leen igual, sin atenuarse.
      vivos.eC.style.opacity = '1'; vivos.eY.style.opacity = '1';
      vivos.punta = pon(new T.SphereGeometry(0.15 * K, h.SEG, 12), OBJ.tinta);
      // Lo que se mueve en cada lugar.
      const q = new T.Group(); grupo.add(q); vivos.q = q;
      if (d.caso === 'marea') {
        vivos.agua = pon(new T.BoxGeometry(2.9 * K, K, 4.4 * K), OBJ.agua, null, { transparent: true, opacity: 0.62 });
        const casco = new T.Shape(); [[-1.05, 0.35], [1.35, 0.42], [0.85, -0.3], [-0.9, -0.3]].forEach(([a, b], i) => (i ? casco.lineTo(a * K, b * K) : casco.moveTo(a * K, b * K)));
        const g = new T.ExtrudeGeometry(casco, { depth: 0.9 * K, bevelEnabled: false });
        const bote = new T.Group(); bote.position.set(-0.45 * K, 0.12 * K, 0.95 * K); bote.rotation.y = Math.PI / 2; q.add(bote);
        pon(g, OBJ.casco, null, null, bote);
        cub([2.1, 0.12, 0.94], OBJ.franja, [0.02, 0.24, 0.45], null, bote);
        cub([0.7, 0.55, 0.6], OBJ.cabina, [-0.35, 0.62, 0.45], null, bote);
        cub([0.85, 0.08, 0.75], OBJ.franja, [-0.35, 0.92, 0.45], null, bote);
        cil(0.3, 0.3, 0.3, OBJ.corcho, [0, 0.05, -1.2], q);                       // boya del mareógrafo
        cub([0.07, 0.07, 1.4], OBJ.aceroOsc, [0, 0, -1.95], null, q);             // su brazo, hasta el papel
        pon(new T.SphereGeometry(0.2 * K, h.SEG, 12), OBJ.luz, [2, 8.2, -1.9]);
      } else if (d.caso === 'rueda') {
        const r = new T.Group(); r.position.copy(V([0, d.D, 0])); grupo.add(r); vivos.rueda = r;
        for (const [R, g, c] of [[R_RUEDA - 0.1, 0.13, OBJ.llanta], [R_RUEDA - 0.27, 0.06, OBJ.aro]]) { const t = new T.Mesh(new T.TorusGeometry(R * K, g * K, 10, h.SEG * 2), h.material(c)); t.rotation.y = Math.PI / 2; r.add(t); }
        const ray = []; for (let i = 0; i < 16; i++) { const a = rad(22.5 * i), R = (R_RUEDA - 0.25) * K; ray.push(new T.Vector3(0.06 * K, 0, 0), new T.Vector3(0, Math.sin(a) * R, Math.cos(a) * R)); }
        r.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ray), new T.LineBasicMaterial({ color: new T.Color(OBJ.acero) })));
        cub([0.07, 0.1, d.A], color('c-o'), [0, 0, d.A / 2], null, r);            // el rayo hasta el foco mide A
        const eje = cil(0.16, 0.16, 0.9, OBJ.aceroOsc, [0.35, 0, 0], r); eje.rotation.z = Math.PI / 2;
        pon(new T.SphereGeometry(0.24 * K, h.SEG, 14), OBJ.luz, null, null, q);
        // El cuadro de la bicicleta: vainas, tubo del asiento y tubo de arriba; el asiento, encima.
        const E0 = [0.3, d.D, 0], P1 = [0.3, d.D - 0.5, 2.5], P2 = [0.3, d.D + 1.5, 2], P3 = [0.3, d.D + 1.1, 3.6];
        for (const [a, b] of [[E0, P1], [E0, P2], [P1, P2], [P2, P3], [P1, P3]]) grupo.add(h.barra(V(a), V(b), 0.09 * K, OBJ.marco));
        grupo.add(h.barra(V(P2), V([0.3, d.D + 2, 1.88]), 0.07 * K, OBJ.acero)); cub([0.5, 0.16, 1], OBJ.asiento, [0.3, d.D + 2.05, 1.95]);
        vivos.helice = tubo(d.helice.length, 0.05, OBJ.luz);
        vivos.haz = sobre(cub([0.04, 0.04, 1], OBJ.luz, null, null));
      } else if (d.caso === 'resorte') {
        const P = []; for (let i = 0; i <= 160; i++) { const a = rad(i * 18), en = i / 160, R = 0.36 * K * Math.min(1, en * 12, (1 - en) * 12); P.push(new T.Vector3(Math.cos(a) * R, en, Math.sin(a) * R)); }
        vivos.resorte = pon(new T.TubeGeometry(new T.CatmullRomCurve3(P), 200, 0.045 * K, 5, false), OBJ.resorte);
        // En la mesada: un vaso con líquido y dos pesas de latón.
        cil(0.36, 0.32, 0.7, OBJ.liquido, [0.4, 0.35, 1.7]); cil(0.4, 0.36, 1.1, OBJ.vidrio, [0.4, 0.55, 1.7], null, { transparent: true, opacity: 0.4 });
        cil(0.28, 0.28, 0.5, OBJ.laton, [1.3, 0.25, 1.8]); cil(0.1, 0.1, 0.2, OBJ.laton, [1.3, 0.6, 1.8]); cil(0.2, 0.2, 0.35, OBJ.laton, [1.75, 0.17, 1.35]);
        cub([0.95, 0.8, 0.95], OBJ.bloque, [0, 0, 0], null, q);
        cil(0.05, 0.05, 0.4, OBJ.aceroOsc, [0, 0.5, 0], q);
        cub([0.07, 0.07, 2.2], OBJ.aceroOsc, [0, 0, -1.55], null, q);
      } else {
        for (const x of [0.55, 1.1, 1.65]) { const c = cil(0.035, 0.035, 4.8, OBJ.cuerda, [x, d.D, 0]); c.rotation.x = Math.PI / 2; }
        const roseta = new T.Mesh(new T.TorusGeometry(0.88 * K, 0.05 * K, 6, h.SEG * 2), h.material(OBJ.hueso)); roseta.rotation.x = Math.PI / 2; roseta.position.copy(V([0.8, -0.13, 1.1])); grupo.add(roseta);
        cub([2.1, 0.14, 0.3], OBJ.mastil, [0.83, -0.08, 2.4]);                   // el puente, donde se apoyan los postes de adelante
        vivos.cuerda = tubo(13, 0.06, OBJ.cuerda);
        vivos.haz = sobre(cub([0.04, 0.04, 1], OBJ.tinta, null, null));
        // Lo que la cuerda dejó atrás: una lámina que guarda su forma en cada instante, con una raya cada 30°.
        const g = new T.BufferGeometry(), idx = [];
        g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(25 * 13 * 3), 3));
        for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) { const a = i * 13 + j; idx.push(a, a + 1, a + 13, a + 1, a + 14, a + 13); }
        g.setIndex(idx);
        vivos.lamina = new T.Mesh(g, h.material(OBJ.lamina, { side: T.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false })); vivos.lamina.frustumCulled = false; grupo.add(vivos.lamina);
        vivos.fantasmas = lineas(Array.from({ length: 12 * 12 * 2 }, () => new T.Vector3()), OBJ.cuerdaOsc);
      }
      q.userData.dice = true;
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [q], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const v = grupo.userData.vivos;
      if (!v) return false;
      const V = p => new T.Vector3(...aEsc(p)), z = d.zPapel, L = d.largo;
      const llenar = (m, P) => {
        const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, r = m.userData.r, Q = P.map(V);
        for (let i = 0; i < Q.length; i++) {
          const t = Q[Math.min(i + 1, Q.length - 1)].clone().sub(Q[Math.max(i - 1, 0)]).normalize();
          const a = new T.Vector3().crossVectors(t, Math.abs(t.z) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)).normalize(), b = new T.Vector3().crossVectors(t, a);
          for (let j = 0; j < 6; j++) {
            const c = Math.cos(j * Math.PI / 3), s = Math.sin(j * Math.PI / 3), k = i * 6 + j, w = [a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s];
            pos.setXYZ(k, Q[i].x + w[0] * r, Q[i].y + w[1] * r, Q[i].z + w[2] * r); nor.setXYZ(k, w[0], w[1], w[2]);
          }
        }
        pos.needsUpdate = true; nor.needsUpdate = true;
      };
      const seg = (l, P) => { const a = l.geometry.attributes.position; P.forEach((p, i) => { const w = aEsc(p); a.setXYZ(i, w[0], w[1], w[2]); }); a.needsUpdate = true; };
      llenar(v.onda, d.puntos.map(p => [p[0], p[1], z + 0.06]));
      const R = []; for (let k = 0; k < 4; k++) { const x = -((d.x + 90 * k) % 360) * L / 360; R.push([x, 0, z], [x, d.altoPapel, z]); }
      seg(v.pasan, R);
      v.marca.position.copy(V([d.marca[0], d.marca[1], z + 0.1])); seg(v.raya0, [[d.marca[0], 0, z + 0.03], [d.marca[0], d.altoPapel, z + 0.03]]);
      // El rótulo de C calla cerca de los bordes, donde pisaría los de y y A.
      const lejos = d.x >= 110 && d.x <= 300;
      v.eC.style.visibility = lejos ? '' : 'hidden';
      h.moverEtiqueta(v.eC, V([d.marca[0], d.altoPapel + 0.35, z - 1.3]), d.textos.C);
      v.punta.position.copy(V([0, d.y, z + 0.1]));
      v.q.position.copy(new T.Vector3(...aEsc(d.foco))); v.q.userData.texto = alt(d);
      // El valor de y va junto al objeto; en la rueda, encima de ella, donde ningún rayo lo tapa.
      h.moverEtiqueta(v.eY, V(d.caso === 'rueda' ? [0, d.D + R_RUEDA + 0.6, 0.8] : d.caso === 'marea' ? [0.2, d.y + 1.7, 0.9] : d.caso === 'resorte' ? [0.1, d.y - 0.85, 0.5] : [0.4, d.y + 0.7, 0]), d.textos.y);
      if (v.agua) { v.agua.scale.y = d.y; v.agua.position.copy(V([0.65, d.y / 2, -0.1])); }
      if (v.rueda) v.rueda.rotation.x = -rad(d.giro);
      if (v.helice) llenar(v.helice, d.helice);
      if (v.haz) { const zf = d.foco[2]; v.haz.scale.z = Math.max(0.01, zf - z); v.haz.position.copy(V([0, d.y, (zf + z) / 2])); }
      if (v.resorte) { const y0 = d.y + 0.7; v.resorte.position.copy(V([0, y0, 0])); v.resorte.scale.y = (7.55 - y0) * K; }
      if (v.cuerda) {
        llenar(v.cuerda, d.cuerdas[0]);
        const P = []; for (const fila of d.cuerdas.filter((_, k) => k && k % 2 === 0)) for (let j = 0; j < 12; j++) P.push(fila[j], fila[j + 1]);
        seg(v.fantasmas, P);
        const a = v.lamina.geometry.attributes.position; d.cuerdas.forEach((fila, i) => fila.forEach((p, j) => { const w = aEsc(p); a.setXYZ(i * 13 + j, w[0], w[1], w[2]); }));
        a.needsUpdate = true; v.lamina.geometry.computeVertexNormals();
      }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-ondas-3d', dibujar, alt, montar, plano, girar, forma, mallas, escenario, OBJ, VAR };
});
