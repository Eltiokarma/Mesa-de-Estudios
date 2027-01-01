/*
 * La pizarra mágica (docs/pizarra-viva.md): el compañero se para al costado y no tapa nada. El brazalete desplaza y acerca la pizarra;
 * el plumón, siempre en la derecha, escribe de lejos. La cámara no se mueve: lo que se mueve es lo que está escrito.
 *
 *   PizarraMagica.ventana(c, 'pc' | 'cel')      qué parte de lo escrito deja ver la pizarra, [x0, y0, x1, y1], si se pide la zona c
 *   PizarraMagica.cuadro(plan, t, vista)        lo mismo en el segundo t de una frase, a mitad del movimiento si hace falta
 *   PizarraMagica.director(actor, def, { mundo, alumno, quieto, vista })     lo actúa. Mismo trato que el director de pizarra-viva.js
 *
 * El plan de la frase es el de siempre (planear): con `def.magia` no viaja, y ninguna mano hace dos cosas a la vez. Mueve con la mano más cercana, la del plumón; si está escribiendo, con la otra; y para acercar o alejar, con las dos.
 * Ojo con los nombres del cuerpo: 'I' es el lado que se ve a la izquierda, o sea SU mano derecha.
 */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./pizarra-viva.js') : root.PizarraViva, n ? require('./personaje-guion.js') : root.PersonajeGuion, n ? require('./personaje.js') : root.Personaje); if (n) module.exports = api; else root.PizarraMagica = api; })(typeof self !== 'undefined' ? self : this, function (Viva, Guion, Cuerpo) {
'use strict';
const { min, max, abs, hypot, sin, cos, tanh, PI } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const W = 236, H = 90, NADA = 1 / 9;
/* El encuadre, en centímetros de la pizarra del salón. ver: lo que deja ver la cámara · R: donde se escribe, que es todo menos el sitio de él ·
   tam: su tamaño · cerca y lejos: dónde se para para trabajar y para mirar el conjunto. */
const PLANO = {
  pc: { ver: [72, -27, 298, 96], R: [81, 5.5, 223, 84.5], tam: .8, cerca: 253, lejos: 262, z: .1 },
  cel: { ver: [136, -34.6, 248, 107.3], R: [142.5, 3, 226, 87], tam: .4, cerca: 221, lejos: 222, z: .3 },
};
const zona = (c, vista) => { const z = (c && !Array.isArray(c) && typeof c === 'object' ? c[vista] || c.pc : c) || 'todo'; return z === 'todo' ? [0, 0, W, H] : z; };
/** Qué parte de lo escrito ocupa la pizarra entera cuando la zona c llena la parte libre. */
function ventana(c, vista) { const [a, b, x, y] = zona(c, vista), R = PLANO[vista].R, k = min((R[2] - R[0]) / (x - a), (R[3] - R[1]) / (y - b)), x0 = (a + x) / 2 - (R[0] + R[2]) / 2 / k, y0 = (b + y) / 2 - (R[1] + R[3]) / 2 / k; return [x0, y0, x0 + W / k, y0 + H / k]; }
/** De una ventana a otra. El tamaño cambia en proporción, para que se acerque parejo y no de golpe al final. */
function entre(p, q, u) { if (u <= 0) return p; if (u === 1) return q; const a = p[2] - p[0], b = q[2] - q[0], s = abs(b - a) < 1 ? u : (a * Math.pow(b / a, u) - a) / (b - a); return p.map((x, i) => mez(x, q[i], s)); }
function cuadro(P, t, vista, quieto) { const c = Viva.camara(P, t, quieto); return rumbo(P.def, ventana(c.de, vista), ventana(c.a, vista), c.u, c.r); }
/** El camino de una vista a la otra: recto, o en curva si es de quien la lleva como en el agua (`onda`). r: cuánto del tiempo va, de 0 a 1. */
function rumbo(def, w0, w1, e, r = e) { const w = entre(w0, w1, e), E = ESTILOS[def.quien]; if (!E || !E.onda || !(r > 0 && r < 1)) return w; const k = w[2] - w[0], dx = (w1[0] + w1[2] - w0[0] - w0[2]) / 2, dy = (w1[1] + w1[3] - w0[1] - w0[3]) / 2, l = hypot(dx, dy); if (l < 4) return w; const a = .035 * k * sin(PI * r) ** 2 * min(1, l / 60), x = -dy / l * a, y = Math.abs(dx) / l * a; return [w[0] + x, w[1] - y, w[2] + x, w[3] - y]; }
const GUARDA = new WeakMap();      // mientras nada se mueve, la luz no se vuelve a calcular
/** Cuánta luz le toca a cada pieza si se está mirando la zona c: 1 si cae adentro, 0 si queda afuera o cortada en el borde. Si está apagada y el marco o él la cortarían, desaparece (NADA). Lo grande, como un camión, se deja ver aunque no entre todo. */
function dentro(def, S, c, vista) {
  const z = zona(c, vista); if (z[2] - z[0] >= W) return {}; const cual = z + vista, hay = JSON.stringify(S.V) + Object.keys(S.u).filter(k => S.u[k] > 0), ya = GUARDA.get(def) || {}; if (ya[cual] && ya[cual].hay === hay) return ya[cual].r; const r = {}; ya[cual] = { hay, r }; GUARDA.set(def, ya); const v = ventana(c, vista), R = PLANO[vista].R, k = (v[2] - v[0]) / W, tope = v[0] + (R[2] + 4) * k; const [a, b, x, y] = [z[0] - 3, z[1] - 4, z[2] + 3, z[3] + 4];
  for (const id in def.piezas) { if (!(S.u[id] > 0)) continue; const q = Viva.cajaDe(def, id, S.V); if (q[2] < q[0]) continue; const m = max(q[0], a), n = max(q[1], b), an = q[2] - q[0] + 2, al = q[3] - q[1] + 2, i = max(0, min(q[2], x) - m + 2) * max(0, min(q[3], y) - n + 2); const u = suave((i / min(an * al, max(an, x - a) * al, an * max(al, y - b), (x - a) * al, an * (y - b)) - (/^(imagen|granos)$/.test(def.piezas[id].tipo) && an > .4 * (x - a) ? .3 : .68)) / .28); const t = def.piezas[id].tipo, g = def.piezas[id].velo ? def.piezas[id].g / 2 : 0, corta = q[0] < v[0] + PLANO[vista].ver[0] * k || q[2] > tope || q[1] - g < v[1] || q[3] + g > v[3]; r[id] = !corta ? u : t === 'texto' || g || t === 'trazo' && u < .97 || t === 'imagen' && u < .5 ? -NADA : u - NADA * (1 - u); } 
  // Un renglón escrito en varias partes se va entero.
  const juntos = {}; for (const id in r) { const p = def.piezas[id]; if (p.letras) (juntos[p.t + p.y] = juntos[p.t + p.y] || []).push(id); } for (const l of Object.values(juntos)) { const m = min(...l.map(id => r[id])); for (const id of l) r[id] = m; }
  return r;
}
/** La luz en el segundo t: pasa de una zona a la otra junto con el movimiento. Lo que está haciendo siempre se ve. */
function luz(P, S, t, vista, quieto, activa) { const c = Viva.camara(P, t, quieto), p = c.u < 1 ? dentro(P.def, S, c.de, vista) : null, q = c.u > 0 ? dentro(P.def, S, c.a, vista) : null, r = {}; for (const k in S.u) if (S.u[k] > 0) { const x = p ? (p[k] === undefined ? 1 : p[k]) : 1, y = q ? (q[k] === undefined ? 1 : q[k]) : 1; r[k] = !p ? y : !q ? x : mez(x, y, c.u); } if (activa) for (const k of [].concat(activa.a.que || [])) r[k] = 1; return r; }
/** Un punto de lo escrito, en centímetros de la pizarra del salón. */
const enTabla = ([a, b, c, d], x, y) => [(x - a) / (c - a) * W, (y - b) / (d - b) * H];

// ---------- El cuerpo ----------
const PUBLICO = -.16, TABLA = -.62;            // hacia dónde gira: al alumno, o a la pizarra sin darle la espalda
const ALZA = .34, PREPARA = .5, SUELTA = .34;            // la mano se alza y toma antes de mover, y se abre después
/* Cada uno mueve la pizarra a su manera. palma: la empuja con la mano abierta, en vez de cerrarla y jalarla · w y z: qué tan firme llega la mano y cuánto se pasa ·
   barre: cuánto se abre el brazo, en grados · cuerpo: cuánto lo acompaña con el cuerpo · firme: se planta, y no se da vuelta por una pausa corta ·
   abierta: mueve las cosas sin cerrar la mano · onda: la mano hace un rizo al correr la pizarra, como en el agua · hoja: la corre por arriba, como quien pasa una página ·
   compas: el brazo estirado es el radio y la mano traza el arco · orejas: también hablan · mece: la corre con el peso, de un pie al otro · desliza: cuenta pasando el índice, sin levantarlo ·
   seco: un gesto corto y preciso, y el resto del cuerpo quieto · brio: cuánto más pone el cuerpo · quiebra: cambia de rumbo a mitad de camino · pluma: qué tan amplio mueve el plumón. */
const ESTILOS = { tilo: { palma: 0, w: 13, z: .64, cuerpo: 1 }, bruna: { palma: 1, w: 21, z: .95, cuerpo: .3, firme: 1, abierta: 1, pluma: .8 }, neri: { w: 14, z: .58, cuerpo: 1.15, abierta: 1, onda: 1, pluma: 1.7 }, iris: { w: 10, z: .92, cuerpo: .35, firme: 1, abierta: 1, hoja: 1 }, mara: { w: 16, z: .8, cuerpo: .5, abierta: 1, hoja: 1, compas: 1, orejas: 1 }, luma: { w: 9, z: .95, cuerpo: .5, abierta: 1, mece: 1, desliza: 1 }, nox: { w: 22, z: .95, cuerpo: .2, firme: 1, abierta: 1, seco: 1 }, faro: { w: 13, z: .56, cuerpo: 1.4, abierta: 1, brio: 1.4, quiebra: 1, pluma: 1.25 } };
/** La derecha lleva el plumón: si en su postura de siempre esa mano va a la cintura, aquí va la otra. */
const diestra = f => (f.reposo && f.reposo.eI ? Object.assign({}, f, { reposo: Cuerpo.espejo(f.reposo) }) : f);
/** Lo que llevaba en la mano del plumón pasa a su costado izquierdo: el libro de Iris va bajo el ala, colgado de la cadera. */
function guarda(m, f) {
  if (f.id !== 'iris') return m; const es = i => Cuerpo.N.manI === m.hue[4 * i] && /^(140,63,58|243,234,214|224,180,90)$/.test([m.col[4 * i], m.col[4 * i + 1], m.col[4 * i + 2]].join()), va = new Uint8Array(m.n);
  for (let i = 0; i < m.n; i++) if (es(i)) { va[i] = 1; m.pos[3 * i] = -m.pos[3 * i] - .035; m.pos[3 * i + 1] += .03; m.pos[3 * i + 2] -= .02; m.nor[3 * i] *= -1; for (let k = 0; k < 4; k++) m.hue[4 * i + k] = Cuerpo.N.cadera; }
  for (let i = 0; i + 2 < m.ix.length; i += 3) if (va[m.ix[i]]) { const t = m.ix[i + 1]; m.ix[i + 1] = m.ix[i + 2]; m.ix[i + 2] = t; } return m;
}
// ---------- Las dos manos: las usan la pizarra y los mundos 3D ----------
/* Cada cosa va con la mano que le queda más cerca; si son dos o más trabajan las dos, y con cuatro cada una lleva dos. Todo en los metros de él, de frente: 'I' es el lado de x negativa. */
/** Dónde queda la muñeca para llevar algo hacia q desde el hombro h. Hacia su lado se estira; si cruza por delante va corta, y si apunta alto se abre, para no taparse la cara. */
function brazo(l, h, q, r = .28) { const s = l === 'I' ? -1 : 1, dx = q[0] - h[0], dy = q[1] - h[1], n = hypot(dx, dy) || 1, c = s * dx / n, y = lim(dy / n, -.55, .8), x = mez(c > 0 ? max(c, .3) : .42 * c, .62, suave((y - .2) / .4)), w = hypot(x, y, .42); return [h[0] + s * r * x / w, h[1] + r * y / w - (y < 0 ? 0 : .02), h[2] + r * .42 / w]; }
/** Qué mano lleva cada cosa y dónde se pone: los puntos → { r: ['I', 'D', …], b: { I, D }, gira }. Prueba los repartos y se queda con el de líneas que no se cruzan y son más cortas.
    `antes`: el de hace un rato; no cambia de mano por una diferencia chica. Si son varias y todas quedan al mismo lado, se voltea hacia allá (`gira`, −1 o 1): la mano de ese lado va alta, y la otra, baja y delante del pecho. */
const cruzan = (a, b, c, d) => { const g = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0; };
function reparte(qs, h, antes = []) {
  const n = qs.length, xs = qs.map(q => q[0]), gira = n > 1 ? (max(...xs) < .12 ? -1 : min(...xs) > -.12 ? 1 : 0) : 0, cerca = gira < 0 ? 'I' : 'D'; let r = [], b = { I: null, D: null }, menos = Infinity;
  const pone = (l, qs) => { const m = brazo(l, h[l], [0, 1].map(i => qs.reduce((a, q) => a + q[i], 0) / qs.length)), o = h[cerca]; return !gira ? m : l === cerca ? [m[0], max(m[1] + .03, o[1] + .05), m[2]] : [gira * .07, o[1] - .17, o[2] + .27]; };
  for (let k = 0; n && k < 1 << n; k++) {
    const p = qs.map((_, i) => 'ID'[k >> i & 1]), de = l => qs.filter((_, i) => p[i] === l), A = de('I'), B = de('D'); if (n > 1 && (!A.length || !B.length) || A.length > 2 || B.length > 2) continue; const c = { I: A.length ? pone('I', A) : null, D: B.length ? pone('D', B) : null }; let t = 0;
    qs.forEach((q, i) => { const m = c[p[i]]; t += hypot(q[0] - m[0], q[1] - m[1]) - (antes[i] === p[i] ? .05 : 0); }); for (const q of A) for (const w of B) if (cruzan(c.I, q, c.D, w)) t += 9; if (t < menos - 1e-9) { menos = t; r = p; b = c; }
  } return { r, b, gira };
}
/** La luz va derecho de la mano a la cosa, con la manera de cada quien en chico: Bruna recta, Neri en onda, Faro con un quiebre, los demás apenas en arco. `k`: con varias a la vez, más chico, para que no se enreden. */
const zig = z => (z < .3 ? z / .3 : z < .62 ? 1 - (z - .3) / .16 : z < .9 ? -1 + (z - .62) / .19 : .47 * (1 - (z - .9) / .1));
function camino(a, b, z, t, luz, k = 1) { const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), s = sin(PI * z), y = luz === 'recta' ? 0 : luz === 'quiebra' ? zig(z) * min(L * .04, .13) : luz === 'onda' ? s * (min(L * .025, .1) + sin(z * 3 * PI - t * 5) * min(L * .022, .07)) : s * min(L * .05, .2); return [mez(a[0], b[0], z), mez(a[1], b[1], z) + y * k, mez(a[2], b[2], z)]; }
const LARGO = .285;                            // hasta dónde llega el brazo, sin estirarse del todo
function director(actor, def, op = {}) {
  const E = ESTILOS[def.quien] || ESTILOS.tilo, corre = Viva.manera(def).corre, quieto = () => !!op.quieto && !!op.quieto(), mundo = op.mundo, vista = () => (op.vista ? op.vista() : 'pc'), pl = () => PLANO[vista()];
  let P = null, S = op.S || { V: Object.assign({}, def.inicio), u: {} }, antes = 0, cola = [], kg = 0, fijo = false, viendo = '', util = { I: null, D: null, P: null }, turnos = [], caras = [], reloj = 0, lejos = true, lento = null, pasa = null, mh = 'D', ant = [];
  // Cada mano llega con un poco de peso: persigue su punto, se pasa apenas y se asienta. El codo y la muñeca salen de ahí.
  const manos = { I: null, D: null };
  function lleva(l, q, dt, w = 17, z = .72) { let m = manos[l]; if (m && actor.reloj - m.t > .42) m = null; if (!m || quieto()) { const o = actor.lugar, b = actor.info.mano[l], C = cos(o.g), s = sin(o.g); m = manos[l] = quieto() || !b ? { p: q.slice(), v: [0, 0, 0] } : { p: [o.x + b[0] * C + b[2] * s, b[1], o.z - b[0] * s + b[2] * C], v: [0, 0, 0] }; } const n = Math.ceil(dt / .01), h = dt / (n || 1); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) { m.v[i] += (w * w * (q[i] - m.p[i]) - 2 * z * w * m.v[i]) * h; m.p[i] += m.v[i] * h; } m.t = actor.reloj; return m; }      // si la vuelve a alzar antes de bajarla del todo, sigue desde donde iba
  const hombro = l => { const o = actor.lugar, h = actor.info.hombro[l], C = cos(o.g), s = sin(o.g); return [o.x + h[0] * C + h[2] * s, h[1], o.z - h[0] * s + h[2] * C]; };
  const alcanza = (h, q) => { const d = q.map((x, i) => x - h[i]), n = hypot(...d); return n > LARGO ? h.map((x, i) => x + d[i] / n * LARGO) : q; };
  /** El brazo gira desde el hombro, así la mano viaja en arco: az, en grados, hacia dónde (0 es al alumno, + a la derecha); al, cuánto se alza (menos si cruza por delante, para no taparse la cara); r, cuánto se estira. */
  const arco = (h, az, al, r) => { const A = az * PI / 180, L = (al + .45 * min(0, az)) * PI / 180; return [h[0] + r * sin(A) * cos(L), h[1] + r * sin(L), h[2] + r * cos(A) * cos(L)]; };
  /** Lo mismo con cualquiera de las dos manos (mh): `c` es hacia afuera de ese lado y `s`, hacia la derecha de quien mira. La que queda junto a la pizarra se estira hacia ella. */
  const hacia = (h, c, s, al, r) => { const k = mh === 'I' ? -1 : 1, q = k < 0 ? arco([0, 0, 0], c + 42 - .55 * s, al * .8 - 4, r + .02) : arco([0, 0, 0], c + s, al, r); return [h[0] + k * q[0], h[1] + q[1], h[2] + q[2]]; };
  /** ¿Con cuál corre la pizarra? Con la del plumón, que es la más cercana, salvo que esté escribiendo a la vez. */
  const conCual = c => (P.l.some(r => r.util === 'plumon' && r.t0 < c.t + .8 * c.dura && r.t1 > c.t - .15) ? 'D' : 'I');
  const mira = (a, p) => { if (a === 'alumno') { if (viendo !== a) actor.mirar(op.alumno()); } else actor.mirar(p); viendo = a; };
  const suelta = () => { if (fijo) { fijo = false; actor.soltar(); } };
  const sitio = () => mundo(lejos ? pl().lejos : pl().cerca, 0, pl().z);
  /** Se acomoda con pasos de verdad: nunca gira ni se corre patinando. */
  function pisa(g, ya) { const s = sitio(), l = actor.lugar, dx = abs(l.x - s[0]), dg = abs(l.g - g); if (ya || quieto()) { if (dx > .01 || dg > .01) actor.poner(s[0], s[2], g); return; } if (actor.andando || dx < .06 && dg < .22) return; actor.andar(dx < .06 ? [[l.x, l.z]] : [[s[0], s[2]]], { frente: true, giro: g, prisa: .92 }); }

  /** La derecha escribe en el aire lo mismo que aparece allá: el plumón apunta y el trazo sale de su punta. */
  function escribe(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .012 + p.aire * .05), R = pl().R, h = hombro('I'), k = 1 - Math.exp(-dt / .3); if (!lento || hypot(lento[0] - s[0], lento[1] - s[1]) > 60) lento = s.slice(); lento = lento.map((x, i) => mez(x, s[i], quieto() ? 1 : k));
    const a = (lento[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (lento[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, f = x => .085 * tanh(x / 100 / pl().tam * 1.1 / .085), G = E.pluma || 1, q = [h[0] - .195 + .035 * G * a + f(s[0] - lento[0]) * mez(1, G, .6) + .014 * p.aire * G, h[1] - .015 + .05 * mez(1, G, .7) * b + f(s[1] - lento[1]) * mez(1, G, .6) + .016 * p.aire * G, h[2] + .13];
    const m = lleva('I', alcanza(h, q), dt, 22, .8); actor.toca('I', m.p, .92, ALZA); util.I = { T, s, aire: p.aire, tinta: p.tinta, k: 1 }; return { a, b, v: m.v };
  }
  /** La mano toma algo de lejos (arrastrar, sembrar, soltar) o lo limpia con la palma abierta. */
  function mueve(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .02), R = pl().R, h = hombro(mh), a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, limpia = p.util === 'mota', k = 1 - Math.exp(-dt / .35); if (!pasa || hypot(pasa[0] - s[0], pasa[1] - s[1]) > 70) pasa = s.slice(); pasa = pasa.map((x, i) => mez(x, s[i], quieto() ? 1 : k)); const vx = 30 * tanh((s[0] - pasa[0]) / 16), vy = 14 * tanh((s[1] - pasa[1]) / 12);
    const m = lleva(mh, hacia(h, E.palma ? 2 : 10, E.palma ? (vista() === 'cel' ? 12 : 28) * lim(a, -1.1, 1.1) + vx * .6 : 44 * lim(a, -1.1, 1.1) + vx, 6 + 20 * lim(b, -1, 1) + vy, limpia ? .27 : .24), dt, 14, .7); actor.toca(mh, m.p, limpia || E.abierta ? 0 : .8 * (1 - p.aire), ALZA); util.D = { m: mh, T, s, aire: p.aire, k: 1 - .8 * p.aire, limpia }; return { a, b, v: mh === 'I' ? [-m.v[0], m.v[1], m.v[2]] : m.v };
  }
  /** El gesto que mueve la pizarra: alza la mano, la cierra, y lo escrito va con ella. Hacia él, se acerca; empujando, se aleja; de lado, se corre. */
  function jala(c, t, dt) {
    const v = vista(), R = pl().R, w0 = ventana(c.de, v), w1 = ventana(c.a, v), z = zona(c.a, v), g = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], s0 = enTabla(w0, ...g), s1 = enTabla(w1, ...g), cerca = Math.log((w0[2] - w0[0]) / (w1[2] - w1[0]));
    // Cuánto barre: hacia su lado si acerca o corre a la derecha, hacia la pizarra si aleja o corre a la izquierda. Nunca menos de un gesto que se note.
    if (E.hoja) return hojea(c, t, dt, { w0, w1, g, s0, s1, cerca }); if (E.palma) return empuja(c, t, dt, { w0, w1, g, s0, s1, cerca }); const zo = lim(cerca / .55, -1, 1), px = lim((s1[0] - s0[0]) / 90, -1, 1), py = lim((s1[1] - s0[1]) / 45, -1, 1); let A = 40 * zo + 48 * px; A = (A < 0 ? -1 : 1) * lim(abs(A), 32, 64); const m = [A / 64, py];
    const u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / SUELTA), h = hombro(mh), atras = -.13 * sin(PI * lim((t - c.t + .3) / .42, 0, 1)), av = e - .5 + atras;
    if (E.seco) { const s = A < 0 ? -1 : 1, q = hacia(h, 12, 17 * s * (e - .5) * 2, 10 + 9 * py * (e - .5) * 2 + 5 * sin(PI * e), mez(.2, .25, pre)), o = lleva(mh, q, dt, E.w, E.z), z = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(z[0], R[0] + 5, R[2] - 5), lim(z[1], R[1] + 5, R[3] - 5)]; actor.toca(mh, o.p, 0, .24); util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, py], e, pre, post, av: e - .5, seco: 1 }; }
    // Faro la lleva en zigzag: amaga hacia el otro lado, corta en diagonal, se pasa y regresa.
    if (E.quiebra) { const s = A < 0 ? -1 : 1, k = vista() === 'cel' ? .7 : 1, z = quieto() ? 1 : u, L = [[0, -.55, -4], [.16, -1, 14], [.42, .25, -6], [.68, 1.12, 20], [1, .8, 8]], i = L.findIndex(q => z <= q[0]) || 1, p = L[i - 1], q = L[i], v = suave((z - p[0]) / (q[0] - p[0])), o = lleva(mh, hacia(h, 14, 38 * k * s * mez(p[1], q[1], v), mez(p[2], q[2], v) + 14 * py * av * 2, mez(.2, .275, pre) - .05 * (1 - pre)), dt, 25, .62); actor.toca(mh, o.p, 0, .2); const g1 = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(g1[0], R[0] + 5, R[2] - 5), lim(g1[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, py], e: z, pre, post, av: mez(p[1], q[1], v) / 2, brinco: sin(PI * lim((z - .3) / .5, 0, 1)) }; }
    const rizo = E.onda ? sin(PI * e) : 0, q = hacia(h, 8, A * av * 2 + 15 * rizo * cos(2 * PI * e), 8 + 16 * py * av * 2 + 14 * sin(PI * e) - 10 * post + 17 * rizo * sin(2 * PI * e), mez(.25, zo > 0 ? .285 - .09 * e : .195 + .09 * e, abs(zo)) - .05 * (1 - pre)), o = lleva(mh, q, dt, E.w, E.z), puño = suave((t - c.t + .2) / .2) * (1 - suave((t - c.t - c.dura + .05) / .2)); actor.toca(mh, o.p, E.abierta ? 0 : .92 * puño, ALZA);
    const s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), puño: E.abierta ? 0 : puño, onda: E.onda ? e : undefined, zoom: cerca }; return { m, e, pre, post, av };
  }
  /** Lo mismo, con la palma abierta: carga corto, empuja derecho, frena en seco y la baja. Lo escrito va con el canto de su mano. */
  function empuja(c, t, dt, { w0, w1, g, s0, s1, cerca }) {
    const R = pl().R, h = hombro(mh), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / (PREPARA * .8)), post = suave((t - c.t - c.dura - .16) / SUELTA), px = lim((s1[0] - s0[0]) / 60, -1, 1), py = lim((s1[1] - s0[1]) / 32, -1, 1), zo = lim(cerca / .5, -1, 1), lado = abs(px) > .3 ? px : 0;
    // De lado, el brazo barre; hacia arriba o abajo, sube o baja; si acerca, la trae hacia ella, y si aleja, la empuja.
    const q = hacia(h, 4 - 10 * (1 - abs(lado)), 34 * lado * (e - .5) * 2, 2 + 26 * py * (e - .5) * 2 + 6 * sin(PI * e), mez(.2, zo > .15 && !lado ? .285 - .1 * e : .185 + .1 * e, pre)), o = lleva(mh, q, dt, E.w, E.z); actor.toca(mh, o.p, 0, .26);
    const plana = abs(px) <= abs(py), zd = zona(c.de, vista()), s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), g[0], plana ? (py > 0 ? zd[1] - 2 : zd[3] + 2) : g[1]), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: plana ? 2 : 1, zoom: cerca }; return { m: [px, py], e, pre, post, av: e - .5, palma: 1, freno: sin(PI * lim((t - c.t - c.dura * .8) / .4, 0, 1)) };
  }
  /** Como quien pasa una página: el ala sube, viaja por arriba y baja del otro lado, sin apuro. */
  function hojea(c, t, dt, { w0, w1, g, s0, s1, cerca }) {
    const R = pl().R, h = hombro(mh), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / (SUELTA * 1.4)), px = lim((s1[0] - s0[0]) / 60, -1, 1), s = px > .2 || abs(px) <= .2 && cerca > 0 ? 1 : -1, k = vista() === 'cel' ? .55 : 1;
    const q = E.compas ? radio(h, s > 0 ? mez(128, 18, e) : mez(18, 128, e), mez(.2, .27, pre)) : hacia(h, 14, 34 * k * s * (e - .5) * 2, 0 + 40 * sin(PI * e) - 6 * post, mez(.2, .265, pre)), o = lleva(mh, q, dt, E.w, E.z); actor.toca(mh, o.p, 0, .4);
    const z = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(z[0], R[0] + 5, R[2] - 5), lim(z[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, 0], e, pre, post, av: e - .5, hoja: 1 };
  }
  /** El brazo como un radio: la mano queda en el ángulo a, visto de frente. Lo que cruza por delante va más corto, para no taparse la cara. */
  const radio = (h, a, r) => { if (mh === 'I') a = 180 - a; const c = cos(a * PI / 180), s = sin(a * PI / 180), x = c > 0 ? c : .42 * c, n = hypot(x, s, .42), f = mh === 'I' ? -1 : 1; return [h[0] + f * (r * x / n + (s < 0 ? -.05 * s : 0)), h[1] + r * s / n + (c < 0 ? .07 * c * (1 - abs(s)) : 0), h[2] + r * .42 / n]; };
  /** Gira algo de lejos: la mano da la vuelta con ello alrededor de su centro. */
  function rota(p, w, dt) {
    const s = enTabla(w, p.x, p.y), o = enTabla(w, ...p.gira), h = hombro(mh), k = vista() === 'cel' ? .6 : 1, g = p.desde === undefined ? 200 + p.vuelta * p.u : p.desde + p.vuelta * p.u, A = g * PI / 180, q = lleva(mh, E.compas ? radio(h, g, .27) : hacia(h, 16, 24 * k * cos(A), 14 + 24 * sin(A), .25), dt, 20, .8); actor.toca(mh, q.p, 0, .3);
    util.D = { m: mh, T: mundo(s[0], s[1], .02), O: mundo(o[0], o[1], .02), s, aire: 0, k: 1, limpia: 0, gira: p.u, vuelta: p.vuelta }; return { c: cos(A), s: sin(A) };
  }
  /** Traslada con las dos manos, parejas, sin soltar lo que hay entre ellas. */
  function traslada(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), s = enTabla(w, p.x, p.y), R = pl().R, a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, hy = (hombro('I')[1] + hombro('D')[1]) / 2, x = .05 + .07 * lim(a, -1, 1), y = hy - .03 + .07 * lim(b, -1, 1);
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = x + d * .085, o = lleva(q, [l.x + X * C + .23 * S, y - d * .05, l.z - X * S + .23 * C], dt, 18, .75); actor.toca(q, o.p, 0, .3); }
    util.P = { mano: 1, T: mundo(s[0], s[1], .02), k: suave(p.u * 6), varias: [{ m: 'I', T: mundo(s[0] - 5, s[1] + 3, .02) }, { m: 'D', T: mundo(s[0] + 5, s[1] - 3, .02) }] }; return { a, b };
  }
  /** Proyecta: las manos salen juntas del punto y se separan en escuadra, una de costado y la otra derecho hacia abajo (o hacia arriba, si el punto está debajo del eje). */
  function proyecta(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, c = suave((v - .25) / .55), a = enTabla(w, p.x, p.y), x = enTabla(w, ...p.proy[0]), y = enTabla(w, ...p.proy[1]), sx = y[0] < a[0] ? -1 : 1, sy = x[1] < a[1] ? -1 : 1, hy = (hombro('I')[1] + hombro('D')[1]) / 2, lado = sx < 0 ? 'I' : 'D';
    for (const q of ['I', 'D']) { const d = q === 'I' ? -1 : 1, X = .055 + d * .05 + (q === lado ? sx * .14 * c : 0), Y = hy + .01 - sy * .06 + (q === lado ? 0 : sy * .17 * c), o = lleva(q, [l.x + X * C + .24 * S, Y, l.z - X * S + .24 * C], dt, 18, .8); actor.toca(q, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(a[0], a[1], .02), X: mundo(x[0], x[1], .02), Y: mundo(y[0], y[1], .02), c, k: suave(v * 6) }; return { c, lado, sy };
  }
  /** Encuadra: las manos salen juntas y se abren hacia dos esquinas, arriba a un lado y abajo al otro. */
  function encuadra(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, c = suave((v - .3) / .5), s = enTabla(w, p.x, p.y), hy = (hombro('I')[1] + hombro('D')[1]) / 2;
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = .02 + d * mez(.045, .16, c), Y = hy - .01 - d * mez(.01, .085, c), o = lleva(q, [l.x + X * C + .235 * S, Y, l.z - X * S + .235 * C], dt, 20, .9); actor.toca(q, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(s[0], s[1], .02), k: suave(v * 6) * (1 - .6 * c) }; return { c };
  }
  /** Elige: un camino en cada palma, hacia arriba. Los sopesa, y el que se descarta se va hacia abajo y afuera con la mano dada vuelta. */
  function elige(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, q = p.elige, a = enTabla(w, ...q.a), b = enTabla(w, ...q.b), hy = (hombro('I')[1] + hombro('D')[1]) / 2, bota = q.fuera ? suave((v - .52) / .26) : 0, pesa = .028 * sin(PI * 2 * lim((v - .16) / .4, 0, 1)), malo = q.fuera === 'a' ? 'I' : 'D';
    for (const [m, d] of [['I', -1], ['D', 1]]) { const es = q.fuera && m === malo, X = d * (.17 + (es ? .07 * bota : -.03 * bota)), Y = hy - .05 + d * pesa * (1 - bota) + (es ? -.15 : .035) * bota, o = lleva(m, [l.x + X * C + .2 * S, Y, l.z - X * S + .2 * C], dt, E.w + 4, .74); actor.toca(m, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(...(q.fuera ? q.fuera === 'a' ? a : b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), .02), A: mundo(a[0], a[1], .02), B: mundo(b[0], b[1], .02), fuera: q.fuera, bota, k: suave(v * 6) }; return { bota, malo, d: malo === 'I' ? -1 : 1, hay: !!q.fuera, pesa: pesa / .028 };
  }
  /** Cuenta con la mano: un golpecito por cada cosa. */
  function golpea(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .02), R = pl().R, h = hombro(mh), a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, g = p.golpe >= 0 ? Math.exp(-5 * p.golpe) : 0;
    const o = lleva(mh, hacia(h, -4, (vista() === 'cel' ? 14 : 26) * lim(a, -1, 1) + 5 * (p.n % 2), 14 + 12 * lim(b, -1, 1) + (E.desliza ? 0 : 22 * p.aire - 9 * g), .25 + (E.desliza ? .02 : .03 * g)), dt, E.desliza ? 13 : 24, .85); actor.toca(mh, o.p, 0, .24); util.D = { m: mh, T, s, aire: p.aire, k: 1, golpe: p.golpe, n: p.n }; return { a, b, g: E.desliza ? .25 * g : g };
  }
  /** Acerca o aleja la pizarra con las dos manos: se abren para acercarla y se juntan para alejarla, cada quien a su manera. */
  function estira(c, t, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = vista(), R = pl().R, w0 = ventana(c.de, v), w1 = ventana(c.a, v), z = zona(c.a, v), g = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], cerca = Math.log((w0[2] - w0[0]) / (w1[2] - w1[0])), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / SUELTA);
    const a = cerca > 0 ? e : 1 - e, hy = (hombro('I')[1] + hombro('D')[1]) / 2, tam = E.seco ? .11 : E.palma ? .14 : .165, alto = E.onda ? .05 * sin(2 * PI * e) : E.quiebra ? .05 * sin(3 * PI * e) : E.hoja ? .07 * sin(PI * e) : 0;
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = -.02 + d * mez(.055, tam, a), Y = hy - .02 + .03 * a + (E.hoja ? alto : d * alto), o = lleva(q, [l.x + X * C + .24 * S, Y, l.z - X * S + .24 * C], dt, E.w + 2, E.z); actor.toca(q, o.p, 0, .28); }
    const s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)], k = pre * (1 - post); util.D = { m: 'ID', T: mundo(en[0], en[1], .02), s: en, aire: 0, k, limpia: 0, zoom: cerca, varias: ['I', 'D'].map((m, i) => ({ m, T: mundo(lim(en[0] + (i ? 1 : -1) * mez(7, 20, a), R[0] + 2, R[2] - 2), en[1], .02) })) }; return { dos: 1, a, k, e };
  }
  /** Señala o lleva de una a cuatro cosas a la vez: cada una con la mano que le queda más cerca. */
  function varias(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), T = p.varias.map(q => { const s = enTabla(w, ...q); return mundo(s[0], s[1], .02); }), H = actor.info.hombro, r = reparte(T.map(q => [(q[0] - l.x) * C - (q[2] - l.z) * S, q[1], 0]), { I: H.I, D: H.D }, ant); ant = r.r;
    for (const m of ['I', 'D']) if (r.b[m]) { const [x, y, z] = r.b[m], o = lleva(m, [l.x + x * C + z * S, y, l.z - x * S + z * C], dt, E.w + 4, E.z); actor.toca(m, o.p, 0, .28); } else actor.toca(m, null, 0, .3);
    const k = 1 - p.aire; util.D = { m: ['I', 'D'].filter(m => r.b[m]).join(''), T: mundo(...enTabla(w, p.x, p.y), .02), aire: p.aire, k, limpia: 0, varias: T.map((q, i) => ({ m: r.r[i], T: q })) }; return { gira: r.gira, dos: r.b.I && r.b.D };
  }
  /** Enfrenta las palmas: una por cada lado. Si pesan igual quedan a la misma altura y se juntan; si no, una baja y la otra sube, como una balanza. */
  function palmas(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), s = sin(l.g), hy = (hombro('I')[1] + hombro('D')[1]) / 2, v = quieto() ? 1 : p.v, k = suave((v - .3) / .25), j = p.dif ? 0 : suave((v - .62) / .16), en = (x, y, z) => [l.x + x * C + z * s, y, l.z - x * s + z * C], A = mez(.2, .06, j);
    for (const [q, d] of [['I', -1], ['D', 1]]) { const y = hy - .03 + .055 * k * p.dif * d, o = lleva(q, en(d * A, y, .235), dt, E.mece ? 12 : 20, .85); actor.toca(q, o.p, 0, .28); }
    const a = enTabla(w, ...p.a), b = enTabla(w, ...p.b); util.P = { a: mundo(a[0], a[1], .03), b: mundo(b[0], b[1], .03), dif: p.dif, k: suave(v / .2), baja: k, junta: j }; return { k, j };
  }
  /** En qué ratos trabaja mirando la pizarra. Si la pausa es corta no se da vuelta. */
  const ratos = p => { const l = [...p.l.filter(r => r.util !== 'palmas').map(r => [r.t0 - .5, r.t1 + .45]), ...p.cam.map(c => [c.t - PREPARA, c.t + c.dura + .3])].sort((a, b) => a[0] - b[0]), r = []; for (const q of l) { const u = r[r.length - 1]; if (u && q[0] - u[1] < 1.7) u[1] = max(u[1], q[1]); else r.push(q.slice()); } return r; };
  function empieza(plan) {
    P = plan; kg = 0; antes = 0; const f = P.f, c = Guion.CARAS[f.cara] || Guion.CARAS.calma; actor.expresion(c[0]); turnos = ratos(P); if (E.firme && turnos.length) { const u = turnos[turnos.length - 1]; if (abs(actor.lugar.g - TABLA) < .2 && turnos[0][0] < 1.8) turnos[0][0] = -1; if (P.dur - u[1] < 1.6) u[1] = 1e9; } caras = P.l.filter(r => r.util === 'palmas').map(r => [r.t0 - .6, r.t1 + .3]);
    const libre = (t, h) => !turnos.some(r => t < r[1] + .2 && t + h > r[0] - .3); fijo = false; actor.soltar(); cola = f.boca ? Guion.plan(f, []).filter(a => a.haz === 'gesto' && libre(a.t, 1.2)) : []; if (!f.mudo) mira('alumno');
  }
  const baja = l => { actor.toca(l, null, 0, .4); util[l] = null; if (manos[l]) manos[l].v = [0, 0, 0]; if (l === 'I') lento = null; };
  /** Termina de mover. Si esa mano ya se puso a escribir, no se la quita. */
  const termina = () => { const m = util.D.m; util.D = null; pasa = null; ant = []; for (const l of m) if (!(l === 'I' && util.I)) { actor.toca(l, null, 0, .4); if (manos[l]) manos[l].v = [0, 0, 0]; } };
  return {
    magia: true, get S() { return S; }, set S(v) { S = v; }, get x() { return lejos ? pl().lejos : pl().cerca; }, get plan() { return P; }, get util() { return util; }, get lado() { return 'I'; },
    frase(f, acciones, S0) { if (S0) S = S0; empieza(Viva.planear(def, S, f, acciones, { vista: vista() })); return P; },
    en(t) {
      if (!P) return { S, activa: null, punta: null }; const q = quieto(), dt = lim(actor.reloj - reloj, 0, .06); reloj = actor.reloj; if (t < antes - .25) { kg = 0; suelta(); } antes = t;
      const e = Viva.en(P, t, q), v = vista(), w = cuadro(P, t, v, q); S = e.S; let p = e.punta; if (q && t > P.fin + .3) p = null; const ac = e.activa; if (ac && ac.haz === 'corre' && ac.a.agarra) { const z = ac.a.agarra(e.S.V); p = e.u < .7 ? { x: z[0], y: z[1], aire: lim((e.u - .45) / .25, 0, 1), util: 'mano' } : null; }      // lo empuja y lo suelta
       const c = P.cam.find(c => t >= c.t - PREPARA && t < c.t + c.dura + SUELTA), trabaja = turnos.some(r => t >= r[0] && t < r[1]) && !caras.some(r => t >= r[0] && t < r[1]);
      { const u = P.cam.filter(c => t >= c.t - .1).pop(), z = zona(u ? u.a : P.S0.c, v); lejos = z[2] - z[0] > 200; } pisa(trabaja ? TABLA : PUBLICO, q);
      let I = null, D = null, J = null, N = null, F = null, Z = null, U = null; if (p && p.util === 'palmas' && !p.a) p = null; if (p && (p.util === 'palmas' || p.dos || p.proy || p.marco || p.elige)) { suelta(); util.I = util.D = null; mh = 'D'; F = p.proy ? proyecta(p, w, dt) : p.marco ? encuadra(p, w, dt) : p.elige ? elige(p, w, dt) : p.dos ? traslada(p, w, dt) : palmas(p, w, dt); } else if (util.P) { util.P = null; baja('I'); baja('D'); }
      const cm = c && conCual(c), cw = c && [ventana(c.de, v), ventana(c.a, v)], zoom = c && cm === 'I' && abs(Math.log((cw[0][2] - cw[0][0]) / (cw[1][2] - cw[1][0]))) > .28; if (p && p.util === 'plumon' && cm === 'I' && t < c.t + c.dura && !(e.activa && e.activa.util === 'plumon')) { const s = P.l[e.k + 1]; if (!s || t < s.t0 - .12) p = null; }      // pasa de mover a escribir de un solo gesto
      if (F) { /* las dos manos están ocupadas */ } else if (p && p.util === 'plumon') { suelta(); if (util.D && util.D.m.includes('I')) { util.I = { T: util.D.T }; termina(); } I = escribe(p, w, dt); } else if (util.I) baja('I');
      const mano = m => { if (util.D && util.D.m !== m) termina(); mh = m; suelta(); };
      if (F) { /* nada más */ } else if (p && p.varias) { suelta(); if (util.D && !util.D.varias) termina(); U = varias(p, w, dt); } else if (p && p.golpe !== undefined) { mano('I'); N = golpea(p, w, dt); } else if (p && p.gira) { mano('I'); Z = rota(p, w, dt); } else if (p && p.util !== 'plumon') { mano('I'); D = mueve(p, w, dt); } else if (c && !(I && cm === 'I')) { if (zoom && !I) { suelta(); if (util.D && util.D.m !== 'ID') termina(); U = estira(c, t, dt); } else { mano(cm); J = jala(c, t, dt); } } else if (util.D) termina();
      // El cuerpo acompaña a la mano: se inclina hacia lo que escribe, y para jalar carga el peso y lo pasa de una pierna a la otra.
      const o = {}, mas = (k, x) => { if (mh === 'I' && !I && !F && /^[rfde]D$/.test(k)) { if (k[0] === 'r') x = -x; k = k[0] + 'I'; } o[k] = (o[k] || 0) + x; }; if (U) { const g = U.gira || 0; if (U.dos) { o.rI = -40; o.rD = 40; } o.pg = 10 * g; o.cg = 6 * g; o.pi = 1.5; if (U.e !== undefined) { o.est = .014 * sin(PI * U.e); if (E.mece) o.pl = 5 * sin(2 * PI * U.e); } } if (I) { mas('cx', -.014); mas('pg', -7 + 4 * I.a); mas('pi', 1.5 - 2.5 * I.b); mas('pl', 2 * I.b); mas('hl', -3); mas('fI', lim(-(I.v[0] + I.v[1]) * 26, -22, 22)); mas('eI', 14); }
      if (D) { mas('cx', .012 * D.a); mas('pg', 7 * D.a); mas('pi', 1 - 3 * D.b); mas('pl', -3 * D.a); mas('fD', lim((D.v[0] - D.v[1]) * 24, -26, 26)); mas('eD', 12); if (E.abierta) mas('rD', 60); }
      if (N) { mas('pg', 5 * N.a); mas('hi', 5 * N.g); mas('pi', 1.5 * N.g); mas('rD', 40); mas('dD', .8); } if (Z) { mas('rD', 50); mas('pg', 5 * Z.c); mas('pl', -3 * Z.c); mas('cx', .012 * Z.c); mas('hl', 3 * Z.c); if (E.orejas) { mas('oIr', 12 - 16 * Z.c); mas('oDr', 12 + 16 * Z.c); } mas('fD', 18 * Z.s); mas('qg', -14 * Z.c); } if (F && p.marco) { mas('rI', -60); mas('rD', 120); mas('fI', 25 * F.c); mas('fD', -20 * F.c); mas('hi', 3 * F.c); mas('hl', 6 * F.c); } else if (F && p.elige) { const d = F.d * F.bota; mas('rI', F.malo === 'I' && F.hay ? 88 - 170 * F.bota : 88); mas('rD', F.malo === 'D' && F.hay ? -88 + 170 * F.bota : -88); mas('cx', -.022 * d); mas('pl', 5 * d + 4 * F.pesa * (1 - F.bota)); mas('cl', -3 * d); mas('pg', 9 * d); mas('hg', 5 * d); mas('hl', -5 * d); mas('qg', 18 * d); mas('est', .02 * sin(PI * F.bota)); } else if (F && p.proy) { const s = F.lado === 'I' ? 1 : -1, o = F.lado, q = o === 'I' ? 'D' : 'I'; mas('r' + o, -s * 8); mas('f' + o, -10 * F.c); mas('r' + q, s * 75); mas('pg', -5 * F.c * s); mas('hl', 4 * s * F.c); if (E.orejas) { mas('o' + o + 'r', 62 * F.c); mas('o' + q + 'r', -8 * F.c); mas('op', -6 * F.c); } } else if (F && p.dos) { mas('rI', -70); mas('rD', 70); mas('pg', 9 * F.a); mas('cx', .016 * F.a); mas('est', .014 * F.b); mas('qg', -12 * F.a); } else if (F) { mas('rI', -80); mas('rD', 80); mas('hi', 3 * F.j); mas('pi', 2); }
      if (J && J.palma) { const k = J.pre * (1 - J.post), s = J.m[0] >= 0 ? 1 : -1; mas('pg', s * 9 * J.av * k); mas('cx', s * .012 * J.av * k); mas('rD', 78 * k); mas('fD', -26 * k); mas('eD', 10 * k); mas('hi', 4 * J.freno); mas('pi', 2 * k); }
      else if (J && J.hoja) { const k = J.pre * (1 - J.post), s = J.m[0]; mas('pg', s * 8 * J.av * k); if (E.orejas) { mas('oIr', (10 - 26 * s * J.av) * k); mas('oDr', (10 + 26 * s * J.av) * k); mas('oIa', -8 * k); mas('oDa', -8 * k); } mas('hl', -6 * k); mas('hi', -4 * sin(PI * J.e) * k); mas('rD', (40 - 80 * s * J.av) * k); mas('fD', -14 * k); }
      else if (J && J.seco) { const k = J.pre * (1 - J.post), s = J.m[0]; mas('rD', (30 + 90 * s * J.av) * k); mas('fD', -30 * s * J.av * k); mas('eD', 12 * k); mas('pg', s * 4 * J.av * k); mas('hl', 7 * s * J.av * k); mas('hz', .012 * k); }
      else if (J) { const B = E.brio || 1, k = J.pre * (1 - J.post) * B, s = (J.m[0] >= 0 ? 1 : -1); if (E.mece) { mas('cx', s * .03 * J.av * k); mas('cl', s * 7 * J.av * k); mas('pl', -s * 9 * J.av * k); mas('hl', -s * 5 * J.av * k); } mas('cx', s * .034 * J.av * k); mas('cg', s * 7 * J.av * k); mas('pg', s * (E.mece ? 9 : 19) * J.av * k); mas('pl', -s * 4 * J.av * k); mas('cy', -.012 * k * sin(PI * J.e)); mas('pi', (2 - 5 * J.m[1] * J.av) * k); mas('est', .016 * k * sin(PI * J.e)); if (J.brinco) { mas('cy', .02 * k * J.brinco); mas('hl', -s * 7 * J.av * k); mas('hg', s * 6 * J.av * k); } mas('eD', 18 * k); mas('qg', -s * 16 * J.av * k); }
      actor.postura(I || D || J || N || F || Z || U ? o : null);
      const libre = !p && !c, quien = (e.activa || e.hecha || { a: {} }).a.mira; if (F && !p.dos && !p.proy && !p.marco && !p.elige) mira('alumno'); else if (F) mira('punta', util.P.T); else if (libre || quien === 'alumno') { const s = P.l[e.k + 1]; if (trabaja && s && s.t0 - t < .7) { const b = s.punta(0); if (b) { const u = enTabla(w, b.x, b.y); mira('punta', mundo(u[0], u[1], .1)); } } else mira('alumno'); } else mira('punta', ((J || U) && !p ? util.D : util.I || util.D).T);
      while (kg < cola.length && cola[kg].t <= t) { const a = cola[kg++]; if (t - a.t > .6 || p || c || q && !a.sostiene) continue; fijo = !!a.sostiene; actor.gesto(a.gesto === 'enmarca' ? 'abre' : a.gesto, { sostiene: a.sostiene, lado: 'D' }); }
      actor.hablar(P.f.boca && t < P.f.dur ? +(P.f.boca[Math.floor((t + .04) / .04)] || 0) : P.f.boca ? 0 : null); return e;
    },
    calla() { actor.hablar(null); }, prepara() {},
    termina() { if (P) S = P.S1; if (util.D) termina(); baja('I'); baja('D'); actor.postura(null); actor.hablar(null); },
    espera(cara) { this.termina(); actor.expresion((Guion.CARAS[cara || 'escucha'] || ['E1'])[0]); P = null; mira('alumno'); pisa(PUBLICO, quieto()); if (!fijo) { fijo = true; actor.gesto('espera', { sostiene: true, lado: 'D' }); } },
    cara(c, gesto) { this.termina(); P = null; suelta(); actor.expresion((Guion.CARAS[c] || Guion.CARAS.calma)[0]); mira('alumno'); pisa(PUBLICO, quieto()); if (gesto) actor.gesto(gesto, { lado: 'D' }); },
    ponte(x, h, ya) { pisa(PUBLICO, ya); }, mira,
  };
}
return { PLANO, ESTILOS, diestra, guarda, ventana, entre, cuadro, dentro, luz, enTabla, zona, director, brazo, reparte, camino };
});
