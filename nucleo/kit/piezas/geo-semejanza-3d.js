/*
 * Pieza «geo-semejanza-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco lugares donde aparecen dos triángulos
 * semejantes, resaltados dentro de la escena. Un parque con sombras, un cuarto con una linterna, una cámara oscura, una
 * calle con un espejo en el suelo y una maqueta delante de su edificio. No calcula geometría (regla 1): los triángulos,
 * los rayos y las fachadas vienen de nucleo/semejanza3d.js; aquí solo se arma el escenario y se mueve la luz.
 *
 * datos = lo que da Semejanza3D.escena(valores).datos:
 *   { escena, caso, k, d, alto, eje, chico, grande, vista, escala, centro, rayos, luces, paneles, puestos, rotulos, alt }
 *
 * El escenario es una lista de formas simples (`escenario(d)`) que comparten el respaldo plano y el 3D:
 *   { t: 'caja', en, tam } · { t: 'tubo', de, a, r, r2 } · { t: 'esfera', en, r } · { t: 'plana', o, u, v, pts }
 * Colores: el triángulo chico en naranja (c-o), el grande en turquesa (c-i) y el ángulo igual en carmín (c-h). Los
 * objetos son de prueba (data-prueba en el respaldo), armados con código.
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
    pasto: '#c5d3a4', sombra: '#8f9779', tronco: '#5a4a3e', copa: '#8fb07c', copa2: '#a5c290', cerco: '#d9c9ae', camino: '#e3d8c4',
    piel: '#e2b48f', pelo: '#3f342e', polo: '#8fa6d6', pantalon: '#4c4668', piso: '#dbc8ac', pared: '#efe8dc', zocalo: '#c9b99f',
    mueble: '#b99a78', linterna: '#41424c', foco: '#fff0bd', gato: '#3a3542', manchaPared: '#8b8494', loma: '#b9ca95',
    muro: '#f3e6cf', techo: '#b8a2c4', puerta: '#5c4a66', ventana: '#a9cbe6', caja: '#50465c', pantalla: '#fbf8f0',
    vereda: '#d8d3ca', pista: '#a3a4a9', edificio: '#d9d2df', edificioLado: '#b9b1c4', cornisa: '#9c94a8', espejo: '#cfe6f2', marco: '#50465c',
    panel: '#fff3cf', panel2: '#ecd9a2', luz: '#ffd94a',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => p.map((x, i) => (x - d.centro[i]) * d.escala);
  const suma = (p, q, k = 1) => p.map((x, i) => x + q[i] * k);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Dos triángulos semejantes en el espacio: se giran con el dedo.';

  // ---------- Formas del escenario (en metros) ----------
  const caja = (en, tam, mat, op) => ({ t: 'caja', en, tam, mat, op });
  const tubo = (de, a, r, mat, r2 = r) => ({ t: 'tubo', de, a, r, r2, mat });
  const esfera = (en, r, mat) => ({ t: 'esfera', en, r, mat });
  const plana = (o, u, v, pts, mat, op) => ({ t: 'plana', o, u, v, pts, mat, op });
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  // Siluetas de alto 1 (ancho, alto): un gato sentado con la cola a un lado y la fachada de una casita con chimenea a un lado.
  const GATO = [[-0.3, 0], [0.24, 0], [0.42, 0.02], [0.52, 0.14], [0.5, 0.36], [0.43, 0.38], [0.43, 0.18], [0.36, 0.12], [0.3, 0.14], [0.3, 0.3], [0.2, 0.52],
    [0.22, 0.66], [0.24, 0.98], [0.1, 0.86], [-0.1, 0.86], [-0.2, 1], [-0.25, 0.68], [-0.18, 0.52], [-0.27, 0.32]];
  const MURO = [[-0.42, 0], [0.42, 0], [0.42, 0.55], [-0.42, 0.55]], TECHO = [[-0.52, 0.55], [0.52, 0.55], [0, 1]];
  const PUERTA = [[-0.32, 0], [-0.08, 0], [-0.08, 0.38], [-0.32, 0.38]], VENT = [[0.08, 0.2], [0.32, 0.2], [0.32, 0.42], [0.08, 0.42]], CHIM = [[0.24, 0.6], [0.36, 0.6], [0.36, 0.95], [0.24, 0.95]];
  // Persona de pie en `en`, con su coronilla (o sus ojos) a la altura h.
  function persona(en, h) {
    const p = (x, y, z) => [en[0] + x * h, en[1] + y * h, en[2] + z * h];
    return [tubo(p(0, 0, -0.055), p(0, 0.48, -0.05), 0.042 * h, 'pantalon'), tubo(p(0, 0, 0.055), p(0, 0.48, 0.05), 0.042 * h, 'pantalon'),
      tubo(p(0, 0.46, 0), p(0, 0.8, 0), 0.085 * h, 'polo', 0.11 * h), tubo(p(0, 0.78, -0.12), p(0.03, 0.46, -0.16), 0.03 * h, 'polo'), tubo(p(0, 0.78, 0.12), p(0.03, 0.46, 0.16), 0.03 * h, 'polo'),
      esfera(p(0, 0.9, 0), 0.085 * h, 'piel'), esfera(p(-0.02, 0.925, 0), 0.077 * h, 'pelo')];
  }
  const cipres = (en, h) => [tubo(en, suma(en, Y, 0.16 * h), 0.035 * h, 'tronco'), tubo(suma(en, Y, 0.12 * h), suma(en, Y, 0.62 * h), 0.17 * h, 'copa', 0.07 * h),
    tubo(suma(en, Y, 0.38 * h), suma(en, Y, h), 0.135 * h, 'copa2', 0)];
  // Una fachada de ancho a y alto h, en el plano x–y: puerta y cuatro ventanas.
  function detalle(o, a, h) {
    const r = (x0, y0, x1, y1) => [[x0 * a, y0 * h], [x1 * a, y0 * h], [x1 * a, y1 * h], [x0 * a, y1 * h]];
    return [plana(o, X, Y, r(0.4, 0, 0.6, 0.27), 'puerta')].concat([[0.12, 0.42], [0.58, 0.42], [0.12, 0.72], [0.58, 0.72]].map(([x, y]) => plana(o, X, Y, r(x, y, x + 0.3, y + 0.18), 'ventana')));
  }
  function escenario(d) {
    const { caso, k, d: b, chico: c, grande: g, eje } = d, out = [], add = (...q) => out.push(...q);
    if (caso === 'sombra') {
      const x1 = g.V[0] + 0.5, xm = (x1 - 1.1) / 2, w = x1 + 1.1;
      add(caja([xm, -0.05, 0], [w, 0.1, 4.4], 'pasto'), caja([xm, 0.004, 0.15], [w, 0.012, 0.6], 'camino'));
      add(caja([xm, 0.45, -2.1], [w, 0.07, 0.05], 'cerco'), caja([xm, 0.22, -2.1], [w, 0.07, 0.05], 'cerco'));
      for (let i = 0; i < 5; i++) add(caja([-1 + (w - 0.2) * i / 4, 0.3, -2.1], [0.09, 0.6, 0.09], 'cerco'));
      // Las sombras: la silueta de cada uno tendida en el pasto (u, a lo largo de la sombra; v, a lo ancho).
      const sh = (q, pts) => add(plana([q.B[0], 0.016, q.B[2]], [q.base, 0, 0], [0, 0, q.alto], pts, 'sombra', 0.75));
      sh(c, [[0, -0.09], [0.46, -0.09], [0.48, -0.17], [0.8, -0.13], [0.82, -0.05], [0.86, -0.085], [0.94, -0.075], [1, 0], [0.94, 0.075], [0.86, 0.085], [0.82, 0.05], [0.8, 0.13], [0.48, 0.17], [0.46, 0.09], [0, 0.09]]);
      sh(g, [[0, -0.035], [0.12, -0.035], [0.12, -0.17], [0.38, -0.13], [1, 0], [0.38, 0.13], [0.12, 0.17], [0.12, 0.035], [0, 0.035]]);
      add(...persona(c.B, c.alto), ...cipres(g.B, g.alto));
    }
    if (caso === 'linterna') {
      const xp = g.B[0], zf = 0.75 * k * d.alto + 0.35, hp = eje + 1.16 * g.alto + 0.05;
      add(caja([(xp - 0.7) / 2, -0.05, 0], [xp + 0.9, 0.1, 2 * zf], 'piso'), caja([xp + 0.06, hp / 2, 0], [0.1, hp, 2 * zf], 'pared'), caja([xp - 0.01, 0.07, 0], [0.04, 0.14, 2 * zf], 'zocalo'));
      // La linterna sobre una mesita; el foco está justo en el vértice.
      add(caja([-0.25, 0.86, 0], [0.55, 0.06, 0.5], 'mueble'));
      for (const x of [-0.45, -0.05]) for (const z of [-0.18, 0.18]) add(caja([x, 0.42, z], [0.05, 0.83, 0.05], 'mueble'));
      add(tubo([-0.5, eje, 0], [-0.13, eje, 0], 0.055, 'linterna'), tubo([-0.14, eje, 0], [-0.02, eje, 0], 0.055, 'linterna', 0.1), tubo([-0.02, eje, 0], [0, eje, 0], 0.085, 'foco'));
      // El gato de cartón en su soporte, y su sombra (la misma silueta, k veces más grande).
      add(caja([c.B[0], eje / 2, 0], [0.05, eje, 0.05], 'mueble'), caja([c.B[0], 0.03, 0], [0.4, 0.06, 0.4], 'mueble'));
      const R = 1.12 * g.alto, foco = Array.from({ length: 28 }, (_, i) => [Math.max(-zf, Math.min(zf, R * Math.cos(i * Math.PI / 14))), Math.max(0.15 - eje, Math.min(hp - eje, R * Math.sin(i * Math.PI / 14)))]);
      add(plana([xp - 0.002, eje, 0], Z, Y, foco, 'foco'));
      add(plana(c.B, [0, 0, d.alto], [0, d.alto, 0], GATO, 'gato'), plana([xp - 0.012, eje, 0], [0, 0, g.alto], [0, g.alto, 0], GATO, 'manchaPared'));
    }
    if (caso === 'camara') {
      const xc = g.B[0], xs = c.B[0], zl = 0.62, z0 = Math.max(1, 0.75 * g.alto), a = g.alto, y0 = eje - 0.95, y1 = eje + 0.55;
      add(caja([(xc + xs) / 2, -0.05, 0], [xs - xc + 1.4, 0.1, 2 * z0], 'pasto'), tubo([xc, 0, 0], [xc, eje, 0], Math.min(0.75 * a, 1.2), 'loma', 0.62 * a));
      const casa = (o, u, v, op) => [['muro', MURO], ['techo', TECHO], ['puerta', PUERTA], ['ventana', VENT]].map(([m, pts], i) => plana(suma(o, X, 0.012 * i), u, v, pts, m, op)).concat(plana(suma(o, X, -0.01), u, v, CHIM, 'puerta', op));
      add(caja([xc - 0.2 * a - 0.02, eje + 0.275 * a, 0], [0.4 * a, 0.55 * a, 0.84 * a], 'muro'));
      add(...casa(g.B, [0, 0, a], [0, a, 0]));
      // La caja oscura: frente con su hueco (cuatro tablas), base, tapa y papel de calco; los lados quedan abiertos para mirar.
      const r = 0.05;
      add(caja([0, (y0 + eje - r) / 2, 0], [0.05, eje - r - y0, 2 * zl], 'caja'), caja([0, (y1 + eje + r) / 2, 0], [0.05, y1 - eje - r, 2 * zl], 'caja'));
      for (const s of [-1, 1]) add(caja([0, eje, s * (zl + r) / 2], [0.05, 2 * r, zl - r], 'caja'));
      add(caja([xs / 2, y0 + 0.025, 0], [xs, 0.05, 2 * zl], 'caja'), caja([xs / 2, y1, 0], [xs, 0.04, 2 * zl], 'caja', 0.25), caja([xs, (y0 + y1) / 2, 0], [0.006, y1 - y0, 2 * zl], 'pantalla', 0.6));
      // La imagen: la casita, k veces más chica, de cabeza y con la izquierda a la derecha. El papel es de calco: se ve por las dos caras.
      for (const lado of [-1, 1]) casa(c.B, [0, 0, -c.alto], [0, -c.alto, 0]).forEach((q, i) => {
        if (i < 4) add(Object.assign(q, { o: suma(c.B, X, lado * (0.012 + 0.008 * i)) }));
        else if (lado > 0) add(Object.assign(q, { o: suma(c.B, X, 0.009) }));
      });
    }
    if (caso === 'espejo') {
      const x0 = c.B[0] - 0.7, xe = g.B[0], fondo = 1.2, zE = 1.3;
      add(caja([(x0 + xe + fondo) / 2, -0.06, 0], [xe + fondo - x0, 0.1, 3.4], 'vereda'), caja([(x0 + xe) / 2, -0.035, 2.2], [xe - x0 + 2.4, 0.06, 1], 'pista'));
      add(caja([xe + fondo / 2, g.alto / 2, 0], [fondo, g.alto - 0.02, 2 * zE], 'edificio'), caja([xe + fondo / 2, g.alto - 0.05, 0], [fondo + 0.04, 0.1, 2 * zE + 0.08], 'cornisa'));
      // Pisos de 0,8 m con cuatro ventanas en la fachada que mira al espejo; la puerta, al centro.
      const cu = (z, y, w, h) => [[z - w / 2, y], [z + w / 2, y], [z + w / 2, y + h], [z - w / 2, y + h]];
      const n = Math.max(2, Math.round(g.alto / 0.8)), hp = g.alto / n;
      for (let i = 0; i < n; i++) for (const z of i ? [-0.8, 0, 0.8] : [-0.85, 0.85]) add(plana([xe - 0.012, 0, 0], Z, Y, cu(z, (i + 0.3) * hp, 0.45, hp * 0.45), 'ventana'));
      add(plana([xe - 0.012, 0, 0], Z, Y, cu(0, 0, 0.55, hp * 0.85), 'puerta'));
      add(tubo([0, -0.008, 0], [0, 0.008, 0], 0.24, 'marco'), tubo([0, 0.008, 0], [0, 0.014, 0], 0.2, 'espejo'));
      add(...persona(c.B, c.alto / 0.92));   // los ojos van a 0,92 de la talla
      add(tubo([x0 + 0.25, 0, -1.2], [x0 + 0.25, 1.25, -1.2], 0.04, 'marco'), esfera([x0 + 0.25, 1.32, -1.2], 0.11, 'foco'));
    }
    if (caso === 'maqueta') {
      const x0 = c.B[0] - 0.5, x1 = Math.max(g.V[0], c.V[0]) + 0.9;
      add(caja([(x0 + x1) / 2, -0.05, 0.6], [x1 - x0, 0.1, 4.6], 'vereda'));
      const bloque = (q, s) => {
        const p = 0.6 * s, xm = q.B[0] + q.base / 2;
        add(caja([xm, q.alto / 2, q.B[2] - p / 2], [q.base, q.alto, p], 'edificio'), caja([xm, q.alto - 0.03 * s, q.B[2] - p / 2 - 0.02 * s], [q.base, 0.06 * s, p], 'cornisa'), ...detalle(suma(q.B, Z, 0.012), q.base, q.alto));
        add(...cipres([q.V[0] + 0.25 * s, 0, q.B[2] - 0.2 * s], 0.7 * s));   // el ciprés también va a escala
      };
      add(caja([c.B[0] + b / 2 + 0.08, -0.02, c.B[2] - 0.25], [b + 0.7, 0.08, 1], 'mueble'));
      bloque(g, k); bloque(c, 1);
    }
    return out;
  }
  // El sector del ángulo igual, en el plano del triángulo.
  function sector(q, r) {
    const u = suma(q.B, q.V, -1).map(x => x / q.base), v = suma(q.P, q.B, -1).map(x => x / q.alto), A = Math.atan2(q.alto, q.base);
    return plana(q.V, u, v, [[0, 0]].concat(Array.from({ length: 9 }, (_, i) => [r * Math.cos(A * i / 8), r * Math.sin(A * i / 8)])), 'angulo');
  }
  const puntos = q => q.pts.map(([a, b]) => suma(suma(q.o, q.u, a), q.v, b));
  // Dónde va cada rótulo: al medio de su lado, corrido hacia afuera (en unidades de la escena: no depende de la escala).
  function rotulos(d) {
    const { chico: c, grande: g, rotulos: r, caso } = d, e = 1 / d.escala, med = (p, q) => p.map((x, i) => (x + q[i]) / 2);
    const S = {
      sombra: { bc: [-0.1, 0.05, 0.6], hc: [-0.38, 0, 0.1], bg: [0.1, 0.05, 0.5], hg: [-0.42, 0.2, 0] },
      linterna: { bc: [0.12, -0.24, -0.25], hc: [-0.6, 0.5, 0], bg: [0.45, -0.3, 0.35], hg: [-0.2, 0.55, 0.75] },
      camara: { bc: [0.15, 0.62, 0], hc: [0.12, 0, -0.75], bg: [0.2, -0.3, 0.3], hg: [-0.2, 0.75, 0] },
      espejo: { bc: [-0.1, 0.05, 0.75], hc: [-0.4, 0, 0], bg: [0.1, 0.05, 0.75], hg: [-0.15, 0.2, 0.75] },
      maqueta: { bc: [0.15, 0.08, 0.55], hc: [-0.4, 0, 0.1], bg: [0.35, 0.08, 0.7], hg: [-0.38, 0.35, 0.1] },
    }[caso];
    return [['c-o', r.baseCh, med(c.V, c.B), S.bc], ['c-o', r.altoCh, med(c.B, c.P), S.hc], ['c-i', r.baseGr, med(g.V, g.B), S.bg], ['c-i', r.altoGr, med(g.B, g.P), S.hg]]
      .map(([color, texto, p, o]) => ({ color, texto, en: suma(p, o, e) }));
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => `var(--${c}, ${VAR[c]})`;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function envolvente(P0) {
    const P = P0.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = l => { const r = []; for (const p of l) { while (r.length >= 2 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1); };
    return media(P).concat(media(P.slice().reverse()));
  }
  function dibujar(d) {
    const W = 320, H = 260, E = 58, v = d.vista, g3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = g3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const formas = escenario(d).map((q, i) => {
      let ps, hueca = false;
      if (q.t === 'caja') { ps = []; for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5]) ps.push([q.en[0] + a * q.tam[0], q.en[1] + b * q.tam[1], q.en[2] + c * q.tam[2]]); }
      else if (q.t === 'plana') { ps = puntos(q); hueca = true; }
      else if (q.t === 'tubo') {
        const w = suma(q.a, q.de, -1), L = Math.hypot(...w), x = Math.abs(w[1]) > L * 0.7 ? [X, Z] : [Y, Z];
        ps = []; for (const [c, r] of [[q.de, q.r], [q.a, q.r2]]) for (let j = 0; j < 8; j++) ps.push(suma(suma(c, x[0], r * Math.cos(j * Math.PI / 4)), x[1], r * Math.sin(j * Math.PI / 4)));
      }
      if (q.t === 'esfera') { const c = p2(q.en); return { z: g3(q.en)[2], i, s: `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(q.r * d.escala * E)}" fill="${OBJ[q.mat]}"/>` }; }
      const z = ps.reduce((s, p) => s + g3(p)[2], 0) / ps.length, suelo = q.t === 'caja' && q.en[1] < 0.03;
      return { z: suelo ? -99 : q.mat === 'sombra' ? -98 : z, i, s: `<polygon points="${pts(hueca ? ps.map(p2) : envolvente(ps.map(p2)))}" fill="${OBJ[q.mat]}"${q.op ? ` fill-opacity="${q.op}"` : ''} stroke="currentColor" stroke-opacity="0.25" stroke-width="0.7"/>` };
    }).sort((a, b) => a.z - b.z || a.i - b.i).map(q => q.s);
    const tri = (q, c) => `<polygon class="kit-triangulo" points="${pts([q.V, q.B, q.P].map(p2))}" fill="${col(c)}" fill-opacity="0.22" stroke="${col(c)}" stroke-width="2.5" stroke-linejoin="round"/>`;
    const paneles = lista(d.paneles).slice(0, d.puestos).map(([x, y, a, h], i) => `<polygon class="kit-panel" points="${pts([[x, y], [x + a, y], [x + a, y + h], [x, y + h]].map(q => p2([d.grande.B[0] + q[0], q[1], d.grande.B[2] + 0.03])))}" fill="${OBJ[i % 2 ? 'panel2' : 'panel']}" fill-opacity="0.75" stroke="currentColor" stroke-width="0.8"/>`);
    const rayos = lista(d.rayos).map(r => `<polyline points="${pts(r.map(p2))}" fill="none" stroke="${OBJ.luz}" stroke-width="1.6"/>`);
    const luces = lista(d.luces).map(l => { const c = p2(l); return `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="4" fill="${OBJ.luz}" stroke="currentColor" stroke-width="0.8"/>`; });
    const arcos = [d.grande, d.chico].map(q => `<polygon points="${pts(puntos(sector(q, 0.42 / d.escala)).map(p2))}" fill="${col('c-h')}" fill-opacity="0.8"/>`);
    const et = rotulos(d).map(r => { const c = p2(r.en); return `<text x="${n(Math.max(18, Math.min(W - 18, c[0])))}" y="${n(Math.max(12, Math.min(H - 4, c[1])))}" text-anchor="middle" fill="${col(r.color)}" font-size="12" font-weight="700">${esc(r.texto)}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit"><g class="kit-escenario" data-prueba="1">${formas.join('')}</g>${paneles.join('')}${rayos.join('')}${tri(d.grande, 'c-i')}${tri(d.chico, 'c-o')}${arcos.join('')}${luces.join('')}${et.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.k, d.d]);
  // Mallas de la escena viva: el escenario, los dos triángulos (relleno, tres bordes y ángulo), rayos, luces y fachadas.
  const mallas = d => escenario(d).length + 10 + d.rayos.reduce((s, r) => s + r.length - 1, 0) + d.luces.length + d.paneles.length;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.escena,
    distancia: 8.4,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aEsc(d, p)), k = d.escala, arriba = new T.Vector3(0, 1, 0);
      const mat = (c, op) => h.material(c, op ? { transparent: true, opacity: op, depthWrite: false } : undefined);
      const cilindro = (de, a, r, r2, m, seg) => {
        const p = V(de), w = V(a).sub(p), L = w.length(), o = new T.Mesh(new T.CylinderGeometry(r2, r, L, seg), m);
        o.position.copy(p).addScaledVector(w, 0.5); o.quaternion.setFromUnitVectors(arriba, w.normalize()); return o;
      };
      // Un polígono plano del espacio: se arma en (u, v) y sus vértices se llevan a su plano.
      const poligono = (q, m) => {
        const s = new T.Shape(); q.pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
        const g = new T.ShapeGeometry(s), at = g.attributes.position;
        for (let i = 0; i < at.count; i++) { const p = V(suma(suma(q.o, q.u, at.getX(i)), q.v, at.getY(i))); at.setXYZ(i, p.x, p.y, p.z); }
        g.computeVertexNormals(); return new T.Mesh(g, m);
      };
      const liso = (c, op) => new T.MeshBasicMaterial({ color: new T.Color(c), side: T.DoubleSide, transparent: !!op, opacity: op || 1, depthWrite: !op });
      // En tema oscuro el escenario se apaga: los colores de las variables son claros y se perderían sobre un piso claro.
      const noche = h.oscuro(), tono = m => (noche ? '#' + new T.Color(OBJ[m]).lerp(new T.Color('#1d1830'), m === 'foco' ? 0.35 : 0.6).getHexString() : OBJ[m]);
      const tocables = [];
      for (const q of escenario(d)) {
        let o;
        if (q.t === 'caja') { o = new T.Mesh(new T.BoxGeometry(...q.tam.map(x => x * k)), mat(tono(q.mat), q.op)); o.position.copy(V(q.en)); }
        else if (q.t === 'tubo') o = cilindro(q.de, q.a, q.r * k, q.r2 * k, mat(tono(q.mat)), h.SEG);
        else if (q.t === 'esfera') { o = new T.Mesh(new T.SphereGeometry(q.r * k, 16, 12), mat(tono(q.mat))); o.position.copy(V(q.en)); }
        else o = poligono(q, liso(tono(q.mat), q.op));
        grupo.add(o);
      }
      // Fachadas de la maqueta, una por una sobre el edificio.
      const paneles = lista(d.paneles).map(([x, y, a, al], i) => {
        const o = new T.Mesh(new T.BoxGeometry(a * k - 0.025, al * k - 0.025, 0.02), mat(tono(i % 2 ? 'panel2' : 'panel'), 0.82));
        o.position.copy(V([d.grande.B[0] + x + a / 2, y + al / 2, d.grande.B[2] + 0.04])); grupo.add(o); return o;
      });
      // Los triángulos se ven a través de los objetos: son la figura que se estudia.
      const sobre = (o, orden) => { o.material.depthTest = false; o.material.transparent = true; o.renderOrder = orden; grupo.add(o); return o; };
      const triangulo = (q, c, orden, r) => {
        const cc = h.varCss(`--${c}`, VAR[c]);
        const cara = sobre(poligono(plana([0, 0, q.B[2]], X, Y, [q.V, q.B, q.P].map(p => [p[0], p[1]])), liso(cc, 0.24)), orden);
        cara.userData.texto = `Triángulo ${q === d.chico ? 'chico' : 'grande'}: base ${q === d.chico ? d.rotulos.baseCh : d.rotulos.baseGr} y altura ${q === d.chico ? d.rotulos.altoCh : d.rotulos.altoGr}.`;
        tocables.push(cara);
        for (const [a, b] of [[q.V, q.B], [q.B, q.P], [q.P, q.V]]) sobre(cilindro(a, b, r, r, liso(cc), 8), orden + 1);
        sobre(poligono(sector(q, 0.42 / k), liso(h.varCss('--c-h', VAR['c-h']), 0.85)), orden + 2);
      };
      const luz = OBJ.luz;
      triangulo(d.grande, 'c-i', 10, 0.022); triangulo(d.chico, 'c-o', 14, 0.026);
      for (const r of d.rayos) for (let i = 1; i < r.length; i++) grupo.add(cilindro(r[i - 1], r[i], 0.012, 0.012, liso(luz), 6));
      const luces = d.luces.map(() => sobre(new T.Mesh(new T.SphereGeometry(0.065, 14, 10), liso(luz)), 20));
      for (const r of rotulos(d)) h.etiqueta(V(r.en), r.texto, { color: r.color });
      grupo.userData.vivos = { luces, paneles };
      SPEC.mover(T, grupo, d);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      d.luces.forEach((l, i) => q.luces[i] && q.luces[i].position.set(...aEsc(d, l)));
      q.paneles.forEach((o, i) => { o.visible = i < d.puestos; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-semejanza-3d', dibujar, alt, montar, girar, forma, mallas, escenario, rotulos, OBJ, VAR };
});
