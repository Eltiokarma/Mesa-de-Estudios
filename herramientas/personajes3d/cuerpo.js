/* Lo que comparten los ocho: articulaciones, ojos, cejas, boca, brazos y piernas. Cada archivo de elenco/ dice en qué se aparta. */
'use strict';
const F = require('./forma.js'), P = require('../../nucleo/personaje.js');
const { pieza, grupo, capsula, elipsoide, esfera, tubo, curva, gira, funde, calco, espejo, ladrillo, libre } = F;
const G = Math.PI / 180, dos = f => ['I', 'D'].flatMap(l => f(l, l === 'I' ? -1 : 1)), hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
const TINTA = '231d2e';

/** Articulaciones a partir de pocas medidas. Lado D (x positiva); el I es su espejo. */
function articulaciones(m) {
  const J = { raiz: [0, 0, 0], cadera: [0, m.cadera, 0], pecho: [0, m.cintura, 0], cabeza: [0, m.cuello, m.cuelloZ || 0], quijada: m.quijada || [0, m.cuello + .1, .06] };
  const d = { mus: [m.ingle, m.cadera - .02, 0], can: [m.ingle * 1.02, (m.cadera - .02 + m.tobillo) / 2, .014], pie: [m.pie || m.ingle * 1.05, m.tobillo, 0], bra: m.hombro, ant: m.codo, man: m.mano, ded: m.dedo, ore: m.oreja, or2: m.oreja2 || m.oreja.map((v, i) => v + (i === 1 ? .08 : 0)), cej: m.ceja, ojo: m.ojo.c, pup: m.ojo.c, sup: m.ojo.c, inf: m.ojo.c };
  for (const [k, p] of Object.entries(d)) { J[k + 'D'] = p.slice(); J[k + 'I'] = [-p[0], p[1], p[2]]; }
  J.col1 = m.cola[0]; J.col2 = m.cola[1]; J.col3 = m.cola[2]; J.tel1 = m.tela ? m.tela[0] : J.pecho; J.tel2 = m.tela ? m.tela[1] : J.pecho; return J;
}

/* Ojos: un casquete sobre una bola. Todo se hace en una esfera de radio 1 y se lleva a su sitio; los párpados giran sobre esa bola. */
function ojos(m, col, fino) {
  const o = m.ojo, out = [], n = [18, 12, 8, 5][fino], E = s => { const g = P.giro(-o.g[0] * G, o.g[1] * s * G, 0), c = [o.c[0] * s, o.c[1], o.c[2]]; return { p: q => { const e = q.map((v, i) => v * o.r[i]); return [0, 1, 2].map(i => g[4 * i] * e[0] + g[4 * i + 1] * e[1] + g[4 * i + 2] * e[2] + c[i]); }, n: q => { const e = q.map((v, i) => v / o.r[i]), l = Math.hypot(...e) || 1; return [0, 1, 2].map(i => (g[4 * i] * e[0] + g[4 * i + 1] * e[1] + g[4 * i + 2] * e[2]) / l); } }; };
  // Casquete alrededor de +z (o de +y): desde el centro hasta `a` grados.
  const casco = (r, a, an, al, eje) => { const V = [], T = []; V.push([0, 0, r]); for (let i = 1; i <= an; i++) for (let j = 0; j < al; j++) { const t = a * G * i / an, f = 2 * Math.PI * j / al; V.push([r * Math.sin(t) * Math.cos(f), r * Math.sin(t) * Math.sin(f), r * Math.cos(t)]); } const q = (i, j) => (i ? 1 + (i - 1) * al + (j + al) % al : 0); for (let i = 0; i < an; i++) for (let j = 0; j < al; j++) { if (!i) T.push([0, q(1, j), q(1, j + 1)]); else T.push([q(i, j), q(i + 1, j), q(i + 1, j + 1)], [q(i, j), q(i + 1, j + 1), q(i, j + 1)]); } return { V: eje ? V.map(v => [v[0], v[2] * eje, -v[1] * eje]) : V, T }; };
  const pon = (q, hueso, color, brillo, s, l) => { const e = E(s); out.push({ V: q.V.map(e.p), N: q.V.map(v => e.n(v.map(x => x / Math.hypot(...v)))), T: q.T, hueso: hueso + l, color, brillo }); };
  dos((l, s) => {
    pon(casco(1, 100, fino > 2 ? 1 : fino > 1 ? 2 : 4, n), 'ojo', col.blanco, 0, s, l); if (col.iris && fino < 3) pon(casco(1.025, o.iris || 46, 2, n), 'pup', col.iris, 0, s, l); pon(casco(fino > 2 ? 1.12 : 1.05, (o.pupila || 32) * (fino > 2 ? 1.2 : 1), fino > 2 ? 1 : 2, n), 'pup', col.pupila || TINTA, 0, s, l);
    if (fino < 2) { const b = casco(1.075, 9, 1, 6); const g = P.giro(-17 * G, 15 * G, 0); b.V = b.V.map(v => P.punto(g, v)); pon(b, 'pup', 'fffaf0', 0, s, l); }
    if (fino < 2) for (const [h, d] of [['sup', 1], ['inf', -1]]) { const dm = casco(1.13, 90, fino ? 3 : 5, n, d); pon(dm, h, col.parpado, 0, s, l); 
      // El filo del párpado: cerrado es la línea del ojo dormido.
      const V = [], T = [], k = n; for (let j = 0; j < k; j++) { const f = 2 * Math.PI * j / k; for (const [r, y] of [[1.13, 0], [1.165, -d * .035], [1.1, -d * .075]]) V.push([r * Math.cos(f), y, r * Math.sin(f)]); } for (let j = 0; j < k; j++) for (let i = 0; i < 2; i++) { const a = 3 * j + i, b = 3 * ((j + 1) % k) + i; T.push(...(d > 0 ? [[a, b + 1, b], [a, a + 1, b + 1]] : [[a, b, b + 1], [a, b + 1, a + 1]])); } pon({ V, T }, h, d > 0 ? (col.filo || TINTA) : col.parpado, 0, s, l); }
    return [];
  });
  return out;
}
// La franja de la boca: sus puntos los calcula nucleo/personaje.js en cada cuadro.
function boca(col) { const n = P.BOCA.labio, m = P.BOCA.lengua, T = [], t = (a, k) => { for (let i = 0; i < k - 1; i++) { const q = a + 2 * i; T.push([q, q + 1, q + 3], [q, q + 3, q + 2]); } }; t(0, n); const A = T.length; t(2 * n, m); return { T, A, n: 2 * n, m: 2 * m, colores: [col.boca || '3a1626', col.lengua || 'd9788a'] }; }

const manga = (m, l, s, r0, r1, k = .03) => { const q = p => [p[0] * s, p[1], p[2]], a = q(m.hombro), b = q(m.codo), c = q(m.mano), cor = c.map((v, i) => v + (b[i] - v) * .16); return [pieza('bra' + l, capsula(a, b, r0, (r0 + r1) / 2), k), pieza('ant' + l, capsula(b, cor, (r0 + r1) / 2, r1), .02)]; };
/** Cuánto se reparten los huesos en una prenda: mucho en el hombro, casi nada más abajo. Así, al levantar el brazo no se va el costado. */
const axila = m => (x, y, z) => { const t = Math.max(0, Math.min(1, (Math.hypot(Math.abs(x) - m.hombro[0], y - m.hombro[1], z - m.hombro[2]) - .05) / .09)); return .02 + (.005 - .02) * t * t * (3 - 2 * t); };
/** El tronco de una pieza: abajo sigue a la cadera y arriba al pecho, y se dobla en la cintura sin costura. */
const tronco = (m, f, k = 0) => pieza((x, y) => { const a = 1 / (1 + Math.exp((m.cintura - y) / .028)); return { cadera: 1 - a, pecho: a }; }, f, k);
/** Mano de cuatro piezas: palma, tres dedos juntos, pulgar e índice, que se estira al señalar. */
function mano(m, l, s, r, color, op = {}) {
  const w = [m.mano[0] * s, m.mano[1], m.mano[2]], d = F.normal ? [m.mano[0] - m.codo[0], m.mano[1] - m.codo[1], m.mano[2] - m.codo[2]] : 0, L = Math.hypot(...d), u = [d[0] / L * s, d[1] / L, d[2] / L], ad = [0, 0, 1], af = [u[1] * ad[2] - u[2] * ad[1], u[2] * ad[0] - u[0] * ad[2], u[0] * ad[1] - u[1] * ad[0]].map(v => v * s), en = (a, b, c) => w.map((v, i) => v + u[i] * a * r + ad[i] * b * r + af[i] * c * r);
  const largo = op.largo || 1;
  return grupo({ n: 'mano' + l, color, peso: op.peso || 1.6, blando: .008, piezas: [pieza('man' + l, elipsoide(en(.62, 0, 0), [r * .8, r * .98, r * .95]), 0), pieza('man' + l, capsula(en(1.05, -.42, .05), en(1.62 * largo, -.5, 0), r * .42, r * .39), r * .5), pieza('man' + l, capsula(en(1.1, .02, .05), en(1.78 * largo, .0, 0), r * .43, r * .4), r * .4), pieza('ded' + l, capsula(en(1.0, .45, .05), en(2.35 * largo, .5, 0), r * .37, r * .33), r * .3), pieza('man' + l, capsula(en(.45, .55, -.2), en(.95, 1.12, -.35), r * .34, r * .28), r * .35)] });
}
/** Ala que hace de mano: tres plumas anchas; la de adelante es el índice. */
function ala(m, l, s, r, color, op = {}) {
  const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), u = [d[0] / L * s, d[1] / L, d[2] / L], w = [m.mano[0] * s, m.mano[1], m.mano[2]], en = (a, b) => w.map((v, i) => v + u[i] * a * r + (i === 2 ? b * r : 0)), chata = f => { const x0 = w[0] + u[0] * r; void x0; return f; };
  return grupo({ n: 'mano' + l, color, peso: 1.6, blando: .008, piezas: [pieza('man' + l, capsula(en(-.4, 0), en(.7, 0), r * .62, r * .72), 0), ...[[.62, 2.3, 'ded'], [-.05, 2.5, 'man'], [-.7, 2.05, 'man']].map(([b, a, h]) => pieza(h + l, chata(capsula(en(.5, b * .55), en(a, b * 1.25), r * .42, r * .16)), r * .3))] });
}
/** Pata de ave: caña delgada y tres dedos. */
function pata(m, l, s, r, color, op = {}) {
  const J = m.J, a = J['mus' + l], b = J['can' + l], c = J['pie' + l], L = op.largo || .1;
  return [grupo({ n: 'pierna' + l, color, blando: .02, piezas: [pieza('mus' + l, capsula(a, b, op.muslo || r * 1.5, r * 1.1), 0), pieza('can' + l, capsula(b, c, r * 1.1, r), .02)] }),
    grupo({ n: 'pie' + l, color, peso: 1.3, recorte: libre((x, y) => .004 - y), filo: .008, piezas: [pieza('pie' + l, capsula([c[0], .028, 0], [c[0], .05, 0], r * 1.25, r), 0), ...[-.42, 0, .42].map(g => pieza('pie' + l, capsula([c[0], .024, 0], [c[0] + Math.sin(g) * L, .02, Math.cos(g) * L], r * 1.05, r * .8), .015)), pieza('pie' + l, capsula([c[0], .024, 0], [c[0], .02, -.05], r, r * .7), .015)] })];
}
const dedoDe = m => { const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), r = m.rMano; return m.mano.map((v, i) => v + d[i] / L * r + (i === 2 ? .45 * r : 0)); };
/** Pierna y pie con la planta plana. `media`: color del pie. */
function pierna(m, l, s, r0, r1, color, pie, op = {}) {
  const J = m.J, a = J['mus' + l], b = J['can' + l], c = J['pie' + l], [pw, ph, pl] = op.pie || [.052, .038, .085], z = op.z === undefined ? .035 : op.z;
  return [grupo({ n: 'pierna' + l, color, blando: .02, piezas: [pieza('mus' + l, capsula(a, b, r0, (r0 + r1) / 2), 0), pieza('can' + l, capsula(b, c, (r0 + r1) / 2, r1), .02)] }),
    grupo({ n: 'pie' + l, color: pie, peso: 1.2, recorte: F.libre((x, y) => .004 - y), filo: .012, piezas: [pieza('pie' + l, elipsoide([c[0], ph * .72, z], [pw, ph * 1.25, pl]), 0), pieza('pie' + l, esfera([c[0], ph * 1.1, z - pl * .5], pw * .82), .03)] })];
}
const puno = (m, l, s, r, color, a = -.04, b = -.012) => { const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), q = t => [0, 1, 2].map(i => (m.mano[i] + d[i] / L * t) * (i ? 1 : s)); return grupo({ n: 'puno' + l, color, piezas: [pieza('ant' + l, capsula(q(a), q(b), r, r * .97))] }); };
/** Oreja en punta, delgada: un cono aplastado. */
const punta = (b, e, r, f = 2.3) => { const c = capsula(b, e, r, .008), z0 = (b[2] + e[2]) / 2; return { bb: c.bb, d: (x, y, z) => c.d(x, y, z0 + (z - z0) * f) / f * 1.35 }; };
/** Una ceja pegada a la piel: cada punto busca la superficie desde adelante. */
const ceja = (m, l, s, piel, color, g = .0085, largo = .032, arco = .006) => { const c = [m.ceja[0] * s, m.ceja[1]], P = [-1, -.6, -.2, .2, .6, 1].map(t => { const x = c[0] + t * largo, y = c[1] - t * t * arco; let z = .32; for (let i = 0; i < 60; i++) { const d = piel.d(x, y, z); if (d < .0008) break; z -= Math.max(d * .8, .0004); } return [x, y, z + g * .25, g * (1 - .4 * t * t)]; }); return grupo({ n: 'ceja' + l, color, peso: 3, sinSombra: true, paso: .005, piezas: [pieza('cej' + l, tubo(curva(P, 3)), 0)] }); };
/** Bigotes y otras tiras planas: dos triángulos por tramo, vistas de los dos lados. */
const tira = (puntos, ancho, hueso, color) => { const V = [], T = [], n = puntos.length; puntos.forEach((p, i) => { const w = ancho * (1 - i / (n - 1) * .8) / 2; V.push([p[0], p[1] + w, p[2]], [p[0], p[1] - w, p[2]]); }); for (let i = 0; i < n - 1; i++) { const a = 2 * i; T.push([a, a + 1, a + 3], [a, a + 3, a + 2], [a, a + 3, a + 1], [a, a + 2, a + 3]); } return { V, N: V.map(() => [0, .3, .95]), T, hueso, color, brillo: 0 }; };
module.exports = Object.assign({ articulaciones, ojos, boca, manga, axila, tronco, mano, ala, pata, dedoDe, pierna, ceja, puno, punta, tira, dos, hex, TINTA, G }, F);
