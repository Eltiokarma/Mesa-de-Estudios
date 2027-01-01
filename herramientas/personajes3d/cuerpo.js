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
  const o = m.ojo, out = [], mas = o.fino && !fino ? o.fino : 0, n = mas || [18, 12, 8, 5][fino], E = s => { const g = P.giro(-o.g[0] * G, o.g[1] * s * G, 0), c = [o.c[0] * s, o.c[1], o.c[2]]; return { p: q => { const e = q.map((v, i) => v * o.r[i]); return [0, 1, 2].map(i => g[4 * i] * e[0] + g[4 * i + 1] * e[1] + g[4 * i + 2] * e[2] + c[i]); }, n: q => { const e = q.map((v, i) => v / o.r[i]), l = Math.hypot(...e) || 1; return [0, 1, 2].map(i => (g[4 * i] * e[0] + g[4 * i + 1] * e[1] + g[4 * i + 2] * e[2]) / l); } }; };
  // `m.ojo.fino` da más lados a los ojos de cerca (piel lisa y ojos grandes: Kaira).
  // Casquete alrededor de +z (o de +y): desde el centro hasta `a` grados.
  const casco = (r, a, an, al, eje) => { const V = [], T = []; V.push([0, 0, r]); for (let i = 1; i <= an; i++) for (let j = 0; j < al; j++) { const t = a * G * i / an, f = 2 * Math.PI * j / al; V.push([r * Math.sin(t) * Math.cos(f), r * Math.sin(t) * Math.sin(f), r * Math.cos(t)]); } const q = (i, j) => (i ? 1 + (i - 1) * al + (j + al) % al : 0); for (let i = 0; i < an; i++) for (let j = 0; j < al; j++) { if (!i) T.push([0, q(1, j), q(1, j + 1)]); else T.push([q(i, j), q(i + 1, j), q(i + 1, j + 1)], [q(i, j), q(i + 1, j + 1), q(i, j + 1)]); } return { V: eje ? V.map(v => [v[0], v[2] * eje, -v[1] * eje]) : V, T }; };
  const pon = (q, hueso, color, brillo, s, l) => { const e = E(s); out.push({ V: q.V.map(e.p), N: q.V.map(v => e.n(v.map(x => x / Math.hypot(...v)))), T: q.T, hueso: hueso + l, color, brillo }); };
  dos((l, s) => {
    pon(casco(1, 100, fino > 2 ? 1 : fino > 1 ? 2 : mas ? 7 : 4, n), 'ojo', col.blanco, 0, s, l); if (col.iris && fino < 3) pon(casco(1.025, o.iris || 46, mas ? 4 : 2, n), 'pup', col.iris, 0, s, l); pon(casco(fino > 2 ? 1.12 : 1.05, (o.pupila || 32) * (fino > 2 ? 1.2 : 1), fino > 2 ? 1 : mas ? 3 : 2, n), 'pup', col.pupila || TINTA, 0, s, l);
    if (fino < 2) for (const [a, x, y] of fino ? [[10.5, -16, -14]] : [[10.5, -16, -14], [5, 15, 13]]) { const b = casco(1.078, a, 1, fino ? 6 : mas ? 14 : 8), g = P.giro(x * G, y * G, 0); b.V = b.V.map(v => P.punto(g, v)); pon(b, 'pup', 'fffaf0', 0, s, l); }
    if (fino < 2) for (const [h, d] of [['sup', 1], ['inf', -1]]) { const dm = casco(1.13, 90, fino ? 3 : 5, n, d); pon(dm, h, col.parpado, 0, s, l); 
      // El filo del párpado: cerrado es la línea del ojo dormido.
      const V = [], T = [], k = n; for (let j = 0; j < k; j++) { const f = 2 * Math.PI * j / k; for (const [r, y] of (d > 0 ? [[1.13, .02], [1.185, -.05], [1.09, -.13]] : [[1.13, 0], [1.15, .03], [1.1, .07]])) { const w = Math.max(0, Math.min(1, (Math.sin(f) - .55) / .35)), q = 1.09 + (r - 1.09) * w; V.push([q * Math.cos(f), y, q * Math.sin(f)]); } /* hacia los costados se mete bajo el párpado */ } for (let j = 0; j < k; j++) for (let i = 0; i < 2; i++) { const a = 3 * j + i, b = 3 * ((j + 1) % k) + i; T.push(...(d > 0 ? [[a, b + 1, b], [a, a + 1, b + 1]] : [[a, b, b + 1], [a, b + 1, a + 1]])); } pon({ V, T }, h, d > 0 ? (col.filo || TINTA) : col.parpado, 0, s, l); }
    return [];
  });
  return out;
}
// La franja de la boca: sus puntos los calcula nucleo/personaje.js en cada cuadro.
function boca(col) { const n = P.BOCA.labio, m = P.BOCA.lengua, T = [], t = (a, k) => { for (let i = 0; i < k - 1; i++) { const q = a + 2 * i; T.push([q, q + 1, q + 3], [q, q + 3, q + 2]); } }; t(0, n); const A = T.length; t(2 * n, m); return { T, A, n: 2 * n, m: 2 * m, colores: [col.boca || '3a1626', col.lengua || 'd9788a'] }; }

/** Un color que se vuelve otro según f(x, y, z), de 0 a 1. En siete escalones: el vértice los funde. */
const tono = (a, b, f) => { const A = hex(a), B = hex(b); return (x, y, z, n) => { const t = Math.round(Math.max(0, Math.min(1, f(x, y, z, n))) * 7) / 7; return A.map((v, i) => Math.round(v + (B[i] - v) * t)); }; };
const enBrazo = (m, s) => { const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d); return t => [0, 1, 2].map(i => (m.mano[i] + d[i] / L * t) * (i ? 1 : s)); };      // punto del antebrazo a `t` metros de la muñeca
/** Un brazo entero: manga aparte del tronco, para que al levantarlo no estire el costado, con la tela juntada sobre el puño. */
function brazo(m, l, s, o) {
  const q = p => [p[0] * s, p[1], p[2]], a = q(m.hombro), b = q(m.codo), w = enBrazo(m, s), [r0, r1, r2] = o.r, br = o.brillo === undefined ? 1.6 : o.brillo, fin = o.fin === undefined ? -.05 : o.fin;
  const out = [grupo({ n: 'manga' + l, color: o.color, brillo: br, brazo: l, blando: .012, peso: o.peso || 1, marcas: o.marcas ? o.marcas(s) : [], piezas: [pieza('bra' + l, capsula(a, b, r0, r1), 0), pieza('ant' + l, capsula(b, w(fin), r1, r2 * .97), .03), ...(o.junta === 0 ? [] : [pieza('ant' + l, esfera(w(fin + .004), r2 * (o.junta || 1.08)), .03)])] })];
  if (o.vuelta) out.push(grupo({ n: 'puno' + l, color: o.puno, brillo: br, brazo: l, piezas: [pieza('ant' + l, capsula(w(fin - .012), w(fin + .014), r2 * 1.12, r2 * 1.08), 0)] }), grupo({ n: 'antebrazo' + l, color: o.piel, brillo: 1.5, brazo: l, piezas: [pieza('ant' + l, capsula(w(fin - .02), w(-.004), o.rp, o.rp * .84), 0)] }));
  else if (o.puno) out.push(grupo({ n: 'puno' + l, color: o.puno, brillo: br, brazo: l, piezas: [pieza('ant' + l, capsula(w(fin + .018), w(-.006), o.rp || r2 * .86, (o.rp || r2 * .86) * .97), 0)] }));
  return out;
}
/** Una raya fina de `h` a cada lado de f = 0: se pinta todo lo de un lado y se devuelve la base más allá. Dos cortes limpios, aunque la raya sea más delgada que la malla. */
const raya = (f, h, color, base, o = {}) => [Object.assign({ color, d: (x, y, z) => f(x, y, z) - h }, o), Object.assign({}, o, { color: base, d: (x, y, z) => f(x, y, z) + h })].map(q => (o.solo ? Object.assign({}, q, { d: (x, y, z) => Math.max(q.d(x, y, z), o.solo(x, y, z)) }) : q));
/** Un perfil girado sin aristas: la curva pasa por los mismos puntos, redonda. */
const tornoLiso = (perfil, ...r) => F.torno(curva(perfil, 4), ...r);
/** Brazo de piel a la vista: el brazo y su mano en una sola malla, sin escalón en la muñeca. Cada dedo sigue a su hueso. */
const conMano = (br, ma, k = .024) => { const c = ma.piezas[0].f.bb.map(b => b.slice()), q = [0, 1, 2].map(i => (c[0][i] + c[1][i]) / 2); return grupo(Object.assign({}, br, { paso: .0074, peso: 1.5, blando: (x, y, z) => .007 + .009 * Math.max(0, Math.min(1, (Math.hypot(x - q[0], y - q[1], z - q[2]) - .05) / .05)), piezas: [...br.piezas, ...ma.piezas.map((p, i) => (i ? p : Object.assign({}, p, { k })))] })); };
/** Cuánto se reparten los huesos en una prenda: mucho en el hombro, casi nada más abajo. Así, al levantar el brazo no se va el costado. */
const axila = m => (x, y, z) => { const t = Math.max(0, Math.min(1, (Math.hypot(Math.abs(x) - m.hombro[0], y - m.hombro[1], z - m.hombro[2]) - .05) / .09)); return .02 + (.005 - .02) * t * t * (3 - 2 * t); };
/** El tronco de una pieza: abajo sigue a la cadera y arriba al pecho, y se dobla en la cintura sin costura. */
const tronco = (m, f, k = 0) => pieza((x, y) => { const a = 1 / (1 + Math.exp((m.cintura - y) / .028)); return { cadera: 1 - a, pecho: a }; }, f, k);
/** Una banda alrededor del antebrazo, a `t` metros de la muñeca: R su radio, h su medio ancho, r cuánto se redondea. */
const banda = (c, u, R, h, r) => { const k = R + r + .004; return { bb: [c.map(v => v - k), c.map(v => v + k)], d: (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], a = p[0] * u[0] + p[1] * u[1] + p[2] * u[2], q = Math.sqrt(Math.max(0, p[0] ** 2 + p[1] ** 2 + p[2] ** 2 - a * a)), A = q - R + r, B = Math.abs(a) - h + r; return Math.hypot(Math.max(A, 0), Math.max(B, 0)) + Math.min(0, Math.max(A, B)) - r; } }; };
/** El brazalete: de ahí sale la luz con que mueven la pizarra (docs/pizarra-viva.md). Va en su izquierda, la mano mágica. La piedra es la misma en los ocho; la pulsera es de cada uno.
    o: { r: radio del brazo ahí, t: metros desde la muñeca, h: medio ancho, color, brillo, borde, bandas: [[corrida, medio ancho]…], cuentas, piedra: su radio, engaste: color } → { grupos, sitio } */
const PIEDRA = 'ffc45c';
function brazalete(m, o) {
  const w = enBrazo(m, 1), t = o.t === undefined ? -.03 : o.t, a = w(t - .01), b = w(t + .01), L = Math.hypot(...b.map((v, i) => v - a[i])), u = b.map((v, i) => (v - a[i]) / L), c = w(t), R = o.r + .006, br = o.brillo === undefined ? .5 : o.brillo;
  // La piedra mira hacia afuera y adelante: así se ve con el brazo abajo y también con la mano en alto.
  const f = [.62, 0, .78], k = f[0] * u[0] + f[2] * u[2], n0 = f.map((v, i) => v - k * u[i]), l = Math.hypot(...n0), n = n0.map(v => v / l), v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], en = (g, q, z = 0) => c.map((x, i) => x + (n[i] * Math.cos(g) + v[i] * Math.sin(g)) * q + u[i] * z), g = [], comun = { brazo: 'D', peso: 4, lejos: 1.7, paso: .0042, blando: .004 };
  if (o.cuentas) g.push(grupo(Object.assign({ n: 'pulsera', color: o.color, brillo: br, piezas: Array.from({ length: o.cuentas }, (_, i) => pieza('antD', esfera(en((i + .5) * 2 * Math.PI / o.cuentas, R + .004), o.h))) }, comun)));
  else for (const [i, [z, h]] of (o.bandas || [[0, o.h]]).entries()) g.push(grupo(Object.assign({ n: 'pulsera' + i, color: o.color, brillo: br, marcas: o.borde ? [{ color: o.borde, brillo: br, cerca: true, d: (x, y, q) => h * .55 - Math.abs((x - c[0]) * u[0] + (y - c[1]) * u[1] + (q - c[2]) * u[2] - z) }] : [], piezas: [pieza('antD', banda(c.map((x, i) => x + u[i] * z), u, R + .005, h, .003))] }, comun)));
  const r = o.piedra || .016; if (o.engaste) g.push(grupo(Object.assign({ n: 'engaste', color: o.engaste, brillo: .55, piezas: [pieza('antD', esfera(en(0, R + .001), r * 1.22))] }, comun, { paso: .0034 }))); g.push(grupo(Object.assign({ n: 'piedra', color: PIEDRA, brillo: .9, sinSombra: true, piezas: [pieza('antD', esfera(en(0, R + r * .5), r))] }, comun, { paso: .0034 })));
  return { grupos: g, sitio: { c: c.map(x => +x.toFixed(4)), u: u.map(x => +x.toFixed(4)), p: en(0, R + r).map(x => +x.toFixed(4)), r: +(R + .008).toFixed(4) } };
}
/** El mismo brazalete en la otra muñeca, por si una lección mueve cosas con las dos manos. Nadie lo lleva todavía: se suma con `...C.enLaOtra(B).grupos`. */
const enLaOtra = B => ({ grupos: B.grupos.map(g => grupo(Object.assign({}, g, { n: g.n + 'I', brazo: 'I', marcas: (g.marcas || []).map(q => Object.assign({}, q, { d: (x, y, z) => q.d(-x, y, z) })), piezas: g.piezas.map(p => pieza('antI', espejo(p.f), p.k)) }))), sitio: Object.assign({}, B.sitio, { c: [-B.sitio.c[0], ...B.sitio.c.slice(1)], u: [-B.sitio.u[0], ...B.sitio.u.slice(1)], p: [-B.sitio.p[0], ...B.sitio.p.slice(1)] }) });
/** Mano: palma, dos dedos, el índice (que se estira al señalar) y el pulgar, con aire entre los dedos para que se lean de lejos. */
function mano(m, l, s, r, color, op = {}) {
  const w = [m.mano[0] * s, m.mano[1], m.mano[2]], d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), u = [d[0] / L * s, d[1] / L, d[2] / L], ad = [0, 0, 1], af = [u[1] * ad[2] - u[2] * ad[1], u[2] * ad[0] - u[0] * ad[2], u[0] * ad[1] - u[1] * ad[0]].map(v => v * s), en = (a, b, c) => w.map((v, i) => v + u[i] * a * r + ad[i] * b * r + af[i] * c * r);
  return grupo({ n: 'mano' + l, color, brillo: op.brillo === undefined ? 1.4 : op.brillo, brazo: l, peso: op.peso || 2.3, lejos: 1.7, paso: .0066, blando: .007, piezas: [pieza('man' + l, capsula(en(-.1, 0, 0), en(.35, 0, 0), r * .6, r * .7), 0), pieza('man' + l, elipsoide(en(.68, 0, 0), [r * .68, r * .82, r * .94]), r * .3),
    pieza('man' + l, capsula(en(1.1, -.56, .06), en(1.72, -.78, -.04), r * .31, r * .29), r * .24), pieza('man' + l, capsula(en(1.15, .0, .08), en(1.95, .0, -.02), r * .32, r * .3), r * .2), pieza('ded' + l, capsula(en(1.1, .55, .06), en(2.2, .76, .02), r * .32, r * .29), r * .2), pieza('man' + l, capsula(en(.42, .62, -.2), en(.98, 1.3, -.42), r * .33, r * .28), r * .3)] });
}
/** Ala que hace de mano: tres plumas anchas; la de adelante es el índice. */
function ala(m, l, s, r, color, op = {}) {
  const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), u = [d[0] / L * s, d[1] / L, d[2] / L], w = [m.mano[0] * s, m.mano[1], m.mano[2]], en = (a, b) => w.map((v, i) => v + u[i] * a * r + (i === 2 ? b * r : 0)), chata = f => { const x0 = w[0] + u[0] * r; void x0; return f; };
  return grupo({ n: 'mano' + l, color, brillo: op.brillo === undefined ? 1.3 : op.brillo, brazo: l, peso: 2.3, lejos: 1.7, paso: .0066, blando: .007, piezas: [pieza('man' + l, capsula(en(-.4, 0), en(.7, 0), r * .66, r * .8), 0), ...[[.74, 2.3, 'ded'], [-.04, 2.75, 'man'], [-.8, 2.2, 'man']].map(([b, a, h]) => pieza(h + l, chata(capsula(en(.5, b * .6), en(a, b * 1.3), r * .5, r * .24)), r * .16))] });
}
/** Pata de ave: caña delgada y tres dedos. */
function pata(m, l, s, r, color, op = {}) {
  const J = m.J, a = J['mus' + l], b = J['can' + l], c = J['pie' + l], L = op.largo || .1;
  return [grupo({ n: 'pierna' + l, color, blando: .02, piezas: [pieza('mus' + l, capsula(a, b, op.muslo || r * 1.5, r * 1.1), 0), pieza('can' + l, capsula(b, c, r * 1.1, r), .02)] }),
    grupo({ n: 'pie' + l, color, peso: 1.3, recorte: libre((x, y) => .004 - y), filo: .008, piezas: [pieza('pie' + l, capsula([c[0], .028, 0], [c[0], .05, 0], r * 1.25, r), 0), ...[-.42, 0, .42].map(g => pieza('pie' + l, capsula([c[0], .024, 0], [c[0] + Math.sin(g) * L, .02, Math.cos(g) * L], r * 1.05, r * .8), .015)), pieza('pie' + l, capsula([c[0], .024, 0], [c[0], .02, -.05], r, r * .7), .015)] })];
}
const dedoDe = m => { const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), r = m.rMano; return m.mano.map((v, i) => v + d[i] / L * r + (i === 2 ? .45 * r : 0)); };
/** Pierna y pie con la planta plana y tres dedos. Con `bota`: caña, tacón y suela de otro color. */
function pierna(m, l, s, r0, r1, color, pie, op = {}) {
  const J = m.J, a = J['mus' + l], b = J['can' + l], c = J['pie' + l], [pw, ph, pl] = op.pie || [.052, .038, .085], z = op.z === undefined ? .035 : op.z, B = op.bota, br = op.brillo === undefined ? 1.5 : op.brillo;
  const patas = B ? [pieza('pie' + l, elipsoide([c[0], ph * .8, z + pl * .12], [pw, ph * 1.3, pl]), 0), pieza('pie' + l, esfera([c[0], ph * .9, z - pl * .5], pw * .9), .03)]
    : [pieza('pie' + l, elipsoide([c[0], ph * .74, z], [pw * .96, ph * 1.2, pl * .92]), 0), pieza('pie' + l, esfera([c[0], ph * 1.0, z - pl * .52], pw * .8), .03), ...[-1, 0, 1].map(k => pieza('pie' + l, elipsoide([c[0] + k * pw * .62, ph * .58, z + pl * (k ? .7 : .82)], [pw * .42, ph * .74, pl * .34]), .008))];
  return [grupo({ n: 'pierna' + l, color, brillo: br, blando: .02, marcas: op.marcas ? op.marcas(s) : [], piezas: [pieza('mus' + l, capsula(a, b, r0, (r0 + r1) / 2), 0), pieza('can' + l, capsula(b, c, (r0 + r1) / 2, r1), .02)] }),
    grupo({ n: 'pie' + l, color: pie, brillo: B ? .12 : br, peso: 1.25, recorte: F.libre((x, y) => .004 - y), filo: .01, marcas: B ? [{ d: (x, y) => y - .021, color: B.suela, brillo: 0 }] : [], piezas: patas }), ...(B ? [grupo({ n: 'cana' + l, color: B.vuelta || pie, brillo: .12, recorte: F.libre((x, y) => .03 - y), piezas: [pieza('can' + l, capsula([c[0], ph + B.alto * .45, .002], [c[0], ph + B.alto, .002], pw * .92, pw * .94), 0), pieza('can' + l, F.toro([c[0], ph + B.alto + .012, .002], pw * .84, .016), .008)] })] : [])];
}
const puno = (m, l, s, r, color, a = -.04, b = -.012) => { const d = m.mano.map((v, i) => v - m.codo[i]), L = Math.hypot(...d), q = t => [0, 1, 2].map(i => (m.mano[i] + d[i] / L * t) * (i ? 1 : s)); return grupo({ n: 'puno' + l, color, piezas: [pieza('ant' + l, capsula(q(a), q(b), r, r * .97))] }); };
/** Oreja en punta, delgada: un cono aplastado. */
const punta = (b, e, r, f = 2.3) => { const c = capsula(b, e, r, .008), z0 = (b[2] + e[2]) / 2; return { bb: c.bb, d: (x, y, z) => c.d(x, y, z0 + (z - z0) * f) / f * 1.35 }; };
/** Una ceja pegada a la piel: cada punto busca la superficie desde adelante. */
const ceja = (m, l, s, piel, color, g = .0085, largo = .032, arco = .006) => { const c = [m.ceja[0] * s, m.ceja[1]], P = [-1, -.6, -.2, .2, .6, 1].map(t => { const x = c[0] + t * largo, y = c[1] - t * t * arco; let z = .32; for (let i = 0; i < 60; i++) { const d = piel.d(x, y, z); if (d < .0008) break; z -= Math.max(d * .8, .0004); } return [x, y, z + g * .25, g * (1 - .4 * t * t)]; }); return grupo({ n: 'ceja' + l, color, peso: 3, sinSombra: true, paso: .005, piezas: [pieza('cej' + l, tubo(curva(P, 3)), 0)] }); };
/** Bigotes y otras tiras planas: dos triángulos por tramo, vistas de los dos lados. */
const tira = (puntos, ancho, hueso, color) => { const V = [], T = [], n = puntos.length; puntos.forEach((p, i) => { const w = ancho * (1 - i / (n - 1) * .8) / 2; V.push([p[0], p[1] + w, p[2]], [p[0], p[1] - w, p[2]]); }); for (let i = 0; i < n - 1; i++) { const a = 2 * i; T.push([a, a + 1, a + 3], [a, a + 3, a + 2], [a, a + 3, a + 1], [a, a + 2, a + 3]); } return { V, N: V.map(() => [0, .3, .95]), T, hueso, color, brillo: 0 }; };
/** Gira una pieza entera, con sus marcas: para colgar algo de la cintura hacia el lado que se ve. */
const mueve = (g, c, a) => { const f = d => gira({ bb: [[-1, -1, -1], [1, 1, 1]], d }, c, a).d; return Object.assign({}, g, { piezas: g.piezas.map(p => Object.assign({}, p, { f: gira(p.f, c, a) })), marcas: (g.marcas || []).map(q => Object.assign({}, q, { d: f(q.d) })) }); };
/** La línea de un color sobre una forma: lo que cae dentro de `f` y del lado de adelante (z mayor que `z0`). */
const delante = (f, z0) => (x, y, z) => Math.max(f.d(x, y, z), z0 - z);
module.exports = Object.assign({ enLaOtra, conMano, tornoLiso, raya, banda, brazalete, PIEDRA, articulaciones, ojos, boca, tono, enBrazo, brazo, mueve, delante, axila, tronco, mano, ala, pata, dedoDe, pierna, ceja, puno, punta, tira, dos, hex, TINTA, G }, F);
