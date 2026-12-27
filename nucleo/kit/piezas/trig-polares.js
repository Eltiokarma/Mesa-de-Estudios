/*
 * Pieza «trig-polares» (23 dic 2026, tanda B3): el plano de trig-plano con un objeto reconocible detrás, para
 * «Coordenadas polares y números complejos» (docs/tanda-b3/propuesta-coordenadas-polares-y-complejos.md), y los cinco
 * dibujos de «En el mundo». Los objetos son de prueba (data-prueba): Gerson decide después cuáles reemplaza
 * (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: un largo y un giro dicen dónde queda un punto; el objeto se mueve con esos mismos números.
 * Fidelidad: el objeto usa la escala del plano (geometria de trig-plano), así que el carro de la grúa, el dron, el lado
 * de la foto, la cámara del caracol y el reflector caen justo en el punto que marca la figura.
 *
 * datos = los de trig-plano, más
 *   objeto: { tipo: 'grua',    t: giro de la pluma, r: lugar del carro (sin r, la grúa va sin carro) }
 *           { tipo: 'dron',    x, y }
 *           { tipo: 'foto',    lados: [{ r, t, tenue }] }        // cada foto tiene su lado de abajo de largo r y giro t
 *           { tipo: 'caracol', r, t, n }                         // la pared k está en rᵏ cis kt
 *           { tipo: 'rueda',   r, t }                            // el reflector está en r cis t
 *           (desde y hasta, como los demás elementos)
 * o bien { mundo: 'robot' | 'tono' | 'foto' | 'motor' | 'helicoptero', …números, alt }.
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Las manijas usan geometria, enPx, delPx y anguloDe, que
 * son los de trig-plano. cajas(datos, estado) da las cajas de los textos, para la prueba de encuadre.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const api = fabrica(Kit, T, nodo ? require('./trig-plano.js') : root.Kit.piezas['trig-plano']);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T, TP) {
  'use strict';
  const W = 320, n = T.n, rad = g => g * Math.PI / 180, f = x => Kit.formatear(x, 2);
  // Tintas de los objetos: apagadas, para que no se confundan con los colores de las variables.
  const O = { amarillo: '#e8c55a', concreto: '#b9b4ab', cable: '#6b6a72', cielo: '#c4dcec', cerro: '#8fa08c', nieve: '#f4f1ea', sol: '#f0cf6a', concha: '#ecd2ac', pared: '#a07c52',
    llanta: '#5b5a63', aro: '#c9ccd2', dron: '#6d7389', helice: '#aab2c6', piso: '#efe6d6', mueble: '#d9c4a3', metal: '#c3c8d0' };
  const poli = (ps, o) => `<path d="M${ps.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.abierto ? '' : 'Z'}" fill="${o.relleno || 'none'}"${o.op ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || 'none'}" stroke-width="${o.w || 1.5}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const disco = (x, y, r, rel, trazo, w) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${rel || 'none'}" stroke="${trazo || 'none'}" stroke-width="${w || 1.5}"/>`;
  const raya = (x1, y1, x2, y2, c, w) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${c}" stroke-width="${w || 1.5}" stroke-linecap="round"/>`;
  const grupo = (x, y, giro, s) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(-giro)})">${s}</g>`;

  // Una foto con un cerro y el sol, de ancho w y alto 0,66 w, con la esquina de abajo a la izquierda en (0; 0).
  function foto(w) {
    const h = 0.66 * w, m = Math.max(1.5, w * 0.03);
    return poli([[0, 0], [w, 0], [w, -h], [0, -h]], { relleno: O.nieve, trazo: O.cable }) + poli([[m, -m], [w - m, -m], [w - m, m - h], [m, m - h]], { relleno: O.cielo })
      + poli([[m, -m], [0.34 * w, -0.72 * h], [0.52 * w, -0.4 * h], [0.68 * w, -0.6 * h], [w - m, -m]], { relleno: O.cerro }) + disco(0.8 * w, -0.78 * h, 0.07 * w, O.sol);
  }

  const OBJETOS = {
    // Grúa torre vista desde arriba: la pluma gira y el carro corre por ella.
    grua(o, g) {
      const k = g.k, L = 2.3 * k, a = 5; let s = poli([[-0.62 * k, -a], [L, -a], [L, a], [-0.62 * k, a]], { relleno: O.amarillo, op: 0.35, trazo: O.amarillo });
      const pts = []; for (let i = 0; i <= 16; i++) pts.push([L * i / 16, i % 2 ? -a : a]); s += poli(pts, { trazo: O.amarillo, abierto: true, w: 1.2 });
      s += poli([[-0.62 * k, -9], [-0.36 * k, -9], [-0.36 * k, 9], [-0.62 * k, 9]], { relleno: O.concreto });
      s += poli([[-10, -10], [10, -10], [10, 10], [-10, 10]], { relleno: O.amarillo, trazo: O.cable });
      if (o.r !== undefined) s += poli([[o.r * k - 10, -10], [o.r * k + 10, -10], [o.r * k + 10, 10], [o.r * k - 10, 10]], { relleno: O.concreto, trazo: O.cable });
      return grupo(g.X(0), g.Y(0), o.t, s);
    },
    // Dron visto desde arriba y, en el origen, la plataforma de donde salió.
    dron(o, g) {
      const q = 0.3 * g.k; let s = disco(g.X(0), g.Y(0), 0.34 * g.k, O.piso, O.concreto) + disco(g.X(0), g.Y(0), 0.2 * g.k, 'none', O.concreto), c = '';
      for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) c += raya(0, 0, u * q, v * q, O.dron, 4) + disco(u * q, v * q, 0.6 * q, O.helice, O.dron, 1);
      return s + grupo(g.X(o.x), g.Y(o.y), 0, `${c}${disco(0, 0, 0.5 * q, O.dron)}`);
    },
    foto(o, g) { return o.lados.map(l => (l.r > 0 ? `<g opacity="${l.tenue ? 0.45 : 0.9}">${grupo(g.X(0), g.Y(0), l.t, foto(l.r * g.k))}</g>` : '')).join(''); },
    // Caracol: una espiral que pasa por rᵏ cis kt; hacia adentro sigue hasta que la cámara es muy chica.
    caracol(o, g) {
      const P = u => { const m = o.r ** u, a = rad(u * o.t); return [g.X(m * Math.cos(a)), g.Y(m * Math.sin(a))]; }, paso = 5 / o.t;
      const crece = o.r > 1.001, plano0 = Math.abs(o.r - 1) <= 0.001, lim = 900 / o.t, u0 = crece ? o.n - lim : plano0 ? 0 : 0, u1 = crece ? o.n : plano0 ? 360 / o.t : lim, ps = [];
      for (let u = u0; u < u1; u += paso) ps.push(P(u)); ps.push(P(u1));
      // El relleno es la última vuelta (la de afuera); la línea, toda la espiral.
      const v = 360 / o.t, fuera = []; for (let u = 0; u <= v; u += paso) fuera.push(P(crece ? o.n - u : u));
      let s = poli(fuera, { relleno: O.concha, op: 0.65 }) + poli(ps, { trazo: O.pared, abierto: true, w: 2.5 });
      const C = [g.X(0), g.Y(0)], desde = Math.ceil(crece ? Math.max(u0, o.n - 1.98 * v) : 0), hasta = Math.floor(crece ? o.n : plano0 ? v - 0.01 : 1.98 * v);
      // Las paredes: de la espiral de adentro (una vuelta antes) a la de afuera.
      for (let k = desde; k <= hasta; k++) { const a = P(k), b = plano0 ? C : P(crece ? k - v : k + v); s += raya(a[0], a[1], b[0], b[1], O.pared, 1.5); }
      return s;
    },
    rueda(o, g) {
      const R = 2.2 * g.k, x = g.X(0), y = g.Y(0); let s = disco(0, 0, R, 'none', O.llanta, 8) + disco(0, 0, R - 7, 'none', O.aro, 3);
      for (let i = 0; i < 12; i++) s += raya(0, 0, (R - 8) * Math.cos(rad(30 * i)), (R - 8) * Math.sin(rad(30 * i)), O.aro, 1.2);
      s += disco(0, 0, 7, O.metal, O.llanta) + poli([[o.r * g.k - 7, -12], [o.r * g.k + 7, -12], [o.r * g.k + 7, 12], [o.r * g.k - 7, 12]], { relleno: O.sol, trazo: O.llanta });
      return grupo(x, y, o.t, s);
    },
  };

  // ---------- «En el mundo» ----------
  // Cada dibujo devuelve { h, s, t }: alto, trazos y textos [x, y, texto, opciones].
  const punta = (x1, y1, x2, y2, color, w) => T.flecha(x1, y1, x2, y2, { color, grosor: w || 3 });
  const arco = (cx, cy, r, a, b, color) => { const ps = []; for (let i = 0; i <= 40; i++) { const u = rad(a + (b - a) * i / 40); ps.push([cx + r * Math.cos(u), cy - r * Math.sin(u)]); } return `<path d="M${ps.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}" fill="none" stroke="${T.color(color)}" stroke-width="3" stroke-linecap="round"/>`; };
  // Un cuarto visto desde arriba (metros) con dos muebles; el láser del robot choca con lo primero que encuentra.
  const CUARTO = { esc: 58, ox: 26, oy: 214, robot: [1.9, 1.2], muros: [[[0, 0], [4.6, 0]], [[4.6, 0], [4.6, 3.3]], [[4.6, 3.3], [0, 3.3]], [[0, 3.3], [0, 0]]],
    muebles: [[[0, 2.3], [1.3, 2.3], [1.3, 3.3], [0, 3.3]], [[3.6, 0], [4.6, 0], [4.6, 1.1], [3.6, 1.1]]] };
  function alcance(ang) {
    const [x, y] = CUARTO.robot, ux = Math.cos(rad(ang)), uy = Math.sin(rad(ang)); let m = Infinity;
    const lados = CUARTO.muros.concat(CUARTO.muebles.flatMap(q => q.map((p, i) => [p, q[(i + 1) % q.length]])));
    for (const [a, b] of lados) {
      const ex = b[0] - a[0], ey = b[1] - a[1], D = ux * ey - uy * ex; if (Math.abs(D) < 1e-12) continue;
      const u = ((a[0] - x) * ey - (a[1] - y) * ex) / D, w = ((a[0] - x) * uy - (a[1] - y) * ux) / D;
      if (u > 1e-9 && w >= -1e-9 && w <= 1 + 1e-9) m = Math.min(m, u);
    }
    return m;
  }
  const MUNDOS = {
    robot(d) {
      const { esc, ox, oy, robot } = CUARTO, X = x => ox + x * esc, Y = y => oy - y * esc; let s = poli([[X(0), Y(0)], [X(4.6), Y(0)], [X(4.6), Y(3.3)], [X(0), Y(3.3)]], { relleno: O.piso, trazo: O.llanta, w: 5 });
      for (const q of CUARTO.muebles) s += poli(q.map(p => [X(p[0]), Y(p[1])]), { relleno: O.mueble, trazo: O.pared });
      const [rx, ry] = robot, fin = a => [X(rx + alcance(a) * Math.cos(rad(a))), Y(ry + alcance(a) * Math.sin(rad(a)))];
      for (let a = 0; a < 360; a += 15) { const p = fin(a); s += raya(X(rx), Y(ry), p[0], p[1], O.cable, 0.7) + disco(p[0], p[1], 2.6, O.llanta); }
      const p = fin(d.ang); s += raya(X(rx), Y(ry), X(rx) + 78, Y(ry), 'currentColor', 1.5) + T.linea(X(rx), Y(ry), p[0], p[1], { color: 'o', grosor: 3 }) + arco(X(rx), Y(ry), 38, 0, d.ang, 'h') + disco(p[0], p[1], 5, 'var(--c-f)');
      s += disco(X(rx), Y(ry), 15, O.dron, O.llanta) + disco(X(rx), Y(ry), 6, O.metal, O.llanta);
      return { h: 236, s, t: [[p[0] + 9, p[1] + 58, `r = ${f(Math.round(alcance(d.ang) * 100) / 100)} m`, { color: 'o' }], [X(rx) + 46, Y(ry) - 12, `θ = ${f(d.ang)}°`, { color: 'h' }]] };
    },
    // El plano de los colores: a hacia el rojo, b hacia el amarillo. Las muestras son manchas del color que nombran.
    tono(d) {
      const cx = 160, cy = 122, R = 84, tinte = [['#c76b6b', 0], ['#cf8d55', 45], ['#c9b04a', 90], ['#8fa04e', 135], ['#5f9a7a', 180], ['#5a97a8', 225], ['#6680b8', 270], ['#a072a8', 315]]; let s = '';
      for (const [c, a] of tinte) { const ps = []; for (let i = 0; i <= 15; i++) { const u = rad(a - 22.5 + 3 * i); ps.push([cx + R * Math.cos(u), cy - R * Math.sin(u)]); } for (let i = 15; i >= 0; i--) { const u = rad(a - 22.5 + 3 * i); ps.push([cx + 0.72 * R * Math.cos(u), cy - 0.72 * R * Math.sin(u)]); } s += poli(ps, { relleno: c, op: 0.75 }); }
      s += T.flecha(cx - R - 6, cy, cx + R + 14, cy, {}) + T.flecha(cx, cy + R + 6, cx, cy - R - 14, {});
      const q = rad(d.ang), x = cx + 0.72 * R * Math.cos(q), y = cy - 0.72 * R * Math.sin(q);
      s += punta(cx, cy, x, y, 'o') + arco(cx, cy, 24, 0, d.ang, 'h');
      // Una naranja: la fruta que da el color de la flecha.
      const nx = cx + (R + 24) * Math.cos(q), ny = cy - (R + 24) * Math.sin(q); s += disco(nx, ny, 15, '#dd9148', O.pared) + poli([[nx, ny - 14], [nx + 9, ny - 23], [nx + 14, ny - 15]], { relleno: O.cerro });
      return { h: 244, s, t: [[cx + R + 18, cy + 18, 'rojo', { ancla: 'start' }], [cx - R - 12, cy + 5, 'verde', { ancla: 'end' }], [cx + 10, 16, 'amarillo', { ancla: 'start' }], [cx, 236, 'azul', { ancla: 'middle' }], [cx + 29, cy - 9, `${f(d.ang)}°`, { color: 'h' }], [cx + R + 14, cy - 10, 'a', { ancla: 'start', color: 'i' }], [cx - 10, 26, 'b', { ancla: 'end', color: 'i' }]] };
    },
    // La misma foto en la pantalla: torcida y, después, derecha y más grande.
    foto(d) {
      const cel = (x, s) => poli([[x, 20], [x + 116, 20], [x + 116, 176], [x, 176]], { relleno: O.llanta, trazo: O.cable, w: 3 }) + poli([[x + 6, 30], [x + 110, 30], [x + 110, 166], [x + 6, 166]], { relleno: O.nieve }) + s;
      const uno = grupo(47, 128, -d.giro, foto(70)), dos = grupo(200, 126, 0, foto(70 * d.escala));
      return { h: 208, s: cel(24, uno) + cel(180, dos) + T.linea(38, 128, 126, 128, { grosor: 1.5, discontinua: true }) + punta(144, 98, 174, 98, undefined, 2), t: [[82, 198, 'antes', { ancla: 'middle' }], [238, 198, 'después', { ancla: 'middle' }]] };
    },
    // Motor de pasos visto de frente: el disco tiene una raya por cada diez pasos y la aguja marca cuánto giró.
    motor(d) {
      const cx = 108, cy = 112, R = 80, q = d.paso * d.n; let s = poli([[14, 18], [202, 18], [202, 206], [14, 206]], { relleno: O.metal, trazo: O.cable, w: 2.5 });
      for (const [x, y] of [[28, 32], [188, 32], [28, 192], [188, 192]]) s += disco(x, y, 6, O.llanta);
      s += disco(cx, cy, R, O.nieve, O.cable); for (let k = 0; k < 20; k++) { const u = rad(18 * k); s += raya(cx + (R - 9) * Math.cos(u), cy - (R - 9) * Math.sin(u), cx + R * Math.cos(u), cy - R * Math.sin(u), O.llanta, 1.5); }
      s += raya(cx, cy, cx + R, cy, 'currentColor', 1.5) + arco(cx, cy, 34, 0, q, 'h') + punta(cx, cy, cx + (R - 6) * Math.cos(rad(q)), cy - (R - 6) * Math.sin(rad(q)), 'o', 4) + disco(cx, cy, 9, O.llanta);
      return { h: 224, s, t: [[214, 74, `${f(d.n)} pasos`, { ancla: 'start' }], [214, 98, `de ${f(d.paso)}°`, { ancla: 'start', color: 'h' }], [214, 134, 'giro:', { ancla: 'start' }], [214, 156, `${f(q)}°`, { ancla: 'start', color: 'h' }]] };
    },
    // El helicóptero de Marte visto desde arriba: cuerpo, panel solar y un juego de palas.
    helicoptero(d) {
      const cx = 160, cy = 118, R = 92, u = d.ang; let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5" stroke-opacity="0.7"/>` + raya(cx, cy, cx + R + 16, cy, 'currentColor', 1.5);
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) s += raya(cx, cy, cx + 48 * a, cy + 48 * b, O.cable, 3) + disco(cx + 48 * a, cy + 48 * b, 3.5, O.cable);
      s += poli([[cx - 17, cy - 17], [cx + 17, cy - 17], [cx + 17, cy + 17], [cx - 17, cy + 17]], { relleno: O.mueble, trazo: O.cable });
      s += grupo(cx, cy, u, poli([[6, -3], [30, -8], [R, -4], [R, 3], [6, 4]], { relleno: O.dron }) + poli([[-6, 3], [-30, 8], [-R, 4], [-R, -3], [-6, -4]], { relleno: O.dron })) + poli([[cx - 10, cy - 13], [cx + 10, cy - 13], [cx + 10, cy + 13], [cx - 10, cy + 13]], { relleno: O.helice, trazo: O.llanta });
      s += arco(cx, cy, 34, 0, u, 'h') + disco(cx + R * Math.cos(rad(u)), cy - R * Math.sin(rad(u)), 5, 'var(--c-f)');
      const p = [cx + R * Math.cos(rad(u)), cy - R * Math.sin(rad(u))];
      return { h: 226, s, t: [[p[0] - 18, p[1] - 14, 'punta de la pala', { ancla: 'start', color: 'f' }], [cx + 39, cy - 13, 'θ', { ancla: 'start', color: 'h' }], [cx + R - 14, cy + 20, d.radio, { ancla: 'end', color: 'o' }]] };
    },
  };

  const cajaDe = ([x, y, t, o = {}], h) => { const w = T.ancho(t, 14, 700), a = o.ancla || 'start', xx = T.encajar(x, t, a, { tam: 14, peso: 700, min: 2, max: W - 2 }), x0 = a === 'middle' ? xx - w / 2 : a === 'end' ? xx - w : xx; return { t, x0, x1: x0 + w, y0: y - 11, y1: y + 3, h }; };
  const cajas = d => { const m = MUNDOS[d.mundo](d); return m.t.map(q => cajaDe(q, m.h)); };
  function dibujar(d, estado = {}) {
    if (d.mundo) {
      const m = MUNDOS[d.mundo](d);
      return T.svg(W, m.h, `<g data-prueba="1">${m.s}</g>${m.t.map(([x, y, t, o = {}]) => T.rotulo(x, y, t, { tam: 14, peso: 700, ancla: o.ancla, color: o.color })).join('')}`, { alt: alt(d) });
    }
    const svg = TP.dibujar(d, estado), o = d.objeto;
    if (!o) return svg;
    const corte = Math.max(0, estado.corte || 0);
    if ((o.desde || 0) > corte || o.hasta < corte) return svg;
    // El objeto va detrás de todo: justo después de la etiqueta <svg …>.
    const i = svg.indexOf('>') + 1;
    return `${svg.slice(0, i)}<g data-prueba="1" data-objeto="${o.tipo}" class="kit-objeto">${OBJETOS[o.tipo](o, TP.geometria(d))}</g>${svg.slice(i)}`;
  }
  const alt = d => (d.mundo ? d.alt || 'Dibujo de «En el mundo»' : TP.alt(d));

  return { id: 'trig-polares', dibujar, alt, geometria: TP.geometria, enPx: TP.enPx, delPx: TP.delPx, anguloDe: TP.anguloDe, cajas, alcance, OBJETOS: Object.keys(OBJETOS), MUNDOS: Object.keys(MUNDOS) };
});
