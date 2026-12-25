/*
 * Pieza «fis-patio-3d» (Mesa 2.0, 17 dic 2026, docs/3d.md): el patio de los lanzamientos. Un lanzapelotas en cinco
 * escenarios (azotea con piscina, cancha, dos pelotas, balcón y canasta) dispara una pelota; mientras vuela deja dos
 * sombras: la del piso (avanza parejo: MRU) y la de la pared de medir, detrás del lanzador (sube y baja: MRUV), con una
 * marca cada `dt` segundos en cada una. No calcula física (regla 1): todo número sale de nucleo/tiro3d.js, que usa el
 * motor de plantillas/tiro-parabolico; aquí solo se dibuja.
 *
 * datos (de Tiro3D.escena): { escena, caso: { y0, caja: { x, y }, pared, dt, blanco, gemela }, v0, ang, vista,
 *   lanzador: { x, y, ang }, flechaV0: { de, a }, vuela, camino: [[x, y]…], bola: { x, y, visible }, sombras: { x, y },
 *   marcas: [{ x, y, visible }], flechas: { vx, vy }, cayo: { x, hace, visible } | null, acierta,
 *   gemela: { ang, camino, bola } | undefined, alt }
 * Coordenadas en metros (x adelante, y arriba); la profundidad del escenario es decorativa y va en unidades de escena.
 *
 * Colores (los de la unidad): naranja c-o la velocidad (v₀, vₓ, v_y); violeta c-f la posición (el camino, las sombras,
 * sus marcas y los rótulos x, y). El escenario va en tonos neutros y cálidos de la cáscara, más un amarillo de sol y un
 * azul de agua que no son colores de variable. El lanzapelotas, la pelota, la piscina y el aro son dibujos de prueba,
 * armados con código (data-prueba en el respaldo).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, root) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const ANCHO = 6.6;
  const ANCHO_PARED = 0.34;  // ancho de la tabla de medir (unidades de escena)          // unidades de escena que ocupa el escenario de punta a punta
  const FONDO = 1.2;          // media profundidad del piso (unidades de escena)
  const lista = x => (Array.isArray(x) ? x : []);
  // Escala y centro de cada escenario: de la pared de medir (con 1 m de aire) al borde del cuadro.
  function marco(d) {
    const c = d.caso, x0 = c.pared - 1, x1 = c.caja.x + 1, k = ANCHO / (x1 - x0);
    return { k, cx: (x0 + x1) / 2, baja: c.caja.y * k / 2 + 0.45, x0, x1 };
  }
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 12 };

  function alt(d) { return d.alt || 'Un lanzapelotas dispara una pelota; sus dos sombras marcan cómo avanza y cómo sube.'; }

  // ---------- Respaldo plano: vista de lado, con las marcas de las dos sombras ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const W = 320, H = 240, m = marco(d), E = (W - 20) / (m.x1 - m.x0);
    const p2 = (x, y) => [10 + (x - m.x0) * E, H - 22 - y * E];
    return { W, H, E, p2, m };
  }
  function dibujar(d) {
    const { W, H, p2 } = plano(d), c = d.caso, partes = [];
    const piso = p2(c.pared - 1, 0)[1];
    partes.push(`<line x1="4" y1="${n(piso)}" x2="${W - 4}" y2="${n(piso)}" stroke="currentColor" stroke-width="2"/>`);
    // Pared de medir.
    const pa = p2(c.pared, 0), pb = p2(c.pared, c.caja.y);
    partes.push(`<line class="kit-pared" x1="${n(pa[0])}" y1="${n(pa[1])}" x2="${n(pb[0])}" y2="${n(pb[1])}" stroke="currentColor" stroke-opacity="0.45" stroke-width="5"/>`);
    // Plataforma de salida (azotea, balcón o trípode).
    if (c.y0 > 0) {
      const a = p2(c.id === 'canasta' ? -0.4 : -6, 0), b = p2(c.id === 'canasta' ? 0.15 : 0, c.y0);
      partes.push(`<rect class="kit-edificio" x="${n(a[0])}" y="${n(b[1])}" width="${n(b[0] - a[0])}" height="${n(a[1] - b[1])}" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>`);
    }
    // Blanco.
    if (c.blanco && c.blanco.tipo === 'piscina') {
      const a = p2(c.blanco.x - c.blanco.medio, 0), b = p2(c.blanco.x + c.blanco.medio, 0);
      partes.push(`<rect class="kit-blanco" data-prueba="1" x="${n(a[0])}" y="${n(a[1] - 3)}" width="${n(b[0] - a[0])}" height="6" fill="#6f9fcf"/>`);
    } else if (c.blanco && c.blanco.tipo === 'aro') {
      const a = p2(c.blanco.x - c.blanco.r, c.blanco.y), b = p2(c.blanco.x + c.blanco.r, c.blanco.y), pie = p2(c.blanco.x + 1.2, 0), top = p2(c.blanco.x + 1.2, c.blanco.y + 0.9);
      partes.push(`<line x1="${n(pie[0])}" y1="${n(pie[1])}" x2="${n(top[0])}" y2="${n(top[1])}" stroke="currentColor" stroke-width="2"/>`,
        `<line class="kit-blanco" data-prueba="1" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="currentColor" stroke-width="3"/>`);
    }
    // El camino (violeta) y la gemela (punteada, tenue).
    const linea = (pts, extra) => `<polyline class="kit-camino" points="${pts.map(q => p2(q[0], q[1]).map(n).join(',')).join(' ')}" fill="none" stroke="${col('c-f')}" stroke-width="2.5" stroke-linejoin="round"${extra || ''}/>`;
    if (d.gemela) partes.push(linea(d.gemela.camino, ' stroke-opacity="0.45" stroke-dasharray="5 4"'));
    if (d.vuela) partes.push(linea(d.camino));
    // Marcas de las dos sombras.
    for (const mk of lista(d.marcas).filter(q => q.visible)) {
      const s = p2(mk.x, 0), w = p2(c.pared, mk.y);
      partes.push(`<circle class="kit-marca" cx="${n(s[0])}" cy="${n(s[1])}" r="3" fill="${col('c-f')}"/>`, `<circle class="kit-marca" cx="${n(w[0])}" cy="${n(w[1])}" r="3" fill="${col('c-f')}"/>`);
    }
    // Lanzador, flecha v₀ y pelota.
    const L = p2(d.lanzador.x, d.lanzador.y), fa = p2(...d.flechaV0.a);
    partes.push(`<circle class="kit-lanzador" data-prueba="1" cx="${n(L[0])}" cy="${n(L[1])}" r="6" fill="#4b3f63"/>`);
    partes.push(`<g class="kit-flecha"><line x1="${n(L[0])}" y1="${n(L[1])}" x2="${n(fa[0])}" y2="${n(fa[1])}" stroke="${col('c-o')}" stroke-width="3"/></g>`,
      `<text x="${n(fa[0] + 4)}" y="${n(fa[1] - 4)}" fill="${col('c-o')}" font-size="13" font-weight="700">v₀</text>`);
    if (d.bola.visible) {
      const b = p2(d.bola.x, d.bola.y), s = p2(d.sombras.x, 0), w = p2(c.pared, d.sombras.y);
      partes.push(`<circle class="kit-bola" data-prueba="1" cx="${n(b[0])}" cy="${n(b[1])}" r="5" fill="#f4efe6" stroke="currentColor" stroke-width="1.5"/>`);
      if (d.vuela) partes.push(`<text x="${n(s[0] - 4)}" y="${n(s[1] + 16)}" fill="${col('c-f')}" font-size="13" font-weight="700">x</text>`,
        `<text x="${n(w[0] + 6)}" y="${n(w[1] + 4)}" fill="${col('c-f')}" font-size="13" font-weight="700">y</text>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué arma la escena: cambia solo con el escenario. Rapidez, ángulo y t mueven lo armado (docs/3d.md §6).
  const forma = d => JSON.stringify([d.escena || '', !!d.caso.gemela, lista(d.marcas).length, lista(d.camino).length]);
  // Objetos que arma la escena viva (mallas, líneas y puntos; presupuesto: 60). Las marcas van en dos InstancedMesh y las
  // ventanas y los edificios del fondo, en uno cada uno. Lo usa la prueba.
  function mallas(d) {
    const c = d.caso;
    let m = 3 /* piso, sus líneas y el riel */ + 2 /* pared y rayas */ + 1 /* telón del cielo */ + 3 /* lanzador */
      + 2 /* pelota y franja */ + 2 /* camino y guías */ + 2 /* sombras */ + 2 /* marcas */ + 6 /* tres flechas */ + 2 /* humo y polvo */;
    if (c.y0 > 0) m += c.id === 'canasta' ? 2 : c.id === 'balcon' ? 3 : 2;
    if (c.blanco && c.blanco.tipo === 'piscina') m += 2;
    if (c.blanco && c.blanco.tipo === 'aro') m += 4;
    if (d.caso.gemela) m += 2;
    return m;
  }

  // ---------- En vivo ----------
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: 10.8, distMin: 3.6, distMax: 17,
    construir(T, grupo, d, e, h) {
      const c = d.caso, m = marco(d), k = m.k;
      const V = (x, y, z) => new T.Vector3((x - m.cx) * k, y * k - m.baja, z || 0);
      const osc = h.oscuro();
      const tinta = h.varCss('--ink', '#2d2340');
      const naranja = h.varCss('--c-o', VAR['c-o']), violeta = h.varCss('--c-f', VAR['c-f']);
      const tono = osc
        ? { piso: '#5d5466', linea: '#a79cb3', pared: '#7a6f86', edificio: '#6e6379', ventana: '#4c6178', lanzador: '#c9bfd6', boca: '#2a2233', fondo: '#433a4d', agua: '#4f7fae', borde: '#8b8096', aro: '#e7e0ee', tablero: '#d9d2e0', bola: '#f4efe6', franja: '#e0a92a' }
        : { piso: '#e4d8c6', linea: '#fbf7f0', pared: '#f2e8d8', edificio: '#eadfcf', ventana: '#9fb4c6', lanzador: '#4b3f63', boca: '#231b30', fondo: '#eee3d6', agua: '#6f9fcf', borde: '#f5efe6', aro: '#3a3046', tablero: '#fbf8f3', bola: '#3a2f4c', franja: '#f0b93a' };
      // En la mesa nueva (h.estudio) el cuarto ya da la noche: el patio se aclara para que la pelota y las sombras se lean, y
      // no lleva telón de cielo, que ahí era un rectángulo morado de media pantalla.
      if (h.estudio && osc) Object.assign(tono, { piso: '#85796c', linea: '#fbf7f0', pared: '#8f849b', edificio: '#8b8096' });
      const mat = (cl, o) => h.material(cl, o);
      const tocables = [];
      const nombrar = (o, nombre) => { o.userData.nombre = nombre; tocables.push(o); return o; };

      // Piso del patio (losa) con sus líneas blancas y la línea por donde corre la sombra.
      const largo = (m.x1 - m.x0) * k;
      const piso = new T.Mesh(new T.BoxGeometry(largo, 0.08, FONDO * 2), mat(tono.piso));
      piso.position.set(0, -m.baja - 0.04, 0); grupo.add(nombrar(piso, 'piso'));
      const lineas = [];
      const seg = (a, b) => lineas.push(a, b);
      const yl = -m.baja + 0.002;
      seg(new T.Vector3(-largo / 2 + 0.1, yl, FONDO - 0.15), new T.Vector3(largo / 2 - 0.1, yl, FONDO - 0.15));
      seg(new T.Vector3(-largo / 2 + 0.1, yl, -FONDO + 0.15), new T.Vector3(largo / 2 - 0.1, yl, -FONDO + 0.15));
      if (c.id === 'cancha' || c.id === 'dos') {
        const mx = V(c.caja.x / 2, 0).x;
        seg(new T.Vector3(mx, yl, -FONDO + 0.15), new T.Vector3(mx, yl, FONDO - 0.15));
        for (let a = 0; a < 24; a++) seg(new T.Vector3(mx + 0.45 * Math.cos(a / 24 * 2 * Math.PI), yl, 0.45 * Math.sin(a / 24 * 2 * Math.PI)),
          new T.Vector3(mx + 0.45 * Math.cos((a + 1) / 24 * 2 * Math.PI), yl, 0.45 * Math.sin((a + 1) / 24 * 2 * Math.PI)));
      }
      grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lineas), new T.LineBasicMaterial({ color: new T.Color(tono.linea) })));
      // Riel de la sombra del piso (z = 0) y de la pared: una línea fina de tinta, para leer los pasos.
      const riel = new T.LineSegments(new T.BufferGeometry().setFromPoints([V(0, 0.001), V(c.caja.x, 0.001), V(c.pared + 0.02, 0), V(c.pared + 0.02, c.caja.y)]),
        new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.25 }));
      grupo.add(riel);

      // Pared de medir, detrás del lanzador: una tabla alta que mira al frente, con rayitas cada 5 m (1 m en la canasta).
      // La luz que viene de adelante (desde +x) deja ahí la sombra de la pelota a su misma altura.
      const alto = c.caja.y * k, pared = new T.Mesh(new T.BoxGeometry(ANCHO_PARED, alto, 0.05), mat(tono.pared));
      pared.position.copy(V(c.pared, c.caja.y / 2, -0.03)); grupo.add(nombrar(pared, 'pared'));
      const paso = c.caja.y <= 10 ? 1 : 5, rayas = [];
      for (let y = paso; y < c.caja.y; y += paso) rayas.push(V(c.pared, y, 0.001).add(new T.Vector3(-ANCHO_PARED / 2, 0, 0)), V(c.pared, y, 0.001).add(new T.Vector3(-ANCHO_PARED / 5, 0, 0)));
      grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(rayas), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.4 })));

      // Fondo: un telón de cielo de tarde (degradado en un lienzo, sin archivos) con la silueta de la ciudad y el sol.
      // Da lugar y luz; va lejos y en tonos suaves, para no competir con la pelota.
      const q = new T.Object3D();
      const telonAlto = alto + 9, telon = new T.Mesh(new T.PlaneGeometry(largo * 2.4, telonAlto), new T.MeshBasicMaterial({ map: cielo(T, osc, c.id), depthWrite: false }));
      telon.position.set(0, -m.baja - 0.1 + telonAlto / 2, -FONDO - 0.6); telon.renderOrder = -2; if (h.estudio) telon.visible = false; grupo.add(telon);

      // Plataforma de salida: azotea (edificio), balcón (edificio con losa y baranda) o trípode (canasta).
      if (c.y0 > 0 && c.id !== 'canasta') {
        const altoEd = c.id === 'balcon' ? c.y0 + 7 : c.y0, ancho = 6;
        const ed = new T.Mesh(new T.BoxGeometry(ancho * k, altoEd * k, FONDO * 1.1), mat(tono.edificio));
        ed.position.copy(V(-ancho / 2 - (c.id === 'balcon' ? 1.2 : 0), altoEd / 2, -0.15)); grupo.add(nombrar(ed, 'edificio'));
        // Ventanas: una cuadrícula instanciada en la cara de adelante.
        const filas = Math.floor(altoEd / 3.5), vent = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat(tono.ventana), filas * 2);
        for (let f = 0; f < filas; f++) for (let cc = 0; cc < 2; cc++) {
          q.position.copy(V(-ancho * (0.3 + 0.4 * cc) - (c.id === 'balcon' ? 1.2 : 0), 1.6 + f * 3.5, -0.15 + FONDO * 0.55 + 0.005)); q.scale.set(1.3 * k, 1.6 * k, 0.02); q.updateMatrix();
          vent.setMatrixAt(f * 2 + cc, q.matrix);
        }
        grupo.add(vent);
        if (c.id === 'balcon') {
          const losa = new T.Mesh(new T.BoxGeometry(2.4 * k, 0.5 * k, FONDO * 0.7), mat(tono.borde));
          losa.position.copy(V(-0.6, c.y0 - 0.25)); grupo.add(losa);
        }
      } else if (c.id === 'canasta') {
        const pata = h.barra(V(-0.1, 0), V(-0.1, c.y0 - 0.15), 0.035, tono.lanzador);
        grupo.add(pata);
        const tabla = new T.Mesh(new T.BoxGeometry(0.6 * k, 0.12 * k, 0.6 * k), mat(tono.borde));
        tabla.position.copy(V(-0.1, c.y0 - 0.2)); grupo.add(tabla);
      }

      // Blanco: piscina (agua con borde) o canasta (poste, tablero, aro y red).
      let blanco = null;
      if (c.blanco && c.blanco.tipo === 'piscina') {
        const b = c.blanco, g = new T.Group();
        const borde = new T.Mesh(new T.BoxGeometry((2 * b.medio + 1.2) * k, 0.05, FONDO * 1.0), mat(tono.borde));
        const agua = new T.Mesh(new T.BoxGeometry(2 * b.medio * k, 0.05, FONDO * 0.82), mat(tono.agua, { shininess: 90 }));
        borde.position.copy(V(b.x, 0)); borde.position.y += 0.02; agua.position.copy(V(b.x, 0)); agua.position.y += 0.035;
        g.add(borde); g.add(agua); grupo.add(g); blanco = nombrar(g, 'piscina');
      } else if (c.blanco && c.blanco.tipo === 'aro') {
        const b = c.blanco, g = new T.Group();
        g.add(h.barra(V(b.x + 1.2, 0), V(b.x + 1.2, b.y + 0.9), 0.04, tono.aro));
        const tablero = new T.Mesh(new T.BoxGeometry(0.05, 1.05 * k, 1.8 * k), mat(tono.tablero));
        tablero.position.copy(V(b.x + 0.45, b.y + 0.4)); g.add(tablero);
        const aro = new T.Mesh(new T.TorusGeometry(b.r * k * 1.15, 0.018, 8, h.SEG), mat(tono.aro));
        aro.rotation.x = Math.PI / 2; aro.position.copy(V(b.x, b.y)); g.add(aro);
        const red = [], rr = b.r * k * 1.15;
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * 2 * Math.PI, a2 = a + Math.PI / 10;
          red.push(new T.Vector3(Math.cos(a) * rr, 0, Math.sin(a) * rr).add(V(b.x, b.y)), new T.Vector3(Math.cos(a2) * rr * 0.6, -0.4 * k, Math.sin(a2) * rr * 0.6).add(V(b.x, b.y)));
        }
        g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(red), new T.LineBasicMaterial({ color: new T.Color(tono.aro) })));
        grupo.add(g); blanco = nombrar(g, 'aro');
      }

      // El lanzapelotas: una cúpula con su cañón, que gira hasta el ángulo de salida. La pelota sale de su centro.
      const lan = new T.Group(); lan.position.copy(V(0, c.y0)); lan.scale.setScalar(1.35);
      const cupula = new T.Mesh(new T.SphereGeometry(0.15, h.SEG, Math.max(8, h.SEG / 2), 0, Math.PI * 2, 0, Math.PI / 2), mat(tono.lanzador));
      lan.add(cupula);
      const canon = new T.Group();
      const tubo = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 0.36, Math.max(8, h.SEG / 2)), mat(tono.lanzador));
      tubo.rotation.z = -Math.PI / 2; tubo.position.x = 0.16; canon.add(tubo);
      const boca = new T.Mesh(new T.TorusGeometry(0.056, 0.014, 6, Math.max(8, h.SEG / 2)), mat(tono.boca));
      boca.rotation.y = Math.PI / 2; boca.position.x = 0.34; canon.add(boca);
      lan.add(canon); grupo.add(nombrar(lan, 'lanzador'));

      // La pelota (con una franja que gira) y la gemela.
      const R = Math.max(0.16, 0.12 * k) * (h.estudio ? 1.35 : 1);
      const bola = new T.Group();
      bola.add(new T.Mesh(new T.SphereGeometry(R, h.SEG, Math.max(8, h.SEG / 2)), mat(tono.bola, { shininess: 60 })));
      const franja = new T.Mesh(new T.TorusGeometry(R * 1.005, R * 0.16, 6, h.SEG), mat(tono.franja));
      bola.add(franja); grupo.add(nombrar(bola, 'pelota'));
      let gemela = null;
      if (c.gemela) {
        gemela = new T.Mesh(new T.SphereGeometry(R * 0.92, h.SEG, Math.max(8, h.SEG / 2)), mat(tono.bola, { transparent: true, opacity: 0.6 }));
        grupo.add(nombrar(gemela, 'gemela'));
      }

      // El camino (violeta) y el de la gemela (violeta tenue, punteado).
      const N = lista(d.camino).length;
      const caminoL = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: N }, () => new T.Vector3())), new T.LineBasicMaterial({ color: new T.Color(violeta) }));
      grupo.add(caminoL);
      let caminoG = null;
      if (c.gemela) {
        caminoG = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: N }, () => new T.Vector3())),
          new T.LineDashedMaterial({ color: new T.Color(violeta), dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.6 }));
        grupo.add(caminoG);
      }
      // Guías de la pelota a sus sombras (tinta tenue, punteadas).
      const guias = new T.LineSegments(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Vector3()]),
        new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.45 }));
      grupo.add(guias);

      // Las dos sombras (discos violetas) y sus marcas (dos InstancedMesh: piso y pared).
      const disco = new T.CircleGeometry(1, h.SEG);
      const sombraP = new T.Mesh(disco, mat(violeta)); sombraP.rotation.x = -Math.PI / 2; sombraP.scale.setScalar(R * 0.95);
      const sombraW = new T.Mesh(disco, mat(violeta)); sombraW.scale.setScalar(R * 0.95);
      grupo.add(nombrar(sombraP, 'sombra-piso')); grupo.add(nombrar(sombraW, 'sombra-pared'));
      const M = lista(d.marcas).length;
      const marcaGeo = new T.CircleGeometry(1, Math.max(8, h.SEG / 2));
      const marcasP = new T.InstancedMesh(marcaGeo, mat(violeta, { transparent: true, opacity: 0.75 }), M);
      const marcasW = new T.InstancedMesh(marcaGeo, mat(violeta, { transparent: true, opacity: 0.75 }), M);
      grupo.add(marcasP); grupo.add(marcasW);

      // Flechas: v₀ en la boca (fija mientras no cambie la rapidez o el ángulo), vₓ y v_y en la pelota.
      const flecha = () => { const g = h.flecha(new T.Vector3(0, 0, 0), new T.Vector3(1, 0, 0), 0.034, naranja); grupo.add(g); return g; };
      const fV0 = flecha(), fVx = flecha(), fVy = flecha();

      // Polvo al salir y al caer: dos nubecitas de puntos (no en ahorro ni con movimiento reducido).
      const conVida = !h.ahorro && !reducido();
      const puntos = (cl, nP) => {
        const p = new T.Points(new T.BufferGeometry().setFromPoints(Array.from({ length: nP }, () => new T.Vector3())),
          new T.PointsMaterial({ color: new T.Color(cl), size: 0.1, transparent: true, opacity: 0, depthWrite: false }));
        p.visible = false; grupo.add(p); return p;
      };
      const humo = conVida ? puntos(osc ? '#d9d0e3' : '#b8aa9b', 14) : null;
      const polvo = conVida ? puntos(c.blanco && c.blanco.tipo === 'piscina' ? '#dcebf7' : (osc ? '#d9d0e3' : '#a8998a'), 18) : null;

      const r = { x: h.etiqueta(new T.Vector3(), 'x', { color: 'c-f', letra: true }), y: h.etiqueta(new T.Vector3(), 'y', { color: 'c-f', letra: true }),
        v0: h.etiqueta(new T.Vector3(), 'v₀', { color: 'c-o', letra: true }), vx: h.etiqueta(new T.Vector3(), 'vx', { color: 'c-o', letra: true }),
        vy: h.etiqueta(new T.Vector3(), 'vy', { color: 'c-o', letra: true }),
        g: c.gemela ? h.etiqueta(new T.Vector3(), '', {}) : null };
      grupo.userData.vivos = { V, k, R, canon, bola, franja, gemela, caminoL, caminoG, guias, sombraP, sombraW, marcasP, marcasW, fV0, fVx, fVy, humo, polvo, blanco, r, q, prev: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar(o) {
      const n = o && o.userData && o.userData.nombre;
      return {
        piso: 'El piso: la sombra violeta de la pelota avanza por aquí a pasos iguales.',
        pared: 'La pared de medir: la sombra de la pelota sube y baja por ella, como si cayera sola.',
        edificio: 'Desde aquí sale la pelota: su altura le da más tiempo en el aire.',
        piscina: 'La piscina: el blanco desde la azotea.',
        aro: 'El aro, a 3,05 m de alto: la pelota debe entrar bajando.',
        lanzador: 'El lanzapelotas: su cañón apunta con el ángulo de salida.',
        pelota: 'La pelota: avanza de lado y cae a la vez.',
        gemela: 'La otra pelota: misma rapidez, el ángulo que completa 90°.',
        'sombra-piso': 'La sombra del piso: dice cuánto avanzó de lado (x).',
        'sombra-pared': 'La sombra de la pared: dice a qué altura va (y).',
      }[n] || '';
    },
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const c = d.caso, V = q.V, R = q.R;
      // Cañón y flecha v₀.
      q.canon.rotation.z = rad(d.lanzador.ang);
      ponerFlecha(T, q.fV0, V(...d.flechaV0.de), V(...d.flechaV0.a));
      h.moverEtiqueta(q.r.v0, V(...d.flechaV0.a).add(new T.Vector3(0.12, 0.12, 0)));
      // Pelota (gira con lo que avanza) y su camino.
      const B = V(d.bola.x, d.bola.y).add(new T.Vector3(0, d.vuela ? 0 : R, 0));
      if (d.bola.y <= 0 && d.vuela) B.y += R;
      q.bola.position.copy(B); q.bola.visible = d.bola.visible;
      q.franja.rotation.set(Math.PI / 2, 0, 0); q.bola.rotation.z = -d.bola.x * q.k / R;
      ponerPuntos(q.caminoL, d.camino.map(p => V(p[0], p[1])));
      if (q.caminoG && d.gemela) {
        ponerPuntos(q.caminoG, d.gemela.camino.map(p => V(p[0], p[1])));
        q.gemela.position.copy(V(d.gemela.bola.x, d.gemela.bola.y)); if (d.gemela.bola.y <= 0) q.gemela.position.y += R;
        q.gemela.visible = d.gemela.bola.visible;
        h.moverEtiqueta(q.r.g, q.gemela.position.clone().add(new T.Vector3(0, R + 0.2, 0)), `${d.gemela.ang}°`); ver(q.r.g, d.gemela.bola.visible);
        q.caminoG.visible = true;
      } else if (q.r.g) { ver(q.r.g, false); q.gemela.visible = false; q.caminoG.visible = false; }
      // Sombras y guías.
      const S = V(d.sombras.x, 0); S.y += 0.006;
      const W = V(c.pared, d.sombras.y); W.z += 0.03;
      const vis = d.vuela && d.bola.visible;
      q.sombraP.position.copy(S); q.sombraW.position.copy(W); q.sombraP.visible = vis; q.sombraW.visible = vis;
      const BG = V(d.bola.x, d.bola.y);
      ponerPuntos(q.guias, vis ? [BG, S, BG, W] : [BG, BG, BG, BG]);
      h.moverEtiqueta(q.r.x, S.clone().add(new T.Vector3(0, 0.03, 0.42))); ver(q.r.x, vis);
      h.moverEtiqueta(q.r.y, W.clone().add(new T.Vector3(-ANCHO_PARED / 2 - 0.2, 0, 0))); ver(q.r.y, vis);
      // Marcas: visibles las que ya pasaron (las demás, escaladas a cero).
      const M = new T.Object3D(), rm = R * 0.75;
      lista(d.marcas).forEach((mk, i) => {
        const s = mk.visible ? rm : 1e-5;
        M.position.copy(V(mk.x, 0)); M.position.y += 0.004; M.rotation.set(-Math.PI / 2, 0, 0); M.scale.setScalar(s); M.updateMatrix(); q.marcasP.setMatrixAt(i, M.matrix);
        M.position.copy(V(c.pared, mk.y)); M.position.z += 0.028; M.rotation.set(0, 0, 0); M.scale.setScalar(s); M.updateMatrix(); q.marcasW.setMatrixAt(i, M.matrix);
      });
      q.marcasP.instanceMatrix.needsUpdate = true; q.marcasW.instanceMatrix.needsUpdate = true;
      // Flechas de la velocidad en la pelota.
      const fl = (g, f, el, txt, dx, dy) => {
        g.visible = !!f;
        if (f) { ponerFlecha(T, g, V(...f.de), V(...f.a)); h.moverEtiqueta(el, V(...f.a).add(new T.Vector3(dx, dy, 0)), txt); }
        ver(el, !!f && V(...f.de).distanceTo(V(...f.a)) > 0.3);       // una flecha corta no lleva rótulo: taparía la pelota
      };
      fl(q.fVx, d.flechas.vx, q.r.vx, 'vx', 0.08, -0.2);
      fl(q.fVy, d.flechas.vy, q.r.vy, 'vy', -0.24, 0);
      // Vida: humo en la boca al salir (primeros 0,35 s) y polvo o salpicadura al caer (0,6 s). Salen del reloj t.
      if (q.humo) animarNube(T, q.humo, d.vuela ? d.t : null, V(...d.flechaV0.de), rad(d.lanzador.ang), 0.35, 0.9);
      if (q.polvo) {
        const cy = d.cayo && d.cayo.visible ? d.cayo : null;
        animarNube(T, q.polvo, cy ? cy.hace : null, cy ? V(cy.x, 0) : null, Math.PI / 2, 0.6, 1.4);
      }
      // Al caer en el blanco, el blanco late una vez.
      const cayoAhora = !!(d.cayo && d.cayo.hace < 0.25);
      if (q.blanco && d.acierta && cayoAhora && !q.prev && root && root.Kit && root.Kit.ambiente3d) root.Kit.ambiente3d.pulso(q.blanco);
      q.prev = cayoAhora;
      return true;
    },
  };
  // El telón del cielo: degradado de tarde (claro) o de noche (oscuro), la silueta de la ciudad y el sol o la luna.
  // Un lienzo de 256 px por escena (CanvasTexture: sin archivos). Los tonos no se acercan a los de las variables.
  function cielo(T, osc, semilla) {
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256);
    if (osc) { gr.addColorStop(0, '#1f1b33'); gr.addColorStop(0.7, '#3b3150'); gr.addColorStop(1, '#5a4a63'); }
    else { gr.addColorStop(0, '#bcd8ee'); gr.addColorStop(0.62, '#e8eef2'); gr.addColorStop(1, '#fbe6cf'); }
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    // Sol (o luna) con su halo, arriba a la derecha.
    const sx = 205, sy = 62, halo = g.createRadialGradient(sx, sy, 6, sx, sy, 70);
    halo.addColorStop(0, osc ? 'rgba(246,238,214,.55)' : 'rgba(255,214,130,.85)'); halo.addColorStop(1, 'rgba(255,214,130,0)');
    g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
    g.fillStyle = osc ? '#f3ecd8' : '#ffd27a'; g.beginPath(); g.arc(sx, sy, 15, 0, Math.PI * 2); g.fill();
    // Ciudad lejana: dos filas de edificios con alturas fijas (la misma ciudad cada vez).
    let z = [...String(semilla)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const azar = () => { z = (z * 1103515245 + 12345) >>> 0; return z / 4294967296; };
    [[osc ? '#4a3f5c' : '#e2dae9', 0.8, 13], [osc ? '#2e2840' : '#d3c8de', 0.86, 9]].forEach(([cl, base, alto]) => {
      g.fillStyle = cl;
      for (let x = 0; x < 256;) { const w = 5 + azar() * 10, hh = alto * (0.35 + azar()); g.fillRect(x, base * 256 - hh, w - 2, 256); x += w; }
    });
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
    return tx;
  }
  // Un rótulo que no corresponde (la pelota en el piso, sin flecha) se esconde sin borrarlo.
  function ver(el, si) { if (el) el.style.visibility = si ? '' : 'hidden'; }
  function ponerPuntos(l, pts) {
    const at = l.geometry.getAttribute('position');
    pts.forEach((p, i) => at.setXYZ(i, p.x, p.y, p.z));
    at.needsUpdate = true; l.geometry.computeBoundingSphere();
    if (l.material.isLineDashedMaterial) l.computeLineDistances();
  }
  // Pone una flecha de h.flecha (asta y punta, armada de 0 a 1 en x) entre dos puntos, sin rearmarla.
  function ponerFlecha(T, g, de, a) {
    const v = a.clone().sub(de), largo = v.length();
    if (largo < 1e-4) { g.visible = false; return; }
    g.visible = true;
    const u = v.clone().normalize(), arriba = new T.Vector3(0, 1, 0), punta = Math.min(0.32, largo * 0.4), base0 = 1 - Math.min(0.32, 0.4);
    const [cuerpo, cono] = g.children, fin = de.clone().addScaledVector(u, largo - punta);
    cuerpo.position.copy(de).add(fin).multiplyScalar(0.5); cuerpo.quaternion.setFromUnitVectors(arriba, u);
    cuerpo.scale.set(1, Math.max(1e-4, (largo - punta) / base0), 1);
    cono.position.copy(fin).addScaledVector(u, punta / 2); cono.quaternion.setFromUnitVectors(arriba, u);
    cono.scale.set(1, punta / Math.min(0.32, 0.4), 1);
  }
  // Una nubecita de puntos que se abre y se apaga en `dura` segundos desde que pasó algo (hace = segundos desde entonces).
  function animarNube(T, p, hace, centro, dir, dura, abre) {
    if (hace === null || hace === undefined || hace < 0 || hace > dura || !centro) { p.visible = false; return; }
    const x = hace / dura, at = p.geometry.getAttribute('position'), nP = at.count;
    for (let i = 0; i < nP; i++) {
      const a = dir + (i / nP - 0.5) * 2.4, r = abre * 0.28 * (0.4 + 0.6 * ((i * 7) % nP) / nP) * (1 - Math.pow(1 - x, 2));
      at.setXYZ(i, centro.x + Math.cos(a) * r, centro.y + Math.abs(Math.sin(a)) * r * 0.8 + 0.02, centro.z + ((i * 5) % 7 - 3) * 0.03);
    }
    at.needsUpdate = true; p.geometry.computeBoundingSphere();
    p.material.opacity = 0.75 * (1 - x); p.visible = true;
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-patio-3d', dibujar, alt, montar, plano, forma, mallas, marco };
});
