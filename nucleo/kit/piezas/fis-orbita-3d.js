/*
 * Pieza «fis-orbita-3d» (Mesa 4, 17 dic 2026): un cuerpo que gira alrededor de otro, con objetos reconocibles armados
 * con código: la Tierra con océanos, continentes y casquetes; la Luna gris con sus mares; el Sol que brilla; la
 * Estación Espacial con sus paneles; un satélite dorado con antena; el cometa con su coma y su cola. Es la figura de la
 * mesa «Cinco órbitas de verdad» de fisica.gravitacion.
 *
 * Afirmación de la figura: posiciones, flechas, tramos de igual tiempo y giros los calcula nucleo/orbitas3d.js
 * (regla 1); la pieza no sabe física: dibuja lo que le pasan. Girar no cambia la órbita.
 *
 * datos = Orbitas3D.escena(id, f) más:
 *   central: 'tierra' | 'sol'                 qué cuerpo está en el foco
 *   cuerpo:  'iss' | 'geo' | 'luna' | 'tierra' | 'halley'   qué cuerpo gira
 *   ejeCentral, ejeCuerpo: grados             inclinación del eje de giro propio respecto de la normal de la órbita
 *   nombres: { central, cuerpo }               nombres de los cuerpos (el texto alternativo; los cuerpos se reconocen solos)
 *   rotulos: { F, v, r?, tramo? }              textos de los rótulos de color: F (c-h), v (c-o); r (c-i) y tramo (c-d),
 *                                              opcionales (la mesa los lleva a su lectura para no amontonar el cuadro)
 *   alt
 *
 * Colores (regla 4): F⃗ magenta (c-h), v⃗ naranja (c-o), el radio r turquesa (c-i), el tramo de tiempo verde (c-d).
 * Los cuerpos llevan colores propios apagados (océano, tierra, roca, oro, panel) que se separan de esos cinco; los
 * tramos de igual tiempo (áreas) van en tinta, como en el resto de la unidad.
 * Las flechas, el radio y sus rótulos se dibujan encima de todo (sin prueba de profundidad): son el diagrama, y la
 * Tierra de la Estación Espacial, que casi llena la órbita, no debe taparlos.
 *
 * Animación (docs/3d.md §6): forma(datos) depende solo del caso; mover corre el cuerpo, las flechas, el radio, la cola
 * y los rótulos, y gira la Tierra cuando corresponde, sin rearmar la escena.
 * Atmósfera (docs/3d.md §7): ambiente sin suelo (los cuerpos flotan) y con respiro; tocar un cuerpo dice qué es y late.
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
  // Colores propios de los objetos (no son variables): apagados y lejos de los cinco de arriba.
  const OBJ = {
    oceano: '#2f63a8', tierraSeca: '#c9b27c', pasto: '#9fb08a', hielo: '#f4f6f8',
    luna: '#b9b5ae', mar: '#7f7b76', sol: '#ffd04a', halo: '#ffe7a0',
    panel: '#27427a', metal: '#d9dde2', oro: '#e2bd5c', nucleo: '#5b534b', coma: '#e3eef8',
  };
  const vistaDe = d => d.vista || { giro: 20, inclinacion: 35 };
  const aTres = p => [p[0], p[2], -p[1]];                     // física (z arriba) → three.js (y arriba)
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // Superficies armadas con código (sin texturas de archivo): una suma de ondas sobre la esfera decide qué es tierra
  // firme y qué es mar. La misma función para el respaldo y la escena viva.
  function relieve(lat, lon, s) {
    return Math.sin(3 * lon + 1 + s) * Math.cos(2 * lat) + 0.6 * Math.sin(5 * lon + 2 * lat + 0.5 * s)
      + 0.4 * Math.cos(7 * lon - 3 * lat + 1.3) + 0.3 * Math.sin(11 * lon + 5 * lat + s);
  }
  // Bordes suaves: el color pasa de uno a otro en una franja corta (con colores por vértice, un corte seco se ve en
  // escalones).
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mezcla = (a, b, x) => { const p = hex(a), q = hex(b), k = Math.max(0, Math.min(1, x)), s = k * k * (3 - 2 * k);
    return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * s).toString(16).padStart(2, '0')).join(''); };
  function colorTierra(lat, lon) {
    const n = relieve(lat, lon, 0);
    const suelo = mezcla(OBJ.pasto, OBJ.tierraSeca, (n - 0.8) / 0.3);
    const base = mezcla(OBJ.oceano, suelo, (n - 0.5) / 0.18);
    return mezcla(base, OBJ.hielo, (Math.abs(lat) - rad(64)) / rad(8));
  }
  function colorLuna(lat, lon) { return mezcla(OBJ.luna, OBJ.mar, (relieve(lat, lon, 2.1) - 0.45) / 0.25); }

  function alt(d) { return d.alt || 'Un cuerpo que gira alrededor de otro: se gira con el dedo.'; }

  // ---------- Respaldo plano (SVG) ----------
  const n1 = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : c || 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 300 / (2 * (d.dist || 8) * Math.tan(rad(17.5)));
    const p2 = p => { const q = girar(aTres(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return { W, H, E, p2 };
  }
  function punta(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(9, L * 0.4);
    return `${n1(b[0])},${n1(b[1])} ${n1(b[0] - ux * s - uy * s * 0.5)},${n1(b[1] - uy * s + ux * s * 0.5)} ${n1(b[0] - ux * s + uy * s * 0.5)},${n1(b[1] - uy * s - ux * s * 0.5)}`;
  }
  const texto = (p, t, c) => `<text x="${n1(p[0] + 6)}" y="${n1(p[1] - 6)}" fill="${col(c)}" font-size="13" font-weight="700">${esc(t)}</text>`;
  const colorCentral = d => (d.central === 'sol' ? OBJ.sol : OBJ.oceano);
  const colorCuerpo = d => ({ iss: OBJ.metal, geo: OBJ.oro, luna: OBJ.luna, tierra: OBJ.oceano, halley: OBJ.nucleo })[d.cuerpo] || OBJ.metal;
  function dibujar(d) {
    const { W, H, E, p2 } = plano(d), r = d.rotulos || {}, partes = [];
    (d.tramos || []).forEach((t, k) => partes.push(`<polygon points="${t.map(p => p2(p).map(n1).join(',')).join(' ')}" fill="currentColor" fill-opacity="${k % 2 ? 0.14 : 0.06}" stroke="currentColor" stroke-opacity="0.25" stroke-width="0.8"/>`));
    partes.push(`<polyline points="${(d.camino || []).map(p => p2(p).map(n1).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>`);
    const f = p2(d.foco), b = p2(d.posicion);
    partes.push(`<circle cx="${n1(f[0])}" cy="${n1(f[1])}" r="${n1(Math.max(4, d.rCentral * E))}" fill="${colorCentral(d)}"/>`);
    partes.push(`<line x1="${n1(f[0])}" y1="${n1(f[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="${col('c-i')}" stroke-width="2"/>`);
    partes.push(`<circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="${n1(Math.max(3, d.rCuerpo * E))}" fill="${colorCuerpo(d)}" stroke="currentColor" stroke-width="0.8"/>`);
    for (const [fl, c, t] of [[d.flechaF, 'c-h', r.F], [d.flechaV, 'c-o', r.v]]) {
      if (!fl) continue;
      const a = p2(fl.de), z = p2(fl.a);
      if (Math.hypot(z[0] - a[0], z[1] - a[1]) > 1.5) partes.push(`<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(z[0])}" y2="${n1(z[1])}" stroke="${col(c)}" stroke-width="3" stroke-linecap="round"/><polygon points="${punta(a, z)}" fill="${col(c)}"/>`);
      if (t) partes.push(texto(z, t, c));
    }
    if (r.r) partes.push(texto([(f[0] + b[0]) / 2, (f[1] + b[1]) / 2], r.r, 'c-i'));
    const nom = d.nombres || {};
    if (nom.central) partes.push(texto([f[0], f[1] - Math.max(4, d.rCentral * E)], nom.central, null));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Cuántas mallas arma la escena viva (presupuesto de docs/3d.md: 60 como máximo). Lo usa la prueba.
  const MALLAS_CUERPO = { iss: 9, geo: 5, luna: 1, tierra: 1, halley: 3 };
  function mallas(d) { return (d.central === 'sol' ? 2 : 1) + (MALLAS_CUERPO[d.cuerpo] || 1) + 2 /* tramos */ + 4 /* flechas */; }
  const forma = d => JSON.stringify([d.id, d.central, d.cuerpo, d.ejeCentral || 0, d.ejeCuerpo || 0]);

  // ---------- En vivo ----------
  function esfera(T, h, r, colorDe, seg) {
    const g = new T.SphereGeometry(r, seg * 2, seg), pos = g.getAttribute('position'), cols = [], c = new T.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), lat = Math.asin(Math.max(-1, Math.min(1, y / r))), lon = Math.atan2(z, x);
      c.set(colorDe(lat, lon)); cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    return new T.Mesh(g, h.material('#ffffff', { vertexColors: true }));
  }
  const caja = (T, h, x, y, z, color) => new T.Mesh(new T.BoxGeometry(x, y, z), h.material(color));
  // La Estación: armazón largo, cuatro pares de paneles azules, módulos blancos y radiadores. Largo total 2·r.
  function estacion(T, h, r) {
    const g = new T.Group(), s = r / 0.55;
    const viga = caja(T, h, 1.1 * s, 0.05 * s, 0.05 * s, OBJ.metal); g.add(viga);
    for (const x of [-0.46, -0.3, 0.3, 0.46]) { const p = caja(T, h, 0.13 * s, 0.008 * s, 0.62 * s, OBJ.panel); p.position.x = x * s; g.add(p); }
    const mod = new T.Mesh(new T.CylinderGeometry(0.06 * s, 0.06 * s, 0.5 * s, h.SEG), h.material(OBJ.metal)); mod.rotation.x = Math.PI / 2; g.add(mod);
    const mod2 = new T.Mesh(new T.CylinderGeometry(0.05 * s, 0.05 * s, 0.22 * s, h.SEG), h.material(OBJ.metal)); mod2.rotation.z = Math.PI / 2; mod2.position.z = 0.2 * s; g.add(mod2);
    for (const x of [-0.14, 0.14]) { const q = caja(T, h, 0.09 * s, 0.006 * s, 0.24 * s, '#f2f2ee'); q.position.set(x * s, 0.04 * s, 0); g.add(q); }
    return g;
  }
  // El satélite: caja dorada, dos alas de paneles y una antena (un plato hacia la Tierra).
  function satelite(T, h, r) {
    const g = new T.Group(), s = r / 0.33;
    g.add(caja(T, h, 0.22 * s, 0.22 * s, 0.22 * s, OBJ.oro));
    // Las alas van de norte a sur, como en los satélites geoestacionarios reales.
    for (const y of [-0.33, 0.33]) { const p = caja(T, h, 0.14 * s, 0.38 * s, 0.01 * s, OBJ.panel); p.position.y = y * s; g.add(p); }
    const plato = new T.Mesh(new T.ConeGeometry(0.11 * s, 0.06 * s, h.SEG, 1, true), h.material('#f2f2ee', { side: T.DoubleSide }));
    plato.rotation.z = Math.PI / 2; plato.position.x = 0.15 * s; g.add(plato);
    const brazo = caja(T, h, 0.06 * s, 0.015 * s, 0.015 * s, OBJ.metal); brazo.position.x = 0.12 * s; g.add(brazo);
    return g;
  }
  // El cometa: núcleo oscuro e irregular, coma clara alrededor y una cola que se arma una vez y se estira en mover.
  function cometa(T, h, r) {
    const g = new T.Group();
    const geo = new T.IcosahedronGeometry(r, 1), pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) { const k = 0.8 + 0.25 * Math.abs(Math.sin(i * 12.9898) * 1.7 % 1); pos.setXYZ(i, pos.getX(i) * k * 1.3, pos.getY(i) * k, pos.getZ(i) * k); }
    geo.computeVertexNormals();
    g.add(new T.Mesh(geo, h.material(OBJ.nucleo, { flatShading: true })));
    const coma = new T.Mesh(new T.SphereGeometry(r * 2.4, h.SEG, h.SEG / 2), new T.MeshBasicMaterial({ color: new T.Color(OBJ.coma), transparent: true, opacity: 0.45, depthWrite: false }));
    g.add(coma);
    const cola = new T.Mesh(new T.ConeGeometry(1, 1, h.SEG, 1, true), new T.MeshBasicMaterial({ color: new T.Color(OBJ.coma), transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide }));
    g.userData = { coma, cola };
    return { g, cola };
  }
  // Flecha que se estira en mover: asta de alto 1 (se escala) y punta de largo fijo.
  function flechaViva(T, h, color) {
    const g = new T.Group(), m = () => new T.MeshBasicMaterial({ color: new T.Color(color), depthTest: false, transparent: true, opacity: 1 });
    const asta = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 1, Math.max(8, h.SEG / 2)), m());
    const cono = new T.Mesh(new T.ConeGeometry(0.085, 0.24, Math.max(8, h.SEG / 2)), m());
    asta.renderOrder = cono.renderOrder = 10;
    g.add(asta); g.add(cono);
    return g;
  }
  function ponerFlecha(T, g, de, a) {
    const v = new T.Vector3().subVectors(a, de), largo = v.length();
    g.visible = largo > 0.02;
    if (!g.visible) return;
    const u = v.clone().normalize(), punta = Math.min(0.24, largo * 0.5), arriba = new T.Vector3(0, 1, 0), [asta, cono] = g.children;
    const fin = de.clone().addScaledVector(u, largo - punta);
    asta.position.copy(de).add(fin).multiplyScalar(0.5); asta.quaternion.setFromUnitVectors(arriba, u); asta.scale.set(1, Math.max(1e-3, largo - punta), 1);
    cono.position.copy(fin).addScaledVector(u, punta / 2); cono.quaternion.setFromUnitVectors(arriba, u); cono.scale.set(1, punta / 0.24, 1);
  }
  const DICE = {
    tierra: 'La Tierra: océanos, continentes y hielo en los polos.', sol: 'El Sol: en el foco de la órbita.',
    iss: 'La Estación Espacial, agrandada: a escala sería un punto.', geo: 'El satélite, agrandado: su antena mira a la Tierra.',
    luna: 'La Luna: siempre muestra la misma cara a la Tierra.', halley: 'El cometa Halley: núcleo de hielo y roca; la cola apunta lejos del Sol.',
  };

  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    ambiente: { suelo: false, respiro: true },
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => String(d.id || ''),
    distancia: d => d.dist || 8,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aTres(p));
      const tinta = h.varCss('--ink', '#2d2340'), color = c => h.varCss(`--${c}`, VAR[c]);
      const tocables = [];
      // Tramos de igual tiempo (Kepler II): dos mallas (pares e impares) y los radios que los separan.
      for (const par of [0, 1]) {
        const pos = [];
        d.tramos.forEach((t, k) => { if (k % 2 !== par) return; for (let j = 1; j < t.length - 1; j++) pos.push(...V(t[0]).toArray(), ...V(t[j]).toArray(), ...V(t[j + 1]).toArray()); });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        grupo.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: par ? 0.1 : 0.04, side: T.DoubleSide, depthWrite: false })));
      }
      const radios = []; for (const t of d.tramos) radios.push(V(t[0]), V(t[1]));
      grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(radios), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.18 })));
      grupo.add(new T.Line(new T.BufferGeometry().setFromPoints(d.camino.map(V)), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.6 })));
      // El cuerpo central, con su eje inclinado.
      const centralG = new T.Group(); centralG.position.copy(V(d.foco)); centralG.rotation.z = rad(d.ejeCentral || 0);
      let centralGira = null;
      if (d.central === 'sol') {
        const sol = new T.Mesh(new T.SphereGeometry(d.rCentral, h.SEG * 2, h.SEG), new T.MeshBasicMaterial({ color: new T.Color(OBJ.sol) }));
        const halo = new T.Mesh(new T.SphereGeometry(d.rCentral * 1.9, h.SEG, h.SEG / 2), new T.MeshBasicMaterial({ color: new T.Color(OBJ.halo), transparent: true, opacity: 0.35, depthWrite: false }));
        halo.raycast = () => {};
        centralG.add(sol); centralG.add(halo); sol.userData.dice = DICE.sol; tocables.push(sol);
      } else {
        const tierra = esfera(T, h, d.rCentral, colorTierra, Math.max(16, h.SEG * 1.5));
        centralGira = tierra; centralG.add(tierra); tierra.userData.dice = DICE.tierra; tocables.push(tierra);
      }
      grupo.add(centralG);
      // El cuerpo que gira.
      const cuerpoG = new T.Group(); let cola = null;
      if (d.cuerpo === 'iss') cuerpoG.add(estacion(T, h, d.rCuerpo));
      else if (d.cuerpo === 'geo') cuerpoG.add(satelite(T, h, d.rCuerpo));
      else if (d.cuerpo === 'luna') cuerpoG.add(esfera(T, h, d.rCuerpo, colorLuna, Math.max(12, h.SEG / 2)));
      else if (d.cuerpo === 'tierra') { const t = esfera(T, h, d.rCuerpo, colorTierra, Math.max(12, h.SEG / 2)); t.rotation.z = rad(d.ejeCuerpo || 0); cuerpoG.add(t); }
      else { const c = cometa(T, h, d.rCuerpo); cuerpoG.add(c.g); cola = c.cola; grupo.add(cola); }
      cuerpoG.userData.dice = DICE[d.cuerpo] || ''; tocables.push(cuerpoG);
      grupo.add(cuerpoG);
      // El radio r (turquesa) y las flechas, encima de todo.
      const radio = new T.Line(new T.BufferGeometry().setFromPoints([V(d.foco), V(d.posicion)]), new T.LineBasicMaterial({ color: new T.Color(color('c-i')), depthTest: false, transparent: true }));
      radio.renderOrder = 9; grupo.add(radio);
      const fF = flechaViva(T, h, color('c-h')), fV = flechaViva(T, h, color('c-o'));
      grupo.add(fF); grupo.add(fV);
      const r = d.rotulos || {}, nom = d.nombres || {};
      const vivos = { centralGira, cuerpoG, cola, radio, fF, fV,
        eF: h.etiqueta(V(d.flechaF.a), r.F || '', { color: 'c-h' }), eV: h.etiqueta(V(d.flechaV.a), r.v || '', { color: 'c-o' }),
        eR: r.r ? h.etiqueta(V(d.foco), r.r, { color: 'c-i' }) : null,
        eT: r.tramo ? h.etiqueta(V(centro(delante(d.tramos))), r.tramo, { color: 'c-d' }) : null };
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.dice) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const V = p => new T.Vector3(...aTres(p)), r = d.rotulos || {};
      const b = V(d.posicion);
      q.cuerpoG.position.copy(b);
      q.cuerpoG.rotation.y = d.giroCuerpo || 0;                       // en three, girar alrededor de y es girar en el plano de la órbita
      if (q.centralGira) q.centralGira.rotation.y = d.giroCentral || 0;
      if (q.cola) {
        q.cola.visible = !!d.cola;
        if (d.cola) {
          const u = V(d.cola.dir).normalize(), L = d.cola.largo;
          q.cola.scale.set(d.rCuerpo * 2.2, L, d.rCuerpo * 2.2);
          q.cola.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), u);  // la punta del cono queda junto al núcleo
          q.cola.position.copy(b).addScaledVector(u, L / 2);
        }
      }
      const at = q.radio.geometry.getAttribute('position'), f = V(d.foco);
      at.setXYZ(0, f.x, f.y, f.z); at.setXYZ(1, b.x, b.y, b.z); at.needsUpdate = true; q.radio.geometry.computeBoundingSphere();
      ponerFlecha(T, q.fF, V(d.flechaF.de), V(d.flechaF.a));
      ponerFlecha(T, q.fV, V(d.flechaV.de), V(d.flechaV.a));
      // Más allá de la punta, y nunca a menos de 0,8 del cuerpo: con una flecha corta (el cometa lejos del Sol) el rótulo
      // taparía el cuerpo.
      const lejos = (fl, extra) => { const de = V(fl.de), u = V(fl.a).sub(de), l = u.length();
        return l > 1e-6 ? de.addScaledVector(u.normalize(), Math.max(l + extra, 0.8)) : de.add(new T.Vector3(0, 0.8, 0)); };
      // Rótulos: cada uno un poco más allá de la punta de su flecha (las flechas son largas para que el rótulo no tape el
      // cuerpo); r, si viene, cerca del cuerpo central, corrido hacia delante del movimiento.
      // Si el punto de un rótulo cae dentro del cuerpo central (la Tierra de la Estación), se lleva afuera, junto al
      // cuerpo que gira: dentro, la base lo atenuaría como tapado.
      const atras = V(d.flechaV.de).sub(V(d.flechaV.a)); if (atras.length() > 1e-6) atras.normalize();
      const afuera = b.clone().sub(f); if (afuera.length() > 1e-6) afuera.normalize();
      const fuera = (p, otro) => (p.distanceTo(f) < d.rCentral * 1.08 ? otro : p);
      const pV = lejos(d.flechaV, 0.3), pF = fuera(lejos(d.flechaF, 0.3), b.clone().addScaledVector(atras, 0.5).addScaledVector(afuera, -0.05));
      const sep = separar(pV.toArray(), pF.toArray(), vistaDe(d));
      h.moverEtiqueta(q.eV, pV, r.v || '');
      h.moverEtiqueta(q.eF, pF.add(new T.Vector3(...sep)), r.F || '');
      if (q.eR) h.moverEtiqueta(q.eR, fuera(f.clone().lerp(b, 0.42).addScaledVector(atras, -0.3), b.clone().addScaledVector(afuera, 0.42)), r.r || '');
      return true;
    },
  };
  // Que el rótulo de F no pise al de v (17 dic, revisión de capturas): con la vista de partida se estima dónde cae cada
  // uno en la pantalla (en unidades de la escena: un rótulo mide unas 1,9 de ancho y 0,4 de alto); si se pisan, el de F
  // se corre en vertical en la pantalla lo justo para despegarse. Devuelve el corrimiento en coordenadas del grupo.
  function separar(pV, pF, v) {
    const a = girar(pV, v.giro, v.inclinacion), b = girar(pF, v.giro, v.inclinacion), dx = b[0] - a[0], dy = b[1] - a[1];
    if (Math.abs(dx) >= 1.9 || Math.abs(dy) >= 0.48) return [0, 0, 0];
    const falta = (dy >= 0 ? 1 : -1) * (0.48 - Math.abs(dy));
    return desgirar([0, falta, 0], v.giro, v.inclinacion);
  }
  // Lo inverso de girar: de la pantalla al grupo.
  function desgirar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const y = p[1] * Math.cos(b) + p[2] * Math.sin(b), z = -p[1] * Math.sin(b) + p[2] * Math.cos(b);
    return [p[0] * Math.cos(a) - z * Math.sin(a), y, p[0] * Math.sin(a) + z * Math.cos(a)];
  }
  // El tramo más cercano a quien mira (y física más negativa), para su rótulo.
  function delante(ts) { return ts.reduce((m, t) => (centro(t)[1] < centro(m)[1] ? t : m), ts[0]); }
  function centro(t) { const s = [0, 0, 0]; for (const p of t) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } return s.map(x => x / t.length); }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-orbita-3d', dibujar, alt, montar, plano, girar, desgirar, separar, aTres, mallas, forma, colorTierra, colorLuna, OBJ, VAR };
});
