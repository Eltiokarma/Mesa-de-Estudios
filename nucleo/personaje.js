/*
 * Los compañeros en 3D: huesos, caras, gestos y paso (docs/personajes-3d.md). Aquí no se dibuja nada: sale una lista de matrices.
 * La misma actuación sirve en el aula (app/sala/aula-personajes.js, WebGL) y en la lección (nucleo/personaje-lienzo.js, un lienzo 2D).
 *
 *   const f = Personaje.abrir(ficha, datos)     la malla y su esqueleto (los hace herramientas/personajes3d/armar.js)
 *   const a = Personaje.actor(ficha, { quieto })
 *   a.expresion('E2')  a.gesto('saluda')  a.mirar([x, y, z] | null)  a.hablar(forma)  a.andar(puntos)
 *   a.toca('I', [x, y, z])  a.postura({ ci: 8 })          la mano en un punto exacto y el cuerpo que la acompaña (docs/pizarra-viva.md)
 *   a.vuela({ x, y, z, g, r }, { dura })  a.vuela(null)      se despega del piso y se ladea; sin destino, aterriza
 *   a.lleva([vx, vy, vz], { rueda, pliega, calma })  a.lleva(null)      flota donde está mientras otro mueve su sitio a esa rapidez (nucleo/paseo.js); sin nada, se para
 *   a.andar(puntos, { giro })  a.avance(u)      con `avance` el que llama dice por dónde va el camino, de 0 a 1, y no el reloj
 *   a.paso(segundos)  → true si sigue moviéndose;  a.huesos (Float32Array: 3 filas de 4 por hueso)  a.boca (Float32Array)
 *
 * Metros; y arriba; el personaje mira hacia +z. «I» es el lado de x negativa: la izquierda de quien lo mira de frente.
 * Con `quieto` (reducir movimiento) la pose cambia de una vez y nada se mueve solo.
 */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Personaje = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const { sin, cos, sqrt, abs, min, max, hypot, exp, PI, atan2, acos } = Math, G = PI / 180;
const lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const HUESOS = ['raiz', 'cadera', 'pecho', 'cabeza', 'quijada', 'ojoI', 'ojoD', 'pupI', 'pupD', 'supI', 'supD', 'infI', 'infD', 'cejI', 'cejD', 'oreI', 'oreD', 'or2I', 'or2D', 'braI', 'braD', 'antI', 'antD', 'manI', 'manD', 'dedI', 'dedD', 'musI', 'musD', 'canI', 'canD', 'pieI', 'pieD', 'col1', 'col2', 'col3', 'tel1', 'tel2'];
const N = Object.fromEntries(HUESOS.map((h, i) => [h, i])), NB = HUESOS.length;
const BOCA = { labio: 11, lengua: 7 }, NBOCA = 2 * (BOCA.labio + BOCA.lengua);

// ---------- Matrices de 3 × 4, por filas ----------
const por = (a, b) => { const o = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) o[4 * i + j] = a[4 * i] * b[j] + a[4 * i + 1] * b[4 + j] + a[4 * i + 2] * b[8 + j] + (j === 3 ? a[4 * i + 3] : 0); return o; };
const punto = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
const vector = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
// Giro: primero z (ladeo), después x (cabeceo; + mira hacia abajo), al final y (hacia los lados; + hacia su x positiva).
const giro = (x, y, z) => { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); return [c * e + d * b * f, -c * f + d * b * e, d * a, 0, a * f, a * e, -b, 0, -d * e + c * b * f, d * f + c * b * e, c * a, 0]; };
const sobre = (m, j, dx = 0, dy = 0, dz = 0) => { const o = m.slice(); o[3] = j[0] + dx - (m[0] * j[0] + m[1] * j[1] + m[2] * j[2]); o[7] = j[1] + dy - (m[4] * j[0] + m[5] * j[1] + m[6] * j[2]); o[11] = j[2] + dz - (m[8] * j[0] + m[9] * j[1] + m[10] * j[2]); return o; };
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// El giro que lleva un par de direcciones (a dónde va el hueso, a dónde dobla) a otro par.
const base = (d, p) => { const x = uni(d), z = uni(cruz(x, p)), y = cruz(z, x); return [x, y, z]; };
const lleva = (d0, p0, d1, p1, l = 1) => { const A = base(d0, p0), B = base(d1, p1), o = new Array(12).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[4 * i + j] = B[0][i] * A[0][j] * l + B[1][i] * A[1][j] + B[2][i] * A[2][j]; return o; };

// ---------- La postura: números, no dibujos ----------
const CERO = {
  cx: 0, cy: 0, cz: 0, cg: 0, ci: 0, cl: 0, pi: 0, pg: 0, pl: 0, hi: 0, hg: 0, hl: 0, hx: 0, hz: 0, est: 0,     // cadera, pecho y cabeza (metros y grados); est: se estira (+) o se junta (−) sin cambiar de volumen
  aIx: -.34, aIy: -.93, aIz: .12, aDx: .34, aDy: -.93, aDz: .12, rI: 0, rD: 0, fI: 0, fD: 0, dI: 0, dD: 0, eI: 0, eD: 0,   // manos, desde el hombro, en largos de brazo; r: gira la palma; f: dobla la muñeca; d: índice estirado; e: codo más afuera
  oIa: 0, oIr: 0, oDa: 0, oDr: 0, op: 0, qa: 0, qg: 0, qc: 0,                                                        // orejas (a: adelante, r: afuera, p: punta); cola (a: alza, g: hacia un lado, c: enrosca)
  ab: 1, inf: 0, pr: 0, ox: 0, oy: 0, pu: 1, jI: 0, jD: 0, gI: 0, gD: 0, son: .3, lad: 0, bo: 0, an: 0,                 // párpados, mirada, cejas (j: alto, g: sube por dentro), boca
};
const LLAVES = Object.keys(CERO);
// Qué tan rápido llega cada parte, cuánto se pasa y cuánto tarda en enterarse: la cadera sale antes que la mano, y lo que cuelga llega tarde.
const PARTES = [
  [/^(ab|inf|pr|bo|an)$/, 34, 1, 0], [/^(ox|oy|pu)$/, 30, 1, 0], [/^(son|lad|[jg][ID])$/, 17, .95, .04], [/^c/, 9.5, .86, 0], [/^est$/, 15, .5, 0], [/^p[igl]$/, 10.5, .84, .05], [/^h/, 11, .78, .09], [/^a[ID]/, 11.5, .74, .1], [/^[rfde][ID]$/, 15, .8, .15], [/^o/, 13, .5, .13], [/^q/, 7.5, .5, .14],
];
const PARTE = Object.fromEntries(LLAVES.map(k => { const p = PARTES.find(q => q[0].test(k)); return [k, { w: p[1], z: p[2], tarde: p[3] }]; }));
const espejo = q => { const o = {}; for (const [k, v] of Object.entries(q)) { let n = k.replace(/^(a|r|f|d|e|o|j|g)([ID])/, (m, a, l) => a + (l === 'I' ? 'D' : 'I')); o[n] = v === null ? null : /^(cx|cg|cl|pg|pl|hg|hl|hx|qg|ox|lad|a[ID]x)$/.test(k) || /^r[ID]$/.test(k) ? -v : v; } return o; };

// ---------- Las diez expresiones de la guía (E0 a E9): la misma lectura en los ocho ----------
const EXPRESIONES = {
  E0: {},                                                                                                            // disposición
  E1: { hi: 3, hz: .012, ab: 1.06, jI: .15, jD: .15, son: .15, oIa: 10, oDa: 10 },                                    // atención
  E2: { hl: 9, hi: -2, ab: 1.12, jI: .15, jD: .62, gD: -4, son: .32, oIa: 14, oDa: 4, op: -4, pu: 1.08 },             // curiosidad
  E3: { hl: -5, hi: -3, ab: 1.05, jI: .45, jD: .6, son: .38, lad: .45, aDx: .52, aDy: -.34, aDz: .66, rD: 80, fD: -18, pi: 1 },  // hipótesis: una mano abierta
  E4: { hi: 7, ab: .9, inf: .3, jI: -.22, jD: -.05, gI: 1, gD: 1, son: .02, oIa: 6, oDa: 6 },                       // análisis
  E5: { hi: 2, hz: -.012, ab: 1.16, pu: .94, jI: .75, jD: .5, gI: 9, gD: 6, son: -.05, bo: .16, an: -.4, oIa: 12, oDa: 12, pi: -2 },   // algo no calza: mira el dato, sin regañar
  E6: { hi: -4, ab: 1.1, inf: .3, jI: .6, jD: .6, son: .85, bo: .14, an: .35, oIa: 8, oDa: 8, pi: -3, cy: .006 },       // ahora se ve la relación
  E7: { ab: 1, inf: .42, jI: .4, jD: .4, son: .8, oIr: 3, oDr: 3 },                                                   // confirma
  E8: { hl: 6, hi: 4, ab: .95, jI: .35, jD: .35, gI: 6, gD: 6, son: .22, pi: 4, cy: -.006 },                            // reconsidera
  E9: { hi: 3, ab: .84, inf: .22, son: .3, oIr: 8, oDr: 8, oIa: -6, oDa: -6, qa: -8, cy: -.004 },                       // pausa
};
// ---------- Gestos: pasos [segundo, lo que cambia]. El último paso con `fin` suelta la mano ----------
// `null` suelta esa parte: vuelve a como la lleva cada uno cuando no hace nada (reposo de su ficha), que es lo que más lo distingue.
const LADO = { aDx: null, aDy: null, aDz: null, rD: null, fD: null, dD: null, eD: null }, DOS = Object.assign({}, LADO, { aIx: null, aIy: null, aIz: null, rI: null, fI: null, dI: null, eI: null });
const arriba = { aDx: .62, aDy: .62, aDz: .3, rD: 0, eD: 10 };
const GESTOS = {
  reposo: [[0, {}]],
  saluda: [[0, { cx: -.012, cl: -2, pl: 3, hl: 7, aDx: .5, aDy: -.2, aDz: .4, est: -.02 }], [.16, Object.assign({}, arriba, { cx: -.016, pl: 4, hl: 9, est: .02, fD: 16 })], [.42, { fD: -18, est: 0 }], [.62, { fD: 16 }], [.82, { fD: -14 }], [1.05, { fD: 0 }], [1.35, Object.assign({ cx: 0, cl: 0, pl: 0, hl: 0 }, LADO)]],
  'señala': [[0, { cx: -.01, pg: -5, aDx: .36, aDy: -.45, aDz: .42 }], [.14, { cx: .014, pg: 13, pl: -3, aDx: .84, aDy: -.05, aDz: .5, dD: 1, rD: -20, fD: 0 }]],
  espera: [[0, { cx: -.012, cl: -1.5, pl: 1.5, aDx: .3, aDy: -.34, aDz: .52, rD: 70, fD: -10 }]],
  celebra: [[0, { cy: -.03, pi: 7, hi: 5, est: -.05 }], [.13, { cy: .016, pi: -6, hi: -7, est: .05, aDx: .06, aDy: -.2, aDz: .72, aIx: -.06, aIy: -.2, aIz: .72, rD: 30, rI: -30, eD: 25, eI: 25 }], [.42, { est: 0, cy: 0, hi: 8 }], [.62, { hi: -3 }], [.8, { hi: 0 }], [1.25, Object.assign({ pi: 0 }, DOS)]],
  'acompaña': [[0, { cx: .012, cy: -.01, pi: 7, pg: 6, hl: 5, aDx: .5, aDy: -.5, aDz: .52, rD: 75, fD: -8 }]],
  ayuda: [[0, { cx: .01, pi: 5, pg: 5, hl: -5, aDx: .46, aDy: -.3, aDz: .6, aIx: -.3, aIy: -.42, aIz: .5, rD: 75, rI: -75 }]],
  hito: [[0, { cy: -.045, pi: 9, hi: 7, est: -.08 }], [.15, Object.assign({}, arriba, { cy: .03, pi: -7, hi: -9, est: .09, aDx: .42, aDy: .78, aIx: -.42, aIy: .78, aIz: .3, dD: 0 })], [.5, { est: 0, cy: 0, pi: -3, hi: -3 }], [1.3, Object.assign({ pi: 0, hi: 0 }, DOS)]],
  asiente: [[0, { hi: 9 }], [.17, { hi: -3 }], [.34, { hi: 6 }], [.52, { hi: 0 }]],
  abre: [[0, { aDx: .36, aDy: -.5, aDz: .5, rD: 30, pg: 3 }], [.13, { aDx: .56, aDy: -.3, aDz: .6, rD: 78, fD: -12, pg: -4, hl: -2 }], [.62, { aDy: -.36, fD: -4 }], [1.35, Object.assign({ pg: 0, hl: 0 }, LADO)]],                           // al hablar: una palma que ofrece
  ofrece: [[0, { aDx: .2, aDy: -.3, aDz: .6, rD: 30 }], [.14, { aDx: .34, aDy: .02, aDz: .72, rD: 74, fD: -14, eD: 12, hl: -2 }], [.7, { aDy: -.05, fD: -6 }], [1.4, Object.assign({ hl: 0 }, LADO)]],                          // como «abre», más alto y más junto: para cuando se le ve de la cintura arriba
  enmarca: [[0, { aDx: .2, aDy: -.4, aDz: .55, aIx: -.2, aIy: -.4, aIz: .55, rD: 20, rI: -20 }], [.14, { aDx: .38, aDy: -.06, aDz: .72, aIx: -.38, aIy: -.06, aIz: .72, rD: 10, rI: -10, pi: 2 }], [.7, { aDx: .33, aIx: -.33 }], [1.4, Object.assign({ pi: 0 }, DOS)]],   // al hablar: algo entre las dos manos
  respira: [[0, { pi: -3, cy: .008, est: .015 }], [.55, { pi: 3, cy: -.008, est: -.01 }], [1.1, { pi: 0, cy: 0, est: 0 }]],
};
// La boca al hablar, por forma de sonido: abierta (bo) y ancha (an, −1 redonda a 1 estirada). Son las ocho de la voz de Tilo ya grabada.
const SONIDO = [[0, 0], [.04, 0], [.85, .15], [.45, .7], [.6, -.6], [.34, -.95], [.24, .15], [.14, .25]];

// ---------- La malla ----------
function abrir(ficha, datos) {
  const d = new DataView(datos.buffer || datos, datos.byteOffset || 0), n = ficha.v, m = ficha.i, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Uint8Array(n * 4), hue = new Uint8Array(n * 4), pes = new Uint8Array(n * 4), bri = new Uint8Array(n), boca = new Uint8Array(n);
  // Por columnas, que se comprimen mejor: posiciones, normales en octaedro, color y sombra, huesos y pesos.
  let o = 0; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++, o += 2) pos[3 * i + k] = ficha.min[k] + d.getUint16(o, true) * ficha.esc;
  const oc = [new Float32Array(n), new Float32Array(n)]; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) oc[k][i] = d.getInt8(o++) / 127;
  for (let i = 0; i < n; i++) { let x = oc[0][i], y = oc[1][i]; const z = 1 - abs(x) - abs(y); if (z < 0) { const t = x; x = (1 - abs(y)) * (t < 0 ? -1 : 1); y = (1 - abs(t)) * (y < 0 ? -1 : 1); } const l = hypot(x, y, z); nor[3 * i] = x / l; nor[3 * i + 1] = y / l; nor[3 * i + 2] = z / l; }
  for (let i = 0; i < n; i++) { const c = ficha.colores[d.getUint8(o++)]; col[4 * i] = c[0]; col[4 * i + 1] = c[1]; col[4 * i + 2] = c[2]; bri[i] = c[3] || 0; } for (let i = 0; i < n; i++) col[4 * i + 3] = d.getUint8(o++);
  for (let i = 0; i < n; i++) boca[i] = d.getUint8(o++);
  for (const b of [hue, pes]) for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) b[4 * i + k] = d.getUint8(o++);
  const ix = new Uint16Array(m); let a = 0; const z = o; for (let i = 0; i < m; i++) { const v = d.getUint8(z + i) | d.getUint8(z + m + i) << 8; a += v & 1 ? -(v + 1) / 2 : v / 2; ix[i] = a; }
  return { n, m, pos, nor, col, bri, boca, hue, pes, ix, ficha };
}
const pesoDe = f => f.v * 19 + f.i * 2;      // bytes sin comprimir de un nivel

// ---------- De la postura a los huesos ----------
// Cuánto avanza y cuánto sube el tobillo (a `y` del piso) cuando el pie rueda `a` grados sobre la punta.
const PUNTA = .052, taco = (a, y) => { a *= G; return [PUNTA * (1 - cos(a)) + y * sin(a), y * (cos(a) - 1) + PUNTA * sin(a)]; };
function esqueleto(f) {
  const J = f.j, largo = (a, b) => hypot(...resta(J[b], J[a])), bI = largo('braI', 'antI') + largo('antI', 'manI'), L = { bra: largo('braI', 'antI'), ant: largo('antI', 'manI'), mus: largo('musI', 'canI'), can: largo('canI', 'pieI') };
  const ojos = ['I', 'D'].map(l => { const o = f.ojos, s = l === 'I' ? -1 : 1, c = [o.c[0] * s, o.c[1], o.c[2]], g = giro(-o.g[0] * G, o.g[1] * s * G, 0), E = g.slice(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) E[4 * i + j] *= o.r[j]; E[3] = c[0]; E[7] = c[1]; E[11] = c[2]; const V = new Array(12).fill(0); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) V[4 * i + j] = g[4 * j + i] / o.r[i]; V[4 * i + 3] = -(V[4 * i] * c[0] + V[4 * i + 1] * c[1] + V[4 * i + 2] * c[2]); } return { E, V, s }; });
  const H = new Float32Array(NB * 12), M = [], B = new Float32Array(NBOCA * 3), pies = { I: J.pieI.slice(), D: J.pieD.slice() }, info = { hombro: {}, mano: {}, cabeza: null, estira: 0 };
  const pon = (n, m) => { M[N[n]] = m; H.set(m, N[n] * 12); return m; };
  /* Volar: v = { y, r, g, k, I, D }. Todo el cuerpo sube `y` metros y se ladea `r` alrededor de la línea que va hacia quien mira (g es hacia dónde está girado); las piernas
     cuelgan de la cadera (I y D: a dónde queda cada tobillo desde su cadera) y la cabeza se queda más derecha que el cuerpo. k va de 0 (pisa) a 1 (vuela). */
  const ladea = (g, r) => { const x = -sin(g), z = cos(g), c = cos(r), s = sin(r), q = 1 - c; return [c + x * x * q, -z * s, x * z * q, 0, z * s, c, -x * s, 0, z * x * q, x * s, c + z * z * q, 0]; };
  /** p: postura; pasos: { I: [x, y, z, giro, puntera], D: … } en el sistema del personaje; tela: [cabeceo, ladeo] de lo que cuelga */
  function poner(p, pasos, tela, llega, vu) {
    const e = p.est, sy = 1 + e, sx = 1 / sqrt(sy), S = [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sx, 0], pie = {};
    const raiz = pon('raiz', S);
    for (const l of ['I', 'D']) { const q = (pasos && pasos[l]) || [J['pie' + l][0], J['pie' + l][1], J['pie' + l][2], 0, 0]; pie[l] = q; }
    // Si un pie quedó lejos, la cadera baja un poco; lo que falte lo pone el talón, que se levanta sobre la punta. La pierna no se estira.
    let baja = 0; const tope = (L.mus + L.can) * .1, larga = (L.mus + L.can) * .995; const cad = J.cadera, gc = giro(p.ci * G, p.cg * G, p.cl * G);
    for (let v = 0; v < 2; v++) { const mc = sobre(gc, cad, p.cx, p.cy - baja, p.cz); for (const l of ['I', 'D']) { const h = punto(mc, J['mus' + l]), q = pie[l], dh = hypot(h[0] - q[0], h[2] - q[2]), alto = h[1] - q[1]; if (q[5]) continue; const ma = sqrt(max(0, larga * larga - dh * dh)); if (alto > ma) baja = min(tope, baja + alto - ma); } }
    const mf = sobre(gc, cad, p.cx, p.cy - baja, p.cz);
    for (const l of ['I', 'D']) { const q = pie[l], h = punto(mf, J['mus' + l]); if (q[5] || hypot(...resta(h, q)) <= larga) continue; const y0 = J.pieI[1], t0 = taco(max(0, q[4]), y0); for (let a = max(0, q[4]) + 4; a <= 64; a += 4) { const t1 = taco(a, y0), n = [q[0] + sin(q[3] * G) * (t1[0] - t0[0]), q[1] + t1[1] - t0[1], q[2] + cos(q[3] * G) * (t1[0] - t0[0]), q[3], a, 0]; pie[l] = n; if (hypot(...resta(h, n)) <= larga) break; } }
    let mc = por(raiz, sobre(gc, cad, p.cx, p.cy - baja * (vu ? 1 - vu.k : 1), p.cz)); if (vu) mc = por(sobre(ladea(vu.g, vu.r), cad, 0, vu.y, 0), mc); pon('cadera', mc);
    if (vu) for (const l of ['I', 'D']) { const q = pie[l], a = punto(mc, suma(J['mus' + l], vu[l])); pie[l] = [mez(q[0], a[0], vu.k), mez(q[1], a[1], vu.k), mez(q[2], a[2], vu.k), mez(q[3], 0, vu.k), mez(q[4], 38, vu.k), 1]; }
    const mp = pon('pecho', por(mc, sobre(giro(p.pi * G, p.pg * G, p.pl * G), J.pecho)));
    let mh = por(mp, sobre(giro(p.hi * G, p.hg * G, p.hl * G), J.cabeza, p.hx, 0, p.hz)); if (vu && vu.r) { const c = punto(mh, J.cabeza), R = ladea(vu.g, -lim(vu.r * .68, -48 * G, 48 * G)), o = R.slice(); [3, 7, 11].forEach((n, i) => { o[n] = c[i] - (R[4 * i] * c[0] + R[4 * i + 1] * c[1] + R[4 * i + 2] * c[2]); }); mh = por(o, mh); } pon('cabeza', mh); info.cabeza = mh;
    // Ojos, párpados, cejas y pico.
    ojos.forEach((o, k) => { const l = k ? 'D' : 'I', ox = p.ox * 25 * G - o.s * f.ojos.g[1] * .7 * G, oy = -p.oy * 21 * G, enOjo = m => por(mh, por(o.E, por(m, o.V)));
      pon('ojo' + l, mh); const pu = p.pu, Pm = giro(oy, ox, 0); for (const i of [0, 1, 4, 5, 8, 9]) Pm[i] *= pu; if (pu < 1) for (const i of [2, 6, 10]) Pm[i] *= 1 + (1 - pu) * 1.4; pon('pup' + l, enOjo(Pm));
      const ab = p.ab * f.ojos.ab, su = -(62 * ab - 14) * G, ro = -o.s * p.pr * G; pon('sup' + l, enOjo(giro(su, 0, ro))); pon('inf' + l, enOjo(giro((56 - 66 * p.inf) * G, 0, -ro * .5)));
      pon('cej' + l, por(mh, sobre(giro(0, 0, -o.s * (p['g' + l] * 2.6) * G), J['cej' + l], 0, p['j' + l] * f.ojos.r[1] * .56, p['j' + l] * f.ojos.r[1] * -.3)));
      const oa = p['o' + l + 'a'] * G, or = -o.s * p['o' + l + 'r'] * G, mo = pon('ore' + l, por(mh, sobre(giro(oa, 0, or), J['ore' + l]))); pon('or2' + l, por(mo, sobre(giro((p.op + p['o' + l + 'a'] * .35) * G, 0, or * .4), J['or2' + l]))); });
    pon('quijada', por(mh, sobre(giro((p.bo * 24 + max(0, p.son - .4) * 5) * G, 0, 0), J.quijada)));
    // Brazos: primero dónde va la mano; el codo se calcula y dobla hacia atrás y afuera.
    for (const l of ['I', 'D']) { const s = l === 'I' ? -1 : 1, h = punto(mp, J['bra' + l]), lle = llega && llega[l]; let t = vector(mp, [p['a' + l + 'x'] * bI, p['a' + l + 'y'] * bI, p['a' + l + 'z'] * bI]); if (lle) { const r = resta(lle.p, h); t = t.map((x, i) => mez(x, r[i], lle.k)); } const d = hypot(...t); const D = lim(d, abs(L.bra - L.ant) + .01, (L.bra + L.ant) * .985), u = uni(t);
      const eg = p['e' + l] * G, polo = uni(vector(mp, [s * (.55 + sin(eg)), -.35, -.8 * cos(eg)])), ca = lim((L.bra * L.bra + D * D - L.ant * L.ant) / (2 * L.bra * D), -1, 1), per = uni(resta(polo, u.map(v => v * pt(polo, u)))), sa = sqrt(1 - ca * ca), c = [0, 1, 2].map(i => h[i] + u[i] * ca * L.bra + per[i] * sa * L.bra), m = suma(h, u, D);
      const d0 = resta(J['ant' + l], J['bra' + l]), d1 = resta(J['man' + l], J['ant' + l]), p0 = [s * .3, 0, -1];
      const Rb = lleva(d0, p0, resta(c, h), per), Ra = lleva(d1, p0, resta(m, c), per); const mb = sobre(Rb, J['bra' + l]); mb[3] += h[0] - J['bra' + l][0]; mb[7] += h[1] - J['bra' + l][1]; mb[11] += h[2] - J['bra' + l][2]; pon('bra' + l, mb);
      const ma = sobre(Ra, J['ant' + l]); ma[3] += c[0] - J['ant' + l][0]; ma[7] += c[1] - J['ant' + l][1]; ma[11] += c[2] - J['ant' + l][2]; pon('ant' + l, ma);
      // La palma gira sobre el antebrazo; la muñeca dobla.
      const eje = uni(d1), a = p['r' + l] * G, w = eje, C = cos(a), Z = sin(a), K = 1 - C, tw = [C + w[0] * w[0] * K, w[0] * w[1] * K - w[2] * Z, w[0] * w[2] * K + w[1] * Z, 0, w[1] * w[0] * K + w[2] * Z, C + w[1] * w[1] * K, w[1] * w[2] * K - w[0] * Z, 0, w[2] * w[0] * K - w[1] * Z, w[2] * w[1] * K + w[0] * Z, C + w[2] * w[2] * K, 0];
      const mm = pon('man' + l, por(ma, sobre(por(tw, giro(0, 0, s * p['f' + l] * G)), J['man' + l]))); const dl = f.dedo || [.62, 1], ke = mez(dl[0], dl[1], p['d' + l]), q = uni(resta(J['ded' + l], J['man' + l])), De = new Array(12).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) De[4 * i + j] = (i === j ? 1 : 0) + (ke - 1) * q[i] * q[j]; pon('ded' + l, por(mm, sobre(lle && lle.cierra ? por(giro(0, 0, -s * 78 * lle.cierra * G), De) : De, J['ded' + l]))); info.hombro[l] = h; info.mano[l] = m; }
    // Piernas: el pie manda y la rodilla va hacia la punta del pie.
    for (const l of ['I', 'D']) { const h = punto(mc, J['mus' + l]), q = pie[l], fr = [sin(q[3] * G), 0, cos(q[3] * G)], t = resta(q, h), d = hypot(...t), D = lim(d, .03, (L.mus + L.can) * .999), u = uni(t), ca = lim((L.mus * L.mus + D * D - L.can * L.can) / (2 * L.mus * D), -1, 1), pf = uni(resta(fr, u.map(v => v * pt(fr, u)))), k = [0, 1, 2].map(i => h[i] + u[i] * ca * L.mus + pf[i] * sqrt(1 - ca * ca) * L.mus), t2 = suma(h, u, D);
      const j0 = J['mus' + l], j1 = J['can' + l], j2 = J['pie' + l]; const A = sobre(lleva(resta(j1, j0), [0, 0, 1], resta(k, h), pf), j0), C = sobre(lleva(resta(j2, j1), [0, 0, 1], resta(t2, k), pf), j1), P = sobre(giro(q[4] * G, q[3] * G, 0), j2);
      [[A, h, j0], [C, k, j1], [P, t2, j2]].forEach(([m, a, b]) => { m[3] += a[0] - b[0]; m[7] += a[1] - b[1]; m[11] += a[2] - b[2]; }); pon('mus' + l, A); pon('can' + l, C); pon('pie' + l, P); info['pie' + l] = t2; info['rod' + l] = k; }
    // Cola y tela: cadenas.
    const q1 = pon('col1', por(mc, sobre(giro(p.qa * .5 * G, p.qg * .4 * G, 0), J.col1))), q2 = pon('col2', por(q1, sobre(giro((p.qa * .35 + p.qc * .4) * G, p.qg * .5 * G, 0), J.col2))); pon('col3', por(q2, sobre(giro((p.qa * .15 + p.qc) * G, p.qg * .6 * G, 0), J.col3)));
    const te = tela || [0, 0], t1 = pon('tel1', por(mp, sobre(giro(te[0], 0, te[1]), J.tel1))); pon('tel2', por(t1, sobre(giro(te[0] * .6, 0, te[1] * .6), J.tel2)));
    boca(p); return H;
  }
  // La boca es una franja sobre el hocico: cerrada es una línea; abierta, un hueco con lengua.
  function boca(p) {
    const b = f.boca, W = b.w * (1 + .3 * p.an) * (1 + .1 * max(0, p.son)), n = BOCA.labio, m = BOCA.lengua, alto = b.h * p.bo * (p.an < 0 ? 1.12 : .95), g = b.g || .02;
    // `piel` dice cuánto hay que estirar el elipsoide en cada dirección para caer justo sobre el hocico (lo mide armar.js).
    const P = b.piel, piel = P ? (u, v) => { const x = lim((u / P.a + 1) / 2, 0, 1) * (P.n - 1), y = lim((v - P.v0) / (P.v1 - P.v0), 0, 1) * (P.m - 1), i = min(P.n - 2, x | 0), j = min(P.m - 2, y | 0), s = x - i, t = y - j, q = (a, c) => P.d[c * P.n + a]; return mez(mez(q(i, j), q(i + 1, j), s), mez(q(i, j + 1), q(i + 1, j + 1), s), t) / 1000; } : () => 1;
    const en = (u, v, k, alza) => { const a = u, c = cos(v); alza = piel(u, v) + (alza - 1); B[3 * k] = b.c[0] + b.r[0] * c * sin(a) * alza; B[3 * k + 1] = b.c[1] + b.r[1] * sin(v) * alza; B[3 * k + 2] = b.c[2] + b.r[2] * c * cos(a) * alza; };
    const labio = u => b.y + b.curva * p.son * (u * u - .35) + (b.omega || 0) * (1 - .55 * min(1, p.bo * 3)) * (abs(sin(PI * u)) * -1 + .45) + p.lad * u * b.curva * .8;
    for (let i = 0; i < n; i++) { const u = -1 + 2 * i / (n - 1), y = labio(u), r = sqrt(max(0, 1 - u * u)), gr = g * (.45 + .55 * r); en(u * W, y + gr * .5, 2 * i, 1); en(u * W, y - gr * .5 - alto * pow8(r), 2 * i + 1, 1); }
    for (let i = 0; i < m; i++) { const u = (-1 + 2 * i / (m - 1)) * .66, r = sqrt(max(0, 1 - (u / .66) ** 2)), y = labio(u) - alto * .98 * pow8(sqrt(1 - u * u)), h = alto * .42 * r * (p.bo > .1 ? 1 : 0); en(u * W, y + h + .004, 2 * n + 2 * i, 1.01); en(u * W, y + .006 * p.bo, 2 * n + 2 * i + 1, 1.01); }
  }
  const pow8 = r => r ** .8;
  return { poner, H, B, M, J, L, bI, pies, info };
}

// ---------- El actor ----------
function actor(f, op = {}) {
  const E = esqueleto(f), car = f.caracter || {}, base = Object.assign({}, CERO, f.reposo), quieto = () => (typeof op.quieto === 'function' ? op.quieto() : !!op.quieto);
  let expr = 'E0', gest = {}, cola = [], reloj = 0, parp = 1.4 + (op.semilla || 0) % 1.7, cambio = 0, mira = null, son = 0, vis = null, turno = 1, sigue = true;
  const c = Object.assign({}, base), v = {}, meta = {}, prev = {}, desde = {}; for (const k of LLAVES) { v[k] = 0; meta[k] = prev[k] = base[k]; desde[k] = -9; }
  // Dónde está en el salón, hacia dónde mira, y dónde pisa cada pie.
  const lugar = { x: 0, z: 0, g: 0, y: 0, r: 0 }; let anda = null; const pisa = { I: null, D: null };
  const enSalon = (x, z) => { const a = lugar.g, C = cos(a), S = sin(a); return [lugar.x + x * C + z * S, lugar.z - x * S + z * C]; }, enCuerpo = (X, Z) => { const a = lugar.g, C = cos(a), S = sin(a), x = X - lugar.x, z = Z - lugar.z; return [x * C - z * S, x * S + z * C]; };
  const plantar = () => { for (const l of ['I', 'D']) { const j = f.j['pie' + l], q = enSalon(j[0], j[2]); pisa[l] = { x: q[0], z: q[1], g: lugar.g + (l === 'I' ? -1 : 1) * (car.punta === undefined ? 9 : car.punta) * G }; } }; plantar();
  let az = 1 + (op.semilla || 7); const azar = () => (az = az * 16807 % 2147483647) / 2147483647;
  const tela = [0, 0], vt = [0, 0]; let xAntes = null, vAntes = [0, 0, 0], golpeT = [0, 0];

  function apuntar() { // junta reposo, expresión y gesto
    const e = Object.assign({}, EXPRESIONES[expr], (f.expresiones || {})[expr]), m = Object.assign({}, base);
    for (const [k, x] of Object.entries(e)) if (k in CERO) m[k] = /^(a[ID][xyz]|ab|pu|bo|an|son|inf|lad)$/.test(k) ? x : base[k] + x;
    for (const [k, x] of Object.entries(gest)) if (k in CERO && x !== null) m[k] = /^(a[ID][xyz]|[rfd][ID]|ab|pu|bo|an|inf)$/.test(k) ? x : m[k] + x;
    for (const [k, x] of Object.entries(extra)) if (k in CERO) m[k] += x;
    for (const k of LLAVES) if (m[k] !== meta[k]) { prev[k] = reloj < desde[k] + PARTE[k].tarde ? prev[k] : meta[k]; meta[k] = m[k]; desde[k] = reloj; }
  }
  /** Lo que el cuerpo le suma a todo lo demás mientras hace algo: se inclina para llegar, se empina o se agacha. `null` lo quita. */
  let extra = {}; const postura = q => { q = q || {}; const l = new Set([...Object.keys(q), ...Object.keys(extra)]); let hay = false; for (const k of l) if (abs((q[k] || 0) - (extra[k] || 0)) > (/^(c[xyz]|h[xz]|est)$/.test(k) ? .002 : .4)) hay = true; if (hay) { extra = q; apuntar(); sigue = true; } };
  const expresion = n => { if (!EXPRESIONES[n] || n === expr) return; expr = n; apuntar(); if (!quieto() && parp - reloj > .3) parp = reloj + .02; sigue = true; };   // la cara cambia con el párpado cerrado
  const propios = f.gestos || {}, pasosDe = n => (propios[n] || GESTOS[n] || []).map(([t, q]) => [t / (car.brio || 1), q]);
  /* La mano que toca de verdad: `toca('D', [x, y, z])` lleva la muñeca a un punto del salón y la deja ahí, sin resortes, con los dedos cerrados si va `cierra` (0 a 1); `toca('D', null)` la suelta. Entra y sale en `tarda` segundos. */
  const llega = {}; function toca(l, q, cierra = 0, tarda = .22) { const a = llega[l]; if (a) a.d = tarda; if (q) { if (a) { a.q = q; a.va = 1; a.c = cierra; } else llega[l] = { q, k: quieto() ? 1 : 0, va: 1, c: cierra, d: tarda }; } else if (a) a.va = 0; sigue = true; }
  /** Empieza un gesto y corta el que hubiera. lado: 'I' lo hace con el otro brazo. */
  function gesto(n, o = {}) {
    let l = pasosDe(n); if (!l.length) return false; if (o.lado === 'I') l = l.map(([t, q]) => [t, espejo(q)]);
    gest = {}; if (quieto()) { const q = {}; if (l.length < 3 || o.sostiene) l.forEach(s => Object.assign(q, s[1])); gest = o.sostiene || l.length < 3 ? q : Object.assign({}, l[1][1], { est: 0 }); cola = []; apuntar(); return true; }
    cola = l.map(([t, q]) => ({ t: reloj + t, q })); if (o.sostiene) cola = cola.slice(0, 2); avanzar(); return true;
  }
  /** Señala de verdad un punto del salón, con el brazo que le queda de ese lado; si está muy arriba lo abre, para no taparse la cara. Devuelve el lado. */
  function apunta(q, tarda = 0) {
    const g = lugar.g, C = cos(g), S = sin(g), dx = q[0] - lugar.x, dz = q[2] - lugar.z, x = dx * C - dz * S, z = dx * S + dz * C, l = x < 0 ? 'I' : 'D', s = l === 'I' ? -1 : 1, h = f.j['bra' + l], u = uni([x - h[0], q[1] - h[1], max(-.45 * abs(x - h[0]), z - h[2])]);
    if (u[0] * s < .1) u[0] = .1 * s; if (u[1] > 1.15 * abs(u[0])) u[0] = s * u[1] / 1.15; const v = uni(u), n = 'a' + l, fin = { [n + 'x']: v[0] * .97, [n + 'y']: v[1] * .97, [n + 'z']: v[2] * .97, ['d' + l]: 1, ['r' + l]: -20 * s, pg: 9 * s, cx: .01 * s };
    gest = {}; if (quieto()) { gest = fin; cola = []; apuntar(); return l; }
    cola = [{ t: reloj + tarda, q: { [n + 'x']: v[0] * .45, [n + 'y']: -.5, [n + 'z']: .45, pg: -4 * s, cx: -.008 * s } }, { t: reloj + tarda + .15 / (car.brio || 1), q: fin }]; avanzar(); return l;
  }
  const avanzar = () => { let hubo = false; while (cola.length && cola[0].t <= reloj) { Object.assign(gest, cola.shift().q); hubo = true; } if (hubo) apuntar(); };
  const soltar = () => { gest = {}; cola = []; apuntar(); };

  /* El paso: primero se decide dónde y cuándo pisa cada pie, y el cuerpo va entre los dos. `puntos` son [x, z] del salón. Con `frente` da pasitos de costado o hacia atrás sin dejar de mirar; `prisa` (menos de 1) los acorta en tiempo. */
  function andar(puntos, o = {}) {
    if (va) { va = null; lugar.y = lugar.r = 0; plantar(); }
    const P = [[lugar.x, lugar.z], ...puntos], ls = P.slice(1).map((p, i) => hypot(p[0] - P[i][0], p[1] - P[i][1])), T = ls.reduce((a, b) => a + b, 0), gf = o.giro; if (quieto() || T < .02 && gf === undefined) { const p = P[P.length - 1]; lugar.x = p[0]; lugar.z = p[1]; if (gf !== undefined) lugar.g = gf; else if (T > .02) { const q = P[P.length - 2]; lugar.g = atan2(p[0] - q[0], p[1] - q[1]); } plantar(); anda = null; sigue = true; if (o.al) o.al(); return; }
    const en = s => { s = lim(s, 0, T); let i = 0; while (i < ls.length - 1 && s > ls[i]) { s -= ls[i]; i++; } const u = ls[i] ? s / ls[i] : 0; return [mez(P[i][0], P[i + 1][0], u), mez(P[i][1], P[i + 1][1], u)]; }, rumbo = s => { const a = en(max(0, s - .16)), b = en(min(T, s + .16)); return atan2(b[0] - a[0], b[1] - a[1]); };
    const pr = o.prisa || 1, D = (car.paso || .44) * pr, L = min(car.largo || .3, (E.L.mus + E.L.can) * .8) * (o.frente ? .6 + .3 * (1 - pr) / .38 : 1), sep = abs(f.j.pieD[0]) * (car.ancho || .8), corto = (a, b) => a + atan2(sin(b - a), cos(b - a)), g0 = lugar.g, g1 = T > .02 && !o.frente ? corto(g0, rumbo(0)) : g0, vuelta0 = Math.ceil(abs(g1 - g0) / (62 * G)), n = T > .02 ? max(1, Math.round(T / L)) : 0, gn = T > .02 ? (o.frente ? (gf === undefined ? g0 : corto(g0, gf)) : corto(g1, rumbo(T))) : g0, g2 = gf === undefined ? gn : corto(gn, gf), vuelta1 = Math.ceil(abs(g2 - gn) / (62 * G));
    // Lista de pisadas: girar en el sitio, caminar, girar para quedar de frente y juntar los pies.
    const pis = []; let l = g1 >= g0 ? 'D' : 'I', t = reloj + .22 * pr; const pone = (x, z, g, s, dur) => { const k = l === 'I' ? -1 : 1; pis.push({ l, t, x: x + cos(g) * sep * k, z: z - sin(g) * sep * k, g: g + k * 5 * G, s, giro: g, cx: x, cz: z, dur }); l = l === 'I' ? 'D' : 'I'; t += dur; };
    for (let i = 1; i <= vuelta0; i++) pone(P[0][0], P[0][1], mez(g0, g1, i / vuelta0), 0, D * .82);
    let g = g1; for (let i = 1; i <= n; i++) { const s = T * i / n, q = en(s), c = en(s - T / n * .44); g = o.frente ? mez(g0, gn, i / n) : corto(g, rumbo(s)); pone(q[0], q[1], g, s, D * (i >= n - 1 ? 1.12 : 1)); const w = pis[pis.length - 1]; w.cx = c[0]; w.cz = c[1]; }   // el pie cae delante del cuerpo
    const q = P[P.length - 1]; for (let i = 1; i <= vuelta1; i++) pone(q[0], q[1], mez(g, g2, i / vuelta1), T, D * .82);
    for (let i = 0; i < 2; i++) { const k = l === 'I' ? -1 : 1, j = f.j['pie' + l]; const gg = g2; pis.push({ l, t, x: q[0] + cos(gg) * j[0] + sin(gg) * j[2], z: q[1] - sin(gg) * j[0] + cos(gg) * j[2], g: gg + k * (car.punta === undefined ? 9 : car.punta) * G, s: T, giro: gg, cx: q[0], cz: q[1], dur: D * .8 }); l = l === 'I' ? 'D' : 'I'; t += D * .8; }
    anda = { pis, i: 0, t0: reloj, D, ini: { x: lugar.x, z: lugar.z, g: g0 }, al: o.al, T, L }; sigue = true;
  }
  function caminar() {   // devuelve lo que el paso le suma a la postura
    const A = anda, D = A.D, L = A.pis, s = A.u === undefined ? reloj : A.u >= 1 ? Infinity : A.t0 + A.u * (L[L.length - 1].t - A.t0) - 1e-6; let i = 0; while (i < L.length && L[i].t <= s) i++;
    if (i >= L.length) { const u = L[L.length - 1]; lugar.x = u.cx; lugar.z = u.cz; lugar.g = u.giro; plantar(); const al = A.al; anda = null; if (al) al(); return null; }
    const sw = .74, TALON = 42, va = {}, act = {}; for (const l of ['I', 'D']) { let a = null, b = null; for (const p of L) if (p.l === l) { if (p.t <= s) a = p; else if (!b) b = p; } const de = a || Object.assign({ t: -9 }, pisa[l]); if (b) { const t0 = b.t - b.dur * sw * (A.pis[0] === b ? .8 : 1), u = (s - t0) / (b.t - t0); if (u > 0) { const e = suave(u), dist = hypot(b.x - de.x, b.z - de.z), a = TALON * min(1, dist * 4) * (1 - suave(u * 2.2)), k = taco(a, f.j.pieI[1]); va[l] = [mez(de.x, b.x, e) + sin(de.g) * k[0], mez(de.z, b.z, e) + cos(de.g) * k[0], k[1] + (car.alza || .055) * (.5 + min(.6, dist * 1.3)) * sin(PI * u ** .9) * .8, mez(de.g, de.g + atan2(sin(b.g - de.g), cos(b.g - de.g)), e), a - 16 * suave(u * 1.6 - .5) * min(1, dist * 5), 1]; act[l] = u; continue; } }
      const t = s - de.t; va[l] = [de.x, de.z, 0, de.g, -16 * (1 - suave(t / .1)) * (de.t > 0 && t < .1 && de.s > 0 && de.s < A.T ? 1 : 0), 0]; if (b) { const t0 = b.t - b.dur * sw, q = lim((s - t0 + .2) / .2, 0, 1), a = TALON * q * q * min(1, hypot(b.x - de.x, b.z - de.z) * 4); if (a > 0) { const k = taco(a, f.j.pieI[1]); va[l][4] = a; va[l][0] += sin(de.g) * k[0]; va[l][1] += cos(de.g) * k[0]; va[l][2] = k[1]; } } }
    // El cuerpo: entre la última pisada y la que viene, sin tirones.
    const N0 = i ? { s: L[i - 1].t, x: L[i - 1].cx, z: L[i - 1].cz, g: L[i - 1].giro } : { s: A.t0, x: A.ini.x, z: A.ini.z, g: A.ini.g }, N1 = { s: L[i].t, x: L[i].cx, z: L[i].cz, g: L[i].giro }, pr = i > 1 ? L[i - 2] : null, no = L[i + 1], du = N1.s - N0.s, u = lim((s - N0.s) / du, 0, 1);
    const her = (k0, k1, a, b) => { const m0 = a === null ? 0 : (k1 - a) * .5, m1 = b === null ? 0 : (b - k0) * .5, q = u * u, r = q * u; return (2 * r - 3 * q + 1) * k0 + (r - 2 * q + u) * m0 + (3 * q - 2 * r) * k1 + (r - q) * m1; };
    const a = i === 1 ? A.ini : pr && { x: pr.cx, z: pr.cz, g: pr.giro }, b = no && { x: no.cx, z: no.cz, g: no.giro }; lugar.x = her(N0.x, N1.x, a ? a.x : null, b ? b.x : null); lugar.z = her(N0.z, N1.z, a ? a.z : null, b ? b.z : null); lugar.g = her(N0.g, N1.g, a ? a.g : null, b ? b.g : null);
    const ritmo = min(1, hypot(N1.x - N0.x, N1.z - N0.z) / A.L), k = L[i].l === 'D' ? 1 : -1, on = sin(PI * u), sg = car.vaiven === undefined ? 1 : car.vaiven;
    return { va, mas: { cy: (.004 - (car.baja || .014) * cos(2 * PI * (u - .1))) * ritmo - .01, cx: -k * on * .016 * (car.mece || 1), cl: -k * on * 2.6 * (car.mece || 1), cg: k * (2 * u - 1) * -5 * ritmo, pg: k * (2 * u - 1) * 11 * ritmo * sg, pl: k * on * 2.2 * (car.mece || 1), pi: 3 * ritmo + 1.6 * cos(2 * PI * (u - .24)) * ritmo, hi: -2.5 * ritmo + 1.2 * cos(2 * PI * (u - .4)) * ritmo, hg: -k * (2 * u - 1) * 6 * ritmo * sg,
      brazo: k * (2 * u - 1) * ritmo * (car.braceo === undefined ? 1 : car.braceo) } };
  }

  /* El vuelo. `vuela({ x, y, z, g, r }, { dura })`: y es cuánto sube sobre el piso y r cuánto se ladea (los pies hacia x positiva). Sale desde como venía, sin tirones; si estaba
     parado, primero se agacha y se impulsa. Al avanzar se inclina hacia donde va, al frenar se pasa un poco, y las piernas y la cola llegan tarde. `vuela(null)` aterriza ahí mismo.
     Con `sigue`, el destino cambia en cada cuadro y él lo acompaña. */
  let va = null; const EJES = ['x', 'y', 'z', 'g', 'r'], IMPULSO = .2;
  function vuela(q, o = {}) {
    if (!q) { if (va) va.baja = true, vuela({ x: lugar.x, y: 0, z: lugar.z, g: lugar.g, r: 0 }, { dura: max(.5, .35 + lugar.y * .7), baja: true }); return; }
    if (!va) va = { k: 0, v: { x: 0, y: 0, z: 0, g: 0, r: 0 }, lad: 0, vlad: 0, cab: 0, vcab: 0, pie: { I: [0, 0, 0], D: [0, 0, 0] }, vp: { I: [0, 0, 0], D: [0, 0, 0] }, fase: 0, base: { y: lugar.y, r: lugar.r } };
    const a = Object.assign({ x: lugar.x, y: va.base.y, z: lugar.z, g: lugar.g, r: va.base.r }, q), b = { x: lugar.x, y: va.base.y, z: lugar.z, g: lugar.g, r: va.base.r }; a.g = b.g + atan2(sin(a.g - b.g), cos(a.g - b.g)); va.baja = !!o.baja; anda = null; sigue = true;
    if (quieto()) { Object.assign(lugar, a); va.base = { y: a.y, r: a.r }; for (const e of EJES) va.v[e] = 0; va.k = a.y > 0 ? 1 : 0; va.t = null; if (!a.y) { va = null; plantar(); } return; }
    if (o.sigue) { va.t = null; va.meta = a; return; } const salta = va.k < .05 && lugar.y < .01 && a.y > .02 ? IMPULSO : 0;
    va.meta = null; va.t = { t0: reloj + salta, T: max(.12, (o.dura || .8) - salta), a: b, b: a, v: Object.assign({}, va.v), salta };
  }
  /** Lo que el vuelo le hace a la postura, y dónde queda el cuerpo en este instante. */
  function volar(dt, p) {
    const B = { x: lugar.x, y: va.base.y, z: lugar.z, g: lugar.g, r: va.base.r }; let ac = 0;
    if (va.marco || va.suelta) {
      const m = va.marco || [0, 0, 0]; ['x', 'y', 'z'].forEach((e, i) => { va.v[e] += (lim(m[i], -3, 3) - va.v[e]) * (1 - exp(-dt * 11)); }); B.y = 0; B.r = va.rueda += ((va.marco ? va.pide : 0) - va.rueda) * (1 - exp(-dt * 14));
      const t = reloj - va.sale; if (va.marco && t < .26) { const k = sin(PI * t / .26); p.cy -= .05 * k; p.pi += 6 * k; } if (va.suelta && va.k <= 0) { va = null; lugar.y = lugar.r = 0; plantar(); golpe = .7; return null; }
    }
    if (va.t) { const q = va.t, u = lim((reloj - q.t0) / q.T, 0, 1), T = q.T; if (u > 0) for (const e of EJES) { const d = q.b[e] - q.a[e], v0 = q.v[e] * T, u2 = u * u, u3 = u2 * u, c3 = 10 * d - 6 * v0, c4 = -15 * d + 8 * v0, c5 = 6 * d - 3 * v0; B[e] = q.a[e] + v0 * u + c3 * u3 + c4 * u3 * u + c5 * u3 * u2; const v = (v0 + 3 * c3 * u2 + 4 * c4 * u3 + 5 * c5 * u2 * u2) / T; if (e === 'x') ac = (v - va.v.x) / max(dt, .004); va.v[e] = v; }
      if (q.salta && reloj < q.t0) p.cy -= .055 * sin(PI * lim((reloj - q.t0 + q.salta) / q.salta, 0, 1) * .8), p.pi += 6; if (u >= 1) { va.t = null; for (const e of EJES) va.v[e] = 0; if (va.baja) { Object.assign(lugar, { x: B.x, z: B.z, g: B.g, y: 0, r: 0 }); va = null; plantar(); golpe = 1; return null; } } }
    else if (va.meta) { const w = 9, n = Math.ceil(dt / .01), h = dt / n; for (let j = 0; j < n; j++) for (const e of EJES) { va.v[e] += (w * w * (va.meta[e] - B[e]) - 2 * w * va.v[e]) * h; B[e] += va.v[e] * h; } }
    const lejos = va.t ? reloj >= va.t.t0 : true; va.k = lim(va.k + (va.suelta ? -dt / .2 : va.baja ? (B.y < .07 ? -dt / .16 : 0) : lejos ? dt / .22 : 0), 0, 1); va.base = { y: B.y, r: B.r }; lugar.x = B.x; lugar.z = B.z; lugar.g = B.g;
    // El cuerpo se inclina hacia donde va y lo suelta con un vaivén; lo que cuelga se queda atrás.
    const n = Math.ceil(dt / .01), h = dt / n, lad = lim(-.2 * va.v.x, -.36, .36), cab = lim(.12 * abs(va.v.x) - .1 * va.v.y, -.2, .25); for (let j = 0; j < n; j++) { va.vlad += (52 * (lad - va.lad) - 8.5 * va.vlad) * h; va.lad += va.vlad * h; va.vcab += (60 * (cab - va.cab) - 10 * va.vcab) * h; va.cab += va.vcab * h; }
    const f = reloj * 1.9 + (op.semilla || 0), k = suave(va.k); const ca = va.calma === undefined ? 1 : va.calma; lugar.y = B.y + .011 * sin(f) * k * ca; lugar.r = B.r + va.lad + .013 * sin(f * .63 + 1) * k * ca; p.pi += va.cab / G * .5; const C = cos(lugar.g), Z = sin(lugar.g), vx = va.v.x * C - va.v.z * Z, vz = va.v.x * Z + va.v.z * C, ech = lim(abs(lugar.r) / 1.1, 0, 1);
    for (const l of ['I', 'D']) { const s = l === 'I' ? -1 : 1, i = l === 'I', m = [s * .012 - vx * .05, mez(i ? -.185 : -.232, i ? -.215 : -.258, ech) - .03 * va.v.y + .1 * (va.dobla || 0), mez(i ? -.125 : -.03, i ? -.13 : -.07, ech) - vz * .05 + .022 * sin(f * .8 + (i ? 0 : 1.9))]; for (let j = 0; j < 3; j++) for (let q = 0; q < n; q++) { va.vp[l][j] += (70 * (m[j] - va.pie[l][j]) - 9 * va.vp[l][j]) * h; va.pie[l][j] += va.vp[l][j] * h; } }
    p.qa += 8 * k; p.qg += lim(-va.v.x * 16, -22, 22); p.qc += 10 * k * sin(f * .5);
    // El brazo libre se abre un poco, para el equilibrio.
    for (const l of ['I', 'D']) { if (llega[l] || gest['a' + l + 'x'] || gest['a' + l + 'y']) continue; const s = l === 'I' ? -1 : 1, q = [s * .56, -.66 + .05 * sin(f + s), .16 - .1 * vz]; ['x', 'y', 'z'].forEach((e, i) => { p['a' + l + e] = mez(p['a' + l + e], q[i], .75 * k); }); }
    return { y: lugar.y, r: lugar.r, g: lugar.g, k, I: va.pie.I, D: va.pie.D };
  }
  /* Lo lleva su sitio: el mundo lo mueve y él solo pone el cuerpo. v, en metros suyos por segundo; rueda: cuánto gira sobre sí, en radianes; pliega: las piernas recogidas, de 0 a 1;
     calma: cuánto se mece al estar quieto (0 no se mece: el alumno está leyendo). Con null vuelve a pisar. */
  function lleva(v, o = {}) {
    if (!v) { if (va && va.marco) { va.marco = null; va.suelta = true; sigue = true; if (quieto()) { va = null; lugar.y = lugar.r = 0; plantar(); } } return; }
    if (!va || !va.sale) { const k = va ? va.k : 0; va = { k, v: { x: 0, y: 0, z: 0, g: 0, r: 0 }, lad: 0, vlad: 0, cab: 0, vcab: 0, pie: { I: [0, 0, 0], D: [0, 0, 0] }, vp: { I: [0, 0, 0], D: [0, 0, 0] }, rueda: 0, sale: o.ya ? -9 : reloj || 1e-6, base: { y: 0, r: 0 } }; anda = null; if (o.ya || quieto()) va.k = 1; }
    va.suelta = false; va.marco = v; va.pide = o.rueda || 0; va.dobla = o.pliega || 0; va.calma = o.calma === undefined ? 1 : o.calma; sigue = true;
  }
  const avance = u => { if (anda) { anda.u = lim(u, 0, 1); sigue = true; } };
  let golpe = 0;

  /** Avanza el reloj. Devuelve true si algo se movió o va a moverse. */
  function paso(dt) {
    const q = quieto(); dt = lim(dt, 0, .05); reloj += dt; avanzar(); let vivo = false;
    // Los resortes se resuelven hacia atrás y en pasos cortos: así no revientan cuando un celular lento da pocos cuadros por segundo.
    const y = Object.assign({}, meta); if (!q) for (const k of LLAVES) if (reloj < desde[k] + PARTE[k].tarde) y[k] = prev[k];
    // La mirada: primero los ojos, enseguida la cabeza y un poco el pecho. Nunca por la espalda.
    const an = anda && !q ? caminar() : null; let mg = 0, mi = 0;
    if (mira) { const p = enCuerpo(mira[0], mira[2]), cb = f.j.cabeza, al = f.ojos.c[1] + lugar.y; let g = atan2(p[0], p[1]) / G - (y.cg + y.pg) * .8, i = -atan2(mira[1] - al, hypot(p[0], p[1])) / G; const fr = abs(g) > 105 ? 0 : 1; g = lim(g, -78, 78) * fr; i = lim(i, -28, 34); mg = lim(g * .72, -46, 46); mi = i * .62; y.ox = lim((g - (c.hg - 0)) / 25, -1, 1); y.oy = lim(-(i - (c.hi)) / 21, -1, 1) * .9; y.hg += mg * (anda ? .6 : 1); y.hi += mi; y.pg += lim(g * .16, -14, 14); y.hl += mg * .06; void cb; }
    if (vis) { y.bo = max(vis[0], .0); y.an = vis[1]; y.son = max(y.son, .25); } if (son && !vis) y.bo = max(y.bo, 0);
    for (const k of LLAVES) { const P = PARTE[k]; if (q) { c[k] = y[k]; v[k] = 0; continue; } const w = P.w * (car.brio || 1), n = Math.ceil(dt / .009), h = dt / n, d = 1 / (1 + 2 * P.z * w * h + w * w * h * h); for (let j = 0; j < n; j++) { v[k] = (v[k] + w * w * h * (y[k] - c[k])) * d; c[k] += v[k] * h; } if (abs(v[k]) > 1e-3 * (/^(c[xyz]|h[xz]|est)$/.test(k) ? .02 : 1) || abs(y[k] - c[k]) > 1e-3) vivo = true; }
    const p = Object.assign({}, c), J = f.j; let pies = null;
    if (!q) {
      // Vivo aunque no haga nada: respira, cambia de pierna cada tanto y parpadea.
      const r = reloj * 1.55 + (op.semilla || 0), re = sin(r); p.pi -= .75 * re; p.hi += .55 * sin(r - .5); p.aIy += .012 * re; p.aDy += .012 * sin(r - .2); p.est += .0035 * re; p.hl += .5 * sin(reloj * .61 + 1.3 * (op.semilla || 1)); p.qg += (car.cola === undefined ? 9 : car.cola) * sin(reloj * .85 + (op.semilla || 0)); p.qc += 5 * sin(reloj * .85 - 1.1 + (op.semilla || 0));
      if (reloj > cambio) { cambio = reloj + 2.6 + 2.4 * azar(); turno = -turno; } const pes = turno * (an ? 0 : 1); posa += (pes - posa) * (1 - exp(-dt * 2.4)); p.cx += posa * .013; p.cl += posa * -1.7; p.pl += posa * 2.1; p.hl += posa * -.9;
      if (reloj > parp + .17) parp = reloj + 2.6 + 3.4 * azar() * (azar() < .16 ? .1 : 1); const d = reloj - parp; if (d > 0 && d < .17) p.ab = mez(p.ab, -.02, 1 - (abs(d - .075) / .095) ** 2 * (d < .17 ? 1 : 0));
      if (an) { const m = an.mas; for (const k in m) if (k !== 'brazo') p[k] += m[k]; brazoAnda = m.brazo * .34; pies = an.va; }
      // Al andar los brazos se sueltan y acompañan, salvo el que lleva algo o va a la espalda (`lleva`).
      for (const l of ['I', 'D']) { const libre = an && !(gest['a' + l + 'x'] || gest['a' + l + 'y'] || (car.lleva || '').includes(l)); sueltos[l] += ((libre ? 1 : 0) - sueltos[l]) * (1 - exp(-dt * 9)); const suelto = sueltos[l]; if (suelto < .01) continue; const s = l === 'I' ? -1 : 1, b = an ? s * brazoAnda : 0, N0 = [s * .37, -.92 + abs(b) * .15, .12 + b]; ['x', 'y', 'z'].forEach((e, i) => { p['a' + l + e] = mez(p['a' + l + e], N0[i], suelto); }); p['e' + l] = mez(p['e' + l], 0, suelto); p['r' + l] = mez(p['r' + l], 0, suelto); }
    }
    const vu = va ? (q ? { y: lugar.y, r: lugar.r, g: lugar.g, k: 1, I: [-.012, -.19, -.12], D: [.012, -.235, -.03] } : volar(dt, p)) : null; if (golpe > 0) { golpe = max(0, golpe - dt / .32); if (!q) { p.cy -= .045 * sin(PI * golpe) ; p.pi += 5 * sin(PI * golpe); } }
    if (p.ab > .2) p.ab += lim(c.oy, -1, 1) * (c.oy > 0 ? .16 : .12); if (p.ab < 0) p.ab = 0;   // el párpado sigue a la mirada
    // Los pies se quedan donde pisaron: si el cuerpo se mueve, la rodilla cede.
    const pa = {}; for (const l of ['I', 'D']) { const w = pies ? pies[l] : [pisa[l].x, pisa[l].z, 0, pisa[l].g, 0, 0], e = enCuerpo(w[0], w[1]); pa[l] = [e[0], J['pie' + l][1] + w[2], e[1], (w[3] - lugar.g) / G, w[4], w[5]]; }
    // Lo que cuelga llega tarde: siente cuánto se acelera el cuerpo.
    if (!q && dt > 0) { const h = E.info.cabeza ? enSalon(p.cx, p.cz) : [lugar.x, lugar.z], now = [h[0], h[1], p.pi * G]; if (xAntes) { const ve = now.map((x, i) => (x - xAntes[i]) / dt), ac = ve.map((x, i) => lim((x - vAntes[i]) / dt, -9, 9)); vAntes = ve; const C = cos(lugar.g), S = sin(lugar.g), az2 = ac[0] * S + ac[1] * C, ax = ac[0] * C - ac[1] * S; golpeT = [az2 * .5 - ac[2] * .02, -ax * .5]; } xAntes = now;
      for (let i = 0; i < 2; i++) { const a = -78 * tela[i] - 5.4 * vt[i] + golpeT[i] * 6; vt[i] += a * dt; tela[i] = lim(tela[i] + vt[i] * dt, i ? -.4 : -.5, i ? .4 : .12); } p.qg += lim(-tela[1] * 60, -20, 20); p.oIr += tela[1] * 14; p.oDr -= tela[1] * 14; p.oIa -= tela[0] * 16; p.oDa -= tela[0] * 16; }
    let ll = null; for (const l of ['I', 'D']) { const a = llega[l]; if (!a) continue; a.k = q ? a.va : lim(a.k + (a.va ? dt : -dt) / a.d, 0, 1); const z = suave(a.k); a.s = q || a.d < .3 || a.s === undefined && a.k > .9 ? z : (a.s || 0) + (z - (a.s || 0)) * (1 - exp(-dt * 16)); if (!a.va && a.k <= 0 && a.s < .004) { delete llega[l]; continue; }      // con calma, si cambia de idea a medio camino no pega un tirón
      const e = enCuerpo(a.q[0], a.q[2]); (ll = ll || {})[l] = { p: [e[0], a.q[1], e[1]], k: a.s, cierra: a.c * a.s }; vivo = true; }
    E.poner(p, pa, [tela[0] + max(0, p.pi) * -.35 * G, tela[1]], ll, vu); sigue = false; calma = !vivo && !anda && !va && !golpe && !cola.length && !(reloj > parp && reloj < parp + .17); return !calma || !q;
  }
  const sueltos = { I: 0, D: 0 };      // si a mitad del paso empieza un gesto, el brazo pasa de uno a otro sin saltar
  let posa = 0, calma = false, brazoAnda = 0; apuntar(); for (const k of LLAVES) { c[k] = meta[k]; desde[k] = -9; }
  return {
    ficha: f, huesos: E.H, boca: E.B, info: E.info, lugar, paso, expresion, gesto, apunta, toca, postura, soltar, andar, avance, vuela, lleva,
    mirar(p) { mira = p; sigue = true; }, hablar(n) { vis = n === null || n === undefined ? null : SONIDO[n] || SONIDO[0]; sigue = true; },
    poner(x, z, g, y = 0, r = 0) { lugar.x = x; lugar.z = z; lugar.g = g; lugar.y = lugar.r = 0; va = null; golpe = 0; if (y > .01) { vuela({ x, z, g, y, r }); va.t = null; va.k = 1; va.base = { y, r }; lugar.y = y; lugar.r = r; } anda = null; xAntes = null; plantar(); sigue = true; }, parar() { if (anda) { anda = null; plantar(); } },
    get pose() { return Object.assign({}, c); }, get cara() { return expr; }, get andando() { return !!anda; }, get volando() { return !!va; }, get pendiente() { return sigue; }, get asentado() { return calma && !sigue; }, parpadea() { parp = reloj; }, get gestando() { return cola.length > 0; }, get reloj() { return reloj; },
    asentar(s = 2) { const n = Math.ceil(s / .02); for (let i = 0; i < n; i++) paso(.02); },
  };
}
return { HUESOS, N, NB, BOCA, NBOCA, CERO, LLAVES, EXPRESIONES, GESTOS, SONIDO, espejo, abrir, pesoDe, esqueleto, actor, giro, punto };
});
