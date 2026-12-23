/*
 * Pieza «geo-corte-3d» (15 nov 2026, docs/dos-entradas.md): un prisma o una pirámide cortados por un plano, que se giran
 * con el dedo. Segunda pieza viva del kit, sobre la base común nucleo/kit/vivo3d.js.
 *
 * Dos formas de datos:
 *   1. La caja de siempre (cubo u ortoedro): la sección la calcula nucleo/geometria3d.js (seccion).
 *   2. Mesa 3.0 (17 dic 2026): un sólido del catálogo de nucleo/prismas3d.js (prismas de base triangular, cuadrada y
 *      hexagonal, el oblicuo, pirámides y el tronco). Su sección, sus medidas y su plantilla las calcula ese motor.
 * La pieza no calcula nada (regla 1). Girar la figura no cambia el corte.
 *
 * datos = {
 *   caja:   { a, b, c }      // forma 1: lados en x, y, z (caja centrada en el origen)
 *   solido: 'oblicuo' …      // forma 2: id del catálogo de Prismas3D
 *   normal: [x, y, z],       // normal del plano (no hace falta que sea unitaria)
 *   d:      número,          // el plano es n·p = d, con n unitaria
 *   abrir:  0 a 1,           // forma 2: 0 armado (con el corte), 1 la plantilla abierta en la mesa (sin corte)
 *   vista:  { giro, inclinacion },   alt,
 * }
 * estado = { plano: true|false }   // el plano tenue que corta (por defecto, a la vista)
 *
 * Escenario (forma 2, tercera vuelta de la Mesa 1.0: «vida, atmósfera y color»): una maqueta de papel vegetal sobre una
 * base de corte cuadriculada (cuadros de 1, para contar las medidas) en una mesa de madera. La altura se lee en una regla
 * de su color (c-i, el de h en la teoría) parada junto al sólido; la sección (c-o) lleva su nombre y su área. Al desplegar, el papel se abre
 * por sus dobleces hasta quedar plano en la base, con el área lateral y la de las bases. Vida: la plantilla se abre y se
 * cierra (no salta), la sección late cuando cambia de forma y la lámina de luz destella; al lograr un reto, chispas.
 * Con movimiento reducido o en modo ahorro, nada de eso se mueve. Texturas de lienzo, sin archivos.
 *
 * Respaldo (dibujar): el sólido y la sección (o la plantilla) proyectados en el plano, vistos desde datos.vista. Se usa
 * mientras carga three.js, sin WebGL 2, en Node (pruebas) y en las miniaturas de la colección.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const G = nodo ? require('../../geometria3d.js') : root.Geo3D;
  // Prismas3D llega por `requiere` en la unidad que lo usa; sin él, la pieza dibuja solo cajas (forma 1).
  // Se busca al usarlo (no al cargar), por si la pieza llegó antes que el motor.
  const P = nodo ? require('../../prismas3d.js') : null;
  const api = fabrica(Kit, G, new Proxy({}, { get: (o, k) => (P || root.Prismas3D)[k] }));
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, G, P) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const f = (n, d = 2) => Kit.formatear(n, d);
  const ARISTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const esSolido = d => !!d.solido;
  const abiertoDe = d => (esSolido(d) ? Math.max(0, Math.min(1, d.abrir || 0)) : 0);
  const vistaDe = d => d.vista || (esSolido(d) ? (abiertoDe(d) > 0 ? { giro: 30, inclinacion: 48 } : { giro: 30, inclinacion: 22 }) : { giro: 30, inclinacion: 20 });
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // El sólido de los datos: vértices, aristas y sección (del motor que corresponde). Con la plantilla abierta, sin corte.
  const SIN = { puntos: [], lados: 0, nombre: 'sin corte', area: 0 };
  function figura(d) {
    if (!esSolido(d)) return { vertices: G.vertices(d.caja), aristas: ARISTAS, seccion: G.seccion(d.caja, d.normal, d.d) };
    const so = P.solido(d.solido);
    return { so, m: P.medidas(so), vertices: so.vertices, aristas: aristasDe(so), seccion: abiertoDe(d) > 0 ? SIN : P.seccion(so, d.normal, d.d) };
  }
  function aristasDe(so) {
    const vistas = new Set(), lista = [];
    for (const fc of so.caras) for (let k = 0; k < fc.length; k++) {
      const a = fc[k], b = fc[(k + 1) % fc.length], c = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!vistas.has(c)) { vistas.add(c); lista.push([a, b]); }
    }
    return lista;
  }
  const corte = d => figura(d).seccion;

  function alt(d) {
    if (d.alt) return d.alt;
    const g = figura(d), s = g.seccion;
    if (!esSolido(d)) {
      const cubo = d.caja.a === d.caja.b && d.caja.b === d.caja.c;
      const caja = cubo ? `Cubo de arista ${f(d.caja.a)}` : `Prisma rectangular de ${f(d.caja.a)} por ${f(d.caja.b)} por ${f(d.caja.c)}`;
      return s.lados >= 3 ? `${caja}, cortado por un plano: la sección es un ${s.nombre} de área ${f(s.area)}.` : `${caja}; el plano no lo corta.`;
    }
    const que = `${g.so.nombre[0].toUpperCase()}${g.so.nombre.slice(1)} (${g.so.datos}), de volumen ${f(g.m.V)}`;
    if (abiertoDe(d) > 0) return `${que}, ${abiertoDe(d) >= 1 ? 'desplegado' : 'a medio desplegar'}: su plantilla tiene área lateral ${f(g.m.AL)} y área total ${f(g.m.AT)}.`;
    return s.lados >= 3 ? `${que}, cortado por un plano: la sección es un ${s.nombre} de área ${f(s.area)}.` : `${que}; el plano no lo corta.`;
  }

  // ---------- Respaldo plano: proyección del sólido (o la plantilla) y la sección ----------
  function plano(d) {
    const v = vistaDe(d), E = esSolido(d) ? (abiertoDe(d) > 0 ? 24 : 40) : 46, W = 320, H = 240;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const g = figura(d), s = g.seccion;
    if (esSolido(d) && abiertoDe(d) > 0) {
      const des = P.desarrollo(g.so, 1 - abiertoDe(d));
      return { aristas: [], caras: des.caras.map(c => c.map(p2)), seccion: [], W, H };
    }
    const vs = g.vertices.map(p2);
    return { aristas: g.aristas.map(([i, j]) => [vs[i], vs[j]]), caras: [], seccion: s.lados >= 3 ? s.puntos.map(p2) : [], W, H };
  }
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 100) / 100;
    const aristas = pl.aristas.map(([a, b]) => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`).join('');
    const caras = pl.caras.map(c => `<polygon points="${c.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`).join('');
    const sec = pl.seccion.length ? `<polygon points="${pl.seccion.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="var(--c-o, #a95300)" fill-opacity="0.45" stroke="var(--c-o, #a95300)" stroke-width="2.4" stroke-linejoin="round"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit"><g class="kit-caja">${caras}${aristas}</g><g class="kit-seccion">${sec}</g></svg>`;
  }

  // ---------- En vivo, forma 1: la caja de siempre ----------
  function construirCaja(T, grupo, d, e, h) {
    const tinta = h.varCss('--ink', '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), marca = h.varCss('--brand', '#7f5ae0');
    const caja = new T.BoxGeometry(d.caja.a, d.caja.b, d.caja.c);
    grupo.add(new T.Mesh(caja, h.material(h.oscuro() ? '#3a2f48' : '#fffaf6', { transparent: true, opacity: 0.35, depthWrite: false })));
    grupo.add(new T.LineSegments(new T.EdgesGeometry(caja), new T.LineBasicMaterial({ color: new T.Color(tinta) })));
    const n = new T.Vector3(...d.normal).normalize(), s = corte(d);
    if (e.plano !== false) {
      const lado = 2.2 * Math.max(d.caja.a, d.caja.b, d.caja.c);
      const pl = new T.Mesh(new T.BoxGeometry(lado, 0.002, lado), new T.MeshBasicMaterial({ color: new T.Color(marca), transparent: true, opacity: 0.12, depthWrite: false }));
      pl.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); pl.position.copy(n.clone().multiplyScalar(d.d));
      grupo.add(pl);
    }
    if (s.lados >= 3) {
      grupo.add(new T.Mesh(abanico(T, s.puntos), h.material(naranja, { side: T.DoubleSide, transparent: true, opacity: 0.85 })));
      const borde = new T.BufferGeometry(); borde.setAttribute('position', new T.Float32BufferAttribute(s.puntos.concat([s.puntos[0]]).flat(), 3));
      grupo.add(new T.Line(borde, new T.LineBasicMaterial({ color: new T.Color(tinta) })));
      h.etiqueta(new T.Vector3(...centroDe(s.puntos)), s.nombre, { color: 'c-o' });      // el nombre, sobre la sección y en su color
    }
    return { aria: alt(d) };
  }
  const centroDe = ps => ps.reduce((a, p) => [a[0] + p[0] / ps.length, a[1] + p[1] / ps.length, a[2] + p[2] / ps.length], [0, 0, 0]);
  // Triángulos en abanico desde el centro de un polígono convexo.
  function abanico(T, ps) {
    const c = centroDe(ps), pos = [];
    for (let k = 0; k < ps.length; k++) pos.push(...c, ...ps[k], ...ps[(k + 1) % ps.length]);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    return geo;
  }

  // ---------- En vivo, forma 2: el taller de maquetas ----------
  const MESA = 13, BASE = 12;                                      // lado de la mesa de madera y de la base cuadriculada
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  let TEX = null;
  function texturas(T, oscuro) {
    if (TEX && TEX.oscuro === oscuro && TEX.T === T) return TEX;
    const C = oscuro
      ? { madera: '#6f5246', veta: '#5a4038', luz: '#86675a', base: '#3a4256', linea: '#5d6782', fuerte: '#7a85a2' }
      : { madera: '#9b6d52', veta: '#7a5240', luz: '#b48468', base: '#55607a', linea: '#8590ab', fuerte: '#a9b2c8' };
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep, rep); } return t; };
    // Veta de madera: líneas onduladas a lo largo, con una luz suave.
    const veta = lienzo(256, 64, (g, w, h2) => {
      g.fillStyle = C.madera; g.fillRect(0, 0, w, h2);
      for (let k = 0; k < 16; k++) {
        g.strokeStyle = k % 3 ? C.veta : C.luz; g.lineWidth = k % 3 ? 1.4 : 0.9; g.globalAlpha = 0.5; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 2 + k * 3.9 + 1.5 * Math.sin(x / 27 + k * 1.3) + 0.7 * Math.sin(x / 9 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    // Base de corte: un cuadro de 1 por textura (se repite BASE veces) y una línea tenue a la mitad (cada 0,5).
    const cuadro = lienzo(128, 128, (g, w) => {
      g.fillStyle = C.base; g.fillRect(0, 0, w, w);
      g.strokeStyle = C.fuerte; g.lineWidth = 4; g.strokeRect(0, 0, w, w);
      g.strokeStyle = C.linea; g.globalAlpha = 0.45; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, w); g.moveTo(0, w / 2); g.lineTo(w, w / 2); g.stroke(); g.globalAlpha = 1;
    });
    // Fibras del papel vegetal: casi blanco, con hebras muy tenues.
    const papel = lienzo(128, 128, (g, w) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w);
      g.strokeStyle = '#e9e1d6'; g.lineWidth = 0.8;
      for (let k = 0; k < 70; k++) { const x = (k * 53) % w, y = (k * 97) % w, a = (k * 2.39) % Math.PI; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9 * Math.cos(a), y + 9 * Math.sin(a)); g.stroke(); }
      g.globalAlpha = 1;
    });
    const sombra = lienzo(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, w * 0.1, w / 2, w / 2, w / 2), c = oscuro ? '0,0,0' : '20,12,24';
      gr.addColorStop(0, `rgba(${c},0.55)`); gr.addColorStop(0.6, `rgba(${c},0.2)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    const chispa = lienzo(32, 32, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    const cuad = tex(cuadro, BASE); cuad.anisotropy = 8;
    TEX = { T, oscuro, veta: tex(veta), cuadro: cuad, papel: tex(papel, 2), sombra: tex(sombra), chispa: tex(chispa) };
    return TEX;
  }
  // Dónde se para la regla: adelante, a la derecha del sólido.
  const reglaEn = so => [Math.max(...so.vertices.map(p => p[0])) + 0.45, Math.max(...so.vertices.map(p => p[2])) + 0.35];
  // Centro (x, z) de la caja de la plantilla abierta.
  const CENTROS = {};
  function centroPlantilla(id) {
    if (CENTROS[id]) return CENTROS[id];
    const ps = P.desarrollo(P.solido(id), 0).caras.flat(), xs = ps.map(p => p[0]), zs = ps.map(p => p[2]);
    return (CENTROS[id] = [(Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2]);
  }
  const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };

  // El lápiz (objeto dibujado por la sesión, de prueba): cuerpo hexagonal de madera clara, punta, casquillo y borrador.
  function lapiz(T, h, oscuro) {
    const g = new T.Group(), L = 1.2, r = 0.07, eje = new T.Group();
    const pieza = (geo, color, x) => { const m = new T.Mesh(geo, h.material(color)); m.rotation.z = Math.PI / 2; m.position.x = x; eje.add(m); return m; };
    pieza(new T.CylinderGeometry(r, r, L, 6), oscuro ? '#c9a27a' : '#dcb68c', 0);
    pieza(new T.CylinderGeometry(0, r, 0.26, 6), oscuro ? '#e6cfb2' : '#f0dcc2', -L / 2 - 0.13).rotation.z = -Math.PI / 2;
    pieza(new T.CylinderGeometry(0, r * 0.32, 0.08, 6), '#3b3640', -L / 2 - 0.22).rotation.z = -Math.PI / 2;
    pieza(new T.CylinderGeometry(r * 1.02, r * 1.02, 0.14, 12), '#b9b4bd', L / 2 + 0.07);
    pieza(new T.CylinderGeometry(r * 0.98, r * 0.98, 0.12, 12), oscuro ? '#d8cfc6' : '#ece4dc', L / 2 + 0.2);
    eje.rotation.y = -0.5; g.add(eje);
    return g;
  }
  // Posiciones (triángulos) y bordes de las caras: armadas (t = 1) o a medio abrir.
  function mallas(caras, elegir) {
    const tri = [], lin = [];
    caras.forEach((fc, k) => {
      if (!elegir(k)) return;
      for (let q = 1; q + 1 < fc.length; q++) tri.push(...fc[0], ...fc[q], ...fc[q + 1]);
      for (let q = 0; q < fc.length; q++) lin.push(...fc[q], ...fc[(q + 1) % fc.length]);
    });
    return { tri, lin };
  }
  function ponerPos(T, geo, arr) {
    const a = geo.getAttribute('position');
    if (a && a.array.length === arr.length) { a.array.set(arr); a.needsUpdate = true; } else geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
    geo.computeVertexNormals(); geo.computeBoundingSphere();
  }

  function construirSolido(T, grupo, d, e, h, est) {
    const oscuro = h.oscuro(), tinta = h.varCss('--ink', '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), carmin = h.varCss('--c-i', '#07746e');   // la altura, en el color de h en la teoría (turquesa)
    const marca = h.varCss('--brand', '#7f5ae0'), tx = texturas(T, oscuro);
    const g = figura(d), so = g.so, m = g.m, s = g.seccion, y0 = -so.h / 2, abrir = abiertoDe(d);
    const quieto = !!h.ahorro || sinMovimiento() || typeof requestAnimationFrame !== 'function';
    const vivos = { h, T, quieto, so, m, vista: vistaDe(Object.assign({}, d, { abrir: 1 })) };
    grupo.userData.vivos = vivos; est.grupo = grupo;

    // La mesa de madera y, encima, la base de corte cuadriculada (sus cuadros miden 1: se cuentan los lados).
    const yb = y0 - 0.012;
    const mesa = sinToque(new T.Mesh(new T.BoxGeometry(MESA, 0.3, MESA), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.veta, shininess: h.ahorro ? 0 : 30, specular: new T.Color('#3a2a22') })));
    mesa.position.y = yb - 0.03 - 0.15; grupo.add(mesa);
    const base = sinToque(new T.Mesh(new T.BoxGeometry(BASE, 0.03, BASE), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.cuadro, shininess: h.ahorro ? 0 : 12, specular: new T.Color('#222222') })));
    base.position.y = yb - 0.015; grupo.add(base);
    // Sombra suave del sólido sobre la base (una textura; sin sombras en tiempo real).
    const ext = Math.max(...so.vertices.map(p => Math.hypot(p[0], p[2])));
    const so2 = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx.sombra, transparent: true, depthWrite: false, opacity: oscuro ? 0.8 : 0.6 })));
    so2.rotation.x = -Math.PI / 2; so2.scale.setScalar(2.6 * ext); so2.position.set(0.15, yb + 0.004, -0.1); grupo.add(so2);
    vivos.sombra = so2; vivos.sombraOp = so2.material.opacity;

    // La maqueta de papel vegetal: las caras (bases un poco más oscuras que las laterales) y los dobleces en tinta.
    const esBase = k => k === 0 || k === so.arriba;
    const papel = (color, op) => new T.MeshPhongMaterial({ color: new T.Color(color), map: tx.papel, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false,
      shininess: h.ahorro ? 0 : 50, specular: new T.Color(oscuro ? '#55505e' : '#ffffff'), emissive: new T.Color(color), emissiveIntensity: oscuro ? 0.12 : 0.18 });
    const opLat = 0.4, opBase = 0.46;                  // plegar las ajusta a lo abierto
    const geoLat = new T.BufferGeometry(), geoBas = new T.BufferGeometry(), geoBor = new T.BufferGeometry();
    vivos.lat = new T.Mesh(geoLat, papel('#fff6e6', opLat)); vivos.bas = new T.Mesh(geoBas, papel(oscuro ? '#e2d3bd' : '#efe2cc', opBase));
    vivos.bor = new T.LineSegments(geoBor, new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.9 }));
    vivos.lat.renderOrder = vivos.bas.renderOrder = 1;
    [vivos.lat, vivos.bas, vivos.bor].forEach(x => grupo.add(sinToque(x)));
    vivos.lat.userData.que = 'papel';
    // Los dobleces de la maqueta armada, como tubos finos en tinta (con la maqueta quieta; al plegarse, líneas).
    vivos.pliegues = new T.Group();
    for (const [i, j] of aristasDe(so)) vivos.pliegues.add(h.barra(new T.Vector3(...so.vertices[i]), new T.Vector3(...so.vertices[j]), 0.014, tinta));
    grupo.add(sinToque(vivos.pliegues));
    // Un lápiz sobre la base de corte (de madera, con su punta de grafito): al desplegar, se aparta a una esquina.
    vivos.lapiz = sinToque(lapiz(T, h, oscuro)); vivos.lapiz.position.y = yb + 0.075; grupo.add(vivos.lapiz);

    // Rótulos de la plantilla (área lateral y bases) y de la maqueta armada (la altura en la regla, la arista del oblicuo).
    const nLat = so.caras.length - (so.arriba >= 0 ? 2 : 1);
    vivos.etqLat = h.etiqueta(new T.Vector3(0, y0, 0), `${nLat} caras laterales: ${f(m.AL)}`);
    vivos.etqBas = h.etiqueta(new T.Vector3(0, y0, 0), so.arriba >= 0 ? `2 bases: ${f(m.B + m.b)}` : `base: ${f(m.B)}`);

    // La regla: una tira de su color (c-i) parada junto al sólido, con marcas cada 0,5; la guía punteada llega a la punta.
    const [xr, zr] = reglaEn(so);
    const regla = new T.Group(); regla.name = 'regla';
    const cuerpo = new T.Mesh(new T.BoxGeometry(0.16, so.h, 0.04), h.material(carmin));
    cuerpo.position.set(xr, 0, zr); regla.add(cuerpo);
    const nm = Math.round(so.h / 0.5) + 1, marcas = new T.InstancedMesh(new T.BoxGeometry(0.08, 0.018, 0.012), h.material(oscuro ? '#ffffff' : '#fffaf2'), nm), o = new T.Object3D();
    for (let k = 0; k < nm; k++) { o.position.set(xr - 0.04 + (k % 2 ? 0.02 : 0), y0 + k * 0.5, zr + 0.027); o.scale.set(k % 2 ? 0.5 : 1, 1, 1); o.updateMatrix(); marcas.setMatrixAt(k, o.matrix); }
    regla.add(marcas);
    const pie = new T.Mesh(new T.BoxGeometry(0.4, 0.05, 0.3), h.material(carmin)); pie.position.set(xr, y0 + 0.025, zr); regla.add(pie);
    const punta = so.cuspide || centroDe(so.caras[so.arriba].map(q => so.vertices[q]));
    const guia = new T.BufferGeometry(); guia.setAttribute('position', new T.Float32BufferAttribute([...punta, xr, so.h / 2, zr], 3));
    const lg = new T.Line(guia, new T.LineDashedMaterial({ color: new T.Color(carmin), dashSize: 0.1, gapSize: 0.07 })); lg.computeLineDistances(); regla.add(lg);
    grupo.add(sinToque(regla)); vivos.regla = regla;
    // El rótulo de h va cerca de la punta de la regla: a media altura lo tapaba el de la sección (el plano parte de ahí).
    vivos.etqH = h.etiqueta(new T.Vector3(xr + 0.12, so.h / 2 - 0.2, zr), `h = ${f(so.h)}`, { color: 'c-i' });
    // El oblicuo: su arista lateral, más gruesa y rotulada: no es la altura.
    if (!so.recto) {
      const a0 = so.arista[0], a1 = so.arista[1];
      vivos.arista = h.barra(new T.Vector3(...a0), new T.Vector3(...a1), 0.035, tinta); grupo.add(sinToque(vivos.arista));
      // Su rótulo, hacia el pie de la arista (a un quinto): en el medio lo tapaba el de la sección.
      const ka = 0.2;
      vivos.etqA = h.etiqueta(new T.Vector3(a0[0] + ka * (a1[0] - a0[0]) - 0.3, a0[1] + ka * (a1[1] - a0[1]), a0[2] + ka * (a1[2] - a0[2])), `arista ${f(m.arista)}`);
    }

    // El plano que corta: una lámina de luz tenue; y la sección en su color (c-o) con su nombre y su área.
    const n = new T.Vector3(...d.normal).normalize();
    if (e.plano !== false) {
      const lado = 1.45 * Math.max(so.h, 2 * ext);
      vivos.lamina = sinToque(new T.Mesh(new T.PlaneGeometry(lado, lado), new T.MeshBasicMaterial({ color: new T.Color(marca), transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide })));
      vivos.lamina.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); vivos.lamina.position.copy(n.clone().multiplyScalar(d.d));
      grupo.add(vivos.lamina);
    }
    if (s.lados >= 3) {
      vivos.sec = new T.Group();
      const c = centroDe(s.puntos);
      vivos.sec.add(new T.Mesh(abanico(T, s.puntos.map(p => p.map((x, i) => x - c[i]))), h.material(naranja, { side: T.DoubleSide, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -1 })));
      const cerrado = s.puntos.concat([s.puntos[0]]);
      for (let k = 0; k + 1 < cerrado.length; k++) vivos.sec.add(h.barra(new T.Vector3(...cerrado[k].map((x, i) => x - c[i])), new T.Vector3(...cerrado[k + 1].map((x, i) => x - c[i])), 0.022, naranja));
      vivos.sec.position.set(...c); vivos.sec.userData.que = 'seccion';
      grupo.add(vivos.sec);
      vivos.etqS = h.etiqueta(new T.Vector3(...c), `${s.nombre} · ${f(s.area)}`, { color: 'c-o' });
    }

    // Chispas para el reto logrado (ocultas hasta entonces): en el morado de la marca, que no es color de variable aquí.
    if (!quieto) {
      const nc = 24, geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(nc * 3), 3));
      vivos.chispas = sinToque(new T.Points(geo, new T.PointsMaterial({ map: tx.chispa, color: new T.Color(marca), size: 0.5, transparent: true, opacity: 0, depthWrite: false })));
      vivos.chispas.visible = false; vivos.chispas.renderOrder = 3;
      vivos.chispas.userData.dir = Array.from({ length: nc }, (_, k) => { const a = 2 * Math.PI * k / nc + 0.3 * Math.sin(7 * k); return [Math.cos(a), 0.6 + 0.6 * ((k * 37) % 11) / 11, Math.sin(a)]; });
      grupo.add(vivos.chispas);
    }

    // Lo que cambió desde lo que se ve (mismo sólido): la plantilla se abre o se cierra; la sección cambia de forma. El
    // estado de lo que se ve vive en el montaje (est), no en la escena: la app puede rearmarla varias veces seguidas y la
    // transición sigue con la escena nueva, desde donde iba.
    const mismo = est.solido === d.solido;
    const antes = mismo ? est.sec : null;
    est.solido = d.solido; est.sec = { nombre: s.nombre, lados: s.lados };
    const actual = mismo && !quieto && est.a !== undefined ? est.a : abrir, cerrar = abrir === 0;
    // El encuadre (inclinación y distancia de la cámara) acompaña a la plantilla: al abrir, la cámara se aleja un poco
    // antes que el papel (no se corta); al cerrar, se acerca después. El giro es el del alumno. «Vista inicial» vuelve al
    // encuadre nuevo. Sin animación (movimiento reducido, ahorro), salta al final.
    const enc = h.encuadre, marcoAbierto = abrir > 0, meta = { inc: vistaDe(d).inclinacion, dist: SPEC.distancia(d) };
    const cambiaMarco = enc && mismo && est.marcoAbierto !== undefined && est.marcoAbierto !== marcoAbierto;
    est.marcoAbierto = marcoAbierto;
    if (cambiaMarco) enc.partida(vistaDe(d), meta.dist);
    if (actual !== abrir) {
      plegar(vivos, actual, false, true);
      if (!(est.corre && est.meta === abrir)) {
        const A = Kit.ambiente3d;
        if (est.corre) est.corre.parar();
        est.meta = abrir;
        const cam = enc && (cambiaMarco || est.cam) ? { de: enc.leer(), a: meta, abre: abrir > actual } : null;
        est.cam = cam;
        est.corre = A.transicion({ a: actual }, { a: abrir }, A.DUR.paso * Math.max(0.4, Math.abs(abrir - actual)), 'trasladar',
          x => {
            const v = est.grupo && est.grupo.userData.vivos; est.a = x.a; if (!v || v.soltado) return;
            plegar(v, x.a, false, true);
            if (cam) { const k = Math.min(1, Math.abs(x.a - actual) / Math.abs(abrir - actual)), kc = cam.abre ? 1 - (1 - k) * (1 - k) : k * k;
              enc.fijar({ inc: cam.de.inc + (cam.a.inc - cam.de.inc) * kc, dist: cam.de.dist + (cam.a.dist - cam.de.dist) * kc }); }
            v.h.pedir();
          },
          () => { const v = est.grupo && est.grupo.userData.vivos; est.corre = null; est.cam = null; est.a = est.meta; if (!v || v.soltado) return;
            if (cam) enc.fijar({ inc: cam.a.inc, dist: cam.a.dist });
            plegar(v, est.meta, est.meta === 0); if (est.meta === 0) destello(v); v.h.pedir(); });
      }
    } else {
      if (est.corre) { est.corre.parar(); est.corre = null; est.cam = null; }
      est.a = abrir;
      if (cambiaMarco) enc.fijar({ inc: meta.inc, dist: meta.dist });
      plegar(vivos, abrir, cerrar);
      if (antes && vivos.sec && (antes.nombre !== s.nombre || antes.lados !== s.lados)) destello(vivos);
    }
    return { tocables: [vivos.lat].concat(vivos.sec ? [vivos.sec] : []), aria: alt(d) };
  }
  // Pone la maqueta abierta en «a» (0 armada, 1 plantilla en la mesa). armada: con la regla y el corte a la vista.
  // Mientras se abre, la plantilla se corre en la mesa hasta quedar centrada (abierta, su caja queda en el medio).
  function plegar(v, a, armada, enMovimiento) {
    const des = P.desarrollo(v.so, 1 - a), y0 = -v.so.h / 2, lev = 0.004 * Math.min(1, a * 4);   // apenas sobre la base
    const c = centroPlantilla(v.so.id), dx = -a * c[0], dz = -a * c[2];
    const caras = des.caras.map(fc => fc.map(p => [p[0] + dx, p[1] + lev, p[2] + dz]));
    const lat = mallas(caras, k => !(k === 0 || k === v.so.arriba)), bas = mallas(caras, k => k === 0 || k === v.so.arriba);
    ponerPos(v.T, v.lat.geometry, lat.tri); ponerPos(v.T, v.bas.geometry, bas.tri); ponerPos(v.T, v.bor.geometry, lat.lin.concat(bas.lin));
    const opLat = 0.4 + 0.52 * a, opBas = 0.46 + 0.49 * a;
    if (v.lapiz) { const ex = Math.max(...v.so.vertices.map(p => Math.hypot(p[0], p[2]))), r = ex + 0.9 + (4.6 - ex) * a, th = (136 + 89 * a) * Math.PI / 180; v.lapiz.position.x = r * Math.cos(th); v.lapiz.position.z = r * Math.sin(th); }   // de adelante a la izquierda, a atrás
    v.lat.material.opacity = opLat; v.bas.material.opacity = opBas;
    v.sombra.material.opacity = v.sombraOp * (1 - a);                          // plana en la mesa, ya no hace sombra
    visibles(v, armada);
    const T = v.T, h = v.h, abierta = a >= 0.999 && !enMovimiento;
    // Rótulos de la plantilla: en la cara lateral más al frente y en la base de abajo, solo con la plantilla abierta.
    // (la cara lateral que se ve más abajo en la vista de partida, lejos del rótulo de la base: no se enciman)
    const raiz = centroDe(caras[0]), abajo = c => girar(c, v.vista.giro, v.vista.inclinacion)[1];
    const frente = caras.map((fc, k) => ({ k, c: centroDe(fc) })).filter(x => !(x.k === 0 || x.k === v.so.arriba)).sort((p, q) => abajo(p.c) - abajo(q.c))[0];
    h.moverEtiqueta(v.etqLat, new T.Vector3(...frente.c));
    h.moverEtiqueta(v.etqBas, new T.Vector3(raiz[0], y0, raiz[2]));
    v.etqLat.style.visibility = v.etqBas.style.visibility = abierta ? '' : 'hidden';   // display lo maneja vivo3d
  }
  function visibles(v, si) {
    for (const x of [v.regla, v.sec, v.lamina, v.arista, v.pliegues]) if (x) x.visible = si;
    for (const x of [v.etqH, v.etqS, v.etqA]) if (x) x.style.visibility = si ? '' : 'hidden';
  }
  // La sección cambió de forma: late (sin cambiar su tamaño medido: el latido es del marco, ×1,12 y vuelve) y la lámina
  // de luz destella una vez.
  function destello(v) {
    const A = Kit.ambiente3d;
    if (v.quieto || !A) return;
    if (v.sec) A.pulso(v.sec);
    if (v.lamina) {
      const mat = v.lamina.material;
      A.transicion({ o: 0.34 }, { o: 0.12 }, A.DUR.largo, 'llegar', x => { mat.opacity = x.o; v.h.pedir(); }, () => { mat.opacity = 0.12; v.h.pedir(); });
    }
  }
  // Reto logrado: chispas que suben desde la maqueta y se apagan en un «paso» (900 ms). Solo el marco; nada bloquea.
  function chispas(v) {
    const A = Kit.ambiente3d, p = v && v.chispas;
    if (!p || v.quieto || !A) return;
    const pos = p.geometry.attributes.position, dir = p.userData.dir, R = 1.2, y = v.so.h / 2;
    p.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      dir.forEach(([dx, up, dz], k) => { const r = R * (0.6 + 0.9 * x.k); pos.setXYZ(k, dx * r, y * 0.3 + up * 1.4 * x.k - 0.4 * x.k * x.k, dz * r); });
      pos.needsUpdate = true; p.material.opacity = x.k < 0.2 ? x.k / 0.2 : 1 - (x.k - 0.2) / 0.8; v.h.pedir();
    }, () => { p.visible = false; v.h.pedir(); });
  }

  const radioPlantilla = id => { const c = centroPlantilla(id); return Math.max(...P.desarrollo(P.solido(id), 0).caras.flat().map(p => Math.hypot(p[0] - c[0], p[2] - c[2]))); };
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Atmósfera común (nucleo/kit/ambiente3d.js) sin la mancha del suelo: la maqueta trae su mesa y su sombra.
    ambiente: { suelo: false },
    // Otro sólido: vuelve a la vista y al encuadre de partida
    // (abrir o cerrar la plantilla no cambia la clave: el encuadre lo acompaña la pieza, sin saltos)
    clave: d => JSON.stringify([d.caja || d.solido, d.vista || null]),
    // Abierta, la plantilla ocupa más que el sólido: la cámara se aleja según lo que mide (el más ancho, el tronco).
    distancia: d => (!esSolido(d) ? 8 : abiertoDe(d) > 0 ? Math.max(10, 3.6 * radioPlantilla(d.solido)) : Math.max(8.6, 3.8 * Math.hypot(...reglaEn(P.solido(d.solido))))), distMin: 4, distMax: 20,
    construir(T, grupo, d, e, h) {
      if (!esSolido(d)) return construirCaja(T, grupo, d, e, h);
      return construirSolido(T, grupo, d, e, h, this.est || (this.est = {}));
    },
    tocar: o => (o && o.userData.que === 'seccion' ? 'La sección: lo que deja el plano al pasar por el sólido.' : o && o.userData.que === 'papel' ? 'Papel vegetal: deja ver el corte por dentro.' : ''),
  };
  // Cada montaje lleva su estado (lo de antes, para animar el cambio) y, en el laboratorio, las chispas cuando aparece un
  // reto logrado («.te-invita.logrado», app/teoria.js) junto a esta figura.
  function montar(el, op) {
    const est = {}, spec = Object.create(SPEC); spec.est = est;
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => { for (const mm of ms) for (const nn of mm.addedNodes) if (nn.nodeType === 1 && nn.matches('.te-invita.logrado')) { chispas(est.grupo && est.grupo.userData.vivos); return; } });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const mt = Kit.vivo3d.montar(el, spec, op), soltar = mt.soltar;
    mt.soltar = function () { if (obs) obs.disconnect(); if (est.corre) est.corre.parar(); const v = est.grupo && est.grupo.userData.vivos; if (v) v.soltado = true; return soltar.apply(this, arguments); };
    return mt;
  }

  return { id: 'geo-corte-3d', dibujar, alt, montar, plano, girar, corte, figura };
});
