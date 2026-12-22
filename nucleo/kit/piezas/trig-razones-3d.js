/*
 * Pieza «trig-razones-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un triángulo rectángulo dentro de un objeto real
 * que se gira: una rampa de patinaje, una escalera en un muro de ladrillo, el techo a dos aguas de una casa, una cometa con
 * su hilo y una caja con una varilla en su diagonal. Un viajero recorre la hipotenusa y, con su plomada, forma un triángulo
 * más chico con el mismo ángulo. No calcula (regla 1): los puntos y las medidas vienen de nucleo/razones3d.js.
 *
 * datos = {
 *   escena, caso, vista, escala (unidades del caso → escena), centro, k, g, arriba
 *   u: dirección horizontal del triángulo; A (pie), B (punta), C (ángulo recto); base, alto, h
 *   lados: [{ id: 'base' | 'alto' | 'hip', de, a, papel: 'CO' | 'CA' | 'H', color, rotulo }]
 *   angulo: { en, letra, grados, rotulo }   viajero: { en, pie, nombre }   alt
 * }
 * Color: opuesto naranja, adyacente turquesa e hipotenusa en tinta, según el ángulo que se mira (molde de la unidad, §5b).
 * Los lados se ven a través de los objetos. Los objetos son de prueba, armados con código.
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
  // Colores de los objetos: apagados y claros, lejos de los de las variables (la prueba lo comprueba).
  const OBJ = {
    cemento: '#c6c2bd', cementoOsc: '#a9a5a2', pasto: '#c3d3a4', tierra: '#a08f7c', hoja: '#a5c48c', tronco: '#978b81', ladrillo: '#dbb5a2', junta: '#f0e3d8',
    aluminio: '#a3adb8', piso: '#d9d2c8', muro: '#f0e4cf', teja: '#c99a8b', puerta: '#8b7a70', vidrio: '#a9d3e8', tabla: '#5f86c4', rueda: '#f3efe6',
    gato: '#4a4052', gatoClaro: '#efe9e2', paloma: '#b9c0d0', pico: '#f0c95a', cometa: '#f4cf57', cometa2: '#6fa8dc', papel: '#6fa8dc', piel: '#d9a98a', polo: '#6d8fd0', pantalon: '#6a6f9c',
    carton: '#dcc09a', cartonOsc: '#b59a78', mesa: '#cdb8a0', nube: '#eef4fb', cuenta: '#7a9fe0', lapiz: '#f0cf62', punta: '#4a4450',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => p.map((x, i) => (x - d.centro[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un triángulo rectángulo dentro de un objeto en 3D: se gira con el dedo.';
  const FONDO_CASA = 3.2, FONDO_RAMPA = 1.4, SIN_CAJA = Math.sin(rad(40)), COS_CAJA = Math.cos(rad(40));
  const deCaja = d => [d.base * COS_CAJA, d.alto, d.base * SIN_CAJA];
  // Dónde va el rótulo del ángulo de arriba, desde la punta B: [a lo largo de u, hacia arriba], en unidades de la escena.
  const ANG_ARRIBA = [0.34, 0.3];

  // ---------- Escenario: cajas [centro, tamaño, material], compartidas por el plano y el 3D ----------
  function escenario(d) {
    const { A, B, C, base, alto } = d, c = [];
    const caja = (en, tam, mat, o) => c.push(Object.assign({ en, tam, mat }, o || {}));
    if (d.caso === 'rampa') {
      caja([0.1, -0.04, -0.5], [base + 2, 0.08, 3.6], 'cemento');
      caja([C[0] + 0.25, alto / 2, -FONDO_RAMPA / 2 - 0.02], [0.5, alto, FONDO_RAMPA], 'cementoOsc');   // la plataforma de arriba
      const bx = base / 2 + 0.05;                                                         // una banca con un casco, delante
      caja([bx, 0.4, 0.95], [0.8, 0.06, 0.3], 'mesa'); for (const s of [-0.3, 0.3]) caja([bx + s, 0.18, 0.95], [0.07, 0.37, 0.26], 'tronco');
    }
    if (d.caso === 'escalera') {
      const H = alto + 0.6, x = C[0] + 0.1;
      caja([0, -0.04, 0], [base + 1.6, 0.08, 2.4], 'piso');
      caja([x, H / 2, 0], [0.2, H, 2.2], 'ladrillo', { ladrillos: true });
      caja([x + 0.02, H + 0.04, 0], [0.32, 0.08, 2.3], 'junta');
      if (alto > 1.1) { const y = alto * 0.62; caja([x - 0.1, y, -0.68], [0.06, 0.66, 0.56], 'junta'); caja([x - 0.12, y, -0.68], [0.05, 0.54, 0.44], 'vidrio'); }
      caja([C[0] - 0.22, 0.14, 0.86], [0.28, 0.28, 0.28], 'teja');                        // la maceta
    }
    if (d.caso === 'techo') {
      caja([0, -0.04, -FONDO_CASA / 2], [2 * base + 1.4, 0.08, FONDO_CASA + 1.6], 'pasto');
      caja([0, A[1] / 2, -FONDO_CASA / 2 - 0.05], [2 * base - 0.3, A[1], FONDO_CASA - 0.2], 'muro');
      caja([0, 0.95, -0.13], [0.85, 1.9, 0.06], 'puerta');
      caja([0, 0.01, 0.32], [0.8, 0.03, 0.9], 'cemento');                                 // la entrada
      caja([base * 0.45, A[1] + alto * 0.55 + 0.25, -1.7], [0.36, alto * 0.3 + 0.9, 0.36], 'ladrillo');   // la chimenea
      if (base > 1.6) for (const s of [-1, 1]) caja([s * (0.45 + base) / 2, 1.3, -0.13], [0.6, 0.6, 0.06], 'vidrio');
    }
    if (d.caso === 'cometa') {
      caja([0, -0.05, 0], [base + 2, 0.1, 3.4], 'pasto');
      caja([A[0], 0.12, 0], [0.09, 0.34, 0.09], 'tierra');
      for (const y of [0.25, 0.5]) caja([0, y, -1.55], [base + 1.7, 0.07, 0.04], 'junta');
      for (let i = 0; i < 6; i++) caja([(i / 5 - 0.5) * (base + 1.6), 0.32, -1.55], [0.09, 0.64, 0.06], 'junta');   // una cerca al fondo
      // La estaca (la primera caja chica) sujeta el hilo.
    }
    if (d.caso === 'caja') {
      const [w, h, f] = deCaja(d), e = 0.8;
      caja([0, -1.6, 0], [w + 26, 2, f + 24], 'mesa');
      caja([w / 2 + 6.5, 0.6, f / 2 + 3], [9, 2.4, 13], 'tabla'); caja([w / 2 + 6.2, 2.7, f / 2 + 3.4], [8, 1.8, 11], 'lapiz');   // dos libros
      caja([0, -0.3, 0], [w, 0.6, f], 'cartonOsc');
      caja([0, h / 2, -f / 2], [w, h, e], 'carton', { trans: 0.5 }); caja([w / 2, h / 2, 0], [e, h, f], 'carton', { trans: 0.5 });
      caja([0, h / 2, f / 2], [w, h, e], 'vidrio', { trans: 0.16 }); caja([-w / 2, h / 2, 0], [e, h, f], 'vidrio', { trans: 0.16 });
    }
    return c;
  }
  const arboles = d => (d.caso === 'rampa' ? [[-d.base / 2 - 0.2, -1.95, 1.7], [d.base / 2 + 0.6, -2.0, 2.2]]
    : d.caso === 'cometa' ? [[-d.base * 0.1, -1.3, 1.5], [d.base / 2 + 0.6, -1.1, 2.1]]
      : d.caso === 'techo' ? [[d.base + 0.3, 0.3, 1.6]] : []);
  // Bolas del escenario [centro, radio, material]: casco, planta, arbustos y nubes.
  const bolas = d => {
    const { base, alto, C } = d;
    if (d.caso === 'rampa') return [[[base / 2 + 0.15, 0.53, 0.95], 0.13, 'cometa']];
    if (d.caso === 'escalera') return [[[C[0] - 0.22, 0.42, 0.86], 0.2, 'hoja'], [[C[0] - 0.3, 0.56, 0.8], 0.13, 'hoja'], [[C[0] - 0.12, 0.6, 0.92], 0.12, 'hoja']];
    if (d.caso === 'techo') return [-0.75, 0.75, 1.1].map((x, i) => [[x, 0.2, 0.12], i === 2 ? 0.2 : 0.26, 'hoja']);
    if (d.caso === 'cometa') { const n = d.h * 0.05, y = Math.max(alto * 1.02, 2.4), x = -base * 0.3; return [[[x, y, -1.9], n * 1.4, 'nube'], [[x - n * 1.5, y - n * 0.3, -1.9], n, 'nube'], [[x + n * 1.6, y - n * 0.3, -1.9], n * 1.1, 'nube']]; }
    return [];
  };
  const peldanos = d => Math.max(4, Math.min(12, Math.round(d.h / 0.32)));

  // Rótulos que se pisarían: baja el de abajo hasta que quepa (como en trig-pendiente-3d). cajas: [{ x, y, w, h }] en
  // píxeles → las y nuevas.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + c.h) / 2 + 3;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function envolvente(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = l => {
      const r = []; for (const p of l) { while (r.length >= 2 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1);
    };
    return media(P).concat(media(P.slice().reverse()));
  }
  function plano(d) {
    const W = 320, H = 280, E = 62, v = d.vista;
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const esquinas = q => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [q.en[0] + x * q.tam[0] / 2, q.en[1] + y * q.tam[1] / 2, q.en[2] + z * q.tam[2] / 2])));
    return {
      W, H, cajas: escenario(d).map(q => ({ puntos: envolvente(esquinas(q).map(p2)), mat: q.mat, trans: q.trans })),
      triangulo: [d.A, d.C, d.B].map(p2),
      lados: d.lados.map(l => ({ de: p2(l.de), a: p2(l.a), color: l.color, rotulo: l.rotulo })),
      angulo: { en: p2(d.angulo.en), rotulo: d.angulo.rotulo }, viajero: { en: p2(d.viajero.en), pie: p2(d.viajero.pie) },
    };
  }
  function dibujar(d) {
    const pl = plano(d), pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' '), g = [0, 1].map(i => pl.triangulo.reduce((s, p) => s + p[i], 0) / 3), out = [];
    for (const c of pl.cajas) out.push(`<polygon class="kit-escenario" points="${pts(c.puntos)}" fill="${OBJ[c.mat]}" fill-opacity="${c.trans || 1}" stroke="currentColor" stroke-opacity="0.35"/>`);
    out.push(`<polygon class="kit-triangulo" points="${pts(pl.triangulo)}" fill="var(--card, #fff)" fill-opacity="0.55"/>`);
    for (const l of pl.lados) out.push(`<line class="kit-lado" x1="${n(l.de[0])}" y1="${n(l.de[1])}" x2="${n(l.a[0])}" y2="${n(l.a[1])}" stroke="${col(l.color)}" stroke-width="4" stroke-linecap="round"/>`);
    out.push(`<line class="kit-plomada" x1="${n(pl.viajero.en[0])}" y1="${n(pl.viajero.en[1])}" x2="${n(pl.viajero.pie[0])}" y2="${n(pl.viajero.pie[1])}" stroke="${col('c-o')}" stroke-width="2.5" stroke-dasharray="5 4"/><circle data-prueba="1" cx="${n(pl.viajero.en[0])}" cy="${n(pl.viajero.en[1])}" r="6" fill="${OBJ.cuenta}" stroke="currentColor"/>`);
    // Cada rótulo, hacia afuera del triángulo.
    const texto = (p, t, c) => { const dx = p[0] - g[0], dy = p[1] - g[1], L = Math.hypot(dx, dy) || 1; return `<text x="${n(Math.max(48, Math.min(pl.W - 48, p[0] + dx / L * 26)))}" y="${n(p[1] + dy / L * 18 + 4)}" text-anchor="middle" fill="${col(c)}" font-size="13" font-weight="700" stroke="var(--card, #fff)" stroke-width="3" paint-order="stroke">${esc(t)}</text>`; };
    for (const l of pl.lados) out.push(texto([(l.de[0] + l.a[0]) / 2, (l.de[1] + l.a[1]) / 2], l.rotulo, l.color));
    out.push(texto(pl.angulo.en, pl.angulo.rotulo, 'c-h'));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // Mientras solo avance el viajero (t), la escena no se rearma.
  const forma = d => JSON.stringify([d.caso, d.g, d.k, d.arriba]);
  // Mallas que arma la escena viva (presupuesto: 60). Lo usa la prueba.
  const PROPIAS = { rampa: 1 + 7, escalera: 2 + 7, techo: 3 + 5, cometa: 9 + 1, caja: 2 + 1 };
  const mallas = d => escenario(d).length + arboles(d).length * 3 + bolas(d).length + PROPIAS[d.caso] + (d.caso === 'escalera' ? peldanos(d) : 0) + 1 + 3 + 3 + 6 + 2 + 1;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: 6,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), noche = h.oscuro(), mat = (c, o) => h.material(OBJ[noche && c === 'gato' ? 'paloma' : c] || c, o), arriba = new T.Vector3(0, 1, 0);
      const pon = (geo, c, p, o, en) => { const m = new T.Mesh(geo, mat(c, o)); if (p) m.position.copy(p); (en || grupo).add(m); return m; };
      const tubo = (a, b, r, c, o, en) => { const v = b.clone().sub(a), L = v.length(), m = pon(new T.CylinderGeometry(r, r, L, 10), c, a.clone().addScaledVector(v, 0.5), o, en); m.quaternion.setFromUnitVectors(arriba, v.normalize()); return m; };
      const lineas = (pts, c, en) => (en || grupo).add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: new T.Color(OBJ[c] || c) })));
      const prisma = (pts, z0, z1, c) => {
        const sh = new T.Shape(); pts.forEach((p, i) => { const q = aEsc(d, [p[0], p[1], 0]); if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); });
        const geo = new T.ExtrudeGeometry(sh, { depth: (z1 - z0) * k, bevelEnabled: false }); geo.translate(0, 0, (z0 - d.centro[2]) * k); return pon(geo, c);
      };
      const { A, B, C } = d;
      for (const c of escenario(d)) {
        pon(new T.BoxGeometry(...c.tam.map(x => x * k)), c.mat, V(c.en), c.trans ? { transparent: true, opacity: c.trans, depthWrite: false } : undefined);
        if (c.ladrillos) {          // hiladas de ladrillo en la cara que mira a la escalera
          const pts = [], x = c.en[0] - c.tam[0] / 2 - 0.004, H = c.tam[1], paso = 0.2;
          for (let i = 0, y = 0; y < H; i++, y += paso) {
            pts.push(V([x, y, -1.1]), V([x, y, 1.1]));
            for (let z = -1.1 + (i % 2 ? 0.2 : 0.4); z < 1.1; z += 0.4) pts.push(V([x, y, z]), V([x, Math.min(H, y + paso), z]));
          }
          lineas(pts, 'junta');
        }
      }
      for (const [x, z, alto] of arboles(d)) {
        tubo(V([x, 0, z]), V([x, alto * 0.5, z]), 0.05 * alto * k, 'tronco');
        pon(new T.SphereGeometry(0.27 * alto * k, 14, 10), 'hoja', V([x, alto * 0.65, z]));
        pon(new T.SphereGeometry(0.2 * alto * k, 14, 10), 'hoja', V([x + 0.08 * alto, alto * 0.88, z]));
      }
      for (const [en, r, c] of bolas(d)) pon(new T.SphereGeometry(r * k, 14, 10), c, V(en));
      if (d.caso === 'rampa') prisma([A, C, B], -FONDO_RAMPA, -0.02, 'cemento');
      if (d.caso === 'escalera') {
        const an = 0.28, m = peldanos(d);
        for (const z of [-an, an]) tubo(V([A[0], A[1], z]), V([B[0], B[1], z]), 0.045 * k, 'aluminio');
        for (let i = 0; i < m; i++) { const s = (i + 0.6) / m, p = [A[0] + (B[0] - A[0]) * s, B[1] * s]; tubo(V([p[0], p[1], -an]), V([p[0], p[1], an]), 0.028 * k, 'aluminio'); }
      }
      if (d.caso === 'techo') {
        prisma([A, B, [-A[0], A[1]]], -FONDO_CASA + 0.1, -0.12, 'muro');
        const gr = rad(d.g), nx = Math.sin(gr) * 0.12, ny = Math.cos(gr) * 0.12, al = 0.25;   // dos faldones de teja con alero
        for (const s of [1, -1]) {
          const a = [s * (A[0] - al * Math.cos(gr)), A[1] - al * Math.sin(gr)];
          prisma([a, [0, B[1]], [0, B[1] + 0.12 / Math.cos(gr)], [a[0] - s * nx, a[1] + ny]], -FONDO_CASA - 0.1, -0.02, 'teja');
        }
      }
      if (d.caso === 'cometa') {
        // La cometa: un rombo de dos colores con su cola, justo en la punta del hilo, inclinada hacia quien la sujeta.
        const co = new T.Group(), r = 0.62 * k, cara = (pts, c) => {
          const sh = new T.Shape(); pts.forEach((p, i) => (i ? sh.lineTo(p[0] * r, p[1] * r) : sh.moveTo(p[0] * r, p[1] * r)));
          pon(new T.ShapeGeometry(sh), c, null, { side: T.DoubleSide }, co);
        };
        cara([[0, 1], [0, -1.2], [-0.75, 0.2]], 'cometa'); cara([[0, 1], [0.75, 0.2], [0, -1.2]], 'cometa2');
        const cola = [0, 1, 2, 3, 4, 5].map(i => new T.Vector3(Math.sin(i * 1.7) * 0.16 * r, (-1.2 - i * 0.28) * r, 0));
        pon(new T.TubeGeometry(new T.CatmullRomCurve3(cola), 24, 0.02 * r, 6), 'punta', null, null, co);
        for (const i of [2, 4]) pon(new T.OctahedronGeometry(0.11 * r), i === 2 ? 'cometa' : 'cometa2', cola[i], null, co);
        co.position.copy(V(B)); co.rotation.set(0, -0.5, -0.25); grupo.add(co);
        // Una niña de 1,3 m mira la cometa: sirve para comparar tamaños.
        const x = A[0] - 0.75, z = 1;
        for (const s of [-0.08, 0.08]) tubo(V([x, 0, z + s]), V([x, 0.55, z + s]), 0.055 * k, 'pantalon');
        const torso = pon(new T.SphereGeometry(0.2 * k, 14, 10), 'polo', V([x, 0.8, z])); torso.scale.set(0.8, 1.45, 0.95);
        pon(new T.SphereGeometry(0.14 * k, 14, 10), 'piel', V([x + 0.02, 1.18, z]));
        const pelo = pon(new T.SphereGeometry(0.15 * k, 14, 10), 'punta', V([x - 0.03, 1.22, z])); pelo.scale.set(1, 0.95, 1.02);
      }
      if (d.caso === 'caja') {
        const [w, , f] = deCaja(d), y = -0.1, x0 = -w / 2 - 6, z0 = f / 2 + 7;       // un lápiz de 17 cm al lado, para comparar
        tubo(V([x0, y, z0]), V([x0 + 15, y, z0]), 0.45 * k, 'lapiz');
        const pu = pon(new T.ConeGeometry(0.45 * k, 2 * k, 10), 'punta', V([x0 + 16, y, z0])); pu.rotation.z = -Math.PI / 2;
        const [ww, hh, ff] = deCaja(d), b = new T.EdgesGeometry(new T.BoxGeometry(ww * k, hh * k, ff * k)), ar = new T.LineSegments(b, new T.LineBasicMaterial({ color: new T.Color(noche ? OBJ.junta : OBJ.punta) }));
        ar.position.copy(V([0, hh / 2, 0])); grupo.add(ar);
      }

      // ---------- El triángulo: cara clara, tres lados con su color, el arco del ángulo y la esquina recta ----------
      const sobre = (m, orden) => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = orden || 10; return m; };
      const a3 = V(A), b3 = V(B), c3 = V(C), u = new T.Vector3(...d.u), geoT = new T.BufferGeometry().setFromPoints([a3, c3, b3]);
      const cara = new T.Mesh(geoT, new T.MeshBasicMaterial({ color: new T.Color('#fffaf0'), side: T.DoubleSide, transparent: true, opacity: 0.42, depthTest: false }));
      cara.renderOrder = 8; grupo.add(cara);
      const tinte = c => (c === null ? tinta : color(c));
      // En oscuro la tinta es clara: un borde oscuro separa cada lado de los objetos claros.
      if (noche) for (const l of d.lados) sobre(tubo(V(l.de), V(l.a), 0.062, '#241b33'), 9);
      for (const l of d.lados) sobre(tubo(V(l.de), V(l.a), 0.038, tinte(l.color)));
      for (const p of [a3, b3, c3]) sobre(pon(new T.SphereGeometry(0.038, 10, 8), tinta, p), 11);
      // Esquina recta en C (en el plano del triángulo).
      const q = 0.17, i1 = u.clone().multiplyScalar(-q), i2 = arriba.clone().multiplyScalar(q);
      for (const [p, r] of [[c3.clone().add(i1), c3.clone().add(i1).add(i2)], [c3.clone().add(i1).add(i2), c3.clone().add(i2)]]) sobre(tubo(p, r, 0.013, tinta));
      // Arco del ángulo que se mira, del lado adyacente a la hipotenusa.
      const v0 = V(d.angulo.en), e1 = c3.clone().sub(v0).normalize(), e2 = (d.arriba ? a3 : b3).clone().sub(v0).normalize();
      const w = rad(d.angulo.grados), R = 0.42, pts = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(v0.clone().addScaledVector(e1, R * Math.sin(w * (1 - t)) / Math.sin(w)).addScaledVector(e2, R * Math.sin(w * t) / Math.sin(w))); }
      sobre(pon(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, 0.026, 8), color('c-h')), 12);

      // ---------- Rótulos: hacia afuera del triángulo ----------
      // Los lados se ven a través de los objetos, y sus rótulos también: al girar quedaban detrás del objeto y el kit los
      // atenuaba hasta casi no leerse (auditoría del 22 dic). La opacidad puesta aquí gana a la clase «tapado».
      const claro = el => { if (el && el.style) el.style.opacity = '1'; return el; };
      const rotulos = [], rotular = (pos, texto, o) => rotulos.push({ pos: pos.clone(), el: claro(h.etiqueta(pos, texto, o)) });
      const ezT = u.clone().cross(arriba);
      for (const l of d.lados) {
        // La base, delante del triángulo y no debajo: bajo el piso, el rótulo quedaría atenuado. En el techo no hay piso.
        // Por lo mismo, en la escalera el lado de la pared se rotula delante del muro; en la rampa, H deja libre a la patineta.
        const m = V(l.de).lerp(V(l.a), l.id === 'hip' && d.caso === 'rampa' ? 0.2 : 0.5), nr = l.id === 'base' ? (d.caso === 'techo' ? arriba.clone().multiplyScalar(-0.7) : ezT.clone().multiplyScalar(1.25).addScaledVector(arriba, 0.1)) : l.id === 'alto' ? (d.caso === 'escalera' ? ezT.clone().multiplyScalar(1.9).addScaledVector(u, -0.1) : u.clone()) : u.clone().multiplyScalar(-Math.sin(rad(d.g))).addScaledVector(arriba, Math.cos(rad(d.g)));
        rotular(m.addScaledVector(nr, l.id === 'alto' ? 0.5 : l.id === 'hip' ? 0.62 : 0.5), l.rotulo, l.color ? { color: l.color } : {});
      }
      // El ángulo de arriba se rotula hacia afuera de la punta (arriba y del lado del cateto vertical): del lado de la
      // hipotenusa pisaba a «H = …» en la caja, que se mira de canto (auditoría del 22 dic).
      rotular(v0.clone().addScaledVector(u, d.arriba ? ANG_ARRIBA[0] : -0.42).addScaledVector(arriba, d.arriba ? ANG_ARRIBA[1] : 0.16), d.angulo.rotulo, { color: 'c-h' });
      // Antes de cada cuadro, también al girar con el dedo: los rótulos que se pisarían se separan (en la caja, que se mira
      // de canto, y en el celular, donde el rótulo es grande frente a la figura).
      const piso = grupo.children[0];
      piso.frustumCulled = false;
      piso.onBeforeRender = (r, _, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const nd = [], cs = rotulos.map((q, i) => {
          if (!q.w) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => {
          const q = rotulos[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(q.el, q.pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };

      // ---------- El viajero y su plomada ----------
      const via = new T.Group(), parte = (geo, c, p, esc) => { const m = pon(geo, c, p ? new T.Vector3(...p) : null, null, via); if (esc) m.scale.set(...esc); return m; };
      const bola = (r, c, p, esc) => parte(new T.SphereGeometry(r, 14, 10), c, p, esc);
      if (d.caso === 'rampa') {
        parte(new T.BoxGeometry(0.62, 0.035, 0.2), 'tabla', [0, 0.1, -0.5]);
        for (const s of [-1, 1]) { const t = parte(new T.BoxGeometry(0.13, 0.03, 0.2), 'tabla', [s * 0.36, 0.125, -0.5]); t.rotation.z = s * 0.4; }
        for (const x of [-0.2, 0.2]) for (const z of [-0.57, -0.43]) { const r = parte(new T.CylinderGeometry(0.045, 0.045, 0.05, 12), 'rueda', [x, 0.045, z]); r.rotation.x = Math.PI / 2; }
      } else if (d.caso === 'escalera') {
        bola(0.13, 'gato', [0, 0.16, 0], [1.7, 1, 0.95]); bola(0.105, 'gato', [0.27, 0.25, 0]); bola(0.045, 'gatoClaro', [0.36, 0.23, 0]);
        for (const z of [-0.055, 0.055]) { parte(new T.ConeGeometry(0.035, 0.08, 8), 'gato', [0.26, 0.36, z]); }
        parte(new T.TubeGeometry(new T.CatmullRomCurve3([[-0.2, 0.18, 0], [-0.33, 0.25, 0], [-0.33, 0.42, 0.02], [-0.25, 0.5, 0.03]].map(p => new T.Vector3(...p))), 14, 0.024, 8), 'gato');
        parte(new T.BoxGeometry(0.34, 0.12, 0.16), 'gato', [0, 0.06, 0]);
      } else if (d.caso === 'techo') {
        const z = -0.35, y = 0.12;
        bola(0.13, 'paloma', [0, y + 0.14, z], [1.4, 0.95, 0.9]); bola(0.075, 'paloma', [0.16, y + 0.29, z]);
        const pi = parte(new T.ConeGeometry(0.022, 0.08, 8), 'pico', [0.255, y + 0.28, z]); pi.rotation.z = -Math.PI / 2;
        const co = parte(new T.ConeGeometry(0.075, 0.24, 8), 'gato', [-0.24, y + 0.15, z], [1, 1, 0.5]); co.rotation.z = -Math.PI / 2 + 0.15;
        parte(new T.BoxGeometry(0.05, 0.05, 0.1), 'pico', [0.02, y + 0.02, z]);
      } else if (d.caso === 'cometa') {
        const di = parte(new T.CylinderGeometry(0.3, 0.3, 0.03, 24), 'papel'); di.rotation.z = Math.PI / 2;
      } else bola(2, 'cuenta');
      // Eje x del viajero: hipotenusa arriba; y: hacia afuera del objeto.
      const ex = b3.clone().sub(a3).normalize(), ez = u.clone().cross(arriba), ey = ez.clone().cross(ex);
      via.setRotationFromMatrix(new T.Matrix4().makeBasis(ex, ey, ez)); via.scale.setScalar(k);
      via.userData.dice = true; grupo.add(via);
      const plomada = sobre(new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 1, 8), mat(color('c-o'))), 9); grupo.add(plomada);
      grupo.userData.vivos = { via, plomada };
      SPEC.mover(T, grupo, d);
      return { tocables: [via], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const p = new T.Vector3(...aEsc(d, d.viajero.en)), pie = new T.Vector3(...aEsc(d, d.viajero.pie)), v = p.clone().sub(pie), L = v.length();
      q.via.position.copy(p);
      q.via.userData.texto = `Desde ${d.angulo.letra} hasta ${d.viajero.nombre} hay otro triángulo rectángulo, más chico y con el mismo ángulo.`;
      q.plomada.visible = L > 1e-6;
      if (L > 1e-6) { q.plomada.position.copy(pie).addScaledVector(v, 0.5); q.plomada.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); q.plomada.scale.set(1, L, 1); }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-razones-3d', dibujar, alt, montar, plano, girar, forma, mallas, escenario, OBJ, VAR, ANG_ARRIBA, separar };
});
