/*
 * Pieza «quim-solido-3d» (Mesa 3.0, 17 dic 2026): un trozo de sólido aumentado, flotando sobre la muestra real que sale
 * de él (la sal, el diamante, la arena, el hielo, el papel de aluminio…), en una vitrina de museo. Va sobre la base
 * común nucleo/kit/vivo3d.js, con la atmósfera de las mesas (ambiente) y un escenario propio.
 *
 * Afirmación de la figura: los átomos y los iones están donde los pone el motor nucleo/enlace3d.js (regla 1), con el
 * color y el símbolo de su elemento (nucleo/elementos.js). Las uniones se dibujan según el enlace: palitos donde hay un
 * par compartido (covalente), líneas finas entre iones vecinos que se atraen (iónico) y, en el metal, solo los vecinos
 * del átomo señalado, con los electrones que se mueven entre todos (c-f, el color de los electrones en la unidad).
 * La luz (datos.luz, del motor) recorre los enlaces desde el átomo señalado: en una red llega a todo el trozo; en un
 * sólido de moléculas no sale de su molécula. Lo que la luz no alcanzó se ve apagado, hacia el fondo; al llegarle,
 * el átomo toma su color de elemento y late una vez (crece 30 % y se aclara). No cambia qué se ve ni cuántos hay.
 * Girar no cambia nada.
 *
 * datos = {
 *   clave, formula, nombre, muestra,          // muestra: 'sal' | 'ladrillo' | 'octaedro' | 'gema' | 'cuarzo' | 'hielo' |
 *                                             //   'hielo-seco' | 'globo' | 'frasco' | 'papel'
 *   n,                                        // celdas por lado del trozo (las posiciones van de 0 a n)
 *   atomos:  [{ t, p: [x, y, z], r, mol? }],  enlaces: [[i, j, orden]],  uniones: 'palitos' | 'lineas' | 'vecinos',
 *   centro, vecinosDe: [i],                   // el átomo señalado y sus vecinos
 *   luz:     [{ alcanzado, frente }] | null,  // uno por átomo (nucleo/enlace3d.js, luz)
 *   electrones: [[x, y, z]] | null,           // mar de electrones (red metálica)
 *   rotulos: [{ texto, en?: i, lado?: 'der' | 'izq', donde?: 'arriba' | 'muestra', color? }],   // lado: el rótulo va
 *                                             //   afuera del trozo, a ese costado, con una línea guía hasta su átomo
 *   vista, alt,
 * }
 *
 * Vida y atmósfera (con los criterios de la tercera vuelta de la Mesa 1.0): luz de estudio, brillo y entrada de la base
 * (ambiente); una sala de museo con piso de tablas, un pedestal de madera, la muestra con vidrio o metal y un cono de luz suave, como de lupa,
 * de la muestra al trozo; los átomos brillan con su propio color (emisivo al 15 %) y destellan cuando les llega la luz.
 * En ahorro o con movimiento reducido: sin destello (la luz solo aclara) y sin el cono.
 *
 * Presupuesto (docs/3d.md): una InstancedMesh por elemento, una para las uniones y otra para los electrones, más el
 * escenario (unas 12 mallas); los triángulos de las esferas se ajustan a cuántas hay (14 000 como máximo).
 *
 * Respaldo (dibujar): el trozo proyectado con círculos del color de cada elemento (giro de quim-red-3d).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('./quim-red-3d.js'); }
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const LADO = 2.3;                       // arista del trozo en la escena
  const YT = 0.85;                        // altura del centro del trozo
  const YP = -1.55;                       // tapa del pedestal (donde se apoya la muestra)
  const VISTA = { giro: 32, inclinacion: 16 };
  const vistaDe = d => d.vista || VISTA;
  const girar = (p, g, i) => Kit.piezas['quim-red-3d'].girar(p, g, i);
  const aEscena = (d, p) => [(p[0] - d.n / 2) * LADO / d.n, (p[1] - d.n / 2) * LADO / d.n + YT, (p[2] - d.n / 2) * LADO / d.n];
  const radio = (d, a) => a.r * LADO / d.n;
  const colorEl = (t, modo) => { try { return El.color(t, modo); } catch (e) { return modo === 'oscuro' ? '#c9bfd6' : '#6b5f78'; } };
  const NOMBRE = t => (El && El.COLORES && El.COLORES[t] ? El.COLORES[t].nombre : t);
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Vida: cuánto crece y se aclara el átomo justo cuando le llega la luz, y cuánto queda aclarado después.
  const LATE = 0.3, BRILLA = 0.35, APAGA = 0.5, EMISIVO = 0.15;

  // Segmentos de las esferas según cuántas hay: las caras totales no pasan de TOPE.
  const TOPE = 14000;
  function segmentos(cuantas, ahorro) {
    for (const w of ahorro ? [10, 8, 6] : [16, 14, 12, 10, 8, 6]) { const h = Math.round(w * 0.7); if (2 * w * (h - 1) * cuantas <= TOPE) return [w, h]; }
    return [6, 4];
  }
  const triangulos = (cuantas, ahorro) => { const [w, h] = segmentos(cuantas, ahorro); return 2 * w * (h - 1) * cuantas; };

  function alt(d) {
    return d.alt || `Trozo de ${d.formula} en 3D (aquí, una proyección plana): ${d.atomos.length} átomos.`;
  }

  // ---------- Respaldo plano ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 300, E = 62;
    const p2 = p => { const q = girar(aEscena(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - (q[1] - YT * 0.6) * E, q[2]]; };
    const pos = d.atomos.map(a => p2(a.p));
    const lineas = d.uniones === 'vecinos' ? d.vecinosDe.map(j => [d.centro, j]) : d.enlaces.map(([i, j]) => [i, j]);
    const esferas = d.atomos.map((a, i) => ({ c: pos[i], r: radio(d, a) * E, t: a.t, luz: d.luz ? d.luz[i].alcanzado : 0 })).sort((a, b) => a.c[2] - b.c[2]);
    return { W, H, pos, lineas, esferas, electrones: (d.electrones || []).map(p2) };
  }
  function dibujar(d) {
    const pl = plano(d), k = x => Math.round(x * 10) / 10;
    const li = pl.lineas.map(([i, j]) => `<line x1="${k(pl.pos[i][0])}" y1="${k(pl.pos[i][1])}" x2="${k(pl.pos[j][0])}" y2="${k(pl.pos[j][1])}"/>`).join('');
    const es = pl.esferas.map(e => `<circle cx="${k(e.c[0])}" cy="${k(e.c[1])}" r="${k(Math.max(1.5, e.r))}" fill="var(--el-${e.t}, ${colorEl(e.t, 'claro')})"${e.luz ? ' stroke="currentColor" stroke-width="1.5"' : ' stroke="none"'}/>`).join('');
    const ee = pl.electrones.map(c => `<circle cx="${k(c[0])}" cy="${k(c[1])}" r="2.5" fill="var(--c-f, #6b3dbd)"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g stroke="currentColor" stroke-opacity="${d.uniones === 'palitos' ? 0.7 : 0.35}" stroke-width="${d.uniones === 'palitos' ? 2 : 1}">${li}</g><g>${es}</g><g>${ee}</g></svg>`;
  }

  // ---------- El mundo: vitrina, pedestal y muestra (tonos de la cáscara, sin color de variable ni de elemento) ----------
  const MUNDO = {
    claro: { piso: '#e6d6c6', tabla: '#d6c2ae', fondo: '#efe6de', madera: '#7a5240', veta: '#5c3b2d', luz: '#8f6650', pano: '#3f3550', vidrio: '#eef3f7', blanco: '#f4f1ec', crema: '#e8dccb',
      metal: '#c9c6cf', palito: '#6f6680', linea: '#5b4d68', cono: '#fff6e0', arista: '#5b4d68' },
    oscuro: { piso: '#382d45', tabla: '#2b2236', fondo: '#2c2238', madera: '#9a7462', veta: '#7c5a4b', luz: '#b08a76', pano: '#4a3f5c', vidrio: '#d8dee6', blanco: '#e6e2dc', crema: '#d6c8b4',
      metal: '#b8b4c2', palito: '#bdb3cc', linea: '#cfc5dc', cono: '#fff2d6', arista: '#d8cfe4' },
  };
  const lienzo = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; };
  function texturas(T, M, oscuro) {
    const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const veta = lienzo(256, 64, (g, w, h) => {
      g.fillStyle = M.madera; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = k % 3 ? M.veta : M.luz; g.lineWidth = k % 3 ? 1.4 : 0.9; g.globalAlpha = 0.55; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 2 + k * 4.4 + 1.6 * Math.sin(x / 27 + k * 1.7) + 0.7 * Math.sin(x / 9 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    // Cono de luz: más claro abajo (la lupa) y que se pierde hacia el trozo; casi nada en los bordes.
    const cono = lienzo(64, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, h, 0, 0);
      gr.addColorStop(0, `rgba(255,246,224,${oscuro ? 0.3 : 0.55})`); gr.addColorStop(1, 'rgba(255,246,224,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const sombra = lienzo(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, w * 0.15, w / 2, w / 2, w / 2), c = oscuro ? '8,4,14' : '60,38,52';
      gr.addColorStop(0, `rgba(${c},0.5)`); gr.addColorStop(0.6, `rgba(${c},0.2)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    // Piso de la sala: tablas de madera clara con sus juntas, que se pierden hacia el fondo (sin esquinas a la vista).
    const piso = lienzo(512, 512, (g, n) => {
      g.fillStyle = M.piso; g.fillRect(0, 0, n, n);
      g.strokeStyle = M.tabla; g.lineWidth = 2;
      const ancho = n / 12;
      for (let k = 0; k <= 12; k++) {
        const x = k * ancho; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, n); g.stroke();
        for (let j = 0; j < 3; j++) { const y = ((k * 157 + j * 211) % n); g.beginPath(); g.moveTo(x, y); g.lineTo(x + ancho, y); g.stroke(); }
      }
      g.globalCompositeOperation = 'destination-in';
      const a = g.createRadialGradient(n / 2, n / 2, n * 0.12, n / 2, n / 2, n / 2);
      a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.55, 'rgba(0,0,0,0.7)'); a.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = a; g.fillRect(0, 0, n, n);
    });
    return { veta: tex(veta), cono: tex(cono), sombra: tex(sombra), piso: tex(piso) };
  }
  // La muestra real, apoyada en el pedestal: vidrio, cristal, metal o papel, en tonos neutros.
  function muestra(T, d, M, h, fondo) {
    const g = new T.Group(), brillo = h.ahorro ? {} : { shininess: 90, specular: new T.Color('#ffffff') };
    const vidrio = (c, a) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false }, brillo));
    const mate = c => h.material(c);
    const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; };
    switch (d.muestra) {
      case 'sal':        // un grano grande y dos chicos, cúbicos
        add(new T.BoxGeometry(0.46, 0.46, 0.46), vidrio(M.blanco, 0.92), 0, 0.23, 0, 0, 0.5, 0);
        add(new T.BoxGeometry(0.2, 0.2, 0.2), vidrio(M.blanco, 0.92), 0.42, 0.1, 0.2, 0, 0.2, 0);
        add(new T.BoxGeometry(0.16, 0.16, 0.16), vidrio(M.blanco, 0.92), -0.4, 0.08, 0.25, 0, 0.9, 0);
        break;
      case 'ladrillo':   // ladrillo refractario de horno
        add(new T.BoxGeometry(0.95, 0.32, 0.46), mate(M.crema), 0, 0.16, 0, 0, 0.35, 0);
        break;
      case 'octaedro':   // la fluorita se parte en octaedros
        add(new T.OctahedronGeometry(0.36), vidrio(M.vidrio, 0.8), 0, 0.36, 0, 0, 0.4, 0);
        break;
      case 'gema': {     // diamante tallado: corona y pabellón
        const m = vidrio(M.vidrio, 0.75);
        m.flatShading = true;
        add(new T.CylinderGeometry(0.22, 0.38, 0.16, 8), m, 0, 0.44, 0);
        add(new T.ConeGeometry(0.38, 0.38, 8), m, 0, 0.17, 0, Math.PI, 0, 0);
        break;
      }
      case 'cuarzo': {   // prisma de seis caras con su punta, y uno chico
        const m = vidrio(M.blanco, 0.82);
        m.flatShading = true;
        add(new T.CylinderGeometry(0.17, 0.17, 0.5, 6), m, 0, 0.25, 0);
        add(new T.ConeGeometry(0.17, 0.24, 6), m, 0, 0.62, 0);
        add(new T.CylinderGeometry(0.1, 0.1, 0.32, 6), m, 0.26, 0.17, 0.1, 0, 0, -0.4);
        add(new T.ConeGeometry(0.1, 0.14, 6), m, 0.36, 0.38, 0.1, 0, 0, -0.4);
        break;
      }
      case 'hielo':      // cubo de hielo
        add(new T.BoxGeometry(0.5, 0.44, 0.5), vidrio(M.vidrio, 0.65), 0, 0.22, 0, 0, 0.4, 0);
        break;
      case 'hielo-seco': // bolitas de hielo seco
        for (const [x, z, a] of [[0, 0, 0], [0.24, 0.12, 0.8], [-0.22, 0.14, 1.9], [0.08, -0.22, 2.6], [-0.1, 0.3, 0.3]]) add(new T.CylinderGeometry(0.08, 0.08, 0.3, 10), mate(M.blanco), x, 0.08, z, Math.PI / 2, a, 0);
        break;
      case 'globo':      // un globo de gas, con su hilo
        add(new T.SphereGeometry(0.32, 16, 12), vidrio(M.crema, 0.9), 0, 0.62, 0).scale.set(1, 1.15, 1);
        add(new T.CylinderGeometry(0.006, 0.006, 0.26, 4), mate(M.linea), 0, 0.13, 0);
        break;
      case 'frasco': {   // matraz de vidrio con gas adentro (el gas, apenas teñido)
        add(new T.SphereGeometry(0.3, 16, 12), vidrio(M.vidrio, 0.35), 0, 0.3, 0);
        add(new T.CylinderGeometry(0.08, 0.08, 0.32, 12), vidrio(M.vidrio, 0.35), 0, 0.72, 0);
        add(new T.SphereGeometry(0.26, 16, 12), vidrio('#d9e6a6', 0.45), 0, 0.3, 0);
        break;
      }
      case 'papel': {    // papel de aluminio arrugado
        const geo = new T.PlaneGeometry(0.9, 0.7, 10, 8), pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.05 * Math.sin(pos.getX(i) * 17 + pos.getY(i) * 5) + 0.035 * Math.cos(pos.getY(i) * 23 - pos.getX(i) * 7));
        geo.computeVertexNormals();
        const m = new T.MeshPhongMaterial(Object.assign({ color: new T.Color(M.metal), side: T.DoubleSide, flatShading: true }, h.ahorro ? {} : { shininess: 140, specular: new T.Color('#ffffff') }));
        add(geo, m, 0, 0.09, 0, -Math.PI / 2 + 0.15, 0, 0.2);
        break;
      }
      default: break;
    }
    return g;
  }

  // ---------- En vivo ----------
  const forma = d => JSON.stringify([d.clave, d.n, d.muestra, d.atomos.length, d.enlaces.length, d.uniones, !!d.electrones, (d.rotulos || []).map(r => [r.texto, r.en, r.lado, r.donde, r.color])]);
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.clave, d.n, d.vista || null]),
    forma,
    ambiente: { suelo: false },          // el pedestal trae su propia sombra
    distancia: 9, distMin: 4.5, distMax: 15,
    tocar: o => {
      const u = o && o.userData;
      if (!u) return '';
      if (u.t) return `Ese átomo es de ${NOMBRE(u.t)} (${u.t}).`;
      if (u.muestra) return u.muestra;
      if (u.electron) return 'Un electrón del mar: no es de ningún átomo.';
      return '';
    },
    mover(T, grupo, d, e, h) {
      const u = grupo.userData.solido;
      if (!u) return false;
      const extras = !h.ahorro && !reducido(), c = new T.Color(), m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
      for (const [el, im] of Object.entries(u.atomos)) {
        u.ids[el].forEach((i, k) => {
          const L = d.luz ? d.luz[i] : { alcanzado: 0, frente: 0 }, late = extras ? L.frente : 0;
          p.set(...aEscena(d, d.atomos[i].p)); s.setScalar(radio(d, d.atomos[i]) * (1 + LATE * late)); m4.compose(p, q, s);
          im.setMatrixAt(k, m4);
          c.copy(u.colores[el]); if (L.alcanzado) c.lerp(u.blanco, BRILLA * late); else c.lerp(u.fondo, APAGA);
          im.setColorAt(k, c);
        });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
      if (u.uniones) {
        u.pares.forEach(([i, j], k) => {
          const a = d.luz ? d.luz[i] : null, b = d.luz ? d.luz[j] : null;
          c.copy(u.colorUnion);
          if (!(a && b && a.alcanzado && b.alcanzado)) c.lerp(u.fondo, APAGA);
          u.uniones.setColorAt(k, c);
        });
        if (u.uniones.instanceColor) u.uniones.instanceColor.needsUpdate = true;
      }
      if (u.electrones && d.electrones) {
        d.electrones.forEach((x, k) => { p.set(...aEscena(d, x)); s.setScalar(1); m4.compose(p, q, s); u.electrones.setMatrixAt(k, m4); });
        u.electrones.instanceMatrix.needsUpdate = true;
      }
      return true;
    },
    construir(T, grupo, d, e, h) {
      const oscuro = h.oscuro(), M = MUNDO[oscuro ? 'oscuro' : 'claro'], X = texturas(T, M, oscuro), modo = oscuro ? 'oscuro' : 'claro';
      const u = { atomos: {}, ids: {}, colores: {}, blanco: new T.Color('#ffffff'), pares: [] };
      grupo.userData.solido = u;
      const tocables = [];
      // Pedestal de madera con un paño encima, y su sombra en el piso de la vitrina.
      const ped = new T.Mesh(new T.CylinderGeometry(0.95, 1.05, 0.55, h.ahorro ? 20 : 36), h.material('#ffffff', { map: X.veta }));
      ped.position.y = YP - 0.3; grupo.add(ped);
      const pano = new T.Mesh(new T.CylinderGeometry(0.88, 0.88, 0.05, h.ahorro ? 20 : 36), h.material(M.pano));
      pano.position.y = YP - 0.02; grupo.add(pano);
      const piso = new T.Mesh(new T.PlaneGeometry(10, 10), new T.MeshBasicMaterial({ map: X.piso, transparent: true, depthWrite: false }));
      piso.rotation.x = -Math.PI / 2; piso.position.y = YP - 0.59; piso.renderOrder = -2; piso.raycast = () => {}; grupo.add(piso);
      const sombra = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ map: X.sombra, transparent: true, depthWrite: false }));
      sombra.rotation.x = -Math.PI / 2; sombra.position.y = YP - 0.58; sombra.raycast = () => {}; grupo.add(sombra);
      // La muestra real, sobre el paño.
      const mu = muestra(T, d, M, h);
      mu.position.y = YP; grupo.add(mu);
      mu.traverse(o => { if (o.isMesh) { o.userData = { muestra: d.nombre ? `Eso es ${d.nombre}: de afuera no se ven sus átomos.` : '' }; tocables.push(o); } });
      // Cono de luz suave, como de lupa, de la muestra al trozo (no en ahorro ni con movimiento reducido: es adorno).
      if (!h.ahorro) {
        const alto = YT - LADO / 2 - YP - 0.1;
        const cono = new T.Mesh(new T.CylinderGeometry(LADO * 0.62, 0.32, alto, 32, 1, true),
          new T.MeshBasicMaterial({ map: X.cono, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 }));
        cono.position.y = YP + 0.1 + alto / 2; cono.raycast = () => {}; cono.renderOrder = -1; grupo.add(cono);
      }
      // Aristas del trozo: el borde de lo que se aumentó (la red sigue más allá).
      const caja = new T.BoxGeometry(LADO, LADO, LADO);
      const aristas = new T.LineSegments(new T.EdgesGeometry(caja), new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: 0.35 }));
      aristas.position.y = YT; grupo.add(aristas);
      // Átomos: una InstancedMesh por elemento, blanca, con el color de cada átomo por instancia (para la luz) y un
      // brillo propio del 15 %, para que el elemento se lea también del lado de la sombra.
      const cuantas = d.atomos.length + (d.electrones || []).length, [sw, sh] = segmentos(cuantas, h.ahorro);
      const porEl = {};
      d.atomos.forEach((a, i) => { (porEl[a.t] = porEl[a.t] || []).push(i); });
      for (const [el, ids] of Object.entries(porEl)) {
        u.colores[el] = new T.Color(colorEl(el, modo));
        const im = new T.InstancedMesh(new T.SphereGeometry(1, sw, sh), h.material('#ffffff', { emissive: u.colores[el].clone().multiplyScalar(EMISIVO) }), ids.length);
        im.userData = { t: el }; u.atomos[el] = im; u.ids[el] = ids; grupo.add(im); tocables.push(im);
      }
      // Uniones: palitos (par compartido), líneas finas entre iones (atracción, sin par) o los vecinos del señalado (metal).
      const pares = d.uniones === 'vecinos' ? d.vecinosDe.map(j => [d.centro, j]) : d.enlaces.map(([i, j]) => [i, j]);
      u.pares = pares;
      u.colorUnion = new T.Color(d.uniones === 'palitos' ? M.palito : M.linea); u.fondo = new T.Color(M.fondo);
      if (pares.length) {
        const r = d.uniones === 'palitos' ? 0.045 * Math.min(1, 1.6 / d.n) : 0.014;
        const geo = new T.CylinderGeometry(r, r, 1, d.uniones === 'palitos' ? 8 : 5, 1, true);
        const im = new T.InstancedMesh(geo, h.material('#ffffff', d.uniones === 'palitos' ? {} : { transparent: true, opacity: 0.6 }), pares.length);
        const arriba = new T.Vector3(0, 1, 0), m4 = new T.Matrix4(), q = new T.Quaternion();
        pares.forEach(([i, j], k) => {
          const A = new T.Vector3(...aEscena(d, d.atomos[i].p)), B = new T.Vector3(...aEscena(d, d.atomos[j].p)), v = B.clone().sub(A);
          q.setFromUnitVectors(arriba, v.clone().normalize());
          m4.compose(A.clone().addScaledVector(v, 0.5), q, new T.Vector3(1, v.length(), 1)); im.setMatrixAt(k, m4);
          im.setColorAt(k, u.colorUnion);
        });
        im.raycast = () => {};
        u.uniones = im; grupo.add(im);
      }
      // Mar de electrones (c-f): esferitas que se mueven entre los cationes.
      if (d.electrones && d.electrones.length) {
        const violeta = h.varCss('--c-f', oscuro ? '#ab8cf2' : '#6b3dbd');
        const im = new T.InstancedMesh(new T.SphereGeometry(0.055 * Math.min(1, 1.6 / d.n) * 1.4, 8, 6), h.material(violeta, { emissive: new T.Color(violeta).multiplyScalar(0.35) }), d.electrones.length);
        im.userData = { electron: true }; u.electrones = im; grupo.add(im); tocables.push(im);
      }
      SPEC.mover(T, grupo, d, e, h);
      // Rótulos: texto real, del color de su variable; en el átomo, un poco arriba; 'arriba', sobre el trozo; 'muestra',
      // al costado de la muestra.
      for (const r of d.rotulos || []) {
        let pos;
        if (r.donde === 'arriba') pos = new T.Vector3(0, YT + LADO / 2 + 0.55, 0);
        else if (r.donde === 'muestra') pos = new T.Vector3(0, YP - 0.3, 1.0);
        else if (r.lado) {
          // Afuera del trozo, al costado, con una línea guía fina hasta el átomo: el rótulo no tapa la red.
          const a = d.atomos[r.en], P = new T.Vector3(...aEscena(d, a.p)), x = (r.lado === 'izq' ? -1 : 1) * (LADO / 2 + 0.75);
          pos = new T.Vector3(x, P.y, P.z);
          const fin = P.clone().add(pos.clone().sub(P).setLength(radio(d, a) + 0.04)), gl = new T.BufferGeometry();
          gl.setAttribute('position', new T.Float32BufferAttribute([...fin.toArray(), x - Math.sign(x) * 0.25, P.y, P.z], 3));
          grupo.add(new T.LineSegments(gl, new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: 0.8 })));
        } else { const a = d.atomos[r.en], P = aEscena(d, a.p); pos = new T.Vector3(P[0], P[1] + radio(d, a) + 0.2, P[2]); }
        const el = h.etiqueta(pos, r.texto, r.color ? { color: r.color } : undefined);
        if (el && el.style && r.serif && Kit.trazo) el.style.fontFamily = Kit.trazo.SERIF;
        // El de la muestra puede ser largo («papel de aluminio: una sola red, sin moléculas»): parte en dos líneas a 360 px.
        if (el && el.style && r.donde === 'muestra') Object.assign(el.style, { whiteSpace: 'normal', maxWidth: '12em', textAlign: 'center' });
      }
      return { tocables, aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-solido-3d', dibujar, alt, montar, plano, forma, spec: SPEC, segmentos, triangulos, TOPE };
});
